// build_2_1_6_A.js — OCR A Level Biology A (H420) 2.1.6 Cell division (part A).
// Cell cycle and checkpoints; mitosis and its significance; budding in yeast; root tip squash and mitotic index (PAG 1);
// meiosis, crossing over, independent assortment and the significance of meiosis.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_6_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc } = B;

const DECK = {
  code: '2.1.6',
  title: 'Cell division',
  subtitle: 'The cell cycle, mitosis and meiosis',
  specRange: '2.1.6 (a)–(f)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Cell cycle', 'Checkpoints', 'Mitosis', 'Mitotic index', 'Meiosis', 'Crossing over'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, px, py, points, plotLine } = D;
const { whereFits, ball, ellipse } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r2 = x => Math.round(x * 100) / 100;
const r1 = x => Math.round(x * 10) / 10;
const nf = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ======================= CALCULATIONS (checked) =======================
// a 24 h cell cycle (model durations)
const CYCLE = [['G1', 11, 'C8E6C9'], ['S', 8, 'BBDEFB'], ['G2', 4, 'FFE0B2'], ['M', 1, 'F8BBD0']];
const CYC_T = CYCLE.reduce((t, [, h]) => t + h, 0);
calc('cycle length', CYC_T, 24);
const pctCycle = CYCLE.map(([n, h]) => [n, h, r1(h / CYC_T * 100)]);
calc('% G1', pctCycle[0][2], 45.8); calc('% S', pctCycle[1][2], 33.3); calc('% M', pctCycle[3][2], 4.2);
// mitotic index from a root tip squash (model counts)
const MI = { interphase: 176, prophase: 12, metaphase: 6, anaphase: 3, telophase: 3 };
const total = Object.values(MI).reduce((a, b) => a + b, 0);
const dividing = total - MI.interphase;
calc('total cells', total, 200); calc('dividing cells', dividing, 24);
const mi = dividing / total; calc('mitotic index', mi, 0.12);
const ROOT_CYCLE = 20; // hours (stated in the question)
const stageTime = n => n / total * ROOT_CYCLE;
calc('mitosis duration (h)', r2(mi * ROOT_CYCLE), 2.4);
calc('metaphase duration (min)', Math.round(stageTime(MI.metaphase) * 60), 36);
// homework / practice set
const HWMI = { dividing: 15, total: 100 }; calc('HW mitotic index', HWMI.dividing / HWMI.total, 0.15);
const HWANA = { n: 4, total: 100, cycle: 16 }; calc('HW anaphase (min)', Math.round(HWANA.n / HWANA.total * HWANA.cycle * 60), 38);
// independent assortment and random fertilisation
const combos = n => 2 ** n;
calc('2^1', combos(1), 2); calc('2^2', combos(2), 4); calc('2^3', combos(3), 8); calc('Drosophila n=4', combos(4), 16);
calc('human n=23', combos(23), 8388608);
const zygotes = combos(23) ** 2; calc('zygote combos ≈ 7.0e13', Number(zygotes.toExponential(1)), 7.0e13);
// chromosome number and DNA content through meiosis (human, relative DNA units)
const MEI = [['G1 (parent)', 46, 2], ['after S phase', 46, 4], ['after meiosis I', 23, 2], ['after meiosis II', 23, 1]];
calc('DNA halves at MI', MEI[2][2], MEI[1][2] / 2); calc('DNA halves at MII', MEI[3][2], MEI[2][2] / 2);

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
const RED = 'C62828', BLU = '1565C0', CELLF = 'FFF8E1', CELLE = '8D6E63', SPIN = 'B0BEC5';
// chromosome: long axis at angle `ang` (deg), length L; two sister chromatids unless single
function chrom(s, x, y, L, col, o = {}) {
  const a = (o.ang ?? 0) * Math.PI / 180, dx = Math.cos(a) * L / 2, dy = Math.sin(a) * L / 2;
  const g = o.single ? [0] : [-0.032, 0.032];
  g.forEach(k => line(s, x - dx - Math.sin(a) * k, y - dy + Math.cos(a) * k, x + dx - Math.sin(a) * k, y + dy + Math.cos(a) * k, col, o.lw || 3.5));
  ball(s, x, y, o.single ? 0.028 : 0.04, col, col, 0.5);
}
// a single chromatid pulled at its centromere: V shape pointing at the pole (dir = -1 up, +1 down)
function vChromatid(s, x, y, L, col, dir) {
  line(s, x, y, x - L / 2, y - dir * 0.13, col, 3); line(s, x, y, x + L / 2, y - dir * 0.13, col, 3); ball(s, x, y, 0.028, col, col, 0.5);
}
const SET = [[0.24, RED], [0.14, BLU], [0.24, BLU], [0.14, RED]]; // 2n = 4: long and short pairs
const XS = [-0.38, -0.08, 0.2, 0.42];
function cell(s, cx, cy, rx = 0.6, ry = 0.55) { ellipse(s, cx, cy, rx, ry, CELLF, CELLE, 1.25); }
function nucleus(s, cx, cy, rx, ry) { ellipse(s, cx, cy, rx, ry, 'FFFFFF', '9E9E9E', 1, { dash: 'dash' }); }
function prophase(s, cx, cy) {
  cell(s, cx, cy); nucleus(s, cx, cy, 0.42, 0.38);
  [[-0.15, -0.1, 60], [0.15, 0.15, 20], [0.1, -0.15, 130], [-0.15, 0.18, 160]].forEach(([dx, dy, ang], i) => chrom(s, cx + dx, cy + dy, SET[i][0], SET[i][1], { ang }));
}
function metaphase(s, cx, cy) {
  cell(s, cx, cy);
  SET.forEach(([L, col], i) => { line(s, cx, cy - 0.48, cx + XS[i], cy, SPIN, 0.75); line(s, cx, cy + 0.48, cx + XS[i], cy, SPIN, 0.75); });
  SET.forEach(([L, col], i) => chrom(s, cx + XS[i], cy, L, col, { ang: 0 }));
}
function anaphase(s, cx, cy) {
  cell(s, cx, cy, 0.55, 0.6);
  [-1, 1].forEach(dir => SET.forEach(([L, col], i) => { const x = cx + XS[i] * 0.9, y = cy + dir * 0.25; line(s, cx, cy + dir * 0.52, x, y, SPIN, 0.75); vChromatid(s, x, y, L, col, dir); }));
}
function telophase(s, cx, cy) {
  [-1, 1].forEach(dir => {
    const y = cy + dir * 0.29; cell(s, cx, y, 0.55, 0.28); nucleus(s, cx, y, 0.4, 0.17);
    SET.forEach(([L, col], i) => chrom(s, cx + XS[i] * 0.85, y, L * 0.8, col, { single: true, lw: 2.5 }));
  });
}
function yeast(s, cx, cy, stage) {
  ellipse(s, cx, cy, 0.38, 0.3, 'FFF3E0', CELLE, 1.25);
  if (stage === 0) { ellipse(s, cx, cy, 0.12, 0.1, 'D7CCC8', '6D4C41', 1); return; }
  const br = stage === 1 ? 0.1 : 0.19;
  ellipse(s, cx + 0.38 + br * 0.8, cy - 0.12, br, br * 0.85, 'FFF3E0', CELLE, 1.25);
  ellipse(s, cx - 0.05, cy, 0.1, 0.09, 'D7CCC8', '6D4C41', 1);
  ellipse(s, cx + (stage === 1 ? 0.2 : 0.38 + br * 0.8), cy - (stage === 1 ? 0.05 : 0.12), 0.08, 0.07, 'D7CCC8', '6D4C41', 1);
}
// bivalent: 4 chromatids, crossed = after crossing over
function bivalent(s, x, y, h, crossed) {
  const xs = [x, x + 0.08, x + 0.2, x + 0.28], mid = y + h * 0.35;
  xs.forEach((cx, i) => {
    const col = i < 2 ? RED : BLU, other = i < 2 ? BLU : RED;
    if (crossed && (i === 1 || i === 2)) { line(s, cx, y, cx, y + h * 0.6, col, 3.5); line(s, cx, y + h * 0.6, cx, y + h, other, 3.5); }
    else line(s, cx, y, cx, y + h, col, 3.5);
  });
  ball(s, x + 0.04, mid, 0.045, RED, RED, 0.5); ball(s, x + 0.24, mid, 0.045, BLU, BLU, 0.5);
  if (crossed) { const yc = y + h * 0.6; line(s, x + 0.08, yc - 0.07, x + 0.2, yc + 0.07, C.ink, 1); line(s, x + 0.08, yc + 0.07, x + 0.2, yc - 0.07, C.ink, 1); }
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Cell division',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • PAG 1` },
    { icon: '↻', text: 'The cell cycle and its checkpoints, mitosis, budding in yeast, root tip squash, meiosis and genetic variation' },
    { icon: '✓', text: 'Cycle timings, mitotic index, stage durations and 2ⁿ combinations are calculated and checked in the build' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.6 Cell division, cell diversity and cellular organisation, points on cell division: (a) the cell cycle (interphase, mitosis, cytokinesis); (b) how the cell cycle is regulated (checkpoints); (c) the main stages of mitosis; (d) the significance of mitosis in life cycles (growth, repair, asexual reproduction); (e) the significance of meiosis (genetic variation, haploid gametes); (f) the main stages of meiosis, including crossing over and independent assortment. Budding in yeast. PAG 1: root tip squash. Letters from memory: see SPEC_2_1_6.md. Cell diversity (specialised cells, tissues, stem cells) is in deck 2.1.6 B.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.6 (a)', text: 'Describe the **cell cycle**.' },
  { code: '2.1.6 (b)', text: 'Explain how **checkpoints** regulate it.' },
  { code: '2.1.6 (c)', text: 'Describe the stages of **mitosis**.' },
  { code: '2.1.6 (d)', text: 'Explain the **significance of mitosis**.' },
  { code: 'PAG 1', text: 'Calculate a **mitotic index** from a root tip squash.' },
  { code: '2.1.6 (f)', text: 'Describe the stages of **meiosis**.' },
  { code: '2.1.6 (e)', text: 'Explain how meiosis produces **variation**.' },
  { code: '2.1.6 (c)–(f)', text: '**Compare** mitosis and meiosis.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.6 (a)–(f), letters from memory; PAG 1.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.6', [
  'Builds on **DNA replication** (2.1.3) and **microscopy** (2.1.1).',
  'Deck B covers **specialised cells, tissues** and **stem cells**.',
  'Leads to **cellular control** and **cancer** (6.1.1) and **inheritance** (6.1.2).',
  'Exam errors: DNA replicates in **S phase**, not mitosis; homologous pairs separate in **meiosis I**; chromatids in **meiosis II**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.3 • nucleic acids', q: 'Why is DNA replication called semi-conservative?' },
  { from: '2.1.3 • nucleic acids', q: 'Name the enzyme that joins nucleotides in replication.' },
  { from: '2.1.1 • cells', q: 'Which organelle organises the spindle in animal cells?' },
  { from: '2.1.1 • microscopy', q: 'Why are stains used in light microscopy?' },
  { from: 'GCSE • cells', q: 'How many chromosomes are in a human body cell?' },
  { from: 'GCSE • reproduction', q: 'Define the term gamete.' },
], { subtitle: 'Recall from 2.1.1, 2.1.3 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Each new molecule has one original strand and one new strand.\n2. DNA polymerase.\n3. Centrioles (centrosome).\n4. To give contrast / make structures visible.\n5. 46 (23 pairs).\n6. A haploid sex cell (sperm or egg).' }), 'Retrieval starter');

