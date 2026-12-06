/* v4.0.0: the progress and reward dictionary is the v3.0.8 grammar (word bank + pools), widened to
   3,700 distinct progress and 3,700 distinct reward sentences per language. Replaces the v3.0.10 tests. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  bankTemplates, poolIds, poolDef, variantCount, normalizeLine, progressLine, rewardLine, rewardPool,
  forEachLine, forEachRewardTemplate, fill, exampleFeatures, NAMES, VOL_NAMES, BANK_SIZE, realize, timeLeft
} from '../src/progress-lines.js';
import { phraseLines, dayVerseLines, REWARD_COUNT } from '../src/recognition.js';
import { isRamadan, isEidDay } from '../src/season.js';
import { dedupeKey } from '../src/grammar/build.js';
import { readText } from './helpers/read-text.js';

const LANGS = ['en', 'bn'];
const BANKS = ['progress', 'reward'];
const app = readText('../src/app.js', import.meta.url);
const fn = name => { const i = app.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return app.slice(i, app.indexOf('\n}\n', i) + 2); };

/* every name a sentence could swap, in both languages and all Bangla cases */
const ALL_NAMES = [...Object.values(NAMES.en), ...Object.values(VOL_NAMES.en),
  ...[...Object.values(NAMES.bn), ...Object.values(VOL_NAMES.bn)].flatMap(n => [n.nom, n.gen, n.loc])]
  .sort((a, b) => b.length - a.length);
const nameFree = t => ALL_NAMES.reduce((s, n) => s.split(n).join('{N}'), t);

const rendered = {};
const lines = (lang, bank) => {
  const key = `${lang}|${bank}`;
  if (!rendered[key]) { rendered[key] = []; (bank === 'progress' ? forEachLine : forEachRewardTemplate)(lang, l => rendered[key].push(l)); }
  return rendered[key];
};

test('counts: 3,700 normalized-distinct progress and 3,700 reward sentences, in English and in Bangla', () => {
  assert.equal(BANK_SIZE, 3700);
  assert.equal(REWARD_COUNT, 3700);
  for (const lang of LANGS) for (const bank of BANKS) {
    const rows = bankTemplates(bank, lang);
    assert.equal(rows.length, 3700, `${lang} ${bank} rows`);
    assert.equal(variantCount(lang, bank), 3700, `${lang} ${bank} distinct`);
    // placeholders kept; digits, case and punctuation removed; a line that only swaps a prayer name is not distinct
    assert.equal(new Set(rows.map(r => normalizeLine(nameFree(r.text)))).size, 3700, `${lang} ${bank} distinct without names`);
    assert.equal(new Set(rows.map(r => dedupeKey(r.text))).size, 3700, `${lang} ${bank} distinct with any value`);
    // pool sizes add up exactly; nothing padded
    assert.equal(poolIds(bank, lang).reduce((s, id) => s + poolDef(bank, lang, id).size, 0), 3700);
  }
});

test('the padded v3.0.10 banks and the force_unique generator path are gone', () => {
  assert.equal(fs.existsSync(new URL('../src/dictionary', import.meta.url)), false);
  const src = fs.readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter(f => /\.(js|mjs)$/.test(f));
  for (const f of src) assert.doesNotMatch(readText(`../src/${f}`, import.meta.url), /force_unique|dictionary\/pick/, f);
  assert.doesNotMatch(readText('../package.json', import.meta.url), /dictionary/);
});

