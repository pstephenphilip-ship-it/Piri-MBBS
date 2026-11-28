// build_T9.js — Edexcel GCSE Biology 1BI0 Topic 9 Ecosystems and material cycles (one deck, both tiers)
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_T9.js
'use strict';
const path = require('path');
const assert = require('assert');
const T = require('./edx_bio_template');
const { calc, sf, C } = T;

const DECK = {
  topic: 9,
  title: 'Ecosystems and material cycles',
  shortTitle: 'T9',
  subtitle: 'Communities, sampling, biomass, biodiversity, food security and the carbon, water and nitrogen cycles',
  specRange: '9.1–9.18B',
  pOnly: [],
  paper: 'Paper 2',
  keywords: ['Ecosystems', 'Quadrats', 'Biomass', 'Biodiversity', 'Material cycles', 'Decomposition'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const B = { p: true };

// ======================= CALCULATIONS (asserted) =======================
const QUAD = [3, 5, 2, 0, 4, 6, 1, 3, 5, 1];
const qMean = QUAD.reduce((a, b) => a + b, 0) / QUAD.length;
calc('quadrat mean', qMean, 3, 1e-12);
calc('density per m² (0.25 m² quadrat)', qMean / 0.25, 12, 1e-12);
calc('field area 20 × 30', 20 * 30, 600);
calc('population estimate', qMean / 0.25 * 600, 7200, 1e-9);
calc('YT density 2.5 / 0.25', 2.5 / 0.25, 10, 1e-12);
calc('YT population 10 × 400', 10 * 400, 4000);
calc('YT2 mean 1.5 per 1 m² × 50 × 80', 1.5 * 50 * 80, 6000, 1e-9);
calc('YT3 0.5 m quadrat area', 0.5 * 0.5, 0.25, 1e-12);
calc('% cover 37 of 100 squares', 37 / 100 * 100, 37, 1e-12);
calc('R2 mean 4 per 0.25 m² × 200 m²', 4 / 0.25 * 200, 3200, 1e-9);
const TRANS = [[0, 10, 5], [2, 20, 10], [4, 35, 30], [6, 55, 55], [8, 80, 75], [10, 95, 85]];
for (let i = 1; i < TRANS.length; i++) { assert(TRANS[i][1] > TRANS[i - 1][1]); assert(TRANS[i][2] > TRANS[i - 1][2]); }
const PYR = [['producers (grass)', 5000], ['primary consumers (rabbits)', 450], ['secondary consumers (foxes)', 40]];
const eff = (a, b) => b / a * 100;
calc('efficiency producers → primary', eff(5000, 450), 9, 1e-9);
calc('efficiency primary → secondary (3 s.f.)', sf(eff(450, 40), 3), 8.89, 1e-9);
calc('energy grass 20000 → rabbit 2000', eff(20000, 2000), 10, 1e-9);
calc('energy lost grass → rabbit', 20000 - 2000, 18000);
calc('YT eff 2000 → 150', eff(2000, 150), 7.5, 1e-9);
calc('YT eff 150 → 12', eff(150, 12), 8, 1e-9);
calc('YT 10% of 8000 kJ', 0.10 * 8000, 800, 1e-9);
calc('R3 eff 1200 → 96', eff(1200, 96), 8, 1e-9);
calc('FQ eff 3500 → 280', eff(3500, 280), 8, 1e-9);
calc('HW eff 25000 → 2250', eff(25000, 2250), 9, 1e-9);
const DECAY = [[5, 8], [15, 18], [25, 32], [35, 40], [45, 22], [55, 6]];
calc('leaf mass lost 2.0 → 1.4 g', 2.0 - 1.4, 0.6, 1e-12);
calc('% mass lost', (2.0 - 1.4) / 2.0 * 100, 30, 1e-9);
calc('rate of decay per week', (2.0 - 1.4) / 4, 0.15, 1e-12);
calc('YT decay 5.0 → 3.8 g in 6 weeks', (5.0 - 3.8) / 6, 0.2, 1e-12);
calc('YT decay % lost', (5.0 - 3.8) / 5.0 * 100, 24, 1e-9);
calc('FQ quadrat 2.5 per 0.25 m² × 120 m²', 2.5 / 0.25 * 120, 1200, 1e-9);
calc('HW % cover 64 of 100', 64, 64);

// ======================= DECK-SPECIFIC drawing helpers =======================
function ball(s, cx, cy, r, fill, edge, lw = 0.75) { s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: fill ? { color: fill } : { type: 'none' }, line: { color: edge || fill, width: lw } }); }
function oval(s, cx, cy, w, h, fill, edge, o = {}) {
  s.addShape(SH.OVAL, { x: cx - w / 2, y: cy - h / 2, w, h, fill: fill ? { color: fill, transparency: o.tr || 0 } : { type: 'none' },
    line: edge ? { color: edge, width: o.lw || 1, dashType: o.dash } : { type: 'none' } });
}
function poly(s, pts, fill, edge, o = {}) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 0.01, h = Math.max(...ys) - y0 || 0.01;
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w, h, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), { close: true }],
    fill: fill ? { color: fill, transparency: o.tr || 0 } : { type: 'none' }, line: edge ? { color: edge, width: o.lw || 1 } : { type: 'none' } });
}
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
const tcell = (t, i, o = {}) => ({ text: t, options: Object.assign({ fill: { color: i % 2 ? C.white : C.cardBlue } }, o) });
const table = (s, rows, o) => s.addTable(rows, Object.assign({ fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } }, o));
function stepBoxes(s, x, y, w, items, o = {}) {
  const h = o.h || 0.62, gap = o.gap || 0.15;
  items.forEach(([t, col], i) => {
    const yy = y + i * (h + gap);
    box(s, x, yy, w, h, col || C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
    ball(s, x + 0.3, yy + h / 2, 0.19, C.blue, C.blue); label(s, x + 0.11, yy + h / 2 - 0.15, 0.38, String(i + 1), { size: 11, bold: true, color: C.white, h: 0.3 });
    s.addText(T.rich(t), { x: x + 0.6, y: yy, w: w - 0.7, h, fontFace: 'Calibri', fontSize: o.size || 11, valign: 'middle', margin: 0, color: C.text });
    if (i < items.length - 1) arrow(s, x + 0.3, yy + h, x + 0.3, yy + h + gap, C.ink, 1.25);
  });
}
// ---- cycle / food-web diagrams: nodes are rounded boxes; links are clipped arrows with labels ----
function node(s, n) {
  box(s, n.x, n.y, n.w, n.h, n.fill || C.white, n.edge || '5A8A6A', { shape: SH.ROUNDED_RECTANGLE, r: 0.12, lw: 1.5 });
  label(s, n.x + 0.03, n.y, n.w - 0.06, n.t, { size: n.size || 10.5, bold: true, h: n.h, color: n.col || C.ink });
}
function clip(n, dx, dy) { const t = Math.min(dx ? n.w / 2 / Math.abs(dx) : 1e9, dy ? n.h / 2 / Math.abs(dy) : 1e9); return t; }
function link(s, a, b, text, o = {}) {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  let dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy); dx /= L; dy /= L;
  const off = o.off || 0, nx = -dy * off, ny = dx * off;
  const ta = clip(a, dx, dy) + 0.04, tb = clip(b, dx, dy) + 0.06;
  const x1 = ax + dx * ta + nx, y1 = ay + dy * ta + ny, x2 = bx - dx * tb + nx, y2 = by - dy * tb + ny;
  arrow(s, x1, y1, x2, y2, o.col || C.ink, o.w || 1.75);
  if (text) {
    const mx = (x1 + x2) / 2 + (o.lx || 0), my = (y1 + y2) / 2 + (o.ly || 0), lw = o.lw || 1.5;
    label(s, mx - lw / 2, my - 0.15, lw, text, { size: o.size || 9.5, h: o.lh || 0.3, color: o.col || C.ink, bold: true, align: o.align || 'center' });
  }
}
const G = '2E7D4F', BL = '2F6DB5', BR = '8A5A2B', GR = '6B7385';
// pseudo-random (deterministic) scatter for plants in a field
function rng(seed) { let x = seed; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
function plant(s, x, y, col = G) { line(s, x, y, x, y - 0.1, col, 1); ball(s, x, y - 0.12, 0.035, 'F2C200', 'B8960A', 0.5); }

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Ecosystems and cycles',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • communities, sampling, biomass, biodiversity, cycles • Core Practical 9.5` },
    { icon: 'H', text: 'Higher & Foundation in one deck • BIOLOGY ONLY slides are marked' },
    { icon: '9', text: 'Topic 9 of 9 • assessed on Paper 2' },
  ],
  footer: 'Pearson Edexcel GCSE (9–1) Biology 1BI0 • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'Topic 9 Ecosystems and material cycles. Paper 2. Search confirmed (secondary sources): 9.5 Core Practical quadrats and belt transects; 9.7B trophic levels and pyramids of biomass; 9.8B efficiency of biomass transfer; 9.9 human interactions; 9.10 maintaining biodiversity; 9.11B food security; 9.12 cycling of materials; 9.13 carbon cycle; 9.18B factors affecting decomposition. Codes 9.6 and 9.14–9.17 are from memory. See SPEC_T9.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '9.1–9.4', text: 'Describe **levels of organisation**, **interdependence**, **competition**, abiotic and biotic factors, **parasitism** and **mutualism**.' },
  { code: '9.5–9.6', text: '**Core Practical:** use **quadrats** and **belt transects**; estimate **population size**.' },
  { code: '9.7B–9.8B', text: 'Explain **pyramids of biomass**; calculate the **efficiency** of biomass transfer.' },
  { code: '9.9–9.10', text: 'Explain human effects on **biodiversity** and how it is **maintained**.' },
  { code: '9.11B', text: 'Describe the factors affecting **food security**.' },
  { code: '9.12–9.13', text: 'Explain the role of **decomposers** and the **carbon cycle**.' },
  { code: '9.14–9.15', text: 'Explain the **water cycle**, **potable water** and the **nitrogen cycle**.' },
  { code: '9.16B–9.18B', text: 'Use **indicator species**; explain factors affecting **decomposition**.' },
], { subtitle: `Specification ${DECK.specRange} • by the end of this topic you can…`, notes: 'B suffix = biology only: 9.7B, 9.8B, 9.11B, 9.16B, 9.17B, 9.18B. No Higher-only statements believed (low-medium confidence: one secondary source flags indicator species as possibly Higher). Codes 9.6 and 9.14–9.17 are from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
{
  const s = D.contentHeader('Where this fits', `Specification ${DECK.specRange} • Topic 9 is assessed on Paper 2`, { tag: 'Context' });
  const nodes = [
    ['9.1–9.4', 'Communities and relationships', 'BOTH COURSES'],
    ['9.5–9.6', 'CP quadrats, transects; population size', 'BOTH COURSES'],
    ['9.7B–9.8B', 'Pyramids and efficiency', 'BIOLOGY ONLY'],
    ['9.9–9.10', 'Biodiversity: threats and conservation', 'BOTH COURSES'],
    ['9.11B', 'Food security', 'BIOLOGY ONLY'],
    ['9.12–9.15', 'Carbon, water and nitrogen cycles', 'BOTH COURSES'],
    ['9.16B–9.18B', 'Indicator species; decomposition', 'BIOLOGY ONLY'],
  ];
  box(s, 0.45, 1.3, 2.3, 0.7, C.ink, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  label(s, 0.45, 1.3, 2.3, 'Topic 9\nEcosystems and cycles', { h: 0.7, size: 12, bold: true, color: C.white });
  line(s, 1.0, 2.0, 1.0, 2.15 + 6 * 0.62 + 0.27, C.blue, 1.5);
  nodes.forEach(([code, txt, tg], i) => {
    const y = 2.15 + i * 0.62;
    line(s, 1.0, y + 0.27, 1.45, y + 0.27, C.blue, 1.5);
    box(s, 1.45, y, 5.6, 0.54, tg === 'BIOLOGY ONLY' ? 'E3F2E8' : C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    s.addText([{ text: code + '   ', options: { bold: true, color: C.blue } }, { text: txt, options: { color: C.text } }], { x: 1.6, y, w: 4.1, h: 0.54, fontFace: 'Calibri', fontSize: 11, valign: 'middle', margin: 0 });
    D.pill(s, 5.7, y + 0.12, tg, tg === 'BIOLOGY ONLY' ? C.blue : C.grey, 1.25);
  });
  label(s, 0.45, 6.6, 6.6, 'Links: Topic 1 enzymes • Topic 4 evolution • Topic 6 photosynthesis • Topic 8 respiration', { size: 10.5, italic: true, color: C.grey });
  box(s, 7.35, 1.3, 5.53, 2.75, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  s.addText([
    { text: 'How this is assessed', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.white, breakLine: true } },
    ...D.para([
      'Topic 9 is tested on **Paper 2** (1 h 45 min, 100 marks).',
      'Combined Science 1SC0 tests the statements **without** a B.',
      'Maths: **means**, **population estimates**, **% cover**, **efficiency**, **rates of decay**.',
      '**Core Practical 9.5**: quadrats and belt transects.',
    ], { size: 11.5, color: 'E6F4EA' }),
  ], { x: 7.55, y: 1.4, w: 5.15, h: 2.55, valign: 'top', margin: 0, fontFace: 'Calibri' });
  box(s, 7.35, 4.2, 5.53, 2.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  s.addText([
    { text: 'One deck for both courses and tiers', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.orange, breakLine: true } },
    ...D.para([
      '**BIOLOGY ONLY** pill: pyramids and efficiency, food security, indicator species, decomposition.',
      'No Higher-only statements are believed to be in Topic 9.',
      'Higher students should push the **evaluate** questions and the 6-mark answer.',
    ], { size: 11.5 }),
  ], { x: 7.55, y: 4.3, w: 5.15, h: 2.45, valign: 'top', margin: 0, fontFace: 'Calibri' });
  D.notes(s, 'Combined Science route: skip slides 13–14 (pyramids, efficiency), 18 (food security), 23–24 (indicator species, decomposition), recap 3, recap 5 Q3–Q4 and the matching key words, full question part (d) and homework Q3 and Q5. Check codes against the Pearson PDF (see SPEC_T9.md).');
  reg(s, 'Where this fits');
}

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'Topic 6 • plants', q: 'Write the word equation for **photosynthesis**.' },
  { from: 'Topic 8 • respiration', q: 'Which gas is released by **aerobic respiration**?' },
  { from: 'Topic 1 • enzymes', q: 'What happens to an enzyme at a **very high** temperature?' },
  { from: 'Topic 4 • evolution', q: 'Give **one** reason a species may become **extinct**.' },
  { from: 'KS3 • food chains', q: 'What do the **arrows** in a food chain show?' },
  { from: 'KS3 • maths', q: 'Calculate the **mean** of 3, 5, 2, 0 and 5.' },
], { subtitle: 'Recall from Topics 1, 4, 6 and 8 and KS3 • 6 minutes • no notes', notes: 'ANSWERS\n1. carbon dioxide + water → glucose + oxygen (light energy, chlorophyll).\n2. Carbon dioxide.\n3. It is denatured: the active site changes shape.\n4. Any one: new predator; new disease; habitat destroyed; new competitor; climate change.\n5. The transfer of energy (biomass) from one organism to the next.\n6. 15 ÷ 5 = 3.' }), 'Retrieval starter');

