// Training systems (how sets, reps and exercises are arranged) and the logic
// that picks the right ones for a client from their experience, goal,
// schedule and health screen.
import { EXERCISES } from './exercises.js';
import { conditionIds, screening, riskProfile } from './screening.js';
import { ageFrom } from '../ui.js';
import { strengthStandard } from './strength.js';
import { POWER, athleticDose, sportProfile } from './sport.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

export const LEVELS = ['beginner', 'intermediate', 'advanced'];
export const LEVEL_LABEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const rank = l => LEVELS.indexOf(l);

/** Base dose for each goal, used by straight sets and as the starting point for other methods. */
export const BASE = {
  strength: { sets: '4', reps: '4–6', rest: '2–3 min' },
  muscle: { sets: '3', reps: '8–12', rest: '2 min' },
  fatloss: { sets: '3', reps: '8–12', rest: '60–90 s' },
  fitness: { sets: '3', reps: '10–12', rest: '60 s' },
  health: { sets: '3', reps: '10–12', rest: '60 s' },
  mobility: { sets: '2', reps: '10–12', rest: '60–90 s' },
  ageing: { sets: '2', reps: '10–12', rest: '60–90 s' },
  sport: { sets: '4', reps: '3–6', rest: '2–3 min' },
};
export const baseFor = goal => BASE[goal] || BASE.health;

/* ---------- Rep styles (how each rep is performed) ---------- */
export const REP_STYLES = {
  standard: { name: 'Controlled', cue: 'About 1–2 s up, 2 s down, full range' },
  eccentric: { name: 'Eccentric focus', cue: 'Lower over 3–4 s, lift normally: more tension for muscle growth' },
  intent: { name: 'Drive with intent', cue: 'Lower under control (2–3 s), then drive up as fast as you can: the bar may move slowly, but the intent is speed' },
  pause: { name: 'Pause reps', cue: '1–2 s pause at the hardest point (e.g. bottom of the squat), then drive up' },
  explosive: { name: 'Explosive', cue: 'Lift as fast as possible with good form, lower in 2 s' },
  steady: { name: 'Steady rhythm', cue: 'Smooth, continuous reps without stopping; breathe out on the effort' },
  slow: { name: 'Slow tempo 3-1-3', cue: '3 s down, 1 s hold at end range, 3 s up: control and range' },
  rise: { name: 'Up quick, down slow', cue: 'Stand or push up briskly, lower slowly over 3 s: everyday power' },
  isometric: { name: 'Isometric hold', cue: 'Hold the hardest position for 20–40 s, breathing throughout' },
};

/* ---------- Goal prescriptions ----------
   main: compound lifts (squat, hinge, lunge, push, pull)
   acc:  accessories (isolation, core, carries, conditioning) */
export const GOAL_RX = {
  strength: { main: { sets: '4', reps: '4–6', rest: '2–3 min' }, acc: { sets: '3', reps: '6–10', rest: '90 s' }, style: 'intent', accStyle: 'standard',
    why: 'Heavy, low-rep sets with long rest so each set is high quality.', methods: ['pyramid-down', 'pyramid-up', 'superset-ant', 'cluster', 'negatives'] },
  muscle: { main: { sets: '3–4', reps: '8–12', rest: '2 min' }, acc: { sets: '3', reps: '10–15', rest: '60 s' }, style: 'eccentric', accStyle: 'eccentric',
    why: 'Moderate loads for 8–12 reps; about 2 min rest on big lifts so every set stays productive, shorter on accessories; slow lowering adds time under tension.', methods: ['pyramid-up', 'superset-same', 'post-exhaust', 'drop', 'rest-pause', 'trisets'] },
  fatloss: { main: { sets: '3', reps: '8–12', rest: '60–90 s' }, acc: { sets: '2–3', reps: '12–15', rest: '30–45 s' }, style: 'standard', accStyle: 'steady',
    why: 'Diet drives fat loss; training keeps the muscle. Moderate-heavy main lifts (8–12) hold on to muscle, then lighter, quicker accessories and a conditioning finisher raise the work rate.', methods: ['superset-ant', 'circuit', 'giant'] },
  fitness: { main: { sets: '2–3', reps: '15–20', rest: '30–45 s' }, acc: { sets: '2–3', reps: '15–20', rest: '30 s' }, style: 'steady', accStyle: 'steady',
    why: 'Muscular endurance: high reps, little rest, exercises paired back to back.', methods: ['circuit', 'superset-ant', 'giant'] },
  health: { main: { sets: '2–3', reps: '10–12', rest: '60 s' }, acc: { sets: '2', reps: '12–15', rest: '60 s' }, style: 'standard', accStyle: 'standard',
    why: 'Moderate, sustainable work that leaves them feeling good.', methods: ['straight', 'circuit', 'superset-ant'] },
  mobility: { main: { sets: '2', reps: '10–12', rest: '60 s' }, acc: { sets: '2', reps: '12–15', rest: '45 s' }, style: 'slow', accStyle: 'slow',
    why: 'Light loads through a full, controlled range of motion.', methods: ['straight', 'superset-ant'] },
  ageing: { main: { sets: '2–3', reps: '8–12', rest: '90 s' }, acc: { sets: '2', reps: '10–12', rest: '60 s' }, style: 'rise', accStyle: 'standard',
    why: 'Leg strength and power for everyday life: get up quickly, lower slowly.', methods: ['straight', 'circuit'] },
  sport: { main: { sets: '4', reps: '3–5', rest: '2–3 min' }, acc: { sets: '3', reps: '6–8', rest: '90 s' }, style: 'explosive', accStyle: 'standard',
    why: 'Heavy and fast: low reps, full recovery, every rep moved with intent.', methods: ['complex', 'pyramid-down', 'superset-ant'] },
};
const TIMED = { Core: '20–40 s or 10–12', Carry: '20–30 m', Conditioning: '30–40 s' };
const GOAL_NAME = { strength: 'strength', muscle: 'muscle gain', fatloss: 'fat loss', fitness: 'fitness and stamina', health: 'health', mobility: 'mobility', ageing: 'healthy ageing', sport: 'sport performance' };

/**
 * How this client's exercises should be dosed, from the main goal, side
 * goals, training level and health. `forItem(m, i)` gives one exercise's
 * {sets, reps, rest, style, role}; i = its index among the compound lifts.
 */
