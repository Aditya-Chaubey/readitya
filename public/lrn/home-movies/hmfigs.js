/* lrn · No.37 · Home Movies — figures 9–17: white balance, aspect, steady hands, five shots,
 * clap sync, Kuleshov, grade lab, Ira's reel, quiz. Shares helpers from hm.js via window.__hm. */
(() => {
'use strict';
const { $, $$, RM, clamp, lerp, TAU, ease, seeded, C, F, fnt, mk, loop, once, tween, segs, label, osd, loadImg, coverRect, grain, scanlines, dateStamp, grade } = window.__hm;

/* ════ FIG 9: what colour is white? ════ */
(() => {
  const o = mk('f8cv', { mh: 340 }), rd = $('#f8-read'); let im = null;
  const LIGHT = [ { n: 'midday sun', k: 5600, m: [1, 1, 1] }, { n: 'open shade', k: 7500, m: [.84, .95, 1.16] }, { n: 'a tungsten bulb', k: 2800, m: [1.3, 1, .6] }, { n: 'a tube light', k: 4300, m: [.95, 1.09, .95] }, { n: 'sunset', k: 3300, m: [1.22, .98, .7] } ];
  const CAM = { out: [1, 1, 1], in: [1.3, 1, .6] };
  let li = 2, cam = 'auto';
  segs('f8-light', v => { li = +v; o.draw(); }); segs('f8-cam', v => { cam = v; o.draw(); });
  loadImg('thali').then(x => { im = x; o.draw(); });
  function mult() {
    const l = LIGHT[li].m; let a;
    if (cam === 'push') a = l; else if (cam === 'auto') { const keep = li === 2 || li === 4 ? .38 : .15; a = l.map((v, j) => lerp(1, v, 1 - keep)); } else a = CAM[cam];
    const m = l.map((v, j) => v / a[j]); const y = .299 * m[0] + .587 * m[1] + .114 * m[2]; return m.map(v => v / y);
  }
  o.draw = () => {
    const { c, W, H, sm } = o; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (!im) return;
    const m = mult(); const g = grade(im, null, Math.round(W * .7), Math.round(H * .7), { mul: m }); c.drawImage(g, 0, 0, W, H);
    // white card
    const cw = sm ? 70 : 110, ch = cw * .7, cx = W - cw - 16, cy = 16; const wc = m.map(v => clamp(Math.round(232 * v), 0, 255));
    c.fillStyle = `rgb(${wc[0]},${wc[1]},${wc[2]})`; c.fillRect(cx, cy, cw, ch); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.strokeRect(cx, cy, cw, ch);
    osd(c, 'WHITE CARD', cx + cw / 2, cy + ch + 20, sm ? 16 : 19, '#fff', 'center');
    osd(c, ({ auto: 'AWB', out: '☀ OUTDOOR', in: '💡 INDOOR', push: 'ONE PUSH' })[cam].replace('💡 ', '').replace('☀ ', ''), 16, H - 16, sm ? 20 : 24);
    const cast = m[0] - m[2]; const tone = cast > .45 ? 'strongly orange' : cast > .1 ? 'warm' : cast < -.4 ? 'strongly blue' : cast < -.1 ? 'cool' : (m[1] > 1.04 ? 'slightly green' : 'neutral');
    const L = LIGHT[li];
    let t = `Under ${L.n} (about ${L.k.toLocaleString('en-IN')} K) with ${cam === 'auto' ? 'AUTO' : cam === 'out' ? 'OUTDOOR' : cam === 'in' ? 'INDOOR' : 'ONE PUSH'}, the picture comes out <b>${tone}</b>. `;
    if (cam === 'push') t += 'ONE PUSH measured this exact light from white paper, so white is white. Accurate, and locked.';
    else if (cam === 'auto') t += li === 2 || li === 4 ? 'AUTO corrects most of the cast but leaves some warmth, and it may change its mind mid-shot.' : 'AUTO gets close here, but it re-guesses constantly as the frame changes.';
    else if (cam === 'out' && (li === 2 || li === 4)) t += '<b>This is the nostalgic look</b>: golden, warm, like a 1990s home video. Use it on purpose.';
    else if (cam === 'in' && li !== 2) t += 'Indoor balance in daylight turns everything <b>cold blue</b>: useful for night-like scenes, otherwise a mistake.';
    else if (cam === 'out' && li === 1) t += 'Shade is lit by blue sky, so OUTDOOR leaves it cool. Fine for a sombre mood; warm it in the grade if not.';
    else if (cam === 'out' && li === 3) t += 'Tube lights lean green. Use ONE PUSH, as Sony suggests for fluorescent light.';
    else t += 'A good match for this light.';
    rd.innerHTML = t;
  };
  o.draw();
})();

/* ════ FIG 10: choose your shape ════ */
(() => {
  const o = mk('f9cv', { mh: 400 }), rd = $('#f9-read'), th = $('#f9-thirds'); let im = null, ar = 1.3333, ox = .5, oy = .5, drag = null;
  loadImg('kids').then(x => { im = x; o.draw(); });
  segs('f9-seg', v => { ar = +v; o.draw(); }); th.addEventListener('change', () => o.draw());
  const names = { 1.3333: '4:3', 1.7778: '16:9', 2.39: '2.39:1', 1: '1:1', 0.8: '4:5', 0.5625: '9:16' };
  function rects() { const { W, H } = o; const fh = Math.min(H - 20, (W - 20) * 9 / 16), fw = fh * 16 / 9, fx = (W - fw) / 2, fy = (H - fh) / 2; let cw, ch; if (ar <= 16 / 9) { ch = fh; cw = ch * ar; } else { cw = fw; ch = cw / ar; } const cx = fx + (fw - cw) * ox, cy = fy + (fh - ch) * oy; return { fx, fy, fw, fh, cx, cy, cw, ch }; }
  o.draw = () => {
    const { c, W, H } = o; c.fillStyle = '#0d0a10'; c.fillRect(0, 0, W, H); if (!im) return; const r = rects();
    const [sx, sy, sw, sh] = coverRect(im.naturalWidth, im.naturalHeight, r.fw, r.fh, .5, .6); c.drawImage(im, sx, sy, sw, sh, r.fx, r.fy, r.fw, r.fh);
    c.fillStyle = 'rgba(13,10,16,.78)'; c.fillRect(r.fx, r.fy, r.fw, r.cy - r.fy); c.fillRect(r.fx, r.cy + r.ch, r.fw, r.fy + r.fh - r.cy - r.ch); c.fillRect(r.fx, r.cy, r.cx - r.fx, r.ch); c.fillRect(r.cx + r.cw, r.cy, r.fx + r.fw - r.cx - r.cw, r.ch);
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(r.cx + 1, r.cy + 1, r.cw - 2, r.ch - 2);
    if (th.checked) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); for (let k = 1; k < 3; k++) { c.moveTo(r.cx + r.cw * k / 3, r.cy); c.lineTo(r.cx + r.cw * k / 3, r.cy + r.ch); c.moveTo(r.cx, r.cy + r.ch * k / 3); c.lineTo(r.cx + r.cw, r.cy + r.ch * k / 3); } c.stroke(); }
    osd(c, names[ar] || '', r.cx + 12, r.cy + 28, 24);
    const pct = Math.round(r.cw * r.ch / (r.fw * r.fh) * 100);
    rd.innerHTML = `<b>${names[ar]}</b> keeps <b>${pct}%</b> of the 16:9 frame. ` + ({ '4:3': 'The shape of old television: it reads as "retro" instantly and suits faces and portraits. Shooting it in camera (WIDE SELECT → 4:3) uses every pixel.', '16:9': 'Today\'s standard, and the SX22\'s default. Flexible and more cinematic, with room for crops later.', '2.39:1': 'The ultra-wide cinema "letterbox". Dramatic, but it throws away a quarter of your already-scarce SD pixels. Use it for landscapes and wide scenes.', '1:1': 'Square, like an old Instagram post. Intimate, and it centres attention.', '4:5': 'The tall feed format. Fine for posting a clip, but a lot of the frame goes.', '9:16': 'A phone reel. Cropping SD 16:9 down to this leaves under a third of the picture: it\'ll look very soft. Shoot 4:3 and pillarbox instead.' })[names[ar]];
  };
  const pt = e => { const r = o.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  o.cv.addEventListener('pointerdown', e => { drag = { p: pt(e), ox, oy }; o.cv.setPointerCapture(e.pointerId); });
  o.cv.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e), r = rects(); const mx = r.fw - r.cw, my = r.fh - r.ch; if (mx > 1) ox = clamp(drag.ox + (x - drag.p[0]) / mx, 0, 1); if (my > 1) oy = clamp(drag.oy + (y - drag.p[1]) / my, 0, 1); o.draw(); });
  ['pointerup', 'pointercancel'].forEach(ev => o.cv.addEventListener(ev, () => drag = null));
  o.cv.style.cursor = 'grab'; o.draw();
})();

