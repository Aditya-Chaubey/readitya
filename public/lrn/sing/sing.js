/* lrn · No.45 · Find Your Voice
 * sing.js: helpers, chrome, the audio engine (voice synth, tanpura drone, mic pitch tracker),
 * the hero, figs 1–8. singfigs.js holds figs 9–17 and the quiz (helpers via window.__sing).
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
const C = { bg: '#33122c', grid: 'rgba(255,255,255,.07)', grid2: 'rgba(255,255,255,.18)', ax: '#c9aebd', ink: '#fbf1ec', mute: '#8f7084', mint: '#3fe0b5', gold: '#ffc94a', coral: '#ff6f61', lilac: '#b69cff', sky: '#6ec3ff', line: '#55264b', night: '#240a1e' };
const F = { ui: '"DM Sans", system-ui, sans-serif', mono: '"Sono", ui-monospace, monospace', disp: '"Bagel Fat One", "DM Sans", sans-serif', hand: '"Gloria Hallelujah", cursive' };
const fnt = (w, s, f = F.ui) => `${w} ${s}px ${f}`;

/* ════ music maths ════ */
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const SARGAM = ['Sa', 're', 'Re', 'ga', 'Ga', 'Ma', 'Ma♯', 'Pa', 'dha', 'Dha', 'ni', 'Ni'];
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
const f2m = f => 69 + 12 * Math.log2(f / 440);
const noteName = m => { const r = Math.round(m); return NAMES[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1); };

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
function label(c, txt, x, y, col, align = 'left', bg = 'rgba(36,10,30,.92)', size = 12) { c.font = fnt(600, size); const w = c.measureText(txt).width; const lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(lx - 6, y - size - 2, w + 12, size + 9, 7) : c.rect(lx - 6, y - size - 2, w + 12, size + 9); c.fill(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(txt, lx, y + 1); }
function segs(id, fn) { const el = $('#' + id); const bs = $$('button', el); bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v); })); return () => $('button.on', el)?.dataset.v; }
let toastT; function toast(msg, ms = 3600) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }

/* ════ audio engine ════ */
let AC = null, master = null;
function ac() {
  if (!AC) { const K = window.AudioContext || window.webkitAudioContext; if (!K) { toast('This browser can’t play sound, so the audio parts are silent.'); return null; } AC = new K(); master = AC.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 4; const g = AC.createGain(); g.gain.value = .9; master.connect(g); g.connect(AC.destination); }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
// simple tone (for the ear test, guide notes)
function tone(freq, dur = .5, when = 0, vol = .22, type = 'triangle') {
  const a = ac(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol, t + dur - .06); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
}
// a sung voice: sawtooth buzz through vowel formant filters
const VOW = { a: [[730, 1, 90], [1090, .5, 110], [2440, .25, 160]], e: [[530, 1, 80], [1840, .45, 120], [2480, .3, 160]], i: [[270, 1, 60], [2290, .35, 140], [3010, .3, 180]], o: [[570, 1, 80], [840, .55, 100], [2410, .12, 160]], u: [[300, 1, 60], [870, .3, 100], [2240, .08, 160]], aw: [[640, 1, 90], [950, .55, 110], [2450, .2, 160]], ih: [[390, 1, 70], [1990, .4, 130], [2550, .3, 170]], ae: [[660, 1, 90], [1720, .45, 120], [2410, .3, 160]], uh: [[520, 1, 80], [1190, .45, 110], [2390, .2, 160]], oh: [[500, 1, 80], [780, .5, 100], [2400, .12, 160]] };
function voice({ freq = 220, freqs = null, dur = 1.5, vowel = 'a', vib = 0, vibRate = 5.8, vol = .5, raw = false, when = 0 } = {}) {
  const a = ac(); if (!a) return null; const t = a.currentTime + when + .02;
  const o = a.createOscillator(); o.type = 'sawtooth';
  if (freqs) { o.frequency.setValueAtTime(freqs[0][1], t); freqs.forEach(([tt, f]) => o.frequency.linearRampToValueAtTime(f, t + tt)); }
  else o.frequency.setValueAtTime(freq, t);
  if (vib > 0) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vibRate; lg.gain.value = (freqs ? freqs[0][1] : freq) * (Math.pow(2, vib / 1200) - 1); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
  const env = a.createGain(); env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(vol, t + .08); env.gain.setValueAtTime(vol, t + dur - .15); env.gain.linearRampToValueAtTime(0, t + dur);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = raw ? 6000 : 4200;
  if (raw) { const g = a.createGain(); g.gain.value = .18; o.connect(lp); lp.connect(g); g.connect(env); }
  else VOW[vowel].forEach(([f, gain, bw]) => { const b = a.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = f / bw; const g = a.createGain(); g.gain.value = gain * 2.2; o.connect(b); b.connect(g); g.connect(lp); });
  if (!raw) lp.connect(env);
  env.connect(master); o.start(t); o.stop(t + dur + .05);
  return { stop: () => { try { env.gain.cancelScheduledValues(a.currentTime); env.gain.setTargetAtTime(0, a.currentTime, .03); o.stop(a.currentTime + .15); } catch (e) {} } };
}
// a plucked tanpura string
function pluck(freq, when, vol = .16) {
  const a = AC, t = a.currentTime + when, g = a.createGain(), lp = a.createBiquadFilter(), bp = a.createBiquadFilter(), bg = a.createGain();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + 3);
  bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(900, t + 2.6); bg.gain.value = .5;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(vol * .35, t + 1.2); g.gain.exponentialRampToValueAtTime(.0008, t + 4.2);
  [[1, 1], [2.003, .35], [3.01, .12]].forEach(([k, amp]) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'sawtooth'; o.frequency.value = freq * k; og.gain.value = amp; o.connect(og); og.connect(lp); og.connect(bp); o.start(t); o.stop(t + 4.4); });
  bp.connect(bg); bg.connect(g); lp.connect(g); g.connect(master);
}

/* ════ Sa (shared by the drone, warm-up, tuner and range finder) ════ */
const SAKEY = 'lrn-sing-sa';
let saMidi = 48; try { const v = +localStorage.getItem(SAKEY); if (v >= 40 && v <= 66) saMidi = v; } catch (e) {}
const saListeners = [];
function setSa(m, why) { saMidi = clamp(Math.round(m), 40, 66); try { localStorage.setItem(SAKEY, saMidi); } catch (e) {} $('#dr-sa').textContent = noteName(saMidi); $('#dr-hint').textContent = why || 'your Sa'; saListeners.forEach(f => f(saMidi)); }
const onSa = f => saListeners.push(f);

