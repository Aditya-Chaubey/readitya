/* lrn · No.39 · Blocked Out — figures 9–16 (uses helpers shared by cal.js on window.__cal) */
(() => {
'use strict';
const K = window.__cal; if (!K) return;
const { $, $$, RM, esc, clamp, lerp, TAU, ease, bounce, seeded, hm, hshort, C, CATS, CAT7, F, fnt, darkText, mk, ptr, loop, once, tween, flash, rr, grid, label, xt, dashed, line, hatch, block, drawWeek, WEEK, DAYS, segs } = K;

/* ════ FIG 9: the days you have left together ════ */
(() => {
  const o = mk('tailcv', { mh: 380 }); if (!o) return; const ra = $('#r-pa'), rv = $('#r-visits'), rs = $('#r-stay'), cx = $('#c-extra'), rd = $('#tail-read');
  let shownN = 0, prevN = 0, anim = 1;
  const calc = () => { const yrs = Math.max(0, 80 - +ra.value), base = yrs * +rv.value * +rs.value, extra = cx.checked ? yrs * 3 : 0; return { yrs, base, extra, tot: base + extra }; };
  function upd() { $('#o-pa').textContent = ra.value; $('#o-visits').textContent = rv.value + (+rv.value === 1 ? ' visit' : ' visits'); $('#o-stay').textContent = rs.value + (+rs.value === 1 ? ' day' : ' days'); const v = calc();
    rd.innerHTML = `If your parent is ${ra.value} and lives to about 80, that's roughly <b>${v.yrs} more years</b>. At ${rv.value} ${+rv.value === 1 ? 'visit' : 'visits'} a year of ${rs.value} ${+rs.value === 1 ? 'day' : 'days'}, it's about <b>${v.base.toLocaleString('en-IN')} days</b> together${v.base < 365 ? `, less than one year in total` : ''}. ${cx.checked ? `One extra long weekend a year adds <b>${v.extra} days</b>, ${Math.round(v.extra / Math.max(1, v.base) * 100)} per cent more, for the cost of booking it early.` : 'Now tick the box to add one long weekend a year.'}`;
    prevN = shownN; anim = 0; tween(700, t => { anim = ease(t); o.draw(); }); }
  [ra, rv, rs].forEach(r => r.addEventListener('input', upd)); cx.addEventListener('change', upd);
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const v = calc(); const N = v.tot; shownN = Math.round(lerp(prevN, N, anim));
    const pad = 16, top = 34, aw = W - pad * 2, ah = H - top - 16;
    // choose a cell size so all dots fit
    let cell = Math.min(26, Math.floor(Math.sqrt(aw * ah / Math.max(N, 1)) * 2) / 2); while (cell > 3 && Math.floor(aw / cell) * Math.floor(ah / cell) < Math.max(N, 1)) cell -= .5;
    const cols = Math.floor(aw / cell); const r = Math.max(1.2, cell * .36);
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('ONE DOT = ONE DAY TOGETHER', pad, 18);
    c.textAlign = 'right'; c.fillStyle = C.ink; c.font = fnt(800, sm ? 15 : 18, F.mono); c.fillText(shownN.toLocaleString('en-IN') + ' days', W - pad, 22);
    for (let i = 0; i < shownN; i++) { const x = pad + (i % cols) * cell + cell / 2, y = top + Math.floor(i / cols) * cell + cell / 2; const ex = i >= v.base; c.fillStyle = ex ? C.gold : CATS.people.c; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  };
  upd(); once($('#fig-tail'), () => { prevN = 0; upd(); }, .3);
})();

/* ════ FIG 10: three weeks with the same hours ════ */
(() => {
  const o = mk('shpcv', { mh: 460 }); if (!o) return; const rd = $('#shp-read');
  const B = (d, s, e, k, t) => ({ d, s, e, k, t });
  const nisha = WEEK.filter(b => b.k !== 'open' && b.t !== 'Plan');
  // same blocks, no pattern: personal blocks at random times, meetings scattered
  const rnd = seeded(1010), none = [];
  nisha.forEach(b => {
    if (b.k === 'sleep') { none.push(b); return; }
    if (b.k === 'work') { none.push(b); return; }
    if (b.k === 'meet' || b.k === 'deep') { const len = b.e - b.s; for (let h = 0; h < len; h += 1) { const s = 9.5 + Math.floor(rnd() * 17) / 2; none.push(B(b.d, s, Math.min(s + 1, 18.5), b.k === 'meet' ? 'meet' : 'deep', b.k === 'meet' ? 'Mtg' : 'Focus')); } return; }
    const len = b.e - b.s, d = Math.floor(rnd() * 7), weekend = d >= 5, s = weekend ? 8 + Math.floor(rnd() * 24) / 2 : 18.5 + Math.floor(rnd() * 8) / 2; none.push(B(d, s, Math.min(23, s + len), b.k, b.t));
  });
  const P = [];
  [0, 1, 2, 3, 4, 5, 6].forEach(d => { P.push(B(d, 22.5, 24, 'sleep', 'Sleep')); P.push(B(d, 6, 6.25, 'sleep', '')); });
  [0, 1, 2, 3, 4].forEach(d => { P.push(B(d, 6.5, 8.5, 'people', 'Kid: breakfast, drop')); P.push(B(d, 9, 17.5, 'work', 'Work')); P.push(B(d, 17.5, 20, 'people', 'Family evening')); P.push(B(d, 21, 22, 'rest', 'Wind down')); P.push(B(d, 13, 13.5, 'rest', 'Lunch')); });
  [0, 2].forEach(d => P.push(B(d, 9, 11, 'deep', 'Deep work'))); [1, 3].forEach(d => P.push(B(d, 14, 16, 'meet', 'Meetings'))); P.push(B(4, 15.5, 17.5, 'admin', 'Admin'));
  [1, 3].forEach(d => P.push(B(d, 20.25, 21, 'body', 'Yoga'))); P.push(B(5, 7, 8, 'body', 'Walk + run'));
  P.push(B(5, 9, 12.5, 'people', 'Park, grandparents')); P.push(B(5, 14, 16, 'rest', 'Nap, open')); P.push(B(5, 19.5, 21.5, 'people', 'Couple night'));
  P.push(B(6, 7, 10, 'rest', 'Slow morning')); P.push(B(6, 10.5, 12.5, 'proj', 'Hobby (swap)')); P.push(B(6, 13, 16, 'people', 'Friends, family')); P.push(B(6, 17, 17.5, 'admin', 'Sunday twenty'));
  const SETS = { none, nisha, parent: P };
  const TXT = {
    none: 'The <b>same hours</b> of work, meetings, running, guitar and people, with no pattern. Meetings land all over the working day, so there\'s never a long block to think in. Runs and guitar move every week, so each one needs a fresh decision, and none becomes a habit. It looks busy because it <b>is</b> busy: every day is a new puzzle.',
    nisha: 'Nisha\'s shaped week. Deep work sits on the same three mornings; meetings are batched in afternoons; runs and guitar are at the same times each week. Monday starts gently with a plan, Friday ends with admin, Saturday afternoon is open, Sunday morning is slow. <b>The same hours, a third of the decisions.</b>',
    parent: 'A young parent\'s week has less free time, but shape helps even more. Mornings and evenings belong to the child; deep work goes into two protected mornings; exercise is short and fixed; the parents trade a Sunday hobby slot; and one evening a week is just for the couple. <b>Fewer hours of "mine", but every one of them is real.</b>',
  };
  let cur = 'nisha', prev = null, t = 1;
  segs('shp-pre', v => { if (v === cur) return; prev = cur; cur = v; rd.innerHTML = TXT[v]; tween(RM ? 1 : 900, k => { t = k; o.draw(); }); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const set = SETS[cur];
    const legH = 30;
    drawWeek(c, 0, 0, W, H - legH, set, { head: 22, gut: sm ? 28 : 42, hf: sm ? 10 : 12, tf: sm ? 8.5 : 10, labels: !sm, fs: 10, minH: 14, sm, step: sm ? 3 : 2, prog: (b, i) => clamp(t * 1.6 - (b.d * .08 + (b.s - 6) * .01), 0, 1) });
    c.font = fnt(700, sm ? 11 : 12.5); c.textAlign = 'left'; c.fillStyle = C.ink;
    const NOTE = { none: 'Two-hour focus blocks: 0  ·  habits at a fixed time: 0', nisha: 'Two-hour focus blocks: 3  ·  runs, guitar and calls at fixed times', parent: 'Two-hour focus blocks: 2  ·  yoga, couple night and hobby at fixed times' };
    c.fillText(sm ? NOTE[cur].split('  ·  ')[0] : NOTE[cur], 4, H - 9);
  };
  rd.innerHTML = TXT.nisha; o.draw();
})();

/* ════ FIG 11: the Sunday twenty ════ */
(() => {
  const cv = $('#ritcv'), list = $('#rit'), rd = $('#rit-read'); if (!cv || !list) return; const c = cv.getContext('2d');
  const STEPS = [
    ['Look back', 'What went well last week? Which blocks happened, and which slipped? Keep what worked.', 3],
    ['Clear the decks', 'Empty your head: notes, messages, errands, half-promises. Put them on one list.', 4],
    ['Rocks in first', 'Put this week\'s big rocks in the calendar: exercise, your project, the people you love.', 4],
    ['Check the fixed stuff', 'Meetings, deadlines, birthdays, travel, bills. Spot the heavy day early.', 3],
    ['Leave room', 'Protect a few open blocks. Move or drop anything that doesn\'t fit; say no now, not on Wednesday.', 3],
    ['One highlight a day', 'Choose one thing on each day to look forward to, and write it in.', 3],
  ];
  const wk = (() => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); })();
  const KEY = 'lrn-calendar-ritual';
  let done = []; try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.wk === wk) done = s.done; } catch (e) { }
  let shown = 0;
  list.innerHTML = STEPS.map((s, i) => `<li data-i="${i}" tabindex="0" role="checkbox" aria-checked="false"><span class="bx">✓</span><div><b>${i + 1}. ${esc(s[0])}</b><span>${esc(s[1])}</span></div><em>${s[2]} min</em></li>`).join('');
  const lis = $$('li', list);
  const toggle = i => { done = done.includes(i) ? done.filter(x => x !== i) : [...done, i]; save(); };
  lis.forEach(li => { li.addEventListener('click', () => toggle(+li.dataset.i)); li.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(+li.dataset.i); } }); });
  $('#rit-reset').addEventListener('click', () => { done = []; save(); });
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ wk, done })); } catch (e) { } render(); }
  function mins() { return done.reduce((s, i) => s + STEPS[i][2], 0); }
  function render() {
    lis.forEach((li, i) => { const on = done.includes(i); li.classList.toggle('done', on); li.setAttribute('aria-checked', String(on)); });
    const m = mins(), from = shown; tween(500, t => { shown = lerp(from, m, ease(t)); draw(); });
    rd.innerHTML = done.length === 6 ? '<b>Done: twenty minutes, and next week is planned.</b> The rocks are in, there\'s room to breathe, and every day has something good in it. See you next Sunday.' :
      done.length ? `${done.length} of 6 steps, <b>${m} of 20 minutes</b>. ${!done.includes(2) ? 'If you\'re short of time, step 3 (rocks in) is the one not to skip.' : 'Keep going: the last step is the fun one.'}` : 'Tap the first step to begin. The ring fills as the twenty minutes go by.';
  }
  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1), S = cv.clientWidth || 200; if (cv.width !== Math.round(S * dpr)) { cv.width = cv.height = Math.round(S * dpr); } c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2, R = S * .42, w = S * .1;
    c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = w; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    let a = -Math.PI / 2; STEPS.forEach((s, i) => { const span = s[2] / 20 * TAU; c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - w / 2), cy + Math.sin(a) * (R - w / 2)); c.lineTo(cx + Math.cos(a) * (R + w / 2), cy + Math.sin(a) * (R + w / 2)); c.stroke(); a += span; });
    const p = shown / 20; if (p > 0) { c.strokeStyle = shown >= 19.95 ? CATS.body.c : C.gold; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + p * TAU); c.stroke(); c.lineCap = 'butt'; }
    c.textAlign = 'center'; c.fillStyle = C.ink; c.font = fnt(900, S * .22, F.disp); c.fillText(Math.round(shown), cx, cy + S * .05); c.font = fnt(600, S * .065, F.mono); c.fillStyle = C.ax; c.fillText('OF 20 MIN', cx, cy + S * .15);
  }
  addEventListener('resize', draw); render();
})();