/* ════ FIG 11: steady hands ════ */
(() => {
  const o = mk('f10cv', { mh: 440 }), rg = $('#f10-z'), ss = $('#f10-ss'), rd = $('#f10-read'); let im = null, st = 1, T = 0;
  const BASE = [1, .42, .18, .03], NAME = ['one hand, arm out', 'two hands, elbows tucked in', 'braced against a wall', 'on a beanbag or tripod'];
  loadImg('punesunset').then(x => { im = x; });
  segs('f10-seg', v => { st = +v; });
  const r = seeded(91), ph = Array.from({ length: 8 }, () => r() * TAU), fr = [.7, 1.3, 2.9, 5.3, .9, 1.7, 3.7, 6.1];
  const wob = (t, ax) => { let s = 0; for (let k = 0; k < 4; k++) s += Math.sin(t * fr[k + ax * 4] * TAU * .5 + ph[k + ax * 4]) / (k + 1.2); return s * .55; };
  const amp = () => BASE[st] * (ss.checked ? .45 : 1) * +rg.value * .0028;
  o.draw = () => {
    const { c, W, H, sm } = o; c.fillStyle = '#0d0a10'; c.fillRect(0, 0, W, H); const a = amp(), z = +rg.value;
    // left: the shot
    const vw = sm ? W - 24 : W * .52, vh = sm ? H * .5 : H - 24, vx = 12, vy = 12;
    if (im) { const s = Math.pow(z, .45), [bx, by, bw, bh] = coverRect(im.naturalWidth, im.naturalHeight, vw, vh, .5, .55), cw = bw / s, ch = bh / s; const dx = wob(T, 0) * a * bw, dy = wob(T, 1) * a * bh; const sx = clamp(bx + (bw - cw) / 2 + dx, 0, im.naturalWidth - cw), sy = clamp(by + (bh - ch) * .55 + dy, 0, im.naturalHeight - ch); c.drawImage(im, sx, sy, cw, ch, vx, vy, vw, vh); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(vx + vw / 2 - 12, vy + vh / 2); c.lineTo(vx + vw / 2 + 12, vy + vh / 2); c.moveTo(vx + vw / 2, vy + vh / 2 - 12); c.lineTo(vx + vw / 2, vy + vh / 2 + 12); c.stroke();
    osd(c, `${z}×`, vx + vw - 12, vy + vh - 12, 22, '#fff', 'right'); if (ss.checked) osd(c, '((·))', vx + 12, vy + 28, 20);
    // right: trace of frame centre over the last five seconds
    const tx = sm ? 12 : vx + vw + 18, ty = sm ? vy + vh + 14 : 12, tw = sm ? W - 24 : W - tx - 12, thh = sm ? H - ty - 12 : H - 24;
    c.fillStyle = '#17121c'; c.fillRect(tx, ty, tw, thh); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(tx + tw * k / 4, ty); c.lineTo(tx + tw * k / 4, ty + thh); c.moveTo(tx, ty + thh * k / 4); c.lineTo(tx + tw, ty + thh * k / 4); c.stroke(); }
    const scale = Math.min(tw, thh) * 10; c.strokeStyle = C.rec; c.lineWidth = 1.8; c.beginPath();
    for (let k = 0; k <= 200; k++) { const t = T - 5 + k / 40, x = tx + tw / 2 + clamp(wob(t, 0) * a * scale, -tw / 2 + 4, tw / 2 - 4), y = ty + thh / 2 + clamp(wob(t, 1) * a * scale, -thh / 2 + 4, thh / 2 - 4); k ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); c.font = `400 18px ${F.osd}`; c.fillStyle = C.ax; c.fillText('FRAME CENTRE · LAST 5 s', tx + 10, ty + 22);
    const pct = a * 1.1 * 100;
    rd.innerHTML = `Holding the camera <b>${NAME[st]}</b> at <b>${z}×</b>${ss.checked ? ' with SteadyShot' : ''}, the picture wobbles by about <b>${pct < .1 ? 'almost nothing' : pct.toFixed(pct < 1 ? 2 : 1) + '% of the frame width'}</b>. ` + (pct < .3 ? 'That reads as rock-steady: a calm, cinematic shot.' : pct < 1.5 ? 'Gentle handheld float: it reads as human, not shaky.' : pct < 5 ? 'Noticeably shaky. Brace yourself or zoom out.' : 'Seasick. Nobody will watch this for long.');
  };
  [rg, ss].forEach(e => e.addEventListener('input', o.draw));
  loop(o.cv, (t, dt) => { T += dt * (RM ? .2 : 1); $('#f10-zo').textContent = rg.value + '×'; o.draw(); }); o.draw();
})();

