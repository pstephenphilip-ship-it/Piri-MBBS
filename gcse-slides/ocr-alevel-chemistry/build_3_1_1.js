// build_3_1_1.js — OCR A Level Chemistry A (H432) 3.1.1 Periodicity:
// periodic table arrangement and blocks, ionisation energies (first, successive, trends),
// metallic bonding, giant covalent lattices, melting points across periods 2 and 3.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, draw } = require('./alevel_common');

const DECK = {
  code: '3.1.1',
  title: 'Periodicity',
  subtitle: 'The periodic table, ionisation energies, metallic and giant covalent structures, melting-point trends',
  specRange: '3.1.1 (a)–(j)',
  paper: 'Papers 1 and 3',
  keywords: ['Periodicity', 'Ionisation energy', 'Shielding', 'Metallic bonding', 'Giant covalent', 'Melting point'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= DATA (checked) =======================
const SYM = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
// first ionisation energies / kJ mol−1, Z = 1–20
const IE1 = [null, 1312, 2372, 520, 900, 801, 1086, 1402, 1314, 1681, 2081, 496, 738, 578, 789, 1012, 1000, 1251, 1521, 419, 590];
const ie = s => IE1[SYM.indexOf(s)];
// general rise across periods 2 and 3; the two small drops in each
assert(ie('Ne') > ie('Li') && ie('Ar') > ie('Na'));
[['Be', 'B'], ['N', 'O'], ['Mg', 'Al'], ['P', 'S']].forEach(([a, b]) => assert(ie(b) < ie(a), a + b));
// noble gases are peaks; group 1 are troughs; decrease down groups
[2, 10, 18].forEach(z => assert(IE1[z] > IE1[z - 1] && IE1[z] > IE1[z + 1]));
assert(ie('He') > ie('Ne') && ie('Ne') > ie('Ar')); assert(ie('Li') > ie('Na') && ie('Na') > ie('K'));
calc('drop B vs Be', ie('Be') - ie('B'), 99); calc('drop O vs N', ie('N') - ie('O'), 88);

// successive ionisation energies: the big jumps give the group and shells
const jumps = (list, f = 3.5) => list.map((v, i) => (i && v / list[i - 1] > f ? i : 0)).filter(Boolean); // index i = electrons removed before the jump
// group = biggest ratio within the first 9 IEs (an s/p-block atom has at most 8 outer electrons)
const groupOf = list => { let best = 1, r = 0; for (let i = 1; i < Math.min(list.length, 9); i++) if (list[i] / list[i - 1] > r) { r = list[i] / list[i - 1]; best = i; } return best; };
const AL = [578, 1817, 2745, 11577, 14842, 18379, 23326, 27465, 31853, 38473, 42647, 201266, 222316];
assert.deepStrictEqual(jumps(AL), [3, 11]); calc('Al shells', 13 - 11, 2); calc('Al group', groupOf(AL), 3);
const SI = [789, 1577, 3232, 4356, 16091, 19805]; calc('Si group', groupOf(SI), 4);
const MG = [738, 1451, 7733, 10541]; calc('Mg group', groupOf(MG), 2);
const XS = [1000, 2252, 3357, 4556, 7004, 8496, 27107]; calc('S group', groupOf(XS), 6);
const NA2 = [496, 4562, 6910]; calc('Na group', groupOf(NA2), 1);
const lg = v => Math.log10(v);
calc('log IE1 Al', Math.round(lg(578) * 100) / 100, 2.76);

// melting points / K across period 3 (and period 2 for homework)
const P3 = [['Na', 371, 'met'], ['Mg', 923, 'met'], ['Al', 933, 'met'], ['Si', 1687, 'cov'], ['P', 317, 'mol'], ['S', 388, 'mol'], ['Cl', 172, 'mol'], ['Ar', 84, 'mol']];
const mp = s => P3.find(r => r[0] === s)[1];
assert(mp('Na') < mp('Mg') && mp('Mg') < mp('Al')); assert(P3.every(r => r[1] <= mp('Si')));
assert(mp('S') > mp('P') && mp('P') > mp('Cl') && mp('Cl') > mp('Ar'));
// electrons per molecule explain S8 > P4 > Cl2 > Ar
const EL = { S8: 16 * 8, P4: 15 * 4, Cl2: 17 * 2, Ar: 18 };
calc('S8 electrons', EL.S8, 128); calc('P4 electrons', EL.P4, 60); calc('Cl2 electrons', EL.Cl2, 34);
assert(EL.S8 > EL.P4 && EL.P4 > EL.Cl2 && EL.Cl2 > EL.Ar);
// delocalised electrons per atom: Na 1, Mg 2, Al 3
['Na', 'Mg', 'Al'].forEach((s, i) => calc('deloc ' + s, i + 1, SYM.indexOf(s) - 10));
const P2 = [['Li', 454], ['Be', 1560], ['B', 2349], ['C', 3823], ['N', 63], ['O', 55], ['F', 53], ['Ne', 25]];
assert(P2[3][1] === Math.max(...P2.map(r => r[1])));

// electron configurations across period 3 (short form)
const ORDER = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6]];
function fill(n) { const o = {}; let l = n; for (const [k, c] of ORDER) { if (l <= 0) break; o[k] = Math.min(c, l); l -= o[k]; } return o; }
const short3 = z => { const o = fill(z); return '[Ne] ' + ['3s', '3p'].filter(k => o[k]).map(k => `${k}^^${o[k]}^^`).join(' '); };
assert.strictEqual(short3(11), '[Ne] 3s^^1^^'); assert.strictEqual(short3(17), '[Ne] 3s^^2^^ 3p^^5^^');
const outer3 = z => (fill(z)['3s'] || 0) + (fill(z)['3p'] || 0);
[11, 12, 13, 14, 15, 16, 17, 18].forEach((z, i) => calc('outer ' + SYM[z], outer3(z), i + 1));

