'use strict';
document.documentElement.classList.add('js');

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const num = n => String(n).padStart(2, '0');
const isPlaceholder = v => !v || /^\[.*\]$/.test(String(v).trim());
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';

function add(parent, tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (cls) node.className = cls;
  parent.append(node);
  return node;
}
function fields(parent, values) {
  for (const [key, value] of Object.entries(values)) if (value) {
    const block = add(parent, 'div');
    if (key) add(block, 'h3', key);
    add(block, 'p', value);
  }
}
function src(item, small) { return small && item.preview ? 'previews/' + item.file : item.file; }
function thumb(item, cls) {
  const img = new Image();
  img.alt = item.alt || '';
  img.loading = 'lazy';
  img.decoding = 'async';
  if (cls) img.className = cls;
  img.onerror = () => { img.onerror = null; img.src = item.file; };
  img.src = src(item, true);
  return img;
}
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

/* ---------- Text content ---------- */
document.title = artist.name + ' — ' + artist.role;
$$('.brand-name, .foot-name, .curtain-name').forEach(n => n.textContent = artist.name);
$('.role').textContent = artist.role;
$('.foot-year').textContent = '© ' + new Date().getFullYear();

const title = $('.title');
title.setAttribute('aria-label', artist.name);
[...artist.name].forEach((ch, i) => {
  const s = add(title, 'span', ch, 'ch');
  s.setAttribute('aria-hidden', 'true');
  s.style.setProperty('--i', i);
});

$('.statement').textContent = artist.bio;
const facts = $('.facts');
for (const [k, v] of [['Location', artist.location], ['Availability', artist.availability], ['Discipline', artist.role]]) {
  if (!v) continue;
  const row = add(facts, 'div');
  add(row, 'dt', k);
  add(row, 'dd', v);
}

Object.entries(artist.cv || {}).forEach(([k, v], i) => {
  if (!v) return;
  const row = add($('#resume'), 'div', null, 'cv-row');
  add(row, 'span', num(i + 1), 'cv-num');
  add(row, 'h3', k);
  add(row, 'p', v);
});
if (artist.pdf) {
  const a = add($('#pdf'), 'a', 'Download CV ↓', 'ghost');
  a.href = artist.pdf;
  a.download = '';
} else $('#pdf').textContent = '[Add CV PDF]';

const mail = $('#mail');
mail.innerHTML = '<span></span>' + ARROW;
mail.firstChild.textContent = artist.email;
if (artist.email.includes('@')) mail.href = 'mailto:' + artist.email;
(Array.isArray(artist.links) ? artist.links : []).forEach(l => {
  if (!l.label) return;
  const a = add($('#links'), 'a', l.label + ' ↗');
  if (l.url) { a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; }
});

const track = $('.marquee-track');
for (let k = 0; k < 2; k++) {
  const group = add(track, 'div', null, 'marquee-group');
  for (let j = 0; j < 4; j++) {
    add(group, 'span', artist.name);
    add(group, 'b', '✦');
    add(group, 'em', artist.role);
    add(group, 'b', '✦');
  }
}

/* ---------- Data ---------- */
const works = projects.flatMap(project => project.images.map(item => ({ ...item, project })));
const slides = works.filter(w => w.hero);
slides.sort((a, b) => Number(!!b.opening) - Number(!!a.opening));
if (!slides.length) slides.push(works[0]);
$('#work .sec-meta').textContent = `${num(works.length)} frames — ${num(projects.length)} projects`;
const captionOf = item => isPlaceholder(item.project.title) ? item.alt : item.project.title;

