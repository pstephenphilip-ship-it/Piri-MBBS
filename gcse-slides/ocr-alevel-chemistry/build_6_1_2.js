// build_6_1_2.js — OCR A Level Chemistry A (H432) 6.1.2 Carbonyl compounds:
// aldehydes and ketones; oxidation of alcohols and aldehydes; reduction with NaBH₄; nucleophilic addition of HCN;
// mechanisms; 2,4-DNP and Tollens' tests; identification by melting point of the 2,4-DNP derivative.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_1_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, chain, molFormula } = require('./alevel_common');

const DECK = {
  code: '6.1.2',
  title: 'Carbonyl compounds',
  subtitle: 'Aldehydes and ketones: oxidation, reduction, nucleophilic addition and tests',
  specRange: '6.1.2 (a)–(e)',
  paper: 'Papers 2 and 3',
  keywords: ['Aldehyde', 'Ketone', 'NaBH₄', 'Nucleophilic addition', '2,4-DNP', 'Tollens’ reagent'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, skeletal, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= STRUCTURES (checked) =======================
const MOL = {
  ethanal: chain(2, { subs: [[2, 'O', 2, 'up']] }), propanal: chain(3, { subs: [[3, 'O', 2, 'up']] }),
  propanone: chain(3, { subs: [[2, 'O', 2, 'up']] }), butanone: chain(4, { subs: [[2, 'O', 2, 'up']] }),
};
calc('ethanal', molFormula(MOL.ethanal) === 'C2H4O' ? 1 : 0, 1); calc('propanal', molFormula(MOL.propanal) === 'C3H6O' ? 1 : 0, 1);
calc('propanone', molFormula(MOL.propanone) === 'C3H6O' ? 1 : 0, 1); calc('butanone', molFormula(MOL.butanone) === 'C4H8O' ? 1 : 0, 1);

// ======================= EQUATIONS (checked) =======================
const ns = { noStates: true };
eq('ox prim ald', [[1, 'CH3CH2CH2OH'], [1, '[O]']], [[1, 'CH3CH2CHO'], [1, 'H2O']], ns);
eq('ox ald acid', [[1, 'CH3CH2CHO'], [1, '[O]']], [[1, 'CH3CH2COOH']], ns);
eq('ox sec', [[1, 'CH3CH(OH)CH3'], [1, '[O]']], [[1, 'CH3COCH3'], [1, 'H2O']], ns);
eq('ox ethanal', [[1, 'CH3CHO'], [1, '[O]']], [[1, 'CH3COOH']], ns);
eq('red ethanal', [[1, 'CH3CHO'], [2, '[H]']], [[1, 'CH3CH2OH']], ns);
eq('red propanone', [[1, 'CH3COCH3'], [2, '[H]']], [[1, 'CH3CH(OH)CH3']], ns);
eq('red butanone', [[1, 'CH3COCH2CH3'], [2, '[H]']], [[1, 'CH3CH(OH)CH2CH3']], ns);
eq('red propanal', [[1, 'CH3CH2CHO'], [2, '[H]']], [[1, 'CH3CH2CH2OH']], ns);
eq('HCN ethanal', [[1, 'CH3CHO', 'l'], [1, 'HCN', 'aq']], [[1, 'CH3CH(OH)CN', 'l']]);
eq('HCN propanone', [[1, 'CH3COCH3', 'l'], [1, 'HCN', 'aq']], [[1, '(CH3)2C(OH)CN', 'l']]);
eq('HCN propanal', [[1, 'CH3CH2CHO', 'l'], [1, 'HCN', 'aq']], [[1, 'CH3CH2CH(OH)CN', 'l']]);
eq('HCN butanone', [[1, 'CH3COCH2CH3', 'l'], [1, 'HCN', 'aq']], [[1, 'CH3C(OH)(CN)CH2CH3', 'l']]);
eq('HCN make', [[1, 'NaCN', 'aq'], [1, 'H2SO4', 'aq']], [[1, 'HCN', 'aq'], [1, 'NaHSO4', 'aq']]);
eq('Ag half', [[1, 'Ag^+', 'aq'], [1, 'e-']], [[1, 'Ag', 's']]);
eq('dichromate', [[1, 'Cr2O7^2-', 'aq'], [14, 'H^+', 'aq'], [6, 'e-']], [[2, 'Cr^3+', 'aq'], [7, 'H2O', 'l']]);

// ======================= IDENTIFICATION (checked) =======================
// approximate melting points (°C) of 2,4-DNP derivatives (data-book values vary slightly)
const MP = { ethanal: [168, 'ald'], propanal: [155, 'ald'], butanal: [123, 'ald'], benzaldehyde: [237, 'ald'], propanone: [126, 'ket'], butanone: [116, 'ket'] };
function identify(dnp, tollens, mp) {
  if (!dnp) return 'not an aldehyde or ketone';
  const type = tollens ? 'ald' : 'ket';
  const c = Object.entries(MP).filter(([, [, t]]) => t === type).map(([n, [m]]) => [n, Math.abs(m - mp)]).sort((a, b) => a[1] - b[1]);
  assert(c[0][1] <= 3, 'no match'); return c[0][0];
}
Object.entries(MP).forEach(([n, [m, t]]) => assert.strictEqual(identify(true, t === 'ald', m), n));
// butanal (123) and propanone (126) are close: Tollens separates them
assert.strictEqual(identify(true, true, 124), 'butanal'); assert.strictEqual(identify(true, false, 125), 'propanone');
assert.strictEqual(identify(false, false, 0), 'not an aldehyde or ketone');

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
const atomL = (s, x, y, t, col, sz = 11) => label(s, x - 0.3, y - 0.14, 0.6, `**${t}**`, { size: sz, h: 0.28, color: col || C.ink });
const RED = 'C62828', GRN = '2E7D32', BLU = '1565C0';
// nucleophilic addition in three panels: carbonyl + Nu⁻ → alkoxide intermediate → product
function nucAdd(s, x, y, o) {
  const { R1, R2, Nu, HX, Hlab } = o;
  // stage 1
  const cx = x + 0.75, cy = y + 0.65;
  line(s, cx - 0.1, cy - 0.06, cx - 0.5, cy - 0.38, C.ink, 1.5); atomL(s, cx - 0.66, cy - 0.5, R1, GRN, 10);
  line(s, cx - 0.1, cy + 0.06, cx - 0.5, cy + 0.38, C.ink, 1.5); atomL(s, cx - 0.66, cy + 0.5, R2, GRN, 10);
  line(s, cx + 0.12, cy - 0.04, cx + 0.52, cy - 0.04, C.ink, 1.5); line(s, cx + 0.12, cy + 0.04, cx + 0.52, cy + 0.04, C.ink, 1.5);
  atomL(s, cx, cy, 'C'); atomL(s, cx + 0.68, cy, 'O', RED);
  label(s, cx - 0.2, cy - 0.42, 0.4, 'δ+', { size: 9, h: 0.2, color: C.red }); label(s, cx + 0.55, cy - 0.42, 0.4, 'δ−', { size: 9, h: 0.2, color: C.red });
  atomL(s, cx + 0.05, cy + 0.95, `:${Nu}⁻`, BLU, 11);
  curly(s, cx - 0.08, cy + 0.82, cx - 0.02, cy + 0.18, 0.25, C.red);
  curly(s, cx + 0.3, cy - 0.08, cx + 0.62, cy - 0.2, -0.18, C.red);
  line(s, x + 1.75, y + 0.65, x + 2.15, y + 0.65, C.ink, 1.5, { head: true });
  // intermediate
  const ix = x + 2.95, iy = y + 0.65;
  atomL(s, ix, iy, 'C');
  line(s, ix - 0.12, iy - 0.08, ix - 0.45, iy - 0.35, C.ink, 1.5); atomL(s, ix - 0.6, iy - 0.47, R1, GRN, 10);
  line(s, ix - 0.12, iy + 0.08, ix - 0.45, iy + 0.35, C.ink, 1.5); atomL(s, ix - 0.6, iy + 0.47, R2, GRN, 10);
  line(s, ix, iy + 0.15, ix, iy + 0.5, C.ink, 1.5); atomL(s, ix, iy + 0.65, Nu, BLU, 10);
  line(s, ix + 0.14, iy, ix + 0.5, iy, C.ink, 1.5); atomL(s, ix + 0.68, iy, 'O⁻', RED);
  atomL(s, ix + 1.25, iy - 0.6, HX, C.ink, 10);
  curly(s, ix + 0.72, iy - 0.15, ix + 1.08, iy - 0.5, -0.2, C.red);
  label(s, ix - 0.6, iy + 0.92, 1.4, 'intermediate', { size: 8.5, h: 0.2, color: C.grey });
  line(s, x + 2.95, y + 1.75, x + 2.95, y + 2.05, C.ink, 1.5, { head: true });
  // product
  const px2 = x + 2.95, py2 = y + 2.55;
  atomL(s, px2, py2, 'C');
  line(s, px2 - 0.12, py2 - 0.08, px2 - 0.45, py2 - 0.35, C.ink, 1.5); atomL(s, px2 - 0.6, py2 - 0.47, R1, GRN, 10);
  line(s, px2 - 0.12, py2 + 0.08, px2 - 0.45, py2 + 0.35, C.ink, 1.5); atomL(s, px2 - 0.6, py2 + 0.47, R2, GRN, 10);
  line(s, px2, py2 + 0.15, px2, py2 + 0.5, C.ink, 1.5); atomL(s, px2, py2 + 0.65, Nu, BLU, 10);
  line(s, px2 + 0.14, py2, px2 + 0.5, py2, C.ink, 1.5); atomL(s, px2 + 0.7, py2, 'OH', RED);
  if (Hlab) label(s, px2 + 1.0, py2 + 0.2, 1.6, `+ ${Hlab}`, { size: 10.5, h: 0.26, align: 'left' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Carbonyl compounds',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'C=O', text: 'Oxidation, NaBH₄ reduction, HCN addition, mechanisms, 2,4-DNP and Tollens’ tests' },
    { icon: '✓', text: 'Structures, equations and the identification scheme are checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.1.2 Carbonyl compounds: (a) oxidation of alcohols (primary → aldehyde → carboxylic acid; secondary → ketone) with Cr₂O₇²⁻/H⁺; (b) reduction of aldehydes and ketones with NaBH₄; reaction with HCN (from NaCN/H⁺) to form hydroxynitriles; (c) nucleophilic addition mechanisms for NaBH₄ (H⁻) and HCN (CN⁻); (d) 2,4-dinitrophenylhydrazine to detect carbonyl groups; identification from the melting point of the derivative; (e) Tollens’ reagent to distinguish aldehydes from ketones. Letters from memory: see SPEC_6_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.1.2 (a)', text: 'Recognise and name **aldehydes** and **ketones**.' },
  { code: '6.1.2 (a)', text: 'Write equations for **oxidising** alcohols and aldehydes, using [O].' },
  { code: '6.1.2 (b)', text: 'Describe **reduction** with **NaBH₄**, using [H].' },
  { code: '6.1.2 (c)', text: 'Draw the **nucleophilic addition** mechanism for NaBH₄.' },
  { code: '6.1.2 (b)', text: 'Describe the addition of **HCN** (NaCN/H⁺) to make hydroxynitriles.' },
  { code: '6.1.2 (c)', text: 'Draw the **nucleophilic addition** mechanism for CN⁻.' },
  { code: '6.1.2 (d)', text: 'Use **2,4-DNP** and **melting points** to identify carbonyls.' },
  { code: '6.1.2 (e)', text: 'Use **Tollens’ reagent** to distinguish aldehydes from ketones.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.1.2 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.1.2', [
  'Builds on **oxidation of alcohols** (4.2.1) and **curly arrows** (4.1.1).',
  'Hydroxynitriles lengthen the carbon chain: **organic synthesis** (6.2.5).',
  'Products can be **chiral**: optical isomers (6.2.2).',
  'Exam errors: curly arrow from the **negative charge** not the lone pair; forgetting the **δ+/δ−** dipole; Tollens’ with ketones.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.1 • alcohols', q: 'Classify propan-2-ol as primary, secondary or tertiary.' },
  { from: '4.2.1 • oxidation', q: 'Give the reagent and colour change for oxidising an alcohol.' },
  { from: '4.2.1 • conditions', q: 'Distillation or reflux to make an aldehyde?' },
  { from: '4.1.1 • mechanisms', q: 'Define the term **nucleophile**.' },
  { from: '2.2.2 • polarity', q: 'Why is the C=O bond polar?' },
  { from: '6.1.1 • electrophiles', q: 'Contrast an electrophile and a nucleophile.' },
], { subtitle: 'Recall from 2.2.2, 4.1.1, 4.2.1 and 6.1.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Secondary.\n2. Acidified potassium dichromate(VI): orange → green.\n3. Distillation (removes the aldehyde before further oxidation).\n4. An electron-pair donor.\n5. O is more electronegative than C, so C is δ+ and O is δ−.\n6. An electrophile accepts an electron pair; a nucleophile donates one.' }), 'Retrieval starter');

// ======================= 5 CARBONYLS =======================
reg(D.contentSlide({
  title: 'Aldehydes and Ketones',
  subtitle: 'Specification 6.1.2 (a)',
  tag: '6.1.2 (a)', caption: 'aldehydes: C=O at the end of the chain; ketones: C=O within the chain (formulae checked from the skeletal graphs)',
  draw: (s, p) => {
    [['ethanal', 1.1, 2.7], ['propanal', 3.9, 2.7], ['propanone', 1.1, 4.6], ['butanone', 3.9, 4.6]].forEach(([n, x, y]) => {
      skeletal(s, x, y, 0.55, MOL[n], { size: 11 });
      label(s, x - 0.25, y + 0.45, 2.2, `**${n}** (${molFormula(MOL[n]).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d])})`, { size: 10, h: 0.26, align: 'left' });
    });
    label(s, 0.85, 1.45, 2.5, '**aldehydes** (–al)', { size: 11, h: 0.28, align: 'left', color: C.blue });
    label(s, 0.85, 3.55, 2.5, '**ketones** (–one)', { size: 11, h: 0.28, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'The **carbonyl group** is C=O.',
    '**Aldehydes:** C=O on the **end** carbon (–CHO); names end in **-al**.',
    '**Ketones:** C=O on a **middle** carbon; names end in **-one**.',
    'C=O is **polar** (Cδ+, Oδ−): the carbon is attacked by **nucleophiles**.',
  ],
  worked: { head: 'Exam technique', q: 'Propanal and propanone are both C₃H₆O. What is their relationship?',
    steps: [['Formula', 'same molecular formula'], ['Group', 'different functional groups'], ['Answer', 'functional group isomers']], size: 11 },
  workedH: 1.75,
  qc: 'Name CH₃CH₂CH₂CHO.',
  notes: 'QUICK CHECK ANSWER: butanal.\nSpec 6.1.2 (a). Skeletal graphs drawn by the shared helper; molecular formulae computed from the graphs and asserted.',
}), '6.1.2 (a) Carbonyls');

// ======================= 6 OXIDATION =======================
reg(D.contentSlide({
  title: 'Oxidation: Making Aldehydes, Ketones and Acids',
  subtitle: 'Specification 6.1.2 (a)',
  tag: '6.1.2 (a)', caption: 'oxidising agent: K₂Cr₂O₇ / H₂SO₄ (orange → green as Cr₂O₇²⁻ is reduced to Cr³⁺)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 1.4, 2.4], ['Starting', 'Conditions', 'Equation ([O] = oxidising agent)'], [
      ['primary alcohol', 'distil', EQ['ox prim ald']], ['aldehyde', 'reflux', EQ['ox ald acid']], ['secondary alcohol', 'reflux', EQ['ox sec']], ['tertiary alcohol', '—', 'not oxidised'],
    ], { size: 9.5, rowH: 0.56 });
    cream(s, 0.85, 4.65, 5.3, 1.0, [`Orange → green: ${EQ.dichromate}`], 10);
  },
  head: 'Key ideas',
  lines: [
    'Primary alcohol → **aldehyde**: **distil** it off as it forms.',
    'Aldehyde → **carboxylic acid**: heat under **reflux** with excess oxidising agent.',
    'Secondary alcohol → **ketone** (reflux).',
    '**Ketones** are **not** easily oxidised further.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for oxidising ethanal to ethanoic acid.',
    steps: [['Reagent', 'K₂Cr₂O₇/H₂SO₄, reflux'], ['Use [O]', 'one O atom added'], ['Answer', EQ['ox ethanal']]], size: 11 },
  workedH: 1.75,
  qc: 'Why is the aldehyde distilled off as it forms?',
  notes: 'QUICK CHECK ANSWER: to prevent further oxidation to the carboxylic acid (the aldehyde has a lower boiling point than the alcohol and acid).\nSpec 6.1.2 (a). Equations with [O] balanced by eq() (states omitted).',
}), '6.1.2 (a) Oxidation');

// ======================= 7 REDUCTION =======================
reg(D.contentSlide({
  title: 'Reduction with Sodium Tetrahydridoborate',
  subtitle: 'Specification 6.1.2 (b)',
  tag: '6.1.2 (b)', caption: 'NaBH₄ in water (or aqueous ethanol), warm: [H] represents the reducing agent',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['red ethanal'], { size: 12 });
    label(s, 0.85, 2.1, 5.3, 'aldehyde → **primary** alcohol', { size: 10, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 2.5, 5.3, EQ['red propanone'], { size: 12 });
    label(s, 0.85, 3.0, 5.3, 'ketone → **secondary** alcohol', { size: 10, h: 0.24, color: C.grey });
    cream(s, 0.85, 3.5, 5.3, 2.15, ['NaBH₄ provides the **hydride ion, H⁻**: a nucleophile.', 'H⁻ adds to the δ+ carbon of C=O.', 'Water then protonates the O⁻.', 'C=C bonds are **not** reduced by NaBH₄.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Reduction:** aldehydes → **primary** alcohols; ketones → **secondary** alcohols.',
    'Reagent: **NaBH₄** (sodium tetrahydridoborate) in **aqueous** solution.',
    'Represent the reducing agent as **[H]**: 2[H] per C=O.',
    'Mechanism: **nucleophilic addition** of H⁻ (next slide).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for reducing butanone and name the product.',
    steps: [['Reagent', 'NaBH₄(aq)'], ['Equation', EQ['red butanone']], ['Answer', 'butan-2-ol (secondary)']], size: 11 },
  workedH: 1.75,
  qc: 'Why does NaBH₄ not react with the C=C bond in an alkene?',
  notes: 'QUICK CHECK ANSWER: C=C is non-polar (no δ+ carbon), so the nucleophile H⁻ is not attracted to it.\nSpec 6.1.2 (b). Equations with [H] balanced by eq().',
}), '6.1.2 (b) Reduction');

// ======================= 8 MECHANISM: NaBH4 =======================
reg(D.contentSlide({
  title: 'Mechanism: Nucleophilic Addition of H⁻',
  subtitle: 'Specification 6.1.2 (c)',
  tag: '6.1.2 (c)', caption: 'reduction of propanone: H⁻ attacks the δ+ carbon; the alkoxide is protonated by water',
  draw: (s, p) => nucAdd(s, 0.95, 1.6, { R1: 'CH₃', R2: 'CH₃', Nu: 'H', HX: 'H–OH', Hlab: 'OH⁻' }),
  head: 'Key ideas',
  lines: [
    '**Step 1:** lone pair on H⁻ attacks the **δ+ carbon**; the C=O **π bond** breaks onto O.',
    'This forms a negatively charged **alkoxide intermediate**.',
    '**Step 2:** a lone pair on O⁻ takes **H⁺ from water**.',
    'Product: propan-2-ol (+ OH⁻).',
  ],
  worked: { head: 'Exam technique', q: 'What must every curly arrow show?',
    steps: [['Start', 'at a lone pair or a bond'], ['Finish', 'at an atom (or where a new bond forms)'], ['Also', 'show δ+/δ− and the lone pair on H⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Name the type of mechanism and the nucleophile.',
  notes: 'QUICK CHECK ANSWER: nucleophilic addition; hydride ion, H⁻ (from NaBH₄).\nSpec 6.1.2 (c). Schematic mechanism drawn with the shared curly-arrow helper.',
}), '6.1.2 (c) NaBH4 mechanism');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Oxidation and Reduction', 'Specification 6.1.2 (a)–(c) • [O] and [H] equations', { tag: '6.1.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Propan-1-ol is oxidised to propanal, which is then reduced back. Give conditions and equations for both steps.',
    [['Oxidise', 'K₂Cr₂O₇/H₂SO₄, distil'], ['Equation', EQ['ox prim ald']], ['Reduce', 'NaBH₄(aq), warm'], ['Equation', EQ['red propanal']]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for oxidising propan-2-ol to propanone.',
    '**2** Name the product of reducing butanal with NaBH₄.',
    '**3** Draw the mechanism for reducing ethanal with NaBH₄.',
    '**4** Explain why propanone cannot be oxidised by acidified dichromate.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many [H] are needed to reduce one C=O?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['ox sec']}. 2) Butan-1-ol. 3) H⁻ → δ+ C, C=O π electrons to O; O⁻ takes H⁺ from water. 4) No H on the carbonyl carbon: oxidation would need C–C bonds to break.\nQUICK CHECK: two.`);
  reg(s, 'Practice: redox');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.1.2 (a)–(c) • oxidation and reduction', [
  { q: 'Give the reagents and conditions to oxidise a primary alcohol to an aldehyde.', marks: 2, ms: 'K₂Cr₂O₇ and H₂SO₄ (1); distil the aldehyde off as it forms (1).' },
  { q: 'Write the equation for the reduction of butanone, using [H].', marks: 1, ms: `${EQ['red butanone']} (1).` },
  { q: 'Name the product of the reduction in the previous question.', marks: 1, ms: 'Butan-2-ol (1).' },
  { q: 'Explain why the carbon of a carbonyl group is attacked by nucleophiles.', marks: 2, ms: 'O more electronegative: C=O polar (1); C is δ+, attracting lone pairs (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 HCN ADDITION =======================
reg(D.contentSlide({
  title: 'Addition of Hydrogen Cyanide',
  subtitle: 'Specification 6.1.2 (b)',
  tag: '6.1.2 (b)', caption: 'NaCN(aq) and H₂SO₄(aq): forms hydroxynitriles and adds one carbon to the chain',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['HCN ethanal'], { size: 12 });
    label(s, 0.85, 2.1, 5.3, 'ethanal → **2-hydroxypropanenitrile**', { size: 10, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 2.5, 5.3, EQ['HCN propanone'], { size: 12 });
    label(s, 0.85, 3.0, 5.3, 'propanone → **2-hydroxy-2-methylpropanenitrile**', { size: 10, h: 0.24, color: C.grey });
    cream(s, 0.85, 3.5, 5.3, 2.15, [`HCN made in situ: ${EQ['HCN make']}.`, 'HCN is a **very toxic** gas: it is not used directly.', 'NaCN supplies **CN⁻**, the nucleophile.', 'The **C–C bond** formed extends the carbon chain.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Reagents: **NaCN(aq)** and **H₂SO₄(aq)** (or NaCN/H⁺).',
    'Product: a **hydroxynitrile**: –OH and –C≡N on the same carbon.',
    'Useful in synthesis: **increases the chain length** by one carbon.',
    'Naming: count the C of CN in the chain; number from the nitrile carbon.',
  ],
  worked: { head: 'Worked example', q: 'Name the product of propanal + HCN.',
    steps: [['Equation', EQ['HCN propanal']], ['Chain', '4 carbons including CN'], ['Answer', '2-hydroxybutanenitrile']], size: 11 },
  workedH: 1.75,
  qc: 'Why is NaCN/H⁺ used instead of HCN gas?',
  notes: 'QUICK CHECK ANSWER: HCN is extremely toxic; NaCN with acid generates it in solution and also provides CN⁻ ions.\nSpec 6.1.2 (b). Equations balanced by eq().',
}), '6.1.2 (b) HCN');

// ======================= 12 MECHANISM: CN- =======================
reg(D.contentSlide({
  title: 'Mechanism: Nucleophilic Addition of CN⁻',
  subtitle: 'Specification 6.1.2 (c)',
  tag: '6.1.2 (c)', caption: 'ethanal + CN⁻: the planar C=O can be attacked from either side',
  draw: (s, p) => nucAdd(s, 0.95, 1.6, { R1: 'CH₃', R2: 'H', Nu: 'CN', HX: 'H⁺', Hlab: '' }),
  head: 'Key ideas',
  lines: [
    '**Step 1:** lone pair on **C of CN⁻** attacks the δ+ carbon; π bond breaks onto O.',
    '**Step 2:** the O⁻ of the intermediate is **protonated** (H⁺ from the acid, or from HCN).',
    'The carbonyl group is **planar**: CN⁻ attacks **above or below** with equal chance.',
    'If the product is chiral, a **racemic mixture** forms (6.2.2).',
  ],
  worked: { head: 'Exam technique', q: 'Where does the curly arrow from CN⁻ start?',
    steps: [['Lone pair', 'on the carbon atom of CN⁻'], ['Not', 'from the N or the minus sign'], ['Finish', 'at the δ+ carbonyl carbon']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the reaction of ethanal with HCN give an optically inactive product?',
  notes: 'QUICK CHECK ANSWER: the product is chiral, but CN⁻ attacks either face of the planar C=O equally, giving a 50 : 50 racemic mixture.\nSpec 6.1.2 (c). Schematic mechanism.',
}), '6.1.2 (c) CN mechanism');

// ======================= 13 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Nucleophilic Addition', 'Specification 6.1.2 (b), (c) • lone pair → δ+ C; π bond → O; protonate', { tag: '6.1.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Butanone reacts with NaCN/H₂SO₄. Write the equation, name the product and state whether it is chiral.',
    [['Equation', EQ['HCN butanone']], ['Name', '2-hydroxy-2-methylbutanenitrile'], ['Chiral?', 'yes: CH₃, C₂H₅, OH, CN all different'], ['Answer', 'racemic mixture forms']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the mechanism for propanone + CN⁻ followed by H⁺.',
    '**2** Name the product of ethanal + HCN.',
    '**3** Explain why the CN⁻ ion acts as a nucleophile.',
    '**4** Is the product of propanone + HCN chiral? Explain.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the **intermediate** in nucleophilic addition?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) CN⁻ (lone pair on C) → δ+ C; π electrons → O; O⁻ + H⁺ → OH (see slide 12). 2) 2-hydroxypropanenitrile. 3) It has a lone pair (and negative charge) to donate to the δ+ carbon. 4) No: the central carbon has two identical CH₃ groups.\nQUICK CHECK: an alkoxide ion (negatively charged O⁻).');
  reg(s, 'Practice: addition');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.1.2 (b), (c) • HCN and mechanisms', [
  { q: 'State the reagents used to add HCN to a carbonyl compound and explain why HCN itself is not used.', marks: 2, ms: 'NaCN(aq) and H₂SO₄(aq) / H⁺ (1); HCN is very toxic (1).' },
  { q: 'Name the product of propanone with HCN.', marks: 1, ms: '2-hydroxy-2-methylpropanenitrile (1).' },
  { q: 'Outline the mechanism for the reaction of ethanal with CN⁻ and H⁺.', marks: 3, ms: 'Arrow from lone pair on C of CN⁻ to δ+ C (1); arrow from C=O π bond to O, giving O⁻ intermediate (1); O⁻ takes H⁺ (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 2,4-DNP =======================
reg(D.contentSlide({
  title: 'Testing for C=O: 2,4-DNP',
  subtitle: 'Specification 6.1.2 (d)',
  tag: '6.1.2 (d)', caption: 'approximate melting points / °C of 2,4-DNP derivatives (data-book values vary slightly)',
  draw: (s, p) => {
    box(s, 0.95, 1.65, 0.4, 1.1, C.white, C.ink, { lw: 1 }); box(s, 0.97, 2.15, 0.36, 0.58, 'F28C28', null);
    label(s, 1.45, 1.75, 4.6, '**2,4-dinitrophenylhydrazine (Brady’s reagent)**', { size: 10.5, h: 0.28, align: 'left' });
    label(s, 1.45, 2.1, 4.6, 'aldehyde or ketone → **orange precipitate**', { size: 10.5, h: 0.28, align: 'left', color: 'D9730D' });
    table(s, 0.85, 3.0, 5.3, [2.0, 1.5, 1.8], ['Compound', 'type', '2,4-DNP m.p. / °C'], Object.entries(MP).map(([n, [m, t]]) => [n, t === 'ald' ? 'aldehyde' : 'ketone', String(m)]), { size: 10, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**2,4-DNP** gives an **orange (or yellow) precipitate** with any **aldehyde or ketone**.',
    'No precipitate with **carboxylic acids** or **esters** (C=O, but not a carbonyl compound).',
    'Filter, **recrystallise**, dry and measure the **melting point** of the derivative.',
    'Compare with data: identifies the **specific** aldehyde or ketone.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the derivative recrystallised before its melting point is measured?',
    steps: [['Impurities', 'lower and widen the melting range'], ['Purify', 'recrystallise from hot solvent'], ['Answer', 'sharp, accurate m.p. to compare with data']], size: 11 },
  workedH: 1.75,
  qc: 'Why does ethanoic acid not give a precipitate with 2,4-DNP?',
  notes: 'QUICK CHECK ANSWER: in a carboxylic acid the C=O is part of the –COOH group and does not behave as a carbonyl (aldehyde/ketone) group.\nSpec 6.1.2 (d). Melting points are approximate data-book values.',
}), '6.1.2 (d) 2,4-DNP');

// ======================= 16 TOLLENS =======================
reg(D.contentSlide({
  title: 'Distinguishing Aldehydes and Ketones: Tollens’',
  subtitle: 'Specification 6.1.2 (e)',
  tag: '6.1.2 (e)', caption: 'warm with Tollens’ reagent in a water bath: aldehydes give a silver mirror',
  draw: (s, p) => {
    [['aldehyde', 'C0C0C0', 'silver mirror'], ['ketone', 'DCEFF8', 'no change']].forEach(([t, col, res], i) => {
      const x = 1.4 + i * 2.6;
      box(s, x, 1.7, 0.55, 1.5, C.white, C.ink, { lw: 1.25 }); box(s, x + 0.03, 2.2, 0.49, 0.97, col, null);
      label(s, x - 0.5, 3.3, 1.6, `**${t}**`, { size: 11, h: 0.26 }); label(s, x - 0.5, 3.58, 1.6, res, { size: 10, h: 0.26, color: C.grey });
    });
    cream(s, 0.85, 4.05, 5.3, 1.6, [`Ag⁺ reduced: ${EQ['Ag half']}`, `Aldehyde oxidised: ${EQ['ox ethanal']}`, '(in the alkaline reagent the acid forms its carboxylate ion)'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Tollens’ reagent:** ammoniacal silver nitrate, [Ag(NH₃)₂]⁺.',
    '**Aldehydes** are **oxidised** to carboxylic acids (carboxylates).',
    'Ag⁺ is **reduced** to silver: a **silver mirror** forms on the tube.',
    '**Ketones** are not oxidised: **no change**.',
  ],
  worked: { head: 'Exam technique', q: 'How would you distinguish propanal from propanone?',
    steps: [['Reagent', 'Tollens’ reagent, warm'], ['Propanal', 'silver mirror'], ['Propanone', 'no change']], size: 11 },
  workedH: 1.75,
  qc: 'Name another reagent that distinguishes aldehydes from ketones.',
  notes: 'QUICK CHECK ANSWER: acidified potassium dichromate(VI): orange → green with aldehydes (no change with ketones).\nSpec 6.1.2 (e). Equations balanced by eq().',
}), '6.1.2 (e) Tollens');

// ======================= 17 IDENTIFICATION SCHEME =======================
reg(D.contentSlide({
  title: 'Identifying an Unknown Carbonyl Compound',
  subtitle: 'Specification 6.1.2 (d) and (e)',
  tag: '6.1.2 (d)', caption: 'checked in the build script: Tollens’ + melting point identifies every compound in the table',
  draw: (s, p) => {
    const nb = (x, y, w, t, f) => { box(s, x, y, w, 0.5, f || C.white, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, x, y, w, t, { size: 9.5, h: 0.5 }); };
    const ar = (x1, y1, x2, y2, t) => { line(s, x1, y1, x2, y2, C.ink, 1.25, { head: true }); if (t) label(s, Math.min(x1, x2) + 0.05, (y1 + y2) / 2 - 0.12, 1.2, t, { size: 8.5, h: 0.22, align: 'left', color: C.grey }); };
    nb(2.35, 1.6, 2.3, '**add 2,4-DNP**', 'EDE6F7');
    ar(3.0, 2.1, 1.7, 2.6, 'no ppt'); nb(0.85, 2.6, 1.8, 'not an aldehyde or ketone');
    ar(4.0, 2.1, 4.0, 2.6, 'orange ppt'); nb(2.95, 2.6, 2.1, '**Tollens’, warm**', 'EDE6F7');
    ar(3.4, 3.1, 2.4, 3.6, 'silver mirror'); nb(1.4, 3.6, 1.8, '**aldehyde**', 'E8F5E9');
    ar(4.6, 3.1, 5.0, 3.6, 'no change'); nb(4.2, 3.6, 1.8, '**ketone**', 'E8F5E9');
    ar(2.3, 4.1, 3.0, 4.65); ar(5.1, 4.1, 4.3, 4.65);
    nb(1.85, 4.65, 3.3, 'recrystallise 2,4-DNP derivative; **m.p.** → compare with data', 'FFF3E0');
  },
  head: 'Key ideas',
  lines: [
    '**2,4-DNP:** is a carbonyl group present?',
    '**Tollens’:** aldehyde or ketone?',
    '**Melting point** of the purified derivative: which compound?',
    'Combining tests resolves close m.p. values (e.g. butanal 123 °C vs propanone 126 °C).',
  ],
  worked: { head: 'Worked example', q: 'Orange ppt with 2,4-DNP; no silver mirror; derivative m.p. 116 °C. Identify it.',
    steps: [['2,4-DNP', 'carbonyl present'], ['Tollens’', 'no mirror: ketone'], ['Answer', `m.p. 116 °C: ${identify(true, false, 116)}`]], size: 11 },
  workedH: 1.75,
  qc: 'A derivative melts at 124 °C. Why is the Tollens’ result essential here?',
  notes: `QUICK CHECK ANSWER: butanal (123 °C) and propanone (126 °C) have similar values; Tollens’ separates the aldehyde from the ketone (identified as ${identify(true, true, 124)} or ${identify(true, false, 124)}).\nSpec 6.1.2 (d)(e). The identification function in the build script is asserted for every compound in the table.`,
}), '6.1.2 Identification');

// ======================= 18 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Tests for Carbonyl Compounds', 'Specification 6.1.2 (d), (e) • 2,4-DNP → Tollens’ → m.p.', { tag: '6.1.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe tests to distinguish propanal, propanone and propan-2-ol.',
    [['2,4-DNP', 'orange ppt: propanal and propanone; none: propan-2-ol'], ['Tollens’', 'silver mirror: propanal only'], ['Answer', 'propanone: orange ppt but no mirror']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** State the observation when 2,4-DNP is added to butanone.',
    '**2** Write the half-equation for the change to silver ions in Tollens’ test.',
    '**3** A compound gives an orange ppt with m.p. 155 °C and a silver mirror. Identify it.',
    '**4** Explain how the m.p. of the derivative is used to identify a carbonyl compound.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which test shows that a carbonyl group is **present**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Orange precipitate. 2) ${EQ['Ag half']}. 3) ${identify(true, true, 155)}. 4) Recrystallise the 2,4-DNP derivative, measure its m.p., compare with data-book values.\nQUICK CHECK: 2,4-DNP (orange precipitate).`);
  reg(s, 'Practice: tests');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.1.2 (d), (e) • tests', [
  { q: 'State the observation when 2,4-DNP is added to an aldehyde, and what it shows.', marks: 2, ms: 'Orange precipitate (1); carbonyl group (aldehyde or ketone) present (1).' },
  { q: 'Give the reagent used to distinguish an aldehyde from a ketone and the result with an aldehyde.', marks: 2, ms: 'Tollens’ reagent, warm (1); silver mirror (1).' },
  { q: 'Explain how the 2,4-DNP derivative is used to identify a particular carbonyl compound.', marks: 2, ms: 'Recrystallise and measure melting point (1); compare with data-book values (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Carbonyl group', 'C=O.'],
  ['Aldehyde', 'C=O at chain end; –al.'],
  ['Ketone', 'C=O in the chain; –one.'],
  ['[O]', 'Oxidising agent in equations.'],
  ['[H]', 'Reducing agent in equations.'],
  ['K₂Cr₂O₇ / H⁺', 'Oxidises; orange → green.'],
  ['NaBH₄', 'Reduces C=O to an alcohol.'],
  ['Hydride ion', 'H⁻: the nucleophile from NaBH₄.'],
  ['Nucleophilic addition', 'Nucleophile adds to δ+ C of C=O.'],
  ['NaCN / H⁺', 'Source of CN⁻ and HCN.'],
  ['Hydroxynitrile', '–OH and –CN on one carbon.'],
  ['Alkoxide', 'O⁻ intermediate.'],
  ['2,4-DNP', 'Orange ppt with carbonyls.'],
  ['Derivative m.p.', 'Identifies the compound.'],
  ['Tollens’ reagent', '[Ag(NH₃)₂]⁺: silver mirror with aldehydes.'],
  ['Racemic mixture', '50 : 50 optical isomers from planar C=O.'],
], { notes: 'Cover-and-recall. Mechanism arrows from lone pairs; show δ+ and δ−.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('Compound A, C₄H₈O, gives an orange precipitate with 2,4-DNP but no silver mirror with Tollens’ reagent. A is reduced by NaBH₄ to compound B.', [
  { l: 'a', q: 'State what the 2,4-DNP result shows.', marks: 1, ms: 'A contains a carbonyl group (aldehyde or ketone) (1).' },
  { l: 'b', q: 'State what the Tollens’ result shows.', marks: 1, ms: 'A is not an aldehyde: it is a ketone (1).' },
  { l: 'c', q: 'Identify A.', marks: 1, ms: 'Butanone, CH₃COCH₂CH₃ (1).' },
  { l: 'd', q: 'Outline the mechanism for the reduction of A by NaBH₄.', marks: 3, ms: 'H⁻ lone pair → δ+ C (1); π bond → O, O⁻ intermediate (1); O⁻ takes H⁺ from H₂O (1).' },
  { l: 'e', q: 'Name B and classify it.', marks: 2, ms: 'Butan-2-ol (1); secondary alcohol (1).' },
  { l: 'f', q: 'A reacts with NaCN/H₂SO₄. Write the equation and name the product.', marks: 2, ms: `${EQ['HCN butanone']} (1); 2-hydroxy-2-methylbutanenitrile (1).` },
  { l: 'g', q: 'The product in (f) is optically inactive. Explain why.', marks: 2, ms: 'C=O is planar: CN⁻ attacks from either side equally (1); racemic (50 : 50) mixture of enantiomers (1).' },
  { l: 'h', q: 'How could the identity of A be confirmed using its 2,4-DNP derivative?', marks: 1, ms: 'Recrystallise and measure the m.p.; compare with data (1).' },
], 13, { subtitle: 'Specification 6.1.2 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write equations, using [O], for the oxidation of propan-1-ol to propanal and of propanal to propanoic acid.', marks: 2, ms: `${EQ['ox prim ald']} (1); ${EQ['ox ald acid']} (1).` },
  { n: '2', q: 'Write the equation for the reduction of propanone by NaBH₄, using [H], and name the product.', marks: 2, ms: `${EQ['red propanone']} (1); propan-2-ol (1).` },
  { n: '3', q: 'Propanal reacts with NaCN/H₂SO₄. Give the equation, name the product and outline the mechanism.', marks: 4, ms: `${EQ['HCN propanal']} (1); 2-hydroxybutanenitrile (1); CN⁻ → δ+ C, π → O (1); O⁻ + H⁺ (1).` },
  { n: '4', q: 'Describe tests that distinguish propanal, propanone and propan-1-ol.', marks: 3, ms: '2,4-DNP: orange ppt with propanal and propanone only (1); Tollens’: silver mirror with propanal only (1); propan-1-ol: no ppt with 2,4-DNP (1).' },
  { n: '5', q: '**Extended response.** Describe how you would identify an unknown liquid that is either an aldehyde or a ketone, using chemical tests and a physical measurement. Include observations and the reasons for each step.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Add 2,4-DNP: orange precipitate confirms a carbonyl group.',
    'Filter and recrystallise the precipitate from a hot solvent; dry it.',
    'Measure the melting point: a sharp value shows it is pure.',
    'Compare with data-book values of 2,4-DNP derivatives.',
    'Tollens’ reagent, warm: silver mirror = aldehyde; no change = ketone.',
    'Tollens’ resolves cases where melting points are close (e.g. butanal 123 °C vs propanone 126 °C).',
  ], 'Level 3 answers give a logical sequence with observations, purification and the use of data.');
}
D.homework('Answer every question. Use [O] and [H] in redox equations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.1.2_CarbonylCompounds.pptx')).then(() => { console.log(SLIDES.join('\n')); });