/* ════ FIG 12: five shots of chai ════ */
(() => {
  const o = mk('f11cv', { mh: 300 }), rd = $('#f11-read'), bin = $('#f11-bin'), strip = $('#f11-strip'); let im = null, seq = [], playing = false, cur = -1;
  const SHOTS = [ { k: 'hands', n: 'Hands', crop: [1020, 470, 380, 285] }, { k: 'face', n: 'Face', crop: [960, 60, 290, 218] }, { k: 'wide', n: 'Wide', crop: [0, 0, 1800, 1247] }, { k: 'ots', n: 'Over the shoulder', crop: [1060, 700, 360, 270] }, { k: 'odd', n: 'Unusual angle', crop: [0, 470, 560, 420] } ];
  loadImg('chai').then(x => { im = x; SHOTS.forEach((s, j) => { const b = document.createElement('button'); b.type = 'button'; const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const cc = cv.getContext('2d'); const [cx, cy, cw, ch] = s.crop; const fit = coverRect(cw, ch, 160, 120); cc.drawImage(x, cx + fit[0], cy + fit[1], fit[2], fit[3], 0, 0, 160, 120); b.appendChild(cv); const sp = document.createElement('span'); sp.textContent = s.n; b.appendChild(sp); b.setAttribute('aria-label', 'Add shot: ' + s.n); b.addEventListener('click', () => { if (seq.length < 5 && !playing) { seq.push(j); upd(); } }); bin.appendChild(b); }); o.draw(); });
  function frame(c, W, H, j, alpha = 1) { const [cx, cy, cw, ch] = SHOTS[j].crop; const fit = coverRect(cw, ch, W, H); c.globalAlpha = alpha; c.drawImage(im, cx + fit[0], cy + fit[1], fit[2], fit[3], 0, 0, W, H); c.globalAlpha = 1; }
  o.draw = () => {
    const { c, W, H } = o; c.fillStyle = '#0d0a10'; c.fillRect(0, 0, W, H); if (!im) return;
    const j = cur >= 0 ? seq[cur] : (seq.length ? seq[seq.length - 1] : 2); frame(c, W, H, j); scanlines(c, W, H, .12);
    osd(c, cur >= 0 ? `SHOT ${cur + 1}/${seq.length} · ${SHOTS[j].n.toUpperCase()}` : seq.length ? 'READY · PRESS PLAY' : 'TAP THE SHOTS ABOVE', 16, 30, o.sm ? 20 : 24);
    if (cur >= 0) { c.fillStyle = C.rec; c.beginPath(); c.arc(W - 24, 22, 7, 0, TAU); c.fill(); }
  };
  function verdict() {
    if (seq.length < 3) return seq.length ? `Keep going: a sequence needs at least <b>three</b> different shots.` : 'Tap the shots above in the order you want to cut them.';
    const kinds = new Set(seq), dup = seq.some((v, k) => k && v === seq[k - 1]);
    if (kinds.size === 1) return `Five copies of the same shot: when you cut between them the picture just <b>jumps</b>. That's a recording, not a sequence.`;
    let t = `<b>${kinds.size} different shots</b> in ${seq.length}. `;
    t += SHOTS[seq[0]].k === 'wide' ? 'Opening wide is the classic establishing shot: clear, but conventional. ' : SHOTS[seq[0]].k === 'hands' || SHOTS[seq[0]].k === 'face' ? 'Opening close makes us curious; the wide shot then answers <em>where are we?</em> ' : 'An unusual opening, which can work as a hook. ';
    if (dup) t += 'Two identical shots back to back create a <b>jump cut</b>; separate them with a different size. ';
    if (!kinds.has(2)) t += 'There\'s no wide shot, so the viewer never learns where we are. ';
    if (kinds.size >= 4 && !dup && kinds.has(2)) t += 'That\'s a sequence an editor can cut smoothly in any order.';
    return t;
  }
  function upd() { strip.innerHTML = seq.length ? seq.map((j, k) => `<i>${k + 1}. ${SHOTS[j].n}</i>`).join('') : 'NO SHOTS YET'; rd.innerHTML = verdict(); o.draw(); }
  $('#f11-classic').addEventListener('click', () => { if (playing) return; seq = [0, 1, 2, 3, 4]; upd(); });
  $('#f11-clear').addEventListener('click', () => { if (playing) return; seq = []; cur = -1; upd(); });
  $('#f11-play').addEventListener('click', () => { if (playing || !seq.length || !im) return; playing = true; cur = 0; o.draw(); const step = () => { setTimeout(() => { cur++; if (cur >= seq.length) { cur = -1; playing = false; o.draw(); return; } o.draw(); step(); }, 1300); }; step(); });
  upd();
})();

