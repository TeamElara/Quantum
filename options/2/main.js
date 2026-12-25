'use strict';

// Decides what the wall shows at each point of the page.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { clamp, smooth } = Pictures;
  const near = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
  const app = '../../index.html#';
  const ARROW = '<svg class="ico" aria-hidden="true" viewBox="0 0 16 16"><path d="M1.5 8h12M9 3.5 13.5 8 9 12.5"/></svg>';

  /* ---------- Content ---------- */
  const COURSES = [
    { id: 'beginner', name: 'Beginner', pitch: 'Build a visual intuition for waves, measurement, and quantized energy.', need: 'basic algebra and graphs' },
    { id: 'intermediate', name: 'Intermediate', pitch: 'Use linear algebra to describe spin, observables, and time evolution.', need: 'matrices, complex numbers and some calculus' },
    { id: 'advanced', name: 'Advanced', pitch: 'Study composite systems, mixed states, and perturbations.', need: 'linear algebra and a first quantum course' },
  ];
  $('#course-list').innerHTML = COURSES.map((c, i) => `
    <article class="course" data-course="${i}">
      <div class="picture" data-picture="${i}"></div>
      <div class="plate" data-plate>
        <h3><a href="${app}${c.id}">${c.name}</a></h3>
        <p>${c.pitch}</p>
        <p class="facts">Free. 30 days, 120 lectures. You need ${c.need}.</p>
        <div class="row"><a class="btn" href="${app}${c.id}/day/1/1">Start Day 1${ARROW}</a><a class="ref" href="${app}${c.id}">See all 30 days</a></div>
      </div>
    </article>`).join('');

  let level = 'beginner', day = 0, held = -1;
  const cells = $('#cells');
  function fillCells() { cells.innerHTML = DAYS[level].map((d, i) => `<li><a href="${app}${level}/day/${i + 1}/1" data-day="${i}" aria-label="Day ${i + 1}: ${d[0]}"><span>${i + 1}</span><em>${d[0]}</em></a></li>`).join(''); }
  function showDay(i) { day = i; const d = DAYS[level][i]; $('#day-n').textContent = `Day ${i + 1}`; $('#day-t').textContent = d[0]; $('#day-l').innerHTML = d.slice(1).map((t) => `<li>${t}</li>`).join(''); }
  fillCells(); showDay(0);
  $('.tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; level = b.dataset.level; for (const x of $$('.tabs button')) x.setAttribute('aria-pressed', String(x === b)); fillCells(); showDay(day); if (Wall) measure(); });
  for (const type of ['pointerover', 'focusin']) cells.addEventListener(type, (e) => { const a = e.target.closest('[data-day]'); if (a) { held = Number(a.dataset.day); showDay(held); } });
  for (const type of ['pointerleave', 'focusout']) cells.addEventListener(type, () => { held = -1; });

  /* ---------- 100 qubits ---------- */
  const lean = $('#lean'), quiz = $('#quiz');
  const lab = { p: 0.75, fallen: false, at: -9, white: 0 };
  lean.addEventListener('input', () => { lab.p = lean.value / 100; lab.fallen = false; $('#odds').textContent = `${lean.value}%`; $('#tally').textContent = ''; quiz.classList.remove('ready'); });
  let roll = () => { let n = 0; for (let i = 0; i < 100; i++) n += Math.random() < lab.p; return n; };
  $('#look-all').addEventListener('click', () => {
    if (!lab.fallen) { lab.white = roll(); lab.fallen = true; }
    $('#tally').textContent = `${lab.white} of 100 landed white`; quiz.classList.add('ready');
  });
  quiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-answer]'); if (!b) return; const yes = b.dataset.answer === 'yes';
    for (const x of $$('[data-answer]', quiz)) x.classList.toggle('picked', x === b);
    $('.reply', quiz).innerHTML = yes ? `Right. Once a qubit has given an answer, an ideal second look gives the same one. <a class="ref" href="${app}beginner/day/10/2">Open this lecture</a>` : 'Not this time. The first look settled it, so the second finds the same thing.';
  });

  /* ---------- The cat ---------- */
  const catState = { face: -1, until: 0, seen: [0, 0] };
  let onLook = () => {};
  $('#look').addEventListener('click', () => {
    catState.face = Math.random() < 0.5 ? 0 : 1; catState.seen[catState.face]++;
    const [a, z] = catState.seen;
    $('#cat-text').textContent = `${catState.face ? 'Asleep' : 'Awake'}, this time. So far it was awake ${a} and asleep ${z}.`;
    $('#look').textContent = 'Look again'; onLook();
  });

  if (!Wall) {
    root.classList.remove('live'); root.classList.add('still');
    $('#looks').textContent = 100; $('#looks-word').textContent = 'looks'; $('#looks-text').textContent = 'One look at each disc is just noise. After 100 looks, the average is a picture.';
    $('.film').querySelectorAll('.spot').forEach((s) => s.remove()); $('.courses').id = 'courses'; $('.close').id = 'lesson';
    onLook = () => { $('.hero').dataset.cat = catState.face ? 'asleep' : 'awake'; };
    return;
  }

  /* ---------- Measuring: everything snaps to the discs ---------- */
  const film = $('.film'), beats = $$('.beat');
  const { g, PAD } = Wall;
  const M = { narrow: false };
  const END = [0.95, 2.55, 4.15, 6.45];   // where each part gives way to the next, in screens
  let LAST = 7.6;
  let plates = [], cats = [], gauss, sweep, poke, block, calMap, calDay, pics = [];

  function measure() {
    Wall.resize();
    const { width, height } = Wall; M.narrow = width < 760; LAST = M.narrow ? 8.4 : 7.6;
    const cols = Math.round(width / (M.narrow ? 7.6 : clamp(width / 112, 9.4, 15))), cell = width / cols, rows = Math.ceil(height / cell);
    if (g.cols !== cols + PAD * 2 || g.rows !== rows + PAD * 2) {
      const first = !g.n; Wall.lay(cols, rows, cell);
      gauss = new Float32Array(g.n); sweep = new Float32Array(g.n); poke = new Float32Array(g.n);
      for (let i = 0; i < g.n; i++) {
        gauss[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
        const x = (i % g.cols) / g.cols, y = Math.floor(i / g.cols) / g.rows; sweep[i] = x * 0.55 + (1 - y) * 0.15 + Math.random() * 0.3;
        Wall.lag[i] = first ? 0.25 + x * 1.0 + Math.random() * 0.35 : 0;
        if (!first) { Wall.angle[i] = Math.PI; Wall.speed[i] = 0; }
      }
    }
    Object.assign(M, { cols, rows, cell, tall: height / cell }); M.top = g.rows / 2 - PAD; M.mid = M.top - M.tall / 2;
    root.style.setProperty('--cell', `${cell}px`);

    // cells of the calendar
    const per = M.narrow ? 5 : 10, lines = 30 / per, pitch = Math.floor((cols - 2) / per), q = Math.max(2, Math.floor((pitch - (M.narrow ? 1 : 2)) / 2)), wide = pitch * per - (pitch - 2 * q), left = Math.round((cols - wide) / 2);
    const list = $('.cells'); list.style.gridTemplateColumns = `repeat(${per}, ${pitch * cell}px)`; list.style.gridAutoRows = `${pitch * cell}px`; list.style.left = `${left * cell}px`;
    let headRows = Math.ceil(($('.cal-head').offsetTop + $('.cal-head').offsetHeight) / cell) + (M.narrow ? 2 : 3);
    // spare height becomes more wall around the calendar, so the day's name stays at the bottom
    const spare = Math.max(0, Math.floor(rows - headRows - pitch * lines - 1 - Math.max($('.cal-day').offsetHeight, M.narrow ? 110 : 150) / cell)); headRows += spare >> 1; list.style.top = `${headRows * cell}px`;
    $('.cal-day').style.top = `${(headRows + pitch * lines + (M.narrow ? 0 : 1) + (spare - (spare >> 1))) * cell}px`;
    list.style.setProperty('--block', `${2 * q * cell}px`);
    calMap = new Int16Array(g.n).fill(-1);
    for (let d = 0; d < 30; d++) for (let k = 0; k < 4; k++) for (let y = 0; y < q - (q > 3 ? 0 : 0); y++) for (let x = 0; x < q; x++) {
      const cx = left + (d % per) * pitch + (k % 2) * q + x, cy = headRows + Math.floor(d / per) * pitch + (k >> 1) * q + y;
      const edge = q > 2 && (x === q - 1 || y === q - 1);
      if (!edge && cy < rows + PAD) calMap[(cy + PAD) * g.cols + cx + PAD] = d * 4 + k;
    }

    // plates: rectangles of plain wall behind the words, always whole discs
    const stage = $('.stage').getBoundingClientRect();
    plates = beats.map((b) => {
      const m = new Uint8Array(g.n), add = (x0, y0, x1, y1) => { for (let y = Math.max(0, y0 + PAD); y < Math.min(g.rows, y1 + PAD); y++) for (let x = Math.max(0, x0 + PAD); x < Math.min(g.cols, x1 + PAD); x++) m[y * g.cols + x] = 1; };
      const headH = Math.ceil($('.head').offsetHeight / cell); add(-PAD, -PAD, cols + PAD, headH);
      for (const el of $$('[data-plate]', b)) {
        const host = el.closest('.course'); if (M.narrow && host && !host.classList.contains('on')) continue;
        const r = el.getBoundingClientRect(), x0 = r.left - stage.left, y0 = r.top - stage.top; if (!r.width) continue;
        add(Math.floor(x0 / cell + 0.2), Math.floor(y0 / cell + 0.2), Math.ceil((x0 + r.width) / cell - 0.2), Math.ceil((y0 + r.height) / cell - 0.2));
      }
      return m;
    });

    // on arrival the words already sit on plain wall
    if (!begin) for (let i = 0; i < g.n; i++) if (plates[0][i]) Wall.size[i] = 0;

    // the cat's box, in discs
    const size = Math.floor(M.narrow ? cols * 0.94 : Math.min(rows * 0.80, cols * 0.50));
    cats = [Pictures.cat(Pictures.awake, size), Pictures.cat(Pictures.asleep, size)];
    const base = M.narrow ? Math.round($('.cat-note').offsetTop / cell) - 1 : rows - Math.round(rows * 0.045);
    M.cat = { x: M.narrow ? Math.round((cols - size) / 2) : cols - size - Math.round(cols * 0.035), y: base - size, size };

    // 100 discs for the close look
    block = { x: Math.round(cols * 0.5) - 5, y: Math.round(rows * 0.5) - 5 };
    pics = $$('[data-picture]').map((el) => { const r = el.getBoundingClientRect(); return { x: (r.left - stage.left + r.width / 2) / cell, y: (r.top - stage.top + r.height / 2) / cell, s: Math.min(r.width, r.height) / cell / 2, on: r.width > 0 && (!M.narrow || el.parentElement.classList.contains('on')) }; });
    M.eye = M.narrow ? { x: cols / 2, y: rows * 0.40, s: cols * 0.47 } : { x: cols * 0.5, y: rows * 0.44, s: Math.min(cols * 0.40, rows * 0.70) };
    film.style.height = `${(LAST + 1) * 100}vh`; $('#lesson').style.top = '160vh'; $('#courses').style.top = `${7.05 * 100}vh`;
  }

  /* ---------- Behaviour of the discs ---------- */
  const tmp = { f: 0, c: 0 };
  let time = 0, p = 0, N = 1, lit = 0, focus = [0, 0, 0];
  let catAt = -9, catFace = -1, catFrom = [0, 0], catPrev = -1;
  onLook = () => { catPrev = catFace; catFace = catState.face; catAt = time; catState.until = time + 7; for (let i = 0; i < g.n; i++) Wall.r[i] = Math.random(); };
  let fell = new Uint8Array(100), fellAt = -9;
  roll = () => { let n = 0; fellAt = time; for (let i = 0; i < 100; i++) { fell[i] = Math.random() < lab.p ? 1 : 0; n += fell[i]; } return n; };

  function want(i, x, y, o, cx, cy) {
    const q = p - (sweep[i] - 0.5) * 0.16;
    const s = q < END[0] ? 0 : q < END[1] ? 1 : q < END[2] ? 2 : q < END[3] ? 3 : 4;
    if (s !== 1 && plates[s][i]) { o.s = 0; return; }
    if (s === 0) {
      const c = M.cat, u = cx - c.x, v = cy - c.y; let f = 0;
      if (u >= 0 && v >= 0 && u < c.size && v < c.size) {
        const k = v * c.size + u, a = cats[0], b = cats[1];
        const seen = catFace >= 0 && time > catAt + Math.hypot(u - c.size * 0.5, v - c.size * 0.65) * 0.011;
        const which = seen ? catFace : -1;
        if (which >= 0) { f = cats[which].cover[k]; o.c = cats[which].paint[k]; }
        else {
          const fa = a.cover[k], fb = b.cover[k];
          if (Math.abs(fa - fb) < 0.12 && a.paint[k] === b.paint[k]) { f = fa; o.c = a.paint[k]; }
          else { // undecided: keeps turning over between its two answers
            const beat = time * (0.28 + 0.34 * sweep[i]) + Wall.r[i] * 7, w = Pictures.hash(Math.floor(beat) + i * 0.37) < 0.5;
            f = w ? fa : fb; o.c = (w ? a : b).paint[k];
            if (!(f > 0.02)) { const l = beat - Math.floor(beat); if (l > 0.86) f = 0.3; }
          }
        }
        if (f > 0.5) f = 1; else if (f > 0.16) { o.a = 1.57; o.f = f; return; } else f = 0;
      }
      if (f === 0) {
        if (poke[i] > time) { f = Wall.r[i] < 0.5 ? 1 : 0; o.c = 0; }
        else { // a slow breath of light across the empty discs
          const w = Math.sin(cx * 0.11 + cy * 0.07 - time * 0.8) * Math.sin(cy * 0.13 - cx * 0.03 + time * 0.31); o.a = Math.PI - 0.34 * Math.max(0, w);
        }
      }
      o.f = f; return;
    }
    if (s === 1) {
      const u = cx - block.x, v = cy - block.y; o.c = 0;
      if (u >= 0 && v >= 0 && u < 10 && v < 10) {
        const k = v * 10 + u, th = 2 * Math.acos(Math.sqrt(lab.p));
        if (lab.fallen && time > fellAt + (u + v) * 0.028 + Wall.r[i] * 0.12) o.f = fell[k];
        else o.a = th + 0.10 * Math.sin(time * 1.7 + u * 0.55 + v * 0.4);
      } else { o.f = 0; o.s = 1; }
      return;
    }
    if (s === 2) {
      Pictures.eyeAt((cx + 0.5 - M.eye.x) / M.eye.s, (M.eye.y - cy - 0.5) / M.eye.s, o);
      const f = o.f; if (f <= 0) { if (N === 1) o.a = -1; return; }
      if (N === 1) o.f = Wall.r[i] < f ? 1 : 0;
      else { let e = clamp(f + gauss[i] * Math.sqrt(f * (1 - f) / N)); if (N < 12) e = Math.round(e * N) / N; o.f = e; }
      return;
    }
    if (s === 3) {
      const k = calMap[i]; if (k < 0) { o.f = 0; return; }
      const d = k >> 2; const on = k < lit; o.c = d === day ? 1 : 0; o.f = on || d === day ? 1 : 0; if (!on && d !== day) o.a = 2.35; return;
    }
    for (let k = 0; k < 3; k++) {
      const c = pics[k]; if (!c.on) continue; const u = (cx + 0.5 - c.x) / c.s, v = (c.y - cy - 0.5) / c.s; if (Math.abs(u) > 1.02 || Math.abs(v) > 1.02) continue;
      (k === 0 ? Pictures.wave : k === 1 ? Pictures.bloch : Pictures.pair)(u, v, time * (1 + focus[k] * 0.7), o); return;
    }
    o.f = 0;
  }

  /* ---------- Loop ---------- */
  let last = 0, begin = 0, live = true, mx = 0, my = 0, ex = 0, ey = 0, active = -1, lookIdx = -1;
  const scrolled = () => clamp(-film.getBoundingClientRect().top / innerHeight, 0, LAST + 1);
  addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    if (!g.n || p > 0.8) return; const [x, y] = Wall.ground(e.clientX / Wall.width, e.clientY / Wall.height), cx = x + (g.cols - 1) / 2, cy = (g.rows - 1) / 2 - y;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const u = Math.round(cx) + i, v = Math.round(cy) + j; if (u < 0 || v < 0 || u >= g.cols || v >= g.rows || i * i + j * j > 15 * Math.random()) continue; const k = v * g.cols + u; if (poke[k] < time) Wall.r[k] = Math.random(); poke[k] = time + 0.5 + Math.random() * 1.1; }
  }, { passive: true });
  $('#course-list').addEventListener('pointerover', (e) => { const c = e.target.closest('[data-course]'); picked = c ? Number(c.dataset.course) : -1; });
  $('#course-list').addEventListener('pointerleave', () => { picked = -1; });
  let picked = -1;
  const LOOKS = [1, 2, 3, 5, 8, 14, 25, 50, 100];

  function shot(dt) {
    // straight on, except for the close look at 100 discs
    const into = smooth(0.82, 1.4, p) * smooth(2.72, 2.2, p), par = 1 - into;
    ex = near(ex, mx, 4, dt); ey = near(ey, my, 4, dt);
    const by = { x: block.x + 4.5 - (M.cols - 1) / 2, y: (g.rows - 1) / 2 - (block.y + PAD + 4.5) };
    const aspect = Wall.aspect, tallIn = M.narrow ? 13.4 / aspect : Math.max(11.4, 24.6 / aspect), k = into * into * (3 - 2 * into);
    const tall = M.tall * Math.pow(tallIn / M.tall, k), t = (1 / tall - 1 / M.tall) / (1 / tallIn - 1 / M.tall);
    const drift = smooth(1.2, 2.4, p) - 0.5, sweep_ = M.narrow ? 0.4 : 1;
    Wall.aim({ x: by.x * t, y: M.mid + (by.y - M.mid) * t, tall: tall * (1 + 0.05 * Math.pow(1 - clamp(time / 2.2), 3)), yaw: (ex * 0.045 * par) + k * sweep_ * (-0.42 + drift * 0.34 + ex * 0.05), pitch: ey * 0.035 * par + k * (0.16 + ey * 0.03), shift: M.narrow ? [0, 0.49 * k] : [0.44 * k, 0] });
  }

  Wall.canvas.addEventListener('webglcontextlost', () => location.replace(`${location.pathname}?still`));
  function frame(now) {
    if (!live) return; requestAnimationFrame(frame);
    const ms = now - last; last = now; const dt = Math.min(ms / 1000, 0.05); if (!begin) begin = now; time = (now - begin) / 1000; if (time > 2) Wall.judge(ms);
    const goal = scrolled(); p = Math.abs(goal - p) > 2.5 ? goal : near(p, goal, 11, dt);
    const s = p < END[0] ? 0 : p < END[1] ? 1 : p < END[2] ? 2 : p < END[3] ? 3 : 4;
    if (s !== active) { active = s; film.dataset.at = s; beats.forEach((b, i) => b.classList.toggle('on', i === s)); }
    if (catFace >= 0 && time > catState.until) { catFace = -1; }

    const li = clamp(Math.floor((p - 2.72) / 1.05 * LOOKS.length), 0, LOOKS.length - 1);
    if (li !== lookIdx) {
      lookIdx = li; N = LOOKS[li]; $('#looks').textContent = N; $('#looks-word').textContent = N === 1 ? 'look' : 'looks';
      $('#looks-text').textContent = N === 1 ? 'One look at each disc is just noise.' : N < 50 ? 'Look again and again, and keep the average.' : 'Every single look was random. Together they are a picture.';
    }
    const E = Pictures.eye, blink = (time % 5.3) / 0.22, [wx, wy] = M.narrow ? [Math.sin(time * 0.6) * 0.6, Math.sin(time * 0.43) * 0.5] : [mx, my];
    E.gx = near(E.gx, clamp(wx * 0.36, -0.34, 0.34), 5, dt); E.gy = near(E.gy, clamp(-wy * 0.16 + 0.03, -0.13, 0.17), 5, dt); E.open = blink < 1 && N > 20 ? 0.06 + Math.abs(blink * 2 - 1) * 0.94 : 1; E.wide = near(E.wide, 0.12 + 0.3 * clamp(Math.hypot(wx, wy) * 0.8), 2, dt);

    lit = clamp((p - 4.4) / 1.7) * 120; if (s === 3 && held < 0) { const d = clamp(Math.floor((lit - 0.5) / 4), 0, 29); if (d !== day) showDay(d); }
    if (M.narrow && p > END[3] - 0.3) showCourse(clamp(Math.floor((p - 6.4) / 0.7), 0, 2));
    for (let k = 0; k < 3; k++) focus[k] = near(focus[k], picked === k ? 1 : 0, 5, dt);
    Wall.step(dt, time, want); shot(dt); Wall.draw(time); root.classList.add('drawn');
  }

  // Phones show one level at a time, with all three names always in reach
  let shownCourse = -1; const courseEls = $$('.course'), pickers = $$('.pick button');
  function showCourse(n) { if (n === shownCourse) return; shownCourse = n; courseEls.forEach((c, i) => c.classList.toggle('on', i === n)); pickers.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); measure(); }
  pickers.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: film.offsetTop + (6.75 + i * 0.7) * innerHeight, behavior: 'smooth' })));

  let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(measure, 140); Wall.resize(); });
  new IntersectionObserver(([e]) => { const was = live; live = e.isIntersecting; if (live && !was) { last = performance.now(); requestAnimationFrame(frame); } }, { rootMargin: '10%' }).observe(film);
  film.addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; const b = e.target.closest('[data-beat]'); if (!b) return; const at = [0, 1.6, 3.6, 5.2, 7.05][b.dataset.beat]; if (Number(b.dataset.beat) !== active) scrollTo(0, film.offsetTop + at * innerHeight); });
  measure(); if (M.narrow) showCourse(0); document.fonts?.ready.then(measure);
  requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
})();