/* ════ FIG 12: throw the week a curveball ════ */
(() => {
  const o = mk('slkcv', { mh: 400 }); if (!o) return; const rb = $('#r-buf'), rd = $('#slk-read');
  const FREE = [4, 4, 4, 4, 4, 10, 10], TOT = FREE.reduce((a, b) => a + b, 0), PAT = ['body', 'proj', 'people', 'rest'];
  const NAMES = ['Sick child at a friend\'s', 'Deadline moved up', 'Plumber, 10 to 4', 'Friend in crisis', 'Late meeting', 'Power cut, work late', 'Surprise guests', 'Bank errand'];
  let seed = 39, res = null, t = 0, ran = false, runs = {};
  function sim(buf, sd) {
    const r = seeded(sd); const plan = FREE.map(f => f * (1 - buf / 100)), bf = FREE.map((f, i) => f - plan[i]);
    const ev = []; for (let i = 0; i < 5; i++) ev.push({ d: Math.floor(r() * 7), s: 1 + Math.floor(r() * 4) / 2, n: NAMES[Math.floor(r() * NAMES.length)] });
    const pl = plan.slice(), b = bf.slice(), hit = Array(7).fill(0), moved = Array(7).fill(0), lost = Array(7).fill(0); let dropped = 0, mv = 0;
    const snaps = [];
    ev.forEach(e => { let need = e.s; const u = Math.min(b[e.d], need); b[e.d] -= u; need -= u; const bump = Math.min(need, pl[e.d]); pl[e.d] -= bump; hit[e.d] += e.s; lost[e.d] += bump;
      let rest = bump; for (let d = e.d + 1; d < 7 && rest > 1e-9; d++) { const m = Math.min(b[d], rest); if (m > 0) { b[d] -= m; moved[d] += m; rest -= m; mv += m; } }
      dropped += rest; snaps.push({ pl: pl.slice(), b: b.slice(), hit: hit.slice(), moved: moved.slice(), dropped, mv, e }); });
    return { ev, plan, bf, snaps, dropped, mv };
  }
  function run() { res = sim(+rb.value, seed); ran = true; runs[rb.value] = res.dropped; tween(RM ? 1 : 3200, k => { t = k; o.draw(); }, read); read(); }
  function read() { $('#o-buf').textContent = rb.value + '%'; if (!ran) { rd.innerHTML = `Nisha's plans fill <b>${100 - rb.value}%</b> of her ${TOT} free hours. Press the button to see what five ordinary surprises do to the week.`; return; }
    if (t < 1) { rd.textContent = 'Surprises landing…'; return; }
    const d = res.dropped, others = Object.keys(runs).filter(k => k !== rb.value).map(k => `${k}% buffer → ${fmtH(runs[k])} lost`).slice(-2).join('; ');
    rd.innerHTML = `${res.ev.length} surprises, ${fmtH(res.ev.reduce((s, e) => s + e.s, 0))} in all. With <b>${rb.value}% buffer</b>, ${d < .05 ? `<b>nothing</b> was lost: every bumped plan moved into open space later in the week` : `<b>${fmtH(d)} of plans were dropped</b>${res.mv > .05 ? `, and ${fmtH(res.mv)} were moved into later open time` : ', with nowhere to move them'}`}. ${others ? `(Earlier runs: ${others}.)` : +rb.value < 15 ? 'Now raise the buffer to 20% and throw the same curveballs.' : ''}`; }
  const fmtH = h => (Math.round(h * 2) / 2) + ' h';
  rb.addEventListener('input', () => { ran = false; t = 0; o.draw(); read(); });
  $('#slk-run').addEventListener('click', run);
  $('#slk-again').addEventListener('click', () => { seed = (seed * 7 + 13) % 997 + 1; runs = {}; run(); });
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const buf = +rb.value;
    const X0 = sm ? 10 : 20, pileW = sm ? 62 : 110, X1 = W - pileW - 14, cw = (X1 - X0) / 7, Y0 = H - 30, Y1 = 46, sc = (Y0 - Y1) / 10;
    const plan0 = FREE.map(f => f * (1 - buf / 100));
    const k = ran && res ? Math.min(res.snaps.length, Math.floor(t * (res.snaps.length + .6))) : 0;
    const sn = k > 0 ? res.snaps[k - 1] : null;
    for (let d = 0; d < 7; d++) {
      const x = X0 + d * cw + 3, w = cw - 6; c.font = fnt(800, sm ? 10 : 12); c.textAlign = 'center'; c.fillStyle = C.ax; c.fillText(sm ? DAYS[d][0] : DAYS[d], x + w / 2, Y0 + 18);
      c.fillStyle = 'rgba(255,255,255,.04)'; rr(c, x, Y0 - FREE[d] * sc, w, FREE[d] * sc, 6); c.fill();
      const pl = sn ? sn.pl[d] : plan0[d], hit = sn ? sn.hit[d] : 0, mvd = sn ? sn.moved[d] : 0;
      let y = Y0;
      // planned blocks as 1-hour tiles
      let left = pl, i = 0; while (left > 1e-6) { const h = Math.min(1, left); block(c, x, y - h * sc + 1, w, h * sc - 2, PAT[(i + d) % 4], '', { r: 3 }); y -= h * sc; left -= h; i++; }
      if (mvd > 1e-6) { c.fillStyle = 'rgba(246,201,69,.85)'; rr(c, x, y - mvd * sc + 1, w, mvd * sc - 2, 3); c.fill(); hatch(c, x, y - mvd * sc + 1, w, mvd * sc - 2, 'rgba(42,33,28,.35)', 5); y -= mvd * sc; }
      const top = Y0 - FREE[d] * sc, redH = Math.min(hit, FREE[d] - pl - mvd) * sc;
      if (redH > 1) { c.fillStyle = '#e0483a'; rr(c, x, y - redH + 1, w, redH - 2, 3); c.fill(); if (!sm && redH > 18) { c.font = fnt(800, 10); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('surprise', x + w / 2, y - redH + 14); } y -= redH; }
      const bLeft = y - top; if (bLeft > 3) { c.save(); c.setLineDash([4, 3]); c.strokeStyle = 'rgba(251,244,232,.45)'; c.lineWidth = 1.3; rr(c, x + 1, top + 1, w - 2, bLeft - 2, 4); c.stroke(); c.restore(); }
    }
    // dropped pile
    const px = X1 + 14, dr = sn ? sn.dropped : 0; c.font = fnt(800, sm ? 10 : 12); c.textAlign = 'center'; c.fillStyle = '#ff8f7f'; c.fillText('Dropped', px + pileW / 2, Y0 + 18);
    let left = dr, yy = Y0, j = 0; while (left > 1e-6) { const h = Math.min(1, left); c.globalAlpha = .75; block(c, px + 4 + (j % 2) * 4, yy - h * sc + 1, pileW - 12, h * sc - 2, PAT[j % 4], '', { r: 3 }); c.globalAlpha = 1; yy -= h * sc; left -= h; j++; }
    c.font = fnt(800, sm ? 13 : 18, F.mono); c.fillStyle = C.ink; c.fillText(fmtH(dr), px + pileW / 2, Math.max(Y1, yy - 8));
    // legend + current event
    c.textAlign = 'left'; c.font = fnt(600, sm ? 9.5 : 11, F.mono); c.fillStyle = C.ax; c.fillText(sm ? 'FREE TIME PER DAY' : 'FREE TIME PER DAY · coloured = plans · dashed = open buffer · gold = moved here · red = surprise', X0, 20);
    if (sn && t < 1) { label(c, `${DAYS[sn.e.d]}: ${sn.e.n} (${sn.e.s} h)`, X0 + sn.e.d * cw + cw / 2, 40, '#ff8f7f', 'center'); }
  };
  read(); o.draw();
})();

