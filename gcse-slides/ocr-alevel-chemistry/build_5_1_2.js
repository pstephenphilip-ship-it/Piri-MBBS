// build_5_1_2.js — OCR A Level Chemistry A (H432) 5.1.2 How far?:
// Kc from equilibrium amounts; mole fractions and partial pressures; Kp (homogeneous and heterogeneous), units;
// effect of temperature on K; why concentration, pressure and catalysts do not change K; how K controls the position.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_1_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.1.2',
  title: 'How far?',
  subtitle: 'Kc and Kp calculations, partial pressures and the effect of conditions on K',
  specRange: '5.1.2 (a)–(e)',
  paper: 'Papers 1 and 3',
  keywords: ['Kc', 'Kp', 'Mole fraction', 'Partial pressure', 'Heterogeneous', 'Position of equilibrium'],
};
const D = T.init(DECK);
const { line, label, box, axes, plotLine, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
function sci(v, sf = 3) { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); const m = v / Math.pow(10, e); const ms = (m * (1 + 1e-12)).toFixed(sf - 1); if (+ms >= 10) return sci(v * (1 + 1e-9), sf); return e === 0 ? ms : `${ms} × 10${sup(e)}`; }
// units: Δn = moles of gas/solute products − reactants (in K expression)
const kcUnits = dn => dn === 0 ? 'no units' : dn > 0 ? `mol${dn === 1 ? '' : sup(dn)} dm${sup(-3 * dn)}` : `dm${sup(-3 * dn)} mol${sup(dn)}`;
const kpUnits = (dn, u) => dn === 0 ? 'no units' : `${u}${dn === 1 ? '' : sup(dn)}`;
assert.strictEqual(kcUnits(-1), 'dm³ mol⁻¹'); assert.strictEqual(kcUnits(-2), 'dm⁶ mol⁻²'); assert.strictEqual(kcUnits(1), 'mol dm⁻³');
assert.strictEqual(kpUnits(-2, 'MPa'), 'MPa⁻²'); assert.strictEqual(kpUnits(1, 'kPa'), 'kPa');

