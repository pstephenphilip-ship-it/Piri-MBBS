// build_2_1_3_B.js — OCR A Level Chemistry A (H432) 2.1.3 Amount of substance, part B:
// molar gas volume, pV = nRT, solutions, reacting quantities, PAG 1 gas collection, percentage yield, atom economy.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_3_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, Mr, mrCheck, eq, EQ, EQLIST, draw } = require('./alevel_common');
const { sf } = T;

const DECK = {
  code: '2.1.3 B',
  title: 'Amount of substance: gases, solutions and yield',
  subtitle: 'Molar gas volume, pV = nRT, concentrations, reacting quantities, percentage yield and atom economy',
  specRange: '2.1.3 (a)(v), (e)–(j)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['24.0 dm³ mol⁻¹', 'pV = nRT', 'mol dm⁻³', 'Reacting quantities', '% yield', 'Atom economy'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const R = CONST.R;
const s3 = v => sf(v * (1 + 1e-12), 3);
const near = (l, v, e, tol = 1e-9) => calc(l, v, e, Math.max(tol, Math.abs(e) * 1e-9));
const r1 = x => Math.round(x * 10 + 1e-9) / 10;

// ======================= CHECKS =======================
['CaCO3', 'CaO', 'MgO', 'MgCl2', 'NaOH', 'NaCl', 'H2SO4', 'Na2CO3', 'Fe2O3', 'MgCO3', 'CuSO4.5H2O', 'C2H5OH', 'C6H12O6'].forEach(f => calc('Mr ' + f, Mr(f) > 0 ? 1 : 0, 1));
mrCheck('CaCO3', 'CaCO3', 100.1); mrCheck('CaO', 'CaO', 56.1); mrCheck('MgO', 'MgO', 40.3); mrCheck('MgCl2', 'MgCl2', 95.3); mrCheck('Na2CO3', 'Na2CO3', 106.0);
mrCheck('MgCO3', 'MgCO3', 84.3); mrCheck('CO2', 'CO2', 44.0); mrCheck('C2H5OH', 'C2H5OH', 46.0);
// equations
eq('CaCO3 heat', [[1, 'CaCO3', 's']], [[1, 'CaO', 's'], [1, 'CO2', 'g']]);
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('Mg O2', [[2, 'Mg', 's'], [1, 'O2', 'g']], [[2, 'MgO', 's']]);
eq('Fe2O3 CO', [[1, 'Fe2O3', 's'], [3, 'CO', 'g']], [[2, 'Fe', 'l'], [3, 'CO2', 'g']]);
eq('CaCO3 HCl', [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('MgCO3 HCl', [[1, 'MgCO3', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('NaOH H2SO4', [[2, 'NaOH', 'aq'], [1, 'H2SO4', 'aq']], [[1, 'Na2SO4', 'aq'], [2, 'H2O', 'l']]);
eq('Zn HCl', [[1, 'Zn', 's'], [2, 'HCl', 'aq']], [[1, 'ZnCl2', 'aq'], [1, 'H2', 'g']]);
eq('Na2CO3 HCl', [[1, 'Na2CO3', 's'], [2, 'HCl', 'aq']], [[2, 'NaCl', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('hydration', [[1, 'C2H4', 'g'], [1, 'H2O', 'g']], [[1, 'C2H5OH', 'g']]);
eq('fermentation', [[1, 'C6H12O6', 'aq']], [[2, 'C2H5OH', 'aq'], [2, 'CO2', 'g']]);
eq('steam reforming', [[1, 'CH4', 'g'], [1, 'H2O', 'g']], [[1, 'CO', 'g'], [3, 'H2', 'g']]);
// molar gas volume
near('He 1 mol', 1 * 24.0, 24.0); near('RTP 0.150 mol O2', s3(0.15 * 24.0), 3.60); near('RTP 600 cm3', 600 / 24000, 0.0250);
near('RTP 2.40 dm3', 2.40 / 24.0, 0.100); near('HW 0.0450 mol cm3', 0.045 * 24000, 1080);
// pV = nRT
const V = (n, T, p) => n * R * T / p; const N = (p, Vm3, T) => p * Vm3 / (R * T);
near('WE V 0.0500 mol 100 kPa 298 K (dm3)', s3(V(0.05, 298, 1e5) * 1000), 1.24);
const nVol = N(101000, 95.0e-6, 373); near('MT n volatile', s3(nVol), 0.00309, 1e-12); near('MT M volatile', s3(0.250 / nVol), 80.8);
near('YT V 0.0350 mol (cm3)', s3(V(0.035, 300, 150000) * 1e6), 582);
near('YT T', s3(101000 * 0.005 / (0.2 * R)), 304);
const nProp = N(1e5, 250e-6, 300); near('YT M 44', s3(0.441 / nProp), 44.0);
near('R1 V cm3', s3(V(0.02, 298, 101000) * 1e6), 491);
const nHW = N(1e5, 0.5e-3, 298); near('HW M', s3(0.640 / nHW), 31.7);
// solutions
near('WE n 25.0 cm3 0.100', 0.0250 * 0.100, 0.00250); near('WE NaOH mass 250 cm3 0.200', 0.25 * 0.2 * 40.0, 2.00);
near('MT c', 0.0250 / 0.250, 0.100); near('MT n 18.5 cm3', s3(0.0185 * 0.150), 0.00278, 1e-12); near('MT g dm3 NaCl', s3(0.5 * 58.5), 29.3);
near('YT CuSO4.5H2O mass', s3(0.1 * 0.2 * 249.6), 4.99); near('YT H2SO4 c', s3(4.90 / 98.1 / 0.5), 0.0999, 1e-12);
near('YT vol', 0.005 / 0.25 * 1000, 20.0); near('YT NaOH g->mol', 15.0 / 40.0, 0.375);
near('R2 n', 0.0225 * 0.2, 0.0045); near('R2 c', 2.00 / 40.0 / 0.25, 0.200); near('R2 g dm3', s3(0.05 * 98.1), 4.91);
near('HW n', 0.5 * 0.08, 0.0400);
// reacting quantities
const nCaCO3 = 25.0 / 100.1; near('WE CaO mass', s3(nCaCO3 * 56.1), 14.0);
near('WE H2 from Mg', 0.486 / 24.3 * 24.0, 0.480); near('WE Na2CO3 HCl vol', 0.530 / 106.0 * 2 / 0.100 * 1000, 100);
near('YT Fe mass', s3(10.0 / 159.6 * 2 * 55.8), 6.99); near('YT CO2 vol', s3(5.00 / 100.1 * 24.0), 1.20);
near('YT NaOH vol', 0.025 * 0.15 * 2 / 0.2 * 1000, 37.5); near('YT limiting H2', 0.05 / 2 * 24.0, 0.600);
assert(2.43 / 24.3 * 2 > 0.05); // HCl is limiting
near('R3 MgO', s3(1.215 / 24.3 * 40.3), 2.02); near('R3 CO2', s3(2.10 / 84.3 * 24.0), 0.598); assert(0.1 * 2 > 0.15);
near('HW NaCl', s3(10.6 / 106.0 * 2 * 58.5), 11.7);
// PAG 1 gas collection
const pag = { m: 0.0486, v: 47.5 };
const nH2 = pag.v / 24000; near('PAG n H2', s3(nH2), 0.00198, 1e-12); near('PAG Ar', s3(pag.m / nH2), 24.6);
near('PAG % error', s3((24.6 - 24.3) / 24.3 * 100), 1.23); near('PAG % unc syringe', s3(0.5 / 47.5 * 100), 1.05); near('PAG % unc mass', s3(0.001 / 0.0486 * 100), 2.06);
// yield and atom economy
const ae = (want, all) => want / all * 100;
near('WE yield', 11.2 / 14.0 * 100, 80.0);
near('AE CaO', r1(ae(Mr('CaO'), Mr('CaO') + Mr('CO2'))), 56.0);
near('AE hydration', ae(Mr('C2H5OH'), Mr('C2H5OH')), 100);
near('AE fermentation', r1(ae(2 * Mr('C2H5OH'), 2 * Mr('C2H5OH') + 2 * Mr('CO2'))), 51.1);
near('AE Fe', r1(ae(2 * 55.8, 2 * 55.8 + 3 * Mr('CO2'))), 45.8);
near('AE H2', r1(ae(3 * Mr('H2'), Mr('CO') + 3 * Mr('H2'))), 17.6);
const thMgO = 5.00 / 24.3 * 40.3; near('YT MgO theoretical', s3(thMgO), 8.29); near('YT MgO yield', s3(7.50 / thMgO * 100), 90.4);
near('R4 yield', 6.20 / 8.00 * 100, 77.5);
near('HW AE NaCl', r1(ae(2 * 58.5, 2 * 58.5 + 18.0 + 44.0)), 65.4);
// full question
const nMg = 0.360 / 24.3; near('FQ n Mg', s3(nMg), 0.0148, 1e-12); assert(2 * nMg < 0.05);
near('FQ V RTP cm3', s3(nMg * 24000), 356); near('FQ V pV=nRT cm3', s3(V(nMg, 308, 98000) * 1e6), 387);
const thMgCl2 = nMg * 95.3; near('FQ theoretical MgCl2', s3(thMgCl2), 1.41); near('FQ yield', s3(1.21 / thMgCl2 * 100), 85.7);
near('FQ AE', r1(ae(95.3, 95.3 + 2.0)), 97.9);

// ======================= local drawing =======================
function poly(s, pts, fill, edge, lw = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w: Math.max(...xs) - x0 || 0.01, h: Math.max(...ys) - y0 || 0.01, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), { close: true }],
    fill: fill ? { color: fill } : { type: 'none' }, line: edge ? { color: edge, width: lw } : { type: 'none' } });
}
const GLASS = 'EEF4FA', GL = '7D8899', LIQ = 'CFE3F5';
function flowBox(s, x, y, w, h, t, fill, edge) { box(s, x, y, w, h, fill, edge, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.25 }); label(s, x + 0.05, y, w - 0.1, t, { size: 11, h, color: C.ink }); }

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Gases, solutions and yield', titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'P', text: 'PAG 1: relative atomic mass of magnesium by collecting hydrogen' },
    { icon: 'A', text: 'Part A: the mole, molar mass, empirical formulae and hydrated salts' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.3 Amount of substance, part B: (a)(v) molar gas volume; (e)(ii)–(iii) gas volume, solution volume and concentration; (f) pV = nRT; (g) stoichiometry; (h) percentage yield and atom economy; (i) practical techniques (PAG 1); (j) sustainability and atom economy. Letters from memory: see SPEC_2_1_3_B.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.3 (a)(v)', text: 'Use the **molar gas volume**, 24.0 dm³ mol⁻¹ at RTP.' },
  { code: '2.1.3 (f)', text: 'Use the **ideal gas equation, pV = nRT**, converting units.' },
  { code: '2.1.3 (e)', text: 'Calculate **concentrations** in mol dm⁻³ and g dm⁻³.' },
  { code: '2.1.3 (g)', text: 'Use **reacting ratios** for masses, gas volumes and solutions.' },
  { code: '2.1.3 (g)', text: 'Identify the **limiting reagent**.' },
  { code: '2.1.3 (i) PAG 1', text: 'Find Aᵣ of magnesium by **gas collection**; evaluate errors.' },
  { code: '2.1.3 (h)', text: 'Calculate **percentage yield** and **atom economy**.' },
  { code: '2.1.3 (j)', text: 'Explain why a high **atom economy** helps **sustainability**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec letters from memory: (a)(v) molar gas volume; (e) calculations with mass, gas volume, solution volume and concentration; (f) pV = nRT; (g) stoichiometric relationships; (h) percentage yield and atom economy; (i) techniques for measuring mass, solution volumes and gas volumes; (j) sustainability benefits of high atom economy.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.3', [
  'Always **convert units** before using pV = nRT.',
  'Show the **mole ratio** step: it is often a marking point.',
  'Give answers to **3 significant figures** with **units**.',
  'These calculations underpin titrations (2.1.4) and every later physical chemistry topic.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.3 A • moles', q: 'Calculate the amount in **4.00 g** of NaOH.' },
  { from: '2.1.3 A • moles', q: 'Calculate the mass of **0.0500 mol** of CaCO₃.' },
  { from: '2.1.2 • equations', q: 'Balance: **Mg + HCl → MgCl₂ + H₂**' },
  { from: 'GCSE • units', q: 'How many **cm³** are in **1 dm³**?' },
  { from: 'GCSE • units', q: 'Convert **25 °C** to kelvin.' },
  { from: 'GCSE • yield', q: 'What does **percentage yield** compare?' },
], { subtitle: 'Recall from 2.1.2, 2.1.3 A and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. 0.100 mol.\n2. 5.01 g (5.005).\n3. Mg + 2HCl → MgCl₂ + H₂.\n4. 1000 cm³.\n5. 298 K.\n6. The actual mass of product obtained with the maximum (theoretical) mass.' }), 'Retrieval starter');
calc('retrieval CaCO3', s3(0.05 * 100.1), 5.01);

// ======================= 5 MOLAR GAS VOLUME =======================
reg(D.contentSlide({
  title: 'Molar Gas Volume',
  subtitle: 'Specification 2.1.3 (a)(v) and (e)(ii)',
  tag: '2.1.3 (a)', caption: 'one mole of any gas occupies the same volume at the same temperature and pressure',
  draw: (s, p) => {
    [['He', 'helium', '4.0 g'], ['O₂', 'oxygen', '32.0 g'], ['CO₂', 'carbon dioxide', '44.0 g']].forEach(([f, n, m], i) => {
      const cx = 1.5 + i * 1.95;
      ball(s, cx, 2.6, 0.72, 'E9E1F7', C.blue, 1.75);
      line(s, cx, 3.32, cx, 3.75, C.grey, 1.25);
      label(s, cx - 0.7, 2.35, 1.4, `**${f}**`, { size: 18, h: 0.45, color: C.ink });
      label(s, cx - 0.9, 3.85, 1.8, `**1 mol ${n}**`, { size: 10.5, h: 0.3 });
      label(s, cx - 0.9, 4.15, 1.8, `${m} • **24.0 dm³**`, { size: 10.5, h: 0.3, color: C.blue });
    });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**n = V ÷ 24.0** (V in dm³)    or    **n = V ÷ 24 000** (V in cm³)', { size: 12, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'At the same temperature and pressure, equal volumes of gases contain the **same number of molecules**.',
    '**Molar gas volume** = volume per mole of gas. At **RTP** it is **24.0 dm³ mol⁻¹**.',
    'RTP = room temperature and pressure: about **20 °C** and **101 kPa**.',
    'The mass of 1 mol differs, but the **volume** is the same.',
  ],
  worked: { head: 'Worked example', q: 'What volume does 0.150 mol of O₂ occupy at RTP?',
    steps: [['Equation', 'V = n × 24.0'], ['Substitute', '0.150 × 24.0'], ['Answer', '3.60 dm³ (3600 cm³)']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the amount of gas in **2.40 dm³** at RTP.',
  notes: 'QUICK CHECK ANSWER: 2.40 ÷ 24.0 = 0.100 mol.\nSpec 2.1.3 (a)(v) and (e)(ii). OCR gives 24.0 dm³ mol⁻¹ at RTP on the Data Sheet (believed).',
}), '2.1.3 (a) Molar gas volume');

// ======================= 6 pV = nRT =======================
reg(D.contentSlide({
  title: 'The Ideal Gas Equation, pV = nRT',
  subtitle: 'Specification 2.1.3 (f)',
  tag: '2.1.3 (f)', caption: 'convert every quantity to SI units before you substitute',
  draw: (s, p) => {
    box(s, 0.75, 1.55, 5.5, 0.75, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
    label(s, 0.75, 1.55, 5.5, '**pV = nRT**     R = 8.314 J mol⁻¹ K⁻¹', { size: 17, h: 0.75, color: C.white });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['p', 'pressure', 'Pa', 'kPa × 10³'], ['V', 'volume', 'm³', 'cm³ × 10⁻⁶; dm³ × 10⁻³'], ['n', 'amount', 'mol', '—'], ['T', 'temperature', 'K', '°C + 273']];
    s.addTable([[HDR('Symbol'), HDR('Quantity'), HDR('SI unit'), HDR('Convert from')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0 || j === 2, align: j === 3 ? 'left' : 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.5, w: 5.5, colW: [0.9, 1.3, 1.0, 2.3], rowH: 0.45, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Your answer for V comes out in **m³**: convert back (× 10⁶ for cm³).', { size: 11.5, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'The ideal gas equation links **pressure**, **volume**, **amount** and **temperature** of a gas.',
    'Rearrange first: **n = pV ÷ RT**, **V = nRT ÷ p**, **T = pV ÷ nR**.',
    'Combined with n = m ÷ M, it gives the **molar mass** of a volatile liquid or gas.',
  ],
  worked: { head: 'Worked example', q: 'Find the volume of 0.0500 mol of gas at 100 kPa and 25 °C.',
    steps: [['Units', 'p = 100 000 Pa; T = 298 K'], ['V = nRT ÷ p', '0.0500 × 8.314 × 298 ÷ 100 000 = 1.24 × 10⁻³ m³'], ['Answer', '1.24 dm³']], size: 11 },
  workedH: 1.75,
  qc: 'Convert **250 cm³** into m³.',
  notes: 'QUICK CHECK ANSWER: 2.50 × 10⁻⁴ m³.\nSpec 2.1.3 (f). R is given on the Data Sheet. Values checked in the build script (1.2388 × 10⁻³ m³ → 1.24 dm³).',
}), '2.1.3 (f) pV = nRT');

// ======================= 7 PRACTICE GASES =======================
{
  const s = D.contentHeader('Practice: Gas Calculations', 'Specification 2.1.3 (e)–(f) • R = 8.314 J mol⁻¹ K⁻¹ • RTP: 24.0 dm³ mol⁻¹', { tag: '2.1.3 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '0.250 g of a volatile liquid vaporises to give 95.0 cm³ of gas at 100 °C and 101 kPa. Find M.',
    [['Units', 'p = 101 000 Pa; V = 9.50 × 10⁻⁵ m³; T = 373 K'], ['n = pV ÷ RT', '101 000 × 9.50 × 10⁻⁵ ÷ (8.314 × 373) = 3.09 × 10⁻³ mol'], ['M = m ÷ n', '0.250 ÷ 3.09 × 10⁻³'], ['Answer', 'M = 80.8 g mol⁻¹']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate the amount of gas in 2.40 dm³ at RTP.',
    '**2** Calculate the volume, in cm³, of 0.0350 mol of gas at 150 kPa and 300 K.',
    '**3** 0.200 mol of gas occupies 5.00 dm³ at 101 kPa. Calculate the temperature.',
    '**4** 0.441 g of a gas occupies 250 cm³ at 300 K and 100 kPa. Calculate its molar mass.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 4, suggest a gas with this molar mass.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 0.100 mol. 2) V = 0.0350 × 8.314 × 300 ÷ 150 000 = 5.82 × 10⁻⁴ m³ = 582 cm³. 3) T = 101 000 × 5.00 × 10⁻³ ÷ (0.200 × 8.314) = 304 K. 4) n = 1.00 × 10⁵ × 2.50 × 10⁻⁴ ÷ (8.314 × 300) = 0.0100 mol; M = 44.0 g mol⁻¹.\nQUICK CHECK: carbon dioxide or propane (both 44.0).\nAll checked in the build script.');
  reg(s, 'Practice: gases');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.3 (a)(v), (f) • gas volumes', [
  { q: 'Calculate the volume, in dm³, of 0.150 mol of oxygen at RTP.', marks: 1, ms: '3.60 dm³ (1).' },
  { q: 'Calculate the amount of gas in 600 cm³ at RTP.', marks: 1, ms: '600 ÷ 24 000 = 0.0250 mol (1).' },
  { q: 'Calculate the volume, in cm³, of 0.0200 mol of gas at 101 kPa and 25 °C.', marks: 3, ms: 'T = 298 K and p = 101 000 Pa (1); V = 0.0200 × 8.314 × 298 ÷ 101 000 = 4.91 × 10⁻⁴ m³ (1); 491 cm³ (1).' },
  { q: 'State the units of p, V and T needed in pV = nRT.', marks: 1, ms: 'Pa, m³ and K (all three for 1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 SOLUTIONS =======================
reg(D.contentSlide({
  title: 'Concentration of Solutions',
  subtitle: 'Specification 2.1.3 (e)(iii)',
  tag: '2.1.3 (e)', caption: 'a 250 cm³ volumetric flask: make up to the mark for a standard solution',
  draw: (s, p) => {
    const cx = 2.0;
    poly(s, [[cx - 0.1, 1.55], [cx + 0.1, 1.55], [cx + 0.1, 3.0], [cx + 0.75, 3.55], [cx + 0.75, 4.75], [cx - 0.75, 4.75], [cx - 0.75, 3.55], [cx - 0.1, 3.0]], GLASS, GL, 1.5);
    poly(s, [[cx - 0.09, 2.3], [cx + 0.09, 2.3], [cx + 0.09, 3.0], [cx + 0.74, 3.55], [cx + 0.74, 4.74], [cx - 0.74, 4.74], [cx - 0.74, 3.55], [cx - 0.09, 3.0]], LIQ, null);
    line(s, cx - 0.2, 2.3, cx + 0.2, 2.3, C.red, 1.5); label(s, cx + 0.3, 2.15, 1.6, 'graduation mark', { size: 10, align: 'left', color: C.red, h: 0.3 });
    label(s, cx - 0.75, 4.85, 1.5, '**250 cm³**', { size: 11, h: 0.3 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Find'), HDR('Use')], ...[['n', 'c × V (dm³)'], ['c', 'n ÷ V (dm³)'], ['V (dm³)', 'n ÷ c'], ['g dm⁻³', 'mol dm⁻³ × M']].map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 3.55, y: 2.75, w: 2.7, colW: [1.0, 1.7], rowH: 0.4, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 3.55, 4.85, 2.7, 'cm³ ÷ 1000 = dm³', { size: 11, bold: true, color: C.blue, h: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    '**Concentration** = amount of solute per dm³ of solution: **mol dm⁻³**.',
    '**n = c × V**, with **V in dm³** (divide cm³ by 1000).',
    'Mass concentration in **g dm⁻³** = mol dm⁻³ × M.',
    '**Standard solution:** a solution of **known concentration**: weigh the solid, dissolve, transfer to a **volumetric flask** with rinsings, make up to the mark, invert to mix.',
  ],
  worked: { head: 'Worked example', q: 'Mass of NaOH needed for 250 cm³ of 0.200 mol dm⁻³ solution?',
    steps: [['n = c × V', '0.200 × 0.250 = 0.0500 mol'], ['m = n × M', '0.0500 × 40.0'], ['Answer', '2.00 g']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the amount of solute in **25.0 cm³** of **0.100 mol dm⁻³** HCl.',
  notes: 'QUICK CHECK ANSWER: 0.0250 × 0.100 = 2.50 × 10⁻³ mol.\nSpec 2.1.3 (e)(iii) and (i): techniques for volumes of solutions (standard solutions return in 2.1.4 titrations).',
}), '2.1.3 (e) Solutions');

// ======================= 10 PRACTICE SOLUTIONS =======================
{
  const s = D.contentHeader('Practice: Solution Calculations', 'Specification 2.1.3 (e)(iii) • convert cm³ to dm³ first', { tag: '2.1.3 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['c of 0.0250 mol in 250 cm³', '0.0250 ÷ 0.250 = **0.100 mol dm⁻³**'], ['n in 18.5 cm³ of 0.150', '0.0185 × 0.150 = **2.78 × 10⁻³ mol**'], ['0.500 mol dm⁻³ NaCl in g dm⁻³', '0.500 × 58.5 = **29.3 g dm⁻³**'], ['Answer', 'always state the units']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Mass of CuSO₄•5H₂O needed for 100 cm³ of 0.200 mol dm⁻³ solution.',
    '**2** Concentration of 4.90 g of H₂SO₄ dissolved to make 500 cm³.',
    '**3** Volume, in cm³, of 0.250 mol dm⁻³ solution containing 0.00500 mol.',
    '**4** Convert 15.0 g dm⁻³ NaOH into mol dm⁻³.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is a **volumetric flask** used, not a beaker, to make a standard solution?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 0.0200 mol × 249.6 = 4.99 g. 2) 0.0499 mol ÷ 0.500 = 0.0999 mol dm⁻³. 3) 0.00500 ÷ 0.250 = 0.0200 dm³ = 20.0 cm³. 4) 15.0 ÷ 40.0 = 0.375 mol dm⁻³.\nQUICK CHECK: it measures one volume very accurately (to the graduation mark), so the concentration is known accurately.\nAll checked in the build script.');
  reg(s, 'Practice: solutions');
}

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.3 (e)(iii) • solutions', [
  { q: 'Calculate the amount in 22.5 cm³ of 0.200 mol dm⁻³ sodium hydroxide.', marks: 1, ms: '4.50 × 10⁻³ mol (1).' },
  { q: '2.00 g of NaOH is dissolved to make 250 cm³ of solution. Calculate the concentration in mol dm⁻³.', marks: 2, ms: 'n = 0.0500 mol (1); 0.200 mol dm⁻³ (1).' },
  { q: 'Convert 0.0500 mol dm⁻³ H₂SO₄ into g dm⁻³.', marks: 1, ms: '0.0500 × 98.1 = 4.91 g dm⁻³ (1).' },
  { q: 'Describe how to make a standard solution from a weighed solid.', marks: 2, ms: 'Dissolve in (distilled) water in a beaker and transfer with rinsings to a volumetric flask (1); make up to the mark and invert to mix (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 REACTING QUANTITIES =======================
reg(D.contentSlide({
  title: 'Reacting Quantities: Use the Mole Ratio',
  subtitle: 'Specification 2.1.3 (g)',
  tag: '2.1.3 (g)', caption: 'every reacting-quantity calculation goes through moles',
  draw: (s, p) => {
    const y = 1.75;
    flowBox(s, 0.8, y, 1.5, 0.9, '**mass**, **gas volume** or **c × V** of A', 'F7D6D9', C.red);
    arrow(s, 2.3, y + 0.45, 2.6, y + 0.45, C.ink, 2);
    flowBox(s, 2.6, y, 1.2, 0.9, '**mol of A**', 'DCD0F1', C.blue);
    arrow(s, 3.8, y + 0.45, 4.1, y + 0.45, C.ink, 2); label(s, 3.55, y + 0.95, 0.8, 'ratio', { size: 10, bold: true, color: C.red, h: 0.26 });
    flowBox(s, 4.1, y, 1.2, 0.9, '**mol of B**', 'DCD0F1', C.blue);
    arrow(s, 5.3, y + 0.45, 5.55, y + 0.45, C.ink, 2);
    flowBox(s, 5.55, y - 0.1, 0.75, 1.1, '**m**, **V** or **c**', 'D9F0E3', C.green);
    box(s, 0.75, 3.25, 5.5, 2.4, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 3.35, 5.2, `**${EQ['CaCO3 heat']}**`, { size: 12.5, h: 0.35 });
    label(s, 0.9, 3.8, 5.2, 'Mass of CaO from **25.0 g** of CaCO₃?', { size: 11.5, h: 0.3, align: 'left' });
    label(s, 0.9, 4.2, 5.2, 'n(CaCO₃) = 25.0 ÷ 100.1 = 0.250 mol', { size: 11.5, h: 0.3, align: 'left' });
    label(s, 0.9, 4.55, 5.2, 'ratio 1 : 1 → n(CaO) = 0.250 mol', { size: 11.5, h: 0.3, align: 'left' });
    label(s, 0.9, 4.9, 5.2, 'm(CaO) = 0.250 × 56.1 = **14.0 g**', { size: 11.5, h: 0.3, align: 'left', color: C.red });
  },
  head: 'Method',
  lines: [
    '**1** Write the **balanced equation**.',
    '**2** Find **n** of the substance you know (mass, gas volume or solution).',
    '**3** Use the **mole ratio** from the equation.',
    '**4** Convert n of the unknown into **mass**, **volume** or **concentration**.',
    '**Limiting reagent:** the reactant that is used up first; it decides how much product forms. The other is **in excess**.',
  ],
  worked: { head: 'Gas example', q: 'Volume of H₂ at RTP from 0.486 g Mg with excess HCl?',
    steps: [['n(Mg)', '0.486 ÷ 24.3 = 0.0200 mol'], ['Ratio', 'Mg : H₂ = 1 : 1 → 0.0200 mol'], ['Answer', '0.0200 × 24.0 = 0.480 dm³']], size: 11 },
  workedH: 1.75,
  qc: 'Write the mole ratio of NaOH to H₂SO₄ in their neutralisation reaction.',
  notes: `QUICK CHECK ANSWER: 2 : 1 (${EQ['NaOH H2SO4']}).\nSpec 2.1.3 (g): use of stoichiometric relationships in calculations. Values checked in the build script (25.0 ÷ 100.1 = 0.24975 mol → 14.01 g).`,
}), '2.1.3 (g) Reacting quantities');

// ======================= 13 PRACTICE REACTING =======================
{
  const s = D.contentHeader('Practice: Reacting Quantities', 'Specification 2.1.3 (g) • including limiting reagents', { tag: '2.1.3 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `What volume of 0.100 mol dm⁻³ HCl reacts exactly with 0.530 g of Na₂CO₃?\n${EQ['Na2CO3 HCl']}`,
    [['n(Na₂CO₃)', '0.530 ÷ 106.0 = 0.00500 mol'], ['Ratio 1 : 2', 'n(HCl) = 0.0100 mol'], ['V = n ÷ c', '0.0100 ÷ 0.100 = 0.100 dm³'], ['Answer', '100 cm³']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Mass of iron from 10.0 g of Fe₂O₃: ${EQ['Fe2O3 CO']}`,
    '**2** Volume of CO₂ at RTP from 5.00 g of CaCO₃ with excess acid.',
    '**3** Volume of 0.200 mol dm⁻³ NaOH to neutralise 25.0 cm³ of 0.150 mol dm⁻³ H₂SO₄.',
    '**4** 2.43 g of Mg is added to 50.0 cm³ of 1.00 mol dm⁻³ HCl. Which is limiting? Volume of H₂ at RTP?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 4, how can you tell which reactant is **in excess**?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 0.0627 mol Fe₂O₃ → 0.125 mol Fe → 6.99 g. 2) 0.0500 mol → 1.20 dm³. 3) H₂SO₄ 3.75 × 10⁻³ mol → NaOH 7.50 × 10⁻³ mol → 37.5 cm³. 4) Mg 0.100 mol needs 0.200 mol HCl but only 0.0500 mol HCl: HCl is limiting; H₂ = 0.0250 mol = 0.600 dm³.\nQUICK CHECK: compare the amount available with the amount needed from the ratio: Mg needs more HCl than is present, so Mg is in excess.\nAll checked in the build script.');
  reg(s, 'Practice: reacting quantities');
}

// ======================= 14 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.3 (g) • reacting quantities', [
  { q: `Calculate the mass of MgO formed when 1.215 g of Mg burns completely. ${EQ['Mg O2']}`, marks: 2, ms: 'n(Mg) = 0.0500 mol = n(MgO) (1); 0.0500 × 40.3 = 2.02 g (1).' },
  { q: 'Calculate the volume of CO₂ at RTP formed when 2.10 g of MgCO₃ reacts with excess hydrochloric acid.', marks: 2, ms: 'n = 2.10 ÷ 84.3 = 0.0249 mol (1); × 24.0 = 0.598 dm³ (1).' },
  { q: '0.100 mol of Zn is added to 0.150 mol of HCl. Zn + 2HCl → ZnCl₂ + H₂. Identify the limiting reagent. Explain.', marks: 2, ms: 'HCl (1); 0.100 mol Zn needs 0.200 mol HCl but only 0.150 mol is present (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 15 PAG 1 GAS COLLECTION =======================
reg(D.contentSlide({
  title: 'PAG 1: Aᵣ of Magnesium by Gas Collection',
  subtitle: 'Specification 2.1.3 (i) • measuring a gas volume', pag: 1,
  tag: 'PAG 1', caption: 'magnesium reacts with excess hydrochloric acid; hydrogen is collected in a gas syringe',
  draw: (s, p) => {
    const fx = 1.55;
    poly(s, [[fx - 0.15, 2.4], [fx + 0.15, 2.4], [fx + 0.15, 3.0], [fx + 0.75, 4.35], [fx - 0.75, 4.35], [fx - 0.15, 3.0]], GLASS, GL, 1.5);
    poly(s, [[fx - 0.43, 3.65], [fx + 0.43, 3.65], [fx + 0.74, 4.34], [fx - 0.74, 4.34]], LIQ, null);
    box(s, fx - 0.25, 3.95, 0.4, 0.06, '9AA3B0', '6B7385');
    box(s, fx - 0.2, 2.2, 0.4, 0.25, '5A4A3A', '3A2A1A');
    line(s, fx, 2.2, fx, 1.85, GL, 2.5); line(s, fx, 1.85, 3.0, 1.85, GL, 2.5);
    box(s, 3.0, 1.62, 2.3, 0.46, GLASS, GL, { lw: 1.5 });
    for (let i = 1; i < 10; i++) line(s, 3.0 + i * 0.23, 1.62, 3.0 + i * 0.23, 1.72, GL, 0.75);
    box(s, 3.0, 1.66, 1.2, 0.38, 'E6F0FA', null);
    box(s, 4.2, 1.7, 0.12, 0.3, 'C9CDD3', '6B7385'); line(s, 4.32, 1.85, 5.7, 1.85, '6B7385', 2.5); box(s, 5.7, 1.65, 0.1, 0.4, 'C9CDD3', '6B7385');
    label(s, 3.0, 2.15, 2.3, '**gas syringe** (100 cm³)', { size: 10.5, h: 0.3 });
    label(s, 2.4, 3.0, 2.6, 'magnesium ribbon', { size: 10.5, bold: true, align: 'left', h: 0.3 }); line(s, 2.38, 3.15, fx + 0.15, 3.95, C.ink, 1);
    label(s, 2.4, 3.55, 2.6, 'excess HCl(aq)', { size: 10.5, bold: true, align: 'left', h: 0.3 }); line(s, 2.38, 3.7, fx + 0.45, 4.05, C.ink, 1);
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Result'), HDR('Value')], [{ text: 'mass of Mg' }, { text: `${pag.m} g` }], [{ text: 'volume of H₂ (RTP)' }, { text: `${pag.v} cm³` }]].map((r, i) => i ? r.map(c2 => ({ text: c2.text, options: { fill: { color: i % 2 ? C.white : C.cardBlue } } })) : r),
      { x: 0.8, y: 4.65, w: 3.0, colW: [1.8, 1.2], rowH: 0.3, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 4.0, 4.7, 2.3, `${EQ['Mg HCl']}`, { size: 9, h: 0.6, align: 'left' });
  },
  head: 'Method',
  lines: [
    '**1** Weigh a piece of clean magnesium ribbon (about 0.05 g) to 3 or 4 decimal places.',
    '**2** Add excess dilute HCl to a conical flask; connect a **gas syringe**.',
    '**3** Drop in the Mg and replace the bung **quickly**; wait until no more gas is collected.',
    '**4** Read the final gas volume; convert to moles: n = V ÷ 24 000.',
  ],
  worked: { head: 'Calculate Aᵣ', q: 'Use the results.',
    steps: [['n(H₂)', '47.5 ÷ 24 000 = 1.98 × 10⁻³ mol'], ['n(Mg)', 'ratio 1 : 1 → 1.98 × 10⁻³ mol'], ['Answer', 'Aᵣ = 0.0486 ÷ 1.98 × 10⁻³ = 24.6']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the hydrochloric acid be in **excess**?',
  notes: 'QUICK CHECK ANSWER: so that all the magnesium reacts and the volume of hydrogen depends only on the mass of Mg.\nPAG 1 moles determination (gas collection activity; sub-numbering not confirmed). Alternatives: inverted burette or measuring cylinder over water. Results illustrative and checked in the build script. Safety: eye protection; HCl is an irritant; hydrogen is flammable.',
}), 'PAG 1 gas collection');

// ======================= 16 PAG 1 EVALUATION =======================
{
  const s = D.contentHeader('PAG 1: Errors, Uncertainty and Accuracy', 'Specification 2.1.3 (i) and Module 1 practical skills', { tag: 'PAG 1', pag: 1 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [['Gas escapes before the bung is replaced', 'volume too small → n(Mg) too small', 'Aᵣ too high'], ['Mg ribbon has an oxide coating (MgO)', 'less Mg reacts → less H₂', 'Aᵣ too high'], ['Some H₂ dissolves in the acid', 'volume too small', 'Aᵣ too high'], ['Gas measured warmer than RTP', 'gas has expanded → volume too large', 'Aᵣ too low']];
  s.addTable([[HDR('Problem'), HDR('Effect'), HDR('Effect on Aᵣ')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 2, color: j === 2 ? (c2.includes('high') ? C.red : C.blue) : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.3, w: 12.43, colW: [5.2, 4.6, 2.63], rowH: 0.46, fontFace: 'Calibri', fontSize: 12.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.workedSteps(s, 0.45, 3.85, 6.1, 2.4, 'Uncertainty vs error', '', [['Syringe ±0.5 cm³', '0.5 ÷ 47.5 × 100 = 1.05%'], ['Mass ±0.001 g', '0.001 ÷ 0.0486 × 100 = 2.06%'], ['% error', '(24.6 − 24.3) ÷ 24.3 × 100 = 1.23%'], ['Answer', 'error < total uncertainty (3.11%): result is within uncertainty']], { size: 12.5 });
  D.card(s, 6.8, 3.85, 6.08, 2.4, 'Improvements', ['Clean the Mg with **emery paper** to remove the oxide.', 'Put the acid in a small tube inside the flask; **tip** to mix after the bung is in.', 'Use a **larger mass** of Mg (but stay within the syringe volume).'], { size: 13, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why might a larger mass of magnesium **not** be possible with a 100 cm³ gas syringe?');
  D.notes(s, 'QUICK CHECK ANSWER: more Mg makes more H₂; above about 0.1 g the hydrogen would exceed 100 cm³ (0.1 g → about 99 cm³ at RTP).\nModule 1 skills: percentage uncertainty; percentage error compared with the data-book value (24.3). Values checked in the build script.');
  reg(s, 'PAG 1 evaluation');
}
calc('Mg 0.1 g -> cm3', Math.round(0.1 / 24.3 * 24000), 99);

// ======================= 17 PERCENTAGE YIELD =======================
reg(D.contentSlide({
  title: 'Percentage Yield',
  subtitle: 'Specification 2.1.3 (h)(i)',
  tag: '2.1.3 (h)', caption: 'the theoretical yield comes from the reacting-quantities calculation',
  draw: (s, p) => {
    const bx = 1.2, bw = 1.4, base = 4.6;
    box(s, bx, base - 2.6, bw, 2.6, 'DCD0F1', C.blue, { lw: 1.5 }); label(s, bx, base - 2.6, bw, '**14.0 g**', { size: 14, h: 0.5, color: C.ink });
    label(s, bx - 0.2, base + 0.05, bw + 0.4, 'theoretical yield', { size: 11, bold: true, h: 0.3 });
    box(s, bx + 2.2, base - 2.08, bw, 2.08, 'D9F0E3', C.green, { lw: 1.5 }); label(s, bx + 2.2, base - 2.08, bw, '**11.2 g**', { size: 14, h: 0.5, color: C.ink });
    label(s, bx + 2.0, base + 0.05, bw + 0.4, 'actual yield', { size: 11, bold: true, h: 0.3 });
    line(s, 0.9, base, 5.6, base, C.ink, 1.5);
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, '**% yield = actual ÷ theoretical × 100 = 80.0%**', { size: 13, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**Theoretical yield:** the maximum mass of product, calculated from the equation.',
    '**Percentage yield = actual yield ÷ theoretical yield × 100**.',
    'Yields are below 100% because of: **incomplete reaction** (or a reversible reaction), **side reactions**, **loss** during transfer, filtration or purification.',
  ],
  worked: { head: 'Worked example', q: 'Heating 25.0 g of CaCO₃ gave 11.2 g of CaO. Find the % yield.',
    steps: [['Theoretical', '14.0 g (from slide 12)'], ['% yield', '11.2 ÷ 14.0 × 100'], ['Answer', '80.0%']], size: 11 },
  workedH: 1.75,
  qc: 'Give **two** reasons why the percentage yield of a reaction is less than 100%.',
  notes: 'QUICK CHECK ANSWER: any two: incomplete / reversible reaction; side reactions (by-products); product lost during transfer, filtration or purification (1 each).\nSpec 2.1.3 (h)(i).',
}), '2.1.3 (h) % yield');

// ======================= 18 ATOM ECONOMY =======================
reg(D.contentSlide({
  title: 'Atom Economy and Sustainability',
  subtitle: 'Specification 2.1.3 (h)(ii) and (j)',
  tag: '2.1.3 (h)', caption: 'atom economy of three reactions',
  draw: (s, p) => {
    const bars = [['ethene + steam → ethanol', 100], ['CaCO₃ → CaO + CO₂', 56.0], ['fermentation → ethanol', 51.1]];
    bars.forEach(([t, v], i) => {
      const y = 1.75 + i * 1.0;
      label(s, 0.8, y, 5.4, t, { size: 11, bold: true, align: 'left', h: 0.3 });
      box(s, 0.8, y + 0.32, 4.6 * v / 100, 0.42, v === 100 ? C.green : v > 55 ? C.orangeTab : C.red, null);
      label(s, 0.85 + 4.6 * v / 100, y + 0.32, 0.9, `**${v.toFixed(1)}%**`, { size: 12, align: 'left', h: 0.42 });
    });
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, 'Addition reactions have **100%** atom economy: there is only one product.', { size: 11.5, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    '**Atom economy = M of desired product ÷ sum of M of all products × 100** (use the equation coefficients).',
    'It measures how much of the reactants ends up in the **useful product**.',
    '**High atom economy** → less **waste**, fewer raw materials used, more **sustainable** and often cheaper.',
    'Atom economy is improved by finding a **use for by-products** (e.g. selling CO₂).',
  ],
  worked: { head: 'Worked example', q: `Atom economy for CaO: ${EQ['CaCO3 heat']}`,
    steps: [['Desired', 'CaO = 56.1'], ['All products', '56.1 + 44.0 = 100.1'], ['Answer', '56.1 ÷ 100.1 × 100 = 56.0%']], size: 11 },
  workedH: 1.75,
  qc: 'Why can a reaction have a **high percentage yield** but a **low atom economy**?',
  notes: `QUICK CHECK ANSWER: % yield measures how much of the possible product you actually obtain; atom economy depends only on the equation (how much of the products is the desired one). A reaction can go to completion yet still produce lots of by-product.\nFermentation: ${EQ.fermentation}: 92.0 ÷ 180.0 × 100 = 51.1%. Hydration: ${EQ.hydration}: 100%. Spec 2.1.3 (h)(ii) and (j). All checked in the build script.`,
}), '2.1.3 (h) Atom economy');

// ======================= 19 PRACTICE YIELD/AE =======================
{
  const s = D.contentHeader('Practice: Percentage Yield and Atom Economy', 'Specification 2.1.3 (h) • use the balanced equation', { tag: '2.1.3 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `5.00 g of Mg burns to give 7.50 g of MgO. Find the % yield. ${EQ['Mg O2']}`,
    [['n(Mg)', '5.00 ÷ 24.3 = 0.206 mol = n(MgO)'], ['Theoretical', '0.206 × 40.3 = 8.29 g'], ['% yield', '7.50 ÷ 8.29 × 100'], ['Answer', '90.4%']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Atom economy for iron: ${EQ['Fe2O3 CO']}`,
    `**2** Atom economy for hydrogen: ${EQ['steam reforming']}`,
    '**3** A reaction has a theoretical yield of 8.00 g; 6.20 g is obtained. % yield?',
    '**4** Suggest how the process in question 2 could be made more sustainable.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which type of reaction always has an atom economy of 100%?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 2 × 55.8 = 111.6; 111.6 ÷ (111.6 + 3 × 44.0) × 100 = 45.8%. 2) 6.0 ÷ (28.0 + 6.0) × 100 = 17.6%. 3) 77.5%. 4) use the CO (e.g. convert it with steam to more H₂, or use it as a fuel / feedstock).\nQUICK CHECK: addition reactions (one product).\nAll checked in the build script.');
  reg(s, 'Practice: yield and atom economy');
}

// ======================= 20 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 2.1.3 (h), (j) • yield and atom economy', [
  { q: 'A reaction has a theoretical yield of 8.00 g. 6.20 g is obtained. Calculate the percentage yield.', marks: 1, ms: '77.5% (1).' },
  { q: `Calculate the atom economy for making calcium oxide: ${EQ['CaCO3 heat']}`, marks: 2, ms: '56.1 ÷ (56.1 + 44.0) (1); × 100 = 56.0% (1).' },
  { q: 'Give **two** reasons why the percentage yield is less than 100%.', marks: 2, ms: 'Any two: incomplete / reversible reaction; side reactions; losses in transfer or purification (1 each).' },
  { q: 'Give **one** benefit for sustainability of a high atom economy.', marks: 1, ms: 'Less waste / fewer raw materials needed / less energy for waste disposal (1).' },
]);
reg(R4.s, 'Recap 4');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Molar gas volume', '24.0 dm³ mol⁻¹ at RTP.'],
  ['RTP', 'About 20 °C and 101 kPa.'],
  ['Ideal gas equation', 'pV = nRT; R = 8.314 J mol⁻¹ K⁻¹.'],
  ['SI units for pV = nRT', 'Pa, m³, mol, K.'],
  ['Concentration', 'Amount per dm³ of solution: mol dm⁻³.'],
  ['Mass concentration', 'g dm⁻³ = mol dm⁻³ × M.'],
  ['Standard solution', 'Solution of known concentration.'],
  ['Volumetric flask', 'Measures one volume accurately (to the mark).'],
  ['Stoichiometry', 'Mole ratio from the balanced equation.'],
  ['Limiting reagent', 'Reactant used up first; decides the product.'],
  ['In excess', 'More than enough to react.'],
  ['Theoretical yield', 'Maximum product mass from the equation.'],
  ['Percentage yield', 'Actual ÷ theoretical × 100.'],
  ['Atom economy', 'M(desired) ÷ M(all products) × 100.'],
  ['Percentage error', '(experimental − true) ÷ true × 100.'],
  ['Gas syringe', 'Collects and measures a gas volume.'],
], { notes: 'Cover-and-recall. Always state units: dm³, mol dm⁻³, g dm⁻³, Pa, m³, K.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion(`A student reacts magnesium with hydrochloric acid: ${EQ['Mg HCl']}`, [
  { l: 'a', q: '0.360 g of Mg is added to 50.0 cm³ of 1.00 mol dm⁻³ HCl. Calculate the amount of Mg.', marks: 1, ms: '0.360 ÷ 24.3 = 0.0148 mol (1).' },
  { l: 'b', q: 'Calculate the amount of HCl and show that magnesium is the limiting reagent.', marks: 2, ms: 'n(HCl) = 0.0500 mol (1); Mg needs 2 × 0.0148 = 0.0296 mol HCl, less than 0.0500, so Mg is limiting (1).' },
  { l: 'c', q: 'Calculate the volume of hydrogen formed at RTP, in cm³.', marks: 2, ms: 'n(H₂) = 0.0148 mol (1); × 24 000 = 356 cm³ (1).' },
  { l: 'd', q: 'Use pV = nRT to calculate the volume of the hydrogen, in cm³, at 35 °C and 98.0 kPa.', marks: 3, ms: 'T = 308 K, p = 98 000 Pa (1); V = 0.0148 × 8.314 × 308 ÷ 98 000 = 3.87 × 10⁻⁴ m³ (1); 387 cm³ (1).' },
  { l: 'e', q: 'The student obtains 1.21 g of MgCl₂. Calculate the percentage yield.', marks: 3, ms: 'n(MgCl₂) = 0.0148 mol (1); theoretical mass = 1.41 g (1); 85.7% (1).' },
  { l: 'f', q: 'Calculate the atom economy for making MgCl₂ in this reaction.', marks: 2, ms: '95.3 ÷ (95.3 + 2.0) (1); × 100 = 97.9% (1).' },
], 13, { subtitle: 'Specification 2.1.3 (e)–(h) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Calculate the volume, in cm³, of 0.0450 mol of CO₂ at RTP.', marks: 1, ms: '1080 cm³ (1).' },
  { n: '2', q: 'Calculate the amount of solute in 500 cm³ of 0.0800 mol dm⁻³ solution.', marks: 1, ms: '0.0400 mol (1).' },
  { n: '3', q: '0.640 g of a gas occupies 0.500 dm³ at 298 K and 100 kPa. Calculate its molar mass and suggest the gas.', marks: 3, ms: 'n = 1.00 × 10⁵ × 5.00 × 10⁻⁴ ÷ (8.314 × 298) = 0.0202 mol (1); M = 31.7 g mol⁻¹ (1); oxygen, O₂ (1).' },
  { n: '4', q: `Calculate the mass of NaCl formed from 10.6 g of Na₂CO₃: ${EQ['Na2CO3 HCl']}`, marks: 3, ms: 'n(Na₂CO₃) = 0.100 mol (1); n(NaCl) = 0.200 mol (1); 11.7 g (1).' },
  { n: '5', q: 'Calculate the atom economy for NaCl in the reaction in question 4.', marks: 3, ms: '2 × 58.5 = 117.0 (1); 117.0 ÷ (117.0 + 18.0 + 44.0) (1); 65.4% (1).' },
  { n: '6', q: '**Extended response.** Describe how to find the relative atomic mass of magnesium by collecting the hydrogen it produces with acid. Include the measurements, the calculation, and how to reduce errors.', marks: 6, levels: true, h: 2.4, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Weigh clean Mg ribbon accurately (e.g. 0.05 g, 3–4 d.p. balance).',
    'Excess dilute HCl in a conical flask connected to a gas syringe (or inverted burette over water).',
    'Add Mg, replace the bung quickly; record the final volume when no more gas forms.',
    'n(H₂) = V ÷ 24 000 (cm³) at RTP, or use pV = nRT; n(Mg) = n(H₂) (1 : 1).',
    'Aᵣ = mass of Mg ÷ n(Mg).',
    'Reduce errors: clean oxide off the Mg; tip acid from a tube after sealing; check for leaks; measure temperature and pressure; repeat and average.',
  ], 'Level 3 answers give a clear method with measurements, a full calculation route AND justified improvements.');
}
D.homework('Answer every question. Show your working. Give answers to 3 significant figures with units.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6); assert.strictEqual(R4.total, 6);
assert(D.slideNo >= 20 && D.slideNo <= 30, 'slide count ' + D.slideNo);
console.log(`${EQLIST.length} equations asserted`);
D.save(path.join(__dirname, 'OCR_H432_2.1.3_B_GasesSolutionsYield.pptx')).then(() => { console.log(SLIDES.join('\n')); });
