// build_5_1_3_B.js — OCR A Level Chemistry A (H432) 5.1.3 Acids, bases and buffers (part B):
// buffers (definition, action, preparation, pH calculations), the blood buffer; pH titration curves (PAG 11),
// equivalence point, half-neutralisation (pH = pKa), indicators and their choice.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_1_3_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, Mr, draw } = require('./alevel_common');

const DECK = {
  code: '5.1.3 B',
  title: 'Buffers and titration curves',
  subtitle: 'Buffer action and pH, the blood buffer, pH curves and choosing indicators',
  specRange: '5.1.3 (g)–(k)',
  paper: 'Papers 1 and 3',
  keywords: ['Buffer', 'Conjugate base', 'Blood pH', 'pH curve', 'Equivalence point', 'Indicator'],
};
const D = T.init(DECK);
const { line, label, box, axes, plotLine, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const f2 = v => (v + 1e-9).toFixed(2);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
function sci(v, sf = 3) { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); const m = v / Math.pow(10, e); const ms = (m * (1 + 1e-12)).toFixed(sf - 1); if (+ms >= 10) return sci(v * (1 + 1e-9), sf); return e === 0 ? ms : `${ms} × 10${sup(e)}`; }
const pH = h => -Math.log10(h), H = p => Math.pow(10, -p);
const KW = 1.00e-14, KE = 1.74e-5, pKE = -Math.log10(KE), KB = 1.8e-5;

