// Routine library: ready-made programmes a trainer can assign to a client.
// A routine is a list of workouts done in order; each workout is grouped by
// body area. Items point at exercise-bank ids so logging and progress tracking
// work the same as a hand-planned session.
//
// Item roles:
//   strength  work up to a heavy top set and log it
//   volume    moderate-weight sets for muscle growth
// optional: true  marks swap-in choices (not loaded by default).

const STR = { sets: '3', reps: '5–8', rest: '2–3 min', role: 'strength' };
const VOL = { sets: '3', reps: '10–15', rest: '60–90 s', role: 'volume' };
const s = (ex, note = '', extra = {}) => ({ ex, ...STR, note, ...extra });
const v = (ex, note = '', extra = {}) => ({ ex, ...VOL, note, ...extra });
const g = (name, items) => ({ name, items });

/* ---------------- Starter library ---------------- */

const STD_WARM = { mins: 5, dynamic: 3, note: 'RAMP warm-up matched to the day' };
const STD_FINISH = { cooldown: 5, statics: 3, note: '5 min cool-down, 3 static stretches' };
const b = (ex, sets, reps, rest, note = '') => ({ ex, sets, reps, rest, note });

export const ROUTINES = [
  {
    id: 'beginner-full-body', name: 'Beginner Full Body (A/B)', by: 'PT Coach', level: 'Beginner', goal: 'General fitness and health',
    frequency: '2–3 days a week', split: 'Full body, alternate A and B',
    description: 'Simple machine and bodyweight moves that teach the main movement patterns. Alternate A and B with at least a day between sessions. Add reps first, then weight.',
    warmup: STD_WARM, finish: { ...STD_FINISH, cardio: 10 },
    workouts: [
      { name: 'Full Body A', groups: [g('Legs', [b('goblet-squat', '2–3', '10–12', '90 s'), b('glute-bridge', '2–3', '12–15', '60 s')]), g('Upper body', [b('chest-press-machine', '2–3', '10–12', '90 s'), b('lat-pulldown', '2–3', '10–12', '90 s')]), g('Core', [b('plank', '2–3', '20–30 s', '45 s')])] },
      { name: 'Full Body B', groups: [g('Legs', [b('leg-press', '2–3', '10–12', '90 s'), b('step-up', '2', '8–10 each leg', '60 s')]), g('Upper body', [b('incline-db-press', '2–3', '10–12', '90 s'), b('seated-cable-row', '2–3', '10–12', '90 s')]), g('Core', [b('dead-bug', '2–3', '8 each side', '45 s')])] },
    ],
  },
  {
    id: 'upper-lower', name: 'Upper / Lower Split', by: 'PT Coach', level: 'Intermediate', goal: 'Strength and muscle gain',
    frequency: '4 days a week', split: 'Upper A, Lower A, Upper B, Lower B',
    description: 'Each muscle trained twice a week. One heavy compound first in every session (log the top set), then accessories in the 8–15 range.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Upper A', groups: [g('Chest', [s('bench-press')]), g('Back', [s('row-db'), v('lat-pulldown')]), g('Shoulders', [v('db-shoulder-press', '', { reps: '8–12' })]), g('Arms', [v('biceps-curl'), v('triceps-pushdown')])] },
      { name: 'Lower A', groups: [g('Quads', [s('back-squat'), v('walking-lunge', '', { reps: '10 each leg' })]), g('Hamstrings', [v('rdl', '', { reps: '8–10' }), v('leg-curl')]), g('Calves', [v('calf-raise')]), g('Abs', [v('plank', '', { reps: '30–45 s' })])] },
      { name: 'Upper B', groups: [g('Chest', [s('incline-db-press')]), g('Back', [s('pull-up'), v('seated-cable-row')]), g('Shoulders', [v('lateral-raise'), v('face-pull')]), g('Arms', [v('hammer-curl'), v('overhead-triceps-extension')])] },
      { name: 'Lower B', groups: [g('Hamstrings', [s('deadlift', '', { sets: '3', reps: '3–5' })]), g('Quads', [v('leg-press'), v('bulgarian-split-squat', '', { reps: '8–10 each leg' }), v('leg-extension')]), g('Calves', [v('calf-raise')]), g('Abs', [v('hanging-knee-raise')])] },
    ],
  },
  {
    id: 'ppl-3', name: 'Push / Pull / Legs (3-day)', by: 'PT Coach', level: 'Intermediate', goal: 'Muscle gain',
    frequency: '3 days a week', split: 'Push, Pull, Legs',
    description: 'A classic split. Each day opens with a heavy compound (log the top set) followed by volume work. Run it twice a week for six days if recovery allows.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Push', groups: [g('Chest', [s('bench-press'), v('incline-db-press'), v('cable-fly')]), g('Shoulders', [v('ohp', '', { reps: '6–10' }), v('lateral-raise')]), g('Triceps', [v('triceps-pushdown')])] },
      { name: 'Pull', groups: [g('Back', [s('bent-over-row'), v('lat-pulldown'), v('seated-cable-row')]), g('Rear delts', [v('face-pull')]), g('Biceps', [v('biceps-curl'), v('hammer-curl')])] },
      { name: 'Legs', groups: [g('Quads', [s('back-squat'), v('leg-press')]), g('Hamstrings', [v('rdl', '', { reps: '8–10' }), v('leg-curl')]), g('Calves', [v('calf-raise')]), g('Abs', [v('cable-crunch')])] },
    ],
  },
  {
    id: 'home-bodyweight', name: 'Home Bodyweight', by: 'PT Coach', level: 'Beginner', goal: 'General fitness, no equipment',
    frequency: '3 days a week', split: 'Full body, alternate A and B',
    description: 'No kit needed: suits clients training at home between PT sessions. Progress by adding reps, slowing the lowering, or moving to harder variations.',
    warmup: { mins: 5, dynamic: 3, note: 'RAMP warm-up (full body); swap the rower for brisk walking or marching at home' }, finish: { cooldown: 5, statics: 3, note: '5 min easy walk, 3 static stretches' },
    workouts: [
      { name: 'Home A', groups: [g('Legs', [b('bodyweight-squat', '3', '12–15', '60 s'), b('glute-bridge', '3', '15', '45 s')]), g('Upper body', [b('push-up', '3', 'As many as good form allows', '60 s', 'Use the incline version if needed')]), g('Core', [b('plank', '3', '20–40 s', '45 s'), b('bird-dog', '2', '8 each side', '45 s')]), g('Conditioning', [b('mountain-climber', '3', '30 s', '30 s')])] },
      { name: 'Home B', groups: [g('Legs', [b('split-squat', '3', '10 each leg', '60 s'), b('wall-sit', '3', '30–45 s', '45 s')]), g('Upper body', [b('bench-dip', '3', '8–12', '60 s', 'Chair or step')]), g('Core', [b('side-plank', '2', '20–30 s each side', '45 s'), b('dead-bug', '2', '8 each side', '45 s')]), g('Conditioning', [b('jumping-jack', '3', '30 s', '30 s', 'Step-jacks for low impact')])] },
    ],
  },
  {
    id: 'fat-loss-circuit', name: 'Fat-Loss Circuit', by: 'PT Coach', level: 'Intermediate', goal: 'Fat loss and fitness',
    frequency: '2–3 days a week', split: 'Circuits: 40 s work / 20 s rest',
    description: 'Do each exercise for 40 seconds with 20 seconds to move to the next. Rest 2 minutes after each round; 3–4 rounds. Keep form first: slow down rather than lose technique.',
    warmup: STD_WARM, finish: { cooldown: 5, statics: 3, note: '5 min cool-down, 3 static stretches' },
    workouts: [
      { name: 'Circuit A', groups: [g('Circuit (3–4 rounds)', [b('kb-swing', '3–4', '40 s', '20 s'), b('goblet-squat', '3–4', '40 s', '20 s'), b('push-up', '3–4', '40 s', '20 s'), b('row-db', '3–4', '40 s', '20 s', 'Alternate arms each round'), b('walking-lunge', '3–4', '40 s', '20 s'), b('mountain-climber', '3–4', '40 s', '2 min after the round')])] },
      { name: 'Circuit B', groups: [g('Circuit (3–4 rounds)', [b('rower-intervals', '3–4', '250 m', '20 s'), b('step-up', '3–4', '40 s', '20 s'), b('db-shoulder-press', '3–4', '40 s', '20 s'), b('glute-bridge', '3–4', '40 s', '20 s'), b('burpee', '3–4', '40 s', '20 s', 'Step-back burpee for low impact'), b('plank', '3–4', '40 s', '2 min after the round')])] },
    ],
  },
  {
    id: 'active-ageing', name: 'Active Ageing: Strength & Balance', by: 'PT Coach', level: 'Beginner', goal: 'Strength, balance and falls prevention',
    frequency: '2 days a week (plus daily walking)', split: 'Full body',
    description: 'Low impact, upright and seated exercises for older adults. Builds leg strength and balance for everyday tasks. Keep a chair or rail close for support, avoid sudden changes of position and progress slowly.',
    warmup: { mins: 8, dynamic: 3, note: 'Full-body RAMP warm-up, gently: longer raise on the bike, no jumping' }, finish: { cooldown: 5, statics: 3, note: '5 min easy cool-down, 3 static stretches (standing or seated)' },
    workouts: [
      { name: 'Strength & Balance A', groups: [g('Legs', [b('bodyweight-squat', '2', '8–12', '90 s', 'Sit-to-stand from a chair'), b('step-up', '2', '8 each leg', '90 s', 'Low step, hand on rail'), b('calf-raise', '2', '10–15', '60 s', 'Hold a chair')]), g('Upper body', [b('chest-press-machine', '2', '10–12', '90 s'), b('seated-cable-row', '2', '10–12', '90 s')]), g('Balance & carry', [b('farmer-carry', '2', '20 m', '90 s', 'Light dumbbells'), b('bird-dog', '2', '6 each side', '60 s', 'Or standing knee lifts holding a chair')])] },
      { name: 'Strength & Balance B', groups: [g('Legs', [b('leg-press', '2', '10–12', '90 s'), b('split-squat', '2', '6–8 each leg', '90 s', 'Hand on a support')]), g('Upper body', [b('lat-pulldown', '2', '10–12', '90 s'), b('db-shoulder-press', '2', '8–10', '90 s', 'Seated, light')]), g('Balance & core', [b('pallof-press', '2', '8 each side', '60 s'), b('calf-raise', '2', '10 each leg', '60 s', 'Single-leg, holding a chair')])] },
    ],
  },
  /* ---------------- Well-known programmes (described in our own words) ---------------- */
  {
    id: 'five-by-five', name: '5×5 Strength', by: 'PT Coach', level: 'Beginner', goal: 'Strength',
    frequency: '3 days a week', split: 'Workout A and B, alternating',
    description: 'The classic 5 sets of 5 on the big barbell lifts (the StrongLifts style). Alternate A and B on three non-consecutive days (A, B, A one week; B, A, B the next). Add 2.5 kg to every lift each session while all 5 × 5 is completed with good form; after missing the same weight three sessions in a row, drop it by about 10% and build back up.',
    warmup: { mins: 5, dynamic: 3, note: 'RAMP warm-up, then empty-bar and ramp-up sets before each lift' }, finish: STD_FINISH,
    workouts: [
      { name: 'Workout A', groups: [g('Squat', [b('back-squat', '5', '5', '3 min')]), g('Bench', [b('bench-press', '5', '5', '3 min')]), g('Row', [b('bent-over-row', '5', '5', '2–3 min')])] },
      { name: 'Workout B', groups: [g('Squat', [b('back-squat', '5', '5', '3 min')]), g('Press', [b('ohp', '5', '5', '3 min')]), g('Deadlift', [b('deadlift', '1', '5', '3 min', 'One heavy set of 5 after warm-up sets')])] },
    ],
  },
  {
    id: 'three-by-five', name: '3×5 Novice Strength', by: 'PT Coach', level: 'Beginner', goal: 'Strength',
    frequency: '3 days a week', split: 'Workout A and B, alternating',
    description: 'A novice linear progression in the Starting Strength style: 3 sets of 5 on squat, press and bench, one top set of deadlifts. Alternate A and B, squat every session, and add weight every session for as long as the reps are clean. Pull-ups or chin-ups replace the power clean here.',
    warmup: { mins: 5, dynamic: 3, note: 'RAMP warm-up, then ramp-up sets before each lift' }, finish: STD_FINISH,
    workouts: [
      { name: 'Workout A', groups: [g('Squat', [b('back-squat', '3', '5', '3–5 min')]), g('Press', [b('ohp', '3', '5', '3 min')]), g('Deadlift', [b('deadlift', '1', '5', '3 min')])] },
      { name: 'Workout B', groups: [g('Squat', [b('back-squat', '3', '5', '3–5 min')]), g('Bench', [b('bench-press', '3', '5', '3 min')]), g('Back', [b('pull-up', '3', '5–8', '2 min', 'Band-assisted or lat pulldown if needed')])] },
    ],
  },
  {
    id: 'five-three-one', name: '5/3/1', by: 'PT Coach', level: 'Intermediate', goal: 'Strength',
    frequency: '4 days a week', split: 'Press, Deadlift, Bench, Squat',
    description: 'Jim Wendler\'s 4-week wave on one main lift a day, worked from a "training max" of 90% of their 1RM. Week 1: 3 × 5 at 65/75/85%. Week 2: 3 × 3 at 70/80/90%. Week 3: 5/3/1+ at 75/85/95% (last set as many good reps as possible). Week 4: deload at 40/50/60%. Then add 2.5 kg to the upper-body training maxes and 5 kg to the lower. Assistance here is 5 × 10 of the partner lift at about 50% ("Boring But Big") plus one accessory.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Press day', groups: [g('Main', [b('ohp', '3', '5 / 3 / 5-3-1+', '3 min', 'Wave by the week (see the description)')]), g('Assistance', [b('bench-press', '5', '10', '90 s', 'About 50% of training max'), b('lat-pulldown', '5', '10', '60–90 s')])] },
      { name: 'Deadlift day', groups: [g('Main', [b('deadlift', '3', '5 / 3 / 5-3-1+', '3 min', 'Wave by the week')]), g('Assistance', [b('back-squat', '5', '10', '90 s', 'About 50% of training max'), b('hanging-knee-raise', '5', '10–15', '60 s')])] },
      { name: 'Bench day', groups: [g('Main', [b('bench-press', '3', '5 / 3 / 5-3-1+', '3 min', 'Wave by the week')]), g('Assistance', [b('ohp', '5', '10', '90 s', 'About 50% of training max'), b('row-db', '5', '10', '60–90 s')])] },
      { name: 'Squat day', groups: [g('Main', [b('back-squat', '3', '5 / 3 / 5-3-1+', '3 min', 'Wave by the week')]), g('Assistance', [b('deadlift', '5', '10', '90 s', 'About 50% of training max'), b('leg-curl', '5', '10', '60 s')])] },
    ],
  },
  {
    id: 'gzclp', name: 'GZCLP', by: 'PT Coach', level: 'Beginner', goal: 'Strength and muscle',
    frequency: '3–4 days a week', split: '4 workouts in rotation, tiers 1–3',
    description: 'Cody Lefever\'s tiered linear progression. Tier 1 (heavy main lift): 5 × 3, last set as many reps as possible; add weight each session; when stuck, move to 6 × 2 then 10 × 1. Tier 2 (a second main lift): 3 × 10, then 3 × 8 and 3 × 6 when stuck. Tier 3 (accessory): 3 × 15, last set as many as possible; add weight when that set reaches 25.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Day 1', groups: [g('Tier 1', [b('back-squat', '5', '3 (last set AMRAP)', '3–5 min')]), g('Tier 2', [b('bench-press', '3', '10', '2–3 min')]), g('Tier 3', [b('lat-pulldown', '3', '15 (last set AMRAP)', '60–90 s')])] },
      { name: 'Day 2', groups: [g('Tier 1', [b('ohp', '5', '3 (last set AMRAP)', '3–5 min')]), g('Tier 2', [b('deadlift', '3', '10', '2–3 min')]), g('Tier 3', [b('row-db', '3', '15 (last set AMRAP)', '60–90 s')])] },
      { name: 'Day 3', groups: [g('Tier 1', [b('bench-press', '5', '3 (last set AMRAP)', '3–5 min')]), g('Tier 2', [b('back-squat', '3', '10', '2–3 min')]), g('Tier 3', [b('lat-pulldown', '3', '15 (last set AMRAP)', '60–90 s')])] },
      { name: 'Day 4', groups: [g('Tier 1', [b('deadlift', '5', '3 (last set AMRAP)', '3–5 min')]), g('Tier 2', [b('ohp', '3', '10', '2–3 min')]), g('Tier 3', [b('row-db', '3', '15 (last set AMRAP)', '60–90 s')])] },
    ],
  },
  {
    id: 'phul', name: 'PHUL (Power Hypertrophy Upper Lower)', by: 'PT Coach', level: 'Intermediate', goal: 'Strength and muscle gain',
    frequency: '4 days a week', split: 'Upper power, Lower power, Upper hypertrophy, Lower hypertrophy',
    description: 'Two heavy days (3–5 reps on the big lifts) and two bodybuilding days (8–15 reps), each half of the body twice a week. A typical week: Mon upper power, Tue lower power, Thu upper hypertrophy, Fri lower hypertrophy.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Upper power', groups: [g('Chest', [b('bench-press', '3–4', '3–5', '3 min'), b('incline-db-press', '3', '6–10', '2 min')]), g('Back', [b('bent-over-row', '3–4', '3–5', '3 min'), b('lat-pulldown', '3', '6–10', '2 min')]), g('Shoulders', [b('ohp', '2–3', '5–8', '2 min')]), g('Arms', [b('ez-bar-curl', '2–3', '6–10', '90 s'), b('overhead-triceps-extension', '2–3', '6–10', '90 s')])] },
      { name: 'Lower power', groups: [g('Legs', [b('back-squat', '3–4', '3–5', '3 min'), b('deadlift', '3–4', '3–5', '3 min'), b('leg-press', '3–5', '10–15', '2 min'), b('leg-curl', '3', '6–10', '90 s')]), g('Calves', [b('calf-raise', '4', '6–10', '60 s')])] },
      { name: 'Upper hypertrophy', groups: [g('Chest', [b('incline-db-press', '3–4', '8–12', '90 s'), b('cable-fly', '3–4', '8–12', '60 s')]), g('Back', [b('seated-cable-row', '3–4', '8–12', '90 s'), b('row-db', '3–4', '8–12', '60 s')]), g('Shoulders', [b('lateral-raise', '3–4', '8–12', '60 s')]), g('Arms', [b('incline-db-curl', '3–4', '8–12', '60 s'), b('triceps-pushdown', '3–4', '8–12', '60 s')])] },
      { name: 'Lower hypertrophy', groups: [g('Legs', [b('bulgarian-split-squat', '3–4', '8–12 each leg', '90 s'), b('walking-lunge', '3–4', '8–12 each leg', '90 s'), b('leg-extension', '3–4', '10–15', '60 s'), b('leg-curl', '3–4', '10–15', '60 s')]), g('Calves', [b('seated-calf-raise', '3–4', '8–12', '60 s'), b('calf-raise', '3–4', '8–12', '60 s')])] },
    ],
  },
  {
    id: 'ppl-6', name: 'Push / Pull / Legs (6-day)', by: 'PT Coach', level: 'Intermediate', goal: 'Muscle gain',
    frequency: '6 days a week', split: 'Push, Pull, Legs × 2',
    description: 'The popular six-day push / pull / legs: each muscle twice a week. The first main lift each day is 5 × 5 (last set as many as possible); add weight when all sets are completed. Accessories at 8–12, adding reps then weight. Needs good recovery: sleep and food first.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Pull 1', groups: [g('Back', [b('deadlift', '1', '5+', '3 min'), b('lat-pulldown', '3', '8–12', '90 s'), b('seated-cable-row', '3', '8–12', '90 s')]), g('Rear delts', [b('face-pull', '5', '15–20', '60 s')]), g('Biceps', [b('hammer-curl', '4', '8–12', '60 s'), b('biceps-curl', '4', '8–12', '60 s')])] },
      { name: 'Push 1', groups: [g('Chest', [b('bench-press', '5', '5 (last set AMRAP)', '3 min'), b('incline-db-press', '3', '8–12', '90 s')]), g('Shoulders', [b('ohp', '3', '8–12', '90 s'), b('lateral-raise', '3', '15–20', '60 s')]), g('Triceps', [b('triceps-pushdown', '3', '8–12', '60 s'), b('overhead-triceps-extension', '3', '8–12', '60 s')])] },
      { name: 'Legs 1', groups: [g('Legs', [b('back-squat', '3', '5 (last set AMRAP)', '3 min'), b('rdl', '3', '8–12', '2 min'), b('leg-press', '3', '8–12', '2 min'), b('leg-curl', '3', '8–12', '60 s')]), g('Calves', [b('calf-raise', '5', '8–12', '60 s')])] },
      { name: 'Pull 2', groups: [g('Back', [b('bent-over-row', '5', '5 (last set AMRAP)', '3 min'), b('pull-up', '3', '8–12', '2 min'), b('row-db', '3', '8–12', '90 s')]), g('Rear delts', [b('face-pull', '5', '15–20', '60 s')]), g('Biceps', [b('ez-bar-curl', '4', '8–12', '60 s')])] },
      { name: 'Push 2', groups: [g('Shoulders', [b('ohp', '5', '5 (last set AMRAP)', '3 min'), b('lateral-raise', '3', '15–20', '60 s')]), g('Chest', [b('incline-db-press', '3', '8–12', '90 s'), b('cable-fly', '3', '12–15', '60 s')]), g('Triceps', [b('triceps-pushdown', '3', '8–12', '60 s')])] },
      { name: 'Legs 2', groups: [g('Legs', [b('back-squat', '3', '5 (last set AMRAP)', '3 min'), b('rdl', '3', '8–12', '2 min'), b('bulgarian-split-squat', '3', '8–12 each leg', '90 s'), b('leg-extension', '3', '8–12', '60 s')]), g('Calves', [b('seated-calf-raise', '5', '8–12', '60 s')])] },
    ],
  },
  {
    id: 'arnold-split', name: 'Arnold Split', by: 'PT Coach', level: 'Advanced', goal: 'Muscle gain',
    frequency: '6 days a week', split: 'Chest & back, Shoulders & arms, Legs × 2',
    description: 'The classic golden-era split: chest with back (supersetting push and pull works well), shoulders with arms, then legs, each twice a week. High volume: for experienced lifters with time and recovery to match.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Chest & back', groups: [g('Chest', [b('bench-press', '4', '6–10', '2 min'), b('incline-db-press', '4', '8–12', '90 s'), b('cable-fly', '3', '10–12', '60 s')]), g('Back', [b('pull-up', '4', '6–10', '2 min'), b('bent-over-row', '4', '8–10', '90 s'), b('db-pullover', '3', '10–12', '60 s')]), g('Abs', [b('hanging-knee-raise', '3', '10–15', '45 s')])] },
      { name: 'Shoulders & arms', groups: [g('Shoulders', [b('ohp', '4', '6–10', '2 min'), b('lateral-raise', '4', '10–15', '60 s'), b('reverse-fly', '3', '12–15', '60 s')]), g('Biceps', [b('ez-bar-curl', '4', '8–10', '60 s'), b('incline-db-curl', '3', '10–12', '60 s')]), g('Triceps', [b('overhead-triceps-extension', '4', '8–10', '60 s'), b('triceps-pushdown', '3', '10–12', '60 s')])] },
      { name: 'Legs', groups: [g('Legs', [b('back-squat', '4', '6–10', '2–3 min'), b('leg-press', '3', '10–12', '2 min'), b('leg-extension', '3', '12–15', '60 s'), b('rdl', '4', '8–10', '2 min'), b('leg-curl', '3', '10–12', '60 s')]), g('Calves', [b('calf-raise', '5', '10–15', '45 s')])] },
    ],
  },
  {
    id: 'bro-split', name: 'Body-part Split (5-day)', by: 'PT Coach', level: 'Intermediate', goal: 'Muscle gain',
    frequency: '5 days a week', split: 'Chest, Back, Legs, Shoulders, Arms',
    description: 'The traditional "bro split": one body part a day with plenty of volume for it, each trained once a week. Simple to follow and popular, though for most clients training each muscle twice a week (upper / lower or push / pull / legs) builds muscle a little faster for the same total sets.',
    warmup: STD_WARM, finish: STD_FINISH,
    workouts: [
      { name: 'Chest', groups: [g('Chest', [b('bench-press', '4', '6–10', '2 min'), b('incline-db-press', '3', '8–12', '90 s'), b('chest-press-machine', '3', '10–12', '90 s'), b('cable-fly', '3', '12–15', '60 s')]), g('Abs', [b('cable-crunch', '3', '12–15', '45 s')])] },
      { name: 'Back', groups: [g('Back', [b('deadlift', '3', '5', '3 min'), b('lat-pulldown', '4', '8–12', '90 s'), b('seated-cable-row', '3', '8–12', '90 s'), b('row-db', '3', '10–12', '60 s')]), g('Traps', [b('shrug', '3', '10–15', '60 s')])] },
      { name: 'Legs', groups: [g('Legs', [b('back-squat', '4', '6–10', '3 min'), b('leg-press', '3', '10–12', '2 min'), b('rdl', '3', '8–10', '2 min'), b('leg-extension', '3', '12–15', '60 s'), b('leg-curl', '3', '12–15', '60 s')]), g('Calves', [b('calf-raise', '4', '10–15', '45 s')])] },
      { name: 'Shoulders', groups: [g('Shoulders', [b('ohp', '4', '6–10', '2 min'), b('db-shoulder-press', '3', '8–12', '90 s'), b('lateral-raise', '4', '12–15', '60 s'), b('reverse-fly', '3', '12–15', '60 s'), b('face-pull', '3', '15', '45 s')])] },
      { name: 'Arms', groups: [g('Biceps', [b('ez-bar-curl', '4', '8–10', '60 s'), b('hammer-curl', '3', '10–12', '60 s'), b('preacher-curl', '3', '10–12', '60 s')]), g('Triceps', [b('overhead-triceps-extension', '4', '8–10', '60 s'), b('triceps-pushdown', '3', '10–12', '60 s'), b('bench-dip', '3', '10–15', '60 s')])] },
    ],
  },
];

/** All exercise ids a routine uses (default selection, or every option). */
export const routineExerciseIds = (r, all = false) =>
  [...new Set(r.workouts.flatMap(w => w.groups.flatMap(gr => gr.items.filter(i => all || !i.optional).map(i => i.ex))))];
