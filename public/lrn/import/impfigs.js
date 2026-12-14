/* lrn · No.46 · Made in China, Sold in India
 * impfigs.js: figs 10–19 and the quiz. Helpers and the cost model come from imp.js (window.__imp).
 */
(() => {
'use strict';
const { $, $$, esc, clamp, lerp, ease, seeded, inr, lakh, C, F, fnt, mk, once, tween, label, segs, slider, rr, FX, landed, order, NEHA, PAD, PADO } = window.__imp;

/* ════ FIG 10 · how many fit in a box? ════ */
(function figBox() {
  const o = mk('boxcv', { mh: 300 }); const { c } = o; let ft = '20';
  const CT = { 20: [589, 235, 239, 1520], 40: [1203, 235, 239, 2620] }; // inner cm, illustrative $ to Nhava Sheva
  const gl = slider('bl', v => v + ' cm', () => o.draw()), gw = slider('bw', v => v + ' cm', () => o.draw()), gh = slider('bh', v => v + ' cm', () => o.draw());
  segs('box-seg', v => { ft = v; o.draw(); });
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const [CL, CW, CH, usd] = CT[ft], l = gl(), w = gw(), h = gh();
    const a = Math.floor(CL / l) * Math.floor(CW / w), b = Math.floor(CL / w) * Math.floor(CW / l), rot = b > a;
    const al = rot ? w : l, aw = rot ? l : w, nl = Math.floor(CL / al), nw = Math.floor(CW / aw), nh = Math.floor(CH / h), N = nl * nw * nh;
    const fill = N * l * w * h / (CL * CW * CH), units = N * 10, perSet = usd * FX / Math.max(1, units);
    // side view (length × height) and top view (length × width)
    const pad = 18, s = (W - pad * 2) / 1203, sx = pad, side = { y: 30, h: CH * s }, top = { y: 30 + CH * s + 46, h: CW * s };
    const drawCont = (y, hh, len, lab) => { c.strokeStyle = C.ax; c.lineWidth = 2; c.strokeRect(sx, y, len * s, hh); c.lineWidth = 1; c.fillStyle = C.ax; c.font = fnt(600, 11, F.mono); c.textAlign = 'left'; c.fillText(lab, sx, y - 8); };
    drawCont(side.y, side.h, CL, `side view · ${ft}-foot container · ${CL / 100} m long`);
    for (let i = 0; i < nl; i++) for (let j = 0; j < nh; j++) { c.fillStyle = (i + j) % 2 ? '#c8935a' : '#b98149'; c.fillRect(sx + i * al * s + .5, side.y + side.h - (j + 1) * h * s + .5, al * s - 1, h * s - 1); }
    drawCont(top.y, top.h, CL, 'from above');
    for (let i = 0; i < nl; i++) for (let j = 0; j < nw; j++) { c.fillStyle = (i + j) % 2 ? '#c8935a' : '#b98149'; c.fillRect(sx + i * al * s + .5, top.y + j * aw * s + .5, al * s - 1, aw * s - 1); }
    if (ft === '20') { c.setLineDash([4, 4]); c.strokeStyle = C.grid2; c.strokeRect(sx, side.y, 1203 * s, side.h); c.strokeRect(sx, top.y, 1203 * s, top.h); c.setLineDash([]); if (!sm) { c.fillStyle = C.mute; c.font = fnt(500, 11); c.fillText('a 40-foot box would add this much', sx + CL * s + 10, side.y + side.h / 2); } }
    const bx = W - pad, by = top.y + top.h + 30; if (by < H - 4) { c.font = fnt(700, sm ? 12 : 14, F.mono); c.textAlign = 'right'; c.fillStyle = C.yel; c.fillText(`${N.toLocaleString('en-IN')} cartons · ${Math.round(fill * 100)}% full`, bx, by); }
    $('#box-read').innerHTML = `A ${l}×${w}×${h} cm carton: <b>${N.toLocaleString('en-IN')}</b> fit in a ${ft}-foot box (${nl} × ${nw} × ${nh}${rot ? ', turned sideways' : ''}), using <b>${Math.round(fill * 100)}%</b> of the space. At 10 sets a carton and about ${lakh(usd * FX)} of freight, that's <b>${inr(perSet)} a set</b>. ${fill < .78 ? '<span class="r">A lot of air is being shipped:</span> try a carton that divides the container better.' : '<span class="g">A tight fit.</span>'}`;
  };
  o.draw();
})();

/* ════ FIG 11 · clearing one consignment ════ */
(function figClear() {
  const box = $('#clear'); let mode = 'ok', step = 0;
  const S = [
    ['🚢', 'Arrival', 'The shipping line files the Import General Manifest and the ship berths at Nhava Sheva.', 0],
    ['🏗', 'To the CFS', 'The shared container goes to a container freight station and is unpacked. Your 50 cartons are counted.', 1],
    ['💻', 'Bill of Entry', 'Your broker files the Bill of Entry on ICEGATE with the invoice, packing list, bill of lading, IEC and GST number.', 1],
    ['🤖', 'Assessment', 'Customs\' risk system decides. Many consignments clear on documents; some are picked for a closer look.', 2],
    ['💳', 'Duty paid', 'Basic duty, surcharge and IGST are paid online.', 2],
    ['🔍', 'Examination', 'If picked, officers open cartons and compare them with the declaration and the labels. Then "out of charge": cleared.', 3],
    ['🚚', 'Delivery', 'CFS charges paid, delivery order collected, cartons on a truck to Jaipur.', 4],
  ];
  const BAD = 'Officers find packs without the importer\'s name and MRP. The goods can\'t be released as they are. The broker applies to relabel them inside the CFS, under supervision, while storage charges add up.';
  box.innerHTML = `<div class="cl-track">${S.map(([i, t], k) => `<button type="button" class="cl-s" data-k="${k}"><span><i>${i}</i>${t}</span></button>`).join('')}</div><div class="cl-info" id="cl-info"></div><div class="cl-nav"><button type="button" class="btn ghost" data-a="prev">← Back</button><button type="button" class="btn" data-a="next">Next step →</button></div>`;
  function day(k) { return mode === 'bad' && k >= 5 ? S[k][3] + (k === 5 ? 3 : 7) : S[k][3]; }
  function draw() {
    const bad = mode === 'bad' && step === 5;
    $$('.cl-s', box).forEach((b, k) => b.className = 'cl-s' + (k < step ? ' done' : '') + (k === step ? (bad ? ' stop' : ' cur') : ''));
    const d = day(step), extra = Math.max(0, d - 3) * 1200 + (mode === 'bad' && step >= 5 ? 6000 : 0);
    $('#cl-info').innerHTML = `<h4>${S[step][0]} ${S[step][1]}</h4><p>${esc(bad ? BAD : S[step][2])}</p><div class="cl-meter">day<b>${d}</b>extra cost<b class="${extra ? 'bad' : ''}">${extra ? inr(extra) : '₹0'}</b></div>`;
    const last = step === S.length - 1;
    $('#clear-read').innerHTML = last ? (mode === 'ok' ? `Cleared and delivered in about <b>${day(6)} days</b>, with no storage charges beyond the free period.` : `Delivered on day <b>${day(6)}</b>, with about <b>${inr(extra)}</b> of extra storage and relabelling, more than ₹${Math.round(extra / 500)} a set. <span class="r">Labels belong on the boxes before they leave China.</span>`) : `Step <b>${step + 1}</b> of 7. ${mode === 'bad' ? 'Watch what happens at examination.' : 'Press next.'}`;
    $('[data-a=prev]', box).disabled = step === 0; $('[data-a=next]', box).disabled = last;
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'next') step = Math.min(S.length - 1, step + 1); else if (b.dataset.a === 'prev') step = Math.max(0, step - 1); else if (b.dataset.k) step = +b.dataset.k; draw(); });
  segs('clear-seg', v => { mode = v; step = 0; draw(); });
  draw();
})();

