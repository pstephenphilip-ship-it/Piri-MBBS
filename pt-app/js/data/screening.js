// Works out a client's alerts, special considerations and exercise warnings
// from their details, health step and latest assessment.
import { CONDITION_BY_ID } from './considerations.js';
import { STEPS, parqAnyYes, parqAnswered, parqCleared } from './intake.js';
import { ageFrom } from '../ui.js';
import { EXERCISES } from './exercises.js';

const EXB = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const NEURO = ['parkinsons', 'ms', 'stroke', 'cerebralpalsy'];

/**
 * Safety profile used by every planner: who needs the gentle, supported version of things.
 * gentle: [reasons] (empty = no special handling).
 */
export function riskProfile(client) {
  const ids = conditionIds(client), v = client.health?.values || {};
  const a = latestAssessment(client)?.values || {};
  const has = id => ids.includes(id);
  const bal = [num(a.balL), num(a.balR)].filter(x => x != null);
  const balMin = bal.length ? Math.min(...bal) : null, tug = num(a.tug);
  const h = num(a.height), w = num(a.weight), bmi = h && w ? w / ((h / 100) ** 2) : null;
  const aid = v.aid && v.aid !== 'None' ? v.aid : null;
  const falls = v.falls === '2 or more falls' ? 2 : v.falls === '1 fall' ? 1 : 0;
  const nonAmbulant = has('wheelchair') && v.sciLevel !== 'Not a spinal injury' || /^Wheelchair/.test(aid || '') && has('wheelchair');
  const neuro = ids.filter(x => NEURO.includes(x));
  const fallsRisk = falls > 0 || (aid && !nonAmbulant) || (tug != null && tug > 13.5) || (balMin != null && balMin < 5) || (has('older') && has('osteoporosis')) || has('parkinsons');
  const weeks = has('pregnant') ? num(v.weeks) : null;
  const gentle = [
    (has('copd') || has('longcovid') || has('cancer')) && 'medical condition (follow their healthcare team)',
    has('older') && 'aged 65+', fallsRisk && 'falls risk', ...neuro.map(x => x === 'cerebralpalsy' ? 'cerebral palsy' : x === 'ms' ? 'MS' : x === 'parkinsons' ? "Parkinson's" : 'stroke'),
    (has('heart') || has('betablockers')) && 'heart condition / beta blockers', has('pregnant') && 'pregnancy', nonAmbulant && 'wheelchair user',
  ].filter(Boolean);
  return {
    ids, gentle, fallsRisk: !!fallsRisk, falls, aid, balMin, tug, bmi, neuro, nonAmbulant: !!nonAmbulant,
    pregnantWeeks: weeks, pgp: has('pregnant') && v.pgp === 'Yes',
    // Conditions outside Level 3 scope (need clearance and the healthcare team's guidance), and whether that is recorded.
    // (A wheelchair user without a spinal cord injury is not a clinical referral.)
    referral: ids.map(id => CONDITION_BY_ID[id]).filter(c => c?.clinical && !(c.id === 'wheelchair' && v.sciLevel === 'Not a spinal injury')).map(c => c.label),
    cleared: ['Obtained', 'Obtained with restrictions'].includes(v.clearance),
    // Hard to get down to and up from the floor: walking aid, 2+ falls, a slow up-and-go, or 85+ with a falls risk.
    floorHard: !nonAmbulant && (!!aid || falls >= 2 || (tug != null && tug > 15) || (has('older') && fallsRisk && (num(a.chair) ?? 99) < 8)),
    // Postnatal: 12+ weeks, check cleared and no pelvic floor symptoms → back towards their usual training.
    postnatalWeeks: has('postnatal') ? num(v.weeksPost) : null,
    postnatalOk: has('postnatal') && num(v.weeksPost) >= 12 && /cleared/i.test(v.check || '') && !/^Yes/.test(v.pelvic || ''),
    underweight: bmi != null && bmi < 18.5, noFatLoss: has('eating') || (bmi != null && bmi < 18.5),
  };
}

