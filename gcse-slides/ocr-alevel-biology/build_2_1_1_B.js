// build_2_1_1_B.js — OCR A Level Biology A (H420) 2.1.1 Cell structure, part B: organelles and cell types.
// Ultrastructure of eukaryotic cells and organelle functions; the production and secretion of proteins; the cytoskeleton;
// prokaryotic vs eukaryotic cells. Organelle facts are held in one data table; comparison tables and answers are generated from it.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_1_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, actual, magnification, sig } = B;

const DECK = {
  code: '2.1.1',
  title: 'Cell structure B: organelles',
  subtitle: 'Ultrastructure, protein secretion, cytoskeleton, prokaryotes',
  specRange: '2.1.1 (h)–(k)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Ultrastructure', 'Organelle', 'Rough ER', 'Golgi apparatus', 'Cytoskeleton', 'Prokaryote'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH } = D;
const { whereFits, ball, ellipse, arcPts, wave, mito, chloroplast, labelsRight } = B.draw(D);
const SLIDES = [];
const nf = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= ORGANELLE DATA (single source) =======================
// mem: number of membranes (0 = not membrane-bound); a/p/k: present in animal, plant, prokaryotic cells
const ORG = {
  'nucleus': { mem: 2, a: 1, p: 1, k: 0, fn: 'contains DNA (chromatin); controls the cell' },
  'nucleolus': { mem: 0, a: 1, p: 1, k: 0, fn: 'makes ribosomal RNA and ribosomes' },
  'rough ER': { mem: 1, a: 1, p: 1, k: 0, fn: 'ribosomes on surface; folds and transports proteins' },
  'smooth ER': { mem: 1, a: 1, p: 1, k: 0, fn: 'makes and processes lipids' },
  'Golgi apparatus': { mem: 1, a: 1, p: 1, k: 0, fn: 'modifies and packages proteins into vesicles' },
  'ribosome': { mem: 0, a: 1, p: 1, k: 1, fn: 'site of protein synthesis (80S; 70S in prokaryotes)' },
  'mitochondrion': { mem: 2, a: 1, p: 1, k: 0, fn: 'aerobic respiration: makes ATP' },
  'chloroplast': { mem: 2, a: 0, p: 1, k: 0, fn: 'photosynthesis' },
  'lysosome': { mem: 1, a: 1, p: 0, k: 0, fn: 'hydrolytic enzymes: digest worn-out organelles and pathogens' },
  'large permanent vacuole': { mem: 1, a: 0, p: 1, k: 0, fn: 'cell sap; keeps cell turgid (tonoplast membrane)' },
  'centrioles': { mem: 0, a: 1, p: 0, k: 0, fn: 'microtubule cylinders; spindle formation' },
  'cell wall': { mem: 0, a: 0, p: 1, k: 1, fn: 'support; cellulose (plants), peptidoglycan (bacteria)' },
  'cell surface membrane': { mem: 1, a: 1, p: 1, k: 1, fn: 'controls entry and exit of substances' },
  'cytoskeleton': { mem: 0, a: 1, p: 1, k: 0, fn: 'support, shape and movement' },
};
const names = Object.keys(ORG);
const where = f => names.filter(f);
const DOUBLE = where(n => ORG[n].mem === 2), SINGLE = where(n => ORG[n].mem === 1), NONE = where(n => ORG[n].mem === 0);
assert.deepStrictEqual(DOUBLE, ['nucleus', 'mitochondrion', 'chloroplast']);
const PLANT_ONLY = where(n => ORG[n].p && !ORG[n].a), ANIMAL_ONLY = where(n => ORG[n].a && !ORG[n].p);
assert.deepStrictEqual(PLANT_ONLY, ['chloroplast', 'large permanent vacuole', 'cell wall']);
assert.deepStrictEqual(ANIMAL_ONLY, ['lysosome', 'centrioles']);
const IN_PROK = where(n => ORG[n].k);
assert.deepStrictEqual(IN_PROK, ['ribosome', 'cell wall', 'cell surface membrane']);
assert(IN_PROK.every(n => ORG[n].mem <= 1) && !IN_PROK.some(n => ORG[n].mem && n !== 'cell surface membrane')); // no membrane-bound organelles

// protein secretion pathway (canonical order)
const PATH = [
  'gene transcribed into mRNA in the nucleus',
  'mRNA leaves through a nuclear pore',
  'ribosomes on the rough ER translate mRNA',
  'polypeptide folds in the rough ER; carried in a vesicle',
  'vesicle fuses with the Golgi; protein modified and packaged',
  'secretory vesicle buds off the Golgi',
  'vesicle moves along microtubules and fuses with the membrane (exocytosis)',
];
const SHUF = [3, 6, 0, 4, 2, 5, 1]; // display order (indices into PATH)
assert.deepStrictEqual([...SHUF].sort(), PATH.map((_, i) => i));
const LET = 'ABCDEFG';
const ANSWER = PATH.map((_, i) => LET[SHUF.indexOf(i)]).join(' → ');
assert.strictEqual(ANSWER, 'C → G → E → A → D → F → B');

