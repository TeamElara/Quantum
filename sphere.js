'use strict';

// A live Bloch sphere drawn from dots on a 2D canvas. Gates rotate the state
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

  function fibonacciSphere(count) {
    const golden = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(golden * i) * r, y, Math.sin(golden * i) * r];
    });
  }

  // Bloch (x, y, z) to world space: world y is up (the |0> pole), world z faces the viewer.
  const toWorld = (b) => [b[1], b[2], b[0]];

  class QubitSphere {
    constructor(canvas, { dots = 820, autoRotate = true, initial = ZERO, yaw = -0.75, size = 0.36 } = {}) {
      this.size = size;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.points = fibonacciSphere(dots);
      this.rings = [
        Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * Math.PI * 2; return [Math.sin(t), 0, Math.cos(t)]; }),
        Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * Math.PI * 2; return [Math.sin(t), Math.cos(t), 0]; }),
      ];
      this.vector = initial.slice();
      this.logical = initial.slice();
      this.queue = [];
      this.op = null;
      this.trail = [];
      this.flash = 0;
      this.flashPole = 1;
      this.yaw = yaw;
      this.pitch = 0.32;
      this.spin = 0;
      this.autoRotate = autoRotate;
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
      this.queue.push({ axis, angle, duration: reduceMotion.matches ? 0 : duration, after });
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

    probabilityOfZero() { return clamp((1 + this.logical[2]) / 2, 0, 1); }

    measure() {
      const outcome = Math.random() < this.probabilityOfZero() ? 0 : 1;
      this.moveTo(outcome ? [0, 0, -1] : ZERO, 380, () => {
        this.flash = 1;
        this.flashPole = outcome ? -1 : 1;
      });
      return outcome;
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
        if (this.autoRotate && !reduceMotion.matches) { this.yaw += dt * 0.22; active = true; }
      }
      if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 1.1); active = true; }
      if (this.trail.length) active = true;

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

      const pole = this.view([0, this.flashPole, 0]);
      const wave = (1 - this.flash) * Math.PI;

      for (const point of this.points) {
        const v = this.view(point);
        const depth = (v[2] + 1) / 2;
        let light = 0.06 + depth ** 2 * 0.62;
        if (this.flash > 0) {
          const angle = Math.acos(clamp(dot(v, pole), -1, 1));
          light += this.flash * Math.exp(-(((angle - wave) / 0.28) ** 2)) * 0.9;
        }
        const [x, y] = this.project(v);
        const size = 0.7 + depth * 1.25;
        ctx.fillStyle = `rgba(237, 237, 237, ${Math.min(light, 1)})`;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }

      for (const ring of this.rings) {
        for (const point of ring) {
          const v = this.view(point);
          const [x, y] = this.project(v);
          ctx.fillStyle = `rgba(143, 124, 247, ${0.12 + ((v[2] + 1) / 2) * 0.55})`;
          ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
        }
      }

      const top = this.project(this.view([0, 1.22, 0]));
      const bottom = this.project(this.view([0, -1.22, 0]));
      ctx.strokeStyle = 'rgba(237, 237, 237, 0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.moveTo(...top);
      ctx.lineTo(...bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '500 13px ui-monospace, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#a3a3a8';
      const label = (text, [x, y], dy) => ctx.fillText(text, x, y + dy);
      label('|0⟩', top, -12);
      label('|1⟩', bottom, 12);

      const tipWorld = this.view(toWorld(this.vector));
      const tip = this.project(tipWorld);
      const center = [this.cx, this.cy];

      if (this.op) this.trail.push({ x: tip[0], y: tip[1], life: 1 });
      for (const crumb of this.trail) crumb.life -= 0.035;
      this.trail = this.trail.filter((crumb) => crumb.life > 0);
      for (const crumb of this.trail) {
        ctx.fillStyle = `rgba(233, 168, 62, ${crumb.life * 0.5})`;
        ctx.beginPath();
        ctx.arc(crumb.x, crumb.y, 2.2 * crumb.life + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      const gradient = ctx.createLinearGradient(...center, ...tip);
      gradient.addColorStop(0, 'rgba(233, 168, 62, 0.15)');
      gradient.addColorStop(1, '#e9a83e');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(...center);
      ctx.lineTo(...tip);
      ctx.stroke();

      ctx.fillStyle = '#ededed';
      ctx.beginPath();
      ctx.arc(...center, 2.5, 0, Math.PI * 2);
      ctx.fill();

      const tipSize = 5.5 + tipWorld[2] * 1.5;
      ctx.fillStyle = 'rgba(239, 107, 107, 0.22)';
      ctx.beginPath();
      ctx.arc(...tip, tipSize + 6 + this.flash * 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef6b6b';
      ctx.beginPath();
      ctx.arc(...tip, tipSize, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function describe(v) {
    const theta = Math.acos(clamp(v[2], -1, 1));
    const alpha = Math.cos(theta / 2);
    const beta = Math.sin(theta / 2);
    const negative = beta > 1e-3 && Math.cos(Math.atan2(v[1], v[0])) < 0;
    return { alpha, beta, negative, p0: alpha ** 2 };
  }

  function setUpHeroLab() {
    const canvas = document.querySelector('#hero-sphere');
    if (!canvas) return;
    const sphere = new QubitSphere(canvas);
    const $ = (selector) => document.querySelector(selector);
    const alpha = $('#hero-alpha');
    const beta = $('#hero-beta');
    const sign = $('#hero-sign');
    const p0 = $('#hero-p0');
    const p1 = $('#hero-p1');
    const p0Bar = $('#hero-p0-bar');
    const p1Bar = $('#hero-p1-bar');
    const shots = $('#hero-shots');
    const tally = $('#hero-tally');
    const live = $('#hero-live');
    const counts = [0, 0];

    function update(message) {
      const state = describe(sphere.logical);
      alpha.textContent = state.alpha.toFixed(2);
      beta.textContent = state.beta.toFixed(2);
      sign.textContent = state.negative ? '−' : '+';
      const zero = Math.round(state.p0 * 100);
      p0.textContent = `${zero}%`;
      p1.textContent = `${100 - zero}%`;
      p0Bar.style.setProperty('--p', zero / 100);
      p1Bar.style.setProperty('--p', (100 - zero) / 100);
      if (message) live.textContent = message;
    }

    for (const button of document.querySelectorAll('[data-gate]')) {
      button.addEventListener('click', () => {
        sphere.applyGate(button.dataset.gate);
        const zero = Math.round(sphere.probabilityOfZero() * 100);
        update(`Applied ${button.dataset.gate}. Chance of measuring 0 is ${zero}%.`);
      });
    }

    $('#hero-measure').addEventListener('click', () => {
      const outcome = sphere.measure();
      counts[outcome]++;
      const shot = document.createElement('li');
      shot.className = `shot shot-${outcome}`;
      shot.textContent = outcome;
      shots.prepend(shot);
      while (shots.children.length > 14) shots.lastElementChild.remove();
      tally.textContent = `${counts[0]} × 0 · ${counts[1]} × 1`;
      update(`Measured ${outcome}. The qubit is now in |${outcome}⟩.`);
    });

    $('#hero-reset').addEventListener('click', () => {
      sphere.moveTo(ZERO, 600);
      counts[0] = counts[1] = 0;
      shots.replaceChildren();
      tally.textContent = 'No measurements yet';
      update('Reset to |0⟩.');
    });

    update();
  }

  function setUpCourseSpheres() {
    const art = document.querySelector('#qubit-art');
    if (art) new QubitSphere(art, { initial: [1, 0, 0], dots: 900 });

    const labCanvas = document.querySelector('#lab-sphere');
    if (!labCanvas) return;
    const labSphere = new QubitSphere(labCanvas, { dots: 560, autoRotate: true, yaw: -0.9, size: 0.3 });
    let previous = [];
    document.addEventListener('circuit:change', (event) => {
      const gates = event.detail.gates;
      labSphere.setGates(gates, previous);
      previous = gates.slice();
    });
  }

  setUpHeroLab();
  setUpCourseSpheres();
})();
