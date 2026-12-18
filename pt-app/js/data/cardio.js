// Cardio training methods: steady state, tempo, fartlek, intervals and sprints, each with a
// session structure that scales to the time available, an intensity target (RPE, talk test and
// estimated heart rate) and who it suits. Used by the automatic programme and the session planner.
import { riskProfile, latestAssessment } from './screening.js';
import { clientLevel } from './methods.js';
import { sportProfile } from './sport.js';
import { blockInfo, addDays } from './weekly.js';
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
    what: 'The same moderate pace for the whole session.', rpe: '4–5', hr: [60, 70], talk: 'Can talk in full sentences, but not sing',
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
    what: 'Short bursts of brisk work with longer easy recoveries (e.g. walk–jog).', rpe: '6 brisk, 3 easy', hr: [70, 80], talk: 'Short sentences during the brisk parts',
    bestFor: 'Beginners moving beyond steady cardio; walk–jog progressions; fat loss.', warm: 5, cool: 3, min: 15,
    work: 60, rest: 120, reps: [4, 8], add: 1,
    cue: 'Brisk, not flat out: you should feel ready for the next one when the easy part ends.' },
  { id: 'tempo', name: 'Tempo (threshold)', family: 'Threshold', level: 'intermediate', hard: true,
    what: 'Comfortably hard, sustained work just below the point where breathing gets ragged.', rpe: '7', hr: [80, 88], talk: 'A few words at a time',
    bestFor: 'Raising the pace that can be held for a long time: runners, rowers, cyclists, fitness goals.', warm: 8, cool: 5, min: 25,
    work: 600, rest: 180, reps: [2, 3], add: 0, block: true,
    // Minutes at tempo grow week by week and carry on into the next block: [blocks, minutes each].
    prog: [[2, 6], [2, 8], [2, 10], [3, 8], [3, 10], [2, 15]],
    cue: 'Steady and controlled, not racing: you should finish feeling you could do one more block.' },
  { id: 'aerobic-int', name: 'Long intervals (aerobic)', family: 'Intervals', level: 'intermediate', hard: true,
    what: '3–4 minute hard efforts with slightly shorter easy recoveries.', rpe: '8 work, 3 easy', hr: [85, 92], talk: 'One or two words',
    bestFor: 'Improving VO₂ max and fitness; the best "bang for buck" interval for most clients.', warm: 8, cool: 5, min: 25,
    work: 180, rest: 150, reps: [3, 6], add: 1,
    // [reps, work s, easy s]: more reps first, then longer reps.
    prog: [[3, 180, 150], [4, 180, 150], [5, 180, 150], [4, 240, 180], [5, 240, 180], [6, 240, 180]],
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
  { id: 'run-walk', name: 'Run–walk ladder', family: 'Running', level: 'beginner', hard: false, impact: true,
    what: 'Short runs with walking breaks that lengthen stage by stage until they run 30 minutes without stopping (about 5 km for many people).', rpe: '5–6 running, 2–3 walking', hr: [65, 80], talk: 'Short sentences while running',
    bestFor: 'New and returning runners; anyone whose goal is to run 5 km or a parkrun.', warm: 5, cool: 3, min: 20,
    cue: 'Run slowly enough to talk in short sentences. Move up a stage after 2 comfortable sessions (RPE 6 or less, no pain); repeat a stage after a hard one (RPE 8+) or any niggle; drop back one stage after 2+ weeks off.' },
  { id: 'machine-circuit', name: 'Cardio machine circuit', family: 'Mixed pace', level: 'beginner', hard: false,
    what: 'Rotating through 3–4 machines at a steady effort (cross training).', rpe: '4–5', hr: [60, 70], talk: 'Can talk in sentences',
    bestFor: 'Variety, spreading the load across different joints, clients who get bored.', warm: 3, cool: 3, min: 20, steady: true,
    cue: 'Same effort on each machine; change machines every 5–8 minutes.' },
];
export const CARDIO_BY_ID = Object.fromEntries(CARDIO_METHODS.map(m => [m.id, m]));

