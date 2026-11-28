// Client session reports: workout sessions (planned from the exercise bank) and
// catch-up sessions (goal reviews). Stored on the client as client.sessions[].
//
// Routes (inside a client):
//   #/clients/:id/sessions                 list
//   #/clients/:id/sessions/new/workout     new workout plan
//   #/clients/:id/sessions/new/catchup     new catch-up
//   #/clients/:id/sessions/event/:eventId  open (or create) the report for a calendar booking
//   #/clients/:id/sessions/:sid            open a session
import * as store from '../store.js';
import { EXERCISES, CATEGORIES } from '../data/exercises.js';
import { screening } from '../data/screening.js';
import { esc, h, toast, confirmButton } from '../ui.js';
import { ymd, parseYmd, shortDate } from './calendar.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
export const CARDIO = ['Treadmill', 'Upright bike', 'Recumbent bike', 'Cross-trainer', 'Rowing machine', 'Stair climber', 'Air bike', 'SkiErg', 'Outdoor walk / jog'];
const KIND = { workout: 'Workout', catchup: 'Catch-up' };
const FEEL = ['Great', 'Good', 'OK', 'Tired', 'Unwell / in pain'];
const PROGRESS = ['On track', 'Ahead', 'Behind', 'Achieved', 'Needs revising'];

/** Machines / free weights / bodyweight grouping used for the "mix" and the picker filters. */
export const kindOf = e => e.pattern === 'Dynamic stretch' || e.pattern === 'Static stretch' ? 'Stretch'
  : ['Machine', 'Cable'].includes(e.equipment) ? 'Machine'
  : ['Barbell', 'Dumbbell', 'Kettlebell'].includes(e.equipment) ? 'Free weights' : 'Bodyweight';

const blankWorkout = () => ({
  warmup: { machine: '', mins: 5, level: 'RPE 3–4, easy pace' },
  dynamic: [{ ex: '', reps: '10 each side' }, { ex: '', reps: '10 each side' }, { ex: '', reps: '10 each side' }],
  main: [],
  cooldown: { machine: '', mins: 5, level: 'Easy, bring HR down' },
  statics: [{ ex: '', hold: '15 s' }, { ex: '', hold: '15 s' }, { ex: '', hold: '15 s' }],
});

const sessionsOf = id => store.getClient(id)?.sessions || [];
const saveSessions = (id, list) => store.updateClient(id, { sessions: list });
const upsert = (cid, s) => {
  const list = sessionsOf(cid); const i = list.findIndex(x => x.id === s.id);
  if (i >= 0) list[i] = s; else list.push(s);
  saveSessions(cid, list);
};
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function create(client, kind, extra = {}) {
  const s = { id: newId(), kind, date: ymd(new Date()), start: '', title: '', status: 'Planned', created: new Date().toISOString(), report: {}, ...extra };
  if (kind === 'workout') s.workout = blankWorkout(); else s.catchup = { goals: {} };
  upsert(client.id, s);
  return s;
}