// ======================= EQUATIONS =======================
eq('HI', [[1, 'H2', 'g'], [1, 'I2', 'g']], [[2, 'HI', 'g']], { rev: true });
eq('Haber', [[1, 'N2', 'g'], [3, 'H2', 'g']], [[2, 'NH3', 'g']], { rev: true });
eq('ester', [[1, 'CH3COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('SO3', [[2, 'SO2', 'g'], [1, 'O2', 'g']], [[2, 'SO3', 'g']], { rev: true });
eq('N2O4', [[1, 'N2O4', 'g']], [[2, 'NO2', 'g']], { rev: true });
eq('CaCO3', [[1, 'CaCO3', 's']], [[1, 'CaO', 's'], [1, 'CO2', 'g']], { rev: true });
eq('PCl5', [[1, 'PCl5', 'g']], [[1, 'PCl3', 'g'], [1, 'Cl2', 'g']], { rev: true });
eq('Fe3O4', [[3, 'Fe', 's'], [4, 'H2O', 'g']], [[1, 'Fe3O4', 's'], [4, 'H2', 'g']], { rev: true });

// ======================= ICE TABLES (checked) =======================
// species: [name, coefficient (−reactant, +product)], init amounts, known equilibrium amount of one species
function ice(sp, init, known) {
  const [ki, kv] = known; const xi = (kv - init[ki]) / sp[ki][1];
  const eqm = init.map((n, i) => +(n + sp[i][1] * xi).toPrecision(6));
  eqm.forEach(v => assert(v >= 0, 'negative amount'));
  return { xi, eqm, change: sp.map(s => s[1] * xi) };
}
const sgn = v => (v > 0 ? `+${+v.toPrecision(4)}` : `${+v.toPrecision(4)}`);
// ester: 1.00 acid + 1.00 ethanol → 0.667 ester at equilibrium (volume cancels)
const ES = [['CH₃COOH', -1], ['C₂H₅OH', -1], ['CH₃COOC₂H₅', 1], ['H₂O', 1]];
const esI = ice(ES, [1.00, 1.00, 0, 0], [2, 0.667]);
const KcEs = (esI.eqm[2] * esI.eqm[3]) / (esI.eqm[0] * esI.eqm[1]);
calc('ester Kc', +p3(KcEs), 4.01);
// SO2/O2 in 2.00 dm³
const SO = [['SO₂', -2], ['O₂', -1], ['SO₃', 2]], VSO = 2.00;
const soI = ice(SO, [2.00, 1.00, 0], [2, 1.60]);
const soC = soI.eqm.map(n => n / VSO);
const KcSO = soC[2] ** 2 / (soC[0] ** 2 * soC[1]);
calc('SO3 Kc', +p3(KcSO), 160);
// HI practice and recap
const HIs = [['H₂', -1], ['I₂', -1], ['HI', 2]];
const hiI = ice(HIs, [0.50, 0.50, 0], [2, 0.78]);
calc('HI Kc', +p3(hiI.eqm[2] ** 2 / (hiI.eqm[0] * hiI.eqm[1])), 50.3);
const hiR = ice(HIs, [1.00, 1.00, 0], [2, 1.56]);
calc('HI recap Kc', +p3(hiR.eqm[2] ** 2 / (hiR.eqm[0] * hiR.eqm[1])), 50.3);
// homework ester: 2.00 acid, 1.00 ethanol, 0.845 ester
const esH = ice(ES, [2.00, 1.00, 0, 0], [2, 0.845]);
calc('HW ester Kc', +p3((esH.eqm[2] * esH.eqm[3]) / (esH.eqm[0] * esH.eqm[1])), 3.99);

// ======================= PARTIAL PRESSURES (checked) =======================
function pp(names, n, P) { const tot = n.reduce((a, b) => a + b, 0); const x = n.map(v => v / tot); const p = x.map(v => v * P); assert(Math.abs(p.reduce((a, b) => a + b, 0) - P) < 1e-9); return { tot, x, p, names }; }
const NO = pp(['N₂O₄', 'NO₂'], [0.60, 0.80], 200);
const KpNO = NO.p[1] ** 2 / NO.p[0];
calc('N2O4 Kp', +p3(KpNO), 152);
const HB = (() => { const I = ice([['N₂', -1], ['H₂', -3], ['NH₃', 2]], [1.00, 3.00, 0], [2, 0.40]); return { I, P: pp(['N₂', 'H₂', 'NH₃'], I.eqm, 20.0) }; })();
const KpHB = HB.P.p[2] ** 2 / (HB.P.p[0] * HB.P.p[1] ** 3);
calc('Haber Kp', +p3(KpHB), 4.69e-4); calc('Haber total', HB.P.tot, 3.60);
const SP = pp(['SO₂', 'O₂', 'SO₃'], [0.40, 0.20, 1.60], 200);
const KpSP = SP.p[2] ** 2 / (SP.p[0] ** 2 * SP.p[1]);
calc('SO3 Kp', +p3(KpSP), 0.880);
const FQI = ice([['PCl₅', -1], ['PCl₃', 1], ['Cl₂', 1]], [0.500, 0, 0], [0, 0.300]);
const FQP = pp(['PCl₅', 'PCl₃', 'Cl₂'], FQI.eqm, 250);
const KpFQ = FQP.p[1] * FQP.p[2] / FQP.p[0];
calc('FQ Kp', +p3(KpFQ), 47.6);
const HW3 = pp(['N₂', 'H₂', 'NH₃'], [2.0, 6.0, 2.0], 15);
assert.deepStrictEqual(HW3.p.map(v => +v.toFixed(1)), [3.0, 9.0, 3.0]);

// ======================= CONDITIONS (checked) =======================
// pressure change for N2O4 ⇌ 2NO2: α = degree of dissociation, Kp = 4α²P/(1−α²)
const KpA = a => P => 4 * a * a * P / (1 - a * a);
calc('alpha 200', +p3(KpA(0.40)(200)), 152);
const alpha = P => Math.sqrt(KpNO / (4 * P + KpNO));
calc('alpha at 200', +alpha(200).toFixed(3), 0.400);
const a400 = alpha(400), xNO2 = a => 2 * a / (1 + a);
calc('alpha at 400', +a400.toFixed(3), 0.295);
assert(xNO2(a400) < xNO2(0.40));
const Qdouble = (2 * NO.p[1]) ** 2 / (2 * NO.p[0]); calc('Q after doubling P', +(Qdouble / KpNO).toFixed(3), 2);
// Haber: doubling pressure multiplies quotient by 2^(2−4) = 1/4
calc('Haber Q factor', 2 ** (2 - 4), 0.25);
// adding reactant SO2: Qc falls
const QcAdd = soC[2] ** 2 / ((soC[0] * 2) ** 2 * soC[1]); assert(QcAdd < KcSO); calc('Qc/Kc after doubling [SO2]', +(QcAdd / KcSO).toFixed(3), 0.25);
// temperature: van 't Hoff, ln(K/K500)
const R = 8.314;
const lnKrel = dH => Tk => -dH / R * (1 / Tk - 1 / 500);
const EXO = lnKrel(-92000), ENDO = lnKrel(58000);
for (let Tk = 400; Tk < 800; Tk += 50) { assert(EXO(Tk + 50) < EXO(Tk)); assert(ENDO(Tk + 50) > ENDO(Tk)); }
calc('exo 400', +EXO(400).toFixed(2), 5.53); calc('endo 800', +ENDO(800).toFixed(2), 5.23);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function iceTable(s, x, y, w, sp, init, I, o = {}) {
  const n = sp.length, cw = (w - 1.2) / n;
  const f = v => (o.dp != null ? v.toFixed(o.dp) : String(+v.toPrecision(3)));
  table(s, x, y, w, [1.2, ...Array(n).fill(cw)], ['', ...sp.map(q => q[0])],
    [['initial / mol', ...init.map(f)], ['change / mol', ...I.change.map(v => (Math.abs(v) < 1e-12 ? '0' : o.dp != null ? (v > 0 ? '+' : '') + v.toFixed(o.dp) : sgn(v)))], ['equilibrium / mol', ...I.eqm.map(f)]], { size: o.size || 11, rowH: o.rowH || 0.4 });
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
// stacked bar of partial pressures
function ppBar(s, x, y, w, h, P, names, p, cols, title) {
  label(s, x - 0.3, y - 0.3, w + 0.6, `**${title}**`, { size: 10, h: 0.26 });
  let yy = y + h;
  p.forEach((v, i) => { const hh = v / P * h; yy -= hh; box(s, x, yy, w, hh, cols[i], C.white, { lw: 1 }); label(s, x, yy, w, `**${names[i]}**\n${v.toFixed(1)}`, { size: 9.5, h: hh, color: C.white }); });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'How far?',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'K', text: 'Kc from equilibrium amounts, partial pressures and Kp, and how conditions affect K' },
    { icon: '✓', text: 'Every equilibrium table, K value and unit is calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.1.2 How far?: (a) mole fraction and partial pressure; (b) Kc and Kp expressions for homogeneous and heterogeneous equilibria (solids, and liquids in heterogeneous systems, omitted); (c) calculations of Kc and Kp, including units, from equilibrium amounts (from initial amounts and one equilibrium amount); (d) qualitative effect of temperature on K: K changes; concentration, pressure and catalysts do not change K; (e) explaining how the equilibrium position shifts to restore K after a change in concentration or pressure. Letters from memory: see SPEC_5_1_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.1.2 (b)', text: 'Write **Kc** expressions and give their **units**.' },
  { code: '5.1.2 (c)', text: 'Calculate **Kc** from initial and **equilibrium amounts**.' },
  { code: '5.1.2 (a)', text: 'Calculate **mole fractions** and **partial pressures**.' },
  { code: '5.1.2 (b)', text: 'Write **Kp** expressions, including **heterogeneous** equilibria.' },
  { code: '5.1.2 (c)', text: 'Calculate **Kp** with units.' },
  { code: '5.1.2 (d)', text: 'Explain how **temperature** changes K.' },
  { code: '5.1.2 (d)', text: 'Explain why **concentration, pressure and catalysts** do not change K.' },
  { code: '5.1.2 (e)', text: 'Explain how the **position** shifts to restore K.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.1.2 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.1.2', [
  'Builds on **dynamic equilibrium**, **le Chatelier** and **Kc** (3.2.3).',
  'Uses **amount of substance** (2.1.3): moles and concentrations.',
  'Leads to **Ka** and **Kw** (5.1.3): equilibrium constants for acids.',
  'Exam errors: using **initial** not equilibrium amounts; forgetting to **divide by volume**; wrong **units**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.3 • equilibrium', q: 'State two features of a **dynamic equilibrium**.' },
  { from: '3.2.3 • Kc', q: `Write the Kc expression for ${EQ.HI}.` },
  { from: '3.2.3 • le Chatelier', q: 'What happens to the position if **pressure** increases for N₂ + 3H₂ ⇌ 2NH₃?' },
  { from: '2.1.3 • moles', q: 'How do you convert **moles** to **concentration**?' },
  { from: '3.2.3 • catalysts', q: 'What does a catalyst do to the **position** of equilibrium?' },
  { from: '5.1.1 • rates', q: 'What is the only factor that changes a **rate constant**?' },
], { subtitle: 'Recall from 2.1.3, 3.2.3 and 5.1.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Forward and reverse rates are equal; concentrations constant; closed system.\n2. Kc = [HI]² / ([H₂][I₂]).\n3. Shifts right (fewer moles of gas).\n4. Concentration = moles ÷ volume (dm³).\n5. No effect: speeds up both directions equally.\n6. Temperature.' }), 'Retrieval starter');

// ======================= 5 Kc EXPRESSIONS =======================
reg(D.contentSlide({
  title: 'Kc Expressions and Units',
  subtitle: 'Specification 5.1.2 (b)',
  tag: '5.1.2 (b)', caption: 'products on top, reactants underneath, each raised to its balancing number',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'aA + bB ⇌ cC + dD     Kc = [C]ᶜ[D]ᵈ / [A]ᵃ[B]ᵇ', { size: 13, h: 0.6 });
    table(s, 0.85, 2.45, 5.3, [2.4, 1.6, 1.3], ['Equilibrium', 'Kc', 'Units'], [
      ['H₂ + I₂ ⇌ 2HI', '[HI]² / [H₂][I₂]', kcUnits(0)],
      ['2SO₂ + O₂ ⇌ 2SO₃', '[SO₃]² / [SO₂]²[O₂]', kcUnits(-1)],
      ['N₂ + 3H₂ ⇌ 2NH₃', '[NH₃]² / [N₂][H₂]³', kcUnits(-2)],
      ['3Fe(s) + 4H₂O(g) ⇌ Fe₃O₄(s) + 4H₂(g)', '[H₂]⁴ / [H₂O]⁴', kcUnits(0)],
    ], { size: 10.5, rowH: 0.48 });
    cream(s, 0.85, 4.95, 5.3, 0.7, ['**Heterogeneous:** leave **solids** out of K.'], 11.5);
  },
  head: 'Key ideas',
  lines: [
    '**Homogeneous:** all species in the **same phase**. **Heterogeneous:** different phases.',
    'In heterogeneous equilibria, **solids** (and pure liquids) are **omitted**: their concentration is constant.',
    '**Units:** substitute mol dm⁻³ for each term and cancel.',
    'Kc uses **equilibrium** concentrations, never initial ones.',
  ],
  worked: { head: 'Worked example', q: 'Deduce the units of Kc for 2SO₂ + O₂ ⇌ 2SO₃.',
    steps: [['Substitute', '(mol dm⁻³)² ÷ [(mol dm⁻³)² × (mol dm⁻³)]'], ['Cancel', '1 ÷ mol dm⁻³'], ['Answer', kcUnits(-1)]], size: 11 },
  workedH: 1.75,
  qc: `Write Kc for ${EQ.CaCO3}, if possible. Explain.`,
  notes: 'QUICK CHECK ANSWER: no concentration terms: CaCO₃ and CaO are solids, and CO₂ is a gas; Kc = [CO₂] (mol dm⁻³), or better Kp = p(CO₂).\nSpec 5.1.2 (b). Units generated by a function of Δn and asserted.',
}), '5.1.2 (b) Kc expressions');

