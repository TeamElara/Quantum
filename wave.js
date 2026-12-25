'use strict';

// The liquid on screen is a real solution of the free Schrödinger equation.
//
// A word is drawn into ψ(x, 0). Its Fourier transform is taken once. Each frame
// multiplies every wave number k by exp(-i k² t / 2) and transforms back, so any
// time t can be shown directly, forwards or backwards, without error building up.
// Everything runs in WebGL 2 with no libraries.
//
// Page scripts describe a frame by returning a plain object from Wave.scene().
const Wave = (() => {
  const canvas = document.querySelector('#wave');
  if (!canvas) return null;
  const fail = () => { document.documentElement.classList.add('no-wave'); return null; };
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return fail();
  gl.getExtension('OES_texture_float_linear');

  const small = Math.min(screen.width, screen.height) < 600;
  let NX = small ? 512 : 1024;              // simulation grid
  let NZ = NX;
  const LX = 16;                            // the grid covers 16 × 16 units
  const LZ = 16;
  const MAP = small ? 640 : 1024;           // height map around the camera
  const COLS = small ? 220 : 420;           // surface mesh
  const ROWS = small ? 300 : 340;
  const DOTS = 12000;
  const PACKETS = 8;

  /* ---------- Shaders ---------- */
  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  #define PI 3.14159265359
  `;
  const QUAD = `${HEAD}
  out vec2 uv;
  void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

  const FFT = `${HEAD}
  uniform sampler2D uTex; uniform int uAxis, uN, uSpan; uniform float uSign, uScale;
  out vec4 o;
  vec2 mul(vec2 a, vec2 b){ return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
  void main(){
    ivec2 c = ivec2(gl_FragCoord.xy);
    int i = uAxis == 0 ? c.x : c.y;
    int half_ = uSpan / 2;
    int even = (i / uSpan) * half_ + i % half_;
    int odd = even + uN / 2;
    vec4 a = texelFetch(uTex, uAxis == 0 ? ivec2(even, c.y) : ivec2(c.x, even), 0);
    vec4 b = texelFetch(uTex, uAxis == 0 ? ivec2(odd, c.y) : ivec2(c.x, odd), 0);
    float t = uSign * 2. * PI * float(i % uSpan) / float(uSpan);
    vec2 w = vec2(cos(t), sin(t));
    o = uScale * vec4(a.xy + mul(w, b.xy), a.zw + mul(w, b.zw));
  }`;

  const LOAD = `${HEAD}
  uniform sampler2D uTex; uniform vec2 uN; out vec4 o;
  void main(){ o = vec4(texture(uTex, vec2(gl_FragCoord.x, gl_FragCoord.y) / uN).r, 0., 0., 0.); }`;

  // exp(-i k² t / 2) for two independent words at once
  const EVOLVE = `${HEAD}
  uniform sampler2D uA, uB; uniform vec2 uN, uL; uniform vec2 uT; uniform float uSoft; out vec4 o;
  vec2 mul(vec2 a, vec2 b){ return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
  void main(){
    ivec2 c = ivec2(gl_FragCoord.xy);
    vec2 n = vec2(c); n -= uN * step(uN * .5, n);
    vec2 k = 2. * PI * n / uL; float k2 = dot(k, k);
    float low = exp(-.5 * k2 * uSoft * uSoft);
    vec2 p = -.5 * k2 * uT;
    o = low * vec4(mul(texelFetch(uA, c, 0).xy, vec2(cos(p.x), sin(p.x))), mul(texelFetch(uB, c, 0).xy, vec2(cos(p.y), sin(p.y))));
  }`;

  // Adds everything on the surface in world space and turns ψ into a height
  const HEIGHT = `${HEAD}
  in vec2 uv; out vec4 o;
  uniform sampler2D uPsi; uniform vec2 uN, uL, uC, uS; uniform vec2 uAmp, uSpread;
  uniform vec4 uPk[${PACKETS}]; uniform float uPkS;
  uniform float uTank, uK, uPhase, uGapX, uWallZ, uSwell, uTime; uniform vec4 uTun;
  vec4 bicubic(sampler2D t, vec2 p, vec2 n){
    p = p * n - .5; vec2 f = fract(p); p -= f;
    vec2 f2 = f*f, f3 = f2*f;
    vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3;
    vec2 g0 = w0+w1, g1 = w2+w3, h0 = (p - .5 + w1/g0 + 0.)/n, h1 = (p + 1.5 + w3/g1)/n;
    return g0.y*(g0.x*texture(t, h0) + g1.x*texture(t, vec2(h1.x, h0.y))) + g1.y*(g0.x*texture(t, vec2(h0.x, h1.y)) + g1.x*texture(t, h1));
  }
  vec2 cis(float a){ return vec2(cos(a), sin(a)); }
  void main(){
    vec2 p = uC + (uv - .5) * uS;
    vec2 e = abs(p) / (uL * .5);
    float tile = 1. - smoothstep(.86, 1., max(e.x, e.y));
    vec4 w = bicubic(uPsi, p / uL + .5, uN);
    vec2 psi = uAmp.x * mix(tile, 1., uSpread.x) * w.xy + uAmp.y * mix(tile, 1., uSpread.y) * w.zw;
    // Localised particles, from the exact solution for a spreading Gaussian
    for (int i = 0; i < ${PACKETS}; i++) {
      vec4 q = uPk[i]; if (q.w == 0.) continue;
      float s2 = uPkS * uPkS, tau = q.z / s2, m = 1. / (1. + tau * tau), r2 = dot(p - q.xy, p - q.xy) / (2. * s2);
      psi += q.w * exp(-r2 * m) * m * (cis(r2 * tau * m) * mat2(1., -tau, tau, 1.));
    }
    // A steady beam meeting two gaps
    if (uTank > 0.) {
      float far = smoothstep(uWallZ + .1, uWallZ - .5, p.y);
      vec2 a = p - vec2(-uGapX, uWallZ), b = p - vec2(uGapX, uWallZ);
      float ra = length(a), rb = length(b);
      vec2 two = cis(uK * ra - uPhase) / sqrt(1. + ra * 1.1) + cis(uK * rb - uPhase) / sqrt(1. + rb * 1.1);
      vec2 one = cis(uK * (uWallZ - p.y) - uPhase);
      psi += uTank * mix(one * smoothstep(uWallZ - .1, uWallZ + .4, p.y), two * .95, far);
    }
    // One packet running at a solid wall: most of it bounces, the rest appears behind.
    // uTun is strength, distance still to go, length and width of the packet.
    if (uTun.x > 0.) {
      vec2 q = p - vec2(0., uWallZ); float a = 2. * uTun.z * uTun.z, side = exp(-q.x*q.x / (2. * uTun.w * uTun.w));
      float on = q.y - uTun.y, back = q.y + uTun.y;
      vec2 go = exp(-on*on / a) * cis(-uK * q.y - uPhase);
      psi += uTun.x * side * (q.y > 0. ? go + .89 * exp(-back*back / a) * cis(uK * q.y - uPhase) : .456 * go);
    }
    float d = dot(psi, psi);
    float h = mix(psi.x, d, .42);
    h = h / sqrt(1. + h * h * .16);
    // Slow swell far from anything interesting keeps the horizon alive
    h += uSwell * (sin(p.x*.7 + uTime*.5 + 1.3*sin(p.y*.31)) * sin(p.y*.55 - uTime*.6) + .5*sin(p.x*1.7 - p.y*1.1 + uTime*.8) + .3*sin(p.x*-2.9 + p.y*2.3 + uTime*1.1));
    vec2 b = smoothstep(vec2(0.), vec2(.08), uv) * smoothstep(vec2(0.), vec2(.08), 1. - uv);
    o = vec4(h * b.x * b.y, d, psi);
  }`;

  const SLOPE = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uS;
  void main(){
    ivec2 n = textureSize(uTex, 0), c = ivec2(gl_FragCoord.xy), m = n - 1;
    #define H(i, j) texelFetch(uTex, clamp(c + ivec2(i, j), ivec2(0), m), 0).r
    vec2 d = 2. * uS / vec2(n);
    vec4 t = texelFetch(uTex, c, 0);
    float gx = (H(1,0) - H(-1,0)) * .5 + (H(1,1) - H(-1,1) + H(1,-1) - H(-1,-1)) * .25;
    float gz = (H(0,1) - H(0,-1)) * .5 + (H(1,1) - H(1,-1) + H(-1,1) - H(-1,-1)) * .25;
    o = vec4(t.x, gx / d.x, gz / d.y, t.y);
  }`;

  const CAMERA = `
  uniform vec3 uCam, uR, uU, uF; uniform vec2 uTan, uShift;
  vec3 ray(vec2 ndc){ ndc -= uShift; return normalize(uF + uR * ndc.x * uTan.x + uU * ndc.y * uTan.y); }
  vec4 project(vec3 p){
    vec3 v = p - uCam; float z = dot(v, uF); const float n = .05, f = 160.;
    return vec4(dot(v, uR) / uTan.x + uShift.x * z, dot(v, uU) / uTan.y + uShift.y * z, (f + n) / (f - n) * z - 2. * f * n / (f - n), z);
  }`;

  // Everything that gives light: a dark studio, three lamps and the detector screen
  const LIGHT = `
  uniform vec3 uLX, uLW, uLI, uC0, uC1, uC2, uFillC;
  uniform float uLZ, uLTop, uPat, uPatD, uPatW, uPatK, uSky, uKeyA;
  uniform float uWall, uGap, uGapW, uWallZ, uWallH;
  vec3 sky(vec3 d){
    float az = atan(d.x, -d.z);
    float band = exp(-pow((d.y - .34) / .15, 2.));
    float soft = .30 + .70 * pow(.5 + .5 * cos(az - uKeyA), 3.);
    vec3 c = vec3(.93, .97, 1.) * band * soft * 1.5;
    c += uFillC * 1.25 * exp(-pow((d.y - .22) / .16, 2.)) * pow(.5 + .5 * cos(az - uKeyA - 2.5), 6.);
    c += vec3(.6, .7, .8) * .02 * exp(-abs(d.y) * 5.);
    return c * uSky;
  }
  float line(float dx, float w, float s){ float q = w*w + s*s; return w / sqrt(q) * exp(-dx*dx / q); }
  vec3 lamps(vec3 o, vec3 d, float rough){
    vec3 c = vec3(0.);
    if (d.z < -1e-4 && o.z > uLZ) {
      float t = (uLZ - o.z) / d.z; vec2 q = o.xy + d.xy * t; float s = rough * t + .001;
      if (q.y > -4.) {
        float up = smoothstep(uLTop + 2., uLTop - 4., q.y) * smoothstep(-.35 - s, .05 + s, q.y);
        vec3 dx = abs(q.x - uLX);
        vec3 core = vec3(line(dx.x, uLW.x, s), line(dx.y, uLW.y, s), line(dx.z, uLW.z, s));
        vec3 halo = .020 / (1. + dx * dx * 1.6) + .055 * exp(-dx * 3.6);
        vec3 g = uLI * (core * 5. + halo * (.4 + 4. * uLW));
        c += up * (uC0 * g.x + uC1 * g.y + uC2 * g.z);
        // Light already collected on the detector
        float f = .5 + .5 * cos(2. * PI * q.x / uPatD) * exp(-pow(3.2 * s / uPatD, 2.));
        f = mix(.62, f, uPatK);
        c += vec3(1., .97, .92) * uPat * up * smoothstep(uLTop + .5, uLTop - 5., q.y) * f * f * exp(-pow(q.x / uPatW, 2.));
      }
    }
    return c;
  }
  vec3 open(vec3 o, vec3 d, float rough){ return sky(d) + lamps(o, d, rough); }
  // The barrier is three slabs. Returns distance, and the normal of the face hit.
  float slabs(vec3 o, vec3 d, out vec3 n){
    float best = 1e9; n = vec3(0.);
    if (uWall < .5) return best;
    for (int i = 0; i < 3; i++) {
      vec3 lo = vec3(i == 0 ? -60. : i == 1 ? -uGap + uGapW : uGap + uGapW, -1., uWallZ - .22);
      vec3 hi = vec3(i == 0 ? -uGap - uGapW : i == 1 ? uGap - uGapW : 60., uWallH, uWallZ + .22);
      vec3 a = (lo - o) / d, b = (hi - o) / d, m = min(a, b), M = max(a, b);
      float t0 = max(m.x, max(m.y, m.z)), t1 = min(M.x, min(M.y, M.z));
      if (t0 < t1 && t0 > 0. && t0 < best) { best = t0; n = -sign(d) * step(m.yzx, m.xyz) * step(m.zxy, m.xyz); }
    }
    return best;
  }
  vec3 slab(vec3 o, vec3 d, float t, vec3 n){
    vec3 p = o + d * t; float f = .03 + .97 * pow(1. - abs(dot(n, d)), 5.);
    float edge = smoothstep(.16, .0, uWallH - p.y);  // the rim catches the light, so a low wall can be read from above
    return open(p, reflect(d, n), .10) * f * .8 + vec3(.0016, .0017, .002) + vec3(.10, .105, .115) * step(.5, n.y) + vec3(.05, .052, .056) * edge * step(n.y, .5);
  }
  vec3 env(vec3 o, vec3 d, float rough){
    vec3 n; float t = slabs(o, d, n);
    return t < 1e8 ? slab(o, d, t, n) : open(o, d, rough);
  }`;

  const BACK = `${HEAD}${CAMERA}${LIGHT}
  in vec2 uv; out vec4 o;
  uniform float uHaze;
  void main(){
    vec3 d = ray(uv * 2. - 1.), n; float t = slabs(uCam, d, n);
    o = vec4(t < 1e8 ? slab(uCam, d, t, n) : lamps(uCam, d, 0.) + sky(d) * uHaze, 1.);
  }`;

  const SEA_V = `${HEAD}${CAMERA}
  uniform sampler2D uMap; uniform vec2 uC, uS; uniform float uTop, uH; uniform vec2 uGrid;
  out vec3 p;
  void main(){
    vec2 g = vec2(gl_VertexID % int(uGrid.x), gl_VertexID / int(uGrid.x)) / (uGrid - 1.);
    vec2 ndc = vec2((g.x * 2. - 1.) * 1.3, mix(-2., uTop, g.y));
    vec3 d = ray(ndc);
    float t = d.y < -1e-5 ? min(-uCam.y / d.y, 150. / length(d.xz)) : 150. / length(d.xz);
    p = uCam + d * t; p.y = 0.;
    p.y = textureLod(uMap, (p.xz - uC) / uS + .5, 0.).x * uH;
    gl_Position = project(p);
  }`;
  const SEA_F = `${HEAD}${CAMERA}${LIGHT}
  in vec3 p; out vec4 o;
  uniform sampler2D uMap; uniform vec2 uC, uS; uniform float uH, uF0, uFilm, uInk, uGlow; uniform vec3 uGlowC;
  vec4 smoothMap(vec2 q, vec2 n){
    q = q * n - .5; vec2 f = fract(q); q -= f; vec2 f2 = f*f, f3 = f2*f;
    vec2 w0 = (1.-f)*(1.-f)*(1.-f)/6., w1 = (4.-6.*f2+3.*f3)/6., w3 = f3/6., w2 = 1.-w0-w1-w3;
    vec2 g0 = w0+w1, g1 = w2+w3, a = (q - .5 + w1/g0)/n, b = (q + 1.5 + w3/g1)/n;
    #define T(v) textureLod(uMap, v, 0.)
    return g0.y*(g0.x*T(a) + g1.x*T(vec2(b.x, a.y))) + g1.y*(g0.x*T(vec2(a.x, b.y)) + g1.x*T(b));
  }
  void main(){
    vec3 view = p - uCam; float dist = length(view); view /= dist;
    vec3 wn; float wt = slabs(uCam, view, wn);
    if (wt < dist) { o = vec4(slab(uCam, view, wt, wn), 1.); return; }
    vec2 n = vec2(textureSize(uMap, 0)), q = (p.xz - uC) / uS + .5;
    vec2 fx = dFdx(q) * n, fy = dFdy(q) * n; float lod = .5 * log2(max(dot(fx, fx), dot(fy, fy)) + 1e-6);
    vec4 m = mix(smoothMap(q, n), textureLod(uMap, q, max(lod, 0.)), clamp(lod, 0., 1.));
    vec3 N = normalize(vec3(-m.y * uH, 1., -m.z * uH));
    float c = max(dot(N, -view), .001);
    vec3 r = reflect(view, N); float down = smoothstep(.02, -.25, r.y); r.y = abs(r.y) + .002; r = normalize(r);
    float rough = .006 + .02 * clamp(lod, 0., 4.);
    float fr = uF0 + (1. - uF0) * pow(1. - c, 5.);
    vec3 light = env(vec3(p.x, max(p.y, 0.) + .01, p.z), r, rough) * mix(1., .45, down);
    light *= smoothstep(-46., -12., p.z);
    // Thin-film colour, as on oil over water: path length depends on height and angle
    float path = (.9 + m.x * 1.1) * sqrt(1. - (1. - c * c) / 2.1);
    vec3 film = .5 + .5 * cos(2. * PI * path * uFilm * vec3(1., 1.21, 1.43) + vec3(0., .5, 1.1));
    light *= mix(vec3(1.), .45 + 1.1 * film, clamp(uFilm, 0., 1.) * .55);
    vec3 body = vec3(.0022, .0025, .003) * (1. + 3. * max(m.x, 0.)) + uGlowC * uGlow * m.w * (.25 + .75 * c);
    // The lamps stand in the water, in front of everything beyond them
    vec3 front = p.z < uLZ ? lamps(uCam, view, 0.) : vec3(0.);
    o = vec4(light * fr * uInk + body + front, 1.);
  }`;

  // One dot per electron on the detector screen
  const DOT_V = `${HEAD}${CAMERA}${LIGHT}
  layout(location=0) in vec3 aDot; uniform float uCount, uPx, uFade; out float glow; out float kind;
  void main(){
    vec3 p = vec3(aDot.x * uPatD, aDot.y, uLZ + .02);
    float id = float(gl_VertexID), age = uCount - id;
    vec4 c = project(p); vec3 v = p - uCam; float L = length(v); vec3 n;
    float hidden = step(slabs(uCam, v / L, n), L);
    float fresh = exp(-max(age, 0.) / clamp(uCount * .06, 2., 60.));
    float size = uPx * clamp(uPatD / 6.5, .34, 1.1) * (.045 + .10 * fresh) / c.w * mix(2.6, 1., smoothstep(0., 600., uCount));
    gl_PointSize = clamp(size, 1.6, 40.);
    glow = (age > 0. ? 1. : 0.) * (1. - hidden) * uFade * (.8 + 5. * fresh) * min(1., size / 1.6);
    kind = aDot.z;
    gl_Position = glow > 0. ? c : vec4(2., 2., 2., 1.);
  }`;
  const DOT_F = `${HEAD} in float glow; in float kind; out vec4 o;
  void main(){ float r = length(gl_PointCoord - .5) * 2.; o = vec4(vec3(1., .97, .92) * glow * smoothstep(1., .35, r), 0.); }`;

  const DOWN = `${HEAD} in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPix; uniform float uFirst;
  void main(){ vec3 s = vec3(0.); float w = 0.;
    for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec3 c = texture(uTex, uv + (vec2(x, y) * 2. - 1.) * uPix).rgb; float k = mix(1., 1. / (1. + max(c.r, max(c.g, c.b))), uFirst); s += min(c, vec3(40.)) * k; w += k; }
    o = vec4(s / w, 1.); }`;
  const UP = `${HEAD} in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPix; uniform float uGain;
  void main(){ vec3 s = vec3(0.);
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) s += texture(uTex, uv + vec2(x, y) * uPix).rgb * float((2 - abs(x)) * (2 - abs(y))) / 16.;
    o = vec4(s * uGain, 1.); }`;
  const FINAL = `${HEAD} in vec2 uv; out vec4 o; uniform sampler2D uTex, uBloom; uniform float uTime, uExpo, uFlash, uBloomK; uniform vec2 uRes;
  float rnd(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  void main(){
    vec3 c = texture(uTex, uv).rgb + texture(uBloom, uv).rgb * uBloomK;
    vec2 q = uv - .5; c *= 1. - .55 * smoothstep(.25, .95, length(q * vec2(1., .9)) * 1.25);
    c = c * uExpo + uFlash;
    c += .035 * dot(c, vec3(1.));                       // very bright colours burn towards white
    c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
    c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
    c += (rnd(uv * uRes + fract(uTime) * 91.7) - .5) * .022;
    o = vec4(c, 1.);
  }`;

  /* ---------- GL helpers ---------- */
  let broken = false;
  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return p;
  }
  function finish(p) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      broken = true;
      console.error(gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)));
      return null;
    }
    const uniforms = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const info = gl.getActiveUniform(p, i);
      uniforms[info.name.replace('[0]', '')] = { at: gl.getUniformLocation(p, info.name), type: info.type };
    }
    return { p, uniforms };
  }
  function use(prog, values) {
    gl.useProgram(prog.p);
    let unit = 0;
    for (const name in prog.uniforms) {
      const { at, type } = prog.uniforms[name];
      const v = values[name];
      if (v === undefined) continue;
      if (type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(at, unit++); }
      else if (type === gl.INT) gl.uniform1i(at, v);
      else if (type === gl.FLOAT) gl.uniform1f(at, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else gl.uniform4fv(at, v);
    }
  }
  function target(w, h, internal, { filter = gl.NEAREST, wrap = gl.CLAMP_TO_EDGE, mips = false } = {}) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, internal, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) broken = true;
    return { tex, fbo, w, h };
  }
  function drop(t) { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } }
  function quad(prog, out, values) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fbo : null);
    gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
    use(prog, values);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const P = {
    fft: program(QUAD, FFT), load: program(QUAD, LOAD), evolve: program(QUAD, EVOLVE),
    height: program(QUAD, HEIGHT), slope: program(QUAD, SLOPE), back: program(QUAD, BACK),
    sea: program(SEA_V, SEA_F), dot: program(DOT_V, DOT_F),
    down: program(QUAD, DOWN), up: program(QUAD, UP), final: program(QUAD, FINAL),
  };
  for (const name in P) P[name] = finish(P[name]);
  const F32 = gl.RGBA32F;
  const F16 = gl.RGBA16F;
  let ping;
  let words;
  let psi;
  function makeGrid() {
    if (ping) [...ping, ...words, psi].forEach(drop);
    ping = [target(NX, NZ, F32), target(NX, NZ, F32)];
    words = [target(NX, NZ, F32), target(NX, NZ, F32)];
    psi = target(NX, NZ, F16, { filter: gl.LINEAR, wrap: gl.REPEAT });
  }
  makeGrid();
  const height = target(MAP, MAP, F16);
  const map = target(MAP, MAP, F16, { filter: gl.LINEAR, mips: true });
  if (broken) return fail();

  function transform(from, to, sign, scale) {
    let source = from;
    let flip = 0;
    const steps = [];
    for (let span = 2; span <= NX; span *= 2) steps.push([0, NX, span]);
    for (let span = 2; span <= NZ; span *= 2) steps.push([1, NZ, span]);
    steps.forEach(([axis, n, span], i) => {
      const out = i === steps.length - 1 ? to : ping[flip];
      quad(P.fft, out, { uTex: source.tex, uAxis: axis, uN: n, uSpan: span, uSign: sign, uScale: i ? 1 : scale });
      source = out;
      flip = 1 - flip;
    });
  }

  /* ---------- Words ---------- */
  const paper = document.createElement('canvas');
  paper.width = NX;
  paper.height = NZ;
  const pen = paper.getContext('2d', { willReadFrequently: false });
  const inkTex = gl.createTexture();
  const written = [null, null];
  const asked = [null, null];
  const sizes = [[1, 1], [1, 1]];

  // Takes what is on the paper into ψ(x, 0) for one of the two slots
  function load(slot) {
    gl.bindTexture(gl.TEXTURE_2D, inkTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    quad(P.load, ping[1], { uTex: inkTex, uN: [NX, NZ] });
    transform(ping[1], words[slot], -1, 1 / (NX * NZ));
  }

  // Any drawing can be a starting wave. `paint` gets a pen whose origin is the middle
  // of the water and whose unit is one unit of the scene.
  function picture(slot, name, paint) {
    if (written[slot] === name) return;
    written[slot] = name;
    asked[slot] = () => picture(slot, name, paint);
    if (paper.width !== NX) { paper.width = NX; paper.height = NZ; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, NX, NZ);
    pen.setTransform(NX / LX, 0, 0, NZ / LZ, NX / 2, NZ / 2);
    pen.lineCap = pen.lineJoin = 'round';
    paint(pen);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    load(slot);
  }

  // Draws up to three lines as large as they fit and returns the size in units
  function word(slot, text, { weight = 700, maxW = 13.6, maxH = 9, size = 0 } = {}) {
    const key = `${text}|${weight}|${maxW}|${maxH}|${size}`;
    if (written[slot] === key) return sizes[slot];
    written[slot] = key;
    asked[slot] = () => word(slot, text, { weight, maxW, maxH, size });
    if (paper.width !== NX) { paper.width = NX; paper.height = NZ; }
    const unit = NX / LX;
    const lines = text.split('\n');
    const face = (px) => `${weight} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, NX, NZ);
    if ('letterSpacing' in pen) pen.letterSpacing = '-4px';
    pen.font = face(100);
    const widest = Math.max(...lines.map((l) => pen.measureText(l).width));
    let px = Math.min((maxW * unit * 100) / widest, (maxH * unit) / (lines.length * 0.95));
    if (size) px = Math.min(px, size * unit);
    if ('letterSpacing' in pen) pen.letterSpacing = `${-0.04 * px}px`;
    pen.font = face(px);
    pen.fillStyle = '#fff';
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    lines.forEach((line, i) => pen.fillText(line, NX / 2, NZ / 2 + (i - (lines.length - 1) / 2) * px * 0.95 + px * 0.355));
    load(slot);
    sizes[slot] = [(widest * px) / 100 / unit, (lines.length * px * 0.95) / unit];
    return sizes[slot];
  }

  /* ---------- Detector hits, drawn from cos² × a Gaussian ---------- */
  const dots = new Float32Array(DOTS * 3);
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < DOTS;) {
    const x = (rand() - 0.5) * 5.4;
    if (rand() < Math.cos(Math.PI * x) ** 2 * Math.exp(-((x / 1.55) ** 2))) {
      dots.set([x, 0.15 + 13 * rand() ** 1.25, rand()], i * 3);
      i++;
    }
  }
  const dotVao = gl.createVertexArray();
  gl.bindVertexArray(dotVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const seaVao = gl.createVertexArray();
  gl.bindVertexArray(seaVao);
  const index = new Uint32Array((COLS - 1) * (ROWS - 1) * 6);
  for (let y = 0, n = 0; y < ROWS - 1; y++) {
    for (let x = 0; x < COLS - 1; x++) {
      const a = y * COLS + x;
      index.set([a, a + 1, a + COLS, a + 1, a + COLS + 1, a + COLS], n);
      n += 6;
    }
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  const emptyVao = gl.createVertexArray();
  gl.bindVertexArray(emptyVao);

  /* ---------- Screen buffers ---------- */
  let quality = 1;
  let slow = 0;
  let frames = 0;
  // Weaker machines step down through these, but only while it helps
  const STEPS = small ? [[512, 1], [512, 0.8], [256, 0.65]] : [[1024, 1], [512, 1], [512, 0.78], [512, 0.58]];
  let stepAt = 0;
  let before = 0;
  let settled = false;
  function setStep(i) {
    stepAt = i;
    quality = STEPS[i][1];
    if (STEPS[i][0] === NX) return;
    NX = NZ = STEPS[i][0];
    makeGrid();
    gl.bindVertexArray(emptyVao);
    written.fill(null);
    asked.forEach((again) => { if (again) again(); });
  }
  function pace(ms) {
    if (settled || ms > 200 || ++frames < 20) return;
    slow = slow ? slow * 0.94 + ms * 0.06 : ms;
    if (frames < 80) return;
    frames = 0;
    if (before && slow > before * 0.9) { setStep(stepAt - 1); settled = true; }   // no gain, so go back
    else if (slow > 21 && stepAt < STEPS.length - 1) { before = slow; slow = 0; setStep(stepAt + 1); }
    else if (slow < 18) before = 0;
    else settled = true;
  }
  let screenBuf = null;
  let msaa = null;
  let bloom = [];
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const cap = Math.sqrt((small ? 1.1e6 : 2.6e6) / (box.width * box.height));
    const k = Math.min(ratio, cap) * quality;
    const w = Math.max(2, Math.round(box.width * k));
    const h = Math.max(2, Math.round(box.height * k));
    if (screenBuf && screenBuf.w === w && screenBuf.h === h) return true;
    canvas.width = w;
    canvas.height = h;
    drop(screenBuf);
    bloom.forEach(drop);
    if (msaa) { gl.deleteFramebuffer(msaa.fbo); gl.deleteRenderbuffer(msaa.color); gl.deleteRenderbuffer(msaa.depth); }
    screenBuf = target(w, h, F16, { filter: gl.LINEAR });
    bloom = [];
    for (let i = 1; i <= 6; i++) bloom.push(target(Math.max(2, w >> i), Math.max(2, h >> i), F16, { filter: gl.LINEAR }));
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    msaa = { fbo: gl.createFramebuffer(), color: gl.createRenderbuffer(), depth: gl.createRenderbuffer(), w, h };
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa.fbo);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msaa.color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, F16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msaa.color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, msaa.depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msaa.depth);
    return true;
  }

  /* ---------- Frame ---------- */
  const REST = {
    t: [0, 0], amp: [1, 0], spread: [0, 0], soft: 0.045, height: 0.42, swell: 0, sigma: 0.34, packet: 1,
    tank: 0, k: 6.6, gap: 1.2, gapW: 0.42, wall: 0, wallZ: 2, wallH: 6,
    cam: [0, 9, 6], look: [0, 0, 0], fov: 34, shift: [0, 0], centre: [0, 0], span: [18, 12],
    tun: [0, 9, 1, 1.6],
    lampX: [-6, 0, 6], lampW: [0.05, 0.05, 0.05], lampI: [0, 0, 0], lampZ: -16, lampTop: 60,
    pattern: 0, patternD: 6, fringe: 1, count: 0, dotFade: 0,
    sky: 1, haze: 0, key: -1.0, fill: [1, 0.2, 0.1], f0: 0.3, film: 0.5, ink: 1, glow: 0, glowC: [1, 1, 1], expo: 1, flash: 0, bloom: 0.5,
  };
  // The three visible lines hydrogen shows most strongly: 656, 486 and 434 nm
  const COLOURS = [[1, 0.055, 0.02], [0.02, 0.62, 0.95], [0.16, 0.07, 1]];

  const packets = [];
  let sceneFn = null;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let state = { ...REST };
  let onReady = null;

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  let camera = null;

  function draw(dt) {
    state = { ...REST, ...sceneFn(clock, dt) };
    const s = state;
    const aspect = screenBuf.w / screenBuf.h;
    const tan = Math.tan((s.fov * Math.PI) / 360);
    const f = unit(sub(s.look, s.cam));
    const r = unit(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    camera = { uCam: s.cam, uR: r, uU: u, uF: f, uTan: [tan * aspect, tan], uShift: s.shift };
    const lights = {
      uLX: s.lampX, uLW: s.lampW, uLI: s.lampI, uFillC: s.fill, uC0: COLOURS[0], uC1: COLOURS[1], uC2: COLOURS[2],
      uLZ: s.lampZ, uLTop: s.lampTop, uPat: s.pattern, uPatD: s.patternD, uPatW: s.patternD * 1.55, uPatK: s.fringe,
      uSky: s.sky, uKeyA: s.key, uWall: s.wall, uGap: s.gap, uGapW: s.gapW, uWallZ: s.wallZ, uWallH: s.wallH,
    };

    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(emptyVao);
    if (s.amp[0] || s.amp[1]) {
      quad(P.evolve, ping[1], { uA: words[0].tex, uB: words[1].tex, uN: [NX, NZ], uL: [LX, LZ], uT: s.t, uSoft: s.soft });
      transform(ping[1], psi, 1, 1);
    }
    const pk = new Float32Array(PACKETS * 4);
    for (let i = packets.length - 1; i >= 0; i--) {
      packets[i].t += dt * packets[i].rate;
      if (packets[i].t > packets[i].life) packets.splice(i, 1);
    }
    packets.slice(-PACKETS).forEach((p, i) => pk.set([p.x, p.z, p.t, p.amp * s.packet * Math.min(1, (p.life - p.t) / (p.life * 0.4))], i * 4));
    quad(P.height, height, {
      uPsi: psi.tex, uN: [NX, NZ], uL: [LX, LZ], uC: s.centre, uS: s.span, uAmp: s.amp, uSpread: s.spread, uPk: pk, uPkS: s.sigma,
      uTank: s.tank, uK: s.k, uPhase: (clock * 3.4) % (Math.PI * 2), uGapX: s.gap, uWallZ: s.wallZ, uSwell: s.swell, uTime: clock, uTun: s.tun,
    });
    quad(P.slope, map, { uTex: height.tex, uS: s.span });
    gl.bindTexture(gl.TEXTURE_2D, map.tex);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa.fbo);
    gl.viewport(0, 0, msaa.w, msaa.h);
    use(P.back, { ...camera, ...lights, uHaze: s.haze });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const horizon = -f[1] / Math.hypot(f[0], f[2]) / tan + s.shift[1];
    gl.bindVertexArray(seaVao);
    use(P.sea, {
      ...camera, ...lights, uMap: map.tex, uC: s.centre, uS: s.span, uTop: Math.min(1.6, horizon - 0.0015), uH: s.height,
      uGrid: [COLS, ROWS], uF0: s.f0, uFilm: s.film, uInk: s.ink, uGlow: s.glow, uGlowC: s.glowC,
    });
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    if (s.count >= 1 && s.dotFade > 0) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(dotVao);
      use(P.dot, { ...camera, ...lights, uCount: Math.floor(s.count), uPx: msaa.h / tan, uFade: s.dotFade });
      gl.drawArrays(gl.POINTS, 0, Math.min(DOTS, Math.floor(s.count)));
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(emptyVao);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, screenBuf.fbo);
    gl.blitFramebuffer(0, 0, msaa.w, msaa.h, 0, 0, msaa.w, msaa.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    let from = screenBuf;
    bloom.forEach((b, i) => { quad(P.down, b, { uTex: from.tex, uPix: [0.5 / from.w, 0.5 / from.h], uFirst: i ? 0 : 1 }); from = b; });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = bloom.length - 1; i > 0; i--) quad(P.up, bloom[i - 1], { uTex: bloom[i].tex, uPix: [1 / bloom[i].w, 1 / bloom[i].h], uGain: 0.85 });
    gl.disable(gl.BLEND);
    quad(P.final, null, { uTex: screenBuf.tex, uBloom: bloom[0].tex, uTime: clock, uExpo: s.expo, uFlash: s.flash, uBloomK: s.bloom * 0.16, uRes: [canvas.width, canvas.height] });
  }

  function frame(now) {
    raf = 0;
    if (!sceneFn || document.hidden) return;
    const box = canvas.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= window.innerHeight || !resize()) {
      last = now;
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05);
    if (last) pace(now - last);
    last = now;
    clock += dt;
    draw(dt);
    if (onReady) { onReady(); onReady = null; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && sceneFn) { last = performance.now(); frames = 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener('visibilitychange', start);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); stop(); fail(); });

  // Where a point of the canvas meets the water
  function touch(clientX, clientY) {
    if (!camera) return null;
    const box = canvas.getBoundingClientRect();
    const x = (((clientX - box.left) / box.width) * 2 - 1 - camera.uShift[0]) * camera.uTan[0];
    const y = (1 - ((clientY - box.top) / box.height) * 2 - camera.uShift[1]) * camera.uTan[1];
    const d = [0, 1, 2].map((i) => camera.uF[i] + camera.uR[i] * x + camera.uU[i] * y);
    if (d[1] > -0.02) return null;
    const t = -camera.uCam[1] / d[1];
    return [camera.uCam[0] + d[0] * t, camera.uCam[2] + d[2] * t];
  }

  return {
    canvas,
    word,
    picture,
    touch,
    stop,
    scene(fn) { sceneFn = fn; if (fn) start(); else stop(); },
    ready(fn) { onReady = fn; },
    particle(x, z, { amp = 1, rate = 0.16, life = 1.6 } = {}) { packets.push({ x, z, t: 0, amp, rate, life }); if (packets.length > PACKETS) packets.shift(); },
    clear() { packets.length = 0; },
    // One frame without animation
    still(fn, time = 0) { stop(); sceneFn = fn; clock = time; if (resize()) draw(0); sceneFn = null; if (onReady) { onReady(); onReady = null; } },
    get aspect() { const b = canvas.getBoundingClientRect(); return b.height ? b.width / b.height : 1.6; },
    get time() { return clock; },
  };
})();
