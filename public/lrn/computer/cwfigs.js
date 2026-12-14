/* lrn · No.41 · Made of Switches — figures 11–20 and the quiz. Uses helpers from cw.js (window.__cw). */
(() => {
'use strict';
const { $, $$, RM, clamp, lerp, TAU, esc, seeded, bin, hex, C, F, fnt, HI, LO, sig, mk, loop, once, tween, label, rr, segs, togBtn, gateGeom, gateSVG, wireSVG, LOGIC, lamp, GLOW, svgSet, drawBlocks, build } = window.__cw;

/* ════ FIG 11: SR latch ════ */
(() => {
  const svg = $('#latchsvg'), rd = $('#latch-read'), bS = $('#l-set'), bR = $('#l-reset'); if (!svg) return;
  let S = 0, R = 0, Q = 0, Qb = 1, last = '';
  function settle() { for (let k = 0; k < 6; k++) { Q = LOGIC.NOR(R, Qb); Qb = LOGIC.NOR(S, Q); } }
  function draw() {
    const gx = 400, w = 100, h = 70, y1 = 60, y2 = 200;
    const g1 = gateGeom('NOR', gx, y1, w, h), g2 = gateGeom('NOR', gx, y2, w, h);
    let s = '';
    // inputs
    s += wireSVG([[120, g1.ia[1]], g1.ia], R) + wireSVG([[120, g2.ib[1]], g2.ib], S);
    // feedback: Q (top out) → bottom gate input A
    const q1 = [g1.ox, g1.oy], q2 = [g2.ox, g2.oy];
    s += wireSVG([q1, [q1[0] + 40, q1[1]], [q1[0] + 40, 158], [gx - 50, 172], [gx - 50, g2.ia[1]], g2.ia], Q);
    s += wireSVG([q2, [q2[0] + 70, q2[1]], [q2[0] + 70, 182], [gx - 80, 146], [gx - 80, g1.ib[1]], g1.ib], Qb);
    s += wireSVG([q1, [800, q1[1]]], Q) + wireSVG([[q2[0] + 70, q2[1]], [800, q2[1]]], Qb);
    s += gateSVG('NOR', gx, y1, w, h, Q, 'NOR') + gateSVG('NOR', gx, y2, w, h, Qb, 'NOR');
    s += lamp(830, q1[1], Q, 'Q (the bit)') + `<circle cx="830" cy="${q2[1]}" r="14" fill="${Qb ? C.hi2 : '#24211a'}" stroke="${Qb ? HI : C.edge}" stroke-width="2"/><text x="830" y="${q2[1] + 34}" text-anchor="middle" font-family='${F.mono}' font-size="12" fill="${C.mute}">Q̄ (opposite)</text>`;
    [['Reset', R, g1.ia[1]], ['Set', S, g2.ib[1]]].forEach(([n, v, y]) => { s += `<rect x="30" y="${y - 18}" width="90" height="36" rx="8" fill="${v ? HI : '#1f1d17'}" stroke="${v ? HI : C.edge}" stroke-width="2"/><text x="75" y="${y + 5}" text-anchor="middle" font-family='${F.mono}' font-size="14" font-weight="700" fill="${v ? C.bg : C.ink}">${n} ${v}</text>`; });
    s += `<text x="640" y="160" font-family='${F.hand}' font-size="18" fill="${C.copper}">each output feeds</text><text x="640" y="180" font-family='${F.hand}' font-size="18" fill="${C.copper}">the other gate</text>`;
    svgSet(svg, s);
    rd.innerHTML = S && R ? `Both pressed: both outputs are forced to 0, the "forbidden" state. Real designs avoid it.` : S ? `Set is held: the bottom gate's output drops to 0, which lets the top gate's output rise. <b>Q = 1.</b> Now let go.` : R ? `Reset is held: the top gate is forced to 0. <b>Q = 0.</b> Now let go.` : last === 'S' ? `You let go of Set, yet <b>Q is still 1</b>. Nothing is pressed; the two gates are holding each other in place. That's one bit of memory.` : last === 'R' ? `Released: <b>Q stays 0</b> until someone presses Set. The circuit remembers what happened last.` : `Q is 0. Press and hold Set.`;
  }
  function hold(btn, which) {
    let viaPtr = false;
    const on = () => { if (which === 'S') S = 1; else R = 1; settle(); draw(); };
    const off = () => { if (which === 'S') { if (!S) return; S = 0; } else { if (!R) return; R = 0; } last = which; settle(); draw(); };
    btn.addEventListener('pointerdown', e => { viaPtr = true; btn.setPointerCapture(e.pointerId); on(); });
    ['pointerup', 'pointercancel'].forEach(ev => btn.addEventListener(ev, off));
    btn.addEventListener('click', () => { if (viaPtr) { viaPtr = false; return; } on(); setTimeout(off, 700); });
  }
  hold(bS, 'S'); hold(bR, 'R'); settle(); draw();
})();

/* ════ FIG 12: clock and flip-flop timing ════ */
(() => {
  const o = mk('clkcv', { mh: 300 }), rd = $('#clk-read'); if (!$('#clk-play')) return;
  const N = 32; // quarter-cycles; rising edges at 0,4,8…
  let D = [0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  let head = N, playing = false, slots = [];
  const clk = s => (s % 4) < 2 ? 1 : 0;
  function Qs() { const q = []; let v = 0; for (let s = 0; s < N; s++) { if (s % 4 === 0) v = D[s]; q.push(v); } return q; }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 44 : 70, Rr = W - 14, sw = (Rr - L) / N, rows = [['CLK', H * .2], ['D', H * .5], ['Q', H * .8]], amp = sm ? 18 : 24, q = Qs();
    slots = [];
    for (let s = 0; s < N; s += 4) { const x = L + s * sw; c.strokeStyle = 'rgba(61,139,255,.45)'; c.setLineDash([3, 5]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, 10); c.lineTo(x, H - 8); c.stroke(); c.setLineDash([]); }
    rows.forEach(([n, y], ri) => {
      c.fillStyle = C.mute; c.font = fnt(700, sm ? 11 : 13, F.mono); c.textAlign = 'left'; c.fillText(n, 8, y + 4);
      const val = s => ri === 0 ? clk(s) : ri === 1 ? D[s] : q[s];
      c.lineWidth = 3; c.lineJoin = 'round';
      for (let s = 0; s < N; s++) {
        const x0 = L + s * sw, x1 = x0 + sw, v = val(s), yy = y + (v ? -amp / 2 : amp / 2), past = s < head;
        c.strokeStyle = past ? (ri === 0 ? C.blue : ri === 1 ? '#7fd9a4' : HI) : 'rgba(246,241,228,.12)';
        c.beginPath(); if (s > 0 && val(s - 1) !== v) { c.moveTo(x0, y + (val(s - 1) ? -amp / 2 : amp / 2)); c.lineTo(x0, yy); } else c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke();
        if (ri === 1) { slots.push({ x0, x1, y0: y - amp, y1: y + amp, s }); if (v && past) { c.fillStyle = 'rgba(54,194,117,.08)'; c.fillRect(x0, y - amp / 2, sw, amp); } }
        if (ri === 2 && v && past) { c.fillStyle = 'rgba(255,176,0,.1)'; c.fillRect(x0, y - amp / 2, sw, amp); }
      }
    });
    // edge sample dots
    for (let s = 0; s < N; s += 4) { if (s >= head) break; const x = L + s * sw, y = rows[1][1] + (D[s] ? -amp / 2 : amp / 2); c.fillStyle = HI; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); }
    if (head < N) { const x = L + head * sw; c.strokeStyle = C.hi2; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 6); c.lineTo(x, H - 6); c.stroke(); }
    if (!sm) { c.fillStyle = C.mute; c.font = fnt(500, 11, F.mono); c.textAlign = 'right'; c.fillText('dashed = rising edge: Q copies D here, and only here', Rr, H - 6); }
    let dc = 0, qc = 0; for (let s = 1; s < N; s++) { if (D[s] !== D[s - 1]) dc++; if (q[s] !== q[s - 1]) qc++; }
    rd.innerHTML = `D changed <b>${dc}</b> times; Q changed only <b>${qc}</b> times, always exactly on a tick. Wiggles between ticks (like the brief blips on D) never reach the output. That's how a register ignores half-finished results.`;
  };
  o.cv.addEventListener('click', e => { const [x, y] = o.pt(e); const sl = slots.find(s => x >= s.x0 && x < s.x1 && y >= s.y0 - 10 && y <= s.y1 + 10); if (!sl) return; D[sl.s] ^= 1; o.draw(); });
  o.cv.style.cursor = 'pointer';
  function play() { if (playing) return; playing = true; head = 0; const t0 = performance.now(); const f = now => { head = Math.min(N, Math.floor((now - t0) / 140)); o.draw(); if (head < N) requestAnimationFrame(f); else playing = false; }; if (RM) { head = N; playing = false; o.draw(); } else requestAnimationFrame(f); }
  $('#clk-play').addEventListener('click', play);
  $('#clk-rand').addEventListener('click', () => { const r = seeded(Date.now() % 9999 + 3); D = D.map(() => r() < .5 ? 1 : 0); head = N; o.draw(); });
  o.draw(); once(o.cv, play);
})();

