// Calendar: training blocks and check-up blocks for clients.
// Routes:
//   #/calendar                    month view (+ selected day)
//   #/calendar/book/:clientId     open the booking sheet for a client
import * as store from '../store.js';
import { screening, latestAssessment } from '../data/screening.js';
import { esc, h, toast, confirmButton } from '../ui.js';

export const TYPES = {
  training: { label: 'Training', cls: 'ev-training' },
  checkup: { label: 'Check-up', cls: 'ev-checkup' },
};
export const CHECK_TYPES = ['Progress check-in', 'Re-assessment (fitness tests)', 'Goal review', 'Weigh-in and measurements', 'Programme review', 'Call / message check-in', 'Consultation (new client)'];
const STATUSES = ['Booked', 'Done', 'Cancelled', 'No-show'];
const DURATIONS = [15, 30, 45, 60, 75, 90, 120];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ---- local-date helpers (no UTC shifts) ---- */
const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const toMin = t => { const [a, b] = (t || '0:0').split(':').map(Number); return a * 60 + b; };
const fromMin = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
export const longDate = s => parseYmd(s).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = s => parseYmd(s).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
export const timeRange = e => `${e.start}–${fromMin(toMin(e.start) + +e.duration)}`;
export const eventTitle = e => e.type === 'training' ? (e.focus || 'Training session') : (e.checkType || 'Check-up');

let state = { month: null, day: null, view: 'month' };

/** Things that are due (re-tests, goal deadlines) as suggested check-ups. */
function dueItems(clients, events) {
  const out = [];
  const hasCheck = (cid, date) => events.some(e => e.clientId === cid && e.type === 'checkup' && e.status !== 'Cancelled' && e.date >= addDays(date, -7) && e.date <= addDays(date, 3));
  for (const c of clients) {
    const a = latestAssessment(c);
    if (a?.date) {
      const date = addDays(a.date, 42);
      if (!hasCheck(c.id, date)) out.push({ date, clientId: c.id, name: c.name, text: 'Re-test due', checkType: 'Re-assessment (fitness tests)' });
    }
    for (const g of c.smartGoals || []) if (g.status === 'Active' && g.due && !hasCheck(c.id, g.due)) {
      out.push({ date: g.due, clientId: c.id, name: c.name, text: `${g.term} goal due: ${g.title}`, checkType: 'Goal review' });
    }
  }
  return out;
}

