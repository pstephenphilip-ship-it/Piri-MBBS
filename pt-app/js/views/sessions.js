// Client session reports: workout sessions (planned from the exercise bank) and
// catch-up sessions (goal reviews). Stored on the client as client.sessions[].
//
// Routes (inside a client):
//   #/clients/:id/sessions                 list
//   #/clients/:id/sessions/new/workout     new workout plan
//   #/clients/:id/sessions/new/catchup     new catch-up
//   #/clients/:id/sessions/event/:eventId  open (or create) the report for a calendar booking
//   #/clients/:id/sessions/:sid            open a session
import { planCbm, cbmDose, ladderHint, nextStep, prevStep, BLOCK_LABEL, guard, safetyNote } from '../data/cbm.js';
import { blockInfo, deloadSignals, applyDeload, clearDeloadMarks, DELOAD_RULES } from '../data/weekly.js';
import * as store from '../store.js';
import { EXERCISES, CATEGORIES } from '../data/exercises.js';
import { screening, latestAssessment, riskProfile, conditionIds } from '../data/screening.js';
import { STRETCH_METHODS, STRETCH_ORDER, stretchAdvice, PARTNER_NOTE } from '../data/stretching.js';
import { RAMPS, RAMP_TYPES, PHASES, autoRamp, adaptRampItem } from '../data/warmups.js';
import { clientLevel, METHODS, METHOD_BY_ID, LEVELS, LEVEL_LABEL, REP_STYLES, TECHNIQUES, heavyEligible, recommendMethods, applyMethod, prescribeGoal, addTechniques, setTech, techAdvice, spotterNote, repsForSet, levelOnly, SET_TYPES, setType } from '../data/methods.js';
import { GOAL_BY_ID } from '../data/assessments.js';
import { estimate, fitToTime, defaultLength } from '../data/timing.js';
import { esc, h, toast, confirmButton } from '../ui.js';
import { ymd, parseYmd, shortDate } from './calendar.js';
import { exerciseHistory, fmtSets } from '../data/performance.js';
import { planLoads, progressionAdvice, weekPhase } from '../data/loading.js';
import { POWER, sportProfile } from '../data/sport.js';
import { CARDIO_METHODS, CARDIO_BY_ID, cardioNotAdvised, cardioAboveLevel, machineWarning, cardioNotes, paceGuide, wantsRun, hrTarget, planCardio, impactNote, RUN_WALK, stageText, fmtPace } from '../data/cardio.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
export const CARDIO = ['Treadmill', 'Upright bike', 'Recumbent bike', 'Cross-trainer', 'Rowing machine', 'Stair climber', 'Air bike', 'SkiErg', 'Arm crank ergometer', 'Outdoor walk / jog', 'Outdoor run', 'Track', 'Hill reps', 'Outdoor cycling', 'Swimming'];
const KIND = { workout: 'Workout', catchup: 'Catch-up' };
const FEEL = ['Great', 'Good', 'OK', 'Tired', 'Unwell / in pain'];
const PROGRESS = ['On track', 'Ahead', 'Behind', 'Achieved', 'Needs revising'];

/** Machines / free weights / bodyweight grouping used for the "mix" and the picker filters. */
export const kindOf = e => e.pattern === 'Dynamic stretch' || e.pattern === 'Static stretch' ? 'Stretch'
  : ['Machine', 'Cable'].includes(e.equipment) ? 'Machine'
  : ['Barbell', 'Dumbbell', 'Kettlebell', 'Medicine ball'].includes(e.equipment) ? 'Free weights' : 'Bodyweight';

const blankWorkout = () => ({
  ramp: { type: '', checked: {}, notes: '' }, // type '' = pick automatically from the session
  dynamic: [],
  main: [],
  cooldown: { machine: '', mins: 5, level: 'Easy, bring HR down' },
  statics: [{ ex: '', hold: '15 s' }, { ex: '', hold: '15 s' }, { ex: '', hold: '15 s' }],
});

/** Fill empty stretch slots with stretches for the muscles in the main block. */
export function suggestStretches(w, list, avoid = new Map(), caution = new Map()) {
  const muscles = new Set(w.main.flatMap(m => EX[m.ex]?.primary || []));
  const pattern = list === 'dynamic' ? 'Dynamic stretch' : 'Static stretch';
  const taken = new Set(w[list].map(x => x.ex).filter(Boolean));
  const pool = EXERCISES.filter(e => e.pattern === pattern && !e.partner && !taken.has(e.id) && !avoid.has(e.id))   // partner stretches are your choice, never auto-filled
    .map(e => ({ e, score: e.primary.filter(p => [...muscles].some(m => m.toLowerCase().includes(p.toLowerCase().split(' ')[0]) || p.toLowerCase().includes(m.toLowerCase().split(' ')[0]))).length }))
    // Stretches with a caution for this client go last: used only if nothing else is left.
    .sort((a, b) => (caution.has(a.e.id) - caution.has(b.e.id)) || b.score - a.score);
  for (const slot of w[list]) if (!slot.ex && pool.length) slot.ex = pool.shift().e.id;
}

/** Build a workout from one day of a routine (optional menu items left out). */
export function workoutFromRoutine(routine, index, avoid = new Map(), client = null) {
  const day = routine.workouts[index];
  const w = blankWorkout();
  const fin = routine.finish || {};
  w.main = day.groups.flatMap(gr => gr.items.filter(i => !i.optional).map(i => ({
    type: 'ex', ex: i.ex, sets: i.sets, reps: i.reps, load: '', rest: i.rest || '', ...(i.style ? { style: i.style } : {}),
    notes: [gr.name, i.role === 'strength' ? 'Strength: work up to a top set' : i.role === 'main' ? 'Same weight each set; stop with 2–3 reps in reserve' : '', i.note].filter(Boolean).join(' · '),
  })));
  if (day.cardio) w.main.push({ type: 'cardio', machine: '', mins: day.cardio.mins, level: day.cardio.how, ...(day.cardio.method ? { method: day.cardio.method } : {}), ...(day.cardio.finisher ? { finisher: true } : {}), ...(day.cardio.kit ? { kit: day.cardio.kit } : {}) });
  else if (fin.cardio) w.main.push({ type: 'cardio', machine: '', mins: fin.cardio, method: 'steady', finisher: true, level: 'Steady, RPE 4–5' });
  if (routine.auto && client) { const have = new Set(w.main.map(m => m.ex)); w.main.push(...planCbm(client, { counts: day.cbm, skip: have, slot: index }).items); }
  if (routine.warmup?.mins) w.ramp.mins = routine.warmup.mins;
  w.cooldown.mins = fin.cooldown ?? 5;
  w.statics = Array.from({ length: fin.statics ?? 3 }, () => ({ ex: '', hold: '15 s' }));
  suggestStretches(w, 'statics', avoid, client ? screening(client).caution : new Map());
  return w;
}

/** What a list of exercises mostly trains: counts of push, pull and leg work. */
function focusOf(ids) {
  const f = { push: 0, pull: 0, legs: 0 };
  for (const id of ids) {
    const e = EX[id]; if (!e) continue;
    const c = e.categories || [];
    if (e.pattern === 'Push' || (e.pattern === 'Isolation' && c.some(x => ['Chest', 'Shoulders'].includes(x)) && !/raise.*rear|reverse|face/i.test(e.id)) || (e.pattern === 'Isolation' && /triceps|pushdown|dip/.test(e.id))) f.push++;
    else if (e.pattern === 'Pull' || (e.pattern === 'Isolation' && /curl|shrug/.test(e.id) && !/leg-curl/.test(e.id)) || /face-pull|reverse-fly/.test(e.id)) f.pull++;
    else if (['Squat', 'Hinge', 'Lunge'].includes(e.pattern) || c.some(x => ['Quads', 'Hamstrings', 'Calves'].includes(x))) f.legs++;
  }
  return f;
}
const cosine = (a, b) => { const k = Object.keys(a); const d = k.reduce((t, x) => t + a[x] * b[x], 0), n = Math.hypot(...k.map(x => a[x])) * Math.hypot(...k.map(x => b[x])); return n ? d / n : 0; };
const baseName = t => String(t || '').toLowerCase().replace(/\s*(\d+|[a-c])\s*$/i, '').trim();
const dayIds = w => w.groups.flatMap(g => g.items.filter(i => !i.optional).map(i => i.ex));

/**
 * Which day of the programme a session was: its programme link if it is this
 * version of the programme, else its title, else the exercises it contained.
 * Returns an index into the programme's workouts, or -1.
 */
export function matchProgrammeDay(p, s) {
  const W = p.routine.workouts;
  if (s.programme && s.programme.assigned === p.assigned && W[s.programme.index]) return s.programme.index;
  const title = String(s.title || '').toLowerCase().trim();
  if (title) {
    const exact = W.findIndex(w => w.name.toLowerCase() === title);
    if (exact >= 0) return exact;
    const byBase = W.findIndex(w => baseName(w.name) === baseName(title) && !w.cardioDay);
    if (byBase >= 0) return byBase;
  }
  const ids = (s.workout?.main || []).filter(m => m.ex && !m.block).map(m => m.ex);
  if (!ids.length) return W.findIndex(w => w.cardioDay && (s.workout?.main || []).some(m => m.type === 'cardio')) ;
  const f = focusOf(ids), set = new Set(ids);
  let best = -1, score = 0;
  W.forEach((w, i) => {
    if (w.cardioDay) return;
    const d = dayIds(w), sc = cosine(f, focusOf(d)) + d.filter(x => set.has(x)).length / Math.max(d.length, ids.length);
    if (sc > score + 1e-9) { score = sc; best = i; }
  });
  return score >= 0.7 ? best : -1;
}

/** The client's next workout in their programme (sessions with you; their own days are skipped). */
export function nextProgrammeIndex(client) {
  const p = client.programme; if (!p) return null;
  const W = p.routine.workouts, n = W.length;
  const today = ymd(new Date());
  // The most recent workout that happened (completed, or dated today or earlier), or one planned from this programme.
  const recent = (client.sessions || []).filter(x => x.kind === 'workout' && (x.status === 'Completed' || x.date <= today || x.programme?.assigned === p.assigned)
      && (p.auto || x.programme?.assigned === p.assigned || (x.created || x.date) >= p.assigned))   // a library routine starts where you chose
    .sort((a, b) => (b.date + (b.created || '')).localeCompare(a.date + (a.created || '')));
  let i = (p.startIndex || 0) % n;
  for (const s of recent.slice(0, 6)) {
    const k = matchProgrammeDay(p, s);
    if (k >= 0) { i = (k + 1) % n; break; }
  }
  for (let k = 0; k < n && W[i]?.solo; k++) i = (i + 1) % n;
  return i;
}