/* ════ FIG 13: RAM ════ */
(() => {
  const o = mk('ramcv', { mh: 480, min: 400 }), rd = $('#ram-read'), ar = $('#ram-addr'), dr = $('#ram-data'); if (!ar) return;
  const mem = new Array(16).fill(0); 'HI CHHOTU'.split('').forEach((ch, i) => mem[i] = ch.charCodeAt(0));
  let addr = 0, data = 42, outV = null, flash = 0;
  ar.innerHTML = [3, 2, 1, 0].map(i => `<button type="button" class="tog stack" data-i="${i}"></button>`).join('');
  dr.innerHTML = [7, 6, 5, 4, 3, 2, 1, 0].map(i => `<button type="button" class="tog" data-i="${i}" style="min-width:0;flex:1"></button>`).join('');
  function syncBtns() { $$('button', ar).forEach(b => togBtn(b, (addr >> b.dataset.i) & 1, 1 << b.dataset.i)); $$('button', dr).forEach(b => { const v = (data >> b.dataset.i) & 1; b.classList.toggle('on', !!v); b.textContent = v; }); }
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const top = 16, rh = (H - top - (sm ? 40 : 46)) / 16, decX = sm ? 8 : 20, decW = sm ? 64 : 120, gx = decX + decW + (sm ? 16 : 40), cell = Math.min((W - gx - (sm ? 60 : 150)) / 8, rh * 1.9), gw = cell * 8;
    // decoder box
    c.fillStyle = '#1f1d17'; c.strokeStyle = C.blue; c.lineWidth = 2; rr(c, decX, top, decW, rh * 16, 8); c.fill(); c.stroke();
    c.save(); c.translate(decX + 14, top + rh * 8); c.rotate(-Math.PI / 2); c.fillStyle = '#7fb2ff'; c.font = fnt(700, sm ? 10 : 12, F.mono); c.textAlign = 'center'; c.fillText(`DECODER · address ${bin(addr, 4)}`, 0, 0); c.restore();
    for (let r = 0; r < 16; r++) {
      const y = top + r * rh, on = r === addr, yc = y + rh / 2;
      c.font = fnt(600, sm ? 9 : 11, F.mono); c.textAlign = 'right'; c.fillStyle = on ? C.hi2 : C.mute; c.fillText(sm ? r : bin(r, 4), decX + decW - 6, yc + 4);
      c.strokeStyle = on ? HI : LO; c.lineWidth = on ? 3 : 1.2; c.beginPath(); c.moveTo(decX + decW, yc); c.lineTo(gx - 4, yc); c.stroke();
      if (on) { c.fillStyle = flash > 0 ? 'rgba(255,176,0,.35)' : 'rgba(255,176,0,.13)'; rr(c, gx - 4, y + 1, gw + 8, rh - 2, 5); c.fill(); }
      for (let b = 0; b < 8; b++) { const v = (mem[r] >> (7 - b)) & 1; c.fillStyle = v ? (on ? HI : 'rgba(255,176,0,.55)') : (on ? '#3a3628' : '#24211a'); rr(c, gx + b * cell + 2, y + 2.5, cell - 4, rh - 5, 3); c.fill(); }
      c.textAlign = 'left'; c.font = fnt(600, sm ? 9.5 : 11.5, F.mono); c.fillStyle = on ? C.hi2 : C.mute; const ch = mem[r] >= 33 && mem[r] <= 126 ? String.fromCharCode(mem[r]) : mem[r] === 32 ? '␣' : ''; c.fillText(sm ? String(mem[r]) : `${String(mem[r]).padStart(3, ' ')}  ${ch}`, gx + gw + 10, y + rh / 2 + 4);
    }
    // data out
    const by = H - (sm ? 22 : 24); c.fillStyle = C.mute; c.font = fnt(700, sm ? 11 : 13, F.mono); c.textAlign = 'left';
    c.fillText(outV == null ? 'data out: press Read' : `data out: ${bin(outV)} = ${outV}${outV >= 33 && outV <= 126 ? ` "${String.fromCharCode(outV)}"` : ''}`, gx, by);
  };
  function anim() { flash = 1; o.draw(); setTimeout(() => { flash = 0; o.draw(); }, 350); }
  ar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; addr ^= 1 << b.dataset.i; outV = null; syncBtns(); o.draw(); rd.innerHTML = `Address <code>${bin(addr, 4)}</code> = row <b>${addr}</b>. Only the decoder's gate for ${addr} sees its exact pattern, so only that row is connected.`; });
  dr.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; data ^= 1 << b.dataset.i; syncBtns(); rd.innerHTML = `Data ready to write: <code>${bin(data)}</code> = <b>${data}</b>${data >= 33 && data <= 126 ? ` (the letter "${String.fromCharCode(data)}")` : ''}.`; });
  $('#ram-w').addEventListener('click', () => { mem[addr] = data; outV = null; anim(); rd.innerHTML = `Wrote <b>${data}</b> into row ${addr}. The row's eight latches took the new bits; every other row ignored them, because their decoder gates were off.`; });
  $('#ram-r').addEventListener('click', () => { outV = mem[addr]; anim(); rd.innerHTML = `Row ${addr} holds <code>${bin(outV)}</code> = <b>${outV}</b>${outV >= 33 && outV <= 126 ? `, which as ASCII is "${String.fromCharCode(outV)}"` : ''}. Reading doesn't change it. (Rows 0–8 spell a message.)`; });
  syncBtns(); o.draw(); rd.innerHTML = `Rows 0 to 8 already hold some bytes. Set the address bits to pick a row, then press Read.`;
})();

