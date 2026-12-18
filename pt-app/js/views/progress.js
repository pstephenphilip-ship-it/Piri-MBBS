// Client performance history.
//   #/clients/:id/progress          every exercise the client has logged
//   #/clients/:id/progress/:exId    one exercise: trend chart + every attempt
import { performedExercises, exerciseHistory } from '../data/performance.js';
import { EXERCISES, CATEGORIES } from '../data/exercises.js';
import { shortDate, parseYmd } from './calendar.js';
import { esc, h, chevron } from '../ui.js';
import { addDays, mondayOf, ymd } from '../data/weekly.js';
import { cardioEntries, cardioTotals, fmtPace, runWalkStage, stageText, CARDIO_BY_ID, latestValue } from '../data/cardio.js';

const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const kg = v => `${+(+v).toFixed(1)} kg`;

export function renderProgress(ctx, client, [exId]) {
  if (exId && EX[exId]) return renderExercise(ctx, client, exId);
  const list = performedExercises(client);
  const cardio = cardioSection(client);
  if (!list.length) {
    ctx.el.append(h(`<div class="stack narrow">${cardio}<p class="empty">No exercises logged yet. Log weight and reps for each set in a
      <a href="#/clients/${client.id}/sessions">workout session</a> and the history builds up here.</p></div>`));
    return;
  }
  const trend = hist => {
    const [a, b] = hist; if (!b) return '';
    const m = x => x.e1rm ?? x.totalReps, d = m(a) - m(b);
    return d > 0 ? '<span class="trend up" title="Up on the previous attempt">▲</span>' : d < 0 ? '<span class="trend down" title="Down on the previous attempt">▼</span>' : '<span class="trend flat" title="Same as the previous attempt">●</span>';
  };
  const groups = CATEGORIES.map(c => [c, list.filter(x => x.ex.categories[0] === c)]).filter(([, xs]) => xs.length);
  ctx.el.append(h(`<div class="stack">
    ${cardio}
    <p class="muted small" style="margin:0">${list.length} exercise${list.length === 1 ? '' : 's'} logged. Each shows the last 3 attempts, newest first.</p>
    ${groups.map(([c, xs]) => `<section><div class="section-title">${esc(c)}</div>
      <div class="perf-grid">${xs.map(x => {
        const best = x.history.reduce((a, b) => (b.top.kg ?? 0) > (a.top.kg ?? 0) ? b : a);
        return `<a class="card perf-card" href="#/clients/${client.id}/progress/${x.id}">
          <div class="perf-card-head"><strong>${esc(x.ex.name)}</strong>${trend(x.history)}${chevron}</div>
          <table class="perf-table"><tbody>${x.history.slice(0, 3).map(e => `<tr><td>${esc(shortDate(e.date))}</td><td>${esc(e.summary)}</td></tr>`).join('')}</tbody></table>
          <div class="muted small">${x.history.length} attempt${x.history.length === 1 ? '' : 's'}${best.top.kg ? ` · best ${kg(best.top.kg)} × ${best.top.reps}` : ''}</div>
        </a>`;
      }).join('')}</div></section>`).join('')}
  </div>`));
}

/* ---------------- Cardio ---------------- */

