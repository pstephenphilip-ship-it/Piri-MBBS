// build_3_1_2.js — OCR A Level Chemistry A (H432) 3.1.2 Group 2:
// redox reactions with oxygen, water and dilute acids; reactivity trend from ionisation energies;
// oxides and hydroxides with water (alkalinity trend); uses of Group 2 compounds as bases.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_1_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, Mr, mrCheck, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.1.2',
  title: 'Group 2',
  subtitle: 'Redox reactions, the reactivity trend, oxides and hydroxides, and uses as bases',
  specRange: '3.1.2 (a)–(e)',
  paper: 'Papers 1 and 3',
  keywords: ['Alkaline earth metals', 'Redox', 'Ionisation energy', 'Reactivity', 'Hydroxide', 'Antacid'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3); // 3 s.f., half-up, keeps trailing zeros

// ======================= DATA (checked) =======================
const G2 = [
  // sym, Z, config, IE1, IE2 (kJ mol−1), metallic radius (pm), flame colour
  ['Mg', 12, '[Ne] 3s²', 738, 1451, 160, 'bright white light'],
  ['Ca', 20, '[Ar] 4s²', 590, 1145, 197, 'brick red'],
  ['Sr', 38, '[Kr] 5s²', 550, 1064, 215, 'crimson'],
  ['Ba', 56, '[Xe] 6s²', 503, 965, 222, 'pale green'],
];
const SUM = G2.map(r => r[3] + r[4]);
for (let i = 1; i < G2.length; i++) { assert(SUM[i] < SUM[i - 1]); assert(G2[i][5] > G2[i - 1][5]); assert(G2[i][1] > G2[i - 1][1]); }
calc('Mg IE1+IE2', SUM[0], 2189); calc('Ba IE1+IE2', SUM[3], 1468);
// approximate pH of saturated hydroxide solutions rises down the group
const PH = [['Mg(OH)₂', 10], ['Ca(OH)₂', 12], ['Sr(OH)₂', 13], ['Ba(OH)₂', 13.5]];
for (let i = 1; i < PH.length; i++) assert(PH[i][1] > PH[i - 1][1]);

