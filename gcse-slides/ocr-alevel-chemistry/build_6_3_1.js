// build_6_3_1.js — OCR A Level Chemistry A (H432) 6.3.1 Chromatography and qualitative analysis:
// stationary/mobile phases; one-way TLC and Rf values; gas chromatography (retention times, peak areas, proportions,
// calibration curves); test-tube tests for organic functional groups.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_3_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '6.3.1',
  title: 'Chromatography and qualitative analysis',
  subtitle: 'TLC, gas chromatography and tests for functional groups',
  specRange: '6.3.1 (a)–(c)',
  paper: 'Papers 2 and 3',
  keywords: ['Stationary phase', 'Mobile phase', 'Rf value', 'Retention time', 'Peak area', 'Functional group test'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, px, py, points, plotLine } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10, r3 = x => Math.round(x * 1000) / 1000;

// ======================= TLC (checked) =======================
const TLC = { base: 1.0, front: 9.0 }; TLC.solvent = TLC.front - TLC.base; // cm from bottom edge of a 10 cm plate
const STD = [['S1', 2.4], ['S2', 5.2], ['S3', 6.4]]; // spot distance from baseline / cm
const RF = Object.fromEntries(STD.map(([k, d]) => [k, r2(d / TLC.solvent)]));
calc('Rf S1', RF.S1, 0.3); calc('Rf S2', RF.S2, 0.65); calc('Rf S3', RF.S3, 0.8);
const MIX = [2.4, 6.4]; // mixture spots
const mixContains = MIX.map(d => STD.find(([, sd]) => sd === d)[0]);
assert.deepStrictEqual(mixContains, ['S1', 'S3']);
const PR = { front: 7.5, spot: 4.8 }; calc('practice Rf', r2(PR.spot / PR.front), 0.64);
calc('distance from Rf', r1(0.45 * 6.0), 2.7);

// ======================= GC (checked) =======================
const PEAKS = [['A', 2.1, 4.0, 0.4], ['B', 3.4, 6.0, 0.5], ['C', 5.0, 2.5, 0.6]]; // name, tR / min, height, base width / min
const AREA = PEAKS.map(([, , h, w]) => 0.5 * w * h);
const TOT = AREA.reduce((a, b) => a + b, 0);
const PCT = AREA.map(a => r1(a / TOT * 100));
calc('area total', r2(TOT), 3.05); calc('%A', PCT[0], 26.2); calc('%B', PCT[1], 49.2); calc('%C', PCT[2], 24.6);
assert(Math.abs(PCT.reduce((a, b) => a + b, 0) - 100) < 0.11);
// calibration curve (least squares)
const CAL = [[0.10, 12.1], [0.20, 24.3], [0.30, 35.8], [0.40, 48.2], [0.50, 60.1]];
const mx = CAL.reduce((t, [x]) => t + x, 0) / CAL.length, my = CAL.reduce((t, [, y]) => t + y, 0) / CAL.length;
const slope = CAL.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0) / CAL.reduce((t, [x]) => t + (x - mx) ** 2, 0);
const icpt = my - slope * mx;
calc('cal slope', r1(slope), 119.9); calc('cal intercept', r2(icpt), 0.13);
const UNK = 41.5, cUnk = r3((UNK - icpt) / slope); calc('unknown conc', cUnk, 0.345);
// homework/full question GC data: ethanol and propan-1-ol
const FQ = [['ethanol', 1.8, 5.0, 0.6], ['propan-1-ol', 3.1, 3.0, 0.8]];
const fqA = FQ.map(([, , h, w]) => 0.5 * w * h), fqT = fqA[0] + fqA[1];
calc('FQ % ethanol', r1(fqA[0] / fqT * 100), 55.6);

// ======================= FUNCTIONAL GROUP TESTS (checked) =======================
const TESTS = ['bromine water', 'AgNO₃ / ethanol', '2,4-DNP', 'Tollens’', 'Cr₂O₇²⁻/H⁺', 'Na₂CO₃'];
// results: 0 none; 1 positive; 'p' decolourised + white precipitate
const CMP = {
  'hex-1-ene': [1, 0, 0, 0, 0, 0],
  '1-bromobutane': [0, 1, 0, 0, 0, 0],
  'phenol': ['p', 0, 0, 0, 0, 0],
  'propanal': [0, 0, 1, 1, 1, 0],
  'propanone': [0, 0, 1, 0, 0, 0],
  'propan-1-ol': [0, 0, 0, 0, 1, 0],
  '2-methylpropan-2-ol': [0, 0, 0, 0, 0, 0],
  'ethanoic acid': [0, 0, 0, 0, 0, 1],
};
const names = Object.keys(CMP);
const distinguishes = idx => new Set(names.map(n => idx.map(i => CMP[n][i]).join(','))).size === names.length;
let best = null;
for (let mask = 1; mask < 1 << TESTS.length; mask++) {
  const idx = TESTS.map((_, i) => i).filter(i => mask & (1 << i));
  if (distinguishes(idx) && (!best || idx.length < best.length)) best = idx;
}
calc('minimum tests', best.length, 5);
assert(!distinguishes(TESTS.map((_, i) => i).filter(i => i !== 0))); // bromine water is essential
assert(!distinguishes([0, 1, 3, 4, 5])); // Tollens' cannot replace 2,4-DNP here
const BEST = best.map(i => TESTS[i]);
// identify an unknown from results
const identify = res => names.filter(n => CMP[n].every((v, i) => res[i] === undefined || v === res[i]));
assert.deepStrictEqual(identify([0, 0, 1, 0, 0, 0]), ['propanone']);
assert.deepStrictEqual(identify([0, 0, 0, 0, 1, 0]), ['propan-1-ol']);
assert.deepStrictEqual(identify(['p', 0, 0, 0, 0, 0]), ['phenol']);