/* ════ FIG 12 · landed-cost waterfall ════ */
(function figLanded() {
  const o = mk('landcv', { mh: 340 }); const { c } = o;
  const g = { fob: slider('fob', v => '$' + v.toFixed(2), () => o.draw()), qty: slider('qty', v => v.toLocaleString('en-IN'), () => o.draw()), frt: slider('frt', v => '$' + v.toFixed(2), () => o.draw()), bcd: slider('lbcd', v => v + '%', () => o.draw()), fx: slider('fx', v => '₹' + v, () => o.draw()) };
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = landed({ fob: g.fob(), qty: g.qty(), frt: g.frt(), bcd: g.bcd(), fx: g.fx() });
    const rows = [['Factory price', L.f, '#8fa3b3'], ['Sea freight', L.fr, C.sky], ['Basic duty', L.b, C.box], ['Surcharge', L.s, C.yel], ['Samples + inspection', L.qc, C.teal], ['Clearance + truck', L.clr, '#b98149'], ['Labels', L.lab, '#c8935a'], ['Bank charges', L.bank, '#6e8596'], ['IEC, shared', L.iec, '#6e8596'], ['Landed cost', L.tot, C.ink]];
    const LW = sm ? 118 : 170, R = sm ? 64 : 90, T = 8, rh = (H - T - 8) / rows.length, X = v => LW + (W - LW - R) * v / (L.tot * 1.02);
    let acc = 0;
    rows.forEach(([n, v, col], i) => {
      const last = i === rows.length - 1, y = T + i * rh, x0 = last ? X(0) : X(acc), x1 = last ? X(v) : X(acc + v);
      c.font = fnt(last ? 800 : 600, sm ? 11.5 : 13); c.textAlign = 'right'; c.fillStyle = last ? C.yel : C.ink; c.fillText(n, LW - 10, y + rh / 2 + 4);
      rr(c, x0, y + rh * .18, Math.max(1.5, x1 - x0), rh * .64, 2); c.fillStyle = last ? C.yel : col; c.fill();
      if (!last && i < rows.length - 2) { c.strokeStyle = C.grid2; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(x1, y + rh * .82); c.lineTo(x1, y + rh * 1.18); c.stroke(); c.setLineDash([]); }
      c.font = fnt(600, sm ? 10.5 : 12, F.mono); c.textAlign = 'left'; c.fillStyle = last ? C.yel : C.ax; c.fillText((i && !last ? '+' : '') + inr(v), Math.min(x1 + 6, W - R + 4), y + rh / 2 + 4);
      if (!last) acc += v;
    });
    const fixed = L.qc + L.clr + L.iec, add = (L.tot / L.f - 1) * 100;
    $('#landed-read').innerHTML = `Landed cost <b>${inr(L.tot)}</b> a unit: <b>${Math.round(add)}%</b> more than the factory price. Duty adds <b>${inr(L.b + L.s)}</b>; fixed costs spread over ${g.qty().toLocaleString('en-IN')} units add <b>${inr(fixed)}</b> each${g.qty() < 1000 ? ', and would halve if you ordered twice as many' : ''}. You'll also pay <b>${inr(L.igst)}</b> a unit of IGST, which comes back as credit.`;
  };
  o.draw();
})();