/* ════ FIG 13: clap to sync ════ */
(() => {
  const o = mk('f13cv', { mh: 300 }), rg = $('#f13-off'), rd = $('#f13-read');
  const SR = 200, DUR = 8, CAM_CLAP = 2.0, PH_CLAP = 3.4, r = seeded(17);
  const talk = t => (t > 3.2 && t < 5.4) || (t > 5.9 && t < 7.6) ? .55 + .45 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 3.3)) : 0;
  const camW = Array.from({ length: SR * DUR }, (_, i) => { const t = i / SR; return clamp(.22 + .1 * r() + .08 * Math.sin(t * 40) + talk(t) * .28 + (Math.abs(t - CAM_CLAP) < .03 ? .95 : 0), 0, 1); });
  const phW = Array.from({ length: SR * (DUR + 2) }, (_, i) => { const t = i / SR; return clamp(.04 + .04 * r() + talk(t - (PH_CLAP - CAM_CLAP)) * .7 + (Math.abs(t - PH_CLAP) < .025 ? .98 : 0), 0, 1); });
  o.draw = () => {
    const { c, W, H, sm } = o, off = +rg.value / 1000; c.clearRect(0, 0, W, H);
    const X0 = sm ? 10 : 70, X1 = W - 10, sx = t => X0 + t / DUR * (X1 - X0), th = (H - 60) / 2;
    const track = (arr, y, col, shift, name) => { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(X0, y, X1 - X0, th); c.fillStyle = col; for (let i = 0; i < arr.length; i += 2) { const t = i / SR + shift; if (t < 0 || t > DUR) continue; const h = arr[i] * th * .48; c.fillRect(sx(t), y + th / 2 - h, Math.max(1, (X1 - X0) / (SR * DUR) * 2), h * 2); } if (!sm) { c.font = fnt(800, 12); c.fillStyle = C.ax; c.fillText(name, 8, y + th / 2 + 4); } else label(c, name, X0 + 4, y + 16, C.ax, 'left', 'rgba(13,10,16,.8)', 11); };
    track(camW, 14, C.teal, 0, 'CAMERA'); track(phW, 34 + th, C.amber, off, 'PHONE');
    const err = (PH_CLAP + off) - CAM_CLAP, ok = Math.abs(err) <= .02;
    c.strokeStyle = ok ? C.yellow : 'rgba(255,255,255,.35)'; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx(CAM_CLAP), 8); c.lineTo(sx(CAM_CLAP), H - 22); c.stroke(); c.setLineDash([]);
    c.font = `400 18px ${F.osd}`; c.fillStyle = C.ax; c.textAlign = 'center'; for (let s = 0; s <= DUR; s += 2) c.fillText(s + 's', clamp(sx(s), X0 + 10, X1 - 12), H - 4); c.textAlign = 'left';
    $('#f13-oo').textContent = (off > 0 ? '+' : '') + off.toFixed(2) + ' s';
    const ms = Math.round(err * 1000), fr = Math.abs(err) / .04;
    rd.innerHTML = ok ? `<b>In sync.</b> The two claps line up ${Math.abs(ms) < 5 ? "exactly" : "to within " + Math.abs(ms) + " ms"}, under half a frame at 25 fps. Now you can mute the camera's audio and use the clean phone recording under the picture.` : `The phone's clap is <b>${Math.abs(ms)} ms ${err > 0 ? 'late' : 'early'}</b>, about <b>${fr.toFixed(1)} frames</b> at 25 fps. ${fr < 2.5 ? 'Close: people start to notice when lips and voice drift more than a frame or two apart.' : 'Way off: voices would land visibly before or after the lips.'}`;
  };
  rg.addEventListener('input', o.draw);
  $('#f13-snap').addEventListener('click', () => { const a = +rg.value, b = -1400; tween(700, t => { rg.value = Math.round(lerp(a, b, ease(t)) / 10) * 10; o.draw(); }); });
  o.draw();
})();