// ======================= EQUATIONS =======================
eq('ethanoic', [[1, 'CH3COOH', 'aq']], [[1, 'H^+', 'aq'], [1, 'CH3COO^-', 'aq']], { rev: true });
eq('add acid', [[1, 'CH3COO^-', 'aq'], [1, 'H^+', 'aq']], [[1, 'CH3COOH', 'aq']]);
eq('add alkali', [[1, 'CH3COOH', 'aq'], [1, 'OH^-', 'aq']], [[1, 'CH3COO^-', 'aq'], [1, 'H2O', 'l']]);
eq('carbonic', [[1, 'H2CO3', 'aq']], [[1, 'H^+', 'aq'], [1, 'HCO3^-', 'aq']], { rev: true });
eq('CO2', [[1, 'CO2', 'aq'], [1, 'H2O', 'l']], [[1, 'H2CO3', 'aq']], { rev: true });
eq('partial', [[1, 'CH3COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'CH3COONa', 'aq'], [1, 'H2O', 'l']]);
eq('HCOOH NaOH', [[1, 'HCOOH', 'aq'], [1, 'OH^-', 'aq']], [[1, 'HCOO^-', 'aq'], [1, 'H2O', 'l']]);

// ======================= BUFFER CALCULATIONS (checked) =======================
const bufH = (Ka, nHA, nA) => Ka * nHA / nA;
calc('buffer 0.100/0.0500', +f2(pH(bufH(KE, 0.100, 0.0500))), 4.46);
// partial neutralisation: 200 cm³ 0.150 CH3COOH + 100 cm³ 0.100 NaOH
const PN = { nHA0: 0.200 * 0.150, nOH: 0.100 * 0.100 }; PN.nHA = PN.nHA0 - PN.nOH; PN.nA = PN.nOH;
calc('PN nHA', +PN.nHA.toFixed(4), 0.0200); calc('PN pH', +f2(pH(bufH(KE, PN.nHA, PN.nA))), 4.46);
// equal amounts: pH = pKa
calc('half pH', +f2(pH(bufH(KE, 0.0025, 0.0025))), 4.76);
// salt mass buffer: 2.05 g CH3COONa in 500 cm³ of 0.200 acid
mrCheckLocal('CH3COONa', 82.0);
function mrCheckLocal(f, v) { calc('Mr ' + f, +Mr(f).toFixed(1), v); }
const nSalt = 2.05 / 82.0; calc('n salt', nSalt, 0.0250);
calc('HW2 pH', +f2(pH(bufH(KE, 0.200 * 0.500, nSalt))), 4.16);
calc('R1 pH', +f2(pH(bufH(KE, 0.200, 0.100))), 4.46);
calc('HW3 pH', +f2(pH(bufH(KE, 0.0040 - 0.0010, 0.0010))), 4.28);
calc('YT ratio for pH 5.00', +p3(KE / H(5.00)), 1.74);
calc('YT pH 0.0500/0.150', +f2(pH(bufH(KE, 0.0500, 0.150))), 5.24);
// buffer graph: 1.00 mol dm⁻³ HCl added to 100 cm³ of water or of buffer (0.100/0.100)
const addW = v => (v === 0 ? 7 : pH(v * 1e-3 * 1.00 / ((100 + v) * 1e-3)));
const addB = v => pH(bufH(KE, 0.0100 + v * 1e-3, 0.0100 - v * 1e-3));
calc('buffer after 2 cm3', +f2(addB(2.00)), 4.58); calc('water after 2 cm3', +f2(addW(2.00)), 1.71);
// blood buffer
const pKb = 6.10;
const ratio = p => Math.pow(10, p - pKb);
calc('blood ratio 7.40', +ratio(7.40).toFixed(1), 20.0);
calc('blood ratio 7.35', +ratio(7.35).toFixed(1), 17.8); calc('blood ratio 7.45', +ratio(7.45).toFixed(1), 22.4);

// ======================= TITRATION SOLVER (checked) =======================
// charge balance [H⁺] + [BH⁺ or Na⁺] = [OH⁻] + [A⁻], solved by bisection on log[H⁺]
function mixpH(acid, base, Vb) {
  const Vt = acid.V + Vb, Ca = acid.c * acid.V / Vt, Cb = base.c * Vb / Vt;
  const KaBH = base.Kb ? KW / base.Kb : null;
  const f = h => { const A = acid.Ka ? Ca * acid.Ka / (acid.Ka + h) : Ca; const BH = KaBH ? Cb * h / (h + KaBH) : Cb; return h + BH - KW / h - A; };
  let lo = -15, hi = 1;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(Math.pow(10, m)) > 0) hi = m; else lo = m; }
  return -((lo + hi) / 2);
}
const HCl = { c: 0.100, V: 25.0 }, CH3 = { c: 0.100, V: 25.0, Ka: KE }, NaOH = { c: 0.100 }, NH3 = { c: 0.100, Kb: KB };
const CURVES = [
  { key: 'SA-SB', t: 'strong acid – strong base', a: HCl, b: NaOH, eg: 'HCl + NaOH' },
  { key: 'WA-SB', t: 'weak acid – strong base', a: CH3, b: NaOH, eg: 'CH₃COOH + NaOH' },
  { key: 'SA-WB', t: 'strong acid – weak base', a: HCl, b: NH3, eg: 'HCl + NH₃' },
  { key: 'WA-WB', t: 'weak acid – weak base', a: CH3, b: NH3, eg: 'CH₃COOH + NH₃' },
];
const VEQ = 25.0;
CURVES.forEach(cv => { cv.pts = []; for (let v = 0; v <= 50.0001; v += 0.25) cv.pts.push([v, mixpH(cv.a, cv.b, v)]); cv.lo = mixpH(cv.a, cv.b, VEQ - 0.5); cv.hi = mixpH(cv.a, cv.b, VEQ + 0.5); cv.eq = mixpH(cv.a, cv.b, VEQ); });
calc('SA-SB eq pH', +f2(CURVES[0].eq), 7.00);
assert(CURVES[1].eq > 8 && CURVES[1].eq < 9.5, 'WA-SB eq > 7'); assert(CURVES[2].eq < 6 && CURVES[2].eq > 4.5, 'SA-WB eq < 7');
calc('WA start pH', +f2(mixpH(CH3, NaOH, 0)), 2.88);
const halfPH = mixpH(CH3, NaOH, 12.5); assert(Math.abs(halfPH - pKE) < 0.03, 'half-equivalence pH ≈ pKa');
// indicators: range must lie inside the steep section (pH at Veq ± 0.50 cm³)
const IND = [['methyl orange', 3.1, 4.4, 'red → yellow', 'E4572E'], ['bromothymol blue', 6.0, 7.6, 'yellow → blue', '3A86A8'], ['phenolphthalein', 8.3, 10.0, 'colourless → pink', 'D63A8A']];
const fits = cv => IND.filter(([, a, b]) => a >= cv.lo && b <= cv.hi).map(i => i[0]);
assert.deepStrictEqual(fits(CURVES[0]), ['methyl orange', 'bromothymol blue', 'phenolphthalein']);
assert.deepStrictEqual(fits(CURVES[1]), ['phenolphthalein']);
assert.deepStrictEqual(fits(CURVES[2]), ['methyl orange']);
assert.deepStrictEqual(fits(CURVES[3]), []);
// full question: methanoic acid pKa 3.75
const KM = H(3.75), HCO = { c: 0.100, V: 25.0, Ka: KM };
calc('FQ start (approx)', +f2(pH(Math.sqrt(KM * 0.100))), 2.38);
calc('FQ 10 cm3', +f2(pH(bufH(KM, 0.0025 - 0.0010, 0.0010))), 3.57);
calc('FQ 30 cm3', +f2(pH(KW / (0.0005 / 0.055))), 11.96);
assert(Math.abs(mixpH(HCO, NaOH, 30.0) - 11.96) < 0.02);
calc('R2 Veq', 20.0 * 0.150 / 0.120, 25.0);
calc('R3 Ka', +p3(H(4.20)), 6.31e-5);
calc('YT Veq', 25.0 * 0.0800 / 0.100, 20.0);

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
const curveG = (x, y, w, h, o = {}) => ({ x, y, w, h, xmin: 0, xmax: 50, xstep: o.xstep || 10, ymin: 0, ymax: 14, ystep: o.ystep || 2, xlabel: o.xl === false ? '' : (o.xlabel || 'volume of base added / cm³'), ylabel: o.yl === false ? '' : 'pH', grid: o.grid !== false, yfmt: v => String(v) });
function band(s, g, lo, hi, col) { box(s, g.x, py(g, hi), g.w, py(g, lo) - py(g, hi), col, null); }

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Buffers and titration curves',
  titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements • PAG 11` },
    { icon: 'pH', text: 'How buffers work, buffer pH calculations, the blood buffer, pH curves and indicators' },
    { icon: '✓', text: 'Every buffer pH, titration curve and indicator choice is calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.1.3 Acids, bases and buffers, part B: buffer definition; action of a weak acid / conjugate base buffer (e.g. CH₃COOH/CH₃COO⁻) and roles of each component; formation of buffers from a weak acid and its salt, or by partial neutralisation of excess weak acid with a strong alkali; the H₂CO₃/HCO₃⁻ buffer controlling blood pH; calculating buffer pH from Ka and equilibrium concentrations; pH titration curves for combinations of strong and weak acids and bases (PAG 11); equivalence point; indicator choice and colour changes. Letters from memory: see SPEC_5_1_3_B.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.1.3 (g)', text: 'Define a **buffer** and explain how it **resists pH change**.' },
  { code: '5.1.3 (g)', text: 'Describe two ways to **make** an acidic buffer.' },
  { code: '5.1.3 (h)', text: 'Calculate the **pH of a buffer** from Ka and amounts.' },
  { code: '5.1.3 (g)', text: 'Explain how the **H₂CO₃ / HCO₃⁻** buffer controls **blood pH**.' },
  { code: '5.1.3 (i)', text: 'Sketch and interpret **pH titration curves**.' },
  { code: '5.1.3 (i)', text: 'Identify the **equivalence point** and its pH.' },
  { code: '5.1.3 (j)', text: 'Use the **half-equivalence** point to find **pKa**.' },
  { code: '5.1.3 (k)', text: 'Choose a suitable **indicator** for a titration.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.1.3 buffers and pH curves; letters (g)–(k) from memory. PAG 11: pH titration curves.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.1.3', [
  'Follows **5.1.3 A**: Ka, pKa, weak acids and Kw.',
  'Uses **le Chatelier** (3.2.3) to explain buffer action.',
  'Titration technique from **2.1.4**, now followed with a **pH meter** (PAG 11).',
  'Exam errors: buffer action without **equations**; indicator range not within the **vertical section**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '5.1.3 A • Ka', q: 'Write the Ka expression for CH₃COOH.' },
  { from: '5.1.3 A • pKa', q: 'Ka = 1.74 × 10⁻⁵ mol dm⁻³. Calculate pKa.' },
  { from: '5.1.3 A • weak acids', q: 'Give the conjugate base of ethanoic acid.' },
  { from: '3.2.3 • le Chatelier', q: 'What happens to an equilibrium when a product is removed?' },
  { from: '2.1.4 • titrations', q: 'What is the **equivalence point** of a titration?' },
  { from: '5.1.3 A • bases', q: 'Calculate the pH of 0.0100 mol dm⁻³ NaOH.' },
], { subtitle: 'Recall from 2.1.4, 3.2.3 and 5.1.3 A • 6 minutes • no notes', notes: `ANSWERS\n1. Ka = [H⁺][CH₃COO⁻] / [CH₃COOH].\n2. ${f2(pKE)}.\n3. CH₃COO⁻ (ethanoate).\n4. The position shifts to replace it (to the right).\n5. The point where the acid and base have reacted in the exact stoichiometric amounts.\n6. 12.00.` }), 'Retrieval starter');

// ======================= 5 WHAT IS A BUFFER =======================
reg(D.contentSlide({
  title: 'What Is a Buffer?',
  subtitle: 'Specification 5.1.3 (g)',
  tag: '5.1.3 (g)', caption: 'adding 1.00 mol dm⁻³ HCl to 100 cm³ of water (red) or of an ethanoic acid / ethanoate buffer (purple)',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 0, xmax: 2, xstep: 0.5, ymin: 0, ymax: 8, ystep: 1, xlabel: 'volume of 1.00 mol dm⁻³ HCl added / cm³', ylabel: 'pH', grid: true, fmt: v => v.toFixed(1), yfmt: v => String(v) };
    axes(s, g);
    const W = [[0, 7]], B = [];
    for (let v = 0.02; v <= 2.0001; v += 0.02) W.push([v, addW(v)]);
    for (let v = 0; v <= 2.0001; v += 0.05) B.push([v, addB(v)]);
    plotLine(s, g, W, C.red, 2.25); plotLine(s, g, B, C.blue, 2.25);
    label(s, px(g, 1.0), py(g, addB(1.0)) - 0.32, 1.8, `**buffer**: ${f2(addB(0))} → ${f2(addB(2))}`, { size: 10, h: 0.24, color: C.blue, align: 'left' });
    label(s, px(g, 1.0), py(g, addW(1.0)) - 0.32, 1.8, `**water**: 7.00 → ${f2(addW(2))}`, { size: 10, h: 0.24, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'A **buffer** is a system that **minimises** pH changes when **small amounts** of acid or alkali are added.',
    'A buffer does **not** keep the pH exactly constant.',
    'An acidic buffer = a **weak acid** + its **conjugate base** (e.g. CH₃COOH / CH₃COO⁻).',
    'Both must be present in **large amounts** compared with what is added.',
  ],
  worked: { head: 'Exam technique', q: 'Define a buffer solution.',
    steps: [['Key word 1', 'minimises / resists pH change'], ['Key word 2', 'small amounts of acid or alkali'], ['Avoid', '"keeps pH constant"']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the buffer fail if a **large** amount of HCl is added?',
  notes: `QUICK CHECK ANSWER: the conjugate base (CH₃COO⁻) is used up, so no reservoir remains to remove H⁺.\nSpec 5.1.3 (g). Buffer: 100 cm³ of 0.100 mol dm⁻³ CH₃COOH / 0.100 mol dm⁻³ CH₃COO⁻; pH from [H⁺] = Ka[HA]/[A⁻] after each addition (${f2(addB(0))} → ${f2(addB(2))}). Water: pH from [H⁺] = n(HCl)/V (7.00 → ${f2(addW(2))}). Values asserted.`,
}), '5.1.3 (g) Buffers');

// ======================= 6 HOW A BUFFER WORKS =======================
reg(D.contentSlide({
  title: 'How a Buffer Works',
  subtitle: 'Specification 5.1.3 (g)',
  tag: '5.1.3 (g)', caption: 'CH₃COOH is the reservoir that removes OH⁻; CH₃COO⁻ is the reservoir that removes H⁺',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.ethanoic, { size: 12.5, h: 0.55 });
    label(s, 0.85, 2.15, 2.6, 'large amount (weak acid)', { size: 9.5, h: 0.24, color: C.grey });
    label(s, 3.55, 2.15, 2.6, 'large amount (from the salt)', { size: 9.5, h: 0.24, color: C.grey });
    [['Add acid (H⁺)', 'FDECEA', [EQ['add acid'], 'Equilibrium shifts **left**; H⁺ removed.']], ['Add alkali (OH⁻)', 'E3F2FD', [EQ['add alkali'], 'Or: H⁺ + OH⁻ → H₂O, then CH₃COOH dissociates (shifts **right**).']]].forEach(([h, col, t], i) => {
      const y = 2.6 + i * 1.5;
      box(s, 0.85, y, 5.3, 1.35, col, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 1.0, y + 0.05, 5.0, `**${h}**`, { size: 11.5, h: 0.3, align: 'left' });
      label(s, 1.0, y + 0.38, 5.0, `**${t[0]}**`, { size: 11, h: 0.4, align: 'left' });
      label(s, 1.0, y + 0.8, 5.0, t[1], { size: 10.5, h: 0.45, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'The **weak acid** (CH₃COOH) and its **conjugate base** (CH₃COO⁻) are both present in large amounts.',
    'Added **H⁺** reacts with **CH₃COO⁻**: equilibrium shifts left.',
    'Added **OH⁻** reacts with **H⁺** (or CH₃COOH); more CH₃COOH dissociates: shifts right.',
    'The ratio [HA]/[A⁻] changes only **slightly**, so pH changes only slightly.',
  ],
  worked: { head: 'Exam technique', q: 'Explain how the buffer removes added alkali.',
    steps: [['Reacts', 'OH⁻ + H⁺ → H₂O'], ['Shift', 'CH₃COOH ⇌ H⁺ + CH₃COO⁻ shifts right'], ['Answer', 'H⁺ restored; pH almost unchanged']], size: 11 },
  workedH: 1.75,
  qc: 'Which component of the buffer removes **added acid**?',
  notes: 'QUICK CHECK ANSWER: the conjugate base, CH₃COO⁻ (from sodium ethanoate).\nSpec 5.1.3 (g): roles of the weak acid and conjugate base components. Equations balanced by eq().',
}), '5.1.3 (g) Buffer action');

// ======================= 7 BUFFER pH =======================
reg(D.contentSlide({
  title: 'Calculating the pH of a Buffer',
  subtitle: 'Specification 5.1.3 (h)',
  tag: '5.1.3 (h)', caption: 'buffer: 0.100 mol dm⁻³ CH₃COOH and 0.0500 mol dm⁻³ CH₃COONa (Ka = 1.74 × 10⁻⁵)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, '[H⁺] = Ka × [HA] / [A⁻]', { size: 16, h: 0.6 });
    [['1', 'Rearrange Ka', 'Ka = [H⁺][A⁻] / [HA]'], ['2', 'Substitute', '1.74 × 10⁻⁵ × 0.100 / 0.0500'], ['3', '[H⁺]', `= ${sci(bufH(KE, 0.100, 0.0500))} mol dm⁻³`], ['4', 'pH', `= **${f2(pH(bufH(KE, 0.100, 0.0500)))}**`]].forEach(([n, a, b], i) => {
      const y = 2.45 + i * 0.72;
      box(s, 0.85, y, 0.5, 0.55, C.blue, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
      label(s, 0.85, y, 0.5, `**${n}**`, { size: 13, h: 0.55, color: C.white });
      label(s, 1.5, y, 1.6, `**${a}**`, { size: 11, h: 0.55, align: 'left' });
      label(s, 3.0, y, 3.1, b, { size: 11, h: 0.55, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'In a buffer, **[A⁻] ≈ [salt]** and **[HA] ≈ [acid]** (dissociation is suppressed).',
    '**[H⁺] = Ka × [HA] / [A⁻]**, then pH = −log[H⁺].',
    'Only the **ratio** matters, so you can use **moles** instead of concentrations.',
    'When **[HA] = [A⁻]**, **pH = pKa**.',
  ],
  worked: { head: 'Worked example', q: 'Find the pH when [CH₃COOH] = [CH₃COO⁻].',
    steps: [['Ratio', '[HA] / [A⁻] = 1'], ['[H⁺]', '= Ka'], ['Answer', `pH = pKa = ${f2(pKE)}`]], size: 11 },
  workedH: 1.75,
  qc: 'How does the buffer pH change if the [HA] / [A⁻] ratio is **doubled**?',
  notes: `QUICK CHECK ANSWER: [H⁺] doubles, so pH falls by log 2 = 0.30.\nSpec 5.1.3 (h). pH ${f2(pH(bufH(KE, 0.100, 0.0500)))} asserted.`,
}), '5.1.3 (h) Buffer pH');

// ======================= 8 MAKING BUFFERS =======================
reg(D.contentSlide({
  title: 'Making a Buffer by Partial Neutralisation',
  subtitle: 'Specification 5.1.3 (g) and (h)',
  tag: '5.1.3 (h)', caption: '200 cm³ of 0.150 mol dm⁻³ CH₃COOH mixed with 100 cm³ of 0.100 mol dm⁻³ NaOH',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.partial, { size: 11.5, h: 0.5 });
    table(s, 0.85, 2.3, 5.3, [1.5, 1.3, 1.25, 1.25], ['amount / mol', 'CH₃COOH', 'NaOH', 'CH₃COO⁻'], [
      ['start', PN.nHA0.toFixed(4), PN.nOH.toFixed(4), '0'],
      ['change', `−${PN.nOH.toFixed(4)}`, `−${PN.nOH.toFixed(4)}`, `+${PN.nOH.toFixed(4)}`],
      ['after', PN.nHA.toFixed(4), '0', PN.nA.toFixed(4)],
    ], { size: 11, rowH: 0.42 });
    cream(s, 0.85, 4.15, 5.3, 1.5, [`[H⁺] = 1.74 × 10⁻⁵ × ${PN.nHA.toFixed(4)} / ${PN.nA.toFixed(4)}`, `= ${sci(bufH(KE, PN.nHA, PN.nA))} mol dm⁻³`, `**pH = ${f2(pH(bufH(KE, PN.nHA, PN.nA)))}**  (volume cancels)`]);
  },
  head: 'Key ideas',
  lines: [
    '**Method 1:** weak acid + a **salt** of the weak acid (e.g. CH₃COOH + CH₃COONa).',
    '**Method 2:** **excess** weak acid + a **strong alkali**: some acid is converted to its conjugate base.',
    'All the alkali reacts; the acid left over and the salt formed make the buffer.',
    'Use **moles after reaction** in [H⁺] = Ka[HA]/[A⁻].',
  ],
  worked: { head: 'Worked example', q: '2.05 g CH₃COONa is dissolved in 500 cm³ of 0.200 mol dm⁻³ CH₃COOH. Find the pH.',
    steps: [['n(A⁻)', `2.05 ÷ 82.0 = ${nSalt.toFixed(4)} mol`], ['n(HA)', '0.200 × 0.500 = 0.100 mol'], ['Answer', `[H⁺] = ${sci(bufH(KE, 0.100, nSalt))}; pH ${f2(pH(bufH(KE, 0.100, nSalt)))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Why must the weak acid be in **excess**?',
  notes: `QUICK CHECK ANSWER: some weak acid must remain unreacted; if all of it reacted there would be no HA to remove added alkali.\nSpec 5.1.3 (g)(h). Amounts computed and asserted; Mr(CH₃COONa) = ${Mr('CH3COONa').toFixed(1)} asserted.`,
}), '5.1.3 (h) Partial neutralisation');

