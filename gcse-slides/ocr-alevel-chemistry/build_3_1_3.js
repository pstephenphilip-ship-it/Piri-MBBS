// build_3_1_3.js — OCR A Level Chemistry A (H432) 3.1.3 The halogens:
// diatomic molecules and boiling points; gaining an electron; displacement reactions and colours;
// reactivity trend; disproportionation (water, cold dilute NaOH); chlorine in water treatment; halide tests with Ag+ and NH3.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_1_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, mrCheck, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.1.3',
  title: 'The halogens',
  subtitle: 'Boiling points, displacement reactions, the reactivity trend, disproportionation and the halide test',
  specRange: '3.1.3 (a)–(g)',
  paper: 'Papers 1 and 3',
  keywords: ['Halogen', 'Oxidising agent', 'Displacement', 'Disproportionation', 'Water treatment', 'Halide test'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);

// ======================= DATA (checked) =======================
const HAL = [
  // molecule, Z of atom, b.p. / °C, state at RTP, colour of element, aqueous colour, cyclohexane colour
  ['F₂', 9, -188, 'gas', 'pale yellow', '—', '—'],
  ['Cl₂', 17, -34, 'gas', 'pale green', 'pale green', 'pale green'],
  ['Br₂', 35, 59, 'liquid', 'red-brown', 'orange', 'orange'],
  ['I₂', 53, 184, 'solid', 'grey-black', 'brown', 'violet'],
];
for (let i = 1; i < HAL.length; i++) { assert(HAL[i][2] > HAL[i - 1][2]); assert(2 * HAL[i][1] > 2 * HAL[i - 1][1]); }
calc('Cl2 electrons', 2 * 17, 34); calc('Br2 electrons', 2 * 35, 70); calc('I2 electrons', 2 * 53, 106);
// states consistent with b.p. at 25 °C (and m.p. of I2 114 °C)
HAL.forEach(([m, , bp, st]) => { if (bp < 25) assert.strictEqual(st, 'gas', m); });

