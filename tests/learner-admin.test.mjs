import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const learner = '20000000-0000-4000-8000-000000000001';
const admin = '20000000-0000-4000-8000-000000000002';
const source = 'media/example.mp4';

test('private learner activity, preview authorization and cross-session video range merging', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key, email text, created_at timestamptz default now(),
        last_sign_in_at timestamptz, email_confirmed_at timestamptz default now(), raw_user_meta_data jsonb);
      create table auth.identities (user_id uuid references auth.users(id), provider text, identity_data jsonb);
      create table auth.audit_log_entries (created_at timestamptz default now(), payload json);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated;
      insert into auth.users (id, email, last_sign_in_at) values
        ('${learner}', 'learner@example.test', now()), ('${admin}', 'admin@example.test', now());
      insert into auth.identities values
        ('${learner}', 'email', '{"email":"admin@example.test","email_verified":true}'),
        ('${admin}', 'google', '{"email":"admin@example.test","email_verified":false}');
      insert into auth.audit_log_entries (payload) values ('{"actor_id":"${learner}","action":"login"}');
    `);
    for (const file of ['20261227000100_learning_backend.sql', '20261228104156_learner_admin_dashboard.sql', '20261229074704_course_access_expiry.sql']) {
      await db.exec(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), 'utf8'));
    }
    await db.query("insert into quantum_private.learner_admins values ('admin@example.test')");
    const payload = { lecture: { title: 'A test video' }, media: { video: source } };
    await db.query(`insert into public.course_content (course_id, resource, preview, payload) values
      ('beginner', 'lecture-written/1/1', true, $1), ('advanced', 'lecture/1/2', false, $1)`, [payload]);

    const login = async id => {
      await db.exec('reset role; set role authenticated;');
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    };
    const report = (id, ranges, level = 'beginner', lecture = 1) => db.query(
      'select public.save_video_progress($1,$2,1,$3,$4,100000,$5::jsonb)',
      [id, level, lecture, source, JSON.stringify(ranges)],
    );

    await db.exec('set role anon;');
    await assert.rejects(db.query("select public.admin_learners('',0)"), /permission denied/);
    await assert.rejects(report(learner, [[0, 20000]]), /permission denied/);
    await login(learner);
    await assert.rejects(db.query("select public.admin_learners('',0)"), /Admin access is required/);
    await assert.rejects(db.query('select public.admin_learner_activity($1)', [admin]), /Admin access is required/);
    await assert.rejects(db.query('select * from quantum_private.lesson_video_progress'), /permission denied/);
    await assert.rejects(db.query("insert into quantum_private.learner_admins values ('learner@example.test')"), /permission denied/);
    await assert.rejects(report(admin, [[0, 20000]]), /record your own activity/);
    await assert.rejects(report(learner, [[0, 20000]], 'advanced', 2), /unavailable/);
    await assert.rejects(report(learner, [[30000, 10000], [0, 100001]]), /No valid playback ranges/);
    await report(learner, [[0, 20000], [40000, 45000]]);
    await report(learner, [[15000, 35000]]);
    await report(learner, [[0, 20000]]);
    await db.query('select public.enroll_in_beginner()');
    await db.query("insert into public.learning_progress (user_id, course_id, position, task) values ($1,'beginner',1,'lecture-1')", [learner]);

    await db.exec('reset role');
    await db.query("insert into public.course_enrollments (user_id, course_id) values ($1,'advanced')", [learner]);
    await login(learner);
    await report(learner, [[0, 10000]], 'advanced', 2);
    await db.exec("reset role; update public.course_enrollments set enrolled_at = now() - interval '3 months' where course_id = 'advanced'");
    await login(learner);
    await assert.rejects(report(learner, [[10000, 20000]], 'advanced', 2), /unavailable/);

    await login(admin);
    await assert.rejects(db.query("select public.admin_learners('',0)"), /Admin access is required/);
    await db.exec(`reset role; update auth.identities set identity_data = '{"email":"admin@example.test","email_verified":true}' where provider = 'google'`);
    await login(admin);
    const [{ data: overview }] = (await db.query("select public.admin_learners('learner',0) as data")).rows;
    assert.equal(overview.total, 1);
    assert.equal(overview.accounts, 2);
    assert.equal(overview.enrolled, 1);
    assert.equal(overview.learners[0].lectures, 1);
    assert.equal(overview.learners[0].email, 'learner@example.test');
    const [{ data: detail }] = (await db.query('select public.admin_learner_activity($1) as data', [learner])).rows;
    assert.equal(detail.logins.length, 1);
    assert.deepEqual(detail.enrollments.map(entry => entry.course), ['beginner', 'advanced']);
    assert.equal(detail.lectures[0].lecture, 1);
    const previewVideo = detail.videos.find(video => video.course === 'beginner');
    assert.equal(previewVideo.viewed_ms, 40000);
    assert.equal(previewVideo.title, 'A test video');
    assert.equal(detail.videos.find(video => video.course === 'advanced').viewed_ms, 10000);
  } finally {
    await db.close();
  }
});
