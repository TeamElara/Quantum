import assert from 'node:assert/strict';
import test from 'node:test';
import { courseMediaHandler } from '../supabase/functions/course-media/handler.js';
import { courseMediaPaths, privateMediaPrefix } from '../supabase/functions/_shared/course-media.js';

const course = 'intermediate';

function fixture({ allowed = true, preview = false, expiresIn = 3600 } = {}) {
  const day = preview ? 1 : 7;
  const lecture = preview ? 1 : 4;
  const paths = courseMediaPaths(course, day, lecture);
  const authorizations = [];
  const handler = courseMediaHandler({
    learner() {
      return {
        auth: { async getUser(token) { return { data: { user: token === 'valid' ? { id: 'learner-id' } : null } }; } },
        from(table) {
          return {
            select() { return this; },
            eq() { return this; },
            async in(column, resources) {
              assert.equal(table, 'course_content');
              assert.equal(column, 'resource');
              assert.deepEqual(resources, [`lecture/${day}/${lecture}`, `lecture-written/${day}/${lecture}`]);
              return { data: allowed ? [{ preview, media: {
                video: privateMediaPrefix + paths.video,
                poster: privateMediaPrefix + paths.poster,
              } }] : [] };
            },
            async maybeSingle() {
              assert.equal(table, 'course_enrollments');
              assert.equal(preview, false);
              return { data: { expires_at: new Date(Date.now() + expiresIn * 1000).toISOString() } };
            },
          };
        },
      };
    },
    async sign(signedPaths, lifetime) {
      authorizations.push({ signedPaths, lifetime });
      return { data: signedPaths.map(path => ({ path, signedUrl: 'https://storage.example.test/signed/' + path })) };
    },
  });
  const request = (token = 'valid', details = { course, day, lecture }) => handler(new Request('https://site.example.test/course-media', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
    body: JSON.stringify(details),
  }));
  return { request, authorizations, paths };
}

test('private media signs the canonical video and poster for an enrolled learner and caps expiry', async () => {
  const { request, authorizations, paths } = fixture({ expiresIn: 60 });
  const response = await request();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const signed = await response.json();
  assert.match(signed.video, /^https:\/\/storage\.example\.test\/signed\//);
  assert.ok(signed.expiresIn > 0 && signed.expiresIn < 60);
  assert.deepEqual(authorizations, [{ signedPaths: [paths.video, paths.poster], lifetime: signed.expiresIn }]);
});

test('private media reserves Day 1 Lecture 1 for signed-in preview and rejects locked or expired access', async () => {
  const preview = fixture({ preview: true });
  assert.equal((await preview.request('invalid')).status, 401);
  assert.equal((await preview.request()).status, 200);
  assert.equal(preview.authorizations[0].lifetime, 600);
  const locked = fixture({ allowed: false });
  assert.equal((await locked.request()).status, 403);
  assert.deepEqual(locked.authorizations, []);
  const expired = fixture({ expiresIn: -1 });
  assert.equal((await expired.request()).status, 403);
  assert.deepEqual(expired.authorizations, []);
  assert.equal((await locked.request('valid', { course: '../other', day: 1, lecture: 1 })).status, 400);
});