/* ════ FIG 14: one face, three meanings ════ */
(() => {
  const o = mk('f12cv', { mh: 300 }), rd = $('#f12-read'); let face = null, objs = {}, sel = 'thali', phase = -1, playing = false;
  const READ = { thali: ['a full plate', 'hunger, or contentment'], rain: ['rain on glass', 'melancholy, waiting, memory'], kids: ['children playing', 'warmth, fondness, a smile that isn\'t there'], diya: ['a single lamp', 'prayer, grief, or peace'] };
  loadImg('face').then(x => { face = x; o.draw(); }); Object.keys(READ).forEach(k => loadImg(k).then(x => { objs[k] = x; }));
  segs('f12-seg', v => { sel = v; if (!playing) { phase = -1; o.draw(); rd.innerHTML = 'Press play to see the cut.'; } });
  o.draw = () => {
    const { c, W, H, sm } = o; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const src = phase === 1 ? objs[sel] : face; if (!src) return;
    const g = grade(src, null, Math.round(W * .5), Math.round(H * .5), { soft: true, lift: 12, warm: 10, sat: 88 }, 5); c.drawImage(g, 0, 0, W, H); scanlines(c, W, H, .12);
    osd(c, phase < 0 ? 'SHOT 1 · FACE' : `SHOT ${phase + 1} · ${phase === 1 ? READ[sel][0].toUpperCase() : 'THE SAME FACE'}`, 16, 30, sm ? 20 : 24);
    if (phase >= 0) { c.fillStyle = C.rec; c.beginPath(); c.arc(W - 24, 22, 7, 0, TAU); c.fill(); }
  };
  $('#f12-play').addEventListener('click', () => { if (playing || !face) return; playing = true; phase = 0; o.draw(); setTimeout(() => { phase = 1; o.draw(); setTimeout(() => { phase = 2; o.draw(); setTimeout(() => { playing = false; rd.innerHTML = `Face, then <b>${READ[sel][0]}</b>, then the face again. Many viewers now read <b>${READ[sel][1]}</b> into an expression that never changed. Try another middle shot. (The original experiment's footage is lost and modern replications are mixed, but editors rely on the effect every day.)`; }, 1900); }, 1900); }, 1900); });
  rd.innerHTML = 'Choose the middle shot, then press play.';
  o.draw();
})();

