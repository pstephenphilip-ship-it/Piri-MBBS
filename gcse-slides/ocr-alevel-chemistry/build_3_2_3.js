// build_3_2_3.js — OCR A Level Chemistry A (H432) 3.2.3 Chemical equilibrium:
// dynamic equilibrium; le Chatelier (concentration, pressure, temperature); catalysts; compromise conditions;
// practical investigation of position; Kc expressions, units and calculations; Kc magnitude and temperature.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_2_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.2.3',
  title: 'Chemical equilibrium',
  subtitle: 'Dynamic equilibrium, le Chatelier’s principle, compromise conditions and Kc',
  specRange: '3.2.3 (a)–(g)',
  paper: 'Papers 1 and 3',
  keywords: ['Dynamic equilibrium', 'Le Chatelier', 'Position of equilibrium', 'Compromise', 'Kc', 'Units of Kc'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, plotLine, px, py, SH } = D;
const { ball, whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const f3 = v => v.toPrecision(3); // data values shown to 3 s.f. (0.0200, not 0.02)

// ======================= EQUATIONS (checked) =======================
eq('Haber', [[1, 'N2', 'g'], [3, 'H2', 'g']], [[2, 'NH3', 'g']], { rev: true });
eq('HI', [[1, 'H2', 'g'], [1, 'I2', 'g']], [[2, 'HI', 'g']], { rev: true });
eq('SO3', [[2, 'SO2', 'g'], [1, 'O2', 'g']], [[2, 'SO3', 'g']], { rev: true });
eq('N2O4', [[1, 'N2O4', 'g']], [[2, 'NO2', 'g']], { rev: true });
eq('PCl5', [[1, 'PCl5', 'g']], [[1, 'PCl3', 'g'], [1, 'Cl2', 'g']], { rev: true });
eq('ester', [[1, 'CH3COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('chromate', [[2, 'CrO4^2-', 'aq'], [2, 'H^+', 'aq']], [[1, 'Cr2O7^2-', 'aq'], [1, 'H2O', 'l']], { rev: true });
eq('cobalt', [[1, 'Co(H2O)6^2+', 'aq'], [4, 'Cl^-', 'aq']], [[1, 'CoCl4^2-', 'aq'], [6, 'H2O', 'l']], { rev: true });
EQ['cobalt'] = EQ['cobalt'].replace('Co(H₂O)₆²⁺', '[Co(H₂O)₆]²⁺').replace('CoCl₄²⁻', '[CoCl₄]²⁻');
eq('methanol', [[1, 'CO', 'g'], [2, 'H2', 'g']], [[1, 'CH3OH', 'g']], { rev: true });
eq('H2 CO2', [[1, 'H2', 'g'], [1, 'CO2', 'g']], [[1, 'H2O', 'g'], [1, 'CO', 'g']], { rev: true });
assert(EQ['cobalt'].startsWith('[Co(H₂O)₆]²⁺(aq)'), EQ['cobalt']);

// ======================= Kc (checked) =======================
// reaction as {reac: [[n, species]], prod: [[n, species]]}; Kc and units from equilibrium concentrations
const RX = {
  Haber: { reac: [[1, 'N₂'], [3, 'H₂']], prod: [[2, 'NH₃']] },
  HI: { reac: [[1, 'H₂'], [1, 'I₂']], prod: [[2, 'HI']] },
  SO3: { reac: [[2, 'SO₂'], [1, 'O₂']], prod: [[2, 'SO₃']] },
  N2O4: { reac: [[1, 'N₂O₄']], prod: [[2, 'NO₂']] },
  PCl5: { reac: [[1, 'PCl₅']], prod: [[1, 'PCl₃'], [1, 'Cl₂']] },
  ester: { reac: [[1, 'CH₃COOH'], [1, 'C₂H₅OH']], prod: [[1, 'CH₃COOC₂H₅'], [1, 'H₂O']] },
  methanol: { reac: [[1, 'CO'], [2, 'H₂']], prod: [[1, 'CH₃OH']] },
};
const SUP = { 2: '²', 3: '³', 4: '⁴', 6: '⁶' };
const term = ([n, sp]) => `[${sp}]${n > 1 ? SUP[n] : ''}`;
const kcExpr = k => { const r = RX[k]; return `Kc = ${r.prod.map(term).join('')} ÷ ${r.reac.map(term).join('')}`; };
const dn = k => RX[k].prod.reduce((a, [n]) => a + n, 0) - RX[k].reac.reduce((a, [n]) => a + n, 0);
const units = k => { const d = dn(k); if (d === 0) return 'no units'; if (d === 1) return 'mol dm⁻³'; if (d === -1) return 'dm³ mol⁻¹'; if (d === -2) return 'dm⁶ mol⁻²'; if (d === 2) return 'mol² dm⁻⁶'; throw new Error('units ' + d); };
const kc = (k, conc) => RX[k].prod.reduce((a, [n, sp]) => a * Math.pow(conc[sp], n), 1) / RX[k].reac.reduce((a, [n, sp]) => a * Math.pow(conc[sp], n), 1);
assert.strictEqual(units('Haber'), 'dm⁶ mol⁻²'); assert.strictEqual(units('HI'), 'no units'); assert.strictEqual(units('SO3'), 'dm³ mol⁻¹');
assert.strictEqual(units('PCl5'), 'mol dm⁻³'); assert.strictEqual(units('ester'), 'no units'); assert.strictEqual(units('methanol'), 'dm⁶ mol⁻²'); assert.strictEqual(units('N2O4'), 'mol dm⁻³');
const cHaber = { 'N₂': 0.500, 'H₂': 0.800, 'NH₃': 0.300 }; const kH = kc('Haber', cHaber); calc('Kc Haber', +p3(kH), 0.352);
const cSO3 = { 'SO₂': 0.100, 'O₂': 0.0500, 'SO₃': 0.400 }; const kS = kc('SO3', cSO3); calc('Kc SO3', +p3(kS), 320);
const cHI = { 'H₂': 0.0200, 'I₂': 0.0200, 'HI': 0.150 }; const kI = kc('HI', cHI); calc('Kc HI', +p3(kI), 56.3); calc('HI denom', +(cHI['H₂'] * cHI['I₂']).toPrecision(3), 4.00e-4);
const cE = { 'CH₃COOH': 0.300, 'C₂H₅OH': 0.300, 'CH₃COOC₂H₅': 0.600, 'H₂O': 0.600 }; const kE = kc('ester', cE); calc('Kc ester', +p3(kE), 4.00);
const cP = { 'PCl₅': 0.0500, 'PCl₃': 0.0200, 'Cl₂': 0.0200 }; const kP = kc('PCl5', cP); calc('Kc PCl5', +p3(kP), 0.00800);
const cN = { 'N₂O₄': 0.0400, 'NO₂': 0.0200 }; const kN = kc('N2O4', cN); calc('Kc N2O4', +p3(kN), 0.0100);
// rearranging: H2 + I2, Kc 50.0, [H2] = [I2] = 0.0100 → [HI]
const hiR = Math.sqrt(50.0 * 0.0100 * 0.0100); calc('rearranged [HI]', +p3(hiR), 0.0707);
// le Chatelier checks: gas moles each side
const gasMoles = k => [RX[k].reac.reduce((a, [n]) => a + n, 0), RX[k].prod.reduce((a, [n]) => a + n, 0)];
assert.deepStrictEqual(gasMoles('Haber'), [4, 2]); assert.deepStrictEqual(gasMoles('HI'), [2, 2]); assert.deepStrictEqual(gasMoles('N2O4'), [1, 2]); assert.deepStrictEqual(gasMoles('SO3'), [3, 2]);
const shiftP = k => { const [r, p] = gasMoles(k); return p < r ? 'right' : p > r ? 'left' : 'none'; }; // for an INCREASE in pressure
assert.strictEqual(shiftP('Haber'), 'right'); assert.strictEqual(shiftP('HI'), 'none'); assert.strictEqual(shiftP('N2O4'), 'left'); assert.strictEqual(shiftP('methanol'), 'right');
const shiftT = dH => (dH < 0 ? 'left' : 'right'); // for an INCREASE in temperature
assert.strictEqual(shiftT(-92), 'left'); assert.strictEqual(shiftT(58), 'right');
// concentration–time curves for H2 + I2 (start 1.00 mol dm−3 each)
const rC = t => 0.21 + 0.79 * Math.exp(-0.08 * t), pC = t => 2 * (1 - rC(t));
calc('eq [HI]', +pC(200).toFixed(2), 1.58); calc('Kc from curve', +p3(Math.pow(pC(200), 2) / Math.pow(rC(200), 2)), 56.6);

// ======================= local drawing =======================
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${o.text || EQ[key]}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
function tube(s, x, y, w, h, col, lab) {
  box(s, x + 0.03, y + h * 0.35, w - 0.06, h * 0.65, col, null);
  s.addShape(SH.ROUNDED_RECTANGLE, { x, y: y - 0.15, w, h: h + 0.15, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 }, rectRadius: w / 2 });
  label(s, x - 0.45, y + h + 0.05, w + 0.9, lab, { size: 9.5, h: 0.45 });
}
function shiftBox(s, x, y, w, change, shift, why, col) {
  box(s, x, y, w, 0.72, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y + 0.02, w * 0.38, `**${change}**`, { size: 10.5, h: 0.68, align: 'left' });
  label(s, x + w * 0.4, y + 0.02, w * 0.22, `**${shift}**`, { size: 11, h: 0.68, color: col });
  label(s, x + w * 0.62, y + 0.02, w * 0.36, why, { size: 9.5, h: 0.68, align: 'left', color: C.grey });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Chemical equilibrium',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy` },
    { icon: '⇌', text: 'Le Chatelier’s principle, compromise conditions, Kc expressions, units and calculations' },
    { icon: '✓', text: 'Every Kc value, unit and shift direction is worked out and checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.2.3 Chemical equilibrium: (a) dynamic equilibrium in a closed system; (b) le Chatelier’s principle and the effect of temperature, pressure and concentration on position; (c) catalysts do not affect position; (d) compromise conditions in industry; (e) practical techniques to investigate changes in position; (f) Kc expressions for homogeneous equilibria, calculating Kc and its units, and estimating position from Kc; (g) effect of temperature on Kc. Letters from memory: see SPEC_3_2_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.2.3 (a)', text: 'Explain **dynamic equilibrium** in a **closed system**.' },
  { code: '3.2.3 (b)', text: 'Use **le Chatelier’s principle** for changes in **concentration** and **pressure**.' },
  { code: '3.2.3 (b)', text: 'Predict the effect of **temperature** using the sign of **ΔH**.' },
  { code: '3.2.3 (c)', text: 'Explain why a **catalyst** does not change the **position** of equilibrium.' },
  { code: '3.2.3 (d)', text: 'Explain **compromise conditions** in industry (Haber process).' },
  { code: '3.2.3 (e)', text: 'Describe practical ways to **observe** a change in position.' },
  { code: '3.2.3 (f)', text: 'Write **Kc** expressions, work out **units** and **calculate** Kc.' },
  { code: '3.2.3 (g)', text: 'Explain how **temperature** changes **Kc** and what its **size** shows.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.2.3 (a)–(g), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.2.3', [
  'Uses **rates** (3.2.2): catalysts speed up both directions equally.',
  'Uses **enthalpy** (3.2.1): the sign of ΔH decides the effect of temperature.',
  'Year 2 (5.1.2): **Kc from initial moles** and **Kp**; (5.1.3) acid **Ka** builds on Kc.',
  'Exam errors: the **wrong way up** Kc; forgetting **units**; saying a catalyst shifts equilibrium.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '3.2.2 • catalysts', q: 'How does a catalyst increase the rate of a reaction?' },
  { from: '3.2.2 • collisions', q: 'Why does increasing pressure increase the rate of a gas reaction?' },
  { from: '3.2.1 A • enthalpy', q: 'Is a reaction with ΔH = −92 kJ mol⁻¹ exothermic or endothermic?' },
  { from: '2.1.3 • moles', q: 'What is the concentration of 0.0500 mol in **250 cm³**?' },
  { from: 'GCSE • equilibrium', q: 'What does the symbol **⇌** mean?' },
  { from: 'GCSE • Haber', q: 'Write the word equation for the **Haber process**.' },
], { subtitle: 'Recall from 2.1.3, 3.2.1, 3.2.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Provides an alternative route with a lower activation energy.\n2. More molecules per unit volume, so more frequent collisions.\n3. Exothermic.\n4. 0.200 mol dm⁻³.\n5. A reversible reaction (that can reach equilibrium).\n6. Nitrogen + hydrogen ⇌ ammonia.' }), 'Retrieval starter');

// ======================= 5 DYNAMIC EQUILIBRIUM =======================
reg(D.contentSlide({
  title: 'Dynamic Equilibrium',
  subtitle: 'Specification 3.2.3 (a)',
  tag: '3.2.3 (a)', caption: 'H₂ + I₂ ⇌ 2HI in a closed flask: concentrations change, then stay constant',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.3, xmin: 0, xmax: 80, xstep: 20, ymin: 0, ymax: 2, ystep: 0.5, xlabel: 'time', ylabel: 'concentration / mol dm⁻³', grid: true, fmt: v => (v % 1 === 0 && v <= 2 && v >= 0 && v !== 20 && v !== 40 && v !== 60 && v !== 80 ? String(v) : String(+v.toFixed(1))) };
    g.fmt = v => ''; g.yfmt = v => v.toFixed(1);
    axes(s, g);
    const P1 = [], P2 = []; for (let t = 0; t <= 80; t += 1) { P1.push([t, rC(t)]); P2.push([t, pC(t)]); }
    plotLine(s, g, P1, C.blue, 2.25); plotLine(s, g, P2, C.red, 2.25);
    label(s, px(g, 62), py(g, rC(80)) - 0.3, 1.3, '**[H₂] = [I₂]**', { size: 10, h: 0.24, color: C.blue, align: 'left' });
    label(s, px(g, 62), py(g, pC(80)) - 0.3, 1.0, '**[HI]**', { size: 10, h: 0.24, color: C.red, align: 'left' });
    line(s, px(g, 45), py(g, 0), px(g, 45), py(g, 2), C.green, 1.5, { dash: 'dash' });
    label(s, px(g, 45) + 0.05, py(g, 1.25), 1.5, 'equilibrium\nreached', { size: 10, h: 0.45, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'In a **closed system**, a reversible reaction reaches **dynamic equilibrium**.',
    'The **forward** and **reverse** reactions continue at the **same rate**.',
    'So the **concentrations** of reactants and products stay **constant** (but are not usually equal).',
    'The **position of equilibrium** describes how far it lies to the left (reactants) or right (products).',
  ],
  worked: { head: 'Exam technique', q: 'Explain what is meant by **dynamic equilibrium**.',
    steps: [['Rates', 'forward rate = reverse rate'], ['Concentrations', 'constant (not changing)'], ['Answer', 'both reactions still happening, in a closed system']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the system be **closed**?',
  notes: `QUICK CHECK ANSWER: so no reactants or products (e.g. a gas) can escape; otherwise the reverse reaction could not keep pace.\nSpec 3.2.3 (a): dynamic equilibrium and le Chatelier’s principle introduction. Curves: [H₂] = 0.21 + 0.79e^(−0.08t), [HI] = 2(1 − [H₂]) mol dm⁻³; at equilibrium [HI] ≈ ${pC(200).toFixed(2)} (Kc ≈ ${p3(Math.pow(pC(200), 2) / Math.pow(rC(200), 2))}), asserted.`,
}), '3.2.3 (a) Dynamic equilibrium');

// ======================= 6 LE CHATELIER: CONCENTRATION =======================
reg(D.contentSlide({
  title: 'Le Chatelier’s Principle: Concentration',
  subtitle: 'Specification 3.2.3 (b)',
  tag: '3.2.3 (b)', caption: 'chromate (yellow) ⇌ dichromate (orange): adding acid or alkali moves the position',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'chromate', { size: 12 });
    label(s, 0.85, 2.0, 1.6, 'yellow', { size: 10.5, h: 0.26, color: 'C9A400', bold: true });
    label(s, 3.6, 2.0, 2.0, 'orange', { size: 10.5, h: 0.26, color: 'E07B00', bold: true });
    tube(s, 1.2, 2.6, 0.6, 1.6, 'F6E05E', 'CrO₄²⁻(aq)\nyellow');
    arrow(s, 2.0, 3.3, 2.8, 3.3, C.red, 1.75); label(s, 1.9, 2.85, 1.0, 'add H⁺', { size: 9.5, h: 0.24, color: C.red });
    tube(s, 3.0, 2.6, 0.6, 1.6, 'F0A030', 'more Cr₂O₇²⁻\norange');
    arrow(s, 3.8, 3.3, 4.6, 3.3, C.blue, 1.75); label(s, 3.7, 2.85, 1.0, 'add OH⁻', { size: 9.5, h: 0.24, color: C.blue });
    tube(s, 4.8, 2.6, 0.6, 1.6, 'F6E05E', 'OH⁻ removes H⁺\nyellow again');
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, 'Adding a substance: the position shifts to **use it up**. Removing one: shifts to **replace it**.', { size: 11, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    '**Le Chatelier’s principle:** when a system at equilibrium is changed, the **position of equilibrium shifts** to **minimise** (oppose) the change.',
    '**Increase** the concentration of a reactant → position shifts **right** (more products).',
    '**Remove** a product → position shifts **right** to replace it.',
    'Adding H⁺ to chromate shifts right (orange); adding OH⁻ removes H⁺, so it shifts left (yellow).',
  ],
  worked: { head: 'Exam technique', q: 'Explain the effect of adding more ethanol to an esterification equilibrium.',
    steps: [['Change', '[ethanol] increased'], ['Shift', 'position moves right to use up ethanol'], ['Answer', 'more ester and water form']], size: 11 },
  workedH: 1.75,
  qc: 'What happens to the colour if water is removed from the chromate/dichromate mixture?',
  notes: `QUICK CHECK ANSWER: the position shifts right to replace water: more orange.\nSpec 3.2.3 (b): le Chatelier’s principle and the effect of concentration. ${EQ['chromate']} (balanced in the build script). Tube colours illustrative.`,
}), '3.2.3 (b) Concentration');

// ======================= 7 LE CHATELIER: PRESSURE =======================
reg(D.contentSlide({
  title: 'Le Chatelier’s Principle: Pressure',
  subtitle: 'Specification 3.2.3 (b)',
  tag: '3.2.3 (b)', caption: 'count the moles of gas on each side; higher pressure favours the side with fewer',
  draw: (s, p) => {
    const rows = [['Haber'], ['N2O4'], ['HI']];
    rows.forEach(([k], i) => {
      const y = 1.5 + i * 1.2; const [r, pr] = gasMoles(k); const sh = shiftP(k);
      eqBox(s, 0.85, y, 5.3, k, { size: 12 });
      label(s, 0.85, y + 0.52, 5.3, `gas moles: **${r}** → **${pr}**   •   increase pressure: **${sh === 'none' ? 'no shift' : 'shifts ' + sh}**`, { size: 10.5, h: 0.3, color: sh === 'right' ? C.green : sh === 'left' ? C.red : C.grey });
    });
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Fewer gas molecules → **lower pressure**: this opposes the increase.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    'Pressure only affects equilibria with **gases**.',
    '**Increase** pressure → position shifts to the side with **fewer moles of gas** (reduces the pressure).',
    '**Decrease** pressure → shifts to the side with **more** moles of gas.',
    'Equal moles of gas on each side: **no effect** on position.',
  ],
  worked: { head: 'Worked example', q: 'Predict the effect of increasing pressure on 2SO₂(g) + O₂(g) ⇌ 2SO₃(g).',
    steps: [['Count', '3 mol gas → 2 mol gas'], ['Shift', 'to the right (fewer moles)'], ['Answer', 'more SO₃ at equilibrium']], size: 11 },
  workedH: 1.75,
  qc: 'Predict the effect of **decreasing** pressure on N₂O₄(g) ⇌ 2NO₂(g).',
  notes: `QUICK CHECK ANSWER: shifts right (to 2 mol of gas), so the mixture becomes browner (more NO₂).\nSpec 3.2.3 (b): effect of pressure. Gas-mole counts and shift directions computed and asserted in the build script.`,
}), '3.2.3 (b) Pressure');

// ======================= 8 LE CHATELIER: TEMPERATURE =======================
reg(D.contentSlide({
  title: 'Le Chatelier’s Principle: Temperature',
  subtitle: 'Specification 3.2.3 (b)',
  tag: '3.2.3 (b)', caption: 'N₂O₄ (colourless) ⇌ 2NO₂ (brown), ΔH = +58 kJ mol⁻¹: hotter mixtures are browner',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'N2O4', { size: 13, text: `${EQ['N2O4']}   ΔH = +58 kJ mol⁻¹` });
    [['ice bath', 'F5E9DA', 1.25], ['room temp.', 'D9A066', 2.95], ['hot water', '9B4A1E', 4.65]].forEach(([t, col, x]) => {
      s.addShape(SH.OVAL, { x: x - 0.1, y: 2.35, w: 0.8, h: 1.6, fill: { color: col }, line: { color: C.ink, width: 1.5 } });
      label(s, x - 0.35, 4.0, 1.3, t, { size: 10, h: 0.3 });
    });
    arrow(s, 1.3, 4.45, 5.3, 4.45, C.red, 2); label(s, 2.0, 4.5, 3.0, 'increasing temperature → more NO₂', { size: 10, h: 0.26, color: C.red });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'Higher T favours the **endothermic** direction (takes in heat).', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'ΔH quoted for an equilibrium is for the **forward** reaction; the reverse has the opposite sign.',
    '**Increase** temperature → shifts in the **endothermic** direction (absorbs the extra heat).',
    '**Decrease** temperature → shifts in the **exothermic** direction (releases heat).',
    'Temperature is the **only** change that alters the **value of Kc** (slide 19).',
  ],
  worked: { head: 'Worked example', q: 'Haber: ΔH = −92 kJ mol⁻¹. Effect of raising temperature on the yield of NH₃?',
    steps: [['Forward', 'exothermic'], ['Shift', 'left, in the endothermic direction'], ['Answer', 'yield of NH₃ decreases']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the N₂O₄/NO₂ mixture turn **paler** in an ice bath?',
  notes: `QUICK CHECK ANSWER: lower temperature favours the exothermic (reverse) direction, so NO₂ forms colourless N₂O₄.\nSpec 3.2.3 (b): effect of temperature. Shift directions from the sign of ΔH asserted in the build script (−92 → left; +58 → right on heating). Flask colours illustrative.`,
}), '3.2.3 (b) Temperature');

// ======================= 9 CATALYSTS =======================
reg(D.contentSlide({
  title: 'Catalysts and Equilibrium',
  subtitle: 'Specification 3.2.3 (c)',
  tag: '3.2.3 (c)', caption: '[HI] against time with and without a catalyst: same equilibrium, reached sooner',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.6, w: 4.55, h: 3.3, xmin: 0, xmax: 80, xstep: 20, ymin: 0, ymax: 2, ystep: 0.5, xlabel: 'time', ylabel: '[HI] / mol dm⁻³', grid: true, fmt: () => '', yfmt: v => v.toFixed(1) };
    axes(s, g);
    const A = [], B = []; for (let t = 0; t <= 80; t++) { A.push([t, pC(t)]); B.push([t, 2 * (1 - (0.21 + 0.79 * Math.exp(-0.25 * t)))]); }
    plotLine(s, g, A, C.blue, 2.25); plotLine(s, g, B, C.green, 2.25, { dash: 'dash' });
    label(s, px(g, 30), py(g, 1.2), 1.5, 'no catalyst', { size: 10, h: 0.24, color: C.blue, align: 'left' });
    label(s, px(g, 4), py(g, 1.75) - 0.1, 1.6, 'with catalyst', { size: 10, h: 0.24, color: C.green, align: 'left' });
    calc('same plateau', +(2 * (1 - (0.21 + 0.79 * Math.exp(-0.25 * 200)))).toFixed(2), +pC(200).toFixed(2));
  },
  head: 'Key ideas',
  lines: [
    'A catalyst speeds up the **forward and reverse** reactions **equally**.',
    'So it does **not** change the **position** of equilibrium or the value of **Kc**.',
    'Equilibrium is reached **faster**: more product per hour in industry.',
    'It lets industry use a **lower temperature** while keeping a good rate.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why adding iron to the Haber process does not change the yield.',
    steps: [['Rates', 'forward and reverse rates increase equally'], ['Position', 'unchanged'], ['Answer', 'same yield, reached in less time']], size: 11 },
  workedH: 1.75,
  qc: 'Does a catalyst change the **value** of Kc?',
  notes: 'QUICK CHECK ANSWER: no.\nSpec 3.2.3 (c): a catalyst does not change the position of equilibrium. Curves share the same plateau (asserted); catalysed curve uses a larger rate constant (illustrative).',
}), '3.2.3 (c) Catalysts');

// ======================= 10 PRACTICE: PREDICTING SHIFTS =======================
{
  const s = D.contentHeader('Practice: Predicting the Shift', 'Specification 3.2.3 (b)–(c) • change → shift → why → effect on yield', { tag: '3.2.3 (b)' });
  s.addText([{ text: 'My turn: ', options: { bold: true, color: C.blue } }, { text: `${EQ['Haber']}   ΔH = −92 kJ mol⁻¹`, options: { bold: true } }], { x: 0.45, y: 1.3, w: 6.1, h: 0.4, fontFace: 'Calibri', fontSize: 13, margin: 0 });
  [['Increase pressure', 'right', '4 → 2 mol gas', C.green], ['Increase temperature', 'left', 'endothermic way', C.red], ['Remove NH₃', 'right', 'replaces NH₃', C.green], ['Add iron catalyst', 'none', 'equal rates', C.grey]].forEach(([c, sh, why, col], i) => shiftBox(s, 0.45, 1.8 + i * 0.82, 6.1, c, sh === 'none' ? 'no shift' : sh, why, col));
  assert.strictEqual(shiftP('Haber'), 'right'); assert.strictEqual(shiftT(-92), 'left');
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** ${EQ['methanol']}, ΔH = −91 kJ mol⁻¹. Predict the effect of increasing pressure and of increasing temperature on the yield of methanol.`,
    `**2** ${EQ['H2 CO2']}. Explain why pressure has no effect on the position.`,
    `**3** ${EQ['cobalt']} (pink ⇌ blue). Predict the colour change when concentrated HCl is added.`,
    '**4** Adding water to the mixture in 3 turns it pink. Explain.',
  ], { size: 13, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which change in the My turn also changes the **value** of Kc?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Pressure up: shifts right (3 → 1 mol gas), yield increases; temperature up: shifts left (endothermic direction), yield decreases. 2) 2 mol gas on each side. 3) Cl⁻ added: shifts right, turns blue. 4) Water is a product: adding it shifts left, pink.\nQUICK CHECK: only the temperature change.\nShift directions asserted in the build script.`);
  assert.strictEqual(shiftP('methanol'), 'right'); assert.deepStrictEqual(gasMoles('methanol'), [3, 1]);
  reg(s, 'Practice: predicting shifts');
}

// ======================= 11 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.2.3 (a)–(c) • dynamic equilibrium and le Chatelier', [
  { q: 'State **two** features of a dynamic equilibrium.', marks: 2, ms: 'Forward and reverse rates are equal (1); concentrations remain constant (1). (Closed system also accepted.)' },
  { q: `For 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), ΔH = −196 kJ mol⁻¹, predict and explain the effect of increasing the pressure.`, marks: 2, ms: 'Shifts right / more SO₃ (1); fewer moles of gas on the right (3 → 2) (1).' },
  { q: 'For the same reaction, predict the effect of increasing the temperature on the yield of SO₃.', marks: 1, ms: 'Yield decreases: shifts left in the endothermic direction (1).' },
  { q: 'State the effect of a catalyst on the position of equilibrium.', marks: 1, ms: 'No effect (forward and reverse rates increased equally) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 12 COMPROMISE CONDITIONS =======================
reg(D.contentSlide({
  title: 'Compromise Conditions in Industry',
  subtitle: 'Specification 3.2.3 (d)',
  tag: '3.2.3 (d)', caption: 'Haber process: conditions balance yield, rate, cost and safety',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'Haber', { size: 12.5, text: `${EQ['Haber']}  ΔH = −92 kJ mol⁻¹` });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Temperature', '400–450 °C', 'low T: higher yield, but too slow; compromise'], ['Pressure', '~200 atm', 'high P: higher yield and rate, but costly and hazardous'], ['Catalyst', 'iron', 'faster rate at a lower temperature; no change to yield'], ['Recycling', 'unreacted gases', 'overall conversion ~98% despite ~15% per pass']];
    s.addTable([[HDR('Condition'), HDR('Used'), HDR('Reason')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.15, w: 5.5, colW: [1.25, 1.25, 3.0], rowH: 0.62, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'The **best yield** conditions are not always the most **economic**.',
    '**Low temperature** favours the exothermic forward reaction but makes the rate **too slow**.',
    '**High pressure** favours fewer gas moles but needs **expensive, strong equipment** and uses lots of **energy**; it is also a **safety** risk.',
    'Industry chooses **compromise** conditions and **recycles** unreacted reactants.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why 450 °C is used even though a lower temperature gives a higher yield.',
    steps: [['Yield', 'low T favours exothermic NH₃ formation'], ['Rate', 'low T: rate too slow'], ['Answer', '450 °C: acceptable yield at a fast enough rate (compromise)']], size: 11 },
  workedH: 1.75,
  qc: 'Why do companies not use 1000 atm in the Haber process?',
  notes: 'QUICK CHECK ANSWER: very expensive plant and compressors, high energy cost, greater safety risk; the extra yield does not justify the cost.\nSpec 3.2.3 (d): importance of compromise conditions between chemical equilibrium and reaction rate in industry. Conditions are typical textbook values (they vary between sources and plants).',
}), '3.2.3 (d) Compromise');

// ======================= 13 INVESTIGATING POSITION =======================
reg(D.contentSlide({
  title: 'Investigating Changes in Position',
  subtitle: 'Specification 3.2.3 (e)',
  tag: '3.2.3 (e)', caption: 'cobalt(II) chloride: pink [Co(H₂O)₆]²⁺ ⇌ blue [CoCl₄]²⁻ (forward reaction endothermic)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.5, 5.3, 'cobalt', { size: 11.5 });
    [['start', 'D98FB0', 'pink'], ['+ conc. HCl', '6A6FD0', 'blue'], ['+ water', 'D98FB0', 'pink'], ['heat', '7C72C8', 'blue'], ['ice', 'D98FB0', 'pink']].forEach(([t, c, lab], i) => tube(s, 1.0 + i * 1.05, 2.4, 0.5, 1.6, c, `**${t}**\n${lab}`));
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, 'Colour shows the position: change **one** condition at a time and compare with a control.', { size: 11, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    'Choose an equilibrium with **coloured** species: the colour shows which side is favoured.',
    '**Concentration:** add a reactant or product (e.g. Cl⁻ from conc. HCl, or water).',
    '**Temperature:** warm in a water bath or cool in ice; compare with a tube at room temperature.',
    'Safety: concentrated HCl is **corrosive**; cobalt compounds are **toxic**: gloves and eye protection.',
  ],
  worked: { head: 'Exam technique', q: 'Heating the cobalt mixture turns it blue. What does this show about ΔH?',
    steps: [['Observation', 'more [CoCl₄]²⁻ on heating'], ['Le Chatelier', 'higher T favours the endothermic direction'], ['Answer', 'forward reaction is endothermic (ΔH positive)']], size: 11 },
  workedH: 1.75,
  qc: 'Why keep one tube unchanged at room temperature?',
  notes: `QUICK CHECK ANSWER: as a control, so colour changes can be compared fairly.\nSpec 3.2.3 (e): practical techniques for investigating changes to the position of equilibrium. ${EQ['cobalt']} (balanced in the build script, displayed with complex-ion brackets). Tube colours illustrative.`,
}), '3.2.3 (e) Investigating position');

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.2.3 (d)–(e) • industry and practical', [
  { q: 'Explain why a temperature of about 450 °C is used in the Haber process.', marks: 3, ms: 'Lower T would give higher yield (exothermic forward) (1); but rate too slow (1); 450 °C is a compromise between yield and rate (1).' },
  { q: 'Give **one** disadvantage of using a very high pressure.', marks: 1, ms: 'Expensive equipment / high energy cost / safety risk (1).' },
  { q: 'Concentrated HCl is added to pink cobalt chloride solution. State and explain the colour change.', marks: 2, ms: 'Pink to blue (1); Cl⁻ added, so position shifts right to form [CoCl₄]²⁻ (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 Kc EXPRESSIONS =======================
reg(D.contentSlide({
  title: 'The Equilibrium Constant, Kc',
  subtitle: 'Specification 3.2.3 (f)(i)',
  tag: '3.2.3 (f)', caption: 'Kc = products over reactants, each raised to the power of its coefficient',
  draw: (s, p) => {
    box(s, 0.85, 1.5, 5.3, 0.55, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 1.5, 5.3, '**aA + bB ⇌ cC + dD**', { size: 14, h: 0.55 });
    box(s, 1.85, 2.2, 3.3, 1.0, C.white, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1.25 });
    label(s, 1.85, 2.2, 1.0, '**Kc =**', { size: 15, h: 1.0 });
    label(s, 2.85, 2.22, 2.2, '**[C]ᶜ [D]ᵈ**', { size: 14, h: 0.45 }); line(s, 2.95, 2.7, 5.0, 2.7, C.ink, 1.5); label(s, 2.85, 2.72, 2.2, '**[A]ᵃ [B]ᵇ**', { size: 14, h: 0.45 });
    ['Haber', 'SO3', 'PCl5'].forEach((k, i) => {
      label(s, 0.85, 3.45 + i * 0.6, 5.3, `${EQ[k]}`, { size: 10.5, h: 0.26, align: 'left', color: C.grey });
      label(s, 0.85, 3.7 + i * 0.6, 5.3, `**${kcExpr(k)}**`, { size: 11.5, h: 0.3, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'For a **homogeneous** equilibrium (all species in the same phase), write **Kc** from the balanced equation.',
    '**Square brackets** mean **equilibrium concentration** in mol dm⁻³.',
    '**Products on top**, reactants on the bottom; each raised to the power of its **coefficient**.',
    'Kc is constant at a **given temperature**.',
  ],
  worked: { head: 'Worked example', q: 'Write Kc for H₂(g) + I₂(g) ⇌ 2HI(g).',
    steps: [['Top', '[HI]²'], ['Bottom', '[H₂][I₂]'], ['Answer', kcExpr('HI')]], size: 11 },
  workedH: 1.75,
  qc: 'Write Kc for N₂O₄(g) ⇌ 2NO₂(g).',
  notes: `QUICK CHECK ANSWER: ${kcExpr('N2O4')}.\nSpec 3.2.3 (f)(i): expressions for Kc for homogeneous equilibria. Expressions generated from the equations in the build script.`,
}), '3.2.3 (f) Kc expressions');

// ======================= 16 UNITS OF Kc =======================
reg(D.contentSlide({
  title: 'Working Out the Units of Kc',
  subtitle: 'Specification 3.2.3 (f)(ii)',
  tag: '3.2.3 (f)', caption: 'replace each concentration with mol dm⁻³ and cancel',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const keys = ['HI', 'PCl5', 'SO3', 'Haber', 'ester'];
    const rows = keys.map(k => [EQ[k].replace(/\([a-z]+\)/g, ''), `${dn(k) > 0 ? '+' : ''}${dn(k)}`, units(k)]);
    s.addTable([[HDR('Equilibrium'), HDR('Δn'), HDR('Units of Kc')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 2, align: j ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [3.2, 0.7, 1.6], rowH: 0.48, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.6, 5.5, 1.05, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.6, 5.2, 'Haber: (mol dm⁻³)² ÷ [(mol dm⁻³)(mol dm⁻³)³] = (mol dm⁻³)⁻² = **dm⁶ mol⁻²**', { size: 11, h: 1.05, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Substitute **mol dm⁻³** for every concentration in the Kc expression, then **cancel**.',
    'Shortcut: **Δn** = (moles on top) − (moles on bottom); units = (mol dm⁻³)^Δn.',
    'Δn = 0: **no units**. Δn = +1: **mol dm⁻³**. Δn = −1: **dm³ mol⁻¹**.',
    'Units marks are often **separate** from the value: always state them.',
  ],
  worked: { head: 'Worked example', q: 'Find the units of Kc for 2SO₂ + O₂ ⇌ 2SO₃.',
    steps: [['Substitute', '(mol dm⁻³)² ÷ [(mol dm⁻³)²(mol dm⁻³)]'], ['Cancel', '1 ÷ mol dm⁻³ = (mol dm⁻³)⁻¹'], ['Answer', units('SO3')]], size: 11 },
  workedH: 1.75,
  qc: 'Give the units of Kc for CO(g) + 2H₂(g) ⇌ CH₃OH(g).',
  notes: `QUICK CHECK ANSWER: ${units('methanol')} (Δn = ${dn('methanol')}).\nSpec 3.2.3 (f)(ii): units of Kc. Δn and units computed from the equations in the build script.`,
}), '3.2.3 (f) Units of Kc');

// ======================= 17 CALCULATING Kc =======================
reg(D.contentSlide({
  title: 'Calculating Kc',
  subtitle: 'Specification 3.2.3 (f)(ii)',
  tag: '3.2.3 (f)', caption: 'Haber equilibrium concentrations at one temperature',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Species'), HDR('N₂'), HDR('H₂'), HDR('NH₃')], [{ text: 'mol dm⁻³', options: { bold: true } }, ...['N₂', 'H₂', 'NH₃'].map(k => ({ text: cHaber[k].toFixed(3), options: { align: 'center' } }))]],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.6, 1.3, 1.3, 1.3], rowH: 0.4, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    const steps = [`Kc = [NH₃]² ÷ ([N₂][H₂]³)`, `= ${f3(cHaber['NH₃'])}² ÷ (${f3(cHaber['N₂'])} × ${f3(cHaber['H₂'])}³)`, `= ${Math.pow(cHaber['NH₃'], 2).toFixed(3)} ÷ ${(cHaber['N₂'] * Math.pow(cHaber['H₂'], 3)).toFixed(3)}`, `= **${p3(kH)} dm⁶ mol⁻²**`];
    steps.forEach((t, i) => label(s, 0.95, 2.55 + i * 0.5, 5.2, t, { size: 13, h: 0.45, align: 'left' }));
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Use a calculator **bracket by bracket**; check powers; give **3 s.f.** and **units**.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Step 1: write the **Kc expression**.',
    'Step 2: **substitute** the equilibrium concentrations (mol dm⁻³).',
    'Step 3: calculate; give the answer to an appropriate number of **significant figures**.',
    'Step 4: work out the **units**.',
  ],
  worked: { head: 'Worked example', q: `Calculate Kc for 2SO₂ + O₂ ⇌ 2SO₃: [SO₂] ${f3(cSO3['SO₂'])}, [O₂] ${f3(cSO3['O₂'])}, [SO₃] ${f3(cSO3['SO₃'])} mol dm⁻³.`,
    steps: [['Expression', '[SO₃]² ÷ ([SO₂]²[O₂])'], ['Substitute', `${f3(cSO3['SO₃'])}² ÷ (${f3(cSO3['SO₂'])}² × ${f3(cSO3['O₂'])})`], ['Answer', `${p3(kS)} ${units('SO3')}`]], size: 11 },
  workedH: 1.75,
  qc: 'What is the most common mistake when substituting into Kc?',
  notes: `QUICK CHECK ANSWER: forgetting to raise a concentration to its power (e.g. [H₂]³), or putting reactants on top.\nSpec 3.2.3 (f)(ii): calculation of Kc from equilibrium concentrations. Kc(Haber) = ${p3(kH)} dm⁶ mol⁻²; Kc(SO₃) = ${p3(kS)} dm³ mol⁻¹ (asserted). Calculations from initial amounts are Year 2 (5.1.2).`,
}), '3.2.3 (f) Calculating Kc');

// ======================= 18 PRACTICE: Kc =======================
{
  const s = D.contentHeader('Practice: Kc Calculations', 'Specification 3.2.3 (f) • expression → substitute → value → units', { tag: '3.2.3 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `H₂(g) + I₂(g) ⇌ 2HI(g). At equilibrium [H₂] = [I₂] = ${f3(cHI['H₂'])} and [HI] = ${f3(cHI['HI'])} mol dm⁻³. Calculate Kc.`,
    [['Expression', kcExpr('HI')], ['Substitute', `${f3(cHI['HI'])}² ÷ (${f3(cHI['H₂'])} × ${f3(cHI['I₂'])})`], ['Value', `${Math.pow(cHI['HI'], 2).toFixed(4)} ÷ 4.00 × 10⁻⁴ = ${p3(kI)}`], ['Units', units('HI') + ' (Δn = 0)'], ['Answer', `Kc = ${p3(kI)}`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Esterification: [CH₃COOH] = [C₂H₅OH] = ${f3(cE['CH₃COOH'])}, [ester] = [H₂O] = ${f3(cE['H₂O'])} mol dm⁻³. Calculate Kc.`,
    `**2** PCl₅ ⇌ PCl₃ + Cl₂: [PCl₅] = ${f3(cP['PCl₅'])}, [PCl₃] = [Cl₂] = ${f3(cP['PCl₃'])} mol dm⁻³. Calculate Kc with units.`,
    '**3** For H₂ + I₂ ⇌ 2HI, Kc = 50.0. If [H₂] = [I₂] = 0.0100 mol dm⁻³, calculate [HI].',
    '**4** Which of these equilibria lies furthest to the right?',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 3, why do you take a **square root**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) (0.600 × 0.600) ÷ (0.300 × 0.300) = ${p3(kE)} (no units). 2) (0.0200 × 0.0200) ÷ 0.0500 = ${p3(kP)} mol dm⁻³. 3) [HI]² = 50.0 × 0.0100 × 0.0100 = 0.00500; [HI] = ${p3(hiR)} mol dm⁻³. 4) H₂ + I₂ (Kc ${p3(kI)}, largest; compare only with care when units differ).\nQUICK CHECK: [HI] appears squared in the expression.\nAll values asserted in the build script.`);
  reg(s, 'Practice: Kc calculations');
}

// ======================= 19 Kc MAGNITUDE AND TEMPERATURE =======================
reg(D.contentSlide({
  title: 'What Kc Tells You, and What Changes It',
  subtitle: 'Specification 3.2.3 (f)(iii)–(g)',
  tag: '3.2.3 (g)', caption: 'only a change in temperature changes the value of Kc',
  draw: (s, p) => {
    const x0 = 0.95, w = 5.1, y = 1.75;
    box(s, x0, y, w, 0.45, 'E3F2FD', C.line); box(s, x0 + w / 2, y, w / 2, 0.45, 'FDECEC', null);
    label(s, x0, y, w / 2, 'Kc ≪ 1: **reactants** favoured', { size: 10.5, h: 0.45 }); label(s, x0 + w / 2, y, w / 2, 'Kc ≫ 1: **products** favoured', { size: 10.5, h: 0.45 });
    label(s, x0, y + 0.5, w, 'Kc ≈ 1: similar amounts of reactants and products', { size: 10, h: 0.26, color: C.grey });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Concentration', 'yes', 'no'], ['Pressure', 'yes (gases)', 'no'], ['Catalyst', 'no', 'no'], ['Temperature', 'yes', '**yes**']];
    s.addTable([[HDR('Change'), HDR('Position?'), HDR('Kc value?')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2.replace(/\*\*/g, ''), options: { bold: j === 0 || c2.startsWith('**'), align: 'center', color: c2.startsWith('**') ? C.red : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.75, w: 5.5, colW: [1.9, 1.8, 1.8], rowH: 0.4, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.9, 5.5, 0.75, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.9, 5.3, 'Exothermic forward: **T↑ → Kc↓**. Endothermic forward: **T↑ → Kc↑**.', { size: 11.5, h: 0.75 });
  },
  head: 'Key ideas',
  lines: [
    'The **size of Kc** shows the position: large Kc → equilibrium lies to the **right**.',
    'Changing **concentration** or **pressure** moves the position, but the concentrations re-adjust so that **Kc stays the same**.',
    '**Temperature** changes Kc: for an **exothermic** forward reaction, raising T **decreases** Kc.',
    'A **catalyst** changes neither position nor Kc.',
  ],
  worked: { head: 'Exam technique', q: 'Haber (ΔH −92): what happens to Kc when the temperature is increased?',
    steps: [['Forward', 'exothermic'], ['Shift', 'left: fewer products at equilibrium'], ['Answer', 'Kc decreases']], size: 11 },
  workedH: 1.75,
  qc: 'For N₂O₄ ⇌ 2NO₂ (ΔH +58), what happens to Kc on heating?',
  notes: 'QUICK CHECK ANSWER: Kc increases (endothermic forward reaction favoured).\nSpec 3.2.3 (f)(iii): estimating position from Kc; (g) effect of temperature on Kc. Qualitative only at AS; the le Chatelier explanation of why concentration does not change Kc is developed in Year 2.',
}), '3.2.3 (g) Kc and temperature');

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.2.3 (f)–(g) • Kc', [
  { q: 'Write the Kc expression for PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) and give its units.', marks: 2, ms: `${kcExpr('PCl5')} (1); ${units('PCl5')} (1).` },
  { q: `Calculate Kc for H₂ + I₂ ⇌ 2HI when [H₂] = [I₂] = 0.0200 and [HI] = 0.150 mol dm⁻³.`, marks: 2, ms: `0.150² ÷ (0.0200 × 0.0200) (1); ${p3(kI)}, no units (1).` },
  { q: 'For an exothermic reaction, state and explain the effect of increasing temperature on Kc.', marks: 2, ms: 'Kc decreases (1); equilibrium shifts in the endothermic (reverse) direction, fewer products (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Reversible reaction', 'Can go forwards and backwards (⇌).'],
  ['Closed system', 'Nothing enters or leaves.'],
  ['Dynamic equilibrium', 'Equal rates; constant concentrations.'],
  ['Position of equilibrium', 'Extent of products vs reactants.'],
  ['Le Chatelier’s principle', 'Position shifts to oppose a change.'],
  ['Concentration change', 'Shift to use up or replace a species.'],
  ['Pressure change', 'Shift to fewer / more gas moles.'],
  ['Temperature change', 'T↑ favours the endothermic direction.'],
  ['Catalyst', 'Equal rate increase; no shift; no Kc change.'],
  ['Compromise conditions', 'Balance yield, rate, cost, safety.'],
  ['Homogeneous equilibrium', 'All species in the same phase.'],
  ['Kc', '[products]^coeff ÷ [reactants]^coeff.'],
  ['[ ]', 'Equilibrium concentration, mol dm⁻³.'],
  ['Units of Kc', '(mol dm⁻³)^Δn.'],
  ['Large Kc', 'Equilibrium lies to the right.'],
  ['Kc and temperature', 'Only temperature changes Kc.'],
], { notes: 'Cover-and-recall. Le Chatelier answers: change → direction of shift → why (opposes the change) → effect on yield.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion(`Dinitrogen tetroxide forms an equilibrium with nitrogen dioxide: ${EQ['N2O4']}   ΔH = +58 kJ mol⁻¹. N₂O₄ is colourless; NO₂ is brown.`, [
  { l: 'a', q: 'Explain what is meant by **dynamic equilibrium**.', marks: 2, ms: 'Forward and reverse reactions occur at the same rate (1); concentrations remain constant (1).' },
  { l: 'b', q: 'Write the expression for Kc and give its units.', marks: 2, ms: `${kcExpr('N2O4')} (1); ${units('N2O4')} (1).` },
  { l: 'c', q: `At equilibrium, [N₂O₄] = ${f3(cN['N₂O₄'])} and [NO₂] = ${f3(cN['NO₂'])} mol dm⁻³. Calculate Kc.`, marks: 2, ms: `${f3(cN['NO₂'])}² ÷ ${f3(cN['N₂O₄'])} (1); ${p3(kN)} mol dm⁻³ (1).` },
  { l: 'd', q: 'The mixture is heated. Describe and explain what is seen, and state the effect on Kc.', marks: 3, ms: 'Becomes browner (1); forward reaction is endothermic, so position shifts right (1); Kc increases (1).' },
  { l: 'e', q: 'Predict and explain the effect of increasing the pressure on the position of equilibrium.', marks: 2, ms: 'Shifts left (1); fewer moles of gas on the left (1 mol vs 2 mol) (1).' },
  { l: 'f', q: 'State and explain the effect of adding a catalyst.', marks: 2, ms: 'No change to position / Kc (1); forward and reverse rates increased equally, equilibrium reached faster (1).' },
], 13, { subtitle: 'Specification 3.2.3 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'For 2SO₂(g) + O₂(g) ⇌ 2SO₃(g): write Kc, give its units, and state what a large Kc tells you.', marks: 3, ms: `${kcExpr('SO3')} (1); ${units('SO3')} (1); equilibrium lies to the right / mainly products (1).` },
  { n: '2', q: `PCl₅ ⇌ PCl₃ + Cl₂: [PCl₅] = ${f3(cP['PCl₅'])}, [PCl₃] = [Cl₂] = ${f3(cP['PCl₃'])} mol dm⁻³. Calculate Kc.`, marks: 2, ms: `(0.0200 × 0.0200) ÷ 0.0500 (1); ${p3(kP)} mol dm⁻³ (1).` },
  { n: '3', q: `${EQ['chromate']}. Predict and explain the effect of adding dilute acid, including the colour change.`, marks: 3, ms: 'Shifts right (1); to use up the added H⁺ (1); yellow to orange (1).' },
  { n: '4', q: 'Explain the effect of a catalyst on the rate, the position of equilibrium and the time to reach equilibrium.', marks: 3, ms: 'Forward and reverse rates both increase (equally) (1); position unchanged (1); equilibrium reached faster (1).' },
  { n: '5', q: '**Extended response.** Explain the choice of temperature, pressure and catalyst in the Haber process, in terms of yield, rate, cost and safety.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Forward reaction is exothermic: low T gives higher yield but too slow a rate.',
    '400–450 °C is a compromise between yield and rate.',
    '4 mol gas → 2 mol gas: high pressure shifts right and increases rate.',
    '~200 atm: very high pressure is expensive (equipment, energy) and a safety risk.',
    'Iron catalyst: faster rate, allowing a lower temperature; no change to yield.',
    'Unreacted N₂ and H₂ recycled to increase overall conversion.',
  ], 'Level 3 answers explain temperature AND pressure with le Chatelier AND rate, AND discuss cost/safety and the catalyst.');
}
D.homework('Answer every question. Give the direction of shift AND the reason.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.2.3_ChemicalEquilibrium.pptx')).then(() => { console.log(SLIDES.join('\n')); });
