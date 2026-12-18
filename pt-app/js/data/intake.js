// Client intake: the steps a new client goes through, in order.
//   details → consent → lifestyle → health → goal → assessment
// The first four are plain field schemas rendered by views/clients.js; goal and
// assessment have their own screens (see data/assessments.js).
//
// Field types: text, email, tel, date, number, textarea, select, chips (multi-select),
//   yesno, check (single checkbox), signature, heading, info.
// Optional on a field: showIf(values, client), hint, placeholder, min, max, step, default ('today').
//
// IMPORTANT: PAR-Q and consent wording here is a working template. Check it against
// the official PAR-Q+ and have consent reviewed for your jurisdiction and insurer.
import { CONDITIONS, GROUPS } from './considerations.js';
import { ageFrom } from '../ui.js';
import { SPORTS, SEASONS, WEEKDAYS, isEnduranceSport } from './sport.js';
const REFER_IDS = new Set(CONDITIONS.filter(c => c.clinical).map(c => c.id));

export const STEPS = [
  { id: 'details', title: 'Details', blurb: 'Who they are and who to call in an emergency.' },
  { id: 'consent', title: 'Consent', blurb: 'Agreement to exercise and to you keeping their data.' },
  { id: 'lifestyle', title: 'Lifestyle', blurb: 'Daily life, habits, experience and what fits their week.' },
  { id: 'health', title: 'Health', blurb: 'PAR-Q and any special considerations.' },
  { id: 'goal', title: 'Goal', blurb: 'What they want, and why.' },
  { id: 'assessment', title: 'Assessment', blurb: 'Baseline tests chosen for their goal.' },
];
export const STEP_BY_ID = Object.fromEntries(STEPS.map(s => [s.id, s]));

/* ---------- PAR-Q ---------- */
export const PARQ = [
  'Has a doctor ever said you have a heart condition or high blood pressure?',
  'Do you feel pain in your chest at rest, in daily activities, or when you are active?',
  'Do you lose balance because of dizziness, or have you lost consciousness in the last 12 months?',
  'Have you been diagnosed with another long-term medical condition?',
  'Are you taking prescribed medication for a long-term condition?',
  'Do you have (or have you had in the last 12 months) a bone, joint or soft-tissue problem that activity could make worse?',
  'Has a doctor ever said you should only do medically supervised activity?',
];
export const parqAnyYes = v => PARQ.some((_, i) => v?.['q' + (i + 1)] === 'yes');
export const parqAnswered = v => PARQ.every((_, i) => v?.['q' + (i + 1)]);
export const parqCleared = v => ['Obtained', 'Not required (PAR-Q+ follow-up cleared)'].includes(v?.parqClearance);

const has = id => v => (v.conditions || []).includes(id);

