'use strict';

// Tells wave.js what to show: the film on the homepage, the word behind each
// lecture, and the header of a course page. Scroll position is the clock.
const Story = (() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.querySelector('.film');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t);
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
  const FILL = { beginner: [1, 0.16, 0.07], intermediate: [0.05, 0.62, 1], advanced: [0.34, 0.2, 1] };
  let view = '';
  let repaint = null;      // redraws the single frame shown when motion is reduced
  let restart = 0;

  if (!Wave || calm.matches) root.classList.add('still');

  // Camera that frames a flat object of the given size
  function frameWord([w, h], aspect, { fov = 30, pitch = 58, fill = 0.88, shift = [0, 0] } = {}) {
    const a = (pitch * Math.PI) / 180;
    const tan = Math.tan((fov * Math.PI) / 360);
    const d = Math.max(w / (2 * tan * aspect * fill), (h * Math.sin(a)) / (2 * tan * fill)) + (h * Math.cos(a)) / 2;
    return { cam: [0, d * Math.sin(a), d * Math.cos(a)], look: [0, 0, 0], fov, shift };
  }

  /* ---------- Homepage film ----------
     Five famous ideas, one after another. Positions are in screens of scroll:
     the equation, the cat, two linked arrows, a wall, two gaps, then the courses. */
  const CAT = [2.75, 3.98];
  const PAIR = [4.28, 5.3];
  const WALL = 5.35;
  const SLITS = 2.5;       // the double slit was timed from 3.45, this moves it back
  const DOORS = 7.1 + SLITS;
  const DOTS = 12000;
  let place = 0;           // eased scroll position, in screens
  let opened = 0;          // when the box was last opened
  let found = 0;           // which way it was: 0 or 1
  let settle = 0;          // 0 undecided, 1 decided
  let lastRipple = [0, 0, 0];
  const glow = [0, 0, 0];
  let chosen = -1;
  const beats = film ? [...film.querySelectorAll('.beat')].map((element) => ({ element, from: Number(element.dataset.from), to: Number(element.dataset.to || 99) })) : [];
  let doors = [];
  const counter = document.querySelector('#electrons');
  const counterWord = document.querySelector('#electrons-word');

  function scrolled() { return film ? clamp(-film.getBoundingClientRect().top / window.innerHeight, 0, 20) : 0; }

  /* Drawings. The pen works in scene units, white is where the wave starts. */
  const grey = (v) => `rgb(${v},${v},${v})`;
  function drawCat(pen, shape) {
    const k = 0.098;
    pen.save(); pen.scale(k, k); pen.translate(-51, -52);
    const line = (d, w, v = 255) => { pen.lineWidth = w; pen.strokeStyle = grey(v); pen.stroke(new Path2D(d)); };
    const fill = (d, v) => { pen.fillStyle = grey(v); pen.fill(new Path2D(d)); };
    if (shape === 'awake') {
      line('M74 92 C98 95 99 78 91 68 C85 59 90 49 98 53', 7);
      const body = 'M50 36 C31 39 25 62 22 80 C20 93 26 99 36 99 L68 99 C78 99 81 91 79 79 C76 61 69 40 50 36Z';
      const head = 'M30 24 C28 14 28 5 30 1 C36 3 43 8 46 11 C49 10.4 53 10.4 56 11 C59 8 66 3 72 1 C74 5 74 14 72 24 C75 36 66 44 51 44 C36 44 27 36 30 24Z';
      fill(body, 78); line(body, 5.2);
      line(head, 12, 0); fill(head, 78); line(head, 5.2);
      line('M50.5 76 L50.5 97', 3.4, 0);
      for (const x of [41.5, 60.5]) { pen.beginPath(); pen.ellipse(x, 25.5, 5.6, 6.4, 0, 0, 7); pen.fillStyle = grey(255); pen.fill(); pen.beginPath(); pen.ellipse(x, 25.5, 1.7, 5, 0, 0, 7); pen.fillStyle = '#000'; pen.fill(); }
      fill('M47.6 33.4 L54.4 33.4 L51 37.4Z', 255);
      line('M26 31 L9 27 M26 36 L10 38 M76 31 L93 27 M76 36 L92 38', 1.9);
    } else {
      const back = 'M24 99 C14 90 20 66 44 59 C70 52 96 66 97 85 C97 95 90 99 80 99Z';
      const head = 'M7 77 C4 67 4 59 5.6 52 C12 54 18 58.5 22 62.5 C27 61.4 33 61.4 38 62.5 C42 58.5 48 54 54.4 52 C56 59 56 67 53 77 C57 91 46 98 30 98 C14 98 3 91 7 77Z';
      fill(back, 78); line(back, 5.2); line('M71 92 C64 81 72 71 86 74', 3.4, 0);
      line(head, 12, 0); fill(head, 78); line(head, 5.2);
      line('M12.6 77 C15.6 82.6 22 82.6 25 77 M35 77 C38 82.6 44.4 82.6 47.4 77', 3.6);
      fill('M26.6 85 L33.4 85 L30 89Z', 255);
      line('M58 27 L70 27 L58 41 L70 41', 4.2); line('M80 3 L98 3 L80 22 L98 22', 5);
    }
    pen.restore();
  }
  // Two arrows that always disagree: (↑↓ and ↓↑), the shared state of an entangled pair
  function drawPair(pen, first) {
    for (const [x, up] of [[-3.5, first], [3.5, !first]]) {
      pen.save(); pen.translate(x, 0); if (!up) pen.scale(1, -1);
      pen.beginPath(); pen.arc(0, 0, 2.55, 0, 7); pen.lineWidth = 0.34; pen.strokeStyle = grey(150); pen.stroke();
      pen.beginPath(); pen.moveTo(0, 1.35); pen.lineTo(0, -1.3); pen.moveTo(-0.98, -0.42); pen.lineTo(0, -1.42); pen.lineTo(0.98, -0.42);
      pen.lineWidth = 0.62; pen.strokeStyle = '#fff'; pen.stroke(); pen.restore();
    }
  }
  const PICTURES = {
    quantum: (slot) => Wave.word(slot, 'Quantum'),
    awake: (slot) => Wave.picture(slot, 'awake', (pen) => drawCat(pen, 'awake')),
    asleep: (slot) => Wave.picture(slot, 'asleep', (pen) => drawCat(pen, 'asleep')),
    updown: (slot) => Wave.picture(slot, 'updown', (pen) => drawPair(pen, true)),
    downup: (slot) => Wave.picture(slot, 'downup', (pen) => drawPair(pen, false)),
  };
  const held = ['', ''];
  function hold(slot, name) { if (held[slot] !== name) { held[slot] = name; PICTURES[name](slot); } }

  // Opening the box settles it, at random, for a few seconds
  function look() {
    found = Math.random() < 0.5 ? 0 : 1;
    opened = Wave ? Wave.time : 0;
    const said = document.querySelector('#cat-says');
    if (said) said.textContent = found ? 'Asleep, this time.' : 'Awake, this time.';
  }

  function filmKeys(aspect) {
    const tall = aspect < 0.9;
    const wide = clamp(aspect / 1.6, 0.35, 1.25);
    const width = Wave.canvas.clientWidth || 1440;
    const margin = clamp(width * 0.028, 20, 44);
    const hero = frameWord([13.6, 3.4], aspect, { fill: (1 - (2 * margin) / width) * 1.026, pitch: tall ? 70 : 56, shift: [0, tall ? 0.16 : 0.13] });
    const cat = frameWord([9.6, 10.4], aspect, { fov: 32, pitch: 66, fill: tall ? 0.84 : 0.72, shift: [tall ? 0 : 0.42, tall ? -0.36 : -0.04] });
    const pair = frameWord([13, 5.6], aspect, { fov: 32, pitch: 58, fill: tall ? 0.92 : 0.74, shift: [0, tall ? -0.16 : -0.2] });
    const tanD = Math.tan((44 * Math.PI) / 360);
    // Fringes are λL/d apart. The slits are placed so the bright ones land in thirds of the screen.
    const D = (2 / 3) * 17 * tanD * aspect;
    const lambda = tall ? 0.36 : 0.95;
    const gap = clamp((lambda * 18) / D / 2, 0.8, 1.7);
    const slit = { k: (2 * Math.PI) / lambda, gap, gapW: tall ? 0.42 : 0.55, patternD: D };
    const sea = { centre: [0, -7], span: [Math.max(26, 38 * wide), 30] };
    const pool = { centre: [0, 0], span: [22, 22] };
    const S = SLITS;
    return [
      [0, { ...hero, t: [0, 0], spread: [0, 0], soft: 0.068, height: 0.5, sky: 2.3, f0: 0.5, centre: [0, 0], span: [20, 20], ...slit }],
      [0.12, {}],
      [0.95, { t: [0.085, 0.3], spread: [0.15, 1], soft: 0.075, cam: [0, 7, 9 / Math.sqrt(wide)], look: [0, 0, -0.6], fov: 38, shift: [0, 0], height: 0.55, sky: 1.35 }],
      [1.75, { t: [0.2, 0.3], spread: [1, 1], soft: 0.09, cam: [-2.4, 1.5, 6.6], look: [0.6, 1.0, -7], fov: 46, shift: [0, -0.12], height: 0.62, sky: 1.05, f0: 0.45, ...sea }],
      [2.3, { t: [0.26, 0.27], cam: [0.2, 2.2, 6.8], look: [-0.2, 0.9, -7] }],
      // the sea gathers itself into a cat
      [2.72, { t: [0.3, 0.1], cam: mix([0.2, 2.2, 6.8], cat.cam, 0.6), look: [0, 0, -1.5], fov: 38, shift: mix([0, -0.12], cat.shift, 0.6), sky: 1.0, soft: 0.08, ...pool }],
      [CAT[0] + 0.32, { ...cat, t: [0, 0], spread: [0, 0], soft: 0.062, height: 0.5, sky: 2.0, f0: 0.5 }],
      [CAT[1] - 0.2, {}],
      // and lets go again, into two arrows
      [4.12, { t: [0.13, 0.13], spread: [0.5, 0.5], cam: mix(cat.cam, pair.cam, 0.5), shift: mix(cat.shift, pair.shift, 0.5), sky: 1.5 }],
      [PAIR[0] + 0.24, { ...pair, t: [0, 0], spread: [0, 0], soft: 0.06, sky: 2.0 }],
      [PAIR[1] - 0.12, {}],
      // a wall comes up out of the water
      [WALL + 0.12, { t: [0.09, 0.09], spread: [0.3, 0.3], cam: [tall ? 1.6 : 2.0, tall ? 21 : 14.6, tall ? 9 : 7.4], look: [0, 0, 1.4], fov: 36, shift: [tall ? 0 : 0.3, tall ? -0.4 : -0.04], sky: 1.7, gapW: 0, wallH: 0, height: 0.6, centre: [0, 0], span: [30, 30] }],
      [WALL + 0.5, { cam: [tall ? 1.6 : 2.6, tall ? 20 : 13.8, tall ? 9.4 : 7.8], shift: [tall ? 0 : 0.42, tall ? -0.4 : -0.04], wallH: 0.8, sky: 1.9 }],
      [6.3, { cam: [tall ? 1.2 : 1.8, tall ? 19 : 13.0, tall ? 9.8 : 8.2], wallH: 0.8, gapW: 0, tank: 0, pattern: 0 }],
      [4.05 + S + 0.2, { cam: [tall ? 0.5 : 2.3, 1.9, tall ? 17 : 10.5], look: [tall ? 0 : 0.6, 1.9, -16], fov: 44, shift: [0, -0.16], ...sea, gapW: slit.gapW, wallH: 24, tank: tall ? 0.15 : 0.3, height: 0.5, sky: 0.36, f0: 0.5, pattern: 0.2, fringe: 0 }],
      [4.75 + S, { cam: [gap, 1.35, 2.6], look: [gap * 0.5, 1.6, -16], shift: [0, -0.05], pattern: 0.12 }],
      [5.3 + S, { cam: [0, 3.2, 1], look: [0, 3.2, -16], shift: [0, 0.12], pattern: 0.05, fringe: 0.25, sky: 0.26 }],
      [6.2 + S, { pattern: 0.36, fringe: 1, sky: 0.24, dotFade: 1, lampI: [0, 0, 0], swell: 0 }],
      [6.72 + S, { pattern: 0, dotFade: 0, lampI: [1, 1, 1], sky: 0.12, tank: 0.1 }],
      [DOORS - 0.02, { cam: [0, 1.7, 1], look: [0, 1.7, -16], shift: [0, tall ? 0.34 : -0.5], pattern: 0, tank: 0, dotFade: 0, lampI: [1, 1, 1], swell: 0.045, sky: 0.09, f0: 0.55 }],
      [20, {}],
    ];
  }

  // Each key only lists what changes. Missing values carry over.
  function between(keys, p) {
    let i = 0;
    while (i < keys.length - 2 && p >= keys[i + 1][0]) i++;
    const [a, from] = keys[i];
    const [b, to] = keys[i + 1];
    const t = smooth(a, b, p);
    const out = {};
    for (const name in to) out[name] = from[name] === undefined ? to[name] : mix(from[name], to[name], t);
    return out;
  }
  let cached = 0;
  let keys = null;
  function filled(aspect) {
    if (keys && cached === aspect) return keys;
    cached = aspect;
    let state = { dotFade: 1, lampI: [0, 0, 0], wallH: 0, tank: 0, pattern: 0, fringe: 1, swell: 0, fill: [0.5, 0.11, 0.06] };
    keys = filmKeys(aspect).map(([at, change]) => { state = { ...state, ...change }; return [at, state]; });
    return keys;
  }

  // Which drawing sits in which slot, and how much of each is showing. A slot only
  // changes its drawing while it is silent, so the swap is never seen.
  function cast(time, dt) {
    const p = place;
    if (p < 2.32) { hold(0, 'quantum'); if (p > 1.2) hold(1, 'awake'); return [1, 0]; }
    if (p < 2.6) { hold(0, 'quantum'); hold(1, 'awake'); const c = smooth(2.32, 2.58, p); return [Math.sqrt(1 - c), Math.sqrt(c)]; }
    const inCat = p < 4.0;
    // two drawings at once: how far it leans towards the second one swings back and forth
    const free = inCat ? smooth(CAT[0] + 0.22, CAT[0] + 0.42, p) * smooth(CAT[1], CAT[1] - 0.14, p) : smooth(PAIR[0] + 0.14, PAIR[0] + 0.34, p) * smooth(PAIR[1], PAIR[1] - 0.14, p);
    const decided = opened && time - opened < 5.5;
    settle = near(settle, decided ? 1 : 0, decided ? 9 : 2.2, dt);
    const swing = 0.5 - 0.5 * Math.cos(time * 1.05);
    const lean = free * mix(smooth(0.28, 0.72, swing), found, settle) * (Math.PI / 2);
    const blur = free * (1 - settle) * Math.sin(2 * lean) * 0.012;
    if (inCat) { hold(1, 'awake'); if (free > 0 || p < 3.7) hold(0, 'asleep'); return [Math.sin(lean), Math.cos(lean), blur]; }
    // hand over from the cat to the arrows while both are only ripples
    const c = smooth(4.02, 4.2, p);
    if (c < 1) { hold(0, 'updown'); hold(1, 'awake'); return [Math.sqrt(c), Math.sqrt(1 - c)]; }
    hold(0, 'updown'); hold(1, 'downup');
    const gone = 1 - smooth(PAIR[1] - 0.02, WALL + 0.14, p);
    return [Math.cos(lean) * gone, Math.sin(lean) * gone, blur];
  }

  function filmScene(time, dt) {
    const target = scrolled();
    place = Math.abs(target - place) > 3 ? target : near(place, target, 9, dt);
    const aspect = Wave.aspect;
    const s = between(filled(aspect), place);

    // Opening: the same equation run backwards, from noise to a word
    const since = time - restart;
    const back = 1 - clamp(since / 4.4);
    const intro = 0.75 * back ** 3.4;
    const [a, b, blur = 0] = cast(time, dt);
    s.amp = [a, b];
    const stir = place > 1 && place < 2.6 ? Math.sin(time * 0.22) * 0.02 * smooth(1, 1.6, place) * smooth(2.6, 2.2, place) : 0;
    const alive = 0.004 + 0.003 * Math.sin(since * 0.9);
    s.t = [s.t[0] + intro + (place < 1 ? (0.0075 + 0.0035 * Math.sin(since * 0.7)) * (1 - smooth(0.2, 0.9, place)) : alive) + stir + blur, s.t[1] + alive + blur];
    s.spread = [Math.max(s.spread[0], smooth(0.02, 0.16, intro)), s.spread[1]];
    s.soft = Math.max(s.soft, 0.06 + 0.05 * smooth(0, 0.3, intro));
    s.expo = smooth(0, 0.6, since);
    if (back > 0) s.cam = s.cam.map((v) => v * (1 + 0.16 * back ** 2.2));
    s.packet = place < 2.6 ? 1 : 0;

    // A packet runs at the wall every few seconds. Some of it is always found behind.
    if (place > WALL && place < 6.75) {
      const T = (time % 5.2) / 5.2;
      s.tun = [2.1 * smooth(WALL + 0.25, WALL + 0.55, place) * smooth(6.72, 6.45, place) * smooth(0, 0.1, T) * smooth(1, 0.86, T), 7.6 - 15.4 * T, 1.15, 1.7];
      s.k = 5.4;
    }

    s.wall = s.wallH > 0.02 && place < 5.6 + SLITS ? 1 : 0;
    s.wallZ = 2;
    const run = clamp((place - 4.15 - SLITS) / 2.0);
    s.count = place < 4.15 + SLITS ? 0 : Math.exp(Math.log(DOTS) * run ** 1.15);
    if (counter && place > 4 + SLITS && place < 7 + SLITS) {
      const n = Math.max(1, Math.floor(s.count));
      const text = n.toLocaleString('en');
      if (counter.textContent !== text) { counter.textContent = text; counterWord.textContent = n === 1 ? 'electron' : 'electrons'; }
    }

    // Stripes slide into place as the three courses
    const narrow = smooth(6.3 + SLITS, 6.85 + SLITS, place);
    const settled = smooth(6.72 + SLITS, DOORS - 0.02, place);
    const D = s.patternD;
    s.lampX = [-D, 0, D];
    s.lampW = [0.05, 0.05, 0.05];
    if (narrow > 0 && doors.length) {
      const box = Wave.canvas.getBoundingClientRect();
      const reach = Math.tan((s.fov * Math.PI) / 360) * aspect * (s.cam[2] + 16);
      const start = 1.1 * (1 - narrow);
      s.lampX = s.lampX.map((x, i) => {
        if (aspect < 0.9) return x * 0.94;
        const left = doors[i].getBoundingClientRect().left - box.left;
        return mix(x, (((left + 1) / box.width) * 2 - 1) * reach, settled);
      });
      s.lampW = s.lampW.map((w, i) => {
        glow[i] = near(glow[i], chosen === i ? 1 : 0, 7, dt);
        return w + start + glow[i] * 0.16;
      });
      const some = Math.max(...glow);
      s.lampI = s.lampI.map((v, i) => v * (0.3 + 0.7 * narrow) * (0.92 - 0.55 * some * (1 - glow[i]) + 0.25 * glow[i]));
    }
    return s;
  }

  function syncBeats() {
    if (!film || view !== 'home') return;
    const p = scrolled();
    for (const beat of beats) beat.element.classList.toggle('on', p >= beat.from && p < beat.to);
    root.classList.toggle('in-film', p < DOORS + 0.9);
    const visible = film.getBoundingClientRect().bottom > 0;
    if (Wave && !calm.matches) {
      if (visible && !running) { running = true; Wave.scene(filmScene); }
      if (!visible && running) { running = false; Wave.stop(); Wave.scene(null); }
    }
  }
  let running = false;
  window.addEventListener('scroll', syncBeats, { passive: true });
  window.addEventListener('resize', syncBeats);

  if (film) {
    // Tabbing to a control in a later beat brings that beat on screen
    film.addEventListener('focusin', (event) => {
      const beat = beats.find((item) => item.element.contains(event.target));
      const p = scrolled();
      if (beat && (p < beat.from || p >= beat.to) && !root.classList.contains('still')) window.scrollTo(0, (beat.from + 0.1) * window.innerHeight);
    });
    document.querySelector('#look')?.addEventListener('click', look);
    window.addEventListener('pointermove', (event) => {
      if (!Wave || view !== 'home' || !running || event.pointerType === 'touch' || place > 2.2) return;
      const at = Wave.touch(event.clientX, event.clientY);
      const now = performance.now();
      if (!at || now - lastRipple[2] < 70 || Math.hypot(at[0] - lastRipple[0], at[1] - lastRipple[1]) < 0.35) return;
      lastRipple = [...at, now];
      Wave.particle(at[0], at[1], { amp: 0.42, rate: 0.17, life: 0.8 });
    }, { passive: true });
    film.addEventListener('pointerdown', (event) => {
      if (!Wave || !running || event.target.closest('a, button')) return;
      const at = Wave.touch(event.clientX, event.clientY);
      if (!at) return;
      if (place > CAT[0] && place < PAIR[1]) look();
      else if (place < 2.4) Wave.particle(at[0], at[1], { amp: 1.6, rate: 0.15, life: 1.4 });
    });
  }

  function bindDoors(list) {
    doors = [...list];
    for (const [i, door] of doors.entries()) {
      for (const type of ['pointerenter', 'focusin']) door.addEventListener(type, () => { chosen = i; });
      for (const type of ['pointerleave', 'focusout']) door.addEventListener(type, () => { chosen = -1; });
    }
  }

  /* ---------- A word that comes into focus, for lectures and courses ---------- */
  const lesson = { text: '', slot: 0, focus: 1, now: 1, fade: [1, 0], times: [0.3, 0.3], sizes: [[8, 3], [8, 3]], level: 'beginner', look: null };

  // Splits a title into short lines that suit the space
  function wrap(title, aspect) {
    const words = title.split(' ');
    const lines = Math.min(words.length, aspect > 1.6 ? 1 + (title.length > 22) : aspect > 1 ? 2 : title.length > 26 ? 4 : 3);
    let best = null;
    const total = 1 << (words.length - 1);
    for (let cut = 0; cut < Math.min(total, 512); cut++) {
      const out = [words[0]];
      for (let i = 1; i < words.length; i++) (cut >> (i - 1)) & 1 ? out.push(words[i]) : (out[out.length - 1] += ` ${words[i]}`);
      if (out.length > lines) continue;
      const w = Math.max(...out.map((l) => l.length)) * 0.56;
      const h = out.length;
      const score = Math.min((aspect * 0.86) / w, 0.8 / h);
      if (!best || score > best.score) best = { score, text: out.join('\n') };
    }
    return best ? best.text : title;
  }

  function wordScene(time, dt) {
    const aspect = Wave.aspect;
    const other = 1 - lesson.slot;
    lesson.now = near(lesson.now, lesson.focus, 1.7, dt);
    const size = lesson.sizes[lesson.slot];
    // Small letters blur sooner, so time runs slower for them
    const pace = clamp((size[1] / lesson.text.split('\n').length / 3.7) ** 2, 0.12, 1.3);
    lesson.times[lesson.slot] = pace * (0.2 * (1 - lesson.now) ** 1.5 + 0.006 + 0.0025 * Math.sin(time * 0.8));
    lesson.times[other] += dt * 0.09;
    lesson.fade[lesson.slot] = near(lesson.fade[lesson.slot], 1, 3.2, dt);
    lesson.fade[other] = near(lesson.fade[other], 0, 4.5, dt);
    const shot = frameWord(size, aspect, { fov: 28, pitch: 64, fill: aspect > 1.6 ? 0.74 : 0.84 });
    lesson.look = lesson.look && Math.abs(lesson.look.aspect - aspect) < 0.01 ? { aspect, cam: mix(lesson.look.cam, shot.cam, 1 - Math.exp(-3 * dt)) } : { aspect, cam: shot.cam };
    const spread = lesson.times.map((t) => smooth(0.01, 0.12, t));
    return {
      ...shot, cam: lesson.look.cam, t: lesson.times, amp: lesson.fade, spread, soft: 0.05 + 0.04 * (1 - lesson.now),
      height: 0.5, sky: 2.3, f0: 0.55, centre: [0, 0], span: [22, 22], fill: FILL[lesson.level], expo: smooth(0, 0.8, time - restart),
    };
  }

  function show(title, focus, level, shown = 0.1) {
    lesson.focus = clamp(focus);
    lesson.level = level;
    if (!Wave) return;
    const text = wrap(title, Wave.aspect);
    if (text !== lesson.text) {
      lesson.slot = 1 - lesson.slot;
      lesson.text = text;
      lesson.now = Math.min(shown, lesson.focus);
      lesson.sizes[lesson.slot] = Wave.word(lesson.slot, text, { maxH: 13, maxW: 13 });
    }
    if (calm.matches) { lesson.now = 1; lesson.fade = [0, 0]; lesson.fade[lesson.slot] = 1; lesson.times = [0, 0]; repaint = () => { lesson.look = null; Wave.still((t) => ({ ...wordScene(t, 0), expo: 1, t: [0.006, 0.006] })); }; requestAnimationFrame(repaint); }
  }

  /* ---------- Switching pages ---------- */
  function enter(name) {
    const changed = name !== view;
    view = name;
    if (name !== 'home') root.classList.remove('in-film');
    if (!Wave) { syncBeats(); return; }
    const stage = document.querySelector(`main:not([hidden]) [data-stage]`);
    if (stage && Wave.canvas.parentElement !== stage) stage.prepend(Wave.canvas);
    if (!changed && name !== 'track') { syncBeats(); return; }
    Wave.clear();
    lesson.fade = [0, 0];
    lesson.look = null;
    opened = 0;
    settle = 0;
    held[0] = held[1] = '';
    restart = Wave.time;
    running = false;
    if (name === 'home') {
      place = scrolled();
      lesson.text = '';
      if (calm.matches) PICTURES.quantum(0);
      if (calm.matches) { repaint = () => Wave.still(() => ({ ...filled(Wave.aspect)[0][1], t: [0.007, 0], expo: 1 })); repaint(); }
      else syncBeats();
    } else if (stage) {
      keys = null;
      if (!calm.matches) { running = true; Wave.scene(wordScene); }
    } else Wave.scene(null);
  }
  if (Wave && calm.matches) window.addEventListener('resize', () => repaint && repaint());
  if (Wave) Wave.ready(() => root.classList.add('wave-on'));

  return { enter, show, bindDoors };
})();
