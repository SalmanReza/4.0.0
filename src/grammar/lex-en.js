/* v4.0.0 English word bank for the progress and reward text. "[a|b]" are alternatives; {D} the prayer just
   completed, {P} the next or open prayer, {T} its start time, {L} the time left, {E} the end of the open
   window, {R} the rak‘ahs ("4 rak‘ahs"), {sum} the recorded parts ("2 + 4"), {k} how many of the five Fard
   are done, {date} the real date of a past day. No clock time, date, weekday or count is written here. */

const doneLead = [
  '{D} is [done|complete|recorded|in].',
  '{D} [done|complete|recorded], {R}.',
  'That’s {D} [done|complete|recorded].',
  'You’ve [prayed|completed|finished] {D}.',
  '{D}, {R}, [done|complete|recorded].',
  '[Recorded|Marked complete|Saved]: {D}.',
  '[Recorded|Marked complete|Saved]: {D}, {R}.',
  'Today’s {D} is [done|complete|recorded|in].',
  '{D} now [shows|stands] as [done|complete].',
  'Fard count [today|so far]: {k} of five, [including|with] {D}.',
  '{D} brings the Fard count to {k} of five.',
  '{D}: {sum} rak‘ahs [recorded|saved|in].',
  '{D} is recorded with {sum} rak‘ahs.',
  '{D} [is in|is recorded], {k} of five [so far|for the day].'
];

const doneTail = {
  fajr: [
    'The day [starts|begins] on a [calm|steady|quiet] note.',
    '[Early|Morning] light, [well used|well spent].',
    'Finished before the [street|house|city] [woke up|got busy].',
    'A [calm|quiet|gentle] start to the morning.',
    'The earliest one is [settled|taken care of].',
    'Morning [handled|covered|settled].',
    '[Quiet|Still] hours, [put to good use|well used].',
    'A [good|steady|strong] way to open the day.',
    'The [morning|day] can [begin|start] properly.'
  ],
  dhuhr: [
    'Midday [handled|covered|settled].',
    '[Good|Smart|Nice] use of a [break|pause|breather].',
    'Lunch [can follow|feels better now].',
    'A [calm|quiet|steady] pause in the middle of the day.',
    '[Steady|Calm|Even] through the busy hours.',
    'The [middle|heart] of the day is [covered|handled].',
    'Work can [wait|resume] [a little|after this].',
    'A [short|brief] step away from the [desk|screen].'
  ],
  asr: [
    'Afternoon [slump|dip] [beaten|handled|set aside].',
    'A [good|smart|timely] [reset|pause] in the afternoon.',
    'The busy stretch [is over|eases off].',
    '[Evening|Sunset] feels [closer|nearer].',
    'You stepped away, [good call|nicely handled].',
    'A [steady|calm] hand on a long afternoon.',
    'The last of the daylight [goes|passes] [calmly|evenly].'
  ],
  maghrib: [
    '[Dinner|The meal|Supper] can [start|begin].',
    'A [peaceful|quiet|calm|gentle] pause at sunset.',
    'The evening [opens|begins] [calmly|gently|quietly].',
    '[Sunset|Dusk] [handled|covered|kept].',
    '[Good|Nice|Perfect] timing at dusk.',
    '[Enjoy|Savour] the [meal|evening] ahead.',
    'The light fades on a [settled|calm] note.'
  ],
  isha: [
    'The evening [closes|ends|winds down] [gently|calmly|quietly].',
    'A [calm|quiet|gentle|peaceful] finish to the day.',
    'Quiet hours [ahead|to follow].',
    '[Night|The night] [handled|covered|settled].',
    'You [made|found|kept] the time [tonight|this evening].',
    'The house can [settle|quiet down] [now|after this].',
    'The [last|final] stretch of the day is [settled|covered].'
  ],
  jumuah: [
    'Jumu‘ah mubarak.',
    '[Good|Lovely|Warm] gathering.',
    'Friday [feels|looks] right.',
    'Glad you [went|made it].',
    'The Friday [highlight|gathering] is [settled|kept].'
  ]
};

const volLead = [
  '{D} [done|complete|recorded], {R}.',
  '{D} is [done|complete|recorded|in].',
  '{D}: {R} [recorded|saved].',
  'You’ve [prayed|completed|finished] {D}.',
  '[Recorded|Saved|Marked complete]: {D}, {R}.',
  '{D} [recorded|saved] with {R}.',
  'That’s {D} [done|complete|recorded].',
  'Today’s {D} is [done|recorded|in].',
  'You [added|prayed] {R} of {D}.'
];

