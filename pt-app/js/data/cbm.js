// Core, balance and mobility: what each session should include for the
// client's goals and assessment results, and when to move up a step.
import { EXERCISES } from './exercises.js';
import { exerciseHistory } from './performance.js';
import { latestAssessment, screening, riskProfile } from './screening.js';
import { clientLevel } from './methods.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const LV = ['beginner', 'intermediate', 'advanced'], EXLV = ['Beginner', 'Intermediate', 'Advanced'];

/* ---------- progression ladders (easiest first) ---------- */
export const LADDERS = {
  'Anti-extension': ['bear-plank', 'dead-bug', 'plank', 'hollow-hold', 'ab-wheel-rollout'],
  'Anti-rotation': ['bird-dog', 'plank-shoulder-tap', 'pallof-press'],
  'Anti-lateral flexion': ['side-plank', 'suitcase-carry', 'copenhagen-plank'],
  'Lateral flexion': ['side-plank', 'side-crunch-box'],
  Rotation: ['seated-cable-rotation', 'cable-woodchop', 'med-ball-rotational-throw', 'landmine-rotation'],
  Flexion: ['reverse-crunch', 'crunch', 'cable-crunch', 'hanging-knee-raise', 'hanging-leg-raise'],
  Extension: ['glute-bridge', 'back-extension'],
  Balance: ['tandem-stance', 'single-leg-stand', 'heel-to-toe-walk', 'star-reach', 'step-down', 'single-leg-ball-catch', 'lateral-hop-stick'],
  // Mobility: from supported / small range to loaded, full range and standing.
  Ankle: ['ankle-knee-to-wall', 'deep-squat-hold', 'cossack-squat'],
  Hip: ['hip-cars', 'ninety-ninety-switch', 'couch-stretch', 'deep-squat-hold', 'cossack-squat'],
  'Thoracic spine': ['foam-roller-t-spine', 'thread-the-needle'],
  Shoulder: ['wall-slide', 'shoulder-cars', 'band-pass-through'],
};
export const LADDER_LABEL = k => ['Ankle', 'Hip', 'Thoracic spine', 'Shoulder'].includes(k) ? `${k} mobility` : k === 'Balance' ? 'Balance' : `Core: ${k.toLowerCase()}`;
export const BLOCK_LABEL = { core: 'Core', balance: 'Balance', mobility: 'Mobility' };
export const blockOf = exId => { const e = EX[exId]; if (!e) return ''; return e.pattern === 'Mobility' ? 'mobility' : e.pattern === 'Balance' ? 'balance' : (e.categories[0] === 'Abs' || e.fn) && e.pattern !== 'Hinge' && e.pattern !== 'Lunge' ? 'core' : ''; };

/** The ladder an exercise sits on (and its step), or null. */
export function ladderOf(exId) {
  const e = EX[exId]; if (!e) return null;
  const own = e.pattern === 'Balance' ? 'Balance' : e.fn;
  // Its own function's ladder first; otherwise whichever ladder lists it (e.g. bird dog sits on anti-rotation).
  const key = LADDERS[own]?.includes(exId) ? own : Object.keys(LADDERS).find(k => LADDERS[k].includes(exId));
  if (!key) return null;
  const list = LADDERS[key];
  return { key, list, step: list.indexOf(exId) };
}

