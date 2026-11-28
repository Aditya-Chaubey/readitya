// Evidence renderers: documents, photos, threads, logs, CCTV, audio. All clue text is real HTML.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmtClock = (t) => { const m = ((t % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const fmtDay = (t, days) => days[Math.floor(t / 1440)] || `Day ${Math.floor(t / 1440) + 1}`;

export function portraitHTML(p, base, size = 'md') {
  if (!p) return '';
  if (p.portrait) return `<span class="portrait ${size}"><img src="${base}${p.portrait}" alt="${esc(p.name)}" loading="lazy"></span>`;
  const ini = p.name.split(/\s+/).map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join('');
  const hue = [...p.name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return `<span class="portrait ${size} ph" style="--hue:${hue}"><svg viewBox="0 0 100 120" aria-hidden="true"><defs><linearGradient id="g${p.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 18% 34%)"/><stop offset="1" stop-color="hsl(${hue} 22% 14%)"/></linearGradient></defs><rect width="100" height="120" fill="url(#g${p.id})"/><circle cx="50" cy="46" r="21" fill="hsl(${hue} 10% 8% / .55)"/><path d="M12 120c3-27 19-40 38-40s35 13 38 40z" fill="hsl(${hue} 10% 8% / .55)"/></svg><b>${esc(ini)}</b></span>`;
}

function stampHTML(s) { return s ? `<div class="stamp ${s.color || ''}" style="--rot:${s.rot ?? -8}deg">${esc(s.text)}</div>` : ''; }

const R = {};

R.doc = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="paper paper-${d.paper || 'plain'} ${d.cls || ''}">${stampHTML(d.stamp)}${d.html}</div>`;
};

R.photo = (e, el, ctx) => {
  const d = e.render;
  el.innerHTML = `<figure class="photo-ev ${d.cls || ''}"><div class="photo-wrap"><img src="${ctx.base}${d.src}" alt="${esc(e.title)}">${(d.overlays || []).map((o) => `<div class="ov ${o.cls || ''}" style="left:${o.x}%;top:${o.y}%;${o.w ? `width:${o.w}%;` : ''}">${o.html}</div>`).join('')}</div>
  ${d.caption ? `<figcaption>${d.caption}</figcaption>` : ''}${d.exif ? `<details class="exif"><summary>Metadata</summary><table>${Object.entries(d.exif).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></details>` : ''}${d.notes ? `<div class="photo-notes">${d.notes}</div>` : ''}</figure>`;
  zoomable(el.querySelector('.photo-wrap'));
};

R.gallery = (e, el, ctx) => {
  const d = e.render; let i = 0;
  const draw = () => {
    const it = d.items[i];
    el.innerHTML = `<div class="gallery"><div class="photo-wrap"><img src="${ctx.base}${it.src}" alt="">${(it.overlays || []).map((o) => `<div class="ov ${o.cls || ''}" style="left:${o.x}%;top:${o.y}%;${o.w ? `width:${o.w}%;` : ''}">${o.html}</div>`).join('')}</div>
    <div class="gal-cap"><b>${esc(it.label || '')}</b> ${it.caption || ''}</div>
    ${it.exif ? `<details class="exif" open><summary>Metadata</summary><table>${Object.entries(it.exif).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table></details>` : ''}
    <div class="gal-nav"><button class="btn small ghost" data-d="-1">‹ Prev</button><span>${i + 1} / ${d.items.length}</span><button class="btn small ghost" data-d="1">Next ›</button></div>
    <div class="thumbs">${d.items.map((x, j) => `<button class="${j === i ? 'on' : ''}" data-j="${j}"><img src="${ctx.base}${x.thumb || x.src}" alt="" loading="lazy"></button>`).join('')}</div></div>`;
    el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { i = (i + +b.dataset.d + d.items.length) % d.items.length; draw(); }));
    el.querySelectorAll('[data-j]').forEach((b) => b.addEventListener('click', () => { i = +b.dataset.j; draw(); }));
    zoomable(el.querySelector('.photo-wrap'));
  };
  draw();
};

R.thread = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="thread">${d.header ? `<div class="th-head">${d.header}</div>` : ''}${d.msgs.map((m) => m.day ? `<div class="th-day">${esc(m.day)}</div>` : `<div class="bub ${m.me ? 'me' : 'them'}"><div class="bt">${esc(m.text)}</div><div class="bm">${esc(m.t)}${m.status ? ' · ' + esc(m.status) : ''}</div></div>`).join('')}${d.footer ? `<div class="th-foot">${d.footer}</div>` : ''}</div>`;
};

