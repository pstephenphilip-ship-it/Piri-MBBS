// build_5_2_2.js — OCR A Level Chemistry A (H432) 5.2.2 Enthalpy and entropy:
// entropy and its changes; calculating ΔS from standard entropies; Gibbs free energy ΔG = ΔH − TΔS;
// feasibility and the temperature at which a reaction becomes feasible; limitations (kinetics).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_2_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.2.2',
  title: 'Enthalpy and entropy',
  subtitle: 'Entropy, ΔS calculations, Gibbs free energy and feasibility',
  specRange: '5.2.2 (a)–(e)',
  paper: 'Papers 1 and 3',
  keywords: ['Entropy', 'ΔS', 'Gibbs free energy', 'Feasibility', 'Temperature', 'Kinetics'],
};
const D = T.init(DECK);
const { line, label, box, axes, plotLine, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sg = (v, dp = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(dp);
const r1 = v => Math.round(v * 10 + 1e-9) / 10;

// ======================= DATA (typical data-book values) =======================
// S° / J K⁻¹ mol⁻¹, ΔfH / kJ mol⁻¹
const S = { 'CaCO3(s)': 92.9, 'CaO(s)': 39.7, 'CO2(g)': 213.6, 'N2(g)': 191.6, 'H2(g)': 130.6, 'NH3(g)': 192.3, 'H2O(s)': 48.0, 'H2O(l)': 69.9, 'H2O(g)': 188.8,
  'CH4(g)': 186.2, 'O2(g)': 205.0, 'Mg(s)': 32.7, 'MgO(s)': 26.9, 'NaHCO3(s)': 101.7, 'Na2CO3(s)': 135.0, 'MgCO3(s)': 65.7, 'C(diamond)': 2.4, 'C(graphite)': 5.7, 'Fe(s)': 27.3, 'NH4NO3(s)': 151.1, 'NH4+(aq)': 113.4, 'NO3-(aq)': 146.4 };
const HF = { 'CaCO3(s)': -1207, 'CaO(s)': -635, 'CO2(g)': -394, 'NH3(g)': -46, 'MgO(s)': -602, 'NaHCO3(s)': -951, 'Na2CO3(s)': -1131, 'H2O(g)': -242, 'MgCO3(s)': -1096, 'CH4(g)': -75, 'H2O(l)': -286 };
// reaction: [[n, species]] reactants, products
function rx(lhs, rhs) {
  const dS = rhs.reduce((a, [n, sp]) => a + n * S[sp], 0) - lhs.reduce((a, [n, sp]) => a + n * S[sp], 0);
  const hf = sp => (sp in HF ? HF[sp] : 0);
  const dH = rhs.reduce((a, [n, sp]) => a + n * hf(sp), 0) - lhs.reduce((a, [n, sp]) => a + n * hf(sp), 0);
  const gas = side => side.reduce((a, [n, sp]) => a + (sp.endsWith('(g)') ? n : 0), 0);
  return { dS: r1(dS), dH, dn: gas(rhs) - gas(lhs) };
}
const dG = (dH, dS, Tk) => dH - Tk * dS / 1000;
const Tfeas = (dH, dS) => dH * 1000 / dS;

eq('CaCO3', [[1, 'CaCO3', 's']], [[1, 'CaO', 's'], [1, 'CO2', 'g']]);
eq('Haber', [[1, 'N2', 'g'], [3, 'H2', 'g']], [[2, 'NH3', 'g']]);
eq('CH4', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('Mg', [[2, 'Mg', 's'], [1, 'O2', 'g']], [[2, 'MgO', 's']]);
eq('NaHCO3', [[2, 'NaHCO3', 's']], [[1, 'Na2CO3', 's'], [1, 'H2O', 'g'], [1, 'CO2', 'g']]);
eq('MgCO3', [[1, 'MgCO3', 's']], [[1, 'MgO', 's'], [1, 'CO2', 'g']]);
eq('melt', [[1, 'H2O', 's']], [[1, 'H2O', 'l']]);
eq('NH4NO3', [[1, 'NH4NO3', 's']], [[1, 'NH4^+', 'aq'], [1, 'NO3^-', 'aq']]);

const R = {
  CaCO3: rx([[1, 'CaCO3(s)']], [[1, 'CaO(s)'], [1, 'CO2(g)']]),
  Haber: rx([[1, 'N2(g)'], [3, 'H2(g)']], [[2, 'NH3(g)']]),
  CH4: rx([[1, 'CH4(g)'], [2, 'O2(g)']], [[1, 'CO2(g)'], [2, 'H2O(l)']]),
  Mg: rx([[2, 'Mg(s)'], [1, 'O2(g)']], [[2, 'MgO(s)']]),
  NaHCO3: rx([[2, 'NaHCO3(s)']], [[1, 'Na2CO3(s)'], [1, 'H2O(g)'], [1, 'CO2(g)']]),
  MgCO3: rx([[1, 'MgCO3(s)']], [[1, 'MgO(s)'], [1, 'CO2(g)']]),
  melt: { dS: r1(S['H2O(l)'] - S['H2O(s)']), dH: 6.01, dn: 0 },
  NH4NO3: { dS: r1(S['NH4+(aq)'] + S['NO3-(aq)'] - S['NH4NO3(s)']), dH: 25.7, dn: 0 },
};
calc('CaCO3 dH', R.CaCO3.dH, 178); calc('CaCO3 dS', R.CaCO3.dS, 160.4); calc('CaCO3 T', Math.round(Tfeas(R.CaCO3.dH, R.CaCO3.dS)), 1110);
calc('Haber dH', R.Haber.dH, -92); calc('Haber dS', R.Haber.dS, -198.8); calc('Haber T', Math.round(Tfeas(R.Haber.dH, R.Haber.dS)), 463);
calc('CH4 dH', R.CH4.dH, -891); calc('CH4 dS', R.CH4.dS, -242.8); calc('CH4 dG', r1(dG(R.CH4.dH, R.CH4.dS, 298)), -818.6);
calc('Mg dH', R.Mg.dH, -1204); calc('Mg dS', R.Mg.dS, -216.6); calc('Mg dG', r1(dG(R.Mg.dH, R.Mg.dS, 298)), -1139.5);
calc('NaHCO3 dH', R.NaHCO3.dH, 135); calc('NaHCO3 dS', R.NaHCO3.dS, 334.0); calc('NaHCO3 T', Math.round(Tfeas(R.NaHCO3.dH, R.NaHCO3.dS)), 404);
calc('MgCO3 dH', R.MgCO3.dH, 100); calc('MgCO3 dS', R.MgCO3.dS, 174.8); calc('MgCO3 T', Math.round(Tfeas(R.MgCO3.dH, R.MgCO3.dS)), 572); calc('MgCO3 dG298', r1(dG(R.MgCO3.dH, R.MgCO3.dS, 298)), 47.9);
calc('melt dS', R.melt.dS, 21.9); calc('melt T', Math.round(Tfeas(R.melt.dH, R.melt.dS)), 274);
calc('NH4NO3 dS', R.NH4NO3.dS, 108.7); calc('NH4NO3 dG', r1(dG(R.NH4NO3.dH, R.NH4NO3.dS, 298)), -6.7);
calc('CaCO3 dG298', r1(dG(R.CaCO3.dH, R.CaCO3.dS, 298)), 130.2);
// sign of ΔS follows Δn(gas) for these reactions
['CaCO3', 'Haber', 'CH4', 'Mg', 'NaHCO3', 'MgCO3'].forEach(k => assert(Math.sign(R[k].dS) === Math.sign(R[k].dn), 'dS sign ' + k));
assert(S['H2O(s)'] < S['H2O(l)'] && S['H2O(l)'] < S['H2O(g)']);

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
const fmtSp = sp => sp.replace(/(\d)/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]).replace('₊(aq)', '⁺(aq)');

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Enthalpy and entropy',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'ΔG', text: 'Entropy, ΔS calculations, Gibbs free energy, feasibility and its limitations' },
    { icon: '✓', text: 'Every ΔS, ΔG and feasibility temperature is calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.2.2 Enthalpy and entropy: (a) entropy as a measure of the dispersal of energy in a system, greater with more disorder; (b) explanation of the sign of ΔS for changes of state, dissolving and reactions that change the number of gas molecules; (c) calculating ΔS from standard entropies; (d) ΔG = ΔH − TΔS; feasibility when ΔG < 0; calculating ΔG and the temperature at which a reaction becomes feasible; (e) limitations: kinetics (activation energy) and the use of standard values. Letters from memory: see SPEC_5_2_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.2.2 (a)', text: 'Explain what **entropy** measures.' },
  { code: '5.2.2 (b)', text: 'Predict the **sign of ΔS** for a change.' },
  { code: '5.2.2 (c)', text: 'Calculate **ΔS** from standard entropies.' },
  { code: '5.2.2 (d)', text: 'Use **ΔG = ΔH − TΔS** with correct units.' },
  { code: '5.2.2 (d)', text: 'Decide whether a reaction is **feasible** (ΔG < 0).' },
  { code: '5.2.2 (d)', text: 'Calculate the **temperature** at which a reaction becomes feasible.' },
  { code: '5.2.2 (d)', text: 'Explain the effect of **temperature** on feasibility.' },
  { code: '5.2.2 (e)', text: 'Explain why a feasible reaction may **not happen** (kinetics).' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.2.2 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.2.2', [
  'Builds on **enthalpy changes** and Hess’s law (3.2.1) and **lattice enthalpy** (5.2.1).',
  'Explains why some reactions are **endothermic yet spontaneous**.',
  'Links to **activation energy** and rates (3.2.2, 5.1.1).',
  'Exam errors: not converting **ΔS to kJ** (÷1000); using °C instead of **K**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.1 • ΔH', q: 'Calculate ΔH for CaCO₃ → CaO + CO₂ from ΔfH values (−1207, −635, −394).' },
  { from: '3.2.1 • exo/endo', q: 'What is the sign of ΔH for an endothermic reaction?' },
  { from: '5.2.1 • solution', q: 'Name a salt that dissolves **endothermically**.' },
  { from: '3.2.2 • Ea', q: 'Define **activation energy**.' },
  { from: '2.1.3 • states', q: 'Which state has the most **disordered** particles?' },
  { from: 'Maths', q: 'Convert 25 °C into kelvin.' },
], { subtitle: 'Recall from 2.1.3, 3.2.1, 3.2.2 and 5.2.1 • 6 minutes • no notes', notes: `ANSWERS\n1. (−635 − 394) − (−1207) = ${sg(R.CaCO3.dH, 0)} kJ mol⁻¹.\n2. Positive.\n3. KCl (or NH₄NO₃, NaCl).\n4. The minimum energy needed for a reaction to occur.\n5. Gas.\n6. 298 K.` }), 'Retrieval starter');

