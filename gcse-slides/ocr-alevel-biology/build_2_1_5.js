// build_2_1_5.js — OCR A Level Biology A (H420) 2.1.5 Biological membranes.
// Roles of membranes; the fluid mosaic model and its components; effects of temperature and solvents (beetroot, PAG 5);
// diffusion, facilitated diffusion, active transport, endocytosis and exocytosis; osmosis and water potential (potato, PAG 8).
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_5.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, sig } = B;

const DECK = {
  code: '2.1.5',
  title: 'Biological membranes',
  subtitle: 'Fluid mosaic model, transport across membranes and osmosis',
  specRange: '2.1.5 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Fluid mosaic', 'Facilitated diffusion', 'Active transport', 'Osmosis', 'Water potential', 'Plasmolysis'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, px, py, points, plotLine, fnLine } = D;
const { whereFits, ball, ellipse, arcPts } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r2 = x => Math.round(x * 100) / 100;

// ======================= CALCULATIONS (checked) =======================
// SA:V of cubes (diffusion distance)
const cube = a => ({ a, SA: 6 * a * a, V: a ** 3, ratio: 6 / a });
const CUBES = [1, 2, 3, 4].map(cube);
calc('SA:V 1 cm', CUBES[0].ratio, 6); calc('SA:V 2 cm', CUBES[1].ratio, 3); calc('SA:V 3 cm', CUBES[2].ratio, 2);
// Fick: rate ∝ area × difference ÷ thickness
const fick = (A, dc, d) => A * dc / d;
calc('Fick doubling thickness halves rate', fick(1, 1, 2) / fick(1, 1, 1), 0.5);
calc('Fick double area and difference', fick(2, 2, 1) / fick(1, 1, 1), 4);
// water potential: water moves from higher (less negative) to lower ψ
const direction = (from, to) => (from > to ? 'from A to B' : from < to ? 'from B to A' : 'no net movement');
assert.strictEqual(direction(-400, -700), 'from A to B'); assert.strictEqual(direction(-900, -300), 'from B to A');
const PSI_CASES = [[-400, -700], [-1200, -600], [-500, -500]];
// beetroot: absorbance vs temperature (model)
const beet = t => 0.05 + 0.85 / (1 + Math.exp(-(t - 55) / 4));
const BEET = [20, 30, 40, 50, 60, 70, 80].map(t => [t, r2(beet(t))]);
calc('beet 40 C', BEET[2][1], 0.07); calc('beet 60 C', BEET[4][1], 0.71);
// potato cylinders: % change in mass vs sucrose concentration
const POT = [[0, 12.0], [0.1, 6.8], [0.2, 1.9], [0.3, -3.1], [0.4, -8.2], [0.5, -12.9]];
const mx = POT.reduce((t, [x]) => t + x, 0) / POT.length, my = POT.reduce((t, [, y]) => t + y, 0) / POT.length;
const slope = POT.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0) / POT.reduce((t, [x]) => t + (x - mx) ** 2, 0), icpt = my - slope * mx;
const X0 = -icpt / slope;
calc('potato zero-change conc', r2(X0), 0.24);
const PSITAB = [[0, 0], [0.1, -260], [0.2, -540], [0.3, -820], [0.4, -1120], [0.5, -1450]];
const interp = x => { const i = PSITAB.findIndex(([c]) => c > x) - 1; const [x1, y1] = PSITAB[i], [x2, y2] = PSITAB[i + 1]; return y1 + (x - x1) / (x2 - x1) * (y2 - y1); };
const PSI = Math.round(interp(X0) / 10) * 10; calc('potato psi (kPa, nearest 10)', PSI, -650);
// % change in mass
const pct = (m0, m1) => r2((m1 - m0) / m0 * 100);
calc('% change 2.50→2.80', pct(2.5, 2.8), 12); calc('% change 2.40→2.09', pct(2.4, 2.09), -12.92);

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
const HEAD = 'B3E5FC', HEADE = '1565C0', TAIL = '8D6E63', PROT = 'CE93D8', PROTE = '6A1B9A', RED = 'C62828', GRN = '2E7D32';
function lipid(s, x, y, up) {
  ball(s, x, y, 0.11, HEAD, HEADE, 1);
  const d = up ? 1 : -1; [-0.04, 0.04].forEach(dx => line(s, x + dx, y + d * 0.1, x + dx, y + d * 0.55, TAIL, 1.25));
}
// bilayer from x0 to x1 at y (outer heads) with gaps where proteins sit
function bilayer(s, x0, x1, y, gaps = []) {
  for (let x = x0; x <= x1; x += 0.24) { if (gaps.some(([a, b]) => x > a && x < b)) continue; lipid(s, x, y, true); lipid(s, x, y + 1.3, false); }
}
function fluidMosaic(s) {
  const y = 2.45;
  bilayer(s, 0.95, 5.95, y, [[1.75, 2.35], [3.05, 3.75], [4.6, 5.15]]);
  ellipse(s, 2.05, y + 0.65, 0.3, 0.8, PROT, PROTE, 1.5);                                          // carrier / intrinsic
  box(s, 3.1, y - 0.15, 0.25, 1.6, PROT, PROTE, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.5 }); box(s, 3.45, y - 0.15, 0.25, 1.6, PROT, PROTE, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.5 }); // channel
  ellipse(s, 4.87, y + 0.65, 0.28, 0.8, PROT, PROTE, 1.5);
  [[4.87, y - 0.15], [4.75, y - 0.45], [5.0, y - 0.5], [4.87, y - 0.75]].forEach(([x, yy], i) => { if (i) line(s, 4.87, y - 0.15, x, yy, 'F57F17', 1.5); ball(s, x, yy, 0.06, 'FFE082', 'F57F17', 1); });
  ellipse(s, 1.4, y + 1.56, 0.22, 0.12, PROT, PROTE, 1.25);                                         // extrinsic (inner)
  [[2.6, y + 0.4], [4.2, y + 0.45], [5.5, y + 0.9]].forEach(([x, yy]) => box(s, x - 0.04, yy, 0.08, 0.35, 'FFB74D', 'E65100', { lw: 0.75 })); // cholesterol
  // glycolipid
  [[1.11, y - 0.3], [1.0, y - 0.5], [1.22, y - 0.55]].forEach(([x, yy], i) => { line(s, 1.19, y - 0.11, x, yy, '2E7D32', 1.25); ball(s, x, yy, 0.05, 'C8E6C9', GRN, 1); });
}
function labelsFM(s) {
  const y = 2.45;
  // [label x, label y, target x, target y, text]
  const L = [[1.15, 1.55, 1.15, y - 0.55, 'glycolipid'], [2.2, 1.55, 2.05, y - 0.13, 'carrier protein'], [3.4, 1.55, 3.4, y - 0.15, 'channel protein'], [4.87, 1.3, 4.87, y - 0.81, 'glycoprotein'],
    [1.4, y + 1.95, 1.4, y + 1.68, 'extrinsic protein'], [3.6, y + 1.95, 4.2, y + 0.8, 'cholesterol'], [2.55, y + 1.95, 2.25, y + 1.3, 'phospholipid']];
  L.forEach(([lx, ly, tx, ty, t]) => { label(s, lx - 0.65, ly - 0.12, 1.3, t, { size: 9, h: 0.24, color: C.ink }); line(s, lx, ly + (ly < ty ? 0.12 : -0.12), tx, ty, C.grey, 0.75); });
  label(s, 5.3, y - 0.5, 0.85, '**outside**', { size: 9.5, h: 0.22, color: HEADE, align: 'left' });
  label(s, 5.3, y + 1.55, 0.85, '**cytoplasm**', { size: 9.5, h: 0.22, color: HEADE, align: 'left' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Biological membranes',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • PAG 5 and 8` },
    { icon: '≋', text: 'Fluid mosaic model, temperature and solvents, diffusion, active and bulk transport, osmosis and water potential' },
    { icon: '✓', text: 'SA:V, Fick’s law, % mass change and water potential by interpolation are calculated and checked in the build' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.5 Biological membranes: (a) roles of membranes at the cell surface and within cells; (b) fluid mosaic model: phospholipids, cholesterol, glycolipids, proteins and glycoproteins; cell signalling and receptors; (c) factors affecting membrane structure and permeability: temperature and solvents (beetroot practical); (d) diffusion, facilitated diffusion, active transport, endocytosis, exocytosis; (e) osmosis and water potential, effects on animal and plant cells. PAG 5, PAG 8. Letters from memory: see SPEC_2_1_5.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.5 (a)', text: 'Describe the **roles** of membranes.' },
  { code: '2.1.5 (b)', text: 'Describe the **fluid mosaic model**.' },
  { code: '2.1.5 (b)', text: 'Explain the roles of membrane **components**.' },
  { code: '2.1.5 (c)', text: 'Explain effects of **temperature** and **solvents**.' },
  { code: '2.1.5 (d)', text: 'Explain **diffusion** and **facilitated diffusion**.' },
  { code: '2.1.5 (d)', text: 'Explain **active transport**, **endo-** and **exocytosis**.' },
  { code: '2.1.5 (e)', text: 'Explain **osmosis** using **water potential**.' },
  { code: '2.1.5 (e)', text: 'Find the **water potential** of plant tissue.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.5 (a)–(e), letters from memory; PAG 5 and PAG 8.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.5', [
  'Built from **phospholipids, cholesterol and proteins** (2.1.2).',
  'Transport proteins use **ATP** (2.1.3) and work like enzymes (2.1.4).',
  'Leads to **exchange surfaces** (3.1.1), **plant transport** (3.1.3) and **nerve impulses** (5.1.3).',
  'Exam errors: ψ of pure water is **0** (the highest); osmosis is **water** only; active transport needs **ATP**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.2 • lipids', q: 'Why do phospholipids form a bilayer in water?' },
  { from: '2.1.2 • lipids', q: 'Give one role of cholesterol in membranes.' },
  { from: '2.1.1 • cells', q: 'Name the process in which a vesicle releases its contents.' },
  { from: 'GCSE • transport', q: 'Define diffusion.' },
  { from: 'GCSE • transport', q: 'Define osmosis.' },
  { from: '2.1.4 • enzymes', q: 'What happens to proteins at high temperature?' },
], { subtitle: 'Recall from 2.1.1, 2.1.2, 2.1.4 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Hydrophilic phosphate heads face water; hydrophobic tails face inwards.\n2. Regulates fluidity/stability.\n3. Exocytosis.\n4. Net movement of particles from a higher to a lower concentration (passive).\n5. Net movement of water across a partially permeable membrane from higher to lower water potential.\n6. They denature (bonds break, shape changes).' }), 'Retrieval starter');

// ======================= 5 ROLES =======================
reg(D.contentSlide({
  title: 'Roles of Membranes',
  subtitle: 'Specification 2.1.5 (a)',
  tag: '2.1.5 (a)', caption: 'membranes at the cell surface and inside the cell',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.9, 3.4], ['membrane', 'role'], [
      ['cell surface', 'partially permeable barrier; controls exchange'],
      ['cell surface', 'cell recognition and signalling (receptors, glycoproteins)'],
      ['nuclear envelope', 'separates DNA; pores let mRNA out'],
      ['mitochondria, chloroplasts', 'sites of reactions (cristae, thylakoids)'],
      ['lysosome, vesicles', 'compartmentalise enzymes and products'],
      ['rough ER, Golgi', 'large surface for synthesis and transport'],
    ], { size: 9.5, rowH: 0.55 });
  },
  head: 'Key ideas',
  lines: [
    '**Partially permeable:** let some substances through but not others.',
    '**Compartmentalisation:** separate reactions and keep conditions different.',
    '**Surfaces for reactions:** enzymes and carriers held in membranes.',
    '**Recognition and signalling:** receptors and glycoproteins.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why lysosomes need a membrane.',
    steps: [['Contain', 'hydrolytic enzymes'], ['Membrane', 'keeps them separate from the cytoplasm'], ['Answer', 'prevents digestion of the cell’s own contents']], size: 11 },
  workedH: 1.75,
  qc: 'Name two organelles whose membranes provide a large surface for reactions.',
  notes: 'QUICK CHECK ANSWER: mitochondria (cristae) and chloroplasts (thylakoids); also rough ER.\nSpec 2.1.5 (a).',
}), '2.1.5 (a) Roles');

