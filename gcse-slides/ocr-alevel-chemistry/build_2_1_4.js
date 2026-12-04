// build_2_1_4.js — OCR A Level Chemistry A (H432) 2.1.4 Acids.
// Acids and alkalis, strong and weak acids, neutralisation and salts, standard solutions and titrations (PAG 2), titration calculations.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_4.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, Mr, mrCheck, eq, EQ, EQLIST, draw } = require('./alevel_common');
const { sf } = T;

const DECK = {
  code: '2.1.4',
  title: 'Acids',
  subtitle: 'Acids and alkalis, strong and weak acids, neutralisation, standard solutions and titrations',
  specRange: '2.1.4 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['H⁺ and OH⁻', 'Strong and weak acids', 'Neutralisation', 'Salts', 'Standard solution', 'Titration'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const s3 = v => sf(v * (1 + 1e-12), 3);
const near = (l, v, e, tol = 1e-12) => calc(l, v, e, Math.max(tol, Math.abs(e) * 1e-9));
const r2 = x => Math.round(x * 100 + 1e-9) / 100;

// ======================= CHECKS =======================
// dissociation
eq('HCl diss', [[1, 'HCl', 'aq']], [[1, 'H^+', 'aq'], [1, 'Cl^-', 'aq']]);
eq('HNO3 diss', [[1, 'HNO3', 'aq']], [[1, 'H^+', 'aq'], [1, 'NO3^-', 'aq']]);
eq('H2SO4 diss', [[1, 'H2SO4', 'aq']], [[2, 'H^+', 'aq'], [1, 'SO4^2-', 'aq']]);
eq('CH3COOH diss', [[1, 'CH3COOH', 'aq']], [[1, 'CH3COO^-', 'aq'], [1, 'H^+', 'aq']], { rev: true });
eq('NaOH diss', [[1, 'NaOH', 'aq']], [[1, 'Na^+', 'aq'], [1, 'OH^-', 'aq']]);
eq('NH3 water', [[1, 'NH3', 'aq'], [1, 'H2O', 'l']], [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], { rev: true });
eq('neutral ion', [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'H2O', 'l']]);
// neutralisation
eq('HCl NaOH', [[1, 'HCl', 'aq'], [1, 'NaOH', 'aq']], [[1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('H2SO4 KOH', [[1, 'H2SO4', 'aq'], [2, 'KOH', 'aq']], [[1, 'K2SO4', 'aq'], [2, 'H2O', 'l']]);
eq('HNO3 CuO', [[2, 'HNO3', 'aq'], [1, 'CuO', 's']], [[1, 'Cu(NO3)2', 'aq'], [1, 'H2O', 'l']]);
eq('HCl Na2CO3', [[2, 'HCl', 'aq'], [1, 'Na2CO3', 'aq']], [[2, 'NaCl', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('H2SO4 NH3', [[1, 'H2SO4', 'aq'], [2, 'NH3', 'aq']], [[1, '(NH4)2SO4', 'aq']]);
eq('CH3COOH NaOH', [[1, 'CH3COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'CH3COONa', 'aq'], [1, 'H2O', 'l']]);
eq('HCl NH3', [[1, 'HCl', 'aq'], [1, 'NH3', 'aq']], [[1, 'NH4Cl', 'aq']]);
eq('HCl MgO', [[2, 'HCl', 'aq'], [1, 'MgO', 's']], [[1, 'MgCl2', 'aq'], [1, 'H2O', 'l']]);
eq('H2SO4 CaCO3', [[1, 'H2SO4', 'aq'], [1, 'CaCO3', 's']], [[1, 'CaSO4', 's'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('HNO3 CaCO3', [[2, 'HNO3', 'aq'], [1, 'CaCO3', 's']], [[1, 'Ca(NO3)2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('HNO3 CaOH2', [[2, 'HNO3', 'aq'], [1, 'Ca(OH)2', 'aq']], [[1, 'Ca(NO3)2', 'aq'], [2, 'H2O', 'l']]);
eq('HCl KHCO3', [[1, 'HCl', 'aq'], [1, 'KHCO3', 's']], [[1, 'KCl', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('H2SO4 NaOH', [[1, 'H2SO4', 'aq'], [2, 'NaOH', 'aq']], [[1, 'Na2SO4', 'aq'], [2, 'H2O', 'l']]);
eq('HNO3 KOH', [[1, 'HNO3', 'aq'], [1, 'KOH', 'aq']], [[1, 'KNO3', 'aq'], [1, 'H2O', 'l']]);
eq('H2SO4 ZnO', [[1, 'H2SO4', 'aq'], [1, 'ZnO', 's']], [[1, 'ZnSO4', 'aq'], [1, 'H2O', 'l']]);
eq('HA NaOH', [[1, 'C6H5COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'C6H5COONa', 'aq'], [1, 'H2O', 'l']]);
eq('CO3 ion', [[2, 'H^+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'CO2', 'g'], [1, 'H2O', 'l']]);
// titrations
const conc = (titres) => titres.reduce((a, b) => a + b, 0) / titres.length;
const TT = { rough: 24.30, t: [23.85, 23.95, 23.90] };
assert(Math.max(...TT.t) - Math.min(...TT.t) <= 0.10 + 1e-9); near('mean titre', r2(conc(TT.t)), 23.90);
near('WE n HCl', 0.100 * 0.02390, 0.00239); near('WE c NaOH', s3(0.00239 / 0.025), 0.0956);
near('% unc titre', r2(0.10 / 23.90 * 100), 0.42); near('% unc pipette', r2(0.06 / 25.0 * 100), 0.24); near('% unc flask', r2(0.3 / 250 * 100), 0.12);
near('1:2 n H2SO4', 0.0500 * 0.02240, 0.00112); near('1:2 c NaOH', s3(0.00224 / 0.025), 0.0896);
// non-structured: x in Na2CO3.xH2O by titration
near('NS n HCl', 0.100 * 0.02000, 0.002); near('NS n Na2CO3 250', 0.001 * 10, 0.0100); near('NS M', 2.86 / 0.0100, 286);
near('NS x', (286 - Mr('Na2CO3')) / 18.0, 10); mrCheck('Na2CO3', 'Na2CO3', 106.0); mrCheck('Na2CO3.10H2O', 'Na2CO3.10H2O', 286.0);
// practice
near('MT KOH', s3(0.150 * 0.01860 / 0.025), 0.112);
near('YT HCl', s3(0.025 * 0.0800 / 0.02130), 0.0939);
near('YT H2SO4', s3(0.120 * 0.02640 / 2 / 0.0200), 0.0792);
const YT3 = [24.10, 24.20, 24.15]; assert(Math.max(...YT3) - Math.min(...YT3) <= 0.10 + 1e-9); near('YT mean', r2(conc(YT3)), 24.15);
near('YT M HA', s3(0.500 / (0.0500 * 0.02050 * 4)), 122); mrCheck('C6H5COOH', 'C6H5COOH', 122.0);
// recaps
near('R3 c', s3(0.120 * 0.02185 / 0.025), 0.105); near('R3 % unc', r2(0.10 / 21.85 * 100), 0.46);
// full question
near('FQ mass Na2CO3', s3(0.250 * 0.0500 * 106.0), 1.33);
const FQ = [20.80, 20.70, 20.75]; assert(Math.max(...FQ) - Math.min(...FQ) <= 0.10 + 1e-9); near('FQ mean', r2(conc(FQ)), 20.75);
near('FQ c HCl', s3(0.025 * 0.0500 * 2 / 0.02075), 0.120);
// homework
near('HW c H2SO4', s3(0.025 * 0.100 / 2 / 0.01820), 0.0687);
mrCheck('MgO', 'MgO', 40.3);

// ======================= local drawing =======================
function poly(s, pts, fill, edge, lw = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w: Math.max(...xs) - x0 || 0.01, h: Math.max(...ys) - y0 || 0.01, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), { close: true }],
    fill: fill ? { color: fill } : { type: 'none' }, line: edge ? { color: edge, width: lw } : { type: 'none' } });
}
const GLASS = 'EEF4FA', GL = '7D8899', LIQ = 'CFE3F5';
function beaker(s, x, y, w, h, fill) {
  box(s, x + 0.03, y + h * 0.25, w - 0.06, h * 0.75 - 0.03, fill || LIQ, null);
  line(s, x, y, x, y + h, GL, 2); line(s, x + w, y, x + w, y + h, GL, 2); line(s, x, y + h, x + w, y + h, GL, 2);
}
function rng(seed) { let x = seed; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
function conical(s, cx, yb, w, h, fill) {
  poly(s, [[cx - 0.12, yb - h], [cx + 0.12, yb - h], [cx + 0.12, yb - h * 0.62], [cx + w / 2, yb], [cx - w / 2, yb], [cx - 0.12, yb - h * 0.62]], GLASS, GL, 1.5);
  poly(s, [[cx - w * 0.33, yb - h * 0.32], [cx + w * 0.33, yb - h * 0.32], [cx + w / 2 - 0.02, yb - 0.02], [cx - w / 2 + 0.02, yb - 0.02]], fill || LIQ, null);
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Acids',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'P', text: 'PAG 2: making a standard solution and carrying out an acid–base titration' },
    { icon: '✓', text: 'Every equation and titration answer in this deck is checked' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.4 Acids. (a) formulae of common acids and alkalis; acids release H⁺, alkalis release OH⁻; (b) strong and weak acids (qualitative, relative dissociation); (c) neutralisation: H⁺ + OH⁻, and acids with carbonates, metal oxides and alkalis, including full equations; (d) standard solutions and acid–base titrations (PAG 2); (e) structured and non-structured titration calculations. Wording from memory: see SPEC_2_1_4.md. pH and Ka are in 5.1.3.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.4 (a)', text: 'Recall formulae of **common acids and alkalis**; explain **H⁺** and **OH⁻** release.' },
  { code: '2.1.4 (b)', text: 'Explain **strong** and **weak** acids in terms of **dissociation**.' },
  { code: '2.1.4 (c)', text: 'Write the ionic equation for **neutralisation**, H⁺ + OH⁻ → H₂O.' },
  { code: '2.1.4 (c)', text: 'Write full equations for acids with **alkalis, metal oxides and carbonates**.' },
  { code: '2.1.4 (d) PAG 2', text: 'Make a **standard solution** accurately.' },
  { code: '2.1.4 (d) PAG 2', text: 'Carry out an **acid–base titration** to get **concordant** titres.' },
  { code: '2.1.4 (e)', text: 'Do **structured** titration calculations.' },
  { code: '2.1.4 (e)', text: 'Do **non-structured** titration calculations for unfamiliar reactions.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.4 (a)–(e), wording from memory. Quantitative pH, Ka, buffers and pH curves are in 5.1.3 (Year 2).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.4', [
  'Titration calculations use **every** skill from 2.1.3.',
  'Titres are recorded to **±0.05 cm³** (2 decimal places).',
  'PAG 2 counts towards the **Practical Endorsement**.',
  'Year 2 returns to acids with **pH, Ka and buffers** (5.1.3).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.2 • ions', q: 'Write the formulae of the **sulfate** and **nitrate** ions.' },
  { from: '2.1.2 • ionic equations', q: 'Write the ionic equation for **neutralisation**.' },
  { from: '2.1.3 • solutions', q: 'Calculate the amount in **25.0 cm³** of **0.100 mol dm⁻³** NaOH.' },
  { from: '2.1.3 • solutions', q: 'What is a **standard solution**?' },
  { from: 'GCSE • acids', q: 'Acid + carbonate → ?' },
  { from: 'GCSE • pH', q: 'What is the pH range of an **alkali**?' },
], { subtitle: 'Recall from 2.1.2, 2.1.3 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. SO₄²⁻, NO₃⁻.\n2. H⁺(aq) + OH⁻(aq) → H₂O(l).\n3. 2.50 × 10⁻³ mol.\n4. A solution of known concentration.\n5. Salt + water + carbon dioxide.\n6. Above 7 (8–14).' }), 'Retrieval starter');

// ======================= 5 ACIDS AND ALKALIS =======================
reg(D.contentSlide({
  title: 'Acids, Bases and Alkalis',
  subtitle: 'Specification 2.1.4 (a)',
  tag: '2.1.4 (a)', caption: 'common acids and alkalis, and the ions they release in water',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['hydrochloric acid', 'HCl', 'H⁺ + Cl⁻'], ['sulfuric acid', 'H₂SO₄', '2H⁺ + SO₄²⁻'], ['nitric acid', 'HNO₃', 'H⁺ + NO₃⁻'], ['ethanoic acid', 'CH₃COOH', 'H⁺ + CH₃COO⁻'], ['sodium hydroxide', 'NaOH', 'Na⁺ + OH⁻'], ['potassium hydroxide', 'KOH', 'K⁺ + OH⁻'], ['ammonia (aq)', 'NH₃', 'NH₄⁺ + OH⁻']];
    s.addTable([[HDR('Name'), HDR('Formula'), HDR('Releases in water')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 1, color: i >= 4 && j === 2 ? C.blue : i < 4 && j === 2 ? C.red : C.text, align: j ? 'center' : 'left', fill: { color: i === 4 ? 'EDE6F7' : i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [2.0, 1.4, 2.1], rowH: 0.38, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    for (let i = 0; i <= 14; i++) {
      const cols = ['D7263D', 'E8452C', 'F0652A', 'F2872A', 'F5A623', 'F8C630', 'E8D63A', '7CB342', '43A047', '26A69A', '1E88E5', '3949AB', '5E35B1', '6A1B9A', '4A148C'];
      box(s, 0.8 + i * 0.36, 4.85, 0.34, 0.35, cols[i], null); label(s, 0.8 + i * 0.36, 4.85, 0.34, String(i), { size: 9, bold: true, color: C.white, h: 0.35 });
    }
    label(s, 0.8, 5.25, 2.5, '**acids** (H⁺)', { size: 10.5, align: 'left', color: C.red, h: 0.28 }); label(s, 3.7, 5.25, 2.5, '**alkalis** (OH⁻)', { size: 10.5, align: 'right', color: C.blue, h: 0.28 });
  },
  head: 'Key ideas',
  lines: [
    'An **acid** releases **H⁺ ions** in aqueous solution (it is a **proton donor**).',
    'A **base** neutralises an acid to form a salt: e.g. metal oxides, metal hydroxides, carbonates, ammonia.',
    'An **alkali** is a **soluble base**; it releases **OH⁻ ions** in aqueous solution.',
    `Ammonia releases OH⁻ by reacting with water: ${EQ['NH3 water']}`,
  ],
  worked: { head: 'Equations', q: 'Show the ions released in water.',
    steps: [['Acid', EQ['HNO3 diss']], ['Diprotic acid', EQ['H2SO4 diss']], ['Alkali', EQ['NaOH diss']]], size: 11 },
  workedH: 1.75,
  qc: 'Which of these is a base but **not** an alkali: NaOH, CuO, KOH?',
  notes: 'QUICK CHECK ANSWER: CuO (insoluble metal oxide).\nSpec 2.1.4 (a). The Brønsted–Lowry definition (proton donor / acceptor) is formally taught in 5.1.3, but "proton donor" is useful here. All equations checked.',
}), '2.1.4 (a) Acids and alkalis');

// ======================= 6 STRONG AND WEAK =======================
reg(D.contentSlide({
  title: 'Strong and Weak Acids',
  subtitle: 'Specification 2.1.4 (b)',
  tag: '2.1.4 (b)', caption: 'same concentration: a strong acid is fully dissociated, a weak acid only slightly',
  draw: (s, p) => {
    const draw1 = (x, title, strong) => {
      label(s, x, 1.5, 2.6, `**${title}**`, { size: 12, color: C.ink, h: 0.3 });
      beaker(s, x + 0.1, 1.9, 2.4, 2.5, 'EAF2FB');
      const r = rng(strong ? 11 : 23);
      for (let i = 0; i < 9; i++) {
        const px = x + 0.35 + r() * 1.9, py = 2.65 + r() * 1.5;
        if (strong || i < 2) { ball(s, px, py, 0.08, C.red, C.red); ball(s, px + 0.22, py + 0.04, 0.11, '43A047', '2E7D32'); }
        else { ball(s, px, py, 0.13, '9AA3B0', '6B7385'); ball(s, px + 0.14, py, 0.06, C.red, C.red); }
      }
      label(s, x, 4.5, 2.6, strong ? 'all H⁺ and A⁻ ions' : 'mostly HA molecules; few ions', { size: 10.5, h: 0.3 });
    };
    draw1(0.65, 'strong acid, e.g. HCl', true); draw1(3.55, 'weak acid, e.g. CH₃COOH', false);
    ball(s, 1.0, 5.05, 0.08, C.red, C.red); label(s, 1.15, 4.93, 0.8, 'H⁺', { size: 10, align: 'left', h: 0.25 });
    ball(s, 2.0, 5.05, 0.11, '43A047', '2E7D32'); label(s, 2.15, 4.93, 0.8, 'A⁻', { size: 10, align: 'left', h: 0.25 });
    ball(s, 3.0, 5.05, 0.13, '9AA3B0', '6B7385'); ball(s, 3.14, 5.05, 0.06, C.red, C.red); label(s, 3.3, 4.93, 2.0, 'HA molecule', { size: 10, align: 'left', h: 0.25 });
  },
  head: 'Key ideas',
  lines: [
    'A **strong acid** **completely dissociates** in water: HCl, HNO₃, H₂SO₄.',
    `A **weak acid** only **partially dissociates**: an equilibrium lies well to the left. ${EQ['CH3COOH diss']}`,
    'Carboxylic acids (e.g. ethanoic acid) are weak acids.',
    '**Strong / weak** = how much it dissociates. **Concentrated / dilute** = how much acid per dm³. They are different ideas.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why 0.1 mol dm⁻³ ethanoic acid has a higher pH than 0.1 mol dm⁻³ HCl.',
    steps: [['Ethanoic', 'weak: partially dissociates'], ['HCl', 'strong: fully dissociates'], ['Answer', 'lower [H⁺] in ethanoic acid, so higher pH']], size: 11 },
  workedH: 1.75,
  qc: 'Can a weak acid be **concentrated**? Explain.',
  notes: 'QUICK CHECK ANSWER: yes: concentration is the amount of acid per dm³; a concentrated weak acid still only partially dissociates.\nSpec 2.1.4 (b): qualitative only at AS. Quantitative treatment (Ka, pH) in 5.1.3. Diagram: same number of acid particles in each beaker; only 2 of 9 dissociated in the weak acid.',
}), '2.1.4 (b) Strong and weak');

// ======================= 7 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.4 (a)–(b) • acids, alkalis, strength', [
  { q: 'What is meant by an **acid**, in terms of ions?', marks: 1, ms: 'A substance that releases H⁺ ions in aqueous solution / a proton donor (1).' },
  { q: 'Write an equation for the dissociation of nitric acid in water.', marks: 1, ms: `${EQ['HNO3 diss']} (1).` },
  { q: 'Explain the difference between a **strong** acid and a **weak** acid.', marks: 2, ms: 'Strong: completely dissociates (into H⁺ ions) in water (1); weak: only partially dissociates (1).' },
  { q: 'Explain the difference between a **weak** acid and a **dilute** acid.', marks: 2, ms: 'Weak refers to the extent of dissociation (1); dilute refers to a low concentration / few moles of acid per dm³ (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 8 NEUTRALISATION =======================
reg(D.contentSlide({
  title: 'Neutralisation and Salts',
  subtitle: 'Specification 2.1.4 (c)',
  tag: '2.1.4 (c)', caption: 'acids react with bases to form salts: the H⁺ of the acid is replaced by a metal or ammonium ion',
  draw: (s, p) => {
    const rows = [['acid + alkali', 'salt + water', EQ['H2SO4 KOH']], ['acid + metal oxide', 'salt + water', EQ['HNO3 CuO']], ['acid + carbonate', 'salt + water + CO₂', EQ['HCl Na2CO3']], ['acid + ammonia', 'ammonium salt', EQ['HCl NH3']]];
    rows.forEach(([a, b, e], i) => {
      const y = 1.5 + i * 0.95;
      box(s, 0.75, y, 5.5, 0.85, i % 2 ? C.white : C.cardBlue, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.9, y + 0.05, 5.2, `**${a} → ${b}**`, { size: 11.5, align: 'left', h: 0.32, color: C.blue });
      label(s, 0.9, y + 0.42, 5.2, e, { size: 11, align: 'left', h: 0.35 });
    });
    box(s, 0.75, 5.35, 5.5, 0.45, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.35, 5.3, `Ionic: ${EQ['neutral ion']}`, { size: 11.5, h: 0.45, bold: true });
  },
  head: 'Key ideas',
  lines: [
    'In **neutralisation**, H⁺ ions from the acid react with OH⁻ ions: **H⁺ + OH⁻ → H₂O**.',
    'A **salt** forms when the **H⁺** of an acid is **replaced** by a metal ion or an ammonium ion.',
    'Hydrochloric acid → **chlorides**; sulfuric acid → **sulfates**; nitric acid → **nitrates**; ethanoic acid → **ethanoates**.',
    'Acid + carbonate also gives **CO₂** (effervescence): 2H⁺ + CO₃²⁻ → CO₂ + H₂O.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for sulfuric acid with aqueous ammonia.',
    steps: [['Salt', 'ammonium sulfate, (NH₄)₂SO₄'], ['Ratio', 'H₂SO₄ has 2 H⁺, so 2NH₃'], ['Answer', EQ['H2SO4 NH3']]], size: 11 },
  workedH: 1.75,
  qc: 'Name the salt formed when nitric acid reacts with calcium carbonate.',
  notes: `QUICK CHECK ANSWER: calcium nitrate (${EQ['HNO3 CaCO3']}).\nSpec 2.1.4 (c)(i)–(ii): neutralisation as H⁺ + OH⁻ → H₂O and the reactions of acids with bases including carbonates, metal oxides and alkalis, with full equations. Acid + metal is a redox reaction (2.1.5). All equations checked.`,
}), '2.1.4 (c) Neutralisation');

// ======================= 9 PRACTICE SALT EQUATIONS =======================
{
  const s = D.contentHeader('Practice: Equations for Making Salts', 'Specification 2.1.4 (c) • include state symbols', { tag: '2.1.4 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['HCl + MgO', EQ['HCl MgO']], ['CH₃COOH + NaOH', EQ['CH3COOH NaOH']], ['H₂SO₄ + CaCO₃', EQ['H2SO4 CaCO3']], ['Check', 'balance the H⁺ of the acid against the base']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** nitric acid + calcium hydroxide solution',
    '**2** sulfuric acid + zinc oxide',
    '**3** nitric acid + potassium hydroxide',
    '**4** hydrochloric acid + solid potassium hydrogencarbonate, KHCO₃ (unfamiliar)',
    '**5** Write the ionic equation for question 4 if the carbonate were **in solution as CO₃²⁻**.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why does calcium sulfate appear as **(s)** in the H₂SO₄ + CaCO₃ equation?');
  D.notes(s, `YOUR TURN ANSWERS:\n1) ${EQ['HNO3 CaOH2']}\n2) ${EQ['H2SO4 ZnO']}\n3) ${EQ['HNO3 KOH']}\n4) ${EQ['HCl KHCO3']}\n5) ${EQ['CO3 ion']}\nQUICK CHECK: calcium sulfate is only slightly soluble; it forms a solid layer that can stop the reaction.\nAll checked for atoms, charge and state symbols.`);
  reg(s, 'Practice: salts');
}

// ======================= 10 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.4 (c) • neutralisation', [
  { q: 'Write the ionic equation, with state symbols, for neutralisation.', marks: 1, ms: `${EQ['neutral ion']} (1).` },
  { q: 'Write the equation, with state symbols, for sulfuric acid reacting with potassium hydroxide solution.', marks: 2, ms: `${EQ['H2SO4 KOH']}: formulae and balancing (1); state symbols (1).` },
  { q: 'Write the equation, with state symbols, for nitric acid reacting with calcium carbonate.', marks: 2, ms: `${EQ['HNO3 CaCO3']}: formulae and balancing (1); state symbols (1).` },
  { q: 'Name and give the formula of the salt formed from ammonia and hydrochloric acid.', marks: 1, ms: 'Ammonium chloride, NH₄Cl (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 11 PAG 2 STANDARD SOLUTION =======================
reg(D.contentSlide({
  title: 'PAG 2: Making a Standard Solution',
  subtitle: 'Specification 2.1.4 (d)', pag: 2,
  tag: 'PAG 2', caption: 'weigh by difference, dissolve, transfer with rinsings, make up to the mark, invert',
  draw: (s, p) => {
    const steps = [['1', 'Weigh the solid in a weighing bottle; reweigh the empty bottle (by difference)'], ['2', 'Dissolve in a beaker with a little distilled water'], ['3', 'Transfer to a volumetric flask with a funnel; rinse the beaker, rod and funnel into the flask'], ['4', 'Add water until the bottom of the meniscus is on the mark (use a dropper at the end)'], ['5', 'Stopper and invert several times to mix']];
    steps.forEach(([n, t], i) => {
      const y = 1.5 + i * 0.83;
      ball(s, 1.0, y + 0.32, 0.22, C.blue, C.blue); label(s, 0.78, y + 0.17, 0.44, `**${n}**`, { size: 13, color: C.white, h: 0.3 });
      box(s, 1.35, y, 3.35, 0.68, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, 1.45, y, 3.15, t, { size: 10, align: 'left', h: 0.68 });
    });
    const cx = 5.55;
    poly(s, [[cx - 0.08, 1.7], [cx + 0.08, 1.7], [cx + 0.08, 3.0], [cx + 0.55, 3.45], [cx + 0.55, 4.6], [cx - 0.55, 4.6], [cx - 0.55, 3.45], [cx - 0.08, 3.0]], GLASS, GL, 1.5);
    poly(s, [[cx - 0.07, 2.3], [cx + 0.07, 2.3], [cx + 0.07, 3.0], [cx + 0.54, 3.45], [cx + 0.54, 4.59], [cx - 0.54, 4.59], [cx - 0.54, 3.45], [cx - 0.07, 3.0]], LIQ, null);
    line(s, cx - 0.18, 2.3, cx + 0.18, 2.3, C.red, 1.5);
    label(s, cx - 0.6, 4.7, 1.2, '**250 cm³**', { size: 10.5, h: 0.3 });
    label(s, cx - 0.7, 1.4, 1.4, 'mark', { size: 10, color: C.red, h: 0.26 });
  },
  head: 'Why each step matters',
  lines: [
    '**Weighing by difference** accounts for any solid left in the bottle.',
    '**Rinsings** make sure **all** the solute reaches the flask.',
    'Read the **bottom of the meniscus at eye level** on the graduation mark.',
    '**Inverting** makes the concentration the same throughout.',
  ],
  worked: { head: 'Calculate the mass', q: 'Mass of Na₂CO₃ for 250 cm³ of 0.0500 mol dm⁻³ solution?',
    steps: [['n = c × V', '0.0500 × 0.250 = 0.0125 mol'], ['m = n × M', '0.0125 × 106.0'], ['Answer', '1.33 g']], size: 11 },
  workedH: 1.75,
  qc: 'What would happen to the concentration if the beaker was **not** rinsed into the flask?',
  notes: 'QUICK CHECK ANSWER: some solute is lost, so the concentration would be lower than calculated.\nPAG 2 (acid–base titration) includes making a standard solution (sub-numbering not confirmed). 0.0125 × 106.0 = 1.325 → 1.33 g (half-up), checked.',
}), 'PAG 2 standard solution');

// ======================= 12 PAG 2 TITRATION =======================
reg(D.contentSlide({
  title: 'PAG 2: Acid–Base Titration',
  subtitle: 'Specification 2.1.4 (d)', pag: 2,
  tag: 'PAG 2', caption: 'burette of acid; 25.0 cm³ of alkali (pipette) with indicator in a conical flask on a white tile',
  draw: (s, p) => {
    box(s, 0.9, 5.45, 2.2, 0.12, '6B7385', '4A5262'); box(s, 1.05, 1.5, 0.08, 4.0, '9AA3B0', '6B7385');
    box(s, 1.1, 2.0, 0.95, 0.07, '9AA3B0', '6B7385'); box(s, 1.95, 1.9, 0.2, 0.25, '6B7385', '4A5262');
    box(s, 1.95, 1.45, 0.2, 2.9, GLASS, GL, { lw: 1.5 }); box(s, 1.97, 1.75, 0.16, 2.58, LIQ, null);
    for (let i = 0; i < 11; i++) line(s, 1.95, 1.6 + i * 0.26, 2.05, 1.6 + i * 0.26, GL, 0.75);
    box(s, 1.99, 4.35, 0.12, 0.3, GLASS, GL); box(s, 1.9, 4.42, 0.3, 0.08, '4A5262', '4A5262'); line(s, 2.05, 4.65, 2.05, 4.85, GL, 1.5);
    box(s, 1.3, 5.3, 1.5, 0.13, C.white, 'B5AFC2');
    conical(s, 2.05, 5.3, 1.0, 0.9, 'F7C6D9');
    label(s, 2.35, 2.4, 1.2, '**burette** (acid)', { size: 10.5, align: 'left', h: 0.3 });
    label(s, 2.7, 4.75, 1.8, 'alkali + indicator', { size: 10.5, align: 'left', h: 0.3 });
    label(s, 2.95, 5.22, 1.2, 'white tile', { size: 10, align: 'left', h: 0.28, color: C.grey });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink }, align: 'center' } });
    const rows = [['', 'Rough', '1', '2', '3'], ['final / cm³', '24.30', '24.05', '23.95', '24.10'], ['initial / cm³', '0.00', '0.20', '0.00', '0.20'], ['titre / cm³', '24.30', '23.85', '23.95', '23.90']];
    s.addTable(rows.map((r, i) => r.map((c2, j) => i === 0 ? HDR(c2) : { text: c2, options: { align: 'center', bold: i === 3, color: i === 3 && j > 1 ? C.green : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })),
      { x: 3.3, y: 1.55, w: 3.05, colW: [0.85, 0.55, 0.55, 0.55, 0.55], rowH: 0.36, margin: 0.03, fontFace: 'Calibri', fontSize: 9.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 3.3, 3.1, 3.05, 'concordant: **23.85, 23.95, 23.90**\nmean titre = **23.90 cm³**', { size: 10.5, h: 0.6, color: C.green });
  },
  head: 'Method',
  lines: [
    'Rinse the **burette with the acid** and the **pipette with the alkali**; fill; remove the funnel; fill the burette tip.',
    'Pipette **25.0 cm³** of alkali into a conical flask; add a few drops of **indicator**.',
    'Add acid, swirling; add **dropwise** near the end point. Record readings to **±0.05 cm³**.',
    'Do a **rough** titration, then repeat until titres are **concordant** (within **0.10 cm³**). Average the concordant titres.',
  ],
  worked: { head: 'Indicators', q: '',
    steps: [['Methyl orange', 'red in acid → yellow in alkali'], ['Phenolphthalein', 'colourless in acid → pink in alkali'], ['Not universal indicator', 'gradual colour change: no sharp end point']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the burette rinsed with the **acid**, not with water, before filling?',
  notes: 'QUICK CHECK ANSWER: water would dilute the acid and change its concentration (titre too large).\nPAG 2. Titre values checked: concordant titres 23.85, 23.95, 23.90 (range 0.10 cm³); mean 23.90 cm³. Rough titre excluded.',
}), 'PAG 2 titration');

// ======================= 13 UNCERTAINTY =======================
{
  const s = D.contentHeader('Titration Accuracy and Uncertainty', 'Specification 2.1.4 (d) and Module 1 practical skills', { tag: 'PAG 2', pag: 2 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [['Burette (titre)', '±0.05 cm³ per reading → ±0.10 cm³ for a titre', '0.10 ÷ 23.90 × 100 = 0.42%'], ['Pipette 25.0 cm³', '±0.06 cm³', '0.06 ÷ 25.0 × 100 = 0.24%'], ['Volumetric flask 250 cm³', '±0.3 cm³', '0.3 ÷ 250 × 100 = 0.12%']];
  s.addTable([[HDR('Apparatus'), HDR('Uncertainty'), HDR('% uncertainty')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.3, w: 12.43, colW: [3.0, 5.4, 4.03], rowH: 0.48, fontFace: 'Calibri', fontSize: 13, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 0.45, 3.45, 6.1, 2.8, 'Good technique', ['Read the **bottom of the meniscus** at **eye level**.', 'Remove the **funnel** before reading; fill the **burette tip** (no air bubble).', 'Use a **white tile** to see the colour change.', 'Rinse the inside of the flask with **distilled water** near the end point: it does not change the amount of alkali.'], { size: 12.5 });
  D.card(s, 6.8, 3.45, 6.08, 2.8, 'Reducing % uncertainty', ['Use a **larger titre** (e.g. a more dilute titrant or a larger pipette volume).', 'Record to **2 decimal places**, ending in 0 or 5.', 'Repeat to **concordant** results to reduce the effect of **random** errors.'], { size: 12.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'A titre is 21.85 cm³. Calculate its percentage uncertainty.');
  D.notes(s, 'QUICK CHECK ANSWER: 0.10 ÷ 21.85 × 100 = 0.46%.\nTolerance values are typical for class B glassware: burette ±0.05 cm³ per reading; pipette ±0.06 cm³; 250 cm³ flask ±0.3 cm³ (some sources give ±0.2 cm³). All % values checked in the build script.');
  reg(s, 'PAG 2 uncertainty');
}

// ======================= 14 TITRATION CALCULATIONS =======================
reg(D.contentSlide({
  title: 'Titration Calculations',
  subtitle: 'Specification 2.1.4 (e)',
  tag: '2.1.4 (e)', caption: 'three steps: moles of the known, mole ratio, concentration of the unknown',
  draw: (s, p) => {
    const y = 1.6;
    [['**known**\nn = c × V', 'F7D6D9', C.red], ['**ratio**\nfrom equation', 'DCD0F1', C.blue], ['**unknown**\nc = n ÷ V', 'D9F0E3', C.green]].forEach(([t, f, e], i) => {
      box(s, 0.8 + i * 1.9, y, 1.6, 0.95, f, e, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.25 });
      label(s, 0.8 + i * 1.9, y, 1.6, t, { size: 11, h: 0.95, color: C.ink });
      if (i < 2) arrow(s, 2.42 + i * 1.9, y + 0.47, 2.68 + i * 1.9, y + 0.47, C.ink, 2);
    });
    box(s, 0.75, 2.85, 5.5, 2.8, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 2.92, 5.2, '**1 : 2 example**: 25.0 cm³ of NaOH needs 22.40 cm³ of 0.0500 mol dm⁻³ H₂SO₄', { size: 11, h: 0.5, align: 'left' });
    label(s, 0.9, 3.45, 5.2, EQ['H2SO4 NaOH'], { size: 10.5, h: 0.32, align: 'left' });
    label(s, 0.9, 3.85, 5.2, 'n(H₂SO₄) = 0.0500 × 0.02240 = 1.12 × 10⁻³ mol', { size: 11.5, h: 0.32, align: 'left' });
    label(s, 0.9, 4.2, 5.2, 'n(NaOH) = 2 × 1.12 × 10⁻³ = 2.24 × 10⁻³ mol', { size: 11.5, h: 0.32, align: 'left' });
    label(s, 0.9, 4.55, 5.2, 'c(NaOH) = 2.24 × 10⁻³ ÷ 0.0250 = **0.0896 mol dm⁻³**', { size: 11.5, h: 0.32, align: 'left', color: C.red });
  },
  head: 'Key ideas',
  lines: [
    'Use the **mean concordant titre**, converted to **dm³**.',
    'Find n of the substance whose **concentration and volume** are both known.',
    'Use the **mole ratio** from the balanced equation: watch for **diprotic** acids such as H₂SO₄.',
    'Give the answer to **3 significant figures** with units.',
  ],
  worked: { head: 'Worked example (1 : 1)', q: '25.0 cm³ of NaOH needs a mean titre of 23.90 cm³ of 0.100 mol dm⁻³ HCl.',
    steps: [['n(HCl)', '0.100 × 0.02390 = 2.39 × 10⁻³ mol'], ['Ratio 1 : 1', 'n(NaOH) = 2.39 × 10⁻³ mol'], ['Answer', 'c = 2.39 × 10⁻³ ÷ 0.0250 = 0.0956 mol dm⁻³']], size: 11 },
  workedH: 1.75,
  qc: 'What is the mole ratio of HCl to Na₂CO₃ in their reaction?',
  notes: `QUICK CHECK ANSWER: 2 : 1 (${EQ['HCl Na2CO3']}).\nSpec 2.1.4 (e): structured titration calculations. Values checked in the build script.`,
}), '2.1.4 (e) Titration calculations');

// ======================= 15 NON-STRUCTURED =======================
reg(D.contentSlide({
  title: 'Non-Structured Titration Problems',
  subtitle: 'Specification 2.1.4 (e)',
  tag: '2.1.4 (e)', caption: 'finding x in washing soda, Na₂CO₃•xH₂O: plan the route before you calculate',
  draw: (s, p) => {
    const steps = [['titre', 'n(HCl) = 0.100 × 0.02000 = 2.00 × 10⁻³ mol'], ['ratio 2 : 1', 'n(Na₂CO₃) in 25.0 cm³ = 1.00 × 10⁻³ mol'], ['scale up × 10', 'n in 250 cm³ = 0.0100 mol'], ['M = m ÷ n', '2.86 ÷ 0.0100 = 286 g mol⁻¹'], ['find x', '106.0 + 18.0x = 286 → x = 10']];
    steps.forEach(([a, b], i) => {
      const y = 1.55 + i * 0.78;
      box(s, 0.75, y, 1.45, 0.62, 'DCD0F1', C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.1 }); label(s, 0.75, y, 1.45, `**${a}**`, { size: 10.5, h: 0.62, color: C.ink });
      label(s, 2.35, y, 3.9, b, { size: 11, align: 'left', h: 0.62 });
      if (i < steps.length - 1) arrow(s, 1.47, y + 0.62, 1.47, y + 0.78, C.ink, 1.5);
    });
  },
  head: 'The problem',
  lines: [
    '2.86 g of washing soda, Na₂CO₃•xH₂O, is dissolved and made up to **250 cm³**.',
    '**25.0 cm³** portions are titrated with **0.100 mol dm⁻³ HCl**; mean titre **20.00 cm³**.',
    `Equation: ${EQ['HCl Na2CO3']}`,
    'Strategy: work from the titre back to the **whole sample**, then to **M**, then to **x**.',
  ],
  worked: { head: 'Exam technique', q: 'Common traps in non-structured questions:',
    steps: [['Scale', 'only 25.0 cm³ of the 250 cm³ was titrated: × 10'], ['Ratio', 'carbonate reacts with 2HCl'], ['Answer', 'write each step with a label: examiners give method marks']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the answer for n(Na₂CO₃) be multiplied by 10?',
  notes: 'QUICK CHECK ANSWER: the titration used 25.0 cm³ out of the 250 cm³ made up, which is one tenth of the sample.\nSpec 2.1.4 (e): non-structured calculations for unfamiliar acids and bases. All values checked: 286 g mol⁻¹, x = 10.',
}), '2.1.4 (e) Non-structured');

// ======================= 16 PRACTICE TITRATIONS =======================
{
  const s = D.contentHeader('Practice: Titration Calculations', 'Specification 2.1.4 (e) • 3 significant figures, with units', { tag: '2.1.4 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '25.0 cm³ of KOH(aq) needs a mean titre of 18.60 cm³ of 0.150 mol dm⁻³ HNO₃. Find c(KOH).',
    [['n(HNO₃)', '0.150 × 0.01860 = 2.79 × 10⁻³ mol'], ['Ratio 1 : 1', 'n(KOH) = 2.79 × 10⁻³ mol'], ['c = n ÷ V', '2.79 × 10⁻³ ÷ 0.0250'], ['Answer', '0.112 mol dm⁻³']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** 25.0 cm³ of 0.0800 mol dm⁻³ NaOH needs 21.30 cm³ of HCl. Find c(HCl).',
    '**2** 20.0 cm³ of H₂SO₄ is neutralised by 26.40 cm³ of 0.120 mol dm⁻³ NaOH. Find c(H₂SO₄).',
    '**3** Titres: 24.55 (rough), 24.10, 24.20, 24.15 cm³. Find the mean titre.',
    '**4** 0.500 g of a solid acid HA is made up to 100 cm³. 25.0 cm³ needs 20.50 cm³ of 0.0500 mol dm⁻³ NaOH. Find M(HA).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 4, suggest which acid HA could be: benzoic acid (C₆H₅COOH) or ethanoic acid?');
  D.notes(s, `YOUR TURN ANSWERS: 1) n(NaOH) = 2.00 × 10⁻³ mol → c(HCl) = 0.0939 mol dm⁻³. 2) n(NaOH) = 3.17 × 10⁻³ → n(H₂SO₄) = 1.58 × 10⁻³ → 0.0792 mol dm⁻³. 3) all three within 0.10 cm³: mean 24.15 cm³. 4) n(NaOH) = 1.025 × 10⁻³ in 25.0 cm³ → 4.10 × 10⁻³ mol in 100 cm³ → M = 0.500 ÷ 4.10 × 10⁻³ = 122 g mol⁻¹.\nQUICK CHECK: benzoic acid, M = 122.0 (${EQ['HA NaOH']}).\nAll checked in the build script.`);
  reg(s, 'Practice: titrations');
}

// ======================= 17 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.4 (d)–(e) • titrations', [
  { q: 'What is meant by **concordant** titres?', marks: 1, ms: 'Titres within 0.10 cm³ of each other (1).' },
  { q: '25.0 cm³ of NaOH(aq) needs a mean titre of 21.85 cm³ of 0.120 mol dm⁻³ HCl. Calculate the concentration of the NaOH.', marks: 2, ms: 'n(HCl) = 2.62 × 10⁻³ mol = n(NaOH) (1); c = 0.105 mol dm⁻³ (1).' },
  { q: 'Each burette reading has an uncertainty of ±0.05 cm³. Calculate the percentage uncertainty in a titre of 21.85 cm³.', marks: 2, ms: '±0.10 cm³ (two readings) (1); 0.46% (1).' },
  { q: 'Why is the burette rinsed with the acid before filling?', marks: 1, ms: 'So the acid is not diluted by water left in the burette (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 18 KEY WORDS =======================
reg(D.keyWords([
  ['Acid', 'Releases H⁺ ions in aqueous solution (proton donor).'],
  ['Base', 'Neutralises an acid to form a salt.'],
  ['Alkali', 'Soluble base; releases OH⁻ ions in water.'],
  ['Strong acid', 'Completely dissociates in water.'],
  ['Weak acid', 'Partially dissociates in water.'],
  ['Concentrated / dilute', 'Lots / little acid per dm³ (not strength).'],
  ['Neutralisation', 'H⁺(aq) + OH⁻(aq) → H₂O(l).'],
  ['Salt', 'H⁺ of an acid replaced by a metal or NH₄⁺ ion.'],
  ['Diprotic acid', 'Releases 2 H⁺ per molecule, e.g. H₂SO₄.'],
  ['Standard solution', 'Solution of known concentration.'],
  ['Weighing by difference', 'Reweigh the container after transfer.'],
  ['Titre', 'Volume added from the burette (final − initial).'],
  ['Concordant', 'Titres within 0.10 cm³.'],
  ['End point', 'Indicator just changes colour.'],
  ['Meniscus', 'Read the bottom at eye level.'],
  ['% uncertainty', 'Uncertainty ÷ measurement × 100.'],
], { notes: 'Cover-and-recall. Learn the formulae of HCl, H₂SO₄, HNO₃, CH₃COOH, NaOH, KOH and NH₃.' }), 'Summary: key words');

// ======================= 19 FULL QUESTION =======================
reg(D.fullQuestion('A student makes a standard solution of sodium carbonate and uses it to find the concentration of some hydrochloric acid.', [
  { l: 'a', q: 'Calculate the mass of Na₂CO₃ needed to make 250 cm³ of 0.0500 mol dm⁻³ solution.', marks: 2, ms: 'n = 0.0125 mol (1); 1.33 g (1).' },
  { l: 'b', q: 'Describe how the student should make up this standard solution.', marks: 3, ms: 'Weigh by difference and dissolve in a beaker of distilled water (1); transfer with rinsings to a 250 cm³ volumetric flask (1); make up to the mark (meniscus at eye level) and invert to mix (1).' },
  { l: 'c', q: 'Write the equation, with state symbols, for the reaction of Na₂CO₃(aq) with HCl(aq).', marks: 2, ms: `${EQ['HCl Na2CO3']}: balanced (1); state symbols (1).` },
  { l: 'd', q: '25.0 cm³ of Na₂CO₃(aq) is titrated. Titres: 21.25 (rough), 20.80, 20.70, 20.75 cm³. Calculate the mean titre.', marks: 1, ms: '20.75 cm³ (rough excluded) (1).' },
  { l: 'e', q: 'Calculate the concentration of the hydrochloric acid.', marks: 3, ms: 'n(Na₂CO₃) = 1.25 × 10⁻³ mol (1); n(HCl) = 2.50 × 10⁻³ mol (1); c = 0.120 mol dm⁻³ (1).' },
  { l: 'f', q: 'Hydrochloric acid is a strong acid. Explain what this means and write an equation to show it.', marks: 2, ms: `Completely dissociates in water (1); ${EQ['HCl diss']} (1).` },
], 13, { subtitle: 'Specification 2.1.4 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 20–21 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give the formulae of sulfuric acid, nitric acid, ethanoic acid and ammonia.', marks: 2, ms: 'H₂SO₄, HNO₃, CH₃COOH, NH₃: all four (2); two or three (1).' },
  { n: '2', q: 'Write the equation, with state symbols, for hydrochloric acid reacting with magnesium oxide.', marks: 2, ms: `${EQ['HCl MgO']}: balanced (1); state symbols (1).` },
  { n: '3', q: 'Explain, with equations, why ethanoic acid is a weak acid but nitric acid is a strong acid.', marks: 3, ms: `Ethanoic acid partially dissociates: ${EQ['CH3COOH diss']} (1); nitric acid completely dissociates: ${EQ['HNO3 diss']} (1); correct use of ⇌ for the weak acid and → for the strong acid (1).` },
  { n: '4', q: '25.0 cm³ of 0.100 mol dm⁻³ NaOH is neutralised by 18.20 cm³ of H₂SO₄(aq). Calculate the concentration of the H₂SO₄.', marks: 3, ms: 'n(NaOH) = 2.50 × 10⁻³ mol (1); n(H₂SO₄) = 1.25 × 10⁻³ mol (1); c = 0.0687 mol dm⁻³ (1).' },
  { n: '5', q: 'A 25.0 cm³ pipette has an uncertainty of ±0.06 cm³. Calculate the percentage uncertainty.', marks: 1, ms: '0.24% (1).' },
  { n: '6', q: '**Extended response.** Describe how to carry out a titration to find the concentration of a sodium hydroxide solution using 0.100 mol dm⁻³ hydrochloric acid. Explain how you would make your results accurate and reliable.', marks: 6, levels: true, h: 2.4, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Rinse the burette with HCl and the pipette with NaOH; fill the burette (tip filled, funnel removed).',
    'Pipette 25.0 cm³ of NaOH into a conical flask on a white tile; add a few drops of indicator (e.g. phenolphthalein, pink → colourless).',
    'Add acid while swirling; dropwise near the end point; record initial and final readings to ±0.05 cm³.',
    'Rough titration first; repeat until titres are concordant (within 0.10 cm³); mean of concordant titres.',
    'n(HCl) = 0.100 × titre (dm³) = n(NaOH); c(NaOH) = n ÷ 0.0250.',
    'Read the bottom of the meniscus at eye level; wash the flask sides with distilled water near the end point.',
  ], 'Level 3 answers give a complete, correctly sequenced method, the calculation route AND explain how accuracy and concordance are achieved.');
}
D.homework('Answer every question. Show your working. Give answers to 3 significant figures with units.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6);
assert(D.slideNo >= 20 && D.slideNo <= 30, 'slide count ' + D.slideNo);
console.log(`${EQLIST.length} equations asserted`);
D.save(path.join(__dirname, 'OCR_H432_2.1.4_Acids.pptx')).then(() => { console.log(SLIDES.join('\n')); });
