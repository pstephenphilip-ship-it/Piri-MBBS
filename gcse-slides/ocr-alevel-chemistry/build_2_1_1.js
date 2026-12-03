// build_2_1_1.js — OCR A Level Chemistry A (H432) 2.1.1 Atomic structure and isotopes.
// Lesson-style deck (AQA lesson template, OCR branding). Run:
// NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, deck, Z, mrCheck, r1, r2, pne, wmean, helpers } = require('./alevel_common');

const D = T.init(deck('2.1.1', 'Atomic structure and isotopes'));
const { frame, notes, txt, rect, circle, MX, W } = D;
const { headCard, bullets, table, note, nuclide, massSpec, arrow } = helpers(D);
const P = (lab, arr, exp) => assert.deepStrictEqual(arr, exp, 'pne ' + lab);

// ======================= checks =======================
// particles in atoms and ions
P('Cl37-', pne('Cl', 37, -1), [17, 20, 18]); P('Na23', pne('Na', 23), [11, 12, 11]);
P('Mg24 2+', pne('Mg', 24, 2), [12, 12, 10]); P('Br79-', pne('Br', 79, -1), [35, 44, 36]); P('Fe56 3+', pne('Fe', 56, 3), [26, 30, 23]);
P('Ca40 2+', pne('Ca', 40, 2), [20, 20, 18]); P('S32 2-', pne('S', 32, -2), [16, 16, 18]); P('Cr52 3+', pne('Cr', 52, 3), [24, 28, 21]);
P('Sr88 2+', pne('Sr', 88, 2), [38, 50, 36]); P('Zn65 2+', pne('Zn', 65, 2), [30, 35, 28]); P('O16 2-', pne('O', 16, -2), [8, 8, 10]);
P('Al27 3+', pne('Al', 27, 3), [13, 14, 10]); P('K39+', pne('K', 39, 1), [19, 20, 18]); P('N15 3-', pne('N', 15, -3), [7, 8, 10]);
// relative atomic masses from spectra
calc('Mg Ar', r2(wmean([[24, 79.0], [25, 10.0], [26, 11.0]])), 24.32);
calc('Mg parts', 24 * 79 + 25 * 10 + 26 * 11, 2432);
calc('Ne Ar (heights 45, 5)', r2(wmean([[20, 45], [22, 5]])), 20.2);
calc('Ne parts', 20 * 45 + 22 * 5, 1010);
calc('MT Cu', r2(wmean([[63, 69.2], [65, 30.8]])), 63.62);
calc('MT Rb', r2(wmean([[85, 72.2], [87, 27.8]])), 85.56);
calc('YT Si', r2(wmean([[28, 92.2], [29, 4.7], [30, 3.1]])), 28.11);
calc('YT Br', r2(wmean([[79, 50.7], [81, 49.3]])), 79.99);
calc('hinge 3:1', wmean([[63, 3], [65, 1]]), 63.5);
calc('exam Sr', r2(wmean([[86, 9.9], [87, 7.0], [88, 83.1]])), 87.73);
calc('exam Sr parts', r1(86 * 9.9 + 87 * 7.0 + 88 * 83.1), 8773.2);
calc('practice Ga', r2(wmean([[69, 60.1], [71, 39.9]])), 69.8);
// reverse: abundance of the lighter isotope from Ar (two isotopes, masses m1 < m2)
const lightPct = (Ar, m1, m2) => (m2 - Ar) / (m2 - m1) * 100;
calc('Cl 35.5 -> 35Cl %', lightPct(35.5, 35, 37), 75, 1e-9);
calc('Ir 192.2 -> 191Ir %', lightPct(192.2, 191, 193), 40, 1e-9);
calc('Ga 69.8 -> 69Ga %', lightPct(69.8, 69, 71), 60, 1e-9);
calc('B 10.8 -> 10B %', lightPct(10.8, 10, 11), 20, 1e-9);
calc('Li 6.94 -> 7Li %', 100 - lightPct(6.94, 6, 7), 94, 1e-9);
// Cl2 molecular ions (stretch): 35Cl 75%, 37Cl 25%
calc('Cl2 70', 0.75 * 0.75 / (0.25 * 0.25), 9, 1e-9);
calc('Cl2 72', 2 * 0.75 * 0.25 / (0.25 * 0.25), 6, 1e-9);
// Mr and relative formula mass (OCR data-sheet Ar values)
mrCheck('CO2', 'CO2', 44.0); mrCheck('H2SO4', 'H2SO4', 98.1); mrCheck('CuSO4.5H2O', 'CuSO4.5H2O', 249.6); mrCheck('Ca(NO3)2', 'Ca(NO3)2', 164.1);
mrCheck('Ca(OH)2', 'Ca(OH)2', 74.1); mrCheck('Mg(NO3)2', 'Mg(NO3)2', 148.3); mrCheck('(NH4)2SO4', '(NH4)2SO4', 132.1); mrCheck('Na2CO3.10H2O', 'Na2CO3.10H2O', 286.0);
mrCheck('Al2(SO4)3', 'Al2(SO4)3', 342.3); mrCheck('Sr(NO3)2', 'Sr(NO3)2', 211.6); mrCheck('C6H12O6', 'C6H12O6', 180.0); mrCheck('Fe2O3', 'Fe2O3', 159.6);
calc('Z Sr', Z.Sr, 38);