/** Run–walk stages: run and walk in seconds, reps; walk 0 = continuous. */
export const RUN_WALK = [
  { run: 60, walk: 120, reps: 6 }, { run: 60, walk: 90, reps: 8 }, { run: 120, walk: 120, reps: 5 }, { run: 180, walk: 90, reps: 5 },
  { run: 300, walk: 90, reps: 4 }, { run: 480, walk: 60, reps: 3 }, { run: 600, walk: 60, reps: 3 }, { run: 720, walk: 60, reps: 2 },
  { run: 900, walk: 0, reps: 1 }, { run: 1200, walk: 0, reps: 1 }, { run: 1500, walk: 0, reps: 1 }, { run: 1800, walk: 0, reps: 1 },
];
const stageMins = st => Math.round((st.reps * (st.run + st.walk) - st.walk) / 60);
export const stageText = (n, st = RUN_WALK[n - 1]) => st.walk ? `${st.reps} × ${fmt(st.run)} run / ${fmt(st.walk)} walk` : `${fmt(st.run)} continuous run`;

/* ---------- Cardio experience (separate from lifting experience) ---------- */
const CARDIO_EXP = { 'New to cardio': 'beginner', 'Some (walking, classes, easy cardio)': 'beginner', 'Regular (2+ times a week for 3+ months)': 'intermediate', 'Trained (intervals or racing for 1+ year)': 'advanced' };
export const CARDIO_EXP_OPTIONS = Object.keys(CARDIO_EXP);
/** Cardio level from the lifestyle answer, else their sport volume, else lifting experience (no higher than intermediate). */
export function cardioLevel(client) {
  const v = client?.lifestyle?.values?.cardioExp;
  if (CARDIO_EXP[v]) return { level: CARDIO_EXP[v], why: `Cardio experience: ${v.replace(/ \(.*\)$/, '').toLowerCase()}` };
  const sp = client ? sportProfile(client) : null;
  if (sp?.endurance && ((sp.km ?? 0) >= 40 || (sp.hours ?? 0) >= 6)) return { level: 'advanced', why: `${sp.sport} at ${sp.km != null ? `${sp.km} km` : `${sp.hours} h`} a week` };
  if (sp?.plays) return { level: 'intermediate', why: `Trains for ${sp.sport.toLowerCase()} regularly` };
  const { level } = client ? clientLevel(client) : { level: 'beginner' };
  return { level: level === 'advanced' ? 'intermediate' : level, why: 'Cardio experience not recorded: taken from training experience' };
}
/** A warning (not a block) when a method is above the client's cardio experience, or ''. */
export function cardioAboveLevel(method, client) {
  if (!client || !method) return '';
  return LV.indexOf(method.level) > LV.indexOf(cardioLevel(client).level) ? `Above their cardio experience (${method.level})` : '';
}

/* ---------- Logged cardio ---------- */
const RUN_MACHINES = /treadmill|jog|run|track|hill/i;
/**
 * Every logged cardio item, newest first: { date, sessionId, method, machine, mins, km, hr, rpe, pain, stage, run, pace }.
 * An item counts when it was ticked done or has a time, distance or RPE recorded.
 */
