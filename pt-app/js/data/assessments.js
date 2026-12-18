// Goals and the initial assessment.
// Each goal names the tests that matter most for it (priority, highlighted) and a few
// useful extras. recommendTests() adds safety rules: blood pressure always comes first,
// and tests that don't suit a client's health or circumstances are set aside with a reason.
// Norms are rough guides for a general population; use them to track change, not to judge.
import { ageFrom } from '../ui.js';
import { bpCategory, bmi, bmiCategory, round } from './intake.js';

export const GOALS = [
  { id: 'fatloss', label: 'Lose body fat', blurb: 'Body composition, health markers',
    why: 'For fat loss, track body composition and the health markers that come with it. Strength and fitness tests can wait.',
    priority: ['bp', 'rhr', 'bmi', 'waist', 'whr', 'bodyfat'], extra: ['aerobic', 'pushups', 'movement'],
    smart: { title: 'Lose 4 cm from my waist', measure: 'Waist (cm)', days: 84 } },
  { id: 'muscle', label: 'Build muscle', blurb: 'Size, shape, strength',
    why: 'For muscle gain, track weight, body fat and girths so you can see muscle going on, with a baseline for strength.',
    priority: ['bp', 'bmi', 'bodyfat', 'girths', 'rm'], extra: ['pushups', 'movement', 'rhr'],
    smart: { title: 'Gain 2 kg while keeping waist the same', measure: 'Weight (kg) and waist (cm)', days: 84 } },
  { id: 'strength', label: 'Get stronger', blurb: 'Lift more, move well',
    why: 'For strength, test how they move first, then estimate their maxes from a safe rep test.',
    priority: ['bp', 'movement', 'rm', 'pushups'], extra: ['bmi', 'bodyfat', 'plank'],
    smart: { title: 'Goblet squat 20 kg for 10 reps', measure: 'Reps at a set weight', days: 56 } },
  { id: 'fitness', label: 'Fitness & stamina', blurb: 'Cardio, running, events',
    why: 'For fitness and stamina, the aerobic test is what matters. Resting heart rate shows fitness improving over time.',
    priority: ['bp', 'rhr', 'aerobic', 'pushups', 'plank'], extra: ['bmi', 'movement'],
    smart: { title: 'Run 5 km without stopping', measure: 'Distance run without walking', days: 70 } },
  { id: 'health', label: 'Health & wellbeing', blurb: 'Feel better, stay healthy',
    why: 'For general health, check the main health markers, then get a baseline for fitness and strength.',
    priority: ['bp', 'rhr', 'bmi', 'waist', 'aerobic', 'pushups'], extra: ['bodyfat', 'sitreach', 'balance'],
    smart: { title: 'Train 3 times a week for 8 weeks', measure: 'Sessions a week', days: 56 } },
  { id: 'mobility', label: 'Move better / less pain', blurb: 'Mobility, posture, back care',
    why: 'For mobility and pain, see how they move: where it is stiff, where it hurts, and how well they balance.',
    priority: ['bp', 'movement', 'sitreach', 'shoulder', 'balance'], extra: ['plank', 'rhr'],
    smart: { title: 'Squat to a chair with no knee pain', measure: 'Pain score during a squat (0–10)', days: 42 } },
  { id: 'sport', label: 'Sport performance', blurb: 'Power, speed, conditioning',
    why: 'For sport, test the qualities the sport needs: power, speed, aerobic fitness and strength.',
    priority: ['bp', 'movement', 'vjump', 'sprint', 'aerobic', 'rm'], extra: ['plank', 'bodyfat'],
    smart: { title: 'Add 5 cm to my vertical jump', measure: 'Vertical jump (cm)', days: 84 } },
  { id: 'ageing', label: 'Stay strong & independent', blurb: 'Balance, legs, everyday life',
    why: 'For healthy ageing, the tests that predict independence matter most: leg strength, balance and walking.',
    priority: ['bp', 'rhr', 'chair', 'tug', 'balance', 'sixmin'], extra: ['bmi', 'shoulder', 'sitreach'],
    smart: { title: 'Stand up from a chair 12 times in 30 seconds', measure: '30-second chair stand', days: 56 } },
];
export const GOAL_BY_ID = Object.fromEntries(GOALS.map(g => [g.id, g]));