// ======================= local drawing =======================
const NUC = 'C0392B', NEU = '95A5A6', EL = '2F5DA8';
function label(s, t, x, y, w = 2.4, o = {}) { txt(s, t, x, y, w, 0.36, Object.assign({ size: 14, bold: true }, o)); }
function hydrogenAtom(s, cx, cy, n, name) {
  circle(s, cx, cy, 2.0, C.white, C.grey, 1);
  const pos = [[0, 0], [0.19, 0.05], [-0.1, 0.17]];
  for (let i = 0; i <= n; i++) circle(s, cx + pos[i][0], cy + pos[i][1], 0.3, i === 0 ? NUC : NEU, '555555', 0.75);
  circle(s, cx + 1.0, cy, 0.2, EL);
  txt(s, name, cx - 1.5, cy + 1.15, 3.0, 0.4, { size: 15, bold: true, color: C.maroon, align: 'center' });
}

// ======================= slides =======================
D.titleSlide({
  subtitle: 'Protons, neutrons and electrons in atoms and ions, isotopes, relative masses on the carbon-12 scale and mass spectrometry',
  bullets: ['Parts 1–2: particles in atoms and ions; isotopes', 'Part 3: relative isotopic mass and relative atomic mass', 'Part 4: mass spectrometry and Aᵣ', 'Part 5: relative molecular and formula mass'],
  notes: 'OCR H432 Module 2 (Foundations in chemistry), 2.1.1 Atomic structure and isotopes. Assessed on Paper 1 and Paper 3 (and Paper 2 through Module 2). About two hours. Spec wording is from memory (the OCR PDF could not be downloaded): see SPEC_2_1_1.md.',
});

D.objectives({
  tag: '2.1.1',
  items: [
    'Work out the numbers of **protons, neutrons and electrons** in atoms and ions.',
    'Explain **isotopes**; define **relative isotopic mass** and **relative atomic mass** on the ^{12}C scale.',
    'Use a **mass spectrum** to find isotopic masses, abundances and **Aᵣ**.',
    'Calculate **relative molecular mass** and **relative formula mass**.',
  ],
  keywords: ['isotope', 'relative isotopic mass', 'relative atomic mass, Aᵣ', 'carbon-12 scale', 'mass spectrum, m/z', 'Mᵣ', 'relative formula mass'],
  notes: 'Spec 2.1.1 (a) isotopes; (b) atomic structure of atoms and ions from atomic number, mass number and charge; (c) relative isotopic mass and relative atomic mass on the carbon-12 scale; (d) mass spectrometry: isotopic masses, abundances and Ar; (e) Mr and relative formula mass. Letters from memory: check against the specification.',
});

D.doNow({
  tag: '5 minutes • GCSE recall',
  qs: ['Give the relative charge and relative mass of an electron.', 'Chlorine has atomic number 17. How many protons are in a chloride ion, Cl⁻?', 'An atom has 11 protons and 12 neutrons. What is its mass number?', 'Calculate Mᵣ of CO₂ (C = 12.0, O = 16.0).'],
  answers: ['−1; very small (about 1/1840)', '17 (the charge changes electrons only)', '23', '44.0'],
  notes: 'GCSE retrieval. Q2 is the key misconception for today: ions gain or lose ELECTRONS; the number of protons never changes.',
});

D.vocab({
  title: 'Key words', tag: '2.1.1',
  items: [
    { term: 'Isotopes', def: 'Atoms of the **same element** with **different numbers of neutrons** and **different masses**.' },
    { term: 'Relative isotopic mass', def: 'The **mass of an atom of an isotope** compared with **1/12th** of the mass of an atom of **carbon-12**.' },
    { term: 'Relative atomic mass, Aᵣ', def: 'The **weighted mean mass** of an atom of an element compared with **1/12th** of the mass of an atom of **carbon-12**.' },
    { term: 'Relative molecular mass, Mᵣ', def: 'The weighted mean mass of a **molecule** compared with 1/12th of the mass of an atom of carbon-12. For giant structures (e.g. ionic), use **relative formula mass**.' },
  ],
  notes: 'These definitions are regularly examined word for word. "Weighted mean" earns a mark; "average" usually does not. Learn them exactly.',
});

