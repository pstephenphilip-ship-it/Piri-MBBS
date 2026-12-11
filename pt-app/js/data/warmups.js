// RAMP warm-ups (Raise, Activate, Mobilise, Potentiate), one per type of training day.
// Items marked impact: true involve jumping or landing; they are flagged for clients
// whose screening says to avoid or take care with jumping.
// ex: an exercise-bank id, where the bank has a write-up of the move.

export const PHASES = [
  ['raise', 'Raise', 'Raise heart rate, breathing and body temperature'],
  ['activate', 'Activate', 'Switch on the muscles the session relies on'],
  ['mobilise', 'Mobilise', 'Take the joints through the ranges the session needs'],
  ['potentiate', 'Potentiate', 'Prime for heavy or fast work, then ramp up to the first lift'],
];

const i = (text, extra = {}) => ({ text, ...extra });

export const RAMPS = {
  push: { label: 'Push', focus: 'chest, shoulders, triceps',
    raise: [i('3–4 min easy rower or ski erg'), i('Arm circles ×10 each way', { ex: 'arm-circles' })],
    activate: [i('Band pull-aparts ×15'), i('Scap push-ups ×10'), i('Band external rotations ×10 each side')],
    mobilise: [i('Thoracic rotations (open books) ×8 each side', { ex: 'open-book' }), i('Wall slides ×10'), i('Doorway pec opener with movement ×8', { ex: 'chest-openers' })],
    potentiate: [i('Plyo or incline explosive push-ups ×5', { impact: true }), i('Bench ramp-up sets: bar ×10, 50% ×5, 70% ×3, 85% ×1–2', { rampUp: true })] },
  pull: { label: 'Pull', focus: 'back, biceps, rear delts',
    raise: [i('3–4 min rower'), i('Jumping jacks ×20', { ex: 'jumping-jack', impact: true })],
    activate: [i('Scap pull-ups or straight-arm pulldowns ×10'), i('Band face pulls ×15', { ex: 'face-pull' }), i('Dead hang 20–30 s')],
    mobilise: [i('Cat-cow ×8', { ex: 'cat-cow' }), i('Thread-the-needle ×8 each side'), i('Lat stretch with rocking, kneeling on a bench ×8', { ex: 'lat-stretch' })],
    potentiate: [i('Explosive band rows ×5'), i('Ramp-up sets of the first pull (e.g. lat pulldown or row) at 50%, 70%, 85%', { rampUp: true })] },
  legs: { label: 'Legs', focus: 'quads, hamstrings, glutes, calves',
    raise: [i('3–4 min bike or skipping'), i('Bodyweight squats ×10', { ex: 'bodyweight-squat' })],
    activate: [i('Glute bridges ×12', { ex: 'glute-bridge' }), i('Banded lateral walks ×10 each way'), i('Clamshells ×10 each side')],
    mobilise: [i('Leg swings, front-to-back and lateral ×10 each', { ex: 'leg-swings-front' }), i('Spiderman lunge with rotation ×6 each side', { ex: 'lunge-with-twist' }), i('Cossack squats ×8'), i('Ankle rocks ×10')],
    potentiate: [i('Box jumps or squat jumps ×3–5', { ex: 'squat-jump', impact: true }), i('Squat ramp-up sets: bar ×10, 50% ×5, 70% ×3, 85% ×1–2', { rampUp: true })] },
  upper: { label: 'Upper', focus: 'push and pull combined',
    raise: [i('3–4 min rower'), i('Arm circles and jumping jacks', { ex: 'arm-circles', impact: true })],
    activate: [i('Band pull-aparts ×15'), i('Scap push-ups ×10'), i('Face pulls ×12', { ex: 'face-pull' })],
    mobilise: [i('Open books ×8 each side', { ex: 'open-book' }), i('Wall slides ×10'), i('Thread-the-needle ×6 each side')],
    potentiate: [i('Med ball chest pass or slam ×5'), i('Ramp-up sets of the first compound lift', { rampUp: true })] },
  lower: { label: 'Lower', focus: 'squat and hinge',
    raise: [i('3–4 min bike'), i('Walking lunges ×10', { ex: 'walking-lunge' })],
    activate: [i('Glute bridges ×12', { ex: 'glute-bridge' }), i('Banded monster walks ×10'), i('Dead bugs ×8 each side', { ex: 'dead-bug' })],
    mobilise: [i('Leg swings ×10 each', { ex: 'leg-swings-front' }), i("World's greatest stretch ×5 each side", { ex: 'lunge-with-twist' }), i('Hip airplanes or 90/90 hip switches ×8', { ex: 'hip-openers' }), i('Hamstring sweeps ×8')],
    potentiate: [i('Broad jumps ×3 or kettlebell swings ×10', { impact: true }), i('Ramp-up sets of the first lift (squat or deadlift)', { rampUp: true })] },
  full: { label: 'Full body', focus: 'whole body',
    raise: [i('3–4 min rower (it works the whole body)'), i('30 s skipping', { impact: true })],
    activate: [i('Glute bridges ×10', { ex: 'glute-bridge' }), i('Band pull-aparts ×15'), i('Plank with shoulder taps ×10', { ex: 'plank' })],
    mobilise: [i("World's greatest stretch ×5 each side", { ex: 'lunge-with-twist' }), i('Inchworms ×6', { ex: 'inchworm' }), i('Bodyweight squat to reach ×8', { ex: 'bodyweight-squat' })],
    potentiate: [i('Squat jumps ×5 and med ball slams ×5', { ex: 'squat-jump', impact: true }), i('Ramp-up sets of the first compound lift', { rampUp: true })] },
};
export const RAMP_TYPES = Object.keys(RAMPS);

/** Pick the warm-up from the session name ("Push A", "Lower body"…), else from the exercises planned. */
export function detectRamp(title = '', exercises = []) {
  const t = title.toLowerCase();
  if (/full|total/.test(t)) return 'full';
  if (/push|chest|press/.test(t)) return 'push';
  if (/pull|back/.test(t)) return 'pull';
  if (/upper/.test(t)) return 'upper';
  if (/lower|hinge|glute/.test(t)) return 'lower';
  if (/leg|squat/.test(t)) return 'legs';
  const cats = new Set(exercises.flatMap(e => e?.categories || []));
  const legs = ['Quads', 'Hamstrings', 'Calves'].some(c => cats.has(c));
  const push = ['Chest', 'Shoulders'].some(c => cats.has(c)), pull = cats.has('Back');
  if (legs && (push || pull)) return 'full';
  if (legs) return 'legs';
  if (push && pull) return 'upper';
  if (push) return 'push';
  if (pull) return 'pull';
  return 'full';
}