/* ---------- doses ---------- */
const HOLD = new Set(['copenhagen-short', 'neck-isometric', 'plank', 'side-plank', 'hollow-hold', 'bear-plank', 'copenhagen-plank', 'tandem-stance', 'single-leg-stand', 'couch-stretch', 'deep-squat-hold', 'wall-sit']);
const EACH = new Set(['copenhagen-short', 'side-plank', 'copenhagen-plank', 'side-crunch-box', 'cable-woodchop', 'med-ball-rotational-throw', 'landmine-rotation', 'pallof-press', 'tandem-stance', 'single-leg-stand', 'couch-stretch', 'bird-dog', 'dead-bug']);
const SPECIAL = {
  'suitcase-carry': { reps: '20–30 m each hand', rest: '60 s' }, 'farmer-carry': { reps: '20–30 m', rest: '60 s' },
  'plank-shoulder-tap': { reps: '10–16 taps' }, 'heel-to-toe-walk': { reps: '10–15 steps' }, 'star-reach': { reps: '9 reaches each leg' },
  'step-down': { reps: '6–10 each leg', rest: '60 s' }, 'single-leg-ball-catch': { reps: '8–12 catches each leg' }, 'lateral-hop-stick': { reps: '5–6 each side', rest: '60 s' },
  'sit-to-stand': { reps: '8–12', rest: '60 s' }, 'med-ball-rotational-throw': { reps: '5–8 each side', rest: '60 s', style: 'explosive' },
  'hanging-leg-raise': { reps: '6–12', rest: '60–90 s' }, 'ab-wheel-rollout': { reps: '6–10', rest: '60–90 s' },
};
/** Sets, reps, rest and rep style for a core, balance or mobility exercise. */
export function cbmDose(exId, level = 'beginner') {
  const e = EX[exId], block = blockOf(exId), each = EACH.has(exId) ? ' each side' : '';
  const hold = level === 'beginner' ? '15–30 s' : level === 'advanced' ? '30–45 s' : '20–40 s';
  let d;
  if (block === 'mobility') d = HOLD.has(exId) ? { sets: '2', reps: `30–60 s${each}`, rest: '30 s', style: 'slow' } : { sets: '2', reps: '8–10 slow reps', rest: '30 s', style: 'slow' };
  else if (block === 'balance') d = { sets: '2–3', reps: `20–30 s${each || ' each side'}`, rest: '30 s', style: 'standard' };
  else d = HOLD.has(exId) ? { sets: '3', reps: `${hold}${each}`, rest: '45 s', style: 'standard' } : { sets: '2–3', reps: `${level === 'beginner' ? '8–10' : '10–12'}${each}`, rest: '45 s', style: 'standard' };
  return { ...d, ...(SPECIAL[exId] || {}), ...(e?.pattern === 'Carry' ? { style: 'steady' } : {}) };
}

/* ---------- mastery and the next step ---------- */
const top = r => { const ns = String(r || '').match(/\d+/g); return ns ? Math.max(...ns.map(Number)) : null; };
const bottom = r => { const ns = String(r || '').match(/\d+/g); return ns ? Math.min(...ns.map(Number)) : null; };
const unitOf = r => /\d\s*s\b/.test(r) ? ' s' : /\d\s*m\b/.test(r) ? ' m' : ' reps';

/** Sessions needed at the top of the target before moving up. Balance moves slower: 3 sessions over at least 2 weeks. */
const needFor = exId => EX[exId]?.pattern === 'Balance' ? 3 : 2;
const daysBetween = (a, b) => Math.abs(new Date(a) - new Date(b)) / 864e5;

/** Has the client hit the top of the target on every set in the last 2 sessions (3 over 2+ weeks for balance)? */
export function mastery(client, exId, plannedReps, opts = {}) {
  const need = needFor(exId);
  const hist = exerciseHistory(client, exId, opts).slice(0, need);
  const target = top(plannedReps) ?? top(hist[0]?.planned.reps);
  if (!target) return { ready: false, target: null, unit: '', done: 0, need };
  const ok = h => h.sets.length && h.sets.every(s => s.reps >= target);
  const done = hist.filter(ok).length;
  // Struggling: short of the bottom of the target, or pain reported, in each of the last 2 sessions.
  const low = bottom(plannedReps) ?? bottom(hist[0]?.planned.reps);
  const sessions = client.sessions || [];
  const pain = h => { const r = sessions.find(x => x.id === h.sessionId)?.report || {}; return r.feel === 'Unwell / in pain' || (r.pain && !/^\s*(none|no|n\/a|-)\b/i.test(r.pain)); };
  const hard = h => (low != null && h.sets.some(s => s.reps < low)) || pain(h);
  const struggling = hist.length >= 2 && hist.slice(0, 2).every(hard);
  const spread = need < 3 || (hist.length >= need && daysBetween(hist[0].date, hist[need - 1].date) >= 14);
  return { ready: hist.length >= need && done === need && spread && !struggling, need, waiting: done === need && !spread, struggling, painful: hist.some(pain), target, low, unit: unitOf(plannedReps || hist[0]?.planned.reps || ''), done, tried: hist.length };
}

/**
 * What this client may be given on a ladder.
 * no: avoid list plus balance steps beyond what their tests allow; caution: use only if nothing else fits;
 * strict: no exercises above the client's level (frail, neurological, pregnant and similar clients).
 */