/* ---------- Ambient tint sampled from the artwork ---------- */
const sampler = document.createElement('canvas');
sampler.width = sampler.height = 24;
function tintFrom(img) {
  try {
    const ctx = sampler.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 24, 24);
    const d = ctx.getImageData(0, 0, 24, 24).data;
    let r = 0, g = 0, b = 0, w = 0;
    for (let i = 0; i < d.length; i += 4) {
      const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
      const weight = 1 + (max - min) / 32; // favour saturated pixels
      r += d[i] * weight; g += d[i + 1] * weight; b += d[i + 2] * weight; w += weight;
    }
    r /= w * 255; g /= w * 255; b /= w * 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0;
    if (max !== min) {
      const c = max - min;
      h = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    const sat = max === min ? 0 : Math.min(85, Math.max(40, ((max - min) / (1 - Math.abs(max + min - 1))) * 140));
    const root = document.documentElement.style;
    root.setProperty('--tint', `hsl(${h.toFixed(0)} ${sat.toFixed(0)}% 66%)`);
    root.setProperty('--tint-deep', `hsl(${h.toFixed(0)} ${(sat * .6).toFixed(0)}% 14%)`);
    if (glr) glr.glow = hslToRgb(h, sat / 100, .62);
  } catch (e) { /* cross-origin (file://) — keep the default tint */ }
}
function hslToRgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
}

/* ---------- WebGL hero renderer (liquid wipe + chromatic split) ---------- */
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D uA,uB;
uniform vec2 sA,sB,uM;
uniform float zA,zB,uP,uT;
uniform vec3 uG;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return (.5*n(p)+.25*n(p*2.03)+.125*n(p*4.01))/.875;}
vec2 fit(vec2 uv,vec2 s,float z){return (uv-.5)*s*z+.5+uM;}
vec3 tap(sampler2D t,vec2 uv,float k){
 return vec3(texture2D(t,uv+vec2(k,0.)).r,texture2D(t,uv).g,texture2D(t,uv-vec2(k,0.)).b);}
