// build_6_2_4.js — OCR A Level Chemistry A (H432) 6.2.4 Carbon–carbon bond formation:
// increasing chain length; nitriles from haloalkanes (CN⁻/ethanol, SN2 mechanism) and from carbonyls (HCN);
// reduction (H₂/Ni) and acid hydrolysis of nitriles; Friedel–Crafts alkylation and acylation (halogen carrier).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_4.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, parseF, draw } = require('./alevel_common');

const DECK = {
  code: '6.2.4',
  title: 'Carbon–carbon bond formation',
  subtitle: 'Nitriles, their reactions, and Friedel–Crafts reactions',
  specRange: '6.2.4 (a)–(e)',
  paper: 'Papers 2 and 3',
  keywords: ['Chain extension', 'Nitrile', 'Nucleophilic substitution', 'Reduction', 'Hydrolysis', 'Friedel–Crafts'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= EQUATIONS (checked) =======================
eq('KCN', [[1, 'CH3CH2Br', 'l'], [1, 'KCN', 's']], [[1, 'CH3CH2CN', 'l'], [1, 'KBr', 's']]);
eq('CN ionic', [[1, 'CH3CH2Br', 'l'], [1, 'CN^-', 'aq']], [[1, 'CH3CH2CN', 'l'], [1, 'Br^-', 'aq']]);
eq('KCN propyl', [[1, 'CH3CH2CH2Br', 'l'], [1, 'KCN', 's']], [[1, 'CH3CH2CH2CN', 'l'], [1, 'KBr', 's']]);
eq('KCN 2-bromopropane', [[1, 'CH3CHBrCH3', 'l'], [1, 'KCN', 's']], [[1, 'CH3CH(CN)CH3', 'l'], [1, 'KBr', 's']]);
eq('HCN ethanal', [[1, 'CH3CHO', 'l'], [1, 'HCN', 'aq']], [[1, 'CH3CH(OH)CN', 'aq']]);
eq('HCN propanone', [[1, 'CH3COCH3', 'l'], [1, 'HCN', 'aq']], [[1, '(CH3)2C(OH)CN', 'aq']]);
eq('reduce', [[1, 'CH3CH2CN', 'l'], [2, 'H2', 'g']], [[1, 'CH3CH2CH2NH2', 'l']]);
eq('reduce butane', [[1, 'CH3CH2CH2CN', 'l'], [2, 'H2', 'g']], [[1, 'CH3CH2CH2CH2NH2', 'l']]);
eq('hydrolyse', [[1, 'CH3CH2CN', 'l'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'CH3CH2COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
eq('hydrolyse butane', [[1, 'CH3CH2CH2CN', 'l'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'CH3CH2CH2COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
eq('hydrolyse lactic', [[1, 'CH3CH(OH)CN', 'aq'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'CH3CH(OH)COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
eq('FC alkyl', [[1, 'C6H6', 'l'], [1, 'C2H5Cl', 'l']], [[1, 'C6H5C2H5', 'l'], [1, 'HCl', 'g']]);
eq('FC acyl', [[1, 'C6H6', 'l'], [1, 'CH3COCl', 'l']], [[1, 'C6H5COCH3', 'l'], [1, 'HCl', 'g']]);
eq('FC propanoyl', [[1, 'C6H6', 'l'], [1, 'CH3CH2COCl', 'l']], [[1, 'C6H5COCH2CH3', 'l'], [1, 'HCl', 'g']]);
eq('FC methyl', [[1, 'C6H6', 'l'], [1, 'CH3Cl', 'l']], [[1, 'C6H5CH3', 'l'], [1, 'HCl', 'g']]);
eq('R+', [[1, 'C2H5Cl', 'l'], [1, 'AlCl3', 's']], [[1, 'C2H5^+', 'l'], [1, 'AlCl4^-', 'l']]);
eq('RCO+', [[1, 'CH3COCl', 'l'], [1, 'AlCl3', 's']], [[1, 'CH3CO^+', 'l'], [1, 'AlCl4^-', 'l']]);
eq('regen', [[1, 'H^+', 'l'], [1, 'AlCl4^-', 'l']], [[1, 'AlCl3', 's'], [1, 'HCl', 'g']]);

// ======================= CHECKS =======================
const nC = f => parseF(f).atoms.C || 0;
// each C–C forming step adds carbon to the skeleton
[['CH3CH2Br', 'CH3CH2CN', 1], ['CH3CH2CH2Br', 'CH3CH2CH2CN', 1], ['CH3CHO', 'CH3CH(OH)CN', 1], ['CH3COCH3', '(CH3)2C(OH)CN', 1], ['C6H6', 'C6H5C2H5', 2], ['C6H6', 'C6H5COCH3', 2]]
  .forEach(([a, b, d]) => assert.strictEqual(nC(b) - nC(a), d, a + '→' + b));
// reduction / hydrolysis keep the carbon count
[['CH3CH2CN', 'CH3CH2CH2NH2'], ['CH3CH2CN', 'CH3CH2COOH']].forEach(([a, b]) => assert.strictEqual(nC(a), nC(b)));
// names: the nitrile carbon is counted in the chain
const STEM = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex'];
const nitrileName = f => STEM[nC(f)] + 'anenitrile';
assert.strictEqual(nitrileName('CH3CH2CN'), 'propanenitrile');
assert.strictEqual(nitrileName('CH3CH2CH2CN'), 'butanenitrile');
assert.strictEqual(nitrileName('CH3CN'), 'ethanenitrile');
// moles and yields (Ar C 12.0, H 1.0, N 14.0, O 16.0, Br 79.9, Cl 35.5)
const AR = { C: 12.0, H: 1.0, N: 14.0, O: 16.0, Br: 79.9, Cl: 35.5 };
const mr = f => Math.round(Object.entries(parseF(f).atoms).reduce((t, [k, v]) => t + AR[k] * v, 0) * 10) / 10;
const r3 = x => Math.round(x * 1000) / 1000, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
calc('Mr bromoethane', mr('CH3CH2Br'), 108.9);
calc('Mr propanenitrile', mr('CH3CH2CN'), 55.0);
const nBr = r3(10.9 / 108.9); calc('n bromoethane', nBr, 0.1);
const theo1 = r2(nBr * 55.0); calc('theoretical nitrile', theo1, 5.5);
const y1 = r1(3.85 / theo1 * 100); calc('yield nitrile', y1, 70.0);
calc('overall two-step', r1(0.700 * 0.800 * 100), 56.0);
calc('Mr phenylethanone', mr('C6H5COCH3'), 120.0);
const nBz = r3(7.80 / mr('C6H6')); calc('n benzene', nBz, 0.1);
calc('yield FC', r1(9.00 / (nBz * 120.0) * 100), 75.0);
const AE = r1(mr('C6H5COCH3') / (mr('C6H6') + mr('CH3COCl')) * 100); calc('atom economy acylation', AE, 76.7);
calc('Mr butanoic acid', mr('CH3CH2CH2COOH'), 88.0);
const nPr = r3(12.3 / mr('CH3CH2CH2Br')); calc('n 1-bromopropane', nPr, 0.1);
calc('FQ acid mass', r2(nPr * 0.70 * 0.80 * 88.0), 4.93);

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
const RED = 'C62828', GRN = '2E7D32', BLU = '1565C0';
const atomL = (s, x, y, t, col, sz = 11) => label(s, x - 0.35, y - 0.14, 0.7, `**${t}**`, { size: sz, h: 0.28, color: col || C.ink });
const V = (cx, cy, r, k) => { const a = (-90 + 60 * k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
function ring(s, cx, cy, r, o = {}) {
  for (let k = 0; k < 6; k++) { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r, k + 1); line(s, x1, y1, x2, y2, C.ink, 1.75); }
  if (o.horseshoe) arcPts(s, cx, cy, r * 0.55, -35, 215, C.ink);
  else s.addShape(SH.OVAL, { x: cx - r * 0.58, y: cy - r * 0.58, w: r * 1.16, h: r * 1.16, fill: { type: 'none' }, line: { color: C.ink, width: 1.75 } });
  (o.subs || []).forEach(([k, t, col]) => { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r + 0.32, k); line(s, x1, y1, x2, y2, C.ink, 1.75); const [lx, ly] = V(cx, cy, r + 0.52, k); label(s, lx - 0.4, ly - 0.13, 0.8, `**${t}**`, { size: o.size || 10.5, h: 0.26, color: col || GRN }); });
}
function arcPts(s, cx, cy, rr, a0, a1, col) { let prev = null; for (let a = a0; a <= a1 + 0.01; a += 10) { const t = a * Math.PI / 180, p = [cx + rr * Math.cos(t), cy + rr * Math.sin(t)]; if (prev) line(s, prev[0], prev[1], p[0], p[1], col, 1.75); prev = p; } }
// Friedel–Crafts electrophilic substitution mechanism (three stages)
function mech(s, x, y, E, Eg) {
  const r = 0.45, c1 = [x + 0.55, y + 0.75];
  ring(s, c1[0], c1[1], r);
  label(s, x + 1.15, y + 0.02, 0.9, `**${E}**`, { size: 11.5, h: 0.3, color: C.red });
  curly(s, c1[0] + 0.12, c1[1] - 0.2, x + 1.3, y + 0.25, -0.25, C.red);
  line(s, x + 1.65, y + 0.75, x + 2.05, y + 0.75, C.ink, 1.5, { head: true });
  const c2 = [x + 2.75, y + 0.85];
  ring(s, c2[0], c2[1], r, { horseshoe: true });
  label(s, c2[0] - 0.15, c2[1] - 0.05, 0.3, '**+**', { size: 12, h: 0.26, color: C.red });
  const [tx, ty] = V(c2[0], c2[1], r, 0);
  line(s, tx, ty, tx - 0.32, ty - 0.3, C.ink, 1.5); label(s, tx - 0.58, ty - 0.52, 0.3, '**H**', { size: 10.5, h: 0.24 });
  line(s, tx, ty, tx + 0.32, ty - 0.3, C.ink, 1.5); label(s, tx + 0.22, ty - 0.55, 0.9, `**${Eg}**`, { size: 10.5, h: 0.24, color: GRN, align: 'left' });
  curly(s, tx - 0.16, ty - 0.15, c2[0] - 0.05, c2[1] - 0.25, 0.22, C.red);
  label(s, x + 2.15, y + 1.45, 1.3, 'intermediate', { size: 8.5, h: 0.22, color: C.grey });
  line(s, x + 3.5, y + 0.75, x + 3.9, y + 0.75, C.ink, 1.5, { head: true });
  const c3 = [x + 4.55, y + 0.85];
  ring(s, c3[0], c3[1], r, { subs: [[0, Eg]], size: 10 });
  label(s, x + 4.85, y + 1.35, 0.6, '**+ H⁺**', { size: 11, h: 0.26 });
}
// SN2: NC⁻ + CH3CH2Br
function sn2(s, x, y) {
  const cx = x + 2.2, cy = y + 0.6;
  atomL(s, x + 0.95, cy, 'N≡C:⁻', BLU, 11.5);
  atomL(s, cx, cy, 'C');
  line(s, cx, cy - 0.15, cx, cy - 0.45, C.ink, 1.5); atomL(s, cx, cy - 0.6, 'CH₃', GRN, 10.5);
  line(s, cx - 0.08, cy + 0.12, cx - 0.3, cy + 0.42, C.ink, 1.5); atomL(s, cx - 0.36, cy + 0.56, 'H', C.ink, 10.5);
  line(s, cx + 0.08, cy + 0.12, cx + 0.3, cy + 0.42, C.ink, 1.5); atomL(s, cx + 0.36, cy + 0.56, 'H', C.ink, 10.5);
  line(s, cx + 0.15, cy, cx + 0.75, cy, C.ink, 1.5); atomL(s, cx + 0.95, cy, 'Br', RED);
  label(s, cx + 0.06, cy - 0.38, 0.4, 'δ+', { size: 9, h: 0.2, color: C.red }); label(s, cx + 0.8, cy - 0.38, 0.4, 'δ−', { size: 9, h: 0.2, color: C.red });
  curly(s, x + 1.12, cy - 0.14, cx - 0.15, cy - 0.06, -0.3, C.red);
  curly(s, cx + 0.42, cy + 0.04, cx + 0.92, cy + 0.15, 0.22, C.red);
  line(s, cx + 1.4, cy, cx + 1.8, cy, C.ink, 1.5, { head: true });
  label(s, cx + 1.85, cy - 0.3, 1.4, '**CH₃CH₂C≡N**', { size: 11, h: 0.28, align: 'left', color: C.ink });
  label(s, cx + 1.85, cy + 0.02, 1.4, '**+ :Br⁻**', { size: 11, h: 0.28, align: 'left', color: RED });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Carbon–carbon bond formation',
  titleSize: 32,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'C–C', text: 'Nitriles from haloalkanes and carbonyls, nitrile reduction and hydrolysis, Friedel–Crafts reactions' },
    { icon: '✓', text: 'Equations balanced, carbon counts and nitrile names checked, yields and atom economy calculated in the build' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.4 Carbon–carbon bond formation: (a) C–C bond formation in synthesis to increase chain length; (b) formation of C–C≡N by (i) haloalkanes with CN⁻ and ethanol, including the nucleophilic substitution mechanism, (ii) carbonyl compounds with HCN (6.1.2); (c) reactions of nitriles: (i) reduction (e.g. H₂/Ni) to amines, (ii) acid hydrolysis to carboxylic acids; (d) substituted aromatic C–C by alkylation (haloalkane) and acylation (acyl chloride) with a halogen carrier (Friedel–Crafts); (e) importance of Friedel–Crafts reactions in synthesis. Letters from memory: see SPEC_6_2_4.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.4 (a)', text: 'Explain why **C–C bond formation** matters in synthesis.' },
  { code: '6.2.4 (b)', text: 'Make **nitriles** from haloalkanes with CN⁻ in ethanol.' },
  { code: '6.2.4 (b)', text: 'Draw the **nucleophilic substitution** mechanism with CN⁻.' },
  { code: '6.2.4 (b)', text: 'Make **hydroxynitriles** from carbonyls with HCN.' },
  { code: '6.2.4 (c)', text: '**Reduce** nitriles to amines (H₂/Ni).' },
  { code: '6.2.4 (c)', text: '**Hydrolyse** nitriles to carboxylic acids.' },
  { code: '6.2.4 (d)', text: 'Describe Friedel–Crafts **alkylation** and **acylation**.' },
  { code: '6.2.4 (e)', text: 'Explain the **importance** of Friedel–Crafts in synthesis.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.4 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.4', [
  'Uses **nucleophilic substitution** (4.2.2), **HCN addition** (6.1.2) and **electrophilic substitution** (6.1.1).',
  'Products feed **amines** (6.2.1) and **carboxylic acids** (6.1.3).',
  'Key tool for **organic synthesis** routes (6.2.5).',
  'Exam errors: nitrile named **without** the CN carbon; KCN in **water** (gives alcohols); forgetting the **halogen carrier**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.2 • haloalkanes', q: 'Define the term **nucleophile**.' },
  { from: '4.2.2 • haloalkanes', q: 'What forms from 1-bromobutane + hot NaOH(aq)?' },
  { from: '6.1.2 • carbonyls', q: 'Name the product of propanal + HCN.' },
  { from: '6.1.1 • aromatics', q: 'Give a halogen carrier used for chlorinating benzene.' },
  { from: '6.2.1 • amines', q: 'How are aromatic amines made from nitro compounds?' },
  { from: '2.1.3 • moles', q: 'Define **percentage yield**.' },
], { subtitle: 'Recall from 2.1.3, 4.2.2, 6.1.1, 6.1.2 and 6.2.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. An electron-pair donor.\n2. Butan-1-ol (+ NaBr).\n3. 2-Hydroxybutanenitrile.\n4. AlCl₃ (or FeCl₃).\n5. Reduce with Sn and conc. HCl, then NaOH.\n6. Actual amount ÷ theoretical amount × 100.' }), 'Retrieval starter');

// ======================= 5 WHY C–C BONDS =======================
reg(D.contentSlide({
  title: 'Extending the Carbon Chain',
  subtitle: 'Specification 6.2.4 (a)',
  tag: '6.2.4 (a)', caption: 'the three C–C forming reactions in this deck (carbon counts checked)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.75, 1.95, 1.6], ['reaction', 'reagents', 'carbons added'], [
      ['haloalkane → nitrile', 'KCN in ethanol, reflux', '+1 (CN)'],
      ['carbonyl → hydroxynitrile', 'NaCN + H₂SO₄ (HCN)', '+1 (CN)'],
      ['Friedel–Crafts alkylation', 'RCl + AlCl₃', '+ alkyl R'],
      ['Friedel–Crafts acylation', 'RCOCl + AlCl₃', '+ acyl RCO'],
    ], { size: 10, rowH: 0.55 });
    cream(s, 0.85, 4.45, 5.3, 1.2, ['Nitriles are useful **intermediates**:', 'C≡N → –CH₂NH₂ (reduction) or –COOH (hydrolysis).'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Most reactions change functional groups but **not** the carbon skeleton.',
    'To build bigger molecules, we need reactions that **form C–C bonds**.',
    'Adding **CN** adds one carbon to the chain.',
    '**Friedel–Crafts** reactions attach carbon chains to benzene rings.',
  ],
  worked: { head: 'Exam technique', q: 'Bromoethane → propanoic acid: how many C atoms are gained?',
    steps: [['Start', 'C₂ (bromoethane)'], ['End', 'C₃ (propanoic acid)'], ['Answer', 'one: add CN, then hydrolyse']], size: 11 },
  workedH: 1.75,
  qc: 'Which reagent adds one carbon atom to a haloalkane?',
  notes: 'QUICK CHECK ANSWER: cyanide ions (KCN or NaCN in ethanol).\nSpec 6.2.4 (a). Carbon count changes asserted for each reaction.',
}), '6.2.4 (a) Chain extension');

// ======================= 6 NITRILES FROM HALOALKANES =======================
reg(D.contentSlide({
  title: 'Nitriles from Haloalkanes',
  subtitle: 'Specification 6.2.4 (b)',
  tag: '6.2.4 (b)', caption: 'heat under reflux with KCN (or NaCN) dissolved in ethanol',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['KCN'], { size: 11.5 });
    eqBox(s, 0.85, 2.2, 5.3, EQ['CN ionic'], { size: 11.5 });
    table(s, 0.85, 2.95, 5.3, [2.2, 3.1], ['nitrile', 'name (CN carbon counts)'], [['CH₃CN', nitrileName('CH3CN')], ['CH₃CH₂CN', nitrileName('CH3CH2CN')], ['CH₃CH₂CH₂CN', nitrileName('CH3CH2CH2CN')]], { size: 10.5, rowH: 0.4 });
    label(s, 0.85, 4.65, 5.3, 'Solvent must be **ethanol**: in water, OH⁻ would substitute instead, giving an alcohol.', { size: 10.5, h: 0.6, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Reagent:** KCN or NaCN. **Solvent:** ethanol. **Conditions:** heat under reflux.',
    'CN⁻ is a **nucleophile**: it replaces the halogen.',
    'The nitrile has **one more carbon** than the haloalkane.',
    'Name: count the **C of C≡N** in the chain: + **-nitrile**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation and name the product of 1-bromopropane + KCN.',
    steps: [['Equation', EQ['KCN propyl']], ['Carbons', '3 + 1 = 4'], ['Name', nitrileName('CH3CH2CH2CN')]], size: 10.5 },
  workedH: 1.75,
  qc: 'Name the nitrile formed from 2-bromopropane and KCN.',
  notes: `QUICK CHECK ANSWER: 2-methylpropanenitrile, CH₃CH(CN)CH₃: ${EQ['KCN 2-bromopropane']}.\nSpec 6.2.4 (b)(i). Names generated from the carbon count (C of C≡N included) and asserted.`,
}), '6.2.4 (b) Nitriles');

// ======================= 7 SN2 MECHANISM =======================
reg(D.contentSlide({
  title: 'Mechanism: Nucleophilic Substitution',
  subtitle: 'Specification 6.2.4 (b)',
  tag: '6.2.4 (b)', caption: 'lone pair on the C of CN⁻ attacks the δ+ carbon; C–Br breaks heterolytically',
  draw: (s, p) => {
    sn2(s, 0.85, 1.85);
    cream(s, 0.85, 3.6, 5.3, 2.05, ['**Arrow 1:** from the lone pair on C of CN⁻ to the δ+ carbon.', '**Arrow 2:** from the C–Br bond to Br.', 'Br leaves as Br⁻ (heterolytic fission).', 'The new bond is **C–C**: CN bonds through its carbon.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'C–Br is **polar**: carbon is δ+ (Br more electronegative).',
    'The nucleophile :CN⁻ donates an **electron pair** to the δ+ carbon.',
    'Curly arrows: **lone pair → C** and **C–Br bond → Br**.',
    'Same mechanism as OH⁻ hydrolysis of haloalkanes (4.2.2).',
  ],
  worked: { head: 'Exam technique', q: 'What must the first curly arrow start from?',
    steps: [['Start', 'lone pair on carbon of CN⁻'], ['Show', 'negative charge on CN⁻'], ['End', 'the δ+ carbon of C–Br']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the carbon bonded to Br attacked by CN⁻?',
  notes: 'QUICK CHECK ANSWER: Br is more electronegative, so the C–Br bond is polar and the carbon is δ+ (electron deficient).\nSpec 6.2.4 (b)(i). OCR accepts the arrow from the lone pair on C (or from the negative charge).',
}), '6.2.4 (b) Mechanism');

// ======================= 8 HYDROXYNITRILES =======================
reg(D.contentSlide({
  title: 'Hydroxynitriles from Carbonyls',
  subtitle: 'Specification 6.2.4 (b) (mechanism in 6.1.2)',
  tag: '6.2.4 (b)', caption: 'nucleophilic addition of HCN to C=O: one carbon added, and an OH group next to it',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['HCN ethanal'], { size: 12 });
    label(s, 0.85, 2.1, 5.3, 'ethanal → 2-hydroxypropanenitrile', { size: 9.5, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 2.45, 5.3, EQ['HCN propanone'], { size: 12 });
    label(s, 0.85, 2.95, 5.3, 'propanone → 2-hydroxy-2-methylpropanenitrile', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 3.4, 5.3, 2.25, ['**Reagents:** NaCN(aq) and H₂SO₄(aq) (produces HCN in situ).', 'HCN is very toxic: NaCN/acid gives a safer supply.', 'Aldehydes (except methanal) give a **racemic** mixture.', 'Hydrolysis then gives a **2-hydroxycarboxylic acid**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Aldehydes and ketones react with **HCN** to form **hydroxynitriles**.',
    'Mechanism: **nucleophilic addition** (6.1.2).',
    'One carbon is added (C≡N).',
    'Planar C=O attacked from either side → **racemic** product.',
  ],
  worked: { head: 'Worked example', q: 'Make lactic acid (2-hydroxypropanoic acid) from ethanal.',
    steps: [['Step 1', `HCN: ${EQ['HCN ethanal']}`], ['Step 2', 'acid hydrolysis of the nitrile'], ['Equation', EQ['hydrolyse lactic']]], size: 10 },
  workedH: 1.75,
  qc: 'Why is NaCN/H₂SO₄ used rather than HCN gas?',
  notes: 'QUICK CHECK ANSWER: HCN is an extremely toxic gas; generating it in solution from NaCN and acid is safer to handle.\nSpec 6.2.4 (b)(ii). Equations balanced by eq().',
}), '6.2.4 (b) Hydroxynitriles');

// ======================= 9 PRACTICE: NITRILES =======================
{
  const s = D.contentHeader('Practice: Making Nitriles', 'Specification 6.2.4 (a), (b) • count the C of C≡N', { tag: '6.2.4 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '10.9 g of bromoethane is refluxed with KCN in ethanol; 3.85 g of propanenitrile is obtained. Calculate the percentage yield.',
    [['n(CH₃CH₂Br)', `10.9 ÷ 108.9 = ${nBr.toFixed(3)} mol`], ['Theoretical', `${nBr.toFixed(3)} × 55.0 = ${theo1.toFixed(2)} g`], ['Yield', `3.85 ÷ ${theo1.toFixed(2)} × 100`], ['Answer', `${y1.toFixed(1)}%`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write an equation for 1-chlorobutane + KCN and name the product.',
    '**2** Draw the mechanism for CN⁻ + bromomethane.',
    '**3** Name the product of propanal + HCN.',
    '**4** Explain why the reaction uses ethanol, not water.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  eq('KCN chlorobutane', [[1, 'CH3CH2CH2CH2Cl', 'l'], [1, 'KCN', 's']], [[1, 'CH3CH2CH2CH2CN', 'l'], [1, 'KCl', 's']]);
  D.quickCheck(s, 'Name CH₃CN.');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['KCN chlorobutane']}; ${nitrileName('CH3CH2CH2CH2CN')}. 2) Lone pair of :CN⁻ → δ+ C; C–Br bond → Br; products CH₃CN + Br⁻. 3) 2-Hydroxybutanenitrile. 4) In water, OH⁻ ions would substitute to form an alcohol.\nQUICK CHECK: ethanenitrile.`);
  reg(s, 'Practice: nitriles');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.4 (a), (b) • making nitriles', [
  { q: 'Give the reagent, solvent and conditions to convert bromoethane into propanenitrile.', marks: 2, ms: 'KCN / NaCN (1); in ethanol, heat under reflux (1).' },
  { q: 'Name the mechanism of this reaction.', marks: 1, ms: 'Nucleophilic substitution (1).' },
  { q: 'Describe the two curly arrows in the mechanism.', marks: 2, ms: 'Lone pair on C of CN⁻ to δ+ C (1); C–Br bond to Br (1).' },
  { q: 'Name the product of ethanal + HCN.', marks: 1, ms: '2-Hydroxypropanenitrile (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 REACTIONS OF NITRILES =======================
reg(D.contentSlide({
  title: 'Reactions of Nitriles',
  subtitle: 'Specification 6.2.4 (c)',
  tag: '6.2.4 (c)', caption: 'the C≡N carbon becomes –CH₂NH₂ (reduction) or –COOH (hydrolysis); the chain length is kept',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**reduction** (H₂, Ni catalyst) → **primary amine**', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.85, 5.3, EQ['reduce'], { size: 11.5 });
    label(s, 0.85, 2.5, 5.3, '**acid hydrolysis** (dilute HCl, reflux) → **carboxylic acid**', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.8, 5.3, EQ['hydrolyse'], { size: 10.5, h: 0.55 });
    cream(s, 0.85, 3.6, 5.3, 2.05, ['Reduction: propanenitrile → **propylamine** (propan-1-amine).', 'Hydrolysis: propanenitrile → **propanoic acid** + NH₄Cl.', 'Both keep all 3 carbons: the extra C came from CN.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Reduction:** H₂ with a **nickel** catalyst: R–C≡N → **R–CH₂NH₂**.',
    'Adds **2 H₂** per nitrile.',
    '**Acid hydrolysis:** heat under reflux with **dilute HCl** (aq): R–C≡N → **R–COOH**.',
    'The nitrogen ends up as **NH₄⁺** (ammonium chloride).',
  ],
  worked: { head: 'Worked example', q: 'Butanenitrile: give both products.',
    steps: [['Reduction', EQ['reduce butane']], ['Hydrolysis', EQ['hydrolyse butane']], ['Names', 'butylamine; butanoic acid']], size: 9.5 },
  workedH: 1.75,
  qc: 'Name the amine formed by reducing ethanenitrile.',
  notes: 'QUICK CHECK ANSWER: ethylamine (ethanamine), CH₃CH₂NH₂.\nSpec 6.2.4 (c). Equations balanced by eq(); carbon count kept (asserted).',
}), '6.2.4 (c) Nitrile reactions');

// ======================= 12 SYNTHESIS MAP =======================
reg(D.contentSlide({
  title: 'Two-Step Routes via Nitriles',
  subtitle: 'Specification 6.2.4 (a)–(c)',
  tag: '6.2.4 (c)', caption: 'from a haloalkane: one carbon added, then the nitrile is converted',
  draw: (s, p) => {
    const BW = 1.5, bx = (x, y, t, col) => { box(s, x, y, BW, 0.6, C.white, col, { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.5 }); label(s, x, y, BW, `**${t}**`, { size: 10, h: 0.6, color: col }); };
    bx(0.9, 2.95, 'CH₃CH₂Br\nbromoethane', C.ink);
    bx(2.75, 2.95, 'CH₃CH₂CN\npropanenitrile', BLU);
    bx(4.6, 1.85, 'CH₃CH₂CH₂NH₂\npropylamine', GRN);
    bx(4.6, 4.05, 'CH₃CH₂COOH\npropanoic acid', RED);
    line(s, 2.42, 3.25, 2.73, 3.25, C.ink, 1.5, { head: true });
    label(s, 1.6, 3.62, 1.95, 'KCN / ethanol, reflux', { size: 9, h: 0.24, color: C.grey });
    line(s, 4.27, 3.0, 4.6, 2.5, C.ink, 1.5, { head: true });
    label(s, 3.55, 2.45, 0.85, 'H₂ / Ni', { size: 9, h: 0.24, color: C.grey, align: 'right' });
    line(s, 4.27, 3.5, 4.6, 4.05, C.ink, 1.5, { head: true });
    label(s, 3.0, 3.85, 1.4, 'dil. HCl, reflux', { size: 9, h: 0.24, color: C.grey, align: 'right' });
    label(s, 0.85, 4.95, 5.3, 'Compare: bromoethane + NH₃ gives **ethylamine** (2 C, no chain extension).', { size: 10, h: 0.55, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Haloalkane + CN⁻ → nitrile (**+1 C**).',
    'Nitrile + H₂/Ni → **amine** with one more C than the haloalkane.',
    'Nitrile + dilute acid → **carboxylic acid** with one more C.',
    'Overall yield = **product** of the step yields.',
  ],
  worked: { head: 'Worked example', q: 'Step 1 yield 70.0%, step 2 yield 80.0%. Overall yield?',
    steps: [['Multiply', '0.700 × 0.800'], ['Overall', '0.560'], ['Answer', '56.0%']], size: 11 },
  workedH: 1.75,
  qc: 'Give a two-step route from 1-bromobutane to pentanoic acid.',
  notes: 'QUICK CHECK ANSWER: (1) KCN in ethanol, reflux → pentanenitrile; (2) dilute HCl, reflux → pentanoic acid.\nSpec 6.2.4 (a)–(c). Overall yield calculated in the build.',
}), '6.2.4 Two-step routes');

// ======================= 13 PRACTICE: NITRILE REACTIONS =======================
{
  const s = D.contentHeader('Practice: Nitrile Reactions', 'Specification 6.2.4 (c) • reduction → amine; hydrolysis → acid', { tag: '6.2.4 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan a synthesis of butylamine (butan-1-amine) from 1-bromopropane. Give reagents, conditions and equations.',
    [['Step 1', 'KCN in ethanol, reflux'], ['Equation 1', EQ['KCN propyl']], ['Step 2', 'H₂, Ni catalyst'], ['Equation 2', EQ['reduce butane']]], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for hydrolysis of ethanenitrile by dilute HCl.',
    '**2** Give the reagents to convert propanenitrile to propylamine.',
    '**3** Plan a route from ethanal to 2-hydroxypropanoic acid.',
    '**4** Two steps have yields 65% and 90%. Calculate the overall yield.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  eq('hydrolyse ethane', [[1, 'CH3CN', 'l'], [2, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'CH3COOH', 'aq'], [1, 'NH4Cl', 'aq']]);
  calc('overall 65x90', r1(0.65 * 0.90 * 100), 58.5);
  D.quickCheck(s, 'What is the inorganic product of acid hydrolysis of a nitrile with HCl?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['hydrolyse ethane']}. 2) H₂ with Ni catalyst. 3) HCN (NaCN/H₂SO₄), then dilute HCl reflux. 4) 0.65 × 0.90 = 58.5%.\nQUICK CHECK: ammonium chloride, NH₄Cl.`);
  reg(s, 'Practice: nitrile reactions');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.4 (c) • nitrile reactions', [
  { q: 'Give the reagent and catalyst to reduce a nitrile to an amine.', marks: 1, ms: 'H₂ and Ni (1).' },
  { q: 'Write the equation for reduction of propanenitrile.', marks: 1, ms: `${EQ['reduce']} (1).` },
  { q: 'Write the equation for acid hydrolysis of propanenitrile with HCl(aq).', marks: 2, ms: `CH₃CH₂COOH (1); balanced with NH₄Cl (1): ${EQ['hydrolyse']}.` },
  { q: 'Give a two-step route from bromoethane to propanoic acid.', marks: 2, ms: 'KCN in ethanol, reflux (1); then dilute HCl, reflux (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 FRIEDEL–CRAFTS ALKYLATION =======================
reg(D.contentSlide({
  title: 'Friedel–Crafts Alkylation',
  subtitle: 'Specification 6.2.4 (d)',
  tag: '6.2.4 (d)', caption: 'electrophilic substitution: the C₂H₅⁺ electrophile is made by the halogen carrier',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['R+'], { size: 11 });
    mech(s, 0.9, 2.3, 'C₂H₅⁺', 'C₂H₅');
    eqBox(s, 0.85, 4.35, 5.3, EQ['regen'], { size: 11 });
    eqBox(s, 0.85, 4.95, 5.3, `overall: ${EQ['FC alkyl']}`, { size: 11 });
  },
  head: 'Key ideas',
  lines: [
    '**Reagents:** haloalkane + **halogen carrier** (AlCl₃), anhydrous, warm.',
    'AlCl₃ accepts Cl⁻ and generates the **carbocation electrophile**.',
    'Mechanism: **electrophilic substitution** (as in 6.1.1).',
    'AlCl₃ is **regenerated**: it is a catalyst.',
  ],
  worked: { head: 'Worked example', q: 'Make methylbenzene from benzene.',
    steps: [['Reagents', 'CH₃Cl + AlCl₃'], ['Equation', EQ['FC methyl']], ['Electrophile', 'CH₃⁺']], size: 11 },
  workedH: 1.75,
  qc: 'What is the role of AlCl₃?',
  notes: 'QUICK CHECK ANSWER: halogen carrier / catalyst: it accepts Cl⁻ from the haloalkane to form the electrophile, and is regenerated.\nSpec 6.2.4 (d). Equations balanced by eq().',
}), '6.2.4 (d) Alkylation');

// ======================= 16 FRIEDEL–CRAFTS ACYLATION =======================
reg(D.contentSlide({
  title: 'Friedel–Crafts Acylation',
  subtitle: 'Specification 6.2.4 (d), (e)',
  tag: '6.2.4 (d)', caption: 'the acylium ion CH₃CO⁺ is the electrophile; the product is an aromatic ketone',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['RCO+'], { size: 11 });
    mech(s, 0.9, 2.3, 'CH₃CO⁺', 'COCH₃');
    eqBox(s, 0.85, 4.35, 5.3, `overall: ${EQ['FC acyl']}`, { size: 11 });
    label(s, 0.85, 4.95, 5.3, `phenylethanone, Mr ${mr('C6H5COCH3').toFixed(1)} • atom economy ${AE.toFixed(1)}%`, { size: 10, h: 0.3, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Reagents:** acyl chloride + **AlCl₃**, anhydrous: gives an **aromatic ketone**.',
    'Electrophile: **acylium ion** RCO⁺.',
    '**Importance (e):** forms C–C bonds to aromatic rings, which few reactions can do.',
    'Products are intermediates for **dyes, drugs and polymers**.',
  ],
  worked: { head: 'Worked example', q: 'Benzene + propanoyl chloride: give the product.',
    steps: [['Electrophile', 'CH₃CH₂CO⁺'], ['Equation', EQ['FC propanoyl']], ['Name', 'phenylpropan-1-one']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why must Friedel–Crafts reactions be anhydrous?',
  notes: `QUICK CHECK ANSWER: water reacts with (hydrolyses) AlCl₃ and with acyl chlorides, destroying the catalyst/reagent.\nSpec 6.2.4 (d), (e). Atom economy = 120.0 ÷ (78.0 + 78.5) × 100 = ${AE}%.`,
}), '6.2.4 (d) Acylation');

// ======================= 17 PRACTICE: FRIEDEL–CRAFTS =======================
{
  const s = D.contentHeader('Practice: Friedel–Crafts', 'Specification 6.2.4 (d), (e) • electrophile + AlCl₃ → substituted arene', { tag: '6.2.4 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '7.80 g of benzene is acylated with excess ethanoyl chloride; 9.00 g of phenylethanone forms. Calculate the percentage yield.',
    [['n(C₆H₆)', `7.80 ÷ 78.0 = ${nBz.toFixed(3)} mol`], ['Theoretical', `${nBz.toFixed(3)} × 120.0 = 12.0 g`], ['Yield', '9.00 ÷ 12.0 × 100'], ['Answer', '75.0%']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write equations to form the electrophile and regenerate the catalyst in the ethylation of benzene.',
    '**2** Draw the mechanism for benzene + CH₃CO⁺.',
    '**3** Give the product of benzene + CH₃CH₂Cl / AlCl₃.',
    '**4** Calculate the atom economy of acylation with CH₃COCl.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name the type of mechanism in Friedel–Crafts reactions.');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['R+']}; ${EQ['regen']}. 2) Ring π electrons → CH₃CO⁺; intermediate; C–H bond → ring, H⁺ lost. 3) Ethylbenzene. 4) ${AE}%.\nQUICK CHECK: electrophilic substitution.`);
  reg(s, 'Practice: Friedel–Crafts');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.4 (d), (e) • Friedel–Crafts', [
  { q: 'Give the reagents for Friedel–Crafts acylation of benzene to make phenylethanone.', marks: 2, ms: 'Ethanoyl chloride (1); AlCl₃ (halogen carrier), anhydrous (1).' },
  { q: 'Write an equation for the formation of the electrophile.', marks: 1, ms: `${EQ['RCO+']} (1).` },
  { q: 'Write an equation to show AlCl₃ is regenerated.', marks: 1, ms: `${EQ['regen']} (1).` },
  { q: 'Name the mechanism.', marks: 1, ms: 'Electrophilic substitution (1).' },
  { q: 'Explain why Friedel–Crafts reactions are important in synthesis.', marks: 1, ms: 'They form C–C bonds to an aromatic ring (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Chain extension', 'Forming C–C bonds to lengthen the chain.'],
  ['Nitrile', 'R–C≡N; C of CN is in the name.'],
  ['Cyanide ion', ':CN⁻ nucleophile (KCN/NaCN).'],
  ['Ethanol solvent', 'Avoids OH⁻ substitution.'],
  ['Nucleophilic substitution', 'CN⁻ replaces halogen.'],
  ['Hydroxynitrile', 'From carbonyl + HCN.'],
  ['Reduction of nitrile', 'H₂/Ni → R–CH₂NH₂.'],
  ['Acid hydrolysis', 'Dil. HCl, reflux → R–COOH + NH₄Cl.'],
  ['Friedel–Crafts', 'C–C bond to a benzene ring.'],
  ['Alkylation', 'RCl + AlCl₃ → alkylbenzene.'],
  ['Acylation', 'RCOCl + AlCl₃ → aromatic ketone.'],
  ['Halogen carrier', 'AlCl₃: makes the electrophile.'],
  ['Acylium ion', 'RCO⁺ electrophile.'],
  ['Electrophilic substitution', 'Mechanism for arenes.'],
  ['Anhydrous', 'No water: AlCl₃ would hydrolyse.'],
  ['Overall yield', 'Product of step yields.'],
], { notes: 'Cover-and-recall. Reagents and conditions for each step are common exam marks.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('1-Bromopropane can be converted into butanoic acid in two steps.', [
  { l: 'a', q: 'Give the reagents and conditions for each step.', marks: 2, ms: 'KCN in ethanol, reflux (1); dilute HCl (aq), reflux (1).' },
  { l: 'b', q: 'Name the intermediate and write the equation for step 1.', marks: 2, ms: `Butanenitrile (1); ${EQ['KCN propyl']} (1).` },
  { l: 'c', q: 'Draw the mechanism for step 1, using CN⁻.', marks: 2, ms: 'Lone pair on C of CN⁻ to δ+ C (1); C–Br bond to Br, products (1).' },
  { l: 'd', q: 'Write the equation for step 2.', marks: 1, ms: `${EQ['hydrolyse butane']} (1).` },
  { l: 'e', q: '12.3 g of 1-bromopropane is used. Step 1 has a 70.0% yield and step 2 an 80.0% yield. Calculate the mass of butanoic acid formed.', marks: 3, ms: `n = 12.3 ÷ 123.0 = 0.100 mol (1); × 0.700 × 0.800 = 0.0560 mol (1); × 88.0 = 4.93 g (1).` },
  { l: 'f', q: 'The intermediate can instead be reduced. Give the reagents and the product.', marks: 2, ms: 'H₂ and Ni catalyst (1); butylamine / butan-1-amine (1).' },
  { l: 'g', q: 'Explain why the solvent in step 1 must be ethanol rather than water.', marks: 1, ms: 'In water OH⁻ would substitute, giving propan-1-ol (1).' },
], 13, { subtitle: 'Specification 6.2.4 (a)–(c) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the equation for chloroethane + KCN and name the organic product.', marks: 2, ms: 'CH₃CH₂Cl + KCN → CH₃CH₂CN + KCl (1); propanenitrile (1).' },
  { n: '2', q: 'Plan a route from propanal to 2-hydroxybutanoic acid, giving reagents for each step.', marks: 2, ms: 'NaCN/H₂SO₄ (HCN) → 2-hydroxybutanenitrile (1); dilute HCl, reflux (1).' },
  { n: '3', q: 'Write equations for (i) forming CH₃CO⁺ with AlCl₃, (ii) the overall acylation of benzene, (iii) regenerating AlCl₃.', marks: 3, ms: `${EQ['RCO+']} (1); ${EQ['FC acyl']} (1); ${EQ['regen']} (1).` },
  { n: '4', q: '7.80 g of benzene gives 9.00 g of phenylethanone. Calculate the percentage yield and the atom economy.', marks: 4, ms: `n(C₆H₆) = 0.100 (1); theoretical 12.0 g (1); yield 75.0% (1); atom economy ${AE}% (1).` },
  { n: '5', q: '**Extended response.** Explain how chemists form new C–C bonds. Include nitriles from haloalkanes and carbonyls, what nitriles can be converted into, and Friedel–Crafts reactions, with reagents and mechanism types.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Haloalkane + KCN in ethanol, reflux: nucleophilic substitution; adds one C as a nitrile.',
    'Aldehyde/ketone + HCN (NaCN/H₂SO₄): nucleophilic addition to a hydroxynitrile.',
    'Nitriles reduced by H₂/Ni to amines; hydrolysed by dilute acid (reflux) to carboxylic acids.',
    'Friedel–Crafts alkylation (RCl) and acylation (RCOCl) with AlCl₃ halogen carrier, anhydrous.',
    'AlCl₃ generates the electrophile (R⁺ or RCO⁺); electrophilic substitution; AlCl₃ regenerated.',
    'Importance: builds larger carbon skeletons, including C–C bonds to aromatic rings, for synthesis.',
  ], 'Level 3 answers cover all three methods with correct reagents, conditions and mechanism types.');
}
D.homework('Answer every question. Show all working for calculations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.4_CarbonCarbonBonds.pptx')).then(() => { console.log(SLIDES.join('\n')); });
