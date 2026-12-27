'use strict';

// Eased wheel scrolling, text reveals, and the header. Nothing is
// hidden unless this file runs, and reduced-motion visitors get a still page.
(() => {
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');

  /* Smooth scrolling. Touch, keyboard and scrollbar stay native. */
  let target = window.scrollY;
  let current = target;
  let raf = 0;
  let last = 0;
  const limit = () => root.scrollHeight - window.innerHeight;

  function glide(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    current += (target - current) * (1 - Math.exp(-dt * 8.5));
    if (Math.abs(target - current) < 0.4) current = target;
    window.scrollTo(0, current);
    raf = current === target ? 0 : requestAnimationFrame(glide);
  }
  function glideTo(y) {
    if (!raf) current = window.scrollY;
    target = Math.max(0, Math.min(limit(), y));
    if (still.matches) { window.scrollTo(0, target); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(glide); }
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  // Long jumps run at a steady pace
  function travel(y) {
    const from = window.scrollY;
    const to = Math.max(0, Math.min(limit(), y));
    const far = Math.abs(to - from) / window.innerHeight;
    if (still.matches || far < 1.5) { glideTo(to); return; }
    stop();
    const begin = performance.now();
    const time = Math.min(2600, 900 + far * 240);
    const run = (now) => {
      const t = Math.min(1, (now - begin) / time);
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      window.scrollTo(0, from + (to - from) * e);
      target = current = window.scrollY;
      raf = t < 1 ? requestAnimationFrame(run) : 0;
    };
    raf = requestAnimationFrame(run);
  }

  // A list or a page of notes that scrolls by itself
  function innerScroller(from) {
    for (let item = from instanceof Element ? from : null; item && item !== document.body; item = item.parentElement) {
      if (item.scrollHeight > item.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(item).overflowY)) return item;
    }
    return null;
  }

  window.addEventListener('wheel', (event) => {
    if (still.matches || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
    if (document.querySelector('dialog[open], .menu-toggle[aria-expanded="true"]')) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const inner = innerScroller(event.target);
    if (inner) {
      const { overscrollBehaviorY } = getComputedStyle(inner);
      const atEnd = event.deltaY < 0 ? inner.scrollTop <= 0 : inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 1;
      if (!atEnd || overscrollBehaviorY === 'contain') return;     // the browser scrolls it, as it does everywhere
    }
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
    // Beside a lecture the page itself does not move, so the wheel moves the notes from anywhere
    const notes = document.querySelector('.player.has-notes:not([hidden]) .card');
    if (notes) { notes.scrollTop += event.deltaY * unit; return; }
    glideTo((raf ? target : window.scrollY) + event.deltaY * unit);
  }, { passive: false });
  for (const type of ['keydown', 'pointerdown', 'touchstart']) window.addEventListener(type, stop, { passive: true });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey) return;
    // Links to another view fall through to the page's own router.
    const spot = document.getElementById(link.hash.slice(1));
    if (!spot || !spot.getClientRects().length) return;
    event.preventDefault();
    if (link.hash !== '#top') history.pushState(null, '', link.hash);
    const offset = spot.classList.contains('map') ? 0 : 64;
    travel(link.hash === '#top' || link.hash === '#home' ? 0 : spot.getBoundingClientRect().top + window.scrollY - offset);
    spot.setAttribute('tabindex', '-1');
    spot.focus({ preventScroll: true });
  });

  /* The header leaves on the way down and returns on the way up. */
  let before = window.scrollY;
  function onScroll() {
    const y = window.scrollY;
    if (Math.abs(y - before) > 4) {
      header.classList.toggle('is-away', y > before && y > 120);
      before = y;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('viewchange', () => { stop(); before = window.scrollY; header.classList.remove('is-away'); onScroll(); });
  header.addEventListener('focusin', () => header.classList.remove('is-away'));
  onScroll();

  /* Text further down rises into place once. */
  if (still.matches || !('IntersectionObserver' in window)) return;
  const reveal = new IntersectionObserver((entries) => {
    for (const { target: element, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      element.classList.add('is-in');
      reveal.unobserve(element);
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  root.classList.add('has-motion');
  function scan() {
    for (const element of document.querySelectorAll('[data-rise]:not(.is-in)')) reveal.observe(element);
  }
  scan();
  document.addEventListener('viewchange', scan);
})();
