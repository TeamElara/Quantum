'use strict';

// Eased wheel scrolling, text and media reveals, and the header. Nothing is
// hidden unless this file runs, and reduced-motion visitors get a still page.
(() => {
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const hero = document.querySelector('.hero-media');
  const heroCanvas = hero && hero.querySelector('canvas');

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

  window.addEventListener('wheel', (event) => {
    if (still.matches || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
    if (document.querySelector('dialog[open], .menu-toggle[aria-expanded="true"]')) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? window.innerHeight : 1;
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
    glideTo(link.hash === '#top' || link.hash === '#home' ? 0 : spot.getBoundingClientRect().top + window.scrollY - 64);
    spot.setAttribute('tabindex', '-1');
    spot.focus({ preventScroll: true });
  });

  /* The header leaves on the way down and returns on the way up. */
  let before = window.scrollY;
  function onScroll() {
    const y = window.scrollY;
    const mediaEnd = hero ? hero.offsetHeight - 60 : 0;
    header.classList.toggle('on-media', Boolean(hero) && y < mediaEnd);
    if (Math.abs(y - before) > 4) {
      header.classList.toggle('is-away', y > before && y > 120);
      before = y;
    }
    if (heroCanvas && !still.matches && y < hero.offsetHeight) heroCanvas.style.transform = `translate3d(0, ${y * 0.22}px, 0)`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('viewchange', () => { stop(); before = window.scrollY; header.classList.remove('is-away'); onScroll(); });
  header.addEventListener('focusin', () => header.classList.remove('is-away'));
  onScroll();

  /* Text rises out of its own line, one line after another. */
  if (still.matches || !('IntersectionObserver' in window)) return;

  function splitWords(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const text of texts) {
      if (!text.data.trim()) continue;
      const pieces = text.data.split(/(\s+)/).filter(Boolean).map((piece) => {
        if (!piece.trim()) return document.createTextNode(' ');
        const word = document.createElement('span');
        const inner = document.createElement('span');
        word.className = 'word';
        inner.textContent = piece;
        word.append(inner);
        return word;
      });
      text.replaceWith(...pieces);
    }
  }
  function staggerLines(element) {
    let line = -1;
    let top = null;
    for (const word of element.querySelectorAll('.word')) {
      const y = word.getBoundingClientRect().top;
      if (top === null || Math.abs(y - top) > 8) { line++; top = y; }
      word.style.setProperty('--line', line);
    }
  }

  const reveal = new IntersectionObserver((entries) => {
    for (const { target: element, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (element.hasAttribute('data-lines')) staggerLines(element);
      element.classList.add('is-in');
      for (const media of element.querySelectorAll(':scope > [data-media]')) media.classList.add('is-in');
      reveal.unobserve(element);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });

  root.classList.add('has-motion');
  function scan() {
    for (const element of document.querySelectorAll('[data-lines]:not([data-split])')) {
      element.dataset.split = '';
      splitWords(element);
    }
    requestAnimationFrame(() => {
      for (const element of document.querySelectorAll('[data-lines], [data-rise]')) {
        if (!element.classList.contains('is-in')) reveal.observe(element);
      }
      // A clipped picture never counts as visible, so its parent is watched instead.
      for (const media of document.querySelectorAll('[data-media]:not(.is-in)')) reveal.observe(media.parentElement);
    });
  }
  scan();
  document.addEventListener('viewchange', scan);
})();
