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

  /* ---------- Homepage film ---------- */
  const DOORS = 7.1;       // screens of scroll before the courses
  const CUT = 2.55;        // where looking collapses the wave
  const DOTS = 12000;
  let place = 0;           // eased scroll position, in screens
  let collapse = 0;
  let looked = false;
  let nextLook = 0;
  let lastRipple = [0, 0, 0];
  const glow = [0, 0, 0];
  let chosen = -1;
  const beats = film ? [...film.querySelectorAll('.beat')].map((element) => ({ element, from: Number(element.dataset.from), to: Number(element.dataset.to || 99) })) : [];
  let doors = [];
  const counter = document.querySelector('#electrons');
  const counterWord = document.querySelector('#electrons-word');

  function scrolled() { return film ? clamp(-film.getBoundingClientRect().top / window.innerHeight, 0, 20) : 0; }

  function measure() {
    // The spread of a free Gaussian is itself Gaussian, so this samples |ψ|²
    const g = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    Wave.clear();
    const reach = Math.min(1.5, Wave.aspect * 0.95);
    Wave.particle(clamp(g() * reach, -2.2 * reach, 2.2 * reach), clamp(g() * 0.9 - 0.4, -2.4, 1.6), { amp: 2.35, rate: 0.13, life: 1.5 });
    nextLook = Wave.time + 7;
  }

  function filmKeys(aspect) {
    const tall = aspect < 0.9;
    const wide = clamp(aspect / 1.6, 0.35, 1.25);
    const width = Wave.canvas.clientWidth || 1440;
    const margin = clamp(width * 0.028, 20, 44);
    const hero = frameWord(Wave.word(0, 'Quantum'), aspect, { fill: (1 - (2 * margin) / width) * 1.026, pitch: tall ? 70 : 56, shift: [0, tall ? 0.16 : 0.13] });
    const tanD = Math.tan((44 * Math.PI) / 360);
    // Fringes are λL/d apart. The slits are placed so the bright ones land in thirds of the screen.
    const D = (2 / 3) * 17 * tanD * aspect;
    const lambda = tall ? 0.36 : 0.95;
    const gap = clamp((lambda * 18) / D / 2, 0.8, 1.7);
    const slit = { k: (2 * Math.PI) / lambda, gap, gapW: tall ? 0.42 : 0.55, patternD: D };
    const sea = { centre: [0, -7], span: [Math.max(26, 38 * wide), 30] };
    return [
      [0, { ...hero, t: [0, 0], amp: [1, 0], spread: [0, 0], soft: 0.068, height: 0.5, sky: 2.3, f0: 0.5, centre: [0, 0], span: [20, 20], ...slit }],
      [0.12, {}],
      [0.95, { t: [0.085, 0], spread: [0.15, 0], soft: 0.075, cam: [0, 7, 9 / Math.sqrt(wide)], look: [0, 0, -0.6], fov: 38, shift: [0, 0], height: 0.55, sky: 1.35 }],
      [1.75, { t: [0.2, 0], spread: [1, 0], soft: 0.09, cam: [-2.4, 1.5, 6.6], look: [0.6, 1.0, -7], fov: 46, shift: [0, -0.12], height: 0.62, sky: 1.05, f0: 0.45, ...sea }],
      [2.45, { t: [0.27, 0], cam: [1.2, 1.7, 6.4], look: [-0.3, 1.1, -7] }],
      [2.95, { cam: [0, 3.0, 9.2], look: [0, 1.4, -7], shift: [0, -0.02], height: 0.95, sky: 0.42, f0: 0.55 }],
      [3.45, { amp: [1, 0], wallH: 0, tank: 0, pattern: 0 }],
      [4.05, { cam: [tall ? 0.5 : 2.3, 1.9, tall ? 17 : 10.5], look: [tall ? 0 : 0.6, 1.9, -16], fov: 44, shift: [0, -0.16], wallH: 24, tank: tall ? 0.15 : 0.3, height: 0.5, sky: 0.36, f0: 0.5, pattern: 0.2, fringe: 0 }],
      [4.75, { cam: [gap, 1.35, 2.6], look: [gap * 0.5, 1.6, -16], shift: [0, -0.05], pattern: 0.12 }],
      [5.3, { cam: [0, 3.2, 1], look: [0, 3.2, -16], shift: [0, 0.12], pattern: 0.05, fringe: 0.25, sky: 0.26 }],
      [6.2, { pattern: 0.36, fringe: 1, sky: 0.24, dotFade: 1, lampI: [0, 0, 0], swell: 0 }],
      [6.72, { pattern: 0, dotFade: 0, lampI: [1, 1, 1], sky: 0.12, tank: 0.1 }],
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

  function filmScene(time, dt) {
    const target = scrolled();
    place = Math.abs(target - place) > 3 ? target : near(place, target, 9, dt);
    const aspect = Wave.aspect;
    const s = between(filled(aspect), place);

    // Opening: the same equation run backwards, from noise to a word
    const since = time - restart;
    const back = 1 - clamp(since / 4.4);
    const intro = 0.75 * back ** 3.4;
    s.t = [s.t[0] + intro + (0.0075 + 0.0035 * Math.sin(since * 0.7)) * (1 - smooth(0.2, 0.9, place)) + (place > 1 ? Math.sin(time * 0.22) * 0.02 * smooth(1, 1.6, place) : 0), 0];
    s.spread = [Math.max(s.spread[0], smooth(0.02, 0.16, intro)), 0];
    s.soft = Math.max(s.soft, 0.06 + 0.05 * smooth(0, 0.3, intro));
    s.expo = smooth(0, 0.6, since);
    if (back > 0) s.cam = s.cam.map((v) => v * (1 + 0.16 * back ** 2.2));

    // Looking at it
    if (place > CUT && !looked) { looked = true; measure(); }
    if (place < CUT - 0.05 && looked) { looked = false; Wave.clear(); }
    if (looked && place < 3.5 && time > nextLook) measure();
    collapse = near(collapse, looked ? 1 : 0, looked ? 16 : 4, dt);
    s.amp = [1 - collapse, 0];
    s.packet = 1 - smooth(3.4, 3.8, place);

    s.wall = s.wallH > 0.02 && place < 5.6 ? 1 : 0;
    s.wallZ = 2;
    const run = clamp((place - 4.15) / 2.0);
    s.count = place < 4.15 ? 0 : Math.exp(Math.log(DOTS) * run ** 1.15);
    if (counter && place > 4 && place < 7) {
      const n = Math.max(1, Math.floor(s.count));
      const text = n.toLocaleString('en');
      if (counter.textContent !== text) { counter.textContent = text; counterWord.textContent = n === 1 ? 'electron' : 'electrons'; }
    }

    // Stripes slide into place as the three courses
    const narrow = smooth(6.3, 6.85, place);
    const settle = smooth(6.72, DOORS - 0.02, place);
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
        return mix(x, (((left + 1) / box.width) * 2 - 1) * reach, settle);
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
    document.querySelector('#look')?.addEventListener('click', () => { if (Wave) measure(); });
    window.addEventListener('pointermove', (event) => {
      if (!Wave || view !== 'home' || !running || event.pointerType === 'touch' || place > 2.3) return;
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
      if (looked && place < 3.6) measure();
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
    if (!Wave) { syncBeats(); return; }
    const stage = document.querySelector(`main:not([hidden]) [data-stage]`);
    if (stage && Wave.canvas.parentElement !== stage) stage.prepend(Wave.canvas);
    if (!changed && name !== 'track') { syncBeats(); return; }
    Wave.clear();
    lesson.fade = [0, 0];
    lesson.look = null;
    looked = false;
    collapse = 0;
    restart = Wave.time;
    running = false;
    if (name === 'home') {
      place = scrolled();
      lesson.text = '';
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
