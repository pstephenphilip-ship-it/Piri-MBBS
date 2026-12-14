// build_6_2_5_B.js — OCR A Level Chemistry A (H432) 6.2.5 Organic synthesis, part B: synthetic routes.
// Molecules with several functional groups (identify groups, predict properties and reactions);
// multi-stage synthetic routes using the full A level reaction map (routes found by search, tracking carbons added).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_5_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, parseF, draw, chain, molFormula } = require('./alevel_common');

const DECK = {
  code: '6.2.5',
  title: 'Organic synthesis B: synthetic routes',
  subtitle: 'Functional groups, predicting reactions and multi-stage routes',
  specRange: '6.2.5 (b)–(c)',
  paper: 'Papers 2 and 3',
  keywords: ['Functional group', 'Multifunctional molecule', 'Reagents', 'Conditions', 'Synthetic route', 'Chain extension'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const ns = { noStates: true };

// ======================= REACTION MAP (A level) — edges carry carbons added =======================
const EDGES = [
  ['alkane', 'haloalkane', 'X₂, UV light', 'radical substitution', 0],
  ['alkene', 'alkane', 'H₂, Ni, 150 °C', 'addition', 0],
  ['alkene', 'haloalkane', 'HX, room temp.', 'electrophilic addition', 0],
  ['alkene', 'alcohol', 'H₂O(g), H₃PO₄ catalyst', 'addition (hydration)', 0],
  ['haloalkane', 'alcohol', 'NaOH(aq), reflux', 'nucleophilic substitution', 0],
  ['haloalkane', 'nitrile', 'KCN in ethanol, reflux', 'nucleophilic substitution', 1],
  ['haloalkane', 'amine', 'excess NH₃ in ethanol', 'nucleophilic substitution', 0],
  ['alcohol', 'haloalkane', 'NaX + H₂SO₄, reflux', 'substitution', 0],
  ['alcohol', 'alkene', 'conc. H₃PO₄, heat', 'elimination (dehydration)', 0],
  ['alcohol', 'aldehyde', '1°: Cr₂O₇²⁻/H⁺, distil', 'oxidation', 0],
  ['alcohol', 'ketone', '2°: Cr₂O₇²⁻/H⁺, reflux', 'oxidation', 0],
  ['alcohol', 'carboxylic acid', '1°: excess Cr₂O₇²⁻/H⁺, reflux', 'oxidation', 0],
  ['alcohol', 'ester', 'RCOOH + conc. H₂SO₄ (or RCOCl)', 'esterification', 0],
  ['aldehyde', 'carboxylic acid', 'Cr₂O₇²⁻/H⁺, reflux', 'oxidation', 0],
  ['aldehyde', 'alcohol', 'NaBH₄', 'reduction (nucleophilic addition)', 0],
  ['ketone', 'alcohol', 'NaBH₄', 'reduction (nucleophilic addition)', 0],
  ['aldehyde', 'hydroxynitrile', 'NaCN + H₂SO₄', 'nucleophilic addition', 1],
  ['ketone', 'hydroxynitrile', 'NaCN + H₂SO₄', 'nucleophilic addition', 1],
  ['hydroxynitrile', 'hydroxy acid', 'dil. HCl, reflux', 'hydrolysis', 0],
  ['nitrile', 'carboxylic acid', 'dil. HCl, reflux', 'hydrolysis', 0],
  ['nitrile', 'amine', 'H₂, Ni', 'reduction', 0],
  ['carboxylic acid', 'acyl chloride', 'SOCl₂', 'substitution', 0],
  ['carboxylic acid', 'ester', 'alcohol + conc. H₂SO₄', 'esterification', 0],
  ['acyl chloride', 'ester', 'alcohol (or phenol)', 'addition–elimination', 0],
  ['acyl chloride', 'amide', 'NH₃ or amine', 'addition–elimination', 0],
  ['acyl chloride', 'carboxylic acid', 'water', 'hydrolysis', 0],
  ['ester', 'carboxylic acid', 'dil. acid, reflux', 'hydrolysis', 0],
  ['ester', 'carboxylate salt', 'NaOH(aq), reflux', 'hydrolysis', 0],
  ['benzene', 'nitrobenzene', 'conc. HNO₃ + conc. H₂SO₄, < 55 °C', 'electrophilic substitution', 0],
  ['nitrobenzene', 'phenylamine', 'Sn + conc. HCl, then NaOH', 'reduction', 0],
  ['benzene', 'halobenzene', 'X₂ + halogen carrier', 'electrophilic substitution', 0],
  ['benzene', 'alkylbenzene', 'RCl + AlCl₃', 'Friedel–Crafts alkylation', 1],
  ['benzene', 'aromatic ketone', 'RCOCl + AlCl₃', 'Friedel–Crafts acylation', 2],
  ['aromatic ketone', 'aromatic alcohol', 'NaBH₄', 'reduction', 0],
  ['phenylamine', 'amide', 'RCOCl', 'addition–elimination', 0],
];
// breadth-first search over (group, carbons added) so chain extension can be required
function route(a, b, dC = 0) {
  const key = (n, c) => n + '|' + c, start = key(a, 0), goal = key(b, dC), prev = { [start]: null }, q = [[a, 0]];
  while (q.length) {
    const [n, c] = q.shift(); if (key(n, c) === goal) break;
    EDGES.filter(e => e[0] === n && c + e[4] <= dC).forEach(e => { const k = key(e[1], c + e[4]); if (!(k in prev)) { prev[k] = [e, key(n, c)]; q.push([e[1], c + e[4]]); } });
  }
  if (!(goal in prev)) return null;
  const steps = []; let k = goal; while (prev[k]) { steps.unshift(prev[k][0]); k = prev[k][1]; } return steps;
}
const RTS = [
  ['alkene', 'carboxylic acid', 0, 2], ['alkene', 'carboxylic acid', 1, 3], ['alcohol', 'amine', 0, 2], ['alcohol', 'amine', 1, 3],
  ['benzene', 'phenylamine', 0, 2], ['benzene', 'aromatic alcohol', 2, 2], ['aldehyde', 'hydroxy acid', 1, 2], ['ketone', 'ester', 0, 2],
  ['carboxylic acid', 'amide', 0, 2], ['alkane', 'nitrile', 1, 2], ['alkene', 'amine', 1, 3], ['alkane', 'ester', 0, 3],
];
RTS.forEach(([a, b, c, n]) => assert.strictEqual(route(a, b, c).length, n, `${a}→${b} (+${c}C)`));
assert.strictEqual(route('carboxylic acid', 'alkene', 0), null); // no direct way back on this map
const RT = (a, b, c = 0) => route(a, b, c).map(e => `${e[1]} (${e[2]})`).join(' → ');

// ======================= EQUATIONS (checked) =======================
// route: ethene → propanoic acid (+1 C)
eq('r1', [[1, 'C2H4', 'g'], [1, 'HBr', 'g']], [[1, 'C2H5Br', 'l']]);
eq('r2', [[1, 'C2H5Br', 'l'], [1, 'KCN', 's']], [[1, 'C2H5CN', 'l'], [1, 'KBr', 's']]);
eq('r3', [[1, 'C2H5CN', 'l'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'C2H5COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
// route: benzene → phenylamine
eq('b1', [[1, 'C6H6', 'l'], [1, 'HNO3', 'l']], [[1, 'C6H5NO2', 'l'], [1, 'H2O', 'l']]);
eq('b2', [[1, 'C6H5NO2'], [6, '[H]']], [[1, 'C6H5NH2'], [2, 'H2O']], ns);
// route: benzene → 1-phenylethanol
eq('k1', [[1, 'C6H6', 'l'], [1, 'CH3COCl', 'l']], [[1, 'C6H5COCH3', 'l'], [1, 'HCl', 'g']]);
eq('k2', [[1, 'C6H5COCH3'], [2, '[H]']], [[1, 'C6H5CH(OH)CH3']], ns);
// route: propan-1-ol → butylamine (+1 C)
eq('p1', [[1, 'CH3CH2CH2OH', 'l'], [1, 'NaBr', 's'], [1, 'H2SO4', 'l']], [[1, 'CH3CH2CH2Br', 'l'], [1, 'NaHSO4', 's'], [1, 'H2O', 'l']]);
eq('p2', [[1, 'CH3CH2CH2Br', 'l'], [1, 'KCN', 's']], [[1, 'CH3CH2CH2CN', 'l'], [1, 'KBr', 's']]);
eq('p3', [[1, 'CH3CH2CH2CN', 'l'], [2, 'H2', 'g']], [[1, 'CH3CH2CH2CH2NH2', 'l']]);
// route: ethanoic acid → N-methylethanamide
eq('a1', [[1, 'CH3COOH', 'l'], [1, 'SOCl2', 'l']], [[1, 'CH3COCl', 'l'], [1, 'SO2', 'g'], [1, 'HCl', 'g']]);
eq('a2', [[1, 'CH3COCl', 'l'], [2, 'CH3NH2', 'aq']], [[1, 'CH3CONHCH3', 's'], [1, 'CH3NH3Cl', 'aq']]);
// route: ethanal → 2-hydroxypropanoic acid (+1 C)
eq('h1', [[1, 'CH3CHO', 'l'], [1, 'HCN', 'aq']], [[1, 'CH3CH(OH)CN', 'aq']]);
eq('h2', [[1, 'CH3CH(OH)CN', 'aq'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'CH3CH(OH)COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
const cn = f => parseF(f).atoms.C;
assert.strictEqual(cn('C2H5COOH') - cn('C2H4'), route('alkene', 'carboxylic acid', 1).reduce((t, e) => t + e[4], 0));
assert.strictEqual(cn('CH3CH2CH2CH2NH2') - cn('CH3CH2CH2OH'), 1);

// ======================= MULTIFUNCTIONAL MOLECULES (checked) =======================
// P: 4-hydroxybut-2-enoic acid; Y: tyrosine; M: methyl 4-hydroxybenzoate
const P = chain(4, { dbl: [2], subs: [[1, 'O'], [4, 'O', 2, 'up'], [4, 'O', 1, 'right']] });
assert.strictEqual(molFormula(P), 'C4H6O3');
const MOLS = {
  P: { name: '4-hydroxybut-2-enoic acid', f: 'HOCH2CH=CHCOOH', groups: ['primary alcohol', 'alkene', 'carboxylic acid'] },
  Y: { name: 'tyrosine', f: 'HOC6H4CH2CH(NH2)COOH', groups: ['phenol', 'amine', 'carboxylic acid'], paraBlocked: true },
  M: { name: 'methyl 4-hydroxybenzoate', f: 'HOC6H4COOCH3', groups: ['phenol', 'ester'], paraBlocked: true },
};
assert.strictEqual(molFormula(P).replace(/\d/g, ''), 'CHO');
// moles of reagent reacting per mole of molecule, by group
const REACT = {
  'NaOH(aq)': { 'carboxylic acid': 1, phenol: 1, ester: 1 },
  'Na₂CO₃(aq)': { 'carboxylic acid': 0.5 },
  'Na(s)': { 'primary alcohol': 1, phenol: 1, 'carboxylic acid': 1 },
  'Br₂': { alkene: 1, phenol: 3 },
  'HCl(aq)': { amine: 1 },
  'H₂, Ni': { alkene: 1 },
  'Cr₂O₇²⁻/H⁺ (reflux)': { 'primary alcohol': 2 },
};
function molesOf(m, reagent) {
  return MOLS[m].groups.reduce((t, g) => {
    let v = REACT[reagent][g] || 0;
    if (g === 'phenol' && reagent === 'Br₂' && MOLS[m].paraBlocked) v = 2; // only two free 2-/6- positions
    return t + v;
  }, 0);
}
// cross-check each predicted mole ratio against a balanced equation
const XC = [
  ['P', 'Br₂', 'P Br2', [[1, 'HOCH2CHCHCOOH', 'l'], [1, 'Br2', 'aq']], [[1, 'HOCH2CHBrCHBrCOOH', 'aq']]],
  ['P', 'Na(s)', 'P Na', [[1, 'HOCH2CHCHCOOH', 'l'], [2, 'Na', 's']], [[1, 'NaOCH2CHCHCOONa', 's'], [1, 'H2', 'g']]],
  ['P', 'NaOH(aq)', 'P NaOH', [[1, 'HOCH2CHCHCOOH', 'l'], [1, 'NaOH', 'aq']], [[1, 'HOCH2CHCHCOONa', 'aq'], [1, 'H2O', 'l']]],
  ['P', 'H₂, Ni', 'P H2', [[1, 'HOCH2CHCHCOOH', 'l'], [1, 'H2', 'g']], [[1, 'HOCH2CH2CH2COOH', 'l']]],
  ['P', 'Cr₂O₇²⁻/H⁺ (reflux)', 'P ox', [[1, 'HOCH2CHCHCOOH'], [2, '[O]']], [[1, 'HOOCCHCHCOOH'], [1, 'H2O']], ns],
  ['Y', 'NaOH(aq)', 'Y NaOH', [[1, 'HOC6H4CH2CH(NH2)COOH', 's'], [2, 'NaOH', 'aq']], [[1, 'NaOC6H4CH2CH(NH2)COONa', 'aq'], [2, 'H2O', 'l']]],
  ['Y', 'Na₂CO₃(aq)', 'Y carbonate', [[2, 'HOC6H4CH2CH(NH2)COOH', 's'], [1, 'Na2CO3', 'aq']], [[2, 'HOC6H4CH2CH(NH2)COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]],
  ['Y', 'HCl(aq)', 'Y HCl', [[1, 'HOC6H4CH2CH(NH2)COOH', 's'], [1, 'HCl', 'aq']], [[1, 'HOC6H4CH2CH(NH3Cl)COOH', 'aq']]],
  ['Y', 'Br₂', 'Y Br2', [[1, 'HOC6H4CH2CH(NH2)COOH', 's'], [2, 'Br2', 'aq']], [[1, 'HOC6H2Br2CH2CH(NH2)COOH', 's'], [2, 'HBr', 'aq']]],
  ['M', 'NaOH(aq)', 'M NaOH', [[1, 'HOC6H4COOCH3', 's'], [2, 'NaOH', 'aq']], [[1, 'NaOC6H4COONa', 'aq'], [1, 'CH3OH', 'aq'], [1, 'H2O', 'l']]],
];
XC.forEach(([m, r, k, l, rr, o]) => {
  eq(k, l, rr, o || {});
  const coef = l.find(([, f]) => !/HOC|HOCH/.test(f))[0] / l.find(([, f]) => /HOC|HOCH/.test(f))[0];
  calc(`mol ${r} per ${m}`, molesOf(m, r), coef);
});
// displayed versions with C=C shown
const SHOWP = k => EQ[k].replace(/HOCH₂CHCHCO/g, 'HOCH₂CH=CHCO').replace(/NaOCH₂CHCHCO/g, 'NaOCH₂CH=CHCO').replace(/HOOCCHCHCO/g, 'HOOCCH=CHCO');
['P Br2', 'P Na', 'P NaOH', 'P H2', 'P ox'].forEach(k => { EQ[k] = SHOWP(k); });
assert(EQ['P Na'].includes('CH=CH'));

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: o.align || 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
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
// horizontal route: boxes joined by labelled arrows
function routeDraw(s, x, y, w, nodes, reagents, o = {}) {
  const n = nodes.length, bw = o.bw || 1.15, gap = (w - n * bw) / (n - 1);
  nodes.forEach((t, i) => {
    const bx = x + i * (bw + gap);
    box(s, bx, y, bw, 0.62, C.white, i === n - 1 ? 'C62828' : C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 });
    label(s, bx, y, bw, `**${t}**`, { size: o.size || 9.5, h: 0.62 });
    if (i < n - 1) {
      D.arrow(s, bx + bw + 0.04, y + 0.31, bx + bw + gap - 0.04, y + 0.31, C.ink, 1.5);
      label(s, bx + bw - 0.1, y + 0.68, gap + 0.2, reagents[i], { size: o.rsize || 8.5, h: 0.5, color: C.blue });
    }
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Organic synthesis B: synthetic routes',
  titleSize: 30,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: '→', text: 'Molecules with several functional groups, the reagent summary, and planning multi-stage routes' },
    { icon: '✓', text: 'Routes found by a search of the reaction map (tracking carbons added); mole ratios checked against equations' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.5 Organic synthesis — synthetic routes: (b) for an organic molecule containing several functional groups: (i) identification of individual functional groups, (ii) prediction of properties and reactions; (c) multi-stage synthetic routes for preparing organic compounds. Letters from memory: see SPEC_6_2_5.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.5 (b)', text: '**Identify** each functional group in a complex molecule.' },
  { code: '6.2.5 (b)', text: 'Give **tests** that distinguish functional groups.' },
  { code: '6.2.5 (b)', text: '**Predict** the reactions of each group with a reagent.' },
  { code: '6.2.5 (b)', text: 'Work out **moles of reagent** that react per molecule.' },
  { code: '6.2.5 (c)', text: 'Recall **reagents and conditions** for every conversion.' },
  { code: '6.2.5 (c)', text: 'Plan **two- and three-step** synthetic routes.' },
  { code: '6.2.5 (c)', text: 'Include **chain extension** (CN⁻, HCN, Friedel–Crafts).' },
  { code: '6.2.5 (c)', text: 'Write **equations** for each step of a route.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.5 (b), (c), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.5', [
  'Brings together **all of Modules 4 and 6**: every reaction is a possible route step.',
  'Part A covered the **practical** techniques for making and purifying products.',
  'Next: **6.3** chromatography and spectroscopy to identify products.',
  'Exam errors: missing **conditions**; wrong **carbon count**; reagents that attack **another group**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.1 • alcohols', q: 'Give the reagents to oxidise a primary alcohol to an aldehyde.' },
  { from: '6.1.2 • carbonyls', q: 'Name the reducing agent for carbonyl compounds.' },
  { from: '6.1.3 • acids', q: 'Which reagent converts a carboxylic acid into an acyl chloride?' },
  { from: '6.2.4 • C–C bonds', q: 'Give the reagents to convert a nitrile into an amine.' },
  { from: '6.1.1 • aromatics', q: 'Give the conditions for nitrating benzene.' },
  { from: '4.1.3 • alkenes', q: 'Give the test and result for a C=C bond.' },
], { subtitle: 'Recall from 4.1.3, 4.2.1, 6.1.1–6.1.3 and 6.2.4 • 6 minutes • no notes', notes: 'ANSWERS\n1. K₂Cr₂O₇ / H₂SO₄ (Cr₂O₇²⁻/H⁺), distil as it forms.\n2. NaBH₄.\n3. SOCl₂.\n4. H₂ with Ni catalyst.\n5. Conc. HNO₃ + conc. H₂SO₄, below 55 °C.\n6. Bromine water: orange → colourless.' }), 'Retrieval starter');

// ======================= 5 FUNCTIONAL GROUP TESTS =======================
reg(D.contentSlide({
  title: 'Identifying Functional Groups',
  subtitle: 'Specification 6.2.5 (b)',
  tag: '6.2.5 (b)', caption: 'chemical tests that pick out individual groups in a molecule',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.45, 1.9, 1.95], ['group', 'reagent', 'positive result'], [
      ['C=C', 'bromine water', 'orange → colourless'],
      ['1°/2° alcohol', 'Cr₂O₇²⁻/H⁺, warm', 'orange → green'],
      ['aldehyde', 'Tollens’ reagent', 'silver mirror'],
      ['C=O', '2,4-DNP', 'orange precipitate'],
      ['–COOH', 'Na₂CO₃(aq)', 'effervescence (CO₂)'],
      ['phenol', 'Br₂(aq)', 'white ppt; no fizz with CO₃²⁻'],
      ['haloalkane', 'AgNO₃ / ethanol', 'precipitate'],
    ], { size: 9.5, rowH: 0.5 });
  },
  head: 'Key ideas',
  lines: [
    'Treat each **functional group separately**: it reacts as it would on its own.',
    'One reagent can react with **more than one** group (e.g. NaOH with –COOH and phenol).',
    'Tests must be **selective**: Na₂CO₃ fizzes with –COOH but **not** with phenol.',
    'Alcohol test: 1° and 2° turn dichromate green; **3° does not**.',
  ],
  worked: { head: 'Exam technique', q: 'Distinguish phenol from benzoic acid.',
    steps: [['Reagent', 'Na₂CO₃(aq)'], ['Benzoic acid', 'effervescence'], ['Phenol', 'no effervescence (too weak an acid)']], size: 11 },
  workedH: 1.75,
  qc: 'Which test distinguishes an aldehyde from a ketone?',
  notes: 'QUICK CHECK ANSWER: Tollens’ reagent: silver mirror with the aldehyde, no change with the ketone (or acidified dichromate: orange → green only with the aldehyde).\nSpec 6.2.5 (b)(i); PAG 7.',
}), '6.2.5 (b) Group tests');

// ======================= 6 MULTIFUNCTIONAL: P =======================
const PR = ['Br₂', 'NaOH(aq)', 'Na(s)', 'H₂, Ni', 'Cr₂O₇²⁻/H⁺ (reflux)'];
reg(D.contentSlide({
  title: 'A Molecule with Three Groups',
  subtitle: 'Specification 6.2.5 (b)',
  tag: '6.2.5 (b)', caption: `${MOLS.P.name}: moles of reagent predicted from its groups`,
  draw: (s, p) => {
    skeletal(s, 1.9, 2.35, 0.6, P, { size: 11 });
    label(s, 4.3, 1.75, 1.8, '**primary alcohol**', { size: 9.5, h: 0.24, color: 'C62828', align: 'left' });
    label(s, 4.3, 2.05, 1.8, '**alkene (C=C)**', { size: 9.5, h: 0.24, color: '2E7D32', align: 'left' });
    label(s, 4.3, 2.35, 1.8, '**carboxylic acid**', { size: 9.5, h: 0.24, color: 'C62828', align: 'left' });
    table(s, 0.85, 3.25, 5.3, [2.1, 2.2, 1.0], ['reagent', 'group(s) reacting', 'mol / mol'], PR.map(r => [r, MOLS.P.groups.filter(g => REACT[r][g]).join(', '), String(molesOf('P', r))]), { size: 9.5, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    '**Br₂:** adds across C=C only.',
    '**NaOH:** neutralises –COOH only (alcohols are not acidic enough).',
    '**Na:** reacts with **both** –OH and –COOH, giving H₂.',
    '**Dichromate (reflux):** oxidises the 1° alcohol to –COOH.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for P with excess sodium.',
    steps: [['Groups', '–OH and –COOH (2 mol Na)'], ['Equation', EQ['P Na']], ['Gas', '1 mol H₂']], size: 10 },
  workedH: 1.75,
  qc: 'Write the equation for P + Br₂.',
  notes: `QUICK CHECK ANSWER: ${EQ['P Br2']}.\nSpec 6.2.5 (b)(ii). Moles of each reagent predicted from the groups and checked against balanced equations: ${['P Br2', 'P NaOH', 'P H2', 'P ox'].map(k => EQ[k]).join('; ')}.`,
}), '6.2.5 (b) Molecule P');

// ======================= 7 MULTIFUNCTIONAL: TYROSINE =======================
const YR = ['NaOH(aq)', 'Na₂CO₃(aq)', 'HCl(aq)', 'Br₂'];
reg(D.contentSlide({
  title: 'Predicting Reactions: Tyrosine',
  subtitle: 'Specification 6.2.5 (b)',
  tag: '6.2.5 (b)', caption: 'tyrosine has a phenol, an amine and a carboxylic acid group',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'HO–C₆H₄–CH₂–CH(NH₂)–COOH', { size: 14, h: 0.55 });
    table(s, 0.85, 2.35, 5.3, [1.6, 2.6, 1.1], ['reagent', 'group(s) reacting', 'mol / mol'], YR.map(r => [r, MOLS.Y.groups.filter(g => REACT[r][g]).join(', '), String(molesOf('Y', r))]), { size: 10, rowH: 0.45 });
    eqBox(s, 0.85, 4.75, 5.3, EQ['Y NaOH'], { size: 9.5, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**NaOH:** reacts with phenol **and** –COOH (2 mol).',
    '**Na₂CO₃:** only –COOH (phenol is too weak an acid): ½ mol.',
    '**HCl:** protonates the **amine** group.',
    '**Br₂(aq):** substitutes the ring at the 2 free positions next to –OH.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for tyrosine + bromine water.',
    steps: [['Group', 'phenol ring (para blocked)'], ['Equation', EQ['Y Br2']], ['Observation', 'decolourised; white solid']], size: 9.5 },
  workedH: 1.75,
  qc: 'How many moles of HCl react with one mole of tyrosine?',
  notes: `QUICK CHECK ANSWER: one (amine group): ${EQ['Y HCl']}.\nSpec 6.2.5 (b)(ii). Mole ratios predicted from groups and checked against balanced equations, including ${EQ['Y carbonate']}.`,
}), '6.2.5 (b) Tyrosine');

// ======================= 8 PRACTICE: PREDICTING =======================
{
  const s = D.contentHeader('Practice: Predicting Reactions', 'Specification 6.2.5 (b) • one group at a time', { tag: '6.2.5 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Methyl 4-hydroxybenzoate, HOC₆H₄COOCH₃, is heated with excess NaOH(aq). How many moles of NaOH react? Write the equation.',
    [['Groups', 'phenol + ester'], ['Phenol', '1 mol NaOH (–O⁻Na⁺)'], ['Ester', '1 mol NaOH (hydrolysis → –COO⁻Na⁺ + CH₃OH)'], ['Equation', EQ['M NaOH']]], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name every functional group in HOCH₂CH=CHCHO.',
    '**2** Which reagents react with only one group of P? Name the group.',
    '**3** Write the equation for tyrosine with Na₂CO₃(aq).',
    '**4** Suggest a test to show HOC₆H₄COOCH₃ contains a phenol but no –COOH.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which group of P does NOT react with NaOH(aq)?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Primary alcohol, alkene, aldehyde. 2) Br₂ and H₂/Ni (alkene); NaOH (–COOH); dichromate (alcohol). 3) ${EQ['Y carbonate']}. 4) Br₂(aq) decolourised / white ppt (phenol); no effervescence with Na₂CO₃ (no –COOH).\nQUICK CHECK: the alcohol –OH (and the alkene).`);
  reg(s, 'Practice: predicting');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.5 (b) • multifunctional molecules', [
  { q: 'Name the three functional groups in HOCH₂CH=CHCOOH.', marks: 1, ms: 'Primary alcohol, alkene, carboxylic acid (all three) (1).' },
  { q: 'Write the equation for HOCH₂CH=CHCOOH with excess sodium.', marks: 2, ms: `Correct product (1); balanced with H₂ (1): ${EQ['P Na']}.` },
  { q: 'State the number of moles of NaOH that react with one mole of tyrosine.', marks: 1, ms: 'Two (1).' },
  { q: 'Give a test to distinguish phenol from a carboxylic acid, with results.', marks: 2, ms: 'Na₂CO₃(aq) (1); fizzes with acid, no fizz with phenol (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10–11 REAGENT SUMMARY =======================
function summary(title, sub, edges, tag) {
  const s = D.contentHeader(title, sub, { tag });
  const half = Math.ceil(edges.length / 2), cols = [edges.slice(0, half), edges.slice(half)];
  cols.forEach((list, k) => table(s, 0.45 + k * 6.25, 1.35, 6.1, [2.35, 2.25, 1.5], ['conversion', 'reagents / conditions', 'type'], list.map(e => [`${e[0]} → ${e[1]}`, e[2], e[3]]), { size: 9, rowH: 0.43 }));
  return s;
}
{
  const s = summary('Reagent Summary: Aliphatic Chains', 'Specification 6.2.5 (c) • Modules 4 and 6 • the full reaction map used for route searches', EDGES.filter(e => EDGES.indexOf(e) < 16), '6.2.5 (c)');
  D.notes(s, 'Spec 6.2.5 (c). These edges are the reaction map searched by the build script; learn the reagents, conditions and reaction type for each.');
  reg(s, 'Reagent summary 1');
}
{
  const s = summary('Reagent Summary: Carbonyls to Aromatics', 'Specification 6.2.5 (c) • Module 6 • chain-extending steps: nitriles, hydroxynitriles, Friedel–Crafts', EDGES.filter(e => EDGES.indexOf(e) >= 16), '6.2.5 (c)');
  D.notes(s, 'Spec 6.2.5 (c). Steps that add carbon atoms: haloalkane → nitrile (+1), aldehyde/ketone → hydroxynitrile (+1), Friedel–Crafts (+R or +RCO).');
  reg(s, 'Reagent summary 2');
}

// ======================= 12 PLANNING A ROUTE =======================
reg(D.contentSlide({
  title: 'Planning a Synthetic Route',
  subtitle: 'Specification 6.2.5 (c)',
  tag: '6.2.5 (c)', caption: 'ethene → propanoic acid adds one carbon: route found by the search',
  draw: (s, p) => {
    routeDraw(s, 0.95, 1.75, 5.1, ['ethene', 'bromo-\nethane', 'propane-\nnitrile', 'propanoic\nacid'], route('alkene', 'carboxylic acid', 1).map(e => e[2]), { bw: 1.0 });
    eqBox(s, 0.85, 3.05, 5.3, EQ['r1'], { size: 10.5, h: 0.42 });
    eqBox(s, 0.85, 3.55, 5.3, EQ['r2'], { size: 10.5, h: 0.42 });
    eqBox(s, 0.85, 4.05, 5.3, EQ['r3'], { size: 10, h: 0.5 });
    label(s, 0.85, 4.7, 5.3, `Without chain extension the shortest route is ${route('alkene', 'carboxylic acid', 0).length} steps (via ethanol) but gives **ethanoic** acid.`, { size: 10, h: 0.6, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**1:** compare start and target: **functional groups** and **number of carbons**.',
    '**2:** if carbons are added, include **CN⁻**, **HCN** or **Friedel–Crafts**.',
    '**3:** work **backwards** from the target to a known intermediate.',
    '**4:** give **reagents and conditions** for every step.',
  ],
  worked: { head: 'Exam technique', q: 'Count carbons: ethene → propanoic acid.',
    steps: [['Start', 'C₂'], ['Target', 'C₃'], ['So', 'one step must add C (KCN)']], size: 11 },
  workedH: 1.75,
  qc: 'Which reactions in this course increase the length of a carbon chain?',
  notes: 'QUICK CHECK ANSWER: haloalkane + CN⁻ (nitrile), aldehyde/ketone + HCN (hydroxynitrile), Friedel–Crafts alkylation/acylation.\nSpec 6.2.5 (c). Route found by breadth-first search over (group, carbons added); equations balanced by eq().',
}), '6.2.5 (c) Planning');

// ======================= 13 AROMATIC ROUTES =======================
reg(D.contentSlide({
  title: 'Two-Step Aromatic Routes',
  subtitle: 'Specification 6.2.5 (c)',
  tag: '6.2.5 (c)', caption: 'benzene → phenylamine (top) and benzene → 1-phenylethanol (bottom)',
  draw: (s, p) => {
    routeDraw(s, 0.95, 1.65, 5.1, ['benzene', 'nitro-\nbenzene', 'phenyl-\namine'], route('benzene', 'phenylamine', 0).map(e => e[2]), { bw: 1.15, rsize: 8 });
    eqBox(s, 0.85, 2.85, 5.3, `${EQ['b1']}   •   ${EQ['b2']}`, { size: 9, h: 0.45 });
    routeDraw(s, 0.95, 3.55, 5.1, ['benzene', 'phenyl-\nethanone', '1-phenyl-\nethanol'], route('benzene', 'aromatic alcohol', 2).map(e => e[2]), { bw: 1.15, rsize: 8 });
    eqBox(s, 0.85, 4.75, 5.3, `${EQ['k1']}   •   ${EQ['k2']}`, { size: 9, h: 0.45 });
  },
  head: 'Key ideas',
  lines: [
    'Groups go **onto** the ring by electrophilic substitution (nitration, Friedel–Crafts).',
    'Then modify the new group: **reduce** –NO₂ to –NH₂, or C=O to CH–OH.',
    'Friedel–Crafts acylation adds a **C–C** bond to the ring.',
    'Use **[H]** for reductions in equations.',
  ],
  worked: { head: 'Worked example', q: 'Make N-phenylethanamide from benzene.',
    steps: [['Steps 1–2', 'nitrate, then Sn/HCl'], ['Step 3', 'phenylamine + CH₃COCl'], ['Type', 'addition–elimination']], size: 11 },
  workedH: 1.75,
  qc: 'Why is NaOH added after the Sn/HCl reduction?',
  notes: 'QUICK CHECK ANSWER: in acid the product is the salt C₆H₅NH₃⁺Cl⁻; NaOH releases the free amine.\nSpec 6.2.5 (c). Routes from the search; equations balanced by eq().',
}), '6.2.5 (c) Aromatic routes');

// ======================= 14 PRACTICE: TWO-STEP =======================
{
  const s = D.contentHeader('Practice: Two-Step Routes', 'Specification 6.2.5 (c) • reagents and conditions for every step', { tag: '6.2.5 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan a two-step synthesis of N-methylethanamide from ethanoic acid.',
    [['Route', RT('carboxylic acid', 'amide')], ['Step 1', EQ['a1']], ['Step 2', EQ['a2']], ['Note', '2 mol CH₃NH₂: one forms the salt with HCl']], { size: 10.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Propene → propanone: give the two steps.',
    '**2** Ethanal → 2-hydroxypropanoic acid: reagents for each step.',
    '**3** Propanone → an ester: suggest a two-step route.',
    '**4** Bromoethane → ethylamine: why is a nitrile **not** used?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which reagent converts a carboxylic acid into an acyl chloride?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Steam/H₃PO₄ → propan-2-ol; Cr₂O₇²⁻/H⁺ reflux → propanone. 2) ${EQ['h1']} (NaCN/H₂SO₄); then dilute HCl reflux: ${EQ['h2']}. 3) NaBH₄ → propan-2-ol; then RCOOH/conc. H₂SO₄ (or RCOCl). 4) Ethylamine has 2 C, the same as bromoethane: use excess NH₃ in ethanol (a nitrile would add a carbon, giving propylamine).\nQUICK CHECK: SOCl₂.`);
  reg(s, 'Practice: two-step');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.5 (c) • two-step routes', [
  { q: 'Give a two-step route from benzene to phenylamine with reagents and conditions.', marks: 2, ms: 'Conc. HNO₃/conc. H₂SO₄, < 55 °C (1); Sn/conc. HCl then NaOH (1).' },
  { q: 'Give a two-step route from ethene to propanenitrile.', marks: 2, ms: 'HBr (1); KCN in ethanol, reflux (1).' },
  { q: 'Give the reagent to reduce phenylethanone to 1-phenylethanol.', marks: 1, ms: 'NaBH₄ (1).' },
  { q: 'State one reaction that increases the carbon chain length.', marks: 1, ms: 'Haloalkane + CN⁻ / carbonyl + HCN / Friedel–Crafts (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 THREE-STEP ROUTE =======================
reg(D.contentSlide({
  title: 'Three-Step Routes with Chain Extension',
  subtitle: 'Specification 6.2.5 (c)',
  tag: '6.2.5 (c)', caption: 'propan-1-ol (C₃) → butylamine (C₄): three steps when a carbon is added',
  draw: (s, p) => {
    routeDraw(s, 0.95, 1.7, 5.1, ['propan-\n1-ol', '1-bromo-\npropane', 'butane-\nnitrile', 'butyl-\namine'], route('alcohol', 'amine', 1).map(e => e[2]), { bw: 0.95, rsize: 8 });
    eqBox(s, 0.85, 3.0, 5.3, EQ['p1'], { size: 9, h: 0.45 });
    eqBox(s, 0.85, 3.5, 5.3, EQ['p2'], { size: 10, h: 0.42 });
    eqBox(s, 0.85, 3.97, 5.3, EQ['p3'], { size: 10, h: 0.42 });
    label(s, 0.85, 4.55, 5.3, `Same carbons (C₃ → propylamine): only ${route('alcohol', 'amine', 0).length} steps, via excess NH₃.`, { size: 10, h: 0.5, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'An **alcohol** cannot react with CN⁻ directly: first make the **haloalkane**.',
    'The nitrile then gives the **amine** (H₂/Ni) or **acid** (dil. HCl).',
    'Check the **name** of the target: it tells you the carbon count.',
    'Each step lowers the **overall yield**.',
  ],
  worked: { head: 'Exam technique', q: 'Overall yield if each of the three steps is 80%?',
    steps: [['Multiply', '0.80 × 0.80 × 0.80'], ['Overall', '0.512'], ['Answer', '51.2%']], size: 11 },
  workedH: 1.75,
  qc: 'Why can propan-1-ol not be converted straight into butanenitrile?',
  notes: 'QUICK CHECK ANSWER: OH⁻ is a poor leaving group; CN⁻ substitutes a halogen, so the alcohol is first converted into a haloalkane.\nSpec 6.2.5 (c). Route from the search; equations balanced by eq(); overall yield calculated.',
}), '6.2.5 (c) Three-step');
calc('overall 3 x 80', Math.round(0.8 ** 3 * 1000) / 10, 51.2);

// ======================= 17 PRACTICE: THREE-STEP =======================
{
  const s = D.contentHeader('Practice: Longer Routes', 'Specification 6.2.5 (c) • count carbons, then work backwards', { tag: '6.2.5 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan a route from ethene to propylamine (propan-1-amine).',
    [['Carbons', 'C₂ → C₃: add one C'], ['Route', RT('alkene', 'amine', 1)], ['Steps', `${route('alkene', 'amine', 1).length}`], ['Check', 'nitrile reduced keeps 3 C']], { size: 10.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Ethane → propanenitrile: give the steps.',
    '**2** Ethane → ethyl ethanoate (one starting material): plan a route.',
    '**3** Propan-2-ol → 2-hydroxy-2-methylpropanoic acid: plan a route.',
    '**4** Benzene → N-phenylethanamide: give all three steps.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many carbons does the target name “butanoic acid” contain?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${RT('alkane', 'nitrile', 1)}. 2) Cl₂/UV → chloroethane; NaOH(aq) → ethanol; split: oxidise some ethanol to ethanoic acid (excess Cr₂O₇²⁻/H⁺, reflux), then esterify with ethanol + conc. H₂SO₄. 3) Cr₂O₇²⁻/H⁺ reflux → propanone; NaCN/H₂SO₄ → 2-hydroxy-2-methylpropanenitrile; dil. HCl reflux. 4) Nitrate; Sn/HCl then NaOH; CH₃COCl.\nQUICK CHECK: four.`);
  reg(s, 'Practice: longer routes');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.5 (c) • multi-stage routes', [
  { q: 'Give a three-step route from propan-1-ol to butylamine with reagents and conditions.', marks: 3, ms: 'NaBr/H₂SO₄ reflux (1); KCN in ethanol, reflux (1); H₂/Ni (1).' },
  { q: 'Write the equation for the second step.', marks: 1, ms: `${EQ['p2']} (1).` },
  { q: 'Calculate the overall yield of three steps of 80% each.', marks: 1, ms: '51.2% (1).' },
  { q: 'Explain why the number of carbons must be checked when planning a route.', marks: 1, ms: 'To decide whether a C–C forming step is needed (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Functional group', 'Atom/group that decides reactions.'],
  ['Multifunctional', 'Molecule with several groups.'],
  ['Selective test', 'Reacts with only one group.'],
  ['Na₂CO₃ test', 'Fizzes with –COOH, not phenol.'],
  ['Na metal', 'Reacts with –OH and –COOH: H₂.'],
  ['NaOH', 'Reacts with –COOH, phenol, ester.'],
  ['Synthetic route', 'Sequence of steps to a target.'],
  ['Intermediate', 'Product of one step, reagent for next.'],
  ['Retrosynthesis', 'Work backwards from target.'],
  ['Chain extension', 'CN⁻, HCN or Friedel–Crafts.'],
  ['Reagents', 'Substances added in a step.'],
  ['Conditions', 'Heat, reflux, catalyst, solvent.'],
  ['[H]', 'Reducing agent in equations.'],
  ['[O]', 'Oxidising agent in equations.'],
  ['Overall yield', 'Product of step yields.'],
  ['Carbon count', 'Compare start and target first.'],
], { notes: 'Cover-and-recall. Always state reagents AND conditions in route questions.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Compound P, HOCH₂CH=CHCOOH, contains three functional groups.', [
  { l: 'a', q: 'Name the three functional groups in P.', marks: 1, ms: 'Primary alcohol, alkene, carboxylic acid (1).' },
  { l: 'b', q: 'Give a chemical test for the C=C bond and the result.', marks: 1, ms: 'Bromine water: orange → colourless (1).' },
  { l: 'c', q: 'Write equations for P with (i) NaOH(aq) and (ii) excess Na.', marks: 2, ms: `${EQ['P NaOH']} (1); ${EQ['P Na']} (1).` },
  { l: 'd', q: 'P is heated under reflux with excess acidified dichromate. Write the equation using [O] and name the product type.', marks: 2, ms: `${EQ['P ox']} (1); dicarboxylic acid (1).` },
  { l: 'e', q: 'Write the equation for P with H₂/Ni.', marks: 1, ms: `${EQ['P H2']} (1).` },
  { l: 'f', q: 'Plan a three-step synthesis of butylamine from propan-1-ol, with reagents and conditions.', marks: 3, ms: 'NaBr + H₂SO₄, reflux (1); KCN in ethanol, reflux (1); H₂, Ni (1).' },
  { l: 'g', q: 'Each step has a yield of 80%. Calculate the overall yield and suggest why long routes are avoided.', marks: 3, ms: '0.80³ (1) = 51.2% (1); yield falls with every step / more waste and time (1).' },
], 13, { subtitle: 'Specification 6.2.5 (b)–(c) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Tyrosine is HOC₆H₄CH₂CH(NH₂)COOH. State the moles of NaOH, Na₂CO₃ and HCl that react with one mole.', marks: 3, ms: `NaOH ${molesOf('Y', 'NaOH(aq)')} (1); Na₂CO₃ ${molesOf('Y', 'Na₂CO₃(aq)')} (1); HCl ${molesOf('Y', 'HCl(aq)')} (1).` },
  { n: '2', q: 'Write the equation for methyl 4-hydroxybenzoate with excess hot NaOH(aq).', marks: 2, ms: `Products correct (1); 2 NaOH balanced (1): ${EQ['M NaOH']}.` },
  { n: '3', q: 'Plan a synthesis of propanoic acid from ethene, with equations for each step.', marks: 3, ms: `${EQ['r1']} (1); ${EQ['r2']} (1); ${EQ['r3']} (1).` },
  { n: '4', q: 'Plan a two-step synthesis of 2-hydroxypropanoic acid from ethanal, with reagents and conditions.', marks: 3, ms: 'NaCN + H₂SO₄ (1); dil. HCl, reflux (1); intermediate 2-hydroxypropanenitrile named (1).' },
  { n: '5', q: '**Extended response.** Explain how a chemist plans a multi-stage synthesis. Use benzene → phenylamine and ethene → propanoic acid as examples, including reagents, conditions and how to decide when to extend the carbon chain.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Compare functional groups and carbon counts of start and target; work backwards.',
    'Benzene → nitrobenzene: conc. HNO₃/conc. H₂SO₄ below 55 °C (electrophilic substitution).',
    'Nitrobenzene → phenylamine: Sn/conc. HCl, then NaOH (reduction).',
    'Ethene → propanoic acid adds a C: HBr → bromoethane, then KCN in ethanol → propanenitrile.',
    'Propanenitrile → propanoic acid: dilute HCl, reflux (hydrolysis).',
    'Fewer steps give higher overall yield; reagents must not attack other groups.',
  ], 'Level 3 answers give a clear method and both routes with correct reagents and conditions.');
}
D.homework('Answer every question. Give reagents and conditions for every step.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.5B_SyntheticRoutes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
