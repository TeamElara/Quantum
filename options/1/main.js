'use strict';

// Turns scroll into a walk along the carpet. Positions along the carpet are in
// "screens": 1 is the length of carpet that fits on the screen at the normal height.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('still');
  const ARROW = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M1.5 8h12M9 3.5 13.5 8 9 12.5"/></svg>';
  const app = '../../index.html#';

  /* ---------- Course content ---------- */
  const COURSES = [
    { id: 'beginner', name: 'Beginner', title: 'Foundations of Quantum Mechanics', pitch: 'Build a visual intuition for waves, measurement, and quantized energy.', need: 'Basic algebra and graphs' },
    { id: 'intermediate', name: 'Intermediate', title: 'States, Operators & Dynamics', pitch: 'Use linear algebra to describe spin, observables, and time evolution.', need: 'Matrices, complex numbers, some calculus' },
    { id: 'advanced', name: 'Advanced', title: 'Quantum Systems & Approximations', pitch: 'Study composite systems, mixed states, and perturbations.', need: 'Linear algebra and a first quantum course' },
  ];
  $('#course-list').innerHTML = COURSES.map((c, i) => `
    <article class="patch course ${c.id}" data-pin="course${i}">
      <h3><a href="${app}${c.id}">${c.name}</a></h3>
      <p class="title">${c.title}</p>
      <p>${c.pitch}</p>
      <dl><div><dt>Length</dt><dd>30 days, 120 lectures</dd></div><div><dt>You need</dt><dd>${c.need}</dd></div><div><dt>Cost</dt><dd>Free</dd></div></dl>
      <div class="row"><a class="btn" href="${app}${c.id}/day/1/1">Start Day 1${ARROW}</a><a class="ref" href="${app}${c.id}">See all 30 days</a></div>
    </article>`).join('');

  const dayList = $('#days');
  function showDays(level) {
    dayList.innerHTML = DAYS[level].map((t, i) => `<li><a href="${app}${level}/day/${i + 1}/1"><b>${i + 1}</b><span>${t}</span></a></li>`).join('');
    dayList.className = level;
    for (const b of $$('.tabs button')) b.setAttribute('aria-pressed', String(b.dataset.level === level));
  }
  showDays('beginner');
  $('.tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { showDays(b.dataset.level); place(); } });

  /* ---------- The lesson: two waves that cancel ---------- */
  const quiz = $('[data-quiz]');
  const wavePaths = $$('path', quiz);
  let shift = 0, shiftTo = 0;
  const wave = (f) => { let d = ''; for (let x = 0; x <= 320; x += 4) d += `${x ? 'L' : 'M'}${x} ${f(x / 320 * Math.PI * 6).toFixed(2)}`; return d; };
  function drawWaves(join) {
    wavePaths[0].setAttribute('d', wave((a) => 48 - 22 * Math.sin(a) * (1 - join)));
    wavePaths[1].setAttribute('d', wave((a) => 48 + 22 * Math.sin(a) * (1 - join)));
    wavePaths[2].setAttribute('d', wave(() => 48)); wavePaths[2].style.opacity = smooth(0.8, 1, join);
  }
  drawWaves(0);
  quiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-answer]'); if (!b) return;
    const yes = b.dataset.answer === 'yes';
    for (const x of $$('[data-answer]', quiz)) x.classList.toggle('picked', x === b);
    $('.reply', quiz).innerHTML = yes ? `Right. Every crest meets a trough, so they cancel. <a class="ref" href="${app}beginner/day/3/3">Open this lecture</a>` : 'Not this time. Out of step means every crest meets a trough. Try again.';
    shiftTo = yes ? 1 : 0; if (!Rug || calm) drawWaves(shiftTo);
  });

  if (!Rug || calm) {
    root.classList.remove('live'); root.classList.add('still');
    // The page is an ordinary column now, so the links point at the parts themselves
    $('#courses').remove(); $('.patch-three').id = 'courses'; $('#lesson').remove(); $('#lesson-card').id = 'lesson';
    return;
  }
  root.classList.add('live');

  /* ---------- Measuring ---------- */
  const film = $('.film');
  const pins = new Map($$('[data-pin]').map((el) => [el.dataset.pin, el]));
  const beats = Object.fromEntries($$('[data-beat]').map((el) => [el.dataset.beat, el]));
  const slider = $('#start');
  const FOV = 20, PITCH = 64;
  const L = { H: 6, dist: 20, top: 0, keys: [], at: {}, ruler: [0, 1] };
  let words = null;

  function letters(lines, fs, x0, y0, lh, len) {
    const cw = 1600, ch = Math.round(cw * len / Rug.W), k = cw / Rug.W;
    const make = (blur) => {
      const c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
      g.font = `700 ${fs * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.letterSpacing = `${-0.035 * fs * k}px`;
      if (blur) g.filter = `blur(${blur * k}px)`;
      lines.forEach((t, i) => g.fillText(t, x0 * k, (y0 + fs * 0.76 + i * lh) * k));
      return c;
    };
    Rug.setWords(make(0), make(0.55));
  }

  // Monotone cubic through the keys, so the walk never overshoots or stops between them
  function curve(points) {
    const n = points.length, x = points.map((p) => p[0]), y = points.map((p) => p[1]);
    const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
    for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    return (p) => {
      if (p <= x[0]) return y[0]; if (p >= x[n - 1]) return y[n - 1];
      let i = 0; while (p > x[i + 1]) i++;
      const h = x[i + 1] - x[i], t = (p - x[i]) / h, t2 = t * t, t3 = t2 * t;
      return y[i] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + y[i + 1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2);
    };
  }

  function measure() {
    Rug.resize();
    const { aspect, width, height, W } = Rug;
    const narrow = width < 760, tall = aspect < 0.95;
    const margin = narrow ? 0.02 : 0.066;
    const tan = Math.tan(FOV * Math.PI / 360);
    L.narrow = narrow;
    L.dist = W / (1 - 2 * margin) / (2 * tan * aspect);
    Rug.aim({ z: 0, dist: L.dist, pitch: PITCH, fov: FOV });
    const topZ = Rug.ground(0.5, 0)[1], botZ = Rug.ground(0.5, 1)[1];
    L.H = botZ - topZ;
    const px = W * (1 - 2 * margin) / (width * (1 - 2 * margin)); // carpet units per CSS pixel, roughly
    L.px = px / Math.sin(PITCH * Math.PI / 180) * 1.05; // the same, measured along the carpet, which is seen at a slant
    L.start = -Rug.ground(0.5, (narrow ? 92 : 122) / height)[1]; // where the camera looks so the top edge sits below the header

    // Title, set as large as the carpet allows
    const lines = narrow ? ['Learn', 'quantum', 'mechanics', 'in 30 days'] : ['Learn quantum', 'mechanics in', '30 days'];
    const probe = document.createElement('canvas').getContext('2d'); probe.font = '700 100px "Helvetica Neue", Helvetica, Arial, sans-serif'; probe.letterSpacing = '-3.5px';
    const widest = Math.max(...lines.map((t) => probe.measureText(t).width)) / 100;
    const inset = narrow ? 0.62 : 0.55;
    const heroPatch = pins.get('hero').offsetHeight * L.px;
    const lh = 0.95, textTop = narrow ? 0.7 : 0.46;
    // Phones stack the card under the words. Wider screens tuck it beside the short last line.
    const room = narrow ? L.H * 0.72 - heroPatch : L.H * 0.72 - textTop;
    const fs = Math.min((W - 2 * inset) / widest, room / (lines.length * lh));
    L.title = L.H * 1.02;
    const lastLine = probe.measureText(lines[lines.length - 1]).width / 100 * fs;
    L.at.hero = narrow ? [inset, textTop + lines.length * lh * fs + 0.5] : [Math.max(inset + lastLine + 0.55, W * 0.475), Math.max(textTop + 2 * lh * fs + 0.42 * fs - heroPatch * 0.36, textTop + 2 * lh * fs + 0.02 * fs)];
    words = [lines, fs, inset, textTop, lh * fs, L.title];

    // Where things sit along the carpet, in screens
    const S = (v) => v * L.H;
    for (let i = 0; i < 3; i++) pins.get(`course${i}`).style.height = '';
    const courseH = Math.max(...COURSES.map((_, i) => pins.get(`course${i}`).offsetHeight)) * L.px;
    const step = courseH * (narrow ? 1.06 : 1) + 0.5;
    for (let i = 0; i < 3; i++) pins.get(`course${i}`).style.height = narrow ? '' : `${courseH / L.px}px`;
    const three = 6.62;
    const courseTop = S(three) + (narrow ? pins.get('three').offsetHeight * L.px * 1.05 + 0.7 : S(0.235));
    const end = narrow ? courseTop + step * 3 + 0.8 : S(three) + L.H * 0.845;
    L.len = end;
    L.stop = S(three) + S(0.16);
    const mid = W / 2;
    L.at.electron = [narrow ? mid : W * 0.045, S(1.6)];
    L.at.days = [0, S(2.92)];
    L.at.five = [mid, S(5.52)]; L.at.four = [mid, S(6.13)];
    L.at.three = [narrow ? mid : W * 0.045, S(three)];
    COURSES.forEach((_, i) => { L.at[`course${i}`] = narrow ? [mid, courseTop + step * i] : [W * (i * 2 + 1) / 6, courseTop]; });
    L.ruler = [S(2.92), S(5.02)];

    // Time along the carpet, in cycles. The title is woven on the last moments of the cycle before.
    // Zero is the single stripe. A third of a cycle later there are three, and there the clock stops.
    const T = curve([[0, -0.115], [S(1.0), -0.005], [S(1.16), 0], [S(1.42), 0.0035], [S(2.0), 0.03], [S(5.36), 0.2], [S(6.02), 0.25], [S(three + 0.14), 1 / 3], [S(three + 0.3), 1 / 3], [end + 1, 1 / 3]]);
    Object.assign(Rug.state, { len: end, title: L.title, knots: Math.round(clamp(width / (narrow ? 2.9 : 4.6), 104, 330)), sigma: narrow ? 0.022 : 0.0155 });
    Rug.setTau(T); Rug.setStart(Number(slider.value) / 100); letters(...words);

    // The walk. p is scroll in screens.
    const courseZ = narrow ? null : S(three) + L.H * 0.44;
    const k = [
      // p, look at, height, pitch, x, roll ahead of the camera
      [0, L.start, 1, PITCH, mid, 0.36],
      [1.0, L.start + S(1), 1, PITCH, mid, 0.40],
      [1.5, S(1.78), 0.98, PITCH, mid, 0.42],
      [2.15, S(2.02), 0.92, PITCH, mid, 0.5],
      [3.0, S(1.965), 0.075, 50, mid + 0.42, 0.7],
      [3.55, S(1.975), 0.07, 47, mid + 0.48, 0.75],
      [4.4, S(3.2), 1, PITCH, mid, 0.45],
      [6.3, S(5.0), 1, PITCH, mid, 0.42],
      [7.4, S(6.05), 1, PITCH + 2, mid, 0.42],
    ];
    if (narrow) {
      k.push([8.3, S(three) + L.H * 0.4, 1, 70, mid, 0.5]);
      const last = end - L.H * 0.42; k.push([8.3 + (last - S(three) - L.H * 0.4) / L.H, last, 1, 70, mid, 1.2]);
    } else k.push([8.35, courseZ, 1.02, 84, mid, 0.75], [9.0, courseZ, 1.02, 84, mid, 0.9]);
    L.path = [1, 2, 3, 4, 5].map((c) => curve(k.map((r) => [r[0], r[c]])));
    L.end = k[k.length - 1][0];
    film.style.height = `${(L.end + 1) * 100}vh`;
    $('#courses').style.top = `${(narrow ? 8.15 : 8.6) * 100}vh`; $('#lesson').style.top = `${3.25 * 100}vh`;

    // Days are sewn along the edge, evenly
    const rowH = (L.ruler[1] - L.ruler[0]) / 30;
    dayList.style.setProperty('--n', 30); L.rowH = rowH;
  }

  /* ---------- Pinning page elements to the carpet ---------- */
  let shown = {};
  let roll = 0;
  function pin(name, { align = 0, rise = 0 } = {}) {
    const el = pins.get(name), [x, z] = L.at[name]; if (!el) return;
    const [sx, sy] = Rug.screen(x - Rug.W / 2, z);
    const w = el.offsetWidth, on = roll > z + el.offsetHeight * L.px * 0.92 + (roll < L.len ? 0.25 : 0) && sy < 1.2 && sy > -1.2;
    if (shown[name] !== on) { shown[name] = on; el.classList.toggle('on', on); }
    if (on || shown[name] === undefined) el.style.transform = `translate3d(${(sx * Rug.width - w * align).toFixed(2)}px, ${(sy * Rug.height + rise).toFixed(2)}px, 0)`;
  }
  let rows = [];
  function place() { rows = $$('li', dayList); }
  function pinDays(p) {
    const near_ = p > 3.7 && p < 7.6;
    if (shown.days !== near_) { shown.days = near_; pins.get('days').classList.toggle('on', near_); }
    if (!near_) return;
    for (let i = 0; i < rows.length; i++) {
      const z = L.ruler[0] + L.rowH * i, [sx, sy] = Rug.screen(-Rug.W / 2, z);
      const li = rows[i], on = roll > z + 0.75 && sy > -0.1 && sy < 1.1;
      if (li.on !== on) { li.on = on; li.classList.toggle('on', on); }
      if (on) li.style.transform = `translate3d(${(sx * Rug.width).toFixed(2)}px, ${(sy * Rug.height).toFixed(2)}px, 0)`;
    }
  }

  /* ---------- Loop ---------- */
  let p = 0, last = 0, begin = 0, live = true, x0 = 0.5, x0To = 0.5, day = 0;
  const scrolled = () => clamp(-film.getBoundingClientRect().top / innerHeight, 0, L.end + 1);
  slider.addEventListener('input', () => { x0To = Number(slider.value) / 100; });

  let hand = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    const g = Rug.ground(e.clientX / Rug.width, e.clientY / Rug.height);
    if (!g) { hand = null; return; }
    const at = [g[0] + Rug.W / 2, g[1]];
    if (hand) {
      const d = [at[0] - hand[0], at[1] - hand[1]], l = Math.hypot(...d);
      if (l > 0.01 && l < 4) Rug.stroke(hand, at, d.map((v) => v / l * Math.min(1, l * 3 + 0.35)));
    }
    hand = at;
  }, { passive: true });

  Rug.canvas.addEventListener('webglcontextlost', () => location.replace(`${location.pathname}?still`));
  function frame(now) {
    if (!live) return;
    requestAnimationFrame(frame);
    const ms = now - last; last = now; const dt = Math.min(ms / 1000, 0.05);
    if (ms > 0) Rug.judge(ms);
    if (!begin) begin = now; const t = (now - begin) / 1000;
    const goal = scrolled(); p = Math.abs(goal - p) > 2.5 ? goal : near(p, goal, 11, dt);

    const [z, dist, pitch, x, ahead] = L.path.map((f) => f(p));
    // The carpet arrives rolled up and opens towards you
    const open = 1 - Math.pow(1 - clamp((t - 0.1) / 2.9), 3);
    const base = z + ahead * L.H, first = mix(0.35, base, open);
    roll = (p < 0.02 ? first : Math.max(first, base));
    Rug.aim({ x: x - Rug.W / 2, z, dist: dist * L.dist, pitch, fov: FOV });

    if (p > 2.4 && x0To !== 0.5) { x0To = 0.5; slider.value = 50; }
    if (Math.abs(x0To - x0) > 0.0004) { x0 = near(x0, x0To, 9, dt); if (Math.abs(x0To - x0) <= 0.0004) x0 = x0To; Rug.setStart(x0); }
    const macro = smooth(0.5, 0.1, dist); Rug.close(macro > 0.5);
    Rug.draw({ time: t, dt, roll, macro, brush: mix(0.42, 0.06, macro), wave: 0.05 * smooth(1, 0.2, Math.abs(goal - p)) , day: 2 + t * 0.03 }); root.classList.add('drawn');

    pin('hero'); pin('electron', { align: L.narrow ? 0.5 : 0 }); pin('five', { align: 0.5 }); pin('four', { align: 0.5 }); pin('three', { align: L.narrow ? 0.5 : 0 });
    for (let i = 0; i < 3; i++) pin(`course${i}`, { align: 0.5 });
    pinDays(p);
    beats.lesson.classList.toggle('on', p > 2.72 && p < 3.8);
    beats.days.classList.toggle('on', p > 4.2 && p < 6.55);
    if (Math.abs(shiftTo - shift) > 0.002) { shift = near(shift, shiftTo, 3.2, dt); drawWaves(shift); }
  }

  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(measure, 120); Rug.resize(); });
  new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { last = performance.now(); requestAnimationFrame(frame); } }, { rootMargin: '10%' }).observe(film);
  // Keyboard users: bring the part that holds the focused control on screen
  film.addEventListener('focusin', (e) => {
    if (!e.target.matches(':focus-visible')) return;
    const host = e.target.closest('[data-pin], [data-beat]'); if (!host) return;
    const spot = { hero: 0, electron: 1.6, lesson: 3.25, days: 4.9, three: 8.5, course0: 8.6, course1: 8.6, course2: 8.6 }[host.dataset.pin || host.dataset.beat];
    if (spot !== undefined && Math.abs(scrolled() - spot) > 0.9) scrollTo(0, film.offsetTop + spot * innerHeight);
  });

  measure(); place();
  document.fonts?.ready.then(() => measure());
  requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
})();

// The header leaves on the way down and comes back on the way up
(() => {
  const head = document.querySelector('.head'); let before = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; head.classList.toggle('solid', y > 8);
    if (Math.abs(y - before) > 4) { head.classList.toggle('away', y > before && y > 60); before = y; }
  }, { passive: true });
  head.addEventListener('focusin', () => head.classList.remove('away'));
})();