export function goalPlan(client, level) {
  const ids = conditionIds(client);
  const risk = client ? riskProfile(client) : null;
  const notes = [];
  let primary = GOAL_RX[client?.goal?.primary] ? client.goal.primary : 'health';
  // No weight-loss work with an eating disorder or a BMI under 18.5.
  if (risk?.noFatLoss && primary === 'fatloss') { primary = 'health'; notes.push('Fat-loss goal set aside (eating disorder or underweight): built for health and strength, no conditioning finishers.'); }
  const side = (client?.goal?.secondary || []).filter(g => GOAL_RX[g] && g !== primary && !(risk?.noFatLoss && ['fatloss', 'fitness'].includes(g)));
  const P = GOAL_RX[primary];
  let main = { ...P.main }, acc = { ...P.acc }, style = P.style, accStyle = P.accStyle, top = null, finisher = null;

  // A strength / power side goal: first main lift is a heavy one.
  const heavy = side.find(g => g === 'strength' || g === 'sport');
  if (heavy && !['strength', 'sport'].includes(primary)) { top = { goal: heavy, ...GOAL_RX[heavy].main, style: GOAL_RX[heavy].style }; notes.push(`Side goal ${GOAL_NAME[heavy]}: first main lift is heavy (${top.sets} × ${top.reps}, rest ${top.rest}).`); }
  // Another side goal shapes the accessories.
  const accGoal = side.find(g => g !== heavy && !['fatloss', 'fitness'].includes(g)) || (['strength', 'sport'].includes(primary) && side.includes('muscle') ? 'muscle' : null);
  if (accGoal) { acc = { ...GOAL_RX[accGoal].acc }; accStyle = GOAL_RX[accGoal].accStyle; notes.push(`Side goal ${GOAL_NAME[accGoal]}: accessories ${acc.sets} × ${acc.reps}, ${REP_STYLES[accStyle].name.toLowerCase()}.`); }
  // Conditioning side goals: shorter accessory rest, pair them, add a finisher.
  const cond = side.find(g => g === 'fatloss' || g === 'fitness');
  if (primary === 'fatloss') finisher = 'Finish with 8–12 min of intervals or a short circuit.';
  if (cond) { acc.rest = '30–45 s'; finisher = `Finish with 6–10 min of intervals or a short circuit for ${GOAL_NAME[cond]}.`; notes.push(`Side goal ${GOAL_NAME[cond]}: shorter rest on accessories and a conditioning finisher; pair accessories as supersets.`); }

  // Level and health limits.
  if (level === 'beginner' && /^[1-7]–/.test(main.reps)) { main = { sets: '3', reps: '8–10', rest: '90 s–2 min' }; notes.push('Beginner: 8–10 reps on main lifts while technique is learned.'); if (top) top = { ...top, sets: '3', reps: '6–8' }; }
  const has = list => list.some(id => ids.includes(id));
  if (has(['hypertension', 'heart', 'betablockers', 'stroke'])) {
    for (const d of [main, top].filter(Boolean)) if (/^[1-5]–/.test(d.reps)) { d.reps = '6–10'; }
    if (style === 'pause') style = 'standard';
    if (top?.style === 'pause' || top?.style === 'isometric') top.style = 'standard';
    notes.push('Blood pressure / heart: no very heavy sets, keep 2–3 reps in reserve and keep breathing (no breath-holding).');
  }
  if (has(['pregnant']) || (has(['postnatal']) && !risk?.postnatalOk)) {
    for (const d of [main, acc, top].filter(Boolean)) if (/^[1-7]–/.test(d.reps)) d.reps = '10–12';
    notes.push('Pregnancy / postnatal: moderate loads, nothing to failure.');
  } else if (has(['postnatal'])) {
    for (const d of [main, top].filter(Boolean)) if (/^[1-5]–/.test(d.reps)) d.reps = '6–10';
    notes.push('Postnatal, 12+ weeks and cleared: back to normal training with conservative loads, nothing to failure; a return-to-running screen (e.g. hopping, single-leg tests, no leaking) before running or jumping.');
  }
  const noJump = has(['osteoporosis', 'pregnant', 'kneereplacement', 'hipreplacement', 'recentinjury', 'older']) || (has(['postnatal']) && !risk?.postnatalOk);
  if (noJump) {
    if (style === 'explosive') style = 'rise';
    if (accStyle === 'explosive') accStyle = 'rise';
    if (top?.style === 'explosive') top.style = 'rise';
  }
  if (has(['knee', 'osteoarthritis', 'backpain'])) notes.push('Sore joints: use a controlled tempo and a pain-free range; isometric holds are a good option on bad days.');
  if (has(['young'])) { for (const d of [main, top].filter(Boolean)) { if (/^[1-7]–/.test(d.reps)) d.reps = '8–12'; d.sets = '2–3'; d.rest = '90 s–2 min'; } if (/^[1-7]–/.test(acc.reps)) acc = { ...acc, reps: '10–15' }; top = null; if (style === 'explosive') style = 'standard'; notes.push('Under 18: technique first, 2–3 × 8–12 at a weight they control, no maximal lifts; jumping and landing skills in the warm-up.'); }
  // Hypermobility: control through the range rather than more range.
  if (has(['hypermobility'])) { if (style === 'slow') style = 'eccentric'; if (accStyle === 'slow') accStyle = 'standard'; notes.push('Hypermobility: strength and control through the range, slow lowering, stop just short of lockout; no stretching for more range.'); }

  // Neurological conditions: slow, controlled reps at moderate loads (fast or heavy efforts can trigger spasticity or freezing).
  if (has(['cerebralpalsy', 'ms', 'parkinsons', 'stroke'])) {
    for (const d of [main, top].filter(Boolean)) if (/^[1-5]–/.test(d.reps)) { d.reps = '6–12'; d.sets = '2–3'; d.rest = '2 min'; }
    top = null; style = 'standard'; if (['explosive', 'intent', 'eccentric'].includes(accStyle)) accStyle = 'standard';
    notes.push('Neurological condition: controlled reps at moderate loads, no fast or maximal efforts.');
  }
  if (risk?.noFatLoss) finisher = null;
  // Endurance athletes training for their sport: the same heavy, low-rep strength as their programme, no circuits or finishers.
  const spE = client ? sportProfile(client) : null;
  let why = P.why, methodsE = null;
  if (spE?.endurance && (spE.plays || (spE.km == null && spE.hours == null)) && !has(['pregnant', 'young']) && !(has(['postnatal']) && !risk?.postnatalOk)) {
    main = level === 'beginner' ? { sets: '2–3', reps: '6–8', rest: '2 min' } : { sets: '3', reps: '4–6', rest: '2–3 min' };
    acc = { sets: '2', reps: '8–12', rest: '60–90 s' }; style = 'standard'; accStyle = 'standard'; top = null; finisher = null;
    why = `Strength for ${spE.sport.toLowerCase()}: heavy, low-rep lifts with full rest and no circuits; their own training covers the fitness.`;
    methodsE = ['straight'];
    notes.push(`${spE.sport}: ${main.sets} × ${main.reps} on the main lifts${level === 'beginner' ? ' while they learn them, heavier (4–6) later' : ''}, accessories 2 × 8–12, no conditioning finishers.`);
  }

  const sideMethods = side.flatMap(g => GOAL_RX[g].methods.slice(0, 2));
  const methods = [...new Set([...P.methods, ...sideMethods])];

  // Heavy goals: lifts after the first two big ones, and single-leg lifts, get a moderate dose.
  const heavyGoal = /^[1-6]–/.test(main.reps);
  const second = heavyGoal ? { sets: '3', reps: '6–10', rest: '90 s–2 min' } : primary === 'muscle' ? { sets: '3', reps: '10–12', rest: '90 s' } : main;
  const sp = client ? sportProfile(client) : null;
  const styleFor = (e, st) => st === 'explosive' && !BALLISTIC.has(e.id) ? 'intent' : st;
  const forItem = (m, i) => {
    const e = EX[m.ex]; if (!e) return null;
    const compound = COMPOUND.has(e.pattern);
    // Jumps, throws, sprints and Olympic-lift derivatives for athletes: low reps, fast, full rest.
    if ((POWER.has(e.id) && (sp || ['sport', 'strength'].includes(primary))) || ATH_ONLY.has(e.id)) { const a = athleticDose(e.id); if (a) return { role: 'power', sets: a.sets, reps: a.reps, rest: a.rest, style: a.style, note: a.note }; }
    // Face pulls, reverse flys and pullovers are small-muscle work: accessory dose.
    if (ACC_PULL.has(e.id)) return { role: 'acc', sets: '2–3', reps: '12–20', rest: '45–60 s', style: 'standard' };
    if (compound && i === 0 && top && heavyEligible(e.id)) return { role: 'main', top: true, sets: top.sets, reps: top.reps, rest: top.rest, style: styleFor(e, top.style), note: `Heavy lift for ${GOAL_NAME[top.goal]}` };
    // Back pain: no heavy hinges; moderate reps, controlled.
    if (compound && e.pattern === 'Hinge' && has(['backpain']) && heavyGoal) return { role: 'main', ...second, style: 'standard' };
    if (compound && heavyEligible(e.id) && i >= 0 && i < 2) return { role: 'main', top: i === 0 && ['strength', 'sport'].includes(primary) && level !== 'beginner', ...main, style: styleFor(e, style) };
    // Single-leg, bodyweight hip and later compound lifts: moderate reps, controlled.
    if (compound) return { role: 'main', ...second, style: heavyGoal ? 'standard' : styleFor(e, style) };
    const d = { role: 'acc', ...acc, style: accStyle };
    // Heavy goals: small-muscle isolation work stays at 8–12 (low reps there add joint stress, not strength).
    if (heavyGoal && e.pattern === 'Isolation' && /^[1-7]–/.test(d.reps)) Object.assign(d, { reps: '8–12', rest: '60–90 s', style: 'standard' });
    if (e.pattern === 'Balance') return { role: 'acc', sets: '2–3', reps: '20–30 s each side', rest: '30 s', style: 'standard' };
    if (e.pattern === 'Mobility') return { role: 'acc', sets: '2', reps: '8–10 slow reps', rest: '30 s', style: 'slow' };
    if (TIMED[e.pattern]) { d.reps = TIMED[e.pattern]; if (e.pattern !== 'Core') d.style = 'steady'; else if (d.style === 'explosive' || d.style === 'eccentric') d.style = 'standard'; }
    return d;
  };
  return { primary, side, main, acc, style, accStyle, top, finisher, notes, methods: methodsE || methods, why, sets: main.sets, reps: main.reps, rest: main.rest, forItem };
}