// prokaryote vs eukaryote comparison
const CMP = [
  ['size', '0.1–5 µm', '10–100 µm'],
  ['nucleus', 'none: DNA in nucleoid', 'nucleus with envelope'],
  ['DNA', 'circular, no histones; plasmids', 'linear, with histones'],
  ['ribosomes', '70S (smaller)', '80S (70S in mitochondria/chloroplasts)'],
  ['membrane-bound organelles', 'none', 'yes: nucleus, mitochondria, ER, Golgi …'],
  ['cell wall', 'peptidoglycan (murein)', 'cellulose (plants), chitin (fungi), none (animals)'],
  ['cell division', 'binary fission', 'mitosis and meiosis'],
];
// sizes and calculations
const BAC = 2, ANI = 20; // diameters, µm
const volRatio = (ANI / BAC) ** 3; calc('volume ratio animal:bacterium', volRatio, 1000);
const SAV = d => 6 / d; // sphere SA:V = 3/r = 6/d
calc('SA:V bacterium', SAV(BAC), 3); calc('SA:V animal cell', sig(SAV(ANI)), 0.3);
const MB = { bar: 10, barLab: 0.5, mito: 40 }; MB.mag = magnification(MB.bar, 'mm', MB.barLab, 'µm'); MB.len = actual(MB.mito, 'mm', MB.mag);
calc('mito scale bar mag', MB.mag, 20000); calc('mito length', MB.len, 2);
const CH = actual(60, 'mm', 12000); calc('chloroplast length', CH, 5);
const RB = actual(5, 'mm', 200000); calc('ribosome size µm', RB, 0.025); calc('ribosome nm', RB * 1000, 25);
const FQB = { bar: 25, lab: 1, cell: 50 }; FQB.mag = magnification(FQB.bar, 'mm', FQB.lab, 'µm'); FQB.len = actual(FQB.cell, 'mm', FQB.mag);
calc('FQ bacterium mag', FQB.mag, 25000); calc('FQ bacterium len', FQB.len, 2);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: o.align || 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
const MEMB = '6A1B9A', RIB = '1565C0';
function golgi(s, cx, cy) { [0, 1, 2, 3].forEach(k => arcPts(s, cx, cy + 0.5 - k * 0.09, 0.42 - k * 0.04, 0.32, 200, 340, '00897B', 2.2)); [[cx + 0.45, cy + 0.08], [cx + 0.52, cy + 0.28], [cx - 0.45, cy + 0.1]].forEach(([x, y]) => ball(s, x, y, 0.05, 'B2DFDB', '00897B', 1)); }
function animalCell(s, o = {}) {
  ellipse(s, 2.5, 3.6, 1.6, 1.85, 'FFF8E1', MEMB, 2);
  ellipse(s, 2.1, 3.35, 0.58, 0.55, 'E1BEE7', '4A148C', 1.75); ellipse(s, 2.1, 3.35, 0.5, 0.47, null, '4A148C', 0.75);
  ball(s, 2.05, 3.3, 0.16, '7B1FA2', '4A148C');
  [2.45, 2.65, 2.85].forEach(y => wave(s, 2.8, y, 3.6, 0.05, 3, '1E88E5', 1.25, RIB));
  golgi(s, 3.15, 4.05);
  mito(s, 1.35, 2.55, 0.38, 0.18); mito(s, 2.35, 4.85, 0.38, 0.18); mito(s, 1.2, 4.2, 0.32, 0.16);
  ball(s, 1.7, 4.65, 0.13, 'FFCDD2', 'C62828', 1);
  box(s, 3.45, 3.3, 0.08, 0.26, '795548', null); box(s, 3.6, 3.4, 0.26, 0.08, '795548', null);
  [[1.0, 3.3], [1.6, 2.1], [3.0, 5.0], [3.7, 3.0], [1.4, 3.75]].forEach(([x, y]) => ball(s, x, y, 0.03, RIB, RIB));
  if (o.labels !== false) labelsRight(s, [[2.5, 1.78, 'cell surface membrane'], [2.1, 2.82, 'nucleus (envelope + pores)'], [2.05, 3.3, 'nucleolus'], [3.6, 2.65, 'rough ER with ribosomes'],
    [3.3, 3.75, 'Golgi apparatus'], [3.62, 4.13, 'vesicle'], [2.7, 4.85, 'mitochondrion'], [1.83, 4.65, 'lysosome'], [3.7, 3.45, 'centrioles'], [3.0, 5.0, 'free ribosome']], { x: 4.35, y: 1.65, dy: 0.39 });
}
function plantCell(s) {
  box(s, 0.95, 1.75, 3.2, 3.8, 'E8F5E9', '33691E', { lw: 3 });
  box(s, 1.07, 1.87, 2.96, 3.56, 'F1F8E9', '558B2F', { lw: 1 });
  box(s, 1.5, 2.4, 1.9, 2.3, 'E3F2FD', '1565C0', { lw: 1.25, shape: SH.ROUNDED_RECTANGLE, r: 0.25 });
  ellipse(s, 3.65, 2.35, 0.3, 0.28, 'E1BEE7', '4A148C', 1.5); ball(s, 3.65, 2.35, 0.09, '7B1FA2', '4A148C');
  chloroplast(s, 1.35, 5.0, 0.3, 0.15, { grana: 2 }); chloroplast(s, 3.65, 4.9, 0.3, 0.15, { grana: 2 }); chloroplast(s, 3.7, 3.4, 0.28, 0.14, { grana: 2 });
  mito(s, 2.5, 5.1, 0.25, 0.12, { cristae: 3 });
  labelsRight(s, [[1.0, 1.9, 'cell wall (cellulose)'], [1.07, 2.2, 'cell surface membrane'], [2.45, 3.5, 'vacuole (cell sap)'], [3.4, 2.6, 'tonoplast'], [3.65, 2.35, 'nucleus'],
    [3.95, 3.4, 'chloroplast'], [2.75, 5.1, 'mitochondrion']], { x: 4.4, y: 1.8, dy: 0.5 });
}
function bacterium(s) {
  const x = 0.95, y = 2.05, w = 2.6, h = 1.4;
  box(s, x, y, w, h, 'F3E5F5', '6A1B9A', { shape: SH.ROUNDED_RECTANGLE, r: 0.5, lw: 1 });
  box(s, x + 0.1, y + 0.1, w - 0.2, h - 0.2, 'FFFDE7', '8D6E63', { shape: SH.ROUNDED_RECTANGLE, r: 0.5, lw: 2.5 });
  box(s, x + 0.2, y + 0.2, w - 0.4, h - 0.4, 'FFFFFF', MEMB, { shape: SH.ROUNDED_RECTANGLE, r: 0.45, lw: 1 });
  arcPts(s, x + 1.25, y + 0.72, 0.5, 0.25, 0, 360, '1565C0', 1.5, 15); arcPts(s, x + 1.33, y + 0.7, 0.38, 0.18, 0, 360, '1565C0', 1.5, 15);
  ellipse(s, x + 2.1, y + 0.5, 0.13, 0.09, null, 'C62828', 1.5);
  [[x + 0.5, y + 0.5], [x + 0.6, y + 0.95], [x + 2.05, y + 0.95], [x + 1.9, y + 1.05], [x + 0.45, y + 0.8]].forEach(([px, py]) => ball(s, px, py, 0.03, RIB, RIB));
  wave(s, x + w, y + 0.7, x + w + 0.75, 0.07, 3, '424242', 1.5);
  [x + 0.7, x + 1.5].forEach(px => line(s, px, y, px, y - 0.25, '424242', 1));
  labelsRight(s, [[x + 1.5, y - 0.2, 'pilus'], [x + 2.35, y + 0.05, 'capsule'], [x + 2.45, y + 0.2, 'cell wall (peptidoglycan)'], [x + 2.22, y + 0.5, 'plasmid'], [x + 2.38, y + 0.62, 'cell surface membrane'],
    [x + w + 0.5, y + 0.72, 'flagellum'], [x + 1.75, y + 0.78, 'circular DNA (nucleoid)'], [x + 2.05, y + 0.95, '70S ribosome']], { x: 4.45, y: 1.6, dy: 0.32, w: 1.7, size: 9.5 });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Cell structure B: organelles',
  titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • links to PAG 1` },
    { icon: '◉', text: 'Eukaryotic ultrastructure, protein production and secretion, the cytoskeleton, prokaryotic cells' },
    { icon: '✓', text: 'Organelle facts come from one data table; comparisons and size calculations are checked in the build script' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.1 Cell structure (part B): (h) ultrastructure of plant and animal cells and the function of their organelles; (i) the interrelationship between organelles in the production and secretion of proteins; (j) the importance of the cytoskeleton (movement of organelles, movement of the cell, support); (k) similarities and differences between prokaryotic and eukaryotic cells. Letters from memory: see SPEC_2_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.1 (h)', text: 'Identify organelles in **animal cells** and state their functions.' },
  { code: '2.1.1 (h)', text: 'Describe the extra structures in **plant cells**.' },
  { code: '2.1.1 (h)', text: 'Compare **mitochondria** and **chloroplasts**.' },
  { code: '2.1.1 (h)', text: 'Classify organelles by number of **membranes**.' },
  { code: '2.1.1 (i)', text: 'Describe how proteins are **made and secreted**.' },
  { code: '2.1.1 (j)', text: 'Explain the roles of the **cytoskeleton**.' },
  { code: '2.1.1 (k)', text: 'Compare **prokaryotic** and **eukaryotic** cells.' },
  { code: '2.1.1 (f)', text: 'Calculate sizes of organelles from **micrographs**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.1 (h)–(k), with (f) practised again; letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.1', [
  'Follows **part A** (microscopy): electron micrographs show this **ultrastructure**.',
  'Protein synthesis links to **2.1.3** (transcription and translation).',
  'Membranes in detail in **2.1.5**; mitochondria and chloroplasts in **5.2**.',
  'Exam errors: ribosomes are **not** membrane-bound; prokaryotes have **no** nucleus but do have ribosomes.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.1 A • microscopy', q: 'Which microscope shows the internal detail of a mitochondrion?' },
  { from: '2.1.1 A • microscopy', q: 'Give the resolution of a light microscope.' },
  { from: 'GCSE • cells', q: 'Where is the genetic material in a bacterial cell?' },
  { from: 'GCSE • cells', q: 'What is the function of ribosomes?' },
  { from: 'GCSE • cells', q: 'What is the plant cell wall made of?' },
  { from: '2.1.1 A • maths', q: 'A 0.5 µm scale bar is 10 mm long. Magnification?' },
], { subtitle: 'Recall from 2.1.1 A and GCSE Biology • 6 minutes • no notes', notes: `ANSWERS\n1. TEM.\n2. About 200 nm.\n3. Free in the cytoplasm as a single circular chromosome (and plasmids).\n4. Protein synthesis.\n5. Cellulose.\n6. 10 000 µm ÷ 0.5 µm = ×${MB.mag}.` }), 'Retrieval starter');

// ======================= 5 ANIMAL CELL =======================
reg(D.contentSlide({
  title: 'Ultrastructure of an Animal Cell',
  subtitle: 'Specification 2.1.1 (h)',
  tag: '2.1.1 (h)', caption: 'schematic animal cell as seen with an electron microscope',
  draw: (s, p) => animalCell(s),
  head: 'Key ideas',
  lines: [
    '**Ultrastructure:** the detail of a cell seen with an **electron** microscope.',
    'Eukaryotic cells are **compartmentalised** by membranes.',
    'Each organelle has a **specific function**; they work together.',
    'Animal cells have **centrioles** and **lysosomes**; no cell wall.',
  ],
  worked: { head: 'Exam technique', q: 'Name the organelle with stacked, flattened sacs and many vesicles.',
    steps: [['Shape', 'stack of curved cisternae'], ['Vesicles', 'bud off the edges'], ['Answer', 'Golgi apparatus']], size: 11 },
  workedH: 1.75,
  qc: 'Which structures in this diagram are not surrounded by a membrane?',
  notes: `QUICK CHECK ANSWER: ribosomes, nucleolus and centrioles (also the cytoskeleton).\nSpec 2.1.1 (h). Schematic, not to scale.`,
}), '2.1.1 (h) Animal cell');

// ======================= 6 ORGANELLE FUNCTIONS =======================
reg(D.contentSlide({
  title: 'Organelles and Their Functions',
  subtitle: 'Specification 2.1.1 (h)',
  tag: '2.1.1 (h)', caption: 'grouped by number of membranes (from the organelle data table)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.65, 0.75, 2.9], ['organelle', 'mem.', 'function'], names.filter(n => n !== 'cytoskeleton').map(n => [n, String(ORG[n].mem), ORG[n].fn]), { size: 8.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    `**Double membrane:** ${DOUBLE.join(', ')}.`,
    `**Single membrane:** ${SINGLE.join(', ')}.`,
    `**No membrane:** ${NONE.join(', ')}.`,
    '**Nuclear pores** let mRNA out; the **nucleolus** makes ribosomes.',
  ],
  worked: { head: 'Exam technique', q: 'Give the function of the smooth ER.',
    steps: [['No ribosomes', 'not protein synthesis'], ['Makes', 'lipids, including phospholipids and steroids'], ['Also', 'stores and transports them']], size: 11 },
  workedH: 1.75,
  qc: 'What do lysosomes contain?',
  notes: 'QUICK CHECK ANSWER: hydrolytic (digestive) enzymes such as lysozymes, kept separate from the cytoplasm by the membrane.\nSpec 2.1.1 (h). Table generated from the single organelle data table.',
}), '2.1.1 (h) Functions');

// ======================= 7 MITOCHONDRIA AND CHLOROPLASTS =======================
reg(D.contentSlide({
  title: 'Mitochondria and Chloroplasts',
  subtitle: 'Specification 2.1.1 (h)',
  tag: '2.1.1 (h)', caption: 'mitochondrion (left) and chloroplast (right): double membrane, own DNA',
  draw: (s, p) => {
    mito(s, 2.0, 2.6, 1.0, 0.5, { cristae: 6 });
    label(s, 1.0, 3.2, 2.0, '**mitochondrion**', { size: 10.5, h: 0.26, color: 'E65100' });
    label(s, 0.95, 3.5, 2.2, 'cristae increase surface area; matrix holds enzymes', { size: 9, h: 0.45, color: C.grey });
    chloroplast(s, 4.6, 2.6, 1.15, 0.55, { grana: 4 });
    label(s, 3.5, 3.2, 2.2, '**chloroplast**', { size: 10.5, h: 0.26, color: '2E7D32' });
    label(s, 3.45, 3.5, 2.4, 'grana (thylakoid stacks) in the stroma', { size: 9, h: 0.45, color: C.grey });
    table(s, 0.85, 4.15, 5.3, [1.5, 1.9, 1.9], ['', 'mitochondrion', 'chloroplast'], [['membranes', 'double', 'double'], ['inner folds', 'cristae', 'thylakoids'], ['process', 'aerobic respiration', 'photosynthesis']], { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    'Both have a **double membrane**, their own **circular DNA** and **70S ribosomes**.',
    'This supports the **endosymbiotic theory**: they were once free-living prokaryotes.',
    'Large internal **surface area** (cristae, thylakoids) for enzymes and electron carriers.',
    'Cells with high energy demand (muscle, sperm) have **many mitochondria**.',
  ],
  worked: { head: 'Exam technique', q: 'Suggest why liver cells have many mitochondria.',
    steps: [['Liver', 'very active: synthesis, detoxification'], ['Needs', 'lots of ATP'], ['Answer', 'more aerobic respiration']], size: 11 },
  workedH: 1.75,
  qc: 'Name two features mitochondria share with prokaryotes.',
  notes: 'QUICK CHECK ANSWER: circular DNA (no histones); 70S ribosomes (also similar size; divide by fission).\nSpec 2.1.1 (h). Diagrams schematic.',
}), '2.1.1 (h) Mito and chloroplasts');

// ======================= 8 PLANT CELL =======================
reg(D.contentSlide({
  title: 'Plant Cells',
  subtitle: 'Specification 2.1.1 (h)',
  tag: '2.1.1 (h)', caption: 'schematic plant cell: wall, vacuole and chloroplasts are plant-only',
  draw: (s, p) => plantCell(s),
  head: 'Key ideas',
  lines: [
    `**Plant only:** ${PLANT_ONLY.join(', ')}.`,
    'Cellulose **cell wall**: strength; stops the cell bursting; freely permeable.',
    '**Vacuole** surrounded by the **tonoplast**; cell sap keeps the cell **turgid**.',
    `**Animal only:** ${ANIMAL_ONLY.join(', ')} (most plant cells lack centrioles).`,
  ],
  worked: { head: 'Exam technique', q: 'A cell has a cell wall, ribosomes, but no nucleus. Plant, animal or prokaryote?',
    steps: [['No nucleus', 'not eukaryotic'], ['Wall + ribosomes', 'found in prokaryotes'], ['Answer', 'prokaryote (bacterium)']], size: 11 },
  workedH: 1.75,
  qc: 'Why do root cells have no chloroplasts?',
  notes: 'QUICK CHECK ANSWER: they receive no light, so cannot photosynthesise.\nSpec 2.1.1 (h). Plant-only and animal-only lists generated from the organelle data table.',
}), '2.1.1 (h) Plant cell');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Organelles', 'Specification 2.1.1 (h) • structure → function', { tag: '2.1.1 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A cell type makes and secretes large amounts of digestive enzymes. Predict which organelles will be abundant, and why.',
    [['Proteins made', 'many ribosomes / rough ER'], ['Modified, packaged', 'large Golgi apparatus'], ['Secreted', 'many secretory vesicles'], ['Energy', 'many mitochondria (ATP for synthesis and exocytosis)']], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name three organelles with a double membrane.',
    '**2** Give the function of the nucleolus.',
    '**3** Explain why sperm cells have many mitochondria.',
    '**4** Name two structures in plant cells but not animal cells, and their functions.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Are ribosomes membrane-bound?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${DOUBLE.join(', ')}. 2) ${ORG.nucleolus.fn}. 3) Much ATP needed for the flagellum to swim. 4) Any two of: cell wall (${ORG['cell wall'].fn}); vacuole (${ORG['large permanent vacuole'].fn}); chloroplasts (${ORG.chloroplast.fn}).\nQUICK CHECK: no.`);
  reg(s, 'Practice: organelles');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.1 (h) • ultrastructure', [
  { q: 'Name the organelle that modifies and packages proteins.', marks: 1, ms: 'Golgi apparatus (1).' },
  { q: 'State two differences between rough and smooth ER.', marks: 2, ms: 'Rough has ribosomes, smooth does not (1); rough: proteins; smooth: lipids (1).' },
  { q: 'Give one similarity between mitochondria and chloroplasts.', marks: 1, ms: 'Double membrane / own DNA / 70S ribosomes (1).' },
  { q: 'Name two structures found in animal cells but not plant cells.', marks: 1, ms: `${ANIMAL_ONLY.join(' and ')} (1).` },
  { q: 'State the function of lysosomes.', marks: 1, ms: 'Contain hydrolytic enzymes to break down worn-out organelles / pathogens (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 PROTEIN SECRETION =======================
reg(D.contentSlide({
  title: 'Making and Secreting Proteins',
  subtitle: 'Specification 2.1.1 (i)',
  tag: '2.1.1 (i)', caption: 'the organelles work together as a production line',
  draw: (s, p) => {
    PATH.forEach((t, i) => {
      const y = 1.6 + i * 0.58;
      box(s, 0.95, y, 0.42, 0.42, C.blue, null, { shape: SH.OVAL });
      label(s, 0.95, y, 0.42, `**${i + 1}**`, { size: 11, h: 0.42, color: C.white });
      label(s, 1.5, y - 0.04, 4.6, t, { size: 10.5, h: 0.5, align: 'left' });
      if (i < PATH.length - 1) line(s, 1.16, y + 0.42, 1.16, y + 0.58, C.grey, 1.25, { head: true });
    });
  },
  head: 'Key ideas',
  lines: [
    'Nucleus → **rough ER** → **Golgi** → **secretory vesicle** → **cell surface membrane**.',
    'Proteins move between organelles in **vesicles**.',
    'The Golgi may add **carbohydrate** (glycoproteins) or **lipid**.',
    'Mitochondria supply **ATP**; the cytoskeleton moves the vesicles.',
  ],
  worked: { head: 'Exam technique', q: 'What is exocytosis?',
    steps: [['Vesicle', 'moves to the cell surface'], ['Fuses', 'with the cell surface membrane'], ['Answer', 'contents released outside the cell']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the mRNA leave the nucleus?',
  notes: 'QUICK CHECK ANSWER: DNA is too large to leave and stays protected; mRNA carries the code through the nuclear pores to the ribosomes.\nSpec 2.1.1 (i). Pathway order is a fixed list in the build; the practice ordering answer is generated from it.',
}), '2.1.1 (i) Secretion');

// ======================= 12 CYTOSKELETON =======================
reg(D.contentSlide({
  title: 'The Cytoskeleton',
  subtitle: 'Specification 2.1.1 (j)',
  tag: '2.1.1 (j)', caption: 'protein fibres throughout the cytoplasm',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.65, 1.5, 2.15], ['fibre', 'made of', 'role'], [
      ['microfilaments', 'actin', 'cell movement; cytokinesis'],
      ['microtubules', 'tubulin', 'tracks for vesicles; spindle; cilia'],
      ['intermediate filaments', 'various proteins', 'strength; hold organelles'],
    ], { size: 10, rowH: 0.55 });
    cream(s, 0.85, 3.95, 5.3, 1.7, ['**Cilia** and **flagella**: 9 + 2 arrangement of microtubules.', '**Centrioles**: 9 triplets of microtubules; organise the spindle.', '**Motor proteins** (e.g. dynein, kinesin) use ATP to move along microtubules.'], 10);
  },
  head: 'Key ideas',
  lines: [
    '**Support:** gives the cell its shape and strength.',
    '**Movement of organelles:** vesicles and chromosomes move along microtubules.',
    '**Movement of the cell:** cilia, flagella, and actin in crawling cells.',
    'Movement along the cytoskeleton uses **ATP**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why a drug that stops microtubules forming would stop mitosis.',
    steps: [['Spindle', 'made of microtubules'], ['Without it', 'chromosomes not separated'], ['Answer', 'cell cannot divide']], size: 11 },
  workedH: 1.75,
  qc: 'What is the arrangement of microtubules in a cilium?',
  notes: 'QUICK CHECK ANSWER: 9 + 2 (nine pairs around two central microtubules).\nSpec 2.1.1 (j).',
}), '2.1.1 (j) Cytoskeleton');

