// Automatic programmes: a weekly plan built from the client's goals, the days
// they train (with you and on their own), their level, health, age and
// assessment results. It is rebuilt whenever any of those change, unless
// the trainer has picked a routine from the library instead.
import { EXERCISES } from './exercises.js';
import { screening, latestAssessment, riskProfile, planHold } from './screening.js';
import { clientLevel, goalPlan, heavyEligible } from './methods.js';
import { itemMinutes } from './timing.js';
import { muscleWeights, weeklyTarget, GROUPS, blockInfo } from './weekly.js';
import { ageFrom } from '../ui.js';
import { cardioWeek, cardioSession, CARDIO_BY_ID, impactNote, wantsRun, cardioNotAdvised, cardioLevel } from './cardio.js';
import { sportProfile, preventionFor, powerSlot, SPEED, athleticDose, matchWeekDays, enduranceWeekDays, enduranceTaper, WEEKDAYS, COMP } from './sport.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const LV = ['beginner', 'intermediate', 'advanced'], EXLV = ['Beginner', 'Intermediate', 'Advanced'];
const GOAL_WORD = { strength: 'strength', muscle: 'muscle gain', fatloss: 'fat loss', fitness: 'fitness', health: 'general health', mobility: 'moving better', ageing: 'healthy ageing', sport: 'sport' };