// ======================= 5 THE CELL CYCLE =======================
reg(D.contentSlide({
  title: 'The Cell Cycle',
  subtitle: 'Specification 2.1.6 (a)',
  tag: '2.1.6 (a)', caption: 'a 24 h cell cycle (model) and the DNA content of one cell',
  draw: (s, p) => {
    const g = { x: 1.6, y: 2.55, w: 4.3, h: 2.35, xmin: 0, xmax: 30, xstep: 6, ymin: 0, ymax: 2.5, ystep: 0.5, xlabel: 'time / h', ylabel: 'DNA per cell (relative)', grid: true, yfmt: v => v.toFixed(1) };
    let t = 0;
    CYCLE.forEach(([n, h, col]) => {
      const x1 = px(g, t), x2 = px(g, t + h);
      box(s, x1, 1.75, x2 - x1, 0.42, col, C.ink, { lw: 0.75 });
      label(s, x1, n === 'M' ? 1.5 : 1.75, x2 - x1 + (n === 'M' ? 0.1 : 0), n === 'M' ? '**M**' : `**${n}** ${h} h`, { size: 9.5, h: n === 'M' ? 0.24 : 0.42 });
      t += h;
    });
    label(s, px(g, 0), 2.2, px(g, 23) - px(g, 0), 'interphase (cell grows, copies DNA and organelles)', { size: 9, h: 0.24, color: C.grey });
    axes(s, g);
    plotLine(s, g, [[0, 1], [11, 1], [19, 2], [24, 2], [24, 1], [30, 1]], RED, 2.25);
  },
  head: 'Key ideas',
  lines: [
    '**Interphase:** G1 (growth, protein synthesis), **S** (DNA replication), G2 (growth, checks).',
    '**Mitosis (M):** the nucleus divides; **cytokinesis**: the cytoplasm divides.',
    'Cells may leave the cycle into **G0** (resting, differentiated or senescent cells).',
    'DNA content **doubles in S** and **halves** when the cell divides.',
  ],
  worked: { head: 'Worked example', q: `What percentage of this cycle is S phase?`,
    steps: [['S phase', `${CYCLE[1][1]} h of ${CYC_T} h`], ['× 100', `${CYCLE[1][1]} ÷ ${CYC_T} × 100`], ['Answer', `${pctCycle[1][2]}%`]], size: 11 },
  workedH: 1.75,
  qc: 'In which phase is DNA replicated?',
  notes: `QUICK CHECK ANSWER: S phase (synthesis) of interphase.\nSpec 2.1.6 (a). Model cycle: ${pctCycle.map(([n, h, p]) => `${n} ${h} h (${p}%)`).join(', ')}.`,
}), '2.1.6 (a) Cell cycle');

