// RAMP warm-ups (Raise, Activate, Mobilise, Potentiate), one per type of training day.
// Items marked impact: true involve jumping or landing; plyo: true are explosive jumps used to prime
// (beginners get the low-impact version until they are intermediate). Impact items are flagged for clients
// whose screening says to avoid or take care with jumping.
// ex: an exercise-bank id, where the bank has a write-up of the move.
// lo: the low-impact (or off-the-floor) version shown instead when the client needs it.
// floor: done lying or kneeling on the floor.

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
    potentiate: [i('Plyo or incline explosive push-ups ×5', { impact: true, plyo: true, lo: 'Fast incline push-ups, hands on a bench, no hop ×5' }), i('Bench ramp-up sets: bar ×10, 50% ×5, 70% ×3, 85% ×1–2', { rampUp: true })] },
  pull: { label: 'Pull', focus: 'back, biceps, rear delts',
    raise: [i('3–4 min rower'), i('Jumping jacks ×20', { ex: 'jumping-jack', impact: true, lo: 'Step jacks: step out to the side, no jump ×20' })],
    activate: [i('Scap pull-ups or straight-arm pulldowns ×10'), i('Band face pulls ×15', { ex: 'face-pull' }), i('Dead hang 20–30 s')],
    mobilise: [i('Cat-cow ×8', { ex: 'cat-cow', floor: true, lo: 'Seated cat-cow: round and arch the back ×8' }), i('Thread-the-needle ×8 each side', { floor: true, lo: 'Seated reach-through rotation ×8 each side' }), i('Lat stretch with rocking, kneeling on a bench ×8', { ex: 'lat-stretch' })],
    potentiate: [i('Explosive band rows ×5'), i('Ramp-up sets of the first pull (e.g. lat pulldown or row) at 50%, 70%, 85%', { rampUp: true })] },
  legs: { label: 'Legs', focus: 'quads, hamstrings, glutes, calves',
    raise: [i('3–4 min bike or skipping', { impact: true, lo: '3–4 min bike' }), i('Bodyweight squats ×10', { ex: 'bodyweight-squat' })],
    activate: [i('Glute bridges ×12', { ex: 'glute-bridge', floor: true, lo: 'Hip hinge to touch a wall behind with the hips ×10' }), i('Banded lateral walks ×10 each way'), i('Clamshells ×10 each side', { floor: true, lo: 'Standing side leg raises holding a rail ×10 each side' })],
    mobilise: [i('Leg swings, front-to-back and lateral ×10 each', { ex: 'leg-swings-front', lo: 'Seated knee lifts and ankle circles ×10 each' }), i('Spiderman lunge with rotation ×6 each side', { ex: 'lunge-with-twist', lo: 'Seated trunk rotations ×6 each side' }), i('Cossack squats ×8', { ex: 'cossack-squat', lo: 'Sit-to-stand from a high chair ×6' }), i('Ankle rocks ×10')],
    potentiate: [i('Box jumps or squat jumps ×3–5', { ex: 'squat-jump', impact: true, plyo: true, lo: 'Fast sit-to-stands or step-ups ×5' }), i('Squat ramp-up sets: bar ×10, 50% ×5, 70% ×3, 85% ×1–2', { rampUp: true })] },
  upper: { label: 'Upper', focus: 'push and pull combined',
    raise: [i('3–4 min rower'), i('Arm circles and jumping jacks', { ex: 'arm-circles', impact: true, lo: 'Arm circles and step jacks' })],
    activate: [i('Band pull-aparts ×15'), i('Scap push-ups ×10'), i('Face pulls ×12', { ex: 'face-pull' })],
    mobilise: [i('Open books ×8 each side', { ex: 'open-book' }), i('Wall slides ×10'), i('Thread-the-needle ×6 each side', { floor: true, lo: 'Seated reach-through rotation ×6 each side' })],
    potentiate: [i('Med ball chest pass or slam ×5'), i('Ramp-up sets of the first compound lift', { rampUp: true })] },
  lower: { label: 'Lower', focus: 'squat and hinge',
    raise: [i('3–4 min bike'), i('Walking lunges ×10', { ex: 'walking-lunge', lo: 'March on the spot, knees up, 1 min' })],
    activate: [i('Glute bridges ×12', { ex: 'glute-bridge', floor: true, lo: 'Hip hinge to touch a wall behind with the hips ×10' }), i('Banded monster walks ×10'), i('Dead bugs ×8 each side', { ex: 'dead-bug', floor: true, lo: 'Standing Pallof press or marching holding a rail ×8 each side' })],
    mobilise: [i('Leg swings ×10 each', { ex: 'leg-swings-front', lo: 'Seated knee lifts and ankle circles ×10 each' }), i("World's greatest stretch ×5 each side", { ex: 'lunge-with-twist', lo: 'Seated trunk rotations ×6 each side' }), i('Hip airplanes or 90/90 hip switches ×8', { ex: 'hip-openers', lo: 'Seated hip circles ×8 each side' }), i('Hamstring sweeps ×8')],
    potentiate: [i('Broad jumps ×3 or kettlebell swings ×10', { impact: true, plyo: true, lo: 'Fast hip hinges to a wall ×10' }), i('Ramp-up sets of the first lift (squat or deadlift)', { rampUp: true })] },
  full: { label: 'Full body', focus: 'whole body',
    raise: [i('3–4 min rower (it works the whole body)'), i('30 s skipping', { impact: true, lo: '30 s marching on the spot, knees up' })],
    activate: [i('Glute bridges ×10', { ex: 'glute-bridge', floor: true, lo: 'Hip hinge to touch a wall behind with the hips ×10' }), i('Band pull-aparts ×15'), i('Plank with shoulder taps ×10', { ex: 'plank', floor: true, lo: 'Wall plank with shoulder taps ×10' })],
    mobilise: [i("World's greatest stretch ×5 each side", { ex: 'lunge-with-twist', lo: 'Seated trunk rotations ×6 each side' }), i('Inchworms ×6', { ex: 'inchworm', floor: true, lo: 'Standing reach up and to each side ×6' }), i('Bodyweight squat to reach ×8', { ex: 'bodyweight-squat', lo: 'Sit-to-stand to reach overhead ×8' })],
    potentiate: [i('Squat jumps ×5 and med ball slams ×5', { ex: 'squat-jump', impact: true, plyo: true, lo: 'Fast sit-to-stands ×5 and med ball chest pass ×5' }), i('Ramp-up sets of the first compound lift', { rampUp: true })] },
  gentle: { label: 'Gentle', focus: 'older, frail or medical clients: supported, no jumping, no floor',
    raise: [i('2 min seated or supported marching'), i('3–5 min easy recumbent bike or walk, building gradually')],
    activate: [i('Sit-to-stand from a high chair ×5–8', { ex: 'sit-to-stand' }), i('Wall push-ups ×8', { ex: 'wall-push-up' }), i('Heel raises holding a rail ×10')],
    mobilise: [i('Arm circles ×10 each way', { ex: 'arm-circles' }), i('Seated trunk rotations ×6 each side'), i('Seated ankle circles and toe taps ×10')],
    potentiate: [i('Practise the first exercise with no or light weight ×8', { rampUp: true })] },
  seated: { label: 'Seated', focus: 'wheelchair users: all from the chair',
    raise: [i('3–5 min arm crank or wheeling at an easy pace'), i('Seated punches ×20')],
    activate: [i('Band pull-aparts ×15'), i('Band external rotations ×10 each side'), i('Shoulder-blade squeezes ×10')],
    mobilise: [i('Arm circles ×10 each way', { ex: 'arm-circles' }), i('Seated trunk rotations ×6 each side'), i('Neck turns and shoulder rolls ×6')],
    potentiate: [i('Ramp-up sets of the first exercise at 50% and 70%', { rampUp: true })] },
};
export const RAMP_TYPES = Object.keys(RAMPS);

