'use strict';

// Small 3D dot-matrix scenes for the week tiles and course covers, drawn in
// the same style as the live qubit. Each <canvas data-art="..."> gets one scene.

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const COLORS = {
    ink: [237, 237, 237],
    dim: [163, 163, 168],
    coral: [239, 107, 107],
    amber: [233, 168, 62],
    violet: [143, 124, 247],
  };

  const add = (a, b) => a.map((x, i) => x + b[i]);
  const scale = (a, k) => a.map((x) => x * k);
  const normalize = (v) => scale(v, 1 / Math.hypot(...v));

  function sphere(count, radius, center = [0, 0, 0], color = 'ink', size = 1.3) {
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      return { p: add(center, scale([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r], radius)), color, size };
    });
  }

  function ring(count, radius, center = [0, 0, 0], color = 'violet', plane = 'xz', size = 1.6) {
    return Array.from({ length: count }, (_, i) => {
      const t = (i / count) * Math.PI * 2;
      const [a, b] = [Math.cos(t) * radius, Math.sin(t) * radius];
      const p = plane === 'xz' ? [a, 0, b] : plane === 'xy' ? [a, b, 0] : [0, a, b];
      return { p: add(center, p), color, size };
    });
  }

  function line(from, to, count, color = 'ink', size = 1.5) {
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      return { p: from.map((x, k) => x + (to[k] - x) * t), color, size };
    });
  }

  function cube(center, half, color, perEdge = 7, size = 2) {
    const points = [];
    const corners = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
    for (let i = 0; i < corners.length; i++) {
      for (let j = i + 1; j < corners.length; j++) {
        const diff = corners[i].filter((v, k) => v !== corners[j][k]).length;
        if (diff !== 1) continue;
        points.push(...line(add(center, scale(corners[i], half)), add(center, scale(corners[j], half)), perEdge, color, size));
      }
    }
    return points;
  }

  function column(x, z, height, color, step = 0.085) {
    const points = [];
    for (let y = 0; y <= height; y += step) {
      for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) {
        points.push({ p: [x + dx * 0.07, y - 0.9, z + dz * 0.07], color, size: 1.7 });
      }
    }
    return points;
  }

  // H rotates the state a half-turn about the axis between x and z (world: between z and y).
  function hArc(count) {
    const axis = normalize([0, 1, 1]);
    const start = [0, 1, 0];
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / (count - 1)) * Math.PI;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const d = axis[0] * start[0] + axis[1] * start[1] + axis[2] * start[2];
      const cross = [axis[1] * start[2] - axis[2] * start[1], axis[2] * start[0] - axis[0] * start[2], axis[0] * start[1] - axis[1] * start[0]];
      const p = start.map((v, k) => v * c + cross[k] * s + axis[k] * d * (1 - c));
      return { p, color: 'amber', size: 2.2 };
    });
  }

  const SCENES = {
    qubit: () => ({
      spin: true,
      extent: [1.1, 1.15],
      points: [
        ...sphere(560, 1),
        ...ring(110, 1),
        ...line([0, 0, 0], normalize([0.55, 0.62, 0.56]), 16, 'amber', 2),
        { p: normalize([0.55, 0.62, 0.56]), color: 'coral', size: 9 },
      ],
    }),
    gates: () => ({
      spin: true,
      extent: [1.3, 1.3],
      points: [
        ...sphere(420, 1, [0, 0, 0], 'dim', 1.1),
        ...line(scale(normalize([0, 1, 1]), -1.3), scale(normalize([0, 1, 1]), 1.3), 34, 'violet', 1.7),
        ...hArc(46),
        ...line([0, 0, 0], [0, 0, 1], 14, 'amber', 2),
        { p: [0, 1, 0], color: 'ink', size: 6 },
        { p: [0, 0, 1], color: 'coral', size: 9 },
      ],
    }),
    pair: () => {
      const link = Array.from({ length: 44 }, (_, i) => {
        const t = i / 43;
        return { p: [-0.86 + t * 1.72, Math.sin(t * Math.PI * 3) * 0.16, 0], color: 'coral', size: 2 };
      });
      return {
        sway: 0.7,
        extent: [1.6, 0.85],
        points: [
          ...sphere(300, 0.62, [-0.86, 0, 0], 'ink', 1.2),
          ...sphere(300, 0.62, [0.86, 0, 0], 'ink', 1.2),
          ...ring(70, 0.62, [-0.86, 0, 0], 'violet', 'xz', 1.4),
          ...ring(70, 0.62, [0.86, 0, 0], 'violet', 'xz', 1.4),
          ...line([-0.86, 0, 0], [-0.86, 0.62, 0], 9, 'amber', 2),
          ...line([0.86, 0, 0], [0.86, -0.62, 0], 9, 'amber', 2),
          { p: [-0.86, 0.62, 0], color: 'coral', size: 7 },
          { p: [0.86, -0.62, 0], color: 'coral', size: 7 },
          ...link,
        ],
      };
    },
    circuit: () => ({
      sway: 0.6,
      extent: [1.8, 1.05],
      pitch: 0.42,
      points: [
        ...line([-1.5, 0.6, 0], [1.5, 0.6, 0], 52, 'dim', 1.5),
        ...line([-1.5, -0.6, 0], [1.5, -0.6, 0], 52, 'dim', 1.5),
        ...cube([-0.85, 0.6, 0], 0.24, 'amber'),
        ...cube([-0.85, -0.6, 0], 0.24, 'violet'),
        { p: [0.2, 0.6, 0], color: 'coral', size: 8 },
        ...line([0.2, 0.6, 0], [0.2, -0.6, 0], 16, 'coral', 2),
        ...ring(40, 0.2, [0.2, -0.6, 0], 'coral', 'xy', 2),
        ...cube([1.1, 0.6, 0], 0.2, 'ink', 6, 1.6),
        ...cube([1.1, -0.6, 0], 0.2, 'ink', 6, 1.6),
      ],
    }),
    algorithms: () => {
      const heights = [0.35, 0.5, 0.4, 1.7, 0.45, 0.32, 0.28];
      const floor = [];
      for (let x = -1.35; x <= 1.36; x += 0.15) for (let z = -0.6; z <= 0.61; z += 0.15) floor.push({ p: [x, -0.92, z], color: 'dim', size: 1 });
      return {
        sway: 0.55,
        extent: [1.55, 1.05],
        pitch: 0.38,
        points: [...floor, ...heights.flatMap((h, i) => column(-1.2 + i * 0.4, 0, h, i === 3 ? 'coral' : 'violet'))],
      };
    },
  };

  class DotArt {
    constructor(canvas) {
      const scene = SCENES[canvas.dataset.art]();
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.points = scene.points;
      this.spin = scene.spin;
      this.sway = scene.sway || 0;
      this.extent = scene.extent;
      this.pitch = scene.pitch ?? 0.3;
      this.base = canvas.dataset.yaw ? Number(canvas.dataset.yaw) : -0.6;
      this.time = Math.random() * 10;
      this.visible = false;
      this.frame = this.frame.bind(this);
      new ResizeObserver(() => this.resize()).observe(canvas);
      new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        if (this.visible) this.request();
      }, { rootMargin: '80px' }).observe(canvas);
      document.addEventListener('visibilitychange', () => this.request());
    }

    request() {
      if (this.raf || !this.visible || document.hidden) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }

    resize() {
      const { width, height } = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = width;
      this.height = height;
      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    frame(now) {
      this.raf = 0;
      this.time += Math.min((now - this.last) / 1000, 0.05);
      this.last = now;
      this.draw();
      if (!reduceMotion.matches) this.request();
    }

    draw() {
      const { ctx, width, height } = this;
      if (!width || !height) return;
      const yaw = this.base + (reduceMotion.matches ? 0 : this.spin ? this.time * 0.3 : Math.sin(this.time * 0.45) * this.sway);
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(this.pitch);
      const sp = Math.sin(this.pitch);
      const radius = Math.min(width / 2 / this.extent[0], height / 2 / this.extent[1]) * 0.84;
      ctx.clearRect(0, 0, width, height);

      const projected = this.points.map(({ p, color, size }) => {
        const x = p[0] * cy + p[2] * sy;
        const z1 = -p[0] * sy + p[2] * cy;
        const y = p[1] * cp - z1 * sp;
        const z = p[1] * sp + z1 * cp;
        const persp = 1 + z * 0.1;
        return { x: width / 2 + x * radius * persp, y: height / 2 - y * radius * persp, z, color, size };
      });
      projected.sort((a, b) => a.z - b.z);

      for (const point of projected) {
        const depth = Math.min(1, Math.max(0, (point.z + 1.3) / 2.6));
        const [r, g, b] = COLORS[point.color];
        const accent = point.color !== 'ink' && point.color !== 'dim';
        const alpha = (accent ? 0.35 : 0.06) + depth ** 1.6 * (accent ? 0.65 : 0.62);
        const size = point.size * (0.7 + depth * 0.6);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        if (size > 4) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(point.x - size / 2, point.y - size / 2, size, size);
        }
      }
    }
  }

  for (const canvas of document.querySelectorAll('canvas[data-art]')) new DotArt(canvas);
})();
