// Qubit on this computer, for testing with `python3 serve.py`:
//   1. Put ANTHROPIC_API_KEY=... in the file .env, which is never committed. (Or: ant auth login)
//   2. npm run qubit
// It listens only on this computer and only to the site running here.
import Anthropic from '@anthropic-ai/sdk';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { answer, BadRequest, DEFAULT_MODEL, readRequest, reply } from '../supabase/functions/qubit/core.js';

const PORT = 8791;
const ORIGINS = ['http://127.0.0.1:8080', 'http://localhost:8080'];
const knowledge = JSON.parse(await readFile(new URL('../supabase/functions/qubit/knowledge.json', import.meta.url), 'utf8'));
const model = process.env.QUBIT_MODEL || DEFAULT_MODEL;
const claude = new Anthropic({ timeout: 60_000 });
let left = Number(process.env.QUBIT_PER_LEARNER) || 100;     // a stop for a runaway test, until the next start

createServer(async (request, response) => {
  const origin = request.headers.origin ?? '';
  if (!ORIGINS.includes(origin)) { response.writeHead(403).end(); return; }
  const headers = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'content-type', Vary: 'Origin' };
  const say = (status, error) => response.writeHead(status, { ...headers, 'Content-Type': 'application/json' }).end(JSON.stringify({ error }));
  if (request.method === 'OPTIONS') { response.writeHead(204, headers).end(); return; }
  if (request.method !== 'POST') { say(405, 'Ask with a POST request.'); return; }
  try {
    let body = '';
    for await (const chunk of request) { body += chunk; if (body.length > 100_000) throw new BadRequest('That is too long.'); }
    let parsed = null;
    try { parsed = JSON.parse(body); } catch { /* readRequest says what is wrong. */ }
    const question = readRequest(parsed);
    if (left <= 0) { say(429, 'The test limit is used up. Restart npm run qubit.'); return; }
    left--;
    const stop = new AbortController();
    response.on('close', () => stop.abort());
    async function* pieces() {
      for await (const piece of answer(claude, question, knowledge, { model, signal: stop.signal })) {
        if (piece.usage) console.log(`${piece.usage.input_tokens} new, ${piece.usage.cache_read_input_tokens ?? 0} cached, ${piece.usage.cache_creation_input_tokens ?? 0} saved to cache, ${piece.usage.output_tokens} written`);
        yield piece;
      }
    }
    response.writeHead(200, { ...headers, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    Readable.fromWeb(reply(pieces(), { left, onError: (error) => { if (!stop.signal.aborted) console.error(error instanceof Anthropic.AuthenticationError ? 'Claude did not accept the API key. Check ANTHROPIC_API_KEY in .env.' : error.message); } })).pipe(response);
  } catch (error) {
    if (error instanceof BadRequest) say(400, error.message);
    else { console.error(error); say(500, 'Something went wrong on my side. Please try again.'); }
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Qubit is listening on http://127.0.0.1:${PORT} with ${model}.`));