// ---------------- Part 1 ----------------
{
  const s = frame('Part 1: particles in atoms', { tag: '2.1.1 (b)' });
  const tw = 6.8;
  table(s, MX, 1.4, [tw * 0.28, tw * 0.36, tw * 0.36], ['Particle', 'Relative mass', 'Relative charge'], [
    ['Proton', '1', '+1'], ['Neutron', '1', '0'], ['Electron', '1/1836', '−1'],
  ], { rh: 0.7, size: 19, align: ['left', 'center', 'center'] });
  bullets(s, MX, 4.4, tw, ['Protons and neutrons are in the **nucleus**: almost all the mass.', 'Electrons occupy **shells** (energy levels) around the nucleus.', 'In a neutral atom, **electrons = protons**.'], 19, 0.12);
  const bx = MX + 7.3, bw = W - MX - bx;
  headCard(s, bx, 1.4, bw, 5.45, 'Nuclide notation', C.maroon, C.soft);
  nuclide(s, bx + 0.6, 2.25, 37, 17, 'Cl', 60);
  label(s, 'mass number, A', bx + 2.75, 2.25, 2.4, { size: 16, color: C.accent });
  label(s, 'atomic number, Z', bx + 2.75, 3.15, 2.4, { size: 16, color: C.red });
  bullets(s, bx + 0.25, 4.15, bw - 0.5, ['**Z** = protons (defines the element).', '**A** = protons + neutrons.', 'neutrons = **A − Z** = 37 − 17 = **20**.'], 18, 0.1);
  notes(s, 'Spec 2.1.1 (b). Electron relative mass 1/1836 (some books use 1/2000 or "negligible"; any of these is accepted). The data sheet periodic table gives Z (atomic number) and Ar, not the mass number of a particular isotope.');
}

{
  const s = frame('Ions: only the electrons change', { tag: '2.1.1 (b)' });
  const gap = 0.35, cw = (W - 2 * MX - 2 * gap) / 3;
  [['Mg', 24, 12, '2+', '12', '12', '10', 'lost 2 electrons'], ['Cl', 37, 17, '−', '17', '20', '18', 'gained 1 electron'], ['Fe', 56, 26, '3+', '26', '30', '23', 'lost 3 electrons']].forEach(([sym, A, Zn, ch, p, n, e, why], i) => {
    const x = MX + i * (cw + gap);
    rect(s, x, 1.4, cw, 4.2, i % 2 ? C.white : C.soft, C.line);
    nuclide(s, x + 0.4, 1.65, A, Zn, sym, 48, ch);
    [['protons', p], ['neutrons', n], ['electrons', e]].forEach(([k, v], j) => txt(s, `${k} **${v}**`, x + 0.4, 3.0 + j * 0.5, cw - 0.8, 0.45, { size: 21 }));
    txt(s, why, x + 0.4, 4.75, cw - 0.8, 0.5, { size: 18, italic: true, color: C.maroon });
  });
  note(s, MX, 5.85, W - 2 * MX, 1.0, 'electrons = **protons − charge**:  2+ ion → 2 fewer electrons;  2− ion → 2 more electrons. Protons and neutrons **never change**.', { size: 19 });
  notes(s, 'Spec 2.1.1 (b): "atomic structure in terms of the numbers of protons, neutrons and electrons for atoms and ions, given the atomic number, mass number and any ionic charge" (wording from memory). All values checked in the build script.');
}

D.myTurnYourTurn({
  title: 'Protons, neutrons, electrons', tag: 'Skill practice', stepSize: 20, labelW: 2.0, labelSize: 20, labelColor: C.maroon, labelPlain: false, showYourQs: true,
  mine: {
    q: 'Find p, n and e:',
    steps: [
      { label: '^{24}Mg²⁺', text: 'p **12**, n **12**, e **10**' },
      { label: '^{79}Br⁻', text: 'p **35**, n **44**, e **36**' },
      { label: '^{15}N³⁻', text: 'p **7**, n **8**, e **10**' },
    ],
  },
  yours: {
    q: 'Find p, n and e:',
    steps: [
      { label: '^{40}Ca²⁺', text: 'p **20**, n **20**, e **18**' },
      { label: '^{32}S²⁻', text: 'p **16**, n **16**, e **18**' },
      { label: '^{52}Cr³⁺', text: 'p **24**, n **28**, e **21**' },
    ],
  },
  notes: 'Use the periodic table for Z. Br: Z = 35, so n = 79 − 35 = 44; gained 1 electron → 36. N³⁻: 7 + 3 = 10 electrons. Cr: Z = 24; 3+ → 21 electrons. All checked in the build script.',
});

D.hinge({
  title: 'Quick check',
  q: 'How many electrons are in a ^{37}Cl⁻ ion? (Z = 17)',
  options: ['18', '17', '20', '21'],
  correct: 0,
  notes: 'Answer A: 17 + 1. B forgets the charge. C is the number of neutrons. D adds the charge to the neutrons.',
});

