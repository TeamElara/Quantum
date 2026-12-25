'use strict';

// Ink in water, held in the shapes an electron takes inside a hydrogen atom.
//
// Each shape is a real solution of the hydrogen atom, written out in ψ() below. The
// amount of ink at a point follows |ψ|², the chance of finding the electron there.
// The two colours are the two signs of ψ. The swirl is only for looks: it bends space
// a little before ψ is read. Light is absorbed on its way through, as in real ink, so
// the canvas can be laid over the page and tint the words behind it. No libraries.
const Ink = (() => {
  // If this GPU cannot run the shaders, the page falls back to its still version
  try { return start(); } catch (error) { console.info(error.message); return null; }

  function start() {
  const canvas = document.querySelector('#ink');
  if (!canvas || !document.documentElement.classList.contains('live')) return null;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const NOISE = 64, MAX = 3;

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D;
  `;
  const QUAD = `${HEAD} out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p*2.-1., 0., 1.); }`;

  // A repeating block of smooth noise, made once on the GPU
  const BLOCK = `${HEAD} in vec2 uv; out vec4 o; uniform float uZ;
  vec4 h(vec3 p, float n){ p = mod(p, n); vec4 q = fract(p.xyzx * vec4(.1031, .1030, .0973, .1099)); q += dot(q, q.wzxy + 33.33); return fract((q.xxyz + q.yzzw) * q.zywx); }
  vec4 n3(vec3 p, float n){ p *= n; vec3 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(mix(h(i,n), h(i+vec3(1,0,0),n), f.x), mix(h(i+vec3(0,1,0),n), h(i+vec3(1,1,0),n), f.x), f.y), mix(mix(h(i+vec3(0,0,1),n), h(i+vec3(1,0,1),n), f.x), mix(h(i+vec3(0,1,1),n), h(i+vec3(1,1,1),n), f.x), f.y), f.z); }
  void main(){ vec3 p = vec3(uv, uZ); o = n3(p, 5.) * .6 + n3(p + .37, 11.) * .27 + n3(p + .71, 23.) * .13; }`;

  const CLOUD = `${HEAD}
  in vec2 uv; layout(location=0) out vec4 o;
  uniform sampler3D uNoise; uniform vec2 uRes; uniform float uTime; uniform int uSteps, uCount;
  uniform vec4 uPlace[${MAX}];   // centre x, y and radius in CSS pixels, amount of ink
  uniform vec4 uShape[${MAX}];   // orbital a, orbital b, mix, swirl
  uniform vec4 uTurn[${MAX}];    // yaw, pitch, growth, seed
  uniform vec4 uStir; uniform vec3 uStirV; uniform vec3 uTakeA, uTakeB, uGlowA, uGlowB;

  // Hydrogen orbitals in Bohr radii, each divided by its own peak
  float psi(int k, vec3 p){
    float r = length(p);
    if (k == 0) return exp(-r);                                                  // 1s
    if (k == 1) return p.y * exp(-r * .5) / .7358;                               // 2p
    if (k == 2) return p.y * (6. - r) * exp(-r / 3.) / 4.09;                     // 3p
    if (k == 3) return (3.*p.y*p.y - r*r) * exp(-r / 3.) / 9.75;                 // 3d z²
    if (k == 4) return (p.x*p.x - p.y*p.y) * exp(-r / 3.) / 4.87;                // 3d x²−y²
    if (k == 5) return p.y * (p.x*p.x - p.z*p.z) * exp(-r * .25) / 33.2;         // 4f
    if (k == 6) return (5.*p.y*p.y*p.y - 3.*p.y*r*r) * exp(-r * .25) / 172.;     // 4f z³
    if (k == 7) return (3.*p.y*p.y - r*r) * (12. - r) * exp(-r * .25) / 99.6;    // 4d z²
    return p.y * (80. - 20.*r + r*r) * exp(-r * .25) / 53.;                      // 4p
  }
  const float SIZE[9] = float[9](4.2, 11.5, 21., 22.5, 21.5, 36., 37., 38., 36.);

  float wave(vec4 s, vec3 q){
    int A = int(s.x), B = int(s.y);
    if (s.z <= .001) return psi(A, q * SIZE[A]); if (s.z >= .999) return psi(B, q * SIZE[B]);
    float c = cos(s.z * 1.5708), k = sin(s.z * 1.5708); return c * psi(A, q * SIZE[A]) + k * psi(B, q * SIZE[B]);
  }
  // Returns the amount of ink, the sign of ψ, and in q the place it was read from
  vec2 ink(int i, inout vec3 q){
    vec4 s = uShape[i], t = uTurn[i];
    float a = s.w;
    vec3 n = q * .27 + vec3(0., -uTime * .012, t.w);
    vec3 d1 = texture(uNoise, n).xyz - .5;
    vec3 d2 = texture(uNoise, n * 2.3 + d1 * .55 + uTime * .006).xyz - .5;
    vec3 w = d1 * 1.5 + d2 * .85;
    q += w * a;
    vec3 e = q - uStir.xyz; q -= uStirV * exp(-dot(e, e) * 5.) * uStir.w;
    q /= t.z;
    float v = wave(s, q); if (abs(v) < .012) return vec2(0., v);
    float m = abs(v), amount = pow(m, 1.6);
    // folds: ink keeps sharp edges where it meets clear water
    float f = texture(uNoise, n * 3.3 + d2 * 1.5).w;
    f = f * .68 + .32 * texture(uNoise, n * 8.7 + d2 * 3.4 + d1).w;
    float edge = .06 + .85 * smoothstep(.34, .72, f) * .52;
    float fold = smoothstep(edge - .035, edge + .11, m);
    float g = 1. - abs(f * 2. - 1.), thread = smoothstep(.86, 1., g) * smoothstep(.03, .2, m);
    amount = amount * (.30 + .95 * fold) + fold * .17 * smoothstep(.02, .3, m) + thread * .10;
    amount = max(0., amount - .010);
    return vec2(amount, v);
  }
  mat3 turn(vec4 t){ float cy = cos(t.x), sy = sin(t.x), cx = cos(t.y), sx = sin(t.y); return mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy) * mat3(1.,0.,0., 0.,cx,sx, 0.,-sx,cx); }
  void main(){
    vec2 px = vec2(uv.x, 1. - uv.y) * uRes; vec3 T = vec3(1.), C = vec3(0.);
    float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    for (int i = 0; i < uCount; i++) {
      vec4 pl = uPlace[i]; if (pl.w <= .003) continue;
      vec2 c = vec2(px.x - pl.x, pl.y - px.y) / pl.z; float R = 1.32;
      if (dot(c, c) > R * R * 1.2) continue;
      const float D = 3.6; vec3 ro = vec3(0., 0., D), rd = normalize(vec3(c, -D));
      float b = dot(ro, rd), disc = b*b - D*D + R*R; if (disc < 0.) continue; disc = sqrt(disc);
      float t0 = -b - disc, len = 2. * disc, dt = len / float(uSteps), z = jit * dt;
      mat3 M = turn(uTurn[i]); vec3 o3 = ro * M, d3 = rd * M, L = normalize(vec3(-.5, .85, .35)) * M / uTurn[i].z;
      for (int k = 0; k < uSteps; k++) {
        if (z > len) break;
        vec3 p = o3 + d3 * (t0 + z);
        vec2 v = ink(i, p); if (v.x < .003) { z += dt * 1.5; continue; } z += dt;
        // light from above, dimmed by the ink it crossed on the way
        float up = pow(abs(wave(uShape[i], p + L * .12)), 1.6) + .8 * pow(abs(wave(uShape[i], p + L * .32)), 1.6);
        float near = v.x * dt * 7.4 * pl.w, lit = exp(-up * 2.4);
        bool plus = v.y > 0.; vec3 take = plus ? uTakeA : uTakeB, glow = plus ? uGlowA : uGlowB;
        vec3 ab = exp(-take * near); float veil = 1. - exp(-near * .95);
        C += T * veil * glow * (.16 + 1.02 * lit); T *= ab * mix(1., .84, veil);
        if (max(T.r, max(T.g, T.b)) < .02) break;
      }
    }
    o = vec4(T + C * (1. - T * .35), 1.);
  }`;

  // Lays the cloud over white, with a soft coloured shadow on the wall behind it
  const LAY = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uRes, uDrop; uniform float uTime;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  // Cubic enlargement: the cloud is worked out small, and must not show its pixels
  vec3 smoothly(vec2 p, vec2 n){
    p = p * n - .5; vec2 f = fract(p); p -= f; vec2 f2 = f*f, f3 = f2*f;
    vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3, g0 = w0+w1, g1 = w2+w3;
    vec2 a = (p - .5 + w1/g0)/n, b = (p + 1.5 + w3/g1)/n;
    return g0.y*(g0.x*textureLod(uTex, a, 0.).rgb + g1.x*textureLod(uTex, vec2(b.x, a.y), 0.).rgb) + g1.y*(g0.x*textureLod(uTex, vec2(a.x, b.y), 0.).rgb + g1.x*textureLod(uTex, b, 0.).rgb); }
  void main(){
    vec2 size = vec2(textureSize(uTex, 0)), px = 1. / size;
    vec3 c = smoothly(uv, size);
    vec2 s = uv + vec2(-uDrop.x, uDrop.y) / uRes; vec3 far = vec3(0.); float n = 0.;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 q = s + vec2(float(x), float(y)) * px * 15.; float w = exp(-float(x*x + y*y) * .38); far += w * textureLod(uTex, q, 4.).rgb; n += w; }
    far = clamp(far / n, 0., 1.); vec3 shade = mix(vec3(1.), far, .34);
    c = c * mix(shade, vec3(1.), smoothstep(.0, .9, 1. - min(c.r, min(c.g, c.b))));
    o = vec4(clamp(c + (h(gl_FragCoord.xy) - .5) / 255., 0., 1.), 1.);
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
  const block = program(QUAD, BLOCK), cloud = program(QUAD, CLOUD), lay = program(QUAD, LAY);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);

  const vol = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, vol); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, NOISE, NOISE, NOISE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
  { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, NOISE, NOISE); gl.useProgram(block.p);
    for (let z = 0; z < NOISE; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, vol, 0, z); gl.uniform1f(block.at.uZ, (z + 0.5) / NOISE); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

  const tex = gl.createTexture(), fbo = gl.createFramebuffer(); let tw = 0, th = 0;
  let quality = 1;
  const small = Math.min(screen.width, screen.height) < 600;
  function resize() {
    const w = innerWidth, h = document.documentElement.clientHeight || innerHeight; api.width = canvas.clientWidth || w; api.height = canvas.clientHeight || h;
    const dpr = Math.min(devicePixelRatio || 1, 1.25), cw = Math.round(api.width * dpr), ch = Math.round(api.height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const s = (small ? 0.8 : 0.54) * quality, nw = Math.round(api.width * s), nh = Math.round(api.height * s);
    if (nw !== tw || nh !== th) {
      tw = nw; th = nh; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  let sumMs = 0, countMs = 0;
  // Half a second of frames decides, so one hitch never costs sharpness
  function judge(ms) {
    if (ms > 120) return; sumMs += ms; if (++countMs < 40) return;
    const mean = sumMs / countMs; sumMs = countMs = 0;
    if (mean > 21 && quality > 0.4) { quality *= 0.8; resize(); }
  }

  const look = { takeA: [0.05, 1.1, 2.9], takeB: [1.6, 2.1, 0.55], glowA: [1.0, 0.40, 0.06], glowB: [0.27, 0.12, 0.72] };
  function draw(objects, time, stir) {
    const n = Math.min(MAX, objects.length), place = new Float32Array(MAX * 4), shape = new Float32Array(MAX * 4), turn = new Float32Array(MAX * 4);
    objects.slice(0, MAX).forEach((b, i) => { place.set([b.x, b.y, b.r, b.ink], i * 4); shape.set([b.a, b.b, b.mix, b.swirl], i * 4); turn.set([b.yaw, b.pitch, b.grow, b.seed || 0], i * 4); });
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, tw, th); gl.useProgram(cloud.p); const at = cloud.at;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, vol); gl.uniform1i(at.uNoise, 0);
    gl.uniform2f(at.uRes, api.width, api.height); gl.uniform1f(at.uTime, time); gl.uniform1i(at.uSteps, quality < 0.6 ? 26 : small ? 32 : 40); gl.uniform1i(at.uCount, n);
    gl.uniform4fv(at.uPlace, place); gl.uniform4fv(at.uShape, shape); gl.uniform4fv(at.uTurn, turn);
    gl.uniform4fv(at.uStir, stir ? stir.at : [0, 0, 9, 0]); gl.uniform3fv(at.uStirV, stir ? stir.v : [0, 0, 0]);
    gl.uniform3fv(at.uTakeA, look.takeA); gl.uniform3fv(at.uTakeB, look.takeB); gl.uniform3fv(at.uGlowA, look.glowA); gl.uniform3fv(at.uGlowB, look.glowB);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(lay.p);
    gl.uniform1i(lay.at.uTex, 1); gl.uniform2f(lay.at.uRes, api.width, api.height); const r = objects[0] ? objects[0].r : 300; gl.uniform2f(lay.at.uDrop, r * 0.16, r * 0.30);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const api = { canvas, look, width: innerWidth, height: innerHeight, resize, judge, draw, ORBITAL: { '1s': 0, '2p': 1, '3p': 2, '3dz2': 3, '3dx2': 4, '4f': 5, '4fz3': 6, '4dz2': 7, '4p': 8 } };
  resize();
  return api;
  }
})();
