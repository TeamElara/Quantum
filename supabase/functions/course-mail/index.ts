import { timingSafeEqual } from 'node:crypto';
import nodemailer from 'npm:nodemailer@11.4.1';
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { buildCourseMail, deliveryOutcome } from './templates.js';

const projectUrl = Deno.env.get('SUPABASE_URL')!;
const workerKey = Deno.env.get('COURSE_MAIL_WORKER_KEY')?.trim();
const site = new URL(Deno.env.get('COURSE_MAIL_SITE_URL') ?? 'https://quantum-in-four-mentor-demo.vercel.app');
const from = Deno.env.get('COURSE_MAIL_FROM')?.trim();
const replyTo = Deno.env.get('COURSE_MAIL_REPLY_TO')?.trim() || from;
const password = Deno.env.get('COURSE_MAIL_GMAIL_APP_PASSWORD')?.replace(/\s+/g, '');
const admin = createClient(projectUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const email = /^[^\s,@<>]+@[^\s,@<>]+\.[^\s,@<>]+$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();

const smtpOptions = {
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  connectionTimeout: 8000,
  greetingTimeout: 7000,
  socketTimeout: 12000,
  disableFileAccess: true,
  disableUrlAccess: true,
};
const transport = from && replyTo && email.test(from) && email.test(replyTo) && password
  ? nodemailer.createTransport({ ...smtpOptions, auth: { user: from, pass: password } })
  : null;

function hasDiagnosticKey(key: string | null) {
  if (!workerKey || !key) return false;
  const supplied = encoder.encode(key);
  const expected = encoder.encode(workerKey);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

async function unsubscribe(request: Request, url: URL) {
  const origin = request.headers.get('origin');
  const headers = {
    'Access-Control-Allow-Origin': site.origin,
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'POST',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return new Response(null, { status: 405, headers });
  // The email's one-click header may be invoked from another origin without CORS.
  const queryToken = url.searchParams.get('token');
  if (!queryToken && origin !== site.origin) return new Response(null, { status: 403, headers });
  const token = queryToken ?? (await request.json().catch(() => null))?.token;
  if (typeof token !== 'string' || !uuid.test(token)) return new Response(null, { status: 400, headers });
  const { error } = await admin.rpc('unsubscribe_course_reminders', { p_token: token });
  return new Response(null, { status: error ? 503 : 204, headers });
}

type MailJob = {
  id: string;
  attempt: number;
  kind: 'welcome' | 'reminder';
  course: string | null;
  name: string | null;
  expiresAt: string | null;
  unsubscribeToken: string | null;
  recipient: string;
  skipped?: boolean;
};

Deno.serve(async (request) => {
  const url = new URL(request.url);
  if (url.pathname.endsWith('/unsubscribe')) return unsubscribe(request, url);
  if (request.method !== 'POST') return new Response(null, { status: 405 });

  if (url.searchParams.has('verify')) {
    if (!hasDiagnosticKey(request.headers.get('x-course-mail-key'))) return new Response(null, { status: 401 });
    const connectionOnly = url.searchParams.get('verify') === 'connection';
    const verificationTransport = connectionOnly ? nodemailer.createTransport(smtpOptions) : transport;
    if (!verificationTransport) return Response.json({ error: 'Course email sender is unconfigured' }, { status: 503 });
    try {
      await verificationTransport.verify();
      return Response.json(connectionOnly ? { reachable: true } : { ready: true });
    } catch {
      return Response.json({ error: connectionOnly ? 'Could not reach Gmail SMTP' : 'Could not authenticate the mailbox' }, { status: 503 });
    }
  }

  const ticket = request.headers.get('x-course-mail-ticket');
  if (!ticket || !uuid.test(ticket)) return new Response(null, { status: 401 });
  const permit = await admin.rpc('consume_course_mail_ticket', { p_ticket: ticket });
  if (permit.error) return new Response(null, { status: 503 });
  if (!permit.data) return new Response(null, { status: 401 });
  if (!transport) return Response.json({ error: 'Course email sender is unconfigured' }, { status: 503 });

  let sent = 0;
  const stopAt = Date.now() + 26000;
  for (let count = 0; count < 8 && Date.now() < stopAt; count++) {
    const { data, error } = await admin.rpc('claim_course_email');
    if (error) {
      console.error('Course mail queue claim failed', error.code);
      return Response.json({ sent }, { status: 503 });
    }
    const job = data as MailJob | null;
    if (!job) break;
    if (job.skipped) continue;
    let outcome = 'failed';
    if (email.test(job.recipient)) {
      try {
        const message = buildCourseMail(job, site.href, replyTo!);
        const oneClick = new URL('/functions/v1/course-mail/unsubscribe', projectUrl);
        if (job.unsubscribeToken) oneClick.searchParams.set('token', job.unsubscribeToken);
        await transport.sendMail({
          from: { name: 'Quantum in Four by Team Elara', address: from! },
          replyTo,
          to: job.recipient,
          ...message,
          messageId: `<course-${job.id}@${from!.split('@')[1]}>`,
          headers: job.unsubscribeToken ? {
            'List-Unsubscribe': `<${oneClick.href}>`,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
          } : {},
        });
        sent++;
        outcome = 'sent';
      } catch (problem) {
        outcome = deliveryOutcome(problem);
        console.error('Course mail delivery outcome', outcome);
      }
    }
    const result = await admin.rpc('finish_course_email', { p_id: job.id, p_attempt: job.attempt, p_outcome: outcome });
    if (result.error) {
      console.error('Course mail queue acknowledgement failed', result.error.code);
      return Response.json({ sent }, { status: 503 });
    }
  }
  return Response.json({ sent });
});
