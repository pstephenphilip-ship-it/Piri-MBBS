// build_3_2_2.js — OCR A Level Chemistry A (H432) 3.2.2 Reaction rates:
// collision theory; rates from graph gradients; experimental methods (PAG 9); catalysts (profiles,
// homogeneous / heterogeneous, economic and sustainability importance); the Boltzmann distribution.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_2_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, CONST, mrCheck, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.2.2',
  title: 'Reaction rates',
  subtitle: 'Collision theory, rates from graphs, catalysts and the Boltzmann distribution',
  specRange: '3.2.2 (a)–(g)',
  paper: 'Papers 1 and 3',
  keywords: ['Collision theory', 'Rate', 'Tangent', 'Catalyst', 'Boltzmann distribution', 'Activation energy'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);

// ======================= DATA (checked) =======================
eq('CaCO3 HCl', [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('H2O2', [[2, 'H2O2', 'aq']], [[2, 'H2O', 'l'], [1, 'O2', 'g']]);
eq('Haber', [[1, 'N2', 'g'], [3, 'H2', 'g']], [[2, 'NH3', 'g']], { rev: true });
eq('hydrog', [[1, 'C2H4', 'g'], [1, 'H2', 'g']], [[1, 'C2H6', 'g']]);
eq('ester', [[1, 'CH3COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('converter CO', [[2, 'CO', 'g'], [2, 'NO', 'g']], [[2, 'CO2', 'g'], [1, 'N2', 'g']]);
// gas-volume curve: V = Vmax(1 − e^(−kt)); 0.250 g CaCO3 limiting → Vmax ≈ 60 cm3 at RTP
mrCheck('CaCO3', 'CaCO3', 100.1);
const Vco2 = 0.250 / 100.1 * CONST.Vm * 1000; calc('Vmax from CaCO3', +p3(Vco2), 59.9);
const VMAX = 60, K = 0.05, V = t => VMAX * (1 - Math.exp(-K * t)), dV = t => VMAX * K * Math.exp(-K * t);
calc('initial rate', dV(0), 3.0); calc('rate at 20 s', +p3(dV(20)), 1.10);
const T20 = { t: 20, v: V(20), m: dV(20) }; const tanY = t => T20.v + T20.m * (t - T20.t);
const tA = 0, tB = 50; calc('tangent read gradient', +p3((tanY(tB) - tanY(tA)) / (tB - tA)), 1.10);
calc('V at 20 s', +V(20).toFixed(1), 37.9); calc('mean rate 0–20', +p3(V(20) / 20), 1.90);
const VT = [0, 10, 20, 30, 40, 50, 60, 80, 100].map(t => [t, +V(t).toFixed(1)]);
for (let i = 1; i < VT.length; i++) assert(VT[i][1] > VT[i - 1][1]);
// mass-loss data (g) for practice
const ML = [[0, 0], [30, 0.82], [60, 1.30], [90, 1.58], [120, 1.74], [150, 1.80]];
calc('mean rate 0–60 g/s', +p3(1.30 / 60), 0.0217); calc('mean rate 60–120', +p3((1.74 - 1.30) / 60), 0.00733);
for (let i = 2; i < ML.length; i++) assert(ML[i][1] - ML[i - 1][1] < ML[i - 1][1] - ML[i - 2][1] + 1e-9, 'rate should fall');
// full-question tangent points (cm3, s): through (0, 4.0) and (40, 52.0)
calc('FQ initial rate', (52.0 - 4.0) / 40, 1.2);

// Boltzmann distribution: f(E) = 2/√π · T^(−3/2) · √E · e^(−E/T)  (dimensionless units)
const f = (E, Tt) => 2 / Math.sqrt(Math.PI) * Math.pow(Tt, -1.5) * Math.sqrt(Math.max(E, 0)) * Math.exp(-E / Tt);
const integ = (Tt, a, b, n = 6000) => { let sum = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) { const e = a + (i + 0.5) * h; sum += f(e, Tt) * h; } return sum; };
const T1 = 1.0, T2 = 1.5, EA = 3.0, EAC = 1.8;
calc('area T1', +integ(T1, 0, 40).toFixed(3), 1.0); calc('area T2', +integ(T2, 0, 40).toFixed(3), 1.0);
const peakE = Tt => Tt / 2; assert(f(peakE(T2), T2) < f(peakE(T1), T1) && peakE(T2) > peakE(T1));
const frac1 = integ(T1, EA, 40), frac2 = integ(T2, EA, 40), fracC = integ(T1, EAC, 40);
assert(frac2 > 2 * frac1, 'higher T should give a much larger fraction above Ea'); assert(fracC > 2 * frac1);
calc('frac T1 %', Math.round(frac1 * 1000) / 10, 11.2); calc('frac T2 %', Math.round(frac2 * 1000) / 10, 26.1); calc('frac cat %', Math.round(fracC * 1000) / 10, 30.8);

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${o.text || EQ[key]}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
function profile(s, g, R, P, peak, col, o = {}) {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const y = x < 0.2 ? R : x < 0.5 ? R + (peak - R) * (1 - Math.cos(Math.PI * (x - 0.2) / 0.3)) / 2 : x < 0.8 ? P + (peak - P) * (1 + Math.cos(Math.PI * (x - 0.5) / 0.3)) / 2 : P;
    pts.push([x, y]);
  }
  plotLine(s, g, pts, col, 2.25, o);
}
function bz(s, g, Tt, col, o = {}) {
  const pts = []; for (let i = 0; i <= 120; i++) { const e = g.xmax * i / 120; pts.push([e, f(e, Tt)]); }
  plotLine(s, g, pts, col, 2.25, o);
}
function shade(s, g, Tt, from, col) {
  const n = 60, h = (g.xmax - from) / n;
  for (let i = 0; i < n; i++) { const e = from + i * h, x = px(g, e), w = px(g, e + h) - x, y = py(g, f(e + h / 2, Tt)); box(s, x, y, w + 0.005, py(g, 0) - y, col, null); }
}
let seed = 11; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
function particles(s, x, y, w, h, n) {
  box(s, x, y, w, h, C.white, C.ink, { lw: 1.25 });
  const placed = [];
  for (let k = 0; k < 2 * n; k++) {
    let px2, py2, tries = 0;
    do { px2 = x + 0.15 + rnd() * (w - 0.3); py2 = y + 0.15 + rnd() * (h - 0.3); tries++; } while (placed.some(([a, b]) => Math.hypot(a - px2, b - py2) < 0.2) && tries < 200);
    placed.push([px2, py2]);
    ball(s, px2, py2, 0.07, k % 2 ? C.red : C.blue, k % 2 ? C.red : C.blue);
  }
  return placed.length;
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Reaction rates',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy • PAG 9` },
    { icon: '∿', text: 'Collision theory, tangents and gradients, catalysts and the Boltzmann distribution' },
    { icon: '✓', text: 'Every gradient and every Boltzmann curve is calculated and checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.2.2 Reaction rates: (a) simple collision theory and the effect of concentration and pressure; (b) rates from gradients of graphs; (c) experimental techniques (PAG 9); (d) catalysts: alternative route of lower activation energy, enthalpy profiles; (e) homogeneous and heterogeneous catalysts; (f) economic importance and sustainability benefits of catalysts; (g) the Boltzmann distribution and the effect of temperature and catalysts. Letters from memory: see SPEC_3_2_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.2.2 (a)', text: 'Use **collision theory** to explain the effect of **concentration** and **pressure**.' },
  { code: '3.2.2 (b)', text: 'Calculate **rates** from the **gradient** of a graph, using **tangents**.' },
  { code: '3.2.2 (c)', text: 'Describe methods to **follow a reaction** (gas volume, mass loss) (PAG 9).' },
  { code: '3.2.2 (d)', text: 'Explain how a **catalyst** works using an **enthalpy profile**.' },
  { code: '3.2.2 (e)', text: 'Distinguish **homogeneous** and **heterogeneous** catalysts.' },
  { code: '3.2.2 (f)', text: 'Explain the **economic** and **sustainability** importance of catalysts.' },
  { code: '3.2.2 (g)', text: 'Draw and explain the **Boltzmann distribution**.' },
  { code: '3.2.2 (g)', text: 'Use it to explain the effects of **temperature** and **catalysts**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.2.2 (a)–(g) and PAG 9, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.2.2', [
  'Uses **activation energy** and **enthalpy profiles** from 3.2.1.',
  'Leads to **equilibrium** (3.2.3): catalysts and conditions in industry.',
  'Year 2 (5.1.1): **rate equations** and orders build on these graphs.',
  'Exam errors: "more collisions" instead of "**more frequent** collisions"; Boltzmann curve touching the x-axis.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.1 A • profiles', q: 'Define **activation energy**.' },
  { from: '3.2.1 A • profiles', q: 'Sketch an enthalpy profile for an **exothermic** reaction with Eₐ labelled.' },
  { from: '2.1.3 • gases', q: 'What volume does **0.00250 mol** of gas occupy at RTP?' },
  { from: 'GCSE • rates', q: 'Give **four** factors that affect the rate of a reaction.' },
  { from: 'GCSE • rates', q: 'How does a **catalyst** affect a reaction?' },
  { from: 'GCSE • maths', q: 'How do you find the **gradient** of a straight line?' },
], { subtitle: 'Recall from 2.1.3, 3.2.1 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. The minimum energy needed for a reaction to occur.\n2. Products below reactants; Eₐ arrow from reactants to the peak.\n3. 0.00250 × 24.0 = 0.0600 dm³ = 60.0 cm³.\n4. Temperature, concentration (or pressure), surface area, catalyst.\n5. Speeds it up without being used up; provides a route with lower activation energy.\n6. Change in y ÷ change in x.' }), 'Retrieval starter');

// ======================= 5 COLLISION THEORY =======================
reg(D.contentSlide({
  title: 'Collision Theory',
  subtitle: 'Specification 3.2.2 (a)',
  tag: '3.2.2 (a)', caption: 'same volume: doubling the number of particles makes collisions more frequent',
  draw: (s, p) => {
    label(s, 0.85, 1.45, 2.5, '**lower concentration**', { size: 11, h: 0.28 });
    label(s, 3.65, 1.45, 2.5, '**higher concentration**', { size: 11, h: 0.28 });
    const n1 = particles(s, 0.85, 1.8, 2.5, 2.3, 5), n2 = particles(s, 3.65, 1.8, 2.5, 2.3, 10);
    calc('particles drawn', n2, 2 * n1);
    box(s, 0.75, 4.4, 5.5, 1.25, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.4, 5.2, 'For a reaction, particles must **collide** with the **correct orientation** and with energy **≥ activation energy**.', { size: 11, h: 1.25, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Most collisions are **not successful**: they lack enough energy or the right orientation.',
    '**Higher concentration** (solutions): more particles in the same volume → **more frequent** collisions → more successful collisions per second.',
    '**Higher pressure** (gases): same number of molecules in a **smaller volume** → **more frequent** collisions.',
    'Rate = **change in concentration (or amount) per unit time**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why increasing the pressure increases the rate of a gas reaction.',
    steps: [['Particles', 'more molecules per unit volume'], ['Collisions', 'more frequent collisions'], ['Answer', 'more successful collisions per unit time']], size: 11 },
  workedH: 1.75,
  qc: 'Why is "more collisions" not enough for the mark?',
  notes: 'QUICK CHECK ANSWER: it must be more FREQUENT collisions (more per unit time); the total number of collisions over the whole reaction is not the point.\nSpec 3.2.2 (a): simple collision theory; effect of concentration (including pressure) on rate. Particle positions are a seeded random scatter (5 + 5 and 10 + 10 particles, asserted).',
}), '3.2.2 (a) Collision theory');

// ======================= 6 MEASURING RATE =======================
reg(D.contentSlide({
  title: 'Following the Rate of a Reaction',
  subtitle: 'Specification 3.2.2 (c) • PAG 9',
  tag: '3.2.2 (c)', pag: 9, caption: 'collecting gas in a gas syringe: CaCO₃(s) + HCl(aq)',
  draw: (s, p) => {
    s.addShape(SH.TRAPEZOID || SH.TRIANGLE, { x: 0.95, y: 2.35, w: 1.6, h: 1.6, fill: { color: 'F7FAFD' }, line: { color: C.ink, width: 1.5 } });
    box(s, 1.5, 1.95, 0.5, 0.45, 'F7FAFD', C.ink, { lw: 1.5 }); box(s, 1.45, 1.8, 0.6, 0.22, '8D6E63', null);
    box(s, 1.1, 3.35, 1.3, 0.55, 'DCEBF7', null);
    [[1.4, 3.75], [1.7, 3.8], [2.0, 3.72], [1.6, 3.7]].forEach(([x, y]) => ball(s, x, y, 0.06, 'EEEEEE', '999999', 0.75));
    line(s, 1.75, 1.8, 1.75, 1.55, C.ink, 2); line(s, 1.75, 1.55, 3.0, 1.55, C.ink, 2);
    box(s, 3.0, 1.38, 2.6, 0.34, C.white, C.ink, { lw: 1.5 }); box(s, 3.9, 1.42, 0.1, 0.26, C.grey, null); line(s, 4.0, 1.55, 5.85, 1.55, C.grey, 2.5);
    for (let i = 0; i <= 10; i++) line(s, 3.1 + i * 0.24, 1.38, 3.1 + i * 0.24, 1.48, C.ink, 0.75);
    label(s, 3.0, 1.78, 2.6, 'gas syringe: read volume every 10 s', { size: 9.5, h: 0.26, color: C.grey });
    label(s, 2.65, 2.9, 3.0, 'CaCO₃ chips + HCl(aq)', { size: 10, h: 0.26, align: 'left' });
    eqBox(s, 0.85, 4.3, 5.3, 'CaCO3 HCl', { size: 12 });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Alternative: flask on a **balance** to record **mass loss** (CO₂ escapes).', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Follow a property that **changes** as the reaction goes: **gas volume**, **mass loss**, colour (colorimeter), pH.',
    '**Continuous monitoring:** take readings at regular time intervals and plot a graph.',
    'Start the timer **as soon as** reactants are mixed; insert the bung quickly.',
    'Gas syringe errors: gas escaping before the bung is in; syringe sticking.',
  ],
  worked: { head: 'Exam technique', q: 'Why is mass loss a poor method for Mg + HCl?',
    steps: [['Gas', 'H₂ is formed'], ['Problem', 'H₂ has a tiny mass (Mᵣ 2.0)'], ['Answer', 'mass change too small to measure accurately']], size: 11 },
  workedH: 1.75,
  qc: 'Suggest why a cotton-wool plug is placed in the flask neck for the mass-loss method.',
  notes: `QUICK CHECK ANSWER: lets CO₂ escape but stops acid spray (which would also lose mass).\nSpec 3.2.2 (c) and PAG 9: techniques for measuring rates. ${EQ['CaCO3 HCl']}; ${EQ['Mg HCl']}. Apparatus drawing is a sketch.`,
}), '3.2.2 (c) Following a reaction');

// ======================= 7 RATE FROM GRAPHS =======================
reg(D.contentSlide({
  title: 'Rates from Graphs: Tangents',
  subtitle: 'Specification 3.2.2 (b)',
  tag: '3.2.2 (b)', pag: 9, caption: 'volume of CO₂ against time; tangent drawn at t = 20 s',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 0, xmax: 100, xstep: 20, ymin: 0, ymax: 80, ystep: 20, xlabel: 'time / s', ylabel: 'volume of CO₂ / cm³', grid: true };
    axes(s, g);
    const pts = []; for (let t = 0; t <= 100; t += 2) pts.push([t, V(t)]); plotLine(s, g, pts, C.blue, 2.25);
    points(s, g, VT, C.blue);
    plotLine(s, g, [[tA, tanY(tA)], [tB, tanY(tB)]], C.red, 1.75);
    line(s, px(g, tA), py(g, tanY(tA)), px(g, tB), py(g, tanY(tA)), C.green, 1.25, { dash: 'dash' });
    line(s, px(g, tB), py(g, tanY(tA)), px(g, tB), py(g, tanY(tB)), C.green, 1.25, { dash: 'dash' });
    label(s, px(g, 20), py(g, tanY(tA)) + 0.02, 1.4, `Δt = ${tB - tA} s`, { size: 9.5, h: 0.22, color: C.green, align: 'left' });
    label(s, px(g, tB) + 0.05, py(g, (tanY(tA) + tanY(tB)) / 2), 1.2, `ΔV = ${(tanY(tB) - tanY(tA)).toFixed(1)}`, { size: 9.5, h: 0.22, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'The **gradient** of a volume–time (or concentration–time) graph = **rate** at that moment.',
    'For a curve, draw a **tangent**: a straight line touching the curve at one point.',
    'Gradient = **Δy ÷ Δx** using a **large** triangle; units: e.g. **cm³ s⁻¹**, mol dm⁻³ s⁻¹.',
    'The curve gets **less steep**: reactants are used up, so collisions become less frequent.',
  ],
  worked: { head: 'Worked example', q: 'Find the rate at t = 20 s from the tangent.',
    steps: [['Points', `(${tA}, ${tanY(tA).toFixed(1)}) and (${tB}, ${tanY(tB).toFixed(1)})`], ['Gradient', `${(tanY(tB) - tanY(tA)).toFixed(1)} ÷ ${tB - tA}`], ['Answer', `${p3(T20.m)} cm³ s⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Where on the curve is the rate **fastest**, and why?',
  notes: `QUICK CHECK ANSWER: at the start (t = 0): the concentration of acid is highest, so collisions are most frequent.\nSpec 3.2.2 (b): reaction rate from gradients of graphs. Curve V = 60(1 − e^(−0.05t)) cm³ (0.250 g CaCO₃ gives ≈ ${p3(Vco2)} cm³ CO₂). Tangent gradient at 20 s = ${p3(T20.m)} cm³ s⁻¹ (asserted); initial rate ${dV(0).toFixed(1)} cm³ s⁻¹.`,
}), '3.2.2 (b) Tangents');

// ======================= 8 PRACTICE: RATES =======================
{
  const s = D.contentHeader('Practice: Calculating Rates', 'Specification 3.2.2 (b) • mean rate vs rate at an instant • always give units', { tag: '3.2.2 (b)', pag: 9 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Using the CO₂ graph: calculate the mean rate over the first 20 s (V at 20 s = ${V(20).toFixed(1)} cm³).`,
    [['Change', `${V(20).toFixed(1)} − 0 = ${V(20).toFixed(1)} cm³`], ['Time', '20 s'], ['Mean rate', `${V(20).toFixed(1)} ÷ 20`], ['Answer', `${p3(V(20) / 20)} cm³ s⁻¹`], ['Compare', `rate at 20 s is only ${p3(T20.m)}: reaction slowing`]], { size: 13 });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  s.addTable([[HDR('time / s'), ...ML.map(r => HDR(String(r[0])))], [{ text: 'mass lost / g', options: { bold: true } }, ...ML.map(r => ({ text: r[1].toFixed(2), options: { align: 'center' } }))]],
    { x: 6.8, y: 1.3, w: 6.08, colW: [1.28, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8], rowH: 0.34, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 6.8, 2.15, 6.08, 4.1, 'Your turn', [
    '**1** The tangent at t = 0 on the CO₂ graph passes through (0, 0) and (10, 30). Calculate the initial rate.',
    '**2** Using the mass-loss table, calculate the mean rate from 0 to 60 s and from 60 to 120 s.',
    '**3** Explain why the second rate in 2 is lower.',
    '**4** Give the units of rate for a concentration–time graph.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  calc('YT1 initial', 30 / 10, dV(0));
  D.quickCheck(s, 'Why should the gradient triangle be **large**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 30 ÷ 10 = ${(30 / 10).toFixed(1)} cm³ s⁻¹. 2) 1.30 ÷ 60 = ${p3(1.30 / 60)} g s⁻¹; 0.44 ÷ 60 = ${p3(0.44 / 60)} g s⁻¹. 3) Acid concentration has fallen, so collisions are less frequent. 4) mol dm⁻³ s⁻¹.\nQUICK CHECK: reading errors are a smaller fraction of a large Δy and Δx, so the gradient is more precise.\nValues asserted in the build script.`);
  reg(s, 'Practice: rates');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.2.2 (a)–(c) • collision theory and rates', [
  { q: 'State **two** conditions needed for a collision to lead to a reaction.', marks: 2, ms: 'Energy ≥ activation energy (1); correct orientation (1).' },
  { q: 'Explain why increasing the concentration of acid increases the rate.', marks: 2, ms: 'More particles per unit volume (1); more frequent (successful) collisions (1).' },
  { q: 'A tangent passes through (0, 4.0) and (40, 52.0) on a volume (cm³) – time (s) graph. Calculate the rate.', marks: 2, ms: 'Gradient = 48.0 ÷ 40 (1); 1.2 cm³ s⁻¹ (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 CATALYSTS =======================
reg(D.contentSlide({
  title: 'How a Catalyst Works',
  subtitle: 'Specification 3.2.2 (d)',
  tag: '3.2.2 (d)', caption: 'enthalpy profile with (dashed) and without a catalyst: same ΔH, lower activation energy',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.6, xmin: 0, xmax: 1, xstep: 1, ymin: -80, ymax: 140, ystep: 220, xlabel: 'progress of reaction', ylabel: 'enthalpy', grid: false, fmt: () => '' };
    axes(s, g); profile(s, g, 0, -60, 110, C.red); profile(s, g, 0, -60, 45, C.green, { dash: 'dash' });
    label(s, g.x + 0.05, py(g, 0) - 0.27, 1.0, 'reactants', { size: 9.5, h: 0.22, align: 'left' });
    label(s, g.x + g.w - 1.0, py(g, -60) + 0.04, 1.0, 'products', { size: 9.5, h: 0.22, align: 'right' });
    line(s, px(g, 0.2), py(g, 0), px(g, 0.95), py(g, 0), C.grey, 1, { dash: 'dash' });
    arrow(s, px(g, 0.5), py(g, 0), px(g, 0.5), py(g, 110), C.red, 1.5); label(s, px(g, 0.5) - 0.9, py(g, 110) - 0.32, 1.8, '**Eₐ** (uncatalysed)', { size: 9.5, h: 0.24, color: C.red });
    arrow(s, px(g, 0.42), py(g, 0), px(g, 0.42), py(g, 45), C.green, 1.5); label(s, px(g, 0.42) + 0.04, py(g, 18) - 0.12, 0.8, '**Eₐ** (cat.)', { size: 9, h: 0.24, color: C.green, align: 'left' });
    arrow(s, px(g, 0.9), py(g, 0), px(g, 0.9), py(g, -60), C.blue, 1.75); label(s, px(g, 0.9) - 0.6, py(g, -30) - 0.12, 0.55, '**ΔH**', { size: 10, h: 0.24, color: C.blue, align: 'right' });
  },
  head: 'Key ideas',
  lines: [
    'A **catalyst** increases the rate of a reaction **without being used up**.',
    'It provides an **alternative reaction route** with a **lower activation energy**.',
    'More particles have energy **≥ Eₐ**, so more collisions are successful.',
    'The catalyst does **not** change **ΔH** (same reactants and products).',
  ],
  worked: { head: 'Exam technique', q: 'Explain how a catalyst increases the rate of a reaction.',
    steps: [['Route', 'alternative route with lower Eₐ'], ['Particles', 'more have energy ≥ Eₐ'], ['Answer', 'more successful collisions per unit time']], size: 11 },
  workedH: 1.75,
  qc: 'Does a catalyst change the enthalpy change of a reaction? Explain.',
  notes: 'QUICK CHECK ANSWER: no: the reactants and products are the same, so ΔH is the same; only the route (and Eₐ) changes.\nSpec 3.2.2 (d): the role of a catalyst in allowing a reaction to proceed via a different route with lower activation energy, giving an increased rate, including enthalpy profiles. Profile curves illustrative.',
}), '3.2.2 (d) Catalysts');

// ======================= 11 HOMOGENEOUS AND HETEROGENEOUS =======================
reg(D.contentSlide({
  title: 'Homogeneous and Heterogeneous Catalysts',
  subtitle: 'Specification 3.2.2 (e)',
  tag: '3.2.2 (e)', caption: 'a heterogeneous catalyst: reactants adsorb onto the surface, react, then desorb',
  draw: (s, p) => {
    box(s, 0.95, 3.6, 5.1, 0.45, '9E9E9E', C.ink, { lw: 1 }); label(s, 0.95, 3.6, 5.1, '**catalyst surface (e.g. Ni)**', { size: 10.5, h: 0.45, color: C.white });
    const stage = (x, t, mols) => { label(s, x - 0.6, 1.5, 1.2, `**${t}**`, { size: 10.5, h: 0.28, color: C.blue }); mols(x); };
    stage(1.7, '1 adsorb', x => { ball(s, x - 0.2, 3.42, 0.15, '4A4A4A', '222222'); ball(s, x + 0.2, 3.42, 0.15, '4A4A4A', '222222'); ball(s, x, 2.6, 0.11, C.white, '6B7385'); ball(s, x + 0.22, 2.6, 0.11, C.white, '6B7385'); arrow(s, x + 0.1, 2.8, x + 0.1, 3.15, C.grey, 1.25); });
    stage(3.5, '2 react', x => { ball(s, x - 0.2, 3.42, 0.15, '4A4A4A', '222222'); ball(s, x + 0.2, 3.42, 0.15, '4A4A4A', '222222'); ball(s, x - 0.3, 3.15, 0.1, C.white, '6B7385'); ball(s, x + 0.3, 3.15, 0.1, C.white, '6B7385'); });
    stage(5.2, '3 desorb', x => { ball(s, x - 0.2, 2.5, 0.15, '4A4A4A', '222222'); ball(s, x + 0.2, 2.5, 0.15, '4A4A4A', '222222'); ball(s, x - 0.35, 2.3, 0.1, C.white, '6B7385'); ball(s, x + 0.35, 2.3, 0.1, C.white, '6B7385'); arrow(s, x, 3.3, x, 2.85, C.grey, 1.25); });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Heterogeneous', 'different phase', 'Fe (Haber); Ni (hydrogenation); Pt/Pd/Rh (catalytic converter)'], ['Homogeneous', 'same phase', 'H₂SO₄(l) in esterification; Cl• radicals with O₃(g)']];
    s.addTable([[HDR('Type'), HDR('Phase'), HDR('Examples')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 4.3, w: 5.5, colW: [1.35, 1.2, 2.95], rowH: 0.45, fontFace: 'Calibri', fontSize: 10, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Heterogeneous catalyst:** in a **different physical state** (phase) from the reactants, usually a solid with gases.',
    'Reactants **adsorb** onto the surface, bonds weaken and react, products **desorb**.',
    '**Homogeneous catalyst:** in the **same physical state** as the reactants; it forms an **intermediate**, then is regenerated.',
    'Heterogeneous catalysts can be **poisoned** (impurities block the surface).',
  ],
  worked: { head: 'Worked example', q: 'Classify Ni in C₂H₄(g) + H₂(g) → C₂H₆(g) and explain.',
    steps: [['Phases', 'Ni is solid; reactants are gases'], ['Type', 'different phase'], ['Answer', 'heterogeneous catalyst']], size: 11 },
  workedH: 1.75,
  qc: 'Classify concentrated H₂SO₄ in the esterification of ethanoic acid with ethanol.',
  notes: `QUICK CHECK ANSWER: homogeneous: all are liquids / in the same phase.\nSpec 3.2.2 (e): homogeneous and heterogeneous catalysts. Equations: ${EQ['hydrog']}; ${EQ['ester']}; ${EQ['Haber']}; catalytic converter ${EQ['converter CO']}. Surface diagram illustrative (ethene + H₂ on Ni).`,
}), '3.2.2 (e) Catalyst types');

// ======================= 12 ECONOMICS AND SUSTAINABILITY =======================
reg(D.contentSlide({
  title: 'Catalysts: Economics and Sustainability',
  subtitle: 'Specification 3.2.2 (f)',
  tag: '3.2.2 (f)', caption: 'catalysts let industry make products faster, at lower temperatures, with less waste',
  draw: (s, p) => {
    const items = [
      ['Lower temperature', 'less energy used → lower fuel costs'],
      ['Less fossil fuel', 'lower CO₂ emissions'],
      ['Faster rate', 'more product per hour → more profit'],
      ['Alternative routes', 'fewer steps, higher atom economy, less waste'],
      ['Selectivity', 'fewer unwanted side products'],
    ];
    items.forEach(([h, t], i) => {
      const y = 1.5 + i * 0.82;
      box(s, 0.8, y, 5.4, 0.7, i % 2 ? C.white : 'E8F5E9', '9CCC9C', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, 0.95, y, 1.9, `**${h}**`, { size: 11, h: 0.7, align: 'left', color: C.green });
      label(s, 2.85, y, 3.25, t, { size: 10.5, h: 0.7, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'Most industrial processes use a catalyst (e.g. **Haber process**, Fe).',
    'Catalysts allow **lower temperatures** and pressures: lower **energy demand** and **costs**.',
    'Burning less fossil fuel means **less CO₂**: important for **sustainability**.',
    'Drawbacks: some catalysts are **expensive** or **toxic**; they can be **poisoned**.',
  ],
  worked: { head: 'Exam technique', q: 'Give two sustainability benefits of using catalysts.',
    steps: [['Energy', 'lower temperature: less energy, less fuel burned'], ['Emissions', 'less CO₂ released'], ['Answer', 'also less waste: higher atom economy / fewer steps']], size: 11 },
  workedH: 1.75,
  qc: 'Why does a lower operating temperature reduce costs?',
  notes: 'QUICK CHECK ANSWER: less energy is needed to heat the reactants, so less fuel is bought and burned.\nSpec 3.2.2 (f): economic importance of catalysts and benefits for increased sustainability by lowering temperatures and reducing energy demand and CO₂ emissions from burning fossil fuels.',
}), '3.2.2 (f) Industry');

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.2.2 (d)–(f) • catalysts', [
  { q: 'Explain how a catalyst increases the rate of reaction.', marks: 2, ms: 'Alternative route with lower activation energy (1); more particles have energy ≥ Eₐ, so more successful collisions (1).' },
  { q: 'State the difference between a **homogeneous** and a **heterogeneous** catalyst.', marks: 2, ms: 'Homogeneous: same phase as reactants (1); heterogeneous: different phase (1).' },
  { q: 'Give **two** reasons why catalysts are important for sustainable industry.', marks: 2, ms: 'Lower temperatures / less energy (1); less fossil fuel burned / less CO₂ / less waste (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 BOLTZMANN DISTRIBUTION =======================
reg(D.contentSlide({
  title: 'The Boltzmann Distribution',
  subtitle: 'Specification 3.2.2 (g)(i)',
  tag: '3.2.2 (g)', caption: 'distribution of molecular energies in a gas at one temperature; shaded: E ≥ activation energy',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.5, xmin: 0, xmax: 6, xstep: 6, ymin: 0, ymax: 0.55, ystep: 0.55, xlabel: 'energy', ylabel: 'number of molecules', grid: false, fmt: () => '' };
    axes(s, g); shade(s, g, T1, EA, 'F7C9C9'); bz(s, g, T1, C.blue);
    line(s, px(g, EA), py(g, 0), px(g, EA), py(g, 0.32), C.red, 1.75, { dash: 'dash' }); label(s, px(g, EA) - 0.3, py(g, 0.36), 0.6, '**Eₐ**', { size: 11, h: 0.26, color: C.red });
    label(s, px(g, 3.7), py(g, 0.12), 1.8, 'molecules with\nE ≥ Eₐ', { size: 9.5, h: 0.45, color: C.red, align: 'left' });
    label(s, px(g, peakE(T1)) + 0.25, py(g, f(peakE(T1), T1)) - 0.1, 1.8, '← most probable energy', { size: 9.5, h: 0.24, color: C.grey, align: 'left' });
    label(s, px(g, 4.3), py(g, 0.2), 1.3, 'tail never touches the axis', { size: 9, h: 0.24, color: C.grey, align: 'left' }); arrow(s, px(g, 5.0), py(g, 0.17), px(g, 5.3), py(g, f(5.3, T1)) - 0.05, C.grey, 1);
  },
  head: 'Key ideas',
  lines: [
    'Molecules in a gas have a **range of energies**: the **Boltzmann distribution**.',
    'The curve **starts at the origin** (no molecules have zero energy).',
    'It has **no maximum energy**: the curve **approaches** but **never touches** the energy axis.',
    '**Area under the curve** = total number of molecules. Only those to the **right of Eₐ** can react.',
  ],
  worked: { head: 'Drawing marks', q: 'What earns the marks on a Boltzmann sketch?',
    steps: [['Axes', 'number of molecules (y) against energy (x)'], ['Shape', 'from origin; single peak; tail never meets x-axis'], ['Answer', 'Eₐ marked to the right of the peak']], size: 11 },
  workedH: 1.75,
  qc: 'What does the **area** under a Boltzmann curve represent?',
  notes: `QUICK CHECK ANSWER: the total number of molecules in the sample.\nSpec 3.2.2 (g)(i): qualitative Boltzmann distribution. Curve drawn from f(E) ∝ √E·e^(−E/T) (normalised; area 1.000 asserted). Fraction with E ≥ Eₐ in this sketch: ${(frac1 * 100).toFixed(1)}%.`,
}), '3.2.2 (g) Boltzmann');

// ======================= 15 EFFECT OF TEMPERATURE =======================
reg(D.contentSlide({
  title: 'Boltzmann: The Effect of Temperature',
  subtitle: 'Specification 3.2.2 (g)(ii)',
  tag: '3.2.2 (g)', caption: 'higher temperature (red): peak lower and further right; same area',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.5, xmin: 0, xmax: 6, xstep: 6, ymin: 0, ymax: 0.55, ystep: 0.55, xlabel: 'energy', ylabel: 'number of molecules', grid: false, fmt: () => '' };
    axes(s, g); shade(s, g, T2, EA, 'F7C9C9'); shade(s, g, T1, EA, 'C9D7F2');
    bz(s, g, T1, C.blue); bz(s, g, T2, C.red);
    line(s, px(g, EA), py(g, 0), px(g, EA), py(g, 0.3), C.ink, 1.75, { dash: 'dash' }); label(s, px(g, EA) - 0.3, py(g, 0.34), 0.6, '**Eₐ**', { size: 11, h: 0.26 });
    label(s, px(g, peakE(T1)) + 0.1, py(g, f(peakE(T1), T1)) - 0.12, 1.2, '**T₁**', { size: 11, h: 0.26, color: C.blue, align: 'left' });
    label(s, px(g, 1.6), py(g, 0.36) - 0.12, 1.2, '**T₂ (higher)**', { size: 11, h: 0.26, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'At a **higher temperature**, molecules have more energy: the peak moves **right** and becomes **lower**; the area stays the **same**.',
    'A **much larger proportion** of molecules have energy **≥ Eₐ**.',
    'So **more collisions are successful** (and collisions are slightly more frequent).',
    'A small temperature rise gives a **large** increase in rate.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why increasing temperature increases rate.',
    steps: [['Distribution', 'shifts to higher energy'], ['Eₐ', 'more molecules have E ≥ Eₐ'], ['Answer', 'more successful collisions per unit time']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the two curves have the **same area**?',
  notes: `QUICK CHECK ANSWER: the number of molecules has not changed.\nSpec 3.2.2 (g)(ii): effect of temperature on the Boltzmann distribution. Both curves normalised (area asserted 1.000); fraction ≥ Eₐ rises from ${(frac1 * 100).toFixed(1)}% to ${(frac2 * 100).toFixed(1)}% (asserted to more than double).`,
}), '3.2.2 (g) Temperature');

// ======================= 16 EFFECT OF CATALYST =======================
reg(D.contentSlide({
  title: 'Boltzmann: The Effect of a Catalyst',
  subtitle: 'Specification 3.2.2 (g)(ii)',
  tag: '3.2.2 (g)', caption: 'same curve; the catalysed activation energy is lower, so more molecules have enough energy',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.5, xmin: 0, xmax: 6, xstep: 6, ymin: 0, ymax: 0.55, ystep: 0.55, xlabel: 'energy', ylabel: 'number of molecules', grid: false, fmt: () => '' };
    axes(s, g); shade(s, g, T1, EAC, 'D6EFD6'); shade(s, g, T1, EA, 'F7C9C9'); bz(s, g, T1, C.blue);
    line(s, px(g, EA), py(g, 0), px(g, EA), py(g, 0.3), C.red, 1.75, { dash: 'dash' }); label(s, px(g, EA) - 0.1, py(g, 0.34), 1.2, '**Eₐ**', { size: 11, h: 0.26, color: C.red, align: 'left' });
    line(s, px(g, EAC), py(g, 0), px(g, EAC), py(g, 0.42), C.green, 1.75, { dash: 'dash' }); label(s, px(g, EAC) - 0.1, py(g, 0.46), 1.8, '**Eₐ (catalysed)**', { size: 11, h: 0.26, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'A catalyst does **not** change the Boltzmann distribution: the temperature is the same.',
    'It **lowers Eₐ**: draw a second Eₐ line further **left**.',
    'A **greater proportion** of molecules now have energy **≥ Eₐ(catalysed)**.',
    'So more collisions are **successful** per unit time.',
  ],
  worked: { head: 'Exam technique', q: 'Use the Boltzmann distribution to explain how a catalyst increases rate.',
    steps: [['Curve', 'unchanged (same temperature)'], ['Eₐ', 'lower: line moves left'], ['Answer', 'more molecules have E ≥ Eₐ: more successful collisions']], size: 11 },
  workedH: 1.75,
  qc: 'Does increasing the **concentration** change the shape of the Boltzmann distribution?',
  notes: `QUICK CHECK ANSWER: the shape (fractions) stays the same at the same temperature; there are more molecules in total, and collisions are more frequent.\nSpec 3.2.2 (g)(ii): effect of a catalyst on the Boltzmann distribution. Fraction ≥ Eₐ: ${(frac1 * 100).toFixed(1)}%; ≥ Eₐ(catalysed): ${(fracC * 100).toFixed(1)}% (asserted).`,
}), '3.2.2 (g) Catalyst');

// ======================= 17 PRACTICE: BOLTZMANN =======================
{
  const s = D.contentHeader('Practice: Boltzmann Explanations', 'Specification 3.2.2 (g) • sketch, mark Eₐ, explain in terms of collisions', { tag: '3.2.2 (g)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Sketch the Boltzmann distribution at T₁ and a higher T₂, and explain why rate increases.',
    [['Axes', 'number of molecules vs energy'], ['T₂ curve', 'peak lower and to the right; same area'], ['Eₐ', 'more area to the right of Eₐ at T₂'], ['Collisions', 'more molecules with E ≥ Eₐ'], ['Answer', 'more successful collisions per unit time']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Sketch a Boltzmann distribution at a **lower** temperature on the same axes as the original.',
    '**2** Explain why the curve never touches the energy axis at high energy.',
    '**3** Use the Boltzmann distribution to explain the effect of a catalyst.',
    '**4** Explain why increasing temperature has a bigger effect on rate than the increase in collision frequency alone.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which **two** changes alter the proportion of molecules with E ≥ Eₐ?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Higher, narrower peak shifted left; same area; less area beyond Eₐ. 2) There is no maximum energy: a very small number of molecules have very high energies. 3) Same curve; Eₐ lower; more molecules with E ≥ Eₐ; more successful collisions. 4) The main effect is the much larger proportion of molecules with E ≥ Eₐ; frequency rises only slightly.\nQUICK CHECK: temperature (changes the curve) and a catalyst (changes Eₐ).');
  reg(s, 'Practice: Boltzmann');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.2.2 (g) • Boltzmann distribution', [
  { q: 'Sketch the Boltzmann distribution for a gas. Label the axes and mark Eₐ.', marks: 3, ms: 'Axes: number of molecules and energy (1); curve from origin, one peak, not touching the x-axis at high energy (1); Eₐ to the right of the peak (1).' },
  { q: 'Use the Boltzmann distribution to explain why a higher temperature increases rate.', marks: 3, ms: 'Curve shifts right / peak lower (1); more molecules have energy ≥ Eₐ (1); more successful collisions per unit time (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 PAG 9 =======================
reg(D.contentSlide({
  title: 'PAG 9: Measuring Rates in the Lab',
  subtitle: 'Specification 3.2.2 (c) • practical skills',
  tag: 'PAG 9', pag: 9, caption: 'choose a method that follows a property which changes measurably',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Gas volume', 'gas syringe or inverted burette', 'gas produced (CO₂, H₂, O₂)'], ['Mass loss', 'balance, cotton-wool plug', 'dense gas escapes (CO₂)'], ['Colour', 'colorimeter', 'coloured reactant/product (e.g. I₂)'], ['pH', 'pH meter', 'H⁺ used or made'], ['Clock reaction', 'time for a visible change', 'initial rate ∝ 1/t']];
    s.addTable([[HDR('Method'), HDR('Apparatus'), HDR('Use when')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.3, 2.1, 2.1], rowH: 0.5, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Control variables: temperature (water bath), volumes, concentrations, surface area (same chip size).', { size: 10.5, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**Continuous monitoring:** readings at regular intervals → graph → **gradients** (tangents).',
    '**Initial rates:** measure the rate at the start for different concentrations (Year 2).',
    'Reduce errors: start the timer **on mixing**, read at **eye level**, use a **water bath**, **repeat**.',
    'Hazards: HCl is an irritant; wear eye protection; vent gases safely.',
  ],
  worked: { head: 'Exam technique', q: 'Suggest why an inverted measuring cylinder gives less accurate volumes than a gas syringe for CO₂.',
    steps: [['Problem', 'CO₂ is slightly soluble in water'], ['Effect', 'some gas dissolves and is not measured'], ['Answer', 'volumes too low; a syringe avoids water']], size: 11 },
  workedH: 1.75,
  qc: 'Name **two** variables to control when testing the effect of acid concentration.',
  notes: 'QUICK CHECK ANSWER: any two: temperature, volume of acid, mass and size of CaCO₃ chips (surface area), total volume.\nPAG 9: rates of reaction, continuous monitoring and initial rates methods. Check OCR PAG numbering against the current Practical Activity Group list.',
}), 'PAG 9 practical');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Rate of reaction', 'Change in amount or concentration per unit time.'],
  ['Collision theory', 'Collide, correct orientation, E ≥ Eₐ.'],
  ['Collision frequency', 'Number of collisions per unit time.'],
  ['Activation energy', 'Minimum energy needed to react.'],
  ['Tangent', 'Straight line touching a curve at one point.'],
  ['Gradient', 'Δy ÷ Δx = rate at that time.'],
  ['Continuous monitoring', 'Readings at regular time intervals.'],
  ['Catalyst', 'Speeds up a reaction; not used up.'],
  ['Alternative route', 'Lower Eₐ pathway given by a catalyst.'],
  ['Homogeneous', 'Catalyst in the same phase.'],
  ['Heterogeneous', 'Catalyst in a different phase.'],
  ['Adsorption', 'Reactants bond to a catalyst surface.'],
  ['Catalyst poisoning', 'Impurity blocks active sites.'],
  ['Boltzmann distribution', 'Spread of molecular energies.'],
  ['Most probable energy', 'Energy at the peak of the curve.'],
  ['Sustainability', 'Less energy, less CO₂, less waste.'],
], { notes: 'Cover-and-recall. Rate answers: more FREQUENT collisions; more molecules with E ≥ Eₐ.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('A student reacts calcium carbonate chips with dilute hydrochloric acid and collects the CO₂ in a gas syringe.', [
  { l: 'a', q: 'Write the equation, with state symbols, for the reaction.', marks: 1, ms: `${EQ['CaCO3 HCl']} (1).` },
  { l: 'b', q: 'A tangent at t = 0 passes through (0, 4.0) and (40, 52.0) (time in s, volume in cm³). Calculate the initial rate.', marks: 2, ms: 'Gradient = 48.0 ÷ 40 (1); 1.2 cm³ s⁻¹ (1).' },
  { l: 'c', q: 'Explain, using collision theory, the effect of using more concentrated acid.', marks: 2, ms: 'More particles per unit volume (1); more frequent successful collisions, faster rate (1).' },
  { l: 'd', q: 'Sketch a Boltzmann distribution at two temperatures and use it to explain the effect of heating the acid.', marks: 4, ms: 'Correct axes and shape from origin (1); higher-T curve lower peak, to the right, same area (1); more molecules with E ≥ Eₐ (1); more successful collisions per unit time (1).' },
  { l: 'e', q: 'Suggest one other way to follow this reaction, and why it works.', marks: 2, ms: 'Mass loss on a balance (1); CO₂ escapes, so mass falls (1). (Or pH meter: H⁺ used up.)' },
  { l: 'f', q: 'Many industrial reactions use heterogeneous catalysts. Define this term and give one benefit for sustainability.', marks: 2, ms: 'Catalyst in a different phase from the reactants (1); lower temperature / less energy / less CO₂ (1).' },
], 13, { subtitle: 'Specification 3.2.2 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'State the conditions needed for colliding particles to react.', marks: 2, ms: 'Energy ≥ activation energy (1); correct orientation (1).' },
  { n: '2', q: `Mass lost in a CaCO₃ + HCl flask: ${ML.map(r => `${r[0]} s: ${r[1].toFixed(2)} g`).join('; ')}. Calculate the mean rate over the first 60 s.`, marks: 2, ms: `1.30 ÷ 60 (1); ${p3(1.30 / 60)} g s⁻¹ (1).` },
  { n: '3', q: 'Define homogeneous and heterogeneous catalysts and give one example of each.', marks: 4, ms: 'Homogeneous: same phase (1); e.g. H₂SO₄ in esterification (1); heterogeneous: different phase (1); e.g. Fe in Haber / Ni in hydrogenation (1).' },
  { n: '4', q: 'Describe three features of the Boltzmann distribution curve.', marks: 3, ms: 'Starts at origin (1); one peak (most probable energy) (1); no maximum energy, approaches but does not meet the x-axis (1). (Area = total molecules also accepted.)' },
  { n: '5', q: '**Extended response.** Use the Boltzmann distribution and collision theory to explain how increasing temperature and adding a catalyst each increase the rate of a reaction.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Reaction needs collisions with energy ≥ Eₐ (and correct orientation).',
    'Higher temperature: curve shifts right, peak lower, same area.',
    'More molecules have energy ≥ Eₐ, so more successful collisions per unit time (collision frequency also rises slightly).',
    'Catalyst: alternative route with lower Eₐ; Boltzmann curve unchanged.',
    'Eₐ line moves left, so a greater proportion of molecules can react.',
    'Sketches with labelled axes and Eₐ positions support the explanation.',
  ], 'Level 3 answers explain BOTH effects with correct Boltzmann reasoning AND link to successful collisions per unit time.');
}
D.homework('Answer every question. Use "successful collisions per unit time".', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.2.2_ReactionRates.pptx')).then(() => { console.log(SLIDES.join('\n')); });
