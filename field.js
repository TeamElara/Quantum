'use strict';

// Wave patterns drawn with one shared WebGL context and copied into every
// <canvas data-field="...">. Each is a real interference calculation:
//   slit    two slits, seen from above        states  two standing waves superposed
//   gates   two crossing plane waves          pair    two linked ring sources
//   array   a row of slits
(() => {
  const gl = document.createElement('canvas').getContext('webgl', { preserveDrawingBuffer: true });
  if (!gl) return; // CSS leaves a flat colour in place.

  const MODES = { slit: 0, states: 1, gates: 2, pair: 3, array: 4 };
  const PALETTES = {
    slit: ['#070102', '#e3170a', '#ffd9c2'],
    states: ['#1d3fd1', '#dfe7ff', '#dfe7ff'],
    gates: ['#f2bf2b', '#1b1503', '#1b1503'],
    pair: ['#0d5a41', '#d5f0a6', '#d5f0a6'],
    array: ['#f4b9cb', '#c0141d', '#c0141d'],
  };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

  const fragment = `
    precision highp float;
    uniform vec2 size; uniform float t; uniform float shift; uniform int mode;
    uniform vec3 a; uniform vec3 b; uniform vec3 c;
    const float PI = 3.14159265;
    float wave(vec2 p, vec2 s, float k) { float r = length(p - s); return cos(k * r - t * 2.2) / sqrt(r * 5.0 + .35); }
    float ink(float v) { return smoothstep(-.06, .06, v); }
    void main() {
      vec2 p = (gl_FragCoord.xy - .5 * size) / min(size.x, size.y);
      vec3 col = a;
      if (mode == 0) {
        vec2 e = .5 * size / min(size.x, size.y);
        // On tall screens the light travels down the page instead of across it.
        if (size.y > size.x) { p = vec2(-p.y, p.x); e = e.yx; }
        float wall = -e.x * .62;
        float gap = .15 + shift * .06;
        float x = p.x - wall;
        float k = 62.0;
        float v;
        if (x < 0.0) v = cos(k * x - t * 2.2) * .62;
        else v = wave(vec2(x, p.y), vec2(0.0, gap), k) + wave(vec2(x, p.y), vec2(0.0, -gap), k);
        float light = v * v * .95;
        float slit = smoothstep(.030, .024, abs(abs(p.y) - gap));
        float barrier = smoothstep(.011, .008, abs(x)) * (1.0 - slit);
        col = mix(a, b, smoothstep(0.0, .62, light));
        col = mix(col, c, smoothstep(.6, 1.7, light));
        col = mix(col, a, barrier);
      } else if (mode == 1) {
        vec2 q = p * .92 + .5;
        float s = t * .22;
        float u = sin(3.0 * PI * q.x) * sin(7.0 * PI * q.y);
        float w = sin(7.0 * PI * q.x) * sin(3.0 * PI * q.y);
        col = mix(a, b, ink(abs(cos(s) * u + sin(s) * w) - .3));
      } else if (mode == 2) {
        float r = .16 + .1 * sin(t * .16);
        vec2 d1 = vec2(cos(r), sin(r)); vec2 d2 = vec2(cos(r), -sin(r));
        float v = cos(dot(p, d1) * 58.0 - t * .5) + cos(dot(p, d2) * 58.0 - t * .5);
        col = mix(a, b, ink(v * .5 - .18));
      } else if (mode == 3) {
        float d = .2 + .05 * sin(t * .2);
        float v = cos(length(p - vec2(d, d * .6)) * 64.0 - t) + cos(length(p + vec2(d, d * .6)) * 64.0 - t);
        col = mix(a, b, ink(v * .5 - .12));
      } else {
        float v = 0.0;
        for (int i = 0; i < 6; i++) v += cos(length(p - vec2(-.5 + float(i) * .2, -.95)) * 50.0 - t);
        col = mix(a, b, ink(v / 6.0 - .16));
      }
      gl_FragColor = vec4(col, 1.0);
    }`;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(['size', 't', 'shift', 'mode', 'a', 'b', 'c'].map((n) => [n, gl.getUniformLocation(program, n)]));

  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fields = new Map();
  let shift = 0;
  let shiftTo = 0;
  let raf = 0;
  let clock = 6;
  let last = 0;

  function draw(field) {
    const { canvas, context, name, palette } = field;
    const { width, height } = canvas;
    if (!width || !height) return;
    if (gl.canvas.width < width) gl.canvas.width = width;
    if (gl.canvas.height < height) gl.canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(at.size, width, height);
    gl.uniform1f(at.t, clock);
    gl.uniform1f(at.shift, shift);
    gl.uniform1i(at.mode, MODES[name]);
    gl.uniform3fv(at.a, palette[0]);
    gl.uniform3fv(at.b, palette[1]);
    gl.uniform3fv(at.c, palette[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    context.drawImage(gl.canvas, 0, gl.canvas.height - height, width, height, 0, 0, width, height);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    shift += (shiftTo - shift) * (1 - Math.exp(-dt * 2.5));
    let any = false;
    for (const field of fields.values()) if (field.visible) { draw(field); any = true; }
    if (any) start();
  }
  function start() {
    if (raf || still.matches || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  const resized = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      if (!fields.has(target)) continue;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      target.width = Math.round(contentRect.width * scale);
      target.height = Math.round(contentRect.height * scale);
      draw(fields.get(target));
    }
  });
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) if (fields.has(target)) fields.get(target).visible = isIntersecting;
    start();
  }, { rootMargin: '60px' });

  function scan() {
    for (const canvas of fields.keys()) {
      if (canvas.isConnected) continue;
      resized.unobserve(canvas);
      seen.unobserve(canvas);
      fields.delete(canvas);
    }
    for (const canvas of document.querySelectorAll('canvas[data-field]')) {
      if (fields.has(canvas)) continue;
      const name = canvas.dataset.field;
      fields.set(canvas, { canvas, name, context: canvas.getContext('2d'), palette: PALETTES[name].map(rgb), visible: false });
      resized.observe(canvas);
      seen.observe(canvas);
    }
  }
  scan();
  document.addEventListener('viewchange', scan);
  document.addEventListener('visibilitychange', start);
  // Moving the pointer gently widens or narrows the two slits.
  window.addEventListener('pointermove', (event) => { shiftTo = (event.clientX / window.innerWidth) * 2 - 1; }, { passive: true });
})();