// ---------------- Part 2 ----------------
{
  const s = frame('Part 2: isotopes', { tag: '2.1.1 (a)' });
  [[1, 0, 'hydrogen-1 (protium)'], [2, 1, 'hydrogen-2 (deuterium)'], [3, 2, 'hydrogen-3 (tritium)']].forEach(([A, n, name], i) => {
    const cx = MX + 1.6 + i * 3.1, cy = 2.55;
    hydrogenAtom(s, cx, cy, n, name);
    txt(s, `1 p, **${n} n**, 1 e`, cx - 1.3, cy + 1.55, 2.6, 0.4, { size: 17, align: 'center' });
  });
  const bx = MX + 9.2, bw = W - MX - bx;
  headCard(s, bx, 1.4, bw, 3.6, 'Same or different?', C.green, C.greenSoft);
  bullets(s, bx + 0.2, 2.1, bw - 0.4, ['**Same** chemical reactions: same electron configuration.', '**Different** mass, so slightly different **physical** properties (e.g. density).'], 17, 0.15);
  note(s, MX, 5.25, W - 2 * MX, 1.6, '**Isotopes** are atoms of the **same element** with **different numbers of neutrons** and **different masses**. Chemical reactions depend on **electrons**, so isotopes react in the same way. Example: D₂O (“heavy water”) has a density of about 1.1 g cm^{−3}.', { size: 18 });
  notes(s, 'Spec 2.1.1 (a). Drawings not to scale: red = proton, grey = neutron, blue = electron. Physical property differences come from the mass difference (density, rate of diffusion, slightly different melting and boiling points).');
}

D.hinge({
  title: 'Quick check',
  q: 'What is different for ^{35}Cl and ^{37}Cl atoms?',
  options: ['Their mass', 'Their number of protons', 'Their electron configuration', 'How they react with sodium'],
  correct: 0,
  notes: 'Answer A (18 and 20 neutrons). B: both have 17 protons. C: both 17 electrons in the same arrangement. D: same electrons, so same chemistry.',
});

// ---------------- Part 3 ----------------
{
  const s = frame('Part 3: the carbon-12 scale', { tag: '2.1.1 (c)' });
  headCard(s, MX, 1.4, 5.6, 5.45, 'Why carbon-12?', C.maroon, C.soft);
  bullets(s, MX + 0.2, 2.1, 5.2, ['Atoms are far too light to compare in grams, so masses are **relative**.', 'The standard: one atom of **carbon-12** has a mass of exactly **12**.', 'So **1 unit** = **1/12th** of the mass of a carbon-12 atom.', 'Every relative mass has **no units**.'], 18, 0.18);
  const bx = MX + 6.0, bw = W - MX - bx;
  rect(s, bx, 1.4, bw, 2.55, C.white, C.line);
  txt(s, 'Relative isotopic mass', bx + 0.3, 1.5, bw - 0.6, 0.45, { size: 20, bold: true, color: C.maroon });
  txt(s, 'mass of an atom of an **isotope** compared with **1/12th** of the mass of an atom of carbon-12.', bx + 0.3, 2.0, bw - 0.6, 1.0, { size: 18 });
  txt(s, 'Example: ^{37}Cl has a relative isotopic mass of **37.0**.', bx + 0.3, 3.15, bw - 0.6, 0.6, { size: 18 });
  rect(s, bx, 4.15, bw, 2.7, C.orangeSoft, 'F3D9B5');
  txt(s, 'Relative atomic mass, Aᵣ', bx + 0.3, 4.25, bw - 0.6, 0.45, { size: 20, bold: true, color: C.orange });
  txt(s, '**weighted mean** mass of an atom of an **element** compared with **1/12th** of the mass of an atom of carbon-12.', bx + 0.3, 4.75, bw - 0.6, 1.0, { size: 18 });
  txt(s, 'It allows for **every isotope** and its **abundance**: Cl is **35.5**.', bx + 0.3, 5.9, bw - 0.6, 0.8, { size: 18 });
  notes(s, 'Spec 2.1.1 (c). Relative isotopic masses are close to whole numbers (e.g. 34.969 for chlorine-35); A level questions use whole-number or 1 d.p. values. Weighted mean = takes account of how common each isotope is.');
}

D.hinge({
  title: 'Quick check',
  q: 'Which is the definition of relative atomic mass?',
  options: ['The mass of one atom of an element, in grams', 'The weighted mean mass of an atom of an element compared with 1/12th of the mass of an atom of carbon-12', 'The mass of the most common isotope compared with carbon-12', 'The number of protons plus neutrons in an atom'],
  correct: 1,
  notes: 'Answer B. A: relative masses have no units. C ignores the other isotopes (that is a relative isotopic mass). D is the mass number of one isotope.',
});

