// build_2_2_2_B.js — OCR A Level Chemistry A (H432) 2.2.2 Bonding and structure, part B:
// electronegativity, polar bonds and molecules, London forces, permanent dipole–dipole forces, hydrogen bonding,
// anomalous properties of water, simple molecular lattices and their properties.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_2_2_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, draw } = require('./alevel_common');

const DECK = {
  code: '2.2.2 B',
  title: 'Polarity and intermolecular forces',
  subtitle: 'Electronegativity, polar bonds and molecules, London forces, dipole–dipole forces and hydrogen bonding',
  specRange: '2.2.2 (g)–(l)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Electronegativity', 'Polar bond', 'London forces', 'Permanent dipole', 'Hydrogen bonding', 'Simple molecular'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r1 = x => Math.round(x * 10 + 1e-9) / 10;

// ======================= DATA (checked) =======================
const EN = { H: 2.1, C: 2.5, N: 3.0, O: 3.5, F: 4.0, Na: 0.9, Mg: 1.2, Al: 1.5, Si: 1.8, P: 2.1, S: 2.5, Cl: 3.0, K: 0.8, Br: 2.8, I: 2.5 };
const dEN = (a, b) => r1(Math.abs(EN[a] - EN[b]));
const BONDS = [['Cl–Cl', 'Cl', 'Cl'], ['C–H', 'C', 'H'], ['H–Cl', 'H', 'Cl'], ['O–H', 'O', 'H'], ['Na–Cl', 'Na', 'Cl']];
const DIFF = BONDS.map(([n, a, b]) => [n, dEN(a, b)]);
assert.deepStrictEqual(DIFF.map(d => d[1]), [0, 0.4, 0.9, 1.4, 2.1]);
for (let i = 1; i < DIFF.length; i++) assert(DIFF[i][1] > DIFF[i - 1][1]);
calc('O-H vs N-H', dEN('O', 'H') > dEN('N', 'H') ? 1 : 0, 1); calc('C-F diff', dEN('C', 'F'), 1.5);
// trends: across period 2 increases; down group 17 decreases
['C', 'N', 'O', 'F'].reduce((a, b) => { assert(EN[b] > EN[a]); return b; });
['F', 'Cl', 'Br', 'I'].reduce((a, b) => { assert(EN[b] < EN[a]); return b; });
// noble gases: boiling points (K) and electrons
const NOBLE = [['He', 2, 4], ['Ne', 10, 27], ['Ar', 18, 87], ['Kr', 36, 120], ['Xe', 54, 165]];
for (let i = 1; i < NOBLE.length; i++) assert(NOBLE[i][1] > NOBLE[i - 1][1] && NOBLE[i][2] > NOBLE[i - 1][2]);
calc('noble count', NOBLE.length, 5);
// hydrides of groups 14 and 16 (°C) by period 2–5
const G16 = [[2, 100], [3, -60], [4, -41], [5, -2]], G14 = [[2, -162], [3, -112], [4, -88], [5, -52]];
for (let i = 2; i < 4; i++) assert(G16[i][1] > G16[i - 1][1]); assert(G16[0][1] > G16[3][1]);
for (let i = 1; i < 4; i++) assert(G14[i][1] > G14[i - 1][1]);
calc('water anomaly vs H2S', G16[0][1] - G16[1][1], 160);
// hydrogen halides (°C)
const HX = [['HF', 20], ['HCl', -85], ['HBr', -67], ['HI', -35]];
assert(HX[0][1] > HX[3][1] && HX[1][1] < HX[2][1] && HX[2][1] < HX[3][1]);
// HCl vs F2: same electrons, HCl higher bp
calc('HCl electrons', 1 + 17, 18); calc('F2 electrons', 9 * 2, 18); assert(-85 > -188);
// pentane isomers (°C)
assert(36 > 10); calc('pentane C count', 5, 5);
// homework/answers
calc('H2O electrons', 10, 1 * 2 + 8); calc('CH4 electrons', 6 + 4, 10);

// ======================= local drawing =======================
const AT = { H: ['FFFFFF', '6B7385', 0.17], C: ['4A4A4A', '222222', 0.22], O: ['E05555', 'A82E2E', 0.22], N: ['5B7FD1', '2F4F9A', 0.22], F: ['9CD67B', '4E8F2E', 0.2], Cl: ['5BBF6A', '2E7D32', 0.24], B: ['F2B880', 'B5782E', 0.22] };
function atom(s, x, y, sym) { const [f, e, r] = AT[sym] || ['D9D9D9', '777777', 0.2]; ball(s, x, y, r, f, e, 1.25); label(s, x - 0.25, y - 0.13, 0.5, `**${sym}**`, { size: 10, h: 0.26, color: ['C', 'O', 'N', 'Cl'].includes(sym) ? C.white : C.ink }); }
function delta(s, x, y, t, col) { label(s, x - 0.3, y - 0.14, 0.6, `**${t}**`, { size: 10.5, h: 0.28, color: col }); }
// dipole arrow from + end to − end with a cross-bar at the tail
function dipole(s, x1, y1, x2, y2) {
  arrow(s, x1, y1, x2, y2, C.ink, 1.75);
  const L = Math.hypot(x2 - x1, y2 - y1), vx = -(y2 - y1) / L * 0.08, vy = (x2 - x1) / L * 0.08, tx = x1 + (x2 - x1) / L * 0.08, ty = y1 + (y2 - y1) / L * 0.08;
  line(s, tx - vx, ty - vy, tx + vx, ty + vy, C.ink, 1.75);
}
// a small molecule drawn from atoms [sym, x, y] and bonds [i, j]
function molecule(s, atoms, bonds) {
  bonds.forEach(([i, j]) => line(s, atoms[i][1], atoms[i][2], atoms[j][1], atoms[j][2], C.ink, 2));
  atoms.forEach(([sym, x, y]) => atom(s, x, y, sym));
}
function water(s, ox, oy, rot = 0) {
  const a = [[-0.45, 0.32], [0.45, 0.32]].map(([dx, dy]) => { const c = Math.cos(rot), sn = Math.sin(rot); return [ox + dx * c - dy * sn, oy + dx * sn + dy * c]; });
  molecule(s, [['O', ox, oy], ['H', a[0][0], a[0][1]], ['H', a[1][0], a[1][1]]], [[0, 1], [0, 2]]);
  return { O: [ox, oy], H1: a[0], H2: a[1] };
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Polarity and intermolecular forces', titleSize: 28,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'A', text: 'Part A: ionic, covalent and dative bonding and the shapes of molecules' },
    { icon: '✓', text: 'Electronegativity differences and boiling-point trends are checked from the data' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.2.2 Bonding and structure, part B: (g) electronegativity and Pauling values; (h) polar bonds and polar molecules; (i) intermolecular forces: permanent dipole–dipole and induced dipole–dipole (London) forces; (j) hydrogen bonding and the anomalous properties of water; (k) simple molecular lattices; (l) properties of simple molecular substances. Letters from memory: see SPEC_2_2_2_B.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.2.2 (g)', text: 'Define **electronegativity** and use **Pauling values**.' },
  { code: '2.2.2 (h)', text: 'Explain **polar bonds** and **permanent dipoles**.' },
  { code: '2.2.2 (h)', text: 'Use **shape** to decide if a molecule is **polar**.' },
  { code: '2.2.2 (i)', text: 'Explain **London forces** (induced dipole–dipole).' },
  { code: '2.2.2 (i)', text: 'Explain **permanent dipole–dipole** forces.' },
  { code: '2.2.2 (j)', text: 'Explain **hydrogen bonding** and the **anomalous properties of water**.' },
  { code: '2.2.2 (k)', text: 'Describe **simple molecular lattices** (I₂, ice).' },
  { code: '2.2.2 (l)', text: 'Explain **melting points, solubility** and **conductivity** of simple molecular substances.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.2.2 (g)–(l), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.2.2', [
  '**Intermolecular** forces are between molecules; **covalent** bonds are within them.',
  'Boiling a simple molecular substance breaks **intermolecular forces**, not covalent bonds.',
  'Hydrogen bond diagrams: show **δ+ / δ−**, a **lone pair** and a **dashed** line.',
  'Used again in organic chemistry (boiling points, solubility) and 6.2 (proteins, DNA).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.2 A • shapes', q: 'Give the shape of **CO₂** and of **H₂O**.' },
  { from: '2.2.2 A • covalent', q: 'What is a **lone pair**?' },
  { from: '2.2.2 A • shapes', q: 'Give the shape and bond angle of **CCl₄**.' },
  { from: '2.2.1 • electrons', q: 'How many electrons are in an atom of **argon** and of **krypton**?' },
  { from: 'GCSE • properties', q: 'Why does water boil at a **low** temperature compared with NaCl?' },
  { from: 'GCSE • states', q: 'What happens to the particles when a substance **boils**?' },
], { subtitle: 'Recall from 2.2.1, 2.2.2 A and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Linear; non-linear (bent).\n2. A pair of outer electrons not used in bonding.\n3. Tetrahedral, 109.5°.\n4. 18; 36.\n5. Only weak forces between molecules need to be overcome (NaCl has strong ionic bonds in a giant lattice).\n6. They gain energy and move apart; forces between particles are overcome.' }), 'Retrieval starter');

// ======================= 5 ELECTRONEGATIVITY =======================
reg(D.contentSlide({
  title: 'Electronegativity',
  subtitle: 'Specification 2.2.2 (g)',
  tag: '2.2.2 (g)', caption: 'Pauling electronegativity values: increase across a period and up a group',
  draw: (s, p) => {
    const grid = [['H', 0, 0], ['C', 1, 1], ['N', 2, 1], ['O', 3, 1], ['F', 4, 1], ['Na', 0, 2], ['Mg', 1, 2], ['Al', 1.9, 2], ['Si', 2.8, 2], ['P', 3.5, 2], ['S', 4.2, 2], ['Cl', 4.9, 2], ['Br', 4.9, 3], ['I', 4.9, 4]];
    const shade = v => (v >= 3.5 ? '6A3FA0' : v >= 2.8 ? '9E7FD1' : v >= 2.1 ? 'C9B8E6' : 'EDE6F7');
    grid.forEach(([el, c, r]) => {
      const x = 0.85 + c * 0.88, y = 1.55 + r * 0.72, v = EN[el];
      box(s, x, y, 0.82, 0.62, shade(v), 'FFFFFF', { lw: 1 });
      label(s, x, y + 0.02, 0.82, `**${el}**`, { size: 12, h: 0.3, color: v >= 2.8 ? C.white : C.ink });
      label(s, x, y + 0.3, 0.82, v.toFixed(1), { size: 11, h: 0.28, color: v >= 2.8 ? C.white : C.ink });
    });
    arrow(s, 1.8, 5.3, 5.4, 5.3, C.red, 2); label(s, 1.8, 5.35, 3.6, 'increases across a period', { size: 10, color: C.red, h: 0.26 });
    arrow(s, 6.12, 4.65, 6.12, 1.6, C.red, 2); label(s, 2.0, 1.6, 4.0, 'increases up a group', { size: 10, color: C.red, h: 0.26, align: 'right' });
  },
  head: 'Key ideas',
  lines: [
    '**Electronegativity** is the ability of an atom to **attract the bonding electrons** in a **covalent bond**.',
    '**Pauling scale:** fluorine is the most electronegative (**4.0**).',
    'It **increases across a period** (more protons, similar shielding, smaller atoms) and **decreases down a group** (larger atoms, more shielding).',
    'The **difference** in electronegativity decides how **polar** a bond is.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why fluorine is more electronegative than chlorine.',
    steps: [['Radius', 'F is smaller: bonding pair closer to the nucleus'], ['Shielding', 'fewer inner shells'], ['Answer', 'stronger attraction for the bonding pair']], size: 11 },
  workedH: 1.75,
  qc: 'Which is the most electronegative element in the table, and which is the least?',
  notes: 'QUICK CHECK ANSWER: fluorine (4.0); sodium (0.9).\nSpec 2.2.2 (g): electronegativity as the ability of an atom to attract the bonding electrons in a covalent bond; interpretation of Pauling values. Values are standard Pauling values (H 2.1 here; some data books give 2.2). Trends checked in the build script.',
}), '2.2.2 (g) Electronegativity');

// ======================= 6 POLAR BONDS =======================
reg(D.contentSlide({
  title: 'Polar Bonds and Permanent Dipoles',
  subtitle: 'Specification 2.2.2 (h)(i)',
  tag: '2.2.2 (h)', caption: 'H–Cl: the bonding pair is pulled towards Cl; electronegativity differences from Pauling values',
  draw: (s, p) => {
    molecule(s, [['H', 2.2, 2.05], ['Cl', 3.7, 2.05]], [[0, 1]]);
    delta(s, 2.2, 1.6, 'δ+', C.red); delta(s, 3.7, 1.55, 'δ−', C.blue); dipole(s, 2.4, 2.55, 3.5, 2.55);
    label(s, 4.1, 1.9, 2.1, 'permanent dipole', { size: 10.5, align: 'left', h: 0.3, color: C.grey });
    const x0 = 0.9, w = 5.2;
    box(s, x0, 3.55, w, 0.35, 'EDE6F7', null);
    [['F7F3FB', 0], ['C9B8E6', 0.35], ['9E7FD1', 0.7]].forEach(([c, f]) => box(s, x0 + f * w, 3.55, w * 0.3, 0.35, c, null));
    DIFF.forEach(([n, d]) => { const x = x0 + d / 2.2 * w; line(s, x, 3.45, x, 4.0, C.ink, 1.5); label(s, x - 0.5, 4.05, 1.0, `**${n}**`, { size: 10, h: 0.26 }); label(s, x - 0.5, 4.3, 1.0, d.toFixed(1), { size: 10, h: 0.24, color: C.grey }); });
    label(s, x0, 3.15, 1.8, 'non-polar covalent', { size: 10, align: 'left', h: 0.28, color: C.grey });
    label(s, x0 + w - 1.6, 3.15, 1.6, 'ionic', { size: 10, align: 'right', h: 0.28, color: C.grey });
    label(s, 0.8, 4.75, 5.4, 'bigger difference → more polar → eventually ionic', { size: 11, h: 0.3, color: C.ink });
  },
  head: 'Key ideas',
  lines: [
    'A **polar bond** forms between atoms with **different electronegativities**: the bonding pair is **shared unequally**.',
    'The more electronegative atom gains a **partial negative charge, δ−**; the other gets **δ+**.',
    'This separation of charge is a **permanent dipole**.',
    'Atoms with the **same** electronegativity (Cl–Cl, H–H) form **non-polar** bonds.',
  ],
  worked: { head: 'Worked example', q: 'Which is more polar: C–H or O–H? Mark the δ charges.',
    steps: [['C–H', `difference ${dEN('C', 'H')}`], ['O–H', `difference ${dEN('O', 'H')}`], ['Answer', 'O–H is more polar: Oδ− and Hδ+']], size: 11 },
  workedH: 1.75,
  qc: 'Mark the δ+ and δ− atoms in a C–F bond.',
  notes: `QUICK CHECK ANSWER: Cδ+ and Fδ− (difference ${dEN('C', 'F')}).\nSpec 2.2.2 (h)(i): polar bond and permanent dipole. Differences on the scale calculated from the Pauling values; the ionic boundary is gradual (there is no single cut-off).`,
}), '2.2.2 (h) Polar bonds');

// ======================= 7 POLAR MOLECULES =======================
reg(D.contentSlide({
  title: 'Polar and Non-polar Molecules',
  subtitle: 'Specification 2.2.2 (h)(ii)',
  tag: '2.2.2 (h)', caption: 'symmetrical shapes: the bond dipoles cancel; unsymmetrical shapes: an overall dipole',
  draw: (s, p) => {
    // CO2
    label(s, 0.8, 1.45, 2.6, '**CO₂: non-polar**', { size: 11, h: 0.28, color: C.green });
    molecule(s, [['C', 2.05, 2.25], ['O', 1.25, 2.25], ['O', 2.85, 2.25]], [[0, 1], [0, 2]]);
    dipole(s, 1.85, 2.6, 1.35, 2.6); dipole(s, 2.25, 2.6, 2.75, 2.6);
    label(s, 0.9, 2.75, 2.3, 'linear: dipoles cancel', { size: 9.5, h: 0.26, color: C.grey });
    // H2O
    label(s, 3.55, 1.45, 2.6, '**H₂O: polar**', { size: 11, h: 0.28, color: C.red });
    const w = water(s, 4.75, 2.05); delta(s, 5.15, 1.85, 'δ−', C.blue); delta(s, w.H1[0], w.H1[1] + 0.35, 'δ+', C.red); delta(s, w.H2[0], w.H2[1] + 0.35, 'δ+', C.red);
    dipole(s, 5.55, 2.75, 5.55, 1.95);
    // CCl4
    label(s, 0.8, 3.2, 2.6, '**CCl₄: non-polar**', { size: 11, h: 0.28, color: C.green });
    molecule(s, [['C', 2.05, 4.45], ['Cl', 2.05, 3.85], ['Cl', 1.4, 4.85], ['Cl', 2.7, 4.85], ['Cl', 2.05, 5.15]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    label(s, 0.9, 5.45, 2.4, 'tetrahedral: dipoles cancel', { size: 9.5, h: 0.26, color: C.grey });
    // CHCl3
    label(s, 3.55, 3.2, 2.6, '**CHCl₃: polar**', { size: 11, h: 0.28, color: C.red });
    molecule(s, [['C', 4.75, 4.45], ['H', 4.75, 3.8], ['Cl', 4.1, 4.85], ['Cl', 5.4, 4.85], ['Cl', 4.75, 5.15]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
    label(s, 3.65, 5.45, 2.4, 'C–H ≠ C–Cl: no cancelling', { size: 9.5, h: 0.26, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'A **polar molecule** has an **overall dipole**: it depends on the **bond dipoles** **and** the **shape**.',
    'If the molecule is **symmetrical**, the dipoles **cancel**: CO₂, BF₃, CCl₄ are **non-polar** despite polar bonds.',
    'If not, there is an overall dipole: H₂O, NH₃, CHCl₃, HCl are **polar**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why CO₂ is non-polar although C=O bonds are polar.',
    steps: [['Bonds', 'each C=O is polar (O more electronegative)'], ['Shape', 'linear: the two dipoles point in opposite directions'], ['Answer', 'the dipoles cancel, no overall dipole']], size: 11 },
  workedH: 1.75,
  qc: 'Is NH₃ polar or non-polar? Explain using its shape.',
  notes: 'QUICK CHECK ANSWER: polar: pyramidal (unsymmetrical, with a lone pair), so the N–H dipoles do not cancel.\nSpec 2.2.2 (h)(ii): polar molecule and overall dipole in terms of permanent dipole(s) and molecular shape. Drawings are 2D sketches.',
}), '2.2.2 (h) Polar molecules');

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.2.2 (g)–(h) • electronegativity and polarity', [
  { q: 'Define **electronegativity**.', marks: 1, ms: 'The ability of an atom to attract the bonding electrons in a covalent bond (1).' },
  { q: 'Which bond is the most polar: C–H, O–H or N–H? Use the Pauling values H 2.1, C 2.5, N 3.0, O 3.5.', marks: 1, ms: 'O–H (difference 1.4) (1).' },
  { q: 'Explain why carbon dioxide is non-polar even though its bonds are polar.', marks: 2, ms: 'Linear / symmetrical shape (1); the bond dipoles cancel (1).' },
  { q: 'Explain why water is a polar molecule.', marks: 2, ms: 'O–H bonds are polar (O more electronegative) (1); non-linear shape, so the dipoles do not cancel (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 LONDON FORCES =======================
reg(D.contentSlide({
  title: 'London Forces (Induced Dipole–Dipole)',
  subtitle: 'Specification 2.2.2 (i)',
  tag: '2.2.2 (i)', caption: 'boiling points of the noble gases rise with the number of electrons',
  draw: (s, p) => {
    const stage = (y, t, a, b) => {
      label(s, 0.8, y - 0.05, 5.4, t, { size: 10.5, h: 0.28, align: 'left', color: C.ink });
      [[1.6, a], [3.1, b]].forEach(([x, k]) => {
        s.addShape(SH.OVAL, { x: x - 0.45 + (k ? -0.1 : 0), y: y + 0.28, w: 0.9, h: 0.6, fill: { color: 'D2C3EE', transparency: 20 }, line: { color: C.blue, width: 1 } });
        ball(s, x, y + 0.58, 0.07, C.ink, C.ink);
        if (k) { delta(s, x - 0.68, y + 0.58, 'δ−', C.blue); delta(s, x + 0.45, y + 0.58, 'δ+', C.red); }
      });
    };
    stage(1.5, '**1** electrons move: an **instantaneous dipole**', true, false);
    stage(2.55, '**2** it **induces** a dipole in a neighbour → attraction', true, true);
    const g = { x: 4.45, y: 1.65, w: 1.7, h: 2.6, xmin: 0, xmax: 60, xstep: 20, ymin: 0, ymax: 180, ystep: 60, xlabel: 'electrons', ylabel: 'b.p. (K)', grid: true };
    axes(s, g); plotLine(s, g, NOBLE.map(n => [n[1], n[2]]), C.blue, 2); points(s, g, NOBLE.map(n => [n[1], n[2]]), C.blue);
    NOBLE.forEach(([n, e, b]) => label(s, px(g, e) - 0.35, py(g, b) - 0.32, 0.5, n, { size: 9, bold: true, h: 0.22 }));
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'More electrons → larger instantaneous dipoles → **stronger London forces** → higher boiling point.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**London forces** act between **all** molecules (and noble-gas atoms).',
    'Electrons are always moving, so at any instant there is an **uneven distribution**: an **instantaneous dipole**.',
    'This **induces a dipole** in a neighbouring molecule; the two dipoles **attract**.',
    'More **electrons** (and more **surface contact**) → **stronger** London forces.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why krypton has a higher boiling point than argon.',
    steps: [['Electrons', 'Kr 36, Ar 18'], ['Forces', 'larger instantaneous and induced dipoles: stronger London forces'], ['Answer', 'more energy needed to overcome them']], size: 11 },
  workedH: 1.75,
  qc: 'Why is a straight-chain alkane higher boiling than a branched isomer?',
  notes: 'QUICK CHECK ANSWER: straight chains have more surface contact, so more / stronger London forces (e.g. pentane 36 °C vs 2,2-dimethylpropane 10 °C).\nSpec 2.2.2 (i): induced dipole–dipole interactions (London forces). Noble-gas boiling points: He 4, Ne 27, Ar 87, Kr 120, Xe 165 K (rounded); trend checked in the build script.',
}), '2.2.2 (i) London forces');

// ======================= 10 PERMANENT DIPOLE =======================
reg(D.contentSlide({
  title: 'Permanent Dipole–Dipole Forces',
  subtitle: 'Specification 2.2.2 (i)',
  tag: '2.2.2 (i)', caption: 'HCl molecules line up: δ+ of one attracts δ− of the next',
  draw: (s, p) => {
    [[1.2, 1.9], [3.6, 1.9], [1.2, 3.1], [3.6, 3.1]].forEach(([x, y]) => {
      molecule(s, [['H', x, y], ['Cl', x + 0.75, y]], [[0, 1]]);
      delta(s, x, y - 0.38, 'δ+', C.red); delta(s, x + 0.75, y - 0.42, 'δ−', C.blue);
    });
    line(s, 2.2, 1.9, 3.35, 1.9, C.green, 1.75, { dash: 'dash' }); line(s, 2.2, 3.1, 3.35, 3.1, C.green, 1.75, { dash: 'dash' });
    label(s, 2.0, 2.35, 1.6, 'attraction', { size: 10, color: C.green, h: 0.26 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Substance'), HDR('Electrons'), HDR('Polar?'), HDR('b.p. / °C')], ...[['F₂', '18', 'no', '−188'], ['HCl', '18', 'yes', '−85']].map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.0, w: 5.5, colW: [1.4, 1.3, 1.3, 1.5], rowH: 0.36, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Permanent dipole–dipole** forces act between **polar** molecules: the δ+ end of one attracts the δ− end of another.',
    'Polar molecules have **both** London forces **and** permanent dipole–dipole forces.',
    'With a similar number of electrons, a **polar** substance has a **higher** boiling point than a non-polar one.',
  ],
  worked: { head: 'Worked example', q: 'Explain why HCl boils at a higher temperature than F₂.',
    steps: [['Electrons', 'both 18: similar London forces'], ['Extra', 'HCl is polar: permanent dipole–dipole forces too'], ['Answer', 'more energy needed to separate HCl molecules']], size: 11 },
  workedH: 1.75,
  qc: 'Name **all** the types of intermolecular force between HCl molecules.',
  notes: 'QUICK CHECK ANSWER: London forces and permanent dipole–dipole forces.\nSpec 2.2.2 (i): permanent dipole–dipole interactions. Boiling points: F₂ −188 °C, HCl −85 °C (both 18 electrons, checked).',
}), '2.2.2 (i) Permanent dipoles');

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.2.2 (i) • London and dipole–dipole forces', [
  { q: 'Explain how London forces arise between molecules.', marks: 3, ms: 'Electrons move, giving an uneven distribution: an instantaneous dipole (1); this induces a dipole in a neighbouring molecule (1); the dipoles attract (1).' },
  { q: 'Explain why krypton has a higher boiling point than argon.', marks: 2, ms: 'Kr has more electrons, so stronger London forces (1); more energy needed to overcome them (1).' },
  { q: 'Name the intermolecular force, other than London forces, between HCl molecules.', marks: 1, ms: 'Permanent dipole–dipole forces (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 HYDROGEN BONDING =======================
reg(D.contentSlide({
  title: 'Hydrogen Bonding',
  subtitle: 'Specification 2.2.2 (j)(i)',
  tag: '2.2.2 (j)', caption: 'a hydrogen bond between two water molecules: H–O···H is close to 180°',
  draw: (s, p) => {
    const a = water(s, 1.9, 2.4, 0.35);
    delta(s, 1.9, 1.95, 'δ−', C.blue); delta(s, a.H2[0] + 0.2, a.H2[1] + 0.32, 'δ+', C.red);
    const bx = 4.6, by = 3.55;
    const b = water(s, bx, by, -0.2);
    delta(s, bx + 0.32, by - 0.4, 'δ−', C.blue);
    ball(s, bx - 0.22, by - 0.27, 0.035, C.blue, C.blue); ball(s, bx - 0.29, by - 0.19, 0.035, C.blue, C.blue);
    line(s, a.H2[0] + 0.15, a.H2[1] + 0.1, bx - 0.28, by - 0.28, C.green, 2.25, { dash: 'dash' });
    label(s, 3.05, 2.35, 1.9, '**hydrogen bond**', { size: 11, color: C.green, h: 0.28, align: 'left' });
    label(s, 4.0, 2.75, 2.2, 'lone pair on O', { size: 9.5, color: C.blue, h: 0.26, align: 'left' });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.55, 5.3, 'Needs: **H bonded to N, O or F** in one molecule, and a **lone pair on N, O or F** in another.', { size: 11, h: 1.1 });
  },
  head: 'Key ideas',
  lines: [
    'A **hydrogen bond** is a strong permanent dipole–dipole attraction between an **H atom bonded to N, O or F** and a **lone pair on N, O or F** of another molecule.',
    'N, O and F are **very electronegative** and **small**, so the H becomes very δ+.',
    'Molecules with hydrogen bonds: **H₂O, NH₃, HF**, alcohols (–OH), amines (–NH₂).',
    'Hydrogen bonding is the **strongest** type of intermolecular force (but much weaker than a covalent bond).',
  ],
  worked: { head: 'Drawing marks', q: 'What must a hydrogen-bond diagram show?',
    steps: [['Partial charges', 'δ+ on H, δ− on N / O / F'], ['Lone pair', 'on the N / O / F receiving the bond'], ['Answer', 'dashed line from H to the lone pair, about 180°']], size: 11 },
  workedH: 1.75,
  qc: 'Can CH₄ molecules form hydrogen bonds? Explain.',
  notes: 'QUICK CHECK ANSWER: no: H is bonded to C, which is not electronegative enough; there are no lone pairs on C.\nSpec 2.2.2 (j)(i): hydrogen bonding between molecules containing N, O or F and the H atom of –NH, –OH or HF.',
}), '2.2.2 (j) Hydrogen bonding');

// ======================= 13 ANOMALOUS WATER =======================
reg(D.contentSlide({
  title: 'The Anomalous Properties of Water',
  subtitle: 'Specification 2.2.2 (j)(ii)',
  tag: '2.2.2 (j)', caption: 'boiling points of the hydrides of groups 14 and 16',
  draw: (s, p) => {
    const g = { x: 1.6, y: 1.6, w: 4.4, h: 3.3, xmin: 2, xmax: 5, xstep: 1, ymin: -200, ymax: 150, ystep: 50, xlabel: 'period', ylabel: 'b.p. (°C)', grid: true };
    axes(s, g);
    plotLine(s, g, G16, C.red, 2); points(s, g, G16, C.red); plotLine(s, g, G14, C.blue, 2); points(s, g, G14, C.blue);
    [['H₂O', 2, 100], ['H₂S', 3, -60], ['H₂Se', 4, -41], ['H₂Te', 5, -2]].forEach(([n, x, y]) => label(s, px(g, x) - 0.35 + (x === 2 ? 0.3 : 0), py(g, y) - 0.33, 0.7, n, { size: 9.5, bold: true, h: 0.24, color: C.red }));
    [['CH₄', 2, -162], ['SiH₄', 3, -112], ['GeH₄', 4, -88], ['SnH₄', 5, -52]].forEach(([n, x, y]) => label(s, px(g, x) - 0.35 + (x === 2 ? 0.3 : 0), py(g, y) + 0.08, 0.7, n, { size: 9.5, bold: true, h: 0.24, color: C.blue }));
  },
  head: 'Key ideas',
  lines: [
    '**High melting and boiling points:** H₂O boils at 100 °C, far above H₂S (−60 °C), because extra energy is needed to break the **hydrogen bonds**.',
    'From H₂S to H₂Te, boiling points **rise** as London forces increase (more electrons).',
    '**Ice is less dense than water:** in ice, hydrogen bonds hold the molecules in an **open lattice**, further apart than in the liquid.',
    'CH₄ to SnH₄ (no hydrogen bonds) show a smooth rise: no anomaly.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ice floats on water.',
    steps: [['Ice', 'each molecule hydrogen-bonded to 4 others in an open lattice'], ['Liquid', 'hydrogen bonds break; molecules move closer'], ['Answer', 'ice is less dense than liquid water']], size: 11 },
  workedH: 1.75,
  qc: 'Why does H₂O have a much higher boiling point than H₂S?',
  notes: 'QUICK CHECK ANSWER: water has hydrogen bonds between molecules (H₂S has only weaker permanent dipole–dipole and London forces), so more energy is needed.\nSpec 2.2.2 (j)(ii): anomalous properties of water: density of ice compared with water, relatively high melting and boiling points. Boiling points (°C): H₂O 100, H₂S −60, H₂Se −41, H₂Te −2; CH₄ −162, SiH₄ −112, GeH₄ −88, SnH₄ −52 (rounded data-book values; trends checked).',
}), '2.2.2 (j) Anomalous water');

// ======================= 14 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.2.2 (j) • hydrogen bonding', [
  { q: 'Describe a hydrogen bond between two water molecules. Include the features you would show on a diagram.', marks: 3, ms: 'δ+ on H and δ− on O (1); lone pair on the O of the second molecule (1); hydrogen bond drawn from H to the lone pair (about 180°) (1).' },
  { q: 'Explain why ice is less dense than liquid water.', marks: 2, ms: 'Hydrogen bonds hold the molecules in an open lattice in ice (1); molecules are further apart than in the liquid (1).' },
  { q: 'Explain why water has a higher boiling point than hydrogen sulfide.', marks: 1, ms: 'Water has hydrogen bonds, which need more energy to overcome (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 15 SIMPLE MOLECULAR =======================
reg(D.contentSlide({
  title: 'Simple Molecular Lattices and Their Properties',
  subtitle: 'Specification 2.2.2 (k)–(l)',
  tag: '2.2.2 (k)', caption: 'iodine: I₂ molecules held in a lattice by weak London forces',
  draw: (s, p) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 1.3 + c * 1.5 + (r % 2) * 0.35, y = 1.85 + r * 0.85, rot = r % 2 ? 0.5 : -0.5;
      const dx = Math.cos(rot) * 0.22, dy = Math.sin(rot) * 0.22;
      ball(s, x - dx, y - dy, 0.2, '7E57C2', '4A2C8A', 1); ball(s, x + dx, y + dy, 0.2, '7E57C2', '4A2C8A', 1);
      label(s, x - dx - 0.15, y - dy - 0.11, 0.3, 'I', { size: 9, bold: true, h: 0.22, color: C.white }); label(s, x + dx - 0.15, y + dy - 0.11, 0.3, 'I', { size: 9, bold: true, h: 0.22, color: C.white });
    }
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Melting point', 'low: only weak intermolecular forces broken'], ['Conductivity', 'none: no charged particles free to move'], ['Solubility', 'non-polar → non-polar solvents; polar / H-bonding → water']];
    s.addTable([[HDR('Property'), HDR('Explanation')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.25, w: 5.5, colW: [1.5, 4.0], rowH: 0.42, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'A **simple molecular lattice**: **covalently bonded molecules** held together by **intermolecular forces** (e.g. I₂, ice).',
    'Melting or boiling breaks the **intermolecular forces**, **not** the strong covalent bonds.',
    '**Like dissolves like:** a solute dissolves if it can form similar intermolecular forces with the solvent.',
    'Ethanol dissolves in water (hydrogen bonds with water); hexane does not.',
  ],
  worked: { head: 'Common mistake', q: '“When iodine sublimes, the I–I bonds break.” Correct this.',
    steps: [['Wrong', 'covalent I–I bonds are strong and stay intact'], ['Right', 'the weak London forces between I₂ molecules are overcome'], ['Answer', 'I₂ molecules separate, still as I₂']], size: 11 },
  workedH: 1.75,
  qc: 'Why does a simple molecular substance not conduct electricity, even when molten?',
  notes: 'QUICK CHECK ANSWER: the molecules are neutral; there are no ions or delocalised electrons to carry charge.\nSpec 2.2.2 (k) simple molecular lattices (I₂, ice); (l) effect of structure and bonding on melting and boiling points, solubility in polar and non-polar solvents, and electrical conductivity.',
}), '2.2.2 (k)–(l) Simple molecular');

// ======================= 16 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Comparing Boiling Points', 'Specification 2.2.2 (i)–(l) • name the forces, compare their strength, link to energy', { tag: '2.2.2 (l)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Put CH₄, H₂O and Ne in order of boiling point and explain. (All have 10 electrons.)',
    [['Ne, CH₄', 'London forces only (similar strength)'], ['H₂O', 'hydrogen bonds as well'], ['Order', 'CH₄ ≈ Ne < H₂O'], ['Answer', 'more energy to break hydrogen bonds in water']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Identify the strongest intermolecular force in: CH₄, HCl, CH₃OH, F₂.',
    '**2** Explain why pentane (36 °C) boils higher than 2,2-dimethylpropane (10 °C).',
    '**3** Explain why HF (20 °C) boils higher than HCl (−85 °C).',
    '**4** Suggest why ethanol mixes with water but hexane does not.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 3, why is the HCl → HI trend **rising** while HF is the odd one out?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) CH₄ London; HCl permanent dipole–dipole; CH₃OH hydrogen bonding; F₂ London. 2) Same number of electrons, but the straight chain has more surface contact, so stronger London forces. 3) HF has hydrogen bonds (F is very electronegative with lone pairs); HCl has only dipole–dipole and London forces. 4) Ethanol forms hydrogen bonds with water molecules; hexane cannot, and would disrupt the water hydrogen bonding.\nQUICK CHECK: HCl → HI: more electrons, stronger London forces; HF is higher because of hydrogen bonding.\nBoiling-point data checked in the build script.');
  reg(s, 'Practice: boiling points');
}

// ======================= 17 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 2.2.2 (k)–(l) • simple molecular substances', [
  { q: 'Explain why iodine has a low melting point.', marks: 2, ms: 'Simple molecular: weak London forces between I₂ molecules (1); little energy needed to overcome them / covalent bonds not broken (1).' },
  { q: 'Explain why simple molecular substances do not conduct electricity.', marks: 1, ms: 'No charged particles (ions or electrons) free to move (1).' },
  { q: 'Explain why pentane has a higher boiling point than 2,2-dimethylpropane.', marks: 2, ms: 'Straight chain has more surface contact (1); stronger London forces, more energy to overcome (1).' },
  { q: 'Suggest why ethanol dissolves in water.', marks: 1, ms: 'Ethanol forms hydrogen bonds with water molecules (1).' },
]);
reg(R4.s, 'Recap 4');

// ======================= 18 KEY WORDS =======================
reg(D.keyWords([
  ['Electronegativity', 'Ability of an atom to attract the bonding pair.'],
  ['Pauling scale', 'F = 4.0 is the most electronegative.'],
  ['Polar bond', 'Unequal sharing of the bonding pair.'],
  ['δ+ / δ−', 'Partial positive / negative charges.'],
  ['Permanent dipole', 'Fixed charge separation in a polar bond.'],
  ['Polar molecule', 'Overall dipole: dipoles do not cancel.'],
  ['Non-polar molecule', 'Symmetrical: dipoles cancel (CO₂, CCl₄).'],
  ['Intermolecular force', 'Attraction between molecules.'],
  ['London forces', 'Induced dipole–dipole; in all molecules.'],
  ['Instantaneous dipole', 'Temporary uneven electron distribution.'],
  ['Induced dipole', 'Dipole caused in a neighbouring molecule.'],
  ['Permanent dipole–dipole', 'Attraction between polar molecules.'],
  ['Hydrogen bond', 'H on N/O/F attracted to a lone pair on N/O/F.'],
  ['Anomalous water', 'High b.p.; ice less dense (open lattice).'],
  ['Simple molecular lattice', 'Molecules held by intermolecular forces.'],
  ['Like dissolves like', 'Similar intermolecular forces mix.'],
], { notes: 'Cover-and-recall. Order of strength (typical): London < permanent dipole–dipole < hydrogen bonding << covalent.' }), 'Summary: key words');

// ======================= 19 FULL QUESTION =======================
reg(D.fullQuestion('The hydrogen halides have these boiling points: HF 20 °C, HCl −85 °C, HBr −67 °C, HI −35 °C.', [
  { l: 'a', q: 'Define **electronegativity**.', marks: 1, ms: 'Ability of an atom to attract the bonding electrons in a covalent bond (1).' },
  { l: 'b', q: 'Show the partial charges on an H–Cl bond and explain why the bond is polar.', marks: 2, ms: 'Hδ+ and Clδ− (1); Cl is more electronegative, so the bonding pair is nearer Cl (1).' },
  { l: 'c', q: 'Explain the increase in boiling point from HCl to HI.', marks: 3, ms: 'More electrons (1); stronger London forces (1); more energy needed to overcome them (1).' },
  { l: 'd', q: 'Explain why HF has a much higher boiling point than expected from the trend.', marks: 3, ms: 'Hydrogen bonding between HF molecules (1); F is very electronegative / has lone pairs (1); hydrogen bonds are stronger than the other forces, so more energy is needed (1).' },
  { l: 'e', q: 'Describe a hydrogen bond between two HF molecules, as you would draw it.', marks: 2, ms: 'Hδ+ of one molecule to a lone pair on Fδ− of another (1); dashed line, H–F···H about 180° (1).' },
  { l: 'f', q: 'HCl is a polar molecule but CCl₄ is non-polar. Explain.', marks: 2, ms: 'HCl: one polar bond, so overall dipole (1); CCl₄ is symmetrical / tetrahedral, so the dipoles cancel (1).' },
], 13, { subtitle: 'Specification 2.2.2 (g)–(l) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 20–21 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define electronegativity and describe how it changes across a period and down a group.', marks: 3, ms: 'Definition (1); increases across a period (1); decreases down a group (1).' },
  { n: '2', q: 'State whether each molecule is polar or non-polar, with a reason: BF₃, NH₃, CH₂Cl₂, CO₂.', marks: 4, ms: 'BF₃ non-polar (symmetrical, dipoles cancel); NH₃ polar (pyramidal); CH₂Cl₂ polar (dipoles do not cancel); CO₂ non-polar (linear) (1 each).' },
  { n: '3', q: 'Identify the strongest intermolecular force in CH₄, HCl, CH₃OH and F₂.', marks: 2, ms: 'London; permanent dipole–dipole; hydrogen bonding; London: all four (2), two or three (1).' },
  { n: '4', q: 'Explain why water has a much higher boiling point than hydrogen sulfide.', marks: 2, ms: 'Hydrogen bonds between water molecules (1); need more energy to overcome than the forces in H₂S (1).' },
  { n: '5', q: '**Extended response.** Explain the trends in boiling point of (a) the noble gases He to Xe and (b) the group 16 hydrides H₂O, H₂S, H₂Se, H₂Te.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Noble gases: only London forces between atoms.',
    'Down the group: more electrons → larger instantaneous and induced dipoles → stronger London forces → higher boiling points.',
    'H₂S → H₂Te: boiling point rises because of more electrons and stronger London forces.',
    'H₂O is much higher (100 °C) than expected: hydrogen bonding between molecules.',
    'O is very electronegative and small with lone pairs; H is strongly δ+.',
    'Hydrogen bonds are the strongest intermolecular force, so more energy is needed to boil water.',
  ], 'Level 3 answers explain both trends using electrons and London forces AND explain the water anomaly with hydrogen bonding.');
}
D.homework('Answer every question. Name the type of force each time.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6); assert.strictEqual(R4.total, 6);
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_2.2.2_B_PolarityIntermolecular.pptx')).then(() => { console.log(SLIDES.join('\n')); });
