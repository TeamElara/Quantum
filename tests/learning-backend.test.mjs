import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';

const first = '10000000-0000-4000-8000-000000000001';
const second = '10000000-0000-4000-8000-000000000002';
const migration = await readFile(new URL('../supabase/migrations/20261227000100_learning_backend.sql', import.meta.url), 'utf8');

test('enrollment, protected content and append-only per-account checklist progress', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable
        as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      grant usage on schema auth to anon, authenticated;
      insert into auth.users values ('${first}'), ('${second}');
    `);
    await db.exec(migration);
    await db.exec(`
      insert into public.course_content (course_id, resource, preview, payload) values
        ('beginner', 'topic/1/1', true, '{"text":"preview"}'),
        ('beginner', 'topic/1/2', false, '{"text":"beginner detail"}'),
        ('advanced', 'topic/1/2', false, '{"text":"advanced detail"}');
    `);

    const login = async id => {
      await db.exec('reset role; set role authenticated;');
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    };
    const complete = (user, course, position, task) => db.query(`
      insert into public.learning_progress (user_id, course_id, position, task) values ($1,$2,$3,$4)
      on conflict do nothing
    `, [user, course, position, task]);
    const content = async () => (await db.query(
      'select course_id, resource from public.course_content order by course_id, resource',
    )).rows;

    await db.exec('set role anon;');
    await assert.rejects(db.query('select payload from public.course_content'), /permission denied/);
    await assert.rejects(db.query('select public.enroll_in_beginner()'), /permission denied/);

    await login(first);
    assert.deepEqual(await content(), [{ course_id: 'beginner', resource: 'topic/1/1' }]);
    await assert.rejects(db.query("insert into public.course_enrollments values (auth.uid(), 'advanced')"), /row-level security/);
    await assert.rejects(db.query("insert into public.course_enrollments (user_id, course_id) values ($1, 'beginner')", [second]), /row-level security/);
    await assert.rejects(complete(first, 'beginner', 1, 'topic-notes-2-read'), /row-level security/);
    await complete(first, 'beginner', 1, 'topic-notes-1-read');
    await db.query('select public.enroll_in_beginner()');
    await db.query('select public.enroll_in_beginner()');
    assert.deepEqual((await db.query('select course_id from public.course_enrollments')).rows, [{ course_id: 'beginner' }]);
    assert.deepEqual(await content(), [
      { course_id: 'beginner', resource: 'topic/1/1' },
      { course_id: 'beginner', resource: 'topic/1/2' },
    ]);

    await complete(first, 'beginner', 1, 'topic-notes-2-read');
    await complete(first, 'beginner', 1, 'topic-notes-2-read');
    await complete(first, 'beginner', 1, 'lecture-1');
    await assert.rejects(complete(second, 'beginner', 1, 'lecture-1'), /row-level security/);
    await assert.rejects(complete(first, 'advanced', 1, 'quiz'), /row-level security/);
    await assert.rejects(db.query("update public.learning_progress set task = 'quiz'"), /permission denied/);

    await login(second);
    assert.deepEqual((await db.query('select * from public.learning_progress')).rows, []);
    assert.deepEqual((await db.query('select * from public.course_enrollments')).rows, []);
    assert.deepEqual(await content(), [{ course_id: 'beginner', resource: 'topic/1/1' }]);
    await login(first);
    assert.deepEqual((await db.query('select task from public.learning_progress order by task')).rows, [
      { task: 'lecture-1' }, { task: 'topic-notes-1-read' }, { task: 'topic-notes-2-read' },
    ]);
  } finally {
    await db.close();
  }
});
