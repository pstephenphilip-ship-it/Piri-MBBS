// Automatic programmes: a weekly plan built from the client's goals, the days
// they train (with you and on their own), their level, health, age and
// assessment results. It is rebuilt whenever any of those change, unless
// the trainer has picked a routine from the library instead.
import { EXERCISES } from './exercises.js';
import { screening, latestAssessment, riskProfile } from './screening.js';
import { clientLevel, goalPlan } from './methods.js';
import { ageFrom } from '../ui.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const LV = ['beginner', 'intermediate', 'advanced'], EXLV = ['Beginner', 'Intermediate', 'Advanced'];
const GOAL_WORD = { strength: 'strength', muscle: 'muscle gain', fatloss: 'fat loss', fitness: 'fitness', health: 'general health', mobility: 'moving better', ageing: 'healthy ageing', sport: 'sport' };

/* ---------- movement slots: candidates, best first ---------- */
const SLOT = {
  squat: ['back-squat', 'goblet-squat', 'leg-press', 'bodyweight-squat'],
  squat2: ['leg-press', 'goblet-squat', 'bodyweight-squat'],
  hinge: ['deadlift', 'rdl', 'hip-thrust', 'single-leg-rdl', 'glute-bridge'],
  hinge2: ['rdl', 'hip-thrust', 'single-leg-rdl', 'glute-bridge'],
  glute: ['hip-thrust', 'glute-bridge'],
  lunge: ['bulgarian-split-squat', 'reverse-lunge', 'split-squat', 'step-up'],
  lunge2: ['walking-lunge', 'step-up', 'reverse-lunge', 'split-squat'],
  hpush: ['bench-press', 'db-bench', 'chest-press-machine', 'push-up'],
  ipush: ['incline-db-press', 'smith-incline-press', 'db-bench', 'push-up'],
  vpush: ['ohp', 'db-shoulder-press', 'machine-shoulder-press', 'push-up'],
  hpull: ['bent-over-row', 'row-db', 'seated-cable-row', 'inverted-row'],
  hpull2: ['seated-cable-row', 'row-db', 'inverted-row'],
  vpull: ['pull-up', 'lat-pulldown', 'inverted-row'],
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
};
// Day templates: [group name, slot] pairs.
const DAYS = {
  'Upper A': [['Chest', 'hpush'], ['Back', 'hpull'], ['Shoulders', 'vpush'], ['Back', 'vpull'], ['Arms', 'curl'], ['Arms', 'tri']],
  'Upper B': [['Back', 'vpull'], ['Chest', 'ipush'], ['Back', 'hpull2'], ['Shoulders', 'lateral'], ['Rear delts', 'rear'], ['Arms', 'curl2'], ['Arms', 'tri2']],
  'Lower A': [['Quads', 'squat'], ['Hamstrings', 'hinge2'], ['Single leg', 'lunge'], ['Hamstrings', 'hamIso'], ['Calves', 'calf']],
  'Lower B': [['Hamstrings', 'hinge'], ['Quads', 'squat2'], ['Single leg', 'lunge2'], ['Quads', 'quadIso'], ['Calves', 'calf']],
  'Full Body A': [['Legs', 'squat'], ['Push', 'hpush'], ['Pull', 'hpull'], ['Hips', 'hinge2'], ['Shoulders', 'lateral']],
  'Full Body B': [['Hips', 'hinge'], ['Push', 'vpush'], ['Pull', 'vpull'], ['Single leg', 'lunge'], ['Arms', 'curl']],
  'Full Body C': [['Legs', 'squat2'], ['Push', 'ipush'], ['Pull', 'hpull2'], ['Hips', 'glute'], ['Arms', 'tri']],
  Push: [['Chest', 'hpush'], ['Chest', 'ipush'], ['Shoulders', 'vpush'], ['Shoulders', 'lateral'], ['Chest', 'fly'], ['Triceps', 'tri']],
  Pull: [['Back', 'hpull'], ['Back', 'vpull'], ['Back', 'hpull2'], ['Rear delts', 'rear'], ['Biceps', 'curl'], ['Biceps', 'curl2']],
  Legs: [['Quads', 'squat'], ['Hamstrings', 'hinge2'], ['Single leg', 'lunge'], ['Hamstrings', 'hamIso'], ['Quads', 'quadIso'], ['Calves', 'calf']],
  'Strength & Balance A': [['Legs', 'legsEasy'], ['Push', 'pushEasy'], ['Pull', 'pullEasy'], ['Hips', 'hingeEasy'], ['Carry', 'carry']],
  'Strength & Balance B': [['Legs', 'stepEasy'], ['Pull', 'vpull'], ['Push', 'vpushEasy'], ['Hips', 'hingeEasy'], ['Calves', 'calf']],
  'Seated Upper A': [['Back', 'pullSeat'], ['Chest', 'pushSeat'], ['Back', 'rowSeat'], ['Rotator cuff', 'cuff'], ['Arms', 'curlSeat']],
  'Seated Upper B': [['Back', 'rowSeat'], ['Shoulders', 'vpushSeat'], ['Back', 'pullSeat'], ['Rear delts', 'rearSeat'], ['Arms', 'triSeat']],
  'Seated Upper C': [['Back', 'pullSeat'], ['Rear delts', 'rearSeat'], ['Chest', 'pushSeat'], ['Rotator cuff', 'cuff'], ['Arms', 'curlSeat'], ['Arms', 'triSeat']],
  'Strength & Balance C': [['Legs', 'squat2'], ['Push', 'pushEasy'], ['Pull', 'hpull2'], ['Single leg', 'stepEasy'], ['Carry', 'carry']],
};
const SPLITS = {
  1: { name: 'Full body', days: ['Full Body A'] },
  2: { name: 'Full body A/B', days: ['Full Body A', 'Full Body B'] },
  '3fb': { name: 'Full body A/B/C', days: ['Full Body A', 'Full Body B', 'Full Body C'] },
  '3ppl': { name: 'Push / pull / legs', days: ['Push', 'Pull', 'Legs'] },
  4: { name: 'Upper / lower', days: ['Upper A', 'Lower A', 'Upper B', 'Lower B'] },
  5: { name: 'Upper / lower + push / pull / legs', days: ['Upper A', 'Lower A', 'Push', 'Pull', 'Legs'] },
  6: { name: 'Push / pull / legs × 2', days: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'] },
  seated: { name: 'Seated upper body', days: ['Seated Upper A', 'Seated Upper B', 'Seated Upper C'] },
  move: { name: 'Strength, balance & mobility', days: ['Strength & Balance A', 'Strength & Balance B', 'Strength & Balance C'] },
};
const MOVE_CONDS = { osteoarthritis: 'osteoarthritis', hipreplacement: 'hip replacement', kneereplacement: 'knee replacement', parkinsons: "Parkinson's", ms: 'MS', stroke: 'after a stroke', osteoporosis: 'osteoporosis', cerebralpalsy: 'cerebral palsy', visual: 'visual impairment' };
const HOME_KIT = { 'Home with equipment': ['Dumbbell', 'Bodyweight', 'Kettlebell', 'Band', 'Medicine ball', 'Foam roller'], 'Home, no equipment': ['Bodyweight'], Outdoors: ['Bodyweight'] };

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
  return { goal: client.goal?.primary || 'health', side: [...(client.goal?.secondary || [])].sort(), days, pt, own: days - pt, level, where: L.where || 'Gym', length: L.length || '60 minutes', age, older: (age != null && age >= 65) || ids.includes('older'), issues: movementIssues(client, ids), ids };
}

