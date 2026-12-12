/* lrn · No.40 · The Persuasion Machine
 * pmfigs.js: figures 10–18. Shared helpers come from window.__pm (pm.js).
 */
(() => {
'use strict';
const P = window.__pm; if (!P) return;
const { $, $$, RM, esc, clamp, lerp, TAU, ease, seeded, C, F, fnt, mk, ptr, drag, once, tween, flash, segBind, rr, grid, label, dashed, line, fitText, halftone, burst } = P;

/* ════ FIG 10 · build the memory web ════ */
(() => {
  const o = mk('cepcv', { mh: 420 }); if (!o) return; const rd = $('#cep-read'), box = $('#cep-chips');
  // [name, share of a month's coffee moments]
  const CEP = [['6 a.m. wake-up', .3], ['Weekend breakfast', .15], ['Working from home', .15], ['3 p.m. slump', .12], ['Guests at home', .1], ['Monsoon evenings', .08], ['Homesick', .05], ['Gift for parents', .05]];
  let on = CEP.map(() => true), S = CEP.map(() => 0);
  const strength = u => 1 - Math.exp(-.03 * u);
  function model() { const k = on.filter(Boolean).length, u = k ? 100 / k : 0; const s = on.map(x => x ? strength(u) : 0); const avail = s.reduce((a, v, i) => a + CEP[i][1] * v * v, 0); return { s, avail, k }; }
  box.innerHTML = CEP.map((c, i) => `<button type="button" class="on" data-i="${i}">${esc(c[0])} · ${Math.round(c[1] * 100)}%</button>`).join('');
  $$('button', box).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; on[i] = !on[i]; b.classList.toggle('on', on[i]); anim(); read(); }));
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); halftone(c, 0, 0, W, H, 'rgba(255,255,255,.025)', 9, 1);
    const cx = W / 2, cy = H * .46, R = Math.min(W * (sm ? .34 : .34), H * .33);
    CEP.forEach((cp, i) => { const a = -Math.PI / 2 + i / CEP.length * TAU, x = cx + Math.cos(a) * R * (sm ? 1 : 1.25), y = cy + Math.sin(a) * R, s = S[i];
      if (s > .01) { c.strokeStyle = `rgba(242,168,29,${.25 + .75 * s})`; c.lineWidth = 1 + s * 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); }
      const r = 10 + cp[1] * (sm ? 60 : 80); c.fillStyle = on[i] ? 'rgba(25,180,230,.9)' : 'rgba(255,255,255,.1)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      c.font = fnt(700, sm ? 10.5 : 12.5); c.fillStyle = on[i] ? C.ink : C.mute; c.textAlign = 'center'; const words = cp[0].split(' '), half = Math.ceil(words.length / 2); [words.slice(0, half).join(' '), words.slice(half).join(' ')].filter(Boolean).forEach((t, k) => c.fillText(t, x, y + r + 14 + k * 13));
      if (s > .01) { c.font = fnt(400, 10, F.mono); c.fillStyle = C.y; c.fillText(Math.round(s * 100) + '%', lerp(cx, x, .55), lerp(cy, y, .55) - 6); } });
    c.fillStyle = C.turm; c.beginPath(); c.arc(cx, cy, sm ? 34 : 42, 0, TAU); c.fill(); c.fillStyle = C.brown; c.font = fnt(400, sm ? 17 : 21, F.disp); c.textAlign = 'center'; c.fillText('DAVARA', cx, cy + 7);
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('line thickness = link strength · bubble size = how common the moment is', 10, H - 8);
  };
  function anim() { const T = model().s, F0 = S.slice(); tween(600, k => { S = F0.map((v, i) => lerp(v, T[i], ease(k))); o.draw(); }); }
  function read() { const m = model(), pct = Math.round(m.avail * 100), big = on[0] && m.k <= 3;
    rd.innerHTML = !m.k ? 'Pick at least one moment.' : m.k >= 6 ? `Spread across <b>${m.k}</b> moments, each link gets only a sliver of Ira's budget and stays weak. Davara comes to mind in about <b>${pct}%</b> of coffee moments. Now switch most of them off and keep two or three of the big ones.` : `<b>${m.k}</b> ${m.k === 1 ? 'moment' : 'moments'}, links at <b>${Math.round(m.s.find(Boolean) * 100)}%</b> strength: Davara comes to mind in about <b>${pct}%</b> of coffee moments. ${big ? 'Strong links on frequent moments win. A weak link is rarely retrieved, because a rival\'s stronger one gets there first.' : on[0] ? 'Good. Is every moment you picked a common one?' : 'You left out 6 a.m., the most common coffee moment of all.'} With a bigger budget, a brand can afford to own more doors.`; }
  o.draw(); read(); once(o.cv, anim, .5);
})();