const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const r = (text, tone = '') => ({ text, tone });
const e1rm = (kg, reps) => (num(kg) && num(reps)) ? kg * (1 + reps / 30) : null;

/**
 * Tests. fields: [{ id, label, unit?, step?, options? }] (ids are shared across tests,
 * e.g. waist is used by waist and waist-to-hip). result(v, client) → { text, tone } | null.
 * not: { conditionId: reason } → set aside. careful: { conditionId: note } → caution note.
 */
export const TESTS = [
  /* ----- Health ----- */
  { id: 'bp', name: 'Blood pressure', group: 'Health',
    why: 'Safety check before any exercise testing.',
    how: 'Seated, after 5 minutes of rest, arm supported at heart level. Take two readings a minute apart and record the lower.',
    fields: [{ id: 'bpSys', label: 'Systolic', unit: 'mmHg' }, { id: 'bpDia', label: 'Diastolic', unit: 'mmHg' }],
    result: v => { const c = bpCategory(v.bpSys, v.bpDia); return c && r(c.label, c.tone); } },
  { id: 'rhr', short: 'Resting HR', name: 'Resting heart rate', group: 'Health',
    why: 'Drops as aerobic fitness improves.',
    how: 'Seated after 5 minutes of rest (ideally first thing in the morning). Count the pulse for 30 seconds and double it.',
    fields: [{ id: 'rhr', label: 'Resting HR', unit: 'bpm' }],
    careful: { betablockers: 'Heart-rate medication lowers resting HR: track the trend, not the number.' },
    result: v => { const x = num(v.rhr); if (!x) return null; return x < 60 ? r('Low (fit, or medication)', 'ok') : x <= 80 ? r('Normal', 'ok') : x <= 100 ? r('Upper normal', 'warn') : r('High: refer if it stays over 100', 'danger'); } },

  /* ----- Body composition ----- */
  { id: 'bmi', short: 'Weight', name: 'Height, weight & BMI', group: 'Body composition', done: ['weight'],
    why: 'Quick weight-for-height check. It can\'t tell muscle from fat.',
    how: 'Height without shoes; weight in light clothing, same time of day each re-test.',
    fields: [{ id: 'height', label: 'Height', unit: 'cm' }, { id: 'weight', label: 'Weight', unit: 'kg', step: 0.1 }],
    not: { pregnant: 'Weight gain is expected in pregnancy.' },
    result: v => { const b = bmi(v.height, v.weight); if (!b) return null; const c = bmiCategory(b); return r(`BMI ${round(b)} · ${c.label}`, c.tone); } },
  { id: 'waist', name: 'Waist', group: 'Body composition',
    why: 'Fat around the middle carries the most health risk.',
    how: 'Tape level, midway between the lowest rib and the top of the hip bone, after a normal breath out.',
    fields: [{ id: 'waist', label: 'Waist', unit: 'cm', step: 0.5 }],
    not: { pregnant: 'Not meaningful during pregnancy.' },
    result: (v, c) => {
      const w = num(v.waist); if (!w) return null;
      const lim = c?.sex === 'Male' ? [94, 102] : c?.sex === 'Female' ? [80, 88] : null;
      const parts = [];
      if (lim) parts.push(w >= lim[1] ? 'High risk' : w >= lim[0] ? 'Increased risk' : 'Low risk');
      if (num(v.height)) parts.push(`waist-to-height ${round(w / v.height, 2)}`);
      const tone = lim ? (w >= lim[1] ? 'danger' : w >= lim[0] ? 'warn' : 'ok') : (num(v.height) && w / v.height >= 0.5 ? 'warn' : '');
      return r(parts.join(' · ') || 'Add sex or height to interpret', tone);
    } },
  { id: 'whr', short: 'Waist-to-hip', name: 'Waist-to-hip ratio', group: 'Body composition', done: ['hip'],
    why: 'Shows where fat is stored: apple (more risk) or pear shape.',
    how: 'Hips at the widest part of the buttocks, feet together. Uses the waist measurement too.',
    fields: [{ id: 'waist', label: 'Waist', unit: 'cm', step: 0.5 }, { id: 'hip', label: 'Hips', unit: 'cm', step: 0.5 }],
    not: { pregnant: 'Not meaningful during pregnancy.' },
    result: (v, c) => { const w = num(v.waist), hp = num(v.hip); if (!w || !hp) return null; const x = w / hp; const lim = c?.sex === 'Male' ? 0.9 : c?.sex === 'Female' ? 0.85 : null; return r(`${round(x, 2)}${lim ? (x > lim ? ' · Higher risk' : ' · Lower risk') : ''}`, lim ? (x > lim ? 'warn' : 'ok') : ''); } },
  { id: 'bodyfat', name: 'Body fat %', group: 'Body composition',
    why: 'Separates fat from muscle, so you can see the right kind of weight change.',
    how: 'Use the same method and conditions every time (time of day, hydration, no training beforehand).',
    fields: [{ id: 'bodyfat', label: 'Body fat', unit: '%', step: 0.1 }, { id: 'bfMethod', label: 'Method', options: ['Bioimpedance scales', 'Skinfold callipers', 'Other'] }],
    not: { pregnant: 'Not meaningful during pregnancy.' },
    careful: { eating: 'Eating disorder history: think twice before measuring body fat; focus on behaviours and performance instead.' },
    result: (v, c) => {
      const x = num(v.bodyfat); if (!x) return null;
      const b = c?.sex === 'Male' ? [6, 14, 18, 25] : c?.sex === 'Female' ? [14, 21, 25, 32] : null;
      if (!b) return r('Add sex to interpret');
      return x < b[0] ? r('Very low', 'warn') : x < b[1] ? r('Athletic', 'ok') : x < b[2] ? r('Fit', 'ok') : x < b[3] ? r('Average', 'warn') : r('High', 'danger');
    } },
  { id: 'girths', name: 'Girths', group: 'Body composition',
    why: 'Tracks muscle going on where the client wants it.',
    how: 'Relaxed, tape snug but not tight. Chest at nipple line; arm at the biggest point, flexed; thigh 15 cm above the kneecap. Same side every time.',
    fields: [{ id: 'chest', label: 'Chest', unit: 'cm', step: 0.5 }, { id: 'arm', label: 'Arm (flexed)', unit: 'cm', step: 0.5 }, { id: 'thigh', label: 'Thigh', unit: 'cm', step: 0.5 }],
    result: () => null },

  /* ----- Fitness ----- */
  { id: 'aerobic', short: 'Aerobic (VO₂ max)', name: 'Aerobic fitness', group: 'Fitness', done: ['rockTime', 'rockHR', 'cooperM'],
    why: 'Estimates VO₂ max, the best single measure of cardio fitness.',
    how: 'Rockport walk: walk 1 mile (1.6 km) as fast as possible; record time and heart rate at the finish. Suits beginners. Cooper run: run as far as possible in 12 minutes. Experienced runners only.',
    fields: [{ id: 'aeroTest', label: 'Test', options: ['Rockport 1-mile walk', 'Cooper 12-minute run'] },
      { id: 'rockTime', label: 'Walk time', unit: 'min', step: 0.1, showIf: v => v.aeroTest !== 'Cooper 12-minute run' },
      { id: 'rockHR', label: 'HR at finish', unit: 'bpm', showIf: v => v.aeroTest !== 'Cooper 12-minute run' },
      { id: 'cooperM', label: 'Distance', unit: 'm', showIf: v => v.aeroTest === 'Cooper 12-minute run' }],
    careful: { asthma: 'Have the reliever inhaler to hand.', postnatal: 'Use the Rockport walk: no running test until they are cleared to return to running.', knee: 'Use the Rockport walk, not the Cooper run.', older: 'Use the Rockport walk, not the Cooper run.', hypertension: 'Use the Rockport walk, not the Cooper run.', diabetes1: 'Use the Rockport walk, not the Cooper run.', diabetes2: 'Use the Rockport walk, not the Cooper run.' },
    not: {
      pregnant: 'No maximal tests in pregnancy: use the talk test instead.',
      heart: 'Heart condition: no fitness test that pushes the heart rate up. Use the 6-minute walk, or record the result of any exercise test their cardiac team did.',
      betablockers: 'Heart-rate medication makes this test unreliable: use the 6-minute walk and RPE instead.',
      longcovid: 'Long COVID: use the 6-minute walk at a comfortable pace, not a maximal test.',
      copd: 'Lung condition: use the 6-minute walk, not a maximal test, or record the result their respiratory team gave.',
      recentinjury: 'Recent injury: wait until it has recovered before a running or fast-walking test.',
    },
    result: (v, c) => {
      if (v.aeroTest === 'Cooper 12-minute run') { const m = num(v.cooperM); return m ? r(`VO₂ max ≈ ${round((m - 504.9) / 44.73)} ml/kg/min`, 'ok') : null; }
      const t = num(v.rockTime), hr = num(v.rockHR); if (!t || !hr) return null;
      const age = ageFrom(c?.dob), lb = num(v.weight) * 2.2046;
      if (!lb || age == null || !['Male', 'Female'].includes(c?.sex)) return r('Needs weight (BMI test), date of birth and sex');
      return r(`VO₂ max ≈ ${round(132.853 - 0.0769 * lb - 0.3877 * age + 6.315 * (c.sex === 'Male' ? 1 : 0) - 3.2649 * t - 0.1565 * hr)} ml/kg/min`, 'ok');
    } },
  { id: 'run5k', short: '5 km run', name: '5 km run (or parkrun)', group: 'Fitness', done: ['run5kTime'],
    why: 'For runners: a simple, repeatable benchmark that also sets their training paces. Retest every 6–8 weeks.',
    how: 'A timed 5 km at their best steady effort (a parkrun works well), after a 10-minute warm-up. Record the time in minutes: 27:30 is 27.5.',
    fields: [{ id: 'run5kTime', label: 'Time', unit: 'min', step: 0.1 }],
    careful: { asthma: 'Have the reliever inhaler to hand.', older: 'Only for experienced runners; otherwise use the Rockport walk.', hypertension: 'Only if blood pressure is controlled; a steady effort, not a sprint finish.', diabetes1: 'Check blood glucose before and after.', diabetes2: 'Check blood glucose before and after if on insulin or sulfonylureas.', postnatal: 'Only once they are cleared to return to running.', knee: 'Only if running is comfortable for them now.' },
    not: {
      pregnant: 'No maximal tests in pregnancy: use the talk test instead.',
      heart: 'Heart condition: no fitness test that pushes the heart rate up.',
      betablockers: 'A hard effort test is not advised: use the 6-minute walk and RPE instead.',
      longcovid: 'Long COVID: no maximal tests; use the 6-minute walk at a comfortable pace.',
      copd: 'Lung condition: use the 6-minute walk, not a maximal test.',
      recentinjury: 'Recent injury: wait until their physio is happy with running.',
      hipreplacement: 'Joint replacement: running tests are not advised; use the Rockport walk.', kneereplacement: 'Joint replacement: running tests are not advised; use the Rockport walk.',
    },
    result: v => { const t = num(v.run5kTime); if (!t) return null; const ms = x => { const sec = Math.round(x * 60); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }; return r(`${ms(t)} · pace ${ms(t / 5)} /km`, 'ok'); } },
  { id: 'sixmin', short: '6-min walk', name: '6-minute walk', group: 'Fitness',
    why: 'Everyday walking capacity, for older or deconditioned clients.',
    how: 'Walk back and forth along a measured 20–30 m course for 6 minutes. Rests allowed; the clock keeps running.',
    fields: [{ id: 'sixmin', label: 'Distance', unit: 'm' }],
    result: v => { const m = num(v.sixmin); return m ? (m < 400 ? r('Below 400 m: low walking capacity', 'warn') : r('Good walking capacity', 'ok')) : null; } },

  /* ----- Strength ----- */
  { id: 'pushups', name: 'Press-ups', group: 'Strength',
    why: 'Upper-body muscular endurance.',
    how: 'As many as possible with good form, no rest. Chest to a fist\'s height from the floor. Note the version used.',
    fields: [{ id: 'pushups', label: 'Reps', unit: 'reps' }, { id: 'pushType', label: 'Version', options: ['Full', 'From knees', 'Incline'] }],
    careful: { shoulder: 'Shoulder pain: use the incline version, pain-free range only.', hypertension: 'Keep breathing; stop well short of failure.' },
    not: { pregnant: 'Use incline press-ups in training rather than testing to failure.' },
    result: v => num(v.pushups) != null ? r(`${v.pushups} ${v.pushType ? v.pushType.toLowerCase() : ''}`.trim()) : null },
  { id: 'plank', name: 'Plank hold', group: 'Strength',
    why: 'Trunk endurance.',
    how: 'Forearms and toes, straight line from head to heels. Stop when the hips sag or lift.',
    fields: [{ id: 'plank', label: 'Hold', unit: 's' }],
    not: { pregnant: 'Abdominal doming risk.', postnatal: 'Check for tummy separation first.' },
    careful: { hypertension: 'Long holds raise blood pressure: cap at 60 s and keep breathing.', backpain: 'Stop at any back pain.' },
    result: v => { const s = num(v.plank); return s ? (s < 30 ? r('Below 30 s', 'warn') : s < 60 ? r('Fair', 'ok') : r('Good (60 s+)', 'ok')) : null; } },
  { id: 'rm', short: 'Strength', name: 'Strength (rep test)', group: 'Strength',
    why: 'Estimates their 1-rep max without lifting a max: the starting point for loading.',
    how: 'After a warm-up, pick a weight they can lift 5–10 times with good form. Record weight and reps; the 1RM is estimated.',
    fields: [{ id: 'sqKg', label: 'Squat / leg press', unit: 'kg' }, { id: 'sqReps', label: 'reps', unit: 'reps' },
      { id: 'bpKg', label: 'Bench / chest press', unit: 'kg' }, { id: 'bpReps', label: 'reps', unit: 'reps' },
      { id: 'rowKg', label: 'Row / lat pulldown', unit: 'kg' }, { id: 'rowReps', label: 'reps', unit: 'reps' }],
    not: { heart: 'No heavy testing with a heart condition.', pregnant: 'No heavy lifting tests in pregnancy.', recentinjury: 'Wait until cleared.' },
    careful: { young: 'Under 18: technique first, 10+ reps, no maximal tests.', hypertension: 'Keep breathing (no breath-holding); stop 2 reps short of failure.', osteoporosis: 'Machines, moderate loads, no spinal loading under fatigue.' },
    result: v => {
      const out = [['Squat', e1rm(v.sqKg, v.sqReps)], ['Bench', e1rm(v.bpKg, v.bpReps)], ['Row', e1rm(v.rowKg, v.rowReps)]].filter(([, x]) => x);
      if (!out.length) return null;
      const bw = num(v.weight);
      return r('Est. 1RM: ' + out.map(([n, x]) => `${n} ${Math.round(x)} kg${bw ? ` (${round(x / bw, 2)}× bw)` : ''}`).join(' · '), 'ok');
    } },
  { id: 'chair', short: 'Chair stand', name: '30-second chair stand', group: 'Strength',
    why: 'Leg strength for everyday life: getting up, stairs, walking.',
    how: 'Arms crossed, stand fully and sit fully from a 43 cm chair as many times as possible in 30 seconds.',
    fields: [{ id: 'chair', label: 'Stands', unit: 'reps' }],
    result: v => { const n = num(v.chair); return n == null ? null : n < 12 ? r('Under 12: higher falls risk', 'warn') : r('Good', 'ok'); } },

  /* ----- Power & speed ----- */
  { id: 'vjump', name: 'Vertical jump', group: 'Power & speed',
    why: 'Lower-body power.',
    how: 'Mark standing reach on a wall, then jump and touch as high as possible. Best of 3; record the difference.',
    fields: [{ id: 'vjump', label: 'Jump', unit: 'cm' }],
    not: { pregnant: 'No impact testing.', postnatal: 'No impact until pelvic floor is cleared.', osteoporosis: 'Landing impact.', hipreplacement: 'Impact on the new joint.', kneereplacement: 'Impact on the new joint.', recentinjury: 'Wait until cleared.' },
    careful: { knee: 'Knee pain: check landing mechanics first.' },
    result: v => num(v.vjump) ? r(`${v.vjump} cm`) : null },
  { id: 'sprint', name: '20 m sprint', group: 'Power & speed',
    why: 'Acceleration and speed.',
    how: 'Thorough warm-up first. Standing start; time 20 m. Best of 2–3 with full rest.',
    fields: [{ id: 'sprint', label: 'Time', unit: 's', step: 0.01 }],
    not: { pregnant: 'No maximal tests.', heart: 'Maximal effort.', hipreplacement: 'Not advised.', kneereplacement: 'Not advised.', recentinjury: 'Wait until cleared.' },
    result: v => num(v.sprint) ? r(`${v.sprint} s`) : null },

  /* ----- Mobility & balance ----- */
  { id: 'movement', name: 'Movement screen', group: 'Mobility & balance',
    why: 'Shows how they move before you load anything.',
    how: 'Watch each pattern from the front and side, unloaded, 5 reps. Note anything that looks off or hurts.',
    fields: ['Squat', 'Hinge', 'Lunge', 'Overhead reach', 'Press-up position'].map(n => ({ id: 'mv' + n.replace(/\W/g, ''), label: n, options: ['Good', 'Needs work', 'Pain'] }))
      .concat({ id: 'mvNotes', label: 'Notes (posture, what to work on)', type: 'textarea' }),
    result: v => {
      const keys = ['Squat', 'Hinge', 'Lunge', 'Overheadreach', 'Pressupposition'].map(k => v['mv' + k]).filter(Boolean);
      if (!keys.length) return null;
      const pain = keys.filter(x => x === 'Pain').length, work = keys.filter(x => x === 'Needs work').length;
      return pain ? r(`${pain} painful: don't load it, consider referral`, 'danger') : work ? r(`${work} to work on`, 'warn') : r('All good', 'ok');
    } },
  { id: 'sitreach', name: 'Sit and reach', group: 'Mobility & balance',
    why: 'Hamstring and lower-back flexibility.',
    how: 'Sit with legs straight, feet against the box. Reach slowly forward and hold 2 seconds. Best of 3; + past the toes, − short of them.',
    fields: [{ id: 'sitreach', label: 'Reach', unit: 'cm' }],
    not: { backpain: 'Loaded spinal flexion can aggravate back pain.', osteoporosis: 'Avoid forward flexion of the spine.', hipreplacement: 'Deep hip flexion.', pregnant: 'Joint laxity; not useful.' },
    result: v => { const x = num(v.sitreach); return x == null ? null : x < 0 ? r('Short of the toes', 'warn') : r('Reaches past the toes', 'ok'); } },
  { id: 'shoulder', short: 'Shoulder reach', name: 'Shoulder reach (back scratch)', group: 'Mobility & balance',
    why: 'Shoulder mobility for overhead work.',
    how: 'One hand over the shoulder, the other up the back; measure the gap between the middle fingers (− gap, + overlap). Test both sides.',
    fields: [{ id: 'shL', label: 'Left on top', unit: 'cm' }, { id: 'shR', label: 'Right on top', unit: 'cm' }],
    careful: { shoulder: 'Shoulder pain: stop at the onset of pain.' },
    result: v => { const a = num(v.shL), b = num(v.shR); if (a == null && b == null) return null; const worst = Math.min(a ?? 99, b ?? 99); return worst < -10 ? r('Limited: more than 10 cm gap', 'warn') : r('OK', 'ok'); } },
  { id: 'balance', short: 'Balance', name: 'Single-leg balance', group: 'Mobility & balance',
    why: 'Balance and falls risk.',
    how: 'Hands on hips, lift one foot. Time until the foot touches down or the hands leave the hips (max 60 s). Eyes open.',
    fields: [{ id: 'balL', label: 'Left leg', unit: 's' }, { id: 'balR', label: 'Right leg', unit: 's' }],
    careful: { older: 'Stand next to a wall or rail.', visual: 'Stand next to a wall or rail.', ms: 'Stand next to a wall or rail.', stroke: 'Stand next to a wall or rail.' },
    result: v => { const a = num(v.balL), b = num(v.balR); if (a == null && b == null) return null; const m = Math.min(a ?? 99, b ?? 99); return m < 10 ? r('Under 10 s: higher falls risk', 'warn') : m < 30 ? r('Fair', 'ok') : r('Good', 'ok'); } },
  { id: 'tug', short: 'Timed up & go', name: 'Timed up and go', group: 'Mobility & balance',
    why: 'Mobility and falls risk in older clients.',
    how: 'From seated: stand, walk 3 m at normal pace, turn, walk back and sit. Time it.',
    fields: [{ id: 'tug', label: 'Time', unit: 's', step: 0.1 }],
    result: v => { const s = num(v.tug); return s ? (s > 12 ? r('Over 12 s: higher falls risk', 'warn') : r('Normal', 'ok')) : null; } },
];
export const TEST_BY_ID = Object.fromEntries(TESTS.map(t => [t.id, t]));

