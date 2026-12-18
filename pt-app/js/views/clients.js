// Clients: list, step-by-step intake, and the client file.
//
// Routes
//   #/clients                         list
//   #/clients/new                     intake step 1 (details) for a new client
//   #/clients/:id/setup/:step         intake step (details → consent → lifestyle → health → goal → assessment)
//   #/clients/:id/edit/:step          edit one intake section later
//   #/clients/:id                     overview
//   #/clients/:id/goals               main goal and SMART goals
//   #/clients/:id/assessments         assessment history
//   #/clients/:id/assess[/:aid]       new / edit an assessment (tests recommended for the goal)
//   #/clients/:id/sessions/...        session reports (views/sessions.js)
//   #/clients/:id/progress/...        exercise progress (views/progress.js)
//   #/clients/:id/profile             details, consent, lifestyle, health
//   #/clients/:id/notes               quick notes
import { renderWeek } from './week.js';
import { blockInfo } from '../data/weekly.js';
import * as store from '../store.js';
import { STEPS, STEP_BY_ID, SCHEMAS, PARQ, parqAnyYes, lifestyleFlags } from '../data/intake.js';
import { GOALS, GOAL_BY_ID, TESTS, TEST_BY_ID, recommendTests, testDone, metricOf } from '../data/assessments.js';
import { screening, conditionIds, setupStatus, latestAssessment, planHold } from '../data/screening.js';
import { CONDITION_BY_ID } from '../data/considerations.js';
import { EXERCISES } from '../data/exercises.js';
import { METHODS, METHOD_BY_ID, LEVELS, LEVEL_LABEL, SPLIT, REP_STYLES, recommendMethods, levelOnly } from '../data/methods.js';
import { ROUTINES } from '../data/routines.js';
import { refreshProgramme } from '../data/programmes.js';
import { planCbm, progressions } from '../data/cbm.js';
import { syncStatus, onStatus } from '../sync.js';
import { renderSessions, nextProgrammeIndex } from './sessions.js';
import { editProgramme, openNext } from './progedit.js';
import { renderProgress } from './progress.js';
import { TYPES, shortDate, timeRange, eventTitle, ymd } from './calendar.js';
import { esc, h, chevron, toast, fmtDate, initials, ageFrom, confirmButton } from '../ui.js';
const holdNote = c => { const r = c.goal?.primary && !(c.programme && !c.programme.auto) ? planHold(c) : []; return r.length ? `<div class="banner warn small"><strong>Automatic plan on hold:</strong> ${esc(r.join('; '))}. Record screening and clearance on the <a class="link" href="#/clients/${c.id}/edit/health">health page</a> and it builds itself; until then you can plan sessions yourself or choose a library routine.</div>` : ''; };

const EX_NAME = Object.fromEntries(EXERCISES.map(e => [e.id, e.name]));
const todayStr = () => ymd(new Date());
const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return ymd(x); };
const goalLabel = c => GOAL_BY_ID[c.goal?.primary]?.label;

export function render(ctx) {
  const [id, section, ...rest] = ctx.params;
  if (!id) return renderList(ctx);
  if (id === 'new') return renderStep(ctx, null, 'details', 'setup');

  const client = store.getClient(id);
  if (!client) { ctx.setTitle('Not found'); ctx.el.append(h('<p class="empty">Client not found.</p>')); return; }
  if (section === 'setup' || section === 'edit') return renderStep(ctx, client, STEP_BY_ID[rest[0]] ? rest[0] : 'details', section);
  const fresh = refreshProgramme(client);
  if (fresh?.clear) Object.assign(client, store.updateClient(id, { programme: null }) || { programme: null });
  else if (fresh) Object.assign(client, store.updateClient(id, { programme: fresh }) || { programme: fresh });

  ctx.setTitle(client.name);
  ctx.el.append(fileTabs(client, section || 'overview'));
  const body = h('<div style="margin-top:16px"></div>');
  ctx.el.append(body);
  const sub = { ...ctx, el: body };
  switch (section || 'overview') {
    case 'overview': return renderOverview(sub, client);
    case 'goals': return renderGoals(sub, client);
    case 'assessments': return renderAssessments(sub, client);
    case 'assess': return renderAssessment(sub, client, rest[0], 'file');
    case 'sessions': return renderSessions(sub, client, rest);
    case 'week': return renderWeek(sub, client, rest);
    case 'progress': return renderProgress(sub, client, rest);
    case 'training': renderTraining(sub, client); if (rest[0] === 'ladders') requestAnimationFrame(() => body.querySelector('#ladders')?.scrollIntoView({ block: 'start' })); return;
    case 'profile': return renderProfile(sub, client);
    case 'notes': return renderNotes(sub, client);
    default: body.append(h('<p class="empty">Unknown section.</p>'));
  }
}

/* ================= List ================= */

function renderList(ctx) {
  ctx.setTitle('Clients');
  ctx.setAction(h(`<a class="btn primary sm" href="#/clients/new">+ New client</a>`));
  const clients = store.listClients();
  if (!clients.length) {
    ctx.el.append(h(`<div class="empty stack"><p>No clients yet.</p><a class="btn primary" href="#/clients/new">Add your first client</a></div>`), syncNote());
    return;
  }
  const root = h(`<div class="stack"><input class="search" type="search" placeholder="Search clients…" aria-label="Search clients"><ul class="list cols"></ul></div>`);
  ctx.el.append(root);
  const listEl = root.querySelector('.list');
  const draw = q => {
    listEl.innerHTML = clients.filter(c => c.name.toLowerCase().includes(q)).map(c => {
      const sc = screening(c), st = setupStatus(c), done = st.filter(s => s.done).length;
      const refer = sc.alerts.some(a => a.level === 'refer');
      return `<li><a href="#/clients/${c.id}">
        <span class="avatar">${esc(initials(c.name))}</span>
        <div class="grow">
          <div class="title">${esc(c.name)}</div>
          <div class="sub">${esc(goalLabel(c) || 'No goal yet')}${done < st.length ? ` · setup ${done}/${st.length}` : ''}</div>
        </div>
        ${refer ? '<span class="tag danger">Refer</span>' : ''}
        ${sc.conditions.length ? `<span class="tag warn" title="Special considerations">⚠ ${sc.conditions.length}</span>` : ''}
        ${chevron}
      </a></li>`;
    }).join('') || '<li class="empty">No clients match.</li>';
  };
  root.querySelector('.search').addEventListener('input', e => draw(e.target.value.trim().toLowerCase()));
  draw('');
  ctx.el.append(syncNote());
}

/** "Saved to your Claude account" / "on this device only", kept live. */
function syncNote() {
  const el = h('<p class="sync-note small" role="status"><span class="dot"></span><span class="txt"></span></p>');
  const paint = st => { el.dataset.mode = st.mode; el.querySelector('.txt').textContent = st.message; };
  paint(syncStatus());
  const off = onStatus(st => { if (!el.isConnected) return off(); paint(st); });
  return el;
}

/* ================= Client file tabs ================= */