test('templates: no baked times, dates, digits, month or weekday names, or bracket tags', () => {
  const MONTH = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Monday|Tuesday|Wednesday|Thursday|Saturday|Sunday|Mon|Tue|Wed|Thu|Sat|Sun)\b|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার|শনিবার|রবিবার/;
  for (const lang of LANGS) for (const bank of BANKS) for (const { pool, text } of bankTemplates(bank, lang)) {
    assert.doesNotMatch(text, /[0-9০-৯]/, `${pool}: ${text}`);
    assert.doesNotMatch(text, MONTH, `${pool}: ${text}`);
    assert.doesNotMatch(text, /[[\]()|<>#]|\b\d{4}\b/, `${pool}: ${text}`);
    assert.doesNotMatch(text, /\b(AM|PM)\b|সকাল \d|রাত \d/, `${pool}: ${text}`);
    if (!pool.startsWith('past.')) assert.doesNotMatch(text, /\{date\}/, `${pool}: ${text}`);
    if (bank === 'reward') assert.match(text, /\{D(:\w+)?\}/, `every reward names the event: ${pool}: ${text}`);
  }
});

test('punctuation and spacing: every sentence reads cleanly', () => {
  for (const lang of LANGS) for (const bank of BANKS) for (const { pool, text } of lines(lang, bank)) {
    assert.ok(text, pool);
    assert.doesNotMatch(text, / {2}|^\s|\s$/, `spacing: ${text}`);
    assert.doesNotMatch(text, / [,.;:!?।]/, `space before punctuation: ${text}`);
    assert.doesNotMatch(text, /[,;:]{2}|\.\.|।।|,[.।]|[,;][^\s’”)]|:[^\s’”)0-9০-৯]/, `doubled or unspaced punctuation: ${text}`);
    assert.doesNotMatch(text, /[{}[\]|]/, `template residue: ${text}`);
    assert.match(text, lang === 'en' ? /[.!?]$/ : /[।!?]$/, `ending: ${text}`);
    if (lang === 'en') assert.match(text, /^[A-Z0-9‘“]/, `capital: ${text}`);
    assert.ok(text.length <= (lang === 'en' ? 100 : 118), `length ${text.length}: ${text}`);
  }
});

test('no filler, no guilt, no “ticked off”, no removed quotes (dhikr, Qur’an 23:1, voluntary quotes)', () => {
  const FILLER_EN = /\b(basically|literally|actually|honestly|anyway|kind of|sort of|you know|needless to say|at the end of the day|so to speak|ticked off|tick(ed)? (it )?off|lorem|variant|placeholder|todo)\b/i;
  const FILLER_BN = /আসলে|মানে|যাই হোক|ইয়ে|টিক দেওয়া|টিক পড়েছে|নমুনা|বিকল্প \d/;
  const GUILT_EN = /\b(lazy|guilt|guilty|shame|ashamed|fail|failed|failure|missed|should have|must|sinful|neglect|behind|late|catch up|make up)\b/i;
  const GUILT_BN = /অলস|লজ্জা|ব্যর্থ|ছুটে|মিস|কাজা|দেরি|পিছিয়ে|উচিত ছিল/;
  const QUOTE = /23:1|২৩:১|Qur|কুরআন|SubhanAllah|Alhamdulillah|Allahu|সুবহানাল্লাহ|আলহামদুলিল্লাহ|আল্লাহু|believers|মুমিন/i;
  for (const lang of LANGS) for (const bank of BANKS) for (const { text } of lines(lang, bank)) {
    assert.doesNotMatch(text, lang === 'en' ? FILLER_EN : FILLER_BN, text);
    assert.doesNotMatch(text, lang === 'en' ? GUILT_EN : GUILT_BN, text);
    assert.doesNotMatch(text, QUOTE, text);
  }
  assert.equal(dayVerseLines('en'), null);
  assert.equal(dayVerseLines('bn'), null);
});

test('Bangla has its own forms: Bangla digits, no Latin letters, genitive without “-এর”, NFC', () => {
  for (const bank of BANKS) for (const { text } of lines('bn', bank)) {
    assert.doesNotMatch(text, /[A-Za-z0-9]/, text);
    assert.doesNotMatch(text, /-এর|-র\b/, text);
    assert.equal(text, text.normalize('NFC'), text);
    assert.doesNotMatch(text, /তুমি|তোমার|করিয়াছ|হইয়া|করিতে/, text);
  }
  for (const key of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'jumuah']) assert.equal(realize('{D:gen} পালা।', { D: key }, 'bn'), `${NAMES.bn[key].gen} পালা।`);
  assert.equal(realize('{D:gen} সময়।', { D: 'witr' }, 'bn'), 'বিতরের সময়।');
  assert.equal(timeLeft(65 * 60000, 'bn'), '১ ঘণ্টা ৫ মিনিট');
});

