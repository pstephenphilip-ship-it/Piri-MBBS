// How long a planned workout takes, and how to restructure it to fit the
// session length (supersets, circuits, drop sets… as the client allows).
import { EXERCISES } from './exercises.js';
import { riskProfile } from './screening.js';
import { METHOD_BY_ID, TECHNIQUES, setType, applyMethod, recommendMethods, prescribeGoal, addTechniques } from './methods.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const COMPOUND = new Set(['Squat', 'Lunge', 'Hinge', 'Push', 'Pull']);
const isLift = m => m.type !== 'cardio' && EX[m.ex];

/** "2–3 min" → 150, "90 s–2 min" → 105, "0–15 s" → 7.5, "60" → 60 (seconds). */
export function secs(text, fallback = 60) {
  const s = String(text ?? '').trim();
  const range = s.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)\s*(min|s)\b/);
  if (range) return (+range[1] + +range[2]) / 2 * (range[3] === 'min' ? 60 : 1);
  const all = [...s.matchAll(/(\d+(?:\.\d+)?)\s*(min|s)\b/g)].map(x => +x[1] * (x[2] === 'min' ? 60 : 1));
  if (all.length) return all.reduce((a, b) => a + b) / all.length;
  const n = parseFloat(s);
  return Number.isFinite(n) ? (n > 10 ? n : n * 60) : fallback;
}

const PER_REP = { standard: 3.5, intent: 4, eccentric: 5, pause: 5, explosive: 2.5, steady: 3, slow: 7, rise: 4, isometric: 3.5 };

/** Seconds of work in set j of an exercise. */
function workSecs(m, j) {
  const r = String(m.reps ?? '');
  if (/\d\s*(s|min)\b/.test(r)) return secs(r, 30) * (/each (side|leg)/i.test(r) ? 2 : 1);
  if (/\d\s*m\b/.test(r)) return 30;                         // carries, "20–30 m"
  const seq = r.match(/^\d+(-\d+){2,}$/) ? r.split('-').map(Number) : null;
  const ns = (r.match(/\d+/g) || []).map(Number);
  const reps = seq ? (seq[j] ?? seq.at(-1)) : ns.length ? ns.reduce((a, b) => a + b) / ns.length : 10;
  return reps * (PER_REP[m.style] || 3.5);
}

// Plan for the top of a set range ("3–4" → 4) so estimates aren't optimistic.
const setsOf = m => { const ns = String(m.sets ?? '').match(/\d+/g); return ns ? Math.max(1, ...ns.map(Number)) : 3; };

/** Minutes for one main-workout item (sets × (work + rest) − last rest + setup). */
export function itemMinutes(m) {
  if (m.type === 'cardio') return +m.mins || 10;
  if (!EX[m.ex]) return 0;
  const n = setsOf(m), rest = secs(m.rest, 60);
  let t = 0;
  for (let j = 0; j < n; j++) t += workSecs(m, j) + (j < n - 1 ? rest : 0);
  const own = (m.log || []).some(r => r.type);
  if (own) for (let j = 0; j < n; j++) { const id = setType(m, j); if (TECHNIQUES[id]) t += TECHNIQUES[id].extra * (id === 'cluster' ? 1 / n : 1); }   // set-by-set choices
  else if (TECHNIQUES[m.tech]) t += TECHNIQUES[m.tech].extra;                 // the extra mini-sets
  else if (/drop set|rest-pause|forced reps/i.test(m.scheme || '')) t += 45;   // older plans
  return (t + 45) / 60;
}

/** {warm, main, cool, total} in minutes. */
export function estimate(w, minutes) {
  const warm = +w.ramp?.mins || (minutes && minutes <= 30 ? 7 : 10);   // the programme's warm-up, else a shorter RAMP for short sessions
  const main = (w.main || []).reduce((t, m) => t + itemMinutes(m), 0);
  const cool = (+w.cooldown?.mins || 0) + (w.statics || []).length * 0.75;
  return { warm, main, cool, total: Math.round(warm + main + cool) };
}

/** Default session length: the booking, else the client's usual length, else 60. */
export function defaultLength(client, event) {
  if (event?.duration) return +event.duration;
  const l = parseInt(client?.lifestyle?.values?.length);
  return Number.isFinite(l) ? l : 60;
}

const techNames = list => {
  const by = new Map();
  for (const m of list) { const n = TECHNIQUES[m.tech].name.toLowerCase(); by.set(n, [...(by.get(n) || []), EX[m.ex].name]); }
  return [...by].map(([n, xs]) => `${n} on ${xs.join(' and ')}`).join(', ');
};

/* ---------- fitting a workout to the time available ---------- */

const lower = t => { const s = String(t || ''); const m = s.match(/^(\d+(?:\.\d+)?)\s*[–-]\s*\d+(?:\.\d+)?\s*(min|s)$/); return m ? `${m[1]} ${m[2]}` : s.replace(/^(\d+\s*(?:s|min))\s*–.*$/, '$1'); };

