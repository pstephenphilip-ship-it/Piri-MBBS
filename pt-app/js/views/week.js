// Client file → Week: the training block (with its deload week), the week's
// workouts, and working sets per muscle group against the weekly target.
import * as store from '../store.js';
import { h, esc, toast } from '../ui.js';
import { clientLevel } from '../data/methods.js';
import { cardioEntries, cardioTotals, cardioLoadFlags } from '../data/cardio.js';
import { GROUPS, weekLoad, weeklyTarget, blockInfo, deloadSignals, DELOAD_RULES, BLOCK_CHOICES, mondayOf, addDays, parse, ymd, setsOf } from '../data/weekly.js';

const MAJOR = new Set(['Chest', 'Back', 'Shoulders', 'Quads', 'Hamstrings', 'Glutes']);
const fmt = (s, o) => parse(s).toLocaleDateString(undefined, o);
const dayMonth = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const n1 = x => (Math.round(x * 2) / 2).toString().replace('.5', '½').replace(/^0½/, '½');

export function renderWeek(ctx, client, params = []) {
  const today = ymd(new Date());
  const monday = /^\d{4}-\d{2}-\d{2}$/.test(params[0] || '') ? mondayOf(params[0]) : mondayOf(today);
  const c = store.getClient(client.id);
  const b = blockInfo(c, monday), bNow = blockInfo(c, today);
  const load = weekLoad(c, monday);
  const target = weeklyTarget(c, b.deload);
  const signals = deloadSignals(c, today);
  const isThis = monday === mondayOf(today);
  const base = `#/clients/${c.id}/week`;

  const dots = Array.from({ length: b.length }, (_, i) => {
    const wk = i + 1, mon = addDays(b.blockStart, i * 7);
    return `<a class="wk-dot ${wk === b.week ? 'on' : ''} ${wk === b.length ? 'deload' : ''} ${mon < mondayOf(today) ? 'past' : ''}" href="${base}/${mon}" title="${esc(dayMonth(mon))}">${wk === b.length ? 'D' : wk}</a>`;
  }).join('');

  const status = (g, v) => {
    if (!v) return MAJOR.has(g) ? '<span class="tag danger">None</span>' : '<span class="muted small">–</span>';
    if (v < target.lo) return MAJOR.has(g) ? '<span class="tag warn">Low</span>' : '<span class="muted small">Low</span>';
    if (v > target.hi) return '<span class="tag warn">High</span>';
    return '<span class="tag ok">On target</span>';
  };
  const scale = Math.max(target.hi * 1.4, ...[...load.groups.values()].map(x => x.done + x.planned), 1);
  const pct = x => Math.min(100, x / scale * 100);
  const rows = GROUPS.map(g => {
    const x = load.groups.get(g), tot = x.done + x.planned;
    const freqNote = x.sessions ? ` <span class="muted">· ${x.sessions}×</span>` : '';
    return `<li class="mv-row ${MAJOR.has(g) ? '' : 'minor'}">
      <span class="mv-name">${g}</span>
      <span class="mv-bar" aria-hidden="true"><i class="band" style="left:${pct(target.lo)}%;width:${pct(target.hi) - pct(target.lo)}%"></i><b class="done" style="width:${pct(x.done)}%"></b><b class="plan" style="left:${pct(x.done)}%;width:${pct(x.planned)}%"></b></span>
      <span class="mv-val tnum">${tot ? n1(tot) : '0'}${freqNote}</span>
      <span class="mv-st">${status(g, tot)}</span></li>`;
  }).join('');

  const lowMajor = GROUPS.filter(g => MAJOR.has(g) && load.groups.get(g).done + load.groups.get(g).planned < target.lo);
  const oneDay = GROUPS.filter(g => MAJOR.has(g) && load.groups.get(g).sessions === 1 && load.groups.get(g).done + load.groups.get(g).planned >= target.lo);
  const sessRows = load.sessions.map(s => {
    const sets = (s.workout?.main || []).reduce((t, m) => t + (m.type === 'cardio' ? 0 : setsOf(m, s.status === 'Completed')), 0);
    return `<li><a class="r-main" href="#/clients/${c.id}/sessions/${s.id}">${esc(dayMonth(s.date))} · ${esc(s.title || 'Workout')}${s.workout?.deload ? ' <span class="tag">Deload</span>' : ''}</a>
      <span class="r-side"><span class="tag ${s.status === 'Completed' ? 'ok' : ''}">${esc(s.status)}</span> ${sets} sets</span></li>`;
  }).join('');

  const el = h(`<div class="stack narrow week">
    <section class="card stack">
      <div class="sec-head"><h3>Training block</h3><span class="meta">${b.week ? `Block ${b.blockNo} · week ${b.week} of ${b.length}` : 'Starts later'}</span></div>
      <div class="wk-dots">${dots}</div>
      ${bNow.deload ? `<div class="banner small"><strong>This is a deload week.</strong> Keep every session light so the client recovers and comes back stronger.</div>`
        : `<p class="small" style="margin:0">Deload week: <strong>${esc(dayMonth(bNow.deloadMonday))}</strong> (week ${bNow.length}). ${b.auto ? `${bNow.length - 1} hard weeks then 1 lighter week, the usual rhythm for ${esc(levelWord(c))}.` : ''}</p>`}
      ${signals.length && !bNow.deload ? `<div class="banner warn small"><strong>Consider deloading early.</strong> ${signals.map(esc).join('; ')}.</div>` : ''}
      <div class="wk-actions">
        ${bNow.deload ? '' : '<button type="button" class="btn sm" data-deload-now>Deload this week</button>'}
        <button type="button" class="btn sm" data-new-block>Start a new block ${isThis ? 'this week' : 'from this week'}</button>
        <label class="field wk-len"><span>Block length</span><select data-len>
          <option value="">Automatic (${({ beginner: 8, intermediate: 6, advanced: 5 })[levelKey(c)]} weeks)</option>
          ${BLOCK_CHOICES.map(n => `<option value="${n}" ${+c.training?.blockWeeks === n ? 'selected' : ''}>${n} weeks</option>`).join('')}</select></label>
      </div>
      <details class="ex-more"><summary class="small link">What changes in a deload week</summary>
        <ul class="ex-list small">${DELOAD_RULES.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
        <p class="muted small" style="margin:4px 0 0">Open a workout in the deload week and tap <strong>Make this a deload session</strong>.</p></details>
    </section>

    <section class="card stack">
      <div class="wk-nav">
        <a class="icon-btn" href="${base}/${addDays(monday, -7)}" aria-label="Previous week">‹</a>
        <div class="grow wk-title"><strong>${esc(fmt(monday, { day: 'numeric', month: 'short' }))} – ${esc(fmt(addDays(monday, 6), { day: 'numeric', month: 'short' }))}</strong>
          ${b.deload ? '<span class="tag">Deload week</span>' : b.week ? `<span class="muted small">Week ${b.week} of ${b.length}</span>` : ''}
          ${isThis ? '' : `<a class="link small" href="${base}">This week</a>`}</div>
        <a class="icon-btn" href="${base}/${addDays(monday, 7)}" aria-label="Next week">›</a>
      </div>
      ${load.sessions.length ? `<ul class="rows">${sessRows}</ul>` : `<p class="muted small" style="margin:0">No workouts in this week yet. <a class="link" href="#/clients/${c.id}/sessions/new/workout">Plan a workout</a></p>`}
    </section>

    ${cardioCard(c, monday, load.sessions)}

    <section class="card stack">
      <div class="sec-head"><h3>Sets per muscle</h3><span class="meta">target ${target.lo}–${target.hi} a week${b.deload ? ' (deload)' : ''}</span></div>
      <ul class="mv-list">${rows}</ul>
      <div class="mv-legend small muted"><span><b class="done"></b>Done</span><span><b class="plan"></b>Planned</span><span><i class="band"></i>Target</span><span>2× = trained on 2 days</span></div>
      ${load.sessions.length && (lowMajor.length || oneDay.length) ? `<ul class="gp-notes small">
        ${lowMajor.length ? `<li>Below target: <strong>${esc(lowMajor.join(', '))}</strong>. ${b.deload ? 'Fine in a deload week.' : 'Add a set or an exercise for these.'}</li>` : ''}
        ${oneDay.length && target.freq > 1 ? `<li>Trained on one day only: ${esc(oneDay.join(', '))}. Spreading the sets over 2 days usually works better.</li>` : ''}</ul>` : ''}
      <p class="muted small" style="margin:0">${esc(target.why)} A set counts in full for the muscles that do the work and as ½ for muscles that assist (e.g. triceps in a bench press). Logged sets are counted for completed workouts, the plan for the rest; training the client does alone isn't included.</p>
    </section>
  </div>`);
  ctx.el.append(el);

  const save = patch => { const cur = store.getClient(c.id).training || {}; store.updateClient(c.id, { training: { ...cur, ...patch } }); ctx.rerender(); };
  el.querySelector('[data-deload-now]')?.addEventListener('click', () => { save({ blockStart: addDays(mondayOf(today), -(bNow.length - 1) * 7) }); toast('This week is now the deload week'); });
  el.querySelector('[data-new-block]').addEventListener('click', () => { save({ blockStart: monday }); toast('New training block started'); });
  el.querySelector('[data-len]').addEventListener('change', e => { save({ blockWeeks: e.target.value ? +e.target.value : '' }); toast('Block length saved'); });
}

