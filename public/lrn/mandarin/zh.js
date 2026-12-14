/* lrn · No.44 · Ni Hao, Mandarin
 * zh.js: helpers, chrome, speech, the red envelope (signature), the ink hero, figs 1–9.
 * zhfigs.js holds figs 10–18 and the quiz (helpers via window.__zh).
 */
(() => {
'use strict';

/* ════ basics ════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
function seeded(s) { s = s % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ════ theme ════ */
const C = { bg: '#2c1714', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.2)', ax: '#c2a99c', ink: '#f7efe2', mute: '#8f7468', r: '#ff6b5b', y: '#ffc94a', g: '#6fd39a', b: '#86b6ff', p: '#d3a2ff', line: '#4b2b25', night: '#1e0d0b', paper: '#fffaf0' };
const TC = { 1: '#ff6b5b', 2: '#ffad4a', 3: '#6fd39a', 4: '#86b6ff', 5: '#c2a99c' };
const F = { ui: '"Noto Sans SC", system-ui, sans-serif', mono: '"Source Code Pro", ui-monospace, monospace', disp: '"Dela Gothic One", "Noto Sans SC", sans-serif', hz: '"Noto Serif SC", serif', brush: '"Ma Shan Zheng", "Noto Serif SC", serif' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ pinyin ════ */
const TM = { 1: 'āēīōūǖĀĒĪŌŪǕ', 2: 'áéíóúǘÁÉÍÓÚǗ', 3: 'ǎěǐǒǔǚǍĚǏǑǓǙ', 4: 'àèìòùǜÀÈÌÒÙǛ' };
const toneOf = syl => { for (const k in TM) if ([...syl].some(c => TM[k].includes(c))) return +k; return 5; };
const pyHtml = p => String(p).split(/(\s+|'|,|\.|!|\?|！|？)/).map(part => { if (!part || !/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(part)) return esc(part); return `<i class="t${toneOf(part)}">${esc(part)}</i>`; }).join('');

/* ════ responsive canvases ════ */
const figs = [];
function mk(id, opt = {}) {
  const cv = document.getElementById(id), c = cv.getContext('2d'), aw = +cv.getAttribute('width'), ah = +cv.getAttribute('height');
  const o = { cv, c, W: aw, H: ah, sm: false, draw: null };
  o.fit = () => { const w = cv.clientWidth || aw, sm = w < 620, h = Math.round(sm ? Math.max(w * ah / aw, opt.mh || 300) : Math.max(w * ah / aw, opt.min || 0)), dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; c.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; o.sm = sm; };
  o.fit(); figs.push(o); return o;
}
let rzW = innerWidth, rzT; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (Math.abs(innerWidth - rzW) < 2) return; rzW = innerWidth; figs.forEach(o => { o.fit(); o.draw && o.draw(); }); }, 160); });
if (document.fonts) document.fonts.ready.then(() => figs.forEach(o => o.draw && o.draw()));

/* ════ animation ════ */
const loops = []; const vio = new IntersectionObserver(es => es.forEach(e => { const o = e.target._loop; if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px 0px' });
function loop(el, fn) { const o = { fn, vis: false }; el._loop = o; loops.push(o); vio.observe(el); }
let lastT = performance.now(); (function fr(now) { const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000)); lastT = now; loops.forEach(o => o.vis && o.fn(now / 1000, dt)); requestAnimationFrame(fr); })(lastT);
function once(el, fn, th = .45) { new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: th }).observe(el); }
function tween(ms, fn, done) { if (RM) { fn(1); done && done(); return; } const t0 = performance.now(); (function f(now) { const t = clamp((now - t0) / ms, 0, 1); fn(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

/* ════ drawing helpers ════ */
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(30,13,11,.92)', size = 12) { c.font = fnt(600, size); const w = c.measureText(txt).width; const lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 2, w + 12, size + 9, 6) : c.rect(lx - 6, y - size - 2, w + 12, size + 9); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function segs(id, fn) { const el = $('#' + id); const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
// tone contour on the Chao 1–5 scale
const CONTOUR = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 4], 4: [5, 1], 5: [3, 3] };
function contour(c, tone, x, y, w, h, col, lw = 2) { const pts = CONTOUR[tone]; c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, seg = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(seg)), f = seg - k, ee = f * f * (3 - 2 * f), v = lerp(pts[k], pts[k + 1], ee); const px = x + t * w, py = y + h - (v - 1) / 4 * h; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
function contourAt(tone, t) { const pts = CONTOUR[tone], seg = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(seg)), f = seg - k, ee = f * f * (3 - 2 * f); return lerp(pts[k], pts[k + 1], ee); }

/* ════ speech: the device's own Mandarin voice ════ */
let zhVoice = null, voiceTried = false;
function pickVoice() { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices(); voiceTried = vs.length > 0; zhVoice = vs.find(v => /^zh[-_]CN/i.test(v.lang)) || vs.find(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener?.('voiceschanged', pickVoice); }
const hasVoice = () => { pickVoice(); return !!zhVoice; };
function say(text, rate = .78) {
  if (!('speechSynthesis' in window)) { toast('Your browser has no speech engine, so read the pinyin instead.'); return false; }
  pickVoice(); speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice; u.rate = rate; speechSynthesis.speak(u);
  if (!zhVoice && voiceTried && !say.warned) { say.warned = true; toast('No Mandarin voice found on this device. Add "Chinese (Simplified)" in your system’s speech settings, or use Pleco’s audio.'); }
  return true;
}
let toastT; function toast(msg) { const p = $('#pop'); p.innerHTML = `<span class="pe">${esc(msg)}</span>`; p.hidden = false; p.style.left = '50%'; p.style.top = 'auto'; p.style.bottom = '90px'; p.style.transform = 'translateX(-50%)'; clearTimeout(toastT); toastT = setTimeout(() => { p.hidden = true; p.style.transform = ''; }, 3400); }

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
const tocText = el => { const cl = el.cloneNode(true); $$('.gl', cl).forEach(g => g.remove()); return cl.textContent.trim(); };
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent.split('·')[0].trim())} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });

/* ════ the red envelope (signature) ════ */
const HBKEY = 'lrn-mandarin-words';
const VOCAB = new Map(); // hanzi -> {p, e}
$$('.zw:not(.latin)').forEach(el => { const zh = el.textContent.trim(); if (!VOCAB.has(zh)) VOCAB.set(zh, { p: el.dataset.p, e: el.dataset.e }); });
let got; try { got = new Set(JSON.parse(localStorage.getItem(HBKEY) || '[]')); } catch (e) { got = new Set(); }
const hb = $('#hb'), hbN = $('#hb-n'), hbList = $('#hb-list');
function addVocab(zh, p, e) { if (!VOCAB.has(zh)) { VOCAB.set(zh, { p, e }); $('#hb-of').textContent = VOCAB.size; } }
$('#hb-of').textContent = VOCAB.size;
function hbSave() { try { localStorage.setItem(HBKEY, JSON.stringify([...got])); } catch (e) {} }
function hbRender(bump) {
  hbN.textContent = [...got].filter(k => VOCAB.has(k)).length;
  if (bump) { hbN.classList.remove('bump'); void hbN.offsetWidth; hbN.classList.add('bump'); }
  $$('.zw').forEach(el => el.classList.toggle('got', got.has(el.textContent.trim())));
  if (!hbList.hidden) hbListDraw();
  document.dispatchEvent(new CustomEvent('zh-words'));
}
function hbListDraw() {
  hbList.innerHTML = `<p>${got.size ? 'Tap a word to hear it again.' : 'Nothing yet: tap a red Chinese word in the text.'} Faded words are still out there in the article.</p>` + [...VOCAB].map(([k, v]) => `<button type="button" class="${got.has(k) ? '' : 'no'}" data-k="${esc(k)}"><b>${esc(k)}</b>${got.has(k) ? `<i>${pyHtml(v.p)}</i>${esc(v.e)}` : '?'}</button>`).join('');
}
hbList.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b && got.has(b.dataset.k)) say(b.dataset.k); });
$('#hb-open').addEventListener('click', () => { hbList.hidden = !hbList.hidden; $('#hb-open').setAttribute('aria-expanded', String(!hbList.hidden)); hb.classList.toggle('open', !hbList.hidden); if (!hbList.hidden) hbListDraw(); hbScroll(); });
let flashT;
function collect(zh, quiet) {
  const v = VOCAB.get(zh); if (!v) return;
  const fresh = !got.has(zh); got.add(zh); hbSave(); hbRender(fresh);
  if (fresh && !quiet) { $('#hb-last').innerHTML = `New: <b>${esc(zh)}</b> ${pyHtml(v.p)} · ${esc(v.e)}`; hb.classList.add('flash'); clearTimeout(flashT); flashT = setTimeout(() => hb.classList.remove('flash'), 2600); }
}
function popAt(el, zh, p, e) {
  const pp = $('#pop'), rc = el.getBoundingClientRect();
  pp.innerHTML = `<b>${esc(zh)}</b><span class="pr">${pyHtml(p)}</span><span class="pe">${esc(e)}</span>`; pp.hidden = false; pp.style.transform = ''; pp.style.bottom = 'auto';
  const pw = Math.min(260, pp.offsetWidth || 220); pp.style.left = clamp(rc.left + rc.width / 2 - pw / 2, 10, innerWidth - pw - 10) + 'px';
  pp.style.top = (rc.top > 130 ? rc.top - pp.offsetHeight - 10 : rc.bottom + 10) + 'px';
  clearTimeout(toastT); toastT = setTimeout(() => { pp.hidden = true; }, 2600);
}
$$('.zw').forEach(el => {
  el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('title', `${el.dataset.p}: ${el.dataset.e}`);
  const go = () => { const zh = el.textContent.trim(); if (!el.classList.contains('latin')) say(zh); popAt(el, zh, el.dataset.p, el.dataset.e); collect(zh); };
  el.addEventListener('click', go); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});
addEventListener('scroll', () => { if (!$('#pop').hidden && !$('#pop').style.bottom.includes('px')) $('#pop').hidden = true; }, { passive: true });
const daySecs = $$('section[data-day]');
const DIM = '.fig, .tbl-wrap, .quiz-wrap, .story-card, .split, .photo.wide, .terms, .callout';
function hbScroll() {
  const show = scrollY > hero.offsetHeight * .7; hb.hidden = !show;
  let d = 1; daySecs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .5) d = +s.dataset.day; });
  $('#hb-day').textContent = `Neel · Day ${d}`;
  const r = hb.getBoundingClientRect(); let over = false;
  if (show && innerWidth > 760) $$(DIM).forEach(el => { const b = el.getBoundingClientRect(); if (b.bottom > r.top && b.top < r.bottom && b.right > r.left && b.left < r.right) over = true; });
  hb.classList.toggle('dim', over && hbList.hidden);
}