// ======================= 13 PRACTICE: ORDER =======================
{
  const s = D.contentHeader('Practice: The Secretory Pathway', 'Specification 2.1.1 (i), (j) • put the steps in order', { tag: '2.1.1 (i)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Insulin is a protein hormone. Name, in order, the organelles it passes through from synthesis to secretion.',
    [['Made', 'ribosomes on rough ER'], ['Folded', 'inside the rough ER'], ['Modified', 'Golgi apparatus'], ['Secreted', 'secretory vesicle → cell surface membrane (exocytosis)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Put steps A–G in order', SHUF.map((k, i) => `**${LET[i]}** ${PATH[k]}`), { size: 12, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which part of the cytoskeleton carries vesicles to the membrane?');
  D.notes(s, `ORDER ANSWER: ${ANSWER} (generated from the canonical pathway).\nQUICK CHECK: microtubules (with motor proteins).`);
  reg(s, 'Practice: secretion order');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.1 (i), (j) • secretion and cytoskeleton', [
  { q: 'Describe how a protein made on the rough ER is secreted from the cell.', marks: 3, ms: 'Transported in a vesicle to the Golgi (1); modified and packaged into secretory vesicles (1); vesicle fuses with membrane: exocytosis (1).' },
  { q: 'Give two functions of the cytoskeleton.', marks: 2, ms: 'Any two: support/shape; moves organelles/vesicles; cell movement (cilia, flagella) (2).' },
  { q: 'Name the protein that makes up microtubules.', marks: 1, ms: 'Tubulin (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 PROKARYOTIC CELL =======================
reg(D.contentSlide({
  title: 'Prokaryotic Cells',
  subtitle: 'Specification 2.1.1 (k)',
  tag: '2.1.1 (k)', caption: 'schematic bacterial cell',
  draw: (s, p) => {
    bacterium(s);
    cream(s, 0.85, 4.6, 5.3, 1.05, ['**No** nucleus and **no** membrane-bound organelles.', 'Capsule, pili and flagellum are present in **some** bacteria only.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'Prokaryotes: **bacteria** and **archaea**: much **smaller** than eukaryotic cells.',
    '**No nucleus**: a single **circular** DNA molecule, not bound to histones.',
    '**Plasmids**: small DNA loops, often carrying antibiotic-resistance genes.',
    'Wall of **peptidoglycan**; some have a **capsule**, **pili** and a **flagellum**.',
  ],
  worked: { head: 'Exam technique', q: 'Name the structures prokaryotic and eukaryotic cells both have.',
    steps: [['From the data', IN_PROK.join(', ')], ['Also', 'cytoplasm and DNA'], ['But', 'ribosomes are 70S, not 80S']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why are 70S ribosomes a useful target for antibiotics?',
  notes: 'QUICK CHECK ANSWER: they differ from the 80S ribosomes in human cells, so the drug can stop bacterial protein synthesis without harming our cells.\nSpec 2.1.1 (k). Shared structures generated from the organelle data table.',
}), '2.1.1 (k) Prokaryotes');

// ======================= 16 COMPARISON =======================
reg(D.contentSlide({
  title: 'Prokaryotic vs Eukaryotic Cells',
  subtitle: 'Specification 2.1.1 (k)',
  tag: '2.1.1 (k)', caption: 'key differences examiners ask for',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 1.75, 2.05], ['feature', 'prokaryote', 'eukaryote'], CMP, { size: 9, rowH: 0.52 });
  },
  head: 'Key ideas',
  lines: [
    `A typical animal cell has about **${volRatio}×** the volume of a bacterium (20 µm vs 2 µm).`,
    `Smaller cells have a larger **SA : V** (bacterium ${SAV(BAC)} µm⁻¹ vs animal cell ${sig(SAV(ANI))} µm⁻¹).`,
    'Compare **like with like** in answers: “prokaryotes have …, whereas eukaryotes have …”.',
    'Similarities: membrane, cytoplasm, ribosomes, DNA.',
  ],
  worked: { head: 'Worked example', q: 'How many times larger is the volume of a 20 µm cell than a 2 µm cell?',
    steps: [['Diameter ratio', `${ANI} ÷ ${BAC} = ${ANI / BAC}`], ['Volume ∝ d³', `${ANI / BAC}³`], ['Answer', `${volRatio}×`]], size: 11 },
  workedH: 1.75,
  qc: 'How do prokaryotes divide?',
  notes: `QUICK CHECK ANSWER: binary fission.\nSpec 2.1.1 (k). Volume ratio and SA:V (6/d for a sphere) calculated in the build.`,
}), '2.1.1 (k) Comparison');

// ======================= 17 SIZES FROM MICROGRAPHS =======================
reg(D.contentSlide({
  title: 'Organelle Sizes from Micrographs',
  subtitle: 'Specification 2.1.1 (f), (h)',
  tag: '2.1.1 (f)', caption: `electron micrograph data: ${MB.barLab} µm scale bar = ${MB.bar} mm; mitochondrion = ${MB.mito} mm`,
  draw: (s, p) => {
    mito(s, 3.4, 2.7, 1.9, 0.7, { cristae: 8 });
    arrow(s, 1.5, 3.65, 5.3, 3.65, C.blue, 1.25); arrow(s, 5.3, 3.65, 1.5, 3.65, C.blue, 1.25);
    label(s, 2.6, 3.72, 1.6, `**${MB.mito} mm**`, { size: 10, h: 0.26, color: C.blue });
    line(s, 1.3, 4.35, 1.3 + 0.5, 4.35, C.ink, 4); label(s, 1.0, 4.45, 1.1, `**${MB.barLab} µm**`, { size: 10, h: 0.26 });
    cream(s, 0.85, 4.85, 5.3, 0.8, [`M = ${nf(MB.bar * 1000)} ÷ ${MB.barLab} = ×${nf(MB.mag)}; length = ${nf(MB.mito * 1000)} ÷ ${nf(MB.mag)} = **${MB.len} µm**`], 10);
  },
  head: 'Key ideas',
  lines: [
    'Use the **scale bar** to find the magnification first.',
    'Then **A = I ÷ M**, converting mm to µm.',
    'Mitochondria are typically **1–5 µm** long.',
    'Ribosomes are about **25 nm**: only visible with an **electron** microscope.',
  ],
  worked: { head: 'Worked example', q: 'A chloroplast is 60 mm long in a micrograph at ×12 000. Actual length?',
    steps: [['Convert', '60 mm = 60 000 µm'], ['A = I ÷ M', '60 000 ÷ 12 000'], ['Answer', `${CH} µm`]], size: 11 },
  workedH: 1.75,
  qc: 'A ribosome is 5 mm across at ×200 000. Size in nm?',
  notes: `QUICK CHECK ANSWER: 5000 µm ÷ 200 000 = ${RB} µm = ${RB * 1000} nm.\nSpec 2.1.1 (f), (h). All values calculated in the build.`,
}), '2.1.1 Sizes');

// ======================= 18 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Cell Types', 'Specification 2.1.1 (h), (k) • compare like with like', { tag: '2.1.1 (k)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Give four differences between a bacterial cell and a plant cell.',
    [['Nucleus', 'bacterium none; plant cell has a nucleus'], ['DNA', 'circular, no histones vs linear with histones'], ['Ribosomes', '70S vs 80S'], ['Wall', 'peptidoglycan vs cellulose']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name three structures found in both prokaryotic and eukaryotic cells.',
    '**2** What is a plasmid?',
    `**3** A bacterium is ${FQB.cell} mm long on a micrograph with a ${FQB.lab} µm bar of ${FQB.bar} mm. Find its length.`,
    '**4** Suggest why bacteria do not need a transport system.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the bacterial cell wall made of?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Cell surface membrane, ribosomes, cytoplasm (and DNA). 2) A small circular loop of DNA separate from the main chromosome. 3) M = ×${FQB.mag}; ${FQB.cell * 1000} ÷ ${FQB.mag} = ${FQB.len} µm. 4) Very small, so a large SA : V: diffusion is fast enough.\nQUICK CHECK: peptidoglycan (murein).`);
  reg(s, 'Practice: cell types');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.1 (k) • prokaryotes', [
  { q: 'State three differences between prokaryotic and eukaryotic cells.', marks: 3, ms: 'Any three: no nucleus; circular DNA, no histones; 70S ribosomes; no membrane-bound organelles; peptidoglycan wall; smaller (3).' },
  { q: 'Name the structure that helps some bacteria stick to surfaces.', marks: 1, ms: 'Pili (or capsule) (1).' },
  { q: 'How many times greater is the volume of a 20 µm cell than a 2 µm cell?', marks: 1, ms: `${volRatio} (1).` },
  { q: 'Name the process by which prokaryotes divide.', marks: 1, ms: 'Binary fission (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Ultrastructure', 'Detail seen with an electron microscope.'],
  ['Nucleus', 'DNA; envelope with pores.'],
  ['Nucleolus', 'Makes rRNA and ribosomes.'],
  ['Rough ER', 'Ribosomes; folds and transports proteins.'],
  ['Smooth ER', 'Makes lipids.'],
  ['Golgi apparatus', 'Modifies and packages proteins.'],
  ['Vesicle', 'Membrane sac carrying substances.'],
  ['Lysosome', 'Hydrolytic enzymes.'],
  ['Mitochondrion', 'Aerobic respiration: ATP.'],
  ['Chloroplast', 'Photosynthesis.'],
  ['Ribosome', '80S (eukaryote), 70S (prokaryote).'],
  ['Centrioles', 'Microtubules; spindle.'],
  ['Cytoskeleton', 'Fibres for support and movement.'],
  ['Exocytosis', 'Vesicle releases contents outside.'],
  ['Prokaryote', 'No nucleus; circular DNA.'],
  ['Plasmid', 'Small circular DNA loop.'],
], { notes: 'Cover-and-recall. Membranes: 2 (nucleus, mitochondria, chloroplasts), 0 (ribosomes, centrioles, nucleolus).' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('Pancreatic acinar cells make and secrete large amounts of digestive enzymes.', [
  { l: 'a', q: 'Describe the role of the nucleus, rough ER and Golgi apparatus in producing and secreting these enzymes.', marks: 4, ms: 'Nucleus: gene transcribed to mRNA, leaves via pores (1); rough ER: ribosomes translate, protein folded (1); vesicle to Golgi: modified/packaged (1); secretory vesicles, exocytosis (1).' },
  { l: 'b', q: 'Suggest why these cells contain many mitochondria.', marks: 2, ms: 'Protein synthesis / vesicle movement / exocytosis need ATP (1); ATP from aerobic respiration in mitochondria (1).' },
  { l: 'c', q: 'Explain the role of the cytoskeleton in secretion.', marks: 2, ms: 'Microtubules act as tracks (1); motor proteins move vesicles using ATP (1).' },
  { l: 'd', q: `A mitochondrion is ${MB.mito} mm long on a micrograph with a ${MB.barLab} µm scale bar ${MB.bar} mm long. Calculate its actual length.`, marks: 2, ms: `M = ×${MB.mag} (1); ${MB.len} µm (1).` },
  { l: 'e', q: 'Give three ways in which a bacterial cell differs from an acinar cell.', marks: 3, ms: 'Any three: no nucleus; circular DNA; 70S ribosomes; no membrane-bound organelles (no Golgi, ER, mitochondria); cell wall (3).' },
], 13, { subtitle: 'Specification 2.1.1 (f), (h)–(k) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Sort these into double membrane, single membrane and no membrane: nucleus, ribosome, Golgi apparatus, mitochondrion, lysosome, centriole.', marks: 3, ms: 'Double: nucleus, mitochondrion (1); single: Golgi, lysosome (1); none: ribosome, centriole (1).' },
  { n: '2', q: 'Give two pieces of evidence that mitochondria evolved from prokaryotes.', marks: 2, ms: 'Own circular DNA (1); 70S ribosomes / double membrane / similar size (1).' },
  { n: '3', q: 'Explain how the cytoskeleton is involved in cell division and cell movement.', marks: 2, ms: 'Microtubules form the spindle, separating chromosomes (1); cilia/flagella or actin filaments move the cell (1).' },
  { n: '4', q: `A chloroplast is 60 mm long in an electron micrograph at ×12 000. Calculate its actual length, and explain why its grana are not visible with a light microscope.`, marks: 4, ms: `60 000 µm ÷ 12 000 (1); ${CH} µm (1); grana/thylakoids smaller than 200 nm (1); below the resolution of a light microscope (1).` },
  { n: '5', q: '**Extended response.** Compare the structure of a bacterial cell with that of a plant cell. Include similarities and differences in genetic material, organelles, ribosomes and cell walls.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Both have cell surface membrane, cytoplasm, ribosomes, DNA and a cell wall.',
    'Bacterium: circular DNA in nucleoid, no histones, plasmids; plant: linear DNA with histones in a nucleus.',
    'Bacterium: no membrane-bound organelles; plant: mitochondria, chloroplasts, ER, Golgi, vacuole.',
    'Ribosomes: 70S in bacteria; 80S in plant cytoplasm (70S in chloroplasts/mitochondria).',
    'Cell wall: peptidoglycan (bacteria) vs cellulose (plants).',
    'Bacteria much smaller (about 1–5 µm vs 10–100 µm); may have capsule, pili, flagellum.',
  ], 'Level 3 answers compare like with like across genetic material, organelles, ribosomes and walls, with both similarities and differences.');
}
D.homework('Answer every question. Compare like with like.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.1B_Organelles.pptx')).then(() => { console.log(SLIDES.join('\n')); });
