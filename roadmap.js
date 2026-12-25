'use strict';

// The course page. Scrolling unrolls the carpet, and every block of the page is pinned
// to a place on it: the name and price, the topics part by part, the tests, and the way in.
// Lengths on the carpet are in units, and the carpet is always 10 units wide.
const Roadmap = (() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const view = document.querySelector('#track-view');
  const film = view.querySelector('.course-film');
  const body = document.querySelector('#track-body');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));
  const FOV = 20;
  const PITCH = 64;
  const TYPE = '"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif';

  // Where each course's electron starts, and how much of its history the carpet shows.
  // Every carpet ends at the moment the wave is back in one place.
  const WAVES = { beginner: { x0: 0.5, span: 0.93 }, intermediate: { x0: 1 / 3, span: 0.62 }, advanced: { x0: 0.24, span: 0.42 } };

  // One formula from each part of a course, woven beside it
  const FORMULAS = {
    beginner: ['λ = h/p', 'P = |ψ|²', 'E = n²E₁', 'E < V', 'ΔxΔp ≥ ħ/2'],
    intermediate: ['a|0⟩ + b|1⟩', 'Aψ = aψ', 'Hψ = Eψ', 'XY ≠ YX', 'S = ħ/2'],
    advanced: ['|00⟩ + |11⟩', 'Tr ρ = 1', 'H = H₀ + λV', 'ψ₁₂ = −ψ₂₁', 'S = −Tr ρ ln ρ'],
  };

  let rug = null;
  let course = null;
  let pins = [];
  let raf = 0;
  let last = 0;
  let began = 0;
  let place = 0;
  let roll = 0;
  let hand = null;
  const L = {};

  const probe = document.createElement('canvas').getContext('2d');
  function widthOf(text) {
    probe.font = `700 100px ${TYPE}`;
    return probe.measureText(text).width / 100 - text.length * 0.035;
  }

  /* ---------- Laying the page out on the carpet ---------- */
  function layout() {
    if (!rug || !course) return;
    rug.resize();
    const { W, aspect, width, height } = rug;
    const narrow = width < 820;
    const margin = narrow ? 0.02 : 0.075;
    L.dist = W / (1 - 2 * margin) / (2 * Math.tan((FOV * Math.PI) / 360) * aspect);
    rug.aim({ z: 0, dist: L.dist, pitch: PITCH, fov: FOV });
    const top = rug.ground(0.5, 0)[1];
    const bottom = rug.ground(0.5, 1)[1];
    L.screen = bottom - top;
    const across = W / (width * (1 - 2 * margin));                         // units per CSS pixel
    const along = (across / Math.sin((PITCH * Math.PI) / 180)) * 1.04;     // the same, down the carpet
    L.start = -rug.ground(0.5, (narrow ? 96 : 118) / height)[1];

    const words = [];
    const formulas = [];
    const path = [];
    pins = [];
    const put = (name, x, y, w) => {
      const el = body.querySelector(`[data-pin="${name}"]`);
      el.style.width = `${Math.round(w / across)}px`;
      const h = el.offsetHeight * along;
      pins.push({ el, x, y, h, on: false });
      el.classList.remove('on');
      return h;
    };
    const weave = (text, x, y, size) => { words.push({ text, x, y, size }); return size * 0.95; };

    const { id } = course;
    const side = narrow ? 0.6 : 0.55;
    const room = W - 2 * side;
    let y = narrow ? 0.62 : 0.5;
    const name = Math.min(room / widthOf(course.level), narrow ? 1.9 : 1.85);
    y += weave(course.level, side, y, name);
    const offer = `${plans[id].length}, ${freeCourse(id) ? 'free' : priceOf(id)}`;
    y += weave(offer, side, y, Math.min(room / widthOf(offer), name * (narrow ? 0.66 : 0.5))) + (narrow ? 0.5 : 0.36);

    if (narrow) {
      y += put('intro', side, y, room) + 0.45;
      y += put('facts', side, y, room) + 0.9;
    } else {
      const a = put('intro', side, y, 4.25);
      const b = put('facts', side + 4.55, y, room - 4.55);
      y += Math.max(a, b) + 1.15;
    }

    const trackX = narrow ? 0.5 : 4.72;
    const listX = narrow ? 0.95 : 5.1;
    const listW = narrow ? W - listX - 0.5 : W - listX - side;
    const topics = [];
    path.push([trackX, y - 0.55]);
    PARTS.forEach(([from, to], index) => {
      const label = partName(id, index);
      const size = Math.min((narrow ? listW : 3.85) / widthOf(label), narrow ? 1.35 : 1.02);
      const headY = y;
      const headH = weave(label, narrow ? listX : side, y, size);
      let rowY = narrow ? y + headH + 0.35 : y + 0.06;
      for (let n = from; n <= to; n++) {
        const h = put(`topic-${n}`, listX, rowY, listW);
        topics[n] = rowY + h / 2;
        path.push([trackX, rowY + h / 2, 'knot']);
        rowY += h + (narrow ? 0.14 : 0.09);
      }
      const testY = narrow ? rowY + 0.12 : headY + headH + 0.3;
      const testH = put(`test-${index}`, narrow ? listX : side, testY, narrow ? listW : 3.75);
      if (narrow) path.push([trackX, testY + testH / 2, 'test']); else path.push([trackX, rowY + 0.1, 'test']);
      const formula = FORMULAS[id][index];
      const formulaW = narrow ? listW * 0.8 : 3.6;
      const formulaSize = Math.min(formulaW / widthOf(formula), narrow ? 0.95 : 0.74);
      const formulaY = testY + testH + (narrow ? 0.45 : 0.42);
      formulas.push({ text: formula, x: narrow ? listX : side + 0.06, y: formulaY, size: formulaSize });
      y = Math.max(rowY, formulaY + formulaSize) + (narrow ? 1.0 : 1.15);
    });
    const endW = narrow ? room : 5.6;
    path.push([trackX, y + 0.1]);
    if (!narrow) path.push([trackX, y + 0.75]);
    y += narrow ? 0.3 : 0.8;
    const endH = put('finish', (W - endW) / 2, y, endW);
    const len = y + endH + (narrow ? 1.6 : 1.9);

    // How far this learner has come, for the lit part of the path
    let done = -1;
    if (isEnrolled(id)) for (let n = 1; n <= 30; n++) if (dayProgress(course, n) === 4) done = topics[n] + 0.05;

    const wave = WAVES[id];
    const knots = Math.round(clamp(width / (narrow ? 2.9 : 4.6), 104, 330));
    Object.assign(rug.state, { len, done, knots, sigma: narrow ? 0.022 : 0.0165 });
    Object.assign(rug.look, rug.LOOKS[id]);
    rug.setTau((v) => -wave.span * (1 - clamp(v / (len - 4.4))));
    rug.setStart(wave.x0);
    stitch(words, formulas, path, len);

    L.len = len;
    L.finish = len + 0.75 - (bottom - (bottom - top) * (narrow ? 0.03 : 0.04));
    L.travel = (L.finish - L.start) / L.screen;       // in screens of scroll
    film.style.height = `${(L.travel + 1) * 100}vh`;
  }

  // Letters and the path are drawn small and flat, then woven knot by knot
  function stitch(words, formulas, path, len) {
    const paint = (scale, soft) => {
      const c = document.createElement('canvas');
      c.width = Math.round(rug.W * scale);
      c.height = Math.round(len * scale);
      const g = c.getContext('2d', { willReadFrequently: true });
      g.fillStyle = '#000';
      g.fillRect(0, 0, c.width, c.height);
      g.scale(scale, scale);
      g.fillStyle = g.strokeStyle = '#f00';
      g.textBaseline = 'alphabetic';
      g.lineJoin = 'round';
      for (const { text, x, y, size } of words) {
        g.font = `700 ${size}px ${TYPE}`;
        if ('letterSpacing' in g) g.letterSpacing = `${-0.035 * size}px`;
        if (soft) { g.lineWidth = 0.7; g.strokeText(text, x, y + size * 0.76); }
        g.fillText(text, x, y + size * 0.76);
      }
      // Formulas share the quieter wool of the path, and light up with it
      g.fillStyle = g.strokeStyle = soft ? '#f00' : '#0f0';
      for (const { text, x, y, size } of formulas) {
        g.font = `700 ${size}px ${TYPE}`;
        if ('letterSpacing' in g) g.letterSpacing = '0px';
        g.lineWidth = soft ? 0.6 : 0.035;    // thin symbols need at least two knots to read
        g.strokeText(text, x, y + size * 0.76);
        g.fillText(text, x, y + size * 0.76);
      }
      if (!soft && path.length) {
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = g.strokeStyle = '#0f0';
        g.lineWidth = 0.075;
        g.setLineDash([0.17, 0.13]);
        g.beginPath();
        path.forEach(([x, y], i) => { if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.stroke();
        g.setLineDash([]);
        for (const [x, y, kind] of path) {
          if (!kind) continue;
          g.beginPath();
          if (kind === 'test') { g.moveTo(x, y - 0.22); g.lineTo(x + 0.22, y); g.lineTo(x, y + 0.22); g.lineTo(x - 0.22, y); } else g.arc(x, y, 0.115, 0, 7);
          g.fill();
        }
      }
      return c;
    };
    const limit = Math.min(rug.maxTexture, 8192);
    rug.setWords(paint(Math.min(96, limit / len), false), paint(5, true));
  }

  /* ---------- Every frame ---------- */
  function scrolled() { return clamp(-film.getBoundingClientRect().top / window.innerHeight, 0, L.travel + 1); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const ms = now - last;
    last = now;
    const dt = Math.min(ms / 1000, 0.05);
    if (!began) began = now;
    const t = (now - began) / 1000;
    if (t > 2) rug.judge(ms);
    const goal = Math.min(scrolled(), L.travel);
    place = Math.abs(goal - place) > 2.5 ? goal : near(place, goal, 11, dt);
    const box = film.getBoundingClientRect();
    root.classList.toggle('in-film', box.bottom > window.innerHeight * 0.4);
    if (box.bottom < 0) return;

    const z = L.start + place * L.screen;
    const open = 1 - (1 - clamp((t - 0.1) / 2.7)) ** 3;
    const lead = z + (0.4 + 1.0 * smooth(L.travel - 0.75, L.travel - 0.05, place)) * L.screen;
    roll = Math.max(mix(0.35, lead, open), place > 0.02 ? lead * open : 0);
    rug.aim({ z, dist: L.dist, pitch: PITCH, fov: FOV });
    rug.draw({ time: t, dt, roll, macro: 0, wave: 0.04, day: z - L.screen * 0.02, reach: Math.max(5.4, L.screen * 0.62) });
    root.classList.add('carpet-drawn');

    const { width, height, W } = rug;
    for (const pin of pins) {
      const far = pin.y > z + L.screen || pin.y + pin.h < z - L.screen;
      const on = !far && roll > pin.y + pin.h * 0.9 + 0.2;
      if (on !== pin.on) { pin.on = on; pin.el.classList.toggle('on', on); }
      if (!on) continue;
      const [sx, sy, depth] = rug.screen(pin.x - W / 2, pin.y);
      const scale = L.dist / depth;   // blocks shrink with distance, like the wool under them
      pin.el.style.transform = `translate(${(sx * width).toFixed(2)}px, ${(sy * height).toFixed(2)}px) scale(${scale.toFixed(4)})`;
    }
  }

  window.addEventListener('pointermove', (event) => {
    if (!raf || (event.pointerType === 'touch' && !event.isPrimary)) return;
    const g = rug.ground(event.clientX / rug.width, event.clientY / rug.height);
    if (!g) { hand = null; return; }
    const at = [g[0] + rug.W / 2, g[1]];
    if (hand) {
      const d = [at[0] - hand[0], at[1] - hand[1]];
      const l = Math.hypot(...d);
      if (l > 0.01 && l < 4) rug.stroke(hand, at, d.map((v) => (v / l) * Math.min(1, l * 3 + 0.35)));
    }
    hand = at;
  }, { passive: true });

  let wait = 0;
  window.addEventListener('resize', () => { if (!raf) return; clearTimeout(wait); wait = setTimeout(layout, 140); rug.resize(); });

  function plain() {
    root.classList.remove('carpet-on');
    root.classList.remove('in-film');
    film.style.height = '';
    for (const el of body.querySelectorAll('.pin')) { el.style.width = ''; el.style.transform = ''; el.classList.add('on'); }
  }

  function enter(next) {
    const same = raf && course === next;
    course = next;
    if (!calm.matches && rug === null) {
      rug = Carpet.open();
      rug?.canvas.addEventListener('webglcontextlost', () => { leave(); rug = undefined; plain(); });
    }
    if (calm.matches || !rug) { plain(); return; }
    root.classList.add('carpet-on');
    layout();
    document.fonts?.ready.then(() => { if (course === next && raf) layout(); });
    if (same) return;
    place = 0;
    began = 0;
    hand = null;
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function leave() {
    cancelAnimationFrame(raf);
    raf = 0;
    root.classList.remove('carpet-drawn');
  }

  return { enter, leave };
})();
