'use strict';

// Lays the steps out: the three courses on the homepage, and the parts of one course on its
// page. The text is ordinary HTML. This file only says where each step stands, so that the
// words line up with it, and which step is lit.
const Roadmap = (() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('.home-map');
  const track = document.querySelector('#track-view');
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
  let mode = '';
  let course = null;
  let picked = 0;
  let over = -1;
  let raf = 0;
  let last = 0;
  let time = 0;
  let seen = false;
  const heat = [0, 0, 0, 0, 0];

  const section = () => (mode === 'home' ? home : track.querySelector('.map'));
  const px = (v) => `${Math.round(v)}px`;

  /* ---------- Where the steps stand ---------- */
  function homeScene(w, h) {
    const narrow = window.innerWidth <= 820;
    const doors = [...home.querySelectorAll('.door')];
    const box = home.getBoundingClientRect();
    const unit = narrow ? w * 0.235 : Math.min(h * 0.2, w * 0.128);
    const tall = [0.5, 0.75, 1.0];
    const steps = courses.map(({ id }, i) => {
      const x = narrow ? w * [0.185, 0.5, 0.815][i] : doors[i].getBoundingClientRect().left - box.left + parseFloat(getComputedStyle(doors[i]).paddingLeft) + unit * 0.7;
      const y = narrow ? h * [0.60, 0.485, 0.36][i] : h * [0.475, 0.345, 0.215][i];
      const foot = y + unit * (0.5 * 2 * Steps.corner + tall[i] * Steps.FACE[3]);
      if (!narrow) doors[i].style.paddingTop = px(foot + 26);
      return { x, y, tall: tall[i], tint: Steps.LOOKS[id].tint };
    });
    if (narrow) for (const door of doors) door.style.paddingTop = '';
    write([...home.querySelectorAll('.on-step')], steps, unit);
    const mine = courses.map((item) => isEnrolled(item.id)).lastIndexOf(true);
    const here = Math.max(0, mine);
    return { unit, steps, ribbon: true, look: Steps.LOOKS.space.look, things: [...[0, 1].filter((i) => i !== here).map((on) => ({ on, kind: 'pin' })), { on: 2, kind: 'flag', shift: here === 2 ? [0.2, 0.2] : [0, 0] }, { on: here, kind: 'person', shift: here === 2 ? [-0.2, -0.1] : [0, 0] }] };
  }

  function trackScene(w, h) {
    const { id } = course;
    const narrow = window.innerWidth <= 820;
    const unit = narrow ? Math.min(w * 0.215, 100) : Math.min(h * 0.172, w * 0.108);
    const spots = narrow
      ? [[0.27, 0.765], [0.69, 0.63], [0.31, 0.49], [0.71, 0.35], [0.40, 0.205]]
      : w < 1200 ? [[0.115, 0.75], [0.28, 0.62], [0.45, 0.47], [0.625, 0.325], [0.81, 0.2]]
        : [[0.125, 0.735], [0.295, 0.635], [0.465, 0.53], [0.635, 0.41], [0.815, 0.275]];
    const steps = spots.map(([x, y], i) => ({ x: x * w, y: y * h, tall: narrow ? 0.42 : 0.44 + 0.07 * i, tint: Steps.LOOKS[id].tint }));
    const buttons = [...track.querySelectorAll('.map-tabs button')];
    buttons.forEach((button, i) => {
      const s = steps[i];
      const height = unit * (2 * Steps.corner + s.tall * Steps.FACE[3]);
      Object.assign(button.style, { left: px(s.x - unit * 0.72), top: px(s.y - unit * Steps.corner), width: px(unit * 1.44), height: px(height) });
    });
    write([...track.querySelectorAll('.on-step')], steps, unit, true);
    const next = isEnrolled(id) ? nextLecture(course) : { day: 1 };
    const here = next ? PARTS.findIndex(([from, to]) => next.day >= from && next.day <= to) : 4;
    const [from, to] = PARTS[here];
    const done = isEnrolled(id) ? (next ? here + (next.day - from) / (to - from + 1) : 4) : 0;
    const things = PARTS.map((_, on) => ({ on, kind: on === 4 ? 'flag' : 'pin', shift: on === here ? [0.17, 0.16] : [0, 0] }));
    things.push({ on: here, kind: 'person', shift: [-0.19, -0.13] });
    return { unit, steps, done, dots: narrow ? 8 : 10, look: Steps.LOOKS[id].look, things };
  }

  // Words on the bright side of each step
  function write(labels, steps, unit, inside = false) {
    labels.forEach((label, i) => {
      const s = steps[i];
      const [a, b, c, d] = Steps.FACE;
      const at = inside ? [unit * 0.72, unit * Steps.corner * 2] : [s.x, s.y + unit * Steps.corner];
      Object.assign(label.style, { left: px(at[0]), top: px(at[1]), width: px(unit), height: px(unit * s.tall), fontSize: px(unit * (label.textContent.length > 8 ? 0.165 : 0.2)), transform: `matrix(${a.toFixed(4)}, ${b.toFixed(4)}, ${c}, ${d.toFixed(4)}, 0, 0)` });
    });
  }

  function layout(rise) {
    const spot = section()?.querySelector('[data-steps]');
    if (!spot) return;
    if (Steps.canvas.parentElement !== spot) spot.prepend(Steps.canvas);
    Steps.set(mode === 'home' ? homeScene(spot.clientWidth, spot.clientHeight) : trackScene(spot.clientWidth, spot.clientHeight), { rise });
    if (calm.matches) hold();
  }
  const warmth = () => heat.map((_, i) => (i === over ? 1 : mode === 'track' && i === picked ? 0.75 : 0));
  function hold() { Steps.draw(1, warmth(), true); }

  /* ---------- Every frame, while the steps are on screen ---------- */
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    const dt = Math.min(ms / 1000, 0.05);
    time += dt;
    warmth().forEach((v, i) => { heat[i] = near(heat[i], v, 9, dt); });
    Steps.judge(ms);
    Steps.draw(time, heat);
  }
  function play() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  const watch = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    if (!mode || calm.matches || root.classList.contains('no-steps')) return;
    if (!entry.isIntersecting) { pause(); return; }
    // the steps rise the first time they are properly in view
    if (!seen) { seen = true; layout(true); }
    play();
  }, { threshold: 0.18 }) : null;

  let wait = 0;
  window.addEventListener('resize', () => { if (mode && !root.classList.contains('no-steps')) { clearTimeout(wait); wait = setTimeout(() => layout(false), 90); } });

  function flat() { root.classList.add('no-steps'); pause(); for (const door of home.querySelectorAll('.door')) door.style.paddingTop = ''; }

  function show(next) {
    mode = next;
    pause();
    watch?.disconnect();
    over = -1;
    seen = false;
    if (!Steps.open()) { flat(); return; }
    Steps.onlost = flat;
    layout(true);
    if (!calm.matches) { if (watch) watch.observe(section().querySelector('[data-steps]')); else play(); }
  }

  /* ---------- The homepage ---------- */
  function bindDoors(list) {
    for (const [i, door] of [...list].entries()) {
      for (const type of ['pointerenter', 'focusin']) door.addEventListener(type, () => { over = i; if (calm.matches) hold(); });
      for (const type of ['pointerleave', 'focusout']) door.addEventListener(type, () => { over = -1; if (calm.matches) hold(); });
    }
  }

  /* ---------- One course ---------- */
  function pick(i, focus = false) {
    picked = i;
    track.querySelectorAll('.map-tabs button').forEach((button, k) => {
      button.setAttribute('aria-selected', String(k === i));
      button.tabIndex = k === i ? 0 : -1;
      const hint = button.querySelector('.step-hint');
      const { name } = hint.dataset;
      hint.textContent = k === i ? `${name.charAt(0).toUpperCase()}${name.slice(1)} is open` : `Click for ${name}`;
      if (k === i && focus) button.focus({ preventScroll: true });
    });
    track.querySelectorAll('.map-part').forEach((part, k) => { part.hidden = k !== i; });
    if (calm.matches && !root.classList.contains('no-steps')) hold();
  }

  // The header is clear over the top of the picture
  function top() { if (mode === 'track') root.classList.toggle('in-film', window.scrollY < 60 && !root.classList.contains('no-steps')); }
  window.addEventListener('scroll', top, { passive: true });

  function enter(next, wanted = 0, part = -1) {
    course = next;
    const spot = wanted ? { day: wanted } : isEnrolled(course.id) ? nextLecture(course) : { day: 1 };
    picked = spot ? PARTS.findIndex(([from, to]) => spot.day >= from && spot.day <= to) : 4;
    const tabs = [...track.querySelectorAll('.map-tabs button')];
    tabs.forEach((button, i) => {
      button.addEventListener('click', () => {
        pick(i);
        // On a phone the list sits below the steps, so bring it into view
        if (window.innerWidth <= 820) track.querySelector('.map-panel').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'smooth' });
      });
      button.addEventListener('pointerenter', () => { over = i; });
      button.addEventListener('pointerleave', () => { over = -1; });
      button.addEventListener('keydown', (event) => {
        const move = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (!move) return;
        event.preventDefault();
        pick((i + move + tabs.length) % tabs.length, true);
      });
    });
    pick(PARTS[part] ? part : picked);
    show('track');
    top();
  }

  // Called whenever the page changes
  function page(view) {
    if (view === 'home') show('home');
    else if (view !== 'track') { mode = ''; pause(); watch?.disconnect(); }
  }
  // Someone enrolled or signed in: the person may have moved
  window.addEventListener('enrolchange', () => { if (mode && !root.classList.contains('no-steps')) layout(false); });

  return { enter, page, bindDoors };
})();