/* ════ the drone (signature) ════ */
const drone = $('#drone'), drPlay = $('#dr-play'); let drOn = false, drT = null, drNext = 0, drStep = 0;
function drTick() { if (!drOn) return; const a = AC; while (drNext < a.currentTime + .6) { const sa = m2f(saMidi), seq = [sa * .75, sa, sa, sa / 2]; pluck(seq[drStep % 4], drNext - a.currentTime, drStep % 4 === 3 ? .2 : .15); drNext += drStep % 4 === 3 ? 1.6 : 1.05; drStep++; } drT = setTimeout(drTick, 200); }
function droneSet(on) { if (on && !ac()) return; drOn = on; drPlay.setAttribute('aria-pressed', String(on)); drone.classList.toggle('on', on); if (on) { drNext = AC.currentTime + .05; drStep = 0; drTick(); $('#dr-tip').textContent = 'Hum Sa with me. Then Pa, then Sa again.'; } else { clearTimeout(drT); $('#dr-tip').textContent = 'Tap the tanpura and hum along.'; } }
drPlay.addEventListener('click', () => droneSet(!drOn));
$('#dr-up').addEventListener('click', () => setSa(saMidi + 1, 'your Sa'));
$('#dr-dn').addEventListener('click', () => setSa(saMidi - 1, 'your Sa'));
setSa(saMidi, (() => { try { return localStorage.getItem(SAKEY) ? 'your Sa' : 'default Sa'; } catch (e) { return 'default Sa'; } })());

/* ════ microphone pitch tracker (autocorrelation, like Auto-Tune's ancestor) ════ */
let mic = null;
async function micStart() {
  const a = ac(); if (!a) return null; if (mic) return mic;
  if (!navigator.mediaDevices?.getUserMedia) { toast('This browser can’t use the microphone here. Try the demo instead.'); return null; }
  try { const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); const src = a.createMediaStreamSource(stream), an = a.createAnalyser(); an.fftSize = 2048; src.connect(an); mic = { stream, an, buf: new Float32Array(2048) }; return mic; }
  catch (e) { toast('Microphone permission was declined, so we’ll use the demo instead.'); return null; }
}
function micStop() { if (mic) { mic.stream.getTracks().forEach(t => t.stop()); mic = null; } }
function detect(buf, sr) {
  let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / buf.length); if (rms < .012) return { f: -1, rms };
  const N = 1024, minL = Math.floor(sr / 1100), maxL = Math.floor(sr / 65); let best = -1, bestC = 0; const c = new Float32Array(maxL + 2);
  for (let l = minL; l <= maxL + 1; l++) { let s = 0, n1 = 0, n2 = 0; for (let i = 0; i < N; i++) { s += buf[i] * buf[i + l]; n1 += buf[i] * buf[i]; n2 += buf[i + l] * buf[i + l]; } c[l] = s / Math.sqrt(n1 * n2 + 1e-9); }
  for (let l = minL + 1; l <= maxL; l++) if (c[l] > .88 && c[l] >= c[l - 1] && c[l] >= c[l + 1]) { best = l; bestC = c[l]; break; }
  if (best < 0) { for (let l = minL + 1; l <= maxL; l++) if (c[l] > bestC && c[l] >= c[l - 1] && c[l] >= c[l + 1]) { bestC = c[l]; best = l; } if (bestC < .6) return { f: -1, rms }; }
  const y1 = c[best - 1], y2 = c[best], y3 = c[best + 1], d = (y1 - y3) / (2 * (y1 - 2 * y2 + y3) || 1);
  return { f: sr / (best + (isFinite(d) ? d : 0)), rms, clar: bestC };
}

/* ════ chrome ════ */
const mast = $('#mast'), hero = $('#hero'), prog = $('#progress');
const tocItems = $$('section[data-ch], .part'), toc = $('#toc'), tocBtn = $('#toc-btn'); let n = 0;
toc.innerHTML = tocItems.map(s => s.classList.contains('part') ? `<a href="#${s.id}" class="tpart">${esc($('span', s).textContent)} · ${esc($('h2', s).textContent)}</a>` : `<a href="#${s.id}"><small>${s.id === 'ch-open' ? '00' : s.id === 'ch-end' ? '—' : String(++n).padStart(2, '0')}</small>${esc(s.dataset.ch)}</a>`).join('');
const tocLinks = $$('a', toc); const closeToc = () => { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); };
tocBtn.addEventListener('click', () => { const o = toc.hidden; toc.hidden = !o; tocBtn.setAttribute('aria-expanded', String(o)); });
tocLinks.forEach(a => a.addEventListener('click', closeToc));
document.addEventListener('click', e => { if (!toc.hidden && !toc.contains(e.target) && !tocBtn.contains(e.target)) closeToc(); });
const TIPS = { 'ch-deaf': 'Hum any note. Is it the same as mine?', 'ch-folds': 'Feel your throat buzz on Sa.', 'ch-filter': 'Sing “ee” then “aa” on Sa. Same note!', 'ch-breath': 'Hold Sa for one long, steady breath.', 'ch-warm': 'Lip-trill up from Sa to Pa and back.', 'ch-tune': 'Hold Sa. Does it scrape or fit?', 'ch-range': 'Find Sa low in your voice, then Pa.', 'ch-reg': 'Siren from low Sa to high Sa on “oo”.', 'ch-vib': 'Hold Sa. Let it float, don’t shake it.', 'ch-words': 'Sing “pyaar” on Sa: long aa, quick r.', 'ch-hear': 'Record yourself on Sa. Listen once.', 'ch-mic': 'Hand-width from the mic. Sing Sa.', 'ch-nerves': 'In for 4, out for 6. Then hum Sa.', 'ch-health': 'Gentle hum on Sa. Nothing should hurt.', 'ch-plan': 'Ten minutes a day, with me.', 'ch-end': 'Now go and sing something.' };
let lastTip = '';
const DIM = '.fig, .tbl-wrap, .quiz-wrap, .split, .photo.wide, .terms, .callout, .plan';
function droneScroll() {
  const show = scrollY > hero.offsetHeight * .7; drone.hidden = !show;
  let cur = null; $$('section[data-ch]').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .5) cur = s.id; });
  if (cur && cur !== lastTip && TIPS[cur] && drOn) { lastTip = cur; $('#dr-tip').textContent = TIPS[cur]; }
  if (cur && cur !== lastTip && TIPS[cur] && !drOn) { lastTip = cur; $('#dr-tip').textContent = TIPS[cur]; }
  const r = drone.getBoundingClientRect(); let over = false;
  if (show && innerWidth > 760) $$(DIM).forEach(el => { const b = el.getBoundingClientRect(); if (b.bottom > r.top && b.top < r.bottom && b.right > r.left && b.left < r.right) over = true; });
  drone.classList.toggle('dim', over && !drOn);
}
let lastY = 0;
function onScroll() { const y = scrollY, h = document.documentElement.scrollHeight - innerHeight, hh = hero.offsetHeight; prog.style.width = (h > 0 ? y / h * 100 : 0) + '%'; mast.classList.toggle('solid', y > hh - 80); if (y > hh && y > lastY + 4) mast.classList.add('hide'); if (y < lastY - 4) mast.classList.remove('hide'); lastY = y; const mid = innerHeight * .45; let ci = -1; tocItems.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) ci = i; }); tocLinks.forEach((a, i) => a.classList.toggle('cur', i === ci)); droneScroll(); }
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$$('.prose > p, .prose > h3, .photo, .pcard, .fig, .terms > div, .callout, .tbl-wrap, .prose > ul, .prose > ol').forEach(el => el.classList.add('rv'));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .04 });
$$('.rv').forEach(el => io.observe(el));
const lb = $('#lightbox');
$$('.zoomable img').forEach(img => img.addEventListener('click', () => { $('img', lb).src = img.src; const cap = img.closest('figure').querySelector('figcaption'); $('p', lb).textContent = cap ? cap.textContent.replace('Tap to enlarge', '').trim() : ''; lb.hidden = false; }));
lb.addEventListener('click', () => lb.hidden = true);
addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closeToc(); } });

