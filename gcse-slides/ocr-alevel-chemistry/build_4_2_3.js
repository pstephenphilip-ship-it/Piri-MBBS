// build_4_2_3.js — OCR A Level Chemistry A (H432) 4.2.3 Organic synthesis:
// Quickfit apparatus: reflux and distillation; preparing and purifying an organic liquid (separating funnel,
// washing, drying, redistillation) (PAG 5); functional groups in multifunctional molecules; reaction map;
// two-stage synthetic routes; percentage yield.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_2_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, mrCheck, eq, EQ, draw, molFormula, chain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.2.3',
  title: 'Organic synthesis',
  subtitle: 'Reflux, distillation, purification, functional groups and two-step synthetic routes',
  specRange: '4.2.3 (a)–(c)',
  paper: 'Papers 2 and 3',
  keywords: ['Reflux', 'Distillation', 'Separating funnel', 'Drying agent', 'Synthetic route', 'Percentage yield'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');

// ======================= REACTION MAP (routes found by search, then asserted) =======================
const EDGES = [
  ['alkane', 'haloalkane', 'X₂, UV light', 'radical substitution'],
  ['alkene', 'alkane', 'H₂, Ni, 150 °C', 'addition'],
  ['alkene', 'dihaloalkane', 'X₂, room temp.', 'addition'],
  ['alkene', 'haloalkane', 'HX, room temp.', 'addition'],
  ['alkene', 'alcohol', 'H₂O(g), H₃PO₄', 'addition'],
  ['haloalkane', 'alcohol', 'NaOH(aq), reflux', 'substitution'],
  ['alcohol', 'haloalkane', 'NaX / H₂SO₄, reflux', 'substitution'],
  ['alcohol', 'alkene', 'conc. H₃PO₄, heat', 'elimination'],
  ['alcohol', 'aldehyde', '1°: Cr₂O₇²⁻/H⁺, distil', 'oxidation'],
  ['alcohol', 'ketone', '2°: Cr₂O₇²⁻/H⁺, reflux', 'oxidation'],
  ['alcohol', 'carboxylic acid', '1°: Cr₂O₇²⁻/H⁺, reflux', 'oxidation'],
  ['aldehyde', 'carboxylic acid', 'Cr₂O₇²⁻/H⁺, reflux', 'oxidation'],
];
function route(a, b) { // breadth-first search for the shortest route
  const prev = { [a]: null }, q = [a];
  while (q.length) { const n = q.shift(); if (n === b) break; EDGES.filter(e => e[0] === n).forEach(e => { if (!(e[1] in prev)) { prev[e[1]] = e; q.push(e[1]); } }); }
  if (!(b in prev)) return null; const steps = []; let n = b; while (prev[n]) { steps.unshift(prev[n]); n = prev[n][0]; } return steps;
}
assert.strictEqual(route('alkene', 'ketone').length, 2); assert.strictEqual(route('alkene', 'carboxylic acid').length, 2);
assert.strictEqual(route('alkane', 'alcohol').length, 2); assert.strictEqual(route('haloalkane', 'alkene').length, 2);
assert.strictEqual(route('alkene', 'alcohol').length, 1); assert.strictEqual(route('alkane', 'ketone').length, 3);
assert.strictEqual(route('carboxylic acid', 'alcohol'), null); // no AS route back from an acid
const RT = (a, b) => route(a, b).map(e => `${e[1]} (${e[2]})`).join(' → ');

// ======================= MOLECULES AND EQUATIONS =======================
const M = {};
const def = (k, m, f) => { assert.strictEqual(molFormula(m), f, k); M[k] = m; return m; };
def('multi', chain(4, { dbl: [2], subs: [[1, 'O'], [4, 'Br']] }), 'C4H7BrO'); // 4-bromobut-2-en-1-ol
def('allyl', chain(3, { dbl: [2], subs: [[1, 'O']] }), 'C3H6O'); // prop-2-en-1-ol
def('multi2', chain(5, { dbl: [1], subs: [[4, 'O'], [5, 'Cl']] }), 'C5H9ClO'); // 5-chloropent-1-en-4-ol style
eq('prep', [[1, 'C4H9OH', 'l'], [1, 'NaBr', 's'], [1, 'H2SO4', 'l']], [[1, 'C4H9Br', 'l'], [1, 'NaHSO4', 's'], [1, 'H2O', 'l']]);
eq('cyhex', [[1, 'C6H11OH', 'l']], [[1, 'C6H10', 'l'], [1, 'H2O', 'l']]);
eq('wash', [[1, 'NaHCO3', 'aq'], [1, 'H^+', 'aq']], [[1, 'Na^+', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('ethene steam', [[1, 'C2H4', 'g'], [1, 'H2O', 'g']], [[1, 'C2H5OH', 'g']]);
const OX = (k, lhs, rhs, show) => { eq(k, lhs, rhs, { noStates: true }); EQ[k] = show; };
OX('ox acid', [[1, 'C2H5OH'], [2, 'O']], [[1, 'CH3COOH'], [1, 'H2O']], 'CH₃CH₂OH + 2[O] → CH₃COOH + H₂O');
OX('ox ket', [[1, 'C3H7OH'], [1, 'O']], [[1, 'C3H6O'], [1, 'H2O']], 'CH₃CH(OH)CH₃ + [O] → CH₃COCH₃ + H₂O');
// yields
mrCheck('C4H9OH', 'C4H9OH', 74.0); mrCheck('C4H9Br', 'C4H9Br', 136.9); mrCheck('C6H11OH', 'C6H11OH', 100.0); mrCheck('C6H10', 'C6H10', 82.0);
const yb = { m: 10.0, act: 12.4 }; yb.n = yb.m / 74.0; yb.th = yb.n * 136.9; yb.pc = yb.act / yb.th * 100;
calc('theoretical C4H9Br', +p3(yb.th), 18.5); calc('% yield C4H9Br', +p3(yb.pc), 67.0);
const yc = { m: 20.0, act: 11.5 }; yc.th = yc.m / 100.0 * 82.0; yc.pc = yc.act / yc.th * 100; calc('% yield cyclohexene', +p3(yc.pc), 70.1);
const ye = { m: 5.00, pc: 60.0 }; ye.act = 5.00 / 46.0 * 60.0 * 0.600; mrCheck('CH3COOH', 'CH3COOH', 60.0); calc('ethanoic acid mass', +p3(ye.act), 3.91);
const yt = { m: 1.00, step1: 0.80, step2: 0.70 }; calc('overall two-step yield %', +(0.80 * 0.70 * 100).toFixed(1), 56.0);
const DENS = { '1-bromobutane': 1.27, water: 1.00, cyclohexene: 0.81 }; assert(DENS['1-bromobutane'] > DENS.water && DENS.cyclohexene < DENS.water);

// ======================= local drawing =======================
function flask(s, x, y, r, liquid = 'DCEBF7') {
  s.addShape(SH.OVAL, { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF' }, line: { color: C.ink, width: 1.5 } });
  s.addShape(SH.CHORD || SH.OVAL, { x: x - r + 0.04, y, w: 2 * r - 0.08, h: r - 0.04, fill: { color: liquid }, line: { color: liquid, width: 0.5 } });
  box(s, x - 0.09, y - r - 0.35, 0.18, 0.37, 'FFFFFF', C.ink, { lw: 1.25 });
}
function heater(s, x, y) { box(s, x - 0.45, y, 0.9, 0.28, '9E9E9E', C.ink, { lw: 1 }); label(s, x - 0.45, y, 0.9, 'heat', { size: 9, h: 0.28, color: C.white, bold: true }); }
function condenser(s, x1, y1, x2, y2) {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  [0.13, -0.13].forEach(o => line(s, x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o, C.blue, 1.5));
  line(s, x1 - (x2 - x1) * 0.25 / L, y1 - (y2 - y1) * 0.25 / L, x2 + (x2 - x1) * 0.2 / L, y2 + (y2 - y1) * 0.2 / L, C.ink, 1.5);
}
const cap = (s, x, y, w, t, col = C.grey, o = {}) => label(s, x, y, w, t, { size: o.size || 9.5, h: o.h || 0.26, color: col, align: o.align || 'left' });
function funnel(s, x, y, top = 'F6E9C8', bottom = 'DCEBF7', topLab = 'organic', botLab = 'aqueous') {
  s.addShape(SH.OVAL, { x: x - 0.55, y, w: 1.1, h: 1.9, fill: { color: 'FFFFFF' }, line: { color: C.ink, width: 1.5 } });
  box(s, x - 0.38, y + 0.55, 0.76, 0.45, top, null); box(s, x - 0.4, y + 1.0, 0.8, 0.6, bottom, null);
  line(s, x, y + 1.9, x, y + 2.35, C.ink, 2); box(s, x - 0.15, y + 2.05, 0.3, 0.1, C.ink, null);
  box(s, x - 0.1, y - 0.25, 0.2, 0.28, '8D6E63', null);
  cap(s, x + 0.65, y + 0.65, 1.6, topLab); cap(s, x + 0.65, y + 1.2, 1.6, botLab); cap(s, x + 0.25, y + 2.0, 0.8, 'tap');
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Organic synthesis',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry • PAG 5` },
    { icon: '→', text: 'Reflux, distillation, purification, functional groups and two-step routes' },
    { icon: '✓', text: 'Every route on the reaction map is found by a search and checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.2.3 Organic synthesis: (a) practical skills: Quickfit apparatus, distillation and heating under reflux; preparation and purification of an organic liquid: separating funnel, drying with an anhydrous salt, redistillation (PAG 5); (b) identifying functional groups in molecules with several groups and predicting their reactions; (c) two-stage synthetic routes. Letters from memory: see SPEC_4_2_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.2.3 (a)', text: 'Set up and explain **heating under reflux** with Quickfit apparatus.' },
  { code: '4.2.3 (a)', text: 'Set up and explain **distillation**, including the thermometer position.' },
  { code: '4.2.3 (a)', text: 'Use a **separating funnel** to remove the organic layer.' },
  { code: '4.2.3 (a)', text: '**Wash**, **dry** and **redistil** an organic liquid (PAG 5).' },
  { code: '4.2.3 (b)', text: 'Identify **functional groups** in a molecule with several groups.' },
  { code: '4.2.3 (b)', text: 'Predict the **reactions** of each functional group.' },
  { code: '4.2.3 (c)', text: 'Plan **two-step synthetic routes** with reagents and conditions.' },
  { code: '2.1.3 link', text: 'Calculate **percentage yield** for a synthesis.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.2.3 (a)–(c), PAG 5, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.2.3', [
  'Brings together every **reaction** from 4.1.2–4.2.2 into one **map**.',
  'Practical skills here are assessed in **PAG 5** and in Paper 3.',
  'Uses **percentage yield** (2.1.3) and **densities** to decide which layer is which.',
  'Exam errors: thermometer in the liquid; **sealed** reflux; missing **conditions** in routes.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.1 • oxidation', q: 'Why is an **aldehyde** collected by distillation, not reflux?' },
  { from: '4.2.1 • substitution', q: 'Give the reagents to make **1-bromobutane** from butan-1-ol.' },
  { from: '4.2.2 • hydrolysis', q: 'What reagent converts a haloalkane into an **alcohol**?' },
  { from: '4.1.3 A • addition', q: 'Give the conditions for adding **steam** to an alkene.' },
  { from: '2.1.3 • yield', q: 'Write the formula for **percentage yield**.' },
  { from: 'GCSE • separation', q: 'What does an **anhydrous** salt mean?' },
], { subtitle: 'Recall from 2.1.3 and 4.1.3–4.2.2 • 6 minutes • no notes', notes: 'ANSWERS\n1. It is removed as it forms so it is not oxidised further to the acid.\n2. NaBr and concentrated H₂SO₄, reflux.\n3. NaOH(aq), heat under reflux.\n4. Phosphoric acid catalyst, high temperature and pressure.\n5. % yield = actual amount ÷ theoretical amount × 100.\n6. Without water (no water of crystallisation).' }), 'Retrieval starter');

// ======================= 5 REFLUX =======================
reg(D.contentSlide({
  title: 'Heating Under Reflux',
  subtitle: 'Specification 4.2.3 (a) • PAG 5',
  tag: '4.2.3 (a)', pag: 5, caption: 'Quickfit apparatus: round-bottomed flask with a vertical (Liebig) condenser',
  draw: (s, p) => {
    flask(s, 2.4, 3.9, 0.55); heater(s, 2.4, 4.55);
    condenser(s, 2.4, 2.95, 2.4, 1.55);
    arrow(s, 2.95, 2.8, 2.6, 2.8, C.blue, 1.5); arrow(s, 2.2, 1.75, 1.85, 1.75, C.blue, 1.5);
    cap(s, 3.0, 2.68, 1.3, 'water in (bottom)', C.blue); cap(s, 0.95, 1.63, 0.9, 'water out', C.blue, { align: 'right' });
    cap(s, 2.6, 1.3, 1.6, 'open to the air', C.red);
    [[2.25, 4.15], [2.55, 4.2], [2.4, 4.05]].forEach(([x, y]) => ball(s, x, y, 0.05, 'BDBDBD', '757575', 0.75));
    cap(s, 3.05, 4.0, 2.2, 'anti-bumping granules', C.grey);
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Vapours **condense** and **drip back** into the flask.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    '**Reflux:** heat a reaction mixture for a long time **without losing** volatile reactants or products.',
    'Vapours rise, **condense** in the vertical condenser and **return** to the flask.',
    'Water enters at the **bottom** of the condenser (fills the jacket fully) and leaves at the top.',
    'Use an **electric heater** or water bath (organic liquids are flammable); add **anti-bumping granules**; never **seal** the top.',
  ],
  worked: { head: 'Exam technique', q: 'Why is heating under reflux used for the oxidation of ethanol to ethanoic acid?',
    steps: [['Rate', 'reaction needs heat for a long time'], ['Volatile', 'ethanol and ethanal would evaporate'], ['Answer', 'reflux returns them so oxidation is complete']], size: 11 },
  workedH: 1.75,
  qc: 'Why does water enter the condenser at the **bottom**?',
  notes: 'QUICK CHECK ANSWER: so the jacket fills completely with cold water (no air pocket), giving the most efficient cooling.\nSpec 4.2.3 (a)(i): use of Quickfit apparatus including heating under reflux. Apparatus sketch is schematic.',
}), '4.2.3 (a) Reflux');

// ======================= 6 DISTILLATION =======================
reg(D.contentSlide({
  title: 'Distillation',
  subtitle: 'Specification 4.2.3 (a) • PAG 5',
  tag: '4.2.3 (a)', pag: 5, caption: 'the thermometer bulb sits level with the side arm, measuring the vapour temperature',
  draw: (s, p) => {
    flask(s, 1.45, 3.85, 0.5); heater(s, 1.45, 4.45);
    line(s, 1.45, 3.0, 1.45, 2.45, C.ink, 1.5); line(s, 1.45, 2.6, 1.9, 2.6, C.ink, 1.5);
    box(s, 1.4, 1.75, 0.1, 0.95, 'FFFFFF', C.ink, { lw: 1 }); ball(s, 1.45, 2.6, 0.06, C.red, C.red);
    cap(s, 0.6, 1.55, 1.4, 'thermometer', C.ink);
    condenser(s, 1.95, 2.65, 4.2, 3.55);
    arrow(s, 4.05, 3.85, 3.85, 3.6, C.blue, 1.5); cap(s, 3.2, 3.85, 0.8, 'water in', C.blue);
    arrow(s, 2.4, 2.6, 2.2, 2.35, C.blue, 1.5); cap(s, 2.3, 2.15, 1.0, 'water out', C.blue);
    flask(s, 4.7, 4.2, 0.32, 'F6E9C8'); cap(s, 5.1, 4.3, 1.2, 'distillate', C.ink);
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Collect the fraction that distils **at the boiling point** of the product.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    '**Distillation** separates liquids by **boiling point**.',
    'The **thermometer bulb** is level with the **side arm** (measures the temperature of the vapour leaving).',
    'The sloping condenser cools the vapour; the **distillate** is collected in a flask.',
    'Collect only the liquid distilling over a **narrow range** around the product’s boiling point.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the thermometer not placed in the liquid?',
    steps: [['Purpose', 'measure what is distilling over'], ['Liquid', 'mixture temperature differs from vapour'], ['Answer', 'bulb at the side arm reads the vapour b.p.']], size: 11 },
  workedH: 1.75,
  qc: 'Name two uses of distillation in organic synthesis.',
  notes: 'QUICK CHECK ANSWER: removing a volatile product as it forms (e.g. an aldehyde); purifying a product at the end (redistillation).\nSpec 4.2.3 (a)(i): distillation with Quickfit apparatus. Apparatus sketch is schematic.',
}), '4.2.3 (a) Distillation');

// ======================= 7 PURIFICATION OVERVIEW =======================
reg(D.contentSlide({
  title: 'Purifying an Organic Liquid',
  subtitle: 'Specification 4.2.3 (a) • PAG 5',
  tag: '4.2.3 (a)', pag: 5, caption: 'the five-step sequence after the reaction',
  draw: (s, p) => {
    const steps = [['1 Separate', 'separating funnel: keep the organic layer'], ['2 Wash', 'e.g. NaHCO₃(aq) removes acid; then water'], ['3 Dry', 'anhydrous MgSO₄ or CaCl₂ until free-flowing'], ['4 Filter', 'remove the drying agent (or decant)'], ['5 Redistil', 'collect the fraction at the product’s b.p.']];
    steps.forEach(([h, t], i) => {
      const y = 1.5 + i * 0.82;
      box(s, 0.75, y, 5.5, 0.7, i % 2 ? C.white : C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, 0.9, y, 1.4, `**${h}**`, { size: 11.5, h: 0.7, align: 'left', color: C.blue });
      label(s, 2.3, y, 3.85, t, { size: 10.5, h: 0.7, align: 'left' });
      if (i < 4) arrow(s, 3.5, y + 0.7, 3.5, y + 0.82, C.ink, 1.25);
    });
  },
  head: 'Key ideas',
  lines: [
    'The crude product is **impure**: unreacted reagents, by-products, acid, water.',
    '**Washing** with sodium hydrogencarbonate neutralises acid (CO₂ fizzes: release pressure).',
    '**Drying** removes dissolved water: add anhydrous salt until it no longer clumps.',
    '**Redistillation** gives a pure product; a sharp boiling point shows purity.',
  ],
  worked: { head: 'Exam technique', q: 'How do you know when the organic liquid is dry?',
    steps: [['Add', 'a little anhydrous MgSO₄ and swirl'], ['Observe', 'clumps while water is present'], ['Answer', 'dry when extra solid stays free-flowing and the liquid is clear']], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation for NaHCO₃ removing acid.',
  notes: `QUICK CHECK ANSWER: ${strip('wash')}.\nSpec 4.2.3 (a)(ii): preparation and purification of an organic liquid: separating funnel, drying with an anhydrous salt, redistillation. Equation balanced in the build script.`,
}), '4.2.3 (a) Purification');

// ======================= 8 SEPARATING FUNNEL =======================
reg(D.contentSlide({
  title: 'Using a Separating Funnel',
  subtitle: 'Specification 4.2.3 (a) • PAG 5',
  tag: '4.2.3 (a)', pag: 5, caption: 'two immiscible layers: the denser liquid is at the bottom',
  draw: (s, p) => {
    funnel(s, 1.6, 1.85, 'F6E9C8', 'DCEBF7', 'cyclohexene (0.81 g cm⁻³)', 'water (1.00)');
    funnel(s, 4.6, 1.85, 'DCEBF7', 'F6E9C8', 'water (1.00)', '1-bromobutane (1.27)');
    label(s, 0.8, 1.35, 2.0, '**less dense product**', { size: 10, h: 0.26, color: C.blue });
    label(s, 3.8, 1.35, 2.0, '**denser product**', { size: 10, h: 0.26, color: C.blue });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Not sure which layer is which? Add **a few drops of water** and see which layer grows.', { size: 10.5, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Pour the mixture into the funnel, **stopper**, **invert** and shake; **open the tap** often to release pressure.',
    'Let the layers **separate**; remove the stopper.',
    'Run off the **lower layer** through the tap; pour the upper layer out of the **top**.',
    'Which layer is organic depends on **density**: check data.',
  ],
  worked: { head: 'Exam technique', q: '1-bromobutane (1.27 g cm⁻³) is shaken with water. Which layer is the product?',
    steps: [['Compare', '1.27 > 1.00 g cm⁻³'], ['Position', 'denser: lower layer'], ['Answer', 'run off the lower layer (the product)']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the stopper be removed before running off the lower layer?',
  notes: 'QUICK CHECK ANSWER: otherwise a partial vacuum forms and the liquid will not drain.\nSpec 4.2.3 (a)(ii): separating funnel. Densities (g cm⁻³) cyclohexene 0.81, water 1.00, 1-bromobutane 1.27 (rounded; comparison asserted). Funnel sketches schematic.',
}), '4.2.3 (a) Separating funnel');

// ======================= 9 PRACTICE: PREPARATION =======================
{
  const s = D.contentHeader('Practice: Preparing 1-Bromobutane', 'Specification 4.2.3 (a) • PAG 5 • reaction → separate → wash → dry → redistil', { tag: '4.2.3 (a)', pag: 5 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Outline how to make and purify 1-bromobutane from butan-1-ol.',
    [['React', 'butan-1-ol, NaBr, conc. H₂SO₄; reflux'], ['Distil', 'distil the crude product off'], ['Separate', 'lower organic layer (denser than water)'], ['Wash', 'NaHCO₃(aq) to remove acid'], ['Dry, redistil', 'anhydrous MgSO₄; collect at ~102 °C']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the overall equation for the preparation.',
    '**2** Why is the crude product washed with NaHCO₃(aq)?',
    '**3** Name a suitable drying agent and describe how to use it.',
    '**4** Cyclohexene (0.81 g cm⁻³) is made from cyclohexanol. Which layer is the product in the separating funnel?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the product **redistilled** at the end?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${strip('prep')}. 2) To neutralise and remove acid (H₂SO₄/HBr). 3) Anhydrous MgSO₄ (or CaCl₂): add, swirl, until free-flowing; filter off. 4) Upper layer (less dense than water).\nQUICK CHECK: to remove remaining organic impurities with different boiling points (and confirm purity by a sharp b.p.).\nEquation balanced in the build script. 1-bromobutane b.p. ≈ 101–102 °C.`);
  reg(s, 'Practice: preparation');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.2.3 (a) • practical techniques', [
  { q: 'Explain why a reaction is heated under reflux.', marks: 2, ms: 'Allows heating for a long time (1); vapours condense and return, so volatile substances are not lost (1).' },
  { q: 'State where the thermometer bulb is placed in distillation and why.', marks: 2, ms: 'Level with the side arm (1); measures the temperature of the vapour being collected (1).' },
  { q: 'Describe how to dry an organic liquid.', marks: 2, ms: 'Add anhydrous MgSO₄ / CaCl₂ and swirl (1); until free-flowing / liquid clear, then filter or decant (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 FUNCTIONAL GROUP TABLE =======================
{
  const s = D.contentHeader('Summary: Functional Groups and Their Reactions', 'Specification 4.2.3 (b) • every AS functional group, its test and key reactions', { tag: '4.2.3 (b)' });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['Alkene', 'C=C', 'bromine water decolourises', 'addition: H₂, X₂, HX, H₂O(g)'],
    ['Alcohol (1°)', '–CH₂OH', 'dichromate orange → green', 'oxidation to aldehyde/acid; dehydration; substitution'],
    ['Alcohol (2°)', '–CH(OH)–', 'dichromate orange → green', 'oxidation to ketone; dehydration; substitution'],
    ['Alcohol (3°)', '–C(OH)<', 'no change with dichromate', 'dehydration; substitution'],
    ['Haloalkane', 'C–X', 'AgNO₃/ethanol: AgX precipitate', 'hydrolysis to alcohol (NaOH(aq))'],
    ['Aldehyde', '–CHO', '(Year 2 tests)', 'oxidation to carboxylic acid'],
    ['Ketone / acid', 'C=O / –COOH', 'acid: fizzes with carbonate', 'not oxidised further'],
  ];
  s.addTable([[HDR('Group'), HDR('Structure'), HDR('Test / observation'), HDR('Key reactions')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [1.9, 1.7, 3.6, 5.23], rowH: 0.6, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Which **two** groups could you distinguish using acidified dichromate?');
  D.notes(s, 'QUICK CHECK ANSWER: primary or secondary alcohols (green) from tertiary alcohols (no change) / ketones; aldehydes also turn it green.\nSpec 4.2.3 (b)(ii): predicting the properties and reactions of AS functional groups.');
  reg(s, 'Summary: functional groups');
}

// ======================= 12 MULTIFUNCTIONAL MOLECULES =======================
reg(D.contentSlide({
  title: 'Molecules with Several Functional Groups',
  subtitle: 'Specification 4.2.3 (b)',
  tag: '4.2.3 (b)', caption: `4-bromobut-2-en-1-ol (${F(molFormula(M.multi))}): three functional groups, three sets of reactions`,
  draw: (s, p) => {
    skeletal(s, 2.0, 2.6, 0.75, M.multi);
    label(s, 0.8, 1.6, 1.6, '**primary alcohol**', { size: 10.5, h: 0.28, color: 'C62828' });
    label(s, 2.65, 1.6, 1.2, '**alkene**', { size: 10.5, h: 0.28, color: C.blue });
    label(s, 4.4, 1.6, 1.5, '**haloalkane**', { size: 10.5, h: 0.28, color: '2E7D32' });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Br₂(aq)', 'decolourises: adds across C=C'], ['K₂Cr₂O₇/H₂SO₄, reflux', 'CH₂OH → COOH'], ['NaOH(aq), reflux', 'C–Br → C–OH']];
    s.addTable([[HDR('Reagent'), HDR('What happens')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.65, w: 5.5, colW: [2.3, 3.2], rowH: 0.42, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Find **each** functional group separately; classify alcohols (1°, 2°, 3°).',
    'Each group reacts **independently** with its own reagents.',
    'Some reagents may react with **more than one** group: read the conditions.',
    'Name the product by changing only the group that reacted.',
  ],
  worked: { head: 'Exam technique', q: 'Predict the product of 4-bromobut-2-en-1-ol with excess H₂ and Ni.',
    steps: [['Group', 'only C=C reacts with H₂'], ['Change', 'C=C → C–C'], ['Answer', '4-bromobutan-1-ol']], size: 11 },
  workedH: 1.75,
  qc: 'Identify the functional groups in prop-2-en-1-ol, CH₂=CHCH₂OH.',
  notes: `QUICK CHECK ANSWER: alkene (C=C) and primary alcohol (–CH₂OH).\nSpec 4.2.3 (b)(i)–(ii): identifying functional groups in molecules with several groups and predicting their reactions. Structure from an atom graph (${F(molFormula(M.multi))}, asserted).`,
}), '4.2.3 (b) Multifunctional');

// ======================= 13 REACTION MAP =======================
{
  const s = D.contentHeader('The AS Organic Reaction Map', 'Specification 4.2.3 (c) • every arrow: reagent and conditions', { tag: '4.2.3 (c)' });
  const N = { alkane: [0.7, 1.5], alkene: [4.9, 1.5], dihaloalkane: [9.6, 1.5], haloalkane: [0.7, 3.35], alcohol: [4.9, 3.35], ketone: [9.6, 3.35], aldehyde: [4.9, 5.2], 'carboxylic acid': [9.6, 5.2] };
  const W = 2.4, H = 0.62;
  Object.entries(N).forEach(([n, [x, y]]) => { box(s, x, y, W, H, n === 'alcohol' ? 'EDE6F7' : C.white, C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1.5 }); label(s, x, y, W, `**${n}**`, { size: 13, h: H, color: C.ink }); });
  const cx = n => N[n][0] + W / 2, cy = n => N[n][1] + H / 2;
  const link = (a, b, t, o = {}) => {
    const dx = o.dx || 0, dy = o.dy || 0;
    let x1 = cx(a) + dx, y1 = cy(a) + dy, x2 = cx(b) + dx, y2 = cy(b) + dy;
    if (N[a][1] === N[b][1]) { x1 = x2 > x1 ? N[a][0] + W : N[a][0]; x2 = x2 > cx(a) ? N[b][0] : N[b][0] + W; }
    else { y1 = y2 > y1 ? N[a][1] + H : N[a][1]; y2 = y2 > cy(a) ? N[b][1] : N[b][1] + H; if (o.diag) { x1 = cx(a) + (o.dx1 || 0); x2 = cx(b) + (o.dx2 || 0); } }
    arrow(s, x1, y1, x2, y2, o.col || C.ink, 1.75);
    label(s, (x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 + (o.ly || -0.3), o.lw || 2.4, t, { size: 10, h: 0.28, color: o.col || C.ink, align: o.al || 'center' });
  };
  const E = (a, b) => EDGES.find(e => e[0] === a && e[1] === b)[2];
  link('alkene', 'alkane', E('alkene', 'alkane'), { lx: -1.2, ly: -0.34 });
  link('alkene', 'dihaloalkane', E('alkene', 'dihaloalkane'), { lx: -1.2, ly: -0.34 });
  link('alkane', 'haloalkane', 'X₂, UV', { lx: 0.08, ly: 0.15, al: 'left', lw: 1.3, dx: -0.6 });
  link('alkene', 'haloalkane', E('alkene', 'haloalkane'), { diag: true, dx1: -1.0, dx2: 0.6, lx: -1.5, ly: -0.43, lw: 1.3 });
  link('alkene', 'alcohol', E('alkene', 'alcohol'), { dx: 0.35, lx: 0.1, ly: -0.15, al: 'left', lw: 1.9 });
  link('alcohol', 'alkene', E('alcohol', 'alkene'), { dx: -0.35, lx: -2.0, ly: -0.15, al: 'right', lw: 1.9 });
  link('haloalkane', 'alcohol', E('haloalkane', 'alcohol'), { dy: -0.14, lx: -1.2, ly: -0.42 });
  link('alcohol', 'haloalkane', E('alcohol', 'haloalkane'), { dy: 0.14, lx: -1.2, ly: 0.12 });
  link('alcohol', 'ketone', E('alcohol', 'ketone'), { lx: -1.2, ly: -0.34 });
  link('alcohol', 'aldehyde', E('alcohol', 'aldehyde'), { lx: 0.1, ly: -0.15, al: 'left', lw: 2.3 });
  link('aldehyde', 'carboxylic acid', E('aldehyde', 'carboxylic acid'), { lx: -1.2, ly: -0.34 });
  link('alcohol', 'carboxylic acid', E('alcohol', 'carboxylic acid'), { diag: true, dx1: 1.0, dx2: -0.6, lx: 0.05, ly: -0.48, al: 'left', lw: 2.3 });
  D.notes(s, `Reaction map for AS organic chemistry. The same edge list drives the route search in the build script: e.g. alkene → ketone: ${RT('alkene', 'ketone')}; alkane → alcohol: ${RT('alkane', 'alcohol')}. Asserted route lengths: alkene→ketone 2, alkene→acid 2, alkane→alcohol 2, haloalkane→alkene 2; no AS route from an acid back to an alcohol.`);
  reg(s, 'Reaction map');
}

// ======================= 14 TWO-STEP ROUTES =======================
reg(D.contentSlide({
  title: 'Planning Two-Step Synthetic Routes',
  subtitle: 'Specification 4.2.3 (c)',
  tag: '4.2.3 (c)', caption: 'work backwards from the target: what could it be made from?',
  draw: (s, p) => {
    const ex = (y, start, mid, end, s1, s2) => {
      [[start, 0.75], [mid, 2.75], [end, 4.75]].forEach(([t, x]) => { box(s, x, y, 1.5, 0.55, C.white, C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 }); label(s, x, y, 1.5, `**${t}**`, { size: 10.5, h: 0.55 }); });
      arrow(s, 2.25, y + 0.27, 2.75, y + 0.27, C.ink, 1.5); arrow(s, 4.25, y + 0.27, 4.75, y + 0.27, C.ink, 1.5);
      label(s, 1.85, y + 0.6, 1.3, s1, { size: 9, h: 0.45, color: C.grey }); label(s, 3.85, y + 0.6, 1.3, s2, { size: 9, h: 0.45, color: C.grey });
    };
    label(s, 0.75, 1.45, 5.5, '**Example 1:** ethene → ethanoic acid', { size: 11, h: 0.28, align: 'left', color: C.blue });
    ex(1.8, 'ethene', 'ethanol', 'ethanoic acid', 'H₂O(g), H₃PO₄', 'Cr₂O₇²⁻/H⁺, reflux');
    label(s, 0.75, 3.0, 5.5, '**Example 2:** propene → propanone', { size: 11, h: 0.28, align: 'left', color: C.blue });
    ex(3.35, 'propene', 'propan-2-ol', 'propanone', 'H₂O(g), H₃PO₄ (major)', 'Cr₂O₇²⁻/H⁺, reflux');
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Give the **intermediate**, and the **reagents and conditions** for **each** step.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Identify the **functional groups** in the starting material and the **target**.',
    'Look for an **intermediate** that links them on the reaction map.',
    'Give **reagents and conditions** for each step (e.g. "reflux", "H₃PO₄ catalyst").',
    'Consider **side products** (Markownikoff, further substitution) and the **number of carbons** (unchanged at AS).',
  ],
  worked: { head: 'Worked example', q: 'Plan a route from 1-bromopropane to propanal.',
    steps: [['Target', 'aldehyde ← primary alcohol'], ['Step 1', 'NaOH(aq), reflux → propan-1-ol'], ['Step 2', 'Cr₂O₇²⁻/H⁺, distil → propanal']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the carbon chain length stay the same in all AS routes?',
  notes: `QUICK CHECK ANSWER: none of the AS reactions make or break C–C bonds (chain-lengthening with CN⁻ is Year 2).\nSpec 4.2.3 (c): two-stage synthetic routes. Routes match the build-script search: ethene → acid: ${RT('alkene', 'carboxylic acid')}; propene → propanone: ${RT('alkene', 'ketone')}.`,
}), '4.2.3 (c) Two-step routes');

// ======================= 15 PRACTICE: ROUTES =======================
{
  const s = D.contentHeader('Practice: Two-Step Routes', 'Specification 4.2.3 (c) • intermediate + reagents + conditions for each step', { tag: '4.2.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan a two-step route from but-1-ene to butanone.',
    [['Target', 'ketone ← secondary alcohol'], ['Step 1', 'steam, H₃PO₄ → butan-2-ol (major, Markownikoff)'], ['Step 2', 'K₂Cr₂O₇/H₂SO₄, reflux → butanone'], ['Check', 'chain length unchanged (4 C)']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Ethane → ethanol (two steps). Why is the yield poor?',
    '**2** 2-bromopropane → propene, via an alcohol.',
    '**3** Ethanol → 1,2-dibromoethane.',
    '**4** Propan-1-ol → propanoic acid and propanal: how do the conditions differ?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  assert.strictEqual(route('alkene', 'ketone').map(e => e[1]).join(','), 'alcohol,ketone');
  assert.strictEqual(route('haloalkane', 'alkene').map(e => e[1]).join(','), 'alcohol,alkene');
  assert.strictEqual(route('alcohol', 'dihaloalkane').map(e => e[1]).join(','), 'alkene,dihaloalkane');
  D.quickCheck(s, 'In the My turn, why is butan-2-ol the **major** product of step 1?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Cl₂/UV → chloroethane; NaOH(aq), reflux → ethanol. Radical substitution gives a mixture (further substitution), so a low yield. 2) NaOH(aq), reflux → propan-2-ol; conc. H₃PO₄, heat → propene. 3) Conc. H₃PO₄, heat → ethene; Br₂ → 1,2-dibromoethane. 4) Both use acidified dichromate: distil for propanal, reflux (excess oxidant) for the acid.\nQUICK CHECK: it forms via the more stable secondary carbocation.\nRoutes checked against the reaction-map search in the build script.`);
  reg(s, 'Practice: routes');
}

// ======================= 16 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.2.3 (b)–(c) • functional groups and routes', [
  { q: 'Identify the functional groups in CH₂=CHCH₂OH.', marks: 2, ms: 'Alkene (1); primary alcohol (1).' },
  { q: 'Plan a two-step route from ethene to ethanoic acid, with reagents and conditions.', marks: 3, ms: 'Steam with H₃PO₄ catalyst → ethanol (1); acidified dichromate (1); reflux → ethanoic acid (1).' },
  { q: 'Name the intermediate in a two-step route from 1-chloropropane to propanal.', marks: 1, ms: 'Propan-1-ol (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 17 PERCENTAGE YIELD =======================
reg(D.contentSlide({
  title: 'Percentage Yield in Synthesis',
  subtitle: 'Specification 4.2.3 with 2.1.3',
  tag: '4.2.3', pag: 5, caption: 'actual yield is always less than the theoretical yield',
  draw: (s, p) => {
    box(s, 0.85, 1.55, 5.3, 0.6, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 1.55, 5.3, '**% yield = actual mass ÷ theoretical mass × 100**', { size: 13, h: 0.6 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Butan-1-ol used', '10.0 g (Mᵣ 74.0)'], ['n(butan-1-ol)', `${p3(yb.n)} mol`], ['Theoretical 1-bromobutane', `${p3(yb.n)} × 136.9 = ${p3(yb.th)} g`], ['Actual mass', `${yb.act} g`], ['% yield', `${yb.act} ÷ ${p3(yb.th)} × 100 = ${p3(yb.pc)}%`]];
    s.addTable([[HDR('Step'), HDR('Value')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0 || i === 4, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.4, w: 5.5, colW: [2.2, 3.3], rowH: 0.42, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Calculate **moles** of the **limiting** reactant, then the **theoretical** mass of product (use the mole ratio).',
    'Yield is reduced by **incomplete reaction**, **side reactions** and **losses** during transfer, separation, drying and distillation.',
    'In a **two-step** synthesis, overall yield = yield₁ × yield₂.',
    'Reflux, careful separation and minimal transfers improve yield.',
  ],
  worked: { head: 'Worked example', q: 'Two steps have yields of 80% and 70%. What is the overall yield?',
    steps: [['Multiply', '0.80 × 0.70 = 0.56'], ['Convert', '× 100'], ['Answer', '56% overall']], size: 11 },
  workedH: 1.75,
  qc: 'Give two reasons why the yield of 1-bromobutane is less than 100%.',
  notes: `QUICK CHECK ANSWER: any two: incomplete reaction / equilibrium; side reactions (e.g. elimination to butene); losses in separation, washing, drying or distillation.\nYield calculation asserted in the build script: theoretical ${p3(yb.th)} g, ${p3(yb.pc)}% (Mᵣ from the OCR data sheet: C₄H₉OH 74.0, C₄H₉Br 136.9).`,
}), 'Percentage yield');

// ======================= 18 PRACTICE: YIELDS =======================
{
  const s = D.contentHeader('Practice: Yield Calculations', 'Specification 4.2.3 with 2.1.3 • moles → theoretical mass → % yield', { tag: '4.2.3', pag: 5 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '20.0 g of cyclohexanol (Mᵣ 100.0) gives 11.5 g of cyclohexene (Mᵣ 82.0). Calculate the % yield.',
    [['Equation', '1 : 1 (C₆H₁₁OH → C₆H₁₀ + H₂O)'], ['n', '20.0 ÷ 100.0 = 0.200 mol'], ['Theoretical', `0.200 × 82.0 = ${p3(yc.th)} g`], ['% yield', `11.5 ÷ ${p3(yc.th)} × 100`], ['Answer', `${p3(yc.pc)}%`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** 5.00 g of ethanol is oxidised to ethanoic acid (Mᵣ 60.0) with a 60.0% yield. What mass of acid forms?',
    '**2** A two-step synthesis has yields of 75% and 90%. Calculate the overall yield.',
    '**3** Suggest one reason why the cyclohexene yield is low.',
    '**4** Why is 10.0 g of butan-1-ol the limiting reagent if NaBr and H₂SO₄ are in excess?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is it **moles**, not masses, that follow the mole ratio?');
  D.notes(s, `YOUR TURN ANSWERS: 1) n = 5.00 ÷ 46.0 = 0.109 mol; theoretical 6.52 g; × 0.600 = ${p3(ye.act)} g. 2) 0.75 × 0.90 = 67.5%. 3) Incomplete reaction; product lost in separation/distillation; side products. 4) The other reagents are in excess, so butan-1-ol runs out first.\nQUICK CHECK: equations show particle ratios; equal masses of different substances contain different numbers of moles.\nValues asserted in the build script.`);
  calc('YT2', 0.75 * 0.90 * 100, 67.5);
  reg(s, 'Practice: yields');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.2.3 • purification and yield', [
  { q: 'Explain how you would decide which layer contains the product in a separating funnel.', marks: 2, ms: 'Compare densities: the denser liquid is the lower layer (1); or add water and see which layer increases (1).' },
  { q: 'State why the crude product is washed with sodium hydrogencarbonate solution.', marks: 1, ms: 'To remove / neutralise acid (1).' },
  { q: `10.0 g of butan-1-ol gives 12.4 g of 1-bromobutane. Calculate the percentage yield.`, marks: 3, ms: `n = 0.135 mol (1); theoretical ${p3(yb.th)} g (1); ${p3(yb.pc)}% (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Quickfit apparatus', 'Ground-glass jointed glassware.'],
  ['Reflux', 'Heat with condensed vapours returning.'],
  ['Distillation', 'Separate by boiling point.'],
  ['Anti-bumping granules', 'Give smooth boiling.'],
  ['Liebig condenser', 'Water in at the bottom.'],
  ['Distillate', 'Liquid collected after condensing.'],
  ['Separating funnel', 'Separates immiscible liquids.'],
  ['Immiscible', 'Does not mix; forms two layers.'],
  ['Washing', 'NaHCO₃(aq) removes acid.'],
  ['Drying agent', 'Anhydrous MgSO₄ or CaCl₂.'],
  ['Redistillation', 'Final purification at product b.p.'],
  ['Functional group', 'Decides the reactions of a molecule.'],
  ['Synthetic route', 'Series of reactions to a target.'],
  ['Intermediate', 'Product of step 1, reactant in step 2.'],
  ['Percentage yield', 'Actual ÷ theoretical × 100.'],
  ['Overall yield', 'Product of the step yields.'],
], { notes: 'Cover-and-recall. Routes need intermediate + reagents + conditions for every step.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('A student prepares 1-bromobutane (b.p. 102 °C, density 1.27 g cm⁻³) by heating butan-1-ol with NaBr and concentrated H₂SO₄.', [
  { l: 'a', q: 'Explain why the mixture is heated under reflux.', marks: 2, ms: 'Heated for a long time without loss (1); volatile reactants/products condense and return (1).' },
  { l: 'b', q: 'The crude product is shaken with water in a separating funnel. State and explain which layer is 1-bromobutane.', marks: 2, ms: 'Lower layer (1); denser than water, 1.27 > 1.00 g cm⁻³ (1).' },
  { l: 'c', q: 'Why is the organic layer then shaken with NaHCO₃(aq)?', marks: 1, ms: 'To remove / neutralise acid (1).' },
  { l: 'd', q: 'Name a drying agent and state how you know the liquid is dry.', marks: 2, ms: 'Anhydrous MgSO₄ / CaCl₂ (1); free-flowing / liquid clear (1).' },
  { l: 'e', q: 'Describe the final purification step.', marks: 2, ms: 'Redistil (1); collect the fraction at about 102 °C (1).' },
  { l: 'f', q: '10.0 g of butan-1-ol gives 12.4 g of 1-bromobutane. Calculate the percentage yield.', marks: 3, ms: `n = 10.0 ÷ 74.0 = 0.135 mol (1); theoretical = ${p3(yb.th)} g (1); ${p3(yb.pc)}% (1).` },
  { l: 'g', q: 'Give one reason why the yield is less than 100%.', marks: 1, ms: 'Losses in transfer / separation; side reactions; incomplete reaction (1).' },
], 13, { subtitle: 'Specification 4.2.3 • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain the difference between heating under reflux and distillation, and when each is used.', marks: 2, ms: 'Reflux: vapours return; used to complete a reaction (1); distillation: vapour collected; separates/purifies by b.p. (1).' },
  { n: '2', q: 'Describe how to dry a wet organic liquid.', marks: 2, ms: 'Add anhydrous MgSO₄/CaCl₂, swirl until free-flowing (1); filter or decant (1).' },
  { n: '3', q: 'Identify the functional groups in prop-2-en-1-ol, CH₂=CHCH₂OH, and give one reaction of each with the product.', marks: 4, ms: 'Alkene (1); e.g. Br₂ → 2,3-dibromopropan-1-ol (1); primary alcohol (1); e.g. acidified dichromate, reflux → propenoic acid (1).' },
  { n: '4', q: 'Plan a two-step route from but-1-ene to butanone, with reagents and conditions.', marks: 3, ms: 'Steam, H₃PO₄ → butan-2-ol (1); acidified dichromate (1); reflux → butanone (1).' },
  { n: '5', q: '**Extended response.** Describe how to prepare and purify a sample of cyclohexene (b.p. 83 °C, density 0.81 g cm⁻³) from cyclohexanol.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Heat cyclohexanol with concentrated H₃PO₄ (acid catalyst); distil off the crude cyclohexene as it forms.',
    `Equation: ${strip('cyhex')} (dehydration / elimination).`,
    'Separating funnel: cyclohexene is the upper layer (less dense than water); discard the aqueous layer.',
    'Wash with NaHCO₃(aq) to remove acid, then water.',
    'Dry with anhydrous MgSO₄ / CaCl₂ until free-flowing; filter.',
    'Redistil, collecting the fraction at about 83 °C.',
  ], 'Level 3 answers give the reaction with conditions AND a full, correctly ordered purification with reasons.');
}
D.homework('Answer every question. Give reasons for each practical step.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.2.3_OrganicSynthesis.pptx')).then(() => { console.log(SLIDES.join('\n')); });