/**
 * Work out a structure that fits `minutes`. Returns
 * { fits, before, after, method, steps[], workout } without touching `w`.
 */
export function fitToTime(w, client, minutes) {
  const before = estimate(w, minutes).total;
  const rec = recommendMethods(client);
  const level = rec.level, goal = rec.plan.primary;
  const ok = id => METHOD_BY_ID[id] && !rec.notAdvised.has(id);
  const lifts = w.main.filter(isLift);
  if (!lifts.length) return { fits: before <= minutes, before, after: before, steps: [], workout: w };

  // Candidate structures that keep the goal's dose, in order of preference.
  const PREF = {
    muscle: ['superset-ant', 'superset-same', 'drop', 'trisets', 'giant'],
    strength: ['superset-ant', 'cluster'],
    sport: ['superset-ant'],
    fatloss: ['superset-ant', 'circuit', 'giant'],
    fitness: ['circuit', 'superset-ant', 'giant'],
    health: ['superset-ant', 'circuit'],
    ageing: ['superset-ant', 'circuit'],
    mobility: ['superset-ant', 'circuit'],
  }[goal] || ['superset-ant', 'circuit'];
  // Frail, neurological, cardiac, pregnant and similar clients keep straight sets
  // with full rests: trim the session instead of grouping exercises.
  const cands = riskProfile(client).gentle.length ? [] : level === 'beginner' ? ['circuit'] : PREF;

  const trimmed = (c, steps) => {
    const t = () => estimate(c, minutes).total;
    // A drop set or rest-pause on the last set does the work of an extra set.
    const swap = c.main.filter(m => isLift(m) && ['drop', 'rest-pause'].includes(m.tech) && setsOf(m) > 2);
    if (t() > minutes && swap.length) { swap.forEach(m => { m.sets = String(setsOf(m) - 1); }); steps.push(`one set fewer where the last set is a ${[...new Set(swap.map(m => TECHNIQUES[m.tech].name.toLowerCase()))].join(' or ')}`); }
    const trim = (fn, label) => { if (t() <= minutes) return; let changed = false; for (const m of c.main.filter(isLift)) changed = fn(m) || changed; if (changed) steps.push(label); };
    trim(m => { const r = lower(m.rest); if (r !== m.rest) { m.rest = r; return true; } }, 'rests at the short end of the range');
    trim(m => { if (!COMPOUND.has(EX[m.ex].pattern) && setsOf(m) > 2) { m.sets = String(setsOf(m) - 1); return true; } }, 'one set fewer on accessories');
    trim(m => { if (COMPOUND.has(EX[m.ex].pattern) && setsOf(m) > 2) { m.sets = String(setsOf(m) - 1); return true; } }, 'one set fewer on main lifts');
    return t();
  };

  // As planned first (goal doses if no method), then each structure.
  const current = { id: w.method || '', c: structuredClone(w), steps: [] };
  if (!METHOD_BY_ID[w.method]) { prescribeGoal(current.c.main, rec.plan); addTechniques(current.c.main, client, rec.plan); }
  const options = [current];
  for (const id of [...new Set(cands)].filter(ok)) {
    if (id === w.method) continue;
    const c = structuredClone(w);
    applyMethod(c, id, client, { plan: rec.plan });
    const steps = [METHOD_BY_ID[id].name];
    const tech = c.main.filter(m => isLift(m) && TECHNIQUES[m.tech]?.extra);
    if (tech.length) steps.push(techNames(tech));
    options.push({ id, c, steps });
  }
  // Prefer the least change: untrimmed fit, then a fit after trimming, in preference order.
  for (const o of options) o.raw = estimate(o.c, minutes).total;
  let best = options.find(o => o.raw <= minutes);
  if (!best) { for (const o of options) o.t = trimmed(o.c, o.steps); const order = [...options.slice(1), options[0]]; best = order.find(o => o.t <= minutes) || order.slice().sort((a, b) => a.t - b.t)[0]; }
  const after = estimate(best.c, minutes).total;
  // Still over: how many exercises to drop (accessories from the end first).
  let drop = 0;
  if (after > minutes) {
    let left = after - minutes;
    const order = best.c.main.filter(isLift).slice().reverse().sort((a, b) => (COMPOUND.has(EX[a.ex].pattern) ? 1 : 0) - (COMPOUND.has(EX[b.ex].pattern) ? 1 : 0));
    for (const m of order) { if (left <= 0) break; left -= itemMinutes(m); drop++; }
  }
  best.c.method = best.id;
  return { fits: after <= minutes, before, after, drop, method: best.id, steps: best.steps, workout: best.c, unchanged: best === current && !best.steps.length && after === before };
}