/* ════ hero: a sung line on a staff, with its harmonics ════ */
(function heroRibbon() {
  const cv = $('#herocanvas'), c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, mx = -1, my = -1, t0 = 0;
  const r = seeded(45), PH = [0, 2, 4, 5, 7, 5, 4, 2, 0, 4, 7, 9, 7, 4, 2, 0, -3, 0];
  const pts = []; let cur = 0, ph = 0, phT = 0, held = 0;
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -1; });
  const top = () => H * (W < 760 ? .08 : .12), bot = () => H * (W < 760 ? .23 : .46);
  const Y = s => lerp(bot(), top(), (s + 5) / 19);
  function frame(t, dt) {
    if (!W) return; c.clearRect(0, 0, W, H);
    // staff lines
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { const y = lerp(top(), bot(), .15 + i * .175); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // target pitch: phrase, or pointer
    phT += dt; const step = .55; if (phT > step) { phT = 0; ph = (ph + 1) % PH.length; }
    let target = PH[ph]; if (my >= 0 && my < bot() + 40) target = clamp(lerp(-5, 14, (bot() - my) / (bot() - top())), -5, 14);
    cur += (target - cur) * Math.min(1, dt * 9);
    const vib = Math.sin(t * 2 * Math.PI * 5.6) * .35 * clamp((phT - .2) * 3, 0, 1);
    pts.push({ s: cur + vib, a: 1 }); const max = Math.ceil(W / 3); while (pts.length > max) pts.shift();
    const x0 = W * .78 - pts.length * 3;
    // harmonics (the overtones you can't hear separately)
    [[12, C.lilac, .18], [19, C.sky, .14], [24, C.mint, .12]].forEach(([k, col, al]) => { c.strokeStyle = col; c.globalAlpha = al; c.lineWidth = 2; c.beginPath(); pts.forEach((p, i) => { const x = x0 + i * 3, y = Y(p.s) - (Y(-5) - Y(-5 + k)) * .22; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); });
    c.globalAlpha = 1;
    // the main sung line, glowing
    const g = c.createLinearGradient(x0, 0, W * .78, 0); g.addColorStop(0, 'rgba(255,111,97,0)'); g.addColorStop(.35, C.coral); g.addColorStop(1, C.gold);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(255,201,74,.12)'; c.lineWidth = 18; c.beginPath(); pts.forEach((p, i) => { const x = x0 + i * 3, y = Y(p.s); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    c.strokeStyle = g; c.lineWidth = 5; c.stroke();
    const last = pts[pts.length - 1]; if (last) { const hx = W * .78, hy = Y(last.s); c.fillStyle = C.gold; c.beginPath(); c.arc(hx, hy, 9, 0, 7); c.fill(); c.fillStyle = 'rgba(255,201,74,.25)'; c.beginPath(); c.arc(hx, hy, 18 + Math.sin(t * 6) * 3, 0, 7); c.fill();
      const sm = Math.round(last.s); const nm = SARGAM[((sm % 12) + 12) % 12]; c.font = fnt(400, 20, F.hand); c.fillStyle = C.mint; c.textAlign = 'left'; c.fillText(nm, hx + 24, hy + 6); }
    c.font = fnt(400, 15, F.hand); c.fillStyle = 'rgba(182,156,255,.6)'; c.textAlign = 'right'; if (W > 760) c.fillText('overtones ↗', W * .78 - 30, Y(cur) - (Y(-5) - Y(19)) * .22 - 14);
  }
  for (let i = 0; i < Math.ceil(W / 3); i++) frame(i / 60, 1 / 60);
  if (!RM) loop(hero, frame);
})();