// ---------------- Part 4 ----------------
{
  const s = frame('Part 4: reading a mass spectrum', { tag: '2.1.1 (d)' });
  massSpec(s, MX + 1.5, 1.75, 4.6, 3.8, [[24, 79.0], [25, 10.0], [26, 11.0]], { xmin: 23, xmax: 27, ymax: 100, ystep: 20 });
  txt(s, 'Mass spectrum of magnesium', MX + 1.5, 1.35, 4.6, 0.35, { size: 16, bold: true, color: C.maroon, align: 'center' });
  const bx = MX + 6.9, bw = W - MX - bx;
  bullets(s, bx, 1.45, bw, ['Each **peak** is one **isotope**.', 'The ions have a **1+** charge, so **m/z** = relative isotopic mass.', 'Peak height = **relative abundance**.'], 18, 0.12);
  rect(s, bx, 3.85, bw, 3.0, C.orangeSoft, 'F3D9B5');
  txt(s, 'Aᵣ of magnesium', bx + 0.25, 3.95, bw - 0.5, 0.4, { size: 19, bold: true, color: C.orange });
  D.math(s, bx + 0.25, 4.95, ['Aᵣ = ', { n: '(24 × 79.0) + (25 × 10.0) + (26 × 11.0)', d: '100' }], { size: 17 });
  txt(s, '= 2432 ÷ 100 = **24.32**', bx + 0.25, 5.7, bw - 0.5, 0.45, { size: 20 });
  txt(s, 'Data sheet value: 24.3', bx + 0.25, 6.25, bw - 0.5, 0.4, { size: 15, italic: true, color: C.grey });
  notes(s, 'Spec 2.1.1 (d): use of mass spectrometry to find relative isotopic masses and abundances and to calculate Ar. OCR does not require details of how the mass spectrometer works (medium confidence). Abundances 79.0, 10.0, 11.0% are rounded real values.');
}

{
  const s = frame('When the heights do not add up to 100', { tag: '2.1.1 (d)' });
  massSpec(s, MX + 1.5, 1.75, 4.6, 3.8, [[20, 45], [21, 0.1], [22, 5]], { xmin: 19, xmax: 23, ymax: 50, ystep: 10, ylabel: 'relative intensity', labels: false });
  txt(s, 'Mass spectrum of neon', MX + 1.5, 1.35, 4.6, 0.35, { size: 16, bold: true, color: C.maroon, align: 'center' });
  label(s, '45', MX + 1.5 + 4.6 * 0.25 - 0.5, 1.75 - 0.05, 1.0, { align: 'center', color: C.maroon });
  label(s, '5', MX + 1.5 + 4.6 * 0.75 - 0.5, 1.75 + 3.8 * 0.9 - 0.4, 1.0, { align: 'center', color: C.maroon });
  const bx = MX + 6.9, bw = W - MX - bx;
  bullets(s, bx, 1.45, bw, ['Some spectra give **relative intensities**, not percentages.', 'Divide by the **total** of the heights, not by 100.'], 18, 0.12);
  rect(s, bx, 3.35, bw, 3.5, C.orangeSoft, 'F3D9B5');
  txt(s, 'Aᵣ of neon', bx + 0.25, 3.45, bw - 0.5, 0.4, { size: 19, bold: true, color: C.orange });
  D.math(s, bx + 0.25, 4.45, ['Aᵣ = ', { n: '(20 × 45) + (22 × 5)', d: '45 + 5' }], { size: 20 });
  txt(s, '= 1010 ÷ 50 = **20.2**', bx + 0.25, 5.25, bw - 0.5, 0.45, { size: 20 });
  txt(s, 'Check: between 20 and 22, much closer to 20 (the common isotope).', bx + 0.25, 5.85, bw - 0.5, 0.8, { size: 16, italic: true, color: C.grey });
  notes(s, 'Neon-21 is about 0.3% and is ignored here (drawn as a tiny peak, not included in the calculation). Heights 45 and 5 give 90% and 10%.');
}

D.myTurnYourTurn({
  title: 'Aᵣ from mass spectra', tag: 'Maths skill', stepSize: 19, labelW: 0.9, labelSize: 19, labelColor: C.maroon, labelPlain: false, showYourQs: true,
  mine: {
    q: 'Calculate Aᵣ to 2 decimal places. Cu: 63 (69.2%), 65 (30.8%).  Rb: 85 (72.2%), 87 (27.8%).',
    steps: [
      { label: 'Cu', text: '(4359.6 + 2002.0) ÷ 100 = **63.62**' },
      { label: 'Rb', text: '(6137.0 + 2418.6) ÷ 100 = **85.56**' },
    ],
  },
  yours: {
    q: 'Calculate Aᵣ to 2 decimal places. Si: 28 (92.2%), 29 (4.7%), 30 (3.1%).  Br: 79 (50.7%), 81 (49.3%).',
    steps: [
      { label: 'Si', text: '(2581.6 + 136.3 + 93.0) ÷ 100 = **28.11**' },
      { label: 'Br', text: '(4005.3 + 3993.3) ÷ 100 = **79.99**' },
    ],
  },
  notes: 'All values checked in the build script. Bromine: real isotopic masses are 78.92 and 80.92, which is why the data sheet gives 79.9 rather than 80.0.',
});