/** Has this test been recorded? Uses the test's own key fields (not shared or carried-over ones). */
export const testDone = (t, v) => {
  const keys = t.done || t.fields.filter(f => f.type !== 'textarea' && !(f.options && t.fields.some(g => !g.options && g.type !== 'textarea'))).map(f => f.id);
  return keys.some(k => v?.[k] !== undefined && v[k] !== '');
};

/**
 * Recommended assessment for a client.
 * conditionIds: from screening. Returns { goal, priority: [{test, notes}], extra: [...], others: [...], setAside: [{test, reason}] }
 */
export function recommendTests(client, conditionIds = []) {
  const goal = GOAL_BY_ID[client.goal?.primary] || null;
  const conds = new Set(conditionIds);
  const age = ageFrom(client.dob);
  let priority = goal ? [...goal.priority] : ['bp', 'rhr', 'bmi', 'waist'];
  let extra = goal ? [...goal.extra] : [];
  for (const sid of client.goal?.secondary || []) extra.push(...(GOAL_BY_ID[sid]?.priority || []));
  if (age != null && age >= 65 && !priority.includes('chair')) extra.push('chair', 'balance');
  if (!priority.includes('bp')) priority.unshift('bp');
  // Runners: the 5 km test sets their paces.
  if (/run|triathlon|parkrun|athletics/i.test(client.lifestyle?.values?.sport || '') || /\b(run|running|jog|5 ?k|10 ?k|parkrun|marathon)\b/i.test(`${client.goal?.success || ''} ${client.goal?.why || ''}`)) extra.push('run5k');
  // Where the aerobic test isn't suitable, the 6-minute walk takes its place (unless that is set aside too).
  const swap = id => id === 'aerobic' && Object.keys(TEST_BY_ID.aerobic.not || {}).some(c => conds.has(c)) && !Object.keys(TEST_BY_ID.sixmin.not || {}).some(c => conds.has(c)) ? ['aerobic', 'sixmin'] : [id];
  priority = priority.flatMap(swap); extra = extra.flatMap(swap);
  priority = [...new Set(priority)].filter(id => TEST_BY_ID[id]);
  extra = [...new Set(extra)].filter(id => TEST_BY_ID[id] && !priority.includes(id));

  const setAside = [];
  const keep = id => {
    const t = TEST_BY_ID[id];
    const hit = Object.keys(t.not || {}).find(c => conds.has(c));
    if (hit) { setAside.push({ test: t, reason: t.not[hit] }); return false; }
    return true;
  };
  const notes = t => Object.entries(t.careful || {}).filter(([c]) => conds.has(c)).map(([, n]) => n);
  const wrap = id => ({ test: TEST_BY_ID[id], notes: notes(TEST_BY_ID[id]) });
  const p = priority.filter(keep).map(wrap), x = extra.filter(keep).map(wrap);
  const used = new Set([...priority, ...extra]);
  const others = TESTS.filter(t => !used.has(t.id) && keep(t.id)).map(t => wrap(t.id));
  return { goal, priority: p, extra: x, others, setAside };
}

