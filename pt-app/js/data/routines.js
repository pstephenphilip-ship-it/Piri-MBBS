// Routine library: ready-made programmes a trainer can assign to a client.
// A routine is a list of workouts done in order; each workout is grouped by
// body area. Items point at exercise-bank ids so logging and progress tracking
// work the same as a hand-planned session.
//
// Item roles (from the Six-Day Rotation sheet):
//   strength  work up to a heavy top set and log it (red in the original sheet)
//   volume    moderate-weight sets for muscle growth (green)
// optional: true  marks swap-in choices from a longer menu (not loaded by default).

const STR = { sets: '3', reps: '5–8', rest: '2–3 min', role: 'strength' };
const VOL = { sets: '3', reps: '10–15', rest: '60–90 s', role: 'volume' };
const s = (ex, note = '', extra = {}) => ({ ex, ...STR, note, ...extra });
const v = (ex, note = '', extra = {}) => ({ ex, ...VOL, note, ...extra });
const g = (name, items) => ({ name, items });

/* ---------------- Six-Day Rotation (Piri's own programme) ---------------- */

const BICEPS = g('Biceps · 2-2-2', [
  s('biceps-curl', 'Dumbbell curls'), s('ez-bar-curl'), s('hammer-curl', 'Dumbbell hammer curls'),
  v('cable-curl'), v('preacher-curl', 'Dumbbell preacher', { optional: true }), v('preacher-curl', 'Cable preacher', { optional: true }),
  v('incline-db-curl', '', { optional: true }), v('incline-db-curl', 'Cable incline curls (low pulley)', { optional: true }), v('cable-curl', 'Rope hammer curls', { optional: true }),
]);
const TRICEPS = g('Triceps', [s('overhead-triceps-extension'), v('triceps-pushdown', 'Cable pushdowns')]);
const CALVES = g('Calves · 2', [v('calf-raise')]);
const ABS = g('Abs · 3', [v('cable-crunch'), v('cable-woodchop', 'Cable twists'), v('decline-sit-up')]);
const ROT_WARM = { mins: 5, dynamic: 3, note: 'RAMP warm-up for the day (push, pull or legs)' };
const ROT_FINISH = { cardio: 15, cooldown: 5, statics: 3, note: '15 min cardio, 5 min cool-down, 3 static stretches' };

const SIX_DAY = {
  id: 'six-day-rotation', name: 'Six-Day Rotation', by: 'Piri', level: 'Advanced', goal: 'Muscle gain and strength',
  frequency: '6 days on, 1 rest', split: 'Push / pull / legs (A, B, C)',
  description: 'Nine workouts done in order: 6 training days, then a rest day each 7-day rotation. The order carries on across rotations, so each workout comes round once every 9 training days. Each workout is a menu: pick some red (strength: work up to a top set and log it) and some green (volume). You don\'t need to do everything.',
  warmup: ROT_WARM, finish: ROT_FINISH,
  workouts: [
    { name: 'Pull A', groups: [g('Back', [s('deadlift'), s('lat-pulldown', 'Narrow / neutral grip'), v('seated-cable-row', 'Narrow grip')]), g('Rear delts', [v('face-pull'), v('reverse-fly')]), BICEPS] },
    { name: 'Push A', groups: [g('Chest', [s('smith-incline-press'), v('cable-fly')]), g('Shoulders', [s('db-shoulder-press'), v('lateral-raise')]), TRICEPS] },
    { name: 'Legs A', groups: [g('Quads', [s('bulgarian-split-squat'), v('leg-extension')]), g('Hamstrings', [v('rdl'), v('leg-curl', 'Hamstring curls')]), CALVES, ABS] },
    { name: 'Pull B', groups: [g('Back', [s('bent-over-row', 'Wide grip'), s('lat-pulldown', 'Wide / overhand grip'), v('db-pullover')]), g('Traps + rear delts', [v('shrug'), v('reverse-fly')]), BICEPS] },
    { name: 'Push B', groups: [g('Chest', [s('incline-db-press'), v('cable-fly')]), g('Shoulders', [s('machine-shoulder-press'), v('lateral-raise')]), TRICEPS] },
    { name: 'Legs B', groups: [g('Quads', [s('back-squat'), v('leg-extension')]), g('Hamstrings', [v('rdl', 'Dumbbell RDLs'), v('leg-curl', 'Hamstring curls')]), CALVES, ABS] },
    { name: 'Pull C', groups: [g('Back', [s('pull-up', 'Weighted'), s('row-db', 'Single-arm'), v('seated-cable-row', 'Wide grip')]), g('Traps + rear delts', [v('shrug'), v('reverse-fly')]), BICEPS] },
    { name: 'Push C', groups: [g('Chest', [s('bench-press', 'Flat barbell'), v('cable-fly')]), g('Shoulders', [v('front-raise'), v('lateral-raise')]), TRICEPS] },
    { name: 'Legs C', groups: [g('Quads', [v('leg-press'), v('leg-extension')]), g('Hamstrings', [v('rdl', 'Barbell RDLs'), v('leg-curl', 'Hamstring curls')]), CALVES, ABS] },
  ],
};

/* ---------------- Starter library ---------------- */

const STD_WARM = { mins: 5, dynamic: 3, note: 'RAMP warm-up matched to the day' };
const STD_FINISH = { cooldown: 5, statics: 3, note: '5 min cool-down, 3 static stretches' };
const b = (ex, sets, reps, rest, note = '') => ({ ex, sets, reps, rest, note });

export const ROUTINES = [
  SIX_DAY,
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
];

/** All exercise ids a routine uses (default selection, or every option). */
export const routineExerciseIds = (r, all = false) =>
  [...new Set(r.workouts.flatMap(w => w.groups.flatMap(gr => gr.items.filter(i => all || !i.optional).map(i => i.ex))))];