{
  const s = frame('Working backwards: abundance from Aᵣ', { tag: '2.1.1 (d)' });
  rect(s, MX, 1.4, W - 2 * MX, 1.05, C.soft, C.line);
  txt(s, 'Two isotopes: let the lighter one be **x %**; the heavier one is then **(100 − x) %**.', MX + 0.3, 1.4, W - 2 * MX - 0.6, 1.05, { size: 20, valign: 'middle' });
  const gap = 0.4, cw = (W - 2 * MX - gap) / 2;
  [['Chlorine: Aᵣ = 35.5; isotopes 35 and 37', ['35x + 37(100 − x) = 3550', '3700 − 2x = 3550', 'x = **75**: 75% ^{35}Cl, 25% ^{37}Cl']],
    ['Iridium: Aᵣ = 192.2; isotopes 191 and 193', ['191x + 193(100 − x) = 19 220', '19 300 − 2x = 19 220', 'x = **40**: 40% ^{191}Ir, 60% ^{193}Ir']]].forEach(([h, lines], i) => {
    const x = MX + i * (cw + gap);
    rect(s, x, 2.7, cw, 4.15, i ? C.white : C.orangeSoft, i ? C.line : 'F3D9B5');
    txt(s, h, x + 0.3, 2.85, cw - 0.6, 0.85, { size: 19, bold: true, color: C.maroon });
    lines.forEach((l, k) => txt(s, l, x + 0.3, 3.85 + k * 0.85, cw - 0.6, 0.6, { size: 21 }));
  });
  notes(s, 'Multiply Ar by 100 to remove the fraction. Check: 0.75 × 35 + 0.25 × 37 = 35.5; 0.40 × 191 + 0.60 × 193 = 192.2. Both checked in the build script.');
}

D.myTurnYourTurn({
  title: 'Abundance from Aᵣ', tag: 'Maths skill', stepSize: 19, labelW: 1.6, labelSize: 17, labelColor: C.maroon, labelPlain: false, showYourQs: true,
  mine: {
    q: 'Gallium: Aᵣ = 69.8; isotopes 69 and 71. Find the % of each.',
    steps: [
      { label: 'Equation', text: '69x + 71(100 − x) = 6980' },
      { label: 'Simplify', text: '7100 − 2x = 6980' },
      { label: 'Answer', text: '**60%** ^{69}Ga, **40%** ^{71}Ga' },
    ],
  },
  yours: {
    q: 'Boron: Aᵣ = 10.8; isotopes 10 and 11. Find the % of each.',
    steps: [
      { label: 'Equation', text: '10x + 11(100 − x) = 1080' },
      { label: 'Simplify', text: '1100 − x = 1080' },
      { label: 'Answer', text: '**20%** ^{10}B, **80%** ^{11}B' },
    ],
  },
  notes: 'Both checked. Shortcut for two isotopes 1 apart: % of the lighter = (heavier mass − Ar) × 100. For 2 apart, divide by 2.',
});

{
  const s = frame('Stretch: chlorine molecules, Cl₂', { tag: 'Stretch' });
  massSpec(s, MX + 1.5, 1.75, 5.0, 3.8, [[70, 9], [72, 6], [74, 1]], { xmin: 69, xmax: 75, ymax: 10, ystep: 2, ylabel: 'relative abundance' });
  txt(s, 'Molecular ions of Cl₂', MX + 1.5, 1.35, 5.0, 0.35, { size: 16, bold: true, color: C.maroon, align: 'center' });
  const bx = MX + 7.2, bw = W - MX - bx;
  bullets(s, bx, 1.45, bw, ['^{35}Cl is 75% (¾) and ^{37}Cl is 25% (¼).', '**70**: ^{35}Cl–^{35}Cl = ¾ × ¾ = 9/16', '**72**: ^{35}Cl–^{37}Cl, two ways = 2 × ¾ × ¼ = 6/16', '**74**: ^{37}Cl–^{37}Cl = ¼ × ¼ = 1/16', 'Ratio of peaks **9 : 6 : 1**.'], 18, 0.14);
  notes(s, 'Stretch only: molecular peaks of diatomic elements are not believed to be required by 2.1.1 (UNVERIFIED). Useful preparation for 4.2.4 mass spectrometry of organic molecules, where M and M+2 peaks show chlorine or bromine.');
}

D.hinge({
  title: 'Quick check',
  q: 'A mass spectrum has peaks at m/z 63 (height 3) and m/z 65 (height 1). What is Aᵣ?',
  options: ['63.5', '64.0', '63.0', '64.5'],
  correct: 0,
  notes: 'Answer A: (63 × 3 + 65 × 1) ÷ 4 = 254 ÷ 4 = 63.5. B is the unweighted mean. C ignores the heavier isotope. D weights the wrong way.',
});