/* ---------- schemas for the form steps ---------- */
export const SCHEMAS = {
  details: {
    required: ['name'],
    fields: [
      { id: 'name', type: 'text', label: 'Full name' },
      { id: 'dob', type: 'date', label: 'Date of birth', hint: 'Flags under-18s and over-65s, and is used for fitness-test norms.' },
      { id: 'sex', type: 'select', label: 'Sex', options: ['Female', 'Male', 'Prefer not to say'], hint: 'Used for waist, body fat and VO₂ max norms.' },
      { id: 'phone', type: 'tel', label: 'Phone' },
      { id: 'email', type: 'email', label: 'Email' },
      { id: 'emergency', type: 'text', label: 'Emergency contact', placeholder: 'Name, relationship and phone' },
      { id: 'gp', type: 'text', label: 'GP surgery (optional)' },
    ],
  },
  consent: {
    required: ['c1', 'c2', 'c3', 'c4', 'signedName'],
    fields: [
      { id: 'c1', type: 'check', label: 'I understand exercise carries some risk of injury, and I take part voluntarily.' },
      { id: 'c2', type: 'check', label: 'I will stop and tell my trainer if I feel pain, dizziness, chest discomfort or unwell.' },
      { id: 'c3', type: 'check', label: 'The health information I give is accurate, and I will tell my trainer if it changes.' },
      { id: 'c4', type: 'check', label: 'My trainer can store my personal and health information securely to train me. I can ask to see or delete it.' },
      { id: 'photos', type: 'check', label: '(Optional) Progress photos can be taken and kept privately.' },
      { id: 'messages', type: 'check', label: '(Optional) I am happy to get reminders and check-ins by message or email.' },
      { id: 'guardian', type: 'text', label: 'Parent or guardian name (under 18s)', showIf: (v, c) => (ageFrom(c?.dob) ?? 99) < 18 },
      { id: 'signedName', type: 'text', label: 'Full name' },
      { id: 'sig', type: 'signature', label: 'Signature' },
      { id: 'date', type: 'date', label: 'Date', default: 'today' },
    ],
  },
  lifestyle: {
    fields: [
      { id: 'h1', type: 'heading', label: 'Daily life' },
      { id: 'occupation', type: 'text', label: 'Occupation' },
      { id: 'day', type: 'select', label: 'Their day is mostly…', options: ['Sitting', 'Standing', 'Active / manual', 'Shift work', 'Not working / retired'] },
      { id: 'steps', type: 'select', label: 'Daily movement', options: ['Under 5,000 steps', '5,000–7,500 steps', '7,500–10,000 steps', '10,000+ steps'] },
      { id: 'sleep', type: 'number', label: 'Sleep (hours a night)', step: 0.5, min: 0, max: 14 },
      { id: 'stress', type: 'number', label: 'Stress (1 = very low, 10 = very high)', min: 1, max: 10 },
      { id: 'smoking', type: 'select', label: 'Smoking', options: ['Never', 'Ex-smoker', 'Smoker / vaper'] },
      { id: 'alcohol', type: 'number', label: 'Alcohol (units a week)', hint: 'UK guideline: no more than 14.' },
      { id: 'h2', type: 'heading', label: 'Exercise' },
      { id: 'experience', type: 'select', label: 'Training experience', options: ['New to exercise', 'Some experience', 'Experienced (training 6+ months)'] },
      { id: 'years', type: 'select', label: 'Consistent strength training', options: ['Under 6 months', '6–12 months', '1–2 years', '2–5 years', '5+ years'], hint: 'Advanced needs 2+ years and a strength test result (squat or bench rep-max) at or above the standard.', showIf: v => v.experience && v.experience !== 'New to exercise' },
      { id: 'cardioExp', type: 'select', label: 'Cardio experience', options: ['New to cardio', 'Some (walking, classes, easy cardio)', 'Regular (2+ times a week for 3+ months)', 'Trained (intervals or racing for 1+ year)'], hint: 'Separate from lifting: sets which cardio structures the plan uses. If blank, their sport or training experience is used.' },
      { id: 'current', type: 'text', label: 'Activity at the moment', placeholder: 'e.g. 2 gym sessions and a park run a week' },
      { id: 'injuries', type: 'textarea', label: 'Past injuries or operations' },
      { id: 'prefs', type: 'chips', label: 'Enjoys', options: ['Free weights', 'Machines', 'Cardio machines', 'Bodyweight', 'Classes', 'Outdoors', 'Sport', 'Yoga / Pilates', 'Short, intense sessions', 'Longer, steady sessions'] },
      { id: 'dislikes', type: 'text', label: 'Dislikes' },
      { id: 'h3', type: 'heading', label: 'Practicalities' },
      { id: 'days', type: 'number', label: 'Days a week they can train', min: 1, max: 7 },
      { id: 'ptDays', type: 'number', label: 'Of those, sessions with you', min: 0, max: 7, hint: 'The rest are on their own. The programme marks which workouts are with you.' },
      { id: 'length', type: 'select', label: 'Session length', options: ['30 minutes', '45 minutes', '60 minutes', '90 minutes'] },
      { id: 'ptWhere', type: 'select', label: 'Sessions with you are at', options: ['Gym', 'Their home', 'Outdoors', 'Online'], hint: 'Sets the equipment for with-you days. If blank: their home or outdoors when they train there, otherwise the gym.' },
      { id: 'where', type: 'select', label: 'Training outside sessions', options: ['Gym', 'Home with equipment', 'Home, no equipment', 'Outdoors', 'Only in PT sessions'] },
      { id: 'barriers', type: 'chips', label: 'What has stopped them before', options: ['Time', 'Cost', 'Motivation', 'Confidence', 'Family', 'Work', 'Injury / pain', 'Boredom', 'Bad experience'] },
      { id: 'confidence', type: 'number', label: 'Confidence they will stick with it (1–10)', min: 1, max: 10 },
      { id: 'h4', type: 'heading', label: 'Sport or event' },
      { id: 'sport', type: 'select', label: 'Main sport or event', options: Object.keys(SPORTS), hint: 'Leave blank if none. Shapes the plan around their sport: season, match days, power and injury-prevention work, and not adding cardio on top of their own training.' },
      { id: 'position', type: 'text', label: 'Position, event or class', placeholder: 'e.g. centre back, marathon, 83 kg', showIf: v => !!v.sport },
      { id: 'season', type: 'select', label: 'Where they are in the season', options: SEASONS, showIf: v => !!v.sport && !isEnduranceSport(v.sport) && v.sport !== 'Powerlifting' },
      { id: 'matchDays', type: 'chips', label: 'Match or competition days', options: WEEKDAYS, showIf: v => !!v.sport && !isEnduranceSport(v.sport) && v.sport !== 'Powerlifting' },
      { id: 'teamDays', type: 'chips', label: 'Team, club or sport training days', options: WEEKDAYS, showIf: v => !!v.sport && v.sport !== 'Powerlifting' },
      { id: 'sportHours', type: 'number', label: 'Hours of sport training a week', min: 0, max: 40, step: 0.5, showIf: v => !!v.sport && v.sport !== 'Powerlifting' },
      { id: 'sportKm', type: 'number', label: 'Distance a week (km)', min: 0, showIf: v => isEnduranceSport(v.sport) && v.sport !== 'Hyrox / functional fitness' },
      { id: 'keyDays', type: 'chips', label: 'Hard sessions (intervals, tempo, races) on', options: WEEKDAYS, showIf: v => isEnduranceSport(v.sport), hint: 'Strength goes on these days (after the session) or on easy days, never the day before.' },
      { id: 'longDay', type: 'select', label: 'Long run, ride or swim on', options: WEEKDAYS, showIf: v => isEnduranceSport(v.sport) },
      { id: 'runPlanBy', type: 'text', label: 'Their running or sport plan comes from', placeholder: 'e.g. club coach, an app, themselves', showIf: v => isEnduranceSport(v.sport) },
      { id: 'eventDistance', type: 'select', label: 'Event', options: ['5 km', '10 km', 'Half marathon', 'Marathon', 'Ultra', 'Triathlon (sprint / olympic)', 'Triathlon (70.3 / full)', 'Hyrox', 'Other'], showIf: v => isEnduranceSport(v.sport) && !!v.eventDate },
      { id: 'eventDate', type: 'date', label: 'Next competition, race or meet', hint: 'Powerlifting: loads build to the meet and taper in the last week.', showIf: v => !!v.sport },
    ],
  },
  health: {
    fields: [
      { id: 'h1', type: 'heading', label: 'PAR-Q' },
      ...PARQ.map((q, i) => ({ id: 'q' + (i + 1), type: 'yesno', label: q })),
      { id: 'parqDetails', type: 'textarea', label: 'Details of any "Yes" answers', showIf: parqAnyYes },
      { id: 'parqClearance', type: 'select', label: 'Medical clearance', options: ['Not yet obtained', 'Obtained', 'Not required (PAR-Q+ follow-up cleared)'], showIf: parqAnyYes },
      { id: 'meds', type: 'text', label: 'Medication (name and what it is for)' },
      { id: 'falls', type: 'select', label: 'Falls in the last 12 months', options: ['None', '1 fall', '2 or more falls'] },
      { id: 'aid', type: 'select', label: 'Walking aid', options: ['None', 'Stick', 'Frame / rollator', 'Wheelchair (some or all of the time)'] },
      { id: 'h2', type: 'heading', label: 'Special considerations' },
      { id: 'info', type: 'info', label: 'Tick anything that applies. Each one adds guidance to the client file and flags exercises to avoid or modify. Under-18 and 65+ are added from the date of birth.' },
      ...GROUPS.filter(g => g !== 'Age').map(g => ({ id: 'g_' + g, type: 'chips', key: 'conditions', label: g, options: CONDITIONS.filter(c => c.group === g).map(c => [c.id, c.label]) })),
      { id: 'weeks', type: 'number', label: 'Weeks pregnant', min: 0, max: 42, showIf: has('pregnant') },
      { id: 'weeksPost', type: 'number', label: 'Weeks since giving birth', min: 0, showIf: has('postnatal') },
      { id: 'birth', type: 'select', label: 'Type of birth', options: ['Vaginal', 'Assisted', 'Caesarean'], showIf: has('postnatal') },
      { id: 'check', type: 'select', label: '6–8 week postnatal check done?', options: ['Not yet', 'Yes, cleared', 'Yes, with restrictions'], showIf: has('postnatal') },
      { id: 'pelvic', type: 'select', label: 'Pelvic floor symptoms or tummy doming?', options: ['None', 'Yes: referred to pelvic health physio'], showIf: has('postnatal') },
      { id: 'pgp', type: 'select', label: 'Pelvic girdle pain?', options: ['No', 'Yes'], showIf: has('pregnant') },
      { id: 'sciLevel', type: 'select', label: 'Level of spinal cord injury', options: ['T6 or above', 'Below T6', 'Not a spinal injury'], showIf: has('wheelchair') },
      { id: 'injuryArea', type: 'select', label: 'Injured area', options: ['Ankle / foot', 'Knee', 'Hip / groin', 'Lower back', 'Shoulder', 'Elbow / wrist / hand', 'Neck', 'Other'], showIf: has('recentinjury') },
      { id: 'injurySide', type: 'select', label: 'Side', options: ['Left', 'Right', 'Both / central'], showIf: has('recentinjury') },
      { id: 'injuryDate', type: 'date', label: 'Date of injury or surgery', showIf: has('recentinjury') },
      { id: 'injuryReview', type: 'date', label: 'Review / expected return date', hint: 'You\'ll get a prompt to review the restrictions on this date.', showIf: has('recentinjury') },
      { id: 'condDetails', type: 'textarea', label: 'Details (diagnosis, side affected, specialist advice, what helps)', showIf: v => (v.conditions || []).length > 0 },
      { id: 'clearance', type: 'select', label: 'Specialist / medical clearance for these', options: ['Not needed', 'Requested', 'Obtained', 'Obtained with restrictions'], hint: 'Some conditions (e.g. heart, COPD, cancer, neurological) are outside Level 3 scope: the automatic plan waits until clearance is obtained.', showIf: v => (v.conditions || []).length > 0 },
      { id: 'teamGuidance', type: 'textarea', label: 'What their healthcare team advised', placeholder: 'e.g. what to avoid, intensity limits, warning signs, who to contact', hint: 'Shown with their plan so you can check it against this.', showIf: v => (v.conditions || []).some(id => REFER_IDS.has(id)) },
    ],
  },
};

