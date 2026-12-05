// build_3_1_4.js — OCR A Level Chemistry A (H432) 3.1.4 Qualitative analysis:
// test-tube tests for carbonate, sulfate, halide and ammonium ions; the sequence of tests; PAG 4.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_1_4.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, mrCheck, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.1.4',
  title: 'Qualitative analysis',
  subtitle: 'Test-tube tests for carbonate, sulfate, halide and ammonium ions, and the order to do them in',
  specRange: '3.1.4 (a)',
  paper: 'Papers 1 and 3',
  keywords: ['Carbonate', 'Sulfate', 'Halide', 'Ammonium', 'Precipitate', 'Sequence of tests'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);

// ======================= EQUATIONS (checked) =======================
eq('CO3 H+', [[1, 'CO3^2-', 'aq'], [2, 'H^+', 'aq']], [[1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('Na2CO3 HNO3', [[1, 'Na2CO3', 'aq'], [2, 'HNO3', 'aq']], [[2, 'NaNO3', 'aq'], [1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('limewater', [[1, 'Ca(OH)2', 'aq'], [1, 'CO2', 'g']], [[1, 'CaCO3', 's'], [1, 'H2O', 'l']]);
eq('Ba SO4', [[1, 'Ba^2+', 'aq'], [1, 'SO4^2-', 'aq']], [[1, 'BaSO4', 's']]);
eq('BaNO3 Na2SO4', [[1, 'Ba(NO3)2', 'aq'], [1, 'Na2SO4', 'aq']], [[1, 'BaSO4', 's'], [2, 'NaNO3', 'aq']]);
eq('Ba CO3', [[1, 'Ba^2+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'BaCO3', 's']]);
eq('Ag Cl', [[1, 'Ag^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's']]);
eq('Ag Br', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('Ag I', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('Ag2CO3', [[2, 'Ag^+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'Ag2CO3', 's']]);
eq('Ag2SO4', [[2, 'Ag^+', 'aq'], [1, 'SO4^2-', 'aq']], [[1, 'Ag2SO4', 's']]);
eq('NH4 OH', [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'NH3', 'g'], [1, 'H2O', 'l']]);
eq('NH4Cl NaOH', [[1, 'NH4Cl', 'aq'], [1, 'NaOH', 'aq']], [[1, 'NH3', 'g'], [1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('CaCO3 HCl', [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('BaCl2 K2SO4', [[1, 'BaCl2', 'aq'], [1, 'K2SO4', 'aq']], [[1, 'BaSO4', 's'], [2, 'KCl', 'aq']]);
eq('AgNO3 KI', [[1, 'AgNO3', 'aq'], [1, 'KI', 'aq']], [[1, 'AgI', 's'], [1, 'KNO3', 'aq']]);
eq('NH4 2SO4 NaOH', [[1, '(NH4)2SO4', 'aq'], [2, 'NaOH', 'aq']], [[2, 'NH3', 'g'], [1, 'Na2SO4', 'aq'], [2, 'H2O', 'l']]);

// the sequence: each test must not give a false positive for a LATER ion, so carbonate → sulfate → halide
const TESTS = [
  { ion: 'CO₃²⁻', reagent: 'dilute HNO₃', result: 'effervescence; gas turns limewater milky', falseFor: [] },
  { ion: 'SO₄²⁻', reagent: 'Ba(NO₃)₂(aq)', result: 'white precipitate (BaSO₄)', falseFor: ['CO₃²⁻'] }, // BaCO3 is also white
  { ion: 'Cl⁻ / Br⁻ / I⁻', reagent: 'AgNO₃(aq), then NH₃(aq)', result: 'white / cream / yellow precipitate', falseFor: ['CO₃²⁻', 'SO₄²⁻'] }, // Ag2CO3, Ag2SO4
];
// every ion that could interfere with a test is removed by (or tested in) an EARLIER step
TESTS.forEach((t, i) => t.falseFor.forEach(f => assert(TESTS.slice(0, i).some(e => e.ion === f), `${t.ion} test needs ${f} removed first`)));
calc('tests in sequence', TESTS.length, 3);

// calculations
mrCheck('BaSO4', 'BaSO4', 233.4); mrCheck('Na2CO3', 'Na2CO3', 106.0); mrCheck('NH4Cl', 'NH4Cl', 53.5); mrCheck('AgCl', 'AgCl', 143.4); mrCheck('(NH4)2SO4', '(NH4)2SO4', 132.1);
const mtBa = 0.0250 * 0.0500 * 233.4; calc('BaSO4 mass', +p3(mtBa), 0.292);
const vCO2 = 0.530 / 106.0 * CONST.Vm * 1000; calc('CO2 cm3', +p3(vCO2), 120);
const vNH3 = 0.535 / 53.5 * CONST.Vm * 1000; calc('NH3 cm3', +p3(vNH3), 240);
const hwNH3 = 1.321 / 132.1 * 2 * CONST.Vm * 1000; calc('HW NH3 cm3', +p3(hwNH3), 480);
const hwAg = 0.0200 * 0.0400 * 143.4; calc('HW AgCl', +p3(hwAg), 0.115);

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${EQ[key]}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
function tube(s, x, y, w, h, layers, o = {}) {
  let yy = y + h;
  layers.forEach(([col, f]) => { const hh = f * h; box(s, x + 0.03, yy - hh, w - 0.06, hh, col, null); yy -= hh; });
  if (o.ppt) for (let i = 0; i < 14; i++) ball(s, x + 0.1 + (i % 4) * (w - 0.2) / 3, y + h - 0.12 - Math.floor(i / 4) * 0.1, 0.04, o.ppt, '999999', 0.5);
  if (o.bubbles) [[0.3, 0.35], [0.55, 0.5], [0.4, 0.62], [0.65, 0.3]].forEach(([fx, fy]) => s.addShape(SH.OVAL, { x: x + fx * w - 0.04, y: y + h * fy, w: 0.08, h: 0.08, fill: { color: 'FFFFFF' }, line: { color: '7A8BA6', width: 0.75 } }));
  s.addShape(SH.ROUNDED_RECTANGLE, { x, y: y - 0.15, w, h: h + 0.15, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 }, rectRadius: w / 2 });
  if (o.label) label(s, x - 0.45, y + h + 0.05, w + 0.9, o.label, { size: o.ls || 9.5, h: 0.45, color: C.ink });
}
function flow(s, x, y, w, h, text, fill, border) {
  box(s, x, y, w, h, fill, border, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  label(s, x + 0.08, y, w - 0.16, text, { size: 10.5, h, color: C.ink });
}
const LIME = 'EEF2F5', MILKY = 'D9DDE2';

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Qualitative analysis',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy • PAG 4` },
    { icon: '?', text: 'Carbonate, sulfate, halide and ammonium tests, and why the order matters' },
    { icon: '✓', text: 'Every equation is balanced and the test sequence is checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.1.4 Qualitative analysis: (a) qualitative analysis of ions on a test-tube scale; processes and techniques needed to identify CO₃²⁻ (using H⁺), SO₄²⁻ (using Ba²⁺), halide ions (using Ag⁺ then NH₃) and NH₄⁺ (using OH⁻ and warming, with damp red litmus); the sequence of tests needed to avoid false positives. PAG 4 qualitative analysis of ions. Letters from memory: see SPEC_3_1_4.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.1.4 (a)', text: 'Carry out tests on a **test-tube scale** and record **precise observations**.' },
  { code: '3.1.4 (a)', text: 'Test for **carbonate** ions using **dilute acid** and **limewater**.' },
  { code: '3.1.4 (a)', text: 'Test for **sulfate** ions using **barium ions**.' },
  { code: '3.1.4 (a)', text: 'Test for **halide** ions using **silver nitrate** then **ammonia**.' },
  { code: '3.1.4 (a)', text: 'Test for **ammonium** ions using **NaOH**, warming and **damp red litmus**.' },
  { code: '3.1.4 (a)', text: 'Write **ionic equations** for every positive test.' },
  { code: '3.1.4 (a)', text: 'Explain the **sequence**: carbonate → sulfate → halide, avoiding **false positives**.' },
  { code: 'PAG 4', text: 'Plan and carry out tests to **identify unknown ions**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.1.4 (a) and PAG 4, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.1.4', [
  'Builds on the **halide test** (3.1.3) and **ionic equations** (2.1.2).',
  '**Observations** must be precise: "white precipitate", not "goes cloudy".',
  'The **order of tests** is a favourite exam question: explain the false positives.',
  'Assessed in practical questions and **PAG 4** (practical endorsement).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.1.3 • halides', q: 'Give the colours of AgCl, AgBr and AgI.' },
  { from: '3.1.3 • halides', q: 'Which silver halide dissolves in **dilute** ammonia?' },
  { from: '2.1.4 • acids', q: 'What forms when an acid reacts with a **carbonate**?' },
  { from: '2.1.2 • ions', q: 'Write the formulae of the **sulfate** and **ammonium** ions.' },
  { from: '2.1.2 • equations', q: 'What is a **spectator ion**?' },
  { from: 'GCSE • gases', q: 'What is the test for **carbon dioxide**?' },
], { subtitle: 'Recall from 2.1.2, 2.1.4, 3.1.3 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. White, cream, yellow.\n2. AgCl.\n3. A salt, water and carbon dioxide.\n4. SO₄²⁻ and NH₄⁺.\n5. An ion present but unchanged in the reaction.\n6. Bubble it through limewater: turns milky (cloudy).' }), 'Retrieval starter');

// ======================= 5 CARBONATE TEST =======================
reg(D.contentSlide({
  title: 'Testing for Carbonate Ions',
  subtitle: 'Specification 3.1.4 (a)',
  tag: '3.1.4 (a)', pag: 4, caption: 'add dilute acid; bubble the gas through limewater',
  draw: (s, p) => {
    tube(s, 1.4, 1.95, 0.6, 1.9, [['E8F0F8', 0.5]], { bubbles: true, label: '**sample + dilute HNO₃**\neffervescence' });
    box(s, 1.35, 1.65, 0.7, 0.22, '8D6E63', null);
    line(s, 1.7, 1.65, 1.7, 1.35, C.ink, 2); line(s, 1.7, 1.35, 4.25, 1.35, C.ink, 2); line(s, 4.25, 1.35, 4.25, 3.4, C.ink, 2);
    tube(s, 3.95, 1.95, 0.6, 1.9, [[MILKY, 0.55]], { label: '**limewater**\nturns milky' });
    [[4.25, 3.5], [4.18, 3.3], [4.32, 3.15]].forEach(([x, y]) => s.addShape(SH.OVAL, { x: x - 0.04, y, w: 0.08, h: 0.08, fill: { color: 'FFFFFF' }, line: { color: '7A8BA6', width: 0.75 } }));
    label(s, 2.2, 1.42, 2.0, 'CO₂(g)', { size: 10.5, bold: true, h: 0.26, color: C.blue });
    eqBox(s, 0.85, 4.55, 5.3, 'CO3 H+', { size: 12.5 });
    eqBox(s, 0.85, 5.1, 5.3, 'limewater', { size: 12, fill: C.cream });
  },
  head: 'Key ideas',
  lines: [
    'Add **dilute nitric acid** to the sample.',
    '**Positive result:** **effervescence** (fizzing); the gas turns **limewater milky**, so it is CO₂.',
    'Ionic equation: **CO₃²⁻(aq) + 2H⁺(aq) → CO₂(g) + H₂O(l)**.',
    'Use **nitric** acid (not HCl or H₂SO₄) so no Cl⁻ or SO₄²⁻ is added before the later tests.',
  ],
  worked: { head: 'Exam technique', q: 'Write the full equation for sodium carbonate with dilute nitric acid.',
    steps: [['Products', 'salt + CO₂ + water'], ['Salt', 'NaNO₃ (×2)'], ['Answer', EQ['Na2CO3 HNO3']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is "bubbles" a better observation than "a gas is made"?',
  notes: `QUICK CHECK ANSWER: you can SEE bubbles (effervescence); "a gas is made" is an inference, not an observation.\nSpec 3.1.4 (a): CO₃²⁻ with H⁺(aq), forming CO₂(g) detected with limewater. ${EQ['CO3 H+']}; limewater: ${EQ['limewater']}. Equations balanced in the build script. Apparatus drawing is a sketch.`,
}), '3.1.4 Carbonate test');

// ======================= 6 SULFATE TEST =======================
reg(D.contentSlide({
  title: 'Testing for Sulfate Ions',
  subtitle: 'Specification 3.1.4 (a)',
  tag: '3.1.4 (a)', pag: 4, caption: 'add Ba²⁺(aq): a white precipitate of barium sulfate shows SO₄²⁻',
  draw: (s, p) => {
    tube(s, 1.4, 1.75, 0.6, 2.0, [['F4F8FC', 0.6]], { label: '**sample**\ncolourless' });
    arrow(s, 2.25, 2.7, 3.55, 2.7, C.ink, 1.75); label(s, 2.15, 2.25, 1.5, 'add Ba(NO₃)₂(aq)', { size: 10, h: 0.26, color: C.blue });
    tube(s, 3.9, 1.75, 0.6, 2.0, [['F7F7F7', 0.3], ['F4F8FC', 0.3]], { ppt: 'FFFFFF', label: '**white precipitate**\nBaSO₄(s)' });
    eqBox(s, 0.85, 4.45, 5.3, 'Ba SO4', { size: 13 });
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, 'Carbonate also gives a **white** precipitate (BaCO₃), so remove it first.', { size: 11, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    'Add **barium nitrate** or **barium chloride** solution.',
    '**Positive result:** a **white precipitate** of **barium sulfate**.',
    'Ionic equation: **Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)**.',
    'If a halide test follows, use **Ba(NO₃)₂**, not BaCl₂, so no Cl⁻ is added.',
  ],
  worked: { head: 'Exam technique', q: 'Write the equation for barium chloride with potassium sulfate.',
    steps: [['Precipitate', 'BaSO₄(s)'], ['Other product', '2KCl(aq)'], ['Answer', EQ['BaCl2 K2SO4']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why would BaCl₂ spoil a later halide test on the same sample?',
  notes: `QUICK CHECK ANSWER: it adds Cl⁻ ions, which would give a white AgCl precipitate even if the sample had no halide.\nSpec 3.1.4 (a): SO₄²⁻ with Ba²⁺(aq). ${EQ['Ba SO4']}. Carbonate interference: ${EQ['Ba CO3']}. Equations balanced in the build script.`,
}), '3.1.4 Sulfate test');

// ======================= 7 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.1.4 (a) • carbonate and sulfate tests', [
  { q: 'Describe the test for carbonate ions and give the positive result.', marks: 2, ms: 'Add dilute (nitric) acid (1); effervescence and the gas turns limewater milky (1).' },
  { q: 'Write the ionic equation, with state symbols, for carbonate ions reacting with acid.', marks: 1, ms: `${EQ['CO3 H+']} (1).` },
  { q: 'Write the ionic equation, with state symbols, for the sulfate test.', marks: 1, ms: `${EQ['Ba SO4']} (1).` },
  { q: 'Explain why carbonate ions must be tested for and removed before testing for sulfate ions.', marks: 2, ms: 'Carbonate ions also give a white precipitate with Ba²⁺ (1); BaCO₃ would be a false positive for sulfate (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 8 HALIDE TEST =======================
reg(D.contentSlide({
  title: 'Testing for Halide Ions',
  subtitle: 'Specification 3.1.4 (a) (see also 3.1.3)',
  tag: '3.1.4 (a)', pag: 4, caption: 'AgNO₃(aq) then NH₃(aq): colour and solubility identify the halide',
  draw: (s, p) => {
    [['Cl⁻', 'AgCl: white', 'F7F7F7', 'FFFFFF'], ['Br⁻', 'AgBr: cream', 'F3E5B5', 'F3E5B5'], ['I⁻', 'AgI: yellow', 'F2D64B', 'F2D64B']].forEach(([ion, t, fill, ppt], i) => {
      tube(s, 1.2 + i * 1.8, 1.7, 0.6, 1.85, [[fill, 0.25], ['F4F8FC', 0.4]], { ppt, label: `**${ion}**\n${t}` });
    });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['AgCl', 'dissolves', 'dissolves'], ['AgBr', 'no change', 'dissolves'], ['AgI', 'no change', 'no change']];
    s.addTable([[HDR('Precipitate'), HDR('Dilute NH₃'), HDR('Concentrated NH₃')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.4, w: 5.5, colW: [1.5, 2.0, 2.0], rowH: 0.3, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Add **dilute nitric acid**, then **silver nitrate** solution: **Ag⁺(aq) + X⁻(aq) → AgX(s)**.',
    'Then add **ammonia** to confirm, because white, cream and yellow look similar.',
    'Do this test **last**: Ag⁺ also precipitates with **CO₃²⁻** (Ag₂CO₃) and, if concentrated, with **SO₄²⁻** (Ag₂SO₄).',
    'Nitric acid removes CO₃²⁻ and adds no interfering ions.',
  ],
  worked: { head: 'Exam technique', q: 'Write the full equation for silver nitrate with potassium iodide.',
    steps: [['Precipitate', 'AgI(s), yellow'], ['Other product', 'KNO₃(aq)'], ['Answer', EQ['AgNO3 KI']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Write the ionic equation for the formation of silver carbonate (a false positive).',
  notes: `QUICK CHECK ANSWER: ${EQ['Ag2CO3']}.\nSpec 3.1.4 (a): halide ions with Ag⁺(aq) followed by NH₃(aq) (also 3.1.3 (g)). Interfering precipitates: ${EQ['Ag2CO3']}; ${EQ['Ag2SO4']} (Ag₂SO₄ is only slightly soluble). Equations balanced in the build script.`,
}), '3.1.4 Halide test');

// ======================= 9 AMMONIUM TEST =======================
reg(D.contentSlide({
  title: 'Testing for Ammonium Ions',
  subtitle: 'Specification 3.1.4 (a)',
  tag: '3.1.4 (a)', pag: 4, caption: 'warm with NaOH(aq): ammonia gas turns damp red litmus paper blue',
  draw: (s, p) => {
    tube(s, 2.6, 1.95, 0.7, 2.2, [['F4F8FC', 0.45]], { label: '' });
    box(s, 2.75, 1.35, 0.4, 0.55, 'E57373', null); box(s, 2.75, 1.35, 0.4, 0.25, '5B7FD1', null);
    label(s, 3.3, 1.45, 2.6, '**damp red litmus → blue**', { size: 10.5, h: 0.3, align: 'left', color: C.blue });
    label(s, 3.5, 3.4, 2.6, 'sample + NaOH(aq)', { size: 10.5, h: 0.3, align: 'left' });
    // flame under tube
    s.addShape(SH.OVAL, { x: 2.78, y: 4.35, w: 0.34, h: 0.5, fill: { color: 'F5A742' }, line: { color: 'E57C1F', width: 1 } });
    s.addShape(SH.OVAL, { x: 2.86, y: 4.5, w: 0.18, h: 0.3, fill: { color: '5B7FD1' }, line: { color: '5B7FD1', width: 0.5 } });
    label(s, 3.3, 4.45, 2.0, 'warm gently', { size: 10.5, h: 0.3, align: 'left', color: C.red });
    [[2.85, 1.95], [2.95, 2.1], [3.05, 1.95]].forEach(([x, y]) => arrow(s, x, y + 0.25, x, y, C.grey, 1));
    eqBox(s, 0.85, 5.1, 5.3, 'NH4 OH', { size: 13 });
  },
  head: 'Key ideas',
  lines: [
    'Add **sodium hydroxide** solution and **warm gently**.',
    '**Positive result:** **ammonia** gas is given off; it turns **damp red litmus paper blue**.',
    'Ionic equation: **NH₄⁺(aq) + OH⁻(aq) → NH₃(g) + H₂O(l)**.',
    'The litmus must be **damp**: ammonia dissolves in the water to form OH⁻ ions.',
  ],
  worked: { head: 'Exam technique', q: 'Write the full equation for ammonium chloride with sodium hydroxide.',
    steps: [['Gas', 'NH₃(g)'], ['Other products', 'NaCl(aq) + H₂O(l)'], ['Answer', EQ['NH4Cl NaOH']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why must the litmus paper be damp?',
  notes: `QUICK CHECK ANSWER: ammonia must dissolve in water to release OH⁻ ions, which make the indicator turn blue.\nSpec 3.1.4 (a): NH₄⁺ with OH⁻(aq) and warming, forming NH₃(g) detected with damp red litmus. ${EQ['NH4 OH']}. Equations balanced in the build script. Apparatus drawing is a sketch; hold the litmus at the mouth of the tube, not touching it.`,
}), '3.1.4 Ammonium test');

// ======================= 10 PRACTICE: OBSERVATIONS =======================
{
  const s = D.contentHeader('Practice: Interpreting Observations', 'Specification 3.1.4 (a) • observation → ion → ionic equation', { tag: '3.1.4 (a)', pag: 4 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A white solid fizzes with dilute HNO₃ and the gas turns limewater milky. Its solution gives a yellow precipitate with AgNO₃. Identify the ions.',
    [['Fizzing', 'CO₂ given off: CO₃²⁻ present'], ['Equation', EQ['CO3 H+']], ['Yellow ppt', 'AgI: I⁻ present'], ['Equation', EQ['Ag I']], ['Answer', 'carbonate and iodide ions']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Warming a solution with NaOH(aq) gives a gas that turns damp red litmus blue. Which ion is present? Write the ionic equation.',
    '**2** A solution gives a white precipitate with Ba(NO₃)₂(aq) and no fizzing with acid. Which ion is present?',
    '**3** A cream precipitate forms with AgNO₃(aq). What do you add to confirm, and what is seen?',
    '**4** Name a compound that gives a positive result in both test 1 and test 2.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Is "turns milky" an **observation** or an **inference**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) NH₄⁺; ${EQ['NH4 OH']}. 2) SO₄²⁻ (no carbonate, so the white precipitate is BaSO₄). 3) Concentrated ammonia: the precipitate dissolves (AgBr); it does not dissolve in dilute NH₃. 4) Ammonium sulfate, (NH₄)₂SO₄.\nQUICK CHECK: an observation.\nEquations balanced in the build script.`);
  reg(s, 'Practice: observations');
}

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.1.4 (a) • halide and ammonium tests', [
  { q: 'Describe the test for ammonium ions, including the positive result.', marks: 3, ms: 'Add NaOH(aq) and warm (1); gas given off turns damp red litmus (1); blue (1).' },
  { q: 'Write the ionic equation, with state symbols, for the ammonium test.', marks: 1, ms: `${EQ['NH4 OH']} (1).` },
  { q: 'A solution gives a white precipitate with AgNO₃(aq). State how you would confirm the ion is chloride.', marks: 2, ms: 'Add dilute ammonia (1); precipitate dissolves (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 SEQUENCE OF TESTS =======================
reg(D.contentSlide({
  title: 'The Sequence of Tests',
  subtitle: 'Specification 3.1.4 (a)',
  tag: '3.1.4 (a)', pag: 4, caption: 'test an unknown solution for anions in this order to avoid false positives',
  draw: (s, p) => {
    const y0 = 1.5, hh = 0.85, gap = 0.4;
    TESTS.forEach((t, i) => {
      const y = y0 + i * (hh + gap);
      flow(s, 0.85, y, 2.5, hh, `**${i + 1}. ${t.ion}**\n${t.reagent}`, i === 0 ? 'E8F5E9' : i === 1 ? 'E3F2FD' : 'F3E5F5', C.line);
      label(s, 3.5, y, 2.7, t.result, { size: 10, h: hh, align: 'left', color: C.ink });
      if (i < TESTS.length - 1) arrow(s, 2.1, y + hh, 2.1, y + hh + gap, C.ink, 1.75);
    });
    box(s, 0.75, 5.15, 5.5, 0.5, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.15, 5.3, 'Ammonium (NH₄⁺, a cation) is tested **separately** with NaOH.', { size: 10.5, h: 0.5 });
  },
  head: 'Key ideas',
  lines: [
    '**1 Carbonate first:** add dilute HNO₃ **until fizzing stops**, which also **removes** CO₃²⁻.',
    '**2 Sulfate next:** add Ba(NO₃)₂. BaCO₃ would be a false positive, but carbonate is gone.',
    '**3 Halide last:** add AgNO₃. Ag₂CO₃ and Ag₂SO₄ could form, so CO₃²⁻ and SO₄²⁻ are dealt with first.',
    'Use **nitrate** reagents and **nitric** acid: they add **no** ions that are being tested for.',
  ],
  worked: { head: 'Exam technique', q: 'If a white precipitate forms with Ba(NO₃)₂, what do you do before the halide test?',
    steps: [['Problem', 'SO₄²⁻ could precipitate as Ag₂SO₄'], ['Fix', 'filter off BaSO₄ (or use a fresh sample with excess Ba(NO₃)₂)'], ['Answer', 'then add AgNO₃ to the filtrate']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is excess dilute nitric acid added in step 1?',
  notes: 'QUICK CHECK ANSWER: to react with and remove all carbonate ions so they cannot give false positives in the sulfate (BaCO₃) or halide (Ag₂CO₃) tests.\nSpec 3.1.4 (a): the sequence of tests needed to avoid false positives. The build script checks that every interfering ion for each test is dealt with in an EARLIER step (carbonate → sulfate → halide).',
}), '3.1.4 Sequence of tests');

// ======================= 13 PRACTICE: IDENTIFY THE SALTS =======================
{
  const s = D.contentHeader('Practice: Identifying Unknown Salts', 'Specification 3.1.4 (a) • PAG 4 • use the results table', { tag: '3.1.4 (a)', pag: 4 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['A', 'no change', 'no change', 'cream ppt; dissolves in conc. NH₃', 'no change'],
    ['B', 'fizzes; limewater milky', '(carbonate removed)', 'no change', 'no change'],
    ['C', 'no change', 'white ppt', 'no change (after filtering)', 'gas turns damp red litmus blue'],
    ['D', 'no change', 'no change', 'white ppt; dissolves in dilute NH₃', 'gas turns damp red litmus blue'],
  ];
  s.addTable([[HDR('Salt'), HDR('Dilute HNO₃'), HDR('Ba(NO₃)₂(aq)'), HDR('AgNO₃(aq) then NH₃(aq)'), HDR('NaOH(aq), warm')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [0.8, 2.5, 2.2, 3.73, 3.2], rowH: 0.5, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 0.45, 4.05, 12.43, 2.15, 'Your turn', [
    '**1** Identify the anion in each of A, B, C and D. **2** Which salts contain ammonium ions? **3** Suggest a formula for each salt, given that A and B are sodium salts.',
    '**4** Write ionic equations for the positive tests on salt C.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why was salt C **filtered** before the silver nitrate test?');
  D.notes(s, `YOUR TURN ANSWERS: 1) A Br⁻; B CO₃²⁻; C SO₄²⁻; D Cl⁻. 2) C and D. 3) A NaBr; B Na₂CO₃; C (NH₄)₂SO₄; D NH₄Cl. 4) ${EQ['Ba SO4']}; ${EQ['NH4 OH']}.\nQUICK CHECK: to remove BaSO₄ and leave excess Ba²⁺ in solution, so sulfate cannot precipitate as Ag₂SO₄.\nResults table written to match the sequence checked in the build script.`);
  reg(s, 'Practice: unknown salts');
}

// ======================= 14 PAG 4 PRACTICAL =======================
reg(D.contentSlide({
  title: 'PAG 4: Carrying Out the Tests Well',
  subtitle: 'Specification 3.1.4 (a) • practical skills',
  tag: 'PAG 4', pag: 4, caption: 'test-tube scale: small volumes, one reagent at a time, record exactly what you see',
  draw: (s, p) => {
    const steps = [
      ['1', 'About **1 cm³** of sample solution in a clean test tube.'],
      ['2', 'Add reagents **dropwise** with a dropping pipette; then in **excess** if needed.'],
      ['3', 'Use **fresh portions** of the sample for separate tests, or **filter** between steps.'],
      ['4', 'Record **observations**: colour, precipitate, effervescence, smell (waft).'],
      ['5', 'Run a **control** (a known solution) if a result is unclear.'],
    ];
    steps.forEach(([n, t], i) => {
      const y = 1.5 + i * 0.82;
      ball(s, 1.05, y + 0.3, 0.22, C.blue, C.blue); label(s, 0.83, y + 0.17, 0.44, `**${n}**`, { size: 12, h: 0.26, color: C.white });
      label(s, 1.45, y, 4.75, t, { size: 11, h: 0.6, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Precise observations:** "white precipitate", "effervescence", "colourless solution": not "it reacted".',
    '**Hazards:** AgNO₃ stains skin and is an irritant; Ba²⁺ is **toxic**; NaOH is **corrosive**; ammonia is an irritant: wear eye protection, warm gently.',
    '**False positives:** check the order of tests and use nitrate reagents.',
    'Report both the **observation** and the **conclusion** (ion identified).',
  ],
  worked: { head: 'Exam technique', q: 'A student adds HCl to test for carbonate, then tests for halides. What is wrong?',
    steps: [['Problem', 'HCl adds Cl⁻ ions'], ['Effect', 'white AgCl forms whatever the sample'], ['Answer', 'use dilute HNO₃ instead']], size: 11 },
  workedH: 1.75,
  qc: 'Give one hazard of barium nitrate solution and one precaution.',
  notes: 'QUICK CHECK ANSWER: barium compounds are toxic (harmful if swallowed); wear gloves/eye protection, use small volumes and wash hands.\nPAG 4: qualitative analysis of ions. Hazards summarised from typical CLEAPSS guidance; always check the current hazcards for the concentrations used.',
}), 'PAG 4 practical');

// ======================= 15 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.1.4 (a) • the sequence of tests', [
  { q: 'State the order in which you should test a solution for carbonate, halide and sulfate ions.', marks: 1, ms: 'Carbonate, then sulfate, then halide (1).' },
  { q: 'Explain why the sulfate test must come before the halide test.', marks: 2, ms: 'Ag⁺ can form a precipitate with SO₄²⁻ (Ag₂SO₄) (1); this would be a false positive for halide (1).' },
  { q: 'Explain why barium nitrate rather than barium chloride is used in the sulfate test.', marks: 2, ms: 'BaCl₂ adds Cl⁻ ions (1); these would give a white precipitate in the later halide test (1).' },
  { q: 'Suggest one hazard in these tests.', marks: 1, ms: 'Ba²⁺ toxic / NaOH corrosive / AgNO₃ irritant or stains / NH₃ irritant (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 16 SUMMARY TABLE =======================
{
  const s = D.contentHeader('Summary: Tests for Ions', 'Specification 3.1.4 (a) • learn reagent, positive result and ionic equation', { tag: 'Summary', pag: 4 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['CO₃²⁻', 'dilute HNO₃; gas into limewater', 'effervescence; limewater milky', EQ['CO3 H+']],
    ['SO₄²⁻', 'Ba(NO₃)₂(aq) or BaCl₂(aq)', 'white precipitate', EQ['Ba SO4']],
    ['Cl⁻', 'AgNO₃(aq), then dilute NH₃', 'white ppt; dissolves', EQ['Ag Cl']],
    ['Br⁻', 'AgNO₃(aq), then conc. NH₃', 'cream ppt; dissolves in conc.', EQ['Ag Br']],
    ['I⁻', 'AgNO₃(aq), then conc. NH₃', 'yellow ppt; insoluble', EQ['Ag I']],
    ['NH₄⁺', 'NaOH(aq), warm; damp red litmus', 'litmus turns blue', EQ['NH4 OH']],
  ];
  s.addTable([[HDR('Ion'), HDR('Reagent'), HDR('Positive result'), HDR('Ionic equation')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: j === 0 ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [1.0, 3.3, 3.2, 4.93], rowH: 0.62, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Which **two** tests involve a **gas**, and how is each gas identified?');
  D.notes(s, 'QUICK CHECK ANSWER: carbonate (CO₂, limewater milky) and ammonium (NH₃, damp red litmus turns blue).\nAll ionic equations balanced in the build script.');
  reg(s, 'Summary: tests for ions');
}

// ======================= 17 KEY WORDS =======================
reg(D.keyWords([
  ['Qualitative analysis', 'Identifying which ions are present.'],
  ['Test-tube scale', 'Small volumes, about 1 cm³.'],
  ['Observation', 'What you see: colour, ppt, fizzing.'],
  ['Inference', 'What you conclude from an observation.'],
  ['Effervescence', 'Fizzing: a gas is given off.'],
  ['Limewater', 'Ca(OH)₂(aq): turns milky with CO₂.'],
  ['Precipitate', 'Insoluble solid formed in a solution.'],
  ['Barium sulfate', 'White precipitate: positive SO₄²⁻ test.'],
  ['Silver halide', 'AgCl white, AgBr cream, AgI yellow.'],
  ['Ammonia solution', 'Confirms which silver halide.'],
  ['Ammonium ion', 'NH₄⁺: gives NH₃ with warm NaOH.'],
  ['Damp red litmus', 'Turns blue with ammonia.'],
  ['False positive', 'Positive result caused by another ion.'],
  ['Sequence of tests', 'Carbonate → sulfate → halide.'],
  ['Nitrate reagents', 'Add no interfering ions.'],
  ['Spectator ion', 'Left out of the ionic equation.'],
], { notes: 'Cover-and-recall. Exam answers: reagent + observation + conclusion, with an ionic equation.' }), 'Summary: key words');

// ======================= 18 FULL QUESTION =======================
reg(D.fullQuestion('A student is given a white solid, X. X dissolves in water. It is known to be one of NH₄Cl, Na₂CO₃, (NH₄)₂SO₄ or NaBr.', [
  { l: 'a', q: 'Describe a test that shows whether X contains ammonium ions. Give the positive result.', marks: 2, ms: 'Warm with NaOH(aq) (1); gas turns damp red litmus blue (1).' },
  { l: 'b', q: 'X gives a positive ammonium test. Describe how the student could tell which ammonium salt X is.', marks: 3, ms: 'Add Ba(NO₃)₂ or BaCl₂ to a fresh sample (1); white precipitate shows (NH₄)₂SO₄ (1); otherwise AgNO₃ gives white ppt soluble in dilute NH₃: NH₄Cl (1).' },
  { l: 'c', q: 'Write the ionic equation, with state symbols, for the positive sulfate test.', marks: 1, ms: `${EQ['Ba SO4']} (1).` },
  { l: 'd', q: 'Explain why the student should use dilute nitric acid, not hydrochloric acid, in the carbonate test.', marks: 2, ms: 'HCl adds Cl⁻ ions (1); these would give a false positive (white AgCl) in a later halide test (1).' },
  { l: 'e', q: `0.535 g of NH₄Cl is warmed with excess NaOH(aq). Calculate the volume of NH₃ formed, in cm³ at RTP.`, marks: 3, ms: `n(NH₄Cl) = 0.535 ÷ 53.5 = 0.0100 mol (1); n(NH₃) = 0.0100 mol (1); V = 0.0100 × 24.0 × 1000 = ${p3(vNH3)} cm³ (1).` },
  { l: 'f', q: 'Write the full equation for ammonium sulfate with sodium hydroxide.', marks: 2, ms: `Correct products NH₃, Na₂SO₄, H₂O (1); balanced: ${EQ['NH4 2SO4 NaOH']} (1).` },
], 13, { subtitle: 'Specification 3.1.4 (a) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 19–20 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Describe the test for sulfate ions and write the ionic equation.', marks: 2, ms: `Add Ba²⁺(aq), white precipitate (1); ${EQ['Ba SO4']} (1).` },
  { n: '2', q: 'Calculate the volume of CO₂ (cm³, RTP) given off when 0.530 g of Na₂CO₃ reacts with excess dilute nitric acid.', marks: 3, ms: `n(Na₂CO₃) = 0.530 ÷ 106.0 = 0.00500 mol (1); n(CO₂) = 0.00500 mol (1); V = ${p3(vCO2)} cm³ (1).` },
  { n: '3', q: 'Calculate the mass of BaSO₄ formed when excess Ba(NO₃)₂ is added to 25.0 cm³ of 0.0500 mol dm⁻³ Na₂SO₄.', marks: 3, ms: `n(SO₄²⁻) = 0.0250 × 0.0500 = 1.25 × 10⁻³ mol (1); n(BaSO₄) = same (1); mass = × 233.4 = ${p3(mtBa)} g (1).` },
  { n: '4', q: 'Give the observations and conclusions when AgNO₃(aq) and then dilute ammonia are added to a solution of KBr.', marks: 3, ms: 'Cream precipitate (1); does not dissolve in dilute NH₃ (1); bromide ion present (dissolves only in concentrated NH₃) (1).' },
  { n: '5', q: '**Extended response.** A solution may contain carbonate, sulfate and chloride ions. Describe a plan to test for all three, explaining the order and how false positives are avoided.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    '1: add dilute HNO₃ until fizzing stops; gas turns limewater milky: CO₃²⁻ present; carbonate removed.',
    '2: add excess Ba(NO₃)₂(aq): white precipitate of BaSO₄: SO₄²⁻ present; filter.',
    '3: add AgNO₃(aq) to the filtrate: white precipitate soluble in dilute NH₃: Cl⁻ present.',
    'Order avoids false positives: BaCO₃ (white) in step 2; Ag₂CO₃ and Ag₂SO₄ in step 3.',
    'Use nitric acid and nitrate reagents: no Cl⁻ or SO₄²⁻ added.',
    `Ionic equations, e.g. ${EQ['CO3 H+']}; ${EQ['Ba SO4']}; ${EQ['Ag Cl']}.`,
  ], 'Level 3 answers give all three tests in the correct order with results AND explain each false positive AND justify the choice of nitrate reagents.');
}
D.homework('Answer every question. Give observations, not just conclusions.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.1.4_QualitativeAnalysis.pptx')).then(() => { console.log(SLIDES.join('\n')); });