export function guard(client) {
  const sc = screening(client), r = riskProfile(client), B = LADDERS.Balance;
  const no = new Set(sc.avoid.keys());
  const has = id => r.ids.includes(id);
  // No single-leg drills beyond a supported stand until they can stand 10 s on one leg (or no test and frail).
  if ((r.balMin != null && r.balMin < 10) || (r.balMin == null && r.gentle.length)) B.slice(3).forEach(id => no.add(id));
  // Catching and hopping only with good balance and no falls risk.
  const reactiveOk = (r.balMin != null ? r.balMin >= 20 : !r.gentle.length) && (r.tug == null || r.tug <= 12) && !r.fallsRisk && !has('osteoporosis') && !r.neuro.length && !has('pregnant');
  if (!reactiveOk) B.slice(5).forEach(id => no.add(id));
  const supported = r.gentle.length > 0 || r.fallsRisk || (r.tug != null && r.tug > 13.5);
  return { avoid: sc.avoid, no, caution: sc.caution, strict: r.gentle.length > 0, supported, gentle: r.gentle, seated: r.nonAmbulant };
}
const asGuard = g => g?.no ? g : g instanceof Map ? { avoid: g, no: new Set(g.keys()), caution: new Map(), strict: false } : g;
const levelOk = (id, level, g) => EXLV.indexOf(EX[id].level) <= LV.indexOf(level) + (g.strict ? 0 : 1);
// Strict pass skips caution items; the loose pass allows them (with a support note added by the caller).
const fits = (id, level, g, loose = false) => !!EX[id] && !g.no.has(id) && (loose || !g.caution.has(id)) && levelOk(id, level, g);
const findFit = (ids, level, g) => ids.find(x => fits(x, level, g)) || (g.strictOnly ? undefined : ids.find(x => fits(x, level, g, true)));
/** Coaching note for an exercise picked despite a caution, or a balance drill for someone who needs support. */
export function safetyNote(id, g) {
  const out = [];
  if (g.caution?.has(id)) out.push(`Caution (${g.caution.get(id).join(', ')}): supervise closely, use the easiest version and stop if symptoms appear.`);
  if (g.supported && EX[id]?.pattern === 'Balance') out.push('With support: stand next to a wall or rail with a hand on it, trainer within arm\'s reach.');
  return out.join(' ');
}

/** The next exercise up the ladder that suits the client, or null. */
export function nextStep(exId, client, g = guard(client)) {
  const l = ladderOf(exId); if (!l) return null;
  g = asGuard(g);
  const { level } = clientLevel(client);
  const id = l.list.slice(l.step + 1).find(x => fits(x, level, g));
  return id ? EX[id] : null;
}

/** The step below on the ladder that suits the client, or null. */
export function prevStep(exId, client, g = guard(client)) {
  const l = ladderOf(exId); if (!l) return null;
  g = asGuard(g);
  const id = l.list.slice(0, l.step).reverse().find(x => EX[x] && !g.avoid.has(x));
  return id ? EX[id] : null;
}

/** A coaching hint for a core, balance or mobility exercise, or null if it isn't on a ladder. */
export function ladderHint(client, exId, plannedReps, opts = {}) {
  const l = ladderOf(exId); if (!l) return null;
  const m = mastery(client, exId, plannedReps, opts);
  const g = guard(client), next = nextStep(exId, client, g);
  const goal = m.target ? `${m.target}${m.unit} on every set` : 'the top of the target on every set';
  if (m.struggling) {
    const down = prevStep(exId, client, g);
    const why = m.painful ? 'Pain or discomfort reported' : `Short of ${m.low}${m.unit} on some sets`;
    return { ready: false, struggling: true, next, down, text: `${why} in the last 2 sessions. ${down ? `Step down to ${down.name}, or lower the target.` : 'Lower the target or shorten the range until it feels solid.'}` };
  }
  const sess = `${m.need} sessions${m.need > 2 ? ' over at least 2 weeks' : ''}`;
  if (m.ready) return { ready: true, next, text: next ? `Mastered: ${goal} in the last ${sess}. Next step: ${next.name}.` : `Mastered, and it's the top of this ladder: add load, time or one of the harder versions.` };
  return { ready: false, next, text: next ? `Step ${l.step + 1} of ${l.list.length}. Hit ${goal} in ${m.need} sessions in a row${m.need > 2 ? ' over at least 2 weeks' : ''} to move on to ${next.name}${m.waiting ? ' (targets hit: wait until the 2 weeks are up)' : m.done ? ` (${m.done} of ${m.need} so far)` : ''}.` : `Top step of this ladder. Keep building ${goal}.` };
}

