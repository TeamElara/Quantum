'use strict';

// The person and the galaxy, as a quiet companion: beside every lecture, where the light
// spreads as the learner gets on, and once at the end of the homepage.
const Scene = (() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
  let view = '';
  let raf = 0;
  let last = 0;
  let time = 0;
  let began = 0;
  let light = 1;             // how far the galaxy has opened
  let lightNow = 0.16;
  let seen = false;
  const hand = [0.5, 0];
  let sway = 0;

  function shot() {
    const wide = Universe.aspect > 1.4;
    const s = view === 'home'
      ? { eye: [0.35, 1.25, 9.4], look: [0.35, 1.9, 0], fov: wide ? 34 : 40, shift: wide ? [0.42, 0.02] : [0, 0.44] }
      : { eye: [0.3, 1.3, 9.2], look: [0.1, 1.6, 0], fov: 36, shift: [0, 0] };
    return { ...s, time: 3, core: [0, 13, -90], size: 92, world: 40, drift: [0, 0], lit: 3, hand: [0.5, 0.5, 0], calm: true, elbow: [0.243, 1.09, 0.034], wrist: [0.258, 0.87, -0.022], expo: 1 };
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    const dt = Math.min(ms / 1000, 0.05);
    time += dt;
    if (time - began > 2) Universe.judge(ms);
    lightNow = near(lightNow, view === 'home' ? 3 : light, 0.9, dt);
    sway = near(sway, (hand[0] - 0.5) * hand[1], 2.4, dt);
    const s = shot();
    Universe.draw({ ...s, time, calm: false, lit: lightNow, eye: [s.eye[0] + sway * 0.5, s.eye[1], s.eye[2]], drift: [-time * 0.012 - lightNow * 0.2, time * 0.018 + lightNow * 0.25], fade: clamp((time - began) / 0.9) });
    root.classList.add('universe-on');
  }
  function play() { if (raf || !Universe.written) return; last = performance.now(); raf = requestAnimationFrame(frame); }
  function pause() { cancelAnimationFrame(raf); raf = 0; }
  function hold() { Universe.resize(); Universe.draw({ ...shot(), lit: view === 'home' ? 3 : Math.max(0.5, light) }); root.classList.add('universe-on'); }
  function flat() { root.classList.add('no-universe'); pause(); }

  function start() {
    if (!Universe.open()) { flat(); return; }
    if (calm.matches) { if (Universe.written) hold(); } else play();
  }
  Universe.onlost = flat;
  Universe.onwrite = () => { began = time; start(); };
  window.addEventListener('resize', () => { if (calm.matches && Universe.written && seen) hold(); });
  window.addEventListener('pointermove', (event) => { if (event.pointerType !== 'touch') { hand[0] = event.clientX / window.innerWidth; hand[1] = 1; } }, { passive: true });

  // On the homepage nothing is loaded or drawn until the end of the page is near
  const closing = document.querySelector('.closing');
  const watch = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    if (view !== 'home') return;
    if (!entry.isIntersecting) { pause(); return; }
    if (!seen) { seen = true; began = time; lightNow = 0.16; }
    start();
  }, { rootMargin: '10% 0px' }) : null;

  function enter(name) {
    const changed = name !== view;
    view = name;
    const spot = document.querySelector('main:not([hidden]) [data-stage]');
    watch?.disconnect();
    if (!spot) { pause(); return; }
    if (Universe.canvas.parentElement !== spot) spot.prepend(Universe.canvas);
    if (changed) { began = time; lightNow = 0.16; seen = name !== 'home'; }
    if (name === 'home') { pause(); if (watch) watch.observe(closing); else { seen = true; start(); } } else start();
  }

  // Lectures and enrolling: 0 is a spark, 1 is the whole galaxy
  function shine(amount) { light = 0.22 + 2.1 * clamp(amount) ** 1.6; if (calm.matches && Universe.written) requestAnimationFrame(hold); }

  return { enter, shine };
})();