/* ════ FIG 13: the look-forward effect ════ */
(() => {
  const o = mk('ahdcv', { mh: 360 }); if (!o) return; const ra = $('#r-ahead'), ct = $('#c-treat'), rd = $('#ahd-read');
  const N = 13; let cur = null;
  function model() { const T = +ra.value, tr = ct.checked; return Array.from({ length: N }, (_, w) => { const ant = T && w < T ? 14 * Math.exp(-(T - w) / 3) : 0, trip = T && w === T ? 22 : T && w === T + 1 ? 4 : 0, treat = tr ? 6 : 0; return { ant, trip, treat }; }); }
  function read() { const T = +ra.value; $('#o-ahead').textContent = T ? 'week ' + T : 'no trip'; const m = model(), ant = m.reduce((s, v) => s + v.ant, 0), trip = m.reduce((s, v) => s + v.trip, 0), tr = m.reduce((s, v) => s + v.treat, 0);
    rd.innerHTML = !T ? `With no trip booked, the weeks are flat${ct.checked ? ', lifted a little by the weekly treat' : ''}. Move the slider to book something.` :
      `In this model the trip itself adds <b>${Math.round(trip)}</b> points of good feeling, and <b>looking forward to it adds ${Math.round(ant)}</b>${ant > trip ? ', more than the trip' : ''}. Book it later and there's less to look forward to; book it now and you get weeks of anticipation. ${ct.checked ? `The small weekly treat adds <b>${tr}</b>, the biggest of all, because it happens every week.` : 'Now tick the weekly treat.'}`; }
  [ra, ct].forEach(el => el.addEventListener('input', () => { const tgt = model(); const from = cur ? cur.map(v => ({ ...v })) : tgt; tween(500, k => { cur = tgt.map((v, i) => ({ ant: lerp(from[i].ant, v.ant, ease(k)), trip: lerp(from[i].trip, v.trip, ease(k)), treat: lerp(from[i].treat, v.treat, ease(k)) })); o.draw(); }); read(); }));
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H); const m = cur || model(); const X0 = sm ? 30 : 46, X1 = W - 16, Y0 = H - 34, Y1 = 30, sx = w => X0 + (w + .5) / N * (X1 - X0), bw = (X1 - X0) / N * .62, sy = v => Y0 - v / 90 * (Y0 - Y1);
    grid(c, X0, X1, [0, 30, 60, 90], sy, v => v);
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('HOW GOOD THE WEEK FEELS (ILLUSTRATIVE)', X0, Y1 - 12);
    m.forEach((v, w) => { const x = sx(w) - bw / 2; let y = Y0; const seg = (val, col) => { if (val < .05) return; const h = sy(0) - sy(val); c.fillStyle = col; rr(c, x, y - h, bw, h, 3); c.fill(); y -= h; };
      seg(50, 'rgba(165,157,147,.5)'); seg(v.treat, C.gold); seg(v.ant, CATS.people.c); seg(v.trip, '#ff9a3c');
      c.font = fnt(600, 10, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; if (!sm || w % 2 === 0) c.fillText(sm ? w : 'wk ' + w, sx(w), Y0 + 16); });
    const T = +ra.value; if (T) { label(c, sm ? 'trip' : 'the trip', sx(T), sy(50 + (m[T]?.treat || 0) + (m[T]?.trip || 0)) - 8, '#ff9a3c', 'center'); }
    if (!sm) { const L = [['an ordinary week', 'rgba(165,157,147,.8)'], ['weekly treat', C.gold], ['anticipation', CATS.people.c], ['the trip itself', '#ff9a3c']]; let lx = X1; c.font = fnt(700, 11.5); for (let i = L.length - 1; i >= 0; i--) { const tw = c.measureText(L[i][0]).width; lx -= tw + 30; c.fillStyle = L[i][1]; rr(c, lx, Y1 - 22, 12, 12, 3); c.fill(); c.fillStyle = C.ink; c.textAlign = 'left'; c.fillText(L[i][0], lx + 17, Y1 - 12); } }
  };
  read(); o.draw();
})();

