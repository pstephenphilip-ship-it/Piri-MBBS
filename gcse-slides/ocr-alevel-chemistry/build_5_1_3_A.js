// build_5_1_3_A.js — OCR A Level Chemistry A (H432) 5.1.3 Acids, bases and buffers (part A):
// Brønsted–Lowry acids and bases, conjugate pairs; mono/di/tribasic acids; ionic equations; pH and [H⁺];
// Ka and pKa; pH of strong and weak acids, approximations and their limits; Kw; pH of strong bases.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_1_3_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.1.3 A',
  title: 'Acids, bases and pH',
  subtitle: 'Brønsted–Lowry acids, pH of strong and weak acids, Ka, Kw and strong bases',
  specRange: '5.1.3 (a)–(f)',
  paper: 'Papers 1 and 3',
  keywords: ['Brønsted–Lowry', 'Conjugate pair', 'pH', 'Ka and pKa', 'Weak acid', 'Kw'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const f2 = v => (v + 1e-9).toFixed(2);
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(c => SUP[c]).join('');
function sci(v, sf = 3) { const e = Math.floor(Math.log10(Math.abs(v)) + 1e-12); const m = v / Math.pow(10, e); const ms = (m * (1 + 1e-12)).toFixed(sf - 1); if (+ms >= 10) return sci(v * (1 + 1e-9), sf); return e === 0 ? ms : `${ms} × 10${sup(e)}`; }
const pH = h => -Math.log10(h), H = p => Math.pow(10, -p);
const KW = 1.00e-14;

// ======================= EQUATIONS =======================
eq('HCl water', [[1, 'HCl', 'aq'], [1, 'H2O', 'l']], [[1, 'H3O^+', 'aq'], [1, 'Cl^-', 'aq']]);
eq('NH3 water', [[1, 'NH3', 'aq'], [1, 'H2O', 'l']], [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], { rev: true });
eq('Mg', [[1, 'Mg', 's'], [2, 'H^+', 'aq']], [[1, 'Mg^2+', 'aq'], [1, 'H2', 'g']]);
eq('carbonate', [[2, 'H^+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('oxide', [[2, 'H^+', 'aq'], [1, 'CuO', 's']], [[1, 'Cu^2+', 'aq'], [1, 'H2O', 'l']]);
eq('alkali', [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'H2O', 'l']]);
eq('HA', [[1, 'CH3COOH', 'aq']], [[1, 'H^+', 'aq'], [1, 'CH3COO^-', 'aq']], { rev: true });
eq('water', [[1, 'H2O', 'l']], [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], { rev: true });
eq('HNO3', [[1, 'HNO3', 'aq'], [1, 'H2O', 'l']], [[1, 'H3O^+', 'aq'], [1, 'NO3^-', 'aq']]);
eq('propanoic carbonate', [[2, 'CH3CH2COOH', 'aq'], [1, 'CO3^2-', 'aq']], [[2, 'CH3CH2COO^-', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('H2SO4 water', [[1, 'H2SO4', 'aq'], [1, 'H2O', 'l']], [[1, 'H3O^+', 'aq'], [1, 'HSO4^-', 'aq']]);

// ======================= pH (checked) =======================
calc('pH 0.100 HCl', +f2(pH(0.100)), 1.00); calc('pH 0.0250 HCl', +f2(pH(0.0250)), 1.60);
calc('dilution', +f2(pH(0.00250)), 2.60);
calc('[H+] pH 2.70', +p3(H(2.70)), 0.00200);
calc('R1 pH 0.0150', +f2(pH(0.0150)), 1.82); calc('R1 H 2.30', +p3(H(2.30)), 0.00501);
calc('HW pH 0.00400', +f2(pH(0.00400)), 2.40); calc('HW H 3.70', +p3(H(3.70)), 0.000200);
calc('YT pH 0.0630', +f2(pH(0.0630)), 1.20); calc('YT H 4.50', +p3(H(4.50)), 3.16e-5);

// ======================= WEAK ACIDS (checked) =======================
const ACIDS = [['HCOOH', 'methanoic acid', 1.8e-4], ['CH₃COOH', 'ethanoic acid', 1.74e-5], ['C₆H₅COOH', 'benzoic acid', 6.3e-5], ['CH₂ClCOOH', 'chloroethanoic acid', 1.38e-3], ['HCN', 'hydrocyanic acid', 4.9e-10]];
const pKa = k => -Math.log10(k);
calc('pKa ethanoic', +f2(pKa(1.74e-5)), 4.76); calc('pKa methanoic', +f2(pKa(1.8e-4)), 3.74);
const KE = 1.74e-5;
const approxH = (Ka, c) => Math.sqrt(Ka * c);
const exactH = (Ka, c) => (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2;
calc('pH 0.100 ethanoic', +f2(pH(approxH(KE, 0.100))), 2.88);
calc('pct dissoc', +(approxH(KE, 0.100) / 0.100 * 100).toFixed(2), 1.32);
const APP = [['CH₃COOH', KE, 0.100], ['CH₃COOH', KE, 0.0100], ['CH₃COOH', KE, 0.00100], ['CH₂ClCOOH', 1.38e-3, 0.0100]].map(([n, k, c]) => ({ n, k, c, a: pH(approxH(k, c)), e: pH(exactH(k, c)), d: exactH(k, c) / c * 100 }));
for (let i = 1; i < 3; i++) assert(APP[i].e - APP[i].a > APP[i - 1].e - APP[i - 1].a, 'error should grow on dilution');
assert(APP[3].e - APP[3].a > 0.05, 'stronger weak acid: approximation fails');
// Ka from pH
const KaFromPH = (p, c) => H(p) ** 2 / c;
calc('Ka from pH 3.12', +p3(KaFromPH(3.12, 0.0500)), 1.15e-5); calc('pKa from it', +f2(pKa(KaFromPH(3.12, 0.0500))), 4.94);
calc('R2 pH', +f2(pH(approxH(KE, 0.0500))), 3.03);
calc('YT benzoic pH', +f2(pH(approxH(6.3e-5, 0.0200))), 2.95);
calc('YT Ka', +p3(KaFromPH(2.40, 0.150)), 1.06e-4);
// homework weak acid and dilution comparison
const KmH = H(3.75);
calc('HW methanoic pH', +f2(pH(approxH(KmH, 0.200))), 2.22);
calc('ethanoic 0.0100 pH', +f2(pH(approxH(KE, 0.0100))), 3.38);
// full question: propanoic acid
const KP = 1.35e-5;
calc('FQ propanoic pH', +f2(pH(approxH(KP, 0.150))), 2.85);
calc('FQ NaOH pH', +f2(pH(KW / 0.0350)), 12.54);

// ======================= Kw and BASES (checked) =======================
const KWT = [[0, 1.14e-15], [25, 1.00e-14], [50, 5.48e-14], [100, 5.13e-13]].map(([t, k]) => [t, k, 0.5 * pKa(k)]);
for (let i = 1; i < KWT.length; i++) assert(KWT[i][2] < KWT[i - 1][2]);
calc('neutral 25', +f2(KWT[1][2]), 7.00); calc('neutral 50', +f2(KWT[2][2]), 6.63);
const pHbase = oh => pH(KW / oh);
calc('NaOH 0.0500', +f2(pHbase(0.0500)), 12.70); calc('Ba(OH)2 0.0250', +f2(pHbase(2 * 0.0250)), 12.70);
calc('R3 NaOH 0.200', +f2(pHbase(0.200)), 13.30); calc('HW KOH 0.0200', +f2(pHbase(0.0200)), 12.30);
calc('YT NaOH 0.150', +f2(pHbase(0.150)), 13.18); calc('YT KOH 0.00250', +f2(pHbase(0.00250)), 11.40);
calc('YT OH from pH 11.5', +p3(KW / H(11.50)), 0.00316);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0 && o.boldFirst !== false, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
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
// pH scale: 15 coloured cells 0–14 with markers
const PHC = ['D7263D', 'E4572E', 'F17A2B', 'F3A33A', 'F5C842', 'E7DC4A', 'B9D65A', '7DC36B', '4FAE7A', '3C9D8B', '3A86A8', '3F6FB5', '4C5AB0', '5A47A6', '67359B'];
function pHScale(s, x, y, w, marks) {
  const cw = w / 15;
  PHC.forEach((c, i) => { box(s, x + i * cw, y, cw, 0.45, c, C.white, { lw: 0.5 }); label(s, x + i * cw, y, cw, `**${i}**`, { size: 10, h: 0.45, color: C.white }); });
  marks.forEach(([v, t], k) => {
    const X = x + (v + 0.5) * cw, up = k % 2 === 0;
    line(s, X, up ? y - 0.08 : y + 0.53, X, up ? y - 0.35 : y + 0.8, C.ink, 1);
    label(s, X - 0.75, up ? y - 0.62 : y + 0.8, 1.5, t, { size: 9, h: 0.27 });
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Acids, bases and pH',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'pH', text: 'Brønsted–Lowry acids, pH of strong and weak acids, Ka and pKa, Kw and strong bases' },
    { icon: '✓', text: 'Every pH, Ka and concentration is calculated and checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.1.3 Acids, bases and buffers, part A: (a) Brønsted–Lowry acid and base; conjugate acid–base pairs; monobasic, dibasic and tribasic acids; (b) role of H⁺ in reactions of acids with metals and bases (carbonates, metal oxides, alkalis), using ionic equations; (c) pH = −log[H⁺], [H⁺] = 10^−pH; Ka and pKa; (d) pH of strong monobasic acids; (e) pH of weak monobasic acids using approximations, and their limitations; (f) Kw; pH of strong bases. Buffers and pH curves are in part B. Letters from memory: see SPEC_5_1_3_A.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.1.3 (a)', text: 'Define **Brønsted–Lowry** acids and bases; identify **conjugate pairs**.' },
  { code: '5.1.3 (b)', text: 'Write **ionic equations** for acids with metals and bases.' },
  { code: '5.1.3 (c)', text: 'Convert between **pH** and **[H⁺]**.' },
  { code: '5.1.3 (d)', text: 'Calculate the pH of **strong acids**.' },
  { code: '5.1.3 (c)', text: 'Write **Ka**; convert between **Ka and pKa**.' },
  { code: '5.1.3 (e)', text: 'Calculate the pH of **weak acids**, and Ka from pH.' },
  { code: '5.1.3 (e)', text: 'State the **approximations** and their **limitations**.' },
  { code: '5.1.3 (f)', text: 'Use **Kw** to calculate the pH of **strong bases**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.1.3 (a)–(f), letters from memory. Buffers and titration curves: 5.1.3 B.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.1.3', [
  'Builds on **acids and bases** (2.1.4): H⁺ and OH⁻, neutralisation.',
  'Uses **equilibrium constants** (5.1.2): Ka and Kw are Kc expressions.',
  'Next deck (**5.1.3 B**): buffers, blood pH and titration curves.',
  'Exam errors: pH to **2 d.p.**; forgetting **Kw** for bases; using the weak-acid formula for a **strong** acid.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.4 • acids', q: 'Name the ion released by all acids in water.' },
  { from: '2.1.4 • neutralisation', q: 'Write the ionic equation for neutralisation.' },
  { from: '2.1.4 • strong/weak', q: 'What is the difference between a **strong** and a **weak** acid?' },
  { from: '2.1.4 • salts', q: 'Name the salt from sulfuric acid and potassium hydroxide.' },
  { from: '5.1.2 • K', q: 'What is the only factor that changes K?' },
  { from: 'Maths', q: 'What is **log₁₀(0.001)**?' },
], { subtitle: 'Recall from 2.1.4, 5.1.2 and maths skills • 6 minutes • no notes', notes: 'ANSWERS\n1. H⁺ (aq).\n2. H⁺(aq) + OH⁻(aq) → H₂O(l).\n3. A strong acid fully dissociates in water; a weak acid partially dissociates.\n4. Potassium sulfate, K₂SO₄.\n5. Temperature.\n6. −3.' }), 'Retrieval starter');

// ======================= 5 BRØNSTED–LOWRY =======================
reg(D.contentSlide({
  title: 'Brønsted–Lowry Acids and Bases',
  subtitle: 'Specification 5.1.3 (a)',
  tag: '5.1.3 (a)', caption: 'an acid and its conjugate base differ by one H⁺',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['HCl water'], { size: 12 });
    table(s, 0.85, 2.15, 5.3, [1.325, 1.325, 1.325, 1.325], ['acid 1', 'base 2', 'acid 2', 'base 1'], [['HCl', 'H₂O', 'H₃O⁺', 'Cl⁻']], { size: 11.5, rowH: 0.36, boldFirst: false });
    eqBox(s, 0.85, 3.05, 5.3, EQ['NH3 water'], { size: 12 });
    table(s, 0.85, 3.6, 5.3, [1.325, 1.325, 1.325, 1.325], ['base 1', 'acid 2', 'acid 1', 'base 2'], [['NH₃', 'H₂O', 'NH₄⁺', 'OH⁻']], { size: 11.5, rowH: 0.36, boldFirst: false });
    cream(s, 0.85, 4.5, 5.3, 1.15, ['Pairs: **HCl / Cl⁻**, **H₃O⁺ / H₂O**; **NH₄⁺ / NH₃**, **H₂O / OH⁻**.', 'Water can act as an acid **or** a base.']);
  },
  head: 'Key ideas',
  lines: [
    '**Brønsted–Lowry acid:** a **proton (H⁺) donor**.',
    '**Brønsted–Lowry base:** a **proton (H⁺) acceptor**.',
    'A **conjugate acid–base pair** is two species that differ by **one H⁺**.',
    'In water, H⁺ is really **H₃O⁺** (oxonium ion); H⁺(aq) is used for short.',
  ],
  worked: { head: 'Worked example', q: `Identify the conjugate pairs in ${EQ.HNO3}.`,
    steps: [['Acid 1', 'HNO₃ → conjugate base NO₃⁻'], ['Base 2', 'H₂O → conjugate acid H₃O⁺'], ['Answer', 'HNO₃ / NO₃⁻ and H₃O⁺ / H₂O']], size: 11 },
  workedH: 1.75,
  qc: 'Give the conjugate base of H₂SO₄.',
  notes: `QUICK CHECK ANSWER: HSO₄⁻ (${EQ['H2SO4 water']}).\nSpec 5.1.3 (a). All equations balanced for atoms and charge by eq().`,
}), '5.1.3 (a) Brønsted–Lowry');

// ======================= 6 REACTIONS OF ACIDS =======================
reg(D.contentSlide({
  title: 'Reactions of Acids: Ionic Equations',
  subtitle: 'Specification 5.1.3 (a) and (b)',
  tag: '5.1.3 (b)', caption: 'in every reaction it is H⁺(aq) that reacts; the anion of the acid is a spectator ion',
  draw: (s, p) => {
    [['metal', EQ.Mg], ['carbonate', EQ.carbonate], ['metal oxide', EQ.oxide], ['alkali', EQ.alkali]].forEach(([t, e], i) => {
      const y = 1.6 + i * 0.62;
      label(s, 0.85, y, 1.25, `**${t}**`, { size: 11, h: 0.5, align: 'left' });
      eqBox(s, 2.05, y, 4.1, e, { size: 11.5, h: 0.5 });
    });
    table(s, 0.85, 4.2, 5.3, [1.6, 1.7, 2.0], ['Acid', 'Type', 'H⁺ released per molecule'], [['HCl, HNO₃, CH₃COOH', 'monobasic', '1'], ['H₂SO₄', 'dibasic', '2'], ['H₃PO₄', 'tribasic', '3']], { size: 10.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    'Acid + **metal** → salt + hydrogen.',
    'Acid + **carbonate** → salt + water + carbon dioxide.',
    'Acid + **metal oxide** or **alkali** → salt + water.',
    '**Monobasic / dibasic / tribasic:** releases 1 / 2 / 3 H⁺ per molecule.',
  ],
  worked: { head: 'Worked example', q: 'Write the full and ionic equations for H₂SO₄ + 2NaOH.',
    steps: [['Full', 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O'], ['Cancel', 'Na⁺ and SO₄²⁻ are spectators'], ['Ionic', 'H⁺ + OH⁻ → H₂O']], size: 11 },
  workedH: 1.75,
  qc: 'Write the ionic equation for zinc reacting with hydrochloric acid.',
  notes: 'QUICK CHECK ANSWER: Zn(s) + 2H⁺(aq) → Zn²⁺(aq) + H₂(g).\nSpec 5.1.3 (a)(b). Ionic equations balanced for atoms and charge by eq().',
}), '5.1.3 (b) Ionic equations');

// ======================= 7 pH =======================
reg(D.contentSlide({
  title: 'The pH Scale',
  subtitle: 'Specification 5.1.3 (c)',
  tag: '5.1.3 (c)', caption: 'pH is a logarithmic scale: each unit is a ten-fold change in [H⁺]',
  draw: (s, p) => {
    pHScale(s, 0.85, 2.3, 5.3, [[1.00, '0.100 HCl'], [+f2(pH(approxH(KE, 0.100))), '0.100 CH₃COOH'], [7, 'pure water'], [+f2(pHbase(0.0500)), '0.0500 NaOH']]);
    table(s, 0.85, 3.85, 5.3, [1.8, 0.875, 0.875, 0.875, 0.875], ['[H⁺] / mol dm⁻³', '1', '0.1', '10⁻⁷', '10⁻¹⁴'], [['pH', '0', '1', '7', '14']], { size: 11, rowH: 0.36 });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['**pH = −log[H⁺]**        **[H⁺] = 10^−pH**'], 13);
  },
  head: 'Key ideas',
  lines: [
    '**pH = −log₁₀[H⁺]**; low pH = high [H⁺].',
    '**[H⁺] = 10^−pH**.',
    'A change of **1 pH unit** = a **10×** change in [H⁺].',
    'Give pH to **2 decimal places**.',
  ],
  worked: { head: 'Worked example', q: 'A solution has pH 2.70. Calculate [H⁺].',
    steps: [['Formula', '[H⁺] = 10^−pH'], ['Substitute', '10^−2.70'], ['Answer', `${sci(H(2.70))} mol dm⁻³`]], size: 11 },
  workedH: 1.75,
  qc: 'By what factor does [H⁺] change from pH 3 to pH 5?',
  notes: `QUICK CHECK ANSWER: it falls by a factor of 100 (10²).\nSpec 5.1.3 (c). Marker positions computed: 0.100 HCl pH ${f2(pH(0.100))}; 0.100 ethanoic acid ${f2(pH(approxH(KE, 0.100)))}; 0.0500 NaOH ${f2(pHbase(0.0500))}.`,
}), '5.1.3 (c) pH scale');

// ======================= 8 STRONG ACIDS =======================
reg(D.contentSlide({
  title: 'pH of Strong Acids',
  subtitle: 'Specification 5.1.3 (d)',
  tag: '5.1.3 (d)', caption: 'strong monobasic acids: [H⁺] = [acid]; a ten-fold dilution raises pH by 1',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'HCl(aq) → H⁺(aq) + Cl⁻(aq)   (complete)', { size: 12.5 });
    table(s, 0.85, 2.35, 5.3, [2.0, 1.65, 1.65], ['[HCl] / mol dm⁻³', '[H⁺] / mol dm⁻³', 'pH'], [['0.100', 0.100], ['0.0250', 0.0250], ['0.0100', 0.0100], ['0.00250', 0.00250], ['0.00100', 0.00100]].map(([t, c]) => [t, t, f2(pH(c))]), { size: 11.5, rowH: 0.4 });
    cream(s, 0.85, 4.95, 5.3, 0.7, [`0.0250 → 0.00250 (÷10): pH ${f2(pH(0.0250))} → ${f2(pH(0.00250))}`]);
  },
  head: 'Key ideas',
  lines: [
    'A **strong acid** dissociates **completely** in water.',
    'For a **strong monobasic** acid: **[H⁺] = [HA]**.',
    'So **pH = −log[HA]**.',
    'Diluting 10× **increases** pH by **1**.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the pH of 0.0250 mol dm⁻³ HCl.',
    steps: [['[H⁺]', '0.0250 mol dm⁻³'], ['pH', '−log 0.0250'], ['Answer', `pH = ${f2(pH(0.0250))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the pH of 0.500 mol dm⁻³ HNO₃.',
  notes: `QUICK CHECK ANSWER: pH = −log 0.500 = ${f2(pH(0.500))}.\nSpec 5.1.3 (d): strong monobasic acids only. All pH values computed in the build script.`,
}), '5.1.3 (d) Strong acids');

// ======================= 9 PRACTICE: pH =======================
{
  const s = D.contentHeader('Practice: pH and [H⁺]', 'Specification 5.1.3 (a)–(d) • pH to 2 d.p. • [H⁺] to 3 s.f.', { tag: '5.1.3 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate the pH of 0.00400 mol dm⁻³ HCl, then the pH after it is diluted 100 times.',
    [['[H⁺]', '0.00400 mol dm⁻³ (strong, monobasic)'], ['pH', `−log 0.00400 = ${f2(pH(0.00400))}`], ['Dilute', `[H⁺] = 4.00 × 10⁻⁵`], ['Answer', `pH = ${f2(pH(4.00e-5))} (rises by 2)`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate the pH of 0.0630 mol dm⁻³ HCl.',
    '**2** Calculate [H⁺] in a solution of pH 4.50.',
    '**3** Identify the acid and base on the left of HSO₄⁻ + H₂O ⇌ SO₄²⁻ + H₃O⁺.',
    '**4** Write the ionic equation for nitric acid reacting with calcium carbonate.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is pH given to **2 d.p.** when [H⁺] has **3 s.f.**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${f2(pH(0.0630))}. 2) ${sci(H(4.50))} mol dm⁻³. 3) HSO₄⁻ is the acid; H₂O is the base. 4) 2H⁺(aq) + CaCO₃(s) → Ca²⁺(aq) + H₂O(l) + CO₂(g).\nQUICK CHECK: the digits after the decimal point in a log carry the significant figures of [H⁺].\nAll values computed in the build script.`);
  reg(s, 'Practice: pH');
}
eq('CaCO3 H', [[2, 'H^+', 'aq'], [1, 'CaCO3', 's']], [[1, 'Ca^2+', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('HSO4', [[1, 'HSO4^-', 'aq'], [1, 'H2O', 'l']], [[1, 'SO4^2-', 'aq'], [1, 'H3O^+', 'aq']], { rev: true });

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.1.3 (a)–(d) • acids and pH', [
  { q: 'Define a Brønsted–Lowry base.', marks: 1, ms: 'A proton (H⁺) acceptor (1).' },
  { q: 'Write the ionic equation for an acid reacting with a carbonate solution.', marks: 2, ms: '2H⁺ + CO₃²⁻ (1) → H₂O + CO₂ (1).' },
  { q: 'Calculate the pH of 0.0150 mol dm⁻³ HCl.', marks: 1, ms: `${f2(pH(0.0150))} (1).` },
  { q: 'Calculate [H⁺] in a solution of pH 2.30.', marks: 1, ms: `${sci(H(2.30))} mol dm⁻³ (1).` },
  { q: 'Phosphoric acid is H₃PO₄. State whether it is monobasic, dibasic or tribasic.', marks: 1, ms: 'Tribasic (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 Ka and pKa =======================
reg(D.contentSlide({
  title: 'Weak Acids: Ka and pKa',
  subtitle: 'Specification 5.1.3 (c)',
  tag: '5.1.3 (c)', caption: 'larger Ka (smaller pKa) = stronger acid',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'HA ⇌ H⁺ + A⁻      Ka = [H⁺][A⁻] / [HA]', { size: 13, h: 0.55 });
    const rows = ACIDS.slice().sort((a, b) => b[2] - a[2]).map(([f, n, k]) => [n, f, sci(k), f2(pKa(k))]);
    table(s, 0.85, 2.35, 5.3, [1.75, 1.15, 1.3, 1.1], ['Acid', 'Formula', 'Ka / mol dm⁻³', 'pKa'], rows, { size: 10.5, rowH: 0.38 });
    cream(s, 0.85, 4.85, 5.3, 0.8, ['**pKa = −log Ka**        **Ka = 10^−pKa**'], 13);
  },
  head: 'Key ideas',
  lines: [
    'A **weak acid** only **partially** dissociates: an equilibrium.',
    '**Acid dissociation constant**, Ka = [H⁺][A⁻] / [HA]; units **mol dm⁻³**.',
    '**pKa = −log Ka**: a convenient scale for small Ka values.',
    'Ka depends only on **temperature**.',
  ],
  worked: { head: 'Worked example', q: 'Ethanoic acid has Ka = 1.74 × 10⁻⁵ mol dm⁻³. Calculate pKa.',
    steps: [['Formula', 'pKa = −log Ka'], ['Substitute', '−log(1.74 × 10⁻⁵)'], ['Answer', `pKa = ${f2(pKa(KE))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Which acid in the table is the **weakest**? Explain.',
  notes: 'QUICK CHECK ANSWER: hydrocyanic acid, HCN: smallest Ka (largest pKa), so least dissociated.\nSpec 5.1.3 (c). Ka values typical data-book values (check against the data sheet if given); pKa computed. Sorted by Ka in the script.',
}), '5.1.3 (c) Ka and pKa');

// ======================= 12 pH OF WEAK ACIDS =======================
reg(D.contentSlide({
  title: 'pH of Weak Acids',
  subtitle: 'Specification 5.1.3 (e)',
  tag: '5.1.3 (e)', caption: '0.100 mol dm⁻³ solutions: HCl fully dissociated; ethanoic acid only about 1.3%',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, '[H⁺] = √(Ka × [HA])', { size: 16, h: 0.6 });
    const dE = approxH(KE, 0.100) / 0.100;
    [['HCl', 1, C.red, `pH ${f2(pH(0.100))}`], ['CH₃COOH', dE, C.blue, `pH ${f2(pH(approxH(KE, 0.100)))}`]].forEach(([n, f, col, t], i) => {
      const y = 2.6 + i * 0.75;
      label(s, 0.85, y, 1.2, `**${n}**`, { size: 11, h: 0.45, align: 'left' });
      box(s, 2.05, y, 3.3, 0.45, 'EEE9F6', C.line);
      box(s, 2.05, y, Math.max(0.04, 3.3 * f), 0.45, col, null);
      label(s, 2.1, y + 0.45, 3.3, `${(f * 100).toFixed(f < 1 ? 2 : 0)}% dissociated • ${t}`, { size: 9.5, h: 0.24, align: 'left', color: C.grey });
    });
    cream(s, 0.85, 4.25, 5.3, 1.4, [`[H⁺] = √(1.74 × 10⁻⁵ × 0.100) = ${sci(approxH(KE, 0.100))}`, `**pH = ${f2(pH(approxH(KE, 0.100)))}**`]);
  },
  head: 'Key ideas',
  lines: [
    'For HA ⇌ H⁺ + A⁻, assume **[H⁺] = [A⁻]**.',
    'Assume **[HA] at equilibrium ≈ [HA] at the start** (little dissociates).',
    'So Ka ≈ [H⁺]² / [HA], giving **[H⁺] = √(Ka[HA])**.',
    'Then **pH = −log[H⁺]**.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the pH of 0.100 mol dm⁻³ ethanoic acid (Ka = 1.74 × 10⁻⁵).',
    steps: [['[H⁺]²', `1.74 × 10⁻⁵ × 0.100 = ${sci(KE * 0.100)}`], ['[H⁺]', sci(approxH(KE, 0.100))], ['Answer', `pH = ${f2(pH(approxH(KE, 0.100)))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is the pH of 0.100 mol dm⁻³ ethanoic acid higher than that of 0.100 mol dm⁻³ HCl?',
  notes: `QUICK CHECK ANSWER: ethanoic acid only partially dissociates, so [H⁺] is much lower (${sci(approxH(KE, 0.100))} vs 0.100).\nSpec 5.1.3 (e). Percentage dissociation ${(approxH(KE, 0.100) / 0.100 * 100).toFixed(2)}% computed; bar lengths proportional.`,
}), '5.1.3 (e) Weak acids');

// ======================= 13 APPROXIMATIONS =======================
reg(D.contentSlide({
  title: 'Approximations and Their Limitations',
  subtitle: 'Specification 5.1.3 (e)',
  tag: '5.1.3 (e)', caption: 'approximate pH (√(Ka[HA])) compared with the exact solution of the equilibrium',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.35, 1.0, 0.95, 0.95, 1.05], ['Acid', '[HA]', 'pH approx', 'pH exact', '% dissoc.'], APP.map((r, i) => [r.n, ['0.100', '0.0100', '0.00100', '0.0100'][i], f2(r.a), f2(r.e), r.d.toFixed(1)]), { size: 11, rowH: 0.42 });
    cream(s, 0.85, 3.9, 5.3, 1.75, [
      '**[HA] ≈ [HA]start** fails when dissociation is **large**:',
      'stronger weak acids (bigger Ka) or very **dilute** solutions.',
      '**[H⁺] = [A⁻]** fails for very weak or very dilute acids,',
      'where H⁺ from the **ionisation of water** matters.',
    ], 11);
  },
  head: 'Key ideas',
  lines: [
    'Approximation 1: **[H⁺] = [A⁻]** (ignores H⁺ from water).',
    'Approximation 2: **[HA]eqm ≈ [HA]start** (dissociation is small).',
    'Both are fine for typical weak acids such as **0.1 mol dm⁻³ ethanoic acid**.',
    'Errors grow as the % dissociation grows.',
  ],
  worked: { head: 'Exam technique', q: 'Why does the approximation fail for 0.0100 mol dm⁻³ chloroethanoic acid?',
    steps: [['Ka', '1.38 × 10⁻³: relatively large'], ['Dissoc.', `${APP[3].d.toFixed(0)}% dissociated`], ['Answer', '[HA]eqm is significantly less than [HA]start']], size: 11 },
  workedH: 1.75,
  qc: 'Which approximation fails first when an acid is diluted a lot?',
  notes: `QUICK CHECK ANSWER: [HA]eqm ≈ [HA]start (the fraction dissociated rises on dilution); at extreme dilution [H⁺] = [A⁻] also fails because H⁺ from water becomes significant.\nSpec 5.1.3 (e). Exact pH from the quadratic [H⁺] = (−Ka + √(Ka² + 4Ka c))/2; the error is asserted to grow on dilution and to exceed 0.05 pH units for chloroethanoic acid.`,
}), '5.1.3 (e) Approximations');

// ======================= 14 Ka FROM pH =======================
reg(D.contentSlide({
  title: 'Calculating Ka from pH',
  subtitle: 'Specification 5.1.3 (e)',
  tag: '5.1.3 (e)', caption: 'a 0.0500 mol dm⁻³ solution of a weak acid HA has pH 3.12',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'Ka = [H⁺]² / [HA]', { size: 16, h: 0.6 });
    [['1', '[H⁺] = 10^−pH', `10⁻³·¹² = ${sci(H(3.12))} mol dm⁻³`], ['2', 'Ka = [H⁺]² ÷ [HA]', `${sci(H(3.12))}² ÷ 0.0500`], ['3', 'Ka', `= **${sci(KaFromPH(3.12, 0.0500))} mol dm⁻³**`], ['4', 'pKa', `= −log Ka = **${f2(pKa(KaFromPH(3.12, 0.0500)))}**`]].forEach(([n, a, b], i) => {
      const y = 2.45 + i * 0.75;
      box(s, 0.85, y, 0.5, 0.55, C.blue, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
      label(s, 0.85, y, 0.5, `**${n}**`, { size: 13, h: 0.55, color: C.white });
      label(s, 1.5, y, 2.0, `**${a}**`, { size: 11, h: 0.55, align: 'left' });
      label(s, 3.4, y, 2.8, b, { size: 11, h: 0.55, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'Reverse the method: **pH → [H⁺] → Ka**.',
    'Use the same approximations: [A⁻] = [H⁺], [HA] = starting concentration.',
    'Ka has units **mol dm⁻³**; pKa has **no units**.',
    'Check: pKa should be between about 3 and 6 for common carboxylic acids.',
  ],
  worked: { head: 'Exam technique', q: 'What is the commonest slip in this calculation?',
    steps: [['Slip 1', 'forgetting to square [H⁺]'], ['Slip 2', 'using pH instead of [H⁺]'], ['Fix', 'write the expression first, then substitute']], size: 11 },
  workedH: 1.75,
  qc: 'A 0.150 mol dm⁻³ weak acid has pH 2.40. Calculate Ka.',
  notes: `QUICK CHECK ANSWER: [H⁺] = ${sci(H(2.40))}; Ka = ${sci(KaFromPH(2.40, 0.150))} mol dm⁻³.\nSpec 5.1.3 (e). Ka = ${sci(KaFromPH(3.12, 0.0500))} and pKa ${f2(pKa(KaFromPH(3.12, 0.0500)))} asserted.`,
}), '5.1.3 (e) Ka from pH');

// ======================= 15 PRACTICE: WEAK ACIDS =======================
{
  const s = D.contentHeader('Practice: Weak Acid Calculations', 'Specification 5.1.3 (c), (e) • Ka = [H⁺]² / [HA]', { tag: '5.1.3 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Methanoic acid has pKa 3.75. Calculate the pH of a 0.200 mol dm⁻³ solution.',
    [['Ka', `10⁻³·⁷⁵ = ${sci(KmH)} mol dm⁻³`], ['[H⁺]²', `${sci(KmH)} × 0.200 = ${sci(KmH * 0.200)}`], ['[H⁺]', `${sci(approxH(KmH, 0.200))} mol dm⁻³`], ['Answer', `pH = ${f2(pH(approxH(KmH, 0.200)))}`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the Ka expression for HCOOH.',
    '**2** Benzoic acid has Ka = 6.3 × 10⁻⁵ mol dm⁻³. Calculate the pH of a 0.0200 mol dm⁻³ solution.',
    '**3** A 0.150 mol dm⁻³ solution of a weak acid has pH 2.40. Calculate Ka.',
    '**4** State the two approximations you used in question 2.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why do weak acids need Ka but strong acids do not?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Ka = [H⁺][HCOO⁻] / [HCOOH]. 2) [H⁺] = √(6.3 × 10⁻⁵ × 0.0200) = ${sci(approxH(6.3e-5, 0.0200))}; pH ${f2(pH(approxH(6.3e-5, 0.0200)))}. 3) Ka = ${sci(KaFromPH(2.40, 0.150))} mol dm⁻³. 4) [H⁺] = [A⁻]; [HA]eqm ≈ [HA]start.\nQUICK CHECK: weak acids are only partly dissociated, so [H⁺] depends on the equilibrium position (Ka); strong acids dissociate completely.`);
  reg(s, 'Practice: weak acids');
}

// ======================= 16 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.1.3 (c), (e) • weak acids', [
  { q: 'Write the expression for Ka for methanoic acid, HCOOH.', marks: 1, ms: 'Ka = [H⁺][HCOO⁻] / [HCOOH] (1).' },
  { q: 'Ka for methanoic acid is 1.8 × 10⁻⁴ mol dm⁻³. Calculate pKa.', marks: 1, ms: `${f2(pKa(1.8e-4))} (1).` },
  { q: 'Calculate the pH of 0.0500 mol dm⁻³ ethanoic acid (Ka = 1.74 × 10⁻⁵ mol dm⁻³).', marks: 3, ms: `[H⁺]² = 1.74 × 10⁻⁵ × 0.0500 (1); [H⁺] = ${sci(approxH(KE, 0.0500))} (1); pH = ${f2(pH(approxH(KE, 0.0500)))} (1).` },
  { q: 'State one approximation used in calculating the pH of a weak acid.', marks: 1, ms: '[H⁺] = [A⁻] (ignores water), or [HA]eqm ≈ [HA]start (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 17 Kw =======================
reg(D.contentSlide({
  title: 'The Ionic Product of Water, Kw',
  subtitle: 'Specification 5.1.3 (f)',
  tag: '5.1.3 (f)', caption: 'Kw rises with temperature (ionisation is endothermic), so neutral pH falls',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'Kw = [H⁺][OH⁻] = 1.00 × 10⁻¹⁴ mol² dm⁻⁶ (298 K)', { size: 12.5, h: 0.55 });
    table(s, 0.85, 2.4, 5.3, [1.6, 2.0, 1.7], ['T / °C', 'Kw / mol² dm⁻⁶', 'neutral pH'], KWT.map(([t, k, n]) => [String(t), sci(k), f2(n)]), { size: 11.5, rowH: 0.42 });
    cream(s, 0.85, 4.65, 5.3, 1.0, ['In pure water **[H⁺] = [OH⁻]**, so [H⁺] = √Kw.', 'At 50 °C pH 6.63 is still **neutral**.'], 11.5);
  },
  head: 'Key ideas',
  lines: [
    `Water ionises slightly: ${EQ.water}.`,
    '**Kw = [H⁺][OH⁻]**: [H₂O] is constant so it is included in Kw.',
    'At 298 K, Kw = **1.00 × 10⁻¹⁴ mol² dm⁻⁶**; neutral pH = 7.00.',
    '**Neutral** means [H⁺] = [OH⁻], not necessarily pH 7.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the pH of pure water at 50 °C (Kw = 5.48 × 10⁻¹⁴).',
    steps: [['[H⁺]', `√Kw = ${sci(Math.sqrt(5.48e-14))}`], ['pH', `−log ${sci(Math.sqrt(5.48e-14))}`], ['Answer', `pH = ${f2(KWT[2][2])}`]], size: 11 },
  workedH: 1.75,
  qc: 'Is water at 50 °C acidic? Explain.',
  notes: `QUICK CHECK ANSWER: no: [H⁺] = [OH⁻], so it is neutral even though pH < 7.\nSpec 5.1.3 (f). Kw values at 0, 50 and 100 °C are approximate literature values; neutral pH = ½ pKw computed and asserted to fall with temperature.`,
}), '5.1.3 (f) Kw');

// ======================= 18 STRONG BASES =======================
reg(D.contentSlide({
  title: 'pH of Strong Bases',
  subtitle: 'Specification 5.1.3 (f)',
  tag: '5.1.3 (f)', caption: 'strong bases dissociate completely: find [OH⁻], then use Kw',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, '[H⁺] = Kw ÷ [OH⁻]', { size: 16, h: 0.6 });
    table(s, 0.85, 2.45, 5.3, [1.8, 1.2, 1.25, 1.05], ['Base', '[OH⁻]', '[H⁺]', 'pH'], [
      ['0.0500 NaOH', '0.0500', sci(KW / 0.0500), f2(pHbase(0.0500))],
      ['0.200 NaOH', '0.200', sci(KW / 0.200), f2(pHbase(0.200))],
      ['0.0250 Ba(OH)₂', '0.0500', sci(KW / 0.0500), f2(pHbase(0.0500))],
    ], { size: 11, rowH: 0.42 });
    cream(s, 0.85, 4.35, 5.3, 1.3, ['Ba(OH)₂ releases **2 OH⁻** per formula unit:', '[OH⁻] = 2 × 0.0250 = 0.0500 mol dm⁻³'], 11.5);
  },
  head: 'Key ideas',
  lines: [
    'Strong bases (NaOH, KOH) **dissociate completely**: [OH⁻] = [base].',
    'Use **Kw** to find **[H⁺] = Kw ÷ [OH⁻]**.',
    'Then **pH = −log[H⁺]**.',
    '(Shortcut check: pH = 14.00 − pOH at 298 K.)',
  ],
  worked: { head: 'Worked example', q: 'Calculate the pH of 0.0500 mol dm⁻³ NaOH.',
    steps: [['[OH⁻]', '0.0500 mol dm⁻³'], ['[H⁺]', `1.00 × 10⁻¹⁴ ÷ 0.0500 = ${sci(KW / 0.0500)}`], ['Answer', `pH = ${f2(pHbase(0.0500))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Calculate the pH of 0.0200 mol dm⁻³ KOH.',
  notes: `QUICK CHECK ANSWER: [H⁺] = ${sci(KW / 0.0200)}; pH ${f2(pHbase(0.0200))}.\nSpec 5.1.3 (f). All values computed with Kw = 1.00 × 10⁻¹⁴ mol² dm⁻⁶.`,
}), '5.1.3 (f) Strong bases');

// ======================= 19 PRACTICE: BASES =======================
{
  const s = D.contentHeader('Practice: Kw and Strong Bases', 'Specification 5.1.3 (f) • [OH⁻] → [H⁺] = Kw / [OH⁻] → pH', { tag: '5.1.3 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A solution of NaOH has pH 11.50. Calculate the concentration of NaOH.',
    [['[H⁺]', `10⁻¹¹·⁵⁰ = ${sci(H(11.50))}`], ['[OH⁻]', `Kw ÷ [H⁺] = 1.00 × 10⁻¹⁴ ÷ ${sci(H(11.50))}`], ['Answer', `[NaOH] = ${sci(KW / H(11.50))} mol dm⁻³`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the expression for Kw and give its units.',
    '**2** Calculate the pH of 0.150 mol dm⁻³ NaOH.',
    '**3** Calculate the pH of 0.00250 mol dm⁻³ KOH.',
    '**4** Calculate the pH of 0.0100 mol dm⁻³ Ca(OH)₂.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why must [OH⁻] be **doubled** for Ca(OH)₂?');
  calc('YT Ca(OH)2', +f2(pHbase(0.0200)), 12.30);
  D.notes(s, `YOUR TURN ANSWERS: 1) Kw = [H⁺][OH⁻]; mol² dm⁻⁶. 2) ${f2(pHbase(0.150))}. 3) ${f2(pHbase(0.00250))}. 4) [OH⁻] = 0.0200: pH ${f2(pHbase(0.0200))}.\nQUICK CHECK: each Ca(OH)₂ releases two OH⁻ ions.\nAll values computed in the build script.`);
  reg(s, 'Practice: strong bases');
}

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.1.3 (f) • Kw and strong bases', [
  { q: 'Write the expression for Kw and state its value at 298 K, with units.', marks: 2, ms: 'Kw = [H⁺][OH⁻] (1); 1.00 × 10⁻¹⁴ mol² dm⁻⁶ (1).' },
  { q: 'Calculate the pH of 0.200 mol dm⁻³ NaOH.', marks: 2, ms: `[H⁺] = 1.00 × 10⁻¹⁴ ÷ 0.200 = ${sci(KW / 0.200)} (1); pH = ${f2(pHbase(0.200))} (1).` },
  { q: 'Pure water at 50 °C has pH 6.63. Explain why it is neutral.', marks: 2, ms: '[H⁺] = [OH⁻] (1); Kw increases with temperature so the neutral pH is below 7 (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Brønsted–Lowry acid', 'Proton (H⁺) donor.'],
  ['Brønsted–Lowry base', 'Proton (H⁺) acceptor.'],
  ['Conjugate pair', 'Two species differing by one H⁺.'],
  ['Monobasic', 'Releases 1 H⁺ per molecule.'],
  ['Dibasic / tribasic', 'Releases 2 / 3 H⁺ per molecule.'],
  ['Strong acid', 'Dissociates completely.'],
  ['Weak acid', 'Dissociates partially.'],
  ['pH', '−log[H⁺]'],
  ['[H⁺]', '10^−pH'],
  ['Ka', '[H⁺][A⁻] / [HA]'],
  ['pKa', '−log Ka; smaller = stronger.'],
  ['Weak acid pH', '[H⁺] = √(Ka[HA]).'],
  ['Approximations', '[H⁺] = [A⁻]; [HA]eqm ≈ [HA]start.'],
  ['Kw', '[H⁺][OH⁻] = 1.00 × 10⁻¹⁴ at 298 K.'],
  ['Neutral', '[H⁺] = [OH⁻].'],
  ['Strong base pH', '[H⁺] = Kw / [OH⁻].'],
], { notes: 'Cover-and-recall. pH to 2 d.p.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion('Propanoic acid, CH₃CH₂COOH, is a weak monobasic acid with Ka = 1.35 × 10⁻⁵ mol dm⁻³ at 298 K.', [
  { l: 'a', q: 'Define the term Brønsted–Lowry acid.', marks: 1, ms: 'A proton (H⁺) donor (1).' },
  { l: 'b', q: 'Write the expression for Ka for propanoic acid, and give the formula of its conjugate base.', marks: 2, ms: 'Ka = [H⁺][CH₃CH₂COO⁻] / [CH₃CH₂COOH] (1); CH₃CH₂COO⁻ (1).' },
  { l: 'c', q: 'Calculate the pH of 0.150 mol dm⁻³ propanoic acid.', marks: 3, ms: `[H⁺]² = 1.35 × 10⁻⁵ × 0.150 (1); [H⁺] = ${sci(approxH(KP, 0.150))} (1); pH = ${f2(pH(approxH(KP, 0.150)))} (1).` },
  { l: 'd', q: 'State two approximations used in (c).', marks: 2, ms: '[H⁺] = [CH₃CH₂COO⁻] / dissociation of water ignored (1); [HA]eqm = 0.150 / dissociation is small (1).' },
  { l: 'e', q: 'Calculate the pH of 0.0350 mol dm⁻³ NaOH.', marks: 3, ms: `[OH⁻] = 0.0350 (1); [H⁺] = 1.00 × 10⁻¹⁴ ÷ 0.0350 = ${sci(KW / 0.0350)} (1); pH = ${f2(pH(KW / 0.0350))} (1).` },
  { l: 'f', q: 'Write an ionic equation for propanoic acid reacting with carbonate ions.', marks: 2, ms: `${EQ['propanoic carbonate']}: species (1); balanced (1).` },
], 13, { subtitle: 'Specification 5.1.3 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: `Identify the two conjugate acid–base pairs in ${EQ.HNO3}.`, marks: 2, ms: 'HNO₃ / NO₃⁻ (1); H₃O⁺ / H₂O (1).' },
  { n: '2', q: 'Calculate the pH of 0.00400 mol dm⁻³ HCl, and [H⁺] in a solution of pH 3.70.', marks: 3, ms: `pH ${f2(pH(0.00400))} (1); [H⁺] = 10⁻³·⁷⁰ (1); = ${sci(H(3.70))} mol dm⁻³ (1).` },
  { n: '3', q: 'Methanoic acid has pKa 3.75. Calculate the pH of 0.200 mol dm⁻³ methanoic acid.', marks: 3, ms: `Ka = ${sci(KmH)} (1); [H⁺] = ${sci(approxH(KmH, 0.200))} (1); pH ${f2(pH(approxH(KmH, 0.200)))} (1).` },
  { n: '4', q: 'Calculate the pH of 0.0200 mol dm⁻³ KOH.', marks: 3, ms: `[OH⁻] = 0.0200 (1); [H⁺] = ${sci(KW / 0.0200)} (1); pH ${f2(pHbase(0.0200))} (1).` },
  { n: '5', q: '**Extended response.** Compare 0.100 mol dm⁻³ HCl and 0.100 mol dm⁻³ ethanoic acid (Ka = 1.74 × 10⁻⁵ mol dm⁻³): explain the difference in pH, with calculations, and how each pH changes on ten-fold dilution.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'HCl is strong: fully dissociated, [H⁺] = 0.100, pH 1.00.',
    `Ethanoic acid is weak: partial dissociation; [H⁺] = √(Ka[HA]) = ${sci(approxH(KE, 0.100))}, pH ${f2(pH(approxH(KE, 0.100)))}.`,
    'The weak acid has a much lower [H⁺] so a higher pH (about 1.3% dissociated).',
    `Dilute HCl ten-fold: [H⁺] = 0.0100, pH rises by 1 to ${f2(pH(0.0100))}.`,
    `Dilute ethanoic acid ten-fold: [H⁺] = √(Ka × 0.0100), pH ${f2(pH(approxH(KE, 0.0100)))}: rises by only 0.5.`,
    'Weak acid pH changes less because more dissociates on dilution (equilibrium shifts right); approximations still valid.',
  ], 'Level 3 answers include correct calculations for both acids, before and after dilution, with explanation.');
}
D.homework('Answer every question. Give pH to 2 d.p.; show all working.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.1.3A_AcidsBasesPH.pptx')).then(() => { console.log(SLIDES.join('\n')); });
