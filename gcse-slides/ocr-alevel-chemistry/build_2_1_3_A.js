// build_2_1_3_A.js — OCR A Level Chemistry A (H432) 2.1.3 Amount of substance, part A:
// the mole, Avogadro constant, molar mass, n = m/M, empirical and molecular formulae, hydrated salts (PAG 1).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_3_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, Mr, mrCheck, r1, parseF, fmtF, draw } = require('./alevel_common');
const { sf } = T;

const DECK = {
  code: '2.1.3 A',
  title: 'Amount of substance: moles and formulae',
  subtitle: 'The mole, molar mass, empirical and molecular formulae and water of crystallisation',
  specRange: '2.1.3 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Mole', 'Avogadro constant', 'Molar mass', 'n = m ÷ M', 'Empirical formula', 'Water of crystallisation'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const NA = CONST.NA;
const near = (l, v, e, tol = 1e-9) => calc(l, v, e, tol);
const s3 = v => sf(v * (1 + 1e-12), 3); // round half up (1.505e23 -> 1.51e23)

// ======================= CHECKS =======================
mrCheck('CaCO3', 'CaCO3', 100.1); mrCheck('NaOH', 'NaOH', 40.0); mrCheck('H2SO4', 'H2SO4', 98.1); mrCheck('H2O', 'H2O', 18.0);
mrCheck('NaCl', 'NaCl', 58.5); mrCheck('CuSO4.5H2O', 'CuSO4.5H2O', 249.6); mrCheck('Ca(OH)2', 'Ca(OH)2', 74.1); mrCheck('NaHCO3', 'NaHCO3', 84.0);
mrCheck('NH3', 'NH3', 17.0); mrCheck('MgO', 'MgO', 40.3); mrCheck('CO2', 'CO2', 44.0); mrCheck('MgSO4', 'MgSO4', 120.4); mrCheck('BaCl2', 'BaCl2', 208.3);
mrCheck('CuSO4', 'CuSO4', 159.6); mrCheck('Na2CO3', 'Na2CO3', 106.0); mrCheck('ZnSO4', 'ZnSO4', 161.5); mrCheck('C6H12O6', 'C6H12O6', 180.0); mrCheck('CaCl2', 'CaCl2', 111.1);
// the mole
near('Mg atoms 0.250 mol', s3(0.25 * NA), 1.51e23, 1e18);
near('CaCO3 10.0 g', s3(10.0 / 100.1), 0.0999, 1e-12);
near('NaOH 0.250 mol mass', 0.25 * 40.0, 10.0);
// practice moles
near('MT NaOH 4.00 g', 4.00 / 40.0, 0.100); near('MT H2SO4 0.0500 mol', s3(0.05 * 98.1), 4.91); near('MT M', 11.2 / 0.200, 56.0);
near('YT CuSO4.5H2O 25.0 g', s3(25.0 / 249.6), 0.100); near('YT Ca(OH)2 0.0150 mol', s3(0.015 * 74.1), 1.11);
near('YT water 1.00 kg', s3(1000 / 18.0), 55.6); near('YT M 84.0', 3.36 / 0.0400, 84.0);
// particles
near('H2O 0.500 mol molecules', s3(0.5 * NA), 3.01e23, 1e18); near('H2O 0.500 mol atoms', s3(1.5 * NA), 9.03e23, 1e18);
near('CaCl2 0.100 mol ions', s3(0.3 * NA), 1.81e23, 1e18); near('water 3.60 g mol', 3.60 / 18.0, 0.200);
near('water 3.60 g molecules', s3(0.2 * NA), 1.20e23, 1e18); near('water 3.60 g atoms', s3(0.6 * NA), 3.61e23, 1e18);
// recap 1
near('R1 NH3', 8.50 / 17.0, 0.500); near('R1 MgO mass', s3(0.125 * 40.3), 5.04); near('R1 CO2 molecules', s3(0.025 * NA), 1.51e22, 1e17);
// empirical formula helper: [[symbol, mass or %]] -> ratio list (divide by smallest)
const AR = require('./alevel_common').AR;
function ratio(list) { const n = list.map(([e, m]) => m / AR[e]); const mn = Math.min(...n); return n.map(v => v / mn); }
const near1 = (l, arr, exp, tol = 0.05) => { arr.forEach((v, i) => assert(Math.abs(v - exp[i]) < tol, `${l}: ${arr} vs ${exp}`)); calc(l, 1, 1); };
near1('glucose EF', ratio([['C', 40.0], ['H', 6.7], ['O', 53.3]]), [1, 2, 1]); calc('glucose n', 180.0 / Mr('CH2O'), 6);
near1('Fe2O3 step', ratio([['Fe', 70.0], ['O', 30.0]]), [1, 1.5]);
near1('MT CH3', ratio([['C', 2.4], ['H', 0.6]]), [1, 3]); calc('MT C2H6 n', 30.0 / Mr('CH3'), 2);
near1('MT C2H6O', ratio([['C', 52.2], ['H', 13.0], ['O', 34.8]]), [2, 6, 1]);
near1('YT CH2', ratio([['C', 85.7], ['H', 14.3]]), [1, 2]); calc('YT C4H8 n', 56.0 / Mr('CH2'), 4);
near1('YT Al2O3', ratio([['Al', 0.540], ['O', 0.480]]), [1, 1.5]);
near1('YT Na2SO4', ratio([['Na', 32.4], ['S', 22.6], ['O', 45.0]]), [2, 1, 4]);
near1('R2 C2H5', ratio([['C', 82.8], ['H', 17.2]]), [1, 2.5], 0.03); calc('R2 C4H10 n', 58.0 / Mr('C2H5'), 2);
near1('FQ SO3', ratio([['S', 40.0], ['O', 60.0]]), [1, 3]);
near1('HW KMnO4', ratio([['K', 24.7], ['Mn', 34.8], ['O', 40.5]]), [1, 1, 4], 0.02);
calc('benzene n', 78.0 / Mr('CH'), 6);
// hydrated salts: x from masses
const xOf = (mHyd, mAnh, Manh) => ((mHyd - mAnh) / 18.0) / (mAnh / Manh);
const PAG = { crucible: 15.21, withHyd: 17.67, after1: 16.47, after2: 16.41, after3: 16.41 };
near('PAG hydrated mass', r2(PAG.withHyd - PAG.crucible), 2.46); near('PAG anhydrous mass', r2(PAG.after3 - PAG.crucible), 1.20);
near('PAG water', r2(PAG.withHyd - PAG.after3), 1.26);
near('PAG n MgSO4', s3(1.20 / 120.4), 0.00997, 1e-12); near('PAG n H2O', 1.26 / 18.0, 0.0700, 1e-12);
near('PAG x', Math.round(xOf(2.46, 1.20, 120.4)), 7); assert(Math.abs(xOf(2.46, 1.20, 120.4) - 7.02) < 0.01);
near('PAG % uncertainty', r2(0.01 / 1.26 * 100), 0.79);
near('MT BaCl2 x', Math.round(xOf(2.44, 2.08, 208.3)), 2); assert(Math.abs(xOf(2.44, 2.08, 208.3) - 2.003) < 0.01);
near('YT CuSO4 x', Math.round(xOf(5.00, 3.20, 159.6)), 5); assert(Math.abs(xOf(5.00, 3.20, 159.6) - 4.99) < 0.01);
near('YT Na2CO3 % x', Math.round((62.9 / 18.0) / (37.1 / 106.0)), 10); assert(Math.abs((62.9 / 18.0) / (37.1 / 106.0) - 9.98) < 0.01);
near('YT % water in CuSO4.5H2O', r1(90.0 / 249.6 * 100), 36.1);
near('R3 ZnSO4 x', Math.round(xOf(2.87, 1.61, 161.5)), 7); assert(Math.abs(xOf(2.87, 1.61, 161.5) - 7.02) < 0.01);
near('FQ MgSO4 x', Math.round(xOf(4.93, 2.41, 120.4)), 7); assert(Math.abs(xOf(4.93, 2.41, 120.4) - 6.99) < 0.01);
near('FQ O atoms', s3(2.41 / 120.4 * 4 * NA), 4.82e22, 1e17);
near('HW CaCO3', s3(15.0 / 100.1), 0.150); near('HW Na2CO3 mass', s3(0.025 * 106.0), 2.65); near('HW NH3 atoms', s3(0.1 * 4 * NA), 2.41e23, 1e18);
function r2(x) { return Math.round(x * 100 + 1e-9) / 100; }

// ======================= local drawing =======================
function poly(s, pts, fill, edge, lw = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w: Math.max(...xs) - x0 || 0.01, h: Math.max(...ys) - y0 || 0.01, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), { close: true }],
    fill: fill ? { color: fill } : { type: 'none' }, line: edge ? { color: edge, width: lw } : { type: 'none' } });
}
function heap(s, cx, yb, w, h, fill, edge) { poly(s, [[cx - w / 2, yb], [cx - w * 0.3, yb - h * 0.75], [cx - w * 0.05, yb - h], [cx + w * 0.25, yb - h * 0.8], [cx + w / 2, yb]], fill, edge, 1); }
function dish(s, cx, yb, w) { poly(s, [[cx - w / 2, yb - 0.25], [cx + w / 2, yb - 0.25], [cx + w / 2 - 0.12, yb], [cx - w / 2 + 0.12, yb]], 'E8EEF5', '7D8899', 1.25); }
function bunsenRig(s, cx, top) {
  // crucible on pipeclay triangle on tripod, Bunsen burner below
  poly(s, [[cx - 0.42, top], [cx + 0.42, top], [cx + 0.3, top + 0.5], [cx - 0.3, top + 0.5]], 'F2F2F2', '6B7385', 1.5);
  heap(s, cx, top + 0.02, 0.6, 0.0001, null, null);
  poly(s, [[cx - 0.28, top + 0.08], [cx + 0.28, top + 0.08], [cx + 0.22, top + 0.32], [cx - 0.22, top + 0.32]], '5B9BD5', null);
  line(s, cx - 0.65, top + 0.42, cx + 0.65, top + 0.42, 'B5651D', 2.5);
  box(s, cx - 0.75, top + 0.42, 1.5, 0.06, '6B7385', '4A5262');
  line(s, cx - 0.7, top + 0.48, cx - 0.85, top + 1.95, '4A5262', 2.5); line(s, cx + 0.7, top + 0.48, cx + 0.85, top + 1.95, '4A5262', 2.5);
  s.addShape(SH.ISOSCELES_TRIANGLE, { x: cx - 0.16, y: top + 0.75, w: 0.32, h: 0.6, fill: { color: '5B8FE0' }, line: { color: '2F5DA8', width: 1 } });
  box(s, cx - 0.09, top + 1.35, 0.18, 0.55, '9AA3B0', '6B7385');
  box(s, cx - 0.35, top + 1.9, 0.7, 0.1, '6B7385', '4A5262');
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Moles and formulae', titleSize: 36,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'P', text: 'PAG 1: finding the formula of a hydrated salt by heating to constant mass' },
    { icon: 'B', text: 'Part B: gas volumes, pV = nRT, solutions, reacting quantities, yield and atom economy' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.3 Amount of substance, part A. Covers 2.1.3 (a) the mole, Avogadro constant and molar mass; (b)–(c) empirical and molecular formulae; (d) hydrated salts; (e)(i) amount from mass. Part B covers gas volume, pV = nRT, solutions, stoichiometry, percentage yield, atom economy and PAG 1 gas collection. Letters from memory: see SPEC_2_1_3_A.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.3 (a)', text: 'Explain **amount of substance**, the **mole** and the **Avogadro constant**.' },
  { code: '2.1.3 (a)', text: 'Use **molar mass** (g mol⁻¹) and **n = m ÷ M**.' },
  { code: '2.1.3 (a)', text: 'Calculate numbers of **particles**: molecules, atoms and ions.' },
  { code: '2.1.3 (b)', text: 'Explain **empirical** and **molecular** formulae.' },
  { code: '2.1.3 (c)', text: 'Calculate empirical and molecular formulae from **mass** or **% composition**.' },
  { code: '2.1.3 (d)', text: 'Use **anhydrous**, **hydrated** and **water of crystallisation**.' },
  { code: '2.1.3 (d)', text: 'Find the formula of a **hydrated salt** from experimental results.' },
  { code: 'PAG 1', text: 'Heat to **constant mass**; evaluate errors and **uncertainty**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.3 (a) amount of substance, mole, Avogadro constant, molar mass (molar gas volume in part B); (b) empirical and molecular formula; (c) calculations of empirical and molecular formulae; (d) anhydrous, hydrated, water of crystallisation and formula of a hydrated salt; (e)(i) calculations involving mass. Wording from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.3', [
  'Moles are the **core skill** of the whole course.',
  'Give answers to an appropriate number of **significant figures** (usually 3).',
  'Show your **working**: method marks are available.',
  'PAG 1 (moles determination) counts towards the **Practical Endorsement**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.1 • Mr', q: 'Calculate Mᵣ of **CaCO₃** (Ca 40.1, C 12.0, O 16.0).' },
  { from: '2.1.1 • Mr', q: 'Calculate Mᵣ of **CuSO₄•5H₂O** (Cu 63.5, S 32.1).' },
  { from: '2.1.2 • formulae', q: 'Write the formula of **magnesium sulfate**.' },
  { from: 'GCSE • maths', q: 'Write **602 000 000 000 000 000 000 000** in standard form.' },
  { from: 'GCSE • maths', q: 'Round **0.099 900** to 3 significant figures.' },
  { from: 'GCSE • moles', q: 'How many moles are in **36 g** of water (Mᵣ = 18)?' },
], { subtitle: 'Recall from 2.1.1, 2.1.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. 100.1.\n2. 249.6.\n3. MgSO₄.\n4. 6.02 × 10²³.\n5. 0.0999 (leading zeros are not significant).\n6. 2 mol.' }), 'Retrieval starter');

