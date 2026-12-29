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
  '20261229144935_automatically_schedule_course_reminders.sql',
  '20261229150708_send_course_reminder_after_three_hours.sql',
];
const ids = Array.from({ length: 8 }, (_, index) => `10000000-0000-4000-8000-00000000000${index + 1}`);
const [learner, reminder, recent, enrolled, optedOut, interrupted, unverified, newLearner] = ids;
const [base, admin, expiry, mail, automatic, threeHours] = await Promise.all(migrations.map(name =>
  readFile(new URL(`../supabase/migrations/${name}`, import.meta.url), 'utf8')));

test('server sign-in schedules one reminder, waits three hours and respects enrollment and unsubscribe', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role; create role supabase_auth_admin;
      create schema auth;
      create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz,
        last_sign_in_at timestamptz, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated;
      grant usage on schema auth to supabase_auth_admin;
      grant select, insert, update on auth.users to supabase_auth_admin;
    `);
    for (const [index, id] of ids.slice(0, -1).entries()) {
      await db.query(`insert into auth.users values ($1,$2,case when $3::boolean then now() end,now()-interval '7 days',$4)`,
        [id, `learner${index}@example.test`, id !== unverified, { given_name: 'Alex' }]);
    }
    for (const sql of [base, admin, expiry]) await db.exec(sql);
    await db.query("insert into public.course_enrollments (user_id,course_id) values ($1,'beginner')", [enrolled]);
    await db.exec(mail);
    await db.exec(automatic);
    assert.equal((await db.query('select count(*) as count from quantum_private.course_email_queue')).rows[0].count, 0);

    const login = async id => {
      await db.exec('reset role; set role authenticated');
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
    };
    const signIn = async (id, hoursAgo) => {
      await db.exec('reset role; set role supabase_auth_admin');
      await db.query("update auth.users set last_sign_in_at=now()-($2::int * interval '1 hour') where id=$1", [id, hoursAgo]);
      await db.exec('reset role');
    };
    const claim = async () => (await db.query('select public.claim_course_email() as job')).rows[0].job;
    const finish = (job, outcome) => db.query('select public.finish_course_email($1,$2,$3)', [job.id, job.attempt, outcome]);

    // Two pending reminders predate the change. Their original sign-in times still apply.
    await signIn(reminder, 5);
    await signIn(recent, 1);
    await signIn(optedOut, 1);
    await db.query("update quantum_private.course_email_queue set attempts=1, outcome='retry' where user_id=$1", [optedOut]);
    const retryDue = (await db.query('select due_at from quantum_private.course_email_queue where user_id=$1', [optedOut])).rows[0].due_at;
    await db.exec(threeHours);
    assert.deepEqual((await db.query('select due_at from quantum_private.course_email_queue where user_id=$1', [optedOut])).rows[0].due_at, retryDue);

    await signIn(learner, 4);
    await login(learner);
    await assert.rejects(db.query('select * from quantum_private.course_email_queue'), /permission denied/);
    await assert.rejects(claim(), /permission denied/);
    await db.exec('select public.enroll_in_beginner(); select public.enroll_in_beginner()');

    for (const [id, hours] of [[enrolled, 4], [interrupted, 4], [unverified, 4]]) {
      await signIn(id, hours);
    }
    await db.exec('set role supabase_auth_admin');
    await db.query("insert into auth.users values ($1,'new@example.test',now(),now(),'{}')", [newLearner]);
    await db.exec('reset role');
    const [{ token }] = (await db.query('select unsubscribe_token as token from quantum_private.course_reminder_preferences where user_id=$1', [optedOut])).rows;
    const [pending] = (await db.query("select due_at = sign_in.last_sign_in_at + interval '3 hours' as correct, due_at > now() as still_waiting from quantum_private.course_email_queue join auth.users sign_in on sign_in.id = user_id where user_id=$1", [recent])).rows;
    assert.deepEqual(pending, { correct: true, still_waiting: true });
    const [firstSignIn] = (await db.query("select due_at = last_sign_in_at + interval '3 hours' as correct from quantum_private.course_email_queue join auth.users on auth.users.id = user_id where user_id=$1", [newLearner])).rows;
    assert.deepEqual(firstSignIn, { correct: true });
    await signIn(reminder, 0);
    await signIn(recent, 0);

    await db.exec('set role service_role');
    await db.query('select public.unsubscribe_course_reminders($1)', [token]);
    await signIn(optedOut, 0);
    await db.exec('set role service_role');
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
      { user_id: newLearner, kind: 'reminder', state: 'pending', outcome: null },
    ]);
  } finally { await db.close(); }
});

test('branded mail has correct lesson and enrollment URLs and escapes learner names', () => {
  const site = 'https://quantum-in-four-mentor-demo.vercel.app';
  const replyTo = 'team@example.test';
  const welcome = buildCourseMail({
    kind: 'welcome', course: 'advanced', name: '<img>', expiresAt: '2027-02-28T00:00:00Z',
  }, site, replyTo);
  assert.equal(welcome.subject, 'Quantum in Four: Welcome to Advanced');
  assert.match(welcome.text, /your enrollment in Advanced on Quantum in Four is confirmed/);
  assert.match(welcome.html, /course-email-banner\.jpg/);
  assert.match(welcome.html, /Hi &lt;img&gt;/);
  assert.match(welcome.html, /#advanced\/day\/1\/1/);
  assert.match(welcome.html, /#advanced\/roadmap/);
  assert.match(welcome.text, /28 February 2027/);
  const message = buildCourseMail({ kind: 'reminder', unsubscribeToken: optedOut }, site, replyTo);
  assert.equal(message.subject, 'Quantum in Four: Try Day 01');
  assert.match(message.text, /you recently signed in to Quantum in Four/);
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
