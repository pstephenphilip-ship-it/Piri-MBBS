// build_3_2_1_B.js — OCR A Level Chemistry A (H432) 3.2.1 Enthalpy changes, part B:
// average bond enthalpies; bond breaking and making; ΔH from bond enthalpies;
// Hess' law cycles from ΔfH, ΔcH and unfamiliar data.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_2_1_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.2.1 B',
  title: 'Bond enthalpies and Hess’ law',
  subtitle: 'Average bond enthalpies, bonds broken and made, and enthalpy cycles',
  specRange: '3.2.1 (e)–(f)',
  paper: 'Papers 1 and 3',
  keywords: ['Average bond enthalpy', 'Bonds broken', 'Bonds made', 'Hess’ law', 'Enthalpy cycle', 'Indirect'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sg = v => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0');
const frac = k => { EQ[k] = EQ[k].replace(/(^|\s)0\.5/g, '$1½'); return EQ[k]; };

// ======================= BOND ENTHALPY DATA (kJ mol−1) =======================
const BE = { 'C–H': 413, 'C–C': 347, 'C=C': 612, 'C–O': 358, 'C=O': 805, 'O–H': 464, 'O=O': 498, 'H–H': 436, 'Cl–Cl': 243, 'H–Cl': 432, 'N≡N': 945, 'N–H': 391, 'C–Cl': 346, 'Br–Br': 193 };
// molecules as bond counts
const MOL = {
  CH4: { 'C–H': 4 }, O2: { 'O=O': 1 }, CO2: { 'C=O': 2 }, H2O: { 'O–H': 2 }, H2: { 'H–H': 1 }, Cl2: { 'Cl–Cl': 1 }, HCl: { 'H–Cl': 1 },
  N2: { 'N≡N': 1 }, NH3: { 'N–H': 3 }, C2H4: { 'C=C': 1, 'C–H': 4 }, C2H6: { 'C–C': 1, 'C–H': 6 }, C2H5OH: { 'C–C': 1, 'C–H': 5, 'C–O': 1, 'O–H': 1 },
  CH3Cl: { 'C–H': 3, 'C–Cl': 1 }, Br2: { 'Br–Br': 1 },
};
const sumB = side => side.reduce((a, [n, m]) => a + n * Object.entries(MOL[m]).reduce((b, [bond, k]) => b + k * BE[bond], 0), 0);
const bondDH = (lhs, rhs) => { const br = sumB(lhs), mk = sumB(rhs); return { br, mk, dH: br - mk }; };
// equations (gaseous, as bond-enthalpy calculations require)
eq('CH4 comb g', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'g']]);
eq('HCl form', [[1, 'H2', 'g'], [1, 'Cl2', 'g']], [[2, 'HCl', 'g']]);
eq('Haber', [[1, 'N2', 'g'], [3, 'H2', 'g']], [[2, 'NH3', 'g']]);
eq('hydrog', [[1, 'C2H4', 'g'], [1, 'H2', 'g']], [[1, 'C2H6', 'g']]);
eq('EtOH comb g', [[1, 'C2H5OH', 'g'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'g']]);
eq('HBr form', [[1, 'H2', 'g'], [1, 'Br2', 'g']], [[2, 'HBr', 'g']]);
eq('chlorination', [[1, 'CH4', 'g'], [1, 'Cl2', 'g']], [[1, 'CH3Cl', 'g'], [1, 'HCl', 'g']]);
const B1 = bondDH([[1, 'CH4'], [2, 'O2']], [[1, 'CO2'], [2, 'H2O']]); calc('CH4 broken', B1.br, 2648); calc('CH4 made', B1.mk, 3466); calc('CH4 dH', B1.dH, -818);
const B2 = bondDH([[1, 'H2'], [1, 'Cl2']], [[2, 'HCl']]); calc('HCl dH', B2.dH, -185);
const B3 = bondDH([[1, 'N2'], [3, 'H2']], [[2, 'NH3']]); calc('Haber broken', B3.br, 2253); calc('Haber made', B3.mk, 2346); calc('Haber dH', B3.dH, -93);
const B4 = bondDH([[1, 'C2H4'], [1, 'H2']], [[1, 'C2H6']]); calc('hydrog dH', B4.dH, -125);
const B5 = bondDH([[1, 'C2H5OH'], [3, 'O2']], [[2, 'CO2'], [3, 'H2O']]); calc('EtOH broken', B5.br, 4728); calc('EtOH made', B5.mk, 6004); calc('EtOH dH', B5.dH, -1276);
const B6 = bondDH([[1, 'CH4'], [1, 'Cl2']], [[1, 'CH3Cl'], [1, 'HCl']]); calc('chlorination dH', B6.dH, -122);
// unknown bond enthalpy: H2 + Br2 → 2HBr, ΔH = −103
const xHBr = (BE['H–H'] + BE['Br–Br'] + 103) / 2; calc('H–Br', xHBr, 366);
// bond-count sanity: atoms per molecule consistent with valency (C 4, H 1, O 2, N 3, Cl 1)
const VAL = { C: 4, H: 1, O: 2, N: 3, Cl: 1, Br: 1 };
const bondOrder = b => (b.includes('≡') ? 3 : b.includes('=') ? 2 : 1);
Object.entries({ C2H5OH: { C: 2, H: 6, O: 1 }, C2H4: { C: 2, H: 4 }, CH3Cl: { C: 1, H: 3, Cl: 1 } }).forEach(([m, atoms]) => {
  const ends = Object.entries(MOL[m]).reduce((a, [b, k]) => a + 2 * k * bondOrder(b), 0);
  const need = Object.entries(atoms).reduce((a, [e, n]) => a + n * VAL[e], 0);
  calc('valency ' + m, ends, need);
});