/* ════ FIG 14: miss once, miss twice ════ */
(() => {
  const o = mk('stkcv', { mh: 360 }); if (!o) return; const rd = $('#stk-read'); const N = 84, k = .044;
  let miss = new Set();
  function curve(ms) { const a = []; let A = 0, run = 0; for (let i = 0; i < N; i++) { if (ms.has(i)) { run++; A *= 1 - (.01 + .02 * (run - 1)); } else { run = 0; A += k * (1 - A); } a.push(A); } return a; }
  const BASE = curve(new Set());
  function read() { const a = curve(miss), f = a[N - 1], b = BASE[N - 1], to80 = a.findIndex(v => v >= .8), base80 = BASE.findIndex(v => v >= .8); let maxRun = 0, r = 0; for (let i = 0; i < N; i++) { r = miss.has(i) ? r + 1 : 0; maxRun = Math.max(maxRun, r); }
    rd.innerHTML = !miss.size ? `Never missing, the habit feels <b>${Math.round(b * 100)}% automatic</b> by week twelve and passes 80% on day ${base80 + 1}. Now miss a day.` :
      `${miss.size} missed ${miss.size === 1 ? 'day' : 'days'}${maxRun > 1 ? `, the longest run ${maxRun} in a row` : ''}. The habit ends at <b>${Math.round(f * 100)}%</b> (${Math.round(b * 100)}% if you'd never missed)${to80 >= 0 ? ` and passes 80% on day ${to80 + 1}` : ' and never reaches 80%'}. ${maxRun <= 1 ? 'Single misses barely dent it, as Lally found.' : maxRun >= 5 ? 'A run of misses is what really costs you: the old habit of not doing it starts to win.' : 'Two in a row starts to hurt. Never miss twice.'}`; }
  function geo() { const { W, H, sm } = o; const gx = sm ? 10 : 30, gw = W - gx * 2, cols = 12, cs = Math.min(gw / cols, sm ? 18 : 22), gh = cs * 7, gx0 = sm ? gx : gx; return { gx: gx0, gy: 26, cs, cols, X0: sm ? 34 : 50, X1: W - 16, Y1: 26 + gh + 34, Y0: H - 28 }; }
  o.draw = () => {
    const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H); const a = curve(miss);
    c.font = fnt(600, 10.5, F.mono); c.fillStyle = C.ax; c.textAlign = 'left'; c.fillText('12 WEEKS · TAP A DAY TO MISS IT', g.gx, 16);
    for (let i = 0; i < N; i++) { const col = Math.floor(i / 7), row = i % 7, x = g.gx + col * (W - g.gx * 2) / 12, y = g.gy + row * g.cs, w = (W - g.gx * 2) / 12 - 3; const ms = miss.has(i); c.fillStyle = ms ? '#e0483a' : `rgba(63,191,127,${.25 + a[i] * .75})`; rr(c, x, y, w, g.cs - 3, 3); c.fill(); if (ms && w > 12) { c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + w / 2 - 4, y + g.cs / 2 - 5.5); c.lineTo(x + w / 2 + 4, y + g.cs / 2 + 2.5); c.moveTo(x + w / 2 + 4, y + g.cs / 2 - 5.5); c.lineTo(x + w / 2 - 4, y + g.cs / 2 + 2.5); c.stroke(); } }
    const sx = i => g.X0 + i / (N - 1) * (g.X1 - g.X0), sy = v => g.Y0 - v * (g.Y0 - g.Y1);
    grid(c, g.X0, g.X1, [0, .5, 1], sy, v => Math.round(v * 100) + '%');
    dashed(c, g.X0, sy(.8), g.X1, sy(.8), 'rgba(246,201,69,.5)'); c.font = fnt(600, 10, F.mono); c.fillStyle = C.gold; c.textAlign = 'right'; c.fillText('80%', g.X1, sy(.8) - 4);
    if (miss.size) { c.globalAlpha = .35; line(c, BASE.map((v, i) => [sx(i), sy(v)]), C.ink, 2); c.globalAlpha = 1; }
    line(c, a.map((v, i) => [sx(i), sy(v)]), CATS.body.c, 3.5);
    miss.forEach(i => { c.fillStyle = '#e0483a'; c.beginPath(); c.arc(sx(i), sy(a[i]), 3.5, 0, TAU); c.fill(); });
    c.font = fnt(600, 10, F.mono); c.fillStyle = C.ax; c.textAlign = 'center'; [0, 21, 42, 63, 83].forEach(i => xt(c, 'day ' + (i + 1), sx(i), g.X0, g.X1, g.Y0 + 16));
  };
  o.cv.addEventListener('pointerdown', e => { const p = ptr(o, e), g = geo(), cwid = (o.W - g.gx * 2) / 12; const col = Math.floor((p.x - g.gx) / cwid), row = Math.floor((p.y - g.gy) / g.cs); if (col < 0 || col > 11 || row < 0 || row > 6) return; const i = col * 7 + row; miss.has(i) ? miss.delete(i) : miss.add(i); o.draw(); read(); });
  $('#stk-one').addEventListener('click', () => { const free = [...Array(N).keys()].filter(i => !miss.has(i) && i > 5 && i < 80 && !miss.has(i - 1) && !miss.has(i + 1)); if (free.length) miss.add(free[Math.floor(Math.random() * free.length)]); o.draw(); read(); });
  $('#stk-week').addEventListener('click', () => { for (let i = 35; i < 42; i++) miss.add(i); o.draw(); read(); });
  $('#stk-reset').addEventListener('click', () => { miss = new Set(); o.draw(); read(); });
  read(); o.draw();
})();