/* ════ FIG 14: fetch, decode, execute ════ */
(() => {
  const svg = $('#fetchsvg'), cap = $('#fe-cap'), dots = $('#fe-dots'); if (!svg) return;
  const P = { LDA: ['LDA 14', 0b00011110], ADD: ['ADD 15', 0b00101111], OUT: ['OUT', 0b11100000], JMP: ['JMP 3', 0b01100011] };
  let ins = 'LDA', k = -1, st;
  function init() { st = { pc: 0, mar: null, ir: null, a: ins === 'LDA' ? 0 : 28, b: 0, out: ins === 'OUT' ? 0 : null }; }
  function steps() {
    const [txt, code] = P[ins];
    const f = [
      { from: 'pc', to: ['mar'], bus: '0000', act: ['CO', 'MI'], do: () => st.mar = 0, say: `<b>Fetch, tick 1.</b> The program counter (0) goes onto the bus and the memory address register takes it. Control lines CO ("counter out") and MI ("memory address in") are on.` },
      { from: 'ram', to: ['ir'], bus: bin(code), act: ['RO', 'II', 'CE'], do: () => { st.ir = txt; st.pc = 1; }, say: `<b>Fetch, tick 2.</b> RAM puts the byte at address 0, <code>${bin(code)}</code>, onto the bus; the instruction register takes it. CE ("counter enable") bumps the program counter to 1, ready for next time.` }
    ];
    const ex = {
      LDA: [{ from: 'ir', to: ['mar'], bus: '1110', act: ['IO', 'MI'], do: () => st.mar = 14, say: `<b>Execute.</b> The control unit decodes the top four bits, <code>0001</code> = LDA. The bottom four bits (<code>1110</code> = 14) go from the instruction register to the memory address register.` }, { from: 'ram', to: ['a'], bus: '00011100', act: ['RO', 'AI'], do: () => st.a = 28, say: `<b>Execute.</b> RAM puts the byte at address 14 (28) on the bus and register A takes it. LDA 14 is done: <b>A = 28</b>. Four ticks in all.` }],
      ADD: [{ from: 'ir', to: ['mar'], bus: '1111', act: ['IO', 'MI'], do: () => st.mar = 15, say: `<b>Execute.</b> Decoded <code>0010</code> = ADD. The address 15 goes to the memory address register.` }, { from: 'ram', to: ['b'], bus: '00001110', act: ['RO', 'BI'], do: () => st.b = 14, say: `<b>Execute.</b> The byte at address 15 (14) goes into register B. The ALU, always on, instantly shows A + B = 42 at its output.` }, { from: 'alu', to: ['a', 'flags'], bus: '00101010', act: ['ΣO', 'AI', 'FI'], do: () => st.a = 42, say: `<b>Execute.</b> ΣO puts the ALU's sum on the bus; A takes it, and FI saves the flags (Zero = 0, Carry = 0). <b>A = 28 + 14 = 42.</b>` }],
      OUT: [{ from: 'a', to: ['out'], bus: '00011100', act: ['AO', 'OI'], do: () => st.out = 28, say: `<b>Execute.</b> Decoded <code>1110</code> = OUT. Register A drives the bus and the output register takes it: the display shows <b>28</b>. Just three ticks.` }],
      JMP: [{ from: 'ir', to: ['pc'], bus: '0011', act: ['IO', 'J'], do: () => st.pc = 3, say: `<b>Execute.</b> Decoded <code>0110</code> = JMP. The address 3 goes from the instruction register straight into the program counter (J = "jump"). The next fetch will come from address 3. That's all a jump is.` }]
    };
    return f.concat(ex[ins]);
  }
  function draw() {
    const S = steps(), cur = S[k];
    dots.innerHTML = S.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('');
    const v = st, fmt = x => x == null ? '–' : x;
    drawBlocks(svg, { vals: { pc: fmt(v.pc), mar: fmt(v.mar), ir: fmt(v.ir), a: fmt(v.a), b: fmt(v.b), out: fmt(v.out), alu: cur && cur.from === 'alu' ? parseInt(cur.bus, 2) : (v.a + v.b) & 255, flags: 'Z0 C0', clk: k < 0 ? '' : `T${k}` }, sub: { ram: 'addr 0: ' + P[ins][0] + ' · 14: 28 · 15: 14' }, from: cur && cur.from, to: cur ? cur.to : [], bus: cur && cur.bus, act: cur ? cur.act : [] });
    cap.innerHTML = cur ? cur.say : `Instruction <b>${P[ins][0]}</b> sits at address 0, and the program counter is 0. Press <b>Next tick</b>.`;
    $('#fe-step').disabled = k >= S.length - 1;
  }
  $('#fe-step').addEventListener('click', () => { const S = steps(); if (k < S.length - 1) { k++; S[k].do(); draw(); } });
  $('#fe-reset').addEventListener('click', () => { k = -1; init(); draw(); });
  segs('fe-ins', v => { ins = v; k = -1; init(); draw(); });
  init(); draw();
})();

