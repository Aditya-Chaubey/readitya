/* lrn · No.45 · Find Your Voice
 * singfigs.js: figs 9–17 and the quiz. Helpers come from sing.js (window.__sing).
 */
(() => {
'use strict';
const Z = window.__sing; if (!Z) return;
const { $, $$, esc, clamp, lerp, ease, seeded, C, F, fnt, mk, loop, once, tween, label, segs, toast, ac, tone, voice, m2f, f2m, noteName, NAMES, SARGAM, getSa, setSa, onSa, micStart, micStop } = Z;

/* ════ FIG 9 · Auto-Tune, from subtle to Cher ════ */
(function figTune() {
  const o = mk('tunecv', { mh: 300 }), rs = $('#r-tune');
  // a sung phrase: notes (semitones above Sa) with scoops, flatness and wobble
  const NOTES = [[0, .7], [2, .5], [4, .9], [7, 1.1], [4, .6], [2, .5], [0, 1.2]], dt = .02, raw = [];
  (() => { const r = seeded(9); let t = 0, prev = 0; NOTES.forEach(([n, d]) => { const k0 = raw.length; for (let k = 0; k < d / dt; k++) { const u = k * dt; const sc = (prev - n) * Math.exp(-u * 14); raw.push({ t: t + u, s: n + sc - .32 + .1 * Math.sin((t + u) * 2 * Math.PI * 4.6) + (r() - .5) * .06 }); } t += d; prev = n; }); })();
  const out = () => { const sp = +rs.value, tau = sp >= 99 ? 0 : .45 * Math.pow(1 - sp / 100, 2.2); let a = 0; return raw.map(p => { const e = Math.round(p.s) - p.s; a = tau === 0 ? e : a + (e - a) * (1 - Math.exp(-dt / tau)); return { t: p.t, s: p.s + a }; }); };
  o.draw = () => {
    const { c, W, H, sm } = o, pts = out(); c.clearRect(0, 0, W, H);
    const L = sm ? 40 : 52, R = W - 14, T = 18, B = H - 26, lo = -1.5, hi = 8.5, Y = s => B - (s - lo) / (hi - lo) * (B - T), tEnd = raw[raw.length - 1].t, X = t => L + t / tEnd * (R - L);
    [0, 2, 4, 5, 7, 8].forEach(n => { c.strokeStyle = n % 12 === 0 ? 'rgba(255,201,74,.4)' : C.grid; c.beginPath(); c.moveTo(L, Y(n)); c.lineTo(R, Y(n)); c.stroke(); c.font = fnt(600, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'right'; c.fillText(SARGAM[n % 12], L - 8, Y(n) + 4); });
    c.strokeStyle = 'rgba(201,174,189,.45)'; c.lineWidth = 2; c.setLineDash([3, 4]); c.beginPath(); raw.forEach((p, i) => i ? c.lineTo(X(p.t), Y(p.s)) : c.moveTo(X(p.t), Y(p.s))); c.stroke(); c.setLineDash([]);
    c.strokeStyle = C.mint; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p.t), Y(p.s)) : c.moveTo(X(p.t), Y(p.s))); c.stroke();
    label(c, 'as sung', X(.2), Y(raw[8].s) + 26, C.ax); label(c, 'after correction', X(2.3), Y(4) - 16, C.mint);
    const sp = +rs.value; $('#o-tune').textContent = sp >= 99 ? 'instant' : sp + '%';
    $('#tune-read').innerHTML = sp < 25 ? 'Slow correction: the voice keeps its scoops and wobble, and only drifts gently into tune. <b>This is how most professional records use it</b>, and you mostly can’t hear it.' : sp < 85 ? 'Medium: held notes lock into pitch but the slides between them survive. Still sounds human, a little “polished”.' : '<b>Instant correction</b>: every slide is cut into a step, and the wobble is gone. That robotic leap is the “Cher effect” from 1998, and later a whole style of hip-hop and pop.';
  };
  rs.addEventListener('input', o.draw);
  $('#tune-play').addEventListener('click', () => { const pts = out(), sa = m2f(getSa() + 12 > 66 ? getSa() : getSa() + 0); const fr = pts.filter((p, i) => i % 2 === 0).map(p => [p.t, sa * Math.pow(2, p.s / 12)]); voice({ freqs: fr, dur: pts[pts.length - 1].t, vowel: 'a', vol: .45 }); });
  onSa(() => {}); o.draw();
})();