const levelKey = c => clientLevel(c).level;
const levelWord = c => ({ beginner: 'a beginner', intermediate: 'an intermediate client', advanced: 'an advanced client' })[levelKey(c)];

/** This week's cardio: logged minutes and km, what is still planned, and load-management prompts. */
function cardioCard(c, monday, sessions) {
  const done = cardioTotals(cardioEntries(c), monday, addDays(monday, 7));
  const planned = sessions.filter(s => s.status !== 'Completed').flatMap(s => (s.workout?.main || []).filter(m => m.type === 'cardio' && !m.done && !m.res?.mins)).reduce((t, m) => t + (+m.mins || 0), 0);
  const flags = cardioLoadFlags(c, monday);
  const own = c.programme?.routine?.ownCardio;
  if (!done.n && !planned && !flags.length && !own) return '';
  const pct = x => Math.min(100, x / Math.max(150, done.mins + planned) * 100);
  return `<section class="card stack">
    <div class="sec-head"><h3>Cardio</h3><span class="meta">${done.mins} min done${planned ? ` · ${planned} planned` : ''}${done.km ? ` · ${done.km} km` : ''}</span></div>
    <span class="mv-bar wk-cardio" aria-hidden="true"><b class="done" style="width:${pct(done.mins)}%"></b><b class="plan" style="left:${pct(done.mins)}%;width:${pct(planned)}%"></b><i class="band" style="left:${pct(150)}%;width:2px"></i></span>
    ${flags.length ? `<div class="banner warn small">${flags.map(esc).join('. ')}.</div>` : ''}
    ${own ? `<p class="small" style="margin:0"><strong>On their own:</strong> ${esc(own.how)}.</p>` : ''}
    <p class="muted small" style="margin:0">Cardio logged in sessions here (time, distance, RPE). The marker is about 150 minutes of moderate activity a week; walks and runs they do on their own count too, so ask about them.</p>
  </section>`;
}