/* ════ FIG 15: Chhotu emulator ════ */
(() => {
  const memEl = $('#ch-mem'), regsEl = $('#ch-regs'), outEl = $('#ch-out'), logEl = $('#ch-log'), rd = $('#ch-read'), sp = $('#ch-speed'); if (!memEl) return;
  const OPS = { NOP: 0, LDA: 1, ADD: 2, SUB: 3, STA: 4, LDI: 5, JMP: 6, JC: 7, JZ: 8, OUT: 14, HLT: 15 }, NAMES = {}; Object.entries(OPS).forEach(([k, v]) => NAMES[v] = k);
  const NOARG = ['NOP', 'OUT', 'HLT'];
  const PROGS = {
    add: ['LDA 14', 'ADD 15', 'OUT', 'HLT', '', '', '', '', '', '', '', '', '', '', '28', '14'],
    count: ['LDI 0', 'OUT', 'ADD 15', 'JC 0', 'JMP 1', '', '', '', '', '', '', '', '', '', '', '3'],
    mul: ['LDA 14', 'ADD 13', 'STA 14', 'LDA 15', 'SUB 12', 'STA 15', 'JZ 8', 'JMP 0', 'LDA 14', 'OUT', 'HLT', '', '1', '3', '0', '5'],
    fib: ['LDI 1', 'STA 14', 'LDI 0', 'OUT', 'ADD 14', 'JC 0', 'STA 15', 'LDA 14', 'STA 13', 'LDA 15', 'STA 14', 'LDA 13', 'JMP 3', '0', '0', '0']
  };
  const INTRO = {
    add: 'Adds the numbers stored at addresses 14 and 15 (28 and 14) and shows the answer. Four instructions.',
    count: 'Adds 3 again and again, showing each total. When the total passes 255 the Carry flag is set and JC jumps back to the start.',
    mul: 'No multiply circuit: it adds 3 to a running total (address 14) and counts address 15 down from 5 until JZ sees zero.',
    fib: 'Each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8… until the sum no longer fits in a byte.'
  };
  function parse(t) { t = String(t).trim().toUpperCase(); if (t === '') return 0; if (/^\d+$/.test(t)) { const n = +t; return n <= 255 ? n : null; } const m = t.match(/^([A-Z]+)\s*(\d+)?$/); if (!m || !(m[1] in OPS)) return null; const op = OPS[m[1]]; if (NOARG.includes(m[1])) return m[2] ? null : op << 4; const a = m[2] == null ? 0 : +m[2]; if (a > 15) return null; return (op << 4) | a; }
  const dis = b => { const op = b >> 4, a = b & 15, n = NAMES[op]; if (!n) return `NOP?`; return NOARG.includes(n) ? n : `${n} ${a}`; };
  let prog = 'add', src = PROGS.add.slice(), M = [], cpu, timer = null, outs = [];
  memEl.innerHTML = Array.from({ length: 16 }, (_, i) => `<div class="memrow" data-i="${i}"><span class="ad">${String(i).padStart(2, '0')}</span><input type="text" spellcheck="false" autocomplete="off" aria-label="memory address ${i}"><span class="bn"></span></div>`).join('');
  const rows = $$('.memrow', memEl), ins = rows.map(r => $('input', r)), bns = rows.map(r => $('.bn', r));
  function reset() { stop(); M = src.map(t => parse(t) ?? 0); cpu = { pc: 0, a: 0, b: 0, ir: null, z: 0, c: 0, out: 0, halt: false, ticks: 0, hot: -1, n: 0 }; outs = []; ins.forEach((el, i) => { el.value = src[i]; el.classList.remove('bad'); }); render(`Program loaded: ${INTRO[prog]} Press <b>Step</b> or <b>Run</b>.`); }
  function render(msg) {
    rows.forEach((r, i) => { r.classList.toggle('pc', i === cpu.pc && !cpu.halt); r.classList.toggle('hot', i === cpu.hot); bns[i].textContent = bin(M[i]); });
    const R = [['PC', cpu.pc, bin(cpu.pc, 4)], ['IR', cpu.ir == null ? '–' : dis(cpu.ir), cpu.ir == null ? '' : bin(cpu.ir)], ['A', cpu.a, bin(cpu.a)], ['B', cpu.b, bin(cpu.b)], ['Flags', `Z${cpu.z} C${cpu.c}`, 'zero · carry'], ['Ticks', cpu.ticks, `${cpu.n} instructions`]];
    regsEl.innerHTML = R.map(([n, v, s]) => `<div class="reg"><span class="lbl">${n}</span><b>${v}</b><span>${s}</span></div>`).join('');
    outEl.textContent = cpu.out; logEl.textContent = outs.length ? 'shown so far: ' + outs.slice(-16).join(', ') : '';
    if (msg) rd.innerHTML = msg;
    $('#ch-step').disabled = cpu.halt; $('#ch-run').textContent = timer ? 'Pause' : 'Run';
  }
  function step() {
    if (cpu.halt) return false;
    const pc = cpu.pc, b = M[pc], op = b >> 4, a = b & 15; cpu.ir = b; cpu.pc = (pc + 1) & 15; cpu.n++; cpu.hot = -1;
    let say = '', t = 3;
    switch (op) {
      case 1: cpu.a = M[a]; cpu.hot = a; t = 4; say = `LDA ${a}: load the byte at address ${a} into A. <b>A = ${cpu.a}</b>.`; break;
      case 2: case 3: { cpu.b = M[a]; cpu.hot = a; t = 5; const r = op === 2 ? cpu.a + cpu.b : cpu.a + ((~cpu.b) & 255) + 1; const old = cpu.a; cpu.c = r > 255 ? 1 : 0; cpu.a = r & 255; cpu.z = cpu.a === 0 ? 1 : 0; say = `${op === 2 ? 'ADD' : 'SUB'} ${a}: B = ${cpu.b}, then A = ${old} ${op === 2 ? '+' : '−'} ${cpu.b} = <b>${cpu.a}</b>.${op === 2 && cpu.c ? ' It overflowed past 255, so <b>Carry = 1</b>.' : ''}${cpu.z ? ' The result is zero, so <b>Zero = 1</b>.' : ''}`; break; }
      case 4: M[a] = cpu.a; cpu.hot = a; ins[a].value = String(cpu.a); t = 4; say = `STA ${a}: store A (${cpu.a}) into memory at address ${a}.`; break;
      case 5: cpu.a = a; say = `LDI ${a}: put the number ${a} straight into A.`; break;
      case 6: cpu.pc = a; say = `JMP ${a}: the program counter is set to ${a}, so that's where the next instruction comes from.`; break;
      case 7: if (cpu.c) cpu.pc = a; say = `JC ${a}: Carry is ${cpu.c}, so ${cpu.c ? `<b>jump to ${a}</b>` : 'carry on to the next instruction'}.`; break;
      case 8: if (cpu.z) cpu.pc = a; say = `JZ ${a}: Zero is ${cpu.z}, so ${cpu.z ? `<b>jump to ${a}</b>` : 'carry on to the next instruction'}.`; break;
      case 14: cpu.out = cpu.a; outs.push(cpu.a); say = `OUT: show A on the display: <b>${cpu.a}</b>.`; break;
      case 15: cpu.halt = true; say = `HLT: the clock stops. ${prog === 'add' ? `28 + 14 = <b>${cpu.out}</b>, done in ${cpu.n} instructions.` : prog === 'mul' ? `<b>${M[13]} × ${parse(src[15]) ?? 0} = ${cpu.out}</b>, worked out by adding ${M[13]} again and again: ${parse(src[15]) ?? 0} trips round the loop.` : `Output: <b>${cpu.out}</b>.`}`; break;
      default: say = `${b ? `Address ${pc} holds ${b}, which isn't a real instruction, so Chhotu treats it as NOP.` : 'NOP: do nothing.'}`;
    }
    cpu.ticks += t;
    render(`<span class="hm">PC was ${pc}.</span> ${say}`);
    return !cpu.halt;
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function run() { if (timer) { stop(); render(); return; } if (cpu.halt) reset(); const hz = +sp.value; timer = setInterval(() => { if (!step()) { stop(); render(); } }, 1000 / hz); render(); }
  ins.forEach((el, i) => el.addEventListener('input', () => { const v = parse(el.value); el.classList.toggle('bad', v == null); if (v != null) { src[i] = el.value; M[i] = v; bns[i].textContent = bin(v); } }));
  ins.forEach((el, i) => el.addEventListener('change', () => { if (parse(el.value) != null) rd.innerHTML = `Address ${i} now holds <code>${bin(M[i])}</code>, which Chhotu would read as <b>${dis(M[i])}</b> if it executed it, or as the number <b>${M[i]}</b> if it loaded it as data. Press Reset to run from the start.`; }));
  $('#ch-step').addEventListener('click', () => { stop(); step(); });
  $('#ch-run').addEventListener('click', run);
  $('#ch-reset').addEventListener('click', reset);
  sp.addEventListener('input', () => { $('#o-ch-speed').textContent = sp.value + ' Hz'; if (timer) { stop(); run(); } }); $('#o-ch-speed').textContent = sp.value + ' Hz';
  segs('ch-prog', v => { prog = v; src = PROGS[v].slice(); reset(); });
  reset();
})();

/* ════ FIG 16: layers ════ */
(() => {
  const list = $('#ly-list'), view = $('#ly-view'); if (!list) return;
  const L = [
    ['What you write', 'a programming language', `<pre><span class="hl">total</span> = <span class="hb">price</span> + <span class="hb">tax</span></pre><p>One line of Python or C. Readable by people; meaningless to the hardware. A compiler (or an interpreter) will translate it.</p>`],
    ['Assembly', 'one line per instruction', `<pre><span class="hg">LDA</span> 14   <span class="hm">; A ← price (stored at address 14)</span>\n<span class="hg">ADD</span> 15   <span class="hm">; A ← A + tax (address 15)</span>\n<span class="hg">STA</span> 13   <span class="hm">; total (address 13) ← A</span></pre><p>The compiler has decided where each variable lives and broken the line into three Chhotu instructions. On a laptop's x86 processor it would look much the same: <code>mov eax,[price]</code> · <code>add eax,[tax]</code> · <code>mov [total],eax</code>.</p>`],
    ['Machine code', 'numbers in memory', `<pre><span class="hm">addr  byte</span>\n 00   <span class="hl">0001</span> <span class="hb">1110</span>\n 01   <span class="hl">0010</span> <span class="hb">1111</span>\n 02   <span class="hl">0100</span> <span class="hb">1101</span></pre><p>The assembler turns each word into its opcode (<span class="hl">amber</span>) and each address into bits (<span class="hb">blue</span>). This is what's actually stored in memory, and all the processor ever sees.</p>`],
    ['Micro-steps', 'control lines, tick by tick', `<pre>ADD 15:\n T0  <span class="hg">CO MI</span>      <span class="hm">PC → address register</span>\n T1  <span class="hg">RO II CE</span>   <span class="hm">fetch byte → instruction reg</span>\n T2  <span class="hg">IO MI</span>      <span class="hm">15 → address register</span>\n T3  <span class="hg">RO BI</span>      <span class="hm">tax → register B</span>\n T4  <span class="hg">ΣO AI FI</span>   <span class="hm">A + B → A, save flags</span></pre><p>The control unit turns the opcode into a sequence of control lines, one set per clock tick. (In Chhotu, this table lives in a small memory chip: microcode.)</p>`],
    ['Bits on wires', 'voltages on the bus', `<pre>bus at T3:  <span class="hl">0 0 0 0 1 1 1 0</span>  = 14 (tax)\nbus at T4:  <span class="hl">0 0 1 0 1 0 1 0</span>  = 42 (total)\n\n<span class="hm">1 ≈ 5 volts   0 ≈ 0 volts</span></pre><p>Each tick, eight wires on the bus carry a byte as high and low voltages from one register to another.</p>`],
    ['Gates', 'the adder inside the ALU', `<pre>bit 0:  A0 <span class="hl">XOR</span> B0 <span class="hl">XOR</span> Cin  → S0\n        carry = (A0 <span class="hl">AND</span> B0) <span class="hl">OR</span> …\nbit 1:  … same, with the carry from bit 0\n…\nbit 7:  … carry out → <span class="hr">Carry flag</span></pre><p>"A + B" is eight full adders in a row, each made of XOR, AND and OR gates, with carries rippling left. You built this in Figures 7 and 8.</p>`],
    ['Transistors', 'switches in silicon', `<pre>1 NAND gate      =   4 transistors\n1 full adder     ≈   9 NAND gates\n8-bit adder      ≈  <span class="hl">288 transistors</span>\nChhotu, in CMOS  ≈  a few thousand</pre><p>Each gate is a few transistors wired between the power supply and ground. Whether each one conducts depends on the voltage on its gate.</p>`],
    ['Electrons', 'physics', `<pre>gate at +V   →  channel of electrons forms  →  <span class="hl">ON</span>\ngate at 0 V  →  no channel                 →  <span class="hm">OFF</span></pre><p>And at the very bottom: electric fields pulling electrons into thin channels in doped silicon (Figure 4). Every layer above is a pattern of these. Your line of code is now moving charges around a chip.</p>`]
  ];
  list.innerHTML = L.map((l, i) => `<button type="button" data-i="${i}" class="${i ? '' : 'on'}">${l[0]}<small>${String(i + 1).padStart(2, '0')} · ${l[1]}</small></button>`).join('');
  const bs_ = $$('button', list);
  const show = i => { bs_.forEach((b, k) => b.classList.toggle('on', k === i)); view.innerHTML = L[i][2]; };
  bs_.forEach(b => b.addEventListener('click', () => show(+b.dataset.i))); show(0);
})();

/* ════ FIG 17: Moore's law ════ */
(() => {
  const o = mk('mocv', { mh: 380 }), rd = $('#mo-read'); if (!rd) return;
  const D = [[1971, 2300, 'Intel 4004'], [1974, 4500, 'Intel 8080'], [1978, 29000, 'Intel 8086'], [1982, 134000, 'Intel 80286'], [1985, 275000, 'Intel 80386'], [1989, 1.18e6, 'Intel 80486'], [1993, 3.1e6, 'Pentium'], [1997, 7.5e6, 'Pentium II'], [2000, 4.2e7, 'Pentium 4'], [2006, 2.91e8, 'Core 2 Duo'], [2008, 7.31e8, 'Core i7'], [2013, 1e9, 'Apple A7 (iPhone 5s)'], [2018, 6.9e9, 'Apple A12'], [2020, 1.6e10, 'Apple M1'], [2022, 1.14e11, 'Apple M1 Ultra (2 dies)'], [2023, 1.9e10, 'Apple A17 Pro (iPhone 15 Pro)'], [2024, 2.08e11, 'Nvidia B200 GPU (2 dies)']];
  let hx = null, sel = 0;
  const fmt = v => v >= 1e9 ? (v / 1e9).toFixed(v >= 1e10 ? 0 : 1).replace(/\.0$/, '') + ' billion' : v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(/\.0$/, '') + ' million' : Math.round(v).toLocaleString('en-IN');
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const X0 = sm ? 44 : 70, X1 = W - 16, Y0 = H - 34, Y1 = 16, xs = y => X0 + (y - 1970) / (2026 - 1970) * (X1 - X0), ys = v => Y0 - (Math.log10(v) - 3) / (11.7 - 3) * (Y0 - Y1);
    c.font = fnt(500, 11, F.mono); c.textAlign = 'right';
    for (let e = 3; e <= 11; e++) { const y = ys(10 ** e); c.strokeStyle = C.grid; c.lineWidth = 1; c.beginPath(); c.moveTo(X0, y); c.lineTo(X1, y); c.stroke(); c.fillStyle = C.mute; const t = e < 6 ? (10 ** e / 1e3) + 'k' : e < 9 ? (10 ** e / 1e6) + 'M' : (10 ** e / 1e9) + 'B'; if (!sm || e % 2 === 1) c.fillText(t, X0 - 6, y + 4); }
    c.textAlign = 'center'; for (let y = 1970; y <= 2025; y += sm ? 10 : 5) { c.fillStyle = C.mute; c.fillText(y, xs(y), Y0 + 20); }
    // doubling line
    c.strokeStyle = 'rgba(61,139,255,.7)'; c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath(); for (let y = 1971; y <= 2026; y += .5) { const v = 2300 * 2 ** ((y - 1971) / 2), X = xs(y), Y = ys(v); y === 1971 ? c.moveTo(X, Y) : c.lineTo(X, Y); } c.stroke(); c.setLineDash([]);
    if (!sm) label(c, 'doubling every 2 years', xs(1990), ys(2300 * 2 ** 9.5) - 14, '#7fb2ff', 'center');
    // points
    D.forEach((d, i) => { const X = xs(d[0]), Y = ys(d[1]), on = i === sel; c.fillStyle = on ? HI : 'rgba(255,176,0,.55)'; c.beginPath(); c.arc(X, Y, on ? 7 : 4.5, 0, TAU); c.fill(); if (on) { c.strokeStyle = HI; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, 12, 0, TAU); c.stroke(); } });
    const d = D[sel], X = xs(d[0]), Y = ys(d[1]); const right = X > W * .6;
    label(c, `${d[2]} · ${d[0]}`, right ? X - 16 : X + 16, Y - 6, C.hi2, right ? 'right' : 'left');
    label(c, `${fmt(d[1])} transistors`, right ? X - 16 : X + 16, Y + 16, C.ink, right ? 'right' : 'left');
    const times = d[1] / 2300;
    rd.innerHTML = `<b>${d[2]}</b> (${d[0]}): about <b>${fmt(d[1])}</b> transistors, ${times < 2 ? 'the starting point' : `roughly <b>${times >= 1e6 ? fmt(times) : Math.round(times).toLocaleString('en-IN')} times</b> the 4004`}. ${d[0] >= 2022 && /2 dies/.test(d[2]) ? 'The biggest chips now join two pieces of silicon in one package.' : 'Every chip on this chart runs some version of fetch–decode–execute.'}`;
  };
  function pick(e) { const [x] = o.pt(e); const { W, sm } = o, X0 = sm ? 44 : 70, X1 = W - 16; const yr = 1970 + (x - X0) / (X1 - X0) * 56; let best = 0, bd = 1e9; D.forEach((d, i) => { const dd = Math.abs(d[0] - yr); if (dd < bd) { bd = dd; best = i; } }); if (best !== sel) { sel = best; o.draw(); } }
  o.cv.addEventListener('pointermove', pick); o.cv.addEventListener('pointerdown', pick);
  o.draw(); once(o.cv, () => { let i = 0; const f = () => { sel = i; o.draw(); if (i < D.length - 1) { i++; setTimeout(f, RM ? 0 : 160); } }; f(); });
})();