// equations (atoms, charges and state symbols asserted)
eq('Mg O2', [[2, 'Mg', 's'], [1, 'O2', 'g']], [[2, 'MgO', 's']]);
eq('Ca O2', [[2, 'Ca', 's'], [1, 'O2', 'g']], [[2, 'CaO', 's']]);
eq('Ca H2O', [[1, 'Ca', 's'], [2, 'H2O', 'l']], [[1, 'Ca(OH)2', 'aq'], [1, 'H2', 'g']]);
eq('Sr H2O', [[1, 'Sr', 's'], [2, 'H2O', 'l']], [[1, 'Sr(OH)2', 'aq'], [1, 'H2', 'g']]);
eq('Ba H2O', [[1, 'Ba', 's'], [2, 'H2O', 'l']], [[1, 'Ba(OH)2', 'aq'], [1, 'H2', 'g']]);
eq('Mg steam', [[1, 'Mg', 's'], [1, 'H2O', 'g']], [[1, 'MgO', 's'], [1, 'H2', 'g']]);
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('Ca HCl', [[1, 'Ca', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'H2', 'g']]);
eq('Sr HNO3', [[1, 'Sr', 's'], [2, 'HNO3', 'aq']], [[1, 'Sr(NO3)2', 'aq'], [1, 'H2', 'g']]);
eq('Mg H+', [[1, 'Mg', 's'], [2, 'H^+', 'aq']], [[1, 'Mg^2+', 'aq'], [1, 'H2', 'g']]);
eq('Ba O2', [[2, 'Ba', 's'], [1, 'O2', 'g']], [[2, 'BaO', 's']]);
eq('CaO H2O', [[1, 'CaO', 's'], [1, 'H2O', 'l']], [[1, 'Ca(OH)2', 's']]);
eq('Ca(OH)2 diss', [[1, 'Ca(OH)2', 's']], [[1, 'Ca^2+', 'aq'], [2, 'OH^-', 'aq']]);
eq('SrO H2O', [[1, 'SrO', 's'], [1, 'H2O', 'l']], [[1, 'Sr^2+', 'aq'], [2, 'OH^-', 'aq']]);
eq('Ca(OH)2 H+', [[1, 'Ca(OH)2', 's'], [2, 'H^+', 'aq']], [[1, 'Ca^2+', 'aq'], [2, 'H2O', 'l']]);
eq('Mg(OH)2 HCl', [[1, 'Mg(OH)2', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [2, 'H2O', 'l']]);
eq('CaCO3 HCl', [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('Mg ion', [[1, 'Mg', 's']], [[1, 'Mg^2+', 'aq'], [2, 'e-']], { noStates: true });

// calculations
mrCheck('Mg(OH)2', 'Mg(OH)2', 58.3); mrCheck('CaCO3', 'CaCO3', 100.1); mrCheck('Ca(OH)2', 'Ca(OH)2', 74.1); mrCheck('CaO', 'CaO', 56.1);
// My turn: Mg(OH)2 for 25.0 cm3 of 0.100 mol dm-3 HCl
const mtHCl = 25.0 / 1000 * 0.100, mtMg = mtHCl / 2, mtMass = mtMg * 58.3;
calc('MT n HCl', mtHCl, 2.5e-3); calc('MT n Mg(OH)2', mtMg, 1.25e-3); calc('MT mass', +p3(mtMass), 0.0729);
// Your turn 1–2: 0.250 g CaCO3 with 0.500 mol dm-3 HCl; CO2 volume at RTP
const yC = 0.250 / 100.1, yHCl = 2 * yC, yV = yHCl / 0.500 * 1000, yCO2 = yC * CONST.Vm * 1000;
calc('YT1 vol', +p3(yV), 9.99); calc('YT2 CO2', +p3(yCO2), 59.9);
// Your turn 3: Ca(OH)2 to neutralise 0.150 mol H+
const y3 = 0.150 / 2 * 74.1; calc('YT3 mass', +p3(y3), 5.56);
// Your turn 4: mol H+ neutralised per gram
const perMg = 2 / 58.3, perCa = 2 / 100.1; calc('YT4 Mg per g', +p3(perMg), 0.0343); calc('YT4 Ca per g', +p3(perCa), 0.0200); assert(perMg > perCa);
// Full question (e): mass of CaO from 5.00 g CaCO3; homework: Ca + water H2 volume
const fqCaO = 5.00 / 100.1 * 56.1; calc('FQ CaO', +p3(fqCaO), 2.80);
const hwH2 = 0.200 / 40.1 * CONST.Vm * 1000; calc('HW H2 cm3', +p3(hwH2), 120);

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.5, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${EQ[key]}**`, { size: o.size || 12, h: o.h || 0.5, color: C.ink });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Group 2',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy` },
    { icon: '2+', text: 'Redox reactions with oxygen, water and acids; oxides, hydroxides and their uses' },
    { icon: '✓', text: 'Every equation is balanced by the build script; every calculation is checked' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.1.2 Group 2: (a) outer s² electrons lost to form 2+ ions in redox reactions; (b) relative reactivity Mg → Ba from redox reactions with oxygen, water and dilute acids; (c) reactivity trend explained by first and second ionisation energies; (d) action of water on Group 2 oxides and the approximate pH of the solutions (increasing alkalinity); (e) uses of Group 2 compounds as bases: Ca(OH)₂ for acid soils, Mg(OH)₂ and CaCO₃ as antacids. Letters from memory: see SPEC_3_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.1.2 (a)', text: 'Explain why Group 2 elements **lose two electrons** and act as **reducing agents**.' },
  { code: '3.1.2 (b)', text: 'Write equations for reactions with **oxygen**.' },
  { code: '3.1.2 (b)', text: 'Write equations for reactions with **water** and **steam**.' },
  { code: '3.1.2 (b)', text: 'Write full and ionic equations for reactions with **dilute acids**.' },
  { code: '3.1.2 (b)', text: 'Use **oxidation numbers** to show these are **redox** reactions.' },
  { code: '3.1.2 (c)', text: 'Explain the **reactivity trend** using **first and second ionisation energies**.' },
  { code: '3.1.2 (d)', text: 'Describe the action of **water on the oxides** and the **pH trend** of the hydroxides.' },
  { code: '3.1.2 (e)', text: 'Explain **uses as bases**: Ca(OH)₂ for soils, Mg(OH)₂ and CaCO₃ as antacids.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.1.2 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.1.2', [
  'Uses **oxidation numbers** from 2.1.5: the metal goes from **0 to +2**.',
  'Uses **ionisation-energy trends** from 3.1.1 to explain reactivity.',
  'Uses **acids and bases** (2.1.4) and **moles** (2.1.3) for the antacid calculations.',
  'Equations need **state symbols**; ionic equations are often asked.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.1.1 • IE', q: 'Write the equation for the **second** ionisation energy of calcium.' },
  { from: '3.1.1 • trends', q: 'Why does first ionisation energy **decrease** down a group?' },
  { from: '2.1.5 • redox', q: 'Define **oxidation** in terms of electrons.' },
  { from: '2.1.5 • redox', q: 'What is the oxidation number of Mg in **MgCl₂**?' },
  { from: '2.1.4 • acids', q: 'What is an **alkali**?' },
  { from: '2.1.3 • moles', q: 'How many moles of HCl are in **25.0 cm³** of **0.200 mol dm⁻³** HCl?' },
], { subtitle: 'Recall from 3.1.1, 2.1.3–2.1.5 • 6 minutes • no notes', notes: 'ANSWERS\n1. Ca⁺(g) → Ca²⁺(g) + e⁻.\n2. Larger radius and more shielding outweigh the increased nuclear charge.\n3. Loss of electrons.\n4. +2.\n5. A soluble base that releases OH⁻ ions in water.\n6. 0.00500 mol (5.00 × 10⁻³).' }), 'Retrieval starter');

// ======================= 5 GROUP 2 AS REDUCING AGENTS =======================
reg(D.contentSlide({
  title: 'Group 2: Losing Two Electrons',
  subtitle: 'Specification 3.1.2 (a)',
  tag: '3.1.2 (a)', caption: 'Group 2 elements Mg to Ba: outer s² electrons, radius increases down the group',
  draw: (s, p) => {
    G2.forEach(([sym, z, cfg, , , rad], i) => {
      const x = 0.95 + i * 1.35, cy = 2.45, r = rad / 222 * 0.55;
      ball(s, x + 0.45, cy, r, 'D2C3EE', C.blue, 1.25);
      label(s, x + 0.1, cy - 0.15, 0.7, `**${sym}**`, { size: 13, h: 0.3 });
      label(s, x - 0.1, 3.1, 1.1, cfg, { size: 10.5, h: 0.26 });
      label(s, x - 0.1, 3.36, 1.1, `${rad} pm`, { size: 9.5, h: 0.24, color: C.grey });
    });
    arrow(s, 0.95, 1.65, 5.95, 1.65, C.red, 1.75); label(s, 2.0, 1.4, 3.0, 'atomic radius increases', { size: 10, h: 0.24, color: C.red });
    eqBox(s, 0.85, 3.95, 5.3, 'Mg ion', { size: 13 });
    label(s, 0.85, 4.5, 5.3, 'oxidation number of Mg: **0 → +2** (oxidised)', { size: 11, h: 0.3, color: C.ink });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Group 2 metals are **reducing agents**: they give electrons to the other reactant.', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Group 2 elements (the **alkaline earth metals**) have **two outer electrons** in an **s sub-shell** (ns²).',
    'In reactions they **lose both** outer electrons to form **2+ ions**: M → M²⁺ + 2e⁻.',
    'The metal is **oxidised** (0 → +2), so it is a **reducing agent**.',
    'All the reactions in this deck (with O₂, H₂O and acids) are **redox** reactions.',
  ],
  worked: { head: 'Worked example', q: 'Write a half-equation for barium forming its ion and name the process.',
    steps: [['Ion', 'Group 2: Ba²⁺'], ['Equation', 'Ba → Ba²⁺ + 2e⁻'], ['Answer', 'oxidation: electrons lost, 0 → +2']], size: 11 },
  workedH: 1.75,
  qc: 'Give the electron configuration of the Ca²⁺ ion.',
  notes: 'QUICK CHECK ANSWER: 1s² 2s² 2p⁶ 3s² 3p⁶ ([Ar]).\nSpec 3.1.2 (a): outer shell s² electron configuration and loss of these electrons in redox reactions to form 2+ ions. Metallic radii (pm): ' + G2.map(r => `${r[0]} ${r[5]}`).join(', ') + ' (data book, rounded). Ball sizes are scaled to these radii.',
}), '3.1.2 (a) Losing electrons');

// ======================= 6 REACTIONS WITH OXYGEN =======================
reg(D.contentSlide({
  title: 'Reactions with Oxygen',
  subtitle: 'Specification 3.1.2 (b)(i)',
  tag: '3.1.2 (b)', caption: 'Group 2 metals burn to form white ionic oxides, MO',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.55, 5.3, 'Mg O2', { size: 14, h: 0.6 });
    label(s, 0.85, 2.2, 5.3, 'Mg: **0 → +2** (oxidised)   O: **0 → −2** (reduced)', { size: 11, h: 0.3, color: C.ink });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = G2.map(r => [r[0], r[6], `${r[0]}O`]);
    s.addTable([[HDR('Metal'), HDR('Flame / light when burning'), HDR('Product')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.75, w: 5.5, colW: [1.1, 2.9, 1.5], rowH: 0.36, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Reactivity with oxygen **increases down the group**: barium burns most vigorously.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'All Group 2 metals burn in oxygen to form a **white solid oxide**, MO: **2M(s) + O₂(g) → 2MO(s)**.',
    'The metal is **oxidised** (0 → +2) and oxygen is **reduced** (0 → −2).',
    'The oxides are **ionic**: M²⁺O²⁻.',
    'Magnesium burns with a **bright white light**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for calcium burning in oxygen. What is reduced?',
    steps: [['Formula', 'Ca²⁺ and O²⁻: CaO'], ['Balance', EQ['Ca O2']], ['Answer', 'oxygen is reduced, 0 → −2']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for barium burning in oxygen.',
  notes: `QUICK CHECK ANSWER: ${EQ['Ba O2']}.\nSpec 3.1.2 (b)(i): redox reactions with oxygen. Flame colours of the metal ions are standard (Ca brick red, Sr crimson, Ba pale green); Mg gives a bright white light. Equations balanced in the build script.`,
}), '3.1.2 (b) Oxygen');

// ======================= 7 REACTIONS WITH WATER =======================
reg(D.contentSlide({
  title: 'Reactions with Water',
  subtitle: 'Specification 3.1.2 (b)(ii)',
  tag: '3.1.2 (b)', caption: 'Group 2 metals and water: the rate increases down the group',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.55, 5.3, 'Ca H2O', { size: 13, h: 0.55 });
    label(s, 0.85, 2.12, 5.3, 'Ca: **0 → +2** (oxidised)   H: **+1 → 0** (reduced)', { size: 11, h: 0.3, color: C.ink });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Mg', 'very slow with cold water; burns in steam to give MgO + H₂'], ['Ca', 'steady fizzing; cloudy white solution'], ['Sr', 'faster fizzing'], ['Ba', 'vigorous fizzing']];
    s.addTable([[HDR('Metal'), HDR('Observation with water')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: j ? 'left' : 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.6, w: 5.5, colW: [0.9, 4.6], rowH: 0.36, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    eqBox(s, 0.85, 4.65, 5.3, 'Mg steam', { size: 12.5, h: 0.5, fill: C.cream });
    label(s, 0.85, 5.18, 5.3, 'steam: the product is the **oxide**, not the hydroxide', { size: 10, h: 0.26, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'Group 2 metals react with water to form the **hydroxide** and **hydrogen**: **M(s) + 2H₂O(l) → M(OH)₂(aq) + H₂(g)**.',
    'The metal is **oxidised**; hydrogen in water is **reduced** (+1 → 0).',
    'Reactivity **increases down the group**: Ba reacts fastest.',
    'Magnesium reacts very slowly with cold water but burns in **steam**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for strontium and water with state symbols.',
    steps: [['Products', 'Sr(OH)₂ and H₂'], ['Balance', '2 H₂O for the two OH groups'], ['Answer', EQ['Sr H2O']]], size: 11 },
  workedH: 1.75,
  qc: 'What is the oxidation number of hydrogen in H₂O and in H₂?',
  notes: `QUICK CHECK ANSWER: +1 in H₂O; 0 in H₂ (reduced).\nSpec 3.1.2 (b)(ii): redox reactions with water. Equations: ${EQ['Ca H2O']}; ${EQ['Mg steam']}. Ca(OH)₂ is only slightly soluble, so the solution goes cloudy.`,
}), '3.1.2 (b) Water');

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.1.2 (a)–(b) • redox with oxygen and water', [
  { q: 'State the outer-shell electron configuration shared by all Group 2 elements.', marks: 1, ms: 'ns² / s² (1).' },
  { q: 'Write the equation, with state symbols, for magnesium burning in oxygen.', marks: 1, ms: `${EQ['Mg O2']} (1).` },
  { q: 'Write the equation, with state symbols, for barium reacting with water.', marks: 2, ms: `Correct species Ba(OH)₂ + H₂ (1); balanced with state symbols: ${EQ['Ba H2O']} (1).` },
  { q: 'Use oxidation numbers to show that the reaction of calcium with water is a redox reaction.', marks: 2, ms: 'Ca 0 → +2, oxidised (1); H +1 → 0, reduced (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 REACTIONS WITH DILUTE ACIDS =======================
reg(D.contentSlide({
  title: 'Reactions with Dilute Acids',
  subtitle: 'Specification 3.1.2 (b)(iii)',
  tag: '3.1.2 (b)', caption: 'metal + acid → salt + hydrogen: full and ionic equations',
  draw: (s, p) => {
    label(s, 0.85, 1.5, 5.3, '**Full equation**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.8, 5.3, 'Mg HCl', { size: 13, h: 0.55 });
    label(s, 0.85, 2.5, 5.3, '**Ionic equation** (Cl⁻ is a spectator ion)', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.8, 5.3, 'Mg H+', { size: 13, h: 0.55 });
    label(s, 0.85, 3.4, 5.3, 'Mg: **0 → +2** (oxidised)   H: **+1 → 0** (reduced)', { size: 11, h: 0.3, color: C.ink });
    label(s, 0.85, 3.9, 5.3, '**With nitric acid**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 4.2, 5.3, 'Sr HNO3', { size: 12.5, h: 0.55 });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Reactivity with acids also **increases down the group**.', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Group 2 metals react with dilute acids to form a **salt** and **hydrogen**.',
    'The **ionic equation** is the same for every acid: **M(s) + 2H⁺(aq) → M²⁺(aq) + H₂(g)**.',
    'The metal is **oxidised**; H⁺ is **reduced**.',
    'Faster down the group, because the metals lose electrons more easily.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for calcium and hydrochloric acid.',
    steps: [['Salt', 'Ca²⁺ and Cl⁻: CaCl₂'], ['Balance', '2HCl for CaCl₂'], ['Answer', EQ['Ca HCl']]], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation for barium reacting with dilute hydrochloric acid.',
  notes: `QUICK CHECK ANSWER: Ba(s) + 2H⁺(aq) → Ba²⁺(aq) + H₂(g).\nSpec 3.1.2 (b)(iii): redox reactions with dilute acids. Barium with dilute sulfuric acid soon stops because insoluble BaSO₄ coats the metal (stretch; not required). Equations balanced in the build script.`,
}), '3.1.2 (b) Acids');

// ======================= 10 PRACTICE: REDOX EQUATIONS =======================
{
  const s = D.contentHeader('Practice: Group 2 Redox Equations', 'Specification 3.1.2 (b) • equation, state symbols, oxidation numbers', { tag: '3.1.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the equation for magnesium with steam and identify what is oxidised and reduced.',
    [['Product', 'steam gives the oxide: MgO + H₂'], ['Equation', EQ['Mg steam']], ['Oxidised', 'Mg 0 → +2'], ['Reduced', 'H +1 → 0'], ['Answer', 'Mg is the reducing agent']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for strontium burning in oxygen.',
    '**2** Write the equation for calcium with cold water.',
    '**3** Write the full and ionic equations for magnesium with dilute sulfuric acid.',
    '**4** In each of 1–3, state the change in oxidation number of the metal.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which species is the **oxidising agent** in question 2?');
  eq('Sr O2', [[2, 'Sr', 's'], [1, 'O2', 'g']], [[2, 'SrO', 's']]);
  eq('Mg H2SO4', [[1, 'Mg', 's'], [1, 'H2SO4', 'aq']], [[1, 'MgSO4', 'aq'], [1, 'H2', 'g']]);
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['Sr O2']}. 2) ${EQ['Ca H2O']}. 3) ${EQ['Mg H2SO4']}; ionic: ${EQ['Mg H+']}. 4) 0 → +2 each time.\nQUICK CHECK: water (H in H₂O is reduced from +1 to 0).\nAll equations balanced in the build script.`);
  reg(s, 'Practice: redox equations');
}

// ======================= 11 REACTIVITY TREND =======================
reg(D.contentSlide({
  title: 'Explaining the Reactivity Trend',
  subtitle: 'Specification 3.1.2 (c)',
  tag: '3.1.2 (c)', caption: 'first + second ionisation energy for Mg to Ba (kJ mol⁻¹)',
  draw: (s, p) => {
    const g = { x: 1.45, y: 1.6, w: 4.6, h: 3.1, xmin: 0, xmax: 4, xstep: 4, ymin: 0, ymax: 2500, ystep: 500, ylabel: 'IE₁ + IE₂ / kJ mol⁻¹', grid: true, fmt: () => '', yfmt: v => String(v) };
    axes(s, g);
    G2.forEach(([sym, , , i1, i2], i) => {
      const x = px(g, i + 0.2), w = px(g, i + 0.8) - x;
      box(s, x, py(g, i1), w, py(g, 0) - py(g, i1), 'C9B8E6', null);
      box(s, x, py(g, i1 + i2), w, py(g, i1) - py(g, i1 + i2), '6A3FA0', null);
      label(s, x - 0.1, py(g, 0) + 0.05, w + 0.2, `**${sym}**`, { size: 10.5, h: 0.24 });
      label(s, x - 0.2, py(g, i1 + i2) - 0.25, w + 0.4, String(i1 + i2), { size: 9.5, h: 0.22, color: C.grey });
    });
    [['C9B8E6', '1st IE'], ['6A3FA0', '2nd IE']].forEach(([c, t], i) => { box(s, 1.6 + i * 1.6, 5.25, 0.26, 0.26, c, null); label(s, 1.92 + i * 1.6, 5.22, 1.2, t, { size: 10, h: 0.32, align: 'left' }); });
  },
  head: 'Key ideas',
  lines: [
    'Reacting means **losing two electrons**, so reactivity depends on **IE₁ + IE₂**.',
    'Down the group: **atomic radius increases** and **shielding increases**.',
    'These **outweigh** the increased nuclear charge, so the **attraction** for the outer electrons is **weaker**.',
    'Less energy is needed to remove the two electrons: **reactivity increases** down the group.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why barium is more reactive than calcium.',
    steps: [['Radius', 'Ba outer electrons further from the nucleus'], ['Shielding', 'more inner shells in Ba'], ['Answer', 'weaker attraction: lower IE₁ + IE₂, electrons lost more easily']], size: 11 },
  workedH: 1.75,
  qc: 'Why is it wrong to say "Ba has a smaller nuclear charge than Ca"?',
  notes: 'QUICK CHECK ANSWER: Ba has MORE protons (56 vs 20); the larger radius and extra shielding outweigh the greater nuclear charge.\nSpec 3.1.2 (c): trend in reactivity in terms of the first and second ionisation energies. Data (kJ mol⁻¹): ' + G2.map(r => `${r[0]} ${r[3]} + ${r[4]} = ${r[3] + r[4]}`).join('; ') + '. Decrease asserted.',
}), '3.1.2 (c) Reactivity trend');

// ======================= 12 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.1.2 (b)–(c) • acids and the reactivity trend', [
  { q: 'Write the ionic equation, with state symbols, for magnesium reacting with a dilute acid.', marks: 1, ms: `${EQ['Mg H+']} (1).` },
  { q: 'Write the equation for calcium reacting with dilute hydrochloric acid.', marks: 1, ms: `${EQ['Ca HCl']} (1).` },
  { q: 'Explain why reactivity increases down Group 2.', marks: 4, ms: 'Atomic radius increases (1); shielding increases (1); weaker attraction between nucleus and outer electrons, outweighing the greater nuclear charge (1); first and second ionisation energies decrease, so electrons are lost more easily (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 13 OXIDES AND HYDROXIDES =======================
reg(D.contentSlide({
  title: 'Oxides and Hydroxides with Water',
  subtitle: 'Specification 3.1.2 (d)',
  tag: '3.1.2 (d)', caption: 'approximate pH of saturated Group 2 hydroxide solutions',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'CaO H2O', { size: 12.5, h: 0.5 });
    eqBox(s, 0.85, 2.1, 5.3, 'Ca(OH)2 diss', { size: 12.5, h: 0.5 });
    const x0 = 0.95, w = 5.1, y = 3.35;
    for (let i = 0; i < 14; i++) {
      const t = i / 13, col = i < 7 ? ['E05555', 'E8743F', 'F5A742', 'F5C842', 'D8D84A', 'A7CF4A', '6DBE4B'][i] : ['4CAF50', '3FA58F', '3F8FB5', '3F6FC5', '4F55C0', '5A43B0', '6A3FA0'][i - 7];
      box(s, x0 + i * w / 14, y, w / 14, 0.35, col, 'FFFFFF', { lw: 0.5 });
      label(s, x0 + i * w / 14, y + 0.36, w / 14, String(i + 1), { size: 8.5, h: 0.2, color: C.grey });
      assert(t >= 0);
    }
    [PH[0], PH[1], ['Sr(OH)₂ / Ba(OH)₂', 13.25]].forEach(([n, ph], i) => {
      const x = x0 + (ph - 0.5) * w / 14;
      const hi = i === 2 ? 0.35 : 0; line(s, x, y - 0.05, x, y - 0.25 - hi, C.ink, 1.25);
      label(s, x - (i === 2 ? 0.85 : 0.4), y - 0.5 - hi, i === 2 ? 1.5 : 0.8, `**${n}**`, { size: 9.5, h: 0.24 });
    });
    box(s, 0.75, 4.15, 5.5, 1.5, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.2, 5.2, 'Down the group the hydroxides become **more soluble**, so the solution contains **more OH⁻** and is **more alkaline**. Mg(OH)₂ is only very slightly soluble (pH about 10).', { size: 11, h: 1.4, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Group 2 **oxides** react with water to form **hydroxides**: MO(s) + H₂O(l) → M(OH)₂.',
    'The hydroxides **dissolve slightly** to release **OH⁻(aq)** ions: the solutions are **alkaline**.',
    '**Solubility of the hydroxides increases down the group**, so **alkalinity (pH) increases**.',
    'Approximate pH: Mg(OH)₂ ≈ 10; Ca(OH)₂ ≈ 12; Sr(OH)₂ and Ba(OH)₂ ≈ 13+.',
  ],
  worked: { head: 'Worked example', q: 'Write equations for strontium oxide added to water, forming the ions in solution.',
    steps: [['Step 1', 'SrO(s) + H₂O(l) → Sr(OH)₂'], ['Step 2', 'Sr(OH)₂ dissolves: Sr²⁺(aq) + 2OH⁻(aq)'], ['Answer', EQ['SrO H2O']]], size: 11 },
  workedH: 1.75,
  qc: 'Which Group 2 hydroxide gives the most alkaline saturated solution?',
  notes: 'QUICK CHECK ANSWER: barium hydroxide.\nSpec 3.1.2 (d): action of water on Group 2 oxides and the approximate pH of the resulting solutions, including the trend of increasing alkalinity. pH values are approximate (saturated solutions at room temperature); the trend is asserted in the build script. pH colours are an illustrative universal-indicator scale.',
}), '3.1.2 (d) Oxides and hydroxides');

// ======================= 14 USES AS BASES =======================
reg(D.contentSlide({
  title: 'Uses of Group 2 Compounds as Bases',
  subtitle: 'Specification 3.1.2 (e)',
  tag: '3.1.2 (e)', caption: 'neutralising acid in soil and in the stomach',
  draw: (s, p) => {
    const blocks = [
      ['Agriculture: slaked lime', 'Ca(OH)2 H+', 'neutralises acidic soil so crops grow better'],
      ['Antacid: milk of magnesia', 'Mg(OH)2 HCl', 'neutralises excess stomach acid (HCl)'],
      ['Antacid: calcium carbonate', 'CaCO3 HCl', 'neutralises excess stomach acid; gives off CO₂'],
    ];
    blocks.forEach(([h, k, t], i) => {
      const y = 1.5 + i * 1.4;
      label(s, 0.85, y, 5.3, `**${h}**`, { size: 11.5, h: 0.28, align: 'left', color: C.blue });
      eqBox(s, 0.85, y + 0.32, 5.3, k, { size: 11.5, h: 0.48 });
      label(s, 0.85, y + 0.84, 5.3, t, { size: 10, h: 0.26, align: 'left', color: C.grey });
    });
  },
  head: 'Key ideas',
  lines: [
    'Group 2 hydroxides and carbonates are **bases**: they **neutralise acids**.',
    '**Calcium hydroxide**, Ca(OH)₂ (slaked lime), is added to fields to **neutralise acid soils**.',
    '**Magnesium hydroxide**, Mg(OH)₂, and **calcium carbonate**, CaCO₃, are used as **antacids** for indigestion.',
    'Mg(OH)₂ is only **slightly soluble**, so it is a safe, mild base to swallow.',
  ],
  worked: { head: 'Exam technique', q: 'Why is magnesium hydroxide used as an antacid rather than sodium hydroxide?',
    steps: [['NaOH', 'very soluble: strongly alkaline, corrosive'], ['Mg(OH)₂', 'only slightly soluble: mild base'], ['Answer', 'neutralises excess acid without harm']], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation for calcium hydroxide neutralising H⁺ ions in soil.',
  notes: `QUICK CHECK ANSWER: ${EQ['Ca(OH)2 H+']}.\nSpec 3.1.2 (e): uses of some Group 2 compounds as bases, e.g. Ca(OH)₂ in agriculture to neutralise acid soils; Mg(OH)₂ and CaCO₃ as antacids. Equations balanced in the build script.`,
}), '3.1.2 (e) Uses as bases');

// ======================= 15 PRACTICE: ANTACID CALCULATIONS =======================
{
  const s = D.contentHeader('Practice: Antacid and Neutralisation Calculations', 'Specification 3.1.2 (e) with 2.1.3 • equation → moles → ratio → answer', { tag: '3.1.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'What mass of Mg(OH)₂ neutralises 25.0 cm³ of 0.100 mol dm⁻³ HCl?',
    [['Equation', 'Mg(OH)₂ + 2HCl → MgCl₂ + 2H₂O'], ['n(HCl)', `0.0250 × 0.100 = ${mtHCl.toExponential(2).replace('e-3', ' × 10⁻³')} mol`], ['n(Mg(OH)₂)', `÷ 2 = ${mtMg.toExponential(2).replace('e-3', ' × 10⁻³')} mol`], ['Mass', `× 58.3 = ${p3(mtMass)} g`], ['Answer', `${p3(mtMass)} g (3 s.f.)`]], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** An antacid tablet contains 0.250 g of CaCO₃. What volume of 0.500 mol dm⁻³ HCl does it neutralise?',
    '**2** What volume of CO₂ (cm³, at RTP) does the tablet in 1 produce?',
    '**3** What mass of Ca(OH)₂ neutralises 0.150 mol of H⁺ ions in soil?',
    '**4** Per gram, which neutralises more acid: Mg(OH)₂ or CaCO₃?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why do you divide n(HCl) by **2** in the My turn?');
  D.notes(s, `YOUR TURN ANSWERS: 1) n(CaCO₃) = 0.250 ÷ 100.1 = ${p3(yC)} mol; n(HCl) = ${p3(yHCl)} mol; V = ${p3(yV)} cm³. 2) n(CO₂) = n(CaCO₃); ${p3(yC)} × 24.0 = ${p3(yCO2)} cm³ (×1000). 3) n(Ca(OH)₂) = 0.0750 mol; × 74.1 = ${p3(y3)} g. 4) Mg(OH)₂: ${p3(perMg)} mol H⁺ per g vs CaCO₃ ${p3(perCa)} mol per g, so Mg(OH)₂.\nQUICK CHECK: the equation ratio is 1 Mg(OH)₂ : 2 HCl.\nAll values calculated and asserted in the build script (Mr from the OCR data sheet: Mg(OH)₂ 58.3, CaCO₃ 100.1, Ca(OH)₂ 74.1; Vm 24.0 dm³ mol⁻¹).`);
  reg(s, 'Practice: antacid calculations');
}

// ======================= 16 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.1.2 (d)–(e) • hydroxides and uses', [
  { q: 'Write the equation for calcium oxide reacting with water.', marks: 1, ms: `${EQ['CaO H2O']} (1).` },
  { q: 'Describe the trend in pH of the saturated Group 2 hydroxide solutions down the group and explain it.', marks: 2, ms: 'pH increases / more alkaline down the group (1); hydroxides more soluble, so more OH⁻ ions in solution (1).' },
  { q: 'State one use of calcium hydroxide.', marks: 1, ms: 'Neutralising acidic soils (1).' },
  { q: `Calculate the mass of Mg(OH)₂ needed to neutralise 25.0 cm³ of 0.100 mol dm⁻³ HCl.`, marks: 2, ms: `n(Mg(OH)₂) = 1.25 × 10⁻³ mol (1); mass = ${p3(mtMass)} g (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 17 EQUATIONS SUMMARY =======================
{
  const s = D.contentHeader('Summary: Group 2 Equations', 'Specification 3.1.2 • learn the general forms; M = Mg, Ca, Sr or Ba', { tag: 'Equations' });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['With oxygen', '2M(s) + O₂(g) → 2MO(s)', 'M 0 → +2; O 0 → −2'],
    ['With water', 'M(s) + 2H₂O(l) → M(OH)₂(aq) + H₂(g)', 'M 0 → +2; H +1 → 0'],
    ['Mg with steam', EQ['Mg steam'], 'Mg 0 → +2; H +1 → 0'],
    ['With acid (ionic)', 'M(s) + 2H⁺(aq) → M²⁺(aq) + H₂(g)', 'M 0 → +2; H +1 → 0'],
    ['Oxide + water', 'MO(s) + H₂O(l) → M²⁺(aq) + 2OH⁻(aq)', 'not redox'],
    ['Neutralisation', 'M(OH)₂(s) + 2H⁺(aq) → M²⁺(aq) + 2H₂O(l)', 'not redox'],
    ['Carbonate + acid', EQ['CaCO3 HCl'], 'not redox'],
  ];
  // the general forms are checked with M = Ca
  eq('gen O2', [[2, 'Ca', 's'], [1, 'O2', 'g']], [[2, 'CaO', 's']], {}); eq('gen oxide', [[1, 'CaO', 's'], [1, 'H2O', 'l']], [[1, 'Ca^2+', 'aq'], [2, 'OH^-', 'aq']]);
  eq('gen neut', [[1, 'Ca(OH)2', 's'], [2, 'H^+', 'aq']], [[1, 'Ca^2+', 'aq'], [2, 'H2O', 'l']]); eq('gen acid', [[1, 'Ca', 's'], [2, 'H^+', 'aq']], [[1, 'Ca^2+', 'aq'], [1, 'H2', 'g']]);
  s.addTable([[HDR('Reaction'), HDR('Equation'), HDR('Oxidation numbers')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fontFace: j === 1 ? 'Georgia' : 'Calibri', fontSize: j === 1 ? 13 : 12, color: j === 1 ? C.ink : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [2.4, 6.6, 3.43], rowH: 0.58, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Which **three** reactions in the table are **not** redox, and why?');
  D.notes(s, 'QUICK CHECK ANSWER: oxide + water, neutralisation, carbonate + acid: no element changes oxidation number.\nGeneral forms checked with M = Ca in the build script.');
  reg(s, 'Summary: equations');
}

// ======================= 18 KEY WORDS =======================
reg(D.keyWords([
  ['Alkaline earth metals', 'The Group 2 elements.'],
  ['ns²', 'Outer configuration of Group 2.'],
  ['Oxidation', 'Loss of electrons; oxidation number rises.'],
  ['Reduction', 'Gain of electrons; oxidation number falls.'],
  ['Reducing agent', 'Gives electrons; Group 2 metals.'],
  ['Redox reaction', 'Oxidation and reduction together.'],
  ['First ionisation energy', 'Remove 1st electron: M(g) → M⁺(g) + e⁻.'],
  ['Second ionisation energy', 'M⁺(g) → M²⁺(g) + e⁻.'],
  ['Atomic radius', 'Increases down Group 2.'],
  ['Shielding', 'Inner shells reduce attraction.'],
  ['Reactivity trend', 'Increases down Group 2.'],
  ['Hydroxide', 'M(OH)₂: alkaline in water.'],
  ['Alkalinity trend', 'pH of hydroxides increases down the group.'],
  ['Slaked lime', 'Ca(OH)₂: neutralises acid soils.'],
  ['Antacid', 'Mg(OH)₂ or CaCO₃: neutralises stomach acid.'],
  ['Spectator ion', 'Ion unchanged in a reaction.'],
], { notes: 'Cover-and-recall. Group 2 answers: radius and shielding outweigh nuclear charge; name IE₁ + IE₂.' }), 'Summary: key words');

// ======================= 19 FULL QUESTION =======================
reg(D.fullQuestion('This question is about calcium and its compounds.', [
  { l: 'a', q: 'Write the equation, with state symbols, for calcium reacting with water.', marks: 1, ms: `${EQ['Ca H2O']} (1).` },
  { l: 'b', q: 'Use oxidation numbers to explain why this is a redox reaction.', marks: 2, ms: 'Ca 0 → +2, oxidised (1); H +1 → 0, reduced (1).' },
  { l: 'c', q: 'Explain why calcium reacts more vigorously with water than magnesium.', marks: 3, ms: 'Ca has larger atomic radius / more shells (1); more shielding (1); weaker attraction, lower IE₁ + IE₂, so electrons lost more easily (1).' },
  { l: 'd', q: 'Calcium hydroxide solution has pH about 12. Predict the pH of barium hydroxide solution and explain.', marks: 2, ms: 'Higher pH, about 13–14 (1); Ba(OH)₂ more soluble, so more OH⁻ ions (1).' },
  { l: 'e', q: 'Lime (CaO) is made by heating CaCO₃: CaCO₃ → CaO + CO₂. Calculate the mass of CaO from 5.00 g of CaCO₃.', marks: 3, ms: `n(CaCO₃) = 5.00 ÷ 100.1 = 0.0500 mol (1); n(CaO) = same (1); mass = × 56.1 = ${p3(fqCaO)} g (1).` },
  { l: 'f', q: 'State why farmers spread calcium hydroxide on fields.', marks: 2, ms: 'It is a base (1); neutralises acidic soil (1).' },
], 13, { subtitle: 'Specification 3.1.2 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');
eq('CaCO3 decomp', [[1, 'CaCO3', 's']], [[1, 'CaO', 's'], [1, 'CO2', 'g']]);

// ======================= 20–21 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write equations, with state symbols, for strontium reacting with (a) oxygen and (b) water.', marks: 2, ms: `(a) ${EQ['Sr O2']} (1); (b) ${EQ['Sr H2O']} (1).` },
  { n: '2', q: 'Write the ionic equation for magnesium with dilute nitric acid and identify the oxidising agent.', marks: 2, ms: `${EQ['Mg H+']} (1); H⁺ is the oxidising agent (1).` },
  { n: '3', q: 'Calculate the volume of hydrogen (cm³, RTP) when 0.200 g of calcium reacts with excess water.', marks: 3, ms: `n(Ca) = 0.200 ÷ 40.1 = ${p3(0.2 / 40.1)} mol (1); n(H₂) = same (1); V = × 24.0 × 1000 = ${p3(hwH2)} cm³ (1).` },
  { n: '4', q: 'Explain why Mg(OH)₂ and CaCO₃ are used as antacids. Include one equation.', marks: 4, ms: `Both are bases (1); neutralise excess stomach acid / HCl (1); Mg(OH)₂ only slightly soluble, so mild (1); equation e.g. ${EQ['Mg(OH)2 HCl']} (1).` },
  { n: '5', q: '**Extended response.** Describe and explain the trend in reactivity of the Group 2 elements Mg to Ba with water. Include equations.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Reactivity increases down the group: Mg very slow (burns in steam), Ca steady, Sr faster, Ba vigorous.',
    `General equation: M(s) + 2H₂O(l) → M(OH)₂(aq) + H₂(g), e.g. ${EQ['Ca H2O']}.`,
    `Mg with steam: ${EQ['Mg steam']}.`,
    'Redox: M 0 → +2 (oxidised); H +1 → 0 (reduced).',
    'Atomic radius and shielding increase down the group, outweighing the greater nuclear charge.',
    'Weaker attraction: IE₁ + IE₂ decrease, so the two outer electrons are lost more easily.',
  ], 'Level 3 answers describe the trend with observations AND give correct equations AND explain it with radius, shielding and ionisation energies.');
}
D.homework('Answer every question. Include state symbols in every equation.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.1.2_Group2.pptx')).then(() => { console.log(SLIDES.join('\n')); });
