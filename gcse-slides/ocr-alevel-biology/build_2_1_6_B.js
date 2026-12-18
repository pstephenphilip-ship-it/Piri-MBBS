// build_2_1_6_B.js — OCR A Level Biology A (H420) 2.1.6 Cell diversity and cellular organisation (part B).
// Specialised cells (erythrocytes, neutrophils, sperm, palisade, root hair, guard cells); tissues (squamous and ciliated epithelia,
// cartilage, muscle, xylem, phloem); organs and organ systems; stem cells, potency, bone marrow and meristems; uses of stem cells.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_6_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, actual, magnification } = B;

const DECK = {
  code: '2.1.6',
  title: 'Cell diversity and organisation',
  subtitle: 'Specialised cells, tissues, organs and stem cells',
  specRange: '2.1.6 (g)–(k)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Specialised cells', 'Tissues', 'Organs', 'Stem cells', 'Potency', 'Differentiation'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH } = D;
const { whereFits, ball, ellipse, wave, mito, chloroplast } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r1 = x => Math.round(x * 10) / 10;
const r2 = x => Math.round(x * 100) / 100;

// ======================= CALCULATIONS (checked) =======================
// erythrocyte: biconcave disc vs a sphere of the same volume
const RBC = { V: 90, SA: 136 }; // µm³, µm² (typical values)
const rSphere = Math.cbrt(3 * RBC.V / (4 * Math.PI));
const SAsphere = 4 * Math.PI * rSphere ** 2;
calc('sphere radius (µm)', r2(rSphere), 2.78);
calc('sphere SA (µm²)', r1(SAsphere), 97.1);
calc('RBC SA:V', r2(RBC.SA / RBC.V), 1.51);
calc('sphere SA:V', r2(SAsphere / RBC.V), 1.08);
const extraSA = Math.round((RBC.SA / SAsphere - 1) * 100); calc('% more surface', extraSA, 40);
// magnification: actual = image ÷ magnification
const MAG = {
  rbc: { image: 30, iu: 'mm', mag: 4000 },        // 7.5 µm
  palisade: { image: 32, iu: 'mm', mag: 500 },    // 64 µm
  guard: { image: 18, iu: 'mm', mag: 400 },       // 45 µm
  neut: { image: 48, iu: 'mm', mag: 4000 },       // 12 µm
  sperm: { image: 25, iu: 'mm', mag: 500 },       // 50 µm
};
const act = k => actual(MAG[k].image, MAG[k].iu, MAG[k].mag);
calc('RBC actual (µm)', act('rbc'), 7.5); calc('palisade actual (µm)', act('palisade'), 64);
calc('guard actual (µm)', act('guard'), 45); calc('neutrophil actual (µm)', act('neut'), 12); calc('sperm actual (µm)', act('sperm'), 50);
// magnification from an image and an actual size
calc('mag of 7.5 µm RBC drawn 45 mm', magnification(45, 'mm', 7.5, 'µm'), 6000);
// erythrocyte numbers (model): ~2.5 million made per second
const perSec = 2.5e6; calc('RBC per day (×10^11)', r2(perSec * 86400 / 1e11), 2.16);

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
const RED = 'C62828', GRN = '2E7D32', NUC = 'B39DDB', NUCE = '5E35B1', CELLF = 'FFF8E1', CELLE = '8D6E63';
const cap = (s, x, y, w, t) => label(s, x - w / 2, y, w, t, { size: 9, h: 0.4, color: C.grey });
const tag = (s, x, y, w, t) => label(s, x - w / 2, y, w, `**${t}**`, { size: 10, h: 0.24 });