/**
 * A test as a metric for compact display: { label, value, unit, badge: { text, tone } | null }.
 * value is the headline number; badge is the short interpretation.
 */
export function metricOf(t, v, client) {
  if (!testDone(t, v)) return null;
  const res = t.result(v, client);
  const num = f => v[f] !== undefined && v[f] !== '' ? v[f] : null;
  let value = null, unit = '';
  switch (t.id) {
    case 'bp': value = `${v.bpSys ?? '–'}/${v.bpDia ?? '–'}`; unit = 'mmHg'; break;
    case 'bmi': { const b = bmi(v.height, v.weight); value = v.weight; unit = b ? `kg · BMI ${round(b)}` : 'kg'; break; }
    case 'whr': value = num('waist') && num('hip') ? round(v.waist / v.hip, 2) : v.hip; unit = num('waist') ? 'ratio' : 'cm hips'; break;
    case 'aerobic': { const m = res?.text.match(/≈ ([\d.]+)/); value = m ? m[1] : (v.cooperM || v.rockTime); unit = m ? 'VO₂ max' : ''; break; }
    case 'rm': { const m = res?.text.match(/(\w+) (\d+) kg/); value = m ? m[2] : null; unit = m ? `kg est. 1RM ${m[1].toLowerCase()}` : ''; break; }
    case 'movement': { const ks = t.fields.filter(f => f.options).map(f => v[f.id]).filter(Boolean); value = `${ks.filter(x => x === 'Good').length}/${ks.length}`; unit = 'good'; break; }
    default: {
      const fs = t.fields.filter(f => !f.options && f.type !== 'textarea' && num(f.id) != null);
      value = fs.map(f => v[f.id]).join(' / '); unit = fs[0]?.unit || '';
    }
  }
  let badge = null;
  if (res?.tone && !['rm', 'aerobic', 'pushups', 'vjump', 'sprint'].includes(t.id)) {
    const text = ['bmi', 'whr'].includes(t.id) ? res.text.split(' · ').pop() : res.text.split(/ · |:|\(/)[0].trim();
    badge = { text, tone: res.tone };
  }
  return { label: t.short || t.name, value: value ?? '—', unit, badge };
}
