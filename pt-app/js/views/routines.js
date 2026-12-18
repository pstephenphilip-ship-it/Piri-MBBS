// Routine library (lives under the Exercises tab).
//   #/routines                 library
//   #/routines/for/:clientId   library, choosing a programme for a client
//   #/routines/:id             one routine: workouts, exercises, assign to a client
import * as store from '../store.js';
import { openNext } from './progedit.js';
import { ROUTINES, routineExerciseIds } from '../data/routines.js';
import { EXERCISES } from '../data/exercises.js';
import { screening } from '../data/screening.js';
import { METHODS, METHOD_BY_ID, LEVELS, LEVEL_LABEL, SPLIT } from '../data/methods.js';
import { CARDIO_METHODS, cardioSession } from '../data/cardio.js';
import { STRETCH_METHODS, STRETCH_ORDER, PARTNER_NOTE } from '../data/stretching.js';
import { esc, h, toast, chevron } from '../ui.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
let forClient = null; // client id when choosing a programme from a client file

export const allRoutines = () => ROUTINES;
export const libraryTabs = active => `<nav class="seg lib-tabs" aria-label="Library">
  <a href="#/exercises" class="${active === 'exercises' ? 'active' : ''}">Exercises</a>
  <a href="#/routines" class="${active === 'routines' ? 'active' : ''}">Routines</a>
  <a href="#/routines/methods" class="${active === 'methods' ? 'active' : ''}">Methods</a></nav>`;

export function render(ctx) {
  const [a, b] = ctx.params;
  if (a === 'for' && b) { forClient = b; location.replace('#/routines'); return; }
  if (a === 'methods') return renderMethods(ctx, b);
  const r = a && allRoutines().find(x => x.id === a);
  if (r) return renderDetail(ctx, r);
  renderList(ctx);
}

const client = () => forClient && store.getClient(forClient);

// Famous programmes, described in our own words.
const FAMOUS = new Set(['five-by-five', 'three-by-five', 'five-three-one', 'gzclp', 'phul', 'ppl-6', 'arnold-split', 'bro-split']);

