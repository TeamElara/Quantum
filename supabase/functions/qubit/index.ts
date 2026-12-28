// Qubit's answers. Set GROQ_API_KEY and QUBIT_ORIGINS in Supabase Edge Function Secrets.
import Groq from 'npm:groq-sdk@1.6.0';
import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { answer, BadRequest, EVERYONE, PER_LEARNER, readRequest, reply } from './core.js';
import knowledge from './knowledge.json' with { type: 'json' };

const origins = (Deno.env.get('QUBIT_ORIGINS') ?? 'http://localhost:3000').split(',').map((origin) => origin.trim());
const model = Deno.env.get('QUBIT_MODEL') || undefined;
const perLearner = Number(Deno.env.get('QUBIT_PER_LEARNER')) || PER_LEARNER;
const everyone = Number(Deno.env.get('QUBIT_EVERYONE')) || EVERYONE;
const apiKey = Deno.env.get('GROQ_API_KEY')?.trim();
const groq = apiKey ? new Groq({ apiKey, timeout: 45_000, maxRetries: 0 }) : null;
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

Deno.serve(async (request) => {
  const origin = request.headers.get('origin') ?? '';
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': origins.includes(origin) ? origin : origins[0],
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST',
    Vary: 'Origin',
  };
  const say = (status: number, error: string) => Response.json({ error }, { status, headers });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method === 'GET' && !groq) return say(503, 'Qubit’s AI answers are unavailable.');
  if (request.method !== 'POST') return say(405, 'Ask with a POST request.');
  if (!origins.includes(origin)) return say(403, 'This site may not ask Qubit.');

  const token = (request.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
  const { data, error } = token ? await admin.auth.getUser(token) : { data: null, error: true };
  if (error || !data?.user) return say(401, 'Sign in, and I can answer your questions.');
  if (!groq) return say(503, 'Qubit’s AI answers are unavailable.');

  try {
    const question = readRequest(await request.json().catch(() => null));
    const { data: left, error: limitError } = await admin.rpc('take_qubit_question', { learner: data.user.id, per_learner: perLearner, everyone });
    if (limitError) throw limitError;
    if (left === -1) return say(429, `That was ${perLearner} questions today. I need a nap. Come back tomorrow!`);
    if (left === -2) return say(429, 'So many questions today! I need a rest. Please try again tomorrow.');
    const pieces = answer(groq, question, knowledge, { model, signal: request.signal });
    return new Response(reply(pieces, { left, onError: (problem: unknown) => {
      if (!request.signal.aborted) console.error('qubit stream', problem instanceof Groq.APIError ? problem.status : 'stream error');
    } }), {
      headers: { ...headers, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    });
  } catch (problem) {
    if (problem instanceof BadRequest) return say(400, problem.message);
    console.error('qubit', problem);
    return say(500, 'Something went wrong on my side. Please try again.');
  }
});