/* ════ FIG 11 · find the empty space ════ */
(() => {
  const o = mk('mapcv', { mh: 440 }); if (!o) return; const rd = $('#map-read');
  // x: instant & convenient (0) → traditional brewed (1); y: mild (0) → strong (1)
  const BR = [['Instant giant', .14, .42, 38], ['Budget instant', .08, .62, 16], ['Café-chain beans', .62, .32, 12], ['Single-origin estate', .86, .28, 7], ['Supermarket filter blend', .7, .58, 14], ['Cold-brew startup', .45, .16, 4]];
  const WANT = [['Quick and easy', .14, .45, .2, 1], ['Gourmet and smooth', .8, .28, .14, .55], ['Strong, like home', .84, .84, .13, .7]];
  const ira = { x: .32, y: .7 };
  function geo() { const { W, H, sm } = o; const X0 = sm ? 26 : 40, X1 = W - 14, Y0 = 16, Y1 = H - 36; return { X0, X1, Y0, Y1, sx: v => lerp(X0, X1, v), sy: v => lerp(Y1, Y0, v), iv: (x, y) => [clamp((x - X0) / (X1 - X0), 0, 1), clamp((Y1 - y) / (Y1 - Y0), 0, 1)] }; }
  const g2 = (x, y, cx, cy, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
  function score(x, y) { const want = WANT.reduce((a, w) => a + w[4] * g2(x, y, w[1], w[2], w[3]), 0), comp = BR.reduce((a, b) => a + b[3] / 20 * g2(x, y, b[1], b[2], .1), 0); return { want, comp, s: want / (1 + 2.2 * comp) }; }
  o.draw = () => { const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    WANT.forEach(([n, x, y, s, w]) => { const r = s * (g.X1 - g.X0) * 1.6, gr = c.createRadialGradient(g.sx(x), g.sy(y), 0, g.sx(x), g.sy(y), r); gr.addColorStop(0, `rgba(53,194,138,${.32 * w})`); gr.addColorStop(1, 'rgba(53,194,138,0)'); c.fillStyle = gr; c.fillRect(g.sx(x) - r, g.sy(y) - r, r * 2, r * 2); c.font = fnt(600, sm ? 12 : 14, F.hand); c.fillStyle = '#7fe0b6'; c.textAlign = 'center'; c.fillText(n, g.sx(x), g.sy(y) + s * (g.Y1 - g.Y0) * (y > .6 ? .55 : 1.1)); });
    dashed(c, g.sx(.5), g.Y0, g.sx(.5), g.Y1, 'rgba(255,255,255,.18)'); dashed(c, g.X0, g.sy(.5), g.X1, g.sy(.5), 'rgba(255,255,255,.18)');
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('← instant, convenient', g.X0, g.Y1 + 18); c.textAlign = 'right'; c.fillText('traditional, brewed →', g.X1, g.Y1 + 18);
    c.save(); c.translate(12, (g.Y0 + g.Y1) / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('mild ← → strong', 0, 0); c.restore();
    BR.forEach(([n, x, y, sh]) => { const r = 6 + Math.sqrt(sh) * (sm ? 3.2 : 4.5); c.fillStyle = 'rgba(25,180,230,.7)'; c.beginPath(); c.arc(g.sx(x), g.sy(y), r, 0, TAU); c.fill(); c.font = fnt(600, sm ? 10 : 11.5); c.fillStyle = C.ink; c.textAlign = 'center'; c.fillText(n, g.sx(x), g.sy(y) - r - 5); });
    const x = g.sx(ira.x), y = g.sy(ira.y); c.fillStyle = C.turm; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke(); label(c, 'Davara', x + 16, y + 4, C.y);
    const sc = score(ira.x, ira.y).s, bw = sm ? 90 : 140; const ox = g.X0 + 96; c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, ox, g.Y0, bw, 12, 6); c.fill(); c.fillStyle = C.y; rr(c, ox, g.Y0, bw * clamp(sc / .55, 0, 1), 12, 6); c.fill(); c.font = fnt(400, 10, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('opportunity', g.X0 + 8, g.Y0 + 10);
  };
  function read() { const { want, comp, s } = score(ira.x, ira.y);
    rd.innerHTML = s > .42 ? '<b>An open space people actually want.</b> Strong, traditional coffee is a real demand, and nobody owns it clearly. This is where Ira plants her flag: "Strong like home".' : want > .45 && comp > .3 ? '<b>Lots of demand, lots of rivals.</b> Big brands already own this space in people\'s heads. Ira would be one more voice, and the smallest.' : want < .12 ? '<b>Empty, but for a reason.</b> There\'s no competition here because almost nobody wants this combination. An empty space only matters if customers are standing in it.' : 'Some demand, some competition. Keep dragging: look for a green glow with no big blue bubbles.'; }
  drag(o, p => { const g = geo(); [ira.x, ira.y] = g.iv(p.x, p.y); o.draw(); read(); return true; }, p => { const g = geo(); [ira.x, ira.y] = g.iv(p.x, p.y); o.draw(); read(); });
  o.draw(); read();
})();

/* ════ FIG 12 · the name sound lab ════ */
(() => {
  const o = mk('namecv', { mh: 320 }); if (!o) return; const rd = $('#nm-read'), inp = $('#nm-in'), bk = $('#bk-opts');
  function shape(c, x, y, r, kind, col) { c.fillStyle = col; c.beginPath(); if (kind === 'kiki') { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, rr2 = i % 2 ? r * .38 : r * (i % 4 === 0 ? 1 : .8); c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } } else { for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, rr2 = r * (.78 + .16 * Math.sin(a * 5)); c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } } c.closePath(); c.fill(); }
  bk.innerHTML = ['bouba', 'kiki'].map(k => `<button type="button" class="sym" data-k="${k}" aria-label="${k === 'kiki' ? 'Spiky shape' : 'Rounded shape'}"><canvas width="128" height="128"></canvas></button>`).join('') + '<span style="align-self:center;font:600 14px var(--ui);color:rgba(251,245,234,.85)">← Which one is called <b style="color:var(--y)">"kiki"</b>?</span>';
  $$('button', bk).forEach(b => { const cv = $('canvas', b), c = cv.getContext('2d'); shape(c, 64, 64, 54, b.dataset.k, '#191521'); b.addEventListener('click', () => { const ok = b.dataset.k === 'kiki'; b.classList.add(ok ? 'right' : 'wrong'); $$('button', bk).forEach(x => x.disabled = true); bk.querySelector('span').innerHTML = ok ? 'You said the spiky one, like about <b style="color:var(--y)">9 in 10</b> people in most languages tested.' : 'You picked the round one. Around <b style="color:var(--y)">9 in 10</b> people, across many languages, call the spiky one kiki.'; }); });
  const BACK = 'oua', FRONT = 'ie', STOP = 'kptqxzc', SOFT = 'mlnrwvbh';
  function analyse(name) { const s = name.toLowerCase().replace(/[^a-z]/g, ''); if (!s) return null; const L = [...s];
    const n = k => L.filter(ch => k.includes(ch)).length, vow = n('aeiouy') || 1;
    const back = n(BACK) / vow, front = n(FRONT + 'y') / vow, stops = n(STOP) / L.length, soft = n(SOFT) / L.length;
    const round = clamp(.5 + .55 * (back - front) * .7 + .9 * (soft - stops), 0, 1);
    const rich = clamp(.5 + .6 * (back - front), 0, 1);
    const energy = clamp(.35 + 1.3 * stops + .4 * front - .3 * soft, 0, 1);
    let ease2 = 1; const clusters = s.match(/[^aeiouy]{3,}/g) || []; ease2 -= .22 * clusters.length; ease2 -= Math.max(0, L.length - 7) * .07; ease2 -= .12 * n('qxz'); if (/^([^aeiouy][aeiouy])+[^aeiouy]?$/.test(s)) ease2 += .1; const syl = (s.match(/[aeiouy]+/g) || []).length; if (syl > 3) ease2 -= .12 * (syl - 3); ease2 = clamp(ease2, 0, 1);
    return { round, rich, energy, ease: ease2 }; }
  let cur = analyse('Davara'), shown = { round: .5, rich: .5, energy: .5, ease: .5 }, nm = 'Davara';
  const SC = [['round', 'Spiky', 'Round'], ['rich', 'Light, small', 'Rich, full'], ['energy', 'Calm', 'Energetic'], ['ease', 'Hard to say', 'Easy to say']];
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); halftone(c, 0, 0, W, H, 'rgba(255,255,255,.025)', 9, 1);
    const nw = W < 480, sx = sm ? 0 : W * .3, X0 = nw ? 16 : sx + (sm ? 88 : 100), X1 = W - (nw ? 16 : sm ? 80 : 96);
    if (!sm) { c.font = fnt(400, Math.min(58, 460 / Math.max(4, nm.length)), F.disp); c.fillStyle = C.y; c.textAlign = 'center'; c.fillText(nm.toUpperCase(), W * .15, H * .5 + 10); shape(c, W * .15, H * .5 + 66, 22, shown.round > .5 ? 'bouba' : 'kiki', 'rgba(255,46,136,.6)'); }
    SC.forEach(([k, a, b], i) => { const y = (sm ? 40 : 44) + i * (sm ? 66 : 62); c.font = fnt(600, sm ? 11 : 12.5); c.fillStyle = C.ax; if (nw) { c.textAlign = 'left'; c.fillText(a, X0, y - 13); c.textAlign = 'right'; c.fillText(b, X1, y - 13); } else { c.textAlign = 'right'; c.fillText(a, X0 - 10, y + 5); c.textAlign = 'left'; c.fillText(b, X1 + 10, y + 5); }
      c.fillStyle = 'rgba(255,255,255,.1)'; rr(c, X0, y - 5, X1 - X0, 10, 5); c.fill(); const v = shown[k], x = lerp(X0, X1, v); const gr = c.createLinearGradient(X0, 0, X1, 0); gr.addColorStop(0, C.c); gr.addColorStop(1, C.m); c.fillStyle = gr; rr(c, X0, y - 5, (X1 - X0) * v, 10, 5); c.fill(); c.fillStyle = C.ink; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); });
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('rule-of-thumb scores from sound patterns · playful, not a measurement', sm ? 6 : X0, H - 8);
  };
  function test(v) { nm = (v || inp.value || '').trim().slice(0, 16) || 'Davara'; inp.value = nm; cur = analyse(nm); if (!cur) return; const F0 = { ...shown }; tween(600, k => { SC.forEach(([q]) => shown[q] = lerp(F0[q], cur[q], ease(k))); o.draw(); }); read(); }
  function read() { const r = cur, w = (v, a, b) => v > .6 ? a : v < .4 ? b : 'in between';
    rd.innerHTML = `<b>${esc(nm)}</b> sounds ${w(r.round, 'round and soft', 'sharp and spiky')}, ${w(r.rich, 'rich and full', 'light and small')}, ${w(r.energy, 'energetic', 'calm')}, and is ${r.ease > .75 ? 'easy' : r.ease > .5 ? 'fairly easy' : 'hard'} to say. ${r.round > .6 && r.rich > .6 ? 'Good sounds for something warm, creamy or comforting, like coffee, chocolate or butter.' : r.energy > .6 && r.round < .45 ? 'Good sounds for something fast, crisp or technical, like an app, a soda or a sports drink.' : 'A neutral sound: the name will take its meaning from the brand around it.'}`; }
  $('#nm-go').addEventListener('click', () => test());
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') test(); });
  segBind('#nm-pre', v => test(v));
  o.draw(); once(o.cv, () => test('Davara'), .5);
})();