/**
 * The warm-up type for a session: seated for wheelchair users, gentle for
 * frail or medical clients, otherwise from the session name and exercises.
 */
export function autoRamp(title, exercises, profile) {
  if (profile?.nonAmbulant) return 'seated';
  if (profile?.gentle?.length) return 'gentle';
  return detectRamp(title, exercises);
}

/**
 * One warm-up item as this client should do it.
 * Swaps to the low-impact / off-the-floor version where needed, and flags
 * anything on the client's avoid or caution list. Returns { text, swapped, flag }.
 */
export function adaptRampItem(it, { avoid = new Map(), caution = new Map(), noJump = false, noFloor = false, noPlyo = false } = {}) {
  const bad = it.ex && (avoid.get(it.ex) || caution.get(it.ex));
  if (it.plyo && noPlyo && !noJump && !bad && it.lo) return { text: it.lo, swapped: true, flag: 'Beginner: landings first' };
  const need = (it.impact && noJump) || (it.floor && noFloor) || !!bad;
  if (need && it.lo) return { text: it.lo, swapped: true, flag: '' };
  return { text: it.text, swapped: false, flag: bad ? `${avoid.has(it.ex) ? 'Skip' : 'Take care'}: ${bad.join(', ')}` : it.impact && noJump ? 'No jumping: use a low-impact option' : '' };
}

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