/* ════ FIG 1 · how good is your ear? ════ */
(function figEar() {
  const box = $('#ear'); let gap, trial, hist, base, up, answered, started = false;
  const TR = 14;
  function reset() { gap = 200; trial = 0; hist = []; answered = true; started = false; draw('start'); }
  function draw(mode) {
    if (mode === 'start') { box.innerHTML = `<p class="ear-meta">${TR} pairs · about two minutes</p><div class="ear-big">200<small>cents apart to begin (two semitones)</small></div><button type="button" class="btn" data-a="go">▶ Start the test</button>`; $('#ear-read').innerHTML = 'Press start. Turn your volume up a little.'; return; }
    if (mode === 'end') { const res = Math.round(hist.slice(-6).reduce((s, v) => s + v, 0) / 6); box.innerHTML = `<p class="ear-meta">Finished</p><div class="ear-big">${res} cents<small>your approximate threshold</small></div><div class="ear-bar"><span style="width:${clamp(100 - res / 2, 4, 100)}%"></span></div><button type="button" class="btn ghost" data-a="again">Try again</button>`;
      $('#ear-read').innerHTML = res <= 25 ? `<b>${res} cents</b>: a quarter of a semitone or better. <span class="g">That's a good ear</span>, fine enough for singing in tune.` : res <= 70 ? `<b>${res} cents</b>: well under a semitone. Typical for people without musical training, and plenty to work with. Ears sharpen fast with practice.` : `<b>${res} cents</b>. Try once more with headphones in a quiet room; tiredness and noise matter a lot. Even if it stays high, pitch hearing improves with training.`; return; }
    box.innerHTML = `<p class="ear-meta">Pair ${trial + 1} of ${TR}</p><div class="ear-big">${Math.round(gap)}<small>cents apart</small></div><div class="ear-opts"><button type="button" data-a="hi">Second is higher ↑</button><button type="button" data-a="lo">Second is lower ↓</button></div><button type="button" class="btn ghost sm" data-a="rep">↻ Hear again</button>`;
  }
  function pair() { base = 200 + Math.random() * 180; up = Math.random() < .5; answered = false; const f2 = base * Math.pow(2, (up ? gap : -gap) / 1200); tone(base, .55, .05); tone(f2, .55, .85); }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'go') { if (!ac()) return; started = true; draw(); pair(); $('#ear-read').textContent = 'Listen to both notes, then choose.'; return; }
    if (a === 'again') { reset(); return; }
    if (a === 'rep') { const f2 = base * Math.pow(2, (up ? gap : -gap) / 1200); tone(base, .55, .05); tone(f2, .55, .85); return; }
    if (answered) return; answered = true;
    const ok = (a === 'hi') === up; b.classList.add(ok ? 'right' : 'wrong'); hist.push(gap);
    $('#ear-read').innerHTML = ok ? '<span class="g">Right.</span> Smaller gap next.' : '<span class="r">Not that one.</span> The gap gets a bit bigger.';
    gap = ok ? Math.max(3, gap * .68) : Math.min(400, gap * 1.6); trial++;
    setTimeout(() => { if (trial >= TR) draw('end'); else { draw(); pair(); } }, 700);
  });
  reset();
})();

/* ════ FIG 2 · vocal folds in slow motion ════ */
(function figFolds() {
  const o = mk('foldcv', { mh: 460 }), rs = $('#r-hz'); let ph = 0;
  const hz = () => 80 * Math.pow(1000 / 80, rs.value / 100);
  o.draw = (t = 0) => {
    const { c, W, H, sm } = o, f = hz(), k = rs.value / 100; c.clearRect(0, 0, W, H);
    // left: glottis from above
    const lw = sm ? W : W * .42, cx = lw / 2, cy = sm ? H * .26 : H * .5, L = (sm ? H * .32 : H * .62) * (.75 + .3 * k), th = 26 * (1.15 - .6 * k);
    const open = (Math.sin(ph) + 1) / 2, gapw = 2 + open * (10 + 8 * (1 - k));
    c.save(); c.translate(cx, cy);
    c.fillStyle = '#4a1d3f'; c.beginPath(); c.ellipse(0, 0, th * 2.6 + 30, L * .62, 0, 0, 7); c.fill();
    c.fillStyle = '#1a0711'; c.beginPath(); c.moveTo(0, -L / 2); c.quadraticCurveTo(gapw, 0, 0, L / 2); c.quadraticCurveTo(-gapw, 0, 0, -L / 2); c.fill();
    [-1, 1].forEach(s => { const gr = c.createLinearGradient(s * gapw / 2, 0, s * (gapw / 2 + th), 0); gr.addColorStop(0, '#fff2f4'); gr.addColorStop(1, '#f2a7b8'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, -L / 2); c.quadraticCurveTo(s * gapw, 0, 0, L / 2); c.quadraticCurveTo(s * (gapw + th * 2), 0, 0, -L / 2); c.fill(); });
    c.restore();
    c.font = fnt(600, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('front (Adam’s apple)', cx, cy - L * .62 - 8); c.fillText('back', cx, cy + L * .62 + 18);
    const slow = Math.round(f / (1.2 + 2 * k)); label(c, `slowed down ${slow.toLocaleString('en-IN')}×`, cx, sm ? H * .26 + L * .62 + 44 : H - 16, C.mint, 'center');
    // right: airflow puffs over 20 ms
    const rx = sm ? 20 : W * .48, rw = sm ? W - 40 : W * .48, ry = sm ? H * .78 : H * .58, rh = sm ? H * .14 : H * .32;
    c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + rw, ry); c.stroke();
    const cyc = f * .02; c.strokeStyle = C.gold; c.lineWidth = 2.5; c.beginPath();
    for (let i = 0; i <= 600; i++) { const x = i / 600, p = (x * cyc + ph / (2 * Math.PI)) % 1, v = p < .6 ? Math.sin(p / .6 * Math.PI) ** 2 * (p < .45 ? 1 : 1 - (p - .45) / .3) : 0; const px = rx + x * rw, py = ry - Math.max(0, v) * rh; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
    c.font = fnt(600, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(sm ? 'airflow · 20 ms' : 'airflow through the folds · 20 milliseconds', rx, ry + 20);
    c.textAlign = 'right'; c.fillStyle = C.gold; c.font = fnt(700, 14); c.fillText(`${cyc < 1 ? cyc.toFixed(1) : Math.round(cyc)} puffs`, rx + rw, ry - rh - 10);
    $('#o-hz').textContent = `${Math.round(f)} Hz · ${noteName(f2m(f))}`;
    const who = f < 105 ? 'a deep male voice' : f < 150 ? 'a typical man speaking' : f < 175 ? 'a high male speaking voice' : f < 240 ? 'a typical woman speaking' : f < 450 ? 'an everyday singing note' : f < 700 ? 'a high, ringing note' : 'a soprano’s top notes';
    $('#folds-read').innerHTML = `At <b>${Math.round(f)} Hz</b> (${noteName(f2m(f))}, around ${who}), your folds slap together <b>${Math.round(f).toLocaleString('en-IN')} times a second</b>: about <b>${(Math.round(f * 180 / 1000) * 1000).toLocaleString('en-IN')}</b> times in a three-minute song.`;
  };
  rs.addEventListener('input', () => o.draw());
  loop(o.cv, (t, dt) => { ph += dt * 2 * Math.PI * (1.2 + 2 * rs.value / 100); o.draw(t); });
  o.draw();
})();

/* ════ FIG 3 · build a vowel ════ */
const resp = (v, f) => { if (v === 'buzz') return 1; let s = 0; VOW[v].forEach(([F0, g, bw]) => { s += g / Math.sqrt(1 + ((f - F0) / (bw * .8)) ** 2); }); return s; };
(function figVowel() {
  const o = mk('vowcv', { mh: 300 }); let v = 'buzz';
  const READ = { buzz: 'The <b>raw buzz</b>: every harmonic present, each a little quieter than the last. Harsh and nasal, like a duck call. Nobody hears this, because it always passes through your throat and mouth first.', a: '<b>"aa"</b>: jaw low, tongue flat. The first two formants sit close together around 700–1,100 Hz, so the sound is open and bright.', e: '<b>"eh"</b>: tongue a bit higher and forward. The second formant moves up towards 1,800 Hz.', i: '<b>"ee"</b>: tongue high and forward. The first formant drops very low and the second shoots above 2,000 Hz: two hills far apart.', o: '<b>"oh"</b>: lips rounded. Both formants drop, so the vowel sounds darker.', u: '<b>"oo"</b>: lips tight and round, tongue back. The lowest, darkest vowel: almost everything above 1,000 Hz is filtered away.' };
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 34 : 48, R = W - 14, T = 18, B = H - 32, fmax = 4000, X = f => L + (R - L) * f / fmax;
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center';
    for (let f = 0; f <= 4000; f += sm ? 1000 : 500) { c.strokeStyle = C.grid; c.beginPath(); c.moveTo(X(f), T); c.lineTo(X(f), B); c.stroke(); c.fillText(f ? (f >= 1000 ? f / 1000 + 'k' : f) + ' Hz' : '0', X(f) - (f === fmax ? 16 : 0), B + 18); }
    if (v !== 'buzz') { let mx = 0; for (let f = 50; f < fmax; f += 20) mx = Math.max(mx, resp(v, f)); c.fillStyle = 'rgba(63,224,181,.16)'; c.strokeStyle = C.mint; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), B); for (let f = 0; f <= fmax; f += 10) c.lineTo(X(f), B - resp(v, f) / mx * (B - T) * .95); c.lineTo(X(fmax), B); c.closePath(); c.fill(); c.stroke();
      VOW[v].forEach(([f], i) => label(c, `F${i + 1} ${f.toLocaleString('en-IN')}`, X(f), T + 14 + (i % 2) * 18, C.mint, X(f) > W - 70 ? 'right' : 'center')); }
    const f0 = m2f(saMidi), hs = []; for (let h = 1; h * f0 < fmax; h++) hs.push(h);
    let amax = 0; const amp = h => (1 / h) * (v === 'buzz' ? 1 : resp(v, h * f0)); hs.forEach(h => amax = Math.max(amax, amp(h)));
    const bw = Math.max(2, (R - L) * f0 / fmax * .35);
    hs.forEach(h => { const a = amp(h) / amax; c.fillStyle = h === 1 ? C.gold : C.coral; c.fillRect(X(h * f0) - bw / 2, B - a * (B - T) * .9, bw, a * (B - T) * .9); });
    label(c, `pitch ${Math.round(f0)} Hz (your Sa) · harmonics every ${Math.round(f0)} Hz`, R, B - (B - T) * .93 + (v === 'buzz' ? 0 : 50), C.gold, 'right');
    $('#vow-read').innerHTML = READ[v];
  };
  segs('vow-seg', x => { v = x; o.draw(); play(); });
  function play() { voice({ freq: m2f(saMidi), dur: 1.5, vowel: v === 'buzz' ? 'a' : v, raw: v === 'buzz', vol: .45 }); }
  $('#vow-play').addEventListener('click', play); onSa(() => o.draw()); o.draw();
})();