function fileTabs(client, active) {
  const map = { assess: 'assessments' };
  const tabs = [['overview', 'Overview'], ['sessions', 'Sessions'], ['week', 'Week'], ['progress', 'Progress'], ['assessments', 'Assessments'], ['goals', 'Goals'], ['training', 'Training'], ['profile', 'Profile'], ['notes', 'Notes']];
  const el = h(`<nav class="seg" aria-label="Client sections">
    ${tabs.map(([id, label]) => `<a href="#/clients/${client.id}${id === 'overview' ? '' : '/' + id}" class="${id === (map[active] || active) ? 'active' : ''}">${label}</a>`).join('')}
  </nav>`);
  requestAnimationFrame(() => el.querySelector('.active')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
  return el;
}

/* ================= Intake steps ================= */

function stepper(client, current) {
  const st = client ? setupStatus(client) : STEPS.map(s => ({ ...s, done: false }));
  return `<ol class="stepper" aria-label="Client setup">${st.map((s, i) => {
    const cls = `${s.done ? 'done' : ''} ${s.id === current ? 'current' : ''}`;
    const inner = `<span class="n">${s.done && s.id !== current ? '✓' : i + 1}</span><span>${s.title}</span>`;
    return `<li class="${cls}">${client && s.id !== current ? `<a href="#/clients/${client.id}/setup/${s.id}">${inner}</a>` : `<span aria-current="${s.id === current ? 'step' : 'false'}">${inner}</span>`}</li>`;
  }).join('')}</ol>`;
}

function renderStep(ctx, client, stepId, mode) {
  const step = STEP_BY_ID[stepId], i = STEPS.indexOf(step);
  const setup = mode === 'setup';
  ctx.setTitle(client ? (setup ? `${client.name}: setup` : `Edit ${step.title.toLowerCase()}`) : 'New client');
  ctx.setBack(true);
  const head = h(`<div class="stack narrow">
    ${setup ? stepper(client, stepId) : ''}
    <div><h2 style="margin:0">${setup ? `${i + 1}. ` : ''}${esc(step.title)}</h2><p class="muted" style="margin:4px 0 0">${esc(step.blurb)}</p></div>
  </div>`);
  ctx.el.append(head);
  requestAnimationFrame(() => head.querySelector('.stepper .current')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
  if (stepId === 'assessment') return renderAssessment({ ...ctx }, client, null, 'setup');

  const next = STEPS[i + 1];
  const go = c => {
    if (!setup) { toast('Saved'); location.hash = `#/clients/${c.id}/${stepId === 'goal' ? 'goals' : 'profile'}`; return; }
    location.hash = `#/clients/${c.id}/setup/${next.id}`;
  };
  const footer = h(`<div class="step-foot narrow">
    ${setup && i > 0 ? `<a class="btn" href="#/clients/${client.id}/setup/${STEPS[i - 1].id}">Back</a>` : ''}
    <span class="grow"></span>
    ${setup && client ? `<a class="btn ghost" href="#/clients/${client.id}">Finish later</a>` : ''}
    <button type="button" class="btn primary" data-next>${setup ? 'Save and continue' : 'Save'}</button>
  </div>`);

  if (stepId === 'goal') {
    const g = goalStep(client, setup);
    ctx.el.append(g.el, footer);
    footer.querySelector('[data-next]').addEventListener('click', () => { if (g.save()) go(store.getClient(client.id)); });
    return;
  }

  const schema = SCHEMAS[stepId];
  const values = stepId === 'details' ? (client || {}) : (client?.[stepId]?.values || {});
  const form = buildForm(schema, client, values);
  ctx.el.append(form.el);
  if (stepId === 'health') ctx.el.append(h(`<p class="small muted narrow">Guidance only, not medical advice. Follow the client's healthcare team and work within your qualification.</p>`));
  ctx.el.append(footer);
  if (stepId === 'details' && client && !setup) {
    const del = h('<div class="narrow" style="margin-top:24px"><button type="button" class="btn danger block">Delete client</button></div>');
    ctx.el.append(del);
    confirmButton(del.querySelector('button'), `Tap again to permanently delete ${client.name}`, () => { store.deleteClient(client.id); location.replace('#/clients'); });
  }

  footer.querySelector('[data-next]').addEventListener('click', () => {
    const out = form.read();
    const missing = (schema.required || []).filter(id => form.visible(id) && !out[id]);
    if (missing.length) { toast(stepId === 'details' ? 'Name is required' : 'Please complete the required (*) items'); form.el.querySelector(`[data-f="${missing[0]}"] input, [data-f="${missing[0]}"] select`)?.focus(); return; }
    if (stepId === 'details') {
      out.name = out.name.trim();
      const c = client ? store.updateClient(client.id, out) : store.createClient(out);
      if (!client) { location.replace(`#/clients/${c.id}/setup/consent`); return; }
      return go(c);
    }
    if (stepId === 'health' && SCHEMAS.health.fields.some(f => f.type === 'yesno' && !out[f.id])) { toast('Please answer every PAR-Q question'); return; }
    go(store.saveSection(client.id, stepId, out));
  });
}

/* ---------- generic form builder ---------- */

const optVal = o => Array.isArray(o) ? o[0] : o;
const optLabel = o => Array.isArray(o) ? o[1] : o;

function fieldHtml(f, val, schema) {
  const req = schema.required?.includes(f.id) ? ' *' : '';
  const hint = f.hint ? `<div class="hint">${esc(f.hint)}</div>` : '';
  switch (f.type) {
    case 'heading': return `<div class="section-title">${esc(f.label)}</div>`;
    case 'info': return `<p class="muted small" style="margin:0">${esc(f.label)}</p>`;
    case 'yesno': return `<div class="question" role="group" aria-label="${esc(f.label)}"><div>${esc(f.label)}</div><div class="yn">
        <label><input type="radio" name="${f.id}" value="yes" ${val === 'yes' ? 'checked' : ''}>Yes</label>
        <label><input type="radio" name="${f.id}" value="no" ${val === 'no' ? 'checked' : ''}>No</label></div></div>`;
    case 'check': return `<label class="check"><input type="checkbox" name="${f.id}" ${val ? 'checked' : ''}><span>${esc(f.label)}${req}</span></label>`;
    case 'chips': return `<fieldset class="opt-group"><legend>${esc(f.label)}</legend><div class="opt-chips">${f.options.map(o => `<label><input type="checkbox" name="${f.key || f.id}" value="${esc(optVal(o))}" ${(val || []).includes(optVal(o)) ? 'checked' : ''}><span>${esc(optLabel(o))}</span></label>`).join('')}</div></fieldset>`;
    case 'textarea': return `<label class="field"><span>${esc(f.label)}${req}</span><textarea name="${f.id}" placeholder="${esc(f.placeholder || '')}">${esc(val)}</textarea>${hint}</label>`;
    case 'select': return `<label class="field"><span>${esc(f.label)}${req}</span><select name="${f.id}"><option value="">Select…</option>${f.options.map(o => `<option ${o === val ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${hint}</label>`;
    case 'signature': return `<div class="field"><span>${esc(f.label)}</span><canvas class="sig-pad" data-sig="${f.id}"></canvas>
        <div class="btn-row" style="margin-top:6px"><button type="button" class="btn sm" data-clear="${f.id}">Clear signature</button></div></div>`;
    default: return `<label class="field"><span>${esc(f.label)}${req}</span><input name="${f.id}" type="${f.type}" autocomplete="off"
        ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.step != null ? `step="${f.step}"` : ''}
        ${f.type === 'number' ? 'inputmode="decimal"' : ''} placeholder="${esc(f.placeholder || '')}" value="${esc(val)}">${hint}</label>`;
  }
}

function buildForm(schema, client, values) {
  const today = todayStr();
  const valOf = f => f.key ? values[f.key] : (values[f.id] ?? (f.default === 'today' ? today : ''));
  const form = h(`<form class="stack narrow" novalidate>
    ${schema.fields.map(f => `<div class="fwrap" data-f="${f.id}">${fieldHtml(f, valOf(f), schema)}</div>`).join('')}
  </form>`);
  form.addEventListener('submit', e => e.preventDefault());
  const pads = {};
  form.querySelectorAll('[data-sig]').forEach(cv => { pads[cv.dataset.sig] = signaturePad(cv, values[cv.dataset.sig]); });
  form.querySelectorAll('[data-clear]').forEach(b => b.addEventListener('click', () => pads[b.dataset.clear].clear()));

  const read = () => {
    const out = {};
    for (const f of schema.fields) {
      if (['heading', 'info'].includes(f.type)) continue;
      if (f.type === 'check') out[f.id] = form.elements.namedItem(f.id).checked;
      else if (f.type === 'signature') out[f.id] = pads[f.id].value();
      else if (f.type === 'yesno') out[f.id] = form.querySelector(`input[name="${f.id}"]:checked`)?.value || '';
      else if (f.type === 'chips') { const k = f.key || f.id; if (!(k in out)) out[k] = [...form.querySelectorAll(`input[name="${CSS.escape(k)}"]:checked`)].map(i => i.value); }
      else out[f.id] = (form.elements.namedItem(f.id)?.value ?? '').trim();
    }
    return out;
  };
  const refresh = () => {
    const v = read();
    for (const f of schema.fields) if (f.showIf) form.querySelector(`[data-f="${CSS.escape(f.id)}"]`).hidden = !f.showIf(v, client);
  };
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();
  return { el: form, read, visible: id => !form.querySelector(`[data-f="${CSS.escape(id)}"]`)?.hidden };
}

/* ---------- goal step ---------- */

function goalStep(client, setup) {
  const g = client.goal || {};
  const firstSmart = setup && !(client.smartGoals || []).length;
  const el = h(`<form class="stack narrow" novalidate>
    <fieldset class="opt-group"><legend>Main goal *</legend>
      <div class="goal-pick">${GOALS.map(x => `<label><input type="radio" name="primary" value="${x.id}" ${g.primary === x.id ? 'checked' : ''}><strong>${esc(x.label)}</strong><span>${esc(x.blurb)}</span></label>`).join('')}</div>
    </fieldset>
    <fieldset class="opt-group"><legend>Also interested in</legend>
      <div class="opt-chips" data-secondary>${GOALS.map(x => `<label data-goal="${x.id}"><input type="checkbox" name="secondary" value="${x.id}" ${(g.secondary || []).includes(x.id) ? 'checked' : ''}><span>${esc(x.label)}</span></label>`).join('')}</div>
    </fieldset>
    <label class="field"><span>In their words: what do they want?</span><textarea name="success" placeholder="e.g. Feel confident on holiday in August, fit back into my jeans">${esc(g.success)}</textarea></label>
    <label class="field"><span>Why does it matter to them?</span><textarea name="why" placeholder="The real reason keeps them going when motivation dips">${esc(g.why)}</textarea></label>
    <label class="field"><span>Timeframe</span><select name="timeframe"><option value="">Select…</option>${['4 weeks', '3 months', '6 months', '12 months', 'Ongoing'].map(o => `<option ${o === g.timeframe ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
    ${firstSmart ? `<div class="card stack" data-smart>
      <h3>First SMART goal <span class="muted small">optional</span></h3>
      <p class="small muted" style="margin:0">Specific, measurable, agreed, realistic, time-bound. You can add more later.</p>
      <label class="field"><span>Goal</span><input name="sTitle" autocomplete="off"></label>
      <div class="detail-grid">
        <label class="field"><span>Measured by</span><input name="sMeasure" autocomplete="off"></label>
        <label class="field"><span>By</span><input type="date" name="sDue"></label>
        <label class="field"><span>Now</span><input name="sBaseline" autocomplete="off" placeholder="starting point"></label>
        <label class="field"><span>Target</span><input name="sTarget" autocomplete="off"></label>
      </div>
      <label class="check"><input type="checkbox" name="sAgreed"><span>Agreed with the client</span></label>
    </div>` : ''}
  </form>`);
  el.addEventListener('submit', e => e.preventDefault());
  const f = el.elements;
  const sync = () => {
    const p = f.primary.value;
    el.querySelectorAll('[data-goal]').forEach(l => { l.hidden = l.dataset.goal === p; if (l.hidden) l.querySelector('input').checked = false; });
    if (firstSmart && GOAL_BY_ID[p]) {
      const s = GOAL_BY_ID[p].smart;
      f.sTitle.placeholder = 'e.g. ' + s.title;
      if (!f.sMeasure.dataset.touched) f.sMeasure.value = s.measure;
      if (!f.sDue.dataset.touched) f.sDue.value = addDays(todayStr(), s.days);
    }
  };
  if (firstSmart) ['sMeasure', 'sDue'].forEach(n => f[n].addEventListener('input', () => { f[n].dataset.touched = 1; }));
  el.addEventListener('change', e => { if (e.target.name === 'primary') sync(); });
  sync();
  return {
    el,
    save() {
      const primary = f.primary.value;
      if (!primary) { toast('Choose their main goal'); return false; }
      const secondary = [...el.querySelectorAll('input[name=secondary]:checked')].map(i => i.value);
      const patch = { goal: { primary, secondary, success: f.success.value.trim(), why: f.why.value.trim(), timeframe: f.timeframe.value, savedAt: new Date().toISOString() } };
      if (firstSmart && f.sTitle.value.trim()) {
        patch.smartGoals = [makeGoal({ title: f.sTitle.value.trim(), measure: f.sMeasure.value.trim(), due: f.sDue.value, baseline: f.sBaseline.value.trim(), target: f.sTarget.value.trim(), agreed: f.sAgreed.checked, relevant: patch.goal.why })];
      }
      store.updateClient(client.id, patch);
      return true;
    },
  };
}

/* ================= Assessment ================= */

const key = a => (a.date || '') + (a.created || a.savedAt || '');
const byDate = c => (c.assessments || []).slice().sort((a, b) => key(b).localeCompare(key(a)));
const badge = b => b ? `<span class="tag ${b.tone || ''}">${esc(b.text)}</span>` : '';
/** Live result on a test card: headline number + status badge. */
const liveResult = (t, v, c) => { const m = metricOf(t, v, c); return m ? `<span class="test-val">${esc(m.value)}<small>${esc(m.unit)}</small></span>${badge(m.badge)}` : ''; };
/** Hairline grid of metrics for an assessment (priority tests first). */
function metricsGrid(c, a, pri = [], { limit = 99, prev = null, wide = false } = {}) {
  const tests = TESTS.filter(t => testDone(t, a.values)).sort((x, y) => pri.includes(y.id) - pri.includes(x.id)).slice(0, limit);
  if (!tests.length) return '';
  return `<dl class="metrics ${wide ? 'wide' : ''}">${tests.map(t => {
    const m = metricOf(t, a.values, c), pm = prev && metricOf(t, prev.values, c);
    const d = pm && !isNaN(+m.value) && !isNaN(+pm.value) ? Math.round((+m.value - +pm.value) * 100) / 100 : null;
    return `<div class="metric"><dt>${esc(m.label)}</dt><dd><span class="v">${esc(m.value)}</span><span class="u">${esc(m.unit)}</span>${d ? `<span class="delta">${d > 0 ? '+' : '−'}${Math.abs(d)}</span>` : ''}</dd>${m.badge ? `<dd>${badge(m.badge)}</dd>` : ''}</div>`;
  }).join('')}</dl>`;
}

function renderAssessment(ctx, client, aid, mode) {
  const setup = mode === 'setup';
  const rec = (aid && (client.assessments || []).find(a => a.id === aid)) || null;
  const prev = byDate(client).filter(a => a !== rec && (!rec || key(a) < key(rec)))[0];
  const conds = conditionIds(client);
  const R = recommendTests(client, conds);
  const v = { ...(rec?.values || {}) };
  if (!rec && prev?.values.height) v.height = prev.values.height; // height rarely changes: carry it over
  if (!v.aeroTest) v.aeroTest = /Experienced/.test(client.lifestyle?.values?.experience || '') ? 'Cooper 12-minute run' : 'Rockport 1-mile walk';
  let id = rec?.id || null, date = rec?.date || todayStr();
  if (!setup) ctx.setBack(true);

  const fieldInput = (t, f) => {
    if (f.type === 'textarea') return `<label class="field full"><span>${esc(f.label)}</span><textarea data-k="${f.id}">${esc(v[f.id])}</textarea></label>`;
    if (f.options) return `<label class="field"><span>${esc(f.label)}</span><select data-k="${f.id}"><option value="">—</option>${f.options.map(o => `<option ${o === v[f.id] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    return `<label class="field" data-show="${t.id}:${f.id}"><span>${esc(f.label)}${f.unit ? ` <em class="unit">${esc(f.unit)}</em>` : ''}</span><input data-k="${f.id}" type="number" inputmode="decimal" step="${f.step || 'any'}" value="${esc(v[f.id])}"></label>`;
  };
  const prevLine = t => { if (!prev) return ''; const res = testDone(t, prev.values) && t.result(prev.values, client); return res ? `<div class="small muted">Last time (${esc(shortDate(prev.date))}): ${esc(res.text)}</div>` : ''; };
  const card = ({ test: t, notes }, kind) => `<article class="card test-card ${kind}" data-test="${t.id}">
    <div class="test-head">${kind === 'priority' ? '<span class="tag pri">Priority</span>' : ''}<h4>${esc(t.name)}</h4><span class="grow"></span><span class="test-res" data-res>${liveResult(t, v, client)}</span></div>
    <p class="small" style="margin:4px 0 0">${esc(t.why)}</p>
    ${notes.map(n => `<div class="banner warn small">${esc(n)}</div>`).join('')}
    <details class="how"><summary>How to test</summary><p class="small">${esc(t.how)}</p></details>
    <div class="test-fields">${t.fields.map(f => fieldInput(t, f)).join('')}</div>
    ${prevLine(t)}
  </article>`;

  const root = h(`<div class="stack narrow assess">
    ${setup ? '' : `<h2 style="margin:0">${rec ? 'Assessment' : 'New assessment'}</h2>`}
    ${R.goal ? `<div class="callout callout-key"><strong>Goal: ${esc(R.goal.label)}</strong><p>${esc(R.goal.why)}</p></div>`
      : `<div class="banner warn">No goal set yet, so these are general health checks. <a href="#/clients/${client.id}/${setup ? 'setup' : 'edit'}/goal">Set their goal</a> to get tests matched to it.</div>`}
    <label class="field" style="max-width:220px"><span>Date</span><input type="date" data-date value="${esc(date)}"></label>
    <div class="section-title">Priority${R.goal ? ` for ${esc(R.goal.label.toLowerCase())}` : ''}</div>
    ${R.priority.map(x => card(x, 'priority')).join('')}
    ${R.extra.length ? `<details class="test-group" ${R.extra.some(x => testDone(x.test, v)) ? 'open' : ''}><summary class="section-title">Also useful (${R.extra.length})</summary><div class="stack">${R.extra.map(x => card(x, 'extra')).join('')}</div></details>` : ''}
    ${R.others.length ? `<details class="test-group" ${R.others.some(x => testDone(x.test, v)) ? 'open' : ''}><summary class="section-title">Other tests (${R.others.length})</summary><div class="stack">${R.others.map(x => card(x, 'other')).join('')}</div></details>` : ''}
    ${R.setAside.length ? `<details class="test-group"><summary class="section-title">Not suitable for ${esc(client.name.split(' ')[0])} (${R.setAside.length})</summary>
      <ul class="ex-list">${R.setAside.map(x => `<li><strong>${esc(x.test.name)}</strong>: ${esc(x.reason)}</li>`).join('')}</ul></details>` : ''}
    <p class="small muted">Stop any test straight away for chest pain, dizziness, severe breathlessness or nausea.</p>
    <div class="step-foot">
      ${setup ? `<a class="btn" href="#/clients/${client.id}/setup/goal">Back</a>` : ''}
      <span class="grow"></span>
      ${!setup && rec ? '<button type="button" class="btn danger" data-del>Delete</button>' : ''}
      <button type="button" class="btn primary" data-done>${setup ? 'Finish setup' : 'Done'}</button>
    </div>
  </div>`);
  ctx.el.append(root);

  const showIfs = () => {
    for (const t of TESTS) for (const f of t.fields) if (f.showIf) root.querySelectorAll(`[data-show="${t.id}:${f.id}"]`).forEach(l => { l.hidden = !f.showIf(v); });
  };
  showIfs();
  let timer;
  const persist = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const values = Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x != null));
      if (!id && !TESTS.some(t => testDone(t, values))) return;
      const r = store.saveAssessment(client.id, { id, date, values, goal: client.goal?.primary || '' });
      if (!id) { id = r.id; if (!setup) history.replaceState(null, '', `#/clients/${client.id}/assess/${id}`); }
    }, 250);
  };
  root.addEventListener('input', e => {
    if (e.target.matches('[data-date]')) { date = e.target.value || todayStr(); persist(); return; }
    const k = e.target.dataset.k; if (!k) return;
    v[k] = e.target.value;
    root.querySelectorAll(`[data-k="${k}"]`).forEach(x => { if (x !== e.target) x.value = e.target.value; });
    showIfs();
    for (const cardEl of root.querySelectorAll('[data-test]')) {
      const t = TEST_BY_ID[cardEl.dataset.test];
      if (t.fields.some(f => f.id === k) || ['weight', 'height', 'waist'].includes(k)) cardEl.querySelector('[data-res]').innerHTML = liveResult(t, v, client);
    }
    persist();
  });
  root.addEventListener('change', e => { if (e.target.matches('select[data-k]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });
  root.querySelector('[data-done]').addEventListener('click', () => {
    clearTimeout(timer);
    const values = Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x != null));
    const any = TESTS.some(t => testDone(t, values));
    if (any || id) store.saveAssessment(client.id, { id, date, values, goal: client.goal?.primary || '' });
    if (setup) { toast(any ? 'Setup complete' : 'Setup saved: assessment still to do'); location.hash = `#/clients/${client.id}`; }
    else { if (any) toast('Assessment saved'); location.hash = `#/clients/${client.id}/assessments`; }
  });
  const del = root.querySelector('[data-del]');
  if (del) confirmButton(del, 'Tap again to delete', () => { store.deleteAssessment(client.id, id); location.hash = `#/clients/${client.id}/assessments`; });
}

function renderAssessments(ctx, client) {
  const list = byDate(client);
  const pri = recommendTests(client, conditionIds(client)).priority.map(x => x.test.id);
  const last = list[0];
  ctx.el.append(h(`<div class="stack narrow">
    <div class="sec-head"><h3>Assessments</h3>${last ? `<span class="meta">Re-test due ${esc(shortDate(addDays(last.date, 42)))}</span>` : ''}<span class="actions"><a class="btn primary sm" href="#/clients/${client.id}/assess">New assessment</a></span></div>
    ${list.length ? list.map((a, i) => `<a class="assess-card" href="#/clients/${client.id}/assess/${a.id}">
        <div class="rc-head"><strong>${esc(shortDate(a.date))}</strong><span class="muted small">${a.goal && GOAL_BY_ID[a.goal] ? esc(GOAL_BY_ID[a.goal].label) : ''}</span></div>
        ${metricsGrid(client, a, pri, { prev: list[i + 1], wide: true })}
      </a>`).join('') : `<div class="row-line"><span class="rl-body muted">No assessments yet.</span><a class="link" href="#/clients/${client.id}/assess">Start one</a></div>`}
  </div>`));
}

/* ================= Overview ================= */

function renderOverview(ctx, c) {
  const sc = screening(c), st = setupStatus(c), age = ageFrom(c.dob);
  const todo = st.filter(s => !s.done);
  const goal = GOAL_BY_ID[c.goal?.primary];
  const smart = (c.smartGoals || []).filter(g => g.status === 'Active');
  const list = byDate(c), last = list[0];
  const pri = recommendTests(c, conditionIds(c)).priority.map(x => x.test.id);
  const flags = lifestyleFlags(c.lifestyle?.values);
  const p = c.programme, nextI = p ? nextProgrammeIndex(c) : null, nextW = p ? p.routine.workouts[nextI] : null;
  const t = todayStr();
  const up = store.listEvents().filter(e => e.clientId === c.id && e.date >= t && e.status === 'Booked');
  const lastS = (c.sessions || []).filter(x => x.status === 'Completed').sort((a, b) => b.date.localeCompare(a.date))[0];
  const rec = recommendMethods(c), blk = blockInfo(c);
  const exList = (m, cls) => [...m.entries()].map(([id, why]) =>
    `<li><a href="#/exercises/${id}"><div class="grow"><div class="title">${esc(EX_NAME[id] || id)}</div><div class="sub">${esc([...new Set(why)].join(', '))}</div></div><span class="tag ${cls}">${cls === 'danger' ? 'Avoid' : 'Caution'}</span>${chevron}</a></li>`).join('');
  const bullets = items => `<ul class="ex-list">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  const line = (label, body, href, action) => `<div class="row-line"><span class="rl-label">${label}</span><span class="rl-body">${body}</span>${href ? `<a class="link" href="${href}">${action}</a>` : ''}</div>`;
  const refer = sc.alerts.filter(a => a.level === 'refer'), notes = sc.alerts.filter(a => a.level !== 'refer');

  // One primary action, chosen by where the client is.
  const cta = todo.length ? [`#/clients/${c.id}/setup/${todo[0].id}`, `Continue setup: ${todo[0].title}`]
    : p ? [`#/clients/${c.id}/sessions/new/programme`, `Plan ${nextW.name}`]
    : [`#/clients/${c.id}/sessions/new/workout`, 'Plan a workout'];
  const recent = p?.change && p.updated && (Date.now() - new Date(p.updated)) < 14 * 864e5;
  const healthBits = [sc.conditions.length && `${sc.conditions.length} condition${sc.conditions.length === 1 ? '' : 's'}`, sc.avoid.size && `${sc.avoid.size} to avoid`, sc.caution.size && `${sc.caution.size} with caution`, (flags.length + notes.length) && `${flags.length + notes.length} note${flags.length + notes.length === 1 ? '' : 's'}`].filter(Boolean);

  ctx.el.append(h(`<div class="overview ov">
    <header class="client-head">
      <span class="avatar">${esc(initials(c.name))}</span>
      <div class="grow"><h2>${esc(c.name)}</h2><div class="muted small">${[age != null && `${age}`, c.sex, goal?.label, LEVEL_LABEL[rec.level]].filter(Boolean).map(esc).join(' · ')}</div></div>
      <a class="btn primary cta" href="${cta[0]}">${esc(cta[1])}</a>
    </header>

    ${refer.map(a => `<div class="banner danger small"><strong>Before training:</strong> ${esc(a.text)}</div>`).join('')}

    ${todo.length ? `<section class="card">
      <div class="sec-head"><h3>Setup</h3><span class="meta">${st.length - todo.length} of ${st.length} done</span></div>
      ${stepper(c, null)}
    </section>` : ''}

    <div class="ov-grid">
      <div class="ov-col">
        <section class="card compact ov-next">
          <div class="sec-head"><h3>Next up</h3></div>
          ${up.length ? line('Booked', `<a href="#/calendar/event/${up[0].id}"><strong>${esc(shortDate(up[0].date))}</strong> · ${esc(up[0].start)}</a>${up.length > 1 ? ` <span class="muted">+${up.length - 1} more</span>` : ''}`, `#/calendar/book/${c.id}`, 'Book')
            : line('Booked', '<span class="muted">Nothing booked</span>', `#/calendar/book/${c.id}`, 'Book')}
          ${nextW ? line('Workout', `<strong>${esc(nextW.name)}</strong>${nextW.cardio ? ` <span class="muted">+ ${esc(nextW.cardio.mins)} min cardio</span>` : ''}`, `#/clients/${c.id}/sessions/new/programme`, 'Plan') : ''}
          ${blk.week ? line('Block', blk.deload ? '<strong>Deload week</strong> <span class="muted">· keep it light</span>' : `Week ${blk.week} of ${blk.length}`, `#/clients/${c.id}/week`, 'Week') : ''}
          ${lastS ? line('Last', `<a href="#/clients/${c.id}/sessions/${lastS.id}">${esc(shortDate(lastS.date))} · ${lastS.kind === 'workout' ? esc(lastS.title || 'Workout') : 'Catch-up'}</a>${lastS.report?.rpe ? ` <span class="muted">· RPE ${esc(lastS.report.rpe)}</span>` : ''}`, `#/clients/${c.id}/sessions`, 'All') : ''}
          ${(() => { const pr = progressions(c), up2 = pr.filter(x => x.status === 'ready').length, dn = pr.filter(x => x.status === 'struggling').length;
            return up2 || dn ? line('Progress', [up2 && `<strong>${up2}</strong> ready to move up`, dn && `<span class="warn-t">${dn} to step down</span>`].filter(Boolean).join(' · '), `#/clients/${c.id}/training/ladders`, 'View') : ''; })()}
          ${lastS?.report?.next ? `<p class="small ov-note"><strong>Next time:</strong> ${esc(lastS.report.next)}</p>` : ''}
        </section>

        <section class="card ov-plan">
          <div class="sec-head"><h3>Weekly plan</h3>${p ? `<span class="tag ${p.auto ? 'ok' : ''}">${p.auto ? 'Automatic' : 'From library'}</span>` : ''}
            <span class="actions"><a class="link quiet" href="#/clients/${c.id}/training">${p ? 'Details' : 'Set up'}</a></span></div>
          ${p ? `<p class="ov-plan-name"><strong>${esc(p.routine.name)}</strong></p>
            ${recent ? `<div class="banner ok small">${esc(p.change)}</div>` : ''}
            <ol class="ov-week">${p.routine.workouts.map((w, i) => `<li class="${i === nextI ? 'next' : ''}"><span class="ov-day">${esc(w.name)}</span>
              <span class="ov-tags">${w.cardio && !w.cardioDay ? `<span class="tag">+${esc(w.cardio.mins)} min cardio</span>` : ''}${p.auto || w.solo ? `<span class="tag ${w.solo ? '' : 'ok'}">${w.solo ? 'Own' : 'With you'}</span>` : ''}</span></li>`).join('')}</ol>
            ${p.routine.why ? `<details class="ex-more"><summary class="small link">Why this plan</summary><ul class="ex-list small">${p.routine.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></details>` : ''}`
            : `${holdNote(c)}<p class="muted" style="margin:0">${goal ? 'No programme yet.' : 'Set a goal and the weekly plan builds itself.'} <a class="link" href="#/routines/for/${c.id}">Choose from library</a></p>`}
          <p class="small muted ov-approach">${esc(METHOD_BY_ID[rec.default].name)} · main lifts ${esc(rec.plan.main.sets)} × ${esc(rec.plan.main.reps)}, rest ${esc(rec.plan.main.rest)}</p>
        </section>
      </div>

      <div class="ov-col">
        <section class="card">
          <div class="sec-head"><h3>Goal</h3><span class="actions"><a class="link quiet" href="#/clients/${c.id}/goals">${goal ? 'Edit' : 'Set goal'}</a></span></div>
          ${goal ? `<div class="goal-line"><strong>${esc(goal.label)}</strong>${c.goal.success ? `<span class="quote">“${esc(c.goal.success)}”</span>` : ''}</div>
            ${smart.length ? `<ul class="rows" style="margin-top:10px">${smart.slice(0, 2).map(g => `<li><span class="r-main">${esc(g.title)}</span><span class="r-side">${g.due ? esc(shortDate(g.due)) : ''}</span></li>`).join('')}</ul>${smart.length > 2 ? `<a class="small link" href="#/clients/${c.id}/goals">+${smart.length - 2} more</a>` : ''}` : ''}`
            : '<p class="muted" style="margin:0">Not set yet.</p>'}
        </section>

        <section class="card">
          <div class="sec-head"><h3>Latest results</h3>${last ? `<span class="meta">${esc(shortDate(last.date))}</span>` : ''}
            <span class="actions">${last ? `<a class="link quiet" href="#/clients/${c.id}/assessments">All</a>` : ''}<a class="link" href="#/clients/${c.id}/assess">New</a></span></div>
          ${last ? `${metricsGrid(c, last, pri, { limit: 4, prev: list[1] })}
            <p class="muted small" style="margin:8px 0 0">Re-test due ${esc(shortDate(addDays(last.date, 42)))}</p>`
            : `<p class="muted" style="margin:0">No assessment yet${goal ? `: tests are ready for ${esc(goal.label.toLowerCase())}` : ''}.</p>`}
        </section>
      </div>
    </div>

    ${healthBits.length ? `<section class="card ov-health"><details>
      <summary class="sec-head"><h3>Health &amp; safety</h3><span class="meta">${esc(healthBits.join(' · '))}</span></summary>
      <div class="stack" style="margin-top:12px">
        ${notes.map(a => `<div class="banner warn small">${esc(a.text)}</div>`).join('')}
        ${sc.conditions.map(x => `<details class="consider-item">
          <summary><strong>${esc(x.label)}</strong> <span class="tag ${x.level === 'refer' || x.clinical ? 'danger' : 'warn'}">${x.clinical ? 'Outside Level 3 scope' : x.level === 'refer' ? 'Medical input' : 'Caution'}</span></summary>
          ${x.clinical ? `<p class="small muted">Background for awareness only. Train them to the plan agreed with their healthcare team${c.health?.values?.teamGuidance ? `: <em>${esc(c.health.values.teamGuidance)}</em>` : ' (record it on the health page)'}.</p>` : ''}
          ${x.avoid.length ? `<h4>Avoid</h4>${bullets(x.avoid)}` : ''}
          ${x.modify.length ? `<h4>Modify</h4>${bullets(x.modify)}` : ''}
          ${x.monitor.length ? `<h4>Monitor</h4>${bullets(x.monitor)}` : ''}
          ${x.refer ? `<h4>Refer / consent</h4><p>${esc(x.refer)}</p>` : ''}
        </details>`).join('')}
        ${sc.avoid.size ? `<details class="ex-more"><summary class="small"><strong>Avoid</strong> · ${sc.avoid.size} exercises</summary><ul class="list">${exList(sc.avoid, 'danger')}</ul></details>` : ''}
        ${sc.caution.size ? `<details class="ex-more"><summary class="small"><strong>Use with caution</strong> · ${sc.caution.size} exercises</summary><ul class="list">${exList(sc.caution, 'warn')}</ul></details>` : ''}
        ${flags.length ? `<div><h4 style="margin:4px 0">Lifestyle</h4>${bullets(flags)}</div>` : ''}
        <p class="small muted" style="margin:0">Guidance only, not medical advice. <a class="link" href="#/clients/${c.id}/edit/health">Edit health</a></p>
      </div>
    </details></section>` : ''}
  </div>`));
}

/* ================= Goals ================= */

const termFor = due => { if (!due) return 'Short term'; const d = (new Date(due) - new Date()) / 864e5; return d <= 42 ? 'Short term' : d <= 200 ? 'Medium term' : 'Long term'; };
const makeGoal = d => ({ status: 'Active', created: new Date().toISOString(), id: store.newId(), ...d, term: termFor(d.due) });

function renderGoals(ctx, client) {
  const g = client.goal, goal = GOAL_BY_ID[g?.primary];
  const wrap = h(`<div class="stack narrow">
    <section class="card stack">
      <div class="rc-head"><h3>Main goal</h3><a class="link quiet" href="#/clients/${client.id}/edit/goal">Edit</a></div>
      ${goal ? `<p style="margin:0"><strong>${esc(goal.label)}</strong>${g.secondary?.length ? ` <span class="muted">· also ${esc(g.secondary.map(x => GOAL_BY_ID[x]?.label.toLowerCase()).filter(Boolean).join(', '))}</span>` : ''}</p>
        <dl class="kv small">
          ${g.success ? `<dt>Wants</dt><dd>${esc(g.success)}</dd>` : ''}
          ${g.why ? `<dt>Why</dt><dd>${esc(g.why)}</dd>` : ''}
          ${g.timeframe ? `<dt>Timeframe</dt><dd>${esc(g.timeframe)}</dd>` : ''}
        </dl>` : `<p class="muted" style="margin:0">Not set yet.</p>`}
    </section>
    <div class="section-title">SMART goals</div>
    <div data-goals class="stack"></div>
    <button type="button" class="btn primary" data-add>+ Add a SMART goal</button>
    <div data-editor></div>
  </div>`);
  ctx.el.append(wrap);
  const list = wrap.querySelector('[data-goals]'), editor = wrap.querySelector('[data-editor]');
  const save = goals => { store.updateClient(client.id, { smartGoals: goals }); draw(); };
  const draw = () => {
    const goals = store.getClient(client.id).smartGoals || [];
    list.innerHTML = goals.length ? goals.map(x => `<article class="card goal ${x.status !== 'Active' ? 'goal-closed' : ''}">
      <div class="goal-head"><strong>${esc(x.title)}</strong><span class="tag">${esc(x.term)}</span><span class="tag ${x.status === 'Achieved' ? 'ok' : x.status === 'Active' ? '' : 'warn'}">${esc(x.status)}</span></div>
      <dl class="kv small">
        ${x.measure ? `<dt>Measure</dt><dd>${esc(x.measure)}${x.baseline ? ` · now ${esc(x.baseline)}` : ''}${x.target ? ` · target ${esc(x.target)}` : ''}</dd>` : ''}
        ${x.due ? `<dt>By</dt><dd>${fmtDate(x.due)}</dd>` : ''}
        ${x.agreed ? '<dt>Agreed</dt><dd>Yes</dd>' : ''}
        ${x.notes ? `<dt>Review</dt><dd>${esc(x.notes)}</dd>` : ''}
      </dl>
      <div class="btn-row" style="margin-top:8px">
        <button type="button" class="btn sm" data-edit="${x.id}">Edit</button>
        ${x.status === 'Active' ? `<button type="button" class="btn sm" data-done="${x.id}">Mark achieved</button>` : ''}
        <button type="button" class="btn sm danger" data-del="${x.id}">Delete</button>
      </div>
    </article>`).join('') : '<p class="muted small">None yet.</p>';
    list.querySelectorAll('[data-del]').forEach(b => confirmButton(b, 'Tap again to delete', () => save(goals.filter(x => x.id !== b.dataset.del))));
  };
  list.addEventListener('click', e => {
    const goals = store.getClient(client.id).smartGoals || [];
    const ed = e.target.closest('[data-edit]'), dn = e.target.closest('[data-done]');
    if (ed) openEditor(goals.find(x => x.id === ed.dataset.edit));
    if (dn) { save(goals.map(x => x.id === dn.dataset.done ? { ...x, status: 'Achieved', achievedAt: new Date().toISOString() } : x)); toast('Goal achieved: celebrate it!'); }
  });
  wrap.querySelector('[data-add]').addEventListener('click', () => openEditor(null));

  function openEditor(x) {
    const s = goal?.smart;
    const d = x || { status: 'Active', measure: s?.measure || '', due: addDays(todayStr(), s?.days || 56) };
    editor.innerHTML = '';
    const f = h(`<form class="card stack goal-editor" novalidate>
      <h3>${x ? 'Edit goal' : 'New SMART goal'}</h3>
      <label class="field"><span>Goal *</span><input name="title" autocomplete="off" value="${esc(d.title)}" placeholder="${esc(s ? 'e.g. ' + s.title : 'e.g. Walk 5 km without stopping')}"></label>
      <div class="detail-grid">
        <label class="field"><span>Measured by</span><input name="measure" value="${esc(d.measure)}"></label>
        <label class="field"><span>By</span><input type="date" name="due" value="${esc(d.due)}"></label>
        <label class="field"><span>Now</span><input name="baseline" value="${esc(d.baseline)}"></label>
        <label class="field"><span>Target</span><input name="target" value="${esc(d.target)}"></label>
      </div>
      <label class="check"><input type="checkbox" name="agreed" ${d.agreed ? 'checked' : ''}><span>Agreed with the client</span></label>
      ${x ? `<label class="field"><span>Status</span><select name="status">${['Active', 'Achieved', 'Revised', 'Not achieved'].map(o => `<option ${o === d.status ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
        <label class="field"><span>Review notes</span><textarea name="notes">${esc(d.notes)}</textarea></label>` : ''}
      <div class="btn-row"><button class="btn primary" type="submit">Save goal</button><button class="btn" type="button" data-cancel>Cancel</button></div>
    </form>`);
    editor.append(f);
    f.querySelector('[data-cancel]').addEventListener('click', () => { editor.innerHTML = ''; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const o = Object.fromEntries(new FormData(f)); o.agreed = f.elements.agreed.checked; o.title = o.title.trim();
      if (!o.title) { toast('Give the goal a one-line title'); return; }
      const goals = store.getClient(client.id).smartGoals || [];
      save(x ? goals.map(y => y.id === x.id ? { ...y, ...o, term: termFor(o.due) } : y) : [...goals, makeGoal(o)]);
      editor.innerHTML = ''; toast('Goal saved');
    });
    f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  draw();
}

/* ================= Profile ================= */

function renderProfile(ctx, c) {
  const L = c.lifestyle?.values || {}, H = c.health?.values || {}, C = c.consent;
  const row = (k, v) => v && (!Array.isArray(v) || v.length) ? `<dt>${esc(k)}</dt><dd>${esc(Array.isArray(v) ? v.join(', ') : v)}</dd>` : '';
  const yes = PARQ.map((q, i) => H['q' + (i + 1)] === 'yes' ? q : null).filter(Boolean);
  const card = (step, title, body) => `<section class="card stack"><div class="rc-head"><h3>${title}</h3><a class="link quiet" href="#/clients/${c.id}/edit/${step}">Edit</a></div>${body}</section>`;
  ctx.el.append(h(`<div class="stack narrow">
    ${card('details', 'Details', `<dl class="kv">${row('Date of birth', c.dob && `${fmtDate(c.dob)} (${ageFrom(c.dob)})`)}${row('Sex', c.sex)}${c.phone ? `<dt>Phone</dt><dd><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></dd>` : ''}${row('Email', c.email)}${row('Emergency', c.emergency)}${row('GP', c.gp)}</dl>`)}
    ${card('consent', 'Consent', C ? `<p style="margin:0">Signed by ${esc(C.values.signedName || c.name)} on ${fmtDate(C.values.date || C.savedAt)}.${C.values.photos ? ' Photos OK.' : ''}${C.values.messages ? ' Messages OK.' : ''}</p>` : '<p class="muted" style="margin:0">Not signed yet.</p>')}
    ${card('health', 'Health', c.health ? `<dl class="kv">
        <dt>PAR-Q</dt><dd>${yes.length ? `<strong>${yes.length} “Yes”</strong>: ${esc(yes.join(' · '))}` : 'All “No”'}</dd>
        ${yes.length ? row('Clearance', H.parqClearance || 'Not recorded') : ''}${row('Details', H.parqDetails)}${row('Medication', H.meds)}
        ${row('Considerations', (H.conditions || []).map(id => CONDITION_BY_ID[id]?.label).filter(Boolean))}${row('Notes', H.condDetails)}
      </dl>` : '<p class="muted" style="margin:0">Not done yet.</p>')}
    ${card('lifestyle', 'Lifestyle', c.lifestyle ? `<dl class="kv">${row('Occupation', [L.occupation, L.day].filter(Boolean).join(' · '))}${row('Movement', L.steps)}${row('Sleep', L.sleep && L.sleep + ' h')}${row('Stress', L.stress && L.stress + '/10')}
        ${row('Experience', L.experience)}${row('Currently', L.current)}${row('Injuries', L.injuries)}${row('Enjoys', L.prefs)}${row('Dislikes', L.dislikes)}
        ${row('Availability', [L.days && L.days + ' days a week', L.length].filter(Boolean).join(' · '))}${row('Barriers', L.barriers)}</dl>
        ${lifestyleFlags(L).map(f => `<div class="banner warn small">${esc(f)}</div>`).join('')}` : '<p class="muted" style="margin:0">Not done yet.</p>')}
  </div>`));
}

/* ================= Training approach ================= */

function renderTraining(ctx, c) {
  const rec = recommendMethods(c);
  const t = c.training || {};
  const ROUT = Object.fromEntries(ROUTINES.map(r => [r.id, r]));
  const recIds = new Set(rec.recommended.map(x => x.method.id));
  const goal = GOAL_BY_ID[c.goal?.primary];
  const mRow = (m, side) => `<li><a href="#/routines/methods/${m.id}"><div class="grow"><div class="title">${esc(m.name)}</div><div class="sub">${side}</div></div>
    <span class="tag">${LEVEL_LABEL[m.level]}</span>${chevron}</a></li>`;
  const others = METHODS.filter(m => !recIds.has(m.id) && !rec.notAdvised.has(m.id));
  const p = c.programme, nextI = p ? nextProgrammeIndex(c) : null;
  const exLine = it => `<li><span class="r-main">${esc(EX_NAME[it.ex] || it.ex)}</span><span class="r-side tnum">${esc(it.sets)} × ${esc(it.reps)}${it.rest ? ` · ${esc(it.rest)}` : ''}</span></li>`;
  ctx.el.append(h(`<div class="stack narrow training">
    <section class="card prog-card">
      <div class="sec-head"><h3>Programme</h3>${p ? `<span class="tag ${p.auto ? 'ok' : ''}">${p.auto ? 'Automatic' : p.routine.edited ? 'Customised' : 'From library'}</span><button type="button" class="btn sm primary" data-edit-prog>Customise</button>` : ''}</div>
      ${p ? `<p style="margin:0 0 4px"><strong>${esc(p.routine.name)}</strong> <span class="muted small">· ${esc(p.routine.frequency || '')}</span></p>
        ${p.auto ? `<ul class="ex-list small">${p.routine.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
          <p class="small muted" style="margin:4px 0 8px">Rebuilt automatically when their goals, days, level, health or assessment change. Days a week and sessions with you are on the <a class="link" href="#/clients/${c.id}/edit/lifestyle">lifestyle</a> page.</p>` : `<p class="small muted">${esc(p.routine.description || '')}</p>`}
        ${p.change ? `<div class="banner ok small">${esc(p.change)}</div>` : ''}
        <div class="stack prog-days">${p.routine.workouts.map((w, i) => `<details class="prog-day" ${i === nextI ? 'open' : ''}>
          <summary><span class="grow"><strong>${esc(w.name)}</strong>${i === nextI ? ' <span class="muted small">· next</span>' : ''}</span>
            ${w.cardio && !w.cardioDay ? `<span class="tag">+${esc(w.cardio.mins)} min cardio</span>` : ''}${p.auto || w.solo ? `<span class="tag ${w.solo ? '' : 'ok'}">${w.solo ? 'On their own' : 'With you'}</span>` : ''}</summary>
          ${w.note ? `<p class="small muted" style="margin:0 0 6px">${esc(w.note)}</p>` : ''}
          ${w.groups.length ? `<ul class="rows">${w.groups.flatMap(g => g.items.filter(it => !it.optional)).map(exLine).join('')}</ul>` : ''}
          ${w.cardio ? `<p class="small" style="margin:6px 0 0"><strong>Cardio ${esc(w.cardio.mins)} min:</strong> ${esc(w.cardio.how)}</p>` : ''}
          ${w.cbm ? `<p class="small muted" style="margin:6px 0 0">Plus ${esc(Object.entries(w.cbm).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(', '))}, chosen when the session is planned.</p>` : ''}
          <div class="btn-row" style="margin-top:8px"><a class="btn sm ${i === nextI ? 'primary' : ''}" href="#/clients/${c.id}/sessions/new/programme/${i}">Plan this workout</a></div>
        </details>`).join('')}</div>
        ${p.routine.ownCardio ? `<p class="small" style="margin:8px 0 0"><strong>Cardio on their own:</strong> ${esc(p.routine.ownCardio.how)}. Log them as a session with a cardio item so they count on the Week and Progress pages.</p>` : ''}`
        : `${holdNote(c)}<p class="muted" style="margin:0">${c.goal?.primary ? 'No programme.' : 'Set a goal and a programme is built automatically.'}</p>`}
      <div class="btn-row" style="margin-top:10px">
        ${p ? '<button type="button" class="btn sm" data-edit-prog>Customise this programme</button>' : ''}
        ${p && !p.auto && c.goal?.primary ? '<button type="button" class="btn sm" data-auto-prog>Use the automatic plan</button>' : ''}
        <a class="btn sm" href="#/routines/for/${c.id}">${p ? 'Choose from library instead' : 'Choose from library'}</a>
      </div>
    </section>
    ${(() => { const pr = progressions(c), plan = planCbm(c);
      const st = { ready: '<span class="tag ok">Ready to move up</span>', struggling: '<span class="tag warn">Step down</span>', building: '' };
      return `<section class="card" id="ladders">
        <div class="sec-head"><h3>Core, balance &amp; mobility</h3>${plan.summary ? `<span class="meta">${esc(plan.summary)} a session</span>` : ''}</div>
        <ul class="ex-list small">${plan.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
        ${pr.length ? `<div class="lad-list">${pr.map(x => `<div class="lad-row">
            <div class="lad-top"><span class="lad-k">${esc(x.label)}</span>${st[x.status]}</div>
            <div class="lad-steps" aria-label="Step ${x.step} of ${x.of}">${Array.from({ length: x.of }, (_, i) => `<span class="${i + 1 < x.step ? 'done' : i + 1 === x.step ? 'on' : ''}"></span>`).join('')}</div>
            <div><a href="#/exercises/${x.ex.id}"><strong>${esc(x.ex.name)}</strong></a> <span class="muted small">· step ${x.step} of ${x.of} · last ${esc(shortDate(x.last.date))}: ${esc(/\d\s*s\b/.test(x.last.planned.reps || '') ? x.last.sets.map(z => z.reps + ' s').join(', ') : /\d\s*m\b/.test(x.last.planned.reps || '') ? x.last.sets.map(z => z.reps + ' m').join(', ') : x.last.summary)}</span></div>
            <div class="small muted">${esc(x.hint.text)}</div></div>`).join('')}</div>`
          : '<p class="small muted" style="margin:8px 0 0">No core, balance or mobility work logged yet. Once it is, each progression ladder shows here with the next step.</p>'}
      </section>`; })()}
    <section class="card">
      <div class="sec-head"><h3>Level</h3></div>
      <div class="detail-grid">
        <label class="field"><span>Training level</span><select data-t="level">
          <option value="">Automatic: ${esc(LEVEL_LABEL[rec.auto])}${rec.auto !== rec.level && !t.level ? ` → ${esc(LEVEL_LABEL[rec.level])}` : ''}</option>
          ${LEVELS.map(l => `<option value="${l}" ${t.level === l ? 'selected' : ''}>${LEVEL_LABEL[l]}</option>`).join('')}</select></label>
        <label class="field"><span>Default method for new workouts</span><select data-t="method">
          <option value="">Automatic: ${esc(rec.recommended[0]?.method.name || 'Multiple (straight) sets')}</option>
          ${METHODS.map(m => `<option value="${m.id}" ${t.method === m.id ? 'selected' : ''} ${rec.notAdvised.has(m.id) && !levelOnly(rec.notAdvised.get(m.id)) && t.method !== m.id ? 'disabled' : ''}>${esc(m.name)}${levelOnly(rec.notAdvised.get(m.id)) ? ` · ⚠ ${esc(rec.notAdvised.get(m.id).toLowerCase())}` : rec.notAdvised.has(m.id) ? ' · not advised' : ''}</option>`).join('')}</select></label>
      </div>
      <ul class="ex-list small">${rec.levelWhy.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    </section>

    <section class="card">
      <div class="sec-head"><h3>Goal plan</h3><span class="meta">${goal ? esc(goal.label) : 'No goal set'}${rec.plan.side.length ? ' + ' + esc(rec.plan.side.map(x => GOAL_BY_ID[x]?.label.toLowerCase()).join(', ')) : ''}</span></div>
      <div class="gp-rows">${[rec.plan.top && ['First main lift', rec.plan.top, rec.plan.top.style], ['Main lifts', rec.plan.main, rec.plan.style], ['Accessories', rec.plan.acc, rec.plan.accStyle]].filter(Boolean).map(([k, d, st]) =>
        `<div class="gp-row"><span class="gp-k">${k}</span><span><span class="tnum">${esc(d.sets)} × ${esc(d.reps)}</span> <span class="muted">· rest ${esc(d.rest)}</span></span><span class="tag" title="${esc(REP_STYLES[st].cue)}">${esc(REP_STYLES[st].name)}</span></div>`).join('')}</div>
      <p class="muted small" style="margin:8px 0 0">${esc(rec.plan.why)} ${goal ? '' : `<a class="link" href="#/clients/${c.id}/goals">Set a goal</a> to tailor it.`}</p>
      ${rec.plan.notes.length || rec.plan.finisher ? `<ul class="gp-notes small">${[...rec.plan.notes, rec.plan.finisher].filter(Boolean).map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <details class="ex-more" style="margin-top:8px"><summary class="small link">Rep styles explained</summary><ul class="rows">${Object.values(REP_STYLES).map(x => `<li><span class="r-main">${esc(x.name)}</span><span class="r-side muted">${esc(x.cue)}</span></li>`).join('')}</ul></details>
    </section>

    <section class="card">
      <div class="sec-head"><h3>Recommended methods</h3><span class="meta">best first</span></div>
      <ul class="list">${rec.recommended.map(({ method: m, reason }) => mRow(m, `${m.id === rec.default ? '<span class="tag ok">Default</span> ' : ''}${esc(reason)}`)).join('')}</ul>
    </section>

    ${rec.notAdvised.size ? `<section class="card"><details class="ex-more"><summary class="sec-head"><h3>Not advised</h3><span class="meta">${rec.notAdvised.size} methods</span></summary>
      <ul class="list">${[...rec.notAdvised].map(([id, why]) => mRow(METHOD_BY_ID[id], esc(why))).join('')}</ul></details></section>` : ''}
    ${others.length ? `<section class="card"><details class="ex-more"><summary class="sec-head"><h3>Also possible</h3><span class="meta">${others.length} methods</span></summary>
      <ul class="list">${others.map(m => mRow(m, esc(m.what))).join('')}</ul></details></section>` : ''}
  </div>`));
  ctx.el.querySelectorAll('[data-edit-prog]').forEach(b => b.addEventListener('click', () => {
    const sec = ctx.el.querySelector('.prog-card');
    editProgramme(sec, store.getClient(c.id), () => ctx.rerender());
    sec.scrollIntoView({ block: 'start' });
  }));
  if (openNext.client === c.id) { openNext.client = null; ctx.el.querySelector('[data-edit-prog]')?.click(); }
  ctx.el.querySelector('[data-auto-prog]')?.addEventListener('click', () => {
    store.updateClient(c.id, { programme: null }); toast('Automatic plan on'); ctx.rerender();
  });
  ctx.el.querySelectorAll('[data-t]').forEach(sel => sel.addEventListener('change', () => {
    const cur = store.getClient(c.id).training || {};
    store.updateClient(c.id, { training: { ...cur, [sel.dataset.t]: sel.value } });
    toast('Saved'); ctx.rerender();
  }));
}

/* ================= Notes ================= */

function renderNotes(ctx, client) {
  const form = h(`<form class="stack narrow">
    <label class="field"><span>New note</span><textarea name="text" placeholder="Anything worth remembering: changes in health, preferences, life events"></textarea></label>
    <button class="btn primary block" type="submit">Add note</button>
  </form>`);
  const list = h('<div class="stack narrow" style="margin-top:16px"></div>');
  ctx.el.append(form, list);
  const draw = () => {
    const c = store.getClient(client.id);
    list.innerHTML = c.notes?.length ? c.notes.map(n => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <span class="muted small">${fmtDate(n.at)}</span>
          <button type="button" class="btn sm danger" data-del="${n.id}" aria-label="Delete note">Delete</button>
        </div>
        <p style="margin:6px 0 0;white-space:pre-wrap">${esc(n.text)}</p>
      </div>`).join('') : '<p class="empty">No notes yet.</p>';
    list.querySelectorAll('[data-del]').forEach(b => confirmButton(b, 'Tap again to delete', () => { store.deleteNote(client.id, b.dataset.del); draw(); }));
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = form.elements.text.value.trim(); if (!text) return;
    store.addNote(client.id, text); form.reset(); draw();
  });
  draw();
}

/* ================= Signature pad ================= */

function signaturePad(canvas, initial) {
  const ctx = canvas.getContext('2d');
  let drawing = false, dirty = false;
  const fit = () => {
    const r = canvas.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    canvas.width = r.width * d; canvas.height = r.height * d;
    ctx.scale(d, d); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = getComputedStyle(document.body).color;
  };
  requestAnimationFrame(() => {
    fit();
    if (initial) { const img = new Image(); img.onload = () => { const r = canvas.getBoundingClientRect(); ctx.drawImage(img, 0, 0, r.width, r.height); dirty = true; }; img.src = initial; }
  });
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => { drawing = true; dirty = true; canvas.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
  canvas.addEventListener('pointermove', e => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
  const end = () => { drawing = false; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  return { clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false; }, value: () => dirty ? canvas.toDataURL('image/png') : '' };
}