// ======================= 6 Kc FROM AMOUNTS =======================
reg(D.contentSlide({
  title: 'Calculating Kc from Equilibrium Amounts',
  subtitle: 'Specification 5.1.2 (c)',
  tag: '5.1.2 (c)', caption: 'esterification: 1.00 mol acid + 1.00 mol ethanol; 0.667 mol ester at equilibrium',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.ester, { size: 11, h: 0.5 });
    iceTable(s, 0.85, 2.35, 5.3, ES, [1.00, 1.00, 0, 0], esI, { size: 10, rowH: 0.42, dp: 3 });
    cream(s, 0.85, 4.25, 5.3, 1.4, [
      'Volume **cancels** (equal moles top and bottom).',
      `Kc = (${esI.eqm[2]} × ${esI.eqm[3]}) ÷ (${esI.eqm[0]} × ${esI.eqm[1]})`,
      `**Kc = ${p3(KcEs)}** (no units)`,
    ]);
  },
  head: 'Key ideas',
  lines: [
    'Use an **ICE table**: initial, change, equilibrium (in **moles**).',
    'The **change** row follows the **balancing numbers** (the mole ratio).',
    'Convert equilibrium moles to **concentrations** (÷ volume) unless the volumes cancel.',
    'Substitute into the Kc expression; give units.',
  ],
  worked: { head: 'Worked example', q: '0.667 mol ester forms. How much acid is left?',
    steps: [['Ratio', 'acid : ester = 1 : 1'], ['Used', '0.667 mol acid reacts'], ['Answer', `1.00 − 0.667 = ${esI.eqm[0]} mol`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does the volume not matter for this Kc?',
  notes: `QUICK CHECK ANSWER: there are two concentration terms on top and two underneath, so V cancels (Kc has no units).\nSpec 5.1.2 (c). ICE table computed from initial amounts and one equilibrium amount via the extent of reaction; Kc = ${p3(KcEs)} (asserted; ≈ 4 with exact 2/3).`,
}), '5.1.2 (c) Kc from amounts');

// ======================= 7 Kc WITH VOLUME =======================
reg(D.contentSlide({
  title: 'Kc Calculations Including Volume',
  subtitle: 'Specification 5.1.2 (c)',
  tag: '5.1.2 (c)', caption: `2.00 mol SO₂ + 1.00 mol O₂ in a ${VSO.toFixed(2)} dm³ vessel; 1.60 mol SO₃ at equilibrium`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.SO3, { size: 12, h: 0.5 });
    iceTable(s, 0.85, 2.3, 5.3, SO, [2.00, 1.00, 0], soI, { size: 10.5, rowH: 0.38, dp: 2 });
    table(s, 0.85, 3.9, 5.3, [1.2, 1.37, 1.37, 1.36], ['', 'SO₂', 'O₂', 'SO₃'], [['conc / mol dm⁻³', ...soC.map(v => v.toFixed(2))]], { size: 10.5, rowH: 0.36 });
    cream(s, 0.85, 4.75, 5.3, 0.9, [`Kc = ${soC[2].toFixed(2)}² ÷ (${soC[0].toFixed(2)}² × ${soC[1].toFixed(2)})`, `**Kc = ${p3(KcSO)} ${kcUnits(-1)}**`]);
  },
  head: 'Key ideas',
  lines: [
    'When the moles do **not** cancel, you **must** divide by the volume.',
    'Change: SO₃ **+1.60**, so SO₂ **−1.60** and O₂ **−0.80** (2 : 1 : 2).',
    'Concentration = moles ÷ **2.00 dm³**.',
    'Units: Δn = 2 − 3 = −1, so **dm³ mol⁻¹**.',
  ],
  worked: { head: 'Exam technique', q: 'What is the commonest mistake in Kc calculations?',
    steps: [['Mistake 1', 'using initial amounts'], ['Mistake 2', 'forgetting ÷ volume'], ['Fix', 'ICE table → concentrations → Kc']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the amount of O₂ that reacted.',
  notes: `QUICK CHECK ANSWER: 0.80 mol (half the SO₃ formed).\nSpec 5.1.2 (c). Equilibrium amounts computed from the extent (asserted non-negative); Kc = ${p3(KcSO)} ${kcUnits(-1)} asserted.`,
}), '5.1.2 (c) Kc with volume');

// ======================= 8 PRACTICE: Kc =======================
{
  const s = D.contentHeader('Practice: Kc Calculations', 'Specification 5.1.2 (c) • ICE table → concentrations → Kc with units', { tag: '5.1.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `0.50 mol H₂ and 0.50 mol I₂ are heated. At equilibrium there is 0.78 mol HI. Calculate Kc.`,
    [['Change', 'HI +0.78, so H₂ and I₂ each −0.39'], ['Equilibrium', `H₂ ${hiI.eqm[0]}, I₂ ${hiI.eqm[1]}, HI ${hiI.eqm[2]} mol`], ['Kc', `${hiI.eqm[2]}² ÷ (${hiI.eqm[0]} × ${hiI.eqm[1]})`], ['Answer', `Kc = ${p3(hiI.eqm[2] ** 2 / (hiI.eqm[0] * hiI.eqm[1]))} (no units)`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write Kc and its units for N₂ + 3H₂ ⇌ 2NH₃.',
    '**2** 2.00 mol PCl₅ is heated in a 4.00 dm³ flask. At equilibrium 1.20 mol PCl₅ remains. Calculate Kc for PCl₅ ⇌ PCl₃ + Cl₂.',
    '**3** Explain why Kc for H₂ + I₂ ⇌ 2HI has no units.',
    '**4** Write Kc for 3Fe(s) + 4H₂O(g) ⇌ Fe₃O₄(s) + 4H₂(g).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why are the H₂ and I₂ changes **half** the HI change?');
  const yt2 = ice([['PCl₅', -1], ['PCl₃', 1], ['Cl₂', 1]], [2.00, 0, 0], [0, 1.20]); const yc = yt2.eqm.map(n => n / 4.00); const ykc = yc[1] * yc[2] / yc[0];
  calc('YT2 Kc', +p3(ykc), 0.133);
  D.notes(s, `YOUR TURN ANSWERS: 1) Kc = [NH₃]² / ([N₂][H₂]³); ${kcUnits(-2)}. 2) PCl₃ and Cl₂ 0.80 mol each; concentrations ${yc.map(v => v.toFixed(2)).join(', ')} mol dm⁻³; Kc = ${yc[1].toFixed(2)}² ÷ ${yc[0].toFixed(2)} = ${p3(ykc)} mol dm⁻³. 3) Two concentration terms top and bottom: units cancel. 4) Kc = [H₂]⁴ / [H₂O]⁴ (solids omitted).\nQUICK CHECK: mole ratio H₂ : I₂ : HI = 1 : 1 : 2.\nAll values computed in the build script.`);
  reg(s, 'Practice: Kc');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.1.2 (b), (c) • Kc', [
  { q: 'Write the expression for Kc for N₂ + 3H₂ ⇌ 2NH₃ and give its units.', marks: 2, ms: `Kc = [NH₃]² / ([N₂][H₂]³) (1); ${kcUnits(-2)} (1).` },
  { q: '1.00 mol H₂ and 1.00 mol I₂ react. At equilibrium there is 1.56 mol HI. Calculate Kc.', marks: 3, ms: `H₂ and I₂: ${hiR.eqm[0]} mol each (1); Kc = ${hiR.eqm[2]}² ÷ ${hiR.eqm[0]}² (1); = ${p3(hiR.eqm[2] ** 2 / (hiR.eqm[0] * hiR.eqm[1]))} (1).` },
  { q: 'Explain why Kc for this reaction has no units.', marks: 1, ms: 'Concentration units cancel (equal numbers of terms top and bottom) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 PARTIAL PRESSURES =======================
reg(D.contentSlide({
  title: 'Mole Fractions and Partial Pressures',
  subtitle: 'Specification 5.1.2 (a)',
  tag: '5.1.2 (a)', caption: `${EQ.N2O4} at ${200} kPa: 0.60 mol N₂O₄ and 0.80 mol NO₂ at equilibrium`,
  draw: (s, p) => {
    table(s, 0.85, 1.6, 3.6, [1.0, 0.85, 0.85, 0.9], ['Gas', 'n / mol', 'x', 'p / kPa'],
      [...NO.names.map((nm, i) => [nm, [0.60, 0.80][i].toFixed(2), NO.x[i].toFixed(3), NO.p[i].toFixed(1)]), ['total', NO.tot.toFixed(2), '1.000', '200.0']], { size: 10.5, rowH: 0.42 });
    ppBar(s, 4.85, 1.95, 1.1, 2.9, 200, NO.names, NO.p, [C.blue, C.red], 'P = 200 kPa');
    cream(s, 0.85, 3.85, 3.6, 1.8, ['x(NO₂) = 0.80 ÷ 1.40', `= **${NO.x[1].toFixed(3)}**`, `p(NO₂) = ${NO.x[1].toFixed(3)} × 200`, `= **${NO.p[1].toFixed(1)} kPa**`]);
  },
  head: 'Key ideas',
  lines: [
    '**Mole fraction:** x(A) = moles of A ÷ **total** moles of gas.',
    'Mole fractions **add up to 1**.',
    '**Partial pressure:** p(A) = x(A) × **total pressure, P**.',
    'Partial pressures **add up to the total pressure**.',
  ],
  worked: { head: 'Worked example', q: 'Find p(N₂O₄) in the mixture.',
    steps: [['x', `0.60 ÷ 1.40 = ${NO.x[0].toFixed(3)}`], ['p', `${NO.x[0].toFixed(3)} × 200`], ['Answer', `${NO.p[0].toFixed(1)} kPa (check: total 200)`]], size: 11 },
  workedH: 1.75,
  qc: 'Air is about 21% O₂ by moles. What is p(O₂) at 100 kPa?',
  notes: `QUICK CHECK ANSWER: 0.21 × 100 = 21 kPa.\nSpec 5.1.2 (a). Mole fractions and partial pressures computed; sum asserted equal to P. Bar heights proportional to partial pressure.`,
}), '5.1.2 (a) Partial pressures');

// ======================= 11 Kp EXPRESSIONS =======================
reg(D.contentSlide({
  title: 'Kp Expressions and Units',
  subtitle: 'Specification 5.1.2 (b)',
  tag: '5.1.2 (b)', caption: 'Kp uses partial pressures of gases only',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'Kp = p(NO₂)² / p(N₂O₄)', { size: 15, h: 0.6 });
    table(s, 0.85, 2.45, 5.3, [2.4, 1.7, 1.2], ['Equilibrium', 'Kp', 'Units'], [
      ['N₂O₄ ⇌ 2NO₂', 'p(NO₂)² / p(N₂O₄)', kpUnits(1, 'kPa')],
      ['2SO₂ + O₂ ⇌ 2SO₃', 'p(SO₃)² / p(SO₂)² p(O₂)', kpUnits(-1, 'kPa')],
      ['N₂ + 3H₂ ⇌ 2NH₃', 'p(NH₃)² / p(N₂) p(H₂)³', kpUnits(-2, 'kPa')],
      ['CaCO₃(s) ⇌ CaO(s) + CO₂(g)', 'p(CO₂)', kpUnits(1, 'kPa')],
    ], { size: 10.5, rowH: 0.48 });
    cream(s, 0.85, 4.95, 5.3, 0.7, [`Using slide 10: Kp = ${NO.p[1].toFixed(1)}² ÷ ${NO.p[0].toFixed(1)} = **${p3(KpNO)} kPa**`], 11.5);
  },
  head: 'Key ideas',
  lines: [
    'Same shape as Kc, but with **partial pressures**, p, instead of concentrations.',
    'Only **gases** appear: solids and liquids are **omitted** (heterogeneous equilibria).',
    'Units: pressure units (kPa, MPa, atm) to the power **Δn(gas)**.',
    'Use **round** brackets p(…), not square brackets.',
  ],
  worked: { head: 'Worked example', q: 'Write Kp and units for CaCO₃(s) ⇌ CaO(s) + CO₂(g).',
    steps: [['Gases', 'only CO₂'], ['Kp', 'Kp = p(CO₂)'], ['Units', 'kPa']], size: 11 },
  workedH: 1.75,
  qc: 'Give the units of Kp for N₂ + 3H₂ ⇌ 2NH₃ with pressures in MPa.',
  notes: `QUICK CHECK ANSWER: ${kpUnits(-2, 'MPa')}.\nSpec 5.1.2 (b). Kp(N₂O₄) = ${p3(KpNO)} kPa computed from slide 10's partial pressures (asserted).`,
}), '5.1.2 (b) Kp expressions');

// ======================= 12 Kp CALCULATION =======================
reg(D.contentSlide({
  title: 'Calculating Kp from Equilibrium Amounts',
  subtitle: 'Specification 5.1.2 (c)',
  tag: '5.1.2 (c)', caption: '1.00 mol N₂ + 3.00 mol H₂ at 20.0 MPa; 0.40 mol NH₃ at equilibrium',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.Haber, { size: 12, h: 0.5 });
    table(s, 0.85, 2.3, 5.3, [1.3, 1.0, 1.0, 1.0, 1.0], ['', 'N₂', 'H₂', 'NH₃', 'total'], [
      ['initial / mol', '1.00', '3.00', '0', '4.00'],
      ['equilibrium / mol', ...HB.I.eqm.map(v => v.toFixed(2)), HB.P.tot.toFixed(2)],
      ['mole fraction', ...HB.P.x.map(v => v.toFixed(3)), '1.000'],
      ['p / MPa', ...HB.P.p.map(v => v.toFixed(2)), '20.00'],
    ], { size: 10.5, rowH: 0.4 });
    cream(s, 0.85, 4.45, 5.3, 1.2, [`Kp = ${HB.P.p[2].toFixed(2)}² ÷ (${HB.P.p[0].toFixed(2)} × ${HB.P.p[1].toFixed(2)}³)`, `**Kp = ${sci(KpHB)} ${kpUnits(-2, 'MPa')}**`]);
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** equilibrium moles (ICE: NH₃ +0.40, N₂ −0.20, H₂ −0.60).',
    '**Step 2:** **total** moles at equilibrium.',
    '**Step 3:** mole fractions, then **partial pressures** (× P).',
    '**Step 4:** substitute into Kp; work out units.',
  ],
  worked: { head: 'Exam technique', q: 'How do you check your partial pressures?',
    steps: [['Mole fractions', 'add to 1'], ['Pressures', `add to the total, 20.0 MPa`], ['Then', 'substitute into Kp']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the total number of moles at equilibrium less than at the start?',
  notes: `QUICK CHECK ANSWER: 4 mol of gas form 2 mol: each 0.20 mol N₂ that reacts reduces the total by 0.40 mol (4.00 → ${HB.P.tot.toFixed(2)}).\nSpec 5.1.2 (c). All values computed (unrounded in the calculation); Kp = ${sci(KpHB)} ${kpUnits(-2, 'MPa')} asserted.`,
}), '5.1.2 (c) Kp calculation');

// ======================= 13 PRACTICE: Kp =======================
{
  const s = D.contentHeader('Practice: Kp Calculations', 'Specification 5.1.2 (a)–(c) • moles → x → p → Kp', { tag: '5.1.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'An equilibrium mixture contains 0.40 mol SO₂, 0.20 mol O₂ and 1.60 mol SO₃ at 200 kPa. Calculate Kp.',
    [['Total', `${SP.tot.toFixed(2)} mol`], ['p', `SO₂ ${SP.p[0].toFixed(1)}, O₂ ${SP.p[1].toFixed(1)}, SO₃ ${SP.p[2].toFixed(1)} kPa`], ['Kp', `${SP.p[2].toFixed(1)}² ÷ (${SP.p[0].toFixed(1)}² × ${SP.p[1].toFixed(1)})`], ['Answer', `Kp = ${p3(KpSP)} ${kpUnits(-1, 'kPa')}`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** A mixture has 2.0 mol N₂, 6.0 mol H₂ and 2.0 mol NH₃ at 15 MPa. Calculate each partial pressure.',
    '**2** Use your answers to calculate Kp for the Haber process, with units.',
    '**3** Write Kp for C(s) + H₂O(g) ⇌ CO(g) + H₂(g) and give its units in kPa.',
    '**4** State the sum of the mole fractions in any mixture.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is C(s) left out of the Kp expression in question 3?');
  const yk = HW3.p[2] ** 2 / (HW3.p[0] * HW3.p[1] ** 3);
  calc('YT2 Kp', +p3(yk), 4.12e-3);
  D.notes(s, `YOUR TURN ANSWERS: 1) x = 0.2, 0.6, 0.2: p(N₂) = 3.0, p(H₂) = 9.0, p(NH₃) = 3.0 MPa. 2) Kp = 3.0² ÷ (3.0 × 9.0³) = ${sci(yk)} ${kpUnits(-2, 'MPa')}. 3) Kp = p(CO) p(H₂) / p(H₂O); kPa. 4) 1.\nQUICK CHECK: it is a solid; only gases appear in Kp.\nMy-turn Kp = ${p3(KpSP)} kPa⁻¹ asserted.`);
  reg(s, 'Practice: Kp');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.1.2 (a)–(c) • partial pressures and Kp', [
  { q: 'Define the term mole fraction.', marks: 1, ms: 'Moles of a gas ÷ total moles of gas in the mixture (1).' },
  { q: 'State how the partial pressure of a gas is calculated.', marks: 1, ms: 'Mole fraction × total pressure (1).' },
  { q: 'A mixture contains 0.25 mol O₂ and 0.75 mol N₂ at 100 kPa. Calculate p(O₂).', marks: 1, ms: '0.25 × 100 = 25 kPa (1).' },
  { q: 'Write the Kp expression for 2SO₂ + O₂ ⇌ 2SO₃ and give its units with pressures in kPa.', marks: 2, ms: `Kp = p(SO₃)² / (p(SO₂)² p(O₂)) (1); ${kpUnits(-1, 'kPa')} (1).` },
  { q: 'State what the partial pressures of the gases in a mixture add up to.', marks: 1, ms: 'The total pressure (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 TEMPERATURE AND K =======================
reg(D.contentSlide({
  title: 'Temperature Changes K',
  subtitle: 'Specification 5.1.2 (d)',
  tag: '5.1.2 (d)', caption: 'exothermic (red, Haber): K falls as T rises; endothermic (purple): K rises',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 400, xmax: 800, xstep: 100, ymin: -10, ymax: 8, ystep: 2, xlabel: 'temperature / K', ylabel: 'ln (K ÷ K at 500 K)', grid: true, yfmt: v => String(v) };
    axes(s, g);
    const E = [], N = []; for (let Tk = 400; Tk <= 800; Tk += 10) { E.push([Tk, EXO(Tk)]); N.push([Tk, ENDO(Tk)]); }
    plotLine(s, g, E, C.red, 2.25); plotLine(s, g, N, C.blue, 2.25);
    label(s, px(g, 640), py(g, EXO(640)) + 0.28, 1.6, '**exothermic**', { size: 10, h: 0.24, color: C.red, align: 'left' });
    label(s, px(g, 640), py(g, ENDO(640)) - 0.5, 1.6, '**endothermic**', { size: 10, h: 0.24, color: C.blue, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Only temperature** changes the value of K.',
    '**Exothermic** forward reaction: increasing T **decreases K**; equilibrium yield falls.',
    '**Endothermic** forward reaction: increasing T **increases K**; yield rises.',
    'The ratio of products to reactants then shifts to match the **new K**.',
  ],
  worked: { head: 'Exam technique', q: 'The Haber process is exothermic. Explain the effect of raising T on the yield of NH₃.',
    steps: [['K', 'Kp decreases'], ['Ratio', 'p(NH₃)² / p(N₂)p(H₂)³ must fall'], ['Answer', 'position shifts left: less NH₃']], size: 11 },
  workedH: 1.75,
  qc: 'For an endothermic reaction, what happens to K when the temperature is lowered?',
  notes: `QUICK CHECK ANSWER: K decreases.\nSpec 5.1.2 (d). Curves from the van 't Hoff relation ln K = −ΔH/RT + c with ΔH = −92 kJ mol⁻¹ (Haber) and +58 kJ mol⁻¹ (N₂O₄ ⇌ 2NO₂), relative to K at 500 K (monotonic trends asserted). The van 't Hoff equation is beyond the specification: used only to draw the graph.`,
}), '5.1.2 (d) Temperature');

// ======================= 16 POSITION AND K =======================
reg(D.contentSlide({
  title: 'How K Controls the Position of Equilibrium',
  subtitle: 'Specification 5.1.2 (d) and (e)',
  tag: '5.1.2 (e)', caption: `${EQ.N2O4}: doubling the total pressure from 200 to 400 kPa`,
  draw: (s, p) => {
    const mk = (a, P) => pp(['N₂O₄', 'NO₂'], [1 - a, 2 * a], P);
    const b1 = mk(0.40, 200), b2 = mk(a400, 400), jp = { names: b1.names, p: b1.p.map(v => 2 * v) };
    const Y0 = 1.8, H = 1.75, cols = [C.blue, C.red];
    [[1.0, b1, 'before (200 kPa)'], [2.6, jp, 'just after (400 kPa)'], [4.2, b2, 'new equilibrium']].forEach(([x, b, t]) => ppBar(s, x, Y0, 1.1, H, 400, b.names, b.p, cols, t));
    line(s, 0.9, Y0 + H, 5.4, Y0 + H, C.ink, 1);
    cream(s, 0.85, 3.85, 5.3, 1.8, [
      `Just after: Kp quotient = ${(2 * NO.p[1]).toFixed(1)}² ÷ ${(2 * NO.p[0]).toFixed(1)} = ${p3(Qdouble)}: **2 × Kp**`,
      `Quotient > Kp, so the position shifts **left** (fewer gas moles).`,
      `New equilibrium: x(NO₂) falls from ${xNO2(0.40).toFixed(3)} to **${xNO2(a400).toFixed(3)}**.`,
      `Kp is **unchanged**: ${p3(KpNO)} kPa.`,
    ], 11);
  },
  head: 'Key ideas',
  lines: [
    'Changing **concentration** or **pressure** does **not** change K (at constant T).',
    'It changes the **ratio** in the K expression, so it no longer equals K.',
    'The system shifts until the ratio **equals K again**.',
    'A **catalyst** does not change K: it speeds up forward and reverse reactions equally.',
  ],
  worked: { head: 'Exam technique', q: 'Explain, in terms of Kc, why adding SO₂ increases the amount of SO₃.',
    steps: [['Ratio', '[SO₃]² / [SO₂]²[O₂] becomes smaller than Kc'], ['Shift', 'SO₂ and O₂ react to form SO₃'], ['Answer', 'until the ratio equals Kc again']], size: 11 },
  workedH: 1.75,
  qc: 'Why does a catalyst not change K?',
  notes: `QUICK CHECK ANSWER: it increases the rates of the forward and reverse reactions equally; equilibrium is reached faster but the ratio at equilibrium is unchanged.\nSpec 5.1.2 (d)(e). With Kp = ${p3(KpNO)} kPa: degree of dissociation solved from Kp = 4α²P/(1 − α²): α = 0.400 at 200 kPa, ${a400.toFixed(3)} at 400 kPa (asserted); the quotient just after doubling P = 2 × Kp (asserted). Doubling [SO₂] makes Qc = ¼ Kc (asserted). Bars drawn to one scale (400 kPa = full height).`,
}), '5.1.2 (e) Position and K');

// ======================= 17 PRACTICE: CONDITIONS =======================
{
  const s = D.contentHeader('Practice: Conditions, K and Position', 'Specification 5.1.2 (d), (e) • does K change? then which way does the ratio move?', { tag: '5.1.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain, in terms of Kp, the effect of doubling the total pressure on the yield of NH₃ in the Haber process.',
    [['K', 'Kp unchanged (temperature constant)'], ['Ratio', 'every p doubles: p(NH₃)²/p(N₂)p(H₂)³ × 2²/2⁴ = × ¼'], ['Compare', 'ratio < Kp'], ['Shift', 'position moves right to raise the ratio'], ['Answer', 'yield of NH₃ increases']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** PCl₅ ⇌ PCl₃ + Cl₂ is endothermic. State and explain the effect of increasing temperature on Kp and on the amount of PCl₅.',
    '**2** Explain, in terms of Kc, the effect of adding more ethanol to the esterification equilibrium.',
    '**3** State the effect of a catalyst on Kc and on the time taken to reach equilibrium.',
    '**4** For H₂ + I₂ ⇌ 2HI, explain why pressure has no effect on the position.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name the **only** change that alters the value of K.');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Kp increases; position shifts right to match the larger Kp, so less PCl₅. 2) Ratio [ester][water]/[acid][ethanol] falls below Kc; more ester forms until the ratio equals Kc again (Kc unchanged). 3) No change to Kc; equilibrium reached faster. 4) Equal moles of gas on each side: doubling all pressures leaves the ratio unchanged (factors cancel).\nQUICK CHECK: temperature.\nHaber quotient factor 2^(2−4) = ¼ asserted in the build script.');
  reg(s, 'Practice: conditions');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.1.2 (d), (e) • conditions and K', [
  { q: 'A forward reaction is exothermic. State the effect of increasing temperature on K.', marks: 1, ms: 'K decreases (1).' },
  { q: 'Explain, in terms of Kc, how adding more of a reactant affects the position of equilibrium.', marks: 2, ms: 'Ratio in the Kc expression becomes smaller than Kc (1); position shifts right until the ratio equals Kc again (Kc unchanged) (1).' },
  { q: 'State the effect of a catalyst on the value of K.', marks: 1, ms: 'No effect (1).' },
  { q: 'For N₂O₄ ⇌ 2NO₂, state the effect of increasing pressure on Kp and on the position of equilibrium.', marks: 2, ms: 'Kp unchanged (1); position shifts left (fewer moles of gas) (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Kc', 'Equilibrium constant in concentrations.'],
  ['Kp', 'Equilibrium constant in partial pressures.'],
  ['Homogeneous', 'All species in the same phase.'],
  ['Heterogeneous', 'Species in different phases.'],
  ['Solids in K', 'Omitted: constant concentration.'],
  ['ICE table', 'Initial, change, equilibrium amounts.'],
  ['Equilibrium amount', 'Moles present at equilibrium.'],
  ['Concentration', 'Moles ÷ volume (dm³).'],
  ['Mole fraction, x', 'Moles of gas ÷ total moles.'],
  ['Partial pressure, p', 'x × total pressure.'],
  ['Total pressure', 'Sum of partial pressures.'],
  ['Units of K', 'From cancelling units; depend on Δn.'],
  ['Position of equilibrium', 'Relative amounts of reactants and products.'],
  ['Temperature', 'The only factor that changes K.'],
  ['Pressure / concentration', 'Change position, not K.'],
  ['Catalyst', 'No effect on K or position.'],
], { notes: 'Cover-and-recall. Always use equilibrium amounts, and check partial pressures add to P.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion(`0.500 mol of PCl₅ is heated in a sealed container: ${EQ.PCl5}. At equilibrium, 0.300 mol of PCl₅ remains and the total pressure is 250 kPa. The forward reaction is endothermic.`, [
  { l: 'a', q: 'Write the expression for Kp.', marks: 1, ms: 'Kp = p(PCl₃) p(Cl₂) / p(PCl₅) (1).' },
  { l: 'b', q: 'Calculate the equilibrium amounts and the mole fraction of each gas.', marks: 2, ms: `PCl₃ = Cl₂ = 0.200 mol; total ${FQP.tot.toFixed(3)} mol (1); x = ${FQP.x.map(v => v.toFixed(3)).join(', ')} (1).` },
  { l: 'c', q: 'Calculate the partial pressure of each gas.', marks: 2, ms: `p(PCl₅) = ${FQP.p[0].toFixed(1)} kPa (1); p(PCl₃) = p(Cl₂) = ${FQP.p[1].toFixed(1)} kPa (1).` },
  { l: 'd', q: 'Calculate Kp and give its units.', marks: 2, ms: `${FQP.p[1].toFixed(1)}² ÷ ${FQP.p[0].toFixed(1)} = ${p3(KpFQ)} (1); kPa (1).` },
  { l: 'e', q: 'State and explain the effect of increasing temperature on Kp and on the amount of PCl₅.', marks: 3, ms: 'Kp increases (1); forward reaction endothermic (1); position shifts right, so less PCl₅ (1).' },
  { l: 'f', q: 'Explain, in terms of Kp, the effect of increasing the total pressure on the amount of PCl₅.', marks: 3, ms: 'Kp unchanged (1); ratio p(PCl₃)p(Cl₂)/p(PCl₅) increases above Kp (more moles of gas on right) (1); position shifts left: more PCl₅ (1).' },
], 13, { subtitle: 'Specification 5.1.2 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the expression for Kc for 2NO₂(g) ⇌ N₂O₄(g) and give its units.', marks: 2, ms: `Kc = [N₂O₄] / [NO₂]² (1); ${kcUnits(-1)} (1).` },
  { n: '2', q: '2.00 mol ethanoic acid and 1.00 mol ethanol reach equilibrium with 0.845 mol ethyl ethanoate. Calculate Kc.', marks: 3, ms: `Acid ${esH.eqm[0]}, ethanol ${esH.eqm[1]}, ester and water ${esH.eqm[2]} mol (1); Kc = ${esH.eqm[2]}² ÷ (${esH.eqm[0]} × ${esH.eqm[1]}) (1); = ${p3((esH.eqm[2] * esH.eqm[3]) / (esH.eqm[0] * esH.eqm[1]))} (1).` },
  { n: '3', q: 'A mixture contains 2.0 mol N₂, 6.0 mol H₂ and 2.0 mol NH₃ at 15 MPa. Calculate the partial pressure of each gas.', marks: 3, ms: 'N₂ 3.0 MPa (1); H₂ 9.0 MPa (1); NH₃ 3.0 MPa (1).' },
  { n: '4', q: 'Explain why a catalyst is used in the Haber process even though it does not change Kp.', marks: 3, ms: 'Kp and position unchanged (1); forward and reverse rates increased equally (1); equilibrium reached faster / allows lower temperature, saving energy (1).' },
  { n: '5', q: '**Extended response.** The Haber process is exothermic. Explain, in terms of Kp, how temperature and pressure affect the equilibrium yield of ammonia, and why a compromise is used.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Temperature is the only factor that changes Kp; for an exothermic reaction, higher T decreases Kp.',
    'Lower Kp means a lower ratio p(NH₃)²/p(N₂)p(H₂)³: less NH₃ at equilibrium.',
    'Pressure does not change Kp; increasing P multiplies the ratio by ¼ for doubling, so ratio < Kp.',
    'Position shifts right to restore Kp: higher yield at higher pressure.',
    'Low temperature gives high yield but a slow rate; high pressure is costly and hazardous.',
    'Compromise: moderate temperature (~400–450 °C) with a catalyst and about 20 MPa.',
  ], 'Level 3 answers explain both effects in terms of Kp (changes or not) and link to rate and cost.');
}
D.homework('Answer every question. Use equilibrium amounts; give units.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.1.2_HowFar.pptx')).then(() => { console.log(SLIDES.join('\n')); });