function renderList(ctx) {
  ctx.setTitle('Routine Library');
  ctx.setBack(false);
  const c = client();
  const list = allRoutines();
  const count = r => routineExerciseIds(r).length;
  ctx.el.append(h(`<div class="stack">
    ${libraryTabs('routines')}
    ${c ? `<div class="banner ok">Choosing a programme for <strong>${esc(c.name)}</strong>. Open a routine and tap <em>Assign</em>. <a href="#/clients/${c.id}" data-cancel-for>Cancel</a></div>` : ''}
    <p class="muted small">Ready-made templates to assign to a client. Each client gets their own copy, which you can customise on their Training tab (or tap <em>Assign and customise</em>). Their next workout can then be planned in one tap.</p>
    ${[['Starter programmes', list.filter(r => !FAMOUS.has(r.id)), true], ['Well-known programmes', list.filter(r => FAMOUS.has(r.id)), true]].filter(([, xs]) => xs.length).map(([title, xs, open]) => `<details class="lib-sec" ${open ? 'open' : ''}><summary><h3>${title}</h3><span class="meta">${xs.length}</span></summary>
    <div class="routine-grid">${xs.map(r => {
      const sc = c ? screening(c) : null;
      const flagged = sc ? routineExerciseIds(r).filter(id => sc.avoid.has(id)).length : 0;
      return `<a class="card routine-card" href="#/routines/${r.id}">
        <div class="rc-head"><strong>${esc(r.name)}</strong>${chevron}</div>
        <div class="tags"><span class="tag">${esc(r.level)}</span>${r.frequency ? `<span class="tag">${esc(r.frequency)}</span>` : ''}</div>
        <p class="muted small">${esc(r.goal ? r.goal + ' · ' : '')}${r.workouts.length} workout${r.workouts.length === 1 ? '' : 's'} · ${count(r)} exercises${r.split ? ' · ' + esc(r.split) : ''}</p>
        ${flagged ? `<p class="small" style="color:var(--danger);margin:0">⚠ ${flagged} exercise${flagged === 1 ? '' : 's'} on ${esc(c.name.split(' ')[0])}'s avoid list</p>` : ''}
      </a>`;
    }).join('')}</div></details>`).join('')}
  </div>`));
  ctx.el.querySelector('[data-cancel-for]')?.addEventListener('click', () => { forClient = null; });
}

function renderDetail(ctx, r) {
  ctx.setTitle(r.name);
  const c = client();
  const itemRow = (i, sc) => {
    const e = EX[i.ex];
    const av = sc?.avoid.get(i.ex), ca = sc?.caution.get(i.ex);
    return `<li class="${i.optional ? 'r-opt' : ''}"><a href="#/exercises/${i.ex}">
      <div class="grow"><div class="title">${esc(e?.name || i.ex)}${i.note ? ` <span class="muted">· ${esc(i.note)}</span>` : ''}</div>
      <div class="sub">${esc([i.sets && i.reps ? `${i.sets} × ${i.reps}` : '', i.rest ? `rest ${i.rest}` : ''].filter(Boolean).join(' · '))}</div></div>
      ${av ? '<span class="tag danger">Avoid</span>' : ca ? '<span class="tag warn">Caution</span>' : ''}
      ${i.role === 'strength' ? '<span class="tag role-s">Strength</span>' : i.role === 'volume' ? '<span class="tag role-v">Volume</span>' : ''}
      ${chevron}</a></li>`;
  };
  const sc = c ? screening(c) : null;
  const hasRoles = r.workouts.some(w => w.groups.some(g => g.items.some(i => i.role)));
  const hasOpt = r.workouts.some(w => w.groups.some(g => g.items.some(i => i.optional)));
  const root = h(`<div class="stack">
    <section class="card stack">
      <div class="tags"><span class="tag">${esc(r.level)}</span>${r.goal ? `<span class="tag">${esc(r.goal)}</span>` : ''}</div>
      <dl class="kv">${r.frequency ? `<dt>How often</dt><dd>${esc(r.frequency)}</dd>` : ''}${r.split ? `<dt>Split</dt><dd>${esc(r.split)}</dd>` : ''}
        ${r.warmup?.note ? `<dt>Warm-up</dt><dd>${esc(r.warmup.note)}</dd>` : ''}${r.finish?.note ? `<dt>Finish</dt><dd>${esc(r.finish.note)}</dd>` : ''}</dl>
      <p style="margin:0">${esc(r.description)}</p>
      ${hasRoles ? '<p class="small muted" style="margin:0"><span class="tag role-s">Strength</span> work up to a heavy top set and log it · <span class="tag role-v">Volume</span> moderate sets for growth</p>' : ''}
      ${hasOpt ? '<p class="small muted" style="margin:0">Faded exercises are swap options from a longer menu: they are not added to a planned session, but you can swap them in.</p>' : ''}
      <div class="btn-row">
        <button type="button" class="btn primary" data-assign>${c ? `Assign to ${esc(c.name.split(' ')[0])}` : 'Assign to a client'}</button>
      </div>
    </section>
    ${r.workouts.map((w, wi) => `<details class="card r-workout" ${r.workouts.length <= 3 || wi === 0 ? 'open' : ''}>
      <summary><span class="step-n">${wi + 1}</span><strong>${esc(w.name)}</strong><span class="muted small">${w.groups.reduce((n, g) => n + g.items.filter(i => !i.optional).length, 0)} exercises</span></summary>
      ${w.groups.map(g => `<div class="section-title">${esc(g.name)}</div><ul class="list">${g.items.map(i => itemRow(i, sc)).join('')}</ul>`).join('')}
    </details>`).join('')}
  </div>`);
  ctx.el.append(root);
  root.querySelector('[data-assign]').addEventListener('click', () => assignSheet(r));
}

function assignSheet(r) {
  const clients = store.listClients();
  if (!clients.length) { toast('Add a client first'); return; }
  const pre = forClient && clients.some(c => c.id === forClient) ? forClient : '';
  const back = h(`<div class="sheet-backdrop"><form class="sheet stack" novalidate aria-label="Assign routine">
    <div class="sheet-head"><h3>Assign ${esc(r.name)}</h3><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
    <label class="field"><span>Client</span><select name="client"><option value="">Select…</option>${clients.map(c => `<option value="${c.id}" ${c.id === pre ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Start with</span><select name="start">${r.workouts.map((w, i) => `<option value="${i}">${esc(w.name)}</option>`).join('')}</select></label>
    <div data-info></div>
    <p class="muted small" style="margin:0">This is a template: the client gets their own copy, which you can change on their Training tab without affecting the library.</p>
    <div class="btn-row"><button class="btn primary" type="submit">Assign</button><button class="btn" type="submit" data-then-edit>Assign and customise</button></div>
  </form></div>`);
  document.body.append(back);
  const f = back.querySelector('form');
  const close = () => back.remove();
  back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-close]')) close(); });
  const info = () => {
    const c = store.getClient(f.elements.client.value), box = f.querySelector('[data-info]');
    if (!c) { box.innerHTML = ''; return; }
    const sc = screening(c);
    const avoid = routineExerciseIds(r).filter(id => sc.avoid.has(id)), caution = routineExerciseIds(r).filter(id => sc.caution.has(id));
    box.innerHTML = [
      c.programme ? `<div class="banner warn small">${esc(c.name)} is on <strong>${esc(c.programme.routine.name)}</strong>. Assigning replaces it (past sessions are kept).</div>` : '',
      sc.alerts.some(a => a.level === 'refer') ? `<div class="banner danger small">Screening needs attention before training: check ${esc(c.name.split(' ')[0])}'s file.</div>` : '',
      avoid.length ? `<div class="banner danger small"><strong>On the avoid list:</strong> ${esc(avoid.map(id => EX[id].name).join(', '))}. Swap these out when you plan each session.</div>` : '',
      caution.length ? `<div class="banner warn small"><strong>Use with caution:</strong> ${esc(caution.map(id => EX[id].name).join(', '))}.</div>` : '',
      !avoid.length && !caution.length ? '<div class="banner ok small">No exercises in this routine are flagged for this client.</div>' : '',
    ].join('');
  };
  f.elements.client.addEventListener('change', info); info();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const edit = !!e.submitter?.hasAttribute('data-then-edit');
    const id = f.elements.client.value; if (!id) { toast('Choose a client'); return; }
    store.updateClient(id, { programme: { routine: JSON.parse(JSON.stringify(r)), assigned: new Date().toISOString(), startIndex: +f.elements.start.value } });
    forClient = null; close(); toast(`${r.name} assigned`);
    if (edit) { openNext.client = id; location.hash = `#/clients/${id}/training`; } else location.hash = `#/clients/${id}/sessions`;
  });
}

/* ---------- Training methods reference ---------- */
function renderMethods(ctx, openId) {
  ctx.setTitle('Training Methods');
  ctx.setBack(false);
  const card = m => `<details class="method-card" id="m-${m.id}" ${m.id === openId ? 'open' : ''}>
    <summary><div class="grow"><div class="title">${esc(m.name)}</div><div class="sub">${esc(m.what)}</div></div><span class="tag">${esc(m.family || 'Programme')}</span></summary>
    <div class="method-body"><p><strong>Best for:</strong> ${esc(m.bestFor)}</p>
    ${m.failure ? '<p class="muted small">Takes sets to failure: not for clients with high blood pressure, heart conditions, pregnancy or under 18s.</p>' : m.fatiguing ? '<p class="muted small">Very fatiguing: experienced clients only, and sparingly.</p>' : ''}
    ${m.id === 'complex' ? '<p class="muted small">Involves jumping or explosive work: not for pregnancy, osteoporosis, joint replacements or knee problems.</p>' : ''}</div>
  </details>`;
  const cardioCard = m => { const ex = cardioSession(m.id, m.id === 'long' ? 45 : 30); return `<details class="method-card" id="m-c-${m.id}" ${'c-' + m.id === openId ? 'open' : ''}>
    <summary><div class="grow"><div class="title">${esc(m.name)}</div><div class="sub">${esc(m.what)}</div></div><span class="tag">${esc(LEVEL_LABEL[m.level] || m.level)}</span></summary>
    <div class="method-body"><p><strong>Best for:</strong> ${esc(m.bestFor)}</p>
    <p><strong>Intensity:</strong> RPE ${esc(m.rpe)} · about ${m.hr[0]}–${m.hr[1]}% of max heart rate · ${esc(m.talk.toLowerCase())}</p>
    <p><strong>Example (${ex.mins} min):</strong></p><ol class="cardio-steps">${ex.steps.map(st => `<li><strong>${esc(st.label)}:</strong> ${esc(st.text)}</li>`).join('')}</ol>
    <p class="muted small">${esc(m.cue)}</p>
    ${m.maximal ? '<p class="muted small">All-out: advanced clients only. Not for high blood pressure, heart conditions, diabetes, asthma, pregnancy, older adults or under 18s.</p>' : m.hard ? '<p class="muted small">Hard: intermediate and above. Not for pregnancy, heart conditions, gentle or low-capacity clients; build steady minutes first if BMI is 40+.</p>' : ''}</div>
  </details>`; };
  const intro = { beginner: 'Safe starting points for any client.', intermediate: 'For clients with a few months of consistent training.', advanced: 'Very fatiguing: experienced clients only, and sparingly.' };
  ctx.el.append(h(`<div class="stack">
    ${libraryTabs('methods')}
    <p class="muted small">How sets, reps and exercises are arranged. Each client gets a level and recommended methods from their experience, goal, schedule and health screen (Client → Training). Pick a method on a workout to fill in sets, reps, rest and pairings.</p>
    ${LEVELS.map(l => `<section class="card"><div class="sec-head"><h3>${LEVEL_LABEL[l]}</h3><span class="meta">${intro[l]}</span></div>
      <div class="method-list">${METHODS.filter(m => m.level === l).map(card).join('')}${l === 'intermediate' ? card({ id: 'split', ...SPLIT, family: 'Programme' }) : ''}</div></section>`).join('')}
    <section class="card" id="cardio"><div class="sec-head"><h3>Cardio</h3><span class="meta">Mostly easy, a little hard.</span></div>
      <p class="muted small">Plans keep about 80% of cardio easy (steady state, with fartlek for variety: moderate, with short surges) and add one or two harder sessions only for clients with the experience and a health screen that allows it. Interval reps build through a training block and halve in the deload week. Pick a structure on any cardio item in a workout; the steps scale to the minutes set.</p>
      <div class="method-list">${CARDIO_METHODS.map(cardioCard).join('')}</div></section>
    <section class="card" id="stretching"><div class="sec-head"><h3>Stretching</h3><span class="meta">Holds, PNF, MET and RI.</span></div>
      <p class="muted small">Pick one for any stretch in a workout's cool-down. Contraction-based methods (RI, MET, CR, CRAC) increase range faster than plain holds; they aren't used to push range in pregnancy, postnatally or with hypermobility. <a href="#/knowledge/programming/pnf-met">How they work</a>.</p>
      <div class="method-list">${STRETCH_ORDER.map(id => { const m = STRETCH_METHODS[id]; return `<details class="method-card" id="m-s-${id}" ${'s-' + id === openId ? 'open' : ''}>
        <summary><div class="grow"><div class="title">${esc(m.name)}</div><div class="sub">${esc(m.what)}</div></div><span class="tag">${m.partner ? 'Partner' : 'Solo'}</span></summary>
        <div class="method-body"><p><strong>Dose:</strong> ${esc(m.dose)}</p><p>${esc(m.cue)}</p>${m.partner ? `<p class="muted small">${esc(PARTNER_NOTE)}</p>` : ''}</div>
      </details>`; }).join('')}</div></section>
  </div>`));
  if (openId) ctx.el.querySelector('#m-' + openId)?.scrollIntoView({ block: 'center' });
}
