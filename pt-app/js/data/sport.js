// Sport profile: what the client plays, where they are in the season, their weekly
// sport load and the competition date. Shapes the programme (templates, power work,
// injury prevention, match-day timing) and loading for powerlifters.

/** Sports offered on the lifestyle form, and how each is planned. */
export const SPORTS = {
  Football: 'team', Rugby: 'team', Hockey: 'team', 'Basketball / netball': 'team', 'Gaelic games': 'team',
  'Tennis / racket sports': 'court', Cricket: 'rotational', Golf: 'rotational',
  'Boxing / combat sports': 'combat',
  Running: 'endurance', Cycling: 'endurance', Triathlon: 'endurance', Swimming: 'endurance', Rowing: 'endurance',
  'Hyrox / functional fitness': 'hybrid',
  Powerlifting: 'powerlifting',
  Other: 'other',
};
export const SEASONS = ['Off-season', 'Pre-season', 'In-season', 'Competition / taper'];
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ENDURANCE_KINDS = new Set(['endurance', 'hybrid']);
export const isEnduranceSport = sport => ENDURANCE_KINDS.has(SPORTS[sport]);

const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const today = () => new Date().toISOString().slice(0, 10);
const weeksUntil = (from, to) => Math.ceil((new Date(to + 'T12:00:00') - new Date(from + 'T12:00:00')) / (7 * 864e5));

/**
 * The client's sport profile, or null if they have no sport and the goal is not sport.
 * { sport, kind, season, seasonSet, matchDays[0–6], teamDays[0–6], hours, km, eventDate, weeksOut, endurance, plays }
 * `plays` is true when their sport already gives them regular conditioning (team training, hours or distance).
 */
export function sportProfile(client, date = today()) {
  const L = client?.lifestyle?.values || {};
  const sport = L.sport || '';
  if (!sport && client?.goal?.primary !== 'sport') return null;
  const kind = SPORTS[sport] || 'other';
  const idx = a => (Array.isArray(a) ? a : []).map(d => WEEKDAYS.indexOf(d)).filter(i => i >= 0).sort((x, y) => x - y);
  const matchDays = idx(L.matchDays), teamDays = idx(L.teamDays);
  const hours = num(L.sportHours), km = num(L.sportKm);
  const eventDate = L.eventDate || '';
  const weeksOut = eventDate ? weeksUntil(date, eventDate) : null;
  const daysOut = eventDate ? Math.round((new Date(eventDate + 'T12:00:00') - new Date(date + 'T12:00:00')) / 864e5) : null;
  const longDay = WEEKDAYS.indexOf(L.longDay);
  const season = SEASONS.includes(L.season) ? L.season : 'Off-season';
  return {
    sport: sport || 'their sport', kind, season, seasonSet: SEASONS.includes(L.season), position: L.position || '',
    matchDays, teamDays, hours, km, eventDate, weeksOut, daysOut,
    keyDays: idx(L.keyDays), longDay: longDay >= 0 ? longDay : null, distance: L.eventDistance || '', planBy: (L.runPlanBy || '').trim(),
    endurance: ENDURANCE_KINDS.has(kind),
    plays: teamDays.length > 0 || (hours ?? 0) >= 2 || (km ?? 0) >= 10,
    inSeason: ['In-season', 'Competition / taper'].includes(season),
  };
}

/* ---------- injury prevention by sport ---------- */
// [group, slot candidates (best first)] in priority order. Slots are picked like any other
// (level, avoid and caution lists apply), so a beginner gets the easier option.
const HAM = ['Hamstrings', ['nordic-curl', 'single-leg-rdl', 'leg-curl']];
const ADD = ['Groin', ['copenhagen-short', 'copenhagen-plank']];
const NECK = ['Neck', ['neck-isometric']];
const CUFF = ['Rotator cuff', ['cable-external-rotation', 'face-pull']];
const SOLEUS = ['Calves', ['seated-calf-raise', 'calf-raise']];
const HIPS = ['Hips (side)', ['side-lying-hip-abduction', 'lateral-step-down', 'side-plank']];
const ANTIROT = ['Core', ['pallof-press', 'suitcase-carry']];
const ROT = ['Rotation', ['med-ball-rotational-throw', 'cable-woodchop', 'landmine-rotation']];
const PREVENT = {
  Football: [HAM, ADD, SOLEUS], Hockey: [HAM, ADD], 'Gaelic games': [HAM, ADD], Rugby: [NECK, HAM, ADD], 'Basketball / netball': [SOLEUS, ADD, HAM],
  'Tennis / racket sports': [CUFF, ADD, ANTIROT], Cricket: [CUFF, HAM, ANTIROT], Golf: [ANTIROT, ROT, CUFF],
  'Boxing / combat sports': [NECK, ROT, CUFF],
  Running: [HIPS, HAM, SOLEUS], Cycling: [ANTIROT, HAM], Triathlon: [HIPS, CUFF, SOLEUS], Swimming: [CUFF, ANTIROT], Rowing: [ANTIROT, HAM],
  'Hyrox / functional fitness': [SOLEUS, HIPS, HAM],
};
/** Injury-prevention items for the sport: [group, candidates] pairs. */
export const preventionFor = sp => (sp && PREVENT[sp.sport]) || [];