// ---------------- Part 5 ----------------
{
  const s = frame('Part 5: relative molecular and formula mass', { tag: '2.1.1 (e)' });
  headCard(s, MX, 1.4, 5.4, 5.45, 'Which term?', C.maroon, C.soft);
  bullets(s, MX + 0.2, 2.1, 5.0, ['**Mᵣ**: for **simple molecules** (CO₂, H₂SO₄, C₆H₁₂O₆).', '**Relative formula mass**: for **giant** structures, e.g. ionic compounds (NaCl, CuSO₄•5H₂O).', 'Both are found by **adding the Aᵣ values**, using the data sheet.'], 18, 0.2);
  const tx = MX + 5.8, tw = W - MX - tx;
  table(s, tx, 1.4, [tw * 0.3, tw * 0.5, tw * 0.2], ['Formula', 'Working', 'Answer'], [
    ['CO₂', '12.0 + (2 × 16.0)', '44.0'],
    ['H₂SO₄', '(2 × 1.0) + 32.1 + (4 × 16.0)', '98.1'],
    ['Ca(NO₃)₂', '40.1 + 2 × (14.0 + 3 × 16.0)', '164.1'],
    ['CuSO₄•5H₂O', '63.5 + 32.1 + 64.0 + (5 × 18.0)', '249.6'],
  ], { rh: 0.95, size: 17, align: ['left', 'left', 'center'] });
  note(s, tx, 5.85, tw, 1.0, 'Brackets: multiply **everything inside**. Water of crystallisation: add **5 × 18.0**.', { size: 17 });
  notes(s, 'Spec 2.1.1 (e). Ar values from the OCR Data Sheet (1 d.p.): Ca 40.1, S 32.1, Cu 63.5. Give Mr to 1 d.p. All values checked in the build script.');
}

D.myTurnYourTurn({
  title: 'Mᵣ and relative formula mass', tag: 'Use the data sheet', stepSize: 19, labelW: 2.4, labelSize: 18, labelColor: C.maroon, labelPlain: false, showYourQs: true,
  mine: {
    q: 'Calculate to 1 decimal place:',
    steps: [
      { label: 'Ca(OH)₂', text: '40.1 + 2 × 17.0 = **74.1**' },
      { label: 'Fe₂O₃', text: '2 × 55.8 + 3 × 16.0 = **159.6**' },
      { label: 'C₆H₁₂O₆', text: '72.0 + 12.0 + 96.0 = **180.0**' },
    ],
  },
  yours: {
    q: 'Calculate to 1 decimal place:',
    steps: [
      { label: 'Mg(NO₃)₂', text: '24.3 + 2 × 62.0 = **148.3**' },
      { label: '(NH₄)₂SO₄', text: '2 × 18.0 + 32.1 + 64.0 = **132.1**' },
      { label: 'Na₂CO₃•10H₂O', text: '46.0 + 12.0 + 48.0 + 180.0 = **286.0**' },
    ],
  },
  notes: 'All values checked with the formula parser and the data-sheet Ar values.',
});

// ---------------- Practice & assessment ----------------
{
  const items = [
    ['Define relative isotopic mass.', 'Mass of an atom of an isotope compared with 1/12th of the mass of a carbon-12 atom'],
    ['Why do isotopes of an element react in the same way?', 'Same electron configuration (same number of electrons)'],
    ['What does m/z mean on a mass spectrum?', 'Mass-to-charge ratio (= relative isotopic mass for 1+ ions)'],
    ['Why is Aᵣ called a “weighted” mean?', 'It allows for the abundance of each isotope'],
    ['How many electrons in ^{65}Zn²⁺? (Z = 30)', '28'],
    ['Calculate the relative formula mass of Al₂(SO₄)₃.', '342.3'],
    ['Ga: 69 (60.1%), 71 (39.9%). Aᵣ to 2 d.p.?', '69.80'],
    ['Li: Aᵣ = 6.94; isotopes 6 and 7. % of ^{7}Li?', '94%'],
  ];
  for (const [ttl, k, tag] of [['Practice: recall', 0, 'Questions 1–4'], ['Practice: apply', 4, 'Questions 5–8']]) for (const reveal of [false, true]) {
    const s = frame(reveal ? ttl + ': answers' : ttl, { tag: reveal ? 'Mark your work' : tag });
    if (reveal) D.qCards(s, items.slice(k, k + 4).map(i => i[1]), { cols: 2, size: 22, color: C.green, bold: true, start: k });
    else D.qCards(s, items.slice(k, k + 4).map(i => i[0]), { cols: 2, size: 24, start: k });
    notes(s, 'Answers: 1) mass of an atom of an isotope compared with 1/12th of the mass of an atom of carbon-12  2) same electron configuration  3) mass-to-charge ratio  4) takes account of the relative abundance of each isotope  5) 30 − 2 = 28  6) 2 × 27.0 + 3 × (32.1 + 64.0) = 342.3  7) (4146.9 + 2832.9) ÷ 100 = 69.798 → 69.80  8) 6x + 7(100 − x) = 694 → x = 6, so 94% lithium-7.');
  }
}

