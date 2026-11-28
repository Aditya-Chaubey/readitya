#!/usr/bin/env node
// casefiles-check: static solvability and integrity checks on a private case source.
// Usage: node scripts/casefiles-check.mjs <slug>
// Checks: dangling ids, evidence that can never be granted, grants that point to a later act,
// checkpoint citations that aren't reachable before the checkpoint, missing asset files.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const slug = process.argv[2];
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const C = (await import(pathToFileURL(path.join(root, 'casefiles', '_private', slug, 'source', 'build.mjs')).href)).default;
const pubDir = path.join(root, 'public', 'casefiles', 'cases', slug);

const acts = { 1: C.act1, 2: C.bundles['2'], 3: C.bundles['3'], 4: C.bundles.R };
const defAct = {}; // id -> act where defined
const def = (id, a) => { if (!(id in defAct)) defAct[id] = a; };
for (const [a, b] of Object.entries(acts)) {
  for (const p of b.people || []) if (p.name) def(p.id, +a);
  for (const p of b.places || []) if (p.name) def(p.id, +a);
  for (const e of b.evidence || []) def(e.id, +a);
  for (const t of b.topics || []) def(t.id, +a);
}
const problems = [], warnings = [];
const granted = {}; // id -> earliest act it is granted in
const noteGrant = (id, a, where) => {
  if (/^(F:|C:)/.test(id)) return;
  if (!(id in defAct)) problems.push(`grant of unknown id ${id} (${where})`);
  else if (defAct[id] > a) problems.push(`act ${a} content grants ${id} defined in act ${defAct[id]} (${where}) — grant will silently fail`);
  granted[id] = Math.min(granted[id] ?? 9, a);
};
const noteReq = (id, where) => {
  const bare = id.replace(/^!/, '');
  if (/^(A\d|AR|@|F:|Q:|X:)/.test(bare)) return;
  if (!(bare in defAct)) problems.push(`requirement on unknown id ${bare} (${where})`);
};
const walkLines = (lines, a, where) => { for (const l of [].concat(lines || [])) { if (typeof l === 'string') continue; (l.grants || []).forEach((g) => noteGrant(g, a, where)); (l.req || []).forEach((r) => noteReq(r, where)); } };

for (const g of C.meta.startGrants) noteGrant(g, 1, 'startGrants');
for (const [aS, b] of Object.entries(acts)) {
  const a = +aS;
  for (const p of b.places || []) {
    (p.onArrive || []).forEach((g) => noteGrant(g, a, p.id + ' onArrive'));
    for (const v of p.views || []) { (v.req || []).forEach((r) => noteReq(r, v.id)); for (const hs of v.hotspots || []) (hs.grants || []).forEach((g) => noteGrant(g, a, v.id + ' hotspot')); }
    for (const ac of p.actions || []) { (ac.grants || []).forEach((g) => noteGrant(g, a, ac.id)); (ac.req || []).forEach((r) => noteReq(r, ac.id)); }
  }
  for (const [pid, iv] of Object.entries(b.interviews || {})) {
    if (!(pid in defAct)) problems.push(`interview for unknown person ${pid}`);
    walkLines(iv.intro, a, pid + ' intro');
    for (const [t, ls] of Object.entries(iv.ask || {})) { if (!(t in defAct)) problems.push(`interview ${pid} topic ${t} unknown`); walkLines(ls, a, `${pid} ask ${t}`); }
    for (const [t, ls] of Object.entries(iv.show || {})) { if (!(t in defAct)) problems.push(`interview ${pid} show ${t} unknown`); walkLines(ls, a, `${pid} show ${t}`); }
  }
  for (const x of [...(b.actions || []), ...(b.tests || [])]) { (x.grants || []).forEach((g) => noteGrant(g, a, x.id)); (x.req || []).forEach((r) => noteReq(r, x.id)); }
  for (const r of b.records || []) { (r.grants || []).forEach((g) => noteGrant(g, a, 'record ' + r.keys[0])); (r.req || []).forEach((q) => noteReq(q, 'record ' + r.keys[0])); }
  for (const t of b.timed || []) { (t.grants || []).forEach((g) => noteGrant(g, a, t.id)); (t.req || []).forEach((r) => noteReq(r, t.id)); }
  for (const e of b.evidence || []) (e.onOpen || []).forEach((g) => noteGrant(g, a, e.id + ' onOpen'));
  for (const d of b.devices || []) for (const ap of d.apps) { (ap.grants || []).forEach((g) => noteGrant(g, a, d.id + ' ' + ap.id)); if (!(ap.evidence in defAct)) problems.push(`device app ${ap.id} evidence ${ap.evidence} unknown`); }
}
for (const [id, a] of Object.entries(defAct)) {
  if (/^E/.test(id) && !(id in granted)) problems.push(`evidence ${id} is never granted (unreachable)`);
  if (/^L/.test(id) && !(id in granted)) warnings.push(`place ${id} is never granted`);
  if (/^P/.test(id) && !(id in granted)) warnings.push(`person ${id} is never granted`);
  if (/^K:/.test(id) && !(id in granted)) warnings.push(`topic ${id} is never granted`);
}
// checkpoint citations reachable before the checkpoint
const chk = (cid, rules, maxAct) => { for (const grp of rules) for (const id of grp) { if (!(id in granted)) problems.push(`${cid} cites ${id}, which is never granted`); else if (granted[id] > maxAct) problems.push(`${cid} cites ${id}, only reachable in act ${granted[id]}`); } };
chk('C1', C.cites.C1, 1); chk('C2', C.cites.C2, 2);
for (const [i, ans] of C.bundles.R.final.answers.entries()) chk('Final Q' + (i + 1), ans.cites || [], 3);

// assets
const assets = new Set();
const scan = (o) => { if (!o) return; if (typeof o === 'string') { const m = o.match(/assets\/[\w./-]+\.(webp|png|jpg|svg|mp3|m4a|webm|mp4)/g); if (m) m.forEach((x) => assets.add(x)); return; } if (typeof o === 'object') Object.values(o).forEach(scan); };
scan(C.meta); Object.values(acts).forEach(scan);
const missing = [...assets].filter((a) => !fs.existsSync(path.join(pubDir, a))).sort();

const counts = Object.fromEntries(Object.entries(acts).map(([a, b]) => [a, (b.evidence || []).length]));
console.log(`evidence per act: ${JSON.stringify(counts)}; total ${Object.keys(defAct).filter((x) => x[0] === 'E').length}`);
console.log(`assets referenced: ${assets.size}, missing: ${missing.length}`);
if (missing.length) console.log('  ' + missing.join('\n  '));
warnings.forEach((w) => console.log('warn: ' + w));
problems.forEach((p) => console.log('FAIL: ' + p));
console.log(problems.length ? `${problems.length} problem(s)` : 'all checks passed');
process.exit(problems.length ? 1 : 0);
