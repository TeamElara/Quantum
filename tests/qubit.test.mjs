import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import Groq from 'groq-sdk';
import { answer, BadRequest, DEFAULT_MODEL, findLectures, readRequest, reply, systemPrompt } from '../supabase/functions/qubit/core.js';

const knowledge = {
  courses: [{ level: 'Beginner', title: 'Foundations', pitch: 'Start here.', prerequisites: 'Algebra.' }],
  lectures: [
    { day: 6, lecture: 3, title: 'The work function', lead: 'Escaping from a metal costs energy.', text: 'A photon pays the work function of the metal.' },
    { day: 23, lecture: 1, title: 'The ball that cannot cross the hill', lead: 'Quantum tunnelling.', text: 'An electron tunnels through a wall or barrier.' },
  ],
};

test('daily limits hold for a learner and for the whole site, and learners cannot touch them', async () => {
  const db = new PGlite();
  const [first, second, third] = [1, 2, 3].map((n) => `10000000-0000-4000-8000-00000000000${n}`);
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth;
      create table auth.users (id uuid primary key); insert into auth.users values ('${first}'), ('${second}'), ('${third}');`);
    await db.exec(await readFile(new URL('../supabase/migrations/20261228120000_qubit_limits.sql', import.meta.url), 'utf8'));
    const take = async (id, each = 2, all = 5) => (await db.query('select public.take_qubit_question($1, $2, $3) as left', [id, each, all])).rows[0].left;
    await db.exec('set role service_role');
    assert.deepEqual([await take(first), await take(first), await take(first)], [1, 0, -1]);
    assert.deepEqual([await take(second), await take(second)], [1, 0]);
    assert.equal(await take(third), 1);
    assert.equal(await take(third), -2);
    await db.exec('reset role; set role authenticated');
    await assert.rejects(take(first), /permission denied/);
    await assert.rejects(db.query('select * from public.qubit_usage'), /permission denied/);
  } finally {
    await db.close();
  }
});

test('requests are checked before they cost anything', () => {
  for (const body of [null, {}, { messages: [] }, { messages: [null] }, { messages: [{ role: 'system', content: 'x' }] }, { messages: [{ role: 'user', content: 'x'.repeat(601) }] }, { messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'yes' }] }]) {
    assert.throws(() => readRequest(body), BadRequest);
  }
  const long = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` })).concat({ role: 'user', content: 'last' });
  const { messages, here } = readRequest({ messages: long, here: 'beginner/6/3' });
  assert.ok(messages.length <= 11 && messages[0].role === 'user' && messages.at(-1).content === 'last');
  assert.deepEqual(here, { day: 6, lecture: 3 });
  assert.equal(readRequest({ messages: [{ role: 'user', content: 'hi' }], here: '../secrets' }).here, null);
  const history = [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'a'.repeat(6000) }, { role: 'user', content: 'why?' }];
  assert.equal(readRequest({ messages: history }).messages[1].content.length, 800);
});

test('the Groq SDK sends the relevant notes and streams only answer text', async () => {
  const ask = (content, here = null) => ({ messages: [{ role: 'user', content }], here });
  assert.equal(findLectures(ask('Why can I not tunnel through a wall?').messages, null, knowledge)[0].day, 23);
  let sent;
  const client = new Groq({
    apiKey: 'test-only',
    fetch: async (url, init) => {
      assert.equal(String(url), 'https://api.groq.com/openai/v1/chat/completions');
      assert.equal(new Headers(init.headers).get('authorization'), 'Bearer test-only');
      sent = JSON.parse(init.body);
      const chunks = [
        { choices: [{ delta: { reasoning: 'internal text' }, finish_reason: null }] },
        { choices: [{ delta: { content: 'Hello ' }, finish_reason: null }] },
        { choices: [{ delta: { content: 'there' }, finish_reason: 'stop' }] },
      ];
      const events = chunks.map((chunk) => `data: ${JSON.stringify(chunk)}\n\n`).join('');
      return new Response(events + 'data: [DONE]\n\n', { headers: { 'Content-Type': 'text/event-stream' } });
    },
  });
  const body = await new Response(reply(answer(client, ask('What is the work function?', { day: 6, lecture: 3 }), knowledge), { left: 4 })).text();
  assert.equal(body, 'data: {"text":"Hello "}\n\ndata: {"text":"there"}\n\ndata: {"done":true,"left":4}\n\n');
  assert.match(sent.messages.at(-1).content, /<lecture number="6\.3"[\s\S]*has lecture|lecture 6\.3 open[\s\S]*What is the work function\?$/);
  assert.deepEqual(sent.messages[0], { role: 'system', content: systemPrompt(knowledge) });
  assert.equal(sent.model, DEFAULT_MODEL);
  assert.equal(sent.stream, true);
  assert.equal(sent.reasoning_effort, 'low');
  assert.equal(sent.include_reasoning, false);
  assert.doesNotMatch(sent.messages[0].content, /The ball that cannot cross the hill/);
});

test('a failure reaches the learner as a kind sentence, without details', async () => {
  const broken = { chat: { completions: { create() { throw new Error('secret detail'); } } } };
  let logged;
  const body = await new Response(reply(answer(broken, { messages: [{ role: 'user', content: 'hi' }], here: null }, knowledge), { onError: (error) => { logged = error.message; } })).text();
  assert.match(body, /lost my train of thought/);
  assert.doesNotMatch(body, /secret/);
  assert.equal(logged, 'secret detail');
});

test('Groq rate limits and empty answers do not appear as successful replies', async () => {
  const question = { messages: [{ role: 'user', content: 'hi' }], here: null };
  const limited = { chat: { completions: { create() { throw Object.assign(new Error('provider detail'), { status: 429 }); } } } };
  const empty = { chat: { completions: { async* create() { yield { choices: [] }; } } } };
  const busy = await new Response(reply(answer(limited, question, knowledge))).text();
  const blank = await new Response(reply(answer(empty, question, knowledge))).text();
  assert.match(busy, /busy right now/);
  assert.doesNotMatch(busy, /provider detail|"done"/);
  assert.match(blank, /lost my train of thought/);
  assert.doesNotMatch(blank, /"done"/);
});