/* ---------- power and speed ---------- */
// Jump training builds in stages: landings, then low-intensity (extensive) jumps, then high-intensity.
const PLYO = {
  // Beginners: landing mechanics and low, springy hops only; jumps for height or distance come at intermediate.
  beginner: ['drop-landing', 'pogo-hop'],
  intermediate: ['box-jump', 'broad-jump', 'pogo-hop', 'squat-jump'],
  advanced: ['depth-jump', 'box-jump', 'broad-jump', 'lateral-hop-stick'],
};
const UPPER_POWER = ['med-ball-chest-pass', 'med-ball-rotational-throw'];
const OLY = ['hang-high-pull', 'push-press', 'kb-swing'];
/** Power slot candidates for the client's stage: lower-body jumps, upper-body throws, or an Olympic-lift derivative. */
export function powerSlot(level, kind = 'jump', block = 1) {
  if (kind === 'upper') return UPPER_POWER;
  if (kind === 'oly') return OLY;
  // Landings before height: beginners stay on landings and low hops; intermediates start a block with landings and a box jump.
  const stage = level === 'advanced' ? 'advanced' : level === 'intermediate' && block > 1 ? 'intermediate' : level === 'intermediate' ? ['box-jump', 'drop-landing', 'pogo-hop'] : 'beginner';
  return Array.isArray(stage) ? stage : PLYO[stage];
}
export const SPEED = ['acceleration-sprint', 'cod-drill'];
// Power, speed and plyometric exercises (not counted as hard sets for muscle growth).
export const POWER = new Set([...Object.values(PLYO).flat(), ...UPPER_POWER, ...OLY, ...SPEED, 'squat-jump', 'lateral-hop-stick']);

/** Doses for power, speed and injury-prevention work. */
export function athleticDose(id) {
  if (['acceleration-sprint'].includes(id)) return { sets: '4–6', reps: '10–20 m', rest: '90 s–2 min', style: 'explosive', note: 'Speed: every rep fast, full rest' };
  if (id === 'cod-drill') return { sets: '4', reps: '1 each way', rest: '90 s', style: 'explosive', note: 'Speed: sharp cuts, full rest' };
  if (id === 'pogo-hop') return { sets: '3', reps: '15–20 contacts', rest: '60 s', style: 'explosive', note: 'Power: quick, springy contacts' };
  if (id === 'drop-landing') return { sets: '3', reps: '5', rest: '60 s', style: 'standard', note: 'Landing: stick each one for 2 s' };
  if (['hang-high-pull', 'push-press', 'kb-swing'].includes(id)) return { sets: '3–4', reps: '3–5', rest: '2 min', style: 'explosive', note: 'Power: move it fast; stop the set if speed drops' };
  if (POWER.has(id)) return { sets: '3', reps: '3–5', rest: '90 s', style: 'explosive', note: 'Power: maximum effort, full rest; stop if landings get heavy' };
  if (id === 'nordic-curl') return { sets: '2–3', reps: '3–6', rest: '90 s', style: 'eccentric', note: 'Prevention: lower as slowly as you can' };
  if (['copenhagen-short', 'copenhagen-plank'].includes(id)) return { sets: '2–3', reps: '15–30 s each side', rest: '45 s', style: 'standard', note: 'Prevention: groin strength' };
  if (id === 'neck-isometric') return { sets: '2', reps: '10 s each direction', rest: '30 s', style: 'standard', note: 'Prevention: build up the push gradually' };
  if (['cable-external-rotation', 'face-pull'].includes(id)) return { sets: '2–3', reps: '12–15', rest: '45 s', style: 'standard', note: 'Prevention: shoulder health' };
  if (id === 'single-leg-calf-raise') return { sets: '3', reps: '10–15 each side', rest: '60 s', style: 'slow', note: 'Heavy calves, one leg at a time: pause at the top, slow lowering; add a dumbbell when 15 is easy' };
  if (id === 'side-lying-hip-abduction') return { sets: '2–3', reps: '12–20 each side', rest: '45 s', style: 'standard', note: 'Prevention: side-hip strength keeps the pelvis level when running' };
  if (id === 'lateral-step-down') return { sets: '2–3', reps: '8–12 each side', rest: '60 s', style: 'slow', note: 'Prevention: knee over toes, hips level' };
  if (['seated-calf-raise', 'calf-raise'].includes(id)) return { sets: '3', reps: '8–15', rest: '60 s', style: 'slow', note: 'Heavy calves: pause at the top, slow lowering' };
  if (['pallof-press', 'suitcase-carry'].includes(id)) return { sets: '3', reps: id === 'suitcase-carry' ? '20–30 m each side' : '8–10 each side', rest: '45 s', style: 'standard', note: 'Prevention: resist the twist' };
  if (['med-ball-rotational-throw', 'cable-woodchop', 'landmine-rotation'].includes(id)) return { sets: '3', reps: '5–6 each side', rest: '60 s', style: 'explosive', note: 'Rotational power from the hips' };
  if (id === 'single-leg-rdl' || id === 'leg-curl') return { sets: '2–3', reps: '8–10', rest: '60 s', style: 'slow', note: 'Prevention: hamstrings' };
  return null;
}

