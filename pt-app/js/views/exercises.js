import { EXERCISES, CATEGORIES, EQUIPMENT, STRETCH_TYPES, subOf } from '../data/exercises.js';
import { esc, h, chevron } from '../ui.js';
import { libraryTabs } from './routines.js';
import { ladderOf, LADDER_LABEL } from '../data/cbm.js';

// Filter state survives navigating into a detail page and back.
const state = { q: '', category: null, sub: null };

export function render(ctx) {
  const [id] = ctx.params;
  if (id) return renderDetail(ctx, id);
  renderList(ctx);
}

function renderList(ctx) {
  ctx.setTitle('Exercise Bank');

  const root = h(`<div class="stack">
    ${libraryTabs('exercises')}
    <input class="search" type="search" placeholder="Search exercises or muscles…" value="${esc(state.q)}" aria-label="Search exercises">
    <div class="chips" data-group="category" role="group" aria-label="Body area"></div>
    <div class="chips chips-sub" data-group="sub" role="group" aria-label="Equipment or stretch type"></div>
    <p class="muted small" data-count></p>
    <div data-list></div>
  </div>`);
  ctx.el.append(root);

  const listEl = root.querySelector('[data-list]');
  const countEl = root.querySelector('[data-count]');
  const subValues = () => state.category === 'Stretches' ? STRETCH_TYPES
    : EQUIPMENT.filter(eq => EXERCISES.some(x => x.equipment === eq && x.kind !== 'stretch' && (!state.category || x.categories.includes(state.category))));

  const chips = (group, values) => {
    const wrap = root.querySelector(`[data-group="${group}"]`);
    wrap.innerHTML = ['All', ...values].map(v => {
      const n = v === 'All' ? '' : group === 'category' ? EXERCISES.filter(x => x.categories.includes(v)).length : '';
      return `<button class="chip${(state[group] ?? 'All') === v ? ' active' : ''}" data-v="${esc(v)}">${esc(v)}${n ? ` <span class="chip-n">${n}</span>` : ''}</button>`;
    }).join('');
  };
  const drawChips = () => {
    chips('category', CATEGORIES);
    if (state.sub && !subValues().includes(state.sub)) state.sub = null;
    chips('sub', subValues());
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const group = b.parentElement.dataset.group;
    state[group] = b.dataset.v === 'All' ? null : b.dataset.v;
    drawChips(); draw();
  });
  root.querySelector('.search').addEventListener('input', e => { state.q = e.target.value; draw(); });

  const row = x => `<li><a href="#/exercises/${x.id}">
      <div class="grow">
        <div class="title">${esc(x.name)}</div>
        <div class="sub">${esc(x.primary.join(', '))}</div>
      </div>
      <span class="tag">${esc(subOf(x))}</span>
      ${chevron}
    </a></li>`;

  function draw() {
    const q = state.q.trim().toLowerCase();
    const items = EXERCISES.filter(x =>
      (!state.category || x.categories.includes(state.category)) &&
      (!state.sub || subOf(x) === state.sub) &&
      (!q || [x.name, ...x.primary, ...x.secondary, ...x.categories].some(s => s.toLowerCase().includes(q))));
    countEl.textContent = `${items.length} exercise${items.length === 1 ? '' : 's'}`;
    if (!items.length) { listEl.innerHTML = '<ul class="list"><li class="empty">No exercises match.</li></ul>'; return; }
    // Group under body-area headings (by the selected category, or each exercise's main one).
    const groups = state.category ? [[state.category, items]]
      : CATEGORIES.map(c => [c, items.filter(x => x.categories[0] === c)]).filter(([, xs]) => xs.length);
    listEl.innerHTML = groups.map(([c, xs]) => `<section class="ex-group">
      ${state.category ? '' : `<div class="section-title">${esc(c)} <span class="chip-n">${xs.length}</span></div>`}
      <ul class="list cols">${xs.map(row).join('')}</ul></section>`).join('');
  }
  drawChips();
  draw();
}

// Map muscle names to their Muscles articles (first keyword match wins).
const MUSCLE_LINKS = [
  [/quadric|vastus|rectus femoris/i, 'quadriceps'], [/glute|piriformis|hip rotator/i, 'glutes'], [/hamstring|biceps femoris/i, 'hamstrings'],
  [/adductor|gracilis/i, 'adductors'], [/hip flexor/i, 'hip-flexors'], [/gastroc|soleus|calf|calves|tibialis|fibularis|achilles/i, 'lower-leg'],
  [/pector|serratus/i, 'chest'], [/deltoid|shoulders/i, 'deltoids'], [/rotator cuff|supraspinatus|infraspinatus|teres minor/i, 'rotator-cuff'],
  [/lat|teres major/i, 'lats'], [/trap|rhomboid|levator scapulae/i, 'upper-back'], [/triceps/i, 'triceps'], [/biceps|brachialis|brachioradialis/i, 'elbow-flexors'],
  [/forearm/i, 'forearm'], [/erector|quadratus lumborum|multifidus/i, 'back-extensors'],
  [/abdomin|oblique|core/i, 'abdominals'],
];
const muscleLink = m => {
  const hit = MUSCLE_LINKS.find(([re]) => re.test(m));
  return hit ? `<a href="#/knowledge/muscles/${hit[1]}">${esc(m)}</a>` : esc(m);
};