// Rule-based exercise lists (beyond the per-condition lists).
const byPattern = (...ps) => EXERCISES.filter(e => ps.includes(e.pattern)).map(e => e.id);
const STANDING_STRETCH = ['quad-stretch', 'hip-flexor-stretch', 'calf-stretch', 'soleus-stretch', 'standing-hamstring-stretch', 'leg-swings-front', 'leg-swings-side', 'lunge-with-twist', 'inchworm', 'adductor-stretch', 'hip-openers', 'windmills'];
// Done lying or kneeling on the floor.
const FLOOR = ['glute-bridge', 'hip-thrust', 'dead-bug', 'plank', 'side-plank', 'bear-plank', 'bird-dog', 'hollow-hold', 'plank-shoulder-tap', 'crunch', 'reverse-crunch', 'copenhagen-plank', 'side-crunch-box', 'thread-the-needle', 'cat-cow', 'childs-pose', 'knees-to-chest', 'hamstring-stretch', 'glute-stretch', 'ninety-ninety-switch', 'foam-roller-t-spine', 'push-up', 'mountain-climber', 'ab-wheel-rollout'];
const SUPINE_LONG = ['dead-bug', 'crunch', 'reverse-crunch', 'glute-bridge', 'bench-press', 'db-bench', 'hollow-hold', 'db-pullover', 'decline-sit-up', 'hamstring-stretch', 'glute-stretch', 'knees-to-chest', 'foam-roller-t-spine'];
const SPLIT_STANCE = ['bulgarian-split-squat', 'split-squat', 'forward-lunge', 'reverse-lunge', 'walking-lunge', 'lateral-lunge', 'step-up', 'single-leg-rdl', 'cossack-squat', 'adductor-stretch', 'step-down', 'star-reach', 'single-leg-ball-catch', 'lateral-hop-stick', 'copenhagen-plank'];
const REACTIVE = ['single-leg-ball-catch', 'lateral-hop-stick', 'squat-jump', 'burpee', 'jumping-jack', 'kb-swing', 'walking-lunge', 'mountain-climber'];
// Recent injury: exercises to avoid / take care with, by area.
const JUMPS = ['squat-jump', 'lateral-hop-stick', 'drop-landing', 'pogo-hop', 'box-jump', 'broad-jump', 'depth-jump', 'acceleration-sprint', 'cod-drill', 'hang-high-pull', 'single-leg-ball-catch', 'burpee', 'jumping-jack', 'mountain-climber', 'kb-swing'];
const INJURY = {
  'Ankle / foot': { avoid: JUMPS, caution: [...byPattern('Lunge'), 'calf-raise', 'single-leg-stand', 'star-reach', 'step-down', 'single-leg-rdl', 'cossack-squat', 'deep-squat-hold', 'farmer-carry'] },
  Knee: { avoid: JUMPS, caution: [...byPattern('Lunge'), 'back-squat', 'leg-extension', 'step-down', 'cossack-squat', 'deep-squat-hold', 'wall-sit'] },
  'Hip / groin': { avoid: ['copenhagen-plank', 'lateral-hop-stick'], caution: [...byPattern('Lunge'), 'cossack-squat', 'deep-squat-hold', 'adductor-stretch', 'hip-openers', 'ninety-ninety-switch', 'couch-stretch'] },
  'Lower back': { avoid: ['deadlift', 'kb-swing'], caution: ['rdl', 'back-squat', 'bent-over-row', 'good-morning', 'hip-thrust', 'back-extension', 'single-leg-rdl', 'farmer-carry', 'suitcase-carry', 'ab-wheel-rollout'] },
  Shoulder: { avoid: ['bench-dip', 'pull-up'], caution: ['ohp', 'db-shoulder-press', 'machine-shoulder-press', 'bench-press', 'push-up', 'inverted-row', 'lat-pulldown', 'band-pass-through', 'hanging-knee-raise', 'hanging-leg-raise'] },
  'Elbow / wrist / hand': { avoid: ['bench-dip'], caution: ['push-up', 'plank', 'biceps-curl', 'ez-bar-curl', 'hammer-curl', 'triceps-pushdown', 'overhead-triceps-extension', 'farmer-carry', 'pull-up'] },
  Neck: { avoid: [], caution: ['back-squat', 'ohp', 'shrug', 'pull-up', 'hollow-hold', 'crunch'] },
};
const today = () => new Date().toISOString().slice(0, 10);
const KEYWORDS = [[/covid|post-?viral|chronic fatigue|\bme\/cfs\b/i, 'longcovid', 'Long COVID / post-viral fatigue'], [/copd|emphysema|bronchiectasis|pulmonary fibrosis|lung disease/i, 'copd', 'COPD / chronic lung disease'],
  [/cancer|chemo|radiotherapy|lymph|tumou?r|oncolog/i, 'cancer', 'Cancer'], [/autis|asperger|sensory/i, 'autism', 'Autism / sensory sensitivity']];

