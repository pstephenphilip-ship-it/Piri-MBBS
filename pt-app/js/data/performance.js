// Performance history: what a client lifted on each exercise across their
// workout sessions (client.sessions[].workout.main[].log = [{ kg, reps }]).
import { EXERCISES } from './exercises.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };

/** Parse older free-text actuals like "3x10 @ 60kg" or "3×10 @ 20 kg". */
function parseLegacy(text) {
  const m = String(text || '').match(/(\d+)\s*[x×]\s*(\d+)(?:\s*(?:@|at)\s*([\d.,]+)\s*kg)?/i);
  if (!m) return [];
  return Array.from({ length: Math.min(+m[1], 10) }, () => ({ kg: m[3] ? num(m[3]) : null, reps: +m[2] }));
}

/** The sets actually performed for one main-workout item. */
export function setsOf(item) {
  const logged = (item.log || []).filter(r => r.type !== 'warmup').map(r => ({ kg: num(r.kg), reps: num(r.reps) })).filter(r => r.reps != null && r.reps > 0);   // warm-ups don't count
  return logged.length ? logged : parseLegacy(item.actual);
}

/** Epley estimated one-rep max (only meaningful for loaded sets of up to ~12 reps). */
export const e1rm = (kg, reps) => kg && reps ? Math.round(kg * (1 + Math.min(reps, 12) / 30) * 10) / 10 : null;
const fmtKg = kg => kg == null ? 'BW' : `${+kg.toFixed(2)} kg`;

/** "60 kg × 10, 10, 8" when the load is constant, otherwise "60×10 · 65×8". */
export function fmtSets(sets) {
  if (!sets.length) return '';
  const kgs = new Set(sets.map(s => s.kg));
  if (kgs.size === 1) return `${fmtKg(sets[0].kg)} × ${sets.map(s => s.reps).join(', ')}`;
  return sets.map(s => `${s.kg == null ? 'BW' : +s.kg.toFixed(2)}×${s.reps}`).join(' · ');
}

function entry(session, item) {
  const sets = setsOf(item);
  if (!sets.length) return null;
  const top = sets.reduce((a, b) => (b.kg ?? 0) > (a.kg ?? 0) || ((b.kg ?? 0) === (a.kg ?? 0) && b.reps > a.reps) ? b : a);
  return {
    sessionId: session.id, date: session.date, sets, top,
    summary: fmtSets(sets),
    e1rm: Math.max(0, ...sets.map(s => e1rm(s.kg, s.reps) || 0)) || null,
    volume: sets.reduce((t, s) => t + (s.kg || 0) * s.reps, 0),
    totalReps: sets.reduce((t, s) => t + s.reps, 0),
    planned: { sets: item.sets, reps: item.reps, load: item.load },
  };
}

/**
 * Every recorded attempt at an exercise, newest first.
 * `exclude` skips the session being edited; `before` keeps only earlier dates.
 */
export function exerciseHistory(client, exId, { exclude, before } = {}) {
  const out = [];
  for (const s of client.sessions || []) {
    if (s.kind !== 'workout' || s.id === exclude || (before && s.date > before)) continue;
    for (const item of s.workout?.main || []) if (item.ex === exId) { const e = entry(s, item); if (e) out.push(e); }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || (b.sessionId > a.sessionId ? 1 : -1));
}

/** All exercises the client has logged, most recently trained first. */
export function performedExercises(client) {
  const ids = new Set((client.sessions || []).flatMap(s => (s.workout?.main || []).filter(m => m.ex).map(m => m.ex)));
  return [...ids].map(id => ({ id, ex: EX[id], history: exerciseHistory(client, id) }))
    .filter(x => x.ex && x.history.length)
    .sort((a, b) => b.history[0].date.localeCompare(a.history[0].date));
}

/** Top of a planned rep range: "8-12" → 12, "10" → 10. */
const repTarget = r => { const ns = String(r || '').match(/\d+/g); return ns ? Math.max(...ns.map(Number)) : null; };

/** A simple double-progression hint from the last attempt. */
export function progressionHint(last, exId, plannedReps) {
  if (!last) return '';
  const target = repTarget(plannedReps) ?? repTarget(last.planned.reps);
  const top = last.top;
  if (!target) return '';
  const lower = (EX[exId]?.categories || []).some(c => c === 'Quads' || c === 'Hamstrings');
  if (last.sets.every(s => s.reps >= target)) {
    return top.kg ? `Hit ${target}+ reps on every set at ${fmtKg(top.kg)}: try ${fmtKg(top.kg + (lower ? 5 : 2.5))}.` : `Hit ${target}+ reps on every set: add reps, slow the tempo or progress the exercise.`;
  }
  return top.kg ? `Stay at ${fmtKg(top.kg)} and aim to beat ${last.totalReps} total reps.` : `Aim to beat ${last.totalReps} total reps.`;
}
