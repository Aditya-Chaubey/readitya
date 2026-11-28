// Casefiles crypto: answer normalisation, salted hashing, act-bundle decryption (Web Crypto).
const enc = new TextEncoder();
const dec = new TextDecoder();

export const b64 = {
  to(buf) { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); },
  from(str) { const s = atob(str); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
};

export function normText(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9: ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

// Accepts "3:15", "03:15", "3.15am", "315", "3:15 a.m.", "15:15", "3:15pm" -> "HH:MM" 24h, or null
export function normTime(s) {
  let t = String(s || '').toLowerCase().replace(/\s+/g, '').replace(/a\.m\.?|am|a$/, 'A').replace(/p\.m\.?|pm|p$/, 'P').replace(/[.h]/g, ':');
  const pm = t.includes('P'), am = t.includes('A');
  t = t.replace(/[AP]/g, '').replace(/:$/, '');
  let h, m;
  let mm = t.match(/^(\d{1,2}):(\d{2})$/);
  if (mm) { h = +mm[1]; m = +mm[2]; }
  else if ((mm = t.match(/^(\d{3,4})$/))) { const v = mm[1].padStart(4, '0'); h = +v.slice(0, 2); m = +v.slice(2); }
  else if ((mm = t.match(/^(\d{1,2})$/))) { h = +mm[1]; m = 0; }
  else return null;
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  if (h > 23 || m > 59) return null;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

export async function sha256hex(str) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(str));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function kek(secret, saltB64) {
  const base = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64.from(saltB64), iterations: 60000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}

async function aesDecrypt(keyObj, ivB64, dataB64) {
  const out = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64.from(ivB64) }, keyObj, b64.from(dataB64));
  return new Uint8Array(out);
}

// gate = { salt, variants: [{ h, s, iv, wk }] }. Returns raw content key (b64) or null.
export async function tryUnlock(gate, normalised) {
  const h = await sha256hex(gate.salt + '|' + normalised);
  const v = gate.variants.find((x) => x.h === h);
  if (!v) return null;
  const k = await kek(normalised, v.s);
  const raw = await aesDecrypt(k, v.iv, v.wk);
  return b64.to(raw);
}

export async function decryptBundle(rawKeyB64, blob) {
  const key = await crypto.subtle.importKey('raw', b64.from(rawKeyB64), 'AES-GCM', false, ['decrypt']);
  const bytes = await aesDecrypt(key, blob.iv, blob.data);
  return JSON.parse(dec.decode(bytes));
}

// light obfuscation for act-1 hint text (not security; keeps casual source-viewers from reading hints)
export function unveil(s, k = 'corrigan') {
  const b = b64.from(s); let o = '';
  const u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b[i] ^ k.charCodeAt(i % k.length);
  o = dec.decode(u);
  return o;
}
