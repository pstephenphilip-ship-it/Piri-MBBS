// Loads and periodisation: starting weights from estimated 1RMs, the effort
// target for each week of a training block, and how much to add next time.
import { EXERCISES } from './exercises.js';
import { riskProfile } from './screening.js';
import { clientLevel, heavyEligible } from './methods.js';
import { blockInfo } from './weekly.js';
import { loadStep, isLoadable, bestE1rm, loadFor, roundTo } from './strength.js';
import { sportProfile, COMP } from './sport.js';
export { loadStep, isLoadable, bestE1rm, loadFor, strengthStandard } from './strength.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const topReps = r => { const ns = String(r || '').match(/\d+/g); return ns ? Math.max(...ns.map(Number)) : null; };

/* ---------- the week's phase in the block ---------- */
// Strength wave (intermediate and above): 3-week cycle of rising load.
const WAVE = [{ sets: '3', reps: '8', pct: 0.70 }, { sets: '4', reps: '6', pct: 0.75 }, { sets: '5', reps: '4', pct: 0.80 }];

// Powerlifting build-up by weeks to the meet: competition lifts as % of estimated max.
// 8–5 weeks out: 3–5 reps at 75–85%; 4–2 weeks: a heavy single then back-off sets (85–95%); last week: openers; meet week: light.
const MEET = {
  8: { sets: '4', reps: '5', pct: 0.75, rpe: 7 }, 7: { sets: '4', reps: '5', pct: 0.78, rpe: 7 }, 6: { sets: '4', reps: '4', pct: 0.81, rpe: 7.5 }, 5: { sets: '4', reps: '3', pct: 0.84, rpe: 8 },
  4: { sets: '4', reps: '1 + 3×3', backN: '3 × 3', single: 0.90, pct: 0.85, rpe: 8, accLess: 0 }, 3: { sets: '4', reps: '1 + 3×2', backN: '3 × 2', single: 0.92, pct: 0.87, rpe: 8.5, accLess: 1 },
  2: { sets: '3', reps: '1 + 2×2', backN: '2 × 2', single: 0.95, pct: 0.88, rpe: 9, accLess: 1 },
  1: { sets: '2–3', reps: '1', pct: 0.90, rpe: 7.5, accLess: 2, openers: true }, 0: { sets: '2', reps: '2', pct: 0.65, rpe: 5, accLess: 9, light: true },
};
function meetPhase(client, date) {
  const sp = sportProfile(client, date);
  if (sp?.kind !== 'powerlifting' || sp.weeksOut == null) return null;
  const w = sp.weeksOut;
  if (w < 0 && w >= -2) return { label: 'Recovery', rir: 4, meet: { sets: '3', reps: '5', pct: 0.65, rpe: 6, accLess: 1 }, text: `${-w} week${w === -1 ? '' : 's'} after the meet: easy recovery work at about 65%, no heavy singles.` };
  if (w < 0 || w > 8) return null;
  const m = MEET[w];
  const text = m.light ? 'Meet week: light technique sets early in the week (about 65%), then rest 2 days before the meet.'
    : m.openers ? '1 week out: openers only. 2–3 singles at the planned first attempt (about 90%), half the accessory work.'
    : m.single ? `${w} weeks out: work up to a single at about ${Math.round(m.single * 100)}% (RPE ${m.rpe}), then back-off sets at ${Math.round(m.pct * 100)}%.`
    : `${w} weeks out: competition lifts ${m.sets} × ${m.reps} at about ${Math.round(m.pct * 100)}% (RPE ${m.rpe}).`;
  return { label: m.light ? 'Meet week' : m.openers ? 'Openers' : m.single ? 'Peaking' : 'Meet build-up', rir: m.single ? 1 : 2, meet: m, text };
}

/**
 * What this week of the block asks for: reps in reserve, any extra sets, a strength wave.
 * Returns { label, rir, extraSet, wave, text }.
 */
