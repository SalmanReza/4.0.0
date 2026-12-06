/* v4.0.0 grammar engine for the progress and reward text (the v3.0.8 dictionary system, expanded).
   A pool is a list of parts; each part is a list of templates with "[a|b|c]" alternatives (an empty
   alternative makes a phrase optional). A line is one template from every part, joined with a space.
   Every line keeps its live placeholders ({D}, {P}, {T}, ...) and is filled from the app state when shown.
   A pool expands every combination, drops the ones that fail the checks (a word used twice, too long,
   bad punctuation), drops lines already used elsewhere in the bank (compared by normalizeLine), shuffles
   them with a fixed hash and keeps exactly `size`. A short pool is an error: nothing is ever padded. */

const expandCache = new Map();
/** All alternatives of a template, in order, without duplicates. */
export function expand(template) {
  if (expandCache.has(template)) return expandCache.get(template);
  const m = /\[([^[\]]*)\]/.exec(template);
  let out;
  if (!m) out = [template];
  else {
    const seen = new Set(); out = [];
    for (const alt of m[1].split('|')) {
      for (const r of expand(template.slice(0, m.index) + alt + template.slice(m.index + m[0].length))) {
        const clean = r.replace(/ {2,}/g, ' ').replace(/ ([,.।?!:])/g, '$1').trim();
        if (!seen.has(clean)) { seen.add(clean); out.push(clean); }
      }
    }
  }
  expandCache.set(template, out);
  return out;
}
export const expandAll = list => { const seen = new Set(); const out = []; for (const t of list) for (const e of expand(t)) if (!seen.has(e)) { seen.add(e); out.push(e); } return out; };

/** Normal form used to count distinct lines: placeholders kept; digits, case, punctuation and spacing removed. */
export function normalizeLine(text) {
  return String(text).normalize('NFC').toLowerCase().replace(/[0-9০-৯]+/g, '').replace(/[\s,.:;?!।\-–—()“”"‘’']+/g, ' ').trim();
}

const STOP_EN = new Set(['the', 'and', 'for', 'you', 'are', 'was', 'has', 'had', 'can', 'its', 'but', 'not', 'out', 'too', 'got', 'get', 'did', 'then', 'that', 'with', 'this', 'than', 'have', 'been', 'your', 'from', 'you’ve', 'it’s', 'of', 'all', 'now', 'today', 'one']);
const STOP_BN = new Set(['এখন', 'আর', 'এখনও', 'তারপর', 'এরপর', 'জন্য', 'থেকে', 'একটু', 'আজ', 'সঙ্গে', 'পরে', 'আগে', 'হয়েছে', 'আজকের', 'হলো', 'করে', 'দিয়ে', 'মধ্যে', 'একটি', 'একটা', 'সময়']);
/** Content words of a line (placeholders excluded), used for the no-repeat rule. */
export function words(text, lang) {
  const list = String(text).replace(/\{[^}]*\}/g, ' ').toLowerCase().split(/[\s,.:;?!।\-–—()“”"‘’]+/).filter(Boolean);
  return list.filter(w => (lang === 'bn' ? Array.from(w).length >= 3 && !STOP_BN.has(w) : w.length >= 3 && !STOP_EN.has(w)))
    .map(w => (lang === 'en' ? w.replace(/[’']s$/, '') : w));
}
export function repeatsWord(text, lang) {
  const seen = new Set();
  for (const w of words(text, lang)) { if (seen.has(w)) return true; seen.add(w); }
  return false;
}
export const MAX_TEMPLATE = { en: 125, bn: 135 };
/* A finished line (read with example values) stays as short as the v3.0.8 lines: the card is small. */
export const MAX_LINE = { en: 100, bn: 118 };

/** Checks every template must pass (also used by the tests on realized lines). */
export function punctuationOk(text, lang) {
  if (!text || /\s{2,}|^\s|\s$|\s[,.!?।:;]|[,.!?।]{2,}|[.।!?][^\s’”)]/.test(text)) return false;
  if (/,[^\s]/.test(text.replace(/\d,\d/g, ''))) return false;
  if (lang === 'bn') return /।$/.test(text) && !/[.]/.test(text.replace(/\d\.\d/g, ''));
  return /^[A-Z{‘“]/.test(text) && /[.?!]$/.test(text) && !/।/.test(text);
}
export function templateOk(text, lang) {
  if (text.length > MAX_TEMPLATE[lang]) return false;
  if (repeatsWord(text, lang)) return false;
  if (!punctuationOk(text, lang)) return false;
  // a sentence must start with a capital letter or a placeholder (English)
  if (lang === 'en' && /[.?!] (?![A-Z{‘“])/.test(text)) return false;
  return true;
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Expand one pool into exactly `size` templates. `taken` is the bank-wide set of normalized lines; lines
 * already in it are skipped and new lines are added to it.
 */
/** Stricter than normalizeLine: which placeholder sits where does not make two sentences different either. */
export const dedupeKey = text => normalizeLine(text).replace(/\{\w+(:\w+)?\}/g, '{}');
export function buildPool(pool, lang, taken = new Set(), read = null) {
  const lists = pool.parts.map((part, k) => {
    const opts = expandAll(part);
    return pool.optional && pool.optional[k] ? ['', ...opts] : opts;
  });
  const out = [];
  const walk = (k, acc) => {
    if (k === lists.length) {
      const text = acc.filter(Boolean).join(' ');
      if (!templateOk(text, lang)) return;
      if (pool.require && !pool.require.every(p => text.includes(`{${p}`))) return;
      if (read) {
        // the finished sentence, read with example values, must also pass: no word twice, short, clean
        const out = read(text);
        const line = out && typeof out === 'object' ? out.line : out;
        const probe = out && typeof out === 'object' ? out.probe : out;
        if (!line || line.length > MAX_LINE[lang] || !punctuationOk(line, lang)) return;
        if (repeatsWord(probe || line, lang)) return;
      }
      out.push(text);
      return;
    }
    for (const o of lists[k]) walk(k + 1, [...acc, o]);
  };
  walk(0, []);
  const ranked = out.map(t => ({ t, h: hash(`${pool.id}|${lang}|${t}`) })).sort((a, b) => a.h - b.h || (a.t < b.t ? -1 : 1));
  const rows = [];
  const local = new Set();
  for (const { t } of ranked) {
    if (rows.length >= pool.size) break;
    const key = dedupeKey(t);
    if (taken.has(key) || local.has(key)) continue;
    local.add(key);
    rows.push(t);
  }
  if (rows.length < pool.size) throw new Error(`grammar pool ${lang}/${pool.id} is short: ${rows.length} of ${pool.size}`);
  for (const key of local) taken.add(key);
  return rows;
}

/** Expand a whole bank (an ordered list of pools). Pools are built in order so the bank is deterministic. */
export function buildBank(pools, lang) {
  const taken = new Set();
  const out = {};
  for (const pool of pools) out[pool.id] = { ...pool, rows: buildPool(pool, lang, taken) };
  return out;
}