const fitsLevel = (id, level) => EXLV.indexOf(EX[id].level) <= LV.indexOf(level);

/** Choose an exercise for a slot on a day with or without the trainer. */
function pick(slot, { level, avoid, caution, used, withYou, kit }) {
  const list = SLOT[slot] || [];
  const ok = (id, strict) => EX[id] && !avoid.has(id) && !used.has(id)
    && fitsLevel(id, level)
    && (!kit || kit.includes(EX[id].equipment))
    && (!strict || !caution.has(id)) && (!strict || withYou || level === 'advanced' || EX[id].equipment !== 'Barbell');
  return list.find(id => ok(id, true)) || list.find(id => ok(id, false)) || null;
}

/** Build the automatic programme for a client. */
export function buildProgramme(client) {
  const I = programmeInputs(client);
  const R = riskProfile(client);
  let { goal, side, days, level } = I;
  // Eating disorder or underweight: no fat-loss or fitness push, at most 3 days.
  if (R.noFatLoss) { if (goal === 'fatloss') goal = 'health'; side = side.filter(g => !['fatloss', 'fitness'].includes(g)); days = Math.min(days, 3); }
  const pt = Math.min(I.pt, days), own = days - pt;
  const { avoid, caution } = screening(client);
  const plan = goalPlan(client, level);
  const all = [goal, ...side];
  const why = [];

  // 1. Which kind of plan.
  const seated = R.nonAmbulant;
  const move = !seated && (['ageing', 'mobility'].includes(goal) || (I.older && I.issues.length > 0) || I.issues.length >= 2 || R.fallsRisk || R.neuro.length > 0);
  const gentle = R.gentle.length > 0;
  const lifting = ['strength', 'muscle', 'sport'].includes(goal);
  // 2. Cardio: how many sessions a week, and how long.
  const cardioN = goal === 'fatloss' || goal === 'fitness' ? 3 : move || goal === 'health' ? 2 : all.some(g => ['health', 'fitness', 'fatloss'].includes(g)) ? 2 : 0;
  const shortSession = /30|45/.test(I.length);
  const cardioMins = R.pem ? 10 : shortSession ? 15 : 25;
  // 3. Strength days.
  let S;
  if (move || seated) S = Math.min(days, 3);
  else if (lifting) S = Math.min(days, level === 'beginner' ? 4 : level === 'intermediate' ? 5 : 6);
  else if (goal === 'fatloss') S = Math.min(days, level === 'beginner' ? 3 : 4);
  else S = Math.min(days, 3);
  const extra = days - S;

  let split;
  if (seated) split = { ...SPLITS.seated, days: SPLITS.seated.days.slice(0, Math.max(1, S)) };
  else if (move) split = { ...SPLITS.move, days: SPLITS.move.days.slice(0, Math.max(1, S)) };
  else if (S === 3) split = goal === 'muscle' && level !== 'beginner' ? SPLITS['3ppl'] : SPLITS['3fb'];
  else split = SPLITS[S];

  // Explain the choice.
  why.push(`${days} day${days === 1 ? '' : 's'} a week${own ? `: ${pt} with you, ${own} on their own` : ''}; main goal ${GOAL_WORD[goal] || goal}${side.length ? `, also ${side.map(g => GOAL_WORD[g] || g).join(', ')}` : ''}; ${level} level.`);
  if (R.noFatLoss && I.goal === 'fatloss') why.push(`Fat loss is not appropriate (${R.underweight ? 'underweight' : 'eating disorder'}): planned for health and strength instead, at most 3 days, steady cardio only. Agree goals with their healthcare team.`);
  if (seated) why.push('Wheelchair user: seated upper-body days, pulling more than pushing to balance the shoulders after wheeling, rotator cuff work every week, arm-crank cardio.');
  else if (move) why.push(`Strength, balance and mobility plan: ${[goal === 'ageing' ? 'healthy ageing goal' : goal === 'mobility' ? 'moving-better goal' : '', ...I.issues, R.fallsRisk && !I.issues.length ? 'falls risk' : ''].filter(Boolean).join(', ')}. Every session has balance and mobility work, gentle leg strength and cardio for heart health.`);
  else if (S === 4) why.push('4 strength days: upper / lower, so every muscle is trained twice a week with a day to recover.');
  else if (S === 3 && split === SPLITS['3ppl']) why.push('3 strength days at intermediate level or above: push / pull / legs.');
  else if (S >= 5) why.push(`${S} strength days: a higher-volume split for an experienced lifter.`);
  else why.push(`${S} strength day${S === 1 ? '' : 's'}: full body each time so every muscle is trained ${S >= 2 ? 'at least twice' : 'once'} a week.`);
  if (lifting && level === 'beginner' && days > 4) why.push('Beginner: capped at 4 strength days; the other days are cardio.');

  // 4. Build the strength workouts.
  const kit = I.where in HOME_KIT ? HOME_KIT[I.where] : null;
  const workouts = split.days.map((name, k) => {
    const withYou = k < pt;
    const used = new Set(), items = [];
    let ci = 0;
    for (const [gname, slot] of DAYS[name]) {
      const id = pick(slot, { level, avoid, caution, used, withYou, kit: withYou ? null : kit });
      if (!id) continue;
      used.add(id);
      const compound = ['Squat', 'Hinge', 'Lunge', 'Push', 'Pull'].includes(EX[id].pattern);
      const d = plan.forItem({ ex: id }, compound ? ci++ : -1) || {};
      items.push({ ex: id, group: gname, sets: d.sets, reps: d.reps, rest: d.rest, style: d.style, role: d.role === 'main' ? 'strength' : 'volume' });
    }
    const groups = [];
    for (const it of items) { const g = groups.at(-1)?.name === it.group ? groups.at(-1) : (groups.push({ name: it.group, items: [] }), groups.at(-1)); const { group, ...rest } = it; g.items.push(rest); }
    const nm = split.days.filter(d => d === name).length > 1 ? `${name} ${split.days.slice(0, k + 1).filter(d => d === name).length === 1 ? '1' : '2'}` : name;
    return { name: nm, groups, withYou, solo: !withYou, cbm: move ? { core: 1, balance: 2, mobility: 2 } : seated ? { core: 1, balance: 0, mobility: 1 } : undefined };
  });

  // 5. Cardio: dedicated days first (the days left over), then finishers on strength days.
  let left = cardioN;
  const cardioHow = R.pem || R.respiratory ? 'Steady and symptom-led: stay 1–2 points below where symptoms start (RPE 3–4); no intervals. Stop if breathlessness, dizziness or fatigue builds'
    : seated ? 'Arm crank or wheelchair pushing: steady, able to talk (RPE 4–6)'
    : move || gentle || R.noFatLoss ? 'Brisk walk, bike or cross-trainer: comfortably breathless, able to talk (RPE 4–6)'
    : move ? 'Brisk walk, bike or cross-trainer: comfortably breathless, able to talk (RPE 4–6)'
    : goal === 'fatloss' || goal === 'fitness' ? 'Alternate steady (RPE 5–6) and intervals (e.g. 30 s hard, 90 s easy)'
    : 'Steady (zone 2): able to talk in short sentences, RPE 5–6';
  for (let k = 0; k < extra; k++) {
    const withYou = S + k < pt;
    workouts.push({ name: extra > 1 ? `Cardio ${k + 1}` : 'Cardio', groups: [], cardioDay: true, withYou, solo: !withYou,
      cardio: { mins: R.pem ? 15 : 30, how: cardioHow }, cbm: { core: 1, balance: move ? 1 : 0, mobility: seated ? 1 : 2 } });
    left--;
  }
  if (left > 0) {
    // Finishers go on upper-body / push days first so legs stay fresh.
    const order = workouts.map((w, i) => i).filter(i => !workouts[i].cardioDay)
      .sort((a, b) => (/Upper|Push|Pull/.test(workouts[b].name) - /Upper|Push|Pull/.test(workouts[a].name)) || a - b);
    for (const i of order.slice(0, left)) { workouts[i].cardio = { mins: cardioMins, how: cardioHow }; if (!move && !seated) workouts[i].cbm = { core: 1 }; }
  }
  if (cardioN) why.push(`Cardio ${cardioN}× a week for ${all.includes('fatloss') ? 'fat loss' : all.includes('fitness') ? 'fitness' : 'heart health'}: ${extra ? `${Math.min(extra, cardioN)} cardio day${Math.min(extra, cardioN) === 1 ? '' : 's'}` : ''}${extra && cardioN > extra ? ' and ' : ''}${cardioN > extra ? `${cardioN - Math.max(0, extra)} × ${cardioMins} min after strength` : ''}.`);
  if (move) why.push('Also aim for a daily walk: about 150 minutes of moderate activity a week in total.');
  if (R.pem) why.push('Post-exertional malaise possible: short, steady cardio only; check how they felt 24–48 hours after each session before progressing.');
  if (own) why.push(`On their own: ${kit ? `${I.where.toLowerCase()} versions` : 'machines and dumbbells rather than barbell lifts'}${level === 'advanced' ? '' : ' so they can train safely without you'}.`);

  const name = `${split.name}${cardioN ? ' + cardio' : ''}`;
  return {
    id: 'auto', auto: true, template: seated ? 'seated' : move ? 'move' : `s${S}-${split.days[0]}`, name, by: 'PT Coach (automatic)', level: LV.includes(level) ? level[0].toUpperCase() + level.slice(1) : level,
    goal: GOAL_WORD[goal] || goal, frequency: `${days} days a week`, split: split.name, why, inputs: I,
    description: why.join(' '),
    warmup: { mins: move || gentle ? 8 : 5, dynamic: 3, note: seated ? 'Seated warm-up: arm crank or wheeling, shoulder circles, band pull-aparts' : move || gentle ? 'Gentle RAMP warm-up: longer raise, supported, no jumping' : 'RAMP warm-up matched to the day' },
    finish: { cooldown: 5, statics: 3, note: '5 min cool-down, 3 static stretches' },
    workouts,
  };
}

