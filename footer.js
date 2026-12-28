'use strict';

// The end of every page: the name stands at the edge of still, dark water. Drops send
// rings across it, and where the rings meet they interfere, as waves do.
// The letters are plain SVG text. Only the water below them is drawn here, so without
// WebGL 2 or this file the footer is simply the name with the last line under it.
(() => {
  const sea = document.querySelector('.foot-sea');
  if (!sea || !window.WebGL2RenderingContext) return;
  const root = document.documentElement;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = sea.querySelector('canvas');
  const DROPS = 12;
  const SPEED = 118;          // how fast a ring spreads, in pixels a second
  const LIFE = 6;             // seconds until a ring has faded
  const GAP = 0.042;          // a thin dark line between the letters and their reflection, as a share of their height
  const drops = Array.from({ length: DROPS }, () => ({ x: 0, z: 0, at: -99, size: 0 }));
  let next = 0;
  let gl = null;
  let at = null;              // uniform places
  let width = 0;
  let height = 0;
  let finer = 1;              // smaller rings on a narrow screen
  let raf = 0;
  let last = 0;
  let clock = 0;
  let risen = still.matches ? 1 : 0;
  let nextOwn = 0.5;
  const opening = [0.24, 0.52, 0.79];
  let seen = false;

  const VERTEX = `#version 300 es
  void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
  const WATER = `#version 300 es
  precision highp float;
  uniform vec2 size; uniform float ratio, time, tall, sunk, gap, finer; uniform vec4 drops[${DROPS}]; uniform sampler2D name;
  out vec4 color;
  // The surface seen from low above it: the far side, by the letters, is squeezed flat
  vec2 plane(vec2 p){ float s = finer / (.3 + .7 * p.y / size.y); return vec2((p.x - size.x * .5) * s, 420. * s); }
  vec2 slope(vec2 w){
    vec2 n = .020 * vec2(.5, 1.) * cos(dot(w, vec2(.011, .021)) + time * .9)
           + .016 * vec2(-.7, 1.) * cos(dot(w, vec2(-.017, .030)) + time * 1.2)
           + .010 * vec2(.9, .8) * cos(dot(w, vec2(.043, .037)) - time * 1.7);
    for (int i = 0; i < ${DROPS}; i++) {
      float age = time - drops[i].z; if (age > ${LIFE}.) continue;
      vec2 d = w - drops[i].xy; float r = length(d) + .001, q = r - age * ${SPEED}.;
      float a = drops[i].w * exp(-q * q / 5200.) * exp(-age * .55) * smoothstep(${LIFE}., ${LIFE - 1}., age) / sqrt(1. + r / 130.);
      n += d / r * a * sin(q * .105);
    }
    return n;
  }
  float letters(vec2 p, float soft){
    vec2 q = vec2(p.x / size.x, (p.y - gap + sunk) / tall);
    return q.y > 1. || q.y < 0. ? 0. : textureLod(name, q, soft).r;
  }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
    float d = p.y / size.y;
    vec2 n = slope(plane(p));
    float reach = 16. + 190. * d;
    vec2 m = p + n * vec2(.8, 1.5) * reach;
    float soft = .6 + 2.4 * d;
    float l = (letters(m, soft) * 2. + letters(m + vec2(0., 2. + 5. * d), soft) + letters(m - vec2(0., 2. + 5. * d), soft)) * .25;
    vec3 c = vec3(.86, .87, .88) * l * mix(.62, .12, smoothstep(0., .95, d));
    // Three far lights, one for each course, catch the side of every wave that leans back
    float x = p.x + n.x * (160. + 700. * d), wide = size.x * .075 + 60. * d;
    vec3 far = vec3(.95, .57, .42) * exp(-pow((x - size.x * .2) / wide, 2.))
             + vec3(.78, .83, .88) * exp(-pow((x - size.x * .5) / wide, 2.)) * .8
             + vec3(1., .77, .34) * exp(-pow((x - size.x * .8) / wide, 2.));
    c += far * (smoothstep(.012, .05, n.y) * .16 + smoothstep(.045, .17, n.y) * .75) * (1. - .45 * d);
    c += vec3(.5, .54, .6) * smoothstep(.05, .22, n.y) * .3;
    c *= mix(1., .3, smoothstep(.62, .95, d));
    color = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
  }`;

  function start() {
    gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, WATER]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    at = Object.fromEntries(['size', 'ratio', 'time', 'tall', 'sunk', 'gap', 'finer', 'drops'].map((key) => [key, gl.getUniformLocation(program, key)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    return true;
  }

  /* A picture of the letters for the water to mirror, each one where the browser put it. */
  const shown = () => [...sea.querySelectorAll('svg')].find((svg) => svg.getClientRects().length);
  let tall = 1;
  function measure() {
    const svg = shown();
    if (!svg || !canvas.clientWidth) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const box = svg.getBoundingClientRect();
    const outer = canvas.getBoundingClientRect();
    width = outer.width;
    height = outer.height;
    tall = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const picture = document.createElement('canvas');
    picture.width = canvas.width;
    picture.height = Math.round(tall * ratio);
    const pen = picture.getContext('2d');
    const zoom = box.width / svg.viewBox.baseVal.width * ratio;
    pen.fillRect(0, 0, picture.width, picture.height);
    pen.translate((box.left - outer.left) * ratio, 0);
    pen.scale(zoom, zoom);
    pen.fillStyle = '#fff';
    for (const text of svg.querySelectorAll('text')) {
      const look = getComputedStyle(text);
      pen.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
      for (let i = 0; i < text.textContent.length; i++) {
        const spot = text.getStartPositionOfChar(i);
        pen.fillText(text.textContent[i], spot.x, spot.y);
      }
    }
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, width, height);
    gl.uniform1f(at.ratio, ratio);
    gl.uniform1f(at.tall, tall);
    gl.uniform1f(at.gap, Math.max(5, tall * GAP));
    finer = Math.min(1.9, Math.max(1, 1000 / width));
    gl.uniform1f(at.finer, finer);
    if (!raf) draw();
  }

  /* x and y are pixels from the top left corner of the water. */
  function drop(x, y, size) {
    const s = finer / (0.3 + 0.7 * y / height);
    drops[next] = { x: (x - width / 2) * s, z: 420 * s, at: clock, size };
    next = (next + 1) % DROPS;
  }

  function draw() {
    const sunk = (1 - risen) * tall * 1.04;
    sea.style.setProperty('--sunk', `${sunk.toFixed(2)}px`);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.sunk, sunk);
    gl.uniform4fv(at.drops, drops.flatMap((d) => [d.x, d.z, d.at, d.size]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    if (risen < 1) {
      rising = Math.min(1, rising + dt / 1.7);
      risen = 1 - (1 - rising) ** 4;
    }
    if (clock > nextOwn) {
      // The first three fall under the three lights. After that they fall anywhere, some beside the cat.
      const cat = !opening.length && root.classList.contains('has-cat') && Math.random() < 0.4;
      const x = opening.length ? width * opening.shift() : cat ? width - 90 : width * (0.08 + Math.random() * 0.84);
      drop(x, height * (cat ? 0.6 : 0.15 + Math.random() * 0.35), 0.5);
      nextOwn = clock + (opening.length ? 0.45 : 1 + Math.random() * 1.4);
    }
    draw();
    raf = requestAnimationFrame(frame);
  }
  let rising = 0;
  function run(on) {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!on || still.matches) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  let from = null;
  function touch(event) {
    if (!raf) return;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (y < 0) { from = null; return; }
    const press = event.type === 'pointerdown';
    if (!press && from && Math.hypot(x - from.x, (y - from.y) * 2) < 70) return;
    from = { x, y };
    drop(x, y, press ? 0.75 : 0.32);
  }

  if (!start()) return;
  root.classList.add('has-sea');
  measure();
  new ResizeObserver(measure).observe(canvas);
  document.fonts?.ready.then(measure);
  sea.addEventListener('pointermove', touch, { passive: true });
  sea.addEventListener('pointerdown', touch, { passive: true });
  canvas.addEventListener('webglcontextlost', () => {
    run(false);
    root.classList.remove('has-sea');
    sea.style.removeProperty('--sunk');
  });
  still.addEventListener('change', () => { risen = 1; draw(); run(seen); });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(seen); }).observe(canvas);
})();