const sessionsOf = id => store.getClient(id)?.sessions || [];
const saveSessions = (id, list) => store.updateClient(id, { sessions: list });
const upsert = (cid, s) => {
  const list = sessionsOf(cid); const i = list.findIndex(x => x.id === s.id);
  if (i >= 0) list[i] = s; else list.push(s);
  saveSessions(cid, list);
};
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/** Plan a programme session already deloaded in a deload week or when recovery signals are present (the banner has Undo). */
function autoDeload(client, s) {
  planLoads(s.workout, client, s.date);
  // A powerlifting meet build-up has its own taper instead of block deloads.
  const meet = !!weekPhase(client, s.date).meet;
  const deload = (!meet && blockInfo(client, s.date).deload) || deloadSignals(client, s.date).length > 0;
  if (deload) applyDeload(s.workout);
  for (const m of s.workout.main) if (m.type === 'cardio') planCardio(m, client, s.date, deload);
}

/** Fill an empty workout with a programme day (the session's own day, else the next one). */
export function fillFromProgramme(client, s) {
  const p = client.programme; if (!p) return false;
  const linked = s.programme && s.programme.assigned === p.assigned && p.routine.workouts[s.programme.index];
  const idx = linked ? s.programme.index : nextProgrammeIndex(client);
  s.programme = { assigned: p.assigned, routineId: p.routine.id, index: idx };
  if (!s.title) s.title = p.routine.workouts[idx].name;
  s.workout = workoutFromRoutine(p.routine, idx, screening(client).avoid, client); autoDeload(client, s);
  return true;
}

function create(client, kind, extra = {}) {
  const s = { id: newId(), kind, date: ymd(new Date()), start: '', title: '', status: 'Planned', created: new Date().toISOString(), report: {}, ...extra };
  if (kind === 'workout') { s.duration = defaultLength(client, extra.eventId && store.listEvents().find(e => e.id === extra.eventId)); s.workout = blankWorkout(); if (!extra.programme) s.workout.method = recommendMethods(client).default; } else s.catchup = { goals: {} };
  upsert(client.id, s);
  return s;
}

export function renderSessions(ctx, client, params) {
  const [a, b] = params;
  if (a === 'new' && b === 'programme' && client.programme) {
    const fill = params.includes('fill'), rest = params.slice(2).filter(x => x !== 'fill');
    const p = client.programme, want = rest[0] != null ? +rest[0] : nextProgrammeIndex(client);
    // An out-of-range or broken link falls back to the next workout.
    const idx = Number.isInteger(want) && p.routine.workouts[want] ? want : nextProgrammeIndex(client);
    const day = p.routine.workouts[idx];
    // Starts empty: the editor offers "Fill from the programme" so the PT chooses.
    const s = create(client, 'workout', { title: day.name, programme: { assigned: p.assigned, routineId: p.routine.id, index: idx } });
    if (fill) { const dur = s.duration; fillFromProgramme(client, s); s.duration = dur; upsert(client.id, s); }
    location.replace(`#/clients/${client.id}/sessions/${s.id}`); return;
  }
  if (a === 'new' && KIND[b]) { const s = create(client, b); location.replace(`#/clients/${client.id}/sessions/${s.id}`); return; }
  if (a === 'event' && b) {
    const ev = store.listEvents().find(e => e.id === b);
    let s = sessionsOf(client.id).find(x => x.eventId === b);
    if (!s && ev) {
      const p = client.programme, prog = ev.type !== 'checkup' && p;
      const idx = prog ? nextProgrammeIndex(client) : null;
      s = create(client, ev.type === 'checkup' ? 'catchup' : 'workout', { eventId: ev.id, date: ev.date, start: ev.start, title: ev.focus || (prog ? p.routine.workouts[idx].name : ''),
        ...(prog ? { programme: { assigned: p.assigned, routineId: p.routine.id, index: idx } } : {}) });
    }
    // "…/fill" uses the planned programme day, but never overwrites exercises already planned.
    if (s && params[2] === 'fill' && s.kind === 'workout' && !s.workout.main.some(m => !m.block)) {
      const dur = s.duration; if (fillFromProgramme(client, s)) { s.duration = dur; upsert(client.id, s); }
    }
    if (s) { location.replace(`#/clients/${client.id}/sessions/${s.id}`); return; }
  }
  if (a) { const s = sessionsOf(client.id).find(x => x.id === a); if (s) return renderEditor(ctx, client, s); }
  renderList(ctx, client);
}

/* ================= List ================= */

function summary(s) {
  if (s.kind === 'workout') {
    const w = s.workout; const n = w.main.length;
    const mix = mixOf(w);
    return [s.title, n ? `${n} main item${n === 1 ? '' : 's'}` : 'No main exercises yet', mix].filter(Boolean).join(' · ');
  }
  const g = Object.values(s.catchup?.goals || {}).filter(x => x.progress).length;
  return [s.title, `${g} goal${g === 1 ? '' : 's'} reviewed`].filter(Boolean).join(' · ');
}
function mixOf(w) {
  const c = {};
  for (const m of w.main) { const k = m.type === 'cardio' ? 'Cardio' : EX[m.ex] ? kindOf(EX[m.ex]) : null; if (k) c[k] = (c[k] || 0) + 1; }
  const nm = { Machine: 'machine', 'Free weights': 'free-weight', Bodyweight: 'bodyweight', Cardio: 'cardio' };
  return Object.entries(c).map(([k, v]) => `${v} ${nm[k]}`).join(', ');
}

function renderList(ctx, client) {
  const list = sessionsOf(client.id).slice().sort((x, y) => (y.date + y.start).localeCompare(x.date + x.start));
  const linked = new Set(list.map(s => s.eventId).filter(Boolean));
  const today = ymd(new Date());
  const booked = store.listEvents().filter(e => e.clientId === client.id && e.status === 'Booked' && e.date >= today && !linked.has(e.id)).slice(0, 3);
  ctx.el.append(h(`<div class="stack narrow">
    ${client.programme ? (() => { const i = nextProgrammeIndex(client); const day = client.programme.routine.workouts[i];
      return `<div class="card prog-next"><div class="grow"><div class="muted small">${esc(client.programme.routine.name)} · next up</div><strong>${esc(day.name)}</strong></div>
        <div class="btn-row"><a class="btn primary" href="#/clients/${client.id}/sessions/new/programme">Plan ${esc(day.name)}</a><a class="btn" href="#/clients/${client.id}/sessions/new/programme/fill">Pre-filled ${esc(day.name)}</a></div></div>`; })() : ''}
    <div class="btn-row">
      <a class="btn ${client.programme ? '' : 'primary'}" href="#/clients/${client.id}/sessions/new/workout">+ ${client.programme ? 'Blank workout' : 'Plan a workout'}</a>
      <a class="btn" href="#/clients/${client.id}/sessions/new/catchup">+ Catch-up</a>
    </div>
    ${booked.length ? `<section><div class="section-title">Booked, not planned yet</div><ul class="agenda">${booked.map(e => `
      <li class="agenda-due"><span class="grow"><strong>${esc(shortDate(e.date))} · ${esc(e.start)}</strong><span class="sub">${e.type === 'checkup' ? 'Check-up' : 'Training'}${e.focus ? ' · ' + esc(e.focus) : ''}</span></span>
      <span class="btn-row booked-btns"><a class="btn sm" href="#/clients/${client.id}/sessions/event/${e.id}">${e.type === 'checkup' ? 'Start report' : 'Plan it'}</a>${e.type !== 'checkup' && client.programme ? `<a class="btn sm" href="#/clients/${client.id}/sessions/event/${e.id}/fill">Pre-filled</a>` : ''}</span></li>`).join('')}</ul></section>` : ''}
    <section><div class="section-title">Sessions (${list.length})</div>
    ${list.length ? `<ul class="list">${list.map(s => `<li><a href="#/clients/${client.id}/sessions/${s.id}">
      <div class="grow"><div class="title">${esc(shortDate(s.date))}${s.start ? ' · ' + esc(s.start) : ''}</div><div class="sub">${esc(summary(s))}</div></div>
      <span class="tag ${s.kind === 'workout' ? 'ev-training sess-tag' : 'ev-checkup sess-tag'}">${KIND[s.kind]}</span>
      <span class="tag ${s.status === 'Completed' ? 'ok' : ''}">${esc(s.status)}</span></a></li>`).join('')}</ul>`
      : '<p class="empty">No sessions yet. Plan a workout or start a catch-up.</p>'}</section>
  </div>`));
}

/* ================= Editor ================= */

const get = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
function set(o, path, v) { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((x, k) => x[k], o); t[last] = v; }

