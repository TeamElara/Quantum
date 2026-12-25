'use strict';

// A wall of small enamel discs, each on its own axle. One side is chalk, the other
// is the colour of the wall. A disc's lean stands for a qubit's state: flat on its
// chalk side is certain, edge-on is fifty-fifty. Looking makes it fall one way, with
// the chance quantum mechanics gives. Everything is drawn in WebGL 2, no libraries.
const Wall = (() => {
  // If this GPU cannot run the shaders, the page falls back to its still version
  try { return start(); } catch (error) { console.info(error.message); return null; }

  function start() {
  const canvas = document.querySelector('#wall');
  if (!canvas || !document.documentElement.classList.contains('live')) return null;
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  #define PI 3.14159265359
  uniform sampler2D uData; uniform ivec2 uGrid; uniform vec3 uCam, uR, uU, uF; uniform vec2 uTan, uShift; uniform float uTime, uCell;
  uniform vec3 uSheet, uBack, uHole, uPaint[4]; uniform vec2 uGlow;
  const vec3 L = vec3(-.36, .62, .70);
  const float RAD = .435;
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  vec4 project(vec3 p){ vec3 v = p - uCam; float z = dot(v, uF); const float n = .5, f = 900.;
    return vec4(dot(v, uR)/uTan.x + uShift.x*z, dot(v, uU)/uTan.y + uShift.y*z, (f+n)/(f-n)*z - 2.*f*n/(f-n), z); }
  // Light falls off across the wall like a lamp near the top left
  float lamp(vec2 p){ vec2 q = (p - uGlow) / vec2(float(uGrid.x), float(uGrid.x) * .8); return mix(.6, 1.1, exp(-dot(q, q) * 2.1)); }
  `;
  const DISC_V = `${HEAD}
  layout(location=0) in vec3 a; layout(location=1) in vec3 b; out vec3 nor, pos; flat out float paint, seed; out vec2 face;
  void main(){
    ivec2 c = ivec2(gl_InstanceID % uGrid.x, gl_InstanceID / uGrid.x);
    vec4 d = texelFetch(uData, c, 0); float s = d.y, ca = cos(d.x), sa = sin(d.x);
    vec3 p = a * vec3(RAD, RAD, 1.) * s;
    mat3 m = mat3(1.,0.,0., 0.,ca,-sa, 0.,sa,ca); // front turns to face down first
    p = m * p; nor = m * b; face = a.xy;
    p.xy += vec2(float(c.x) - float(uGrid.x-1)*.5, float(uGrid.y-1)*.5 - float(c.y));
    p.z += .02 - (1. - s) * .6;
    pos = p; paint = d.z; seed = h21(vec2(c)); 
    // which side is this? the mesh marks the chalk side with b.z > 0
    if (b.z < -.5) paint = -1.; else if (b.z < .5) paint = -2.;
    gl_Position = s < .02 ? vec4(2., 2., 2., 1.) : project(p);
  }`;
  const DISC_F = `${HEAD}
  in vec3 nor, pos; flat in float paint, seed; in vec2 face; out vec4 o;
  void main(){
    vec3 n = normalize(nor), V = normalize(uCam - pos);
    vec3 c = uBack;
    if (paint > -.5) { int i = int(paint); c = mix(uPaint[i], uPaint[min(i+1, 3)], fract(paint)); }
    else if (paint < -1.5) c = uSheet * 1.6;
    float r = length(face);
    if (paint > -1.5) { n = normalize(n + (vec3(h21(vec2(seed, 1.)), h21(vec2(seed, 2.)), .5) - .5) * .09); if (uCell > 20.) n = normalize(n + .5 * smoothstep(.86, 1., r) * vec3(face, 0.)); }
    float d = max(dot(n, L), 0.), up = n.y * .5 + .5;
    vec3 li = vec3(1.06, 1.02, .94) * d * 1.02 + vec3(.40, .46, .45) * (.55 + .5 * up);
    li *= mix(.5, 1., smoothstep(-.42, .12, pos.z));
    vec3 h = normalize(L + V); float sp = pow(max(dot(n, h), 0.), 60.) * .35 + pow(max(dot(n, h), 0.), 9.) * .05;
    vec3 R = reflect(-V, n); float win = smoothstep(.05, .0, abs(R.x + .30) - .17) * smoothstep(.05, .0, abs(R.y - .62) - .20) * (1. - smoothstep(.02, .0, abs(R.x + .30) - .01));
    c = c * li + sp + win * .10 * smoothstep(20., 50., uCell);
    if (uCell > 20. && paint > -1.5) { float pin = smoothstep(.10, .085, abs(face.y)) * smoothstep(.80, .84, abs(face.x)); c = mix(c, uSheet * .75, pin * .8); c *= .97 + .05 * noise(face * 40. + seed * 90.); }
    c *= lamp(pos.xy);
    o = vec4(pow(max(c, 0.), vec3(1./2.2)), 1.);
  }`;
  const SHEET_V = `${HEAD} layout(location=0) in vec2 a; out vec2 w; uniform float uDepth;
  void main(){ w = a * vec2(uGrid) * 2.5; gl_Position = project(vec3(w, uDepth)); }`;
  const SHEET_F = `${HEAD} in vec2 w; out vec4 o; uniform float uDepth;
  vec4 at(ivec2 c){ if (c.x < 0 || c.y < 0 || c.x >= uGrid.x || c.y >= uGrid.y) return vec4(0.); return texelFetch(uData, c, 0); }
  // Shadow of a leaning disc on a plane at depth z: a sheared ellipse
  float shadowOf(vec2 p, vec4 d, float z, float soft){
    if (d.y < .02) return 0.; float ca = cos(d.x), sa = -sin(d.x); vec2 k = L.xy / L.z;
    vec2 off = -k * (.02 - z); p -= off; float m = ca - k.y * sa; m = abs(m) < .12 ? .12 * (m < 0. ? -1. : 1.) : m;
    float y = p.y / m; float x = p.x + k.x * y * sa; return smoothstep(RAD*d.y + soft, RAD*d.y - soft, length(vec2(x, y))); }
  void main(){
    vec2 g = vec2(w.x + float(uGrid.x-1)*.5, float(uGrid.y-1)*.5 - w.y);
    vec2 cell = floor(g + .5), f = vec2(g.x - cell.x, cell.y - g.y); ivec2 c = ivec2(cell);
    float px = max(length(dFdx(w)), length(dFdy(w)));
    vec4 d = at(c); float hole = d.y * .468, r = length(f), aa = max(px * .75, .012);
    float open = smoothstep(hole + aa, hole - aa, r) * step(.02, d.y);
    float sh = 0.;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 e = at(c + ivec2(i, j)); sh = max(sh, shadowOf(f - vec2(float(i), -float(j)), e, 0., .06 + px)); }
    vec3 n = vec3(0., 0., 1.);
    float bevel = smoothstep(.055, 0., abs(r - hole - .025)) * step(.02, d.y);
    n = normalize(n + bevel * vec3(f / max(r, .01), 0.) * .8 + .012 * vec3(noise(w * 9.) - .5, noise(w * 9. + 7.) - .5, 0.));
    float li = max(dot(n, L), 0.) * 1.02 + .46;
    vec3 col = uSheet * li * (1. - .46 * sh);
    // inside the hole
    float in_ = shadowOf(f, d, -.42, .14); float rim = smoothstep(hole, hole - .2, length(f + vec2(-.06, .1)));
    vec3 inside = uHole * (.55 + .5 * rim) * (1. - .5 * in_);
    col = mix(col, inside, open) * lamp(w);
    o = vec4(pow(max(col, 0.), vec3(1./2.2)), 1.);
  }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i).name.replace('[0]', ''); at[u] = gl.getUniformLocation(p, u); }
    return { p, at };
  }
  const disc = program(DISC_V, DISC_F), sheet = program(SHEET_V, SHEET_F);

  // One disc: two faces and a rim. Built twice, a light one for the full wall and a round one for close-ups.
  function build(seg) {
    const v = [], idx = [], T = 0.045;
    for (const side of [1, -1]) { const base = v.length / 6; v.push(0, 0, side * T, 0, 0, side); for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * Math.PI; v.push(Math.cos(a), Math.sin(a), side * T, 0, 0, side); if (i) idx.push(base, base + i, base + i + 1); } }
    const b = v.length / 6; for (let i = 0; i <= seg; i++) { const a = i / seg * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); v.push(x, y, T, x, y, 0, x, y, -T, x, y, 0); if (i) { const k = b + (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { vao, n: idx.length };
  }
  const meshes = [build(20), build(72)];
  const plane = gl.createVertexArray(); gl.bindVertexArray(plane); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();

  const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  const look = { sheet: '#13714e', back: '#187e59', hole: '#073b29', paint: ['#f6f7e4', '#ffc928', '#ff7a1f', '#ff7a1f'] };

  /* ---------- State of every disc ---------- */
  const PAD = 2;  // extra discs beyond each edge, for when the camera moves
  const g = { cols: 0, rows: 0, n: 0, cell: 13 };
  let data, angle, speed, size, r, lag, stiff;
  function lay(cols, rows, cell) {
    cols += PAD * 2; rows += PAD * 2;
    Object.assign(g, { cols, rows, n: cols * rows, cell });
    data = new Float32Array(g.n * 4); angle = new Float32Array(g.n); speed = new Float32Array(g.n); size = new Float32Array(g.n).fill(1); r = new Float32Array(g.n); lag = new Float32Array(g.n); stiff = new Float32Array(g.n);
    for (let i = 0; i < g.n; i++) { angle[i] = Math.PI * (2 + Math.random()); speed[i] = 9 + Math.random() * 10; r[i] = Math.random(); stiff[i] = 0.75 + Math.random() * 0.5; }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, cols, rows, 0, gl.RGBA, gl.FLOAT, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    api.r = r; api.lag = lag; api.angle = angle; api.speed = speed; api.size = size;
  }
  // want(i, x, y, out) says how each disc should stand: out.f is the share of chalk
  // showing (1 = chalk, 0 = wall colour), out.s its size, out.c its paint.
  const out = { f: 0, s: 1, c: 0, a: -1 };
  function step(dt, time, want) {
    const { cols, rows } = g, hx = (cols - 1) / 2, hy = (rows - 1) / 2; let i = 0;
    const sub = dt > 0.02 ? 2 : 1, h = dt / sub, grow = 1 - Math.exp(-dt * 11);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
      out.f = 0; out.s = 1; out.c = data[i * 4 + 2]; out.a = -1;
      want(i, x - hx, hy - y, out, x - PAD, y - PAD);
      let a = angle[i], v = speed[i];
      if (lag[i] > time) { // not looked at yet: keeps turning
        v += (13 * stiff[i] - v) * (1 - Math.exp(-dt * 3)); a += v * dt; if (a > 9.42477796) a -= 6.28318531;
      } else {
        const t = out.a >= 0 ? out.a : out.f <= 0.02 ? Math.PI : Math.acos(Math.min(1, out.f));
        // fall towards the nearest turn that shows the wanted side
        if (a > t + 4.2) a -= 6.28318531;
        const k = 210 * stiff[i];
        for (let q = 0; q < sub; q++) { v += ((t - a) * k - v * 17) * h; a += v * h; }
      }
      angle[i] = a; speed[i] = v; size[i] += (out.s - size[i]) * grow;
      const j = i * 4; data[j] = a; data[j + 1] = size[i] < 0.03 ? 0 : size[i];
      const c = Math.abs(Math.cos(a)); if (data[j + 2] !== out.c && (Math.cos(a) < 0.15 || c < 0.3)) data[j + 2] = out.c; else if (data[j + 2] !== out.c) data[j + 2] += (out.c - data[j + 2]) * Math.min(1, dt * 6);
    }
  }

  /* ---------- Camera ---------- */
  const cam = { p: [0, 0, 100], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], tan: [1, 1], shift: [0, 0] };
  const FOV = 24;
  // Looks at (x, y) on the wall. `tall` is how many discs fit in the height of the view.
  function aim({ x = 0, y = 0, tall = g.rows - PAD * 2, yaw = 0, pitch = 0, shift = [0, 0] }) {
    const t = Math.tan(FOV * Math.PI / 360), d = tall / 2 / t, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    cam.f = [-sy * cp, -sp, -cy * cp]; cam.r = [cy, 0, -sy]; cam.u = [-sy * sp, cp, -cy * sp];
    cam.p = [x - cam.f[0] * d, y - cam.f[1] * d, -cam.f[2] * d]; cam.tan = [t * api.aspect, t]; cam.shift = shift; cam.tall = tall;
  }
  function ground(sx, sy) {
    const nx = sx * 2 - 1 - cam.shift[0], ny = 1 - sy * 2 - cam.shift[1];
    const d = cam.f.map((v, i) => v + cam.r[i] * nx * cam.tan[0] + cam.u[i] * ny * cam.tan[1]); const t = -cam.p[2] / d[2]; return [cam.p[0] + d[0] * t, cam.p[1] + d[1] * t];
  }

  let quality = 1;
  function resize() {
    const b = canvas.getBoundingClientRect(); if (!b.width) return; const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
    const w = Math.round(b.width * dpr), h = Math.round(b.height * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    api.aspect = b.width / b.height; api.width = b.width; api.height = b.height;
  }
  let sumMs = 0, countMs = 0;
  // Half a second of frames decides, so one hitch never costs sharpness
  function judge(ms) {
    if (ms > 120) return; sumMs += ms; if (++countMs < 40) return;
    const mean = sumMs / countMs; sumMs = countMs = 0;
    if (mean > 21 && quality > 0.5) { quality *= 0.82; resize(); }
  }

  function draw(time) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.04, 0.2, 0.14, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, g.cols, g.rows, gl.RGBA, gl.FLOAT, data);
    const cell = api.height / cam.tall;
    for (const { p, at } of [sheet, disc]) {
      gl.useProgram(p); gl.uniform1i(at.uData, 0); gl.uniform2i(at.uGrid, g.cols, g.rows); gl.uniform1f(at.uTime, time); gl.uniform1f(at.uCell, cell);
      gl.uniform3fv(at.uCam, cam.p); gl.uniform3fv(at.uR, cam.r); gl.uniform3fv(at.uU, cam.u); gl.uniform3fv(at.uF, cam.f); gl.uniform2fv(at.uTan, cam.tan); gl.uniform2fv(at.uShift, cam.shift);
      gl.uniform3fv(at.uSheet, lin(look.sheet)); gl.uniform3fv(at.uBack, lin(look.back)); gl.uniform3fv(at.uHole, lin(look.hole)); gl.uniform3fv(at.uPaint, look.paint.flatMap(lin)); gl.uniform2f(at.uGlow, -g.cols * 0.22, g.rows * 0.42);
      if (p === sheet.p) { gl.uniform1f(at.uDepth, 0); gl.bindVertexArray(plane); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.clear(gl.DEPTH_BUFFER_BIT); }
      else { const m = meshes[cell > 26 ? 1 : 0]; gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, g.n); }
    }
  }
  const api = { canvas, g, PAD, look, aspect: 1.6, width: 1440, height: 900, lay, step, aim, ground, resize, judge, draw, cam };
  resize();
  return api;
  }
})();