D.examQuestion({
  title: 'Exam question', tag: 'OCR style • 10 marks', size: 18, lineGap: 0.3,
  parts: [
    { l: 'a', q: 'Strontium is in Group 2. Explain what is meant by the term isotopes.', m: 1, lines: 1 },
    { l: 'b', q: 'Define the term relative atomic mass.', m: 2, lines: 1 },
    { l: 'c', q: 'A mass spectrum of strontium shows peaks at m/z 86 (9.9%), 87 (7.0%) and 88 (83.1%). Calculate Aᵣ of strontium to 2 decimal places.', m: 2, lines: 1 },
    { l: 'd', q: 'Give the numbers of protons, neutrons and electrons in a ^{88}Sr²⁺ ion (Z = 38).', m: 2, lines: 1 },
    { l: 'e', q: 'Calculate the relative formula mass of strontium nitrate, Sr(NO₃)₂. Use Aᵣ(Sr) = 87.6.', m: 1, lines: 1 },
    { l: 'f', q: 'Explain why ^{86}Sr and ^{88}Sr have the same chemical properties.', m: 2, lines: 1 },
  ],
  total: 10, schemeTag: 'OCR style • 1 mark per point',
  scheme: [
    ['(a)', 'atoms of the same element with different numbers of neutrons (and different masses)', '1', 'not "different mass number" alone'],
    ['(b)', 'weighted mean mass of an atom (of an element); compared with 1/12th of the mass of an atom of carbon-12', '2', '"average" alone: max 1'],
    ['(c)', '(86 × 9.9 + 87 × 7.0 + 88 × 83.1) ÷ 100; = 87.73', '2', '87.732 = 1 mark (not 2 d.p.)'],
    ['(d)', 'p 38, n 50, e 36', '2', 'two correct = 1 mark'],
    ['(e)', '87.6 + 2 × (14.0 + 48.0) = 211.6', '1', ''],
    ['(f)', 'same electron configuration / same number of (outer) electrons; chemical reactions involve electrons', '2', ''],
  ],
  notes: 'Mark scheme on the next slide. (c): 851.4 + 609.0 + 7312.8 = 8773.2; ÷ 100 = 87.732 → 87.73. All values checked in the build script.',
});

{
  const s = frame('Exit ticket', { tag: 'On your own • 5 minutes' });
  D.qCards(s, ['Define relative atomic mass.', 'How many neutrons in ^{56}Fe³⁺? (Z = 26)', 'Peaks: m/z 10 (20%), 11 (80%). Aᵣ?', 'Mᵣ of H₂SO₄ (data sheet values)?'], { cols: 2, size: 24 });
  notes(s, 'Answers: 1) weighted mean mass of an atom compared with 1/12th of the mass of an atom of carbon-12  2) 30  3) (200 + 880) ÷ 100 = 10.8  4) 98.1. Revisit the objectives.');
}
calc('exit B', wmean([[10, 20], [11, 80]]), 10.8, 1e-9);

{
  const s = frame('Homework', { tag: 'About 40 minutes' });
  D.qCards(s, [
    'Learn the definitions of **isotopes**, **relative isotopic mass** and **relative atomic mass** word for word.',
    'Give p, n, e for: ^{27}Al³⁺, ^{39}K⁺, ^{16}O²⁻.',
    'Mass spectrum of Zr: 90 (51.5), 91 (11.2), 92 (17.1), 94 (17.4), 96 (2.8). Calculate Aᵣ to 2 d.p.',
    'Copper: Aᵣ = 63.55; isotopes 63 and 65. Calculate the % of each.',
    'Calculate Mᵣ: C₂H₅OH, (NH₄)₃PO₄, MgSO₄•7H₂O.',
    'Explain why the Aᵣ of an element is not a whole number.',
  ], { cols: 2, size: 19 });
  notes(s, 'Answers: 2) Al³⁺ 13, 14, 10; K⁺ 19, 20, 18; O²⁻ 8, 8, 10  3) (4635 + 1019.2 + 1573.2 + 1635.6 + 268.8) ÷ 100 = 91.318 → 91.32 (heights total 100.0)  4) 63x + 65(100 − x) = 6355 → x = 72.5: 72.5% Cu-63, 27.5% Cu-65  5) 46.0; 149.0; 246.4  6) it is a weighted mean of the masses of the isotopes (and relative isotopic masses are not exact whole numbers).');
}
calc('HW Zr', r2(wmean([[90, 51.5], [91, 11.2], [92, 17.1], [94, 17.4], [96, 2.8]])), 91.32);
calc('HW Zr parts', r1(90 * 51.5 + 91 * 11.2 + 92 * 17.1 + 94 * 17.4 + 96 * 2.8), 9131.8);
calc('HW Cu', lightPct(63.55, 63, 65), 72.5, 1e-9);
mrCheck('C2H5OH', 'C2H5OH', 46.0); mrCheck('(NH4)3PO4', '(NH4)3PO4', 149.0); mrCheck('MgSO4.7H2O', 'MgSO4.7H2O', 246.4);
P('Al3+', pne('Al', 27, 3), [13, 14, 10]);
void arrow;

D.save(path.join(__dirname, 'OCR_H432_2.1.1_AtomicStructureIsotopes.pptx')).then(f => console.log('saved', f, 'slides', D.count, 'checks', T.CALCS.length));
