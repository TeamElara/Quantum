import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { buildCourseMail, deliveryOutcome } from '../supabase/functions/course-mail/templates.js';

const migrations = [
  '20261227000100_learning_backend.sql',
  '20261228104156_learner_admin_dashboard.sql',
  '20261229074704_course_access_expiry.sql',
  '20261229095727_course_email_automation.sql',
];
const ids = Array.from({ length: 6 }, (_, index) => `10000000-0000-4000-8000-00000000000${index + 1}`);
const [learner, reminder, recent, enrolled, optedOut, interrupted] = ids;
const [base, admin, expiry, mail] = await Promise.all(migrations.map(name =>
  readFile(new URL(`../supabase/migrations/${name}`, import.meta.url), 'utf8')));

test('course mail queues once, waits three days, checks enrollment and stays private', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz,
        last_sign_in_at timestamptz, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated;
    `);
    for (const [index, id] of ids.entries()) {
      await db.query(`insert into auth.users values ($1,$2,now(),now()-($3::int * interval '1 hour'),$4)`,
        [id, `learner${index}@example.test`, index === 2 ? 24 : index === 1 ? 74 : 73, { given_name: 'Alex' }]);
    }
    for (const sql of [base, admin, expiry]) await db.exec(sql);
    await db.query("insert into public.course_enrollments (user_id,course_id) values ($1,'beginner')", [enrolled]);
    await db.exec(mail);
    assert.equal((await db.query('select count(*) as count from quantum_private.course_email_queue')).rows[0].count, 0);

    const login = async id => {
      await db.exec('reset role; set role authenticated');
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    };
    const optIn = () => db.query('select public.set_course_reminders(true)');
    const claim = async () => (await db.query('select public.claim_course_email() as job')).rows[0].job;
    const finish = (job, outcome) => db.query('select public.finish_course_email($1,$2,$3)', [job.id, job.attempt, outcome]);

    await login(learner);
    await assert.rejects(db.query('select * from quantum_private.course_email_queue'), /permission denied/);
    await assert.rejects(claim(), /permission denied/);
    await optIn();
    await db.exec('select public.enroll_in_beginner(); select public.enroll_in_beginner()');

    for (const id of [reminder, recent, enrolled, optedOut, interrupted]) {
      await login(id);
      await optIn();
      await optIn();
    }
    await db.exec('reset role');
    const [{ token }] = (await db.query('select unsubscribe_token as token from quantum_private.course_reminder_preferences where user_id=$1', [optedOut])).rows;
    const [pending] = (await db.query("select due_at = sign_in.last_sign_in_at + interval '72 hours' as correct, due_at > now() as still_waiting from quantum_private.course_email_queue join auth.users sign_in on sign_in.id = user_id where user_id=$1", [recent])).rows;
    assert.deepEqual(pending, { correct: true, still_waiting: true });

    await db.exec('set role service_role');
    await db.query('select public.unsubscribe_course_reminders($1)', [token]);
    const welcome = await claim();
    assert.equal(welcome.kind, 'welcome');
    assert.equal(welcome.course, 'beginner');
    assert.ok(Date.parse(welcome.expiresAt) > Date.now());
    await finish(welcome, 'sent');
    const eligible = await claim();
    assert.equal(eligible.kind, 'reminder');
    assert.equal(eligible.recipient, 'learner1@example.test');
    assert.ok(eligible.unsubscribeToken);
    await finish(eligible, 'sent');
    const inFlight = await claim();
    assert.equal(inFlight.recipient, 'learner5@example.test');
    assert.equal(await claim(), null);

    await db.exec('reset role');
    await db.query("update quantum_private.course_email_queue set claimed_at=now()-interval '20 minutes' where id=$1", [inFlight.id]);
    await db.exec('set role service_role');
    assert.equal(await claim(), null);
    await db.exec('reset role');
    const statuses = (await db.query('select user_id,kind,state,outcome from quantum_private.course_email_queue order by user_id,kind')).rows;
    assert.deepEqual(statuses, [
      { user_id: learner, kind: 'reminder', state: 'skipped', outcome: 'enrolled' },
      { user_id: learner, kind: 'welcome', state: 'sent', outcome: 'sent' },
      { user_id: reminder, kind: 'reminder', state: 'sent', outcome: 'sent' },
      { user_id: recent, kind: 'reminder', state: 'pending', outcome: null },
      { user_id: optedOut, kind: 'reminder', state: 'skipped', outcome: 'unsubscribed' },
      { user_id: interrupted, kind: 'reminder', state: 'review', outcome: 'delivery_unknown' },
    ]);
  } finally { await db.close(); }
});

test('branded mail has correct lesson and enrollment URLs and escapes learner names', () => {
  const site = 'https://quantum-in-four-mentor-demo.vercel.app';
  const replyTo = 'team@example.test';
  const welcome = buildCourseMail({
    kind: 'welcome', course: 'advanced', name: '<img>', expiresAt: '2027-02-28T00:00:00Z',
  }, site, replyTo);
  assert.match(welcome.html, /course-email-banner\.jpg/);
  assert.match(welcome.html, /Hi &lt;img&gt;/);
  assert.match(welcome.html, /#advanced\/day\/1\/1/);
  assert.match(welcome.html, /#advanced\/roadmap/);
  assert.match(welcome.text, /28 February 2027/);
  const message = buildCourseMail({ kind: 'reminder', unsubscribeToken: optedOut }, site, replyTo);
  assert.match(message.html, /Try Day 01 for free/);
  assert.match(message.html, /#beginner\/day\/1\/1/);
  assert.match(message.html, /#beginner\/enroll/);
  assert.ok(message.text.includes(`email-preferences.html#${optedOut}`));
  assert.doesNotMatch(message.text, /course is free/);
  assert.equal(deliveryOutcome({ responseCode: 450 }), 'retry');
  assert.equal(deliveryOutcome({ responseCode: 550 }), 'failed');
  assert.equal(deliveryOutcome({ code: 'ETIMEDOUT' }), 'review');
});

test('only the worker can consume a valid scheduler ticket, and only once', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema quantum_private; create schema vault;
      create table vault.secrets (name text);
      grant usage on schema quantum_private to service_role;
    `);
    await db.exec(await readFile(new URL('../supabase/migrations/20261229101044_use_single_use_course_mail_tickets.sql', import.meta.url), 'utf8'));
    const [{ ticket }] = (await db.query('insert into quantum_private.course_mail_tickets default values returning ticket')).rows;
    const [{ ticket: expired }] = (await db.query("insert into quantum_private.course_mail_tickets (expires_at) values (now()-interval '1 second') returning ticket")).rows;
    const consume = async value => (await db.query('select public.consume_course_mail_ticket($1) as claimed', [value])).rows[0].claimed;
    await db.exec('set role authenticated');
    await assert.rejects(consume(ticket), /permission denied/);
    await db.exec('reset role; set role service_role');
    assert.equal(await consume(expired), false);
    assert.equal(await consume(ticket), true);
    assert.equal(await consume(ticket), false);
  } finally { await db.close(); }
});