// ======================= 6 FLUID MOSAIC =======================
reg(D.contentSlide({
  title: 'The Fluid Mosaic Model',
  subtitle: 'Specification 2.1.5 (b)',
  tag: '2.1.5 (b)', caption: 'schematic cell surface membrane (about 7 nm thick)',
  draw: (s, p) => {
    fluidMosaic(s); labelsFM(s);
    cream(s, 0.85, 4.75, 5.3, 0.9, ['**Fluid:** phospholipids and proteins move about within the layer.', '**Mosaic:** proteins scattered like tiles through the bilayer.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Phospholipid bilayer**: hydrophilic heads outwards, hydrophobic tails inwards.',
    '**Intrinsic** proteins span the bilayer (channels, carriers); **extrinsic** proteins sit on one side.',
    '**Glycoproteins** and **glycolipids** (carbohydrate chains) on the outer surface.',
    '**Cholesterol** sits between phospholipids, regulating fluidity.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the model called “fluid mosaic”?',
    steps: [['Fluid', 'components move laterally'], ['Mosaic', 'proteins scattered through the layer'], ['Answer', 'a flexible, patterned structure']], size: 11 },
  workedH: 1.75,
  qc: 'Why can small non-polar molecules cross the bilayer easily?',
  notes: 'QUICK CHECK ANSWER: they dissolve in the hydrophobic core of fatty acid tails (e.g. O₂, CO₂).\nSpec 2.1.5 (b). Diagram schematic.',
}), '2.1.5 (b) Fluid mosaic');

// ======================= 7 COMPONENTS =======================
reg(D.contentSlide({
  title: 'Membrane Components and Cell Signalling',
  subtitle: 'Specification 2.1.5 (b)',
  tag: '2.1.5 (b)', caption: 'the role of each component of the membrane',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.7, 3.6], ['component', 'role'], [
      ['phospholipids', 'barrier to polar/charged substances; fluidity'],
      ['cholesterol', 'regulates fluidity; stability; less permeable to ions'],
      ['channel proteins', 'water-filled pores for specific ions'],
      ['carrier proteins', 'change shape to move specific molecules'],
      ['glycoproteins', 'receptors; cell recognition; antigens'],
      ['glycolipids', 'cell recognition; stability'],
    ], { size: 9.5, rowH: 0.55 });
  },
  head: 'Key ideas',
  lines: [
    '**Cell signalling:** a messenger (e.g. hormone) binds to a **receptor** on the target cell.',
    'Receptors are **glycoproteins** with a shape complementary to one messenger.',
    'Drugs can block or mimic signals by binding to receptors.',
    'Glycoproteins act as **antigens**: the immune system recognises “self”.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why insulin only affects certain cells.',
    steps: [['Receptor', 'specific glycoprotein'], ['Shape', 'complementary to insulin'], ['Answer', 'only cells with insulin receptors respond']], size: 11 },
  workedH: 1.75,
  qc: 'Which membrane component acts as a receptor?',
  notes: 'QUICK CHECK ANSWER: glycoproteins (receptor proteins).\nSpec 2.1.5 (b).',
}), '2.1.5 (b) Components');