/* ════ FIG 4 · the singer's formant ════ */
(function figFormant() {
  const o = mk('formcv', { mh: 300 }); let tr = 0, anim = 0;
  const orch = f => 74 - 9 * Math.abs(Math.log2(f / 480)) ** 1.2 - (f > 480 ? 3 * Math.log2(f / 480) : 0);
  const voiceDb = (f, k) => orch(f) - 8 + k * 24 * Math.exp(-(((Math.log2(f / 2850)) / .24) ** 2));
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 34 : 50, R = W - 16, T = 18, B = H - 34, lf0 = Math.log2(100), lf1 = Math.log2(6000), X = f => L + (R - L) * (Math.log2(f) - lf0) / (lf1 - lf0), Y = d => B - clamp((d - 10) / 70, 0, 1) * (B - T);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center';
    [100, 250, 500, 1000, 2000, 3000, 5000].forEach(f => { if (sm && (f === 250 || f === 3000)) return; c.strokeStyle = C.grid; c.beginPath(); c.moveTo(X(f), T); c.lineTo(X(f), B); c.stroke(); c.fillText(f >= 1000 ? f / 1000 + 'k' : f, X(f), B + 18); });
    c.textAlign = 'left'; c.fillText('Hz', R - 14, B + 18);
    c.fillStyle = 'rgba(201,174,189,.22)'; c.beginPath(); c.moveTo(X(100), B); for (let lf = lf0; lf <= lf1; lf += .02) c.lineTo(X(2 ** lf), Y(orch(2 ** lf))); c.lineTo(X(6000), B); c.fill();
    label(c, 'orchestra', X(480), Y(orch(480)) - 10, C.ax, 'center');
    const k = anim;
    // where voice beats orchestra
    c.fillStyle = 'rgba(63,224,181,.25)'; for (let lf = lf0; lf <= lf1; lf += .01) { const f = 2 ** lf, d = voiceDb(f, k), od = orch(f); if (d > od) c.fillRect(X(f), Y(d), Math.max(1, X(2 ** (lf + .01)) - X(f)), Y(od) - Y(d)); }
    c.strokeStyle = k > .5 ? C.mint : C.coral; c.lineWidth = 3; c.beginPath(); for (let lf = lf0; lf <= lf1; lf += .02) { const f = 2 ** lf, x = X(f), y = Y(voiceDb(f, k)); lf === lf0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    if (k > .5) label(c, 'singer’s formant', X(2850), Y(voiceDb(2850, k)) - 12, C.mint, 'center');
    $('#form-read').innerHTML = tr ? 'The <b>trained voice</b> pushes extra energy into a band around <b>2,500–3,000 Hz</b>, exactly where the orchestra is quietest. The green area is where the voice wins: that ring is what reaches the back row.' : 'The <b>untrained voice</b> has the same overall shape as the orchestra, loudest in the low hundreds of hertz. Against eighty instruments it would vanish: there is almost nowhere it is louder.';
  };
  segs('form-seg', v => { tr = +v; const a0 = anim; tween(700, t => { anim = lerp(a0, tr, ease(t)); o.draw(); }); });
  o.draw();
})();