// ======================= 6 CHECKPOINTS =======================
reg(D.contentSlide({
  title: 'Regulating the Cell Cycle',
  subtitle: 'Specification 2.1.6 (b)',
  tag: '2.1.6 (b)', caption: 'checkpoints stop the cycle until conditions are right',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.3, 1.3, 2.7], ['checkpoint', 'when', 'checks'], [
      ['G1', 'end of G1', 'cell size, nutrients, growth factors, DNA damage'],
      ['G2', 'end of G2', 'DNA copied fully and without damage'],
      ['spindle', 'metaphase', 'every chromosome attached to the spindle'],
    ], { size: 10, rowH: 0.62 });
    cream(s, 0.85, 4.25, 5.3, 1.4, ['Fail at G1: cell enters **G0** or repairs DNA.', 'Damaged DNA that cannot be repaired: **apoptosis**.', 'Faulty checkpoints → uncontrolled division (**cancer**).'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Checkpoints** are control points where the cycle stops until conditions are met.',
    'Proteins called **cyclins** and **cyclin-dependent kinases (CDKs)** move the cell past checkpoints.',
    'The protein **p53** stops the cycle when DNA is damaged.',
    'Checking prevents passing on **mutations** to daughter cells.',
  ],
  worked: { head: 'Exam technique', q: 'Explain the importance of the metaphase checkpoint.',
    steps: [['Checks', 'all chromosomes attached to spindle'], ['Then', 'chromatids separate evenly'], ['Answer', 'each daughter cell gets a full set']], size: 11 },
  workedH: 1.75,
  qc: 'Which checkpoint checks that DNA has been replicated?',
  notes: 'QUICK CHECK ANSWER: the G2 checkpoint.\nSpec 2.1.6 (b). Cyclins/CDKs and p53 are extension detail; the spec needs checkpoints and what they check.',
}), '2.1.6 (b) Checkpoints');