/* ════ FIG 13 · the option nobody buys ════ */
(() => {
  const o = mk('decoycv', { mh: 520 }); if (!o) return; const rd = $('#dc-read');
  const EC = { with: [['Web only · $59', 16], ['Print only · $125', 0], ['Print + web · $125', 84]], without: [['Web only · $59', 68], ['Print + web · $125', 32]] };
  const DV = { with: [['250 g a month · ₹449', 46], ['500 g a month · ₹899', 4], ['1 kg a month · ₹1,549', 50]], without: [['250 g a month · ₹449', 70], ['1 kg a month · ₹1,549', 30]] };
  let mode = 'with', k = 1, prevMode = 'with';
  const val = (set, m, name) => (set[m].find(x => x[0] === name) || [0, 0])[1];
  function panel(c, x, y, w, h, title, set, src, sm) {
    c.font = fnt(400, sm ? 17 : 20, F.disp); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(title, x, y + 18); c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.fillText(src, x, y + 34);
    const names = set.with.map(q => q[0]), bh = Math.min(42, (h - 60) / 3 - 10);
    names.forEach((nm, i) => { const yy = y + 50 + i * (bh + 12), v = lerp(val(set, prevMode, nm), val(set, mode, nm), ease(k)), gone = mode === 'without' && i === 1;
      c.globalAlpha = gone ? lerp(1, .25, ease(k)) : prevMode === 'without' && i === 1 ? lerp(.25, 1, ease(k)) : 1;
      c.fillStyle = 'rgba(255,255,255,.07)'; rr(c, x, yy, w, bh, 6); c.fill(); c.fillStyle = i === 1 ? C.mute : i === 2 ? C.m : C.c; rr(c, x, yy, Math.max(0, w * v / 100), bh, 6); c.fill();
      c.font = fnt(700, sm ? 11.5 : 13); c.fillStyle = C.ink; c.fillText(gone ? nm + '  (removed)' : nm, x + 10, yy + bh / 2 + 5); c.font = fnt(400, sm ? 18 : 22, F.disp); c.textAlign = 'right'; c.fillStyle = C.y; c.fillText(Math.round(v) + '%', x + w - 8, yy + bh / 2 + 8); c.textAlign = 'left'; c.globalAlpha = 1; });
  }
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    if (sm) { panel(c, 10, 6, W - 20, H / 2 - 10, 'The Economist test', EC, 'real classroom data, Ariely 2008', true); panel(c, 10, H / 2 + 6, W - 20, H / 2 - 10, "Ira's subscriptions", DV, 'illustrative', true); }
    else { panel(c, 14, 10, W / 2 - 34, H - 20, 'The Economist test', EC, 'real classroom data, Ariely 2008 (~100 students)', false); panel(c, W / 2 + 14, 10, W / 2 - 28, H - 20, "Ira's subscriptions", DV, 'illustrative model', false); }
  };
  function read() { rd.innerHTML = mode === 'with' ? 'With the decoy: the useless middle option makes the expensive one look like a steal. <b>84%</b> of Ariely\'s students chose print + web, and almost nobody chose the decoy itself. Ira\'s 500 g plan does the same job for her 1 kg pack.' : 'Without the decoy: the same expensive option now has nothing to look good next to. In Ariely\'s test, print + web fell from <b>84%</b> to <b>32%</b>. The option nobody bought was doing a lot of work.'; }
  segBind('#dc-mode', v => { prevMode = mode; mode = v; k = 0; tween(700, t => { k = t; o.draw(); }); read(); });
  o.draw(); read();
})();