void main(){
 float sp=sin(uP*3.14159);
 float f=fbm(v*3.+vec2(uT*.05,uT*.02));
 vec2 d=vec2(f-.5,fbm(v*3.+5.2)-.5)*sp*.32;
 float edge=v.x*.55+(1.-v.y)*.15+f*.35;
 float th=uP*1.5-.25;
 float m=smoothstep(th-.1,th+.1,edge);
 float k=.007*sp;
 vec3 a=tap(uA,fit(v+d,sA,zA),k);
 vec3 b=tap(uB,fit(v-d,sB,zB),k);
 float glow=pow(1.-abs(m*2.-1.),3.)*sp;
 gl_FragColor=vec4(mix(b,a,m)+uG*glow*.55,1.);
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const U = {};
  for (const name of ['uA', 'uB', 'sA', 'sB', 'uM', 'zA', 'zB', 'uP', 'uT', 'uG']) U[name] = gl.getUniformLocation(prog, name);
  const makeTex = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [p, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, p, val);
    return t;
  };
  const layers = [{ tex: makeTex(), ratio: 1.78, born: 0 }, { tex: makeTex(), ratio: 1.78, born: 0 }];
  const r = { glow: [1, .55, .3], progress: 0, transitioning: false, hasImage: false, mouse: [0, 0], target: [0, 0] };

  function upload(layer, img) {
    gl.bindTexture(gl.TEXTURE_2D, layer.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); // throws on tainted images
    layer.ratio = img.naturalWidth / img.naturalHeight;
    layer.born = performance.now();
  }
  r.show = img => {
    if (!r.hasImage) { upload(layers[0], img); r.hasImage = true; return; }
    if (r.transitioning) { layers.reverse(); r.transitioning = false; }
    upload(layers[1], img);
    r.start = performance.now();
    r.transitioning = true;
  };
  r.resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const zoom = born => motion.matches ? .94 - .07 * Math.min(1, (performance.now() - born) / 14000) : .94;
  const cover = ratio => {
    const ca = canvas.width / canvas.height;
    return ratio > ca ? [ca / ratio, 1] : [1, ratio / ca];
  };
  r.draw = now => {
    if (!r.hasImage) return;
    if (r.transitioning) {
      const t = Math.min(1, (now - r.start) / (motion.matches ? 1700 : 600));
      r.progress = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      if (t >= 1) { layers.reverse(); r.transitioning = false; r.progress = 0; }
    }
    r.mouse[0] += (r.target[0] - r.mouse[0]) * .05;
    r.mouse[1] += (r.target[1] - r.mouse[1]) * .05;
    const [A, B] = layers;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.uniform1i(U.uA, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.tex); gl.uniform1i(U.uB, 1);
    gl.uniform2fv(U.sA, cover(A.ratio));
    gl.uniform2fv(U.sB, cover(B.ratio));
    gl.uniform1f(U.zA, zoom(A.born));
    gl.uniform1f(U.zB, zoom(B.born));
    gl.uniform1f(U.uP, r.transitioning ? r.progress : 0);
    gl.uniform1f(U.uT, now / 1000);
    gl.uniform2fv(U.uM, r.mouse);
    gl.uniform3fv(U.uG, r.glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return r;
}

const cover = $('#cover'), canvas = $('canvas', cover), fallback = $('.fallback', cover);
let glr = null;
try { glr = createRenderer(canvas); } catch (e) { glr = null; }
function useFallback() {
  glr = null;
  cover.classList.add('no-gl');
}
if (!glr) useFallback();
else {
  glr.resize();
  new ResizeObserver(() => glr && glr.resize()).observe(canvas);
}
function showOnCover(img) {
  if (glr) {
    try { glr.show(img); return; } catch (e) { useFallback(); }
  }
  const old = $$('img', fallback);
  img.alt = '';
  fallback.append(img);
  setTimeout(() => old.forEach(o => o.remove()), 1300);
}

/* ---------- Hero slides + autoplay ---------- */
const strip = $('#strip');
const DURATION = 7000;
let slide = 0, request = 0, elapsed = 0, hoverHero = false, heroVisible = true;
slides.forEach((item, i) => {
  const b = add(strip, 'button', null, 'seg');
  b.setAttribute('aria-label', 'Show slide ' + (i + 1) + ': ' + item.alt);
  add(b, 'span', null, 'seg-fill');
  const pop = add(b, 'span', null, 'seg-pop');
  pop.append(thumb(item));
  b.onclick = () => feature(i, true);
});
let firstLoad = null;
function feature(delta, absolute) {
  slide = absolute ? delta : (slide + delta + slides.length) % slides.length;
  const item = slides[slide], id = ++request;
  elapsed = 0;
  $$('.seg', strip).forEach((b, i) => {
    b.classList.toggle('done', i < slide);
    b.setAttribute('aria-pressed', i === slide);
    b.style.setProperty('--fill', i === slide && !motion.matches ? 1 : 0);
  });
  $('.hero-ctrl output').innerHTML = '<b>' + num(slide + 1) + '</b><i>/</i>' + num(slides.length);
  const scene = $('.scene');
  scene.classList.remove('swap');
  void scene.offsetWidth;
  scene.classList.add('swap');
  $('.scene-num').textContent = num(slide + 1);
  $('.scene-alt').textContent = captionOf(item);
  const p = loadImage(item.file).then(img => {
    if (id !== request) return;
    showOnCover(img);
    tintFrom(img);
    const next = slides[(slide + 1) % slides.length];
    if (next !== item) new Image().src = next.file;
  }).catch(() => {});
  if (!firstLoad) firstLoad = p;
}
$$('.hero-ctrl button').forEach((b, i) => {
  b.innerHTML = ARROW;
  b.onclick = () => feature(i ? 1 : -1);
});
cover.onclick = () => openWork(works.indexOf(slides[slide]));
cover.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cover.onclick(); } };
cover.dataset.cursor = 'Open';
const hero = $('.hero');
hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverHero = true; });
hero.addEventListener('pointerleave', () => { hoverHero = false; if (glr) glr.target = [0, 0]; });
hero.addEventListener('pointermove', e => {
  if (!glr || !motion.matches || e.pointerType !== 'mouse') return;
  glr.target = [(e.clientX / innerWidth - .5) * -.04, (e.clientY / innerHeight - .5) * .03];
});
new IntersectionObserver(([en]) => heroVisible = en.isIntersecting).observe(hero);
feature(0);

