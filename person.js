'use strict';

// The person: a coat, a scarf and a little wind, as a distance field in metres.
// Feet at the origin, looking towards −z. Shared by the universe and the roadmap steps.
const PERSON = `
  uniform vec3 uElbow, uWrist;    // the right arm, which can lift
  float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h*h*k*.25; }
  float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(ra, rb, h); }
  float egg(vec3 p, vec3 r){ float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }

  float body(vec3 p){
    // legs, weight on the left one
    float d = cap(p, vec3(-.082, .9, .0), vec3(-.098, .49, -.012), .083, .058);
    d = smin(d, cap(p, vec3(-.098, .49, -.012), vec3(-.112, .09, .022), .056, .041), .03);
    float e = cap(p, vec3(.086, .9, .0), vec3(.125, .49, -.045), .083, .057);
    e = smin(e, cap(p, vec3(.125, .49, -.045), vec3(.15, .09, -.02), .055, .041), .03);
    d = min(d, e);
    d = smin(d, egg(p - vec3(-.12, .04, -.03), vec3(.047, .042, .125)), .03);
    d = smin(d, egg(p - vec3(.168, .04, -.075), vec3(.047, .042, .125)), .03);
    // a long coat, moving a little in the wind
    float y = p.y;
    float low = smoothstep(1.12, .46, y);
    float gust = sin(uTime * 1.15 + y * 5.) * .5 + sin(uTime * 1.9 + y * 9. + 1.) * .3;
    vec3 c = p - vec3(low * low * (.035 + .02 * gust), 0., low * .022);
    float wide = mix(.150, .190, smoothstep(1.08, 1.36, y)) + low * (.060 + .014 * gust);
    float deep = mix(.098, .112, smoothstep(1.05, 1.3, y)) + low * .045;
    float tuck = 1. - .7 * smoothstep(1.24, 1.42, y);      // the top of the coat disappears into the shoulders
    wide *= tuck; deep *= tuck;
    float folds = low * .008 * sin(atan(c.x, c.z) * 9. + 1.3 + gust * .4);
    float k = length(c.xz / vec2(wide, deep));
    float coat = (k - 1.) * min(wide, deep) * .92 - folds;
    coat = max(coat, max(y - 1.40, .46 + .02 * sin(c.x * 14. + uTime * 1.2) * low - y));
    d = smin(d, coat, .035);
    // shoulders, collar, neck, head
    float s = cap(p, vec3(-.150, 1.352, .006), vec3(.150, 1.352, .006), .066, .066);
    s = smin(s, cap(vec3(abs(p.x), p.yz), vec3(.02, 1.452, .0), vec3(.15, 1.385, .006), .045, .058), .05);
    s = smin(s, egg(p - vec3(0., 1.31, .004), vec3(.165, .14, .1)), .09);
    d = smin(d, s, .06);
    d = smin(d, cap(p, vec3(0., 1.42, .006), vec3(0., 1.492, -.002), .072, .063), .03);
    float head = smin(cap(p, vec3(0., 1.45, 0.), vec3(0., 1.55, -.006), .047, .046), egg(p - vec3(0., 1.628, -.008), vec3(.077, .108, .094)), .03);
    vec3 hp = p - vec3(0., 1.652, .012);
    float hair = egg(hp, vec3(.0885, .098, .102)) - .0055 * (sin(hp.x * 62. + hp.y * 21.) * sin(hp.y * 55. + 1.) + .7 * sin(hp.z * 70. + hp.x * 33.));
    hair = max(hair, -(hp.y + .078 + hp.z * .1));
    d = min(d, min(head, hair));
    // arms: one at rest, one that lifts
    d = smin(d, cap(p, vec3(-.186, 1.345, .008), vec3(-.243, 1.105, .034), .056, .045), .035);
    d = smin(d, cap(p, vec3(-.243, 1.105, .034), vec3(-.252, .885, -.022), .045, .036), .02);
    d = min(d, egg(p - vec3(-.253, .822, -.036), vec3(.024, .058, .036)));
    d = smin(d, cap(p, vec3(.186, 1.345, .008), uElbow, .056, .045), .035);
    d = smin(d, cap(p, uElbow, uWrist, .045, .035), .02);
    vec3 go = normalize(uWrist - uElbow);
    d = smin(d, cap(p, uWrist + go * .02, uWrist + go * .085, .03, .024), .015);
    d = min(d, cap(p, uWrist + go * .08, uWrist + go * .15 + vec3(.004, .006, 0.), .0125, .009));
    d = min(d, cap(p, uWrist + go * .08 + vec3(.014, -.004, 0.), uWrist + go * .138 + vec3(.026, -.004, 0.), .012, .009));
    d = min(d, cap(p, uWrist + go * .045 + vec3(-.02, .01, 0.), uWrist + go * .095 + vec3(-.045, .022, 0.), .012, .009));
    return d;
  }

  // a scarf, with one end loose in the wind
  float scarf(vec3 p){
    vec3 q = p - vec3(0., 1.462 - .1 * p.z, .004);
    float d = length(vec2(length(q.xz * vec2(1., 1.02)) - .072, q.y * .62)) - .023 - .003 * sin(atan(q.x, q.z) * 7. + q.y * 60.);
    float w = clamp((-.03 - p.x) / .34, 0., 1.);
    float y = 1.45 - w * .10 + w * (.028 * sin(uTime * 2.1 + w * 6.) + .014 * sin(uTime * 3.7 + w * 11.));
    float z = .085 + w * .05 + w * .03 * sin(uTime * 1.7 + w * 5.);
    z += .009 * sin((p.y - y) * 95. + w * 9. + uTime * 1.3) * (.35 + w);
    vec3 t = abs(vec3(p.x + .215, p.y - y, p.z - z)) - vec3(.185, .021 + .020 * w, .002);
    float tail = length(max(t, 0.)) + min(max(t.x, max(t.y, t.z)), 0.) - .005;
    return smin(d, tail * .55, .025);
  }
  float whole(vec3 p){ return min(body(p), scarf(p)); }
`;
