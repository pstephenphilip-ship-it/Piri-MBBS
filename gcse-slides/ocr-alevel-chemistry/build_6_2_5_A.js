// build_6_2_5_A.js — OCR A Level Chemistry A (H432) 6.2.5 Organic synthesis, part A: practical techniques.
// Quickfit apparatus recap (reflux, distillation, purifying liquids, from 4.2.3); preparing and purifying organic solids:
// filtration under reduced pressure, recrystallisation, melting point measurement; a full aspirin preparation with yield.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_5_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, parseF, draw } = require('./alevel_common');

const DECK = {
  code: '6.2.5',
  title: 'Organic synthesis A: practical techniques',
  subtitle: 'Quickfit apparatus, recrystallisation and melting points',
  specRange: '6.2.5 (a)',
  paper: 'Papers 2 and 3',
  keywords: ['Reflux', 'Reduced-pressure filtration', 'Recrystallisation', 'Melting point', 'Purity', 'Yield'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, fnLine, px, py } = D;
const { whereFits, ball } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= CALCULATIONS (checked) =======================
const AR = { C: 12.0, H: 1.0, O: 16.0, Na: 23.0, Cl: 35.5 };
const mr = f => Math.round(Object.entries(parseF(f).atoms).reduce((t, [k, v]) => t + AR[k] * v, 0) * 10) / 10;
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
// aspirin: 2-hydroxybenzoic acid + ethanoic anhydride
eq('aspirin', [[1, 'HOC6H4COOH', 's'], [1, '(CH3CO)2O', 'l']], [[1, 'CH3COOC6H4COOH', 's'], [1, 'CH3COOH', 'l']]);
calc('Mr salicylic', mr('HOC6H4COOH'), 138.0);
calc('Mr aspirin', mr('CH3COOC6H4COOH'), 180.0);
const asp = { m: 2.00, act: 1.85 }; asp.n = asp.m / 138.0; asp.th = asp.n * 180.0; asp.pc = asp.act / asp.th * 100;
calc('aspirin theoretical', r2(asp.th), 2.61); calc('aspirin yield', r1(asp.pc), 70.9);
// benzoic acid from methyl benzoate (full question)
eq('hydrolysis', [[1, 'C6H5COOCH3', 'l'], [1, 'NaOH', 'aq']], [[1, 'C6H5COONa', 'aq'], [1, 'CH3OH', 'aq']]);
eq('acidify', [[1, 'C6H5COONa', 'aq'], [1, 'HCl', 'aq']], [[1, 'C6H5COOH', 's'], [1, 'NaCl', 'aq']]);
calc('Mr methyl benzoate', mr('C6H5COOCH3'), 136.0);
calc('Mr benzoic acid', mr('C6H5COOH'), 122.0);
const bz = { m: 6.80, act: 4.27 }; bz.n = r3(bz.m / 136.0); bz.th = r2(bz.n * 122.0); bz.pc = r1(bz.act / bz.th * 100);
calc('benzoic n', bz.n, 0.05); calc('benzoic theoretical', bz.th, 6.1); calc('benzoic yield', bz.pc, 70.0);
// recrystallisation model for an illustrative compound X: solubility S(T) = 0.25 e^(0.035T) g per 100 cm³
const S = T => 0.25 * Math.exp(0.035 * T);
const RX = { m: 5.00, hot: 95, cold: 20 };
RX.Shot = S(RX.hot); RX.Scold = S(RX.cold); RX.V = RX.m / RX.Shot * 100; RX.left = RX.Scold * RX.V / 100; RX.xtal = RX.m - RX.left; RX.rec = RX.xtal / RX.m * 100;
calc('S hot', r2(RX.Shot), 6.95); calc('S cold', r2(RX.Scold), 0.5); calc('min volume', r1(RX.V), 71.9);
calc('left in solution', r2(RX.left), 0.36); calc('crystals', r2(RX.xtal), 4.64); calc('recovery', r1(RX.rec), 92.8);
assert(S(20) < S(95)); // solvent choice: much more soluble hot than cold
calc('HW recovery', r1(2.56 / 3.20 * 100), 80.0);
// melting points (data-book values, °C)
const MP = { 'benzoic acid': 122, 'aspirin': 136, '2-hydroxybenzoic acid': 159, 'phenylethanone 2,4-DNP derivative': 250 };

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
const cap = (s, x, y, w, t, col = C.grey, o = {}) => label(s, x, y, w, t, { size: o.size || 9.5, h: o.h || 0.26, color: col, align: o.align || 'left' });
function flask(s, x, y, r, liquid = 'DCEBF7') {
  s.addShape(SH.OVAL, { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF' }, line: { color: C.ink, width: 1.5 } });
  s.addShape(SH.CHORD || SH.OVAL, { x: x - r + 0.04, y, w: 2 * r - 0.08, h: r - 0.04, fill: { color: liquid }, line: { color: liquid, width: 0.5 } });
  box(s, x - 0.09, y - r - 0.35, 0.18, 0.37, 'FFFFFF', C.ink, { lw: 1.25 });
}
function heater(s, x, y) { box(s, x - 0.45, y, 0.9, 0.28, '9E9E9E', C.ink, { lw: 1 }); label(s, x - 0.45, y, 0.9, 'heat', { size: 9, h: 0.28, color: C.white, bold: true }); }
function condenser(s, x1, y1, x2, y2) {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  [0.12, -0.12].forEach(o => line(s, x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o, C.blue, 1.5));
  line(s, x1 - (x2 - x1) * 0.2 / L, y1 - (y2 - y1) * 0.2 / L, x2 + (x2 - x1) * 0.2 / L, y2 + (y2 - y1) * 0.2 / L, C.ink, 1.5);
}
// Büchner funnel on a Büchner (side-arm) flask
function buchner(s, cx, top) {
  // funnel bowl
  box(s, cx - 0.75, top, 1.5, 0.6, 'FFFFFF', C.ink, { lw: 1.5 });
  box(s, cx - 0.7, top + 0.32, 1.4, 0.24, 'F6E9C8', null);
  line(s, cx - 0.72, top + 0.56, cx + 0.72, top + 0.56, C.ink, 1.5, { dash: 'dash' });
  line(s, cx - 0.72, top + 0.6, cx - 0.12, top + 1.0, C.ink, 1.5); line(s, cx + 0.72, top + 0.6, cx + 0.12, top + 1.0, C.ink, 1.5);
  box(s, cx - 0.08, top + 1.0, 0.16, 0.55, 'FFFFFF', C.ink, { lw: 1.25 });
  box(s, cx - 0.22, top + 1.15, 0.44, 0.25, '8D6E63', null); // rubber bung / seal
  // conical flask
  const ny = top + 1.4, by = top + 2.75;
  line(s, cx - 0.2, ny, cx - 0.2, ny + 0.3, C.ink, 1.5); line(s, cx + 0.2, ny, cx + 0.2, ny + 0.3, C.ink, 1.5);
  line(s, cx - 0.2, ny + 0.3, cx - 0.85, by, C.ink, 1.5); line(s, cx + 0.2, ny + 0.3, cx + 0.85, by, C.ink, 1.5);
  line(s, cx - 0.85, by, cx + 0.85, by, C.ink, 1.5);
  box(s, cx - 0.72, by - 0.3, 1.44, 0.28, 'DCEBF7', null);
  // side arm to vacuum
  line(s, cx + 0.2, ny + 0.12, cx + 0.75, ny + 0.12, C.ink, 1.5); line(s, cx + 0.75, ny + 0.12, cx + 1.4, ny + 0.12, '757575', 3);
  arrow(s, cx + 1.4, ny + 0.12, cx + 1.85, ny + 0.12, C.red, 1.5);
  cap(s, cx + 1.3, ny - 0.18, 1.6, 'to vacuum pump', C.red);
  cap(s, cx + 0.8, top + 0.05, 1.5, 'Büchner funnel', C.ink);
  cap(s, cx + 0.8, top + 0.32, 1.5, 'crystals on filter paper', C.grey);
  cap(s, cx - 2.3, by - 0.35, 1.4, 'filtrate', C.blue, { align: 'right' });
  cap(s, cx - 2.3, ny + 0.4, 1.4, 'Büchner flask', C.ink, { align: 'right' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Organic synthesis A: practical techniques',
  titleSize: 28,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis • links to PAG 5 and 6` },
    { icon: '⚗', text: 'Reflux and distillation recap, filtration under reduced pressure, recrystallisation, melting points' },
    { icon: '✓', text: 'Yields, recrystallisation recovery and equations are calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.5 Organic synthesis — practical skills: (a) techniques and procedures for preparing and purifying organic solids: (i) use of Quickfit apparatus including heating under reflux and distillation, (ii) filtration under reduced pressure, (iii) recrystallisation, (iv) measurement of melting points. (Part B covers functional groups in multifunctional molecules and multi-stage synthetic routes.) Letters from memory: see SPEC_6_2_5.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.5 (a)', text: 'Use **Quickfit** apparatus for **reflux** and **distillation**.' },
  { code: '6.2.5 (a)', text: 'Purify an organic **liquid** (recap of 4.2.3).' },
  { code: '6.2.5 (a)', text: 'Carry out **filtration under reduced pressure**.' },
  { code: '6.2.5 (a)', text: 'Describe **recrystallisation** step by step.' },
  { code: '6.2.5 (a)', text: 'Choose a suitable **recrystallisation solvent**.' },
  { code: '6.2.5 (a)', text: 'Measure a **melting point** and judge **purity**.' },
  { code: '6.2.5 (a)', text: 'Plan the preparation of a **solid** (aspirin).' },
  { code: '2.1.3', text: 'Calculate **percentage yield** and **recovery**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.5 (a), letters from memory; links to PAG 5 (synthesis) and PAG 6 (tests).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.5', [
  'Extends **4.2.3** (liquids: reflux, distillation, separating funnel) to **solids**.',
  'Uses yields from **2.1.3** and reactions from Modules 4 and 6.',
  'Part B (next deck): **functional groups** and **multi-stage routes**.',
  'Exam errors: using **too much** hot solvent; washing crystals with **warm** solvent; reading one mp value instead of a **range**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.3 • techniques', q: 'Why are anti-bumping granules added before heating?' },
  { from: '4.2.3 • techniques', q: 'Name a drying agent for an organic liquid.' },
  { from: '4.2.3 • techniques', q: 'Where should the thermometer bulb be in distillation?' },
  { from: '2.1.3 • moles', q: 'Define **percentage yield**.' },
  { from: '6.1.3 • esters', q: 'Name the products of methyl benzoate + NaOH(aq).' },
  { from: '6.1.3 • acids', q: 'What forms when an acid anhydride reacts with a phenol?' },
], { subtitle: 'Recall from 2.1.3, 4.2.3 and 6.1.3 • 6 minutes • no notes', notes: 'ANSWERS\n1. To give smooth boiling (prevent large bubbles / bumping).\n2. Anhydrous MgSO₄ (or CaCl₂, Na₂SO₄).\n3. Level with the side arm (junction to the condenser).\n4. Actual yield ÷ theoretical yield × 100.\n5. Sodium benzoate and methanol.\n6. An ester (+ carboxylic acid).' }), 'Retrieval starter');

// ======================= 5 QUICKFIT RECAP =======================
reg(D.contentSlide({
  title: 'Quickfit Apparatus: Recap',
  subtitle: 'Specification 6.2.5 (a) (from 4.2.3)',
  tag: '6.2.5 (a)', caption: 'reflux (left): vertical condenser, open top; distillation (right): sloping condenser',
  draw: (s, p) => {
    flask(s, 1.7, 4.15, 0.42); heater(s, 1.7, 4.65);
    condenser(s, 1.7, 3.35, 1.7, 2.0);
    arrow(s, 2.2, 3.2, 1.9, 3.2, C.blue, 1.5); cap(s, 2.22, 3.08, 1.0, 'water in', C.blue);
    arrow(s, 1.5, 2.15, 1.2, 2.15, C.blue, 1.5); cap(s, 0.6, 1.9, 0.9, 'water out', C.blue);
    cap(s, 1.25, 1.55, 1.4, 'open top', C.red);
    [[1.6, 4.35], [1.82, 4.38]].forEach(([x, y]) => ball(s, x, y, 0.045, 'BDBDBD', '757575', 0.75));
    cap(s, 1.05, 5.0, 1.4, '**reflux**', C.ink, { align: 'center', size: 10.5 });
    flask(s, 3.6, 4.15, 0.42); heater(s, 3.6, 4.65);
    line(s, 3.6, 3.38, 3.6, 2.8, C.ink, 1.5); line(s, 3.6, 2.95, 3.95, 2.95, C.ink, 1.5);
    box(s, 3.55, 2.2, 0.1, 0.8, 'FFFFFF', C.ink, { lw: 1 }); ball(s, 3.6, 2.95, 0.05, C.red, C.red);
    cap(s, 3.0, 1.95, 1.3, 'thermometer', C.ink);
    condenser(s, 4.0, 2.95, 5.5, 3.65);
    flask(s, 5.75, 4.3, 0.26, 'F6E9C8');
    cap(s, 2.95, 5.0, 1.4, '**distillation**', C.ink, { align: 'center', size: 10.5 });
    cap(s, 5.25, 4.65, 1.0, 'distillate', C.ink);
  },
  head: 'Key ideas',
  lines: [
    '**Reflux:** heat for a long time without losing volatile substances.',
    '**Distillation:** separate a liquid by boiling point; bulb **level with the side arm**.',
    '**Purifying a liquid:** separating funnel (wash), **dry** (anhydrous MgSO₄), **redistil**.',
    'Water enters the condenser at the **bottom**; never heat a sealed apparatus.',
  ],
  worked: { head: 'Exam technique', q: 'Why is an aldehyde made by distilling it out as it forms?',
    steps: [['Problem', 'reflux would oxidise it further'], ['Distil', 'aldehyde (low bp) leaves at once'], ['Answer', 'prevents oxidation to the acid']], size: 11 },
  workedH: 1.75,
  qc: 'Why must a reflux apparatus never be sealed at the top?',
  notes: 'QUICK CHECK ANSWER: pressure would build up as the mixture is heated, and the apparatus could burst.\nSpec 6.2.5 (a)(i), recap of 4.2.3. Apparatus sketches are schematic.',
}), '6.2.5 (a) Quickfit recap');

// ======================= 6 FILTRATION UNDER REDUCED PRESSURE =======================
reg(D.contentSlide({
  title: 'Filtration Under Reduced Pressure',
  subtitle: 'Specification 6.2.5 (a)',
  tag: '6.2.5 (a)', caption: 'the vacuum lowers the pressure in the flask, pulling liquid quickly through the paper',
  draw: (s, p) => {
    buchner(s, 3.0, 1.75);
    cream(s, 0.85, 4.75, 5.3, 0.9, ['Faster and **drier** than gravity filtration.', 'Wash crystals with a little **ice-cold** solvent.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Also called **Büchner** or **suction** filtration.',
    'A **Büchner funnel** with a flat, perforated base sits on a **side-arm flask** connected to a vacuum.',
    'The **filter paper** must lie flat and cover all the holes; **wet it** with solvent first.',
    'The solid stays on the paper; the **filtrate** collects in the flask.',
  ],
  worked: { head: 'Exam technique', q: 'Why wash the crystals with ice-cold solvent?',
    steps: [['Purpose', 'remove soluble impurities on the surface'], ['Cold', 'the product barely dissolves'], ['Answer', 'washes without losing product']], size: 11 },
  workedH: 1.75,
  qc: 'Give two advantages of filtration under reduced pressure over gravity filtration.',
  notes: 'QUICK CHECK ANSWER: faster; the solid is left much drier (and more of the filtrate is removed).\nSpec 6.2.5 (a)(ii); PAG 6. Diagram schematic.',
}), '6.2.5 (a) Reduced-pressure filtration');

// ======================= 7 RECRYSTALLISATION STEPS =======================
const STEPS = [
  ['1', 'Dissolve the impure solid in the **minimum** volume of **hot** solvent.'],
  ['2', 'If insoluble impurities are present, **filter while hot**.'],
  ['3', '**Cool** slowly (then in ice) so the product crystallises.'],
  ['4', 'Soluble impurities stay **in solution** (they are in small amounts).'],
  ['5', '**Filter under reduced pressure**; wash with a little **ice-cold** solvent.'],
  ['6', '**Dry** the crystals (between filter papers or in a desiccator).'],
];
reg(D.contentSlide({
  title: 'Recrystallisation',
  subtitle: 'Specification 6.2.5 (a)',
  tag: '6.2.5 (a)', caption: 'the order of steps for purifying an organic solid',
  draw: (s, p) => {
    STEPS.forEach(([n, t], i) => {
      const y = 1.6 + i * 0.66;
      s.addShape(SH.OVAL, { x: 0.95, y: y + 0.07, w: 0.42, h: 0.42, fill: { color: C.purple || '5E35B1' }, line: { color: C.purple || '5E35B1' } });
      label(s, 0.95, y + 0.07, 0.42, `**${n}**`, { size: 12, h: 0.42, color: C.white });
      label(s, 1.5, y, 4.6, t, { size: 10.5, h: 0.56, align: 'left' });
      if (i < STEPS.length - 1) line(s, 1.16, y + 0.5, 1.16, y + 0.72, C.grey, 1);
    });
  },
  head: 'Key ideas',
  lines: [
    'Purifies a solid using the difference in **solubility** with temperature.',
    '**Minimum** hot solvent: the solution is **saturated**, so most product crystallises on cooling.',
    'Soluble impurities are present in **small amounts**, so they stay dissolved.',
    'Some product is always **lost** in the cold solvent.',
  ],
  worked: { head: 'Exam technique', q: 'Why use the minimum volume of hot solvent?',
    steps: [['More solvent', 'more product stays dissolved when cold'], ['Minimum', 'saturated hot solution'], ['Answer', 'maximises the yield of crystals']], size: 11 },
  workedH: 1.75,
  qc: 'Why are the crystals cooled slowly?',
  notes: 'QUICK CHECK ANSWER: slow cooling gives larger, purer crystals (impurities are less likely to be trapped).\nSpec 6.2.5 (a)(iii).',
}), '6.2.5 (a) Recrystallisation');

// ======================= 8 SOLUBILITY AND RECOVERY =======================
reg(D.contentSlide({
  title: 'Choosing a Solvent: Solubility',
  subtitle: 'Specification 6.2.5 (a)',
  tag: '6.2.5 (a)', caption: 'solubility of compound X in a suitable solvent (model curve)',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 3.2, xmin: 0, xmax: 100, xstep: 20, ymin: 0, ymax: 8, ystep: 2, xlabel: 'temperature / °C', ylabel: 'solubility / g per 100 cm³', grid: true };
    axes(s, g);
    fnLine(s, g, S, 0, 98, 49, C.blue, 2);
    [[RX.hot, RX.Shot], [RX.cold, RX.Scold]].forEach(([t, v]) => {
      line(s, px(g, t), py(g, 0), px(g, t), py(g, v), C.red, 1, { dash: 'dash' });
      line(s, px(g, 0), py(g, v), px(g, t), py(g, v), C.red, 1, { dash: 'dash' });
    });
    label(s, px(g, RX.hot) - 1.3, py(g, RX.Shot) - 0.32, 1.25, `**${RX.Shot.toFixed(2)} g at ${RX.hot} °C**`, { size: 9.5, h: 0.24, color: C.red, align: 'right' });
    label(s, px(g, 0) + 0.05, py(g, RX.Scold) - 0.55, 1.4, `**${RX.Scold.toFixed(2)} g at ${RX.cold} °C**`, { size: 9.5, h: 0.24, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'A good solvent dissolves the product **well when hot** and **poorly when cold**.',
    'Impurities should be **very soluble** (stay in solution) or **insoluble** (hot filtration).',
    'The solvent must **not react** with the product.',
    '**Maximum recovery** = (S_hot − S_cold) ÷ S_hot, using the minimum hot solvent.',
  ],
  worked: { head: 'Worked example', q: `Recrystallise ${RX.m.toFixed(2)} g of X: ${RX.hot} °C → ${RX.cold} °C.`,
    steps: [['Volume', `${RX.m.toFixed(2)} ÷ ${RX.Shot.toFixed(2)} × 100 = ${RX.V.toFixed(1)} cm³`], ['Left', `${RX.Scold.toFixed(3)} × ${(RX.V / 100).toFixed(3)} = ${RX.left.toFixed(2)} g`], ['Crystals', `${RX.xtal.toFixed(2)} g (${RX.rec.toFixed(1)}%)`]], size: 10.5 },
  workedH: 1.75,
  qc: 'What happens to the recovery if twice the minimum volume is used?',
  notes: `QUICK CHECK ANSWER: twice as much product stays dissolved (${(2 * RX.left).toFixed(2)} g), so the recovery falls to ${((RX.m - 2 * RX.left) / RX.m * 100).toFixed(1)}%.\nSpec 6.2.5 (a)(iii). Solubility model S = 0.25e^(0.035T) g per 100 cm³ (illustrative compound X); all values calculated in the build.`,
}), '6.2.5 (a) Solubility');
calc('recovery double volume', r1((RX.m - 2 * RX.left) / RX.m * 100), 85.5);

// ======================= 9 PRACTICE: RECRYSTALLISATION =======================
{
  const s = D.contentHeader('Practice: Recrystallisation', 'Specification 6.2.5 (a) • minimum hot solvent, cool, filter, wash cold, dry', { tag: '6.2.5 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Crude benzoic acid is contaminated with a little sand and a small amount of a soluble coloured impurity. Describe how to purify it by recrystallisation from water.',
    [['Dissolve', 'minimum hot water'], ['Hot filter', 'removes the sand (insoluble)'], ['Cool', 'benzoic acid crystallises; coloured impurity stays dissolved'], ['Collect', 'reduced-pressure filtration, wash with ice-cold water, dry']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Why must insoluble impurities be filtered off while the solution is **hot**?',
    '**2** Give two properties of a good recrystallisation solvent.',
    '**3** 3.20 g of crude solid gives 2.56 g after recrystallisation. Calculate the percentage recovery.',
    '**4** Explain why recovery can never be 100%.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which impurities are removed by hot filtration?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) If it cools, the product crystallises and is filtered off with the impurity. 2) Product very soluble hot, poorly soluble cold; does not react; impurities soluble (or insoluble). 3) 2.56 ÷ 3.20 × 100 = 80.0%. 4) Some product stays dissolved in the cold solvent (and some is lost in transfers).\nQUICK CHECK: insoluble impurities.');
  reg(s, 'Practice: recrystallisation');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.5 (a) • filtration and recrystallisation', [
  { q: 'Name the apparatus used for filtration under reduced pressure.', marks: 1, ms: 'Büchner funnel and Büchner (side-arm) flask, with vacuum (1).' },
  { q: 'Explain why the minimum volume of hot solvent is used in recrystallisation.', marks: 2, ms: 'Saturated solution (1); maximum product crystallises on cooling / less stays dissolved (1).' },
  { q: 'Why are the crystals washed with ice-cold solvent?', marks: 1, ms: 'Removes soluble impurities without dissolving much product (1).' },
  { q: 'Explain how soluble impurities are removed by recrystallisation.', marks: 2, ms: 'Present in small amounts (1); stay dissolved in the cold solvent / removed in the filtrate (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 MELTING POINTS =======================
reg(D.contentSlide({
  title: 'Melting Points and Purity',
  subtitle: 'Specification 6.2.5 (a)',
  tag: '6.2.5 (a)', caption: 'benzoic acid: pure (narrow, at the data value) vs impure (lower, broader)',
  draw: (s, p) => {
    const g = { x: 1.1, y: 2.35, w: 4.8, h: 0.01, xmin: 110, xmax: 130, xstep: 5 };
    line(s, px(g, 110), 3.7, px(g, 130), 3.7, C.ink, 1.5);
    for (let t = 110; t <= 130; t += 5) { line(s, px(g, t), 3.7, px(g, t), 3.78, C.ink, 1); label(s, px(g, t) - 0.3, 3.8, 0.6, String(t), { size: 10, h: 0.22 }); }
    label(s, 1.1, 4.05, 4.8, 'temperature / °C', { size: 10, h: 0.24, bold: true });
    const bar = (a, b, y, col, t) => { box(s, px(g, a), y, px(g, b) - px(g, a), 0.3, col, null); label(s, px(g, a) - 2.0, y + 0.02, 1.95, `**${t}**`, { size: 10, h: 0.26, color: col, align: 'right' }); label(s, px(g, b) + 0.05, y + 0.02, 1.2, `${a}–${b} °C`, { size: 9.5, h: 0.26, color: col, align: 'left' }); };
    bar(121.5, 122.5, 2.6, '2E7D32', 'pure');
    bar(114, 119, 3.1, 'C62828', 'impure');
    line(s, px(g, MP['benzoic acid']), 2.4, px(g, MP['benzoic acid']), 3.7, C.grey, 1, { dash: 'dash' });
    label(s, px(g, 122) - 0.9, 2.15, 1.8, `data book: ${MP['benzoic acid']} °C`, { size: 9, h: 0.22, color: C.grey });
    cream(s, 0.85, 4.5, 5.3, 1.15, ['Sample in a sealed **capillary tube**; heat **slowly** near the mp.', 'Record the range: first liquid → all liquid.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Use a **melting point apparatus** (or Thiele tube) and a capillary tube.',
    '**Pure:** sharp mp (narrow range, ~1 °C) matching the **data-book** value.',
    '**Impure:** mp is **lower** and over a **broader range**.',
    'Compare with data to **identify** the product and judge **purity**.',
  ],
  worked: { head: 'Exam technique', q: 'A sample melts at 114–119 °C. Data value 122 °C. Conclusion?',
    steps: [['Lower', 'below 122 °C'], ['Range', '5 °C wide'], ['Answer', 'impure: recrystallise again']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the sample be heated slowly near the melting point?',
  notes: `QUICK CHECK ANSWER: so the sample and thermometer are at the same temperature, giving an accurate reading.\nSpec 6.2.5 (a)(iv). Data-book mp of benzoic acid ${MP['benzoic acid']} °C; impure range illustrative.`,
}), '6.2.5 (a) Melting points');

// ======================= 12 IDENTIFYING BY MELTING POINT =======================
reg(D.contentSlide({
  title: 'Identifying a Product by Melting Point',
  subtitle: 'Specification 6.2.5 (a) (links to 6.1.2)',
  tag: '6.2.5 (a)', caption: 'melting points (°C) from a data book for comparison',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [3.3, 2.0], ['compound', 'mp / °C'], Object.entries(MP).map(([k, v]) => [k, String(v)]), { size: 10.5, rowH: 0.45 });
    cream(s, 0.85, 3.95, 5.3, 1.7, ['Aspirin left with unreacted 2-hydroxybenzoic acid:', 'mp **below 136 °C** and over a range.', 'Carbonyl compounds: make a **2,4-DNP derivative**, purify, measure its mp (6.1.2).'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'A **sharp** mp at the data value indicates the **correct, pure** product.',
    'Two different compounds can have similar mps: use other evidence too (IR, NMR).',
    'Liquids: check the **boiling point** instead (distillation).',
    'Purity can also be checked by **TLC** (6.3.1): one spot.',
  ],
  worked: { head: 'Exam technique', q: 'A product melts sharply at 136 °C. What is it likely to be?',
    steps: [['Compare', 'table: aspirin 136 °C'], ['Sharp', 'pure'], ['Answer', 'pure aspirin']], size: 11 },
  workedH: 1.75,
  qc: 'Why is a 2,4-DNP derivative made rather than measuring the carbonyl compound’s mp?',
  notes: 'QUICK CHECK ANSWER: many carbonyl compounds are liquids; the 2,4-DNP derivative is a solid with a distinct, measurable melting point.\nSpec 6.2.5 (a)(iv). Melting points from data books; the derivative value is illustrative.',
}), '6.2.5 (a) Identifying by mp');

// ======================= 13 PRACTICE: MELTING POINTS =======================
{
  const s = D.contentHeader('Practice: Melting Points', 'Specification 6.2.5 (a) • sharp and at the data value = pure', { tag: '6.2.5 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Sample A melts at 121–122 °C; sample B at 112–118 °C. Both should be benzoic acid (data 122 °C). Explain each result.',
    [['Sample A', 'sharp, matches 122 °C'], ['A is', 'pure benzoic acid'], ['Sample B', 'lower and broad (6 °C)'], ['B is', 'impure: recrystallise and re-test']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Describe how to measure a melting point.',
    '**2** State two ways an impurity changes a melting point.',
    '**3** A product melts at 157–159 °C. What might it be?',
    '**4** Suggest why a wet sample gives a low melting point.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What does a sharp melting point indicate?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Dry, powdered sample in a sealed capillary; heat slowly in a melting point apparatus; record the temperature range from first melting to fully liquid. 2) Lowers it; broadens the range. 3) 2-Hydroxybenzoic acid (159 °C): unreacted starting material. 4) Water (solvent) acts as an impurity.\nQUICK CHECK: a pure substance.');
  reg(s, 'Practice: melting points');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.5 (a) • melting points', [
  { q: 'Describe how a melting point is measured.', marks: 2, ms: 'Sample in capillary tube in mp apparatus (1); heat slowly, record range (1).' },
  { q: 'State how impurities affect the melting point.', marks: 2, ms: 'Lower (1); broader range (1).' },
  { q: 'A sample melts at 135–136 °C. Data value for aspirin: 136 °C. What can you conclude?', marks: 1, ms: 'Pure aspirin (1).' },
  { q: 'Why must the sample be dry?', marks: 1, ms: 'Solvent acts as an impurity, lowering the mp (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 PREPARING ASPIRIN =======================
reg(D.contentSlide({
  title: 'Preparing an Organic Solid: Aspirin',
  subtitle: 'Specification 6.2.5 (a)',
  tag: '6.2.5 (a)', caption: '2-hydroxybenzoic acid is esterified with ethanoic anhydride (6.1.3), then purified',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['aspirin'], { size: 10.5, h: 0.55 });
    table(s, 0.85, 2.35, 5.3, [0.5, 4.8], ['', 'procedure'], [
      ['1', 'Warm 2-hydroxybenzoic acid + ethanoic anhydride (+ H₂SO₄ drops)'],
      ['2', 'Add cold water; cool in ice so crude aspirin crystallises'],
      ['3', 'Filter under reduced pressure'],
      ['4', 'Recrystallise from minimum hot ethanol/water'],
      ['5', 'Filter, wash with ice-cold water, dry, weigh'],
      ['6', 'Measure mp (136 °C) to check purity'],
    ], { size: 10, rowH: 0.47 });
  },
  head: 'Key ideas',
  lines: [
    '**Make:** react, then crystallise the **crude** solid.',
    '**Purify:** recrystallisation + reduced-pressure filtration.',
    '**Check:** melting point (and TLC, IR).',
    '**Yield:** weigh the dry product; compare with theoretical.',
  ],
  worked: { head: 'Worked example', q: `${asp.m.toFixed(2)} g of 2-hydroxybenzoic acid gives ${asp.act.toFixed(2)} g aspirin. % yield?`,
    steps: [['n', `${asp.m.toFixed(2)} ÷ 138.0 = ${asp.n.toFixed(4)} mol`], ['Theoretical', `× 180.0 = ${asp.th.toFixed(2)} g`], ['Yield', `${asp.act.toFixed(2)} ÷ ${asp.th.toFixed(2)} × 100 = ${asp.pc.toFixed(1)}%`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is ethanoic anhydride used rather than ethanoyl chloride?',
  notes: `QUICK CHECK ANSWER: it is cheaper, less corrosive, reacts less vigorously, and gives ethanoic acid rather than toxic HCl gas.\nSpec 6.2.5 (a). Equation balanced by eq(); Mr 138.0 and 180.0; yield ${asp.pc.toFixed(1)}% calculated.`,
}), '6.2.5 (a) Aspirin');

// ======================= 16 WHY YIELDS ARE LOW =======================
reg(D.contentSlide({
  title: 'Losses and Yield',
  subtitle: 'Specification 6.2.5 (a) (links to 2.1.3)',
  tag: '6.2.5 (a)', caption: 'where product is lost at each stage of a preparation',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.8, 3.5], ['stage', 'why product is lost'], [
      ['reaction', 'incomplete / equilibrium; side reactions'],
      ['crystallising', 'some product stays dissolved'],
      ['filtering', 'left on paper and glassware'],
      ['recrystallising', 'dissolves in cold solvent'],
      ['washing', 'small amount dissolves'],
    ], { size: 10.5, rowH: 0.5 });
    label(s, 0.85, 4.75, 5.3, 'A yield **over 100%** means the product is **wet** or **impure**.', { size: 10.5, h: 0.6, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Every purification step **lowers** the yield but **raises** the purity.',
    'Recrystallise **once or twice**: balance purity against loss.',
    'Dry to **constant mass** before weighing.',
    'Multi-step: overall yield = **product** of the step yields.',
  ],
  worked: { head: 'Exam technique', q: 'A student’s yield is 108%. Suggest why.',
    steps: [['Impossible', '> 100% of theoretical'], ['Cause', 'product still wet / contains impurities'], ['Fix', 'dry to constant mass; recrystallise']], size: 11 },
  workedH: 1.75,
  qc: 'How can you tell when crystals are completely dry?',
  notes: 'QUICK CHECK ANSWER: weigh, dry further, re-weigh: repeat until the mass is constant.\nSpec 6.2.5 (a), 2.1.3.',
}), '6.2.5 (a) Losses');

// ======================= 17 PRACTICE: WHOLE PREPARATION =======================
{
  const s = D.contentHeader('Practice: Preparing a Solid', 'Specification 6.2.5 (a) • make, purify, check, weigh', { tag: '6.2.5 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `${bz.m.toFixed(2)} g of methyl benzoate is hydrolysed and acidified; ${bz.act.toFixed(2)} g of pure benzoic acid is obtained. Calculate the percentage yield.`,
    [['n(ester)', `${bz.m.toFixed(2)} ÷ 136.0 = ${bz.n.toFixed(4)} mol`], ['1 : 1', 'one mol benzoic acid per mol ester'], ['Theoretical', `${bz.n.toFixed(4)} × 122.0 = ${bz.th.toFixed(2)} g`], ['Yield', `${bz.act.toFixed(2)} ÷ ${bz.th.toFixed(2)} × 100 = ${bz.pc.toFixed(1)}%`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write equations for hydrolysis of methyl benzoate by NaOH, then acidification by HCl.',
    '**2** Why does benzoic acid precipitate when HCl is added?',
    '**3** Outline how the crude benzoic acid is purified.',
    '**4** How would you show the product is pure?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which apparatus is used for the hydrolysis step?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['hydrolysis']}; ${EQ['acidify']}. 2) Benzoic acid is much less soluble in cold water than sodium benzoate (ionic). 3) Recrystallise from minimum hot water; cool; filter under reduced pressure; wash with ice-cold water; dry. 4) Sharp mp at 122 °C.\nQUICK CHECK: reflux.`);
  reg(s, 'Practice: preparation');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.5 (a) • preparing a solid', [
  { q: 'Write the equation for making aspirin from 2-hydroxybenzoic acid and ethanoic anhydride.', marks: 1, ms: `${EQ['aspirin']} (1).` },
  { q: `Calculate the percentage yield if ${asp.m.toFixed(2)} g of 2-hydroxybenzoic acid gives ${asp.act.toFixed(2)} g of aspirin.`, marks: 3, ms: `n = ${asp.n.toFixed(4)} mol (1); theoretical ${asp.th.toFixed(2)} g (1); ${asp.pc.toFixed(1)}% (1).` },
  { q: 'Give one reason for a yield below 100%.', marks: 1, ms: 'Product lost in filtrate/recrystallisation/transfer, or incomplete reaction (1).' },
  { q: 'Suggest why a yield over 100% might be recorded.', marks: 1, ms: 'Product wet or impure (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Quickfit', 'Ground-glass jointed apparatus.'],
  ['Reflux', 'Heat without loss of volatiles.'],
  ['Distillation', 'Separate by boiling point.'],
  ['Drying agent', 'Anhydrous MgSO₄ removes water.'],
  ['Büchner funnel', 'Flat perforated funnel for suction.'],
  ['Reduced pressure', 'Vacuum pulls filtrate through.'],
  ['Filtrate', 'Liquid passing through the filter.'],
  ['Recrystallisation', 'Purify a solid by solubility.'],
  ['Minimum hot solvent', 'Saturated solution: max crystals.'],
  ['Hot filtration', 'Removes insoluble impurities.'],
  ['Ice-cold wash', 'Removes surface impurities.'],
  ['Melting point', 'Measured as a range.'],
  ['Sharp mp', 'Narrow range: pure.'],
  ['Impure mp', 'Lower and broader.'],
  ['Constant mass', 'Dry until mass stops changing.'],
  ['Percentage yield', 'Actual ÷ theoretical × 100.'],
], { notes: 'Cover-and-recall. Order of recrystallisation steps is a common 6-mark question.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Benzoic acid is made by hydrolysing methyl benzoate with NaOH(aq) under reflux, then adding HCl(aq).', [
  { l: 'a', q: 'Write equations for the hydrolysis and the acidification.', marks: 2, ms: `${EQ['hydrolysis']} (1); ${EQ['acidify']} (1).` },
  { l: 'b', q: 'Explain why the mixture is heated under reflux.', marks: 1, ms: 'Heat for a long time without losing volatile methanol / ester (1).' },
  { l: 'c', q: 'Describe how the crude benzoic acid is purified by recrystallisation from water.', marks: 4, ms: 'Minimum hot water (1); hot filter if insoluble impurities (1); cool / ice, crystals form (1); filter under reduced pressure, wash with ice-cold water, dry (1).' },
  { l: 'd', q: `${bz.m.toFixed(2)} g of methyl benzoate gives ${bz.act.toFixed(2)} g of pure benzoic acid. Calculate the percentage yield.`, marks: 3, ms: `n = ${bz.n.toFixed(4)} mol (1); theoretical ${bz.th.toFixed(2)} g (1); ${bz.pc.toFixed(1)}% (1).` },
  { l: 'e', q: 'The product melts at 121–122 °C (data: 122 °C). What does this show?', marks: 1, ms: 'Product is pure benzoic acid (1).' },
  { l: 'f', q: 'Give two reasons why the yield is below 100%.', marks: 2, ms: 'Any two: loss in filtrate / dissolved in cold water; transfer losses; incomplete reaction (2).' },
], 13, { subtitle: 'Specification 6.2.5 (a) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Sketch the apparatus for filtration under reduced pressure and label it.', marks: 2, ms: 'Büchner funnel with filter paper on side-arm flask (1); connection to vacuum labelled (1).' },
  { n: '2', q: 'Crude solid (3.20 g) gives 2.56 g after recrystallisation. Calculate the percentage recovery and explain why it is below 100%.', marks: 2, ms: '80.0% (1); product dissolved in cold solvent / transfer losses (1).' },
  { n: '3', q: `Use the solubility data for X (${RX.Shot.toFixed(2)} g per 100 cm³ at ${RX.hot} °C; ${RX.Scold.toFixed(2)} g at ${RX.cold} °C) to find the minimum volume of hot solvent for ${RX.m.toFixed(2)} g of X and the mass of crystals on cooling.`, marks: 3, ms: `${RX.V.toFixed(1)} cm³ (1); ${RX.left.toFixed(2)} g stays dissolved (1); ${RX.xtal.toFixed(2)} g crystals (1).` },
  { n: '4', q: 'Explain how melting point measurements show whether a sample is pure, and describe how to measure one.', marks: 4, ms: 'Capillary in mp apparatus, heat slowly (1); record range (1); pure: sharp, at data value (1); impure: lower and broader (1).' },
  { n: '5', q: '**Extended response.** Describe how to prepare a pure, dry sample of aspirin from 2-hydroxybenzoic acid and show that it is pure. Include the reaction, purification, checks and yield calculation.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'React 2-hydroxybenzoic acid with ethanoic anhydride (acid catalyst), warm; equation.',
    'Add cold water, cool in ice; collect crude aspirin by filtration under reduced pressure.',
    'Recrystallise: minimum hot solvent, cool slowly, filter under reduced pressure.',
    'Wash with ice-cold water; dry to constant mass; weigh.',
    'Measure mp: sharp at 136 °C shows pure; lower/broad shows impure.',
    'Percentage yield = actual ÷ theoretical × 100 with theoretical from moles of acid.',
  ], 'Level 3 answers give a logical, complete procedure with reasons and a correct purity check.');
}
D.homework('Answer every question. Show all working for calculations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.5A_SynthesisTechniques.pptx')).then(() => { console.log(SLIDES.join('\n')); });
