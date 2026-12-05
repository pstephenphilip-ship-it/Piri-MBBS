// build_2_2_2_A.js — OCR A Level Chemistry A (H432) 2.2.2 Bonding and structure, part A:
// ionic bonding and giant ionic lattices, covalent (single, multiple, dative) bonding, average bond enthalpy, shapes of molecules and ions.
// House style: ocr_alevel_template.js. Shapes and angles come from an electron-pair count; dot-and-cross diagrams are drawn from bond data.
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_2_2_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, draw } = require('./alevel_common');

const DECK = {
  code: '2.2.2 A',
  title: 'Bonding and shapes',
  subtitle: 'Ionic, covalent and dative bonding, giant ionic lattices, bond enthalpy and the shapes of molecules and ions',
  specRange: '2.2.2 (a)–(f)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Ionic bonding', 'Giant ionic lattice', 'Covalent bond', 'Dative bond', 'Electron-pair repulsion', 'Bond angles'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const rad = d => d * Math.PI / 180;

// ======================= ELECTRON-PAIR REPULSION =======================
const SHAPE = { '2,0': ['linear', '180°'], '3,0': ['trigonal planar', '120°'], '4,0': ['tetrahedral', '109.5°'], '4,1': ['pyramidal', '107°'], '4,2': ['non-linear', '104.5°'], '5,0': ['trigonal bipyramidal', '90° and 120°'], '6,0': ['octahedral', '90°'] };
// central-atom outer electrons V, number of singly bonded atoms n, overall charge q
function vsepr(name, V, n, q = 0) {
  const tot = (V + n - q) / 2; assert(Number.isInteger(tot), name);
  const lp = tot - n, key = `${tot},${lp}`; assert(SHAPE[key], `${name}: no shape for ${key}`);
  return { pairs: tot, bp: n, lp, shape: SHAPE[key][0], angle: SHAPE[key][1] };
}
const SP = {};
const chk = (name, V, n, q, shape, angle) => { const r = vsepr(name, V, n, q); assert.strictEqual(r.shape, shape, name); assert.strictEqual(r.angle, angle, name); SP[name] = r; calc('shape ' + name, 1, 1); return r; };
chk('BeCl2', 2, 2, 0, 'linear', '180°'); chk('BF3', 3, 3, 0, 'trigonal planar', '120°'); chk('CH4', 4, 4, 0, 'tetrahedral', '109.5°');
chk('NH3', 5, 3, 0, 'pyramidal', '107°'); chk('H2O', 6, 2, 0, 'non-linear', '104.5°'); chk('SF6', 6, 6, 0, 'octahedral', '90°');
chk('PCl5', 5, 5, 0, 'trigonal bipyramidal', '90° and 120°'); chk('NH4+', 5, 4, 1, 'tetrahedral', '109.5°'); chk('H3O+', 6, 3, 1, 'pyramidal', '107°');
chk('NH2-', 5, 2, -1, 'non-linear', '104.5°'); chk('PH3', 5, 3, 0, 'pyramidal', '107°'); chk('BCl3', 3, 3, 0, 'trigonal planar', '120°');
chk('H2S', 6, 2, 0, 'non-linear', '104.5°'); chk('SiH4', 4, 4, 0, 'tetrahedral', '109.5°'); chk('PCl4+', 5, 4, 1, 'tetrahedral', '109.5°');
chk('SiCl4', 4, 4, 0, 'tetrahedral', '109.5°'); chk('AlCl4-', 3, 4, -1, 'tetrahedral', '109.5°'); chk('BF4-', 3, 4, -1, 'tetrahedral', '109.5°');
// each lone pair closes the angle by about 2.5°
calc('LP effect 1', 109.5 - 107, 2.5); calc('LP effect 2', 107 - 104.5, 2.5);
// bond enthalpies (typical data-book values, kJ mol⁻¹) and lengths (pm)
const BE = [['C–C', 347, 154], ['C=C', 612, 134], ['C≡C', 838, 120]];
assert(BE[0][1] < BE[1][1] && BE[1][1] < BE[2][1]); assert(BE[0][2] > BE[1][2] && BE[1][2] > BE[2][2]);
calc('BE count', BE.length, 3);
// electrons in ionic dot-and-cross
calc('Cl- outer', 7 + 1, 8); calc('O2- outer', 6 + 2, 8); calc('Mg2+ lost', 2, 2); calc('F- in CaF2', 2, 2);

// ======================= local drawing =======================
function poly(s, pts, fill, edge, lw = 1) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w: Math.max(...xs) - x0 || 0.01, h: Math.max(...ys) - y0 || 0.01, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), { close: true }],
    fill: fill ? { color: fill } : { type: 'none' }, line: edge ? { color: edge, width: lw } : { type: 'none' } });
}
const DOT = C.blue, CROSS = C.red;
const dot = (s, x, y) => ball(s, x, y, 0.035, DOT, DOT);
const cross = (s, x, y) => { line(s, x - 0.04, y - 0.04, x + 0.04, y + 0.04, CROSS, 1.5); line(s, x - 0.04, y + 0.04, x + 0.04, y - 0.04, CROSS, 1.5); };
const mark = (s, x, y, t) => (t === 'x' ? cross(s, x, y) : dot(s, x, y));
// ionic: outer shell circle with up to 8 electrons in 4 pairs; ex = list of 'x'/'o'
function ionDraw(s, cx, cy, sym, ex, charge, r = 0.42) {
  if (ex.length) s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { type: 'none' }, line: { color: '9AA3B0', width: 1 } });
  label(s, cx - 0.3, cy - 0.16, 0.6, `**${sym}**`, { size: 14, h: 0.32, color: C.ink });
  const slots = [90, 0, 270, 180].flatMap(a => [a - 14, a + 14]);
  ex.forEach((t, i) => mark(s, cx + r * Math.cos(rad(slots[i])), cy - r * Math.sin(rad(slots[i])), t));
  const b = r + 0.12;
  [[-1, cx - b], [1, cx + b]].forEach(([k, x]) => { line(s, x, cy - b, x, cy + b, C.ink, 1.5); line(s, x, cy - b, x - k * 0.08, cy - b, C.ink, 1.5); line(s, x, cy + b, x - k * 0.08, cy + b, C.ink, 1.5); });
  label(s, cx + b + 0.02, cy - b - 0.12, 0.5, `**${charge}**`, { size: 12, h: 0.28, align: 'left', color: C.ink });
}
// covalent dot-and-cross (outer electrons only): atoms [sym,x,y]; bonds [i,j,order,'d' for dative from i]; lps [atom, angleDeg, 'x'|'o']
function lewis(s, atoms, bonds, lps, o = {}) {
  atoms.forEach(([sym, x, y]) => label(s, x - 0.25, y - 0.16, 0.5, `**${sym}**`, { size: o.size || 14, h: 0.32, color: C.ink }));
  bonds.forEach(([i, j, ord, kind]) => {
    const [, x1, y1] = atoms[i], [, x2, y2] = atoms[j]; const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, vx = -uy, vy = ux;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    for (let k = 0; k < ord; k++) {
      const off = (k - (ord - 1) / 2) * 0.14;
      const px = mx + vx * off, py = my + vy * off;
      mark(s, px - ux * 0.065, py - uy * 0.065, 'x'); mark(s, px + ux * 0.065, py + uy * 0.065, kind === 'd' ? 'x' : 'o');
    }
    if (kind === 'd') arrow(s, x1 + ux * 0.2 - vx * 0.2, y1 + uy * 0.2 - vy * 0.2, x2 - ux * 0.22 - vx * 0.2, y2 - uy * 0.22 - vy * 0.2, C.green, 1.25);
  });
  lps.forEach(([i, a, t]) => { const [, x, y] = atoms[i], ux = Math.cos(rad(a)), uy = -Math.sin(rad(a)); mark(s, x + ux * 0.27 - uy * 0.06, y + uy * 0.27 + ux * 0.06, t); mark(s, x + ux * 0.27 + uy * 0.06, y + uy * 0.27 - ux * 0.06, t); });
}
// 3D shape drawing
function bondTo(s, cx, cy, a, len, sym, style) {
  const ex = cx + len * Math.cos(rad(a)), ey = cy - len * Math.sin(rad(a));
  if (style === 'wedge') { const vx = -Math.sin(rad(a)) * 0.06, vy = -Math.cos(rad(a)) * 0.06; poly(s, [[cx, cy], [ex + vx, ey + vy], [ex - vx, ey - vy]], C.ink, C.ink); }
  else line(s, cx, cy, ex, ey, C.ink, 2, style === 'dash' ? { dash: 'dash' } : {});
  const lx = cx + (len + 0.17) * Math.cos(rad(a)), ly = cy - (len + 0.17) * Math.sin(rad(a));
  label(s, lx - 0.25, ly - 0.14, 0.5, `**${sym}**`, { size: 11, h: 0.28, color: C.ink });
}
function lone(s, cx, cy, a) {
  const d = 0.3, x = cx + d * Math.cos(rad(a)), y = cy - d * Math.sin(rad(a));
  s.addShape(SH.OVAL, { x: x - 0.17, y: y - 0.09, w: 0.34, h: 0.18, rotate: -a, fill: { color: 'EDE6F7' }, line: { color: C.blue, width: 1 } });
  ball(s, x - 0.05 * Math.sin(rad(a)), y - 0.05 * Math.cos(rad(a)), 0.025, C.blue, C.blue); ball(s, x + 0.05 * Math.sin(rad(a)), y + 0.05 * Math.cos(rad(a)), 0.025, C.blue, C.blue);
}
const SHAPES = {
  linear: { b: [[180, 'line'], [0, 'line']], lp: [] },
  'trigonal planar': { b: [[90, 'line'], [210, 'line'], [330, 'line']], lp: [] },
  tetrahedral: { b: [[90, 'line'], [200, 'line'], [320, 'wedge'], [250, 'dash']], lp: [] },
  pyramidal: { b: [[200, 'line'], [320, 'wedge'], [250, 'dash']], lp: [90] },
  'non-linear': { b: [[215, 'line'], [325, 'line']], lp: [60, 120] },
  octahedral: { b: [[90, 'line'], [270, 'line'], [180, 'line'], [0, 'line'], [35, 'dash'], [215, 'wedge']], lp: [] },
  'trigonal bipyramidal': { b: [[90, 'line'], [270, 'line'], [180, 'line'], [330, 'wedge'], [30, 'dash']], lp: [] },
};
function shapeDraw(s, cx, cy, shape, cen, lig, len = 0.55) {
  const d = SHAPES[shape];
  d.lp.forEach(a => lone(s, cx, cy, a));
  d.b.forEach(([a, st]) => bondTo(s, cx, cy, a, len, lig, st));
  box(s, cx - 0.17, cy - 0.15, 0.34, 0.3, C.panel, null);
  label(s, cx - 0.25, cy - 0.15, 0.5, `**${cen}**`, { size: 12, h: 0.3, color: C.ink });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Bonding and shapes',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'B', text: 'Part B: electronegativity, polarity, intermolecular forces and hydrogen bonding' },
    { icon: '✓', text: 'Every shape and bond angle is worked out from an electron-pair count' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.2.2 Bonding and structure, part A: (a) ionic bonding and dot-and-cross diagrams; (b) giant ionic lattices; (c) properties of ionic compounds; (d) covalent bonding (single, multiple, dative) and average bond enthalpy; (e)–(f) shapes and bond angles from electron-pair repulsion, up to six pairs. Part B covers electronegativity, polarity, intermolecular forces, hydrogen bonding and simple molecular lattices. Letters from memory: see SPEC_2_2_2_A.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.2.2 (a)', text: 'Explain **ionic bonding**; draw ionic **dot-and-cross** diagrams.' },
  { code: '2.2.2 (b)–(c)', text: 'Explain **giant ionic lattices** and their **properties**.' },
  { code: '2.2.2 (d)', text: 'Explain a **covalent bond**; draw dot-and-cross diagrams of molecules.' },
  { code: '2.2.2 (d)', text: 'Draw **multiple** and **dative covalent** bonds.' },
  { code: '2.2.2 (d)', text: 'Use **average bond enthalpy** as a measure of bond strength.' },
  { code: '2.2.2 (e)', text: 'Explain shapes using **electron-pair repulsion**.' },
  { code: '2.2.2 (e)', text: 'Explain how **lone pairs** reduce bond angles.' },
  { code: '2.2.2 (f)', text: 'Predict shapes and angles: **linear** to **octahedral**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.2.2 (a)–(f) (letters from memory). Part B: (g) electronegativity onwards.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.2.2', [
  'Dot-and-cross: show **outer electrons**; use dots and crosses for different atoms.',
  'Shapes: name the shape **and** give the bond angle.',
  'Always explain using **electron pairs repel** and **lone pairs repel more**.',
  'Shapes are needed again in organic chemistry and 5.3 (complex ions).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.1 • configurations', q: 'Write the electron configuration of **Cl** and of **Cl⁻**.' },
  { from: '2.1.2 • ions', q: 'Predict the charges on **Mg** and **O** ions.' },
  { from: 'GCSE • bonding', q: 'What type of bonding is found in **NaCl** and in **H₂O**?' },
  { from: 'GCSE • properties', q: 'Why does NaCl conduct when **molten** but not when **solid**?' },
  { from: 'GCSE • covalent', q: 'How many covalent bonds does **carbon** usually form?' },
  { from: 'GCSE • shapes', q: 'Sketch a **water** molecule.' },
], { subtitle: 'Recall from 2.1.2, 2.2.1 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. 1s² 2s² 2p⁶ 3s² 3p⁵; 1s² 2s² 2p⁶ 3s² 3p⁶.\n2. Mg²⁺, O²⁻.\n3. Ionic; covalent.\n4. Molten: ions are free to move; solid: ions fixed in the lattice.\n5. 4.\n6. A bent (V-shaped) molecule with O in the middle.' }), 'Retrieval starter');