// ======================= 7 MITOSIS STAGES =======================
reg(D.contentSlide({
  title: 'The Stages of Mitosis',
  subtitle: 'Specification 2.1.6 (c)',
  tag: '2.1.6 (c)', caption: 'schematic animal cell, 2n = 4 (red and blue = homologous pairs)',
  draw: (s, p) => {
    const xs = [1.5, 2.85, 4.2, 5.5], cy = 2.45;
    prophase(s, xs[0], cy); metaphase(s, xs[1], cy); anaphase(s, xs[2], cy); telophase(s, xs[3], cy);
    [['prophase', 'chromosomes condense; envelope breaks down'], ['metaphase', 'chromosomes line up on the equator'], ['anaphase', 'sister chromatids pulled to poles'], ['telophase', 'two nuclei form; cytokinesis']]
      .forEach(([n, t], i) => { label(s, xs[i] - 0.65, 3.2, 1.3, `**${n}**`, { size: 10, h: 0.26 }); label(s, xs[i] - 0.65, 3.45, 1.3, t, { size: 8.5, h: 0.55, color: C.grey }); });
    cream(s, 0.85, 4.3, 5.3, 1.35, ['Mnemonic: **PMAT** (then cytokinesis).', '**Spindle fibres** (grey) attach at the **centromere**.', 'Each daughter nucleus: same number of chromosomes as the parent.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Prophase:** chromosomes condense (two sister **chromatids**); nuclear envelope breaks down; spindle forms.',
    '**Metaphase:** chromosomes line up on the **equator**, attached by centromeres.',
    '**Anaphase:** centromeres divide; chromatids pulled to opposite **poles**.',
    '**Telophase:** chromatids reach poles; nuclear envelopes reform.',
  ],
  worked: { head: 'Exam technique', q: 'How do you identify anaphase in a micrograph?',
    steps: [['Look for', 'two groups of chromatids'], ['Shape', 'V-shaped, centromere leading'], ['Position', 'moving towards opposite poles']], size: 11 },
  workedH: 1.75,
  qc: 'At which stage do sister chromatids separate?',
  notes: 'QUICK CHECK ANSWER: anaphase.\nSpec 2.1.6 (c). Diagrams schematic; plant cells have no centrioles and form a cell plate in cytokinesis.',
}), '2.1.6 (c) Mitosis');

// ======================= 8 SIGNIFICANCE OF MITOSIS =======================
reg(D.contentSlide({
  title: 'Why Mitosis Matters',
  subtitle: 'Specification 2.1.6 (d)',
  tag: '2.1.6 (d)', caption: 'budding in yeast: asexual reproduction by mitosis',
  draw: (s, p) => {
    [1.45, 3.2, 4.95].forEach((x, i) => yeast(s, x, 2.25, i));
    arrow(s, 1.95, 2.25, 2.7, 2.25, C.ink, 1.5); arrow(s, 3.75, 2.25, 4.45, 2.25, C.ink, 1.5);
    ['yeast cell', 'bud forms; nucleus divides by mitosis', 'bud grows and separates'].forEach((t, i) => label(s, [1.45, 3.2, 4.95][i] - 0.7, 2.75, 1.4, t, { size: 9, h: 0.5, color: C.grey }));
    table(s, 0.85, 3.5, 5.3, [1.5, 3.8], ['use', 'example'], [
      ['growth', 'zygote → multicellular organism'],
      ['repair', 'replacing damaged skin cells'],
      ['asexual reproduction', 'budding yeast, runners, bulbs'],
    ], { size: 10, rowH: 0.48 });
  },
  head: 'Key ideas',
  lines: [
    'Mitosis makes **two genetically identical** daughter cells.',
    'Daughter cells have the **same chromosome number** as the parent (2n → 2n).',
    'Used for **growth**, **repair** and **asexual reproduction**.',
    'Prokaryotes divide by **binary fission**, not mitosis.',
  ],
  worked: { head: 'Exam technique', q: 'Why must cells for tissue repair be genetically identical?',
    steps: [['Same genes', 'same proteins made'], ['So', 'new cells do the same job'], ['Also', 'recognised as self by immune system']], size: 11 },
  workedH: 1.75,
  qc: 'Give one advantage of asexual reproduction by budding.',
  notes: 'QUICK CHECK ANSWER: fast; no mate needed; successful genotype kept (any one).\nSpec 2.1.6 (d). Yeast diagram schematic.',
}), '2.1.6 (d) Significance');

// ======================= 9 PRACTICE: MITOSIS =======================
{
  const s = D.contentHeader('Practice: The Cell Cycle and Mitosis', 'Specification 2.1.6 (a)–(d) • name, describe, explain', { tag: '2.1.6 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A cell has 2n = 46 chromosomes. State the number of chromosomes and chromatids in one cell at metaphase, and in each daughter cell after mitosis.',
    [['Metaphase', '46 chromosomes'], ['Chromatids', '46 × 2 = 92 (DNA already replicated)'], ['Daughter', '46 chromosomes'], ['Each', 'one chromatid: 46 (replicates again in S)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** In a cycle of ${CYC_T} h, G1 lasts ${CYCLE[0][1]} h. Calculate the % of time in G1.`,
    '**2** Describe what happens during metaphase.',
    '**3** Explain why DNA content doubles before mitosis.',
    '**4** Explain why a faulty G1 checkpoint may lead to a tumour.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name the stage when the nuclear envelope reforms.');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${CYCLE[0][1]} ÷ ${CYC_T} × 100 = ${pctCycle[0][2]}%. 2) Chromosomes line up on the equator; spindle fibres attach to centromeres. 3) Each daughter cell needs a full copy; each chromosome becomes two chromatids. 4) Cells with damaged DNA or wrong conditions are not stopped; uncontrolled division forms a mass of cells.\nQUICK CHECK: telophase.`);
  reg(s, 'Practice: mitosis');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.6 (a)–(d) • cell cycle and mitosis', [
  { q: 'Describe what happens during interphase.', marks: 3, ms: 'Cell grows / organelles copied (G1) (1); DNA replicated (S) (1); checks / energy stores and proteins for division (G2) (1).' },
  { q: 'Describe what happens in anaphase of mitosis.', marks: 2, ms: 'Centromeres divide (1); sister chromatids pulled to opposite poles by spindle fibres (1).' },
  { q: 'Give one role of mitosis in a multicellular organism.', marks: 1, ms: 'Growth / repair / asexual reproduction (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 ROOT TIP SQUASH (PAG 1) =======================
reg(D.contentSlide({
  title: 'Root Tip Squash and Mitotic Index',
  subtitle: 'Specification 2.1.6 (c) • PAG 1',
  tag: '2.1.6 (c)', pag: 1, caption: 'cells counted in one field of view of a garlic root tip (model data)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.65, 2.65], ['stage', 'number of cells'], [...Object.entries(MI).map(([k, v]) => [k, v]), ['total', total]], { size: 9.5, rowH: 0.3 });
    cream(s, 0.85, 4.2, 5.3, 1.45, [
      `**mitotic index** = cells in mitosis ÷ total cells = ${dividing} ÷ ${total} = **${mi}**`,
      `Cycle ${ROOT_CYCLE} h: mitosis lasts ${mi} × ${ROOT_CYCLE} = **${r2(mi * ROOT_CYCLE)} h**`,
      `Metaphase: ${MI.metaphase} ÷ ${total} × ${ROOT_CYCLE} × 60 = **${Math.round(stageTime(MI.metaphase) * 60)} min**`,
    ], 10.5);
  },
  head: 'Method',
  lines: [
    'Cut the **root tip** (meristem, 1–2 cm) and soak in warm **HCl** to break the middle lamella.',
    'Stain with **toluidine blue** or acetic orcein (stains chromosomes).',
    '**Squash** gently under the coverslip to make a single layer of cells.',
    'Count cells in each stage in several fields; **mitotic index** = dividing ÷ total.',
  ],
  worked: { head: 'Exam technique', q: 'Why is only the tip of the root used?',
    steps: [['Tip', 'contains the meristem'], ['Meristem', 'cells actively dividing'], ['So', 'cells in mitosis are seen']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the root tip squashed?',
  notes: `QUICK CHECK ANSWER: to spread the cells into a single layer so light passes through and cells can be seen separately.\nSpec 2.1.6 (c); PAG 1. Mitotic index ${dividing}/${total} = ${mi}; time in a stage = fraction of cells in that stage × cycle length (assumes cells are dividing at random). Data are model values.`,
}), 'PAG 1 Mitotic index');

// ======================= 12 PRACTICE: MITOTIC INDEX =======================
{
  const s = D.contentHeader('Practice: Mitotic Index', 'Specification 2.1.6 (c) • PAG 1 • show every step', { tag: 'PAG 1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Using the counts on the previous slide, estimate how long anaphase lasts if the cycle is ${ROOT_CYCLE} h.`,
    [['Fraction', `${MI.anaphase} ÷ ${total} = ${MI.anaphase / total}`], ['× cycle', `${MI.anaphase / total} × ${ROOT_CYCLE} h = ${r2(stageTime(MI.anaphase))} h`], ['In minutes', `${r2(stageTime(MI.anaphase))} × 60 = ${Math.round(stageTime(MI.anaphase) * 60)} min`], ['Assumes', 'cells divide at random times']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** ${HWMI.dividing} of ${HWMI.total} cells are dividing. Calculate the mitotic index.`,
    `**2** ${HWANA.n} of ${HWANA.total} cells are in anaphase; the cycle is ${HWANA.cycle} h. Estimate anaphase in minutes.`,
    '**3** Suggest why the mitotic index falls further from the root tip.',
    '**4** Give two ways to make the mitotic index more reliable.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which stain shows chromosomes in a root tip squash?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${HWMI.dividing} ÷ ${HWMI.total} = ${HWMI.dividing / HWMI.total}. 2) ${HWANA.n} ÷ ${HWANA.total} × ${HWANA.cycle} × 60 = ${Math.round(HWANA.n / HWANA.total * HWANA.cycle * 60)} min. 3) Cells further back have stopped dividing and are elongating/differentiating. 4) Count more fields of view; use several root tips; take a mean; agreed rules for cells on the edge.\nQUICK CHECK: toluidine blue (or acetic orcein).`);
  calc('anaphase my turn (min)', Math.round(stageTime(MI.anaphase) * 60), 18);
  reg(s, 'Practice: mitotic index');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.6 (b), (c) • checkpoints and PAG 1', [
  { q: 'Explain the role of the G1 checkpoint.', marks: 2, ms: 'Checks cell size / nutrients / growth factors / DNA damage (1); cell only continues to S phase if conditions are met (1).' },
  { q: `${dividing} of ${total} cells are in mitosis. Calculate the mitotic index.`, marks: 2, ms: `${dividing} ÷ ${total} (1); = ${mi} (1).` },
  { q: 'Explain why the root tip is treated with hydrochloric acid.', marks: 2, ms: 'Breaks down the middle lamella / bonds between cells (1); cells separate and can be squashed into a single layer (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 MEIOSIS =======================
reg(D.contentSlide({
  title: 'Meiosis',
  subtitle: 'Specification 2.1.6 (f)',
  tag: '2.1.6 (f)', caption: 'schematic meiosis, 2n = 4 (crossing over not shown)',
  draw: (s, p) => {
    const P = [1.35, 2.75], M1 = [[3.2, 2.15], [3.2, 3.35]], M2 = [[5.1, 1.85], [5.1, 2.45], [5.1, 3.05], [5.1, 3.65]];
    cell(s, P[0], P[1], 0.6, 0.55);
    SET.forEach(([L, col], i) => chrom(s, P[0] + XS[i], P[1], L, col, { ang: 90 }));
    // meiosis I: one of each pair to each cell
    const A = [SET[0], SET[1]], Bp = [SET[2], SET[3]];
    [[M1[0], A], [M1[1], Bp]].forEach(([[x, y], set]) => { cell(s, x, y, 0.45, 0.42); set.forEach(([L, col], i) => chrom(s, x - 0.12 + i * 0.26, y, L, col, { ang: 90 })); });
    M2.forEach(([x, y], k) => { cell(s, x, y, 0.42, 0.26); (k < 2 ? A : Bp).forEach(([L, col], i) => chrom(s, x - 0.12 + i * 0.24, y, L * 0.85, col, { ang: 90, single: true, lw: 2.5 })); });
    arrow(s, 1.98, 2.55, 2.72, 2.2, C.ink, 1.5); arrow(s, 1.98, 2.95, 2.72, 3.3, C.ink, 1.5);
    [[2.15, 1.85], [2.15, 2.45], [3.35, 3.05], [3.35, 3.65]].forEach(([y0, y1], i) => arrow(s, 3.7, y0, 4.62, y1, C.ink, 1.25));
    label(s, P[0] - 0.6, 3.4, 1.2, '**2n = 4**', { size: 10, h: 0.24 });
    label(s, 2.0, 1.55, 1.4, '**meiosis I**', { size: 9.5, h: 0.24, color: RED });
    label(s, 3.85, 1.55, 1.0, '**meiosis II**', { size: 9.5, h: 0.24, color: RED });
    label(s, 5.55, 2.6, 0.6, '**n = 2**', { size: 9.5, h: 0.24 });
    table(s, 0.85, 4.15, 5.3, [2.1, 1.6, 1.6], ['human cell', 'chromosomes', 'DNA (relative)'], MEI.slice(1).map(r => r.map(String)), { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**Meiosis I:** homologous chromosomes pair up (**bivalents**) and **separate**: 2n → n.',
    '**Meiosis II:** sister **chromatids** separate (like mitosis).',
    'Product: **four haploid** cells, genetically different.',
    'Each stage has prophase, metaphase, anaphase and telophase (I and II).',
  ],
  worked: { head: 'Exam technique', q: 'Why is meiosis called a reduction division?',
    steps: [['Meiosis I', 'homologous pairs separate'], ['Chromosomes', '2n → n (46 → 23)'], ['Answer', 'chromosome number is halved']], size: 11 },
  workedH: 1.75,
  qc: 'What separates in anaphase I?',
  notes: `QUICK CHECK ANSWER: homologous chromosomes (each still two chromatids).\nSpec 2.1.6 (f). DNA units: ${MEI.map(r => `${r[0]} ${r[2]}`).join(', ')}; checked in the build. Diagram schematic.`,
}), '2.1.6 (f) Meiosis');

// ======================= 15 VARIATION =======================
reg(D.contentSlide({
  title: 'How Meiosis Produces Variation',
  subtitle: 'Specification 2.1.6 (e), (f)',
  tag: '2.1.6 (e)', caption: 'crossing over in prophase I; independent assortment in metaphase I',
  draw: (s, p) => {
    bivalent(s, 1.4, 1.75, 1.3, false); bivalent(s, 3.4, 1.75, 1.3, true);
    arrow(s, 2.0, 2.4, 3.1, 2.4, C.ink, 1.5);
    label(s, 0.95, 3.15, 1.6, 'bivalent (homologous pair)', { size: 9, h: 0.4, color: C.grey });
    label(s, 2.95, 3.15, 1.6, 'chromatids swap sections', { size: 9, h: 0.4, color: C.grey });
    label(s, 3.85, 2.45, 1.0, 'chiasma', { size: 9, h: 0.24, color: C.ink, align: 'left' }); line(s, 3.83, 2.57, 3.66, 2.55, C.grey, 0.75);
    table(s, 0.85, 3.75, 5.3, [2.65, 2.65], ['haploid number n', 'combinations 2ⁿ'], [[1, combos(1)], [2, combos(2)], [3, combos(3)], ['23 (human)', nf(combos(23))]], { size: 10, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**Crossing over:** non-sister chromatids exchange sections at **chiasmata** (prophase I): new allele combinations.',
    '**Independent assortment:** pairs line up randomly in **metaphase I**: 2ⁿ combinations.',
    'Chromatids also assort independently in **metaphase II** (different after crossing over).',
    '**Random fertilisation** of gametes adds still more variation.',
  ],
  worked: { head: 'Worked example', q: 'How many chromosome combinations can two human gametes make at fertilisation?',
    steps: [['Each gamete', `2²³ = ${nf(combos(23))}`], ['Two gametes', `(2²³)² = 2⁴⁶`], ['Answer', `≈ ${zygotes.toExponential(1).replace('e+13', ' × 10¹³')}`]], size: 11 },
  workedH: 1.75,
  qc: 'Between which chromatids does crossing over happen?',
  notes: `QUICK CHECK ANSWER: non-sister chromatids of a homologous pair.\nSpec 2.1.6 (e), (f). 2^23 = ${combos(23)}; (2^23)^2 = ${zygotes} (ignoring crossing over). Diagram schematic.`,
}), '2.1.6 (e) Variation');

// ======================= 16 COMPARE =======================
reg(D.contentSlide({
  title: 'Comparing Mitosis and Meiosis',
  subtitle: 'Specification 2.1.6 (c)–(f)',
  tag: '2.1.6 (e)', caption: 'side-by-side comparison',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.7, 1.8, 1.8], ['feature', 'mitosis', 'meiosis'], [
      ['divisions', 'one', 'two'],
      ['daughter cells', 'two', 'four'],
      ['chromosome number', 'same (2n)', 'halved (n)'],
      ['genetically', 'identical', 'different'],
      ['homologous pairs', 'do not pair', 'pair (bivalents)'],
      ['crossing over', 'no', 'yes (prophase I)'],
      ['used for', 'growth, repair, asexual', 'gametes'],
    ], { size: 9.5, rowH: 0.5 });
  },
  head: 'Key ideas',
  lines: [
    'Both start after **DNA replication** in interphase.',
    'Meiosis II is like mitosis: **sister chromatids** separate.',
    'Meiosis **halves** the chromosome number so fertilisation restores **2n**.',
    'Meiosis is the source of **genetic variation** for natural selection.',
  ],
  worked: { head: 'Exam technique', q: 'Why must gametes be haploid?',
    steps: [['Fertilisation', 'two gametes fuse'], ['n + n', '= 2n'], ['Answer', 'chromosome number stays constant']], size: 11 },
  workedH: 1.75,
  qc: 'How many cells does one meiosis produce?',
  notes: 'QUICK CHECK ANSWER: four (haploid, genetically different).\nSpec 2.1.6 (c)–(f).',
}), 'Compare');

// ======================= 17 PRACTICE: MEIOSIS =======================
{
  const s = D.contentHeader('Practice: Meiosis and Variation', 'Specification 2.1.6 (e), (f) • use the correct terms', { tag: '2.1.6 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Fruit flies have 2n = 8. How many chromosome combinations are possible in their gametes from independent assortment alone?',
    [['Haploid', 'n = 8 ÷ 2 = 4'], ['Rule', 'combinations = 2ⁿ'], ['Answer', `2⁴ = ${combos(4)}`], ['Ignores', 'crossing over (makes many more)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Describe crossing over.',
    '**2** State two differences between anaphase I and anaphase II.',
    '**3** Explain why the four cells from meiosis are genetically different.',
    '**4** A cell has 2n = 12. Give the chromosome number after meiosis I and meiosis II.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In which stage do bivalents form?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) In prophase I homologous chromosomes pair; non-sister chromatids break and rejoin at chiasmata, exchanging sections and alleles. 2) Anaphase I: homologous chromosomes separate, centromeres do not divide; anaphase II: sister chromatids separate, centromeres divide. 3) Crossing over; independent assortment in metaphase I (and II). 4) 6 and 6 (chromosomes halve in meiosis I; meiosis II separates chromatids).\nQUICK CHECK: prophase I.');
  reg(s, 'Practice: meiosis');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.6 (e), (f) • meiosis', [
  { q: 'Explain how independent assortment produces variation.', marks: 2, ms: 'Homologous pairs line up randomly on the equator in metaphase I (1); different combinations of maternal/paternal chromosomes in gametes (1).' },
  { q: 'Describe crossing over.', marks: 2, ms: 'In prophase I non-sister chromatids of a homologous pair join at chiasmata (1); exchange sections/alleles (1).' },
  { q: 'Give two differences between mitosis and meiosis.', marks: 2, ms: 'Any two: one vs two divisions; 2 vs 4 cells; 2n vs n; identical vs different; no pairing vs bivalents (1 each).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Cell cycle', 'Interphase, mitosis, cytokinesis.'],
  ['Interphase', 'G1, S, G2: growth and DNA replication.'],
  ['Checkpoint', 'Control point in the cycle.'],
  ['G0', 'Cell leaves the cycle.'],
  ['Chromatid', 'One copy of a replicated chromosome.'],
  ['Centromere', 'Joins sister chromatids.'],
  ['Spindle', 'Fibres that move chromosomes.'],
  ['Mitosis', 'Nuclear division: identical cells.'],
  ['Cytokinesis', 'Division of the cytoplasm.'],
  ['Mitotic index', 'Dividing cells ÷ total cells.'],
  ['Meiosis', 'Reduction division: 4 haploid cells.'],
  ['Homologous pair', 'Same genes, one from each parent.'],
  ['Bivalent', 'Paired homologous chromosomes.'],
  ['Crossing over', 'Chromatids swap sections.'],
  ['Independent assortment', 'Random alignment of pairs.'],
  ['Haploid (n)', 'One set of chromosomes.'],
], { notes: 'Cover-and-recall. Chromosome number is counted by centromeres, not chromatids.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion(`A student counted cells in a root tip squash: ${dividing} of ${total} cells were in mitosis, ${MI.metaphase} of them in metaphase.`, [
  { l: 'a', q: 'Describe how the student would prepare the root tip squash.', marks: 3, ms: 'Cut tip / meristem and soak in warm HCl (1); stain with toluidine blue / orcein (1); squash under coverslip to give single layer (1).' },
  { l: 'b', q: 'Calculate the mitotic index.', marks: 2, ms: `${dividing} ÷ ${total} (1); = ${mi} (1).` },
  { l: 'c', q: `The cell cycle lasts ${ROOT_CYCLE} h. Estimate the time spent in metaphase in minutes.`, marks: 2, ms: `${MI.metaphase} ÷ ${total} × ${ROOT_CYCLE} (= ${r2(stageTime(MI.metaphase))} h) (1); × 60 = ${Math.round(stageTime(MI.metaphase) * 60)} min (1).` },
  { l: 'd', q: 'Explain how meiosis produces genetically different gametes.', marks: 4, ms: 'Crossing over in prophase I (1); between non-sister chromatids at chiasmata, new allele combinations (1); independent assortment of homologous pairs in metaphase I (1); and of chromatids in metaphase II / 2ⁿ combinations (1).' },
  { l: 'e', q: 'Explain why root tip cells divide by mitosis, not meiosis.', marks: 2, ms: 'Growth needs genetically identical cells (1); with the same chromosome number (2n) (1).' },
], 13, { subtitle: 'Specification 2.1.6 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Name the three cell cycle checkpoints and state what each checks.', marks: 3, ms: 'G1: size/nutrients/DNA damage (1); G2: DNA replicated correctly (1); spindle/metaphase: chromosomes attached to spindle (1).' },
  { n: '2', q: `${HWMI.dividing} of ${HWMI.total} cells are dividing and ${HWANA.n} are in anaphase. The cycle lasts ${HWANA.cycle} h. Calculate the mitotic index and the duration of anaphase in minutes.`, marks: 3, ms: `MI = ${HWMI.dividing / HWMI.total} (1); ${HWANA.n} ÷ ${HWANA.total} × ${HWANA.cycle} h (1); = ${Math.round(HWANA.n / HWANA.total * HWANA.cycle * 60)} min (1).` },
  { n: '3', q: 'Fruit flies have 2n = 8. Calculate the number of chromosome combinations from independent assortment.', marks: 2, ms: `n = 4 (1); 2⁴ = ${combos(4)} (1).` },
  { n: '4', q: 'Describe the differences between meiosis I and meiosis II.', marks: 3, ms: 'MI: homologous pairs separate, MII: sister chromatids separate (1); MI halves chromosome number, MII does not (1); crossing over / bivalents only in MI (1).' },
  { n: '5', q: '**Extended response.** Describe how you would find the mitotic index of cells in a root tip, and explain how you would use it to estimate the length of each stage of mitosis.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Use the root tip (meristem) where cells divide; soak in warm HCl.',
    'Stain with toluidine blue / acetic orcein; squash under a coverslip.',
    'View at high power; count cells in each stage in several fields of view.',
    'Mitotic index = cells in mitosis ÷ total cells counted.',
    'Time in a stage = cells in that stage ÷ total × length of the cycle.',
    'Assumes random division; reliability: more fields, more roots, means.',
  ], 'Level 3 answers give a clear method and correctly explain both calculations with the assumption.');
}
D.homework('Answer every question. Show working for calculations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.6A_CellDivision.pptx')).then(() => { console.log(SLIDES.join('\n')); });