/* ---------- keeping it up to date ---------- */
const sig = r => JSON.stringify([r.name, r.workouts]);
const LABEL = { goal: 'main goal', side: 'side goals', days: 'days a week', pt: 'days with you', level: 'level', where: 'where they train', length: 'session length', older: 'age', issues: 'movement problems' };
const show = v => Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : v === true ? 'yes' : v === false ? 'no' : String(v);

/**
 * Rebuild an automatic programme if anything it depends on changed.
 * Returns the new programme (or null if nothing changed). Manual routines are left alone.
 */
export function refreshProgramme(client) {
  const p = client.programme;
  if (p && !p.auto) return null;
  if (!client.goal?.primary) return null;
  const r = buildProgramme(client), key = sig(r);
  if (p && p.key === key) return null;
  const now = new Date().toISOString();
  const was = p?.routine?.inputs || {};
  const changes = p ? Object.keys(LABEL).filter(k => show(was[k]) !== show(r.inputs[k])).map(k => `${LABEL[k]} ${show(was[k])} → ${show(r.inputs[k])}`) : [];
  const keep = p && p.routine.template === r.template && p.routine.workouts.length === r.workouts.length;
  return { routine: r, auto: true, key, assigned: keep ? p.assigned : now, startIndex: 0, updated: now, change: p ? (changes.length ? `Updated: ${changes.join('; ')}.` : 'Updated for changes in health or exercise choices.') : null };
}
