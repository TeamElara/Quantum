'use strict';

// One cloud of ink travels down an ordinary page. Every .well marks a place where it
// likes to be, how big it is there, and which shape it takes.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
  const app = '../../index.html#';
  const ARROW = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M1.5 8h12M9 3.5 13.5 8 9 12.5"/></svg>';

  /* ---------- Content ---------- */
  const COURSES = [
    { id: 'beginner', name: 'Beginner', shape: '2p', title: 'Foundations of Quantum Mechanics', pitch: 'Build a visual intuition for waves, measurement, and quantized energy.', need: 'basic algebra and graphs' },
    { id: 'intermediate', name: 'Intermediate', shape: '3dz2', title: 'States, Operators & Dynamics', pitch: 'Use linear algebra to describe spin, observables, and time evolution.', need: 'matrices, complex numbers and some calculus' },
    { id: 'advanced', name: 'Advanced', shape: '4f', title: 'Quantum Systems & Approximations', pitch: 'Study composite systems, mixed states, and perturbations.', need: 'linear algebra and a first quantum course' },
  ];
  $('#course-list').innerHTML = COURSES.map((c, i) => `
    <article class="course">
      <div class="well" data-ink="${c.shape}" data-pitch="0.35" data-slot="${[1, 0, 2][i]}"></div>
      <h3><a href="${app}${c.id}">${c.name}</a></h3>
      <p class="title">${c.title}</p>
      <p>${c.pitch}</p>
      <p>Free. 30 days, 120 lectures. You need ${c.need}.</p>
      <div class="row"><a class="btn" href="${app}${c.id}/day/1/1">Start Day 1${ARROW}</a><a class="ref" href="${app}${c.id}">See all 30 days</a></div>
    </article>`).join('');
  $('#plan tbody').innerHTML = DAYS.beginner.map((_, i) => `<tr><th scope="row">${i + 1}</th>${COURSES.map((c) => `<td data-level="${c.id}"><a href="${app}${c.id}/day/${i + 1}/1">${DAYS[c.id][i]}</a></td>`).join('')}</tr>`).join('');
  $('.tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $('#plan').dataset.show = b.dataset.level; for (const x of $$('.tabs button')) x.setAttribute('aria-pressed', String(x === b)); });

  /* ---------- The first lesson ---------- */
  const atom = $('#atom'), ladder = $('#ladder'), reply = $('#reply');
  const seen = new Set(); let timer = 0;
  function rise(n, shape) { ladder.dataset.at = n; atom.dataset.ink = shape; }
  rise('2', '2p');
  $('.lights').addEventListener('click', (e) => {
    const b = e.target.closest('[data-light]'); if (!b) return; const red = b.dataset.light === 'red';
    clearTimeout(timer); rise('2', '2p'); ladder.classList.remove('red', 'blue'); void ladder.offsetWidth; ladder.classList.add(b.dataset.light); seen.add(b.dataset.light);
    for (const x of $$('[data-light]')) x.setAttribute('aria-pressed', String(x === b));
    timer = setTimeout(() => {
      rise(red ? '3' : '4', red ? '3dz2' : '4dz2');
      const both = seen.size === 2 ? ' So blue light carries more energy per photon.' : '';
      reply.textContent = (red ? 'Red light lifts it to level 3.' : 'Blue light lifts it all the way to level 4.') + (both || (red ? ' Now try blue.' : ' Now try red.'));
    }, Ink ? 520 : 0);
  });

  /* ---------- Header ---------- */
  const head = $('.head'); let before = scrollY;
  addEventListener('scroll', () => { const y = scrollY; head.classList.toggle('solid', y > 8); if (Math.abs(y - before) > 4) { head.classList.toggle('away', y > before && y > 60); before = y; } }, { passive: true });
  head.addEventListener('focusin', () => head.classList.remove('away'));

  if (!Ink) { root.classList.remove('live'); root.classList.add('still'); return; }

  /* ---------- Where the ink wants to be ---------- */
  // Side by side, the three courses share one splitting cloud. Stacked on a phone, each has its turn.
  let groups = [], narrow = null;
  function gather() {
    const n = innerWidth < 760; if (n === narrow) return; narrow = n;
    const hosts = $$('[data-group]').flatMap((el) => (n && el.id === 'courses' ? $$('.course', el) : [el]));
    groups = hosts.map((el) => ({ el, wells: $$('.well', el).sort((a, b) => (a.dataset.slot || 0) - (b.dataset.slot || 0)) }));
  }
  gather();
  const O = Ink.ORBITAL;
  const make = (seed) => ({ x: 0, y: 0, r: 100, ink: 0, a: 1, b: 1, mix: 0, swirl: 0.12, yaw: 0.5, pitch: 0.3, grow: 1, seed, to: 1 });
  const drops = [make(0.3), make(0.62), make(0.11)];
  let hover = null;
  for (const a of $$('#levels a')) { for (const t of ['pointerenter', 'focus']) a.addEventListener(t, () => { hover = a.dataset.shape; }); for (const t of ['pointerleave', 'blur']) a.addEventListener(t, () => { hover = null; }); }

  // Changing shape: the two shapes overlap for a moment, as they do while an atom absorbs light
  function reshape(d, name, dt) {
    const k = O[name];
    if (d.to !== k && (d.mix === 0 || d.mix > 0.55)) { if (d.mix > 0) d.a = d.b; d.b = k; d.to = k; d.mix = 0.001; }
    if (d.mix > 0) { d.mix = Math.min(1, d.mix + dt / 1.25); if (d.mix >= 1) { d.a = d.b; d.mix = 0; } }
  }
  const place = (el, H) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.min(r.width, r.height) / 2, near: Math.exp(-(((r.top + r.height / 2 - H * 0.5) / (H * 0.40)) ** 2)) + 1e-6 }; };

  /* ---------- Stirring ---------- */
  const stir = { at: [0, 0, 9, 0], v: [0, 0, 0] }; let hand = null, push = [0, 0], force = 0, mx = 0;
  addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth * 2 - 1; const now = performance.now();
    if (hand && now - hand[2] < 120) { const dx = e.clientX - hand[0], dy = e.clientY - hand[1]; push[0] += dx; push[1] += dy; force = Math.min(1, force + Math.hypot(dx, dy) / 160); }
    hand = [e.clientX, e.clientY, now];
  }, { passive: true });
  // Same turn as in the shader, so the hand and the ink agree
  function toInk(d, v) { const cy = Math.cos(d.yaw), sy = Math.sin(d.yaw), cx = Math.cos(d.pitch), sx = Math.sin(d.pitch); const a = [cy * v[0] - sy * v[2], v[1], sy * v[0] + cy * v[2]]; return [a[0], cx * a[1] + sx * a[2], -sx * a[1] + cx * a[2]]; }

  let last = 0, begin = 0, spin = 0, y0 = scrollY, hidden = false, idle = false;
  Ink.canvas.addEventListener('webglcontextlost', () => { hidden = true; root.classList.remove('live', 'drawn'); });
  function frame(now) {
    if (hidden) return; requestAnimationFrame(frame);
    const ms = now - last; last = now; const dt = Math.min(ms / 1000, 0.05); if (!begin) begin = now; const t = (now - begin) / 1000; if (t > 1.5) Ink.judge(ms);
    const H = Ink.height;
    const spots = groups.map((g) => { const w = g.wells.map((el) => place(el, H)); return { g, w, near: w[0].near }; });
    let sum = 0, x = 0, y = 0, r = 0, best = spots[0]; for (const s of spots) { const k = s.near; sum += k; x += s.w[0].x * k; y += s.w[0].y * k; r += s.w[0].r * k; if (k > best.near) best = s; }
    x /= sum; y /= sum; r /= sum;
    const last_ = spots[spots.length - 1], three = smooth(0.15, 0.75, last_.near / sum) * (last_.w.length > 1 ? 1 : 0);
    // The ink leaves with the last section instead of hanging over the questions below
    if (three > 0) { x += (last_.w[0].x - x) * three; y += (last_.w[0].y - y) * three; r += (last_.w[0].r - r) * three; }
    const lowest = last_.w[0].y; if (lowest < H * 0.5) { x = last_.w[0].x; y = lowest; r = last_.w[0].r; }

    // Opening: a single drop falls in and blooms
    const fall = smooth(0, 0.55, t), bloom = 1 - Math.pow(1 - clamp((t - 0.35) / 2.6), 3);
    const main = drops[0]; const tight = t < 3.2 ? 1 : 1 - Math.exp(-9 * dt);
    main.x += (x - main.x) * tight; main.y += (y - main.y) * tight; main.r += (r - main.r) * tight;
    if (t < 3.2) main.y = y - (1 - fall) * (y + 80);
    main.grow = 0.07 + 0.93 * bloom; main.ink = 1;
    const well = best.g.wells[0]; reshape(main, best === spots[0] && hover ? hover : well.dataset.ink, dt);
    spin += dt * 0.11 + (scrollY - y0) * 0.0007; y0 = scrollY;
    main.yaw = 0.5 + spin + mx * 0.18; main.pitch = near(main.pitch, Number(well.dataset.pitch), 2.5, dt);
    main.swirl = 0.12 * main.grow + 2.1 * bloom * Math.pow(1 - bloom, 1.5) + 0.42 * Math.sin(Math.PI * main.mix); // calm drop, wild bloom, calm atom

    const all = [main];
    if (three > 0.002) for (let i = 1; i < last_.w.length; i++) {
      const d = drops[i], w = last_.w[i]; d.x = main.x + (w.x - main.x) * three; d.y = main.y + (w.y - main.y) * three; d.r = main.r + (w.r - main.r) * three; d.ink = smooth(0.25, 1, three); d.grow = 0.35 + 0.65 * three;
      reshape(d, last_.g.wells[i].dataset.ink, dt); d.yaw = 0.5 + spin * (i === 1 ? 0.9 : 1.1) + i; d.pitch = 0.35; d.swirl = 0.12 + 0.7 * (1 - three); all.push(d);
    }

    // the hand drags whichever cloud it is closest to
    force *= Math.exp(-dt * 1.9); push[0] *= Math.exp(-dt * 5); push[1] *= Math.exp(-dt * 5);
    if (hand && force > 0.01) {
      const d = all.reduce((a, b) => (Math.hypot(hand[0] - b.x, hand[1] - b.y) < Math.hypot(hand[0] - a.x, hand[1] - a.y) ? b : a)), l = Math.max(1, Math.hypot(push[0], push[1]));
      const at = toInk(d, [(hand[0] - d.x) / d.r, -(hand[1] - d.y) / d.r, 0.15]), v = toInk(d, [push[0] / l * 0.55, -push[1] / l * 0.55, 0]);
      for (let i = 0; i < 3; i++) { stir.at[i] = near(stir.at[i], at[i], 12, dt); stir.v[i] = near(stir.v[i], v[i], 8, dt); } stir.at[3] = near(stir.at[3], force, 10, dt);
    } else stir.at[3] = near(stir.at[3], 0, 3, dt);

    const off = all.every((d) => d.y + d.r * 1.6 < 0 || d.y - d.r * 1.6 > H);
    if (!off || !idle) { Ink.draw(all, t, stir); root.classList.add('drawn'); } // one last clear frame, then rest
    idle = off;
  }
  addEventListener('resize', () => { gather(); Ink.resize(); idle = false; });
  document.addEventListener('visibilitychange', () => { const was = hidden; hidden = document.hidden; if (was && !hidden) { last = performance.now(); requestAnimationFrame(frame); } });
  requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
})();