/** Dose every exercise in a list for the client's goals (sets, reps, rest, rep style). */
export function prescribeGoal(list, plan) {
  let ci = 0;
  for (const m of list) {
    if (m.block) continue;
    const d = isLift(m) ? plan.forItem(m, heavyEligible(m.ex) ? ci++ : -1) : null;
    if (d) Object.assign(m, { sets: d.sets, reps: d.reps, rest: d.rest, style: d.style });
  }
}

/* ---------- exercise helpers ---------- */
const COMPOUND = new Set(['Squat', 'Lunge', 'Hinge', 'Push', 'Pull']);
// Pull-pattern exercises for small muscles: dosed as accessories.
const ACC_PULL = new Set(['face-pull', 'reverse-fly', 'db-pullover']);
// Injury-prevention exercises that always get their own dose.
const ATH_ONLY = new Set(['nordic-curl', 'copenhagen-short', 'neck-isometric']);
// Exercises meant to be moved fast (jumps, swings, throws): the only ones given an "explosive" style.
const BALLISTIC = new Set([...POWER, 'squat-jump', 'kb-swing', 'med-ball-rotational-throw', 'med-ball-slam', 'box-jump', 'lateral-hop-stick', 'jump-squat', 'broad-jump', 'push-press', 'power-clean', 'hang-clean']);
/** A stable, two-footed lift that can take a heavy main-lift dose (not single-leg, not bodyweight hip work, not small pulls). */
export function heavyEligible(id) {
  const e = EX[id]; if (!e || !COMPOUND.has(e.pattern) || ACC_PULL.has(id)) return false;
  if (e.pattern === 'Lunge' || /single-leg|step-up|split-squat|pistol/.test(id)) return false;
  if (e.equipment === 'Bodyweight' || ['goblet-squat', 'raised-kb-deadlift', 'row-db'].includes(id)) return false;   // load limited by a dumbbell or body weight
  return !BALLISTIC.has(id);
}
const isLift = m => m.type !== 'cardio' && EX[m.ex];
const isCompound = m => isLift(m) && COMPOUND.has(EX[m.ex].pattern);
const isIsolation = m => isLift(m) && EX[m.ex].pattern === 'Isolation';
// Resistance exercises that can take intensity techniques (not core, balance, mobility, carries or conditioning).
const NOT_LOADED = new Set(['Core', 'Balance', 'Mobility', 'Carry', 'Conditioning']);
const isLoaded = m => isLift(m) && !NOT_LOADED.has(EX[m.ex].pattern);
const area = m => EX[m.ex]?.categories[0] || '';
const sameMuscle = (a, x) => area(a) && area(a) === area(x) && role(a) === role(x);
const UPPER = ['Chest', 'Back', 'Shoulders', 'Arms'], LOWER = ['Quads', 'Hamstrings', 'Calves'];
const half = m => UPPER.includes(area(m)) ? 'upper' : LOWER.includes(area(m)) ? 'lower' : 'other';

/** Movement role used to find opposing (antagonist) pairs. */
function role(m) {
  const e = EX[m.ex]; if (!e) return '';
  if (e.categories.includes('Quads')) return 'quad';
  if (e.categories.includes('Hamstrings')) return 'ham';
  if (e.pattern === 'Push') return 'push';
  if (e.pattern === 'Pull') return 'pull';
  if (/curl|row|pulldown|reverse-fly|face-pull|shrug|pullover/.test(e.id)) return 'pull';
  if (/triceps|dip|fly|raise|press/.test(e.id)) return 'push';
  return '';
}
const OPP = { push: 'pull', pull: 'push', quad: 'ham', ham: 'quad' };
const LOWER_PATTERNS = new Set(['Squat', 'Hinge', 'Lunge']);
const isBigLower = m => isLift(m) && LOWER_PATTERNS.has(EX[m.ex].pattern);
const isUpperOrCore = m => isLift(m) && !LOWER_PATTERNS.has(EX[m.ex].pattern) && (UPPER.includes(area(m)) || EX[m.ex].pattern === 'Core' || EX[m.ex].categories.includes('Core') || EX[m.ex].categories.includes('Abs'));
/**
 * Superset partner rule. Upper-body and isolation moves pair with their
 * opposing muscle (press + row, leg extension + leg curl). A squat, hinge or
 * lunge works the quads, glutes and hamstrings together, so it pairs with an
 * upper-body or core move instead (a non-competing superset).
 */
function supersetMatch(a, x) {
  if (isBigLower(a)) return isUpperOrCore(x);
  if (isBigLower(x)) return isUpperOrCore(a);
  return !!role(a) && OPP[role(a)] === role(x);
}
/** Best partner first: core, then upper isolation or a pull, before another heavy press. */
function supersetScore(a, x) {
  if (isBigLower(a)) { const e = EX[x.ex]; return e.pattern === 'Core' ? 3 : isIsolation(x) ? 2 : e.pattern === 'Pull' ? 1 : 0; }
  return isBigLower(x) ? 0 : 1;   // upper-body moves prefer their true opposite
}

/* ---------- applying a method to a workout ---------- */
// Each apply() rewrites sets/reps/rest and sets `group` (A1, A2…) and `scheme`
// (a one-line instruction). Loads, notes and logged sets are left alone.

