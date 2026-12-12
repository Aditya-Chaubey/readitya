/* lrn · No.37 · Home Movies — helpers, chrome, viewfinder overlay, hero, figures 1–8 (in page order:
 * formats, sensor, pixels, interlace, cadence, planner, zoom, light). Figures 9–17 live in hmfigs.js. */
(() => {
'use strict';

/* ════ basics ════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const ease = t => 1 - Math.pow(1 - t, 3);
const num = v => Math.round(v).toLocaleString('en-IN');
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

/* ════ theme ════ */
const C = { bg: '#0d0a10', panel: '#17121c', grid: 'rgba(255,255,255,.08)', grid2: 'rgba(255,255,255,.22)', ax: '#a99fae', ink: '#f7f1e6', mute: '#6e6475', rec: '#ff4d3d', amber: '#f6a623', yellow: '#f7d64a', teal: '#2bb5a0', blue: '#5a8dee', date: '#ffae3b' };
const F = { ui: 'Karla, system-ui, sans-serif', osd: 'VT323, ui-monospace, monospace', disp: 'Bungee, "Arial Black", sans-serif', hand: '"Covered By Your Grace", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : w * ah / aw), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; o.dpr = dpr; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }
function segs(id, fn) { const el = $('#' + id); const bs_ = $$('button', el); bs_.forEach(b => b.addEventListener('click', () => { bs_.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(13,10,16,.85)', size = 12) { c.font = fnt(700, size); const w = c.measureText(txt).width; let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.fillRect(lx - 5, y - size - 1, w + 10, size + 8); c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(txt, lx, y + 1); }
// OSD text: white camcorder digits with a black outline
function osd(c, txt, x, y, size = 22, col = '#fff', align = 'left') { c.font = `${size}px ${F.osd}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, size / 8); c.strokeStyle = 'rgba(0,0,0,.9)'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); c.textAlign = 'left'; }

/* ════ images, noise and the grade (shared with hmfigs.js) ════ */
const imgCache = {};
function loadImg(name) { if (!imgCache[name]) imgCache[name] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'img/' + name + '.jpg'; }); return imgCache[name]; }
function coverRect(iw, ih, dw, dh, fx = .5, fy = .5) { const s = Math.max(dw / iw, dh / ih), sw = dw / s, sh = dh / s; return [(iw - sw) * fx, (ih - sh) * fy, sw, sh]; }
function makeNoise(size, seed, chroma = false) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d'); const id = c.createImageData(size, size), d = id.data, r = seeded(seed);
  for (let i = 0; i < d.length; i += 4) { if (chroma) { d[i] = r() * 255; d[i + 1] = r() * 255; d[i + 2] = r() * 255; } else { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; } d[i + 3] = 255; }
  c.putImageData(id, 0, 0);
  if (!chroma) return cv;
  const big = document.createElement('canvas'); big.width = big.height = size * 4; const bc = big.getContext('2d'); bc.imageSmoothingEnabled = true; bc.drawImage(cv, 0, 0, size * 4, size * 4); return big;
}
const NOISE = [makeNoise(192, 11), makeNoise(192, 29), makeNoise(192, 47)], CHROMA = makeNoise(48, 5, true);
const scanTile = (() => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 3; const c = cv.getContext('2d'); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, 4, 1); return cv; })();
// grain(): animated overlay grain over a W×H area (amount 0–1)
function grain(c, W, H, amount, t = 0, chroma = 0) {
  if (amount <= 0.002) return;
  c.save(); const tile = NOISE[Math.floor(t * 24) % 3]; const p = c.createPattern(tile, 'repeat'); const ox = Math.floor((t * 977) % 192), oy = Math.floor((t * 613) % 192);
  c.translate(-ox, -oy); c.globalCompositeOperation = 'overlay'; c.globalAlpha = clamp(amount, 0, 1); c.fillStyle = p; c.fillRect(ox, oy, W, H); c.restore();
  if (chroma > 0.002) { c.save(); const p2 = c.createPattern(CHROMA, 'repeat'); const o2 = Math.floor((t * 331) % 190); c.translate(-o2, -o2); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = clamp(chroma, 0, 1); c.fillStyle = p2; c.fillRect(o2, o2, W, H); c.restore(); }
}
function scanlines(c, W, H, a = .25) { c.save(); c.globalAlpha = a; c.fillStyle = c.createPattern(scanTile, 'repeat'); c.fillRect(0, 0, W, H); c.restore(); }
function dateStamp(c, W, H, txt = 'DEC  5 2026') { const s = Math.max(14, Math.round(H * .075)); osd(c, txt, W - s * .7, H - s * .55, s, C.date, 'right'); }
/* grade(src, crop, W, H, p): returns a W×H canvas with a camcorder-style grade applied.
 * p = {lift 0–100, warm −100–100, sat 0–200, con 50–150, grain 0–100, hal 0–100, soft, bleed, scan, vig, date, exp, mul:[r,g,b]} */
function grade(src, crop, W, H, p = {}, seed = 7) {
  W = Math.max(2, Math.round(W)); H = Math.max(2, Math.round(H));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const [sx, sy, sw, sh] = crop || coverRect(src.naturalWidth || src.width, src.naturalHeight || src.height, W, H);
  c.imageSmoothingQuality = 'high';
  if (p.soft) { const t = document.createElement('canvas'); t.width = Math.max(2, Math.round(W * .42)); t.height = Math.max(2, Math.round(H * .42)); const tc = t.getContext('2d'); tc.imageSmoothingQuality = 'high'; tc.drawImage(src, sx, sy, sw, sh, 0, 0, t.width, t.height); c.drawImage(t, 0, 0, W, H); }
  else c.drawImage(src, sx, sy, sw, sh, 0, 0, W, H);
  const id = c.getImageData(0, 0, W, H), d = id.data;
  const lift = (p.lift || 0) / 100 * .2, warm = (p.warm || 0) / 100, sat = (p.sat ?? 100) / 100, con = (p.con ?? 100) / 100, gr = (p.grain || 0) / 100, ex = p.exp ?? 1, m = p.mul || [1, 1, 1];
  const lr = lift * (1 + Math.max(0, warm) * .1), lg = lift, lb = lift * (1 - Math.max(0, warm) * .25), r = seeded(seed);
  for (let i = 0; i < d.length; i += 4) {
    let R = d[i] / 255 * ex * m[0], G = d[i + 1] / 255 * ex * m[1], B = d[i + 2] / 255 * ex * m[2];
    R = (R - .5) * con + .5; G = (G - .5) * con + .5; B = (B - .5) * con + .5;
    const L = .299 * R + .587 * G + .114 * B; R = L + (R - L) * sat; G = L + (G - L) * sat; B = L + (B - L) * sat;
    R *= 1 + warm * .13; G *= 1 + warm * .03; B *= 1 - warm * .15;
    R = clamp(R, 0, 1); G = clamp(G, 0, 1); B = clamp(B, 0, 1);
    R = lr + R * (1 - lr); G = lg + G * (1 - lg); B = lb + B * (1 - lb);
    if (gr) { const n = (r() + r() - 1) * gr * .2; R += n; G += n; B += n; }
    d[i] = R * 255; d[i + 1] = G * 255; d[i + 2] = B * 255;
  }
  if (p.bleed) { // smear colour sideways, the way analogue video does
    const Cb = new Float32Array(W * H), Cr = new Float32Array(W * H), Y = new Float32Array(W * H);
    for (let k = 0, i = 0; k < W * H; k++, i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2]; Y[k] = .299 * R + .587 * G + .114 * B; Cb[k] = B - Y[k]; Cr[k] = R - Y[k]; }
    const rad = Math.max(2, Math.round(W / 220)), sh2 = Math.max(1, Math.round(W / 400));
    for (let y = 0; y < H; y++) { const o = y * W; let sb = 0, sr = 0; const tb = new Float32Array(W), tr = new Float32Array(W);
      for (let x = -rad; x < W + rad; x++) { const xi = clamp(x, 0, W - 1); sb += Cb[o + xi]; sr += Cr[o + xi]; const xo = clamp(x - 2 * rad - 1, 0, W - 1); if (x - 2 * rad - 1 >= -rad) { sb -= Cb[o + xo]; sr -= Cr[o + xo]; } const tx = x - rad + sh2; if (tx >= 0 && tx < W) { tb[tx] = sb / (2 * rad + 1); tr[tx] = sr / (2 * rad + 1); } }
      for (let x = 0; x < W; x++) { const k = o + x, i = k * 4, yy = Y[k], cb = tb[x] || Cb[k], cr = tr[x] || Cr[k]; const R = yy + cr, B = yy + cb, G = (yy - .299 * R - .114 * B) / .587; d[i] = R; d[i + 1] = G; d[i + 2] = B; } }
  }
  c.putImageData(id, 0, 0);
  if (p.hal > 0) { // halation: a warm glow around the brightest parts
    const sw2 = Math.max(4, Math.round(W / 12)), sh3 = Math.max(4, Math.round(H / 12)); const s = document.createElement('canvas'); s.width = sw2; s.height = sh3; const sc = s.getContext('2d'); const sd = sc.createImageData(sw2, sh3);
    for (let y = 0; y < sh3; y++) for (let x = 0; x < sw2; x++) { const i = ((Math.floor(y * H / sh3)) * W + Math.floor(x * W / sw2)) * 4, L = (.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) / 255, v = Math.max(0, L - .6) / .4, j = (y * sw2 + x) * 4; sd.data[j] = 255 * v; sd.data[j + 1] = 95 * v; sd.data[j + 2] = 45 * v; sd.data[j + 3] = 255; }
    sc.putImageData(sd, 0, 0); const mid = document.createElement('canvas'); mid.width = sw2 * 3; mid.height = sh3 * 3; mid.getContext('2d').drawImage(s, 0, 0, mid.width, mid.height);
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = clamp(p.hal / 100, 0, 1); c.drawImage(mid, 0, 0, W, H); c.restore();
  }
  if (p.vig) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (p.scan) scanlines(c, W, H, .3);
  if (p.date) dateStamp(c, W, H, p.dateText || 'DEC  5 2026');
  return cv;
}
window.__hm = { $, $$, RM, esc, clamp, lerp, TAU, ease, num, seeded, C, F, fnt, mk, loop, once, tween, segs, label, osd, loadImg, coverRect, grain, scanlines, dateStamp, grade, figs };
document.fonts && document.fonts.load('24px VT323').then(() => setTimeout(() => figs.forEach(o => o.draw && o.draw()), 60));

/* ════ chrome: contents menu, masthead, progress, reveals, lightbox ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '■' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });

/* signature device: the viewfinder overlay tracks Ira's shoot */
const osdEl = $('#osd'), osdTc = $('#osd-tc'), osdNote = $('#osd-note'), osdFill = $('#osd-batfill'), osdMin = $('#osd-min'), osdMode = $('#osd-mode');
const chapters = $$('section[data-tc]'); let curCh = null, flashT;
function setChapter(s) {
  if (s === curCh) return; curCh = s;
  const tc = s.dataset.tc, bat = +s.dataset.bat || 1;
  osdTc.textContent = tc; osdNote.textContent = s.dataset.note || ''; osdMode.textContent = s.dataset.mode || 'SP';
  osdFill.style.width = Math.round(bat * 86) + '%'; osdFill.classList.toggle('low', bat < .35); osdMin.textContent = Math.round(bat * 50) + ' min';
  osdEl.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => osdEl.classList.remove('flash'), 2600);
}
let lastY = 0;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%';
  mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y;
  const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci));
  osdEl.classList.toggle('on', y > hh * .85);
  let cs = null; chapters.forEach(s => { if (s.getBoundingClientRect().top < mid) cs = s; }); if (cs && y > hh * .85) setChapter(cs);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .order li, .callout, .ticks li').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = (img.closest('figure').querySelector('figcaption')?.textContent || '').replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: the camcorder's screen, pointing at Pune's Mandai at night ════ */
(() => {
  const cv = $('#herocanvas'); const c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, buf = null;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  loadImg('mandai').then(im => { if (im) buf = grade(im, null, 720, 480, { lift: 12, warm: 18, sat: 96, con: 104, bleed: true }); });
  let px = .62, py = .45, tx = .62, ty = .45, lastMove = -9, zoom = 1.04, t0 = performance.now() / 1000;
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; lastMove = performance.now() / 1000; });
  const tcf = s => { const f = Math.floor((s % 1) * 25), ss = Math.floor(s) % 60, mm = Math.floor(s / 60) % 60, hh = Math.floor(s / 3600); return `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(f).padStart(2, '0')}`; };
  function draw(t) {
    c.fillStyle = '#17121c'; c.fillRect(0, 0, W, H);
    if (t - lastMove > 2.5) { tx = .6 + .22 * Math.sin(t * .23); ty = .42 + .16 * Math.sin(t * .31 + 1); }
    px += (tx - px) * .06; py += (ty - py) * .06;
    const zt = 1.05 + .16 * clamp(1 - py, 0, 1); zoom += (zt - zoom) * .04;
    if (buf) {
      const [sx, sy, sw, sh] = coverRect(buf.width, buf.height, W, H, .5, .5); const zw = sw / zoom, zh = sh / zoom;
      const fx = clamp(px, 0, 1), fy = clamp(py, 0, 1); const zx = sx + (sw - zw) * fx, zy = sy + (sh - zh) * fy;
      const wob = RM ? 0 : 1.2; c.imageSmoothingEnabled = true; c.drawImage(buf, zx, zy, zw, zh, Math.sin(t * 2.1) * wob, Math.cos(t * 1.7) * wob, W, H);
    }
    if (!RM) grain(c, W, H, .16, t, .1);
    scanlines(c, W, H, .22);
    // tracking band rolls down every 9 seconds
    const ph = (t % 9) / 2.2; if (ph < 1 && !RM) { const by = ph * (H + 60) - 30, bh = 18 + 10 * Math.sin(t * 7); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); try { c.drawImage(cv, 0, Math.max(0, by * dpr), cv.width, bh * dpr, (Math.sin(t * 40) * 10) * dpr, Math.max(0, by * dpr), cv.width, bh * dpr); } catch (e) {} c.restore(); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, by + bh * .4, W, 2); }
    // OSD
    const sm = W < 700, top = sm ? 74 : 90, fs = sm ? 21 : 26, L = sm ? 22 : 48;
    if (Math.floor(t * 1.6) % 2 === 0) { c.fillStyle = C.rec; c.beginPath(); c.arc(L + 7, top - 8, 7, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.stroke(); }
    osd(c, 'REC', L + 22, top, fs); osd(c, tcf(t - t0 + 754.2), L + 22 + fs * 2, top, fs);
    // battery + mode
    const bx = W - L - 40; c.lineWidth = 3; c.strokeStyle = '#000'; c.strokeRect(bx, top - 17, 34, 15); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(bx, top - 17, 34, 15); c.fillStyle = '#fff'; c.fillRect(bx + 3, top - 14, 22, 9); c.fillRect(bx + 35, top - 13, 3, 7);
    osd(c, sm ? 'HQ' : '60min  HQ  4:3', bx - 10, top, fs, '#fff', 'right');
    // zoom bar W — T
    const zx0 = sm ? L : W * .5 - 90, zy = sm ? top + 30 : top - 8, zw = sm ? 140 : 180, zp = clamp((zoom - 1.05) / .16, 0, 1);
    osd(c, 'W', zx0 - 2, zy + 7, fs - 4, '#fff', 'right'); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(zx0 + 6, zy - 4, zw, 8); c.fillStyle = '#fff'; c.fillRect(zx0 + 7, zy - 3, (zw - 2) * zp, 6); osd(c, 'T', zx0 + zw + 12, zy + 7, fs - 4);
    // focus brackets follow the pointer
    const fxp = px * W, fyp = py * H, bw = sm ? 70 : 96, bh2 = sm ? 52 : 70; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 3;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx_, sy_]) => { const x = fxp + sx_ * bw / 2, y = fyp + sy_ * bh2 / 2; c.beginPath(); c.moveTo(x - sx_ * 14, y); c.lineTo(x, y); c.lineTo(x, y - sy_ * 14); c.stroke(); });
    c.shadowBlur = 0;
    // date and time, camcorder orange
    const now = new Date(); const tm = `${((now.getHours() + 11) % 12) + 1}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} ${now.getHours() < 12 ? 'AM' : 'PM'}`;
    if (sm) { osd(c, 'DEC  5 2026', W - L, top + 30, fs - 2, C.date, 'right'); }
    else { osd(c, 'DEC  5 2026', W - L, H - 150, fs + 4, C.date, 'right'); osd(c, tm, W - L, H - 118, fs + 4, C.date, 'right'); }
  }
  loop(hero, t => { if (W !== cv.clientWidth || H !== cv.clientHeight) size(); draw(t); }); draw(performance.now() / 1000);
})();

/* ════ FIG 1: sixty years of home movies ════ */
(() => {
  const o = mk('f1cv', { mh: 440 }), rd = $('#f1-read');
  const D = [
    { y: 1965, n: 'Super 8', m: 'Film cartridge', k: 'film', det: .3, col: '#f7d64a', t: 'Kodak\'s drop-in cartridge: about <b>three minutes</b> of silent film at 18 frames a second, then a wait for the lab. Grainy, flickery, warm.' },
    { y: 1983, n: 'Betamovie', m: 'Betamax tape', k: 'beta', det: .3, col: '#ff4d3d', t: 'Sony puts camera and recorder in <b>one shoulder-mounted body</b>. No playback on the camera; you watched at home on a Betamax deck.' },
    { y: 1984, n: 'VHS-C', m: 'Compact VHS tape', k: 'vhsc', det: .3, col: '#5a8dee', t: 'JVC\'s GR-C1 records small VHS-C cassettes that play in a home VHS deck with an adapter. A year later it\'s <b>Marty McFly\'s camcorder</b> in <em>Back to the Future</em>.' },
    { y: 1985, n: 'Video8 Handycam', m: '8 mm tape', k: 'v8', det: .32, col: '#2bb5a0', t: 'Sony\'s CCD-M8 is the <b>first "Handycam"</b>: about a kilogram, on tapes a quarter the size of Betamax. Still no playback on the camera itself.' },
    { y: 1989, n: '"Passport size"', m: '8 mm tape', k: 'v8', det: .34, col: '#f6a623', t: 'The CCD-TR55, about <b>790 grams</b>. Its "passport size" advertising became a buzzword in Japan, and the camcorder moved into the family bag.' },
    { y: 1995, n: 'MiniDV', m: 'Digital tape', k: 'dv', det: .62, col: '#ff4d3d', t: 'Digital video on a tiny cassette. Sony\'s DCR-VX1000 becomes <b>the skate video camera</b> for the next decade and a half.' },
    { y: 2012, n: 'SD-card camcorder', m: 'MPEG-2 on a memory card', k: 'sd', det: .66, col: '#5a8dee', t: 'Ira\'s DCR-SX22: <b>standard definition</b> files on an SD card, a 60× zoom, about 195 grams. The last generation before phones took over.' },
    { y: 2026, n: 'Phones, and the revival', m: '4K video on a phone', k: 'phone', det: 1, col: '#f7d64a', t: 'Phones record razor-sharp 4K. NPR reports Canon\'s PowerShot sales grew <b>nearly sevenfold</b> from 2022 to 2025, as young buyers chase pictures that don\'t look like a phone\'s.' }
  ];
  let i = 6, anim = 1;
  function icon(c, k, x, y, s, col) {
    c.save(); c.translate(x, y); c.lineJoin = 'round';
    const cas = (w, h, lab, win = true) => { c.fillStyle = '#26202c'; c.strokeStyle = '#4a4052'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 6); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(-w / 2 + 8, -h / 2 + 8, w - 16, h * .26); c.fillStyle = '#17121c'; c.font = `400 ${Math.round(h * .17)}px ${F.disp}`; c.textAlign = 'center'; c.fillText(lab, 0, -h / 2 + 8 + h * .21); if (win) { c.fillStyle = '#0d0a10'; c.beginPath(); c.roundRect(-w * .3, h * .02, w * .6, h * .3, 4); c.fill(); c.fillStyle = '#5c5266'; [-1, 1].forEach(sx => { c.beginPath(); c.arc(sx * w * .17, h * .17, h * .1, 0, TAU); c.fill(); }); } };
    if (k === 'film') { c.fillStyle = '#26202c'; c.strokeStyle = '#4a4052'; c.lineWidth = 2; c.beginPath(); c.roundRect(-s * .5, -s * .5, s, s, 8); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(-s * .5 + 8, -s * .5 + 8, s - 16, s * .3); c.fillStyle = '#17121c'; c.font = `400 ${Math.round(s * .14)}px ${F.disp}`; c.textAlign = 'center'; c.fillText('SUPER 8', 0, -s * .5 + 8 + s * .21); c.fillStyle = '#0d0a10'; c.beginPath(); c.arc(0, s * .14, s * .2, 0, TAU); c.fill(); c.fillStyle = '#5c5266'; c.beginPath(); c.arc(0, s * .14, s * .07, 0, TAU); c.fill(); }
    else if (k === 'beta') cas(s * 1.5, s * .95, 'BETA');
    else if (k === 'vhsc') cas(s * 1.15, s * .72, 'VHS-C');
    else if (k === 'v8') cas(s * .95, s * .62, 'Video8');
    else if (k === 'dv') cas(s * .66, s * .45, 'DV');
    else if (k === 'sd') { const w = s * .5, h = s * .66; c.fillStyle = '#26202c'; c.strokeStyle = '#4a4052'; c.lineWidth = 2; c.beginPath(); c.moveTo(-w / 2, -h / 2 + w * .28); c.lineTo(-w / 2 + w * .28, -h / 2); c.lineTo(w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = col; c.fillRect(-w / 2 + 6, -h * .05, w - 12, h * .36); c.fillStyle = '#17121c'; c.font = `400 ${Math.round(h * .15)}px ${F.disp}`; c.textAlign = 'center'; c.fillText('SD', 0, h * .18); c.fillStyle = '#c9a54a'; for (let j = 0; j < 5; j++) c.fillRect(-w / 2 + w * .3 + j * w * .12, -h / 2 + 6, w * .07, h * .14); }
    else if (k === 'phone') { const w = s * .5, h = s * .95; c.fillStyle = '#26202c'; c.strokeStyle = '#4a4052'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10); c.fill(); c.stroke(); c.fillStyle = '#0d0a10'; c.beginPath(); c.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 6); c.fill(); c.fillStyle = col; c.font = `400 ${Math.round(w * .3)}px ${F.disp}`; c.textAlign = 'center'; c.fillText('4K', 0, 6); c.fillStyle = '#4a4052'; c.beginPath(); c.arc(-w / 2 + 14, -h / 2 + 14, 4, 0, TAU); c.fill(); }
    c.restore();
  }
  o.draw = () => {
    const { c, W, H, sm } = o, d = D[i]; c.clearRect(0, 0, W, H);
    // timeline along the bottom
    const X0 = sm ? 22 : 40, X1 = W - (sm ? 22 : 40), TY = H - (sm ? 46 : 52), sx = y => X0 + (y - 1960) / (2030 - 1960) * (X1 - X0);
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, TY); c.lineTo(X1, TY); c.stroke();
    c.font = `400 ${sm ? 15 : 18}px ${F.osd}`; c.textAlign = 'center'; c.fillStyle = C.ax;
    [1960, 1980, 2000, 2020].forEach(y => { c.fillText(String(y), sx(y), TY + 28); c.fillRect(sx(y) - 1, TY - 5, 2, 10); });
    D.forEach((e, j) => { const x = sx(e.y); c.beginPath(); c.arc(x, TY, j === i ? 9 : 5, 0, TAU); c.fillStyle = j === i ? C.rec : (j < i ? '#fff' : 'rgba(255,255,255,.35)'); c.fill(); });
    // card
    const a = ease(anim), cx = sm ? W / 2 : W * .2, cy = sm ? 96 : (TY - 20) / 2 + 6, s = sm ? 92 : 118;
    c.globalAlpha = a; icon(c, d.k, cx, cy + (1 - a) * 12, s, d.col);
    const tx = sm ? 22 : W * .4, ty0 = sm ? 196 : 66;
    c.textAlign = 'left'; c.fillStyle = C.date; c.font = `400 ${sm ? 40 : 54}px ${F.osd}`; c.fillText(String(d.y), tx, ty0);
    c.fillStyle = C.ink; c.font = `400 ${sm ? 20 : 26}px ${F.disp}`; c.fillText(d.n, tx, ty0 + (sm ? 32 : 40));
    c.fillStyle = C.ax; c.font = fnt(700, sm ? 14 : 15); c.fillText(d.m, tx, ty0 + (sm ? 56 : 68));
    // detail bar
    const bw = sm ? W - 44 : W - tx - 40, by = ty0 + (sm ? 82 : 104);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(tx, by, bw, 14); c.fillStyle = d.col; c.fillRect(tx, by, bw * d.det * a, 14);
    c.fillStyle = C.ax; c.font = `400 ${sm ? 15 : 17}px ${F.osd}`; c.fillText('DETAIL (ROUGH)', tx, by - 6); c.textAlign = 'right'; c.fillText(d.det < .4 ? 'SOFT' : d.det < .8 ? 'CLEAN SD' : 'RAZOR SHARP', tx + bw, by - 6);
    c.globalAlpha = 1; c.textAlign = 'left';
    rd.innerHTML = `<b>${d.y} · ${d.n}.</b> ${d.t}`;
  };
  const go = di => { i = clamp(i + di, 0, D.length - 1); anim = 0; tween(420, t => { anim = t; o.draw(); }); };
  $('#f1-prev').addEventListener('click', () => go(-1)); $('#f1-next').addEventListener('click', () => go(1));
  o.cv.addEventListener('click', e => { const r = o.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y < o.H - 90) return; const X0 = o.sm ? 22 : 40, X1 = o.W - (o.sm ? 22 : 40); let best = 0, bd = 1e9; D.forEach((d, j) => { const dx = Math.abs(X0 + (d.y - 1960) / 70 * (X1 - X0) - x); if (dx < bd) { bd = dx; best = j; } }); go(best - i); });
  o.draw(); once(o.cv, () => { i = 0; anim = 0; tween(500, t => { anim = t; o.draw(); }); });
})();

/* ════ FIG 2 (sensor): the postage stamp and the dinner plate ════ */
(() => {
  const o = mk('f3cv', { mh: 520 }), rg = $('#f3-light'), rd = $('#f3-read');
  const S = [ { n: 'SX22 · 1/8"', w: 1.8, h: 1.35, col: C.rec }, { n: 'Phone ≈1/1.3"', w: 9.8, h: 7.4, col: C.yellow }, { n: '1-inch', w: 13.2, h: 8.8, col: C.teal }, { n: 'Super 35', w: 24.9, h: 18.7, col: C.blue }, { n: 'Full frame', w: 36, h: 24, col: C.amber } ];
  let sel = 1, face = null; loadImg('face').then(im => { face = im; o.draw(); });
  segs('f3-seg', v => { sel = +v; o.draw(); });
  const lux = () => Math.round(5 * Math.pow(10, +rg.value / 33));
  function patch(c, x, y, w, h, noise, t) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (face) { const [sx, sy, sw, sh] = coverRect(face.naturalWidth, face.naturalHeight, w, h, .5, .38); c.filter = 'none'; c.drawImage(face, sx, sy, sw, sh, x, y, w, h); }
    const dark = clamp(1 - +rg.value / 100, 0, 1); c.fillStyle = `rgba(10,8,12,${dark * .55})`; c.fillRect(x, y, w, h);
    c.translate(x, y); grain(c, w, h, noise, t, noise * .7); c.restore();
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
  }
  let tt = 0;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const L = lux(); $('#f3-lo').textContent = num(L) + ' lux';
    // sensors to scale, anchored bottom-left
    const areaW = sm ? W - 40 : W * .52, areaH = sm ? H * .42 : H - 70, sc = Math.min(areaW / 36, areaH / 24), ax = sm ? 20 : 28, ay = sm ? 20 + 24 * sc : 30 + 24 * sc;
    [4, 3, 2, 1, 0].forEach(j => { const s = S[j], w = s.w * sc, h = s.h * sc; const on = j === sel || j === 0; c.fillStyle = on ? s.col + (j === 0 ? '' : '33') : 'rgba(255,255,255,.04)'; c.strokeStyle = on ? s.col : 'rgba(255,255,255,.18)'; c.lineWidth = on ? 2.5 : 1; c.fillRect(ax, ay - h, w, h); c.strokeRect(ax + .5, ay - h + .5, w - 1, h - 1);
      if (j !== 0 && (j === sel || (j >= 3 && !sm))) { c.font = fnt(700, sm ? 11 : 12); c.fillStyle = on ? s.col : C.ax; c.textAlign = 'right'; c.fillText(s.n, ax + w - 6, ay - h + 16); } });
    // callout for the SX22
    const sx22 = S[0]; const pxw = sx22.w * sc; c.strokeStyle = C.rec; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ax + pxw / 2, ay + 2); c.lineTo(ax + pxw / 2, ay + 12); c.stroke(); label(c, '▲ SX22 · 2.25 mm diagonal', ax, ay + 27, C.rec, 'left', 'rgba(13,10,16,.9)', 12);
    // noise patches
    const ratio = (S[sel].w * S[sel].h) / (sx22.w * sx22.h);
    const nSX = clamp(.06 + 2.6 / Math.sqrt(L / 8), 0, .95), nSel = clamp(.06 + 2.6 / Math.sqrt(L * ratio / 8), 0, .95);
    const pw = sm ? (W - 52) / 2 : W * .19, ph = sm ? H * .36 : (H - 80) * .78, py = sm ? ay + 44 : 44, p1 = sm ? 20 : W * .6, p2 = p1 + pw + 12;
    patch(c, p1, py, pw, ph, nSX, tt); patch(c, p2, py, pw, ph, nSel, tt + 3.3);
    c.font = `400 ${sm ? 16 : 19}px ${F.osd}`; c.fillStyle = C.rec; c.textAlign = 'left'; c.fillText('SX22', p1, py + ph + 20); c.fillStyle = S[sel].col; c.fillText(S[sel].n.split(' ·')[0].toUpperCase(), p2, py + ph + 20);
    const ra = Math.round(ratio);
    rd.innerHTML = sel === 0 ? `That's the SX22 on its own: <b>2.4 square millimetres</b> of sensor. Pick another sensor to compare.` : `A ${S[sel].n.replace(/ ·.*/, '').toLowerCase()} sensor has about <b>${ra}× the area</b> of the SX22's, so it gathers about ${ra} times as much light at the same settings. ${L < 150 ? 'In this dim light the SX22 has to turn the gain right up, and its picture fills with grain and colour blotches.' : L < 1200 ? 'At ordinary indoor light the SX22 is already adding gain; the difference is visible in the shadows.' : 'In bright light both look clean: <b>light is the great equaliser</b>.'}`;
  };
  rg.addEventListener('input', o.draw); o.draw();
  loop(o.cv, t => { tt = t; o.draw(); });
})();

/* ════ FIG 3 (pixels): fewer pixels, stretched pixels ════ */
(() => {
  const o = mk('f2cv', { mh: 560 }), rg = $('#f2-zoom'), rd = $('#f2-read'); let mode = 'w', im = null, sd = null;
  loadImg('mandai').then(x => { im = x; const cv = document.createElement('canvas'); cv.width = 720; cv.height = 576; const [sx, sy, sw, sh] = coverRect(x.naturalWidth, x.naturalHeight, 1024, 576); cv.getContext('2d').drawImage(x, sx, sy, sw, sh, 0, 0, 720, 576); sd = cv; o.draw(); });
  segs('f2-seg', v => { mode = v; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const z = +rg.value; $('#f2-zo').textContent = z.toFixed(1) + '×';
    // left: frames to scale
    const aw = sm ? W - 40 : W * .55, sc = Math.min(aw / 3840, (sm ? H * .46 : H - 70) / 2160), ox = 20, oy = sm ? 30 : 34;
    const box = (w, h, col, txt, fill) => { c.strokeStyle = col; c.lineWidth = 2; c.strokeRect(ox + .5, oy + .5, w * sc, h * sc); if (fill) { c.fillStyle = fill; c.fillRect(ox, oy, w * sc, h * sc); } label(c, txt, ox + w * sc - 6, oy + h * sc - 8, col, 'right', 'rgba(13,10,16,.85)', sm ? 11 : 12); };
    box(3840, 2160, C.blue, '4K UHD · 3840 × 2160'); box(1920, 1080, C.teal, 'Full HD · 1920 × 1080');
    const sdw = mode === 'stored' ? 720 : mode === 'w' ? 1024 : 768;
    if (sd) { c.save(); c.beginPath(); c.rect(ox, oy, sdw * sc, 576 * sc); c.clip(); if (mode === 'n') c.drawImage(sd, 45, 0, 630, 576, ox, oy, 768 * sc, 576 * sc); else c.drawImage(sd, 0, 0, 720, 576, ox, oy, sdw * sc, 576 * sc); c.restore(); }
    c.strokeStyle = C.rec; c.lineWidth = 2.5; c.strokeRect(ox + .5, oy + .5, sdw * sc, 576 * sc);
    label(c, mode === 'stored' ? 'SD as stored · 720 × 576' : mode === 'w' ? 'SD shown 16:9 · ≈1024 × 576' : 'SD shown 4:3 · ≈768 × 576', ox, oy + 576 * sc + 22, C.rec, 'left', 'rgba(13,10,16,.85)', sm ? 11 : 12);
    // right: magnified detail, SD vs HD
    const pw = sm ? (W - 52) / 2 : W * .36, ph = sm ? H * .36 : (H - 90) / 2, px0 = sm ? 20 : W * .6, py0 = sm ? oy + 2160 * sc + 26 : 34;
    if (im && sd) {
      const cxr = .58, cyr = .52; // centre of the zoom window, as a fraction of the 16:9 frame
      const draw1 = (src, sw0, sh0, x, y, smooth) => { const vw = sw0 / (z * 1.6), vh = vw * ph / pw; c.save(); c.beginPath(); c.rect(x, y, pw, ph); c.clip(); c.imageSmoothingEnabled = smooth; c.drawImage(src, sw0 * cxr - vw / 2, sh0 * cyr - vh / 2, vw, vh, x, y, pw, ph); c.restore(); c.imageSmoothingEnabled = true; };
      const [hx, hy, hw, hh] = coverRect(im.naturalWidth, im.naturalHeight, 1024, 576);
      const hdc = document.createElement('canvas'); // the photo at its full 1800 px, 16:9 crop
      draw1(sd, 720, 576, px0, py0, false);
      c.save(); c.beginPath(); const x2 = sm ? px0 + pw + 12 : px0, y2 = sm ? py0 : py0 + ph + 22; c.rect(x2, y2, pw, ph); c.clip(); const vw = hw / (z * 1.6), vh = vw * ph / pw; c.drawImage(im, hx + hw * cxr - vw / 2, hy + hh * cyr - vh / 2, vw, vh, x2, y2, pw, ph); c.restore();
      c.strokeStyle = C.rec; c.lineWidth = 2; c.strokeRect(px0 + .5, py0 + .5, pw - 1, ph - 1); c.strokeStyle = C.teal; c.strokeRect(x2 + .5, y2 + .5, pw - 1, ph - 1);
      label(c, 'SD · 720 wide', px0 + 6, py0 + ph - 8, C.rec, 'left', 'rgba(13,10,16,.85)', 11); label(c, 'HD · this photo, 1800 wide', x2 + 6, y2 + ph - 8, C.teal, 'left', 'rgba(13,10,16,.85)', 11);
    }
    rd.innerHTML = mode === 'stored' ? `This is what's actually in the file: a <b>720 × 576</b> grid, a slightly tall rectangle. Shown without its stretch, everything looks thin. That's the "squashed Ajoba" problem.` : mode === 'w' ? `In 16:9 mode each pixel is shown about <b>1.42× wider than tall</b>, filling a widescreen. Full HD has <b>5×</b> as many pixels and 4K <b>20×</b>. ${z > 3 ? 'Zoomed in, the SD frame turns to soft blocks while the HD photo still holds detail.' : 'Slide "Look closer" to see what that means for detail.'}` : `In 4:3 mode the same grid is stretched less, to about <b>768 × 576</b>: the shape of every television until the 2000s. ${z > 3 ? 'Zoomed in, SD is soft and blocky, which on a phone screen reads as gentle and nostalgic.' : ''}`;
  };
  rg.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 4: interlacing ════ */
(() => {
  const o = mk('f4cv', { mh: 300 }), rg = $('#f4-speed'), rd = $('#f4-read'); let mode = 'weave';
  segs('f4-seg', v => { mode = v; rd.innerHTML = txt(); });
  const A = document.createElement('canvas'), B = document.createElement('canvas');
  function scene(cv, x, W, H) {
    cv.width = W; cv.height = H; const c = cv.getContext('2d');
    c.fillStyle = '#3a2d3e'; c.fillRect(0, 0, W, H * .68); // wall
    const cols = ['#c94f3d', '#e8b04a', '#2a8f84', '#4f6fbf', '#d9cbb3']; for (let k = 0; k < 9; k++) { c.fillStyle = cols[k % 5]; c.fillRect(k * W / 9 + 10, H * .12, W / 9 - 22, H * .36); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(k * W / 9 + 18, H * .2, W / 9 - 38, 6); c.fillRect(k * W / 9 + 18, H * .3, W / 9 - 50, 6); }
    c.fillStyle = '#5e5560'; c.fillRect(0, H * .68, W, H * .32); c.fillStyle = '#f7f1e6'; for (let k = 0; k < 8; k++) c.fillRect(k * W / 8 + 20, H * .86, W / 16, 5);
    // autorickshaw: black body, yellow canopy (Pune colours)
    const s = H / 220, bx = x, by = H * .8;
    c.fillStyle = '#f7d64a'; c.beginPath(); c.moveTo(bx - 70 * s, by - 60 * s); c.quadraticCurveTo(bx - 60 * s, by - 112 * s, bx + 10 * s, by - 112 * s); c.lineTo(bx + 52 * s, by - 112 * s); c.quadraticCurveTo(bx + 82 * s, by - 100 * s, bx + 84 * s, by - 58 * s); c.closePath(); c.fill();
    c.fillStyle = '#1b1820'; c.beginPath(); c.moveTo(bx - 76 * s, by - 60 * s); c.lineTo(bx + 92 * s, by - 60 * s); c.lineTo(bx + 104 * s, by - 18 * s); c.lineTo(bx - 76 * s, by - 18 * s); c.closePath(); c.fill();
    c.fillStyle = '#9fd3e6'; c.fillRect(bx + 54 * s, by - 100 * s, 28 * s, 34 * s); c.fillStyle = '#f7d64a'; c.fillRect(bx - 70 * s, by - 56 * s, 160 * s, 6 * s);
    c.fillStyle = '#0d0a10'; [[-48, 0], [74, 0]].forEach(([dx]) => { c.beginPath(); c.arc(bx + dx * s, by - 14 * s, 15 * s, 0, TAU); c.fill(); c.fillStyle = '#8a8090'; c.beginPath(); c.arc(bx + dx * s, by - 14 * s, 6 * s, 0, TAU); c.fill(); c.fillStyle = '#0d0a10'; });
    c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(bx + 100 * s, by - 34 * s, 5 * s, 0, TAU); c.fill();
  }
  let x = 0, field = 0;
  const speed = () => +rg.value;
  function txt() {
    const v = speed(); const px = Math.round(v * .14 * 20) / 10;
    if (v === 0) return 'Nothing is moving, so both fields match and every mode looks the same. <b>Interlacing only shows when things move.</b>';
    return { weave: `The raw file: odd lines from one moment, even lines from <b>20 milliseconds later</b>. At this speed the rickshaw moves about ${px} px between them, and its edges comb into teeth. TVs hid this; computer screens don't.`, field: `Throw away one field and the combing vanishes, but you've also thrown away <b>half the vertical detail</b>. Look at the jagged stair-steps on the edges.`, bob: `Each field becomes its own frame: <b>50 frames a second</b>, smooth, liquid motion, no combing. This is the "home video" feel. Deinterlace to 25 instead for calmer, film-like motion.`, blend: `Mix the two fields together and you get <b>ghosting</b>: a double image on everything that moves. Cheap players do this. It's the worst of both.` }[mode];
  }
  o.draw = () => {
    const { c, W, H } = o; const v = speed(); $('#f4-so').textContent = v === 0 ? 'still' : Math.round(v) + '%';
    const dx = v * .14 * (W / 1000) * 2.6, LH = Math.max(3, Math.round(H / 75));
    const cx = ((x % (W + 300)) + W + 300) % (W + 300) - 150;
    scene(A, cx, W, H); scene(B, cx + dx, W, H); c.clearRect(0, 0, W, H);
    if (mode === 'blend') { c.globalAlpha = 1; c.drawImage(A, 0, 0, W, H); c.globalAlpha = .5; c.drawImage(B, 0, 0, W, H); c.globalAlpha = 1; }
    else if (mode === 'bob') { const src = field ? B : A; for (let y = 0, k = 0; y < H; y += LH, k++) if (k % 2 === field) c.drawImage(src, 0, y, W, LH, 0, y - (field ? LH : 0), W, LH * 2); }
    else for (let y = 0, k = 0; y < H; y += LH, k++) { if (mode === 'field') { if (k % 2 === 0) c.drawImage(A, 0, y, W, LH, 0, y, W, LH * 2); } else c.drawImage(k % 2 ? B : A, 0, y, W, LH, 0, y, W, LH); }
    label(c, mode === 'weave' ? 'Field A (odd lines) + field B (even lines, 20 ms later)' : mode === 'field' ? 'Field A only, lines doubled' : mode === 'bob' ? `Field ${field ? 'B' : 'A'} as its own frame · 50 per second` : 'Fields A and B mixed', 14, 26, C.ink);
  };
  rg.addEventListener('input', () => { o.draw(); rd.innerHTML = txt(); });
  loop(o.cv, (t, dt) => { x += speed() * .14 * (o.W / 1000) * 2.6 * 50 * dt * (RM ? 0 : .35); field = Math.floor(t * 50) % 2; o.draw(); });
  o.draw(); rd.innerHTML = txt();
})();

/* ════ FIG 5: video motion vs film motion ════ */
(() => {
  const o = mk('f5cv', { mh: 420 }), rd = $('#f5-read'), btn = $('#f5-slow'); let slow = false, T = 0;
  btn.addEventListener('click', () => { slow = !slow; btn.textContent = 'Slow motion: ' + (slow ? 'on' : 'off'); });
  const ang = t => Math.sin(t * 2.4) * .9;
  function lantern(c, cx, top, len, a, alpha = 1) { const x = cx + Math.sin(a) * len, y = top + Math.cos(a) * len; c.globalAlpha = alpha; c.strokeStyle = '#cfc6d6'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, top); c.lineTo(x, y); c.stroke(); c.fillStyle = C.amber; c.beginPath(); c.roundRect(x - 13, y - 4, 26, 34, 6); c.fill(); c.fillStyle = '#ffe9a8'; c.fillRect(x - 6, y + 4, 12, 18); c.globalAlpha = 1; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const lanes = [{ n: '50 fps · video', f: 50, blur: 0, col: C.teal }, { n: '25 fps · film-style blur', f: 25, blur: .5, col: C.yellow }, { n: '25 fps · no blur', f: 25, blur: 0, col: C.rec }];
    const lw = sm ? W : W / 3, lh = sm ? H / 3 : H;
    lanes.forEach((l, j) => { const ox = sm ? 0 : j * lw, oy = sm ? j * lh : 0; c.save(); c.beginPath(); c.rect(ox + 4, oy + 4, lw - 8, lh - 8); c.clip(); c.fillStyle = '#1d1723'; c.fillRect(ox + 4, oy + 4, lw - 8, lh - 8);
      const tq = Math.floor(T * l.f) / l.f, cx = ox + lw / 2, top = oy + (sm ? 10 : 46), len = sm ? lh * .58 : lh * .56;
      if (l.blur) { const n = 8; for (let k = 0; k < n; k++) lantern(c, cx, top, len, ang(tq + k / n * l.blur / l.f), 1.6 / n); } else lantern(c, cx, top, len, ang(tq));
      c.restore(); label(c, l.n, ox + 14, oy + lh - 14, l.col, 'left', 'rgba(13,10,16,.85)', 12); });
  };
  rd.innerHTML = 'Left: <b>50 frames a second</b>, sharp, liquid: the live-TV, home-video feel. Middle: <b>25 frames</b> with each frame exposed for half its time, so movement blurs slightly: closest to how films move. Right: 25 frames with no blur: <b>stuttery</b>, which is what you get from a fast shutter in bright sun. Try slow motion to see the steps.';
  loop(o.cv, (t, dt) => { T += dt * (slow ? .22 : 1) * (RM ? 0 : 1); o.draw(); }); o.draw();
})();

/* ════ FIG 6 (planner): how long can I shoot? (Sony's figures for the SX22) ════ */
(() => {
  const o = mk('f15cv', { mh: 240 }), rg = $('#f15-bat'), rd = $('#f15-read');
  const T = { HQ: { 4: 55, 8: 115, 16: 230, 32: 465 }, SP: { 4: 80, 8: 165, 16: 330, 32: 670 }, LP: { 4: 170, 8: 350, 16: 690, 32: 1405 } };
  const card = segs('f15-card', () => o.draw()), mode = segs('f15-mode', () => o.draw());
  const hm = m => m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`;
  o.draw = () => {
    const { c, W, H, sm } = o, b = +rg.value, cm = T[mode()][card()], typ = 50 * b, cont = 105 * b; $('#f15-bo').textContent = b + (b > 1 ? ' batteries' : ' battery');
    c.clearRect(0, 0, W, H); const max = Math.max(cm, cont) * 1.08, X0 = sm ? 16 : 190, X1 = W - 20, sx = v => X0 + v / max * (X1 - X0);
    const row = (y, v, col, name, sub) => { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(X0, y, X1 - X0, 30); c.fillStyle = col; c.fillRect(X0, y, sx(v) - X0, 30); c.font = fnt(800, 14); c.fillStyle = C.ink; c.textAlign = 'left'; if (sm) c.fillText(name, X0, y - 8); else { c.fillText(name, 16, y + 14); c.fillStyle = C.ax; c.font = fnt(500, 12); c.fillText(sub, 16, y + 30); } c.font = `400 22px ${F.osd}`; const s = hm(v), tw = c.measureText(s).width; const inside = sx(v) - X0 > tw + 16; c.fillStyle = inside ? '#17121c' : C.ink; c.textAlign = inside ? 'right' : 'left'; c.fillText(s, inside ? sx(v) - 8 : sx(v) + 8, y + 22); };
    row(sm ? 34 : 30, cm, C.teal, `${card()} GB card · ${mode()}`, 'Sony recording estimate');
    row(sm ? 104 : 100, typ, C.rec, `${b} × NP-FV30`, 'typical stop-start use');
    c.strokeStyle = C.yellow; c.setLineDash([5, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(sx(cont), sm ? 96 : 92); c.lineTo(sx(cont), sm ? 142 : 138); c.stroke(); c.setLineDash([]);
    c.font = `400 17px ${F.osd}`; c.fillStyle = C.yellow; c.textAlign = sx(cont) > W - 150 ? 'right' : 'left'; c.fillText('continuous: ' + hm(cont), sx(cont) + (c.textAlign === 'right' ? -6 : 6), sm ? 160 : 156); c.textAlign = 'left';
    const lim = typ < cm ? 'battery' : 'card';
    rd.innerHTML = `A ${card()} GB card holds about <b>${hm(cm)}</b> in ${mode()}. ${b} NP-FV30 ${b > 1 ? 'batteries give' : 'battery gives'} about <b>${hm(typ)}</b> of real stop-start shooting (${hm(cont)} if you never stopped). ${lim === 'battery' ? `<b>The battery runs out first</b>, so carry a spare before you buy a bigger card.` : `This time <b>the card fills first</b>; step down a mode only if you must.`}`;
  };
  rg.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 7 (zoom): the zoom trap ════ */
(() => {
  const o = mk('f6cv', { mh: 380 }), rg = $('#f6-z'), ss = $('#f6-ss'), dz = $('#f6-dz'), rd = $('#f6-read'); let im = null, T = 0, pix = null;
  loadImg('kites').then(x => { im = x; o.draw(); });
  const fnum = z => clamp(1.8 * Math.pow(Math.min(z, 60), .295), 1.8, 6);
  dz.addEventListener('change', () => { rg.max = dz.checked ? 1800 : 70; rg.step = dz.checked ? 10 : 1; if (!dz.checked && +rg.value > 70) rg.value = 70; o.draw(); });
  o.draw = () => {
    const { c, W, H, sm } = o, z = +rg.value; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (!im) return;
    const opt = Math.min(z, 70), dig = z / opt, f = fnum(z), light = Math.pow(1.8 / f, 2), gain = 1 / light;
    const s = Math.pow(opt, .55) * Math.pow(dig, .5), iw = im.naturalWidth, ih = im.naturalHeight;
    const [bx, by, bw, bh] = coverRect(iw, ih, W, H, .5, .5); const vw = bw / s, vh = bh / s, fx = .42, fy = .28; // zoom toward a kite
    const amp = (ss.checked ? .45 : 1) * .0016 * opt * (RM ? 0 : 1);
    const jx = (Math.sin(T * 7.3) * .6 + Math.sin(T * 13.1 + 1) * .3 + Math.sin(T * 2.2) * .5) * amp * bw, jy = (Math.cos(T * 6.1) * .6 + Math.sin(T * 11.7 + 2) * .3 + Math.cos(T * 1.9) * .4) * amp * bh;
    let sx = bx + (bw - vw) * fx + jx, sy = by + (bh - vh) * fy + jy; sx = clamp(sx, 0, iw - vw); sy = clamp(sy, 0, ih - vh);
    if (dig > 1.05) { if (!pix) pix = document.createElement('canvas'); pix.width = Math.max(8, Math.round(W / dig * 1.2)); pix.height = Math.max(6, Math.round(H / dig * 1.2)); pix.getContext('2d').drawImage(im, sx, sy, vw, vh, 0, 0, pix.width, pix.height); c.imageSmoothingEnabled = false; c.drawImage(pix, 0, 0, W, H); c.imageSmoothingEnabled = true; }
    else c.drawImage(im, sx, sy, vw, vh, 0, 0, W, H);
    c.fillStyle = `rgba(0,0,0,${clamp((1 - Math.pow(light, .35)) * .42, 0, .5)})`; c.fillRect(0, 0, W, H);
    grain(c, W, H, clamp(.06 + Math.sqrt(gain) * .07, 0, .55), T, clamp(Math.sqrt(gain) * .05, 0, .3));
    // camcorder HUD
    const L = sm ? 14 : 24, fs = sm ? 20 : 24; osd(c, `f/${f.toFixed(1)}`, L, H - L, fs);
    const zw = sm ? 120 : 200, zx = W - zw - L - 14, zy = L + 8, zp = Math.log(opt) / Math.log(70);
    osd(c, 'W', zx - 4, zy + 7, fs - 4, '#fff', 'right'); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(zx + 4, zy - 4, zw, 8); c.fillStyle = '#fff'; c.fillRect(zx + 5, zy - 3, (zw - 2) * zp, 6); if (dig > 1) { c.fillStyle = C.rec; c.fillRect(zx + zw + 6, zy - 4, 6, 8); } osd(c, 'T', zx + zw + 22, zy + 7, fs - 4);
    osd(c, `${z}×`, W - L, H - L, fs + 6, dig > 1 ? C.rec : '#fff', 'right');
    $('#f6-zo').textContent = z + '×';
    rd.innerHTML = z <= 3 ? `At the wide end: <b>f/1.8</b>, the brightest the lens gets, and shake barely registers. This is where the SX22 looks its best.` : `At ${z}×: the lens is at about <b>f/${f.toFixed(1)}</b>, letting in roughly <b>1/${Math.round(gain)}</b> of the light it gets at the wide end, so the camera adds gain and grain. Every tremble moves the picture <b>${opt}×</b> as far${ss.checked ? ', even with SteadyShot halving it' : ''}.${dig > 1 ? ' Past 70× it\'s <b>digital zoom</b>: the camera just enlarges pixels into mush.' : ''}`;
  };
  [rg, ss].forEach(e => e.addEventListener('input', o.draw));
  loop(o.cv, (t, dt) => { T += dt; o.draw(); }); o.draw();
})();

/* ════ FIG 8 (light): light it or lose it ════ */
(() => {
  const o = mk('f7cv', { mh: 360 }), rg = $('#f7-lux'), led = $('#f7-led'), slow = $('#f7-slow'), rd = $('#f7-read'); let im = null, base = null, T = 0, gainNow = 1;
  loadImg('diwali').then(x => { im = x; rebuild(); });
  const lux = () => Math.round(3 * Math.pow(10, +rg.value / 25));
  function rebuild() {
    if (!im) return; const { W, H } = o; const L = lux() * (led.checked && lux() < 400 ? 1.8 : 1) * (slow.checked && lux() < 300 ? 2 : 1);
    const need = 400, maxGain = 8; const gain = clamp(need / L, 1, maxGain); gainNow = gain; const bright = clamp(L * maxGain / need, 0, 1);
    const over = clamp((lux() - 3000) / 27000, 0, 1);
    base = grade(im, null, Math.round(W * .6), Math.round(H * .6), { exp: .25 + .75 * bright + over * .35, sat: 100 - clamp((gain - 1) * 9, 0, 55) + over * 10, con: 100 - clamp((gain - 1) * 4, 0, 22) + over * 25, lift: clamp((gain - 1) * 4, 0, 30) }, 3);
    if (led.checked && lux() < 400) { const c = base.getContext('2d'), w = base.width, h = base.height, g = c.createRadialGradient(w * .5, h * .62, 10, w * .5, h * .62, w * .42); g.addColorStop(0, 'rgba(255,246,225,.32)'); g.addColorStop(1, 'rgba(255,246,225,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; }
  }
  o.draw = () => {
    const { c, W, H, sm } = o; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const L = lux(); $('#f7-lo').textContent = num(L);
    if (base) { c.imageSmoothingEnabled = true; c.drawImage(base, 0, 0, W, H); if (slow.checked && L < 300) { c.globalAlpha = .32; c.drawImage(base, 7, 0, W, H); c.drawImage(base, -5, 0, W, H); c.globalAlpha = 1; } }
    const g = gainNow; grain(c, W, H, clamp(.05 + (g - 1) * .075, 0, .6), T, clamp((g - 1) * .05, 0, .38));
    const db = Math.round(20 * Math.log10(g)); osd(c, `GAIN ${db > 0 ? '+' : ''}${db}dB`, sm ? 12 : 20, H - (sm ? 12 : 18), sm ? 20 : 24, db > 9 ? C.rec : '#fff');
    if (slow.checked && L < 300) osd(c, 'SLOW SHUTTER', W - (sm ? 12 : 20), H - (sm ? 12 : 18), sm ? 18 : 22, C.date, 'right');
    const where = L < 15 ? 'one or two diyas nearby' : L < 60 ? 'a dim room at night' : L < 250 ? 'an ordinary lamp-lit living room' : L < 1500 ? 'a bright room by a window' : L < 12000 ? 'outdoors on an overcast day' : 'outdoors in direct sun';
    rd.innerHTML = `About <b>${num(L)} lux</b>, roughly ${where}. ` + (L < 60 ? `The camera is at maximum gain and still can't brighten the picture: <b>heavy grain, colour blotches and grey, lifted shadows</b>.${led.checked ? ' The LED light helps faces within a metre or so, and flattens them.' : ' Try the LED light, or better, more lamps.'}${slow.checked ? ' Slow shutter buys a brighter picture at the cost of smearing anything that moves.' : ''}` : L < 400 ? `The camera is adding <b>${Math.round(20 * Math.log10(g))} dB of gain</b>: usable, a little grainy, colours slightly muddy. One more lamp would clean it up.` : L < 5000 ? `<b>Clean.</b> No gain needed: the soft, gentle look the SX22 is capable of.` : `Plenty of light, so it's clean, but contrast gets harsh and bright parts start to <b>clip to white</b>. Shade or golden hour is kinder.`);
  };
  [rg, led, slow].forEach(e => e.addEventListener('input', () => { rebuild(); o.draw(); }));
  const ofit = o.fit; o.fit = () => { ofit(); rebuild(); };
  loop(o.cv, (t, dt) => { T += dt; o.draw(); }); o.draw();
})();

})();