const volTail = {
  duha: [
    'A bright pause in the [morning|forenoon].',
    'The morning feels [a little|a bit] lighter.',
    'A [calm|quiet] mid-morning moment.',
    '[Nice|Good] use of a quiet morning.',
    'The forenoon [hour|stretch], put to [good|fine] use.',
    'An unhurried [moment|step] before midday.'
  ],
  awwabin: [
    'A [gentle|calm] start to the evening.',
    'A [calm|quiet] pause after sunset.',
    'The evening opens [quietly|softly].',
    'A [short|brief], well-used pause.',
    'Dusk [hours|minutes], [well|nicely] used.',
    'An unhurried [moment|step] as night falls.'
  ],
  night: [
    'A quiet night, [well|nicely] spent.',
    'A [still|calm] stretch of the night.',
    'A calm pause before dawn.',
    'The [small|deep] hours, [well|gently] used.',
    'The house sleeps; you [stood|prayed] [quietly|in peace].',
    'Night [hours|stillness], [gently|calmly] kept.'
  ],
  witr: [
    'A gentle close to the night.',
    'A neat end to the evening.',
    'The night is [quietly|neatly] rounded off.',
    'A calm last step [tonight|of the day].',
    'The [day|evening] [ends|closes] on [an even|a calm] note.',
    'Everything [settled|in order] before sleep.'
  ],
  tarawih: [
    'A calm night in good company.',
    'A [quiet|steady] Ramadan night, [well spent|nicely kept].',
    'The Ramadan night feels [gently|well] spent.'
  ],
  eid: [
    'Mubarak to you and yours.',
    'A bright, [well-spent|happy] festival morning.',
    'A [warm|joyful], unhurried gathering.',
    'A [festive|glad] start to [the day|a special day].'
  ]
};

const soonLead = [
  '{P} [is at|starts at|begins at|is due at] {T}.',
  '{P} [is at|starts at] {T}, in {L}.',
  '[Almost|Nearly] time for {P}, at {T}.',
  '{P} is [coming up|close|not far off], at {T}.',
  '[Heads up|A quick heads-up]: {P} at {T}.',
  'Next: {P} at {T}, in {L}.',
  '{P} [begins|starts] in {L}.',
  'In {L}, {P} [begins|starts].',
  'Coming up: {P}, {T}.',
  '{P}’s [time|window] [opens|starts] at {T}.',
  '[Shortly|Soon]: {P} at {T}.',
  '{L} [left|to go] until {P}.'
];

const soonTail = {
  fajr: [
    '[A calm|A quiet|A gentle] start before the day [speeds up|picks up].',
    '[Still|Mostly] quiet out there.',
    'A glass of water, then a quiet start.',
    'The day is still [quiet|calm|peaceful].',
    '[Quiet|Calm] minutes to start with.',
    'Wudu first, then the [morning|day].'
  ],
  dhuhr: [
    '[Good|Nice] time for a [break|pause|breather].',
    'Step away from the [desk|screen] for a bit.',
    'Pray first, lunch [after|afterwards].',
    'A pause in the middle of the day.',
    '[Wrap up|Round off] what you’re doing.',
    'Lunch can wait [a little|ten minutes].'
  ],
  asr: [
    'Look away from the [screen|desk] for a moment.',
    'A [good|handy] fix for the afternoon [slump|dip].',
    'A short [pause|reset] [helps|works wonders].',
    '[Stretch|Shake out] your legs, then pray.',
    'The afternoon [could use|deserves] a [breather|pause].'
  ],
  maghrib: [
    'Pray first, then [dinner|the family meal].',
    'Dinner can wait a [few|couple of] minutes.',
    '[Golden|Warm|Soft] light outside.',
    'Sunset is the [signal|cue].',
    'Put [down|aside] what you’re doing for a moment.'
  ],
  isha: [
    'Time to start [winding down|slowing down|settling in].',
    'A [calm|gentle|quiet] way to close the evening.',
    '[Unhurried|Easy|Gentle], no rush.',
    'Settle in once you’ve prayed.',
    '[Quiet|Calm] [evening|hour] [ahead|coming up].'
  ],
  jumuah: [
    'Jumu‘ah today, so head out a [little|bit] early.',
    '[Fresh|Clean] clothes, [easy|steady] pace.',
    '[A good|A fine] day to go early.'
  ]
};