/** Lifestyle points worth knowing when planning. */
export function lifestyleFlags(v = {}) {
  const f = [];
  if (+v.sleep && +v.sleep < 6) f.push('Under 6 hours sleep: recovery will be limited');
  if (+v.stress >= 8) f.push('High stress: keep some sessions lighter');
  if (+v.alcohol > 14) f.push('Alcohol above 14 units a week');
  if (v.smoking === 'Smoker / vaper') f.push('Smoker: signpost stop-smoking support');
  if (v.steps === 'Under 5,000 steps') f.push('Sedentary: build daily steps');
  if (+v.confidence && +v.confidence <= 6) f.push('Low confidence: start with small, easy wins');
  return f;
}

/* ---------- calculations ---------- */
export const round = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toFixed(d);
export function bpCategory(sys, dia) {
  sys = +sys; dia = +dia; if (!sys || !dia) return null;
  const rows = [[180, 110, 'Severe: do not exercise, refer', 'danger'], [160, 100, 'Stage 2 high: GP clearance first', 'danger'], [140, 90, 'Stage 1 high', 'warn'], [130, 85, 'High normal', 'warn'], [120, 80, 'Normal', 'ok']];
  for (const [s, d, label, tone] of rows) if (sys >= s || dia >= d) return { label, tone };
  if (sys < 90 || dia < 60) return { label: 'Low', tone: 'warn' };
  return { label: 'Optimal', tone: 'ok' };
}
export function bmi(h, w) { h = +h / 100; w = +w; if (!h || !w) return null; return w / (h * h); }
export function bmiCategory(b) {
  if (!b) return null;
  if (b < 18.5) return { label: 'Underweight', tone: 'warn' };
  if (b < 25) return { label: 'Healthy range', tone: 'ok' };
  if (b < 30) return { label: 'Overweight', tone: 'warn' };
  return { label: 'Obese', tone: 'danger' };
}