/* ---------- match-week timing ---------- */
/**
 * Best weekday for each in-season session around the match days:
 * the full session at MD+2 (or as late after the match as allowed), the short power session at MD−3,
 * never the day before a match. Returns [{ day, label }] for up to `n` sessions.
 */
export function matchWeekDays(sp, n) {
  const M = sp?.matchDays || [];
  if (!M.length || !n) return [];
  const T = new Set(sp.teamDays || []);
  const info = d => {
    const after = Math.min(...M.map(m => ((d - m) + 7) % 7 || 7));
    const before = Math.min(...M.map(m => ((m - d) + 7) % 7 || 7));
    return { d, after, before };
  };
  const days = [0, 1, 2, 3, 4, 5, 6].filter(d => !M.includes(d)).map(info).filter(x => x.before >= 2);
  const out = [];
  // Full session: at least 2 days after a match and 3 before the next; else the biggest gap.
  const full = days.filter(x => x.after >= 2 && x.before >= 3).sort((a, b) => a.after - b.after || T.has(a.d) - T.has(b.d))[0]
    || days.filter(x => x.after >= 2).sort((a, b) => a.after - b.after)[0]
    || [...days].sort((a, b) => b.after - a.after)[0];
  if (full) out.push({ day: full.d, label: `MD+${full.after}${M.length > 1 ? ` / MD−${full.before}` : ''}`, full: true });
  if (n > 1) {
    const power = days.filter(x => x.d !== full?.d && x.before >= 2 && x.before <= 4 && Math.abs(x.d - (full?.d ?? -9)) >= 2).sort((a, b) => Math.abs(a.before - 3) - Math.abs(b.before - 3))[0];
    if (power) out.push({ day: power.d, label: `MD−${power.before}`, full: false });
  }
  return out;
}

/**
 * Endurance athletes: which days suit strength work around their own training. Hard sessions (key days)
 * are the best days (after the session, or 6+ hours apart: keep hard days hard); otherwise an easy day.
 * Never the long-session day or the day before it or before a key session. Returns [{ day, label }].
 */
export function enduranceWeekDays(sp, n) {
  const K = sp?.keyDays || [], Ld = sp?.longDay;
  if ((!K.length && Ld == null) || !n) return [];
  const before = d => (d + 1) % 7;
  const bad = new Set([...(Ld != null ? [Ld, (Ld + 6) % 7] : []), ...K.map(k => (k + 6) % 7).filter(d => !K.includes(d))]);
  const cands = [0, 1, 2, 3, 4, 5, 6].filter(d => !bad.has(d)).map(d => ({ d, key: K.includes(d), afterLong: Ld != null && d === before(Ld) }))
    .sort((a, b) => (b.key - a.key) || (a.afterLong - b.afterLong) || a.d - b.d);
  const out = [];
  for (const c of cands) {
    if (out.length >= n) break;
    if (out.some(o => Math.min(Math.abs(o.day - c.d), 7 - Math.abs(o.day - c.d)) < 2)) continue;
    out.push({ day: c.d, label: c.key ? 'a hard session day: after it, or 6+ hours apart' : c.afterLong ? 'the day after the long session: keep it light' : 'an easy day' });
  }
  return out.sort((a, b) => a.day - b.day);
}

/** The taper and recovery around an endurance event, for the strength side only: null, or { phase, text }. */
export function enduranceTaper(sp) {
  if (!sp?.endurance || sp.daysOut == null) return null;
  const long = /marathon|ultra|70\.3|full|ironman/i.test(sp.distance) && !/half/i.test(sp.distance);
  const taperWeeks = long ? 3 : /half/i.test(sp.distance) || /70\.3/.test(sp.distance) ? 2 : 1;
  const d = sp.daysOut;
  if (d < 0 && d >= -14) return { phase: 'recovery', text: `${-d} day${d === -1 ? '' : 's'} after their event: 1–2 weeks of mobility and light strength (2 sets, well short of failure, no jumps) before building again.` };
  if (d >= 0 && d <= 7) return { phase: 'race', text: 'Race week: one short strength session 4+ days before the event, about half the usual sets, nothing new and no jumps.' };
  if (d > 7 && d <= taperWeeks * 7) return { phase: 'taper', text: `Taper (${Math.ceil(d / 7)} week${Math.ceil(d / 7) === 1 ? '' : 's'} out${sp.distance ? `, ${sp.distance}` : ''}): about half the sets, the same weights, no plyometrics.` };
  return null;
}

/** Powerlifting competition lifts and their paused variations. */
export const COMP = new Set(['back-squat', 'bench-press', 'deadlift', 'pause-squat', 'pause-bench']);