const openLead = [
  '{P} [is here|is open|has begun|has started].',
  'It’s {P} time, until {E}.',
  'Time for {P}, open until {E}.',
  '{P} [is open until|runs until|stays open until] {E}.',
  'Open now: {P}, until {E}.',
  '{P}’s window is open until {E}.',
  '[Ready|Set] for {P}? It runs until {E}.',
  '{P} time is on.',
  '{P}, [open now|ready when you are].',
  'The {P} window [is open|has opened].',
  '{P} is open; the window [closes|ends] at {E}.'
];

const openTail = {
  fajr: [
    '[A calm|A quiet|A gentle] way to [begin|start] the day.',
    'Before the day [picks up speed|gets busy].',
    'Quiet minutes, [use them well|put them to use].',
    '[Morning|Early] light is [out|coming].',
    'The house is still [quiet|asleep].'
  ],
  dhuhr: [
    '[Take|Grab] a [short|quick] break from [work|the desk].',
    'Pray first, then lunch.',
    'A [good|calm] pause in a busy day.',
    'Step away for a [few minutes|moment|bit].'
  ],
  asr: [
    'Beat the afternoon [slump|dip].',
    'A short [pause|break] helps.',
    'Stand up, stretch, pray.',
    'A [tiny|small] reset for the afternoon.'
  ],
  maghrib: [
    'Pray before the meal.',
    'Dinner can wait a few minutes.',
    'Golden light, [quiet moment|quiet minutes].',
    'Sunset’s [glow|light] is still out.'
  ],
  isha: [
    '[Wind down|Slow down] with it.',
    'A gentle end to the evening.',
    'No rush, there’s [time|plenty of time].',
    'Settle in afterwards.',
    '[Quiet|Calm] [evening|hour] for it.'
  ],
  jumuah: [
    'Head over [unhurried|calmly].',
    '[Arrive|Get there] early if you can.'
  ]
};

const openMore = ['No rush.', 'Take your time.', 'A few minutes is enough.', 'Keep it simple.', 'Phone away for a bit.'];

const partialLead = [
  '{D}: {sum} so far.',
  '{D} [recorded|in] with {sum} so far.',
  'So far for {D}: {sum}.',
  '{D} stands at {sum} for now.',
  'Recorded for {D}: {sum}.',
  '{D}, {sum} [recorded|saved] [so far|for now].',
  '{D} parts so far: {sum}.'
];

const ignoredLead = [
  '{D} is set aside for [today|this time].',
  '{D} is marked as ignored.',
  '{D} [was|has been] set aside.',
  '{D} is hidden for [now|this time].',
  'You chose to [set aside|hide] the {D} card.'
];
const ignoredMid = ['Nothing is recorded for it.', 'It stays off the record.', 'It is not counted.'];
const ignoredNext = [
  '{P} is next, at {T}.',
  'Next up: {P} at {T}.',
  '{P} follows at {T}.',
  'Coming up: {P}, {T}.',
  'The next one is {P}, at {T}.',
  '{P} [starts|begins] in {L}.'
];
const ignoredRest = [
  'The rest of the day is [quiet|clear].',
  'Tomorrow starts fresh.',
  'The day’s list is [settled|clear].',
  'Rest well tonight.',
  'The day [closes|ends] here.'
];

const recoveredLead = [
  '{D} is recorded after its time.',
  '{D} [recorded|added] after its window.',
  '{D} is in, recorded after its window.',
  '{D} [recovered|brought back] and recorded.',
  '{D}, recorded after its time, {R}.',
  'Recovered: {D}, {R}.',
  '{D} is back on the record.'
];
const recoveredTail = [
  'It now shows in the day’s record.',
  'The record is [up to date|complete] for it.',
  'Good to have it [in|recorded].',
  'Coming back to it [counts|matters].',
  'Nothing more to do for it.',
  'The day’s list [reflects|shows] it.'
];
const recoveredMore = ['[Steady|Calm] going.', 'Onward.', 'One step at a time.', 'Keep [going|at it].'];