/* ════ FIG 5 · the hiss test ════ */
(function figHiss() {
  const KEY = 'lrn-sing-hiss', box = $('#hiss'); let best = 0; try { best = +localStorage.getItem(KEY) || 0; } catch (e) {}
  box.innerHTML = `<button type="button" class="hiss-btn" id="hiss-btn">Hold while you hiss</button><div><div class="hiss-t" id="hiss-t">0.0<small> s</small></div><p class="hiss-p" id="hiss-p">First: breathe in low, through your nose or mouth, for four slow counts. Then press and hold, and hiss.</p><div class="hiss-lungs"><span id="hiss-l"></span></div><p class="hiss-best" id="hiss-best"></p></div>`;
  const btn = $('#hiss-btn'); let t0 = 0, on = false, raf = 0;
  const showBest = () => $('#hiss-best').textContent = best ? `Your best on this device: ${best.toFixed(1)} s` : '';
  function tick() { if (!on) return; const s = (performance.now() - t0) / 1000; $('#hiss-t').innerHTML = `${s.toFixed(1)}<small> s</small>`; $('#hiss-l').style.width = clamp(100 - s / 45 * 100, 0, 100) + '%'; raf = requestAnimationFrame(tick); }
  function down(e) { e.preventDefault(); if (on) return; on = true; t0 = performance.now(); btn.classList.add('on'); btn.textContent = 'sssss…'; $('#hiss-p').textContent = 'Keep it quiet and even. Let go when it wobbles or you run out.'; tick(); }
  function up() { if (!on) return; on = false; cancelAnimationFrame(raf); btn.classList.remove('on'); btn.textContent = 'Hold while you hiss'; const s = (performance.now() - t0) / 1000; if (s < .8) { $('#hiss-p').textContent = 'Press and keep holding for as long as you hiss.'; return; }
    const nb = s > best; if (nb) { best = s; try { localStorage.setItem(KEY, best.toFixed(1)); } catch (e) {} } showBest();
    $('#hiss-read').innerHTML = `<b>${s.toFixed(1)} seconds</b>${nb ? ' (a new best)' : ''}. ${s < 15 ? 'A normal start: most beginners rush the breath out in the first few seconds. Try a softer, slower hiss.' : s < 30 ? 'Good control. Now aim for an even hiss from start to finish: no burst at the beginning, no squeeze at the end.' : '<span class="g">Excellent breath management.</span> Keep the same steadiness when you sing long phrases.'}`;
    $('#hiss-p').textContent = 'Breathe in low for four counts, and try again.'; }
  btn.addEventListener('pointerdown', down); addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
  btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') down(e); }); btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(); });
  btn.addEventListener('contextmenu', e => e.preventDefault());
  showBest(); $('#hiss-read').innerHTML = best ? `Your best so far: <b>${best.toFixed(1)} s</b>.` : 'Most beginners manage 10 to 20 seconds at first.';
})();

/* ════ FIG 6 · why a straw ════ */
(function figStraw() {
  const o = mk('strawcv', { mh: 320 }), rs = $('#r-straw'); let fl = 0;
  const P = d => Math.min(7, 1.0 * Math.pow(4 / d, 3.2));
  o.draw = () => {
    const { c, W, H, sm } = o, d = +rs.value, p = P(d); c.clearRect(0, 0, W, H);
    // mouth + straw
    const mx = sm ? W * .2 : W * .16, my = sm ? H * .32 : H * .5, sl = sm ? W * .55 : W * .4, sw = 4 + d * 3.2;
    c.fillStyle = '#4a1d3f'; c.beginPath(); c.ellipse(mx - 30, my, 60, 46, 0, 0, 7); c.fill();
    c.fillStyle = '#f2a7b8'; c.beginPath(); c.ellipse(mx + 6, my, 16, 22 + sw * .3, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.14)'; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.rect(mx + 10, my - sw / 2, sl, sw); c.fill(); c.stroke();
    c.fillStyle = C.coral; for (let i = 0; i < 6; i++) c.fillRect(mx + 10 + (i * 2 + 1) * sl / 12, my - sw / 2, sl / 24, sw);
    // air particles
    c.fillStyle = C.sky; const sp = 40 + d * 14; for (let i = 0; i < 14; i++) { const x = mx + 14 + ((fl * sp + i * sl / 14) % sl), y = my + Math.sin(i * 3.1 + fl * 4) * sw * .28; c.globalAlpha = .7; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); } c.globalAlpha = 1;
    // pressure inside the mouth
    c.fillStyle = `rgba(255,201,74,${.1 + p / 9})`; c.beginPath(); c.ellipse(mx - 30, my, 48 * (.7 + p / 14), 34 * (.7 + p / 14), 0, 0, 7); c.fill();
    c.font = fnt(600, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(`${d} mm straw`, mx + 10 + sl / 2, my + sw / 2 + 20); c.fillText('mouth', mx - 30, my + 64);
    // gauge
    const gx = sm ? W * .5 : W * .8, gy = sm ? H * .86 : H * .66, gr = sm ? Math.min(70, W * .2) : Math.min(90, H * .34);
    const zones = [[0, .3, '#7d5a71'], [.3, 2.2, C.mint], [2.2, 7, C.coral]], A = v => Math.PI + Math.PI * Math.min(1, Math.sqrt(v / 7));
    zones.forEach(([a, b, col]) => { c.strokeStyle = col; c.lineWidth = 12; c.beginPath(); c.arc(gx, gy, gr, A(a), A(b)); c.stroke(); });
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(A(p)) * (gr - 6), gy + Math.sin(A(p)) * (gr - 6)); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(gx, gy, 5, 0, 7); c.fill();
    c.font = fnt(400, 22, F.disp); c.fillStyle = C.gold; c.textAlign = 'center'; c.fillText(`${p < .1 ? p.toFixed(2) : p.toFixed(1)} kPa`, gx, gy + 28);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.fillText('back-pressure in the mouth', gx, gy - gr - 10);
    $('#o-straw').textContent = d + ' mm';
    $('#straw-read').innerHTML = p < .3 ? `A <b>${d} mm</b> tube barely resists the air: little back-pressure, so it feels almost like singing normally. Wide tubes are fine but don't do much.` : p < 2.2 ? `A <b>${d} mm</b> straw builds a gentle back-pressure of about <b>${p.toFixed(1)} kPa</b> (illustrative). <span class="g">The sweet spot for beginners</span>: an ordinary drinking straw makes the folds vibrate easily without effort.` : `A <b>${d} mm</b> stirrer resists hard: about <b>${p.toFixed(1)} kPa</b>. Halving a tube's width multiplies its resistance many times over. Good for advanced work; start wider.`;
  };
  rs.addEventListener('input', o.draw); loop(o.cv, (t, dt) => { fl += dt; o.draw(); }); o.draw();
})();