/** Logged cardio: weekly minutes and km for 6 weeks, the run–walk stage, and the latest sessions. */
function cardioSection(client) {
  const xs = cardioEntries(client);
  if (!xs.length) return '';
  const today = ymd(new Date()), mon = mondayOf(today);
  const weeks = Array.from({ length: 6 }, (_, i) => { const m = addDays(mon, (i - 5) * 7); return { m, ...cardioTotals(xs, m, addDays(m, 7)) }; });
  const maxM = Math.max(190, ...weeks.map(w => w.mins) ) * 1.05;
  const rw = xs.some(e => e.method === 'run-walk') ? runWalkStage(client, addDays(today, 1)) : null;
  const runs = xs.filter(e => e.run && e.method !== 'run-walk' && e.pace && e.km >= 1);
  const best = runs.length ? runs.reduce((a, b) => b.pace < a.pace ? b : a) : null;
  const name = e => CARDIO_BY_ID[e.method]?.name.replace(/ \(.*\)$/, '') || e.machine || 'Cardio';
  // 5 km test: shown with a retest prompt after 8 weeks (only once they run).
  const t5 = latestValue(client, 'run5kTime'), age5 = t5?.date ? Math.round((Date.parse(today) - Date.parse(t5.date)) / 864e5) : null;
  const test5 = t5 ? `<p class="small" style="margin:0"><strong>5 km test:</strong> ${esc(fmtPace(t5.value / 5))} (${esc(fmtPace(t5.value).replace(' /km', ''))})${t5.date ? `, ${esc(shortDate(t5.date))}` : ''}.${age5 != null && age5 >= 56 ? ` <span class="tag warn">Retest due</span> <a class="link" href="#/clients/${client.id}/assessments">Record a new one</a>` : ''}</p>`
    : runs.length >= 3 ? `<p class="small muted" style="margin:0">They're running regularly: a 5 km test (or parkrun) on the Assessments page sets their training paces.</p>` : '';
  return `<section class="card stack cardio-prog">
    <div class="sec-head"><h3>Cardio</h3><span class="meta">${xs.length} session${xs.length === 1 ? '' : 's'} logged</span></div>
    <div class="tiles-row">
      <div class="card stat"><span class="muted small">This week</span><strong>${weeks[5].mins} min</strong><span class="muted small">${weeks[5].km ? `${weeks[5].km} km` : 'of about 150 min a week'}</span></div>
      ${rw ? `<div class="card stat"><span class="muted small">Run–walk</span><strong>Stage ${rw.stage} of 12</strong><span class="muted small">${esc(stageText(rw.stage))}</span></div>` : ''}
      ${best ? `<div class="card stat"><span class="muted small">Best pace (1 km+)</span><strong>${esc(fmtPace(best.pace))}</strong><span class="muted small">${best.km} km · ${esc(shortDate(best.date))}</span></div>` : ''}
    </div>
    <div><div class="small muted">Minutes a week (last 6 weeks; the line is 150 min)</div>
      <div class="cw-bars">${weeks.map(w => `<div class="cw-col" title="${esc(shortDate(w.m))}: ${w.mins} min${w.km ? `, ${w.km} km` : ''}"><span class="cw-bar"><b style="height:${Math.round(w.mins / maxM * 100)}%"></b><i style="bottom:${Math.round(150 / maxM * 100)}%"></i></span><span class="cw-val tnum">${w.mins}</span><span class="cw-lab">${esc(parseYmd(w.m).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }))}</span></div>`).join('')}</div></div>
    ${test5}
    <div class="table-wrap"><table class="perf-full"><thead><tr><th>Date</th><th>Session</th><th>Time</th><th>km</th><th>Pace</th><th>HR</th><th>RPE</th></tr></thead><tbody>
      ${xs.slice(0, 10).map(e => `<tr><td><a href="#/clients/${client.id}/sessions/${e.sessionId}">${esc(parseYmd(e.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }))}</a></td><td>${e.stage ? `Run–walk ${e.stage}` : esc(name(e))}${e.pain ? ' <span class="tag warn">niggle</span>' : ''}</td><td>${e.mins ? `${e.mins}′` : '–'}</td><td>${e.km ?? '–'}</td><td>${e.pace ? esc(fmtPace(e.pace).replace(' /km', '')) : '–'}</td><td>${e.hr ?? '–'}</td><td>${e.rpe ?? '–'}</td></tr>`).join('')}
    </tbody></table></div>
  </section>`;
}

/* ---------------- One exercise ---------------- */