const allLead = [
  'All five [prayers are in|are done|are recorded].',
  '[All five|Every Fard prayer] [done|recorded] today.',
  'That’s all five [today|for today].',
  '[Fajr to Isha|Dawn to night], [all in|all done|all recorded].',
  'The full set [is in|is done|is recorded].',
  'Five of five [recorded|done].',
  'Every Fard [prayer|slot] [is|now shows] complete.'
];
const allTail = [
  '[Well|Nicely|Neatly] [done|kept].',
  '[Steady|Solid|Good|Fine] work.',
  'Take a [breath|moment].',
  '[A good|A solid|A fine] rhythm.',
  'Quietly [done|kept].',
  '[Calm|Easy|Steady] pace [all day|throughout].',
  '[Good|Nice|Smooth] going.'
];
const allMore = ['Enjoy the quiet.', 'Settle in.', 'Well earned.', 'Easy now.', 'Soak it in.'];

const pastFullLead = [
  'On {date}, all five [prayers were|were] recorded.',
  '{date}: [all five|five of five] recorded.',
  'All five were [in|recorded] on {date}.',
  'The record for {date} [shows|has] all five.',
  'Every Fard prayer on {date} is [recorded|on the record].',
  '{date} [closed|ended] with all five [in|recorded].'
];
const pastFullTail = [
  '[A complete|A full] day [on the record|in the log].',
  'Nothing [left open|left over] that day.',
  '[A steady|A good] day.',
  'That day is [settled|closed].',
  'A day worth looking back on.',
  'Steady from [dawn|morning] to night.',
  'Each [slot|prayer] in its place.'
];
const pastSomeLead = [
  '{date}: {k} of five recorded.',
  'On {date}, {k} of five [prayers were|were] recorded.',
  'The record for {date} [shows|has] {k} of five.',
  '{k} of five on {date}.',
  'Recorded on {date}: {k} of five.',
  '{date} [closed|ended] with {k} of five [in|recorded].',
  'The Fard count for {date} [is|was] {k} of five.',
  'Five daily prayers on {date}: {k} [recorded|on the record].',
  'For {date}, the record [holds|lists] {k} of five.'
];
const pastNoneLead = [
  '{date}: [nothing|no prayers] recorded.',
  'No record [was saved|was kept] for {date}.',
  'The record for {date} is empty.',
  'Nothing [was|is] recorded on {date}.'
];
const pastTail = [
  'The day is [closed|settled] now.',
  'Each day [starts|begins] fresh.',
  'The [record|history] [stays|is kept] as it was.',
  'Today is a new [page|day].',
  '[Past|Earlier] days [stay|remain] as recorded.',
  'This is a look back, [nothing to change here|for reference only].',
  'Today has its own [record|card].'
];