let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); hbScroll(); }
addEventListener('scroll', onScroll, { passive: true }); onScroll(); hbRender(false);
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .callout, .story-card, .tbl-wrap').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; $('p', lb).textContent = tocText(img.closest('figure').querySelector('figcaption') || document.createElement('i')).replace('Tap to enlarge', '').trim(); lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: characters painted in ink, pinyin drifting like smoke ════ */
(function heroInk() {
  const cv = $('#herocanvas'), c = cv.getContext('2d');
  const WORDS = [['你好', 'nǐ hǎo', 'hello'], ['中文', 'Zhōngwén', 'Chinese'], ['加油', 'jiāyóu', 'you can do it!'], ['朋友', 'péngyou', 'friend'], ['好吃', 'hǎochī', 'delicious']];
  const SYL = ['mā', 'má', 'mǎ', 'mà', 'nǐ', 'hǎo', 'xiè', 'chī', 'shuō', 'qù', 'lái', 'péng', 'yǒu', 'zhōng', 'wén', 'jiā', 'yóu', 'tīng', 'kàn', 'bā', 'chá', 'rén', 'ài', 'shì'];
  let ghost = false, W = 0, H = 0, dpr = 1, S = 100, ox = 0, oy = 0, sm = false, ink = null, ic = null;
  const r = seeded(44); let parts = [];
  let wi = 0, pts = [], pi = 0, phase = 'wait', hold = 0, fade = 1, ready = false, mx = -999, my = -999;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); sm = W < 760;
    const hb0 = cv.getBoundingClientRect(), hin = $('.hero-in'), kids = [...hin.children].filter(k => !k.classList.contains('hero-cue'));
    const textR = Math.max(...kids.map(k => { const r = document.createRange(); r.selectNodeContents(k); return r.getBoundingClientRect().right; })) - hb0.left, textT = hin.getBoundingClientRect().top - hb0.top;
    if (W - textR > 340) { S = Math.min(H * .26, (W - textR - 90) / 2); ox = textR + (W - textR - 2 * S) / 2; oy = Math.max(80, H * .45 - S * .8); }
    else { S = clamp((textT - 84) / 1.55, 0, W * .36); ox = W / 2 - S; oy = 76; }
    ghost = S < 90; if (ghost) { S = Math.min(W * .3, H * .24); ox = W - 2 * S - 24; oy = 70; }
    ink = document.createElement('canvas'); ink.width = Math.round(2 * S * dpr); ink.height = Math.round(S * dpr); ic = ink.getContext('2d'); ic.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: sm ? 12 : 22 }, () => ({ x: r() * W, y: r() * H, vx: (r() - .5) * 8, vy: -6 - r() * 10, s: SYL[Math.floor(r() * SYL.length)], a: .25 + r() * .35, z: .8 + r() * .5 }));
    if (ready) startWord(wi, true);
  }
  function sample(word) {
    const out = []; const off = document.createElement('canvas'); const px = Math.round(2 * S); off.width = px; off.height = Math.round(S); const o = off.getContext('2d');
    o.fillStyle = '#000'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.font = `400 ${Math.round(S * .86)}px ${F.brush}`;
    [...word].forEach((ch, i) => o.fillText(ch, S * (i + .5), S * .54));
    const d = o.getImageData(0, 0, off.width, off.height).data, st = Math.max(2, Math.round(S / 70));
    for (let y = 0; y < off.height; y += st) for (let x = 0; x < off.width; x += st) if (d[(y * off.width + x) * 4 + 3] > 120) out.push({ x, y, k: Math.floor(x / S) * 1e6 + y * 1 + x * .35 + r() * S * .08 });
    out.sort((a, b) => a.k - b.k); out.st = st; return out;
  }
  function startWord(i, instant) { wi = i; ic.clearRect(0, 0, 2 * S, S); pts = sample(WORDS[wi][0]); pi = 0; phase = 'paint'; hold = 0; fade = 1; if (instant || RM) { while (pi < pts.length) dot(pts[pi++]); phase = 'hold'; } }
  function dot(p) { const rr = pts.st * (.75 + r() * .35); ic.fillStyle = r() < .04 ? 'rgba(255,107,91,.9)' : 'rgba(247,239,226,.93)'; ic.beginPath(); ic.arc(p.x + (r() - .5), p.y + (r() - .5), rr, 0, Math.PI * 2); ic.fill(); }
  function grid() {
    c.save(); c.strokeStyle = 'rgba(255,107,91,.42)'; c.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) { const x = ox + i * S; c.strokeRect(x + 4, oy + 4, S - 8, S - 8); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,107,91,.2)'; c.beginPath(); c.moveTo(x + S / 2, oy + 4); c.lineTo(x + S / 2, oy + S - 4); c.moveTo(x + 4, oy + S / 2); c.lineTo(x + S - 4, oy + S / 2); c.moveTo(x + 4, oy + 4); c.lineTo(x + S - 4, oy + S - 4); c.moveTo(x + S - 4, oy + 4); c.lineTo(x + 4, oy + S - 4); c.stroke(); c.setLineDash([]); c.strokeStyle = 'rgba(255,107,91,.42)'; }
    c.restore();
  }
  function frame(t, dt) {
    if (!W) return; c.clearRect(0, 0, W, H);
    // drifting pinyin smoke
    parts.forEach(p => { const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy; if (d2 < 14000) { p.vx += dx / Math.sqrt(d2 + 1) * 40 * dt; p.vy += dy / Math.sqrt(d2 + 1) * 40 * dt; } p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -30) { p.y = H + 20; p.x = r() * W; } if (p.x < -40) p.x = W + 30; if (p.x > W + 40) p.x = -30;
      const tn = toneOf(p.s); c.globalAlpha = p.a * (d2 < 14000 ? 1.8 : 1); c.font = fnt(600, 15 * p.z, F.ui); c.fillStyle = TC[tn]; c.textAlign = 'center'; c.fillText(p.s, p.x, p.y); contour(c, tn, p.x - 10 * p.z, p.y + 5, 20 * p.z, 8 * p.z, TC[tn], 1.4); c.globalAlpha = 1; });
    if (!ready) return;
    c.save(); if (ghost) c.globalAlpha = .3;
    grid();
    if (phase === 'paint') { const k = Math.max(4, Math.ceil(pts.length / (sm ? 70 : 95))); for (let i = 0; i < k && pi < pts.length; i++) dot(pts[pi++]); if (pi >= pts.length) phase = 'hold'; }
    else if (phase === 'hold') { hold += dt; if (hold > 3.2) phase = 'fade'; }
    else if (phase === 'fade') { fade -= dt * 1.4; if (fade <= 0) startWord((wi + 1) % WORDS.length); }
    const GA = ghost ? .3 : 1; c.globalAlpha = GA * clamp(fade, 0, 1); c.drawImage(ink, ox, oy, 2 * S, S);
    const shown = phase === 'paint' ? pi / pts.length : 1, a2 = clamp((shown - .6) * 2.5, 0, 1) * clamp(fade, 0, 1);
    c.globalAlpha = GA * a2; c.textAlign = 'center'; c.font = fnt(700, Math.max(16, S * .17)); const py = WORDS[wi][1].split(' '), cx = ox + S;
    c.fillStyle = TC[toneOf(py[0])]; if (py.length === 2) { c.textAlign = 'right'; c.fillText(py[0], cx - 5, oy + S + S * .2 + 6); c.textAlign = 'left'; c.fillStyle = TC[toneOf(py[1])]; c.fillText(py[1], cx + 5, oy + S + S * .2 + 6); } else { c.fillStyle = C.y; c.fillText(py[0], cx, oy + S + S * .2 + 6); }
    c.textAlign = 'center'; c.font = fnt(400, Math.max(13, S * .12)); c.fillStyle = '#e9cfc0'; c.fillText(WORDS[wi][2], cx, oy + S + S * .37 + 8);
    c.globalAlpha = 1; c.restore();
  }
  size(); addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  const go = () => { size(); ready = true; startWord(0); };
  if (document.fonts && document.fonts.load) Promise.race([document.fonts.load(`400 80px "Ma Shan Zheng"`, '你好中文加油朋友吃'), new Promise(res => setTimeout(res, 2500))]).then(go, go); else go();
  loop(hero, frame);
})();

