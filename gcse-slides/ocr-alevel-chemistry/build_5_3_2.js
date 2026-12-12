// build_5_3_2.js — OCR A Level Chemistry A (H432) 5.3.2 Qualitative analysis:
// test-tube tests for anions (CO₃²⁻, SO₄²⁻, Cl⁻, Br⁻, I⁻) and cations (NH₄⁺, Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺);
// identifying unknown salts; planning a sequence of tests (PAG 4).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_3_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.3.2',
  title: 'Qualitative analysis',
  subtitle: 'Tests for anions and cations, identifying salts and planning a sequence of tests',
  specRange: '5.3.2 (a)',
  paper: 'Papers 1 and 3',
  keywords: ['Anion tests', 'Cation tests', 'Precipitate', 'Sequence of tests', 'Unknown salt', 'PAG 4'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= EQUATIONS (checked) =======================
eq('CO3 acid', [[1, 'CO3^2-', 'aq'], [2, 'H^+', 'aq']], [[1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('limewater', [[1, 'Ca(OH)2', 'aq'], [1, 'CO2', 'g']], [[1, 'CaCO3', 's'], [1, 'H2O', 'l']]);
eq('BaSO4', [[1, 'Ba^2+', 'aq'], [1, 'SO4^2-', 'aq']], [[1, 'BaSO4', 's']]);
eq('BaCO3', [[1, 'Ba^2+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'BaCO3', 's']]);
eq('AgCl', [[1, 'Ag^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's']]);
eq('AgBr', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('AgI', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('NH4', [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'NH3', 'g'], [1, 'H2O', 'l']]);
eq('Cu OH', [[1, 'Cu^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Cu(OH)2', 's']]);
eq('Fe2 OH', [[1, 'Fe^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Fe(OH)2', 's']]);
eq('Fe3 OH', [[1, 'Fe^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Fe(OH)3', 's']]);
eq('Mn OH', [[1, 'Mn^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Mn(OH)2', 's']]);
eq('Cr OH', [[1, 'Cr^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Cr(OH)3', 's']]);
eq('Fe air', [[4, 'Fe(OH)2', 's'], [1, 'O2', 'g'], [2, 'H2O', 'l']], [[4, 'Fe(OH)3', 's']]);
eq('Cr excess OH', [[1, 'Cr(OH)3', 's'], [3, 'OH^-', 'aq']], [[1, '[Cr(OH)6]^3-', 'aq']]);
eq('Cr excess NH3', [[1, 'Cr(OH)3', 's'], [6, 'NH3', 'aq']], [[1, '[Cr(NH3)6]^3+', 'aq'], [3, 'OH^-', 'aq']]);
eq('Cu excess NH3', [[1, 'Cu(OH)2', 's'], [4, 'NH3', 'aq'], [2, 'H2O', 'l']], [[1, '[Cu(NH3)4(H2O)2]^2+', 'aq'], [2, 'OH^-', 'aq']]);
eq('NH3 water', [[1, 'NH3', 'aq'], [1, 'H2O', 'l']], [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], { rev: true });

// ======================= OBSERVATION MODEL (checked) =======================
// cations: [NaOH dropwise, NaOH excess, NH3 excess, warm with NaOH]
const CAT = {
  'NH₄⁺': ['no ppt', 'no ppt', 'no ppt', 'NH₃: damp red litmus → blue'],
  'Cu²⁺': ['blue ppt', 'ppt remains', 'deep blue solution', '—'],
  'Fe²⁺': ['green ppt (darkens)', 'ppt remains', 'ppt remains', '—'],
  'Fe³⁺': ['orange-brown ppt', 'ppt remains', 'ppt remains', '—'],
  'Mn²⁺': ['pale brown ppt (darkens)', 'ppt remains', 'ppt remains', '—'],
  'Cr³⁺': ['grey-green ppt', 'dark green solution', 'purple solution', '—'],
};
// anions: [dil. HNO3, Ba(NO3)2, AgNO3, then dil./conc. NH3]
const AN = {
  'CO₃²⁻': ['effervescence (CO₂)', '—', '—'],
  'SO₄²⁻': ['no change', 'white ppt', 'no ppt'],
  'Cl⁻': ['no change', 'no change', 'white ppt; dissolves in dilute NH₃'],
  'Br⁻': ['no change', 'no change', 'cream ppt; dissolves in conc. NH₃'],
  'I⁻': ['no change', 'no change', 'yellow ppt; insoluble in conc. NH₃'],
};
const sig = o => o.join('|');
const uniq = obj => new Set(Object.values(obj).map(sig)).size === Object.keys(obj).length;
assert(uniq(CAT), 'cation observations must be distinct'); assert(uniq(AN), 'anion observations must be distinct');
// the NaOH dropwise column alone separates every transition metal ion
const tmCols = Object.entries(CAT).filter(([k]) => k !== 'NH₄⁺').map(([, v]) => v[0]);
assert.strictEqual(new Set(tmCols).size, 5);
// decision tree for cations (mirrors the flowchart)
function idCation(o) {
  if (o[0] === 'no ppt') return o[3].startsWith('NH₃') ? 'NH₄⁺' : 'none';
  if (o[1] === 'dark green solution') return 'Cr³⁺';
  if (o[2] === 'deep blue solution') return 'Cu²⁺';
  if (o[0].startsWith('green')) return 'Fe²⁺';
  if (o[0].startsWith('orange')) return 'Fe³⁺';
  if (o[0].startsWith('pale brown')) return 'Mn²⁺';
  return 'unknown';
}
Object.entries(CAT).forEach(([k, o]) => assert.strictEqual(idCation(o), k, 'tree ' + k));
function idAnion(o) { if (o[0].startsWith('effervescence')) return 'CO₃²⁻'; if (o[1] === 'white ppt') return 'SO₄²⁻'; if (o[2].startsWith('white')) return 'Cl⁻'; if (o[2].startsWith('cream')) return 'Br⁻'; if (o[2].startsWith('yellow')) return 'I⁻'; return 'none'; }
Object.entries(AN).forEach(([k, o]) => assert.strictEqual(idAnion(o), k, 'anion tree ' + k));
// salts: every cation–anion combination gives a distinct set of observations
const combos = []; Object.keys(CAT).forEach(c => Object.keys(AN).forEach(a => combos.push(sig(CAT[c]) + '#' + sig(AN[a]))));
assert.strictEqual(new Set(combos).size, 30);

// ======================= PLANNING: minimal distinguishing set of tests =======================
const SOLS = { 'CuSO₄': ['Cu²⁺', 'SO₄²⁻'], 'FeSO₄': ['Fe²⁺', 'SO₄²⁻'], 'FeCl₃': ['Fe³⁺', 'Cl⁻'], 'CrCl₃': ['Cr³⁺', 'Cl⁻'], 'NH₄Cl': ['NH₄⁺', 'Cl⁻'], 'NH₄Br': ['NH₄⁺', 'Br⁻'] };
const TESTS = [['NaOH (dropwise)', (c) => CAT[c][0]], ['NaOH (excess)', (c) => CAT[c][1]], ['NH₃ (excess)', (c) => CAT[c][2]], ['warm with NaOH', (c) => CAT[c][3]], ['HNO₃ then Ba(NO₃)₂', (c, a) => AN[a][1]], ['HNO₃ then AgNO₃', (c, a) => AN[a][2]]];
const result = (sol, t) => { const [c, a] = SOLS[sol]; return TESTS[t][1](c, a); };
function minimalSet() {
  const n = TESTS.length, names = Object.keys(SOLS);
  for (let size = 1; size <= n; size++) {
    const best = [];
    (function rec(start, pick) { if (pick.length === size) { const sigs = names.map(s => pick.map(t => result(s, t)).join('|')); if (new Set(sigs).size === names.length) best.push(pick.slice()); return; } for (let i = start; i < n; i++) { pick.push(i); rec(i + 1, pick); pick.pop(); } })(0, []);
    if (best.length) return { size, sets: best };
  }
}
const MIN = minimalSet();
calc('minimal number of tests', MIN.size, 2);
const PLAN = MIN.sets.find(sset => sset.includes(0)) || MIN.sets[0];
assert.deepStrictEqual(PLAN.map(i => TESTS[i][0]), ['NaOH (dropwise)', 'HNO₃ then AgNO₃']);

// ======================= COLOURS =======================
const COL = { 'blue ppt': '4F8FD6', 'green ppt (darkens)': '5E8C4A', 'orange-brown ppt': 'B5651D', 'pale brown ppt (darkens)': 'C8A27A', 'grey-green ppt': '7A8F6E', 'no ppt': 'F5F5F5', 'deep blue solution': '1F3FBF', 'dark green solution': '2E6B3A', 'purple solution': '7B3F9E', 'white': 'FFFFFF', 'cream': 'F3E5AB', 'yellow': 'F2D21B' };

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function eqBox(s, x, y, w, text, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${text}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
function tube(s, x, y, col, o = {}) {
  const w = o.w || 0.32, h = o.h || 0.9;
  box(s, x, y, w, h, C.white, C.ink, { lw: 1 });
  box(s, x + 0.02, y + h * 0.4, w - 0.04, h * 0.58, 'DCEFF8', null);
  if (col) box(s, x + 0.02, y + h * (o.ppt ? 0.78 : 0.4), w - 0.04, h * (o.ppt ? 0.2 : 0.58), col, null);
}
function node(s, x, y, w, h, t, o = {}) { box(s, x, y, w, h, o.fill || C.white, o.border || C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, x + 0.04, y, w - 0.08, t, { size: o.size || 9, h, color: o.color || C.ink }); }
const arr = (s, x1, y1, x2, y2, t, o = {}) => { line(s, x1, y1, x2, y2, C.ink, 1.25, { head: true }); if (t) label(s, (x1 + x2) / 2 + (o.dx || 0.05), (y1 + y2) / 2 - 0.12 + (o.dy || 0), o.w || 0.9, t, { size: 8, h: 0.22, align: 'left', color: C.grey }); };

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Qualitative analysis',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements • PAG 4` },
    { icon: '?', text: 'Anion and cation tests, identification flowcharts, unknown salts and planning tests' },
    { icon: '✓', text: 'Every equation is balanced; the flowcharts and test plans are checked to give one answer for each ion' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.3.2 Qualitative analysis: (a) qualitative analysis of ions on a test-tube scale, including processes and techniques needed to identify the following ions in an unknown compound: anions CO₃²⁻, Cl⁻, Br⁻, I⁻, SO₄²⁻ (from 3.1.4); cations NH₄⁺ (from 3.1.4), Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺ (using NaOH(aq) and NH₃(aq), from 5.3.1). PAG 4. Letters from memory: see SPEC_5_3_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.3.2 (a)', text: 'Recall the tests for **CO₃²⁻, SO₄²⁻** and **halide** ions, and their **order**.' },
  { code: '5.3.2 (a)', text: 'Recall the test for **NH₄⁺**.' },
  { code: '5.3.2 (a)', text: 'Identify **Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺** with **NaOH(aq)**.' },
  { code: '5.3.2 (a)', text: 'Use **excess NaOH** and **excess NH₃** to confirm Cu²⁺ and Cr³⁺.' },
  { code: '5.3.2 (a)', text: 'Write **ionic equations** for every test.' },
  { code: '5.3.2 (a)', text: 'Follow a **flowchart** to identify an ion.' },
  { code: '5.3.2 (a)', text: 'Identify an **unknown salt** from observations.' },
  { code: 'PAG 4', text: '**Plan** the fewest tests to distinguish a set of solutions.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.3.2 (a) and PAG 4, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.3.2', [
  'Brings together **3.1.4** (anion and NH₄⁺ tests) and **5.3.1** (transition metal reactions).',
  'Practical skills from **PAG 4**: small volumes, dropwise addition, careful observation.',
  'Year 2 practical paper questions often ask you to **plan** a sequence of tests.',
  'Exam errors: **"precipitate"** missing; colours of the **solution** confused with the precipitate; wrong **order** of anion tests.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.1.4 • carbonate', q: 'Describe the test for carbonate ions.' },
  { from: '3.1.4 • sulfate', q: 'Why is Ba(NO₃)₂ used rather than BaCl₂ before a halide test?' },
  { from: '3.1.4 • halides', q: 'Give the colours of AgCl, AgBr and AgI.' },
  { from: '5.3.1 • Cu²⁺', q: 'What forms when excess NH₃(aq) is added to Cu²⁺(aq)?' },
  { from: '5.3.1 • Cr³⁺', q: 'What colour is Cr(OH)₃?' },
  { from: '5.3.1 • Fe', q: 'Why does Fe(OH)₂ darken on standing?' },
], { subtitle: 'Recall from 3.1.4 and 5.3.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Add dilute acid (HNO₃): effervescence; gas turns limewater milky.\n2. BaCl₂ adds Cl⁻, which would give a false positive in the halide test.\n3. White, cream, yellow.\n4. [Cu(NH₃)₄(H₂O)₂]²⁺: deep blue solution.\n5. Grey-green.\n6. It is oxidised by air to Fe(OH)₃ (orange-brown).' }), 'Retrieval starter');

// ======================= 5 ANION + NH4 RECAP =======================
reg(D.contentSlide({
  title: 'Anion and Ammonium Tests: Summary',
  subtitle: 'Specification 5.3.2 (a) (from 3.1.4)',
  tag: '5.3.2 (a)', caption: 'do the anion tests in this order: carbonate → sulfate → halide',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.9, 1.9, 2.5], ['Ion', 'Reagent', 'Positive result'], [
      ['CO₃²⁻', 'dilute HNO₃', 'effervescence; CO₂ turns limewater milky'],
      ['SO₄²⁻', 'Ba(NO₃)₂(aq)', 'white precipitate (BaSO₄)'],
      ['Cl⁻', 'HNO₃, then AgNO₃', 'white ppt; dissolves in dilute NH₃'],
      ['Br⁻', 'HNO₃, then AgNO₃', 'cream ppt; dissolves in conc. NH₃'],
      ['I⁻', 'HNO₃, then AgNO₃', 'yellow ppt; insoluble in conc. NH₃'],
      ['NH₄⁺', 'NaOH(aq), warm', 'gas turns damp red litmus blue'],
    ], { size: 10, rowH: 0.48 });
    cream(s, 0.85, 5.05, 5.3, 0.6, [`${EQ.NH4}`], 11);
  },
  head: 'Key ideas',
  lines: [
    '**Carbonate first:** CO₃²⁻ would also give a white ppt with Ba²⁺ (BaCO₃) and Ag⁺.',
    '**Sulfate second:** Ag₂SO₄ can precipitate, so remove/identify SO₄²⁻ before adding Ag⁺.',
    'Use **nitrates** and **nitric acid**: chlorides or HCl would add Cl⁻ (false positive).',
    'NH₄⁺: NH₃ gas is **alkaline**; warm gently to release it.',
  ],
  worked: { head: 'Exam technique', q: 'Why is HNO₃ added before Ba(NO₃)₂ in the sulfate test?',
    steps: [['Problem', 'CO₃²⁻ + Ba²⁺ → BaCO₃ (white ppt)'], ['Fix', 'HNO₃ removes CO₃²⁻ as CO₂'], ['Answer', 'a white ppt then means only SO₄²⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation for the formation of the precipitate in the sulfate test.',
  notes: `QUICK CHECK ANSWER: ${EQ.BaSO4}.\nSpec 5.3.2 (a) (anion and NH₄⁺ tests from 3.1.4). Equations balanced by eq(): ${EQ['CO3 acid']}; ${EQ.BaCO3}; ${EQ.AgCl}.`,
}), '5.3.2 Anion summary');

// ======================= 6 CATION TESTS: NaOH =======================
const CATS = ['Cu²⁺', 'Fe²⁺', 'Fe³⁺', 'Mn²⁺', 'Cr³⁺'];
reg(D.contentSlide({
  title: 'Transition Metal Ions: Adding NaOH(aq)',
  subtitle: 'Specification 5.3.2 (a)',
  tag: '5.3.2 (a)', caption: 'add a few drops of NaOH(aq) to a small sample of the solution',
  draw: (s, p) => {
    CATS.forEach((c, i) => {
      const x = 0.95 + i * 1.05;
      tube(s, x + 0.25, 1.75, COL[CAT[c][0]], { ppt: true });
      label(s, x - 0.05, 2.75, 0.95, `**${c}**`, { size: 11, h: 0.28 });
      label(s, x - 0.1, 3.05, 1.05, CAT[c][0], { size: 8.5, h: 0.5 });
    });
    table(s, 0.85, 3.75, 5.3, [1.0, 4.3], ['Ion', 'Ionic equation'], CATS.map(c => [c, EQ[{ 'Cu²⁺': 'Cu OH', 'Fe²⁺': 'Fe2 OH', 'Fe³⁺': 'Fe3 OH', 'Mn²⁺': 'Mn OH', 'Cr³⁺': 'Cr OH' }[c]]]), { size: 9.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    'OH⁻ ions form a **metal hydroxide precipitate**.',
    'Each ion gives a **differently coloured** precipitate.',
    'Always say **"precipitate"** and give its colour.',
    'Use **small volumes** and add NaOH **dropwise** first.',
  ],
  worked: { head: 'Exam technique', q: 'Describe the test that shows a solution contains Fe³⁺.',
    steps: [['Reagent', 'add NaOH(aq) dropwise'], ['Observation', 'orange-brown precipitate'], ['Equation', EQ['Fe3 OH']]], size: 11 },
  workedH: 1.75,
  qc: 'Which ion gives a **blue** precipitate with NaOH(aq)?',
  notes: `QUICK CHECK ANSWER: Cu²⁺ (Cu(OH)₂).\nSpec 5.3.2 (a). The NaOH (dropwise) observations are asserted to be different for all five transition metal ions. Colours approximate.`,
}), '5.3.2 NaOH tests');

// ======================= 7 AIR OXIDATION AND EXCESS =======================
reg(D.contentSlide({
  title: 'Confirming the Ion: Air and Excess Reagents',
  subtitle: 'Specification 5.3.2 (a)',
  tag: '5.3.2 (a)', caption: 'leave in air; add excess NaOH; use a fresh sample with excess NH₃',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.8, 1.55, 1.45, 1.5], ['Ion', 'on standing in air', 'excess NaOH', 'excess NH₃'], [
      ['Cu²⁺', 'no change', 'no change', '**deep blue solution**'],
      ['Fe²⁺', '**darkens: orange-brown**', 'no change', 'no change*'],
      ['Fe³⁺', 'no change', 'no change', 'no change'],
      ['Mn²⁺', '**darkens: brown**', 'no change', 'no change*'],
      ['Cr³⁺', 'no change', '**dark green solution**', '**purple solution**'],
    ].map(r => r.map(c => c.replace(/\*\*/g, ''))), { size: 10, rowH: 0.48 });
    cream(s, 0.85, 4.65, 5.3, 1.0, [`${EQ['Fe air']}`, '*NH₃ gives the same precipitate as NaOH, which also darkens'], 10);
  },
  head: 'Key ideas',
  lines: [
    'Fe(OH)₂ and Mn(OH)₂ **darken** on standing: **oxidised by air**.',
    `**Excess NaOH:** only Cr(OH)₃ dissolves: ${EQ['Cr excess OH']}.`,
    `**Excess NH₃:** Cu(OH)₂ → deep blue [Cu(NH₃)₄(H₂O)₂]²⁺.`,
    `Cr(OH)₃ → purple [Cr(NH₃)₆]³⁺ (ligand substitution).`,
  ],
  worked: { head: 'Exam technique', q: 'Distinguish Cu²⁺ from Cr³⁺ using NH₃(aq).',
    steps: [['Dropwise', 'blue ppt vs grey-green ppt'], ['Excess', 'deep blue vs purple solution'], ['Answer', 'both colours differ at each stage']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for Cu(OH)₂ dissolving in excess ammonia.',
  notes: `QUICK CHECK ANSWER: ${EQ['Cu excess NH3']}.\nSpec 5.3.2 (a). Equations balanced by eq() (${EQ['Cr excess NH3']}).`,
}), '5.3.2 Confirmation');

// ======================= 8 PRACTICE: CATIONS =======================
{
  const s = D.contentHeader('Practice: Identifying Cations', 'Specification 5.3.2 (a) • observation → ion → equation', { tag: '5.3.2 (a)', pag: 4 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A solution gives a grey-green precipitate with a few drops of NaOH(aq), which dissolves in excess NaOH to give a dark green solution. Identify the ion.',
    [['Dropwise', 'grey-green ppt: Cr(OH)₃'], ['Excess', 'dissolves: [Cr(OH)₆]³⁻'], ['Answer', 'Cr³⁺'], ['Equations', `${EQ['Cr OH']}; ${EQ['Cr excess OH']}`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** A green precipitate forms with NaOH(aq) and turns orange-brown at the surface. Identify the ion and write two equations.',
    '**2** How could you show that a solution contains NH₄⁺ and not Na⁺?',
    '**3** Describe how NH₃(aq) can distinguish Cu²⁺(aq) from Fe³⁺(aq).',
    '**4** Name the ion that gives a pale brown precipitate that darkens.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why should NaOH be added **dropwise** at first?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Fe²⁺: ${EQ['Fe2 OH']}; ${EQ['Fe air']}. 2) Warm with NaOH(aq): NH₃ turns damp red litmus blue (no gas from Na⁺). 3) Cu²⁺: blue ppt dissolving in excess NH₃ to a deep blue solution; Fe³⁺: orange-brown ppt that does not dissolve. 4) Mn²⁺.\nQUICK CHECK: so the precipitate is seen before any excess dissolves it (e.g. Cr(OH)₃ in excess NaOH).`);
  reg(s, 'Practice: cations');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.3.2 (a) • cation tests', [
  { q: 'Describe the test for ammonium ions and give the result.', marks: 2, ms: 'Warm with NaOH(aq) (1); gas turns damp red litmus blue (1).' },
  { q: 'Write the ionic equation for the ammonium ion test.', marks: 1, ms: `${EQ.NH4} (1).` },
  { q: 'Explain how NH₃(aq) can distinguish Cu²⁺(aq) from Cr³⁺(aq).', marks: 2, ms: 'Cu²⁺: blue ppt → deep blue solution in excess (1); Cr³⁺: grey-green ppt → purple solution in excess (1).' },
  { q: 'State the colour of the precipitate formed when NaOH(aq) is added to Fe³⁺(aq).', marks: 1, ms: 'Orange-brown (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 CATION FLOWCHART =======================
reg(D.contentSlide({
  title: 'A Flowchart for Cations',
  subtitle: 'Specification 5.3.2 (a)',
  tag: '5.3.2 (a)', caption: 'checked in the build script: each ion’s observations lead to exactly one box',
  draw: (s, p) => {
    node(s, 2.35, 1.55, 2.3, 0.42, '**add NaOH(aq) dropwise**', { fill: 'EDE6F7' });
    arr(s, 3.0, 1.97, 1.6, 2.45, 'no ppt', { dx: -0.85 }); arr(s, 4.0, 1.97, 4.9, 2.45, 'precipitate');
    node(s, 0.85, 2.45, 1.5, 0.42, 'warm: NH₃?');
    arr(s, 1.6, 2.87, 1.6, 3.3); node(s, 0.85, 3.3, 1.5, 0.42, '**NH₄⁺**', { fill: 'E8F5E9' });
    node(s, 3.9, 2.45, 2.25, 0.42, 'colour of ppt?');
    const leaves = [['blue', 'Cu²⁺'], ['green, darkens', 'Fe²⁺'], ['orange-brown', 'Fe³⁺'], ['pale brown, darkens', 'Mn²⁺'], ['grey-green', 'Cr³⁺']];
    leaves.forEach(([t, ion], i) => { const y = 3.15 + i * 0.5; line(s, 4.0, 2.87, 4.0, y + 0.2, C.ink, 1); line(s, 4.0, y + 0.2, 4.15, y + 0.2, C.ink, 1, { head: true }); node(s, 4.15, y, 1.25, 0.4, t, { size: 8.5 }); line(s, 5.4, y + 0.2, 5.5, y + 0.2, C.ink, 1, { head: true }); node(s, 5.5, y, 0.65, 0.4, `**${ion}**`, { fill: 'E8F5E9' }); });
    cream(s, 0.85, 4.15, 2.8, 1.5, ['Confirm with excess:', 'Cu²⁺ → deep blue (NH₃)', 'Cr³⁺ → dark green (NaOH)', 'or purple (NH₃)'], 10);
  },
  head: 'Key ideas',
  lines: [
    'Start with **NaOH(aq)**: it separates NH₄⁺ (no ppt) from the metal ions.',
    'The **colour** of the precipitate identifies the metal ion.',
    'Use **standing in air** and **excess** reagents to confirm.',
    'Record what you **see**, then what it **means**.',
  ],
  worked: { head: 'Exam technique', q: 'Fe²⁺ and Mn²⁺ precipitates both darken. How are they told apart?',
    steps: [['Fe²⁺', 'green ppt first'], ['Mn²⁺', 'pale brown ppt first'], ['Answer', 'look at the initial colour']], size: 11 },
  workedH: 1.75,
  qc: 'A solution gives no precipitate with NaOH and no gas on warming. What can you conclude?',
  notes: 'QUICK CHECK ANSWER: none of the listed cations is present (e.g. it could contain Na⁺ or K⁺).\nSpec 5.3.2 (a). The flowchart is mirrored by a decision function in the build script; each ion’s observation set is asserted to give that ion, and all observation sets are asserted distinct.',
}), '5.3.2 Cation flowchart');

// ======================= 11 ANION SEQUENCE =======================
reg(D.contentSlide({
  title: 'A Flowchart for Anions',
  subtitle: 'Specification 5.3.2 (a)',
  tag: '5.3.2 (a)', caption: 'the order matters: each step removes or rules out an ion that would interfere with the next',
  draw: (s, p) => {
    const steps = [['1  add dilute HNO₃', 'effervescence → **CO₃²⁻**'], ['2  add Ba(NO₃)₂(aq)', 'white ppt → **SO₄²⁻**'], ['3  add AgNO₃(aq)', 'white / cream / yellow ppt'], ['4  add NH₃(aq)', 'dil. dissolves → **Cl⁻**; conc. → **Br⁻**; neither → **I⁻**']];
    steps.forEach(([a, b], i) => {
      const y = 1.6 + i * 0.95;
      node(s, 0.85, y, 2.0, 0.6, `**${a}**`, { fill: 'EDE6F7', size: 9.5 });
      line(s, 2.85, y + 0.3, 3.1, y + 0.3, C.ink, 1.25, { head: true });
      node(s, 3.1, y, 3.05, 0.6, b, { size: 9.5 });
      if (i < 3) arr(s, 1.85, y + 0.6, 1.85, y + 0.95, 'no result: next', { w: 1.2 });
    });
    ['white', 'cream', 'yellow'].forEach((c, i) => tube(s, 4.2 + i * 0.45, 5.4 - 0.05, COL[c], { ppt: true, h: 0.42, w: 0.26 }));
  },
  head: 'Key ideas',
  lines: [
    '**Step 1** removes CO₃²⁻ (which would precipitate with Ba²⁺ and Ag⁺).',
    '**Step 2** identifies SO₄²⁻ before Ag⁺ is added (Ag₂SO₄ is only slightly soluble).',
    'If both CO₃²⁻ and SO₄²⁻ may be present, add **excess** HNO₃ first.',
    'Use a **fresh portion** when testing separately; otherwise filter off precipitates.',
  ],
  worked: { head: 'Exam technique', q: 'Why must HCl not be used in step 1?',
    steps: [['HCl', 'adds Cl⁻ ions'], ['Effect', 'AgCl white ppt in step 3 every time'], ['Answer', 'false positive for chloride']], size: 11 },
  workedH: 1.75,
  qc: 'Why is AgNO₃ added only after the sulfate test?',
  notes: `QUICK CHECK ANSWER: sulfate could form a white precipitate of Ag₂SO₄, which would be confused with AgCl.\nSpec 5.3.2 (a). A decision function for anions mirrors this flowchart and is asserted for all five anions. ${EQ.AgBr}; ${EQ.AgI}.`,
}), '5.3.2 Anion flowchart');

// ======================= 12 UNKNOWN SALT =======================
reg(D.contentSlide({
  title: 'Identifying an Unknown Salt',
  subtitle: 'Specification 5.3.2 (a) • PAG 4',
  tag: '5.3.2 (a)', pag: 4, caption: 'unknown green crystals Z dissolved in water and tested in separate portions',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.1, 3.2], ['Test on Z(aq)', 'Observation'], [
      ['NaOH(aq), dropwise', 'green precipitate'], ['left to stand', 'turns orange-brown at the surface'], ['dilute HNO₃', 'no effervescence'], ['Ba(NO₃)₂(aq)', 'white precipitate'], ['AgNO₃(aq)', '(not needed)'],
    ], { size: 10.5, rowH: 0.42 });
    cream(s, 0.85, 4.3, 5.3, 1.35, ['Cation: **Fe²⁺** (green ppt, oxidised by air)', 'Anion: **SO₄²⁻** (no CO₃²⁻; white ppt with Ba²⁺)', 'Z is **iron(II) sulfate, FeSO₄**'], 11);
  },
  head: 'Key ideas',
  lines: [
    'Test for the **cation** and the **anion** separately.',
    'Use a **fresh portion** of the solution for each test.',
    'Link each **observation** to an ion, and give an **equation**.',
    'Combine the ions to give the **formula** (balance the charges).',
  ],
  worked: { head: 'Exam technique', q: 'Write equations for the two precipitates formed by Z.',
    steps: [['Cation', EQ['Fe2 OH']], ['Anion', EQ.BaSO4], ['Answer', 'Z = FeSO₄']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the "no effervescence" result important?',
  notes: 'QUICK CHECK ANSWER: it rules out carbonate, so the white precipitate with Ba²⁺ must be BaSO₄.\nSpec 5.3.2 (a), PAG 4. The observation model in the build script gives a distinct set of observations for all 30 cation–anion combinations (asserted).',
}), '5.3.2 Unknown salt');

// ======================= 13 PRACTICE: SALTS =======================
{
  const s = D.contentHeader('Practice: Identifying Salts', 'Specification 5.3.2 (a) • cation + anion → formula', { tag: '5.3.2 (a)', pag: 4 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Solid Y: warming with NaOH(aq) gives a gas that turns damp red litmus blue. With HNO₃ then AgNO₃, a cream ppt forms that dissolves in conc. NH₃. Identify Y.',
    [['Cation', 'NH₄⁺ (NH₃ released)'], ['Anion', 'Br⁻ (cream ppt, conc. NH₃)'], ['Formula', 'NH₄Br'], ['Equations', `${EQ.NH4}; ${EQ.AgBr}`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Solution W: blue ppt with NaOH; dissolves in excess NH₃ to a deep blue solution; white ppt with AgNO₃, soluble in dilute NH₃. Identify W.',
    '**2** Solution V: orange-brown ppt with NaOH; white ppt with Ba(NO₃)₂ after HNO₃. Identify V and give its formula.',
    '**3** Solid U fizzes with dilute HNO₃ and gives no ppt with NaOH but releases NH₃ on warming. Identify U.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why must the formula of V include **two** Fe and **three** SO₄?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Copper(II) chloride, CuCl₂. 2) Iron(III) sulfate, Fe₂(SO₄)₃. 3) Ammonium carbonate, (NH₄)₂CO₃.\nQUICK CHECK: charges balance: 2 × (+3) = 3 × (−2).');
  reg(s, 'Practice: salts');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.3.2 (a) • anions and unknown salts', [
  { q: 'Explain why the test for carbonate ions is carried out before the test for sulfate ions.', marks: 2, ms: 'Carbonate also gives a white precipitate with Ba²⁺ (BaCO₃) (1); adding acid first removes CO₃²⁻ / avoids a false positive (1).' },
  { q: 'Explain why barium nitrate is used rather than barium chloride.', marks: 1, ms: 'Chloride ions would interfere with the later halide test (1).' },
  { q: 'A solution gives an orange-brown precipitate with NaOH(aq) and a yellow precipitate with AgNO₃(aq) that is insoluble in conc. NH₃. Identify the salt.', marks: 2, ms: 'Fe³⁺ (1); I⁻: iron(III) iodide (1) [accept ions].' },
  { q: 'Write the ionic equation for the precipitate formed with AgNO₃ in the previous question.', marks: 1, ms: `${EQ.AgI} (1).` },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 PLANNING =======================
const SOLN = Object.keys(SOLS);
reg(D.contentSlide({
  title: 'Planning: the Fewest Tests',
  subtitle: 'Specification 5.3.2 (a) • PAG 4',
  tag: '5.3.2 (a)', pag: 4, caption: `six unlabelled solutions: the build script searched all test combinations; ${MIN.size} tests are enough`,
  draw: (s, p) => {
    const short = t => t.replace(' (darkens)', '').replace('; dissolves in dilute NH₃', '').replace('; dissolves in conc. NH₃', '').replace('; insoluble in conc. NH₃', '').replace('NH₃: damp red litmus → blue', 'NH₃ gas');
    table(s, 0.85, 1.6, 5.3, [1.2, 2.05, 2.05], ['Solution', TESTS[PLAN[0]][0], TESTS[PLAN[1]][0]], SOLN.map(sol => [sol, short(result(sol, PLAN[0])), short(result(sol, PLAN[1]))]), { size: 10, rowH: 0.44 });
    cream(s, 0.85, 4.8, 5.3, 0.85, ['NaOH separates the metal ions; AgNO₃ separates the two', 'ammonium salts (white vs cream ppt).'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'List what **each** solution would do with **each** reagent.',
    'Choose tests whose results are **all different** for the set.',
    'Start with the test that separates the **most** solutions.',
    'Use **small portions**; never return unused solution to the bottle.',
  ],
  worked: { head: 'Exam technique', q: 'Why is NaOH alone not enough here?',
    steps: [['NH₄Cl', 'no ppt with NaOH'], ['NH₄Br', 'no ppt with NaOH'], ['Answer', 'a halide test is also needed']], size: 11 },
  workedH: 1.75,
  qc: 'Which single extra test would distinguish NH₄Cl from NH₄Br?',
  notes: `QUICK CHECK ANSWER: acidify with HNO₃ and add AgNO₃: white (Cl⁻) vs cream (Br⁻) precipitate.\nSpec 5.3.2 (a), PAG 4. The build script tried every combination of the six tests and found the smallest set giving a unique result for every solution: size ${MIN.size} (asserted); ${MIN.sets.length} such pair(s) exist.`,
}), '5.3.2 Planning');

// ======================= 16 PAG 4 TECHNIQUE =======================
reg(D.contentSlide({
  title: 'PAG 4: Good Technique and Safety',
  subtitle: 'Specification 5.3.2 (a) • PAG 4',
  tag: 'PAG 4', pag: 4, caption: 'test-tube scale: small volumes, careful observation, accurate recording',
  draw: (s, p) => {
    [['Volumes', 'About 1 cm³ of solution; add reagents dropwise, then in excess.', 'EDE6F7'], ['Fresh portions', 'Use a new portion of the unknown for each separate test.', 'E3F2FD'], ['Observe twice', 'Look immediately and again after standing (air oxidation).', 'E8F5E9'], ['Gases', 'Warm gently; hold damp litmus at the mouth of the tube (not touching).', 'FFF3E0'], ['Safety', 'NaOH and conc. NH₃ are corrosive (goggles); AgNO₃ stains skin; Ba²⁺ salts are toxic.', 'FDECEA']].forEach(([h, t, col], i) => {
      const y = 1.6 + i * 0.8;
      box(s, 0.85, y, 5.3, 0.7, col, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 1.0, y, 1.4, `**${h}**`, { size: 11, h: 0.7, align: 'left' });
      label(s, 2.4, y, 3.65, t, { size: 10, h: 0.7, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'Record **observations** (what you see) separately from **inferences** (what it means).',
    'Describe colour **and** state: "blue precipitate", "deep blue solution".',
    'Compare with a **control** or known solution if unsure.',
    'Dispose of heavy-metal waste in the **labelled container**.',
  ],
  worked: { head: 'Exam technique', q: 'A student writes "it went blue". Improve the observation.',
    steps: [['State', 'precipitate or solution?'], ['Colour', 'pale blue, blue or deep blue?'], ['Answer', '"a blue precipitate formed"']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the litmus paper be **damp**?',
  notes: 'QUICK CHECK ANSWER: NH₃ must dissolve in water to form OH⁻ ions before the litmus can change colour (NH₃ + H₂O ⇌ NH₄⁺ + OH⁻).\nPAG 4.',
}), 'PAG 4 Technique');

// ======================= 17 PRACTICE: PLANNING =======================
{
  const s = D.contentHeader('Practice: Planning Tests', 'Specification 5.3.2 (a) • PAG 4 • reagent → expected result for each', { tag: '5.3.2 (a)', pag: 4 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan tests to distinguish FeSO₄(aq), Fe₂(SO₄)₃(aq) and FeCl₃(aq).',
    [['Test 1', 'NaOH: green ppt (Fe²⁺) vs orange-brown (Fe³⁺ ×2)'], ['Remaining', 'Fe₂(SO₄)₃ and FeCl₃'], ['Test 2', 'HNO₃ + Ba(NO₃)₂: white ppt only for sulfate'], ['Answer', 'two tests distinguish all three']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Plan tests to distinguish CuSO₄(aq), CrCl₃(aq) and MnSO₄(aq). Give the expected results.',
    '**2** Plan tests to distinguish Na₂CO₃, Na₂SO₄ and NaCl solutions.',
    '**3** Explain why you should use a fresh portion of each solution for each test.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the difference between an **observation** and an **inference**?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) NaOH dropwise: blue ppt (Cu²⁺), grey-green ppt dissolving in excess to dark green (Cr³⁺), pale brown ppt darkening (Mn²⁺); one test is enough. 2) Add HNO₃: fizzing (CO₃²⁻); then Ba(NO₃)₂: white ppt (SO₄²⁻); AgNO₃: white ppt (Cl⁻). 3) Precipitates/reagents from one test could interfere with the next (false results).\nQUICK CHECK: an observation is what you see (e.g. blue precipitate); an inference is the conclusion (Cu²⁺ present).');
  reg(s, 'Practice: planning');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.3.2 (a) • planning and technique', [
  { q: 'Describe two tests that together distinguish NH₄Cl(aq), NH₄Br(aq), CuSO₄(aq) and FeCl₃(aq), with the results.', marks: 3, ms: 'NaOH(aq): no ppt for both NH₄⁺ salts; blue ppt Cu²⁺; orange-brown ppt Fe³⁺ (1)(1); HNO₃ + AgNO₃: white ppt NH₄Cl, cream ppt NH₄Br (1).' },
  { q: 'Explain why damp red litmus paper is used to test for ammonia.', marks: 1, ms: 'NH₃ dissolves in the water to form OH⁻, turning it blue (1).' },
  { q: 'Explain why a fresh portion of the unknown solution is used for each test.', marks: 1, ms: 'Reagents/precipitates from one test could interfere with the next (1).' },
  { q: 'Distinguish between an observation and an inference.', marks: 1, ms: 'Observation = what is seen; inference = conclusion drawn from it (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['CO₃²⁻ test', 'Acid: effervescence; limewater milky.'],
  ['SO₄²⁻ test', 'Ba(NO₃)₂: white ppt BaSO₄.'],
  ['Halide test', 'HNO₃ + AgNO₃; then NH₃.'],
  ['NH₄⁺ test', 'NaOH, warm: damp red litmus → blue.'],
  ['Cu²⁺', 'Blue ppt; deep blue in excess NH₃.'],
  ['Fe²⁺', 'Green ppt; darkens in air.'],
  ['Fe³⁺', 'Orange-brown ppt.'],
  ['Mn²⁺', 'Pale brown ppt; darkens.'],
  ['Cr³⁺', 'Grey-green ppt; dark green (NaOH) / purple (NH₃) in excess.'],
  ['Order of anion tests', 'Carbonate → sulfate → halide.'],
  ['Nitrates', 'Used to avoid adding Cl⁻.'],
  ['Precipitate', 'Insoluble solid forming in solution.'],
  ['Fresh portion', 'New sample for each test.'],
  ['Observation', 'What you see.'],
  ['Inference', 'What it tells you.'],
  ['Flowchart', 'Sequence of tests leading to one ion.'],
], { notes: 'Cover-and-recall. Every result: colour + "precipitate" or "solution".' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Two unknown solids are dissolved in water. X: green ppt with NaOH(aq), turning orange-brown on standing; no fizzing with dilute HNO₃; white ppt with Ba(NO₃)₂(aq). Y: warm with NaOH(aq) gives a gas turning damp red litmus blue; HNO₃ then AgNO₃(aq) gives a cream ppt soluble in conc. NH₃.', [
  { l: 'a', q: 'Identify the cation in X and explain the colour change on standing.', marks: 2, ms: 'Fe²⁺ (1); Fe(OH)₂ oxidised by air to Fe(OH)₃ (1).' },
  { l: 'b', q: 'Write the ionic equation for the formation of the green precipitate.', marks: 1, ms: `${EQ['Fe2 OH']} (1).` },
  { l: 'c', q: 'Explain why the student added dilute HNO₃ before Ba(NO₃)₂, and why HNO₃ rather than HCl was used.', marks: 2, ms: 'To remove/test for carbonate, which would also give a white ppt with Ba²⁺ (1); HCl adds Cl⁻, interfering with a later halide test (1).' },
  { l: 'd', q: 'Give the formula of X.', marks: 1, ms: 'FeSO₄ (1).' },
  { l: 'e', q: 'Identify Y and write ionic equations for the two positive tests.', marks: 3, ms: `NH₄Br (1); ${EQ.NH4} (1); ${EQ.AgBr} (1).` },
  { l: 'f', q: 'Suggest how a solution of Cr³⁺ could be distinguished from X using NaOH(aq).', marks: 2, ms: 'Cr³⁺ gives a grey-green ppt (1); which dissolves in excess NaOH to a dark green solution (Fe(OH)₂ does not) (1).' },
  { l: 'g', q: 'State two features of good practice when carrying out these test-tube tests.', marks: 2, ms: 'Any two: small volumes; dropwise then excess; fresh portion for each test; observe after standing; damp litmus held at mouth of tube (1)(1).' },
], 13, { subtitle: 'Specification 5.3.2 (a) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Describe the test for ammonium ions, including the result and an ionic equation.', marks: 3, ms: `Warm with NaOH(aq) (1); damp red litmus turns blue (1); ${EQ.NH4} (1).` },
  { n: '2', q: 'Explain why the carbonate test must be done before the sulfate and halide tests.', marks: 2, ms: 'CO₃²⁻ would give white ppts with Ba²⁺ and Ag⁺ (1); acid removes it as CO₂ first (1).' },
  { n: '3', q: 'Describe how NaOH(aq) can distinguish Fe²⁺(aq), Fe³⁺(aq) and Cu²⁺(aq), with equations for two of the reactions.', marks: 3, ms: `Green / orange-brown / blue precipitates (1); ${EQ['Fe2 OH']} (1); ${EQ['Cu OH']} or ${EQ['Fe3 OH']} (1).` },
  { n: '4', q: 'A solution gives a grey-green ppt with NH₃(aq) that dissolves in excess to a purple solution, and a white ppt with Ba(NO₃)₂. Identify the salt and give its formula.', marks: 3, ms: 'Cr³⁺ (1); SO₄²⁻ (1); Cr₂(SO₄)₃ (1).' },
  { n: '5', q: '**Extended response.** Plan a sequence of test-tube tests to identify which of four unlabelled solutions is CuSO₄, FeCl₃, CrCl₃ and (NH₄)₂CO₃. Give reagents, expected observations and equations.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Add NaOH(aq) dropwise to a fresh portion of each.',
    'Blue ppt: CuSO₄; orange-brown ppt: FeCl₃; grey-green ppt (dissolving in excess, dark green): CrCl₃.',
    'No ppt: (NH₄)₂CO₃; confirm by warming: NH₃ turns damp red litmus blue; or HNO₃: effervescence.',
    `Equations: ${EQ['Cu OH']}; ${EQ['Fe3 OH']}; ${EQ['Cr OH']}; ${EQ.NH4}.`,
    'Anions can be confirmed: Ba(NO₃)₂ white ppt (sulfate); AgNO₃ white ppt (chloride); acid effervescence (carbonate).',
    'Good practice: small volumes, dropwise then excess, fresh portions, observations recorded clearly.',
  ], 'Level 3 answers give a logical sequence that identifies all four, with observations and equations.');
}
D.homework('Answer every question. Say "precipitate" and give colours.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.3.2_QualitativeAnalysis.pptx')).then(() => { console.log(SLIDES.join('\n')); });
