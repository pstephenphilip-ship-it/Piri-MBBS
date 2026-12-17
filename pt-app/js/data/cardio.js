// Cardio training methods: steady state, tempo, fartlek, intervals and sprints, each with a
// session structure that scales to the time available, an intensity target (RPE, talk test and
// estimated heart rate) and who it suits. Used by the automatic programme and the session planner.
import { riskProfile, latestAssessment } from './screening.js';
import { clientLevel } from './methods.js';
import { blockInfo } from './weekly.js';
import { ageFrom } from '../ui.js';

const LV = ['beginner', 'intermediate', 'advanced'];
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const fmt = s => s >= 60 && s % 60 === 0 ? `${s / 60} min` : s > 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`;

/**
 * The methods. Intensity: rpe on the 0–10 scale, hr as % of estimated maximum heart rate.
 * Interval methods: work and rest in seconds, reps [min, max], and how many reps to add each week of a block.
 */
export const CARDIO_METHODS = [
  { id: 'recovery', name: 'Recovery', family: 'Aerobic base', level: 'beginner', hard: false,
    what: 'Very easy, continuous movement that helps recovery.', rpe: '2–3', hr: [50, 60], talk: 'Can chat freely',
    bestFor: 'The day after a hard session, deload weeks, low-energy days.', warm: 0, cool: 0, min: 10, steady: true,
    cue: 'Keep it genuinely easy: you should finish feeling better than when you started.' },
  { id: 'steady', name: 'Steady state (zone 2)', family: 'Aerobic base', level: 'beginner', hard: false,
    what: 'The same moderate pace for the whole session.', rpe: '4–6', hr: [60, 72], talk: 'Can talk in sentences, but not sing',
    bestFor: 'Building an aerobic base, heart health, beginners, fat loss alongside strength training. Most cardio should be this.', warm: 3, cool: 3, min: 15, steady: true,
    cue: 'Settle into a pace you could hold for an hour. If you can only say a few words, slow down.' },
  { id: 'long', name: 'Long steady', family: 'Aerobic base', level: 'intermediate', hard: false,
    what: 'A longer steady session that builds endurance.', rpe: '4–5', hr: [60, 70], talk: 'Can talk in sentences',
    bestFor: 'Fitness and endurance goals; the week\'s longest session.', warm: 5, cool: 5, min: 35, steady: true,
    cue: 'Start slower than feels necessary; the second half should feel the same effort as the first.' },
  { id: 'fartlek', name: 'Fartlek (speed play)', family: 'Mixed pace', level: 'beginner', hard: false,
    what: 'Continuous work with surges of faster pace chosen by feel, then easing back to steady.', rpe: '4–5, surges 7–8', hr: [60, 85], talk: 'Sentences between surges; a few words during them',
    bestFor: 'Variety, building tolerance to harder work before formal intervals, team and field sports.', warm: 5, cool: 3, min: 20,
    surge: [30, 90], every: [180, 240],
    cue: 'Every 3–4 minutes, pick up the pace for 30–90 seconds (to the next lamp post, the end of a song), then ease back until breathing settles.' },
  { id: 'easy-int', name: 'Easy intervals', family: 'Intervals', level: 'beginner', hard: false,
    what: 'Short bursts of brisk work with longer easy recoveries (e.g. walk–jog).', rpe: '6–7 work, 3–4 easy', hr: [70, 80], talk: 'Short sentences during the work',
    bestFor: 'Beginners moving beyond steady cardio; walk–jog progressions; fat loss.', warm: 5, cool: 3, min: 15,
    work: 60, rest: 120, reps: [4, 8], add: 1,
    cue: 'Brisk, not flat out: you should feel ready for the next one when the easy part ends.' },
  { id: 'tempo', name: 'Tempo (threshold)', family: 'Threshold', level: 'intermediate', hard: true,
    what: 'Comfortably hard, sustained work just below the point where breathing gets ragged.', rpe: '7', hr: [80, 88], talk: 'A few words at a time',
    bestFor: 'Raising the pace that can be held for a long time: runners, rowers, cyclists, fitness goals.', warm: 8, cool: 5, min: 25,
    work: 600, rest: 180, reps: [2, 3], add: 0, block: true,
    cue: 'Steady and controlled, not racing: you should finish feeling you could do one more block.' },
  { id: 'aerobic-int', name: 'Long intervals (aerobic)', family: 'Intervals', level: 'intermediate', hard: true,
    what: '3–4 minute hard efforts with slightly shorter easy recoveries.', rpe: '8 work, 3 easy', hr: [85, 92], talk: 'One or two words',
    bestFor: 'Improving VO₂ max and fitness; the best "bang for buck" interval for most clients.', warm: 8, cool: 5, min: 25,
    work: 180, rest: 150, reps: [3, 6], add: 1,
    cue: 'Hard but even: the last rep should be as fast as the first. If it isn\'t, the first was too hard.' },
  { id: 'pyramid', name: 'Pyramid intervals', family: 'Intervals', level: 'intermediate', hard: true,
    what: 'Work periods that climb then come back down (1-2-3-2-1 min), each followed by the same time easy.', rpe: '8 work, 3 easy', hr: [85, 92], talk: 'One or two words',
    bestFor: 'Variety within interval training; fitness and fat-loss goals.', warm: 8, cool: 5, min: 25,
    ladder: [60, 120, 180, 120, 60],
    cue: 'Pace each step so the 3-minute piece is still controlled; the shorter ones can be a touch faster.' },
  { id: 'hiit', name: 'Short intervals (HIIT)', family: 'Intervals', level: 'intermediate', hard: true,
    what: '30-second hard efforts with 1–1½ minutes easy (1:2–1:3).', rpe: '8–9 work, 2–3 easy', hr: [88, 95], talk: 'Can\'t talk during the work',
    bestFor: 'Time-efficient fitness and fat loss; team and racket sports.', warm: 8, cool: 4, min: 20,
    work: 30, rest: 75, reps: [6, 12], add: 2,
    cue: 'Fast and strong, but in control. Keep moving gently during the recoveries.' },
  { id: 'sit', name: 'Sprint intervals', family: 'Speed', level: 'advanced', hard: true, maximal: true,
    what: 'All-out 20–30 second sprints with long, easy recoveries (1:4 or more).', rpe: '10 work, 2 easy', hr: [90, 100], talk: 'None',
    bestFor: 'Very fit clients and athletes: anaerobic power and repeated-sprint ability. Very demanding: once a week at most.', warm: 10, cool: 5, min: 20,
    work: 20, rest: 160, reps: [4, 8], add: 1,
    cue: 'Genuinely all-out, so it needs a bike, air bike, rower or hill: not a treadmill. Full easy recoveries.' },
  { id: 'tabata', name: 'Tabata-style', family: 'Speed', level: 'advanced', hard: true, maximal: true,
    what: '8 rounds of 20 seconds maximal and 10 seconds rest (4 minutes), up to 2 blocks.', rpe: '9–10', hr: [90, 100], talk: 'None',
    bestFor: 'Short, very hard finisher for fit, experienced clients.', warm: 8, cool: 4, min: 15,
    work: 20, rest: 10, reps: [8, 8], blocks: [1, 2],
    cue: 'Use a bike, air bike or rower. Expect the last rounds to be slower; stop if form breaks down.' },
  { id: 'machine-circuit', name: 'Cardio machine circuit', family: 'Mixed pace', level: 'beginner', hard: false,
    what: 'Rotating through 3–4 machines at a steady effort (cross training).', rpe: '5–6', hr: [65, 75], talk: 'Can talk in sentences',
    bestFor: 'Variety, spreading the load across different joints, clients who get bored.', warm: 3, cool: 3, min: 20, steady: true,
    cue: 'Same effort on each machine; change machines every 5–8 minutes.' },
];
export const CARDIO_BY_ID = Object.fromEntries(CARDIO_METHODS.map(m => [m.id, m]));

/** Estimated maximum heart rate (Tanaka: 208 − 0.7 × age) and a bpm range for a method, or null when heart rate isn't a good guide. */
export function hrTarget(client, method) {
  const age = ageFrom(client?.dob), R = client ? riskProfile(client) : null;
  if (age == null || !method) return null;
  if (R && (R.ids.includes('betablockers') || R.ids.includes('pregnant') || R.ids.includes('heart'))) return { note: 'Use RPE and the talk test: heart rate isn\'t a reliable guide here (medication, pregnancy or a heart condition).' };
  const max = Math.round(208 - 0.7 * age);
  const [lo, hi] = method.hr.map(p => Math.round(max * p / 100));
  return { max, lo, hi, text: `${lo}–${hi} bpm (${method.hr[0]}–${method.hr[1]}% of an estimated max of ${max})` };
}

/** Low-impact kit note when running isn't advised yet (pregnancy, after birth until cleared), or ''. */
export function impactNote(client) {
  if (!client) return '';
  const R = riskProfile(client);
  if (R.ids.includes('postnatal') && !R.postnatalOk) return 'Low impact only: walking, bike, cross-trainer or swimming (once bleeding has stopped). No running until 12+ weeks after birth with a pelvic health check.';
  if (R.ids.includes('pregnant')) return 'Low impact: walking, bike, cross-trainer or swimming. Running only if they ran regularly before pregnancy and it stays comfortable.';
  return '';
}

/** Why a method isn't advised for this client, or ''. */
export function cardioNotAdvised(method, client) {
  if (!client) return '';
  const R = riskProfile(client), { level } = clientLevel(client), ids = R.ids;
  const has = (...x) => x.some(id => ids.includes(id));
  if (LV.indexOf(method.level) > LV.indexOf(level)) return `Needs ${method.level} experience`;
  const bp = num(latestAssessment(client)?.values?.bpSys);
  if (method.maximal && (has('hypertension', 'heart', 'diabetes1', 'diabetes2', 'asthma', 'older', 'young') || (bp && bp >= 140))) return 'All-out efforts are not advised with their health screen or age';
  // Conditions outside Level 3 scope: steady cardio only; anything harder is for their healthcare team to advise.
  if (!method.steady && R.referral.length) return `${R.referral.join(', ')}: steady cardio only unless their healthcare team advises otherwise`;
  if (method.hard && (has('pregnant', 'heart') || R.gentle.length || R.noFatLoss)) return R.noFatLoss ? 'Eating disorder or underweight: steady cardio only' : 'Keep cardio at a moderate, conversational effort';
  if (method.hard && R.bmi != null && R.bmi >= 40) return 'Build steady minutes first (BMI 40+)';
  if (method.hard && has('hypertension') && method.id !== 'tempo') return 'High blood pressure: hard work kept to tempo (RPE 7)';
  if (method.id === 'fartlek' && (R.gentle.length || R.noFatLoss)) return 'Keep to an even, moderate pace';
  return '';
}

/** Warm-up and cool-down minutes: shorter after strength work (already warm) or when time is short. */
function ends(m, mins, finisher) {
  let warm = m.warm, cool = m.cool;
  if (finisher) warm = Math.min(warm, 3);
  if (mins - warm - cool < 8) { warm = Math.min(warm, 3); cool = Math.min(cool, 2); }
  return { warm, cool };
}
const LADDERS = [[60, 120, 180, 120, 60], [60, 120, 120, 60], [60, 120, 60]];
/** Whether a method fits in `mins` (as a finisher or a whole session). */
export function cardioFits(id, mins, finisher = false) {
  const m = CARDIO_BY_ID[id]; if (!m) return false;
  return mins - (finisher ? Math.min(m.warm, 3) : m.warm) - m.cool >= m.min - m.warm - m.cool;
}

/**
 * The session structure for a method in `mins` minutes. Everything fits in the time given. Interval reps
 * grow through a training block (week) and halve in a deload week. `finisher`: after strength work, so a
 * shorter warm-up. Returns { method, mins, steps: [{ label, text }], summary }.
 */
export function cardioSession(methodId, mins, { week = 1, deload = false, finisher = false } = {}) {
  const m = CARDIO_BY_ID[methodId] || CARDIO_BY_ID.steady;
  mins = Math.max(5, Math.round(+mins || m.min));
  const { warm, cool } = ends(m, mins, finisher);
  const steps = [];
  const main = Math.max(3, mins - warm - cool);
  if (warm) steps.push({ label: 'Warm-up', text: `${warm} min easy, building to steady (RPE 3–4)${m.hard && warm >= 5 ? '; finish with 2–3 short pick-ups' : ''}` });
  let summary;
  const then = used => { if (!deload && used < main - 2) steps.push({ label: 'Then', text: `${main - used} min steady (RPE 4–5)` }); };
  if (m.steady) {
    const len = deload && m.id !== 'recovery' ? Math.max(5, Math.round(main * 0.6)) : main;
    const machines = Math.max(2, Math.min(4, Math.round(len / 7)));
    steps.push({ label: m.name, text: `${len} min at RPE ${m.rpe}` + (m.id === 'machine-circuit' ? `: ${machines} machines, about ${Math.round(len / machines)} min each` : '') });
    summary = `${m.name}: ${len} min at RPE ${m.rpe}${m.id === 'machine-circuit' ? ', changing machines every 5–8 min' : ''}`;
  } else if (m.id === 'fartlek') {
    const n = Math.max(2, Math.floor(main * 60 / 210) - (deload ? 2 : 0));
    steps.push({ label: 'Fartlek', text: `${main} min steady (RPE 4–5) with about ${n} surges of 30–90 s (RPE 7–8) chosen by feel, easing back until breathing settles` });
    summary = `Fartlek: ${main} min steady with ~${n} surges of 30–90 s`;
  } else if (m.ladder) {
    const fits = LADDERS.filter(l => l.reduce((a, b) => a + b, 0) * 2 / 60 <= main);
    const ladder = (deload ? fits[fits.length - 1] : fits[0]) || LADDERS[LADDERS.length - 1];
    const lab = ladder.map(x => x / 60).join('-');
    steps.push({ label: 'Pyramid', text: `${lab} min hard (RPE 8), each followed by the same time easy` });
    then(ladder.reduce((a, b) => a + b, 0) * 2 / 60);
    summary = `Pyramid: ${lab} min hard, equal easy`;
  } else if (m.blocks) {
    const b = deload ? 1 : Math.min(m.blocks[1], Math.max(m.blocks[0], Math.floor((main + 3) / 7)));
    steps.push({ label: 'Tabata', text: `${b} block${b > 1 ? 's' : ''} of 8 × 20 s maximal / 10 s easy${b > 1 ? ', 3 min easy between blocks' : ''}` });
    then(b * 4 + (b - 1) * 3);
    summary = `Tabata-style: ${b} × (8 × 20 s on / 10 s off)`;
  } else if (m.block) {
    // Tempo: 2–3 blocks sized to the time, 5–12 min each.
    const n = main >= 40 ? 3 : 2;
    let len = Math.min(12, Math.max(5, Math.floor((main - (n - 1) * m.rest / 60) / n)));
    if (deload) len = Math.max(5, Math.round(len * 0.6));
    steps.push({ label: m.name, text: `${n} × ${len} min at RPE ${m.rpe}, ${fmt(m.rest)} easy between` });
    then(n * len + (n - 1) * m.rest / 60);
    summary = `Tempo: ${n} × ${len} min at RPE ${m.rpe}, ${fmt(m.rest)} easy`;
  } else {
    const fit = Math.max(2, Math.floor((main * 60 + m.rest) / (m.work + m.rest)));
    let reps = Math.min(m.reps[1], m.reps[0] + (m.add || 0) * Math.max(0, week - 1), fit);
    if (deload) reps = Math.max(2, Math.ceil(reps / 2));
    steps.push({ label: m.name, text: `${reps} × ${fmt(m.work)} hard (RPE ${m.rpe.split(' ')[0]}) / ${fmt(m.rest)} easy` });
    then(Math.round((reps * (m.work + m.rest) - m.rest) / 60));
    summary = `${m.name}: ${reps} × ${fmt(m.work)} / ${fmt(m.rest)} easy`;
  }
  if (cool) steps.push({ label: 'Cool-down', text: `${cool} min easy, letting the heart rate come down` });
  return { method: m.id, mins, steps, summary: summary + (deload ? ' (deload: lighter)' : '') };
}

/**
 * Which cardio methods for a client's week: mostly easy, with no more than one or two hard sessions
 * (about 80/20), chosen by goal and level and rotated from block to block. Each slot is
 * { kind: 'day' | 'finisher', mins }; only methods that fit the slot's time are chosen.
 */
export function cardioWeek(client, slots, goal = client.goal?.primary || 'health') {
  const { level } = clientLevel(client);
  const block = Math.max(1, blockInfo(client).blockNo || 1);
  const hardChoices = {
    fitness: { intermediate: ['aerobic-int', 'tempo', 'pyramid'], advanced: ['aerobic-int', 'tempo', 'hiit', 'sit'] },
    fatloss: { intermediate: ['hiit', 'pyramid', 'aerobic-int'], advanced: ['hiit', 'aerobic-int', 'tabata'] },
    sport: { intermediate: ['hiit', 'aerobic-int'], advanced: ['hiit', 'sit'] },
  }[goal] || { intermediate: ['aerobic-int', 'fartlek'], advanced: ['aerobic-int', 'tempo'] };
  const maxHard = level === 'beginner' ? 0 : slots.length >= 3 && goal === 'fitness' && !riskProfile(client).ids.includes('hypertension') ? 2 : 1;
  let hard = 0, k = 0;
  return slots.map((slot, i) => {
    const { kind = 'day', mins = 20 } = typeof slot === 'string' ? { kind: slot } : slot;
    const ok = id => !cardioNotAdvised(CARDIO_BY_ID[id], client) && cardioFits(id, mins, kind === 'finisher');
    const easy = ok('fartlek') && i % 2 ? 'fartlek' : 'steady';
    // Beginners: steady first, then easy intervals or fartlek for variety.
    if (level === 'beginner') {
      if (i === 0) return 'steady';
      const opts = [ok('easy-int') && ['fatloss', 'fitness'].includes(goal) ? 'easy-int' : null, ok('fartlek') ? 'fartlek' : null, 'steady'].filter(Boolean);
      return opts[(i + block) % opts.length];
    }
    // The first cardio day of the week is the easy, longer one; hard sessions after it.
    if (i === 0 && kind === 'day' && slots.length > 1) return ok('long') && goal === 'fitness' ? 'long' : 'steady';
    if (hard < maxHard) {
      const list = (hardChoices[level] || hardChoices.intermediate).filter(ok);
      if (list.length) { hard++; return list[(block - 1 + k++) % list.length]; }
    }
    return easy;
  });
}

/** Fill in a planned cardio item's structure for the date (in place). `deload` defaults to the block's deload week. */
export function planCardio(m, client, date, deload) {
  if (m.type !== 'cardio' || !m.method || !CARDIO_BY_ID[m.method]) return m;
  const b = client ? blockInfo(client, date) : { week: 1 };
  const plan = cardioSession(m.method, m.mins, { week: Math.max(1, b.week || 1), deload: deload ?? !!b.deload, finisher: !!m.finisher });
  m.mins = plan.mins; m.steps = plan.steps; m.level = plan.summary;
  return m;
}