// ======================= HESS DATA (kJ mol−1) =======================
const FH = { CO2: -394, H2O: -286, CH4: -75, CaCO3: -1207, CaO: -635, Fe2O3: -824, Al2O3: -1676 };
const CH = { C: -394, H2: -286, CH4: -890, C2H5OH: -1367, C2H4: -1411, C2H6: -1560 };
const viaF = (prod, reac) => prod.reduce((a, [n, m]) => a + n * (FH[m] || 0), 0) - reac.reduce((a, [n, m]) => a + n * (FH[m] || 0), 0);
const viaC = (reac, prod) => reac.reduce((a, [n, m]) => a + n * (CH[m] || 0), 0) - prod.reduce((a, [n, m]) => a + n * (CH[m] || 0), 0);
eq('CH4 comb', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('CaCO3', [[1, 'CaCO3', 's']], [[1, 'CaO', 's'], [1, 'CO2', 'g']]);
eq('thermite', [[1, 'Fe2O3', 's'], [2, 'Al', 's']], [[1, 'Al2O3', 's'], [2, 'Fe', 's']]);
eq('fH CH4', [[1, 'C', 's'], [2, 'H2', 'g']], [[1, 'CH4', 'g']]);
eq('fH EtOH', [[2, 'C', 's'], [3, 'H2', 'g'], [0.5, 'O2', 'g']], [[1, 'C2H5OH', 'l']]); frac('fH EtOH');
eq('hydrog l', [[1, 'C2H4', 'g'], [1, 'H2', 'g']], [[1, 'C2H6', 'g']], {});
const H1 = viaF([[1, 'CO2'], [2, 'H2O']], [[1, 'CH4'], [2, 'O2']]); calc('Hess cH CH4', H1, -891);
const H2 = viaF([[1, 'CaO'], [1, 'CO2']], [[1, 'CaCO3']]); calc('Hess CaCO3', H2, 178);
const H3 = viaF([[1, 'Al2O3'], [2, 'Fe']], [[1, 'Fe2O3'], [2, 'Al']]); calc('Hess thermite', H3, -852);
const H4 = viaC([[1, 'C'], [2, 'H2']], [[1, 'CH4']]); calc('Hess fH CH4', H4, -76);
const H5 = viaC([[2, 'C'], [3, 'H2']], [[1, 'C2H5OH']]); calc('Hess fH EtOH', H5, -279);
const H6 = viaC([[1, 'C2H4'], [1, 'H2']], [[1, 'C2H6']]); calc('Hess hydrog', H6, -137);
// unfamiliar: CuSO4(s) + 5H2O(l) → CuSO4.5H2O(s) via dissolving
eq('hydration', [[1, 'CuSO4', 's'], [5, 'H2O', 'l']], [[1, 'CuSO4.5H2O', 's']]);
const CU = { anh: -66, hyd: 11 }; const H7 = CU.anh - CU.hyd; calc('Hess hydration', H7, -77);
// unfamiliar: ΔfH(MgO) via reactions with HCl
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('MgO HCl', [[1, 'MgO', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2O', 'l']]);
eq('fH H2O', [[1, 'H2', 'g'], [0.5, 'O2', 'g']], [[1, 'H2O', 'l']]); frac('fH H2O');
eq('fH MgO', [[1, 'Mg', 's'], [0.5, 'O2', 'g']], [[1, 'MgO', 's']]); frac('fH MgO');
const MG = { a: -467, b: -151, w: -286 }; const H8 = MG.a - MG.b + MG.w; calc('Hess MgO', H8, -602);
// check the MgO route by adding equations: (Mg + 2HCl → MgCl2 + H2) − (MgO + 2HCl → MgCl2 + H2O) + (H2 + ½O2 → H2O) = Mg + ½O2 → MgO
{
  const add = (acc, terms, k) => terms.forEach(([n, f]) => { acc[f] = (acc[f] || 0) + k * n; });
  const net = {};
  add(net, [[1, 'Mg'], [2, 'HCl']], -1); add(net, [[1, 'MgCl2'], [1, 'H2']], 1); // reaction a (products +, reactants −)
  add(net, [[1, 'MgO'], [2, 'HCl']], 1); add(net, [[1, 'MgCl2'], [1, 'H2O']], -1); // minus reaction b
  add(net, [[1, 'H2'], [0.5, 'O2']], -1); add(net, [[1, 'H2O']], 1); // plus formation of water
  Object.keys(net).forEach(k => { if (Math.abs(net[k]) < 1e-12) delete net[k]; });
  assert.deepStrictEqual(net, { Mg: -1, O2: -0.5, MgO: 1 }, JSON.stringify(net));
}

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${o.text || EQ[key]}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
// triangle enthalpy cycle: A (top-left) → B (top-right) direct; both linked to bottom box Cb
function cycle(s, o) {
  const { x, y, w, h, A, B, Cb, top, left, right, up } = o;
  const bw = o.bw || 2.0, bh = 0.55;
  const ax = x, bx = x + w - bw, cx = x + (w - bw) / 2, cy = y + h - bh;
  [[ax, y, A], [bx, y, B], [cx, cy, Cb]].forEach(([xx, yy, t]) => { box(s, xx, yy, bw, bh, C.white, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 }); label(s, xx + 0.05, yy, bw - 0.1, `**${t}**`, { size: o.size || 11, h: bh }); });
  arrow(s, ax + bw + 0.05, y + bh / 2, bx - 0.05, y + bh / 2, C.red, 2);
  label(s, ax + bw, y - 0.32, bx - ax - bw, top, { size: 10.5, h: 0.3, color: C.red, bold: true });
  const L1 = [ax + bw * 0.5, y + bh], L2 = [cx + bw * 0.25, cy], R1 = [bx + bw * 0.5, y + bh], R2 = [cx + bw * 0.75, cy];
  if (up) { arrow(s, L2[0], L2[1], L1[0], L1[1], C.blue, 2); arrow(s, R2[0], R2[1], R1[0], R1[1], C.blue, 2); }
  else { arrow(s, L1[0], L1[1], L2[0], L2[1], C.blue, 2); arrow(s, R1[0], R1[1], R2[0], R2[1], C.blue, 2); }
  label(s, ax - 0.1, y + bh + (cy - y - bh) / 2 - 0.15, (L1[0] + L2[0]) / 2 - ax - 0.05, left, { size: 10, h: 0.3, color: C.blue, align: 'right' });
  label(s, (R1[0] + R2[0]) / 2 + 0.12, y + bh + (cy - y - bh) / 2 - 0.15, x + w - (R1[0] + R2[0]) / 2, right, { size: 10, h: 0.3, color: C.blue, align: 'left' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Bond enthalpies and Hess’ law', titleSize: 28,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy` },
    { icon: 'A', text: 'Part A: exo/endo, profiles, standard enthalpy changes and calorimetry' },
    { icon: '✓', text: 'Every bond count, cycle and answer is calculated and checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.2.1 Enthalpy changes, part B: (e) average bond enthalpy; exothermic and endothermic reactions explained by bond breaking and making; calculations using average bond enthalpies; (f) Hess’ law and enthalpy cycles to determine enthalpy changes indirectly from ΔcH, ΔfH and unfamiliar cycles. Letters from memory: see SPEC_3_2_1_B.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.2.1 (e)', text: 'Define **average bond enthalpy** and explain why it is "average".' },
  { code: '3.2.1 (e)', text: 'Explain exo/endo reactions in terms of **bonds broken** and **bonds made**.' },
  { code: '3.2.1 (e)', text: 'Calculate **ΔH from average bond enthalpies**.' },
  { code: '3.2.1 (e)', text: 'Calculate an **unknown bond enthalpy** from ΔH.' },
  { code: '3.2.1 (f)', text: 'State **Hess’ law** and build **enthalpy cycles**.' },
  { code: '3.2.1 (f)', text: 'Calculate ΔrH from **enthalpy changes of formation**.' },
  { code: '3.2.1 (f)', text: 'Calculate ΔrH from **enthalpy changes of combustion**.' },
  { code: '3.2.1 (f)', text: 'Use **unfamiliar cycles** (e.g. hydration of CuSO₄, ΔfH of MgO).' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.2.1 (e)–(f), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.2.1', [
  'Builds on part A: **ΔfH** and **ΔcH** definitions are the arrows in Hess cycles.',
  'Uses **displayed formulae** (Module 4 style) to count bonds.',
  'Returns in Year 2: **Born–Haber cycles** (5.2.1) are Hess cycles too.',
  'Exam errors: **wrong way round** (formation vs combustion), missing **multiples**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.1 A • definitions', q: 'Define **standard enthalpy change of formation**.' },
  { from: '3.2.1 A • definitions', q: 'What is ΔfH⦵ of **O₂(g)**? Why?' },
  { from: '3.2.1 A • equations', q: 'Write the equation for ΔcH⦵ of **methane**.' },
  { from: '2.2.2 A • bonds', q: 'How many covalent bonds are in **CO₂**, and what type?' },
  { from: '2.2.2 A • bonds', q: 'Draw the displayed formula of **ethanol**.' },
  { from: 'GCSE • energy', q: 'Is **bond making** exothermic or endothermic?' },
], { subtitle: 'Recall from 3.2.1 A, 2.2.2 and GCSE • 6 minutes • no notes', notes: `ANSWERS\n1. Enthalpy change when 1 mole of a compound forms from its elements in their standard states under standard conditions.\n2. Zero: an element in its standard state.\n3. ${EQ['CH4 comb']}.\n4. Two C=O double bonds.\n5. H₃C–CH₂–O–H with all bonds shown (5 C–H, 1 C–C, 1 C–O, 1 O–H).\n6. Exothermic.` }), 'Retrieval starter');

// ======================= 5 AVERAGE BOND ENTHALPY =======================
reg(D.contentSlide({
  title: 'Average Bond Enthalpy',
  subtitle: 'Specification 3.2.1 (e)(i)',
  tag: '3.2.1 (e)', caption: 'average bond enthalpies (kJ mol⁻¹): always positive, because breaking bonds needs energy',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const keys = ['C–H', 'C–C', 'C=C', 'C–O', 'C=O', 'O–H', 'O=O', 'H–H', 'Cl–Cl', 'H–Cl', 'N≡N', 'N–H'];
    const rows = []; for (let i = 0; i < keys.length; i += 2) rows.push([keys[i], String(BE[keys[i]]), keys[i + 1], String(BE[keys[i + 1]])]);
    s.addTable([[HDR('Bond'), HDR('kJ mol⁻¹'), HDR('Bond'), HDR('kJ mol⁻¹')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j % 2 === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.35, 1.4, 1.35, 1.4], rowH: 0.38, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.4, 5.5, 1.25, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.4, 5.2, '**Why "average"?** The C–H bond enthalpy is slightly different in CH₄, C₂H₆ and CH₃OH. The table value is the **mean** over many compounds.', { size: 11, h: 1.25, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Average bond enthalpy:** the energy needed to **break one mole** of a given type of bond in **gaseous** molecules, averaged over many compounds.',
    'Bond breaking is **endothermic**: bond enthalpies are always **positive**.',
    'Bond making is **exothermic**: the same amount of energy is **released**.',
    'Larger bond enthalpy = **stronger** bond (e.g. N≡N 945 is very strong).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why the C–H bond enthalpy is called an "average".',
    steps: [['Environment', 'C–H strength depends on the rest of the molecule'], ['Data', 'measured in many different compounds'], ['Answer', 'the value is the mean of these']], size: 11 },
  workedH: 1.75,
  qc: 'Why must bond enthalpies be measured on **gaseous** molecules?',
  notes: 'QUICK CHECK ANSWER: in liquids and solids, energy would also be needed to overcome intermolecular forces, so the value would not be for the bond alone.\nSpec 3.2.1 (e)(i): average bond enthalpy as the breaking of one mole of bonds in gaseous molecules. Values are typical data-book values; use the values given in each exam question.',
}), '3.2.1 (e) Average bond enthalpy');

// ======================= 6 BREAKING AND MAKING =======================
reg(D.contentSlide({
  title: 'Bonds Broken and Bonds Made',
  subtitle: 'Specification 3.2.1 (e)(ii)',
  tag: '3.2.1 (e)', caption: 'combustion of methane (gaseous water): break all bonds to atoms, then form new bonds',
  draw: (s, p) => {
    const sc = 3.6 / 3466, yAtoms = 1.65, yR = yAtoms + B1.br * sc, yP = yAtoms + B1.mk * sc;
    [[yAtoms, 'C + 4H + 4O (gaseous atoms)', 1.0], [yR, 'CH₄ + 2O₂', 0.85], [yP, 'CO₂ + 2H₂O', 3.6]].forEach(([y, t, x]) => { line(s, x, y, x + 2.2, y, C.ink, 2.5); label(s, x, y - 0.3, 2.6, `**${t}**`, { size: 10.5, h: 0.28, align: 'left' }); });
    arrow(s, 1.6, yR, 1.6, yAtoms, C.blue, 2); label(s, 1.7, (yR + yAtoms) / 2 - 0.3, 1.8, `bonds broken\n**+${B1.br}**`, { size: 10.5, h: 0.6, align: 'left', color: C.blue });
    arrow(s, 4.6, yAtoms, 4.6, yP, C.red, 2); label(s, 4.7, (yP + yAtoms) / 2 - 0.3, 1.5, `bonds made\n**−${B1.mk}**`, { size: 10.5, h: 0.6, align: 'left', color: C.red });
    line(s, 3.05, yR, 3.6, yR, C.grey, 1, { dash: 'dash' }); arrow(s, 3.35, yR, 3.35, yP, C.green, 2);
    label(s, 2.35, yR + 0.25, 1.0, `**ΔH = ${sg(B1.dH)}**`, { size: 10.5, h: 0.5, color: C.green, align: 'right' });
  },
  head: 'Key ideas',
  lines: [
    '**Breaking** bonds takes in energy (**endothermic**); **making** bonds releases energy (**exothermic**).',
    '**Exothermic** reaction: **more** energy released making bonds than taken in breaking bonds.',
    '**Endothermic** reaction: **more** energy taken in breaking bonds than released making bonds.',
    '**ΔH = Σ(bonds broken) − Σ(bonds made)**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain, in terms of bonds, why the combustion of methane is exothermic.',
    steps: [['Broken', `energy in: ${B1.br} kJ`], ['Made', `energy out: ${B1.mk} kJ`], ['Answer', 'more energy released making bonds than used breaking them']], size: 11 },
  workedH: 1.75,
  qc: 'A reaction breaks bonds worth 1200 kJ and makes bonds worth 1000 kJ. Exo or endo?',
  notes: `QUICK CHECK ANSWER: endothermic, ΔH = +200 kJ mol⁻¹.\nSpec 3.2.1 (e)(ii): exothermic and endothermic reactions explained by bond breaking and making. Diagram drawn to scale from the bond-enthalpy sums in the build script (broken ${B1.br}, made ${B1.mk}, ΔH ${B1.dH} kJ mol⁻¹).`,
}), '3.2.1 (e) Breaking and making');

// ======================= 7 CALCULATING ΔH FROM BOND ENTHALPIES =======================
reg(D.contentSlide({
  title: 'Calculating ΔH from Bond Enthalpies',
  subtitle: 'Specification 3.2.1 (e)(iii)',
  tag: '3.2.1 (e)', caption: 'count every bond: draw displayed formulae first',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'CH4 comb g', { size: 12.5 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Broken', '4 × C–H', `4 × ${BE['C–H']} = ${4 * BE['C–H']}`], ['', '2 × O=O', `2 × ${BE['O=O']} = ${2 * BE['O=O']}`], ['', '', `**total ${B1.br}**`], ['Made', '2 × C=O', `2 × ${BE['C=O']} = ${2 * BE['C=O']}`], ['', '4 × O–H', `4 × ${BE['O–H']} = ${4 * BE['O–H']}`], ['', '', `**total ${B1.mk}**`]];
    s.addTable([[HDR(''), HDR('Bonds'), HDR('Energy / kJ')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2.replace(/\*\*/g, ''), options: { bold: j === 0 || c2.startsWith('**'), align: 'center', color: i < 3 ? C.blue : C.red, fill: { color: i < 3 ? 'E3F2FD' : 'FDECEC' } } })))],
      { x: 0.75, y: 2.15, w: 5.5, colW: [1.1, 1.8, 2.6], rowH: 0.36, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, `ΔH = ${B1.br} − ${B1.mk} = **${sg(B1.dH)} kJ mol⁻¹** (data book: −890)`, { size: 12, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** draw displayed formulae and **count** each bond type (× the coefficient).',
    '**Step 2:** add up **bonds broken** (reactants) and **bonds made** (products).',
    '**Step 3:** **ΔH = Σ broken − Σ made**.',
    'Answers differ from data values: bond enthalpies are **averages**, and they assume **gaseous** water (real ΔcH⦵ uses H₂O(l)).',
  ],
  worked: { head: 'Worked example', q: 'Calculate ΔH for H₂(g) + Cl₂(g) → 2HCl(g).',
    steps: [['Broken', `${BE['H–H']} + ${BE['Cl–Cl']} = ${B2.br}`], ['Made', `2 × ${BE['H–Cl']} = ${B2.mk}`], ['ΔH', `${B2.br} − ${B2.mk} = ${sg(B2.dH)} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Give **two** reasons why the bond-enthalpy value for methane differs from −890 kJ mol⁻¹.',
  notes: `QUICK CHECK ANSWER: average (not actual) bond enthalpies are used; the calculation assumes gaseous water, but standard ΔcH uses liquid water.\nSpec 3.2.1 (e)(iii): calculations using average bond enthalpies. Sums computed from bond counts in the build script.`,
}), '3.2.1 (e) Calculating ΔH');

// ======================= 8 PRACTICE: BOND ENTHALPIES =======================
{
  const s = D.contentHeader('Practice: Bond Enthalpy Calculations', 'Specification 3.2.1 (e) • count, broken − made, sign and units', { tag: '3.2.1 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate ΔH for N₂(g) + 3H₂(g) → 2NH₃(g).',
    [['Broken', `N≡N + 3 H–H = ${BE['N≡N']} + ${3 * BE['H–H']} = ${B3.br}`], ['Made', `6 N–H = 6 × ${BE['N–H']} = ${B3.mk}`], ['ΔH', `${B3.br} − ${B3.mk}`], ['Answer', `${sg(B3.dH)} kJ mol⁻¹`]], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate ΔH for C₂H₄(g) + H₂(g) → C₂H₆(g).',
    '**2** Calculate ΔH for C₂H₅OH(g) + 3O₂(g) → 2CO₂(g) + 3H₂O(g).',
    '**3** H₂(g) + Br₂(g) → 2HBr(g), ΔH = −103 kJ mol⁻¹. Calculate the H–Br bond enthalpy (H–H 436, Br–Br 193).',
    '**4** Why is the answer to 2 less exothermic than ΔcH⦵(C₂H₅OH) = −1367?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 1, which bonds can you **cancel** because they appear on both sides?');
  D.notes(s, `YOUR TURN ANSWERS: 1) broken C=C + 4C–H + H–H = ${B4.br}; made C–C + 6C–H = ${B4.mk}; ΔH = ${sg(B4.dH)} kJ mol⁻¹. 2) broken 5C–H + C–C + C–O + O–H + 3O=O = ${B5.br}; made 4C=O + 6O–H = ${B5.mk}; ΔH = ${sg(B5.dH)} kJ mol⁻¹. 3) 436 + 193 − 2x = −103, x = +${xHBr} kJ mol⁻¹. 4) averages; ethanol and water are liquids in standard ΔcH (energy also released on condensing).\nQUICK CHECK: four C–H bonds (shortcut: 612 + 436 − 347 − 2 × 413 = ${BE['C=C'] + BE['H–H'] - BE['C–C'] - 2 * BE['C–H']}).\nAll values from bond counts in the build script.`);
  calc('shortcut hydrog', BE['C=C'] + BE['H–H'] - BE['C–C'] - 2 * BE['C–H'], B4.dH);
  reg(s, 'Practice: bond enthalpies');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.2.1 (e) • bond enthalpies', [
  { q: 'Define **average bond enthalpy**.', marks: 2, ms: 'Energy needed to break one mole of a bond in gaseous molecules (1); averaged over many different compounds (1).' },
  { q: `Use bond enthalpies (C–H 413, Cl–Cl 243, C–Cl 346, H–Cl 432) to calculate ΔH for CH₄(g) + Cl₂(g) → CH₃Cl(g) + HCl(g).`, marks: 3, ms: `Broken: 413 + 243 = ${B6.br} (1); made: 346 + 432 = ${B6.mk} (1); ΔH = ${sg(B6.dH)} kJ mol⁻¹ (1).` },
  { q: 'Explain why this reaction is exothermic in terms of bonds.', marks: 1, ms: 'More energy is released forming bonds than is taken in breaking bonds (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 HESS' LAW =======================
reg(D.contentSlide({
  title: 'Hess’ Law',
  subtitle: 'Specification 3.2.1 (f)',
  tag: '3.2.1 (f)', caption: 'route 1 (direct) = route 2 (via C): ΔH₁ = ΔH₂ + ΔH₃',
  draw: (s, p) => {
    cycle(s, { x: 0.85, y: 1.85, w: 5.3, h: 2.6, A: 'A (reactants)', B: 'B (products)', Cb: 'C (intermediate)', top: 'ΔH₁ (direct)', left: 'ΔH₂', right: 'ΔH₃', up: false });
    box(s, 0.75, 4.8, 5.5, 0.85, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.8, 5.3, 'Going **against** an arrow: **change its sign**. Multiply by the **number of moles** in the equation.', { size: 11, h: 0.85 });
  },
  head: 'Key ideas',
  lines: [
    '**Hess’ law:** the enthalpy change for a reaction is **independent of the route** taken, provided the starting and finishing conditions are the same.',
    'This follows from **conservation of energy**.',
    'Use it to find enthalpy changes that **cannot be measured directly** (too slow, side products, cannot happen alone).',
    'Draw an **enthalpy cycle**: the direct route and an indirect route through known enthalpy changes.',
  ],
  worked: { head: 'Exam technique', q: 'Why can ΔfH⦵ of methane not be measured directly?',
    steps: [['Reaction', 'C(s) + 2H₂(g) → CH₄(g)'], ['Problem', 'does not happen cleanly / other hydrocarbons form'], ['Answer', 'use a Hess cycle with combustion data']], size: 11 },
  workedH: 1.75,
  qc: 'In the cycle, write ΔH₁ in terms of ΔH₂ and ΔH₃.',
  notes: 'QUICK CHECK ANSWER: ΔH₁ = ΔH₂ + ΔH₃ (both arrows point the same way round as the direct route).\nSpec 3.2.1 (f): Hess’ law for construction of enthalpy cycles and calculations to determine enthalpy changes indirectly.',
}), '3.2.1 (f) Hess’ law');

// ======================= 11 CYCLES FROM ΔfH =======================
reg(D.contentSlide({
  title: 'Hess Cycles Using Enthalpies of Formation',
  subtitle: 'Specification 3.2.1 (f)(ii)',
  tag: '3.2.1 (f)', caption: 'formation arrows point UP from the elements',
  draw: (s, p) => {
    cycle(s, { x: 0.85, y: 1.85, w: 5.3, h: 2.4, A: 'CaCO₃(s)', B: 'CaO(s) + CO₂(g)', Cb: 'Ca(s) + C(s) + 1½O₂(g)', top: 'ΔrH', left: `ΔfH(CaCO₃) = ${FH.CaCO3}`, right: `${FH.CaO} + (${FH.CO2})`, up: true, bw: 2.2 });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.55, 5.3, `**ΔrH = ΣΔfH(products) − ΣΔfH(reactants)**\n= (${FH.CaO} + ${FH.CO2}) − (${FH.CaCO3}) = **${sg(H2)} kJ mol⁻¹**`, { size: 12, h: 1.1 });
  },
  head: 'Key ideas',
  lines: [
    'Put the **elements** at the bottom: formation arrows go **up** to reactants and products.',
    'Route: elements → reactants is **against** the direct route, so its sign changes.',
    '**ΔrH = ΣΔfH(products) − ΣΔfH(reactants)**.',
    'Remember: ΔfH of an **element** = **0**; multiply by the coefficients.',
  ],
  worked: { head: 'Worked example', q: 'Use ΔfH data to find ΔcH of methane (CO₂ −394, H₂O(l) −286, CH₄ −75).',
    steps: [['Products', `${FH.CO2} + 2(${FH.H2O}) = ${FH.CO2 + 2 * FH.H2O}`], ['Reactants', `${FH.CH4} + 2(0) = ${FH.CH4}`], ['ΔcH', `${FH.CO2 + 2 * FH.H2O} − (${FH.CH4}) = ${sg(H1)} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is ΔfH of O₂ left out of the calculation?',
  notes: `QUICK CHECK ANSWER: O₂ is an element in its standard state, so ΔfH = 0.\nSpec 3.2.1 (f)(ii): enthalpy change of reaction from enthalpy changes of formation. ${EQ['CaCO3']}: ΔrH = ${sg(H2)} kJ mol⁻¹. Data (kJ mol⁻¹): ΔfH CaCO₃ ${FH.CaCO3}, CaO ${FH.CaO}, CO₂ ${FH.CO2}, H₂O(l) ${FH.H2O}, CH₄ ${FH.CH4}. Calculations asserted in the build script.`,
}), '3.2.1 (f) Formation cycles');

// ======================= 12 CYCLES FROM ΔcH =======================
reg(D.contentSlide({
  title: 'Hess Cycles Using Enthalpies of Combustion',
  subtitle: 'Specification 3.2.1 (f)(i)',
  tag: '3.2.1 (f)', caption: 'combustion arrows point DOWN to the combustion products',
  draw: (s, p) => {
    cycle(s, { x: 0.85, y: 1.85, w: 5.3, h: 2.4, A: 'C(s) + 2H₂(g)', B: 'CH₄(g)', Cb: 'CO₂(g) + 2H₂O(l)', top: 'ΔfH(CH₄)', left: `${CH.C} + 2(${CH.H2})`, right: `ΔcH(CH₄) = ${CH.CH4}`, up: false, bw: 2.1 });
    label(s, 2.4, 3.15, 2.2, '+ 2O₂', { size: 10, h: 0.26, color: C.grey });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.55, 5.3, `**ΔrH = ΣΔcH(reactants) − ΣΔcH(products)**\n= (${CH.C} + 2 × ${CH.H2}) − (${CH.CH4}) = **${sg(H4)} kJ mol⁻¹**`, { size: 12, h: 1.1 });
  },
  head: 'Key ideas',
  lines: [
    'Put the **combustion products** (CO₂ and H₂O) at the bottom: combustion arrows go **down**.',
    'The route goes **down** from the reactants, then **up** against the product arrow, so ΔcH(products) changes sign.',
    '**ΔrH = ΣΔcH(reactants) − ΣΔcH(products)**: the **opposite** way round to formation.',
    'Used for **ΔfH** of organic compounds, which cannot be measured directly.',
  ],
  worked: { head: 'Worked example', q: 'Find ΔfH of ethanol (ΔcH: C −394, H₂ −286, C₂H₅OH −1367).',
    steps: [['Reactants', `2(${CH.C}) + 3(${CH.H2}) = ${2 * CH.C + 3 * CH.H2}`], ['Products', `${CH.C2H5OH}`], ['ΔfH', `${2 * CH.C + 3 * CH.H2} − (${CH.C2H5OH}) = ${sg(H5)} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Which formula uses Σreactants − Σproducts: formation or combustion?',
  notes: `QUICK CHECK ANSWER: combustion.\nSpec 3.2.1 (f)(i): enthalpy change of reaction from enthalpy changes of combustion. ${EQ['fH CH4']}: ${sg(H4)} kJ mol⁻¹ (data −75); ${EQ['fH EtOH']}: ${sg(H5)} kJ mol⁻¹ (data −277). Calculations asserted in the build script.`,
}), '3.2.1 (f) Combustion cycles');

// ======================= 13 PRACTICE: HESS =======================
{
  const s = D.contentHeader('Practice: Hess Cycle Calculations', 'Specification 3.2.1 (f) • draw the cycle, then use the right formula', { tag: '3.2.1 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Find ΔH for C₂H₄(g) + H₂(g) → C₂H₆(g). ΔcH: C₂H₄ ${CH.C2H4}, H₂ ${CH.H2}, C₂H₆ ${CH.C2H6} kJ mol⁻¹.`,
    [['Data type', 'combustion: Σreactants − Σproducts'], ['Reactants', `${CH.C2H4} + (${CH.H2}) = ${CH.C2H4 + CH.H2}`], ['Products', `${CH.C2H6}`], ['ΔH', `${CH.C2H4 + CH.H2} − (${CH.C2H6})`], ['Answer', `${sg(H6)} kJ mol⁻¹`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Use ΔfH (CO₂ ${FH.CO2}, H₂O ${FH.H2O}, CH₄ ${FH.CH4}) to find ΔcH of methane.`,
    `**2** Fe₂O₃(s) + 2Al(s) → Al₂O₃(s) + 2Fe(s). ΔfH: Fe₂O₃ ${FH.Fe2O3}, Al₂O₃ ${FH.Al2O3}. Find ΔrH.`,
    `**3** Compare your answer to My turn with the bond-enthalpy value (${sg(B4.dH)}). Why do they differ?`,
    '**4** Why is ΔfH of Fe and Al zero?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which Hess formula would you use if you were given **ΔfH** data?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${FH.CO2} + 2(${FH.H2O}) − (${FH.CH4}) = ${sg(H1)} kJ mol⁻¹. 2) ${FH.Al2O3} − (${FH.Fe2O3}) = ${sg(H3)} kJ mol⁻¹. 3) Hess uses actual values for these compounds; bond enthalpies are averages. 4) Elements in their standard states.\nQUICK CHECK: ΣΔfH(products) − ΣΔfH(reactants).\nAll values asserted in the build script.`);
  reg(s, 'Practice: Hess cycles');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.2.1 (f) • formation and combustion cycles', [
  { q: 'State **Hess’ law**.', marks: 1, ms: 'The enthalpy change is independent of the route, if start and end conditions are the same (1).' },
  { q: `Calculate ΔrH for CaCO₃(s) → CaO(s) + CO₂(g). ΔfH: CaCO₃ ${FH.CaCO3}, CaO ${FH.CaO}, CO₂ ${FH.CO2} kJ mol⁻¹.`, marks: 2, ms: `(${FH.CaO} + ${FH.CO2}) − (${FH.CaCO3}) (1); ${sg(H2)} kJ mol⁻¹ (1).` },
  { q: `Calculate ΔfH of methane. ΔcH: C ${CH.C}, H₂ ${CH.H2}, CH₄ ${CH.CH4} kJ mol⁻¹.`, marks: 3, ms: `Cycle / correct formula Σreactants − Σproducts (1); ${CH.C} + 2(${CH.H2}) − (${CH.CH4}) (1); ${sg(H4)} kJ mol⁻¹ (1).` },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 UNFAMILIAR: HYDRATION =======================
reg(D.contentSlide({
  title: 'Unfamiliar Cycles: Hydrating Copper Sulfate',
  subtitle: 'Specification 3.2.1 (f)(iii) • PAG 3',
  tag: '3.2.1 (f)', pag: 3, caption: 'both solids dissolve to give the same solution; the hydration cannot be measured directly',
  draw: (s, p) => {
    cycle(s, { x: 0.85, y: 1.85, w: 5.3, h: 2.4, A: 'CuSO₄(s) + 5H₂O(l)', B: 'CuSO₄•5H₂O(s)', Cb: 'CuSO₄(aq)', top: 'ΔH (hydration)', left: `ΔH₁ = ${CU.anh}`, right: `ΔH₂ = +${CU.hyd}`, up: false, bw: 2.2 });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.55, 5.3, `ΔH = ΔH₁ − ΔH₂ = ${CU.anh} − (+${CU.hyd}) = **${sg(H7)} kJ mol⁻¹**`, { size: 12, h: 1.1 });
  },
  head: 'Key ideas',
  lines: [
    'Some enthalpy changes **cannot be measured**: you cannot add exactly 5 H₂O to solid CuSO₄ and measure ΔT.',
    'Measure **two** reactions that **can** be done: dissolving each solid in water (calorimetry, PAG 3).',
    'Both give the **same** solution, so they share the bottom of the cycle.',
    'Follow the arrows: down ΔH₁, then **up** ΔH₂ (against the arrow: **change sign**).',
  ],
  worked: { head: 'Exam technique', q: 'How do you handle an arrow you travel against?',
    steps: [['Direct', 'reactants → products'], ['Indirect', 'down ΔH₁, then up against ΔH₂'], ['Answer', 'ΔH = ΔH₁ − ΔH₂']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the measured ΔH₂ (dissolving the hydrated salt) endothermic but ΔH₁ exothermic?',
  notes: `QUICK CHECK ANSWER: anhydrous CuSO₄ releases energy as its ions become hydrated by water; the hydrated salt is already hydrated, so dissolving it needs energy to break up the lattice.\nSpec 3.2.1 (f)(iii): enthalpy changes from unfamiliar enthalpy cycles. ${EQ['hydration']}. Typical values: ΔH₁ ≈ −66, ΔH₂ ≈ +11 kJ mol⁻¹; ΔH = ${sg(H7)} kJ mol⁻¹ (asserted).`,
}), '3.2.1 (f) Hydration cycle');

// ======================= 16 UNFAMILIAR: MgO =======================
reg(D.contentSlide({
  title: 'Unfamiliar Cycles: ΔfH of Magnesium Oxide',
  subtitle: 'Specification 3.2.1 (f)(iii)',
  tag: '3.2.1 (f)', pag: 3, caption: 'combine equations like algebra: they add up to the target equation',
  draw: (s, p) => {
    const rows = [['a', 'Mg HCl', MG.a, '× 1'], ['b', 'MgO HCl', MG.b, 'reverse (× −1)'], ['c', 'fH H2O', MG.w, '× 1']];
    rows.forEach(([l, k, v, how], i) => {
      const y = 1.5 + i * 0.78;
      label(s, 0.75, y, 0.3, `**${l}**`, { size: 12, h: 0.48, color: C.blue });
      eqBox(s, 1.05, y, 3.85, k, { size: 10.5 });
      label(s, 4.95, y - 0.02, 1.35, `**${sg(v)}**\n${how}`, { size: 10, h: 0.52, align: 'left', color: i === 1 ? C.red : C.ink });
    });
    line(s, 0.85, 3.85, 6.15, 3.85, C.ink, 1.5);
    eqBox(s, 1.05, 4.0, 3.85, 'fH MgO', { size: 12, fill: C.cream });
    label(s, 0.85, 4.6, 5.3, `ΔfH = a − b + c = ${MG.a} − (${MG.b}) + (${MG.w}) = **${sg(H8)} kJ mol⁻¹**`, { size: 12, h: 0.5 });
    label(s, 0.85, 5.1, 5.3, 'MgCl₂(aq), HCl(aq), H₂ and H₂O all cancel', { size: 10, h: 0.28, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'Burning Mg to measure ΔfH(MgO) directly is hard (bright flame, energy lost as light).',
    'Instead, react **Mg** and **MgO** with **HCl** (easy calorimetry) and use known **ΔfH(H₂O)**.',
    'Arrange the equations so unwanted species **cancel**: **reversing** an equation **reverses the sign** of ΔH.',
    'Check: the equations must **add up** to Mg(s) + ½O₂(g) → MgO(s).',
  ],
  worked: { head: 'Exam technique', q: 'How do you know which equation to reverse?',
    steps: [['Target', 'MgO must be a product'], ['Equation b', 'has MgO as a reactant'], ['Answer', 'reverse b, so use −ΔH(b)']], size: 11 },
  workedH: 1.75,
  qc: 'Why does MgCl₂(aq) cancel out?',
  notes: `QUICK CHECK ANSWER: it is a product in (a) and, after reversing, a reactant in (b), in the same amount.\nSpec 3.2.1 (f)(iii). The build script adds a − b + c species by species and asserts the result is exactly Mg + ½O₂ → MgO; ΔfH = ${sg(H8)} kJ mol⁻¹ (data −602). Values: a ${MG.a}, b ${MG.b}, ΔfH(H₂O) ${MG.w} kJ mol⁻¹.`,
}), '3.2.1 (f) MgO cycle');

// ======================= 17 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.2.1 (f) • unfamiliar cycles', [
  { q: 'Explain why the enthalpy change for CuSO₄(s) + 5H₂O(l) → CuSO₄•5H₂O(s) cannot be measured directly.', marks: 1, ms: 'Cannot add exactly 5 moles of water / anhydrous solid would partly dissolve / reaction not controllable (1).' },
  { q: `ΔH for dissolving anhydrous CuSO₄ is ${CU.anh} and for the hydrated salt +${CU.hyd} kJ mol⁻¹. Calculate the enthalpy of hydration.`, marks: 2, ms: `ΔH = ${CU.anh} − (+${CU.hyd}) (1); ${sg(H7)} kJ mol⁻¹ (1).` },
  { q: `Mg + 2HCl: ${MG.a}; MgO + 2HCl: ${MG.b}; ΔfH(H₂O): ${MG.w} kJ mol⁻¹. Calculate ΔfH of MgO.`, marks: 3, ms: `Correct combination a − b + c (1); ${MG.a} + ${-MG.b} + (${MG.w}) (1); ${sg(H8)} kJ mol⁻¹ (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 18 SUMMARY: METHODS =======================
{
  const s = D.contentHeader('Summary: Three Ways to Find ΔH Indirectly', 'Specification 3.2.1 (e)–(f) • pick the method from the data you are given', { tag: 'Summary' });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['Average bond enthalpies', 'ΔH = Σ(bonds broken) − Σ(bonds made)', 'gaseous species only; approximate (averages)'],
    ['Enthalpies of formation', 'ΔH = ΣΔfH(products) − ΣΔfH(reactants)', 'elements = 0; cycle arrows point up'],
    ['Enthalpies of combustion', 'ΔH = ΣΔcH(reactants) − ΣΔcH(products)', 'cycle arrows point down to CO₂ + H₂O'],
    ['Unfamiliar cycle', 'follow the arrows; reverse = change sign', 'check equations add up to the target'],
  ];
  s.addTable([[HDR('Data given'), HDR('Formula'), HDR('Watch out')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fontFace: j === 1 ? 'Georgia' : 'Calibri', fontSize: j === 1 ? 13 : 12, color: j === 1 ? C.ink : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [2.9, 5.4, 4.13], rowH: 0.85, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Why do formation and combustion formulas have products and reactants the **opposite** way round?');
  D.notes(s, 'QUICK CHECK ANSWER: formation arrows point UP from elements to compounds; combustion arrows point DOWN from compounds to CO₂ and H₂O, so the route against the direct reaction is reversed.');
  reg(s, 'Summary: methods');
}

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Average bond enthalpy', 'Energy to break 1 mol of a bond (gas), averaged.'],
  ['Bond breaking', 'Endothermic: energy taken in.'],
  ['Bond making', 'Exothermic: energy released.'],
  ['Σ broken − Σ made', 'ΔH from bond enthalpies.'],
  ['Gaseous state', 'Required for bond enthalpy values.'],
  ['Hess’ law', 'ΔH independent of route.'],
  ['Enthalpy cycle', 'Direct and indirect routes between states.'],
  ['Indirect determination', 'ΔH found without measuring it directly.'],
  ['Formation cycle', 'Elements at the bottom; arrows up.'],
  ['Combustion cycle', 'CO₂ + H₂O at the bottom; arrows down.'],
  ['Reversing a step', 'Change the sign of ΔH.'],
  ['Multiplying a step', 'Multiply ΔH by the same factor.'],
  ['ΔfH of an element', 'Zero in its standard state.'],
  ['Hydration enthalpy (salt)', 'Anhydrous → hydrated salt.'],
  ['Conservation of energy', 'Why Hess’ law works.'],
  ['Data-book value', 'Differs: averages, states, heat loss.'],
], { notes: 'Cover-and-recall. Always write the formula you are using before substituting.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('A student wants ΔfH of magnesium oxide. Mg(s) + 2HCl(aq): ΔH = −467 kJ mol⁻¹. MgO(s) + 2HCl(aq): ΔH = −151 kJ mol⁻¹. ΔfH(H₂O(l)) = −286 kJ mol⁻¹.', [
  { l: 'a', q: 'State **Hess’ law**.', marks: 1, ms: 'Enthalpy change is independent of route, for the same start and end conditions (1).' },
  { l: 'b', q: 'Suggest why ΔfH of MgO is not measured directly by burning magnesium.', marks: 1, ms: 'Energy lost as light / hard to measure heat from a bright, fast flame / MgO forms a coating (1).' },
  { l: 'c', q: 'Calculate ΔfH of MgO, showing how the equations combine.', marks: 3, ms: `a − b + c (1); −467 + 151 − 286 (1); ${sg(H8)} kJ mol⁻¹ (1).` },
  { l: 'd', q: 'Define **average bond enthalpy**.', marks: 2, ms: 'Energy to break one mole of a bond in gaseous molecules (1); averaged over many compounds (1).' },
  { l: 'e', q: 'Calculate ΔH for H₂(g) + Cl₂(g) → 2HCl(g). (H–H 436, Cl–Cl 243, H–Cl 432 kJ mol⁻¹)', marks: 2, ms: `Broken 679, made 864 (1); ΔH = ${sg(B2.dH)} kJ mol⁻¹ (1).` },
  { l: 'f', q: 'Explain, in terms of bonds, why the reaction in (e) is exothermic.', marks: 2, ms: 'Energy released making 2 H–Cl bonds (1); is greater than energy taken in breaking H–H and Cl–Cl (1).' },
  { l: 'g', q: 'Give one reason why a bond-enthalpy answer may differ from a Hess value.', marks: 2, ms: 'Bond enthalpies are averages (1); not specific to the compounds in this reaction / assume gaseous species (1).' },
], 13, { subtitle: 'Specification 3.2.1 (e)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define average bond enthalpy and explain why bond enthalpies are always positive.', marks: 2, ms: 'Energy to break 1 mol of a bond in gaseous molecules, averaged (1); breaking bonds always needs energy (endothermic) (1).' },
  { n: '2', q: 'Use bond enthalpies (C–H 413, Cl–Cl 243, C–Cl 346, H–Cl 432) to find ΔH for CH₄ + Cl₂ → CH₃Cl + HCl.', marks: 3, ms: `Broken ${B6.br} (1); made ${B6.mk} (1); ΔH = ${sg(B6.dH)} kJ mol⁻¹ (1).` },
  { n: '3', q: `Use ΔfH (CO₂ ${FH.CO2}, H₂O(l) ${FH.H2O}, CH₄ ${FH.CH4}) to calculate ΔcH of methane. Draw the cycle.`, marks: 3, ms: `Cycle with elements at the bottom (1); ${FH.CO2} + 2(${FH.H2O}) − (${FH.CH4}) (1); ${sg(H1)} kJ mol⁻¹ (1).` },
  { n: '4', q: `Use ΔcH (C₂H₄ ${CH.C2H4}, H₂ ${CH.H2}, C₂H₆ ${CH.C2H6}) to calculate ΔH for C₂H₄ + H₂ → C₂H₆.`, marks: 3, ms: `Σreactants − Σproducts (1); ${CH.C2H4} + (${CH.H2}) − (${CH.C2H6}) (1); ${sg(H6)} kJ mol⁻¹ (1).` },
  { n: '5', q: `**Extended response.** The ΔH for C₂H₄ + H₂ → C₂H₆ is ${sg(B4.dH)} kJ mol⁻¹ from bond enthalpies and ${sg(H6)} kJ mol⁻¹ from a Hess cycle. Explain both methods and why the values differ.`, marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Bond enthalpies: ΔH = Σ(bonds broken) − Σ(bonds made).',
    `Broken C=C + H–H (+4 C–H); made C–C + 2 extra C–H; ${sg(B4.dH)} kJ mol⁻¹.`,
    'Hess: combustion data, ΔH = ΣΔcH(reactants) − ΣΔcH(products).',
    `${CH.C2H4} + (${CH.H2}) − (${CH.C2H6}) = ${sg(H6)} kJ mol⁻¹.`,
    'Bond enthalpies are averages over many compounds, not exact for ethene/ethane.',
    'Hess uses measured values for the actual compounds, so it is more accurate.',
  ], 'Level 3 answers carry out or describe both calculations correctly AND explain the difference in terms of average bond enthalpies.');
}
D.homework('Answer every question. Write the formula before substituting.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.2.1_B_BondEnthalpiesHess.pptx')).then(() => { console.log(SLIDES.join('\n')); });