export function render(ctx) {
  const [mode, arg] = ctx.params;
  ctx.setTitle('Calendar');
  ctx.setBack(false);
  if (!state.day) state.day = today();
  if (!state.month) state.month = state.day.slice(0, 7);

  const add = h('<button class="btn sm primary" type="button">+ Add</button>');
  add.addEventListener('click', () => openSheet(ctx, { date: state.day }));
  ctx.setAction(add);

  const clients = store.listClients();
  const byId = Object.fromEntries(clients.map(c => [c.id, c]));
  const events = store.listEvents();
  const due = dueItems(clients, events);

  const root = h(`<div class="cal">
    <div class="cal-bar">
      <div class="btn-row cal-nav">
        <button class="btn sm" data-nav="-1" aria-label="Previous month">‹</button>
        <button class="btn sm" data-nav="0">Today</button>
        <button class="btn sm" data-nav="1" aria-label="Next month">›</button>
      </div>
      <h2 class="cal-month"></h2>
      <nav class="seg cal-views"><a href="#" data-view="month">Month</a><a href="#" data-view="list">Upcoming</a></nav>
    </div>
    <div class="cal-legend small"><span><i class="ev-training"></i>Training</span><span><i class="ev-checkup"></i>Check-up</span><span><i class="ev-due"></i>Due (suggested)</span></div>
    <div class="cal-body"></div>
  </div>`);
  ctx.el.append(root);
  if (!clients.length) root.prepend(h(`<div class="banner warn">Add a client first, then book their sessions here. <a href="#/clients/new">Add client</a></div>`));

  const body = root.querySelector('.cal-body');
  const clientName = e => byId[e.clientId]?.name || 'Unknown client';

  const chip = e => `<button type="button" class="ev ${TYPES[e.type].cls} ${e.status !== 'Booked' ? 'ev-' + e.status.toLowerCase().replace(/\W/g, '') : ''}" data-ev="${e.id}">
      <span class="ev-time">${esc(e.start)}</span> <span class="ev-name">${esc(clientName(e))}</span></button>`;

  const dayPanel = date => {
    const evs = events.filter(e => e.date === date);
    const dues = due.filter(d => d.date === date);
    return `<section class="card cal-day">
      <div class="cal-day-head"><h3>${esc(longDate(date))}</h3><button type="button" class="btn sm" data-add-day="${date}">+ Add</button></div>
      ${evs.length || dues.length ? '' : '<p class="muted small">Nothing booked.</p>'}
      <ul class="agenda">${evs.map(e => agendaItem(e)).join('')}${dues.map(dueItem).join('')}</ul>
    </section>`;
  };
  const agendaItem = e => `<li><button type="button" class="agenda-item ${TYPES[e.type].cls}" data-ev="${e.id}">
      <span class="agenda-time">${esc(timeRange(e))}</span>
      <span class="grow"><strong>${esc(clientName(e))}</strong><span class="sub">${esc(TYPES[e.type].label)} · ${esc(eventTitle(e))}</span></span>
      ${e.status !== 'Booked' ? `<span class="tag ${e.status === 'Done' ? 'ok' : 'warn'}">${esc(e.status)}</span>` : ''}
    </button></li>`;
  const dueItem = d => `<li class="agenda-due"><span class="grow"><strong>${esc(d.name)}</strong><span class="sub">${esc(d.text)}</span></span>
      <button type="button" class="btn sm" data-book-due='${esc(JSON.stringify({ clientId: d.clientId, date: d.date, checkType: d.checkType }))}'>Book check-up</button></li>`;

  const drawMonth = () => {
    const first = parseYmd(state.month + '-01');
    root.querySelector('.cal-month').textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const s = ymd(d);
      if (i === 35 && s.slice(0, 7) !== state.month) break;
      const evs = events.filter(e => e.date === s && e.status !== 'Cancelled');
      const dues = due.filter(x => x.date === s);
      cells.push(`<div role="gridcell" class="cal-cell ${s.slice(0, 7) !== state.month ? 'out' : ''} ${s === today() ? 'today' : ''} ${s === state.day ? 'sel' : ''}" data-day="${s}" tabindex="0" aria-label="${esc(longDate(s))}: ${evs.length} booked">
        <span class="cal-date">${d.getDate()}</span>
        <div class="cal-chips">${evs.slice(0, 3).map(chip).join('')}${evs.length > 3 ? `<span class="more">+${evs.length - 3}</span>` : ''}${dues.length ? `<span class="ev ev-due">${dues.length} due</span>` : ''}</div>
        <div class="cal-dots">${evs.slice(0, 4).map(e => `<i class="${TYPES[e.type].cls}"></i>`).join('')}${dues.length ? '<i class="ev-due"></i>' : ''}</div>
      </div>`);
    }
    body.innerHTML = `<div class="cal-layout">
      <div class="cal-grid" role="grid">${WEEKDAYS.map(w => `<div class="cal-wd">${w}</div>`).join('')}${cells.join('')}</div>
      ${dayPanel(state.day)}
    </div>`;
  };

  const drawList = () => {
    root.querySelector('.cal-month').textContent = 'Next 4 weeks';
    const from = today(), to = addDays(from, 28);
    const days = [...new Set([...events.filter(e => e.date >= from && e.date <= to).map(e => e.date), ...due.filter(d => d.date >= from && d.date <= to).map(d => d.date)])].sort();
    const overdue = due.filter(d => d.date < from);
    body.innerHTML = `<div class="stack narrow">
      ${overdue.length ? `<section class="card"><h3>Overdue</h3><ul class="agenda">${overdue.map(d => dueItem({ ...d, text: d.text + ` (${shortDate(d.date)})` })).join('')}</ul></section>` : ''}
      ${days.length ? days.map(d => `<section><div class="section-title">${esc(longDate(d))}${d === from ? ' · Today' : ''}</div><ul class="agenda">${events.filter(e => e.date === d).map(agendaItem).join('')}${due.filter(x => x.date === d).map(dueItem).join('')}</ul></section>`).join('')
        : '<p class="empty">Nothing booked in the next 4 weeks.</p>'}
    </div>`;
  };

  const draw = () => {
    root.querySelectorAll('[data-view]').forEach(a => a.classList.toggle('active', a.dataset.view === state.view));
    root.querySelector('.cal-nav').style.visibility = state.view === 'month' ? '' : 'hidden';
    state.view === 'month' ? drawMonth() : drawList();
  };

  root.addEventListener('click', e => {
    const t = e.target;
    const v = t.closest('[data-view]');
    if (v) { e.preventDefault(); state.view = v.dataset.view; draw(); return; }
    const nav = t.closest('[data-nav]');
    if (nav) {
      if (nav.dataset.nav === '0') { state.day = today(); state.month = state.day.slice(0, 7); }
      else { const d = parseYmd(state.month + '-01'); d.setMonth(d.getMonth() + +nav.dataset.nav); state.month = ymd(d).slice(0, 7); }
      draw(); return;
    }
    const ev = t.closest('[data-ev]');
    if (ev) { openSheet(ctx, events.find(x => x.id === ev.dataset.ev)); return; }
    const addDay = t.closest('[data-add-day]');
    if (addDay) { openSheet(ctx, { date: addDay.dataset.addDay }); return; }
    const bd = t.closest('[data-book-due]');
    if (bd) { openSheet(ctx, { type: 'checkup', start: '09:00', duration: 30, ...JSON.parse(bd.dataset.bookDue) }); return; }
    const cell = t.closest('[data-day]');
    if (cell) {
      state.day = cell.dataset.day; if (state.day.slice(0, 7) !== state.month) state.month = state.day.slice(0, 7);
      draw();
      if (matchMedia('(max-width: 899px)').matches) root.querySelector('.cal-day')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-day]')) { e.preventDefault(); e.target.click(); } });

  draw();
  if (mode === 'book' && arg) openSheet(ctx, { clientId: arg, date: today() }, true);
  if (mode === 'event' && arg) {
    const ev = events.find(x => x.id === arg);
    if (ev) { if (state.day !== ev.date) { state.day = ev.date; state.month = ev.date.slice(0, 7); draw(); } openSheet(ctx, ev, true); }
  }
}

/* ---------------- Booking sheet ---------------- */

function openSheet(ctx, ev, fromClient = false) {
  const clients = store.listClients();
  const isNew = !ev.id;
  const e = { type: 'training', start: '09:00', duration: 60, status: 'Booked', ...ev };
  if (isNew && e.type === 'checkup' && !ev.duration) e.duration = 30;
  const opt = (arr, v) => arr.map(o => { const [val, lab] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('');

  const back = h(`<div class="sheet-backdrop">
    <form class="sheet stack" novalidate aria-label="${isNew ? 'New booking' : 'Edit booking'}">
      <div class="sheet-head"><h3>${isNew ? 'New booking' : 'Edit booking'}</h3><button type="button" class="icon-btn" data-close aria-label="Close">✕</button></div>
      <div class="type-pick" role="radiogroup" aria-label="Block type">
        ${Object.entries(TYPES).map(([k, t]) => `<label class="${t.cls}"><input type="radio" name="type" value="${k}" ${e.type === k ? 'checked' : ''}><span>${t.label}</span></label>`).join('')}
      </div>
      <label class="field"><span>Client *</span><select name="clientId"><option value="">Select…</option>${opt(clients.map(c => [c.id, c.name]), e.clientId)}</select></label>
      <div data-warn></div>
      <div class="detail-grid three">
        <label class="field"><span>Date</span><input type="date" name="date" value="${esc(e.date)}"></label>
        <label class="field"><span>Start</span><input type="time" name="start" step="300" value="${esc(e.start)}"></label>
        <label class="field"><span>Length</span><select name="duration">${opt(DURATIONS.map(d => [d, d + ' min']), e.duration)}</select></label>
      </div>
      <label class="field" data-for="training"><span>Session focus</span><input name="focus" value="${esc(e.focus)}" placeholder="e.g. Lower body strength, Conditioning, Mobility"></label>
      <label class="field" data-for="checkup"><span>Check-up type</span><select name="checkType">${opt(CHECK_TYPES, e.checkType)}</select></label>
      ${isNew ? `<label class="field"><span>Repeat</span><select name="repeat">${opt([[0, 'Does not repeat'], ...[2, 4, 6, 8, 12].map(n => [n, `Weekly for ${n} weeks`])], 0)}</select></label>` : ''}
      ${!isNew ? `<label class="field"><span>Status</span><select name="status">${opt(STATUSES, e.status)}</select></label>` : ''}
      <label class="field"><span>Notes</span><textarea name="notes" placeholder="Location, plan, what to measure…">${esc(e.notes)}</textarea></label>
      <div data-clash></div>
      <div class="btn-row"><button class="btn primary" type="submit">${isNew ? 'Book' : 'Save'}</button>${!isNew ? `<button type="button" class="btn danger" data-del>Delete</button>` : ''}</div>
      ${!isNew && e.series ? '<button type="button" class="btn sm danger" data-del-series>Delete this and all later repeats</button>' : ''}
      ${!isNew && e.clientId ? `<div class="btn-row"><a class="btn sm primary" data-go href="#/clients/${e.clientId}/sessions/event/${e.id}">${e.type === 'checkup' ? 'Catch-up report' : 'Plan workout / report'}</a>${e.type !== 'checkup' && store.getClient(e.clientId)?.programme ? `<a class="btn sm" data-go href="#/clients/${e.clientId}/sessions/event/${e.id}/fill">Pre-filled workout</a>` : ''}<a class="btn sm" data-go href="#/clients/${e.clientId}">Client file</a></div>` : ''}
    </form>
  </div>`);
  document.body.append(back);
  const f = back.querySelector('form');
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); if (fromClient && location.hash !== '#/calendar') history.replaceState(null, '', '#/calendar'); };
  const onKey = k => { if (k.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  back.addEventListener('click', k => {
    if (k.target === back || k.target.closest('[data-close]')) close();
    else if (k.target.closest('[data-go], .banner a')) { back.remove(); document.removeEventListener('keydown', onKey); }
  });

  const sync = () => {
    const type = f.elements.type.value;
    f.querySelectorAll('[data-for]').forEach(el => { el.hidden = el.dataset.for !== type; });
    // client warnings
    const c = store.getClient(f.elements.clientId.value);
    const warn = f.querySelector('[data-warn]');
    if (c) {
      const sc = screening(c);
      const refer = sc.alerts.filter(a => a.level === 'refer');
      warn.innerHTML = refer.length && type === 'training'
        ? `<div class="banner danger small"><strong>Before training:</strong> ${refer.map(a => esc(a.text)).join(' ')}</div>`
        : sc.conditions.length ? `<div class="banner warn small">Special considerations: ${sc.conditions.map(x => esc(x.label)).join(', ')}. <a href="#/clients/${c.id}">Check the file</a></div>` : '';
    } else warn.innerHTML = '';
    // clash check
    const d = f.elements.date.value, s = toMin(f.elements.start.value), en = s + +f.elements.duration.value;
    const clash = store.listEvents().filter(x => x.id !== e.id && x.date === d && x.status !== 'Cancelled' && toMin(x.start) < en && toMin(x.start) + +x.duration > s);
    f.querySelector('[data-clash]').innerHTML = clash.length
      ? `<div class="banner warn small">Overlaps with ${clash.map(x => `${esc(store.getClient(x.clientId)?.name || '?')} (${esc(timeRange(x))})`).join(', ')}</div>` : '';
  };
  f.addEventListener('input', sync); f.addEventListener('change', sync);
  f.elements.type.forEach?.(r => r.addEventListener('change', () => {
    if (isNew) f.elements.duration.value = r.value === 'checkup' ? 30 : 60;
  }));
  sync();

  f.addEventListener('submit', k => {
    k.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.clientId) { toast('Choose a client'); return; }
    if (!d.date || !d.start) { toast('Add a date and start time'); return; }
    d.duration = +d.duration;
    if (d.type === 'training') delete d.checkType; else delete d.focus;
    if (isNew) {
      const n = Math.max(1, +d.repeat || 1); delete d.repeat;
      const series = n > 1 ? Date.now().toString(36) : undefined;
      store.saveEvents(Array.from({ length: n }, (_, i) => ({ ...d, date: addDays(d.date, 7 * i), ...(series ? { series } : {}) })));
      toast(n > 1 ? `${n} sessions booked` : 'Booked');
    } else { store.saveEvents([{ ...e, ...d }]); toast('Saved'); }
    state.day = d.date; state.month = d.date.slice(0, 7);
    close(); ctx.rerender();
  });
  const del = f.querySelector('[data-del]');
  if (del) confirmButton(del, 'Tap again', () => { store.deleteEvents([e.id]); toast('Deleted'); close(); ctx.rerender(); });
  const delS = f.querySelector('[data-del-series]');
  if (delS) confirmButton(delS, 'Tap again to delete the repeats', () => {
    store.deleteEvents(store.listEvents().filter(x => x.series === e.series && x.date >= e.date).map(x => x.id));
    toast('Repeats deleted'); close(); ctx.rerender();
  });
  f.elements.clientId.focus();
}