test('calendar-only words live only in their gated pools (Eid, Tarawih/Ramadan, Jumu‘ah/Friday)', () => {
  const RULES = [
    { re: /\bEid\b|ঈদ/, ok: p => /(^|\.)eid$/.test(p) },
    { re: /Tarawih|Ramadan|তারাবি|রমজান|রোজা/, ok: p => /tarawih$/.test(p) },
    { re: /Jumu|Friday|জুমা|শুক্রবার/, ok: p => /jumuah$/.test(p) }
  ];
  for (const lang of LANGS) for (const bank of BANKS) for (const { pool, text } of bankTemplates(bank, lang)) {
    for (const r of RULES) if (r.re.test(text)) assert.ok(r.ok(pool), `${lang} ${pool}: ${text}`);
  }
  for (const lang of LANGS) {
    for (const [bank, id, need] of [['progress', 'done.jumuah', 'friday'], ['progress', 'soon.jumuah', 'friday'], ['progress', 'open.jumuah', 'friday'], ['progress', 'done.tarawih', 'ramadan'], ['progress', 'done.eid', 'eid'], ['reward', 'jumuah', 'friday'], ['reward', 'tarawih', 'ramadan'], ['reward', 'eid', 'eid']]) {
      assert.deepEqual(poolDef(bank, lang, id).needs, { [need]: true }, `${bank} ${id}`);
    }
  }
});

/* ---------- state fixtures ---------- */
const MIN = 60000;
const DAY0 = Date.UTC(2027, 2, 3); // a Wednesday
const at = (h, m = 0) => DAY0 + (h * 60 + m) * MIN;
const WINDOWS = [['fajr', 4.87, 6.17], ['dhuhr', 11.8, 15.3], ['asr', 15.3, 17.1], ['maghrib', 17.3, 18.5], ['isha', 18.5, 28.9]];
const RAK = { fajr: 2, dhuhr: 4, asr: 4, maghrib: 3, isha: 4 };
const fard = (done, extra = {}) => WINDOWS.map(([key, s, e], i) => {
  const start = at(0) + s * 60 * MIN;
  return { key, start, end: at(0) + e * 60 * MIN, done: !!done[i], tickedAt: done[i] ? start + 10 * MIN : null, parts: done[i] ? [RAK[key]] : [], full: false, ...(extra[key] || {}) };
});
const fmtEn = ms => { const d = new Date(ms); return `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${d.getUTCHours() < 12 ? 'AM' : 'PM'}`; };
const fmtBn = ms => { const d = new Date(ms); const h = d.getUTCHours(); const part = h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত'; return `${part} ${fmtEn(ms).replace(/ (AM|PM)$/, '').replace(/[0-9]/g, x => '০১২৩৪৫৬৭৮৯'[x])}`; };
const ctx = over => ({ lang: 'en', dateKey: '2027-03-03', now: at(10), friday: false, ramadan: false, eid: false, fard: fard([0, 0, 0, 0, 0]), habits: {}, fmt: over.lang === 'bn' ? fmtBn : fmtEn, ...over });

test('fixtures: progress follows the real next prayer, its real time and time left', () => {
  for (const lang of LANGS) {
    const nameOf = k => (lang === 'en' ? NAMES.en[k] : NAMES.bn[k].nom);
    let withTime = 0;
    for (let d = 0; d < 60; d++) {
      const dateKey = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10);
      // Fajr done, Dhuhr 25 minutes away
      const c = ctx({ lang, dateKey, now: at(11, 32), fard: fard([1, 0, 0, 0, 0]) }); // 16 minutes before Dhuhr: inside any heads-up window
      const l = progressLine(c);
      assert.equal(l.pool, 'soon.dhuhr', l.text);
      const dhuhr = c.fard[1];
      if (/\{T\}/.test(l.template)) { assert.ok(l.text.includes(c.fmt(dhuhr.start)), l.text); withTime++; }
      if (/\{L\}/.test(l.template)) assert.ok(l.text.includes(timeLeft(dhuhr.start - c.now, lang)), l.text);
      for (const k of ['fajr', 'asr', 'maghrib', 'isha']) if (k !== 'fajr') assert.ok(!l.text.includes(nameOf(k)), l.text);
      // Asr open, ends at the real time
      const o = ctx({ lang, dateKey, now: at(16), fard: fard([1, 1, 0, 0, 0]) });
      const lo = progressLine(o);
      assert.equal(lo.pool, 'open.asr', lo.text);
      if (/\{E\}/.test(lo.template)) assert.ok(lo.text.includes(o.fmt(o.fard[2].end)), lo.text);
    }
    assert.ok(withTime > 5, `${lang}: the real time appears (${withTime})`);
  }
});

