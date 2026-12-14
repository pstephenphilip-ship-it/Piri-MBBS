// build_6_3_2_A.js — OCR A Level Chemistry A (H432) 6.3.2 Spectroscopy, part A: NMR principles and carbon-13 NMR.
// TMS standard, deuterated solvents, chemical shift; 13C NMR: number and types of carbon environments, predicting spectra,
// deducing structures (with elemental analysis and M+). Environments and shifts come from nmr_common.js (checked).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_3_2_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, draw } = require('./alevel_common');
const N = require('./nmr_common');

const DECK = {
  code: '6.3.2',
  title: 'Spectroscopy A: NMR and carbon-13 NMR',
  subtitle: 'Chemical shift, TMS, deuterated solvents and carbon environments',
  specRange: '6.3.2 (a), (c), (d), (e)',
  paper: 'Papers 2 and 3',
  keywords: ['Chemical shift', 'TMS', 'Deuterated solvent', 'Carbon environment', '13C NMR', 'Structure'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sub = t => t.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const n13 = k => N.c13(N.M[k]).length;

// ======================= CHECKS =======================
// elemental analysis → empirical formula
const AR = { C: 12.0, H: 1.0, O: 16.0 };
function empirical(pc) {
  const mol = Object.fromEntries(Object.entries(pc).map(([k, v]) => [k, v / AR[k]])), mn = Math.min(...Object.values(mol));
  return Object.fromEntries(Object.entries(mol).map(([k, v]) => [k, Math.round(v / mn)]));
}
const EA1 = { C: 62.1, H: 10.3, O: 27.6 }, E1 = empirical(EA1);
assert.deepStrictEqual(E1, { C: 3, H: 6, O: 1 }); calc('Mr C3H6O', 3 * 12 + 6 + 16, 58);
const EA2 = { C: 54.5, H: 9.1, O: 36.4 }, E2 = empirical(EA2);
assert.deepStrictEqual(E2, { C: 2, H: 4, O: 1 }); calc('n from M+ 88', 88 / 44, 2);
const EA3 = { C: 64.8, H: 13.5, O: 21.6 }, E3 = empirical(EA3);
assert.deepStrictEqual(E3, { C: 4, H: 10, O: 1 }); calc('Mr C4H10O', 4 * 12 + 10 + 16, 74);
// isomer sets distinguished by 13C peak counts
const C3H6O = ['propanone', 'propanal'];
const C4H10O = ['butan-1-ol', 'butan-2-ol', '2-methylpropan-1-ol', '2-methylpropan-2-ol'];
const XYL = ['1,2-dimethylbenzene', '1,3-dimethylbenzene', '1,4-dimethylbenzene'];
C3H6O.forEach(k => assert.strictEqual(N.formula(N.M[k]), 'C3H6O'));
C4H10O.forEach(k => assert.strictEqual(N.formula(N.M[k]), 'C4H10O'));
XYL.forEach(k => assert.strictEqual(N.formula(N.M[k]), 'C8H10'));
assert.strictEqual(new Set(XYL.map(n13)).size, 3); // the three xylenes all differ
assert.strictEqual(new Set(C4H10O.map(n13)).size, 3); // butan-1-ol and butan-2-ol both give 4
calc('13C propanone', n13('propanone'), 2); calc('13C propanal', n13('propanal'), 3);
calc('13C 2-methylpropan-2-ol', n13('2-methylpropan-2-ol'), 2);
// TMS: (CH3)4Si has one environment of each kind
const TMS = { C: 1, H: 1, nH: 12 };

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
const COLS = ['1565C0', 'C62828', '2E7D32', '6A1B9A', 'EF6C00'];
function c13plot(s, x, y, w, h, name, o = {}) {
  const g = N.spectrumAxes(D, s, x, y, w, h, 'C');
  const ps = N.c13(N.M[name]);
  N.spectrum(D, s, g, ps, 'C', { colors: COLS, labels: o.labels || (p => `**${Math.round(p.d)}**`), size: o.size || 8.5 });
  if (o.title !== false) label(s, x, y - 0.3, w, `**${name}** (${sub(N.formula(N.M[name]))}): ${ps.length} peaks`, { size: 10, h: 0.26, color: C.ink });
  return ps;
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Spectroscopy A: NMR and carbon-13 NMR',
  titleSize: 26,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'δ', text: 'Chemical shift, TMS and deuterated solvents; carbon environments; predicting and interpreting ¹³C spectra' },
    { icon: '✓', text: 'Environments found by a symmetry routine and checked against known answers; spectra are simulated from data-sheet ranges' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.3.2 Spectroscopy: (a) carbon-13 NMR: (i) number of carbon environments, (ii) types of environment from chemical shift, (iii) possible structures; (c) predicting a ¹³C NMR spectrum for a given molecule; (d) (i) TMS as the standard for chemical shift, (ii) deuterated solvents such as CDCl₃; (e) deducing structures from elemental analysis, mass spectra, IR and NMR. Part B covers ¹H NMR (b), D₂O exchange (d)(iii) and combined techniques. Letters from memory: see SPEC_6_3_2.md. Shift values are approximate; students use the data sheet.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.3.2 (d)', text: 'Explain why **TMS** is the standard for **δ**.' },
  { code: '6.3.2 (d)', text: 'Explain the use of **deuterated solvents** (CDCl₃).' },
  { code: '6.3.2 (a)', text: 'Count **carbon environments** using symmetry.' },
  { code: '6.3.2 (a)', text: 'Assign **types** of carbon from chemical shift.' },
  { code: '6.3.2 (c)', text: '**Predict** the ¹³C spectrum of a molecule.' },
  { code: '6.3.2 (a)', text: 'Use ¹³C NMR to **distinguish isomers**.' },
  { code: '6.3.2 (e)', text: 'Combine **elemental analysis** and **M⁺** with ¹³C NMR.' },
  { code: '6.3.2 (a)', text: '**Deduce structures** from ¹³C data.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.3.2 (a), (c), (d)(i)–(ii), (e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.3', [
  'Builds on **IR** and **mass spectrometry** (4.2.4) and **empirical formulae** (2.1.3).',
  'Part B: **¹H NMR**, splitting, **D₂O** exchange and **combined** techniques.',
  'NMR gives the **carbon skeleton**: the final step in identifying a product.',
  'Exam errors: counting **carbons** instead of **environments**; missing **symmetry**; quoting δ without units (ppm).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.4 • IR', q: 'Give the IR absorption range for C=O.' },
  { from: '4.2.4 • mass spec', q: 'What does the M⁺ peak tell you?' },
  { from: '2.1.3 • formulae', q: 'Define **empirical formula**.' },
  { from: '6.1.2 • carbonyls', q: 'Name the two isomers with formula C₃H₆O that contain C=O.' },
  { from: '4.1.1 • isomers', q: 'Draw the four alcohols with formula C₄H₁₀O.' },
  { from: '2.1.1 • atoms', q: 'How many neutrons are in ¹³C?' },
], { subtitle: 'Recall from 2.1.1, 2.1.3, 4.1.1, 4.2.4 and 6.1.2 • 6 minutes • no notes', notes: 'ANSWERS\n1. 1630–1820 cm⁻¹.\n2. The relative molecular mass (molecular ion).\n3. Simplest whole-number ratio of atoms of each element.\n4. Propanal and propanone.\n5. Butan-1-ol, butan-2-ol, 2-methylpropan-1-ol, 2-methylpropan-2-ol.\n6. 7.' }), 'Retrieval starter');

// ======================= 5 NMR BASICS =======================
reg(D.contentSlide({
  title: 'NMR Spectroscopy: The Basics',
  subtitle: 'Specification 6.3.2 (d)',
  tag: '6.3.2 (d)', caption: 'TMS, Si(CH₃)₄: one carbon and one hydrogen environment, set at δ = 0',
  draw: (s, p) => {
    label(s, 1.6, 1.7, 3.8, '**Si(CH₃)₄**', { size: 18, h: 0.45, color: C.ink });
    table(s, 0.85, 2.35, 5.3, [2.3, 3.0], ['', 'reason'], [
      ['TMS standard', `${TMS.nH} equivalent H: one strong, sharp peak`],
      ['δ = 0 ppm', 'peak away from almost all others'],
      ['inert, volatile', 'does not react; easily removed'],
      ['CDCl₃ solvent', 'no ¹H to give a solvent peak'],
    ], { size: 10, rowH: 0.52 });
    cream(s, 0.85, 4.95, 5.3, 0.7, ['δ = shift relative to TMS, in **ppm**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Nuclei with spin (¹H, ¹³C) absorb **radio waves** in a strong magnetic field.',
    '**Chemical shift δ** depends on the **environment**: nearby electronegative atoms **deshield** the nucleus, raising δ.',
    '**TMS** is added as the **reference** (δ = 0).',
    'Samples are dissolved in a **deuterated solvent** such as **CDCl₃**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is CDCl₃ used rather than CHCl₃?',
    steps: [['CHCl₃', 'its H would give a large peak'], ['CDCl₃', 'D does not absorb in the ¹H range'], ['Answer', 'no solvent peak in the spectrum']], size: 11 },
  workedH: 1.75,
  qc: 'Give two reasons why TMS is used as the standard.',
  notes: 'QUICK CHECK ANSWER: any two: single sharp peak (12 equivalent H / 4 equivalent C); peak at lower δ than almost all organic compounds; inert; volatile (easily removed); non-toxic.\nSpec 6.3.2 (d)(i)–(ii).',
}), '6.3.2 (d) Basics');

// ======================= 6 13C SHIFT TABLE =======================
reg(D.contentSlide({
  title: 'Carbon-13 Chemical Shifts',
  subtitle: 'Specification 6.3.2 (a)',
  tag: '6.3.2 (a)', caption: 'approximate ¹³C chemical shift ranges: always use the data sheet in the exam',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [3.2, 2.1], ['type of carbon', 'δ / ppm'], [
      ['C–C (alkyl)', '5–50'], ['C–N', '30–65'], ['C–Cl, C–Br', '30–70'], ['C–O (alcohol, ether, ester)', '50–90'],
      ['C≡N', '110–125'], ['C=C and aromatic C', '110–160'], ['C=O (acid, ester, amide)', '160–185'], ['C=O (aldehyde, ketone)', '190–220'],
    ], { size: 10, rowH: 0.44 });
  },
  head: 'Key ideas',
  lines: [
    'Each **carbon environment** gives **one peak** (proton-decoupled spectrum).',
    'Peak **heights** in ¹³C NMR are **not** proportional to the number of carbons.',
    'Electronegative O, N, Cl **deshield** carbon: **higher** δ.',
    'C=O carbons appear furthest from TMS (160–220).',
  ],
  worked: { head: 'Exam technique', q: 'A peak at δ 205. What type of carbon?',
    steps: [['Range', '190–220'], ['Type', 'C=O in aldehyde or ketone'], ['Not', 'an acid or ester (160–185)']], size: 11 },
  workedH: 1.75,
  qc: 'Which carbon in ethyl ethanoate has the largest δ?',
  notes: 'QUICK CHECK ANSWER: the C=O carbon (about 170 ppm).\nSpec 6.3.2 (a)(ii). Ranges are approximate and match the style of the OCR data sheet; students should use the sheet provided.',
}), '6.3.2 (a) 13C shifts');

// ======================= 7 COUNTING ENVIRONMENTS =======================
const COUNT = ['propan-1-ol', 'propan-2-ol', 'pentan-3-one', '2,2-dimethylpropane', 'methylbenzene', 'phenol'];
reg(D.contentSlide({
  title: 'Counting Carbon Environments',
  subtitle: 'Specification 6.3.2 (a), (c)',
  tag: '6.3.2 (a)', caption: 'number of ¹³C peaks from the symmetry routine (checked)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.2, 1.3, 1.0, 0.8], ['compound', 'formula', 'carbons', 'peaks'], COUNT.map(k => [k, sub(N.formula(N.M[k])), String(N.M[k].at.filter(a => a.sym === 'C').length), String(n13(k))]), { size: 10, rowH: 0.48 });
    label(s, 0.85, 5.1, 5.3, 'Carbons related by **symmetry** are equivalent: they give **one** peak.', { size: 10, h: 0.5, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Look for **symmetry**: a mirror plane or identical groups.',
    'Propan-2-ol: the two CH₃ groups are equivalent: **2** peaks.',
    'Monosubstituted benzene ring: ipso, ortho, meta, para: **4** ring peaks.',
    '2,2-dimethylpropane: four equivalent CH₃: **2** peaks.',
  ],
  worked: { head: 'Worked example', q: 'How many ¹³C peaks for pentan-3-one, CH₃CH₂COCH₂CH₃?',
    steps: [['Symmetry', 'mirror through C=O'], ['Environments', 'CH₃, CH₂, C=O'], ['Answer', `${n13('pentan-3-one')} peaks`]], size: 11 },
  workedH: 1.75,
  qc: 'How many peaks in the ¹³C spectrum of 1,4-dimethylbenzene?',
  notes: `QUICK CHECK ANSWER: ${n13('1,4-dimethylbenzene')} (CH₃, ring C–CH₃, ring C–H).\nSpec 6.3.2 (a)(i), (c). Counts from a symmetry routine that compares the full branch structure around each atom.`,
}), '6.3.2 (a) Counting');

// ======================= 8 TWO SPECTRA =======================
reg(D.contentSlide({
  title: 'Predicting ¹³C Spectra',
  subtitle: 'Specification 6.3.2 (c)',
  tag: '6.3.2 (c)', caption: 'simulated ¹³C spectra: propan-1-ol (top), propan-2-ol (bottom)',
  draw: (s, p) => {
    c13plot(s, 1.05, 1.95, 4.95, 1.2, 'propan-1-ol');
    c13plot(s, 1.05, 3.95, 4.95, 1.2, 'propan-2-ol');
  },
  head: 'Key ideas',
  lines: [
    'Predict: **number** of peaks (environments) and **δ** of each (data sheet).',
    'Propan-1-ol: C–O ~60; two different C–C (**3** peaks).',
    'Propan-2-ol: C–O ~65; two equivalent CH₃ (**2** peaks).',
    'So ¹³C NMR distinguishes these **isomers**.',
  ],
  worked: { head: 'Exam technique', q: 'Predict the ¹³C spectrum of propanal.',
    steps: [['Peaks', `${n13('propanal')}`], ['δ', N.c13(N.M.propanal).map(p => `${Math.round(p.d)}`).join(', ')], ['Types', 'C=O (aldehyde), C next to C=O, CH₃']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the C–O carbon at higher δ than the other carbons?',
  notes: 'QUICK CHECK ANSWER: oxygen is electronegative and withdraws electron density, deshielding that carbon.\nSpec 6.3.2 (c). Spectra simulated: number of peaks exact; δ values are typical values inside the data-sheet ranges (asserted).',
}), '6.3.2 (c) Predicting');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Carbon Environments', 'Specification 6.3.2 (a), (c) • symmetry first, then data sheet', { tag: '6.3.2 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Predict the number of peaks and their approximate δ in the ¹³C spectrum of butanone, CH₃COCH₂CH₃.',
    [['Symmetry', 'none: all 4 carbons differ'], ['Peaks', `${n13('butanone')}`], ['δ', N.c13(N.M.butanone).map(p => Math.round(p.d)).join(', ') + ' ppm'], ['Types', 'C=O (ketone); two C next to C=O; CH₃']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** How many ¹³C peaks for butan-2-ol and for 2-methylpropan-2-ol?',
    '**2** Predict the ¹³C spectrum of ethyl ethanoate.',
    '**3** How many peaks for methylbenzene? Explain.',
    '**4** Which compound C₃H₆O gives two ¹³C peaks?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In which unit is chemical shift measured?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${n13('butan-2-ol')}; ${n13('2-methylpropan-2-ol')}. 2) ${n13('ethyl ethanoate')} peaks: ${N.c13(N.M['ethyl ethanoate']).map(p => Math.round(p.d) + ' (' + p.type + ')').join(', ')}. 3) ${n13('methylbenzene')}: CH₃ + ipso, ortho, meta, para ring carbons. 4) Propanone.\nQUICK CHECK: ppm (parts per million).`);
  reg(s, 'Practice: environments');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.3.2 (a), (d) • NMR basics and ¹³C', [
  { q: 'Give the full name or formula of TMS and state its chemical shift.', marks: 1, ms: 'Tetramethylsilane / Si(CH₃)₄, δ = 0 (1).' },
  { q: 'Why is a deuterated solvent used?', marks: 1, ms: 'No ¹H, so no solvent peak (1).' },
  { q: 'How many peaks in the ¹³C spectrum of propan-2-ol? Explain.', marks: 2, ms: `${n13('propan-2-ol')} (1); the two CH₃ groups are equivalent (1).` },
  { q: 'Give the δ range for a ketone C=O carbon.', marks: 1, ms: '190–220 ppm (1).' },
  { q: 'Explain why carbon bonded to oxygen has a higher δ than alkyl carbon.', marks: 1, ms: 'O is electronegative: deshields the carbon (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 ASSIGNING PEAKS =======================
reg(D.contentSlide({
  title: 'Assigning a ¹³C Spectrum',
  subtitle: 'Specification 6.3.2 (a)',
  tag: '6.3.2 (a)', caption: 'simulated ¹³C spectrum of ethyl ethanoate with each peak assigned',
  draw: (s, p) => {
    const ps = c13plot(s, 1.05, 1.95, 4.95, 1.6, 'ethyl ethanoate');
    table(s, 0.85, 4.15, 5.3, [0.9, 2.6, 1.8], ['δ', 'type (data sheet)', 'carbon'], ps.map((q, i) => [String(Math.round(q.d)), q.type, ['C=O', 'O–CH₂', 'CH₃–C=O', 'CH₂–CH₃'][i]]), { size: 9.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    'Match each peak to a **range** on the data sheet.',
    'The ester **C=O** is at 160–185 (not 190–220).',
    'The carbon bonded to **O** of the ester is at 50–90.',
    'Two alkyl carbons: the one **next to C=O** is slightly higher.',
  ],
  worked: { head: 'Exam technique', q: 'Two peaks are in the 5–50 range. How do you decide which is which?',
    steps: [['Neighbours', 'C next to C=O vs end CH₃'], ['Closer to C=O', 'more deshielded'], ['So', 'CH₃–C=O at higher δ']], size: 11 },
  workedH: 1.75,
  qc: 'Which peak would move if this ester were methyl propanoate instead?',
  notes: `QUICK CHECK ANSWER: the O–C carbon is then CH₃ (~51) and the CH₂ is next to C=O (~27–36); the pattern of four peaks remains (both have ${n13('methyl propanoate')} environments), so ¹H NMR is better for telling them apart (part B).\nSpec 6.3.2 (a)(ii).`,
}), '6.3.2 (a) Assigning');

// ======================= 12 DISTINGUISHING ISOMERS =======================
reg(D.contentSlide({
  title: 'Distinguishing Isomers by ¹³C NMR',
  subtitle: 'Specification 6.3.2 (a)',
  tag: '6.3.2 (a)', caption: 'number of ¹³C peaks for structural isomers (from the symmetry routine)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [3.0, 1.2, 1.1], ['isomer', 'formula', 'peaks'], [...C3H6O, ...C4H10O, ...XYL].map(k => [k, sub(N.formula(N.M[k])), String(n13(k))]), { size: 9.5, rowH: 0.4 });
  },
  head: 'Key ideas',
  lines: [
    'Different **symmetry** → different **number** of peaks.',
    'The three **dimethylbenzenes** give 4, 5 and 3 peaks: all distinguished.',
    'Butan-1-ol and butan-2-ol both give **4**: use **δ** values (or ¹H NMR).',
    'Propanal vs propanone: **3** vs **2** peaks, and C=O δ differs slightly.',
  ],
  worked: { head: 'Worked example', q: 'A C₄H₁₀O alcohol gives 2 ¹³C peaks. Identify it.',
    steps: [['Two environments', 'high symmetry'], ['Candidates', C4H10O.filter(k => n13(k) === 2).join(', ')], ['Answer', '(CH₃)₃COH']], size: 11 },
  workedH: 1.75,
  qc: 'Which dimethylbenzene gives three peaks?',
  notes: `QUICK CHECK ANSWER: 1,4-dimethylbenzene.\nSpec 6.3.2 (a)(iii). Counts asserted: dimethylbenzenes all differ; C₄H₁₀O alcohols give ${C4H10O.map(n13).join(', ')}.`,
}), '6.3.2 (a) Isomers');

// ======================= 13 AROMATIC =======================
reg(D.contentSlide({
  title: 'Aromatic Compounds in ¹³C NMR',
  subtitle: 'Specification 6.3.2 (a), (c)',
  tag: '6.3.2 (c)', caption: 'methylbenzene: four ring peaks (110–160) and one alkyl peak',
  draw: (s, p) => {
    const ps = c13plot(s, 1.05, 1.95, 4.95, 1.6, 'methylbenzene', { labels: p => (p.d > 100 ? '' : `**${Math.round(p.d)}**`) });
    const ring = ps.filter(p => p.d > 100), g0 = { x: 1.05, w: 4.95 }, X = d => 1.05 + (220 - d) / 220 * 4.95;
    label(s, X(131) - 0.9, 1.95 + 0.02, 1.8, `**${ring.length} ring peaks, ${Math.round(Math.min(...ring.map(p => p.d)))}–${Math.round(Math.max(...ring.map(p => p.d)))}**`, { size: 8.5, h: 0.24, color: C.ink });
    cream(s, 0.85, 4.15, 5.3, 1.5, ['Ring carbons: **ipso** (bonded to CH₃), **ortho** (×2), **meta** (×2), **para**.', 'Equivalent pairs give one peak each: 4 ring peaks + CH₃.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Benzene: all six carbons equivalent: **one** peak (~128).',
    'One substituent: **4** ring environments.',
    'Two identical substituents: 1,2 → 3; 1,3 → 4; 1,4 → **2** ring environments.',
    'Ring carbons appear at **110–160** ppm (same range as C=C).',
  ],
  worked: { head: 'Worked example', q: 'How many ¹³C peaks for phenylethanone, C₆H₅COCH₃?',
    steps: [['Ring', '4 environments'], ['Side chain', 'C=O and CH₃'], ['Answer', `${n13('phenylethanone')} peaks`]], size: 11 },
  workedH: 1.75,
  qc: 'How many ¹³C peaks for phenol?',
  notes: `QUICK CHECK ANSWER: ${n13('phenol')} (all ring carbons; the C–O carbon is at about 155).\nSpec 6.3.2 (a), (c).`,
}), '6.3.2 Aromatic');
calc('13C phenylethanone', n13('phenylethanone'), 6);

// ======================= 14 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Using ¹³C Data', 'Specification 6.3.2 (a) • count, then match ranges', { tag: '6.3.2 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A compound C₃H₆O gives ¹³C peaks at δ 200, 37 and 6 ppm. Identify it.',
    [['Peaks', '3 environments'], ['δ 200', 'C=O (aldehyde or ketone)'], ['Isomers', `propanone gives ${n13('propanone')}; propanal gives ${n13('propanal')}`], ['Answer', 'propanal, CH₃CH₂CHO']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** C₈H₁₀ (a dimethylbenzene) gives 5 ¹³C peaks. Which isomer?',
    '**2** C₄H₁₀O gives 3 peaks. Identify it.',
    '**3** A compound gives a peak at δ 175. Which groups could it contain?',
    '**4** Explain why two compounds with 4 peaks each might still be told apart.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Are ¹³C peak heights proportional to the number of carbons?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 1,3-dimethylbenzene. 2) ${C4H10O.filter(k => n13(k) === 3).join(', ')}. 3) C=O of a carboxylic acid, ester or amide (160–185). 4) The δ values differ (different types of environment).\nQUICK CHECK: no.`);
  reg(s, 'Practice: using data');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.3.2 (a), (c) • interpreting ¹³C spectra', [
  { q: 'How many ¹³C peaks for 1,2-, 1,3- and 1,4-dimethylbenzene?', marks: 2, ms: `${XYL.map(n13).join(', ')} (2; 1 for two correct).` },
  { q: 'A C₃H₆O compound has two ¹³C peaks. Identify it.', marks: 1, ms: 'Propanone (1).' },
  { q: 'Give the δ range for an ester C=O.', marks: 1, ms: '160–185 ppm (1).' },
  { q: 'Predict the number of ¹³C peaks for 2-methylpropan-1-ol.', marks: 1, ms: `${n13('2-methylpropan-1-ol')} (1).` },
  { q: 'How many ¹³C peaks for benzene?', marks: 1, ms: 'One (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 COMBINED DEDUCTION =======================
reg(D.contentSlide({
  title: 'Elemental Analysis, M⁺ and ¹³C NMR',
  subtitle: 'Specification 6.3.2 (e)',
  tag: '6.3.2 (e)', caption: '% by mass → empirical; M⁺ → molecular formula; ¹³C → structure',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.9, 1.1, 1.6, 1.7], ['', '% mass', '÷ Ar', '÷ smallest'], Object.keys(EA1).map(k => [k, EA1[k].toFixed(1), (EA1[k] / AR[k]).toFixed(3), String(E1[k])]), { size: 10.5, rowH: 0.42 });
    cream(s, 0.85, 3.45, 5.3, 2.2, ['Empirical formula **C₃H₆O** (Mr 58).', 'Mass spectrum: M⁺ at **58** → molecular formula C₃H₆O.', 'IR: strong absorption at ~1715 cm⁻¹ (C=O).', `¹³C: **2** peaks, one at ~205 → **propanone**.`], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**1:** % by mass → **empirical formula**.',
    '**2:** M⁺ from mass spectrum → **molecular formula**.',
    '**3:** IR → **functional groups**.',
    '**4:** ¹³C NMR → **number and types** of carbon → structure.',
  ],
  worked: { head: 'Worked example', q: 'C 54.5%, H 9.1%, O 36.4%; M⁺ = 88. Molecular formula?',
    steps: [['Empirical', `${sub(`C${E2.C}H${E2.H}O`)} (Mr 44)`], ['88 ÷ 44', '2'], ['Answer', 'C₄H₈O₂']], size: 11 },
  workedH: 1.75,
  qc: 'Why is M⁺ needed as well as elemental analysis?',
  notes: 'QUICK CHECK ANSWER: elemental analysis gives only the simplest ratio (empirical formula); M⁺ gives the actual Mr, so the molecular formula.\nSpec 6.3.2 (e). Empirical formulae calculated in the build.',
}), '6.3.2 (e) Combined');

// ======================= 17 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Deducing Structures', 'Specification 6.3.2 (a), (e) • formula first, then spectra', { tag: '6.3.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `An alcohol has C ${EA3.C}%, H ${EA3.H}%, O ${EA3.O}%; M⁺ = 74. Its ¹³C spectrum has 2 peaks. Identify it.`,
    [['Empirical', `${sub(`C${E3.C}H${E3.H}O`)} (Mr 74)`], ['Molecular', 'C₄H₁₀O'], ['2 peaks', C4H10O.filter(k => n13(k) === 2).join(', ')], ['Answer', '(CH₃)₃COH']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** C₄H₈O₂ (M⁺ 88) shows IR 1740 cm⁻¹ and no broad O–H. Suggest two possible esters.',
    '**2** How many ¹³C peaks does each give?',
    '**3** Why can ¹³C counting alone not decide between them?',
    '**4** C₃H₆O shows 3 ¹³C peaks and a silver mirror with Tollens’. Identify it.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What does an IR absorption at 1740 cm⁻¹ with no broad O–H suggest?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Ethyl ethanoate and methyl propanoate (also propyl methanoate). 2) Both ${n13('ethyl ethanoate')}. 3) Same number of environments; need δ values or ¹H NMR (part B). 4) Propanal.\nQUICK CHECK: an ester (C=O, no O–H).`);
  reg(s, 'Practice: deducing');
}
calc('13C propyl methanoate', n13('propyl methanoate'), 4);

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.3.2 (e) • combining data', [
  { q: `Calculate the empirical formula: C ${EA1.C}%, H ${EA1.H}%, O ${EA1.O}%.`, marks: 2, ms: 'Divide by Ar (1); C₃H₆O (1).' },
  { q: 'The M⁺ peak is at 58. Give the molecular formula.', marks: 1, ms: 'C₃H₆O (1).' },
  { q: 'The ¹³C spectrum has two peaks, one at δ 206. Identify the compound.', marks: 2, ms: 'Ketone C=O (1); propanone (1).' },
  { q: 'Which technique shows the functional groups present?', marks: 1, ms: 'Infrared spectroscopy (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['NMR', 'Nuclei absorb radio waves in a magnetic field.'],
  ['Chemical shift δ', 'Position relative to TMS, in ppm.'],
  ['TMS', 'Si(CH₃)₄: reference at δ = 0.'],
  ['Deuterated solvent', 'CDCl₃: no ¹H peak.'],
  ['Shielding', 'Electron density lowers δ.'],
  ['Deshielding', 'Electronegative atoms raise δ.'],
  ['Carbon environment', 'Set of equivalent carbons.'],
  ['Equivalent carbons', 'Related by symmetry: one peak.'],
  ['¹³C peak count', '= number of environments.'],
  ['C=O (ketone)', '190–220 ppm.'],
  ['C=O (ester/acid)', '160–185 ppm.'],
  ['C–O', '50–90 ppm.'],
  ['Aromatic C', '110–160 ppm.'],
  ['Elemental analysis', '% by mass → empirical formula.'],
  ['Molecular ion M⁺', 'Gives Mr → molecular formula.'],
  ['Data sheet', 'Use it for δ ranges in exams.'],
], { notes: 'Cover-and-recall. Count environments, not carbons.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Compound X contains C, H and O only and has a C=O group.', [
  { l: 'a', q: `X contains C ${EA2.C}%, H ${EA2.H}%, O ${EA2.O}% by mass. Calculate its empirical formula.`, marks: 2, ms: 'Divide by Ar, ratio (1); C₂H₄O (1).' },
  { l: 'b', q: 'The mass spectrum shows M⁺ at m/z 88. Give the molecular formula.', marks: 1, ms: 'C₄H₈O₂ (1).' },
  { l: 'c', q: 'The IR spectrum shows a strong peak at 1740 cm⁻¹ but no broad peak at 2500–3300 cm⁻¹. What type of compound is X?', marks: 2, ms: 'C=O present (1); no O–H so not an acid: an ester (1).' },
  { l: 'd', q: 'Draw two esters with formula C₄H₈O₂.', marks: 2, ms: 'Any two of ethyl ethanoate, methyl propanoate, propyl methanoate (2).' },
  { l: 'e', q: 'Predict the number of ¹³C peaks for each ester in (d).', marks: 2, ms: `${n13('ethyl ethanoate')} each (2).` },
  { l: 'f', q: 'Explain why TMS is added and why the sample is dissolved in CDCl₃.', marks: 2, ms: 'TMS: reference at δ 0, single peak (1); CDCl₃: no ¹H, so no solvent peak (1).' },
  { l: 'g', q: 'The ¹³C spectrum has a peak at δ 51 but none at 60–65. Suggest which ester X is.', marks: 2, ms: 'O–CH₃ carbon (1); methyl propanoate (1).' },
], 13, { subtitle: 'Specification 6.3.2 (a), (d), (e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give two properties of TMS that make it a good NMR standard.', marks: 2, ms: 'Any two: single peak; δ = 0, away from other peaks; inert; volatile (2).' },
  { n: '2', q: 'State the number of ¹³C peaks for: propan-1-ol; propan-2-ol; 2,2-dimethylpropane.', marks: 3, ms: `${n13('propan-1-ol')} (1); ${n13('propan-2-ol')} (1); ${n13('2,2-dimethylpropane')} (1).` },
  { n: '3', q: 'Predict the ¹³C spectrum of butanone: number of peaks and type of each.', marks: 3, ms: `${n13('butanone')} peaks (1); C=O at 190–220 (1); three alkyl C at 5–50 (1).` },
  { n: '4', q: `An alcohol has C ${EA3.C}%, H ${EA3.H}%, O ${EA3.O}%, M⁺ 74 and three ¹³C peaks. Identify it.`, marks: 3, ms: 'C₄H₁₀O (1); M⁺ confirms molecular formula (1); 2-methylpropan-1-ol (1).' },
  { n: '5', q: '**Extended response.** Explain how ¹³C NMR spectra could distinguish the three isomers of dimethylbenzene. Include symmetry, number of peaks and chemical shifts.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Each carbon environment gives one peak; equivalent carbons (by symmetry) give one peak.',
    '1,2-isomer: mirror plane: ring has 3 environments + CH₃: 4 peaks.',
    '1,3-isomer: ring has 4 environments + CH₃: 5 peaks.',
    '1,4-isomer: highest symmetry: ring 2 environments + CH₃: 3 peaks.',
    'Ring carbons at 110–160 ppm; CH₃ carbon at 5–50 ppm.',
    'Different peak numbers identify each isomer; TMS reference, CDCl₃ solvent.',
  ], 'Level 3 answers give correct counts for all three, with reasons based on symmetry and shift ranges.');
}
D.homework('Answer every question. Use the data sheet for chemical shifts.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);
calc('13C 2-methylpropan-1-ol', n13('2-methylpropan-1-ol'), 3);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.3.2A_NMRCarbon13.pptx')).then(() => { console.log(SLIDES.join('\n')); });