/* ════ FIG 14 · fixed rewards versus surprise rewards ════ */
(() => {
  const o = mk('schedcv', { mh: 400 }); if (!o) return; const rd = $('#sc-read'), go = $('#sc-run');
  function sim(kind, seed) { const rnd = seeded(seed); let rate = 2.2, n = 0, cum = 0, ext = 0, next = kind === 'fixed' ? 5 : 1 + Math.floor(rnd() * 9), maxGap = 5, since = 0; const pts = [], rw = [];
    for (let t = 0; t < 1200; t++) { const T = t * .1; if (rnd() < rate * .1) { cum++; since++; if (T < 60) { n++; if (n >= next) { n = 0; maxGap = Math.max(maxGap, since); since = 0; next = kind === 'fixed' ? 5 : 1 + Math.floor(rnd() * 9); rate = Math.min(2.6, rate + .05); rw.push([T, cum]); } } else { ext++; const tol = kind === 'fixed' ? 7 : maxGap * 1.6; if (since > tol) rate *= kind === 'fixed' ? .88 : .975; } } pts.push(cum); }
    return { pts, rw, ext }; }
  const A = sim('fixed', 7), B = sim('var', 7); let t = 0;
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const X0 = sm ? 40 : 54, X1 = W - (sm ? 14 : 120), Y0 = 18, Y1 = H - 36, mx = Math.max(A.pts[1199], B.pts[1199]), sx = s => X0 + s / 120 * (X1 - X0), sy = v => lerp(Y1, Y0, v / (mx * 1.05));
    grid(c, X0, X1, [0, 50, 100, 150, 200, 250].filter(v => v < mx * 1.05), sy, v => v);
    c.fillStyle = 'rgba(255,46,136,.08)'; c.fillRect(sx(60), Y0, sx(120) - sx(60), Y1 - Y0); c.font = fnt(600, sm ? 12 : 14, F.hand); c.fillStyle = C.m; c.textAlign = 'center'; c.fillText('rewards stop', sx(90), Y1 - 12); c.fillStyle = C.c; c.fillText('rewards on', sx(30), Y0 + 16);
    c.font = fnt(400, 11, F.mono); c.fillStyle = C.ax; [0, 30, 60, 90, 120].forEach(s => c.fillText(s + 's', sx(s), Y1 + 16)); c.fillText(sm ? 'total pecks over time' : 'total pecks over time (Skinner\'s "cumulative record")', (X0 + X1) / 2, H - 4);
    const n = Math.floor(t * 1199);
    [[A, C.y, 'every 5th peck'], [B, C.m, 'at random']].forEach(([S, col, nm]) => { const pts = []; for (let i = 0; i <= n; i += 2) pts.push([sx(i * .1), sy(S.pts[i])]); line(c, pts, col, 3); S.rw.forEach(([T, v]) => { if (T <= n * .1) { c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx(T) - 3, sy(v) + 5); c.lineTo(sx(T) + 3, sy(v) - 1); c.stroke(); } });
      if (n > 10) { const y = sy(S.pts[n]); c.fillStyle = col; c.beginPath(); c.arc(sx(n * .1), y, 5, 0, TAU); c.fill(); if (!sm || t >= 1) label(c, nm, Math.min(sx(n * .1) + 10, W - 110), y + 4, col); } });
  };
  function read() { rd.innerHTML = t === 0 ? 'Press <b>Start pecking</b>. Little ticks mark each reward.' : t < .5 ? 'Both pigeons learn to peck fast for food.' : t < 1 ? 'The food has stopped…' : `After the food stopped, the pigeon used to regular rewards gave up after about <b>${A.ext}</b> more pecks: once the fifth peck failed a couple of times, it "knew". The surprise-reward pigeon kept going for <b>${B.ext}</b>. When rewards have always been unpredictable, a drought looks normal, so the next pull might be the one. That's the logic of the slot machine and the refresh gesture.`; }
  go.addEventListener('click', () => { go.disabled = true; tween(RM ? 1 : 8000, k => { t = k; o.draw(); read(); }, () => go.disabled = false); });
  o.draw(); read();
})();

