'use strict';

// The lab's Bloch sphere, drawn with plain lines on a 2D canvas. Gates rotate the state
// vector the way they act physically: X is a half-turn about the x axis and
// H is a half-turn about the axis halfway between x and z.

(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const AXES = { X: [1, 0, 0], H: [Math.SQRT1_2, 0, Math.SQRT1_2] };
  const ZERO = [0, 0, 1];

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  function rotate(v, axis, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = dot(axis, v) * (1 - c);
    const x = cross(axis, v);
    return [0, 1, 2].map((i) => v[i] * c + x[i] * s + axis[i] * k);
  }

  function blochFromGates(gates) {
    let v = ZERO;
    for (const gate of gates) v = rotate(v, AXES[gate], Math.PI);
    return v.map((x) => (Math.abs(x) < 1e-9 ? 0 : x));
  }

  // Bloch (x, y, z) to world space: world y is up (the |0> pole), world z faces the viewer.
  const toWorld = (b) => [b[1], b[2], b[0]];

  class QubitSphere {
    constructor(canvas, { initial = ZERO, yaw = -0.75, size = 0.36 } = {}) {
      this.size = size;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.rings = [
        Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * Math.PI * 2; return [Math.sin(t), 0, Math.cos(t)]; }),
        Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * Math.PI * 2; return [Math.sin(t), Math.cos(t), 0]; }),
      ];
      this.vector = initial.slice();
      this.logical = initial.slice();
      this.queue = [];
      this.op = null;
      this.yaw = yaw;
      this.pitch = 0.32;
      this.spin = 0;
      this.visible = true;
      this.dragging = false;
      this.last = performance.now();
      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      this.bindPointer();
      new ResizeObserver(this.resize).observe(canvas);
      new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        if (this.visible) this.request();
      }).observe(canvas);
      document.addEventListener('visibilitychange', () => this.request());
      this.resize();
    }

    get busy() { return Boolean(this.op || this.queue.length); }

    request() {
      if (this.raf || !this.visible || document.hidden) return;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }

    resize() {
      const { width, height } = this.canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      this.width = width;
      this.height = height;
      this.canvas.width = Math.round(width * scale);
      this.canvas.height = Math.round(height * scale);
      this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
      this.draw();
      this.request();
    }

    bindPointer() {
      let lastX = 0;
      let lastY = 0;
      this.canvas.addEventListener('pointerdown', (event) => {
        this.dragging = true;
        lastX = event.clientX;
        lastY = event.clientY;
        this.canvas.setPointerCapture(event.pointerId);
        this.canvas.classList.add('is-dragging');
      });
      this.canvas.addEventListener('pointermove', (event) => {
        if (!this.dragging) return;
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        this.yaw += dx * 0.008;
        this.spin = dx * 0.008;
        this.pitch = clamp(this.pitch + dy * 0.006, -1.1, 1.1);
        this.request();
      });
      const end = () => { this.dragging = false; this.canvas.classList.remove('is-dragging'); };
      this.canvas.addEventListener('pointerup', end);
      this.canvas.addEventListener('pointercancel', end);
    }

    // Queue a rotation of the state vector, keeping `logical` as the end state.
    push(axis, angle, duration, after) {
      if (angle < 1e-6) return;
      this.logical = rotate(this.logical, axis, angle);
      this.queue.push({ axis, angle, duration: reduceMotion.matches || !this.visible ? 0 : duration, after });
      this.request();
    }

    applyGate(gate) { this.push(AXES[gate], Math.PI, 900); }

    moveTo(target, duration = 650, after) {
      const from = this.logical;
      const angle = Math.acos(clamp(dot(from, target), -1, 1));
      let axis = cross(from, target);
      if (Math.hypot(...axis) < 1e-6) axis = Math.abs(from[0]) < 0.9 ? cross(from, [1, 0, 0]) : cross(from, [0, 1, 0]);
      this.push(norm(axis), angle, duration, after);
    }

    setGates(gates, previous) {
      const target = blochFromGates(gates);
      const isAppend = previous && gates.length === previous.length + 1 && previous.every((g, i) => g === gates[i]);
      if (isAppend) this.applyGate(gates[gates.length - 1]);
      else this.moveTo(target, 600);
    }

    frame(now) {
      this.raf = 0;
      const dt = Math.min((now - this.last) / 1000, 0.05);
      this.last = now;
      let active = false;

      if (!this.op && this.queue.length) {
        // When clicks pile up, play the backlog faster so the sphere keeps up.
        const next = this.queue.shift();
        this.op = { ...next, duration: next.duration / (1 + this.queue.length * 0.9), start: this.vector.slice(), t: 0 };
      }
      if (this.op) {
        const op = this.op;
        op.t = op.duration ? Math.min(1, op.t + (dt * 1000) / op.duration) : 1;
        this.vector = rotate(op.start, op.axis, op.angle * ease(op.t));
        if (op.t >= 1) {
          this.vector = norm(this.vector);
          this.op = null;
          if (op.after) op.after();
        }
        active = true;
      }

      if (!this.dragging) {
        if (Math.abs(this.spin) > 0.0005) { this.yaw += this.spin; this.spin *= 0.94; active = true; }
      }

      this.draw();
      if (active || this.dragging || this.busy) this.request();
    }

    view(w) {
      const cy = Math.cos(this.yaw);
      const sy = Math.sin(this.yaw);
      const x = w[0] * cy + w[2] * sy;
      const z1 = -w[0] * sy + w[2] * cy;
      const cp = Math.cos(this.pitch);
      const sp = Math.sin(this.pitch);
      return [x, w[1] * cp - z1 * sp, w[1] * sp + z1 * cp];
    }

    project(v) {
      const p = 1 + v[2] * 0.09;
      return [this.cx + v[0] * this.r * p, this.cy - v[1] * this.r * p];
    }

    draw() {
      const { ctx, width, height } = this;
      if (!width || !height) return;
      this.cx = width / 2;
      this.cy = height / 2;
      this.r = Math.min(width, height) * this.size;
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      ctx.strokeStyle = '#f2f2f0';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, this.r, 0, Math.PI * 2);
      ctx.stroke();

      // Equator and one meridian: solid in front, faint behind.
      for (const ring of this.rings) {
        for (let i = 0; i < ring.length; i++) {
          const from = this.view(ring[i]);
          const to = this.view(ring[(i + 1) % ring.length]);
          ctx.strokeStyle = from[2] + to[2] > 0 ? 'rgba(242, 242, 240, .5)' : 'rgba(242, 242, 240, .14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(...this.project(from));
          ctx.lineTo(...this.project(to));
          ctx.stroke();
        }
      }

      const top = this.project(this.view([0, 1, 0]));
      const bottom = this.project(this.view([0, -1, 0]));
      ctx.strokeStyle = 'rgba(242, 242, 240, .2)';
      ctx.beginPath();
      ctx.moveTo(...top);
      ctx.lineTo(...bottom);
      ctx.stroke();
      ctx.font = '16px "Helvetica Neue", Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f2f2f0';
      ctx.fillText('|0⟩', this.cx, this.cy - this.r - 16);
      ctx.fillText('|1⟩', this.cx, this.cy + this.r + 16);

      const tip = this.project(this.view(toWorld(this.vector)));
      ctx.strokeStyle = ctx.fillStyle = '#ff5a47';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(this.cx, this.cy);
      ctx.lineTo(...tip);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...tip, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const labCanvas = document.querySelector('#lab-sphere');
  if (!labCanvas) return;
  const labSphere = new QubitSphere(labCanvas);
  let previous = [];
  document.addEventListener('circuit:change', (event) => {
    const { gates } = event.detail;
    labSphere.setGates(gates, previous);
    previous = gates.slice();
  });
})();
