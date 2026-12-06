/* Today's Progress line, v4.0.0: the v3.0.8 grammar dictionary system, greatly expanded.
   1. content determination: ctx -> one situation                                   (determine)
        react / plain   a prayer was completed (just now / earlier)
        soon            a heads-up for the next prayer, only inside its window
        open            a prayer's window is open
        all             all five are in
        + v4.0.0 states from the same live data: partial Sunnah/Nafl, ignored, recovered, past day
   2. pool choice: the situation picks one pool of the progress bank (src/grammar/pools.js)
   3. surface realization: the pool's templates come from the "[a|b|c]" word banks (src/grammar/lex-*.js)
      and are filled from the live state: the real prayer, next prayer, its time, window end, time left,
      rak‘ahs, done counts, and the real date only for past days                       (featuresFor, realize)
   Choice is by date, never by clock noise: pool[(dayOfYear × m + j) % size], j = how many times that pool
   has spoken today, with no line repeated within a day. No Date.now() in any seed. */

import LEX_EN from './grammar/lex-en.js';
import LEX_BN from './grammar/lex-bn.js';
import { expand as expandTemplate, expandAll, normalizeLine as normalize, words as contentWords, repeatsWord as repeats, buildPool } from './grammar/build.js';
import { progressPools, rewardPools, BANK_SIZE } from './grammar/pools.js';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const bnNum = v => String(v).replace(/[0-9]/g, d => BN_DIGITS[d]);