function erythrocyte(s, x, y) {
  ellipse(s, x, y, 0.32, 0.32, 'E57373', RED, 1.5); ellipse(s, x, y, 0.15, 0.15, 'EF9A9A', 'EF9A9A', 0.5);
  // side view: biconcave
  const sx = x + 0.72;
  ellipse(s, sx - 0.2, y, 0.1, 0.14, 'E57373', RED, 1.25); ellipse(s, sx + 0.2, y, 0.1, 0.14, 'E57373', RED, 1.25);
  box(s, sx - 0.2, y - 0.06, 0.4, 0.12, 'E57373', 'E57373', { lw: 0.5 });
  line(s, sx - 0.2, y - 0.06, sx + 0.2, y - 0.06, RED, 1.25); line(s, sx - 0.2, y + 0.06, sx + 0.2, y + 0.06, RED, 1.25);
}
function neutrophil(s, x, y) {
  ellipse(s, x, y, 0.42, 0.4, 'F3E5F5', '8E24AA', 1.5);
  [[-0.16, -0.06], [0.0, 0.1], [0.16, -0.05]].forEach(([dx, dy], i, a) => { if (i) line(s, x + a[i - 1][0], y + a[i - 1][1], x + dx, y + dy, NUCE, 2); });
  [[-0.16, -0.06], [0.0, 0.1], [0.16, -0.05]].forEach(([dx, dy]) => ellipse(s, x + dx, y + dy, 0.09, 0.08, NUC, NUCE, 1));
  [[-0.25, 0.18], [0.22, 0.2], [-0.05, -0.25], [0.26, -0.2], [-0.27, -0.12], [0.08, 0.27]].forEach(([dx, dy]) => ball(s, x + dx, y + dy, 0.025, 'F48FB1', 'C2185B', 0.5));
}
function sperm(s, x, y) {
  ellipse(s, x, y, 0.2, 0.12, 'E3F2FD', '1565C0', 1.5); ellipse(s, x - 0.08, y, 0.1, 0.08, NUC, NUCE, 1);
  ellipse(s, x - 0.12, y, 0.11, 0.115, null, 'F57C00', 1.5);         // acrosome cap
  box(s, x + 0.2, y - 0.05, 0.4, 0.1, 'FFE0B2', 'E65100', { lw: 1 });
  [0.27, 0.37, 0.47].forEach(dx => ellipse(s, x + dx, y, 0.04, 0.035, 'FFB74D', 'E65100', 0.5));
  wave(s, x + 0.6, y, x + 1.6, 0.07, 3, '1565C0', 1.5);
}
function palisade(s, x, y) {
  box(s, x - 0.28, y - 0.65, 0.56, 1.3, 'F1F8E9', '33691E', { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 2 });
  box(s, x - 0.12, y - 0.4, 0.24, 0.8, 'E1F5FE', '81D4FA', { shape: SH.ROUNDED_RECTANGLE, r: 0.3, lw: 0.75 });
  for (let k = 0; k < 6; k++) [-0.19, 0.19].forEach(dx => chloroplast(s, x + dx, y - 0.5 + k * 0.2, 0.05, 0.08, { grana: 1 }));
  ellipse(s, x, y + 0.5, 0.08, 0.06, NUC, NUCE, 1);
}
function rootHair(s, x, y) {
  box(s, x - 0.3, y - 0.22, 0.6, 0.44, CELLF, CELLE, { lw: 2 });
  box(s, x + 0.28, y - 0.17, 0.85, 0.12, CELLF, CELLF, { lw: 0.5 });
  line(s, x + 0.3, y - 0.17, x + 1.1, y - 0.17, CELLE, 2); line(s, x + 0.3, y - 0.05, x + 1.1, y - 0.05, CELLE, 2);
  ellipse(s, x + 1.1, y - 0.11, 0.06, 0.06, CELLF, CELLE, 2); box(s, x + 1.03, y - 0.16, 0.07, 0.1, CELLF, CELLF, { lw: 0.25 });
  ellipse(s, x - 0.1, y + 0.05, 0.08, 0.07, NUC, NUCE, 1); mito(s, x + 0.15, y + 0.1, 0.07, 0.04);
}
function guardCells(s, x, y) {
  [-1, 1].forEach(d => {
    ellipse(s, x + d * 0.21, y, 0.17, 0.44, 'F1F8E9', '33691E', 1.75);
    line(s, x + d * 0.07, y - 0.25, x + d * 0.07, y + 0.25, '1B5E20', 3.5);           // thick inner wall
    [-0.22, 0.0, 0.22].forEach(dy => chloroplast(s, x + d * 0.25, y + dy, 0.04, 0.055, { grana: 1 }));
  });
  label(s, x - 0.3, y - 0.78, 0.6, 'stoma', { size: 8.5, h: 0.22, color: C.grey }); line(s, x, y - 0.56, x, y - 0.12, C.grey, 0.75);
}
// tissue panels (x, y = top-left, 2.4 × 1.0)
function squamous(s, x, y) {
  line(s, x, y + 0.75, x + 2.4, y + 0.75, '6D4C41', 2);
  for (let k = 0; k < 6; k++) { box(s, x + k * 0.4, y + 0.6, 0.4, 0.14, 'FFEBEE', 'C2185B', { lw: 1 }); ellipse(s, x + k * 0.4 + 0.2, y + 0.67, 0.08, 0.035, NUC, NUCE, 0.75); }
}
function ciliated(s, x, y) {
  line(s, x, y + 0.95, x + 2.4, y + 0.95, '6D4C41', 2);
  for (let k = 0; k < 7; k++) {
    const cx = x + k * 0.34, goblet = k === 3;
    box(s, cx, y + 0.35, 0.34, 0.6, goblet ? 'E1F5FE' : 'FFF3E0', '8D6E63', { lw: 1 });
    ellipse(s, cx + 0.17, y + 0.8, 0.07, 0.06, NUC, NUCE, 0.75);
    if (goblet) [[0.1, 0.45], [0.22, 0.5], [0.15, 0.6], [0.24, 0.65]].forEach(([dx, dy]) => ball(s, cx + dx, y + dy, 0.035, '81D4FA', '0277BD', 0.5));
    else for (let c = 0; c < 4; c++) line(s, cx + 0.05 + c * 0.08, y + 0.35, cx + 0.05 + c * 0.08, y + 0.17, '5D4037', 1);
  }
}
function cartilage(s, x, y) {
  box(s, x, y + 0.1, 2.4, 0.85, 'E3F2FD', '90CAF9', { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 });
  [[0.3, 0.35], [0.8, 0.65], [1.3, 0.35], [1.8, 0.65], [2.1, 0.3], [0.55, 0.75]].forEach(([dx, dy]) => {
    ellipse(s, x + dx, y + dy, 0.14, 0.1, 'FFFFFF', '64B5F6', 1); ellipse(s, x + dx - 0.04, y + dy, 0.045, 0.04, NUC, NUCE, 0.75); ellipse(s, x + dx + 0.05, y + dy, 0.045, 0.04, NUC, NUCE, 0.75);
  });
}
function muscle(s, x, y) {
  [0.15, 0.45, 0.75].forEach(dy => {
    box(s, x, y + dy - 0.12, 2.4, 0.25, 'FFCDD2', 'C62828', { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1 });
    for (let k = 1; k < 24; k++) line(s, x + k * 0.1, y + dy - 0.1, x + k * 0.1, y + dy + 0.11, k % 2 ? 'E57373' : 'B71C1C', 0.75);
    [0.4, 1.3, 2.0].forEach(nx => ellipse(s, x + nx, y + dy - 0.1, 0.09, 0.03, NUC, NUCE, 0.75));
  });
}
function lbl(s, x, y, tx, ty, t, w = 1.3) { label(s, x, y - 0.12, w, t, { size: 9, h: 0.24, align: 'left', color: C.ink }); line(s, x - 0.03, y, tx, ty, C.grey, 0.75); }
function xylem(s, x, y, h) {
  box(s, x, y, 0.45, h, 'FFFDE7', 'FFFDE7', { lw: 0.25 });
  line(s, x, y, x, y + h, '5D4037', 2.5); line(s, x + 0.45, y, x + 0.45, y + h, '5D4037', 2.5);
  for (let k = 0; k * 0.22 < h - 0.1; k++) line(s, x, y + 0.08 + k * 0.22, x + 0.45, y + 0.2 + k * 0.22, '795548', 2.5);
}
function phloem(s, x, y, h) {
  const n = 3, eh = h / n;
  for (let k = 0; k < n; k++) {
    const ey = y + k * eh;
    box(s, x, ey, 0.45, eh, 'E8F5E9', GRN, { lw: 1.5 });
    box(s, x + 0.47, ey + 0.05, 0.22, eh - 0.1, 'FFF3E0', 'E65100', { shape: SH.ROUNDED_RECTANGLE, r: 0.2, lw: 1 });
    ellipse(s, x + 0.58, ey + eh * 0.4, 0.06, 0.06, NUC, NUCE, 0.75); mito(s, x + 0.58, ey + eh * 0.68, 0.06, 0.035);
    if (k) for (let p = 0; p < 4; p++) box(s, x + 0.03 + p * 0.11, ey - 0.02, 0.07, 0.04, '1B5E20', '1B5E20', { lw: 0.25 });
  }
}
function flow(s, items, x, y, w, h, gap, cols) {
  items.forEach((t, i) => {
    const bx = x + i * (w + gap);
    box(s, bx, y, w, h, cols[i] || C.cardBlue, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 });
    label(s, bx, y, w, t, { size: 9, h });
    if (i) arrow(s, bx - gap + 0.02, y + h / 2, bx - 0.02, y + h / 2, C.ink, 1.25);
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Cell diversity and organisation',
  titleSize: 26,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology` },
    { icon: '◎', text: 'Specialised animal and plant cells, tissues, organs and organ systems, stem cells and their uses' },
    { icon: '✓', text: 'Magnifications, actual sizes and the erythrocyte SA:V comparison are calculated and checked in the build' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.6 points on cell diversity: (g) how cells of multicellular organisms are specialised: erythrocytes, neutrophils, squamous and ciliated epithelial cells, sperm cells, palisade cells, root hair cells and guard cells; (h) organisation of cells into tissues: squamous and ciliated epithelia, cartilage, muscle, xylem and phloem; (i) organs and organ systems working together; (j) features of stem cells: potency, differentiation into erythrocytes and neutrophils from bone marrow and xylem and phloem from meristems; (k) potential uses of stem cells in research and medicine. Letters from memory: see SPEC_2_1_6.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.6 (g)', text: 'Explain how **animal cells** are specialised.' },
  { code: '2.1.6 (g)', text: 'Explain how **plant cells** are specialised.' },
  { code: '2.1.6 (h)', text: 'Describe **animal tissues**.' },
  { code: '2.1.6 (h)', text: 'Describe **xylem** and **phloem**.' },
  { code: '2.1.6 (i)', text: 'Explain how **organs** and **organ systems** work.' },
  { code: '2.1.6 (j)', text: 'Describe **stem cells** and **potency**.' },
  { code: '2.1.6 (j)', text: 'Explain how blood cells and xylem/phloem form.' },
  { code: '2.1.6 (k)', text: 'Evaluate **uses of stem cells**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.6 (g)–(k), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.6', [
  'Uses **organelles** and **microscopy** (2.1.1) and **mitosis** (2.1.6 A).',
  'Leads to **gas exchange** (3.1.1), **blood and transport** (3.1.2, 3.1.3) and **immunity** (4.1.1).',
  'Stem cells link to **gene expression** and **cellular control** (6.1.1).',
  'Exam errors: link each **feature** to its **function**; potency words are not interchangeable.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.1 • microscopy', q: 'Write the equation linking magnification, image size and actual size.' },
  { from: '2.1.1 • organelles', q: 'Give the function of lysosomes.' },
  { from: '2.1.5 • membranes', q: 'Why do thin barriers speed up diffusion?' },
  { from: '2.1.6 A • mitosis', q: 'Why are cells made by mitosis genetically identical?' },
  { from: 'GCSE • cells', q: 'What is a stem cell?' },
  { from: 'GCSE • plants', q: 'Name the tissue that carries water in plants.' },
], { subtitle: 'Recall from 2.1.1, 2.1.5, 2.1.6 A and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Magnification = image size ÷ actual size.\n2. Contain hydrolytic enzymes (digest worn-out organelles, pathogens).\n3. Shorter diffusion distance.\n4. DNA replicated exactly; chromatids separated equally; no crossing over.\n5. An undifferentiated cell that can divide and differentiate into specialised cells.\n6. Xylem.' }), 'Retrieval starter');

// ======================= 5 ANIMAL CELLS =======================
reg(D.contentSlide({
  title: 'Specialised Animal Cells',
  subtitle: 'Specification 2.1.6 (g)',
  tag: '2.1.6 (g)', caption: 'schematic cells, not to scale',
  draw: (s, p) => {
    const y = 2.2;
    erythrocyte(s, 1.25, y); neutrophil(s, 3.3, y); sperm(s, 4.4, y);
    cap(s, 1.6, 2.65, 1.6, 'erythrocyte (face and side)'); cap(s, 3.3, 2.65, 1.2, 'neutrophil'); cap(s, 4.95, 2.65, 1.6, 'sperm cell');
    table(s, 0.85, 3.2, 5.3, [1.2, 2.2, 1.9], ['cell', 'features', 'function'], [
      ['erythrocyte', 'biconcave; no nucleus; haemoglobin; flexible', 'carries O₂'],
      ['neutrophil', 'lobed nucleus; many lysosomes; flexible', 'engulfs pathogens'],
      ['sperm', 'acrosome; mitochondria in midpiece; flagellum', 'reaches and fertilises egg'],
    ], { size: 9, rowH: 0.55 });
  },
  head: 'Key ideas',
  lines: [
    '**Erythrocytes:** biconcave shape gives a large **SA:V** for O₂ diffusion; no nucleus leaves room for haemoglobin.',
    '**Neutrophils:** lobed nucleus lets them squeeze through gaps; **lysosomes** digest engulfed pathogens.',
    '**Sperm:** **acrosome** enzymes digest the egg’s outer layer; mitochondria release energy for the **flagellum**.',
    'Always link the **feature** to its **function**.',
  ],
  worked: { head: 'Worked example', q: `An erythrocyte has V = ${RBC.V} µm³ and SA = ${RBC.SA} µm². Compare with a sphere of the same volume.`,
    steps: [['Sphere r', `∛(3 × ${RBC.V} ÷ 4π) = ${r2(rSphere)} µm`], ['Sphere SA', `4πr² = ${r1(SAsphere)} µm²`], ['Compare', `SA:V ${r2(RBC.SA / RBC.V)} vs ${r2(SAsphere / RBC.V)}: about ${extraSA}% more surface`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why do erythrocytes have no nucleus?',
  notes: `QUICK CHECK ANSWER: more room for haemoglobin, so more O₂ carried.\nSpec 2.1.6 (g). Typical erythrocyte V ≈ ${RBC.V} µm³, SA ≈ ${RBC.SA} µm²; sphere of same volume r = ${rSphere.toFixed(3)} µm, SA = ${SAsphere.toFixed(1)} µm². Diagrams schematic.`,
}), '2.1.6 (g) Animal cells');

// ======================= 6 PLANT CELLS =======================
reg(D.contentSlide({
  title: 'Specialised Plant Cells',
  subtitle: 'Specification 2.1.6 (g)',
  tag: '2.1.6 (g)', caption: 'schematic cells, not to scale',
  draw: (s, p) => {
    palisade(s, 1.35, 2.4); rootHair(s, 2.75, 2.4); guardCells(s, 5.15, 2.4);
    cap(s, 1.35, 3.1, 1.4, 'palisade cell'); cap(s, 3.15, 3.1, 1.6, 'root hair cell'); cap(s, 5.15, 3.1, 1.4, 'guard cells and stoma');
    table(s, 0.85, 3.6, 5.3, [1.2, 2.3, 1.8], ['cell', 'features', 'function'], [
      ['palisade', 'many chloroplasts; long, thin; large vacuole', 'photosynthesis'],
      ['root hair', 'long extension: large SA; carrier proteins', 'absorbs water and ions'],
      ['guard cell', 'thick inner wall; change turgor', 'open and close stomata'],
    ], { size: 9, rowH: 0.45 });
  },
  head: 'Key ideas',
  lines: [
    '**Palisade cells:** packed with **chloroplasts** near the top of the leaf; long shape absorbs more light.',
    '**Root hair cells:** hair gives a large **surface area**; carrier proteins for **active transport** of ions.',
    '**Guard cells:** take up water and become **turgid**; thick inner wall makes them curve, opening the **stoma**.',
    'Guard cells lose water and become flaccid: stoma closes.',
  ],
  worked: { head: 'Worked example', q: `A palisade cell is ${MAG.palisade.image} mm long in a drawing at ×${MAG.palisade.mag}. Actual length?`,
    steps: [['Convert', `${MAG.palisade.image} mm = ${MAG.palisade.image * 1000} µm`], ['÷ mag', `${MAG.palisade.image * 1000} ÷ ${MAG.palisade.mag}`], ['Answer', `${act('palisade')} µm`]], size: 11 },
  workedH: 1.75,
  qc: 'Why do root hair cells have many mitochondria?',
  notes: 'QUICK CHECK ANSWER: release ATP for active transport of mineral ions into the cell.\nSpec 2.1.6 (g). Diagrams schematic.',
}), '2.1.6 (g) Plant cells');

// ======================= 7 PRACTICE: CELLS =======================
{
  const s = D.contentHeader('Practice: Specialised Cells', 'Specification 2.1.6 (g) • feature → function • magnification', { tag: '2.1.6 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `An erythrocyte measures ${MAG.rbc.image} mm in a micrograph at ×${MAG.rbc.mag}. Calculate its actual diameter in µm.`,
    [['Equation', 'actual = image ÷ magnification'], ['Convert', `${MAG.rbc.image} mm = ${MAG.rbc.image * 1000} µm`], ['Divide', `${MAG.rbc.image * 1000} ÷ ${MAG.rbc.mag}`], ['Answer', `${act('rbc')} µm`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** A neutrophil is ${MAG.neut.image} mm wide at ×${MAG.neut.mag}. Find its actual width.`,
    `**2** A guard cell is ${MAG.guard.image} mm long at ×${MAG.guard.mag}. Find its actual length.`,
    '**3** Explain two ways a sperm cell is adapted.',
    '**4** Explain how guard cells open a stoma.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, `What magnification makes a ${7.5} µm erythrocyte 45 mm wide?`);
  D.notes(s, `YOUR TURN ANSWERS: 1) ${MAG.neut.image * 1000} ÷ ${MAG.neut.mag} = ${act('neut')} µm. 2) ${MAG.guard.image * 1000} ÷ ${MAG.guard.mag} = ${act('guard')} µm. 3) Acrosome with enzymes to digest the egg’s outer layer; many mitochondria release energy for the flagellum to swim; haploid nucleus. 4) Ions pumped in, water potential lowered, water enters by osmosis; cells turgid; thick inner walls make the cells curve apart.\nQUICK CHECK: 45 000 ÷ 7.5 = ×${magnification(45, 'mm', 7.5, 'µm')}.`);
  reg(s, 'Practice: cells');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.6 (g) • specialised cells', [
  { q: 'Explain two ways an erythrocyte is adapted to carry oxygen.', marks: 2, ms: 'Biconcave: large SA:V for diffusion (1); no nucleus: more room for haemoglobin / flexible to pass through capillaries (1).' },
  { q: 'Explain how a neutrophil is adapted to destroy pathogens.', marks: 2, ms: 'Lobed nucleus: squeezes through gaps (1); many lysosomes with hydrolytic enzymes digest engulfed pathogens (1).' },
  { q: 'Give two features of palisade cells that increase photosynthesis.', marks: 2, ms: 'Many chloroplasts (1); long thin shape / near top of leaf / large vacuole pushes chloroplasts to edge (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 ANIMAL TISSUES =======================
reg(D.contentSlide({
  title: 'Animal Tissues',
  subtitle: 'Specification 2.1.6 (h)',
  tag: '2.1.6 (h)', caption: 'schematic sections of four animal tissues',
  draw: (s, p) => {
    squamous(s, 0.95, 1.55); ciliated(s, 3.6, 1.55); cartilage(s, 0.95, 3.25); muscle(s, 3.6, 3.25);
    tag(s, 2.15, 2.6, 2.4, 'squamous epithelium'); cap(s, 2.15, 2.85, 2.4, 'flat, thin cells: alveoli, capillaries');
    tag(s, 4.8, 2.6, 2.4, 'ciliated epithelium'); cap(s, 4.8, 2.85, 2.4, 'cilia + goblet cell (mucus): airways');
    tag(s, 2.15, 4.3, 2.4, 'cartilage'); cap(s, 2.15, 4.55, 2.4, 'chondrocytes in a collagen matrix');
    tag(s, 4.8, 4.3, 2.4, 'skeletal muscle'); cap(s, 4.8, 4.55, 2.4, 'striated fibres; many nuclei');
  },
  head: 'Key ideas',
  lines: [
    'A **tissue** is a group of similar cells working together for a function.',
    '**Squamous epithelium:** one layer of flat cells: **short diffusion distance**.',
    '**Ciliated epithelium:** cilia beat to move **mucus** (made by **goblet cells**) up the airways.',
    '**Cartilage:** firm, flexible support (trachea, ends of bones); **muscle:** contracts to move.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why alveoli are lined with squamous epithelium.',
    steps: [['Cells', 'thin and flat, one layer'], ['So', 'short diffusion distance'], ['Answer', 'fast diffusion of O₂ and CO₂']], size: 11 },
  workedH: 1.75,
  qc: 'Which cells in ciliated epithelium make mucus?',
  notes: 'QUICK CHECK ANSWER: goblet cells.\nSpec 2.1.6 (h). Diagrams schematic.',
}), '2.1.6 (h) Animal tissues');

// ======================= 10 PLANT TISSUES =======================
reg(D.contentSlide({
  title: 'Plant Tissues: Xylem and Phloem',
  subtitle: 'Specification 2.1.6 (h)',
  tag: '2.1.6 (h)', caption: 'schematic longitudinal sections',
  draw: (s, p) => {
    xylem(s, 1.0, 1.75, 2.9); phloem(s, 3.4, 1.75, 2.9);
    lbl(s, 1.65, 2.05, 1.45, 2.05, 'lignin thickening');
    lbl(s, 1.65, 3.2, 1.45, 3.2, 'no end walls');
    lbl(s, 1.65, 4.3, 1.45, 4.3, 'dead, hollow tube');
    lbl(s, 4.3, 2.72, 3.85, 2.72, 'sieve plate');
    lbl(s, 4.3, 3.25, 4.03, 3.12, 'companion cell');
    lbl(s, 4.3, 3.8, 3.85, 3.75, 'sieve tube element');
    tag(s, 1.22, 4.75, 1.6, 'xylem'); tag(s, 3.75, 4.75, 1.6, 'phloem');
    cap(s, 1.22, 5.0, 2.0, 'water and ions up'); cap(s, 3.75, 5.0, 2.2, 'sugars up and down');
  },
  head: 'Key ideas',
  lines: [
    '**Xylem vessels:** dead cells, no end walls, **lignin** for strength; carry water and mineral ions upwards.',
    '**Phloem sieve tube elements:** living, few organelles, **sieve plates**; carry **assimilates** (sucrose).',
    '**Companion cells** have many mitochondria and support sieve tubes.',
    'Both form from dividing **meristem** cells (cambium).',
  ],
  worked: { head: 'Exam technique', q: 'Give two differences between xylem vessels and sieve tubes.',
    steps: [['Living', 'xylem dead; phloem living'], ['Walls', 'lignin vs cellulose; no end walls vs sieve plates'], ['Carry', 'water/ions vs sugars']], size: 11 },
  workedH: 1.75,
  qc: 'Why do xylem vessels have no end walls?',
  notes: 'QUICK CHECK ANSWER: to form a continuous tube so water flows without obstruction.\nSpec 2.1.6 (h); detail of transport in 3.1.3. Diagrams schematic.',
}), '2.1.6 (h) Xylem and phloem');

// ======================= 11 ORGANS AND SYSTEMS =======================
reg(D.contentSlide({
  title: 'Organs and Organ Systems',
  subtitle: 'Specification 2.1.6 (i)',
  tag: '2.1.6 (i)', caption: 'levels of organisation, with a leaf as the example organ',
  draw: (s, p) => {
    flow(s, ['cell', 'tissue', 'organ', 'organ system', 'organism'], 0.95, 1.75, 0.88, 0.5, 0.2, ['FFF3E0', 'E8F5E9', 'E3F2FD', 'EDE7F6', 'FCE4EC']);
    flow(s, ['palisade cell', 'palisade mesophyll', 'leaf', 'shoot system', 'plant'], 0.95, 2.45, 0.88, 0.5, 0.2, []);
    table(s, 0.85, 3.3, 5.3, [1.9, 3.4], ['tissue in a leaf', 'role'], [
      ['epidermis', 'protects; waxy cuticle; guard cells'],
      ['palisade mesophyll', 'main site of photosynthesis'],
      ['spongy mesophyll', 'air spaces for gas exchange'],
      ['xylem and phloem', 'bring water; remove sugars'],
    ], { size: 9.5, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    'An **organ** is a group of tissues working together for one or more functions.',
    'An **organ system** is a group of organs working together (e.g. the digestive system).',
    'Systems **interact**: the circulatory system carries O₂ from the gas exchange system to muscles.',
    'Specialisation lets each part do one job **efficiently**.',
  ],
  worked: { head: 'Exam technique', q: 'Name the levels of organisation in the gas exchange system.',
    steps: [['Cell', 'squamous epithelial cell'], ['Tissue → organ', 'squamous epithelium → lung'], ['System', 'gas exchange system']], size: 11 },
  workedH: 1.75,
  qc: 'Name two organ systems that work together to supply muscles with oxygen.',
  notes: 'QUICK CHECK ANSWER: the gas exchange (respiratory) system and the circulatory system.\nSpec 2.1.6 (i).',
}), '2.1.6 (i) Organs');

// ======================= 12 PRACTICE: TISSUES =======================
{
  const s = D.contentHeader('Practice: Tissues and Organs', 'Specification 2.1.6 (h), (i) • structure → function', { tag: '2.1.6 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain how ciliated epithelium and goblet cells work together to protect the lungs.',
    [['Goblet cells', 'secrete mucus'], ['Mucus', 'traps dust and pathogens'], ['Cilia', 'beat in a wave'], ['Result', 'mucus moved up to the throat and swallowed']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Define tissue, organ and organ system.',
    '**2** Explain how xylem is adapted to carry water.',
    '**3** Explain the role of companion cells.',
    '**4** Suggest why cartilage in the trachea is in C-shaped rings.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which plant tissue contains lignin?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Tissue: similar cells working together; organ: tissues working together; organ system: organs working together. 2) Dead, hollow, no end walls: continuous column; lignin strengthens and waterproofs; pits allow lateral movement. 3) Many mitochondria provide ATP for loading sucrose; carry out metabolism for the sieve tube element. 4) Keeps the trachea open while letting it flex / lets the oesophagus expand when swallowing.\nQUICK CHECK: xylem.');
  reg(s, 'Practice: tissues');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.6 (h), (i) • tissues and organs', [
  { q: 'Describe the structure of squamous epithelium and give one place it is found.', marks: 2, ms: 'Single layer of thin, flat cells on a basement membrane (1); alveoli / capillary walls (1).' },
  { q: 'Explain how sieve tube elements are adapted for translocation.', marks: 2, ms: 'Few organelles / no nucleus so little resistance (1); sieve plates let sap pass between elements (1).' },
  { q: 'Define the term organ and give one plant example.', marks: 2, ms: 'Group of tissues working together for a function (1); leaf / root / stem / flower (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 STEM CELLS =======================
reg(D.contentSlide({
  title: 'Stem Cells and Potency',
  subtitle: 'Specification 2.1.6 (j)',
  tag: '2.1.6 (j)', caption: 'potency falls as cells become more specialised',
  draw: (s, p) => {
    flow(s, ['zygote', 'embryo stem cell', 'blood stem cell', 'erythrocyte'], 0.95, 1.75, 1.1, 0.55, 0.3, ['FCE4EC', 'EDE7F6', 'E3F2FD', 'FFEBEE']);
    ['totipotent', 'pluripotent', 'multipotent', 'specialised'].forEach((t, i) => cap(s, 0.95 + i * 1.4 + 0.55, 2.35, 1.3, t));
    table(s, 0.85, 3.0, 5.3, [1.4, 2.4, 1.5], ['potency', 'can become', 'example'], [
      ['totipotent', 'any cell, incl. placenta', 'zygote, early embryo'],
      ['pluripotent', 'any body cell (not placenta)', 'embryonic stem cells'],
      ['multipotent', 'a few related cell types', 'bone marrow'],
      ['unipotent', 'one cell type', 'skin stem cells'],
    ], { size: 9.5, rowH: 0.48 });
  },
  head: 'Key ideas',
  lines: [
    '**Stem cells:** undifferentiated cells that can **divide** (mitosis) and **differentiate**.',
    '**Potency:** the range of cell types a stem cell can become.',
    '**Differentiation:** some genes are switched on, others off, so the cell makes different proteins.',
    'Stem cells **renew** tissues: blood, skin, gut lining.',
  ],
  worked: { head: 'Exam technique', q: 'Distinguish between totipotent and pluripotent.',
    steps: [['Totipotent', 'any cell, including extra-embryonic'], ['Pluripotent', 'any body cell, not placenta'], ['Key', 'name the cell types each can form']], size: 11 },
  workedH: 1.75,
  qc: 'What type of stem cell is found in bone marrow?',
  notes: 'QUICK CHECK ANSWER: multipotent (adult) stem cells.\nSpec 2.1.6 (j).',
}), '2.1.6 (j) Potency');

// ======================= 15 DIFFERENTIATION =======================
reg(D.contentSlide({
  title: 'Making Blood Cells, Xylem and Phloem',
  subtitle: 'Specification 2.1.6 (j)',
  tag: '2.1.6 (j)', caption: 'differentiation from stem cells in bone marrow and plant meristems',
  draw: (s, p) => {
    box(s, 0.95, 2.15, 1.3, 0.6, 'E3F2FD', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, 0.95, 2.15, 1.3, 'bone marrow stem cell', { size: 9, h: 0.6 });
    [['erythrocyte', 1.75, 'loses nucleus and organelles; fills with haemoglobin'], ['neutrophil', 2.85, 'lobed nucleus; makes lysosomes']].forEach(([t, y, d]) => {
      arrow(s, 2.3, 2.45, 2.85, y + 0.2, C.ink, 1.25);
      box(s, 2.9, y, 1.15, 0.42, 'FFEBEE', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, 2.9, y, 1.15, `**${t}**`, { size: 9.5, h: 0.42 });
      label(s, 4.1, y - 0.04, 2.0, d, { size: 8.5, h: 0.5, color: C.grey, align: 'left' });
    });
    box(s, 0.95, 3.95, 1.3, 0.6, 'E8F5E9', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, 0.95, 3.95, 1.3, 'meristem (cambium)', { size: 9, h: 0.6 });
    [['xylem', 3.55, 'inside; lignin laid down; cells die'], ['phloem', 4.65, 'outside; sieve plates and companion cells']].forEach(([t, y, d]) => {
      arrow(s, 2.3, 4.25, 2.85, y + 0.2, C.ink, 1.25);
      box(s, 2.9, y, 1.15, 0.42, 'F1F8E9', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1 }); label(s, 2.9, y, 1.15, `**${t}**`, { size: 9.5, h: 0.42 });
      label(s, 4.1, y - 0.04, 2.0, d, { size: 8.5, h: 0.5, color: C.grey, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'Erythrocytes and neutrophils come from **multipotent** stem cells in **bone marrow**.',
    'Erythrocytes live about **120 days**, so millions are made **every second**.',
    'Plant **meristems** (root and shoot tips, cambium) contain dividing stem cells.',
    'Cambium cells differentiate into **xylem** (inside) and **phloem** (outside).',
  ],
  worked: { head: 'Worked example', q: `About ${perSec / 1e6} million erythrocytes are made each second. How many per day?`,
    steps: [['Seconds', '24 × 60 × 60 = 86 400'], ['Multiply', `${perSec / 1e6} × 10⁶ × 86 400`], ['Answer', `≈ ${r2(perSec * 86400 / 1e11)} × 10¹¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Why must erythrocytes be made continuously?',
  notes: `QUICK CHECK ANSWER: they have no nucleus, cannot divide or repair, and live only about 120 days.\nSpec 2.1.6 (j). ${perSec} × 86 400 = ${perSec * 86400} per day (approximate textbook rate).`,
}), '2.1.6 (j) Differentiation');

// ======================= 16 USES OF STEM CELLS =======================
reg(D.contentSlide({
  title: 'Uses of Stem Cells',
  subtitle: 'Specification 2.1.6 (k)',
  tag: '2.1.6 (k)', caption: 'potential uses, sources and issues',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.9, 3.4], ['use', 'example'], [
      ['repair damage', 'heart muscle after a heart attack; spinal injury'],
      ['treat disease', 'type 1 diabetes; Parkinson’s; macular degeneration'],
      ['research', 'how cells develop; testing new drugs'],
    ], { size: 9.5, rowH: 0.45 });
    table(s, 0.85, 3.5, 5.3, [1.9, 1.7, 1.7], ['source', 'potency', 'issue'], [
      ['embryo', 'pluripotent', 'embryo destroyed'],
      ['adult (bone marrow)', 'multipotent', 'fewer cell types'],
      ['umbilical cord blood', 'multipotent', 'must be stored'],
    ], { size: 9.5, rowH: 0.45 });
  },
  head: 'Key ideas',
  lines: [
    'Stem cells could replace cells that the body **cannot repair**.',
    'Treated cells from the **patient’s own** body are not rejected.',
    '**Ethics:** using embryos raises questions about the status of the embryo.',
    'Risks: uncontrolled division could form **tumours**.',
  ],
  worked: { head: 'Exam technique', q: 'Evaluate the use of embryonic stem cells.',
    steps: [['For', 'pluripotent: many cell types'], ['Against', 'embryo destroyed; rejection; tumours'], ['Judge', 'weigh benefit against ethics']], size: 11 },
  workedH: 1.75,
  qc: 'Why might stem cells from a patient’s own bone marrow be preferred?',
  notes: 'QUICK CHECK ANSWER: not rejected by the immune system; no ethical issue about embryos.\nSpec 2.1.6 (k).',
}), '2.1.6 (k) Uses');

// ======================= 17 PRACTICE: STEM CELLS =======================
{
  const s = D.contentHeader('Practice: Stem Cells', 'Specification 2.1.6 (j), (k) • use potency words precisely', { tag: '2.1.6 (j)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain how a bone marrow stem cell becomes an erythrocyte.',
    [['Divides', 'by mitosis'], ['Differentiates', 'certain genes expressed, others not'], ['Makes', 'large amounts of haemoglobin'], ['Loses', 'nucleus and most organelles']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Define stem cell and differentiation.',
    '**2** Put in order of potency: multipotent, totipotent, unipotent, pluripotent.',
    '**3** Explain where xylem and phloem cells come from.',
    '**4** Give one advantage and one disadvantage of using embryonic stem cells.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name one disease that stem cells might treat.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Stem cell: undifferentiated cell that can divide and develop into other cell types; differentiation: a cell becomes specialised by expressing some genes. 2) Totipotent > pluripotent > multipotent > unipotent. 3) Meristem cells (vascular cambium) divide and differentiate: xylem on the inside, phloem on the outside. 4) Advantage: pluripotent, can form many cell types; disadvantage: embryo destroyed / rejection / tumour risk.\nQUICK CHECK: type 1 diabetes, Parkinson’s, macular degeneration, heart damage (any one).');
  reg(s, 'Practice: stem cells');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.6 (j), (k) • stem cells', [
  { q: 'Explain the difference between totipotent and multipotent stem cells.', marks: 2, ms: 'Totipotent: can become any cell type, including placenta (1); multipotent: only a few related types (1).' },
  { q: 'Name the tissue in plants that contains stem cells and two cell types it forms.', marks: 2, ms: 'Meristem / cambium (1); xylem and phloem (1).' },
  { q: 'Give two potential medical uses of stem cells.', marks: 2, ms: 'Any two: heart repair, type 1 diabetes, Parkinson’s, macular degeneration, spinal injury, drug testing (1 each).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Specialised cell', 'Structure suited to one function.'],
  ['Erythrocyte', 'Red blood cell: carries O₂.'],
  ['Neutrophil', 'Phagocyte with lobed nucleus.'],
  ['Acrosome', 'Enzyme cap on sperm head.'],
  ['Palisade cell', 'Leaf cell full of chloroplasts.'],
  ['Guard cell', 'Opens and closes stomata.'],
  ['Tissue', 'Similar cells working together.'],
  ['Squamous epithelium', 'Thin flat cells.'],
  ['Ciliated epithelium', 'Cilia move mucus.'],
  ['Xylem', 'Dead, lignified: water up.'],
  ['Phloem', 'Sieve tubes: sugars.'],
  ['Organ', 'Tissues working together.'],
  ['Stem cell', 'Undifferentiated; can divide.'],
  ['Differentiation', 'Becoming specialised.'],
  ['Potency', 'Range of cell types possible.'],
  ['Meristem', 'Plant stem cell tissue.'],
], { notes: 'Cover-and-recall. Potency order: totipotent > pluripotent > multipotent > unipotent.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Blood contains several types of specialised cell, all made from stem cells in bone marrow.', [
  { l: 'a', q: 'Explain how an erythrocyte is adapted for its function.', marks: 3, ms: 'Biconcave: large SA:V (1); no nucleus: more haemoglobin (1); flexible / small: fits through capillaries (1).' },
  { l: 'b', q: `An erythrocyte is ${MAG.rbc.image} mm wide in a micrograph at ×${MAG.rbc.mag}. Calculate its actual width in µm.`, marks: 2, ms: `${MAG.rbc.image * 1000} ÷ ${MAG.rbc.mag} (1); = ${act('rbc')} µm (1).` },
  { l: 'c', q: 'Describe how neutrophils are adapted to destroy bacteria.', marks: 2, ms: 'Lobed nucleus, squeeze through gaps (1); many lysosomes digest engulfed bacteria (1).' },
  { l: 'd', q: 'Explain how bone marrow stem cells produce different types of blood cell.', marks: 4, ms: 'Multipotent stem cells (1); divide by mitosis (1); differentiate: different genes expressed (1); e.g. erythrocytes lose nucleus/organelles and make haemoglobin (1).' },
  { l: 'e', q: 'Suggest why bone marrow transplants can treat leukaemia.', marks: 2, ms: 'Donor stem cells make new healthy blood cells (1); replace cancerous/destroyed marrow (1).' },
], 13, { subtitle: 'Specification 2.1.6 (g)–(k) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain how root hair cells and guard cells are adapted to their functions.', marks: 3, ms: 'Root hair: long extension, large SA (1); mitochondria/carrier proteins for active uptake (1); guard cells: thick inner wall, curve when turgid to open stoma (1).' },
  { n: '2', q: `A sperm cell is ${MAG.sperm.image} mm long at ×${MAG.sperm.mag}. Calculate its actual length, and the magnification if a ${7.5} µm erythrocyte is drawn 45 mm wide.`, marks: 3, ms: `${MAG.sperm.image * 1000} ÷ ${MAG.sperm.mag} (1); = ${act('sperm')} µm (1); 45 000 ÷ 7.5 = ×${magnification(45, 'mm', 7.5, 'µm')} (1).` },
  { n: '3', q: 'Compare the structure of xylem vessels and sieve tube elements.', marks: 2, ms: 'Xylem dead, lignified, no end walls (1); phloem living, sieve plates, companion cells (1).' },
  { n: '4', q: 'Explain the terms totipotent, pluripotent and multipotent, with an example of each.', marks: 3, ms: 'Totipotent: any cell, zygote (1); pluripotent: any body cell, embryonic stem cell (1); multipotent: few types, bone marrow (1).' },
  { n: '5', q: '**Extended response.** Discuss the potential uses of stem cells in medicine and research, including the issues they raise.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Stem cells divide and differentiate into specialised cells.',
    'Repair: heart muscle, spinal cord, retina (macular degeneration).',
    'Treat: type 1 diabetes (β cells), Parkinson’s (neurones), leukaemia (marrow).',
    'Research: how cells develop; testing drugs on human tissue.',
    'Sources: embryonic (pluripotent), adult/cord (multipotent).',
    'Issues: embryo destroyed; rejection; tumour risk; cost.',
  ], 'Level 3 answers give several uses with examples and balance them against ethical and practical issues.');
}
D.homework('Answer every question. Link every feature to its function.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.6B_CellDiversity.pptx')).then(() => { console.log(SLIDES.join('\n')); });