// displacement: a halogen displaces a less reactive (lower) halide
const ORDER = ['Cl', 'Br', 'I'];
const reacts = (x2, y) => ORDER.indexOf(x2) < ORDER.indexOf(y);
const COLOUR = { Br: ['orange', 'orange'], I: ['brown', 'violet'] }; // [aqueous, cyclohexane] of the halogen formed
calc('displacement count', ORDER.flatMap(a => ORDER.filter(b => a !== b && reacts(a, b))).length, 3);
eq('Cl2 Br-', [[1, 'Cl2', 'aq'], [2, 'Br^-', 'aq']], [[2, 'Cl^-', 'aq'], [1, 'Br2', 'aq']]);
eq('Cl2 I-', [[1, 'Cl2', 'aq'], [2, 'I^-', 'aq']], [[2, 'Cl^-', 'aq'], [1, 'I2', 'aq']]);
eq('Br2 I-', [[1, 'Br2', 'aq'], [2, 'I^-', 'aq']], [[2, 'Br^-', 'aq'], [1, 'I2', 'aq']]);
eq('Cl2 KBr', [[1, 'Cl2', 'aq'], [2, 'KBr', 'aq']], [[2, 'KCl', 'aq'], [1, 'Br2', 'aq']]);
eq('Br2 NaI', [[1, 'Br2', 'aq'], [2, 'NaI', 'aq']], [[2, 'NaBr', 'aq'], [1, 'I2', 'aq']]);
// half-equations with electrons
eq('Cl2 + 2e', [[1, 'Cl2', 'aq'], [2, 'e-']], [[2, 'Cl^-', 'aq']]);
eq('2I- ox', [[2, 'I^-', 'aq']], [[1, 'I2', 'aq'], [2, 'e-']]);
// disproportionation
eq('Cl2 H2O', [[1, 'Cl2', 'g'], [1, 'H2O', 'l']], [[1, 'HClO', 'aq'], [1, 'HCl', 'aq']], { rev: true });
eq('Cl2 NaOH', [[1, 'Cl2', 'aq'], [2, 'NaOH', 'aq']], [[1, 'NaClO', 'aq'], [1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('Cl2 OH- ionic', [[1, 'Cl2', 'aq'], [2, 'OH^-', 'aq']], [[1, 'ClO^-', 'aq'], [1, 'Cl^-', 'aq'], [1, 'H2O', 'l']]);
// oxidation numbers of Cl: element 0, chloride −1, chlorate(I) +1 (O −2, H +1, Na +1)
const oxCl = { Cl2: 0, HCl: 0 - 1, HClO: 0 - 1 - -2, NaClO: 0 - 1 - -2, NaCl: -1 };
calc('Cl in HClO', oxCl.HClO, 1); calc('Cl in HCl', oxCl.HCl, -1); calc('Cl in NaClO', oxCl.NaClO, 1);
// halide tests
eq('Ag Cl', [[1, 'Ag^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's']]);
eq('Ag Br', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('Ag I', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('AgNO3 NaCl', [[1, 'AgNO3', 'aq'], [1, 'NaCl', 'aq']], [[1, 'AgCl', 's'], [1, 'NaNO3', 'aq']]);
const AGX = [['Cl⁻', 'AgCl', 'white', 'F7F7F7', 'dissolves in dilute NH₃'], ['Br⁻', 'AgBr', 'cream', 'F3E5B5', 'dissolves in concentrated NH₃'], ['I⁻', 'AgI', 'yellow', 'F2D64B', 'insoluble in concentrated NH₃']];
calc('halide rows', AGX.length, 3);

// calculations
mrCheck('Cl2', 'Cl2', 71.0); mrCheck('NaClO', 'NaClO', 74.5); mrCheck('AgBr', 'AgBr', 187.8); mrCheck('AgCl', 'AgCl', 143.4); mrCheck('NaOH', 'NaOH', 40.0);
// My turn: NaClO from 1.42 g Cl2
const mtCl = 1.42 / 71.0, mtNaClO = mtCl * 74.5;
calc('MT n Cl2', +p3(mtCl), 0.0200); calc('MT mass NaClO', +p3(mtNaClO), 1.49);
// Your turn: (1) volume of Cl2 at RTP for 1.42 g; (2) AgBr from 25.0 cm3 of 0.100 NaBr; (3) NaOH needed for 0.0200 mol Cl2 (as 2.00 mol dm-3, cm3); (4) mass of AgCl from 0.585 g NaCl
const y1 = mtCl * CONST.Vm; calc('YT1 V', +p3(y1), 0.480);
const y2 = 0.0250 * 0.100 * 187.8; calc('YT2 AgBr', +p3(y2), 0.470);
const y3 = 2 * mtCl / 2.00 * 1000; calc('YT3 NaOH cm3', +p3(y3), 20.0);
const y4 = 0.585 / 58.5 * 143.4; mrCheck('NaCl', 'NaCl', 58.5); calc('YT4 AgCl', +p3(y4), 1.43);
// full question (f): mass of AgI from 0.0100 mol I-; homework (3): Cl2 volume to make 7.45 g NaClO
mrCheck('AgI', 'AgI', 234.8); const fq = 0.0100 * 234.8; calc('FQ AgI', +p3(fq), 2.35);
const hw = 7.45 / 74.5 * CONST.Vm; calc('HW Cl2 dm3', +p3(hw), 2.40);

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.5, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${o.text || EQ[key]}**`, { size: o.size || 12, h: o.h || 0.5, color: C.ink });
}
// test tube with liquid layers from the bottom: [[colour, fraction], ...]; optional precipitate dots
function tube(s, x, y, w, h, layers, o = {}) {
  let yy = y + h;
  layers.forEach(([col, f]) => { const hh = f * h; box(s, x + 0.03, yy - hh, w - 0.06, hh, col, null); yy -= hh; });
  if (o.ppt) for (let i = 0; i < 14; i++) ball(s, x + 0.1 + (i % 4) * (w - 0.2) / 3, y + h - 0.12 - Math.floor(i / 4) * 0.1, 0.04, o.ppt, '999999', 0.5);
  s.addShape(SH.ROUNDED_RECTANGLE, { x, y: y - 0.15, w, h: h + 0.15, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 }, rectRadius: w / 2 });
  if (o.label) label(s, x - 0.35, y + h + 0.05, w + 0.7, o.label, { size: o.ls || 9.5, h: 0.45, color: C.ink });
}
const HEX = { 'pale green': 'D7EFA8', orange: 'F39A3B', brown: '9A5B2E', violet: '8E4FC9', colourless: 'F4F8FC', 'pale yellow': 'F6EFA0', 'red-brown': '8E3B1F', 'grey-black': '444444' };

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'The halogens',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy` },
    { icon: 'X₂', text: 'Displacement reactions, disproportionation, water treatment and the silver halide test' },
    { icon: '✓', text: 'Every equation is balanced and every calculation is checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.1.3 The halogens: (a) diatomic molecules; boiling-point trend from London forces; (b) outer s²p⁵ and gaining one electron to form 1− ions; (c) reactivity trend from displacement reactions, including colours in water and cyclohexane; (d) the trend explained by the ease of gaining an electron; (e) disproportionation: chlorine with water and with cold dilute NaOH; (f) benefits and risks of chlorine in water treatment; (g) precipitation of halide ions with Ag⁺(aq) and solubility in NH₃(aq) as a test. Letters from memory: see SPEC_3_1_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.1.3 (a)', text: 'Explain the **boiling-point trend** of the halogens using **London forces**.' },
  { code: '3.1.3 (b)', text: 'Explain why halogens **gain one electron** and act as **oxidising agents**.' },
  { code: '3.1.3 (c)', text: 'Describe **displacement reactions** and the **colours** in water and cyclohexane.' },
  { code: '3.1.3 (d)', text: 'Explain the **reactivity trend** down the group.' },
  { code: '3.1.3 (e)', text: 'Explain **disproportionation**: chlorine with **water** and with **cold dilute NaOH**.' },
  { code: '3.1.3 (f)', text: 'Weigh the **benefits and risks** of chlorine in water treatment.' },
  { code: '3.1.3 (g)', text: 'Use **silver nitrate** and **ammonia** to identify **halide ions**.' },
  { code: '3.1.3 + 2.1.3', text: 'Carry out **mole calculations** for halogen reactions.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.1.3 (a)–(g), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.1.3', [
  'Uses **London forces** (2.2.2) for boiling points and **oxidation numbers** (2.1.5) for redox.',
  'Compare with Group 2 (3.1.2): halogens **gain** electrons and get **less** reactive down the group.',
  'Colours and precipitates are **examined**: learn them exactly.',
  'The halide test is used again in 3.1.4 Qualitative analysis.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.2 B • forces', q: 'What causes **London forces** and what makes them stronger?' },
  { from: '2.1.5 • redox', q: 'Define **reduction** in terms of electrons.' },
  { from: '2.1.5 • redox', q: 'What is the oxidation number of Cl in **NaClO**?' },
  { from: '3.1.1 • IE', q: 'Why does atomic radius **increase** down a group?' },
  { from: '3.1.2 • Group 2', q: 'Does reactivity increase or decrease down **Group 2**?' },
  { from: 'GCSE • halogens', q: 'What is seen when chlorine water is added to **potassium bromide** solution?' },
], { subtitle: 'Recall from 2.1.5, 2.2.2, 3.1.1–3.1.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Instantaneous dipoles inducing dipoles in neighbours; more electrons (and more surface contact) make them stronger.\n2. Gain of electrons.\n3. +1.\n4. More electron shells.\n5. Increases.\n6. The solution turns orange (bromine formed).' }), 'Retrieval starter');

// ======================= 5 HALOGEN MOLECULES =======================
reg(D.contentSlide({
  title: 'The Halogens: Diatomic Molecules',
  subtitle: 'Specification 3.1.3 (a)',
  tag: '3.1.3 (a)', caption: 'boiling points of the halogens (°C) rise with the number of electrons',
  draw: (s, p) => {
    const g = { x: 1.45, y: 1.6, w: 4.6, h: 2.3, xmin: 0, xmax: 4, xstep: 4, ymin: -200, ymax: 200, ystep: 100, ylabel: 'b.p. / °C', grid: true, fmt: () => '', yfmt: v => String(v) };
    axes(s, g);
    HAL.forEach(([m, z, bp, , col], i) => {
      const x = px(g, i + 0.2), w = px(g, i + 0.8) - x, top = Math.min(py(g, bp), py(g, 0)), hh = Math.abs(py(g, bp) - py(g, 0));
      box(s, x, top, w, hh, HEX[col], C.ink, { lw: 0.75 });
      label(s, x - 0.2, bp >= 0 ? py(g, bp) - 0.25 : py(g, bp) + 0.03, w + 0.4, String(bp), { size: 9.5, h: 0.22, color: C.grey });
    });
    line(s, g.x, py(g, 0), g.x + g.w, py(g, 0), C.ink, 1);
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = HAL.map(r => [r[0], String(2 * r[1]), r[3], r[4]]);
    s.addTable([[HDR('Halogen'), HDR('Electrons'), HDR('State at RTP'), HDR('Appearance')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.2, w: 5.5, colW: [1.1, 1.2, 1.4, 1.8], rowH: 0.3, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'The halogens exist as **diatomic molecules**, X₂, held together by a **single covalent bond**.',
    'Between molecules there are only **London forces**.',
    'Down the group: **more electrons** → **stronger London forces** → **more energy** to separate the molecules → **higher boiling point**.',
    'States at RTP: F₂ and Cl₂ **gases**, Br₂ **liquid**, I₂ **solid**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why iodine is a solid but chlorine is a gas at RTP.',
    steps: [['Electrons', 'I₂ 106, Cl₂ 34'], ['Forces', 'I₂ has much stronger London forces'], ['Answer', 'more energy needed to separate I₂ molecules']], size: 11 },
  workedH: 1.75,
  qc: 'Which force is broken when bromine boils: the Br–Br bond or London forces?',
  notes: 'QUICK CHECK ANSWER: London forces between Br₂ molecules (the covalent Br–Br bond stays intact).\nSpec 3.1.3 (a): halogens as diatomic molecules; boiling-point trend explained by London forces. Boiling points (°C): F₂ −188, Cl₂ −34, Br₂ 59, I₂ 184 (rounded; I₂ sublimes on gentle heating). Trend asserted.',
}), '3.1.3 (a) Diatomic molecules');

// ======================= 6 OXIDISING AGENTS =======================
reg(D.contentSlide({
  title: 'Halogens as Oxidising Agents',
  subtitle: 'Specification 3.1.3 (b)',
  tag: '3.1.3 (b)', caption: 'a chlorine atom has 7 outer electrons (3s² 3p⁵) and gains one to form Cl⁻',
  draw: (s, p) => {
    const cx = 2.0, cy = 2.75;
    [0.5, 0.85, 1.2].forEach(r => s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: 'B9A7DB', width: 1.25 } }));
    ball(s, cx, cy, 0.28, 'C9EFC9', C.green, 1.5); label(s, cx - 0.3, cy - 0.13, 0.6, '**17+**', { size: 10, h: 0.26 });
    for (let k = 0; k < 7; k++) { const a = (k * 360 / 8 + 90) * Math.PI / 180; ball(s, cx + 1.2 * Math.cos(a), cy - 1.2 * Math.sin(a), 0.07, C.blue, C.blue); }
    const a8 = (7 * 45 + 90) * Math.PI / 180, ex = cx + 1.2 * Math.cos(a8), ey = cy - 1.2 * Math.sin(a8);
    s.addShape(SH.OVAL, { x: ex - 0.09, y: ey - 0.09, w: 0.18, h: 0.18, fill: { color: 'FFFFFF' }, line: { color: C.red, width: 1.5, dashType: 'dash' } });
    ball(s, ex + 1.1, ey - 0.3, 0.08, C.red, C.red); arrow(s, ex + 1.0, ey - 0.27, ex + 0.15, ey - 0.03, C.red, 1.75);
    label(s, ex + 1.25, ey - 0.43, 1.7, 'electron gained', { size: 10, h: 0.26, color: C.red, align: 'left' });
    eqBox(s, 3.7, 2.6, 2.5, 'Cl2 + 2e', { size: 12 });
    label(s, 3.7, 3.15, 2.5, 'Cl: **0 → −1** (reduced)', { size: 10.5, h: 0.28 });
    box(s, 0.75, 4.55, 5.5, 1.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.55, 5.2, 'Halogens **take electrons** from other species, so they are **oxidising agents**. Oxidising power **decreases** down the group.', { size: 11, h: 1.1, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Halogens have **seven outer electrons**: **ns² np⁵**.',
    'In redox reactions each atom **gains one electron** to form a **1− halide ion** (X⁻).',
    'The halogen is **reduced** (0 → −1), so it is an **oxidising agent**.',
    'Compare Group 2: metals **lose** electrons (reducing agents); halogens **gain** electrons (oxidising agents).',
  ],
  worked: { head: 'Worked example', q: 'Write the half-equation for bromine forming bromide ions.',
    steps: [['Species', 'Br₂ → Br⁻'], ['Balance', '2 Br⁻, so 2 electrons'], ['Answer', 'Br₂ + 2e⁻ → 2Br⁻ (reduction)']], size: 11 },
  workedH: 1.75,
  qc: 'Give the outer-shell electron configuration of iodine.',
  notes: `QUICK CHECK ANSWER: 5s² 5p⁵.\nSpec 3.1.3 (b): outer shell s²p⁵ electron configuration and gain of one electron in many redox reactions to form 1− ions. Half-equation: ${EQ['Cl2 + 2e']} (balanced in the build script).`,
}), '3.1.3 (b) Oxidising agents');

// ======================= 7 DISPLACEMENT =======================
reg(D.contentSlide({
  title: 'Displacement Reactions',
  subtitle: 'Specification 3.1.3 (c)',
  tag: '3.1.3 (c)', caption: 'halogen (aq) added to halide (aq): a more reactive halogen displaces a less reactive one',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const cell = (a, b) => (a === b ? { text: '—', options: { align: 'center', fill: { color: 'EEEEEE' } } } : reacts(a, b) ? { text: `${COLOUR[b][0]}\n${b}₂ formed`, options: { align: 'center', bold: true, color: C.white, fill: { color: HEX[COLOUR[b][0]] } } } : { text: 'no reaction', options: { align: 'center', color: C.grey, fill: { color: C.white } } });
    s.addTable([[HDR('added ↓  to →'), HDR('Cl⁻(aq)'), HDR('Br⁻(aq)'), HDR('I⁻(aq)')], ...ORDER.map(a => [{ text: `${a}₂(aq)`, options: { bold: true, align: 'center', fill: { color: C.cardBlue } } }, ...ORDER.map(b => cell(a, b))])],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.4, 1.37, 1.37, 1.36], rowH: 0.6, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    eqBox(s, 0.85, 4.15, 5.3, 'Cl2 Br-', { size: 12, h: 0.45 });
    eqBox(s, 0.85, 4.65, 5.3, 'Cl2 I-', { size: 12, h: 0.45 });
    eqBox(s, 0.85, 5.15, 5.3, 'Br2 I-', { size: 12, h: 0.45 });
  },
  head: 'Key ideas',
  lines: [
    'A halogen **oxidises** the halide ions of any halogen **below** it: it **displaces** that halogen.',
    'Cl₂ displaces Br₂ and I₂; Br₂ displaces I₂; I₂ displaces neither.',
    'The halide ions are **oxidised** (−1 → 0); the added halogen is **reduced** (0 → −1).',
    'This shows reactivity (oxidising power) **decreases down the group**.',
  ],
  worked: { head: 'Worked example', q: 'Write the full and ionic equations for Br₂(aq) with NaI(aq).',
    steps: [['Full', EQ['Br2 NaI']], ['Ionic', EQ['Br2 I-']], ['Answer', 'Na⁺ is a spectator ion; solution turns brown']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why does bromine water not react with potassium chloride solution?',
  notes: `QUICK CHECK ANSWER: bromine is a weaker oxidising agent than chlorine, so it cannot oxidise Cl⁻ ions.\nSpec 3.1.3 (c): trend in reactivity from reactions with other halide ions. Table generated from the reactivity order Cl > Br > I (3 reactions, asserted). Colours of the halogen formed in water: Br₂ orange, I₂ brown. Equations balanced in the build script.`,
}), '3.1.3 (c) Displacement');

// ======================= 8 COLOURS IN CYCLOHEXANE =======================
reg(D.contentSlide({
  title: 'Identifying the Halogen: Using Cyclohexane',
  subtitle: 'Specification 3.1.3 (c)',
  tag: '3.1.3 (c)', caption: 'after shaking with cyclohexane: the top (organic) layer shows the halogen colour',
  draw: (s, p) => {
    HAL.slice(1).forEach(([m, , , , , aq, org], i) => {
      const x = 1.2 + i * 1.8;
      tube(s, x, 1.85, 0.6, 2.3, [[HEX[aq === 'pale green' ? 'pale green' : 'colourless'], 0.45], [HEX[org], 0.35]], { label: `**${m}**\n${org}` });
      label(s, x - 0.55, 4.7, 1.7, `in water: ${aq}`, { size: 9.5, h: 0.26, color: C.grey });
    });
    label(s, 0.8, 1.45, 5.4, 'top layer: cyclohexane     bottom layer: water', { size: 10, h: 0.28, color: C.grey });
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, 'I₂ is **brown** in water but **violet** in cyclohexane.', { size: 11, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    'Brown (Br₂ or I₂?) solutions in water can look **similar**.',
    'Add **cyclohexane** and shake: the halogen, a **non-polar** molecule, dissolves **better** in the **organic** layer.',
    'Cyclohexane is **less dense** than water, so it forms the **top** layer.',
    'Organic layer: Cl₂ **pale green**, Br₂ **orange**, I₂ **violet**.',
  ],
  worked: { head: 'Exam technique', q: 'Chlorine water is added to KI(aq) and then cyclohexane. What is seen?',
    steps: [['Reaction', 'Cl₂ displaces I₂'], ['Water', 'solution turns brown'], ['Answer', 'top cyclohexane layer turns violet']], size: 11 },
  workedH: 1.75,
  qc: 'Why does iodine dissolve better in cyclohexane than in water?',
  notes: 'QUICK CHECK ANSWER: I₂ is non-polar; it forms London forces with non-polar cyclohexane ("like dissolves like").\nSpec 3.1.3 (c): colours in aqueous and organic solutions. Cyclohexane colours: Cl₂ pale green, Br₂ orange (red-orange), I₂ violet (purple). Tube colours are illustrative.',
}), '3.1.3 (c) Cyclohexane');

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.1.3 (a)–(c) • properties and displacement', [
  { q: 'Explain why the boiling points of the halogens increase down the group.', marks: 2, ms: 'More electrons, so stronger London forces (1); more energy needed to overcome them (1).' },
  { q: 'Write the ionic equation, with state symbols, for chlorine reacting with iodide ions.', marks: 1, ms: `${EQ['Cl2 I-']} (1).` },
  { q: 'Bromine water is added to sodium iodide solution, then cyclohexane is added and shaken. State the colour of the top layer.', marks: 1, ms: 'Violet / purple (1).' },
  { q: 'Identify the oxidising agent in the reaction of Cl₂ with Br⁻, giving the oxidation number changes.', marks: 2, ms: 'Cl₂ is the oxidising agent (1); Cl 0 → −1 and Br −1 → 0 (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 REACTIVITY TREND =======================
reg(D.contentSlide({
  title: 'Explaining the Reactivity Trend',
  subtitle: 'Specification 3.1.3 (d)',
  tag: '3.1.3 (d)', caption: 'an electron gained by Cl is closer to the nucleus and less shielded than one gained by I',
  draw: (s, p) => {
    [['Cl', 1.9, 0.75, 2, 'C9EFC9', C.green], ['I', 4.65, 1.25, 4, 'E3D3F5', '6A3FA0']].forEach(([el, cx, R, shells, f, e]) => {
      const cy = 2.85;
      for (let k = 1; k <= shells; k++) { const r = 0.22 + (R - 0.22) * k / shells; s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: k === shells ? e : 'C9C2D6', width: k === shells ? 1.5 : 1 } }); }
      ball(s, cx, cy, 0.2, f, e, 1.25); label(s, cx - 0.3, cy - 0.12, 0.6, `**${el}**`, { size: 10, h: 0.24 });
      ball(s, cx + R * 0.72, cy - R * 0.72, 0.07, C.red, C.red);
      arrow(s, cx + R * 0.68, cy - R * 0.68, cx + 0.2, cy - 0.2, C.green, 1.5, { dash: 'dash' });
      label(s, cx - 1.0, cy + R + 0.1, 2.0, el === 'Cl' ? '**strong** attraction' : '**weaker** attraction', { size: 10.5, h: 0.28, color: C.green });
    });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Down the group it is **harder to gain** an electron, so oxidising power and reactivity **decrease**.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Reacting means **gaining one electron** into the outer shell.',
    'Down the group: **atomic radius increases** and there is **more shielding**.',
    'So there is **less attraction** between the nucleus and an **incoming electron**.',
    'The halogen gains electrons **less easily**: **reactivity decreases** down the group (the opposite of Group 2).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why chlorine is a stronger oxidising agent than bromine.',
    steps: [['Radius', 'Cl atom smaller: outer shell closer to the nucleus'], ['Shielding', 'fewer inner shells'], ['Answer', 'stronger attraction for an electron: Cl gains it more easily']], size: 11 },
  workedH: 1.75,
  qc: 'Why do halogens get **less** reactive down the group, while Group 2 metals get **more** reactive?',
  notes: 'QUICK CHECK ANSWER: halogens must GAIN an electron (harder with weaker attraction); Group 2 metals LOSE electrons (easier with weaker attraction).\nSpec 3.1.3 (d): explanation of the trend in reactivity from the decreasing ease of forming 1− ions, in terms of attraction, atomic radius and electron shielding. Diagram not to scale.',
}), '3.1.3 (d) Reactivity trend');

// ======================= 11 PRACTICE: DISPLACEMENT =======================
{
  const s = D.contentHeader('Practice: Displacement Reactions', 'Specification 3.1.3 (b)–(d) • predict, write the ionic equation, describe the colour', { tag: '3.1.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Chlorine water is added to potassium bromide solution. Predict, write equations and give the observation.',
    [['Predict', 'Cl above Br: reaction'], ['Full', EQ['Cl2 KBr']], ['Ionic', EQ['Cl2 Br-']], ['Redox', 'Cl 0 → −1; Br −1 → 0'], ['Answer', 'colourless → orange solution']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Does iodine react with sodium bromide? Explain.',
    '**2** Write the ionic equation for bromine water with iodide ions and state the colour change.',
    '**3** Write the half-equation for iodide ions being oxidised.',
    '**4** Explain why fluorine is the strongest oxidising agent in the group.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In the My turn, which ion is the **spectator** ion?');
  D.notes(s, `YOUR TURN ANSWERS: 1) No: iodine is a weaker oxidising agent than bromine and cannot oxidise Br⁻. 2) ${EQ['Br2 I-']}; orange/yellow → brown. 3) ${EQ['2I- ox']}. 4) F is the smallest atom with the least shielding, so the strongest attraction for an incoming electron.\nQUICK CHECK: K⁺.\nEquations balanced in the build script.`);
  reg(s, 'Practice: displacement');
}

// ======================= 12 DISPROPORTIONATION: WATER =======================
reg(D.contentSlide({
  title: 'Disproportionation: Chlorine and Water',
  subtitle: 'Specification 3.1.3 (e)(i)',
  tag: '3.1.3 (e)', caption: 'chlorine is both oxidised and reduced in the same reaction',
  draw: (s, p) => {
    box(s, 0.85, 1.7, 5.3, 0.65, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    [['Cl₂(g)', 1.45], ['+  H₂O(l)  ⇌', 2.55], ['HClO(aq)', 3.75], ['+  HCl(aq)', 5.15]].forEach(([t, x]) => label(s, x - 0.6, 1.7, 1.2, `**${t}**`, { size: 14, h: 0.65, color: C.ink }));
    assert.strictEqual(EQ['Cl2 H2O'], 'Cl₂(g) + H₂O(l) ⇌ HClO(aq) + HCl(aq)');
    const y0 = 2.6;
    [['Cl₂', 0, 1.45], ['HClO', oxCl.HClO, 3.75], ['HCl', oxCl.HCl, 5.35]].forEach(([sp, ox, x]) => { label(s, x - 0.5, y0, 1.0, `**${ox > 0 ? '+' : ox < 0 ? '−' : ''}${Math.abs(ox)}**`, { size: 14, h: 0.32, color: ox > 0 ? C.red : ox < 0 ? C.blue : C.ink }); });
    arrow(s, 1.8, 3.05, 3.5, 3.05, C.red, 1.75); label(s, 1.8, 3.1, 1.7, 'oxidised (0 → +1)', { size: 10, h: 0.26, color: C.red });
    line(s, 1.45, 3.0, 1.45, 3.65, C.blue, 1.75); arrow(s, 1.45, 3.65, 5.35, 3.65, C.blue, 1.75); label(s, 2.5, 3.7, 2.4, 'reduced (0 → −1)', { size: 10, h: 0.26, color: C.blue });
    box(s, 0.75, 4.3, 5.5, 1.35, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.3, 5.2, '**HClO** (chloric(I) acid) kills bacteria. Universal indicator added to chlorine water turns **red** (acids) then **bleaches** (HClO).', { size: 11, h: 1.35, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Disproportionation:** the **same element** is **both oxidised and reduced** in one reaction.',
    'Chlorine + water: Cl goes from **0** to **+1** in HClO and to **−1** in HCl.',
    'This reaction is used in **water treatment**: the chloric(I) acid and ClO⁻ ions kill **bacteria**.',
    'The reaction is **reversible** (⇌).',
  ],
  worked: { head: 'Worked example', q: 'Show that Cl₂ + H₂O ⇌ HClO + HCl is disproportionation.',
    steps: [['Cl₂', 'oxidation number 0'], ['HClO', 'H +1, O −2, so Cl +1 (oxidised)'], ['Answer', 'HCl: Cl −1 (reduced): same element both ways']], size: 11 },
  workedH: 1.75,
  qc: 'What colour changes are seen when universal indicator is added to chlorine water?',
  notes: `QUICK CHECK ANSWER: turns red (acidic HCl and HClO), then decolourises (bleached by HClO).\nSpec 3.1.3 (e)(i): disproportionation in the reaction of chlorine with water, as used in water treatment. ${EQ['Cl2 H2O']}. Oxidation numbers computed in the build script (Cl in HClO = +1).`,
}), '3.1.3 (e) Chlorine and water');

// ======================= 13 DISPROPORTIONATION: NaOH =======================
reg(D.contentSlide({
  title: 'Disproportionation: Chlorine and Cold NaOH',
  subtitle: 'Specification 3.1.3 (e)(ii)',
  tag: '3.1.3 (e)', caption: 'making household bleach, NaClO (sodium chlorate(I))',
  draw: (s, p) => {
    label(s, 0.85, 1.5, 5.3, '**Full equation** (cold, dilute NaOH)', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.8, 5.3, 'Cl2 NaOH', { size: 12.5, h: 0.6 });
    label(s, 0.85, 2.55, 5.3, '**Ionic equation**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.85, 5.3, 'Cl2 OH- ionic', { size: 12.5, h: 0.6 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Cl₂', '0', 'reactant'], ['NaClO', `+${oxCl.NaClO}`, 'oxidised'], ['NaCl', String(oxCl.NaCl).replace('-', '−'), 'reduced']];
    s.addTable([[HDR('Species'), HDR('Cl oxidation number'), HDR('Change')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', color: j === 2 && i ? (i === 1 ? C.red : C.blue) : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.7, w: 5.5, colW: [1.5, 2.2, 1.8], rowH: 0.34, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.85, 5.15, 5.3, 'NaClO: sodium chlorate(I) — the active ingredient in **bleach**', { size: 10.5, h: 0.3, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'Chlorine reacts with **cold, dilute** sodium hydroxide to make **bleach**.',
    'Cl is **oxidised** (0 → +1 in NaClO) and **reduced** (0 → −1 in NaCl): **disproportionation**.',
    'Bleach is used for **cleaning**, **disinfecting** and bleaching paper and textiles.',
    'The name chlorate(**I**) shows the **+1** oxidation number of Cl.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the oxidation number of Cl in ClO⁻.',
    steps: [['O', '−2'], ['Total', 'Cl + (−2) = −1 (ion charge)'], ['Answer', 'Cl = +1: chlorate(I)']], size: 11 },
  workedH: 1.75,
  qc: 'Name the two chlorine-containing products when chlorine reacts with cold dilute NaOH.',
  notes: `QUICK CHECK ANSWER: sodium chlorate(I), NaClO, and sodium chloride, NaCl.\nSpec 3.1.3 (e)(ii): disproportionation of chlorine with cold dilute aqueous sodium hydroxide, as used to form bleach. ${EQ['Cl2 NaOH']}; ionic ${EQ['Cl2 OH- ionic']}. Hot concentrated NaOH gives NaClO₃ (not required).`,
}), '3.1.3 (e) Chlorine and NaOH');

// ======================= 14 WATER TREATMENT =======================
reg(D.contentSlide({
  title: 'Chlorine in Water Treatment: Benefits and Risks',
  subtitle: 'Specification 3.1.3 (f)',
  tag: '3.1.3 (f)', caption: 'a judgement: the benefits of chlorination outweigh the risks at low concentrations',
  draw: (s, p) => {
    const col = (x, head, fill, border, items, hc) => {
      box(s, x, 1.5, 2.65, 3.9, fill, border, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, x, 1.6, 2.65, `**${head}**`, { size: 13, h: 0.35, color: hc });
      s.addText(D.para(items, { size: 11 }), { x: x + 0.15, y: 2.05, w: 2.35, h: 3.25, valign: 'top', margin: 0, fontFace: 'Calibri', paraSpaceAfter: 4 });
    };
    col(0.75, 'Benefits', 'E8F5E9', '9CCC9C', ['Kills **bacteria** and other microorganisms.', 'Prevents diseases such as **cholera** and typhoid.', 'Stays in the water supply, so it **keeps working** in the pipes.'], C.green);
    col(3.6, 'Risks', 'FDECEC', 'E8A5A5', ['Chlorine is a **toxic** gas (respiratory irritant).', 'Reacts with organic matter to form **chlorinated hydrocarbons**, some may cause **cancer**.', '**Ethical** issue: compulsory treatment with no choice.'], C.red);
  },
  head: 'Key ideas',
  lines: [
    'Small amounts of chlorine are added to drinking water to **kill bacteria**.',
    'The **health benefits** (preventing waterborne disease) are huge.',
    'The **risks** are toxicity of chlorine gas and the formation of **chlorinated hydrocarbons**.',
    'Alternatives: **ozone** or **UV light** (but they do not keep working in the pipes).',
  ],
  worked: { head: 'Exam technique', q: 'Give one benefit and one risk of chlorinating drinking water.',
    steps: [['Benefit', 'kills bacteria / prevents disease'], ['Risk', 'forms chlorinated hydrocarbons (possible carcinogens)'], ['Answer', 'one of each, clearly labelled']], size: 11 },
  workedH: 1.75,
  qc: 'Suggest why chlorine is used rather than UV light in most water supplies.',
  notes: 'QUICK CHECK ANSWER: chlorine stays dissolved, so it keeps killing bacteria as water travels through the pipes; UV only acts at the treatment works.\nSpec 3.1.3 (f): benefits of chlorine use in water treatment (killing bacteria) contrasted with associated risks (hazards of toxic chlorine gas and possible risks from forming chlorinated hydrocarbons).',
}), '3.1.3 (f) Water treatment');

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.1.3 (d)–(f) • trend and disproportionation', [
  { q: 'Explain why the reactivity of the halogens decreases down the group.', marks: 3, ms: 'Atomic radius increases / more shells (1); more shielding (1); less attraction for an incoming electron, so electrons gained less easily (1).' },
  { q: 'Define **disproportionation**.', marks: 1, ms: 'The same element is both oxidised and reduced in one reaction (1).' },
  { q: 'Write the equation for chlorine reacting with cold dilute sodium hydroxide.', marks: 1, ms: `${EQ['Cl2 NaOH']} (1).` },
  { q: 'State one risk of using chlorine in water treatment.', marks: 1, ms: 'Toxic gas / forms chlorinated hydrocarbons that may cause cancer (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 HALIDE TEST =======================
reg(D.contentSlide({
  title: 'Testing for Halide Ions',
  subtitle: 'Specification 3.1.3 (g)',
  tag: '3.1.3 (g)', caption: 'add dilute HNO₃, then AgNO₃(aq): coloured precipitates of the silver halides',
  draw: (s, p) => {
    AGX.forEach(([ion, ppt, col, hex], i) => {
      const x = 1.2 + i * 1.8;
      tube(s, x, 1.75, 0.6, 1.9, [[hex, 0.25], ['F4F8FC', 0.45]], { ppt: hex, label: `**${ion}**\n${ppt}: ${col}` });
    });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Precipitate'), HDR('Colour'), HDR('Then add NH₃(aq)')], ...AGX.map((r, i) => [r[1], r[2], r[4]].map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.3, w: 5.5, colW: [1.3, 1.1, 3.1], rowH: 0.32, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Add **dilute nitric acid** first (removes carbonate ions, which would also give a precipitate), then **silver nitrate** solution.',
    'Ionic equation: **Ag⁺(aq) + X⁻(aq) → AgX(s)**.',
    'Colours: AgCl **white**, AgBr **cream**, AgI **yellow**: hard to tell apart.',
    'Confirm with **ammonia**: AgCl dissolves in **dilute**, AgBr only in **concentrated**, AgI **insoluble**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is nitric acid, not hydrochloric acid, added before AgNO₃?',
    steps: [['Purpose', 'remove CO₃²⁻ (would form Ag₂CO₃)'], ['Not HCl', 'adds Cl⁻, giving a false white precipitate'], ['Answer', 'HNO₃ adds no halide ions']], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation, with state symbols, for the formation of silver bromide.',
  notes: `QUICK CHECK ANSWER: ${EQ['Ag Br']}.\nSpec 3.1.3 (g): precipitation reactions of the aqueous anions Cl⁻, Br⁻ and I⁻ with aqueous silver ions, followed by aqueous ammonia, and their use as a test for different halide ions. Precipitate colours are standard; tube shading is illustrative. Equations balanced in the build script.`,
}), '3.1.3 (g) Halide test');

// ======================= 17 PRACTICE: CALCULATIONS =======================
{
  const s = D.contentHeader('Practice: Halogen Calculations', 'Specification 3.1.3 with 2.1.3 • equation → moles → ratio → answer', { tag: '3.1.3 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'What mass of NaClO forms when 1.42 g of Cl₂ reacts with excess cold dilute NaOH?',
    [['Equation', 'Cl₂ + 2NaOH → NaClO + NaCl + H₂O'], ['n(Cl₂)', `1.42 ÷ 71.0 = ${p3(mtCl)} mol`], ['Ratio', 'Cl₂ : NaClO = 1 : 1'], ['Mass', `${p3(mtCl)} × 74.5 = ${p3(mtNaClO)} g`], ['Answer', `${p3(mtNaClO)} g`]], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** What volume (dm³, RTP) does 1.42 g of Cl₂ occupy?',
    '**2** Excess AgNO₃(aq) is added to 25.0 cm³ of 0.100 mol dm⁻³ NaBr. What mass of AgBr forms?',
    '**3** What volume (cm³) of 2.00 mol dm⁻³ NaOH reacts with 1.42 g of Cl₂?',
    '**4** What mass of AgCl forms from 0.585 g of NaCl?',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the ratio of Cl₂ to NaOH **1 : 2**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${p3(mtCl)} × 24.0 = ${p3(y1)} dm³. 2) n = 2.50 × 10⁻³ mol; × 187.8 = ${p3(y2)} g. 3) n(NaOH) = 0.0400 mol; ÷ 2.00 = 0.0200 dm³ = ${p3(y3)} cm³. 4) n(NaCl) = 0.0100 mol; × 143.4 = ${p3(y4)} g.\nQUICK CHECK: two NaOH supply the two Na needed for NaClO and NaCl.\nAll values asserted in the build script (OCR data-sheet Ar; Vm 24.0 dm³ mol⁻¹).`);
  reg(s, 'Practice: calculations');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.1.3 (g) • the halide test', [
  { q: 'Describe how you would test a solution for halide ions.', marks: 2, ms: 'Add dilute nitric acid (1); then silver nitrate solution, look for a precipitate (1).' },
  { q: 'State the colour of the precipitate formed with iodide ions.', marks: 1, ms: 'Yellow (1).' },
  { q: 'Explain how ammonia can distinguish AgCl from AgBr.', marks: 2, ms: 'AgCl dissolves in dilute NH₃ (1); AgBr dissolves only in concentrated NH₃ (1).' },
  { q: 'Write the ionic equation for the formation of silver chloride.', marks: 1, ms: `${EQ['Ag Cl']} (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Halogen', 'Group 17 element; diatomic X₂.'],
  ['Halide ion', 'X⁻, formed by gaining one electron.'],
  ['ns² np⁵', 'Outer configuration of the halogens.'],
  ['Oxidising agent', 'Gains electrons; is reduced.'],
  ['London forces', 'Increase down the group: b.p. rises.'],
  ['Displacement', 'More reactive halogen oxidises a halide.'],
  ['Spectator ion', 'Unchanged in the reaction.'],
  ['Cyclohexane', 'Organic solvent: top layer, shows halogen colour.'],
  ['Reactivity trend', 'Decreases down Group 17.'],
  ['Disproportionation', 'Same element oxidised and reduced.'],
  ['Chloric(I) acid', 'HClO: kills bacteria in water.'],
  ['Sodium chlorate(I)', 'NaClO: bleach.'],
  ['Chlorinated hydrocarbons', 'Risk of chlorination: possible carcinogens.'],
  ['Silver nitrate test', 'Ag⁺ + X⁻ → AgX(s).'],
  ['AgCl / AgBr / AgI', 'White / cream / yellow.'],
  ['Ammonia test', 'Dilute dissolves AgCl; conc. dissolves AgBr.'],
], { notes: 'Cover-and-recall. Learn colours exactly: water vs cyclohexane, and the silver halides.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('A student has three unlabelled solutions: KCl(aq), KBr(aq) and KI(aq).', [
  { l: 'a', q: 'Describe how the student could use silver nitrate and ammonia to identify each solution.', marks: 4, ms: 'Add dilute HNO₃ then AgNO₃ (1); white / cream / yellow precipitates for Cl⁻ / Br⁻ / I⁻ (1); AgCl dissolves in dilute NH₃ (1); AgBr dissolves in concentrated NH₃, AgI does not (1).' },
  { l: 'b', q: 'Write the ionic equation, with state symbols, for the reaction with KI(aq).', marks: 1, ms: `${EQ['Ag I']} (1).` },
  { l: 'c', q: 'Chlorine water is added to KBr(aq). Write the ionic equation and state what is seen.', marks: 2, ms: `${EQ['Cl2 Br-']} (1); solution turns orange (1).` },
  { l: 'd', q: 'Explain why chlorine is more reactive than bromine.', marks: 3, ms: 'Cl smaller atomic radius (1); less shielding (1); stronger attraction for an incoming electron (1).' },
  { l: 'e', q: `Excess AgNO₃ is added to a solution containing 0.0100 mol of I⁻. Calculate the mass of AgI formed.`, marks: 1, ms: `0.0100 × 234.8 = ${p3(fq)} g (1).` },
  { l: 'f', q: 'Chlorine reacts with water. Show, using oxidation numbers, that this is disproportionation.', marks: 2, ms: 'Cl 0 → +1 in HClO, oxidised (1); Cl 0 → −1 in HCl, reduced (1).' },
], 13, { subtitle: 'Specification 3.1.3 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain why bromine is a liquid but chlorine is a gas at room temperature. Use the number of electrons in each molecule.', marks: 3, ms: 'Br₂ has 70 electrons, Cl₂ has 34 (1); Br₂ has stronger London forces (1); more energy needed to separate the molecules (1).' },
  { n: '2', q: 'Write the equation for chlorine and water. Give the oxidation number of Cl in each species.', marks: 3, ms: `${EQ['Cl2 H2O']} (1); Cl₂ 0 (1); HClO +1 and HCl −1 (1).` },
  { n: '3', q: 'Calculate the volume of Cl₂ (dm³, RTP) needed to make 7.45 g of NaClO.', marks: 2, ms: `n(NaClO) = 7.45 ÷ 74.5 = 0.100 mol = n(Cl₂) (1); V = × 24.0 = ${p3(hw)} dm³ (1).` },
  { n: '4', q: 'Give one benefit and two risks of adding chlorine to drinking water.', marks: 3, ms: 'Benefit: kills bacteria / prevents disease (1); risk: toxic gas (1); forms chlorinated hydrocarbons, possible carcinogens (1).' },
  { n: '5', q: '**Extended response.** Describe how displacement reactions show the trend in reactivity of chlorine, bromine and iodine, and explain the trend.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Cl₂ displaces Br₂ from Br⁻ (orange) and I₂ from I⁻ (brown); Br₂ displaces I₂ from I⁻; I₂ displaces neither.',
    `Ionic equations, e.g. ${EQ['Cl2 Br-']}; ${EQ['Br2 I-']}.`,
    'Cyclohexane confirms the halogen formed: Br₂ orange, I₂ violet.',
    'Order of oxidising power: Cl₂ > Br₂ > I₂.',
    'Down the group: atomic radius and shielding increase.',
    'Less attraction for an incoming electron, so halogens gain electrons less easily and are less reactive.',
  ], 'Level 3 answers give the displacement results with colours AND correct ionic equations AND a full explanation in terms of radius, shielding and attraction.');
}
D.homework('Answer every question. Include state symbols in every equation.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.1.3_Halogens.pptx')).then(() => { console.log(SLIDES.join('\n')); });
