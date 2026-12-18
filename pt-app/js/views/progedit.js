// Programme editor on the client's Training tab: rename the programme and its workouts, swap,
// add, remove and reorder exercises, change sets, reps and rest, and add or remove workouts.
// Saving keeps the programme on the client (it stops being rebuilt automatically); "Use the
// automatic plan" on the Training tab goes back.
import * as store from '../store.js';
import { EXERCISES, CATEGORIES } from '../data/exercises.js';
import { screening } from '../data/screening.js';
import { esc, h, toast } from '../ui.js';

/** Set by the routine library's "Assign and customise": open the editor for this client next. */
export const openNext = { client: null };

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const LIFTS = EXERCISES.filter(e => e.kind !== 'stretch');
const catOf = id => EX[id]?.categories?.[0] || 'Other';
const clone = x => JSON.parse(JSON.stringify(x));

/** Draft form of a workout: a flat list of items, each remembering its group name. */
function toDraft(routine) {
  return {
    name: routine.name,
    workouts: routine.workouts.map(w => ({
      ...clone(w),
      items: (w.groups || []).flatMap(g => g.items.filter(i => !i.optional).map(i => ({ ...clone(i), group: g.name }))),
    })),
  };
}
/** Back to the routine shape: consecutive items with the same group name form one group. */
function fromDraft(routine, d) {
  const workouts = d.workouts.map(({ items, ...w }) => {
    const groups = [];
    for (const { group, ...it } of items) {
      const name = group || catOf(it.ex);
      if (groups.at(-1)?.name === name) groups.at(-1).items.push(it); else groups.push({ name, items: [it] });
    }
    return { ...w, groups };
  });
  return { ...clone(routine), name: d.name.trim() || routine.name, workouts, edited: true, auto: false, by: routine.auto ? 'PT Coach (automatic, edited by you)' : routine.by };
}

/**
 * Show the editor inside `el` for the client's current programme. `done()` is called after
 * Save or Cancel so the caller can redraw.
 */