function renderExercise(ctx, client, exId) {
  const ex = EX[exId];
  const hist = exerciseHistory(client, exId);
  ctx.setTitle(`${client.name}: ${ex.name}`);
  const loaded = hist.some(e => e.top.kg);
  const METRICS = loaded
    ? [['top', 'Top set (kg)', e => e.top.kg], ['e1rm', 'Est. 1RM (kg)', e => e.e1rm], ['volume', 'Volume (kg)', e => e.volume]]
    : [['reps', 'Best set (reps)', e => e.top.reps], ['total', 'Total reps', e => e.totalReps]];
  let metric = METRICS[0];

  const best = hist.reduce((a, b) => (b.top.kg ?? 0) > (a.top.kg ?? 0) || ((b.top.kg ?? 0) === (a.top.kg ?? 0) && b.top.reps > a.top.reps) ? b : a, hist[0]);
  const bestE = loaded ? hist.reduce((a, b) => (b.e1rm ?? 0) > (a.e1rm ?? 0) ? b : a) : null;
  const first = hist.at(-1), last = hist[0];

  const root = h(`<div class="stack">
    <div class="tiles-row">
      <div class="card stat"><span class="muted small">Last time</span><strong>${esc(last ? last.summary : '—')}</strong><span class="muted small">${last ? esc(shortDate(last.date)) : ''}</span></div>
      <div class="card stat"><span class="muted small">Best set</span><strong>${best ? esc(best.top.kg ? `${kg(best.top.kg)} × ${best.top.reps}` : `${best.top.reps} reps`) : '—'}</strong><span class="muted small">${best ? esc(shortDate(best.date)) : ''}</span></div>
      ${bestE ? `<div class="card stat"><span class="muted small">Best est. 1RM</span><strong>${kg(bestE.e1rm)}</strong><span class="muted small">${first && first !== last && first.e1rm ? `${bestE.e1rm >= first.e1rm ? '+' : ''}${+(bestE.e1rm - first.e1rm).toFixed(1)} kg since ${esc(shortDate(first.date))}` : esc(shortDate(bestE.date))}</span></div>` : ''}
    </div>
    ${hist.length ? `<section class="card stack">
      <div class="chart-head"><h3 data-chart-title></h3>
        <nav class="seg chart-metrics" aria-label="Measure">${METRICS.map(([k, l]) => `<a href="#" data-m="${k}">${esc(l.replace(/ \(.*\)/, ''))}</a>`).join('')}</nav></div>
      <div class="chart" data-chart></div>
      ${loaded ? '<p class="muted small" style="margin:0">Est. 1RM uses the Epley formula on the best set (reliable up to about 12 reps). Volume = kg × reps across all sets.</p>' : ''}
    </section>` : ''}
    <section class="card stack">
      <h3>Every attempt (${hist.length})</h3>
      <div class="table-wrap"><table class="perf-full"><thead><tr><th>Date</th><th>Sets</th><th>Planned</th>${loaded ? '<th>Est. 1RM</th><th>Volume</th>' : '<th>Total reps</th>'}</tr></thead>
      <tbody>${hist.map(e => `<tr><td><a href="#/clients/${client.id}/sessions/${e.sessionId}">${esc(shortDate(e.date))}</a></td><td>${esc(e.summary)}</td>
        <td class="muted">${esc([e.planned.sets && e.planned.reps ? `${e.planned.sets}×${e.planned.reps}` : '', e.planned.load].filter(Boolean).join(' @ ') || '—')}</td>
        ${loaded ? `<td>${e.e1rm ? kg(e.e1rm) : '—'}</td><td>${e.volume ? Math.round(e.volume).toLocaleString() + ' kg' : '—'}</td>` : `<td>${e.totalReps}</td>`}</tr>`).join('')}</tbody></table></div>
    </section>
    <a class="btn" href="#/exercises/${exId}">How to coach ${esc(ex.name)}</a>
  </div>`);
  ctx.el.append(root);

  const chartEl = root.querySelector('[data-chart]');
  if (!chartEl) return;
  const draw = () => {
    root.querySelectorAll('[data-m]').forEach(a => a.classList.toggle('active', a.dataset.m === metric[0]));
    root.querySelector('[data-chart-title]').textContent = metric[1];
    const pts = hist.slice().reverse().map(e => ({ date: e.date, v: metric[2](e), label: e.summary })).filter(p => p.v != null);
    lineChart(chartEl, pts, metric[1]);
  };
  root.querySelector('.chart-metrics')?.addEventListener('click', e => {
    const a = e.target.closest('[data-m]'); if (!a) return; e.preventDefault();
    metric = METRICS.find(m => m[0] === a.dataset.m); draw();
  });
  draw();
  const ro = new ResizeObserver(() => draw()); ro.observe(chartEl);
  window.addEventListener('hashchange', () => ro.disconnect(), { once: true });
}

/* ---------------- Single-series line chart (SVG) ---------------- */

function niceStep(range) {
  const raw = range / 4, mag = 10 ** Math.floor(Math.log10(raw || 1)), n = raw / mag;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
}