function renderEditor(ctx, client, s) {
  const sc = screening(client);
  ctx.setTitle(`${client.name}: ${KIND[s.kind]}`);
  const root = h('<div class="sess stack narrow"></div>');
  ctx.el.append(root);
  let timer = null;
  const openItems = new WeakSet();   // exercises expanded in this view
  const planItems = new WeakSet();   // … and their "Edit plan" section
  let planOpen = false;
  const persist = () => { s.updated = new Date().toISOString(); upsert(client.id, s); const st = root.querySelector('[data-saved]'); if (st) { st.textContent = 'Saved'; st.classList.add('on'); setTimeout(() => st.classList.remove('on'), 900); } };
  const later = () => { clearTimeout(timer); timer = setTimeout(persist, 350); };

  const inp = (path, attrs = '') => `<input data-k="${path}" value="${esc(get(s, path) ?? '')}" ${attrs}>`;
  const area = (path, ph = '') => `<textarea data-k="${path}" placeholder="${esc(ph)}">${esc(get(s, path) ?? '')}</textarea>`;
  const sel = (path, opts, blank = 'Select…') => `<select data-k="${path}"><option value="">${blank}</option>${opts.map(o => `<option ${o === get(s, path) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  // Above the client's level (a prompt, not a block): jumps and explosive moves say to teach landings first.
  const LV = ['Beginner', 'Intermediate', 'Advanced'], cLevel = clientLevel(store.getClient(client.id)).level;
  const aboveLevel = id => { const e = EX[id]; if (!e || LV.indexOf(e.level) <= LV.indexOf(cLevel[0].toUpperCase() + cLevel.slice(1))) return '';
    const jump = POWER.has(id) || ['burpee', 'squat-jump', 'jumping-jack', 'lateral-hop-stick'].includes(id);
    return `${e.name} is ${e.level.toLowerCase()}; ${client.name.split(' ')[0]} is ${cLevel}.${jump ? ' Teach landings first (drop landings, low pogo hops), or use a low-impact version.' : ' Check they have the basics, or use an easier version.'}`; };
  const flag = id => sc.avoid.has(id) ? `<span class="tag danger" title="${esc(sc.avoid.get(id).join(', '))}">Avoid</span>` : sc.caution.has(id) ? `<span class="tag warn" title="${esc(sc.caution.get(id).join(', '))}">Caution</span>`
    : aboveLevel(id) ? `<span class="tag warn" title="${esc(aboveLevel(id))}">Above level</span>` : '';
  const exBtn = (path, placeholder) => {
    const id = get(s, path); const e = EX[id];
    return `<button type="button" class="ex-pick ${e ? 'set' : ''}" data-pick="${path}">${e ? esc(e.name) : esc(placeholder)}</button>${e ? flag(id) : ''}${e ? `<a class="ex-open" href="#/exercises/${id}" aria-label="Open ${esc(e.name)}">ⓘ</a>` : ''}`;
  };

  function draw() {
    if (s.kind === 'workout' && !s.duration) s.duration = defaultLength(store.getClient(client.id), s.eventId && store.listEvents().find(e => e.id === s.eventId));
    const done = s.status === 'Completed';
    root.innerHTML = `
      ${sc.alerts.filter(a => a.level === 'refer').map(a => `<div class="banner danger small"><strong>Before training:</strong> ${esc(a.text)}</div>`).join('')}
      <section class="card stack">
        <div class="sess-head"><span class="tag ${s.kind === 'workout' ? 'ev-training' : 'ev-checkup'} sess-tag">${KIND[s.kind]}</span>
          <span class="tag ${done ? 'ok' : ''}">${esc(s.status)}</span><span class="saved small" data-saved></span></div>
        <div class="detail-grid ${s.kind === 'workout' ? 'four sess-when' : 'three'}">
          <label class="field"><span>Date</span>${inp('date', 'type="date"')}</label>
          <label class="field"><span>Start</span>${inp('start', 'type="time" step="300"')}</label>
          ${s.kind === 'workout' ? `<label class="field"><span>Length (min)</span>${inp('duration', 'type="number" min="15" max="180" step="5" inputmode="numeric"')}</label>` : ''}
          <label class="field"><span>${s.kind === 'workout' ? 'Focus' : 'Title'}</span>${inp('title', `placeholder="${s.kind === 'workout' ? 'e.g. Lower body' : 'e.g. 6-week review'}"`)}</label>
        </div>
        ${s.eventId ? '<p class="muted small" style="margin:0">Linked to a calendar booking.</p>' : ''}
      </section>
      ${s.kind === 'workout' && !done ? deloadBanner() : ''}
      ${s.kind === 'workout' ? workoutHtml() : catchupHtml()}
      <div class="sess-actions">
        ${done ? '<button type="button" class="btn" data-reopen>Reopen</button>' : '<button type="button" class="btn primary" data-complete>Mark session completed</button>'}
        <button type="button" class="btn danger" data-del>Delete</button>
      </div>`;
    root.querySelectorAll('[data-del]').forEach(btn => confirmButton(btn, 'Tap again to delete', () => {
      saveSessions(client.id, sessionsOf(client.id).filter(x => x.id !== s.id)); toast('Session deleted'); location.hash = `#/clients/${client.id}/sessions`;
    }));
  }

  function deloadBanner() {
    const c = store.getClient(client.id), w = s.workout;
    const b = blockInfo(c, s.date || undefined);
    const week = `<a class="link" href="#/clients/${client.id}/week/${s.date}">Week view</a>`;
    if (w.deload) return `<div class="banner small"><strong>Deload session.</strong> ${esc(DELOAD_RULES.slice(0, 3).join('; '))}. <button type="button" class="link" data-undeload>Undo</button></div>`;
    if (b.deload) return `<div class="banner small"><strong>Deload week</strong> (week ${b.week} of ${b.length}). ${esc(DELOAD_RULES.join('; '))}. <button type="button" class="btn sm" data-deload>Make this a deload session</button> ${week}</div>`;
    const sig = deloadSignals(c, s.date);
    if (sig.length) return `<div class="banner warn small">${w.phase ? `${esc(w.phase)} ` : ''}<strong>Recovery check:</strong> ${esc(sig.join('; '))}. Consider a deload. <button type="button" class="btn sm" data-deload>Make this a deload session</button> ${week}</div>`;
    return w.phase ? `<div class="banner small">${esc(w.phase)} ${week}</div>` : '';
  }

  /* ---- workout ---- */
  function workoutHtml() {
    const w = s.workout;
    // Keep one log row per planned set (never drop rows that hold data).
    for (const m of w.main) if (m.type !== 'cardio') {
      m.log = m.log || [];
      const want = Math.min(Math.max(parseInt(m.sets) || 0, m.log.length ? 0 : 1), 12);
      while (m.log.length < want) m.log.push({ kg: '', reps: '' });
      while (m.log.length > want && m.log.length > 1 && !m.log.at(-1).kg && !m.log.at(-1).reps) m.log.pop();
    }
    // How each cool-down stretch is done: a plain hold, or PNF / MET / RI (see data/stretching.js).
    const sAdv = stretchAdvice([...conditionIds(store.getClient(client.id))]);
    const stretchHow = i => {
      const st = w.statics[i]; if (!st.ex) return '';
      const id = STRETCH_METHODS[st.how] ? st.how : 'maintenance', M = STRETCH_METHODS[id];
      const opts = STRETCH_ORDER.map(k => { const no = sAdv.block.get(k); return `<option value="${k}" ${k === id ? 'selected' : ''} ${no && k !== id ? 'disabled' : ''}>${esc(STRETCH_METHODS[k].name)}${STRETCH_METHODS[k].partner ? ' (partner)' : ''}${no ? ' · not advised' : sAdv.warn.has(k) ? ' · ⚠' : ''}</option>`; }).join('');
      const warn = sAdv.block.get(id) || sAdv.warn.get(id);
      return `<div class="slot-how"><select class="slot-how-sel" data-stretch-how="${i}" aria-label="How to do this stretch">${opts}</select>
        ${id !== 'maintenance' ? `<p class="small muted" style="margin:0">${esc(M.cue)}</p>` : ''}
        ${M.partner ? `<p class="small muted" style="margin:0">${esc(PARTNER_NOTE)}</p>` : ''}
        ${warn ? `<div class="mi-why small">⚠ ${esc(warn)}.</div>` : sAdv.block.size && i === w.statics.findIndex(x => x.ex) ? `<p class="small muted" style="margin:0">Other methods locked: ${esc([...new Set(sAdv.block.values())].join('; '))}.</p>` : ''}</div>`;
    };
    const stretchRow = (list, i, kind) => `<li class="slot ${kind === 'stat' && w[list][i].ex ? 'has-how' : ''}">
      <div class="slot-line"><span class="slot-n">${i + 1}</span>
      <div class="slot-main">${exBtn(`workout.${list}.${i}.ex`, kind === 'dyn' ? 'Choose a dynamic stretch' : 'Choose a static stretch')}</div>
      <input class="slot-dose" data-k="workout.${list}.${i}.${kind === 'dyn' ? 'reps' : 'hold'}" value="${esc(w[list][i][kind === 'dyn' ? 'reps' : 'hold'])}" aria-label="${kind === 'dyn' ? 'Reps' : 'Hold'}">
      <button type="button" class="icon-btn sm" data-rm="${list}.${i}" aria-label="Remove">✕</button></div>
      ${kind === 'stat' ? stretchHow(i) : ''}</li>`;
    const cardio = (key, n, label) => `<section class="card stack">
      <h3><span class="step-n">${n}</span>${label}</h3>
      <div class="detail-grid three">
        <label class="field"><span>Machine</span>${sel(`workout.${key}.machine`, CARDIO)}</label>
        <label class="field"><span>Minutes</span>${inp(`workout.${key}.mins`, 'type="number" min="1" inputmode="numeric"')}</label>
        <label class="field"><span>Level / intensity</span>${inp(`workout.${key}.level`)}</label>
      </div></section>`;
    const nOf = m => w.main.filter(x => !!x.block === !!m.block).indexOf(m) + 1;
    const mainItem = (m, i) => m.type === 'cardio' ? `<li class="main-item card">
        <div class="mi-head"><span class="slot-n">${nOf(m)}</span><strong class="grow">Cardio</strong>${moveBtns(i)}</div>
        <div class="detail-grid three cardio-head">
          <label class="field"><span>Machine</span>${sel(`workout.main.${i}.machine`, CARDIO)}</label>
          <label class="field"><span>Minutes</span>${inp(`workout.main.${i}.mins`, 'type="number" min="1" inputmode="numeric"')}</label>
          <label class="field"><span>Intensity / intervals</span>${inp(`workout.main.${i}.level`, 'placeholder="e.g. 30 s hard / 60 s easy × 6"')}</label>
        </div>${cardioPlan(m, i)}${cardioLog(m, i)}${actual(i, 'notes, e.g. route, how it felt')}</li>`
      : exCard(m, i);
    // Cardio structure: the method (steady, fartlek, intervals...), its steps and the intensity target.
    const cardioPlan = (m, i) => {
      const c = store.getClient(client.id), cm = CARDIO_BY_ID[m.method], hr = cm ? hrTarget(c, cm) : null;
      // Health reasons rule a structure out; being above their cardio experience is only a warning (your call).
      const opts = CARDIO_METHODS.map(x => { const why = cardioNotAdvised(x, c), warn = why ? '' : cardioAboveLevel(x, c); return `<option value="${x.id}" ${x.id === m.method ? 'selected' : ''} ${why && x.id !== m.method ? 'disabled' : ''}>${esc(x.name)}${why ? ` (${esc(why)})` : warn ? ` (⚠ ${esc(warn.replace(/^Above their cardio experience/, 'above their experience'))})` : ''}</option>`; }).join('');
      const above = cm && !cardioNotAdvised(cm, c) ? cardioAboveLevel(cm, c) : '', mw = machineWarning(m.machine, c, m.method);
      const stage = m.method === 'run-walk' ? `<label class="field"><span>Run–walk stage</span><select data-k="workout.main.${i}.stage">${RUN_WALK.map((st, j) => `<option value="${j + 1}" ${+m.stage === j + 1 ? 'selected' : ''}>${j + 1}: ${esc(stageText(j + 1))}</option>`).join('')}</select></label>
        ${m.stageWhy ? `<p class="muted small">${esc(m.stageWhy)}</p>` : ''}` : '';
      return `<label class="field"><span>Structure</span><select data-k="workout.main.${i}.method"><option value="">Your own (type it above)</option>${opts}</select></label>${stage}
        ${m.kit || impactNote(c) ? `<p class="muted small">${esc(m.kit || impactNote(c))}</p>` : ''}
        ${above ? `<div class="mi-why small">⚠ ${esc(above)}: build up with easier structures first unless you know they're ready.</div>` : ''}
        ${mw ? `<div class="mi-why small">⚠ ${esc(mw)}</div>` : ''}
        ${cardioNotes(c, m.machine).map(n => `<p class="muted small">${esc(n)}</p>`).join('')}
        ${cm && m.method !== 'run-walk' && (/treadmill|jog|run/i.test(m.machine || '') || (!m.machine && wantsRun(c, sportProfile(c)))) && paceGuide(c, m.method) ? `<p class="muted small">${esc(paceGuide(c, m.method))}</p>` : ''}
        ${cm && m.steps?.length ? `<ol class="cardio-steps">${m.steps.map(st => `<li><strong>${esc(st.label)}:</strong> ${esc(st.text)}</li>`).join('')}</ol>
        <p class="muted small">Intensity: RPE ${esc(cm.rpe)} · talk test: ${esc(cm.talk.toLowerCase())}${hr?.text ? ` · about ${esc(hr.text)}` : ''}${hr?.note ? ` · ${esc(hr.note)}` : ''}</p>
        <p class="muted small">${esc(cm.cue)}</p>` : ''}`;
    };
    // What was actually done: time, distance, average heart rate, RPE, any niggle; pace worked out.
    const cardioLog = (m, i) => {
      m.res ||= {};
      const t = parseFloat(m.res.mins), km = parseFloat(String(m.res.km || '').replace(',', '.'));
      const pace = t > 0 && km > 0 ? fmtPace(t / km) : '';
      return `<div class="cardio-log"><div class="cl-head small"><strong>What they did</strong>${pace ? `<span class="muted">pace ${esc(pace)}</span>` : ''}</div>
        <div class="detail-grid four">
          <label class="field"><span>Time (min)</span>${inp(`workout.main.${i}.res.mins`, 'type="number" min="0" step="1" inputmode="numeric"')}</label>
          <label class="field"><span>Distance (km)</span>${inp(`workout.main.${i}.res.km`, 'type="number" min="0" step="0.01" inputmode="decimal"')}</label>
          <label class="field"><span>Avg HR</span>${inp(`workout.main.${i}.res.hr`, 'type="number" min="30" max="230" inputmode="numeric"')}</label>
          <label class="field"><span>RPE</span><select data-k="workout.main.${i}.res.rpe"><option value="">–</option>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option ${+m.res.rpe === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        </div>
        <label class="check small"><input type="checkbox" data-k="workout.main.${i}.res.pain" ${m.res.pain ? 'checked' : ''}><span>Niggle or pain during or after</span></label></div>`;
    };
    const exCard = (m, i) => {
      const open = openItems.has(m) || !m.ex;
      const last = m.ex ? hist(m)[0] : null;
      const logged = (m.log || []).filter(r => r.reps).length;
      const st = REP_STYLES[m.style];
      const tech = TECHNIQUES[m.tech];
      const e = EX[m.ex];
      const lad = m.ex && ladderFor(m);
      return `<li class="main-item card ex-card ${open ? 'is-open' : ''} ${m.done ? 'is-done' : ''}">
        ${e ? `<button type="button" class="mi-summary" data-toggle-item="${i}" aria-expanded="${open}">
          <span class="slot-n ${m.group ? 'grp' : ''}">${esc(m.group || nOf(m))}</span>
          <span class="ms-text"><span class="ms-name">${esc(e.name)}${m.auto ? ' <span class="tag">Added</span>' : ''} ${flag(m.ex)}</span>
            <span class="ms-dose"><span class="tnum">${esc(m.sets || '–')} × ${esc(m.reps || '–')}</span>${m.rest ? ` · ${esc(m.rest)}` : ''}${st ? ` · ${esc(st.name)}` : ''}${tech ? ` <span class="tag tech">${esc(tech.name)}</span>` : ''}${lad?.ready && lad.next ? ' <span class="tag ok">Ready to progress</span>' : ''}${lad?.struggling ? ' <span class="tag warn">Step down?</span>' : ''}</span>
            ${m.done ? '<span class="ms-last"><span class="tag ok">Done</span></span>' : logged ? `<span class="ms-last">${logged} of ${m.log.length} sets logged</span>` : last ? `<span class="ms-last">Last: <span class="tnum">${esc(last.summary)}</span></span>` : ''}</span>
          <svg class="ms-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>` : `<div class="mi-head"><span class="slot-n">${nOf(m)}</span><div class="grow slot-main">${exBtn(`workout.main.${i}.ex`, 'Choose an exercise')}</div>${moveBtns(i)}</div>`}
        ${open && m.ex ? `<div class="mi-body">
          <div class="mi-tools"><span class="mi-tool-l"><button type="button" class="ex-pick set" data-pick="workout.main.${i}.ex">Swap exercise</button><a class="ex-open" href="#/exercises/${m.ex}" aria-label="How to do ${esc(e.name)}">ⓘ</a></span>${moveBtns(i)}</div>
          ${aboveLevel(m.ex) && !sc.avoid.has(m.ex) ? `<div class="mi-why small">⚠ ${esc(aboveLevel(m.ex))}</div>` : ''}
          ${m.scheme ? `<div class="mi-scheme small">${esc(m.scheme)}</div>` : ''}
          ${m.block && m.why ? `<div class="mi-why small muted">Why: ${esc(m.why)}</div>` : ''}
          ${tech ? `<div class="mi-tech small"><strong>${esc(tech.name)}</strong> ${esc(tech.cue)}${spotterNote(m) ? `<span class="mi-spot">⚠ ${esc(spotterNote(m))}</span>` : ''}</div>` : ''}
          ${tech && techOk().get(m.tech) ? `<div class="mi-why small">⚠ ${levelOnly(techOk().get(m.tech)) ? `Above their experience (${esc(techOk().get(m.tech).toLowerCase())}): your call, so watch their form and keep it to one or two sets.` : `Not advised: ${esc(techOk().get(m.tech))}.`}</div>` : ''}
          ${setLog(m, i, last)}
          <details class="mi-plan" data-plan-i="${i}" ${planItems.has(m) ? 'open' : ''}><summary class="small">Edit plan: sets, reps, load, rest, rep style, technique</summary>
            <div class="detail-grid four">
              <label class="field"><span>Sets</span>${inp(`workout.main.${i}.sets`, 'inputmode="numeric" placeholder="3"')}</label>
              <label class="field"><span>Reps / time</span>${inp(`workout.main.${i}.reps`, 'placeholder="10"')}</label>
              <label class="field"><span>Load</span>${inp(`workout.main.${i}.load`, 'placeholder="e.g. 20 kg, RPE 7"')}</label>
              <label class="field"><span>Rest</span>${inp(`workout.main.${i}.rest`, 'placeholder="60 s"')}</label>
            </div>
            <label class="field mi-style"><span>Rep style</span><select data-k="workout.main.${i}.style"><option value="">Not set</option>${Object.entries(REP_STYLES).map(([k, v]) => `<option value="${k}" ${m.style === k ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
              ${st ? `<small class="muted">${esc(st.cue)}</small>` : ''}</label>
            <label class="field mi-style"><span>Technique</span><select data-tech="${i}"><option value="">None (straight sets)</option>${Object.entries(TECHNIQUES).map(([k, v]) => { const no = techOk().get(k), warnOnly = levelOnly(no); return `<option value="${k}" ${m.tech === k ? 'selected' : ''} ${no && !warnOnly && m.tech !== k ? 'disabled' : ''}>${esc(v.name)}${warnOnly ? ` · ⚠ ${esc(no.toLowerCase())}` : no ? ` · not advised: ${esc(no)}` : ''}</option>`; }).join('')}</select>
              <small class="muted">${tech ? (m.techBy === 'you' ? 'Chosen by you.' : 'Suggested for the goals.') : 'Drop sets, rest-pause, cluster sets, forced reps, negatives or pyramids on this exercise.'}</small></label>
            ${inp(`workout.main.${i}.notes`, 'class="mi-notes" placeholder="Coaching notes (cues, regression)…"')}
          </details>
          ${lad ? `<div class="perf-box ladder ${lad.struggling ? 'struggle' : ''}"><div class="perf-hint small">${esc(lad.text)}</div>${lad.ready && lad.next ? `<button type="button" class="btn sm primary" data-progress="${i}">Move up to ${esc(lad.next.name)}</button>` : ''}${lad.struggling && lad.down ? `<button type="button" class="btn sm" data-regress="${i}">Step down to ${esc(lad.down.name)}</button>` : ''}</div>` : ''}
          ${hist(m).length ? historyBox(m, i, !!lad) : ''}
        </div>` : m.notes ? `<p class="muted small mi-note-line">${esc(m.notes)}</p>` : ''}
      </li>`;
    };
    let techCache;
    const techOk = () => techCache || (techCache = techAdvice(store.getClient(client.id), sc.avoid));
    const histCache = new Map();
    const hist = m => { if (!histCache.has(m.ex)) histCache.set(m.ex, exerciseHistory(store.getClient(client.id), m.ex, { exclude: s.id, before: s.date })); return histCache.get(m.ex); };
    const ladCache = new Map();
    const ladderFor = m => { const k = m.ex + '|' + m.reps; if (!ladCache.has(k)) ladCache.set(k, ladderHint(store.getClient(client.id), m.ex, m.reps, { exclude: s.id, before: s.date })); return ladCache.get(k); };
    const historyBox = (m, i, laddered = false) => {
      const past = hist(m);
      if (!past.length) return '';
      return `<div class="perf-box">
        ${laddered ? '' : `<div class="perf-hint small">${esc(progressionAdvice(store.getClient(client.id), past[0], m.ex, m.reps, { deload: !!w.deload }))}</div>`}
        <div class="perf-head">${past[0].sets.some(x => x.kg != null) ? `<button type="button" class="btn sm" data-use-last="${i}">Use last weights</button>` : '<span></span>'}
          <a class="small" href="#/clients/${client.id}/progress/${m.ex}">Full history (${past.length})</a></div>
      </div>`;
    };
    // Notes for sets you changed yourself: what to do, and a warning when it's above their experience.
    const setNotes = m => {
      const ids = [...new Set((m.log || []).map((r, j) => r.type && r.type !== 'straight' && r.type !== m.tech ? setType(m, j) : '').filter(Boolean))];
      return ids.map(id => { const v = SET_TYPES[id], no = v.tech ? techOk().get(v.tech) : '', sets = m.log.map((r, j) => setType(m, j) === id ? j + 1 : 0).filter(Boolean);
        return `<div class="mi-why small">${no ? '⚠ ' : ''}<strong>Set ${sets.join(', ')}: ${esc(v.name)}.</strong> ${esc(v.cue || '')}${no ? ` ${levelOnly(no) ? 'Above their experience: your call, so watch their form.' : `Not advised: ${esc(no)}.`}` : ''}</div>`; }).join('');
    };
    const setLog = (m, i, last) => {
      const plannedKg = (String(m.load || '').match(/[\d.]+(?=\s*kg)/i) || [''])[0];
      const tech = TECHNIQUES[m.tech];
      // Warm-up sets aren't in last time's working sets, so line rows up by working-set number.
      const wk = j => setType(m, j) === 'warmup' ? -1 : m.log.slice(0, j).filter((r, k) => setType(m, k) !== 'warmup').length;
      const ls = j => last && wk(j) >= 0 ? last.sets[wk(j)] || last.sets.at(-1) : null;
      const lastTxt = j => { const x = wk(j) >= 0 ? last?.sets[wk(j)] : null; return x ? `${x.kg == null ? 'BW' : +x.kg.toFixed(2)}×${x.reps}` : '–'; };
      return `<div class="set-log ${last ? 'has-last' : ''}">
        ${last ? `<div class="mi-last small"><span class="gp-k">Last time</span> ${esc(shortDate(last.date))}: <strong class="tnum">${esc(last.summary)}</strong></div>` : ''}
        <div class="set-log-head small"><span>Set</span>${last ? '<span>Last</span>' : ''}<span>kg</span><span>Reps</span><span></span></div>
        ${m.log.map((r, j) => `<div class="set-row"><span class="set-n">${j + 1}${SET_TYPES[setType(m, j)].mark ? `<small class="set-tech ${setType(m, j) === 'warmup' ? 'warm' : ''}">${esc(SET_TYPES[setType(m, j)].mark)}</small>` : ''}<select class="set-type" data-set-type="${i}.${j}" aria-label="Set ${j + 1} type">${Object.entries(SET_TYPES).map(([k, v]) => { const no = v.tech ? techOk().get(v.tech) : '', warn = levelOnly(no); return `<option value="${k}" ${setType(m, j) === k ? 'selected' : ''} ${no && !warn && setType(m, j) !== k ? 'disabled' : ''}>Set ${j + 1}: ${esc(v.name)}${warn ? ' · ⚠ ' + esc(no.toLowerCase()) : no ? ' · not advised: ' + esc(no) : ''}</option>`; }).join('')}</select></span>
          ${last ? `<span class="set-last tnum">${esc(lastTxt(j))}</span>` : ''}
          <input data-k="workout.main.${i}.log.${j}.kg" value="${esc(r.kg)}" inputmode="decimal" placeholder="${esc(plannedKg || (ls(j)?.kg != null ? String(+ls(j).kg.toFixed(2)) : 'BW'))}" aria-label="Set ${j + 1} weight in kg">
          <input data-k="workout.main.${i}.log.${j}.reps" value="${esc(r.reps)}" inputmode="numeric" placeholder="${esc(repsForSet(m.reps, j))}" aria-label="Set ${j + 1} reps">
          <button type="button" class="icon-btn sm" data-rm-set="${i}.${j}" aria-label="Remove set ${j + 1}">✕</button></div>`).join('')}
        ${setNotes(m)}
        <div class="set-log-foot"><button type="button" class="btn sm" data-add-set="${i}">+ Set</button>
          <label class="check"><input type="checkbox" data-k="workout.main.${i}.done" ${m.done ? 'checked' : ''}><span>Done</span></label></div>
        ${m.actual && !(m.log || []).some(r => r.reps) ? `<p class="muted small" style="margin:0">Earlier note: ${esc(m.actual)}</p>` : ''}
      </div>`;
    };
    const actual = (i, ph) => `<div class="mi-actual"><label class="check"><input type="checkbox" data-k="workout.main.${i}.done" ${w.main[i].done ? 'checked' : ''}><span>Done</span></label>${inp(`workout.main.${i}.actual`, `placeholder="What was actually done: ${ph}"`)}</div>`;
    const moveBtns = i => { const g = w.main.filter(x => !!x.block === !!w.main[i].block), k = g.indexOf(w.main[i]); return `<span class="mi-btns"><button type="button" class="icon-btn sm" data-up="${i}" aria-label="Move up" ${k > 0 ? '' : 'disabled'}>↑</button><button type="button" class="icon-btn sm" data-down="${i}" aria-label="Move down" ${k < g.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="icon-btn sm" data-rm="main.${i}" aria-label="Remove">✕</button></span>`; };
    // Ramp-up weights from the first lift's working weight: about 50%, 70% and 85%.
    const rampKg = m => { const kg = parseFloat((String(m.load || '').match(/([\d.]+)\s*kg/i) || [])[1]); if (!kg || kg < 20) return ''; const r = p => Math.round(kg * p / 2.5) * 2.5; return `, working ${kg} kg: ${r(0.5)} / ${r(0.7)} / ${r(0.85)} kg`; };
    const rampHtml = () => {
      if (!w.ramp) w.ramp = { type: '', checked: {}, notes: '' };
      const P = riskProfile(store.getClient(client.id));
      const auto = autoRamp(s.title, w.main.map(m => EX[m.ex]), P);
      const type = RAMPS[w.ramp.type] ? w.ramp.type : auto, R = RAMPS[type];
      const jumpRisk = ['squat-jump', 'burpee', 'jumping-jack'].map(id => sc.avoid.get(id) || sc.caution.get(id)).find(Boolean);
      const rules = { avoid: sc.avoid, caution: sc.caution, noJump: !!jumpRisk || P.gentle.length > 0 || P.fallsRisk, noPlyo: clientLevel(store.getClient(client.id)).level === 'beginner', noFloor: P.floorHard || P.nonAmbulant };
      const first = w.main.find(m => m.ex && EX[m.ex]);
      const count = PHASES.reduce((n, [ph]) => n + R[ph].length, 0);
      const ticked = PHASES.reduce((n, [ph]) => n + R[ph].filter((_, j) => w.ramp.checked[`${type}_${ph}_${j}`]).length, 0);
      return `<section class="card stack ramp">
        <h3><span class="step-n">1</span>RAMP warm-up <span class="muted small">${ticked}/${count} done</span></h3>
        <label class="field"><span>Warm-up for</span><select data-ramp-type>
          <option value="">Auto: ${esc(RAMPS[auto].label)}</option>
          ${RAMP_TYPES.map(t => `<option value="${t}" ${w.ramp.type === t ? 'selected' : ''}>${esc(RAMPS[t].label)} (${esc(RAMPS[t].focus)})</option>`).join('')}
        </select></label>
        ${PHASES.map(([ph, label, aim]) => `<div class="ramp-phase">
          <div class="ramp-head"><span class="ramp-letter">${label[0]}</span><div><strong>${label}</strong><div class="muted small">${aim}</div></div></div>
          <ul class="ramp-items">${R[ph].map((it, j) => {
            const key = `${type}_${ph}_${j}`, a = adaptRampItem(it, rules);
            return `<li><label class="check ${w.ramp.checked[key] ? 'is-done' : ''}"><input type="checkbox" data-k="workout.ramp.checked.${key}" ${w.ramp.checked[key] ? 'checked' : ''}><span>${esc(a.text)}${it.rampUp && first ? ` <em class="muted">(today: ${esc(EX[first.ex].name)}${rampKg(first)})</em>` : ''}</span></label>
              ${a.swapped ? `<span class="tag" title="Instead of: ${esc(it.text)}">Adapted</span>` : ''}
              ${a.flag ? `<span class="tag warn">${esc(a.flag)}</span>` : ''}
              ${!a.swapped && it.ex && EX[it.ex] ? `<a class="ex-open" href="#/exercises/${it.ex}" aria-label="How to do it">ⓘ</a>` : ''}</li>`;
          }).join('')}</ul></div>`).join('')}
        ${inp('workout.ramp.notes', 'placeholder="Changes for today (e.g. bike instead of rower, skip the jumps)…"')}
      </section>`;
    };
    const methodHtml = () => {
      const rec = recommendMethods(store.getClient(client.id));
      const recIds = new Set(rec.recommended.map(x => x.method.id));
      const cur = METHOD_BY_ID[w.method];
      const opt = m => { const no = rec.notAdvised.get(m.id); return `<option value="${m.id}" ${w.method === m.id ? 'selected' : ''} ${no && !levelOnly(no) && w.method !== m.id ? 'disabled' : ''}>${esc(m.name)}${m.id === rec.default ? ' (recommended)' : recIds.has(m.id) ? ' (suits)' : ''}${levelOnly(no) ? ` · ⚠ ${esc(no.toLowerCase())}` : no ? ` · not advised: ${esc(no)}` : ''}</option>`; };
      const plan = rec.plan, g = GOAL_BY_ID[plan.primary];
      const dose = d => `<span class="tnum">${esc(d.sets)} × ${esc(d.reps)}</span> <span class="muted">· rest ${esc(d.rest)}</span>`;
      const styleTag = id => REP_STYLES[id] ? `<span class="tag" title="${esc(REP_STYLES[id].cue)}">${esc(REP_STYLES[id].name)}</span>` : '';
      const chips = plan.methods.filter(id => METHOD_BY_ID[id] && !rec.notAdvised.has(id));
      const goalBox = !planOpen ? `<button type="button" class="goal-plan gp-closed" data-toggle-plan aria-expanded="false">
          <span><span class="gp-k">Goal plan</span> <strong>${esc(g?.label || 'General health')}</strong>${plan.side.length ? ` <span class="muted">+ ${plan.side.length} side goal${plan.side.length === 1 ? '' : 's'}</span>` : ''}</span>
          <span class="muted tnum small">${esc(plan.main.sets)} × ${esc(plan.main.reps)} · ${esc(plan.main.rest)}</span>
          <svg class="ms-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
      : `<div class="goal-plan">
        <div class="gp-head"><div><span class="gp-k">Built for</span> <strong>${esc(g?.label || 'General health')}</strong>${plan.side.length ? ` <span class="muted">+ ${esc(plan.side.map(x => GOAL_BY_ID[x]?.label.toLowerCase()).join(', '))}</span>` : ''}</div>
          <button type="button" class="link quiet" data-toggle-plan>Hide</button></div>
        <div class="gp-rows">
          ${plan.top ? `<div class="gp-row"><span class="gp-k">First main lift</span><span>${dose(plan.top)}</span>${styleTag(plan.top.style)}</div>` : ''}
          <div class="gp-row"><span class="gp-k">Main lifts</span><span>${dose(plan.main)}</span>${styleTag(plan.style)}</div>
          <div class="gp-row"><span class="gp-k">Accessories</span><span>${dose(plan.acc)}</span>${styleTag(plan.accStyle)}</div>
          ${(() => { const okT = Object.keys(TECHNIQUES).filter(k => !techOk().get(k)); return `<div class="gp-row"><span class="gp-k">Techniques</span><span>${okT.length ? okT.map(k => esc(TECHNIQUES[k].name)).join(', ') : '<span class="muted">None yet: straight sets until the client is more experienced</span>'}</span></div>`; })()}
        </div>
        <p class="small muted gp-why">${esc(plan.why)}</p>
        ${plan.notes.length || plan.finisher ? `<ul class="gp-notes small">${[...plan.notes, plan.finisher].filter(Boolean).map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        ${chips.length ? `<div class="gp-methods"><span class="gp-k">Methods for these goals</span><div class="chips">${chips.map(id => `<button type="button" class="chip ${w.method === id ? 'active' : ''}" data-method-chip="${id}">${esc(METHOD_BY_ID[id].name)}</button>`).join('')}</div></div>` : ''}
        ${w.main.some(m => m.ex) ? `<button type="button" class="link" data-apply-goal>Apply goal doses to this workout</button>` : ''}
      </div>`;
      const want = +s.duration || 60, est = estimate(w, want), fit = w.main.some(m => m.ex) ? fitToTime(w, store.getClient(client.id), want) : null;
      const over = est.total - want;
      const pct = x => Math.max(0, Math.min(100, x / Math.max(want, est.total) * 100)).toFixed(1);
      const timeBox = `<div class="time-plan ${over > 2 ? 'over' : over < -10 ? 'under' : 'ok'}">
        <div class="tp-head"><span class="gp-k">Session time</span><span class="tnum"><strong>~${est.total} min</strong> <span class="muted">of ${want} min</span></span></div>
        <div class="tp-bar" aria-hidden="true"><span class="w" style="width:${pct(est.warm)}%"></span><span class="m" style="width:${pct(est.main)}%"></span><span class="c" style="width:${pct(est.cool)}%"></span><i style="left:${pct(want)}%"></i></div>
        <div class="tp-legend small muted"><span><b class="w"></b>Warm-up ${Math.round(est.warm)}</span><span><b class="m"></b>Main ${Math.round(est.main)}</span><span><b class="c"></b>Cool-down ${Math.round(est.cool)}</span></div>
        ${!w.main.some(m => m.ex) ? `<p class="small muted" style="margin:0">Add exercises and the plan will be checked against ${want} minutes.</p>`
          : over > 2 ? `<p class="small" style="margin:0">About ${over} min over.${fit && !fit.unchanged ? ` Fit to ${want} min with <strong>${esc(fit.steps.join(', ').toLowerCase() || 'goal doses')}</strong> (~${fit.after} min)${fit.fits ? '' : `; to fit fully, also remove ${fit.drop} exercise${fit.drop === 1 ? '' : 's'} (accessories first)`}.` : ` Remove ${fit?.drop || 1} exercise${(fit?.drop || 1) === 1 ? '' : 's'} (accessories first) or shorten the cool-down.`}</p>
             ${fit && !fit.unchanged ? `<button type="button" class="btn sm primary" data-fit-time>Fit to ${want} min</button>` : ''}`
          : over < -10 ? `<p class="small" style="margin:0">About ${-over} min spare: add an exercise${s.programme ? '' : ' or a conditioning finisher'}.</p>`
          : `<p class="small muted" style="margin:0">Fits the session.</p>`}
      </div>`;
      return `${timeBox}${goalBox}<div class="method-bar">
        <label class="field"><span>Training method <a class="link quiet" href="#/clients/${client.id}/training">${esc(LEVEL_LABEL[rec.level])} client</a></span><select data-method>
          <option value="">${s.programme ? 'As planned in the routine' : 'Custom (set your own)'}</option>
          ${LEVELS.map(l => `<optgroup label="${LEVEL_LABEL[l]}">${METHODS.filter(m => m.level === l).map(opt).join('')}</optgroup>`).join('')}
        </select></label>
        ${cur ? `<p class="muted small method-what">${esc(cur.what)}${w.main.some(m => m.ex) ? ` <button type="button" class="link" data-apply-method>Re-apply</button>` : ''}</p>` : ''}
        ${cur && rec.notAdvised.has(cur.id) ? (levelOnly(rec.notAdvised.get(cur.id)) ? `<div class="banner warn small"><strong>Above their experience:</strong> ${esc(cur.name)} is ${cur.level === "advanced" ? "an" : "a"} ${esc(cur.level)} method. It's your call: start lighter than usual and watch their form.</div>` : `<div class="banner warn small"><strong>Not advised:</strong> ${esc(rec.notAdvised.get(cur.id))}.</div>`) : ''}
      </div>`;
    };
    const cbmHtml = () => {
      const plan = planCbm(store.getClient(client.id), { date: s.date, exclude: s.id });
      const items = w.main.map((m, i) => m.block ? mainItem(m, i) : '').join('');
      return `<section class="card stack cbm-sec">
        <h3><span class="step-n">3</span>Core, balance &amp; mobility</h3>
        <p class="muted small" style="margin:0">${esc(plan.notes[0])}${plan.summary ? ` Suggested: <strong>${esc(plan.summary)}</strong>.` : ''}</p>
        ${plan.notes.length > 1 ? `<ul class="gp-notes small">${plan.notes.slice(1).map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
        ${items ? `<ol class="main-list">${items}</ol>` : ''}
        <div class="btn-row">${['core', 'balance', 'mobility'].map(b => `<button type="button" class="btn sm" data-add-cbm="${b}">+ ${BLOCK_LABEL[b]}</button>`).join('')}
          <button type="button" class="btn sm ${items ? '' : 'primary'}" data-suggest-cbm>${items ? 'Re-suggest' : 'Suggest for this client'}</button></div>
      </section>`;
    };
    const prev = sessionsOf(client.id).filter(x => x.kind === 'workout' && x.id !== s.id && x.workout.main.length).sort((x, y) => y.date.localeCompare(x.date));
    const empty = !w.main.some(m => !m.block) && !(w.dynamic || []).some(d => d.ex) && !w.statics.some(d => d.ex);
    const mix = mixOf(w);
    const avoided = [...w.main, ...w.statics].filter(m => m.ex && sc.avoid.has(m.ex)).map(m => EX[m.ex].name);

    const pc = store.getClient(client.id), pp = pc.programme;
    const fillDay = pp ? pp.routine.workouts[s.programme && s.programme.assigned === pp.assigned && pp.routine.workouts[s.programme.index] ? s.programme.index : nextProgrammeIndex(pc)] : null;
    return `
      ${empty && prev.length ? `<div class="card copy-prev"><label class="field"><span>Start from a previous workout</span><select data-copy><option value="">Choose…</option>${prev.slice(0, 10).map(p => `<option value="${p.id}">${esc(shortDate(p.date))}${p.title ? ' · ' + esc(p.title) : ''} (${p.workout.main.length} items)</option>`).join('')}</select></label></div>` : ''}
      ${avoided.length ? `<div class="banner danger small"><strong>Check:</strong> ${esc(avoided.join(', '))} ${avoided.length === 1 ? 'is' : 'are'} on this client's avoid list.</div>` : ''}
      ${rampHtml()}
      <section class="card stack">
        <h3><span class="step-n">2</span>Main workout</h3>
        ${methodHtml()}
        <p class="muted small" style="margin:0">Mix machines, free weights and bodyweight exercises, and/or cardio.${mix ? ` <strong>Current mix:</strong> ${esc(mix)}.` : ''}</p>
        <ol class="main-list">${w.main.map((m, i) => m.block ? '' : mainItem(m, i)).join('')}</ol>
        ${fillDay && !w.main.some(m => !m.block) ? `<div class="fill-prog"><button type="button" class="btn primary" data-fill-prog>Use the planned ${esc(fillDay.name)} workout</button>
          <small class="muted">Fills in the ${esc(fillDay.name)} day from ${esc(pp.routine.name)}: exercises, sets, reps, rest, cardio and stretches. Or build it yourself below.</small></div>` : ''}
        <div class="btn-row"><button type="button" class="btn sm ${fillDay && !w.main.some(m => !m.block) ? '' : 'primary'}" data-add-ex>+ Exercise</button><button type="button" class="btn sm" data-add-cardio>+ Cardio</button></div>
      </section>
      ${cbmHtml()}
      ${cardio('cooldown', 4, 'Cool-down: cardio machine')}
      <section class="card stack">
        <h3><span class="step-n">5</span>Static stretches</h3>
        <ol class="slots">${w.statics.map((_, i) => stretchRow('statics', i, 'stat')).join('')}</ol>
        <div class="btn-row"><button type="button" class="btn sm" data-add-slot="statics">+ Add stretch</button><button type="button" class="btn sm" data-suggest="statics">Suggest for this workout</button></div>
      </section>
      <section class="card stack">
        <h3>Session report</h3>
        <div class="detail-grid">
          <label class="field"><span>Session RPE (1–10)</span>${inp('report.rpe', 'type="number" min="1" max="10" inputmode="numeric"')}</label>
          <label class="field"><span>How the client felt</span>${sel('report.feel', FEEL)}</label>
        </div>
        <label class="field"><span>Pain, discomfort or health changes</span>${area('report.pain', 'None reported')}</label>
        <label class="field"><span>Trainer notes (form, what went well, what to change)</span>${area('report.notes')}</label>
        <label class="field"><span>Plan for next session</span>${area('report.next', 'e.g. Add 2.5 kg to goblet squat; swap lunges for split squats')}</label>
      </section>`;
  }

  /* ---- catch-up ---- */
  function catchupHtml() {
    const goals = (store.getClient(client.id).smartGoals || []).filter(g => g.status === 'Active' || s.catchup.goals[g.id]);
    const last = sessionsOf(client.id).filter(x => x.kind === 'catchup' && x.id !== s.id && x.date < s.date).sort((x, y) => y.date.localeCompare(x.date))[0];
    const since = last?.date || '0000';
    const evs = store.listEvents().filter(e => e.clientId === client.id && e.type === 'training' && e.date > since && e.date <= s.date);
    const att = evs.filter(e => e.status === 'Done').length, missed = evs.filter(e => ['No-show', 'Cancelled'].includes(e.status)).length;
    const a = latestAssessment(client)?.values || {};
    return `
      <section class="card stack">
        <h3>Attendance ${last ? `since ${esc(shortDate(last.date))}` : 'so far'}</h3>
        <p style="margin:0"><strong>${att}</strong> training session${att === 1 ? '' : 's'} done${missed ? `, <strong>${missed}</strong> missed or cancelled` : ''} (from the calendar).</p>
        <label class="field"><span>Activity on their own (sessions, steps, classes)</span>${inp('catchup.ownActivity', 'placeholder="e.g. 2 gym sessions alone, ~8,000 steps a day"')}</label>
      </section>
      <section class="card stack">
        <h3>Goal review</h3>
        ${goals.length ? goals.map(g => `<div class="goal-review">
          <div><strong>${esc(g.title)}</strong> <span class="muted small">${esc(g.term)}${g.target ? ' · target ' + esc(g.target) : ''}${g.due ? ' · by ' + esc(shortDate(g.due.slice(0, 10))) : ''}</span></div>
          <div class="detail-grid">
            <label class="field"><span>Progress</span>${sel(`catchup.goals.${g.id}.progress`, PROGRESS, 'Not reviewed')}</label>
            <label class="field"><span>Now</span>${inp(`catchup.goals.${g.id}.now`, `placeholder="${esc(g.baseline ? 'started at ' + g.baseline : 'current measure')}"`)}</label>
          </div>
          ${inp(`catchup.goals.${g.id}.note`, 'placeholder="Notes: what is helping or getting in the way"')}
        </div>`).join('') : `<p class="muted">No active SMART goals. <a href="#/clients/${client.id}/goals">Set goals</a></p>`}
        <p class="muted small" style="margin:0">Goals marked <strong>Achieved</strong> are closed when you complete this catch-up. To change a goal, use <a href="#/clients/${client.id}/goals">Goals</a>.</p>
      </section>
      <section class="card stack">
        <h3>Measurements (optional)</h3>
        <div class="detail-grid three">
          <label class="field"><span>Weight (kg)</span>${inp('catchup.weight', `inputmode="decimal" placeholder="${esc(a.weight || '')}"`)}</label>
          <label class="field"><span>Waist (cm)</span>${inp('catchup.waist', `inputmode="decimal" placeholder="${esc(a.waist || '')}"`)}</label>
          <label class="field"><span>Resting HR</span>${inp('catchup.rhr', `inputmode="numeric" placeholder="${esc(a.rhr || '')}"`)}</label>
        </div>
        <p class="muted small" style="margin:0">Placeholders show the last assessment.</p>
      </section>
      <section class="card stack">
        <h3>Conversation</h3>
        <label class="field"><span>Wins since last time</span>${area('catchup.wins')}</label>
        <label class="field"><span>Barriers and how they were handled</span>${area('catchup.barriers')}</label>
        <div class="detail-grid">
          <label class="field"><span>Motivation (1–10)</span>${inp('catchup.motivation', 'type="number" min="1" max="10" inputmode="numeric"')}</label>
          <label class="field"><span>Sleep, stress, nutrition</span>${inp('catchup.lifestyle', 'placeholder="Any changes?"')}</label>
        </div>
        <label class="field"><span>Actions agreed (client and trainer)</span>${area('catchup.actions', 'e.g. Client: log every session. Trainer: progress the programme to 4 days.')}</label>
        <label class="field"><span>Changes to the programme</span>${area('catchup.programme')}</label>
        <div class="detail-grid">
          <label class="field"><span>Next catch-up</span>${inp('catchup.next', 'type="date"')}</label>
          <div class="field"><span>&nbsp;</span><a class="btn" href="#/calendar/book/${client.id}">Book it in the calendar</a></div>
        </div>
      </section>`;
  }

  /* ---- events ---- */
  root.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    const path = k.split('.');
    if (path[0] === 'catchup' && path[1] === 'goals' && !s.catchup.goals[path[2]]) s.catchup.goals[path[2]] = {};
    set(s, k, e.target.type === 'checkbox' ? e.target.checked : e.target.value);
    later();
  });
  root.addEventListener('change', e => {
    if (e.target.dataset.k) {
      e.target.dispatchEvent(new Event('input', { bubbles: true }));
      if (e.target.tagName === 'SELECT') persist();
      const cm = /^workout\.main\.(\d+)\.(method|mins|stage)$/.exec(e.target.dataset.k);
      if (cm && s.workout.main[+cm[1]]?.type === 'cardio') {
        const m = s.workout.main[+cm[1]];
        if (cm[2] === 'stage') { m.stage = +m.stage; m.stageWhy = 'Stage chosen by you'; }
        if (cm[2] === 'method' && m.method !== 'run-walk') { delete m.stage; delete m.stageWhy; }
        if (m.method) planCardio(m, store.getClient(client.id), s.date, !!s.workout.deload); else delete m.steps;
        persist(); return draw();
      }
      if (/^workout\.main\.\d+\.(res\.mins|res\.km|machine)$/.test(e.target.dataset.k)) { persist(); return draw(); }
      // A new date can fall in a different block week: re-plan planned cardio items (not ones already logged).
      if (e.target.dataset.k === 'date' && s.workout?.main?.some(m => m.type === 'cardio' && m.method)) {
        const cl = store.getClient(client.id);
        for (const m of s.workout.main) if (m.type === 'cardio' && m.method && !m.done && !m.res?.mins && m.stageWhy !== 'Stage chosen by you') { if (m.method === 'run-walk') delete m.stage; planCardio(m, cl, s.date, s.workout.deload ? true : undefined); }
        persist(); return draw();
      }
      if (/^workout\.main\.\d+\.(sets|style|reps|rest)$/.test(e.target.dataset.k) || /^(duration|workout\.cooldown\.mins)$/.test(e.target.dataset.k) || e.target.dataset.k.startsWith('workout.ramp.checked')) { persist(); draw(); }
    }
    if (e.target.matches('[data-method]')) {
      s.workout.method = e.target.value;
      if (!e.target.value) { s.workout.main.forEach(m => { delete m.group; delete m.scheme; }); s.workout.main = s.workout.main.filter(m => !m.auto); }
      else prescribe();
      persist(); draw(); if (e.target.value) toast(`Applied: ${METHOD_BY_ID[e.target.value].name}`); return;
    }
    if (e.target.matches('[data-stretch-how]')) {
      const st = s.workout.statics[+e.target.dataset.stretchHow], id = e.target.value;
      const was = STRETCH_METHODS[st.how || 'maintenance'];
      if (id === 'maintenance') delete st.how; else st.how = id;
      if (!st.hold || st.hold === was?.dose || /^\d+\s*s$/.test(st.hold)) st.hold = STRETCH_METHODS[id].dose;   // keep a hold you typed yourself
      persist(); draw(); return;
    }
    if (e.target.matches('[data-set-type]')) {
      const [i, j] = e.target.dataset.setType.split('.').map(Number); const m = s.workout.main[i];
      m.log[j].type = e.target.value; persist(); draw(); return;
    }
    if (e.target.matches('[data-tech]')) {
      const m = s.workout.main[+e.target.dataset.tech]; const id = e.target.value;
      if (id) setTech(m, id, true, recommendMethods(store.getClient(client.id)).plan.primary); else { delete m.tech; m.techBy = 'you'; }   // "none" is a choice too
      persist(); draw(); if (id) toast(`${TECHNIQUES[id].name} on ${EX[m.ex].name}`); return;
    }
    if (e.target.matches('[data-ramp-type]')) { s.workout.ramp.type = e.target.value; persist(); draw(); return; }
    if (e.target.dataset.k === 'title' && s.kind === 'workout' && !s.workout.ramp?.type) { persist(); draw(); return; }
    if (e.target.matches('[data-copy]') && e.target.value) {
      const p = sessionsOf(client.id).find(x => x.id === e.target.value);
      const w = structuredClone(p.workout); if (w.ramp) w.ramp.checked = {}; w.main.forEach(m => { m.actual = ''; m.done = false; if (m.log) m.log = m.log.map(r => ({ ...(r.type ? { type: r.type } : {}), kg: '', reps: '' })); });
      if (!w.main.some(m => m.block)) w.main.push(...s.workout.main.filter(m => m.block));   // keep today's core, balance & mobility
      s.workout = w; if (!s.title) s.title = p.title; persist(); draw(); toast('Copied: adjust the loads for today');
    }
  });

  root.addEventListener('toggle', e => {
    const d = e.target; if (!d.matches?.('.mi-plan')) return;
    const m = s.workout.main[+d.dataset.planI]; if (!m) return;
    if (d.open) planItems.add(m); else planItems.delete(m);
  }, true);
  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const w = s.workout;
    if (t.dataset.pick) {
      const path = t.dataset.pick;
      const mode = path.includes('dynamic') ? 'Dynamic stretch' : path.includes('statics') ? 'Static stretch' : 'main';
      return openPicker(client, sc, mode, id => {
        set(s, path, id);
        // A partner PNF stretch starts as contract-relax, unless their health screen rules that out.
        const m = path.match(/^workout\.statics\.(\d+)\.ex$/), st = m && w.statics[+m[1]];
        if (st) { const how = EX[id]?.stretchHow, ok = how && !stretchAdvice([...conditionIds(store.getClient(client.id))]).block.has(how); if (ok) { st.how = how; st.hold = STRETCH_METHODS[how].dose; } else if (!EX[id]?.partner && STRETCH_METHODS[st.how]?.partner) { delete st.how; st.hold = STRETCH_METHODS.maintenance.dose; } }
        persist(); draw();
      });
    }
    if (t.dataset.rm) { const [list, i] = t.dataset.rm.split('.'); w[list].splice(+i, 1); persist(); return draw(); }
    if (t.dataset.up || t.dataset.down) {
      const i = +(t.dataset.up || t.dataset.down), same = j => !!w.main[j]?.block === !!w.main[i].block;
      let j = i; do { j += t.dataset.up ? -1 : 1; } while (j >= 0 && j < w.main.length && !same(j));
      if (j >= 0 && j < w.main.length) [w.main[j], w.main[i]] = [w.main[i], w.main[j]];
      persist(); return draw();
    }
    if (t.hasAttribute('data-add-ex')) return openPicker(client, sc, 'main', id => { w.main.push({ type: 'ex', ex: id, sets: '3', reps: '10', load: '', rest: '60 s' }); openItems.add(w.main.at(-1)); if (METHOD_BY_ID[w.method]) prescribe(); else doseNew(w.main.at(-1)); persist(); draw(); });
    if (t.hasAttribute('data-deload')) { const n = applyDeload(w); persist(); draw(); return toast(`Deload: ${n} exercise${n === 1 ? '' : 's'} lightened`); }
    if (t.hasAttribute('data-undeload')) {
      delete w.deload; clearDeloadMarks(w);
      for (const m of w.main) { if (m.load) m.load = m.load.replace(/\s*\(deload\)|,?\s*~10% lighter/g, '').trim(); if (m.techBy === 'you' && !m.tech) delete m.techBy; }
      if (METHOD_BY_ID[w.method]) prescribe(); else { const c = store.getClient(client.id); const plan = recommendMethods(c).plan; prescribeGoal(w.main, plan); addTechniques(w.main, c, plan, { avoid: sc.avoid }); }
      persist(); draw(); return toast('Back to the normal plan');
    }
    if (t.dataset.addCbm) {
      const b = t.dataset.addCbm, area = { core: 'Abs', balance: 'Balance', mobility: 'Mobility' }[b];
      return openPicker(client, sc, 'main', id => {
        const lvl = recommendMethods(store.getClient(client.id)).level;
        w.main.push({ type: 'ex', ex: id, block: b, load: '', ...cbmDose(id, lvl) }); openItems.add(w.main.at(-1)); persist(); draw();
      }, { area });
    }
    if (t.hasAttribute('data-fill-prog')) {
      const dur = s.duration;
      if (fillFromProgramme(store.getClient(client.id), s)) { if (dur) s.duration = dur; persist(); draw(); toast(`Filled from the programme: ${s.title}`); }
      return;
    }
    if (t.hasAttribute('data-suggest-cbm')) {
      const keep = w.main.filter(m => m.block && (m.log || []).some(r => r.reps || r.kg));
      const plan = planCbm(store.getClient(client.id), { date: s.date, exclude: s.id });
      w.main = [...w.main.filter(m => !m.block), ...keep, ...plan.items.filter(x => !keep.some(k => k.ex === x.ex))];
      persist(); draw(); return toast(plan.summary ? `Suggested: ${plan.summary}` : 'Nothing to add for this client');
    }
    if (t.dataset.regress) {
      const m = w.main[+t.dataset.regress], c = store.getClient(client.id), dn = prevStep(m.ex, c);
      if (dn) { m.ex = dn.id; Object.assign(m, cbmDose(dn.id, recommendMethods(c).level)); m.notes = safetyNote(dn.id, guard(c)); m.log = []; persist(); draw(); toast(`Stepped down to ${dn.name}`); }
      return;
    }
    if (t.dataset.progress) {
      const m = w.main[+t.dataset.progress], c = store.getClient(client.id), nx = nextStep(m.ex, c);
      if (nx) { m.ex = nx.id; Object.assign(m, cbmDose(nx.id, recommendMethods(c).level)); m.notes = safetyNote(nx.id, guard(c)); m.log = []; persist(); draw(); toast(`Moved up to ${nx.name}`); }
      return;
    }
    if (t.dataset.toggleItem) { const m = w.main[+t.dataset.toggleItem]; if (openItems.has(m)) openItems.delete(m); else openItems.add(m); return draw(); }
    if (t.hasAttribute('data-toggle-plan')) { planOpen = !planOpen; return draw(); }
    if (t.hasAttribute('data-fit-time')) {
      const res = fitToTime(w, store.getClient(client.id), +s.duration || 60);
      w.main = res.workout.main; w.method = res.method;
      for (const m of w.main) if (m.log) m.log = m.log.filter((r, j) => j < (parseInt(m.sets) || 1) || r.kg || r.reps);
      persist(); draw(); return toast(`Fitted to ${s.duration} min: ~${res.after} min`);
    }
    if (t.dataset.methodChip) { w.method = t.dataset.methodChip; prescribe(); persist(); draw(); return toast(`Applied: ${METHOD_BY_ID[w.method].name}`); }
    if (t.hasAttribute('data-apply-goal')) { if (METHOD_BY_ID[w.method]) prescribe(); else { const c = store.getClient(client.id); const plan = recommendMethods(c).plan; prescribeGoal(w.main, plan); for (const m of w.main) if (m.techBy !== 'you') delete m.tech; addTechniques(w.main, c, plan, { avoid: sc.avoid }); } persist(); draw(); return toast('Sets, reps, rest, rep style and techniques set for the goals'); }
    if (t.hasAttribute('data-apply-method')) { prescribe(); persist(); draw(); return toast(`Applied: ${METHOD_BY_ID[w.method].name}`); }
    if (t.dataset.addSet) { const m = w.main[+t.dataset.addSet]; const last = m.log.at(-1) || {}; m.log.push({ kg: last.kg || '', reps: '' }); m.sets = String(m.log.length); persist(); return draw(); }
    if (t.dataset.rmSet) { const [i, j] = t.dataset.rmSet.split('.').map(Number); const m = w.main[i]; m.log.splice(j, 1); m.sets = String(Math.max(m.log.length, 1)); persist(); return draw(); }
    if (t.dataset.useLast) {
      const m = w.main[+t.dataset.useLast];
      const last = exerciseHistory(store.getClient(client.id), m.ex, { exclude: s.id, before: s.date })[0];
      m.log = last.sets.map((x, j) => ({ kg: x.kg ?? '', reps: m.log[j]?.reps || '', ...(m.log[j]?.type ? { type: m.log[j].type } : {}) }));
      m.sets = String(m.log.length);
      if (!m.load && last.top.kg) m.load = `${last.top.kg} kg`;
      persist(); draw(); return toast('Filled in last session\'s weights');
    }
    if (t.hasAttribute('data-add-cardio')) { const m = { type: 'cardio', machine: '', mins: 15, method: 'steady', finisher: w.main.some(x => x.ex), level: '' }; planCardio(m, store.getClient(client.id), s.date, !!w.deload); w.main.push(m); persist(); return draw(); }
    if (t.dataset.addSlot) { const l = t.dataset.addSlot; w[l].push(l === 'dynamic' ? { ex: '', reps: '10 each side' } : { ex: '', hold: '15 s' }); persist(); return draw(); }
    if (t.dataset.suggest) { suggest(t.dataset.suggest); persist(); draw(); return toast('Suggested from the muscles in the main workout'); }
    if (t.hasAttribute('data-complete')) return complete();
    if (t.hasAttribute('data-reopen')) { s.status = 'Planned'; persist(); return draw(); }
  });

  const suggest = list => suggestStretches(s.workout, list, sc.avoid, sc.caution);
  // Dose one newly added exercise from the client's goal plan (no method chosen).
  function doseNew(m) {
    const plan = recommendMethods(store.getClient(client.id)).plan;
    const compounds = s.workout.main.filter(x => x !== m && x.ex && heavyEligible(x.ex)).length;
    const d = plan.forItem(m, heavyEligible(m.ex) ? compounds : -1);
    if (d) Object.assign(m, { sets: d.sets, reps: d.reps, rest: d.rest, style: d.style });
    if (s.workout.deload) applyDeload(s.workout);   // only the new exercise is unmarked
  }
  // Re-prescribe sets/reps/rest and groupings for the chosen method and the client's goal.
  function prescribe() {
    const w = s.workout; if (!METHOD_BY_ID[w.method]) return;
    const c = store.getClient(client.id);
    applyMethod(w, w.method, c, { avoid: sc.avoid, plan: recommendMethods(c).plan });
    if (w.deload) { clearDeloadMarks(w); applyDeload(w); }
    for (const m of w.main) if (m.log) m.log = m.log.filter((r, j) => j < (parseInt(m.sets) || 1) || r.kg || r.reps);
  }

  function complete() {
    if (s.kind === 'workout' && !s.workout.main.length) { toast('Add at least one main exercise'); return; }
    s.status = 'Completed'; s.completedAt = new Date().toISOString(); persist();
    if (s.eventId) store.saveEvents([{ id: s.eventId, status: 'Done' }]);
    if (s.kind === 'catchup') {
      const ach = Object.entries(s.catchup.goals).filter(([, v]) => v.progress === 'Achieved').map(([id]) => id);
      if (ach.length) {
        const c = store.getClient(client.id);
        store.updateClient(client.id, { smartGoals: (c.smartGoals || []).map(g => ach.includes(g.id) ? { ...g, status: 'Achieved', achievedAt: new Date().toISOString() } : g) });
        toast(`${ach.length} goal${ach.length === 1 ? '' : 's'} marked achieved`);
      } else toast('Catch-up completed');
    } else toast('Workout completed');
    draw();
  }
  draw();
}

/* ================= Exercise picker ================= */

function openPicker(client, sc, mode, onPick, opts = {}) {
  const filters = mode === 'main' ? ['All', 'Machine', 'Free weights', 'Bodyweight'] : null;
  const areas = mode === 'main' ? ['All', ...CATEGORIES.filter(c => c !== 'Stretches')] : null;
  let filter = 'All', area = opts.area || 'All', q = '';
  const back = h(`<div class="sheet-backdrop"><div class="sheet stack picker" role="dialog" aria-label="Choose an exercise">
    <div class="sheet-head"><h3>${mode === 'main' ? 'Choose an exercise' : `Choose a ${mode.toLowerCase()}`}</h3><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
    <input type="search" placeholder="Search name or muscle…" data-q>
    ${areas ? `<div class="chips">${areas.map(a => `<button type="button" class="chip" data-a="${a}">${a}</button>`).join('')}</div>` : ''}
    ${filters ? `<div class="chips chips-sub">${filters.map(f => `<button type="button" class="chip" data-f="${f}">${f}</button>`).join('')}</div>` : ''}
    <ul class="list pick-list"></ul>
  </div></div>`);
  document.body.append(back);
  document.body.classList.add('sheet-open');
  const ul = back.querySelector('.pick-list');
  const close = () => { back.remove(); document.body.classList.remove('sheet-open'); };
  const draw = () => {
    back.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('active', b.dataset.f === filter));
    back.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('active', b.dataset.a === area));
    const items = EXERCISES.filter(e => (mode === 'main' ? kindOf(e) !== 'Stretch' : e.pattern === mode)
      && (filter === 'All' || kindOf(e) === filter)
      && (area === 'All' || e.categories.includes(area))
      && (!q || (e.name + ' ' + e.primary.join(' ') + ' ' + e.categories.join(' ')).toLowerCase().includes(q)));
    ul.innerHTML = items.map(e => {
      const av = sc.avoid.get(e.id), ca = sc.caution.get(e.id);
      return `<li><button type="button" data-id="${e.id}"><div class="grow"><div class="title">${esc(e.name)}</div>
        <div class="sub">${mode === 'main' ? esc(e.categories.join(', ') + ' · ' + kindOf(e) + ' · ') : ''}${esc(e.primary.join(', '))}${av || ca ? ` · <em>${esc((av || ca).join(', '))}</em>` : ''}</div></div>
        ${av ? '<span class="tag danger">Avoid</span>' : ca ? '<span class="tag warn">Caution</span>' : ''}</button></li>`;
    }).join('') || '<li class="empty">No matches.</li>';
    ul.scrollTop = 0;
  };
  back.addEventListener('click', e => {
    if (e.target === back || e.target.closest('[data-close]')) return close();
    const f = e.target.closest('[data-f]'); if (f) { filter = f.dataset.f; return draw(); }
    const a = e.target.closest('[data-a]'); if (a) { area = a.dataset.a; return draw(); }
    const b = e.target.closest('[data-id]');
    if (b) { const id = b.dataset.id; if (sc.avoid.has(id)) toast('Heads up: this one is on the avoid list'); close(); onPick(id); }
  });
  back.querySelector('[data-q]').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); draw(); });
  draw();
  if (matchMedia('(min-width: 900px)').matches) back.querySelector('[data-q]').focus();
}