const letters = 'ABCDEFGHIJKLMNOP';
function dose(m, d) { Object.assign(m, d); }
function clearPlan(list) { for (const m of list) { delete m.group; delete m.scheme; if (m.tech && m.techBy !== 'you') { delete m.tech; delete m.techBy; } } }

/* ---------- per-exercise intensity techniques ---------- */
// Layered on top of the workout's structure, so a superset workout can still
// finish an exercise with a drop set or rest-pause.
export const TECHNIQUES = {
  drop: { name: 'Drop set', method: 'drop', mark: 'Drop', extra: 45, cue: 'Last set: to failure, cut the load 20–30% and keep going; repeat 2–3 times.' },
  'rest-pause': { name: 'Rest-pause', method: 'rest-pause', mark: 'R-P', extra: 40, cue: 'Last set: to failure, rest 10–20 s, then a few more reps; repeat 1–2 times.' },
  cluster: { name: 'Cluster sets', method: 'cluster', mark: 'Cluster', extra: 30, cue: 'Split each set into mini-sets of 2–3 reps with 15–20 s between; stop 1–2 reps short of failure.' },
  forced: { name: 'Forced reps', method: 'forced', mark: 'Forced', extra: 20, cue: 'Last set: a spotter helps just enough for 2–3 reps past failure.' },
  negatives: { name: 'Negatives', method: 'negatives', extra: 0, cue: 'Lower over 3–5 s each rep; the spotter helps on the way up. Expect DOMS.', dose: { sets: '3', reps: '4–6', rest: '2–3 min', style: 'eccentric' } },
  'pyramid-up': { name: 'Pyramid up', method: 'pyramid-up', extra: 0, cue: 'Add load each set as the reps drop.', dose: { sets: '4', reps: '12-10-8-6', rest: '2 min' },
    byGoal: { strength: { sets: '4', reps: '8-6-5-4', rest: '2–3 min' }, sport: { sets: '4', reps: '8-6-5-4', rest: '2–3 min' } } },
  'pyramid-down': { name: 'Pyramid down', method: 'pyramid-down', extra: 0, cue: 'Warm up, heaviest set first, then take about 10% off each set.', dose: { sets: '4', reps: '6-8-10-12', rest: '2 min' },
    // For strength the back-off sets stay heavy: 10–12 reps would be muscle-gain work.
    byGoal: { strength: { sets: '3', reps: '4-6-8', rest: '2–3 min' }, sport: { sets: '3', reps: '4-6-8', rest: '2–3 min' } } },
  triangle: { name: 'Triangle pyramid', method: 'triangle', extra: 0, cue: 'Build up to the top set of 8, then take load off again.', dose: { sets: '5', reps: '12-10-8-10-12', rest: '90 s' } },
};
/** What a single set can be. Techniques come from TECHNIQUES; pyramids are whole-exercise schemes, so they aren't here. */
export const SET_TYPES = {
  straight: { name: 'Normal set', mark: '' },
  warmup: { name: 'Warm-up set', mark: 'W', cue: 'Lighter, not counted as a working set.' },
  ...Object.fromEntries(['drop', 'rest-pause', 'cluster', 'forced', 'negatives'].map(id => [id, { name: TECHNIQUES[id].name, mark: TECHNIQUES[id].mark || 'Neg', cue: TECHNIQUES[id].cue.replace(/^Last set: (.)/, (_, c) => c.toUpperCase()), tech: id }])),
};
/** The type of set j: your choice on that set, else the exercise's technique on the last set (or every set for cluster/negatives). */
export function setType(m, j) {
  const r = m.log?.[j];
  if (r?.type && SET_TYPES[r.type]) return r.type;
  const n = m.log?.length || parseInt(m.sets) || 1;
  if (m.tech === 'cluster' || m.tech === 'negatives') return m.tech;
  return TECHNIQUES[m.tech]?.mark && j === n - 1 ? m.tech : 'straight';
}
// Techniques an intermediate client may use (the rest need advanced experience).
const INTER_TECH = new Set(['drop', 'pyramid-up', 'pyramid-down']);

/** Put a technique on one exercise (and its sets/reps where the technique needs them). */
export function setTech(m, id, byYou = false, goal = '') {
  const t = TECHNIQUES[id];
  if (!t) { delete m.tech; delete m.techBy; return; }
  if (!byYou && m.techBy === 'you') return;   // your own choice wins
  m.tech = id; if (byYou) m.techBy = 'you'; else delete m.techBy;
  const dz = t.byGoal?.[goal] || t.dose;
  if (dz) { const { rest, ...d } = dz; Object.assign(m, d); if (!m.group) m.rest = rest; }   // keep superset/circuit rests
}

/** Map technique id → reason it isn't advised for this client ('' when fine). */
export function techAdvice(client, avoid = new Map()) {
  const { level, conditions: ids } = clientLevel(client);
  const out = new Map();
  for (const [id, t] of Object.entries(TECHNIQUES)) {
    const lv = level === 'intermediate' && INTER_TECH.has(id) ? 'advanced' : level;
    out.set(id, notAdvisedReason(METHOD_BY_ID[t.method], lv, ids, avoid));
  }
  return out;
}

const QUICK_LOAD = ['Machine', 'Cable', 'Dumbbell'];
const quickLoad = m => QUICK_LOAD.some(q => (EX[m.ex].equipment || '').includes(q));
/** Safe to take to failure without a spotter: machines, cables, dumbbells, and isolation or bodyweight moves. */
const failureSafe = m => quickLoad(m) || !isCompound(m) || /Bodyweight/.test(EX[m.ex].equipment || '');
/** A spotter or safety-bar warning for failure techniques on barbell compound lifts. */
export function spotterNote(m) {
  const t = m.tech, e = EX[m.ex];
  if (!e || !['drop', 'rest-pause', 'forced', 'negatives'].includes(t)) return '';
  return failureSafe(m) && t !== 'forced' && t !== 'negatives' ? '' : 'Use a spotter or safety bars: this set goes to failure on a free-weight lift.';
}
// Structures that are already as hard (or as fast-paced) as they should be.
const NO_AUTO_TECH = new Set(['single', 'circuit', 'giant', 'trisets', 'drop', 'rest-pause', 'cluster', 'forced', 'negatives', 'complex']);

/**
 * Add intensity techniques that suit the client's goals: a drop set to finish
 * the last isolation move for muscle gain, cluster sets for strength, a drop-set
 * finisher for fat loss. Techniques you chose yourself are kept.
 */
export function autoTechniques(list, client, plan, ctx = {}) {
  if (NO_AUTO_TECH.has(ctx.method || '')) return [];
  const { level } = clientLevel(client);
  if (level === 'beginner') return [];
  // Powerlifting, in-season and endurance athletes: their loading is set by the season, not by extra intensity.
  const sp = sportProfile(client);
  if (sp && (sp.kind === 'powerlifting' || sp.inSeason || sp.endurance)) return [];
  const ok = techAdvice(client, ctx.avoid);
  const added = [];
  const lifts = list.filter(isLoaded);
  const free = () => lifts.filter(m => !m.tech && m.techBy !== 'you');
  const put = (m, id) => { if (m && !m.tech && m.techBy !== 'you' && !ok.get(id)) { setTech(m, id, false, plan.primary); added.push(m); } };
  const goals = [plan.primary, ...(plan.side || [])];
  const muscle = goals.includes('muscle'), adv = level === 'advanced';
  if (lifts.length < 3) return added;
  // Finish the target muscle: the last isolation (else quick-to-change) lift.
  const finisher = () => { const f = free().slice(1); return f.filter(isIsolation).at(-1) || f.filter(quickLoad).at(-1) || f.at(-1); };
  if (muscle) put(finisher(), 'drop');
  if (plan.primary === 'muscle' && adv && lifts.length >= 4) put(free().slice(1).filter(failureSafe).at(-1), 'rest-pause');
  // Strength: more heavy reps without going to failure, on the first big lift.
  if (plan.primary === 'strength' && adv) put(free().filter(isCompound)[0], 'cluster');
  if (['fatloss', 'fitness'].includes(plan.primary) && adv && !muscle) put(finisher(), 'drop');
  return added;
}