/* ---------- what each session should include ---------- */
const CORE_ORDER = {
  strength: ['Anti-extension', 'Anti-rotation', 'Anti-lateral flexion', 'Extension'],
  muscle: ['Anti-extension', 'Anti-lateral flexion', 'Anti-rotation', 'Flexion', 'Lateral flexion'],
  sport: ['Rotation', 'Anti-rotation', 'Anti-lateral flexion', 'Anti-extension'],
  fatloss: ['Anti-extension', 'Anti-lateral flexion', 'Anti-rotation', 'Flexion'],
  fitness: ['Anti-extension', 'Anti-rotation', 'Anti-lateral flexion', 'Flexion'],
  health: ['Anti-extension', 'Anti-rotation', 'Anti-lateral flexion', 'Extension'],
  ageing: ['Anti-extension', 'Anti-rotation', 'Anti-lateral flexion', 'Extension'],
  mobility: ['Anti-extension', 'Anti-rotation', 'Extension'],
};
const COUNTS = {
  ageing: { core: 1, balance: 2, mobility: 1, why: 'Healthy ageing: balance and core every session to cut falls risk.' },
  mobility: { core: 1, balance: 0, mobility: 3, why: 'Moving better: a mobility block every session, with core to support it.' },
  sport: { core: 1, balance: 1, mobility: 0, why: 'Sport: rotational core and reactive balance for the demands of play.' },
  strength: { core: 2, balance: 0, mobility: 0, why: 'Strength: a strong, stiff trunk carries heavier lifts.' },
  muscle: { core: 2, balance: 0, mobility: 0, why: 'Muscle gain: direct core work to finish the session.' },
  fatloss: { core: 2, balance: 0, mobility: 0, why: 'Fat loss: core work to finish, kept moving.' },
  fitness: { core: 2, balance: 0, mobility: 0, why: 'Fitness: core endurance to finish the session.' },
  health: { core: 2, balance: 0, mobility: 0, why: 'Health: core endurance for everyday posture and back care.' },
};
// Mobility drills for each assessment finding.
const FINDINGS = [
  ['shoulder', v => { const a = num(v.shL), b = num(v.shR); return (a != null || b != null) && Math.min(a ?? 99, b ?? 99) < -10; }, 'Shoulder reach limited', ['wall-slide', 'thread-the-needle', 'shoulder-cars']],
  ['sitreach', v => num(v.sitreach) != null && num(v.sitreach) < 0, 'Sit and reach short of the toes', ['ninety-ninety-switch', 'hip-cars', 'deep-squat-hold']],
  ['mvSquat', v => ['Needs work'].includes(v.mvSquat), 'Squat pattern needs work', ['ankle-knee-to-wall', 'deep-squat-hold']],
  ['mvOverheadreach', v => ['Needs work'].includes(v.mvOverheadreach), 'Overhead reach needs work', ['wall-slide', 'foam-roller-t-spine']],
  ['mvLunge', v => ['Needs work'].includes(v.mvLunge), 'Lunge pattern needs work', ['couch-stretch', 'ankle-knee-to-wall']],
  ['mvHinge', v => ['Needs work'].includes(v.mvHinge), 'Hinge pattern needs work', ['hip-cars', 'ninety-ninety-switch']],
];
const MOBILITY_DEFAULT = ['ankle-knee-to-wall', 'ninety-ninety-switch', 'thread-the-needle', 'wall-slide', 'hip-cars', 'shoulder-cars'];

