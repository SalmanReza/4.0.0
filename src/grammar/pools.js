/* v4.0.0: the pools of the progress and reward banks. The same pools, sizes and gates exist in English and
   Bangla; each language fills them from its own word bank (lex-en.js, lex-bn.js), so the sentences are
   written natively, not translated. `needs` gates a pool: friday (Jumu‘ah), ramadan (Tarawih), eid. */

const FARD = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Progress bank: 3,700 templates per language. */
export function progressPools(L) {
  const P = L.progress;
  const pools = [];
  for (const k of FARD) pools.push({ id: `done.${k}`, size: 150, parts: [P.doneLead, P.doneTail[k]] });
  pools.push({ id: 'done.duha', size: 88, parts: [P.volLead, P.volTail.duha] });
  pools.push({ id: 'done.awwabin', size: 88, parts: [P.volLead, P.volTail.awwabin] });
  pools.push({ id: 'done.night', size: 87, parts: [P.volLead, P.volTail.night] });
  pools.push({ id: 'done.witr', size: 87, parts: [P.volLead, P.volTail.witr] });
  for (const k of FARD) pools.push({ id: `soon.${k}`, size: 110, parts: [P.soonLead, P.soonTail[k]] });
  for (const k of FARD) pools.push({ id: `open.${k}`, size: 110, parts: [P.openLead, P.openTail[k], P.openMore], optional: [false, false, true] });
  for (const k of FARD) pools.push({ id: `partial.${k}`, size: 60, parts: [P.partialLead, P.doneTail[k]] });
  pools.push({ id: 'ignored.next', size: 150, parts: [P.ignoredLead, P.ignoredMid, P.ignoredNext], optional: [false, true, false] });
  pools.push({ id: 'ignored.rest', size: 100, parts: [P.ignoredLead, P.ignoredMid, P.ignoredRest], optional: [false, true, false] });
  pools.push({ id: 'recovered', size: 250, parts: [P.recoveredLead, P.recoveredTail, P.recoveredMore], optional: [false, false, true] });
  pools.push({ id: 'all', size: 365, parts: [P.allLead, P.allTail, P.allMore], optional: [false, false, true] });
  pools.push({ id: 'past.full', size: 100, parts: [P.pastFullLead, P.pastFullTail] });
  pools.push({ id: 'past.some', size: 115, parts: [P.pastSomeLead, P.pastTail] });
  pools.push({ id: 'past.none', size: 50, parts: [P.pastNoneLead, P.pastTail] });
  pools.push({ id: 'done.jumuah', size: 20, needs: { friday: true }, parts: [P.doneLead, P.doneTail.jumuah] });
  pools.push({ id: 'soon.jumuah', size: 10, needs: { friday: true }, parts: [P.soonLead, P.soonTail.jumuah] });
  pools.push({ id: 'open.jumuah', size: 10, needs: { friday: true }, parts: [P.openLead, P.openTail.jumuah] });
  pools.push({ id: 'done.tarawih', size: 15, needs: { ramadan: true }, parts: [P.volLead, P.volTail.tarawih] });
  pools.push({ id: 'done.eid', size: 15, needs: { eid: true }, parts: [P.volLead, P.volTail.eid] });
  return pools;
}

/** Reward bank: 3,700 templates per language. Every template names the completed prayer through {D}. */
export function rewardPools(L) {
  const R = L.reward;
  const pools = [];
  const fard = { fajr: 365, dhuhr: 313, asr: 365, maghrib: 365, isha: 365 };
  for (const [k, size] of Object.entries(fard)) pools.push({ id: k, size, require: ['D'], parts: [R.fardLead, R.fardTail[k]] });
  pools.push({ id: 'jumuah', size: 52, needs: { friday: true }, require: ['D'], parts: [R.fardLead, R.fardTail.jumuah] });
  const vol = { duha: 365, awwabin: 365, qiyam: 183, tahajjud: 182, witr: 365 };
  for (const [k, size] of Object.entries(vol)) pools.push({ id: k, size, require: ['D'], parts: [R.volLead, R.volTail[k]] });
  pools.push({ id: 'all_five', size: 185, require: ['D'], parts: [R.allLead, R.allTail] });
  pools.push({ id: 'recovered', size: 120, require: ['D'], parts: [R.recoveredLead, R.recoveredTail] });
  pools.push({ id: 'other', size: 72, require: ['D'], parts: [R.otherLead, R.otherTail] });
  pools.push({ id: 'tarawih', size: 30, needs: { ramadan: true }, require: ['D'], parts: [R.volLead, R.volTail.tarawih] });
  pools.push({ id: 'eid', size: 8, needs: { eid: true }, require: ['D'], parts: [R.volLead, R.volTail.eid] });
  return pools;
}

export const BANK_SIZE = 3700;