/** Re-apply techniques you chose yourself (their doses), then add the automatic ones. */
export function addTechniques(list, client, plan, ctx = {}) {
  for (const m of list) if (m.tech && m.techBy === 'you') setTech(m, m.tech, true, plan.primary);
  return autoTechniques(list, client, plan, ctx);
}

/** Put pairs/groups next to each other and label them A1, A2, B1… */
function label(list, groups) {
  const out = [];
  let n = 0;
  const any = groups.some(g => g.filter(isLift).length > 1);
  if (!any) { groups.forEach(g => out.push(...g)); list.splice(0, list.length, ...out); return; }
  groups.forEach(g => { const L = letters[n]; if (g.some(isLift)) n++; g.forEach((m, j) => { if (isLift(m)) m.group = g.length > 1 ? `${L}${j + 1}` : L; out.push(m); }); });
  list.splice(0, list.length, ...out);
}

/** Greedy pairing: each item looks ahead for the first partner `match` accepts. */
function pairUp(list, match, { order, score } = {}) {
  const lifts = list.filter(isLift), rest = list.filter(m => !isLift(m));
  const used = new Set(), groups = [];
  for (const a of lifts) {
    if (used.has(a)) continue;
    used.add(a);
    const cands = lifts.filter(x => !used.has(x) && match(a, x));
    const b = score ? cands.reduce((best, x) => (best == null || score(a, x) > score(a, best) ? x : best), null) : cands[0];
    if (b) { used.add(b); groups.push(order ? order(a, b) : [a, b]); } else groups.push([a]);
  }
  rest.forEach(m => groups.push([m]));
  label(list, groups);
  return groups;
}

function chunk(list, n) {
  const lifts = list.filter(isLift).sort((a, b) => area(a).localeCompare(area(b))), rest = list.filter(m => !isLift(m));
  const groups = [];
  for (let i = 0; i < lifts.length; i += n) groups.push(lifts.slice(i, i + n));
  if (groups.length > 1 && groups.at(-1).length === 1) groups.at(-2).push(groups.pop()[0]);
  rest.forEach(m => groups.push([m]));
  label(list, groups);
  return groups;
}

/** Rest only after the last exercise of each group. */
function groupRest(groups, between, after) {
  for (const g of groups) if (g.length > 1) g.forEach((m, j) => { if (isLift(m)) m.rest = j < g.length - 1 ? between : after; });
}

const straight = (list, b) => b.forItem ? prescribeGoal(list, b) : list.filter(isLift).forEach(m => dose(m, { sets: b.sets, reps: b.reps, rest: b.rest }));

