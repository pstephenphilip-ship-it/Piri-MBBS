// build_5_1_1.js — OCR A Level Chemistry A (H432) 5.1.1 How fast?:
// orders and rate equations, rate constant and units; concentration–time graphs, half-life, rate–concentration graphs;
// initial rates and clock reactions (PAG 9, 10); rate-determining step; Arrhenius equation and plots.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, parseF, draw } = require('./alevel_common');

const DECK = {
  code: '5.1.1',
  title: 'How fast?',
  subtitle: 'Rate equations, orders, half-life, rate-determining step and the Arrhenius equation',
  specRange: '5.1.1 (a)–(f)',
  paper: 'Papers 1 and 3',
  keywords: ['Rate equation', 'Order', 'Rate constant', 'Half-life', 'Rate-determining step', 'Arrhenius'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
// scientific notation to 3 s.f., e.g. 1.50 × 10⁻³
function sci(v, sf = 3) { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); const m = v / Math.pow(10, e); const ms = (m * (1 + 1e-12)).toFixed(sf - 1); if (+ms >= 10) return sci(v * (1 + 1e-9), sf); return e === 0 ? ms : `${ms} × 10${sup(e)}`; }
assert.strictEqual(sci(1.5e-3), '1.50 × 10⁻³'); assert.strictEqual(sci(4.05e-2), '4.05 × 10⁻²'); assert.strictEqual(sci(6.0), '6.00');

// ======================= RATE EQUATIONS (checked) =======================
// units of k for overall order n: (mol dm⁻³)^(1−n) s⁻¹
function kUnits(n) {
  const mol = 1 - n, dm = -3 * (1 - n), parts = [];
  if (dm) parts.push(`dm${dm === 1 ? '' : sup(dm)}`);
  if (mol) parts.push(`mol${mol === 1 ? '' : sup(mol)}`);
  parts.push('s⁻¹');
  return parts.join(' ');
}
assert.strictEqual(kUnits(0), 'dm⁻³ mol s⁻¹'); // dimensionally mol dm⁻³ s⁻¹: displayed in conventional order below
const KU = n => (n === 0 ? 'mol dm⁻³ s⁻¹' : kUnits(n));
assert.strictEqual(KU(1), 's⁻¹'); assert.strictEqual(KU(2), 'dm³ mol⁻¹ s⁻¹'); assert.strictEqual(KU(3), 'dm⁶ mol⁻² s⁻¹');
// order from a pair of experiments: ratio of rates = (ratio of conc)^m
function order(c1, c2, r1, r2) { const m = Math.log(r2 / r1) / Math.log(c2 / c1); assert(Math.abs(m - Math.round(m)) < 0.02, 'non-integer order ' + m); return Math.round(m); }
// initial-rates experiments for A + B: rate = k[A][B]²
const KA = 1.50e3;
const rA = (a, b) => KA * a * b * b;
const IR = [[0.010, 0.010], [0.020, 0.010], [0.010, 0.020], [0.030, 0.030]].map(([a, b]) => [a, b, +rA(a, b).toPrecision(3)]);
const oA = order(IR[0][0], IR[1][0], IR[0][2], IR[1][2]), oB = order(IR[0][1], IR[2][1], IR[0][2], IR[2][2]);
assert.deepStrictEqual([oA, oB], [1, 2]);
calc('k from exp 1', IR[0][2] / (IR[0][0] * IR[0][1] ** 2), 1500);
calc('exp 4 rate', IR[3][2], 0.0405);
// practice: 2NO + 2H2 → N2 + 2H2O, rate = k[NO]²[H2]
eq('NO H2', [[2, 'NO', 'g'], [2, 'H2', 'g']], [[1, 'N2', 'g'], [2, 'H2O', 'g']]);
const KN = 3.80e2, rN = (n, h) => KN * n * n * h;
const PN = [[0.0020, 0.0040], [0.0040, 0.0040], [0.0020, 0.0080]].map(([n, h]) => [n, h, +rN(n, h).toPrecision(3)]);
assert.deepStrictEqual([order(PN[0][0], PN[1][0], PN[0][2], PN[1][2]), order(PN[0][1], PN[2][1], PN[0][2], PN[2][2])], [2, 1]);
calc('NO k', +p3(PN[0][2] / (PN[0][0] ** 2 * PN[0][1])), 380);
// recap 1 k
calc('R1 k', 3.0e-4 / (0.050 ** 2 * 0.020), 6.0);

// ======================= GRAPHS (checked) =======================
const A0 = 0.100, THALF = 50, K1 = Math.LN2 / THALF, K0 = 5.0e-4;
const c1 = t => A0 * Math.exp(-K1 * t), c0 = t => Math.max(0, A0 - K0 * t);
[1, 2, 3].forEach(n => calc(`conc after ${n} half-lives`, +c1(n * THALF).toPrecision(3), +(A0 / 2 ** n).toPrecision(3)));
calc('k from t1/2', +p3(0.693 / THALF), 0.0139);
calc('initial rate first order', +p3(K1 * A0), 0.00139);
calc('zero order end', A0 / K0, 200);
// clock reaction data: t ∝ 1/[S2O8 2-]
eq('clock', [[1, 'S2O8^2-', 'aq'], [2, 'I^-', 'aq']], [[2, 'SO4^2-', 'aq'], [1, 'I2', 'aq']]);
const CLK = [0.010, 0.020, 0.030, 0.040, 0.050].map(c => [c, +(1.20 / c).toPrecision(3)]);
assert.deepStrictEqual(CLK.map(r => r[1]), [120, 60, 40, 30, 24]);
const inv = CLK.map(([c, t]) => [c, 1000 / t]);
inv.forEach(([c, v]) => assert(Math.abs(v / c - inv[0][1] / inv[0][0]) < 0.5, 'clock 1/t not proportional'));
calc('R2 k', +p3(0.693 / 40), 0.0173);

// ======================= MECHANISMS (checked) =======================
// sum steps, cancel species on both sides, compare with overall equation
function sumSteps(steps) {
  const net = {};
  steps.forEach(([l, r]) => { l.forEach(([n, f]) => { net[f] = (net[f] || 0) - n; }); r.forEach(([n, f]) => { net[f] = (net[f] || 0) + n; }); });
  return Object.fromEntries(Object.entries(net).filter(([, v]) => v));
}
const ST1 = [[[[1, 'NO2'], [1, 'F2']], [[1, 'NO2F'], [1, 'F']]], [[[1, 'NO2'], [1, 'F']], [[1, 'NO2F']]]];
assert.deepStrictEqual(sumSteps(ST1), { NO2: -2, F2: -1, NO2F: 2 });
eq('NO2 F2', [[2, 'NO2', 'g'], [1, 'F2', 'g']], [[2, 'NO2F', 'g']]);
// step balance
ST1.forEach(([l, r]) => { const at = side => side.reduce((o, [n, f]) => { Object.entries(parseF(f).atoms).forEach(([e, v]) => { o[e] = (o[e] || 0) + n * v; }); return o; }, {}); assert.deepStrictEqual(at(l), at(r)); });
// slow step reactants = species in the rate equation
const RE1 = ['NO2', 'F2']; assert.deepStrictEqual(ST1[0][0].map(x => x[1]).sort(), RE1.slice().sort());
eq('iodination', [[1, 'CH3COCH3', 'aq'], [1, 'I2', 'aq']], [[1, 'CH3COCH2I', 'aq'], [1, 'HI', 'aq']]);
// SN1: (CH3)3CBr + OH- → (CH3)3COH + Br-
const ST2 = [[[[1, '(CH3)3CBr']], [[1, '(CH3)3C+'], [1, 'Br-']]], [[[1, '(CH3)3C+'], [1, 'OH-']], [[1, '(CH3)3COH']]]];
assert.deepStrictEqual(sumSteps(ST2), { '(CH3)3CBr': -1, 'Br-': 1, 'OH-': -1, '(CH3)3COH': 1 });
eq('SN1', [[1, '(CH3)3CBr', 'l'], [1, 'OH^-', 'aq']], [[1, '(CH3)3COH', 'l'], [1, 'Br^-', 'aq']]);

// ======================= ARRHENIUS (checked) =======================
const R = 8.314;
const kRatio = (Ea, T1, T2) => Math.exp(Ea / R * (1 / T1 - 1 / T2));
calc('ratio 50 kJ 298→308', +kRatio(50000, 298, 308).toFixed(2), 1.93);
calc('HW ratio 60 kJ 300→310', +kRatio(60000, 300, 310).toFixed(2), 2.17);
const EA = 75.0e3, AF = 4.0e11;
const ARR = [300, 310, 320, 330, 340].map(Tk => [+(1000 / Tk).toFixed(3), +(Math.log(AF) - EA / (R * Tk)).toFixed(2)]);
// least-squares on rounded data
function fit(pts) { const n = pts.length, sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0); const m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m, c: (sy - m * sx) / n }; }
const FIT = fit(ARR); // x in 10⁻³ K⁻¹ → gradient in 10³ K
const EAfit = -FIT.m * 1000 * R / 1000; // kJ
assert(Math.abs(EAfit - 75.0) < 0.75, 'Ea from fit ' + EAfit);
calc('ln A', +Math.log(AF).toFixed(1), 26.7);
// gradient read from the line end points (x 2.90 and 3.40)
const yAt = x => FIT.m * x + FIT.c, GX1 = 2.90, GX2 = 3.40;
const grad = (yAt(GX2) - yAt(GX1)) / ((GX2 - GX1) * 1e-3);
calc('Ea from gradient kJ', +p3(-grad * R / 1000), 75.1);
calc('R3 Ea', +p3(8.0e3 * R / 1000), 66.5);
// full question: H2O2 + 2I- + 2H+ → I2 + 2H2O, rate = k[H2O2][I-]
eq('H2O2 I', [[1, 'H2O2', 'aq'], [2, 'I^-', 'aq'], [2, 'H^+', 'aq']], [[1, 'I2', 'aq'], [2, 'H2O', 'l']]);
const KF = 2.30e-2, rF = (h, i) => KF * h * i;
const FQ = [[0.010, 0.010, 0.10], [0.020, 0.010, 0.10], [0.010, 0.030, 0.10], [0.010, 0.010, 0.20]].map(([h, i, H]) => [h, i, H, +rF(h, i).toPrecision(3)]);
assert.deepStrictEqual([order(FQ[0][0], FQ[1][0], FQ[0][3], FQ[1][3]), order(FQ[0][1], FQ[2][1], FQ[0][3], FQ[2][3])], [1, 1]);
assert.strictEqual(FQ[3][3], FQ[0][3]); // zero order in H+
calc('FQ k', +p3(FQ[0][3] / (FQ[0][0] * FQ[0][1])), 0.0230);
calc('FQ new rate', +p3(rF(0.020, 0.020)), 9.20e-6);
calc('HW k', +p3(0.693 / 30), 0.0231);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map(c2 => ({ text: String(c2), options: { align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function eqBox(s, x, y, w, text, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${text}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
const fmtCell = v => sci(v).replace(' × ', '×');

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'How fast?',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'k', text: 'Rate equations, orders, half-life, rate-determining steps and the Arrhenius equation' },
    { icon: '✓', text: 'Every order, rate constant and activation energy is calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.1.1 How fast?: (a) rate, order, overall order, rate constant, half-life, rate-determining step; (b) rate equations rate = k[A]^m[B]^n, orders 0, 1, 2; units of k; (c) concentration–time graphs (continuous monitoring, PAG 9): zero and first order, constant half-life of first order, k from half-life; rate from tangents; (d) rate–concentration graphs; initial rates and clock reactions (PAG 10), 1/t ∝ rate; (e) rate-determining step and suggesting mechanisms consistent with rate equations; (f) effect of temperature on k; Arrhenius equation k = Ae^(−Ea/RT), ln k = −Ea/RT + ln A; Ea and A from a graph. Letters from memory: see SPEC_5_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.1.1 (a)', text: 'Define **order**, **overall order**, **rate constant** and **half-life**.' },
  { code: '5.1.1 (b)', text: 'Write a **rate equation** and deduce the **units of k**.' },
  { code: '5.1.1 (d)', text: 'Deduce orders from **initial rates** data.' },
  { code: '5.1.1 (c)', text: 'Interpret **concentration–time** graphs; use **half-life** to find k.' },
  { code: '5.1.1 (d)', text: 'Interpret **rate–concentration** graphs and **clock reactions**.' },
  { code: '5.1.1 (e)', text: 'Link the **rate-determining step** to the rate equation.' },
  { code: '5.1.1 (f)', text: 'Use the **Arrhenius equation** to explain temperature effects.' },
  { code: '5.1.1 (f)', text: 'Find **Eₐ** and **A** from a plot of ln k against 1/T.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.1.1, letters from memory. PAG 9 (continuous monitoring) and PAG 10 (initial rates, clock reaction).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.1.1', [
  'Builds on **collision theory**, **Boltzmann** and **catalysts** (3.2.2).',
  'Uses **tangents** to graphs and **logarithms** (maths skills).',
  'Rate-determining steps link to **mechanisms** (SN1/SN2, 4.2.2).',
  'Exam errors: wrong **units of k**; using a **non-constant** variable when comparing experiments.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.2 • rates', q: 'Define the **rate** of a reaction.' },
  { from: '3.2.2 • collisions', q: 'Why does increasing **concentration** increase rate?' },
  { from: '3.2.2 • Boltzmann', q: 'Why does a **10 K rise** have a large effect on rate?' },
  { from: '3.2.2 • tangents', q: 'How do you find the rate at a given time from a graph?' },
  { from: 'Maths', q: 'What is **ln 2**, to 3 s.f.?' },
  { from: '4.2.2 • haloalkanes', q: 'Name the type of reaction between a haloalkane and OH⁻.' },
], { subtitle: 'Recall from 3.2.2, 4.2.2 and maths skills • 6 minutes • no notes', notes: 'ANSWERS\n1. Change in concentration (of a reactant or product) per unit time.\n2. More particles per unit volume, so more frequent (successful) collisions.\n3. Many more molecules have energy ≥ Eₐ (Boltzmann distribution shifts right).\n4. Draw a tangent at that time and find its gradient.\n5. 0.693.\n6. Nucleophilic substitution (hydrolysis).' }), 'Retrieval starter');

// ======================= 5 RATE EQUATIONS =======================
reg(D.contentSlide({
  title: 'Rate Equations and Orders',
  subtitle: 'Specification 5.1.1 (a) and (b)',
  tag: '5.1.1 (b)', caption: 'the effect of doubling a concentration depends on the order with respect to it',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'rate = k [A]ᵐ [B]ⁿ', { size: 18, h: 0.65 });
    table(s, 0.85, 2.55, 5.3, [1.2, 2.0, 2.1], ['Order', 'Rate depends on [A] as', 'If [A] doubles, rate'],
      [0, 1, 2].map(n => [String(n), n === 0 ? 'rate = k (independent)' : n === 1 ? 'rate ∝ [A]' : 'rate ∝ [A]²', `× ${2 ** n}`]), { size: 12, rowH: 0.42 });
    box(s, 0.85, 4.45, 5.3, 1.15, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 1.0, 4.45, 5.0, 'Orders are found by **experiment**: they **cannot** be read from the balanced equation.\n**Overall order** = m + n.', { size: 11.5, h: 1.15, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Order** with respect to a reactant: the **power** of its concentration in the rate equation.',
    '**Overall order**: the **sum** of the individual orders.',
    '**Rate constant, k**: the constant linking rate to concentrations. Its value changes **only with temperature**.',
    'Zero-order reactants do **not** appear in the rate equation.',
  ],
  worked: { head: 'Worked example', q: 'rate = k[NO]²[H₂]. Give each order and the overall order.',
    steps: [['NO', 'second order'], ['H₂', 'first order'], ['Overall', '2 + 1 = third order']], size: 11 },
  workedH: 1.75,
  qc: 'If rate = k[A]², by what factor does the rate change when [A] is **tripled**?',
  notes: 'QUICK CHECK ANSWER: 3² = 9 times.\nSpec 5.1.1 (a)(b): definitions of order, overall order and rate constant; rate equation rate = k[A]^m[B]^n with orders 0, 1, 2.',
}), '5.1.1 (b) Rate equations');

// ======================= 6 UNITS OF k =======================
reg(D.contentSlide({
  title: 'Calculating k and Its Units',
  subtitle: 'Specification 5.1.1 (b)',
  tag: '5.1.1 (b)', caption: 'units of k depend on the overall order: (mol dm⁻³)¹⁻ⁿ s⁻¹',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.4, 1.9, 2.0], ['Overall order', 'Rate equation', 'Units of k'],
      [0, 1, 2, 3].map(n => [String(n), ['rate = k', 'rate = k[A]', 'rate = k[A]²', 'rate = k[A]²[B]'][n], KU(n)]), { size: 12, rowH: 0.44 });
    box(s, 0.85, 3.95, 5.3, 1.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    ['**Method:** rearrange for k, then substitute units', 'k = rate ÷ [A]²', '= mol dm⁻³ s⁻¹ ÷ (mol dm⁻³)²', `= **${KU(2)}**`].forEach((t, i) => label(s, 1.0, 4.02 + i * 0.38, 5.0, t, { size: 11.5, h: 0.34, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    'Rearrange the rate equation: **k = rate ÷ (concentration terms)**.',
    'Rate has units **mol dm⁻³ s⁻¹**; concentrations **mol dm⁻³**.',
    'Cancel units carefully: write **positive powers first** (dm before mol⁻¹).',
    'Give k to **3 s.f.** with units.',
  ],
  worked: { head: 'Worked example', q: `rate = k[A][B]². Rate = ${sci(IR[0][2])} mol dm⁻³ s⁻¹ when [A] = [B] = 0.010 mol dm⁻³. Find k.`,
    steps: [['Rearrange', 'k = rate ÷ ([A][B]²)'], ['Substitute', `${sci(IR[0][2])} ÷ (0.010 × 0.010²)`], ['Answer', `k = ${sci(KA)} ${KU(3)}`]], size: 11 },
  workedH: 1.75,
  qc: 'Give the units of k for a **first-order** reaction.',
  notes: `QUICK CHECK ANSWER: s⁻¹.\nSpec 5.1.1 (b): units of k. Units generated by a function of overall order and asserted (0: mol dm⁻³ s⁻¹; 1: s⁻¹; 2: dm³ mol⁻¹ s⁻¹; 3: dm⁶ mol⁻² s⁻¹). Worked k = ${IR[0][2]} ÷ (0.010 × 0.010²) = ${KA} asserted.`,
}), '5.1.1 (b) Units of k');

// ======================= 7 INITIAL RATES =======================
reg(D.contentSlide({
  title: 'Orders from Initial Rates',
  subtitle: 'Specification 5.1.1 (d)',
  tag: '5.1.1 (d)', pag: 10, caption: 'reaction A + B → products: compare pairs where only one concentration changes',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.9, 1.4, 1.4, 1.6], ['Exp', '[A] / mol dm⁻³', '[B] / mol dm⁻³', 'rate / mol dm⁻³ s⁻¹'],
      IR.map((r, i) => [String(i + 1), r[0].toFixed(3), r[1].toFixed(3), fmtCell(r[2])]), { size: 11.5, rowH: 0.42 });
    box(s, 0.85, 3.85, 5.3, 1.75, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    [`**1 → 2:** [A] × 2, [B] same; rate × ${Math.round(IR[1][2] / IR[0][2])} → **first order in A**`, `**1 → 3:** [B] × 2, [A] same; rate × ${Math.round(IR[2][2] / IR[0][2])} → **second order in B**`, `So **rate = k[A][B]²**; check exp 4: k × 0.030 × 0.030² = ${fmtCell(IR[3][2])}`].forEach((t, i) => label(s, 1.0, 3.95 + i * 0.5, 5.0, t, { size: 11, h: 0.46, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    '**Initial rate**: the rate at t = 0, from a **tangent** or from a **clock reaction**.',
    'Change **one** concentration at a time; keep the others **constant**.',
    'Ratio of rates = (ratio of concentrations)^**order**.',
    'Then substitute **one** experiment to calculate k.',
  ],
  worked: { head: 'Worked example', q: 'Calculate k using experiment 1.',
    steps: [['Rate eqn', 'rate = k[A][B]²'], ['k', `${sci(IR[0][2])} ÷ (0.010 × 0.010²)`], ['Answer', `${sci(KA)} ${KU(3)}`]], size: 11 },
  workedH: 1.75,
  qc: 'If [A] × 3 and the rate × 3, what is the order with respect to A?',
  notes: `QUICK CHECK ANSWER: first order.\nSpec 5.1.1 (d), PAG 10. Data generated from rate = ${KA}[A][B]²; orders deduced by the build script from log(rate ratio) ÷ log(conc ratio) and asserted integers (A: ${oA}, B: ${oB}); exp 4 rate ${IR[3][2]} asserted.`,
}), '5.1.1 (d) Initial rates');

// ======================= 8 PRACTICE: ORDERS =======================
{
  const s = D.contentHeader('Practice: Orders and Rate Constants', 'Specification 5.1.1 (b), (d) • one change at a time • k with units', { tag: '5.1.1 (d)', pag: 10 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `2NO(g) + 2H₂(g) → N₂(g) + 2H₂O(g). Use the table to find the rate equation and k.`,
    [['NO', `exp 1 → 2: [NO] × 2, rate × ${Math.round(PN[1][2] / PN[0][2])} → 2nd order`], ['H₂', `exp 1 → 3: [H₂] × 2, rate × ${Math.round(PN[2][2] / PN[0][2])} → 1st order`], ['Equation', 'rate = k[NO]²[H₂]'], ['k', `${fmtCell(PN[0][2])} ÷ (0.0020² × 0.0040)`], ['Answer', `k = ${sci(KN)} ${KU(3)}`]], { size: 12.5 });
  table(s, 0.75, 4.55, 5.5, [0.7, 1.5, 1.5, 1.8], ['Exp', '[NO]', '[H₂]', 'rate / mol dm⁻³ s⁻¹'], PN.map((r, i) => [String(i + 1), r[0].toFixed(4), r[1].toFixed(4), fmtCell(r[2])]), { size: 11, rowH: 0.34 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** rate = k[X]²[Y]. Give the overall order and the units of k.',
    '**2** Doubling [P] has no effect on rate. Give the order with respect to P.',
    '**3** rate = k[A]². Rate = 3.6 × 10⁻⁴ mol dm⁻³ s⁻¹ when [A] = 0.060 mol dm⁻³. Calculate k.',
    '**4** For rate = k[NO]²[H₂], by what factor does the rate change if both concentrations are doubled?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why must the **temperature** be the same in every experiment?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Third order; ${KU(3)}. 2) Zero order. 3) k = 3.6 × 10⁻⁴ ÷ 0.060² = ${p3(3.6e-4 / 0.0036)} ${KU(2)}. 4) 2² × 2 = 8.\nQUICK CHECK: k depends on temperature; changing T would change the rate as well as the concentration.\nMy-turn data generated from k = ${KN}; orders deduced and k recovered in the build script.`);
  reg(s, 'Practice: orders');
}
calc('YT3 k', +p3(3.6e-4 / 0.0036), 0.100);

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.1.1 (a), (b), (d) • rate equations', [
  { q: 'rate = k[A]²[B]. State the overall order and give the units of k.', marks: 2, ms: `Third order (1); ${KU(3)} (1).` },
  { q: 'When [C] is doubled, the initial rate doubles. State the order with respect to C.', marks: 1, ms: 'First order (1).' },
  { q: 'For rate = k[A]²[B], the rate is 3.0 × 10⁻⁴ mol dm⁻³ s⁻¹ when [A] = 0.050 mol dm⁻³ and [B] = 0.020 mol dm⁻³. Calculate k.', marks: 3, ms: `k = 3.0 × 10⁻⁴ ÷ (0.050² × 0.020) (1); = 6.0 (1); ${KU(3)} (1).` },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 CONCENTRATION–TIME =======================
reg(D.contentSlide({
  title: 'Concentration–Time Graphs',
  subtitle: 'Specification 5.1.1 (c)',
  tag: '5.1.1 (c)', pag: 9, caption: 'zero order (green): straight line; first order (purple): curve with constant half-life',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 0, xmax: 250, xstep: 50, ymin: 0, ymax: 0.10, ystep: 0.02, xlabel: 'time / s', ylabel: '[A] / mol dm⁻³', grid: true, yfmt: v => v.toFixed(2) };
    axes(s, g);
    const P1 = [], P0 = []; for (let t = 0; t <= 250; t += 5) { P1.push([t, c1(t)]); P0.push([t, c0(t)]); }
    plotLine(s, g, P0, C.green, 2.25); plotLine(s, g, P1, C.blue, 2.25);
    label(s, px(g, 150), py(g, c0(150)) - 0.3, 1.3, '**zero order**', { size: 10, h: 0.24, color: C.green, align: 'left' });
    label(s, px(g, 205), py(g, c1(205)) - 0.32, 1.3, '**first order**', { size: 10, h: 0.24, color: C.blue, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Follow [reactant] by **continuous monitoring** (colorimetry, gas volume, mass loss).',
    '**Zero order:** a **straight line** with negative gradient; gradient = −k (rate constant).',
    '**First order:** a curve with a **constant half-life**.',
    'Rate at any time = **gradient of a tangent**.',
  ],
  worked: { head: 'Worked example', q: 'Find k for the zero-order line from the graph.',
    steps: [['Gradient', `(0 − 0.100) ÷ ${A0 / K0} s`], ['Rate', `${sci(K0)} mol dm⁻³ s⁻¹ (constant)`], ['Answer', `k = ${sci(K0)} ${KU(0)}`]], size: 11 },
  workedH: 1.75,
  qc: 'How can you tell from a concentration–time graph that a reaction is **first order**?',
  notes: `QUICK CHECK ANSWER: the half-life is constant (successive half-lives are equal).\nSpec 5.1.1 (c), PAG 9. Curves: first order [A] = 0.100 e^(−kt), t½ = ${THALF} s; zero order [A] = 0.100 − ${K0}t, reaching zero at ${A0 / K0} s (asserted).`,
}), '5.1.1 (c) Conc–time');

// ======================= 11 HALF-LIFE =======================
reg(D.contentSlide({
  title: 'Half-Life and First-Order Reactions',
  subtitle: 'Specification 5.1.1 (c)',
  tag: '5.1.1 (c)', pag: 9, caption: `successive half-lives are all ${THALF} s: the reaction is first order`,
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 0, xmax: 200, xstep: 50, ymin: 0, ymax: 0.10, ystep: 0.025, xlabel: 'time / s', ylabel: '[A] / mol dm⁻³', grid: true, yfmt: v => v.toFixed(3) };
    axes(s, g);
    const P1 = []; for (let t = 0; t <= 200; t += 4) P1.push([t, c1(t)]); plotLine(s, g, P1, C.blue, 2.25);
    [1, 2, 3].forEach(n => {
      const t = n * THALF, c = c1(t);
      line(s, px(g, 0), py(g, c), px(g, t), py(g, c), C.red, 1, { dash: 'dash' });
      line(s, px(g, t), py(g, c), px(g, t), py(g, 0), C.red, 1, { dash: 'dash' });
      label(s, px(g, t - THALF), py(g, 0) - 0.27, px(g, THALF) - px(g, 0), `t½ = ${THALF} s`, { size: 8.5, h: 0.22, color: C.red });
    });
    // tangent at t = 0
    plotLine(s, g, [[0, A0], [40, A0 - K1 * A0 * 40]], C.green, 1.5);
    label(s, px(g, 4), py(g, 0.037), 1.6, `tangent at t = 0`, { size: 9, h: 0.22, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Half-life, t½:** the time for the concentration of a reactant to **halve**.',
    'For a **first-order** reaction, t½ is **constant**: it does not depend on concentration.',
    '**k = ln 2 ÷ t½ = 0.693 ÷ t½** (first order only).',
    'Initial rate = gradient of the tangent at t = 0 (= k[A]₀).',
  ],
  worked: { head: 'Worked example', q: `t½ = ${THALF} s. Calculate k.`,
    steps: [['Formula', 'k = 0.693 ÷ t½'], ['Substitute', `0.693 ÷ ${THALF}`], ['Answer', `k = ${p3(0.693 / THALF)} s⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: `Calculate the initial rate: k = ${p3(K1)} s⁻¹, [A]₀ = 0.100 mol dm⁻³.`,
  notes: `QUICK CHECK ANSWER: rate = k[A] = ${p3(K1)} × 0.100 = ${sci(K1 * A0)} mol dm⁻³ s⁻¹ (also the gradient of the green tangent).\nSpec 5.1.1 (c). Concentrations after 1, 2, 3 half-lives asserted (0.0500, 0.0250, 0.0125); k = ${p3(0.693 / THALF)} s⁻¹ asserted.`,
}), '5.1.1 (c) Half-life');

// ======================= 12 RATE–CONCENTRATION =======================
reg(D.contentSlide({
  title: 'Rate–Concentration Graphs',
  subtitle: 'Specification 5.1.1 (d)',
  tag: '5.1.1 (d)', caption: 'the shape of a rate–concentration graph shows the order',
  draw: (s, p) => {
    [[0, 'zero order', C.green], [1, 'first order', C.blue], [2, 'second order', C.red]].forEach(([n, t, col], i) => {
      const x = 0.95 + i * 1.8;
      const g = { x, y: 2.0, w: 1.4, h: 2.2, xmin: 0, xmax: 1, xstep: 1, ymin: 0, ymax: 1, ystep: 1, xlabel: '[A]', ylabel: i === 0 ? 'rate' : '', grid: false, fmt: () => '', yfmt: () => '' };
      axes(s, g);
      const pts = []; for (let k = 0; k <= 20; k++) { const c = k / 20; pts.push([c, n === 0 ? 0.5 : n === 1 ? 0.9 * c : 0.9 * c * c]); }
      plotLine(s, g, pts, col, 2.5);
      label(s, x - 0.1, 1.55, 1.6, `**${t}**`, { size: 11, h: 0.28, color: col });
      label(s, x - 0.1, 4.85, 1.6, ['rate = k', 'rate ∝ [A]', 'rate ∝ [A]²'][n], { size: 10.5, h: 0.26 });
    });
    box(s, 0.85, 5.2, 5.3, 0.45, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.95, 5.2, 5.1, 'First order: **gradient = k**', { size: 11, h: 0.45 });
  },
  head: 'Key ideas',
  lines: [
    'Plot **rate** (from tangents or initial rates) against **concentration**.',
    '**Zero order:** horizontal line: rate does not change.',
    '**First order:** straight line through the **origin**; **gradient = k**.',
    '**Second order:** upward **curve** (rate ∝ [A]²).',
  ],
  worked: { head: 'Exam technique', q: 'How can you confirm second order from rate data?',
    steps: [['Plot', 'rate against [A]²'], ['Shape', 'straight line through the origin'], ['Answer', 'gradient = k']], size: 11 },
  workedH: 1.75,
  qc: 'A rate–concentration graph is a straight line through the origin with gradient 0.040 s⁻¹. Give the order and k.',
  notes: 'QUICK CHECK ANSWER: first order; k = 0.040 s⁻¹.\nSpec 5.1.1 (d): rate–concentration graphs for orders 0, 1 and 2. Curves plotted from rate = k, k[A], k[A]² (illustrative scale).',
}), '5.1.1 (d) Rate–conc graphs');

// ======================= 13 CLOCK REACTIONS =======================
reg(D.contentSlide({
  title: 'Clock Reactions',
  subtitle: 'Specification 5.1.1 (d)',
  tag: '5.1.1 (d)', pag: 10, caption: 'iodine clock: 1/t against [S₂O₈²⁻] is a straight line through the origin → first order',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 2.75, xmin: 0, xmax: 0.06, xstep: 0.01, ymin: 0, ymax: 50, ystep: 10, xlabel: '[S₂O₈²⁻] / mol dm⁻³', ylabel: '(1/t) / 10⁻³ s⁻¹', grid: true, fmt: v => v.toFixed(2), yfmt: v => String(Math.round(v)) };
    axes(s, g);
    plotLine(s, g, [[0, 0], [0.055, 0.055 * inv[0][1] / inv[0][0]]], C.blue, 1.75);
    points(s, g, inv, C.red);
    table(s, 0.85, 4.95, 5.3, [1.3, ...CLK.map(() => 0.8)], ['[S₂O₈²⁻]', ...CLK.map(r => r[0].toFixed(3))], [['t / s', ...CLK.map(r => String(r[1]))]], { size: 10.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    `A **clock reaction** measures the time, **t**, for a fixed amount of product to form (e.g. a blue-black colour): ${EQ.clock}.`,
    'The initial rate is **proportional to 1/t**.',
    'Repeat with different concentrations; plot **1/t** against concentration.',
    'Assumes the rate is roughly **constant** over the short time measured.',
  ],
  worked: { head: 'Worked example', q: 'Halving [S₂O₈²⁻] doubles t. What is the order?',
    steps: [['Rate', 'rate ∝ 1/t, so rate halves'], ['Conc', 'concentration halved'], ['Answer', 'first order with respect to S₂O₈²⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Why is 1/t used as a measure of the initial rate?',
  notes: `QUICK CHECK ANSWER: the same fixed amount of product forms each time, so rate = amount ÷ t ∝ 1/t.\nSpec 5.1.1 (d), PAG 10. Data t = 1.20/[S₂O₈²⁻] (illustrative); 1/t values asserted proportional to concentration. Equation balanced by eq().`,
}), '5.1.1 (d) Clock reactions');

// ======================= 14 PRACTICE: GRAPHS =======================
{
  const s = D.contentHeader('Practice: Graphs and Half-Life', 'Specification 5.1.1 (c), (d) • read the shape, then calculate', { tag: '5.1.1 (c)', pag: 9 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A first-order reaction has [A] = 0.080 mol dm⁻³ at t = 0 and 0.020 mol dm⁻³ at t = 90 s. Find t½ and k.',
    [['Halvings', '0.080 → 0.040 → 0.020: two half-lives'], ['t½', '90 ÷ 2 = 45 s'], ['k', '0.693 ÷ 45'], ['Answer', `k = ${p3(0.693 / 45)} s⁻¹`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Sketch the concentration–time graph for a zero-order reactant.',
    '**2** A reaction has t½ = 40 s, and t½ stays the same as the reaction proceeds. Give the order and calculate k.',
    '**3** A rate–concentration graph is a horizontal line. Give the order.',
    '**4** In a clock reaction, doubling [X] halves t. Give the order with respect to X.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which graph gives **k directly as a gradient** for a first-order reaction?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Straight line with constant negative gradient down to zero. 2) First order; k = 0.693 ÷ 40 = ${p3(0.693 / 40)} s⁻¹. 3) Zero order. 4) Rate doubles: first order.\nQUICK CHECK: rate against concentration (straight line through origin, gradient = k).\nMy-turn k = 0.693/45 = ${p3(0.693 / 45)} s⁻¹ asserted.`);
  reg(s, 'Practice: graphs');
}
calc('MT k 45', +p3(0.693 / 45), 0.0154);

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.1.1 (c), (d) • graphs and half-life', [
  { q: 'Describe the shape of the concentration–time graph for a zero-order reactant.', marks: 1, ms: 'Straight line with negative (constant) gradient (1).' },
  { q: 'A first-order reaction has a half-life of 40 s. Calculate k, with units.', marks: 2, ms: `0.693 ÷ 40 = ${p3(0.693 / 40)} (1); s⁻¹ (1).` },
  { q: 'Describe the rate–concentration graph for a first-order reactant.', marks: 1, ms: 'Straight line through the origin (1).' },
  { q: 'Explain why 1/t can be used as the rate in a clock reaction.', marks: 2, ms: 'A fixed amount of product forms each time (1); rate = amount ÷ time, so rate ∝ 1/t (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 RATE-DETERMINING STEP =======================
reg(D.contentSlide({
  title: 'The Rate-Determining Step',
  subtitle: 'Specification 5.1.1 (e)',
  tag: '5.1.1 (e)', caption: `${EQ['NO2 F2']}: rate = k[NO₂][F₂]`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'Step 1 (slow):  NO₂ + F₂ → NO₂F + F', { size: 13, fill: 'FDECEA' });
    eqBox(s, 0.85, 2.3, 5.3, 'Step 2 (fast):  NO₂ + F → NO₂F', { size: 13 });
    line(s, 0.85, 2.98, 6.15, 2.98, C.ink, 1);
    eqBox(s, 0.85, 3.1, 5.3, 'Overall:  2NO₂ + F₂ → 2NO₂F', { size: 13, fill: 'E8F5E9' });
    box(s, 0.85, 3.95, 5.3, 1.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    ['F is an **intermediate**: made in step 1, used in step 2.', 'The slow step has **one NO₂ and one F₂**…', '…matching **rate = k[NO₂][F₂]**.'].forEach((t, i) => label(s, 1.0, 4.05 + i * 0.48, 5.0, t, { size: 11.5, h: 0.42, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    'A **mechanism** is a series of steps; the **slowest** step is the **rate-determining step (RDS)**.',
    'Species in the **rate equation** take part in the RDS (in those numbers).',
    'Zero-order reactants react **after** the RDS.',
    'The steps must **add up** to the overall equation.',
  ],
  worked: { head: 'Exam technique', q: 'How do you check a proposed mechanism?',
    steps: [['Sum', 'steps add to the overall equation'], ['RDS', 'its reactants match the rate equation'], ['Answer', 'both must be true']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the overall equation **not** used to write the rate equation?',
  notes: 'QUICK CHECK ANSWER: the reaction happens in steps; only the species in (or before) the rate-determining step affect the rate.\nSpec 5.1.1 (e). Steps summed by the build script (intermediate F cancels) and asserted to equal the overall equation; each step atom-balanced; slow-step reactants asserted to match the rate equation.',
}), '5.1.1 (e) RDS');

// ======================= 17 PROPOSING MECHANISMS =======================
reg(D.contentSlide({
  title: 'Using Rate Equations to Suggest Mechanisms',
  subtitle: 'Specification 5.1.1 (e)',
  tag: '5.1.1 (e)', caption: 'SN1 hydrolysis of 2-bromo-2-methylpropane: rate = k[(CH₃)₃CBr]',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'Step 1 (slow):  (CH₃)₃CBr → (CH₃)₃C⁺ + Br⁻', { size: 12.5, fill: 'FDECEA' });
    eqBox(s, 0.85, 2.3, 5.3, 'Step 2 (fast):  (CH₃)₃C⁺ + OH⁻ → (CH₃)₃COH', { size: 12.5 });
    line(s, 0.85, 2.98, 6.15, 2.98, C.ink, 1);
    eqBox(s, 0.85, 3.1, 5.3, 'Overall:  (CH₃)₃CBr + OH⁻ → (CH₃)₃COH + Br⁻', { size: 12.5, fill: 'E8F5E9' });
    box(s, 0.85, 3.95, 5.3, 1.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    ['**Zero order in OH⁻**: OH⁻ is not in the slow step.', 'Compare: propanone + iodine (acid catalyst):', 'rate = k[CH₃COCH₃][H⁺]: **I₂ is zero order**.'].forEach((t, i) => label(s, 1.0, 4.05 + i * 0.48, 5.0, t, { size: 11.5, h: 0.42, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    'Orders tell you **how many** of each particle are in the RDS.',
    'A **catalyst** (e.g. H⁺) can appear in the rate equation but not the overall equation.',
    'Propose a slow step containing **exactly** the rate-equation species.',
    'Then add fast steps so the total gives the overall equation.',
  ],
  worked: { head: 'Worked example', q: 'rate = k[A]²; overall 2A + B → C. Suggest a two-step mechanism.',
    steps: [['Slow', '2A → A₂ (or A + A → intermediate)'], ['Fast', 'A₂ + B → C'], ['Check', 'adds to 2A + B → C; RDS has 2A']], size: 11 },
  workedH: 1.75,
  qc: 'Why does iodine not appear in the rate equation for the iodination of propanone?',
  notes: `QUICK CHECK ANSWER: I₂ reacts in a fast step after the rate-determining step, so it is zero order.\nSpec 5.1.1 (e). SN1 steps summed (carbocation cancels) and asserted; overall ${EQ.SN1} and ${EQ.iodination} balanced by eq().`,
}), '5.1.1 (e) Mechanisms');

// ======================= 18 ARRHENIUS =======================
reg(D.contentSlide({
  title: 'The Arrhenius Equation',
  subtitle: 'Specification 5.1.1 (f)',
  tag: '5.1.1 (f)', caption: 'k increases exponentially with temperature',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'k = A e^(−Eₐ / RT)', { size: 18, h: 0.65 });
    table(s, 0.85, 2.5, 5.3, [1.1, 4.2], ['Symbol', 'Meaning'], [['k', 'rate constant'], ['A', 'pre-exponential factor (collision frequency and orientation)'], ['Eₐ', 'activation energy / J mol⁻¹'], ['R', 'gas constant, 8.314 J mol⁻¹ K⁻¹'], ['T', 'temperature / K']], { size: 11, rowH: 0.36 });
    box(s, 0.85, 4.85, 5.3, 0.75, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 1.0, 4.85, 5.0, 'Taking logs: **ln k = −Eₐ/RT + ln A**', { size: 12, h: 0.75 });
  },
  head: 'Key ideas',
  lines: [
    'Increasing **T** makes −Eₐ/RT less negative, so **k increases** (exponentially).',
    'A **catalyst** lowers **Eₐ**, so k increases.',
    'Eₐ must be in **J mol⁻¹** (× 1000 from kJ) and T in **K**.',
    'Concentration does **not** change k; it changes the rate.',
  ],
  worked: { head: 'Worked example', q: 'Activation energy = 50.0 kJ mol⁻¹. By what factor does k increase from 298 K to 308 K?',
    steps: [['Ratio', 'k₂/k₁ = e^[(Eₐ/R)(1/T₁ − 1/T₂)]'], ['Substitute', '(50 000 ÷ 8.314) × (1/298 − 1/308)'], ['Answer', `factor ≈ ${kRatio(50000, 298, 308).toFixed(2)}`]], size: 11 },
  workedH: 1.75,
  qc: 'Explain, using the Arrhenius equation, why a catalyst increases k.',
  notes: `QUICK CHECK ANSWER: lower Eₐ makes −Eₐ/RT less negative, so e^(−Eₐ/RT) and hence k are larger.\nSpec 5.1.1 (f). Ratio k(308)/k(298) for Eₐ = 50.0 kJ mol⁻¹ computed = ${kRatio(50000, 298, 308).toFixed(2)} (asserted): the "rate roughly doubles for 10 K" rule. The two-temperature ratio form is a rearrangement for teaching; OCR expects the ln k = −Eₐ/RT + ln A form.`,
}), '5.1.1 (f) Arrhenius');

// ======================= 19 ARRHENIUS PLOT =======================
reg(D.contentSlide({
  title: 'Finding Eₐ from an Arrhenius Plot',
  subtitle: 'Specification 5.1.1 (f)',
  tag: '5.1.1 (f)', caption: 'ln k against 1/T: gradient = −(activation energy)/R; intercept = ln A',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.3, xmin: 2.9, xmax: 3.4, xstep: 0.1, ymin: -4, ymax: 1, ystep: 1, xlabel: '(1/T) / 10⁻³ K⁻¹', ylabel: 'ln k', grid: true, fmt: v => v.toFixed(1), yfmt: v => String(Math.round(v)) };
    axes(s, g);
    plotLine(s, g, [[GX1, yAt(GX1)], [GX2, yAt(GX2)]], C.blue, 1.75);
    points(s, g, ARR, C.red);
    line(s, px(g, GX1), py(g, yAt(GX1)), px(g, GX2), py(g, yAt(GX1)), C.green, 1.25, { dash: 'dash' });
    line(s, px(g, GX2), py(g, yAt(GX1)), px(g, GX2), py(g, yAt(GX2)), C.green, 1.25, { dash: 'dash' });
    label(s, px(g, 3.05), py(g, yAt(GX1)) - 0.26, 1.8, `Δx = ${(GX2 - GX1).toFixed(2)} × 10⁻³`, { size: 9.5, h: 0.22, color: C.green, align: 'left' });
    label(s, px(g, GX2) - 1.25, py(g, (yAt(GX1) + yAt(GX2)) / 2) + 0.2, 1.2, `Δy = ${(yAt(GX2) - yAt(GX1)).toFixed(2)}`, { size: 9.5, h: 0.22, color: C.green, align: 'right' });
  },
  head: 'Key ideas',
  lines: [
    'ln k = **−(Eₐ/R)**(1/T) + **ln A**: the form y = mx + c.',
    'Plot **ln k** (y) against **1/T** (x): a straight line.',
    '**Gradient = −Eₐ/R**, so **Eₐ = −gradient × R**.',
    '**Intercept = ln A**, so A = e^(intercept) (often found by substituting a point).',
  ],
  worked: { head: 'Worked example', q: 'Use the triangle to find the activation energy.',
    steps: [['Gradient', `${(yAt(GX2) - yAt(GX1)).toFixed(2)} ÷ ${((GX2 - GX1) * 1e-3).toFixed(5)} = ${sci(grad)} K`], ['Eₐ', `${sci(-grad)} × 8.314`], ['Answer', `Eₐ = ${p3(-grad * R / 1000)} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Why must the x-axis value be 1/T in **K⁻¹**, not °C?',
  notes: `QUICK CHECK ANSWER: the Arrhenius equation uses absolute temperature (K); 1/T in °C gives a non-linear plot and wrong gradient.\nSpec 5.1.1 (f). Data from Eₐ = 75.0 kJ mol⁻¹, A = 4.0 × 10¹¹ s⁻¹ at 300–340 K, rounded; least-squares fit recovers Eₐ = ${EAfit.toFixed(1)} kJ mol⁻¹ (asserted within 1%); triangle gradient gives ${p3(-grad * R / 1000)} kJ mol⁻¹ (asserted). ln A = ${Math.log(AF).toFixed(1)}.`,
}), '5.1.1 (f) Arrhenius plot');

// ======================= 20 PRACTICE: ARRHENIUS =======================
{
  const s = D.contentHeader('Practice: Arrhenius Calculations', 'Specification 5.1.1 (f) • activation energy in J mol⁻¹ • T in K', { tag: '5.1.1 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'An Arrhenius plot has gradient −9.02 × 10³ K and ln A = 26.7. Find the activation energy and A.',
    [['Eₐ', '−gradient × R = 9.02 × 10³ × 8.314'], ['Eₐ', `= ${sci(9.02e3 * R)} J mol⁻¹ = ${p3(9.02e3 * R / 1000)} kJ mol⁻¹`], ['A', 'e^26.7'], ['Answer', `A = ${sci(Math.exp(26.7))} s⁻¹ (first order)`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** An Arrhenius plot has gradient −8.0 × 10³ K. Calculate Eₐ in kJ mol⁻¹.',
    '**2** State what happens to k when the temperature increases, and explain using the Arrhenius equation.',
    '**3** k = 2.5 × 10⁻³ s⁻¹ at 300 K and Eₐ = 75.0 kJ mol⁻¹. Calculate ln A.',
    '**4** Give the units of A for a second-order reaction.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is it **ln k** (not k) that is plotted against 1/T?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 8.0 × 10³ × 8.314 = ${p3(8.0e3 * R / 1000)} kJ mol⁻¹. 2) k increases; −Eₐ/RT becomes less negative so e^(−Eₐ/RT) is larger. 3) ln A = ln k + Eₐ/RT = ${Math.log(2.5e-3).toFixed(2)} + ${(75000 / (R * 300)).toFixed(2)} = ${(Math.log(2.5e-3) + 75000 / (R * 300)).toFixed(1)}. 4) Same as k: ${KU(2)}.\nQUICK CHECK: taking logs makes the relationship linear (y = mx + c).`);
  reg(s, 'Practice: Arrhenius');
}
calc('YT3 lnA', +(Math.log(2.5e-3) + 75000 / (R * 300)).toFixed(1), 24.1);
calc('MT A', +Math.exp(26.7).toPrecision(2), 3.9e11);

// ======================= 21 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.1.1 (e), (f) • mechanisms and Arrhenius', [
  { q: 'Define the term rate-determining step.', marks: 1, ms: 'The slowest step in a reaction mechanism (1).' },
  { q: 'For the iodination of propanone, rate = k[CH₃COCH₃][H⁺]. Explain why iodine does not appear in the rate equation.', marks: 2, ms: 'Iodine is zero order (1); it reacts in a step after the rate-determining step / is not in the RDS (1).' },
  { q: 'An Arrhenius plot has a gradient of −8.0 × 10³ K. Calculate Eₐ in kJ mol⁻¹.', marks: 2, ms: `Eₐ = 8.0 × 10³ × 8.314 (1); = ${p3(8.0e3 * R / 1000)} kJ mol⁻¹ (1).` },
  { q: 'State the effect of adding a catalyst on the rate constant.', marks: 1, ms: 'k increases (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 22 KEY WORDS =======================
reg(D.keyWords([
  ['Rate equation', 'rate = k[A]ᵐ[B]ⁿ'],
  ['Order', 'Power of a concentration in the rate equation.'],
  ['Overall order', 'Sum of the individual orders.'],
  ['Rate constant, k', 'Links rate and concentrations; changes only with T.'],
  ['Zero order', 'Rate independent of that concentration.'],
  ['First order', 'Rate ∝ concentration; constant t½.'],
  ['Second order', 'Rate ∝ concentration².'],
  ['Half-life, t½', 'Time for concentration to halve.'],
  ['k = 0.693/t½', 'First-order reactions only.'],
  ['Initial rate', 'Rate at t = 0 (tangent or clock).'],
  ['Clock reaction', 'Time t for fixed product; rate ∝ 1/t.'],
  ['Continuous monitoring', 'Follow concentration over time.'],
  ['Rate-determining step', 'Slowest step in the mechanism.'],
  ['Intermediate', 'Formed in one step, used in a later one.'],
  ['Arrhenius equation', 'k = Ae^(−Eₐ/RT)'],
  ['Pre-exponential factor', 'A: collision frequency and orientation.'],
], { notes: 'Cover-and-recall. Units of k: (mol dm⁻³)¹⁻ⁿ s⁻¹ for overall order n.' }), 'Summary: key words');

// ======================= 23 FULL QUESTION =======================
reg(D.fullQuestion(`Hydrogen peroxide reacts with iodide ions in acid: ${EQ['H2O2 I']}. Initial rates (mol dm⁻³ s⁻¹), all concentrations in mol dm⁻³: Exp 1 [H₂O₂] 0.010, [I⁻] 0.010, [H⁺] 0.10, rate ${fmtCell(FQ[0][3])}. Exp 2 [H₂O₂] 0.020, rate ${fmtCell(FQ[1][3])}. Exp 3 [I⁻] 0.030, rate ${fmtCell(FQ[2][3])}. Exp 4 [H⁺] 0.20, rate ${fmtCell(FQ[3][3])} (other concentrations as Exp 1).`, [
  { l: 'a', q: 'Deduce the order with respect to each reactant. Explain your reasoning.', marks: 3, ms: 'H₂O₂ first: conc × 2, rate × 2 (1); I⁻ first: conc × 3, rate × 3 (1); H⁺ zero: conc × 2, rate unchanged (1).' },
  { l: 'b', q: 'Write the rate equation.', marks: 1, ms: 'rate = k[H₂O₂][I⁻] (1).' },
  { l: 'c', q: 'Calculate k and give its units.', marks: 3, ms: `k = ${fmtCell(FQ[0][3])} ÷ (0.010 × 0.010) (1); = ${sci(KF)} (1); ${KU(2)} (1).` },
  { l: 'd', q: 'Suggest which species are in the rate-determining step. Explain.', marks: 2, ms: 'One H₂O₂ and one I⁻ (1); they appear in the rate equation, each first order; H⁺ reacts after the RDS (1).' },
  { l: 'e', q: 'Calculate the initial rate when [H₂O₂] and [I⁻] are both 0.020 mol dm⁻³.', marks: 2, ms: `${sci(KF)} × 0.020 × 0.020 (1); = ${fmtCell(rF(0.020, 0.020))} mol dm⁻³ s⁻¹ (1).` },
  { l: 'f', q: 'Explain, using the Arrhenius equation, the effect of increasing temperature on k.', marks: 2, ms: 'k increases (1); −Eₐ/RT less negative so e^(−Eₐ/RT) larger / more molecules exceed Eₐ (1).' },
], 13, { subtitle: 'Specification 5.1.1 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 24–25 HOMEWORK =======================
const HW = [
  { n: '1', q: 'rate = k[A][B]². Give the overall order and the units of k.', marks: 2, ms: `Third order (1); ${KU(3)} (1).` },
  { n: '2', q: 'A first-order reaction has a half-life of 30 s. Calculate k, and the time for the concentration to fall to one-eighth of its initial value.', marks: 3, ms: `k = 0.693 ÷ 30 = ${p3(0.693 / 30)} s⁻¹ (1)(1); three half-lives = 90 s (1).` },
  { n: '3', q: 'Doubling [X] quadruples the rate; tripling [Y] leaves the rate unchanged. Write the rate equation and explain.', marks: 3, ms: 'Second order in X (rate × 2²) (1); zero order in Y (1); rate = k[X]² (1).' },
  { n: '4', q: 'Eₐ = 60.0 kJ mol⁻¹. Calculate the factor by which k increases from 300 K to 310 K.', marks: 3, ms: `(60 000 ÷ 8.314)(1/300 − 1/310) = ${(60000 / R * (1 / 300 - 1 / 310)).toFixed(3)} (1); e^${(60000 / R * (1 / 300 - 1 / 310)).toFixed(3)} (1); = ${kRatio(60000, 300, 310).toFixed(2)} (1).` },
  { n: '5', q: '**Extended response.** Describe how the order with respect to a reactant can be found by (i) continuous monitoring and (ii) the initial-rates method.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Continuous monitoring: measure concentration (e.g. colorimeter, gas volume) at intervals; plot concentration against time.',
    'Straight line = zero order; constant half-life = first order.',
    'Or draw tangents at several concentrations; plot rate against concentration: horizontal / straight line / curve = 0 / 1 / 2.',
    'Initial rates: several experiments, changing one concentration at a time, others constant; same temperature.',
    'Initial rate from tangent at t = 0, or 1/t from a clock reaction.',
    'Compare: conc × 2, rate × 1, 2 or 4 → order 0, 1 or 2.',
  ], 'Level 3 answers describe BOTH methods with how the order is read from the graph or data.');
}
D.homework('Answer every question. Give k with units; show all working.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.1.1_HowFast.pptx')).then(() => { console.log(SLIDES.join('\n')); });