/* ---------- movement slots: candidates, best first ---------- */
const SLOT = {
  squat: ['back-squat', 'goblet-squat', 'leg-press', 'bodyweight-squat'],
  squat2: ['leg-press', 'goblet-squat', 'bodyweight-squat'],
  hinge: ['deadlift', 'rdl', 'raised-kb-deadlift', 'hip-thrust', 'single-leg-rdl', 'glute-bridge'],
  hinge2: ['rdl', 'raised-kb-deadlift', 'hip-thrust', 'single-leg-rdl', 'glute-bridge'],
  glute: ['hip-thrust', 'glute-bridge'],
  lunge: ['bulgarian-split-squat', 'reverse-lunge', 'split-squat', 'step-up'],
  lunge2: ['walking-lunge', 'step-up', 'reverse-lunge', 'split-squat'],
  hpush: ['bench-press', 'db-bench', 'chest-press-machine', 'push-up'],
  ipush: ['incline-db-press', 'smith-incline-press', 'db-bench', 'push-up'],
  vpush: ['ohp', 'db-shoulder-press', 'machine-shoulder-press', 'push-up'],
  hpull: ['bent-over-row', 'row-db', 'seated-cable-row', 'inverted-row', 'doorway-row'],
  hpull2: ['seated-cable-row', 'row-db', 'inverted-row', 'doorway-row'],
  vpull: ['pull-up', 'lat-pulldown', 'inverted-row', 'doorway-row'],
  fly: ['cable-fly'], lateral: ['lateral-raise'], rear: ['face-pull', 'reverse-fly'],
  curl: ['biceps-curl', 'cable-curl', 'ez-bar-curl'], curl2: ['hammer-curl', 'incline-db-curl', 'biceps-curl'],
  tri: ['triceps-pushdown', 'overhead-triceps-extension', 'bench-dip'], tri2: ['overhead-triceps-extension', 'triceps-pushdown', 'bench-dip'],
  quadIso: ['leg-extension'], hamIso: ['leg-curl'], calf: ['calf-raise'],
  carry: ['farmer-carry', 'suitcase-carry'],
  // Gentler versions for older clients and those with movement problems.
  legsEasy: ['sit-to-stand', 'leg-press', 'goblet-squat', 'bodyweight-squat'],
  stepEasy: ['step-up', 'split-squat', 'leg-press'],
  hingeEasy: ['glute-bridge', 'raised-kb-deadlift', 'hip-thrust', 'back-extension'],
  pushEasy: ['chest-press-machine', 'incline-db-press', 'wall-push-up', 'push-up'],
  pullEasy: ['seated-cable-row', 'lat-pulldown', 'row-db'],
  vpushEasy: ['machine-shoulder-press', 'db-shoulder-press'],
  // Seated (wheelchair users): everything from the chair, pulling at least as much as pushing.
  pullSeat: ['lat-pulldown', 'seated-cable-row'], rowSeat: ['seated-cable-row', 'lat-pulldown'],
  pushSeat: ['chest-press-machine', 'incline-db-press'], vpushSeat: ['machine-shoulder-press', 'db-shoulder-press'],
  rearSeat: ['face-pull', 'reverse-fly'], cuff: ['cable-external-rotation', 'face-pull'],
  curlSeat: ['cable-curl', 'hammer-curl', 'biceps-curl'], triSeat: ['triceps-pushdown', 'overhead-triceps-extension'],
  // Powerlifting competition lifts and variations.
  plSquat: ['back-squat'], plSquat2: ['pause-squat', 'back-squat'], plBench: ['bench-press'], plBench2: ['pause-bench', 'bench-press'],
  plDead: ['deadlift'], plDead2: ['rdl', 'deadlift'], plCore: ['ab-wheel', 'hanging-knee-raise', 'plank'],
};
// Day templates: [group name, slot] pairs.
const DAYS = {
  // Priority order: the first exercises always go in; the last ones only if the session has time.
  'Upper A': [['Chest', 'hpush'], ['Back', 'hpull'], ['Shoulders', 'vpush'], ['Back', 'vpull'], ['Chest', 'fly'], ['Arms', 'curl'], ['Arms', 'tri']],
  'Upper B': [['Back', 'vpull'], ['Chest', 'ipush'], ['Back', 'hpull2'], ['Shoulders', 'lateral'], ['Arms', 'curl2'], ['Arms', 'tri2'], ['Rear delts', 'rear']],
  'Lower A': [['Quads', 'squat'], ['Hamstrings', 'hinge2'], ['Single leg', 'lunge'], ['Hamstrings', 'hamIso'], ['Calves', 'calf'], ['Quads', 'quadIso']],
  'Lower B': [['Hamstrings', 'hinge'], ['Quads', 'squat2'], ['Single leg', 'lunge2'], ['Quads', 'quadIso'], ['Calves', 'calf'], ['Hamstrings', 'hamIso']],
  'Full Body A': [['Legs', 'squat'], ['Push', 'hpush'], ['Pull', 'hpull'], ['Hips', 'hinge2'], ['Shoulders', 'lateral'], ['Calves', 'calf'], ['Arms', 'curl']],
  'Full Body B': [['Hips', 'hinge'], ['Push', 'vpush'], ['Pull', 'vpull'], ['Single leg', 'lunge'], ['Chest', 'fly'], ['Arms', 'curl'], ['Calves', 'calf']],
  'Full Body C': [['Legs', 'squat2'], ['Push', 'ipush'], ['Pull', 'hpull2'], ['Hips', 'glute'], ['Arms', 'tri'], ['Calves', 'calf'], ['Shoulders', 'lateral']],
  Push: [['Chest', 'hpush'], ['Chest', 'ipush'], ['Shoulders', 'vpush'], ['Chest', 'fly'], ['Triceps', 'tri'], ['Shoulders', 'lateral']],
  Pull: [['Back', 'vpull'], ['Back', 'hpull'], ['Biceps', 'curl'], ['Back', 'hpull2'], ['Biceps', 'curl2'], ['Rear delts', 'rear']],
  Legs: [['Quads', 'squat'], ['Hamstrings', 'hinge2'], ['Single leg', 'lunge'], ['Hamstrings', 'hamIso'], ['Quads', 'quadIso'], ['Calves', 'calf']],
  'Strength & Balance A': [['Legs', 'legsEasy'], ['Push', 'pushEasy'], ['Pull', 'pullEasy'], ['Hips', 'hingeEasy'], ['Carry', 'carry']],
  'Strength & Balance B': [['Legs', 'stepEasy'], ['Pull', 'vpull'], ['Push', 'vpushEasy'], ['Hips', 'hingeEasy'], ['Calves', 'calf']],
  'Seated Upper A': [['Back', 'pullSeat'], ['Chest', 'pushSeat'], ['Back', 'rowSeat'], ['Rotator cuff', 'cuff'], ['Arms', 'curlSeat']],
  'Seated Upper B': [['Back', 'rowSeat'], ['Shoulders', 'vpushSeat'], ['Back', 'pullSeat'], ['Rear delts', 'rearSeat'], ['Arms', 'triSeat']],
  'Seated Upper C': [['Back', 'pullSeat'], ['Rear delts', 'rearSeat'], ['Chest', 'pushSeat'], ['Rotator cuff', 'cuff'], ['Arms', 'curlSeat'], ['Arms', 'triSeat']],
  'Strength & Balance C': [['Legs', 'squat2'], ['Push', 'pushEasy'], ['Pull', 'hpull2'], ['Single leg', 'stepEasy'], ['Carry', 'carry']],
  // Powerlifting: squat twice, bench on every day, deadlift once or twice, with paused variations.
  'Squat & Bench': [['Squat', 'plSquat'], ['Bench', 'plBench'], ['Back', 'hpull'], ['Hamstrings', 'hamIso'], ['Arms', 'tri']],
  'Deadlift & Bench': [['Deadlift', 'plDead'], ['Bench', 'plBench2'], ['Back', 'vpull'], ['Single leg', 'lunge'], ['Rear delts', 'rear']],
  'Squat & Press': [['Squat', 'plSquat2'], ['Bench', 'plBench'], ['Shoulders', 'vpush'], ['Back', 'hpull2'], ['Arms', 'tri2']],
  'Pull & Bench': [['Deadlift', 'plDead2'], ['Bench', 'plBench2'], ['Back', 'hpull'], ['Abs', 'plCore'], ['Arms', 'curl']],
  // Endurance athletes: heavy, low-rep legs, jumps and calves; little upper-body volume.
  // Heavy lifts first while fresh, then jumps, calves and single-leg work.
  'Strength A': [['Legs', 'squat'], ['Hips', 'hinge2'], ['Power', 'JUMP', 'power'], ['Calves', ['single-leg-calf-raise', 'calf-raise'], 'prevention'], ['Single leg', 'lunge'], ['Pull', 'hpull']],
  'Strength B': [['Hips', 'hinge'], ['Legs', 'squat2'], ['Power', 'JUMP', 'power'], ['Calves', ['seated-calf-raise', 'single-leg-calf-raise', 'calf-raise'], 'prevention'], ['Single leg', 'lunge2'], ['Push', 'hpush'], ['Pull', 'vpull']],
  'Swim Strength A': [['Back', 'vpull'], ['Legs', 'squat'], ['Chest', 'hpush'], ['Rotator cuff', 'cuff', 'prevention'], ['Hips', 'hinge2'], ['Power', 'JUMP', 'power'], ['Back', 'hpull2']],
  'Swim Strength B': [['Back', 'hpull'], ['Hips', 'hinge'], ['Single leg', 'lunge'], ['Rotator cuff', 'cuff', 'prevention'], ['Rear delts', 'rear'], ['Shoulders', 'vpushEasy']],
  // In season: a full session after the match and a short power session before the next.
  'In-season full': [['Power', 'JUMP', 'power'], ['Legs', 'squat'], ['Push', 'hpush'], ['Pull', 'hpull'], ['Hips', 'hinge2']],
  'In-season power': [['Power', 'JUMP', 'power'], ['Power', 'UPPER', 'power'], ['Legs', 'squat'], ['Push', 'vpush'], ['Pull', 'vpull']],
};
const SPLITS = {
  1: { name: 'Full body', days: ['Full Body A'] },
  2: { name: 'Full body A/B', days: ['Full Body A', 'Full Body B'] },
  '3fb': { name: 'Full body A/B/C', days: ['Full Body A', 'Full Body B', 'Full Body C'] },
  '3ppl': { name: 'Push / pull / legs', days: ['Push', 'Pull', 'Legs'] },
  '3ulf': { name: 'Upper / lower / full body', days: ['Upper A', 'Lower A', 'Full Body B'] },
  4: { name: 'Upper / lower', days: ['Upper A', 'Lower A', 'Upper B', 'Lower B'] },
  5: { name: 'Upper / lower + push / pull / legs', days: ['Upper A', 'Lower A', 'Push', 'Pull', 'Legs'] },
  6: { name: 'Push / pull / legs × 2', days: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'] },
  seated: { name: 'Seated upper body', days: ['Seated Upper A', 'Seated Upper B', 'Seated Upper C'] },
  move: { name: 'Strength, balance & mobility', days: ['Strength & Balance A', 'Strength & Balance B', 'Strength & Balance C'] },
};
const MOVE_CONDS = { osteoarthritis: 'osteoarthritis', hipreplacement: 'hip replacement', kneereplacement: 'knee replacement', parkinsons: "Parkinson's", ms: 'MS', stroke: 'after a stroke', osteoporosis: 'osteoporosis', cerebralpalsy: 'cerebral palsy', visual: 'visual impairment' };
const HOME_KIT = { 'Home with equipment': ['Dumbbell', 'Bodyweight', 'Kettlebell', 'Band', 'Medicine ball', 'Foam roller'], 'Home, no equipment': ['Bodyweight'], Outdoors: ['Bodyweight'] };
// Where sessions with the trainer happen → the kit available (null = a full gym). The trainer brings dumbbells, bands and a kettlebell to a home or park.
const PT_KIT = { Gym: null, 'Their home': HOME_KIT['Home with equipment'], Outdoors: ['Bodyweight', 'Band', 'Kettlebell', 'Dumbbell'], Online: null };
// Bodyweight exercises that still need a bar or rack.
const NEEDS_BAR = new Set(['pull-up', 'inverted-row', 'hanging-knee-raise', 'hanging-leg-raise']);

/** Movement problems from health and the latest assessment. */
export function movementIssues(client, ids = clientLevel(client).conditions) {
  const a = latestAssessment(client)?.values || {};
  const out = Object.entries(MOVE_CONDS).filter(([id]) => ids.includes(id)).map(([, t]) => t);
  const bal = [num(a.balL), num(a.balR)].filter(x => x != null);
  if (bal.length && Math.min(...bal) < 10) out.push(`single-leg balance ${Math.min(...bal)} s`);
  if (num(a.tug) > 12) out.push(`timed up and go ${num(a.tug)} s`);
  if (num(a.chair) != null && num(a.chair) < 12) out.push(`chair stand ${num(a.chair)}`);
  if (['mvSquat', 'mvLunge', 'mvHinge', 'mvOverheadreach'].some(k => a[k] === 'Needs work')) out.push('movement screen needs work');
  return out;
}

/** What the plan is built from (also used to explain changes). */
export function programmeInputs(client) {
  const L = client.lifestyle?.values || {};
  const { level, conditions: ids } = clientLevel(client);
  const days = Math.min(7, Math.max(1, Math.round(num(L.days) || 3)));
  const onlyPt = L.where === 'Only in PT sessions';
  const pt = onlyPt ? days : Math.min(days, Math.max(0, Math.round(num(L.ptDays) ?? days)));
  const age = ageFrom(client.dob);
  return { goal: client.goal?.primary || 'health', side: [...(client.goal?.secondary || [])].sort(), days, pt, own: days - pt, level, where: L.where || 'Gym', length: L.length || '60 minutes', age, older: (age != null && age >= 65) || ids.includes('older'), issues: movementIssues(client, ids), ids, block: Math.max(1, blockInfo(client).blockNo || 1), sport: [L.sport, L.season, L.matchDays?.length ? 'matches ' + L.matchDays.join('/') : '', L.eventDate].filter(Boolean).join(', ') };
}

const fitsLevel = (id, level) => EXLV.indexOf(EX[id].level) <= LV.indexOf(level);

/** Choose an exercise for a slot. offset 1 picks the second-best option (variety on repeated days). */
function pick(slot, { level, avoid, caution, used, withYou, kit, offset = 0 }) {
  const list = Array.isArray(slot) ? slot : SLOT[slot] || [];
  const ok = (id, strict) => EX[id] && !avoid.has(id) && !used.has(id)
    && fitsLevel(id, level)
    && (!kit || (kit.includes(EX[id].equipment) && !NEEDS_BAR.has(id)))
    && (!strict || !caution.has(id)) && (!strict || withYou || level === 'advanced' || EX[id].equipment !== 'Barbell');
  let c = list.filter(id => ok(id, true));
  // Every option has a caution: try a two-footed / supported alternative before using one.
  if (!c.length && !Array.isArray(slot) && FALLBACK[slot]) c = FALLBACK[slot].filter(id => ok(id, true));
  const l = c.length ? c : list.filter(id => ok(id, false));
  return l[Math.min(offset, l.length - 1)] ?? null;
}
const ACC_SLOTS = new Set(['fly', 'lateral', 'rear', 'curl', 'curl2', 'tri', 'tri2', 'quadIso', 'hamIso']);
const FALLBACK = { lunge: ['leg-press', 'goblet-squat', 'hip-thrust'], lunge2: ['leg-press', 'goblet-squat', 'hip-thrust'], stepEasy: ['leg-press', 'sit-to-stand'], hinge: ['leg-curl', 'glute-bridge'], hinge2: ['leg-curl', 'glute-bridge'], vpush: ['chest-press-machine', 'incline-db-press'], vpull: ['seated-cable-row', 'row-db'] };

// Exercises that add sets to a muscle group that is short of its weekly target.
const TOP_UP = {
  Chest: ['cable-fly', 'push-up', 'db-bench', 'chest-press-machine'], Back: ['seated-cable-row', 'lat-pulldown', 'row-db', 'doorway-row'], Shoulders: ['lateral-raise', 'db-shoulder-press'],
  Biceps: ['biceps-curl', 'hammer-curl', 'cable-curl'], Triceps: ['triceps-pushdown', 'overhead-triceps-extension', 'bench-dip'], Quads: ['leg-extension', 'goblet-squat', 'split-squat'],
  Hamstrings: ['leg-curl', 'rdl', 'raised-kb-deadlift'], Glutes: ['hip-thrust', 'glute-bridge'], Calves: ['calf-raise'],
};
const UPPER_G = new Set(['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps']);
const topSets = x => { const ns = String(x ?? '').match(/\d+/g); return ns ? Math.max(...ns.map(Number)) : 3; };
const lowSets = x => { const ns = String(x ?? '').match(/\d+/g); return ns ? Math.min(...ns.map(Number)) : 3; };
// Time a single core, balance or mobility item takes (about 3 sets of 30 s with short rests).
const CBM_MIN = 3;

/** Warm-up, cool-down and stretches for the session length. */
function frame(L, gentle, hyper) {
  const warm = L <= 30 ? 5 : L <= 45 ? (gentle ? 7 : 6) : gentle ? 8 : 7;
  const cooldown = L <= 30 ? 3 : L <= 45 ? 4 : 5, statics = hyper ? 0 : L <= 45 ? 2 : 3;
  return { warm, cooldown, statics, cool: cooldown + statics * 0.75 };
}

/** Build the automatic programme for a client. */
export function buildProgramme(client) {
  const I = programmeInputs(client);
  const R = riskProfile(client);
  let { goal, side, days, level } = I;
  const why = [], fitNotes = [];
  // At most 6 training days: the 7th is rest or a walk.
  if (days > 6) { days = 6; why.push('7 days asked for: planned as 6 with one full rest day (an easy walk is fine). Muscles grow and recover on rest days.'); }
  // Eating disorder or underweight: no fat-loss or fitness push, at most 3 days.
  if (R.noFatLoss) { if (goal === 'fatloss') goal = 'health'; side = side.filter(g => !['fatloss', 'fitness'].includes(g)); days = Math.min(days, 3); }
  const youngAge = I.age != null && I.age < 16;
  let pt = Math.min(I.pt, days);
  const { avoid, caution } = screening(client);
  const plan = goalPlan(client, level);
  const all = [goal, ...side];
  const L = parseInt(I.length) || 60;
  const hyper = I.ids.includes('hypermobility');

  // 1. Which kind of plan: by goal first; the strength, balance & mobility plan only for older or
  //    neurological clients with a measured functional problem (or a falls risk), or when asked for.
  const a = latestAssessment(client)?.values || {}, chair = num(a.chair);
  const deficit = R.fallsRisk || (R.tug != null && R.tug > 12) || (R.balMin != null && R.balMin < 10) || (chair != null && chair < 12);
  const seated = R.nonAmbulant;
  const move = !seated && (client.training?.template === 'move' || ['ageing', 'mobility'].includes(goal) || R.fallsRisk || (deficit && (I.older || R.neuro.length > 0)));
  const gentle = R.gentle.length > 0;
  const lifting = ['strength', 'muscle', 'sport'].includes(goal);
  // Sport: powerlifting meet prep, endurance athletes, or a season-based plan for other sports.
  const sp = sportProfile(client);
  const mode = !sp || move || seated ? null
    : sp.kind === 'powerlifting' ? (['strength', 'sport', 'muscle'].includes(goal) ? 'pl' : null)
    // Endurance athletes: only when they already train (10+ km or 2+ hours a week, or no volume recorded).
    : sp.endurance ? (sp.plays || (sp.km == null && sp.hours == null) ? 'endurance' : null)
    : goal === 'sport' || sp.inSeason ? 'season' : null;
  const young18 = I.age != null && I.age < 18;
  // Athletic heavy doses don't override pregnancy, postnatal (until cleared) or gentle-plan doses.
  const keepDose = R.ids.includes('pregnant') || (R.ids.includes('postnatal') && !R.postnatalOk) || gentle;
  // Equipment: own days from where they train; with-you days from where you meet them.
  const kit = I.where in HOME_KIT ? HOME_KIT[I.where] : null;
  const ptWhere = client.lifestyle?.values?.ptWhere || (/^Home/.test(I.where) ? 'Their home' : I.where === 'Outdoors' ? 'Outdoors' : 'Gym');
  const ptKit = PT_KIT[ptWhere] ?? null;
  const bwOnly = kit && kit.length === 1 && days - pt > 0;
  // 2. Cardio: how many sessions a week.
  let cardioN = goal === 'fatloss' || goal === 'fitness' ? 3 : move || goal === 'health' ? 2 : all.some(g => ['health', 'fitness', 'fatloss'].includes(g)) ? 2 : 0;
  // Their sport is their cardio: nothing extra on top of endurance training or regular team training.
  const sportIsCardio = mode === 'endurance' || (sp?.plays && mode === 'season');
  if (sportIsCardio && cardioN) { why.push(`No extra cardio: ${sp.sport}${sp.km ? ` (${sp.km} km a week)` : sp.hours ? ` (${sp.hours} h a week)` : ''} already covers it. More conditioning on top adds fatigue and injury risk${goal === 'fatloss' || side.includes('fatloss') ? '; manage weight through food, not extra sessions' : ''}.`); cardioN = 0; }
  // 3. Strength days.
  let S;
  if (move || seated) S = Math.min(days, 3);
  else if (lifting) S = Math.min(days, level === 'beginner' ? 4 : level === 'intermediate' ? 5 : 6);
  else if (goal === 'fatloss') S = Math.min(days, level === 'beginner' ? 3 : 4);
  else S = Math.min(days, 3);
  if (mode === 'pl') S = Math.min(days, days >= 4 ? 4 : 3);
  // Around an event (strength side only): taper, race week and recovery.
  const taper = mode === 'endurance' ? enduranceTaper(sp) : null;
  if (mode === 'endurance') S = Math.min(days, taper?.phase === 'race' ? 1 : sp.kind === 'hybrid' ? 3 : 2);
  else if (mode === 'season') S = Math.min(days, sp.season === 'Competition / taper' || sp.matchDays.length >= 2 ? 1 : sp.season === 'In-season' ? 2 : sp.season === 'Pre-season' || sp.plays ? 3 : level === 'beginner' ? 3 : 4);
  if (bwOnly && S > 3 && pt < S / 2) { S = 3; why.push('Most sessions are at home with no equipment: 3 full-body days with bodyweight progressions (slower tempo, pauses, single-leg, close to failure). A long resistance band and a door anchor would open up far more exercises.'); }
  // Under 16: every strength session supervised; the other days are active play or sport.
  if (youngAge) { S = Math.min(S, pt || 1); pt = S; }
  const extra = days - S;

  let split;
  const PL_DAYS = ['Squat & Bench', 'Deadlift & Bench', 'Squat & Press', 'Pull & Bench'];
  if (mode === 'pl') split = { name: 'Powerlifting', days: S === 1 ? ['Squat & Bench'] : S === 2 ? ['Squat & Bench', 'Deadlift & Bench'] : PL_DAYS.slice(0, S) };
  else if (mode === 'endurance' && sp.sport === 'Swimming') split = { name: 'Strength for swimming', days: ['Swim Strength A', 'Swim Strength B'].slice(0, S) };
  else if (mode === 'endurance' && sp.kind === 'hybrid') split = { name: `Strength for ${sp.sport.split(' /')[0]}`, days: SPLITS['3fb'].days.slice(0, S) };
  else if (mode === 'endurance') split = { name: `Strength for ${sp.sport.toLowerCase()}`, days: ['Strength A', 'Strength B'].slice(0, S) };
  else if (mode === 'season' && sp.inSeason) split = { name: `${sp.sport}: in season`, days: ['In-season full', 'In-season power'].slice(0, S) };
  else if (seated) split = { ...SPLITS.seated, days: SPLITS.seated.days.slice(0, Math.max(1, S)) };
  else if (move) split = { ...SPLITS.move, days: SPLITS.move.days.slice(0, Math.max(1, S)) };
  else if (S === 3) split = goal === 'muscle' && level !== 'beginner' && !bwOnly ? SPLITS['3ulf'] : SPLITS['3fb'];
  else split = SPLITS[S];
  if (mode === 'season' && !sp.inSeason) split = { ...split, name: `${sp.sport}: ${sp.season.toLowerCase()} (${split.name.toLowerCase()})` };
  const own = days - pt;

  // Explain the choice.
  why.unshift(`${days} day${days === 1 ? '' : 's'} a week${own ? `: ${pt} with you, ${own} on their own` : ''}; main goal ${GOAL_WORD[goal] || goal}${side.length ? `, also ${side.map(g => GOAL_WORD[g] || g).join(', ')}` : ''}; ${level} level; ${L}-minute sessions.`);
  if (R.noFatLoss && I.goal === 'fatloss') why.push(`Fat loss is not appropriate (${R.underweight ? 'underweight' : 'eating disorder'}): planned for health and strength instead, at most 3 days, steady cardio only. Agree goals with their healthcare team.`);
  if (seated) why.push('Wheelchair user: seated upper-body days, pulling more than pushing to balance the shoulders after wheeling, rotator cuff work every week, arm-crank cardio.');
  else if (move) why.push(`Strength, balance and mobility plan: ${[goal === 'ageing' ? 'healthy ageing goal' : goal === 'mobility' ? 'moving-better goal' : '', client.training?.template === 'move' ? 'chosen by you' : '', ...I.issues, R.fallsRisk && !I.issues.length ? 'falls risk' : ''].filter(Boolean).join(', ')}. Every session has balance and mobility work, gentle leg strength and cardio for heart health.`);
  else if (mode === 'pl') why.push(`Powerlifting: squat ${S >= 3 ? 'twice' : 'once'}, bench ${S} times and deadlift ${S >= 4 ? 'twice' : 'once'} a week, with paused variations. ${sp.weeksOut != null && sp.weeksOut >= 0 ? `Meet in ${sp.weeksOut} week${sp.weeksOut === 1 ? '' : 's'}: loads are set each week from their estimated max (moderate volume, then heavier singles, then a taper).` : 'No meet date: strength blocks with a 3-week wave. Add the meet date to build to it.'}`);
  else if (mode === 'endurance') why.push(`${sp.sport}: ${S} short strength session${S === 1 ? '' : 's'} a week with ${sp.sport === 'Swimming' ? 'heavy pulling and leg strength (starts and turns), plus rotator cuff work for the shoulders' : sp.kind === 'hybrid' ? 'heavy lifts at 4–6 reps; their own sessions cover the running and stations' : `heavy lifts (${level === 'beginner' ? '6–8 reps while they learn them, 4–6 later' : '4–6 reps'})${sp.sport === 'Cycling' ? '' : ', jumps, heavy single-leg calf work and side-hip strength'}, which improve economy and resilience without bulk`}. Lift on a hard day (their key session first, lifting at least 6 hours later) or after an easy day; never the day before a long session or race.`);
  if (taper) why.push(taper.text);
  if (mode === 'endurance') why.push(sp.planBy ? `Their ${sp.sport.toLowerCase()} plan comes from ${sp.planBy}: this programme is the strength side only, so agree the week with them.` : `Record who writes their ${sp.sport.toLowerCase()} plan on the lifestyle page: this programme is the strength side only.`);
  else if (mode === 'season' && sp.inSeason) why.push(`${sp.sport}, ${sp.season.toLowerCase()}: ${S === 1 ? 'one short session a week' : 'a full session after the match and a short power session before the next'}, ${level === 'beginner' || young18 ? '2 sets on the main lifts, well short of failure' : '2–3 sets of 3–5 on the main lifts'} to keep strength without soreness on match day. Nothing hard the day before a match.`);
  else if (mode === 'season') why.push(`${sp.sport}, ${sp.season.toLowerCase()}${sp.seasonSet ? '' : ' (season not set)'}: ${level === 'beginner' || young18 ? 'landings and simple jumps first while fresh, then technique and base strength on the main lifts' : sp.season === 'Pre-season' ? `strength turning into power: ${['team', 'court'].includes(sp.kind) ? 'jumps and sprints' : 'jumps, throws and Olympic-lift variations'} first, heavy main lifts at 3–5 reps` : 'building strength and muscle: power work first while fresh, then heavier main lifts at 5–8 reps'}${sp.plays ? `, ${S} days so it fits round their ${sp.sport.split(' /')[0].toLowerCase()} training` : ''}.`);
  else if (S === 4) why.push('4 strength days: upper / lower, so every muscle is trained twice a week with a day to recover.');
  else if (split === SPLITS['3ulf']) why.push('3 strength days for muscle gain: upper, lower, then full body, so every muscle is trained twice a week (push / pull / legs would train each only once).');
  else if (S >= 5) why.push(`${S} strength days: a higher-volume split for an experienced lifter.`);
  else why.push(`${S} strength day${S === 1 ? '' : 's'}: full body each time so every muscle is trained ${S >= 2 ? 'at least twice' : 'once'} a week.`);
  if (sp && !move && !seated && preventionFor(sp).length) why.push(`Injury prevention for ${sp.sport.toLowerCase()}: ${[...new Set(preventionFor(sp).map(([g]) => g.toLowerCase()))].join(', ')} work rotates through the week.`);
  if (!move && !seated && I.issues.length) why.push(`Health and movement notes (${I.issues.join(', ')}) are handled through exercise choice and doses, not a different plan.`);
  if (lifting && level === 'beginner' && days > 4) why.push('Beginner: capped at 4 strength days; the other days are cardio.');
  if (youngAge) why.push('Under 16: every strength session is supervised by you; the other days are active play or their sport.');
  if (ptWhere !== 'Gym' && pt) why.push(`Sessions with you at ${ptWhere === 'Their home' ? 'their home' : ptWhere.toLowerCase()}: exercises use the kit you can bring (dumbbells, kettlebell, bands).`);

  // 4. Cardio days (the days left over) and finishers on strength days.
  // How they do cardio (the kit); the structure (steady, fartlek, intervals...) is chosen per session below.
  const cardioKit = seated ? 'Arm crank or wheelchair pushing.'
    : impactNote(client) ? impactNote(client)
    : move || gentle || R.noFatLoss ? 'Brisk walk, bike or cross-trainer.'
    : R.bmi != null && R.bmi >= 40 ? 'Low impact: bike, cross-trainer, pool or walking; build the minutes before adding intervals.'
    : '';
  const F = frame(L, gentle, hyper);
  const finisherMins = L <= 30 ? 10 : L <= 45 ? 15 : 20;
  // A cardio day uses the session (less a little core and mobility): up to 30 min for cardio beginners, up to 60 min otherwise.
  const cLevel = cardioLevel(client).level;
  const cardioDayMins = Math.max(20, Math.min(cLevel === 'beginner' ? 30 : 60, Math.floor((L - 3 * CBM_MIN) / 5) * 5));
  const cardioDays = Math.min(extra, cardioN);
  let wantFinishers = Math.max(0, cardioN - extra);

  // 5. Build each strength day to fit the session: warm-up, cool-down, core/balance/mobility and any
  //    cardio finisher come off first; then exercises are added in priority order (main lifts first).
  const count = new Map();
  // Athletes: power first while fresh, then the main lifts, then injury-prevention work (two items a day, rotating).
  const prevent = sp && !move && !seated ? preventionFor(sp) : [];
  const prevCount = new Map();
  const upperDay = name => /Upper|Push|Pull|Seated/.test(name) && !/Bench|Strength [AB]/.test(name);
  // Experienced runners already land thousands of times a week: low pogo hops from the start, even as lifting beginners.
  const runnerPogo = mode === 'endurance' && level === 'beginner' && sp.kind !== 'hybrid' && sp.sport !== 'Cycling' && sp.sport !== 'Swimming' && cLevel !== 'beginner' && !avoid.has('pogo-hop');
  const matchDays = mode === 'season' && sp.inSeason ? matchWeekDays(sp, split.days.length) : mode === 'endurance' ? enduranceWeekDays(sp, split.days.length) : [];
  const dayTemplate = (name, k) => {
    // Within 2 days of the next match: no hard eccentric hamstring work (Nordics, Romanian deadlifts).
    const nearMatch = name === 'In-season power' || (matchDays[k] && /MD−[12]\b/.test(matchDays[k].label));
    const rot = sp?.kind === 'rotational';
    let t = DAYS[name].filter(([, slot, kind]) => !(nearMatch && /^hinge/.test(slot)) && !(taper && (kind === 'power' || slot === 'JUMP'))).map(([g, slot, kind]) => [g, slot === 'JUMP' ? (runnerPogo ? ['pogo-hop', 'drop-landing'] : powerSlot(level, rot ? 'upper' : 'jump', I.block)) : slot === 'UPPER' ? powerSlot(level, 'upper') : slot, kind]);
    t = t.filter(([g, slot], i) => !(rot && g === 'Power' && t.findIndex(([g2]) => g2 === 'Power') !== i));
    if (mode === 'season' && !sp.inSeason) {
      const power = upperDay(name) ? [['Power', powerSlot(level, 'upper'), 'power']]
        : [['Power', sp.kind === 'rotational' ? powerSlot(level, 'upper') : level !== 'beginner' && !young18 && k % 2 === 1 ? powerSlot(level, 'oly') : powerSlot(level, 'jump', I.block), 'power']];
      if (sp.season === 'Pre-season' && k < 2 && ['team', 'court'].includes(sp.kind)) power.unshift(['Speed', SPEED.slice(k % 2), 'power']);
      t = [...power, ...t];
    }
    if (prevent.length) {
      // Endurance athletes: one prevention item a day (short sessions); other athletes two.
      const per = mode === 'endurance' && sp.kind !== 'hybrid' ? 1 : mode ? 2 : 1, n = prevent.length;
      const picks = [...new Set(Array.from({ length: n }, (_, j) => (k * per + j) % n))].map(i => prevent[i])
        .filter(([g]) => !(nearMatch && g === 'Hamstrings') && !(g === 'Calves' && t.some(([tg]) => tg === g)) && (prevCount.get(g) || 0) < 2)
        .slice(0, per);
      for (const [g] of picks) prevCount.set(g, (prevCount.get(g) || 0) + 1);
      const at = Math.min(t.length, (t.findIndex(([, , kind]) => kind === 'power') >= 0 ? 1 : 0) + 3);
      t = [...t.slice(0, at), ...picks.map(([g, c]) => [g, c, 'prevention']), ...t.slice(at)];
    }
    return t;
  };
  const finisherOrder = split.days.map((n, k) => k).sort((x, y) => (/Upper|Push|Pull|Seated/.test(split.days[y]) - /Upper|Push|Pull|Seated/.test(split.days[x])) || x - y);
  const finisherAt = new Set(finisherOrder.slice(0, wantFinishers));
  let movedCardio = 0;
  const cardioFirst = (goal === 'fatloss' || goal === 'fitness') && !move && !seated;
  const workouts = split.days.map((name, k) => {
    const withYou = k < pt;
    const nth = (count.get(name) || 0) + 1; count.set(name, nth);
    const repeat = split.days.filter(d => d === name).length > 1;
    // Repeated days (push / pull / legs × 2): a heavy day and a lighter day with different exercises.
    const zone = repeat && goal === 'muscle' ? (nth === 1 ? 'heavy' : 'light') : null;
    const dayKit = withYou ? ptKit : kit;
    let cbm = move ? { core: 1, balance: 2, mobility: 2 } : seated ? { core: 1, balance: 0, mobility: 1 } : { core: L <= 30 || (lifting && L < 75) || (mode === 'endurance' && sp.kind !== 'hybrid') ? 1 : 2, balance: 0, mobility: 0 };
    if (hyper) cbm = { ...cbm, mobility: 0, balance: Math.max(cbm.balance, 1) };
    let cardio = finisherAt.has(k) ? finisherMins : 0;
    // Candidate items in priority order with their doses.
    const used = new Set(), cands = [];
    let hi = 0;
    for (const [gname, slot, kind] of dayTemplate(name, k)) {
      // Accessories rotate to a different variation every other training block.
      const id = pick(slot, { level, avoid, caution, used, withYou: withYou || mode === 'pl', kit: dayKit, offset: nth - 1 + (ACC_SLOTS.has(slot) ? (I.block - 1) % 2 : 0) });
      if (!id) continue;
      used.add(id);
      const ad = kind ? athleticDose(id) : null;
      const d = ad ? { ...ad, role: kind } : { ...(plan.forItem({ ex: id }, heavyEligible(id) ? hi++ : -1) || {}) };
      if (zone && d.role === 'main') Object.assign(d, zone === 'heavy' ? { reps: '6–8', rest: '2–3 min' } : { reps: '10–15', rest: '90 s' });
      if (zone === 'light' && d.role === 'acc') Object.assign(d, { reps: '12–20' });
      // Athletes: the main lifts follow the sport and season (under-18s keep their youth doses).
      const big = d.role === 'main' && heavyEligible(id);
      if (mode === 'pl' && COMP.has(id)) Object.assign(d, { role: 'comp', top: false, sets: '4', reps: '3–5', rest: '3 min', style: 'standard', note: 'Competition lift: weight set by the meet build-up' });
      else if (keepDose) { /* pregnancy, after birth until cleared, or gentle: the goal plan's moderate doses stand */ }
      else if (mode === 'endurance' && !young18 && d.role === 'main') Object.assign(d, big && hi <= 2 ? { top: false, sets: '3', reps: '4–6', rest: '2–3 min', style: 'standard', note: 'Heavy (about 80–85% of max), 2 reps in reserve: strength without bulk' } : { top: false, sets: '2–3', reps: '6–8', rest: '2 min', style: 'standard' });
      else if (mode === 'endurance' && !young18 && d.role === 'acc') Object.assign(d, { sets: '2', reps: '8–12', rest: '60–90 s' });
      else if (mode === 'season' && sp.inSeason && (young18 || level === 'beginner') && d.role === 'main') Object.assign(d, { top: false, sets: '2', note: 'In season: 2 sets, stop well short of failure' });
      else if (mode === 'season' && sp.inSeason && d.role === 'main') Object.assign(d, name === 'In-season power' ? { top: false, sets: '2–3', reps: '3', rest: '2 min', style: 'intent', note: 'Prime: fast and crisp, well short of failure' } : { top: false, sets: '2–3', reps: '3–5', rest: '2–3 min', note: 'Maintenance: heavy but few sets, 2–3 reps in reserve' });
      else if (mode === 'season' && sp.season === 'Off-season' && !young18 && big) Object.assign(d, { reps: '5–8', rest: '2 min' });
      const role = ['power', 'prevention', 'comp'].includes(d.role) ? d.role : d.top ? 'strength' : d.role === 'main' ? 'main' : 'volume';
      // Taper and race week: about half the sets, same weights. After the event: 2 easy sets.
      if (taper) Object.assign(d, taper.phase === 'recovery' ? { sets: '2', note: 'After the event: light, well short of failure' } : { sets: String(Math.max(1, Math.round(Math.max(...(String(d.sets).match(/\d+/g) || [2]).map(Number)) / 2))), note: taper.phase === 'race' ? 'Race week: half the sets, same weight, crisp' : 'Taper: half the sets, same weight' });
      cands.push({ ex: id, group: gname, sets: d.sets, reps: d.reps, rest: d.rest, style: d.style, role, ...(d.note && (kind || role === 'comp' || mode) ? { note: d.note } : {}) });
    }
    const mins = it => itemMinutes({ ex: it.ex, sets: it.sets, reps: it.reps, rest: it.rest, style: it.style });
    let minN = Math.min(cands.length, move || seated || L <= 30 ? 3 : 4);
    const avail = () => L - F.warm - F.cool - (cbm.core + cbm.balance + cbm.mobility) * CBM_MIN - cardio;
    const need = () => cands.slice(0, minN).reduce((t, it) => t + mins(it), 0);
    const floor = move ? { core: 0, balance: 1, mobility: 1 } : { core: 1, balance: 0, mobility: 0 };
    const trimCbm = () => { for (const b of ['mobility', 'core', 'balance']) while (avail() < need() && cbm[b] > floor[b]) cbm[b]--; };
    // Too tight. Fitness and fat-loss goals keep the cardio: trim core/mobility and drop to 3 exercises first.
    // Otherwise the cardio finisher moves to their own sessions first.
    if (avail() < need() && cardio && cardioFirst) { trimCbm(); if (avail() < need() && minN > 3) minN = 3; }
    if (avail() < need() && cardio) { cardio = 0; movedCardio++; }
    trimCbm();
    // Add exercises while they fit (at least the minimum), then use the low end of set ranges if still over.
    const items = []; let t = 0;
    // Taper, race week and recovery: the main exercises only, so the session is shorter, not filled with extras.
    // Endurance athletes: short sessions (6 exercises at most) so the lifting doesn't eat into their training.
    const maxN = mode === 'endurance' && sp.kind !== 'hybrid' ? 6 : Infinity;
    for (const it of cands) { const m = mins(it); if (items.length >= maxN) break; if (items.length < minN || (!taper && t + m <= avail())) { items.push(it); t += m; } }
    if (t > avail()) { for (const it of items) if (/–/.test(String(it.sets))) it.sets = String(lowSets(it.sets)); t = items.reduce((x, it) => x + mins(it), 0); }
    const md = matchDays[k];
    const nm = name === 'In-season full' ? 'Match week: full' : name === 'In-season power' ? 'Match week: power' : repeat ? `${name} ${nth}` : name;
    const when = md ? `Best on ${WEEKDAYS[md.day]} (${md.label}).` : mode === 'season' && sp.inSeason ? (name === 'In-season full' ? '2 days after a match (MD+2).' : '3 days before a match (MD−3); never the day before.') : '';
    return { name: nm, base: name, items, withYou, solo: !withYou, zone, cbm, cardioMins: cardio, budget: avail(), used: t, kit: dayKit, when };
  });

  // 6. Weekly sets per muscle: top up groups below the target and trim groups far above it.
  // (Not for powerlifters, endurance athletes or in-season athletes: their volume is set by the sport.)
  if (!move && !seated && !(mode && !(mode === 'season' && sp.season === 'Off-season'))) {
    const tgt = weeklyTarget(client), lo = tgt.lo, cap = Math.round(tgt.hi * 1.5);
    const vol = () => { const v = Object.fromEntries(GROUPS.map(g => [g, 0])); for (const w of workouts) for (const it of w.items) for (const [g, x] of muscleWeights(it.ex)) v[g] += topSets(it.sets) * x; return v; };
    const fitsDay = (w, g) => UPPER_G.has(g) ? /Upper|Push|Pull|Full/.test(w.base) : /Lower|Legs|Full/.test(w.base);
    const added = [], trimmed = [];
    const stuck = new Set();
    for (let pass = 0; pass < 24; pass++) {
      const v = vol();
      const short = GROUPS.filter(g => g !== 'Core' && TOP_UP[g] && v[g] < lo && !stuck.has(g)).sort((x, y) => v[x] - v[y])[0];
      if (!short) break;
      let done = false;
      // Swap an accessory for a muscle already above target for one that trains the short muscle.
      const overG = new Set(GROUPS.filter(g => v[g] > tgt.hi));
      for (const w of workouts.filter(x => fitsDay(x, short))) {
        const k = w.items.findIndex(x => x.role === 'volume' && !x.swapped && [...muscleWeights(x.ex)].filter(([, wt]) => wt === 1).every(([g]) => overG.has(g)) && muscleWeights(x.ex).size);
        if (k < 0) continue;
        const usedIds = new Set(w.items.map(x => x.ex));
        const id = (TOP_UP[short] || []).find(x => EX[x] && !usedIds.has(x) && !avoid.has(x) && !caution.has(x) && fitsLevel(x, level) && (!w.kit || (w.kit.includes(EX[x].equipment) && !NEEDS_BAR.has(x))));
        if (!id) continue;
        const old = w.items[k], d = plan.forItem({ ex: id }, -1) || {};
        const it = { ex: id, group: short, sets: old.sets, reps: d.reps, rest: d.rest, style: d.style, role: 'volume', swapped: true };
        w.used += itemMinutes(it) - itemMinutes(old); w.items[k] = it;
        added.push(`${EX[id].name} for ${short.toLowerCase()} in place of ${EX[old.ex].name}`); done = true; break;
      }
      // An extra set on an accessory that already trains it, on a day with time to spare.
      if (!done) for (const w of workouts) {
        const spare = w.budget - w.used;
        const it = w.items.find(x => x.role === 'volume' && muscleWeights(x.ex).get(short) === 1 && topSets(x.sets) < 4);
        if (it && spare >= 2) { const before = itemMinutes(it); it.sets = String(topSets(it.sets) + 1); w.used += itemMinutes(it) - before; done = true; break; }
      }
      // Or a new exercise for it.
      if (!done) for (const w of workouts.filter(x => fitsDay(x, short)).sort((x, y) => (y.budget - y.used) - (x.budget - x.used))) {
        const used = new Set(w.items.map(x => x.ex));
        const id = (TOP_UP[short] || []).find(x => EX[x] && !used.has(x) && !avoid.has(x) && !caution.has(x) && fitsLevel(x, level) && (!w.kit || (w.kit.includes(EX[x].equipment) && !NEEDS_BAR.has(x))));
        if (!id) continue;
        const d = plan.forItem({ ex: id }, -1) || {};
        const it = { ex: id, group: short, sets: d.sets, reps: d.reps, rest: d.rest, style: d.style, role: 'volume', swapped: true };
        if (w.budget - w.used < itemMinutes(it)) continue;
        w.items.push(it); w.used += itemMinutes(it); added.push(`${EX[id].name} (${short.toLowerCase()})`); done = true; break;
      }
      // Or move a set across: one fewer on an accessory for a muscle above target, one more for the short muscle.
      if (!done) for (const w of workouts) {
        const to = w.items.find(x => muscleWeights(x.ex).get(short) === 1 && x.role === 'volume' && topSets(x.sets) < 4);
        const from = w.items.find(x => x !== to && x.role === 'volume' && topSets(x.sets) > 2 && [...muscleWeights(x.ex)].filter(([, wt]) => wt === 1).every(([g]) => v[g] > tgt.hi) && muscleWeights(x.ex).size);
        if (!to || !from) continue;
        from.sets = String(topSets(from.sets) - 1); to.sets = String(topSets(to.sets) + 1); trimmed.push(`${[...muscleWeights(from.ex)].find(([, wt]) => wt === 1)[0].toLowerCase()}`); done = true; break;
      }
      if (!done) stuck.add(short);
    }
    for (let pass = 0; pass < 20; pass++) {
      const v = vol(), over = GROUPS.find(g => v[g] > cap);
      if (!over) break;
      const hits = x => muscleWeights(x.ex).get(over) === 1;
      const it = workouts.flatMap(w => w.items.filter(x => hits(x) && x.role === 'volume' && topSets(x.sets) > 2).map(x => ({ w, x })))[0]
        || workouts.flatMap(w => w.items.filter(x => hits(x) && x.role === 'main' && topSets(x.sets) > 3).map(x => ({ w, x })))[0];
      if (!it) break;
      it.x.sets = String(topSets(it.x.sets) - 1); trimmed.push(over.toLowerCase());
    }
    const v = vol();
    const low = GROUPS.filter(g => g !== 'Core' && TOP_UP[g] && v[g] < lo);
    why.push(`Weekly sets per muscle aimed at ${lo}–${tgt.hi}${added.length ? `; added ${added.join(', ')}` : ''}${trimmed.length ? `; fewer sets for ${[...new Set(trimmed)].join(', ')}` : ''}${low.length ? `; still short for ${low.map(g => g.toLowerCase()).join(', ')} in ${L}-minute sessions` : ''}.`);
  }

  // 7. Group the items, and add the cardio days.
  const out = workouts.map(w => {
    const groups = [];
    for (const it of w.items) { const g = groups.at(-1)?.name === it.group ? groups.at(-1) : (groups.push({ name: it.group, items: [] }), groups.at(-1)); const { group, swapped, ...rest } = it; g.items.push(rest); }
    return { name: w.name, groups, withYou: w.withYou, solo: w.solo, cbm: w.cbm, ...(w.zone ? { zone: w.zone, note: w.zone === 'heavy' ? 'Heavier day: 6–8 reps on main lifts' : 'Lighter day: 10–15 reps, different exercises' } : {}), ...(w.when ? { note: w.when } : {}), ...(w.cardioMins ? { cardio: { mins: w.cardioMins, finisher: true } } : {}), est: Math.round(F.warm + F.cool + w.used + (w.cbm.core + w.cbm.balance + w.cbm.mobility) * CBM_MIN + w.cardioMins) };
  });
  for (let k = 0; k < extra; k++) {
    const withYou = S + k < pt;
    if (youngAge) { out.push({ name: extra > 1 ? `Active play ${k + 1}` : 'Active play', groups: [], cardioDay: true, withYou: false, solo: true, cardio: { mins: 45, how: 'Their sport, a game or active play: running, jumping, throwing and catching' }, cbm: { core: 0, balance: 0, mobility: 0 } }); continue; }
    const isCardio = k < cardioDays;
    if (!isCardio && (mode === 'endurance' || (mode && sp.plays))) {
      out.push({ name: `${sp.sport.split(' /')[0]}${extra - cardioDays > 1 ? ` ${k - cardioDays + 1}` : ''}`, groups: [], cardioDay: true, sportDay: true, withYou: false, solo: true,
        cardio: { mins: Math.min(90, sp.hours ? Math.round(sp.hours * 60 / Math.max(1, extra - cardioDays) / 5) * 5 : 60), how: `${mode === 'endurance' ? 'Their own training plan. Keep easy days easy; strength goes on hard days or after an easy one' : 'Their own team, club or sport training'}${sp.hours ? ` (about ${sp.hours} h a week in total)` : ''}${sp.matchDays.length ? `; matches ${sp.matchDays.map(d => WEEKDAYS[d]).join(' and ')}` : ''}.` }, cbm: { core: 0, balance: 0, mobility: 1 } });
      continue;
    }
    out.push({ name: isCardio ? (cardioDays > 1 ? `Cardio ${k + 1}` : 'Cardio') : (extra - cardioDays > 1 ? `Active recovery ${k - cardioDays + 1}` : 'Active recovery'), groups: [], cardioDay: true, withYou, solo: !withYou,
      cardio: isCardio ? { mins: cardioDayMins } : { mins: 20, method: 'recovery', how: 'Easy walk, swim or bike, plus mobility (RPE 2–3)' }, cbm: { core: 1, balance: move ? 1 : 0, mobility: seated || hyper ? (hyper ? 0 : 1) : 2 } });
  }
  // Choose each cardio session's structure for the week: mostly easy, one or two harder sessions.
  const slots = [...out.filter(w => w.cardioDay && w.cardio && !w.cardio.method && !w.sportDay && !youngAge), ...out.filter(w => !w.cardioDay && w.cardio)];
  const runner = wantsRun(client, sp);
  const methods = cardioWeek(client, slots.map(w => ({ kind: w.cardioDay ? 'day' : 'finisher', mins: w.cardio.mins })), goal, { run: runner });
  slots.forEach((w, i) => {
    w.cardio.method = methods[i];
    const plan = cardioSession(methods[i], w.cardio.mins, { finisher: !w.cardioDay });
    w.cardio.how = methods[i] === 'run-walk' ? 'Run–walk ladder: the stage is set from their last sessions' : plan.summary;
    if (methods[i] === 'run-walk' && w.cardioDay) w.cardio.mins = Math.max(w.cardio.mins, plan.mins);
    if (cardioKit) w.cardio.kit = cardioKit;
  });
  if (runner && !mode && sp?.endurance) why.push(`${sp.sport} at ${sp.km != null ? `${sp.km} km` : `${sp.hours} h`} a week: treated as building up to running rather than as an established runner, so cardio is planned here and there is no runner's strength plan yet.`);
  if (runner && methods.includes('run-walk')) why.push('Building up to running: run–walk sessions that move up a stage after 2 comfortable sessions (RPE 6 or less, no pain), towards 30 minutes of continuous running.');
  else if (runner && !cardioNotAdvised(CARDIO_BY_ID['run-walk'], client)) why.push('Building up to running: no cardio day in this plan, so add run–walk sessions on 2–3 other days (plan them as a workout with a cardio item so the stage moves up as they log them).');
  else if (runner) { const why2 = cardioNotAdvised(CARDIO_BY_ID['run-walk'], client); if (why2) why.push(`Running goal noted, but no run–walk yet: ${why2.charAt(0).toLowerCase() + why2.slice(1)}.`); }
  // Cardio actually scheduled, and the rest as walks on other days.
  const finishers = out.filter(w => !w.cardioDay && w.cardio).length;
  const scheduled = cardioDays + finishers, short = cardioN - scheduled;
  if (cardioN) why.push(`Cardio ${cardioN}× a week for ${all.includes('fatloss') ? 'fat loss' : all.includes('fitness') ? 'fitness' : 'heart health'}: ${[cardioDays ? `${cardioDays} cardio day${cardioDays === 1 ? '' : 's'} (${cardioDayMins} min)` : '', finishers ? `${finishers} × ${finisherMins} min after strength` : '', short > 0 ? `plus ${short} on their own on other days (below)` : ''].filter(Boolean).join(', ')}.${methods.length ? ` ${cardioMix(methods, cLevel === 'beginner')}` : ''}${cardioKit ? ` ${cardioKit}` : ''}`);
  // Cardio that didn't fit into a training day: planned as their own sessions on other days, not dropped.
  const ownRun = runner && !methods.includes('run-walk') && !cardioNotAdvised(CARDIO_BY_ID['run-walk'], client);
  const ownCardio = short > 0 && !youngAge ? { sessions: short, mins: ownRun ? 30 : cLevel === 'beginner' ? 20 : 30, method: ownRun ? 'run-walk' : 'steady',
    how: `${short} × ${ownRun ? 'run–walk (their current stage)' : `${cLevel === 'beginner' ? '20–30' : '30'} min steady cardio (brisk walk, bike, swim or a machine; RPE 4–5)`} on days without a workout${cardioKit ? `. ${cardioKit}` : ''}` } : null;
  if (methods.length && R.referral.length) why.push(`Cardio kept steady for ${R.referral.join(', ')}: anything harder only if their healthcare team advises it${R.ids.includes('longcovid') ? '. Agree pacing with their long COVID service, and note how they feel a day or two after each session' : ''}.`);
  if (sp && /run|marathon|triathlon|athletics|hyrox|parkrun/i.test(sp.sport) && R.ids.includes('postnatal') && !R.postnatalOk) why.push('After birth: no running yet. Return to running is usually from about 12 weeks after a pelvic health check; until then their own sessions are walking, cycling, cross-trainer or swimming. Refer to a pelvic health physio.');
  if (movedCardio) fitNotes.push(`cardio moved off ${movedCardio} strength day${movedCardio === 1 ? '' : 's'} to their own sessions to fit ${L} minutes`);
  if (move) why.push('Also aim for a daily walk: about 150 minutes of moderate activity a week in total.');
  if (hyper) why.push('Hypermobility: mobility work replaced by control through the range (slow lowering, end-range holds, balance); no static stretching.');
  // Conditions outside Level 3 scope: built only after clearance, and checked against their healthcare team's guidance.
  if (R.referral.length) why.unshift(`Cleared for ${R.referral.join(', ')}${client.health?.values?.clearance === 'Obtained with restrictions' ? ' with restrictions' : ''}. This is a general starting plan, not a clinical one: check every exercise and dose against their healthcare team's guidance${client.health?.values?.teamGuidance ? ` ("${client.health.values.teamGuidance.trim()}")` : ' (record it on the Health page)'} and change anything that doesn't fit.`);
  if (own && !youngAge && mode === 'pl') why.push('On their own: the competition lifts stay on the barbell; train with a spotter or safety bars set, and leave the heaviest singles for sessions with you.');
  else if (own && !youngAge && !(mode && sp.plays)) why.push(`On their own: ${kit ? `${I.where.toLowerCase()} versions` : 'machines and dumbbells rather than barbell lifts'}${level === 'advanced' ? '' : ' so they can train safely without you'}.`);
  const over = out.filter(w => w.est > L + 3);
  why.push(`Each session is built to fit ${L} minutes (${F.warm} min warm-up, ${Math.round(F.cool)} min cool-down${fitNotes.length ? '; ' + fitNotes.join('; ') : ''})${over.length ? `; ${over.map(w => w.name).join(', ')} still run${over.length === 1 ? 's' : ''} about ${Math.max(...over.map(w => w.est))} min` : ''}.`);

  const name = mode === 'pl' && sp.weeksOut != null && sp.weeksOut >= 0 ? `Powerlifting: meet prep (${sp.weeksOut} week${sp.weeksOut === 1 ? '' : 's'} out)` : `${split.name}${cardioN ? ' + cardio' : ''}`;
  return {
    id: 'auto', auto: true, template: seated ? 'seated' : move ? 'move' : `s${S}-${split.days[0]}`, name, by: 'PT Coach (automatic)', level: LV.includes(level) ? level[0].toUpperCase() + level.slice(1) : level,
    goal: GOAL_WORD[goal] || goal, frequency: `${days} days a week`, split: split.name, why, inputs: I,
    description: why.join(' '),
    warmup: { mins: F.warm, dynamic: 3, note: seated ? 'Seated warm-up: arm crank or wheeling, shoulder circles, band pull-aparts' : move || gentle ? 'Gentle RAMP warm-up: longer raise, supported, no jumping' : 'RAMP warm-up matched to the day' },
    finish: { cooldown: F.cooldown, statics: F.statics, note: `${F.cooldown} min cool-down${F.statics ? `, ${F.statics} static stretches` : ', no static stretching'}` },
    workouts: out,
    ...(ownCardio ? { ownCardio } : {}),
  };
}

/* ---------- keeping it up to date ---------- */
const sig = r => JSON.stringify([r.name, r.workouts]);
const LABEL = { sport: 'sport, season or event', block: 'training block', goal: 'main goal', side: 'side goals', days: 'days a week', pt: 'days with you', level: 'level', where: 'where they train', length: 'session length', older: 'age', issues: 'movement problems' };
const show = v => Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : v === true ? 'yes' : v === false ? 'no' : String(v);

/**
 * Rebuild an automatic programme if anything it depends on changed.
 * Returns the new programme (or null if nothing changed). Manual routines are left alone.
 */
export function refreshProgramme(client) {
  const p = client.programme;
  if (p && !p.auto) return null;
  if (!client.goal?.primary) return null;
  // On hold until screening and clearance are in place: remove an automatic plan if one was built.
  if (planHold(client).length) return p ? { clear: true } : null;
  const r = buildProgramme(client), key = sig(r);
  if (p && p.key === key) return null;
  const now = new Date().toISOString();
  const was = p?.routine?.inputs || {};
  const changes = p ? Object.keys(LABEL).filter(k => show(was[k]) !== show(r.inputs[k])).map(k => `${LABEL[k]} ${show(was[k])} → ${show(r.inputs[k])}`) : [];
  const keep = p && p.routine.template === r.template && p.routine.workouts.length === r.workouts.length;
  return { routine: r, auto: true, key, assigned: keep ? p.assigned : now, startIndex: 0, updated: now, change: p ? (changes.length ? `Updated: ${changes.join('; ')}.` : 'Updated for changes in health or exercise choices.') : null };
}

/** One line on the week's cardio mix, e.g. "Mostly easy (steady state, fartlek); 1 harder session (long intervals)." */
function cardioMix(ids, beginner) {
  const name = id => CARDIO_BY_ID[id].name.replace(/ \(.*\)$/, '').toLowerCase();
  const easy = [...new Set(ids.filter(id => !CARDIO_BY_ID[id].hard).map(name))], hard = ids.filter(id => CARDIO_BY_ID[id].hard);
  return hard.length ? `${easy.length ? `Mostly easy (${easy.join(', ')}); ` : ''}${hard.length} harder session${hard.length > 1 ? 's' : ''} (${[...new Set(hard.map(name))].join(', ')}) a week, rotated each block.`
    : `All easy to moderate (${easy.join(', ')})${beginner ? ': build the base before harder intervals' : ': their health screen keeps cardio at a conversational effort'}.`;
}
