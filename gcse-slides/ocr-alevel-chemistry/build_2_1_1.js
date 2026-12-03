// build_2_1_1.js — OCR A Level Chemistry A (H432) 2.1.1 Atomic structure and isotopes.
// House style: ocr_alevel_template.js (copy of the Edexcel chemistry template the teacher prefers), OCR branding.
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, Z, mrCheck, r1, r2, pne, wmean, draw } = require('./alevel_common');

const DECK = {
  code: '2.1.1',
  title: 'Atomic structure and isotopes',
  subtitle: 'Particles in atoms and ions, isotopes, relative masses and mass spectrometry',
  specRange: '2.1.1 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Protons, neutrons, electrons', 'Ions', 'Isotopes', 'Carbon-12 scale', 'Mass spectrometry', 'Mᵣ'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, nuclide, massSpec } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const P = (lab, arr, exp) => { assert.deepStrictEqual(arr, exp, 'pne ' + lab); calc('pne ' + lab, 1, 1); };

// ======================= CHECKS (every number in the deck) =======================
P('Cl37', pne('Cl', 37), [17, 20, 17]); P('Cl37-', pne('Cl', 37, -1), [17, 20, 18]); P('Li7', pne('Li', 7), [3, 4, 3]);
P('Mg24 2+', pne('Mg', 24, 2), [12, 12, 10]); P('Fe56 3+', pne('Fe', 56, 3), [26, 30, 23]); P('O16 2-', pne('O', 16, -2), [8, 8, 10]);
P('Br79-', pne('Br', 79, -1), [35, 44, 36]); P('N15 3-', pne('N', 15, -3), [7, 8, 10]); P('K39+', pne('K', 39, 1), [19, 20, 18]);
P('Ca40 2+', pne('Ca', 40, 2), [20, 20, 18]); P('S32 2-', pne('S', 32, -2), [16, 16, 18]); P('Cr52 3+', pne('Cr', 52, 3), [24, 28, 21]);
P('S34 2-', pne('S', 34, -2), [16, 18, 18]); P('Br81-', pne('Br', 81, -1), [35, 46, 36]); P('Al27 3+', pne('Al', 27, 3), [13, 14, 10]);
P('Zn65 2+', pne('Zn', 65, 2), [30, 35, 28]);
calc('Mg Ar', r2(wmean([[24, 79.0], [25, 10.0], [26, 11.0]])), 24.32); calc('Mg parts', 24 * 79 + 25 * 10 + 26 * 11, 2432);
calc('Ne Ar', r2(wmean([[20, 45], [22, 5]])), 20.2); calc('Ne parts', 20 * 45 + 22 * 5, 1010);
calc('MT Cu', r2(wmean([[63, 69.2], [65, 30.8]])), 63.62); calc('MT Cu parts', r1(63 * 69.2 + 65 * 30.8), 6361.6);
calc('MT Rb', r2(wmean([[85, 72.2], [87, 27.8]])), 85.56);
calc('YT Si', r2(wmean([[28, 92.2], [29, 4.7], [30, 3.1]])), 28.11); calc('YT Br', r2(wmean([[79, 50.7], [81, 49.3]])), 79.99);
calc('YT Ga', r2(wmean([[69, 60.1], [71, 39.9]])), 69.8); calc('YT B', wmean([[10, 1], [11, 4]]), 10.8, 1e-9);
calc('R3 Cr', r2(wmean([[50, 4.3], [52, 83.8], [53, 9.5], [54, 2.4]])), 52.06); calc('R3 Cr parts', r1(50 * 4.3 + 52 * 83.8 + 53 * 9.5 + 54 * 2.4), 5205.7);
const lightPct = (Ar, m1, m2) => (m2 - Ar) / (m2 - m1) * 100;
calc('Cl 35Cl %', lightPct(35.5, 35, 37), 75); calc('Ir 191Ir %', lightPct(192.2, 191, 193), 40);
calc('Ga 69Ga %', lightPct(69.8, 69, 71), 60); calc('B 10B %', lightPct(10.8, 10, 11), 20);
calc('Li 7Li %', 100 - lightPct(6.94, 6, 7), 94); calc('Cu 63Cu %', lightPct(63.55, 63, 65), 72.5);
calc('Ag 107Ag %', lightPct(107.9, 107, 109), 55);
calc('Cl2 70 : 74', (0.75 * 0.75) / (0.25 * 0.25), 9); calc('Cl2 72 : 74', (2 * 0.75 * 0.25) / (0.25 * 0.25), 6);
mrCheck('CO2', 'CO2', 44.0); mrCheck('H2SO4', 'H2SO4', 98.1); mrCheck('Ca(NO3)2', 'Ca(NO3)2', 164.1); mrCheck('CuSO4.5H2O', 'CuSO4.5H2O', 249.6);
mrCheck('Ca(OH)2', 'Ca(OH)2', 74.1); mrCheck('Fe2O3', 'Fe2O3', 159.6); mrCheck('C6H12O6', 'C6H12O6', 180.0);
mrCheck('Mg(NO3)2', 'Mg(NO3)2', 148.3); mrCheck('(NH4)2SO4', '(NH4)2SO4', 132.1); mrCheck('Na2CO3.10H2O', 'Na2CO3.10H2O', 286.0);
mrCheck('CaBr2', 'CaBr2', 199.9); mrCheck('C2H5OH', 'C2H5OH', 46.0); mrCheck('(NH4)3PO4', '(NH4)3PO4', 149.0); mrCheck('MgSO4.7H2O', 'MgSO4.7H2O', 246.4);
calc('HW Zr', r2(wmean([[90, 51.5], [91, 11.2], [92, 17.1], [94, 17.4], [96, 2.8]])), 91.32);
calc('HW Zr parts', r1(90 * 51.5 + 91 * 11.2 + 92 * 17.1 + 94 * 17.4 + 96 * 2.8), 9131.8);
calc('Z Br', Z.Br, 35);