// ======================= 9 PRACTICE: BUFFERS =======================
{
  const s = D.contentHeader('Practice: Buffer Calculations', 'Specification 5.1.3 (g), (h) • moles of HA and A⁻ → [H⁺] = Ka[HA]/[A⁻]', { tag: '5.1.3 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '40.0 cm³ of 0.100 mol dm⁻³ CH₃COOH is mixed with 10.0 cm³ of 0.100 mol dm⁻³ NaOH. Calculate the pH.',
    [['n(HA) start', '0.00400 mol'], ['n(OH⁻)', '0.00100 mol: all reacts'], ['After', 'HA 0.00300 mol; A⁻ 0.00100 mol'], ['[H⁺]', `1.74 × 10⁻⁵ × 3 = ${sci(bufH(KE, 0.0030, 0.0010))}`], ['Answer', `pH = ${f2(pH(bufH(KE, 0.0030, 0.0010)))}`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate the pH of a buffer that is 0.0500 mol dm⁻³ CH₃COOH and 0.150 mol dm⁻³ CH₃COONa.',
    '**2** What ratio [CH₃COOH] / [CH₃COO⁻] gives a buffer of pH 5.00?',
    '**3** Explain why a mixture of HCl and NaCl is **not** a buffer.',
    '**4** Write the equation for the reaction that removes added H⁺ in an ethanoate buffer.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why can **moles** be used instead of concentrations in a buffer calculation?');
  D.notes(s, `YOUR TURN ANSWERS: 1) [H⁺] = 1.74 × 10⁻⁵ × 0.0500/0.150 = ${sci(bufH(KE, 0.0500, 0.150))}; pH ${f2(pH(bufH(KE, 0.0500, 0.150)))}. 2) [H⁺] = 1.00 × 10⁻⁵, so ratio = 1.00 × 10⁻⁵ ÷ 1.74 × 10⁻⁵ = ${p3(H(5.00) / KE)} (A⁻ : HA = ${p3(KE / H(5.00))} : 1). 3) HCl is a strong acid, so Cl⁻ does not accept H⁺: there is no equilibrium reservoir. 4) ${EQ['add acid']}.\nQUICK CHECK: both are in the same volume, so V cancels in the ratio.`);
  reg(s, 'Practice: buffers');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.1.3 (g), (h) • buffers', [
  { q: 'Define the term buffer solution.', marks: 1, ms: 'A system that minimises pH change on addition of small amounts of acid or alkali (1).' },
  { q: 'Explain how an ethanoic acid / sodium ethanoate buffer minimises the pH change when a small amount of acid is added.', marks: 2, ms: 'H⁺ reacts with CH₃COO⁻ to form CH₃COOH (1); equilibrium CH₃COOH ⇌ H⁺ + CH₃COO⁻ shifts left (1).' },
  { q: 'Calculate the pH of a buffer containing 0.200 mol dm⁻³ CH₃COOH and 0.100 mol dm⁻³ CH₃COONa (Ka = 1.74 × 10⁻⁵ mol dm⁻³).', marks: 3, ms: `[H⁺] = 1.74 × 10⁻⁵ × 0.200/0.100 (1); = ${sci(bufH(KE, 0.200, 0.100))} (1); pH = ${f2(pH(bufH(KE, 0.200, 0.100)))} (1).` },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 BLOOD BUFFER =======================
reg(D.contentSlide({
  title: 'The Blood Buffer',
  subtitle: 'Specification 5.1.3 (g)',
  tag: '5.1.3 (g)', caption: `at pH 7.40 the ratio [HCO₃⁻] : [H₂CO₃] is about ${ratio(7.40).toFixed(0)} : 1 (pKa ≈ ${pKb.toFixed(2)})`,
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.carbonic, { size: 13, h: 0.5 });
    const u = 0.17;
    box(s, 1.2, 2.45, u, 0.5, C.red, null); label(s, 0.85, 3.0, 1.2, '**H₂CO₃**  1', { size: 10, h: 0.26, align: 'left' });
    box(s, 2.2, 2.45, u * ratio(7.40), 0.5, C.blue, null); label(s, 2.2, 3.0, 3.0, `**HCO₃⁻**  ${ratio(7.40).toFixed(0)}`, { size: 10, h: 0.26, align: 'left' });
    table(s, 0.85, 3.45, 5.3, [1.8, 1.75, 1.75], ['blood pH', '[HCO₃⁻] : [H₂CO₃]', 'state'], [['7.35', `${ratio(7.35).toFixed(1)} : 1`, 'lower limit'], ['7.40', `${ratio(7.40).toFixed(1)} : 1`, 'normal'], ['7.45', `${ratio(7.45).toFixed(1)} : 1`, 'upper limit']], { size: 11, rowH: 0.38 });
    cream(s, 0.85, 5.05, 5.3, 0.6, [`H₂CO₃ ⇌ CO₂ + H₂O: excess CO₂ is **breathed out**.`], 11);
  },
  head: 'Key ideas',
  lines: [
    'Blood pH is kept between **7.35 and 7.45** by the **carbonic acid–hydrogencarbonate** buffer.',
    '**Excess H⁺:** H⁺ + HCO₃⁻ → H₂CO₃; equilibrium shifts **left**.',
    '**Excess OH⁻:** H⁺ + OH⁻ → H₂O; H₂CO₃ dissociates, shifting **right**.',
    'The extra H₂CO₃ is converted to **CO₂**, which is removed by the **lungs**.',
  ],
  worked: { head: 'Worked example', q: `Use pKa = ${pKb.toFixed(2)} to find the [HCO₃⁻] : [H₂CO₃] ratio at pH 7.40.`,
    steps: [['[H⁺]', `10⁻⁷·⁴⁰ = ${sci(H(7.40))}`], ['Ratio', `Ka ÷ [H⁺] = 10^(7.40 − ${pKb.toFixed(2)})`], ['Answer', `${ratio(7.40).toFixed(0)} : 1`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does the body need **far more** HCO₃⁻ than H₂CO₃?',
  notes: `QUICK CHECK ANSWER: metabolism produces more acids than bases, so more HCO₃⁻ is needed to remove H⁺; the H₂CO₃ formed is removed as CO₂.\nSpec 5.1.3 (g). pKa 6.10 is the effective value for the CO₂/HCO₃⁻ system in blood (an assumption stated on the slide); ratios computed and asserted (${ratio(7.35).toFixed(1)}, ${ratio(7.40).toFixed(1)}, ${ratio(7.45).toFixed(1)}). Bar lengths proportional.`,
}), '5.1.3 (g) Blood buffer');

// ======================= 12 pH CURVE: STRONG–STRONG =======================
reg(D.contentSlide({
  title: 'pH Titration Curves',
  subtitle: 'Specification 5.1.3 (i) • PAG 11',
  tag: '5.1.3 (i)', pag: 11, caption: '25.0 cm³ of 0.100 mol dm⁻³ HCl titrated with 0.100 mol dm⁻³ NaOH',
  draw: (s, p) => {
    const g = curveG(1.5, 1.55, 4.55, 3.5);
    axes(s, g);
    plotLine(s, g, CURVES[0].pts, C.blue, 2.25);
    line(s, px(g, VEQ), py(g, 0), px(g, VEQ), py(g, 14), C.red, 1, { dash: 'dash' });
    label(s, px(g, VEQ) + 0.05, py(g, 7) - 0.12, 1.9, `equivalence: ${VEQ.toFixed(1)} cm³, pH ${f2(CURVES[0].eq)}`, { size: 9.5, h: 0.24, color: C.red, align: 'left' });
    label(s, px(g, 2), py(g, CURVES[0].pts[0][1]) - 0.3, 1.6, `start pH ${f2(CURVES[0].pts[0][1])}`, { size: 9.5, h: 0.24, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Measure pH with a **calibrated pH meter** (buffers of known pH) as base is added.',
    'Add in **small portions**, especially near the end point; swirl and record each pH.',
    'The **equivalence point** is in the middle of the **vertical section**.',
    'Strong acid + strong base: vertical section about **pH 3 to 11**; equivalence at **pH 7**.',
  ],
  worked: { head: 'Exam technique', q: 'How is the equivalence volume found from a pH curve?',
    steps: [['Find', 'the steep (vertical) section'], ['Read', 'volume at its midpoint'], ['Answer', `here ${VEQ.toFixed(1)} cm³`]], size: 11 },
  workedH: 1.75,
  qc: 'Why are smaller additions made near the equivalence point?',
  notes: `QUICK CHECK ANSWER: the pH changes very rapidly there, so small additions locate the vertical section accurately.\nSpec 5.1.3 (i), PAG 11. Curve calculated by solving the charge balance [H⁺] + [Na⁺] = [OH⁻] + [Cl⁻] at each volume (bisection); equivalence pH ${f2(CURVES[0].eq)} asserted.`,
}), '5.1.3 (i) pH curves');

// ======================= 13 FOUR CURVES =======================
reg(D.contentSlide({
  title: 'The Four Types of pH Curve',
  subtitle: 'Specification 5.1.3 (i)',
  tag: '5.1.3 (i)', caption: '25.0 cm³ of 0.100 mol dm⁻³ acid with 0.100 mol dm⁻³ base; dashed line at the equivalence point',
  draw: (s, p) => {
    CURVES.forEach((cv, i) => {
      const x = 1.2 + (i % 2) * 2.6, y = 1.8 + Math.floor(i / 2) * 2.0;
      const g = curveG(x, y, 2.05, 1.35, { xl: false, yl: false, grid: false, xstep: 25, ystep: 7 });
      axes(s, g);
      plotLine(s, g, cv.pts, C.blue, 1.75);
      line(s, px(g, VEQ), py(g, 0), px(g, VEQ), py(g, 14), C.red, 0.75, { dash: 'dash' });
      label(s, x - 0.3, y - 0.3, 2.65, `**${cv.t}**`, { size: 9.5, h: 0.24 });
      label(s, px(g, VEQ) + 0.03, py(g, cv.eq) - 0.1, 1.0, `pH ${cv.eq.toFixed(1)}`, { size: 8.5, h: 0.2, color: C.red, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Strong–strong:** long vertical section (≈3–11); equivalence pH **7**.',
    '**Weak acid–strong base:** starts higher; vertical section ≈7–11; equivalence pH **> 7**.',
    '**Strong acid–weak base:** vertical section ≈3–7; equivalence pH **< 7**.',
    '**Weak–weak:** **no** clear vertical section.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the equivalence pH above 7 for ethanoic acid + NaOH?',
    steps: [['Product', 'CH₃COO⁻ (conjugate base)'], ['Reaction', 'CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻'], ['Answer', 'OH⁻ produced: solution slightly alkaline']], size: 11 },
  workedH: 1.75,
  qc: 'Which curve starts at the **lowest** pH, and why?',
  notes: `QUICK CHECK ANSWER: the strong acid curves (start pH ${f2(CURVES[0].pts[0][1])}): HCl fully dissociates, giving the highest [H⁺].\nSpec 5.1.3 (i). All four curves solved from the charge balance (Ka(CH₃COOH) = 1.74 × 10⁻⁵, Kb(NH₃) = 1.8 × 10⁻⁵); equivalence pH: ${CURVES.map(c => `${c.key} ${f2(c.eq)}`).join(', ')}. Ranges asserted.`,
}), '5.1.3 (i) Four curves');

// ======================= 14 PRACTICE: CURVES =======================
{
  const s = D.contentHeader('Practice: Interpreting pH Curves', 'Specification 5.1.3 (i) • starting pH, vertical section, equivalence pH', { tag: '5.1.3 (i)', pag: 11 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '25.0 cm³ of 0.0800 mol dm⁻³ HCl is titrated with 0.100 mol dm⁻³ NaOH. Find the equivalence volume and describe the curve.',
    [['n(HCl)', '0.0250 × 0.0800 = 0.00200 mol'], ['V(NaOH)', `0.00200 ÷ 0.100 = ${(25.0 * 0.0800 / 0.100).toFixed(1)} cm³`], ['Start', `pH = −log 0.0800 = ${f2(pH(0.0800))}`], ['Answer', 'vertical section ≈ 3–11 at 20.0 cm³; pH 7 at equivalence']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Sketch the pH curve for adding NaOH to ethanoic acid. Label the starting pH and the equivalence point.',
    '**2** State whether the equivalence pH is above, below or equal to 7 for HCl + NH₃. Explain.',
    '**3** 20.0 cm³ of 0.150 mol dm⁻³ HCl is titrated with 0.120 mol dm⁻³ NaOH. Calculate the equivalence volume.',
    '**4** Why is a weak–weak titration not followed with an indicator?',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Where is the **equivalence point** on a pH curve?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Start ≈ ${f2(CURVES[1].pts[0][1])}; gentle rise (buffer region); vertical ≈ 7–11 at 25.0 cm³; equivalence pH ≈ ${f2(CURVES[1].eq)}. 2) Below 7: NH₄⁺ is a weak acid (NH₄⁺ ⇌ NH₃ + H⁺); computed ${f2(CURVES[2].eq)}. 3) 25.0 cm³. 4) No vertical section: the pH changes gradually, so no sharp colour change.\nQUICK CHECK: at the midpoint of the vertical section.`);
  reg(s, 'Practice: curves');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.1.3 (g), (i) • blood buffer and pH curves', [
  { q: 'Name the two components of the buffer that controls blood pH.', marks: 1, ms: 'H₂CO₃ (carbonic acid) and HCO₃⁻ (hydrogencarbonate) (1).' },
  { q: 'Explain how the blood buffer removes excess H⁺.', marks: 2, ms: 'H⁺ + HCO₃⁻ → H₂CO₃ (1); H₂CO₃ → CO₂ + H₂O; CO₂ exhaled (1).' },
  { q: '20.0 cm³ of 0.150 mol dm⁻³ HCl is titrated with 0.120 mol dm⁻³ NaOH. Calculate the volume of NaOH at the equivalence point.', marks: 2, ms: 'n(HCl) = 0.00300 mol (1); V = 0.00300 ÷ 0.120 = 25.0 cm³ (1).' },
  { q: 'State whether the equivalence pH is above, below or equal to 7 for a weak acid titrated with a strong base.', marks: 1, ms: 'Above 7 (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 WEAK ACID CURVE IN DETAIL =======================
reg(D.contentSlide({
  title: 'Finding pKa from a pH Curve',
  subtitle: 'Specification 5.1.3 (j)',
  tag: '5.1.3 (j)', pag: 11, caption: '25.0 cm³ of 0.100 mol dm⁻³ CH₃COOH titrated with 0.100 mol dm⁻³ NaOH',
  draw: (s, p) => {
    const g = curveG(1.5, 1.55, 4.55, 3.5);
    axes(s, g);
    band(s, g, pKE - 1, pKE + 1, 'EDE6F7');
    plotLine(s, g, CURVES[1].pts, C.blue, 2.25);
    line(s, px(g, 12.5), py(g, 0), px(g, 12.5), py(g, halfPH), C.green, 1.25, { dash: 'dash' });
    line(s, px(g, 0), py(g, halfPH), px(g, 12.5), py(g, halfPH), C.green, 1.25, { dash: 'dash' });
    line(s, px(g, VEQ), py(g, 0), px(g, VEQ), py(g, 14), C.red, 1, { dash: 'dash' });
    label(s, px(g, 0.5), py(g, pKE + 1) - 0.05, 1.5, 'buffer region', { size: 9, h: 0.22, color: C.grey, align: 'left' });
    label(s, px(g, 0.6), py(g, 2.4), 1.05, `half-equivalence\npH = pKa = ${halfPH.toFixed(2)}`, { size: 9, h: 0.42, color: C.green, align: 'left' });
    label(s, px(g, VEQ) + 0.05, py(g, CURVES[1].eq) + 0.02, 1.9, `equivalence: pH ${f2(CURVES[1].eq)}`, { size: 9.5, h: 0.24, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Before equivalence, the flask contains CH₃COOH **and** CH₃COO⁻: a **buffer region**.',
    'At **half-equivalence** (half the acid neutralised), **[HA] = [A⁻]**.',
    'So **[H⁺] = Ka** and **pH = pKa**.',
    'Read pKa from the curve at **half** the equivalence volume.',
  ],
  worked: { head: 'Worked example', q: 'From the curve, find Ka for ethanoic acid.',
    steps: [['Half-eq.', '12.5 cm³'], ['pH there', `${halfPH.toFixed(2)} = pKa`], ['Answer', `Ka = 10^−${halfPH.toFixed(2)} = ${sci(H(halfPH))} mol dm⁻³`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does the curve rise only **slowly** between 5 and 20 cm³?',
  notes: `QUICK CHECK ANSWER: the mixture is a buffer (CH₃COOH and CH₃COO⁻ both present), so added OH⁻ is removed.\nSpec 5.1.3 (j). Curve solved exactly from the charge balance; half-equivalence pH ${halfPH.toFixed(3)} asserted within 0.03 of pKa ${pKE.toFixed(3)} (the tiny difference comes from the acid's own dissociation). Shaded band = pKa ± 1.`,
}), '5.1.3 (j) pKa from curve');

// ======================= 17 INDICATORS =======================
reg(D.contentSlide({
  title: 'Choosing an Indicator',
  subtitle: 'Specification 5.1.3 (k)',
  tag: '5.1.3 (k)', caption: 'weak acid – strong base: only phenolphthalein changes within the vertical section',
  draw: (s, p) => {
    const g = curveG(1.5, 1.55, 3.2, 2.55);
    axes(s, g);
    const cv = CURVES[1];
    IND.forEach(([n, a, b, , col]) => band(s, g, a, b, col === 'D63A8A' ? 'F7D6E6' : col === '3A86A8' ? 'D6E8F0' : 'FBDDD4'));
    plotLine(s, g, cv.pts, C.blue, 2.25);
    line(s, px(g, VEQ), py(g, 0), px(g, VEQ), py(g, 14), C.red, 1, { dash: 'dash' });
    IND.forEach(([n, a, b, , col]) => label(s, g.x + g.w + 0.08, py(g, (a + b) / 2) - 0.12, 1.3, `**${n}**`, { size: 8.5, h: 0.24, color: col, align: 'left' }));
    table(s, 0.85, 4.8, 5.3, [1.9, 1.3, 2.1], ['Indicator', 'pH range', 'colour (acid → alkali)'], IND.map(([n, a, b, c]) => [n, `${a.toFixed(1)}–${b.toFixed(1)}`, c]), { size: 9.5, rowH: 0.21 });
  },
  head: 'Key ideas',
  lines: [
    'An indicator is a **weak acid**, HIn ⇌ H⁺ + In⁻: HIn and In⁻ have **different colours**.',
    '**End point:** where [HIn] = [In⁻]; the colour changes over about **pKin ± 1**.',
    'Choose an indicator whose **range lies within the vertical section**.',
    'Then the end point coincides with the **equivalence point**.',
  ],
  worked: { head: 'Exam technique', q: 'Choose indicators for each titration type.',
    steps: [['Strong–strong', 'methyl orange or phenolphthalein'], ['Weak acid', 'phenolphthalein; strong acid–weak base: methyl orange'], ['Weak–weak', 'none suitable']], size: 11 },
  workedH: 1.75,
  qc: 'Why is methyl orange **unsuitable** for ethanoic acid + NaOH?',
  notes: `QUICK CHECK ANSWER: its range (3.1–4.4) is below the vertical section (≈${cvRange(CURVES[1])}); it would change colour long before the equivalence point.\nSpec 5.1.3 (k). The build script defines the vertical section as the pH between Veq − 0.50 and Veq + 0.50 cm³ and selects indicators whose whole range lies inside it: ${CURVES.map(c => `${c.key}: ${fits(c).join(', ') || 'none'}`).join('; ')} (asserted). Indicator ranges are typical data-book values.`,
}), '5.1.3 (k) Indicators');
function cvRange(cv) { return `${cv.lo.toFixed(1)}–${cv.hi.toFixed(1)}`; }

// ======================= 18 PRACTICE: INDICATORS =======================
{
  const s = D.contentHeader('Practice: pKa and Indicators', 'Specification 5.1.3 (j), (k) • half-equivalence → pKa; range inside vertical section', { tag: '5.1.3 (k)', pag: 11 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A weak acid is titrated with NaOH. Equivalence is at 22.0 cm³ and the pH at 11.0 cm³ is 4.20. Find Ka and choose an indicator.',
    [['Half-eq.', '22.0 ÷ 2 = 11.0 cm³'], ['pKa', '= pH there = 4.20'], ['Ka', `10⁻⁴·²⁰ = ${sci(H(4.20))} mol dm⁻³`], ['Indicator', 'weak acid – strong base: phenolphthalein'], ['Reason', 'range 8.3–10.0 within vertical section']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Choose an indicator for titrating NH₃ with HCl. Explain your choice.',
    '**2** Explain why no indicator is suitable for ethanoic acid + NH₃.',
    '**3** Define the end point of a titration.',
    '**4** An indicator HIn has pKin = 9.1. Over what approximate pH range does it change colour?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is pH = pKa at the **half-equivalence** point?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Methyl orange: its range 3.1–4.4 lies within the vertical section (≈${cvRange(CURVES[2])}). 2) Weak–weak: no vertical section, so no indicator changes colour sharply at equivalence. 3) The volume at which the indicator changes colour ([HIn] = [In⁻]). 4) About 8.1–10.1.\nQUICK CHECK: half the HA has become A⁻, so [HA] = [A⁻] and [H⁺] = Ka.`);
  reg(s, 'Practice: indicators');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.1.3 (j), (k) • pKa and indicators', [
  { q: 'Explain why phenolphthalein is a suitable indicator for the titration of ethanoic acid with sodium hydroxide.', marks: 2, ms: 'Its range (8.3–10.0) (1) lies within the vertical section of the curve (≈7–11) (1).' },
  { q: 'Explain why no indicator is suitable for a weak acid – weak base titration.', marks: 1, ms: 'There is no vertical section / pH changes gradually at the equivalence point (1).' },
  { q: 'At half-equivalence in a weak acid – strong base titration, the pH is 4.20. State pKa and calculate Ka.', marks: 2, ms: `pKa = 4.20 (1); Ka = ${sci(H(4.20))} mol dm⁻³ (1).` },
  { q: 'Define the end point of a titration.', marks: 1, ms: 'The point at which the indicator changes colour (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Buffer', 'Minimises pH change on adding small amounts of acid or alkali.'],
  ['Acidic buffer', 'Weak acid + its conjugate base.'],
  ['Conjugate base', 'Removes added H⁺.'],
  ['Weak acid component', 'Removes added OH⁻.'],
  ['Partial neutralisation', 'Excess weak acid + strong alkali.'],
  ['Buffer pH', '[H⁺] = Ka[HA]/[A⁻].'],
  ['Blood buffer', 'H₂CO₃ / HCO₃⁻; pH 7.35–7.45.'],
  ['pH meter', 'Calibrate with buffers before use.'],
  ['pH curve', 'pH against volume of titrant added.'],
  ['Equivalence point', 'Exact stoichiometric amounts reacted.'],
  ['Vertical section', 'Rapid pH change around equivalence.'],
  ['Half-equivalence', 'pH = pKa.'],
  ['Buffer region', 'Gentle slope before equivalence.'],
  ['Indicator', 'Weak acid HIn; HIn and In⁻ differ in colour.'],
  ['End point', 'Where the indicator changes colour.'],
  ['Indicator choice', 'Range within the vertical section.'],
], { notes: 'Cover-and-recall. Buffer answers need equations; indicator answers need the vertical section.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('25.0 cm³ of 0.100 mol dm⁻³ methanoic acid, HCOOH (pKa = 3.75), is titrated with 0.100 mol dm⁻³ NaOH while the pH is measured.', [
  { l: 'a', q: 'Calculate the pH of the methanoic acid before any NaOH is added.', marks: 2, ms: `Ka = 10⁻³·⁷⁵ = ${sci(KM)}; [H⁺] = √(Ka × 0.100) = ${sci(Math.sqrt(KM * 0.100))} (1); pH = ${f2(pH(Math.sqrt(KM * 0.100)))} (1).` },
  { l: 'b', q: 'Calculate the pH after 10.0 cm³ of NaOH has been added.', marks: 3, ms: `n(HCOOH) left = 0.00150, n(HCOO⁻) = 0.00100 (1); [H⁺] = Ka × 1.5 = ${sci(bufH(KM, 0.0015, 0.0010))} (1); pH = ${f2(pH(bufH(KM, 0.0015, 0.0010)))} (1).` },
  { l: 'c', q: 'Explain why the pH after 12.5 cm³ of NaOH is 3.75.', marks: 2, ms: 'Half the acid neutralised: [HCOOH] = [HCOO⁻] (1); so [H⁺] = Ka and pH = pKa (1).' },
  { l: 'd', q: 'Explain how the mixture in (b) resists a change in pH when a small amount of NaOH is added.', marks: 2, ms: 'OH⁻ reacts with HCOOH (or H⁺) to form HCOO⁻ + H₂O (1); HCOOH ⇌ H⁺ + HCOO⁻ shifts right, restoring H⁺ (1).' },
  { l: 'e', q: 'Choose a suitable indicator for this titration and explain your choice.', marks: 2, ms: 'Phenolphthalein (1); range 8.3–10.0 lies within the vertical section (weak acid – strong base) (1).' },
  { l: 'f', q: 'Calculate the pH after 30.0 cm³ of NaOH has been added.', marks: 2, ms: `Excess OH⁻ = 0.000500 mol in 55.0 cm³ = ${sci(0.0005 / 0.055)} mol dm⁻³ (1); pH = ${f2(pH(KW / (0.0005 / 0.055)))} (1).` },
], 13, { subtitle: 'Specification 5.1.3 (g)–(k) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'State what is meant by a buffer solution and name the two components of an acidic buffer.', marks: 2, ms: 'Minimises pH change on adding small amounts of acid or alkali (1); a weak acid and its conjugate base / salt (1).' },
  { n: '2', q: '2.05 g of CH₃COONa is dissolved in 500 cm³ of 0.200 mol dm⁻³ CH₃COOH. Calculate the pH (Ka = 1.74 × 10⁻⁵ mol dm⁻³).', marks: 3, ms: `n(CH₃COO⁻) = ${nSalt.toFixed(4)} mol, n(CH₃COOH) = 0.100 mol (1); [H⁺] = ${sci(bufH(KE, 0.100, nSalt))} (1); pH ${f2(pH(bufH(KE, 0.100, nSalt)))} (1).` },
  { n: '3', q: '40.0 cm³ of 0.100 mol dm⁻³ CH₃COOH is mixed with 10.0 cm³ of 0.100 mol dm⁻³ NaOH. Calculate the pH.', marks: 3, ms: `HA 0.00300 mol, A⁻ 0.00100 mol (1); [H⁺] = ${sci(bufH(KE, 0.0030, 0.0010))} (1); pH ${f2(pH(bufH(KE, 0.0030, 0.0010)))} (1).` },
  { n: '4', q: 'For HCl titrated with aqueous NH₃: state whether the equivalence pH is above or below 7, choose an indicator, and explain your choice.', marks: 3, ms: 'Below 7 (1); methyl orange (1); its range lies within the vertical section (≈3–7) (1).' },
  { n: '5', q: '**Extended response.** Explain how blood pH is controlled between 7.35 and 7.45, including equations and a calculation of the [HCO₃⁻] : [H₂CO₃] ratio at pH 7.40 (pKa = 6.10).', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Carbonic acid / hydrogencarbonate buffer: H₂CO₃ ⇌ H⁺ + HCO₃⁻.',
    'Excess H⁺ reacts with HCO₃⁻ to form H₂CO₃: equilibrium shifts left.',
    'Excess OH⁻ removed by H⁺; H₂CO₃ dissociates: shifts right.',
    'H₂CO₃ ⇌ CO₂ + H₂O: excess CO₂ exhaled by the lungs.',
    `Ratio [HCO₃⁻]/[H₂CO₃] = Ka/[H⁺] = 10^(7.40 − 6.10) = ${ratio(7.40).toFixed(0)}.`,
    'More HCO₃⁻ is needed because the body produces more acidic than alkaline substances.',
  ], 'Level 3 answers give equations for both additions, the role of CO₂, and a correct ratio calculation.');
}
D.homework('Answer every question. Show moles in buffer calculations.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.1.3B_BuffersTitrationCurves.pptx')).then(() => { console.log(SLIDES.join('\n')); });