/* ════ FIG 15: the grade lab ════ */
(() => {
  const o = mk('f14cv', { mh: 340 }), rd = $('#f14-read'); let imgName = 'punesunset', im = null, pend = false;
  const S = ['lift', 'warm', 'sat', 'con', 'grain', 'hal'], K = ['soft', 'bleed', 'scan', 'vig', 'date'];
  const PRE = { clean: { lift: 0, warm: 0, sat: 100, con: 100, grain: 0, hal: 0 }, ira: { lift: 24, warm: 22, sat: 90, con: 96, grain: 10, hal: 30, soft: 1 }, dad: { lift: 10, warm: 42, sat: 112, con: 106, grain: 18, hal: 14, soft: 1, bleed: 1, date: 1 }, hi8: { lift: 32, warm: -28, sat: 76, con: 90, grain: 30, hal: 22, soft: 1, bleed: 1, scan: 1, vig: 1 }, much: { lift: 62, warm: 70, sat: 165, con: 132, grain: 85, hal: 85, soft: 1, bleed: 1, scan: 1, vig: 1, date: 1 } };
  const val = () => { const p = {}; S.forEach(k => p[k] = +$('#g-' + k).value); K.forEach(k => p[k] = $('#g-' + k).checked); return p; };
  function apply(name) { const p = PRE[name]; S.forEach(k => $('#g-' + k).value = p[k]); K.forEach(k => $('#g-' + k).checked = !!p[k]); req(); }
  segs('f14-img', v => { imgName = v; loadImg(v).then(x => { im = x; req(); }); });
  segs('f14-pre', v => apply(v));
  [...S.map(k => '#g-' + k), ...K.map(k => '#g-' + k)].forEach(s => $(s).addEventListener('input', () => { $$('#f14-pre button').forEach(b => b.classList.remove('on')); req(); }));
  function req() { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; o.draw(); }); }
  o.draw = () => {
    const { c, W, H } = o; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const p = val();
    S.forEach(k => $('#g-' + k + '-o').textContent = k === 'sat' || k === 'con' ? p[k] + '%' : (k === 'warm' && p[k] > 0 ? '+' : '') + p[k]);
    if (!im) return; const g = grade(im, null, Math.min(900, W), Math.min(900, W) * H / W, p, 13); c.drawImage(g, 0, 0, W, H);
    const fx = (p.lift > 45) + (Math.abs(p.warm) > 55) + (p.sat > 135 || p.sat < 40) + (Math.abs(p.con - 100) > 28) + (p.grain > 45) + (p.hal > 60) + p.soft + p.bleed + p.scan + p.vig + p.date;
    const n = K.filter(k => p[k]).length + S.filter(k => k === 'sat' || k === 'con' ? Math.abs(p[k] - 100) > 5 : Math.abs(p[k]) > 5).length;
    rd.innerHTML = n === 0 ? `<b>Straight from the camera.</b> Already soft and gentle. A grade's job is to give it one mood, not to fake its age.` : fx >= 8 ? `<b>Too much.</b> Every effect at once reads as a filter, not a memory. Real camcorder footage never had all of these together. Take most of them away.` : fx >= 5 ? `It's getting heavy. ${p.scan ? 'Scanlines belong on a TV screen, not in the picture. ' : ''}${p.grain > 45 ? 'The sensor already makes grain; this is a lot more. ' : ''}Try removing one effect at a time until it stops looking like an app.` : `<b>Nice.</b> ${p.lift > 10 ? 'Lifted blacks give a soft, printed feel. ' : ''}${p.warm > 10 ? 'The warmth reads as nostalgia. ' : p.warm < -10 ? 'Cool shadows give a dusky, wistful mood. ' : ''}${p.hal > 15 ? 'Halation glows gently round the brightest parts. ' : ''}${p.date ? 'Keep the date stamp honest: use the real date you shot it. ' : ''}`;
  };
  loadImg(imgName).then(x => { im = x; apply('ira'); });
})();