/** Where on a ladder to start: the furthest step used (one up if mastered), else from level and tests. */
function ladderStart(client, list, startIdx, level, g, before) {
  // Resume from the step used most recently (so a step down sticks).
  let best = -1, bestId = null, bestDate = '';
  for (const [i, id] of list.entries()) { const h = exerciseHistory(client, id, { before })[0]; if (h && h.date >= bestDate) { best = i; bestId = id; bestDate = h.date; } }
  if (bestId) {
    const h = exerciseHistory(client, bestId, { before })[0];
    const m = mastery(client, bestId, h.planned.reps, { before });
    const from = m.ready ? best + 1 : m.struggling ? Math.max(0, best - 1) : best;
    const id = findFit(m.struggling ? list.slice(0, from + 1).reverse() : list.slice(from), level, g) || findFit(list.slice(0, from + 1).reverse(), level, g);
    if (id) return { id, why: m.ready ? `moved up from ${EX[bestId].name}` : m.struggling && id !== bestId ? `stepped down from ${EX[bestId].name}` : 'continuing from last time' };
  }
  const id = list.slice(startIdx).find(x => fits(x, level, g)) || list.slice(0, startIdx).reverse().find(x => fits(x, level, g))
    || findFit(list.slice(startIdx), level, g) || findFit(list.slice(0, startIdx).reverse(), level, g);
  return id ? { id, why: '' } : null;
}

/**
 * The core, balance and mobility exercises for a new session.
 * Returns { items: [{ex, block, why, ...dose}], summary, findings }.
 */