// ======================= 5 LEVELS + INTERDEPENDENCE =======================
reg(D.contentSlide({
  title: 'Ecosystems and interdependence',
  subtitle: 'Specification 9.1–9.2 • levels of organisation; competition',
  tag: '9.1–9.2', caption: 'a woodland food web: arrows show the transfer of energy',
  draw: (s, p) => {
    const N = {
      grass: { x: 0.8, y: 5.05, w: 1.5, h: 0.5, t: 'grass', fill: 'E3F2E8' },
      oak: { x: 4.6, y: 5.05, w: 1.5, h: 0.5, t: 'oak leaves', fill: 'E3F2E8' },
      rabbit: { x: 0.8, y: 3.75, w: 1.5, h: 0.5, t: 'rabbit' },
      cat: { x: 4.6, y: 3.75, w: 1.5, h: 0.5, t: 'caterpillar' },
      fox: { x: 0.8, y: 2.45, w: 1.5, h: 0.5, t: 'fox' },
      tit: { x: 4.6, y: 2.45, w: 1.5, h: 0.5, t: 'blue tit' },
      hawk: { x: 2.7, y: 1.5, w: 1.5, h: 0.5, t: 'sparrowhawk' },
    };
    Object.values(N).forEach(n => node(s, n));
    link(s, N.grass, N.rabbit); link(s, N.grass, N.cat); link(s, N.oak, N.cat); link(s, N.cat, N.tit);
    link(s, N.rabbit, N.fox); link(s, N.tit, N.hawk); link(s, N.rabbit, N.hawk);
    label(s, 2.35, 5.6, 2.2, 'producers at the bottom', { size: 9.5, italic: true, color: GR, h: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    '**Individual** → **population** (one species in an area) → **community** (all the populations) → **ecosystem** (the community **and** its non-living environment).',
    '**Interdependence:** species depend on each other for **food**, **shelter**, **pollination** and **seed dispersal**. A change in one population affects others.',
    '**Competition:** animals compete for **food**, **mates** and **territory**; plants compete for **light**, **water**, **space** and **mineral ions**.',
  ],
  worked: { head: 'Explain', q: 'Blue tits are killed by disease. Suggest what happens to the caterpillars and the oak.',
    steps: [['Prey', 'fewer predators eat caterpillars'], ['Caterpillars', 'population increases'], ['Oak', 'more leaves eaten'], ['Answer', 'changes spread through the web: interdependence']], size: 11 },
  qc: 'What is the difference between a **community** and an **ecosystem**?',
  notes: 'QUICK CHECK ANSWER: a community is all the living populations in an area (1); an ecosystem is the community plus the abiotic (non-living) environment (1).\nSpec 9.1–9.2.',
}), '9.1–9.2 Interdependence');

// ======================= 6 ABIOTIC AND BIOTIC =======================
{
  const s = D.contentHeader('Abiotic and biotic factors', 'Specification 9.3 • what affects the distribution and size of populations', { tag: '9.3' });
  D.card(s, 0.45, 1.3, 4.05, 3.3, 'Abiotic (non-living)', ['**Light intensity**', '**Temperature**', '**Water** availability', '**Mineral ions** in soil; soil pH', '**Oxygen** in water; **CO₂** for plants', '**Wind**; **pollutants**'], { size: 12.5 });
  D.card(s, 4.65, 1.3, 4.05, 3.3, 'Biotic (living)', ['**Food** availability', 'New **predators**', 'New **pathogens** (disease)', '**Competition** from another species', '**Parasites**'], { size: 12.5 });
  D.workedSteps(s, 8.85, 1.3, 4.03, 3.3, 'Exam technique', 'A pond becomes warmer. Explain the effect on fish.', [['Abiotic', 'warm water holds **less oxygen**'], ['Effect', 'less aerobic respiration'], ['Answer', 'fish may die or move away']], { size: 12 });
  D.card(s, 0.45, 4.75, 12.43, 1.5, 'Remember', ['A **change** in a factor (e.g. a new predator, a drought) can make a population **rise or fall**; other populations that depend on it change too.', 'In exams, always link the factor to a **process**: light → **photosynthesis**; oxygen → **respiration**; temperature → **enzymes**.'], { size: 12, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Classify as abiotic or biotic: **soil pH**, **a new disease**, **light intensity**, **grey squirrels competing with red squirrels**.');
  D.notes(s, 'QUICK CHECK ANSWER: soil pH abiotic; new disease biotic; light intensity abiotic; competition biotic (2 marks for all four, 1 for three).\nSpec 9.3.');
  reg(s, '9.3 Abiotic and biotic factors');
}

// ======================= 7 PARASITISM AND MUTUALISM =======================
{
  const s = D.contentHeader('Parasitism and mutualism', 'Specification 9.4 • feeding relationships between species', { tag: '9.4' });
  const rows = [[HDR(''), HDR('Parasitism'), HDR('Mutualism')], ...[
    ['Definition', 'One organism (the **parasite**) lives on or in a **host** and **benefits**; the host is **harmed**.', '**Both** species **benefit**.'],
    ['Examples', 'fleas on dogs; head lice; tapeworms in the gut; mistletoe on trees', 'cleaner fish and larger fish; oxpecker birds on buffalo; **nitrogen-fixing bacteria** in legume **root nodules**; bees and flowers'],
    ['What each gets', 'parasite: food and shelter; host: harmed (loses nutrients, disease)', 'e.g. bacteria get sugars; plant gets nitrogen compounds'],
  ].map(([a, b, c], i) => [tcell(a, i, { bold: true }), tcell(b.replace(/\*\*/g, ''), i), tcell(c.replace(/\*\*/g, ''), i)])];
  table(s, rows, { x: 0.45, y: 1.3, w: 12.43, colW: [2.0, 5.2, 5.23], rowH: 0.85, fontSize: 12.5 });
  D.workedSteps(s, 0.45, 4.95, 12.43, 1.3, 'Explain', 'Why is a tapeworm a parasite and not a mutualist?', [['Tapeworm', 'absorbs digested food in the host’s gut'], ['Answer', 'it benefits but the host is harmed (loses nutrients), so it is parasitism']], { size: 12 });
  D.quickCheck(s, 'Explain why the relationship between **legumes** and **nitrogen-fixing bacteria** is mutualism.');
  D.notes(s, 'QUICK CHECK ANSWER: bacteria get sugars / food / shelter from the plant (1); plant gets nitrogen compounds (nitrates / ammonium) for proteins (1); both benefit.\nSpec 9.4.');
  reg(s, '9.4 Parasitism and mutualism');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 9.1–9.4 • communities and relationships', [
  { q: 'Define the term **population**.', marks: 1, ms: 'All the organisms of one species living in an area (1).' },
  { q: 'Give **two** resources that plants compete for.', marks: 2, ms: 'Any two: light; water; space; mineral ions (1 each).' },
  { q: 'Explain how a **drop in soil water** could reduce the population of rabbits in a field.', marks: 2, ms: 'Less water: plants / grass grow less (less photosynthesis) (1); less food for rabbits / more competition, so fewer survive (1).' },
  { q: 'Describe the difference between **parasitism** and **mutualism**, with an example of each.', marks: 2, ms: 'Parasitism: one benefits and the host is harmed, e.g. flea / tapeworm (1); mutualism: both benefit, e.g. nitrogen-fixing bacteria in root nodules / cleaner fish (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 CP QUADRATS =======================
reg(D.contentSlide({
  title: 'Core Practical: quadrats',
  subtitle: 'Specification 9.5–9.6 • estimating the size of a population',
  tag: '9.5 CP', cp: true, caption: 'random quadrats in a 20 m × 30 m field: coordinates from random numbers',
  draw: (s, p) => {
    const fx = 0.9, fy = 1.55, fw = 5.2, fh = 3.15;
    box(s, fx, fy, fw, fh, 'DFF0D8', '7FA86E', { lw: 1.5 });
    const r = rng(7); for (let i = 0; i < 70; i++) plant(s, fx + 0.1 + r() * (fw - 0.2), fy + 0.2 + r() * (fh - 0.3));
    [[0.4, 0.4], [2.5, 0.25], [4.1, 0.6], [1.3, 1.7], [3.3, 1.6], [0.6, 2.7], [2.2, 2.6], [4.3, 2.4]].forEach(([dx, dy]) => box(s, fx + dx, fy + dy, 0.4, 0.4, null, C.red, { lw: 1.75 }));
    arrow(s, fx, fy + fh + 0.12, fx + fw, fy + fh + 0.12, GR, 1.25); label(s, fx, fy + fh + 0.14, fw, '30 m tape measure (x)', { size: 9.5, h: 0.28, color: GR });
    arrow(s, fx - 0.2, fy + fh, fx - 0.2, fy, GR, 1.25); label(s, 0.45, fy + 1.4, 0.3, 'y', { size: 10, h: 0.3, color: GR });
    table(s, [[HDR('Quadrat'), ...QUAD.map((_, i) => HDR(String(i + 1)))], [tcell('Daisies', 0, { bold: true }), ...QUAD.map(v => tcell(String(v), 0, { align: 'center' }))]], { x: 0.75, y: 5.35, w: 5.5, colW: [1.0, ...QUAD.map(() => 0.45)], rowH: 0.24, fontSize: 9.5 });
  },
  head: 'Method',
  lines: [
    'Lay two **tape measures** at right angles; use a **random number** generator to choose coordinates.',
    'Place a **quadrat** (e.g. 0.5 m × 0.5 m = **0.25 m²**) and **count** the plants (or estimate **% cover**).',
    'Repeat for many quadrats (e.g. 10+) and calculate the **mean**.',
    '**Random** placement avoids **bias**; more quadrats give a more **representative** result.',
  ],
  worked: { head: 'Estimate the population', q: 'Mean = 3 daisies per 0.25 m² quadrat; field = 20 m × 30 m.',
    steps: [['Per m²', '3 ÷ 0.25 = 12 per m²'], ['Area', '20 × 30 = 600 m²'], ['Answer', '12 × 600 = **7200 daisies**']], size: 11 },
  workedH: 1.75,
  qc: 'Why must quadrats be placed **randomly**?',
  notes: `QUICK CHECK ANSWER: to avoid bias (e.g. choosing areas with more plants) (1); so the sample is representative of the whole field (1).\nData: ${QUAD.join(', ')}; mean ${qMean} (checked). Spec 9.5 Core Practical (search-confirmed); 9.6 population estimates (code from memory).`,
}), '9.5 CP quadrats');

// ======================= 10 CP BELT TRANSECT =======================
reg(D.contentSlide({
  title: 'Core Practical: belt transects',
  subtitle: 'Specification 9.5 • how distribution changes across a habitat',
  tag: '9.5 CP', cp: true, caption: 'model results: a transect from under a tree into an open field',
  draw: (s, p) => {
    const g = { x: 1.3, y: 1.65, w: 4.6, h: 3.1, xmin: 0, xmax: 10, xstep: 2, ymin: 0, ymax: 100, ystep: 20, xlabel: 'distance from tree trunk (m)', ylabel: 'percentage', grid: true };
    axes(s, g);
    const Ls = TRANS.map(r => [r[0], r[1]]), Cs = TRANS.map(r => [r[0], r[2]]);
    plotLine(s, g, Ls, 'E0A020', 2); points(s, g, Ls, 'E0A020'); plotLine(s, g, Cs, G, 2); points(s, g, Cs, G);
    box(s, 1.45, 1.7, 0.25, 0.08, 'E0A020', 'E0A020'); label(s, 1.75, 1.6, 2.6, 'light (% of full sunlight)', { size: 9.5, h: 0.28, align: 'left' });
    box(s, 1.45, 2.0, 0.25, 0.08, G, G); label(s, 1.75, 1.9, 2.6, '% cover of grass', { size: 9.5, h: 0.28, align: 'left' });
  },
  head: 'Method',
  lines: [
    'Lay a **tape measure** in a line across a habitat where conditions change (e.g. shade → open; sea → land).',
    'Place a **quadrat** at **regular intervals** (e.g. every 2 m) along the line.',
    'Record **% cover** or numbers of each species, and measure an **abiotic factor** (light meter, soil moisture, pH).',
    'Look for a **correlation** between the abiotic factor and the distribution.',
  ],
  worked: { head: 'Conclude', q: 'Describe and explain the pattern in the graph.',
    steps: [['Pattern', 'grass cover increases as light increases'], ['Explain', 'more light → more photosynthesis → more growth'], ['Caution', 'correlation only: water, soil also change']], size: 11 },
  workedH: 1.75,
  qc: 'When should you use a **belt transect** rather than random quadrats?',
  notes: 'QUICK CHECK ANSWER: when studying how the distribution of a species changes along a gradient / from one area to another, e.g. with distance from a tree or the sea (1).\nModel data (asserted increasing). Spec 9.5 Core Practical.',
}), '9.5 CP belt transects');

// ======================= 11 PRACTICE: POPULATION SIZE =======================
{
  const s = D.contentHeader('Practice: estimating population size', 'Specification 9.5–9.6 • quadrat calculations', { tag: '9.6' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A 0.25 m² quadrat is divided into **100 squares**. Buttercups fill **37** squares.', [['% cover', '37 ÷ 100 × 100 = **37%**'], ['Then', 'repeat in many random quadrats and find the mean'], ['Tip', 'count a square if more than half is covered'], ['Answer', 'mean % cover estimates the area covered by the species']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Mean = **2.5** dandelions per **0.25 m²** quadrat. The lawn is **400 m²**. Estimate the population.',
    '**2** Mean = **1.5** thistles per **1 m²** quadrat in a **50 m × 80 m** field. Estimate the population.',
    '**3** Calculate the area of a **50 cm × 50 cm** quadrat in m².',
    '**4** Give **two** ways to make the estimate more accurate.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the answer an **estimate** and not the exact population?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 2.5 ÷ 0.25 = 10 per m²; × 400 = 4000. 2) 1.5 × 4000 m² = 6000. 3) 0.5 × 0.5 = 0.25 m². 4) more quadrats; random placement; same person counting; clear rules for plants on the edge.\nQUICK CHECK: only a sample of the area was counted; the plants may not be evenly spread.');
  reg(s, '9.6 Practice: population size');
}

// ======================= 12 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 9.5–9.6 • sampling', [
  { q: 'Describe how to place quadrats **randomly** in a field.', marks: 2, ms: 'Two tape measures at right angles / grid (1); random numbers for coordinates (1).' },
  { q: 'Mean = 4 plants per 0.25 m² quadrat. The area is 200 m². Estimate the population.', marks: 2, ms: '4 ÷ 0.25 = 16 per m² (1); × 200 = 3200 (1).' },
  { q: 'Describe how a **belt transect** is used to show the effect of light on a plant’s distribution.', marks: 2, ms: 'Quadrats at regular intervals along a tape line from shade to open (1); count / % cover and measure light intensity at each (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 13 PYRAMIDS (B) =======================
reg(D.contentSlide(Object.assign({
  title: 'Trophic levels and pyramids of biomass',
  subtitle: 'Specification 9.7B • why food chains are short',
  tag: '9.7B', caption: 'a pyramid of biomass (dry mass, g/m²; bar widths not to scale)',
  draw: (s, p) => {
    const W0 = [4.0, 2.2, 0.9], cx = 2.6, h = 0.75, yb = 4.85;
    PYR.forEach(([n, v], i) => {
      const y = yb - i * (h + 0.08), w = W0[i];
      box(s, cx - w / 2, y, w, h, ['B9E0A5', 'F7D79A', 'F2A99A'][i], ['5A8A3A', 'B8860B', 'B5655B'][i], { lw: 1.25 });
      label(s, cx - w / 2, y, w, `**${v}**`, { size: 12, h });
      label(s, 0.6, y + h + 0.0 - 0.32, 2.4, '', { size: 1, h: 0.01 });
    });
    PYR.forEach(([n], i) => label(s, cx + W0[i] / 2 + 0.08, yb - i * 0.83 + 0.22, 2.2, n, { size: 9.5, h: 0.32, align: 'left' }));
    label(s, 0.7, 1.6, 5.6, 'Energy (biomass) is lost at every level: about **90%** is not passed on.', { size: 10.5, h: 0.45 });
      },
  head: 'Key ideas',
  lines: [
    'Each feeding level in a food chain is a **trophic level**: producers → primary → secondary → tertiary consumers.',
    'Only a small fraction (often around **10%**) of the biomass/energy is passed on. The rest is lost:',
    '**respiration** (energy released, heat lost); **movement** and keeping warm; **egested** waste (faeces); parts **not eaten** (roots, bones); **excretion** (urea).',
    'So there is less biomass at each level: the **pyramid** narrows, and food chains rarely have more than **4–5** levels.',
  ],
  worked: { head: 'Explain', q: 'Why are there very few top predators?',
    steps: [['Loss', 'energy lost at each level (respiration, waste)'], ['Top', 'very little biomass left at the top'], ['Answer', 'only enough to support a small number']], size: 11 },
  workedH: 1.75,
  qc: 'Give **three** ways biomass is lost between trophic levels.',
  notes: 'QUICK CHECK ANSWER: any three: respiration (energy lost as heat); movement; egestion / faeces; excretion / urea; parts not eaten (1 each).\nSpec 9.7B (biology only; search-confirmed).',
}, B)), '9.7B Pyramids of biomass (BIOLOGY ONLY)');

// ======================= 14 EFFICIENCY (B) =======================
{
  const s = D.contentHeader('Calculating the efficiency of transfer', 'Specification 9.8B • percentage of biomass (or energy) passed on', { tag: '9.8B', p: true });
  D.card(s, 0.45, 1.3, 6.1, 1.5, 'The equation', ['**efficiency (%) = biomass transferred to the next level ÷ biomass at the level below × 100**'], { size: 14 });
  D.workedSteps(s, 0.45, 2.95, 6.1, 3.3, 'My turn', 'Grass 5000 g/m²; rabbits 450 g/m²; foxes 40 g/m².', [['Grass → rabbits', '450 ÷ 5000 × 100 = **9%**'], ['Rabbits → foxes', '40 ÷ 450 × 100 = **8.89%**'], ['Lost', '91% of the grass biomass is not passed on'], ['Answer', 'efficiency is low, about 9%']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Plankton 2000 g/m²; small fish 150 g/m². Calculate the efficiency.',
    '**2** Small fish 150 g/m²; seals 12 g/m². Calculate the efficiency.',
    '**3** A plant has 8000 kJ. About 10% passes to the herbivore. How much is that?',
    '**4** Grass 20 000 kJ; rabbits 2000 kJ. Calculate the energy **lost** and the efficiency.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Explain why eating **plants** (not meat) can feed more people from the same land.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 150 ÷ 2000 × 100 = 7.5%. 2) 12 ÷ 150 × 100 = 8%. 3) 800 kJ. 4) lost 18 000 kJ; efficiency 10%.\nQUICK CHECK: fewer trophic levels (1), so less energy / biomass lost (respiration, waste), so more food available for humans (1).\nSpec 9.8B (biology only; search-confirmed). All values checked.');
  reg(s, '9.8B Efficiency (BIOLOGY ONLY)');
}

// ======================= 15 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 9.7B–9.8B • biomass transfer (biology only)', [
  { q: 'Explain why biomass decreases at each trophic level.', marks: 2, ms: 'Energy released in respiration / lost as heat (1); egestion, excretion or parts not eaten (1).' },
  { q: 'Producers 1200 g/m²; primary consumers 96 g/m². Calculate the efficiency of transfer.', marks: 2, ms: '96 ÷ 1200 × 100 (1); 8% (1).' },
  { q: 'Explain why food chains rarely have more than five trophic levels.', marks: 2, ms: 'Biomass / energy lost at each level (1); not enough left to support another level (1).' },
], { });
reg(R3.s, 'Recap 3');

// ======================= 16 HUMAN EFFECTS =======================
reg(D.contentSlide({
  title: 'Human effects on biodiversity',
  subtitle: 'Specification 9.9 • fish farming, non-indigenous species and eutrophication',
  tag: '9.9', caption: 'eutrophication: how fertiliser run-off kills fish',
  draw: (s, p) => {
    stepBoxes(s, 0.75, 1.5, 5.5, [
      ['**Fertiliser** (nitrates, phosphates) washes into a lake', 'E3F2E8'],
      ['**Algae** grow quickly (algal bloom) and cover the surface', 'E3F2E8'],
      ['**Light** is blocked; plants below cannot photosynthesise and **die**', C.cardBlue],
      ['**Bacteria** decompose dead plants and **respire**, using up **oxygen**', C.cardBlue],
      ['**Oxygen** levels fall; **fish and animals die**', 'FBE5E6'],
    ], { h: 0.6, gap: 0.2, size: 11 });
  },
  head: 'Key ideas',
  lines: [
    '**Biodiversity** is the variety of living organisms in an area. Human activity can **reduce** it.',
    '**Fish farming:** cheap protein; but **waste** and food cause **eutrophication**, **disease** and **parasites** spread to wild fish; escaped fish compete.',
    '**Non-indigenous species** (e.g. grey squirrel, signal crayfish, Japanese knotweed): have no natural **predators**; **out-compete** native species or bring **disease**.',
    '**Eutrophication:** too many nutrients in water → oxygen falls → animals die.',
  ],
  worked: { head: 'Explain', q: 'Why do grey squirrels reduce red squirrel numbers?',
    steps: [['Compete', 'for the same food and habitat'], ['Disease', 'carry squirrelpox, which kills reds'], ['Answer', 'native population falls; biodiversity drops']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why **oxygen levels fall** during eutrophication.',
  notes: 'QUICK CHECK ANSWER: plants die (no light) and are decomposed by bacteria (1); the bacteria respire aerobically, using up the oxygen in the water (1).\nSpec 9.9 (search-confirmed heading: human interactions with ecosystems).',
}), '9.9 Human effects');

// ======================= 17 MAINTAINING BIODIVERSITY =======================
{
  const s = D.contentHeader('Maintaining biodiversity', 'Specification 9.10 • conservation and reforestation', { tag: '9.10' });
  D.card(s, 0.45, 1.3, 4.05, 4.95, 'Methods', ['**Reforestation:** replanting forests that were cut down; restores habitats and food.', '**Conservation of species:** protected areas and **nature reserves**; **captive breeding** and release; **seed banks**.', 'Laws to protect species; limits on **hunting** and **fishing**.', 'Reduce **pollution** and **hedgerow** removal; field margins.'], { size: 12.5 });
  D.card(s, 4.65, 1.3, 4.05, 4.95, 'Why it matters (benefits)', ['Protects **food chains**: species depend on each other.', 'Possible future **medicines** and **crops**.', '**Ecosystem services**: pollination, clean water, soil fertility.', '**Tourism** and jobs; **cultural** and **ethical** reasons.', 'Forests take in **CO₂** (photosynthesis): help limit **climate change**.'], { size: 12.5 });
  D.card(s, 8.85, 1.3, 4.03, 4.95, 'Evaluate: problems', ['**Cost**: who pays for conservation?', 'Conflict with **farmers** and land for **housing**.', 'Captive-bred animals may not survive in the wild; small **gene pool**.', 'Needs **international** cooperation and monitoring.'], { size: 12.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Give **two** benefits of **reforestation**.');
  D.notes(s, 'QUICK CHECK ANSWER: any two: restores habitats; increases biodiversity; absorbs CO₂ (reduces climate change); reduces soil erosion / flooding; resources such as timber (1 each).\nSpec 9.10 (search-confirmed heading).');
  reg(s, '9.10 Maintaining biodiversity');
}

// ======================= 18 FOOD SECURITY (B) =======================
{
  const s = D.contentHeader('Food security', 'Specification 9.11B • having enough safe, nutritious food for everyone', { tag: '9.11B', p: true });
  const F = [['Growing population', 'more people to feed every year'], ['Changing diets', 'more **meat** and dairy: more land and energy lost along food chains'], ['New pests and pathogens', 'destroy crops and livestock; spread with travel and trade'],
    ['Environmental change', '**climate change**, droughts and floods reduce yields'], ['Cost of farming', 'fertilisers, pesticides, fuel and machinery are expensive'], ['Conflict', 'wars disrupt farming and trade']];
  F.forEach(([h, t], i) => {
    const x = 0.45 + (i % 3) * 4.18, y = 1.3 + Math.floor(i / 3) * 1.85;
    D.card(s, x, y, 4.0, 1.7, h, [t], { size: 12.5 });
  });
  D.card(s, 0.45, 5.0, 12.43, 1.25, 'Possible solutions', ['Reduce **waste**; eat less meat; **GM** and selectively bred crops (Topic 4); better pest control; sustainable fishing (quotas, net mesh size).'], { size: 12.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Explain why a rise in **meat-eating** threatens food security.');
  D.notes(s, 'QUICK CHECK ANSWER: animals are an extra trophic level: energy / biomass is lost (respiration, waste) (1); so more land / crops are needed to make the same amount of food (1).\nSpec 9.11B (biology only; search-confirmed).');
  reg(s, '9.11B Food security (BIOLOGY ONLY)');
}

// ======================= 19 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 9.9–9.11B • biodiversity and food security', [
  { q: 'Describe how fertiliser run-off can lead to the death of fish in a lake.', marks: 3, ms: 'Algae grow / algal bloom and block light (1); plants die and are decomposed by bacteria (1); bacteria respire and use up oxygen, so fish die (1).' },
  { q: 'Give **one** problem caused by **fish farming**.', marks: 1, ms: 'Any one: waste causes eutrophication; disease / parasites spread to wild fish; escaped fish compete with wild fish (1).' },
  { q: 'Give **one** reason why maintaining biodiversity is important.', marks: 1, ms: 'Any one: food chains / interdependence; future medicines or crops; ecosystem services; tourism; ethics (1).' },
  { q: 'Give **two** biological factors that threaten **food security**.', marks: 2, ms: 'Any two: increasing population; changing diets / more meat; new pests and pathogens; environmental / climate change (1 each).' },
]);
reg(R4.s, 'Recap 4');

// ======================= 20 CARBON CYCLE =======================
reg(D.contentSlide({
  title: 'Cycling of materials: the carbon cycle',
  subtitle: 'Specification 9.12–9.13 • the role of decomposers',
  tag: '9.12–9.13', caption: 'the carbon cycle',
  draw: (s, p) => {
    const N = {
      air: { x: 2.3, y: 1.5, w: 2.4, h: 0.55, t: 'CO₂ in the air', fill: 'EAF3FB', edge: BL },
      pl: { x: 0.65, y: 3.05, w: 1.6, h: 0.55, t: 'plants', fill: 'E3F2E8' },
      an: { x: 4.55, y: 3.05, w: 1.5, h: 0.55, t: 'animals', fill: 'FBEFD3', edge: BR },
      dead: { x: 2.55, y: 4.2, w: 1.9, h: 0.55, t: 'dead matter, waste', fill: 'EFE6DA', edge: BR },
      ff: { x: 4.55, y: 5.2, w: 1.5, h: 0.5, t: 'fossil fuels', fill: 'E5E5E5', edge: GR },
    };
    Object.values(N).forEach(n => node(s, n));
    link(s, N.air, N.pl, 'photosynthesis', { off: 0.12, col: G, lx: -0.85, ly: -0.05 });
    link(s, N.pl, N.air, 'respiration', { off: 0.12, col: C.red, lx: 0.5, ly: 0.05, lw: 1.0 });
    link(s, N.an, N.air, 'respiration', { col: C.red, lx: 0.6, ly: 0.15, lw: 1.0 });
    link(s, N.pl, N.an, 'feeding', { lx: -0.65, ly: -0.2, lw: 0.8 });
    link(s, N.pl, N.dead, 'death', { lx: 0.3, ly: -0.15, lw: 0.6 });
    link(s, N.an, N.dead, 'death, waste', { lx: 0.55, ly: 0.2, lw: 1.3 });
    link(s, N.dead, N.air, 'decomposers\nrespire', { col: C.red, lx: 0.62, ly: 0.75, lw: 1.1, lh: 0.45, align: 'left' });
    link(s, N.dead, N.ff, 'fossilisation', { col: GR, lx: -0.45, ly: 0.25, lw: 1.1 });
    { const cc = '8A3A0A'; line(s, 6.05, 5.45, 6.35, 5.45, cc, 1.75); line(s, 6.35, 5.45, 6.35, 1.78, cc, 1.75); arrow(s, 6.35, 1.78, 4.76, 1.78, cc, 1.75); label(s, 5.0, 1.5, 1.3, 'combustion', { size: 9.5, h: 0.28, bold: true, color: cc }); }
  },
  head: 'Key ideas',
  lines: [
    'Carbon is **recycled** between living things and the environment.',
    '**Photosynthesis** removes CO₂ from the air; **respiration** and **combustion** return it.',
    '**Decomposers** (bacteria and fungi) feed on dead matter and waste; they **respire**, releasing **CO₂**, and return **mineral ions** to the soil.',
    'Burning **fossil fuels** and **deforestation** increase CO₂ in the air.',
  ],
  worked: { head: 'Explain', q: 'Explain the role of microorganisms in the carbon cycle.',
    steps: [['Feed', 'decompose dead organisms and waste'], ['Respire', 'release carbon as CO₂'], ['Answer', 'CO₂ is available for photosynthesis again']], size: 11 },
  workedH: 1.75,
  qc: 'Name the process that **removes** carbon dioxide from the air.',
  notes: 'QUICK CHECK ANSWER: photosynthesis (1).\nSpec 9.12 cycling of materials; 9.13 carbon cycle (search-confirmed headings).',
}), '9.12–9.13 Carbon cycle');

// ======================= 21 WATER CYCLE =======================
reg(D.contentSlide({
  title: 'The water cycle and potable water',
  subtitle: 'Specification 9.14 • evaporation, condensation, precipitation; desalination',
  tag: '9.14', caption: 'the water cycle',
  draw: (s, p) => {
    box(s, 0.75, 4.4, 2.6, 1.35, '9CC9EE', '5B87B5');
    label(s, 0.75, 5.2, 2.6, '**sea**', { size: 11, h: 0.3, color: '1F4F7F' });
    poly(s, [[3.35, 5.75], [3.35, 4.3], [4.3, 3.6], [5.2, 3.9], [6.3, 3.3], [6.3, 5.75]], 'C9E3B5', '7FA86E', { lw: 1.25 });
    [[4.2, 3.65], [4.7, 3.75]].forEach(([x, y]) => { box(s, x - 0.03, y - 0.05, 0.06, 0.3, BR, BR); ball(s, x, y - 0.2, 0.2, '5DAA52', '3E7F2E'); });
    ball(s, 1.2, 1.9, 0.32, 'F7C548', 'E09A1A');
    oval(s, 3.6, 1.8, 1.4, 0.55, 'FFFFFF', '9AA3B0', { lw: 1.25 }); oval(s, 4.2, 1.7, 1.1, 0.5, 'FFFFFF', '9AA3B0', { lw: 1.25 });
    arrow(s, 1.9, 4.3, 2.9, 2.2, BL, 2); label(s, 0.8, 3.0, 1.6, '**evaporation**', { size: 10, h: 0.3, color: BL, align: 'right' });
    label(s, 4.85, 1.45, 1.6, '**condensation**', { size: 10, h: 0.3, color: GR, align: 'left' });
    for (let i = 0; i < 4; i++) arrow(s, 4.6 + i * 0.18, 2.15, 4.5 + i * 0.18, 2.6, BL, 1);
    label(s, 5.05, 2.25, 1.4, '**precipitation**', { size: 10, h: 0.3, color: BL, align: 'left' });
    arrow(s, 4.45, 3.3, 4.1, 2.2, G, 1.5); label(s, 3.1, 2.7, 1.25, '**transpiration**', { size: 9.5, h: 0.3, color: G, align: 'right' });
    arrow(s, 5.5, 4.6, 3.5, 5.0, '1F4F7F', 1.75); label(s, 4.0, 5.05, 2.1, '**run-off, rivers**', { size: 9.5, h: 0.3, color: '1F4F7F' });
  },
  head: 'Key ideas',
  lines: [
    'Energy from the **Sun** evaporates water; it **condenses** to form clouds and falls as **precipitation** (rain, snow).',
    'Water returns to the sea in **rivers**, run-off and **groundwater**; plants release water vapour by **transpiration**.',
    '**Potable water** is water that is **safe to drink**. In areas of drought, it can be made by **desalination**: removing salt from sea water by **distillation** or **reverse osmosis**.',
    'Desalination needs a lot of **energy**, so it is **expensive**.',
  ],
  worked: { head: 'Evaluate', q: 'Why is desalination not used everywhere?',
    steps: [['Energy', 'heating / pumping needs lots of energy'], ['Cost', 'expensive; often fossil fuels (CO₂)'], ['Answer', 'used where fresh water is scarce']], size: 11 },
  workedH: 1.75,
  qc: 'What is meant by **potable** water?',
  notes: 'QUICK CHECK ANSWER: water that is safe to drink (low levels of salts and microorganisms) (1).\nSpec 9.14 (code and wording from memory; desalination believed included).',
}), '9.14 Water cycle');

// ======================= 22 NITROGEN CYCLE =======================
reg(D.contentSlide({
  title: 'The nitrogen cycle',
  subtitle: 'Specification 9.15 • bacteria, fertilisers and crop rotation',
  tag: '9.15', caption: 'the nitrogen cycle (simplified)',
  draw: (s, p) => {
    const N = {
      n2: { x: 2.3, y: 1.5, w: 2.4, h: 0.5, t: 'nitrogen gas (N₂) in air', fill: 'EAF3FB', edge: BL, size: 10 },
      pl: { x: 0.65, y: 2.85, w: 1.6, h: 0.55, t: 'plant protein', fill: 'E3F2E8' },
      an: { x: 0.65, y: 4.15, w: 1.6, h: 0.55, t: 'animal protein', fill: 'FBEFD3', edge: BR },
      dead: { x: 2.55, y: 5.15, w: 1.9, h: 0.5, t: 'dead matter, waste', fill: 'EFE6DA', edge: BR },
      am: { x: 4.75, y: 4.15, w: 1.6, h: 0.55, t: 'ammonium', fill: 'F3E8F8', edge: '7B4FB8' },
      ni: { x: 4.75, y: 2.85, w: 1.6, h: 0.55, t: 'nitrates in soil', fill: 'F3E8F8', edge: '7B4FB8' },
    };
    Object.values(N).forEach(n => node(s, n));
    link(s, N.n2, N.pl, 'N-fixing bacteria', { col: G, lx: -0.55, ly: -0.15, lw: 1.3, size: 9 });
    link(s, N.pl, N.an, 'feeding', { lx: -0.45, lw: 0.8 });
    link(s, N.an, N.dead, 'death, waste', { lx: -0.6, ly: 0.15, lw: 1.1, size: 9 });
    link(s, N.dead, N.am, 'decomposers', { col: BR, lx: 0.55, ly: 0.15, lw: 1.1, size: 9 });
    link(s, N.am, N.ni, 'nitrifying\nbacteria', { col: G, lx: -0.6, ly: 0.05, lw: 1.0, lh: 0.45, size: 9, align: 'right' });
    link(s, N.ni, N.pl, 'absorbed by roots', { col: '7B4FB8', ly: -0.2, lw: 1.6, size: 9 });
    link(s, N.ni, N.n2, 'denitrifying bacteria', { col: C.red, lx: 0.6, ly: -0.15, lw: 1.4, size: 9 });
    label(s, 2.4, 3.55, 2.3, 'lightning also fixes N₂', { size: 9, italic: true, color: GR, h: 0.28 });
  },
  head: 'Key ideas',
  lines: [
    'Plants need **nitrates** to make **proteins**; they cannot use N₂ from the air.',
    '**Decomposers** turn proteins in dead matter and urea into **ammonium**; **nitrifying bacteria** convert ammonium to **nitrates**.',
    '**Nitrogen-fixing bacteria** (in soil and **root nodules** of legumes) turn N₂ into nitrogen compounds. **Denitrifying bacteria** (waterlogged, anaerobic soil) turn nitrates back into N₂.',
    'Farmers add **fertiliser** (nitrates, manure) and use **crop rotation** with **legumes** (peas, beans, clover).',
  ],
  worked: { head: 'Explain', q: 'Why do farmers plant clover in a crop rotation?',
    steps: [['Nodules', 'clover roots have nitrogen-fixing bacteria'], ['Soil', 'more nitrogen compounds when ploughed in'], ['Answer', 'next crop grows better; less fertiliser needed']], size: 11 },
  workedH: 1.75,
  qc: 'Why is **waterlogged** soil bad for crops? Use the nitrogen cycle.',
  notes: 'QUICK CHECK ANSWER: waterlogged soil has little oxygen: denitrifying bacteria thrive (1); nitrates are converted to N₂, so fewer nitrates for plants to make proteins (1).\nSpec 9.15 (code from memory).',
}), '9.15 Nitrogen cycle');

// ======================= 23 INDICATOR SPECIES (B) =======================
{
  const s = D.contentHeader('Indicator species', 'Specification 9.16B • living organisms used to assess pollution', { tag: '9.16B', p: true });
  const rows = [[HDR('Indicator'), HDR('Found in'), HDR('Tells you')], ...[
    ['many types of **lichen**', 'clean air', 'low **sulfur dioxide** levels'],
    ['**blackspot** fungus on roses', 'clean air', 'low sulfur dioxide (it is killed by SO₂)'],
    ['**stonefly larvae**, **freshwater shrimp**, mayfly nymphs', 'clean water', 'high **dissolved oxygen**'],
    ['**bloodworms**, **sludgeworms**, rat-tailed maggots', 'polluted water', 'low oxygen (e.g. sewage)'],
  ].map(([a, b, c], i) => [tcell(a.replace(/\*\*/g, ''), i, { bold: true }), tcell(b, i, { color: b.startsWith('clean') ? C.green : C.red, bold: true }), tcell(c.replace(/\*\*/g, ''), i)])];
  table(s, rows, { x: 0.45, y: 1.3, w: 12.43, colW: [4.4, 2.6, 5.43], rowH: 0.55, fontSize: 12.5 });
  D.card(s, 0.45, 4.25, 6.1, 2.0, 'Evaluate', ['**For:** cheap, simple; shows pollution **over a long time**.', '**Against:** does not give exact **levels**; other factors (predators, disease, temperature) also affect where species live. Instruments (oxygen meters, SO₂ sensors) give **numbers**.'], { size: 12 });
  D.workedSteps(s, 6.8, 4.25, 6.08, 2.0, 'Explain', 'A stream below a farm has only bloodworms.', [['Indicator', 'bloodworms tolerate low oxygen'], ['Answer', 'water polluted (e.g. sewage, fertiliser: eutrophication)']], { size: 12 });
  D.quickCheck(s, 'Give **one** advantage and **one** disadvantage of using indicator species rather than instruments.');
  D.notes(s, 'QUICK CHECK ANSWER: advantage: cheap / no equipment / shows pollution over time (1); disadvantage: not quantitative / other factors affect distribution (1).\nSpec 9.16B (biology only; code from a secondary source; one source labels it Higher as well, unconfirmed).');
  reg(s, '9.16B Indicator species (BIOLOGY ONLY)');
}

// ======================= 24 DECOMPOSITION (B) =======================
reg(D.contentSlide(Object.assign({
  title: 'Decomposition: food preservation and compost',
  subtitle: 'Specification 9.17B–9.18B • temperature, water and oxygen',
  tag: '9.17B–9.18B', caption: 'model results: % mass lost from leaves in mesh bags after 4 weeks',
  draw: (s, p) => {
    const g = { x: 1.3, y: 1.65, w: 4.6, h: 3.2, xmin: 0, xmax: 60, xstep: 10, ymin: 0, ymax: 50, ystep: 10, xlabel: 'temperature (°C)', ylabel: '% mass lost', grid: true };
    axes(s, g); plotLine(s, g, DECAY, BR, 2); points(s, g, DECAY, BR);
    label(s, px(g, 35) - 0.7, py(g, 40) - 0.4, 1.4, 'optimum', { size: 9.5, h: 0.28, bold: true, color: BR });
  },
  head: 'Key ideas',
  lines: [
    'Decomposers need **warmth**, **water** and **oxygen** (most respire aerobically).',
    '**Temperature:** faster up to the optimum; too hot → **enzymes denature**; cold → slow.',
    '**Food preservation** removes a condition: **fridges/freezers** (cold), **drying**, **salting / sugar** (water removed by osmosis), **vacuum packing** (no oxygen), **canning** (heat kills microbes, sealed).',
    '**Compost:** gardeners keep heaps **warm**, **moist** and **turned** (aerated) to speed up decay.',
  ],
  worked: { head: 'Rate of decay', q: 'Leaves fall from 2.0 g to 1.4 g in 4 weeks.',
    steps: [['Mass lost', '2.0 − 1.4 = 0.6 g (30%)'], ['Rate', '0.6 ÷ 4'], ['Answer', '0.15 g per week']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why **vacuum-packed** meat lasts longer.',
  notes: 'QUICK CHECK ANSWER: no oxygen (1); so aerobic decomposers (bacteria / fungi) cannot respire and grow (1).\nYOUR TURN (extension): 5.0 g → 3.8 g in 6 weeks: 0.2 g/week; 24% lost.\nModel data. Spec 9.17B–9.18B (biology only; 9.18B wording search-confirmed: temperature, water content and oxygen, with food preservation and composting).',
}, B)), '9.17B–9.18B Decomposition (BIOLOGY ONLY)');

// ======================= 25 RECAP 5 =======================
const R5 = D.recapSlide(5, 'Specification 9.12–9.18B • material cycles and decomposition', [
  { q: 'Explain the role of decomposers in the carbon cycle.', marks: 2, ms: 'Break down / feed on dead organisms and waste (1); respire, releasing CO₂ into the air (1).' },
  { q: 'Name the type of bacteria that converts ammonium compounds into nitrates.', marks: 1, ms: 'Nitrifying bacteria (1).' },
  { q: '**Biology only.** Name **one** indicator species of **clean** water and explain why.', marks: 2, ms: 'Stonefly larvae / freshwater shrimp / mayfly nymph (1); need high dissolved oxygen (1).' },
  { q: '**Biology only.** Explain why food lasts longer in a **fridge**.', marks: 2, ms: 'Low temperature (1); decomposers’ enzymes work slowly so microorganisms grow and respire slowly (1).' },
]);
reg(R5.s, 'Recap 5');

// ======================= 26 KEY WORDS =======================
reg(D.keyWords([
  ['Population', 'All the organisms of one species in an area.'],
  ['Community', 'All the populations living in an area.'],
  ['Ecosystem', 'A community and its non-living environment.'],
  ['Interdependence', 'Species depend on each other to survive.'],
  ['Abiotic factor', 'Non-living factor, e.g. light, temperature.'],
  ['Biotic factor', 'Living factor, e.g. predators, disease.'],
  ['Mutualism', 'Both species benefit.'],
  ['Parasitism', 'Parasite benefits; host is harmed.'],
  ['Quadrat', 'Square frame used to sample organisms.'],
  ['Belt transect', 'Quadrats along a line, to show distribution.'],
  ['Trophic level', 'A feeding level in a food chain.'],
  ['Biodiversity', 'The variety of living organisms in an area.'],
  ['Eutrophication', 'Excess nutrients in water → oxygen falls.'],
  ['Decomposer', 'Bacterium or fungus that breaks down dead matter.'],
  ['Nitrogen fixation', 'N₂ → nitrogen compounds (bacteria, lightning).'],
  ['Indicator species', 'Organism whose presence shows pollution levels.'],
], { notes: 'Cover-and-recall. Biology-only: trophic level efficiency, indicator species.' }), 'Summary: key words');

// ======================= 27 FULL QUESTION =======================
reg(D.fullQuestion('A student studies a meadow next to a river.', [
  { l: 'a', q: 'Name **one** abiotic factor the student could measure.', marks: 1, ms: 'Any one: light intensity; soil moisture; temperature; soil pH (1).' },
  { l: 'b', q: 'The mean number of cowslips is 2.5 per 0.25 m² quadrat. The meadow is 120 m². Estimate the population.', marks: 2, ms: '2.5 ÷ 0.25 = 10 per m² (1); × 120 = 1200 (1).' },
  { l: 'c', q: 'Explain why the student placed the quadrats at random.', marks: 2, ms: 'To avoid bias (1); so the sample is representative (1).' },
  { l: 'd', q: '**Biology only.** Grass 3500 g/m²; insects 280 g/m². Calculate the efficiency of biomass transfer.', marks: 2, ms: '280 ÷ 3500 × 100 (1); 8% (1).' },
  { l: 'e', q: 'Fertiliser from the meadow drains into the river. Explain why fish may die.', marks: 2, ms: 'Algal bloom blocks light; plants die (1); bacteria decompose them and use up oxygen in respiration (1).' },
  { l: 'f', q: 'Explain how the carbon in dead leaves is returned to the air.', marks: 4, ms: 'Decomposers / bacteria and fungi (1); feed on / digest the dead leaves (1); respire (1); releasing carbon dioxide (1).', h: 1.3 },
], 13, { subtitle: 'Specification 9.3, 9.5–9.9, 9.12–9.13 • answer every part • 13 marks (part d is biology only)' }), 'Full question');

// ======================= 28–29 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give **two** examples of **abiotic** factors.', marks: 2, ms: 'Any two: light; temperature; water; mineral ions; pH; oxygen; CO₂; wind (1 each).' },
  { n: '2', q: 'A quadrat is divided into 100 squares. A moss covers **64** squares. What is the % cover?', marks: 1, ms: '64% (1).' },
  { n: '3', q: '**Biology only.** Producers 25 000 kJ; primary consumers 2250 kJ. Calculate the efficiency of transfer.', marks: 2, ms: '2250 ÷ 25 000 × 100 (1); 9% (1).' },
  { n: '4', q: 'Describe the roles of **nitrogen-fixing** and **denitrifying** bacteria.', marks: 3, ms: 'Nitrogen-fixing: convert N₂ into nitrogen compounds / ammonium (1); in soil or root nodules of legumes (1); denitrifying: convert nitrates into N₂ (in waterlogged soil) (1).' },
  { n: '5', q: '**Biology only.** Give **two** ways of preserving food and explain how each works.', marks: 2, ms: 'Any two with reason: fridge / freezer (low temperature slows enzymes); drying / salting (removes water); vacuum packing (no oxygen); canning (heat kills microbes) (1 each).' },
  { n: '6', q: 'Explain how human activities can **reduce** biodiversity and how biodiversity can be **maintained**.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Biodiversity is the variety of species in an area.',
    'Fish farming: waste causes eutrophication; disease and parasites spread to wild fish.',
    'Non-indigenous species out-compete native species / bring disease (e.g. grey squirrels).',
    'Fertiliser run-off → eutrophication → oxygen falls → fish die.',
    'Deforestation destroys habitats; pollution; hunting.',
    'Maintain: reforestation; nature reserves / protected areas; captive breeding; seed banks; laws and quotas.',
    'Benefits: food chains kept; medicines; ecosystem services; tourism.',
  ], 'Level 3 answers link specific human activities to the loss of species AND describe matching methods to maintain biodiversity.');
}
D.homework('Answer every question. Show your working for calculations. Questions 3 and 5 are biology only.', HW, 16);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4, R5].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 7); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6);
assert.strictEqual(R4.total, 7); assert.strictEqual(R5.total, 7);
assert(D.slideNo >= 28 && D.slideNo <= 34, 'slide count ' + D.slideNo);
const out = path.join(__dirname, 'EDX_1BI0_T9_EcosystemsCycles.pptx');
D.save(out).then(n => { console.log(SLIDES.join('\n')); });
