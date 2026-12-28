'use strict';

/* Asks Qubit's server a question and passes the answer on as it is written.
   On the hosted site that is the Supabase function `qubit`, for signed-in learners. On this
   computer it is `npm run qubit`. The key for Claude lives on the server and never comes here. */
const Qubit = (() => {
  const LOCAL = 'http://127.0.0.1:8791/qubit';
  const local = !cloud && ['127.0.0.1', 'localhost'].includes(location.hostname);

  // Can a typed question go to the server? Until it answers, Qubit keeps to its script
  // and lectures have no "Ask Qubit" button.
  let up = false;
  const ready = () => up && (cloud ? Boolean(cloud.user) && !cloud.loading : local);
  async function look() {
    const signedIn = cloud ? Boolean(cloud.user) && !cloud.loading : local;
    if (signedIn && !up) up = await (cloud ? cloud.qubitAnswers() : fetch(LOCAL).then((response) => response.status === 405, () => false));
    document.documentElement.classList.toggle('qubit-on', ready());
    window.dispatchEvent(new Event('qubitchange'));
  }

  // The lecture the learner has open, such as beginner/6/3
  function here() {
    const place = /^#(beginner)\/day\/(\d+)(?:\/([1-4]))?$/.exec(location.hash);
    return place ? `${place[1]}/${place[2]}/${place[3] ?? 1}` : null;
  }

  // `messages` is the talk so far, ending with the question. `write` gets the answer so far.
  async function ask(messages, write, signal) {
    const body = { messages, here: here() };
    const response = cloud ? await cloud.askQubit(body, signal)
      : await fetch(LOCAL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    if (!response.ok) {
      const { error } = await response.json().catch(() => ({}));
      const problem = new Error(error ?? 'I can’t think straight right now. Please try again in a moment.');
      problem.known = true;
      throw problem;
    }
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let waiting = '';
    let answer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      waiting += value;
      const events = waiting.split('\n\n');
      waiting = events.pop();
      for (const event of events) {
        if (!event.startsWith('data: ')) continue;
        const data = JSON.parse(event.slice(6));
        if (data.error) { const problem = new Error(data.error); problem.known = true; throw problem; }
        if (data.text) { answer += data.text; write(answer); }
        if (data.done) return { answer: answer.trim(), left: data.left };
      }
    }
    throw new Error('The answer stopped early.');
  }

  // Plain text to safe HTML: paragraphs, short lists, bold words, and [[6.3]] as a link to a lecture
  function markup(text) {
    const link = (whole, day, lecture) => {
      const item = dailyCourses.beginner[day - 1]?.lectures[lecture - 1];
      return item ? `<a class="ref" href="#beginner/day/${Number(day)}/${lecture}">${escaped(item.title)}</a>` : '';
    };
    const line = (words) => escaped(words).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(])\*([^\s*][^*]*)\*/g, '$1<em>$2</em>').replace(/\[\[(\d{1,2})\.([1-4])\]\]/g, link);
    return text.replace(/\[\[?[\d.]*\]?$/, '').trim().split(/\n{2,}/).map((block) => {
      const rows = block.split('\n');
      let html = '';
      for (let i = 0; i < rows.length; i++) {
        if (!/^[-•*] /.test(rows[i])) { html += `<p>${line(rows[i])}</p>`; continue; }
        const items = [];
        while (i < rows.length && /^[-•*] /.test(rows[i])) items.push(`<li>${line(rows[i++].slice(2))}</li>`);
        i--;
        html += `<ul>${items.join('')}</ul>`;
      }
      return html;
    }).join('');
  }

  window.addEventListener(cloud ? 'cloudaccount' : 'load', look);
  if (cloud?.user) look();

  return { ready, look, ask, markup };
})();
