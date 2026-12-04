/* lrn · No.35 · Old School — core: helpers, Bauji's tools, the garage hero, chrome, toolbox */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const P = (x, y) => `${(+x).toFixed(1)} ${(+y).toFixed(1)}`;
const INK = '#16181b';
function limb(a, b, w1, w2, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  return `<path d="M${P(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2)}L${P(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2)}L${P(b[0] - nx * w2 / 2, b[1] - ny * w2 / 2)}L${P(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2)}Z" fill="${fill}"/><circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${(w1 / 2).toFixed(1)}" fill="${fill}"/><circle cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${(w2 / 2).toFixed(1)}" fill="${fill}"/>`;
}
const limbO = (a, b, w1, w2, fill, o = 7) => limb(a, b, w1 + o, w2 + o, INK) + limb(a, b, w1, w2, fill);
const shape = (d, fill, sw = 5, ex = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2800); }

/* ── Bauji's twelve tools (64×64 icons) ── */
const sk = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const TOOL_ICON = [
  // 0 tape measure
  `<rect x="7" y="15" width="36" height="36" rx="9" fill="#e3a23b" ${sk}/><circle cx="25" cy="33" r="9" fill="#c4821f" ${sk}/><circle cx="25" cy="33" r="3" fill="${INK}"/><path d="M43 41h16v8H43z" fill="#efe08a" ${sk}/><path d="M47 41v4M51 41v6M55 41v4" ${sk}/><rect x="10" y="44" width="10" height="4" rx="2" fill="${INK}"/>`,
  // 1 spirit level
  `<rect x="3" y="23" width="58" height="18" rx="3" fill="#3f5a70" ${sk}/><rect x="22" y="26.5" width="20" height="11" rx="5.5" fill="#c8e8a6" ${sk}/><circle cx="32" cy="32" r="3.2" fill="#fff"/><path d="M28 26.5v11M36 26.5v11" stroke="${INK}" stroke-width="1.6"/><circle cx="10" cy="32" r="2.6" fill="#c9ced3"/><circle cx="54" cy="32" r="2.6" fill="#c9ced3"/>`,
  // 2 torch
  `<path d="M44 22l15 -9v38l-15 -9z" fill="#ffe08a" opacity=".55"/><path d="M8 26h24l10 -6v24l-10 -6H8z" fill="#b2412e" ${sk}/><rect x="4" y="26" width="6" height="12" rx="2" fill="#c9ced3" ${sk}/><rect x="17" y="29" width="7" height="6" rx="1.5" fill="${INK}"/><path d="M42 20v24" stroke="#c9ced3" stroke-width="4"/>`,
  // 3 spanner
  `<path d="M16 48L41 23" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M16 48L41 23" stroke="#c9ced3" stroke-width="7" stroke-linecap="round"/><path d="M54.1 12.1A10 10 0 1 0 54.1 23.9L48 21L48 15Z" transform="rotate(-45 46 18)" fill="#c9ced3" ${sk}/><circle cx="13" cy="51" r="7.5" fill="#c9ced3" ${sk}/><circle cx="13" cy="51" r="3" fill="${INK}"/>`,
  // 4 wheel brace (cross)
  `<path d="M11 11L53 53M53 11L11 53" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M11 11L53 53M53 11L11 53" stroke="#8d969e" stroke-width="5" stroke-linecap="round"/>${[[11, 11], [53, 11], [11, 53], [53, 53]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#c9ced3" ${sk}/>`).join('')}<circle cx="32" cy="32" r="4" fill="${INK}"/>`,
  // 5 iron kadhai
  `<path d="M6 28h46q-2 22 -23 22q-21 0 -23 -22z" fill="#2a2f33" ${sk}/><path d="M6 28h46" stroke="#5a6168" stroke-width="3"/><path d="M2 27q0 -6 6 -4M56 27q0 -6 -6 -4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M20 21q3 -6 0 -11M30 20q3 -6 0 -11M40 21q3 -6 0 -11" stroke="#9aa3ab" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  // 6 first-aid tin
  `<rect x="6" y="18" width="52" height="36" rx="6" fill="#f4ead8" ${sk}/><path d="M24 18v-6h16v6" fill="none" ${sk}/><path d="M28 26h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="#b2412e" ${sk}/>`,
  // 7 handkerchief
  `<path d="M10 22h44v28H10z" fill="#3f5a70" ${sk}/><path d="M18 22l14 -14l14 14" fill="#f4ead8" ${sk}/><path d="M22 18h20M25 14h14" stroke="#b2412e" stroke-width="2"/><path d="M10 30h44" stroke="${INK}" stroke-width="2" opacity=".5"/>`,
  // 8 chai flask
  `<rect x="20" y="14" width="24" height="44" rx="6" fill="#8d969e" ${sk}/><rect x="18" y="6" width="28" height="10" rx="3" fill="#55613d" ${sk}/><path d="M20 30h24M20 42h24" stroke="${INK}" stroke-width="2" opacity=".45"/><path d="M48 32q8 0 8 8q0 8 -8 8" fill="none" ${sk}/>`,
  // 9 jump leads
  `<path d="M14 50q-6 -22 18 -24q24 -2 18 24" fill="none" stroke="#b2412e" stroke-width="4"/><path d="M18 52q2 -18 14 -18q12 0 14 18" fill="none" stroke="${INK}" stroke-width="4"/><path d="M6 46l12 -4l4 10l-12 4z" fill="#b2412e" ${sk}/><path d="M44 52l12 -4l4 10l-12 4z" transform="translate(-4 -6)" fill="#2a2f33" ${sk}/><path d="M10 14l4 6M18 10l1 7M26 12l-2 6" stroke="#e3a23b" stroke-width="2.6" stroke-linecap="round"/>`,
  // 10 notebook + pencil
  `<rect x="10" y="8" width="34" height="48" rx="3" fill="#55613d" ${sk}/><path d="M16 8v48" stroke="${INK}" stroke-width="2"/><rect x="22" y="18" width="16" height="8" rx="1" fill="#f4ead8"/><path d="M40 52L56 18" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M40 52L56 18" stroke="#e3a23b" stroke-width="4.4" stroke-linecap="round"/><path d="M40 52l-2 6l5 -3z" fill="${INK}"/>`,
  // 11 emergency tin
  `<path d="M14 16h36v38q0 4 -4 4H18q-4 0 -4 -4z" fill="#e3c13b" ${sk}/><ellipse cx="32" cy="16" rx="18" ry="5" fill="#c9ced3" ${sk}/><rect x="14" y="28" width="36" height="16" fill="#55613d"/><text x="32" y="41" text-anchor="middle" font-family="Zilla Slab,Georgia,serif" font-weight="700" font-size="14" fill="#f4ead8">₹</text><path d="M14 28h36M14 44h36" stroke="${INK}" stroke-width="2"/>`
];
const TOOLS = [
  ['Tape measure', 'Measure twice, cut once.', 'Take what was good in the old ways and leave what wasn\'t. Judge before you copy.'],
  ['Spirit level', 'Keep it level.', 'Strength and gentleness in balance. Too far either way and everything slides off the shelf.'],
  ['Torch', 'Look closely.', 'Watch the men you admire and notice what they actually do, not how they look doing it.'],
  ['Spanner', 'If it\'s broken, learn to fix it.', 'Competence is freedom, and it is how you help other people.'],
  ['Wheel brace', 'Loosen first, then lift.', 'Order matters more than strength. Think before you push.'],
  ['Iron kadhai', 'Feed people.', 'Cooking for someone is the oldest way of saying "I\'ve got you".'],
  ['First-aid tin', 'Know the first minute.', 'In an emergency, the person who helps is whoever is there and knows what to do.'],
  ['Handkerchief', 'One to use, one to lend.', 'Manners are noticing other people. Keep the kindness, drop the hierarchy.'],
  ['Chai flask', 'Sit with people.', 'Gentleness is mostly staying. Listen before you fix.'],
  ['Jump leads', 'Give a boost, and ask for one.', 'Friendship runs both ways. Keep your people, and let them in.'],
  ['Notebook and pencil', 'Keep learning. Write it down.', 'Twenty pages a day, a pencil in your pocket, and curiosity about more than your job.'],
  ['Emergency tin', 'Keep something by.', 'Steady money: a cushion for the day something happens, to you or someone you love.']
];
const toolSVG = (i, size = 64) => `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${TOOL_ICON[i]}</svg>`;
const got = new Set(store.get('lrn-os-tools', []));