/* ---------- Intro curtain ---------- */
(function curtain() {
  const body = document.body, count = $('.curtain-count');
  const finish = () => {
    count.textContent = '100';
    body.classList.remove('loading');
    body.classList.add('ready');
  };
  if (!motion.matches) { finish(); return; }
  const t0 = performance.now();
  let loaded = false;
  Promise.race([firstLoad.catch(() => {}), new Promise(r => setTimeout(r, 3500))]).then(() => loaded = true);
  (function step(now) {
    const t = Math.min(1, (now - t0) / 1300);
    const v = Math.floor((1 - Math.pow(1 - t, 3)) * (loaded ? 100 : 96));
    count.textContent = String(v).padStart(3, '0');
    if (t >= 1 && loaded) setTimeout(finish, 120);
    else requestAnimationFrame(step);
  })(t0);
})();

/* ---------- Single animation loop ---------- */
let last = performance.now();
const dialog = $('dialog');
function frame(now) {
  const dt = Math.min(64, now - last);
  last = now;
  if (heroVisible) {
    if (glr) glr.draw(now);
    const playing = motion.matches && slides.length > 1 && !hoverHero && !dialog.open && !document.hidden && document.body.classList.contains('ready');
    if (playing) {
      elapsed += dt;
      const seg = strip.children[slide];
      if (seg) seg.style.setProperty('--fill', Math.min(1, elapsed / DURATION));
      if (elapsed >= DURATION) feature(1);
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- Scroll: nav state, progress, hero parallax ---------- */
const nav = $('.nav'), bar = $('.progressbar');
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle('scrolled', y > 40);
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (motion.matches && y < innerHeight * 1.2) hero.style.setProperty('--sy', (y / innerHeight).toFixed(4));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Gallery (justified rows, uncropped) ---------- */
const grid = $('#grid');
works.forEach((item, i) => {
  const b = add(grid, 'button', null, 'tile');
  const ratio = item.ratio || (item.portrait ? .8 : item.wide ? 2.2 : 1.778);
  b.style.setProperty('--r', ratio);
  b.style.setProperty('--d', (i % 3) * 90 + 'ms');
  b.dataset.cursor = 'View';
  b.setAttribute('aria-label', 'Open ' + item.alt);
  const frameEl = add(b, 'span', null, 't-frame');
  const img = thumb(item);
  if (!item.ratio) img.addEventListener('load', () => b.style.setProperty('--r', img.naturalWidth / img.naturalHeight), { once: true });
  frameEl.append(img);
  add(b, 'span', num(i + 1), 't-num');
  const cap = add(b, 'span', null, 't-cap');
  add(cap, 'span', captionOf(item));
  b.onclick = () => openWork(i);
  b.addEventListener('pointermove', e => {
    if (!motion.matches || e.pointerType !== 'mouse') return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
  b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', 0); b.style.setProperty('--my', 0); });
});
add(grid, 'i', null, 'filler');

/* ---------- Light study compare ---------- */
const pair = ['sunset', 'night'].map(tag => works.find(w => w.compare === tag));
if (pair.every(Boolean)) {
  const study = $('#study'), split = $('.split'), range = $('input', split);
  study.hidden = false;
  split.dataset.cursor = 'Drag';
  split.prepend(...pair.map((item, i) => {
    const img = new Image();
    img.loading = 'lazy';
    img.alt = item.alt;
    img.src = item.file;
    $$('.legend button')[i].onclick = () => openWork(works.indexOf(item));
    return img;
  }));
  const setPct = v => split.style.setProperty('--pct', v + '%');
  range.oninput = () => setPct(range.value);
  // one-time sweep hint when the slider first comes into view
  if (motion.matches) {
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      (function sweep(now) {
        const t = Math.min(1, (now - t0) / 2200);
        const v = 50 + Math.sin(t * Math.PI * 2) * 22 * (1 - t);
        range.value = v;
        setPct(v);
        if (t < 1 && document.activeElement !== range) requestAnimationFrame(sweep);
      })(t0);
    }, { threshold: .5 });
    io.observe(split);
  }
} else $('.study-link').remove();

/* ---------- Reveal on scroll ---------- */
const revealables = $$('.tile, .reveal-text, .sec-num, .sec-meta, .cv-row, .statement, .facts > div, .huge span, .mail, #links a, .split, .marquee');
// Position check instead of IntersectionObserver: Chrome reports fully clip-path'ed
// elements as never intersecting, which kept hidden tiles hidden forever.
if (motion.matches) {
  let pending = revealables, queued = false;
  const check = () => {
    queued = false;
    const limit = innerHeight * .94;
    pending = pending.filter(n => {
      const r = n.getBoundingClientRect();
      if (r.top < limit && r.bottom > 0) { n.classList.add('in'); return false; }
      return r.bottom <= 0 ? (n.classList.add('in'), false) : true; // already scrolled past (e.g. anchor jump)
    });
    if (!pending.length) { removeEventListener('scroll', queue); removeEventListener('resize', queue); }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  check();
} else revealables.forEach(n => n.classList.add('in'));

/* ---------- Custom cursor ---------- */
if (finePointer.matches) {
  const cur = $('.cursor'), label = $('span', cur);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const t = e.target.closest && e.target.closest('[data-cursor]');
    cur.classList.toggle('on', !!t && !dialog.open);
    if (t) label.textContent = t.dataset.cursor;
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  (function follow() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(follow);
  })();
  document.documentElement.classList.add('fine');
}

/* ---------- Viewer ---------- */
let current = 0;
const vImg = $('.v-stage img'), rail = $('.v-rail');
works.forEach((item, i) => {
  const b = add(rail, 'button');
  b.setAttribute('aria-label', 'Show artwork ' + (i + 1));
  b.append(thumb(item));
  b.onclick = () => openWork(i);
});
function openWork(index) {
  current = (index + works.length) % works.length;
  const item = works[current], p = item.project;
  vImg.src = item.file;
  vImg.alt = item.alt;
  if (motion.matches) vImg.animate([{ opacity: 0, transform: 'scale(.97)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  $('.v-orig').href = item.file;
  $('.v-bar output').innerHTML = '<b>' + num(current + 1) + '</b> / ' + num(works.length);
  $('.v-title').textContent = captionOf(item);
  $$('button', rail).forEach((b, i) => b.toggleAttribute('aria-current', i === current));
  const info = $('#details');
  info.replaceChildren();
  if (p.title) add(info, 'h2', p.title);
  fields(info, { '': p.description, Contributions: p.role, Software: p.software, Credits: p.credits });
  if (!dialog.open) dialog.showModal();
  rail.children[current].scrollIntoView({ inline: 'center', block: 'nearest', behavior: motion.matches ? 'smooth' : 'auto' });
  const nxt = works[(current + 1) % works.length];
  new Image().src = nxt.file;
}
vImg.addEventListener('load', () => tintFrom(vImg));
$('.v-prev').innerHTML = $('.v-next').innerHTML = ARROW;
$('.v-prev').onclick = () => openWork(current - 1);
$('.v-next').onclick = () => openWork(current + 1);
$('.v-close').onclick = () => dialog.close();
dialog.addEventListener('click', e => { if (e.target === dialog || e.target.classList.contains('v-stage')) dialog.close(); });

document.addEventListener('keydown', e => {
  const delta = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!delta || e.target.type === 'range' || e.altKey || e.metaKey || e.ctrlKey) return;
  if (dialog.open) openWork(current + delta);
  else if (scrollY < hero.offsetHeight / 2) feature(delta);
});
for (const surface of [$('.v-stage'), cover]) {
  let start = null;
  surface.addEventListener('touchstart', e => start = e.touches[0], { passive: true });
  surface.addEventListener('touchend', e => {
    if (!start) return;
    const t = e.changedTouches[0], dx = start.clientX - t.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(start.clientY - t.clientY) * 2) {
      if (dialog.open) openWork(current + Math.sign(dx)); else feature(Math.sign(dx));
    }
    start = null;
  }, { passive: true });
}
