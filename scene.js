'use strict';

// What happens in the universe: the opening, the short scroll on the homepage, and the
// quiet view beside each lecture, where the galaxy lights up as the learner gets on.
const Scene = (() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.querySelector('.film');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
  const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t);
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  let view = '';
  let raf = 0;
  let last = 0;
  let time = 0;
  let began = 0;             // when this page's opening started
  let place = 0;             // eased scroll position, in screens
  let light = 1;             // lectures: how far the galaxy has opened
  let lightNow = 0.2;
  let hot = -1;              // the idea being pointed at
  let turn = 0;
  const heat = [0, 0, 0];
  let blaze = 0;             // the three ideas, lit by the open hand
  let flash = 0;
  const GALAXY = 0.68;       // brightness of the galaxy everywhere
  const hand = [0.5, 0.5, 0];
  let sway = [0, 0];
  let shown = false;         // has the opening reached the headline yet

  const beats = [...film.querySelectorAll('.beat')].map((element) => ({ element, from: Number(element.dataset.from), to: Number(element.dataset.to || 99) }));
  const cards = [...film.querySelectorAll('[data-idea]')];
  const scrolled = () => clamp(-film.getBoundingClientRect().top / window.innerHeight, 0, 9);

  /* ---------- Where everything stands ---------- */
  const REST = { elbow: [0.243, 1.09, 0.034], wrist: [0.258, 0.87, -0.022] };
  const LIFT = { elbow: [0.35, 1.19, -0.12], wrist: [0.475, 1.40, -0.30] };
  // Three orbits, tilted like the ones in every drawing of an atom
  const ORBITS = [58, -58, 0].map((roll) => {
    const a = (roll * Math.PI) / 180;
    const tip = ((roll ? 30 : 20) * Math.PI) / 180;
    return { x: [Math.cos(a), Math.sin(a), 0], n: norm([-Math.sin(a) * Math.cos(tip), Math.cos(a) * Math.cos(tip), Math.sin(tip)]) };
  });

  function shots(aspect) {
    const tall = aspect < 0.9;
    const reach = tall ? 1.0 : 1.36;
    return {
      reach,
      wide: { eye: [0.35, 1.25, tall ? 11.2 : 9.4], look: [tall ? 0.1 : 0.35, 1.9, 0], fov: 40, shift: [0, tall ? 0.42 : 0.2] },
      close: tall
        ? { eye: [0.2, 1.3, 8.4], look: [0, 1.12, 0], fov: 36, shift: [0, 0.34] }
        : { eye: [0.25, 1.2, 6.9], look: [0, 1.05, 0], fov: 36, shift: [0, 0.13] },
      // the person steps aside for the question box
      ask: tall
        ? { eye: [0.2, 1.3, 9.6], look: [0, 1.12, 0], fov: 36, shift: [0, -0.3] }
        : { eye: [0.25, 1.2, 7.4 + 3.4 * clamp((1.6 - aspect) / 0.27)], look: [0, 1.05, 0], fov: 36, shift: [-0.36 - 0.14 * clamp((1.6 - aspect) / 0.27), 0.04] },
      beside: { eye: [0.3, 1.3, 9.2], look: [0.1, 1.6, 0], fov: 36, shift: [0, 0] },
    };
  }

  function still(aspect) {
    return { ...shots(aspect).wide, time: 3, core: [0, 13, -90], size: 92, world: 40, drift: [0, 0], lit: 3, hand: [0.5, 0.5, 0], calm: true, ...REST, mid: [0, 1.05, 0], spin: 0, glow: [0, 0, 0, 0], rings: ORBITS.map((o) => ({ ...o, R: 1.3 })), orbs: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], expo: 1, dim: GALAXY, blaze: 0 };
  }

  function compose(dt) {
    const aspect = Universe.aspect;
    const s = still(aspect);
    const shot = shots(aspect);
    const since = time - began;
    s.time = time;
    s.calm = false;
    const parallax = [hand[0] - 0.5, hand[1] - 0.5].map((v) => v * hand[2]);
    sway = sway.map((v, i) => near(v, parallax[i], 2.4, dt));
    s.hand = [hand[0], 1 - hand[1], view === 'home' ? hand[2] * 0.8 : 0];

    if (view !== 'home') {
      lightNow = near(lightNow, light, 0.9, dt);
      Object.assign(s, shot.beside);
      s.lit = lightNow;
      s.drift = [-time * 0.012 - lightNow * 0.25, time * 0.018 + lightNow * 0.3];
      s.fade = smooth(0, 0.9, since);
      s.eye = [s.eye[0] + sway[0] * 0.5, s.eye[1], s.eye[2]];
      return s;
    }

    const goal = scrolled();
    place = Math.abs(goal - place) > 2 ? goal : near(place, goal, 8, dt);
    const go = smooth(0.12, 1.0, place);
    const ask = smooth(1.4, 1.74, place);
    for (const key of ['eye', 'look', 'fov', 'shift']) s[key] = mix(mix(shot.wide[key], shot.close[key], go), shot.ask[key], ask);

    // The opening: a spark, then the arms run outwards and the light reaches the ground
    const open = clamp((since - 0.25) / 5.4);
    s.lit = 0.02 + 3 * open ** 2.1;
    s.fade = smooth(0, 0.5, since);
    const push = (1 - open) ** 3 * (1 - go);
    s.eye = [s.eye[0] + sway[0] * 0.9, s.eye[1] - sway[1] * 0.25, s.eye[2] + push * 3.2];
    s.drift = [-time * 0.011 - place * 0.34 - (1 - push) * 0.3, time * 0.017 + place * 0.42 + (1 - push) * 0.5];

    // The ideas arrive and go round the person
    const here = smooth(0.42, 1.08, place);
    const raise = smooth(0.45, 1.0, place);
    s.elbow = mix(REST.elbow, LIFT.elbow, raise);
    s.wrist = mix(REST.wrist, LIFT.wrist, raise).map((v, i) => v + raise * 0.012 * Math.sin(time * 1.1 + i));
    // The hand opens, and all three light up together: a flash, then a steady glow
    const lit = raise > 0.9;
    if (lit && blaze < 0.05) flash = 1;
    blaze = near(blaze, lit ? 1 : 0, lit ? 3.4 : 5, dt);
    flash = near(flash, 0, 2.2, dt);
    s.blaze = blaze * (0.88 + 0.12 * Math.sin(time * 1.7) + 0.8 * flash);
    const busy = Math.max(...heat);
    turn += dt * (0.21 - 0.15 * busy) + (1 - here) * 0.004;
    heat.forEach((v, i) => { heat[i] = near(v, hot === i ? 1 : 0, 6, dt); });
    s.glow = [...heat, here];
    // The galaxy steps back so the ideas can be seen, then goes nearly dark behind the question
    s.dim = GALAXY * (1 - 0.5 * here) * (1 - (aspect < 0.9 ? 0.95 : 0.87) * ask);      // words lie over it on a phone
    s.expo = 1 - 0.42 * ask;
    s.spin = time * 0.055 + place * 0.8;
    s.mid = [0, 1.05, 0];
    s.rings = ORBITS.map((o) => ({ ...o, R: shot.reach * (0.55 + 0.45 * here) }));
    const base = aspect < 0.9 ? 0.225 : 0.25;
    s.orbs = s.rings.map(({ n, x, R }, i) => {
      const y = cross(n, x);
      const a = turn + [0.9, 4.0, 3.3][i] - (1 - here) * 2.4;
      const at = [0, 1, 2].map((k) => s.mid[k] + (x[k] * Math.cos(a) + y[k] * Math.sin(a)) * R);
      return [...at, base * smooth(0.1 + i * 0.12, 0.62 + i * 0.12, here) * (1 + 0.42 * heat[i])];
    });
    if (here > 0.01) Universe.ideas(Ideas.draw(dt, hot));
    return s;
  }

  /* ---------- The three ideas, drawn live ---------- */
  const Ideas = (() => {
    const S = 256;
    const sheet = document.createElement('canvas');
    sheet.width = S * 3;
    sheet.height = S;
    const pen = sheet.getContext('2d');
    const screen = document.createElement('canvas');
    screen.width = screen.height = S;
    const dots = screen.getContext('2d');
    const chalk = '#eafcff';
    let clock = 0;
    let found = -1;
    let foundUntil = 0;

    /* the cat, awake and asleep at once */
    const awake = { body: new Path2D('M50 36 C31 39 25 62 22 80 C20 93 26 99 36 99 L68 99 C78 99 81 91 79 79 C76 61 69 40 50 36Z'), head: new Path2D('M30 24 C28 14 28 5 30 1 C36 3 43 8 46 11 C49 10.4 53 10.4 56 11 C59 8 66 3 72 1 C74 5 74 14 72 24 C75 36 66 44 51 44 C36 44 27 36 30 24Z'), tail: new Path2D('M74 92 C98 95 99 78 91 68 C85 59 90 49 98 53'), more: new Path2D('M50.5 78 L50.5 98 M26 31 L9 27 M26 36 L10 38 M76 31 L93 27 M76 36 L92 38') };
    const asleep = { body: new Path2D('M24 99 C14 90 20 66 44 59 C70 52 96 66 97 85 C97 95 90 99 80 99Z'), head: new Path2D('M7 77 C4 67 4 59 5.6 52 C12 54 18 58.5 22 62.5 C27 61.4 33 61.4 38 62.5 C42 58.5 48 54 54.4 52 C56 59 56 67 53 77 C57 91 46 98 30 98 C14 98 3 91 7 77Z'), tail: new Path2D('M71 92 C64 81 72 71 86 74'), more: new Path2D('M12.6 77 C15.6 82.6 22 82.6 25 77 M35 77 C38 82.6 44.4 82.6 47.4 77 M58 27 L70 27 L58 41 L70 41 M80 3 L98 3 L80 22 L98 22') };
    function cat(shape, alpha) {
      if (alpha < 0.01) return;
      const layer = shape === 'awake' ? awake : asleep;
      pen.save();
      pen.translate(S / 2 - 76, S / 2 - 78);
      pen.scale(1.5, 1.5);
      pen.globalAlpha = alpha;
      pen.lineWidth = 3.4;
      pen.lineCap = pen.lineJoin = 'round';
      pen.strokeStyle = chalk;
      pen.stroke(layer.tail);
      for (const part of [layer.body, layer.head]) { pen.fillStyle = '#071a20'; pen.fill(part); pen.fillStyle = 'rgba(120,225,240,.16)'; pen.fill(part); pen.stroke(part); }
      pen.lineWidth = 2.6;
      pen.stroke(layer.more);
      if (shape === 'awake') {
        for (const x of [41.5, 60.5]) { pen.fillStyle = '#ffd08a'; pen.beginPath(); pen.ellipse(x, 25.5, 5.4, 6.2, 0, 0, 7); pen.fill(); pen.fillStyle = '#031014'; pen.beginPath(); pen.ellipse(x, 25.5, 1.8, 5, 0, 0, 7); pen.fill(); }
      }
      pen.restore();
    }

    /* tunnelling: the one-dimensional Schrödinger equation, stepped with Crank and Nicolson's method */
    const N = 240;
    const DX = 0.1;
    const DT = 0.0125;
    const WALL = [N / 2 - 2, N / 2 + 2];
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    const ar = new Float64Array(N);
    const ai = new Float64Array(N);
    const br = new Float64Array(N);
    const bi = new Float64Array(N);
    const V = Float64Array.from({ length: N }, (_, i) => (i >= WALL[0] && i < WALL[1] ? 10 : 0));
    let run = 0;
    function throwWave() {
      run = 0;
      for (let i = 0; i < N; i++) {
        const x = (i - N / 2) * DX + 6;
        const g = Math.exp((-x * x) / (4 * 1.05 ** 2));
        re[i] = g * Math.cos(4 * x);
        im[i] = g * Math.sin(4 * x);
      }
    }
    throwWave();
    function step() {
      run += DT;
      const off = (-0.5 / (DX * DX)) * (DT / 2);            // the same number above and below the diagonal
      const div = (a, b, c, d) => { const m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; };
      let pr = 0; let pi = 0; let qr = 0; let qi = 0;
      for (let i = 0; i < N; i++) {
        const h = (1 / (DX * DX) + V[i]) * (DT / 2);
        const lr = i ? re[i - 1] : 0; const li = i ? im[i - 1] : 0;
        const rr = i < N - 1 ? re[i + 1] : 0; const ri = i < N - 1 ? im[i + 1] : 0;
        const dr = re[i] + h * im[i] + off * (li + ri);      // (1 − iH dt/2) ψ
        const di = im[i] - h * re[i] - off * (lr + rr);
        // forward sweep of (1 + iH dt/2) ψ' = d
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
    }
    function tunnel(dt) {
      for (let k = Math.round(clamp(dt * 100, 1, 4)); k > 0; k--) step();
      if (run > 3.9) throwWave();
      const show = smooth(0, 0.25, run) * smooth(3.9, 3.5, run);
      const x = (i) => 14 + ((i - 20) / (N - 40)) * (S - 28);
      pen.save();
      pen.translate(S, 0);
      const base = 168;
      pen.beginPath();
      pen.moveTo(x(20), base);
      for (let i = 20; i < N - 20; i++) pen.lineTo(x(i), base - 92 * show * (re[i] * re[i] + im[i] * im[i]) - 1);
      pen.lineTo(x(N - 21), base);
      pen.fillStyle = 'rgba(90,215,235,.55)';
      pen.fill();
      pen.strokeStyle = chalk;
      pen.lineWidth = 4.5;
      pen.lineJoin = 'round';
      pen.stroke();
      pen.fillStyle = '#ff9b72';
      pen.fillRect(x(WALL[0]) - 3, 58, x(WALL[1]) - x(WALL[0]) + 6, base - 58 + 3);
      pen.restore();
    }

    /* the double slit: one dot at a time, placed by the odds the wave gives */
    let count = 0;
    let slitAge = 0;
    const odds = (x) => Math.cos(x * 0.128) ** 2 * (Math.abs(x) < 0.01 ? 1 : (Math.sin(x * 0.0262) / (x * 0.0262)) ** 2);
    function slits(dt) {
      slitAge += dt;
      const want = Math.min(1500, 1 + Math.exp(slitAge * 1.02));
      dots.fillStyle = chalk;
      while (count < want) {
        const x = (Math.random() - 0.5) * 220;
        if (Math.random() > odds(x)) continue;
        const y = (Math.random() - 0.5) * 190;
        if (x * x + y * y > 118 * 118) { count++; continue; }
        dots.beginPath();
        dots.arc(S / 2 + x, S / 2 + y, 2.1, 0, 7);
        dots.fill();
        count++;
      }
      if (slitAge > 10.4) { slitAge = 0; count = 0; dots.clearRect(0, 0, S, S); }
      pen.globalAlpha = smooth(10.4, 9.6, slitAge);
      pen.drawImage(screen, S * 2, 0);
      pen.globalAlpha = 1;
    }

    // Looking at the cat settles it, at random, for a moment
    function settle() { if (clock > foundUntil) found = Math.random() < 0.5 ? 0 : 1; foundUntil = clock + 0.4; }

    function draw(dt, looking) {
      clock += dt;
      pen.globalAlpha = 1;
      pen.fillStyle = '#000';
      pen.fillRect(0, 0, S * 3, S);
      if (looking === 0) settle();
      if (clock > foundUntil) found = -1;
      const lean = 0.5 + 0.34 * Math.sin(clock * 1.5);
      cat('asleep', found < 0 ? 1 - lean : found);
      cat('awake', found < 0 ? lean : 1 - found);
      tunnel(dt);
      slits(dt);
      return sheet;
    }
    return { draw };
  })();

  /* ---------- Every frame ---------- */
  let current = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    const dt = Math.min(ms / 1000, 0.05);
    time += dt;
    if (time - began > 2) Universe.judge(ms);
    if (!shown && time - began > 0.9) { shown = true; sync(); }
    current = compose(dt);
    Universe.draw(current);
    root.classList.add('universe-on');
  }
  function play() { if (raf || !Universe.written) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  function hold() { Universe.resize(); Universe.draw({ ...still(Universe.aspect), ...(view === 'home' ? {} : { ...shots(Universe.aspect).beside, lit: Math.max(0.5, light) }) }); root.classList.add('universe-on'); }

  function sync() {
    const works = Universe.canvas && !root.classList.contains('no-universe');
    if (view === 'home') {
      const p = scrolled();
      const opening = works && !calm.matches && !shown && p < 0.05;
      for (const beat of beats) beat.element.classList.toggle('on', !opening && p >= beat.from && p < beat.to);
      const box = film.getBoundingClientRect();
      root.classList.toggle('in-film', box.bottom > 60);
      root.classList.toggle('asking', p >= 1.5 && box.bottom > 60 && !root.classList.contains('still'));
      if (works && !calm.matches) { if (box.bottom > 0) play(); else pause(); }
    }
  }
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', () => { sync(); if (calm.matches && Universe.written) hold(); });

  function point(i) { hot = i; for (const [k, card] of cards.entries()) card.classList.toggle('hot', k === i); }
  for (const [i, card] of cards.entries()) {
    for (const type of ['pointerenter', 'focusin']) card.addEventListener(type, () => point(i));
    for (const type of ['pointerleave', 'focusout']) card.addEventListener(type, () => point(-1));
  }
  const stage = film.querySelector('.stage');
  function orbAt(event) {
    if (!current || current.glow[3] < 0.6) return -1;
    const box = stage.getBoundingClientRect();
    let best = -1;
    let front = 1e9;
    current.orbs.forEach((orb, i) => {
      const [x, y, z] = Universe.project(orb);
      const r = orb[3] / (Math.tan((current.fov * Math.PI) / 360) * z) * box.height * 0.5;
      const d = Math.hypot(event.clientX - box.left - x * box.width, event.clientY - box.top - y * box.height);
      if (d < r * 1.15 && z < front) { best = i; front = z; }
    });
    return best;
  }
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    hand[0] = event.clientX / window.innerWidth;
    hand[1] = event.clientY / window.innerHeight;
    hand[2] = 1;
    if (view !== 'home' || !raf || event.target.closest?.('[data-idea], .ask-box, #mascot')) return;
    const at = orbAt(event);
    if (at !== hot) point(at);
    stage.style.cursor = at >= 0 ? 'pointer' : '';
  }, { passive: true });
  stage.addEventListener('click', (event) => {
    if (event.target.closest('a, button, .ask-box')) return;
    const at = orbAt(event);
    if (at < 0) return;
    if (root.classList.contains('asking')) document.dispatchEvent(new CustomEvent('ask', { detail: cards[at].querySelector('h3').textContent }));
    else point(at === hot && event.pointerType === 'touch' ? -1 : at);
  });
  // Tabbing to something further down the film brings it on screen
  film.addEventListener('focusin', (event) => {
    const beat = beats.find((item) => item.element.contains(event.target));
    const p = scrolled();
    if (beat && (p < beat.from || p >= beat.to) && !root.classList.contains('still')) window.scrollTo(0, (beat.from + 0.35) * window.innerHeight + film.offsetTop);
  });

  /* ---------- Pages ---------- */
  function flat() { root.classList.add('no-universe', 'still'); pause(); sync(); }
  function open() {
    if (!Universe.open()) { flat(); return false; }
    return true;
  }
  Universe.onlost = flat;
  Universe.onwrite = () => { began = time; if (calm.matches) hold(); else { sync(); if (view !== 'home') play(); } };

  function enter(name) {
    const changed = name !== view;
    view = name;
    if (name !== 'home') root.classList.remove('in-film', 'asking');
    const spot = document.querySelector('main:not([hidden]) [data-stage]');
    if (!spot) { pause(); return; }
    if (Universe.canvas.parentElement !== spot) spot.prepend(Universe.canvas);
    if (calm.matches) root.classList.add('still');
    if (!open()) return;
    if (changed) {
      began = time;
      shown = false;
      lightNow = 0.16;
      if (name === 'home') place = scrolled();
      if (place > 0.3 && name === 'home') began = time - 9;    // no opening when arriving further down
    }
    if (calm.matches) { if (Universe.written) hold(); return; }
    sync();
    if (name !== 'home') play();
    else setTimeout(() => { shown = true; sync(); }, 3500);     // the words never wait for a slow machine
  }

  // Lectures and enrolling: 0 is a spark, 1 is the whole galaxy
  function shine(amount) { light = 0.22 + 2.1 * clamp(amount) ** 1.6; if (calm.matches && Universe.written) requestAnimationFrame(hold); }

  return { enter, shine };
})();
