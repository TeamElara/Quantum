'use strict';

// The roadmap: solid steps climbing across the screen, lit like a small stage set.
//
// The camera is orthographic, so a page can say where on screen each step should be and
// line its text up with it. Steps are a distance field, marched once and then refined for
// a few frames until the edges are clean. After that only pins, flags, the person and the
// dotted path are redrawn, so a page at rest costs very little.
const Steps = (() => {
  const canvas = document.querySelector('#steps');
  let gl = null;
  let failed = false;
  let P = null;
  let base = null;
  let settled = 0;          // how many frames have been averaged
  let scene = null;
  let began = 0;
  let quality = 1;
  let coarse = false;
  const MAX = 5;
  const REFINE = 28;

  const YAW = Math.PI / 4;
  const PITCH = (34 * Math.PI) / 180;
  const C = [Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH)];
  const R = [Math.cos(YAW), 0, -Math.sin(YAW)];
  const U = [C[1] * R[2] - C[2] * R[1], C[2] * R[0] - C[0] * R[2], C[0] * R[1] - C[1] * R[0]];
  const AWAY = [-Math.sin(YAW), 0, -Math.cos(YAW)];

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  #define PI 3.14159265359
  #define TAU 6.28318530718
  uniform vec3 uR, uU, uC; uniform vec2 uHalf, uMiddle; uniform float uTime;
  vec3 film(vec3 x){ x *= .92; return pow(clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.), vec3(1. / 2.2)); }
  `;
  const QUAD = `${HEAD}
  out vec2 uv;
  void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

  const SOLID = `${HEAD}
  in vec2 uv; out vec4 o;
  uniform vec2 uJitter;
  uniform int uCount, uRibbon;
  uniform vec4 uStep[${MAX}];     // x, z, height of the top, half width
  uniform vec3 uTint[${MAX}];
  uniform vec4 uPost[${MAX * 2}]; // things standing on the steps: foot, height. They cast shade
  uniform int uPosts;
  uniform vec4 uLamp[${MAX}];     // glowing pins
  uniform vec3 uDark, uMid, uGlow; uniform float uFadeOut;

  float box(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
  float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h*h*k*.25; }
  float ribbon(vec3 p, vec4 a, vec4 b){
    vec2 d = b.xy - a.xy; float L = length(d); d /= L;
    vec2 q = p.xz - a.xy;
    float s = clamp(dot(q, d) / L, 0., 1.);
    float bend = .26 * sin(TAU * s) * smoothstep(0., .2, s) * smoothstep(1., .8, s);
    float l = dot(q, vec2(-d.y, d.x)) - bend;
    float slope = .26 * TAU * cos(TAU * s) / L;
    float side = abs(l) / sqrt(1. + slope * slope) - .15;
    float top = mix(a.z, b.z, smoothstep(.28, .72, s)) - .004;
    vec2 e = vec2(max(side, max(-dot(q, d), dot(q, d) - L)), p.y - top) + .05;
    return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - .05;
  }
  float map(vec3 p){
    float d = 1e5;
    for (int i = 0; i < uCount; i++) { vec4 b = uStep[i]; d = min(d, box(p - vec3(b.x, (b.z - 1.) * .5, b.y), vec3(b.w, (b.z + 1.) * .5, b.w), .07)); }
    if (uRibbon == 1) for (int i = 0; i < uCount - 1; i++) d = smin(d, ribbon(p, uStep[i], uStep[i + 1]) , .16);
    return d;
  }
  vec3 normalOf(vec3 p){ vec2 e = vec2(.002, -.002); return normalize(e.xyy*map(p+e.xyy) + e.yyx*map(p+e.yyx) + e.yxy*map(p+e.yxy) + e.xxx*map(p+e.xxx)); }
  float shadow(vec3 ro, vec3 rd, float k){
    float s = 1., t = .02;
    for (int i = 0; i < 30; i++) { float h = map(ro + rd * t); s = min(s, .5 + .5 * h * k / t); if (s < 0. || t > 4.5) break; t += clamp(h * .9, .02, .3); }
    s = clamp(s, 0., 1.); return s * s * (3. - 2. * s);
  }
  float post(vec3 ro, vec3 rd, vec3 a, vec3 b, float r, float k){
    vec3 ba = b - a, oa = ro - a;
    float oad = dot(oa, rd), dba = dot(rd, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
    vec2 th = vec2(-oad * baba + dba * oaba, oaba - oad * dba) / (baba - dba * dba);
    th.x = max(th.x, .0001); th.y = clamp(th.y, 0., 1.);
    float d = length(a + ba * th.y - ro - rd * th.x) - r;
    float s = clamp(k * d / th.x + .5, 0., 1.); return s * s * (3. - 2. * s);
  }
  float corners(vec3 p, vec3 n){ float a = 0., w = 1.; for (int i = 1; i < 6; i++) { float h = float(i) * .075; a += w * max(h - min(map(p + n * h), (p + n * h).y), 0.); w *= .68; } return clamp(1. - 1.5 * a, 0., 1.); }

  void main(){
    vec2 s = (uv * 2. - 1.) + uJitter;
    vec3 ro = uC * 24. + uR * (s.x * uHalf.x + uMiddle.x) + uU * (s.y * uHalf.y + uMiddle.y);
    vec3 rd = -uC;
    vec2 g = uv;
    // the studio wall and floor are one sweep of colour, brightest at the top right
    float rise = clamp(g.x * .52 + g.y * .62 - .06, 0., 1.);
    vec3 wall = mix(uDark, uMid, smoothstep(.16, 1.02, rise));
    wall += uGlow * pow(clamp(1. - length((g - vec2(1.04, 1.02)) * vec2(1., .9)) * 1.06, 0., 1.), 2.4);
    wall *= mix(1., smoothstep(0., .3, g.y) * smoothstep(1., .55, g.y) * smoothstep(0., .22, g.x) * smoothstep(1., .72, g.x), uFadeOut);

    float end = ro.y / uC.y, t = max(end - 9., 0.), hit = 0.;
    for (int i = 0; i < 130; i++) {
      float h = map(ro + rd * t);
      if (h < .0008) { hit = 1.; break; }
      t += h * .82;
      if (t > end) break;
    }
    vec3 key = normalize(uR * .74 + vec3(0., .92, 0.) + vec3(-.707, 0., -.707) * .42);
    vec3 p = ro + rd * (hit > .5 ? t : end);
    vec3 n = hit > .5 ? normalOf(p) : vec3(0., 1., 0.);
    vec3 q = p + n * .004;
    float open = shadow(q, key, 5.);
    float thin = 1.;
    for (int i = 0; i < uPosts; i++) { vec4 a = uPost[i]; thin *= mix(1., post(q, key, a.xyz + vec3(0., .02, 0.), a.xyz + vec3(0., a.w, 0.), .035, 9.), .75); }
    float ao = corners(p, n);
    vec3 col; float id = 0.;
    if (hit > .5) {
      float best = 1e5; vec3 tint = uTint[0];
      vec3 sum = vec3(0.); float w = 0.;
      for (int i = 0; i < uCount; i++) {
        vec4 b = uStep[i]; float d = max(length(max(abs(p.xz - b.xy) - b.w, 0.)), 0.);
        if (d < best) { best = d; id = float(i + 1); }
        float k = 1. / (.02 + d * d * d); sum += uTint[i] * k; w += k;
      }
      tint = sum / w;
      float sun = max(dot(n, key), 0.) * open * thin;
      float up = n.y * .5 + .5;
      float right = clamp(dot(n, uR) * .5 + .5, 0., 1.);
      vec3 amb = mix(uDark * 1.6 + tint * .05, (uMid + uGlow * .5) * .75 + .10, up * .6 + right * .4);
      float fres = pow(1. - clamp(dot(n, uC), 0., 1.), 4.);
      col = tint * (amb * ao * 1.25 + vec3(1., .96, .92) * sun * 1.25);
      col += (uGlow + .12) * fres * right * .9 * ao;
      col += vec3(1., .97, .93) * pow(max(dot(reflect(rd, n), key), 0.), 26.) * .16 * open;
      if (best > .001) id = 0.;
    } else {
      col = wall * mix(.34, 1., open * thin) * mix(.55, 1., ao);
    }
    for (int i = 0; i < ${MAX}; i++) {
      vec4 l = uLamp[i]; if (l.w <= 0.) continue;
      vec3 v = l.xyz - p; float d2 = dot(v, v);
      col += (hit > .5 ? uTint[min(i, uCount - 1)] : wall * 1.6 + .03) * vec3(1., .66, .36) * l.w * max(dot(n, normalize(v)), 0.) * .10 / (d2 + .035);
    }
    o = vec4(col, id);
  }`;

  // The settled picture, plus a lift in brightness on the step being looked at
  const SHOW = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform float uHeat[${MAX}]; uniform float uIn;
  void main(){
    vec4 c = texture(uTex, uv);
    float id = floor(c.a + .5);
    float k = 0.; for (int i = 0; i < ${MAX}; i++) if (abs(id - float(i + 1)) < .1 && abs(c.a - id) < .06) k = uHeat[i];
    vec3 col = film(c.rgb * (1. + .42 * k) * uIn);
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    o = vec4(col + (n - .5) * .016, 1.);
  }`;

  // Dots from step to step. The ones already walked are lit, and a pulse runs up them.
  const PATH = `${HEAD}
  uniform vec3 uFrom[${MAX}]; uniform int uLegs, uEach; uniform float uPx, uDone, uGrow; uniform vec3 uBright;
  out vec4 c;
  void main(){
    int leg = gl_VertexID / uEach; float f = (float(gl_VertexID % uEach) + .5) / float(uEach);
    vec3 a = uFrom[leg], b = uFrom[leg + 1];
    vec3 p = mix(a, b, f) + vec3(0., .30 * 4. * f * (1. - f) + .03, 0.);
    vec2 s = (vec2(dot(p, uR), dot(p, uU)) - uMiddle) / uHalf;
    float at = float(leg) + f;
    float lit = step(at, uDone);
    float pulse = exp(-pow(fract(at / float(uLegs) - uTime * .16) * float(uLegs) * 1.4, 2.) * 3.);
    gl_Position = vec4(s, 0., 1.);
    gl_PointSize = uPx * (1. + .5 * pulse) * step(at, uGrow);
    c = vec4(mix(vec3(1.), uBright, lit * .6), mix(.42 + .5 * pulse, 1., lit));
  }`;
  const PATH_F = `${HEAD}
  in vec4 c; out vec4 o;
  void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = c.a * smoothstep(1., .7, d); o = vec4(c.rgb * a, a); }`;

  /* Pins, flags and the person, each in its own small window */
  const THING = `${HEAD}
  uniform vec3 uFoot; uniform float uScale; uniform vec4 uBox;
  out vec2 at;
  void main(){
    vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    at = mix(uBox.xy, uBox.zw, p);
    vec2 s = vec2(dot(uFoot, uR), dot(uFoot, uU)) + at * uScale;
    gl_Position = vec4((s - uMiddle) / uHalf, 0., 1.);
  }`;
  const THING_F = `${HEAD}
  in vec2 at; out vec4 o;
  uniform int uKind; uniform float uTurn, uUnit, uHot, uPhase; uniform vec3 uGlow;
  ${PERSON}
  float pin(vec3 p){
    p.y -= .06 + .03 * sin(uTime * 1.6 + uPhase) + .05 * uHot;
    vec2 q = p.xy - vec2(0., .62);
    float r = .24;
    float head = length(q) - r;
    float cone = max(dot(vec2(abs(p.x), p.y), vec2(.922, -.387)), max(p.y - .527, -p.y));
    float d2 = smin(head, cone, .05);
    d2 = max(d2, -(length(q) - .125));
    vec2 w = vec2(d2, abs(p.z) - .055) + .035;
    float d = length(max(w, 0.)) + min(max(w.x, w.y), 0.) - .035;
    return min(d, length(vec3(q, p.z)) - .062);
  }
  float flag(vec3 p){
    float d = cap(p, vec3(0., 0., 0.), vec3(0., 1.32, 0.), .017, .015);
    d = min(d, length(p - vec3(0., 1.33, 0.)) - .032);
    float w = clamp(p.x / .56, 0., 1.);
    float z = w * (.05 * sin(p.x * 9. - uTime * 3.2 + uPhase) + .02 * sin(p.x * 17. - uTime * 5.));
    vec3 q = abs(vec3(p.x - .29, p.y - 1.11 - .015 * sin(p.x * 7. - uTime * 2.6), p.z - z)) - vec3(.27, .17, .002);
    float cloth = length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .008;
    cloth = max(cloth, (p.x - .43 - abs(p.y - 1.11)) * .7);
    return min(d, cloth * .7);
  }
  float thing(vec3 p){ return uKind == 0 ? pin(p) : uKind == 1 ? flag(p) : whole(p); }
  void main(){
    float ct = cos(uTurn), st = sin(uTurn);
    mat3 turn = mat3(ct, 0., -st, 0., 1., 0., st, 0., ct);
    vec3 rd = turn * -uC;
    vec3 ro = turn * (uC * 3. + uR * at.x + uU * at.y);
    float t = 0., best = 1e5, seen = 0.;
    for (int i = 0; i < 90; i++) { float d = thing(ro + rd * t); if (d / uUnit < best) { best = d / uUnit; seen = t; } if (d < .0006) { best = 0.; seen = t; break; } t += d * .8; if (t > 7.) break; }
    float cover = smoothstep(1.2, .3, best);
    vec3 col = vec3(0.);
    if (cover > 0.) {
      vec3 p = ro + rd * seen; vec2 e = vec2(.003, -.003);
      vec3 n = normalize(e.xyy*thing(p+e.xyy) + e.yyx*thing(p+e.yyx) + e.yxy*thing(p+e.yxy) + e.xxx*thing(p+e.xxx));
      vec3 key = turn * normalize(uR * .74 + vec3(0., .92, 0.) + vec3(-.707, 0., -.707) * .42);
      vec3 right = turn * uR;
      float sun = max(dot(n, key), 0.), fres = pow(1. - clamp(dot(n, -rd), 0., 1.), 3.);
      float wrap = dot(n, right) * .5 + .5;
      if (uKind == 0) {
        float core = 1. - smoothstep(.06, .075, length(p.xy - vec2(0., .68 + .03 * sin(uTime * 1.6 + uPhase) + .05 * uHot)));
        vec3 a = mix(vec3(.90, .20, .045), vec3(1., .47, .13), smoothstep(.05, .85, p.y));
                col = a * (.40 + .62 * sun + .3 * wrap) + fres * vec3(1., .62, .36) * .4;
        col = mix(col, vec3(2.6, 2.0, 1.4), core);
        col *= 1. + .4 * uHot;
      } else if (uKind == 1) {
        float cloth = step(.03, p.x);
        col = mix(vec3(.62), vec3(.96, .95, .93), cloth) * (.42 + .8 * sun + .25 * wrap);
      } else {
        float wool = step(scarf(p), body(p));
        vec3 a = mix(vec3(.030, .036, .046), vec3(.78, .16, .06), wool);
        if (p.y > 1.52) a = mix(a, vec3(.045, .03, .022), 1. - wool);
        col = a * (.35 + 1.6 * sun + .5 * wrap) + (uGlow + .25) * fres * wrap * .55;
      }
    }
    vec3 lit = film(col);
    // a soft light round each pin
    float halo = uKind == 0 ? exp(-dot(at - vec2(0., .56), at - vec2(0., .56)) * 9.) * (.20 + .25 * uHot) : 0.;
    o = vec4(lit * cover + vec3(1., .55, .28) * halo * (1. - cover), cover);
  }`;

  /* ---------- Set-up ---------- */
  function build(vs, fs) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    return { program, at: {} };
  }
  function check(p) {
    if (gl.getProgramParameter(p.program, gl.LINK_STATUS)) return;
    throw new Error(gl.getAttachedShaders(p.program).map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(p.program));
  }
  const loc = (p, name) => (name in p.at ? p.at[name] : (p.at[name] = gl.getUniformLocation(p.program, name)));

  function open() {
    if (gl || failed || !canvas) return Boolean(gl);
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) { failed = true; gl = null; return false; }
    try {
      P = { solid: build(QUAD, SOLID), show: build(QUAD, SHOW), path: build(PATH, PATH_F), thing: build(THING, THING_F) };
      Object.values(P).forEach(check);
    } catch (error) { console.info('Steps', error.message); failed = true; gl = null; return false; }
    gl.bindVertexArray(gl.createVertexArray());
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); failed = true; gl = null; api.onlost?.(); });
    return true;
  }

  function resize() {
    if (!gl) return false;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, 2) * quality;
    const full = [Math.max(2, Math.round(w * ratio)), Math.max(2, Math.round(h * ratio))];
    if (canvas.width !== full[0] || canvas.height !== full[1]) [canvas.width, canvas.height] = full;
    const [W, H] = full.map((v) => Math.max(2, Math.round(v * (coarse ? 0.62 : 1))));
    if (base && base.w === W && base.h === H) return false;
    if (base) { gl.deleteTexture(base.tex); gl.deleteFramebuffer(base.fb); }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    base = { tex, fb, w: W, h: H };
    settled = 0;
    return true;
  }

  /* A page describes its steps in CSS pixels from the top left of the canvas:
     steps: [{ x, y, tall, tint, wide }], unit: pixels per unit of length, ribbon, look: { dark, mid, glow, fade },
     things: [{ on, kind: 'pin' | 'flag' | 'person', shift: [right, away], scale }], done: legs already walked */
  function set(next, { rise = true } = {}) {
    if (!gl) return;
    resize();
    scene = next;
    settled = 0;
    if (rise) began = 0;
  }

  const add = (...v) => v.reduce((a, b) => a.map((x, i) => x + b[i]));
  const times = (v, k) => v.map((x) => x * k);
  const ease = (t) => { const x = Math.min(1, Math.max(0, t)); return 1 - (1 - x) ** 3; };

  // Where the top of each step is, once it has risen by `up` (0 to 1)
  function places(up) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return scene.steps.map((s, i) => {
      const X = (s.x - w / 2) / scene.unit;
      const Y = (h / 2 - s.y) / scene.unit;
      const foot = add(times(R, X), times(AWAY, (Y - s.tall * Math.cos(PITCH)) / Math.sin(PITCH)));
      const k = ease((up - i * 0.13) / 0.62);
      return { foot, top: s.tall * k - (1 - k) * 0.12, up: k, half: (s.wide || 1) / 2 };
    });
  }

  function view(p) {
    gl.useProgram(p.program);
    gl.uniform3fv(loc(p, 'uR'), R);
    gl.uniform3fv(loc(p, 'uU'), U);
    gl.uniform3fv(loc(p, 'uC'), C);
    gl.uniform2f(loc(p, 'uHalf'), canvas.clientWidth / 2 / scene.unit, canvas.clientHeight / 2 / scene.unit);
    gl.uniform2f(loc(p, 'uMiddle'), 0, 0);
  }
  const halton = (i, b) => { let f = 1; let r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const standing = (thing, at) => add(at.foot, [0, at.top, 0], times(R, thing.shift?.[0] || 0), times(AWAY, thing.shift?.[1] || 0));
  const KINDS = { pin: { id: 0, box: [-0.75, -0.3, 0.75, 1.35], scale: 0.62, post: 0.5 }, flag: { id: 1, box: [-0.12, -0.1, 0.8, 1.25], scale: 0.62, post: 0.8 }, person: { id: 2, box: [-0.75, -0.25, 0.75, 1.75], scale: 0.44, post: 0.68 } };

  function draw(time, heat, still = false) {
    if (!gl || !scene) return;
    if (!began) began = time - 0.001;
    const up = still ? 9 : (time - began) / 1.5;
    const at = places(up);
    const moving = up < 1.7;
    coarse = moving;
    resize();
    const { look } = scene;
    if (moving) settled = 0;

    /* the solid parts, sharpened a little more every frame until they are clean */
    for (let pass = still ? REFINE : 1; pass > 0 && settled < REFINE; pass--) {
      settled++;
      const p = P.solid;
      view(p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, base.fb);
      gl.viewport(0, 0, base.w, base.h);
      if (settled > 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / settled); gl.blendFuncSeparate(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA, gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } else gl.disable(gl.BLEND);
      gl.uniform2f(loc(p, 'uJitter'), (halton(settled, 2) - 0.5) * 2 / base.w, (halton(settled, 3) - 0.5) * 2 / base.h);
      gl.uniform1i(loc(p, 'uCount'), at.length);
      gl.uniform1i(loc(p, 'uRibbon'), scene.ribbon ? 1 : 0);
      gl.uniform4fv(loc(p, 'uStep'), at.flatMap((a) => [a.foot[0], a.foot[2], a.top, a.half]));
      gl.uniform3fv(loc(p, 'uTint'), scene.steps.flatMap((s) => s.tint));
      const posts = scene.things.filter((t) => at[t.on].up > 0.98).map((t) => [...standing(t, at[t.on]), KINDS[t.kind].post * (t.scale || 1)]);
      gl.uniform1i(loc(p, 'uPosts'), posts.length);
      if (posts.length) gl.uniform4fv(loc(p, 'uPost'), posts.flat());
      const lamps = scene.things.filter((t) => t.kind === 'pin').map((t) => [...add(standing(t, at[t.on]), [0, 0.42 * (t.scale || 1), 0]), at[t.on].up > 0.98 ? 1 : 0]);
      while (lamps.length < MAX) lamps.push([0, 0, 0, 0]);
      gl.uniform4fv(loc(p, 'uLamp'), lamps.flat());
      gl.uniform3fv(loc(p, 'uDark'), look.dark);
      gl.uniform3fv(loc(p, 'uMid'), look.mid);
      gl.uniform3fv(loc(p, 'uGlow'), look.glow);
      gl.uniform1f(loc(p, 'uFadeOut'), look.fade || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    let p = P.show;
    view(p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, base.tex);
    gl.uniform1i(loc(p, 'uTex'), 0);
    gl.uniform1fv(loc(p, 'uHeat'), Array.from({ length: MAX }, (_, i) => heat[i] || 0));
    gl.uniform1f(loc(p, 'uIn'), still ? 1 : Math.min(1, up * 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!scene.ribbon) {
      p = P.path;
      view(p);
      const each = scene.dots || 9;
      gl.uniform1f(loc(p, 'uTime'), still ? 0.3 : time);
      gl.uniform3fv(loc(p, 'uFrom'), at.flatMap((a) => add(a.foot, [0, a.top, 0])));
      gl.uniform1i(loc(p, 'uLegs'), at.length - 1);
      gl.uniform1i(loc(p, 'uEach'), each);
      gl.uniform1f(loc(p, 'uPx'), (scene.unit / 26) * (canvas.height / canvas.clientHeight));
      gl.uniform1f(loc(p, 'uDone'), scene.done || 0);
      gl.uniform1f(loc(p, 'uGrow'), still ? 9 : (up - 0.75) * 5);
      gl.uniform3fv(loc(p, 'uBright'), [1, 0.78, 0.5]);
      gl.drawArrays(gl.POINTS, 0, each * (at.length - 1));
    }

    p = P.thing;
    view(p);
    gl.uniform1f(loc(p, 'uTime'), still ? 1 : time);
    gl.uniform3fv(loc(p, 'uGlow'), look.glow);
    gl.uniform3f(loc(p, 'uElbow'), 0.243, 1.09, 0.034);
    gl.uniform3f(loc(p, 'uWrist'), 0.258, 0.87, -0.022);
    // the furthest first
    for (const t of [...scene.things].sort((a, b) => b.on - a.on)) {
      const step = at[t.on];
      const born = still ? 1 : ease((up - 0.62 - t.on * 0.13) / 0.4);
      if (born <= 0) continue;
      const kind = KINDS[t.kind];
      const size = kind.scale * (t.scale || 1) * (0.2 + 0.8 * born);
      const foot = standing(t, step);
      foot[1] += (1 - born) * 0.5;
      gl.uniform3fv(loc(p, 'uFoot'), foot);
      gl.uniform1f(loc(p, 'uScale'), size);
      gl.uniform4fv(loc(p, 'uBox'), kind.box);
      gl.uniform1i(loc(p, 'uKind'), kind.id);
      gl.uniform1f(loc(p, 'uUnit'), canvas.clientHeight / canvas.height / scene.unit / size);
      gl.uniform1f(loc(p, 'uTurn'), t.kind === 'person' ? 1.05 : -YAW);
      gl.uniform1f(loc(p, 'uHot'), heat[t.on] || 0);
      gl.uniform1f(loc(p, 'uPhase'), t.on * 1.7);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND);
    api.settled = !moving && settled >= REFINE;
  }

  // Slower machines get a softer picture while the steps rise
  const spent = [];
  function judge(ms) {
    if (ms > 250) return;
    spent.push(ms);
    if (spent.length < 24) return;
    const mid = spent.sort((a, b) => a - b)[12];
    spent.length = 0;
    if (mid > 24 && quality > 0.5) { quality = Math.max(0.5, quality * 0.8); resize(); }
  }

  // Copper, silver and gold: the colour of the steps and of the room they stand in
  const LOOKS = {
    beginner: { tint: [0.80, 0.32, 0.15], look: { dark: [0.012, 0.005, 0.004], mid: [0.27, 0.075, 0.034], glow: [1.0, 0.44, 0.24] } },
    intermediate: { tint: [0.48, 0.58, 0.70], look: { dark: [0.005, 0.008, 0.012], mid: [0.072, 0.118, 0.18], glow: [0.56, 0.72, 0.95] } },
    advanced: { tint: [0.86, 0.37, 0.045], look: { dark: [0.012, 0.007, 0.002], mid: [0.24, 0.088, 0.010], glow: [1.0, 0.55, 0.15] } },
    space: { look: { dark: [0.001, 0.002, 0.003], mid: [0.010, 0.030, 0.040], glow: [0.10, 0.07, 0.06], fade: 1 } },
  };

  // The slant of a step's bright side, so a page can write on it: the front top corner is
  // `corner` units below the middle of the top, and FACE is a CSS matrix
  const FACE = [R[0], U[0], 0, Math.cos(PITCH)];
  const corner = -U[0];

  const api = { LOOKS, FACE, corner, canvas, open, set, resize, draw, judge, settled: false, onlost: null };
  return api;
})();