/* ════ FIG 16: Ajoba's Sunday (the reel) ════ */
(() => {
  const o = mk('f16cv', { mh: 320 }), rd = $('#f16-read'), btn = $('#f16-play'); let frames = null, playing = false, t0 = 0, T = 0;
  const SL = [ { img: 'mandai', cap: '7:30 · the Mandai', d: 'NOV 23 2026' }, { img: 'chai', crop: [1020, 470, 380, 285], cap: '8:15 · chai at the tapri', d: 'NOV 23 2026' }, { img: 'chai', crop: [960, 60, 290, 218], cap: '', d: 'NOV 23 2026' }, { img: 'kids', cap: 'goli in the lane', d: 'NOV 30 2026' }, { img: 'thali', cap: 'lunch by the window', d: 'NOV 30 2026' }, { img: 'diwali', cap: 'from Dad\'s card · Diwali 2014', d: 'OCT 23 2014' }, { img: 'kites', cap: 'kite afternoon', d: 'NOV 16 2026' }, { img: 'punesunset', cap: '5:40 · the terrace', d: 'DEC  1 2026' }, { img: 'diya', cap: 'the diya at dusk', d: 'DEC  1 2026' } ];
  const SEC = 2.6, TOTAL = SL.length * SEC;
  async function build() { const { W, H } = o; const P = { lift: 24, warm: 22, sat: 90, con: 96, grain: 0, hal: 30, soft: 1 }; frames = []; for (const s of SL) { const im = await loadImg(s.img); frames.push(im ? grade(im, s.crop ? (() => { const [cx, cy, cw, ch] = s.crop; const f = coverRect(cw, ch, W, H); return [cx + f[0], cy + f[1], f[2], f[3]]; })() : null, Math.min(800, W * 1.05), Math.min(800, W * 1.05) * H / W, s.img === 'diwali' ? { ...P, warm: 40, sat: 105, bleed: 1 } : P, 21) : null); } }
  o.draw = () => {
    const { c, W, H, sm } = o; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (!frames) { osd(c, 'PRESS PLAY', W / 2, H / 2, 34, '#fff', 'center'); return; }
    const tt = playing ? T : 0, k = Math.min(SL.length - 1, Math.floor(tt / SEC)), lt = tt - k * SEC, f = frames[k];
    if (f) { const z = 1 + lt / SEC * .04, dw = W * z, dh = H * z; c.drawImage(f, (W - dw) / 2 + Math.sin(T * 1.3) * 1.5, (H - dh) / 2 + Math.cos(T * 1.1) * 1.5, dw, dh); }
    grain(c, W, H, .12, T, .05); scanlines(c, W, H, .1);
    const fade = playing ? Math.min(1, tt / .9, (TOTAL - tt) / 1.1) : 1; if (fade < 1) { c.fillStyle = `rgba(0,0,0,${1 - Math.max(0, fade)})`; c.fillRect(0, 0, W, H); }
    if (k === 0 && lt < 2.2 && playing) { c.font = `400 ${sm ? 26 : 44}px ${F.disp}`; c.fillStyle = `rgba(247,241,230,${Math.min(1, lt / .6)})`; c.textAlign = 'center'; c.fillText("AJOBA'S SUNDAY", W / 2, H * .5); c.textAlign = 'left'; }
    else if (SL[k].cap) { c.font = `400 ${sm ? 22 : 30}px ${F.hand}`; c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.9)'; c.shadowBlur = 6; c.fillText(SL[k].cap, sm ? 14 : 24, H - (sm ? 16 : 26)); c.shadowBlur = 0; }
    dateStamp(c, W, H, SL[k].d);
    if (playing && Math.floor(T * 1.6) % 2 === 0) { c.fillStyle = C.rec; c.beginPath(); c.arc(24, 24, 7, 0, TAU); c.fill(); osd(c, '▶ PLAY', 38, 31, 24); }
  };
  btn.addEventListener('click', async () => { if (playing) { playing = false; btn.textContent = '▶ Play'; o.draw(); return; } if (!frames) { btn.textContent = 'Loading…'; await build(); } playing = true; T = 0; btn.textContent = '■ Stop'; });
  loop(o.cv, (t, dt) => { if (!playing) return; T += dt; if (T >= TOTAL) { playing = false; btn.textContent = '▶ Play again'; } o.draw(); });
  const ofit = o.fit; o.fit = () => { ofit(); if (frames) { frames = null; build().then(() => o.draw()); } };
  rd.innerHTML = 'Nine shots, about 2.6 seconds each, with the fade in and out Ira added in the edit. Notice that the 2014 Diwali clip from her father\'s card sits comfortably among the new ones: <b>same camera, same character</b>.';
  o.draw();
})();

