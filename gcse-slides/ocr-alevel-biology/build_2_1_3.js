// build_2_1_3.js — OCR A Level Biology A (H420) 2.1.3 Nucleotides and nucleic acids.
// Nucleotide structure; phosphodiester bonds; ADP and ATP; DNA structure and base pairing; DNA purification by precipitation;
// semi-conservative replication (and the Meselson–Stahl evidence); the genetic code; transcription and translation.
// Every sequence on the slides is generated with the checked helpers in bio_common.js (complement, transcription, codon table).
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, complement, coding2mRNA, template2mRNA, hbonds, chargaff, codon, codons, translate, anticodon, meselson } = B;

const DECK = {
  code: '2.1.3',
  title: 'Nucleotides and nucleic acids',
  subtitle: 'DNA, RNA, ATP, replication and protein synthesis',
  specRange: '2.1.3 (a)–(g)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Nucleotide', 'Phosphodiester bond', 'Base pairing', 'Semi-conservative', 'Transcription', 'Translation'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH } = D;
const { whereFits, ball, ellipse } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sp = s => s.replace(/(.{3})(?=.)/g, '$1 ');

// ======================= SEQUENCES AND CHECKS =======================
const LAD = 'ATGCGTAC';                         // ladder diagram, top strand 5'→3'
const LADc = complement(LAD);
calc('H bonds in ladder', hbonds(LAD), 2 * 4 + 3 * 4);
const CODING = 'ATGGCCTTAGAATGGTAA';            // coding strand 5'→3'
const TEMPLATE = complement(CODING);            // template written 3'→5'
const MRNA = template2mRNA(TEMPLATE);
assert.strictEqual(MRNA, coding2mRNA(CODING));   // mRNA has the coding sequence with U for T
const PEP = translate(MRNA);
assert.deepStrictEqual(PEP, ['Met', 'Ala', 'Leu', 'Glu', 'Trp', 'Stop']);
const ANTI = codons(MRNA).map(anticodon);
// practice sequences
const P1 = 'TACAAACCGATT';                       // template 3'→5'
const P1m = template2mRNA(P1), P1p = translate(P1m);
assert.deepStrictEqual(P1p, ['Met', 'Phe', 'Gly', 'Stop']);
const FQT = 'TACGGTCTAACT';                      // full-question template
const FQm = template2mRNA(FQT), FQp = translate(FQm);
assert.deepStrictEqual(FQp, ['Met', 'Pro', 'Asp', 'Stop']);
// degeneracy: number of codons per amino acid
const degen = aa => B.AA1.split('').filter(x => B.AA3[x] === aa).length;
calc('codons for Leu', degen('Leu'), 6); calc('codons for Met', degen('Met'), 1); calc('stop codons', degen('Stop'), 3);
calc('possible triplets', 4 ** 3, 64); calc('possible doublets', 4 ** 2, 16);
assert(4 ** 2 < 20 && 4 ** 3 >= 20);           // why the code must be at least a triplet
calc('bases for 300 aa (+stop)', 300 * 3 + 3, 903);
// Chargaff
const CH1 = chargaff('A', 30), CH2 = chargaff('G', 18);
calc('Chargaff G from A 30', CH1.G, 20); calc('Chargaff A from G 18', CH2.A, 32);
// Meselson–Stahl
const MS = [0, 1, 2, 3].map(n => [n, meselson(n)]);
calc('hybrid after 3 gens %', MS[3][1].hybrid * 100, 25); calc('light after 3 gens %', MS[3][1].light * 100, 75);
calc('H bonds 10bp 60% GC', 6 * 3 + 4 * 2, 26);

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
const BC = { A: 'E53935', T: '1E88E5', U: '00ACC1', G: '43A047', C: 'FB8C00' };
const RED = 'C62828';
function pentagon(s, cx, cy, r, fill, edge) {
  const P = [0, 1, 2, 3, 4].map(k => { const a = (-90 + 72 * k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  s.addShape(SH.PENTAGON || SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r * 0.95, fill: { color: fill }, line: { color: edge, width: 1.25 } });
  return P;
}
function nucleotide(s, x, y, base, o = {}) {
  ball(s, x, y, 0.2, 'FFF59D', 'F9A825', 1.25); label(s, x - 0.2, y - 0.11, 0.4, '**P**', { size: 10, h: 0.22 });
  line(s, x + 0.2, y, x + 0.42, y, C.ink, 1.5);
  pentagon(s, x + 0.72, y + 0.02, 0.3, 'F8BBD0', 'AD1457'); label(s, x + 0.45, y - 0.09, 0.55, o.sugar || 'sugar', { size: 8, h: 0.22 });
  line(s, x + 1.02, y, x + 1.25, y, C.ink, 1.5);
  box(s, x + 1.25, y - 0.2, 0.75, 0.4, BC[base] || 'BDBDBD', null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 1.25, y - 0.2, 0.75, `**${o.baseLabel || base}**`, { size: 10.5, h: 0.4, color: 'FFFFFF' });
}
function ladder(s, x, y, top, o = {}) {
  const bot = complement(top), w = o.w || 0.6;
  line(s, x - 0.1, y, x + top.length * w, y, '6D4C41', 4); line(s, x - 0.1, y + 1.3, x + top.length * w, y + 1.3, '6D4C41', 4);
  label(s, x - 0.55, y - 0.12, 0.4, "5′", { size: 10, h: 0.24 }); label(s, x + top.length * w + 0.05, y - 0.12, 0.4, "3′", { size: 10, h: 0.24 });
  label(s, x - 0.55, y + 1.18, 0.4, "3′", { size: 10, h: 0.24 }); label(s, x + top.length * w + 0.05, y + 1.18, 0.4, "5′", { size: 10, h: 0.24 });
  top.split('').forEach((b, i) => {
    const cx = x + i * w + w / 2 - 0.05, c2 = bot[i];
    box(s, cx - 0.2, y + 0.05, 0.4, 0.42, BC[b], null); label(s, cx - 0.2, y + 0.05, 0.4, `**${b}**`, { size: 11, h: 0.42, color: 'FFFFFF' });
    box(s, cx - 0.2, y + 0.83, 0.4, 0.42, BC[c2], null); label(s, cx - 0.2, y + 0.83, 0.4, `**${c2}**`, { size: 11, h: 0.42, color: 'FFFFFF' });
    const n = b === 'G' || b === 'C' ? 3 : 2;
    for (let k = 0; k < n; k++) { const xx = cx - 0.1 * (n - 1) / 2 + k * 0.1; line(s, xx, y + 0.5, xx, y + 0.8, C.ink, 1, { dash: 'dash' }); }
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Nucleotides and nucleic acids',
  titleSize: 32,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology` },
    { icon: '🧬', text: 'Nucleotides, ATP, DNA structure and extraction, semi-conservative replication, transcription and translation' },
    { icon: '✓', text: 'Every DNA, mRNA and amino acid sequence is generated and checked against the standard genetic code' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.3 Nucleotides and nucleic acids: (a) nucleotide structure; (b) phosphodiester bonds in polynucleotides; (c) ADP and ATP as phosphorylated nucleotides; (d)(i) DNA structure: double helix, antiparallel strands, complementary base pairing, hydrogen bonds; (d)(ii) purification of DNA by precipitation; (e) semi-conservative replication: helicase and DNA polymerase; (f) the genetic code: triplet, degenerate, non-overlapping, universal; (g) transcription and translation (mRNA, tRNA, rRNA). Letters from memory: see SPEC_2_1_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.3 (a)', text: 'Describe the structure of a **nucleotide**.' },
  { code: '2.1.3 (b)', text: 'Form and break **phosphodiester bonds**.' },
  { code: '2.1.3 (c)', text: 'Describe **ADP** and **ATP**.' },
  { code: '2.1.3 (d)', text: 'Describe **DNA structure** and **base pairing**.' },
  { code: '2.1.3 (d)', text: '**Purify DNA** by precipitation.' },
  { code: '2.1.3 (e)', text: 'Explain **semi-conservative replication**.' },
  { code: '2.1.3 (f)', text: 'Describe the features of the **genetic code**.' },
  { code: '2.1.3 (g)', text: 'Explain **transcription** and **translation**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.3 (a)–(g), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.3', [
  'Uses **condensation** and **hydrolysis** (2.1.2) and the **ribose** ring.',
  'Protein synthesis links the **nucleus, ribosomes and rough ER** (2.1.1).',
  'Leads to **mutations** and **gene control** (6.1.1) and **genetic engineering** (6.1.3).',
  'Exam errors: template vs coding strand; T in mRNA; DNA polymerase does **not** unzip DNA.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.2 • molecules', q: 'What is released in a condensation reaction?' },
  { from: '2.1.2 • molecules', q: 'Which elements are found in nucleic acids?' },
  { from: '2.1.2 • sugars', q: 'How many carbon atoms does ribose have?' },
  { from: '2.1.1 • cells', q: 'Where in the cell are proteins made?' },
  { from: 'GCSE • DNA', q: 'Name the four bases in DNA.' },
  { from: '2.1.2 • proteins', q: 'Which bond joins amino acids?' },
], { subtitle: 'Recall from 2.1.1, 2.1.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Water.\n2. C, H, O, N, P.\n3. Five (pentose).\n4. Ribosomes (free or on rough ER).\n5. Adenine, thymine, guanine, cytosine.\n6. Peptide bond.' }), 'Retrieval starter');

// ======================= 5 NUCLEOTIDES =======================
reg(D.contentSlide({
  title: 'Nucleotides',
  subtitle: 'Specification 2.1.3 (a)',
  tag: '2.1.3 (a)', caption: 'a nucleotide: phosphate, pentose sugar and a nitrogen-containing base',
  draw: (s, p) => {
    nucleotide(s, 1.6, 2.0, 'A', { baseLabel: 'base' });
    label(s, 1.15, 2.35, 0.9, 'phosphate', { size: 9, h: 0.22, color: 'F57F17' });
    label(s, 2.0, 2.4, 0.9, 'pentose', { size: 9, h: 0.22, color: 'AD1457' });
    label(s, 2.85, 2.4, 0.75, 'base', { size: 9, h: 0.22, color: RED });
    table(s, 0.85, 2.9, 5.3, [1.5, 1.9, 1.9], ['', 'DNA nucleotide', 'RNA nucleotide'], [['sugar', 'deoxyribose', 'ribose'], ['bases', 'A, T, G, C', 'A, U, G, C'], ['strands', 'double', 'single']], { size: 10, rowH: 0.4 });
    table(s, 0.85, 4.6, 5.3, [1.5, 1.9, 1.9], ['type', 'rings', 'bases'], [['purine', 'two', 'adenine, guanine'], ['pyrimidine', 'one', 'cytosine, thymine, uracil']], { size: 10, rowH: 0.34 });
  },
  head: 'Key ideas',
  lines: [
    'A **nucleotide** = **phosphate** + **pentose sugar** + **nitrogenous base**.',
    'Nucleotides are the **monomers** of the nucleic acids DNA and RNA.',
    '**Deoxyribose** has one fewer oxygen than ribose (no OH on C2).',
    '**Purines** (A, G) are larger (two rings) than **pyrimidines** (C, T, U).',
  ],
  worked: { head: 'Exam technique', q: 'Give two differences between a DNA nucleotide and an RNA nucleotide.',
    steps: [['Sugar', 'deoxyribose vs ribose'], ['Base', 'thymine vs uracil'], ['Same', 'phosphate group; A, G, C']], size: 11 },
  workedH: 1.75,
  qc: 'Which base is found only in RNA?',
  notes: 'QUICK CHECK ANSWER: uracil.\nSpec 2.1.3 (a). Diagram schematic.',
}), '2.1.3 (a) Nucleotides');

// ======================= 6 POLYNUCLEOTIDES =======================
reg(D.contentSlide({
  title: 'Polynucleotides and Phosphodiester Bonds',
  subtitle: 'Specification 2.1.3 (b)',
  tag: '2.1.3 (b)', caption: 'nucleotides join by condensation into a sugar–phosphate backbone',
  draw: (s, p) => {
    ['A', 'G', 'C'].forEach((b, i) => {
      const y = 1.85 + i * 0.95; nucleotide(s, 1.6, y, b);
      if (i < 2) { line(s, 2.32, y + 0.3, 1.6, y + 0.75, RED, 2.5); }
    });
    label(s, 3.8, 2.75, 2.3, '**red: phosphodiester bonds**', { size: 9.5, h: 0.24, color: RED, align: 'left' });
    label(s, 3.8, 1.75, 2.3, '5′ end (phosphate)', { size: 9.5, h: 0.24, color: C.grey, align: 'left' });
    label(s, 3.8, 3.75, 2.3, '3′ end (sugar)', { size: 9.5, h: 0.24, color: C.grey, align: 'left' });
    cream(s, 0.85, 4.6, 5.3, 1.05, ['Condensation between the phosphate of one nucleotide and the sugar (C3) of the next.', 'Hydrolysis breaks the bond.'], 10);
  },
  head: 'Key ideas',
  lines: [
    '**Phosphodiester bond:** links the **sugar** of one nucleotide to the **phosphate** of the next.',
    'Formed by **condensation** (water released); broken by **hydrolysis**.',
    'Gives a strong **sugar–phosphate backbone** with bases sticking out.',
    'Each strand has a **5′ end** and a **3′ end**.',
  ],
  worked: { head: 'Worked example', q: 'How many water molecules are released when 1000 nucleotides form one strand?',
    steps: [['Bonds', '1000 − 1'], ['One water each', '999'], ['Answer', '999 H₂O']], size: 11 },
  workedH: 1.75,
  qc: 'Which two groups are joined by a phosphodiester bond?',
  notes: 'QUICK CHECK ANSWER: the phosphate group of one nucleotide and the pentose sugar of another.\nSpec 2.1.3 (b).',
}), '2.1.3 (b) Phosphodiester');
calc('waters 1000 nucleotides', 1000 - 1, 999);

// ======================= 7 ATP =======================
reg(D.contentSlide({
  title: 'ADP and ATP',
  subtitle: 'Specification 2.1.3 (c)',
  tag: '2.1.3 (c)', caption: 'ATP: adenine + ribose + three phosphate groups',
  draw: (s, p) => {
    [0, 1, 2].forEach(k => { ball(s, 1.3 + k * 0.55, 2.3, 0.22, 'FFF59D', 'F9A825', 1.25); label(s, 1.08 + k * 0.55, 2.19, 0.44, '**P**', { size: 10, h: 0.22 }); if (k) line(s, 1.3 + (k - 1) * 0.55 + 0.22, 2.3, 1.3 + k * 0.55 - 0.22, 2.3, RED, 2.5); });
    line(s, 2.62, 2.3, 2.9, 2.3, C.ink, 1.5);
    pentagon(s, 3.2, 2.32, 0.3, 'F8BBD0', 'AD1457'); label(s, 2.92, 2.2, 0.56, 'ribose', { size: 8, h: 0.22 });
    line(s, 3.5, 2.3, 3.75, 2.3, C.ink, 1.5); box(s, 3.75, 2.05, 1.1, 0.5, BC.A, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 3.75, 2.05, 1.1, '**adenine**', { size: 10, h: 0.5, color: 'FFFFFF' });
    label(s, 1.0, 2.7, 2.0, 'three phosphates', { size: 9, h: 0.22, color: 'F57F17' });
    eqBox(s, 0.85, 3.25, 5.3, 'ATP + H₂O → ADP + Pᵢ + energy', { size: 13 });
    label(s, 0.85, 3.75, 5.3, 'hydrolysis by ATP hydrolase; condensation (ATP synthase) reverses it', { size: 9.5, h: 0.26, color: C.grey });
    cream(s, 0.85, 4.15, 5.3, 1.5, ['**ADP** has two phosphates; **AMP** has one.', 'ATP is an RNA-type nucleotide (ribose) with extra phosphates.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**ATP** (adenosine triphosphate) is a **phosphorylated nucleotide**.',
    'Hydrolysis of the last phosphate releases energy in **small, usable** amounts.',
    'ATP is **soluble** and moves easily; it is **not** stored (made as needed).',
    'Used in active transport, muscle contraction, synthesis and secretion.',
  ],
  worked: { head: 'Exam technique', q: 'Why is ATP described as the universal energy currency?',
    steps: [['All cells', 'use ATP'], ['Small amounts', 'released one step at a time'], ['Easily', 'regenerated from ADP + Pi']], size: 11 },
  workedH: 1.75,
  qc: 'Which sugar is in ATP?',
  notes: 'QUICK CHECK ANSWER: ribose.\nSpec 2.1.3 (c).',
}), '2.1.3 (c) ATP');

// ======================= 8 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Nucleotides and ATP', 'Specification 2.1.3 (a)–(c) • monomer → polymer', { tag: '2.1.3 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Compare the structure of ATP with that of a DNA nucleotide.',
    [['Sugar', 'ribose vs deoxyribose'], ['Base', 'always adenine vs A, T, G or C'], ['Phosphates', 'three vs one'], ['Role', 'energy transfer vs genetic information']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw and label a nucleotide.',
    '**2** Name the bond that joins nucleotides and the reaction that forms it.',
    '**3** Write the equation for the hydrolysis of ATP.',
    '**4** Classify A, T, G, C and U as purines or pyrimidines.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What does the “T” in ATP stand for?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Phosphate – pentose sugar – base. 2) Phosphodiester bond; condensation. 3) ATP + H₂O → ADP + Pi (+ energy). 4) Purines: A, G; pyrimidines: T, C, U.\nQUICK CHECK: tri (three phosphate groups).');
  reg(s, 'Practice: nucleotides');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.3 (a)–(c) • nucleotides and ATP', [
  { q: 'Name the three components of a nucleotide.', marks: 1, ms: 'Phosphate, pentose sugar, nitrogenous base (1).' },
  { q: 'Describe how a phosphodiester bond forms.', marks: 2, ms: 'Condensation reaction (1); between phosphate of one nucleotide and sugar of another (1).' },
  { q: 'Give two features of ATP that make it suitable as an energy source.', marks: 2, ms: 'Any two: releases energy in small amounts; soluble/easily transported; quickly regenerated; one-step hydrolysis (2).' },
  { q: 'Name the sugar in RNA nucleotides.', marks: 1, ms: 'Ribose (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 DNA STRUCTURE =======================
reg(D.contentSlide({
  title: 'The Structure of DNA',
  subtitle: 'Specification 2.1.3 (d)',
  tag: '2.1.3 (d)', caption: 'dashes show hydrogen bonds: 2 for A–T, 3 for G–C',
  draw: (s, p) => {
    ladder(s, 1.4, 1.95, LAD, { w: 0.57 });
    label(s, 0.9, 3.4, 5.2, `sugar–phosphate backbones (brown) run in **opposite directions** (antiparallel)`, { size: 9.5, h: 0.4, align: 'left' });
    table(s, 0.85, 3.95, 5.3, [1.5, 1.8, 2.0], ['pair', 'H bonds', 'types'], [['A–T', '2', 'purine–pyrimidine'], ['G–C', '3', 'purine–pyrimidine']], { size: 10, rowH: 0.38 });
    label(s, 0.85, 5.15, 5.3, `This section has **${hbonds(LAD)}** hydrogen bonds.`, { size: 10, h: 0.3, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Two polynucleotide strands wound into a **double helix**.',
    'Strands are **antiparallel**: one runs 5′→3′, the other 3′→5′.',
    '**Complementary base pairing**: A with T, G with C, held by **hydrogen bonds**.',
    'A purine always pairs with a pyrimidine: constant **width** of the helix.',
  ],
  worked: { head: 'Worked example', q: `Write the complementary strand of 5′-${LAD}-3′.`,
    steps: [['Pair', 'A↔T, G↔C'], ['Strand', `3′-${LADc}-5′`], ['H bonds', `${hbonds(LAD)} (4 A–T × 2 + 4 G–C × 3)`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does DNA with more G–C pairs need a higher temperature to separate?',
  notes: `QUICK CHECK ANSWER: G–C pairs have three hydrogen bonds (A–T have two), so more energy is needed to break them.\nSpec 2.1.3 (d)(i). Complementary strand and H-bond count generated by the checked helpers.`,
}), '2.1.3 (d) DNA structure');

// ======================= 11 BASE PAIRING CALCULATIONS =======================
reg(D.contentSlide({
  title: 'Base Pairing Calculations',
  subtitle: 'Specification 2.1.3 (d)',
  tag: '2.1.3 (d)', caption: 'in double-stranded DNA: %A = %T and %G = %C (Chargaff’s rule)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 0.95, 0.95, 0.95, 0.95], ['sample', '%A', '%T', '%G', '%C'], [['given A = 30%', CH1.A, CH1.T, CH1.G, CH1.C], ['given G = 18%', CH2.A, CH2.T, CH2.G, CH2.C]].map(r => r.map(String)), { size: 10.5, rowH: 0.45 });
    cream(s, 0.85, 3.2, 5.3, 2.45, ['**Method:** paired base has the same %;', 'the other two share what is left equally.', `A = 30% → T = 30%; G + C = 40% → G = C = ${CH1.G}%.`, 'Single-stranded RNA does **not** follow this rule.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Every A pairs with a T and every G with a C.',
    'So in double-stranded DNA, **A = T** and **G = C**.',
    '**A + G = T + C = 50%** (purines = pyrimidines).',
    'More G–C pairs → more **hydrogen bonds** → more stable.',
  ],
  worked: { head: 'Worked example', q: 'A DNA sample is 18% guanine. Find the % of adenine.',
    steps: [['C', '18% (pairs with G)'], ['A + T', '100 − 36 = 64%'], ['A', `${CH2.A}%`]], size: 11 },
  workedH: 1.75,
  qc: 'A 10 base-pair section is 60% G–C. How many hydrogen bonds hold it?',
  notes: 'QUICK CHECK ANSWER: 6 G–C × 3 + 4 A–T × 2 = 26.\nSpec 2.1.3 (d)(i). Percentages from a checked Chargaff helper.',
}), '2.1.3 Base pairing calcs');

// ======================= 12 DNA EXTRACTION =======================
reg(D.contentSlide({
  title: 'Purifying DNA by Precipitation',
  subtitle: 'Specification 2.1.3 (d)',
  tag: '2.1.3 (d)', caption: 'extracting DNA from plant tissue (e.g. peas or strawberries)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.4, 2.4, 2.5], ['', 'step', 'reason'], [
      ['1', 'grind tissue with detergent and salt', 'detergent breaks membranes; salt clumps DNA'],
      ['2', 'filter; keep filtrate', 'removes cell debris'],
      ['3', 'add protease', 'digests histones bound to DNA'],
      ['4', 'pour ice-cold ethanol down the side', 'DNA is insoluble in cold ethanol'],
      ['5', 'white strands precipitate at the interface', 'collect on a glass rod'],
    ], { size: 9, rowH: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**Detergent** dissolves the phospholipid membranes (cell and nucleus).',
    '**Salt** neutralises the charge on DNA and helps it clump together.',
    '**Protease** removes proteins (histones) from the DNA.',
    '**Cold ethanol** makes DNA **precipitate** as white strands.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the ethanol ice-cold?',
    steps: [['Cold', 'DNA is less soluble'], ['Also', 'slows enzymes that break DNA'], ['Result', 'more DNA precipitates']], size: 11 },
  workedH: 1.75,
  qc: 'Why is a protease added?',
  notes: 'QUICK CHECK ANSWER: to break down proteins (histones) associated with the DNA so it can be separated.\nSpec 2.1.3 (d)(ii).',
}), '2.1.3 (d) Extraction');

// ======================= 13 REPLICATION =======================
reg(D.contentSlide({
  title: 'Semi-conservative Replication',
  subtitle: 'Specification 2.1.3 (e)',
  tag: '2.1.3 (e)', caption: 'each new molecule: one original strand (dark), one new (red)',
  draw: (s, p) => {
    line(s, 1.0, 2.55, 2.4, 2.55, '4E342E', 3.5); line(s, 1.0, 2.85, 2.4, 2.85, '4E342E', 3.5);
    for (let k = 0; k < 6; k++) line(s, 1.1 + k * 0.23, 2.58, 1.1 + k * 0.23, 2.82, C.grey, 1);
    line(s, 2.4, 2.55, 4.6, 1.85, '4E342E', 3.5); line(s, 2.4, 2.85, 4.6, 3.55, '4E342E', 3.5);
    line(s, 2.8, 2.65, 4.6, 2.1, RED, 3.5); line(s, 2.8, 2.75, 4.6, 3.3, RED, 3.5);
    ellipse(s, 2.45, 2.7, 0.22, 0.28, 'FFE082', 'FF8F00', 1.5); label(s, 1.85, 3.05, 1.2, '**helicase**', { size: 9.5, h: 0.24, color: 'E65100' });
    ellipse(s, 4.0, 2.28, 0.2, 0.14, 'C5E1A5', '33691E', 1.25); ellipse(s, 4.0, 3.13, 0.2, 0.14, 'C5E1A5', '33691E', 1.25);
    label(s, 4.6, 2.55, 1.6, '**DNA polymerase**', { size: 9.5, h: 0.24, color: '33691E', align: 'left' });
    [[3.4, 1.65], [3.8, 1.55], [3.2, 3.75], [3.7, 3.85]].forEach(([x, y], i) => { const b = 'ATGC'[i]; box(s, x, y, 0.22, 0.18, BC[b], null); });
    label(s, 4.2, 1.5, 1.9, 'free nucleotides', { size: 9, h: 0.24, color: C.grey, align: 'left' });
    cream(s, 0.85, 4.2, 5.3, 1.45, ['**Helicase** breaks hydrogen bonds: the double helix unwinds and unzips.', '**DNA polymerase** joins nucleotides (phosphodiester bonds) to each template.'], 10);
  },
  head: 'Key ideas',
  lines: [
    '**Helicase** unwinds DNA and breaks the **hydrogen bonds** between bases.',
    'Each strand acts as a **template**; free nucleotides pair by **complementary base pairing**.',
    '**DNA polymerase** forms **phosphodiester bonds**, working 5′→3′ on the new strand.',
    '**Semi-conservative:** each new molecule has one **old** and one **new** strand.',
  ],
  worked: { head: 'Exam technique', q: 'Why is accurate replication important?',
    steps: [['Base pairing', 'complementary, so copies are identical'], ['Daughter cells', 'receive the same genetic information'], ['Errors', 'are mutations (6.1.1)']], size: 11 },
  workedH: 1.75,
  qc: 'Which enzyme forms the phosphodiester bonds in replication?',
  notes: 'QUICK CHECK ANSWER: DNA polymerase.\nSpec 2.1.3 (e). Diagram schematic.',
}), '2.1.3 (e) Replication');

// ======================= 14 MESELSON–STAHL =======================
reg(D.contentSlide({
  title: 'Evidence: Meselson and Stahl',
  subtitle: 'Specification 2.1.3 (e)',
  tag: '2.1.3 (e)', caption: 'bacteria moved from ¹⁵N to ¹⁴N; band thickness = fraction of DNA',
  draw: (s, p) => {
    const ys = { light: 2.25, hybrid: 2.8, heavy: 3.35 };
    MS.forEach(([n, f], i) => {
      const x = 1.2 + i * 1.2;
      box(s, x, 1.75, 0.55, 2.0, 'E3F2FD', '90A4AE', { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.25 });
      Object.entries(ys).forEach(([k, y]) => { if (f[k] > 0) box(s, x + 0.03, y - 0.04 * Math.max(1, f[k] * 3), 0.49, 0.08 * Math.max(1, f[k] * 3), '1565C0', null); });
      label(s, x - 0.3, 3.82, 1.15, `**gen ${n}**`, { size: 10, h: 0.24 });
      label(s, x - 0.35, 4.05, 1.25, n === 0 ? 'all heavy' : `${f.hybrid * 100}% hybrid${f.light ? `, ${f.light * 100}% light` : ''}`, { size: 8.5, h: 0.4, color: C.grey });
    });
    Object.entries(ys).forEach(([k, y]) => label(s, 0.2, y - 0.12, 0.95, k, { size: 9, h: 0.24, color: C.grey, align: 'right' }));
    cream(s, 0.85, 4.6, 5.3, 1.05, ['Generation 1: one hybrid band rules out **conservative** replication.', 'Generation 2: hybrid + light rules out **dispersive** replication.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'DNA made with heavy **¹⁵N** is denser than DNA with light **¹⁴N**.',
    'After **one** generation in ¹⁴N: all DNA is **hybrid** (one heavy, one light strand).',
    'After **two**: half hybrid, half light.',
    'Only **semi-conservative** replication predicts these results.',
  ],
  worked: { head: 'Worked example', q: 'What fraction of DNA is hybrid after 3 generations?',
    steps: [['Hybrid molecules', 'always 2 (the original heavy strands)'], ['Total', '2³ = 8'], ['Answer', `2 ÷ 8 = ${MS[3][1].hybrid * 100}%`]], size: 11 },
  workedH: 1.75,
  qc: 'What would conservative replication predict after one generation?',
  notes: `QUICK CHECK ANSWER: two bands: one heavy (original molecule) and one light (new molecule), no hybrid.\nSpec 2.1.3 (e). Band fractions calculated in the build: hybrid = 2 ÷ 2ⁿ.`,
}), '2.1.3 (e) Meselson–Stahl');

// ======================= 15 PRACTICE =======================
{
  const s = D.contentHeader('Practice: DNA and Replication', 'Specification 2.1.3 (d), (e) • pair, count, explain', { tag: '2.1.3 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A DNA molecule is 30% adenine. Calculate the percentages of the other bases, and explain your method.',
    [['T', `${CH1.T}% (A pairs with T)`], ['G + C', `100 − 60 = ${CH1.G + CH1.C}%`], ['G and C', `${CH1.G}% each`], ['Reason', 'complementary base pairing in double-stranded DNA']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the complementary strand of 5′-GGATCC-3′.',
    '**2** How many hydrogen bonds hold the GGATCC section to its partner?',
    '**3** Describe the roles of helicase and DNA polymerase.',
    '**4** Predict the bands after 4 generations in the Meselson–Stahl experiment.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is replication called semi-conservative?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 3′-${complement('GGATCC')}-5′. 2) ${hbonds('GGATCC')}. 3) Helicase unwinds and breaks H bonds; DNA polymerase joins nucleotides into a new strand with phosphodiester bonds. 4) ${meselson(4).hybrid * 100}% hybrid, ${meselson(4).light * 100}% light.\nQUICK CHECK: each new molecule conserves one original strand.`);
  reg(s, 'Practice: DNA');
}
calc('H bonds GGATCC', hbonds('GGATCC'), 16); calc('hybrid gen 4 %', meselson(4).hybrid * 100, 12.5);

// ======================= 16 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.3 (d), (e) • DNA structure and replication', [
  { q: 'Describe the structure of DNA.', marks: 3, ms: 'Double helix of two polynucleotide strands (1); antiparallel (1); complementary base pairs A–T, G–C held by hydrogen bonds (1).' },
  { q: 'A DNA sample contains 22% cytosine. What percentage is adenine?', marks: 1, ms: `${chargaff('C', 22).A}% (1).` },
  { q: 'Explain how the Meselson–Stahl results after one generation support semi-conservative replication.', marks: 2, ms: 'All DNA hybrid / one intermediate band (1); each molecule has one heavy and one light strand (1).' },
]);
reg(R2.s, 'Recap 2');
calc('A from C 22', chargaff('C', 22).A, 28);

// ======================= 17 GENETIC CODE =======================
reg(D.contentSlide({
  title: 'The Genetic Code',
  subtitle: 'Specification 2.1.3 (f)',
  tag: '2.1.3 (f)', caption: 'mRNA codons from the standard genetic code',
  draw: (s, p) => {
    const SHOW = ['AUG', 'UUU', 'UUC', 'GCC', 'GCA', 'UUA', 'CUG', 'GAA', 'UGG', 'UAA', 'UAG', 'UGA'];
    table(s, 0.85, 1.6, 5.3, [1.3, 1.35, 1.3, 1.35], ['codon', 'amino acid', 'codon', 'amino acid'], [0, 1, 2, 3, 4, 5].map(i => [SHOW[2 * i], codon(SHOW[2 * i]), SHOW[2 * i + 1], codon(SHOW[2 * i + 1])]), { size: 10, rowH: 0.42 });
    label(s, 0.85, 4.65, 5.3, `**${4 ** 3}** possible triplets for 20 amino acids: Leu has ${degen('Leu')} codons; Met has ${degen('Met')}; there are ${degen('Stop')} stop codons.`, { size: 10, h: 0.9, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Triplet:** three bases (a **codon**) code for one amino acid; 4² = 16 is too few.',
    '**Degenerate:** most amino acids have more than one codon.',
    '**Non-overlapping:** each base is read once, codon by codon.',
    '**Universal:** the same codons code for the same amino acids in almost all organisms.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why the code must be at least a triplet.',
    steps: [['Doublet', '4² = 16 combinations'], ['Needed', '20 amino acids'], ['Triplet', '4³ = 64: enough (degenerate)']], size: 11 },
  workedH: 1.75,
  qc: 'What is the start codon and which amino acid does it code for?',
  notes: 'QUICK CHECK ANSWER: AUG, methionine.\nSpec 2.1.3 (f). Codon meanings and counts generated from the complete 64-codon table in bio_common.js.',
}), '2.1.3 (f) Genetic code');

// ======================= 18 TRANSCRIPTION =======================
reg(D.contentSlide({
  title: 'Transcription',
  subtitle: 'Specification 2.1.3 (g)',
  tag: '2.1.3 (g)', caption: 'RNA polymerase makes mRNA complementary to the template strand',
  draw: (s, p) => {
    const row = (y, seq, lab, dir) => { label(s, 0.85, y, 1.25, lab, { size: 9, h: 0.38, align: 'left', color: C.grey }); seq.split('').forEach((b, i) => { box(s, 2.1 + i * 0.22, y, 0.2, 0.38, BC[b], null); label(s, 2.1 + i * 0.22, y, 0.2, `**${b}**`, { size: 8.5, h: 0.38, color: 'FFFFFF' }); }); label(s, 2.1 + seq.length * 0.22 + 0.05, y, 0.6, dir, { size: 9, h: 0.38, color: C.grey, align: 'left' }); };
    row(1.75, CODING, 'coding 5′→3′', '3′');
    row(2.25, TEMPLATE, 'template 3′→5′', '5′');
    row(3.05, MRNA, 'mRNA 5′→3′', '3′');
    ellipse(s, 3.9, 2.85, 1.0, 0.18, null, '6A1B9A', 1.5); label(s, 4.95, 2.6, 1.3, '**RNA polymerase**', { size: 9, h: 0.24, color: '6A1B9A', align: 'left' });
    cream(s, 0.85, 3.7, 5.3, 1.95, ['DNA unwinds; hydrogen bonds break over the gene.', '**RNA polymerase** joins free RNA nucleotides complementary to the **template**.', 'mRNA has the **coding** strand sequence with **U** instead of **T**.', 'mRNA leaves the nucleus through a **nuclear pore**.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'Only **one strand** (the template) is copied.',
    'Pairs: A→U, T→A, G→C, C→G.',
    'Transcription happens in the **nucleus**.',
    'The mRNA is a mobile, single-stranded copy of the gene.',
  ],
  worked: { head: 'Worked example', q: `Transcribe the template 3′-${sp(TEMPLATE)}-5′.`,
    steps: [['Pair', 'A→U, T→A, G→C, C→G'], ['mRNA', `5′-${sp(MRNA)}-3′`], ['Check', 'same as coding strand with U for T']], size: 10.5 },
  workedH: 1.75,
  qc: 'Name the enzyme that makes mRNA.',
  notes: 'QUICK CHECK ANSWER: RNA polymerase.\nSpec 2.1.3 (g). Template and mRNA generated from the coding strand and asserted to agree.',
}), '2.1.3 (g) Transcription');

// ======================= 19 TRANSLATION =======================
reg(D.contentSlide({
  title: 'Translation',
  subtitle: 'Specification 2.1.3 (g)',
  tag: '2.1.3 (g)', caption: 'ribosome reads mRNA codon by codon; tRNA brings the matching amino acid',
  draw: (s, p) => {
    const cs = codons(MRNA);
    cs.forEach((c, i) => {
      const x = 1.0 + i * 0.85;
      box(s, x, 3.1, 0.8, 0.38, 'E0F7FA', '00838F', { lw: 1 }); label(s, x, 3.1, 0.8, `**${c}**`, { size: 10, h: 0.38, color: '006064' });
      label(s, x, 3.5, 0.8, ANTI[i], { size: 8.5, h: 0.22, color: C.grey });
      if (PEP[i] !== 'Stop') { ball(s, x + 0.4, 2.35, 0.24, 'C5CAE9', '303F9F', 1.25); label(s, x + 0.16, 2.24, 0.48, `**${PEP[i]}**`, { size: 8.5, h: 0.22 }); if (i) line(s, x - 0.21, 2.35, x + 0.16, 2.35, RED, 2.5); }
      else label(s, x, 2.25, 0.8, '**STOP**', { size: 9, h: 0.24, color: RED });
    });
    box(s, 0.95, 2.85, 1.8, 0.95, null, '5D4037', { shape: SH.ROUNDED_RECTANGLE, r: 0.3, lw: 2 });
    label(s, 0.95, 3.8, 1.8, '**ribosome**', { size: 9, h: 0.24, color: '5D4037' });
    label(s, 3.0, 3.75, 3.1, 'tRNA anticodons (grey) pair with codons', { size: 9, h: 0.24, color: C.grey, align: 'left' });
    label(s, 3.0, 1.85, 3.1, 'polypeptide; peptide bonds in red', { size: 9, h: 0.24, color: RED, align: 'left' });
    cream(s, 0.85, 4.2, 5.3, 1.45, [`mRNA 5′-${sp(MRNA)}-3′ → **${PEP.filter(a => a !== 'Stop').join('–')}**`, 'Translation stops at a **stop codon** (UAA, UAG, UGA).'], 10);
  },
  head: 'Key ideas',
  lines: [
    'mRNA attaches to a **ribosome** (rRNA + protein) in the cytoplasm or on rough ER.',
    'Each **tRNA** has an **anticodon** and carries a specific **amino acid**.',
    'Anticodon pairs with the codon; adjacent amino acids join by **peptide bonds** (uses ATP).',
    'The ribosome moves along one codon at a time until a **stop codon**.',
  ],
  worked: { head: 'Worked example', q: 'Give the anticodon of the tRNA for the codon GCC.',
    steps: [['Pair', 'G↔C, C↔G'], ['Anticodon', anticodon('GCC')], ['Carries', codon('GCC')]], size: 11 },
  workedH: 1.75,
  qc: 'What is the role of tRNA?',
  notes: `QUICK CHECK ANSWER: carries a specific amino acid to the ribosome and pairs its anticodon with the mRNA codon.\nSpec 2.1.3 (g). Polypeptide ${PEP.join('–')} generated from the standard genetic code.`,
}), '2.1.3 (g) Translation');

// ======================= 20 PRACTICE: DECODING =======================
{
  const s = D.contentHeader('Practice: Decoding Genes', 'Specification 2.1.3 (f), (g) • template → mRNA → amino acids', { tag: '2.1.3 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A template strand reads 3′-${sp(P1)}-5′. Give the mRNA and the amino acid sequence.`,
    [['mRNA', `5′-${sp(P1m)}-3′`], ['Codons', codons(P1m).join(', ')], ['Amino acids', P1p.join(', ')], ['Polypeptide', `${P1p.filter(a => a !== 'Stop').join('–')} (stops at ${codons(P1m)[3]})`]], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Transcribe and translate the template 3′-${sp(FQT)}-5′.`,
    '**2** Give the tRNA anticodons for your mRNA codons.',
    '**3** How many bases code for a polypeptide of 300 amino acids (include a stop codon)?',
    '**4** Explain what “degenerate” means, using leucine as an example.',
  ], { size: 13, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Where in the cell does translation happen?');
  D.notes(s, `YOUR TURN ANSWERS: 1) mRNA 5′-${sp(FQm)}-3′; ${FQp.join(', ')}. 2) ${codons(FQm).map(anticodon).join(', ')}. 3) 300 × 3 + 3 = 903. 4) More than one codon for an amino acid: leucine has ${degen('Leu')} codons.\nQUICK CHECK: at ribosomes in the cytoplasm or on the rough ER.`);
  reg(s, 'Practice: decoding');
}

// ======================= 21 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.3 (f), (g) • the code and protein synthesis', [
  { q: 'State two features of the genetic code.', marks: 2, ms: 'Any two: triplet; degenerate; non-overlapping; universal (2).' },
  { q: `Give the mRNA transcribed from the template 3′-${sp(P1)}-5′.`, marks: 1, ms: `5′-${sp(P1m)}-3′ (1).` },
  { q: 'Describe the role of RNA polymerase in transcription.', marks: 1, ms: 'Joins free RNA nucleotides complementary to the template strand (1).' },
  { q: 'Describe how tRNA molecules ensure the correct amino acid sequence.', marks: 2, ms: 'Each tRNA carries a specific amino acid (1); its anticodon pairs with the complementary codon (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 22 KEY WORDS =======================
reg(D.keyWords([
  ['Nucleotide', 'Phosphate + pentose + base.'],
  ['Phosphodiester bond', 'Sugar–phosphate link.'],
  ['ATP', 'Adenine, ribose, 3 phosphates.'],
  ['Purine / pyrimidine', 'A, G (2 rings) / C, T, U (1 ring).'],
  ['Antiparallel', 'Strands run 5′→3′ and 3′→5′.'],
  ['Complementary pairing', 'A–T (2 H bonds), G–C (3).'],
  ['Helicase', 'Unwinds and unzips DNA.'],
  ['DNA polymerase', 'Joins nucleotides into new strand.'],
  ['Semi-conservative', 'One old + one new strand.'],
  ['Codon', 'Three mRNA bases.'],
  ['Degenerate', 'Several codons per amino acid.'],
  ['Universal', 'Same code in almost all organisms.'],
  ['Transcription', 'DNA → mRNA (nucleus).'],
  ['RNA polymerase', 'Makes mRNA from template.'],
  ['Translation', 'mRNA → polypeptide (ribosome).'],
  ['Anticodon', 'tRNA triplet pairing with codon.'],
], { notes: 'Cover-and-recall. mRNA = coding strand with U for T.' }), 'Summary: key words');

// ======================= 23 FULL QUESTION =======================
reg(D.fullQuestion('A gene is copied before cell division and is used to make a polypeptide.', [
  { l: 'a', q: 'Describe the structure of a DNA nucleotide.', marks: 2, ms: 'Phosphate, deoxyribose (1); one of A, T, G, C (1).' },
  { l: 'b', q: 'Describe how DNA is replicated semi-conservatively.', marks: 4, ms: 'Helicase breaks H bonds / unwinds (1); both strands act as templates (1); free nucleotides pair by complementary base pairing (1); DNA polymerase forms phosphodiester bonds; each molecule has one old, one new strand (1).' },
  { l: 'c', q: `The template strand of part of the gene is 3′-${sp(FQT)}-5′. Give the mRNA sequence.`, marks: 1, ms: `5′-${sp(FQm)}-3′ (1).` },
  { l: 'd', q: 'Use the genetic code to give the amino acid sequence.', marks: 2, ms: `${FQp.filter(a => a !== 'Stop').join('–')} (1); stops at ${codons(FQm)[3]} (1).` },
  { l: 'e', q: 'Explain the roles of tRNA and ribosomes in translation.', marks: 2, ms: 'tRNA carries specific amino acid; anticodon pairs with codon (1); ribosome holds mRNA and catalyses peptide bond formation (1).' },
  { l: 'f', q: 'A DNA sample is 22% cytosine. Calculate the percentage of thymine.', marks: 2, ms: `G = 22%, A + T = 56% (1); T = ${chargaff('C', 22).T}% (1).` },
], 13, { subtitle: 'Specification 2.1.3 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 24–25 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give three differences between DNA and RNA.', marks: 3, ms: 'Deoxyribose vs ribose (1); T vs U (1); double vs single stranded / longer vs shorter (1).' },
  { n: '2', q: 'Write the complementary strand of 5′-ATGCGTAC-3′ and count the hydrogen bonds.', marks: 2, ms: `3′-${LADc}-5′ (1); ${hbonds(LAD)} (1).` },
  { n: '3', q: 'Explain why the genetic code must be a triplet code.', marks: 2, ms: '4² = 16 < 20 amino acids (1); 4³ = 64 is enough (1).' },
  { n: '4', q: `Transcribe and translate the template 3′-${sp(P1)}-5′. Give the tRNA anticodons and the number of peptide bonds formed.`, marks: 4, ms: `mRNA 5′-${sp(P1m)}-3′ (1); ${P1p.filter(a => a !== 'Stop').join('–')} (1); anticodons ${codons(P1m).slice(0, 3).map(anticodon).join(', ')} (1); 2 peptide bonds (1).` },
  { n: '5', q: '**Extended response.** Describe how the base sequence of a gene is used to produce a polypeptide. Include transcription and translation and the molecules and organelles involved.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'In the nucleus, DNA unwinds; H bonds break; one strand is the template.',
    'RNA polymerase joins free RNA nucleotides complementary to the template (U pairs with A).',
    'mRNA leaves through a nuclear pore and attaches to a ribosome.',
    'tRNA molecules with complementary anticodons bring specific amino acids.',
    'Peptide bonds form between adjacent amino acids (ATP used); ribosome moves codon by codon.',
    'Translation ends at a stop codon; the polypeptide folds (and is modified in the Golgi).',
  ], 'Level 3 answers describe both stages in order, naming enzymes, molecules and organelles accurately.');
}
D.homework('Answer every question. Label 5′ and 3′ ends.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.3_NucleicAcids.pptx')).then(() => { console.log(SLIDES.join('\n')); });
