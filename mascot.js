'use strict';

// Qubit, the cat in the corner. It helps people pick a course by asking what they know
// or what they are preparing for. The answers are a small fixed script, so it is free to
// run, works offline and sends nothing anywhere.
//
// The cat is drawn live in WebGL 2 from a handful of soft shapes. Its eyes hold all three
// course colours at once and settle on one when it has a course to suggest.
(() => {
  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const near = (from, to, rate, dt) => from + (to - from) * (1 - Math.exp(-rate * dt));

  const host = document.createElement('aside');
  host.id = 'mascot';
  host.setAttribute('aria-label', 'Qubit, course helper');
  host.innerHTML = `
    <section class="chat" id="chat" role="dialog" aria-label="Chat with Qubit" hidden>
      <header><strong>Qubit</strong><span id="chat-about">Helps you pick a course</span><button type="button" class="chat-close" aria-label="Close chat"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m3.5 3.5 9 9m0-9-9 9"/></svg></button></header>
      <div class="chat-log" id="chat-log" role="log" aria-live="polite"></div>
      <form class="chat-say" id="chat-say"><label class="sr-only" for="chat-text">Ask Qubit</label><input id="chat-text" autocomplete="off" maxlength="600" placeholder="Or type a question"><button type="submit" aria-label="Send"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M8 13V3M3.5 7.500 8 3l4.500 4.500"/></svg></button></form>
      <p class="chat-small" id="chat-small" hidden>Answers are written by an AI, Claude, and can be wrong.</p>
    </section>
    <button type="button" class="cat" id="cat" aria-expanded="false" aria-controls="chat"><canvas width="400" height="400" aria-hidden="true"></canvas><span class="sr-only">Ask Qubit</span></button>
    <p class="cat-hint" id="cat-hint" hidden>Not sure where to start?</p>`;
  document.body.append(host);
  const chat = host.querySelector('#chat');
  const log = host.querySelector('#chat-log');
  const cat = host.querySelector('#cat');
  const hint = host.querySelector('#cat-hint');
  const canvas = cat.querySelector('canvas');

  /* ---------- Drawing ---------- */
  const VERTEX = `#version 300 es
  out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p * 2. - 1.; gl_Position = vec4(uv, 0., 1.); }`;
  const FRAGMENT = `#version 300 es
  precision highp float; in vec2 uv; out vec4 o;
  uniform float uTime, uLid, uHappy, uTail, uBreath, uSquash, uPeek, uWide, uMix, uPix;
  uniform vec2 uLook, uEar; uniform vec3 uHead, uIris;
  const vec3 COPPER = vec3(1., .34, .16), SILVER = vec3(.58, .78, 1.), GOLD = vec3(1., .56, .09);
  float ell(vec3 p, vec3 r){ float k = length(p / r); return k * (k - 1.) / length(p / (r * r)); }
  float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
  float cone(vec3 p, float a, float b, float h){ vec2 q = vec2(length(p.xz), p.y); float s = (a - b) / h, c = sqrt(1. - s * s), k = dot(q, vec2(-s, c)); if (k < 0.) return length(q) - a; if (k > c * h) return length(q - vec2(0., h)) - b; return dot(q, vec2(c, s)) - a; }
  float add(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
  float cut(float a, float b, float k){ return -add(-a, -b, k); }
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  vec3 toHead(vec3 p){ p -= vec3(0., .30 + uBreath * .012, .02); p.xz *= rot(uHead.x); p.yz *= rot(uHead.y); p.xy *= rot(uHead.z); return p; }
  const vec3 EYE = vec3(.262, .02, .385);
  vec2 onScreen(vec3 q){ q.xy *= rot(-uHead.z); q.yz *= rot(-uHead.y); q.xz *= rot(-uHead.x); q += vec3(0., .30 + uBreath * .012, .02); q.xz /= sqrt(uSquash); q.y = (q.y + 1.15) * uSquash - 1.15; return q.xy; }
  float hair(vec2 p, vec3 a, vec3 b){ vec2 s = onScreen(a), d = onScreen(b) - s; float h = clamp(dot(p - s, d) / dot(d, d), 0., 1.); return smoothstep(uPix * mix(1.8, .9, h), uPix * .2, length(p - s - d * h)); }

  // x: distance, y: which part (1 chrome, 2 eye, 3 nose, 4 paw)
  vec2 scene(vec3 p){
    vec3 b = p; b.y = (b.y + 1.15) / uSquash - 1.15; b.xz *= sqrt(uSquash);
    vec3 q = toHead(b), m = vec3(abs(q.x), q.yz);
    float side = q.x < 0. ? uEar.x : uEar.y;
    float d = ell(q, vec3(.66, .545, .53));
    d = add(d, length(m - vec3(.27, -.17, .27)) - .27, .16);
    d = add(d, length(m - vec3(.085, -.165, .49)) - .125, .07);
    vec3 e = m - vec3(.37, .33, -.03); e.xy *= rot(-.30 - side); e.z *= 1.75;
    float ear = cone(e, .245, .05, .44) * .62;
    vec3 i = e - vec3(0., -.01, .17); ear = cut(ear, -(cone(i, .165, .03, .36) * .62), .05);
    d = add(d, ear, .07);
    d = cut(d, -(length(m - EYE - vec3(0., 0., .03)) - .198), .035);
    // body
    float t = ell(b - vec3(0., -.60, -.10), vec3(.43 + uBreath * .008, .52, .39 + uBreath * .012));
    vec3 h = vec3(abs(b.x), b.yz);
    t = add(t, length(h - vec3(.27, -.90, .02)) - .255, .13);
    t = add(t, cap(h, vec3(.15, -.55, .20), vec3(.155, -1.05, .32), .100), .08);
    t = add(t, ell(h - vec3(.155, -1.085, .385), vec3(.128, .082, .155)), .04);
    vec3 a = vec3(.28, -1.02, -.18), z = vec3(.80 + uTail * .10, -1.02 + abs(uTail) * .03, -.24), y = vec3(.90 + uTail * .22, -.52, -.20), w = vec3(.72 + uTail * .34, -.20 + uTail * .04, -.16);
    float tail = add(add(cap(b, a, z, .085), cap(b, z, y, .082), .16), cap(b, y, w, .078), .14);
    t = add(t, tail, .06);
    d = add(d, t, .10);
    d = max(d, mix(-9., -.60, uPeek) - p.y);
    vec2 r = vec2(d, 1.);
    float eye = length(m - EYE) - .183; if (eye < r.x) r = vec2(eye, 2.);
    float nose = ell(q - vec3(0., -.088, .612), vec3(.056, .038, .030)); if (nose < r.x) r = vec2(nose, 3.);
    if (uPeek > .01) { vec3 g = vec3(abs(p.x), p.yz) - vec3(.40, -.585 - (1. - uPeek) * .5, .46); float paw = add(ell(g, vec3(.155, .105, .17)), ell(g + vec3(0., .05, -.02), vec3(.13, .13, .13)), .05); if (paw < r.x) r = vec2(paw, 4.); }
    return r;
  }
  vec3 normal(vec3 p){ vec2 e = vec2(1., -1.) * .0012; return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x); }
  // A dark studio with three lamps in it, for the chrome to reflect
  vec3 room(vec3 d){
    float az = atan(d.x, d.z);
    vec3 c = mix(vec3(.02, .021, .024), vec3(.20, .21, .23), smoothstep(-.35, .75, d.y));
    c += vec3(1.55, 1.6, 1.68) * smoothstep(.28, .40, d.y) * smoothstep(.98, .72, d.y) * smoothstep(1.15, .75, abs(az + .55));
    c += vec3(.8, .84, .9) * smoothstep(.10, .22, d.y) * smoothstep(.62, .5, d.y) * smoothstep(.34, .22, abs(az - 1.35));
    c += vec3(.34, .35, .38) * smoothstep(-.22, -.62, d.y);
    vec3 tint = mix(vec3(0.), uIris, uMix);
    float s = .9 + .1 * sin(uTime);
    c += mix(COPPER, tint, uMix) * .75 * exp(-pow((az + 1.95) / .16, 2.)) * smoothstep(-.7, -.2, d.y) * smoothstep(.75, .3, d.y) * s;
    c += mix(SILVER, tint, uMix) * .75 * exp(-pow((abs(az) - 3.0) / .20, 2.)) * smoothstep(-.8, -.2, d.y) * smoothstep(.75, .3, d.y) * s;
    c += mix(GOLD, tint, uMix) * .95 * exp(-pow((az - 1.95) / .16, 2.)) * smoothstep(-.7, -.2, d.y) * smoothstep(.75, .3, d.y) * s;
    return c;
  }
  vec3 chrome(vec3 n, vec3 v, float ao){
    vec3 r = reflect(-v, n); float f = pow(1. - max(dot(n, v), 0.), 4.), nv = max(dot(n, v), 0.);
    vec3 film = .5 + .5 * cos(6.283 * (nv * 1.15 + n.y * .35) * vec3(1., 1.21, 1.43) + vec3(0., .5, 1.1));
    vec3 c = room(r) * mix(vec3(.88, .90, .94), .62 + .62 * film, .30) * (.82 + .5 * f);
    c += vec3(.11, .112, .12) * (.35 + .65 * max(dot(n, normalize(vec3(-.4, .8, .5))), 0.));
    return c * mix(.35, 1., ao) + vec3(.55, .58, .64) * f * .5;
  }
  vec3 eye(vec3 q, vec3 v, float s){
    vec3 m = q; m.x *= s; vec3 n = normalize(m - EYE);        // mirrored so both eyes share one drawing
    vec3 g = normalize(vec3(uLook.x * s * .55, uLook.y * .5, 1.)); float c = dot(n, g);
    vec2 u = (n - g * c).xy; u.x *= s; float r = length(u);
    float a = atan(u.y, u.x);
    vec3 swirl = COPPER * pow(.5 + .5 * cos(a - uTime * .9), 2.) + SILVER * pow(.5 + .5 * cos(a - uTime * .9 - 2.094), 2.) + GOLD * pow(.5 + .5 * cos(a - uTime * .9 + 2.094), 2.);
    vec3 iris = mix(swirl * 1.15, uIris * 1.15, uMix);
    float ray = .72 + .28 * sin(a * 23. + sin(a * 7.) * 2.);
    vec3 col = vec3(.012, .012, .016);
    float ring = smoothstep(.70, .62, r) * step(0., c);
    col = mix(col, iris * ray * (.42 + 1.1 * smoothstep(.65, .22, r)) * mix(.75, 1.35, smoothstep(.35, -.45, u.y)), ring);
    float slit = length(vec2(u.x / (.13 + .22 * uWide), u.y / (.44 + .02 * uWide)));
    col = mix(col, vec3(.004), smoothstep(1.06, .92, slit) * step(0., c));
    vec3 k = normalize(vec3(-.34 * s, .44, .82)); vec3 l = normalize(vec3(.36 * s, -.34, .86));
    col += vec3(1.5) * smoothstep(.955, .975, dot(n, k)) + vec3(.7) * smoothstep(.988, .994, dot(n, l));
    return col;
  }
  void main(){
    vec3 ro = vec3(uv * 1.3 * .97, 7.), rd = normalize(vec3(uv * 1.3 * .03, -7.)); ro.y += .0;
    float t = 5.2, whisk = 0., edge = 1e3; vec2 h = vec2(1.); bool hit = false;
    for (int i = 0; i < 64; i++) {
      vec3 p = ro + rd * t; h = scene(p); edge = min(edge, h.x);
      if (h.x < .0016) { hit = true; break; } t += h.x * .82; if (t > 8.6) break;
    }
    for (int k = 0; k < 6; k++) { float s = k < 3 ? -1. : 1., j = float(k % 3) - 1.; whisk = max(whisk, hair(uv * 1.3, vec3(s * .37, -.155 - j * .045, .46), vec3(s * (.99 - abs(j) * .05), -.12 - j * .13, .30))); }
    vec3 col = vec3(0.); float al = 0.;
    if (hit) {
      vec3 p = ro + rd * t, n = normal(p), v = -rd, q = toHead(p); al = 1.;
      float ao = clamp(.35 + scene(p + n * .10).x / .10 * .45 + scene(p + n * .26).x / .26 * .35, 0., 1.);
      if (h.y < 1.5 || h.y > 3.5) {
        col = chrome(n, v, ao);
        vec3 m = vec3(abs(q.x), q.yz);
        if (h.y < 1.5 && q.z > .3 && q.y < .05) { // a small mouth under the nose
          float w = abs(length(m.xy - vec2(.066, -.158)) - .066) - mix(.008, .011, uHappy);
          col = mix(col, vec3(.02), smoothstep(uPix * 1.3, 0., w) * step(m.y, -.158 + uHappy * .02) * step(.42, q.z));
          float blush = exp(-dot((m.xy - vec2(.43, -.17)) / vec2(.12, .075), (m.xy - vec2(.43, -.17)) / vec2(.12, .075)));
          col = mix(col, vec3(1., .36, .40), blush * .5 * uHappy);
        }
        vec3 e = m - vec3(.37, .33, -.03); e.xy *= rot(-.30); if (e.y > .02 && e.y < .40 && n.z > .1 && q.z > -.12 && abs(e.x) < .14 * (1. - e.y * 1.6) && h.y < 1.5) col = mix(col, mix(vec3(.95, .42, .46), uIris, uMix * .6) * (.30 + .5 * ao), .55);
      } else if (h.y < 2.5) {
        float s = q.x < 0. ? -1. : 1.; vec3 m = vec3(q.x * s, q.yz), k = normalize(m - EYE);
        col = eye(q, v, s);
        float shut = max(uLid, uHappy); float lid = 1.06 - 2.1 * shut;
        float cover = smoothstep(lid - .03, lid + .03, k.y + .10 * k.x * k.x);
        vec3 skin = chrome(normalize(n + vec3(0., .15, .35)), v, .85);
        float down = abs(length(vec2(k.x, k.y - .62)) - .86) - .035, up = abs(length(vec2(k.x, k.y + .58)) - .86) - .040;
        float mark = mix(smoothstep(.03, 0., down) * step(k.y, .06), smoothstep(.03, 0., up) * step(-.10, k.y), step(.5, uHappy));
        skin = mix(skin, vec3(.015), mark * smoothstep(.75, .98, shut));
        col = mix(col, skin, cover);
      } else col = mix(vec3(.98, .40, .45), uIris, uMix * .35) * (.35 + .75 * max(dot(n, normalize(vec3(-.3, .8, .6))), 0.)) + pow(max(dot(reflect(rd, n), normalize(vec3(-.3, .8, .6))), 0.), 30.) * .8;
    } else al = smoothstep(uPix * 1.2, 0., edge) * .6;
    col = col * (2.51 * col + .03) / (col * (2.43 * col + .59) + .14); col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
    if (!hit) col = vec3(.5);
    col = mix(col, vec3(.93), whisk * .8); al = max(al, whisk * .8);
    o = vec4(col * al, al);
  }`;

  function painter() {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.info(gl.getShaderInfoLog(shader)); return null; }
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.info(gl.getProgramInfoLog(program)); return null; }
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    const at = (name) => gl.getUniformLocation(program, name);
    const spots = Object.fromEntries(['uTime', 'uLid', 'uHappy', 'uTail', 'uBreath', 'uSquash', 'uPeek', 'uWide', 'uMix', 'uPix', 'uLook', 'uEar', 'uHead', 'uIris'].map((n) => [n, at(n)]));
    return (s, size) => {
      if (canvas.width !== size) canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
      for (const n of ['Time', 'Lid', 'Happy', 'Tail', 'Breath', 'Squash', 'Peek', 'Wide', 'Mix']) gl.uniform1f(spots[`u${n}`], s[n.toLowerCase()]);
      gl.uniform1f(spots.uPix, 2.6 / size);
      gl.uniform2fv(spots.uLook, s.look);
      gl.uniform2fv(spots.uEar, s.ear);
      gl.uniform3fv(spots.uHead, s.head);
      gl.uniform3fv(spots.uIris, s.iris);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
  let paint = null;
  try { paint = painter(); } catch (error) { console.info(error.message); }
  if (!paint) host.classList.add('flat');

  /* ---------- Mood and movement ---------- */
  const COLOURS = { beginner: [1, 0.34, 0.16], intermediate: [0.58, 0.78, 1], advanced: [1, 0.56, 0.09] };
  const s = { time: 0, lid: 1, happy: 0, tail: 0, breath: 0, squash: 1, peek: 0, wide: 0.5, mix: 0, look: [0, 0], ear: [0, 0], head: [0, 0, 0], iris: [1, 0.34, 0.16] };
  let open = false;
  let mood = 'idle';            // idle, think, happy, sleep
  let moodUntil = 0;
  let pick = '';
  let pointer = [0.4, 0.3];
  let stirred = 0;              // last time anything happened nearby
  let blinkAt = 2;
  let twitch = [0, 0];
  let hop = 0;
  let spring = 0;
  let where = 0;                // 0 in the corner, 1 on top of the chat
  let whereV = 0;
  let away = 0;                 // tucked below the edge while it would cover the first buttons on a phone
  let perch = 0;                // on a course page Qubit sits on the edge of the open part, not over it
  let inTheWay = false;
  let lookAt = 0;
  const PEEK = 0.74;            // how far down the cat goes then
  const WORDS = 'a, button, h1, h2, h3, h4, p, li, td, th, input, dd, dt, summary, label, figcaption, svg, canvas:not(#universe), .box, .formula';
  let last = 0;
  let raf = 0;
  const CAT = 200;              // CSS size when sitting on the chat

  function feel(next, seconds = 0) { mood = next; moodUntil = seconds ? s.time + seconds : 0; }
  function jump(power = 1) { spring += 5.2 * power; }

  function step(dt) {
    s.time += dt;
    const t = s.time;
    if (moodUntil && t > moodUntil) feel('idle');
    if (mood === 'idle' && !open && t - stirred > 45) feel('sleep');
    const box = cat.getBoundingClientRect();
    const dx = clamp((pointer[0] - (box.left + box.width / 2)) / 420, -1, 1);
    const dy = clamp((pointer[1] - (box.top + box.height * 0.4)) / 420, -1, 1);
    const lost = t - stirred > 6;
    const gaze = mood === 'think' ? [0.55 * Math.sin(t * 0.9), 0.75] : mood === 'sleep' ? [0, -0.2] : lost ? [Math.sin(t * 0.37) * 0.6, Math.sin(t * 0.53) * 0.3] : [dx, -dy];
    s.look[0] = near(s.look[0], gaze[0], 11, dt);
    s.look[1] = near(s.look[1], gaze[1], 11, dt);
    s.head[0] = near(s.head[0], -gaze[0] * 0.42, 5, dt);
    s.head[1] = near(s.head[1], (mood === 'sleep' ? 0.32 : -gaze[1] * 0.24) + Math.sin(t * 1.3) * 0.012, 5, dt);
    s.head[2] = near(s.head[2], mood === 'think' ? 0.20 : mood === 'happy' ? Math.sin(t * 6) * 0.07 : gaze[0] * 0.05, 5, dt);
    if (t > blinkAt) blinkAt = t + (Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3.6);
    const blink = clamp(1 - Math.abs(blinkAt - t - 0.09) / 0.09);
    s.lid = near(s.lid, mood === 'sleep' ? 1 : Math.max(blink, mood === 'think' ? 0.12 : 0), mood === 'sleep' ? 3 : 32, dt);
    s.happy = near(s.happy, mood === 'happy' ? 1 : 0, 14, dt);
    s.wide = near(s.wide, mood === 'think' ? 0.2 : open ? 0.85 : 0.5, 4, dt);
    s.breath = Math.sin(t * (mood === 'sleep' ? 1.1 : 1.9));
    s.tail = near(s.tail, Math.sin(t * (mood === 'happy' ? 5 : mood === 'sleep' ? 0.5 : 1.5)) * (mood === 'sleep' ? 0.25 : 0.9), 6, dt);
    if (Math.random() < dt * 0.35) twitch[Math.random() < 0.5 ? 0 : 1] = 0.35;
    for (const i of [0, 1]) { twitch[i] *= Math.exp(-dt * 9); s.ear[i] = near(s.ear[i], twitch[i] * Math.sin(t * 42) + (mood === 'think' ? 0.10 : mood === 'sleep' ? 0.22 : 0), 22, dt); }
    const colour = COLOURS[pick] ?? s.iris;
    for (let i = 0; i < 3; i++) s.iris[i] = near(s.iris[i], colour[i], 6, dt);
    s.mix = near(s.mix, pick ? 1 : 0, 3.2, dt);
    // a hop, with a squash where it lands
    spring += (-hop * 260 - spring * 13) * dt;
    hop += spring * dt;
    s.squash = clamp(1 + hop * 0.5, 0.78, 1.22);
    // from the corner to the top of the chat, a little springy
    whereV += ((open ? 1 : 0) - where) * 150 * dt - whereV * 19 * dt;
    where += whereV * dt;
    s.peek = clamp((where - 0.45) / 0.4);
    // and while the question box is up, so that there is one thing to look at
    const tuck = !open && (inLecture() || overFooter() || root.classList.contains('asking') || window.innerWidth < 820 && document.body.dataset.view === 'home' && document.querySelector('#how').getBoundingClientRect().top > window.innerHeight * 0.7);
    if (t > lookAt) { lookAt = t + 0.25; inTheWay = !open && perch < 0.5 && covers(); }
    away = near(away, tuck ? 1 : inTheWay ? PEEK : 0, 6, dt);
    perch = near(perch, ledge() ? 1 : 0, 7, dt);
    settle();
  }

  // Is there something to read or press where Qubit sits? Then only the ears stay up.
  function covers() {
    const size = CAT * (window.innerWidth < 820 ? 0.46 : 0.62);
    const spots = [0.2, 0.5, 0.8].flatMap((x) => [0.12, 0.35, 0.6, 0.85].map((y) => [window.innerWidth - 10 - size * x, window.innerHeight - size * y]));
    return spots.some(([x, y]) => document.elementsFromPoint(x, y).some((el) => !host.contains(el) && el.matches(WORDS)));
  }

  // The footer stays plain: Qubit leaves before it gets there.
  const footer = document.querySelector('.footer');
  function overFooter() {
    const box = footer.getBoundingClientRect();
    return box.height > 0 && box.top < window.innerHeight - 20 && !cat.matches(':focus-visible');
  }

  function ledge() {
    if (window.innerWidth <= 820 || document.body.dataset.view !== 'track' || root.classList.contains('no-steps')) return null;
    const box = document.querySelector('.map-panel')?.getBoundingClientRect();
    return box && box.bottom > window.innerHeight * 0.62 ? box : null;
  }

  function settle() {
    const corner = window.innerWidth < 820 ? 0.46 : 0.62;
    const size = CAT * (corner + (1 - corner) * where);
    let x = window.innerWidth - size - 10;
    let y = window.innerHeight - size * 0.965 - 6;
    const seat = perch > 0.01 && ledge();
    if (seat) { x += (seat.right - size * 0.98 - x) * perch; y += (seat.top - size * 0.905 - y) * perch; }
    if (!chat.hidden) {
      const box = chat.getBoundingClientRect();
      const tx = box.left + 4;
      const ty = box.top - CAT * ((1.3 + 0.60) / 2.6);
      x += (tx - x) * where;
      y += (ty - y) * where - Math.sin(clamp(where) * Math.PI) * 46;
    }
    y += away * (size + 20) - Math.max(0, hop) * 34;
    cat.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(size / CAT).toFixed(4)})`;
  }

  function frame(now) {
    raf = 0;
    if (document.hidden || host.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    const moving = Math.abs(whereV) > 0.01 || where > 0.5;
    if (away < 0.98) paint?.(s, Math.round(CAT * Math.min(window.devicePixelRatio || 1, 2) * (moving ? 1.25 : 0.95)));
    raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf && !calm.matches) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  // Without motion the cat holds one pose and simply changes places
  function pose() { if (!calm.matches) return; s.lid = 0; where = open ? 1 : 0; perch = ledge() ? 1 : 0; away = open || perch ? 0 : inLecture() ? 1 : covers() ? PEEK : 0; s.peek = where; s.happy = mood === 'happy' ? 1 : 0; s.mix = pick ? 1 : 0; if (pick) s.iris = [...COLOURS[pick]]; settle(); paint?.(s, 400); }

  window.addEventListener('pointermove', (event) => { pointer = [event.clientX, event.clientY]; stirred = s.time; if (mood === 'sleep') { feel('idle'); jump(0.4); } }, { passive: true });
  window.addEventListener('resize', () => { settle(); pose(); });
  window.addEventListener('scroll', () => { if (calm.matches) pose(); }, { passive: true });
  document.addEventListener('visibilitychange', run);

  /* ---------- Conversation ---------- */
  const NAMES = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
  const STEPS = {
    start: { say: 'Hi, I’m Qubit. I’m three colours at once until I know you better. What can I help with?', ask: [['Which course should I take?', 'level'], ['I’m preparing for something', 'goal']] },
    level: { say: 'How much quantum do you know so far?', ask: [['Nothing yet', 'pick:beginner:new'], ['I know matrices and complex numbers', 'pick:intermediate:maths'], ['I’ve studied operators and spin', 'pick:advanced:deep']] },
    goal: { say: 'What are you preparing for?', ask: [['School exams', 'pick:beginner:school'], ['A university course', 'uni'], ['A master’s or entrance exam', 'exam'], ['Quantum computing', 'computing'], ['I’m just curious', 'pick:beginner:curious']] },
    uni: { say: 'Are you comfortable with matrices and complex numbers?', ask: [['Yes', 'pick:intermediate:uni'], ['Not yet', 'pick:beginner:uni']] },
    exam: { say: 'Have you already taken a first quantum course?', ask: [['Yes', 'pick:advanced:exam'], ['No', 'pick:intermediate:exam']] },
    computing: { say: 'Are you comfortable with matrices?', ask: [['Yes', 'pick:intermediate:computing'], ['Not yet', 'pick:beginner:computing']] },
  };
  const WHY = {
    'beginner:new': 'It starts from zero. Basic algebra is all you need.',
    'beginner:school': 'It covers waves, photons, spectra and energy levels, step by step.',
    'beginner:curious': 'It’s the friendliest way in, and you can stop whenever you like.',
    'beginner:uni': 'It gets the ideas in place first, so the maths makes sense when you meet it.',
    'beginner:computing': 'It ends with qubits, gates and entanglement, with very little maths.',
    'intermediate:maths': 'You have the maths for it. You’ll use it on spin, measurement and time evolution.',
    'intermediate:uni': 'It follows the ideas most university courses are built on: states, operators and dynamics.',
    'intermediate:exam': 'It builds the core you’ll need before harder problems.',
    'intermediate:computing': 'Spin, Bell states and density matrices are the language of quantum computing.',
    'advanced:deep': 'You’re ready for entanglement, open systems and perturbation theory.',
    'advanced:exam': 'It goes into perturbation theory, scattering and identical particles.',
  };
  const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));
  let turn = 0;

  function add(kind, html) {
    const line = document.createElement('div');
    line.className = `bubble ${kind}`;
    line.innerHTML = html;
    log.append(line);
    log.scrollTo({ top: log.scrollHeight, behavior: calm.matches ? 'auto' : 'smooth' });
    return line;
  }
  async function say(text, extra = '') {
    const mine = turn;
    feel('think');
    const line = add('from-cat typing', '<i></i><i></i><i></i>');
    await wait(520 + Math.min(700, text.length * 7));
    if (mine !== turn) { line.remove(); return false; }
    line.className = 'bubble from-cat';
    line.innerHTML = `<p>${text}</p>${extra}`;
    log.scrollTo({ top: log.scrollHeight, behavior: calm.matches ? 'auto' : 'smooth' });
    feel('idle');
    jump(0.35);
    pose();
    return true;
  }
  function offer(options) {
    const row = add('choices', options.map(([label, to]) => `<button type="button" data-to="${to}">${label}</button>`).join(''));
    row.querySelector('button').focus({ preventScroll: true });
  }
  async function go(to) {
    turn++;
    for (const old of log.querySelectorAll('.choices')) old.remove();
    if (to.startsWith('pick:')) {
      const [, id, why] = to.split(':');
      pick = id;
      const ok = await say(`Go with <strong>${NAMES[id]}</strong>. ${WHY[`${id}:${why}`]}`, `<p class="chat-facts">${priceOf(id)}, ${COURSE_LENGTH}</p><a class="btn btn-primary ${id}" href="#${id}">See the ${NAMES[id]} course</a>`);
      if (!ok) return;
      feel('happy', 3.4);
      jump(1.15);
      pose();
      offer([['Ask me again', 'start']]);
      return;
    }
    if (to === 'start') pick = '';
    const { say: text, ask } = STEPS[to];
    if (await say(text)) offer(ask);
  }
  /* A typed question goes to Qubit's server, which looks it up in the lectures */
  const talk = [];              // what was said, so that "why?" makes sense
  let asking = null;
  async function think(text) {
    turn++;
    const mine = turn;
    asking?.abort();
    asking = new AbortController();
    for (const old of log.querySelectorAll('.choices')) old.remove();
    feel('think');
    const line = add('from-cat typing', '<i></i><i></i><i></i>');
    const follow = () => log.scrollHeight - log.scrollTop - log.clientHeight < 90;
    talk.push({ role: 'user', content: text });
    try {
      const { answer: said, left } = await Qubit.ask(talk.slice(-11), (soFar) => {
        if (mine !== turn) return;
        const stay = follow();
        line.className = 'bubble from-cat said';
        line.innerHTML = Qubit.markup(soFar);
        if (stay) log.scrollTop = log.scrollHeight;
      }, asking.signal);
      if (mine !== turn) return;
      talk.push({ role: 'assistant', content: said });
      if (left !== undefined && left <= 5) add('chat-left', left ? `${left} ${left === 1 ? 'question' : 'questions'} left today` : 'That was the last question for today');
      feel('idle');
      jump(0.35);
      pose();
    } catch (error) {
      talk.pop();
      if (error.name === 'AbortError' || mine !== turn) { line.remove(); return; }
      if (!error.known && line.classList.contains('typing')) { line.remove(); await answer(text); return; }
      line.className = 'bubble from-cat';
      line.innerHTML = `<p>${escaped(error.known ? error.message : 'I lost the connection. Please ask me again.')}</p>`;
      feel('idle');
      pose();
    }
  }
  function introduce() {
    const able = Qubit.ready();
    host.querySelector('#chat-about').textContent = able ? 'Ask me anything about the course' : 'Helps you pick a course';
    host.querySelector('#chat-text').placeholder = able ? 'Ask about any idea' : 'Or type a question';
    host.querySelector('#chat-small').hidden = !able;
  }
  window.addEventListener('profilechange', () => { talk.length = 0; asking?.abort(); introduce(); });

  // Without the server, a few plain words are enough to point a typed question the right way
  async function answer(text) {
    const q = text.toLowerCase();
    turn++;
    for (const old of log.querySelectorAll('.choices')) old.remove();
    const course = Object.keys(NAMES).find((id) => q.includes(id));
    const list = Object.keys(NAMES).map((id) => `${NAMES[id]}: ${priceOf(id)}, ${COURSE_LENGTH}`).join('<br>');
    if (/price|cost|free|pay|fee|money|how long|month|duration|₹|\$/.test(q)) { if (await say(course ? `${NAMES[course]} is ${priceOf(course)}${freeCourse(course) ? '' : ','} ${freeCourse(course) ? 'and' : 'and it'} takes ${COURSE_LENGTH}.` : list)) offer([['Which course should I take?', 'level'], ['I’m preparing for something', 'goal']]); return; }
    if (/school|class|board/.test(q)) return go('pick:beginner:school');
    if (/master|entrance|gate|jam|competitive/.test(q)) return go('exam');
    if (/universit|college|degree|semester|bsc|b\.sc/.test(q)) return go('uni');
    if (/comput|qubit|program|coding/.test(q)) return go('computing');
    if (/prepar|exam|test|study for/.test(q)) return go('goal');
    if (/new|nothing|start|begin|zero|never/.test(q)) return go('pick:beginner:new');
    if (/matri|linear algebra|complex/.test(q)) return go('pick:intermediate:maths');
    if (/operator|spin|perturb/.test(q)) return go('pick:advanced:deep');
    if (/which|course|recommend|suggest|level|take/.test(q)) return go('level');
    if (await say(cloud && !activeName ? 'Sign in, and I can answer questions about the lectures too. Until then I’m very good at picking a course. Which of these is you?' : 'Right now I can only help with picking a course, but I’m very good at that. Which of these is you?')) offer([['Which course should I take?', 'level'], ['I’m preparing for something', 'goal']]);
  }

  // Inside a lecture nobody needs help choosing a course
  async function greet() {
    turn++;
    if (await say('Stuck on something in this lecture? Ask me in your own words.')) host.querySelector('#chat-text').focus({ preventScroll: true });
  }

  function toggle(to = !open) {
    if (to === open) return;
    open = to;
    stirred = s.time;
    hint.hidden = true;
    try { sessionStorage.setItem('quantum-in-four:hint', 'seen'); } catch { /* It may show once more. */ }
    cat.setAttribute('aria-expanded', String(open));
    if (open) {
      introduce();
      if (!Qubit.ready()) Qubit.look();
      chat.hidden = false;
      requestAnimationFrame(() => chat.classList.add('on'));
      feel('idle');
      if (!log.children.length) { if (document.body.dataset.view === 'daily') greet(); else go('start'); }
      else log.querySelector('.choices button')?.focus({ preventScroll: true });
    } else {
      chat.classList.remove('on');
      setTimeout(() => { if (!open) chat.hidden = true; }, calm.matches ? 0 : 420);
      (inLecture() ? document.querySelector('#ask-qubit') : cat)?.focus({ preventScroll: true });
    }
    pose();
    run();
  }
  cat.addEventListener('click', () => { if (open) { feel('happy', 1.6); jump(0.9); pose(); } else toggle(true); });
  hint.addEventListener('click', () => toggle(true));
  host.querySelector('.chat-close').addEventListener('click', () => toggle(false));
  log.addEventListener('click', (event) => {
    const button = event.target.closest('[data-to]');
    if (button) { add('from-me', button.textContent); go(button.dataset.to); }
    if (event.target.closest('a')) toggle(false);
  });
  host.querySelector('#chat-say').addEventListener('submit', (event) => {
    event.preventDefault();
    const field = host.querySelector('#chat-text');
    const text = field.value.trim();
    if (!text) return;
    field.value = '';
    add('from-me', escaped(text));
    if (Qubit.ready()) think(text); else answer(text);
  });
  host.addEventListener('keydown', (event) => { if (event.key === 'Escape' && open) { event.stopPropagation(); toggle(false); } });

  // Qubit stays out of the way while someone is paying or doing a practice lecture. Beside a
  // written lecture the cat hides, and the button "Ask Qubit" there calls it.
  const inLecture = () => document.body.dataset.view === 'daily';
  document.addEventListener('click', (event) => { if (event.target.closest('#ask-qubit')) toggle(true); });
  function place() {
    const busy = document.body.dataset.view === 'enrol' || (inLecture() && !(Qubit.ready() && document.querySelector('#ask-qubit')));
    cat.tabIndex = inLecture() ? -1 : 0;
    if (busy && open) toggle(false);
    host.hidden = busy;
    if (!busy) { settle(); run(); pose(); }
  }
  document.addEventListener('viewchange', place);
  place();
  window.addEventListener('qubitchange', () => { place(); introduce(); });
  let shown = false;
  try { shown = sessionStorage.getItem('quantum-in-four:hint') === 'seen'; } catch { /* Show it. */ }
  // The hint waits for a spot where it covers nothing: never over words or buttons
  const clear = () => {
    if (inLecture() || overFooter()) return false;
    if (document.body.dataset.view === 'track' && ledge()) return false;
    if (root.classList.contains('in-film') && !(window.innerWidth >= 820 && window.scrollY < window.innerHeight * 0.4 && document.body.dataset.view === 'home')) return false;
    // nothing to read or press may be underneath
    return [330, 240, 150, 60].every((right) => [118, 92, 60].every((bottom) => !document.elementsFromPoint(window.innerWidth - right, window.innerHeight - bottom).some((el) => el.matches('a, button, h1, h2, h3, p, input, dd, summary') && !host.contains(el))));
  };
  if (!shown) {
    const watch = setInterval(() => {
      if (s.time < 6 && !calm.matches) return;
      if (open) { clearInterval(watch); return; }
      if (host.hidden || away > 0.5 || !clear()) return;
      clearInterval(watch);
      hint.hidden = false;
      jump(0.8);
      const leave = () => { hint.hidden = true; window.removeEventListener('scroll', check); };
      const check = () => { if (!clear()) leave(); };
      window.addEventListener('scroll', check, { passive: true });
      setTimeout(leave, 9000);
    }, 800);
  }
  root.classList.add('has-cat');
})();
