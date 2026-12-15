// 1RM estimates, load steps and the strength standard (used by levels and loading).
import { EXERCISES } from './exercises.js';
import { exerciseHistory, e1rm } from './performance.js';
import { latestAssessment } from './screening.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
export const roundTo = (kg, step) => Math.round(kg / step) * step;

/** Smallest sensible jump for the kit: barbells and machines 2.5 kg, dumbbells 1 kg, kettlebells 4 kg. */
export function loadStep(exId) {
  const eq = EX[exId]?.equipment || '';
  return /Kettlebell/.test(eq) ? 4 : /Dumbbell/.test(eq) ? 1 : 2.5;
}
const LOADED = new Set(['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Kettlebell']);
export const isLoadable = exId => LOADED.has(EX[exId]?.equipment) && !['Mobility', 'Balance'].includes(EX[exId]?.pattern);

const VARIANT = { 'pause-squat': ['back-squat', 0.9], 'pause-bench': ['bench-press', 0.93] };
// Assessment rep-max tests → exercises they estimate.
const ASSESS = { 'back-squat': ['sqKg', 'sqReps'], 'bench-press': ['bpKg', 'bpReps'], 'bent-over-row': ['rowKg', 'rowReps'], deadlift: ['dlKg', 'dlReps'] };

/** Best estimated 1RM for an exercise: from the last 8 weeks of logs, else the assessment. */
export function bestE1rm(client, exId, date) {
  const since = date ? addDays(date, -56) : '';
  const recent = exerciseHistory(client, exId, { before: date }).filter(h => !since || h.date >= since);
  const fromLog = Math.max(0, ...recent.map(h => h.e1rm || 0));
  if (fromLog) return { kg: fromLog, from: 'recent sessions' };
  const k = ASSESS[exId], a = latestAssessment(client)?.values || {};
  // A 1-rep test is the max itself.
  if (k && num(a[k[0]]) && num(a[k[1]])) return { kg: num(a[k[1]]) === 1 ? num(a[k[0]]) : e1rm(num(a[k[0]]), num(a[k[1]])), from: 'the assessment' };
  // Paused variations: about 90% of the competition lift.
  if (VARIANT[exId]) { const b = bestE1rm(client, VARIANT[exId][0], date); if (b) return { kg: Math.round(b.kg * VARIANT[exId][1] * 10) / 10, from: `${b.from} (${EX[VARIANT[exId][0]].name.toLowerCase()} × ${VARIANT[exId][1]})` }; }
  return null;
}

/** Working weight for `reps` with `rir` reps in reserve, from a 1RM estimate (Epley, inverted). */
export const loadFor = (oneRm, reps, rir, exId) => roundTo(oneRm / (1 + (reps + rir) / 30), loadStep(exId));

/** Strength standard for "advanced": squat ≥ 1.5 × body weight and bench ≥ 1.2 × (men), 1.25 × and 0.8 × (women and unstated). */
export function strengthStandard(client) {
  const a = latestAssessment(client)?.values || {}, bw = num(a.weight);
  if (!bw) return { known: false };
  const male = client.sex === 'Male';
  const sq = bestE1rm(client, 'back-squat')?.kg, bp = bestE1rm(client, 'bench-press')?.kg;
  if (!sq && !bp) return { known: false };
  const need = { sq: male ? 1.5 : 1.25, bp: male ? 1.2 : 0.8 };
  const ok = [sq ? sq / bw >= need.sq : null, bp ? bp / bw >= need.bp : null].filter(x => x != null);
  const text = [sq && `squat ${(sq / bw).toFixed(2)}× body weight`, bp && `bench ${(bp / bw).toFixed(2)}×`].filter(Boolean).join(', ');
  return { known: true, met: ok.length > 0 && ok.every(Boolean), text, need };
}