/* ════ FIG 18: latency ════ */
(() => {
  const o = mk('latcv', { mh: 440, min: 360 }), rd = $('#lat-read'); if (!rd) return;
  const T = 1 / 3; // ns per tick at 3 GHz
  const D = [['One clock tick', T, C.hi2], ['L1 cache', 1, HI], ['L2 cache', 4, HI], ['L3 cache', 15, HI], ['Main memory (DRAM)', 100, C.copper], ['SSD read', 25000, C.blue], ['Hard disk seek', 5e6, C.violet], ['Network: India → US and back', 2.5e8, C.red]];
  let mode = 'real', grow = 1;
  const real = ns => ns < 1 ? ns.toFixed(2) + ' ns' : ns < 1e3 ? Math.round(ns) + ' ns' : ns < 1e6 ? Math.round(ns / 1e3) + ' µs' : Math.round(ns / 1e6) + ' ms';
  const human = ns => { const s = ns / T; if (s < 60) return Math.round(s) + ' s'; if (s < 3600) return (s / 60).toFixed(s < 600 ? 1 : 0).replace(/\.0$/, '') + ' min'; if (s < 86400 * 2) return (s / 3600).toFixed(0) + ' hours'; if (s < 86400 * 365) return Math.round(s / 86400) + ' days'; return Math.round(s / 86400 / 365) + ' years'; };
  o.draw = () => {
    const { c, W, H, sm } = o; c.clearRect(0, 0, W, H);
    const L = sm ? 12 : 230, R = W - (sm ? 12 : 120), top = 14, rh = (H - top - 26) / D.length;
    const lx = ns => (Math.log10(ns / T * 3) / Math.log10(2.5e8 / T * 3));
    D.forEach((d, i) => {
      const y = top + i * rh, bh = sm ? rh * .34 : rh * .55, by = sm ? y + rh * .52 : y + (rh - bh) / 2, w = Math.max(4, lx(d[1]) * (R - L) * grow);
      c.fillStyle = C.ink; c.font = fnt(700, sm ? 12 : 14, F.ui); c.textAlign = sm ? 'left' : 'right'; c.fillText(d[0], sm ? L : L - 12, sm ? y + rh * .42 : by + bh / 2 + 5);
      c.fillStyle = d[2]; rr(c, L, by, w, bh, 4); c.fill();
      const t = mode === 'real' ? real(d[1]) : human(d[1]);
      c.font = fnt(700, sm ? 12 : 14, F.mono); c.textAlign = 'left'; const tw = c.measureText(t).width;
      if (L + w + 10 + tw < W - 4) { c.fillStyle = C.hi2; c.fillText(t, L + w + 10, by + bh / 2 + 5); } else { c.fillStyle = C.bg; c.textAlign = 'right'; c.fillText(t, L + w - 8, by + bh / 2 + 5); }
    });
    c.fillStyle = C.mute; c.font = fnt(500, 11, F.mono); c.textAlign = 'left'; c.fillText('bar length on a log scale: each step right is many times longer', L, H - 6);
    rd.innerHTML = mode === 'real' ? `Fetching from main memory takes about <b>100 nanoseconds</b>. That sounds instant, but it's <b>300 clock ticks</b> of a 3 GHz processor doing nothing. Caches exist to hide that wait.` : `If one tick took a second, a cache hit would take a few seconds, a trip to RAM would be like waiting <b>${human(100)}</b>, reading an SSD <b>${human(25000)}</b>, and a reply from a US server <b>${human(2.5e8)}</b>. This is why programmers obsess over keeping data close.`;
  };
  segs('lat-mode', v => { mode = v; tween(600, t => { grow = .25 + .75 * (1 - Math.pow(1 - t, 3)); o.draw(); }); });
  o.draw();
})();

