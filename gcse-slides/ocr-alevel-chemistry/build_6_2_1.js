// build_6_2_1.js — OCR A Level Chemistry A (H432) 6.2.1 Amines:
// classification and naming; basicity and salt formation; preparation of aliphatic amines from haloalkanes
// (ammonia or amines; multiple substitution); preparation of phenylamine by reduction of nitrobenzene (Sn/HCl).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, chain, molFormula } = require('./alevel_common');

const DECK = {
  code: '6.2.1',
  title: 'Amines',
  subtitle: 'Basicity, salts, preparation from haloalkanes and the reduction of nitrobenzene',
  specRange: '6.2.1 (a)–(b)',
  paper: 'Papers 2 and 3',
  keywords: ['Amine', 'Lone pair', 'Base', 'Ammonium salt', 'Nucleophilic substitution', 'Phenylamine'],
};
const D = T.init(DECK);
const { line, label, box, axes, plotLine, points, px, py, SH } = D;
const { whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

// ======================= STRUCTURES (checked) =======================
const MOL = {
  ethylamine: chain(2, { subs: [[2, 'N', 1, 'right']] }),
  propylamine: chain(3, { subs: [[3, 'N', 1, 'right']] }),
  dimethylamine: { at: [['C', 0, 0], ['N', 0.87, -0.5], ['C', 1.74, 0]], bd: [[0, 1, 1], [1, 2, 1]] },
  trimethylamine: { at: [['C', 0, 0], ['N', 0.87, -0.5], ['C', 1.74, 0], ['C', 0.87, -1.25]], bd: [[0, 1, 1], [1, 2, 1], [1, 3, 1]] },
};
const EXPECT = { ethylamine: 'C2H7N', propylamine: 'C3H9N', dimethylamine: 'C2H7N', trimethylamine: 'C3H9N' };
Object.entries(EXPECT).forEach(([k, f]) => assert.strictEqual(molFormula(MOL[k]), f, k));
const nC = m => m.bd.filter(([i, j]) => [m.at[i][0], m.at[j][0]].includes('N') && [m.at[i][0], m.at[j][0]].includes('C')).length;
const cls = m => ['', 'primary', 'secondary', 'tertiary'][nC(m)];
assert.strictEqual(cls(MOL.ethylamine), 'primary'); assert.strictEqual(cls(MOL.dimethylamine), 'secondary'); assert.strictEqual(cls(MOL.trimethylamine), 'tertiary');

// ======================= EQUATIONS (checked) =======================
const ns = { noStates: true };
eq('water', [[1, 'CH3NH2', 'aq'], [1, 'H2O', 'l']], [[1, 'CH3NH3^+', 'aq'], [1, 'OH^-', 'aq']], { rev: true });
eq('HCl', [[1, 'C2H5NH2', 'aq'], [1, 'HCl', 'aq']], [[1, 'C2H5NH3Cl', 'aq']]);
eq('H2SO4', [[2, 'C2H5NH2', 'aq'], [1, 'H2SO4', 'aq']], [[1, '(C2H5NH3)2SO4', 'aq']]);
eq('NaOH', [[1, 'C2H5NH3Cl', 'aq'], [1, 'NaOH', 'aq']], [[1, 'C2H5NH2', 'aq'], [1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('MeHCl', [[1, 'CH3NH2', 'aq'], [1, 'HCl', 'aq']], [[1, 'CH3NH3Cl', 'aq']]);
eq('prim', [[1, 'C2H5Br'], [2, 'NH3']], [[1, 'C2H5NH2'], [1, 'NH4Br']], ns);
eq('sec', [[2, 'C2H5NH2'], [1, 'C2H5Br']], [[1, '(C2H5)2NH'], [1, 'C2H5NH3Br']], ns);
eq('tert', [[2, '(C2H5)2NH'], [1, 'C2H5Br']], [[1, '(C2H5)3N'], [1, '(C2H5)2NH2Br']], ns);
eq('quat', [[1, '(C2H5)3N'], [1, 'C2H5Br']], [[1, '(C2H5)4NBr']], ns);
eq('propyl', [[1, 'CH3CH2CH2Br'], [2, 'NH3']], [[1, 'CH3CH2CH2NH2'], [1, 'NH4Br']], ns);
eq('propyl HCl', [[1, 'CH3CH2CH2NH2', 'aq'], [1, 'HCl', 'aq']], [[1, 'CH3CH2CH2NH3Cl', 'aq']]);
eq('nitration', [[1, 'C6H6', 'l'], [1, 'HNO3', 'l']], [[1, 'C6H5NO2', 'l'], [1, 'H2O', 'l']]);
eq('reduce', [[1, 'C6H5NO2'], [6, '[H]']], [[1, 'C6H5NH2'], [2, 'H2O']], ns);
eq('phenyl HCl', [[1, 'C6H5NH2', 'l'], [1, 'HCl', 'aq']], [[1, 'C6H5NH3Cl', 'aq']]);
eq('phenyl salt NaOH', [[1, 'C6H5NH3Cl', 'aq'], [1, 'NaOH', 'aq']], [[1, 'C6H5NH2', 'l'], [1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('phenyl Br2', [[1, 'C6H5NH2', 'aq'], [3, 'Br2', 'aq']], [[1, 'C6H2Br3NH2', 's'], [3, 'HBr', 'aq']]);
eq('amide', [[1, 'CH3COCl', 'l'], [2, 'C2H5NH2', 'aq']], [[1, 'CH3CONHC2H5', 's'], [1, 'C2H5NH3Cl', 'aq']]);
eq('methyl prep', [[1, 'CH3Br'], [2, 'NH3']], [[1, 'CH3NH2'], [1, 'NH4Br']], ns);

// ======================= MULTIPLE SUBSTITUTION MODEL (checked) =======================
// competing SN reactions: NH3, 1°, 2°, 3° amines each attack the haloalkane (relative k 1 : 2 : 2 : 1);
// each substitution also uses one base to remove HBr. Euler integration until haloalkane is used up.
function sim(R) {
  let A = 1, N = R; const P = [0, 0, 0, 0], k = [1, 2, 2, 1], dt = 0.0005; let t = 0;
  while (A > 1e-4 && t < 2000) {
    const r = [k[0] * N * A, k[1] * P[0] * A, k[2] * P[1] * A, k[3] * P[2] * A];
    A -= dt * (r[0] + r[1] + r[2] + r[3]); N = Math.max(0, N - dt * (2 * r[0] + r[1] + r[2] + r[3]));
    P[0] += dt * (r[0] - r[1]); P[1] += dt * (r[1] - r[2]); P[2] += dt * (r[2] - r[3]); P[3] += dt * r[3]; t += dt;
  }
  const tot = P.reduce((a, b) => a + b, 0); return P.map(v => v / tot);
}
const RATIOS = [1, 2, 3, 5, 7, 10, 15, 20];
const RES = RATIOS.map(R => [R, sim(R)]);
for (let i = 1; i < RES.length; i++) assert(RES[i][1][0] > RES[i - 1][1][0], 'primary fraction rises with excess NH3');
assert(RES[0][1][0] < 0.2, '1:1 gives little primary amine'); assert(RES[RES.length - 1][1][0] > 0.9, 'large excess gives mostly primary');
const pc = v => Math.round(v * 100);
calc('primary at 20x', pc(RES[RES.length - 1][1][0]), 95);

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
const V = (cx, cy, r, k) => { const a = (-90 + 60 * k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
function ring(s, cx, cy, r, subs = []) {
  for (let k = 0; k < 6; k++) { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r, k + 1); line(s, x1, y1, x2, y2, C.ink, 1.75); }
  s.addShape(SH.OVAL, { x: cx - r * 0.58, y: cy - r * 0.58, w: r * 1.16, h: r * 1.16, fill: { type: 'none' }, line: { color: C.ink, width: 1.75 } });
  subs.forEach(([k, t]) => { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r + 0.3, k); line(s, x1, y1, x2, y2, C.ink, 1.75); const [lx, ly] = V(cx, cy, r + 0.5, k); label(s, lx - 0.4, ly - 0.13, 0.8, `**${t}**`, { size: 10, h: 0.26, color: /N/.test(t) ? '1565C0' : /O/.test(t) ? 'C62828' : '2E7D32' }); });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Amines',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'N:', text: 'Basicity and salts, making amines from haloalkanes, and phenylamine from nitrobenzene' },
    { icon: '✓', text: 'Every equation is balanced; a reaction model shows why excess ammonia is used' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.1 Amines: (a) basicity of amines in terms of proton acceptance by the nitrogen lone pair, and reactions with dilute acids (e.g. HCl) to form salts; (b) preparation of (i) aliphatic amines by substitution of haloalkanes with excess ethanolic ammonia and amines; (ii) aromatic amines by reduction of nitroarenes using tin and concentrated hydrochloric acid. Letters from memory: see SPEC_6_2_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.1', text: '**Classify** amines as primary, secondary or tertiary.' },
  { code: '6.2.1', text: '**Name** simple amines, including phenylamine.' },
  { code: '6.2.1 (a)', text: 'Explain why amines are **bases** (N lone pair).' },
  { code: '6.2.1 (a)', text: 'Write equations for amines with **acids**, forming **salts**.' },
  { code: '6.2.1 (b)', text: 'Prepare aliphatic amines from **haloalkanes** and **ammonia**.' },
  { code: '6.2.1 (b)', text: 'Explain **multiple substitution** and why excess NH₃ is used.' },
  { code: '6.2.1 (b)', text: 'Prepare **phenylamine** by reducing **nitrobenzene**.' },
  { code: '6.2.1', text: 'Link amines to **amides** and **polyamides** (6.1.3, 6.2.3).' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.1 (a)(b), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.1', [
  'Builds on **nucleophilic substitution** of haloalkanes (4.2.2) and **Brønsted–Lowry bases** (5.1.3).',
  'Nitrobenzene comes from **nitration** of benzene (6.1.1).',
  'Amines + acyl chlorides give **amides** (6.1.3), the basis of **polyamides** (6.2.3).',
  'Exam errors: forgetting the **second NH₃**; salt formulae; not adding **NaOH** after Sn/HCl.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '5.1.3 • bases', q: 'Define a Brønsted–Lowry base.' },
  { from: '4.2.2 • haloalkanes', q: 'Name the mechanism of OH⁻ with bromoethane.' },
  { from: '4.1.1 • nucleophiles', q: 'Why is NH₃ a nucleophile?' },
  { from: '6.1.1 • nitration', q: 'Give the reagents for nitrating benzene.' },
  { from: '2.1.4 • salts', q: 'Name the salt formed from NH₃ and HCl.' },
  { from: '6.1.3 • amides', q: 'What forms when ethanoyl chloride reacts with ammonia?' },
], { subtitle: 'Recall from 2.1.4, 4.1.1, 4.2.2, 5.1.3, 6.1.1 and 6.1.3 • 6 minutes • no notes', notes: 'ANSWERS\n1. A proton (H⁺) acceptor.\n2. Nucleophilic substitution.\n3. It has a lone pair on N that it can donate.\n4. Concentrated HNO₃ and concentrated H₂SO₄, 50 °C.\n5. Ammonium chloride.\n6. Ethanamide (and NH₄Cl).' }), 'Retrieval starter');

// ======================= 5 CLASSIFYING AND NAMING =======================
reg(D.contentSlide({
  title: 'Classifying and Naming Amines',
  subtitle: 'Specification 6.2.1',
  tag: '6.2.1', caption: 'class = number of carbon atoms bonded to N (checked from each structure)',
  draw: (s, p) => {
    [['ethylamine', 1.1, 2.4], ['dimethylamine', 4.0, 2.4], ['trimethylamine', 1.1, 4.3]].forEach(([n, x, y]) => {
      skeletal(s, x, y, 0.6, MOL[n], { size: 11 });
      label(s, x - 0.25, y + 0.4, 2.6, `**${n}** • ${cls(MOL[n])}`, { size: 10, h: 0.26, align: 'left' });
    });
    ring(s, 4.6, 4.35, 0.36, [[0, 'NH₂']]);
    label(s, 3.85, 4.8, 1.6, '**phenylamine**', { size: 10, h: 0.26 });
  },
  head: 'Key ideas',
  lines: [
    'Amines are derived from **NH₃** by replacing H atoms with alkyl or aryl groups.',
    '**Primary** (RNH₂), **secondary** (R₂NH), **tertiary** (R₃N).',
    'Names: alkyl + **-amine** (e.g. ethylamine); C₆H₅NH₂ is **phenylamine**.',
    '**Quaternary ammonium** ions, R₄N⁺, have four groups on N.',
  ],
  worked: { head: 'Exam technique', q: 'Classify and name (CH₃)₂NH.',
    steps: [['Count', 'two C atoms bonded to N'], ['Class', 'secondary'], ['Answer', 'dimethylamine']], size: 11 },
  workedH: 1.75,
  qc: 'Classify (C₂H₅)₃N.',
  notes: `QUICK CHECK ANSWER: tertiary (triethylamine).\nSpec 6.2.1. Structures drawn from atom graphs; formulae (${Object.values(EXPECT).map(sub).join(', ')}) and classes computed and asserted.`,
}), '6.2.1 Naming');

// ======================= 6 BASICITY =======================
reg(D.contentSlide({
  title: 'Amines as Bases',
  subtitle: 'Specification 6.2.1 (a)',
  tag: '6.2.1 (a)', caption: 'the lone pair on N accepts a proton',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.water, { size: 11 });
    label(s, 0.85, 2.1, 5.3, 'in water: an alkaline solution forms', { size: 9.5, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 2.45, 5.3, EQ.HCl, { size: 11 });
    label(s, 0.85, 2.95, 5.3, '→ **ethylammonium chloride**', { size: 9.5, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 3.3, 5.3, EQ.H2SO4, { size: 11 });
    label(s, 0.85, 3.8, 5.3, '→ **ethylammonium sulfate**', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 4.25, 5.3, 1.4, ['Salts are **ionic** solids, soluble in water.', `Add NaOH to regenerate the amine: ${EQ.NaOH}`], 10);
  },
  head: 'Key ideas',
  lines: [
    'Amines are **bases**: the **lone pair on N** accepts **H⁺**.',
    'With acids they form **ammonium salts** (like NH₃ + HCl → NH₄Cl).',
    'Name: alkyl**ammonium** + anion, e.g. methylammonium chloride.',
    'A **stronger base** (e.g. NaOH) releases the free amine from its salt.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why methylamine is a base and write its equation with HCl.',
    steps: [['Lone pair', 'on N accepts a proton'], ['Equation', EQ.MeHCl], ['Name', 'methylammonium chloride']], size: 11 },
  workedH: 1.75,
  qc: 'Why does an amine solution turn red litmus blue?',
  notes: `QUICK CHECK ANSWER: the amine accepts H⁺ from water, producing OH⁻ ions (${EQ.water}).\nSpec 6.2.1 (a). Equations balanced by eq().`,
}), '6.2.1 (a) Basicity');

// ======================= 7 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Naming and Basicity', 'Specification 6.2.1 (a) • N lone pair accepts H⁺', { tag: '6.2.1 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the equation for propylamine with HCl and name the product. How could you recover the amine?',
    [['Equation', EQ['propyl HCl']], ['Name', 'propylammonium chloride'], ['Recover', 'add NaOH(aq)'], ['Why', 'OH⁻ removes H⁺ from the ammonium ion']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Classify and name CH₃NHCH₂CH₃ and (CH₃)₃N.',
    '**2** Write the equation for dimethylamine with sulfuric acid.',
    '**3** Explain, in terms of structure, why amines are bases.',
    '**4** Name C₆H₅NH₃⁺Cl⁻.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What type of bond forms when an amine accepts H⁺?');
  eq('dimethyl H2SO4', [[2, '(CH3)2NH', 'aq'], [1, 'H2SO4', 'aq']], [[1, '((CH3)2NH2)2SO4', 'aq']]);
  D.notes(s, `YOUR TURN ANSWERS: 1) Secondary: N-methylethylamine (ethylmethylamine); tertiary: trimethylamine. 2) ${EQ['dimethyl H2SO4']}. 3) Lone pair on N can accept a proton (form a dative bond to H⁺). 4) Phenylammonium chloride.\nQUICK CHECK: a dative covalent (coordinate) bond.`);
  reg(s, 'Practice: basicity');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.1 (a) • naming and basicity', [
  { q: 'Explain why amines behave as bases.', marks: 2, ms: 'Lone pair on N (1); accepts a proton / H⁺ (1).' },
  { q: 'Write the equation for methylamine reacting with hydrochloric acid and name the product.', marks: 2, ms: `${EQ.MeHCl} (1); methylammonium chloride (1).` },
  { q: 'Classify (CH₃)₂NH as a primary, secondary or tertiary amine.', marks: 1, ms: 'Secondary (1).' },
  { q: 'Name CH₃CH₂CH₂NH₂.', marks: 1, ms: 'Propylamine (propan-1-amine) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 PREPARATION FROM HALOALKANES =======================
reg(D.contentSlide({
  title: 'Making Aliphatic Amines from Haloalkanes',
  subtitle: 'Specification 6.2.1 (b)',
  tag: '6.2.1 (b)', caption: 'heat the haloalkane with excess ammonia dissolved in ethanol (sealed tube / under pressure)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.prim, { size: 12.5 });
    cream(s, 0.85, 2.3, 5.3, 1.9, ['**Step 1:** NH₃ (lone pair) attacks the δ+ carbon: **nucleophilic substitution**; Br⁻ leaves.', 'Product: C₂H₅NH₃⁺Br⁻ (an ammonium salt).', '**Step 2:** a second NH₃ removes H⁺: C₂H₅NH₂ + NH₄Br.'], 10.5);
    table(s, 0.85, 4.4, 5.3, [1.7, 3.6], ['Condition', 'Reason'], [['ethanol solvent', 'NH₃ in water would give alcohols (OH⁻ substitution)'], ['excess NH₃', 'reduces further substitution']], { size: 10, rowH: 0.4 });
  },
  head: 'Key ideas',
  lines: [
    'Haloalkane + **excess ethanolic ammonia**, heat.',
    'NH₃ is a **nucleophile**: lone pair on N.',
    'Two moles of NH₃ per mole of haloalkane: one substitutes, one removes **HBr** (as NH₄Br).',
    'The amine product is **also a nucleophile**: it can react again (next slide).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for making methylamine from bromomethane.',
    steps: [['Reagents', 'excess NH₃ in ethanol, heat'], ['Equation', EQ['methyl prep']], ['Type', 'nucleophilic substitution']], size: 11 },
  workedH: 1.75,
  qc: 'Why is ethanol used as the solvent rather than water?',
  notes: 'QUICK CHECK ANSWER: in water, OH⁻ (or water) would also substitute the halogen, giving an alcohol.\nSpec 6.2.1 (b)(i). Equations balanced by eq().',
}), '6.2.1 (b) From haloalkanes');

// ======================= 10 MULTIPLE SUBSTITUTION =======================
reg(D.contentSlide({
  title: 'Multiple Substitution: Why Excess Ammonia?',
  subtitle: 'Specification 6.2.1 (b)',
  tag: '6.2.1 (b)', caption: 'model: product mixture vs ratio of NH₃ to bromoethane (amines react with the haloalkane too)',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.3, xmin: 0, xmax: 20, xstep: 5, ymin: 0, ymax: 100, ystep: 20, xlabel: 'mol NH₃ per mol bromoethane', ylabel: '% of amine products', grid: true, yfmt: v => String(v) };
    axes(s, g);
    [[0, C.blue, 'primary'], [1, C.green, 'secondary'], [2, C.red, 'tertiary + quaternary']].forEach(([i, col, t], j) => {
      const pts = RES.map(([R, f]) => [R, 100 * (i === 2 ? f[2] + f[3] : f[i])]);
      plotLine(s, g, pts, col, 2); points(s, g, pts, col);
      label(s, px(g, 11), py(g, [75, 22, 12][j]) - 0.12, 2.2, `**${t}**`, { size: 9.5, h: 0.24, color: col, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'The primary amine has a **lone pair**: it attacks more haloalkane → **secondary** amine.',
    'Then **tertiary** amine, then a **quaternary ammonium salt**, R₄N⁺Br⁻.',
    'A **large excess of NH₃** makes NH₃ the most likely nucleophile: mostly **primary** amine.',
    'Even so, a mixture forms: products must be **separated** (fractional distillation).',
  ],
  worked: { head: 'Worked example', q: 'Write equations for making the secondary and quaternary products from bromoethane.',
    steps: [['Secondary', EQ.sec], ['Quaternary', EQ.quat], ['Name', 'tetraethylammonium bromide']], size: 10 },
  workedH: 1.75,
  qc: `Read the graph: roughly what % is primary amine at a 1 : 1 ratio and at 20 : 1?`,
  notes: `QUICK CHECK ANSWER: about ${pc(RES[0][1][0])}% at 1 : 1; about ${pc(RES[RES.length - 1][1][0])}% at 20 : 1.\nSpec 6.2.1 (b). Illustrative kinetic model in the build script: NH₃ and the 1°, 2°, 3° amines compete for the haloalkane (relative rate constants 1 : 2 : 2 : 1; each step also consumes one base for HBr), integrated until the haloalkane is used up. Asserted: the primary fraction rises with excess NH₃, is < 20% at 1 : 1 and > 90% at 20 : 1. Real rate constants differ; the trend is the point.`,
}), '6.2.1 (b) Multiple substitution');

// ======================= 11 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Preparing Aliphatic Amines', 'Specification 6.2.1 (b) • excess ethanolic NH₃; nucleophilic substitution', { tag: '6.2.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Plan the preparation of propylamine from 1-bromopropane, and explain how to reduce the amount of secondary amine.',
    [['Reagents', 'excess NH₃ in ethanol, heat (sealed)'], ['Equation', EQ.propyl], ['Problem', 'propylamine attacks more 1-bromopropane'], ['Answer', 'large excess of NH₃']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for diethylamine reacting with bromoethane (2 mol of diethylamine).',
    '**2** Name (C₂H₅)₄N⁺Br⁻.',
    '**3** Explain why the primary amine can react further.',
    '**4** Suggest how a pure secondary amine could be made in a better yield.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name the mechanism by which NH₃ reacts with a haloalkane.');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ.tert}. 2) Tetraethylammonium bromide. 3) It still has a lone pair on N, so it is a nucleophile. 4) React the primary amine (in excess) with the haloalkane, then separate.\nQUICK CHECK: nucleophilic substitution.`);
  reg(s, 'Practice: preparation');
}

// ======================= 12 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.1 (b) • amines from haloalkanes', [
  { q: 'Give the reagents and conditions to make ethylamine from bromoethane.', marks: 2, ms: 'Excess ammonia in ethanol (1); heat (in a sealed tube) (1).' },
  { q: 'Write the equation for this reaction.', marks: 1, ms: `${EQ.prim} (1).` },
  { q: 'Explain why excess ammonia is used.', marks: 2, ms: 'Ethylamine is also a nucleophile and reacts further (1); excess NH₃ makes substitution by NH₃ more likely, reducing 2°/3°/4° products (1).' },
  { q: 'Name (C₂H₅)₄N⁺Br⁻.', marks: 1, ms: 'Tetraethylammonium bromide (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 13 PHENYLAMINE =======================
reg(D.contentSlide({
  title: 'Making Phenylamine',
  subtitle: 'Specification 6.2.1 (b)',
  tag: '6.2.1 (b)', caption: 'benzene → nitrobenzene → phenylamine',
  draw: (s, p) => {
    ring(s, 1.25, 2.4, 0.36); ring(s, 3.35, 2.4, 0.36, [[0, 'NO₂']]); ring(s, 5.45, 2.4, 0.36, [[0, 'NH₂']]);
    line(s, 1.75, 2.45, 2.85, 2.45, C.ink, 1.5, { head: true }); line(s, 3.85, 2.45, 4.95, 2.45, C.ink, 1.5, { head: true });
    label(s, 1.6, 2.0, 1.4, 'conc. HNO₃ / H₂SO₄, 50 °C', { size: 8, h: 0.4, color: C.grey });
    label(s, 3.7, 2.0, 1.4, '1. Sn / conc. HCl, reflux\n2. NaOH(aq)', { size: 8, h: 0.4, color: C.grey });
    eqBox(s, 0.85, 3.25, 5.3, EQ.reduce, { size: 12 });
    cream(s, 0.85, 3.9, 5.3, 1.75, ['Sn + conc. HCl is the **reducing agent**: written as **[H]**.', 'In acid, the product is the salt **C₆H₅NH₃⁺Cl⁻**.', `NaOH frees the amine: ${EQ['phenyl salt NaOH']}`], 9.5);
  },
  head: 'Key ideas',
  lines: [
    'Nitrobenzene is **reduced** to phenylamine with **tin and concentrated HCl**, under **reflux**.',
    'Use **6[H]** in the equation: two H₂O also form.',
    'The acidic mixture contains the **phenylammonium salt**: add **NaOH** to release phenylamine.',
    'Phenylamine is used to make **dyes** and **pharmaceuticals**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is NaOH added after the reduction?',
    steps: [['In acid', 'phenylamine is protonated: C₆H₅NH₃⁺'], ['NaOH', 'removes H⁺ from the salt'], ['Answer', 'releases free phenylamine']], size: 11 },
  workedH: 1.75,
  qc: 'Give the oxidation number change of N when nitrobenzene becomes phenylamine.',
  notes: 'QUICK CHECK ANSWER: +3 in –NO₂ to −3 in –NH₂ (a gain of 6 electrons, matching 6[H]).\nSpec 6.2.1 (b)(ii). Equations balanced by eq().',
}), '6.2.1 (b) Phenylamine');

// ======================= 14 REACTIONS SUMMARY =======================
reg(D.contentSlide({
  title: 'Amines: Reactions Summary',
  subtitle: 'Specification 6.2.1 (links to 6.1.1, 6.1.3)',
  tag: '6.2.1', caption: 'the N lone pair makes amines bases and nucleophiles',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 3.8], ['Reaction', 'Equation'], [
      ['acid (base)', EQ.HCl], ['haloalkane (nucleophile)', EQ.sec], ['acyl chloride (nucleophile)', EQ.amide], ['bromine water (phenylamine)', EQ['phenyl Br2']],
    ], { size: 9.5, rowH: 0.62 });
    label(s, 0.85, 4.85, 5.3, 'Phenylamine + bromine water: white precipitate (2,4,6-tribromophenylamine), like phenol.', { size: 9.5, h: 0.5, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**As a base:** accepts H⁺ to form ammonium salts.',
    '**As a nucleophile:** attacks δ+ carbon in haloalkanes and acyl chlorides.',
    'With acyl chlorides: **amides** (6.1.3) → the basis of **polyamides** (6.2.3).',
    'Phenylamine’s ring is **activated** by N’s lone pair: 2,4,6-substitution (6.1.1).',
  ],
  worked: { head: 'Exam technique', q: 'Name the product of ethylamine with ethanoyl chloride.',
    steps: [['Equation', EQ.amide], ['Product', 'CH₃CONHC₂H₅'], ['Answer', 'N-ethylethanamide']], size: 10.5 },
  workedH: 1.75,
  qc: 'In which two ways does the N lone pair let amines react?',
  notes: 'QUICK CHECK ANSWER: as a base (accepting H⁺) and as a nucleophile (attacking a δ+ carbon).\nSpec 6.2.1. Equations balanced by eq().',
}), '6.2.1 Reactions summary');

// ======================= 15 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Phenylamine', 'Specification 6.2.1 (b) • nitrate, reduce, then liberate with NaOH', { tag: '6.2.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Outline a two-step synthesis of phenylamine from benzene, with reagents, conditions and equations.',
    [['Step 1', 'conc. HNO₃/H₂SO₄, 50 °C'], ['Equation', EQ.nitration], ['Step 2', 'Sn/conc. HCl, reflux; then NaOH'], ['Equation', EQ.reduce]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for phenylamine with HCl and name the product.',
    '**2** Explain why phenylamine reacts with bromine water without a catalyst.',
    '**3** Write the equation for phenylamine + bromine water.',
    '**4** State the role of Sn/HCl in making phenylamine.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is 6[H] needed to reduce one –NO₂ group?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['phenyl HCl']}; phenylammonium chloride. 2) N lone pair delocalised into the ring increases electron density, polarising Br₂. 3) ${EQ['phenyl Br2']}. 4) Reducing agent.\nQUICK CHECK: two O atoms are removed as 2H₂O (4 H) and two H are added to N: 6 H in total.`);
  reg(s, 'Practice: phenylamine');
}

// ======================= 16 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.1 (b) • phenylamine', [
  { q: 'Give the reagents and conditions for reducing nitrobenzene to phenylamine.', marks: 2, ms: 'Tin and concentrated HCl (1); reflux (1).' },
  { q: 'Write the equation for the reduction, using [H].', marks: 1, ms: `${EQ.reduce} (1).` },
  { q: 'Explain why NaOH is added at the end.', marks: 1, ms: 'To remove H⁺ from the phenylammonium salt, releasing phenylamine (1).' },
  { q: 'Describe and explain what you see when bromine water is added to phenylamine.', marks: 2, ms: 'Decolourises; white precipitate (1); ring activated by N lone pair: 2,4,6-tribromophenylamine forms (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 17 KEY WORDS =======================
reg(D.keyWords([
  ['Amine', 'Derived from NH₃; contains N.'],
  ['Primary amine', 'RNH₂: one C on N.'],
  ['Secondary amine', 'R₂NH: two C on N.'],
  ['Tertiary amine', 'R₃N: three C on N.'],
  ['Quaternary ammonium', 'R₄N⁺ ion.'],
  ['Phenylamine', 'C₆H₅NH₂.'],
  ['Base', 'N lone pair accepts H⁺.'],
  ['Ammonium salt', 'e.g. ethylammonium chloride.'],
  ['NaOH', 'Releases an amine from its salt.'],
  ['Nucleophile', 'N lone pair attacks δ+ C.'],
  ['Ethanolic NH₃', 'Excess; heat; makes 1° amines.'],
  ['Multiple substitution', 'Amine products react further.'],
  ['Sn / conc. HCl', 'Reduces –NO₂ to –NH₂.'],
  ['[H]', 'Reducing agent in equations.'],
  ['Amide', 'Amine + acyl chloride.'],
  ['2,4,6-tribromophenylamine', 'White ppt with bromine water.'],
], { notes: 'Cover-and-recall. Two moles of NH₃ or amine in substitution equations.' }), 'Summary: key words');

// ======================= 18 FULL QUESTION =======================
reg(D.fullQuestion('Propylamine, CH₃CH₂CH₂NH₂, can be made from 1-bromopropane. Phenylamine is made from benzene.', [
  { l: 'a', q: 'Give the reagents and conditions for making propylamine from 1-bromopropane.', marks: 2, ms: 'Excess ammonia in ethanol (1); heat in a sealed tube (1).' },
  { l: 'b', q: 'Write the equation for the reaction.', marks: 1, ms: `${EQ.propyl} (1).` },
  { l: 'c', q: 'Explain why the product is impure and how the yield of propylamine can be increased.', marks: 3, ms: 'Propylamine is also a nucleophile (lone pair) (1); reacts with more 1-bromopropane to form 2°/3°/4° products (1); use a large excess of NH₃ (1).' },
  { l: 'd', q: 'Write the equation for propylamine with hydrochloric acid and name the product.', marks: 2, ms: `${EQ['propyl HCl']} (1); propylammonium chloride (1).` },
  { l: 'e', q: 'Give the reagents and conditions for the two steps that convert benzene into phenylamine.', marks: 3, ms: 'Step 1: conc. HNO₃ and conc. H₂SO₄, 50 °C (1); step 2: Sn and conc. HCl (1); reflux, then add NaOH (1).' },
  { l: 'f', q: 'Explain why NaOH must be added at the end of the second step.', marks: 2, ms: 'In acid the product is the phenylammonium salt (1); NaOH removes H⁺ to release phenylamine (1).' },
], 13, { subtitle: 'Specification 6.2.1 (a)–(b) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 19–20 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Classify and name: CH₃NH₂; (CH₃CH₂)₂NH; (CH₃)₃N; C₆H₅NH₂.', marks: 2, ms: 'Methylamine (1°), diethylamine (2°) (1); trimethylamine (3°), phenylamine (1°) (1).' },
  { n: '2', q: 'Write equations for ethylamine with HCl and with H₂SO₄, and for regenerating ethylamine from its chloride salt.', marks: 3, ms: `${EQ.HCl} (1); ${EQ.H2SO4} (1); ${EQ.NaOH} (1).` },
  { n: '3', q: 'Describe how ethylamine is made from bromoethane, with conditions and an equation.', marks: 3, ms: `Excess NH₃ in ethanol (1); heat, sealed tube (1); ${EQ.prim} (1).` },
  { n: '4', q: 'Write the equation for reducing nitrobenzene with [H], give the reagents, and explain why NaOH is added.', marks: 3, ms: `${EQ.reduce} (1); Sn/conc. HCl, reflux (1); NaOH releases phenylamine from its salt (1).` },
  { n: '5', q: '**Extended response.** Explain why reacting bromoethane with ammonia gives a mixture of products. Include equations for each stage, and describe how conditions can favour the primary amine.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    `Primary: ${EQ.prim} (nucleophilic substitution by NH₃).`,
    'Ethylamine has a lone pair on N, so it is also a nucleophile.',
    `Secondary: ${EQ.sec}.`,
    `Tertiary and quaternary: ${EQ.tert}; ${EQ.quat}.`,
    'Large excess of NH₃ makes NH₃ the most likely nucleophile: mostly primary amine.',
    'Ethanol solvent avoids alcohol formation; products separated by fractional distillation.',
  ], 'Level 3 answers give equations for all stages and explain the role of excess NH₃ clearly.');
}
D.homework('Answer every question. Include 2 mol of NH₃ or amine where needed.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.1_Amines.pptx')).then(() => { console.log(SLIDES.join('\n')); });