export const METHODS = [
  /* ----- Beginner-friendly ----- */
  {
    id: 'single', name: 'Single set', level: 'beginner', family: 'Sets',
    what: 'One set of each exercise, usually 12–15 reps.',
    bestFor: 'Beginners, deconditioned or older clients, and anyone short on time. Builds the habit and technique without much soreness.',
    apply(list) { list.filter(isLift).forEach(m => dose(m, { sets: '1', reps: '12–15', rest: '60–90 s', style: 'standard' })); },
  },
  {
    id: 'straight', name: 'Multiple (straight) sets', level: 'beginner', family: 'Sets',
    what: '2–5 sets of the same load and reps, e.g. 3 × 10.',
    bestFor: 'The default for almost any goal. Reps and rest follow the client\'s goal.',
    apply(list, b) { straight(list, b); },
  },
  {
    id: 'circuit', name: 'Circuit', level: 'beginner', family: 'Grouping',
    what: 'Several exercises back to back with little rest, rotating body parts. Rest after each round.',
    bestFor: 'General fitness, fat loss, short sessions and groups. Alternating upper and lower body keeps it beginner-friendly.',
    apply(list, b) {
      // Carries, balance and mobility keep their own dose and stay out of the circuit.
      const lifts = list.filter(m => isLift(m) && !m.block && !['Carry', 'Balance', 'Mobility'].includes(EX[m.ex].pattern)), up = lifts.filter(m => half(m) === 'upper'), lo = lifts.filter(m => half(m) !== 'upper');
      const order = []; while (up.length || lo.length) { if (lo.length) order.push(lo.shift()); if (up.length) order.push(up.shift()); }
      const rest = list.filter(m => !lifts.includes(m));
      list.splice(0, list.length, ...order, ...rest);
      order.forEach((m, j) => dose(m, { style: 'steady', sets: /^4/.test(b.sets) ? '3' : b.sets, reps: '12–15 or 40 s', rest: j < order.length - 1 ? '0–15 s' : '60–90 s', group: `C${j + 1}` }));
      if (order.length) order[0].scheme = `Circuit: go straight to the next exercise; rest 60–90 s after each round. ${order[0].sets} rounds.`;
    },
  },
  /* ----- Intermediate ----- */
  {
    id: 'pyramid-up', name: 'Ascending pyramid', level: 'intermediate', family: 'Load',
    what: 'Add weight each set while reps come down: 12 → 10 → 8 → 6 for muscle gain, 8 → 6 → 5 → 4 for strength.',
    bestFor: 'Strength and muscle gain. The lighter early sets act as a built-in warm-up.',
    apply(list, b) {
      straight(list, b);
      list.filter(isCompound).forEach(m => setTech(m, 'pyramid-up', false, b.primary));
    },
  },
  {
    id: 'pyramid-down', name: 'Descending pyramid', level: 'intermediate', family: 'Load',
    what: 'After warm-up sets, start with the heaviest set and take about 10% off each set. For strength the back-off sets stay heavy (4 → 6 → 8); for muscle gain they run 6 → 8 → 10 → 12.',
    bestFor: 'Strength: the heaviest work is done while the client is fresh.',
    apply(list, b) {
      straight(list, b);
      list.filter(isCompound).forEach(m => setTech(m, 'pyramid-down', false, b.primary));
    },
  },
  {
    id: 'triangle', name: 'Triangle pyramid', level: 'advanced', family: 'Load',
    what: 'Up the pyramid and back down: 12 → 10 → 8 → 10 → 12.',
    bestFor: 'Advanced muscle gain. High volume, so use it on one or two main lifts.',
    apply(list, b) {
      straight(list, b);
      list.filter(isCompound).slice(0, 2).forEach(m => setTech(m, 'triangle', false, b.primary));
    },
  },
  {
    id: 'superset-ant', name: 'Superset: opposing muscles', level: 'intermediate', family: 'Grouping',
    what: 'Two exercises for opposing muscles back to back, e.g. chest press then seated row. Squats, deadlifts and lunges pair with an upper-body or core move instead (e.g. squat then plank), because they already work the front and back of the legs.',
    bestFor: 'Busy clients: one muscle rests while the other works, so sessions are shorter without losing quality.',
    apply(list, b) {
      straight(list, b);
      const groups = pairUp(list, supersetMatch, { score: supersetScore });
      groupRest(groups, '0–15 s', b.rest);
      groups.filter(g => g.length > 1).forEach(g => { g[0].scheme = `Superset ${g[0].group.slice(0, 1)}: ${g.length === 2 ? 'do both' : 'do each'} back to back, then rest.`; });
    },
  },
  {
    id: 'superset-same', name: 'Compound set (same muscle)', level: 'intermediate', family: 'Grouping',
    what: 'Two exercises for the same muscle back to back, e.g. dumbbell press then flyes.',
    bestFor: 'Muscle gain: more time under tension for one muscle group.',
    apply(list, b) {
      straight(list, b);
      const groups = pairUp(list, sameMuscle, { order: (a, x) => isCompound(x) && !isCompound(a) ? [x, a] : [a, x] });
      groupRest(groups, '0 s', '90 s');
      groups.filter(g => g.length > 1).forEach(g => { g[0].scheme = `Compound set ${g[0].group.slice(0, 1)}: no rest between the two, then 90 s.`; });
    },
  },
  {
    id: 'pre-exhaust', name: 'Pre-exhaust', level: 'intermediate', family: 'Grouping',
    what: 'An isolation exercise straight before a compound for the same muscle, e.g. leg extension then squat.',
    bestFor: 'When the target muscle is under-working in the big lift (e.g. chest giving out after the arms in a bench press). Not a fix for sore knees: a leg extension first adds load to the knee.',
    apply(list, b) {
      straight(list, b);
      const groups = pairUp(list, (a, x) => sameMuscle(a, x) && (isIsolation(a) !== isIsolation(x)) && (isCompound(a) || isCompound(x)),
        { order: (a, x) => isIsolation(a) ? [a, x] : [x, a] });
      groupRest(groups, '0 s', b.rest);
      groups.filter(g => g.length > 1).forEach(g => { dose(g[0], { reps: '12–15' }); g[0].scheme = `Pre-exhaust: isolation first, straight into ${EX[g[1].ex].name}. Use a lighter load on the compound.`; });
    },
  },
  {
    id: 'post-exhaust', name: 'Post-exhaust', level: 'intermediate', family: 'Grouping',
    what: 'A compound exercise followed straight away by an isolation for the same muscle, e.g. bench press then flyes.',
    bestFor: 'Muscle gain: finishes off the target muscle after the big lift.',
    apply(list, b) {
      straight(list, b);
      const groups = pairUp(list, (a, x) => sameMuscle(a, x) && (isIsolation(a) !== isIsolation(x)) && (isCompound(a) || isCompound(x)),
        { order: (a, x) => isCompound(a) ? [a, x] : [x, a] });
      groupRest(groups, '0 s', b.rest);
      groups.filter(g => g.length > 1).forEach(g => { dose(g[1], { reps: '12–15' }); g[0].scheme = `Post-exhaust: compound first, straight into ${EX[g[1].ex].name}.`; });
    },
  },
  /* ----- Advanced ----- */
  {
    id: 'trisets', name: 'Tri-sets', level: 'advanced', family: 'Grouping', fatiguing: true,
    what: 'Three exercises back to back, usually for the same body area, then rest.',
    bestFor: 'Experienced clients after muscle gain or muscular endurance. Very fatiguing.',
    apply(list, b) {
      straight(list, b);
      const groups = chunk(list, 3); groupRest(groups, '0 s', '2 min');
      groups.filter(g => g.length > 1).forEach(g => { g[0].scheme = `Tri-set ${g[0].group.slice(0, 1)}: all ${g.length} back to back, then rest 2 min.`; });
    },
  },
  {
    id: 'giant', name: 'Giant sets', level: 'advanced', family: 'Grouping', fatiguing: true,
    what: 'Four or more exercises back to back, then rest.',
    bestFor: 'Experienced clients: lots of work in little time. Very fatiguing; use sparingly.',
    apply(list, b) {
      straight(list, b);
      const groups = chunk(list, 4); groupRest(groups, '0 s', '2–3 min');
      groups.filter(g => g.length > 1).forEach(g => { g[0].scheme = `Giant set ${g[0].group.slice(0, 1)}: all ${g.length} back to back, then rest 2–3 min.`; });
    },
  },
  {
    id: 'drop', name: 'Drop sets', level: 'advanced', family: 'Intensity', fatiguing: true, failure: true,
    what: 'Go to failure, cut the weight by 20–30% and keep going; repeat 2–3 times.',
    bestFor: 'Muscle gain. Best on machines or dumbbells, where the weight can be changed quickly and safely.',
    apply(list, b) {
      straight(list, b);
      const pick = list.filter(m => isLoaded(m) && ['Machine', 'Cable', 'Dumbbells', 'Dumbbell'].some(q => (EX[m.ex].equipment || '').includes(q)));
      (pick.length ? pick : list.filter(isLoaded)).slice(-2).forEach(m => setTech(m, 'drop', false, b.primary));
    },
  },
  {
    id: 'rest-pause', name: 'Rest-pause', level: 'advanced', family: 'Intensity', fatiguing: true, failure: true,
    what: 'Go to failure, rest 10–20 seconds, then squeeze out a few more reps; repeat once or twice.',
    bestFor: 'Muscle gain and strength: more quality reps with the same weight.',
    apply(list, b) {
      straight(list, b);
      const safe = list.filter(m => isLoaded(m) && failureSafe(m));
      (safe.length ? safe : list.filter(isLoaded)).slice(-2).forEach(m => setTech(m, 'rest-pause', false, b.primary));
    },
  },
  {
    id: 'cluster', name: 'Cluster sets', level: 'advanced', family: 'Intensity', fatiguing: true,
    what: 'Each heavy set is split into mini-sets of 2–3 reps with 15–20 s between, e.g. 5 reps as 2 + 2 + 1. Stop 1–2 reps short of failure.',
    bestFor: 'Strength and power: more heavy, fast reps per session without grinding to failure, so it is safer on barbell lifts.',
    apply(list, b) {
      straight(list, b);
      list.filter(isCompound).slice(0, 2).forEach(m => setTech(m, 'cluster', false, b.primary));
    },
  },
  {
    id: 'forced', name: 'Forced reps', level: 'advanced', family: 'Intensity', fatiguing: true, failure: true,
    what: 'At failure, a trained spotter helps just enough for 2–3 more reps.',
    bestFor: 'Experienced lifters after muscle gain. Needs a trained spotter.',
    apply(list, b) {
      straight(list, b);
      const m = list.find(isCompound) || list.find(isLoaded);
      if (m) setTech(m, 'forced', false, b.primary);
    },
  },
  {
    id: 'negatives', name: 'Negatives (eccentrics)', level: 'advanced', family: 'Intensity', fatiguing: true,
    what: 'Lower the weight slowly over 3–5 seconds; a spotter helps lift it back up.',
    bestFor: 'Strength and getting past sticking points. Causes a lot of muscle soreness (DOMS), so plan recovery.',
    apply(list, b) {
      straight(list, b);
      list.filter(isCompound).slice(0, 2).forEach(m => setTech(m, 'negatives', false, b.primary));
    },
  },
  {
    id: 'complex', name: 'Complex / contrast training', level: 'advanced', family: 'Power',
    what: 'A heavy lift, about 3–4 min rest, then an explosive move for the same pattern, e.g. squat then box jump. The rest lets fatigue clear so the boost from the heavy set shows up in the jump.',
    bestFor: 'Athletes and sport goals: the heavy set primes the muscles for more power (post-activation potentiation).',
    apply(list, b, ctx = {}) {
      straight(list, b);
      for (const m of list.filter(m => m.auto)) list.splice(list.indexOf(m), 1);
      const avoid = ctx.avoid || new Map();
      const partner = m => { const p = EX[m.ex].pattern; const id = ['Squat', 'Lunge', 'Hinge'].includes(p) ? 'squat-jump' : p === 'Push' ? 'push-up' : null; return id && !avoid.has(id) && EX[id] ? id : null; };
      const groups = [], used = new Set();
      for (const m of list) {
        if (used.has(m)) continue; used.add(m);
        const p = isCompound(m) && partner(m);
        if (p && groups.filter(g => g.length > 1).length < 3) {
          dose(m, { sets: '3', reps: '3–5', rest: '3–4 min', style: 'intent' });
          const x = { type: 'ex', ex: p, sets: '3', reps: p === 'push-up' ? '5 explosive' : '5 jumps', load: '', rest: '2–3 min', style: 'explosive', auto: true };
          groups.push([m, x]);
        } else groups.push([m]);
      }
      label(list, groups);
      groups.filter(g => g.length > 1).forEach(g => { g[0].scheme = `Contrast: heavy set, rest 3–4 min, then ${EX[g[1].ex].name.toLowerCase()} as fast as possible; rest 2–3 min before the next heavy set.`; });
    },
  },
];
export const METHOD_BY_ID = Object.fromEntries(METHODS.map(m => [m.id, m]));