export function editProgramme(el, client, done) {
  const p = client.programme; if (!p) return;
  const d = toDraft(p.routine);
  const avoid = screening(client).avoid;
  let swapAt = null;          // [workout, item] being swapped
  const exOptions = (cur, sameCat) => {
    const opt = e => `<option value="${e.id}" ${e.id === cur ? 'selected' : ''}>${esc(e.name)}${avoid.has(e.id) ? ' (on their avoid list)' : ''}</option>`;
    const similar = sameCat ? LIFTS.filter(e => e.categories?.includes(sameCat)).sort((a, b) => a.name.localeCompare(b.name)) : [];
    return (similar.length ? `<optgroup label="Similar (${esc(sameCat)})">${similar.map(opt).join('')}</optgroup>` : '')
      + CATEGORIES.filter(c => c !== 'Stretches' && c !== sameCat).map(c => {
        const xs = LIFTS.filter(e => e.categories?.[0] === c).sort((a, b) => a.name.localeCompare(b.name));
        return xs.length ? `<optgroup label="${esc(c)}">${xs.map(opt).join('')}</optgroup>` : '';
      }).join('');
  };
  const iconBtn = (act, label, txt, dis = false) => `<button type="button" class="btn sm ghost pe-ic" data-act="${act}" aria-label="${label}" title="${label}" ${dis ? 'disabled' : ''}>${txt}</button>`;

  const draw = () => {
    el.innerHTML = '';
    el.append(h(`<div class="prog-edit stack">
      <div class="sec-head"><h3>Customise programme</h3></div>
      <p class="small muted" style="margin:0">Change anything below, then Save. A customised programme is kept as it is (not rebuilt automatically); you can switch back to the automatic plan at any time.</p>
      <label class="field"><span>Programme name</span><input data-f="name" value="${esc(d.name)}"></label>
      ${d.workouts.map((w, wi) => `<section class="card pe-day" data-w="${wi}">
        <div class="pe-day-head">
          <label class="field grow"><span>Workout ${wi + 1}</span><input data-f="wname" value="${esc(w.name)}"></label>
          <div class="pe-btns">${iconBtn('wup', 'Move workout up', '↑', wi === 0)}${iconBtn('wdown', 'Move workout down', '↓', wi === d.workouts.length - 1)}${iconBtn('wdel', 'Remove workout', '✕', d.workouts.length === 1)}</div>
        </div>
        ${w.cardioDay && !w.items.length ? `<p class="small muted" style="margin:0">${esc(w.cardio?.how || 'Cardio day')}</p>` : ''}
        <ol class="pe-items">${w.items.map((it, ii) => {
          const swapping = swapAt && swapAt[0] === wi && swapAt[1] === ii;
          return `<li class="pe-item ${avoid.has(it.ex) ? 'pe-avoid' : ''}" data-i="${ii}">
            <div class="pe-top">
              <span class="pe-n tnum">${ii + 1}</span>
              ${swapping ? `<select data-f="ex" class="grow" aria-label="Choose an exercise">${exOptions(it.ex, catOf(it.ex))}</select>`
                : `<span class="grow"><strong>${esc(EX[it.ex]?.name || it.ex)}</strong>${avoid.has(it.ex) ? ' <span class="tag warn">Avoid</span>' : ''}${it.note ? `<span class="muted small"> · ${esc(it.note)}</span>` : ''}</span>`}
              <button type="button" class="btn sm" data-act="swap">${swapping ? 'Done' : 'Swap'}</button>
            </div>
            <div class="pe-dose">
              <label class="field"><span>Sets</span><input data-f="sets" value="${esc(it.sets ?? '')}" inputmode="text"></label>
              <label class="field"><span>Reps</span><input data-f="reps" value="${esc(it.reps ?? '')}"></label>
              <label class="field"><span>Rest</span><input data-f="rest" value="${esc(it.rest ?? '')}"></label>
              <div class="pe-btns">${iconBtn('up', 'Move up', '↑', ii === 0)}${iconBtn('down', 'Move down', '↓', ii === w.items.length - 1)}${iconBtn('del', 'Remove exercise', '✕')}</div>
            </div>
          </li>`;
        }).join('')}</ol>
        <label class="field"><span>Add an exercise</span><select data-f="add"><option value="">Choose…</option>${exOptions('', null)}</select></label>
        ${w.cardio ? `<div class="pe-cardio"><label class="field"><span>Cardio (min)</span><input data-f="cmins" type="number" min="0" inputmode="numeric" value="${esc(w.cardio.mins ?? '')}"></label>${iconBtn('cdel', 'Remove cardio', '✕')}</div>`
          : `<button type="button" class="btn sm" data-act="cadd">+ Cardio</button>`}
      </section>`).join('')}
      <button type="button" class="btn" data-act="wadd">+ Add a workout</button>
      <div class="btn-row pe-save"><button type="button" class="btn primary" data-act="save">Save programme</button><button type="button" class="btn" data-act="cancel">Cancel</button></div>
    </div>`));
  };

  el.addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f) return;
    const wi = +e.target.closest('[data-w]')?.dataset.w, ii = +e.target.closest('[data-i]')?.dataset.i;
    if (f === 'name') d.name = e.target.value;
    else if (f === 'wname') d.workouts[wi].name = e.target.value;
    else if (f === 'cmins') d.workouts[wi].cardio.mins = +e.target.value || 0;
    else if (['sets', 'reps', 'rest'].includes(f)) d.workouts[wi].items[ii][f] = e.target.value;
  });
  el.addEventListener('change', e => {
    const f = e.target.dataset.f; if (!f) return;
    const wi = +e.target.closest('[data-w]')?.dataset.w, ii = +e.target.closest('[data-i]')?.dataset.i;
    if (f === 'ex') { const it = d.workouts[wi].items[ii]; it.ex = e.target.value; delete it.note; swapAt = null; draw(); }
    if (f === 'add' && e.target.value) { d.workouts[wi].items.push({ ex: e.target.value, sets: '3', reps: '8–12', rest: '90 s', group: catOf(e.target.value) }); draw(); }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act, wi = +b.closest('[data-w]')?.dataset.w, ii = +b.closest('[data-i]')?.dataset.i;
    const W = d.workouts, items = W[wi]?.items;
    const move = (arr, i, j) => { [arr[i], arr[j]] = [arr[j], arr[i]]; };
    switch (act) {
      case 'swap': swapAt = swapAt && swapAt[0] === wi && swapAt[1] === ii ? null : [wi, ii]; break;
      case 'up': move(items, ii, ii - 1); break;
      case 'down': move(items, ii, ii + 1); break;
      case 'del': items.splice(ii, 1); break;
      case 'wup': move(W, wi, wi - 1); break;
      case 'wdown': move(W, wi, wi + 1); break;
      case 'wdel': W.splice(wi, 1); break;
      case 'wadd': W.push({ name: `Workout ${W.length + 1}`, items: [], withYou: false, solo: true, cbm: { core: 1, balance: 0, mobility: 0 } }); break;
      case 'cadd': W[wi].cardio = { mins: 15, method: 'steady', how: 'Steady cardio', ...(W[wi].items.length ? { finisher: true } : {}) }; break;
      case 'cdel': delete W[wi].cardio; break;
      case 'cancel': done(); return;
      case 'save': {
        const empty = W.filter(w => !w.items.length && !w.cardio);
        if (empty.length) { toast(`Add an exercise or cardio to ${empty[0].name}, or remove it`); return; }
        const routine = fromDraft(p.routine, d);
        store.updateClient(client.id, { programme: { ...p, routine, auto: false, key: undefined, change: 'Customised by you.', updated: new Date().toISOString() } });
        toast('Programme saved'); done(); return;
      }
    }
    draw();
  });
  draw();
}