export function renderSessions(ctx, client, params) {
  const [a, b] = params;
  if (a === 'new' && KIND[b]) { const s = create(client, b); location.replace(`#/clients/${client.id}/sessions/${s.id}`); return; }
  if (a === 'event' && b) {
    const ev = store.listEvents().find(e => e.id === b);
    let s = sessionsOf(client.id).find(x => x.eventId === b);
    if (!s && ev) s = create(client, ev.type === 'checkup' ? 'catchup' : 'workout', { eventId: ev.id, date: ev.date, start: ev.start, title: ev.focus || '' });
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
    <div class="btn-row">
      <a class="btn primary" href="#/clients/${client.id}/sessions/new/workout">+ Plan a workout</a>
      <a class="btn" href="#/clients/${client.id}/sessions/new/catchup">+ Catch-up</a>
    </div>
    ${booked.length ? `<section><div class="section-title">Booked, not planned yet</div><ul class="agenda">${booked.map(e => `
      <li class="agenda-due"><span class="grow"><strong>${esc(shortDate(e.date))} · ${esc(e.start)}</strong><span class="sub">${e.type === 'checkup' ? 'Check-up' : 'Training'}${e.focus ? ' · ' + esc(e.focus) : ''}</span></span>
      <a class="btn sm" href="#/clients/${client.id}/sessions/event/${e.id}">${e.type === 'checkup' ? 'Start report' : 'Plan it'}</a></li>`).join('')}</ul></section>` : ''}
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
  const persist = () => { s.updated = new Date().toISOString(); upsert(client.id, s); const st = root.querySelector('[data-saved]'); if (st) { st.textContent = 'Saved'; st.classList.add('on'); setTimeout(() => st.classList.remove('on'), 900); } };
  const later = () => { clearTimeout(timer); timer = setTimeout(persist, 350); };

  const inp = (path, attrs = '') => `<input data-k="${path}" value="${esc(get(s, path) ?? '')}" ${attrs}>`;
  const area = (path, ph = '') => `<textarea data-k="${path}" placeholder="${esc(ph)}">${esc(get(s, path) ?? '')}</textarea>`;
  const sel = (path, opts, blank = 'Select…') => `<select data-k="${path}"><option value="">${blank}</option>${opts.map(o => `<option ${o === get(s, path) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  const flag = id => sc.avoid.has(id) ? `<span class="tag danger" title="${esc(sc.avoid.get(id).join(', '))}">Avoid</span>` : sc.caution.has(id) ? `<span class="tag warn" title="${esc(sc.caution.get(id).join(', '))}">Caution</span>` : '';
  const exBtn = (path, placeholder) => {
    const id = get(s, path); const e = EX[id];
    return `<button type="button" class="ex-pick ${e ? 'set' : ''}" data-pick="${path}">${e ? esc(e.name) : esc(placeholder)}</button>${e ? flag(id) : ''}${e ? `<a class="ex-open" href="#/exercises/${id}" aria-label="Open ${esc(e.name)}">ⓘ</a>` : ''}`;
  };

  function draw() {
    const done = s.status === 'Completed';
    root.innerHTML = `
      ${sc.alerts.filter(a => a.level === 'refer').map(a => `<div class="banner danger small"><strong>Before training:</strong> ${esc(a.text)}</div>`).join('')}
      <section class="card stack">
        <div class="sess-head"><span class="tag ${s.kind === 'workout' ? 'ev-training' : 'ev-checkup'} sess-tag">${KIND[s.kind]}</span>
          <span class="tag ${done ? 'ok' : ''}">${esc(s.status)}</span><span class="saved small" data-saved></span></div>
        <div class="detail-grid three">
          <label class="field"><span>Date</span>${inp('date', 'type="date"')}</label>
          <label class="field"><span>Start</span>${inp('start', 'type="time" step="300"')}</label>
          <label class="field"><span>${s.kind === 'workout' ? 'Focus' : 'Title'}</span>${inp('title', `placeholder="${s.kind === 'workout' ? 'e.g. Lower body' : 'e.g. 6-week review'}"`)}</label>
        </div>
        ${s.eventId ? '<p class="muted small" style="margin:0">Linked to a calendar booking.</p>' : ''}
      </section>
      ${s.kind === 'workout' ? workoutHtml() : catchupHtml()}
      <div class="sess-actions">
        ${done ? '<button type="button" class="btn" data-reopen>Reopen</button>' : '<button type="button" class="btn primary" data-complete>Mark session completed</button>'}
        <button type="button" class="btn danger" data-del>Delete</button>
      </div>`;
    root.querySelectorAll('[data-del]').forEach(btn => confirmButton(btn, 'Tap again to delete', () => {
      saveSessions(client.id, sessionsOf(client.id).filter(x => x.id !== s.id)); toast('Session deleted'); location.hash = `#/clients/${client.id}/sessions`;
    }));
  }

  /* ---- workout ---- */
  function workoutHtml() {
    const w = s.workout;
    const stretchRow = (list, i, kind) => `<li class="slot">
      <span class="slot-n">${i + 1}</span>
      <div class="slot-main">${exBtn(`workout.${list}.${i}.ex`, kind === 'dyn' ? 'Choose a dynamic stretch' : 'Choose a static stretch')}</div>
      <input class="slot-dose" data-k="workout.${list}.${i}.${kind === 'dyn' ? 'reps' : 'hold'}" value="${esc(w[list][i][kind === 'dyn' ? 'reps' : 'hold'])}" aria-label="${kind === 'dyn' ? 'Reps' : 'Hold'}">
      <button type="button" class="icon-btn sm" data-rm="${list}.${i}" aria-label="Remove">✕</button></li>`;
    const cardio = (key, n, label) => `<section class="card stack">
      <h3><span class="step-n">${n}</span>${label}</h3>
      <div class="detail-grid three">
        <label class="field"><span>Machine</span>${sel(`workout.${key}.machine`, CARDIO)}</label>
        <label class="field"><span>Minutes</span>${inp(`workout.${key}.mins`, 'type="number" min="1" inputmode="numeric"')}</label>
        <label class="field"><span>Level / intensity</span>${inp(`workout.${key}.level`)}</label>
      </div></section>`;
    const mainItem = (m, i) => m.type === 'cardio' ? `<li class="main-item card">
        <div class="mi-head"><span class="slot-n">${i + 1}</span><strong class="grow">Cardio</strong>${moveBtns(i)}</div>
        <div class="detail-grid three">
          <label class="field"><span>Machine</span>${sel(`workout.main.${i}.machine`, CARDIO)}</label>
          <label class="field"><span>Minutes</span>${inp(`workout.main.${i}.mins`, 'type="number" min="1" inputmode="numeric"')}</label>
          <label class="field"><span>Intensity / intervals</span>${inp(`workout.main.${i}.level`, 'placeholder="e.g. 30 s hard / 60 s easy × 6"')}</label>
        </div>${actual(i, 'e.g. 12 min, 2.1 km, avg HR 142')}</li>`
      : `<li class="main-item card">
        <div class="mi-head"><span class="slot-n">${i + 1}</span><div class="grow slot-main">${exBtn(`workout.main.${i}.ex`, 'Choose an exercise')}</div>${moveBtns(i)}</div>
        ${EX[m.ex] ? `<div class="muted small">${esc([...new Set([kindOf(EX[m.ex]), EX[m.ex].equipment])].join(' · '))} · ${esc(EX[m.ex].primary.join(', '))}</div>` : ''}
        <div class="detail-grid four">
          <label class="field"><span>Sets</span>${inp(`workout.main.${i}.sets`, 'inputmode="numeric" placeholder="3"')}</label>
          <label class="field"><span>Reps / time</span>${inp(`workout.main.${i}.reps`, 'placeholder="10"')}</label>
          <label class="field"><span>Load</span>${inp(`workout.main.${i}.load`, 'placeholder="e.g. 20 kg, RPE 7"')}</label>
          <label class="field"><span>Rest</span>${inp(`workout.main.${i}.rest`, 'placeholder="60 s"')}</label>
        </div>
        ${inp(`workout.main.${i}.notes`, 'class="mi-notes" placeholder="Coaching notes (tempo, cues, regression)…"')}
        ${actual(i, 'e.g. 3×10 @ 20 kg, last set RPE 8')}</li>`;
    const actual = (i, ph) => `<div class="mi-actual"><label class="check"><input type="checkbox" data-k="workout.main.${i}.done" ${w.main[i].done ? 'checked' : ''}><span>Done</span></label>${inp(`workout.main.${i}.actual`, `placeholder="What was actually done: ${ph}"`)}</div>`;
    const moveBtns = i => `<span class="mi-btns"><button type="button" class="icon-btn sm" data-up="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button type="button" class="icon-btn sm" data-down="${i}" aria-label="Move down" ${i < w.main.length - 1 ? '' : 'disabled'}>↓</button><button type="button" class="icon-btn sm" data-rm="main.${i}" aria-label="Remove">✕</button></span>`;
    const prev = sessionsOf(client.id).filter(x => x.kind === 'workout' && x.id !== s.id && x.workout.main.length).sort((x, y) => y.date.localeCompare(x.date));
    const empty = !w.main.length && !w.dynamic.some(d => d.ex) && !w.statics.some(d => d.ex);
    const mix = mixOf(w);
    const avoided = [...w.dynamic, ...w.main, ...w.statics].filter(m => m.ex && sc.avoid.has(m.ex)).map(m => EX[m.ex].name);

    return `
      ${empty && prev.length ? `<div class="card copy-prev"><label class="field"><span>Start from a previous workout</span><select data-copy><option value="">Choose…</option>${prev.slice(0, 10).map(p => `<option value="${p.id}">${esc(shortDate(p.date))}${p.title ? ' · ' + esc(p.title) : ''} (${p.workout.main.length} items)</option>`).join('')}</select></label></div>` : ''}
      ${avoided.length ? `<div class="banner danger small"><strong>Check:</strong> ${esc(avoided.join(', '))} ${avoided.length === 1 ? 'is' : 'are'} on this client's avoid list.</div>` : ''}
      ${cardio('warmup', 1, 'Warm-up: cardio machine')}
      <section class="card stack">
        <h3><span class="step-n">2</span>Dynamic stretches</h3>
        <ol class="slots">${w.dynamic.map((_, i) => stretchRow('dynamic', i, 'dyn')).join('')}</ol>
        <div class="btn-row"><button type="button" class="btn sm" data-add-slot="dynamic">+ Add stretch</button><button type="button" class="btn sm" data-suggest="dynamic">Suggest for this workout</button></div>
      </section>
      <section class="card stack">
        <h3><span class="step-n">3</span>Main workout</h3>
        <p class="muted small" style="margin:0">Mix machines, free weights and bodyweight exercises, and/or cardio.${mix ? ` <strong>Current mix:</strong> ${esc(mix)}.` : ''}</p>
        <ol class="main-list">${w.main.map(mainItem).join('')}</ol>
        <div class="btn-row"><button type="button" class="btn sm primary" data-add-ex>+ Exercise</button><button type="button" class="btn sm" data-add-cardio>+ Cardio</button></div>
      </section>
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
    const a = client.forms?.assessment?.values || {};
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
    if (e.target.dataset.k) { e.target.dispatchEvent(new Event('input', { bubbles: true })); if (e.target.tagName === 'SELECT') persist(); }
    if (e.target.matches('[data-copy]') && e.target.value) {
      const p = sessionsOf(client.id).find(x => x.id === e.target.value);
      const w = structuredClone(p.workout); w.main.forEach(m => { m.actual = ''; m.done = false; });
      s.workout = w; if (!s.title) s.title = p.title; persist(); draw(); toast('Copied: adjust the loads for today');
    }
  });

  root.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const w = s.workout;
    if (t.dataset.pick) {
      const path = t.dataset.pick;
      const mode = path.includes('dynamic') ? 'Dynamic stretch' : path.includes('statics') ? 'Static stretch' : 'main';
      return openPicker(client, sc, mode, id => { set(s, path, id); persist(); draw(); });
    }
    if (t.dataset.rm) { const [list, i] = t.dataset.rm.split('.'); w[list].splice(+i, 1); persist(); return draw(); }
    if (t.dataset.up) { const i = +t.dataset.up; [w.main[i - 1], w.main[i]] = [w.main[i], w.main[i - 1]]; persist(); return draw(); }
    if (t.dataset.down) { const i = +t.dataset.down; [w.main[i + 1], w.main[i]] = [w.main[i], w.main[i + 1]]; persist(); return draw(); }
    if (t.hasAttribute('data-add-ex')) return openPicker(client, sc, 'main', id => { w.main.push({ type: 'ex', ex: id, sets: '3', reps: '10', load: '', rest: '60 s' }); persist(); draw(); });
    if (t.hasAttribute('data-add-cardio')) { w.main.push({ type: 'cardio', machine: '', mins: 10, level: '' }); persist(); return draw(); }
    if (t.dataset.addSlot) { const l = t.dataset.addSlot; w[l].push(l === 'dynamic' ? { ex: '', reps: '10 each side' } : { ex: '', hold: '15 s' }); persist(); return draw(); }
    if (t.dataset.suggest) { suggest(t.dataset.suggest); persist(); draw(); return toast('Suggested from the muscles in the main workout'); }
    if (t.hasAttribute('data-complete')) return complete();
    if (t.hasAttribute('data-reopen')) { s.status = 'Planned'; persist(); return draw(); }
  });

  function suggest(list) {
    const w = s.workout;
    const muscles = new Set(w.main.flatMap(m => EX[m.ex]?.primary || []));
    const pattern = list === 'dynamic' ? 'Dynamic stretch' : 'Static stretch';
    const taken = new Set(w[list].map(x => x.ex).filter(Boolean));
    const pool = EXERCISES.filter(e => e.pattern === pattern && !taken.has(e.id) && !sc.avoid.has(e.id))
      .map(e => ({ e, score: e.primary.filter(p => [...muscles].some(m => m.toLowerCase().includes(p.toLowerCase().split(' ')[0]) || p.toLowerCase().includes(m.toLowerCase().split(' ')[0]))).length }))
      .sort((a, b) => b.score - a.score);
    for (const slot of w[list]) if (!slot.ex && pool.length) slot.ex = pool.shift().e.id;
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

function openPicker(client, sc, mode, onPick) {
  const filters = mode === 'main' ? ['All', 'Machine', 'Free weights', 'Bodyweight'] : null;
  const areas = mode === 'main' ? ['All', ...CATEGORIES.filter(c => c !== 'Stretches')] : null;
  let filter = 'All', area = 'All', q = '';
  const back = h(`<div class="sheet-backdrop"><div class="sheet stack picker" role="dialog" aria-label="Choose an exercise">
    <div class="sheet-head"><h3>${mode === 'main' ? 'Choose an exercise' : `Choose a ${mode.toLowerCase()}`}</h3><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
    <input type="search" placeholder="Search name or muscle…" data-q>
    ${areas ? `<div class="chips">${areas.map(a => `<button type="button" class="chip" data-a="${a}">${a}</button>`).join('')}</div>` : ''}
    ${filters ? `<div class="chips chips-sub">${filters.map(f => `<button type="button" class="chip" data-f="${f}">${f}</button>`).join('')}</div>` : ''}
    <ul class="list pick-list"></ul>
  </div></div>`);
  document.body.append(back);
  const ul = back.querySelector('.pick-list');
  const close = () => back.remove();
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
