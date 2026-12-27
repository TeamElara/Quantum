// Makes the PDF files in ../pdf from the Beginner notes. Run it again after changing the notes:
//   node tools/make-pdfs.mjs
// It needs Node 22 and Google Chrome. Set CHROME to use another Chromium browser.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = import.meta.dirname;
const out = join(here, '..', 'pdf');
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = mkdtempSync(join(tmpdir(), 'quantum-pdf-'));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--allow-file-access-from-files', 'about:blank']);

try {
  const port = await new Promise((resolve, reject) => {
    browser.on('error', reject);
    browser.on('exit', () => reject(new Error('Chrome closed before it was ready.')));
    browser.stderr.on('data', (text) => { const found = /:(\d+)\/devtools/.exec(text); if (found) resolve(found[1]); });
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((target) => target.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => { socket.onopen = resolve; });
  let count = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!id) return;
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error) reject(new Error(error.message)); else resolve(result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { waiting.set(++count, { resolve, reject }); socket.send(JSON.stringify({ id: count, method, params })); });

  async function save(query, name, label) {
    await send('Page.navigate', { url: `file://${here}/print.html${query}` });
    for (let tries = 0; ; tries++) {
      const { result } = await send('Runtime.evaluate', { expression: `location.search === ${JSON.stringify(query)} && document.documentElement.dataset.ready === 'yes'` });
      if (result.value) break;
      if (tries > 100) throw new Error(`${name} did not load`);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const small = 'font: 8px Helvetica, Arial; color: #77776f; width: 100%; padding: 0 19mm; display: flex; justify-content: space-between;';
    const { data } = await send('Page.printToPDF', {
      printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true, generateDocumentOutline: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: `<div style="${small}"><span>Quantum in Four · ${label}</span><span class="pageNumber"></span></div>`,
    });
    const file = Buffer.from(data, 'base64');
    writeFileSync(join(out, name), file);
    console.log(`${name}  ${Math.round(file.length / 1024)} KB`);
  }

  mkdirSync(out, { recursive: true });
  for (let day = 1; day <= 30; day++) await save(`?day=${day}`, `quantum-in-four-beginner-day-${String(day).padStart(2, '0')}.pdf`, `Beginner, Day ${day}`);
  await save('', 'quantum-in-four-beginner-all-notes.pdf', 'Beginner notes');
} finally {
  browser.removeAllListeners('exit');
  browser.kill();
  await new Promise((resolve) => setTimeout(resolve, 500));
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
process.exit(0);
