/* v4.0.0 reward text: one sentence from the reward bank of the grammar dictionary (src/grammar), written
   for exactly the event that was marked complete (its prayer, rak‘ahs, recovered or Other voluntary) in
   English or Bangla. It appears only after Mark Complete. The old fixed dhikr, Qur’an 23:1 card and
   voluntary quote list stay removed; the Settings toggle and the timers for how long the line stays are kept. */

import { rewardLine, rewardPool, forEachRewardTemplate } from './progress-lines.js';

export const PHRASE_RANK = Object.freeze(['fard', 'sunnah', 'nafl', 'voluntary']);

/** Kept only so older tests can import the name. The old fixed phrases are unused. */
export const PHRASES = Object.freeze({});
export const DAY_VERSE = null;
export const REWARD_COUNT = 3700;

export { rewardLine, rewardPool };

/** The pool a completed event speaks from (the old name). */
export function rewardCategory(ev = {}) {
  return rewardPool(ev);
}

/**
 * Compatibility wrapper (v3.0.10 name): needs the event, not just a layer.
 * ev: { lang, dateKey, kind, key, rakahs, recovered, other, allFive, friday, ramadan, eid, fardDone, count }
 */
export function pickRewardLine(ev = {}) {
  return rewardLine(ev);
}

/**
 * Shape used by the reward panel. `entry` is the remembered event ({ ev }) so the line is written again in the
 * language now shown, or an already written { text }.
 */
export function phraseLines(entry, lang = 'en') {
  if (!entry || typeof entry !== 'object') return null;
  if (entry.ev) {
    const line = rewardLine({ ...entry.ev, lang });
    if (!line) return null;
    return { ar: '', tr: '', meaning: line.text, text: line.text, id: line.id, cat: line.cat };
  }
  if (entry.text) return { ar: '', tr: '', meaning: entry.text, text: entry.text, id: entry.id || '', cat: entry.cat || '' };
  return null;
}

export function dayVerseLines() {
  return null; // the 23:1 card stays removed
}

export function highestKind(kinds = []) {
  const set = new Set(Array.isArray(kinds) ? kinds : [kinds]);
  return PHRASE_RANK.find(key => set.has(key)) || null;
}

export const REWARD_SECONDS_DEFAULT = 8;
export const VERSE_SECONDS_DEFAULT = 12;
export const REWARD_SECONDS_MIN = 1;
export const REWARD_SECONDS_MAX = 120;

export function rewardSeconds(pace = {}) {
  const value = pace && typeof pace === 'object' ? pace.voluntary : pace;
  const n = Math.floor(Number(value));
  return n >= REWARD_SECONDS_MIN && n <= REWARD_SECONDS_MAX ? n : REWARD_SECONDS_DEFAULT;
}

export function verseSeconds(pace = {}) {
  const value = pace && typeof pace === 'object' ? pace.verse : pace;
  const n = Math.floor(Number(value));
  return n >= REWARD_SECONDS_MIN && n <= REWARD_SECONDS_MAX ? n : VERSE_SECONDS_DEFAULT;
}

/** Calls fn({pool, needs, template, text}) for every reward template of a language (read with example values). */
export function forEachRewardLine(lang, fn) {
  return forEachRewardTemplate(lang === 'bn' ? 'bn' : 'en', fn);
}
