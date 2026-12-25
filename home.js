'use strict';

// The practical parts of the homepage: a question to try, a search over every topic, and
// three small live drawings of famous ideas.
(() => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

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
    if (!words.length) return plain(text).trim().length > 1 ? index.slice(0, 6).map((topic) => ({ topic })) : [];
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
    return found.sort((a, b) => b.score - a.score).slice(0, 6);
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

  /* ---------- Three famous ideas, drawn live ---------- */
  const W = 360;
  const H = 184;
  const chalk = '#eef1f2';
  const boxes = [...document.querySelectorAll('[data-idea]')].map((card) => {
    const canvas = card.querySelector('canvas');
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 1.25;
    canvas.width = W * scale;
    canvas.height = H * scale;
    const pen = canvas.getContext('2d');
    return { card, pen, scale, note: card.querySelector('.idea-note') };
  });
  const say = (box, text) => { if (box.note.textContent !== text) box.note.textContent = text; };

  /* the cat, awake and asleep at once. Pointing at it settles which. */
  const CATS = {
    awake: { body: 'M50 36 C31 39 25 62 22 80 C20 93 26 99 36 99 L68 99 C78 99 81 91 79 79 C76 61 69 40 50 36Z', head: 'M30 24 C28 14 28 5 30 1 C36 3 43 8 46 11 C49 10.4 53 10.4 56 11 C59 8 66 3 72 1 C74 5 74 14 72 24 C75 36 66 44 51 44 C36 44 27 36 30 24Z', tail: 'M74 92 C98 95 99 78 91 68 C85 59 90 49 98 53', more: 'M50.5 78 L50.5 98 M26 31 L9 27 M26 36 L10 38 M76 31 L93 27 M76 36 L92 38' },
    asleep: { body: 'M24 99 C14 90 20 66 44 59 C70 52 96 66 97 85 C97 95 90 99 80 99Z', head: 'M7 77 C4 67 4 59 5.6 52 C12 54 18 58.5 22 62.5 C27 61.4 33 61.4 38 62.5 C42 58.5 48 54 54.4 52 C56 59 56 67 53 77 C57 91 46 98 30 98 C14 98 3 91 7 77Z', tail: 'M71 92 C64 81 72 71 86 74', more: 'M12.6 77 C15.6 82.6 22 82.6 25 77 M35 77 C38 82.6 44.4 82.6 47.4 77 M58 27 L70 27 L58 41 L70 41 M80 3 L98 3 L80 22 L98 22' },
  };
  for (const cat of Object.values(CATS)) for (const key of Object.keys(cat)) cat[key] = new Path2D(cat[key]);
  let found = -1;
  function drawCat(pen, name, alpha) {
    if (alpha < 0.01) return;
    const cat = CATS[name];
    pen.save();
    pen.translate(W / 2 - 75, 24);
    pen.scale(1.5, 1.5);
    pen.globalAlpha = alpha;
    pen.lineWidth = 2.4;
    pen.lineCap = pen.lineJoin = 'round';
    pen.strokeStyle = chalk;
    pen.stroke(cat.tail);
    for (const part of [cat.body, cat.head]) { pen.fillStyle = '#2a2a29'; pen.fill(part); pen.stroke(part); }
    pen.lineWidth = 1.8;
    pen.stroke(cat.more);
    if (name === 'awake') for (const x of [41.5, 60.5]) { pen.fillStyle = '#ffc457'; pen.beginPath(); pen.ellipse(x, 25.5, 5.2, 6, 0, 0, 7); pen.fill(); pen.fillStyle = '#111'; pen.beginPath(); pen.ellipse(x, 25.5, 1.7, 4.8, 0, 0, 7); pen.fill(); }
    pen.restore();
  }
  function cat(box, time) {
    const lean = 0.5 + 0.3 * Math.sin(time * 1.6);
    drawCat(box.pen, 'asleep', found < 0 ? 1 - lean : found);
    drawCat(box.pen, 'awake', found < 0 ? lean : 1 - found);
    say(box, found < 0 ? 'Nobody has looked' : found ? 'You looked: asleep' : 'You looked: awake');
  }
  boxes[0].card.addEventListener('pointerenter', () => { found = Math.random() < 0.5 ? 0 : 1; });
  boxes[0].card.addEventListener('pointerleave', () => { found = -1; });

  /* tunnelling: the one-dimensional Schrödinger equation, stepped with Crank and Nicolson's method */
  const N = 240;
  const DX = 0.1;
  const DT = 0.0125;
  const WALL = [N / 2 - 2, N / 2 + 2];
  const [re, im, ar, ai, br, bi] = Array.from({ length: 6 }, () => new Float64Array(N));
  let run = 0;
  let through = 0;
  function throwWave() {
    run = 0;
    for (let i = 0; i < N; i++) {
      const x = (i - N / 2) * DX + 6;
      const g = Math.exp((-x * x) / (4 * 1.05 ** 2));
      re[i] = g * Math.cos(4 * x);
      im[i] = g * Math.sin(4 * x);
    }
  }
  const div = (a, b, c, d) => { const m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; };
  function step() {
    run += DT;
    const off = (-0.5 / (DX * DX)) * (DT / 2);
    let [pr, pi, qr, qi] = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const h = (1 / (DX * DX) + (i >= WALL[0] && i < WALL[1] ? 10 : 0)) * (DT / 2);
      const lr = i ? re[i - 1] : 0; const li = i ? im[i - 1] : 0;
      const rr = i < N - 1 ? re[i + 1] : 0; const ri = i < N - 1 ? im[i + 1] : 0;
      const dr = re[i] + h * im[i] + off * (li + ri);
      const di = im[i] - h * re[i] - off * (lr + rr);
      const mr = 1 + off * pi; const mi = h - off * pr;
      [pr, pi] = div(0, off, mr, mi);
      [qr, qi] = div(dr + off * qi, di - off * qr, mr, mi);
      ar[i] = pr; ai[i] = pi; br[i] = qr; bi[i] = qi;
    }
    for (let i = N - 1; i >= 0; i--) {
      const nr = i < N - 1 ? re[i + 1] : 0; const ni = i < N - 1 ? im[i + 1] : 0;
      re[i] = br[i] - (ar[i] * nr - ai[i] * ni);
      im[i] = bi[i] - (ar[i] * ni + ai[i] * nr);
    }
    let left = 0; let right = 0;
    for (let i = 0; i < N; i++) { const p = re[i] * re[i] + im[i] * im[i]; if (i < WALL[1]) left += p; else right += p; }
    through = right / (left + right);
  }
  throwWave();
  function tunnel(box, time, dt) {
    for (let k = Math.round(clamp(dt * 90, 0, 4)); k > 0; k--) step();
    if (run > 3.6) throwWave();
    const { pen } = box;
    const show = smooth(0, 0.25, run) * smooth(3.6, 3.35, run);
    const x = (i) => ((i - 18) / (N - 36)) * W;
    const base = 172;
    pen.fillStyle = '#f2926b';
    pen.fillRect(x(WALL[0]) - 2, 48, x(WALL[1]) - x(WALL[0]) + 4, base - 48);
    pen.beginPath();
    pen.moveTo(0, base);
    for (let i = 18; i <= N - 18; i++) pen.lineTo(x(i), base - 96 * show * (re[i] * re[i] + im[i] * im[i]));
    pen.lineTo(W, base);
    pen.fillStyle = 'rgba(238,241,242,.2)';
    pen.fill();
    pen.strokeStyle = chalk;
    pen.lineWidth = 2.4;
    pen.lineJoin = 'round';
    pen.stroke();
    say(box, run < 1.1 ? 'A wave meets a wall' : `${Math.round(through * 100)}% got through`);
  }

  /* the double slit: one dot at a time, placed by the odds the wave gives */
  let dots = [];
  let age = 0;
  const odds = (x) => Math.cos(x * 0.105) ** 2 * (Math.abs(x) < 0.01 ? 1 : (Math.sin(x * 0.0185) / (x * 0.0185)) ** 2);
  function slits(box, time, dt) {
    age += dt;
    const want = Math.min(1800, 1 + Math.exp(age * 0.95));
    while (dots.length < want) { const x = (Math.random() - 0.5) * W; if (Math.random() < odds(x)) dots.push([W / 2 + x, 22 + Math.random() * 146]); }
    const { pen } = box;
    pen.globalAlpha = smooth(11.5, 10.8, age);
    pen.fillStyle = chalk;
    for (const [x, y] of dots) pen.fillRect(x - 1, y - 1, 2, 2);
    pen.globalAlpha = 1;
    say(box, `${dots.length.toLocaleString('en')} ${dots.length === 1 ? 'electron' : 'electrons'} so far`);
    if (age > 11.5) { age = 0; dots = []; }
  }

  const DRAW = [cat, tunnel, slits];
  function paint(time, dt) {
    boxes.forEach((box, i) => {
      box.pen.setTransform(box.scale, 0, 0, box.scale, 0, 0);
      box.pen.clearRect(0, 0, W, H);
      DRAW[i](box, time, dt);
    });
  }
  let raf = 0;
  let last = 0;
  function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, 0.05); last = now; paint(now / 1000, dt); }
  if (calm.matches || !('IntersectionObserver' in window)) {
    // a still page shows each idea at its most telling moment
    while (run < 2.9) step();
    age = 7.6;
    paint(0, 0);
  } else {
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (entry.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }).observe(document.querySelector('.ideas'));
  }
})();
