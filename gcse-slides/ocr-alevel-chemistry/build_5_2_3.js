// build_5_2_3.js — OCR A Level Chemistry A (H432) 5.2.3 Redox and electrode potentials:
// redox equations from half-equations; redox titrations (MnO₄⁻/Fe²⁺, I₂/S₂O₃²⁻; PAG 8); standard electrode
// potentials and the standard hydrogen electrode; cell potentials; predicting feasibility and limitations;
// storage and fuel cells.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_2_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, Mr, draw } = require('./alevel_common');

const DECK = {
  code: '5.2.3',
  title: 'Redox and electrode potentials',
  subtitle: 'Redox titrations, standard electrode potentials, cell potentials and fuel cells',
  specRange: '5.2.3 (a)–(g)',
  paper: 'Papers 1 and 3',
  keywords: ['Half-equation', 'Redox titration', 'Electrode potential', 'Hydrogen electrode', 'Cell potential', 'Fuel cell'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
function sci(v, sf = 3) { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); const m = v / Math.pow(10, e); const ms = (m * (1 + 1e-12)).toFixed(sf - 1); if (+ms >= 10) return sci(v * (1 + 1e-9), sf); return e === 0 ? ms : `${ms} × 10${sup(e)}`; }
const V = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2);

// ======================= HALF-EQUATIONS AND REDOX EQUATIONS (checked) =======================
eq('MnO4 half', [[1, 'MnO4^-', 'aq'], [8, 'H^+', 'aq'], [5, 'e-']], [[1, 'Mn^2+', 'aq'], [4, 'H2O', 'l']]);
eq('Fe half', [[1, 'Fe^2+', 'aq']], [[1, 'Fe^3+', 'aq'], [1, 'e-']]);
eq('MnO4 Fe', [[1, 'MnO4^-', 'aq'], [8, 'H^+', 'aq'], [5, 'Fe^2+', 'aq']], [[1, 'Mn^2+', 'aq'], [4, 'H2O', 'l'], [5, 'Fe^3+', 'aq']]);
eq('Cr2O7 half', [[1, 'Cr2O7^2-', 'aq'], [14, 'H^+', 'aq'], [6, 'e-']], [[2, 'Cr^3+', 'aq'], [7, 'H2O', 'l']]);
eq('Cr2O7 Fe', [[1, 'Cr2O7^2-', 'aq'], [14, 'H^+', 'aq'], [6, 'Fe^2+', 'aq']], [[2, 'Cr^3+', 'aq'], [7, 'H2O', 'l'], [6, 'Fe^3+', 'aq']]);
eq('I2 thio', [[1, 'I2', 'aq'], [2, 'S2O3^2-', 'aq']], [[2, 'I^-', 'aq'], [1, 'S4O6^2-', 'aq']]);
eq('thio half', [[2, 'S2O3^2-', 'aq']], [[1, 'S4O6^2-', 'aq'], [2, 'e-']]);
eq('Cu I', [[2, 'Cu^2+', 'aq'], [4, 'I^-', 'aq']], [[2, 'CuI', 's'], [1, 'I2', 'aq']]);
eq('IO3', [[1, 'IO3^-', 'aq'], [5, 'I^-', 'aq'], [6, 'H^+', 'aq']], [[3, 'I2', 'aq'], [3, 'H2O', 'l']]);
eq('ClO', [[1, 'ClO^-', 'aq'], [2, 'I^-', 'aq'], [2, 'H^+', 'aq']], [[1, 'Cl^-', 'aq'], [1, 'I2', 'aq'], [1, 'H2O', 'l']]);
eq('Zn Cu', [[1, 'Zn', 's'], [1, 'Cu^2+', 'aq']], [[1, 'Zn^2+', 'aq'], [1, 'Cu', 's']]);
eq('Fe3 I', [[2, 'Fe^3+', 'aq'], [2, 'I^-', 'aq']], [[2, 'Fe^2+', 'aq'], [1, 'I2', 'aq']]);
eq('Cl2 Fe', [[1, 'Cl2', 'aq'], [2, 'Fe^2+', 'aq']], [[2, 'Cl^-', 'aq'], [2, 'Fe^3+', 'aq']]);
eq('Fe3 Zn', [[2, 'Fe^3+', 'aq'], [1, 'Zn', 's']], [[2, 'Fe^2+', 'aq'], [1, 'Zn^2+', 'aq']]);
eq('H2 acid', [[1, 'H2', 'g']], [[2, 'H^+', 'aq'], [2, 'e-']]);
eq('O2 acid', [[1, 'O2', 'g'], [4, 'H^+', 'aq'], [4, 'e-']], [[2, 'H2O', 'l']]);
eq('H2 alk', [[1, 'H2', 'g'], [2, 'OH^-', 'aq']], [[2, 'H2O', 'l'], [2, 'e-']]);
eq('O2 alk', [[1, 'O2', 'g'], [2, 'H2O', 'l'], [4, 'e-']], [[4, 'OH^-', 'aq']]);
eq('fuel overall', [[2, 'H2', 'g'], [1, 'O2', 'g']], [[2, 'H2O', 'l']]);
eq('Ag Fe', [[1, 'Ag^+', 'aq'], [1, 'Fe^2+', 'aq']], [[1, 'Ag', 's'], [1, 'Fe^3+', 'aq']]);
eq('Cr half e', [[1, 'Cr^3+', 'aq'], [1, 'e-']], [[1, 'Cr^2+', 'aq']]);

// ======================= TITRATIONS (checked) =======================
// MnO4⁻ : Fe²⁺ = 1 : 5
const t1 = { V: 22.50, c: 0.0200, Va: 25.0 }; t1.nMn = t1.c * t1.V / 1000; t1.nFe = 5 * t1.nMn; t1.cFe = t1.nFe / (t1.Va / 1000);
calc('t1 nMn', +p3(t1.nMn), 4.50e-4); calc('t1 nFe', +p3(t1.nFe), 2.25e-3); calc('t1 cFe', +p3(t1.cFe), 0.0900);
// iron tablet / purity: 1.50 g impure FeSO4·7H2O to 250 cm³; 25.0 cm³ portion needs 21.30 cm³ of 0.00500 MnO4⁻
const MrFe = Mr('FeSO4.7H2O'); calc('Mr FeSO4.7H2O', +MrFe.toFixed(1), 277.9);
const t2 = { V: 21.30, c: 0.00500 }; t2.nMn = t2.c * t2.V / 1000; t2.nFe25 = 5 * t2.nMn; t2.nFe = 10 * t2.nFe25; t2.m = t2.nFe * MrFe; t2.pc = t2.m / 1.50 * 100;
calc('t2 nMn', +p3(t2.nMn), 1.07e-4); calc('t2 mass', +p3(t2.m), 1.48); calc('t2 pc', +t2.pc.toFixed(1), 98.7);
// Cu²⁺ by iodometry: Cu²⁺ : S₂O₃²⁻ = 1 : 1
const t3 = { V: 19.60, c: 0.100, Va: 25.0 }; t3.n = t3.c * t3.V / 1000; t3.cCu = t3.n / (t3.Va / 1000);
calc('t3 cCu', +p3(t3.cCu), 0.0784);
// recap: 18.75 cm³ of 0.0200 MnO4⁻ with 25.0 cm³ Fe²⁺
calc('R1 cFe', +p3(5 * 0.0200 * 18.75 / 1000 / 0.0250), 0.0750);
// homework IO3⁻: IO3⁻ : 3I₂ : 6S₂O₃²⁻
calc('HW IO3', +p3(0.120 * 24.00 / 1000 / 6 / 0.0250), 0.0192);
// full question: brass, 1.20 g to 250 cm³; 25.0 cm³ portions; 26.40 cm³ of 0.0500 thio
const fq = { n: 0.0500 * 26.40 / 1000 }; fq.nCu = fq.n * 10; fq.m = fq.nCu * 63.5; fq.pc = fq.m / 1.20 * 100;
calc('FQ nthio', +p3(fq.n), 1.32e-3); calc('FQ mass', +p3(fq.m), 0.838); calc('FQ pc', +fq.pc.toFixed(1), 69.8);
// practice: bleach ClO⁻ : I₂ : 2S₂O₃²⁻
calc('YT ClO', +p3(0.100 * 22.00 / 1000 / 2 / 0.0100), 0.110);
calc('YT Cr2O7', +p3(6 * 0.0167 * 20.0 / 1000 / 0.0250), 0.0802);