/* ════ FIG 15: pick your calendar ════ */
(() => {
  const out = $('#tool-out'); if (!out) return; let q1 = 'android', q2 = 'google', q3 = 'simple';
  const T = {
    google: ['G', '#5b8def', 'Google Calendar', 'Free, on every device, and built into Android and Gmail. Make your seven colour calendars, switch on Indian holidays, and turn on speedy meetings.'],
    outlook: ['O', '#3f6fd1', 'Outlook', 'Your workplace already lives here, so your week should too. Add personal blocks marked private (runs, guitar, family) so colleagues see you as busy and stop booking over them.'],
    apple: ['A', '#8a6cf0', 'Apple Calendar', 'Free and simple on iPhone, iPad and Mac. If you share plans with an Android-using partner or family, add your Google account to it and keep the shared calendar there.'],
    paper: ['✎', '#f6c945', 'Plus: a paper weekly planner', 'Do your Sunday twenty on paper with a pen, then copy the fixed blocks into your phone so you get reminders. The paper is for thinking; the phone is for remembering.'],
    reclaim: ['R', '#3fbf7f', 'Plus: an auto-scheduler', 'Reclaim.ai or Motion can find time for habits and tasks and defend it from meetings. Set up your main calendar first, and add one only when you\'re keeping it every week. Most charge for full features.'],
    notion: ['N', '#2a211c', 'Plus: Notion Calendar', 'A free, beautifully designed app on top of your Google account, with great keyboard shortcuts. Same calendar underneath, nicer to look at every day.'],
    fant: ['F', '#e0483a', 'Plus: Fantastical', 'A paid, polished app for Apple devices, where you type "guitar Tuesday 7:30pm every week" and it understands. Worth it if you live in your calendar.'],
    simple: ['✓', '#a59d93', 'That\'s all you need', 'One app, set up properly, opened every day. Skip the add-ons until the Sunday habit is solid.'],
  };
  function pick() { const main = q2 === 'ms' ? 'outlook' : q2 === 'google' ? 'google' : q1 === 'iphone' ? 'apple' : 'google';
    const extra = q3 === 'paper' ? 'paper' : q3 === 'auto' ? 'reclaim' : q3 === 'pretty' ? (q1 === 'iphone' ? 'fant' : (main === 'outlook' ? 'simple' : 'notion')) : 'simple';
    const card = (k, alt) => { const v = T[k]; return `<div class="tool${alt ? ' alt2' : ''}"><div class="ic" style="background:${v[1]}${k === 'paper' ? ';color:#2a211c' : ''}">${v[0]}</div><div><h4>${esc(v[2])}</h4><p>${esc(v[3])}</p></div></div>`; };
    out.innerHTML = card(main, false) + card(extra, true); }
  segs('tq1', v => { q1 = v; pick(); }); segs('tq2', v => { q2 = v; pick(); }); segs('tq3', v => { q3 = v; pick(); }); pick();
})();