/* ── The man: front view, flannel open over a tee, wiping his hands ── */
const SKIN = '#b07a55', SKIN_D = '#8f5d3e', HAIR = '#1b1410', TEE = '#cfc8bb', JEANS = '#30496a', JEANS_D = '#243953', BOOT = '#4a2e1f';
function manSVG(cx, hy) {
  const sh = hy + 100, wy = hy + 340, fy = hy + 600, s = [];
  // legs
  s.push(shape(`M${P(cx - 96, wy + 6)}L${P(cx - 108, fy - 30)}L${P(cx - 16, fy - 30)}L${P(cx, wy + 120)}L${P(cx + 16, fy - 30)}L${P(cx + 108, fy - 30)}L${P(cx + 96, wy + 6)}Z`, JEANS, 6));
  s.push(`<path d="M${P(cx - 60, wy + 40)}L${P(cx - 64, fy - 40)}M${P(cx + 60, wy + 40)}L${P(cx + 64, fy - 40)}" stroke="${JEANS_D}" stroke-width="6" opacity=".7"/><path d="M${P(cx, wy + 120)}V${wy + 20}" stroke="#ffffff22" stroke-width="3"/>`);
  s.push(shape(`M${P(cx - 112, fy - 36)}q-34 30 -4 38h92q8 -18 -4 -38z`, BOOT, 5), shape(`M${P(cx + 112, fy - 36)}q34 30 4 38h-92q-8 -18 4 -38z`, BOOT, 5));
  s.push(`<path d="M${P(cx - 150, fy - 2)}h96M${P(cx + 150, fy - 2)}h-96" stroke="#2a1a10" stroke-width="7" stroke-linecap="round"/>`);
  // tee + flannel
  s.push(shape(`M${P(cx - 40, sh - 16)}L${P(cx + 40, sh - 16)}L${P(cx + 30, wy + 10)}L${P(cx - 30, wy + 10)}Z`, TEE, 5));
  s.push(`<path d="M${P(cx - 26, sh - 14)}q26 22 52 0" fill="none" stroke="${INK}" stroke-width="4"/>`);
  const panel = sgn => `M${P(cx + sgn * 124, sh + 22)}Q${P(cx + sgn * 130, sh - 8)} ${P(cx + sgn * 88, sh - 12)}L${P(cx + sgn * 36, sh - 18)}L${P(cx + sgn * 26, wy + 12)}L${P(cx + sgn * 104, wy + 12)}Z`;
  s.push(shape(panel(-1), 'url(#plaid)', 6), shape(panel(1), 'url(#plaid)', 6));
  s.push(shape(`M${P(cx - 36, sh - 18)}L${P(cx - 70, sh + 30)}L${P(cx - 40, sh + 40)}L${P(cx - 30, sh + 6)}Z`, '#8a2721', 4), shape(`M${P(cx + 36, sh - 18)}L${P(cx + 70, sh + 30)}L${P(cx + 40, sh + 40)}L${P(cx + 30, sh + 6)}Z`, '#8a2721', 4));
  s.push(shape(`M${P(cx - 92, sh + 64)}h34v30h-34z`, 'url(#plaid)', 3.5), shape(`M${P(cx + 58, sh + 64)}h34v30h-34z`, 'url(#plaid)', 3.5));
  s.push(`<rect x="${cx - 100}" y="${wy + 2}" width="200" height="18" rx="4" fill="#3a2418" stroke="${INK}" stroke-width="4"/><rect x="${cx - 13}" y="${wy}" width="26" height="22" rx="3" fill="#c9ced3" stroke="${INK}" stroke-width="3.5"/>`);
  // neck
  s.push(shape(`M${P(cx - 24, hy + 44)}L${P(cx - 26, sh - 10)}q26 18 52 0L${P(cx + 24, hy + 44)}Z`, SKIN, 5));
  // arms: shoulder -> elbow (flannel, rolled cuff) -> hands meeting at the rag
  const L = { S: [cx - 120, sh + 32], E: [cx - 150, sh + 168], H: [cx - 34, sh + 214] }, R = { S: [cx + 120, sh + 32], E: [cx + 148, sh + 166], H: [cx + 40, sh + 204] };
  for (const A of [L, R]) {
    s.push(limbO(A.S, A.E, 62, 54, '#a8322d'));
    s.push(limbO(A.E, A.H, 44, 38, SKIN));
    const c = [A.E[0] + (A.H[0] - A.E[0]) * .1, A.E[1] + (A.H[1] - A.E[1]) * .1];
    s.push(limbO([A.E[0] - (A.E[0] - A.S[0]) * .12, A.E[1] - (A.E[1] - A.S[1]) * .12], c, 60, 58, '#c4483d', 6));
    s.push(limbO(A.S, [A.S[0] + (A.E[0] - A.S[0]) * .6, A.S[1] + (A.E[1] - A.S[1]) * .6], 66, 60, 'url(#plaid)'));
  }
  // rag
  s.push(shape(`M${P(cx - 60, sh + 196)}q30 -26 70 -14q40 -6 62 12q-6 30 -22 46q4 40 -10 78q-20 -12 -26 -40q-18 26 -40 30q8 -40 -2 -60q-30 -14 -32 -52z`, '#e2d9c6', 5));
  s.push(`<path d="M${P(cx - 40, sh + 226)}q30 8 70 -6M${P(cx - 4, sh + 250)}q6 30 -2 50" stroke="#3f5a70" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`);
  s.push(`<ellipse cx="${L.H[0] - 4}" cy="${L.H[1] + 2}" rx="25" ry="22" fill="${SKIN}" stroke="${INK}" stroke-width="5"/><ellipse cx="${R.H[0] + 4}" cy="${R.H[1] + 2}" rx="25" ry="22" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`);
  s.push(`<path d="M${P(L.H[0] - 14, L.H[1] - 10)}q12 4 22 0M${P(R.H[0] - 6, R.H[1] - 12)}q12 4 22 0" stroke="${INK}" stroke-width="3" fill="none" opacity=".55"/>`);
  s.push(`<path d="M${P(L.E[0] + 6, L.E[1] + 30)}q10 -4 18 6M${P(R.E[0] - 8, R.E[1] + 30)}q-10 -4 -18 6" stroke="${SKIN_D}" stroke-width="4" fill="none" opacity=".6"/>`);
  // head
  s.push(`<circle cx="${cx - 60}" cy="${hy + 6}" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="5"/><circle cx="${cx + 60}" cy="${hy + 6}" r="14" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>`);
  s.push(`<ellipse cx="${cx}" cy="${hy}" rx="60" ry="72" fill="${SKIN}" stroke="${INK}" stroke-width="6"/>`);
  s.push(`<path d="M${P(cx - 59, hy + 4)}Q${P(cx - 58, hy + 74)} ${P(cx, hy + 76)}Q${P(cx + 58, hy + 74)} ${P(cx + 59, hy + 4)}Q${P(cx + 50, hy + 30)} ${P(cx + 34, hy + 30)}Q${P(cx, hy + 22)} ${P(cx - 34, hy + 30)}Q${P(cx - 50, hy + 30)} ${P(cx - 59, hy + 4)}Z" fill="${HAIR}" opacity=".88"/>`);
  s.push(`<path d="M${P(cx - 26, hy + 30)}q26 -12 52 0q-8 6 -26 4q-18 2 -26 -4z" fill="${HAIR}"/>`);
  s.push(`<path d="M${P(cx - 20, hy + 46)}q20 14 40 0" stroke="#e9c3a6" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  s.push(`<path d="M${P(cx - 62, hy - 6)}q-8 -58 36 -78q42 -18 74 2q30 20 14 72q-6 -30 -30 -40q-14 14 -46 8q-26 -2 -38 10q-6 14 -10 26z" fill="${HAIR}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`);
  s.push(`<path d="M${P(cx - 30, hy - 60)}q26 -16 52 -6M${P(cx + 10, hy - 44)}q14 -6 26 4" stroke="#3b2a20" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  s.push(`<path d="M${P(cx - 40, hy - 24)}q14 -8 28 -2M${P(cx + 12, hy - 26)}q14 -6 28 2" stroke="${HAIR}" stroke-width="8" fill="none" stroke-linecap="round"/>`);
  s.push(`<g id="m-eyes"><path d="M${P(cx - 34, hy - 4)}q9 -8 18 0M${P(cx + 16, hy - 4)}q9 -8 18 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`);
  s.push(`<path d="M${P(cx + 2, hy - 2)}q-8 16 -2 20q6 2 10 -1" stroke="${SKIN_D}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  s.push(`<g opacity=".25"><ellipse cx="${cx - 38}" cy="${hy + 18}" rx="10" ry="6" fill="#d9665a"/><ellipse cx="${cx + 38}" cy="${hy + 18}" rx="10" ry="6" fill="#d9665a"/></g>`);
  return s.join('');
}

/* ── The car: a generic 1960s sedan, side view, bonnet up ── */
function carSVG() {
  const s = [];
  // shadow
  s.push(`<ellipse cx="1590" cy="800" rx="560" ry="26" fill="#000" opacity=".45"/>`);
  // body
  s.push(`<path d="M1070 602L1070 690Q1070 722 1100 722L1176 722A84 84 0 0 1 1344 722L1796 722A84 84 0 0 1 1964 722L2096 722Q2126 720 2126 690L2126 612Q2124 590 2094 588L1712 580L1648 470Q1630 452 1580 452L1452 452Q1410 454 1390 470L1334 562L1100 586Q1070 590 1070 602Z" fill="url(#carg)" stroke="#05070a" stroke-width="5" stroke-linejoin="round"/>`);
  // windows
  s.push(`<path d="M1356 556L1404 478Q1416 466 1446 466L1508 466L1508 556Z" fill="#26343f" stroke="#05070a" stroke-width="4"/><path d="M1528 466L1576 466Q1620 466 1634 478L1684 560L1528 560Z" fill="#26343f" stroke="#05070a" stroke-width="4"/>`);
  s.push(`<path d="M1380 548L1420 486M1548 552L1580 478" stroke="#5f7686" stroke-width="5" opacity=".55" stroke-linecap="round"/>`);
  // trim + highlights
  s.push(`<path d="M1090 632L2110 640" stroke="#c9ced3" stroke-width="5"/><path d="M1100 600L1330 576M1716 592L2100 598" stroke="#5a6670" stroke-width="4" opacity=".8"/>`);
  s.push(`<path d="M1520 568v120M1700 584v104" stroke="#05070a" stroke-width="4"/><path d="M1488 652h22M1676 656h20" stroke="#c9ced3" stroke-width="5" stroke-linecap="round"/>`);
  // bumpers + lights
  s.push(`<rect x="1050" y="676" width="64" height="22" rx="10" fill="#c9ced3" stroke="#05070a" stroke-width="4"/><rect x="2090" y="672" width="56" height="22" rx="10" fill="#c9ced3" stroke="#05070a" stroke-width="4"/>`);
  s.push(`<rect x="1066" y="610" width="16" height="34" rx="6" fill="#f4e7b8" stroke="#05070a" stroke-width="3"/><rect x="2112" y="604" width="12" height="40" rx="5" fill="#b2412e" stroke="#05070a" stroke-width="3"/>`);
  // wheels
  for (const x of [1260, 1880]) s.push(`<circle cx="${x}" cy="732" r="64" fill="#0b0c0e" stroke="#05070a" stroke-width="5"/><circle cx="${x}" cy="732" r="44" fill="#e9e4d8"/><circle cx="${x}" cy="732" r="34" fill="#c9ced3" stroke="#05070a" stroke-width="3"/><circle cx="${x}" cy="732" r="12" fill="#8d969e" stroke="#05070a" stroke-width="3"/>`);
  // engine bay + raised bonnet + prop rod
  s.push(`<path d="M1100 588L1334 564L1326 584L1104 604Z" fill="#05070a"/>`);
  s.push(`<ellipse cx="1210" cy="572" rx="46" ry="16" fill="#c9ced3" stroke="#05070a" stroke-width="4"/><rect x="1250" y="560" width="58" height="16" rx="4" fill="#b2412e" stroke="#05070a" stroke-width="3"/><path d="M1130 590q20 -18 40 -8" stroke="#8d969e" stroke-width="5" fill="none"/>`);
  s.push(`<path d="M1116 594L1160 398" stroke="#8d969e" stroke-width="5"/>`);
  s.push(`<path d="M1336 560L1148 378L1132 392L1322 574Z" fill="url(#carg)" stroke="#05070a" stroke-width="5" stroke-linejoin="round"/><path d="M1320 556L1150 392" stroke="#6a7782" stroke-width="3" opacity=".8"/>`);
  return s.join('');
}

/* ── Hero: the garage at night ── */
(function hero() {
  const svg = $('#hero-svg'); if (!svg) return;
  const CX = 1000, HY = 250, FOC = 1090;
  const b = [];
  b.push(`<defs>
    <pattern id="plaid" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#a8322d"/><rect x="0" y="14" width="40" height="10" fill="#7e211c" opacity=".7"/><rect x="14" y="0" width="10" height="40" fill="#7e211c" opacity=".55"/><path d="M0 4h40M4 0v40" stroke="#e8b38a" stroke-width="1.6" opacity=".55"/><path d="M0 32h40M32 0v40" stroke="#1d1f22" stroke-width="2" opacity=".35"/></pattern>
    <linearGradient id="carg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a434b"/><stop offset=".35" stop-color="#14181c"/><stop offset="1" stop-color="#090b0d"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1621"/><stop offset="1" stop-color="#1d3141"/></linearGradient>
    <radialGradient id="cone" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".42"/><stop offset=".7" stop-color="#ffd98a" stop-opacity=".08"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf73" stop-opacity=".35"/><stop offset="1" stop-color="#ffcf73" stop-opacity="0"/></radialGradient>
    <radialGradient id="street" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
    <clipPath id="door"><rect x="1480" y="120" width="900" height="440"/></clipPath>
    <pattern id="pegp" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#6b4f35"/><circle cx="10" cy="10" r="2.4" fill="#3d2c1e"/></pattern>
  </defs>`);
  // back wall + panels
  b.push(`<rect x="-500" y="0" width="3200" height="560" fill="#262b30"/>`);
  let pan = ''; for (let x = -500; x < 2700; x += 120) pan += `<path d="M${x} 0V560" stroke="#1c2024" stroke-width="5"/>`; b.push(pan);
  b.push(`<path d="M-500 0H2700V40H-500Z" fill="#1c2024"/>`);
  // the roller-door opening: night street in the rain
  b.push(`<g clip-path="url(#door)"><rect x="1480" y="120" width="900" height="440" fill="url(#sky)"/>
    <path d="M1480 470h900v90h-900z" fill="#1a2630"/><path d="M1480 470h900" stroke="#3a4a57" stroke-width="3"/>
    <rect x="1600" y="300" width="160" height="170" fill="#16212a"/><rect x="1790" y="250" width="220" height="220" fill="#131d25"/>${[[1625, 330], [1700, 330], [1625, 400], [1820, 290], [1900, 290], [1820, 370], [1960, 370]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="30" height="36" fill="${i % 3 ? '#e3a23b' : '#2a3a46'}" opacity="${i % 3 ? .55 : 1}"/>`).join('')}
    <path d="M2150 560V230q0 -20 30 -20h40" stroke="#0c1217" stroke-width="10" fill="none"/><ellipse cx="2222" cy="214" rx="20" ry="8" fill="#ffd98a"/><ellipse cx="2222" cy="300" rx="160" ry="200" fill="url(#street)"/>
    <ellipse cx="2200" cy="520" rx="150" ry="16" fill="#ffb35c" opacity=".25"/>
    <g class="rain">${Array.from({ length: 70 }, (_, i) => { const x = 1480 + (i * 137) % 940, y = 80 + (i * 211) % 460; return `<line x1="${x}" y1="${y}" x2="${x - 10}" y2="${y + 34}" style="animation-delay:-${(i % 10) * .07}s"/>`; }).join('')}</g></g>`);
  b.push(`<rect x="1470" y="96" width="920" height="30" rx="6" fill="#3a4148" stroke="${INK}" stroke-width="5"/><path d="M1480 126v434M2380 126v434" stroke="#3a4148" stroke-width="16"/>`);
  // pegboard + bench + cabinet (left, under the copy)
  b.push(`<rect x="140" y="190" width="640" height="300" rx="6" fill="url(#pegp)" stroke="${INK}" stroke-width="6"/>`);
  const pegTools = [[220, 260, 2], [330, 250, 3], [440, 250, 4], [560, 250, 0], [680, 260, 1], [230, 380, 9], [350, 380, 10], [470, 380, 5], [600, 380, 7]];
  b.push(pegTools.map(([x, y, i]) => `<g transform="translate(${x - 44} ${y - 44}) scale(1.38)" opacity=".85">${TOOL_ICON[i]}</g>`).join(''));
  b.push(`<rect x="110" y="500" width="700" height="30" rx="4" fill="#7a5638" stroke="${INK}" stroke-width="6"/><path d="M150 530v240M770 530v240M150 700h620" stroke="#4e3624" stroke-width="18"/><rect x="560" y="452" width="80" height="50" rx="6" fill="#8d969e" stroke="${INK}" stroke-width="5"/><rect x="590" y="434" width="20" height="20" fill="#5a6168" stroke="${INK}" stroke-width="4"/>`);
  b.push(`<rect x="240" y="456" width="90" height="48" rx="10" fill="#55613d" stroke="${INK}" stroke-width="5"/><circle cx="300" cy="480" r="13" fill="#c9ced3" stroke="${INK}" stroke-width="4"/><path d="M256 472h24M256 484h24" stroke="${INK}" stroke-width="3"/><path d="M262 456l-14 -40" stroke="${INK}" stroke-width="4"/>`);
  b.push(`<path d="M420 470h40v34h-40z" fill="#f4ead8" stroke="${INK}" stroke-width="5"/><path d="M460 478q16 0 16 10t-16 10" fill="none" stroke="${INK}" stroke-width="5"/><path d="M430 462q4 -12 0 -22M446 462q4 -12 0 -22" stroke="#9aa3ab" stroke-width="3" fill="none"/>`);
  b.push(`<rect x="-120" y="330" width="220" height="440" rx="8" fill="#8f2c22" stroke="${INK}" stroke-width="6"/>${[380, 450, 520, 590, 660].map(y => `<path d="M-100 ${y}h180" stroke="${INK}" stroke-width="4"/><rect x="-30" y="${y + 18}" width="40" height="10" rx="4" fill="#c9ced3" stroke="${INK}" stroke-width="3"/>`).join('')}`);
  // floor
  b.push(`<rect x="-500" y="560" width="3200" height="340" fill="#1a1d20"/><path d="M-500 560H2700" stroke="#33393f" stroke-width="5"/>`);
  b.push(`<ellipse cx="1560" cy="830" rx="190" ry="22" fill="#0f1113" opacity=".9"/><ellipse cx="560" cy="860" rx="120" ry="14" fill="#0f1113" opacity=".7"/>`);
  // the lamp's light
  b.push(`<g class="lampglow" pointer-events="none"><path d="M1196 300L1284 300L1560 880L760 880Z" fill="url(#cone)"/><ellipse cx="1120" cy="840" rx="380" ry="54" fill="url(#pool)"/></g>`);
  // car, then the man in front of its nose
  b.push(carSVG());
  // the dog (an indie, asleep but wagging)
  b.push(`<g transform="translate(1330 790)"><path class="tail" d="M150 30q40 -10 50 -46" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path class="tail" d="M150 30q40 -10 50 -46" stroke="#c88a4a" stroke-width="9" fill="none" stroke-linecap="round" style="animation-delay:.02s"/>
    <path d="M0 40q10 -46 90 -48q70 -2 80 30q6 24 -20 30H10q-14 0 -10 -12z" fill="#c88a4a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-36 34q-6 -36 26 -44q14 -22 30 -6q14 4 12 26q2 26 -22 30q-30 6 -46 -6z" fill="#c88a4a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-6 -12l-4 -30l20 22z" fill="#a8703a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-30 14q8 4 14 0" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-44" cy="26" r="5" fill="${INK}"/><path d="M20 58q20 -6 40 0M100 58q20 -6 40 0" stroke="${INK}" stroke-width="4" fill="none"/></g>`);
  b.push(manSVG(CX, HY));
  // hanging lamp (clickable)
  b.push(`<g id="lamp" style="cursor:pointer"><path d="M1240 0V246" stroke="${INK}" stroke-width="4"/><path d="M1240 140v104" stroke="#55613d" stroke-width="1"/><path d="M1196 300q44 -64 88 0z" fill="#55613d" stroke="${INK}" stroke-width="5"/><ellipse class="bulb" cx="1240" cy="300" rx="22" ry="9" fill="#ffe8a8"/><path d="M1270 250v80" stroke="#8d969e" stroke-width="2"/><circle cx="1270" cy="334" r="6" fill="#c9ced3" stroke="${INK}" stroke-width="2.5"/></g>`);
  svg.innerHTML = b.join('');

  const fit = () => {
    const r = svg.getBoundingClientRect(), ar = Math.max(.5, (r.width || innerWidth) / (r.height || innerHeight));
    const narrow = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)').matches;
    let h = 900, w = h * ar; if (w > 3100) { w = 3100; h = w / ar; }
    let x = (narrow ? FOC + 60 : FOC) - w * (narrow ? .5 : ar > 1.9 ? .64 : .7);
    x = Math.max(-500, Math.min(x, 2600 - w));
    svg.setAttribute('viewBox', `${x.toFixed(0)} ${(900 - h).toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`); svg.setAttribute('preserveAspectRatio', 'xMidYMin slice');
  };
  fit(); addEventListener('resize', fit); new ResizeObserver(fit).observe(svg);

  const heroEl = $('#hero'), eyes = $('#m-eyes');
  const toggle = () => { const d = heroEl.classList.toggle('dark'); $('#chain').lastChild.textContent = d ? 'Lamp off. Pull it again' : 'Pull the lamp chain'; };
  $('#chain').addEventListener('click', toggle); $('#lamp').addEventListener('click', toggle);
  // the occasional blink
  const open = eyes.innerHTML;
  (function blink() { eyes.innerHTML = `<path d="M${P(CX - 34, HY - 6)}h18M${P(CX + 16, HY - 6)}h18" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; setTimeout(() => eyes.innerHTML = open, 150); setTimeout(blink, 3200 + Math.random() * 3000); })();
})();

/* ── Chrome: masthead, contents, toolbox, tool pick-ups ── */
(function chrome() {
  const mast = $('.mast'), hero = $('#hero'), tbx = $('#tbx'), drawer = $('#drawer'), list = $('#dr-list'), chLbl = $('#mast-ch');
  $('#tbx-svg').innerHTML = `<path d="M18 16q0 -10 10 -10h14q10 0 10 10" fill="none" stroke="${INK}" stroke-width="5"/><rect x="4" y="16" width="62" height="40" rx="6" fill="#55613d" stroke="${INK}" stroke-width="3.5"/><path d="M4 28h62" stroke="${INK}" stroke-width="3"/><rect x="29" y="23" width="12" height="10" rx="2" fill="#c9ced3" stroke="${INK}" stroke-width="2.5"/><text x="35" y="49" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="600" font-size="8" fill="#f4ead8" opacity=".75">EME</text>`;
  const secs = $$('section[data-ch]'), parts = $$('.part');
  let html = '';
  $$('section[data-ch], .part').forEach(el => { if (el.classList.contains('part')) html += `<li class="pt">${el.querySelector('.pn').textContent} · ${el.querySelector('.pt').textContent}</li>`; else html += `<li data-id="${el.id}"><a href="#${el.id}">${el.dataset.ch}</a></li>`; });
  list.innerHTML = html;
  const seen = new Set();
  function upd() {
    const y = scrollY, pastHero = y > hero.offsetHeight - 80;
    mast.classList.toggle('solid', pastHero); tbx.classList.toggle('on', pastHero);
    let cur = null; for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * .4) cur = s;
    chLbl.textContent = cur && pastHero ? cur.dataset.ch : '';
    if (cur) seen.add(cur.id);
    $$('li[data-id]', list).forEach(li => { li.classList.toggle('now', !!cur && li.dataset.id === cur.id); li.classList.toggle('seen', seen.has(li.dataset.id) && !(cur && li.dataset.id === cur.id)); });
  }
  let t; addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(upd, 40); }, { passive: true }); addEventListener('resize', upd); upd();
  const tab = n => { $$('.dr-tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === n)); $('#tab-peg').hidden = n !== 'peg'; $('#tab-toc').hidden = n !== 'toc'; };
  const open = (n, top) => { drawer.classList.toggle('top', !!top); tab(n); drawer.hidden = false; peg(); };
  tbx.addEventListener('click', () => drawer.hidden ? open('peg') : (drawer.hidden = true));
  $('#mast-toc').addEventListener('click', () => drawer.hidden ? open('toc', true) : (drawer.hidden = true));
  $$('.dr-tabs button').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  $('#dr-x').addEventListener('click', () => drawer.hidden = true);
  list.addEventListener('click', e => { if (e.target.closest('a')) drawer.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') drawer.hidden = true; });

  // the pegboard
  function peg() {
    const s = [`<rect width="360" height="270" fill="url(#pegp2)"/><defs><pattern id="pegp2" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#6b4f35"/><circle cx="9" cy="9" r="2.2" fill="#3d2c1e"/></pattern></defs>`];
    TOOLS.forEach((tl, i) => {
      const x = (i % 4) * 90, y = Math.floor(i / 4) * 90;
      s.push(`<g class="slot" data-i="${i}" transform="translate(${x + 13} ${y + 10})"><rect x="-6" y="-4" width="76" height="76" rx="10" fill="#0000"/>${got.has(i) ? `<g>${TOOL_ICON[i]}</g>` : `<g opacity=".5" style="filter:grayscale(1) brightness(.35)">${TOOL_ICON[i]}</g><text x="32" y="74" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="9" fill="#f4ead8" opacity=".6">${i + 1}</text>`}</g>`);
    });
    $('#peg').innerHTML = s.join('');
    $('#tbx-n').textContent = `${got.size}/12`;
  }
  $('#peg').addEventListener('click', e => {
    const g = e.target.closest('.slot'); if (!g) return; const i = +g.dataset.i, tl = TOOLS[i];
    $('#peg-info').innerHTML = got.has(i) ? `<b>${tl[0]}: "${tl[1]}"</b>${tl[2]}` : `<b>Tool ${i + 1}: not picked up yet</b>It's hidden in the chapter "${secs.filter(s => s.querySelector(`.tool[data-t="${i}"]`))[0]?.dataset.ch || '…'}".`;
  });

  // pick-ups in the text
  function renderTool(btn) {
    const i = +btn.dataset.t, tl = TOOLS[i], has = got.has(i);
    btn.classList.toggle('got', has);
    btn.innerHTML = `${toolSVG(i)}<span><span class="tt">Bauji's tool ${i + 1} of 12</span><span class="tn">${tl[0]}: "${tl[1]}"</span><span class="tl">${tl[2]}</span></span><span class="tg">${has ? '✓ On the pegboard' : 'Pick it up +'}</span>`;
    btn.setAttribute('aria-label', has ? `${tl[0]}, already on the pegboard` : `Pick up the ${tl[0]}`);
  }
  $$('.tool').forEach(btn => {
    renderTool(btn);
    btn.addEventListener('click', () => {
      const i = +btn.dataset.t; if (got.has(i)) return;
      got.add(i); store.set('lrn-os-tools', [...got]); renderTool(btn); peg(); card();
      tbx.classList.remove('pulse'); void tbx.offsetWidth; tbx.classList.add('pulse');
      toast(got.size === 12 ? 'All twelve. Bauji would be proud. Your card is at the end.' : `${TOOLS[i][0]} on the pegboard · ${got.size} of 12`);
    });
  });
  peg();

  // the toolbox card at the end
  function card() {
    const el = $('#card'); if (!el) return;
    el.innerHTML = `<p class="kicker" style="color:var(--rust);margin:0 0 8px">lrn · Old School</p><h4>Bauji's twelve tools</h4><p class="small" style="margin:0">${got.size === 12 ? 'All twelve on the pegboard.' : `${got.size} of 12 picked up. The missing ones are in grey; go back for them.`}</p><ol>${TOOLS.map((tl, i) => `<li class="${got.has(i) ? '' : 'miss'}"><b>${tl[0]}.</b> ${tl[1]}</li>`).join('')}</ol><p class="small" style="margin:12px 0 0;font-family:var(--hand);font-size:17px;color:#27313a">The most important tool is the hand you offer.</p>`;
  }
  card();
  $('#print')?.addEventListener('click', () => print());
})();
