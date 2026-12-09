// build_4_1_2.js — OCR A Level Chemistry A (H432) 4.1.2 Alkanes:
// σ-bonds and free rotation; tetrahedral shape; boiling points (chain length, branching); low reactivity;
// complete and incomplete combustion; radical substitution (initiation, propagation, termination) and its limitations.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_1_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, mrCheck, eq, EQ, draw, molFormula, chain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.1.2',
  title: 'Alkanes',
  subtitle: 'σ-bonds, shape, boiling points, combustion and radical substitution',
  specRange: '4.1.2 (a)–(g)',
  paper: 'Papers 2 and 3',
  keywords: ['σ-bond', 'Tetrahedral', 'London forces', 'Combustion', 'Radical substitution', 'Propagation'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { ball, whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const half = k => { EQ[k] = EQ[k].replace(/(^|\s)(\d*)\.5(?=\S)/g, (m, a, b) => `${a}${b === '0' || b === '' ? '' : b}½`); return EQ[k]; };
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');
const rad = s => s.replace(/Cl(?![₂a-z])/g, 'Cl').replace(/•/g, '•');

// ======================= DATA (checked) =======================
const BP = [[1, -162], [2, -89], [3, -42], [4, -1], [5, 36], [6, 69], [7, 98], [8, 126], [9, 151], [10, 174]]; // straight-chain alkanes, °C
for (let i = 1; i < BP.length; i++) assert(BP[i][1] > BP[i - 1][1]);
const STEM = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
const ISO5 = [['pentane', chain(5), 36], ['2-methylbutane', chain(4, { subs: [[2, 'C']] }), 28], ['2,2-dimethylpropane', { at: [['C', 0.9, 0.9], ['C', 0, 0.9], ['C', 1.8, 0.9], ['C', 0.9, 0], ['C', 0.9, 1.8]], bd: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, 10]];
ISO5.forEach(([n, m]) => assert.strictEqual(molFormula(m), 'C5H12', n));
assert(ISO5[0][2] > ISO5[1][2] && ISO5[1][2] > ISO5[2][2]);
calc('hexane vs 2,2-dimethylbutane', 69 - 50, 19);
// low reactivity data
const BEc = { 'C–C': 347, 'C–H': 413 }, EN = { C: 2.5, H: 2.1 }; calc('C–H ΔEN', +(EN.C - EN.H).toFixed(1), 0.4);
// combustion equations
eq('CH4 complete', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('C3H8 complete', [[1, 'C3H8', 'g'], [5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('C8H18 complete', [[1, 'C8H18', 'l'], [12.5, 'O2', 'g']], [[8, 'CO2', 'g'], [9, 'H2O', 'l']]); half('C8H18 complete');
eq('C8H18 x2', [[2, 'C8H18', 'l'], [25, 'O2', 'g']], [[16, 'CO2', 'g'], [18, 'H2O', 'l']]);
eq('CH4 CO', [[1, 'CH4', 'g'], [1.5, 'O2', 'g']], [[1, 'CO', 'g'], [2, 'H2O', 'l']]); half('CH4 CO');
eq('CH4 C', [[1, 'CH4', 'g'], [1, 'O2', 'g']], [[1, 'C', 's'], [2, 'H2O', 'l']]);
eq('C3H8 CO', [[1, 'C3H8', 'g'], [3.5, 'O2', 'g']], [[3, 'CO', 'g'], [4, 'H2O', 'l']]); half('C3H8 CO');
eq('C6H14 complete', [[1, 'C6H14', 'l'], [9.5, 'O2', 'g']], [[6, 'CO2', 'g'], [7, 'H2O', 'l']]); half('C6H14 complete');
eq('C6H14 CO', [[1, 'C6H14', 'l'], [6.5, 'O2', 'g']], [[6, 'CO', 'g'], [7, 'H2O', 'l']]); half('C6H14 CO');
eq('C2H6 complete', [[1, 'C2H6', 'g'], [3.5, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'l']]); half('C2H6 complete');
assert(EQ['C8H18 complete'].includes('12½O₂'), EQ['C8H18 complete']); assert(EQ['CH4 CO'].includes('1½O₂'), EQ['CH4 CO']);
// mass of CO2 from 1.00 kg of octane
mrCheck('C8H18', 'C8H18', 114.0); mrCheck('CO2', 'CO2', 44.0); mrCheck('C3H8', 'C3H8', 44.0); mrCheck('CH4', 'CH4', 16.0);
const nOct = 1000 / 114.0, mCO2 = nOct * 8 * 44.0; calc('CO2 from octane kg', +p3(mCO2 / 1000), 3.09);
const vO2 = 5 * 24.0; calc('O2 for 1 mol propane dm3', vO2, 120);
const mCO2meth = 8.00 / 16.0 * 44.0; calc('CO2 from 8 g methane', mCO2meth, 22.0);
// radical substitution steps (atoms balanced; radicals written with •)
const STEP = (key, lhs, rhs, show) => { eq(key, lhs, rhs, { noStates: true }); EQ[key] = show; return show; };
STEP('init', [[1, 'Cl2']], [[2, 'Cl']], 'Cl₂ → 2Cl•');
STEP('prop1', [[1, 'CH4'], [1, 'Cl']], [[1, 'CH3'], [1, 'HCl']], 'CH₄ + Cl• → •CH₃ + HCl');
STEP('prop2', [[1, 'CH3'], [1, 'Cl2']], [[1, 'CH3Cl'], [1, 'Cl']], '•CH₃ + Cl₂ → CH₃Cl + Cl•');
STEP('term1', [[2, 'Cl']], [[1, 'Cl2']], 'Cl• + Cl• → Cl₂');
STEP('term2', [[1, 'CH3'], [1, 'Cl']], [[1, 'CH3Cl']], '•CH₃ + Cl• → CH₃Cl');
STEP('term3', [[2, 'CH3']], [[1, 'C2H6']], '•CH₃ + •CH₃ → C₂H₆');
eq('overall', [[1, 'CH4', 'g'], [1, 'Cl2', 'g']], [[1, 'CH3Cl', 'g'], [1, 'HCl', 'g']]);
// propagation steps add up to the overall equation (radicals cancel)
{
  const net = {}; const add = (side, k) => side.forEach(([n, f]) => { net[f] = (net[f] || 0) + k * n; });
  add([[1, 'CH4'], [1, 'Cl']], -1); add([[1, 'CH3'], [1, 'HCl']], 1); add([[1, 'CH3'], [1, 'Cl2']], -1); add([[1, 'CH3Cl'], [1, 'Cl']], 1);
  Object.keys(net).forEach(k => { if (!net[k]) delete net[k]; }); assert.deepStrictEqual(net, { CH4: -1, HCl: 1, Cl2: -1, CH3Cl: 1 });
}
// bromination of ethane
STEP('Br init', [[1, 'Br2']], [[2, 'Br']], 'Br₂ → 2Br•');
STEP('Br p1', [[1, 'C2H6'], [1, 'Br']], [[1, 'C2H5'], [1, 'HBr']], 'C₂H₆ + Br• → •C₂H₅ + HBr');
STEP('Br p2', [[1, 'C2H5'], [1, 'Br2']], [[1, 'C2H5Br'], [1, 'Br']], '•C₂H₅ + Br₂ → C₂H₅Br + Br•');
STEP('Br t1', [[2, 'Br']], [[1, 'Br2']], 'Br• + Br• → Br₂');
STEP('Br t2', [[1, 'C2H5'], [1, 'Br']], [[1, 'C2H5Br']], '•C₂H₅ + Br• → C₂H₅Br');
STEP('Br t3', [[2, 'C2H5']], [[1, 'C4H10']], '•C₂H₅ + •C₂H₅ → C₄H₁₀');
// further substitution
STEP('further1', [[1, 'CH3Cl'], [1, 'Cl']], [[1, 'CH2Cl'], [1, 'HCl']], 'CH₃Cl + Cl• → •CH₂Cl + HCl');
STEP('further2', [[1, 'CH2Cl'], [1, 'Cl2']], [[1, 'CH2Cl2'], [1, 'Cl']], '•CH₂Cl + Cl₂ → CH₂Cl₂ + Cl•');
eq('CCl4 overall', [[1, 'CH4', 'g'], [4, 'Cl2', 'g']], [[1, 'CCl4', 'l'], [4, 'HCl', 'g']]);
const bp1 = chain(3, { subs: [[1, 'Br']] }), bp2 = chain(3, { subs: [[2, 'Br']] });
assert.strictEqual(molFormula(bp1), 'C3H7Br'); assert.strictEqual(molFormula(bp2), 'C3H7Br');

// ======================= local drawing =======================
function wedge(s, x1, y1, x2, y2, col = C.ink) { const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; for (let k = -5; k <= 5; k++) line(s, x1, y1, x2 + nx * 0.075 * k / 5, y2 + ny * 0.075 * k / 5, col, 1.25); }
function dash(s, x1, y1, x2, y2, col = C.ink) { const n = 7; for (let k = 1; k <= n; k++) { const t = k / (n + 1), w = 0.02 + 0.06 * t, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; line(s, x - nx * w, y - ny * w, x + nx * w, y + ny * w, col, 1.25); } }
function stepBox(s, x, y, w, head, keys, col) {
  label(s, x, y, w, `**${head}**`, { size: 11.5, h: 0.3, align: 'left', color: col });
  keys.forEach((k, i) => { box(s, x, y + 0.32 + i * 0.44, w, 0.38, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, x + 0.1, y + 0.32 + i * 0.44, w - 0.2, `**${EQ[k]}**`, { size: 11.5, h: 0.38, color: C.ink }); });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Alkanes',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'σ', text: 'σ-bonds, shape, boiling points, combustion and the radical substitution mechanism' },
    { icon: '✓', text: 'Every equation and mechanism step is balanced, and the propagation steps are checked to add up' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.1.2 Alkanes: (a) σ-bonds and free rotation; (b) tetrahedral shape and 109.5°; (c) boiling points: chain length and branching (London forces); (d) low reactivity: high bond enthalpy, very low polarity; (e) complete and incomplete combustion; (f) radical substitution with Cl₂/Br₂ in UV: initiation, propagation, termination; (g) limitations: further substitution and substitution at different positions. Letters from memory: see SPEC_4_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.1.2 (a)', text: 'Describe **σ-bonds** and explain **free rotation**.' },
  { code: '4.1.2 (b)', text: 'Explain the **tetrahedral** shape and **109.5°** angle.' },
  { code: '4.1.2 (c)', text: 'Explain boiling points: **chain length** and **branching**.' },
  { code: '4.1.2 (d)', text: 'Explain why alkanes have **low reactivity**.' },
  { code: '4.1.2 (e)', text: 'Write equations for **complete** and **incomplete combustion**.' },
  { code: '4.1.2 (e)', text: 'Explain the dangers of **carbon monoxide**.' },
  { code: '4.1.2 (f)', text: 'Write the **radical substitution** mechanism: initiation, propagation, termination.' },
  { code: '4.1.2 (g)', text: 'Explain the **limitations** of radical substitution in synthesis.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.1.2 (a)–(g), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.1.2', [
  'Uses **shapes** and **London forces** (2.2.2) and **bond enthalpies** (3.2.1).',
  'Uses **radicals** and **homolytic fission** from 4.1.1.',
  'Haloalkanes made here react further in 4.2.2; ozone-depleting radicals are in 4.2.2 too.',
  'Exam errors: radicals without **dots**; propagation steps that do not **regenerate** the radical.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.1 • fission', q: 'What is **homolytic fission**?' },
  { from: '4.1.1 • radicals', q: 'Define a **radical**.' },
  { from: '2.2.2 A • shapes', q: 'Give the shape and bond angle of **methane**.' },
  { from: '2.2.2 B • forces', q: 'Name the intermolecular force between **alkane** molecules.' },
  { from: '3.2.1 B • bonds', q: 'Give the average bond enthalpy of C–H (kJ mol⁻¹, data: 413).' },
  { from: 'GCSE • fuels', q: 'Name the products of **complete combustion** of a hydrocarbon.' },
], { subtitle: 'Recall from 2.2.2, 3.2.1, 4.1.1 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. A bond breaks with each atom taking one electron.\n2. A species with an unpaired electron.\n3. Tetrahedral, 109.5°.\n4. London forces (induced dipole–dipole).\n5. 413 kJ mol⁻¹: a strong bond.\n6. Carbon dioxide and water.' }), 'Retrieval starter');

// ======================= 5 σ-BONDS =======================
reg(D.contentSlide({
  title: 'σ-Bonds in Alkanes',
  subtitle: 'Specification 4.1.2 (a)',
  tag: '4.1.2 (a)', caption: 'a σ-bond: orbitals overlap directly between the two nuclei',
  draw: (s, p) => {
    const lobe = (x, y, w, h, col) => s.addShape(SH.OVAL, { x: x - w / 2, y: y - h / 2, w, h, fill: { color: col, transparency: 35 }, line: { color: C.ink, width: 1 } });
    label(s, 0.85, 1.5, 5.3, '**C–H**: sp³ orbital of C overlaps the 1s orbital of H', { size: 10.5, h: 0.28, align: 'left' });
    lobe(2.35, 2.35, 1.6, 0.8, 'C9B8E6'); lobe(3.45, 2.35, 0.8, 0.8, 'F7C9C9');
    ball(s, 1.85, 2.35, 0.06, C.ink, C.ink); ball(s, 3.55, 2.35, 0.06, C.ink, C.ink);
    label(s, 1.55, 2.6, 0.6, 'C', { size: 11, h: 0.26, bold: true }); label(s, 3.3, 2.6, 0.6, 'H', { size: 11, h: 0.26, bold: true });
    s.addShape(SH.OVAL, { x: 2.9, y: 2.1, w: 0.4, h: 0.5, fill: { color: C.red, transparency: 40 }, line: { color: C.red, width: 1 } });
    label(s, 3.95, 2.2, 2.2, 'overlap between nuclei', { size: 10, h: 0.3, color: C.red, align: 'left' });
    label(s, 0.85, 3.2, 5.3, '**C–C**: free rotation about the σ-bond (ethane)', { size: 10.5, h: 0.28, align: 'left' });
    line(s, 2.3, 4.15, 3.7, 4.15, C.ink, 2.5); ball(s, 2.3, 4.15, 0.2, '4A4A4A', '222222'); ball(s, 3.7, 4.15, 0.2, '4A4A4A', '222222');
    [[1.9, 3.75], [1.9, 4.55], [1.75, 4.15]].forEach(([x, y]) => { line(s, 2.3, 4.15, x, y, C.ink, 1.5); ball(s, x, y, 0.11, C.white, '6B7385'); });
    [[4.1, 3.75], [4.1, 4.55], [4.25, 4.15]].forEach(([x, y]) => { line(s, 3.7, 4.15, x, y, C.ink, 1.5); ball(s, x, y, 0.11, C.white, '6B7385'); });
    s.addShape(SH.ARC || SH.OVAL, { x: 2.75, y: 3.7, w: 0.5, h: 0.9, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.green, width: 1.5 } });
    label(s, 2.4, 4.6, 1.2, 'rotation', { size: 10, h: 0.26, color: C.green });
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, 'Every bond in an alkane is a **σ-bond**: alkanes are **saturated**.', { size: 11, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    'Alkanes are **saturated hydrocarbons**: only **C–C** and **C–H single bonds**.',
    'Each single bond is a **σ-bond**: formed by **direct overlap** of orbitals **between** the bonding nuclei.',
    'The electron density lies on the line joining the nuclei.',
    'Atoms can **rotate freely** around a σ-bond (no change in overlap).',
  ],
  worked: { head: 'Exam technique', q: 'Describe how a σ-bond forms.',
    steps: [['Orbitals', 'one orbital from each atom'], ['Overlap', 'directly, end-on, between the nuclei'], ['Answer', 'shared pair of electrons on the internuclear axis']], size: 11 },
  workedH: 1.75,
  qc: 'Why can the two CH₃ groups in ethane rotate?',
  notes: 'QUICK CHECK ANSWER: the C–C σ-bond overlap is symmetrical about the bond axis, so rotation does not break or weaken it.\nSpec 4.1.2 (a): alkanes as saturated hydrocarbons containing single C–C and C–H bonds as σ-bonds (overlap of orbitals directly between bonding atoms); free rotation of the σ-bond. Orbital sketch is qualitative (sp³ hybridisation not required by name).',
}), '4.1.2 (a) σ-bonds');

// ======================= 6 SHAPE =======================
reg(D.contentSlide({
  title: 'The Shape of Alkanes',
  subtitle: 'Specification 4.1.2 (b)',
  tag: '4.1.2 (b)', caption: 'methane: wedge = towards you, dash = away from you',
  draw: (s, p) => {
    const cx = 2.0, cy = 2.9;
    label(s, cx - 0.25, cy - 0.15, 0.5, '**C**', { size: 16, h: 0.32 });
    line(s, cx, cy - 0.22, cx, cy - 1.1, C.ink, 2); label(s, cx - 0.2, cy - 1.42, 0.4, '**H**', { size: 14, h: 0.3 });
    line(s, cx - 0.2, cy + 0.12, cx - 0.95, cy + 0.6, C.ink, 2); label(s, cx - 1.2, cy + 0.55, 0.4, '**H**', { size: 14, h: 0.3 });
    wedge(s, cx + 0.18, cy + 0.12, cx + 0.95, cy + 0.65); label(s, cx + 0.92, cy + 0.6, 0.4, '**H**', { size: 14, h: 0.3 });
    dash(s, cx + 0.15, cy + 0.02, cx + 0.95, cy - 0.15); label(s, cx + 0.95, cy - 0.32, 0.4, '**H**', { size: 14, h: 0.3 });
    label(s, cx - 1.2, 4.0, 2.4, '**109.5°** • tetrahedral', { size: 12, h: 0.3 });
    // propane skeletal + note
    skeletal(s, 4.0, 2.9, 0.55, chain(3));
    label(s, 3.6, 3.25, 2.5, 'propane: each C is tetrahedral,\nso chains are **zig-zag**', { size: 10.5, h: 0.5 });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '4 bonding pairs, 0 lone pairs → **equal repulsion** → as far apart as possible.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Each carbon in an alkane has **four bonding pairs** and **no lone pairs**.',
    'The pairs **repel** equally and get as far apart as possible: **tetrahedral**, **109.5°**.',
    'This is true at **every** carbon, so carbon chains are **zig-zag**, not straight.',
    'Use **wedges** and **dashes** to show 3D shape.',
  ],
  worked: { head: 'Exam technique', q: 'Explain the H–C–H bond angle in ethane.',
    steps: [['Pairs', '4 bonding pairs around each C'], ['Repulsion', 'repel equally, as far apart as possible'], ['Answer', 'tetrahedral, 109.5°']], size: 11 },
  workedH: 1.75,
  qc: 'What is the C–C–C bond angle in propane?',
  notes: 'QUICK CHECK ANSWER: about 109.5° (tetrahedral at the middle carbon).\nSpec 4.1.2 (b): tetrahedral shape and bond angle around each carbon atom in terms of electron-pair repulsion. 3D sketch: wedge and hashed bonds.',
}), '4.1.2 (b) Shape');

// ======================= 7 BOILING POINTS: CHAIN LENGTH =======================
reg(D.contentSlide({
  title: 'Boiling Points: Chain Length',
  subtitle: 'Specification 4.1.2 (c)',
  tag: '4.1.2 (c)', caption: 'boiling points of the straight-chain alkanes, methane to decane',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.4, xmin: 0, xmax: 10, xstep: 1, ymin: -200, ymax: 200, ystep: 50, xlabel: 'number of carbon atoms', ylabel: 'boiling point / °C', grid: true };
    axes(s, g); plotLine(s, g, BP, C.blue, 2); points(s, g, BP, C.blue);
    line(s, g.x, py(g, 25), g.x + g.w, py(g, 25), C.red, 1.25, { dash: 'dash' }); label(s, g.x + 0.05, py(g, 25) - 0.25, 1.6, 'room temperature', { size: 9, h: 0.22, color: C.red, align: 'left' });
    [[1, 'CH₄'], [4, 'C₄H₁₀'], [8, 'C₈H₁₈']].forEach(([n, t]) => label(s, px(g, n) + 0.08, py(g, BP[n - 1][1]) + 0.02, 0.8, t, { size: 9, h: 0.22, bold: true, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    'Alkanes are **non-polar**: the only intermolecular forces are **London forces**.',
    'Longer chain → **more electrons** and **more surface contact** → **stronger London forces**.',
    'More energy is needed to overcome them → **higher boiling point**.',
    'C₁–C₄ are **gases** at room temperature; C₅–C₁₆ are liquids.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why octane has a higher boiling point than butane.',
    steps: [['Size', 'octane: longer chain, more electrons'], ['Forces', 'more surface contact: stronger London forces'], ['Answer', 'more energy needed to separate the molecules']], size: 11 },
  workedH: 1.75,
  qc: 'Is pentane (b.p. 36 °C) a gas or a liquid at 25 °C?',
  notes: `QUICK CHECK ANSWER: liquid.\nSpec 4.1.2 (c): variation in boiling points with chain length (London forces). Data (°C): ${BP.map(([n, b]) => `${STEM[n - 1]}ane ${b}`).join(', ')} (rounded data-book values; rise asserted).`,
}), '4.1.2 (c) Chain length');

// ======================= 8 BOILING POINTS: BRANCHING =======================
reg(D.contentSlide({
  title: 'Boiling Points: Branching',
  subtitle: 'Specification 4.1.2 (c)',
  tag: '4.1.2 (c)', caption: 'the three isomers of C₅H₁₂: more branching, lower boiling point',
  draw: (s, p) => {
    ISO5.forEach(([n, m, bp], i) => {
      const x = [0.95, 3.0, 4.75][i], y = [2.4, 2.55, 2.0][i];
      skeletal(s, x, y, i === 2 ? 0.5 : 0.45, m);
      label(s, x - 0.35, 3.3, 1.9, `**${n}**`, { size: 10.5, h: 0.28 });
      label(s, x - 0.35, 3.6, 1.9, `b.p. ${bp} °C`, { size: 12, h: 0.3, color: C.red, bold: true });
    });
    arrow(s, 1.0, 4.2, 6.0, 4.2, C.blue, 2); label(s, 1.0, 4.25, 5.0, 'more branching → fewer points of contact → weaker London forces', { size: 10, h: 0.3, color: C.blue });
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, 'Same number of electrons; the difference is **shape** and **surface contact**.', { size: 11, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    'Isomers have the **same number of electrons**.',
    'Straight chains can lie **close together** with **more surface contact**.',
    'Branched molecules are more **compact** (spherical): **fewer points of contact**.',
    'So branching gives **weaker London forces** and a **lower boiling point**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why hexane (69 °C) boils higher than 2,2-dimethylbutane (50 °C).',
    steps: [['Electrons', 'same: both C₆H₁₄'], ['Shape', 'hexane straight: more surface contact'], ['Answer', 'stronger London forces in hexane: more energy needed']], size: 11 },
  workedH: 1.75,
  qc: 'Which C₅H₁₂ isomer has the weakest London forces?',
  notes: `QUICK CHECK ANSWER: 2,2-dimethylpropane (most branched, most spherical).\nSpec 4.1.2 (c): effect of branching. Skeletal drawings generated from atom graphs (each ${F('C5H12')}, asserted); boiling points ${ISO5.map(r => `${r[0]} ${r[2]} °C`).join(', ')} (order asserted).`,
}), '4.1.2 (c) Branching');

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.1.2 (a)–(c) • bonding, shape and boiling points', [
  { q: 'Describe a **σ-bond**.', marks: 1, ms: 'Overlap of orbitals directly between the bonding atoms / on the internuclear axis (1).' },
  { q: 'Explain why each carbon in propane has a bond angle of 109.5°.', marks: 2, ms: 'Four bonding pairs (no lone pairs) (1); repel equally to be as far apart as possible: tetrahedral (1).' },
  { q: 'Explain why 2-methylbutane has a lower boiling point than pentane.', marks: 3, ms: 'Branched: fewer points of contact / less surface contact (1); weaker London forces (1); less energy needed to separate the molecules (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 LOW REACTIVITY =======================
reg(D.contentSlide({
  title: 'Why Alkanes Are Unreactive',
  subtitle: 'Specification 4.1.2 (d)',
  tag: '4.1.2 (d)', caption: 'strong bonds and almost no polarity: nothing attracts a reagent',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['C–C', String(BEc['C–C']), '0.0', 'non-polar'], ['C–H', String(BEc['C–H']), (EN.C - EN.H).toFixed(1), 'almost non-polar']];
    s.addTable([[HDR('Bond'), HDR('Bond enthalpy / kJ mol⁻¹'), HDR('ΔEN'), HDR('Polarity')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.6, w: 5.5, colW: [0.9, 2.2, 0.9, 1.5], rowH: 0.45, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    [['High bond enthalpy', 'lots of energy needed to break C–C and C–H'], ['Very low polarity', 'no δ+ or δ− sites to attract nucleophiles or electrophiles'], ['Result', 'no reaction with acids, bases, oxidising agents (except burning) at room temperature']].forEach(([h, t], i) => {
      const y = 3.15 + i * 0.82;
      box(s, 0.75, y, 5.5, 0.7, i === 2 ? C.cream : C.white, i === 2 ? 'F1D9A8' : C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.9, y, 1.8, `**${h}**`, { size: 11, h: 0.7, align: 'left', color: C.blue });
      label(s, 2.7, y, 3.45, t, { size: 10.5, h: 0.7, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'Alkanes do **not** react with most reagents (acids, bases, oxidising agents) under normal conditions.',
    'C–C and C–H σ-bonds have **high bond enthalpies**: hard to break.',
    'C and H have very **similar electronegativities**: the bonds are almost **non-polar**.',
    'They do react: **combustion** (with a flame) and **radical substitution** (with UV light).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why alkanes do not react with aqueous sodium hydroxide.',
    steps: [['Polarity', 'C–H bonds almost non-polar: no δ+ carbon'], ['Bonds', 'strong σ-bonds, high bond enthalpy'], ['Answer', 'OH⁻ is not attracted and cannot break the bonds']], size: 11 },
  workedH: 1.75,
  qc: 'Name the two types of reaction alkanes do take part in.',
  notes: `QUICK CHECK ANSWER: combustion and radical substitution.\nSpec 4.1.2 (d): low reactivity: high bond enthalpy and very low polarity of the σ-bonds. Bond enthalpies (average) and Pauling values from 3.2.1 and 2.2.2 (ΔEN C–H = ${(EN.C - EN.H).toFixed(1)}, asserted).`,
}), '4.1.2 (d) Low reactivity');

// ======================= 11 COMBUSTION =======================
reg(D.contentSlide({
  title: 'Combustion of Alkanes',
  subtitle: 'Specification 4.1.2 (e)',
  tag: '4.1.2 (e)', caption: 'alkanes are fuels: complete combustion releases the most energy',
  draw: (s, p) => {
    label(s, 0.85, 1.5, 5.3, '**Complete combustion** (plenty of oxygen)', { size: 11, h: 0.28, align: 'left', color: C.green });
    [['CH4 complete', 1.8], ['C8H18 complete', 2.35]].forEach(([k, y]) => { box(s, 0.85, y, 5.3, 0.45, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y, 5.1, `**${EQ[k]}**`, { size: 12, h: 0.45 }); });
    label(s, 0.85, 3.0, 5.3, '**Incomplete combustion** (limited oxygen)', { size: 11, h: 0.28, align: 'left', color: C.red });
    [['CH4 CO', 3.3], ['CH4 C', 3.85]].forEach(([k, y]) => { box(s, 0.85, y, 5.3, 0.45, 'FDECEC', 'E8A5A5', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y, 5.1, `**${EQ[k]}**`, { size: 12, h: 0.45 }); });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.55, 5.2, '**Carbon monoxide** is **toxic**: it binds to **haemoglobin**, so less oxygen is carried in the blood. Colourless and odourless. **Soot** (carbon) causes breathing problems.', { size: 10.5, h: 1.1, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Alkanes are used as **fuels**: combustion is very **exothermic**.',
    '**Complete:** excess O₂ → **CO₂ + H₂O**.',
    '**Incomplete:** limited O₂ → **CO** and/or **C (soot)** + H₂O; less energy released.',
    'Fractions (½O₂) are allowed when balancing for **one mole** of fuel.',
  ],
  worked: { head: 'Worked example', q: 'Balance the complete combustion of propane.',
    steps: [['C', '3 CO₂'], ['H', '4 H₂O'], ['Answer', EQ['C3H8 complete']]], size: 11 },
  workedH: 1.75,
  qc: 'Why is a faulty gas boiler dangerous?',
  notes: `QUICK CHECK ANSWER: incomplete combustion produces carbon monoxide, a toxic, colourless, odourless gas that stops the blood carrying oxygen.\nSpec 4.1.2 (e): complete combustion of alkanes as fuels; incomplete combustion and the toxicity of CO. Equations balanced in the build script (½ coefficients checked as .5; also checked doubled: ${EQ['C8H18 x2']}).`,
}), '4.1.2 (e) Combustion');

// ======================= 12 PRACTICE: COMBUSTION =======================
{
  const s = D.contentHeader('Practice: Combustion Equations and Calculations', 'Specification 4.1.2 (e) with 2.1.3 • balance C, then H, then O', { tag: '4.1.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate the mass of CO₂ produced by burning 1.00 kg of octane completely.',
    [['Equation', 'C₈H₁₈ + 12½O₂ → 8CO₂ + 9H₂O'], ['n(octane)', `1000 ÷ 114.0 = ${p3(nOct)} mol`], ['n(CO₂)', `× 8 = ${p3(nOct * 8)} mol`], ['Mass', `× 44.0 = ${p3(mCO2 / 1000)} × 10³ g`], ['Answer', `${p3(mCO2 / 1000)} kg of CO₂`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for the complete combustion of hexane, C₆H₁₄.',
    '**2** Write the equation for the incomplete combustion of hexane to form CO.',
    '**3** What volume of O₂ (dm³, RTP) is needed to burn 1.00 mol of propane completely?',
    '**4** What mass of CO₂ forms when 8.00 g of methane burns completely?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why does burning 1 kg of fuel produce **more than** 1 kg of CO₂?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['C6H14 complete']}. 2) ${EQ['C6H14 CO']}. 3) 5 mol O₂ × 24.0 = ${vO2} dm³. 4) 8.00 ÷ 16.0 = 0.500 mol → 0.500 mol CO₂ × 44.0 = ${mCO2meth.toFixed(1)} g.\nQUICK CHECK: oxygen atoms from the air are added to the carbon.\nAll equations balanced and values asserted in the build script.`);
  reg(s, 'Practice: combustion');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.1.2 (d)–(e) • reactivity and combustion', [
  { q: 'Give **two** reasons why alkanes are unreactive.', marks: 2, ms: 'High bond enthalpy of C–C and C–H (1); very low polarity of the σ-bonds (1).' },
  { q: 'Write the equation for the incomplete combustion of propane to form carbon monoxide.', marks: 2, ms: `Correct products CO and H₂O (1); balanced: ${EQ['C3H8 CO']} (1).` },
  { q: 'Explain why carbon monoxide is toxic.', marks: 2, ms: 'Binds to haemoglobin (1); so less oxygen is carried in the blood (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 RADICAL SUBSTITUTION: MECHANISM =======================
reg(D.contentSlide({
  title: 'Radical Substitution: The Mechanism',
  subtitle: 'Specification 4.1.2 (f)',
  tag: '4.1.2 (f)', caption: `methane + chlorine in UV light: ${strip('overall')}`,
  draw: (s, p) => {
    stepBox(s, 0.85, 1.45, 5.3, 'Initiation (UV light)', ['init'], C.blue);
    stepBox(s, 0.85, 2.3, 5.3, 'Propagation (chain reaction)', ['prop1', 'prop2'], C.green);
    stepBox(s, 0.85, 3.6, 5.3, 'Termination (two radicals combine)', ['term1', 'term2', 'term3'], C.red);
  },
  head: 'Key ideas',
  lines: [
    '**Initiation:** UV radiation breaks Cl–Cl by **homolytic fission**: two Cl• radicals.',
    '**Propagation:** a radical reacts with a molecule to make a **new radical**; the two steps repeat as a **chain reaction**.',
    '**Termination:** **two radicals** combine; the chain stops.',
    'Overall: **substitution** of H by Cl.',
  ],
  worked: { head: 'Exam technique', q: 'How do you check your propagation steps?',
    steps: [['Step 1', 'radical in → different radical out'], ['Step 2', 'regenerates the first radical (Cl•)'], ['Answer', 'add them: radicals cancel to give the overall equation']], size: 11 },
  workedH: 1.75,
  qc: 'Why is UV light needed?',
  notes: `QUICK CHECK ANSWER: to provide the energy for homolytic fission of the Cl–Cl bond (initiation).\nSpec 4.1.2 (f): reaction of alkanes with chlorine and bromine by radical substitution using UV radiation, including initiation, propagation and termination. Every step is atom-balanced in the build script, and the two propagation steps are asserted to add up to ${strip('overall')}.`,
}), '4.1.2 (f) Mechanism');

// ======================= 15 BROMINATION OF ETHANE =======================
reg(D.contentSlide({
  title: 'Radical Substitution with Bromine',
  subtitle: 'Specification 4.1.2 (f)',
  tag: '4.1.2 (f)', caption: 'ethane + bromine in UV light: the same three stages',
  draw: (s, p) => {
    stepBox(s, 0.85, 1.45, 5.3, 'Initiation', ['Br init'], C.blue);
    stepBox(s, 0.85, 2.3, 5.3, 'Propagation', ['Br p1', 'Br p2'], C.green);
    stepBox(s, 0.85, 3.6, 5.3, 'Termination', ['Br t1', 'Br t2', 'Br t3'], C.red);
  },
  head: 'Key ideas',
  lines: [
    'Swap the alkane and halogen: the **pattern** stays the same.',
    'The alkyl radical is **•C₂H₅** (ethyl radical).',
    'One termination step makes **butane**: two ethyl radicals join.',
    'Bromine water stays orange with alkanes in the dark: **UV is essential**.',
  ],
  worked: { head: 'Exam technique', q: 'Write the overall equation for the bromination of ethane.',
    steps: [['Add', 'the two propagation steps'], ['Cancel', 'Br• and •C₂H₅ appear on both sides'], ['Answer', 'C₂H₆ + Br₂ → C₂H₅Br + HBr']], size: 11 },
  workedH: 1.75,
  qc: 'Which termination step produces an alkane with a longer chain?',
  notes: `QUICK CHECK ANSWER: •C₂H₅ + •C₂H₅ → C₄H₁₀.\nSpec 4.1.2 (f). All steps atom-balanced in the build script.`,
}), '4.1.2 (f) Bromination');
eq('ethane Br2', [[1, 'C2H6', 'g'], [1, 'Br2', 'g']], [[1, 'C2H5Br', 'l'], [1, 'HBr', 'g']]);

// ======================= 16 LIMITATIONS =======================
reg(D.contentSlide({
  title: 'Limitations of Radical Substitution',
  subtitle: 'Specification 4.1.2 (g)',
  tag: '4.1.2 (g)', caption: 'a mixture of products: hard to make one pure product',
  draw: (s, p) => {
    label(s, 0.85, 1.45, 5.3, '**1 Further substitution**', { size: 11.5, h: 0.3, align: 'left', color: C.blue });
    ['further1', 'further2'].forEach((k, i) => { box(s, 0.85, 1.8 + i * 0.44, 5.3, 0.38, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, 1.8 + i * 0.44, 5.1, `**${EQ[k]}**`, { size: 11.5, h: 0.38 }); });
    label(s, 0.85, 2.7, 5.3, 'CH₃Cl → CH₂Cl₂ → CHCl₃ → CCl₄', { size: 11, h: 0.28, color: C.grey });
    label(s, 0.85, 3.15, 5.3, '**2 Substitution at different positions** (propane + Br₂)', { size: 11.5, h: 0.3, align: 'left', color: C.blue });
    skeletal(s, 1.25, 4.15, 0.5, bp1); label(s, 0.85, 4.5, 2.2, '**1-bromopropane**', { size: 10.5, h: 0.28 });
    skeletal(s, 3.9, 4.15, 0.5, bp2); label(s, 3.55, 4.5, 2.2, '**2-bromopropane**', { size: 10.5, h: 0.28 });
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Products must be **separated**: low yield of the one you want.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    '**Further substitution:** Cl• can remove H from the **product** too, giving CH₂Cl₂, CHCl₃ and CCl₄.',
    '**Different positions:** in longer chains, any H can be replaced, giving **position isomers**.',
    'Termination also gives **side products** (e.g. C₂H₆).',
    'Use **excess alkane** to reduce further substitution.',
  ],
  worked: { head: 'Exam technique', q: 'Give two limitations of radical substitution for making 1-chloropropane.',
    steps: [['Position', '2-chloropropane also forms'], ['Further', 'dichloro- and trichloropropanes form'], ['Answer', 'mixture: separation needed, low yield']], size: 11 },
  workedH: 1.75,
  qc: 'How does using excess methane help?',
  notes: `QUICK CHECK ANSWER: a Cl• radical is more likely to collide with CH₄ than with CH₃Cl, so less further substitution.\nSpec 4.1.2 (g): limitations of radical substitution in synthesis: further substitution, substitution at different positions. Steps balanced; position isomers both ${F(molFormula(bp1))} (asserted). Overall for full substitution: ${strip('CCl4 overall')}.`,
}), '4.1.2 (g) Limitations');

// ======================= 17 PRACTICE: MECHANISM =======================
{
  const s = D.contentHeader('Practice: Writing the Mechanism', 'Specification 4.1.2 (f)–(g) • dots on every radical; propagation regenerates the radical', { tag: '4.1.2 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the propagation steps for the formation of dichloromethane from chloromethane.',
    [['Step 1', EQ['further1']], ['Step 2', EQ['further2']], ['Check', 'Cl• used then regenerated'], ['Answer', 'overall: CH₃Cl + Cl₂ → CH₂Cl₂ + HCl']], { size: 13 });
  eq('CH3Cl Cl2', [[1, 'CH3Cl', 'g'], [1, 'Cl2', 'g']], [[1, 'CH2Cl2', 'l'], [1, 'HCl', 'g']]);
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the initiation step for the reaction of cyclohexane with bromine.',
    '**2** Write the two propagation steps for cyclohexane (C₆H₁₂) with bromine.',
    '**3** Write a termination step that forms bromocyclohexane.',
    '**4** Name two monochloro products of butane and chlorine.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  STEP('cy p1', [[1, 'C6H12'], [1, 'Br']], [[1, 'C6H11'], [1, 'HBr']], 'C₆H₁₂ + Br• → •C₆H₁₁ + HBr');
  STEP('cy p2', [[1, 'C6H11'], [1, 'Br2']], [[1, 'C6H11Br'], [1, 'Br']], '•C₆H₁₁ + Br₂ → C₆H₁₁Br + Br•');
  STEP('cy t', [[1, 'C6H11'], [1, 'Br']], [[1, 'C6H11Br']], '•C₆H₁₁ + Br• → C₆H₁₁Br');
  D.quickCheck(s, 'What is wrong with "CH₄ + Cl• → CH₃Cl + H•"?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['Br init']} (UV). 2) ${EQ['cy p1']}; ${EQ['cy p2']}. 3) ${EQ['cy t']}. 4) 1-chlorobutane and 2-chlorobutane.\nQUICK CHECK: the accepted first propagation step forms HCl and •CH₃; H• is not formed in this mechanism.\nAll steps atom-balanced in the build script.`);
  reg(s, 'Practice: mechanism');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.1.2 (f)–(g) • radical substitution', [
  { q: 'State the conditions for the reaction of methane with chlorine.', marks: 1, ms: 'UV light (1).' },
  { q: 'Write the initiation step and the two propagation steps for methane and chlorine.', marks: 3, ms: `${EQ['init']} (1); ${EQ['prop1']} (1); ${EQ['prop2']} (1).` },
  { q: 'Write one termination step.', marks: 1, ms: `e.g. ${EQ['term2']} (1).` },
  { q: 'State one limitation of radical substitution for making a single product.', marks: 1, ms: 'Further substitution / substitution at different positions gives a mixture (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Alkane', 'Saturated hydrocarbon, CₙH₂ₙ₊₂.'],
  ['σ-bond', 'Direct overlap of orbitals between nuclei.'],
  ['Free rotation', 'Rotation about a σ-bond.'],
  ['Tetrahedral', '4 bonding pairs, 109.5°.'],
  ['London forces', 'Only intermolecular force in alkanes.'],
  ['Branching', 'Less surface contact: lower b.p.'],
  ['Bond enthalpy', 'High for C–C and C–H.'],
  ['Polarity', 'C–H almost non-polar.'],
  ['Complete combustion', 'CO₂ + H₂O.'],
  ['Incomplete combustion', 'CO and/or C + H₂O.'],
  ['Carbon monoxide', 'Toxic: binds to haemoglobin.'],
  ['Radical substitution', 'H replaced by halogen via radicals, UV.'],
  ['Initiation', 'Homolytic fission of X₂ in UV.'],
  ['Propagation', 'Radical in, radical out: chain reaction.'],
  ['Termination', 'Two radicals combine.'],
  ['Further substitution', 'More H replaced: mixture of products.'],
], { notes: 'Cover-and-recall. Mechanism marks: dots on radicals, correct species, propagation regenerates the radical.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('This question is about alkanes.', [
  { l: 'a', q: 'Alkanes contain σ-bonds. Describe a σ-bond.', marks: 1, ms: 'Direct overlap of orbitals between the bonding atoms (1).' },
  { l: 'b', q: 'State and explain the bond angle around each carbon in hexane.', marks: 2, ms: '109.5° (1); four bonding pairs repel equally (tetrahedral) (1).' },
  { l: 'c', q: 'Hexane boils at 69 °C and 2,2-dimethylbutane at 50 °C. Explain the difference.', marks: 3, ms: 'Hexane is unbranched: more surface contact (1); stronger London forces (1); more energy needed to overcome them (1).' },
  { l: 'd', q: 'Write the equation for incomplete combustion of methane to CO, and state why CO is dangerous.', marks: 2, ms: `${EQ['CH4 CO']} (1); toxic: binds to haemoglobin / reduces oxygen transport (1).` },
  { l: 'e', q: 'Methane reacts with chlorine in UV light. Write the initiation, both propagation steps and one termination step.', marks: 4, ms: `${EQ['init']} (1); ${EQ['prop1']} (1); ${EQ['prop2']} (1); e.g. ${EQ['term1']} (1).` },
  { l: 'f', q: 'Explain why chloromethane prepared this way is impure.', marks: 1, ms: 'Further substitution gives CH₂Cl₂, CHCl₃, CCl₄ / termination gives C₂H₆ (1).' },
], 13, { subtitle: 'Specification 4.1.2 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain why alkanes are unreactive.', marks: 2, ms: 'High C–C and C–H bond enthalpies (1); very low polarity (1).' },
  { n: '2', q: 'Write equations for the complete and incomplete (to CO) combustion of propane.', marks: 2, ms: `${EQ['C3H8 complete']} (1); ${EQ['C3H8 CO']} (1).` },
  { n: '3', q: 'Calculate the mass of CO₂ (kg) produced when 1.00 kg of octane burns completely.', marks: 3, ms: `n(C₈H₁₈) = ${p3(nOct)} mol (1); n(CO₂) = ${p3(8 * nOct)} mol (1); ${p3(mCO2 / 1000)} kg (1).` },
  { n: '4', q: 'Explain the order of boiling points of pentane, 2-methylbutane and 2,2-dimethylpropane.', marks: 4, ms: 'Same number of electrons (1); more branching: fewer points of contact (1); weaker London forces (1); pentane highest, 2,2-dimethylpropane lowest (1).' },
  { n: '5', q: '**Extended response.** Describe the mechanism of the reaction of ethane with bromine in UV light, and explain why it is not a good way to make pure bromoethane.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    `Initiation: ${EQ['Br init']} (homolytic fission in UV).`,
    `Propagation: ${EQ['Br p1']}; ${EQ['Br p2']}.`,
    `Termination: e.g. ${EQ['Br t1']}; ${EQ['Br t2']}; ${EQ['Br t3']}.`,
    'Radical substitution; chain reaction.',
    'Further substitution gives dibromoethane etc.',
    'Termination gives butane; products must be separated: low yield of bromoethane.',
  ], 'Level 3 answers give correct initiation, both propagation and a termination step with radical dots AND explain at least two limitations.');
}
D.homework('Answer every question. Show radicals with a dot.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.1.2_Alkanes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