// ======================= 5 THE MOLE =======================
reg(D.contentSlide({
  title: 'The Mole and the Avogadro Constant',
  subtitle: 'Specification 2.1.3 (a)',
  tag: '2.1.3 (a)', caption: 'one mole of three different substances: same number of particles, different masses',
  draw: (s, p) => {
    [['carbon', '12.0 g', '6.02 × 10²³ atoms', '3C3C3C', '1A1A1A', 0.55], ['water', '18.0 g', '6.02 × 10²³ molecules', 'BFD9F2', '5B9BD5', 0.6], ['sodium chloride', '58.5 g', '6.02 × 10²³ formula units', 'FFFFFF', '9AA3B0', 0.85]].forEach(([n, m, k, f, e, h], i) => {
      const cx = 1.45 + i * 1.95;
      if (n === 'water') { box(s, cx - 0.45, 3.4 - h, 0.9, h, f, e, { lw: 1.25 }); line(s, cx - 0.5, 2.55, cx - 0.5, 3.45, '7D8899', 1.5); line(s, cx + 0.5, 2.55, cx + 0.5, 3.45, '7D8899', 1.5); line(s, cx - 0.5, 3.45, cx + 0.5, 3.45, '7D8899', 1.5); }
      else { dish(s, cx, 3.45, 1.35); heap(s, cx, 3.2, 1.0, h, f, e); }
      label(s, cx - 0.95, 3.6, 1.9, `**${n}**`, { size: 11.5, h: 0.3, color: C.ink });
      label(s, cx - 0.95, 3.9, 1.9, `**${m}**`, { size: 14, h: 0.35, color: C.blue });
      label(s, cx - 0.95, 4.25, 1.9, k, { size: 10, h: 0.5 });
    });
    box(s, 0.75, 1.5, 5.5, 0.6, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
    label(s, 0.75, 1.5, 5.5, '**1 mol = 6.02 × 10²³ particles**', { size: 15, h: 0.6, color: C.white });
    box(s, 0.75, 5.0, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'The mass of 1 mol, in grams, = Aᵣ or Mᵣ', { size: 12, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    '**Amount of substance**, symbol **n**, is measured in **moles** (mol).',
    'One **mole** contains the same number of particles as there are atoms in exactly **12 g of carbon-12**.',
    'That number is the **Avogadro constant**, **Nᴀ = 6.02 × 10²³ mol⁻¹**.',
    'number of particles = **n × Nᴀ**',
  ],
  worked: { head: 'Worked example', q: 'How many atoms are in 0.250 mol of magnesium?',
    steps: [['Equation', 'particles = n × Nᴀ'], ['Substitute', '0.250 × 6.02 × 10²³'], ['Answer', '1.51 × 10²³ atoms (3 s.f.)']], size: 11 },
  workedH: 1.75,
  qc: 'Give the value **and units** of the Avogadro constant.',
  notes: 'QUICK CHECK ANSWER: 6.02 × 10²³ mol⁻¹.\nSpec 2.1.3 (a)(i)–(iii). 0.250 × 6.02 × 10²³ = 1.505 × 10²³ → 1.51 × 10²³ (checked).',
}), '2.1.3 (a) The mole');

// ======================= 6 MOLAR MASS =======================
reg(D.contentSlide({
  title: 'Molar Mass and n = m ÷ M',
  subtitle: 'Specification 2.1.3 (a) and (e)',
  tag: '2.1.3 (a)', caption: 'cover the quantity you want: the triangle shows the calculation',
  draw: (s, p) => {
    const tx = 1.6, ty = 1.7, tw = 3.8, th = 2.9;
    s.addShape(SH.ISOSCELES_TRIANGLE, { x: tx, y: ty, w: tw, h: th, fill: { color: 'EFE7FA' }, line: { color: C.blue, width: 2.5 } });
    line(s, tx + tw * 0.2, ty + th * 0.58, tx + tw * 0.8, ty + th * 0.58, C.blue, 2.5);
    line(s, tx + tw / 2, ty + th * 0.58, tx + tw / 2, ty + th, C.blue, 2.5);
    label(s, tx + tw / 2 - 0.8, ty + th * 0.3, 1.6, '**m**', { size: 26, color: C.ink, h: 0.5 });
    label(s, tx + tw * 0.12, ty + th * 0.68, 1.5, '**n**', { size: 26, color: C.ink, h: 0.5 });
    label(s, tx + tw * 0.52, ty + th * 0.68, 1.5, '**M**', { size: 26, color: C.ink, h: 0.5 });
    label(s, 0.8, 4.8, 5.4, 'm = mass (g)    n = amount (mol)    M = molar mass (g mol⁻¹)', { size: 11.5, h: 0.35 });
    label(s, 0.8, 5.2, 5.4, '**n = m ÷ M**      **m = n × M**      **M = m ÷ n**', { size: 13, h: 0.4, color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Molar mass, M**: the mass per mole of a substance, in **g mol⁻¹**.',
    'It has the same number as Aᵣ or Mᵣ: M(CaCO₃) = **100.1 g mol⁻¹**.',
    'Keep units in your working; give answers to **3 significant figures** unless told otherwise.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the amount, in mol, in 10.0 g of CaCO₃.',
    steps: [['M', '40.1 + 12.0 + 48.0 = 100.1 g mol⁻¹'], ['n = m ÷ M', '10.0 ÷ 100.1'], ['Answer', '0.0999 mol (3 s.f.)']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the mass of 0.250 mol of sodium hydroxide, NaOH.',
  notes: 'QUICK CHECK ANSWER: 0.250 × 40.0 = 10.0 g.\nSpec 2.1.3 (a)(iv) molar mass; (e)(i) calculations involving mass. Values checked in the build script.',
}), '2.1.3 (a) Molar mass');

// ======================= 7 PRACTICE MOLES =======================
{
  const s = D.contentHeader('Practice: Moles, Mass and Molar Mass', 'Specification 2.1.3 (e) • give answers to 3 significant figures', { tag: '2.1.3 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['n in 4.00 g NaOH', '4.00 ÷ 40.0 = **0.100 mol**'], ['m of 0.0500 mol H₂SO₄', '0.0500 × 98.1 = **4.91 g**'], ['M if 0.200 mol = 11.2 g', '11.2 ÷ 0.200 = **56.0 g mol⁻¹**'], ['Answer', 'choose n = m ÷ M, m = n × M or M = m ÷ n']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Amount in 25.0 g of CuSO₄•5H₂O.',
    '**2** Mass of 0.0150 mol of Ca(OH)₂.',
    '**3** Amount of water molecules in 1.00 kg of water.',
    '**4** 0.0400 mol of a compound has a mass of 3.36 g. Calculate M and suggest the compound: NaHCO₃ or Na₂CO₃?',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 3, why must 1.00 kg be changed to **1000 g** first?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 25.0 ÷ 249.6 = 0.100 mol. 2) 0.0150 × 74.1 = 1.11 g. 3) 1000 ÷ 18.0 = 55.6 mol. 4) 3.36 ÷ 0.0400 = 84.0 g mol⁻¹: NaHCO₃ (Na₂CO₃ is 106.0).\nQUICK CHECK: molar mass is in g mol⁻¹, so the mass must be in grams.\nAll checked in the build script.');
  reg(s, 'Practice: moles');
}

// ======================= 8 PARTICLES =======================
reg(D.contentSlide({
  title: 'Counting Molecules, Atoms and Ions',
  subtitle: 'Specification 2.1.3 (a)',
  tag: '2.1.3 (a)', caption: 'one mole of molecules can contain several moles of atoms or ions',
  draw: (s, p) => {
    const rows = [['1 mol H₂O', '1 mol molecules', '3 mol atoms (2 H + 1 O)'], ['1 mol CO₂', '1 mol molecules', '3 mol atoms'], ['1 mol CH₄', '1 mol molecules', '5 mol atoms'], ['1 mol CaCl₂', '1 mol formula units', '3 mol ions (1 Ca²⁺ + 2 Cl⁻)'], ['1 mol Al₂(SO₄)₃', '1 mol formula units', '5 mol ions (2 Al³⁺ + 3 SO₄²⁻)']];
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Amount'), HDR('Contains'), HDR('Which contain')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.6, w: 5.5, colW: [1.55, 1.65, 2.3], rowH: 0.5, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.9, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.9, 5.3, 'Read the question: **molecules**, **atoms** or **ions**?', { size: 12, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    'First find **n** of the substance; then multiply by the number of atoms or ions in **one formula**.',
    'Then × **Nᴀ** to get the number of particles.',
    '0.500 mol H₂O = **3.01 × 10²³ molecules** but **9.03 × 10²³ atoms**.',
  ],
  worked: { head: 'Worked example', q: 'How many atoms are in 3.60 g of water?',
    steps: [['n(H₂O)', '3.60 ÷ 18.0 = 0.200 mol'], ['Atoms', '0.200 × 3 = 0.600 mol atoms'], ['Answer', '0.600 × 6.02 × 10²³ = 3.61 × 10²³ atoms']], size: 11 },
  workedH: 1.75,
  qc: 'How many ions are in 0.100 mol of CaCl₂?',
  notes: 'QUICK CHECK ANSWER: 0.300 mol ions × 6.02 × 10²³ = 1.81 × 10²³ ions.\nAll values checked in the build script.',
}), '2.1.3 (a) Particles');

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.3 (a) and (e) • moles, mass and particles', [
  { q: 'State the value and units of the **Avogadro constant**.', marks: 1, ms: '6.02 × 10²³ mol⁻¹ (1).' },
  { q: 'Calculate the amount, in mol, in 8.50 g of ammonia, NH₃.', marks: 1, ms: '8.50 ÷ 17.0 = 0.500 mol (1).' },
  { q: 'Calculate the mass of 0.125 mol of magnesium oxide, MgO. Give your answer to 3 significant figures.', marks: 2, ms: 'M = 40.3 g mol⁻¹ (1); 0.125 × 40.3 = 5.04 g (1).' },
  { q: 'Calculate the number of molecules in 0.0250 mol of carbon dioxide.', marks: 2, ms: '0.0250 × 6.02 × 10²³ (1); = 1.51 × 10²² (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 EMPIRICAL AND MOLECULAR =======================
reg(D.contentSlide({
  title: 'Empirical and Molecular Formulae',
  subtitle: 'Specification 2.1.3 (b)',
  tag: '2.1.3 (b)', caption: 'divide the molecular formula by the largest common factor to get the empirical formula',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink }, align: 'center' } });
    const rows = [['glucose', 'C6H12O6', 'CH2O', 6], ['ethane', 'C2H6', 'CH3', 2], ['benzene', 'C6H6', 'CH', 6], ['butene', 'C4H8', 'CH2', 4], ['ethanoic acid', 'C2H4O2', 'CH2O', 2]];
    rows.forEach(([, m, e, k]) => { const a = parseF(m).atoms, b = parseF(e).atoms; Object.keys(a).forEach(x => assert.strictEqual(a[x], k * b[x], m)); calc('EF ' + m, 1, 1); });
    s.addTable([[HDR('Compound'), HDR('Molecular'), HDR('Empirical'), HDR('Factor')], ...rows.map(([n, m, e, k], i) => [n, fmtF(m), fmtF(e), '× ' + k].map((c2, j) => ({ text: c2, options: { bold: j === 1 || j === 2, align: j ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.6, w: 5.5, colW: [1.7, 1.45, 1.35, 1.0], rowH: 0.5, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.9, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.9, 5.3, 'Glucose and ethanoic acid have the **same** empirical formula, CH₂O.', { size: 11.5, h: 0.8 });
  },
  head: 'Definitions to learn',
  lines: [
    '**Empirical formula:** the **simplest whole-number ratio** of atoms of each element in a compound.',
    '**Molecular formula:** the **number and type of atoms** of each element in a molecule.',
    'Molecular formula = empirical formula × a **whole number**.',
    'Ionic compounds only have empirical formulae (e.g. NaCl): they have no molecules.',
  ],
  worked: { head: 'Worked example', q: 'Empirical formula CH₂O; Mᵣ = 180.0. Find the molecular formula.',
    steps: [['EF mass', '12.0 + 2.0 + 16.0 = 30.0'], ['Factor', '180.0 ÷ 30.0 = 6'], ['Answer', 'C₆H₁₂O₆']], size: 11 },
  workedH: 1.75,
  qc: 'Write the empirical formula of **C₈H₁₈**.',
  notes: 'QUICK CHECK ANSWER: C₄H₉.\nSpec 2.1.3 (b). Table ratios checked in the build script.',
}), '2.1.3 (b) Empirical and molecular');

// ======================= 11 CALCULATING EF =======================
reg(D.contentSlide({
  title: 'Calculating an Empirical Formula',
  subtitle: 'Specification 2.1.3 (c)',
  tag: '2.1.3 (c)', caption: 'a compound contains 40.0% C, 6.7% H and 53.3% O by mass',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink }, align: 'center' } });
    const r = ratio([['C', 40.0], ['H', 6.7], ['O', 53.3]]);
    const rows = [['', 'C', 'H', 'O'], ['% (or mass)', '40.0', '6.7', '53.3'], ['÷ Aᵣ', '40.0 ÷ 12.0 = 3.33', '6.7 ÷ 1.0 = 6.7', '53.3 ÷ 16.0 = 3.33'], ['÷ smallest', r[0].toFixed(2), r[1].toFixed(2), r[2].toFixed(2)], ['ratio', '1', '2', '1']];
    s.addTable(rows.map((row, i) => row.map((c2, j) => i === 0 ? HDR(c2) : { text: c2, options: { bold: j === 0 || i === 4, align: j ? 'center' : 'left', color: i === 4 ? C.blue : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })),
      { x: 0.75, y: 1.6, w: 5.5, colW: [1.3, 1.45, 1.3, 1.45], rowH: 0.5, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.35, 5.5, 0.6, C.white, C.green, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1.5 });
    label(s, 0.85, 4.35, 5.3, '**Empirical formula: CH₂O**', { size: 14, h: 0.6, color: C.ink });
    label(s, 0.8, 5.1, 5.4, 'Tip: a percentage table works because 100 g contains 40.0 g C, 6.7 g H, 53.3 g O.', { size: 10.5, italic: true, h: 0.5, color: C.grey });
  },
  head: 'Method',
  lines: [
    '**1** Write the **mass** or **%** of each element.',
    '**2** Divide each by its **Aᵣ** → relative amount in mol.',
    '**3** Divide by the **smallest** value.',
    '**4** If a value ends in **.5**, × 2; in **.33** or **.67**, × 3. Round only values very close to whole numbers.',
  ],
  worked: { head: 'Ratio is not whole', q: 'Iron oxide: 70.0% Fe and 30.0% O.',
    steps: [['÷ Aᵣ', 'Fe 70.0 ÷ 55.8 = 1.25; O 30.0 ÷ 16.0 = 1.88'], ['÷ smallest', 'Fe 1 : O 1.5'], ['Answer', '× 2 → Fe₂O₃']], size: 11 },
  workedH: 1.75,
  qc: 'A ratio comes out as 1 : 1.33. What should you multiply by?',
  notes: 'QUICK CHECK ANSWER: 3 (giving 3 : 4).\nSpec 2.1.3 (c): empirical formulae from composition by mass or percentage composition by mass. Ratios checked in the build script (glucose 1 : 2.01 : 1; iron oxide 1 : 1.49).',
}), '2.1.3 (c) Calculating EF');

// ======================= 12 PRACTICE EF =======================
{
  const s = D.contentHeader('Practice: Empirical and Molecular Formulae', 'Specification 2.1.3 (c) • show the ÷ Aᵣ and ÷ smallest steps', { tag: '2.1.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['2.4 g C, 0.6 g H; Mᵣ 30.0', 'C 0.20 : H 0.60 → **CH₃**; 30.0 ÷ 15.0 = 2 → **C₂H₆**'], ['52.2% C, 13.0% H, 34.8% O', 'C 4.35 : H 13.0 : O 2.18 → 2 : 6 : 1 → **C₂H₆O**'], ['Answer', 'divide by Aᵣ, then by the smallest; scale to whole numbers']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** 85.7% C, 14.3% H; Mᵣ = 56.0. Find the empirical and molecular formulae.',
    '**2** 0.540 g of aluminium combines with 0.480 g of oxygen.',
    '**3** 32.4% Na, 22.6% S, 45.0% O.',
    '**4** A hydrocarbon has empirical formula CH and M = 78.0 g mol⁻¹. Molecular formula?',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why can an empirical formula calculation never give a ratio like **CH₂.₄**?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) C 7.14 : H 14.3 → CH₂; 56.0 ÷ 14.0 = 4 → C₄H₈. 2) Al 0.0200 : O 0.0300 → 1 : 1.5 → Al₂O₃. 3) Na 1.41 : S 0.704 : O 2.81 → 2 : 1 : 4 → Na₂SO₄. 4) 78.0 ÷ 13.0 = 6 → C₆H₆.\nQUICK CHECK: atoms combine in whole numbers; scale up (× 5 gives C₅H₁₂).\nAll checked in the build script.');
  reg(s, 'Practice: EF');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.3 (b)–(c) • empirical and molecular formulae', [
  { q: 'Define the term **empirical formula**.', marks: 1, ms: 'The simplest whole-number ratio of atoms of each element in a compound (1).' },
  { q: 'Define the term **molecular formula**.', marks: 1, ms: 'The number and type of atoms of each element in a molecule (1).' },
  { q: 'A hydrocarbon contains 82.8% carbon by mass. Its Mᵣ is 58.0. Calculate its empirical and molecular formulae.', marks: 3, ms: 'C 82.8 ÷ 12.0 = 6.90; H 17.2 ÷ 1.0 = 17.2 (1); ratio 1 : 2.5 → C₂H₅ (1); 58.0 ÷ 29.0 = 2 → C₄H₁₀ (1).' },
  { q: 'Write the empirical formula of cyclohexane, C₆H₁₂.', marks: 1, ms: 'CH₂ (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 HYDRATED SALTS =======================
reg(D.contentSlide({
  title: 'Hydrated Salts and Water of Crystallisation',
  subtitle: 'Specification 2.1.3 (d)',
  tag: '2.1.3 (d)', caption: 'heating blue hydrated copper(II) sulfate gives white anhydrous copper(II) sulfate',
  draw: (s, p) => {
    dish(s, 1.75, 3.2, 1.6); heap(s, 1.75, 2.95, 1.2, 0.8, '2E7DD1', '1F5F99');
    label(s, 0.8, 3.35, 1.9, '**CuSO₄•5H₂O**', { size: 12, h: 0.3, color: C.ink }); label(s, 0.8, 3.65, 1.9, 'hydrated (blue)', { size: 10.5, h: 0.28 });
    arrow(s, 2.85, 2.6, 3.95, 2.6, C.red, 2.5); label(s, 2.85, 2.2, 1.1, '**heat**', { size: 11, color: C.red, h: 0.3 });
    dish(s, 5.05, 3.2, 1.6); heap(s, 5.05, 2.95, 1.2, 0.55, 'F7F7F7', '9AA3B0');
    label(s, 4.1, 3.35, 1.9, '**CuSO₄**', { size: 12, h: 0.3, color: C.ink }); label(s, 4.1, 3.65, 1.9, 'anhydrous (white)', { size: 10.5, h: 0.28 });
    [[4.7, 1.9], [5.0, 1.65], [5.3, 1.9]].forEach(([x, y]) => ball(s, x, y, 0.07, 'BFD9F2', '5B9BD5', 1));
    label(s, 4.3, 1.4, 1.6, '+ 5H₂O(g)', { size: 11, color: '1F5F99', h: 0.28, bold: true });
    box(s, 0.75, 4.3, 5.5, 1.35, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.35, 5.3, '% water in CuSO₄•5H₂O = (5 × 18.0) ÷ 249.6 × 100 = **36.1%**', { size: 11.5, h: 0.45 });
    label(s, 0.85, 4.85, 5.3, 'The • means the water is part of the crystal, not a separate substance.', { size: 10.5, italic: true, h: 0.6, color: C.grey });
  },
  head: 'Definitions to learn',
  lines: [
    '**Hydrated:** a crystalline compound containing **water molecules**.',
    '**Anhydrous:** a substance that contains **no water** molecules.',
    '**Water of crystallisation:** water molecules that form an essential part of the **crystalline structure** of a compound.',
    'The formula is written **salt•xH₂O**, e.g. MgSO₄•7H₂O.',
  ],
  worked: { head: 'From % composition', q: 'Na₂CO₃•xH₂O contains 62.9% water by mass. Find x.',
    steps: [['In 100 g', 'Na₂CO₃ 37.1 g; H₂O 62.9 g'], ['Moles', '37.1 ÷ 106.0 = 0.350; 62.9 ÷ 18.0 = 3.49'], ['Answer', 'ratio 1 : 9.98 → x = 10']], size: 11 },
  workedH: 1.75,
  qc: 'What colour change shows that water has been removed from hydrated copper(II) sulfate?',
  notes: 'QUICK CHECK ANSWER: blue to white.\nSpec 2.1.3 (d): anhydrous, hydrated, water of crystallisation; formula of a hydrated salt from percentage composition, mass composition or experimental results. Values checked in the build script.',
}), '2.1.3 (d) Hydrated salts');

// ======================= 15 PAG 1 METHOD =======================
reg(D.contentSlide({
  title: 'PAG 1: Finding x in MgSO₄•xH₂O',
  subtitle: 'Specification 2.1.3 (d) • heating to constant mass', pag: 1,
  tag: 'PAG 1', caption: 'crucible with lid off, on a pipeclay triangle; heat, cool and weigh',
  draw: (s, p) => {
    bunsenRig(s, 2.0, 2.0);
    label(s, 2.85, 1.8, 2.0, 'crucible + salt', { size: 10.5, bold: true, align: 'left', h: 0.3 });
    line(s, 2.45, 2.2, 2.85, 1.95, C.ink, 1);
    label(s, 3.0, 2.35, 2.2, 'pipeclay triangle', { size: 10.5, bold: true, align: 'left', h: 0.3 }); line(s, 2.55, 2.45, 2.98, 2.5, C.ink, 1);
    label(s, 3.0, 3.1, 1.6, 'tripod', { size: 10.5, bold: true, align: 'left', h: 0.3 }); line(s, 2.75, 3.3, 2.98, 3.25, C.ink, 1);
    label(s, 1.2, 4.05, 1.6, 'Bunsen burner', { size: 10.5, bold: true, h: 0.3 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['crucible (empty)', `${PAG.crucible.toFixed(2)} g`], ['crucible + hydrated salt', `${PAG.withHyd.toFixed(2)} g`], ['after heating 1', `${PAG.after1.toFixed(2)} g`], ['after heating 2', `${PAG.after2.toFixed(2)} g`], ['after heating 3', `${PAG.after3.toFixed(2)} g`]];
    s.addTable([[HDR('Measurement'), HDR('Mass')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { align: j ? 'center' : 'left', bold: i >= 3 && j === 1, color: i >= 3 && j === 1 ? C.green : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 4.1, y: 2.75, w: 2.3, colW: [1.5, 0.8], rowH: 0.38, fontFace: 'Calibri', fontSize: 9.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.75, 5.5, 5.6, 'Results 2 and 3 agree: **constant mass** reached', { size: 11, h: 0.35, color: C.green });
  },
  head: 'Method',
  lines: [
    '**1** Weigh an empty crucible. Add about 2.5 g of hydrated salt and **reweigh**.',
    '**2** Heat **gently** at first (to stop spitting), then strongly for a few minutes.',
    '**3** Cool (in a desiccator if available) and **reweigh**.',
    '**4** Repeat heating, cooling and weighing until two masses **agree**: **heat to constant mass**.',
  ],
  worked: { head: 'Calculate x', q: 'Use the results table.',
    steps: [['Masses', 'hydrated 2.46 g; anhydrous 1.20 g; water 1.26 g'], ['Moles', 'MgSO₄ 1.20 ÷ 120.4 = 0.00997; H₂O 1.26 ÷ 18.0 = 0.0700'], ['Answer', '0.0700 ÷ 0.00997 = 7.02 → x = 7']], size: 11 },
  workedH: 1.95,
  qc: 'Why is the crucible heated **gently** at first?',
  notes: 'QUICK CHECK ANSWER: to stop the salt spitting out of the crucible (loss of solid would make the water mass seem too large).\nPAG 1 (moles determination) includes finding the water of crystallisation in a hydrated salt (PAG sub-numbering not confirmed). Results are illustrative and checked in the build script. Safety: eye protection; crucible and tripod stay hot; use tongs.',
}), 'PAG 1 method');

// ======================= 16 PAG 1 EVALUATION =======================
{
  const s = D.contentHeader('PAG 1: Errors and Uncertainty', 'Specification 2.1.3 (d) and Module 1 practical skills', { tag: 'PAG 1', pag: 1 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [['Not all the water removed (not heated to constant mass)', 'water mass too **small**', 'x too **low**'], ['Solid spits out of the crucible', 'mass lost seems too **large**', 'x too **high**'], ['Anhydrous salt decomposes on strong heating (e.g. CuSO₄ → CuO + SO₃)', 'mass lost too **large**', 'x too **high**'], ['Anhydrous salt absorbs water from the air while cooling', 'final mass too **large**', 'x too **low**']];
  s.addTable([[HDR('Problem'), HDR('Effect on masses'), HDR('Effect on x')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2.replace(/\*\*/g, ''), options: { bold: j === 2, color: j === 2 ? (c2.includes('high') ? C.red : C.blue) : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.3, w: 12.43, colW: [6.4, 3.4, 2.63], rowH: 0.5, fontFace: 'Calibri', fontSize: 12.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.workedSteps(s, 0.45, 4.0, 6.1, 2.25, 'Percentage uncertainty', 'Balance reads to ±0.005 g. The water mass (1.26 g) comes from two readings.', [['Uncertainty', '2 × 0.005 = ±0.01 g'], ['Answer', '0.01 ÷ 1.26 × 100 = 0.79%']], { size: 12.5 });
  D.card(s, 6.8, 4.0, 6.08, 2.25, 'Improvements', ['Heat to **constant mass**.', 'Cool in a **desiccator** with the lid on.', 'Use a **larger mass** of salt to reduce the % uncertainty.'], { size: 13, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Explain why using a larger mass of hydrated salt reduces the percentage uncertainty.');
  D.notes(s, 'QUICK CHECK ANSWER: the absolute uncertainty of the balance stays the same (±0.01 g), so it is a smaller fraction of a larger mass.\nModule 1 skills: percentage uncertainty = uncertainty ÷ measured value × 100; a value found by difference uses two readings. Checked in the build script.');
  reg(s, 'PAG 1 evaluation');
}

// ======================= 17 PRACTICE HYDRATED =======================
{
  const s = D.contentHeader('Practice: Formulae of Hydrated Salts', 'Specification 2.1.3 (d) • x = mol of water ÷ mol of anhydrous salt', { tag: '2.1.3 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '2.44 g of BaCl₂•xH₂O is heated to constant mass, leaving 2.08 g of anhydrous BaCl₂.',
    [['Water', '2.44 − 2.08 = 0.36 g'], ['Moles', 'BaCl₂ 2.08 ÷ 208.3 = 0.00999; H₂O 0.36 ÷ 18.0 = 0.0200'], ['Ratio', '0.0200 ÷ 0.00999 = 2.00'], ['Answer', 'x = 2: BaCl₂•2H₂O']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** 5.00 g of CuSO₄•xH₂O gives 3.20 g of anhydrous CuSO₄. Find x.',
    '**2** ZnSO₄•xH₂O: 2.87 g gives 1.61 g of anhydrous ZnSO₄. Find x.',
    '**3** Calculate the percentage of water by mass in CuSO₄•5H₂O.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'A student gets x = 6.4 for a salt that should be MgSO₄•7H₂O. Suggest **one** reason.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) water 1.80 g = 0.100 mol; CuSO₄ 3.20 ÷ 159.6 = 0.0201 mol; ratio 4.99 → x = 5. 2) water 1.26 g = 0.0700 mol; ZnSO₄ 1.61 ÷ 161.5 = 0.00997; ratio 7.02 → x = 7. 3) 90.0 ÷ 249.6 × 100 = 36.1%.\nQUICK CHECK: not all the water removed / not heated to constant mass / anhydrous salt absorbed water while cooling.\nAll checked in the build script.');
  reg(s, 'Practice: hydrated salts');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.3 (d) • hydrated salts and PAG 1', [
  { q: 'What is meant by **water of crystallisation**?', marks: 1, ms: 'Water molecules that form part of the crystalline structure of a compound (1).' },
  { q: '2.87 g of ZnSO₄•xH₂O is heated to constant mass, leaving 1.61 g of ZnSO₄ (M = 161.5 g mol⁻¹). Calculate x.', marks: 3, ms: 'Water 1.26 g → 0.0700 mol (1); ZnSO₄ 1.61 ÷ 161.5 = 0.00997 mol (1); x = 7 (1).' },
  { q: 'Explain why the salt is **heated to constant mass**.', marks: 2, ms: 'To make sure all the water of crystallisation has been removed (1); heat, cool and weigh repeatedly until two masses agree (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Amount of substance', 'Quantity measured in moles; symbol n.'],
  ['Mole', 'Amount containing 6.02 × 10²³ particles.'],
  ['Avogadro constant, Nᴀ', '6.02 × 10²³ mol⁻¹.'],
  ['Molar mass, M', 'Mass per mole, g mol⁻¹.'],
  ['n = m ÷ M', 'Amount from mass and molar mass.'],
  ['Particles', 'Number = n × Nᴀ.'],
  ['Formula unit', 'The simplest unit of an ionic compound, e.g. NaCl.'],
  ['Significant figures', 'Usually give answers to 3 s.f.'],
  ['Empirical formula', 'Simplest whole-number ratio of atoms of each element.'],
  ['Molecular formula', 'Number and type of atoms of each element in a molecule.'],
  ['Hydrated', 'Crystalline compound containing water.'],
  ['Anhydrous', 'Contains no water.'],
  ['Water of crystallisation', 'Water that is part of the crystal structure.'],
  ['Constant mass', 'Heat, cool, weigh until two masses agree.'],
  ['Desiccator', 'Dry container for cooling without absorbing water.'],
  ['% uncertainty', 'Uncertainty ÷ measured value × 100.'],
], { notes: 'Cover-and-recall. Definitions to learn word for word: mole / Avogadro constant, molar mass, empirical formula, molecular formula, water of crystallisation.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Epsom salts are hydrated magnesium sulfate, MgSO₄•xH₂O.', [
  { l: 'a', q: 'Calculate the molar mass of anhydrous MgSO₄.', marks: 1, ms: '24.3 + 32.1 + 4 × 16.0 = 120.4 g mol⁻¹ (1).' },
  { l: 'b', q: 'A student heats 4.93 g of MgSO₄•xH₂O to constant mass. 2.41 g of MgSO₄ remains. Calculate x.', marks: 3, ms: 'Water 2.52 g → 0.140 mol (1); MgSO₄ 2.41 ÷ 120.4 = 0.0200 mol (1); x = 7 (1).' },
  { l: 'c', q: 'Explain how the student would know constant mass had been reached.', marks: 2, ms: 'Heat, cool and reweigh repeatedly (1); until two consecutive masses are the same / agree (1).' },
  { l: 'd', q: 'Suggest one reason why the student’s value of x could be too low.', marks: 1, ms: 'Not all the water removed / salt absorbed water while cooling (1).' },
  { l: 'e', q: 'Calculate the number of oxygen atoms in 2.41 g of anhydrous MgSO₄.', marks: 2, ms: '0.0200 mol × 4 = 0.0801 mol O (1); × 6.02 × 10²³ = 4.82 × 10²² (1).' },
  { l: 'f', q: 'An oxide of sulfur contains 40.0% sulfur by mass. Calculate its empirical formula.', marks: 2, ms: 'S 40.0 ÷ 32.1 = 1.25; O 60.0 ÷ 16.0 = 3.75 (1); SO₃ (1).' },
  { l: 'g', q: 'State what is meant by **molar mass**, with its units.', marks: 1, ms: 'The mass per mole of a substance, g mol⁻¹ (1).' },
  { l: 'h', q: 'A hydrocarbon has empirical formula CH and molar mass 78.0 g mol⁻¹. Give its molecular formula.', marks: 1, ms: 'C₆H₆ (1).' },
], 13, { subtitle: 'Specification 2.1.3 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Calculate the amount, in mol, in 15.0 g of calcium carbonate.', marks: 2, ms: 'M = 100.1 g mol⁻¹ (1); 0.150 mol (1).' },
  { n: '2', q: 'Calculate the mass of 0.0250 mol of sodium carbonate, Na₂CO₃.', marks: 2, ms: 'M = 106.0 (1); 2.65 g (1).' },
  { n: '3', q: 'Calculate the number of atoms in 0.100 mol of ammonia, NH₃.', marks: 2, ms: '0.400 mol of atoms (1); 2.41 × 10²³ (1).' },
  { n: '4', q: 'A compound contains 24.7% K, 34.8% Mn and 40.5% O by mass. Calculate its empirical formula.', marks: 3, ms: 'K 0.632, Mn 0.634, O 2.53 (1); ratio 1 : 1 : 4 (1); KMnO₄ (1).' },
  { n: '5', q: 'Na₂CO₃•xH₂O contains 62.9% water by mass. Calculate x.', marks: 2, ms: 'Na₂CO₃ 0.350 mol; H₂O 3.49 mol (1); x = 10 (1).' },
  { n: '6', q: '**Extended response.** Describe how you would find the value of x in hydrated copper(II) sulfate, CuSO₄•xH₂O, by heating. Include the measurements you would take, how you would calculate x, and how you would make the result as accurate as possible.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Weigh an empty crucible; add hydrated salt and reweigh.',
    'Heat gently then strongly; blue solid turns white.',
    'Cool and reweigh; repeat until constant mass.',
    'Mass of water = hydrated − anhydrous; convert both to moles (water ÷ 18.0; CuSO₄ ÷ 159.6).',
    'x = mol of water ÷ mol of CuSO₄, to the nearest whole number.',
    'Accuracy: heat to constant mass; avoid spitting (gentle heating); cool in a desiccator; do not overheat (CuSO₄ decomposes); use a larger mass to reduce % uncertainty.',
  ], 'Level 3 answers give a logical method with all three masses, a correct calculation route AND at least two justified improvements.');
}
D.homework('Answer every question. Show your working. Give answers to 3 significant figures.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6);
assert(D.slideNo >= 20 && D.slideNo <= 30, 'slide count ' + D.slideNo);
void arrow; void r1;
D.save(path.join(__dirname, 'OCR_H432_2.1.3_A_MolesFormulae.pptx')).then(() => { console.log(SLIDES.join('\n')); });