/* ════ FIG 10 · range finder and Sa ════ */
(function figRange() {
  const KEY = 'lrn-sing-range', LO = 40, HI = 81, box = $('#keys');
  let lo = null, hi = null, mode = 'lo';
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v) { lo = v[0]; hi = v[1]; } } catch (e) {}
  const black = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  function build() {
    let html = '', wx = 0; const pos = {};
    for (let m = LO; m <= HI; m++) { if (!black(m)) { pos[m] = wx; wx += 36; } }
    for (let m = LO; m <= HI; m++) { if (!black(m)) html += `<button type="button" class="kw" data-m="${m}" aria-label="${noteName(m)}">${m % 12 === 0 ? noteName(m) : ''}</button>`; }
    for (let m = LO; m <= HI; m++) { if (black(m)) html += `<button type="button" class="kb" data-m="${m}" aria-label="${noteName(m)}" style="left:${pos[m - 1] + 24}px"></button>`; }
    box.innerHTML = html; box.style.width = wx + 'px';
  }
  function paint() {
    const sa = getSa();
    $$('button', box).forEach(b => { const m = +b.dataset.m; b.classList.toggle('lo', m === lo); b.classList.toggle('hi', m === hi); b.classList.toggle('in', lo != null && hi != null && m > lo && m < hi); b.classList.toggle('sa', m === sa || m === sa + 12); const old = $('.mk', b); if (old) old.remove(); if (m === lo || m === hi || m === sa) { const s = document.createElement('span'); s.className = 'mk'; s.textContent = m === lo ? 'low' : m === hi ? 'high' : 'Sa'; b.appendChild(s); } });
    read();
  }
  function type(a, b) { const mid = (a + b) / 2; return mid < 52.5 ? 'bass' : mid < 57 ? 'baritone' : mid < 61 ? 'tenor (or a low alto: the two overlap)' : mid < 65.5 ? 'alto (or a high tenor)' : mid < 69 ? 'mezzo-soprano' : 'soprano'; }
  function read() {
    if (lo == null || hi == null) { $('#range-read').innerHTML = lo == null ? 'Start by tapping your <b>lowest comfortable note</b>. Sing it back each time: if it growls or fades to air, go one key higher.' : `Lowest: <b>${noteName(lo)}</b>. Now switch to “Mark highest” and find the top of your comfortable range.`; return; }
    const span = hi - lo, sa = clamp(Math.min(lo + 5, hi - 12), 40, 66);
    $('#range-read').innerHTML = `Comfortable range <b>${noteName(lo)}–${noteName(hi)}</b>: <b>${span} semitones</b> (${(span / 12).toFixed(1)} octaves). That sounds like a <b>${type(lo, hi)}</b>, though voice type is about colour and comfort as much as range. Suggested Sa: <b>${noteName(sa)}</b>, so low Pa sits near your bottom and high Sa within reach. ${getSa() === sa ? 'The drone now uses it.' : ''}`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-m]'); if (!b) return; const m = +b.dataset.m; ac();
    voice({ freq: m2f(m), dur: .9, vowel: 'a', vol: .45 }); b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 200);
    if (mode === 'lo') { lo = m; if (hi != null && hi <= lo) hi = null; if (hi == null) { mode = 'hi'; $$('#range-mode button').forEach(x => x.classList.toggle('on', x.dataset.v === 'hi')); } }
    else if (mode === 'hi') { if (lo != null && m <= lo) { toast('Pick a note higher than your lowest.'); return; } hi = m; }
    if (lo != null && hi != null && mode !== 'play') { try { localStorage.setItem(KEY, JSON.stringify([lo, hi])); } catch (er) {} setSa(Math.min(lo + 5, hi - 12), 'from your range'); }
    paint();
  });
  segs('range-mode', v => { mode = v; });
  onSa(() => paint());
  build(); paint();
  // scroll the keyboard so middle C area is in view
  once(box, () => { const w = $('.keys-wrap'); const c4 = $('.kw[data-m="48"]', box); if (w && c4) w.scrollLeft = Math.max(0, c4.offsetLeft - 40); }, .1);
})();