// ======================= local drawing =======================
const NUC = 'C8414C', NEU = '9AA3B0', EL = '5A3590';
function atomH(s, cx, cy, n, name, sub) {
  ball(s, cx, cy, 0.85, null, 'B9A8D6', 1.25);
  const pos = [[0, 0], [0.17, 0.06], [-0.08, 0.17]];
  for (let i = 0; i <= n; i++) ball(s, cx + pos[i][0], cy + pos[i][1], 0.14, i === 0 ? NUC : NEU, '555555', 0.5);
  ball(s, cx + 0.85, cy, 0.09, EL, EL);
  label(s, cx - 1.0, cy + 0.95, 2.0, `**${name}**`, { size: 11, color: C.ink, h: 0.3 });
  label(s, cx - 1.0, cy + 1.25, 2.0, sub, { size: 10.5, h: 0.28 });
}
function key(s, x, y) {
  [[NUC, 'proton'], [NEU, 'neutron'], [EL, 'electron']].forEach(([c, t], i) => { ball(s, x + i * 1.5, y, 0.09, c, c); label(s, x + 0.15 + i * 1.5, y - 0.14, 1.2, t, { size: 10, align: 'left' }); });
}
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
const tcell = (t, i, o = {}) => ({ text: t, options: Object.assign({ fill: { color: i % 2 ? C.white : C.cardBlue } }, o) });
const table = (s, rows, o) => s.addTable(rows, Object.assign({ fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } }, o));

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Atomic structure and isotopes', titleSize: 32,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'A', text: 'A Level (Year 1) • assessed on Papers 1, 2 and 3' },
    { icon: '✓', text: 'Builds on GCSE atomic structure • leads into 2.1.3 Amount of substance' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.1 Atomic structure and isotopes. Module 2 is examined on all three papers. Spec letters (a)–(e) are from memory (the OCR PDF could not be downloaded): see SPEC_2_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.1 (b)', text: 'Work out the numbers of **protons, neutrons and electrons** in atoms.' },
  { code: '2.1.1 (b)', text: 'Work out the particles in **ions** from the mass number and charge.' },
  { code: '2.1.1 (a)', text: 'Explain what **isotopes** are and why they react in the same way.' },
  { code: '2.1.1 (c)', text: 'Define **relative isotopic mass** and **relative atomic mass** on the ^^12^^C scale.' },
  { code: '2.1.1 (d)', text: 'Read a **mass spectrum**: isotopic masses and abundances.' },
  { code: '2.1.1 (d)', text: 'Calculate **Aᵣ** from a spectrum, and **abundances** from Aᵣ.' },
  { code: '2.1.1 (e)', text: 'Calculate **relative molecular mass** and **relative formula mass**.' },
  { code: 'Stretch', text: 'Explain the **9 : 6 : 1** peaks in the mass spectrum of Cl₂.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.1 (a) isotopes; (b) particles in atoms and ions; (c) relative isotopic mass and relative atomic mass; (d) mass spectrometry and Ar; (e) Mr and relative formula mass. Letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
{
  const s = D.contentHeader('Where this fits in the specification', 'OCR A Level Chemistry A (H432)', { tag: 'Context' });
  box(s, 0.45, 1.3, 7.0, 5.55, C.panel, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  label(s, 0.7, 1.42, 5, '**Module 2: Foundations in chemistry**', { size: 12, align: 'left', color: C.ink, h: 0.3 });
  const rows = [
    ['2.1.1', 'Atomic structure and isotopes', true], ['2.1.2', 'Compounds, formulae and equations'], ['2.1.3', 'Amount of substance'],
    ['2.1.4', 'Acids'], ['2.1.5', 'Redox'], ['2.2.1', 'Electron structure'], ['2.2.2', 'Bonding and structure'],
    ['3', 'Module 3: Periodic table and energy'], ['4', 'Module 4: Core organic chemistry'], ['5–6', 'Modules 5–6: Year 2 content'],
  ];
  rows.forEach(([c, t, on], i) => {
    const y = 1.85 + i * 0.47, fade = i >= 7;
    box(s, 0.75, y, 0.95, 0.36, on ? C.blue : fade ? 'D9D0E8' : 'C9B8E6', null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.75, y, 0.95, c, { size: 10, bold: true, color: on ? C.white : C.ink, h: 0.36 });
    label(s, 1.85, y, 5.3, t, { size: on ? 11.5 : 10.5, bold: on, color: fade ? C.grey : C.ink, align: 'left', h: 0.36 });
  });
  box(s, 7.7, 1.3, 5.18, 2.7, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  s.addText([
    { text: 'How this is assessed', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.white, breakLine: true } },
    ...D.para([
      '**Paper 1** Periodic table, elements and physical chemistry (2 h 15, 100 marks).',
      '**Paper 2** Synthesis and analytical techniques (2 h 15, 100 marks).',
      '**Paper 3** Unified chemistry (1 h 30, 70 marks).',
      'Module 2 can appear on **all three** papers.',
    ], { size: 11.5, color: 'E9E1F7' }),
  ], { x: 7.9, y: 1.4, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
  box(s, 7.7, 4.15, 5.18, 2.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  s.addText([
    { text: 'A Level focus', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.orange, breakLine: true } },
    ...D.para([
      'Definitions are marked **word for word**: learn them exactly.',
      'Answers to **2 decimal places** when asked.',
      'Use the **OCR Data Sheet** Aᵣ values (1 d.p.).',
      'Mass spectrometry returns in **4.2.4** (organic) and **6.3.2**.',
    ], { size: 11.5 }),
  ], { x: 7.9, y: 4.25, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
  D.notes(s, 'Section order and paper details from memory of the H432 specification: check against the OCR PDF. Paper weightings: 37%, 37%, 26%.');
  reg(s, 'Where this fits');
}

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'GCSE • atoms', q: 'Give the relative charge and relative mass of a **neutron**.' },
  { from: 'GCSE • atoms', q: 'What is the **mass number** of an atom with 11 protons and 12 neutrons?' },
  { from: 'GCSE • ions', q: 'Chlorine has atomic number 17. How many **protons** are in Cl⁻?' },
  { from: 'GCSE • isotopes', q: 'Define the term **isotopes**.' },
  { from: 'GCSE • Ar', q: 'Cl-35 is 75% and Cl-37 is 25%. Calculate Aᵣ of chlorine.' },
  { from: 'GCSE • Mr', q: 'Calculate Mᵣ of CO₂ (C = 12.0, O = 16.0).' },
], { subtitle: 'GCSE recall • 6 minutes • no notes', notes: 'ANSWERS\n1. 0; 1.\n2. 23.\n3. 17: the charge changes the electrons only (the key misconception for today).\n4. Atoms of the same element with different numbers of neutrons.\n5. (35 × 75 + 37 × 25) ÷ 100 = 35.5.\n6. 44.0.' }), 'Retrieval starter');

// ======================= 5 PARTICLES =======================
reg(D.contentSlide({
  title: 'Protons, Neutrons and Electrons',
  subtitle: 'Specification 2.1.1 (b)',
  tag: '2.1.1 (b)', caption: 'nuclide notation for chlorine-37',
  draw: (s, p) => {
    table(s, [[HDR('Particle'), HDR('Relative mass'), HDR('Relative charge')],
      ...[['Proton', '1', '+1'], ['Neutron', '1', '0'], ['Electron', '1/1836', '−1']].map((r, i) => r.map((c, j) => tcell(c, i, { bold: j === 0, align: j ? 'center' : 'left' })))],
    { x: 0.8, y: 1.55, w: 5.4, colW: [1.8, 1.8, 1.8], rowH: 0.36, fontSize: 12 });
    nuclide(s, 1.3, 3.35, 37, 17, 'Cl', 54);
    arrow(s, 3.7, 3.55, 2.15, 3.55, C.blue, 1.25); label(s, 3.75, 3.4, 2.6, '**mass number, A** = protons + neutrons', { size: 10.5, align: 'left', color: C.blue, h: 0.32 });
    arrow(s, 3.7, 4.4, 2.15, 4.4, C.red, 1.25); label(s, 3.75, 4.25, 2.6, '**atomic number, Z** = protons', { size: 10.5, align: 'left', color: C.red, h: 0.32 });
    label(s, 0.8, 5.25, 5.4, 'neutrons = A − Z = 37 − 17 = **20**', { size: 13, h: 0.4 });
  },
  head: 'Key ideas',
  lines: [
    'The **nucleus** contains protons and neutrons: almost all the mass. Electrons occupy **shells** around it.',
    'The **atomic number, Z** (number of protons) defines the element.',
    'The **mass number, A** = protons + neutrons.',
    'In a neutral atom, the number of **electrons = protons**.',
  ],
  worked: { head: 'Worked example', q: 'Give the numbers of protons, neutrons and electrons in a lithium-7 atom (Z = 3).',
    steps: [['Protons', 'Z = 3'], ['Neutrons', '7 − 3 = 4'], ['Electrons', 'neutral atom, so 3'], ['Answer', 'p 3, n 4, e 3']], size: 11 },
  workedH: 1.95,
  qc: 'An atom has 26 protons and 30 neutrons. Give its mass number and identify the element.',
  notes: 'QUICK CHECK ANSWER: mass number 56; iron (Z = 26).\nSpec 2.1.1 (b). Electron relative mass 1/1836 (1/2000 or "negligible" also accepted).',
}), '2.1.1 (b) Particles');

// ======================= 6 IONS =======================
reg(D.contentSlide({
  title: 'Ions: Only the Electrons Change',
  subtitle: 'Specification 2.1.1 (b)',
  tag: '2.1.1 (b)', caption: 'three ions: the charge tells you how many electrons were lost or gained',
  draw: (s, p) => {
    [['Mg', 24, 12, '2+', [12, 12, 10], 'lost 2 e⁻'], ['Cl', 37, 17, '−', [17, 20, 18], 'gained 1 e⁻'], ['Fe', 56, 26, '3+', [26, 30, 23], 'lost 3 e⁻']].forEach(([sym, A, Zn, ch, [pp, nn, ee], why], i) => {
      const x = 0.7 + i * 1.95;
      box(s, x, 1.55, 1.75, 4.05, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      nuclide(s, x + 0.05, 1.75, A, Zn, sym, 34, ch);
      [['protons', pp], ['neutrons', nn], ['electrons', ee]].forEach(([k, v], j) => label(s, x + 0.15, 2.85 + j * 0.45, 1.5, `${k} **${v}**`, { size: 12, align: 'left', h: 0.36 }));
      label(s, x + 0.1, 4.3, 1.55, why, { size: 11, italic: true, color: C.blue, h: 0.32 });
      label(s, x + 0.1, 4.75, 1.55, ch.includes('+') ? 'positive ion' : 'negative ion', { size: 10.5, bold: true, color: ch.includes('+') ? C.red : C.blue, h: 0.3 });
    });
  },
  head: 'Key ideas',
  lines: [
    'An **ion** has lost or gained **electrons**. Protons and neutrons **never change**.',
    '**electrons = protons − charge**',
    'A **2+** ion has 2 fewer electrons than protons; a **2−** ion has 2 more.',
    'Metals usually form **positive** ions; non-metals form **negative** ions.',
  ],
  worked: { head: 'Worked example', q: 'Give p, n and e in ^^16^^O²⁻ (Z = 8).',
    steps: [['Protons', '8'], ['Neutrons', '16 − 8 = 8'], ['Electrons', '8 + 2 = 10'], ['Answer', 'p 8, n 8, e 10']], size: 11 },
  workedH: 1.95,
  qc: 'How many electrons are in a ^^39^^K⁺ ion? (Z = 19)',
  notes: 'QUICK CHECK ANSWER: 18.\nSpec 2.1.1 (b): "atoms and ions, given the atomic number, mass number and any ionic charge" (wording from memory). All values checked in the build script.',
}), '2.1.1 (b) Ions');

// ======================= 7 PRACTICE p n e =======================
{
  const s = D.contentHeader('Practice: Particles in Atoms and Ions', 'Specification 2.1.1 (b) • use the periodic table for Z', { tag: '2.1.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Find p, n and e for each species.',
    [['^^24^^Mg²⁺', 'p 12, n 12, e **10**'], ['^^79^^Br⁻', 'p 35, n 44, e **36**'], ['^^15^^N³⁻', 'p 7, n 8, e **10**'], ['Answer', 'protons from Z; n = A − Z; e = Z − charge']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** ^^40^^Ca²⁺',
    '**2** ^^32^^S²⁻',
    '**3** ^^52^^Cr³⁺',
    '**4** A species has 35 protons, 46 neutrons and 36 electrons. Write its symbol with mass number and charge.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which **two** of these have the same number of electrons: Na⁺, Mg²⁺, Cl⁻, O²⁻?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) p 20, n 20, e 18. 2) p 16, n 16, e 18. 3) p 24, n 28, e 21. 4) ^81Br⁻.\nQUICK CHECK: Na⁺, Mg²⁺ and O²⁻ all have 10 electrons (any two of these); Cl⁻ has 18.\nAll checked in the build script.');
  reg(s, 'Practice: particles');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.1 (b) • particles in atoms and ions', [
  { q: 'Give the numbers of protons, neutrons and electrons in a ^^34^^S²⁻ ion (Z = 16).', marks: 2, ms: 'p 16, n 18, e 18 (2); two correct (1).' },
  { q: 'Explain why a magnesium ion, Mg²⁺, has 10 electrons but 12 protons.', marks: 2, ms: 'Mg atom has 12 electrons (1); loses 2 electrons to form the 2+ ion (1).' },
  { q: 'A species has 26 protons, 30 neutrons and 23 electrons. Write its symbol, including mass number and charge.', marks: 2, ms: '^56Fe (1); 3+ charge (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 ISOTOPES =======================
reg(D.contentSlide({
  title: 'Isotopes',
  subtitle: 'Specification 2.1.1 (a)',
  tag: '2.1.1 (a)', caption: 'the three isotopes of hydrogen (not to scale)',
  draw: (s, p) => {
    [[0, 'hydrogen-1', '1 p, **0 n**, 1 e'], [1, 'hydrogen-2', '1 p, **1 n**, 1 e'], [2, 'hydrogen-3', '1 p, **2 n**, 1 e']].forEach(([n, name, sub], i) => atomH(s, 1.45 + i * 2.0, 2.65, n, name, sub));
    key(s, 1.3, 4.6);
    box(s, 0.75, 5.0, 5.5, 0.75, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Same element (1 proton) • different numbers of **neutrons** • different **masses**', { size: 11, h: 0.75 });
  },
  head: 'Key ideas',
  lines: [
    '**Isotopes** are atoms of the **same element** with **different numbers of neutrons** and **different masses**.',
    'Isotopes have the **same chemical properties**: they have the same **electron configuration**, and reactions involve electrons.',
    'Their **physical properties** differ slightly because of the mass difference: e.g. density, rate of diffusion.',
    'Example: heavy water, D₂O, has a density of about 1.1 g cm⁻³ (water: 1.0).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ^^35^^Cl and ^^37^^Cl react in the same way.',
    steps: [['Same', 'both have 17 electrons'], ['Configuration', 'same electron arrangement'], ['Answer', 'reactions involve electrons, so the chemistry is the same']], size: 11 },
  workedH: 1.75,
  qc: 'Give **one** property that is different for ^^35^^Cl₂ and ^^37^^Cl₂.',
  notes: 'QUICK CHECK ANSWER: any physical property depending on mass: density, mass, rate of diffusion (1).\nSpec 2.1.1 (a). "Different mass number" alone is not a full definition: say different numbers of neutrons.',
}), '2.1.1 (a) Isotopes');

// ======================= 10 CARBON-12 SCALE =======================
reg(D.contentSlide({
  title: 'Relative Masses and the Carbon-12 Scale',
  subtitle: 'Specification 2.1.1 (c)',
  tag: '2.1.1 (c)', caption: 'one atom of carbon-12 is given a mass of exactly 12; one twelfth of it is the unit',
  draw: (s, p) => {
    label(s, 0.8, 1.55, 5.4, '**one atom of carbon-12 = 12 units exactly**', { size: 12, color: C.ink, h: 0.32 });
    for (let i = 0; i < 12; i++) box(s, 0.9 + i * 0.43, 2.0, 0.41, 0.6, i === 0 ? C.orangeTab : 'C9B8E6', C.blue, { lw: 1 });
    arrow(s, 1.1, 3.1, 1.1, 2.65, C.orange, 1.5); label(s, 0.7, 3.12, 3.2, '**1 unit** = 1/12th of a C-12 atom', { size: 11, align: 'left', color: C.orange, h: 0.3 });
    box(s, 0.75, 3.65, 5.5, 0.95, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 3.7, 5.2, '**Relative isotopic mass**: one isotope\n^^37^^Cl = 37.0', { size: 11.5, h: 0.85, align: 'left' });
    box(s, 0.75, 4.75, 5.5, 0.95, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.8, 5.2, '**Relative atomic mass, Aᵣ**: weighted mean of all isotopes\nCl = 35.5 (75% chlorine-35, 25% chlorine-37)', { size: 11.5, h: 0.85, align: 'left' });
  },
  head: 'Definitions to learn word for word',
  lines: [
    '**Relative isotopic mass:** the mass of an atom of an **isotope** compared with **1/12th** of the mass of an atom of **carbon-12**.',
    '**Relative atomic mass, Aᵣ:** the **weighted mean mass** of an atom of an **element** compared with **1/12th** of the mass of an atom of **carbon-12**.',
    'Relative masses have **no units**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is Aᵣ of chlorine not a whole number?',
    steps: [['Isotopes', 'chlorine has two isotopes, 35 and 37'], ['Weighted', 'Aᵣ is a weighted mean of their masses'], ['Answer', '35.5 lies between them, nearer 35 (more common)']], size: 11 },
  workedH: 1.75,
  qc: 'What does “**weighted**” mean in the definition of relative atomic mass?',
  notes: 'QUICK CHECK ANSWER: it takes account of the relative abundance of each isotope (1).\nSpec 2.1.1 (c). "Average" alone usually loses the mark: say weighted mean. Relative isotopic masses are close to, but not exactly, whole numbers (e.g. 34.969 for chlorine-35).',
}), '2.1.1 (c) Carbon-12 scale');

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.1 (a) and (c) • isotopes and relative masses', [
  { q: 'Define the term **isotopes**.', marks: 1, ms: 'Atoms of the same element with different numbers of neutrons (and different masses) (1).' },
  { q: 'Define the term **relative isotopic mass**.', marks: 2, ms: 'Mass of an atom of an isotope (1); compared with 1/12th of the mass of an atom of carbon-12 (1).' },
  { q: 'Explain why isotopes of an element have the same chemical properties but slightly different physical properties.', marks: 2, ms: 'Same electron configuration, so same chemical properties (1); different masses, so different physical properties such as density (1).' },
  { q: 'Explain why the relative atomic mass of chlorine is 35.5 and not a whole number.', marks: 1, ms: 'It is a weighted mean of the masses of its isotopes (35 and 37) (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 MASS SPECTRUM =======================
reg(D.contentSlide({
  title: 'Reading a Mass Spectrum',
  subtitle: 'Specification 2.1.1 (d)',
  tag: '2.1.1 (d)', caption: 'mass spectrum of magnesium',
  draw: (s, p) => massSpec(s, 1.5, 1.75, 4.6, 3.25, [[24, 79.0], [25, 10.0], [26, 11.0]], { xmin: 23, xmax: 27, ymax: 100, ystep: 20 }),
  head: 'Key ideas',
  lines: [
    'Each **peak** is one **isotope**.',
    'The ions are **1+**, so **m/z** (mass-to-charge ratio) = the **relative isotopic mass**.',
    'The **height** of each peak = its **relative abundance**.',
    'Aᵣ = Σ (isotopic mass × abundance) ÷ total abundance.',
  ],
  worked: { head: 'Worked example', q: 'Calculate Aᵣ of magnesium to 2 decimal places.',
    steps: [['Multiply', '24 × 79.0 + 25 × 10.0 + 26 × 11.0 = 2432'], ['Divide', '2432 ÷ 100'], ['Answer', 'Aᵣ = 24.32']], size: 11 },
  workedH: 1.75,
  qc: 'Which isotope of magnesium is the most abundant, and what is its abundance?',
  notes: 'QUICK CHECK ANSWER: magnesium-24; 79.0%.\nSpec 2.1.1 (d). The data sheet value is 24.3. OCR is not believed to require details of how the mass spectrometer works (medium confidence).',
}), '2.1.1 (d) Mass spectrum');

// ======================= 13 RELATIVE INTENSITY =======================
reg(D.contentSlide({
  title: 'When the Peaks Do Not Add Up to 100',
  subtitle: 'Specification 2.1.1 (d)',
  tag: '2.1.1 (d)', caption: 'mass spectrum of neon (relative intensities)',
  draw: (s, p) => massSpec(s, 1.5, 1.75, 4.6, 3.25, [[20, 45], [22, 5]], { xmin: 19, xmax: 23, ymax: 50, ystep: 10, ylabel: 'relative intensity' }),
  head: 'Key ideas',
  lines: [
    'Some spectra give **relative intensities**, not percentages.',
    'Divide by the **total of the heights**, not by 100.',
    'Check your answer: it must lie **between** the isotopic masses, **closer to the more abundant** isotope.',
  ],
  worked: { head: 'Worked example', q: 'Calculate Aᵣ of neon.',
    steps: [['Multiply', '20 × 45 + 22 × 5 = 1010'], ['Total', '45 + 5 = 50'], ['Answer', '1010 ÷ 50 = 20.2']], size: 11 },
  workedH: 1.75,
  qc: 'A spectrum has peaks at m/z 63 (height 3) and 65 (height 1). Calculate Aᵣ.',
  notes: 'QUICK CHECK ANSWER: (189 + 65) ÷ 4 = 63.5.\nNeon-21 (about 0.3%) is left out of this example.',
}), '2.1.1 (d) Relative intensities');
calc('QC 63/65', wmean([[63, 3], [65, 1]]), 63.5);

// ======================= 14 PRACTICE Ar =======================
{
  const s = D.contentHeader('Practice: Aᵣ from Mass Spectra', 'Specification 2.1.1 (d) • give answers to 2 decimal places', { tag: '2.1.1 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Copper: m/z 63 (69.2%) and 65 (30.8%).', [['Multiply', '63 × 69.2 + 65 × 30.8 = 6361.6'], ['Divide', '6361.6 ÷ 100 = 63.616'], ['Round', '2 decimal places'], ['Answer', 'Aᵣ = 63.62']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Rb: 85 (72.2%), 87 (27.8%)',
    '**2** Si: 28 (92.2%), 29 (4.7%), 30 (3.1%)',
    '**3** Br: 79 (50.7%), 81 (49.3%)',
    '**4** Ga: 69 (60.1%), 71 (39.9%)',
    '**5** B: peak heights 10 (1) and 11 (4)',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Without calculating: is Aᵣ of bromine nearer 79 or 81? Explain.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 85.56. 2) 28.11. 3) 79.99. 4) 69.80. 5) (10 + 44) ÷ 5 = 10.80.\nQUICK CHECK: very slightly nearer 79, because bromine-79 is very slightly more abundant (50.7%).\nAll checked in the build script.');
  reg(s, 'Practice: Ar');
}

// ======================= 15 ABUNDANCE FROM Ar =======================
{
  const s = D.contentHeader('Working Backwards: Abundance from Aᵣ', 'Specification 2.1.1 (d) • two isotopes: call the lighter one x %', { tag: '2.1.1 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 2.4, 'My turn: chlorine', 'Aᵣ = 35.5; isotopes 35 and 37.', [['Equation', '35x + 37(100 − x) = 3550'], ['Simplify', '3700 − 2x = 3550'], ['Answer', '75% ^^35^^Cl and 25% ^^37^^Cl']], { size: 12.5 });
  D.workedSteps(s, 0.45, 3.85, 6.1, 2.4, 'My turn: iridium', 'Aᵣ = 192.2; isotopes 191 and 193.', [['Equation', '191x + 193(100 − x) = 19 220'], ['Simplify', '19 300 − 2x = 19 220'], ['Answer', '40% ^^191^^Ir and 60% ^^193^^Ir']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Gallium: Aᵣ = 69.8; isotopes 69 and 71.',
    '**2** Boron: Aᵣ = 10.8; isotopes 10 and 11.',
    '**3** Lithium: Aᵣ = 6.94; isotopes 6 and 7. Find the % of lithium-7.',
    '**4** Copper: Aᵣ = 63.55; isotopes 63 and 65.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Check the chlorine answer: calculate 0.75 × 35 + 0.25 × 37.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 60% Ga-69, 40% Ga-71. 2) 20% B-10, 80% B-11. 3) 94% Li-7. 4) 72.5% Cu-63, 27.5% Cu-65.\nQUICK CHECK: 26.25 + 9.25 = 35.5.\nAll checked in the build script.');
  reg(s, 'Abundance from Ar');
}

// ======================= 16 STRETCH: Cl2 =======================
reg(D.contentSlide({
  title: 'Stretch: the Mass Spectrum of Cl₂',
  subtitle: 'Beyond 2.1.1 • useful for 4.2.4 mass spectrometry',
  tag: 'Stretch', stretch: true, caption: 'molecular ions of chlorine, Cl₂⁺',
  draw: (s, p) => massSpec(s, 1.5, 1.75, 4.6, 3.25, [[70, 9], [72, 6], [74, 1]], { xmin: 69, xmax: 75, ymax: 10, ystep: 2, ylabel: 'relative abundance' }),
  head: 'Key ideas',
  lines: [
    '^^35^^Cl is **75%** (¾) and ^^37^^Cl is **25%** (¼).',
    'Two atoms join, so there are **three** possible molecules: m/z **70**, **72** and **74**.',
    '72 can form **two ways** (35–37 and 37–35), so it is doubled.',
  ],
  worked: { head: 'Probabilities', q: '',
    steps: [['70', '¾ × ¾ = 9/16'], ['72', '2 × ¾ × ¼ = 6/16'], ['74', '¼ × ¼ = 1/16'], ['Answer', 'peak ratio 9 : 6 : 1']], size: 11 },
  workedH: 1.95,
  qc: 'Bromine is about 50% ^^79^^Br and 50% ^^81^^Br. Predict the m/z values and ratio of the Br₂ peaks.',
  notes: 'QUICK CHECK ANSWER: 158, 160, 162 in the ratio 1 : 2 : 1.\nStretch only: molecular peaks of diatomic elements are not believed to be required by 2.1.1 (UNVERIFIED). Prepares for M and M+2 peaks in 4.2.4.',
}), 'Stretch: Cl2');

// ======================= 17 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.1 (d) • mass spectrometry', [
  { q: 'On a mass spectrum of an element, what does each peak show, and why does its m/z value equal the relative isotopic mass?', marks: 2, ms: 'Each peak is an isotope / its height is the relative abundance (1); ions have a 1+ charge, so m/z = mass (1).' },
  { q: 'Chromium: m/z 50 (4.3%), 52 (83.8%), 53 (9.5%), 54 (2.4%). Calculate Aᵣ to 2 decimal places.', marks: 2, ms: '(215 + 4357.6 + 503.5 + 129.6) ÷ 100 (1); = 52.06 (1).' },
  { q: 'Silver has Aᵣ = 107.9 and two isotopes, 107 and 109. Calculate the percentage of silver-107.', marks: 2, ms: '107x + 109(100 − x) = 10 790 (1); x = 55% (1).' },
  { q: 'Suggest why the peak for neon-21 is very small.', marks: 1, ms: 'Neon-21 has a very low (relative) abundance (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 18 Mr =======================
reg(D.contentSlide({
  title: 'Mᵣ and Relative Formula Mass',
  subtitle: 'Specification 2.1.1 (e)',
  tag: '2.1.1 (e)', caption: 'add up the Aᵣ values from the OCR Data Sheet',
  draw: (s, p) => {
    table(s, [[HDR('Formula'), HDR('Working'), HDR('Answer')],
      ...[['CO₂', '12.0 + 2 × 16.0', '44.0'], ['H₂SO₄', '2 × 1.0 + 32.1 + 4 × 16.0', '98.1'], ['Ca(NO₃)₂', '40.1 + 2 × (14.0 + 3 × 16.0)', '164.1'], ['CuSO₄•5H₂O', '63.5 + 32.1 + 64.0 + 5 × 18.0', '249.6']]
        .map((r, i) => r.map((c, j) => tcell(c, i, { bold: j !== 1, align: j === 2 ? 'center' : 'left' })))],
    { x: 0.75, y: 1.6, w: 5.5, colW: [1.4, 3.15, 0.95], rowH: 0.62, fontSize: 12 });
    box(s, 0.75, 4.95, 5.5, 0.75, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Brackets: multiply **everything inside**. Water of crystallisation: add 5 × 18.0.', { size: 11, h: 0.75 });
  },
  head: 'Key ideas',
  lines: [
    '**Relative molecular mass, Mᵣ:** the weighted mean mass of a **molecule** compared with 1/12th of the mass of an atom of carbon-12.',
    '**Relative formula mass:** used for compounds with **giant structures** (e.g. ionic compounds), which have **no molecules**.',
    'Both are found by **adding the Aᵣ values** of the atoms in the formula.',
  ],
  worked: { head: 'Which term?', q: 'Should you say Mᵣ or relative formula mass for NaCl?',
    steps: [['NaCl', 'ionic: a giant lattice of ions'], ['Molecules?', 'none: there is no NaCl molecule'], ['Answer', 'relative formula mass (58.5)']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate Mᵣ of glucose, C₆H₁₂O₆.',
  notes: 'QUICK CHECK ANSWER: 72.0 + 12.0 + 96.0 = 180.0.\nSpec 2.1.1 (e). Ar values from the OCR Data Sheet (1 d.p.). All values checked in the build script.',
}), '2.1.1 (e) Mr');
mrCheck('NaCl', 'NaCl', 58.5);

// ======================= 19 PRACTICE Mr =======================
{
  const s = D.contentHeader('Practice: Mᵣ and Relative Formula Mass', 'Specification 2.1.1 (e) • use the OCR Data Sheet values', { tag: '2.1.1 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate to 1 decimal place.', [['Ca(OH)₂', '40.1 + 2 × (16.0 + 1.0) = 74.1'], ['Fe₂O₃', '2 × 55.8 + 3 × 16.0 = 159.6'], ['C₆H₁₂O₆', '6 × 12.0 + 12 × 1.0 + 6 × 16.0 = 180.0'], ['Answer', '74.1; 159.6; 180.0']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Mg(NO₃)₂',
    '**2** (NH₄)₂SO₄',
    '**3** Na₂CO₃•10H₂O',
    '**4** CaBr₂',
    '**5** Which of the compounds in 1–4 have a **relative formula mass** rather than an Mᵣ?',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'A student calculates Mᵣ of Mg(NO₃)₂ as 86.3. What mistake did they make?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 148.3. 2) 132.1. 3) 286.0. 4) 199.9. 5) all four are ionic, so all have a relative formula mass.\nQUICK CHECK: they did not multiply the bracket by 2 (24.3 + 62.0 = 86.3).\nAll checked in the build script.');
  reg(s, 'Practice: Mr');
}
calc('QC Mg(NO3) mistake', r1(24.3 + 14.0 + 48.0), 86.3);

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Proton', 'Relative mass 1, charge +1; in the nucleus.'],
  ['Neutron', 'Relative mass 1, charge 0; in the nucleus.'],
  ['Electron', 'Relative mass 1/1836, charge −1; in shells.'],
  ['Atomic number, Z', 'Number of protons.'],
  ['Mass number, A', 'Protons + neutrons.'],
  ['Ion', 'Atom (or group) that has lost or gained electrons.'],
  ['Isotopes', 'Same element, different numbers of neutrons and masses.'],
  ['Carbon-12 scale', 'One C-12 atom = 12 exactly; 1 unit = 1/12th of it.'],
  ['Relative isotopic mass', 'Mass of an atom of an isotope vs 1/12th of C-12.'],
  ['Relative atomic mass, Aᵣ', 'Weighted mean mass of an atom vs 1/12th of C-12.'],
  ['Weighted mean', 'A mean that allows for the abundance of each isotope.'],
  ['Mass spectrum', 'Graph of relative abundance against m/z.'],
  ['m/z', 'Mass-to-charge ratio; = mass for 1+ ions.'],
  ['Relative abundance', 'How common an isotope is (peak height).'],
  ['Relative molecular mass, Mᵣ', 'Weighted mean mass of a molecule vs 1/12th of C-12.'],
  ['Relative formula mass', 'Used for giant (e.g. ionic) structures.'],
], { notes: 'Cover-and-recall. The three definitions marked word for word: isotopes, relative isotopic mass, relative atomic mass.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('This question is about bromine (Z = 35) and its compounds.', [
  { l: 'a', q: 'Give the numbers of protons, neutrons and electrons in a ^^81^^Br⁻ ion.', marks: 3, ms: 'p 35 (1); n 46 (1); e 36 (1).' },
  { l: 'b', q: 'Define the term **relative atomic mass**.', marks: 2, ms: 'Weighted mean mass of an atom (of an element) (1); compared with 1/12th of the mass of an atom of carbon-12 (1).' },
  { l: 'c', q: 'A mass spectrum of bromine atoms shows peaks at m/z 79 (50.7%) and 81 (49.3%). Calculate Aᵣ to 2 decimal places.', marks: 2, ms: '(79 × 50.7 + 81 × 49.3) ÷ 100 (1); = 79.99 (1).' },
  { l: 'd', q: 'Explain why ^^79^^Br and ^^81^^Br have the same chemical properties.', marks: 1, ms: 'Same electron configuration / same number of (outer) electrons (1).' },
  { l: 'e', q: 'Calculate the relative formula mass of calcium bromide, CaBr₂. Use the Data Sheet values.', marks: 1, ms: '40.1 + 2 × 79.9 = 199.9 (1).' },
  { l: 'f', q: 'Silver has Aᵣ = 107.9 and isotopes 107 and 109. Calculate the percentage of silver-107.', marks: 2, ms: '107x + 109(100 − x) = 10 790 (1); 55% (1).' },
  { l: 'g', q: 'Explain why the term **relative formula mass**, not relative molecular mass, is used for CaBr₂.', marks: 2, ms: 'CaBr₂ is ionic / a giant lattice (1); it has no (discrete) molecules (1).' },
], 13, { subtitle: 'Specification 2.1.1 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define the term **relative isotopic mass**.', marks: 2, ms: 'Mass of an atom of an isotope (1); compared with 1/12th of the mass of an atom of carbon-12 (1).' },
  { n: '2', q: 'Give p, n and e for ^^27^^Al³⁺ and ^^32^^S²⁻.', marks: 2, ms: 'Al³⁺: 13, 14, 10 (1); S²⁻: 16, 16, 18 (1).' },
  { n: '3', q: 'Zirconium: m/z 90 (51.5%), 91 (11.2%), 92 (17.1%), 94 (17.4%), 96 (2.8%). Calculate Aᵣ to 2 d.p.', marks: 2, ms: '9131.8 ÷ 100 (1); = 91.32 (1).' },
  { n: '4', q: 'Copper has Aᵣ = 63.55 and isotopes 63 and 65. Calculate the percentage of each isotope.', marks: 2, ms: '63x + 65(100 − x) = 6355 (1); 72.5% Cu-63 and 27.5% Cu-65 (1).' },
  { n: '5', q: 'Calculate Mᵣ: C₂H₅OH, (NH₄)₃PO₄ and MgSO₄•7H₂O.', marks: 3, ms: '46.0 (1); 149.0 (1); 246.4 (1).' },
  { n: '6', q: '**Extended response.** Gallium has two isotopes, ^^69^^Ga (60.1%) and ^^71^^Ga (39.9%). Explain how a mass spectrum shows this, calculate Aᵣ, and explain why Aᵣ is not a whole number and why both isotopes react in the same way.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Each peak is one isotope; the m/z value is the relative isotopic mass because the ions are 1+.',
    'Peak height (or percentage) is the relative abundance: 69 at 60.1%, 71 at 39.9%.',
    'Aᵣ = (69 × 60.1 + 71 × 39.9) ÷ 100 = 69.80.',
    'Aᵣ is a weighted mean of the isotopic masses, so it is not a whole number; it is nearer 69 because gallium-69 is more abundant.',
    'Isotopes have the same number of protons and electrons but different numbers of neutrons (38 and 40).',
    'Same electron configuration, so the same chemical properties.',
  ], 'Level 3 answers link the spectrum to abundances, give a correct Aᵣ to 2 d.p., AND explain both the weighted mean and the same chemistry.');
}
D.homework('Answer every question. Show your working. Use the OCR Data Sheet.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);
calc('HW Ga n', 69 - 31, 38); calc('HW Ga71 n', 71 - 31, 40);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 7);
assert(D.slideNo >= 22 && D.slideNo <= 30, 'slide count ' + D.slideNo);
void line; void ball;
D.save(path.join(__dirname, 'OCR_H432_2.1.1_AtomicStructureIsotopes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