/** Most recent assessment record, or null. */
export function latestAssessment(client) {
  const k = a => (a.date || '') + (a.created || a.savedAt || '');
  return (client.assessments || []).slice().sort((a, b) => k(b).localeCompare(k(a)))[0] || null;
}

/** Condition ids that apply to a client (ticked + automatic). */
export function conditionIds(client) {
  const ids = new Set(client.health?.values?.conditions || []);
  const age = ageFrom(client.dob);
  if (age != null && age < 18) ids.add('young');
  if (age != null && age >= 65) ids.add('older');
  const a = latestAssessment(client)?.values || {};
  if (+a.bpSys >= 140 || +a.bpDia >= 90) ids.add('hypertension');
  return [...ids].filter(id => CONDITION_BY_ID[id]);
}

/**
 * alerts: [{ level: 'refer'|'caution', text }]
 * conditions: condition objects
 * avoid / caution: Map(exerciseId → [condition labels])
 */
export function screening(client) {
  const alerts = [];
  const hv = client.health?.values;
  if (!hv || !parqAnswered(hv)) alerts.push({ level: 'refer', text: 'PAR-Q not completed: screen before the first session.' });
  else if (parqAnyYes(hv) && !parqCleared(hv)) alerts.push({ level: 'refer', text: 'PAR-Q has a "Yes" answer and medical clearance is not recorded. Get clearance before training.' });
  if (!client.consent) alerts.push({ level: 'caution', text: 'Consent not signed yet.' });

  const a = latestAssessment(client)?.values || {};
  const s = +a.bpSys, d = +a.bpDia;
  if (s >= 180 || d >= 110) alerts.push({ level: 'refer', text: `Last blood pressure ${s}/${d}: do not exercise; refer to GP.` });
  else if (s >= 160 || d >= 100) alerts.push({ level: 'refer', text: `Last blood pressure ${s}/${d}: GP clearance needed before training.` });

  const v = hv || {}, conds = v.conditions || [];
  if (v.clearance === 'Requested') alerts.push({ level: 'refer', text: 'Specialist / medical clearance requested but not yet received.' });
  if (v.clearance === 'Obtained with restrictions') alerts.push({ level: 'caution', text: 'Cleared with restrictions: see the health details.' });
  if (conds.includes('postnatal') && v.check === 'Not yet') alerts.push({ level: 'refer', text: 'Postnatal check (6–8 weeks) not done yet: gentle activity only.' });
  if (conds.includes('postnatal') && v.pelvic && v.pelvic !== 'None') alerts.push({ level: 'caution', text: 'Pelvic floor symptoms: no high impact; follow pelvic health physio advice.' });
  // Return to running after birth: a referral and a recorded check, not a protocol the app writes.
  if (conds.includes('postnatal') && !riskProfile(client).postnatalOk) {
    const runner = /run|marathon|triathlon|athletics|hyrox|parkrun/i.test(client.lifestyle?.values?.sport || '');
    alerts.push({ level: runner ? 'refer' : 'caution', text: `After birth: no running or jumping yet (it needs 12+ weeks, the postnatal check cleared and no pelvic floor symptoms). Return to running is usually from about 12 weeks after a pelvic health check${runner ? ': refer to a pelvic health physio and record the outcome on the health page before running is planned' : ''}.` });
  }
  // A runner with a recent injury: their physio guides the return to running; the PT records it.
  if (conds.includes('recentinjury') && (/run|marathon|triathlon|athletics|hyrox|parkrun/i.test(client.lifestyle?.values?.sport || '') || /\b(run|running|jog|jogging|5 ?k|10 ?k|parkrun|couch to)\b/i.test(`${client.goal?.success || ''} ${client.goal?.why || ''}`)))
    alerts.push({ level: 'caution', text: 'Recent injury and a running goal: the return to running is guided by their physio. Keep cardio low impact until then, and record their go-ahead on the health page.' });
  if (conds.includes('pregnant') && +v.weeks >= 16) alerts.push({ level: 'caution', text: `${v.weeks} weeks pregnant: avoid lying flat on the back for long.` });

  const conditions = conditionIds(client).map(id => CONDITION_BY_ID[id]);
  for (const c of conditions) if ((c.clinical || c.level === 'refer') && !['Obtained', 'Obtained with restrictions'].includes(v.clearance)) {
    alerts.push(c.clinical ? { level: 'refer', text: `${c.label}: outside Level 3 scope. Get medical clearance and their healthcare team's guidance before planning training. ${c.refer || ''}`.trim() }
      : { level: 'caution', text: `${c.label}: ${c.refer || 'specialist or medical guidance recommended.'}` });
  }

  const avoid = new Map(), caution = new Map();
  const add = (m, id, label) => { if (!m.has(id)) m.set(id, []); m.get(id).push(label); };
  for (const c of conditions) {
    c.avoidEx.forEach(id => add(avoid, id, c.label));
    c.cautionEx.forEach(id => add(caution, id, c.label));
  }
  // Rules from the safety profile.
  const P = riskProfile(client);
  const rule = (list, label, m = avoid) => list.forEach(id => EXB[id] && add(m, id, label));
  if (P.nonAmbulant) {
    rule([...byPattern('Squat', 'Lunge', 'Hinge', 'Carry', 'Balance', 'Conditioning'), 'calf-raise', ...STANDING_STRETCH, 'ankle-knee-to-wall', 'deep-squat-hold', 'cossack-squat', 'couch-stretch', 'hip-cars', 'ninety-ninety-switch', 'rower-intervals', 'leg-press', 'leg-extension', 'leg-curl', 'hanging-knee-raise', 'hanging-leg-raise', 'pull-up', 'wall-push-up', 'push-up', 'bench-dip', 'inverted-row', 'row-db', 'back-extension', 'hollow-hold', 'ab-wheel-rollout', 'bear-plank', 'plank-shoulder-tap', 'crunch', 'reverse-crunch', 'cable-crunch', 'copenhagen-plank', 'side-crunch-box', 'thread-the-needle', 'foam-roller-t-spine'], 'Wheelchair user: standing, floor or lower-body exercise');
  }
  if (P.pregnantWeeks >= 16) rule(SUPINE_LONG, `${P.pregnantWeeks} weeks pregnant: lying on the back`);
  if (P.pregnantWeeks >= 13) rule(['bent-over-row', 'deadlift'], 'Pregnant: bent-over position; use a chest-supported or seated row');
  if (P.pgp) rule(SPLIT_STANCE, 'Pelvic girdle pain: split-stance, single-leg or wide-stance');
  // Impact: no jumping, bounding or sprinting in pregnancy, after birth until cleared, or with knee pain.
  if (conds.includes('pregnant')) rule(JUMPS, 'Pregnant: jumping, bounding and sprinting');
  if (conds.includes('postnatal') && !P.postnatalOk) rule(JUMPS, 'After birth (under 12 weeks, check not cleared or pelvic floor symptoms): jumping, bounding and sprinting');
  if (conds.includes('knee')) rule(JUMPS, 'Knee pain: jumping and fast landings');
  if (P.fallsRisk) {
    rule(REACTIVE, 'Falls risk: reactive, jumping or fast stepping');
    if (P.aid) rule(['farmer-carry', 'suitcase-carry'], `Uses a ${P.aid.toLowerCase()}: hands must stay free`);
  }
  if (P.fallsRisk || (P.balMin != null && P.balMin < 10) || P.pregnantWeeks >= 20) rule(['quad-stretch', 'leg-swings-front', 'leg-swings-side'], P.pregnantWeeks >= 20 && !P.fallsRisk ? 'Later pregnancy: balance changes, standing on one leg' : 'Poor single-leg balance: standing on one leg', caution);
  if (P.floorHard) rule(FLOOR, 'Getting down to and up from the floor is hard or risky', caution);

  // Alerts from the safety profile.
  if (P.noFatLoss && client.goal?.primary === 'fatloss') alerts.push({ level: 'refer', text: `${P.underweight ? `BMI ${P.bmi.toFixed(1)} (underweight)` : 'Eating disorder'}: a fat-loss goal is not appropriate. The plan is built for health and strength instead; agree goals with their healthcare team.` });
  else if (P.underweight) alerts.push({ level: 'caution', text: `BMI ${P.bmi.toFixed(1)}: underweight. No weight-loss work; check for an eating disorder or medical cause.` });
  if (P.fallsRisk) alerts.push({ level: 'caution', text: `Falls risk${P.falls ? ` (${P.falls >= 2 ? '2+ falls' : '1 fall'} in the last year)` : ''}${P.aid ? `, uses a ${P.aid.toLowerCase()}` : ''}${P.tug > 13.5 ? `, timed up and go ${P.tug} s` : ''}: balance work with support, clear the floor, stay within reach.` });
  if (P.pgp) alerts.push({ level: 'caution', text: 'Pelvic girdle pain: keep the legs symmetrical and the stance narrow.' });
  // Under 18: guardian consent, and never alone with the young person.
  const age = ageFrom(client.dob);
  if (age != null && age < 18 && !client.consent?.guardian) alerts.push({ level: 'refer', text: 'Under 18: parent or guardian consent is needed (Consent step). Sessions with another adult present or in view.' });
  if (age != null && age < 16) alerts.push({ level: 'caution', text: 'Under 16: no unsupervised gym sessions; own days are active play or sport.' });
  // Diabetes: the client manages their own glucose; the trainer knows the signs of a hypo and keeps sugar to hand.
  if (conds.includes('diabetes1') || conds.includes('diabetes2')) alerts.push({ level: 'caution', text: `${conds.includes('diabetes1') ? 'Type 1' : 'Type 2'} diabetes: ask how they manage it around exercise, follow their diabetes team's advice, and keep fast-acting sugar to hand.` });
  // Raised blood pressure (stage 1): recheck at the start of the session.
  if ((s >= 140 && s < 160) || (d >= 90 && d < 100)) alerts.push({ level: 'caution', text: `Last blood pressure ${s}/${d} (stage 1 high): recheck at the start of each session; signpost to the GP.` });
  if (P.bmi != null && P.bmi >= 40) alerts.push({ level: 'caution', text: `BMI ${P.bmi.toFixed(1)}: start with low-impact, seated or supported options; check joints, breathlessness and that equipment takes their weight.` });
  // Recent injury: flag exercises for the area, and prompt a review.
  if (conds.includes('recentinjury')) {
    const area = INJURY[v.injuryArea];
    if (area) { const lab = `Recent injury (${v.injuryArea.toLowerCase()}${v.injurySide && v.injurySide !== 'Both / central' ? ', ' + v.injurySide.toLowerCase() : ''})`; rule(area.avoid, lab); rule(area.caution, lab, caution); }
    else alerts.push({ level: 'caution', text: 'Recent injury: record the injured area in Health so the exercises that load it are flagged.' });
    if (v.injuryReview && v.injuryReview <= today()) alerts.push({ level: 'caution', text: `Injury review due (${v.injuryReview}): check progress with the client or physio and update or remove the restrictions.` });
  }
  const ticked = new Set(conds);
  for (const [re, id, label] of KEYWORDS) if (!ticked.has(id) && re.test(`${v.condDetails || ''} ${v.meds || ''} ${(client.notes || []).map(n => n.text).join(' ')}`)) alerts.push({ level: 'caution', text: `The health details mention ${label.toLowerCase()}, but it isn't ticked: tick it on the health page so the plan allows for it.` });

  for (const id of avoid.keys()) caution.delete(id); // "avoid" wins
  return { alerts, conditions, avoid, caution };
}

