'use strict';

// What the wall can show. Each picture gives a disc its share of chalk, from 0 to 1.
const Pictures = (() => {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const TAU = Math.PI * 2;
  const DARK = 1.57;       // edge-on: only the hole behind the disc shows

  /* The cat, drawn once on a small canvas for each of its two states */
  function strokes(g, list) { for (const [d, w, c] of list) { g.lineWidth = w; g.strokeStyle = c; g.stroke(new Path2D(d)); } }
  const INK = '#000', CHALK = '#f00', AMBER = '#ff0'; // red is coverage, green marks amber paint
  function awake(g) {
    g.fillStyle = CHALK;
    strokes(g, [['M74 92 C98 95 99 78 91 68 C85 59 90 49 98 53', 7.5, CHALK]]);
    g.fill(new Path2D('M50 36 C31 39 25 62 22 80 C20 93 26 99 36 99 L68 99 C78 99 81 91 79 79 C76 61 69 40 50 36Z'));
    g.fill(new Path2D('M30 24 C28 14 28 5 30 1 C36 3 43 8 46 11 C49 10.4 53 10.4 56 11 C59 8 66 3 72 1 C74 5 74 14 72 24 C75 36 66 44 51 44 C36 44 27 36 30 24Z'));
    g.fillStyle = INK;
    g.fill(new Path2D('M33 14 L32.6 6.4 L40 11.4Z')); g.fill(new Path2D('M69 14 L69.4 6.4 L62 11.4Z'));
    g.fillStyle = AMBER; for (const x of [41.5, 60.5]) { g.beginPath(); g.ellipse(x, 25, 6.4, 5.6, 0, 0, TAU); g.fill(); }
    g.fillStyle = INK; for (const x of [41.5, 60.5]) { g.beginPath(); g.ellipse(x, 25, 1.7, 4.9, 0, 0, TAU); g.fill(); }
    g.fill(new Path2D('M48.6 32.6 L53.4 32.6 L51 35.4Z'));
    strokes(g, [['M51 35 L51 37.4 M51 37.4 C49.6 39.6 46.6 39.6 45.6 38 M51 37.4 C52.4 39.6 55.4 39.6 56.4 38', 1.3, INK], ['M50.5 72 L50.5 99', 1.9, INK], ['M33 44 C40 49.5 62 49.5 69 44', 1.9, INK], ['M30 78 C31 88 35 93 38 95 M71 78 C70 88 67 93 63 95', 1.5, INK]]);
    strokes(g, [['M27 31 L13 28 M27 35 L14 37 M75 31 L89 28 M75 35 L88 37', 1.15, CHALK]]);
  }
  function asleep(g) {
    g.fillStyle = CHALK; // back and hip
    g.fill(new Path2D('M24 99 C14 90 20 66 44 59 C70 52 96 66 97 85 C97 95 90 99 80 99Z'));
    strokes(g, [['M71 92 C64 81 72 71 86 74', 2.8, INK]]);
    // head on its paws
    const head = 'M7 77 C4 67 4 59 5.6 52 C12 54 18 58.5 22 62.5 C27 61.4 33 61.4 38 62.5 C42 58.5 48 54 54.4 52 C56 59 56 67 53 77 C57 91 46 98 30 98 C14 98 3 91 7 77Z';
    g.lineWidth = 5; g.strokeStyle = INK; g.stroke(new Path2D(head)); g.fillStyle = CHALK; g.fill(new Path2D(head));
    g.fillStyle = INK; g.fill(new Path2D('M9.4 66 L9.6 57.6 L16.6 62.4Z')); g.fill(new Path2D('M50.6 66 L50.4 57.6 L43.4 62.4Z'));
    strokes(g, [['M13 76 C15.6 81.4 22 81.4 24.6 76 M35.4 76 C38 81.4 44.4 81.4 47 76', 2.7, INK], ['M30 87.6 C28 90.6 24.6 90.6 23.6 88.4 M30 87.6 C32 90.6 35.4 90.6 36.4 88.4', 1.7, INK]]);
    g.fillStyle = INK; g.fill(new Path2D('M26.8 83.6 L33.2 83.6 L30 87.4Z'));
    // tail round the front
    strokes(g, [['M94 90 C84 101 66 101 58 96', 12, INK], ['M93 89 C83 99 67 99 60 95.4', 7, CHALK]]);
    strokes(g, [['M57 27 L69 27 L57 40 L69 40', 3.2, CHALK], ['M79 4 L97 4 L79 22 L97 22', 4, CHALK]]);
  }
  // Returns { cover, paint } for a box `size` discs across, sampled once per disc
  function cat(paint, size) {
    const k = 8, c = document.createElement('canvas'); c.width = c.height = size * k; const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(size * k / 104, size * k / 104); g.translate(2, 3); g.lineCap = 'round'; g.lineJoin = 'round'; paint(g);
    const d = g.getImageData(0, 0, size * k, size * k).data, cover = new Float32Array(size * size), amber = new Float32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let r = 0, a = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * size * k + x * k + i) * 4; r += d[p]; a += d[p + 1]; }
      cover[y * size + x] = r / 255 / k / k; amber[y * size + x] = r ? Math.round(a / r) : 0;
    }
    return { cover, paint: amber, size };
  }

  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const n1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };

  /* A very large cat's eye. (x, y) in units of its half width. */
  const eye = { gx: 0, gy: 0, open: 1, wide: 0.3 };
  function eyeAt(x, y, o) {
    const tilt = x * 0.10, yy = y - tilt * 0.6, ax = Math.abs(x);
    const top = ax < 1 ? 0.60 * Math.pow(1 - Math.pow(ax, 2.1), 0.72) : 0, low = ax < 1 ? -0.52 * Math.pow(1 - Math.pow(ax, 2.4), 0.8) : 0;
    const lid = low + (top - low) * eye.open; o.c = 0;
    if (ax < 1 && yy < lid && yy > low) {
      const ix = x - eye.gx, iy = yy - eye.gy, rr = Math.hypot(ix, iy) / 0.545;
      if (rr < 1) {
        const pw = 0.10 + eye.wide * 0.5, ph = 0.86, p = Math.hypot(ix / 0.545 / pw, iy / 0.545 / ph);
        const hx = ix + 0.17, hy = iy - 0.2; if (hx * hx + hy * hy < 0.0072) { o.f = 1; o.c = 0; return; }
        if (p < 1) { o.f = 0; o.a = DARK; return; }
        const th = Math.atan2(iy, ix), ray = n1(th * 13 + 40) * 0.55 + n1(th * 31 + 90) * 0.45;
        let v = 0.42 + 0.6 * ray * (1 - rr * 0.35) + 0.22 * smooth(1.5, 1, p) - 0.75 * smooth(0.8, 1, rr);
        v *= 0.72 + 0.42 * smooth(-0.6, 0.5, -iy); // light pools at the bottom of an iris
        o.f = clamp(v); o.c = 1 + 0.9 * smooth(0.5, 1, rr) * (1 - ray * 0.6); return;
      }
      o.f = 0.55 * smooth(1.35, 1, rr) * 0.4 + 0.16; return;
    }
    // lids and fur
    const d = ax >= 1 ? Math.hypot(ax - 1, yy) : yy >= lid ? yy - lid : low - yy;
    if (d < 0.05) { o.f = 0; o.a = DARK; return; }
    if (d < 0.105) { o.f = 0.96; return; }
    const th = Math.atan2(yy * 1.25, x) + 0.16 * Math.sin(x * 2.4 + yy * 3), R = Math.hypot(x, yy * 1.4), fur = n1(th * 34 + n1(R * 4) * 3 + 200) * 0.6 + n1(th * 71 + R * 6 + 50) * 0.4;
    o.f = clamp((0.62 - d * 0.46) * smooth(0.18, 0.75, fur)); 
  }

  /* Three small moving pictures, one per level. (x, y) from -1 to 1, y up. */
  function wave(x, y, t, o) { // a wave packet passing through
    const r = Math.hypot(x, y) / 0.92; o.c = 0; o.f = 0; if (r > 1) return; if (r > 0.93) { o.f = 0.95; return; }
    const at = ((t * 0.42) % 3.2) - 1.6, env = 0.10 + 0.52 * Math.exp(-((x - at) ** 2) * 5), h = env * Math.sin(11 * x - t * 7), slope = env * 11 * Math.cos(11 * x - t * 7);
    const d = Math.abs(y - h) / Math.sqrt(1 + slope * slope * 0.8);
    if (d < 0.062) { o.f = 1; o.c = 1; } else if (Math.abs(y) < Math.abs(h) && y * h > 0) o.f = 0.42; else o.a = DARK;
  }
  function bloch(x, y, t, o) { // a spin on its sphere
    const r = Math.hypot(x, y) / 0.92; o.c = 0; o.f = 0; if (r > 1) return;
    const z = Math.sqrt(1 - r * r), th = 0.8 + 0.3 * Math.sin(t * 0.5), ph = t * 1.3, tip = [Math.sin(th) * Math.cos(ph) * 0.8, Math.cos(th) * 0.8 - Math.sin(th) * Math.sin(ph) * 0.18];
    const l = tip[0] * tip[0] + tip[1] * tip[1], s = clamp((x * tip[0] + y * tip[1]) / l), d = Math.hypot(x - tip[0] * s, y - tip[1] * s);
    if (d < 0.05 || Math.hypot(x - tip[0], y - tip[1]) < 0.13) { o.f = 1; o.c = 1; return; }
    const shade = clamp(0.16 + 0.75 * (-x * 0.45 + y * 0.55 + z * 0.35)); const eq = Math.abs(y / 0.92 + Math.sqrt(Math.max(0, 1 - (x / 0.92) ** 2)) * 0.24);
    o.f = r > 0.93 ? 0.95 : eq < 0.05 ? 0.95 : shade * 0.62;
  }
  function pair(x, y, t, o) { // two that always agree
    const beat = Math.floor(t / 2.2), side = hash(beat * 7.7) > 0.5 ? 1 : 0, p = t / 2.2 - beat; o.c = 0; o.f = 0;
    for (const cx of [-0.5, 0.5]) {
      const dx = x - cx, dy = y, r = Math.hypot(dx, dy) / 0.47; if (r > 1) continue;
      if (r > 0.87) { o.f = 0.95; return; } o.a = -1;
      if (p < 0.42) { o.f = 0.5 + 0.5 * Math.sin(t * 9 + dx * 9 + dy * 5); return; } // undecided
      const up = side ? 1 : -1; o.c = 1; const ax = Math.abs(dx), yy = dy * up; // an arrow, up or down
      o.f = (yy > -0.24 && yy < 0.06 && ax < 0.065) || (yy >= 0.02 && yy < 0.26 && ax < 0.24 - (yy - 0.02)) ? 1 : 0; if (!o.f) o.a = DARK; return;
    }
    if (Math.abs(y + 0.03 * Math.sin(x * 14 - t * 4)) < 0.03 && Math.abs(x) < 0.08) o.f = 0.9;
  }
  return { cat, awake, asleep, eye, eyeAt, wave, bloch, pair, clamp, smooth, hash };
})();