export function cardioEntries(client, { before } = {}) {
  const out = [];
  for (const s of client.sessions || []) {
    if (s.kind !== 'workout' || !s.date || (before && s.date >= before)) continue;
    for (const m of s.workout?.main || []) {
      if (m.type !== 'cardio') continue;
      const r = m.res || {}, mins = num(r.mins), km = num(r.km), rpe = num(r.rpe);
      if (!(m.done || mins || km || rpe)) continue;
      const time = mins ?? (m.done ? num(m.mins) : null);
      const run = m.method === 'run-walk' || RUN_MACHINES.test(m.machine || '');
      out.push({ date: s.date, sessionId: s.id, method: m.method || '', machine: m.machine || '', mins: time, km, hr: num(r.hr), rpe, pain: !!r.pain,
        stage: m.method === 'run-walk' ? num(m.stage) : null, run, pace: time && km ? time / km : null, done: !!m.done || s.status === 'Completed' || !!mins });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
export const fmtPace = p => { if (!p) return ''; const sec = Math.round(p * 60); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} /km`; };

const addDaysYmd = addDays;
/** Totals for logged cardio between two dates (from inclusive, to exclusive). */
export function cardioTotals(entries, from, to) {
  const xs = entries.filter(e => e.date >= from && e.date < to);
  const sum = f => xs.reduce((t, e) => t + (f(e) || 0), 0);
  return { n: xs.length, mins: Math.round(sum(e => e.mins)), km: +sum(e => e.km).toFixed(1), runKm: +sum(e => e.run ? e.km : 0).toFixed(1), runMins: Math.round(sum(e => e.run ? e.mins : 0)) };
}

/**
 * General load-management prompts (not a diagnosis): running this week well above the previous fortnight,
 * or the first sessions back after 2+ weeks off. `monday` = start of the week looked at.
 */
export function cardioLoadFlags(client, monday) {
  const all = cardioEntries(client), flags = [];
  const wk = cardioTotals(all, monday, addDaysYmd(monday, 7)), prev = cardioTotals(all, addDaysYmd(monday, -14), monday);
  const prevAvg = prev.runKm / 2, prevMinsAvg = prev.runMins / 2;
  if (prevAvg > 0 && wk.runKm >= prevAvg * 1.3 && wk.runKm - prevAvg >= 3) flags.push(`Running is up to ${wk.runKm} km this week from about ${+prevAvg.toFixed(1)} km a week over the previous fortnight: build up gradually`);
  else if (!wk.runKm && prevMinsAvg > 0 && wk.runMins >= prevMinsAvg * 1.3 && wk.runMins - prevMinsAvg >= 20) flags.push(`Running time is up to ${wk.runMins} min this week from about ${Math.round(prevMinsAvg)} min a week: build up gradually`);
  const thisWeek = all.filter(e => e.run && e.date >= monday && e.date < addDaysYmd(monday, 7));
  const earlier = all.find(e => e.run && e.date < monday);
  if (thisWeek.length && earlier && (new Date(thisWeek.at(-1).date) - new Date(earlier.date)) / 864e5 >= 14) flags.push('First runs after 2+ weeks off: start a little below where they left off and build back over a couple of weeks');
  if (all.some(e => e.pain && e.date >= addDaysYmd(monday, -7) && e.date < addDaysYmd(monday, 7))) flags.push('A niggle was logged recently: keep sessions easy, and refer to a physio if it persists or changes how they move');
  return flags;
}

/**
 * The run–walk stage for a session on `date`, from earlier logged run–walk sessions:
 * up a stage after 2 completed sessions at the current stage with RPE 6 or less and no niggle;
 * repeat after RPE 8+ or a niggle; back one stage after 2+ weeks off. Returns { stage, why }.
 */
export function runWalkStage(client, date) {
  const xs = cardioEntries(client, { before: date }).filter(e => e.method === 'run-walk' && e.stage);
  if (!xs.length) return { stage: 1, why: 'First run–walk session: stage 1' };
  const last = xs[0], cur = last.stage;
  const gap = (Date.parse(date) - Date.parse(last.date)) / 864e5;
  if (gap >= 14) return { stage: Math.max(1, cur - 1), why: `${Math.round(gap / 7)} weeks since the last run: back one stage` };
  if (last.pain) return { stage: cur, why: 'A niggle was logged last time: repeat the stage (refer to a physio if it persists)' };
  if (last.rpe >= 8) return { stage: cur, why: `Last session felt hard (RPE ${last.rpe}): repeat the stage` };
  const atCur = xs.filter(e => e.stage === cur), easy = e => e.done && (e.rpe == null || e.rpe <= 6) && !e.pain;
  if (atCur.length >= 2 && easy(atCur[0]) && easy(atCur[1])) return cur >= RUN_WALK.length ? { stage: cur, why: 'Top of the ladder: 30 minutes continuous. Keep it easy, or build time slowly' } : { stage: cur + 1, why: `2 comfortable sessions at stage ${cur}: move up` };
  return { stage: cur, why: `Stage ${cur}: ${atCur.length === 1 ? 'one more comfortable session to move up' : 'repeat until 2 sessions feel comfortable'}` };
}

/** The most recent recorded value of an assessment field, with its date, or null. */
export function latestValue(client, field) {
  const xs = (client?.assessments || []).filter(a => num(a.values?.[field]) != null).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return xs.length ? { value: num(xs[0].values[field]), date: xs[0].date || '' } : null;
}

/**
 * Estimated maximum heart rate (Tanaka: 208 − 0.7 × age) and a bpm range for a method, or null when heart rate isn't a good guide.
 * With a resting heart rate recorded, the range uses heart rate reserve (Karvonen), converting the method's %max to %reserve.
 */
export function hrTarget(client, method) {
  const age = ageFrom(client?.dob), R = client ? riskProfile(client) : null;
  if (age == null || !method) return null;
  if (R && (R.ids.includes('betablockers') || R.ids.includes('pregnant') || R.ids.includes('heart'))) return { note: 'Use RPE and the talk test: heart rate isn\'t a reliable guide here (medication, pregnancy or a heart condition).' };
  if (['hiit', 'sit', 'tabata'].includes(method.id)) return { note: 'Go by RPE only: heart rate can\'t catch up in reps this short.' };
  const max = Math.round(208 - 0.7 * age);
  const rest = latestValue(client, 'rhr')?.value;
  if (rest && rest >= 35 && rest < max - 40) {
    // %max ≈ 0.64 × %reserve + 37 (Swain), so %reserve = (%max − 37) / 0.64.
    const [lo, hi] = method.hr.map(p => { const rr = Math.min(100, Math.max(20, (p - 37) / 0.64)); return Math.round(rest + (max - rest) * rr / 100); });
    return { max, lo, hi, rest, text: `${lo}–${hi} bpm (heart rate reserve from a resting HR of ${rest} and an estimated max of ${max})` };
  }
  const [lo, hi] = method.hr.map(p => Math.round(max * p / 100));
  return { max, lo, hi, text: `${lo}–${hi} bpm (${method.hr[0]}–${method.hr[1]}% of an estimated max of ${max}; record resting HR for a more personal range)` };
}

// Running paces from a recent 5 km time, as seconds per km added to 5 km pace: [from, to].
const PACE_OFFSET = { recovery: [90, 120], steady: [60, 90], long: [60, 90], 'machine-circuit': null, fartlek: [60, 90], 'easy-int': [20, 40], tempo: [15, 25], 'aerobic-int': [-5, 5], pyramid: [-5, 5], hiit: [-20, -10] };
/** An optional running pace guide from their latest 5 km test, or ''. */
export function paceGuide(client, methodId) {
  const t = latestValue(client, 'run5kTime'), off = PACE_OFFSET[methodId];
  if (!t || !off) return '';
  const p = t.value / 5, at = s => fmtPace(p + s / 60).replace(' /km', '');
  const surge = methodId === 'fartlek' ? `; surges about ${at(10)}–${at(25)}` : '';
  return `Running pace guide from their 5 km (${fmtPace(p)}${t.date ? `, ${t.date}` : ''}): ${['easy-int', 'tempo', 'aerobic-int', 'pyramid', 'hiit'].includes(methodId) ? 'hard parts' : 'about'} ${at(off[0])}–${at(off[1])} /km${surge}. Effort comes first: slow down on hills, heat or a bad day.`;
}

/** Low-impact kit note when running isn't advised yet (pregnancy, after birth until cleared), or ''. */
export function impactNote(client) {
  if (!client) return '';
  const R = riskProfile(client);
  if (R.ids.includes('postnatal') && !R.postnatalOk) return 'Low impact only: walking, bike, cross-trainer or swimming (once bleeding has stopped). No running until 12+ weeks after birth with a pelvic health check.';
  if (R.ids.includes('pregnant')) return 'Low impact: walking, bike, cross-trainer or swimming. Running only if they ran regularly before pregnancy and it stays comfortable.';
  if (['hipreplacement', 'kneereplacement', 'osteoarthritis', 'knee'].some(id => R.ids.includes(id))) return 'Low impact for their joints: bike, cross-trainer, rower or pool; walking is fine. No running or jumping unless their surgeon or physio has said it is fine.';
  if (R.ids.includes('recentinjury')) return 'Recent injury: low-impact cardio on a machine that doesn\'t load the injured area (bike, cross-trainer, rower, arm crank or pool). Any return to running is guided by their physio.';
  return '';
}

const IMPACT_MACHINES = /treadmill|jog|run|track|hill|stair/i;
/** A warning when a high-impact machine is chosen for someone who should keep cardio low impact, or ''. */
export function machineWarning(machine, client, method) {
  if (!machine) return '';
  // All-out sprints need something that stops when they do.
  if (['sit', 'tabata'].includes(method) && /treadmill/i.test(machine)) return 'All-out sprints aren\'t safe on a treadmill: use a bike, air bike, rower or a hill.';
  if (!client || !IMPACT_MACHINES.test(machine)) return '';
  const note = impactNote(client);
  if (!note) return '';
  return /stair/i.test(machine) ? 'Stair climbers load the knees: a bike or cross-trainer is kinder on the joints.' : method === 'run-walk' ? '' : /walk/i.test(machine) || /treadmill/i.test(machine) ? 'Walking only on this, no running: see the low-impact note above.' : 'Running isn\'t advised for them yet: see the low-impact note above.';
}

/** Practical notes for a cardio item from the client's health screen (asthma, sight loss), or []. */
export function cardioNotes(client, machine = '') {
  if (!client) return [];
  const ids = riskProfile(client).ids, out = [];
  if (ids.includes('asthma')) out.push('Asthma: a longer, gradual warm-up (built in), reliever inhaler to hand; in cold, dry air cover the mouth and nose or train indoors.');
  if (ids.includes('visual')) out.push(/treadmill/i.test(machine) ? 'Visual impairment: stand alongside, safety clip on, and agree a cue to slow or stop.' : /run|jog|walk|track|hill|cycl/i.test(machine) ? 'Visual impairment: a guide with a tether, or a clear, familiar route; agree the cues before starting.' : 'Visual impairment: talk them on and off the machine and agree a cue to slow or stop.');
  return out;
}

/** Why a method isn't advised for this client, or ''. */
export function cardioNotAdvised(method, client) {
  if (!client) return '';
  const R = riskProfile(client), ids = R.ids;
  const has = (...x) => x.some(id => ids.includes(id));
  const bp = num(latestAssessment(client)?.values?.bpSys);
  if (method.maximal && (has('hypertension', 'heart', 'diabetes1', 'diabetes2', 'asthma', 'older', 'young') || (bp && bp >= 140))) return 'All-out efforts are not advised with their health screen or age';
  if (method.impact) {
    const lowImpact = R.nonAmbulant ? 'Not a running option for them'
      : R.ids.includes('postnatal') && !R.postnatalOk ? 'After birth: no running until 12+ weeks with a pelvic health check'
      : has('pregnant') ? 'Pregnancy is not the time to start running'
      : has('hipreplacement', 'kneereplacement', 'knee', 'osteoarthritis') ? 'Joint replacement or knee problem: low-impact cardio instead'
      : has('recentinjury') ? 'Recent injury: wait until it has recovered'
      : R.fallsRisk ? 'Falls risk: walking or a bike instead'
      : R.bmi != null && R.bmi >= 35 ? 'Build walking and low-impact minutes first (BMI 35+)' : '';
    if (lowImpact) return lowImpact;
  }
  // Conditions outside Level 3 scope: steady cardio only; anything harder is for their healthcare team to advise.
  if (!method.steady && R.referral.length) return `${R.referral.join(', ')}: steady cardio only unless their healthcare team advises otherwise`;
  if (method.hard && (has('pregnant', 'heart') || R.gentle.length || R.noFatLoss)) return R.noFatLoss ? 'Eating disorder or underweight: steady cardio only' : 'Keep cardio at a moderate, conversational effort';
  if (method.hard && R.bmi != null && R.bmi >= 40) return 'Build steady minutes first (BMI 40+)';
  if (method.hard && has('hypertension') && method.id !== 'tempo') return 'High blood pressure: hard work kept to tempo (RPE 7)';
  if (method.id === 'fartlek' && (R.gentle.length || R.noFatLoss)) return 'Keep to an even, moderate pace';
  return '';
}

/** Warm-up and cool-down minutes: shorter after strength work (already warm) or when time is short. */
function ends(m, mins, finisher, longWarm) {
  let warm = m.warm, cool = m.cool;
  if (finisher) warm = Math.min(warm, 3);
  // Asthma: a longer, gradual warm-up (also after strength work).
  if (longWarm && m.id !== 'recovery') warm = Math.max(warm, finisher ? 5 : 10);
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
export function cardioSession(methodId, mins, opts = {}) {
  const plan = buildSession(methodId, mins, opts);
  // Only call it a deload when the deload actually changed the session.
  if (opts.deload) {
    const normal = buildSession(methodId, mins, { ...opts, deload: false });
    if (JSON.stringify(normal.steps) === JSON.stringify(plan.steps)) plan.summary = normal.summary;
  }
  return plan;
}
function buildSession(methodId, mins, { week = 1, block = 1, deload = false, finisher = false, stage = 1, longWarm = false } = {}) {
  const m = CARDIO_BY_ID[methodId] || CARDIO_BY_ID.steady;
  mins = Math.max(5, Math.round(+mins || m.min));
  const { warm, cool } = ends(m, mins, finisher, longWarm);
  const steps = [];
  const main = Math.max(3, mins - warm - cool);
  if (warm) steps.push({ label: 'Warm-up', text: `${warm} min easy, building to steady (RPE 3–4)${m.hard && warm >= 5 ? '; finish with 2–3 short pick-ups' : ''}` });
  let summary;
  const then = used => { if (!deload && used < main - 2) steps.push({ label: 'Then', text: `${main - used} min steady (RPE 4–5)` }); };
  // Progression step: one step a week within a block, and each new block starts a step further on. Deload: back to the first step.
  const step = deload ? 0 : Math.max(0, (Math.max(1, week) - 1) + (Math.max(1, block) - 1));
  const pickStep = (prog, need) => { let k = Math.min(prog.length - 1, step); while (k > 0 && need(prog[k]) > main) k--; return prog[k]; };
  if (m.id === 'run-walk') {
    // A cardio day gets the whole stage; a finisher fits what it can.
    const n = Math.min(RUN_WALK.length, Math.max(1, Math.round(+stage || 1))), st = RUN_WALK[n - 1];
    let reps = st.reps, run = st.run;
    if (deload) { if (st.walk) reps = Math.max(2, Math.ceil(reps * 0.6)); else run = Math.round(run * 0.6 / 60) * 60; }
    if (finisher) { if (st.walk) reps = Math.max(1, Math.min(reps, Math.floor((main * 60 + st.walk) / (st.run + st.walk)))); else run = Math.min(run, main * 60); }
    const full = reps === st.reps && run === st.run;
    const body = st.walk ? `${reps} × ${fmt(run)} run / ${fmt(st.walk)} walk` : `${fmt(run)} continuous run`;
    steps.splice(0, steps.length, { label: 'Warm-up', text: `${warm} min brisk walk` });
    steps.push({ label: `Stage ${n} of ${RUN_WALK.length}`, text: `${body} (running at RPE 5–6, walking at RPE 2–3)${full ? '' : deload ? '; deload: lighter' : `; full stage is ${stageText(n)}`}` });
    steps.push({ label: 'Cool-down', text: `${cool} min easy walk` });
    const used = Math.round((reps * (run + st.walk) - st.walk) / 60);
    return { method: m.id, mins: finisher ? mins : warm + used + cool, steps, stage: n, summary: `Run–walk stage ${n}: ${body}${deload ? ' (deload: lighter)' : ''}` };
  }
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
    // Tempo: minutes at tempo build through the block (2 × 6 → 2 × 8 → 2 × 10 → 3 × 8 …), within the time.
    let [n, len] = pickStep(m.prog, ([b, l]) => b * l + (b - 1) * m.rest / 60);
    if (n * len + (n - 1) * m.rest / 60 > main) { n = 2; len = Math.max(4, Math.floor((main - m.rest / 60) / 2)); }
    if (deload) len = Math.max(4, Math.round(len * 0.6));
    steps.push({ label: m.name, text: `${n} × ${len} min at RPE ${m.rpe}, ${fmt(m.rest)} easy between` });
    then(n * len + (n - 1) * m.rest / 60);
    summary = `Tempo: ${n} × ${len} min at RPE ${m.rpe}, ${fmt(m.rest)} easy`;
  } else {
    // Long intervals follow their ladder (more reps, then longer reps); the others add reps each week, carried into the next block.
    let [reps, work, rest] = m.prog ? pickStep(m.prog, ([r, w, e]) => (r * (w + e) - e) / 60) : [m.reps[0] + (m.add || 0) * step, m.work, m.rest];
    const fit = Math.max(2, Math.floor((main * 60 + rest) / (work + rest)));
    reps = Math.min(m.reps[1], reps, fit);
    if (deload) reps = Math.max(2, Math.ceil(reps / 2));
    // Easy intervals are brisk work and walking, not "hard".
    const [on, off] = m.hard ? ['hard', 'easy'] : ['brisk or jog', 'walk'];
    steps.push({ label: m.name, text: `${reps} × ${fmt(work)} ${on} (RPE ${m.rpe.split(' ')[0]}) / ${fmt(rest)} ${off}` });
    then(Math.round((reps * (work + rest) - rest) / 60));
    summary = `${m.name}: ${reps} × ${fmt(work)} ${m.hard ? '' : 'brisk '}/ ${fmt(rest)} ${off}`.replace('  ', ' ');
  }
  if (cool) steps.push({ label: 'Cool-down', text: `${cool} min easy, letting the heart rate come down` });
  return { method: m.id, mins, steps, summary: summary + (deload ? ' (deload: lighter)' : '') };
}

/**
 * Which cardio methods for a client's week: mostly easy, with no more than one or two hard sessions
 * (about 80/20), chosen by goal and level and rotated from block to block. Each slot is
 * { kind: 'day' | 'finisher', mins }; only methods that fit the slot's time are chosen.
 */
export function cardioWeek(client, slots, goal = client.goal?.primary || 'health', { run = false } = {}) {
  const { level } = cardioLevel(client);
  const block = Math.max(1, blockInfo(client).blockNo || 1);
  const hardChoices = {
    fitness: { intermediate: ['aerobic-int', 'tempo', 'pyramid'], advanced: ['aerobic-int', 'tempo', 'hiit', 'sit'] },
    fatloss: { intermediate: ['hiit', 'pyramid', 'aerobic-int'], advanced: ['hiit', 'aerobic-int', 'tabata'] },
    sport: { intermediate: ['hiit', 'aerobic-int'], advanced: ['hiit', 'sit'] },
  }[goal] || { intermediate: ['aerobic-int', 'tempo'], advanced: ['aerobic-int', 'tempo'] };
  // Two hard sessions only when there are 4+ cardio sessions in the week (fitness goal); otherwise one.
  const maxHard = level === 'beginner' ? 0 : slots.length >= 4 && goal === 'fitness' && !riskProfile(client).ids.includes('hypertension') ? 2 : 1;
  const kindOf = slot => (typeof slot === 'string' ? slot : slot.kind) || 'day';
  const days = slots.filter(x => kindOf(x) === 'day').length;
  let hard = 0, k = 0, runs = 0;
  return slots.map((slot, i) => {
    const { kind = 'day', mins = 20 } = typeof slot === 'string' ? { kind: slot } : slot;
    const ok = id => !cardioNotAdvised(CARDIO_BY_ID[id], client) && !cardioAboveLevel(CARDIO_BY_ID[id], client) && cardioFits(id, mins, kind === 'finisher');
    // Building up to running: the run–walk ladder up to 3 times a week.
    if (run && kind === 'day' && runs < 3 && ok('run-walk')) { runs++; return 'run-walk'; }
    const easy = ok('fartlek') && i % 2 ? 'fartlek' : 'steady';
    // Beginners: steady first, then easy intervals or fartlek for variety.
    if (level === 'beginner') {
      if (i === 0) return 'steady';
      const opts = [ok('easy-int') && ['fatloss', 'fitness'].includes(goal) ? 'easy-int' : null, ok('fartlek') ? 'fartlek' : null, 'steady'].filter(Boolean);
      return opts[(i + block) % opts.length];
    }
    // The first cardio day of the week is the easy, longer one; hard sessions after it.
    if (i === 0 && kind === 'day' && days > 1) return ok('long') && goal === 'fitness' ? 'long' : 'steady';
    // Hard sessions go on cardio days; after strength work only a short HIIT finisher, and only for fat loss.
    if (hard < maxHard && (kind === 'day' || goal === 'fatloss')) {
      const list = (hardChoices[level] || hardChoices.intermediate).filter(id => kind === 'day' || ['hiit', 'tabata'].includes(id)).filter(ok);
      if (list.length) { hard++; return list[(block - 1 + k++) % list.length]; }
    }
    return easy;
  });
}

/** Fill in a planned cardio item's structure for the date (in place). `deload` defaults to the block's deload week. */
export function planCardio(m, client, date, deload) {
  if (m.type !== 'cardio' || !m.method || !CARDIO_BY_ID[m.method]) return m;
  const b = client ? blockInfo(client, date) : { week: 1 };
  if (m.method === 'run-walk' && !m.stage && client) { const r = runWalkStage(client, date); m.stage = r.stage; m.stageWhy = r.why; }
  const longWarm = !!client && riskProfile(client).ids.includes('asthma');
  const plan = cardioSession(m.method, m.mins, { longWarm, week: Math.max(1, b.week || 1), block: Math.max(1, b.blockNo || 1), deload: deload ?? !!b.deload, finisher: !!m.finisher, stage: m.stage });
  m.mins = plan.mins; m.steps = plan.steps; m.level = plan.summary;
  return m;
}

/** Whether the client is building up to running: a running goal in their own words, or running as a sport at low volume. */
export function wantsRun(client, sp) {
  const g = client.goal || {};
  return /\b(run|running|jog|jogging|5 ?k|10 ?k|parkrun|couch to)\b/i.test(`${g.success || ''} ${g.why || ''}`) || (!!sp && /run|parkrun|athletics/i.test(sp.sport) && !sp.plays);
}