/* ════ FIG 15 · MusicLab: run the worlds ════ */
(() => {
  const o = mk('musiccv', { mh: 480 }); if (!o) return; const ri = $('#r-infl'), rd = $('#mu-read'), go = $('#mu-run');
  const AP = [.62, .52, .44, .37, .31, .26, .21, .16], NAMES = ['Song A', 'Song B', 'Song C', 'Song D', 'Song E', 'Song F', 'Song G', 'Song H'], COL = ['#ffd23a', '#ffb13a', '#ff8a5c', '#ff5c86', '#e04fb0', '#a45fd6', '#5f7fe0', '#19b4e6'];
  const LIS = 1000; let run = 0, worlds = null, t = 1;
  function world(w, seed) { const rnd = seeded(seed), d = Array(8).fill(0), hist = []; for (let l = 0; l < LIS; l++) { const T = d.reduce((a, b) => a + b) + 8, wt = d.map(x => (1 - w) / 8 + w * (x + 1) / T); let r = rnd(), i = 0; while (i < 7 && r > wt[i]) { r -= wt[i]; i++; } if (rnd() < AP[i]) d[i]++; if (l % 25 === 24) hist.push(d.slice()); } return hist; }
  function make() { const w = +ri.value / 100; worlds = [0, 1, 2, 3].map(k => world(w * .95, 500 + run * 97 + k * 31)); }
  o.draw = () => { const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); if (!worlds) return; const cols = sm ? 2 : 4, rows = sm ? 2 : 1, cw = W / cols, ch = (H - 26) / rows, fi = Math.min(worlds[0].length - 1, Math.floor(t * (worlds[0].length - 1)));
    worlds.forEach((hist, k) => { const d = hist[fi], tot = d.reduce((a, b) => a + b) || 1, x0 = (k % cols) * cw + 8, y0 = Math.floor(k / cols) * ch + 6, w = cw - 16, h = ch - 12, mx = Math.max(...d) || 1, top = d.indexOf(Math.max(...d));
      c.fillStyle = 'rgba(255,255,255,.04)'; rr(c, x0, y0, w, h, 8); c.fill(); c.font = fnt(400, 15, F.disp); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText('WORLD ' + (k + 1), x0 + 8, y0 + 20);
      const bw = (w - 16) / 8, by = y0 + h - 22; d.forEach((v, i) => { const bh = (h - 70) * v / Math.max(mx, tot * .25); c.fillStyle = COL[i]; rr(c, x0 + 8 + i * bw + 1.5, by - bh, bw - 3, bh, 3); c.fill(); c.font = fnt(400, 9, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText(String.fromCharCode(65 + i), x0 + 8 + i * bw + bw / 2, by + 13); });
      if (t >= 1) { c.font = fnt(700, 11.5); c.fillStyle = COL[top]; c.textAlign = 'left'; c.fillText(`#1: ${NAMES[top]} · ${Math.round(d[top] / tot * 100)}%`, x0 + 8, y0 + 38); } });
    c.font = fnt(400, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('songs A→H from best to worst "true appeal" · illustrative model', 8, H - 6);
  };
  function read() { $('#o-infl').textContent = ri.value + '%'; if (!worlds || t < 1) { rd.innerHTML = worlds ? 'Listeners arriving…' : 'Press <b>Run four worlds</b>.'; return; }
    const fin = worlds.map(h => h[h.length - 1]), tops = fin.map(d => d.indexOf(Math.max(...d))), shares = fin.map(d => Math.max(...d) / d.reduce((a, b) => a + b)), uniq = new Set(tops).size, avg = Math.round(shares.reduce((a, b) => a + b) / 4 * 100), aWins = tops.filter(x => x === 0).length;
    rd.innerHTML = +ri.value === 0 ? `No download counts shown: the #1 song takes about <b>${avg}%</b> of downloads, and Song A, the best, wins in <b>${aWins} of 4</b> worlds. Quality decides, and the market is fairly equal. Now turn influence up.` : `With ${ri.value}% social influence: the #1 song takes about <b>${avg}%</b> of all downloads, and <b>${uniq}</b> different ${uniq === 1 ? 'song tops' : 'songs top'} the four worlds${aWins < 4 ? ` (the best song wins only ${aWins} of 4)` : ''}. Early luck snowballs. Run it again: the winners change. Hits get bigger and harder to predict, just as in MusicLab.`; }
  function go2() { make(); go.disabled = true; tween(RM ? 1 : 2600, k => { t = k; o.draw(); read(); }, () => { go.disabled = false; run++; }); }
  ri.addEventListener('input', () => { $('#o-infl').textContent = ri.value + '%'; });
  ri.addEventListener('change', go2);
  go.addEventListener('click', go2);
  read(); once(o.cv, go2, .5);
})();

/* ════ FIG 16 · spot the dark patterns ════ */
(() => {
  const dk = $('#dk'); if (!dk) return; const rd = $('#dk-read'), fb = $('#dk-found'), tm = $('#dk-t');
  const EX = { urgency: 'A countdown that resets when you reload. On India\'s list as "false urgency".', sneak: 'Gift wrap you never asked for, added to the basket. "Basket sneaking".', scarcity: '"Only 2 left" and "47 viewing" with nothing to back it up. Another form of false urgency.', trap: 'A free trial that quietly becomes a monthly charge, pre-ticked. A "subscription trap", plus a forced choice you didn\'t make.', drip: 'Extra fees revealed only at the last step. "Drip pricing".', disguise: 'A "pick" that\'s really a paid placement, labelled in tiny grey text. A "disguised advertisement".', shame: 'A "no" button worded to make you feel foolish. "Confirm shaming".' };
  const HOT = $$('.hot', dk), found = new Set(); let sec = 299;
  setInterval(() => { sec = sec <= 0 ? 299 : sec - 1; tm.textContent = `0${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }, 1000);
  function render() { fb.innerHTML = HOT.map(h => `<span class="${found.has(h.dataset.k) ? 'on' : ''}">${found.has(h.dataset.k) ? esc(h.dataset.name) : '?'}</span>`).join(''); }
  HOT.forEach(h => { h.setAttribute('tabindex', '0'); h.setAttribute('role', 'button'); const hit = e => { e.stopPropagation(); if (found.has(h.dataset.k)) return; found.add(h.dataset.k); h.classList.add('found'); render(); rd.innerHTML = `<b>${found.size} of ${HOT.length}.</b> ${EX[h.dataset.k]}${found.size === HOT.length ? ' <b>You found them all.</b> Each one is on the list in India\'s 2023 dark-pattern guidelines, and each one leaves a sour memory of the brand that used it.' : ''}`; flash(rd); }; h.addEventListener('click', hit); h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); } }); });
  dk.addEventListener('click', e => { if (!e.target.closest('.hot')) rd.innerHTML = `<b>${found.size} of ${HOT.length}.</b> Not that one. Look for anything that rushes you, adds things, hides things or guilt-trips you.`; });
  render(); rd.innerHTML = `<b>0 of ${HOT.length} found.</b> Tap anything that looks like a trick.`;
})();

/* ════ FIG 17 · write your own positioning ════ */
(() => {
  const card = $('#poscard'); if (!card) return; const KEY = 'lrn-persuasion-positioning';
  const IDS = ['name', 'cat', 'who', 'need', 'alt', 'diff', 'why', 'feel'], el = k => $('#pf-' + k);
  const EX = { name: 'Davara', cat: 'South Indian filter coffee', who: 'people who grew up on filter coffee and moved away', need: 'a real morning coffee that tastes like home', alt: 'instant coffee and café chains', diff: 'are brewed strong, with chicory, the traditional way', why: 'our beans come from one family estate in Chikmagalur', feel: 'warmth' };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) IDS.forEach(k => { if (s[k] != null) el(k).value = s[k]; }); } catch (e) { }
  const v = k => el(k).value.trim(), ph = k => el(k).getAttribute('placeholder') || '';
  const GENERIC = /\b(best|quality|premium|great|high[- ]quality|innovative|world[- ]class|leading|delicious|amazing|good)\b/i;
  function render() { const g = k => esc(v(k) || ph(k) || EX[k]); const tips = [];
    if (v('diff') && GENERIC.test(v('diff'))) tips.push('Your difference uses words every rival also uses ("best", "quality", "premium"…). Could a competitor say the same sentence? Then it isn\'t a difference yet.');
    if (v('who') && /\b(everyone|everybody|all)\b/i.test(v('who'))) tips.push('"Everyone" isn\'t a target. Reach widely with ads, but position for a clear first group.');
    if (!v('why') && v('name')) tips.push('Add a reason to believe: a fact, an origin or a proof that makes the claim credible.');
    if (v('name') && v('name').length > 12) tips.push('Long names are harder to remember and say. Can it be shorter?');
    if (!tips.length) tips.push('Test the line on ten people who match your target. Can they repeat it back a day later?');
    card.innerHTML = `<p class="k">Positioning card</p><h4>${g('name')}</h4><p>For <b>${g('who')}</b> who want <b>${g('need')}</b>, ${g('name')} is the <b>${g('cat')}</b> that ${g('diff')}. Unlike ${g('alt')}, because ${g('why')}.</p><p><em>The feeling we want to own: ${esc(v('feel') || EX.feel)}.</em></p><ul>${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
    try { const s = {}; IDS.forEach(k => s[k] = el(k).value); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } }
  IDS.forEach(k => el(k).addEventListener('input', render));
  $('#pf-ex').addEventListener('click', () => { IDS.forEach(k => el(k).value = EX[k]); render(); });
  $('#pf-clear').addEventListener('click', () => { IDS.forEach(k => { if (k !== 'feel') el(k).value = ''; }); render(); });
  $('#pf-print').addEventListener('click', () => print());
  render();
})();

/* ════ FIG 18 · the quiz ════ */
(() => {
  const box = $('#quiz'); if (!box) return; const rd = $('#qz-read');
  const Q = [
    ['In the 2004 cola study, what changed when people knew they were drinking Coke?', ['Nothing, taste is taste', 'Their preference, and brain areas for memory and attention', 'Only what they said, not their brain activity'], 1, 'The Coke label shifted preference and activated the hippocampus and dorsolateral prefrontal cortex. Brand memories changed the experience.'],
    ['Did James Vicary\'s 1957 "Eat Popcorn" experiment prove subliminal ads work?', ['No, he later admitted it was a gimmick', 'Yes, sales rose 57%', 'Yes, but only for Coca-Cola'], 0, 'Vicary admitted in 1962 that the study was a gimmick with too little data. Later lab work found only small effects, and only for people already inclined (like thirsty people).'],
    ['According to Ehrenberg-Bass research, how do brands mainly grow?', ['By making existing fans more loyal', 'By cutting prices', 'By reaching more buyers, including light ones'], 2, 'Loyalty mostly follows size ("double jeopardy"). Growth comes from penetration: more people buying, even occasionally.'],
    ['Which split did Binet and Field find worked best on average?', ['About 60% brand building, 40% activation', 'About 10% brand, 90% activation', '100% brand building'], 0, 'Roughly 60:40 across the IPA data, varying by category. Activation alone produces spikes; brand building raises the baseline.'],
    ['People rated an ice cream called "Frosh" as creamier than "Frish". Why?', ['Frosh was a real brand', 'Frosh had a better logo', 'Back vowels like "o" feel bigger and richer'], 2, 'Yorkston and Menon (2004) found the vowel sound alone changed perceived creaminess, without people noticing.'],
    ['"Blue means trust, red means hunger." How solid is that?', ['Solid science', 'Mostly folklore: colour meanings vary by culture and context', 'True only online'], 1, 'Universal colour meanings are weakly supported. Colour reliably helps you stand out and become recognisable, and shapes expectations of a product.'],
    ['In MusicLab, what did showing download counts do?', ['Made hits bigger and success less predictable', 'Made the best songs win every time', 'Had no effect'], 0, 'Social influence increased inequality and unpredictability. The best songs rarely flopped, but which one became the hit was partly luck.'],
    ['A checkout adds gift wrap you didn\'t choose. What is that called in India\'s 2023 guidelines?', ['Drip pricing', 'Nagging', 'Basket sneaking'], 2, 'Basket sneaking: adding items, services or donations without the buyer\'s consent. It\'s one of 13 specified dark patterns.'],
  ];
  let ans = Array(Q.length).fill(null);
  box.innerHTML = Q.map((q, i) => `<div class="qq" data-i="${i}"><p class="q">${i + 1}. ${esc(q[0])}</p><div class="opts">${q[1].map((a, j) => `<button type="button" data-j="${j}">${esc(a)}</button>`).join('')}</div><p class="why">${esc(q[3])}</p></div>`).join('');
  $$('.qq', box).forEach(el => { const i = +el.dataset.i; $$('button', el).forEach(b => b.addEventListener('click', () => { if (ans[i] !== null) return; const j = +b.dataset.j; ans[i] = j; b.classList.add(j === Q[i][2] ? 'right' : 'wrong'); $$('button', el)[Q[i][2]].classList.add('right'); el.classList.add('done'); read(); })); });
  function read() { const done = ans.filter(a => a !== null).length, sc = ans.filter((a, i) => a === Q[i][2]).length;
    rd.innerHTML = done < Q.length ? `${done} of ${Q.length} answered · <b>${sc}</b> right so far.` : `<span class="score">${sc} / ${Q.length}</span><br>${sc === 8 ? 'Perfect. You can see the machine working, and you know which parts are myths.' : sc >= 6 ? 'Strong. You\'d see through most of the folklore in a marketing pitch.' : 'Worth a second look at the chapters you missed. The myths are sticky for a reason: repetition makes them feel true.'}`; flash(rd); }
})();
})();