/* ---------- reward (shown only after Mark Complete) ---------- */
const fardLead = [
  '{D} is [complete|recorded|done].',
  '{D} [complete|recorded|done], {R}.',
  '[Well done|Nicely done|Good work], {D} is [complete|recorded|in].',
  '[Well done|Nicely done|Good work]: {D}, {R}.',
  'You [completed|prayed|finished] {D}.',
  'You [completed|prayed|finished] {D}, {R}.',
  '{D} is [in|recorded], and that makes {k} of five [today|so far].',
  '{D} [marked complete|recorded]; Fard count: {k} of five.',
  'That’s {D} [complete|recorded|in].',
  '[Great|Good|Lovely] work on {D}.',
  '{D} [prayed|completed] and [saved|recorded].',
  '[Marked complete|Saved]: {D}.'
];
const fardTail = {
  fajr: [
    'The day [starts|begins] [well|on a bright note|on solid ground].',
    'You rose for it before the [day|world] got busy.',
    'An early [win|step] [that sets the tone|for the whole day].',
    '[Dawn|The early hour], [well spent|put to good use].',
    'The [quiet|still] morning [belongs to you|is yours].',
    'A strong [start|opening] to the day.',
    'The earliest prayer, [kept|met] on time.',
    '[Sleep|Comfort] could wait, and it did.',
    'Morning [light|air], well [earned|used].'
  ],
  dhuhr: [
    'A [calm|steady] pause in the [middle|heart] of the day.',
    'Midday [kept|held|settled] [well|steadily].',
    '[Good|Smart|Wise] use of the [lunch hour|midday break].',
    'The busy [hours|day] made room for it.',
    'Work can [wait|resume] [now|after this].',
    'A [steady|calm] anchor in a [busy|full] day.',
    'The [middle|centre] of the day, [well|nicely] spent.',
    'You stepped [out of|away from] the rush for it.'
  ],
  jumuah: [
    'Jumu‘ah mubarak.',
    '[A good|A warm|A lovely] Friday gathering.',
    'Friday [feels|looks] [complete|right].',
    'Glad you [made it|went].',
    'The [week’s|Friday] [gathering|highlight] is [in|kept].'
  ],
  asr: [
    'The afternoon [slump|dip] [lost|gave way] this time.',
    'A [timely|well-timed] [pause|reset] in the afternoon.',
    'You stepped away [at the right time|when it mattered].',
    'The last of the afternoon, [well|nicely] [kept|spent].',
    'A [steady|calm] hand through the [long|busy] afternoon.',
    'Sunset [feels|comes] [closer|nearer] on a good note.',
    'The [long|tiring] stretch [paused|eased] for it.'
  ],
  maghrib: [
    'A [peaceful|calm|gentle] pause at sunset.',
    'The evening [opens|begins] [well|calmly].',
    '[Dinner|The meal] [tastes|feels] [better|calmer] now.',
    'Dusk, [well|nicely] [met|kept].',
    'A [short|brief] window, [well|nicely] used.',
    'The [sun|day] [sets|goes down] on a good note.',
    'The family meal can [start|begin] [now|with ease].'
  ],
  isha: [
    'The day [closes|ends] [well|on a calm note].',
    'A [calm|quiet|peaceful] finish to the day.',
    'The evening [winds down|slows] [gently|calmly].',
    'The [night|evening] is [settled|in order].',
    'Last [prayer|one] of the day, [well|nicely] kept.',
    'The [lamps|lights] can [dim|go low] in peace.',
    'The house [quiets|settles] and so do you.'
  ]
};
const volLeadR = [
  '{D} [complete|recorded|done], {R}.',
  '{D} is [complete|recorded|done].',
  '[Well done|Nicely done|Good work]: {D}, {R}.',
  '[Well done|Nicely done|Good work], {D} is [complete|recorded|in].',
  'You [prayed|completed|added] {D}, {R}.',
  'You [prayed|completed|added] {D}.',
  'Extra [prayer|effort] [recorded|noted]: {D}.',
  'That’s {D} [complete|in|recorded].',
  '[Lovely|Good|Great] work on {D}.',
  '{D}, {R}, [complete|recorded|in].',
  '{D} [added|saved], {R} beyond the Fard.'
];
const volTailR = {
  duha: [
    'A bright [pause|moment] in the [morning|forenoon].',
    'The [morning|forenoon] [feels|looks] [lighter|brighter].',
    'Mid-morning, [well|nicely] [spent|used].',
    'A [quiet|calm] [gift|moment] in a busy morning.',
    'The sun is up, and so are you.',
    'An [extra|unhurried] [step|moment] before midday.',
    'The [sunlit|bright] hours, [put to good use|given a purpose].'
  ],
  awwabin: [
    'A [gentle|calm] [start|opening] to the evening.',
    'A [quiet|calm] pause after sunset.',
    'The evening [opens|begins] [softly|quietly].',
    'Dusk [hours|minutes], [well|nicely] used.',
    'An [extra|unhurried] [moment|step] as night falls.',
    'The [early|first] evening, [given|turned] to good use.',
    'Light fades, and the [moment|pause] is kept.'
  ],
  qiyam: [
    'A quiet night, [well|nicely] spent.',
    'The [night|evening] [hours|stillness], [well|gently] used.',
    'A [calm|still] stretch of the night, [kept|given to it].',
    'Night prayer, [kept|held] [steadily|calmly].',
    'Standing at night [takes resolve|is no small thing].',
    'The [dark|still] hours [hold|keep] it [well|safely].'
  ],
  tahajjud: [
    'Up in the [small|deep] hours, and it shows.',
    'A [still|calm] pause before dawn.',
    'The [quietest|stillest] hours, [well|gently] used.',
    'Rising before dawn [takes resolve|is no small thing].',
    'The [sleeping|silent] house, a [waking|wakeful] heart.',
    'Dawn [can wait|is close]; this [came first|was worth it].'
  ],
  witr: [
    'A [gentle|neat|calm] close to the night.',
    'The [night|day] is [quietly|neatly] rounded off.',
    'A calm last step [tonight|of the day].',
    'The night [ends|closes] on [an even|a calm] note.',
    'Everything [settled|in order] before sleep.',
    'The [final|odd] [prayer|rak‘ah] [seals|completes] the [evening|night].',
    'A [small|short] [act|step] that [closes|crowns] the day.'
  ],
  tarawih: [
    'A Ramadan night [in good company|well kept].',
    'The [Ramadan|long] night, [well|calmly] spent.',
    'Night [prayers|standing] [kept|held] in Ramadan.'
  ],
  eid: [
    'Mubarak to you and yours.',
    'A [joyful|bright] festival morning.',
    'A [warm|happy] gathering, [well|gladly] kept.',
    'A [festive|glad] start to [the day|a special day].'
  ]
};
const allLeadR = [
  '{D} completes all five for today.',
  '{D} [was|is] the [last|final] one: all five [are in|now stand].',
  'With {D}, all five are [in|recorded|complete].',
  '{D} [closes|rounds off|completes] the full set.',
  'All five done, {D} [last|included].',
  '{D} [recorded|in], and the day’s five are complete.'
];
const allTailR = [
  '[Well|Beautifully|Nicely] done.',
  '[A full|A complete] day.',
  'That’s the whole [day|set], [kept|in order].',
  '[Steady|Solid] work from [dawn|morning] to night.',
  'Every [slot|prayer] [filled|kept] today.',
  '[A good|A steady|A fine] rhythm, start to finish.',
  'The whole [list|set] is [clear|settled].'
];
const recoveredLeadR = [
  '{D} [recorded|added] after its time.',
  'Recovered: {D}, {R}.',
  '{D} is [in|recorded], after its window.',
  '{D} [recovered|brought back] and saved.',
  'You came back for {D}.',
  '{D} is back on the record.',
  'After its window, but [in|recorded]: {D}.'
];
const recoveredTailR = [
  'Good to have it [recorded|in].',
  'Better now than not at all.',
  'The record is [up to date|complete] for it.',
  'Coming back [counts|matters].',
  'Every [return|step back] [counts|matters].',
  'The day’s list [shows|reflects] it now.',
  'Nothing more to do for it.'
];
const otherLeadR = [
  '{D}: {R} [recorded|added|saved].',
  '[Recorded|Added|Saved] under {D}: {R}.',
  '{D} [updated|recorded], {R} [added|more].',
  '{D} [recorded|saved].',
  'You added {R} to {D}.'
];
const otherTailR = [
  '[Extra|Additional] [effort|prayer], [quietly|freely] given.',
  'A [voluntary|free] [step|moment], [well|nicely] taken.',
  'Every extra [moment|bow] [counts|adds up].',
  'Something [extra|more] for the day.',
  'Given freely, [kept|recorded] gladly.'
];