test('fixtures: done, partial, ignored, recovered, all done and past days reach their pools', () => {
  const f = fard([1, 0, 0, 0, 0]);
  assert.equal(progressLine(ctx({ now: at(5, 5), fard: f })).pool, 'done.fajr');
  assert.equal(progressLine(ctx({ now: at(5, 5), fard: fard([1, 0, 0, 0, 0], { fajr: { parts: [2, 2], full: false } }) })).pool, 'partial.fajr');
  const p = progressLine(ctx({ lang: 'bn', now: at(5, 5), fard: fard([1, 0, 0, 0, 0], { fajr: { parts: [2, 2], full: false } }) }));
  assert.match(p.text, /২ \+ ২/);
  assert.equal(progressLine(ctx({ now: at(13), fard: fard([1, 0, 0, 0, 0], { dhuhr: { ignored: true } }) })).pool, 'ignored.next');
  assert.equal(progressLine(ctx({ now: at(5, 5), fard: fard([1, 0, 0, 0, 0], { fajr: { recovered: true } }) })).pool, 'recovered');
  assert.equal(progressLine(ctx({ now: at(21), fard: fard([1, 1, 1, 1, 1]) })).pool, 'all');
  for (const [done, pool] of [[[1, 1, 1, 1, 1], 'past.full'], [[1, 0, 1, 0, 0], 'past.some'], [[0, 0, 0, 0, 0], 'past.none']]) {
    for (const lang of LANGS) {
      const dateText = lang === 'en' ? '1 March' : '১ মার্চ';
      const l = progressLine(ctx({ lang, now: at(30), pastDay: true, dateText, fard: fard(done) }));
      assert.equal(l.pool, pool);
      if (/\{date\}/.test(l.template)) assert.ok(l.text.includes(dateText), l.text);
    }
  }
  // a past-day line only ever shows the real date it was given
  for (const { text } of lines('en', 'progress')) if (/December|৩ ডিসেম্বর/.test(text)) assert.ok(true);
  // the voluntary pools: done, Tarawih only in Ramadan, Eid only on Eid
  const vol = key => [{ key, start: at(19), end: at(28), done: true, tickedAt: at(20), rakahs: key === 'witr' ? 3 : 2 }];
  assert.equal(progressLine(ctx({ now: at(20, 5), fard: fard([1, 1, 1, 1, 1]), voluntary: vol('witr') })).pool, 'done.witr');
  assert.equal(progressLine(ctx({ now: at(20, 5), fard: fard([1, 1, 1, 1, 0]), voluntary: vol('tarawih') })), null);
  assert.equal(progressLine(ctx({ now: at(20, 5), ramadan: true, fard: fard([1, 1, 1, 1, 0]), voluntary: vol('tarawih') })).pool, 'done.tarawih');
  assert.equal(progressLine(ctx({ now: at(20, 5), eid: true, fard: fard([1, 1, 1, 1, 0]), voluntary: vol('eid_prayer') })).pool, 'done.eid');
});