/* ════ FIG 1 · hours line ════ */
(function figHours() {
  const o = mk('hourscv', { mh: 520 }), rm = $('#r-min'), rd = $('#r-dw'), rp = $('#r-pod');
  const ST = [[60, 'Hello, numbers, ordering food', 'pinyin + tones'], [130, 'Survive a trip', 'HSK 1–2'], [300, 'Chat about your life', 'HSK 3'], [600, 'Small talk with strangers, easy shows', 'HSK 4'], [1100, 'C-drama with Chinese subtitles', 'HSK 5'], [2200, 'Professional working Mandarin', 'FSI estimate']];
  const perWeek = () => (+rm.value + .5 * +rp.value) / 60 * +rd.value;
  const mon = h => h / perWeek() / 4.345;
  const fmt = m => m < 1 ? `${Math.max(1, Math.round(m * 4.345))} wk` : m < 24 ? `${Math.round(m)} mo` : `${(m / 12).toFixed(1)} yr`;
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const maxM = Math.min(120, Math.max(24, Math.ceil(mon(2200) / 6) * 6));
    if (!sm) {
      const L = 30, R = W - 30, y = H * .52, X = m => L + (R - L) * Math.sqrt(Math.min(1, m / maxM));
      c.strokeStyle = C.line; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke();
      c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center';
      [0, 1, 3, 6, 12, 24, 48, 96].filter(m => m <= maxM).forEach(m => c.fillText(m ? (m < 12 ? m + ' mo' : m / 12 + ' yr') : 'start', X(m), y + 24));
      ST.forEach((s, i) => { const m = mon(s[0]), x = X(m), up = i % 2 === 0, col = [C.r, C.y, C.g, C.b, C.p, '#fff'][i];
        c.fillStyle = col; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = C.night; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
        const ly = up ? y - 44 : y + 76; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y + (up ? -10 : 10)); c.lineTo(x, ly + (up ? 6 : -14)); c.stroke();
        const al = x < 120 ? 'left' : x > W - 120 ? 'right' : 'center', ax = al === 'left' ? x - 4 : al === 'right' ? x + 4 : x;
        c.textAlign = al; c.font = fnt(700, 13); c.fillStyle = col; c.fillText(`${fmt(m)}${m > maxM ? '+' : ''} · ${s[0].toLocaleString('en-IN')} h`, ax, ly - (up ? 18 : 0));
        c.font = fnt(500, 12.5); c.fillStyle = C.ink; c.fillText(s[1], ax, ly - (up ? 2 : -16)); c.fillStyle = C.ax; c.font = fnt(400, 11); c.fillText(s[2], ax, ly + (up ? 13 : 31)); });
    } else {
      const T = 26, B = H - 20, x = 34, Y = m => T + (B - T) * Math.sqrt(Math.min(1, m / maxM));
      c.strokeStyle = C.line; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, T); c.lineTo(x, B); c.stroke();
      let lastY = -99; ST.forEach((s, i) => { const m = mon(s[0]), y = Y(m), col = [C.r, C.y, C.g, C.b, C.p, '#fff'][i]; c.fillStyle = col; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill();
        const ly = Math.max(y, lastY + 52); lastY = ly; c.textAlign = 'left'; c.font = fnt(700, 13); c.fillStyle = col; c.fillText(`${fmt(m)} · ${s[0].toLocaleString('en-IN')} h`, x + 20, ly - 4); c.font = fnt(500, 12.5); c.fillStyle = C.ink; c.fillText(s[1], x + 20, ly + 13); c.font = fnt(400, 11); c.fillStyle = C.ax; c.fillText(s[2], x + 20, ly + 28); if (ly !== y) { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 8, y); c.lineTo(x + 16, ly - 8); c.stroke(); } });
    }
    $('#o-min').textContent = rm.value + ' min'; $('#o-dw').textContent = rd.value + ' days'; $('#o-pod').textContent = rp.value + ' min';
    const hy = perWeek() * 52;
    $('#hours-read').innerHTML = `That's about <b>${perWeek().toFixed(1)} hours a week</b>, or ${Math.round(hy)} hours a year. You'd be ready to <b>survive a trip in ${fmt(mon(130))}</b> and chatting about your life in <b>${fmt(mon(300))}</b>. Professional level is ${fmt(mon(2200))} away at this pace: a long road, but every station before it is useful on its own.`;
  };
  [rm, rd, rp].forEach(i => i.addEventListener('input', o.draw)); o.draw();
})();

