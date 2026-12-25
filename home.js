'use strict';

// The practical part of the homepage: a search over every topic, and a question to try.
(() => {
  /* ---------- The first question of the first lecture ---------- */
  const tryBox = document.querySelector('#try');
  // One light wave. Red to blue is about 700 to 450 nanometres, and both move at the same speed.
  // It is drawn a little longer than its window so that it can slide along by one wavelength.
  function wave(length) {
    let d = '';
    for (let x = -length; x <= 260 + length; x += 2) d += `${d ? 'L' : 'M'}${x} ${(26 - 17 * Math.sin((x / length) * Math.PI * 2)).toFixed(1)}`;
    return `<svg viewBox="0 0 260 52" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" style="--step: ${length}px; --time: ${(length / 26).toFixed(2)}s"/></svg>`;
  }
  for (const button of tryBox.querySelectorAll('[data-light]')) {
    button.insertAdjacentHTML('afterbegin', wave(button.dataset.light === 'red' ? 81 : 52));
    button.addEventListener('click', () => {
      const right = button.dataset.light === 'blue';
      for (const other of tryBox.querySelectorAll('[data-light]')) {
        other.setAttribute('aria-pressed', String(other === button));
        other.classList.toggle('right', other.dataset.light === 'blue');
      }
      tryBox.classList.add('done');
      tryBox.querySelector('#try-reply').innerHTML = `<strong>${right ? 'Right.' : 'It’s blue.'}</strong> Blue light has the higher frequency f, and a photon’s energy is E = hf.`;
    });
  }

  /* ---------- Topic search ---------- */
  const field = document.querySelector('#topic-search');
  const list = document.querySelector('#topic-results');
  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-–—]/g, ' ').replace(/tunnelling/g, 'tunneling').replace(/quantised|quantisation/g, 'quantized').replace(/[^a-z0-9ψλ ]/g, '');
  // Everyday words that the lectures call something else
  const ALSO = { cat: 'superposition', schrodingers: 'schrodinger', electron: 'electron', laser: 'coherent light', atom: 'hydrogen', atoms: 'atomic', computer: 'qubits', computing: 'qubits', computers: 'qubits', qubit: 'qubits', led: 'light emitting', light: 'photon', heisenberg: 'uncertainty' };
  const index = courses.flatMap((course) => dailyCourses[course.id].map((topic, i) => ({
    course, number: i + 1, title: topic.title.replace(/^Month-end/, 'Final'), name: plain(topic.title),
    parts: topic.lectures.map((lecture) => ({ title: lecture.title, name: plain(lecture.title), body: plain(lecture.reading) })),
  })));
  const starts = (text, word) => ` ${text}`.includes(` ${word}`);
  function search(text) {
    const words = plain(text).split(' ').filter((word) => word && !['the', 'a', 'of', 'in', 'and', 'what', 'is', 'how', 'does', 'quantum', 'mechanics'].includes(word)).map((word) => ALSO[word] || word);
    if (!words.length) return plain(text).trim().length > 1 ? index.slice(0, 4).map((topic) => ({ topic })) : [];
    const found = [];
    for (const topic of index) {
      let score = 0;
      let via = null;
      const all = words.every((word) => {
        if (starts(topic.name, word)) { score += 12; return true; }
        const lecture = topic.parts.find((part) => starts(part.name, word));
        if (lecture) { score += 7; via ||= lecture; return true; }
        const inside = topic.parts.find((part) => starts(part.body, word));
        if (inside) { score += 2; via ||= inside; return true; }
        return false;
      });
      if (all) found.push({ topic, via, score });
    }
    // best match first, and the easier course first when two are equal
    return found.sort((a, b) => b.score - a.score).slice(0, 4);
  }
  let at = -1;
  const rows = () => [...list.querySelectorAll('[role="option"]')];
  function mark(i) {
    at = i;
    rows().forEach((row, k) => row.setAttribute('aria-selected', String(k === i)));
    if (i >= 0) field.setAttribute('aria-activedescendant', `topic-hit-${i}`); else field.removeAttribute('aria-activedescendant');
  }
  function close() { list.hidden = true; field.setAttribute('aria-expanded', 'false'); mark(-1); }
  function render() {
    const text = field.value.trim();
    if (!text) { close(); return; }
    const hits = search(text);
    list.innerHTML = hits.length
      ? hits.map(({ topic, via }, i) => `<a role="option" id="topic-hit-${i}" aria-selected="false" tabindex="-1" class="${topic.course.id}" href="#${topic.course.id}/topic/${topic.number}"><strong>${escaped(topic.title)}</strong><span>${via ? `${escaped(via.title)} · ` : ''}<b>${topic.course.level}</b>, ${topicName(topic.course.id, topic.number)}</span></a>`).join('')
      : '<p>Nothing by that name yet. Try “waves”, “spin” or “energy”.</p>';
    list.hidden = false;
    field.setAttribute('aria-expanded', 'true');
    mark(-1);
  }
  field.addEventListener('input', render);
  field.addEventListener('focus', render);
  field.addEventListener('keydown', (event) => {
    const all = rows();
    if (event.key === 'Escape') { close(); return; }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && all.length) {
      event.preventDefault();
      mark((at + (event.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length);
    }
  });
  field.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (list.hidden) render();
    const hit = rows()[Math.max(at, 0)];
    if (hit) { close(); location.hash = hit.hash; }
  });
  document.addEventListener('pointerdown', (event) => { if (!event.target.closest('.find')) close(); });
  field.form.addEventListener('focusout', (event) => { if (!field.form.contains(event.relatedTarget)) setTimeout(close, 120); });
  document.addEventListener('viewchange', close);
})();
