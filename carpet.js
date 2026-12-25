'use strict';

// The carpet a course page is written on, drawn from a real calculation.
//
// Across the carpet is position inside a box with hard walls. Down the carpet is
// time. The colour of each knot is |ψ(x, t)|², the chance of finding an electron
// there. ψ is summed from the box's own standing waves, n = 1, 2, 3 …, whose energy
// grows as n². Each course starts its electron in a different place, so each gets a
// pattern of its own. The pile, light and yarn are ordinary graphics. No libraries.
//
// Carpet.open() compiles everything the first time a course page is shown and
// returns null if this device cannot run it.
const Carpet = (() => {
  let made;
  return {
    open() {
      if (made === undefined) { try { made = start(); } catch (error) { console.info(error.message); made = null; } }
      return made;
    },
  };

  function start() {
  const canvas = document.querySelector('#carpet');
  const gl = canvas && canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');

  const W = 10;                 // the carpet is 10 units wide, whatever the screen
  const ROWS = 2048;            // rows in the pattern texture
  const FLAT = 40;              // mesh rows on the floor
  const COIL = 220;             // mesh rows on the roll
  const COLS = 24;
  const TH = 0.017;              // how much each turn adds to the roll
  const CORE = 0.24;
  const LIFT = 0.08;            // how far the pile stands above the floor

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  #define PI 3.14159265359
  float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  `;
  const QUAD = `${HEAD} out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p*2.-1., .9999, 1.); }`;

  // |ψ|² for every (x, t) on the carpet
  const WEAVE = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTau; uniform float uX0, uSig, uNorm; uniform int uModes;
  void main(){
    float tau = texelFetch(uTau, ivec2(0, int(gl_FragCoord.y)), 0).r;
    vec2 psi = vec2(0.);
    for (int i = 1; i <= uModes; i++) {
      float n = float(i), a = n * PI * uSig;
      float c = exp(-a*a) * sin(n * PI * uX0) * sin(n * PI * uv.x);
      float ph = 2. * PI * fract(n * n * tau / 8.); // the energy of standing wave n grows as n²
      psi += c * vec2(cos(ph), -sin(ph));
    }
    o = vec4(dot(psi, psi) * uNorm * uNorm, 0., 0., 1.);
  }`;

  // Which way the pile has been brushed by the pointer
  const COMB = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec4 uSeg; uniform vec2 uDir, uSize; uniform float uFade, uWide;
  void main(){
    vec2 v = texture(uTex, uv).xy * uFade, p = uv * uSize;
    vec2 a = uSeg.xy, d = uSeg.zw - a; float t = clamp(dot(p - a, d) / max(dot(d, d), 1e-6), 0., 1.);
    float r = length(p - a - d * t);
    o = vec4(mix(v, uDir, smoothstep(uWide, uWide * .35, r) * min(1., length(uDir) * 4.)), 0., 1.);
  }`;

  const VIEW = `
  uniform vec3 uCam, uR, uU, uF; uniform vec2 uTan, uShift;
  vec4 project(vec3 p){ vec3 v = p - uCam; float z = dot(v, uF); const float n = .02, f = 200.;
    return vec4(dot(v, uR)/uTan.x + uShift.x*z, dot(v, uU)/uTan.y + uShift.y*z, (f+n)/(f-n)*z - 2.*f*n/(f-n), z); }`;

  // Light shared by the floor and the carpet: one soft lamp in a black room, which
  // follows the reader, and a thin glow in the course's colour along both edges
  const SUN = `
  uniform float uRoll, uRad, uLen, uTime, uDay, uReach; uniform vec3 uFloor, uTint;
  const vec3 L = vec3(-.46, .78, -.42);
  float pane(vec3 p){ vec2 q = (p.xz - vec2(-.6, uDay)) / vec2(8.2, uReach); return exp(-dot(q, q) * 1.15); }
  float rollShade(vec3 p){
    if (uRad < .01) return 1.;
    vec2 d = normalize(L.zy), c = vec2(uRoll, uRad) - p.zy;
    float along = dot(c, d), off = abs(c.x*d.y - c.y*d.x);
    float ends = smoothstep(5.4, 4.7, abs(p.x - .52/.74 * uRad));
    return 1. - .72 * ends * smoothstep(uRad*1.35, uRad*.7, off) * smoothstep(-.1*uRad, .4*uRad, along);
  }`;

  const FLOOR = `${HEAD} ${VIEW} ${SUN}
  in vec2 uv; out vec4 o; uniform float uFlat0;
  void main(){
    vec2 n = uv*2.-1. - uShift;
    vec3 d = normalize(uF + uR*n.x*uTan.x + uU*n.y*uTan.y);
    vec3 p = uCam + d * (-uCam.y / min(d.y, -.02));
    vec3 c = uFloor * (.08 + 1.7 * pane(p)) * smoothstep(uLen + 1.9, uLen + .1, p.z);
    float g = noise(p.xz*vec2(1.2,1.6))*.5 + noise(p.xz*5.)*.3 + noise(p.xz*vec2(90., 60.))*.2;
    c *= .97 + .06*g;
    // the carpet's own thickness throws a thin shadow
    float zc = clamp(p.z, uFlat0, uRoll);
    vec2 e = vec2(max(abs(p.x - .06) - 5., 0.), p.z - .05 - zc);
    c *= 1. - .42 * exp(-length(e) * 7.) - .12 * exp(-length(e) * 1.1);
    float s = rollShade(p);
    c *= mix(.4, 1., s);
    float edge = length(vec2(max(abs(p.x) - 5.02, 0.), p.z - clamp(p.z, uFlat0 - .4, uRoll)));
    c += uTint * (.085 * exp(-edge * 2.6) + .22 * exp(-edge * 16.)) * step(5.0, abs(p.x) + step(p.z, -.4) * 9.);
    o = vec4(pow(c, vec3(1./2.2)), 1.);
  }`;

  const MESH = `${HEAD} ${VIEW}
  layout(location=0) in vec2 a; out vec2 rug; out vec3 pos, nor, tan_; out float coil;
  uniform float uRoll, uRad, uLen, uFlat0, uWave;
  void main(){
    float x = (a.x - .5) * ${W}.;
    float s, y = ${LIFT}; vec3 p; coil = 0.;
    if (a.y <= 1.) {
      s = mix(uFlat0, uRoll, a.y);
      float k = (uRoll - s) / max(uRad, .15);
      y += uWave * exp(-k*k*.18) * smoothstep(0., 1.4, k);
      p = vec3(x, y, s); nor = vec3(0,1,0); tan_ = vec3(0,0,1);
    } else {
      float left = min(uLen - uRoll, 2. * PI * uRad * 1.6), arc = (a.y - 1.) * left;
      s = uRoll + arc;
      float r = sqrt(max(uRad*uRad - arc*${TH}/PI, ${(CORE * CORE * 0.5).toFixed(4)}));
      float f = 2.*PI/${TH} * (uRad - r); f = min(f, arc / max(r, .05));
      coil = f;
      p = vec3(x, ${LIFT} + uRad - r*cos(f), uRoll + r*sin(f));
      nor = vec3(0., cos(f), -sin(f)); tan_ = vec3(0., sin(f), cos(f));
    }
    rug = vec2(a.x * ${W}., s); pos = p; gl_Position = project(p);
  }`;

  const WOOL = `${HEAD} ${SUN}
  in vec2 rug; in vec3 pos, nor, tan_; in float coil; out vec4 o;
  uniform vec3 uCam; uniform sampler2D uPat, uWord, uComb, uBlur;
  uniform float uPitch, uMacro, uGain, uCalm, uDone; uniform vec3 uYarn[8]; uniform vec3 uInk, uPath; uniform vec2 uWordBox; uniform int uSteps;
  float value(vec2 r){
    float d = texture(uPat, vec2(r.x / ${W}., r.y / uLen)).r;
    return min(1., pow(d, .42) * uGain);
  }
  float word(vec2 r){ return texture(uWord, vec2(r.x / ${W}., r.y / uLen)).r; }
  float path(vec2 r){ return texture(uWord, vec2(r.x / ${W}., r.y / uLen)).g; }
  float calm(vec2 r){ return texture(uBlur, vec2(r.x / ${W}., r.y / uLen)).r; }
  vec3 ramp(float v){ v = clamp(v, 0., .9999) * 7.; int i = int(v); return mix(uYarn[i], uYarn[min(i+1, 7)], fract(v)); }
  vec2 centre(vec2 id){ return (vec2(id.x - .5 * mod(id.y, 2.), id.y) + .5) * uPitch; }
  // One loop of twisted yarn per knot. Loops lean into the row below, like a real pile.
  float loop_(vec2 q, vec2 id, float fine, float hair){
    vec2 j = h22(id) - .5, c = centre(id);
    vec2 f = q - id - .5 - j * vec2(.16, .2);
    float slant = (h21(id + 7.) - .5) * .7; f = mat2(1., slant, -slant * .5, 1.) * f;
    vec2 a = abs(f) * vec2(1.8, 1.42);
    float d = pow(a.x, 2.3) + pow(a.y, 2.3);
    if (d >= 1.) return 0.;
    float h = pow(1. - d, .42);
    if (fine > 0.) {
      float s = f.y * 1.35 + f.x * 2.4 + j.x, w = f.x * 1.5 - f.y * 2.;
      float ply = abs(sin(PI * s * 1.3));
      h -= fine * .17 * pow(1. - ply, 2.2);
      if (hair > 0.) h += fine * (.1 * (noise(vec2(s * 22. + id.x * 9., w * 3.6 + id.y * 7.)) - .5) + .05 * (noise(vec2(s * 60. - id.y * 5., w * 8.)) - .5));
    }
    h *= .8 + .2 * h21(id * 1.7 + 3.);
    return h * mix(.72, 1., word(c));
  }
  float pile(vec2 q, out vec2 id, float fine, float hair){
    float row = floor(q.y), o = .5 * mod(row, 2.);
    id = vec2(floor(q.x + o), row);
    vec2 p = vec2(q.x + o, q.y);
    float h = loop_(p, id, fine, hair);
    if (fine > 0.) {
      float r2 = row + (fract(q.y) > .5 ? 1. : -1.), o2 = .5 * mod(r2, 2.);
      vec2 id2 = vec2(floor(q.x + o2), r2);
      float h2 = loop_(vec2(q.x + o2, q.y), id2, fine, hair) * .97;
      if (h2 > h) { h = h2; id = id2; }
    }
    return max(h, .05);
  }
  void main(){
    vec3 V = normalize(uCam - pos);
    vec3 N = normalize(nor), B = normalize(tan_), T = vec3(1,0,0);
    vec2 q = rug / uPitch;
    float px = max(length(dFdx(q)), length(dFdy(q)));
    float near = smoothstep(.62, .3, px), fine = smoothstep(.12, .035, px);
    bool back = dot(V, N) < 0.;
    vec3 col; float light; vec3 n = N; float ao = 1., self = 1.;
    if (back) {
      // underside: flat weave, the pattern shows through faintly as it does on real carpets
      vec2 id = floor(q); vec2 f = fract(q) - .5;
      float v = value((id + .5) * uPitch);
      col = mix(vec3(.12,.11,.11), ramp(clamp(v * 1.04 + .05, 0., 1.)) * 1.15, .9);
      float rib = .5 + .5*cos(f.y*2.*PI), warp = .5 + .5*cos(f.x*2.*PI + PI * mod(id.y, 2.));
      col *= mix(1., .62 + .6*rib*(.55 + .45*warp), near) * (.9 + .2*h21(id));
      n = normalize(-N + near * vec3(0., 0., sin(f.y * 2. * PI)) * .22); ao = mix(.2, 1., smoothstep(-.8, .7, -N.y));
      light = max(dot(n, L), 0.);
      float top = pow(max(dot(-N, normalize(vec3(-.1, .86, -.5))), 0.), 3.);
      col *= (.16 + .9 * light + 1.1 * top) * ao * (.45 + .8 * pane(pos)); col += uTint * .05 * pow(1. - abs(N.y), 3.);
      float rim = pow(1. - max(dot(n, V), 0.), 3.); col += rim * .06;
    } else {
      vec3 vt = vec3(dot(V, T), dot(V, B), max(dot(V, N), .3));
      vec2 id = floor(q + vec2(.5 * mod(floor(q.y), 2.), 0.)), g; float h = .8; vec2 pt = q;
      if (near > 0.) {
        vec2 step_ = vt.xy / vt.z * .8; float lo = 1., hi = 1.; int k = uSteps;
        for (int i = 1; i <= k; i++) {
          hi = 1. - float(i) / float(k);
          pt = q - step_ * (1. - hi);
          h = pile(pt, id, fine, 0.);
          if (h >= hi) break;
          lo = hi;
        }
        for (int i = 0; i < 4; i++) {
          float m = .5 * (lo + hi); pt = q - step_ * (1. - m);
          h = pile(pt, id, fine, 0.); if (h >= m) hi = m; else lo = m;
        }
        float e = mix(.11, .02, fine); if (fine > 0.) h = pile(pt, id, fine, 1.);
        float hx = pile(pt + vec2(e, 0.), g, fine, 1.), hy = pile(pt + vec2(0., e), g, fine, 1.);
        vec2 gr = clamp(vec2(h - hx, h - hy) / e, -2.5, 2.5);
        n = normalize(vec3(gr.x, 1., gr.y) * vec3(near, 1., near) * vec3(.9, 1., .9));
        n = normalize(T * n.x + N * n.y + B * n.z);
        ao = mix(1., mix(mix(.5, .24, fine), 1.06, smoothstep(.05, .85, h)), near);
        if (fine > 0.) {
          vec3 lt = vec3(dot(L, T), dot(L, B), dot(L, N)); float s = 0.;
          for (int i = 1; i <= 5; i++) { float r = float(i) * .115; float hh = pile(pt + lt.xy / lt.z * r * .8, g, 0., 0.); s = max(s, (hh - h - r) * 5.); }
          self = mix(1., 1. - .75 * clamp(s, 0., 1.), fine);
        }
      }
      vec2 c = centre(id);
      if (near <= 0.) c = rug;
      float v = value(mix(rug, c, near));
      float cm = calm(c); v *= 1. - .62 * cm * uCalm;
      float dith = (h21(id * 1.31 + 11.) - .5) * near;
      vec3 stepped = uYarn[int(clamp(floor(v * 7. + .5 + dith * .85), 0., 7.))];
      col = mix(ramp(v), stepped, near);
      float w = word(c); float on = mix(w, step(.5, w), near);
      col = mix(col, uInk, on);
      // the path: bright as far as the learner has come, quiet after that
      float way = path(c); way = mix(way, step(.5, way), near);
      col = mix(col, mix(uPath, mix(uInk, uTint * 1.4, .55), smoothstep(uDone + .05, uDone - .05, c.y)), way);
      // hand-dyed wool never matches from batch to batch
      col *= .95 + .1 * noise(vec2(c.x * .15, c.y * 2.6)) ;
      col *= 1. + (h21(id + 40.) - .5) * .2 * near;
      if (fine > 0.) {
        col *= 1. + (noise(pt * vec2(30., 14.)) - .5) * .3 * fine;
        // stray fibres
        for (int i = 0; i < 3; i++) {
          float fi = float(i); vec2 r = pt * (1.3 + fi * .5) + fi * 17.; float a = noise(r * .7) * 7. + fi * 2.;
          vec2 dir = vec2(cos(a), sin(a)); float l = abs(fract(dot(r, dir) * 2.3 + noise(r * 2.) * .7) - .5);
          col = mix(col, col * 1.5 + .05, fine * .5 * smoothstep(.035, 0., l) * smoothstep(.5, .75, noise(r * 1.7 + 5.)));
        }
      }
      vec2 lean = texture(uComb, rug / vec2(${W}., uLen)).xy;
      float wrap = mix(max(dot(n, L), 0.), dot(n, L) * .5 + .5, .45);
      float lit = pane(pos);
      vec3 sun = vec3(1.16, 1.12, 1.06) * (.10 + 1.12 * lit), sky = vec3(.40, .42, .46) * (.25 + .75 * lit);
      float shade = rollShade(pos);
      vec3 li = sun * wrap * self * shade + sky * (.42 + .2 * n.y);
      li *= 1. + 1.1 * dot(lean, vec2(.55, .8)) * (1. - .4 * uMacro);
      float sheen = pow(1. - clamp(dot(n, V), 0., 1.), 2.5);
      col = col * li * ao + col * sheen * .32 + sheen * .025;
      col *= mix(1., 1.16, 1. - near);
      if (coil < .001) { float k = (uRoll - rug.y) / max(uRad, .05); if (uRad > .02) col *= 1. - .62 * exp(-k * 1.5); }
      // bound edges
      float ed = min(rug.x, ${W}. - rug.x); col = mix(uTint * .75, col, smoothstep(.03, .075, ed));
    }
    if (coil > .001) col *= mix(1., .5, smoothstep(.35, 0., (pos.y) / max(uRad, .05)));
    if (coil > PI * 1.05 && !back) col *= .35;
    col *= 1.02;
    o = vec4(pow(max(col, 0.), vec3(1./2.2)), 1.);
  }`;

  // Tassels at both ends
  const TASSEL = `${HEAD} ${VIEW}
  layout(location=0) in vec2 a; layout(location=1) in vec4 b; out vec2 q; out vec3 pos; out float id;
  uniform float uEnd, uDirZ, uGrow;
  void main(){
    float t = a.y, r = h11(b.x * 91.7), r2 = h11(b.x * 37.3 + 2.);
    float len = (.46 + .16 * r) * uGrow;
    float bend = (r2 - .5) * .22 * t * t + .03 * sin(t * 9. + r * 20.) * t;
    float w = .042 * (t < .16 ? 1. : 1.05 + .5 * smoothstep(.2, 1., t)) * (1. - .45 * smoothstep(.12, .18, t) * smoothstep(.26, .19, t));
    vec3 p = vec3((b.x - .5) * ${W}. + bend + a.x * w, .06 * (1. - t) + .02 + .05 * r2, uEnd + uDirZ * t * len);
    q = vec2(a.x, t); id = b.x; pos = p; gl_Position = project(p);
  }`;
  const TASSEL_F = `${HEAD} ${SUN}
  in vec2 q; in vec3 pos; in float id; out vec4 o; uniform vec3 uThread;
  void main(){
    float n = sqrt(max(0., 1. - q.x*q.x));
    float f = noise(vec2(q.x * 5. + id * 900., q.y * 3.)) ;
    float cut = smoothstep(.86, 1., q.y + f * .16); if (cut > .5) discard;
    float knot = smoothstep(.22, .12, q.y);
    vec3 c = uThread * (.5 + .45 * n + .3 * (f - .5)) * (1. - .28 * q.x);
    c *= mix(.92, 1.08, knot) * rollShade(pos) * (.12 + 1. * pane(pos));
    o = vec4(pow(c, vec3(1./2.2)), 1.);
  }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const at = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i).name.replace('[0]', ''); at[u] = gl.getUniformLocation(p, u); }
    return { p, at };
  }
  const weave = program(QUAD, WEAVE), comb = program(QUAD, COMB), floor = program(QUAD, FLOOR), wool = program(MESH, WOOL), tassel = program(TASSEL, TASSEL_F);

  function texture(w, h, internal, format, type, data = null, filter = gl.LINEAR) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(tex) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return f; }

  const PW = 512;
  const tauTex = texture(1, ROWS, gl.R32F, gl.RED, gl.FLOAT, null, gl.NEAREST);
  const pat = texture(PW, ROWS, gl.R16F, gl.RED, gl.HALF_FLOAT); const patTo = target(pat);
  const CW = 160, CH = 1280;
  const combs = [0, 1].map(() => { const t = texture(CW, CH, gl.RG16F, gl.RG, gl.HALF_FLOAT); return { t, f: target(t) }; });
  for (const c of combs) { gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  let combAt = 0;
  const wordTex = texture(1, 1, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array([0, 0]));
  const blurTex = texture(1, 1, gl.R8, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));

  // Mesh: flat rows then coil rows, in one grid
  const grid = gl.createVertexArray(); gl.bindVertexArray(grid);
  {
    const rows = FLAT + COIL, pts = new Float32Array((COLS + 1) * (rows + 1) * 2), idx = new Uint32Array(COLS * rows * 6);
    let k = 0;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= COLS; i++) { pts[k++] = i / COLS; pts[k++] = j <= FLAT ? j / FLAT : 1 + (j - FLAT) / COIL; }
    k = 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < COLS; i++) { const a = j * (COLS + 1) + i, b = a + COLS + 1; idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  }
  const TASSELS = 118, SEG = 14;
  const strands = gl.createVertexArray(); gl.bindVertexArray(strands);
  {
    const v = []; for (let i = 0; i <= SEG; i++) v.push(-1, i / SEG, 1, i / SEG);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const b = new Float32Array(TASSELS * 4); for (let i = 0; i < TASSELS; i++) b[i * 4] = (i + 0.5) / TASSELS;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1);
  }
  const empty = gl.createVertexArray();

  const lin = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  // Eight wools per course, from nowhere to almost certain: copper, silver and gold, as on
  // the rest of the site. `path` is the quieter wool of the path and the formulas.
  const LOOKS = {
    beginner: { yarn: ['#101011', '#21181a', '#44241b', '#803d25', '#cf6b41', '#f59c74', '#ffd0b5', '#fff6f0'], tint: '#ff8148', path: '#a5a19e' },
    intermediate: { yarn: ['#0f1012', '#17191d', '#272b31', '#434a54', '#73808f', '#a9b7c6', '#dbe4ed', '#ffffff'], tint: '#9fbcd8', path: '#c3ccd6' },
    advanced: { yarn: ['#111010', '#211a12', '#442d10', '#865012', '#d98c1c', '#fdbe48', '#ffe2a0', '#fff9ec'], tint: '#ffac2a', path: '#a9a59b' },
  };
  const look = { ...LOOKS.beginner, ink: '#f4f4f1', floor: '#18181a', thread: '#d9d6d0' };
  const state = { len: 40, knots: 300, x0: 0.5, sigma: 0.03, box: [1, 1], done: 0 };

  function setTau(fn) {
    const d = new Float32Array(ROWS); for (let i = 0; i < ROWS; i++) d[i] = fn((i + 0.5) / ROWS * state.len);
    gl.bindTexture(gl.TEXTURE_2D, tauTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, ROWS, 0, gl.RED, gl.FLOAT, d);
  }
  function setStart(x0) {
    state.x0 = x0;
    const modes = Math.min(90, Math.ceil(2.4 / (Math.PI * state.sigma)));
    let norm = 0; for (let n = 1; n <= modes; n++) norm += Math.exp(-((n * Math.PI * state.sigma) ** 2)) * Math.sin(n * Math.PI * x0) ** 2;
    gl.disable(gl.DEPTH_TEST); gl.useProgram(weave.p); gl.bindFramebuffer(gl.FRAMEBUFFER, patTo); gl.viewport(0, 0, PW, ROWS); gl.bindVertexArray(empty);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tauTex);
    gl.uniform1i(weave.at.uTau, 0); gl.uniform1f(weave.at.uX0, x0); gl.uniform1f(weave.at.uSig, state.sigma); gl.uniform1f(weave.at.uNorm, 1 / norm); gl.uniform1i(weave.at.uModes, modes);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // `sharp` holds letters in red and the path in green. `soft` is a blurred copy that
  // quietens the pattern behind them.
  function setWords(sharp, soft) {
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.bindTexture(gl.TEXTURE_2D, wordTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, sharp);
    gl.bindTexture(gl.TEXTURE_2D, blurTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, soft);
  }

  /* ---------- Camera ---------- */
  const cam = { p: [0, 10, 10], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], tan: [1, 1], shift: [0, 0] };
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  // Looks at (x, z) on the floor from `dist` away, `pitch` degrees above it
  function aim({ x = 0, z = 0, dist = 20, pitch = 66, yaw = 0, fov = 26, shift = [0, 0] }) {
    const a = pitch * Math.PI / 180, y = yaw * Math.PI / 180;
    cam.p = [x + Math.sin(y) * Math.cos(a) * dist, Math.sin(a) * dist, z + Math.cos(y) * Math.cos(a) * dist];
    cam.f = unit(sub([x, 0, z], cam.p)); cam.r = unit([Math.cos(y), 0, -Math.sin(y)]); cam.u = cross(cam.r, cam.f);
    const t = Math.tan(fov * Math.PI / 360); cam.tan = [t * api.aspect, t]; cam.shift = shift;
  }
  function screen(x, z, y = 0.08) {
    const v = sub([x, y, z], cam.p), d = dot(v, cam.f);
    return [(dot(v, cam.r) / d / cam.tan[0] + cam.shift[0]) * 0.5 + 0.5, 0.5 - (dot(v, cam.u) / d / cam.tan[1] + cam.shift[1]) * 0.5, d];
  }
  function ground(sx, sy) {
    const nx = sx * 2 - 1 - cam.shift[0], ny = 1 - sy * 2 - cam.shift[1];
    const d = cam.f.map((v, i) => v + cam.r[i] * nx * cam.tan[0] + cam.u[i] * ny * cam.tan[1]);
    if (d[1] > -0.02) return null; const t = -cam.p[1] / d[1]; return [cam.p[0] + d[0] * t, cam.p[2] + d[2] * t];
  }

  /* ---------- Frame ---------- */
  let quality = 1, sharp = 1.75;
  // Close up, each loop is large and costly, so fewer pixels do. The switch happens mid-zoom.
  function close(on) { const want = on ? 1.25 : 1.75; if (want !== sharp) { sharp = want; resize(); } }
  function resize() {
    const box = canvas.getBoundingClientRect(); if (!box.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, sharp) * quality;
    const w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    api.aspect = box.width / box.height; api.width = box.width; api.height = box.height;
  }
  let sumMs = 0, countMs = 0;
  // Half a second of frames decides, so one hitch never costs sharpness
  function judge(ms) {
    if (ms > 120) return; sumMs += ms; if (++countMs < 40) return;
    const mean = sumMs / countMs; sumMs = countMs = 0;
    if (mean > 21 && quality > 0.45) { quality *= 0.82; resize(); }
  }

  function view(at) {
    gl.uniform3fv(at.uCam, cam.p); gl.uniform3fv(at.uR, cam.r); gl.uniform3fv(at.uU, cam.u); gl.uniform3fv(at.uF, cam.f);
    gl.uniform2fv(at.uTan, cam.tan); gl.uniform2fv(at.uShift, cam.shift);
  }
  const brush = { from: null, to: null, dir: [0, 0] };
  function stroke(from, to, dir) { brush.from = from; brush.to = to; brush.dir = dir; }

  function draw(s) {
    const { len } = state, dt = s.dt || 0;
    // pile relaxes slowly after being brushed
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty); gl.useProgram(comb.p);
    const src = combs[combAt], dst = combs[1 - combAt];
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, CW, CH);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t);
    const b = brush.from ? brush : { from: [-9, -9], to: [-9, -9], dir: [0, 0] };
    gl.uniform1i(comb.at.uTex, 0); gl.uniform4f(comb.at.uSeg, ...b.from, ...b.to); gl.uniform2fv(comb.at.uDir, b.dir);
    gl.uniform2f(comb.at.uSize, W, len); gl.uniform1f(comb.at.uFade, Math.exp(-dt * 0.22)); gl.uniform1f(comb.at.uWide, s.brush || 0.42);
    gl.drawArrays(gl.TRIANGLES, 0, 3); combAt = 1 - combAt; brush.from = null;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    const roll = Math.min(s.roll, len), rad = roll >= len ? 0 : Math.sqrt(CORE * CORE + (len - roll) * TH / Math.PI) * Math.min(1, (len - roll) * 2);
    const flat0 = 0;
    const sun = (at) => { gl.uniform1f(at.uRoll, roll); gl.uniform1f(at.uRad, rad); gl.uniform1f(at.uLen, len); gl.uniform1f(at.uTime, s.time); gl.uniform1f(at.uDay, s.day || 0); gl.uniform1f(at.uReach, s.reach || 5.4); gl.uniform3fv(at.uFloor, lin(look.floor)); gl.uniform3fv(at.uTint, lin(look.tint)); };

    gl.useProgram(floor.p); view(floor.at); sun(floor.at); gl.uniform1f(floor.at.uFlat0, flat0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);

    gl.useProgram(wool.p); const at = wool.at; view(at); sun(at);
    [[0, pat], [1, wordTex], [2, combs[combAt].t], [3, blurTex]].forEach(([i, t]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform1i(at.uPat, 0); gl.uniform1i(at.uWord, 1); gl.uniform1i(at.uComb, 2); gl.uniform1i(at.uBlur, 3);
    gl.uniform1f(at.uFlat0, Math.max(0, s.from || 0)); gl.uniform1f(at.uWave, s.wave || 0);
    gl.uniform1f(at.uPitch, W / state.knots); gl.uniform1f(at.uDone, state.done); gl.uniform1f(at.uMacro, s.macro || 0);
    gl.uniform1f(at.uGain, s.gain || 1.35); gl.uniform1f(at.uCalm, 1); gl.uniform1i(at.uSteps, quality < 0.6 ? 6 : 9);
    gl.uniform3fv(at.uYarn, look.yarn.flatMap(lin)); gl.uniform3fv(at.uInk, lin(look.ink)); gl.uniform3fv(at.uPath, lin(look.path));
    gl.bindVertexArray(grid); gl.drawElements(gl.TRIANGLES, COLS * (FLAT + (rad > 0 ? COIL : 0)) * 6, gl.UNSIGNED_INT, 0);

    gl.useProgram(tassel.p); view(tassel.at); sun(tassel.at); gl.uniform3fv(tassel.at.uThread, lin(look.thread)); gl.bindVertexArray(strands);
    for (const [end, dir, grow] of [[0, -1, 1], [len, 1, Math.min(1, Math.max(0, (s.roll - len) * 3))]]) {
      if (grow <= 0) continue;
      gl.uniform1f(tassel.at.uEnd, end); gl.uniform1f(tassel.at.uDirZ, dir); gl.uniform1f(tassel.at.uGrow, grow);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, TASSELS);
    }
  }

  const api = { W, LOOKS, maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE), canvas, gl, state, look, aspect: 1.6, width: 1440, height: 900, setTau, setStart, setWords, aim, screen, ground, resize, draw, judge, stroke, close, lift: LIFT, radius: (roll) => Math.sqrt(CORE * CORE + Math.max(0, state.len - roll) * TH / Math.PI), get quality() { return quality; } };
  resize();
  return api;
  }
})();