/* ---------- names, with the case forms Bangla needs ---------- */
export const NAMES = {
  en: { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha', jumuah: 'Jumu‘ah' },
  bn: {
    fajr: { nom: 'ফজর', gen: 'ফজরের', loc: 'ফজরে' }, dhuhr: { nom: 'যোহর', gen: 'যোহরের', loc: 'যোহরে' },
    asr: { nom: 'আসর', gen: 'আসরের', loc: 'আসরে' }, maghrib: { nom: 'মাগরিব', gen: 'মাগরিবের', loc: 'মাগরিবে' },
    isha: { nom: 'ইশা', gen: 'ইশার', loc: 'ইশায়' }, jumuah: { nom: 'জুমা', gen: 'জুমার', loc: 'জুমায়' }
  }
};
export const VOL_NAMES = {
  en: { qiyam: 'Qiyam', witr: 'Witr', duha: 'Duha', awwabin: 'Awwabin', tahajjud: 'Tahajjud', tarawih: 'Tarawih', eid_prayer: 'Eid prayer', other: 'Other voluntary prayers' },
  bn: {
    qiyam: { nom: 'কিয়ামুল লাইল', gen: 'কিয়ামুল লাইলের', loc: 'কিয়ামুল লাইলে' }, witr: { nom: 'বিতর', gen: 'বিতরের', loc: 'বিতরে' },
    duha: { nom: 'দুহা', gen: 'দুহার', loc: 'দুহায়' }, awwabin: { nom: 'আওয়াবিন', gen: 'আওয়াবিনের', loc: 'আওয়াবিনে' },
    tahajjud: { nom: 'তাহাজ্জুদ', gen: 'তাহাজ্জুদের', loc: 'তাহাজ্জুদে' }, tarawih: { nom: 'তারাবীহ', gen: 'তারাবীহের', loc: 'তারাবীহে' },
    eid_prayer: { nom: 'ঈদের নামাজ', gen: 'ঈদের নামাজের', loc: 'ঈদের নামাজে' },
    other: { nom: 'অন্যান্য নফল নামাজ', gen: 'অন্যান্য নফল নামাজের', loc: 'অন্যান্য নফল নামাজে' }
  }
};
export const VOL_KEYS = ['qiyam', 'witr', 'duha', 'awwabin', 'tahajjud', 'tarawih', 'eid_prayer'];
const KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const RAKAH = { fajr: 2, dhuhr: 4, asr: 4, maghrib: 3, isha: 4, jumuah: 2 };

/* A reaction lasts this long after a completion, unless a new prayer window opens first. */
export const REACT_MINUTES = 15;
/* The heads-up for the next prayer: a default window of 20-45 minutes before it, shortened
   for people who usually record late (learned from their own history, see habits.js). */
export const HEADS_UP_RANGE = [20, 45];
export const VOLUNTARY_HEADS_UP_MINUTES = 10;

export const LEX = { en: LEX_EN, bn: LEX_BN };
export const LINE_LEXICON = LEX;
export const expand = expandTemplate;
export const normalizeLine = normalize;
export const words = contentWords;
export const repeatsWord = repeats;
export { BANK_SIZE };

/* ---------- the banks: built per pool on first use and kept ---------- */
const POOL_DEFS = {
  progress: { en: progressPools(LEX_EN), bn: progressPools(LEX_BN) },
  reward: { en: rewardPools(LEX_EN), bn: rewardPools(LEX_BN) }
};
const poolCache = new Map();
export function poolDef(bank, lang, id) {
  return POOL_DEFS[bank][lang === 'bn' ? 'bn' : 'en'].find(p => p.id === id) || null;
}
/** The templates of one pool (exactly its size), built from the word bank and cached. */
export function poolRows(bank, lang, id) {
  const l = lang === 'bn' ? 'bn' : 'en';
  const key = `${bank}|${l}|${id}`;
  if (!poolCache.has(key)) {
    const def = poolDef(bank, l, id);
    const ex = def ? exampleFeatures(bank, id, l) : null;
    // the probe carries every word a live time or duration can bring (Bangla day-parts, hour/minute), so no
    // template can repeat one of them whatever the clock says
    const probeFeats = ex && { ...ex, T: l === 'bn' ? 'ভোর সকাল দুপুর বিকাল সন্ধ্যা রাত ৫:৪৮' : '5:48 PM', E: l === 'bn' ? 'ভোর সকাল দুপুর বিকাল সন্ধ্যা রাত ৬:৫৮' : '6:58 PM', L: l === 'bn' ? '১ ঘণ্টা ৫ মিনিট' : '1 hour 5 minutes' };
    poolCache.set(key, def ? buildPool(def, l, new Set(), t => ({ line: fill(t, ex, l), probe: fill(t, probeFeats, l) })) : []);
  }
  return poolCache.get(key);
}
export function poolIds(bank, lang = 'en') {
  return POOL_DEFS[bank][lang === 'bn' ? 'bn' : 'en'].map(p => p.id);
}
/** Every template of a bank: [{ pool, needs, text }]. */
export function bankTemplates(bank, lang) {
  const l = lang === 'bn' ? 'bn' : 'en';
  return POOL_DEFS[bank][l].flatMap(def => poolRows(bank, l, def.id).map(text => ({ pool: def.id, needs: def.needs || null, text })));
}

/* ---------- surface realization ---------- */
function nameForm(lang, key, form) {
  const entry = (NAMES[lang] && NAMES[lang][key]) || (VOL_NAMES[lang] && VOL_NAMES[lang][key]);
  if (!entry) return null;
  if (lang === 'en') return form === 'gen' ? `${entry}’s` : entry;
  return entry[form] || entry.nom;
}
/** Fill a template from features; returns null when a placeholder it needs has no live value. */
export function fill(template, feats, lang) {
  let missing = false;
  const surface = template.replace(/\{(\w+)(?::(\w+))?\}/g, (m, slot, form) => {
    const value = feats[slot];
    if (value === undefined || value === null || value === '') { missing = true; return ''; }
    if (slot === 'P' || slot === 'D' || slot === 'V') {
      if (typeof value === 'object') return value[lang] || '';
      const name = nameForm(lang, value, form);
      if (name === null) { missing = true; return ''; }
      return name;
    }
    return String(value);
  });
  if (missing) return null;
  let text = surface.replace(/[\t\r\n ]+/g, ' ').replace(/\s+([,.:;?!।])/g, '$1').trim();
  if (lang === 'en') text = text.replace(/^[a-z]/, c => c.toUpperCase()).replace(/([.?!] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
  else text = text.replace(/\.$/, '।');
  return text.normalize('NFC');
}
/** v3.0.8-compatible: fill and leave empty placeholders out. */
export function realize(template, feats, lang) {
  return fill(template, feats, lang) ?? template.replace(/\{(\w+)(?::(\w+))?\}/g, (m, slot, form) => {
    const v = feats[slot];
    if (v === undefined || v === null) return '';
    if (slot === 'P' || slot === 'D') return nameForm(lang, v, form) || '';
    return String(v);
  }).replace(/\s+/g, ' ').replace(/\s+([,.:;?!।])/g, '$1').trim();
}

/* ---------- live values ---------- */
export function rakahPhrase(n, lang) {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return null;
  if (lang === 'bn') return `${bnNum(v)} রাকাত`;
  return v === 1 ? '1 rak‘ah' : `${v} rak‘ahs`;
}
export function timeLeft(ms, lang) {
  if (!Number.isFinite(ms) || ms <= 0) return null;
  const total = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(total / 60), m = total % 60;
  if (lang === 'bn') return [h ? `${bnNum(h)} ঘণ্টা` : '', m ? `${bnNum(m)} মিনিট` : ''].filter(Boolean).join(' ');
  const unit = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  return [h ? unit(h, 'hour') : '', m ? unit(m, 'minute') : ''].filter(Boolean).join(' ');
}
/** 0-based day of the year from "YYYY-MM-DD" (calendar arithmetic, no clock). */
export function dayOfYear(dateKey) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!m) return 0;
  const y = Number(m[1]);
  return Math.round((Date.UTC(y, Number(m[2]) - 1, Number(m[3])) - Date.UTC(y, 0, 1)) / 86400000);
}
export function yearOf(dateKey) {
  const m = /^(\d{4})-/.exec(String(dateKey || ''));
  return m ? Number(m[1]) : 0;
}

/* ---------- deterministic helpers ---------- */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
/** Ids shown within `days` (default 90). A bare string is treated as still inside the window. */
export function recentIdsWithin(recent, now = Date.now(), days = 90) {
  const cutoff = now - days * 86400000;
  const ids = [];
  for (const item of recent || []) {
    if (typeof item === 'string') { if (item) ids.push(item); continue; }
    if (item && item.id && (item.at == null || item.at >= cutoff)) ids.push(item.id);
  }
  return ids;
}

/* ---------- learned heads-up window ---------- */
/** Minutes before a prayer in which its heads-up may appear: 20-45 by default (varies by day and
 *  prayer so it never feels mechanical), shortened by half the person's usual recording delay. */
export function headsUpLead(key, dateKey, habits = {}) {
  const [lo, hi] = HEADS_UP_RANGE;
  let lead = lo + Math.floor(hash(`${dateKey}|${key}|lead`) * (hi - lo + 1));
  const usual = habits.usualOffset?.[key];
  if (Number.isFinite(usual) && usual > 5) lead = Math.max(12, lead - Math.round(usual / 2));
  return lead;
}

/* ---------- content determination (v3.0.8) ---------- */
/**
 * ctx: { lang, dateKey, now (ms), friday, ramadan, eid, pastDay, dateText, fmt(ms)->string,
 *        fard:[{key,start,end,done,tickedAt?,parts?,full?,fridayChoice?,ignored?,recovered?}] (the prayer day, in order),
 *        voluntary:[{key,start,end,done,tickedAt,rakahs,ignored?,recovered?}],
 *        habits, suggestion: {name:{en,bn}, phase}|null, memory:{current,day}, refresh }
 */
export function determine(ctx) {
  const { now, fard = [], voluntary = [], habits = {} } = ctx;
  const done = fard.filter(p => p.done);
  const ended = fard.filter(p => p.end <= now);
  const open = fard.find(p => p.start <= now && now < p.end) || null;
  const next = fard.find(p => p.start > now) || null;
  const slotKey = p => {
    if (p && p.key === 'dhuhr' && ctx.friday) return p.fridayChoice === 'dhuhr' ? 'dhuhr' : 'jumuah';
    return p?.key;
  };
  const lastDone = [...done].sort((a, b) => b.start - a.start)[0] || null;
  const lastVol = (voluntary || []).filter(v => v && v.done && Number.isFinite(v.tickedAt))
    .sort((a, b) => b.tickedAt - a.tickedAt)[0] || null;
  const quiet = !!next && (habits.batch || (habits.historyDays >= 7 && habits.strength?.[next.key] === 'rare'));
  const lead = next ? headsUpLead(next.key, ctx.dateKey, habits) : 0;
  const inWindow = !!next && !quiet && next.start - now <= lead * 60000;
  const reacting = !!lastDone && Number.isFinite(lastDone.tickedAt) && now >= lastDone.tickedAt && now - lastDone.tickedAt < REACT_MINUTES * 60000
    && !fard.some(p => p.start > lastDone.tickedAt && p.start <= now);
  const volReacting = !!lastVol && now >= lastVol.tickedAt && now - lastVol.tickedAt < REACT_MINUTES * 60000;
  const volRecent = volReacting && (!reacting || lastVol.tickedAt >= (Number.isFinite(lastDone?.tickedAt) ? lastDone.tickedAt : 0));
  const base = { next, open, lastDone, nextKey: slotKey(next), openKey: slotKey(open), doneKey: slotKey(lastDone), doneCount: done.length, leadMin: lead };
  if (volRecent) return { ...base, state: 'react', lastDone: lastVol, doneKey: lastVol.key, voluntary: true };
  if (done.length >= KEYS.length) return { ...base, state: 'all' };
  if (!done.length && ended.length && !lastVol) return { ...base, state: 'none' };
  if (reacting) return { ...base, state: 'react' };
  if (open && !open.done) return { ...base, state: 'open' };
  if (inWindow) return { ...base, state: 'soon' };
  if (lastVol && (!lastDone || (Number.isFinite(lastVol.tickedAt) && lastVol.tickedAt >= (Number.isFinite(lastDone.tickedAt) ? lastDone.tickedAt : lastDone.start || 0)))) {
    return { ...base, state: 'plain', lastDone: lastVol, doneKey: lastVol.key, voluntary: true };
  }
  if (done.length) return { ...base, state: 'plain' };
  return { ...base, state: 'none' };
}

const VOL_POOL = { duha: 'done.duha', awwabin: 'done.awwabin', qiyam: 'done.night', tahajjud: 'done.night', witr: 'done.witr', tarawih: 'done.tarawih', eid_prayer: 'done.eid' };
const isPartial = c => !c.voluntary && Array.isArray(c.lastDone?.parts) && c.lastDone.parts.length >= 2 && c.lastDone.full === false;

/**
 * Which progress pool speaks for a situation, or null for silence. v4.0.0 adds partial, ignored,
 * recovered and past to the v3.0.8 situations; Jumu‘ah, Tarawih and Eid pools are gated by the calendar.
 */
export function situationPool(c, ctx = {}) {
  const fard = ctx.fard || [];
  if (ctx.pastDay) {
    const k = fard.filter(p => p.done).length;
    return k >= KEYS.length ? 'past.full' : (k > 0 ? 'past.some' : 'past.none');
  }
  if (c.state === 'all') return 'all';
  const ignoredOpen = c.open && !c.open.done && c.open.ignored;
  if ((c.state === 'react' || c.state === 'plain') && c.lastDone) {
    if (c.lastDone.recovered) return 'recovered';
    if (c.voluntary) {
      const pool = VOL_POOL[c.doneKey] || null;
      if (pool === 'done.tarawih' && !ctx.ramadan) return null;
      if (pool === 'done.eid' && !ctx.eid) return null;
      return pool;
    }
    if (c.state === 'plain' && ignoredOpen) return c.next ? 'ignored.next' : 'ignored.rest';
    if (c.doneKey === 'jumuah') return ctx.friday ? 'done.jumuah' : null;
    return isPartial(c) ? `partial.${c.doneKey}` : `done.${c.doneKey}`;
  }
  if (c.state === 'open') {
    if (ignoredOpen) return c.next ? 'ignored.next' : 'ignored.rest';
    if (c.openKey === 'jumuah') return ctx.friday ? 'open.jumuah' : null;
    return `open.${c.openKey}`;
  }
  if (c.state === 'soon') {
    if (c.nextKey === 'jumuah') return ctx.friday ? 'soon.jumuah' : null;
    return `soon.${c.nextKey}`;
  }
  if (c.state === 'none') {
    const ignored = fard.some(p => p.ignored) || (ctx.voluntary || []).some(v => v.ignored);
    if (ignored) return c.next ? 'ignored.next' : 'ignored.rest';
  }
  return null;
}
/** Old name kept for callers: the broad category of a pool id. */
export function situationCategory(c, ctx = {}) {
  const pool = situationPool(c, ctx);
  if (!pool) return null;
  const head = pool.split('.')[0];
  return { soon: 'next', open: 'next', all: 'all_done' }[head] || head;
}

/** The live values for a situation (a feature structure for realize/fill). */
export function featuresFor(ctx, c, pool = '') {
  const lang = ctx.lang === 'bn' ? 'bn' : 'en';
  const bn = lang === 'bn';
  const fmt = ctx.fmt || (ms => String(ms));
  const num = v => (bn ? bnNum(v) : String(v));
  const f = {};
  const fard = ctx.fard || [];
  f.k = num(fard.filter(p => p.done).length);
  if (c.next) { f.T = fmt(c.next.start); f.L = timeLeft(c.next.start - ctx.now, lang); }
  if (c.state === 'open' && c.open) { f.P = c.openKey; f.E = fmt(c.open.end); } else if (c.next) f.P = c.nextKey;
  if (pool.startsWith('ignored.')) {
    const ignored = (c.open && c.open.ignored ? c.open : null)
      || [...fard].filter(p => p.ignored).sort((a, b) => b.start - a.start)[0]
      || [...(ctx.voluntary || [])].filter(v => v.ignored).sort((a, b) => b.start - a.start)[0];
    if (ignored) f.D = c.open && ignored === c.open ? c.openKey : (ignored.key === 'dhuhr' && ctx.friday && ignored.fridayChoice !== 'dhuhr' ? 'jumuah' : ignored.key);
    if (c.next) f.P = c.nextKey;
  } else if (c.lastDone) {
    f.D = c.doneKey;
    const parts = c.lastDone.parts;
    const friChoiceUnknown = c.doneKey === 'jumuah' && c.lastDone.fridayChoice !== 'jumuah'; // v3.0.8: no rak‘ah count claimed unless Jumu‘ah was chosen
    const rak = c.voluntary
      ? (Number(c.lastDone.rakahs) || (Array.isArray(parts) ? parts.reduce((s, n) => s + Number(n || 0), 0) : 0))
      : (friChoiceUnknown ? 0 : RAKAH[c.doneKey] || 0);
    const r = rakahPhrase(rak, lang);
    if (r) f.R = r;
    if (Array.isArray(parts) && parts.length) f.sum = num(parts.join(' + '));
  }
  if (ctx.pastDay && ctx.dateText) f.date = ctx.dateText;
  return f;
}

/* ---------- the picker ---------- */
function dayMemory(ctx) {
  const d = ctx.memory && ctx.memory.day;
  if (d && d.date === ctx.dateKey) return { date: d.date, used: Array.isArray(d.used) ? d.used.slice() : [], n: { ...(d.n || {}) } };
  return { date: ctx.dateKey, used: [], n: {} };
}
const lineId = (lang, pool, idx) => `${lang}:${pool}:${idx}`; // pool ids never contain ':'
function parseId(id) {
  const m = /^(en|bn):([\w.]+):(\d+)$/.exec(String(id || ''));
  return m ? { lang: m[1], pool: m[2], idx: Number(m[3]) } : null;
}
/**
 * Walk a pool from a start index; return the first row that can be filled from live values and is not banned.
 * Deterministic: the same start, pool and bans always give the same row.
 */
export function walkPool(bank, lang, pool, start, feats, banned = new Set()) {
  const rows = poolRows(bank, lang, pool);
  if (!rows.length) return null;
  for (let s = 0; s < rows.length; s++) {
    const idx = (start + s) % rows.length;
    const id = lineId(lang, pool, idx);
    if (banned.has(id)) continue;
    const text = fill(rows[idx], feats, lang);
    if (text) return { id, idx, text, template: rows[idx] };
  }
  return null;
}
const perDay = size => Math.max(1, Math.ceil(size / 365));

/** The status line for the card, or null when nothing should be said. */
export function progressLine(ctx) {
  const lang = ctx.lang === 'bn' ? 'bn' : 'en';
  const L = LEX[lang];
  const c = determine(ctx);
  const pool = situationPool(c, ctx);
  if (!pool) return null;
  const def = poolDef('progress', lang, pool);
  if (!def) return null;
  const feats = featuresFor({ ...ctx, lang }, c, pool);
  const seed = `${ctx.dateKey}|${pool}|${c.state}|${c.nextKey || ''}|${c.openKey || ''}|${c.doneKey || ''}|${c.doneCount}|${(ctx.fard || []).map(p => (p.done ? 1 : 0) + (p.ignored ? 'i' : '')).join('')}|${(ctx.voluntary || []).map(p => `${p.key}:${p.rakahs || 0}`).join(',')}`;
  const memory = ctx.memory || {};
  const day = dayMemory({ ...ctx, memory });
  const refresh = Number(ctx.refresh) || 0;
  let pick = null;
  const lock = memory.current && memory.current.sig === seed ? parseId(memory.current.id) : null;
  if (lock && lock.lang === lang && lock.pool === pool && !refresh) {
    pick = walkPool('progress', lang, pool, lock.idx, feats);
    if (pick && pick.idx !== lock.idx) pick = null;
  }
  let fresh = false;
  if (!pick) {
    const size = def.size;
    const j = (day.n[pool] || 0) + refresh;
    const start = (dayOfYear(ctx.dateKey) * perDay(size) + j) % size;
    const banned = new Set(day.used);
    if (refresh && memory.current && memory.current.id) banned.add(memory.current.id);
    pick = walkPool('progress', lang, pool, start, feats, banned) || walkPool('progress', lang, pool, start, feats, new Set(memory.current?.id ? [memory.current.id] : []));
    fresh = true;
  }
  if (!pick) return null;
  if (fresh && !day.used.includes(pick.id)) { day.used.push(pick.id); day.n[pool] = (day.n[pool] || 0) + 1; }
  const extras = [];
  const habits = ctx.habits || {};
  // a positive milestone (v3.0.8), only on a finished day or right after the last prayer, and only some days
  const m = [];
  if (!ctx.pastDay && (c.state === 'all' || (c.state === 'react' && c.doneKey === 'isha'))) {
    if (habits.firstAll && c.state === 'all') m.push('first');
    if (habits.streak >= 2 && c.state === 'all') m.push('streak');
    if (habits.trendUp) m.push('trend');
    if (habits.sunnahMore) m.push('sunnah');
  }
  if (m.length && hash(`${seed}|milestone`) < 0.5) {
    const kind = m[Math.floor(hash(`${seed}|mk`) * m.length)];
    const text = realize(L.milestone[kind], { n: lang === 'bn' ? bnNum(habits.streak) : habits.streak }, lang);
    if (!repeats(`${pick.text} ${text}`, lang)) extras.push(text);
  }
  // a rare Duha/Awwabin suggestion (v3.0.8), with its own short heads-up shortly before it opens (never for batch recorders)
  const sg = ctx.pastDay ? null : ctx.suggestion;
  const phase = sg?.phase === 'soon' ? 'soon' : 'open';
  let addedSugg = false;
  const sgStates = phase === 'soon' ? ['plain', 'all'] : ['plain', 'open', 'all'];
  if (sg && sgStates.includes(c.state) && !(phase === 'soon' && habits.batch)) {
    const list = phase === 'soon' ? L.suggSoon : L.sugg;
    const first = Math.floor(hash(`${seed}|sg`) * list.length);
    for (let k = 0; k < list.length; k++) {
      const text = realize(list[(first + k) % list.length], { V: sg.name[lang] }, lang);
      if (!repeats(`${pick.text} ${text}`, lang)) { extras.push(text); addedSugg = true; break; }
    }
  }
  const cat = situationCategory(c, ctx);
  return {
    id: pick.id, sig: seed, state: c.state, cat, pool, template: pick.template,
    text: [pick.text, ...extras].join(' '), base: pick.text, suggested: addedSugg,
    title: lang === 'bn' ? 'আজকের অগ্রগতি' : 'Today’s progress', day
  };
}

/* ---------- the reward line (shown only after Mark Complete) ---------- */
const REWARD_POOL = { fajr: 'fajr', dhuhr: 'dhuhr', jumuah: 'jumuah', asr: 'asr', maghrib: 'maghrib', isha: 'isha', duha: 'duha', awwabin: 'awwabin', qiyam: 'qiyam', tahajjud: 'tahajjud', witr: 'witr', tarawih: 'tarawih', eid_prayer: 'eid' };
/**
 * The reward pool for a completed event, or null. ev: { kind, key, recovered, other, allFive, friday, ramadan, eid }.
 * The Eid, Tarawih and Jumu‘ah pools need the calendar to agree.
 */
export function rewardPool(ev = {}) {
  if (ev.other || ev.key === 'other' || ev.key === 'other_nafl') return 'other';
  let key = ev.key;
  if (key === 'dhuhr' && ev.friday && ev.fridayChoice !== 'dhuhr' && ev.kind === 'fard') key = 'jumuah';
  if (!REWARD_POOL[key]) return null;
  if (key === 'jumuah' && !ev.friday) return null;
  if (key === 'tarawih' && !ev.ramadan) return null;
  if (key === 'eid_prayer' && !ev.eid) return null;
  if (ev.recovered) return 'recovered';
  if (ev.allFive && ev.kind === 'fard') return 'all_five';
  return REWARD_POOL[key];
}
/** One yearly offset per pool, so each year starts somewhere new (calendar only, no clock). */
const yearShift = (year, size) => (year * 53) % size;
/**
 * The reward sentence for exactly the event that was marked complete.
 * ev: { lang, dateKey, kind, key, rakahs, recovered, other, allFive, friday, ramadan, eid, fardDone, count, fridayChoice }
 * `count` is how many rewards that pool has already given on that date (no repeat within a day).
 */
export function rewardLine(ev = {}) {
  const lang = ev.lang === 'bn' ? 'bn' : 'en';
  const pool = rewardPool(ev);
  if (!pool) return null;
  const def = poolDef('reward', lang, pool);
  if (!def) return null;
  let key = ev.other || ev.key === 'other_nafl' ? 'other' : ev.key;
  if (key === 'dhuhr' && ev.friday && ev.fridayChoice !== 'dhuhr' && ev.kind === 'fard') key = 'jumuah';
  const rak = Number(ev.rakahs) || (ev.kind === 'fard' ? RAKAH[key] : 0);
  const feats = { D: key, R: rakahPhrase(rak, lang), k: Number.isFinite(ev.fardDone) ? (lang === 'bn' ? bnNum(ev.fardDone) : String(ev.fardDone)) : null };
  const size = def.size;
  const start = (dayOfYear(ev.dateKey) + yearShift(yearOf(ev.dateKey), size) + (Number(ev.count) || 0)) % size;
  // ids used today, in either language ("en:asr:4" and "bn:asr:4" are the same row position)
  const banned = new Set((ev.usedToday || []).map(id => lineId(lang, ...String(id).split(':').slice(-2))));
  let pick = null;
  if (Number.isInteger(ev.pin)) { pick = walkPool('reward', lang, pool, ev.pin, feats); if (pick && pick.idx !== ev.pin) pick = null; }
  pick = pick || walkPool('reward', lang, pool, start, feats, banned) || walkPool('reward', lang, pool, start, feats);
  if (!pick) return null;
  return { id: pick.id, idx: pick.idx, text: pick.text, cat: pool, pool, template: pick.template, key };
}

/* ---------- enumeration ---------- */
const EXAMPLE_KEY = { night: 'qiyam', eid: 'eid_prayer', tarawih: 'tarawih', recovered: 'asr', all_five: 'isha', other: 'other', all: 'isha' };
/** Representative live values for one pool, used to read every template as a finished sentence. */
export function exampleFeatures(bank, pool, lang) {
  const bn = lang === 'bn';
  const [head, tail] = pool.split('.');
  const key = bank === 'reward' ? (EXAMPLE_KEY[pool] || (pool === 'eid' ? 'eid_prayer' : pool)) : (EXAMPLE_KEY[tail] || tail || EXAMPLE_KEY[head] || 'asr');
  const f = {
    T: bn ? 'বিকাল ৫:৪৮' : '5:48 PM', E: bn ? 'সন্ধ্যা ৬:৫৮' : '6:58 PM', L: timeLeft(65 * 60000, lang),
    sum: bn ? '২ + ৪' : '2 + 4', k: bn ? '৩' : '3', date: bn ? '৩ ডিসেম্বর' : '3 December'
  };
  if (head === 'soon' || head === 'open') { f.P = key; f.D = null; }
  else if (head === 'ignored') { f.D = 'asr'; f.P = 'maghrib'; }
  else { f.D = key; f.P = 'maghrib'; }
  f.R = rakahPhrase(RAKAH[key] || (key === 'witr' ? 3 : 4), lang);
  return f;
}
/** Calls fn({state, pool, template, text}) for every progress template of a language, read with example values. */
export function forEachLine(lang, fn) {
  let n = 0;
  for (const row of bankTemplates('progress', lang)) {
    n++;
    if (fn) fn({ state: row.pool.split('.')[0], pool: row.pool, needs: row.needs, template: row.text, text: fill(row.text, exampleFeatures('progress', row.pool, lang), lang) });
  }
  return n;
}
/** Same for the reward bank. */
export function forEachRewardTemplate(lang, fn) {
  let n = 0;
  for (const row of bankTemplates('reward', lang)) {
    n++;
    if (fn) fn({ pool: row.pool, needs: row.needs, template: row.text, text: fill(row.text, exampleFeatures('reward', row.pool, lang), lang) });
  }
  return n;
}
const counts = {};
/** Number of distinct progress templates for a language (normalized, placeholders kept). */
export function variantCount(lang = 'en', bank = 'progress') {
  const key = `${bank}|${lang}`;
  if (!(key in counts)) counts[key] = new Set(bankTemplates(bank, lang).map(r => normalize(r.text))).size;
  return counts[key];
}
export { expandAll, rewardPools, progressPools };