/** Programme-level method (not applied to a single session). */
export const SPLIT = {
  name: 'Split routine', level: 'intermediate',
  what: 'Train different body parts on different days, e.g. Push / Pull / Legs or Upper / Lower.',
  bestFor: 'Clients training 4 or more days a week: each muscle gets more work and more recovery.',
};

/** Apply a method to a workout's main list in place. */
export function applyMethod(workout, methodId, client, ctx = {}) {
  const meth = METHOD_BY_ID[methodId]; if (!meth) return;
  const extra = workout.main.filter(m => m.block);          // core / balance / mobility keep their own doses
  const list = workout.main.filter(m => !m.block);
  workout.main = list;
  for (const m of list.filter(m => m.auto)) if (methodId !== 'complex') list.splice(list.indexOf(m), 1);
  clearPlan(list);
  const plan = ctx.plan || goalPlan(client, clientLevel(client).level);
  meth.apply(list, plan, ctx);
  addTechniques(list, client, plan, { ...ctx, method: methodId });
  workout.main.push(...extra);
}

/** "12-10-8-6" → planned reps for set j. */
export function repsForSet(reps, j) {
  const s = String(reps || '');
  if (/^\d+(-\d+){2,}$/.test(s)) { const seq = s.split('-'); return seq[j] ?? seq.at(-1); }
  return (s.match(/\d+/g) || ['']).pop();
}

/* ---------- client level + recommendation ---------- */

// Experience → level. Advanced needs 2+ years of training and a strength standard (see strength.js).
const EXPERIENCE = { 'New to exercise': 'beginner', 'Some experience': 'beginner', 'Experienced (training 6+ months)': 'intermediate' };
const YEARS = { 'Under 6 months': 0, '6–12 months': 1, '1–2 years': 2, '2–5 years': 3, '5+ years': 4 };
const CAP_BEGINNER = {};
const CAP_INTER = { pregnant: 'pregnant', older: 'aged 65+', young: 'under 18', hypertension: 'high blood pressure', heart: 'heart condition', stroke: 'stroke history', ms: 'MS', recentinjury: 'recent injury' };
const STRAIN = ['hypertension', 'heart', 'betablockers', 'stroke', 'pregnant', 'postnatal', 'young', 'eating'];
const NO_IMPACT = ['pregnant', 'postnatal', 'osteoporosis', 'hipreplacement', 'kneereplacement', 'recentinjury', 'knee', 'osteoarthritis'];

/** Client training level with the reasons behind it. */
export function clientLevel(client) {
  const ids = conditionIds(client);
  const exp = client.lifestyle?.values?.experience;
  const why = [];
  let level = EXPERIENCE[exp];
  if (level) why.push(`${exp.replace(/ \(.*\)/, '')} (lifestyle)`); else { level = 'beginner'; why.push('Training experience not recorded yet'); }
  const y = YEARS[client.lifestyle?.values?.years];
  if (y != null && exp !== 'New to exercise') { level = y === 0 ? 'beginner' : 'intermediate'; why.push(`${client.lifestyle.values.years} of consistent training`); }
  // Advanced: 2+ years (or "experienced" with no years given) and a strength test at the standard.
  if (level === 'intermediate' && (y == null || y >= 3)) {
    const std = strengthStandard(client);
    if (std.known && std.met) { level = 'advanced'; why.push(`Strength standard met (${std.text})`); }
    else if (std.known) why.push(`Below the advanced strength standard (${std.text})`);
    else if (y >= 3) why.push('2+ years: add a squat or bench rep-max test to check for advanced');
  }
  // Postnatal: beginner until 12+ weeks with the check cleared and no pelvic floor symptoms; then up to intermediate until 6 months.
  if (ids.includes('postnatal')) {
    const R = riskProfile(client);
    if (!R.postnatalOk && rank(level) > 0) { level = 'beginner'; why.push('Kept at beginner: postnatal (under 12 weeks, check not cleared or pelvic floor symptoms)'); }
    else if (R.postnatalOk && rank(level) > 1 && !(R.postnatalWeeks >= 26)) { level = 'intermediate'; why.push('Postnatal under 6 months: capped at intermediate'); }
  }
  const auto = level;
  for (const id of ids) {
    if (CAP_BEGINNER[id] && rank(level) > 0) { level = 'beginner'; why.push(`Kept at beginner: ${CAP_BEGINNER[id]}`); }
  }
  for (const id of ids) {
    if (CAP_INTER[id] && rank(level) > 1) { level = 'intermediate'; why.push(`Capped at intermediate: ${CAP_INTER[id]}`); }
  }
  const o = client.training?.level;
  if (o && LEVELS.includes(o) && o !== level) { level = o; why.push('Set by you'); }
  return { level, auto, why, conditions: ids };
}

/**
 * Reason a method isn't advised for this client, or ''. Health reasons come first (they block);
 * "Needs … experience" is only about their level, so the trainer can still choose it with a warning.
 */
export function notAdvisedReason(meth, level, ids, avoid = new Map()) {
  return healthReason(meth, ids, avoid) || (rank(meth.level) > rank(level) ? `Needs ${meth.level} experience` : '');
}
/** True when a not-advised reason is only about experience (a warning, not a block). */
export const levelOnly = r => /^Needs \w+ experience$/.test(r || '');
function healthReason(meth, ids, avoid) {
  const has = list => list.find(id => ids.includes(id));
  if ((meth.failure || meth.fatiguing) && has(STRAIN)) {
    const id = has(STRAIN);
    return { hypertension: 'High blood pressure: avoid straining to failure', heart: 'Heart condition: keep effort moderate', betablockers: 'Heart-rate medication: keep effort moderate',
      stroke: 'Stroke history: keep effort moderate', pregnant: 'Pregnancy: avoid training to exhaustion', postnatal: 'Postnatal: avoid training to exhaustion',
      young: 'Under 18: technique first, no training to failure', eating: 'Eating disorder: avoid very fatiguing work' }[id];
  }
  if (meth.id === 'complex' && (has(NO_IMPACT) || avoid.has('squat-jump'))) return 'Jumping and explosive work not advised';
  if (meth.id === 'negatives' && has(['osteoporosis', 'recentinjury'])) return 'Heavy lowering not advised';
  if (meth.id === 'pyramid-down' && has(['heart', 'hypertension'])) return 'Heavy first sets: build up gradually instead';
  if (meth.id === 'cluster' && has(['heart', 'hypertension', 'stroke', 'betablockers'])) return 'Repeated heavy efforts: keep loads moderate';
  if (['pyramid-up', 'pyramid-down', 'triangle', 'cluster'].includes(meth.id) && has(['pregnant'])) return 'Pregnancy: moderate loads, no very heavy sets';
  return '';
}