/* ════ FIG 7 · ten-minute warm-up ════ */
(function figWarm() {
  const S = [
    ['Loosen up', 60, 'Roll your shoulders back five times. Massage your jaw hinges with your fingertips and let the jaw hang. Stretch your neck gently side to side.', 'Tension anywhere travels to the throat.', null],
    ['Low breaths', 60, 'In through the nose for 4 counts, feeling the belly and sides widen. Out on a soft "sss" for 6 counts. Repeat.', 'This is the breath you’ll sing on.', null],
    ['Hum on Sa', 60, 'Lips closed, teeth apart, hum the guide note softly: "mmm". Feel a buzz on your lips and nose.', 'Humming is the gentlest way to start the folds.', 'hum'],
    ['Lip trills', 90, 'Blow through loose lips like a motorboat, "brrr", and slide up and down five notes: Sa Re Ga Ma Pa Ma Ga Re Sa. Push your cheeks in with your fingers if the lips stop.', 'A semi-occluded exercise: easy vibration, no strain.', 'five'],
    ['Straw sirens', 90, 'Hum through a drinking straw (or on "oo") and glide like a siren from your lowest comfortable note to your highest and back. Let the crack happen if it comes.', 'Stretches the folds and smooths the break.', 'siren'],
    ['Ng to aa', 60, 'Sing "hung" and hold the "ng", then open it into "aa": "ng-aa". Do it on Sa, Ga and Pa.', 'Finds a bright, forward resonance.', 'triad'],
    ['Vowel line', 60, 'On one note, sing "mee-meh-mah-moh-moo" in a single breath, keeping the sound even as the mouth changes.', 'Same buzz, different filters (Chapter 3).', 'hum'],
    ['Sing a line', 60, 'Sing one easy line of a song you love, softly, at about 60% volume. That’s it: you’re warm.', 'End every warm-up with music, so it stays fun.', null],
  ];
  const box = $('#warm'); let i = 0, left = S[0][1], run = false, tmr = null;
  const tot = S.reduce((s, x) => s + x[1], 0);
  function guide(kind) {
    const sa = m2f(saMidi), st = n => sa * Math.pow(2, n / 12);
    if (kind === 'hum') voice({ freq: sa, dur: 2.5, vowel: 'u', vol: .4 });
    if (kind === 'five') [0, 2, 4, 5, 7, 5, 4, 2, 0].forEach((n, k) => voice({ freq: st(n), dur: .42, vowel: 'u', when: k * .42, vol: .4 }));
    if (kind === 'siren') voice({ freqs: [[0, st(0)], [1.8, st(12)], [3.6, st(0)]], dur: 3.6, vowel: 'u', vol: .4 });
    if (kind === 'triad') [0, 4, 7].forEach((n, k) => voice({ freq: st(n), dur: 1, vowel: 'a', when: k * 1.15, vol: .4 }));
  }
  function draw() {
    const s = S[i], fr = left / s[1], R = 70, Lc = 2 * Math.PI * R;
    box.innerHTML = `<div><span class="wm-step">Step ${i + 1} of ${S.length} · ${Math.round(s[1] / 60 * 10) / 10} min</span><div class="wm-name">${esc(s[0])}</div><p class="wm-do">${esc(s[2])}</p><p class="wm-why">${esc(s[3])}</p><div class="wm-ctl"><button type="button" class="btn" data-a="run">${run ? '❚❚ Pause' : left < s[1] ? '▶ Resume' : '▶ Start'}</button>${s[4] ? '<button type="button" class="btn ghost" data-a="guide">♪ Play guide</button>' : ''}<button type="button" class="btn ghost" data-a="prev" aria-label="Previous step">←</button><button type="button" class="btn ghost" data-a="next" aria-label="Next step">→</button></div></div>
      <div class="wm-clock"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="${R}" fill="none" stroke="#55264b" stroke-width="12"/><circle cx="85" cy="85" r="${R}" fill="none" stroke="#3fe0b5" stroke-width="12" stroke-linecap="round" stroke-dasharray="${Lc}" stroke-dashoffset="${Lc * (1 - fr)}" transform="rotate(-90 85 85)"/><text x="85" y="94" text-anchor="middle" font-family="Bagel Fat One, sans-serif" font-size="30" fill="#ffc94a">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</text></svg></div>
      <div class="wm-list">${S.map((x, k) => `<span class="${k < i ? 'done' : k === i ? 'cur' : ''}">${esc(x[0])}</span>`).join('')}</div>`;
    const done = S.slice(0, i).reduce((s, x) => s + x[1], 0) + (s[1] - left);
    $('#warm-read').innerHTML = `Your guide note is <b>Sa = ${noteName(saMidi)}</b> (change it with the drone, or in Fig. 10). ${Math.round(done / 60 * 10) / 10} of ${Math.round(tot / 60 * 10) / 10} minutes done.`;
  }
  function stepTo(k) { i = clamp(k, 0, S.length - 1); left = S[i][1]; draw(); if (run && S[i][4]) guide(S[i][4]); }
  function tick() { if (!run) return; left--; if (left <= 0) { if (i < S.length - 1) { stepTo(i + 1); tone(880, .15, 0, .12, 'sine'); } else { run = false; left = 0; draw(); $('#warm-read').innerHTML = '<span class="g">Warm-up done.</span> Your voice is ready. Ten minutes, every day.'; return; } } else draw(); tmr = setTimeout(tick, 1000); }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (a === 'run') { run = !run; clearTimeout(tmr); if (run) { ac(); if (left === S[i][1] && S[i][4]) guide(S[i][4]); tmr = setTimeout(tick, 1000); } draw(); }
    if (a === 'guide') guide(S[i][4]);
    if (a === 'next') stepTo(i + 1); if (a === 'prev') stepTo(i - 1); });
  onSa(() => draw()); draw();
})();