export function weekPhase(client, date) {
  const pl = meetPhase(client, date);
  if (pl) return pl;   // the meet replaces the usual blocks and deloads
  const b = blockInfo(client, date), { level } = clientLevel(client);
  const goal = client.goal?.primary || 'health', R = riskProfile(client);
  const sp = sportProfile(client, date), keepFresh = sp && (sp.inSeason || sp.endurance);
  if (b.deload) return { label: 'Deload', rir: 4, text: `Deload week (${b.week} of ${b.length}): half the sets, ~10% lighter, nothing hard.` };
  const hard = Math.max(1, b.length - 1), k = Math.max(1, b.week);
  const head = `Block ${b.blockNo || 1} · week ${k} of ${b.length}`;
  if (R.gentle.length && (b.blockNo || 1) === 1 && k <= 2) return { label: 'Familiarise', rir: 4, text: `${head}: getting used to the exercises. Effort about 5–6 out of 10; technique first.` };
  if (goal === 'strength' && level !== 'beginner' && !keepFresh) {
    const w = WAVE[(k - 1) % 3];
    return { label: `Wave ${(k - 1) % 3 + 1}`, rir: 2, wave: w, text: `${head}: strength wave ${(k - 1) % 3 + 1} of 3 on the main lifts: ${w.sets} × ${w.reps} at about ${Math.round(w.pct * 100)}% of 1RM.` };
  }
  if (level === 'beginner' && ['strength', 'muscle'].includes(goal)) return { label: 'Linear', rir: 2, text: `${head}: add a little weight each session while every rep is clean (2 reps in reserve).` };
  // Accumulation: effort rises through the block; muscle gain adds a set in the second half.
  // In season and endurance athletes: never closer than 2 reps from failure.
  const rir = Math.max(keepFresh ? 2 : 1, 3 - Math.floor(((k - 1) * 2) / Math.max(1, hard - 1)));
  const extraSet = goal === 'muscle' && k > hard / 2;
  return { label: rir >= 3 ? 'Build' : rir === 2 ? 'Push' : 'Peak', rir, extraSet, text: `${head}: stop each set with about ${rir} rep${rir === 1 ? '' : 's'} in reserve${extraSet ? '; one extra set on accessories this week' : ''}.` };
}

/**
 * Apply the week's phase and starting loads to a freshly planned workout (in place).
 * Main lifts get the strength wave; loaded exercises get a weight from the client's 1RM estimate
 * (logs first, then the assessment), else an effort target to find the weight.
 */
const M_ACC = m => (m.accLess || 0) > 0;
export function planLoads(w, client, date) {
  const ph = weekPhase(client, date);
  w.phase = ph.text;
  if (ph.label === 'Deload') return w;
  let mainN = 0;
  for (const m of w.main || []) {
    if (m.type === 'cardio' || !EX[m.ex] || m.block) continue;
    // Powerlifting meet build-up: competition lifts by % of max; accessories trimmed as the meet nears.
    if (ph.meet) {
      if (COMP.has(m.ex)) {
        const M = ph.meet, one = bestE1rm(client, m.ex, date), st = loadStep(m.ex);
        Object.assign(m, { sets: M.sets, reps: M.reps });
        if (one) { m.load = M.single ? `${roundTo(one.kg * M.single, st)} kg single, then ${M.backN} at ${roundTo(one.kg * M.pct, st)} kg` : `${roundTo(one.kg * M.pct, st)} kg`; m.loadFrom = one.from; }
        else m.load = M.single ? `Single at RPE ${M.rpe}, then back-off sets about 5–8% lighter` : `RPE ${M.rpe}`;
        continue;
      }
      if (M_ACC(ph.meet) && !/Core/.test(EX[m.ex].pattern)) { const n = topReps(m.sets) || 3; m.sets = String(Math.max(1, n - ph.meet.accLess)); }
    }
    const main = heavyEligible(m.ex) && /strength|top set|reserve|competition lift/i.test(m.notes || '') && mainN++ < 2;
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