// ======================= ELECTRODE POTENTIALS (typical data-book E° / V) =======================
const E = {
  'Zn²⁺/Zn': [-0.76, 'Zn²⁺ + 2e⁻ ⇌ Zn'], 'Fe²⁺/Fe': [-0.44, 'Fe²⁺ + 2e⁻ ⇌ Fe'], 'H⁺/H₂': [0.00, '2H⁺ + 2e⁻ ⇌ H₂'], 'Cu²⁺/Cu': [0.34, 'Cu²⁺ + 2e⁻ ⇌ Cu'],
  'I₂/I⁻': [0.54, 'I₂ + 2e⁻ ⇌ 2I⁻'], 'Fe³⁺/Fe²⁺': [0.77, 'Fe³⁺ + e⁻ ⇌ Fe²⁺'], 'Ag⁺/Ag': [0.80, 'Ag⁺ + e⁻ ⇌ Ag'], 'Br₂/Br⁻': [1.09, 'Br₂ + 2e⁻ ⇌ 2Br⁻'],
  'Cr₂O₇²⁻/Cr³⁺': [1.33, 'Cr₂O₇²⁻ + 14H⁺ + 6e⁻ ⇌ 2Cr³⁺ + 7H₂O'], 'Cl₂/Cl⁻': [1.36, 'Cl₂ + 2e⁻ ⇌ 2Cl⁻'], 'MnO₄⁻/Mn²⁺': [1.51, 'MnO₄⁻ + 8H⁺ + 5e⁻ ⇌ Mn²⁺ + 4H₂O'],
};
const Ecell = (pos, neg) => +(E[pos][0] - E[neg][0]).toFixed(2);
// feasible if the oxidising agent's couple is more positive than the reducing agent's couple
const feasible = (oxCouple, redCouple) => E[oxCouple][0] > E[redCouple][0];
calc('Zn Cu cell', Ecell('Cu²⁺/Cu', 'Zn²⁺/Zn'), 1.10); calc('Ag Cu cell', Ecell('Ag⁺/Ag', 'Cu²⁺/Cu'), 0.46);
calc('Fe3 Zn cell', Ecell('Fe³⁺/Fe²⁺', 'Zn²⁺/Zn'), 1.53); calc('Fe3 I cell', Ecell('Fe³⁺/Fe²⁺', 'I₂/I⁻'), 0.23);
assert(feasible('Fe³⁺/Fe²⁺', 'I₂/I⁻')); assert(!feasible('Fe³⁺/Fe²⁺', 'Br₂/Br⁻')); assert(feasible('Cl₂/Cl⁻', 'Fe³⁺/Fe²⁺')); assert(feasible('Br₂/Br⁻', 'Fe³⁺/Fe²⁺'));
assert(!feasible('I₂/I⁻', 'Br₂/Br⁻')); assert(feasible('Ag⁺/Ag', 'Fe³⁺/Fe²⁺')); assert(feasible('H⁺/H₂', 'Zn²⁺/Zn')); assert(!feasible('H⁺/H₂', 'Cu²⁺/Cu'));
const order = Object.entries(E).map(([k, v]) => v[0]); for (let i = 1; i < order.length; i++) assert(order[i] >= order[i - 1], 'series sorted');
// fuel cells: E(cell) = 1.23 V in acid and alkali
const FC = { acid: [0.00, 1.23], alk: [-0.83, 0.40] };
calc('fuel acid', +(FC.acid[1] - FC.acid[0]).toFixed(2), 1.23); calc('fuel alk', +(FC.alk[1] - FC.alk[0]).toFixed(2), 1.23);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0 && o.boldFirst !== false, align: o.left && j === 0 ? 'left' : 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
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
function steps(s, x, y, w, items, o = {}) {
  items.forEach(([n, a, b], i) => {
    const yy = y + i * (o.dy || 0.68);
    box(s, x, yy, 0.5, 0.52, C.blue, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
    label(s, x, yy, 0.5, `**${n}**`, { size: 13, h: 0.52, color: C.white });
    label(s, x + 0.65, yy, o.aw || 1.6, `**${a}**`, { size: 11, h: 0.52, align: 'left' });
    label(s, x + 0.65 + (o.aw || 1.6), yy, w - 0.65 - (o.aw || 1.6), b, { size: 11, h: 0.52, align: 'left' });
  });
}
// electrochemical cell: two half-cells, salt bridge, voltmeter
function cell(s, x, y, L, R, o = {}) {
  const bw = 1.75, bh = 1.45, by = y + 1.35;
  [[x, L], [x + 3.4, R]].forEach(([bx, h]) => {
    box(s, bx, by, bw, bh, C.white, C.ink, { lw: 1.5 });
    box(s, bx + 0.03, by + 0.35, bw - 0.06, bh - 0.38, h.sol || 'D6E8F0', null);
    if (h.gas) { box(s, bx + 0.55, by - 0.45, 0.65, 1.45, 'F5F5F5', C.ink, { lw: 1 }); label(s, bx - 0.35, by - 0.75, 1.3, h.gas, { size: 9, h: 0.24 }); line(s, bx + 0.55, by - 0.3, bx + 0.2, by - 0.3, C.ink, 1, { head: true, tail: false }); }
    box(s, bx + 0.75, by - 0.55, 0.25, 1.6, h.ec || 'B0BEC5', C.ink, { lw: 0.75 });
    line(s, bx + 0.875, by - 0.55, bx + 0.875, y + 0.3, C.ink, 1.25);
    label(s, bx - 0.15, by + bh + 0.05, bw + 0.3, `**${h.name}**`, { size: 10, h: 0.26 });
    label(s, bx - 0.15, by + bh + 0.3, bw + 0.3, h.sub, { size: 9, h: 0.4, color: C.grey });
  });
  const xl = x + 0.875, xr = x + 3.4 + 0.875;
  line(s, xl, y + 0.3, xr, y + 0.3, C.ink, 1.25);
  s.addShape(SH.OVAL, { x: (xl + xr) / 2 - 0.25, y: y + 0.05, w: 0.5, h: 0.5, fill: { color: C.white }, line: { color: C.ink, width: 1.25 } });
  label(s, (xl + xr) / 2 - 0.25, y + 0.05, 0.5, `**V**`, { size: 13, h: 0.5 });
  if (o.reading) label(s, (xl + xr) / 2 + 0.3, y - 0.2, 1.2, `**${o.reading}**`, { size: 11, h: 0.3, align: 'left', color: C.red });
  // salt bridge
  const sbY = by - 0.15;
  box(s, x + 1.35, sbY, 2.4, 0.18, 'FFE0B2', 'E59B4C', { lw: 1 });
  box(s, x + 1.35, sbY, 0.18, 0.75, 'FFE0B2', 'E59B4C', { lw: 1 });
  box(s, x + 3.57, sbY, 0.18, 0.75, 'FFE0B2', 'E59B4C', { lw: 1 });
  label(s, x + 1.55, sbY - 0.27, 2.0, 'salt bridge (KNO₃(aq))', { size: 8.5, h: 0.24, color: 'B26A1E' });
}
// electrochemical series scale
function series(s, x, y, h, keys) {
  const lo = -1.0, hi = 1.6, Y = v => y + (hi - v) / (hi - lo) * h;
  line(s, x + 2.0, y, x + 2.0, y + h, C.ink, 2);
  for (let v = -1.0; v <= 1.6001; v += 0.5) { line(s, x + 1.92, Y(v), x + 2.08, Y(v), C.ink, 1); label(s, x + 2.12, Y(v) - 0.11, 0.6, v.toFixed(1), { size: 8, h: 0.22, align: 'left', color: C.grey }); }
  keys.forEach((k, i) => {
    const v = E[k][0], yy = Y(v), side = i % 2 ? 1 : -1;
    s.addShape(SH.OVAL, { x: x + 1.95, y: yy - 0.05, w: 0.1, h: 0.1, fill: { color: v >= 0 ? C.red : C.blue }, line: { color: v >= 0 ? C.red : C.blue } });
    if (side < 0) label(s, x, yy - 0.11, 1.85, `${k}  ${V(v)}`, { size: 9, h: 0.22, align: 'right' });
    else label(s, x + 2.6, yy - 0.11, 2.4, `${k}  ${V(v)}`, { size: 9, h: 0.22, align: 'left' });
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Redox and electrode potentials',
  titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements • PAG 8` },
    { icon: 'E°', text: 'Redox titrations, standard electrode potentials, cell potentials, feasibility and fuel cells' },
    { icon: '✓', text: 'Every equation is balanced and every titration and cell potential is calculated in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.2.3 Redox and electrode potentials: (a) redox equations from half-equations or oxidation numbers, including in acid; (b) redox titrations: Fe²⁺ with MnO₄⁻ in acid; I₂/S₂O₃²⁻ (iodometric determinations e.g. Cu²⁺); (c) structured and non-structured titration calculations (PAG 8); (d) standard electrode potential; standard hydrogen electrode; measuring E° for metal/ion, ions of the same element in different oxidation states, and non-metal/ion half-cells; (e) cell potentials Ecell = E(positive) − E(negative); (f) predicting feasibility from E° values and limitations (rate, non-standard conditions); (g) storage and fuel cells, including the hydrogen fuel cell. Letters from memory: see SPEC_5_2_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.2.3 (a)', text: 'Combine **half-equations** into redox equations (in acid).' },
  { code: '5.2.3 (b)', text: 'Carry out **MnO₄⁻ / Fe²⁺** titration calculations.' },
  { code: '5.2.3 (b)', text: 'Carry out **iodine / thiosulfate** titration calculations.' },
  { code: '5.2.3 (d)', text: 'Define **standard electrode potential**; describe the **hydrogen electrode**.' },
  { code: '5.2.3 (d)', text: 'Describe how to measure E° for **three types** of half-cell.' },
  { code: '5.2.3 (e)', text: 'Calculate **cell potentials**.' },
  { code: '5.2.3 (f)', text: 'Use E° to predict **feasibility** and explain its **limitations**.' },
  { code: '5.2.3 (g)', text: 'Explain how **storage** and **fuel cells** work.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.2.3 (a)–(g), letters from memory. PAG 8: redox titrations.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.2.3', [
  'Builds on **redox and oxidation numbers** (2.1.5) and **titrations** (2.1.4).',
  'Uses **amount of substance** (2.1.3) in multi-step calculations.',
  'Leads to **transition metal redox** (5.3.1).',
  'Exam errors: ratio from the **wrong equation**; Ecell = E(+) − E(−) reversed; forgetting **÷ 10** for a 25.0 cm³ portion of 250 cm³.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.5 • redox', q: 'Define **oxidation** and **reduction** in terms of electrons.' },
  { from: '2.1.5 • ox numbers', q: 'Give the oxidation number of Mn in **MnO₄⁻**.' },
  { from: '2.1.5 • ox numbers', q: 'Give the oxidation number of Cr in **Cr₂O₇²⁻**.' },
  { from: '2.1.4 • titrations', q: 'What is a **concordant** titre?' },
  { from: '2.1.3 • moles', q: 'Calculate n for 22.50 cm³ of 0.0200 mol dm⁻³ solution.' },
  { from: 'GCSE • cells', q: 'What does a **salt bridge** do?' },
], { subtitle: 'Recall from 2.1.3–2.1.5 and GCSE • 6 minutes • no notes', notes: `ANSWERS\n1. Oxidation is loss of electrons; reduction is gain of electrons.\n2. +7.\n3. +6.\n4. Titres within 0.10 cm³ of each other.\n5. ${sci(t1.nMn)} mol.\n6. Completes the circuit by allowing ions to move between the half-cells (without mixing them).` }), 'Retrieval starter');

// ======================= 5 HALF-EQUATIONS =======================
reg(D.contentSlide({
  title: 'Combining Half-Equations',
  subtitle: 'Specification 5.2.3 (a)',
  tag: '5.2.3 (a)', caption: 'electrons lost must equal electrons gained: multiply the half-equations, then add',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['MnO4 half'], { size: 11.5 });
    label(s, 0.85, 2.1, 5.3, 'reduction (Mn: +7 → +2)', { size: 9, h: 0.22, color: C.grey });
    eqBox(s, 0.85, 2.4, 5.3, EQ['Fe half'] + '   (× 5)', { size: 11.5 });
    label(s, 0.85, 2.9, 5.3, 'oxidation (Fe: +2 → +3)', { size: 9, h: 0.22, color: C.grey });
    line(s, 0.85, 3.25, 6.15, 3.25, C.ink, 1);
    eqBox(s, 0.85, 3.4, 5.3, EQ['MnO4 Fe'], { size: 11, fill: 'E8F5E9', h: 0.55 });
    cream(s, 0.85, 4.25, 5.3, 1.4, ['5e⁻ gained by MnO₄⁻ = 5 × 1e⁻ lost by Fe²⁺.', 'Mole ratio **MnO₄⁻ : Fe²⁺ = 1 : 5**.']);
  },
  head: 'Key ideas',
  lines: [
    'Write the **reduction** and **oxidation** half-equations.',
    'Multiply so the **electrons cancel**.',
    'Add, then cancel any species on **both** sides (H⁺, H₂O).',
    'Check atoms **and charges** balance.',
  ],
  worked: { head: 'Worked example', q: 'Combine Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O with Fe²⁺ → Fe³⁺ + e⁻.',
    steps: [['Multiply', 'Fe half-equation × 6'], ['Add', 'electrons cancel'], ['Answer', 'Cr₂O₇²⁻ + 14H⁺ + 6Fe²⁺ → 2Cr³⁺ + 7H₂O + 6Fe³⁺']], size: 10.5 },
  workedH: 1.75,
  qc: 'Check the total charge on each side of the MnO₄⁻ / Fe²⁺ equation.',
  notes: `QUICK CHECK ANSWER: left −1 + 8 + 10 = +17; right +2 + 15 = +17.\nSpec 5.2.3 (a). Every half-equation and overall equation is balanced for atoms and charge by eq(): ${EQ['Cr2O7 Fe']}.`,
}), '5.2.3 (a) Half-equations');

// ======================= 6 MnO4 TITRATION =======================
reg(D.contentSlide({
  title: 'Manganate(VII) Titrations',
  subtitle: 'Specification 5.2.3 (b) • PAG 8',
  tag: '5.2.3 (b)', pag: 8, caption: `25.0 cm³ of Fe²⁺(aq) needs ${t1.V.toFixed(2)} cm³ of ${t1.c.toFixed(4)} mol dm⁻³ KMnO₄`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, '1 MnO₄⁻ : 5 Fe²⁺', { size: 15, h: 0.55 });
    steps(s, 0.85, 2.35, 5.3, [['1', 'n(MnO₄⁻)', `${t1.c.toFixed(4)} × ${t1.V.toFixed(2)}/1000 = ${sci(t1.nMn)} mol`], ['2', 'n(Fe²⁺)', `5 × ${sci(t1.nMn)} = ${sci(t1.nFe)} mol`], ['3', '[Fe²⁺]', `${sci(t1.nFe)} ÷ 0.0250`], ['4', 'answer', `**${p3(t1.cFe)} mol dm⁻³**`]], { dy: 0.78 });
  },
  head: 'Key ideas',
  lines: [
    'KMnO₄ in the burette; Fe²⁺ + **dilute H₂SO₄** in the flask.',
    '**Self-indicating:** end point = first **permanent pale pink** colour.',
    'Use H₂SO₄, not HCl (Cl⁻ would be oxidised) or ethanoic acid (too weak).',
    'Read the burette at the **top** of the meniscus (dark solution).',
  ],
  worked: { head: 'Exam technique', q: 'Why is excess dilute sulfuric acid added?',
    steps: [['Equation', '8H⁺ needed per MnO₄⁻'], ['Without it', 'brown MnO₂ forms instead of Mn²⁺'], ['Answer', 'ensures reduction to Mn²⁺ (1 : 5 ratio)']], size: 11 },
  workedH: 1.75,
  qc: 'Why is no indicator needed?',
  notes: `QUICK CHECK ANSWER: MnO₄⁻ is purple and Mn²⁺ is almost colourless, so the first excess drop of MnO₄⁻ turns the solution pale pink.\nSpec 5.2.3 (b), PAG 8. Values asserted: n(MnO₄⁻) ${sci(t1.nMn)}, n(Fe²⁺) ${sci(t1.nFe)}, [Fe²⁺] ${p3(t1.cFe)} mol dm⁻³.`,
}), '5.2.3 (b) MnO4 titrations');

// ======================= 7 NON-STRUCTURED (PURITY) =======================
reg(D.contentSlide({
  title: 'Non-Structured Titration Calculations',
  subtitle: 'Specification 5.2.3 (c) • PAG 8',
  tag: '5.2.3 (c)', pag: 8, caption: '1.50 g impure FeSO₄·7H₂O made up to 250 cm³; 25.0 cm³ portions titrated with 0.00500 mol dm⁻³ KMnO₄ (mean titre 21.30 cm³)',
  draw: (s, p) => {
    steps(s, 0.85, 1.6, 5.3, [
      ['1', 'n(MnO₄⁻)', `0.00500 × 21.30/1000 = ${sci(t2.nMn)}`],
      ['2', 'n(Fe²⁺) in 25.0', `× 5 = ${sci(t2.nFe25)}`],
      ['3', 'n(Fe²⁺) in 250', `× 10 = ${sci(t2.nFe)}`],
      ['4', 'mass', `× ${MrFe.toFixed(1)} = ${p3(t2.m)} g`],
      ['5', '% purity', `${p3(t2.m)} ÷ 1.50 × 100 = **${t2.pc.toFixed(1)}%**`],
    ], { dy: 0.74, aw: 1.75 });
  },
  head: 'Key ideas',
  lines: [
    'Plan the route: **titre → moles → ratio → scale up → mass → %**.',
    'Scale from the **portion** (25.0 cm³) to the **whole** solution (250 cm³): × 10.',
    'Use Mᵣ of the **hydrated** salt if that is what was weighed.',
    'Keep unrounded values; round only the final answer.',
  ],
  worked: { head: 'Exam technique', q: 'Why is a volumetric flask used to make the 250 cm³ solution?',
    steps: [['Accuracy', 'precise total volume (±0.2 cm³)'], ['Then', 'pipette portions are a known fraction'], ['Answer', 'so the ×10 scaling is accurate']], size: 11 },
  workedH: 1.75,
  qc: 'Suggest why the purity is below 100% even if the sample is pure FeSO₄·7H₂O.',
  notes: `QUICK CHECK ANSWER: some Fe²⁺ has been oxidised to Fe³⁺ by air, so less Fe²⁺ reacts with MnO₄⁻.\nSpec 5.2.3 (c), PAG 8. Mᵣ(FeSO₄·7H₂O) = ${MrFe.toFixed(1)} from data-sheet Aᵣ; mass ${p3(t2.m)} g and ${t2.pc.toFixed(1)}% asserted.`,
}), '5.2.3 (c) Non-structured');

// ======================= 8 IODINE–THIOSULFATE =======================
reg(D.contentSlide({
  title: 'Iodine–Thiosulfate Titrations',
  subtitle: 'Specification 5.2.3 (b) • PAG 8',
  tag: '5.2.3 (b)', pag: 8, caption: `finding [Cu²⁺]: 25.0 cm³ Cu²⁺(aq) + excess KI; the I₂ formed needs ${t3.V.toFixed(2)} cm³ of 0.100 mol dm⁻³ S₂O₃²⁻`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['Cu I'], { size: 11.5 });
    eqBox(s, 0.85, 2.2, 5.3, EQ['I2 thio'], { size: 11.5 });
    cream(s, 0.85, 2.85, 5.3, 0.55, ['2Cu²⁺ → 1 I₂ → 2 S₂O₃²⁻, so **Cu²⁺ : S₂O₃²⁻ = 1 : 1**'], 11.5);
    steps(s, 0.85, 3.6, 5.3, [['1', 'n(S₂O₃²⁻)', `0.100 × ${t3.V.toFixed(2)}/1000 = ${sci(t3.n)}`], ['2', 'n(Cu²⁺)', `= ${sci(t3.n)} (1 : 1)`], ['3', '[Cu²⁺]', `÷ 0.0250 = **${p3(t3.cCu)} mol dm⁻³**`]], { dy: 0.68 });
  },
  head: 'Key ideas',
  lines: [
    'An **oxidising agent** reacts with excess I⁻ to release **I₂**.',
    'The I₂ is titrated with **sodium thiosulfate**: brown → pale yellow.',
    'Add **starch** near the end point: blue-black → **colourless**.',
    'Link the unknown to S₂O₃²⁻ through **I₂** (chain of ratios).',
  ],
  worked: { head: 'Exam technique', q: 'Why is starch added only near the end point?',
    steps: [['Early', 'starch–iodine complex forms strongly'], ['Problem', 'I₂ released slowly: end point unclear'], ['Answer', 'add when pale yellow for a sharp change']], size: 11 },
  workedH: 1.75,
  qc: 'What is the ratio IO₃⁻ : S₂O₃²⁻ if IO₃⁻ + 5I⁻ + 6H⁺ → 3I₂ + 3H₂O?',
  notes: `QUICK CHECK ANSWER: 1 IO₃⁻ → 3 I₂ → 6 S₂O₃²⁻, so 1 : 6.\nSpec 5.2.3 (b), PAG 8. Equations balanced by eq() (${EQ.IO3}); [Cu²⁺] ${p3(t3.cCu)} mol dm⁻³ asserted.`,
}), '5.2.3 (b) Iodine–thiosulfate');

// ======================= 9 PRACTICE: TITRATIONS =======================
{
  const s = D.contentHeader('Practice: Redox Titrations', 'Specification 5.2.3 (a)–(c) • equation → ratio → moles → answer', { tag: '5.2.3 (c)', pag: 8 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '10.0 cm³ of bleach (ClO⁻) is added to excess acidified KI. The I₂ needs 22.00 cm³ of 0.100 mol dm⁻³ S₂O₃²⁻. Find [ClO⁻].',
    [['Equations', 'ClO⁻ + 2I⁻ + 2H⁺ → Cl⁻ + I₂ + H₂O'], ['Ratio', 'ClO⁻ : I₂ : S₂O₃²⁻ = 1 : 1 : 2'], ['n(S₂O₃²⁻)', '2.20 × 10⁻³ mol'], ['n(ClO⁻)', '1.10 × 10⁻³ mol'], ['Answer', `[ClO⁻] = ${p3(0.100 * 22.00 / 1000 / 2 / 0.0100)} mol dm⁻³`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** 25.0 cm³ of Fe²⁺(aq) needs 20.0 cm³ of 0.0167 mol dm⁻³ K₂Cr₂O₇. Calculate [Fe²⁺].',
    '**2** Write the half-equation for the oxidation of S₂O₃²⁻ to S₄O₆²⁻.',
    '**3** State the colour change at the end point of a KMnO₄ titration.',
    '**4** Explain why HCl is not used to acidify KMnO₄ titrations.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which equation gives the ratio for **question 1**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) n(Cr₂O₇²⁻) = 3.34 × 10⁻⁴; × 6 = 2.00 × 10⁻³; [Fe²⁺] = ${p3(6 * 0.0167 * 20.0 / 1000 / 0.0250)} mol dm⁻³. 2) ${EQ['thio half']}. 3) Colourless to (first permanent) pale pink. 4) MnO₄⁻ would oxidise Cl⁻ to Cl₂, giving a larger titre.\nQUICK CHECK: ${EQ['Cr2O7 Fe']} (1 : 6).`);
  reg(s, 'Practice: titrations');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.2.3 (a)–(c) • redox titrations', [
  { q: 'Write the half-equation for the reduction of MnO₄⁻ in acidic solution.', marks: 1, ms: `${EQ['MnO4 half']} (1).` },
  { q: 'Explain why no indicator is needed in a KMnO₄ titration.', marks: 1, ms: 'MnO₄⁻ is purple and Mn²⁺ colourless, so excess MnO₄⁻ shows a pink colour (1).' },
  { q: '25.0 cm³ of Fe²⁺(aq) reacts with 18.75 cm³ of 0.0200 mol dm⁻³ KMnO₄. Calculate [Fe²⁺].', marks: 3, ms: `n(MnO₄⁻) = 3.75 × 10⁻⁴ (1); n(Fe²⁺) = 1.875 × 10⁻³ (1); [Fe²⁺] = ${p3(5 * 0.0200 * 18.75 / 1000 / 0.0250)} mol dm⁻³ (1).` },
  { q: 'State the role of starch in an iodine–thiosulfate titration.', marks: 1, ms: 'Indicator: gives a blue-black colour with iodine, which disappears at the end point (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 STANDARD HYDROGEN ELECTRODE =======================
reg(D.contentSlide({
  title: 'Standard Electrode Potentials',
  subtitle: 'Specification 5.2.3 (d)',
  tag: '5.2.3 (d)', caption: 'measuring E°(Cu²⁺/Cu) against the standard hydrogen electrode',
  draw: (s, p) => cell(s, 0.95, 1.55,
    { name: 'standard hydrogen electrode', sub: 'H₂(g) 100 kPa; 1.00 mol dm⁻³ H⁺(aq); Pt', gas: 'H₂(g) in', ec: 'CFD8DC' },
    { name: 'Cu²⁺/Cu half-cell', sub: '1.00 mol dm⁻³ Cu²⁺(aq); Cu', sol: 'BBDEFB', ec: 'D4A373' }, { reading: '+0.34 V' }),
  head: 'Key ideas',
  lines: [
    '**Standard electrode potential, E°:** the e.m.f. of a half-cell connected to the **standard hydrogen electrode**, under **standard conditions**.',
    'Standard conditions: **298 K**, **100 kPa**, **1.00 mol dm⁻³** solutions.',
    'The SHE is defined as **0.00 V**; it uses **platinum** (inert, conducting).',
    'High-resistance **voltmeter** (no current); **salt bridge** of KNO₃(aq).',
  ],
  worked: { head: 'Exam technique', q: 'Why is KNO₃ used in the salt bridge?',
    steps: [['Ions', 'K⁺ and NO₃⁻ carry charge'], ['Unreactive', 'do not precipitate with the ions in the cells'], ['Answer', 'completes circuit without reacting']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the voltmeter high resistance?',
  notes: 'QUICK CHECK ANSWER: so that (almost) no current flows: the reading is the maximum potential difference, and the concentrations do not change.\nSpec 5.2.3 (d). E°(Cu²⁺/Cu) = +0.34 V (data-book value).',
}), '5.2.3 (d) SHE');

// ======================= 12 TYPES OF HALF-CELL =======================
reg(D.contentSlide({
  title: 'Three Types of Half-Cell',
  subtitle: 'Specification 5.2.3 (d)',
  tag: '5.2.3 (d)', caption: 'when there is no solid metal in the couple, a platinum electrode is used',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.55, 1.8, 1.95], ['Type', 'Example', 'Set-up'], [
      ['metal / metal ion', 'Cu²⁺/Cu', 'Cu rod in 1.00 mol dm⁻³ Cu²⁺(aq)'],
      ['ions of one element', 'Fe³⁺/Fe²⁺', 'Pt in Fe³⁺ and Fe²⁺, both 1.00 mol dm⁻³'],
      ['non-metal / ion', 'Cl₂/Cl⁻', 'Pt; Cl₂(g) at 100 kPa bubbled into 1.00 mol dm⁻³ Cl⁻'],
    ], { size: 10.5, rowH: 0.75 });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['Half-cells are written as **reductions**:', 'Fe³⁺(aq) + e⁻ ⇌ Fe²⁺(aq)   E° = +0.77 V'], 11);
  },
  head: 'Key ideas',
  lines: [
    'Every half-cell contains an **oxidised** and a **reduced** form in equilibrium.',
    'Ions of the same element: **equal concentrations** (1.00 mol dm⁻³ each).',
    'Gas half-cells: gas at **100 kPa** over a **platinum** electrode.',
    'Pt is **inert** but conducts electrons.',
  ],
  worked: { head: 'Exam technique', q: 'Describe the Cl₂/Cl⁻ half-cell.',
    steps: [['Electrode', 'platinum'], ['Gas', 'Cl₂ at 100 kPa'], ['Solution', '1.00 mol dm⁻³ Cl⁻(aq) at 298 K']], size: 11 },
  workedH: 1.75,
  qc: 'Why can Fe not be used as the electrode in the Fe³⁺/Fe²⁺ half-cell?',
  notes: 'QUICK CHECK ANSWER: Fe metal is not part of the couple (and would react with Fe³⁺); an inert Pt electrode is needed.\nSpec 5.2.3 (d).',
}), '5.2.3 (d) Half-cells');

// ======================= 13 ELECTROCHEMICAL SERIES =======================
const SER = ['Zn²⁺/Zn', 'Fe²⁺/Fe', 'H⁺/H₂', 'Cu²⁺/Cu', 'I₂/I⁻', 'Fe³⁺/Fe²⁺', 'Ag⁺/Ag', 'Br₂/Br⁻', 'Cr₂O₇²⁻/Cr³⁺', 'Cl₂/Cl⁻', 'MnO₄⁻/Mn²⁺'];
reg(D.contentSlide({
  title: 'The Electrochemical Series',
  subtitle: 'Specification 5.2.3 (d)',
  tag: '5.2.3 (d)', caption: 'E° / V: more positive = oxidised form is a stronger oxidising agent',
  draw: (s, p) => {
    series(s, 0.95, 1.65, 3.7, SER);
    label(s, 0.95, 5.4, 5.0, '▲ stronger oxidising agents (left side of the equation)', { size: 9, h: 0.22, align: 'left', color: C.red });
  },
  head: 'Key ideas',
  lines: [
    'All half-equations are written as **reductions**: oxidised form + e⁻ ⇌ reduced form.',
    '**More positive E°:** the oxidised form gains electrons more readily: **stronger oxidising agent**.',
    '**More negative E°:** the reduced form loses electrons more readily: **stronger reducing agent**.',
    'F₂ (top) is the strongest oxidising agent; Li (bottom) the strongest reducing agent.',
  ],
  worked: { head: 'Exam technique', q: 'Which is the stronger reducing agent, Zn or Fe?',
    steps: [['E°', 'Zn²⁺/Zn −0.76; Fe²⁺/Fe −0.44'], ['More negative', 'Zn²⁺/Zn'], ['Answer', 'Zn loses electrons more readily']], size: 11 },
  workedH: 1.75,
  qc: 'Which species in the series is the **strongest oxidising agent**?',
  notes: 'QUICK CHECK ANSWER: MnO₄⁻ (in acid), +1.51 V.\nSpec 5.2.3 (d). Typical data-book E° values; the list is asserted to be in increasing order. Markers placed to scale.',
}), '5.2.3 (d) Electrochemical series');

// ======================= 14 CELL POTENTIALS =======================
reg(D.contentSlide({
  title: 'Cell Potentials',
  subtitle: 'Specification 5.2.3 (e)',
  tag: '5.2.3 (e)', caption: `zinc–copper cell: Ecell = +0.34 − (−0.76) = ${V(Ecell('Cu²⁺/Cu', 'Zn²⁺/Zn'))} V`,
  draw: (s, p) => {
    cell(s, 0.95, 1.55, { name: 'Zn²⁺/Zn (−0.76 V)', sub: 'negative electrode: oxidation', sol: 'E0E0E0', ec: '9E9E9E' }, { name: 'Cu²⁺/Cu (+0.34 V)', sub: 'positive electrode: reduction', sol: 'BBDEFB', ec: 'D4A373' }, { reading: `${V(Ecell('Cu²⁺/Cu', 'Zn²⁺/Zn'))} V` });
    line(s, 2.2, 1.7, 3.4, 1.7, C.red, 1.5, { head: true });
    label(s, 1.6, 1.42, 2.0, 'e⁻ flow', { size: 9, h: 0.22, color: C.red });
  },
  head: 'Key ideas',
  lines: [
    '**Ecell = E(positive electrode) − E(negative electrode)**: always positive.',
    'The **more negative** half-cell is the **negative** electrode: **oxidation** happens there.',
    'Electrons flow through the wire from **negative** to **positive**.',
    `Overall: ${EQ['Zn Cu']}.`,
  ],
  worked: { head: 'Worked example', q: 'Calculate Ecell for a cell made from Ag⁺/Ag and Cu²⁺/Cu.',
    steps: [['Positive', 'Ag⁺/Ag +0.80 V'], ['Negative', 'Cu²⁺/Cu +0.34 V'], ['Answer', `Ecell = 0.80 − 0.34 = ${V(Ecell('Ag⁺/Ag', 'Cu²⁺/Cu'))} V`]], size: 11 },
  workedH: 1.75,
  qc: 'Write the overall reaction for the Ag⁺/Ag and Cu²⁺/Cu cell.',
  notes: `QUICK CHECK ANSWER: 2Ag⁺(aq) + Cu(s) → 2Ag(s) + Cu²⁺(aq).\nSpec 5.2.3 (e). Cell potentials computed from E° values and asserted (Zn–Cu ${Ecell('Cu²⁺/Cu', 'Zn²⁺/Zn')} V, Ag–Cu ${Ecell('Ag⁺/Ag', 'Cu²⁺/Cu')} V).`,
}), '5.2.3 (e) Cell potentials');
eq('Ag Cu', [[2, 'Ag^+', 'aq'], [1, 'Cu', 's']], [[2, 'Ag', 's'], [1, 'Cu^2+', 'aq']]);

// ======================= 15 FEASIBILITY =======================
const FX = [['Fe³⁺ + I⁻', 'Fe³⁺/Fe²⁺', 'I₂/I⁻'], ['Fe³⁺ + Br⁻', 'Fe³⁺/Fe²⁺', 'Br₂/Br⁻'], ['Cl₂ + Fe²⁺', 'Cl₂/Cl⁻', 'Fe³⁺/Fe²⁺'], ['I₂ + Br⁻', 'I₂/I⁻', 'Br₂/Br⁻'], ['H⁺ + Zn', 'H⁺/H₂', 'Zn²⁺/Zn'], ['H⁺ + Cu', 'H⁺/H₂', 'Cu²⁺/Cu']];
reg(D.contentSlide({
  title: 'Predicting Feasibility',
  subtitle: 'Specification 5.2.3 (f)',
  tag: '5.2.3 (f)', caption: 'a reaction is feasible if the oxidising agent’s couple has the more positive E°',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.45, 1.35, 1.35, 1.15], ['Reactants', 'oxidising agent E°', 'reducing agent E°', 'feasible?'],
      FX.map(([r, o, d]) => [r, `${V(E[o][0])} (${o})`, `${V(E[d][0])} (${d})`, feasible(o, d) ? `yes (${V(E[o][0] - E[d][0])})` : 'no']), { size: 9.5, rowH: 0.52 });
    cream(s, 0.85, 5.3, 5.3, 0.4, [`e.g. ${EQ['Fe3 I']}`], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Find the half-equation containing the **oxidising agent** (on the left) and the **reducing agent** (on the right).',
    'Feasible if **E°(oxidising agent) > E°(reducing agent)**, i.e. Ecell **positive**.',
    'The more positive couple goes **forwards** (reduction); the other goes **backwards** (oxidation).',
    'Combine the half-equations to write the overall equation.',
  ],
  worked: { head: 'Exam technique', q: 'Will chlorine oxidise Fe²⁺ ions?',
    steps: [['Cl₂/Cl⁻', '+1.36 V (oxidising agent)'], ['Fe³⁺/Fe²⁺', '+0.77 V'], ['Answer', `yes: Ecell = ${V(Ecell('Cl₂/Cl⁻', 'Fe³⁺/Fe²⁺'))} V; ${EQ['Cl2 Fe']}`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Use E° values to explain why copper does not react with dilute acids.',
  notes: `QUICK CHECK ANSWER: E°(H⁺/H₂) = 0.00 V is less positive than E°(Cu²⁺/Cu) = +0.34 V, so H⁺ cannot oxidise Cu.\nSpec 5.2.3 (f). Predictions computed by comparing E° values and asserted for all six examples.`,
}), '5.2.3 (f) Feasibility');

// ======================= 16 LIMITATIONS =======================
reg(D.contentSlide({
  title: 'Limitations of E° Predictions',
  subtitle: 'Specification 5.2.3 (f)',
  tag: '5.2.3 (f)', caption: 'E° predicts whether a reaction can happen, not how fast, and only under standard conditions',
  draw: (s, p) => {
    [['Rate', 'A feasible reaction may have a **high activation energy** and be too slow to observe.', 'FDECEA'], ['Concentration', 'Non-standard concentrations change E. e.g. increasing [Cu²⁺] shifts Cu²⁺ + 2e⁻ ⇌ Cu right: E more positive.', 'E3F2FD'], ['Small Ecell', 'If Ecell is small (< about 0.3 V) the reaction may not go to completion, or may reverse under other conditions.', 'FFF3E0'], ['Other conditions', 'Temperature, pressure and different species (e.g. complexes) change E.', 'E8F5E9']].forEach(([h, t, col], i) => {
      const y = 1.6 + i * 1.02;
      box(s, 0.85, y, 5.3, 0.9, col, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 1.0, y, 1.4, `**${h}**`, { size: 11.5, h: 0.9, align: 'left' });
      label(s, 2.4, y, 3.65, t, { size: 10, h: 0.9, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'E° values tell us about **thermodynamic feasibility** only.',
    'They give **no information** about the **rate**.',
    'Real conditions are often **non-standard**: E changes with concentration.',
    'Use **le Chatelier** to predict the direction of the change in E.',
  ],
  worked: { head: 'Exam technique', q: 'Ag⁺ should oxidise Fe²⁺ (0.80 > 0.77). Why might no reaction be seen?',
    steps: [['Ecell', `only ${V(Ecell('Ag⁺/Ag', 'Fe³⁺/Fe²⁺'))} V`], ['Conditions', 'small changes in concentration could reverse it'], ['Rate', 'reaction may also be slow']], size: 11 },
  workedH: 1.75,
  qc: 'How would decreasing [Cu²⁺] affect E(Cu²⁺/Cu)?',
  notes: 'QUICK CHECK ANSWER: the equilibrium Cu²⁺ + 2e⁻ ⇌ Cu shifts left, so E becomes less positive.\nSpec 5.2.3 (f).',
}), '5.2.3 (f) Limitations');

// ======================= 17 PRACTICE: E° =======================
{
  const s = D.contentHeader('Practice: Cells and Feasibility', 'Specification 5.2.3 (d)–(f) • Ecell = E(+) − E(−)', { tag: '5.2.3 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A cell is made from Fe³⁺/Fe²⁺ (+0.77 V) and Zn²⁺/Zn (−0.76 V). Find Ecell, identify the negative electrode and write the overall equation.',
    [['Ecell', `0.77 − (−0.76) = ${V(Ecell('Fe³⁺/Fe²⁺', 'Zn²⁺/Zn'))} V`], ['Negative', 'Zn (more negative E°): oxidised'], ['Positive', 'Pt in Fe³⁺/Fe²⁺: Fe³⁺ reduced'], ['Answer', EQ['Fe3 Zn']]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate Ecell for a cell made from Br₂/Br⁻ and I₂/I⁻.',
    '**2** Predict whether Br₂ will oxidise Fe²⁺. Write the equation if it does.',
    '**3** Predict whether I₂ will oxidise Fe²⁺. Explain.',
    '**4** Describe the half-cell you would use to measure E°(Fe³⁺/Fe²⁺).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why must Ecell for a working cell always be **positive**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 1.09 − 0.54 = ${V(Ecell('Br₂/Br⁻', 'I₂/I⁻'))} V. 2) Yes (1.09 > 0.77): Br₂ + 2Fe²⁺ → 2Br⁻ + 2Fe³⁺. 3) No: E°(I₂/I⁻) +0.54 is less positive than +0.77. 4) Pt electrode in a solution of Fe²⁺ and Fe³⁺, both 1.00 mol dm⁻³, 298 K.\nQUICK CHECK: E(+) is defined as the more positive electrode, so E(+) − E(−) > 0 for the spontaneous direction.`);
  reg(s, 'Practice: cells');
}
eq('Br2 Fe', [[1, 'Br2', 'aq'], [2, 'Fe^2+', 'aq']], [[2, 'Br^-', 'aq'], [2, 'Fe^3+', 'aq']]);

// ======================= 18 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.2.3 (d)–(f) • electrode potentials', [
  { q: 'Define the term standard electrode potential.', marks: 2, ms: 'e.m.f. of a half-cell compared with/connected to a standard hydrogen electrode (1); at 298 K, 100 kPa, 1.00 mol dm⁻³ (1).' },
  { q: 'Calculate Ecell for a cell made from Ag⁺/Ag (+0.80 V) and Cu²⁺/Cu (+0.34 V).', marks: 1, ms: `${V(Ecell('Ag⁺/Ag', 'Cu²⁺/Cu'))} V (1).` },
  { q: 'Use E° values (Br₂/Br⁻ +1.09 V; Fe³⁺/Fe²⁺ +0.77 V) to predict whether bromine oxidises Fe²⁺. Explain.', marks: 2, ms: 'Yes (1); E°(Br₂/Br⁻) is more positive, so Br₂ is the stronger oxidising agent / Ecell positive (1).' },
  { q: 'Explain why a platinum electrode is used in the Fe³⁺/Fe²⁺ half-cell.', marks: 1, ms: 'Inert and conducts; there is no solid metal in the couple (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 19 FUEL CELLS =======================
reg(D.contentSlide({
  title: 'Storage Cells and Fuel Cells',
  subtitle: 'Specification 5.2.3 (g)',
  tag: '5.2.3 (g)', caption: 'hydrogen–oxygen fuel cell: the same overall reaction and Ecell in acid or alkali',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.0, 2.85, 0.75, 0.7], ['', 'Half-equation', 'E° / V', 'role'], [
      ['acid', 'O₂ + 4H⁺ + 4e⁻ → 2H₂O', V(FC.acid[1]), '+'],
      ['acid', 'H₂ → 2H⁺ + 2e⁻', V(FC.acid[0]), '−'],
      ['alkali', 'O₂ + 2H₂O + 4e⁻ → 4OH⁻', V(FC.alk[1]), '+'],
      ['alkali', 'H₂ + 2OH⁻ → 2H₂O + 2e⁻', V(FC.alk[0]), '−'],
    ], { size: 10.5, rowH: 0.45 });
    cream(s, 0.85, 3.95, 5.3, 1.7, [`Overall: **${EQ['fuel overall']}**`, `Ecell (acid) = 1.23 − 0.00 = **${(FC.acid[1] - FC.acid[0]).toFixed(2)} V**`, `Ecell (alkali) = 0.40 − (−0.83) = **${(FC.alk[1] - FC.alk[0]).toFixed(2)} V**`]);
  },
  head: 'Key ideas',
  lines: [
    '**Storage cells** (e.g. lithium-ion) are **rechargeable**: the cell reaction is **reversed** by charging.',
    'A **fuel cell** uses a **continuous supply** of fuel (H₂) and oxygen: it does not need recharging.',
    'The only product of the hydrogen fuel cell is **water**.',
    'Limits: hydrogen **storage** (flammable gas), and producing H₂ often uses **fossil fuels**.',
  ],
  worked: { head: 'Exam technique', q: 'Give two advantages of hydrogen fuel cells over petrol engines.',
    steps: [['Product', 'only water: no CO₂ at point of use'], ['Efficiency', 'more efficient energy conversion'], ['Answer', 'cleaner and more efficient']], size: 11 },
  workedH: 1.75,
  qc: 'Why does a fuel cell not run down like a battery?',
  notes: `QUICK CHECK ANSWER: the reactants are supplied continuously, so their concentrations stay constant and the e.m.f. does not fall.\nSpec 5.2.3 (g). All half-equations balanced by eq(); Ecell = 1.23 V in both media asserted.`,
}), '5.2.3 (g) Fuel cells');

// ======================= 20 PRACTICE: CELLS =======================
{
  const s = D.contentHeader('Practice: Storage and Fuel Cells', 'Specification 5.2.3 (g) • half-equations and Ecell', { tag: '5.2.3 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the half-equations at each electrode of an alkaline hydrogen fuel cell and show that Ecell = 1.23 V.',
    [['Positive', 'O₂ + 2H₂O + 4e⁻ → 4OH⁻ (+0.40 V)'], ['Negative', 'H₂ + 2OH⁻ → 2H₂O + 2e⁻ (−0.83 V)'], ['Ecell', '0.40 − (−0.83)'], ['Answer', `${(FC.alk[1] - FC.alk[0]).toFixed(2)} V`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Combine the two alkaline half-equations to give the overall equation.',
    '**2** State one difference between a storage cell and a fuel cell.',
    '**3** Give two limitations of hydrogen fuel cells.',
    '**4** Explain why a lithium-ion cell can be recharged.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why does the alkaline cell give the **same** Ecell as the acid cell?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ×2 the H₂ equation; add; cancel OH⁻ and H₂O: ${EQ['fuel overall']}. 2) Storage cells are recharged by reversing the reaction; fuel cells need a continuous supply of fuel. 3) Hydrogen is flammable and hard to store/transport; producing H₂ needs energy (often from fossil fuels); fuel cells contain expensive catalysts. 4) The cell reaction is reversible: an external current drives it backwards.\nQUICK CHECK: the overall reaction is the same, so the cell potential is the same (both half-cell potentials shift by the same amount).`);
  reg(s, 'Practice: fuel cells');
}

// ======================= 21 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.2.3 (f), (g) • limitations and fuel cells', [
  { q: 'Write the half-equations at the two electrodes of an acidic hydrogen fuel cell.', marks: 2, ms: `${EQ['H2 acid']} (1); ${EQ['O2 acid']} (1).` },
  { q: 'Calculate Ecell for the hydrogen fuel cell (E° values 0.00 V and +1.23 V).', marks: 1, ms: '1.23 V (1).' },
  { q: 'Give two limitations of hydrogen fuel cells.', marks: 2, ms: 'Any two: H₂ storage / flammable (1); H₂ production uses energy / fossil fuels (1); expensive catalysts.' },
  { q: 'Explain why a reaction predicted to be feasible by E° values may not occur.', marks: 1, ms: 'High activation energy / slow rate (or non-standard conditions) (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 22 KEY WORDS =======================
reg(D.keyWords([
  ['Half-equation', 'Shows electrons gained or lost.'],
  ['Oxidising agent', 'Gains electrons; is reduced.'],
  ['Reducing agent', 'Loses electrons; is oxidised.'],
  ['MnO₄⁻ titration', '1 MnO₄⁻ : 5 Fe²⁺; self-indicating.'],
  ['Iodine–thiosulfate', 'I₂ : 2S₂O₃²⁻; starch indicator.'],
  ['Standard conditions', '298 K, 100 kPa, 1.00 mol dm⁻³.'],
  ['E°', 'e.m.f. of a half-cell vs the SHE.'],
  ['SHE', 'H₂ (100 kPa), 1.00 mol dm⁻³ H⁺, Pt; 0.00 V.'],
  ['Salt bridge', 'KNO₃(aq); completes the circuit.'],
  ['Platinum electrode', 'Inert conductor for ion/ion or gas couples.'],
  ['Ecell', 'E(positive) − E(negative).'],
  ['More positive E°', 'Stronger oxidising agent.'],
  ['Feasible', 'E°(oxidant) > E°(reductant).'],
  ['Limitations', 'Rate; non-standard conditions.'],
  ['Storage cell', 'Rechargeable; reaction reversed.'],
  ['Fuel cell', 'Continuous fuel supply; H₂ + O₂ → H₂O.'],
], { notes: 'Cover-and-recall. Ratios come from the balanced overall equation.' }), 'Summary: key words');

// ======================= 23 FULL QUESTION =======================
reg(D.fullQuestion('A 1.20 g sample of brass (copper and zinc) is dissolved in nitric acid and made up to 250 cm³. 25.0 cm³ portions are added to excess KI(aq); the iodine formed needs a mean titre of 26.40 cm³ of 0.0500 mol dm⁻³ Na₂S₂O₃.', [
  { l: 'a', q: 'Write the ionic equation for the reaction of Cu²⁺ with I⁻.', marks: 1, ms: `${EQ['Cu I']} (1).` },
  { l: 'b', q: 'Calculate the percentage by mass of copper in the brass.', marks: 4, ms: `n(S₂O₃²⁻) = ${sci(fq.n)} (1); n(Cu²⁺) in 25.0 cm³ = ${sci(fq.n)} (1:1) (1); in 250 cm³ = ${sci(fq.nCu)}; mass = ${p3(fq.m)} g (1); ${fq.pc.toFixed(1)}% (1).` },
  { l: 'c', q: 'Explain why starch is added near the end point, and state the colour change.', marks: 2, ms: 'Added when pale yellow so the end point is sharp / starch–iodine complex forms (1); blue-black → colourless (1).' },
  { l: 'd', q: 'A cell is made from Zn²⁺/Zn (−0.76 V) and Cu²⁺/Cu (+0.34 V). Calculate Ecell and identify the negative electrode.', marks: 2, ms: `${V(Ecell('Cu²⁺/Cu', 'Zn²⁺/Zn'))} V (1); zinc (1).` },
  { l: 'e', q: 'Write the overall equation for the reaction in the cell in (d).', marks: 2, ms: `${EQ['Zn Cu']}: species (1); balanced with states (1).` },
  { l: 'f', q: 'Suggest two reasons why the measured cell voltage may differ from your answer to (d).', marks: 2, ms: 'Concentrations not 1.00 mol dm⁻³ / temperature not 298 K (1); current drawn / voltmeter resistance not high enough (1).' },
], 13, { subtitle: 'Specification 5.2.3 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 24–25 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the half-equation for the reduction of Cr₂O₇²⁻ to Cr³⁺ in acid, and combine it with Fe²⁺ → Fe³⁺ + e⁻ to give the overall equation.', marks: 3, ms: `${EQ['Cr2O7 half']} (1); Fe half-equation × 6 (1); ${EQ['Cr2O7 Fe']} (1).` },
  { n: '2', q: '25.0 cm³ of KIO₃(aq) is added to excess acidified KI. The I₂ formed needs 24.00 cm³ of 0.120 mol dm⁻³ Na₂S₂O₃. Calculate [IO₃⁻].', marks: 3, ms: `n(S₂O₃²⁻) = 2.88 × 10⁻³ (1); IO₃⁻ : S₂O₃²⁻ = 1 : 6 so n(IO₃⁻) = 4.80 × 10⁻⁴ (1); [IO₃⁻] = ${p3(0.120 * 24.00 / 1000 / 6 / 0.0250)} mol dm⁻³ (1).` },
  { n: '3', q: 'Calculate Ecell for a cell made from Fe³⁺/Fe²⁺ (+0.77 V) and Zn²⁺/Zn (−0.76 V) and write the overall equation.', marks: 3, ms: `${V(Ecell('Fe³⁺/Fe²⁺', 'Zn²⁺/Zn'))} V (1); ${EQ['Fe3 Zn']} (2).` },
  { n: '4', q: 'Use E° values (Ag⁺/Ag +0.80 V; Fe³⁺/Fe²⁺ +0.77 V) to predict whether Ag⁺ oxidises Fe²⁺, and comment on the prediction.', marks: 2, ms: `Feasible: 0.80 > 0.77 (1); Ecell only ${V(Ecell('Ag⁺/Ag', 'Fe³⁺/Fe²⁺'))} V so may not go to completion / sensitive to conditions (1).` },
  { n: '5', q: '**Extended response.** Describe how you would measure the standard electrode potential of the Fe³⁺/Fe²⁺ half-cell. Include a description of both half-cells, the conditions and the measurements.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Standard hydrogen electrode: Pt electrode, H₂ gas at 100 kPa, 1.00 mol dm⁻³ H⁺(aq).',
    'Fe³⁺/Fe²⁺ half-cell: Pt electrode in a solution containing Fe³⁺ and Fe²⁺, both 1.00 mol dm⁻³.',
    'Temperature 298 K.',
    'Salt bridge of filter paper soaked in KNO₃(aq) connecting the solutions.',
    'High-resistance voltmeter connected between the electrodes.',
    'Reading is the e.m.f.: +0.77 V; Fe³⁺/Fe²⁺ is the positive electrode.',
  ], 'Level 3 answers describe both half-cells fully with all three standard conditions and the measuring circuit.');
}
D.homework('Answer every question. Show the ratio you use in each titration.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.2.3_RedoxElectrodePotentials.pptx')).then(() => { console.log(SLIDES.join('\n')); });