/* ════ FIG 11 · registers ════ */
(function figReg() {
  const o = mk('regcv', { mh: 440 }), rs = $('#r-reg'); let tr = 0, anim = 0;
  const wU = p => p < 58 ? 1 - p / 58 * .15 : .15 - (p - 58) / 42 * .1, wT = p => 1 - .88 / (1 + Math.exp(-(p - 52) / 9));
  const w = p => lerp(wU(p), wT(p), anim);
  o.draw = () => {
    const { c, W, H, sm } = o, p = +rs.value, ta = w(p), ct = 1 - ta * .85; c.clearRect(0, 0, W, H);
    // curve panel
    const L = sm ? 34 : W * .46, R = W - 16, T = sm ? H * .56 : 26, B = H - 30, X = q => L + q / 100 * (R - L), Y = v => B - v * (B - T);
    c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('low', X(4), B + 18); c.fillText('high', X(96), B + 18); c.fillText('pitch →', X(50), B + 18);
    c.textAlign = 'left'; c.fillText('chest (TA) share', L, T - 8);
    c.strokeStyle = C.grid; c.beginPath(); c.moveTo(L, B); c.lineTo(R, B); c.stroke();
    if (anim < .5) { c.fillStyle = 'rgba(255,111,97,.16)'; c.fillRect(X(54), T, X(62) - X(54), B - T); label(c, 'the crack', X(58), T + 16, C.coral, 'center'); }
    c.strokeStyle = anim > .5 ? C.mint : C.coral; c.lineWidth = 3.5; c.beginPath(); for (let q = 0; q <= 100; q++) { q ? c.lineTo(X(q), Y(w(q))) : c.moveTo(X(q), Y(w(q))); } c.stroke();
    c.fillStyle = C.gold; c.beginPath(); c.arc(X(p), Y(ta), 8, 0, 7); c.fill();
    // fold cross-section (coronal view)
    const fx = sm ? W * .3 : W * .12, fy = sm ? H * .26 : H * .5, fs = sm ? Math.min(W * .22, 90) : Math.min(H * .32, 96);
    c.font = fnt(600, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('folds, cut across', fx, fy - fs - 8);
    [-1, 1].forEach(s => { const th = fs * (.32 + .55 * ta), gap = 3 + (1 - ta) * 6; c.fillStyle = '#f2a7b8'; c.beginPath(); c.moveTo(s * (fs + 6) + fx, fy - th * .9); c.lineTo(fx + s * gap, fy - th * .12); c.lineTo(fx + s * gap, fy + th * .12 * (ta + .2)); c.lineTo(s * (fs + 6) + fx, fy + th * .9); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,111,97,.6)'; c.beginPath(); c.ellipse(fx + s * fs * .55, fy, fs * .3, th * .45, 0, 0, 7); c.fill(); });
    c.fillStyle = C.ax; c.font = fnt(500, 11, F.ui); c.fillText(`contact: ${ta > .6 ? 'deep' : ta > .3 ? 'medium' : 'light'}`, fx, fy + fs + 6);
    // muscle bars
    const bx = sm ? W * .62 : W * .27, by = sm ? H * .1 : H * .22, bh = sm ? H * .32 : H * .56, bw = 26;
    [[ta, 'TA', C.coral], [ct, 'CT', C.sky]].forEach(([v, n, col], k) => { const x = bx + k * (bw + 18); c.fillStyle = C.line; c.fillRect(x, by, bw, bh); c.fillStyle = col; c.fillRect(x, by + bh * (1 - v), bw, bh * v); c.fillStyle = C.ink; c.font = fnt(700, 12); c.textAlign = 'center'; c.fillText(n, x + bw / 2, by + bh + 16); });
    const reg = ta > .7 ? 'chest voice' : ta > .35 ? 'mix' : 'head voice';
    $('#o-reg').textContent = reg;
    $('#reg-read').innerHTML = anim < .5 ? (p < 54 ? `Low and middle notes: the TA muscles dominate, the folds are thick and touch deeply. <b>Chest voice.</b> Keep sliding up…` : p < 62 ? `<span class="r">Crack!</span> The untrained voice holds on to chest weight too long, then the CT muscles take over all at once. The sound flips.` : `Above the break: thin, stretched folds, light contact. <b>Head voice</b>, light and maybe breathy, with a gap in the middle of the range.`) : `Trained: the TA share fades gradually, so the middle notes are a <b>${reg}</b>${reg === 'mix' ? ': some chest strength, some head lightness, no crack' : ''}. Same muscles; a smoother handover, built by sirens and light practice.`;
  };
  rs.addEventListener('input', o.draw);
  segs('reg-seg', v => { tr = +v; const a0 = anim; tween(700, t => { anim = lerp(a0, tr, ease(t)); o.draw(); }); });
  o.draw();
})();

/* ════ FIG 12 · vibrato lab ════ */
(function figVib() {
  const o = mk('vibcv', { mh: 260 }), rr = $('#r-vr'), re = $('#r-ve');
  o.draw = () => {
    const { c, W, H, sm } = o, rate = +rr.value, ext = +re.value; c.clearRect(0, 0, W, H);
    const L = sm ? 44 : 56, R = W - 14, T = 22, B = H - 28, X = t => L + t / 2 * (R - L), Y = cts => (T + B) / 2 - cts / 220 * (B - T) / 2;
    c.fillStyle = 'rgba(63,224,181,.1)'; c.fillRect(L, Y(100), R - L, Y(-100) - Y(100));
    [[100, '+1 semitone'], [0, 'the note'], [-100, '−1 semitone']].forEach(([v, n]) => { c.strokeStyle = v ? C.grid : 'rgba(255,201,74,.4)'; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(R, Y(v)); c.stroke(); c.font = fnt(500, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'right'; if (!sm || v === 0) c.fillText(sm ? 'note' : n, L - 6, Y(v) + 4); });
    c.textAlign = 'center'; for (let s = 0; s <= 2; s += .5) c.fillText(s + ' s', X(s), B + 18);
    const good = rate >= 5 && rate <= 7.2 && ext >= 30 && ext <= 130;
    c.strokeStyle = good ? C.mint : C.coral; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 600; i++) { const t = i / 300, env = Math.min(1, t / .35); const y = Y(ext * env * Math.sin(2 * Math.PI * rate * t)); i ? c.lineTo(X(t), y) : c.moveTo(X(t), y); } c.stroke();
    $('#o-vr').textContent = rate.toFixed(1) + ' /s'; $('#o-ve').textContent = '±' + ext + '¢';
    const verdict = ext < 20 ? 'an almost <b>straight tone</b>: common in pop and choirs, clean but plain on long notes' : rate < 4.6 ? 'a slow <b>wobble</b>: it sounds tired or unsteady, often from too much weight or not enough support' : rate > 7.6 ? (ext < 70 ? 'a fast, narrow <b>bleat</b> (singers say “goat”), usually from throat tension' : 'a fast, wide <b>tremolo</b>: nervous and shaky') : ext > 140 ? 'a <b>wide wobble</b>: dramatic, a bit old-fashioned or tired' : '<span class="g">a pleasant, natural vibrato</span>, in the range measured in trained singers (about 5–7 per second, around a semitone wide)';
    $('#vib-read').innerHTML = `${rate.toFixed(1)} wobbles a second, ${ext} cents either side: ${verdict}.${Math.abs(rate - 7) < .3 && ext > 60 ? ' (Freddie Mercury’s measured rate was about 7.)' : ''}`;
  };
  [rr, re].forEach(i => i.addEventListener('input', o.draw));
  $('#vib-play').addEventListener('click', () => voice({ freq: m2f(getSa() + 7), dur: 2.4, vowel: 'a', vib: +re.value, vibRate: +rr.value, vol: .45 }));
  o.draw();
})();

/* ════ FIG 13 · vowels climb a ladder ════ */
(function figVowMod() {
  const LAD = { aa: [['aa', 'a', 'father'], ['aa', 'a', 'father'], ['ah→uh', 'uh', 'between “father” and “but”'], ['aw', 'aw', 'law']], ee: [['ee', 'i', 'see'], ['ee', 'i', 'see'], ['ih', 'ih', 'sit'], ['eh', 'e', 'bed']], oo: [['oo', 'u', 'food'], ['oo', 'u', 'food'], ['ʊ', 'oh', 'book'], ['oh', 'oh', 'go']], eh: [['eh', 'e', 'bed'], ['eh', 'e', 'bed'], ['ae', 'ae', 'cat'], ['ah', 'a', 'father']] };
  const SHAPE = { a: [1, 0], uh: [.8, .2], aw: [.85, .55], i: [.25, 0], ih: [.4, 0], e: [.55, 0], u: [.3, 1], oh: [.6, .8], ae: [.8, 0] };
  const box = $('#vm'), rs = $('#r-vm'); let v = 'aa';
  const lvl = () => Math.min(3, Math.floor(+rs.value / 25.01));
  function draw() {
    const L = LAD[v][lvl()], [op, rd] = SHAPE[L[1]], rx = 56 - rd * 26, ry = 10 + op * 30;
    box.innerHTML = `<svg viewBox="0 0 160 150" aria-hidden="true"><ellipse cx="80" cy="72" rx="70" ry="64" fill="#4a1d3f"/><ellipse cx="80" cy="84" rx="${rx + 9}" ry="${ry + 9}" fill="#e77a8e"/><ellipse cx="80" cy="84" rx="${rx}" ry="${ry}" fill="#1a0711"/><rect x="${80 - rx * .7}" y="${84 - ry}" width="${rx * 1.4}" height="${Math.min(8, ry * .4)}" rx="3" fill="#fff" opacity=".85"/><ellipse cx="80" cy="${84 + ry * .55}" rx="${rx * .55}" ry="${ry * .3}" fill="#c44a62"/></svg>
      <div><div class="vm-v">${esc(L[0])}<small>as in “${esc(L[2])}”</small></div><div class="vm-ladder">${LAD[v].map((x, k) => `<span class="${k === lvl() ? 'on' : ''}">${['low', 'middle', 'upper', 'top'][k]}: ${esc(x[0])}</span>`).join('')}</div><button type="button" class="btn sm ghost" id="vm-hear" style="margin-top:12px">♪ Hear it</button></div>`;
    const st = Math.round(+rs.value / 100 * 17); $('#o-vm').textContent = `${noteName(getSa() + st)}`;
    $('#vm-read').innerHTML = lvl() < 2 ? `Low and middle notes: sing <b>“${esc(LAD[v][0][0])}”</b> as you would say it. No changes needed.` : `Higher up, a trained singer lets <b>“${esc(LAD[v][0][0])}”</b> drift towards <b>“${esc(L[0])}”</b>. ${lvl() === 3 ? 'At the very top the change is biggest, and the mouth opens more vertically.' : 'A small change, but it gives the note room.'} Listeners still hear the word you mean.`;
  }
  box.addEventListener('click', e => { if (!e.target.closest('#vm-hear, svg')) return; const L = LAD[v][lvl()]; voice({ freq: m2f(getSa() + Math.round(+rs.value / 100 * 17)), dur: 1.3, vowel: L[1], vol: .45 }); });
  segs('vm-seg', x => { v = x; draw(); }); rs.addEventListener('input', draw); onSa(draw); draw();
})();

/* ════ FIG 14 · the honest mirror (recorder) ════ */
(function figRec() {
  const box = $('#rec'); let recd = null, chunks = [], takes = [], t0 = 0, tm = null, stream = null;
  box.innerHTML = `<canvas id="rec-cv" width="900" height="120"></canvas><div class="rec-row"><button type="button" class="btn" id="rec-go">● Record</button><span class="rec-t" id="rec-t">0.0 s / 15 s</span></div><div class="rec-list" id="rec-list"></div>`;
  const cv = $('#rec-cv'), c = cv.getContext('2d');
  function wave(data, col = C.mint) { const w = cv.clientWidth || 900, h = 120, dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.strokeStyle = C.line; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); if (!data) { c.font = fnt(500, 14); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('Your waveform will appear here.', w / 2, h / 2 - 8); return; } const step = Math.max(1, Math.floor(data.length / w)); c.fillStyle = col; let mx = .01; for (let i = 0; i < data.length; i += 64) mx = Math.max(mx, Math.abs(data[i])); for (let x = 0; x < w; x++) { let pk = 0; for (let k = 0; k < step; k += 8) pk = Math.max(pk, Math.abs(data[x * step + k] || 0)); const hh = pk / mx * h * .45; c.fillRect(x, h / 2 - hh, 1, hh * 2); } }
  wave(null);
  async function start() {
    if (!window.MediaRecorder) { toast('This browser can’t record here. Use your phone’s voice recorder instead.'); return; }
    const m = await micStart(); if (!m) return; stream = m.stream; chunks = []; recd = new MediaRecorder(stream);
    recd.ondataavailable = e => e.data.size && chunks.push(e.data);
    recd.onstop = async () => { const blob = new Blob(chunks, { type: recd.mimeType || 'audio/webm' }), url = URL.createObjectURL(blob), dur = (performance.now() - t0) / 1000; takes.unshift({ url, dur, n: takes.length + 1 }); if (takes.length > 3) URL.revokeObjectURL(takes.pop().url); list();
      try { const buf = await Z.AC.decodeAudioData(await blob.arrayBuffer()); wave(buf.getChannelData(0)); } catch (e) { wave(null); }
      $('#rec-read').innerHTML = `Take ${takes[0].n} saved in this page (${dur.toFixed(1)} s). Listen once for <b>pitch</b>, once for <b>breath</b>, once for <b>words</b>. Then record it again with one change.`; };
    recd.start(); t0 = performance.now(); $('#rec-go').innerHTML = '<span class="rec-dot"></span>Stop'; tm = setInterval(() => { const s = (performance.now() - t0) / 1000; $('#rec-t').textContent = `${s.toFixed(1)} s / 15 s`; if (s >= 15) stop(); }, 100);
  }
  function stop() { clearInterval(tm); if (recd && recd.state === 'recording') recd.stop(); recd = null; $('#rec-go').textContent = '● Record'; }
  function list() { $('#rec-list').innerHTML = takes.map((t, k) => `<div><button type="button" class="btn sm" data-k="${k}">▶ Take ${t.n}</button><span>${t.dur.toFixed(1)} s${k === 0 ? ' · newest' : ''}</span></div>`).join(''); }
  box.addEventListener('click', e => { if (e.target.closest('#rec-go')) { recd ? stop() : start(); return; } const b = e.target.closest('button[data-k]'); if (b) { const a = new Audio(takes[+b.dataset.k].url); a.play(); } });
  $('#rec-read').innerHTML = 'Press record and sing a line. Your browser will ask for the microphone the first time.';
})();

/* ════ FIG 15 · how far from the mic ════ */
(function figMicD() {
  const o = mk('micdcv', { mh: 320 }), rs = $('#r-micd');
  o.draw = () => {
    const { c, W, H, sm } = o, d = +rs.value; c.clearRect(0, 0, W, H);
    const lvl = 20 * Math.log10(8 / d), bass = Math.max(0, 16 * (1 - Math.log10(d) / Math.log10(30))), fb = clamp((-lvl + 4) / 16, 0, 1);
    // scene
    const sx = sm ? Math.max(58, W * .16) : W * .1, sy = sm ? H * .3 : H * .48, scale = sm ? (W * .62) / 60 : (W * .4) / 60, mxp = sx + 44 + d * scale;
    c.fillStyle = '#4a1d3f'; c.beginPath(); c.arc(sx, sy, 38, 0, 7); c.fill(); c.fillStyle = '#e77a8e'; c.beginPath(); c.ellipse(sx + 30, sy + 10, 8, 6, 0, 0, 7); c.fill();
    for (let k = 1; k <= 4; k++) { c.strokeStyle = `rgba(255,201,74,${.5 - k * .1})`; c.lineWidth = 2; c.beginPath(); c.arc(sx + 32, sy + 10, k * 14, -.6, .6); c.stroke(); }
    c.fillStyle = '#b9a9b4'; c.beginPath(); c.arc(mxp, sy + 10, 12, 0, 7); c.fill(); c.fillStyle = '#2b1a25'; c.fillRect(mxp + 8, sy + 4, 46, 12);
    c.strokeStyle = C.ax; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(sx + 32, sy + 44); c.lineTo(mxp, sy + 44); c.stroke(); c.setLineDash([]); c.font = fnt(600, 12, F.mono); c.fillStyle = C.gold; c.textAlign = 'center'; c.fillText(d + ' cm', (sx + 32 + mxp) / 2, sy + 60);
    // meters
    const mx0 = sm ? 20 : W * .6, my0 = sm ? H * .58 : H * .2, mw = sm ? W - 40 : W * .36, gap = sm ? 36 : 54;
    [['Loudness at the mic', clamp((lvl + 18) / 36, 0, 1), `${lvl >= 0 ? '+' : ''}${lvl.toFixed(0)} dB`, C.gold], ['Bass boost (proximity effect)', bass / 16, `+${bass.toFixed(0)} dB`, C.lilac], ['Feedback risk', fb, fb < .3 ? 'low' : fb < .7 ? 'medium' : 'high', fb < .3 ? C.mint : fb < .7 ? C.gold : C.coral]].forEach(([n, v, txt, col], k) => {
      const y = my0 + k * gap; c.font = fnt(600, 12.5); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(n, mx0, y); c.textAlign = 'right'; c.fillStyle = col; c.fillText(txt, mx0 + mw, y);
      c.fillStyle = C.line; c.fillRect(mx0, y + 8, mw, 10); c.fillStyle = col; c.fillRect(mx0, y + 8, mw * v, 10); });
    $('#o-micd').textContent = d + ' cm';
    $('#micd-read').innerHTML = d < 3 ? `At <b>${d} cm</b> you're “eating the mic”: loud and boomy (+${bass.toFixed(0)} dB of bass), and every “p” and “b” pops. Fine for a whisper effect, too much for a whole song.` : d <= 12 ? `<b>${d} cm</b>: <span class="g">the sweet spot</span> for a handheld stage mic. Strong level, a little warmth, low feedback risk. Lean back slightly for big notes.` : d <= 25 ? `At <b>${d} cm</b> the mic hears ${Math.round(Math.pow(10, -lvl / 20))}× less of you than at 8 cm, so the sound person turns it up, and the room and speakers start creeping in.` : `At <b>${d} cm</b> you're nearly lost: ${(-lvl).toFixed(0)} dB quieter than at 8 cm. Turning the mic up enough makes it pick up the speakers, and feedback squeals.`;
  };
  rs.addEventListener('input', o.draw); o.draw();
})();

/* ════ FIG 16 · myth or helpful ════ */
(function figMyth() {
  const D = [
    ['Warm water with honey before singing fixes your voice.', 'myth', 'Nothing you swallow touches the vocal folds: food and drink go down a different pipe. Honey and warm drinks can soothe the throat and a cough, but voice hydration comes from water over hours, not one cup.'],
    ['Steam can help a dry, tired voice.', 'help', 'A 2017 systematic review found steam inhalation improved some measures of voice quality in the short term. Breathing steam is one of the few ways to moisten the folds directly.'],
    ['Whispering is the safest way to rest your voice.', 'myth', 'Not necessarily: forced, effortful whispering can strain the larynx. Voice specialists usually recommend quiet, relaxed speech, or simply silence.'],
    ['Clearing your throat a lot is harmless.', 'myth', 'Each throat-clear slams the folds together hard. Try a sip of water or a gentle swallow instead.'],
    ['Cold drinks will ruin your voice.', 'myth', 'They don’t reach the folds. Some singers find very cold drinks make their throat feel tight; that’s a matter of comfort, not damage.'],
    ['Shouting at a cricket match can cost you your voice for days.', 'help', 'True. Long, loud shouting is one of the commonest causes of hoarseness, and can lead to swelling or nodules over time.'],
    ['Pushing through pain builds a stronger voice.', 'myth', 'Pain is a warning sign. Singing should never hurt. Stop, rest, and see an ENT doctor if it continues.'],
    ['A short warm-up before singing makes a difference.', 'help', 'Most singers and voice teachers swear by it, and gentle SOVT exercises (straw, lip trills, hums) are well supported. Research on warm-ups is still small, but the risk is zero.'],
  ];
  const box = $('#myths'); let score = 0, done = 0;
  box.innerHTML = D.map((d, i) => `<div class="so" data-i="${i}"><span>${esc(d[0])}</span><div class="bt"><button type="button" data-v="myth">Myth</button><button type="button" data-v="help">Helpful / true</button></div><p class="why">${esc(d[2])}</p></div>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const so = b.closest('.so'); if (so.classList.contains('done')) return; const d = D[+so.dataset.i], ok = b.dataset.v === d[1]; so.classList.add('done', ok ? 'ok' : 'bad'); b.classList.add(ok ? 'right' : 'wrong'); if (!ok) $(`button[data-v="${d[1]}"]`, so).classList.add('right'); done++; if (ok) score++; read(); });
  function read() { $('#myth-read').innerHTML = done < D.length ? `${done} of ${D.length} sorted${done ? `, <b>${score}</b> right` : ''}. Voice folklore is everywhere, especially in WhatsApp forwards.` : `<b>${score} of ${D.length}.</b> The short version: water and steam, rest, no shouting, no pushing through pain, a gentle warm-up, and a doctor for hoarseness that lasts four weeks.`; }
  read();
})();

/* ════ FIG 17 · twelve-week plan ════ */
(function figPlan() {
  const KEY = 'lrn-sing-plan', box = $('#plan12'), rs = $('#r-plan'); let goal = 'song';
  let ticked; try { ticked = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { ticked = new Set(); }
  const COL = ['#ff6f61', '#ff6f61', '#ffc94a', '#ffc94a', '#3fe0b5', '#3fe0b5', '#b69cff', '#b69cff', '#6ec3ff', '#6ec3ff', '#ff6f61', '#ffc94a'];
  const BASE = [
    ['Ear and breath', ['Do the ear test (Fig. 1) twice', 'Hiss test daily (Fig. 5)', 'Record one song you like: your “before”'], ['Start Berklee’s Singing Popular Music, week 1']],
    ['The warm-up habit', ['Ten-minute warm-up every day (Fig. 7)', 'Straw sirens: low to high and back'], ['Watch one beginner video from your chosen YouTube coach']],
    ['Sa and the drone', ['Find your range and Sa (Fig. 10)', 'Hold Sa, then Pa, against the drone for 3 minutes'], ['Sing Sa Re Ga Ma Pa slowly with the drone']],
    ['Seeing your pitch', ['Use the tuner (Fig. 8) on long notes', 'Glide slowly between Sa and Pa'], ['Sing simple bhajans or nursery tunes in tune with the drone']],
    ['Your song, in your key', ['Pick the song; find a key where the chorus is easy', 'Learn the melody by humming first'], ['Write out the lyrics with breath marks']],
    ['Smoothing the break', ['Sirens on “oo” daily', 'Five-note scales placed across the break, softly'], ['Lip trills through the hardest line of your song']],
    ['Vowels and words', ['Sing your song on one vowel, then with words', 'Practise modifying vowels on high notes (Fig. 13)'], ['Speak the lyrics aloud with feeling, then sing them']],
    ['The honest mirror', ['Record your song twice a week (Fig. 14)', 'Fix one thing per recording'], ['Compare with your week-1 “before”']],
  ];
  const END = {
    song: [['Song work', ['Sing it through once daily, gently', 'Work the two hardest lines in loops'], ['Add small dynamics: softer verse, fuller chorus']], ['Perform small', ['Sing for one person', 'Then a video call with three'], ['Sing it with a karaoke or instrumental track']], ['Polish', ['Practise with a microphone or a hairbrush, standing', 'Plan breaths, rests and where you look'], ['Record a full “dress rehearsal” take']], ['Show week', ['Light warm-up only, lots of water', 'Sing it once a day, not ten times'], ['On the day: warm-up, breathe, smile']]],
    kar: [['Build a list', ['Choose five songs in comfortable keys', 'Learn the first verse and chorus of each'], ['Note the key that suits you for each song']], ['Mic skills', ['Practise mic distance (Fig. 15) with a real mic or app', 'Sing along to karaoke tracks standing up'], ['Try a duet with a friend']], ['First outing', ['Go to a karaoke night; sing your easiest song', 'Record it if you can'], ['Cheer for everyone else: the room relaxes']], ['Grow the list', ['Add one stretch song', 'Keep the warm-up habit'], ['Pick a signature song']]],
    choir: [['Sight and ear', ['Sing back short tunes after one listen', 'Learn Sa–Ni on a keyboard app'], ['Try a free online sight-singing exercise']], ['Harmony', ['Hold your note while someone (or a recording) sings another', 'Practise with the drone on Pa'], ['Sing a round with a friend']], ['Find a choir', ['Look up community, college or church choirs near you', 'Attend one rehearsal as a visitor'], ['Ask what voice part they need']], ['Blend in', ['Listen more than you sing in rehearsal', 'Keep up the daily warm-up'], ['Record your part at home to check']]],
  };
  function draw() {
    const m = +rs.value, extra = m >= 25, wks = [...BASE, ...END[goal]];
    $('#o-plan').textContent = m + ' min';
    box.innerHTML = wks.map((w, i) => `<div class="wk ${ticked.has(goal + i) ? 'ticked' : ''}" style="--c:${COL[i]}"><h5>Week ${i + 1}<small>${esc(w[0])}</small></h5><ul>${[...w[1], ...(extra ? w[2] : [])].map(x => `<li>${esc(x)}</li>`).join('')}</ul><label><input type="checkbox" data-w="${goal + i}" ${ticked.has(goal + i) ? 'checked' : ''}> done</label></div>`).join('');
    const n = [...ticked].filter(k => k.startsWith(goal)).length;
    $('#plan-read').innerHTML = `At <b>${m} minutes a day</b>, that's about <b>${Math.round(m * 7 * 12 / 60)} hours</b> over twelve weeks: ${m < 15 ? 'enough for the warm-up and a little singing. Consistency beats length.' : m < 25 ? 'a warm-up plus focused practice. Ishaan’s plan.' : 'room for the extra exercises, now shown in each week.'} ${n ? `You've ticked <b>${n}</b> of 12 weeks.` : ''}`;
  }
  box.addEventListener('change', e => { const c = e.target.closest('input[data-w]'); if (!c) return; c.checked ? ticked.add(c.dataset.w) : ticked.delete(c.dataset.w); try { localStorage.setItem(KEY, JSON.stringify([...ticked])); } catch (er) {} draw(); });
  segs('plan-goal', v => { goal = v; draw(); }); rs.addEventListener('input', draw); $('#plan-print').addEventListener('click', () => print()); draw();
})();

/* ════ QUIZ ════ */
(function quiz() {
  const Q = [
    ['Roughly what share of people have true tone-deafness (congenital amusia)?', ['About 1.5%', 'About 15%', 'About 40%', 'Nobody knows'], 0, 'A 2017 study of over 20,000 people found about 1.5%. Many more sing off-key, but they usually hear pitch fine.'],
    ['What actually makes the sound of your voice?', ['The diaphragm', 'Two vocal folds vibrating hundreds of times a second', 'Air whistling through the nose', 'The tongue'], 1, 'The folds chop the airflow into puffs: about 120 times a second for a typical man speaking, 200 for a woman.'],
    ['What changes between "ee" and "aa" sung on the same note?', ['The vocal folds', 'The pitch', 'The shape of the throat and mouth (the filter)', 'Nothing'], 2, 'Same buzz, different filter. The formants move; the folds don’t.'],
    ['What does "sing from your diaphragm" really point at?', ['Pushing the stomach in hard', 'A slow, steady, managed out-breath', 'Breathing through the nose only', 'Singing loudly'], 1, 'The diaphragm breathes in. "Support" means letting the breath out slowly and evenly, ribs open.'],
    ['Why do singers hum through straws?', ['To drink while singing', 'The back-pressure helps the folds vibrate easily', 'To sound like Auto-Tune', 'To dry the throat'], 1, 'A semi-occluded vocal tract makes vibration efficient with less effort. Ingo Titze popularised it.'],
    ['What did the 2016 study find about Freddie Mercury?', ['A proven four-octave range', 'Likely a baritone with an unusually fast vibrato', 'He sang only in falsetto', 'He had no vibrato'], 1, 'Speaking voice around 117 Hz (baritone territory), vibrato about 7 per second, range about three octaves.'],
    ['Your voice cracks around the middle of your range. What helps most?', ['Push harder through it', 'Lighter sirens across the break, slightly rounder vowels', 'Avoid those notes for ever', 'Drink cold water'], 1, 'Train a gradual handover from the TA (chest) muscles to the CT (head) muscles.'],
    ['Hoarseness that doesn’t improve for how long should be checked by a doctor?', ['Two days', 'Four weeks', 'Six months', 'Never'], 1, 'The 2018 US guideline recommends a look at the larynx after four weeks, sooner with warning signs.'],
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function draw() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} / ${Q.length}. ${score >= 7 ? 'Bravo. Now go and sing.' : score >= 5 ? 'Good. Skim the chapters you missed, then start week 1.' : 'Read the chapters again; then start week 1 anyway.'}</p><button type="button" class="qz-next" data-a="again">Try again</button>`; return; }
    const q = Q[i]; box.innerHTML = `<div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score ${score}</span></div><p class="qz-q">${esc(q[0])}</p><div class="qz-opts">${q[1].map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="qz-after"></div>`;
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'again') { i = 0; score = 0; draw(); return; }
    if (b.dataset.a === 'next') { i++; draw(); return; }
    const q = Q[i], k = +b.dataset.k, ok = k === q[2]; if (ok) score++;
    $$('.qz-opts button', box).forEach((x, j) => { x.disabled = true; if (j === q[2]) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
    $('.qz-after', box).innerHTML = `<p class="qz-why">${ok ? '<b>Right.</b> ' : '<b>Not quite.</b> '}${esc(q[3])}</p><button type="button" class="qz-next" data-a="next">${i + 1 < Q.length ? 'Next' : 'See score'}</button>`;
  });
  draw();
})();
})();
