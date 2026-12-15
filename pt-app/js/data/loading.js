// Loads and periodisation: starting weights from estimated 1RMs, the effort
// target for each week of a training block, and how much to add next time.
import { EXERCISES } from './exercises.js';
import { riskProfile } from './screening.js';
import { clientLevel, heavyEligible } from './methods.js';
import { blockInfo } from './weekly.js';
import { loadStep, isLoadable, bestE1rm, loadFor, roundTo } from './strength.js';
export { loadStep, isLoadable, bestE1rm, loadFor, strengthStandard } from './strength.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const topReps = r => { const ns = String(r || '').match(/\d+/g); return ns ? Math.max(...ns.map(Number)) : null; };

/* ---------- the week's phase in the block ---------- */
// Strength wave (intermediate and above): 3-week cycle of rising load.
const WAVE = [{ sets: '3', reps: '8', pct: 0.70 }, { sets: '4', reps: '6', pct: 0.75 }, { sets: '5', reps: '4', pct: 0.80 }];

/**
 * What this week of the block asks for: reps in reserve, any extra sets, a strength wave.
 * Returns { label, rir, extraSet, wave, text }.
 */
export function weekPhase(client, date) {
  const b = blockInfo(client, date), { level } = clientLevel(client);
  const goal = client.goal?.primary || 'health', R = riskProfile(client);
  if (b.deload) return { label: 'Deload', rir: 4, text: `Deload week (${b.week} of ${b.length}): half the sets, ~10% lighter, nothing hard.` };
  const hard = Math.max(1, b.length - 1), k = Math.max(1, b.week);
  const head = `Block ${b.blockNo || 1} · week ${k} of ${b.length}`;
  if (R.gentle.length && (b.blockNo || 1) === 1 && k <= 2) return { label: 'Familiarise', rir: 4, text: `${head}: getting used to the exercises. Effort about 5–6 out of 10; technique first.` };
  if (goal === 'strength' && level !== 'beginner') {
    const w = WAVE[(k - 1) % 3];
    return { label: `Wave ${(k - 1) % 3 + 1}`, rir: 2, wave: w, text: `${head}: strength wave ${(k - 1) % 3 + 1} of 3 on the main lifts: ${w.sets} × ${w.reps} at about ${Math.round(w.pct * 100)}% of 1RM.` };
  }
  if (level === 'beginner' && ['strength', 'muscle'].includes(goal)) return { label: 'Linear', rir: 2, text: `${head}: add a little weight each session while every rep is clean (2 reps in reserve).` };
  // Accumulation: effort rises through the block; muscle gain adds a set in the second half.
  const rir = Math.max(1, 3 - Math.floor(((k - 1) * 2) / Math.max(1, hard - 1)));
  const extraSet = goal === 'muscle' && k > hard / 2;
  return { label: rir >= 3 ? 'Build' : rir === 2 ? 'Push' : 'Peak', rir, extraSet, text: `${head}: stop each set with about ${rir} rep${rir === 1 ? '' : 's'} in reserve${extraSet ? '; one extra set on accessories this week' : ''}.` };
}

/**
 * Apply the week's phase and starting loads to a freshly planned workout (in place).
 * Main lifts get the strength wave; loaded exercises get a weight from the client's 1RM estimate
 * (logs first, then the assessment), else an effort target to find the weight.
 */
export function planLoads(w, client, date) {
  const ph = weekPhase(client, date);
  w.phase = ph.text;
  if (ph.label === 'Deload') return w;
  let mainN = 0;
  for (const m of w.main || []) {
    if (m.type === 'cardio' || !EX[m.ex] || m.block) continue;
    const main = heavyEligible(m.ex) && /strength|top set|reserve/i.test(m.notes || '') && mainN++ < 2;
    if (ph.wave && main) Object.assign(m, { sets: ph.wave.sets, reps: ph.wave.reps });
    if (ph.extraSet && !heavyEligible(m.ex) && !/Core|Carry/.test(EX[m.ex].pattern)) { const n = topReps(m.sets) || 3; if (n < 4) m.sets = String(n + 1); }
    if (m.load || !isLoadable(m.ex)) continue;
    const one = bestE1rm(client, m.ex, date), reps = topReps(m.reps);
    if (one && reps && reps <= 20) {
      const kg = ph.wave && main ? roundTo(one.kg * ph.wave.pct, loadStep(m.ex)) : loadFor(one.kg, reps, ph.rir, m.ex);
      if (kg > 0) m.load = `${+kg.toFixed(2)} kg`;
      m.loadFrom = one.from;
    } else if (heavyEligible(m.ex)) m.load = `Find the weight: RPE ${10 - Math.min(ph.rir, 4)} (${ph.rir} in reserve)`;
  }
  return w;
}

/**
 * Next-time advice from the last attempt.
 * Adds load only when every set hit the top of the range and the effort allowed it;
 * jumps are a percentage (≈2.5% upper body, 5% lower) rounded to the kit's increments.
 */
export function progressionAdvice(client, last, exId, plannedReps, { deload = false } = {}) {
  if (!last) return '';
  const target = topReps(plannedReps) ?? topReps(last.planned.reps);
  if (!target) return '';
  const top = last.top, fmt = kg => `${+kg.toFixed(2)} kg`;
  if (deload) return top.kg ? `Deload: stay at or below ${fmt(top.kg)}; no increase this week.` : 'Deload: fewer sets, no extra reps this week.';
  const R = riskProfile(client), gentle = R.gentle.length > 0;
  const rpe = num((client.sessions || []).find(s => s.id === last.sessionId)?.report?.rpe);
  const allHit = last.sets.every(s => s.reps >= target);
  if (!allHit) return top.kg ? `Stay at ${fmt(top.kg)} and aim to beat ${last.totalReps} total reps.` : `Aim to beat ${last.totalReps} total reps.`;
  if (!top.kg) return 'Hit the top of the range on every set: add reps, slow the lowering or move up a version.';
  if (rpe != null && rpe >= 9) return `Hit ${target}+ reps at ${fmt(top.kg)}, but the session felt very hard (RPE ${rpe}): repeat ${fmt(top.kg)} once more before adding weight.`;
  const lower = (EX[exId]?.categories || []).some(c => ['Quads', 'Hamstrings', 'Glutes'].includes(c));
  const pct = gentle ? 0.05 : lower ? 0.05 : 0.025, step = loadStep(exId);
  const next = roundTo(top.kg * (1 + pct), step) > top.kg ? roundTo(top.kg * (1 + pct), step) : top.kg + step;
  const jump = (next - top.kg) / top.kg;
  if (gentle) return `Hit ${target}+ reps at ${fmt(top.kg)}: first add 1–2 reps or a slower lowering; when that is easy, move to ${fmt(next)} (no more than about 5% a week).`;
  return `Hit ${target}+ reps on every set at ${fmt(top.kg)}: try ${fmt(next)}${jump > 0.1 ? ` (a ${Math.round(jump * 100)}% jump: if it's too much, add reps at ${fmt(top.kg)} first)` : ''}.`;
}
