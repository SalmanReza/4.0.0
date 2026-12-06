// v4.0.0 browser checks (EN and BN): dictionary progress/reward lines from live state, lazy gazetteer boot, version.
//   npx vite --port 1440 --strictPort &   then   PRAYER_E2E_URL=http://127.0.0.1:1440/ node scripts/e2e-v400.mjs
//   Boot order and bundle checks also run against a built dist when DIST_URL (vite preview / static server) is set.
import { launch, open as openRaw, sleep, URL0 } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { measureAstro } from './astro-contrast.mjs';

process.env.TZ = 'Asia/Dhaka';
const open = (b, o = {}) => openRaw(b, { ...o, data: { theme: 'Pearl Mint', ...(o.data || {}) } });
const SHOTS = process.env.SHOTS_DIR || '/workspace/prayer/shots400/';
fs.mkdirSync(SHOTS, { recursive: true });
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const run = id => !ONLY.length || ONLY.includes(id);
const b = await launch();
let pass = 0, fail = 0;
const ok = (id, name, cond, info = '') => {
  (cond ? pass++ : fail++);
  console.log(`${cond ? 'PASS' : 'FAIL'} [${id}] ${name}${info ? '  — ' + String(info).replace(/\s+/g, ' ').slice(0, 500) : ''}`);
};
const noErrors = (p, id, tag) => ok(id, `${tag}: no page errors`, p.errs.length === 0, p.errs.slice(0, 3).join(' | '));
const LANGS = ['en', 'bn'];
const DAY = '2026-11-23'; // a Monday, not Ramadan, not Eid
const NAME = { en: { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' }, bn: { fajr: 'ফজর', dhuhr: 'যোহর', asr: 'আসর', maghrib: 'মাগরিব', isha: 'ইশা' } };
const status = p => p.evaluate(() => (document.getElementById('progressStatus')?.textContent || '').trim());
const reward = p => p.evaluate(() => { const box = document.getElementById('voluntaryReward'); return { hidden: !box || box.hidden, text: (box?.innerText || '').trim() }; });
const scriptOk = (lang, t) => (lang === 'bn' ? /[\u0980-\u09FF]/.test(t) && !/[A-Za-z0-9]/.test(t) : /[A-Za-z]/.test(t));
const CAL = /\bEid\b|ঈদ|Tarawih|Ramadan|তারাবি|রমজান|Jumu|Friday|জুমা|শুক্রবার/;

/* A. version label */
if (run('A')) for (const lang of LANGS) {
  const p = await open(b, { lang, at: `${DAY}T10:00:00+06:00` });
  const label = await p.evaluate(() => document.getElementById('appVersionLabel')?.textContent.trim());
  ok('A', `${lang} version label`, label === (lang === 'bn' ? 'v৪.০.০' : 'v4.0.0'), label);
  noErrors(p, 'A', lang);
  await p.close();
}

/* B. progress text follows live state: done, next prayer, open window; Bangla is fully Bangla */
if (run('B')) for (const lang of LANGS) {
  const cases = [
    { at: '05:20', hist: { fajr: true }, must: 'fajr', what: 'right after Fajr is marked' },
    { at: '12:30', hist: { fajr: true }, must: 'dhuhr', what: 'Dhuhr window open' },
    { at: '21:30', hist: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true }, must: null, what: 'all five done' }
  ];
  for (const c of cases) {
    const p = await open(b, { lang, w: 1280, h: 800, at: `${DAY}T${c.at}:00+06:00`, data: { history: { [DAY]: { fard: c.hist } } } });
    const t = await status(p);
    const named = c.must ? t.includes(NAME[lang][c.must]) : true;
    ok('B', `${lang} ${c.what}: a dictionary line in the right script${c.must ? ` naming ${c.must}` : ''}`, t.length > 8 && scriptOk(lang, t) && named && !CAL.test(t) && /[.।!?]$/.test(t) && !/ {2}|[{}[\]|]/.test(t), t);
    // the same state gives the same line after a reload (locked per situation)
    await p.reload({ waitUntil: 'networkidle0' }); await sleep(900);
    const t2 = await status(p);
    ok('B', `${lang} ${c.what}: same line after reload`, t2 === t, `${t} || ${t2}`);
    noErrors(p, 'B', `${lang} ${c.at}`);
    await p.close();
  }
  // past day: shows the real date only there
  const p = await open(b, { lang, w: 1280, h: 800, at: `${DAY}T10:00:00+06:00` });
  ok('B', `${lang} today's line carries no date tag`, !/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b|নভেম্বর|ডিসেম্বর/.test(await status(p)), await status(p));
  await p.close();
}

/* C. reward only after Mark Complete, naming exactly the marked prayer; same row after a language switch */
if (run('C')) for (const lang of LANGS) {
  const p = await open(b, { lang, w: 1280, h: 900, at: `${DAY}T14:00:00+06:00`, data: { showRewardText: true, history: { [DAY]: { fard: { fajr: true } } } } });
  const before = await reward(p);
  ok('C', `${lang} no reward before Mark Complete`, before.hidden || !before.text, JSON.stringify(before));
  const clicked = await p.evaluate(() => {
    const btns = [...document.querySelectorAll('#liveEvents .mark-event-complete, .mark-event-complete')].filter(x => !x.disabled);
    const btn = btns.find(x => /dhuhr/i.test(x.closest('[data-event-key]')?.dataset.eventKey || x.dataset.key || x.dataset.eventKey || '')) || btns[0];
    if (!btn) return null;
    const key = btn.closest('[data-event-key]')?.dataset.eventKey || btn.dataset.key || btn.dataset.eventKey || '';
    btn.click();
    return key || 'unknown';
  });
  await sleep(700);
  const after = await reward(p);
  ok('C', `${lang} Mark Complete (${clicked}) shows one reward line naming Dhuhr`, !!clicked && !after.hidden && after.text.includes(NAME[lang].dhuhr) && scriptOk(lang, after.text) && !CAL.test(after.text), JSON.stringify(after));
  const others = Object.entries(NAME[lang]).filter(([k]) => k !== 'dhuhr').map(([, n]) => n);
  ok('C', `${lang} the reward names no other prayer`, !others.some(n => after.text.includes(n)), after.text);
  ok('C', `${lang} no dhikr / 23:1 / voluntary quote`, !/23:1|২৩:১|Qur|কুরআন|SubhanAllah|সুবহানাল্লাহ/.test(after.text), after.text);
  await p.screenshot({ path: path.join(SHOTS, `C-reward-${lang}.png`) });
  // switch language: the same row, now in the other language, still naming Dhuhr
  const other = lang === 'en' ? 'bn' : 'en';
  await p.evaluate(l => { const s = document.getElementById('language') || document.getElementById('languageSelect'); if (s) { s.value = l; s.dispatchEvent(new Event('change', { bubbles: true })); } }, other);
  await sleep(600);
  const switched = await reward(p);
  if (!switched.hidden && switched.text) ok('C', `${lang}→${other} the reward follows the language and still names Dhuhr`, switched.text.includes(NAME[other].dhuhr) && scriptOk(other, switched.text), switched.text);
  noErrors(p, 'C', lang);
  await p.close();
  // with the Settings toggle off, nothing appears
  const q = await open(b, { lang, w: 1280, h: 900, at: `${DAY}T14:00:00+06:00`, data: { showRewardText: false } });
  ok('C', `${lang} Settings still has the reward toggle and the Blessed Reminder`, await q.evaluate(() => !!document.getElementById('showRewardText') && /Blessed|বরকত|ব্লেসড/i.test(document.body.innerHTML)));
  await q.evaluate(() => { const btn = [...document.querySelectorAll('.mark-event-complete')].find(x => !x.disabled); if (btn) btn.click(); });
  await sleep(700);
  const off = await reward(q);
  ok('C', `${lang} reward toggle off: no reward after Mark Complete`, off.hidden || !off.text, JSON.stringify(off));
  await q.close();
}

/* D. boot: the clock is filled before the place list (gazetteer chunk) is requested; town line still appears */
if (run('D')) for (const lang of LANGS) {
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 800 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  let townsAt = null; let clockAtTowns = null;
  p.on('request', async r => { if (/towns[.-]tsv|cities1000-part\d\/towns/.test(r.url()) && townsAt === null) { townsAt = Date.now(); clockAtTowns = await p.evaluate(() => document.getElementById('liveClock')?.textContent || '').catch(() => '?'); } });
  await p.evaluateOnNewDocument(l => localStorage.setItem('prayer-times-data', JSON.stringify({ lat: 23.8583, lon: 90.2667, place: '23.85830, 90.26670', language: l })), lang);
  const t0 = Date.now();
  await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForFunction(() => { const c = document.getElementById('liveClock')?.textContent || ''; return c && c !== '00:00:00'; }, { timeout: 30000 });
  const filled = Date.now() - t0;
  await p.waitForFunction(() => !!document.querySelector('.cp-town'), { timeout: 30000 }).catch(() => {});
  const town = await p.evaluate(() => document.querySelector('.cp-town')?.textContent || '');
  ok('D', `${lang} the clock leaves 00:00:00 before the gazetteer chunk is requested`, townsAt !== null && townsAt - t0 >= filled - 5 && clockAtTowns !== '00:00:00' && clockAtTowns !== '', `filled ${filled} ms, towns requested ${townsAt === null ? 'never' : townsAt - t0} ms, clock then "${clockAtTowns}"`);
  ok('D', `${lang} the town line still appears from the lazy list (Savar)`, /Savar/.test(town), town);
  ok('D', `${lang} boot has no page errors`, errs.length === 0, errs.join(' | '));
  await p.close();
}

/* E. City/Country search awaits the same lazy list */
if (run('E')) for (const lang of LANGS) {
  const p = await open(b, { lang, w: 1280, h: 900, at: `${DAY}T10:00:00+06:00` });
  await p.evaluate(() => document.getElementById('settingsToggle')?.click());
  await sleep(400);
  await p.evaluate(() => { const c = document.getElementById('cityName'); const k = document.getElementById('countryName'); if (k) k.value = 'Bangladesh'; if (c) { c.value = 'Savar'; c.dispatchEvent(new Event('change', { bubbles: true })); } });
  await sleep(1500);
  const r = await p.evaluate(() => ({ lat: document.getElementById('latitude')?.value, lon: document.getElementById('longitude')?.value, hits: document.querySelectorAll('[data-place-hit]').length, note: document.getElementById('placeSearchNote')?.textContent || '' }));
  ok('E', `${lang} City/Country search finds Savar from the lazy list`, (Number(r.lat) > 23.8 && Number(r.lat) < 23.9) || r.hits > 0, JSON.stringify(r));
  noErrors(p, 'E', lang);
  await p.close();
}

/* F. built bundle: main index JS about 0.65 MB, holds no TSV; the two place-list parts are their own chunks */
if (run('F')) {
  const dir = new URL('../dist/assets/', import.meta.url);
  if (fs.existsSync(dir)) {
    const files = fs.readdirSync(dir);
    const main = files.filter(f => /^index-.*\.js$/.test(f));
    const size = main.length ? fs.statSync(new URL(main[0], dir)).size : 0;
    const body = main.length ? fs.readFileSync(new URL(main[0], dir), 'utf8') : '';
    ok('F', `main index JS is about 0.65 MB (${(size / 1e6).toFixed(3)} MB) and under 0.75 MB`, main.length === 1 && size < 750000, main.join());
    ok('F', 'main index JS contains no place-list TSV', !/Savar\t|\tSavar|\\tSavar|Savar\\t/.test(body) && body.length > 0);
    ok('F', 'two separate place-list chunks exist, each under 25 MB', files.filter(f => /^towns\.tsv-.*\.js$/.test(f)).length === 2 && files.filter(f => /^towns\.tsv-/.test(f)).every(f => fs.statSync(new URL(f, dir)).size < 25e6));
  } else ok('F', 'dist built (run npm run web:build first)', false);
}

/* G. item 4: astrolabe readable in every light theme (measured), dark themes untouched, clock dial and settings button checked */
if (run('G')) {
  const LIGHT = ['Porcelain', 'Ivory', 'Mist Blue', 'Sage', 'Rose', 'Sandstone', 'Pearl Mint', 'Linen', 'Dawn Peach', 'Sky Lilac'];
  const DARK = ['Obsidian', 'Midnight', 'Forest', 'Burgundy', 'Graphite', 'Desert Night', 'Indigo Dusk', 'Emerald Night', 'Charcoal Copper', 'Deep Plum'];
  const lum = h => { const m = h.match(/\d+(\.\d+)?/g).map(Number); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const lang of LANGS) for (const theme of LIGHT) {
    const p = await open(b, { lang, w: 1440, h: 900, at: `${DAY}T14:00:00+06:00`, data: { theme } });
    const m = await p.evaluate(measureAstro);
    const bad = m.rows.filter(r => r.missing || r.ratio < r.need);
    ok('G', `${lang} ${theme}: every astrolabe mark ≥3:1 and word ≥4.5:1 (min ${Math.min(...m.rows.map(r => r.ratio ?? 0))}:1)`, m.light && bad.length === 0, bad.map(r => `${r.label} ${r.ratio}`).join('; '));
    const other = await p.evaluate(() => {
      const st = e => e && getComputedStyle(e);
      const num = st(document.querySelector('#clockDial .ck-num'));
      const tick = document.querySelector('#clockDial .ck-tick') || document.querySelector('#clockDial [class*="tick"]');
      const gear = st(document.getElementById('settingsToggle'));
      const body = getComputedStyle(document.body);
      return { num: num?.fill, tick: tick ? getComputedStyle(tick).stroke : null, dial: body.getPropertyValue('--ck-dial').trim(), gear: gear?.color };
    });
    const hexRgb = h => `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`;
    const dial = hexRgb(other.dial || '#f3e6c8');
    ok('G', `${lang} ${theme}: clock numerals and settings icon readable (numerals ${cr(other.num, dial).toFixed(1)}:1, icon ${cr(other.gear, 'rgb(255, 250, 240)').toFixed(1)}:1)`, cr(other.num, dial) >= 4.5 && cr(other.gear, 'rgb(255, 250, 240)') >= 3, JSON.stringify(other));
    noErrors(p, 'G', `${lang} ${theme}`);
    await p.close();
  }
  for (const theme of DARK) {
    const p = await open(b, { lang: 'en', w: 1440, h: 900, at: `${DAY}T14:00:00+06:00`, data: { theme } });
    const r = await p.evaluate(() => ({ word: getComputedStyle(document.querySelector('#skySvg #skyPlate .av-word')).fill, alt: getComputedStyle(document.querySelector('#skySvg #skyPlate path[stroke="#cfd7de"]')).stroke, limb: getComputedStyle(document.querySelector('#skySvg .av-d-limb')).stroke, dnum: getComputedStyle(document.querySelector('#skySvg .av-dnum')).fill }));
    ok('G', `dark ${theme}: astrolabe keeps its v3.0.10 colours`, r.word === 'rgb(227, 192, 113)' && r.alt === 'rgb(207, 215, 222)' && r.limb === 'rgb(27, 34, 41)' && r.dnum === 'rgb(27, 34, 41)', JSON.stringify(r));
    await p.close();
  }
  const css = fs.readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('/* v4.0.0 item 4'));
  const rules = block.split('\n').filter(l => /\{/.test(l) && !l.trim().startsWith('/*'));
  ok('G', `every item-4 CSS rule is scoped to light themes (${rules.length} rules)`, rules.length > 10 && rules.every(l => l.trim().startsWith('body[data-mode="light"]')), rules.filter(l => !l.trim().startsWith('body[data-mode="light"]')).join(' '));
}

console.log(`\n${pass} passed, ${fail} failed`);
await b.close();
process.exit(fail ? 1 : 0);