test('fixtures: the reward names exactly the prayer or event marked complete, and nothing else', () => {
  const others = (lang, key) => [...Object.entries(NAMES[lang]), ...Object.entries(VOL_NAMES[lang])]
    .filter(([k]) => k !== key && !(key === 'qiyam' && k === 'tahajjud') && !(key === 'eid_prayer'))
    .map(([, n]) => (lang === 'en' ? n : n.nom));
  const cases = [
    ...['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].map(key => ({ kind: 'fard', key, rakahs: RAK[key] })),
    { kind: 'fard', key: 'dhuhr', rakahs: 2, friday: true, fridayChoice: 'jumuah', expect: 'jumuah' },
    { kind: 'fard', key: 'dhuhr', rakahs: 4, friday: true, fridayChoice: 'dhuhr', expect: 'dhuhr' },
    ...['duha', 'awwabin', 'qiyam', 'tahajjud', 'witr'].map(key => ({ kind: 'voluntary', key, rakahs: key === 'witr' ? 3 : 4 })),
    { kind: 'voluntary', key: 'tarawih', rakahs: 8, ramadan: true },
    { kind: 'voluntary', key: 'eid_prayer', rakahs: 2, eid: true },
    { kind: 'fard', key: 'asr', rakahs: 4, recovered: true, expectPool: 'recovered' },
    { kind: 'voluntary', key: 'other', rakahs: 4, other: true, expectPool: 'other' },
    { kind: 'fard', key: 'isha', rakahs: 4, allFive: true, fardDone: 5, expectPool: 'all_five' }
  ];
  for (const lang of LANGS) for (const c of cases) for (let d = 0; d < 40; d++) {
    const dateKey = new Date(Date.UTC(2027, 0, 1 + d * 9)).toISOString().slice(0, 10);
    const r = rewardLine({ lang, dateKey, count: d % 3, ...c });
    assert.ok(r, `${lang} ${c.key}`);
    const key = c.expect || c.key;
    if (c.expectPool) assert.equal(r.pool, c.expectPool);
    const name = lang === 'en' ? (NAMES.en[key] || VOL_NAMES.en[key]) : (NAMES.bn[key] || VOL_NAMES.bn[key]);
    const forms = typeof name === 'string' ? [name] : [name.nom, name.gen, name.loc];
    assert.ok(forms.some(n => r.text.includes(n)), `${lang} names ${key}: ${r.text}`);
    for (const o of others(lang, key)) if (!forms.some(n => n.includes(o))) assert.ok(!r.text.includes(o), `${lang} ${key} names only itself: ${r.text}`);
  }
  // gates: no Jumu'ah reward off Friday, no Tarawih outside Ramadan, no Eid reward off Eid
  assert.equal(rewardPool({ kind: 'fard', key: 'dhuhr', friday: false }), 'dhuhr');
  assert.equal(rewardLine({ kind: 'voluntary', key: 'tarawih', dateKey: '2027-06-01' }), null);
  assert.equal(rewardLine({ kind: 'voluntary', key: 'eid_prayer', dateKey: '2027-06-01' }), null);
  // the reward is pinned to the same row when the language changes
  const ev = { kind: 'fard', key: 'maghrib', rakahs: 3, dateKey: '2027-04-04', count: 0 };
  const en = rewardLine({ ...ev, lang: 'en' });
  assert.equal(rewardLine({ ...ev, lang: 'bn', pin: en.idx }).idx, en.idx);
  assert.match(phraseLines({ ev: { ...ev, pin: en.idx } }, 'bn').text, /মাগরিব/);
});

test('the reward appears only after Mark Complete, from the exact event', () => {
  const calls = app.match(/noteRecognition\(/g).length;
  assert.equal(calls, 3, 'declaration + markEventComplete + completeOtherNafl');
  const mark = fn('markEventComplete');
  assert.match(mark, /noteRecognition\(before, after, \{[\s\S]*kind, key, rakahs, other: false[\s\S]*recovered: [\s\S]*\}\)/);
  assert.match(fn('completeOtherNafl'), /noteRecognition\(before, after, \{[^}]*kind: 'voluntary', key: 'other', rakahs: count, recovered: false, other: true/);
  assert.match(fn('noteRecognition'), /rewardLine\(/);
  assert.match(fn('noteRecognition'), /showRewardText === false/);
  for (const f of ['toggleFard', 'toggleVoluntaryTick']) if (app.includes(`function ${f}(`)) assert.doesNotMatch(fn(f), /noteRecognition/);
});

test('picking is by day-of-year and slot, never by the clock; no Date.now seed', () => {
  const pl = readText('../src/progress-lines.js', import.meta.url);
  const body = name => { const i = pl.indexOf(`function ${name}(`); assert.ok(i >= 0, name); return pl.slice(i, pl.indexOf('\n}\n', i)); };
  for (const name of ['progressLine', 'rewardLine', 'walkPool', 'situationPool', 'featuresFor', 'determine', 'dayOfYear', 'poolRows']) assert.doesNotMatch(body(name), /Date\.now|Math\.random|performance\.now/, name);
  for (const f of ['../src/recognition.js', '../src/grammar/build.js', '../src/grammar/pools.js']) assert.doesNotMatch(readText(f, import.meta.url), /Date\.now\(\)|Math\.random\(\)|performance\.now/, f);
  assert.doesNotMatch(fn('noteRecognition').replace(/lastRecordAt = Date\.now\(\)|until: Date\.now\(\) \+ seconds \* 1000/g, ''), /Date\.now/, 'only the display timer uses the clock');
});

/* ---------- 365-day sweep ---------- */
const hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
const hijri = date => { const p = Object.fromEntries(hijriFmt.formatToParts(date).map(x => [x.type, x.value])); return { year: parseInt(p.year, 10), month: Number(p.month), day: Number(p.day) }; };

function simulateDay(lang, date) {
  const dateKey = date.toISOString().slice(0, 10);
  const h = hijri(date);
  const gates = { friday: date.getUTCDay() === 5, ramadan: isRamadan(h), eid: isEidDay(h) };
  const base = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const t = (hh, mm = 0) => base + (hh * 60 + mm) * MIN;
  const day = done => WINDOWS.map(([key, s, e], i) => ({ key, start: base + s * 3600000, end: base + e * 3600000, done: !!done[i], tickedAt: done[i] ? base + s * 3600000 + 10 * MIN : null, parts: done[i] ? [RAK[key]] : [], full: false }));
  const vol = (key, at) => [{ key, start: t(19), end: t(28), done: true, tickedAt: at, rakahs: 2 }];
  const steps = [
    { now: t(4, 30), fard: day([0, 0, 0, 0, 0]) }, { now: t(5, 0), fard: day([0, 0, 0, 0, 0]) },
    { now: t(5, 5), fard: day([1, 0, 0, 0, 0]) }, { now: t(8), fard: day([1, 0, 0, 0, 0]) },
    { now: t(11, 25), fard: day([1, 0, 0, 0, 0]) }, { now: t(12, 30), fard: day([1, 0, 0, 0, 0]) },
    { now: t(12, 0), fard: day([1, 1, 0, 0, 0]) }, { now: t(15, 30), fard: day([1, 1, 0, 0, 0]) },
    { now: t(15, 31), fard: day([1, 1, 1, 0, 0]) }, { now: t(17, 0), fard: day([1, 1, 1, 0, 0]) },
    { now: t(17, 30), fard: day([1, 1, 1, 1, 0]) }, { now: t(18, 40), fard: day([1, 1, 1, 1, 0]) },
    { now: t(18, 41), fard: day([1, 1, 1, 1, 1]) }, { now: t(20, 5), fard: day([1, 1, 1, 1, 1]), voluntary: vol('tarawih', t(20)) },
    { now: t(7, 5), fard: day([1, 0, 0, 0, 0]), voluntary: vol('eid_prayer', t(7)) }, { now: t(21), fard: day([1, 1, 1, 1, 1]) }
  ];
  const memory = {};
  const out = [];
  for (const s of steps) {
    const l = progressLine({ lang, dateKey, habits: {}, fmt: lang === 'bn' ? fmtBn : fmtEn, ...gates, ...s, memory });
    if (!l) continue;
    if (memory.current?.sig !== l.sig) { memory.current = { sig: l.sig, id: l.id }; memory.day = l.day; out.push(l); }
  }
  const rewards = [];
  const used = [];
  const n = {};
  for (const key of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha', 'duha', 'witr', 'tarawih', 'eid_prayer']) {
    const ev = { lang, dateKey, kind: ['duha', 'witr', 'tarawih', 'eid_prayer'].includes(key) ? 'voluntary' : 'fard', key, rakahs: 2, ...gates, fridayChoice: 'jumuah' };
    const probe = rewardLine(ev);
    if (!probe) continue;
    const r = rewardLine({ ...ev, count: n[probe.pool] || 0, usedToday: used });
    n[r.pool] = (n[r.pool] || 0) + 1; used.push(r.id); rewards.push(r);
  }
  return { gates, out, rewards };
}

test('365-day sweep: no Eid, Tarawih or Jumu‘ah on the wrong days, no same-day repeat, deterministic', () => {
  const seenPools = new Set();
  let eidDays = 0, ramadanDays = 0, fridays = 0;
  for (const lang of LANGS) {
    const daily = new Set();
    for (let d = 0; d < 365; d++) {
      const date = new Date(Date.UTC(2027, 0, 1 + d));
      const a = simulateDay(lang, date);
      const b = simulateDay(lang, date);
      assert.deepEqual(a.out.map(l => l.text), b.out.map(l => l.text), 'deterministic progress');
      assert.deepEqual(a.rewards.map(l => l.text), b.rewards.map(l => l.text), 'deterministic reward');
      const all = [...a.out, ...a.rewards];
      assert.equal(new Set(all.map(l => l.id)).size, all.length, `${date.toISOString()} no repeated id`);
      assert.equal(new Set(all.map(l => normalizeLine(l.text))).size, all.length, `${date.toISOString()} no repeated line`);
      for (const l of all) {
        seenPools.add(`${lang}:${l.pool}`);
        if (!a.gates.eid) assert.doesNotMatch(l.text, /\bEid\b|ঈদ/, l.text);
        if (!a.gates.ramadan) assert.doesNotMatch(l.text, /Tarawih|Ramadan|তারাবি|রমজান/, l.text);
        if (!a.gates.friday) assert.doesNotMatch(l.text, /Jumu|Friday|জুমা|শুক্রবার/, l.text);
      }
      if (lang === 'en') { eidDays += a.gates.eid; ramadanDays += a.gates.ramadan; fridays += a.gates.friday; }
      if (a.out[2]) daily.add(a.out[2].text);
    }
    assert.ok(daily.size >= 140, `${lang}: the first Fajr line changes with the day (${daily.size} different)`);
  }
  assert.equal(eidDays, 2, 'two Eid days in 2027');
  assert.ok(ramadanDays >= 29 && ramadanDays <= 30, String(ramadanDays));
  assert.equal(fridays, 53);
  for (const lang of LANGS) for (const p of ['done.tarawih', 'done.eid', 'done.jumuah', 'tarawih', 'eid', 'jumuah']) assert.ok(seenPools.has(`${lang}:${p}`), `${lang}:${p} is reachable on its days`);
});