/* ════ FIG 13 · the cash gap ════ */
(function figCash() {
  const o = mk('cashcv', { mh: 300 }); const { c } = o;
  const gs = slider('sell', v => v + ' weeks', () => o.draw()), gq = slider('cq', v => v.toLocaleString('en-IN') + ' sets', () => o.draw());
  function sim(q, sw) {
    const L = landed({ qty: q }), fobT = 6.8 * FX * q, rec = PADO.profit + NEHA.tot; // money received per set sold, before the cost of the set
    const ev = { 0: -.3 * fobT, 3: -32750, 4: -.71 * fobT, 5: -.73 * FX * q, 8: -(L.b + L.s + L.igst) * q, 9: -25000 - 10 * q - 500 };
    const n = Math.max(30, 10 + sw + 6), arr = []; let bal = 0;
    for (let w = 0; w <= n; w++) { bal += ev[w] || 0; if (w >= 10 && w < 10 + sw) bal += rec * q / sw; if (w === 13) bal += L.igst * q; arr.push(bal); }
    return arr;
  }
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const q = gq(), sw = gs(), a = sim(q, sw), n = a.length - 1, mn = Math.min(...a), mx = Math.max(...a, 1);
    const L = sm ? 50 : 70, R = 14, T = 20, B = 34, X = w => L + (W - L - R) * w / n, Y = v => T + (H - T - B) * (mx - v) / (mx - mn * 1.08);
    const step = Math.pow(10, Math.floor(Math.log10((mx - mn) / 3))), st = [1, 2, 5].map(k => k * step).find(s => (mx - mn) / s <= 6) || step * 10;
    c.font = fnt(500, 10.5, F.mono); c.textAlign = 'right';
    for (let v = Math.ceil(mn * 1.08 / st) * st; v <= mx; v += st) { c.strokeStyle = v === 0 ? C.grid2 : C.grid; c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(W - R, Y(v)); c.stroke(); c.fillStyle = C.ax; c.fillText(lakh(v).replace(' lakh', 'L'), L - 6, Y(v) + 4); }
    c.textAlign = 'center'; for (let w = 0; w <= n; w += (sm ? 8 : 4)) { c.fillStyle = C.ax; c.fillText('wk ' + w, X(w), H - B + 18); }
    c.fillStyle = 'rgba(43,196,176,.1)'; c.fillRect(X(10), T, X(Math.min(n, 10 + sw)) - X(10), H - T - B);
    if (!sm) label(c, 'selling', X(10) + 6, T + 14, C.teal);
    c.beginPath(); a.forEach((v, w) => { w ? (c.lineTo(X(w), Y(a[w - 1])), c.lineTo(X(w), Y(v))) : c.moveTo(X(w), Y(v)); });
    c.strokeStyle = C.yel; c.lineWidth = 2.5; c.stroke(); c.lineWidth = 1;
    c.lineTo(X(n), Y(0)); c.lineTo(X(0), Y(0)); c.closePath(); c.save(); c.clip(); c.fillStyle = 'rgba(239,75,69,.25)'; c.fillRect(0, Y(0), W, H); c.fillStyle = 'rgba(43,196,176,.25)'; c.fillRect(0, 0, W, Y(0)); c.restore();
    const lw = a.indexOf(mn); c.fillStyle = C.red; c.beginPath(); c.arc(X(lw), Y(mn), 6, 0, 7); c.fill();
    label(c, 'low point ' + lakh(mn), X(lw) + 10, Y(mn) + 4, C.red);
    const be = a.findIndex((v, w) => w > lw && v >= 0);
    $('#cash-read').innerHTML = `For <b>${q.toLocaleString('en-IN')}</b> sets you need about <b>${lakh(-mn)}</b> at the low point, in week ${lw}. ${be > 0 ? `You're back above zero in <b>week ${be}</b>` : '<span class="r">You don\'t get back above zero in this window</span>'}, and end the cycle about <b>${lakh(a[n])}</b> ahead. ${sw > 20 ? 'Slow sales stretch the gap: money stays locked up for months.' : ''}`;
  };
  o.draw();
})();

/* ════ FIG 14 · same paddle set, four businesses ════ */
(function figChannel() {
  const o = mk('chancv', { mh: 340 }); const { c } = o; const land = NEHA.tot;
  const d2cEx = 2199 / 1.05, d2c = d2cEx - land - 2199 * .02 - 80 - 25 - .06 * (160 + .25 * land) - 700;
  const CH = [
    ['Distributor', C.sky, 1180 - land - 20, () => 200, 0, 'sells at ₹1,180, buys 200 a month, pays in 45 days'],
    ['Own shop visits', C.teal, 1400 - land - 40 - 28, () => 40, 0, 'sells at ₹1,400 to four shops, 40 a month'],
    ['Amazon', C.box, PADO.profit, v => v, 0, 'sells at ₹1,999; fees, shipping, ads ~15%'],
    ['Own website (D2C)', C.yel, d2c, v => v, 8000, 'sells at ₹2,199; ~₹700 of ads per order; ₹8,000 a month to run'],
  ];
  const gv = slider('vol', v => v + ' sets', () => o.draw());
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const v = gv(), month = CH.map(([, , p, vol, fix]) => p * vol(v) - fix), per = CH.map(x => x[2]);
    const half = sm ? null : (W - 40) / 2;
    const panel = (x0, w, y0, h, vals, ttl, fmt) => {
      const max = Math.max(...vals.map(Math.abs)) * 1.15, rh = h / CH.length, LW = sm ? 104 : 120, X = val => x0 + LW + (w - LW - 70) * Math.max(0, val) / max;
      c.font = fnt(700, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(ttl, x0, y0 - 8);
      CH.forEach(([n, col], i) => { const y = y0 + i * rh, val = vals[i]; c.font = fnt(600, sm ? 11.5 : 12.5); c.textAlign = 'right'; c.fillStyle = C.ink; c.fillText(n, x0 + LW - 8, y + rh / 2 + 4); rr(c, x0 + LW, y + rh * .2, Math.max(2, X(val) - x0 - LW), rh * .6, 3); c.fillStyle = val < 0 ? C.red : col; c.fill(); c.font = fnt(700, sm ? 11 : 12.5, F.mono); c.textAlign = 'left'; c.fillStyle = val < 0 ? C.red : C.ink; c.fillText(fmt(val), X(val) + 6, y + rh / 2 + 4); });
    };
    if (sm) { const h2 = (H - 60) / 2; panel(10, W - 20, 22, h2, per, 'KEPT PER SET', inr); panel(10, W - 20, 52 + h2, h2, month, 'KEPT PER MONTH', lakh); }
    else { panel(14, half, 30, H - 44, per, 'KEPT PER SET', inr); panel(26 + half, half, 30, H - 44, month, 'KEPT PER MONTH', lakh); }
    const bi = month.indexOf(Math.max(...month));
    $('#chan-read').innerHTML = `At <b>${v}</b> online sales a month, the biggest monthly profit comes from <b>${CH[bi][0].toLowerCase()}</b> (${lakh(month[bi])}). Per set, own-shop sales keep the most (<b>${inr(per[1])}</b>) and the distributor the least (<b>${inr(per[0])}</b>), but the distributor moves volume with no marketing. D2C ${month[3] < month[2] ? 'trails Amazon until it sells enough to cover its fixed costs and its customers start coming back on their own.' : 'pulls ahead at this volume, if those ad costs hold.'} <span style="color:#a9bccb">Assumptions: ${CH.map(x => x[0] + ' ' + x[5]).join('; ')}.</span>`;
  };
  o.draw();
})();

/* ════ FIG 15 · anatomy of one order ════ */
(function figOrder() {
  const o = mk('ordcv', { mh: 330 }); const { c } = o;
  const P = { org: { gst: .18, land: 112, ref: 0, close: 0, ship: 65, pack: 10, d: [299, 20, 8] }, pad: { ...PAD, d: [1999, 8, 15] } };
  let cur = 'org';
  const gp = slider('price', v => '₹' + v.toLocaleString('en-IN'), () => o.draw()), gr = slider('ret', v => v + '%', () => o.draw()), ga = slider('ads', v => v + '%', () => o.draw());
  function set(k) { cur = k; const [p, r, a] = P[k].d; $('#r-price').value = p; $('#r-ret').value = r; $('#r-ads').value = a; ['price', 'ret', 'ads'].forEach(id => $('#r-' + id).dispatchEvent(new Event('input'))); }
  segs('ord-seg', set);
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const p = gp(), q = order({ ...P[cur], price: p, ret: gr() / 100, ads: ga() / 100 });
    const parts = [['GST', q.gstAmt, '#6e8596'], ['Landed cost', q.land, '#8fa3b3'], ['Platform fees', q.fee, C.sky], ['Shipping', q.ship, '#b98149'], ['Packing', q.pack, '#c8935a'], ['Ads', q.adv, C.box], ['Returns', q.retc, C.red]];
    const costs = parts.reduce((s, x) => s + x[1], 0), span = Math.max(p, costs) * 1.02, L = 14, R = 14, X = v => L + (W - L - R) * v / span;
    const y = sm ? 70 : 64, h = sm ? 56 : 66;
    c.font = fnt(700, 12, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(`CUSTOMER PAYS ${inr(p)}`, L, 26);
    c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), 36); c.lineTo(X(p), 36); c.moveTo(X(0), 30); c.lineTo(X(0), 42); c.moveTo(X(p), 30); c.lineTo(X(p), 42); c.stroke(); c.lineWidth = 1;
    let acc = 0;
    parts.forEach(([n, v, col], i) => { const x0 = X(acc), x1 = X(acc + v); c.fillStyle = col; c.fillRect(x0, y, Math.max(0, x1 - x0 - 1), h);
      if (sm) { const ly = y + h + 22 + i * 19; c.fillStyle = col; c.fillRect(L, ly - 10, 12, 12); c.font = fnt(600, 12.5); c.textAlign = 'left'; c.fillStyle = C.ink; c.fillText(n, L + 20, ly); c.font = fnt(600, 12.5, F.mono); c.textAlign = 'right'; c.fillText(inr(v), W - R, ly); acc += v; return; }
      const wide = x1 - x0 > (sm ? 44 : 60); const ly = y + h + 16 + (i % 2) * (sm ? 30 : 32);
      if (v > 0) { c.font = fnt(600, sm ? 10 : 11.5); c.fillStyle = col === '#6e8596' ? C.ax : col; c.textAlign = 'left'; const tx = clamp(x0, L, W - R - (sm ? 70 : 90)); c.fillText(n, tx, ly); c.font = fnt(600, sm ? 10 : 11.5, F.mono); c.fillText(inr(v), tx, ly + 13); if (!wide) { c.strokeStyle = col; c.beginPath(); c.moveTo(x0 + 1, y + h); c.lineTo(x0 + 1, ly - 10); c.stroke(); } }
      acc += v; });
    const prof = q.profit;
    if (prof > 0) { c.fillStyle = C.teal; c.fillRect(X(acc), y, X(p) - X(acc), h); c.font = fnt(800, sm ? 12 : 14); c.fillStyle = C.night; c.textAlign = 'center'; if (X(p) - X(acc) > 50) c.fillText('profit', (X(acc) + X(p)) / 2, y + h / 2 + 5); }
    else { c.fillStyle = 'rgba(239,75,69,.25)'; c.fillRect(X(p), y - 6, X(acc) - X(p), h + 12); c.strokeStyle = C.red; c.setLineDash([4, 3]); c.strokeRect(X(p), y - 6, X(acc) - X(p), h + 12); c.setLineDash([]); }
    const m = prof / p * 100;
    $('#ord-read').innerHTML = prof > 0 ? `Each order keeps <b class="g">${inr(prof)}</b>, about <b>${m.toFixed(1)}%</b> of the price. ${cur === 'org' ? 'Barely anything: one bad batch of returns or one competitor at ₹199 wipes it out.' : 'Ads are the biggest cost after the product itself.'}` : `Each order <b class="r">loses ${inr(-prof)}</b>. ${cur === 'org' ? 'This is where Neha\'s organisers ended up when the price war reached ₹199.' : 'Costs have overtaken the price.'}`;
  };
  o.draw();
})();

/* ════ FIG 16 · score your product idea ════ */
(function figScore() {
  const box = $('#score');
  const Q = [['Small and light?', 'freight is charged on space'], ['Hard to break?', 'fewer damaged returns'], ['No sizes or fit?', 'fewer "doesn\'t fit" returns'], ['Lightly regulated?', 'no BIS, WPC or other licences'], ['Sells for ₹600 or more?', 'fixed costs stay small'], ['Can you make it different?', 'design, bundle, brand'], ['Is demand growing?', 'trends, new users'], ['Do you know the buyers?', 'or do they buy again?']];
  const P = { org: [3, 2, 3, 3, 0, 1, 1, 0], pad: [2, 3, 3, 3, 3, 2, 3, 2], ear: [3, 2, 2, 0, 2, 1, 2, 1], toy: [2, 2, 3, 0, 1, 1, 1, 1], cafe: [1, 2, 3, 1, 3, 2, 2, 3] };
  let v = P.pad.slice();
  box.innerHTML = `<div class="sc-qs">${Q.map(([q, s], i) => `<div class="sc-q"><span>${q}<small>${s}</small></span><span class="sc-b" data-i="${i}">${[0, 1, 2, 3].map(k => `<button type="button" data-k="${k}" aria-label="${q} ${k} of 3">${k}</button>`).join('')}</span></div>`).join('')}</div><div class="sc-dial"><svg viewBox="0 0 240 140" aria-hidden="true"><path d="M20 125 A100 100 0 0 1 220 125" fill="none" stroke="#2f4556" stroke-width="22"/><path id="sc-arc" d="M20 125 A100 100 0 0 1 220 125" fill="none" stroke="#ffd23f" stroke-width="22" pathLength="100" stroke-dasharray="0 100"/><text id="sc-num" x="120" y="118" text-anchor="middle" fill="#eef3f6" font-family="Saira Stencil One" font-size="44">0</text></svg><b id="sc-verdict"></b></div>`;
  function draw() {
    $$('.sc-b', box).forEach(g => $$('button', g).forEach(b => b.classList.toggle('on', +b.dataset.k === v[+g.dataset.i])));
    const s = Math.round(v.reduce((a, b) => a + b, 0) / 24 * 100), col = s >= 70 ? '#2bc4b0' : s >= 50 ? '#ffd23f' : '#ef4b45';
    const arc = $('#sc-arc'); arc.setAttribute('stroke-dasharray', `${s} 100`); arc.setAttribute('stroke', col); $('#sc-num').textContent = s;
    const vd = s >= 70 ? 'Promising' : s >= 50 ? 'Possible, with work' : 'Think twice'; $('#sc-verdict').textContent = vd; $('#sc-verdict').style.color = col;
    const weak = Q.filter((_, i) => v[i] <= 1).map(q => q[0].replace('?', '').toLowerCase());
    $('#score-read').innerHTML = `Score <b>${s}/100</b>: ${vd.toLowerCase()}. ${weak.length ? 'Weak spots: <b>' + esc(weak.join(', ')) + '</b>.' : 'No obvious weak spots.'}`;
  }
  box.addEventListener('click', e => { const b = e.target.closest('.sc-b button'); if (!b) return; v[+b.parentNode.dataset.i] = +b.dataset.k; $$('#score-seg button').forEach(x => x.classList.remove('on')); draw(); });
  segs('score-seg', k => { v = P[k].slice(); draw(); });
  draw();
})();

/* ════ FIG 17 · when do I have to order? ════ */
(function figFest() {
  const box = $('#fest');
  // approximate start of each selling season, 2027 (dates move with the lunar calendar)
  const SEA = { rakhi: ['Rakhi', new Date(2027, 7, 10)], diwali: ['Diwali', new Date(2027, 9, 20)], wed: ['wedding season', new Date(2027, 10, 15)], school: ['school reopening', new Date(2027, 5, 1)], summer: ['summer', new Date(2027, 3, 1)] };
  const CNY = [new Date(2027, 0, 25), new Date(2027, 1, 28)];
  let s = 'diwali'; const gp = slider('prod', v => v + ' days', () => draw());
  const D = 864e5, fmt = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  function draw() {
    const [nm, start] = SEA[s], shelf = new Date(+start - 21 * D);
    let prod = gp(); const st = [['Customs, delivery', 10, C.sky], ['At sea', 21, C.teal], ['To port, booking', 7, '#8fa3b3'], ['Production', prod, C.box], ['Samples, deposit', 21, C.yel]];
    let t = +shelf; const seg = st.map(([n, d, col]) => { const e = t; t -= d * D; return [n, new Date(t), new Date(e), col, d]; });
    const pr = seg[3]; let cny = false;
    if (pr[1] < CNY[1] && pr[2] > CNY[0]) { cny = true; pr[1] = new Date(+pr[1] - 21 * D); pr[4] += 21; seg[4][2] = pr[1]; seg[4][1] = new Date(+pr[1] - 21 * D); }
    const t0 = +seg[4][1] - 10 * D, t1 = +start + 7 * D, P = d => clamp((+d - t0) / (t1 - t0) * 100, 0, 100);
    const rows = seg.slice().reverse().map(([n, a, b, col, d]) => `<div class="fs-row"><span>${n}</span><div class="fs-bar"><i style="left:${P(a)}%;width:${P(b) - P(a)}%;background:${col}">${d}d</i></div></div>`).join('');
    const cnyBar = `<div class="fs-row"><span>Chinese New Year</span><div class="fs-bar"><i style="left:${P(CNY[0])}%;width:${P(CNY[1]) - P(CNY[0])}%;background:#ef4b45;color:#fff">${P(CNY[1]) > P(CNY[0]) ? 'factories slow' : ''}</i></div></div>`;
    const seasonBar = `<div class="fs-row"><span>On shelves → ${nm}</span><div class="fs-bar"><i style="left:${P(shelf)}%;width:${P(start) - P(shelf) + 3}%;background:#eef3f6">sell</i></div></div>`;
    const months = []; for (let m = new Date(new Date(t0).getFullYear(), new Date(t0).getMonth() + 1, 1); +m < t1; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) months.push(m);
    box.innerHTML = rows + seasonBar + (P(CNY[1]) - P(CNY[0]) > 1 ? cnyBar : '') + `<div class="fs-months"><span></span><div style="position:relative;height:14px">${months.map(m => `<span style="position:absolute;left:${P(m)}%">${m.toLocaleDateString('en-IN', { month: 'short' })}</span>`).join('')}</div></div>`;
    const od = seg[4][1], lead = Math.round((+start - +od) / D);
    $('#fest-read').innerHTML = `For ${nm} (around ${fmt(start)}), start talking to suppliers by about <b>${fmt(od)}</b>, roughly <b>${Math.round(lead / 7)} weeks</b> ahead.${cny ? ' <span class="r">Production runs into Chinese New Year</span>, so three weeks are added for the shutdown.' : ''} Dates are approximate; festivals move with the calendar.`;
  }
  segs('fest-seg', v => { s = v; draw(); }); draw();
})();

/* ════ FIG 18 · crowded or open? ════ */
(function figOpps() {
  const o = mk('oppcv', { mh: 380 }); const { c } = o;
  // [name, competition 0–10, demand growth 0–10, regulation 0 low / 1 some / 2 heavy, reasoning]
  const D = [
    ['Phone covers', 9.4, 2.6, 0, 'Thousands of identical listings, prices near cost. Only worth it with a real design or brand angle.'],
    ['Home organisers', 8.2, 4.8, 0, 'Steady demand from quick commerce and small flats, but very easy to copy. Neha\'s first mistake.'],
    ['Wireless earbuds', 9.0, 5.2, 2, 'Big brands, BIS and WPC rules, heavy advertising. Hard for a newcomer.'],
    ['Toys', 6.4, 3.4, 2, 'BIS licence and 70% duty; Indian makers are protected. Mostly closed to small importers.'],
    ['Festival lights', 7.6, 4.0, 1, 'Huge, seasonal and crowded; lighting chains need BIS registration; "vocal for local" campaigns.'],
    ['Fashion jewellery', 8.0, 4.4, 0, 'Light and cheap to ship, but crowded and trend-driven, with many returns.'],
    ['Pickleball & padel gear', 3.0, 8.8, 0, 'Courts multiplying; few specialist sellers outside big brands. Clubs, coaches and beginners need gear.'],
    ['Café equipment', 4.0, 7.0, 1, 'Hundreds of new cafés a year. B2B sales, service matters, electrical items may need BIS.'],
    ['Wedding & event décor', 5.2, 6.2, 1, 'Lakhs of weddings a season; décor firms buy in bulk. Seasonal; lights need BIS.'],
    ['Solar installer accessories', 2.6, 7.6, 1, 'Rooftop solar is booming under PM Surya Ghar. Stick to non-electrical mounting and cleaning gear.'],
    ['Pet accessories', 5.0, 7.0, 0, 'Growing pet ownership; accessories are light and lightly regulated. Brands are emerging fast.'],
    ['Salon & beauty tools (B2B)', 4.4, 5.6, 1, 'Repeat orders from salons; electrical tools need checks. Relationship business.'],
    ['Hobby & craft supplies', 3.6, 6.0, 0, 'Resin art, embroidery, model-making: niche communities on Instagram, many small orders.', 'l'],
    ['Creator gear', 6.2, 7.0, 1, 'Ring lights, mics, phone rigs. Growing fast; wireless items need WPC approval.'],
  ];
  let hi = 6; const RC = [C.teal, C.yel, C.red];
  o.draw = () => {
    const { W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = 34, R = 14, T = 14, B = 34, X = v => L + (W - L - R) * v / 10, Y = v => T + (H - T - B) * (1 - v / 10);
    c.fillStyle = 'rgba(43,196,176,.07)'; c.fillRect(X(0), Y(10), X(5) - X(0), Y(5) - Y(10));
    c.fillStyle = 'rgba(239,75,69,.07)'; c.fillRect(X(5), Y(5), X(10) - X(5), Y(0) - Y(5));
    c.strokeStyle = C.grid2; c.beginPath(); c.moveTo(X(5), Y(0)); c.lineTo(X(5), Y(10)); c.moveTo(X(0), Y(5)); c.lineTo(X(10), Y(5)); c.stroke();
    c.font = fnt(700, 12); c.fillStyle = C.ax; c.textAlign = 'center'; c.fillText('more sellers, more crowded →', (L + W - R) / 2, H - 8);
    c.save(); c.translate(14, (T + H - B) / 2); c.rotate(-Math.PI / 2); c.fillText('demand growing faster →', 0, 0); c.restore();
    c.font = fnt(400, sm ? 13 : 15, F.hand); c.fillStyle = 'rgba(43,196,176,.8)'; c.textAlign = 'left'; c.fillText('open aisles', X(.3), Y(9.5));
    c.fillStyle = 'rgba(239,75,69,.8)'; c.textAlign = 'right'; c.fillText('price wars', X(9.8), Y(.6));
    D.forEach(([n, x, y, rg, , side], i) => {
      const on = i === hi; c.fillStyle = RC[rg]; c.globalAlpha = on ? 1 : .8; c.beginPath(); c.arc(X(x), Y(y), on ? 10 : 7, 0, 7); c.fill(); c.globalAlpha = 1;
      if (on) { c.strokeStyle = C.ink; c.lineWidth = 2; c.stroke(); c.lineWidth = 1; }
      if (!sm || on) { c.font = fnt(on ? 800 : 600, sm ? 11 : 12); c.fillStyle = on ? C.ink : C.ax; const lf = side === 'l' || X(x) > W * .7; c.textAlign = lf ? 'right' : 'left'; c.fillText(n, X(x) + (lf ? -12 : 12), Y(y) + 4); }
    });
    const lx = W - R - (sm ? 150 : 230); [['light rules', C.teal], ['some rules', C.yel], ['heavy rules', C.red]].forEach(([t, col], i) => { c.fillStyle = col; c.beginPath(); c.arc(lx + i * (sm ? 52 : 78), T + 10, 5, 0, 7); c.fill(); c.font = fnt(600, sm ? 9.5 : 11); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText(t, lx + 8 + i * (sm ? 52 : 78), T + 14); });
    const d = D[hi];
    $('#opp-read').innerHTML = `<b>${esc(d[0])}</b> · ${d[1] < 5 && d[2] > 5 ? '<span class="g">open aisle</span>' : d[1] > 6.5 ? '<span class="r">crowded</span>' : 'in between'}. ${esc(d[4])}`;
  };
  o.cv.addEventListener('click', e => { const b = o.cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top, L = 34, X = v => L + (o.W - L - 14) * v / 10, Y = v => 14 + (o.H - 48) * (1 - v / 10); let best = -1, bd = 1e9; D.forEach(([, x, y], i) => { const dd = Math.hypot(X(x) - mx, Y(y) - my); if (dd < bd) { bd = dd; best = i; } }); if (bd < 40) { hi = best; o.draw(); } });
  o.draw();
})();

/* ════ FIG 19 · six years of policy weather ════ */
(function figPolicy() {
  const box = $('#policy');
  const E = [
    ['Feb 2020', '🧸', 'Toy duty tripled', 'Basic customs duty on toys raised from 20% to 60% in the Budget.', 'Duty can change overnight, every 1 February.'],
    ['Apr 2020', '📜', 'Press Note 3', 'Investment from countries bordering India, including China, now needs government approval.', 'Partnerships with Chinese firms in India get slower.'],
    ['Jun 2020', '📵', 'Galwan and the app ban', 'After the border clash on 15 June, India bans 59 Chinese apps on 29 June. Calls to boycott Chinese goods grow.', 'Sentiment matters: some buyers avoid a "Made in China" label.'],
    ['Jan 2021', '✅', 'Toy QCO in force', 'Every toy sold in India now needs a BIS licence and the ISI mark.', 'Standards can close a category faster than duty can.'],
    ['Feb 2023', '📈', 'Toy duty to 70%', 'The Budget raises basic duty on toys again, to 70%.', 'Protection tends to ratchet up once it starts.'],
    ['Aug 2023', '💻', 'Laptop import curbs', 'Imports of laptops and tablets are suddenly restricted, then moved to an authorisation system after protests.', 'Even big categories can face sudden licensing.'],
    ['Feb 2025', '✂️', 'Fewer tariff rates', 'The Budget cuts the number of basic duty rates from 15 to 8, adding cesses to keep some effective rates the same.', 'Read the fine print: the headline rate isn\'t always what you pay.'],
    ['Sep 2025', '🧾', 'GST 2.0', 'Most goods move to 5% or 18% GST; the 12% and 28% slabs go.', 'IGST at the port changes with it.'],
    ['Nov 2025', '🔄', 'QCOs rolled back, visas eased', 'Dozens of QCOs, mainly on industrial inputs, are withdrawn; both countries ease visas and restore flights.', 'Policy can loosen as well as tighten.'],
    ['Apr 2026', '📦', 'Personal imports cheaper', 'Duty on goods imported for personal use falls from 20% to 10%.', 'Cross-border online shopping gets a nudge.'],
  ];
  let i = 0;
  box.innerHTML = `<div class="po-line">${E.map((e, k) => `<button type="button" data-k="${k}">${e[0]}</button>`).join('')}</div><div class="po-card" id="po-card"></div><div class="cl-nav"><button type="button" class="btn ghost" data-a="prev">← Earlier</button><button type="button" class="btn" data-a="next">Later →</button></div>`;
  function draw() {
    $$('.po-line button', box).forEach((b, k) => b.classList.toggle('on', k === i));
    const [d, ic, h, p, l] = E[i];
    $('#po-card').innerHTML = `<span class="ic">${ic}</span><span class="dt">${d}</span><h4>${esc(h)}</h4><p>${esc(p)}</p><p class="ls">Lesson: ${esc(l)}</p>`;
    $('#policy-read').innerHTML = `<b>${i + 1}</b> of ${E.length}. ${i === E.length - 1 ? 'Through all of it, imports from China kept growing.' : 'Step through to see how often the rules moved.'}`;
    $('[data-a=prev]', box).disabled = i === 0; $('[data-a=next]', box).disabled = i === E.length - 1;
    const on = $('.po-line button.on', box); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'next') i = Math.min(E.length - 1, i + 1); else if (b.dataset.a === 'prev') i = Math.max(0, i - 1); else i = +b.dataset.k; draw(); });
  // don't scroll the page on first draw
  $$('.po-line button', box)[0].classList.add('on'); const [d, ic, h, p, l] = E[0];
  $('#po-card').innerHTML = `<span class="ic">${ic}</span><span class="dt">${d}</span><h4>${esc(h)}</h4><p>${esc(p)}</p><p class="ls">Lesson: ${esc(l)}</p>`; $('#policy-read').innerHTML = `<b>1</b> of ${E.length}. Step through to see how often the rules moved.`; $('[data-a=prev]', box).disabled = true;
})();

/* ════ quiz ════ */
(function quiz() {
  const Q = [
    ['What do you need before you can clear any commercial import into India?', ['A BIS licence', 'An Importer–Exporter Code (IEC)', 'A factory in China', 'A letter of credit'], 1, 'The IEC from DGFT costs ₹500, is linked to your PAN, and needs a free annual update between April and June.'],
    ['The Social Welfare Surcharge is…', ['10% of the goods\' value', '10% of the basic customs duty', 'Paid only on toys', 'Refunded later'], 1, 'So a 20% basic duty adds another 2% of value.'],
    ['Why is the IGST paid at customs not really a cost for a GST-registered importer?', ['It\'s waived for small firms', 'It\'s credited against the GST you collect on sales', 'Customs refunds it in cash', 'It isn\'t charged on Chinese goods'], 1, 'It ties up cash for a few weeks, then comes back as input tax credit.'],
    ['On FOB terms, who pays for the sea freight?', ['The Chinese seller', 'You, the buyer', 'The port', 'Customs'], 1, 'Free On Board: the seller loads the ship; freight, insurance and everything in India are yours.'],
    ['An email says your supplier\'s bank account has changed. What do you do?', ['Pay the new account; it\'s urgent', 'Phone the supplier on a number you already had', 'Reply to the email to confirm', 'Split the payment between both accounts'], 1, 'Bank-switch fraud is the most common way importers lose big sums. A Panvel firm lost ₹1.54 crore this way.'],
    ['Since 2021, what does every toy sold in India need?', ['Nothing special', 'A BIS licence and the ISI mark', 'A WPC approval', 'An FSSAI licence'], 1, 'The toy Quality Control Order, plus 70% basic duty since 2023, transformed the trade.'],
    ['Which channel usually keeps the least per unit but needs no marketing spend?', ['Your own website', 'Amazon', 'Selling to a distributor', 'Instagram'], 2, 'Distributors and retailers need their margins, so you get a lower price but move volume.'],
    ['Which is the best sign of an "open aisle"?', ['A viral product everyone is talking about', 'Demand growing faster than the number of serious sellers', 'The lowest factory price', 'No reviews on any listing'], 1, 'Viral products crowd fast. Look for steady growth with few specialists, and talk to the users.'],
  ];
  const box = $('#quiz'); let i = 0, score = 0;
  function draw() {
    if (i >= Q.length) { box.innerHTML = `<p class="qz-q">${score} / ${Q.length}. ${score >= 7 ? 'Cleared without examination. Go and price something.' : score >= 5 ? 'Good. Re-read the chapters you missed before your first order.' : 'Worth another read before you send a deposit to anyone.'}</p><button type="button" class="qz-next" data-a="again">Try again</button>`; return; }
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