// ======================= 8 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Membrane Structure', 'Specification 2.1.5 (a), (b) • component → role', { tag: '2.1.5 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain why glucose cannot cross the phospholipid bilayer directly, and how it does enter cells.',
    [['Glucose', 'large and polar (hydrophilic)'], ['Bilayer', 'hydrophobic core repels it'], ['Route', 'specific carrier proteins'], ['Process', 'facilitated diffusion (or active transport / co-transport)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw and label a section of the fluid mosaic model.',
    '**2** Give three roles of membranes inside cells.',
    '**3** Explain what is meant by cell signalling.',
    '**4** Compare channel and carrier proteins.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which side of the membrane are glycoproteins found on?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Bilayer, intrinsic and extrinsic proteins, channel, glycoprotein, glycolipid, cholesterol. 2) Compartmentalisation; surfaces for reactions (cristae, thylakoids); transport within the cell (ER, vesicles). 3) Cells communicate by messenger molecules binding to complementary receptors. 4) Channel: pore, ions, no shape change; carrier: binds molecule, changes shape; both specific.\nQUICK CHECK: the outer (extracellular) surface.');
  reg(s, 'Practice: structure');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.5 (a), (b) • membrane structure', [
  { q: 'Describe the fluid mosaic model.', marks: 3, ms: 'Phospholipid bilayer (1); proteins scattered/embedded (mosaic) (1); components move (fluid) (1).' },
  { q: 'Give the role of cholesterol in the membrane.', marks: 1, ms: 'Regulates fluidity / stability (1).' },
  { q: 'Explain the role of glycoproteins in cell signalling.', marks: 2, ms: 'Act as receptors (1); complementary to a specific messenger, e.g. hormone (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 TEMPERATURE AND SOLVENTS =======================
reg(D.contentSlide({
  title: 'Temperature, Solvents and Permeability',
  subtitle: 'Specification 2.1.5 (c) • PAG 5',
  tag: '2.1.5 (c)', pag: 5, caption: 'beetroot discs: absorbance of the surrounding water after 30 min (model data)',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 2.8, xmin: 10, xmax: 90, xstep: 10, ymin: 0, ymax: 1.0, ystep: 0.2, xlabel: 'temperature / °C', ylabel: 'absorbance', grid: true, yfmt: v => v.toFixed(1) };
    axes(s, g);
    fnLine(s, g, beet, 15, 85, 70, RED, 2.25); points(s, g, BEET, C.ink);
    label(s, px(g, 15), py(g, 0.55), 1.8, 'membrane intact: little pigment leaks', { size: 8.5, h: 0.4, color: C.grey, align: 'left' });
    label(s, px(g, 62), py(g, 0.6), 1.3, 'proteins denature: membrane leaks', { size: 8.5, h: 0.4, color: RED, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Higher temperature: phospholipids gain **kinetic energy**; membrane becomes more **fluid** and permeable.',
    'Above about **40 °C** membrane **proteins denature**: gaps form; pigment (betalain) leaks out.',
    '**Organic solvents** (e.g. ethanol) dissolve lipids: higher concentration → more leakage.',
    'Measure leaked pigment with a **colorimeter**: higher absorbance = more damage.',
  ],
  worked: { head: 'Exam technique', q: 'Give three variables to control in the beetroot experiment.',
    steps: [['Discs', 'same size, number, from same beetroot'], ['Rinse', 'remove pigment from cut cells first'], ['Same', 'volume of water, time, colorimeter filter']], size: 11 },
  workedH: 1.75,
  qc: 'Why are the discs rinsed before the experiment?',
  notes: `QUICK CHECK ANSWER: to remove pigment released from cells cut during preparation.\nSpec 2.1.5 (c); PAG 5. Model absorbances: ${BEET.map(([t, a]) => `${t} °C ${a}`).join(', ')}.`,
}), '2.1.5 (c) Temperature');

// ======================= 11 DIFFUSION =======================
reg(D.contentSlide({
  title: 'Diffusion and Facilitated Diffusion',
  subtitle: 'Specification 2.1.5 (d)',
  tag: '2.1.5 (d)', caption: 'passive movement down a concentration gradient (no ATP)',
  draw: (s, p) => {
    box(s, 0.95, 2.5, 5.1, 0.55, 'FFF3E0', TAIL, { lw: 1 });
    label(s, 0.95, 2.5, 1.5, 'membrane', { size: 9, h: 0.55, color: TAIL });
    for (let k = 0; k < 9; k++) ball(s, 2.1 + (k % 3) * 0.2, 1.75 + Math.floor(k / 3) * 0.22, 0.05, '1565C0', '1565C0');
    ball(s, 2.2, 3.3, 0.05, '1565C0', '1565C0'); arrow(s, 2.3, 2.3, 2.3, 3.2, '1565C0', 1.5);
    label(s, 1.6, 3.45, 1.4, 'simple: small, non-polar', { size: 8.5, h: 0.4, color: C.grey });
    box(s, 3.75, 2.45, 0.18, 0.65, PROT, PROTE, { lw: 1 }); box(s, 4.12, 2.45, 0.18, 0.65, PROT, PROTE, { lw: 1 });
    for (let k = 0; k < 6; k++) ball(s, 3.75 + (k % 3) * 0.25, 1.85 + Math.floor(k / 3) * 0.22, 0.06, RED, RED);
    arrow(s, 4.03, 2.2, 4.03, 3.25, RED, 1.5); ball(s, 4.03, 3.4, 0.06, RED, RED);
    label(s, 3.4, 3.5, 1.3, 'channel / carrier: ions, polar molecules', { size: 8.5, h: 0.4, color: C.grey });
    table(s, 0.85, 4.05, 5.3, [1.3, 1.0, 1.0, 2.0], ['cube / cm', 'SA', 'V', 'SA : V'], CUBES.slice(0, 3).map(c => [String(c.a), String(c.SA), String(c.V), `${c.ratio} : 1`]), { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**Diffusion:** net movement from **high to low** concentration; passive.',
    'Small, non-polar molecules (O₂, CO₂) pass directly through the bilayer.',
    '**Facilitated diffusion:** ions and polar molecules through **channel** or **carrier** proteins.',
    'Rate ∝ **surface area × concentration difference ÷ thickness** (Fick’s law); faster when warmer.',
  ],
  worked: { head: 'Worked example', q: 'By what factor does the rate change if area and difference both double?',
    steps: [['Area', '× 2'], ['Difference', '× 2'], ['Rate', `× ${fick(2, 2, 1) / fick(1, 1, 1)}`]], size: 11 },
  workedH: 1.75,
  qc: 'What happens to diffusion rate if membrane thickness doubles?',
  notes: `QUICK CHECK ANSWER: it halves (rate ∝ 1/thickness).\nSpec 2.1.5 (d)(i). SA:V of cubes (6/a) and Fick’s-law ratios calculated in the build.`,
}), '2.1.5 (d) Diffusion');

// ======================= 12 ACTIVE AND BULK TRANSPORT =======================
reg(D.contentSlide({
  title: 'Active Transport, Endocytosis and Exocytosis',
  subtitle: 'Specification 2.1.5 (d)',
  tag: '2.1.5 (d)', caption: 'active transport (left) and endocytosis (right) both need ATP',
  draw: (s, p) => {
    box(s, 0.95, 2.1, 2.4, 0.55, 'FFF3E0', TAIL, { lw: 1 });
    ellipse(s, 2.15, 2.37, 0.3, 0.42, PROT, PROTE, 1.5);
    for (let k = 0; k < 2; k++) ball(s, 1.6 + k * 0.25, 1.75, 0.06, GRN, GRN);
    for (let k = 0; k < 7; k++) ball(s, 1.3 + (k % 4) * 0.3, 3.0 + Math.floor(k / 4) * 0.22, 0.06, GRN, GRN);
    arrow(s, 2.15, 1.7, 2.15, 2.9, GRN, 1.75); label(s, 2.45, 2.75, 0.9, '**ATP**', { size: 10, h: 0.24, color: 'E65100' });
    label(s, 0.95, 3.5, 2.4, 'low → high concentration', { size: 9, h: 0.24, color: C.grey });
    // membrane (outside at top) folding inwards around a particle
    const ex = 4.65, ey = 2.05, er = 0.42, pts = [];
    for (let k = 0; k <= 18; k++) { const a = Math.PI * k / 18; pts.push([ex - er * Math.cos(a), ey + er * Math.sin(a)]); }
    line(s, 3.75, ey, ex - er, ey, TAIL, 3); line(s, ex + er, ey, 5.55, ey, TAIL, 3);
    for (let k = 1; k < pts.length; k++) line(s, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], TAIL, 3);
    ellipse(s, ex, ey + 0.08, 0.26, 0.22, 'E1F5FE', HEADE, 1.5); for (let k = 0; k < 4; k++) ball(s, ex - 0.1 + (k % 2) * 0.2, ey + 0.02 + Math.floor(k / 2) * 0.13, 0.04, '1565C0', '1565C0');
    label(s, 3.75, 1.65, 1.0, 'outside', { size: 9, h: 0.22, color: C.grey, align: 'left' });
    label(s, 3.75, 2.7, 1.8, 'membrane folds in around the material: **endocytosis**', { size: 9, h: 0.45, color: C.grey, align: 'left' });
    cream(s, 0.85, 4.0, 5.3, 1.65, ['**Endocytosis:** membrane engulfs material in a vesicle (phagocytosis of bacteria).', '**Exocytosis:** vesicles fuse with the membrane, releasing contents (hormones, enzymes).', 'Both need **ATP**.'], 10);
  },
  head: 'Key ideas',
  lines: [
    '**Active transport:** movement **against** a concentration gradient using **ATP** and **carrier proteins**.',
    'ATP hydrolysis changes the **shape** of the carrier, moving the molecule across.',
    'Cells doing much active transport have many **mitochondria** and carriers.',
    '**Bulk transport** (endo- and exocytosis) moves large molecules or many particles.',
  ],
  worked: { head: 'Exam technique', q: 'Give two differences between active transport and facilitated diffusion.',
    steps: [['Gradient', 'against vs down'], ['Energy', 'ATP vs none (passive)'], ['Same', 'both use specific carrier proteins']], size: 11 },
  workedH: 1.75,
  qc: 'Why does a respiratory inhibitor stop active transport?',
  notes: 'QUICK CHECK ANSWER: no ATP is made, so carrier proteins cannot change shape to move substances.\nSpec 2.1.5 (d)(ii). Diagrams schematic.',
}), '2.1.5 (d) Active transport');

// ======================= 13 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Transport Across Membranes', 'Specification 2.1.5 (c), (d) • passive or active?', { tag: '2.1.5 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Root hair cells take up nitrate ions even when the concentration in the soil is lower than inside the cell. Name and explain the process.',
    [['Gradient', 'into the cell: against the gradient'], ['Process', 'active transport'], ['Needs', 'ATP from respiration'], ['Via', 'specific carrier proteins in the membrane']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate SA : V for a 4 cm cube and explain why large organisms need exchange surfaces.',
    '**2** Explain why the beetroot absorbance rises sharply above 50 °C.',
    '**3** Explain how ethanol affects membrane permeability.',
    '**4** Name the process by which a white blood cell engulfs a bacterium.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which processes need ATP?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${CUBES[3].SA} ÷ ${CUBES[3].V} = ${CUBES[3].ratio} : 1; SA:V falls as size rises so diffusion across the surface is too slow. 2) Proteins denature, phospholipids more fluid: membrane leaks pigment. 3) Dissolves phospholipids: membrane more permeable. 4) Phagocytosis (endocytosis).\nQUICK CHECK: active transport, endocytosis, exocytosis.`);
  reg(s, 'Practice: transport');
}
calc('SA:V 4 cm', CUBES[3].ratio, 1.5);

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.5 (c), (d) • permeability and transport', [
  { q: 'Explain why high temperatures increase membrane permeability.', marks: 2, ms: 'Phospholipids more fluid / more kinetic energy (1); membrane proteins denature, leaving gaps (1).' },
  { q: 'Describe facilitated diffusion.', marks: 2, ms: 'Down a concentration gradient, passive (1); through channel or carrier proteins (1).' },
  { q: 'Describe how active transport moves a molecule across a membrane.', marks: 2, ms: 'Binds to carrier protein; against gradient (1); ATP hydrolysed, carrier changes shape (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 WATER POTENTIAL =======================
reg(D.contentSlide({
  title: 'Osmosis and Water Potential',
  subtitle: 'Specification 2.1.5 (e)',
  tag: '2.1.5 (e)', caption: 'water moves from higher (less negative) to lower ψ',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 1.5, 2.3], ['ψ of A / kPa', 'ψ of B / kPa', 'net water movement'], PSI_CASES.map(([a, b]) => [String(a), String(b), direction(a, b)]), { size: 10, rowH: 0.45 });
    cream(s, 0.85, 3.6, 5.3, 2.05, ['**Water potential (ψ):** tendency of water to move; unit **kPa**.', 'Pure water: **ψ = 0** (the highest possible).', 'Adding solutes **lowers** ψ (more negative).', 'Osmosis: water moves **down** a ψ gradient across a partially permeable membrane.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Osmosis:** net movement of **water** from higher to lower ψ across a partially permeable membrane.',
    'Water passes through the bilayer slowly and through **aquaporins** (channel proteins) quickly.',
    'More solute → fewer free water molecules → **lower** ψ.',
    'Compare ψ values, not “concentrations of water”.',
  ],
  worked: { head: 'Worked example', q: 'Cell ψ = −700 kPa; solution ψ = −400 kPa. Which way does water move?',
    steps: [['Higher ψ', 'solution (−400 is less negative)'], ['Water moves', 'solution → cell'], ['Cell', 'gains water']], size: 11 },
  workedH: 1.75,
  qc: 'What is the water potential of pure water?',
  notes: 'QUICK CHECK ANSWER: 0 kPa.\nSpec 2.1.5 (e). Direction of movement generated by comparing ψ values.',
}), '2.1.5 (e) Water potential');

// ======================= 16 ANIMAL AND PLANT CELLS =======================
reg(D.contentSlide({
  title: 'Osmosis in Animal and Plant Cells',
  subtitle: 'Specification 2.1.5 (e)',
  tag: '2.1.5 (e)', caption: 'external solution: higher ψ (left), equal ψ (middle), lower ψ (right)',
  draw: (s, p) => {
    const cols = [2.0, 3.6, 5.2];
    ['higher ψ', 'equal ψ', 'lower ψ'].forEach((t, i) => label(s, cols[i] - 0.75, 1.6, 1.5, `**${t}**`, { size: 9.5, h: 0.24 }));
    ellipse(s, cols[0], 2.35, 0.48, 0.42, 'FFCDD2', RED, 1.5); label(s, cols[0] - 0.75, 2.85, 1.5, 'swells, may burst (lysis)', { size: 8.5, h: 0.36, color: C.grey });
    ellipse(s, cols[1], 2.35, 0.42, 0.28, 'FFCDD2', RED, 1.5); label(s, cols[1] - 0.75, 2.85, 1.5, 'no net change', { size: 8.5, h: 0.36, color: C.grey });
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * Math.PI; ball(s, cols[2] + 0.26 * Math.cos(a), 2.35 + 0.17 * Math.sin(a), 0.065, 'FFCDD2', RED, 1); }
    ellipse(s, cols[2], 2.35, 0.27, 0.18, 'FFCDD2', 'FFCDD2', 0.5);
    label(s, cols[2] - 0.75, 2.85, 1.5, 'shrinks (crenated)', { size: 8.5, h: 0.36, color: C.grey });
    label(s, 0.85, 3.25, 1.0, '**plant**', { size: 9.5, h: 0.24, color: GRN, align: 'left' }); label(s, 0.85, 2.2, 1.0, '**animal**', { size: 9.5, h: 0.24, color: RED, align: 'left' });
    cols.forEach((x, i) => {
      box(s, x - 0.5, 3.55, 1.0, 0.85, 'F1F8E9', '33691E', { lw: 2.5 });
      const shrink = [0, 0.06, 0.22][i];
      box(s, x - 0.45 + shrink, 3.6 + shrink, 0.9 - 2 * shrink, 0.75 - 2 * shrink, 'C8E6C9', GRN, { lw: 1, shape: SH.ROUNDED_RECTANGLE, r: 0.1 });
      label(s, x - 0.75, 4.45, 1.5, ['turgid', 'incipient plasmolysis', 'plasmolysed'][i], { size: 8.5, h: 0.36, color: C.grey });
    });
    cream(s, 0.85, 4.9, 5.3, 0.75, ['The **cell wall** stops plant cells bursting; animal cells have no wall.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'Animal cells in higher ψ gain water and may **burst** (haemolysis of red blood cells).',
    'Plant cells become **turgid**: the wall resists expansion and supports the plant.',
    'In lower ψ, plant cells lose water; the membrane pulls away from the wall: **plasmolysis**.',
    '**Incipient plasmolysis:** membrane just starting to pull away (ψ cell = ψ solution).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why red blood cells burst in pure water.',
    steps: [['ψ', 'pure water (0) higher than cytoplasm'], ['Osmosis', 'water enters the cell'], ['No wall', 'membrane stretches and bursts']], size: 11 },
  workedH: 1.75,
  qc: 'Why do plant cells not burst in pure water?',
  notes: 'QUICK CHECK ANSWER: the cellulose cell wall resists expansion; the cell becomes turgid.\nSpec 2.1.5 (e). Diagrams schematic.',
}), '2.1.5 (e) Cells');

// ======================= 17 POTATO PRACTICAL =======================
reg(D.contentSlide({
  title: 'Finding the Water Potential of Potato',
  subtitle: 'Specification 2.1.5 (e) • PAG 8',
  tag: '2.1.5 (e)', pag: 8, caption: '% change in mass of potato cylinders; least-squares line',
  draw: (s, p) => {
    const g = { x: 1.6, y: 1.65, w: 4.3, h: 2.7, xmin: 0, xmax: 0.5, xstep: 0.1, ymin: -15, ymax: 15, ystep: 5, xlabel: 'sucrose / mol dm⁻³', ylabel: '% change in mass', grid: true, fmt: v => v.toFixed(1), yfmt: v => String(v) };
    axes(s, g);
    line(s, px(g, 0), py(g, 0), px(g, 0.5), py(g, 0), C.ink, 1);
    plotLine(s, g, [[0, icpt], [0.5, icpt + 0.5 * slope]], '1565C0', 1.75); points(s, g, POT, C.ink);
    line(s, px(g, X0), py(g, 0), px(g, X0), py(g, -15), RED, 1, { dash: 'dash' });
    label(s, px(g, X0) + 0.05, py(g, -13), 1.0, `**${r2(X0)}**`, { size: 9.5, h: 0.24, color: RED, align: 'left' });
    label(s, 0.9, 4.85, 5.2, `no net change at ${r2(X0)} mol dm⁻³ → ψ ≈ **${PSI} kPa** (interpolated from a sucrose ψ table)`, { size: 9.5, h: 0.5, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Cut equal cylinders; blot and weigh; leave in sucrose solutions for the same time.',
    'Calculate **% change in mass** = (final − initial) ÷ initial × 100 (allows for different starting masses).',
    'Plot against concentration; where the line crosses **0%** the tissue ψ equals the solution ψ.',
    'Convert the concentration to ψ using a **table** or **calibration graph**.',
  ],
  worked: { head: 'Worked example', q: 'A cylinder goes from 2.50 g to 2.80 g. Percentage change?',
    steps: [['Change', '2.80 − 2.50 = 0.30 g'], ['÷ initial', '0.30 ÷ 2.50 × 100'], ['Answer', `+${pct(2.5, 2.8)}%`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is percentage change in mass used rather than change in mass?',
  notes: `QUICK CHECK ANSWER: cylinders start with different masses; percentage change allows a fair comparison.\nSpec 2.1.5 (e); PAG 8. Line % = ${slope.toFixed(1)}c + ${icpt.toFixed(2)}; zero at ${X0.toFixed(3)} mol dm⁻³; ψ interpolated from the table ${PSITAB.map(([c, v]) => `${c}: ${v}`).join(', ')} kPa (approximate values).`,
}), '2.1.5 (e) Potato');

// ======================= 18 PRACTICE: OSMOSIS =======================
{
  const s = D.contentHeader('Practice: Osmosis', 'Specification 2.1.5 (e) • compare ψ values', { tag: '2.1.5 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Cell A has ψ = −1200 kPa and neighbouring cell B has ψ = −600 kPa. Predict the movement of water and the effect on each cell.',
    [['Compare', '−600 is higher than −1200'], ['Water moves', `${direction(-1200, -600).replace('from B to A', 'B → A')}`], ['Cell A', 'gains water: more turgid'], ['Cell B', 'loses water']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** A cylinder goes from 2.40 g to 2.09 g. Calculate the % change.',
    '**2** Explain why red blood cells shrink in concentrated salt solution.',
    '**3** Define incipient plasmolysis.',
    '**4** Give two variables to control in the potato experiment.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Is −300 kPa higher or lower than −800 kPa?');
  D.notes(s, `YOUR TURN ANSWERS: 1) (2.09 − 2.40) ÷ 2.40 × 100 = ${pct(2.4, 2.09)}%. 2) Solution has lower ψ than cytoplasm: water leaves by osmosis; no wall: cell shrinks (crenates). 3) The point at which the membrane just begins to pull away from the wall: ψ cell = ψ solution. 4) Any two: cylinder size, time, temperature, volume of solution, blotting method, same potato.\nQUICK CHECK: higher.`);
  reg(s, 'Practice: osmosis');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.5 (e) • osmosis', [
  { q: 'Define osmosis in terms of water potential.', marks: 2, ms: 'Net movement of water across a partially permeable membrane (1); from higher to lower water potential (1).' },
  { q: 'Explain what happens to a plant cell in a solution of lower water potential.', marks: 2, ms: 'Water leaves by osmosis (1); cell becomes flaccid/plasmolysed: membrane pulls away from wall (1).' },
  { q: 'Explain how the water potential of potato tissue is found from a graph.', marks: 2, ms: 'Plot % change in mass vs concentration (1); read concentration where line crosses 0% and convert to ψ (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Partially permeable', 'Lets some substances through.'],
  ['Fluid mosaic', 'Moving bilayer with scattered proteins.'],
  ['Intrinsic protein', 'Spans the bilayer.'],
  ['Glycoprotein', 'Protein + carbohydrate: receptor.'],
  ['Cholesterol', 'Regulates fluidity.'],
  ['Cell signalling', 'Messenger binds receptor.'],
  ['Diffusion', 'High → low concentration, passive.'],
  ['Facilitated diffusion', 'Via channel or carrier proteins.'],
  ['Active transport', 'Against gradient; ATP; carriers.'],
  ['Endocytosis', 'Engulfing into vesicles.'],
  ['Exocytosis', 'Vesicle releases contents.'],
  ['Osmosis', 'Water: higher → lower ψ.'],
  ['Water potential (ψ)', 'kPa; pure water = 0.'],
  ['Turgid', 'Plant cell full of water.'],
  ['Plasmolysis', 'Membrane pulls from wall.'],
  ['Haemolysis', 'Red blood cell bursts.'],
], { notes: 'Cover-and-recall. ψ is always 0 or negative; “higher” means less negative.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('A student investigates membranes using beetroot and potato tissue.', [
  { l: 'a', q: 'Describe the structure of a cell surface membrane.', marks: 3, ms: 'Phospholipid bilayer (1); intrinsic/extrinsic proteins, channels, carriers (1); cholesterol, glycoproteins/glycolipids (1).' },
  { l: 'b', q: 'Beetroot discs at 70 °C released much more pigment than at 30 °C. Explain why.', marks: 2, ms: 'Proteins denature / phospholipids more fluid (1); membrane more permeable, pigment leaks (1).' },
  { l: 'c', q: 'A potato cylinder changed from 2.50 g to 2.80 g in 0.1 mol dm⁻³ sucrose. Calculate the % change and explain it.', marks: 3, ms: `+${pct(2.5, 2.8)}% (1); solution had higher ψ than cells (1); water entered by osmosis (1).` },
  { l: 'd', q: `The line of best fit crossed 0% at ${r2(X0)} mol dm⁻³. Using a table, ψ of this solution is about ${PSI} kPa. State the ψ of the potato cells and explain.`, marks: 2, ms: `${PSI} kPa (1); no net water movement so ψ cells = ψ solution (1).` },
  { l: 'e', q: 'Compare facilitated diffusion and active transport.', marks: 3, ms: 'Both use carrier proteins / specific (1); facilitated: down gradient, passive (1); active: against gradient, ATP (1).' },
], 13, { subtitle: 'Specification 2.1.5 (b)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give the roles of cholesterol, glycoproteins and channel proteins in membranes.', marks: 3, ms: 'Cholesterol: fluidity/stability (1); glycoproteins: receptors/recognition (1); channels: pores for specific ions (1).' },
  { n: '2', q: 'Explain why a 1 cm cube of agar loses colour faster (per unit volume) than a 3 cm cube.', marks: 2, ms: `SA:V ${CUBES[0].ratio} vs ${CUBES[2].ratio} (1); larger surface relative to volume / shorter distance to centre (1).` },
  { n: '3', q: 'Explain the effect of ethanol concentration on beetroot membrane permeability.', marks: 2, ms: 'Ethanol dissolves lipids in the membrane (1); more ethanol → more permeable → more pigment leaks (1).' },
  { n: '4', q: 'Describe what happens to red blood cells and to onion cells placed in a concentrated salt solution.', marks: 4, ms: 'Solution has lower ψ (1); water leaves by osmosis (1); red cells shrink/crenate (1); onion cells plasmolyse (1).' },
  { n: '5', q: '**Extended response.** Describe how you would determine the water potential of potato tissue, and how you would use your results.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Prepare a range of sucrose concentrations by dilution (e.g. 0–0.5 mol dm⁻³).',
    'Cut cylinders of equal size from the same potato; blot and weigh each.',
    'Leave in solutions for the same time at the same temperature; blot and reweigh.',
    'Calculate % change in mass; repeat and calculate means.',
    'Plot % change against concentration; find where the line crosses 0%.',
    'Convert that concentration to ψ using a table/graph: equals ψ of the potato cells.',
  ], 'Level 3 answers give a full controlled method and correctly explain how ψ is obtained from the graph.');
}
D.homework('Answer every question. Use water potential, not “water concentration”.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.5_Membranes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
