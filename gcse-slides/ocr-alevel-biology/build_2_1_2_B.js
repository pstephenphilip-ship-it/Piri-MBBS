// build_2_1_2_B.js — OCR A Level Biology A (H420) 2.1.2 Biological molecules, part B: proteins, ions and tests.
// Amino acids and peptide bonds; protein structure levels and bonds; globular (haemoglobin, insulin, pepsin) and fibrous
// (collagen, keratin, elastin) proteins; inorganic ions; biochemical tests; colorimetry with a calibration curve; chromatography.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_2_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, sig } = B;
const { eq, EQ, parseF } = require('../ocr-alevel-chemistry/alevel_common');

const DECK = {
  code: '2.1.2',
  title: 'Biological molecules B: proteins and tests',
  subtitle: 'Proteins, inorganic ions, tests and chromatography',
  specRange: '2.1.2 (k)–(s)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Peptide bond', 'Tertiary structure', 'Globular protein', 'Fibrous protein', 'Benedict’s test', 'Colorimetry'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, px, py, points, plotLine } = D;
const { whereFits, ball, ellipse, wave, beads, arcPts } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= CHECKS =======================
const AA = [['glycine', 'H'], ['alanine', 'CH₃'], ['serine', 'CH₂OH'], ['cysteine', 'CH₂SH']];
const plain = r => r.replace(/[₀-₉]/g, c => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)]);
AA.forEach(([n, R]) => { const f = parseF((plain(R) === 'H' ? 'H' : plain(R)) + 'CH(NH2)COOH').atoms; assert(f.N === 1 && f.O >= 2, n); });
eq('dipeptide', [[1, 'H2NCH2COOH', 'aq'], [1, 'H2NCH(CH3)COOH', 'aq']], [[1, 'H2NCH2CONHCH(CH3)COOH', 'aq'], [1, 'H2O', 'l']]);
eq('dipeptide hydrolysis', [[1, 'H2NCH2CONHCH(CH3)COOH', 'aq'], [1, 'H2O', 'l']], [[1, 'H2NCH2COOH', 'aq'], [1, 'H2NCH(CH3)COOH', 'aq']]);
calc('waters for 100 aa', 100 - 1, 99);
calc('tripeptide sequences', 20 ** 3, 8000);
calc('haemoglobin O2 per molecule', 4 * 1, 4);
// colorimetry calibration (Benedict's: absorbance falls as Cu²⁺ is used up)
const CAL = [[0, 0.82], [2, 0.68], [4, 0.53], [6, 0.40], [8, 0.26], [10, 0.12]];
const mx = CAL.reduce((t, [x]) => t + x, 0) / CAL.length, my = CAL.reduce((t, [, y]) => t + y, 0) / CAL.length;
const slope = CAL.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0) / CAL.reduce((t, [x]) => t + (x - mx) ** 2, 0), icpt = my - slope * mx;
calc('cal slope', Math.round(slope * 1000) / 1000, -0.07); calc('cal intercept', Math.round(icpt * 1000) / 1000, 0.818);
const UNK = 0.47, cUnk = Math.round((UNK - icpt) / slope * 100) / 100; calc('unknown glucose', cUnk, 4.98);
const UNK2 = 0.33, cUnk2 = Math.round((UNK2 - icpt) / slope * 100) / 100; calc('unknown 2', cUnk2, 6.98);
// serial / simple dilutions from 10 mmol dm⁻³ stock to 10 cm³
const STOCK = 10, VOL = 10;
const DIL = [2, 4, 6, 8].map(c => [c, c * VOL / STOCK, VOL - c * VOL / STOCK]);
DIL.forEach(([c, v1]) => assert.strictEqual(STOCK * v1, c * VOL)); // C1V1 = C2V2
const SER = [10, 1, 0.1, 0.01]; SER.forEach((c, i) => i && assert(Math.abs(SER[i - 1] / c - 10) < 1e-9));
// chromatography (TLC of amino acids)
const TLC = { front: 9.0, spots: [['A', 2.7], ['B', 5.4], ['C', 7.2]] };
const RF = TLC.spots.map(([k, d]) => [k, Math.round(d / TLC.front * 100) / 100]);
calc('Rf A', RF[0][1], 0.3); calc('Rf B', RF[1][1], 0.6); calc('Rf C', RF[2][1], 0.8);
const MIXSP = [2.7, 7.2]; assert.deepStrictEqual(MIXSP.map(d => TLC.spots.find(s2 => s2[1] === d)[0]), ['A', 'C']);
// test logic: identify carbohydrate from results
const TESTS = { glucose: { ben: 1, benAfterAcid: 1, iodine: 0 }, sucrose: { ben: 0, benAfterAcid: 1, iodine: 0 }, starch: { ben: 0, benAfterAcid: 1, iodine: 1 }, maltose: { ben: 1, benAfterAcid: 1, iodine: 0 } };
const identify = r => Object.keys(TESTS).filter(k => Object.entries(r).every(([t, v]) => TESTS[k][t] === v));
assert.deepStrictEqual(identify({ ben: 0, benAfterAcid: 1, iodine: 0 }), ['sucrose']);
assert.deepStrictEqual(identify({ iodine: 1 }), ['starch']);
const IONS = [['Ca²⁺', 'nerve impulses, muscle contraction, bones'], ['Na⁺', 'nerve impulses; co-transport of glucose'], ['K⁺', 'nerve impulses; stomatal opening'], ['H⁺', 'pH; chemiosmosis (ATP)'], ['NH₄⁺', 'nitrogen cycle (to nitrate)'], ['NO₃⁻', 'nitrogen for amino acids in plants'], ['HCO₃⁻', 'CO₂ transport in blood; buffer'], ['Cl⁻', 'chloride shift; nerve impulses'], ['PO₄³⁻', 'ATP, DNA, phospholipids'], ['OH⁻', 'pH; bonding with H⁺']];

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
const RED = 'C62828', BLUE = '1565C0', GRN = '2E7D32';
const at = (s, x, y, t, col, sz = 12) => label(s, x - 0.3, y - 0.15, 0.6, `**${t}**`, { size: sz, h: 0.3, color: col || C.ink });
// displayed backbone of n residues starting at (x,y); returns x positions of peptide C and N
function backbone(s, x, y, n, Rs, o = {}) {
  const d = 0.42; let cx = x; const pep = [];
  at(s, cx, y, 'H', C.ink, 11); line(s, cx + 0.12, y, cx + d - 0.13, y, C.ink, 1.5); cx += d;
  for (let i = 0; i < n; i++) {
    at(s, cx, y, 'N', BLUE); line(s, cx, y + 0.13, cx, y + 0.32, C.ink, 1.5); at(s, cx, y + 0.45, 'H', C.ink, 11);
    line(s, cx + 0.12, y, cx + d - 0.13, y, C.ink, 1.5); cx += d;
    at(s, cx, y, 'C'); line(s, cx, y - 0.13, cx, y - 0.32, C.ink, 1.5); at(s, cx, y - 0.45, 'H', C.ink, 11);
    line(s, cx, y + 0.13, cx, y + 0.32, C.ink, 1.5); at(s, cx, y + 0.47, Rs[i], GRN, 11);
    line(s, cx + 0.12, y, cx + d - 0.13, y, C.ink, 1.5); cx += d;
    at(s, cx, y, 'C'); line(s, cx - 0.035, y - 0.13, cx - 0.035, y - 0.32, C.ink, 1.25); line(s, cx + 0.035, y - 0.13, cx + 0.035, y - 0.32, C.ink, 1.25); at(s, cx, y - 0.45, 'O', RED, 11);
    if (i < n - 1) { pep.push([cx, cx + d]); line(s, cx + 0.12, y, cx + d - 0.13, y, RED, 2.5); cx += d; }
  }
  line(s, cx + 0.12, y, cx + d - 0.13, y, C.ink, 1.5); cx += d; at(s, cx + 0.05, y, 'OH', RED, 11);
  pep.forEach(([a, b]) => { box(s, a - 0.2, y - 0.62, b - a + 0.4, 1.25, null, RED, { lw: 1, dash: 'dash' }); });
  return pep;
}
function plate(s, x, y, h, lanes) {
  const W = lanes.length * 0.6 + 0.3, k = h / 10, yb = cm => y + h - (cm + 0.5) * k;
  box(s, x, y, W, h, 'FFFFFF', C.ink, { lw: 1.5 });
  line(s, x, yb(0), x + W, yb(0), '757575', 1, { dash: 'dash' }); line(s, x, yb(TLC.front), x + W, yb(TLC.front), BLUE, 1.25, { dash: 'dash' });
  const col = { 2.7: BLUE, 5.4: RED, 7.2: GRN };
  lanes.forEach(([lab, ds], i) => { const cx = x + 0.3 + i * 0.6; ds.forEach(d => ellipse(s, cx, yb(d), 0.1, 0.08, col[d], col[d])); label(s, cx - 0.3, y + h + 0.03, 0.6, `**${lab}**`, { size: 9.5, h: 0.22 }); });
  label(s, x + W + 0.05, yb(TLC.front) - 0.12, 1.2, 'solvent front', { size: 8.5, h: 0.24, color: BLUE, align: 'left' });
  label(s, x + W + 0.05, yb(0) - 0.12, 1.2, 'baseline', { size: 8.5, h: 0.24, color: '757575', align: 'left' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Biological molecules B: proteins and tests',
  titleSize: 24,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • PAG 5, 6 and 9` },
    { icon: '⚗', text: 'Peptide bonds, protein structure, globular and fibrous proteins, ions, food tests, colorimetry, chromatography' },
    { icon: '✓', text: 'Peptide equations balanced; calibration line, dilutions and Rf values calculated in the build script' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.2 Biological molecules (part B): (k) general structure of an amino acid; (l) peptide bonds: synthesis and breakdown; (m) levels of protein structure and the bonds involved; (n) globular proteins including the conjugated protein haemoglobin, insulin and pepsin; (o) fibrous proteins: collagen, keratin, elastin; (p) inorganic ions; (q) biochemical tests: Benedict’s (reducing and non-reducing sugars), reagent strips, iodine, biuret, emulsion; (r) quantitative methods: colorimetry and biosensors; (s) paper and thin-layer chromatography. Letters from memory: see SPEC_2_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.2 (k)', text: 'Draw the general structure of an **amino acid**.' },
  { code: '2.1.2 (l)', text: 'Form and break **peptide bonds**.' },
  { code: '2.1.2 (m)', text: 'Describe the four **levels of protein structure**.' },
  { code: '2.1.2 (n)', text: 'Relate **globular proteins** to their functions.' },
  { code: '2.1.2 (o)', text: 'Relate **fibrous proteins** to their functions.' },
  { code: '2.1.2 (p)', text: 'State roles of key **inorganic ions**.' },
  { code: '2.1.2 (q)', text: 'Carry out and interpret **biochemical tests**.' },
  { code: '2.1.2 (r), (s)', text: 'Use **colorimetry** and **chromatography**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.2 (k)–(s), letters from memory; PAG 5, 6, 9.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.2', [
  'Follows **part A** (water, carbohydrates, lipids): same **condensation / hydrolysis** idea.',
  'Protein shape explains **enzymes** (2.1.4) and **membrane proteins** (2.1.5).',
  'Haemoglobin returns in **transport in animals** (3.1.2).',
  'Exam errors: Benedict’s needs **heating**; non-reducing sugars need **acid hydrolysis** first; tertiary bonds named precisely.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.2 A • molecules', q: 'Name the reaction that joins monomers and releases water.' },
  { from: '2.1.2 A • molecules', q: 'Which elements are found in proteins?' },
  { from: 'GCSE • food tests', q: 'What colour does biuret reagent turn with protein?' },
  { from: 'GCSE • enzymes', q: 'What does “denatured” mean?' },
  { from: '2.1.2 A • water', q: 'Why is water a good solvent for ions?' },
  { from: 'GCSE • chemistry', q: 'How is an Rf value calculated?' },
], { subtitle: 'Recall from 2.1.2 A and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Condensation.\n2. C, H, O, N (and S).\n3. Purple (lilac).\n4. The shape (active site) is permanently changed so it no longer works.\n5. It is polar: δ+/δ− ends attract ions.\n6. Distance moved by spot ÷ distance moved by solvent.' }), 'Retrieval starter');

// ======================= 5 AMINO ACIDS =======================
reg(D.contentSlide({
  title: 'Amino Acids',
  subtitle: 'Specification 2.1.2 (k)',
  tag: '2.1.2 (k)', caption: 'general structure of an amino acid: only the R group differs',
  draw: (s, p) => {
    const cx = 2.6, cy = 2.75;
    at(s, cx, cy, 'C', C.ink, 14);
    line(s, cx - 0.15, cy, cx - 0.65, cy, C.ink, 1.75); at(s, cx - 0.95, cy, 'H₂N', BLUE, 14);
    line(s, cx + 0.15, cy, cx + 0.65, cy, C.ink, 1.75); at(s, cx + 0.95, cy, 'COOH', RED, 14);
    line(s, cx, cy - 0.17, cx, cy - 0.55, C.ink, 1.75); at(s, cx, cy - 0.72, 'H', C.ink, 14);
    line(s, cx, cy + 0.17, cx, cy + 0.55, C.ink, 1.75); at(s, cx, cy + 0.72, 'R', GRN, 14);
    label(s, 0.95, 3.0, 1.2, 'amine group', { size: 9.5, h: 0.24, color: BLUE });
    label(s, 3.2, 3.0, 1.7, 'carboxyl group', { size: 9.5, h: 0.24, color: RED });
    label(s, 2.85, 3.37, 1.6, 'R group (side chain)', { size: 9.5, h: 0.24, color: GRN, align: 'left' });
    table(s, 0.85, 4.0, 5.3, [2.2, 3.1], ['amino acid', 'R group'], AA, { size: 10, rowH: 0.33 });
  },
  head: 'Key ideas',
  lines: [
    'Central carbon bonded to **H**, an **amine** (–NH₂), a **carboxyl** (–COOH) and an **R group**.',
    '**20** different amino acids are used in proteins; they differ only in **R**.',
    'R groups may be **polar**, **non-polar**, **charged** or contain **sulfur** (cysteine).',
    'Proteins contain **C, H, O, N** and often **S**.',
  ],
  worked: { head: 'Worked example', q: 'How many different tripeptides can be made from 20 amino acids?',
    steps: [['Each position', '20 choices'], ['Three positions', '20 × 20 × 20'], ['Answer', `${20 ** 3}`]], size: 11 },
  workedH: 1.75,
  qc: 'Which amino acid has an R group containing sulfur?',
  notes: 'QUICK CHECK ANSWER: cysteine (–CH₂SH); it can form disulfide bonds.\nSpec 2.1.2 (k). Count of sequences calculated in the build.',
}), '2.1.2 (k) Amino acids');

// ======================= 6 PEPTIDE BONDS =======================
reg(D.contentSlide({
  title: 'Peptide Bonds',
  subtitle: 'Specification 2.1.2 (l)',
  tag: '2.1.2 (l)', caption: 'a dipeptide: the peptide bond (red, boxed) joins C to N',
  draw: (s, p) => {
    backbone(s, 1.05, 2.5, 2, ['H', 'CH₃']);
    label(s, 0.9, 3.25, 5.2, 'glycine + alanine → glycylalanine', { size: 10, h: 0.26, color: C.grey });
    eqBox(s, 0.85, 3.7, 5.3, EQ['dipeptide'], { size: 10.5, h: 0.5 });
    label(s, 0.85, 4.25, 5.3, 'condensation →', { size: 9, h: 0.22, color: C.grey });
    eqBox(s, 0.85, 4.6, 5.3, EQ['dipeptide hydrolysis'], { size: 10.5, h: 0.5 });
    label(s, 0.85, 5.15, 5.3, 'hydrolysis (protease enzymes, or boiling with acid) →', { size: 9, h: 0.22, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'The –COOH of one amino acid reacts with the –NH₂ of another: **condensation**.',
    'A **peptide bond** (–CO–NH–) forms and **water** is released.',
    'Many amino acids → a **polypeptide**; one or more polypeptides → a **protein**.',
    '**Proteases** hydrolyse peptide bonds in digestion.',
  ],
  worked: { head: 'Worked example', q: 'How many water molecules are released when a 100-amino-acid polypeptide forms?',
    steps: [['Bonds', '100 − 1 = 99'], ['One water each', '99 H₂O'], ['Answer', '99']], size: 11 },
  workedH: 1.75,
  qc: 'Which atoms form the peptide bond?',
  notes: `QUICK CHECK ANSWER: the carbon of the carboxyl group and the nitrogen of the amine group (C–N).\nSpec 2.1.2 (l). Equations balanced by the equation checker.`,
}), '2.1.2 (l) Peptide bonds');

// ======================= 7 LEVELS OF STRUCTURE =======================
reg(D.contentSlide({
  title: 'Levels of Protein Structure',
  subtitle: 'Specification 2.1.2 (m)',
  tag: '2.1.2 (m)', caption: 'primary, secondary, tertiary and quaternary structure (schematic)',
  draw: (s, p) => {
    const prim = []; for (let k = 0; k < 10; k++) prim.push([1.15 + k * 0.32, 1.95]); beads(s, prim, BLUE, 0.09);
    label(s, 4.4, 1.82, 1.7, '**primary**: sequence', { size: 9.5, h: 0.26, align: 'left' });
    wave(s, 1.1, 2.75, 2.5, 0.18, 4, RED, 2);
    for (let k = 0; k < 6; k++) line(s, 2.8 + k * 0.2, 2.6 + (k % 2) * 0.3, 2.8 + (k + 1) * 0.2, 2.6 + ((k + 1) % 2) * 0.3, GRN, 2);
    label(s, 4.4, 2.62, 1.7, '**secondary**: α-helix, β-sheet', { size: 9.5, h: 0.4, align: 'left' });
    const t = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 3.2; t.push([2.2 + 0.55 * Math.cos(a) * (0.6 + 0.4 * Math.sin(a * 1.7)), 3.75 + 0.42 * Math.sin(a)]); }
    for (let k = 1; k < t.length; k++) line(s, t[k - 1][0], t[k - 1][1], t[k][0], t[k][1], '6A1B9A', 2);
    label(s, 4.4, 3.6, 1.7, '**tertiary**: 3D folding', { size: 9.5, h: 0.26, align: 'left' });
    [[1.7, 4.85, 'C62828'], [2.3, 4.85, BLUE], [1.7, 5.3, 'C62828'], [2.3, 5.3, BLUE]].forEach(([x, y, c]) => ellipse(s, x, y, 0.3, 0.22, c === BLUE ? 'BBDEFB' : 'FFCDD2', c, 1.5));
    label(s, 4.4, 4.95, 1.7, '**quaternary**: 2+ chains', { size: 9.5, h: 0.26, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Primary:** the sequence of amino acids (peptide bonds); determines all other levels.',
    '**Secondary:** **hydrogen bonds** between backbone C=O and N–H: α-helix or β-pleated sheet.',
    '**Tertiary:** further folding held by bonds between **R groups**: a precise 3D shape.',
    '**Quaternary:** two or more polypeptides (± prosthetic groups), e.g. haemoglobin.',
  ],
  worked: { head: 'Exam technique', q: 'Why can a single amino acid change stop a protein working?',
    steps: [['Primary', 'changed sequence'], ['R groups', 'different bonds form'], ['Answer', 'tertiary shape (e.g. active site) changes']], size: 11 },
  workedH: 1.75,
  qc: 'Which bonds hold the secondary structure?',
  notes: 'QUICK CHECK ANSWER: hydrogen bonds between the C=O of one amino acid and the N–H of another in the backbone.\nSpec 2.1.2 (m). Diagrams schematic.',
}), '2.1.2 (m) Levels');

// ======================= 8 TERTIARY BONDS =======================
reg(D.contentSlide({
  title: 'Bonds in Tertiary Structure',
  subtitle: 'Specification 2.1.2 (m)',
  tag: '2.1.2 (m)', caption: 'interactions between R groups hold the 3D shape',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 2.1, 1.6], ['bond', 'between', 'strength'], [
      ['hydrogen', 'polar R groups (δ+ H, δ− O/N)', 'weak; many'],
      ['ionic', 'charged R groups (–NH₃⁺, –COO⁻)', 'broken by pH change'],
      ['disulfide', 'two cysteine –SH groups', 'strong covalent'],
      ['hydrophobic interactions', 'non-polar R groups (inside)', 'weak'],
    ], { size: 9.5, rowH: 0.52 });
    cream(s, 0.85, 4.5, 5.3, 1.15, ['**Hydrophilic** R groups face the outside (soluble);', '**hydrophobic** R groups cluster in the centre.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Four types: **hydrogen**, **ionic**, **disulfide** and **hydrophobic** interactions.',
    '**Disulfide bridges** (S–S) are the strongest: covalent.',
    'High **temperature** breaks hydrogen and ionic bonds: **denaturation**.',
    'Extreme **pH** disrupts **ionic** and hydrogen bonds.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why boiling denatures a protein but disulfide bridges stay intact.',
    steps: [['Heat', 'more kinetic energy: vibrations'], ['Broken', 'hydrogen and ionic bonds (weaker)'], ['Kept', 'covalent S–S bonds need more energy']], size: 11 },
  workedH: 1.75,
  qc: 'Which amino acid is needed to form a disulfide bridge?',
  notes: 'QUICK CHECK ANSWER: cysteine.\nSpec 2.1.2 (m).',
}), '2.1.2 (m) Bonds');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Protein Structure', 'Specification 2.1.2 (k)–(m) • sequence → bonds → shape', { tag: '2.1.2 (m)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe the four levels of structure of haemoglobin.',
    [['Primary', 'sequence of amino acids in each chain'], ['Secondary', 'α-helices held by hydrogen bonds'], ['Tertiary', 'each chain folded into a globular shape (R-group bonds)'], ['Quaternary', '4 polypeptides (2α, 2β) + 4 haem groups']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the general structure of an amino acid and label the groups.',
    '**2** Write an equation for the formation of a dipeptide.',
    '**3** Name four bonds that hold tertiary structure.',
    '**4** Explain why changing one amino acid may change protein function.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the name of the reaction that breaks peptide bonds?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Central C with H, NH₂ (amine), COOH (carboxyl), R. 2) ${EQ['dipeptide']}. 3) Hydrogen, ionic, disulfide, hydrophobic interactions. 4) Changes primary structure; different R-group bonds; tertiary shape changes (e.g. active site no longer fits substrate).\nQUICK CHECK: hydrolysis.`);
  reg(s, 'Practice: proteins');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.2 (k)–(m) • proteins', [
  { q: 'Draw the general structure of an amino acid.', marks: 1, ms: 'C bonded to H, NH₂, COOH and R (1).' },
  { q: 'Describe how a peptide bond forms.', marks: 2, ms: 'Condensation between COOH of one and NH₂ of another (1); water released, C–N bond (1).' },
  { q: 'Define the primary structure of a protein.', marks: 1, ms: 'The sequence of amino acids in a polypeptide (1).' },
  { q: 'Name two bonds in tertiary structure and say what they form between.', marks: 2, ms: 'Any two with location: disulfide (cysteine SH), ionic (charged R), hydrogen (polar R), hydrophobic (non-polar R) (2).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 GLOBULAR PROTEINS =======================
reg(D.contentSlide({
  title: 'Globular Proteins',
  subtitle: 'Specification 2.1.2 (n)',
  tag: '2.1.2 (n)', caption: 'haemoglobin: four polypeptide chains, each with an iron-containing haem group',
  draw: (s, p) => {
    [[2.4, 2.35, 'α'], [3.6, 2.35, 'β'], [2.4, 3.4, 'β'], [3.6, 3.4, 'α']].forEach(([x, y, t]) => {
      ellipse(s, x, y, 0.55, 0.45, t === 'α' ? 'FFCDD2' : 'BBDEFB', t === 'α' ? RED : BLUE, 1.75);
      box(s, x - 0.12, y - 0.1, 0.24, 0.2, 'FFB300', 'E65100', { lw: 1 });
      label(s, x - 0.5, y + 0.12, 0.4, `**${t}**`, { size: 12, h: 0.28, color: t === 'α' ? RED : BLUE });
    });
    label(s, 4.25, 2.0, 1.9, 'haem group (Fe²⁺) binds one O₂', { size: 9.5, h: 0.45, align: 'left', color: 'E65100' });
    line(s, 3.72, 2.3, 4.2, 2.15, 'E65100', 0.75);
    table(s, 0.85, 4.15, 5.3, [1.3, 4.0], ['protein', 'function and feature'], [['haemoglobin', 'carries O₂; conjugated protein (haem prosthetic group)'], ['insulin', 'hormone: soluble, travels in blood'], ['pepsin', 'enzyme in stomach: stable at low pH']], { size: 9.5, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    '**Globular:** compact, roughly spherical; hydrophilic R groups outside: **soluble**.',
    'Roles that need **precise shapes**: enzymes, hormones, transport.',
    '**Conjugated protein:** has a non-protein **prosthetic group** (haem in haemoglobin).',
    'One haemoglobin molecule carries **4 O₂** (one per haem).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why haemoglobin is soluble in blood plasma.',
    steps: [['Shape', 'globular, compact'], ['Outside', 'hydrophilic R groups'], ['Answer', 'interact with water: soluble']], size: 11 },
  workedH: 1.75,
  qc: 'What is a prosthetic group?',
  notes: 'QUICK CHECK ANSWER: a non-protein group permanently bound to a protein and needed for its function (e.g. haem).\nSpec 2.1.2 (n). Diagram schematic.',
}), '2.1.2 (n) Globular');

// ======================= 12 FIBROUS PROTEINS =======================
reg(D.contentSlide({
  title: 'Fibrous Proteins',
  subtitle: 'Specification 2.1.2 (o)',
  tag: '2.1.2 (o)', caption: 'collagen: three polypeptide chains wound into a triple helix',
  draw: (s, p) => {
    ['C62828', BLUE, GRN].forEach((c, i) => { let prev = null; for (let k = 0; k <= 60; k++) { const x = 1.1 + k * 0.08, y = 2.3 + 0.22 * Math.sin(k * 0.35 + i * 2.09); if (prev) line(s, prev[0], prev[1], x, y, c, 2.25); prev = [x, y]; } });
    label(s, 0.9, 2.7, 5.2, 'many H bonds between chains; chains cross-linked into fibrils and fibres', { size: 9.5, h: 0.45, align: 'left' });
    table(s, 0.85, 3.3, 5.3, [1.2, 2.0, 2.1], ['protein', 'feature', 'function'], [['collagen', 'triple helix; every 3rd amino acid glycine', 'tendons, skin, artery walls'], ['keratin', 'many disulfide bridges: rigid', 'hair, nails, horns'], ['elastin', 'cross-linked; can stretch and recoil', 'artery walls, alveoli, skin']], { size: 9.5, rowH: 0.62 });
  },
  head: 'Key ideas',
  lines: [
    '**Fibrous:** long chains, repetitive sequences; **insoluble**.',
    'Roles that need **strength** or **elasticity**: structural.',
    'Collagen: glycine (small) lets chains pack tightly in the **triple helix**.',
    'Compare: globular = **soluble, metabolic**; fibrous = **insoluble, structural**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why keratin is suited to its role in hair and nails.',
    steps: [['Cysteine', 'many disulfide bridges'], ['Result', 'strong, rigid, insoluble'], ['Answer', 'tough protective structures']], size: 11 },
  workedH: 1.75,
  qc: 'Why is elastin found in artery walls?',
  notes: 'QUICK CHECK ANSWER: it stretches when blood is pumped in and recoils, smoothing blood flow and maintaining pressure.\nSpec 2.1.2 (o).',
}), '2.1.2 (o) Fibrous');

// ======================= 13 INORGANIC IONS =======================
reg(D.contentSlide({
  title: 'Inorganic Ions',
  subtitle: 'Specification 2.1.2 (p)',
  tag: '2.1.2 (p)', caption: 'key cations and anions and one role of each',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.1, 4.2], ['ion', 'example role'], IONS, { size: 9.5, rowH: 0.38 });
  },
  head: 'Key ideas',
  lines: [
    '**Cations** (positive): Ca²⁺, Na⁺, K⁺, H⁺, NH₄⁺.',
    '**Anions** (negative): NO₃⁻, HCO₃⁻, Cl⁻, PO₄³⁻, OH⁻.',
    'Ions dissolve in water (polar), so they are **transported** in blood and sap.',
    'Many link to later topics: nerves (5.1.3), photosynthesis and respiration (5.2).',
  ],
  worked: { head: 'Exam technique', q: 'Why do plants need nitrate ions?',
    steps: [['Nitrogen', 'needed for amino acids'], ['Also', 'nucleotides (DNA, ATP)'], ['Answer', 'to make proteins and nucleic acids']], size: 11 },
  workedH: 1.75,
  qc: 'Which ion is part of ATP, DNA and phospholipids?',
  notes: 'QUICK CHECK ANSWER: phosphate, PO₄³⁻.\nSpec 2.1.2 (p).',
}), '2.1.2 (p) Ions');

// ======================= 14 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Globular, Fibrous and Ions', 'Specification 2.1.2 (n)–(p) • structure → property → function', { tag: '2.1.2 (n)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Compare the structure and function of haemoglobin and collagen.',
    [['Shape', 'globular vs fibrous (triple helix)'], ['Solubility', 'soluble vs insoluble'], ['Chains', '4 polypeptides + haem vs 3 chains, no prosthetic group'], ['Function', 'O₂ transport vs strength in tendons and skin']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Explain what is meant by a conjugated protein.',
    '**2** Give two differences between globular and fibrous proteins.',
    '**3** Give a role for Ca²⁺ and for HCO₃⁻.',
    '**4** Why is pepsin able to work in the stomach?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many O₂ molecules can one haemoglobin molecule carry?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) A protein with a non-protein prosthetic group (e.g. haem). 2) Globular: compact, soluble, metabolic roles; fibrous: long, insoluble, structural. 3) Ca²⁺: muscle contraction / nerve impulses / bone; HCO₃⁻: CO₂ transport / buffer. 4) Its tertiary structure (few basic R groups) is stable at low pH.\nQUICK CHECK: four.');
  reg(s, 'Practice: proteins and ions');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.2 (n)–(p) • globular, fibrous, ions', [
  { q: 'Explain why haemoglobin is described as a conjugated protein.', marks: 1, ms: 'Contains a non-protein prosthetic group, haem (1).' },
  { q: 'Describe how the structure of collagen relates to its function.', marks: 3, ms: 'Three chains in a triple helix (1); H bonds/cross-links between chains (1); high tensile strength for tendons/skin (1).' },
  { q: 'Give two roles of inorganic ions in organisms.', marks: 2, ms: 'Any two ion + role pairs (2).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 BIOCHEMICAL TESTS =======================
reg(D.contentSlide({
  title: 'Biochemical Tests',
  subtitle: 'Specification 2.1.2 (q) • PAG 9',
  tag: '2.1.2 (q)', pag: 9, caption: 'qualitative tests for biological molecules',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.35, 2.15, 1.8], ['molecule', 'test', 'positive result'], [
      ['reducing sugar', 'Benedict’s, heat (≥ 80 °C)', 'blue → green/yellow/orange/brick red'],
      ['non-reducing sugar', 'boil with HCl, neutralise, then Benedict’s', 'brick red after hydrolysis'],
      ['reducing sugar', 'reagent test strip', 'colour vs chart (semi-quantitative)'],
      ['starch', 'iodine (in KI)', 'orange-brown → blue-black'],
      ['protein', 'biuret (NaOH + CuSO₄)', 'blue → lilac/purple'],
      ['lipid', 'emulsion: ethanol, then water', 'white cloudy emulsion'],
    ], { size: 9, rowH: 0.56 });
  },
  head: 'Key ideas',
  lines: [
    'Benedict’s: Cu²⁺ (blue) is **reduced** to Cu₂O (brick-red precipitate).',
    'More reducing sugar → **more precipitate** and a colour further along the series.',
    'Biuret detects **peptide bonds** (not amino acids alone).',
    'Emulsion: lipid dissolves in ethanol; added water makes it form droplets.',
  ],
  worked: { head: 'Exam technique', q: 'Describe the Benedict’s test for a reducing sugar.',
    steps: [['Add', 'equal volume of Benedict’s reagent'], ['Heat', 'water bath ≥ 80 °C for a few minutes'], ['Positive', 'brick-red precipitate']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the Benedict’s test only semi-quantitative?',
  notes: 'QUICK CHECK ANSWER: the colour is judged by eye and depends on the observer; a colorimeter gives a numerical value.\nSpec 2.1.2 (q); PAG 9.',
}), '2.1.2 (q) Tests');

// ======================= 17 NON-REDUCING SUGARS =======================
reg(D.contentSlide({
  title: 'Testing for Non-reducing Sugars',
  subtitle: 'Specification 2.1.2 (q) • PAG 9',
  tag: '2.1.2 (q)', pag: 9, caption: 'expected results for four carbohydrates (used to identify unknowns)',
  draw: (s, p) => {
    const steps = ['Benedict’s test: negative (stays blue)', 'boil with dilute HCl: hydrolyses glycosidic bonds', 'neutralise with sodium hydrogencarbonate', 'Benedict’s test again: brick red = non-reducing sugar present'];
    steps.forEach((t, i) => { const y = 1.6 + i * 0.52; box(s, 0.95, y, 5.1, 0.42, i === 3 ? 'FFCDD2' : 'E3F2FD', i === 3 ? RED : BLUE, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1 }); label(s, 1.05, y, 4.9, `**${i + 1}** ${t}`, { size: 10, h: 0.42, align: 'left' }); if (i < 3) line(s, 3.5, y + 0.42, 3.5, y + 0.52, C.grey, 1.25, { head: true }); });
    const sym = v => (v ? '+' : '–');
    table(s, 0.85, 3.8, 5.3, [1.6, 1.2, 1.4, 1.1], ['sugar', 'Benedict’s', 'after acid', 'iodine'], Object.entries(TESTS).map(([k, r]) => [k, sym(r.ben), sym(r.benAfterAcid), sym(r.iodine)]), { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**Sucrose** is non-reducing: no free reducing group.',
    'Acid **hydrolysis** splits it into glucose and fructose (both reducing).',
    'Must **neutralise** before Benedict’s: it only works in alkaline conditions.',
    'Starch also gives a positive after hydrolysis, but is identified with **iodine**.',
  ],
  worked: { head: 'Exam technique', q: 'Benedict’s negative; after acid positive; iodine negative. Identify.',
    steps: [['Not reducing', 'rules out glucose, maltose'], ['Not starch', 'iodine negative'], ['Answer', identify({ ben: 0, benAfterAcid: 1, iodine: 0 })[0]]], size: 11 },
  workedH: 1.75,
  qc: 'Why must the solution be neutralised before the second Benedict’s test?',
  notes: 'QUICK CHECK ANSWER: Benedict’s reagent works in alkaline conditions; acid would stop the reaction.\nSpec 2.1.2 (q). Identification table and answer generated from the expected-results data.',
}), '2.1.2 (q) Non-reducing');

// ======================= 18 COLORIMETRY =======================
reg(D.contentSlide({
  title: 'Colorimetry and Calibration Curves',
  subtitle: 'Specification 2.1.2 (r) • PAG 5',
  tag: '2.1.2 (r)', pag: 5, caption: 'Benedict’s absorbance (red filter) for glucose standards; least-squares line',
  draw: (s, p) => {
    const g = { x: 1.6, y: 1.65, w: 4.3, h: 2.9, xmin: 0, xmax: 10, xstep: 2, ymin: 0, ymax: 1.0, ystep: 0.2, xlabel: 'glucose / mmol dm⁻³', ylabel: 'absorbance', grid: true, yfmt: v => v.toFixed(1) };
    axes(s, g);
    plotLine(s, g, [[0, icpt], [10, icpt + 10 * slope]], BLUE, 1.75);
    points(s, g, CAL, C.ink);
    line(s, px(g, 0), py(g, UNK), px(g, cUnk), py(g, UNK), RED, 1, { dash: 'dash' }); line(s, px(g, cUnk), py(g, UNK), px(g, cUnk), py(g, 0), RED, 1, { dash: 'dash' });
    label(s, px(g, cUnk) + 0.05, py(g, 0.07), 1.0, `**${cUnk}**`, { size: 9.5, h: 0.24, color: RED, align: 'left' });
    label(s, px(g, 0) + 0.05, py(g, UNK) - 0.26, 1.2, `**A = ${UNK}**`, { size: 9.5, h: 0.24, color: RED, align: 'left' });
    label(s, 0.9, 5.05, 5.2, `standards made by diluting ${STOCK} mmol dm⁻³ stock: ${DIL.map(([c, v1, vw]) => `${c}: ${v1} + ${vw} cm³`).join('; ')}`, { size: 8.5, h: 0.45, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'A **colorimeter** measures how much light a solution **absorbs** (or transmits).',
    'Make **standard solutions** of known concentration; measure each; plot a **calibration curve**.',
    'Measure the unknown and **read off** its concentration.',
    'Use the same filter, volumes, heating time; **zero** with a blank (distilled water).',
  ],
  worked: { head: 'Worked example', q: `An unknown gives absorbance ${UNK}. Find its glucose concentration.`,
    steps: [['Line', `A = ${slope.toFixed(3)}c + ${icpt.toFixed(3)}`], ['Solve', `c = (${UNK} − ${icpt.toFixed(3)}) ÷ (${slope.toFixed(3)})`], ['Answer', `${cUnk} mmol dm⁻³`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why does absorbance fall as glucose concentration rises here?',
  notes: `QUICK CHECK ANSWER: more glucose reduces more blue Cu²⁺ to precipitate, so the remaining (filtered) solution is less blue and absorbs less red light.\nSpec 2.1.2 (r); PAG 5. Least-squares line calculated in the build; dilution volumes checked with C₁V₁ = C₂V₂. Biosensors (e.g. glucose oxidase) give a direct electronic reading.`,
}), '2.1.2 (r) Colorimetry');

// ======================= 19 CHROMATOGRAPHY =======================
reg(D.contentSlide({
  title: 'Chromatography',
  subtitle: 'Specification 2.1.2 (s) • PAG 6',
  tag: '2.1.2 (s)', pag: 6, caption: 'thin-layer chromatogram of an amino acid mixture (M) and three standards',
  draw: (s, p) => {
    plate(s, 1.2, 1.75, 3.2, [['M', MIXSP], ['A', [2.7]], ['B', [5.4]], ['C', [7.2]]]);
    table(s, 4.0, 2.4, 2.1, [0.7, 0.7, 0.7], ['spot', 'cm', 'Rf'], RF.map(([k, r], i) => [k, TLC.spots[i][1].toFixed(1), r.toFixed(2)]), { size: 9.5, rowH: 0.36 });
    label(s, 0.9, 5.25, 5.2, `M contains **${MIXSP.map(d => TLC.spots.find(s2 => s2[1] === d)[0]).join(' and ')}**; solvent front ${TLC.front.toFixed(1)} cm`, { size: 10, h: 0.3, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Stationary phase:** paper or silica gel; **mobile phase:** solvent.',
    'Components separate by how strongly they are attracted to each phase.',
    '**Rf = distance moved by spot ÷ distance moved by solvent front.**',
    'Colourless amino acids are revealed with **ninhydrin** (purple spots).',
  ],
  worked: { head: 'Worked example', q: `A spot moves ${TLC.spots[1][1]} cm; the solvent ${TLC.front} cm. Rf?`,
    steps: [['Rf', `${TLC.spots[1][1]} ÷ ${TLC.front}`], ['Value', `${RF[1][1].toFixed(2)}`], ['Use', 'compare with standards in the same solvent']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the baseline drawn in pencil?',
  notes: 'QUICK CHECK ANSWER: graphite does not dissolve in the solvent; ink would run and form spots.\nSpec 2.1.2 (s); PAG 6. Rf values calculated in the build.',
}), '2.1.2 (s) Chromatography');

// ======================= 20 PRACTICE: TESTS =======================
{
  const s = D.contentHeader('Practice: Tests and Analysis', 'Specification 2.1.2 (q)–(s) • method, result, interpretation', { tag: '2.1.2 (q)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Describe how to find the glucose concentration of a urine sample using Benedict’s reagent and a colorimeter.`,
    [['Standards', `dilute ${STOCK} mmol dm⁻³ stock (e.g. ${DIL[0][1]} cm³ + ${DIL[0][2]} cm³ water for ${DIL[0][0]})`], ['React', 'same volume of Benedict’s, same time and temperature; filter'], ['Measure', 'absorbance with a red filter; zero with water'], ['Read off', 'plot calibration curve; use the unknown’s absorbance']], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Describe the biuret test and a positive result.',
    `**2** An unknown has absorbance ${UNK2}. Use the line to find its concentration.`,
    '**3** How would you make 10 cm³ of 6 mmol dm⁻³ glucose from the stock?',
    '**4** A spot moves 5.4 cm; the solvent 9.0 cm. Which standard is it?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which reagent shows colourless amino acids on a chromatogram?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Add NaOH then a few drops of dilute CuSO₄ (or biuret reagent); blue → lilac/purple. 2) (${UNK2} − ${icpt.toFixed(3)}) ÷ (${slope.toFixed(3)}) = ${cUnk2} mmol dm⁻³. 3) ${DIL[2][1]} cm³ stock + ${DIL[2][2]} cm³ water. 4) Rf ${RF[1][1].toFixed(2)}: standard B.\nQUICK CHECK: ninhydrin.`);
  reg(s, 'Practice: tests');
}

// ======================= 21 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.2 (q)–(s) • tests and analysis', [
  { q: 'Describe how to test for a non-reducing sugar.', marks: 3, ms: 'Benedict’s negative first (1); boil with dilute HCl then neutralise (1); Benedict’s again: brick red (1).' },
  { q: 'Give the reagent and positive result for starch.', marks: 1, ms: 'Iodine: blue-black (1).' },
  { q: 'Explain why a calibration curve is needed in colorimetry.', marks: 1, ms: 'To convert absorbance into concentration using standards of known concentration (1).' },
  { q: 'Define Rf.', marks: 1, ms: 'Distance moved by spot ÷ distance moved by solvent front (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 22 KEY WORDS =======================
reg(D.keyWords([
  ['Amino acid', 'NH₂, COOH, H and R on one C.'],
  ['Peptide bond', '–CO–NH– formed by condensation.'],
  ['Primary structure', 'Sequence of amino acids.'],
  ['Secondary structure', 'α-helix, β-sheet (H bonds).'],
  ['Tertiary structure', '3D shape from R-group bonds.'],
  ['Quaternary structure', 'Two or more polypeptides.'],
  ['Disulfide bridge', 'Covalent S–S between cysteines.'],
  ['Globular protein', 'Compact, soluble, metabolic.'],
  ['Fibrous protein', 'Long, insoluble, structural.'],
  ['Prosthetic group', 'Non-protein part (e.g. haem).'],
  ['Benedict’s test', 'Reducing sugar: brick red.'],
  ['Biuret test', 'Protein: lilac/purple.'],
  ['Emulsion test', 'Lipid: white emulsion.'],
  ['Colorimeter', 'Measures absorbance.'],
  ['Calibration curve', 'Absorbance vs known concentration.'],
  ['Rf value', 'Spot distance ÷ solvent distance.'],
], { notes: 'Cover-and-recall. Name tertiary bonds precisely.' }), 'Summary: key words');

// ======================= 23 FULL QUESTION =======================
reg(D.fullQuestion('A student investigates proteins and sugars in a food sample.', [
  { l: 'a', q: 'Describe how a peptide bond is formed and broken.', marks: 2, ms: 'Condensation between COOH and NH₂, releasing water (1); hydrolysis using water (protease) (1).' },
  { l: 'b', q: 'Explain how the tertiary structure of a protein is held in place.', marks: 3, ms: 'Bonds between R groups (1); hydrogen, ionic, disulfide (1); hydrophobic interactions / hydrophobic inside (1).' },
  { l: 'c', q: 'The sample gives a negative Benedict’s test but a positive result after boiling with acid and neutralising. Explain.', marks: 2, ms: 'Contains a non-reducing sugar (sucrose) (1); acid hydrolyses glycosidic bond into reducing monosaccharides (1).' },
  { l: 'd', q: `Using the calibration line A = ${slope.toFixed(3)}c + ${icpt.toFixed(3)}, find the glucose concentration for absorbance ${UNK}.`, marks: 2, ms: `Rearrange (1); ${cUnk} mmol dm⁻³ (1).` },
  { l: 'e', q: 'Amino acids in the sample were separated by TLC. A spot moved 7.2 cm; the solvent 9.0 cm. Calculate Rf and suggest how the amino acid was identified.', marks: 2, ms: `${RF[2][1].toFixed(2)} (1); compare with Rf of standards run in the same solvent (1).` },
  { l: 'f', q: 'Give two differences between haemoglobin and collagen.', marks: 2, ms: 'Any two: globular vs fibrous; soluble vs insoluble; prosthetic group vs none; 4 vs 3 chains; transport vs structural (2).' },
], 13, { subtitle: 'Specification 2.1.2 (k)–(s) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 24–25 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Draw a dipeptide and circle the peptide bond.', marks: 2, ms: 'Correct backbone with R groups (1); peptide bond –CO–NH– identified (1).' },
  { n: '2', q: 'Compare the secondary and tertiary structure of a protein.', marks: 3, ms: 'Secondary: H bonds between backbone groups (1); α-helix/β-sheet (1); tertiary: R-group bonds giving 3D shape (1).' },
  { n: '3', q: 'Give a role for each of: Na⁺, PO₄³⁻, NO₃⁻.', marks: 3, ms: 'Na⁺: nerve impulses/co-transport (1); PO₄³⁻: ATP/DNA/phospholipids (1); NO₃⁻: amino acids in plants (1).' },
  { n: '4', q: `Describe how to make 10 cm³ of 2, 4, 6 and 8 mmol dm⁻³ glucose from a ${STOCK} mmol dm⁻³ stock.`, marks: 3, ms: `${DIL.map(([c, v1, vw]) => `${c}: ${v1} cm³ stock + ${vw} cm³ water`).join('; ')} (3).` },
  { n: '5', q: '**Extended response.** Describe how you would identify which of three unlabelled solutions contains glucose, sucrose or starch, and how you could find the concentration of the glucose solution.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Iodine test: blue-black identifies starch.',
    'Benedict’s with heating: brick red identifies glucose (reducing sugar).',
    'Sucrose: negative Benedict’s; positive after boiling with acid and neutralising.',
    'Make glucose standards by dilution; react each with Benedict’s under identical conditions.',
    'Measure absorbance with a colorimeter (zero with a blank); plot a calibration curve.',
    'Read the unknown’s concentration from its absorbance.',
  ], 'Level 3 answers identify all three solutions with reasons and give a complete quantitative method.');
}
D.homework('Answer every question. Give full observations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.2B_ProteinsTests.pptx')).then(() => { console.log(SLIDES.join('\n')); });