/**
 * Reasons the automatic programme is on hold: screening not done, a PAR-Q "Yes" or high blood pressure
 * without clearance, or a condition outside Level 3 scope without clearance recorded.
 * The trainer can still plan sessions or choose a library routine themselves.
 */
export function planHold(client) {
  const v = client.health?.values, out = [];
  if (!v || !parqAnswered(v)) out.push('PAR-Q not completed');
  else if (parqAnyYes(v) && !parqCleared(v)) out.push('PAR-Q "Yes" answer without medical clearance');
  const a = latestAssessment(client)?.values || {}, s = +a.bpSys, d = +a.bpDia;
  if ((s >= 160 || d >= 100) && !['Obtained', 'Obtained with restrictions'].includes(v?.clearance)) out.push(`blood pressure ${s}/${d} without GP clearance`);
  const R = riskProfile(client);
  if (R.referral.length && !R.cleared) out.push(`${R.referral.join(', ')}: needs medical clearance and guidance from their healthcare team`);
  return out;
}

/** Which intake steps are complete. */
export function setupStatus(client) {
  return STEPS.map(s => {
    const done = s.id === 'details' ? true
      : s.id === 'goal' ? !!client.goal?.primary
      : s.id === 'assessment' ? (client.assessments || []).length > 0
      : s.id === 'health' ? parqAnswered(client.health?.values)
      : !!client[s.id];
    return { ...s, done };
  });
}