// ======================= 5 IONIC BONDING =======================
reg(D.contentSlide({
  title: 'Ionic Bonding',
  subtitle: 'Specification 2.2.2 (a)',
  tag: '2.2.2 (a)', caption: 'dot-and-cross diagrams: outer shells only; × = electron from the metal, • = from the non-metal',
  draw: (s, p) => {
    label(s, 0.8, 1.5, 5.4, '**sodium chloride, NaCl**', { size: 12, h: 0.3, color: C.blue });
    ionDraw(s, 1.7, 2.6, 'Na', [], '+');
    ionDraw(s, 4.2, 2.6, 'Cl', ['x', 'o', 'o', 'o', 'o', 'o', 'o', 'o'], '−');
    label(s, 0.8, 3.55, 5.4, '**magnesium oxide, MgO**', { size: 12, h: 0.3, color: C.blue });
    ionDraw(s, 1.7, 4.65, 'Mg', [], '2+');
    ionDraw(s, 4.2, 4.65, 'O', ['x', 'o', 'x', 'o', 'o', 'o', 'o', 'o'], '2−');
    label(s, 0.8, 5.45, 2.4, 'outer shell now empty', { size: 9.5, italic: true, color: C.grey, h: 0.25 });
  },
  head: 'Key ideas',
  lines: [
    '**Ionic bonding** is the **electrostatic attraction** between **positive and negative ions**.',
    'Metal atoms **lose** electrons to non-metal atoms; both reach a **noble-gas** configuration.',
    'In a dot-and-cross diagram, put each ion in **square brackets** with its **charge**.',
    'The transferred electron(s) appear as **crosses** in the negative ion.',
  ],
  worked: { head: 'Worked example', q: 'Describe the dot-and-cross diagram for calcium fluoride, CaF₂.',
    steps: [['Calcium', 'loses 2 electrons → [Ca]²⁺'], ['Fluorine', 'each F gains 1 → [F]⁻ with 7 • and 1 ×'], ['Answer', 'one Ca²⁺ and two F⁻ ions']], size: 11 },
  workedH: 1.75,
  qc: 'Why are **two** chloride ions needed in magnesium chloride, MgCl₂?',
  notes: 'QUICK CHECK ANSWER: Mg loses 2 electrons; each Cl can only accept 1, so two Cl⁻ ions balance the 2+ charge.\nSpec 2.2.2 (a): ionic bonding as electrostatic attraction between positive and negative ions, and dot-and-cross diagrams. Electron counts checked.',
}), '2.2.2 (a) Ionic bonding');

