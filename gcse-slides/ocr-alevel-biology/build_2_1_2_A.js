// build_2_1_2_A.js — OCR A Level Biology A (H420) 2.1.2 Biological molecules, part A: water, carbohydrates and lipids.
// Hydrogen bonding and the properties of water; elements; monomers, polymers, condensation and hydrolysis; α/β-glucose and ribose;
// glycosidic bonds; starch, glycogen and cellulose; triglycerides (ester bonds), phospholipids and cholesterol.
// Condensation and hydrolysis equations are balanced with the chemistry decks' equation checker.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_2_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, sig } = B;
const CH = require('../ocr-alevel-chemistry/alevel_common'); // eq() checks atoms; parseF for formulae
const { eq, EQ, parseF } = CH;

const DECK = {
  code: '2.1.2',
  title: 'Biological molecules A: water, carbohydrates, lipids',
  subtitle: 'Water, sugars and polysaccharides, triglycerides and phospholipids',
  specRange: '2.1.2 (a)–(j)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Hydrogen bond', 'Condensation', 'Hydrolysis', 'Glycosidic bond', 'Ester bond', 'Phospholipid'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH } = D;
const { whereFits, ball, ellipse, wave, haworth, beads, arcPts } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const nf = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ======================= CHECKS =======================
const AR = { C: 12.0, H: 1.0, O: 16.0, N: 14.0, P: 31.0 };
const mr = f => Math.round(Object.entries(parseF(f).atoms).reduce((t, [k2, v]) => t + AR[k2] * v, 0) * 10) / 10;
// disaccharides by condensation (all C12H22O11)
eq('maltose', [[2, 'C6H12O6', 'aq']], [[1, 'C12H22O11', 'aq'], [1, 'H2O', 'l']]);
eq('maltose hydrolysis', [[1, 'C12H22O11', 'aq'], [1, 'H2O', 'l']], [[2, 'C6H12O6', 'aq']]);
calc('Mr glucose', mr('C6H12O6'), 180); calc('Mr maltose', mr('C12H22O11'), 342);
const DIS = [['maltose', 'α-glucose + α-glucose', 'α-1,4'], ['sucrose', 'α-glucose + fructose', 'α-1,2'], ['lactose', 'β-galactose + glucose', 'β-1,4']];
// polysaccharide chain of n glucose units: n C6H12O6 − (n − 1) H2O
const chainF = n => ({ C: 6 * n, H: 12 * n - 2 * (n - 1), O: 6 * n - (n - 1) });
assert.deepStrictEqual(chainF(2), parseF('C12H22O11').atoms);
const n500 = chainF(500); calc('waters lost 500 units', 500 - 1, 499); calc('C in 500-unit chain', n500.C, 3000);
// triglyceride by esterification: glycerol + 3 stearic acid
eq('triglyceride', [[1, 'C3H8O3', 'l'], [3, 'C18H36O2', 's']], [[1, 'C57H110O6', 's'], [3, 'H2O', 'l']]);
calc('Mr triglyceride', mr('C57H110O6'), 890);
calc('Mr stearic', mr('C18H36O2'), 284); calc('Mr oleic', mr('C18H34O2'), 282);
assert.strictEqual(parseF('C18H36O2').atoms.H - parseF('C18H34O2').atoms.H, 2); // one C=C removes 2 H
// H:O ratios: lipids have far less oxygen
const HO = f => { const a = parseF(f).atoms; return a.H / a.O; };
calc('H:O glucose', HO('C6H12O6'), 2); calc('H:O triglyceride', sig(HO('C57H110O6')), 18.3);
// energy content (typical values)
const KJ = { lipid: 37, carb: 17 }; calc('energy ratio lipid:carb', sig(KJ.lipid / KJ.carb, 2), 2.2);
calc('energy 10 g lipid', 10 * KJ.lipid, 370); calc('mass carb for 370 kJ', sig(370 / KJ.carb, 3), 21.8);
// water
const SHC = 4.2, LHV = 2260; // J g⁻¹ °C⁻¹, J g⁻¹
calc('heat 1 kg by 10 C (kJ)', 1000 * SHC * 10 / 1000, 42);
calc('sweat 100 g (kJ)', 100 * LHV / 1000, 226);
calc('temp rise 2000 kJ in 60 kg water', sig(2000000 / (60000 * SHC), 3), 7.94);
// elements
const EL = [['carbohydrates', 'C, H, O'], ['lipids', 'C, H, O (phospholipids also P)'], ['proteins', 'C, H, O, N, S'], ['nucleic acids', 'C, H, O, N, P']];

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
const RED = 'C62828', BLUE = '1565C0';
// water molecule: O with two H at 104.5°, rotated by ang (degrees)
function water(s, cx, cy, ang, o = {}) {
  const r = 0.16, L = 0.27, a = ang * Math.PI / 180, hs = [];
  [-52.25, 52.25].forEach(d => { const t = a + d * Math.PI / 180, hx = cx + L * Math.sin(t), hy = cy + L * Math.cos(t); line(s, cx, cy, hx, hy, C.ink, 1.5); hs.push([hx, hy]); });
  hs.forEach(([hx, hy]) => ball(s, hx, hy, 0.085, 'FFFFFF', C.ink, 1));
  ball(s, cx, cy, r, 'EF9A9A', RED, 1.25);
  if (o.charges) { label(s, cx - 0.2, cy - 0.11, 0.4, '**δ−**', { size: 8.5, h: 0.22, color: RED }); hs.forEach(([hx, hy]) => label(s, hx - 0.15, hy + (hy > cy ? 0.06 : -0.27), 0.3, 'δ+', { size: 8, h: 0.2, color: BLUE })); }
  return hs;
}
function hbonds(s) {
  const c = [3.0, 3.1], hs = water(s, c[0], c[1], 0, { charges: true });
  // bottom neighbours: O faces a central H (H pointing away); top neighbours: one H points at the central O
  const bot = [[2.3, 4.05], [3.7, 4.05]];
  bot.forEach(([x, y], i) => { water(s, x, y, i ? -25 : 25); line(s, hs[i][0], hs[i][1], x, y - 0.16, BLUE, 1.25, { dash: 'dash' }); });
  const top = [[1.95, 2.2], [4.05, 2.2]];
  top.forEach(([x, y]) => {
    const ang = Math.atan2(c[0] - x, c[1] - y) * 180 / Math.PI, h2 = water(s, x, y, ang + (x < c[0] ? 52.25 : -52.25));
    const near = h2.reduce((m, h) => (Math.hypot(h[0] - c[0], h[1] - c[1]) < Math.hypot(m[0] - c[0], m[1] - c[1]) ? h : m));
    const L = Math.hypot(c[0] - near[0], c[1] - near[1]), ex = c[0] - (c[0] - near[0]) / L * 0.17, ey = c[1] - (c[1] - near[1]) / L * 0.17;
    line(s, near[0], near[1], ex, ey, BLUE, 1.25, { dash: 'dash' });
  });
  label(s, 3.4, 4.4, 2.2, '- - - hydrogen bond', { size: 10, h: 0.26, color: BLUE, align: 'left' });
}
function triglyceride(s, x, y) {
  box(s, x, y, 0.75, 1.5, 'FFF3E0', 'E65100', { lw: 1.5 });
  label(s, x - 0.05, y + 0.55, 0.85, '**glycerol**', { size: 9.5, h: 0.4, color: 'E65100' });
  [0.25, 0.75, 1.25].forEach((dy, i) => {
    const yy = y + dy; box(s, x + 0.78, yy - 0.14, 0.42, 0.28, 'FFCDD2', RED, { lw: 1 });
    label(s, x + 0.78, yy - 0.14, 0.42, '**ester**', { size: 7.5, h: 0.28, color: RED });
    let px = x + 1.2, py = yy; for (let k = 0; k < 10; k++) { const nx = px + 0.26, ny = yy + (k % 2 ? -0.08 : 0.08); line(s, px, py, nx, ny, '5D4037', 1.5); px = nx; py = ny; }
  });
  label(s, x + 1.4, y + 1.6, 2.6, '**3 fatty acid chains (hydrophobic)**', { size: 9.5, h: 0.26, color: '5D4037' });
}
function phospholipid(s, x, y, o = {}) {
  ball(s, x, y, 0.16, 'B3E5FC', BLUE, 1.5);
  [-0.06, 0.06].forEach(dx => wave(s, x + dx, y + 0.16, x + dx + 0.001, 0, 1, '5D4037', 1.5));
  [-0.06, 0.06].forEach(dx => { let px = x + dx, py = y + 0.16; for (let k = 0; k < 6; k++) { const ny = py + 0.12, nx = x + dx + (k % 2 ? 0.035 : -0.035) * (o.flip ? -1 : 1); line(s, px, py, nx, ny, '5D4037', 1.25); px = nx; py = ny; } });
}
function bilayer(s, x0, y0, n) {
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.36; phospholipid(s, x, y0); }
  for (let i = 0; i < n; i++) { const x = x0 + i * 0.36; ball(s, x, y0 + 1.75, 0.16, 'B3E5FC', BLUE, 1.5); [-0.06, 0.06].forEach(dx => { let px = x + dx, py = y0 + 1.59; for (let k = 0; k < 6; k++) { const ny = py - 0.12, nx = x + dx + (k % 2 ? 0.035 : -0.035); line(s, px, py, nx, ny, '5D4037', 1.25); px = nx; py = ny; } }); }
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Biological molecules A: water, carbohydrates, lipids',
  titleSize: 24,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology` },
    { icon: 'H₂O', text: 'Hydrogen bonding in water; glucose, glycosidic bonds and polysaccharides; triglycerides, phospholipids, cholesterol' },
    { icon: '✓', text: 'Condensation and hydrolysis equations balanced; water, energy and Mr calculations checked in the build script' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.2 Biological molecules (part A): (a) hydrogen bonding and the properties and roles of water; (b) monomers and polymers; condensation and hydrolysis; (c) elements in biological molecules; (d) α- and β-glucose ring structures; (e) ribose as a pentose; (f) glycosidic bonds in disaccharides and polysaccharides; (g) amylose, amylopectin, glycogen and cellulose: structure and function; (h) triglycerides and phospholipids; (i) ester bonds; (j) structure, properties and functions of triglycerides, phospholipids and cholesterol. Part B: proteins, inorganic ions and tests. Letters from memory: see SPEC_2_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.2 (a)', text: 'Explain **hydrogen bonding** in water and its roles.' },
  { code: '2.1.2 (b)', text: 'Describe **condensation** and **hydrolysis**.' },
  { code: '2.1.2 (c)', text: 'Recall the **elements** in each type of molecule.' },
  { code: '2.1.2 (d)', text: 'Draw **α-** and **β-glucose**; recognise **ribose**.' },
  { code: '2.1.2 (f)', text: 'Form and break **glycosidic bonds**.' },
  { code: '2.1.2 (g)', text: 'Relate **starch, glycogen, cellulose** to function.' },
  { code: '2.1.2 (h)', text: 'Describe **triglycerides** and **ester bonds**.' },
  { code: '2.1.2 (j)', text: 'Explain **phospholipids** and **cholesterol**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.2 (a)–(j), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.2', [
  'Builds on GCSE **digestion** and **food molecules**; uses chemistry ideas of bonding.',
  'Part B: **proteins**, inorganic ions and **food tests**.',
  'Phospholipids return in **membranes** (2.1.5); glucose in **respiration** (5.2.2).',
  'Exam errors: α vs β OH position on **carbon 1**; “**hydrolysis** uses water”, condensation **releases** it.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'GCSE • digestion', q: 'Name the enzyme that digests starch and the product.' },
  { from: 'GCSE • chemistry', q: 'What is a polymer?' },
  { from: 'GCSE • chemistry', q: 'Which is more electronegative: O or H?' },
  { from: '2.1.1 • cells', q: 'Which organelle stores starch in plant cells?' },
  { from: 'GCSE • food', q: 'Name the two products of digesting lipids.' },
  { from: 'GCSE • cells', q: 'What is the plant cell wall made of?' },
], { subtitle: 'Recall from GCSE and 2.1.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Amylase; maltose (sugars).\n2. A long molecule made of many repeating monomers.\n3. Oxygen.\n4. Amyloplasts / chloroplasts (starch grains).\n5. Fatty acids and glycerol.\n6. Cellulose.' }), 'Retrieval starter');

// ======================= 5 MONOMERS, POLYMERS =======================
reg(D.contentSlide({
  title: 'Monomers, Polymers and Elements',
  subtitle: 'Specification 2.1.2 (b), (c)',
  tag: '2.1.2 (b)', caption: 'condensation joins monomers and releases water; hydrolysis uses water to split them',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 3.7], ['molecule', 'elements'], EL, { size: 10.5, rowH: 0.42 });
    eqBox(s, 0.85, 3.85, 5.3, EQ['maltose'], { size: 12 });
    label(s, 0.85, 4.35, 5.3, 'condensation (forms glycosidic bond) →', { size: 9.5, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 4.75, 5.3, EQ['maltose hydrolysis'], { size: 12 });
    label(s, 0.85, 5.25, 5.3, 'hydrolysis (breaks the bond) →', { size: 9.5, h: 0.24, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Monomer:** small unit; **polymer:** many monomers joined.',
    '**Condensation:** a bond forms between monomers and **water is released**.',
    '**Hydrolysis:** a bond is broken **using water**.',
    'Monomers: glucose (carbohydrates), amino acids (proteins), nucleotides (nucleic acids).',
  ],
  worked: { head: 'Worked example', q: 'How many water molecules form when 500 glucose units join in a chain?',
    steps: [['Bonds', '500 − 1 = 499'], ['One water per bond', '499 H₂O'], ['Answer', '499']], size: 11 },
  workedH: 1.75,
  qc: 'Which element is found in proteins but not in carbohydrates or lipids?',
  notes: `QUICK CHECK ANSWER: nitrogen (and sulfur).\nSpec 2.1.2 (b), (c). Equations balanced by the equation checker; chain formula n C₆H₁₂O₆ − (n − 1) H₂O asserted.`,
}), '2.1.2 (b) Monomers');

// ======================= 6 WATER: HYDROGEN BONDS =======================
reg(D.contentSlide({
  title: 'Water: Hydrogen Bonding',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'water is polar: δ+ hydrogen of one molecule is attracted to the δ− oxygen of another',
  draw: (s, p) => {
    hbonds(s);
    cream(s, 0.85, 4.85, 5.3, 0.8, ['Each molecule can form up to **4** hydrogen bonds.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'O is more **electronegative** than H: electrons are pulled towards O.',
    'So O is **δ−** and each H is **δ+**: water is a **polar** molecule.',
    '**Hydrogen bonds** form between δ+ H and δ− O of neighbouring molecules.',
    'Individually weak, but **many** together give water its special properties.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why water is a good solvent for ions.',
    steps: [['Polar', 'δ+ and δ− ends'], ['Ions', 'attracted to oppositely charged ends'], ['Answer', 'water molecules surround and separate ions']], size: 11 },
  workedH: 1.75,
  qc: 'Why can non-polar lipids not dissolve in water?',
  notes: 'QUICK CHECK ANSWER: they have no charges or δ+/δ− regions to attract water, so water molecules hydrogen-bond to each other instead.\nSpec 2.1.2 (a). Diagram schematic (104.5° bond angle).',
}), '2.1.2 (a) Hydrogen bonds');

// ======================= 7 PROPERTIES OF WATER =======================
reg(D.contentSlide({
  title: 'Properties and Roles of Water',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'each property links back to hydrogen bonding',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 1.7, 2.0], ['property', 'cause', 'role'], [
      ['solvent', 'polar', 'transport in blood, xylem; reactions'],
      ['high SHC', 'H bonds absorb energy', 'stable temperature: habitat, coolant'],
      ['high latent heat', 'H bonds must break', 'cooling by sweating, transpiration'],
      ['cohesion', 'H bonds between molecules', 'water columns in xylem; surface tension'],
      ['ice less dense', 'H bonds hold open lattice', 'ice floats: insulates water below'],
    ], { size: 9, rowH: 0.56 });
  },
  head: 'Key ideas',
  lines: [
    `**Specific heat capacity** ${SHC} J g⁻¹ °C⁻¹: lots of energy for a small temperature rise.`,
    `**Latent heat of vaporisation** ${nf(LHV)} J g⁻¹: evaporation removes much heat.`,
    '**Cohesion** (water–water) and **adhesion** (water–surfaces) help water move up xylem.',
    'Water is a **reactant** in hydrolysis and photosynthesis.',
  ],
  worked: { head: 'Worked example', q: '100 g of sweat evaporates. How much heat is removed?',
    steps: [['Energy', `100 g × ${nf(LHV)} J g⁻¹`], ['= ', `${nf(100 * LHV)} J`], ['Answer', `${100 * LHV / 1000} kJ`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is a large lake a stable habitat?',
  notes: `QUICK CHECK ANSWER: high specific heat capacity: its temperature changes very little; ice floats and insulates the water below.\nSpec 2.1.2 (a). Heating 1 kg of water by 10 °C needs ${1000 * SHC * 10 / 1000} kJ (calculated).`,
}), '2.1.2 (a) Properties');

// ======================= 8 PRACTICE: WATER =======================
{
  const s = D.contentHeader('Practice: Water', 'Specification 2.1.2 (a) • property → hydrogen bonds → role', { tag: '2.1.2 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain how the properties of water help to keep a mammal’s body temperature stable.',
    [['High SHC', 'body water absorbs heat with little temperature change'], ['Cause', 'energy used to break H bonds'], ['Latent heat', 'evaporating sweat removes much heat'], ['Calculation', `1 kg water warmed 10 °C needs ${1000 * SHC * 10 / 1000} kJ`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw two water molecules showing a hydrogen bond and partial charges.',
    '**2** Explain why ice floats and why this matters for aquatic organisms.',
    '**3** How does cohesion help water move up a plant?',
    '**4** A 60 kg person (all water) absorbs 2000 kJ. Temperature rise?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the difference between cohesion and adhesion?');
  D.notes(s, `YOUR TURN ANSWERS: 1) δ− O, δ+ H; dashed H bond from H of one to O of the other. 2) H bonds hold molecules in an open lattice: ice less dense; floating ice insulates the water beneath so it does not freeze. 3) H bonds between molecules pull water up as a continuous column (transpiration stream). 4) 2 000 000 J ÷ (60 000 g × ${SHC}) = ${sig(2000000 / (60000 * SHC), 3)} °C.\nQUICK CHECK: cohesion: water attracted to water; adhesion: water attracted to other surfaces.`);
  reg(s, 'Practice: water');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.2 (a)–(c) • water and monomers', [
  { q: 'Explain how hydrogen bonds form between water molecules.', marks: 2, ms: 'Water is polar: O δ−, H δ+ (1); attraction between δ+ H and δ− O of another molecule (1).' },
  { q: 'Explain why water is a good coolant.', marks: 2, ms: 'High latent heat of vaporisation (1); much energy needed to break H bonds, so evaporation removes heat (1).' },
  { q: 'Define hydrolysis.', marks: 1, ms: 'Breaking a bond using a water molecule (1).' },
  { q: 'Name the elements found in nucleic acids.', marks: 1, ms: 'C, H, O, N, P (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 GLUCOSE =======================
reg(D.contentSlide({
  title: 'Glucose and Ribose',
  subtitle: 'Specification 2.1.2 (d), (e)',
  tag: '2.1.2 (d)', caption: 'α-glucose (left) and β-glucose (right): only carbon 1 differs; ribose (bottom) is a pentose',
  draw: (s, p) => {
    haworth(s, 1.95, 2.35, 'alpha', { k: 1, numbers: true });
    label(s, 1.0, 3.2, 1.9, '**α-glucose**: OH **below** C1', { size: 10, h: 0.26 });
    haworth(s, 4.75, 2.35, 'beta', { k: 1, numbers: true });
    label(s, 3.8, 3.2, 1.9, '**β-glucose**: OH **above** C1', { size: 10, h: 0.26 });
    haworth(s, 2.2, 4.45, 'ribose', { k: 0.9 });
    label(s, 3.2, 4.25, 2.9, '**ribose** C₅H₁₀O₅: pentose sugar in RNA and ATP', { size: 10, h: 0.5, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Glucose C₆H₁₂O₆ is a **hexose** (6-carbon) **monosaccharide**.',
    '**α** and **β** are **isomers**: the OH on **carbon 1** is below (α) or above (β) the ring.',
    'Glucose is **soluble** (polar OH groups) and is the main **respiratory substrate**.',
    '**Ribose** is a **pentose** (5 C); deoxyribose lacks one O (in DNA).',
  ],
  worked: { head: 'Exam technique', q: 'How do you tell α- from β-glucose in a diagram?',
    steps: [['Find', 'carbon 1 (right of the ring O)'], ['OH down', 'α-glucose'], ['OH up', 'β-glucose']], size: 11 },
  workedH: 1.75,
  qc: 'What is the molecular formula of ribose?',
  notes: 'QUICK CHECK ANSWER: C₅H₁₀O₅.\nSpec 2.1.2 (d), (e). Haworth projections drawn by a shared helper (front bonds thick).',
}), '2.1.2 (d) Glucose');
assert.deepStrictEqual(parseF('C5H10O5').atoms, { C: 5, H: 10, O: 5 });

// ======================= 11 GLYCOSIDIC BONDS =======================
reg(D.contentSlide({
  title: 'Disaccharides and Glycosidic Bonds',
  subtitle: 'Specification 2.1.2 (f)',
  tag: '2.1.2 (f)', caption: 'maltose: an α-1,4 glycosidic bond formed by condensation of two α-glucose',
  draw: (s, p) => {
    const L = haworth(s, 1.7, 2.3, 'alpha', { k: 0.85, noC1: true, size: 9 }), R = haworth(s, 4.35, 2.3, 'alpha', { k: 0.85, noC4: true, size: 9 });
    const [x1, y1] = L.C1, [x4, y4] = R.C4, mx = (x1 + x4) / 2, my = y1 + 0.35;
    line(s, x1, y1, mx - 0.12, my, C.ink, 1.5); line(s, mx + 0.12, my, x4, y4, C.ink, 1.5);
    ball(s, mx, my, 0.11, 'FFFFFF', 'FFFFFF', 0.5); label(s, mx - 0.15, my - 0.13, 0.3, '**O**', { size: 10, h: 0.26, color: RED });
    label(s, mx - 0.8, my + 0.12, 1.6, '**α-1,4 glycosidic bond**', { size: 9, h: 0.24, color: RED });
    table(s, 0.85, 3.75, 5.3, [1.3, 2.4, 1.6], ['disaccharide', 'monomers', 'bond'], DIS, { size: 10, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    'A **glycosidic bond** forms between two monosaccharides by **condensation**.',
    'In maltose, C1 of one α-glucose bonds to C4 of the next: **α-1,4**.',
    'Disaccharides are **hydrolysed** back to monosaccharides (by enzymes or acid).',
    `All three disaccharides are C₁₂H₂₂O₁₁ (Mr ${mr('C12H22O11')}).`,
  ],
  worked: { head: 'Worked example', q: 'Write the equation for forming maltose.',
    steps: [['Monomers', '2 α-glucose'], ['Equation', EQ['maltose']], ['Bond', 'α-1,4 glycosidic']], size: 11 },
  workedH: 1.75,
  qc: 'Which monosaccharides make up sucrose?',
  notes: `QUICK CHECK ANSWER: α-glucose and fructose.\nSpec 2.1.2 (f). Equation balanced; Mr ${mr('C12H22O11')} calculated.`,
}), '2.1.2 (f) Glycosidic bonds');

// ======================= 12 STARCH AND GLYCOGEN =======================
reg(D.contentSlide({
  title: 'Starch and Glycogen',
  subtitle: 'Specification 2.1.2 (g)',
  tag: '2.1.2 (g)', caption: 'schematic chains of α-glucose units: amylose (helix), amylopectin and glycogen (branched)',
  draw: (s, p) => {
    const helix = []; for (let k = 0; k < 14; k++) helix.push([1.1 + k * 0.33, 1.95 + 0.18 * Math.sin(k * 1.1)]);
    beads(s, helix, BLUE); label(s, 0.9, 2.22, 5.2, '**amylose**: unbranched α-1,4 chain, coils into a compact **helix**', { size: 9.5, h: 0.26, align: 'left' });
    const main = []; for (let k = 0; k < 12; k++) main.push([1.1 + k * 0.4, 3.05]); beads(s, main, '2E7D32');
    [2, 7].forEach(i => { const br = [main[i]]; for (let k = 1; k < 3; k++) br.push([main[i][0] + k * 0.3, 3.05 - k * 0.25]); beads(s, br, '2E7D32'); });
    label(s, 0.9, 3.25, 5.2, '**amylopectin**: α-1,4 chain with **α-1,6** branches every ~25 units', { size: 9.5, h: 0.26, align: 'left' });
    const g = []; for (let k = 0; k < 12; k++) g.push([1.1 + k * 0.4, 4.45]); beads(s, g, 'E65100');
    [1, 4, 7, 10].forEach((i, j) => { const br = [g[i]]; for (let k = 1; k < 3; k++) br.push([g[i][0] + k * 0.28, 4.45 + (j % 2 ? 1 : -1) * k * 0.2]); beads(s, br, 'E65100'); });
    label(s, 0.9, 5.12, 5.2, '**glycogen**: like amylopectin but **more** branched', { size: 9.5, h: 0.26, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Starch** (plants) = amylose + amylopectin; **glycogen** (animals, fungi).',
    '**Insoluble:** no osmotic effect on the cell; compact: stores lots in little space.',
    '**Branches** give many ends for enzymes to hydrolyse: **fast release** of glucose.',
    'Glycogen is **more branched**: animals need glucose quickly (more active).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why glycogen suits its role as an energy store in animals.',
    steps: [['Branched', 'many ends: rapid hydrolysis to glucose'], ['Insoluble', 'no effect on water potential'], ['Compact', 'lots stored in a small space']], size: 11 },
  workedH: 1.75,
  qc: 'Which bond forms the branches in amylopectin?',
  notes: 'QUICK CHECK ANSWER: α-1,6 glycosidic bonds.\nSpec 2.1.2 (g). Chains schematic: each bead is one glucose unit.',
}), '2.1.2 (g) Starch, glycogen');

// ======================= 13 CELLULOSE =======================
reg(D.contentSlide({
  title: 'Cellulose',
  subtitle: 'Specification 2.1.2 (g)',
  tag: '2.1.2 (g)', caption: 'straight β-glucose chains linked by hydrogen bonds into microfibrils',
  draw: (s, p) => {
    [2.0, 2.45, 2.9].forEach(y => { const c = []; for (let k = 0; k < 12; k++) c.push([1.1 + k * 0.4, y]); beads(s, c, '2E7D32'); });
    for (let k = 0; k < 12; k += 2) [2.0, 2.45].forEach(y => line(s, 1.1 + k * 0.4, y + 0.08, 1.1 + k * 0.4, y + 0.37, BLUE, 1, { dash: 'dash' }));
    label(s, 0.9, 3.15, 5.2, 'β-1,4 chains; **alternate glucose units flipped 180°**; H bonds between chains (dashed)', { size: 9.5, h: 0.45, align: 'left' });
    table(s, 0.85, 3.75, 5.3, [1.3, 1.3, 1.3, 1.4], ['', 'amylose', 'glycogen', 'cellulose'], [['monomer', 'α-glucose', 'α-glucose', 'β-glucose'], ['bonds', 'α-1,4', 'α-1,4 and 1,6', 'β-1,4'], ['shape', 'helix', 'highly branched', 'straight fibres'], ['role', 'plant store', 'animal store', 'cell walls']], { size: 9, rowH: 0.37 });
  },
  head: 'Key ideas',
  lines: [
    'β-1,4 bonds: every other glucose is **inverted**, so chains are **straight**.',
    'Many **hydrogen bonds** link parallel chains into **microfibrils**, then fibres.',
    'Very high **tensile strength**: cell walls resist bursting when turgid.',
    'Most animals lack the enzyme to hydrolyse β-1,4 bonds.',
  ],
  worked: { head: 'Exam technique', q: 'Explain how the structure of cellulose gives cell walls strength.',
    steps: [['β-glucose', 'alternate units flipped: straight chains'], ['H bonds', 'between many chains: microfibrils'], ['Answer', 'high tensile strength; walls do not burst']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why must alternate β-glucose molecules be inverted to form a chain?',
  notes: 'QUICK CHECK ANSWER: the OH groups on C1 and C4 are on opposite sides of the ring, so one unit must flip for C1 and C4 OH to meet.\nSpec 2.1.2 (g).',
}), '2.1.2 (g) Cellulose');

// ======================= 14 PRACTICE: CARBOHYDRATES =======================
{
  const s = D.contentHeader('Practice: Carbohydrates', 'Specification 2.1.2 (d)–(g) • bond type → shape → function', { tag: '2.1.2 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Compare the structures of amylose and cellulose.',
    [['Monomer', 'α-glucose vs β-glucose'], ['Bonds', 'α-1,4 vs β-1,4 (alternate units inverted)'], ['Shape', 'coiled helix vs straight chains'], ['Linking', 'cellulose chains H-bonded into microfibrils']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the ring structure of β-glucose.',
    '**2** Write the equation for the hydrolysis of maltose.',
    '**3** Name the monomers of lactose.',
    '**4** Explain why starch is a good storage molecule.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many water molecules are released when 10 glucose molecules form a chain?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Hexagonal ring with O; OH above C1. 2) ${EQ['maltose hydrolysis']}. 3) β-galactose and glucose. 4) Insoluble (no osmotic effect); compact (helix); branched amylopectin gives fast hydrolysis; large so stays in cell.\nQUICK CHECK: 9.`);
  reg(s, 'Practice: carbohydrates');
}
calc('waters for 10 units', 10 - 1, 9);

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.2 (d)–(g) • carbohydrates', [
  { q: 'Describe the difference between α-glucose and β-glucose.', marks: 1, ms: 'OH on carbon 1 below the ring in α, above in β (1).' },
  { q: 'Name the bond that joins two monosaccharides and the reaction that forms it.', marks: 2, ms: 'Glycosidic bond (1); condensation (1).' },
  { q: 'Give two ways in which glycogen differs from amylose.', marks: 2, ms: 'Glycogen is branched / has α-1,6 bonds (1); not helical / more compact, more ends (1).' },
  { q: 'Name the monomer of cellulose.', marks: 1, ms: 'β-glucose (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 TRIGLYCERIDES =======================
reg(D.contentSlide({
  title: 'Triglycerides',
  subtitle: 'Specification 2.1.2 (h), (i)',
  tag: '2.1.2 (i)', caption: 'one glycerol joined to three fatty acids by ester bonds (condensation)',
  draw: (s, p) => {
    triglyceride(s, 1.0, 1.75);
    eqBox(s, 0.85, 3.85, 5.3, EQ['triglyceride'], { size: 10, h: 0.5 });
    label(s, 0.85, 4.4, 5.3, 'glycerol + 3 stearic acid → triglyceride + 3 water (esterification)', { size: 9, h: 0.24, color: C.grey });
    table(s, 0.85, 4.75, 5.3, [1.6, 3.7], ['fatty acid', 'feature'], [['saturated', 'no C=C; straight chains pack closely: solid fats'], ['unsaturated', 'C=C causes kinks: liquid oils']], { size: 9.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    'Glycerol (3 OH) reacts with 3 fatty acids: **3 ester bonds**, **3 water** released.',
    '**Esterification** is a condensation; **hydrolysis** breaks ester bonds.',
    `Lipids release about **${KJ.lipid} kJ g⁻¹**, carbohydrates about **${KJ.carb} kJ g⁻¹**.`,
    'Lipids have a much higher ratio of **H to O**: more energy per gram.',
  ],
  worked: { head: 'Worked example', q: 'Compare the H : O ratio in glucose and the triglyceride above.',
    steps: [['Glucose', `12 : 6 = ${HO('C6H12O6')}`], ['Triglyceride', `110 : 6 = ${sig(HO('C57H110O6'))}`], ['So', 'lipids are far less oxidised: more energy']], size: 11 },
  workedH: 1.75,
  qc: 'How many water molecules are produced when one triglyceride forms?',
  notes: `QUICK CHECK ANSWER: three (one per ester bond).\nSpec 2.1.2 (h), (i). Equation balanced; Mr of the triglyceride ${mr('C57H110O6')}; ratios calculated.`,
}), '2.1.2 (i) Triglycerides');

// ======================= 17 PHOSPHOLIPIDS AND CHOLESTEROL =======================
reg(D.contentSlide({
  title: 'Phospholipids and Cholesterol',
  subtitle: 'Specification 2.1.2 (h), (j)',
  tag: '2.1.2 (j)', caption: 'a phospholipid bilayer: hydrophilic heads face water, hydrophobic tails face inwards',
  draw: (s, p) => {
    bilayer(s, 1.2, 2.0, 12);
    label(s, 1.0, 1.55, 5.0, '**aqueous outside**', { size: 9.5, h: 0.24, color: BLUE });
    label(s, 1.0, 4.0, 5.0, '**aqueous inside (cytoplasm)**', { size: 9.5, h: 0.24, color: BLUE });
    cream(s, 0.85, 4.4, 5.3, 1.25, ['Phospholipid: glycerol + **2** fatty acids + **phosphate** group.', '**Cholesterol**: a steroid (4 rings); sits between phospholipids.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'One fatty acid is replaced by a **phosphate**: a **hydrophilic head** and **hydrophobic tails**.',
    'In water they form a **bilayer**: the basis of all **membranes**.',
    '**Cholesterol** regulates membrane **fluidity** and stability.',
    'Cholesterol is used to make **steroid hormones** and **vitamin D**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why phospholipids form a bilayer in water.',
    steps: [['Heads', 'phosphate: polar, attracted to water'], ['Tails', 'non-polar, repelled by water'], ['Answer', 'tails face inwards, heads outwards']], size: 11 },
  workedH: 1.75,
  qc: 'Give one function of triglycerides other than energy storage.',
  notes: 'QUICK CHECK ANSWER: insulation (thermal, electrical in myelin), protection of organs, buoyancy, or a source of metabolic water.\nSpec 2.1.2 (h), (j). Bilayer schematic.',
}), '2.1.2 (j) Phospholipids');

// ======================= 18 PRACTICE: LIPIDS =======================
{
  const s = D.contentHeader('Practice: Lipids', 'Specification 2.1.2 (h)–(j) • structure → property → function', { tag: '2.1.2 (j)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A seed stores 10 g of lipid. What mass of carbohydrate would store the same energy? (lipid ${KJ.lipid}, carbohydrate ${KJ.carb} kJ g⁻¹)`,
    [['Energy', `10 × ${KJ.lipid} = ${10 * KJ.lipid} kJ`], ['Carbohydrate', `${10 * KJ.lipid} ÷ ${KJ.carb}`], ['Answer', `${sig(370 / KJ.carb, 3)} g`], ['So', 'lipid storage saves mass: useful for seeds and animals that move']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw a triglyceride and label the ester bonds.',
    '**2** Explain the difference between saturated and unsaturated fatty acids.',
    '**3** Compare the structure of a triglyceride and a phospholipid.',
    '**4** Give two roles of cholesterol.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What type of reaction breaks ester bonds?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Glycerol with three fatty acids attached by –COO– ester bonds. 2) Saturated: no C=C, maximum H; unsaturated: one or more C=C (oleic acid has 2 fewer H than stearic), chains kinked. 3) Both have glycerol and fatty acids; phospholipid has 2 fatty acids + phosphate head (hydrophilic). 4) Regulates membrane fluidity; makes steroid hormones / vitamin D.\nQUICK CHECK: hydrolysis.`);
  reg(s, 'Practice: lipids');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.2 (h)–(j) • lipids', [
  { q: 'Name the bond that joins a fatty acid to glycerol.', marks: 1, ms: 'Ester bond (1).' },
  { q: 'Explain why triglycerides are good energy stores.', marks: 2, ms: 'High ratio of H to O / many C–H bonds: more energy per gram (1); insoluble so no osmotic effect (1).' },
  { q: 'Describe how a phospholipid differs from a triglyceride.', marks: 2, ms: 'One fatty acid replaced by a phosphate group (1); hydrophilic head and hydrophobic tails (1).' },
  { q: 'State one function of cholesterol in membranes.', marks: 1, ms: 'Regulates fluidity / stability (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Hydrogen bond', 'δ+ H attracted to δ− O.'],
  ['Polar', 'Uneven charge distribution.'],
  ['Specific heat capacity', 'Energy to raise 1 g by 1 °C.'],
  ['Cohesion', 'Water molecules attract each other.'],
  ['Monomer', 'Small repeating unit.'],
  ['Condensation', 'Joins molecules, releases water.'],
  ['Hydrolysis', 'Breaks bonds using water.'],
  ['α / β-glucose', 'OH below / above carbon 1.'],
  ['Glycosidic bond', 'Between monosaccharides.'],
  ['Amylose', 'Unbranched α-1,4 helix.'],
  ['Amylopectin / glycogen', 'Branched α-1,4 and α-1,6.'],
  ['Cellulose', 'β-1,4 chains in microfibrils.'],
  ['Ester bond', 'Fatty acid to glycerol.'],
  ['Triglyceride', 'Glycerol + 3 fatty acids.'],
  ['Phospholipid', 'Hydrophilic head, hydrophobic tails.'],
  ['Cholesterol', 'Steroid; membrane fluidity.'],
], { notes: 'Cover-and-recall. Condensation releases water; hydrolysis uses water.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('Plants store glucose as starch and use cellulose in their cell walls.', [
  { l: 'a', q: 'Draw the structure of α-glucose and state how β-glucose differs.', marks: 2, ms: 'Correct ring with OH below C1 (1); β has OH above C1 (1).' },
  { l: 'b', q: 'Describe how a glycosidic bond forms between two glucose molecules.', marks: 2, ms: 'Condensation reaction (1); between C1 and C4 OH groups, releasing water (1).' },
  { l: 'c', q: 'Explain how the structure of amylopectin makes it suitable for storage.', marks: 3, ms: 'Branched (α-1,6): many ends for rapid hydrolysis (1); insoluble: no osmotic effect (1); compact (1).' },
  { l: 'd', q: 'Explain how the structure of cellulose relates to its function.', marks: 3, ms: 'β-1,4 bonds, alternate units inverted: straight chains (1); H bonds between chains: microfibrils (1); high tensile strength: cell walls (1).' },
  { l: 'e', q: `Seeds often store lipid instead. Calculate the mass of starch storing the same energy as 10 g of lipid (lipid ${KJ.lipid}, starch ${KJ.carb} kJ g⁻¹).`, marks: 2, ms: `${10 * KJ.lipid} kJ (1); ${sig(370 / KJ.carb, 3)} g (1).` },
  { l: 'f', q: 'Name the type of bond broken when lipids are digested.', marks: 1, ms: 'Ester bond (1).' },
], 13, { subtitle: 'Specification 2.1.2 (b), (d)–(i) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain why water is described as a polar molecule.', marks: 2, ms: 'O more electronegative: δ− (1); H δ+ (1).' },
  { n: '2', q: 'Give three properties of water and a biological role for each.', marks: 3, ms: 'Any three property–role pairs, e.g. solvent–transport; high SHC–stable habitat; latent heat–cooling; cohesion–xylem (3).' },
  { n: '3', q: 'Write equations for the formation of maltose and of a triglyceride (glycerol + 3 stearic acid, C₁₈H₃₆O₂).', marks: 2, ms: `${EQ['maltose']} (1); ${EQ['triglyceride']} (1).` },
  { n: '4', q: 'Compare glycogen and cellulose: monomer, bonds, shape and function.', marks: 4, ms: 'α- vs β-glucose (1); α-1,4/1,6 vs β-1,4 (1); branched vs straight fibres (1); energy store vs cell wall strength (1).' },
  { n: '5', q: '**Extended response.** Explain how the structures of triglycerides, phospholipids and cholesterol relate to their functions in organisms.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Triglyceride: glycerol + 3 fatty acids, ester bonds; high H:O ratio, much energy per gram.',
    'Triglycerides insoluble: no osmotic effect; also insulation, protection, buoyancy.',
    'Phospholipid: 2 fatty acids + phosphate; hydrophilic head, hydrophobic tails.',
    'Phospholipids form bilayers in water: the basis of cell membranes.',
    'Cholesterol: steroid with four rings; fits between phospholipids, regulating fluidity.',
    'Cholesterol is used to make steroid hormones and vitamin D.',
  ], 'Level 3 answers link specific structural features to functions for all three lipids.');
}
D.homework('Answer every question. Use correct bond names.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.2A_WaterCarbsLipids.pptx')).then(() => { console.log(SLIDES.join('\n')); });