// ======================= 5 ENTROPY =======================
reg(D.contentSlide({
  title: 'What Is Entropy?',
  subtitle: 'Specification 5.2.2 (a)',
  tag: '5.2.2 (a)', caption: 'standard entropies, S° / J K⁻¹ mol⁻¹: solids low, liquids higher, gases highest',
  draw: (s, p) => {
    const items = ['C(diamond)', 'C(graphite)', 'Fe(s)', 'H2O(s)', 'H2O(l)', 'H2O(g)', 'CO2(g)'];
    const bw = 3.4, maxV = 220;
    items.forEach((it, i) => {
      const y = 1.6 + i * 0.52, v = S[it];
      const col = it.endsWith('(g)') ? C.red : it.endsWith('(l)') ? C.blue : 'B39DDB';
      label(s, 0.85, y, 1.4, `**${fmtSp(it)}**`, { size: 11, h: 0.4, align: 'left' });
      box(s, 2.25, y + 0.05, bw * v / maxV + 0.02, 0.3, col, null);
      label(s, 2.3 + bw * v / maxV, y, 0.8, v.toFixed(1), { size: 10, h: 0.4, align: 'left' });
    });
    label(s, 2.25, 5.3, 3.8, 'purple = solid • blue = liquid • red = gas', { size: 9, h: 0.22, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Entropy, S:** a measure of the **dispersal of energy** in a system: the more **disordered**, the greater the entropy.',
    'Units: **J K⁻¹ mol⁻¹** (note: **joules**, not kJ).',
    'S increases **solid → liquid → gas**, and with **more particles** and **higher temperature**.',
    'Every substance above 0 K has a **positive** standard entropy.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why S°(H₂O(g)) is much larger than S°(H₂O(l)).',
    steps: [['Gas', 'particles move freely and randomly'], ['Energy', 'many more ways to arrange particles and energy'], ['Answer', 'far greater disorder: higher entropy']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the entropy of diamond lower than that of graphite?',
  notes: 'QUICK CHECK ANSWER: diamond has a more rigid, ordered structure (fewer ways to arrange energy); graphite layers allow more freedom.\nSpec 5.2.2 (a). Typical data-book standard entropies; the order solid < liquid < gas for water is asserted. Bar lengths proportional.',
}), '5.2.2 (a) Entropy');

// ======================= 6 PREDICTING ΔS =======================
reg(D.contentSlide({
  title: 'Predicting the Sign of ΔS',
  subtitle: 'Specification 5.2.2 (b)',
  tag: '5.2.2 (b)', caption: 'for reactions, the change in the number of gas molecules usually decides the sign',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.55, 1.0, 1.75], ['Change', 'Δn(gas)', 'ΔS / J K⁻¹ mol⁻¹'], [
      ['ice → water', '0', sg(R.melt.dS)],
      ['NH₄NO₃(s) → ions(aq)', '0', sg(R.NH4NO3.dS)],
      ['CaCO₃ → CaO + CO₂', '+1', sg(R.CaCO3.dS)],
      ['2NaHCO₃ → Na₂CO₃ + H₂O + CO₂', '+2', sg(R.NaHCO3.dS)],
      ['N₂ + 3H₂ → 2NH₃', String(R.Haber.dn), sg(R.Haber.dS)],
      ['2Mg + O₂ → 2MgO', String(R.Mg.dn), sg(R.Mg.dS)],
    ], { size: 10.5, rowH: 0.48 });
    cream(s, 0.85, 5.0, 5.3, 0.65, ['More gas molecules → ΔS **positive**; fewer → **negative**.'], 11);
  },
  head: 'Key ideas',
  lines: [
    '**Melting, boiling, dissolving:** more disorder → **ΔS positive**.',
    '**Reactions:** count the moles of **gas** on each side.',
    '**More gas molecules** formed → ΔS **positive**.',
    '**Fewer gas molecules** → ΔS **negative**.',
  ],
  worked: { head: 'Exam technique', q: 'Predict and explain the sign of ΔS for N₂ + 3H₂ → 2NH₃.',
    steps: [['Count', '4 mol gas → 2 mol gas'], ['Disorder', 'fewer gas molecules: less disorder'], ['Answer', 'ΔS negative']], size: 11 },
  workedH: 1.75,
  qc: 'Predict the sign of ΔS for H₂O(g) → H₂O(l). Explain.',
  notes: `QUICK CHECK ANSWER: negative: gas → liquid, particles become more ordered (${sg(S['H2O(l)'] - S['H2O(g)'])} J K⁻¹ mol⁻¹).\nSpec 5.2.2 (b). All ΔS values calculated from standard entropies; for the reactions, sign(ΔS) = sign(Δn gas) is asserted.`,
}), '5.2.2 (b) Sign of ΔS');

// ======================= 7 CALCULATING ΔS =======================
reg(D.contentSlide({
  title: 'Calculating Entropy Changes',
  subtitle: 'Specification 5.2.2 (c)',
  tag: '5.2.2 (c)', caption: `${EQ.CaCO3}`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'ΔS = ΣS(products) − ΣS(reactants)', { size: 14, h: 0.55 });
    table(s, 0.85, 2.35, 5.3, [1.8, 1.75, 1.75], ['', 'CaCO₃(s)', 'CaO(s) + CO₂(g)'], [['S° / J K⁻¹ mol⁻¹', S['CaCO3(s)'].toFixed(1), `${S['CaO(s)'].toFixed(1)} + ${S['CO2(g)'].toFixed(1)}`], ['total', S['CaCO3(s)'].toFixed(1), (S['CaO(s)'] + S['CO2(g)']).toFixed(1)]], { size: 11.5, rowH: 0.42 });
    cream(s, 0.85, 3.85, 5.3, 1.8, [`ΔS = (${S['CaO(s)']} + ${S['CO2(g)']}) − ${S['CaCO3(s)']}`, `= **${sg(R.CaCO3.dS)} J K⁻¹ mol⁻¹**`, 'positive: a gas is produced from a solid']);
  },
  head: 'Key ideas',
  lines: [
    '**ΔS = ΣS(products) − ΣS(reactants)**.',
    'Multiply each S° by its **balancing number**.',
    'Elements do **not** have zero entropy (unlike ΔfH).',
    'Check the sign against your prediction from Δn(gas).',
  ],
  worked: { head: 'Worked example', q: 'Calculate ΔS for N₂ + 3H₂ → 2NH₃.',
    steps: [['Products', `2 × ${S['NH3(g)']} = ${(2 * S['NH3(g)']).toFixed(1)}`], ['Reactants', `${S['N2(g)']} + 3 × ${S['H2(g)']} = ${(S['N2(g)'] + 3 * S['H2(g)']).toFixed(1)}`], ['Answer', `ΔS = ${sg(R.Haber.dS)} J K⁻¹ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Why must you not use zero for the entropy of O₂(g)?',
  notes: `QUICK CHECK ANSWER: entropy is an absolute quantity: every substance above 0 K has S > 0 (O₂ = ${S['O2(g)']} J K⁻¹ mol⁻¹); only ΔfH of elements is zero.\nSpec 5.2.2 (c). ΔS values asserted: CaCO₃ ${sg(R.CaCO3.dS)}, Haber ${sg(R.Haber.dS)} J K⁻¹ mol⁻¹.`,
}), '5.2.2 (c) Calculating ΔS');

// ======================= 8 PRACTICE: ΔS =======================
{
  const s = D.contentHeader('Practice: Entropy Changes', 'Specification 5.2.2 (b), (c) • predict the sign first, then calculate', { tag: '5.2.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Calculate ΔS for ${EQ.CH4}. S° / J K⁻¹ mol⁻¹: CH₄ 186.2, O₂ 205.0, CO₂ 213.6, H₂O(l) 69.9.`,
    [['Predict', '3 mol gas → 1 mol gas: negative'], ['Products', `213.6 + 2 × 69.9 = ${(213.6 + 2 * 69.9).toFixed(1)}`], ['Reactants', `186.2 + 2 × 205.0 = ${(186.2 + 410).toFixed(1)}`], ['Answer', `ΔS = ${sg(R.CH4.dS)} J K⁻¹ mol⁻¹`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Predict the sign of ΔS for: (a) dissolving sugar; (b) 2SO₂(g) + O₂(g) → 2SO₃(g); (c) condensing steam.',
    '**2** Calculate ΔS for 2Mg(s) + O₂(g) → 2MgO(s). S°: Mg 32.7, O₂ 205.0, MgO 26.9.',
    '**3** Calculate ΔS for melting ice: S° H₂O(s) 48.0, H₂O(l) 69.9.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What are the **units** of ΔS?');
  D.notes(s, `YOUR TURN ANSWERS: 1) (a) positive; (b) negative (3 → 2 mol gas); (c) negative. 2) 2(26.9) − [2(32.7) + 205.0] = ${sg(R.Mg.dS)} J K⁻¹ mol⁻¹. 3) ${sg(R.melt.dS)} J K⁻¹ mol⁻¹.\nQUICK CHECK: J K⁻¹ mol⁻¹.\nAll values computed in the build script.`);
  reg(s, 'Practice: ΔS');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.2.2 (a)–(c) • entropy', [
  { q: 'Predict and explain the sign of ΔS for N₂(g) + 3H₂(g) → 2NH₃(g).', marks: 2, ms: 'Negative (1); fewer moles of gas (4 → 2) so less disorder (1).' },
  { q: 'Calculate ΔS for CaCO₃(s) → CaO(s) + CO₂(g). S° / J K⁻¹ mol⁻¹: CaCO₃ 92.9, CaO 39.7, CO₂ 213.6.', marks: 3, ms: `(39.7 + 213.6) − 92.9 (1); = 160.4 (1); J K⁻¹ mol⁻¹ (1).` },
  { q: 'Place H₂O(s), H₂O(l) and H₂O(g) in order of increasing entropy.', marks: 1, ms: 'H₂O(s) < H₂O(l) < H₂O(g) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 GIBBS =======================
reg(D.contentSlide({
  title: 'Gibbs Free Energy and Feasibility',
  subtitle: 'Specification 5.2.2 (d)',
  tag: '5.2.2 (d)', caption: 'a reaction is feasible when ΔG < 0',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'ΔG = ΔH − TΔS', { size: 20, h: 0.7 });
    table(s, 0.85, 2.55, 5.3, [1.5, 3.8], ['Term', 'Meaning and units'], [['ΔG', 'free energy change / kJ mol⁻¹'], ['ΔH', 'enthalpy change / kJ mol⁻¹'], ['T', 'temperature / K'], ['ΔS', 'entropy change: convert J K⁻¹ mol⁻¹ → kJ K⁻¹ mol⁻¹ (÷ 1000)']], { size: 11, rowH: 0.42 });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['**ΔG < 0** → feasible (can happen spontaneously)', '**ΔG > 0** → not feasible at that temperature'], 11.5);
  },
  head: 'Key ideas',
  lines: [
    '**Feasible:** a reaction that can happen of its own accord (also called spontaneous).',
    'Feasibility depends on **both** ΔH and the **entropy** term TΔS.',
    'A reaction is feasible when **ΔG < 0**.',
    'Always **divide ΔS by 1000** so ΔH and TΔS are both in kJ.',
  ],
  worked: { head: 'Exam technique', q: 'Why must ΔS be divided by 1000?',
    steps: [['ΔH', 'kJ mol⁻¹'], ['ΔS', 'J K⁻¹ mol⁻¹'], ['Answer', 'units must match before subtracting']], size: 11 },
  workedH: 1.75,
  qc: 'At what value of ΔG does a reaction just become feasible?',
  notes: 'QUICK CHECK ANSWER: ΔG = 0 (the boundary between feasible and not feasible).\nSpec 5.2.2 (d). OCR: feasible when ΔG < 0 (check wording: some sources use ΔG ≤ 0).',
}), '5.2.2 (d) Gibbs');

// ======================= 11 ΔG CALCULATION =======================
reg(D.contentSlide({
  title: 'Calculating ΔG',
  subtitle: 'Specification 5.2.2 (d)',
  tag: '5.2.2 (d)', caption: `${EQ.NH4NO3}: endothermic, but feasible at 298 K`,
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.3, 1.5, 1.5], ['Quantity', 'value', 'in kJ'], [['ΔH / kJ mol⁻¹', sg(R.NH4NO3.dH), sg(R.NH4NO3.dH)], ['ΔS / J K⁻¹ mol⁻¹', sg(R.NH4NO3.dS), sg(R.NH4NO3.dS / 1000, 4)], ['T / K', '298', '298']], { size: 11.5, rowH: 0.42 });
    cream(s, 0.85, 3.45, 5.3, 2.2, [`ΔG = ΔH − TΔS`, `= ${sg(R.NH4NO3.dH)} − (298 × ${(R.NH4NO3.dS / 1000).toFixed(4)})`, `= ${sg(R.NH4NO3.dH)} − ${(298 * R.NH4NO3.dS / 1000).toFixed(1)}`, `= **${sg(r1(dG(R.NH4NO3.dH, R.NH4NO3.dS, 298)))} kJ mol⁻¹**: feasible`]);
  },
  head: 'Key ideas',
  lines: [
    'Substitute ΔH (kJ), T (K) and ΔS (**kJ** K⁻¹ mol⁻¹).',
    'An **endothermic** change can be feasible if **TΔS > ΔH**.',
    'Dissolving NH₄NO₃: the large entropy increase outweighs ΔH.',
    'State the conclusion: **feasible** or **not feasible** at that temperature.',
  ],
  worked: { head: 'Worked example', q: `Is CaCO₃ decomposition feasible at 298 K? (ΔH ${sg(R.CaCO3.dH, 0)}, ΔS ${sg(R.CaCO3.dS)})`,
    steps: [['TΔS', `298 × 0.1604 = ${(298 * R.CaCO3.dS / 1000).toFixed(1)}`], ['ΔG', `178 − ${(298 * R.CaCO3.dS / 1000).toFixed(1)} = ${sg(r1(dG(R.CaCO3.dH, R.CaCO3.dS, 298)))}`], ['Answer', 'ΔG > 0: not feasible at 298 K']], size: 11 },
  workedH: 1.75,
  qc: 'Explain how an endothermic reaction can be feasible.',
  notes: `QUICK CHECK ANSWER: if ΔS is positive and large enough that TΔS > ΔH, then ΔG = ΔH − TΔS is negative.\nSpec 5.2.2 (d). ΔS(NH₄NO₃ dissolving) = ${sg(R.NH4NO3.dS)} from S° (NH₄NO₃ 151.1, NH₄⁺ 113.4, NO₃⁻ 146.4); ΔG = ${r1(dG(R.NH4NO3.dH, R.NH4NO3.dS, 298))} and ${r1(dG(R.CaCO3.dH, R.CaCO3.dS, 298))} kJ mol⁻¹ asserted.`,
}), '5.2.2 (d) Calculating ΔG');

// ======================= 12 FEASIBILITY TEMPERATURE =======================
const TC = Tfeas(R.CaCO3.dH, R.CaCO3.dS), TH = Tfeas(R.Haber.dH, R.Haber.dS);
reg(D.contentSlide({
  title: 'Temperature and Feasibility',
  subtitle: 'Specification 5.2.2 (d)',
  tag: '5.2.2 (d)', caption: 'ΔG = ΔH − TΔS is a straight line against T: gradient −ΔS, intercept ΔH',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 0, xmax: 1500, xstep: 300, ymin: -150, ymax: 200, ystep: 50, xlabel: 'temperature / K', ylabel: 'ΔG / kJ mol⁻¹', grid: true, yfmt: v => String(v) };
    axes(s, g);
    line(s, px(g, 0), py(g, 0), px(g, 1500), py(g, 0), C.ink, 1.25);
    plotLine(s, g, [[0, dG(R.CaCO3.dH, R.CaCO3.dS, 0)], [1500, dG(R.CaCO3.dH, R.CaCO3.dS, 1500)]], C.red, 2.25);
    plotLine(s, g, [[0, dG(R.Haber.dH, R.Haber.dS, 0)], [1500, dG(R.Haber.dH, R.Haber.dS, 1500)]], C.blue, 2.25);
    [[TC, C.red, `CaCO₃: feasible above ${Math.round(TC)} K`, 650, -40], [TH, C.blue, `Haber: feasible below ${Math.round(TH)} K`, 30, 45]].forEach(([t, col, txt, lx, ly]) => {
      s.addShape(SH.OVAL, { x: px(g, t) - 0.06, y: py(g, 0) - 0.06, w: 0.12, h: 0.12, fill: { color: col }, line: { color: col } });
      label(s, px(g, lx), py(g, ly) - 0.15, 1.95, `**${txt}**`, { size: 9, h: 0.3, color: col, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'At the boundary **ΔG = 0**, so **T = ΔH / ΔS** (ΔS in kJ).',
    '**ΔH > 0, ΔS > 0:** feasible **above** this temperature.',
    '**ΔH < 0, ΔS < 0:** feasible **below** this temperature.',
    'Remember T is in **kelvin**.',
  ],
  worked: { head: 'Worked example', q: 'Find the minimum temperature for CaCO₃ decomposition.',
    steps: [['Set', 'ΔG = 0, so T = ΔH / ΔS'], ['Substitute', `178 ÷ ${(R.CaCO3.dS / 1000).toFixed(4)}`], ['Answer', `T = ${Math.round(TC)} K`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does the Haber line slope **upwards**?',
  notes: `QUICK CHECK ANSWER: ΔS is negative, so −TΔS is positive and grows with T: ΔG becomes less negative and then positive.\nSpec 5.2.2 (d). Lines drawn from ΔG = ΔH − TΔS with calculated ΔH and ΔS; crossing temperatures ${Math.round(TC)} K and ${Math.round(TH)} K asserted.`,
}), '5.2.2 (d) Feasibility temperature');

// ======================= 13 FOUR COMBINATIONS =======================
reg(D.contentSlide({
  title: 'ΔH, ΔS and Feasibility: Four Combinations',
  subtitle: 'Specification 5.2.2 (d)',
  tag: '5.2.2 (d)', caption: 'the signs of ΔH and ΔS decide how temperature affects feasibility',
  draw: (s, p) => {
    const cases = [['−', '+', 'always feasible', 'E8F5E9', 'combustion of fuels*'], ['+', '−', 'never feasible', 'FDECEA', '3O₂ → 2O₃'], ['−', '−', 'feasible at low T', 'E3F2FD', 'Haber process'], ['+', '+', 'feasible at high T', 'FFF3E0', 'CaCO₃ decomposition']];
    cases.forEach(([h, sS, t, col, eg], i) => {
      const x = 0.85 + (i % 2) * 2.7, y = 1.65 + Math.floor(i / 2) * 1.85;
      box(s, x, y, 2.55, 1.65, col, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, x, y + 0.1, 2.55, `ΔH **${h}**    ΔS **${sS}**`, { size: 13, h: 0.36 });
      label(s, x, y + 0.55, 2.55, `**${t}**`, { size: 12, h: 0.36 });
      label(s, x, y + 1.0, 2.55, `e.g. ${eg}`, { size: 10, h: 0.5, color: C.grey });
    });
  },
  head: 'Key ideas',
  lines: [
    'ΔH negative and ΔS positive: ΔG **always negative**.',
    'ΔH positive and ΔS negative: ΔG **always positive**.',
    'Same signs: temperature decides; the **TΔS** term dominates at high T.',
    'Use **T = ΔH / ΔS** to find the changeover temperature.',
  ],
  worked: { head: 'Exam technique', q: 'Why does the Haber process become less feasible as T rises?',
    steps: [['ΔS', `negative (${sg(R.Haber.dS)})`], ['−TΔS', 'positive and larger at higher T'], ['Answer', `ΔG > 0 above ${Math.round(TH)} K`]], size: 11 },
  workedH: 1.75,
  qc: 'A reaction has ΔH = +50 kJ mol⁻¹ and ΔS = −20 J K⁻¹ mol⁻¹. When is it feasible?',
  notes: 'QUICK CHECK ANSWER: never: ΔG = +50 + 0.020T is always positive.\nSpec 5.2.2 (d). *Combustion of methane has ΔS < 0 when water is liquid; combustions that produce more gas molecules (e.g. of solid or liquid fuels) fit the ΔH −, ΔS + case.',
}), '5.2.2 (d) Four combinations');

// ======================= 14 PRACTICE: ΔG =======================
{
  const s = D.contentHeader('Practice: Gibbs Free Energy', 'Specification 5.2.2 (d) • ΔS ÷ 1000 • T in K', { tag: '5.2.2 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `For 2NaHCO₃ → Na₂CO₃ + H₂O + CO₂: ΔH = ${sg(R.NaHCO3.dH, 0)} kJ mol⁻¹, ΔS = ${sg(R.NaHCO3.dS)} J K⁻¹ mol⁻¹. Find ΔG at 298 K and the minimum temperature for decomposition.`,
    [['ΔG(298)', `135 − 298 × ${(R.NaHCO3.dS / 1000).toFixed(4)} = ${sg(r1(dG(R.NaHCO3.dH, R.NaHCO3.dS, 298)))}`], ['Feasible?', 'no: ΔG > 0 at 298 K'], ['T', `135 ÷ ${(R.NaHCO3.dS / 1000).toFixed(4)}`], ['Answer', `T = ${Math.round(Tfeas(R.NaHCO3.dH, R.NaHCO3.dS))} K`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** For 2Mg + O₂ → 2MgO, ΔH = −1204 kJ mol⁻¹, ΔS = ${sg(R.Mg.dS)} J K⁻¹ mol⁻¹. Calculate ΔG at 298 K.`,
    `**2** For melting ice, ΔH = +6.01 kJ mol⁻¹ and ΔS = ${sg(R.melt.dS)} J K⁻¹ mol⁻¹. Calculate the temperature at which ΔG = 0.`,
    `**3** Above what temperature is the Haber process not feasible? (ΔH −92, ΔS ${sg(R.Haber.dS)})`,
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What does your answer to question 2 represent physically?');
  D.notes(s, `YOUR TURN ANSWERS: 1) −1204 − 298 × (−0.2166) = ${sg(r1(dG(R.Mg.dH, R.Mg.dS, 298)))} kJ mol⁻¹ (feasible). 2) 6010 ÷ 21.9 = ${Math.round(Tfeas(R.melt.dH, R.melt.dS))} K. 3) ${Math.round(TH)} K.\nQUICK CHECK: the melting point of ice (≈ 273 K): solid and liquid are in equilibrium, ΔG = 0.\nAll values computed in the build script.`);
  reg(s, 'Practice: ΔG');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.2.2 (d) • Gibbs free energy', [
  { q: 'Write the equation that links ΔG, ΔH, T and ΔS.', marks: 1, ms: 'ΔG = ΔH − TΔS (1).' },
  { q: `For 2Mg + O₂ → 2MgO, ΔH = −1204 kJ mol⁻¹ and ΔS = ${sg(R.Mg.dS)} J K⁻¹ mol⁻¹. Calculate ΔG at 298 K and state whether the reaction is feasible.`, marks: 3, ms: `ΔS = −0.2166 kJ K⁻¹ mol⁻¹ (1); ΔG = ${sg(r1(dG(R.Mg.dH, R.Mg.dS, 298)))} kJ mol⁻¹ (1); feasible as ΔG < 0 (1).` },
  { q: `Calculate the minimum temperature for CaCO₃ decomposition (ΔH +178 kJ mol⁻¹; ΔS +160.4 J K⁻¹ mol⁻¹).`, marks: 2, ms: `T = 178 ÷ 0.1604 (1); = ${Math.round(TC)} K (1).` },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 LIMITATIONS =======================
reg(D.contentSlide({
  title: 'Feasible but Not Happening: Kinetics',
  subtitle: 'Specification 5.2.2 (e)',
  tag: '5.2.2 (e)', caption: `methane combustion: ΔG = ${sg(r1(dG(R.CH4.dH, R.CH4.dS, 298)))} kJ mol⁻¹ at 298 K, yet it needs a spark`,
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.3, xmin: 0, xmax: 1, xstep: 1, ymin: -1000, ymax: 400, ystep: 1400, xlabel: 'progress of reaction', ylabel: 'enthalpy', grid: false, fmt: () => '', yfmt: () => '' };
    axes(s, g);
    const pts = []; for (let i = 0; i <= 60; i++) { const x = i / 60; const R0 = 0, P = R.CH4.dH, pk = 250; const y = x < 0.2 ? R0 : x < 0.5 ? R0 + (pk - R0) * (1 - Math.cos(Math.PI * (x - 0.2) / 0.3)) / 2 : x < 0.8 ? P + (pk - P) * (1 + Math.cos(Math.PI * (x - 0.5) / 0.3)) / 2 : P; pts.push([x, y]); }
    plotLine(s, g, pts, C.blue, 2.25);
    line(s, px(g, 0), py(g, 0), px(g, 0.5), py(g, 0), C.grey, 1, { dash: 'dash' });
    line(s, px(g, 0.5), py(g, 0), px(g, 0.5), py(g, 250), C.red, 1.5, { head: true, tail: true });
    label(s, px(g, 0.5) - 0.8, py(g, 370) - 0.12, 1.6, '**large activation energy**', { size: 10, h: 0.24, color: C.red });
    label(s, px(g, 0.0) + 0.08, py(g, 0) - 0.3, 1.6, 'CH₄ + 2O₂', { size: 10, h: 0.24, align: 'left' });
    label(s, px(g, 0.83), py(g, R.CH4.dH) - 0.3, 1.4, 'CO₂ + 2H₂O', { size: 10, h: 0.24, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'ΔG < 0 shows a reaction **can** happen: it says nothing about the **rate**.',
    'A large **activation energy** can make a feasible reaction **too slow** to observe.',
    'ΔG from **standard** values applies to standard conditions; real concentrations differ.',
    'So: **thermodynamically feasible** ≠ **kinetically fast**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why diamond does not turn into graphite, although ΔG < 0.',
    steps: [['Thermodynamics', 'ΔG < 0: feasible'], ['Kinetics', 'very high activation energy'], ['Answer', 'rate at room temperature is negligible']], size: 11 },
  workedH: 1.75,
  qc: 'Give two limitations of using ΔG to predict whether a reaction will happen.',
  notes: `QUICK CHECK ANSWER: ΔG ignores the rate (activation energy may be too high); standard ΔH and ΔS values assume standard conditions and that ΔH and ΔS do not change with temperature.\nSpec 5.2.2 (e). ΔH(CH₄ combustion) = ${R.CH4.dH} from ΔfH; ΔS = ${R.CH4.dS}; ΔG(298) = ${r1(dG(R.CH4.dH, R.CH4.dS, 298))} kJ mol⁻¹ asserted. Profile peak (Eₐ) illustrative.`,
}), '5.2.2 (e) Limitations');

// ======================= 17 PRACTICE: COMBINED =======================
{
  const s = D.contentHeader('Practice: Putting It Together', 'Specification 5.2.2 (a)–(e) • ΔH from ΔfH, ΔS from S°, then ΔG and T', { tag: '5.2.2 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'MgCO₃(s) → MgO(s) + CO₂(g). ΔfH: MgCO₃ −1096, MgO −602, CO₂ −394. S°: MgCO₃ 65.7, MgO 26.9, CO₂ 213.6.',
    [['ΔH', `(−602 − 394) − (−1096) = ${sg(R.MgCO3.dH, 0)} kJ mol⁻¹`], ['ΔS', `(26.9 + 213.6) − 65.7 = ${sg(R.MgCO3.dS)} J K⁻¹ mol⁻¹`], ['ΔG(298)', `${sg(r1(dG(R.MgCO3.dH, R.MgCO3.dS, 298)))}: not feasible`], ['Answer', `feasible above ${Math.round(Tfeas(R.MgCO3.dH, R.MgCO3.dS))} K`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** CaCO₃ needs a higher temperature than MgCO₃ to decompose. Use the calculated temperatures to confirm this.',
    '**2** Explain why the calculated temperature may differ from the real decomposition temperature.',
    '**3** A reaction has ΔG < 0 at 298 K but no reaction is seen. Suggest why.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which **two** calculations must come before ΔG?');
  D.notes(s, `YOUR TURN ANSWERS: 1) CaCO₃ ${Math.round(TC)} K vs MgCO₃ ${Math.round(Tfeas(R.MgCO3.dH, R.MgCO3.dS))} K. 2) ΔH and ΔS vary with temperature; data are standard values; kinetic barriers. 3) High activation energy: the rate is too slow.\nQUICK CHECK: ΔH (from ΔfH) and ΔS (from S°).`);
  reg(s, 'Practice: combined');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.2.2 (d), (e) • feasibility and its limits', [
  { q: 'Methane and oxygen do not react at room temperature even though ΔG is negative. Explain why.', marks: 2, ms: 'High activation energy (1); rate is too slow / ΔG says nothing about rate (1).' },
  { q: 'State the condition for a reaction to be feasible.', marks: 1, ms: 'ΔG < 0 (1).' },
  { q: 'Explain why ΔS must be divided by 1000 when calculating ΔG.', marks: 1, ms: 'ΔS is in J K⁻¹ mol⁻¹ but ΔH is in kJ mol⁻¹ (1).' },
  { q: 'For melting ice, ΔG = 0 at about 274 K. Explain what this means.', marks: 2, ms: 'At the melting point (1); solid and liquid are in equilibrium (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Entropy, S', 'Dispersal of energy; disorder.'],
  ['Units of S', 'J K⁻¹ mol⁻¹'],
  ['ΔS', 'ΣS(products) − ΣS(reactants).'],
  ['ΔS positive', 'More gas / more disorder.'],
  ['ΔS negative', 'Fewer gas molecules / more order.'],
  ['Standard entropy', 'S° at 298 K, 100 kPa.'],
  ['Gibbs free energy', 'ΔG = ΔH − TΔS'],
  ['Feasible', 'ΔG < 0.'],
  ['ΔS ÷ 1000', 'Convert to kJ K⁻¹ mol⁻¹.'],
  ['T in K', '°C + 273.'],
  ['Boundary temperature', 'T = ΔH / ΔS when ΔG = 0.'],
  ['ΔH −, ΔS +', 'Always feasible.'],
  ['ΔH +, ΔS −', 'Never feasible.'],
  ['Same signs', 'Temperature decides.'],
  ['Kinetic stability', 'Feasible but slow (high Eₐ).'],
  ['Spontaneous', 'Another word for feasible.'],
], { notes: 'Cover-and-recall. ΔS ÷ 1000 and T in kelvin every time.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Magnesium carbonate decomposes on heating: MgCO₃(s) → MgO(s) + CO₂(g). Data: ΔfH / kJ mol⁻¹: MgCO₃ −1096, MgO −602, CO₂ −394. S° / J K⁻¹ mol⁻¹: MgCO₃ 65.7, MgO 26.9, CO₂ 213.6.', [
  { l: 'a', q: 'Predict and explain the sign of ΔS for this reaction.', marks: 2, ms: 'Positive (1); a gas forms from a solid: more disorder (1).' },
  { l: 'b', q: 'Calculate ΔH for the reaction.', marks: 2, ms: `(−602 − 394) − (−1096) (1); = ${sg(R.MgCO3.dH, 0)} kJ mol⁻¹ (1).` },
  { l: 'c', q: 'Calculate ΔS for the reaction.', marks: 2, ms: `(26.9 + 213.6) − 65.7 (1); = ${sg(R.MgCO3.dS)} J K⁻¹ mol⁻¹ (1).` },
  { l: 'd', q: 'Calculate ΔG at 298 K and state whether the reaction is feasible.', marks: 3, ms: `ΔS = 0.1748 kJ K⁻¹ mol⁻¹ (1); ΔG = 100 − 298 × 0.1748 = ${sg(r1(dG(R.MgCO3.dH, R.MgCO3.dS, 298)))} kJ mol⁻¹ (1); not feasible (ΔG > 0) (1).` },
  { l: 'e', q: 'Calculate the minimum temperature at which the decomposition is feasible.', marks: 2, ms: `T = ΔH / ΔS = 100 ÷ 0.1748 (1); = ${Math.round(Tfeas(R.MgCO3.dH, R.MgCO3.dS))} K (1).` },
  { l: 'f', q: 'Suggest two reasons why the actual decomposition temperature may differ from your answer to (e).', marks: 2, ms: 'ΔH and ΔS change with temperature / standard data used (1); kinetics: a high activation energy means a higher temperature is needed for a reasonable rate (1).' },
], 13, { subtitle: 'Specification 5.2.2 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Predict the sign of ΔS for: (a) evaporation of ethanol; (b) 2H₂(g) + O₂(g) → 2H₂O(l); (c) NH₄Cl(s) → NH₃(g) + HCl(g).', marks: 3, ms: '(a) positive (1); (b) negative (1); (c) positive (1).' },
  { n: '2', q: 'Calculate ΔS for 2NaHCO₃(s) → Na₂CO₃(s) + H₂O(g) + CO₂(g). S° / J K⁻¹ mol⁻¹: NaHCO₃ 101.7, Na₂CO₃ 135.0, H₂O(g) 188.8, CO₂ 213.6.', marks: 3, ms: `Products 537.4 (1); reactants 203.4 (1); ΔS = ${sg(R.NaHCO3.dS)} J K⁻¹ mol⁻¹ (1).` },
  { n: '3', q: `ΔH for the reaction in Q2 is ${sg(R.NaHCO3.dH, 0)} kJ mol⁻¹. Calculate the minimum temperature for decomposition.`, marks: 3, ms: `ΔS = 0.3340 kJ K⁻¹ mol⁻¹ (1); T = 135 ÷ 0.3340 (1); = ${Math.round(Tfeas(R.NaHCO3.dH, R.NaHCO3.dS))} K (1).` },
  { n: '4', q: `NH₄NO₃ dissolves endothermically (ΔH +25.7 kJ mol⁻¹, ΔS ${sg(R.NH4NO3.dS)} J K⁻¹ mol⁻¹). Use ΔG to explain why it dissolves at 298 K.`, marks: 2, ms: `ΔG = 25.7 − 298 × 0.1087 = ${sg(r1(dG(R.NH4NO3.dH, R.NH4NO3.dS, 298)))} kJ mol⁻¹ (1); negative so feasible: TΔS outweighs ΔH (1).` },
  { n: '5', q: `**Extended response.** For the Haber process (ΔH −92 kJ mol⁻¹, ΔS ${sg(R.Haber.dS)} J K⁻¹ mol⁻¹), explain how temperature affects feasibility, calculate the temperature limit, and explain why industry still operates at about 700 K.`, marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'ΔS is negative (4 mol gas → 2 mol gas), so −TΔS is positive and grows with temperature.',
    `ΔG = 0 when T = ΔH/ΔS = 92 ÷ 0.1988 = ${Math.round(TH)} K.`,
    `Below ${Math.round(TH)} K, ΔG < 0: feasible; above it ΔG > 0 under standard conditions.`,
    'At low temperature the rate is too slow: kinetic limitation (high activation energy).',
    'Industry uses ≈700 K with an iron catalyst to get a reasonable rate.',
    'High pressure (non-standard conditions) and removing NH₃ keep the yield acceptable even though standard ΔG > 0.',
  ], 'Level 3 answers calculate the limit and balance thermodynamic feasibility against rate and conditions.');
}
D.homework('Answer every question. Convert ΔS to kJ; T in kelvin.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.2.2_EnthalpyEntropy.pptx')).then(() => { console.log(SLIDES.join('\n')); });