export default {
  lang: 'en',
  progress: {
    doneLead, doneTail, volLead, volTail, soonLead, soonTail, openLead, openTail, openMore,
    partialLead, ignoredLead, ignoredMid, ignoredNext, ignoredRest,
    recoveredLead, recoveredTail, recoveredMore, allLead, allTail, allMore,
    pastFullLead, pastFullTail, pastSomeLead, pastNoneLead, pastTail
  },
  reward: {
    fardLead, fardTail, volLead: volLeadR, volTail: volTailR, allLead: allLeadR, allTail: allTailR,
    recoveredLead: recoveredLeadR, recoveredTail: recoveredTailR, otherLead: otherLeadR, otherTail: otherTailR
  },
  sugg: ['{V} is open, and you’ve been keeping it up lately.', '{V} is open. Quick one, if you’re up for it.', 'You’ve got a nice habit going with {V}, and it’s open now.', '{V}’s window is open, and it suits you.', '{V} is open now, a good moment for it.'],
  suggSoon: ['{V} opens in a few minutes.', '{V} opens shortly, and you’ve been keeping it up lately.', '{V} is about to open. Quick one, if you’re up for it.', '{V} opens soon, a good moment for it.', 'Coming up shortly: {V}, a nice habit of yours.'],
  milestone: { streak: '{n} days running with the full set.', first: 'First time for the full set, nicely done.', trend: 'More prayers in than this time last week.', sunnah: 'More Sunnah in than last week.' },
  first: { next: '{P} is at {T}.', open: '{P} is open until {E}.', done: '{D} is recorded.' }
};