/* ════ FIG 16: build your first week ════ */
(() => {
  const o = mk('wbcv', { mh: 520 }); if (!o) return; const pal = $('#wb-pal'), sum = $('#wb-sum'), rd = $('#wb-read'), KEY = 'lrn-calendar-week', IKEY = 'lrn-calendar-ideal';
  const H0 = 6, H1 = 24, S = (H1 - H0) * 2; let cells = Array(7 * S).fill(null), cur = 'deep', mode = null, painting = false;
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(s) && s.length === 7 * S) cells = s; } catch (e) { }
  const KEYS = [...CAT7, 'sleep'];
  pal.innerHTML = KEYS.map(k => `<button type="button" data-k="${k}"${k === cur ? ' class="on"' : ''}><i style="background:${CATS[k].c}"></i>${CATS[k].n}</button>`).join('');
  $$('button', pal).forEach(b => b.addEventListener('click', () => { cur = b.dataset.k; $$('button', pal).forEach(x => x.classList.toggle('on', x === b)); }));
  const NI = { work: 36, deep: 12, proj: 4.5, people: 10, body: 4.5, rest: 16, admin: 22 };
  const ideal = () => { try { return { ...NI, ...(JSON.parse(localStorage.getItem(IKEY) || 'null') || {}) }; } catch (e) { return NI; } };
  function geo() { const { W, H, sm } = o, gut = sm ? 30 : 46, head = 24; return { gut, head, cw: (W - gut) / 7, rh: (H - head - 4) / S }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cells)); } catch (e) { } }
  function summary() { const hrs = {}; KEYS.forEach(k => hrs[k] = 0); cells.forEach(k => { if (k) hrs[k] += .5; }); const id = ideal();
    sum.innerHTML = KEYS.map(k => `<span><i style="background:${CATS[k].c}"></i>${CATS[k].n} <b>${hrs[k]} h</b>${id && id[k] != null && k !== 'sleep' ? ` <small>/ ${id[k]}</small>` : ''}</span>`).join('');
    const filled = cells.filter(Boolean).length / 2, awake = 7 * (H1 - H0) - hrs.sleep, free = awake - hrs.work - hrs.deep, planned = hrs.proj + hrs.people + hrs.body + hrs.rest + hrs.admin, openH = Math.max(0, free - planned), pct = free > 0 ? Math.round(openH / free * 100) : 0;
    rd.innerHTML = !filled ? 'An empty week. Pick a colour and paint, or start from Nisha\'s week and change it into yours.' :
      `You've placed <b>${filled} hours</b>. Outside work, <b>${Math.round(openH)} of ${Math.round(free)} hours (${pct}%)</b> are still open. ${pct < 15 ? 'That\'s very full: leave a few blocks blank for surprises.' : pct > 60 ? 'Lots of space: are your big rocks in? Body, a project and people first.' : 'A good balance: room to breathe, and the rocks are in.'} ${hrs.body === 0 ? 'No body blocks yet. ' : ''}${hrs.people === 0 ? 'No people blocks yet. ' : ''}${hrs.rest === 0 ? 'No rest yet: put it in first. ' : ''}`; }
  o.draw = () => {
    const { c, W, H, sm } = o, g = geo(); c.clearRect(0, 0, W, H);
    c.fillStyle = '#fffbf3'; rr(c, 0, 0, W, H, 10); c.fill();
    c.strokeStyle = 'rgba(42,33,28,.07)'; c.lineWidth = 1; for (let i = 0; i <= S; i++) { const y = g.head + i * g.rh; c.strokeStyle = i % 2 ? 'rgba(42,33,28,.04)' : 'rgba(42,33,28,.1)'; c.beginPath(); c.moveTo(g.gut, y); c.lineTo(W, y); c.stroke(); }
    for (let d = 0; d <= 7; d++) { c.strokeStyle = 'rgba(42,33,28,.1)'; c.beginPath(); c.moveTo(g.gut + d * g.cw, g.head); c.lineTo(g.gut + d * g.cw, H); c.stroke(); }
    c.font = fnt(800, sm ? 11 : 13); c.textAlign = 'center'; c.fillStyle = '#6b5f55'; DAYS.forEach((dn, d) => c.fillText(sm ? dn[0] : dn, g.gut + d * g.cw + g.cw / 2, g.head - 7));
    c.font = fnt(500, sm ? 8.5 : 10, F.mono); c.textAlign = 'right'; for (let h = H0; h < H1; h += (sm ? 3 : 2)) c.fillText(hshort(h), g.gut - 4, g.head + (h - H0) * 2 * g.rh + 9);
    for (let d = 0; d < 7; d++) { let i = 0; while (i < S) { const k = cells[d * S + i]; if (!k) { i++; continue; } let j = i; while (j < S && cells[d * S + j] === k) j++; block(c, g.gut + d * g.cw + 2, g.head + i * g.rh + 1, g.cw - 4, (j - i) * g.rh - 2, k, sm ? '' : CATS[k].n, { fs: 10, minH: 14, r: 4 }); i = j; } }
  };
  function cellAt(e) { const p = ptr(o, e), g = geo(); const d = Math.floor((p.x - g.gut) / g.cw), i = Math.floor((p.y - g.head) / g.rh); return d >= 0 && d < 7 && i >= 0 && i < S ? d * S + i : -1; }
  o.cv.addEventListener('pointerdown', e => { const ix = cellAt(e); if (ix < 0) return; mode = cells[ix] === cur ? null : cur; cells[ix] = mode; painting = true; o.cv.setPointerCapture(e.pointerId); o.draw(); e.preventDefault(); });
  o.cv.addEventListener('pointermove', e => { if (!painting) return; const ix = cellAt(e); if (ix >= 0 && cells[ix] !== mode) { cells[ix] = mode; o.draw(); } });
  const end = () => { painting = false; save(); summary(); }; o.cv.addEventListener('pointerup', end); o.cv.addEventListener('pointercancel', end);
  $('#wb-tpl').addEventListener('click', () => { const nc = Array(7 * S).fill(null); WEEK.forEach(b => { if (b.k === 'open') return; const k = b.k === 'meet' ? 'work' : b.k; for (let h = b.s; h < b.e - 1e-6; h += .5) { const i = Math.round((h - H0) * 2); if (i >= 0 && i < S) nc[b.d * S + i] = k; } });
    const from = cells.slice(); tween(RM ? 1 : 900, t => { const lim = t * 7; cells = nc.map((k, ix) => Math.floor(ix / S) < lim ? k : from[ix]); o.draw(); }, () => { cells = nc; o.draw(); end(); }); });
  $('#wb-clear').addEventListener('click', () => { cells = Array(7 * S).fill(null); o.draw(); end(); });
  $('#wb-print').addEventListener('click', () => print());
  addEventListener('lrn-ideal', summary);
  summary(); o.draw();
})();
})();