// ======================= local drawing =======================
function ring(s, cx, cy, r, col = 'B9A7DB', o = {}) {
  s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: col, width: o.lw || 1.25, dashType: o.dash } });
}
function orbRow(s, x, y, lab, nOrb, nE) {
  const w = 0.34, h = 0.4;
  label(s, x - 0.5, y, 0.45, `**${lab}**`, { size: 10.5, h, align: 'right', color: C.ink });
  const ups = Math.min(nE, nOrb), downs = Math.max(0, nE - nOrb);
  for (let i = 0; i < nOrb; i++) {
    box(s, x + i * w, y, w, h, C.white, C.ink, { lw: 1.25 });
    if (i < ups) arrow(s, x + i * w + w * 0.33, y + h - 0.06, x + i * w + w * 0.33, y + 0.06, C.red, 1.75);
    if (i < downs) arrow(s, x + i * w + w * 0.67, y + 0.06, x + i * w + w * 0.67, y + h - 0.06, C.blue, 1.75);
  }
  return x + nOrb * w;
}
// flattened honeycomb layer (graphite / graphene), y squashed by k
function honeycomb(s, x0, y0, r, nx, ny, k, col) {
  const pts = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const cx = x0 + i * 1.5 * r, cy = y0 + (j + (i % 2) / 2) * Math.sqrt(3) * r * k;
    const v = [0, 1, 2, 3, 4, 5].map(a => [cx + r * Math.cos(a * Math.PI / 3), cy + r * k * Math.sin(a * Math.PI / 3)]);
    v.forEach((p, a) => { line(s, p[0], p[1], v[(a + 1) % 6][0], v[(a + 1) % 6][1], col, 1.75); pts.push(p); });
  }
  return pts;
}
const BLK = { s: 'F3C1C5', p: 'C9B8E6', d: 'FCE3B6' };
const blockOf = (period, col) => (col <= 2 || (period === 1 && col === 18) ? 's' : col >= 13 ? 'p' : 'd');

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Periodicity',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy` },
    { icon: 'IE', text: 'Ionisation energies: first, successive and the trends across periods and down groups' },
    { icon: '✓', text: 'Ionisation-energy trends, group predictions and melting-point patterns are checked from the data' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.1.1 Periodicity: (a) the periodic table arranged by atomic number, periods and groups; (b) periodicity in electron configuration and the s, p, d blocks; (c)–(f) first ionisation energy, factors, successive ionisation energies and trends; (g) metallic bonding and giant metallic lattices; (h) giant covalent lattices of carbon and silicon; (i) properties of giant metallic and giant covalent structures; (j) melting-point variation across periods 2 and 3. Letters from memory: see SPEC_3_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.1.1 (a)(b)', text: 'Describe the **periodic table**: periods, groups, **periodicity** and the **s, p, d blocks**.' },
  { code: '3.1.1 (c)', text: 'Define **first ionisation energy** and write its equation.' },
  { code: '3.1.1 (d)', text: 'Explain the factors: **nuclear charge, atomic radius, shielding**.' },
  { code: '3.1.1 (e)', text: 'Use **successive ionisation energies** to find the group and shells.' },
  { code: '3.1.1 (f)', text: 'Explain ionisation-energy **trends** across periods 2 and 3 and down a group.' },
  { code: '3.1.1 (g)', text: 'Describe **metallic bonding** and giant metallic lattices.' },
  { code: '3.1.1 (h)(i)', text: 'Describe **giant covalent** lattices (diamond, graphite, graphene, silicon) and their properties.' },
  { code: '3.1.1 (j)', text: 'Explain the **melting-point trend** across periods 2 and 3.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.1.1 (a)–(j), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.1.1', [
  'Ionisation energies use **electron structure** from 2.2.1: sub-shells explain the small drops.',
  'Melting points use **bonding and structure** from 2.2.2: always name the **particles** and the **forces**.',
  'Ionisation-energy equations need **state symbols (g)** every time.',
  'Leads into Group 2 (3.1.2) and the halogens (3.1.3).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.1 • electrons', q: 'Write the electron configuration of **aluminium**.' },
  { from: '2.2.1 • orbitals', q: 'How many electrons can one **orbital** hold, and how must they spin?' },
  { from: '2.2.1 • blocks', q: 'Which **block** of the periodic table is **sulfur** in?' },
  { from: '2.2.2 B • forces', q: 'Name the intermolecular force between **Cl₂** molecules.' },
  { from: '2.2.2 A • ionic', q: 'What is an **ionic bond**?' },
  { from: 'GCSE • metals', q: 'Why can metals **conduct** electricity?' },
], { subtitle: 'Recall from 2.2.1, 2.2.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. 1s² 2s² 2p⁶ 3s² 3p¹.\n2. Two, with opposite spins.\n3. p-block.\n4. London forces (induced dipole–dipole).\n5. Electrostatic attraction between oppositely charged ions.\n6. Delocalised electrons can move through the structure.' }), 'Retrieval starter');