/** Demo video: a local file (e.g. 'videos/goblet-squat.mp4'), or a YouTube / Vimeo link. */
function videoBlock(x) {
  const v = x.video;
  if (!v) return `<div class="ex-video ex-video-empty muted small">No video yet</div>`;
  const yt = v.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  const vm = v.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}` : vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
  if (src) return `<div class="ex-video"><iframe src="${esc(src)}" title="${esc(x.name)} demo" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>
    <a class="small" href="${esc(v)}" target="_blank" rel="noopener">Open video in a new tab</a>`;
  return `<div class="ex-video"><video controls playsinline preload="metadata" ${x.poster ? `poster="${esc(x.poster)}"` : ''}><source src="${esc(v)}">Your browser can't play this video.</video></div>`;
}

function renderDetail(ctx, id) {
  const x = EXERCISES.find(e => e.id === id);
  if (!x) { ctx.setTitle('Not found'); ctx.el.append(h('<p class="empty">Exercise not found.</p>')); return; }
  ctx.setTitle(x.name);
  const st = x.kind === 'stretch';

  const ul = items => `<ul class="ex-list">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
  const ol = items => `<ol class="ex-steps">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ol>`;
  const sec = (title, inner, cls = '') => inner ? `<section class="card ex-sec ${cls}"><h3>${title}</h3>${inner}</section>` : '';
  const joints = x.joints?.length ? `<div class="table-wrap"><table><thead><tr><th>Joint</th><th>${st ? 'Movement creating the stretch' : 'Movement (lifting phase)'}</th><th>Plane</th></tr></thead><tbody>${x.joints.map(([j, m, p]) => `<tr><td>${esc(j)}</td><td>${esc(m)}</td><td>${esc(p)}</td></tr>`).join('')}</tbody></table></div>` : '';

  ctx.el.append(h(`<div class="stack prose ex-detail">
    <div class="card stack detail-grid" style="align-items:center">
      <div class="stack">
        <div class="tags">
          ${x.categories.map(c => `<span class="tag">${esc(c)}</span>`).join('')}
          <span class="tag">${esc(x.kind === 'stretch' ? x.pattern : x.pattern + ' pattern')}</span>
          ${x.fn ? `<span class="tag">${esc(x.fn)}</span>` : ''}
          <span class="tag">${esc(x.equipment)}</span>
          <span class="tag ${x.level === 'Beginner' ? 'ok' : x.level === 'Advanced' ? 'danger' : 'warn'}">${esc(x.level)}</span>
        </div>
        <dl class="kv">
          <dt>${st ? 'Stretches' : 'Primary'}</dt><dd>${x.primary.map(muscleLink).join(', ')}</dd>
          ${x.secondary.length ? `<dt>${st ? 'Also' : 'Secondary'}</dt><dd>${x.secondary.map(muscleLink).join(', ')}</dd>` : ''}
          ${x.dose ? `<dt>${st ? 'Dose' : 'Start with'}</dt><dd>${esc(x.dose)}</dd>` : ''}
          ${st ? `<dt>Use in</dt><dd>${x.pattern === 'Dynamic stretch' ? 'Warm-up (prepares muscles and joints for movement)' : 'Cool-down (maintains or develops flexibility)'}</dd>` : ''}
        </dl>
      </div>
      ${videoBlock(x)}
    </div>
    <nav class="chips ex-jump" aria-label="Jump to section">
      ${[['setup', 'Set-up'], ['execution', 'Execution'], ['breathing', 'Breathing'], ['stability', 'Stability'], ['joints', 'Joint actions'], ['coaching', 'Coaching'], ['safety', 'Safety'], ['options', 'Options']]
        .map(([id, t]) => `<button type="button" class="chip" data-jump="${id}">${t}</button>`).join('')}
    </nav>
    <div class="detail-grid">
      ${sec('1. Set-up: from the ground up', x.setup && ol(x.setup), 'span-2" id="ex-setup')}
      ${sec('2. Execution', x.execution && ol(x.execution), 'span-2" id="ex-execution')}
      ${sec('Breathing & bracing', x.breathing && `<p>${esc(x.breathing)}</p>`, '" id="ex-breathing')}
      ${sec(st ? 'Keep still' : 'Stability: what stays still', x.stability && ul(x.stability), '" id="ex-stability')}
      ${sec('Joint actions', joints, 'span-2" id="ex-joints')}
      ${sec('Coaching cues', ul(x.cues), '" id="ex-coaching')}
      ${sec('Common mistakes', ul(x.mistakes))}
      ${sec('Safety & who should modify', x.safety && ul(x.safety), 'span-2 ex-safety" id="ex-safety')}
      ${sec('Regressions (easier)', ul(x.regressions), '" id="ex-options')}
      ${sec('Progressions (harder)', ul(x.progressions))}
      ${(() => { const l = ladderOf(x.id); if (!l) return '';
        const N = Object.fromEntries(EXERCISES.map(e => [e.id, e.name]));
        return sec(`Progression ladder · ${esc(LADDER_LABEL(l.key))}`, `<ol class="ladder">${l.list.map((id, i) => `<li class="${i === l.step ? 'here' : i < l.step ? 'done' : ''}">${i === l.step ? `<strong>${esc(N[id])}</strong> <span class="muted small">this exercise</span>` : `<a href="#/exercises/${id}">${esc(N[id])}</a>`}</li>`).join('')}</ol>
          <p class="small muted" style="margin:8px 0 0">Move up a step once the client hits the top of the target on every set in 2 sessions in a row; step down if they fall short of the bottom of the target (or report pain) twice running. Workouts suggest both automatically.</p>`, 'span-2" id="ex-ladder'); })()}
    </div>
  </div>`));
  ctx.el.querySelector('.ex-jump').addEventListener('click', e => {
    const b = e.target.closest('[data-jump]'); if (!b) return;
    document.getElementById('ex-' + b.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