/** Which methods suit this client, best first, with reasons. */
export function recommendMethods(client) {
  const { level, auto, why, conditions: ids } = clientLevel(client);
  const goal = client.goal?.primary || '';
  const lv = client.lifestyle?.values || {};
  const days = +lv.days || 0, short = lv.length === '30 minutes';
  const age = ageFrom(client.dob);
  const { avoid } = screening(client);
  const recs = new Map(); // id → reason
  const add = (id, reason) => { if (!recs.has(id)) recs.set(id, reason); };

  if (short) {
    add(level === 'beginner' ? 'circuit' : 'superset-ant', '30-minute sessions: pairing exercises saves time');
  }
  if (level === 'beginner') {
    if (ids.includes('older') || ids.includes('pregnant') || ids.includes('postnatal') || (age != null && age >= 65) || (days && days <= 1)) add('single', 'One set per exercise to start: low soreness, builds the habit');
    if (['fatloss', 'fitness'].includes(goal)) add('circuit', 'Keeps the heart rate up for ' + (goal === 'fatloss' ? 'fat loss' : 'fitness'));
    add('straight', 'Steady sets and reps to learn technique');
    if (goal === 'health') add('circuit', 'Keeps sessions moving and varied');
    add('single', 'Useful on busy or low-energy days');
  } else {
    const byGoal = {
      strength: [['straight', 'Straight heavy sets (4 × 4–6) are the backbone of strength'], ['pyramid-down', 'A variation: heaviest set while fresh'], ['pyramid-up', 'A variation: builds up to heavy sets'], ['superset-ant', 'Saves time between heavy sets']],
      muscle: [['straight', 'Straight sets of 8–12 are the backbone of muscle gain'], ['pyramid-up', 'A variation: range of reps and loads'], ['superset-same', 'More time under tension'], ['post-exhaust', 'Finishes the target muscle'], ['superset-ant', 'More work in less time']],
      fatloss: [['superset-ant', 'Keeps the work rate high while the main lifts stay heavy enough to hold on to muscle'], ['circuit', 'An option for lighter days or as the finisher']],
      fitness: [['circuit', 'Builds muscular and aerobic endurance'], ['superset-ant', 'More work in less time']],
      sport: [['pyramid-down', 'Heavy work while fresh'], ['superset-ant', 'Saves time']],
      health: [['straight', 'Simple and effective'], ['superset-ant', 'More work in less time']],
      mobility: [['straight', 'Controlled, simple sets'], ['superset-ant', 'Pairs a stretch-friendly push and pull']],
      ageing: [['straight', 'Controlled, simple sets'], ['circuit', 'Light circuits keep sessions moving']],
    }[goal] || [['straight', 'Simple and effective'], ['superset-ant', 'More work in less time']];
    if (level === 'advanced') {
      const adv = {
        muscle: [['drop', 'Extra volume past failure'], ['rest-pause', 'More quality reps with the same weight'], ['trisets', 'High volume per body part'], ['triangle', 'High-volume pyramid']],
        strength: [['cluster', 'More heavy reps without going to failure'], ['negatives', 'Overloads the lowering phase']],
        sport: [['complex', 'Heavy lift then explosive move for power']],
        fatloss: [['giant', 'Lots of work in little time']],
        fitness: [['giant', 'Muscular endurance']],
      }[goal] || [];
      if (goal === 'sport') add('complex', 'Heavy lift then explosive move for power');
      byGoal.forEach(([id, r]) => add(id, r));
      adv.forEach(([id, r]) => add(id, r));
    } else byGoal.forEach(([id, r]) => add(id, r));
    add('straight', 'Always a safe default');
  }
  const sp = sportProfile(client);
  if (sp && (sp.inSeason || sp.kind === 'powerlifting' || sp.endurance)) {
    // Athletes: straight sets so the season's loading (or the meet build-up) is clear; no complexes in season.
    const r = sp.kind === 'powerlifting' ? 'Powerlifting: straight sets at set percentages, building to the meet' : sp.endurance ? `${sp.sport}: short, heavy straight sets that don't add fatigue to their training` : 'In season: low-volume straight sets that keep strength without match-day soreness';
    const list = [...recs].filter(([k]) => k !== 'straight' && !(sp.inSeason && k === 'complex')); recs.clear(); add('straight', r); list.forEach(([k, v]) => add(k, v));
  }
  if (ids.some(id => ['knee', 'osteoarthritis', 'hipreplacement', 'kneereplacement'].includes(id))) {
    // Sore joints: controlled straight sets in a pain-free range, not pre-exhaust.
    const r = 'Sore joints: controlled tempo, moderate loads and a pain-free range';
    const list = [...recs].filter(([k]) => k !== 'straight'); recs.clear(); list.splice(rank(level) >= 1 ? 0 : 1, 0, ['straight', r]); list.forEach(([k, v]) => add(k, v));
  }

  for (const g of client.goal?.secondary || []) if (GOAL_RX[g] && g !== goal) {
    for (const id of GOAL_RX[g].methods.slice(0, 2)) if (!recs.has(id) && rank(METHOD_BY_ID[id].level) <= rank(level)) recs.set(id, `Side goal: ${GOAL_NAME[g]}`);
  }
  const notAdvised = new Map();
  for (const m of METHODS) { const r = notAdvisedReason(m, level, ids, avoid); if (r) notAdvised.set(m.id, r); }
  const recommended = [...recs].filter(([id]) => !notAdvised.has(id)).map(([id, reason]) => ({ method: METHOD_BY_ID[id], reason }));
  const chosen = client.training?.method;
  const def = chosen && METHOD_BY_ID[chosen] && (!notAdvised.has(chosen) || levelOnly(notAdvised.get(chosen))) ? chosen : recommended[0]?.method.id || 'straight';

  let split = null;
  if (days >= 4 && rank(level) >= 1) split = { text: `${days} days a week: use a split routine`, routines: days >= 6 ? (level === 'advanced' ? ['ppl-6', 'arnold-split'] : ['ppl-6', 'ppl-3']) : days >= 5 ? ['bro-split', 'ppl-3', 'upper-lower'] : ['upper-lower', 'phul', 'five-three-one'] };
  else if (days) split = { text: `${days} day${days === 1 ? '' : 's'} a week: full-body sessions`, routines: level === 'beginner' ? ['beginner-full-body'] : [] };

  return { level, auto, levelWhy: why, goal, base: baseFor(goal), plan: goalPlan(client, level), recommended, notAdvised, default: def, chosen: !!(chosen && def === chosen), split, conditions: ids };
}