const ns = { noStates: true };
eq('alkene Br2', [[1, 'C6H12', 'l'], [1, 'Br2', 'aq']], [[1, 'C6H12Br2', 'l']]);
eq('phenol Br2', [[1, 'C6H5OH', 'aq'], [3, 'Br2', 'aq']], [[1, 'C6H2Br3OH', 's'], [3, 'HBr', 'aq']]);
eq('hydrolysis', [[1, 'C4H9Br', 'l'], [1, 'H2O', 'l']], [[1, 'C4H9OH', 'aq'], [1, 'H^+', 'aq'], [1, 'Br^-', 'aq']]);
eq('AgBr', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('tollens', [[1, 'Ag(NH3)2^+', 'aq'], [1, 'e-', '']], [[1, 'Ag', 's'], [2, 'NH3', 'aq']], ns);
eq('ald ox', [[1, 'CH3CH2CHO'], [1, '[O]']], [[1, 'CH3CH2COOH']], ns);
eq('alc ox', [[1, 'CH3CH2CH2OH'], [1, '[O]']], [[1, 'CH3CH2CHO'], [1, 'H2O']], ns);
eq('carbonate', [[2, 'CH3COOH', 'aq'], [1, 'Na2CO3', 'aq']], [[2, 'CH3COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);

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
const SPOT = ['1565C0', 'C62828', '2E7D32'];
// TLC plate: lanes = [[label, [distances]]], scale inches per cm
function plate(s, x, y, lanes, o = {}) {
  const k = o.k || 0.36, W = lanes.length * 0.62 + 0.3, H = 10 * k, yb = cm => y + H - cm * k;
  box(s, x, y, W, H, 'FFFFFF', C.ink, { lw: 1.5 });
  line(s, x, yb(TLC.base), x + W, yb(TLC.base), '757575', 1, { dash: 'dash' });
  line(s, x, yb(TLC.front), x + W, yb(TLC.front), C.blue, 1.25, { dash: 'dash' });
  lanes.forEach(([lab, ds], i) => {
    const cx = x + 0.3 + i * 0.62;
    s.addShape(SH.OVAL, { x: cx - 0.05, y: yb(TLC.base) - 0.05, w: 0.1, h: 0.1, fill: { color: '9E9E9E' }, line: { color: '9E9E9E' } });
    ds.forEach(d => { const j = STD.findIndex(([, sd]) => sd === d); s.addShape(SH.OVAL, { x: cx - 0.11, y: yb(TLC.base + d) - 0.09, w: 0.22, h: 0.18, fill: { color: SPOT[j] || C.purple }, line: { color: SPOT[j] || C.purple } }); });
    label(s, cx - 0.3, y + H + 0.04, 0.6, `**${lab}**`, { size: 10, h: 0.24 });
  });
  label(s, x + W + 0.08, yb(TLC.front) - 0.13, 1.4, 'solvent front', { size: 9, h: 0.26, color: C.blue, align: 'left' });
  label(s, x + W + 0.08, yb(TLC.base) - 0.13, 1.4, 'baseline (pencil)', { size: 9, h: 0.26, color: '757575', align: 'left' });
  return { W, H, yb };
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Chromatography and qualitative analysis',
  titleSize: 27,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis • links to PAG 6 and 7` },
    { icon: '◎', text: 'TLC and Rf values, gas chromatography (retention times, peak areas, calibration), tests for functional groups' },
    { icon: '✓', text: 'Rf values, percentages, calibration fit and the minimum set of tests are calculated in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.3.1 Chromatography and qualitative analysis: (a) chromatography: stationary and mobile phases; interpretation of one-way TLC chromatograms in terms of Rf values; (b) interpretation of gas chromatograms in terms of (i) retention times, (ii) amounts and proportions of components, including calibration curves of peak area against concentration; (c) qualitative analysis of organic functional groups on a test-tube scale: alkenes (bromine), haloalkanes (silver nitrate in ethanol), phenols (weak acid, no reaction with carbonate), carbonyls (2,4-DNP), aldehydes (Tollens’), primary/secondary alcohols and aldehydes (acidified dichromate), carboxylic acids (carbonate). Letters from memory: see SPEC_6_3_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.3.1 (a)', text: 'Describe **stationary** and **mobile** phases.' },
  { code: '6.3.1 (a)', text: 'Run and interpret **one-way TLC**.' },
  { code: '6.3.1 (a)', text: 'Calculate and use **Rf values**.' },
  { code: '6.3.1 (b)', text: 'Interpret **retention times** in gas chromatography.' },
  { code: '6.3.1 (b)', text: 'Use **peak areas** to find **proportions**.' },
  { code: '6.3.1 (b)', text: 'Use a **calibration curve** to find concentration.' },
  { code: '6.3.1 (c)', text: 'Recall **test-tube tests** for organic functional groups.' },
  { code: '6.3.1 (c)', text: 'Plan a **sequence of tests** to identify an unknown.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.3.1 (a)–(c), letters from memory; PAG 6 (TLC) and PAG 7 (functional group tests).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.3', [
  'Checks the **purity** and identity of products from **6.2.5** synthesis.',
  'Tests come from **4.1.3, 4.2.1, 4.2.2, 6.1.1, 6.1.2, 6.1.3**.',
  'Next: **6.3.2 spectroscopy** (NMR) to determine structures.',
  'Exam errors: measuring Rf from the **plate bottom**; using peak **height** not **area**; “**decolourises**” without the colour change.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.3 • alkenes', q: 'Give the test for a C=C bond and the result.' },
  { from: '4.2.2 • haloalkanes', q: 'Give the colours of AgCl, AgBr and AgI.' },
  { from: '6.1.2 • carbonyls', q: 'What does Tollens’ reagent show, and what is seen?' },
  { from: '6.1.1 • phenols', q: 'Why does phenol not react with sodium carbonate?' },
  { from: '4.2.1 • alcohols', q: 'Which alcohols turn acidified dichromate green?' },
  { from: '6.2.5 • synthesis', q: 'How does a melting point show purity?' },
], { subtitle: 'Recall from 4.1.3, 4.2.1, 4.2.2, 6.1.1, 6.1.2 and 6.2.5 • 6 minutes • no notes', notes: 'ANSWERS\n1. Bromine water: orange → colourless.\n2. White, cream, yellow.\n3. An aldehyde: silver mirror.\n4. Phenol is too weak an acid to release CO₂ from carbonate.\n5. Primary and secondary (not tertiary).\n6. Pure: sharp, at the data value; impure: lower and broader.' }), 'Retrieval starter');

// ======================= 5 CHROMATOGRAPHY PRINCIPLES =======================
reg(D.contentSlide({
  title: 'How Chromatography Separates',
  subtitle: 'Specification 6.3.1 (a)',
  tag: '6.3.1 (a)', caption: 'components spend different times in each phase, so move at different rates',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.3, 2.0, 2.0], ['', 'TLC', 'gas (GC)'], [
      ['stationary', 'silica / alumina on a plate', 'liquid on a solid support in a column'],
      ['mobile', 'solvent', 'unreactive carrier gas (e.g. He, N₂)'],
      ['separates by', 'adsorption', 'solubility (partition)'],
      ['result', 'Rf value', 'retention time'],
    ], { size: 10, rowH: 0.6 });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['Stronger hold by the stationary phase → moves **more slowly**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Stationary phase:** does not move; holds back components.',
    '**Mobile phase:** moves through or over it, carrying components.',
    '**Adsorption (TLC):** components stick to the solid surface to different extents.',
    '**Partition (GC):** components dissolve in the liquid stationary phase to different extents.',
  ],
  worked: { head: 'Exam technique', q: 'Why does a polar compound move slowly on a silica TLC plate?',
    steps: [['Silica', 'polar surface (–OH groups)'], ['Compound', 'strongly adsorbed'], ['Answer', 'small Rf']], size: 11 },
  workedH: 1.75,
  qc: 'Name the mobile phase in gas chromatography.',
  notes: 'QUICK CHECK ANSWER: an unreactive (inert) carrier gas such as helium or nitrogen.\nSpec 6.3.1 (a).',
}), '6.3.1 (a) Principles');

// ======================= 6 TLC METHOD =======================
reg(D.contentSlide({
  title: 'Thin-Layer Chromatography (TLC)',
  subtitle: 'Specification 6.3.1 (a) • PAG 6',
  tag: '6.3.1 (a)', caption: 'a developed plate: one mixture (M) next to three standards',
  draw: (s, p) => {
    plate(s, 1.4, 1.75, [['M', MIX], ['S1', [STD[0][1]]], ['S2', [STD[1][1]]], ['S3', [STD[2][1]]]], { k: 0.34 });
    label(s, 4.6, 3.0, 1.5, `M contains **${mixContains.join(' and ')}**`, { size: 10.5, h: 0.5, align: 'left', color: C.ink });
  },
  head: 'Key ideas',
  lines: [
    'Draw the **baseline in pencil** (ink would run); spot the samples on it.',
    'Solvent level must be **below** the baseline; cover the tank.',
    'Remove when the solvent is near the top; **mark the solvent front** at once.',
    'Colourless spots: view under **UV light** or use **iodine** / ninhydrin.',
  ],
  worked: { head: 'Exam technique', q: 'Why must the solvent be below the baseline?',
    steps: [['Otherwise', 'samples dissolve into the solvent pool'], ['Result', 'no separation on the plate'], ['Answer', 'spots must be above the solvent']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the tank covered with a lid?',
  notes: `QUICK CHECK ANSWER: to keep the atmosphere saturated with solvent vapour so the solvent does not evaporate from the plate.\nSpec 6.3.1 (a); PAG 6. Plate drawn to scale from the Rf values (baseline 1.0 cm, front 9.0 cm).`,
}), '6.3.1 (a) TLC');

// ======================= 7 Rf VALUES =======================
reg(D.contentSlide({
  title: 'Rf Values',
  subtitle: 'Specification 6.3.1 (a)',
  tag: '6.3.1 (a)', caption: 'Rf = spot distance ÷ solvent distance, both measured from the baseline',
  draw: (s, p) => {
    const g = plate(s, 1.2, 1.75, [['M', MIX]], { k: 0.34 });
    const xA = 1.2 + 0.92 + 0.1;
    [[TLC.solvent, C.blue, `solvent ${TLC.solvent.toFixed(1)} cm`], [MIX[1], SPOT[2], `${MIX[1].toFixed(1)} cm`], [MIX[0], SPOT[0], `${MIX[0].toFixed(1)} cm`]].forEach(([d, col, t], i) => {
      const xx = 1.2 - 0.15 - i * 0.28;
      line(s, xx, g.yb(TLC.base), xx, g.yb(TLC.base + d), col, 1.5, { head: true });
    });
    MIX.forEach((d, i) => label(s, 2.17, g.yb(TLC.base + d) - 0.12, 0.8, `**${d.toFixed(1)} cm**`, { size: 9, h: 0.24, color: SPOT[i === 0 ? 0 : 2], align: 'left' }));
    table(s, 3.0, 2.0, 3.1, [1.0, 1.0, 1.1], ['spot', 'distance / cm', 'Rf'], STD.map(([k2, d]) => [k2, d.toFixed(1), RF[k2].toFixed(2)]), { size: 10.5, rowH: 0.45 });
    label(s, 3.0, 3.95, 3.1, `solvent front: ${TLC.solvent.toFixed(1)} cm from baseline`, { size: 9.5, h: 0.26, color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Rf = distance moved by component ÷ distance moved by solvent front.**',
    'Measure both from the **baseline** to the **centre** of the spot.',
    'Rf is always **between 0 and 1** and has no units.',
    'Compare with standards run **on the same plate** with the same solvent.',
  ],
  worked: { head: 'Worked example', q: `Spot moves ${STD[1][1]} cm; solvent ${TLC.solvent.toFixed(1)} cm. Rf?`,
    steps: [['Rf', `${STD[1][1]} ÷ ${TLC.solvent.toFixed(1)}`], ['Value', `${RF.S2.toFixed(2)}`], ['Note', 'no units']], size: 11 },
  workedH: 1.75,
  qc: 'Why might two different compounds have the same Rf value?',
  notes: 'QUICK CHECK ANSWER: they are adsorbed to a similar extent in that solvent; run again with a different solvent to separate them.\nSpec 6.3.1 (a). Rf values calculated in the build.',
}), '6.3.1 (a) Rf');

// ======================= 8 PRACTICE TLC =======================
{
  const s = D.contentHeader('Practice: TLC and Rf', 'Specification 6.3.1 (a) • measure from the baseline', { tag: '6.3.1 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A spot moves ${PR.spot} cm and the solvent front ${PR.front} cm from the baseline. Calculate Rf and decide whether it matches a standard with Rf 0.64.`,
    [['Rf', `${PR.spot} ÷ ${PR.front}`], ['Value', `${r2(PR.spot / PR.front).toFixed(2)}`], ['Compare', 'same as the standard'], ['Answer', 'likely the same compound (confirm with a second solvent)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** A component has Rf 0.45; the solvent moved 6.0 cm. How far did the spot move?',
    '**2** Why is the baseline drawn in pencil?',
    '**3** Explain why a polar compound has a lower Rf on silica.',
    '**4** How could TLC show that a reaction has gone to completion?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What are the units of Rf?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 0.45 × 6.0 = 2.7 cm. 2) Graphite does not dissolve and move with the solvent; ink would. 3) It is more strongly adsorbed onto the polar silica, so it moves more slowly. 4) The starting-material spot is absent from the product lane.\nQUICK CHECK: none (a ratio of distances).');
  reg(s, 'Practice: TLC');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.3.1 (a) • TLC', [
  { q: 'State the stationary phase and the mobile phase in TLC.', marks: 2, ms: 'Silica/alumina on a plate (1); solvent (1).' },
  { q: `A spot moves ${STD[0][1]} cm; the solvent front ${TLC.solvent.toFixed(1)} cm. Calculate Rf.`, marks: 1, ms: `${RF.S1.toFixed(2)} (1).` },
  { q: 'Name the process by which TLC separates components.', marks: 1, ms: 'Adsorption (1).' },
  { q: 'How are colourless spots made visible?', marks: 1, ms: 'UV light / iodine / ninhydrin (1).' },
  { q: 'Why is the solvent front marked immediately?', marks: 1, ms: 'Solvent evaporates; front no longer visible (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 GAS CHROMATOGRAPHY =======================
reg(D.contentSlide({
  title: 'Gas Chromatography: Retention Times',
  subtitle: 'Specification 6.3.1 (b)',
  tag: '6.3.1 (b)', caption: 'a gas chromatogram of a three-component mixture (peaks drawn as triangles)',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.65, w: 4.45, h: 3.0, xmin: 0, xmax: 6, xstep: 1, ymin: 0, ymax: 7, ystep: 1, xlabel: 'retention time / min', ylabel: 'detector response', grid: false };
    axes(s, g);
    PEAKS.forEach(([n, t, h, w], i) => {
      plotLine(s, g, [[0, 0.05], [t - w / 2, 0.05], [t, h], [t + w / 2, 0.05]], SPOT[i], 2);
      label(s, px(g, t) - 0.3, py(g, h) - 0.3, 0.6, `**${n}**`, { size: 10.5, h: 0.24, color: SPOT[i] });
      label(s, px(g, t) - 0.4, py(g, h) - 0.52, 0.8, `${t.toFixed(1)} min`, { size: 8.5, h: 0.22, color: C.grey });
    });
    plotLine(s, g, [[5.3, 0.05], [6, 0.05]], C.grey, 1);
  },
  head: 'Key ideas',
  lines: [
    'Sample is injected, **vaporised** and carried by the gas through a long, heated column.',
    '**Retention time:** time from injection to the detector.',
    'Identify a component by comparing its retention time with a **standard** under the same conditions.',
    'More soluble in the stationary phase → **longer** retention time.',
  ],
  worked: { head: 'Exam technique', q: 'Give two conditions that must be kept the same to compare retention times.',
    steps: [['Column', 'same stationary phase and length'], ['Conditions', 'same temperature and gas flow rate'], ['Then', 'compare with standards']], size: 11 },
  workedH: 1.75,
  qc: 'Which component, A, B or C, interacts most strongly with the stationary phase?',
  notes: 'QUICK CHECK ANSWER: C (longest retention time, 5.0 min).\nSpec 6.3.1 (b)(i). GC can be linked to a mass spectrometer (GC-MS) to identify each component.',
}), '6.3.1 (b) Retention times');

// ======================= 11 PEAK AREAS =======================
reg(D.contentSlide({
  title: 'Gas Chromatography: Proportions',
  subtitle: 'Specification 6.3.1 (b)',
  tag: '6.3.1 (b)', caption: 'peak area ∝ amount: area of a triangle = ½ × base × height',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.7, 1.05, 1.05, 1.1, 1.4], ['peak', 'height', 'base / min', 'area', '% of total'],
      PEAKS.map(([n, , h, w], i) => [n, h.toFixed(1), w.toFixed(1), AREA[i].toFixed(2), PCT[i].toFixed(1)]), { size: 10.5, rowH: 0.48 });
    label(s, 0.85, 3.65, 5.3, `total area = ${TOT.toFixed(2)}`, { size: 10.5, h: 0.28, color: C.blue });
    cream(s, 0.85, 4.1, 5.3, 1.55, ['% of component = its area ÷ total area × 100.', 'Use **area**, not height: a broad low peak can contain more.', 'Assumes the detector responds equally to each component.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'The **area** under each peak is proportional to the **amount** of that component.',
    'Triangle approximation: **½ × base × height**.',
    'Proportion = area ÷ **total** area.',
    'Software usually integrates peak areas automatically.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the percentage of B in the mixture.',
    steps: [['Area B', `½ × 0.5 × 6.0 = ${AREA[1].toFixed(2)}`], ['Total', `${AREA.map(a => a.toFixed(2)).join(' + ')} = ${TOT.toFixed(2)}`], ['% B', `${PCT[1].toFixed(1)}%`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is peak height alone not a good measure of the amount?',
  notes: 'QUICK CHECK ANSWER: peaks have different widths; the area (height and width together) is proportional to the amount.\nSpec 6.3.1 (b)(ii). Areas and percentages calculated in the build (sum 100%).',
}), '6.3.1 (b) Peak areas');

// ======================= 12 CALIBRATION =======================
reg(D.contentSlide({
  title: 'Calibration Curves',
  subtitle: 'Specification 6.3.1 (b)',
  tag: '6.3.1 (b)', caption: `peak area against concentration for standards; best-fit line by least squares`,
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 3.0, xmin: 0, xmax: 0.6, xstep: 0.1, ymin: 0, ymax: 70, ystep: 10, xlabel: 'concentration / mol dm⁻³', ylabel: 'peak area', grid: true, fmt: v => v.toFixed(1) };
    axes(s, g);
    plotLine(s, g, [[0, icpt], [0.58, icpt + slope * 0.58]], C.blue, 1.75);
    points(s, g, CAL, C.ink);
    line(s, px(g, 0), py(g, UNK), px(g, cUnk), py(g, UNK), C.red, 1, { dash: 'dash' });
    line(s, px(g, cUnk), py(g, UNK), px(g, cUnk), py(g, 0), C.red, 1, { dash: 'dash' });
    label(s, px(g, cUnk) + 0.05, py(g, 6), 1.2, `**${cUnk.toFixed(3)}**`, { size: 9.5, h: 0.24, color: C.red, align: 'left' });
    label(s, px(g, 0) + 0.05, py(g, UNK) - 0.28, 1.5, `**area ${UNK}**`, { size: 9.5, h: 0.24, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Run **standard solutions** of known concentration; measure each peak area.',
    'Plot **area against concentration**: a straight line through (nearly) the origin.',
    'Measure the unknown’s peak area and **read off** its concentration.',
    'Only valid **within** the range of the standards.',
  ],
  worked: { head: 'Worked example', q: `The unknown has peak area ${UNK}. Find its concentration.`,
    steps: [['Line', `area = ${slope.toFixed(1)}c + ${icpt.toFixed(2)}`], ['Solve', `c = (${UNK} − ${icpt.toFixed(2)}) ÷ ${slope.toFixed(1)}`], ['Answer', `${cUnk.toFixed(3)} mol dm⁻³`]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why must the unknown fall within the range of the standards?',
  notes: `QUICK CHECK ANSWER: the line is only known to be straight between the standards; extrapolating may be inaccurate.\nSpec 6.3.1 (b)(ii). Least-squares fit calculated in the build: slope ${slope.toFixed(2)}, intercept ${icpt.toFixed(3)}.`,
}), '6.3.1 (b) Calibration');

// ======================= 13 PRACTICE GC =======================
{
  const s = D.contentHeader('Practice: Gas Chromatography', 'Specification 6.3.1 (b) • retention time identifies, area quantifies', { tag: '6.3.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A mixture of ethanol and propan-1-ol gives peaks: ethanol ${FQ[0][1]} min (height ${FQ[0][2]}, base ${FQ[0][3]} min); propan-1-ol ${FQ[1][1]} min (height ${FQ[1][2]}, base ${FQ[1][3]} min). Find the percentage of ethanol.`,
    [['Area ethanol', `½ × ${FQ[0][3]} × ${FQ[0][2]} = ${fqA[0].toFixed(2)}`], ['Area propanol', `½ × ${FQ[1][3]} × ${FQ[1][2]} = ${fqA[1].toFixed(2)}`], ['Total', `${fqT.toFixed(2)}`], ['% ethanol', `${(fqA[0] / fqT * 100).toFixed(1)}%`]], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Define retention time.',
    '**2** Suggest why propan-1-ol has a longer retention time than ethanol.',
    '**3** Use the calibration line to find the concentration for a peak area of 30.0.',
    '**4** Give one limitation of GC for identifying an unknown compound.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  calc('your turn conc', r3((30.0 - icpt) / slope), 0.249);
  D.quickCheck(s, 'What is the mobile phase in GC?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Time from injection to detection. 2) Higher boiling point / larger molecule, more soluble in (interacts more with) the stationary phase. 3) (30.0 − ${icpt.toFixed(2)}) ÷ ${slope.toFixed(1)} = ${r3((30.0 - icpt) / slope).toFixed(3)} mol dm⁻³. 4) Similar compounds may have similar retention times; new compounds have no standard (use GC-MS).\nQUICK CHECK: an inert carrier gas.`);
  reg(s, 'Practice: GC');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.3.1 (b) • gas chromatography', [
  { q: 'Define the term retention time.', marks: 1, ms: 'Time from injection of the sample to its detection (1).' },
  { q: 'Describe the stationary phase in GC.', marks: 1, ms: 'Liquid (or solid) coated on an inert solid support in the column (1).' },
  { q: `Peaks of area ${AREA.map(a => a.toFixed(2)).join(', ')}. Calculate the percentage of the first component.`, marks: 2, ms: `Total ${TOT.toFixed(2)} (1); ${PCT[0].toFixed(1)}% (1).` },
  { q: 'Explain how a calibration curve is used to find a concentration.', marks: 2, ms: 'Plot peak area against concentration for standards (1); read the unknown’s concentration from its area (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 FUNCTIONAL GROUP TESTS =======================
reg(D.contentSlide({
  title: 'Tests for Organic Functional Groups',
  subtitle: 'Specification 6.3.1 (c) • PAG 7',
  tag: '6.3.1 (c)', caption: 'test-tube scale tests; record the full observation, including colours',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.3, 1.75, 2.25], ['group', 'reagent', 'positive observation'], [
      ['alkene', 'bromine water', 'orange → colourless'],
      ['haloalkane', 'AgNO₃(aq) in ethanol, warm', 'ppt: white Cl / cream Br / yellow I'],
      ['phenol', 'Br₂(aq); Na₂CO₃', 'white ppt; no fizz with CO₃²⁻'],
      ['carbonyl', '2,4-DNP', 'orange precipitate'],
      ['aldehyde', 'Tollens’, warm', 'silver mirror'],
      ['1°/2° alcohol, aldehyde', 'K₂Cr₂O₇ / H₂SO₄, warm', 'orange → green'],
      ['carboxylic acid', 'Na₂CO₃(aq)', 'effervescence (CO₂)'],
    ], { size: 9.5, rowH: 0.52 });
  },
  head: 'Key ideas',
  lines: [
    'Each test is for **one group**; some groups give more than one positive.',
    'Haloalkanes: the halide is released by **hydrolysis**, then forms AgX.',
    'Tollens’: aldehyde is **oxidised**; Ag⁺ is **reduced** to silver.',
    'Phenol is a **weaker** acid than carbonic acid: **no** CO₂ with carbonate.',
  ],
  worked: { head: 'Worked example', q: 'Write the equations for the AgNO₃ test on 1-bromobutane.',
    steps: [['Hydrolysis', EQ['hydrolysis']], ['Precipitate', EQ['AgBr']], ['Seen', 'cream precipitate']], size: 9.5 },
  workedH: 1.75,
  qc: 'Write the half-equation for the silver mirror.',
  notes: `QUICK CHECK ANSWER: ${EQ['tollens']}.\nSpec 6.3.1 (c). Other equations: ${EQ['alkene Br2']}; ${EQ['phenol Br2']}; ${EQ['ald ox']}; ${EQ['carbonate']}.`,
}), '6.3.1 (c) Tests');

// ======================= 16 SEQUENCE OF TESTS =======================
reg(D.contentSlide({
  title: 'Identifying an Unknown',
  subtitle: 'Specification 6.3.1 (c)',
  tag: '6.3.1 (c)', caption: `expected results; the build found ${best.length} tests is the minimum to tell all eight apart`,
  draw: (s, p) => {
    const sym = v => v === 'p' ? 'ppt' : v ? '✓' : '–';
    table(s, 0.85, 1.6, 5.3, [1.6, 0.6, 0.6, 0.6, 0.6, 0.65, 0.65], ['compound', 'Br₂', 'Ag⁺', 'DNP', 'Tol', 'Cr', 'CO₃'], names.map(n => [n, ...CMP[n].map(sym)]), { size: 9, rowH: 0.4 });
    label(s, 0.85, 5.3, 5.3, `minimum set: **${BEST.join(', ')}**`, { size: 9.5, h: 0.32, color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Plan tests so that each compound gives a **different pattern** of results.',
    'Use **2,4-DNP** first for carbonyls, then **Tollens’** or **dichromate** for aldehyde vs ketone.',
    'Dichromate alone separates **1°/2°** alcohols from **3°**.',
    'A compound negative to **every** test here: a 3° alcohol (or alkane).',
  ],
  worked: { head: 'Worked example', q: 'Positive 2,4-DNP; negative Tollens’ and dichromate. Identify.',
    steps: [['DNP', 'carbonyl'], ['No oxidation', 'not an aldehyde'], ['Answer', identify([0, 0, 1, 0, 0, 0])[0] + ' (ketone)']], size: 11 },
  workedH: 1.75,
  qc: 'Which compound in the table turns dichromate green but gives no other positive test?',
  notes: `QUICK CHECK ANSWER: ${identify([0, 0, 0, 0, 1, 0])[0]}.\nSpec 6.3.1 (c). The build searched every subset of the six tests: bromine water, AgNO₃, Na₂CO₃ and both a carbonyl test and dichromate are all needed (${best.length} tests).`,
}), '6.3.1 (c) Unknowns');

// ======================= 17 PRACTICE: TESTS =======================
{
  const s = D.contentHeader('Practice: Functional Group Tests', 'Specification 6.3.1 (c) • reagent → observation → group', { tag: '6.3.1 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Compound Q (C₆H₆O) decolourises bromine water giving a white precipitate, but does not fizz with Na₂CO₃. Identify Q.',
    [['Br₂(aq)', 'white ppt: activated aromatic ring'], ['Na₂CO₃', 'no fizz: not a carboxylic acid'], ['Formula', 'C₆H₆O = C₆H₅OH'], ['Answer', `${identify(['p', 0, 0, 0, 0, 0])[0]}`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Describe a test to distinguish propanal from propanone.',
    '**2** Describe a test to distinguish propan-1-ol from 2-methylpropan-2-ol.',
    '**3** Give the observations for 1-chlorobutane and 1-iodobutane with AgNO₃.',
    '**4** Write the equation for ethanoic acid + Na₂CO₃.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is ethanol added in the AgNO₃ test for haloalkanes?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Tollens’: silver mirror with propanal only (or dichromate: green with propanal only). 2) Acidified dichromate, warm: green with propan-1-ol; stays orange with the tertiary alcohol. 3) Chloro: white ppt, slowly; iodo: yellow ppt, fastest. 4) ${EQ['carbonate']}.\nQUICK CHECK: haloalkanes are insoluble in water; ethanol is a common solvent for both.`);
  reg(s, 'Practice: tests');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.3.1 (c) • functional group tests', [
  { q: 'Give the reagent and positive result for a carbonyl group.', marks: 1, ms: '2,4-DNP: orange precipitate (1).' },
  { q: 'Give the reagent and observation that shows an aldehyde.', marks: 1, ms: 'Tollens’: silver mirror (1).' },
  { q: 'How would you show a compound is a phenol, not a carboxylic acid?', marks: 2, ms: 'Br₂(aq): white ppt / decolourised (1); Na₂CO₃: no effervescence (1).' },
  { q: 'Give the observation for a bromoalkane with ethanolic AgNO₃.', marks: 1, ms: 'Cream precipitate (1).' },
  { q: 'Which type of alcohol does not react with acidified dichromate?', marks: 1, ms: 'Tertiary (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Stationary phase', 'Does not move; holds back components.'],
  ['Mobile phase', 'Carries components (solvent or gas).'],
  ['Adsorption', 'Sticking to a solid surface (TLC).'],
  ['Partition', 'Distribution between two phases (GC).'],
  ['Rf value', 'Spot distance ÷ solvent distance.'],
  ['Solvent front', 'Furthest point the solvent reached.'],
  ['Baseline', 'Pencil line where samples are spotted.'],
  ['Retention time', 'Injection to detection time.'],
  ['Peak area', '∝ amount of component.'],
  ['Calibration curve', 'Peak area vs known concentration.'],
  ['Bromine water', 'Alkene: orange → colourless.'],
  ['AgNO₃ / ethanol', 'Haloalkane: AgX precipitate.'],
  ['2,4-DNP', 'Carbonyl: orange precipitate.'],
  ['Tollens’', 'Aldehyde: silver mirror.'],
  ['Acidified dichromate', '1°/2° alcohol, aldehyde: green.'],
  ['Sodium carbonate', 'Carboxylic acid: effervescence.'],
], { notes: 'Cover-and-recall. Always give the full colour change, e.g. orange → green.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('A student makes propanal by oxidising propan-1-ol, and analyses the product.', [
  { l: 'a', q: 'Describe a test that shows the product contains an aldehyde, with the result.', marks: 2, ms: 'Tollens’ reagent, warm (1); silver mirror (1).' },
  { l: 'b', q: 'Write equations for the oxidation of propan-1-ol to propanal and of propanal to propanoic acid, using [O].', marks: 2, ms: `${EQ['alc ox']} (1); ${EQ['ald ox']} (1).` },
  { l: 'c', q: 'Describe a test to show whether any propanoic acid is present, with the result.', marks: 1, ms: 'Na₂CO₃(aq): effervescence if acid present (1).' },
  { l: 'd', q: `TLC of the product: one spot at ${STD[1][1]} cm, solvent front ${TLC.solvent.toFixed(1)} cm. Calculate Rf.`, marks: 1, ms: `${RF.S2.toFixed(2)} (1).` },
  { l: 'e', q: 'GC shows two peaks with areas 3.0 and 0.60. Calculate the percentage of the larger component.', marks: 2, ms: 'Total 3.60 (1); 83.3% (1).' },
  { l: 'f', q: 'Explain how the retention times would be used to identify the two components.', marks: 2, ms: 'Run standards of propanal and propan-1-ol (1); same conditions, match retention times (1).' },
  { l: 'g', q: 'Explain why peak area, not height, is used, and describe how a calibration curve would give the concentration of propanal.', marks: 3, ms: 'Area ∝ amount; peaks differ in width (1); standards of known concentration, plot area vs concentration (1); read off unknown (1).' },
], 13, { subtitle: 'Specification 6.3.1 (a)–(c) • answer every part • 13 marks • about 16 minutes' }), 'Full question');
calc('FQ e %', r1(3.0 / 3.6 * 100), 83.3);

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain the terms stationary phase and mobile phase, using TLC as the example.', marks: 2, ms: 'Stationary: silica/alumina on plate, does not move (1); mobile: solvent that moves up the plate (1).' },
  { n: '2', q: `Spots move ${STD.map(([, d]) => d).join(', ')} cm; solvent front ${TLC.solvent.toFixed(1)} cm. Calculate each Rf.`, marks: 2, ms: `${STD.map(([k2]) => RF[k2].toFixed(2)).join(', ')} (2; 1 for two correct).` },
  { n: '3', q: `GC: ethanol peak height ${FQ[0][2]}, base ${FQ[0][3]} min; propan-1-ol height ${FQ[1][2]}, base ${FQ[1][3]} min. Calculate the percentage of each.`, marks: 3, ms: `Areas ${fqA[0].toFixed(2)} and ${fqA[1].toFixed(2)} (1); ethanol ${(fqA[0] / fqT * 100).toFixed(1)}% (1); propan-1-ol ${(fqA[1] / fqT * 100).toFixed(1)}% (1).` },
  { n: '4', q: 'Describe tests to distinguish: (i) hex-1-ene from hexane; (ii) propanal from propanone.', marks: 4, ms: 'Bromine water (1); hexene decolourises, hexane stays orange (1); Tollens’ (1); silver mirror with propanal only (1).' },
  { n: '5', q: '**Extended response.** Five unlabelled bottles contain hex-1-ene, 1-bromobutane, propanal, propanone and ethanoic acid. Plan a sequence of tests to identify each, with reagents, observations and reasons.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Na₂CO₃(aq): effervescence identifies ethanoic acid.',
    'Bromine water: orange → colourless identifies hex-1-ene.',
    'AgNO₃ in ethanol, warm: cream precipitate identifies 1-bromobutane.',
    '2,4-DNP: orange precipitate for both carbonyls (propanal, propanone).',
    'Tollens’ (or acidified dichromate): silver mirror (green) for propanal only.',
    'Propanone: positive 2,4-DNP only; logical order reduces the number of tests.',
  ], 'Level 3 answers give a logical sequence with every reagent and observation, identifying all five.');
}
D.homework('Answer every question. Give full observations, including colours.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);
calc('HW % propanol', r1(fqA[1] / fqT * 100), 44.4);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.3.1_ChromatographyTests.pptx')).then(() => { console.log(SLIDES.join('\n')); });