R.table = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="paper paper-${d.paper || 'printout'}">${stampHTML(d.stamp)}${d.head || ''}<div class="tablewrap"><table class="datatable"><thead><tr>${d.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${d.rows.map((r) => `<tr class="${r.cls || ''}">${(r.cells || r).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${d.foot || ''}</div>`;
};

R.statement = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="paper paper-statement"><div class="st-head"><b>WITNESS STATEMENT</b><span>${esc(d.taken || '')}</span></div><div class="st-meta">${esc(d.by)}${d.meta ? ' · ' + esc(d.meta) : ''}</div><div class="st-body">${d.html}</div>${d.note ? `<div class="st-note">${d.note}</div>` : ''}</div>`;
};

R.cctv = (e, el, ctx) => {
  const d = e.render; let i = 0; let timer = null;
  const draw = () => {
    const f = d.frames[i];
    el.innerHTML = `<div class="cctv"><div class="cctv-screen ${d.ir ? 'ir' : ''}"><img src="${ctx.base}${f.src}" alt="">
      <div class="cctv-ts">${esc(d.camLabel)}<br>${esc(f.date || d.date)} ${esc(f.ts)}</div>${d.ir ? `<div class="cctv-ir">${esc(f.extra || '')}</div>` : ''}<div class="cctv-rec">● ${esc(f.file || '')}</div></div>
      <div class="cctv-bar"><button class="btn small ghost" data-s="-1">◀ frame</button><button class="btn small" data-p>${timer ? '❚❚' : '▶'}</button><button class="btn small ghost" data-s="1">frame ▶</button><input type="range" min="0" max="${d.frames.length - 1}" value="${i}"><span class="small">${i + 1}/${d.frames.length}</span></div>
      ${f.note ? `<div class="cctv-note">${f.note}</div>` : ''}${d.notes ? `<div class="photo-notes">${d.notes}</div>` : ''}</div>`;
    el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { stop(); i = Math.max(0, Math.min(d.frames.length - 1, i + +b.dataset.s)); draw(); }));
    el.querySelector('[data-p]').addEventListener('click', () => { if (timer) stop(); else { timer = setInterval(() => { i = (i + 1) % d.frames.length; draw(); }, 900); draw(); } });
    el.querySelector('input[type=range]').addEventListener('input', (ev) => { stop(); i = +ev.target.value; draw(); });
  };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };
  const obs = new MutationObserver(() => { if (!document.body.contains(el)) { stop(); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
  draw();
};

let actx = null;
R.audio = (e, el) => {
  const d = e.render; let playing = null;
  el.innerHTML = `<div class="audio"><div class="au-head"><b>${esc(d.label || e.title)}</b><span class="muted small">${esc(d.meta || '')}</span></div>
  <div class="wave">${Array.from({ length: 90 }, (_, i) => `<i style="height:${12 + Math.abs(Math.sin(i * 1.7 + d.lines.length) * 40 + Math.sin(i * 0.37) * 22)}%"></i>`).join('')}</div>
  <div class="row"><button class="btn small" id="au-play">▶ Play recording</button><span class="muted small">Transcript is verbatim. Times are from the recording.</span></div>
  <div class="au-lines">${d.lines.map((l, i) => `<div class="aul" data-i="${i}"><span class="aut">${esc(l.ts || '')}</span><b>${esc(l.who || '')}</b> <span>${esc(l.text)}</span></div>`).join('')}</div>
  ${d.notes ? `<div class="photo-notes">${d.notes}</div>` : ''}</div>`;
  const btn = el.querySelector('#au-play');
  btn.addEventListener('click', () => {
    if (playing) { playing.stop(); return; }
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = actx.sampleRate * 2; const buf = actx.createBuffer(1, len, actx.sampleRate); const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (d.noise === 'phone' ? 0.05 : 0.09);
      const src = actx.createBufferSource(); src.buffer = buf; src.loop = true;
      const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = d.noise === 'phone' ? 1200 : 1800; bp.Q.value = 0.7;
      const g = actx.createGain(); g.gain.value = 0.5; src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start();
      const rows = [...el.querySelectorAll('.aul')]; let k = 0;
      const tick = () => { rows.forEach((r, j) => r.classList.toggle('on', j === k)); rows[k]?.scrollIntoView({ block: 'nearest' }); k++; if (k > rows.length) stopIt(); };
      const iv = setInterval(tick, 2600); tick();
      const stopIt = () => { clearInterval(iv); try { src.stop(); } catch { } rows.forEach((r) => r.classList.remove('on')); playing = null; btn.textContent = '▶ Play recording'; };
      playing = { stop: stopIt }; btn.textContent = '■ Stop';
    } catch (err) { console.warn(err); }
  });
};

R.calls = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="calls">${d.head ? `<div class="th-head">${d.head}</div>` : ''}${d.rows.map((r) => r.day ? `<div class="th-day">${esc(r.day)}</div>` : `<div class="call ${r.dir}"><span class="cdir">${r.dir === 'in' ? '↙' : r.dir === 'out' ? '↗' : '✕'}</span><div><b>${esc(r.who)}</b><span class="small muted">${esc(r.num || '')}</span></div><div class="cr"><span>${esc(r.t)}</span><span class="small muted">${esc(r.dur || (r.dir === 'missed' ? 'missed' : ''))}</span></div></div>`).join('')}${d.foot ? `<div class="th-foot">${d.foot}</div>` : ''}</div>`;
};

R.list = (e, el) => {
  const d = e.render;
  el.innerHTML = `<div class="plist">${d.head ? `<div class="th-head">${d.head}</div>` : ''}${d.rows.map((r) => `<div class="pl-row"><div><b>${esc(r.a)}</b>${r.b ? `<span class="small muted">${esc(r.b)}</span>` : ''}</div><div class="small">${esc(r.c || '')}</div></div>`).join('')}${d.foot ? `<div class="th-foot">${d.foot}</div>` : ''}</div>`;
};

R.multi = (e, el, ctx) => {
  el.innerHTML = '';
  for (const part of e.render.parts) { const div = document.createElement('div'); div.className = 'multi-part'; el.append(div); (R[part.kind] || R.doc)({ ...e, render: part }, div, ctx); }
};

function zoomable(wrap) {
  if (!wrap) return; const img = wrap.querySelector('img'); let z = false;
  wrap.addEventListener('click', (ev) => {
    if (ev.target.closest('a,button')) return;
    const r = wrap.getBoundingClientRect(); z = !z; wrap.classList.toggle('zoomed', z);
    if (z) { const ox = ((ev.clientX - r.left) / r.width) * 100, oy = ((ev.clientY - r.top) / r.height) * 100; wrap.style.setProperty('--ox', ox + '%'); wrap.style.setProperty('--oy', oy + '%'); }
  });
  wrap.addEventListener('mousemove', (ev) => { if (!z) return; const r = wrap.getBoundingClientRect(); wrap.style.setProperty('--ox', ((ev.clientX - r.left) / r.width) * 100 + '%'); wrap.style.setProperty('--oy', ((ev.clientY - r.top) / r.height) * 100 + '%'); });
}

export function renderEvidence(e, el, ctx) {
  const kind = e.render?.kind || 'doc';
  (R[kind] || R.doc)(e, el, ctx);
  if (e.from && !ctx.inPhone) { const n = document.createElement('div'); n.className = 'ev-from'; n.innerHTML = e.fromNote || ''; if (e.fromNote) el.append(n); }
  el.querySelectorAll('a[data-ev]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); ctx.onLink(a.dataset.ev); }));
}