function lineChart(el, pts, title) {
  const W = Math.max(280, el.clientWidth || 600), H = 220;
  const m = { t: 14, r: 16, b: 28, l: 44 };
  if (!pts.length) { el.innerHTML = '<p class="muted small">No values for this measure yet.</p>'; return; }
  const t = pts.map(p => parseYmd(p.date).getTime());
  const t0 = Math.min(...t), t1 = Math.max(...t);
  const vs = pts.map(p => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  const pad = (hi - lo) * 0.15 || Math.max(1, hi * 0.1);
  lo = Math.max(0, lo - pad); hi = hi + pad;
  const step = niceStep(hi - lo); lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  const x = v => t1 === t0 ? (m.l + (W - m.r)) / 2 : m.l + (v - t0) / (t1 - t0) * (W - m.l - m.r);
  const y = v => H - m.b - (v - lo) / (hi - lo) * (H - m.t - m.b);
  const ticks = []; for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(+v.toFixed(4));
  const fmtV = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString() : +v.toFixed(1);
  // x labels: first, last and up to 3 between
  const xIdx = pts.length <= 5 ? pts.map((_, i) => i) : [0, Math.round((pts.length - 1) / 3), Math.round(2 * (pts.length - 1) / 3), pts.length - 1];
  const xs = pts.map((p, i) => [x(t[i]), y(p.v)]);
  const path = xs.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('');
  const lastI = pts.length - 1;

  el.innerHTML = `<svg class="line-chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)} over time; values are listed in the table below">
      ${ticks.map(v => `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmtV(v)}</text>`).join('')}
      ${[...new Set(xIdx)].map(i => `<text class="axis" x="${xs[i][0]}" y="${H - 8}" text-anchor="${i === 0 && pts.length > 1 ? 'start' : i === lastI && pts.length > 1 ? 'end' : 'middle'}">${esc(shortDate(pts[i].date).replace(/^\w+, /, ''))}</text>`).join('')}
      <line class="crosshair" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/>
      <path class="series" d="${path}"/>
      ${xs.map(([a, b], i) => `<circle class="pt" cx="${a}" cy="${b}" r="4.5" tabindex="0" data-i="${i}" aria-label="${esc(shortDate(pts[i].date))}: ${fmtV(pts[i].v)}"/>`).join('')}
      <text class="direct-label" x="${xs[lastI][0] - (pts.length > 1 ? 0 : 0)}" y="${xs[lastI][1] - 12}" text-anchor="${pts.length > 1 ? 'end' : 'middle'}">${fmtV(pts[lastI].v)}</text>
      <rect class="hit" x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H - m.b}" fill="transparent"/>
    </svg>
    <div class="chart-tip" hidden></div>`;

  const svg = el.querySelector('svg'), tip = el.querySelector('.chart-tip'), cross = svg.querySelector('.crosshair');
  const show = i => {
    const [a, b] = xs[i];
    cross.setAttribute('x1', a); cross.setAttribute('x2', a); cross.setAttribute('visibility', 'visible');
    svg.querySelectorAll('.pt').forEach(c => c.classList.toggle('on', +c.dataset.i === i));
    tip.replaceChildren();
    const v = document.createElement('strong'); v.textContent = fmtV(pts[i].v) + (/kg/.test(title) ? ' kg' : '');
    const d = document.createElement('span'); d.textContent = shortDate(pts[i].date);
    const s = document.createElement('span'); s.className = 'muted'; s.textContent = pts[i].label;
    tip.append(v, d, s); tip.hidden = false;
    const tw = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(a - tw / 2, 0), W - tw) + 'px';
    tip.style.top = Math.max(b - tip.offsetHeight - 14, 0) + 'px';
  };
  const hide = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); svg.querySelectorAll('.pt.on').forEach(c => c.classList.remove('on')); };
  const nearest = ev => {
    const r = svg.getBoundingClientRect(), px = ev.clientX - r.left;
    let bi = 0; xs.forEach(([a], i) => { if (Math.abs(a - px) < Math.abs(xs[bi][0] - px)) bi = i; }); return bi;
  };
  svg.querySelector('.hit').addEventListener('pointermove', ev => show(nearest(ev)));
  svg.querySelector('.hit').addEventListener('pointerdown', ev => show(nearest(ev)));
  svg.addEventListener('pointerleave', hide);
  svg.querySelectorAll('.pt').forEach(c => { c.addEventListener('focus', () => show(+c.dataset.i)); c.addEventListener('blur', hide); });
}