/* ════ FIG 8 · see your voice (live pitch) ════ */
(function figPitch() {
  const o = mk('pitchcv', { mh: 340 }); let trace = [], live = false, demo = null, lastRead = 0;
  const SPAN = 6; // seconds shown
  const scale = [0, 2, 4, 5, 7, 9, 11, 12];
  function demoTrace() {
    const r = seeded(8), pts = [];
    // a beginner: flat start, scoops, drifting held notes; then the same phrase after practice
    const ph = [[0, 1.2], [4, .8], [7, 1.4], [4, .6], [0, 1.3]];
    let t = 0; const add = (tgt, dur, off, wob, scoop) => { for (let k = 0; k < dur * 30; k++) { const u = k / (dur * 30), sc = scoop ? -scoop * Math.exp(-u * 9) : 0; pts.push({ t: t + k / 30, s: tgt + (off + sc + wob * Math.sin(k * .5 + r() * 2) + (r() - .5) * wob * .6) / 100 }); } t += dur; };
    ph.forEach(([n, d]) => add(n, d * .9, -30 - r() * 25, 18, 120)); t += .4;
    ph.forEach(([n, d]) => add(n, d * .9, -4 + r() * 6, 4, 25));
    return pts;
  }
  const near = s => { let b = scale[0]; scale.forEach(x => { if (Math.abs(s - x) < Math.abs(s - b)) b = x; }); const oct = Math.floor(s / 12) * 12; const rel = s - oct; let bb = 0; [...scale, 12].forEach(x => { if (Math.abs(rel - x) < Math.abs(rel - bb)) bb = x; }); return oct + bb; };
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 44 : 60, R = W - 14, T = 16, B = H - 26, lo = -5, hi = 14, Y = s => B - (s - lo) / (hi - lo) * (B - T);
    [-5, 0, 2, 4, 5, 7, 9, 11, 12].forEach(n => { if (n < lo) return; const isSa = n % 12 === 0, isPa = n === 7; c.strokeStyle = isSa ? 'rgba(255,201,74,.45)' : isPa ? 'rgba(63,224,181,.35)' : C.grid; c.lineWidth = isSa || isPa ? 2 : 1; c.beginPath(); c.moveTo(L, Y(n)); c.lineTo(R, Y(n)); c.stroke(); c.font = fnt(600, 12, F.mono); c.fillStyle = isSa ? C.gold : isPa ? C.mint : C.ax; c.textAlign = 'right'; c.fillText(n === -5 ? 'Pa (low)' : SARGAM[n % 12] + (n === 12 ? "'" : ''), L - 8, Y(n) + 4); });
    const pts = demo || trace; if (!pts.length) { c.font = fnt(500, 15); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('Press “Use my microphone” and sing, or watch the demo.', (L + R) / 2, (T + B) / 2); return; }
    const tEnd = demo ? demo.tEnd : pts[pts.length - 1].t, tStart = demo ? 0 : tEnd - SPAN, X = t => L + (t - tStart) / ((demo ? demo.tEnd : SPAN)) * (R - L);
    if (demo) { c.font = fnt(400, 16, F.hand); c.fillStyle = C.coral; c.textAlign = 'center'; c.fillText('week 1', X(demo.split / 2), T + 14); c.fillStyle = C.mint; c.fillText('week 10', X((demo.split + demo.tEnd) / 2), T + 14); c.strokeStyle = C.grid2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(X(demo.split), T); c.lineTo(X(demo.split), B); c.stroke(); c.setLineDash([]); }
    c.lineWidth = 3.2; c.lineCap = 'round'; let prev = null;
    pts.forEach(p => { if (p.t < tStart || p.s < lo - 2 || p.s > hi + 2) { prev = null; return; } const off = Math.abs(p.s - near(p.s)) * 100; c.strokeStyle = off < 15 ? C.mint : off < 35 ? C.gold : C.coral; if (prev && p.t - prev.t < .15) { c.beginPath(); c.moveTo(X(prev.t), Y(prev.s)); c.lineTo(X(p.t), Y(p.s)); c.stroke(); } prev = p; });
  };
  let raf = 0, tLive0 = 0;
  function liveTick() {
    if (!live || !mic) return; mic.an.getFloatTimeDomainData(mic.buf); const d = detect(mic.buf, AC.sampleRate), t = (performance.now() - tLive0) / 1000;
    if (d.f > 0) { let s = f2m(d.f) - saMidi; while (s > 16) s -= 12; while (s < -8) s += 12; trace.push({ t, s });
      if (t - lastRead > .25) { lastRead = t; const nn = near(s), cents = Math.round((s - nn) * 100), nm = nn === -5 ? 'Pa (low)' : SARGAM[((nn % 12) + 12) % 12]; $('#pitch-read').innerHTML = `You're singing <b>${noteName(f2m(d.f))}</b> (${Math.round(d.f)} Hz): nearest is <b>${nm}</b>, ${Math.abs(cents) < 8 ? '<span class="g">right on it</span>' : `${Math.abs(cents)} cents ${cents > 0 ? 'sharp (high)' : 'flat (low)'}`}.`; } }
    while (trace.length && trace[0].t < t - SPAN - 1) trace.shift(); o.draw(); raf = requestAnimationFrame(liveTick);
  }
  $('#pitch-mic').addEventListener('click', async () => {
    if (live) { live = false; cancelAnimationFrame(raf); micStop(); $('#pitch-mic').textContent = '🎙 Use my microphone'; return; }
    const m = await micStart(); if (!m) { showDemo(); return; }
    demo = null; trace = []; live = true; tLive0 = performance.now(); $('#pitch-mic').textContent = '■ Stop microphone'; $('#pitch-read').innerHTML = `Listening. Sing or hum <b>Sa (${noteName(saMidi)})</b>: turn on the drone to hear it. Green means within 15 cents.`; liveTick();
  });
  function showDemo() { const pts = demoTrace(); const split = pts.findIndex((p, k) => k && p.t - pts[k - 1].t > .2); demo = Object.assign(pts, { split: (pts[split - 1].t + pts[split].t) / 2, tEnd: pts[pts.length - 1].t }); o.draw(); $('#pitch-read').innerHTML = 'The same five notes (Sa Ga Pa Ga Sa), sung by a beginner and then after ten weeks with a drone. <span class="r">Red</span> is more than 35 cents off, <span class="g">green</span> within 15. Week 1 scoops up into every note and sits flat; week 10 lands and stays.'; }
  $('#pitch-demo').addEventListener('click', () => { if (live) $('#pitch-mic').click(); showDemo(); });
  onSa(() => o.draw()); showDemo();
})();

window.__sing = { $, $$, RM, esc, clamp, lerp, ease, seeded, shuffle, C, F, fnt, mk, loop, once, tween, label, segs, toast, ac, tone, voice, VOW, m2f, f2m, noteName, NAMES, SARGAM, getSa: () => saMidi, setSa, onSa, micStart, micStop, detect, get AC() { return AC; }, get master() { return master; }, droneSet };
})();