/* ════ FIG 2 · easy or hard sorter ════ */
(function figSort() {
  const D = [
    ['Verbs never change: I go, you go, she go.', 'easy', 'No conjugation at all. 去 qù is "go", "goes", "went" and "gone". Time words do the work instead.'],
    ['Every syllable has a tone that changes its meaning.', 'hard', 'The biggest new skill for English and Hindi speakers. Worth weeks of focus at the start.'],
    ['No plural endings: one book, three book.', 'easy', 'Nouns never change. You just need a little measure word between the number and the noun.'],
    ['You need to recognise thousands of characters.', 'hard', 'True, but they are built from a few hundred parts, and about 1,000 cover 90% of a page.'],
    ['No masculine and feminine nouns or verbs.', 'easy', 'Unlike Hindi, nothing agrees with gender. Even "he" and "she" sound the same: tā.'],
    ['Only about 400 basic syllables, so many words sound alike.', 'hard', 'This is why listening takes time: your ear has to use tones and context to tell words apart.'],
    ['Numbers are perfectly regular: 11 is "ten-one", 99 is "nine-ten-nine".', 'easy', 'Learn 1 to 10 and you can count to 99. Compare Hindi, with a separate word for every number to 100.'],
    ['Questions keep the same word order as statements.', 'easy', 'Add 吗 ma to the end of a statement and it becomes a question. No "do you…?" reshuffling.'],
  ];
  const box = $('#sorter'); let score = 0, done = 0;
  box.innerHTML = D.map((d, i) => `<div class="so" data-i="${i}"><span>${esc(d[0])}</span><div class="bt"><button type="button" data-v="easy">Easier</button><button type="button" data-v="hard">Harder</button></div><p class="why">${esc(d[2])}</p></div>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const so = b.closest('.so'); if (so.classList.contains('done')) return; const d = D[+so.dataset.i], ok = b.dataset.v === d[1]; so.classList.add('done', ok ? 'ok' : 'bad'); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`button[data-v="${d[1]}"]`, so).classList.add('right'); done++; if (ok) score++; read(); });
  function read() { const easy = D.filter(d => d[1] === 'easy').length; $('#sort-read').innerHTML = done < D.length ? `${done} of ${D.length} sorted${done ? `, <b>${score}</b> right so far` : ''}. Most people expect Mandarin to be hard everywhere.` : `You got <b>${score} of ${D.length}</b>. <b>${easy} of the ${D.length}</b> features make Mandarin easier, not harder. The difficulty is concentrated in tones, characters and listening, which is exactly where this road map spends its time.`; }
  read();
})();

/* ════ FIG 3 · pinyin decoder ════ */
(function figPy() {
  const P = [
    ['Puff pairs', [
      ['b', 0, 'Like प in पानी: no puff of air.', 'English "b" works too. The key is that b and p differ by the puff, not by voicing.', '爸爸', 'bàba', 'dad'],
      ['p', 0, 'Like फ in फल, with a real puff (not "f").', 'Hold a tissue in front of your lips: it should flutter on p, not on b.', '朋友', 'péngyou', 'friend'],
      ['d', 0, 'Between English d and त: no puff.', 'Tongue just behind the top teeth.', '大', 'dà', 'big'],
      ['t', 0, 'Like थ, with a puff.', 'Same place as d, plus air.', '他', 'tā', 'he'],
      ['g', 0, 'Like क: no puff.', 'Never like the g in "gin"; always hard.', '狗', 'gǒu', 'dog'],
      ['k', 0, 'Like ख, with a puff.', 'Your Hindi already makes this contrast.', '看', 'kàn', 'to look, to watch'],
      ['h', 0, 'Rougher than English h, like ख़ in ख़ुश.', 'A little friction at the back of the mouth.', '好', 'hǎo', 'good'],
    ]],
    ['The smiling three', [
      ['j', 0, 'Like "jee" in "jeep", tongue tip down behind the lower teeth.', 'Smile slightly. Always followed by an i or ü sound.', '鸡', 'jī', 'chicken'],
      ['q', 1, 'Not "k"! Like "ch" in "cheese", smiling, with a puff.', 'Think छ with a smile. 钱 qián sounds like "chyen".', '钱', 'qián', 'money'],
      ['x', 1, 'Not "ks"! Between s and sh: "shee" with a smile.', 'The most famous trap: 谢谢 xièxie is "shyeh-shyeh".', '谢谢', 'xièxie', 'thank you'],
    ]],
    ['Curled-back tongue', [
      ['zh', 1, 'Like "j" in "jar", tongue curled back as for ड.', 'No puff. 中国 Zhōngguó starts with this.', '中国', 'Zhōngguó', 'China'],
      ['ch', 0, '"ch" in "church", tongue curled back, with a puff.', 'Like zh plus air.', '吃', 'chī', 'to eat'],
      ['sh', 0, '"sh" with the tongue curled back, like ष.', 'Deeper than English sh.', '是', 'shì', 'to be, yes'],
      ['r', 1, 'Not a rolled र! Like the "s" in "measure" with a curled tongue.', 'Somewhere between English r and the "zh" in "vision".', '人', 'rén', 'person'],
    ]],
    ['Teeth sounds', [
      ['z', 1, 'Not "z"! Like "ds" in "kids", no puff.', '在 zài sounds like "dsai".', '在', 'zài', 'at, in'],
      ['c', 1, 'Not "k" or "s"! Like "ts" in "cats", with a puff.', '菜 cài sounds like "tsai". Very common on menus.', '菜', 'cài', 'dish, vegetables'],
      ['s', 0, 'Plain "s".', 'No surprises here.', '四', 'sì', 'four'],
    ]],
    ['Vowel traps', [
      ['ü', 1, 'Say "ee" with your lips rounded for "oo".', 'Written as plain u after j, q, x and y: 去 qù has this sound.', '鱼', 'yú', 'fish'],
      ['e', 1, 'Not "e" as in "bed": an "uh" from the back of the throat.', 'Like the vowel in "her" without the r.', '饿', 'è', 'hungry'],
      ['-i', 1, 'After z, c, s, zh, ch, sh and r, the i is not "ee"!', 'It just continues the buzz of the consonant: shi is "shrr", si is "szz".', '十', 'shí', 'ten'],
      ['ian', 1, 'Sounds like "yen", not "yan".', '天 tiān is "tyen". Same for jian, qian, xian.', '天', 'tiān', 'sky, day'],
      ['ui', 0, 'Short for "uei": sounds like "way".', '对 duì is "dway".', '对', 'duì', 'correct, right'],
    ]],
  ];
  const grid = $('#pygrid'), card = $('#pycard'); const ALL = [];
  grid.innerHTML = P.map(([h, items]) => `<p class="lbl">${esc(h)}</p>` + items.map(it => { ALL.push(it); return `<button type="button" class="${it[1] ? 'trap' : ''}" data-k="${esc(it[0])}">${esc(it[0])}</button>`; }).join('')).join('');
  function show(k) {
    const it = ALL.find(x => x[0] === k); $$('button', grid).forEach(b => b.classList.toggle('on', b.dataset.k === k));
    addVocab(it[4], it[5], it[6]);
    card.innerHTML = `<div class="big">${esc(it[0])}</div><div><h4>${it[1] ? 'Trap! ' : ''}${esc(it[2])}</h4><p>${esc(it[3])}</p><button type="button" class="eg" data-z="${esc(it[4])}"><b>${esc(it[4])}</b><span class="py-c">${pyHtml(it[5])}</span> · ${esc(it[6])} 🔊</button></div>`;
  }
  grid.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) show(b.dataset.k); });
  card.addEventListener('click', e => { const b = e.target.closest('.eg'); if (b) { say(b.dataset.z); collect(b.dataset.z); } });
  show('x');
})();

/* ════ FIG 4 · tone contours ════ */
const SYLS = { ma: [['妈', 'mā', 'mum'], ['麻', 'má', 'numb; hemp'], ['马', 'mǎ', 'horse'], ['骂', 'mà', 'to scold']], shi: [['诗', 'shī', 'poem'], ['十', 'shí', 'ten'], ['使', 'shǐ', 'to use, to make'], ['是', 'shì', 'to be, yes']], tang: [['汤', 'tāng', 'soup'], ['糖', 'táng', 'sugar, sweets'], ['躺', 'tǎng', 'to lie down'], ['烫', 'tàng', 'scalding hot']], yi: [['一', 'yī', 'one'], ['姨', 'yí', 'aunt'], ['椅', 'yǐ', 'chair'], ['亿', 'yì', 'a hundred million']], ba: [['八', 'bā', 'eight'], ['拔', 'bá', 'to pull out'], ['把', 'bǎ', 'to hold'], ['爸', 'bà', 'dad']] };
(function figTones() {
  const o = mk('tonecv', { mh: 300 }); let syl = 'ma', tone = 1, prog = -1;
  const sb = $('#tone-syl'); const mai = $('button[data-v="mai"]', sb); if (mai) { mai.dataset.v = 'tang'; mai.textContent = 'tang'; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 34 : 56, R = W - (sm ? 16 : 30), T = 26, B = H - 40, Y = v => B - (v - 1) / 4 * (B - T);
    c.font = fnt(500, 11, F.mono); c.textAlign = 'right';
    for (let v = 1; v <= 5; v++) { c.strokeStyle = v === 3 ? C.grid2 : C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(R, Y(v)); c.stroke(); c.fillStyle = C.ax; c.fillText(v, L - 10, Y(v) + 4); }
    c.save(); c.translate(12, (T + B) / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('pitch', 0, 0); c.restore();
    const w = (R - L) * (tone === 3 ? .8 : .62), x0 = L + (R - L - w) / 2;
    for (let t = 1; t <= 4; t++) if (t !== tone) { c.globalAlpha = .18; contour(c, t, x0, T, w, B - T, TC[t], 3); c.globalAlpha = 1; }
    contour(c, tone, x0, T, w, B - T, TC[tone], 7);
    if (prog >= 0) { const v = contourAt(tone, prog); c.fillStyle = '#fff'; c.beginPath(); c.arc(x0 + prog * w, Y(v), 9, 0, 7); c.fill(); }
    const it = SYLS[syl][tone - 1]; c.textAlign = 'center'; c.font = fnt(900, sm ? 40 : 54, F.hz); c.fillStyle = C.ink; c.fillText(it[0], R - (sm ? 34 : 60), T + (sm ? 44 : 58)); c.font = fnt(700, 18); c.fillStyle = TC[tone]; c.fillText(it[1], R - (sm ? 34 : 60), T + (sm ? 70 : 88));
    c.font = fnt(500, 12); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(['', 'high and level · 55', 'rising · 35', 'dipping · 214', 'falling · 51'][tone], (L + R) / 2, H - 14);
  };
  function play() { const it = SYLS[syl][tone - 1]; say(it[0], .6); collect(it[0], true); addVocab(it[0], it[1], it[2]); tween(900, t => { prog = t; o.draw(); }, () => { prog = -1; o.draw(); }); read(); }
  function read() { const it = SYLS[syl][tone - 1]; $('#tone-read').innerHTML = `<b>${it[0]}</b> ${pyHtml(it[1])} means <b>${esc(it[2])}</b>. Same letters with the other tones: ${SYLS[syl].filter((_, i) => i !== tone - 1).map(x => `${x[0]} ${pyHtml(x[1])} (${esc(x[2])})`).join(', ')}.`; }
  segs('tone-syl', v => { syl = v; o.draw(); read(); play(); });
  segs('tone-t', v => { tone = +v; o.draw(); read(); play(); });
  o.cv.addEventListener('click', play); o.draw(); read();
  once(o.cv, () => { tween(900, t => { prog = t; o.draw(); }, () => { prog = -1; o.draw(); }); });
})();

/* ════ FIG 5 · tone ear test ════ */
(function figEar() {
  const box = $('#ear'); const POOL = Object.values(SYLS).flat(); let order, i, score, answered, visual;
  function reset() { order = shuffle(POOL, seeded(Date.now() % 1e6 + 5)).slice(0, 10); i = 0; score = 0; answered = false; visual = !hasVoice(); draw(); }
  const base = py => py.normalize('NFD').replace(/[̀-ͯ]/g, '');
  function draw() {
    if (i >= order.length) { box.innerHTML = `<p class="ear-meta">Finished</p><div class="ear-syl">${score} / 10</div><button type="button" class="btn" id="ear-again">Play again</button>`; $('#ear-again').onclick = reset; $('#ear-read').innerHTML = score >= 8 ? `<b>${score}/10.</b> Your ear is ready; move on to tone pairs.` : `<b>${score}/10.</b> Normal for a beginner. Five minutes a day for two weeks usually takes people past 80%.`; return; }
    const it = order[i]; answered = false;
    box.innerHTML = `<p class="ear-meta">Round ${i + 1} of 10 · score ${score}</p>${visual ? `<canvas width="220" height="90" id="ear-cv"></canvas><p class="ear-meta">No Mandarin voice on this device, so here's the pitch line instead.</p>` : `<button type="button" class="ear-play" id="ear-play" aria-label="Play the sound">▶</button>`}<div class="ear-syl">${esc(base(it[1]))} · ?</div><div class="ear-opts">${[1, 2, 3, 4].map(t => `<button type="button" data-t="${t}">${t} ${['', '‾', '╱', '∨', '╲'][t]}</button>`).join('')}</div>`;
    if (visual) { const cv = $('#ear-cv'), c = cv.getContext('2d'); contour(c, toneOf(it[1]), 20, 10, 180, 70, C.ink, 5); }
    else { $('#ear-play').onclick = () => say(it[0], .65); setTimeout(() => say(it[0], .65), 250); }
    $('#ear-read').innerHTML = visual ? 'Pick the tone that matches the line.' : 'Listen (press ▶ to replay), then pick the tone.';
  }
  box.addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (!b || answered) return; answered = true; const it = order[i], t = toneOf(it[1]), ok = +b.dataset.t === t; if (ok) score++; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`button[data-t="${t}"]`, box).classList.add('right'); $('.ear-syl', box).innerHTML = `<span class="hz">${it[0]}</span> ${pyHtml(it[1])} · ${esc(it[2])}`; addVocab(it[0], it[1], it[2]); collect(it[0], true); $('#ear-read').innerHTML = ok ? `<span class="g">Right.</span> Tone ${t}.` : `<span class="r">Not quite:</span> it was tone ${t}.`; setTimeout(() => { i++; draw(); }, 1500); });
  reset();
})();

/* ════ FIG 6 · tone sandhi ════ */
(function figSandhi() {
  const D = [
    ['你好', ['nǐ', 'hǎo'], ['ní', 'hǎo'], 'hello', 'Two third tones in a row: the first becomes a rising second tone. Pinyin still writes nǐ hǎo.'],
    ['很好', ['hěn', 'hǎo'], ['hén', 'hǎo'], 'very good', 'Same rule: third + third → second + third.'],
    ['不是', ['bù', 'shì'], ['bú', 'shì'], 'is not', '不 bù turns into a rising bú before a fourth tone.'],
    ['不要', ['bù', 'yào'], ['bú', 'yào'], "don't want", 'Before a fourth tone again: bú yào. Before other tones it stays bù: 不好 bù hǎo.'],
    ['一个', ['yī', 'gè'], ['yí', 'gè'], 'one (of something)', '一 yī becomes yí before a fourth tone.'],
    ['一起', ['yī', 'qǐ'], ['yì', 'qǐ'], 'together', '…and yì before first, second and third tones. On its own, or counting, it stays yī.'],
  ];
  const sg = $('#sandhi-seg'); sg.innerHTML = D.map((d, i) => `<button type="button" class="${i ? '' : 'on'}" data-v="${i}">${d[0]}</button>`).join('');
  function show(i) { const d = D[i]; addVocab(d[0], d[2].join(' '), d[3]);
    const row = (arr, mark) => arr.map((s, k) => `<span class="${mark && s !== d[1][k] ? 'ch' : ''}"><small>${[...d[0]][k]}</small>${pyHtml(s)}</span>`).join('');
    $('#sandhi').innerHTML = `<div class="sd-row"><small>Dictionary</small><div class="sd-syls">${row(d[1], false)}</div></div><div class="sd-row"><small>Said as</small><div class="sd-syls">${row(d[2], true)}</div></div>`;
    $('#sandhi-read').innerHTML = `<b>${d[0]}</b> (${esc(d[3])}): ${esc(d[4])}`; }
  segs('sandhi-seg', v => { show(+v); say(D[+v][0]); collect(D[+v][0], true); }); show(0);
})();

/* ════ FIG 7 · character workshop ════ */
(function figBuild() {
  const PIECES = [['女', 'woman'], ['子', 'child'], ['马', 'horse'], ['口', 'mouth'], ['人', 'person'], ['木', 'tree'], ['日', 'sun'], ['月', 'moon'], ['田', 'field'], ['力', 'strength'], ['火', 'fire']];
  const R = {
    '女子': ['好', 'hǎo', 'good', 'A woman with her child: <b>good</b>. One of the first characters everyone learns.'],
    '女马': ['妈', 'mā', 'mum', 'Meaning + sound: the <b>woman</b> part says "female", the <b>horse</b> 马 mǎ says "sounds like ma". Mum!'],
    '口马': ['吗', 'ma', '(question word)', 'Meaning + sound again: a <b>mouth</b> (a spoken word) that sounds like <b>ma</b>. It turns a sentence into a question.'],
    '人木': ['休', 'xiū', 'to rest', 'A <b>person</b> (squeezed into the thin side form 亻) leaning against a <b>tree</b>: to rest.'],
    '日月': ['明', 'míng', 'bright', 'The <b>sun</b> and the <b>moon</b> together: bright. It\'s in 明天 míngtiān, "tomorrow" (the bright day).'],
    '木木': ['林', 'lín', 'woods, grove', 'Two <b>trees</b> make a grove. Add a third tree…'],
    '木木木': ['森', 'sēn', 'forest', 'Three <b>trees</b>: a forest. 森林 sēnlín is the everyday word for forest.'],
    '田力': ['男', 'nán', 'male, man', '<b>Strength</b> in the <b>fields</b>: male. You\'ll see it on toilet doors (and 女 on the other one).'],
    '人人': ['从', 'cóng', 'from; to follow', 'One <b>person</b> following another: to follow, and "from".'],
    '口口口': ['品', 'pǐn', 'goods, product', 'Three <b>mouths</b>, three opinions: goods, quality. 产品 chǎnpǐn means "product", handy in Yiwu.'],
    '木子': ['李', 'lǐ', 'plum; the surname Li', 'A <b>tree</b> over a <b>child</b>: plum. It\'s also Li, one of China\'s most common surnames.'],
    '火火': ['炎', 'yán', 'blazing; inflammation', '<b>Fire</b> on top of <b>fire</b>: blazing hot. Doctors use it for inflammation.'],
  };
  const bench = $('#bench'), out = $('#buildout'); let sel = [], user = false;
  bench.innerHTML = PIECES.map(([z, e]) => `<button type="button" data-z="${z}">${z}<small>${e}</small></button>`).join('');
  const key = arr => [...arr].sort((a, b) => PIECES.findIndex(p => p[0] === a) - PIECES.findIndex(p => p[0] === b)).join('');
  Object.keys(R).forEach(k => { const nk = key([...k]); if (nk !== k) { R[nk] = R[k]; } });
  function render() {
    $$('button', bench).forEach(b => b.classList.toggle('on', sel.includes(b.dataset.z)));
    $$('button', bench).forEach(b => { b.style.boxShadow = ''; });
    if (!sel.length) { out.innerHTML = '<span class="ex">Pick two pieces (or three). Woman + child is a good start.</span>'; $('#build-read').textContent = ''; return; }
    const r = R[key(sel)], parts = sel.map(z => `<span class="eq">${z}</span>`).join('<span class="eq">+</span>');
    if (r) { addVocab(r[0], r[1], r[2]); out.innerHTML = `${parts}<span class="eq">=</span><span class="res">${r[0]}</span><span class="ex"><b>${pyHtml(r[1])}</b> · ${esc(r[2])}<br>${r[3]}</span>`; if (user) { say(r[0]); collect(r[0], true); } $('#build-read').innerHTML = `Found <b>${r[0]}</b>. ${sel.length < 3 ? 'Tap a piece again to remove it, or add a third.' : 'Tap any piece to start over.'}`; }
    else out.innerHTML = `${parts}<span class="eq">=</span><span class="res none">${sel.length < 2 ? '…' : 'not a character we know'}</span><span class="ex">${sel.length < 2 ? 'Add another piece.' : 'Try another combination. Hints: sun + moon, field + strength, mouth + horse, three mouths.'}</span>`;
  }
  bench.addEventListener('click', e => { const b = e.target.closest('button[data-z]'); if (!b) return; user = true; const z = b.dataset.z;
    if (sel.length >= 3) sel = [];
    const idx = sel.indexOf(z); if (idx >= 0 && !(z === '木' || z === '口' || z === '人' || z === '火')) sel.splice(idx, 1); else sel.push(z);
    render(); });
  sel = ['女', '子']; render(); $('#build-read').textContent = 'Woman + child to start. Tap pieces to try your own.';
})();

/* ════ FIG 8 · coverage curve + notice ════ */
(function figCover() {
  const o = mk('covercv', { mh: 260 }), rs = $('#r-cov');
  const PTS = [[0, 0], [10, .17], [100, .40], [300, .63], [590, .80], [960, .90], [1500, .955], [2400, .99], [3000, .995]];
  const cov = n => { for (let i = 1; i < PTS.length; i++) if (n <= PTS[i][0]) { const [a, fa] = PTS[i - 1], [b, fb] = PTS[i]; const t = (n - a) / (b - a); return fa + (fb - fa) * (1 - Math.pow(1 - t, 1.6)); } return .995; };
  // approximate frequency ranks (illustrative) for the characters on the notice
  const RANK = { 的: 1, 不: 4, 上: 16, 大: 17, 和: 19, 时: 25, 要: 26, 下: 42, 后: 48, 家: 58, 好: 82, 人: 7, 子: 37, 也: 31, 老: 170, 关: 150, 先: 190, 车: 330, 门: 330, 东: 200, 西: 300, 知: 120, 合: 170, 作: 49, 队: 350, 请: 600, 止: 620, 照: 650, 吃: 800, 客: 600, 孩: 750, 须: 820, 排: 900, 顾: 1000, 谢: 1100, 吸: 1250, 乘: 1350, 禁: 1300, 烟: 1400, 闭: 1500 };
  const NOTICE = '乘客须知|请大家排队上车，先下后上。车门关闭时，不要上下车。请照顾好老人和孩子。车上禁止吸烟，也不要吃东西。谢谢合作！';
  const EN = 'Notice to passengers: Please queue to board, let people off first. Don\'t get on or off while the doors are closing. Please look after the elderly and children. No smoking on board, and no eating. Thank you for your cooperation!';
  o.draw = () => {
    const { c, W, H, sm } = o, nk = +rs.value; c.clearRect(0, 0, W, H);
    const L = sm ? 40 : 56, R = W - 20, T = 18, B = H - 34, X = n => L + (R - L) * n / 3000, Y = v => B - v * (B - T);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'right';
    [0, .25, .5, .75, 1].forEach(v => { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(R, Y(v)); c.stroke(); c.fillText(Math.round(v * 100) + '%', L - 8, Y(v) + 4); });
    c.textAlign = 'center'; [0, 500, 1000, 1500, 2000, 2500, 3000].forEach(n => { if (sm && n % 1000) return; c.fillText(n.toLocaleString('en-IN'), X(n), B + 18); });
    c.fillStyle = 'rgba(255,107,91,.14)'; c.beginPath(); c.moveTo(X(0), Y(0)); for (let n = 0; n <= nk; n += 10) c.lineTo(X(n), Y(cov(n))); c.lineTo(X(nk), Y(0)); c.fill();
    c.strokeStyle = C.r; c.lineWidth = 3; c.beginPath(); for (let n = 0; n <= 3000; n += 10) { const x = X(n), y = Y(cov(n)); n ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    [[590, .8], [960, .9], [2400, .99]].forEach(([n, v]) => { c.fillStyle = C.y; c.beginPath(); c.arc(X(n), Y(v), 4, 0, 7); c.fill(); });
    c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(nk), Y(0)); c.lineTo(X(nk), Y(cov(nk))); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(X(nk), Y(cov(nk)), 6, 0, 7); c.fill();
    label(c, `${nk.toLocaleString('en-IN')} chars → ${(cov(nk) * 100).toFixed(cov(nk) > .985 ? 1 : 0)}% of text`, clamp(X(nk), L + 90, R - 90), Y(cov(nk)) - 14, C.y, 'center');
    $('#o-cov').textContent = nk.toLocaleString('en-IN');
    const [h, body] = NOTICE.split('|'); let unk = 0, tot = 0;
    const fmt = s => [...s].map(ch => { const r = RANK[ch]; if (!r) return ch; tot++; if (r > nk) { unk++; return '<span class="unk" title="not yet known"></span>'; } return ch; }).join('');
    $('#notice').innerHTML = `<h5>${fmt(h)}</h5><p>${fmt(body)}</p><p class="en">${esc(EN)}</p>`;
    $('#cover-read').innerHTML = `Knowing the top <b>${nk.toLocaleString('en-IN')}</b> characters covers about <b>${Math.round(cov(nk) * 100)}%</b> of everyday text. On this notice, <b>${unk}</b> of ${tot} characters are still boxes${unk === 0 ? ': you can read every word of it.' : nk < 600 ? '. Enough to guess the topic, not enough to follow it.' : '. Enough to follow it and guess the rest from context.'} (Character ranks on the notice are approximate.)`;
  };
  rs.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 9 · pinyin keyboard ════ */
(function figIme() {
  const DICT = { ni: ['你', '泥', '尼', '拟'], hao: ['好', '号', '毫'], nihao: ['你好'], xie: ['写', '些', '谢', '鞋'], xiexie: ['谢谢'], wo: ['我', '握', '窝'], shi: ['是', '事', '十', '时', '市'], woshi: ['我是', '卧室'], yin: ['因', '音', '银', '印'], du: ['都', '度', '读', '肚'], yindu: ['印度'], ren: ['人', '认', '任'], yinduren: ['印度人'], duo: ['多', '朵', '躲'], shao: ['少', '烧', '勺'], duoshao: ['多少'], qian: ['前', '钱', '千', '签'], duoshaoqian: ['多少钱'], xiang: ['想', '向', '香', '像'], qu: ['去', '区', '取'], bei: ['被', '北', '背', '杯'], jing: ['经', '京', '精', '静'], beijing: ['北京', '背景'], woxiang: ['我想'], quben: [], };
  const TG = [['你好', 'nihao', 'hello'], ['谢谢', 'xiexie', 'thank you'], ['多少钱', 'duoshaoqian', 'how much is it?'], ['我是印度人', 'woshiyinduren', "I'm Indian"], ['我想去北京', 'woxiangqubeijing', 'I want to go to Beijing']];
  const box = $('#ime'); let ti = 0, typed = '', buf = '';
  box.innerHTML = `<p class="ime-target" id="ime-t"></p><div class="ime-box" id="ime-box"></div><div class="ime-cands" id="ime-c"></div><div class="ime-row"><input type="text" id="ime-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type pinyin here, e.g. nihao" aria-label="Type pinyin"><button type="button" class="btn sm ghost" id="ime-clr">Clear</button><button type="button" class="btn sm" id="ime-next">Next</button></div>`;
  const inp = $('#ime-in');
  const cands = () => { let best = ''; for (const k in DICT) if (DICT[k].length && buf.startsWith(k) && k.length > best.length) best = k; return best ? [best, DICT[best]] : null; };
  function render() {
    const t = TG[ti]; $('#ime-t').innerHTML = `Type: <b class="hz">${t[0]}</b> · ${esc(t[2])} <span style="opacity:.7">(hint: ${t[1]})</span>`;
    $('#ime-box').innerHTML = `${esc(typed)}<span class="ime-comp">${esc(buf)}</span><span class="cur"></span>`;
    const cd = cands(); $('#ime-c').innerHTML = cd ? cd[1].map((z, i) => `<button type="button" data-z="${z}" data-k="${cd[0]}"><small>${i + 1}</small>${z}</button>`).join('') : buf ? '<span style="opacity:.7;font:400 14px var(--ui)">keep typing…</span>' : '';
    const ok = typed === t[0];
    $('#ime-read').innerHTML = ok ? `<span class="g">Done:</span> <b class="hz">${t[0]}</b>. That's how about a billion people write Chinese every day: sound first, then pick the character.` : typed && !t[0].startsWith(typed) ? `<span class="r">Oops:</span> <b class="hz">${esc(typed)}</b> isn't what we wanted. Same sound, different character. Press Clear and try again.` : 'Type the pinyin, then tap the right character (or press 1–4). Longer words usually come up first; short syllables have many look-alikes.';
    if (ok) { collect(t[0], true); }
  }
  function pick(z, k) { typed += z; buf = buf.slice(k.length); inp.value = buf; render(); if (typed === TG[ti][0]) say(typed); inp.focus({ preventScroll: true }); }
  inp.addEventListener('input', () => { buf = inp.value.toLowerCase().replace(/[^a-z]/g, ''); render(); });
  inp.addEventListener('keydown', e => { const cd = cands(); if (!cd) return; if (/^[1-4]$/.test(e.key) && cd[1][+e.key - 1]) { e.preventDefault(); pick(cd[1][+e.key - 1], cd[0]); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(cd[1][0], cd[0]); } });
  $('#ime-c').addEventListener('click', e => { const b = e.target.closest('button[data-z]'); if (b) pick(b.dataset.z, b.dataset.k); });
  $('#ime-clr').onclick = () => { typed = ''; buf = ''; inp.value = ''; render(); };
  $('#ime-next').onclick = () => { ti = (ti + 1) % TG.length; typed = ''; buf = ''; inp.value = ''; render(); };
  TG.forEach(t => addVocab(t[0], { 你好: 'nǐ hǎo', 谢谢: 'xièxie', 多少钱: 'duōshao qián', 我是印度人: 'wǒ shì Yìndù rén', 我想去北京: 'wǒ xiǎng qù Běijīng' }[t[0]], t[2]));
  render();
})();

window.__zh = { $, $$, RM, esc, clamp, lerp, ease, seeded, shuffle, C, TC, F, fnt, mk, loop, once, tween, label, segs, say, toast, collect, addVocab, VOCAB, got: () => got, hbRender, hbSave, pyHtml, toneOf, contour, hasVoice, HBKEY };
})();