// ======================= 6 IONIC LATTICES =======================
reg(D.contentSlide({
  title: 'Giant Ionic Lattices and Their Properties',
  subtitle: 'Specification 2.2.2 (b)–(c)',
  tag: '2.2.2 (b)', caption: 'one layer of the sodium chloride lattice: each ion is surrounded by ions of opposite charge',
  draw: (s, p) => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const na = (r + c) % 2 === 0, x = 1.0 + c * 0.6, y = 1.7 + r * 0.6;
      ball(s, x, y, na ? 0.15 : 0.24, na ? 'F2A65A' : '7E57C2', na ? 'C0692A' : '4A2C8A', 1);
      label(s, x - 0.25, y - 0.12, 0.5, na ? 'Na⁺' : 'Cl⁻', { size: 8.5, bold: true, h: 0.24, color: C.white });
    }
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Melting point', 'high: many strong attractions to overcome'], ['Solubility', 'often soluble in water (polar)'], ['Conducts?', 'solid: no • molten or (aq): yes']];
    s.addTable([[HDR('Property'), HDR('Explanation')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.2, w: 5.5, colW: [1.5, 4.0], rowH: 0.36, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Ionic compounds form a **giant ionic lattice**: oppositely charged ions **strongly attracted in all directions**.',
    '**High melting and boiling points:** a lot of energy is needed to overcome the **strong electrostatic attractions**.',
    '**Electrical conductivity:** **solid** does not conduct (ions fixed); **molten** or **dissolved** does (ions **free to move**).',
    '**Solubility:** many dissolve in **polar** solvents such as water: water molecules attract the ions.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why MgO has a higher melting point than NaCl.',
    steps: [['Charges', 'Mg²⁺ and O²⁻ vs Na⁺ and Cl⁻'], ['Attraction', 'stronger between more highly charged (and smaller) ions'], ['Answer', 'more energy needed to overcome the attractions']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why solid sodium chloride does **not** conduct electricity.',
  notes: 'QUICK CHECK ANSWER: the ions are fixed in the lattice and cannot move; there are no free electrons.\nSpec 2.2.2 (b)–(c). Lattice drawing: one layer only (the real lattice is 3D, each ion has 6 neighbours).',
}), '2.2.2 (b) Ionic lattices');

// ======================= 7 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.2.2 (a)–(c) • ionic bonding', [
  { q: 'What is meant by **ionic bonding**?', marks: 1, ms: 'Electrostatic attraction between oppositely charged ions (1).' },
  { q: 'Describe the dot-and-cross diagram for calcium fluoride, CaF₂ (outer shells only).', marks: 2, ms: '[Ca]²⁺ with no outer electrons shown (1); two [F]⁻ ions, each with 8 outer electrons (7 dots, 1 cross) (1).' },
  { q: 'Explain why sodium chloride has a high melting point.', marks: 2, ms: 'Giant ionic lattice with strong electrostatic attractions between oppositely charged ions (1); a lot of energy is needed to overcome them (1).' },
  { q: 'Explain why sodium chloride conducts electricity when molten.', marks: 1, ms: 'The ions are free to move (and carry charge) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 8 COVALENT BONDING =======================
reg(D.contentSlide({
  title: 'Covalent Bonding',
  subtitle: 'Specification 2.2.2 (d)(i)–(ii)',
  tag: '2.2.2 (d)', caption: 'dot-and-cross diagrams: outer electrons only; × from the central atom, • from the other atoms',
  draw: (s, p) => {
    label(s, 0.8, 1.45, 2.6, '**water, H₂O**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['O', 2.05, 2.45], ['H', 1.25, 2.95], ['H', 2.85, 2.95]], [[0, 1, 1], [0, 2, 1]], [[0, 120, 'x'], [0, 60, 'x']]);
    label(s, 3.55, 1.45, 2.6, '**ammonia, NH₃**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['N', 4.85, 2.45], ['H', 4.05, 2.85], ['H', 5.65, 2.85], ['H', 4.85, 3.3]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]], [[0, 90, 'x']]);
    label(s, 0.8, 3.6, 2.6, '**methane, CH₄**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['C', 2.05, 4.8], ['H', 2.05, 4.15], ['H', 2.05, 5.45], ['H', 1.25, 4.8], ['H', 2.85, 4.8]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], []);
    label(s, 3.55, 3.75, 2.6, '**hydrogen chloride, HCl**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['Cl', 5.15, 4.75], ['H', 4.25, 4.75]], [[0, 1, 1]], [[0, 90, 'x'], [0, 0, 'x'], [0, 270, 'x']]);
  },
  head: 'Key ideas',
  lines: [
    'A **covalent bond** is the **strong electrostatic attraction** between a **shared pair of electrons** and the **nuclei** of the bonded atoms.',
    'Non-metal atoms share electrons so that each reaches a stable (often noble-gas) configuration.',
    '**Lone pairs** are pairs of outer electrons **not** used in bonding.',
    'Some atoms can have **fewer** than 8 (BF₃: 6) or **more** than 8 outer electrons (SF₆: 12).',
  ],
  worked: { head: 'Worked example', q: 'Count the bonding pairs and lone pairs on the central atom.',
    steps: [['H₂O', '2 bonding pairs, 2 lone pairs'], ['NH₃', '3 bonding pairs, 1 lone pair'], ['CH₄', '4 bonding pairs, 0 lone pairs']], size: 11 },
  workedH: 1.75,
  qc: 'How many lone pairs are on the chlorine atom in HCl?',
  notes: 'QUICK CHECK ANSWER: 3.\nSpec 2.2.2 (d)(i)–(ii). Pair counts match the electron-pair calculation in the build script.',
}), '2.2.2 (d) Covalent bonding');

// ======================= 9 MULTIPLE AND DATIVE =======================
reg(D.contentSlide({
  title: 'Multiple and Dative Covalent Bonds',
  subtitle: 'Specification 2.2.2 (d)(ii)',
  tag: '2.2.2 (d)', caption: 'double and triple bonds share 2 and 3 pairs; in a dative bond both electrons come from one atom',
  draw: (s, p) => {
    label(s, 0.8, 1.45, 2.6, '**carbon dioxide, CO₂**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['C', 2.05, 2.25], ['O', 1.1, 2.25], ['O', 3.0, 2.25]], [[0, 1, 2], [0, 2, 2]], [[1, 90, 'o'], [1, 270, 'o'], [2, 90, 'o'], [2, 270, 'o']]);
    label(s, 3.55, 1.45, 2.6, '**nitrogen, N₂**', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['N', 4.4, 2.25], ['N', 5.4, 2.25]], [[0, 1, 3]], [[0, 180, 'x'], [1, 0, 'o']]);
    label(s, 0.8, 3.15, 5.4, '**ammonium ion, NH₄⁺**: N donates its lone pair to H⁺', { size: 11.5, h: 0.3, color: C.blue });
    lewis(s, [['N', 3.0, 4.35], ['H', 3.0, 3.6], ['H', 2.2, 4.35], ['H', 3.0, 5.1], ['H', 3.8, 4.35]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1, 'd']], []);
    line(s, 1.8, 3.45, 1.8, 5.35, C.ink, 1.5); line(s, 4.25, 3.45, 4.25, 5.35, C.ink, 1.5);
    label(s, 4.3, 3.35, 0.5, '**+**', { size: 13, h: 0.3, color: C.ink });
    label(s, 4.4, 4.55, 1.9, 'green arrow = dative bond (both × from N)', { size: 9.5, h: 0.6, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'A **double bond** = **two** shared pairs (O=C=O); a **triple bond** = **three** shared pairs (N≡N).',
    'A **dative covalent** (coordinate) bond is a shared pair in which **both electrons come from one atom**.',
    'It is shown with an **arrow** from the atom donating the lone pair: H₃N→H⁺.',
    'Once formed, a dative bond is **the same** as any other covalent bond: all four N–H bonds in NH₄⁺ are identical.',
  ],
  worked: { head: 'Worked example', q: 'Explain how the oxonium ion, H₃O⁺, forms.',
    steps: [['Donor', 'O in H₂O has two lone pairs'], ['Acceptor', 'H⁺ has an empty orbital'], ['Answer', 'a lone pair on O forms a dative bond to H⁺']], size: 11 },
  workedH: 1.75,
  qc: 'What is the difference between a dative covalent bond and an ordinary covalent bond?',
  notes: 'QUICK CHECK ANSWER: in a dative bond both shared electrons come from the same atom; in an ordinary covalent bond each atom provides one electron. (Once formed they are identical.)\nSpec 2.2.2 (d)(ii): single, multiple and dative covalent bonding.',
}), '2.2.2 (d) Multiple and dative');

// ======================= 10 BOND ENTHALPY =======================
reg(D.contentSlide({
  title: 'Average Bond Enthalpy and Bond Strength',
  subtitle: 'Specification 2.2.2 (d)(iii)',
  tag: '2.2.2 (d)', caption: 'carbon–carbon bonds: typical data-book values',
  draw: (s, p) => {
    const g = { x0: 1.4, y0: 5.1, h: 3.2, max: 900 };
    BE.forEach(([b, e, l], i) => {
      const x = g.x0 + i * 1.6, hh = e / g.max * g.h;
      box(s, x, g.y0 - hh, 1.0, hh, ['C9B8E6', '9E7FD1', '6A3FA0'][i], null);
      label(s, x - 0.2, g.y0 - hh - 0.3, 1.4, `**${e}**`, { size: 12, h: 0.28, color: C.ink });
      label(s, x - 0.2, g.y0 + 0.05, 1.4, `**${b}**`, { size: 13, h: 0.3, color: C.ink });
      label(s, x - 0.2, g.y0 + 0.35, 1.4, `${l} pm`, { size: 10.5, h: 0.26, color: C.grey });
    });
    line(s, 1.2, 5.1, 6.0, 5.1, C.ink, 1.5);
    label(s, 0.8, 1.5, 5.4, 'bond enthalpy (kJ mol⁻¹) • bond length below', { size: 10.5, italic: true, color: C.grey, h: 0.28 });
  },
  head: 'Key ideas',
  lines: [
    '**Average bond enthalpy** = the energy needed to **break one mole** of a type of bond in **gaseous** molecules, averaged over many compounds.',
    'It measures **covalent bond strength**: larger value = stronger bond.',
    'More shared pairs → **more electron density** between the nuclei → **stronger** and **shorter** bond.',
    'Bond enthalpies are used in enthalpy calculations in **3.2.1**.',
  ],
  worked: { head: 'Explain', q: 'Why is C≡C stronger than C=C?',
    steps: [['Pairs', 'three shared pairs vs two'], ['Attraction', 'more electron density attracted to both nuclei'], ['Answer', 'more energy needed to break it (838 vs 612 kJ mol⁻¹)']], size: 11 },
  workedH: 1.75,
  qc: 'Why is it called an **average** bond enthalpy?',
  notes: 'QUICK CHECK ANSWER: the energy of a given bond (e.g. C–H) varies slightly between compounds, so a mean value is used.\nSpec 2.2.2 (d)(iii): average bond enthalpy as a measurement of covalent bond strength. Values are typical data-book values (C≡C sometimes 837); ordering checked in the build script.',
}), '2.2.2 (d) Bond enthalpy');

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.2.2 (d) • covalent and dative bonding', [
  { q: 'What is meant by a **covalent bond**?', marks: 2, ms: 'A shared pair of electrons (1); strong electrostatic attraction between the shared pair and the nuclei of the bonded atoms (1).' },
  { q: 'What is a **dative covalent** bond?', marks: 1, ms: 'A shared pair of electrons where both electrons come from the same atom (1).' },
  { q: 'Which bond in NH₄⁺ is shown as dative, and which atom provides both electrons?', marks: 1, ms: 'One N–H bond (N→H⁺); nitrogen provides both electrons (1).' },
  { q: 'What is meant by **average bond enthalpy**?', marks: 1, ms: 'Energy to break one mole of a bond (in gaseous molecules), averaged over different compounds (1).' },
  { q: 'Explain why a C≡C bond is stronger than a C–C bond.', marks: 1, ms: 'More shared pairs / greater electron density between the nuclei (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 VSEPR PRINCIPLES =======================
reg(D.contentSlide({
  title: 'Electron-Pair Repulsion Theory',
  subtitle: 'Specification 2.2.2 (e)',
  tag: '2.2.2 (e)', caption: 'lone pairs repel more strongly than bonding pairs, so they push the bonds closer together',
  draw: (s, p) => {
    [['CH₄', 'tetrahedral', 'C', 1.25, '109.5°', '4 BP, 0 LP'], ['NH₃', 'pyramidal', 'N', 3.2, '107°', '3 BP, 1 LP'], ['H₂O', 'non-linear', 'O', 5.15, '104.5°', '2 BP, 2 LP']].forEach(([f, sh, cen, cx, a, pr]) => {
      shapeDraw(s, cx, 2.6, sh, cen, 'H', 0.5);
      label(s, cx - 0.9, 3.55, 1.8, `**${f}**`, { size: 12, h: 0.3, color: C.ink });
      label(s, cx - 0.9, 3.85, 1.8, `**${a}**`, { size: 14, h: 0.32, color: C.blue });
      label(s, cx - 0.9, 4.18, 1.8, pr, { size: 10.5, h: 0.28, color: C.grey });
    });
    box(s, 0.75, 4.7, 5.5, 0.95, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.7, 5.3, 'repulsion: **LP–LP > LP–BP > BP–BP**\neach lone pair closes the angle by about **2.5°**', { size: 11.5, h: 0.95 });
  },
  head: 'Rules',
  lines: [
    'Electron pairs around the central atom **repel** each other and move **as far apart as possible**.',
    'Count **all** electron pairs (bonding and lone) to find the **basic arrangement**; name the shape from the **atoms** only.',
    '**Lone pairs** are closer to the central atom, so they **repel more** than bonding pairs.',
    'A **double or triple bond** counts as **one region** of electron density.',
  ],
  worked: { head: 'Method', q: 'Predict the shape of a molecule.',
    steps: [['Count', 'outer electrons of central atom + 1 per bonded atom (± charge) ÷ 2 = pairs'], ['Split', 'bonding pairs and lone pairs'], ['Answer', 'arrangement, then shape and angle']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the bond angle in NH₃ smaller than in CH₄?',
  notes: 'QUICK CHECK ANSWER: NH₃ has a lone pair, which repels more strongly than a bonding pair, pushing the N–H bonds closer (107° vs 109.5°).\nSpec 2.2.2 (e): shapes and bond angles from electron-pair repulsion, including relative repulsive strengths of lone pairs and bonding pairs. Shapes computed in the build script.',
}), '2.2.2 (e) Electron-pair repulsion');

// ======================= 13 SHAPES GALLERY =======================
reg(D.contentSlide({
  title: 'Shapes of Molecules: Up to Six Pairs',
  subtitle: 'Specification 2.2.2 (e)–(f)',
  tag: '2.2.2 (f)', caption: 'wedge = towards you; dashed = away from you; plain line = in the plane of the page',
  draw: (s, p) => {
    const cells = [['BeCl2', 'Be', 'Cl', 'BeCl₂'], ['BF3', 'B', 'F', 'BF₃'], ['CH4', 'C', 'H', 'CH₄'], ['NH3', 'N', 'H', 'NH₃'], ['H2O', 'O', 'H', 'H₂O'], ['SF6', 'S', 'F', 'SF₆']];
    cells.forEach(([k, cen, lig, f], i) => {
      const cx = 1.35 + (i % 3) * 1.95, cy = 2.1 + Math.floor(i / 3) * 1.95, r = SP[k];
      shapeDraw(s, cx, cy, r.shape, cen, lig, 0.48);
      label(s, cx - 0.95, cy + 0.68, 1.9, `**${f}** • ${r.angle}`, { size: 10.5, h: 0.26, color: C.ink });
      label(s, cx - 0.95, cy + 0.92, 1.9, r.shape, { size: 10, h: 0.24, color: C.blue });
    });
  },
  head: 'Shapes to learn',
  lines: [
    '**2 pairs:** linear, **180°**. **3 pairs:** trigonal planar, **120°**.',
    '**4 pairs:** tetrahedral **109.5°**; with 1 lone pair **pyramidal 107°**; with 2 lone pairs **non-linear 104.5°**.',
    '**6 pairs:** octahedral, **90°**.',
    '(5 pairs, e.g. PCl₅: trigonal bipyramidal, 90° and 120°.)',
  ],
  worked: { head: 'Worked example', q: 'Predict the shape of PH₃.',
    steps: [['Pairs', `(5 + 3) ÷ 2 = ${SP.PH3.pairs}: ${SP.PH3.bp} bonding, ${SP.PH3.lp} lone`], ['Arrangement', 'tetrahedral electron pairs'], ['Answer', `${SP.PH3.shape}, about ${SP.PH3.angle}`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is BF₃ trigonal planar but NH₃ pyramidal?',
  notes: 'QUICK CHECK ANSWER: B has 3 bonding pairs and no lone pair (3 pairs, 120°); N has 3 bonding pairs plus 1 lone pair (4 pairs, tetrahedral arrangement, so pyramidal).\nSpec 2.2.2 (f): linear, non-linear, trigonal planar, pyramidal, tetrahedral and octahedral. Trigonal bipyramidal is given for completeness (check whether required). All shapes and angles computed from electron-pair counts.',
}), '2.2.2 (f) Shapes');

// ======================= 14 IONS AND MULTIPLE BONDS =======================
reg(D.contentSlide({
  title: 'Shapes of Ions and Molecules with Multiple Bonds',
  subtitle: 'Specification 2.2.2 (e)–(f)',
  tag: '2.2.2 (f)', caption: 'ions: adjust the electron count for the charge; multiple bonds: one region each',
  draw: (s, p) => {
    [['NH4+', 'N', 'H', 'NH₄⁺'], ['H3O+', 'O', 'H', 'H₃O⁺'], ['NH2-', 'N', 'H', 'NH₂⁻']].forEach(([k, cen, lig, f], i) => {
      const cx = 1.35 + i * 1.95, cy = 2.15, r = SP[k];
      shapeDraw(s, cx, cy, r.shape, cen, lig, 0.48);
      label(s, cx - 0.95, cy + 0.68, 1.9, `**${f}** • ${r.angle}`, { size: 10.5, h: 0.26, color: C.ink });
      label(s, cx - 0.95, cy + 0.92, 1.9, r.shape, { size: 10, h: 0.24, color: C.blue });
    });
    shapeDraw(s, 1.85, 4.55, 'linear', 'C', 'O', 0.6);
    label(s, 0.9, 5.2, 1.9, '**CO₂** • 180° • linear', { size: 10.5, h: 0.26, color: C.ink });
    label(s, 0.9, 5.45, 1.9, '2 regions (C=O)', { size: 10, h: 0.24, color: C.blue });
    shapeDraw(s, 4.7, 4.45, 'trigonal planar', 'C', 'O', 0.5);
    label(s, 3.75, 5.2, 1.9, '**CO₃²⁻** • 120°', { size: 10.5, h: 0.26, color: C.ink });
    label(s, 3.75, 5.45, 1.9, 'trigonal planar', { size: 10, h: 0.24, color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Positive ion:** subtract the charge from the electron count; **negative ion:** add it.',
    'NH₄⁺: (5 + 4 − 1) ÷ 2 = **4 pairs**, no lone pair → **tetrahedral 109.5°**.',
    'A **double bond** counts as **one region**: CO₂ has 2 regions → **linear 180°**.',
    'CO₃²⁻ and NO₃⁻ have 3 regions → **trigonal planar 120°**.',
  ],
  worked: { head: 'Worked example', q: 'Predict the shape of NH₂⁻.',
    steps: [['Pairs', '(5 + 2 + 1) ÷ 2 = 4'], ['Split', '2 bonding, 2 lone'], ['Answer', `${SP['NH2-'].shape}, ${SP['NH2-'].angle}`]], size: 11 },
  workedH: 1.75,
  qc: 'Predict the shape and bond angle of **H₃O⁺**.',
  notes: `QUICK CHECK ANSWER: ${SP['H3O+'].shape}, ${SP['H3O+'].angle} (3 bonding pairs, 1 lone pair).\nIons computed from (V + n − charge) ÷ 2 in the build script. CO₂ and CO₃²⁻ treated by regions of electron density.`,
}), '2.2.2 (f) Ions and multiple bonds');

// ======================= 15 PRACTICE SHAPES =======================
{
  const s = D.contentHeader('Practice: Predicting Shapes and Bond Angles', 'Specification 2.2.2 (e)–(f) • count pairs, then name the shape', { tag: '2.2.2 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['BCl₃', `(3 + 3) ÷ 2 = 3 pairs, 0 lone → **${SP.BCl3.shape}, ${SP.BCl3.angle}**`], ['H₂S', `(6 + 2) ÷ 2 = 4 pairs, 2 lone → **${SP.H2S.shape}, ${SP.H2S.angle}**`], ['PCl₄⁺', `(5 + 4 − 1) ÷ 2 = 4 pairs, 0 lone → **${SP['PCl4+'].shape}, ${SP['PCl4+'].angle}**`], ['Answer', 'name the shape from the atoms, not the lone pairs']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** SiH₄',
    '**2** SF₆',
    '**3** PH₃',
    '**4** AlCl₄⁻',
    '**5** BeCl₂',
    '**6** Explain why H₂O has a smaller bond angle than NH₃.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is BF₄⁻ tetrahedral when BF₃ is trigonal planar?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${SP.SiH4.shape}, ${SP.SiH4.angle} 2) ${SP.SF6.shape}, ${SP.SF6.angle} 3) ${SP.PH3.shape}, ${SP.PH3.angle} 4) ${SP['AlCl4-'].shape}, ${SP['AlCl4-'].angle} 5) ${SP.BeCl2.shape}, ${SP.BeCl2.angle} 6) H₂O has two lone pairs (NH₃ has one); lone pairs repel more than bonding pairs, so the bonds are pushed closer (104.5° vs 107°).\nQUICK CHECK: BF₄⁻ has 4 bonding pairs (the extra F⁻ forms a dative bond), so 4 pairs repel → tetrahedral 109.5°.\nAll computed in the build script.`);
  reg(s, 'Practice: shapes');
}

// ======================= 16 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.2.2 (e)–(f) • shapes', [
  { q: 'State the shape and bond angle of methane, CH₄.', marks: 2, ms: 'Tetrahedral (1); 109.5° (1).' },
  { q: 'Explain why the bond angle in water is 104.5°.', marks: 3, ms: 'O has 2 bonding pairs and 2 lone pairs (1); lone pairs repel more than bonding pairs (1); so the angle is reduced from 109.5° (by about 2.5° per lone pair) (1).' },
  { q: 'State the shape of SF₆.', marks: 1, ms: 'Octahedral (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 17 KEY WORDS =======================
reg(D.keyWords([
  ['Ionic bond', 'Electrostatic attraction between oppositely charged ions.'],
  ['Giant ionic lattice', 'Ions attracted strongly in all directions.'],
  ['Covalent bond', 'Attraction between a shared pair and the nuclei.'],
  ['Lone pair', 'Outer-shell pair not used in bonding.'],
  ['Double bond', 'Two shared pairs, e.g. O=C=O.'],
  ['Triple bond', 'Three shared pairs, e.g. N≡N.'],
  ['Dative covalent bond', 'Shared pair; both electrons from one atom.'],
  ['Average bond enthalpy', 'Energy to break 1 mol of a bond, averaged.'],
  ['Electron-pair repulsion', 'Pairs repel to be as far apart as possible.'],
  ['LP > BP repulsion', 'Lone pairs repel more than bonding pairs.'],
  ['Linear', '2 pairs, 180°.'],
  ['Trigonal planar', '3 pairs, 120°.'],
  ['Tetrahedral', '4 pairs, 109.5°.'],
  ['Pyramidal', '3 BP + 1 LP, 107°.'],
  ['Non-linear', '2 BP + 2 LP, 104.5°.'],
  ['Octahedral', '6 pairs, 90°.'],
], { notes: 'Cover-and-recall. Always give the shape name AND the bond angle.' }), 'Summary: key words');

// ======================= 18 FULL QUESTION =======================
reg(D.fullQuestion('This question is about ammonia, NH₃, and the ammonium ion, NH₄⁺.', [
  { l: 'a', q: 'Describe the dot-and-cross diagram for NH₃ (outer electrons only).', marks: 2, ms: 'Three shared pairs between N and H (1); one lone pair on N (1).' },
  { l: 'b', q: 'Name the shape of NH₃, give its bond angle and explain the shape.', marks: 3, ms: 'Pyramidal (1); 107° (1); 3 bonding pairs and 1 lone pair, lone pair repels more (1).' },
  { l: 'c', q: 'NH₃ reacts with H⁺ to form NH₄⁺. Explain how the new bond forms.', marks: 2, ms: 'The lone pair on N is donated to H⁺ (1); a dative covalent bond: both electrons come from N (1).' },
  { l: 'd', q: 'Give the shape and bond angle of NH₄⁺ and explain why the angle differs from NH₃.', marks: 2, ms: 'Tetrahedral, 109.5° (1); 4 bonding pairs and no lone pair, so all pairs repel equally (1).' },
  { l: 'e', q: 'Ammonium chloride is ionic. Explain why the solid does not conduct but its solution does.', marks: 2, ms: 'Solid: ions fixed in the lattice (1); solution: ions free to move (1).' },
  { l: 'f', q: 'Give the shape and bond angle of boron trifluoride, BF₃.', marks: 2, ms: 'Trigonal planar (1); 120° (1).' },
], 13, { subtitle: 'Specification 2.2.2 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 19–20 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Describe the dot-and-cross diagram for magnesium chloride, MgCl₂ (outer shells only).', marks: 2, ms: '[Mg]²⁺ (1); two [Cl]⁻ each with 8 outer electrons (7 dots, 1 cross) (1).' },
  { n: '2', q: 'State the shapes and bond angles of PH₃, CO₂, SiCl₄ and BCl₃.', marks: 4, ms: `PH₃ ${SP.PH3.shape} ${SP.PH3.angle}; CO₂ linear 180°; SiCl₄ ${SP.SiCl4.shape} ${SP.SiCl4.angle}; BCl₃ ${SP.BCl3.shape} ${SP.BCl3.angle} (1 each).` },
  { n: '3', q: 'Explain why the bond angle in H₂O is smaller than in NH₃.', marks: 3, ms: 'H₂O: 2 lone pairs; NH₃: 1 lone pair (1); lone pairs repel more than bonding pairs (1); so the bonding pairs are pushed closer together in H₂O (1).' },
  { n: '4', q: 'What is a dative covalent bond? Give one example.', marks: 2, ms: 'Shared pair with both electrons from one atom (1); e.g. N→H in NH₄⁺ or O→H in H₃O⁺ (1).' },
  { n: '5', q: '**Extended response.** Use electron-pair repulsion theory to explain the shapes and bond angles of CH₄, NH₃, H₂O and SF₆.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Electron pairs around the central atom repel and get as far apart as possible.',
    'CH₄: 4 bonding pairs → tetrahedral, 109.5°.',
    'NH₃: 3 bonding + 1 lone pair → pyramidal, 107°.',
    'H₂O: 2 bonding + 2 lone pairs → non-linear, 104.5°.',
    'Lone pairs repel more than bonding pairs, reducing the angle by about 2.5° each.',
    'SF₆: 6 bonding pairs → octahedral, 90°.',
  ], 'Level 3 answers give all four shapes and angles AND explain them using pair numbers and the greater repulsion of lone pairs.');
}
D.homework('Answer every question. Give the shape name and the bond angle each time.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6);
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_2.2.2_A_BondingShapes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