export function planCbm(client, { date, exclude, counts, skip, slot } = {}) {
  const { level, conditions: ids } = clientLevel(client);
  const g = guard(client), avoid = g.avoid;
  const goal = COUNTS[client.goal?.primary] ? client.goal.primary : 'health';
  const side = client.goal?.secondary || [];
  const a = latestAssessment(client)?.values || {};
  const want = { ...COUNTS[goal] };
  const notes = [want.why];

  if (side.includes('mobility')) want.mobility = Math.max(want.mobility, 1);
  if (side.includes('ageing')) want.balance = Math.max(want.balance, 1);
  if (side.includes('sport')) want.balance = Math.max(want.balance, 1);
  const balL = num(a.balL), balR = num(a.balR), bal = balL != null || balR != null ? Math.min(balL ?? 99, balR ?? 99) : null;
  const tug = num(a.tug), chair = num(a.chair);
  if (bal != null && bal < 10) { want.balance = Math.max(want.balance, 2); notes.push(`Single-leg balance ${bal} s (under 10 s): balance work every session.`); }
  else if ((tug != null && tug > 12) || (chair != null && chair < 12)) { want.balance = Math.max(want.balance, 1); notes.push('Falls-risk test result: balance work every session.'); }
  else if (ids.includes('older')) want.balance = Math.max(want.balance, 1);

  const findings = FINDINGS.filter(([, test]) => test(a));
  if (findings.length) { want.mobility = Math.max(want.mobility, Math.min(2, findings.length)); notes.push(`Mobility from the assessment: ${findings.map(f => f[2].toLowerCase()).join('; ')}.`); }
  if (ids.includes('hypermobility') && !counts) { want.mobility = 0; want.balance = Math.max(want.balance, 1); notes.push('Hypermobility: balance and control instead of mobility drills.'); }
  if (counts) Object.assign(want, counts);   // set by the programme for this day
  const plank = num(a.plank);
  const coreLevel = plank != null ? (plank < 30 ? 'beginner' : plank < 60 ? 'intermediate' : 'advanced') : level;
  if (plank != null) notes.push(`Plank ${plank} s: core starts at ${coreLevel} level.`);

  // Rotate core functions: those used most recently go to the back of the queue.
  const recent = (client.sessions || []).filter(s => s.kind === 'workout' && s.id !== exclude && (!date || s.date <= date))
    .sort((x, y) => y.date.localeCompare(x.date)).slice(0, 3);
  const usedFns = recent.flatMap(s => (s.workout?.main || []).filter(m => m.block === 'core').map(m => ladderOf(m.ex)?.key)).filter(Boolean);
  // Seated clients: core work that can be done from the chair.
  let order = g.seated ? ['Anti-rotation', 'Rotation'] : [...CORE_ORDER[goal]];
  // Programme days keep the same core functions all block (day A, B, C each start at a different one),
  // so the same exercise comes back each week and its ladder can progress.
  if (slot != null) { const k = slot % order.length; order = [...order.slice(k), ...order.slice(0, k)]; }
  else if (usedFns.length) order = [...order.filter(f => !usedFns.includes(f)), ...order.filter(f => usedFns.includes(f))];

  const items = [], used = new Set();
  const add = (id, block, why) => {
    if (!id || used.has(id) || skip?.has(id)) return false;
    used.add(id); const note = safetyNote(id, g);
    items.push({ type: 'ex', ex: id, block, load: '', why, ...cbmDose(id, block === 'core' ? coreLevel : level), ...(note ? { notes: note } : {}) });
    return true;
  };
  const start = { beginner: 0, intermediate: 1, advanced: 2 };

  // Core functions with a suitable exercise first; caution-listed exercises only if no function has one.
  for (const gg of [{ ...g, strictOnly: true }, g]) for (const fn of order) {
    if (items.filter(x => x.block === 'core').length >= want.core) break;
    if (items.some(x => x.block === 'core' && x.why.startsWith(fn))) continue;
    const pick = ladderStart(client, LADDERS[fn], start[coreLevel], level, gg, date);
    if (pick) add(pick.id, 'core', `${fn}${pick.why ? ' · ' + pick.why : ''}`);
  }

  if (want.balance) {
    const B = LADDERS.Balance;
    let s0 = bal != null ? (bal < 10 ? 0 : bal < 30 ? 1 : 3) : ids.includes('older') ? 0 : { beginner: 1, intermediate: 3, advanced: 4 }[level];
    if (goal === 'sport' || side.includes('sport')) s0 = Math.max(s0, 5);
    const first = ladderStart(client, B, s0, level, g, date);
    if (first) add(first.id, 'balance', `${EX[first.id].fn} balance${first.why ? ' · ' + first.why : ''}`);
    if (want.balance > 1) {
      const sts = chair != null && chair < 12 && !avoid.has('sit-to-stand') && !skip?.has('sit-to-stand') ? 'sit-to-stand' : null;
      const i = first ? B.indexOf(first.id) : s0;
      const second = sts || B.slice(i + 1).find(x => fits(x, level, g) && EX[x].fn !== EX[first?.id]?.fn) || B.slice(i + 1).find(x => fits(x, level, g));
      if (second) add(second, 'balance', sts ? 'Leg strength for getting up (chair stand under 12)' : `${EX[second].fn} balance`);
    }
  }

  if (want.mobility) {
    const pool = [...findings.flatMap(f => f[3].map(id => [id, f[2]])), ...MOBILITY_DEFAULT.map(id => [id, 'General mobility'])];
    const lastMob = new Set(recent.flatMap(s => (s.workout?.main || []).filter(m => m.block === 'mobility').map(m => m.ex)));
    const ranked = slot != null ? [...pool.slice(slot % pool.length), ...pool.slice(0, slot % pool.length)] : [...pool.filter(([id]) => !lastMob.has(id)), ...pool.filter(([id]) => lastMob.has(id))];
    for (const [id, why] of ranked) {
      if (items.filter(x => x.block === 'mobility').length >= want.mobility) break;
      if (!fits(id, level, g)) continue;
      const l = ladderOf(id), step = l ? ladderStart(client, l.list, l.step, level, g, date) : null;
      if (step && !used.has(step.id) && !(skip?.has(step.id))) add(step.id, 'mobility', `${why}${step.why ? ' · ' + step.why : ''}`); else add(id, 'mobility', why);
    }
  }
  const count = b => items.filter(x => x.block === b).length;
  const summary = ['core', 'balance', 'mobility'].filter(count).map(b => `${count(b)} ${BLOCK_LABEL[b].toLowerCase()}`).join(' + ');
  return { items, summary, notes, want };
}

/** Where the client is on every ladder they have used: latest exercise, step and status. */
export function progressions(client) {
  const out = [];
  for (const [key, list] of Object.entries(LADDERS)) {
    let best = null;
    for (const id of list) { const h = exerciseHistory(client, id)[0]; if (h && (!best || h.date > best.h.date)) best = { id, h }; }
    if (!best) continue;
    const l = ladderOf(best.id);
    if (l?.key !== key) continue;   // shown under its own ladder
    const hint = ladderHint(client, best.id, best.h.planned.reps);
    out.push({ key, label: LADDER_LABEL(key), ex: EX[best.id], step: l.step + 1, of: list.length, last: best.h, status: hint.struggling ? 'struggling' : hint.ready ? 'ready' : 'building', hint });
  }
  const rank = { ready: 0, struggling: 1, building: 2 };
  return out.sort((a, b) => rank[a.status] - rank[b.status]);
}