/* ════ FIG 17: quiz ════ */
(() => {
  const Q = [
    { q: 'Your camcorder footage looks grainy and blotchy. What will help most?', o: ['A noise-reduction filter in the edit', 'Much more light on the scene', 'Switching REC MODE to LP'], a: 1, w: 'A tiny 1/8-inch sensor adds gain when light is short, and gain brings noise. More light fixes the cause. LP mode makes things worse.' },
    { q: 'Why does a paused clip show comb-like stripes on moving edges?', o: ['The file is interlaced: two fields, 1/50 s apart', 'The memory card is failing', 'The lens is dirty'], a: 0, w: 'Odd and even lines are captured a fiftieth of a second apart. Deinterlace in the edit to 50p or 25p.' },
    { q: 'Ajoba looks thin in one app and normal in another. Why?', o: ['The first app ignores the stretched pixel shape', 'The camera recorded at the wrong resolution', 'The file is corrupted'], a: 0, w: 'SD stores 720 × 576 pixels that should be shown wider (about 1024 × 576 for 16:9). An app that ignores pixel aspect squashes the picture.' },
    { q: 'You want a tighter shot of a kite flyer. The best move is…', o: ['Zoom to 60× and hold your breath', 'Turn on digital zoom', 'Walk closer and stay near the wide end'], a: 2, w: 'At full zoom the lens lets in about a tenth of the light and magnifies every shake. Zoom with your feet.' },
    { q: 'Which setting gives golden, nostalgic colour under indoor bulbs?', o: ['WHITE BAL. → OUTDOOR', 'WHITE BAL. → INDOOR', 'WHITE BAL. → ONE PUSH'], a: 0, w: 'Daylight balance under warm bulbs leaves the warmth in. INDOOR and ONE PUSH would neutralise it.' },
    { q: 'The SX22 has no microphone socket. How do you get clean dialogue?', o: ['Turn on BLT-IN ZOOM MIC', 'Record on a phone near the speaker and clap to sync', 'Set MICREF LEVEL to LOW'], a: 1, w: 'A phone close to the subject records far cleaner voices. One clap gives a spike in both tracks to line them up.' },
    { q: 'Rosenblum\'s five shots for any action are hands, face, wide, over-the-shoulder and…', o: ['A slow zoom', 'A fade to black', 'An unusual angle'], a: 2, w: 'One unusual angle gives the editor something fresh. Five shots of one action cut together smoothly in many orders.' },
    { q: 'Your first grade stacks VHS, grain, scanlines and a light leak. The fix?', o: ['Take most of them away', 'Add halation too', 'Raise saturation'], a: 0, w: 'Don\'t add what the camera already gave you. Lift the blacks, warm slightly, ease saturation, and stop.' }
  ];
  const el = $('#quiz'); let score = 0, done = 0;
  el.innerHTML = Q.map((x, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${x.q}</p><div class="opts">${x.o.map((t, j) => `<button type="button" data-j="${j}">${t}</button>`).join('')}</div><div class="why">${x.w}</div></div>`).join('') + '<p class="qz-score" id="qz-score" aria-live="polite"></p>';
  $$('.qz', el).forEach(d => { const i = +d.dataset.i; $$('button', d).forEach(b => b.addEventListener('click', () => { if (d.classList.contains('done')) return; const j = +b.dataset.j; d.classList.add('done'); $$('button', d).forEach((x, k) => { x.disabled = true; if (k === Q[i].a) x.classList.add('right'); }); if (j === Q[i].a) score++; else b.classList.add('wrong'); done++; $('#qz-score').textContent = done === Q.length ? `SCORE ${score}/${Q.length} · ${score >= 7 ? 'READY TO SHOOT' : score >= 5 ? 'NEARLY THERE' : 'REWIND AND TRY AGAIN'}` : `${score}/${done} SO FAR`; })); });
})();

})();
