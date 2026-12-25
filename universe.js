'use strict';

// The homepage scene: one person on a small dark world, in front of a galaxy.
//
// The galaxy is drawn in log-polar space, w = ln z. That map keeps angles, so the
// handwriting wound along the arms never stretches, it only gets smaller towards the
// middle. Sliding w makes the whole thing turn and fall inwards for ever without a seam.
// Everything runs in WebGL 2 with no libraries. scene.js says where the camera is.
const Universe = (() => {
  const canvas = document.querySelector('#universe');
  let gl = null;
  let small = false;
  let pixels = 1;
  let quality = 1;
  let P = null;           // programs
  let T = null;           // textures and targets
  let failed = false;

  const HEAD = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  #define PI 3.14159265359
  #define TAU 6.28318530718
  `;
  const QUAD = `${HEAD}
  out vec2 uv;
  void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

  // Clouds that tile, made once
  const NOISE = `${HEAD}
  in vec2 uv; out vec4 o;
  vec2 hash(ivec2 p, int s){ uvec3 v = uvec3(uint(p.x) * 1597334677u, uint(p.y) * 3812015801u, uint(s) * 2798796415u); uint h = (v.x ^ v.y ^ v.z) * 1597334677u; h ^= h >> 15; h *= 2246822519u; h ^= h >> 13; float a = float(h & 0xffffu) / 65535. * TAU; return vec2(cos(a), sin(a)); }
  float pn(vec2 x, int per, int s){
    ivec2 i = ivec2(floor(x)); vec2 f = fract(x), w = f*f*f*(f*(f*6.-15.)+10.);
    ivec2 a = (i % per + per) % per, b = (a + 1) % per;
    return mix(mix(dot(hash(a, s), f), dot(hash(ivec2(b.x, a.y), s), f - vec2(1,0)), w.x), mix(dot(hash(ivec2(a.x, b.y), s), f - vec2(0,1)), dot(hash(b, s), f - vec2(1,1)), w.x), w.y);
  }
  float fbm(int per, int s){ float v = 0., a = .5; for (int i = 0; i < 6; i++) { v += a * pn(uv * float(per), per, s + i); per *= 2; a *= .55; } return v; }
  float ridge(int per, int s){ float v = 0., a = .5; for (int i = 0; i < 6; i++) { v += a * (1. - 2.4 * abs(pn(uv * float(per), per, s + i))); per *= 2; a *= .55; } return v; }
  void main(){ o = vec4(.5 + fbm(4, 3) * 1.05, .5 + fbm(5, 40) * 1.05, ridge(4, 80) * .95, .5 + pn(uv * 128., 128, 7) * .9); }`;

  const COMMON = `
  uniform vec3 uEye; uniform mat3 uView; uniform vec2 uLens, uShift; uniform float uTime;
  uniform vec3 uCore, uN, uU, uV; uniform float uSize;
  uniform vec2 uDrift;            // how far w has slid: inwards, and round
  uniform float uLit;             // how far the light has spread since the page opened
  uniform float uWorld;           // radius of the small world underfoot
  vec3 look(vec2 uv){ return normalize(uView * vec3((uv * 2. - 1. - uShift) * uLens, -1.)); }
  float world(vec3 ro, vec3 rd){ vec3 c = ro + vec3(0., uWorld, 0.); float b = dot(c, rd), d = b*b - dot(c, c) + uWorld*uWorld; if (d < 0.) return 1e5; float t = -b - sqrt(d); return t > 0. ? t : 1e5; }
  `;

  /* ---------- The galaxy and the ground ---------- */
  const SKY = `${HEAD}${COMMON}
  in vec2 uv; out vec4 o;
  uniform sampler2D uNoise, uInk;
  uniform vec3 uHand;             // the pointer, on screen, and how awake it is
  uniform float uAspect, uCalm, uPixel, uDim;
  vec2 polar(vec2 q){ return vec2(log(length(q) + 1e-5), atan(q.y, q.x)); }
  vec2 slope(vec2 q, vec2 d){ return vec2(dot(q, d), q.x*d.y - q.y*d.x) / (dot(q, q) + 1e-6); }
  // Straight lines in (u, v) are spirals in the disc, and whole numbers in m close them up
  vec2 wind(vec2 w, vec2 m){ return vec2(w.y*m.x + w.x*m.y, w.y*m.y - w.x*m.x) / TAU; }
  vec4 clouds(vec2 w, vec2 dx, vec2 dy, vec2 m, vec2 k, vec2 off){ return textureGrad(uNoise, wind(w, m) * k + off, wind(dx, m) * k, wind(dy, m) * k); }
  // Rows of writing, the right way up on the side nearest to the reader
  vec2 rows(vec2 w, vec2 m){ return vec2(w.y*m.x + w.x*m.y, w.x*m.x - w.y*m.y) / TAU * vec2(.5, 1.); }
  float ink(vec2 w, vec2 dx, vec2 dy, vec2 m, vec2 off){ return textureGrad(uInk, rows(w, m) + off, rows(dx, m), rows(dy, m)).r; }
  float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract(p.x * p.y); }

  vec3 galaxy(vec3 ro, vec3 rd){
    vec3 sum = vec3(0.);
    float facing = dot(rd, uN);
    float through = 1.;
    for (int i = 0; i < 3; i++) {
      float lift = (float(i) - 1.) * .022;
      float t = (lift * uSize - dot(ro - uCore, uN)) / facing;
      if (t < 0.) continue;
      vec3 p = ro + rd * t - uCore;
      vec2 q = vec2(dot(p, uU), dot(p, uV)) / uSize;
      vec2 qx = dFdx(q), qy = dFdy(q);
      float r = length(q);
      vec2 w = polar(q), dx = slope(q, qx), dy = slope(q, qy);
      vec2 g = w - uDrift;
      vec2 bend = (clouds(g, dx, dy, vec2(3, 1), vec2(1.), vec2(.13, .4) * float(i)).rg - .5);
      vec2 b = g + bend * vec2(.30, .26);
      vec4 a = clouds(b, dx, dy, vec2(6, 2), vec2(1./2., 1.), vec2(.31 * float(i), .17));
      vec4 f = clouds(b + bend * .14, dx, dy, vec2(12, 4), vec2(1./4., 1.), vec2(.7, .23 * float(i)));
      vec4 s = clouds(b, dx, dy, vec2(24, 8), vec2(1./4., 1.), vec2(.2, .6));
      float arm = .5 + .5 * cos(2. * b.y - 6. * b.x + 1.2);
      float body = smoothstep(.32, .86, a.r * .72 + f.g * .42 + arm * .2 - .06);
      float strands = pow(clamp(f.b, 0., 1.), 2.2) * .9 + pow(clamp(s.b, 0., 1.), 3.) * .55;
      float fall = exp(-r * 1.75) * smoothstep(1.7, .7, r);
      float dens = (body * (.35 + 1.1 * strands) + strands * .16) * mix(.5, 1.15, arm);
      float lane = smoothstep(.5, .8, f.r + .25 * (1. - arm)) * smoothstep(.05, .2, r);
      // warm near the middle and along some strands, sea-green further out
      float warm = clamp(1.25 - r * 2.5 + (a.g - .5) * 2.4 + (arm - .5) * .35, 0., 1.);
      vec3 tone = mix(vec3(.010, .075, .15), vec3(.075, .40, .44), clamp(f.g * 1.9 - .5, 0., 1.));
      tone = mix(tone, mix(vec3(.95, .20, .10), vec3(1., .47, .33), clamp(f.r * 1.7 - .35, 0., 1.)), warm * warm * (3. - 2. * warm));
      tone = mix(tone, vec3(1., .80, .62), smoothstep(.34, .02, r) * .85);
      float front = smoothstep(uLit, uLit * .55, r) ;
      float edge = exp(-pow((r - uLit * .8) / (.06 + uLit * .12), 2.)) * smoothstep(1.6, .3, uLit);
      vec3 c = tone * dens * dens * (fall * 2.7 + .9 * exp(-r * 5.)) * (1. - .86 * lane) * front;
      c += tone * strands * edge * 1.4;
      // the writing, wound along the arms
      float word = ink(g, dx, dy, vec2(8, 3), vec2(0.));
      if (i == 1) {
        float lead = 1. + 5. * edge;
        vec2 h = (uv - uHand.xy) * vec2(uAspect, 1.);
        float near = uHand.z * exp(-dot(h, h) * 26.);
        c += mix(vec3(.55, .95, .98), vec3(1., .86, .74), warm) * word * front * lead * (.10 + .34 * body * fall + near * .9) * smoothstep(.03, .16, r) * smoothstep(1.75, .8, r);
      }
      sum += c * through * .62;
      through *= .82;
    }
    // the bright middle
    float t = -dot(ro - uCore, uN) / facing;
    vec3 c = normalize(uCore - ro);
    float off = acos(clamp(dot(c, rd), -1., 1.));
    vec3 flat_ = rd - c * dot(c, rd);
    float across = length(vec2(dot(flat_, uU), dot(flat_ - uU * dot(flat_, uU), normalize(uV)) * 1.0));
    float squash = length(vec2(dot(flat_, uU), dot(flat_, normalize(cross(c, uU))) * 1.75));
    float on = smoothstep(0., .22, uLit);
    sum += on * (vec3(1., .82, .64) * 3.0 * exp(-squash * squash * 300.) + vec3(1., .56, .36) * .85 * exp(-squash * 15.) + vec3(.80, .28, .20) * .045 * exp(-squash * 5.));
    return sum;
  }

  vec3 stars(vec3 rd){
    vec3 c = vec3(0.);
    vec2 s = vec2(atan(rd.x, -rd.z), asin(rd.y));
    for (int k = 0; k < 2; k++) {
      float n = k == 0 ? 62. : 130.;
      vec2 g = s * n, id = floor(g), f = fract(g) - .5;
      float h = hash(id + float(k) * 31.7);
      vec2 at = (vec2(hash(id + 3.1), hash(id + 9.7)) - .5) * .7;
      float d = length(f - at) / n;
      float px = uLens.y * 2. / 900.;
      float big = h > .985 ? 2.2 : 1.;
      c += step(.80, h) * smoothstep(px * 1.3 * big, 0., d) * mix(vec3(.6, .85, 1.), vec3(1., .85, .7), hash(id + 5.)) * (.25 + 1.6 * pow(hash(id + 1.3), 6.)) * (1. + .35 * sin(uTime * (1. + 2. * h) + h * 90.) * (1. - uCalm));
    }
    return c;
  }

  // Shade cast by one tall capsule, softened with distance. After Inigo Quilez.
  float shade(vec3 ro, vec3 rd, vec3 a, vec3 b, float r, float k){
    vec3 ba = b - a, oa = ro - a;
    float oad = dot(oa, rd), dba = dot(rd, ba), baba = dot(ba, ba), oaba = dot(oa, ba);
    vec2 th = vec2(-oad * baba + dba * oaba, oaba - oad * dba) / (baba - dba * dba);
    th.x = max(th.x, .0001); th.y = clamp(th.y, 0., 1.);
    float d = length(a + ba * th.y - ro - rd * th.x) - r;
    float s = clamp(k * d / th.x + .5, 0., 1.);
    return s * s * (3. - 2. * s);
  }

  vec3 ground(vec3 ro, vec3 rd, float t){
    vec3 p = ro + rd * t;
    vec3 n = normalize(p + vec3(0., uWorld, 0.));
    vec2 q = vec2(p.x, -p.z);
    vec2 qx = dFdx(q), qy = dFdy(q);
    float r = length(q);
    vec4 rough = textureGrad(uNoise, q * .11, qx * .11, qy * .11);
    vec4 fine = textureGrad(uNoise, q * .47 + .3, qx * .47, qy * .47);
    vec3 m = normalize(n + vec3(rough.r - .5, 0., rough.g - .5) * .24 + vec3(fine.g - .5, 0., fine.r - .5) * .2);
    vec3 l = normalize(uCore + vec3(0., 3., 0.) - p);
    float dark = shade(p + n * .01, l, vec3(0., .25, 0.), vec3(0., 1.36, 0.), .19, 9.) * mix(1., shade(p + n * .01, l, vec3(0., 1.58, 0.), vec3(0., 1.66, 0.), .09, 9.), .8);
    float legs = shade(p + n * .01, l, vec3(-.1, .0, 0.), vec3(-.07, .8, 0.), .05, 12.) * shade(p + n * .01, l, vec3(.12, .0, 0.), vec3(.08, .8, 0.), .05, 12.);
    dark *= legs;
    dark *= mix(.35, 1., smoothstep(.05, .5, r));
    float reach = smoothstep(uLit * 9., uLit * 5., r) * smoothstep(.1, .5, uLit);
    vec3 h = normalize(l - rd);
    float gloss = pow(max(dot(m, h), 0.), 60.) * 1.0 + pow(max(dot(m, h), 0.), 11.) * .05 * (.4 + 1.2 * rough.b);
    vec3 warm = vec3(1., .50, .31), cool = vec3(.05, .42, .48);
    float side = abs(p.x) / (2.2 + .42 * max(p.z, 0.));
    gloss *= mix(.10, 1., exp(-side * side * 2.4)) * (.35 + 1.3 * rough.b);
    vec3 light = mix(warm, cool, smoothstep(.15, 1.5, side + (rough.b - .5) * .8));
    vec3 c = light * gloss * dark * 1.15;
    // dust that catches the light
    c += mix(cool, warm, smoothstep(.52, .72, rough.g)) * pow(clamp(rough.b * .7 + fine.b * .4, 0., 1.), 3.) * .085 * mix(.45, 1., dark);
    // equations run round the feet, and get larger as they leave
    vec2 w = polar(q), dx = slope(q, qx), dy = slope(q, qy);
    vec2 g = vec2(w.x - uDrift.y * .55, w.y);
    float word = ink(g, dx, dy, vec2(8, 1), vec2(.11));
    vec2 hh = (uv - uHand.xy) * vec2(uAspect, 1.);
    float near = uHand.z * exp(-dot(hh, hh) * 26.);
    float wave = .5 + .5 * sin(r * 2.1 - uTime * .55);          // a slow pulse, outwards from the feet
    float worn = smoothstep(.34, .62, rough.r + .12);
    c += mix(vec3(.62, .95, .98), vec3(1., .80, .66), smoothstep(1.2, .1, side)) * word * mix(.35, 1., worn) * (.16 + .20 * wave * (1. - uCalm) + .65 * gloss + near * .9) * mix(.55, 1., dark) * smoothstep(.25, .75, r) * smoothstep(9., 4., r);
    c *= reach * .8;
    // thin air along the edge of the world
    float rim = pow(1. - max(dot(n, -rd), 0.), 5.);
    vec3 cc = normalize(uCore - ro);
    c += mix(vec3(.03, .30, .36), vec3(1., .46, .28), exp(-pow(abs(atan(rd.x, -rd.z) - atan(cc.x, -cc.z)) * 2.6, 2.))) * rim * .40 * smoothstep(.1, .8, uLit) * mix(.6, 1., dark);
    return c;
  }

  void main(){
    vec3 rd = look(uv);
    // how far the ray passes above the ground, in pixels, for a clean horizon
    vec3 mid = uEye + vec3(0., uWorld, 0.);
    float along = -dot(mid, rd);
    float over = (sqrt(max(dot(mid, mid) - along * along, 0.)) - uWorld) / (along * uPixel * uLens.y);
    float t = world(uEye, rd);
    t = t < 1e4 ? t : along;
    vec3 sky = galaxy(uEye, rd) + stars(rd) * .8 * smoothstep(0., .1, uLit + .02);
    // Both are worked out for every pixel, so that slopes stay right along the horizon
    vec3 c = ground(uEye, rd, clamp(t, 0., 200.));
    o = vec4(mix(sky * uDim, c * mix(1., uDim, .6), along > 0. ? clamp(.5 - over * .5, 0., 1.) : 0.), 1.);
  }`;

  /* ---------- Loose stars in the disc, for depth ---------- */
  const DUST = `${HEAD}${COMMON}
  uniform float uPx;
  uniform float uDim;
  out vec4 c;
  uint seed;
  float rnd(){ seed = seed * 747796405u + 2891336453u; uint w = ((seed >> ((seed >> 28) + 4u)) ^ seed) * 277803737u; return float((w >> 22) ^ w) / 4294967296.; }
  void main(){
    seed = uint(gl_VertexID) * 19349663u + 7u; rnd();
    float span = 4.6;
    float lr = -mod(rnd() * span - uDrift.x, span) + .35;
    float r = exp(lr);
    float a0 = (floor(rnd() * 2.) * PI) + 3. * (lr - uDrift.x) + (rnd() + rnd() + rnd() - 1.5) * 1.5 + uDrift.y;
    vec3 p = uCore + (uU * cos(a0) + uV * sin(a0)) * r * uSize + uN * (rnd() + rnd() - 1.) * uSize * (.03 + .09 * exp(-r * 5.));
    vec3 v = transpose(uView) * (p - uEye);
    float lum = pow(rnd(), 9.);
    float tint = rnd();
    float hide = world(uEye, normalize(p - uEye)) < 1e4 ? 0. : 1.;
    float on = smoothstep(uLit, uLit * .6, r) * hide * smoothstep(0., .3, lr + span - .35) * smoothstep(.35, .0, lr);
    gl_Position = v.z > -.5 ? vec4(2., 2., 0., 1.) : vec4(v.xy / uLens / -v.z + uShift, 0., 1.);
    float size = uPx * (1.1 + 3.4 * lum);
    gl_PointSize = max(size, 1.);
    c = vec4(mix(vec3(.55, .92, 1.), vec3(1., .74, .55), smoothstep(.25, .75, tint + .35 - r)) * (.10 + 2.6 * lum) * on * uDim, 1.);
  }`;
  const DUST_F = `${HEAD}
  in vec4 c; out vec4 o;
  void main(){ float d = length(gl_PointCoord - .5) * 2.; o = vec4(c.rgb * pow(max(1. - d, 0.), 1.6) * 1.4, 0.); }`;

  /* ---------- The person, the rings of writing, and the three ideas on them ---------- */
  const FIGURE = `${HEAD}${COMMON}
  in vec2 uv; out vec4 o;
  uniform sampler2D uInk, uIdeas;
  uniform vec4 uRing[3];          // plane of each orbit, and its radius
  uniform vec3 uRingX[3];
  uniform vec4 uOrb[3];           // where each idea is, and its size
  uniform vec4 uGlow;             // how bright each orbit is, and all of them
  uniform float uBlaze;           // the ideas light up once the hand is open
  uniform float uSpin, uPixel;
  uniform vec3 uMid;

${PERSON}
  vec3 normalOf(vec3 p){ vec2 e = vec2(.0025, -.0025); return normalize(e.xyy*whole(p+e.xyy) + e.yyx*whole(p+e.yyx) + e.yxy*whole(p+e.yxy) + e.xxx*whole(p+e.xxx)); }

  void main(){
    vec3 rd = look(uv);
    float floorT = world(uEye, rd);
    float px = uPixel * uLens.y;
    vec4 col = vec4(0.);
    float solid = 1e5;

    /* the person */
    vec3 lo = vec3(-.5, -.03, -.55), hi = vec3(.75, 1.95, .4);
    vec3 a = (lo - uEye) / rd, b = (hi - uEye) / rd, mn = min(a, b), mx = max(a, b);
    float t0 = max(max(mn.x, mn.y), mn.z), t1 = min(min(mx.x, mx.y), mx.z);
    if (t1 > max(t0, 0.)) {
      float t = max(t0, 0.), best = 1e5, at = t;
      for (int i = 0; i < 100; i++) {
        vec3 p = uEye + rd * t;
        float d = whole(p);
        float cone = d / (t * px);
        if (cone < best) { best = cone; at = t; }
        if (d < .0004 * t) { best = 0.; at = t; break; }
        if (t > t1) break;
        t += d * .86;
      }
      float cover = smoothstep(1.3, .8, best);
      if (best < 1.3) {
        vec3 p = uEye + rd * at, n = normalOf(p);
        vec3 l = normalize(uCore - p);
        float edge = pow(1. - clamp(dot(n, -rd), 0., 1.), 2.6);
        float toward = clamp(dot(n, l) * .5 + .5, 0., 1.);
        float wool = step(scarf(p), body(p));
        vec3 c = mix(vec3(.0015, .0025, .004) + vec3(.002, .008, .011) * (n.y * .5 + .5), vec3(.115, .018, .007) * (.45 + .75 * clamp(n.y * .6 + n.z * .5 - n.x * .5, 0., 1.)), wool);
        vec3 rim = mix(vec3(.08, .62, .70), vec3(1., .50, .32), smoothstep(-.2, .75, n.y + .25 * n.x));
        c += mix(rim, vec3(1., .36, .20), wool) * edge * toward * 2.3 * smoothstep(.2, .9, uLit);
        c += vec3(1., .72, .5) * pow(edge, 3.) * 1.6 * smoothstep(.2, .9, uLit);
        // the ideas light the coat as they pass
        for (int k = 0; k < 3; k++) { vec3 v = uOrb[k].xyz - p; float q = dot(v, v); c += vec3(.55, .85, .95) * uGlow.w * (1. + 2.4 * uBlaze) * max(dot(n, v) / sqrt(q), 0.) * .02 / (q + .06); }
        col = vec4(c * cover, cover);
        if (cover > .5) solid = at;
      }
    }

    /* orbits of writing */
    vec3 light = vec3(0.);
    if (uGlow.w > .001) {
      for (int k = 0; k < 3; k++) {
        vec3 n = uRing[k].xyz; float R = uRing[k].w;
        float t = dot(uMid - uEye, n) / dot(rd, n);
        if (t > 0. && t < floorT) {
          vec3 p = uEye + rd * t - uMid;
          vec3 y = cross(n, uRingX[k]);
          vec2 q = vec2(dot(p, uRingX[k]), dot(p, y));
          float r = length(q);
          float row = TAU * R / 64.;                       // four sheets of writing go round once
          float v = (r - R) / row + .5;
          float far = 1. - smoothstep(-.6, .9, dot(p, -rd) / R) ;
          if (abs(r - R) < row * 1.2) {
            float ang = atan(q.y, q.x) + uSpin * (k == 1 ? -1. : 1.);
            vec2 tq = vec2(ang / TAU * 4., (v + float(k) * 2. + 2.) / 8.);
            vec2 e = vec2(px * t / row);
            float soft = clamp(e.x * 40., 0., 4.);
            float word = textureLod(uInk, tq, soft).r;
            float open = smoothstep(0., .12, uGlow.w * 1.15 - abs(atan(q.y, q.x)) / PI);
            float hide = t > solid ? 0. : 1.;
            float g = uGlow[k];
            float inside = smoothstep(0., .08, v) * smoothstep(1., .92, v);
            vec3 tone = mix(vec3(1., .80, .64), vec3(.56, .94, 1.), far);
            float line = smoothstep(px * t * 1.4, 0., abs(r - R - row * .62)) + smoothstep(px * t * 1.4, 0., abs(r - R + row * .62));
            light += tone * (word * inside * (1.5 + 1.3 * g) + line * (.22 + .6 * g)) * mix(1., .5, far) * open * hide;
          }
        }
      }

      /* the ideas, each inside a drop of glass */
      for (int k = 0; k < 3; k++) {
        vec3 c = uOrb[k].xyz - uEye; float R = uOrb[k].w;
        if (R < .002) continue;
        float along = dot(c, rd);
        float d2 = dot(c, c) - along * along;
        float d = sqrt(max(d2, 0.));
        float aa = px * along;
        if (d < R * (2.2 + 3.4 * uBlaze) && along > 0.) {
          float hide = along > solid ? 0. : 1.;
          vec3 off = (rd * along - c) / R;
          vec2 s = vec2(dot(off, uView[0]), dot(off, uView[1]));
          float m = length(s);
          float in_ = smoothstep(R + aa, R - aa, d);
          float z = sqrt(max(1. - m*m, 0.));
          vec3 n = uView * vec3(s / max(m, 1.), z);      // stays a unit vector outside the glass too
          float fres = pow(1. - z, 3.);
          vec2 bent = s * mix(.94, 1.04, m * m);
          vec3 pic = m < 1. ? textureLod(uIdeas, vec2((float(k) + .5 + bent.x * .5) / 3., .5 - bent.y * .5), 0.).rgb : vec3(0.);
          vec3 l = normalize(uCore - uOrb[k].xyz);
          float g = uGlow[k];
          vec3 glass = mix(vec3(.10, .62, .70), vec3(1., .54, .36), smoothstep(-.6, .8, n.y)) * fres * 1.5;
          glass += vec3(1., .9, .8) * pow(max(dot(reflect(rd, n), normalize(vec3(-.35, .75, .55))), 0.), 70.) * 2.4;
          vec3 inner = pic * pic * (1.5 + .9 * g + 1.5 * uBlaze) + vec3(.004, .018, .024) * (1. - m * .5);
          inner += vec3(.10, .42, .50) * uBlaze * (.10 + .55 * m * m * m);
          glass *= 1. + 1.3 * uBlaze;
          float a = in_ * hide * uGlow.w;
          col.rgb = mix(col.rgb, (inner + glass), a);
          light *= 1. - a * .92;
          col.a = mix(col.a, 1., a * .97);
          light += vec3(.22, .62, .72) * (.05 + .13 * g) * exp(-max(m - 1., 0.) * 5.) * (1. - in_) * hide * uGlow.w;
          // lit: a bright edge, and a wide soft halo that dies away before the cut-off
          float out_ = max(m - 1., 0.);
          light += vec3(.34, .86, 1.) * uBlaze * (.85 * exp(-out_ * 9.) + .30 * exp(-out_ * 1.9)) * smoothstep(4.5, 2.6, out_) * (1. - in_) * hide * uGlow.w;
        }
      }
    }
    o = vec4(col.rgb + light * (1.), col.a);
  }`;

  /* ---------- Glow and finish ---------- */
  const DOWN = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut;
  void main(){
    vec3 c = texture(uTex, uv).rgb * 4.;
    c += texture(uTex, uv + uStep * vec2(1, 1)).rgb + texture(uTex, uv + uStep * vec2(-1, 1)).rgb + texture(uTex, uv + uStep * vec2(1, -1)).rgb + texture(uTex, uv - uStep).rgb;
    c /= 8.; c = min(c, vec3(12.));
    float l = max(c.r, max(c.g, c.b)); c *= max(l - uCut, 0.) / max(l, 1e-4);
    o = vec4(c, 1.);
  }`;
  const UP = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep; uniform float uMix;
  void main(){
    vec3 c = vec3(0.);
    c += texture(uTex, uv + uStep * vec2(-2, 0)).rgb + texture(uTex, uv + uStep * vec2(2, 0)).rgb + texture(uTex, uv + uStep * vec2(0, 2)).rgb + texture(uTex, uv + uStep * vec2(0, -2)).rgb;
    c += 2. * (texture(uTex, uv + uStep * vec2(-1, 1)).rgb + texture(uTex, uv + uStep).rgb + texture(uTex, uv + uStep * vec2(1, -1)).rgb + texture(uTex, uv - uStep).rgb);
    o = vec4(c / 12. * uMix, 1.);
  }`;
  const FINISH = `${HEAD}
  in vec2 uv; out vec4 o; uniform sampler2D uTex, uBloom; uniform float uExpo, uTime, uFade;
  vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
  void main(){
    vec3 c = texture(uTex, uv).rgb + texture(uBloom, uv).rgb * .075;
    vec2 v = uv - .5;
    c *= uExpo * (1. - .75 * dot(v, v));
    c = pow(film(c), vec3(1. / 2.2));
    float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453);
    c += (n - .5) * .022;
    o = vec4(c * uFade, 1.);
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
    const logs = gl.getAttachedShaders(p.program).map((s) => gl.getShaderInfoLog(s)).join('\n');
    throw new Error(logs || gl.getProgramInfoLog(p.program));
  }
  const loc = (p, name) => (name in p.at ? p.at[name] : (p.at[name] = gl.getUniformLocation(p.program, name)));

  function texture(w, h, internal, format, type, { filter = gl.LINEAR, wrap = gl.CLAMP_TO_EDGE, data = null } = {}) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  }
  function target(w, h, internal = gl.RGBA16F, format = gl.RGBA, type = gl.HALF_FLOAT, options) {
    const tex = texture(w, h, internal, format, type, options);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }
  function drop(t) { if (!t) return; gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }

  let aniso = null;
  const sharpen = () => { if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); };

  function open() {
    if (gl || failed || !canvas) return !failed && Boolean(gl);
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) { failed = true; gl = null; return false; }
    aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    small = Math.min(screen.width, screen.height) < 600;
    try {
      P = { noise: build(QUAD, NOISE), sky: build(QUAD, SKY), dust: build(DUST, DUST_F), figure: build(QUAD, FIGURE), down: build(QUAD, DOWN), up: build(QUAD, UP), finish: build(QUAD, FINISH) };
      Object.values(P).forEach(check);
    } catch (error) { console.info('Universe', error.message); failed = true; gl = null; return false; }
    gl.bindVertexArray(gl.createVertexArray());
    T = {};
    const clouds = target(512, 512, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { filter: gl.LINEAR_MIPMAP_LINEAR, wrap: gl.REPEAT });
    gl.viewport(0, 0, 512, 512);
    gl.useProgram(P.noise.program);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, clouds.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    sharpen();
    T.noise = clouds.tex;
    T.ink = texture(1, 1, gl.R8, gl.RED, gl.UNSIGNED_BYTE, { data: new Uint8Array([0]), wrap: gl.REPEAT });
    T.ideas = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { data: new Uint8Array([0, 0, 0, 255]) });
    const page = new Image();
    page.onload = () => {
      if (!gl) return;
      gl.bindTexture(gl.TEXTURE_2D, T.ink);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, page);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      sharpen();
      api.written = true;
      api.onwrite?.();
    };
    page.src = WRITING;
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); failed = true; gl = null; api.onlost?.(); });
    return true;
  }

  function resize() {
    if (!gl) return;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.6) * quality;
    const W = Math.max(2, Math.round(w * ratio));
    const H = Math.max(2, Math.round(h * ratio));
    if (T.main && T.main.w === W && T.main.h === H) return;
    canvas.width = W;
    canvas.height = H;
    drop(T.main);
    (T.glow || []).forEach(drop);
    T.main = target(W, H);
    T.glow = [];
    let gw = W;
    let gh = H;
    for (let i = 0; i < 6; i++) { gw = Math.max(2, gw >> 1); gh = Math.max(2, gh >> 1); T.glow.push(target(gw, gh)); }
    pixels = 2 / H;
    api.aspect = w / h;
    api.width = w;
    api.height = h;
  }

  /* Slower machines get fewer pixels, never fewer ideas */
  const spent = [];
  function judge(ms) {
    if (ms > 200) return;
    spent.push(ms);
    if (spent.length < 45) return;
    const mid = spent.sort((a, b) => a - b)[22];
    spent.length = 0;
    if (mid > 21 && quality > 0.5) { quality = Math.max(0.5, quality * 0.84); resize(); }
  }

  const bind = (p, unit, name, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc(p, name), unit); };
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sub = (a, b) => a.map((v, i) => v - b[i]);

  let view = null;
  function aim(s) {
    const back = norm(sub(s.eye, s.look));
    const right = norm(cross([0, 1, 0], back));
    const up = cross(back, right);
    const tan = Math.tan((s.fov * Math.PI) / 360);
    view = { eye: s.eye, right, up, back, lens: [tan * api.aspect, tan], shift: s.shift || [0, 0] };
    return view;
  }
  // Where a place in the scene lands on screen, from 0 to 1
  function project(p) {
    const d = sub(p, view.eye);
    const z = -dot(d, view.back);
    return [(dot(d, view.right) / view.lens[0] / z + view.shift[0] + 1) / 2, (1 - dot(d, view.up) / view.lens[1] / z - view.shift[1]) / 2, z];
  }

  // The disc leans towards the camera and to one side
  const LEAN = (24 * Math.PI) / 180;
  const ROLL = (-15 * Math.PI) / 180;
  const N = norm([Math.sin(ROLL) * Math.cos(LEAN) * -1, Math.cos(ROLL) * Math.cos(LEAN), Math.sin(LEAN)]);
  const U = norm(cross(N, [0, 0, 1]).map((v) => -v));
  const V = cross(N, U);

  function common(p, s) {
    gl.useProgram(p.program);
    gl.uniform3fv(loc(p, 'uEye'), view.eye);
    gl.uniformMatrix3fv(loc(p, 'uView'), false, [...view.right, ...view.up, ...view.back]);
    gl.uniform2fv(loc(p, 'uLens'), view.lens);
    gl.uniform2fv(loc(p, 'uShift'), view.shift);
    gl.uniform1f(loc(p, 'uTime'), s.time);
    gl.uniform3fv(loc(p, 'uCore'), s.core);
    gl.uniform3fv(loc(p, 'uN'), N);
    gl.uniform3fv(loc(p, 'uU'), U);
    gl.uniform3fv(loc(p, 'uV'), V);
    gl.uniform1f(loc(p, 'uSize'), s.size);
    gl.uniform2fv(loc(p, 'uDrift'), s.drift);
    gl.uniform1f(loc(p, 'uLit'), s.lit);
    gl.uniform1f(loc(p, 'uWorld'), s.world);
  }

  function ideas(source) {
    gl.bindTexture(gl.TEXTURE_2D, T.ideas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  function draw(s) {
    if (!gl) return;
    resize();
    aim(s);
    const { main, glow } = T;
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
    gl.viewport(0, 0, main.w, main.h);
    let p = P.sky;
    common(p, s);
    bind(p, 0, 'uNoise', T.noise);
    bind(p, 1, 'uInk', T.ink);
    gl.uniform3fv(loc(p, 'uHand'), s.hand);
    gl.uniform1f(loc(p, 'uAspect'), api.aspect);
    gl.uniform1f(loc(p, 'uCalm'), s.calm ? 1 : 0);
    gl.uniform1f(loc(p, 'uDim'), s.dim);
    gl.uniform1f(loc(p, 'uPixel'), pixels);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    p = P.dust;
    common(p, s);
    gl.uniform1f(loc(p, 'uPx'), main.h / 900);
    gl.uniform1f(loc(p, 'uDim'), s.dim);
    gl.drawArrays(gl.POINTS, 0, small ? 14000 : 30000);

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    p = P.figure;
    common(p, s);
    bind(p, 0, 'uInk', T.ink);
    bind(p, 1, 'uIdeas', T.ideas);
    gl.uniform3fv(loc(p, 'uElbow'), s.elbow);
    gl.uniform3fv(loc(p, 'uWrist'), s.wrist);
    gl.uniform4fv(loc(p, 'uRing'), s.rings.flatMap((r) => [...r.n, r.R]));
    gl.uniform3fv(loc(p, 'uRingX'), s.rings.flatMap((r) => r.x));
    gl.uniform4fv(loc(p, 'uOrb'), s.orbs.flat());
    gl.uniform4fv(loc(p, 'uGlow'), s.glow);
    gl.uniform1f(loc(p, 'uBlaze'), s.blaze);
    gl.uniform1f(loc(p, 'uSpin'), s.spin);
    gl.uniform1f(loc(p, 'uPixel'), pixels);
    gl.uniform3fv(loc(p, 'uMid'), s.mid);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);

    // light spills: down the chain, then back up
    p = P.down;
    gl.useProgram(p.program);
    let from = main;
    glow.forEach((to, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
      gl.viewport(0, 0, to.w, to.h);
      bind(p, 0, 'uTex', from.tex);
      gl.uniform2f(loc(p, 'uStep'), 1 / from.w, 1 / from.h);
      gl.uniform1f(loc(p, 'uCut'), i ? 0 : 0.35);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      from = to;
    });
    p = P.up;
    gl.useProgram(p.program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = glow.length - 1; i > 0; i--) {
      const to = glow[i - 1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
      gl.viewport(0, 0, to.w, to.h);
      bind(p, 0, 'uTex', glow[i].tex);
      gl.uniform2f(loc(p, 'uStep'), 0.5 / glow[i].w, 0.5 / glow[i].h);
      gl.uniform1f(loc(p, 'uMix'), 0.72);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.disable(gl.BLEND);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, main.w, main.h);
    p = P.finish;
    gl.useProgram(p.program);
    bind(p, 0, 'uTex', main.tex);
    bind(p, 1, 'uBloom', glow[0].tex);
    gl.uniform1f(loc(p, 'uExpo'), s.expo);
    gl.uniform1f(loc(p, 'uTime'), s.calm ? 0 : s.time);
    gl.uniform1f(loc(p, 'uFade'), s.fade ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const api = { canvas, open, resize, draw, judge, ideas, aim, project, aspect: 1.6, width: 1, height: 1, written: false, onwrite: null, onlost: null };
  return api;
})();