// ======================= 5 PERIODIC TABLE =======================
reg(D.contentSlide({
  title: 'The Periodic Table and Its Blocks',
  subtitle: 'Specification 3.1.1 (a)–(b)',
  tag: '3.1.1 (a)', caption: 'periods 1–4: the block is the sub-shell that holds the highest-energy electron',
  draw: (s, p) => {
    const x0 = 0.85, y0 = 1.75, cw = 0.3, ch = 0.42;
    for (let col = 1; col <= 18; col++) label(s, x0 + (col - 1) * cw - 0.05, y0 - 0.3, cw + 0.1, String(col), { size: 7.5, h: 0.22, color: C.grey });
    let z = 1;
    for (let per = 1; per <= 4; per++) {
      label(s, x0 - 0.35, y0 + (per - 1) * ch, 0.3, String(per), { size: 9, h: ch, bold: true, color: C.grey });
      for (let col = 1; col <= 18; col++) {
        const present = per === 1 ? col === 1 || col === 18 : per <= 3 ? col <= 2 || col >= 13 : true;
        if (!present) continue;
        const b = blockOf(per, col);
        box(s, x0 + (col - 1) * cw, y0 + (per - 1) * ch, cw, ch, BLK[b], 'FFFFFF', { lw: 0.75 });
        label(s, x0 + (col - 1) * cw, y0 + (per - 1) * ch, cw, SYM[z], { size: 7.5, h: ch, bold: per === 3, color: C.ink });
        z++;
      }
    }
    calc('periods 1-4 element count', z - 1, 36);
    [['s-block', 's', 0.85], ['d-block', 'd', 2.6], ['p-block', 'p', 4.6]].forEach(([t, b, x]) => { box(s, x, 3.7, 0.3, 0.26, BLK[b], null); label(s, x + 0.36, 3.68, 1.2, t, { size: 10.5, h: 0.3, align: 'left' }); });
    box(s, 0.75, 4.2, 5.5, 1.45, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.25, 5.2, '**Periodicity:** a repeating trend in properties across each period, e.g. electron configuration, ionisation energy, structure and melting point.', { size: 11, h: 1.35, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Elements are arranged in order of **increasing atomic number**.',
    '**Periods** (rows) show **repeating trends**; a new period starts a new **shell**.',
    '**Groups** (columns) have the **same outer-shell configuration**, so **similar chemical properties**.',
    'The **block** (s, p, d) is the sub-shell holding the **highest-energy** electron.',
  ],
  worked: { head: 'Worked example', q: 'Phosphorus is [Ne] 3s² 3p³. Give its period, group and block.',
    steps: [['Period', 'outer shell n = 3: period 3'], ['Group', '5 outer electrons: group 15'], ['Block', 'highest-energy electron in 3p: p-block']], size: 11 },
  workedH: 1.75,
  qc: 'Calcium is [Ar] 4s². Give its period, group and block.',
  notes: 'QUICK CHECK ANSWER: period 4, group 2, s-block.\nSpec 3.1.1 (a) arrangement by atomic number, periods and groups; (b) periodicity in electron configuration; s, p and d blocks. He is drawn as s-block (1s²) although placed in group 18. Element count checked (36 in periods 1–4).',
}), '3.1.1 (a)(b) Periodic table');

// ======================= 6 CONFIGURATION ACROSS PERIOD 3 =======================
reg(D.contentSlide({
  title: 'Periodicity in Electron Configuration',
  subtitle: 'Specification 3.1.1 (b)',
  tag: '3.1.1 (b)', caption: 'period 3: one extra electron each time, filling 3s then 3p',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [11, 12, 13, 14, 15, 16, 17, 18].map((z, i) => [SYM[z], String(z), short3(z).replace(/\^\^(\d+)\^\^/g, (m, d) => '⁰¹²³⁴⁵⁶'[d]), String(outer3(z)), z <= 12 ? 's' : 'p']);
    s.addTable([[HDR('Element'), HDR('Z'), HDR('Configuration'), HDR('Outer e⁻'), HDR('Block')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.0, 0.6, 2.0, 1.0, 0.9], rowH: 0.36, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 5.0, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 5.0, 5.2, 'Period 2 shows the **same pattern** with 2s then 2p: Li [He] 2s¹ to Ne [He] 2s² 2p⁶.', { size: 11, h: 0.7, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Across a period, each element has **one more proton** and **one more electron**.',
    'Electrons fill the **same shell**: s sub-shell first, then p.',
    'The pattern **repeats** in the next period with the next shell: this is **periodicity**.',
    'Elements in the same group have the **same outer configuration** (e.g. Li 2s¹, Na 3s¹, K 4s¹).',
  ],
  worked: { head: 'Exam technique', q: 'Why do Na and K have similar chemical properties?',
    steps: [['Configs', 'Na [Ne] 3s¹; K [Ar] 4s¹'], ['Same', 'one electron in the outer s sub-shell'], ['Answer', 'same outer configuration, so they react similarly']], size: 11 },
  workedH: 1.75,
  qc: 'Give the outer configuration shared by all group 16 elements.',
  notes: 'QUICK CHECK ANSWER: ns² np⁴.\nSpec 3.1.1 (b)(i): periodic trend in electron configurations across periods 2 and 3. Configurations generated by the Aufbau filling in the build script; outer-electron counts asserted.',
}), '3.1.1 (b) Configurations');

// ======================= 7 FIRST IONISATION ENERGY =======================
reg(D.contentSlide({
  title: 'First Ionisation Energy',
  subtitle: 'Specification 3.1.1 (c)–(d)',
  tag: '3.1.1 (c)', caption: 'sodium atom: the 3s electron is attracted by the nucleus, shielded by 10 inner electrons',
  draw: (s, p) => {
    const cx = 2.3, cy = 3.2;
    ring(s, cx, cy, 0.55); ring(s, cx, cy, 1.0); ring(s, cx, cy, 1.5);
    ball(s, cx, cy, 0.3, 'F3C1C5', C.red, 1.5); label(s, cx - 0.3, cy - 0.13, 0.6, '**11+**', { size: 10, h: 0.26 });
    [[0.55, [90, 270]], [1.0, [0, 45, 90, 135, 180, 225, 270, 315]]].forEach(([r, as]) => as.forEach(a => ball(s, cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180), 0.06, C.blue, C.blue)));
    const ex = cx + 1.5 * Math.cos(Math.PI / 4), ey = cy - 1.5 * Math.sin(Math.PI / 4);
    ball(s, ex, ey, 0.08, C.red, C.red);
    arrow(s, ex - 0.12, ey + 0.12, cx + 0.3, cy - 0.3, C.green, 1.75, { dash: 'dash' });
    label(s, 4.0, 1.6, 2.2, '**outer electron** (3s)', { size: 10.5, align: 'left', h: 0.28, color: C.red });
    label(s, 4.0, 2.4, 2.2, '**attraction** to the nucleus', { size: 10.5, align: 'left', h: 0.28, color: C.green });
    label(s, 4.0, 3.05, 2.2, '**shielding**: inner shells repel', { size: 10.5, align: 'left', h: 0.28, color: C.blue });
    label(s, 4.0, 3.7, 2.2, '**radius**: distance from nucleus', { size: 10.5, align: 'left', h: 0.28, color: C.grey });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, '**Na(g) → Na⁺(g) + e⁻**   ΔH = +496 kJ mol⁻¹', { size: 13, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    '**First ionisation energy:** the energy needed to remove **one electron** from **each atom** in **one mole** of **gaseous atoms** to form one mole of **gaseous 1+ ions**.',
    'Equation: **X(g) → X⁺(g) + e⁻**. Always endothermic.',
    'Three factors: **nuclear charge** (more protons, more attraction), **atomic radius** (further away, less attraction), **shielding** (inner electrons repel the outer electron).',
  ],
  worked: { head: 'Exam technique', q: 'Write the equation for the first ionisation energy of chlorine.',
    steps: [['Particle', 'one Cl atom, not Cl₂'], ['States', 'gaseous atom → gaseous 1+ ion'], ['Answer', 'Cl(g) → Cl⁺(g) + e⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for the first ionisation energy of magnesium.',
  notes: 'QUICK CHECK ANSWER: Mg(g) → Mg⁺(g) + e⁻.\nSpec 3.1.1 (c) first ionisation energy and successive ionisation energies; (d) factors: atomic radius, nuclear charge, electron shielding. Na first IE 496 kJ mol⁻¹ (data book).',
}), '3.1.1 (c)(d) First IE');

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.1.1 (a)–(d) • periodic table and first ionisation energy', [
  { q: 'Silicon is [Ne] 3s² 3p². State its period and block.', marks: 1, ms: 'Period 3 and p-block (1).' },
  { q: 'Define **first ionisation energy**.', marks: 3, ms: 'Energy to remove one electron from each atom (1); in one mole of gaseous atoms (1); to form one mole of gaseous 1+ ions (1).' },
  { q: 'Write an equation, with state symbols, for the first ionisation energy of potassium.', marks: 1, ms: 'K(g) → K⁺(g) + e⁻ (1).' },
  { q: 'State one factor, other than nuclear charge, that affects ionisation energy.', marks: 1, ms: 'Atomic radius or electron shielding (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 SUCCESSIVE IONISATION ENERGIES =======================
reg(D.contentSlide({
  title: 'Successive Ionisation Energies',
  subtitle: 'Specification 3.1.1 (c)(e)',
  tag: '3.1.1 (e)', caption: 'aluminium: the big jumps show the electrons in each shell (2, 8, 3)',
  draw: (s, p) => {
    const g = { x: 1.45, y: 1.6, w: 4.6, h: 3.3, xmin: 0, xmax: 13, xstep: 1, ymin: 2.5, ymax: 6.0, ystep: 0.5, xlabel: 'electron removed', ylabel: 'log₁₀(IE)', grid: true };
    axes(s, g);
    const pts = AL.map((v, i) => [i + 1, lg(v)]);
    plotLine(s, g, pts, C.blue, 1.75); points(s, g, pts, C.blue);
    [[1, 3, 'shell 3: 3 e⁻', C.red], [4, 11, 'shell 2: 8 e⁻', C.blue], [12, 13, 'shell 1', C.green]].forEach(([a, b, t, col]) => {
      const y = py(g, Math.max(...AL.slice(a - 1, b).map(lg))) - 0.45;
      line(s, px(g, a) - 0.08, y, px(g, b) + 0.08, y, col, 1.5);
      label(s, px(g, a) - 0.5, y - 0.28, px(g, b) - px(g, a) + 1.0, t, { size: 9.5, bold: true, h: 0.26, color: col });
    });
    label(s, px(g, 3.5) + 0.05, py(g, 3.75), 1.0, 'big jump', { size: 9.5, h: 0.24, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Second ionisation energy:** X⁺(g) → X²⁺(g) + e⁻; and so on.',
    'Each successive IE is **larger**: the electron is removed from an increasingly **positive ion**, and the **radius** decreases.',
    'A **big jump** means the electron is now coming from a shell **closer to the nucleus** with **less shielding**.',
    'The number of electrons **before the first big jump** = the **group** (for s- and p-block elements).',
  ],
  worked: { head: 'Exam technique', q: 'Why is there a big jump between the 3rd and 4th IEs of Al?',
    steps: [['3rd', 'last electron from shell 3'], ['4th', 'from shell 2: closer, less shielded'], ['Answer', 'much stronger attraction, much more energy']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for the third ionisation energy of aluminium.',
  notes: `QUICK CHECK ANSWER: Al²⁺(g) → Al³⁺(g) + e⁻.\nSpec 3.1.1 (c)(e): successive ionisation energies and deducing the number of electrons in each shell and the group. Al data (kJ mol⁻¹): ${AL.join(', ')}. Plotted as log₁₀ so all 13 values fit. Jumps detected in the build script at positions 3→4 and 11→12.`,
}), '3.1.1 (e) Successive IEs');

// ======================= 10 PRACTICE: SUCCESSIVE IEs =======================
{
  const s = D.contentHeader('Practice: Using Successive Ionisation Energies', 'Specification 3.1.1 (e) • find the biggest jump, count the electrons before it', { tag: '3.1.1 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A period 3 element has successive IEs (kJ mol⁻¹): ${SI.join(', ')}. Identify it.`,
    [['Ratios', `${SI[1]}/${SI[0]} ≈ 2.0 … ${SI[4]}/${SI[3]} ≈ ${(SI[4] / SI[3]).toFixed(1)}`], ['Jump', 'biggest jump between the 4th and 5th'], ['Group', '4 outer electrons: group 14'], ['Answer', 'period 3, group 14: silicon']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Element A: ${MG.join(', ')}. Which group is A in?`,
    `**2** Element B (period 3): ${XS.join(', ')}. Identify B.`,
    `**3** Element C: ${NA2.join(', ')}. Which group is C in?`,
    '**4** Explain why the 2nd IE of any element is larger than its 1st.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many electrons are in the **outer shell** of element B?');
  D.notes(s, `YOUR TURN ANSWERS: 1) jump after the 2nd: group 2. 2) jump after the 6th (8496 → 27107): group 16, period 3: sulfur. 3) jump after the 1st: group 1. 4) the electron is removed from a positive ion (more attraction per electron, smaller radius), so more energy is needed.\nQUICK CHECK: 6.\nGroups found by the largest ratio in the build script (Si 4, Mg 2, S 6, Na 1).`);
  reg(s, 'Practice: successive IEs');
}

// ======================= 11 TRENDS IN FIRST IE =======================
reg(D.contentSlide({
  title: 'Trends in First Ionisation Energy',
  subtitle: 'Specification 3.1.1 (f)',
  tag: '3.1.1 (f)', caption: 'first ionisation energies of H to Ca: peaks at the noble gases, troughs at group 1',
  draw: (s, p) => {
    const g = { x: 1.45, y: 1.6, w: 4.6, h: 3.4, xmin: 0, xmax: 20, xstep: 2, ymin: 0, ymax: 2500, ystep: 500, xlabel: 'atomic number', ylabel: 'IE / kJ mol⁻¹', grid: true };
    axes(s, g);
    const pts = IE1.slice(1).map((v, i) => [i + 1, v]);
    plotLine(s, g, pts, C.blue, 1.75); points(s, g, pts, C.blue);
    pts.forEach(([z, v]) => { const hi = [2, 10, 18].includes(z), lo = [3, 11, 19].includes(z); label(s, px(g, z) - 0.2, py(g, v) + (lo || [5, 8, 13, 16].includes(z) ? 0.06 : -0.27), 0.4, SYM[z], { size: 8, bold: hi || lo, h: 0.2, color: hi ? C.red : lo ? C.green : C.ink }); });
    box(s, 0.75, 5.35, 5.5, 0.35, C.cream, null);
    label(s, 0.85, 5.35, 5.3, '**Down a group:** IE falls (larger radius, more shielding).', { size: 10.5, h: 0.35, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Across a period:** IE generally **increases**: more protons (nuclear charge up), **similar shielding** (same shell), **smaller radius**.',
    '**Down a group:** IE **decreases**: **larger radius** and **more shielding** outweigh the extra protons.',
    'Group 1 elements are the **troughs**; noble gases are the **peaks**.',
    'There are **small drops** at groups 13 and 16: explained by **sub-shells** (next slide).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why the first IE of Na is lower than that of Li.',
    steps: [['Radius', 'Na outer electron in shell 3: further from nucleus'], ['Shielding', 'more inner shells'], ['Answer', 'weaker attraction: less energy needed']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why neon has a higher first IE than lithium.',
  notes: 'QUICK CHECK ANSWER: Ne has more protons (10 vs 3); same shell so similar shielding; smaller radius: stronger attraction for the outer electron.\nSpec 3.1.1 (f): trends in first IE down a group and across periods 2 and 3. Data (kJ mol⁻¹): ' + IE1.slice(1).map((v, i) => `${SYM[i + 1]} ${v}`).join(', ') + '. Peaks, troughs and drops asserted.',
}), '3.1.1 (f) IE trends');

// ======================= 12 SMALL DROPS =======================
reg(D.contentSlide({
  title: 'The Small Drops: Sub-shells and Pairing',
  subtitle: 'Specification 3.1.1 (f)',
  tag: '3.1.1 (f)', caption: 'orbital boxes for the outer sub-shells of Be, B, N and O',
  draw: (s, p) => {
    const row = (y, sym, z, subs, t, col) => {
      label(s, 0.75, y, 0.6, `**${sym}**`, { size: 13, h: 0.4, color: col });
      let x = 1.35; subs.forEach(([lab, n, e]) => { x = orbRow(s, x + 0.5, y, lab, n, e) + 0.05; });
      label(s, 0.75, y + 0.42, 5.4, t, { size: 10, h: 0.26, align: 'left', color: C.grey });
      label(s, 4.75, y, 1.5, `${IE1[z]} kJ mol⁻¹`, { size: 10.5, h: 0.4, bold: true, color: col, align: 'right' });
    };
    row(1.6, 'Be', 4, [['2s', 1, 2], ['2p', 3, 0]], 'outer electron in 2s', C.ink);
    row(2.4, 'B', 5, [['2s', 1, 2], ['2p', 3, 1]], 'outer electron in 2p: higher energy, so easier to remove', C.red);
    line(s, 0.75, 3.2, 6.25, 3.2, C.line, 1);
    row(3.4, 'N', 7, [['2s', 1, 2], ['2p', 3, 3]], 'three unpaired 2p electrons', C.ink);
    row(4.2, 'O', 8, [['2s', 1, 2], ['2p', 3, 4]], 'one 2p orbital paired: repulsion makes it easier to remove', C.red);
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, 'The same drops happen in period 3: **Mg → Al** (3p) and **P → S** (paired 3p).', { size: 11, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**Be → B:** boron\'s outer electron is in a **2p** sub-shell, which is **higher in energy** (and slightly further out) than 2s, so it is **easier to remove**.',
    '**N → O:** oxygen has a **pair** of electrons in one 2p orbital; **electron–electron repulsion** makes one of them **easier to remove**.',
    'Use **sub-shell** words, not just "shell", in these answers.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why the first IE of S is lower than that of P.',
    steps: [['P', '3p³: all three 3p electrons unpaired'], ['S', '3p⁴: two electrons paired in one 3p orbital'], ['Answer', 'pair repulsion: less energy to remove one']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why aluminium has a lower first IE than magnesium.',
  notes: `QUICK CHECK ANSWER: Al's outer electron is in a 3p sub-shell, higher in energy than Mg's 3s, so it is easier to remove (despite one more proton).\nSpec 3.1.1 (f): small decreases explained by sub-shell energies and electron pairing. Data: Be ${ie('Be')}, B ${ie('B')}, N ${ie('N')}, O ${ie('O')}; Mg ${ie('Mg')}, Al ${ie('Al')}, P ${ie('P')}, S ${ie('S')} kJ mol⁻¹ (drops asserted).`,
}), '3.1.1 (f) Small drops');

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.1.1 (e)–(f) • successive IEs and trends', [
  { q: `An element has successive IEs (kJ mol⁻¹): ${MG.join(', ')}. State its group and explain.`, marks: 2, ms: 'Group 2 (1); big jump between the 2nd and 3rd IE: third electron comes from an inner shell (1).' },
  { q: 'Explain why first ionisation energy decreases down group 1.', marks: 2, ms: 'Larger atomic radius / more shells (1); more shielding, so weaker attraction for the outer electron (1).' },
  { q: 'Explain why oxygen has a lower first ionisation energy than nitrogen.', marks: 2, ms: 'In O, two electrons are paired in one 2p orbital (1); repulsion between them makes one easier to remove (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 METALLIC BONDING =======================
reg(D.contentSlide({
  title: 'Metallic Bonding',
  subtitle: 'Specification 3.1.1 (g)(i)',
  tag: '3.1.1 (g)', caption: 'a giant metallic lattice: cations in a sea of delocalised electrons',
  draw: (s, p) => {
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x = 1.1 + c * 0.85, y = 1.75 + r * 0.72;
      ball(s, x, y, 0.27, 'F3C1C5', C.red, 1.25); label(s, x - 0.27, y - 0.13, 0.54, '**+**', { size: 12, h: 0.26, color: C.red });
    }
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    // electrons scattered through the lattice, kept clear of the cations
    let placed = 0, tries = 0;
    while (placed < 34 && tries++ < 5000) {
      const x = 0.85 + rnd() * 4.75, y = 1.5 + rnd() * 2.65;
      let ok = true; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if (Math.hypot(x - 1.1 - c * 0.85, y - 1.75 - r * 0.72) < 0.36) ok = false;
      if (ok) { ball(s, x, y, 0.05, C.blue, C.blue); placed++; }
    }
    calc('electrons drawn', placed, 34);
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**Metallic bond:** strong electrostatic attraction between **cations** and **delocalised electrons**.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**Giant metallic lattice:** positive ions in a regular lattice, with outer electrons **delocalised** across the whole structure.',
    '**High melting points:** strong attraction between cations and delocalised electrons needs a lot of energy to overcome.',
    '**Conduct electricity** (solid and liquid): **delocalised electrons** move through the structure.',
    '**Malleable and ductile:** layers of ions can slide; the electrons still hold them. **Insoluble** in water.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why magnesium has a higher melting point than sodium.',
    steps: [['Ions', 'Mg²⁺ vs Na⁺: higher charge, smaller'], ['Electrons', 'Mg gives 2 delocalised e⁻ per atom, Na gives 1'], ['Answer', 'stronger metallic bonding: more energy needed']], size: 11 },
  workedH: 1.75,
  qc: 'Why can a solid metal conduct electricity but a solid ionic compound cannot?',
  notes: 'QUICK CHECK ANSWER: the metal has delocalised electrons free to move; in a solid ionic compound the ions are fixed in the lattice.\nSpec 3.1.1 (g)(i) metallic bonding; (ii) giant metallic lattice; (i) properties: high mp/bp, conductivity, insolubility. The electrons are drawn as a fixed sketch (a seeded scatter), not real positions.',
}), '3.1.1 (g) Metallic bonding');

// ======================= 15 GIANT COVALENT =======================
reg(D.contentSlide({
  title: 'Giant Covalent Lattices',
  subtitle: 'Specification 3.1.1 (h)–(i)',
  tag: '3.1.1 (h)', caption: 'graphite layers (left) and a diamond carbon with four bonds (right)',
  draw: (s, p) => {
    honeycomb(s, 1.15, 1.75, 0.33, 4, 2, 0.45, C.ink);
    honeycomb(s, 1.15, 2.95, 0.33, 4, 2, 0.45, C.ink);
    [1.5, 2.4].forEach(x => line(s, x, 2.3, x, 2.9, C.green, 1.5, { dash: 'dash' }));
    label(s, 0.75, 3.55, 2.9, 'weak London forces between layers', { size: 9.5, h: 0.26, color: C.green });
    const cx = 5.1, cy = 2.55;
    [[0, -0.7], [-0.65, 0.3], [0.65, 0.3], [0.15, 0.6]].forEach(([dx, dy]) => { line(s, cx, cy, cx + dx, cy + dy, C.ink, 2); ball(s, cx + dx, cy + dy, 0.13, '4A4A4A', '222222'); });
    ball(s, cx, cy, 0.16, '6A3FA0', '4A2C8A'); label(s, 4.1, 3.4, 2.0, 'diamond: tetrahedral', { size: 9.5, h: 0.26, color: C.grey });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Diamond', '4', 'no', 'very high, very hard'], ['Graphite', '3', 'yes (in layers)', 'very high, soft'], ['Graphene', '3', 'yes', 'very high, strong'], ['Silicon', '4', 'semiconductor', 'very high']];
    s.addTable([[HDR('Structure'), HDR('Bonds per atom'), HDR('Conducts?'), HDR('Melting point')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: j ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.95, w: 5.5, colW: [1.1, 1.2, 1.4, 1.8], rowH: 0.33, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Giant covalent lattice:** a network of atoms held by **strong covalent bonds** (C in diamond, graphite and graphene; Si).',
    '**Very high melting points:** many strong covalent bonds must be broken.',
    '**Insoluble** in all solvents. Most **do not conduct**.',
    '**Graphite and graphene conduct:** each C uses **3** electrons in bonds; the 4th is **delocalised**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why graphite conducts electricity but diamond does not.',
    steps: [['Graphite', 'each C bonded to 3 others: one delocalised e⁻ per C'], ['Diamond', 'each C bonded to 4: all outer electrons in bonds'], ['Answer', 'only graphite has mobile electrons']], size: 11 },
  workedH: 1.75,
  qc: 'Why does silicon have a very high melting point?',
  notes: 'QUICK CHECK ANSWER: giant covalent lattice: many strong covalent bonds must be broken.\nSpec 3.1.1 (h) giant covalent lattices of carbon (diamond, graphite, graphene) and silicon; (i) properties: high mp/bp, insolubility, conductivity (graphite and graphene). Silicon is a semiconductor (not required in depth).',
}), '3.1.1 (h)(i) Giant covalent');

// ======================= 16 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.1.1 (g)–(i) • metallic and giant covalent', [
  { q: 'Describe **metallic bonding**.', marks: 2, ms: 'Strong electrostatic attraction (1); between cations and delocalised electrons (1).' },
  { q: 'Explain why metals conduct electricity.', marks: 1, ms: 'Delocalised electrons can move through the structure (1).' },
  { q: 'Explain why diamond has a very high melting point.', marks: 2, ms: 'Giant covalent lattice (1); many strong covalent bonds must be broken (1).' },
  { q: 'Explain why graphene can conduct electricity.', marks: 1, ms: 'Each carbon has one delocalised electron, free to move (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 17 MELTING POINTS ACROSS A PERIOD =======================
const STR = { met: ['F5A742', 'giant metallic'], cov: ['6A3FA0', 'giant covalent'], mol: ['5B7FD1', 'simple molecular'] };
reg(D.contentSlide({
  title: 'Melting Points Across Period 3',
  subtitle: 'Specification 3.1.1 (j)',
  tag: '3.1.1 (j)', caption: 'melting points of Na to Ar (K), coloured by structure',
  draw: (s, p) => {
    const g = { x: 1.45, y: 1.6, w: 4.6, h: 3.1, xmin: 0, xmax: 8, xstep: 8, ymin: 0, ymax: 1800, ystep: 300, ylabel: 'melting point / K', grid: true, fmt: () => '', yfmt: v => String(v) };
    axes(s, g);
    P3.forEach(([el, m, t], i) => {
      const x = px(g, i + 0.18), w = px(g, i + 0.82) - x;
      box(s, x, py(g, m), w, py(g, 0) - py(g, m), STR[t][0], null);
      label(s, x - 0.1, py(g, 0) + 0.05, w + 0.2, `**${el}**`, { size: 10, h: 0.24 });
      label(s, x - 0.2, py(g, m) - 0.24, w + 0.4, String(m), { size: 8.5, h: 0.22, color: C.grey });
    });
    Object.values(STR).forEach(([c, t], i) => { box(s, 0.9 + i * 1.85, 5.25, 0.26, 0.26, c, null); label(s, 1.22 + i * 1.85, 5.22, 1.6, t, { size: 10, h: 0.32, align: 'left' }); });
  },
  head: 'Key ideas',
  lines: [
    '**Na → Al:** giant metallic; mp **rises**: ion charge increases and more delocalised electrons, so **stronger metallic bonding**.',
    '**Si:** giant covalent: **highest** mp, many strong covalent bonds to break.',
    '**P₄, S₈, Cl₂, Ar:** simple molecular: **low** mp, only **London forces** to overcome.',
    'S₈ > P₄ > Cl₂ > Ar: **more electrons**, stronger London forces.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the melting point of sulfur higher than that of chlorine?',
    steps: [['Structure', 'both simple molecular: London forces'], ['Electrons', `S₈ has ${EL.S8}, Cl₂ has ${EL.Cl2}`], ['Answer', 'S₈ has stronger London forces: more energy']], size: 11 },
  workedH: 1.75,
  qc: 'Name the particles and the forces broken when silicon melts.',
  notes: `QUICK CHECK ANSWER: Si atoms; covalent bonds.\nSpec 3.1.1 (j): variation in melting points across periods 2 and 3 in terms of structure and bonding. Melting points (K): ${P3.map(r => `${r[0]} ${r[1]}`).join(', ')} (data book, rounded; P white, S rhombic). Period 2: ${P2.map(r => `${r[0]} ${r[1]}`).join(', ')} (C approximate, sublimes). Trends and electron counts asserted.`,
}), '3.1.1 (j) Melting points');

// ======================= 18 PRACTICE: EXPLAINING MELTING POINTS =======================
{
  const s = D.contentHeader('Practice: Explaining Melting Points', 'Specification 3.1.1 (j) • structure → particles → forces → energy', { tag: '3.1.1 (j)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain why silicon has a much higher melting point than phosphorus.',
    [['Si structure', 'giant covalent lattice of Si atoms'], ['Si forces', 'many strong covalent bonds broken'], ['P structure', 'simple molecular P₄'], ['P forces', 'only weak London forces overcome'], ['Answer', 'far more energy needed to melt Si']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Explain why the melting point increases from Na to Al.',
    '**2** Explain why phosphorus has a higher melting point than argon.',
    '**3** Carbon (period 2) has a melting point of about 3800 K. Explain why nitrogen melts at only 63 K.',
    '**4** Name the structure of each period 2 element Li to Ne.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which **two** words must every melting-point answer name?');
  D.notes(s, `YOUR TURN ANSWERS: 1) giant metallic; ion charge rises (Na⁺, Mg²⁺, Al³⁺), ions get smaller and more delocalised electrons per atom (1, 2, 3), so stronger attraction. 2) P₄ has ${EL.P4} electrons vs Ar ${EL.Ar}: stronger London forces. 3) carbon: giant covalent, strong covalent bonds broken; nitrogen: simple molecular N₂, weak London forces only. 4) Li, Be giant metallic; B, C giant covalent; N₂, O₂, F₂ simple molecular; Ne monatomic (simple).\nQUICK CHECK: the particles and the forces (bonds) between them.`);
  reg(s, 'Practice: melting points');
}

// ======================= 19 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 3.1.1 (j) • melting points across a period', [
  { q: 'Explain why aluminium has a higher melting point than sodium.', marks: 2, ms: 'Al³⁺ has higher charge / more delocalised electrons (1); stronger metallic bonding, more energy to overcome (1).' },
  { q: 'Explain why chlorine has a low melting point.', marks: 2, ms: 'Simple molecular, weak London forces between Cl₂ molecules (1); little energy needed (1).' },
  { q: 'Explain why sulfur has a higher melting point than phosphorus.', marks: 2, ms: 'S₈ has more electrons than P₄ (1); stronger London forces (1).' },
]);
reg(R4.s, 'Recap 4');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Periodicity', 'Repeating trend in properties across periods.'],
  ['Period', 'Row: elements with the same number of shells.'],
  ['Group', 'Column: same outer-shell configuration.'],
  ['s, p, d blocks', 'Sub-shell holding the highest-energy electron.'],
  ['First ionisation energy', 'Energy to form 1 mol of gaseous 1+ ions.'],
  ['Successive IEs', 'Removing electrons one at a time.'],
  ['Nuclear charge', 'Number of protons in the nucleus.'],
  ['Atomic radius', 'Distance of the outer electrons from the nucleus.'],
  ['Shielding', 'Repulsion of outer electrons by inner shells.'],
  ['Sub-shell', 's, p or d: affects the small IE drops.'],
  ['Electron pairing', 'Repulsion in a full orbital lowers IE.'],
  ['Metallic bond', 'Attraction: cations and delocalised electrons.'],
  ['Delocalised electrons', 'Electrons free to move through a structure.'],
  ['Giant covalent', 'Network of atoms joined by covalent bonds.'],
  ['Graphene', 'Single layer of graphite: conducts, strong.'],
  ['Simple molecular', 'Small molecules held by weak forces.'],
], { notes: 'Cover-and-recall. Melting-point answers: name the structure, the particles and the forces or bonds broken.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('This question is about the elements of period 3, sodium to argon.', [
  { l: 'a', q: 'Write an equation, with state symbols, for the first ionisation energy of sulfur.', marks: 1, ms: 'S(g) → S⁺(g) + e⁻ (1).' },
  { l: 'b', q: 'Explain the general increase in first ionisation energy from Na to Ar.', marks: 3, ms: 'Nuclear charge increases (1); same shell / similar shielding (1); smaller radius, stronger attraction for outer electron (1).' },
  { l: 'c', q: 'Explain why the first ionisation energy of Al is lower than that of Mg.', marks: 2, ms: 'Al outer electron in a 3p sub-shell (1); higher in energy than 3s, so easier to remove (1).' },
  { l: 'd', q: `Successive IEs of a period 3 element are: ${SI.join(', ')} kJ mol⁻¹. Identify the element and explain.`, marks: 2, ms: 'Silicon (1); big jump after the 4th IE, so 4 outer electrons / group 14 (1).' },
  { l: 'e', q: 'Explain why silicon has the highest melting point in period 3.', marks: 2, ms: 'Giant covalent lattice (1); many strong covalent bonds broken (1).' },
  { l: 'f', q: 'Explain why sulfur has a higher melting point than chlorine.', marks: 3, ms: 'Both simple molecular (1); S₈ has more electrons than Cl₂ (1); stronger London forces need more energy (1).' },
], 13, { subtitle: 'Specification 3.1.1 (c)–(j) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define first ionisation energy and write the equation for the first IE of calcium.', marks: 3, ms: 'Definition: one electron from each atom in one mole of gaseous atoms (1) to form one mole of gaseous 1+ ions (1); Ca(g) → Ca⁺(g) + e⁻ (1).' },
  { n: '2', q: `Successive IEs of element Q are ${XS.join(', ')} kJ mol⁻¹. Give the group of Q and explain.`, marks: 2, ms: 'Group 16 (1); big jump between the 6th and 7th IE: 7th from an inner shell (1).' },
  { n: '3', q: 'Explain why the first ionisation energy of boron is lower than that of beryllium.', marks: 2, ms: 'B outer electron in 2p (1); higher energy than 2s, easier to remove (1).' },
  { n: '4', q: 'Explain why graphite conducts electricity and has a high melting point.', marks: 4, ms: 'Each C bonded to 3 others (1); one delocalised electron per C, which can move (1); giant covalent (1); many strong covalent bonds to break (1).' },
  { n: '5', q: '**Extended response.** Describe and explain the trend in melting points across period 2 from lithium to neon.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Li and Be: giant metallic; Be higher (Be²⁺, two delocalised electrons per atom, stronger metallic bonding).',
    'B and C: giant covalent lattices; very high melting points; many strong covalent bonds broken.',
    'C (diamond / graphite) has the highest melting point in period 2.',
    'N₂, O₂, F₂: simple molecular; low melting points; weak London forces between molecules.',
    'Ne: monatomic; lowest melting point; weakest London forces (fewest electrons per particle).',
    'Always link: structure → particles → forces / bonds broken → energy needed.',
  ], 'Level 3 answers describe the pattern (rise to C, then sharp fall) AND explain each structure type with the forces or bonds broken.');
}
D.homework('Answer every question. Name the structure and the forces each time.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3, R4].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.1.1_Periodicity.pptx')).then(() => { console.log(SLIDES.join('\n')); });
