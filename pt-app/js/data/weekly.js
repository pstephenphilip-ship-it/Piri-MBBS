// Weekly training load: working sets per muscle group, weekly targets for the
// client's goal and level, and training blocks with a planned deload week.
import { EXERCISES } from './exercises.js';
import { clientLevel, TECHNIQUES } from './methods.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

/* ---------- muscle groups ---------- */
export const GROUPS = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core'];
import { POWER } from './sport.js';
const MATCH = [
  ['Chest', /pectoralis/i],
  ['Back', /latissimus|\blats\b|rhomboid|trapezius|traps|teres|upper back|erector/i],
  ['Shoulders', /deltoid|^shoulders$|rotator|spinatus/i],
  ['Biceps', /^biceps(?! \(stab)|brachialis|brachioradialis/i],
  ['Triceps', /triceps|anconeus/i],
  ['Quads', /quadriceps/i],
  ['Hamstrings', /hamstring/i],
  ['Glutes', /glute/i],
  ['Calves', /calves|gastrocnemius|soleus/i],
  ['Core', /abdominis|obliques|^core$|quadratus|multifidus/i],
];
const groupOf = name => MATCH.find(([, re]) => re.test(name))?.[0];

/** Map group → 1 (prime mover) or 0.5 (assisting) for one exercise. */
export function muscleWeights(exId) {
  const e = EX[exId], out = new Map();
  if (!e || e.kind === 'stretch' || e.pattern === 'Mobility' || e.pattern === 'Balance' || e.plyo || POWER.has(exId)) return out;   // not hard sets
  for (const n of e.secondary || []) { const g = groupOf(n); if (g) out.set(g, 0.5); }
  for (const n of e.primary || []) { const g = groupOf(n); if (g) out.set(g, 1); }
  return out;
}

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
/** Monday of the week containing `date` (a Date or 'YYYY-MM-DD'). */
export function mondayOf(date) {
  const d = typeof date === 'string' ? parse(date) : new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return ymd(d);
}
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const weeksBetween = (a, b) => Math.round((parse(b) - parse(a)) / (7 * 864e5));

/* ---------- sets in a week ---------- */
const plannedSets = m => { const n = (String(m.sets || '').match(/\d+/g) || []).map(Number); return n.length ? Math.round(n.reduce((a, b) => a + b) / n.length) : 0; };
/** Working sets for one exercise: logged sets in a completed session, else the plan. */
export function setsOf(m, completed) {
  if (completed) { const logged = (m.log || []).filter(r => (r.reps || r.kg) && r.type !== 'warmup').length; return logged || (m.done ? plannedSets(m) : 0); }
  return plannedSets(m);
}

/**
 * The week starting `monday`: its workouts and the sets each muscle group got.
 * groups: Map(group → { done, planned, sessions })
 */
export function weekLoad(client, monday) {
  const end = addDays(monday, 7);
  const sessions = (client.sessions || []).filter(s => s.kind === 'workout' && s.date >= monday && s.date < end)
    .sort((a, b) => (a.date + (a.start || '')).localeCompare(b.date + (b.start || '')));
  const groups = new Map(GROUPS.map(g => [g, { done: 0, planned: 0, sessions: 0 }]));
  for (const s of sessions) {
    const completed = s.status === 'Completed', hit = new Set();
    for (const m of s.workout?.main || []) {
      if (m.type === 'cardio' || !EX[m.ex]) continue;
      const n = setsOf(m, completed); if (!n) continue;
      for (const [g, w] of muscleWeights(m.ex)) { groups.get(g)[completed ? 'done' : 'planned'] += n * w; if (w === 1) hit.add(g); }
    }
    hit.forEach(g => groups.get(g).sessions++);
  }
  return { monday, sessions, groups };
}

/* ---------- weekly targets ---------- */
// Working sets per muscle group per week (a prime-mover set counts 1, an
// assisting set ½). Muscle gain follows the 10–20 sets dose–response range;
// strength needs less volume at higher intensity; health and fitness goals
// follow the "each major muscle group, 2+ days a week" guidelines.
const TARGETS = {
  muscle: { beginner: [6, 10], intermediate: [10, 16], advanced: [12, 20] },
  strength: { beginner: [6, 10], intermediate: [6, 12], advanced: [8, 14] },
  sport: { beginner: [4, 8], intermediate: [6, 12], advanced: [6, 12] },
};
const GENERAL = { beginner: [4, 8], intermediate: [4, 10], advanced: [6, 12] };
export function weeklyTarget(client, deload = false) {
  const { level } = clientLevel(client);
  const goal = client.goal?.primary;
  let [lo, hi] = (TARGETS[goal] || GENERAL)[level];
  if (goal !== 'muscle' && (client.goal?.secondary || []).includes('muscle')) { lo += 2; hi += 2; }
  if (deload) { lo = Math.round(lo / 2); hi = Math.round(hi / 2); }
  return { lo, hi, freq: 2, why: TARGET_WHY[goal] || 'Each major muscle group trained on 2 or more days a week.' };
}
const TARGET_WHY = {
  muscle: 'Muscle gain: about 10–20 hard sets per muscle a week, spread over 2+ sessions; beginners grow on less.',
  strength: 'Strength: fewer, heavier sets; the main lifts matter more than total volume.',
  sport: 'Sport: enough strength work to improve without leaving the client tired for training and matches.',
};

/* ---------- training blocks and deloads ---------- */
// A block is N weeks: hard weeks, then a lighter deload week to recover.
const BLOCK_WEEKS = { beginner: 8, intermediate: 6, advanced: 5 };
export const BLOCK_CHOICES = [4, 5, 6, 7, 8];

/** Where `date` sits in the client's training block. */
export function blockInfo(client, date = ymd(new Date())) {
  const t = client.training || {};
  const { level } = clientLevel(client);
  const length = BLOCK_CHOICES.includes(+t.blockWeeks) ? +t.blockWeeks : BLOCK_WEEKS[level];
  const firstWorkout = (client.sessions || []).filter(s => s.kind === 'workout' && s.date).map(s => s.date).sort()[0];
  const start = t.blockStart || (firstWorkout ? mondayOf(firstWorkout) : mondayOf(date));
  const monday = mondayOf(date);
  const n = weeksBetween(start, monday);
  const week = n < 0 ? 0 : (n % length) + 1;          // 0 = before the block starts
  const blockNo = n < 0 ? 0 : Math.floor(n / length) + 1;
  const blockStart = addDays(start, Math.max(0, Math.floor(n / length)) * length * 7);
  const deloadMonday = addDays(blockStart, (length - 1) * 7);
  return { length, auto: !BLOCK_CHOICES.includes(+t.blockWeeks), start, blockStart, blockNo, week, deload: week === length, deloadMonday, set: !!t.blockStart };
}

/** Is the given date in a deload week? */
export const isDeloadWeek = (client, date) => blockInfo(client, date).deload;

/** Signs that a deload is due early, from recent session reports. */
export function deloadSignals(client, date = ymd(new Date())) {
  const recent = (client.sessions || []).filter(s => s.kind === 'workout' && s.status === 'Completed' && s.date <= date)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const out = [];
  const rpe = recent.map(s => +s.report?.rpe).filter(Boolean);
  if (rpe.length >= 3 && rpe.reduce((a, b) => a + b) / rpe.length >= 8.5) out.push(`Session RPE has averaged ${(rpe.reduce((a, b) => a + b) / rpe.length).toFixed(1)} over the last 3 workouts`);
  const tired = recent.filter(s => ['Tired', 'Unwell / in pain'].includes(s.report?.feel)).length;
  if (tired >= 2) out.push(`Felt tired or unwell in ${tired} of the last 3 workouts`);
  const pain = recent.filter(s => (s.report?.pain || '').trim() && !/^(none|no|n\/a)\b/i.test(s.report.pain.trim())).length;
  if (pain >= 2) out.push(`Pain or discomfort reported in ${pain} of the last 3 workouts`);
  return out;
}

/** What a deload changes, shown to the trainer. */
export const DELOAD_RULES = [
  'About half the sets (e.g. 4 → 2, 3 → 2)',
  'Same exercises, loads about 10% lighter',
  'Stop 3–4 reps short of failure (RPE 6 or less)',
  'No drop sets, rest-pause, forced reps or negatives',
];

/** Turn a planned workout into a deload version (in place). Returns how many exercises changed. */
export function applyDeload(w) {
  let n = 0;
  for (const m of w.main || []) {
    if (m.type === 'cardio' || !EX[m.ex] || m.deloaded) continue;
    const sets = plannedSets(m) || 3;
    m.sets = String(Math.max(1, Math.round(sets / 2)));
    if (TECHNIQUES[m.tech] && ['drop', 'rest-pause', 'forced', 'negatives', 'cluster'].includes(m.tech)) { delete m.tech; m.techBy = 'you'; }
    if (m.log) m.log = m.log.filter((r, j) => j < +m.sets || r.kg || r.reps).map(r => TECHNIQUES[r.type] ? { ...r, type: 'straight' } : r);   // no set-by-set techniques either
    const kg = parseFloat((String(m.load || '').match(/[\d.]+(?=\s*kg)/i) || [])[0]);
    if (/deload|lighter/i.test(m.load || '')) { /* already lightened */ } else if (kg) m.load = `${Math.round(kg * 0.9 * 2) / 2} kg (deload)`; else if (!/deload/i.test(m.load || '')) m.load = [m.load, '~10% lighter'].filter(Boolean).join(', ');
    m.deloaded = true; n++;
  }
  w.deload = true;
  return n;
}

/** Undo the deload flag so a re-prescribed workout can be deloaded again. */
export function clearDeloadMarks(w) { for (const m of w.main || []) delete m.deloaded; }