/* ════ FIG 19: a keypress ════ */
(() => {
  const svg = $('#keysvg'), cap = $('#ky-cap'), dots = $('#ky-dots'); if (!svg) return;
  const N = { key: [30, 150, 150, 80, 'Key + switch grid'], kbc: [210, 150, 140, 80, 'Keyboard chip'], usb: [410, 40, 160, 70, 'USB controller'], cpu: [410, 150, 160, 80, 'CPU'], os: [410, 270, 160, 70, 'OS + driver'], app: [630, 270, 150, 70, 'Your app'], fb: [630, 150, 150, 80, 'Frame buffer'], scr: [840, 120, 130, 140, 'Screen'] };
  const S = [
    { on: ['key'], e: [], t: `<b>1. You press "a".</b> Under the key, two wires in a grid touch. It's just a switch closing.` },
    { on: ['kbc'], e: [['key', 'kbc']], t: `<b>2. The keyboard's own tiny computer</b> (a microcontroller) is scanning the grid hundreds of times a second. It spots the closed switch and looks up the key's code: for "a", the USB code is <b>4</b>.` },
    { on: ['usb'], e: [['kbc', 'usb']], t: `<b>3. The code travels as bits</b> down the USB cable to the USB controller in your computer.` },
    { on: ['cpu'], e: [['usb', 'cpu']], t: `<b>4. Interrupt!</b> The controller pulls the CPU's interrupt line. The CPU finishes its current instruction, saves its registers, and jumps to an address set aside for this kind of event.` },
    { on: ['os'], e: [['cpu', 'os']], t: `<b>5. The operating system's keyboard driver</b> reads the code, applies your keyboard layout, and turns it into the character "a" (Unicode 97). Then the CPU jumps back to whatever it was doing.` },
    { on: ['app'], e: [['os', 'app']], t: `<b>6. The OS hands the event to the app you're typing in.</b> The app stores the byte 97 in its text, somewhere in RAM.` },
    { on: ['fb'], e: [['app', 'fb']], t: `<b>7. The app redraws.</b> Code looks up the shape of "a" in a font and writes the pixel colours into the frame buffer, the region of memory that is the screen.` },
    { on: ['scr'], e: [['fb', 'scr']], t: `<b>8. The display reads the frame buffer</b> 60 or more times a second. On the next refresh, "a" appears. From finger to pixels, typically a few hundredths of a second, and millions of instructions.` }
  ];
  let k = 0;
  function draw() {
    const st = S[k], seen = new Set(); for (let i = 0; i <= k; i++) S[i].on.forEach(n => seen.add(n));
    let s = '';
    const mid = n => [N[n][0] + N[n][2] / 2, N[n][1] + N[n][3] / 2];
    for (let i = 0; i <= k; i++) S[i].e.forEach(([a, b]) => { const p = mid(a), q = mid(b), cur = i === k; s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${cur ? HI : 'rgba(255,176,0,.35)'}" stroke-width="${cur ? 5 : 3}"${cur ? ' class="flow"' : ''}/>`; });
    Object.entries(N).forEach(([n, [x, y, w, h, t]]) => { const cur = st.on.includes(n), was = seen.has(n); s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${cur ? 'rgba(255,176,0,.18)' : '#1c1a14'}" stroke="${cur ? HI : was ? C.edge : C.dim}" stroke-width="2"/><text x="${x + w / 2}" y="${n === 'scr' ? y + 26 : y + h / 2 + 5}" text-anchor="middle" font-family='${F.ui}' font-size="15" font-weight="800" fill="${cur ? C.hi2 : was ? C.ink : '#6a6556'}">${t}</text>`; });
    if (k >= 7) s += `<text x="905" y="232" text-anchor="middle" font-family='${F.mono}' font-size="56" font-weight="700" fill="${C.ink}">a</text>`;
    if (k >= 1) s += `<text x="280" y="260" text-anchor="middle" font-family='${F.mono}' font-size="13" fill="${C.green}">code 4 = 00000100</text>`;
    if (k >= 4) s += `<text x="490" y="357" text-anchor="middle" font-family='${F.mono}' font-size="13" fill="${C.green}">'a' = 97 = 01100001</text>`;
    svg.innerHTML = s;
    dots.innerHTML = S.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('');
    cap.innerHTML = st.t; $('#ky-prev').disabled = k === 0; $('#ky-next').disabled = k === S.length - 1;
  }
  $('#ky-prev').addEventListener('click', () => { if (k > 0) { k--; draw(); } });
  $('#ky-next').addEventListener('click', () => { if (k < S.length - 1) { k++; draw(); } });
  draw();
})();

/* ════ FIG 20: build route + parts list ════ */
(() => {
  const body = $('#path-body'), ul = $('#parts'), rd = $('#parts-read'); if (!body) return;
  const P = {
    sim: ['In simulation: from NAND to a CPU', [`Work through <b>Nand2Tetris, Part I</b> (free at nand2tetris.org, also on Coursera). You start with a NAND gate and build, in order: logic gates, an adder and ALU, registers and RAM, a CPU, and an assembler.`, `For a more visual sandbox, try <b>Sebastian Lague's Digital Logic Sim</b>, <b>Logisim Evolution</b> or <b>CircuitVerse</b> (all free) and wire up the figures from this article: gates, a full adder, an SR latch.`, `Build <b>Chhotu</b> in the simulator: 8-bit registers A and B, an 8-bit adder with subtract, 16 bytes of RAM, a 4-bit program counter and a control unit. Then type in the programs from Figure 15.`, `Extend it: add a multiply instruction, more memory, or a stack. You've now designed a computer.`]],
    bread: ['On breadboards: Chhotu in real chips', [`Watch <b>Ben Eater's 8-bit computer series</b> once through before buying anything. It shows every module being built and debugged.`, `Get the parts: either his complete kit, or the list below from an electronics shop. Expect a few months of evenings.`, `Build in this order, testing each: <b>clock</b> (555 timer chips, with a manual step button), <b>registers</b> A and B, the <b>ALU</b>, <b>RAM</b> and its address register, the <b>program counter</b>, the <b>output display</b>, then the <b>control logic</b> in EEPROMs.`, `Program it by setting DIP switches, one byte at a time, then flip to run mode and watch the LEDs dance.`]],
    fpga: ['On an FPGA: describe hardware in code', [`An <b>FPGA</b> is a chip full of uncommitted gates and wiring that you can reconfigure by loading a file. You describe circuits in a hardware description language such as <b>Verilog</b>.`, `Get an entry-level FPGA development board and the vendor's free tools. Start by blinking an LED, then build a counter.`, `Write Chhotu in Verilog: a register is a few lines, the ALU a few more. The whole machine fits in a couple of hundred lines.`, `Then grow up: build a small <b>RISC-V</b> core, the open instruction set used by India's SHAKTI processors, and run real C programs on hardware you designed.`]]
  };
  function show(v) { const [h, steps] = P[v]; body.innerHTML = `<h4>${h}</h4><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>`; }
  segs('path-pick', show); show('sim');
  const PARTS = [
    ['Breadboards', 'About 14 full-size ones; one per module plus spares.'], ['Solid hookup wire', '22 AWG, several colours, and a wire stripper.'], ['5 V power supply', 'A regulated USB supply is fine. Add a power switch.'],
    ['555 timer chips × 3', 'The clock: free-running, single-step, and a switch between them.'], ['74LS173 4-bit registers', 'Two per 8-bit register: A, B, instruction, output and address.'], ['74LS245 bus transceivers', 'Let a module drive the bus only when told to (tri-state outputs).'],
    ['74LS283 adders + 74LS86 XORs', 'The 8-bit ALU; the XORs flip B for subtraction.'], ['74LS189 RAM × 2', '16 × 4-bit each, so two make 16 bytes. Plus inverters and multiplexers for programming.'], ['74LS161 counters', 'The program counter, and the micro-step counter in the control unit.'],
    ['28C16 EEPROMs × 3', 'One drives the decimal display; two hold the control unit\'s microcode table.'], ['LEDs and resistors', 'Lots. One per bit of every register and the bus.'], ['7-segment display', 'A 4-digit display for the output register.'],
    ['DIP switches and buttons', 'To enter addresses and data, reset and single-step.'], ['0.1 µF capacitors', 'One across the power pins of every chip, to keep the power clean.'], ['A multimeter or logic probe', 'For when (not if) something doesn\'t work.']
  ];
  const KEY = 'lrn-computer-parts'; let got = {}; try { got = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  ul.innerHTML = PARTS.map((p, i) => `<li><label><input type="checkbox" data-i="${i}"${got[i] ? ' checked' : ''}><span><b>${p[0]}</b>${p[1]}</span></label></li>`).join('');
  const upd = () => { const n = Object.values(got).filter(Boolean).length; rd.innerHTML = n === 0 ? `Nothing ticked yet. This list follows the classic breadboard design Chhotu is based on; a complete kit includes all of it.` : n === PARTS.length ? `<b>Everything on the list.</b> Start with the clock module, and put an LED on it.` : `<b>${n} of ${PARTS.length}</b> parts gathered. Saved on this device.`; };
  $$('input', ul).forEach(cb => cb.addEventListener('change', () => { got[cb.dataset.i] = cb.checked; try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) {} upd(); }));
  upd();
})();

/* ════ quiz ════ */
(() => {
  const el = $('#quiz'); if (!el) return;
  const Q = [
    ['What is a transistor, as far as a computer is concerned?', ['A tiny battery', 'A switch controlled by a voltage', 'A memory chip', 'A wire that carries data'], 1, 'A transistor is a switch: a voltage on its gate opens or closes a channel between source and drain. Everything else is built from that.'],
    ['What is 1011 in binary, in ordinary decimal?', ['11', '13', '7', '1011'], 0, '8 + 0 + 2 + 1 = 11. Each place is worth double the one to its right.'],
    ['Which two gates make a half adder?', ['AND and OR', 'XOR and AND', 'NOT and OR', 'NAND and NOR'], 1, 'XOR gives the sum bit (1 when exactly one input is 1); AND gives the carry (1 when both are).'],
    ['Why is NAND special?', ['It is the fastest gate', 'It uses no transistors', 'Every other gate can be built from NAND alone', 'It stores a bit'], 2, 'NAND is "functionally complete": NOT, AND, OR, XOR and everything else can be built from it. Hence From NAND to Tetris.'],
    ['How does a circuit remember a bit?', ['By feeding gate outputs back into each other in a loop', 'With a tiny magnet in every gate', 'By keeping the clock still', 'It can\'t; only disks remember'], 0, 'In a latch, two gates hold each other in place, so the output stays after the input is released. (DRAM instead stores charge in a capacitor and refreshes it.)'],
    ['What is the clock for?', ['Keeping the date and time', 'Making every register update at the same instant, after signals settle', 'Cooling the processor', 'Counting instructions'], 1, 'Gates take time to settle. Registers only grab new values on the clock\'s edge, so half-finished results are ignored.'],
    ['What does the program counter hold?', ['The number of programs running', 'The answer to the last sum', 'The address of the next instruction', 'The clock speed'], 2, 'Fetch uses the program counter as an address; jumps work by changing it.'],
    ['In 4-bit two\'s complement, what does 1111 mean?', ['15', '−1', '−7', '−15'], 1, 'Counting back one step from 0000 rolls over to 1111, so it\'s −1. The leftmost bit being 1 marks a negative number.']
  ];
  let score = 0, done = 0;
  el.innerHTML = Q.map((q, i) => `<div class="qz" data-i="${i}"><p>${i + 1}. ${q[0]}</p><div class="opts">${q[1].map((o2, k) => `<button type="button" data-k="${k}">${o2}</button>`).join('')}</div><p class="why">${q[3]}</p></div>`).join('') + '<p class="qz-score" id="qz-score"></p>';
  $$('.qz', el).forEach(box => { const q = Q[+box.dataset.i]; $$('button', box).forEach(b => b.addEventListener('click', () => { if (box.classList.contains('done')) return; box.classList.add('done'); const k = +b.dataset.k; if (k === q[2]) { b.classList.add('right'); score++; } else { b.classList.add('wrong'); $$('button', box)[q[2]].classList.add('right'); } done++; $('#qz-score').textContent = `${score} / ${done} so far${done === Q.length ? (score >= 7 ? ' · You know how a computer works.' : ' · Have another look at the figures, then try again.') : ''}`; })); });
})();

})();
