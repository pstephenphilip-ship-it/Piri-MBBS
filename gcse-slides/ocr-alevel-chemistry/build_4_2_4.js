// build_4_2_4.js — OCR A Level Chemistry A (H432) 4.2.4 Analytical techniques:
// infrared spectroscopy (absorptions, identifying alcohols, carbonyls, carboxylic acids), IR and the greenhouse effect,
// breathalysers and pollution monitoring; mass spectrometry (molecular ion, fragmentation); combined analysis.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_2_4.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, Mr, mrCheck, empirical, draw, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.2.4',
  title: 'Analytical techniques',
  subtitle: 'Infrared spectroscopy, mass spectrometry and combined analysis',
  specRange: '4.2.4 (a)–(e)',
  paper: 'Papers 2 and 3',
  keywords: ['Infrared', 'Wavenumber', 'Fingerprint region', 'Molecular ion', 'Fragmentation', 'Combined analysis'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, px, py, plotLine, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);

// ======================= IR DATA (OCR data sheet style) =======================
const IRD = {
  'O–H (alcohol)': [3200, 3600, 'broad'], 'O–H (carboxylic acid)': [2500, 3300, 'very broad'], 'C–H': [2850, 3100, 'sharp'],
  'C=O': [1630, 1820, 'strong, sharp'], 'C–O': [1000, 1300, ''], 'C=C': [1620, 1680, ''],
};
// spectra: peaks [bond, centre, half-width, depth]
const SPEC = {
  ethanol: [['O–H (alcohol)', 3350, 140, 70], ['C–H', 2970, 45, 55], ['C–O', 1050, 30, 65]],
  propanone: [['C–H', 3000, 40, 30], ['C=O', 1715, 28, 85], ['C–O', 1220, 30, 50]],
  ethanoic: [['O–H (carboxylic acid)', 3000, 330, 60], ['C=O', 1710, 30, 85], ['C–O', 1250, 35, 55]],
  unknown1: [['O–H (carboxylic acid)', 2950, 300, 55], ['C=O', 1715, 28, 80]],
  ethanal: [['C–H', 2850, 40, 30], ['C=O', 1730, 25, 85]],
  butanoic: [['O–H (carboxylic acid)', 3000, 320, 55], ['C–H', 2960, 40, 25], ['C=O', 1712, 28, 85], ['C–O', 1230, 35, 45]],
};
// every peak must lie inside its data-sheet range
Object.entries(SPEC).forEach(([n, pk]) => pk.forEach(([b, c]) => { const [lo, hi] = IRD[b]; assert(c >= lo && c <= hi, `${n} ${b} ${c}`); }));
const has = (n, b) => SPEC[n].some(p => p[0] === b);
function identify(n) { // decision rules from the data sheet
  if (has(n, 'O–H (carboxylic acid)') && has(n, 'C=O')) return 'carboxylic acid';
  if (has(n, 'C=O')) return 'aldehyde or ketone';
  if (has(n, 'O–H (alcohol)')) return 'alcohol';
  return 'neither';
}
assert.strictEqual(identify('ethanol'), 'alcohol'); assert.strictEqual(identify('propanone'), 'aldehyde or ketone'); assert.strictEqual(identify('ethanoic'), 'carboxylic acid'); assert.strictEqual(identify('unknown1'), 'carboxylic acid'); assert.strictEqual(identify('butanoic'), 'carboxylic acid');
// ======================= MASS SPECTRA =======================
const ION = { 'CH₃⁺': 'CH3', 'C₂H₅⁺': 'C2H5', 'CHO⁺': 'CHO', 'CH₂OH⁺': 'CH2OH', 'CH₃CO⁺': 'C2H3O', 'C₃H₇⁺': 'C3H7', 'COOH⁺': 'COOH', 'CH₃CHOH⁺': 'C2H5O', 'C₂H₅CO⁺': 'C3H5O' };
const mz = k => Math.round(Mr(ION[k]));
assert.deepStrictEqual(['CH₃⁺', 'C₂H₅⁺', 'CHO⁺', 'CH₂OH⁺', 'CH₃CO⁺', 'C₃H₇⁺', 'COOH⁺', 'CH₃CHOH⁺', 'C₂H₅CO⁺'].map(mz), [15, 29, 29, 31, 43, 43, 45, 45, 57]);
const MS = {
  ethanol: { M: 'C2H6O', peaks: [[15, 10], [27, 20], [29, 25], [31, 100], [45, 50], [46, 25]] },
  propanone: { M: 'C3H6O', peaks: [[15, 25], [27, 8], [42, 10], [43, 100], [58, 30]] },
  propan1ol: { M: 'C3H8O', peaks: [[27, 15], [29, 20], [31, 100], [42, 10], [59, 8], [60, 10]] },
  propan2ol: { M: 'C3H8O', peaks: [[27, 10], [43, 20], [45, 100], [59, 5], [60, 5]] },
  butanoic: { M: 'C4H8O2', peaks: [[27, 30], [29, 20], [41, 30], [43, 40], [45, 25], [60, 100], [73, 30], [88, 10]] },
  butanone: { M: 'C4H8O', peaks: [[15, 10], [27, 15], [29, 25], [43, 100], [57, 15], [72, 25]] },
};
Object.entries(MS).forEach(([n, d]) => { const top = Math.max(...d.peaks.map(p => p[0])); assert.strictEqual(top, Math.round(Mr(d.M)), `${n} M+`); });
const base = n => MS[n].peaks.reduce((a, b) => (b[1] > a[1] ? b : a))[0];
calc('ethanol base', base('ethanol'), mz('CH₂OH⁺')); calc('propanone base', base('propanone'), mz('CH₃CO⁺'));
calc('propan-1-ol base', base('propan1ol'), mz('CH₂OH⁺')); calc('propan-2-ol base', base('propan2ol'), mz('CH₃CHOH⁺'));
// ======================= COMBINED ANALYSIS (checked) =======================
function empFromPercent(pc) { const mol = Object.entries(pc).map(([e, v]) => [e, v / ({ C: 12.0, H: 1.0, O: 16.0 })[e]]); const min = Math.min(...mol.map(m => m[1])); return mol.map(([e, v]) => [e, v / min]); }
const ratio = r => r.map(([e, v]) => [e, Math.round(v)]);
const ex1 = empFromPercent({ C: 54.5, H: 9.1, O: 36.4 }); assert.deepStrictEqual(ratio(ex1), [['C', 2], ['H', 4], ['O', 1]]); ex1.forEach(([, v]) => assert(Math.abs(v - Math.round(v)) < 0.05));
calc('ex1 n', 88 / Mr('C2H4O'), 2); mrCheck('C4H8O2', 'C4H8O2', 88.0);
const ex2 = empFromPercent({ C: 66.7, H: 11.1, O: 22.2 }); assert.deepStrictEqual(ratio(ex2), [['C', 4], ['H', 8], ['O', 1]]); mrCheck('C4H8O', 'C4H8O', 72.0);
const fq = empFromPercent({ C: 60.0, H: 13.3, O: 26.7 }); assert.deepStrictEqual(ratio(fq), [['C', 3], ['H', 8], ['O', 1]]); mrCheck('C3H8O', 'C3H8O', 60.0);
const hwr = (() => { const c = 85.7 / 12.0, h = 14.3 / 1.0; return [c / c, h / c]; })(); calc('HW H:C', Math.round(hwr[1]), 2); calc('HW n', 56 / Mr('CH2'), 4);
assert.strictEqual(empirical('C4H8'), 'CH2'); assert.strictEqual(empirical('C4H8O2'), 'C2H4O');

// ======================= local drawing =======================
function irPlot(s, x, y, w, h, name, o = {}) {
  const g = { x, y, w, h, xmin: -4000, xmax: -500, xstep: 500, ymin: 0, ymax: 100, ystep: 50, xlabel: 'wavenumber / cm⁻¹', ylabel: o.ylab === false ? '' : 'transmittance / %', grid: false, fmt: v => String(-v), yfmt: v => String(v) };
  axes(s, g);
  const T = nu => { let t = 96; SPEC[name].forEach(([, c, hw, d]) => { t -= d * Math.exp(-Math.pow((nu - c) / hw, 2)); }); if (nu < 1500) t -= 10 * Math.abs(Math.sin(nu / 37)) * Math.abs(Math.cos(nu / 23)); return Math.max(4, t); };
  const pts = []; for (let nu = 4000; nu >= 500; nu -= 10) pts.push([-nu, T(nu)]);
  plotLine(s, g, pts, C.blue, 1.5);
  box(s, px(g, -1500), g.y, px(g, -500) - px(g, -1500), g.h, 'EEE9F6', null);
  plotLine(s, g, pts.filter(p => p[0] >= -1500), C.blue, 1.5);
  label(s, px(g, -1500), g.y - 0.22, px(g, -500) - px(g, -1500), 'fingerprint region', { size: 8, h: 0.2, color: C.grey });
  if (o.labels !== false) SPEC[name].forEach(([b, c]) => { if (c < 1500 && !o.cO) return; if (b === 'C–H' && SPEC[name].some(q => q[0].startsWith('O–H (carboxylic'))) return; const yl = py(g, T(c)) + 0.03, lim = py(g, 0) - 0.25, cl = yl > lim; label(s, px(g, -c) - 0.6 - (cl ? 0.7 : 0) - (g.h < 2 && b.startsWith('O–H') ? 0.8 : 0), cl ? lim : yl, 1.2, `**${b.replace(' (alcohol)', '').replace(' (carboxylic acid)', ' (acid)')}**`, { size: 8.5, h: 0.22, color: C.red }); });
  return g;
}
function msPlot(s, x, y, w, h, name, o = {}) {
  const top = Math.max(...MS[name].peaks.map(p => p[0]));
  const xmax = Math.ceil((top + 8) / 10) * 10;
  const g = { x, y, w, h, xmin: 10, xmax, xstep: 10, ymin: 0, ymax: 100, ystep: 50, xlabel: 'm/z', ylabel: o.ylab === false ? '' : 'relative abundance / %', grid: false, yfmt: v => String(v) };
  axes(s, g);
  MS[name].peaks.forEach(([m, a]) => { line(s, px(g, m), py(g, 0), px(g, m), py(g, a), m === top ? C.red : C.ink, 2.5); if (a >= 20 || m === top) label(s, px(g, m) - 0.25, py(g, a) - 0.22, 0.5, String(m), { size: 8.5, h: 0.2, bold: true, color: m === top ? C.red : C.ink }); });
  return g;
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Analytical techniques',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'IR', text: 'Infrared spectra, mass spectra and combined analysis to identify a compound' },
    { icon: '✓', text: 'Every spectrum is drawn from data; every peak is checked against the data-sheet ranges' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.2.4 Analytical techniques: (a) infrared radiation absorbed by C=O, O–H and C–H bonds in H₂O, CO₂ and CH₄ (greenhouse effect); (b) using IR spectra to identify alcohols (O–H), aldehydes/ketones (C=O) and carboxylic acids (C=O and broad O–H), using the data sheet; (c) IR in breathalysers and monitoring air pollution; (d) mass spectra: molecular ion peak for Mᵣ, fragment peaks for parts of the structure; (e) combined use of elemental analysis, mass spectra and IR spectra to deduce structures. Letters from memory: see SPEC_4_2_4.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.2.4 (a)', text: 'Explain how bonds **absorb infrared** and the link to **global warming**.' },
  { code: '4.2.4 (b)', text: 'Use IR to identify an **alcohol** (O–H).' },
  { code: '4.2.4 (b)', text: 'Use IR to identify an **aldehyde or ketone** (C=O).' },
  { code: '4.2.4 (b)', text: 'Use IR to identify a **carboxylic acid** (C=O and very broad O–H).' },
  { code: '4.2.4 (c)', text: 'Describe IR use in **breathalysers** and **pollution monitoring**.' },
  { code: '4.2.4 (d)', text: 'Use the **molecular ion** peak to find Mᵣ.' },
  { code: '4.2.4 (d)', text: 'Use **fragment ions** to identify parts of a structure.' },
  { code: '4.2.4 (e)', text: 'Combine **% composition**, MS and IR to **deduce a structure**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.2.4 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.2.4', [
  'Uses **functional groups** and **oxidation** (4.2.1) and **empirical formulae** (2.1.3).',
  'Mass spectrometry of **elements** (2.1.1) extends to **molecules** here.',
  'Year 2 (6.3.2) adds **NMR** to the same "combine the evidence" approach.',
  'Exam errors: quoting a single wavenumber with no **bond**; confusing **acid O–H** with **alcohol O–H**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.3 • formulae', q: 'How do you find an **empirical formula** from % by mass?' },
  { from: '2.1.1 • MS', q: 'What does a mass spectrometer measure on the x-axis?' },
  { from: '4.2.1 • oxidation', q: 'What does a **secondary alcohol** oxidise to?' },
  { from: '4.1.1 • groups', q: 'Name the functional group in **CH₃COOH**.' },
  { from: '2.2.2 B • polarity', q: 'Which bonds in water are **polar**?' },
  { from: 'GCSE • climate', q: 'Name **three** greenhouse gases.' },
], { subtitle: 'Recall from 2.1.1, 2.1.3, 2.2.2, 4.1.1, 4.2.1 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Divide each % by Aᵣ, then divide by the smallest; find the whole-number ratio.\n2. Mass-to-charge ratio, m/z.\n3. A ketone.\n4. Carboxylic acid (–COOH).\n5. O–H bonds.\n6. CO₂, CH₄, H₂O (also N₂O).' }), 'Retrieval starter');

// ======================= 5 IR BASICS =======================
reg(D.contentSlide({
  title: 'Infrared Spectroscopy',
  subtitle: 'Specification 4.2.4 (b)',
  tag: '4.2.4 (b)', caption: 'characteristic absorptions (data sheet): each bond absorbs in its own wavenumber range',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = Object.entries(IRD).filter(([b]) => b !== 'C=C').map(([b, [lo, hi, t]]) => [b, `${lo}–${hi}`, t]);
    s.addTable([[HDR('Bond'), HDR('Wavenumber / cm⁻¹'), HDR('Shape')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: j ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [2.2, 1.8, 1.5], rowH: 0.42, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.25, 5.5, 1.4, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.3, 5.2, 'Spectra show **transmittance** against **wavenumber** (high on the left). A dip = an **absorption**. Below 1500 cm⁻¹ is the **fingerprint region**: unique to each molecule.', { size: 10.5, h: 1.3, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Covalent bonds **vibrate** (stretch and bend). They **absorb infrared** radiation at frequencies that match their vibration.',
    'Each bond absorbs in a **characteristic range** of wavenumbers (cm⁻¹), depending on **bond strength** and the **masses** of the atoms.',
    'Use the data sheet: identify the **bond** and then the **functional group**.',
    'Look first for **O–H** (3200–3600 / 2500–3300) and **C=O** (1630–1820).',
  ],
  worked: { head: 'Exam technique', q: 'A spectrum has a strong, sharp absorption at 1715 cm⁻¹. What does it show?',
    steps: [['Range', '1630–1820 cm⁻¹'], ['Bond', 'C=O'], ['Answer', 'an aldehyde, ketone or carboxylic acid']], size: 11 },
  workedH: 1.75,
  qc: 'Why is almost every organic spectrum dipped near 3000 cm⁻¹?',
  notes: 'QUICK CHECK ANSWER: almost every organic molecule contains C–H bonds (2850–3100 cm⁻¹).\nSpec 4.2.4 (b): identification using characteristic IR absorptions from the data sheet. Ranges as on the OCR data sheet (check the current version).',
}), '4.2.4 (b) IR basics');

// ======================= 6 ALCOHOL SPECTRUM =======================
reg(D.contentSlide({
  title: 'IR Spectrum of an Alcohol: Ethanol',
  subtitle: 'Specification 4.2.4 (b)',
  tag: '4.2.4 (b)', caption: 'broad O–H absorption at about 3350 cm⁻¹; no C=O',
  draw: (s, p) => { irPlot(s, 1.5, 1.6, 4.6, 3.3, 'ethanol', { cO: true }); },
  head: 'Key ideas',
  lines: [
    '**Alcohol O–H:** a **broad** absorption at **3200–3600 cm⁻¹** (broad because of hydrogen bonding).',
    '**C–O** at 1000–1300 cm⁻¹ (but this is in the fingerprint region).',
    '**No** strong absorption at 1630–1820: **no C=O**.',
    'Conclusion: an **alcohol**.',
  ],
  worked: { head: 'Exam technique', q: 'How do you use IR to show an alcohol was oxidised to a ketone?',
    steps: [['Before', 'broad O–H at 3200–3600'], ['After', 'O–H gone; C=O at 1630–1820 appears'], ['Answer', 'quote both bonds and ranges']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the alcohol O–H absorption **broad**?',
  notes: `QUICK CHECK ANSWER: hydrogen bonding between molecules gives a range of O–H bond strengths, so absorption over a wide range.\nSpec 4.2.4 (b)(i). The spectrum is generated from peak data (${SPEC.ethanol.map(p => `${p[0]} ${p[1]}`).join(', ')} cm⁻¹); each peak is asserted to lie within its data-sheet range, and the automatic identification returns "${identify('ethanol')}". Fingerprint shape illustrative.`,
}), '4.2.4 (b) Alcohol spectrum');

// ======================= 7 KETONE SPECTRUM =======================
reg(D.contentSlide({
  title: 'IR Spectrum of a Ketone: Propanone',
  subtitle: 'Specification 4.2.4 (b)',
  tag: '4.2.4 (b)', caption: 'strong, sharp C=O at about 1715 cm⁻¹; no O–H',
  draw: (s, p) => { irPlot(s, 1.5, 1.6, 4.6, 3.3, 'propanone'); },
  head: 'Key ideas',
  lines: [
    '**C=O:** a **strong, sharp** absorption at **1630–1820 cm⁻¹**.',
    '**No** broad O–H above 2500 cm⁻¹.',
    'IR **cannot** easily tell an **aldehyde** from a **ketone**: both have C=O.',
    'Use **mass spectrometry** (fragments) or chemical tests to decide.',
  ],
  worked: { head: 'Exam technique', q: 'Explain how IR shows that a compound is not a carboxylic acid.',
    steps: [['Look', 'region 2500–3300 cm⁻¹'], ['Observe', 'no very broad O–H absorption'], ['Answer', 'C=O present but no acid O–H: aldehyde or ketone']], size: 11 },
  workedH: 1.75,
  qc: 'What would the spectrum of ethanal show that propanone also shows?',
  notes: `QUICK CHECK ANSWER: a strong C=O absorption at about 1730 cm⁻¹ (and C–H near 2850–3000).\nSpec 4.2.4 (b)(ii). Generated from peak data (${SPEC.propanone.map(p => `${p[0]} ${p[1]}`).join(', ')} cm⁻¹), ranges asserted; identification "${identify('propanone')}".`,
}), '4.2.4 (b) Ketone spectrum');

// ======================= 8 ACID SPECTRUM =======================
reg(D.contentSlide({
  title: 'IR Spectrum of a Carboxylic Acid: Ethanoic Acid',
  subtitle: 'Specification 4.2.4 (b)',
  tag: '4.2.4 (b)', caption: 'very broad O–H (2500–3300 cm⁻¹) plus C=O at about 1710 cm⁻¹',
  draw: (s, p) => { irPlot(s, 1.5, 1.6, 4.6, 3.3, 'ethanoic'); },
  head: 'Key ideas',
  lines: [
    '**Acid O–H:** a **very broad** absorption at **2500–3300 cm⁻¹**, often overlapping the C–H peaks.',
    '**C=O** at **1630–1820 cm⁻¹**.',
    'Both together → **carboxylic acid**.',
    'Compare: alcohol O–H is higher (3200–3600) and less broad.',
  ],
  worked: { head: 'Exam technique', q: 'Distinguish ethanol, ethanal and ethanoic acid by IR.',
    steps: [['Ethanol', 'broad O–H 3200–3600, no C=O'], ['Ethanal', 'C=O 1630–1820, no O–H'], ['Ethanoic acid', 'C=O and very broad O–H 2500–3300']], size: 11 },
  workedH: 1.75,
  qc: 'Which absorption confirms that ethanol has been fully oxidised to ethanoic acid?',
  notes: `QUICK CHECK ANSWER: the very broad O–H at 2500–3300 cm⁻¹ together with C=O at 1630–1820 cm⁻¹ (and loss of the alcohol O–H at 3200–3600).\nSpec 4.2.4 (b)(iii). Generated from peak data, ranges asserted; identification "${identify('ethanoic')}".`,
}), '4.2.4 (b) Acid spectrum');

// ======================= 9 PRACTICE: IR =======================
{
  const s = D.contentHeader('Practice: Identifying Functional Groups from IR', 'Specification 4.2.4 (b) • range → bond → functional group', { tag: '4.2.4 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Identify the type of compound from this spectrum.',
    [['~1715', 'C=O (1630–1820)'], ['2500–3300', 'very broad O–H (acid)'], ['Answer', identify('unknown1')]], { size: 13 });
  irPlot(s, 1.35, 3.35, 4.9, 2.4, 'unknown1', { ylab: false });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** A spectrum shows a broad absorption at 3350 cm⁻¹ and nothing at 1700. Identify the group.',
    '**2** Propan-2-ol is refluxed with acidified dichromate. How does the IR spectrum change?',
    '**3** A spectrum has absorptions at 2950 and 1720 cm⁻¹ only. Give two possible types of compound.',
    '**4** Why is the fingerprint region useful?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which **two** regions should you check first in every IR spectrum?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Alcohol (broad O–H, no C=O). 2) Broad O–H at 3200–3600 disappears; C=O at 1630–1820 appears (propanone). 3) Aldehyde or ketone (C–H and C=O; no O–H). 4) Compare with a database of known spectra to identify the exact compound.\nQUICK CHECK: 2500–3600 (O–H) and 1630–1820 (C=O).\nMy-turn spectrum generated from data and identified automatically in the build script.');
  reg(s, 'Practice: IR');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.2.4 (b) • infrared spectra', [
  { q: 'Give the wavenumber range and shape of the O–H absorption in an alcohol.', marks: 2, ms: '3200–3600 cm⁻¹ (1); broad (1).' },
  { q: 'Explain how IR could distinguish propan-1-ol from propanal.', marks: 2, ms: 'Propan-1-ol: broad O–H 3200–3600 (no C=O) (1); propanal: C=O 1630–1820 (no O–H) (1).' },
  { q: 'State the two absorptions that identify a carboxylic acid.', marks: 2, ms: 'C=O at 1630–1820 (1); very broad O–H at 2500–3300 (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 IR IN THE ATMOSPHERE =======================
reg(D.contentSlide({
  title: 'IR in the Atmosphere and in Breathalysers',
  subtitle: 'Specification 4.2.4 (a) and (c)',
  tag: '4.2.4 (a)', caption: 'greenhouse gases absorb IR emitted by the Earth; IR detectors measure specific bonds',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['H₂O', 'O–H'], ['CO₂', 'C=O'], ['CH₄', 'C–H']];
    s.addTable([[HDR('Greenhouse gas'), HDR('Bonds that absorb IR')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [2.5, 3.0], rowH: 0.42, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    [['Breathalysers', 'measure IR absorbed by ethanol bonds (C–H / C–O) in breath: absorbance ∝ concentration'], ['Pollution monitors', 'measure CO and NO from car exhausts and in city air']].forEach(([h, t], i) => {
      const y = 3.45 + i * 1.0;
      box(s, 0.75, y, 5.5, 0.85, i ? 'E3F2FD' : 'E8F5E9', C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, 0.9, y, 1.8, `**${h}**`, { size: 11, h: 0.85, align: 'left' });
      label(s, 2.65, y, 3.5, t, { size: 10.5, h: 0.85, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'The Sun’s radiation warms the Earth; the Earth **re-emits infrared**.',
    'Bonds in **H₂O (O–H)**, **CO₂ (C=O)** and **CH₄ (C–H)** **absorb** this IR; the molecules **vibrate** more and **re-emit** energy, some back to Earth.',
    'This warms the atmosphere: increasing these gases contributes to **global warming**.',
    'IR spectroscopy is used to **measure** ethanol in breath and **CO / NO** in air.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why methane is a greenhouse gas.',
    steps: [['Bonds', 'C–H bonds'], ['Absorb', 'absorb IR radiation from the Earth: bonds vibrate'], ['Answer', 'energy re-emitted, warming the atmosphere']], size: 11 },
  workedH: 1.75,
  qc: 'Why is IR breathalyser evidence accepted in court?',
  notes: 'QUICK CHECK ANSWER: it measures a specific absorption of ethanol precisely, and the reading is proportional to the ethanol concentration.\nSpec 4.2.4 (a): IR absorbed by C=O, O–H and C–H in H₂O, CO₂ and CH₄ and the link to global warming; (c) IR in breathalysers and monitoring air pollution (CO, NO).',
}), '4.2.4 (a)(c) Atmosphere');

// ======================= 12 MASS SPECTROMETRY: MOLECULAR ION =======================
reg(D.contentSlide({
  title: 'Mass Spectrometry: The Molecular Ion',
  subtitle: 'Specification 4.2.4 (d)',
  tag: '4.2.4 (d)', caption: 'mass spectrum of ethanol: molecular ion M⁺ at m/z 46 (red)',
  draw: (s, p) => { msPlot(s, 1.5, 1.6, 4.6, 3.3, 'ethanol'); },
  head: 'Key ideas',
  lines: [
    'Molecules are ionised to **molecular ions**, **M⁺**: C₂H₅OH → [C₂H₅OH]⁺ + e⁻.',
    'The **molecular ion peak** is the peak with the **highest m/z** (ignore a tiny M+1 peak from ¹³C).',
    'Its m/z = the **relative molecular mass**, Mᵣ.',
    'The **tallest** peak is the **base peak** (100%): the most stable fragment.',
  ],
  worked: { head: 'Exam technique', q: 'What is Mᵣ of ethanol from the spectrum?',
    steps: [['Find', 'peak at the highest m/z'], ['Read', 'm/z = 46'], ['Answer', `Mᵣ = 46 (${F('C2H6O')} = ${Mr('C2H6O').toFixed(1)})`]], size: 11 },
  workedH: 1.75,
  qc: 'Which peak is the **base peak** in the ethanol spectrum?',
  notes: `QUICK CHECK ANSWER: m/z ${base('ethanol')} (CH₂OH⁺).\nSpec 4.2.4 (d): molecular ion peak gives Mᵣ. Bar heights are typical (illustrative); the M⁺ peak is asserted to equal the rounded Mᵣ of C₂H₆O and the base peak to equal the CH₂OH⁺ fragment mass.`,
}), '4.2.4 (d) Molecular ion');

// ======================= 13 FRAGMENTATION =======================
reg(D.contentSlide({
  title: 'Fragmentation',
  subtitle: 'Specification 4.2.4 (d)',
  tag: '4.2.4 (d)', caption: 'propanone: the base peak at m/z 43 is CH₃CO⁺',
  draw: (s, p) => {
    msPlot(s, 1.5, 1.6, 4.6, 2.3, 'propanone');
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const ions = ['CH₃⁺', 'C₂H₅⁺', 'CHO⁺', 'CH₂OH⁺', 'CH₃CO⁺', 'C₃H₇⁺', 'COOH⁺'];
    s.addTable([[HDR('m/z'), ...ions.map(i => HDR(String(mz(i))))], [{ text: 'ion', options: { bold: true } }, ...ions.map(i => ({ text: i, options: { align: 'center' } }))]],
      { x: 0.75, y: 4.65, w: 5.5, colW: [0.6, ...Array(7).fill(0.7)], rowH: 0.36, fontFace: 'Calibri', fontSize: 10, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Molecular ions **break up** (fragment) into a **positive ion** and a **radical**; only the **ion** is detected.',
    'e.g. [CH₃COCH₃]⁺ → **CH₃CO⁺** + •CH₃.',
    '**Fragment peaks** show pieces of the structure.',
    'Differences from M⁺ also help: **M − 15** = loss of CH₃.',
  ],
  worked: { head: 'Exam technique', q: 'Identify the ion at m/z 15 in the propanone spectrum.',
    steps: [['Mass', '15'], ['Ion', 'CH₃⁺'], ['Answer', 'from [CH₃COCH₃]⁺ → CH₃⁺ + •COCH₃']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for the formation of the fragment at m/z 31 from ethanol.',
  notes: `QUICK CHECK ANSWER: [CH₃CH₂OH]⁺ → CH₂OH⁺ + •CH₃.\nSpec 4.2.4 (d): fragmentation peaks identify parts of structures. Fragment m/z values computed from formulae with the data-sheet Aᵣ and asserted (${['CH₃⁺', 'C₂H₅⁺', 'CH₂OH⁺', 'CH₃CO⁺', 'COOH⁺'].map(i => `${i} ${mz(i)}`).join(', ')}); propanone M⁺ ${Math.round(Mr('C3H6O'))} asserted.`,
}), '4.2.4 (d) Fragmentation');

// ======================= 14 DISTINGUISHING ISOMERS =======================
reg(D.contentSlide({
  title: 'Mass Spectra of Isomers',
  subtitle: 'Specification 4.2.4 (d)',
  tag: '4.2.4 (d)', caption: 'propan-1-ol (left) and propan-2-ol (right): same M⁺ (60), different fragments',
  draw: (s, p) => {
    label(s, 0.85, 1.45, 2.7, '**propan-1-ol**', { size: 11, h: 0.28 });
    msPlot(s, 1.15, 1.85, 2.3, 2.6, 'propan1ol', { ylab: false });
    label(s, 3.6, 1.45, 2.7, '**propan-2-ol**', { size: 11, h: 0.28 });
    msPlot(s, 3.85, 1.85, 2.3, 2.6, 'propan2ol', { ylab: false });
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, `base peaks: **${base('propan1ol')}** (CH₂OH⁺) vs **${base('propan2ol')}** (CH₃CHOH⁺)`, { size: 11, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    'Structural isomers have the **same M⁺** (same Mᵣ).',
    'They break up **differently**, so their **fragment patterns** differ.',
    'Propan-1-ol gives **CH₂OH⁺ (31)**: –CH₂OH is at the end of the chain.',
    'Propan-2-ol gives **CH₃CHOH⁺ (45)**: loss of CH₃ from the middle carbon.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why propan-2-ol has no large peak at m/z 31.',
    steps: [['Structure', 'OH on the middle carbon: no –CH₂OH group'], ['Fragment', 'CH₂OH⁺ cannot easily form'], ['Answer', 'loses CH₃ to give CH₃CHOH⁺ (45) instead']], size: 11 },
  workedH: 1.75,
  qc: 'Would propanal and propanone have the same molecular ion peak?',
  notes: `QUICK CHECK ANSWER: yes, both m/z 58 (C₃H₆O); they differ in fragments (propanal 29: C₂H₅⁺/CHO⁺; propanone 43: CH₃CO⁺).\nSpec 4.2.4 (d). Both M⁺ asserted = ${Math.round(Mr('C3H8O'))}; base peaks asserted to equal the CH₂OH⁺ and CH₃CHOH⁺ fragment masses. Bar heights illustrative.`,
}), '4.2.4 (d) Isomers');

// ======================= 15 PRACTICE: MS =======================
{
  const s = D.contentHeader('Practice: Interpreting Mass Spectra', 'Specification 4.2.4 (d) • M⁺ → Mᵣ; fragments → parts of the molecule', { tag: '4.2.4 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A ketone C₄H₈O has peaks at m/z 72, 57, 43 and 29. Identify it and the fragments.',
    [['M⁺', `72 = Mᵣ of ${F('C4H8O')}`], ['57', 'C₂H₅CO⁺ (M − CH₃)'], ['43', 'CH₃CO⁺ (M − C₂H₅)'], ['29', 'C₂H₅⁺'], ['Answer', 'butanone, CH₃COCH₂CH₃']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Identify the ions at m/z 15, 29 and 43.',
    '**2** An alcohol has M⁺ at 74. Give its molecular formula.',
    '**3** Butanoic acid shows a peak at m/z 45. Identify the ion.',
    '**4** Write an equation for the fragmentation of [CH₃COCH₃]⁺ to give m/z 43.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the **radical** formed in fragmentation **not** detected?');
  D.notes(s, `YOUR TURN ANSWERS: 1) CH₃⁺; C₂H₅⁺ (or CHO⁺); C₃H₇⁺ (or CH₃CO⁺). 2) C₄H₁₀O (Mᵣ ${Mr('C4H10O').toFixed(1)}). 3) COOH⁺ (${mz('COOH⁺')}). 4) [CH₃COCH₃]⁺ → CH₃CO⁺ + •CH₃.\nQUICK CHECK: it is uncharged, so it is not accelerated or deflected/detected.\nFragment masses asserted in the build script (butanone M⁺ ${Math.round(Mr('C4H8O'))}, C₂H₅CO⁺ ${mz('C₂H₅CO⁺')}).`);
  reg(s, 'Practice: MS');
}

// ======================= 16 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.2.4 (a), (c), (d) • atmosphere and MS', [
  { q: 'Explain why carbon dioxide contributes to global warming.', marks: 2, ms: 'C=O bonds absorb IR radiation (1); re-emitted energy warms the atmosphere (1).' },
  { q: 'State what the molecular ion peak shows.', marks: 1, ms: 'The relative molecular mass, Mᵣ (1).' },
  { q: 'Identify the ion responsible for the peak at m/z 31 in the spectrum of ethanol.', marks: 1, ms: 'CH₂OH⁺ (1).' },
  { q: 'Explain how mass spectrometry distinguishes propan-1-ol from propan-2-ol.', marks: 2, ms: 'Same M⁺ (60) (1); propan-1-ol gives a large peak at 31 (CH₂OH⁺), propan-2-ol at 45 (CH₃CHOH⁺) (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 17 ELEMENTAL ANALYSIS =======================
reg(D.contentSlide({
  title: 'Combined Analysis 1: Elemental Analysis',
  subtitle: 'Specification 4.2.4 (e)',
  tag: '4.2.4 (e)', caption: 'compound A: C 54.5%, H 9.1%, O 36.4% by mass',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['%', '54.5', '9.1', '36.4'], ['÷ Aᵣ', (54.5 / 12).toFixed(2), (9.1 / 1).toFixed(2), (36.4 / 16).toFixed(3)], ['÷ smallest', ...ex1.map(([, v]) => v.toFixed(2))], ['ratio', ...ratio(ex1).map(([, v]) => String(v))]];
    s.addTable([[HDR(''), HDR('C'), HDR('H'), HDR('O')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0 || i === 3, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.6, 1.3, 1.3, 1.3], rowH: 0.42, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 3.85, 5.5, 1.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    [`Empirical formula: ${F('C2H4O')} (Mᵣ ${Mr('C2H4O').toFixed(1)})`, 'Mass spectrum: M⁺ = 88', `n = 88 ÷ ${Mr('C2H4O').toFixed(1)} = 2`, `Molecular formula: **${F('C4H8O2')}**`].forEach((t, i) => label(s, 1.0, 4.0 + i * 0.4, 5.0, t, { size: 12, h: 0.36, align: 'left' }));
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** % composition → **empirical formula** (÷ Aᵣ, ÷ smallest, whole numbers).',
    '**Step 2:** **M⁺** from the mass spectrum → Mᵣ.',
    '**Step 3:** Mᵣ ÷ empirical-formula mass → **molecular formula**.',
    'Then use **IR** and **fragments** to find the structure (next slide).',
  ],
  worked: { head: 'Exam technique', q: 'Why must the % values be divided by Aᵣ?',
    steps: [['Mass %', 'tells grams of each element in 100 g'], ['÷ Aᵣ', 'converts to moles of atoms'], ['Answer', 'formulae are ratios of atoms (moles), not masses']], size: 11 },
  workedH: 1.75,
  qc: 'A compound has empirical formula CH₂ and M⁺ = 56. Give its molecular formula.',
  notes: `QUICK CHECK ANSWER: C₄H₈ (56 ÷ 14.0 = 4).\nSpec 4.2.4 (e): combined use of elemental analysis, mass spectra and IR. Ratios computed in the build script (C : H : O = ${ex1.map(([e, v]) => `${e} ${v.toFixed(2)}`).join(', ')}, all within 0.05 of whole numbers); n = 88 ÷ ${Mr('C2H4O').toFixed(1)} = 2 asserted.`,
}), '4.2.4 (e) Elemental analysis');

// ======================= 18 COMBINED: STRUCTURE =======================
reg(D.contentSlide({
  title: 'Combined Analysis 2: Deducing the Structure',
  subtitle: 'Specification 4.2.4 (e)',
  tag: '4.2.4 (e)', caption: `compound A (${F('C4H8O2')}): IR (top) and mass spectrum (bottom)`,
  draw: (s, p) => {
    irPlot(s, 1.4, 1.6, 4.7, 1.4, 'butanoic', { ylab: false });
    msPlot(s, 1.4, 3.9, 4.7, 1.25, 'butanoic', { ylab: false });
  },
  head: 'Key ideas',
  lines: [
    '**IR:** very broad O–H (2500–3300) and C=O (~1710) → **carboxylic acid**.',
    '**MS:** M⁺ = **88** confirms C₄H₈O₂; fragment **45** = COOH⁺; **43** = C₃H₇⁺.',
    'So A is a **C₃H₇–COOH** acid: **butanoic acid** (or 2-methylpropanoic acid).',
    'Bring **all** the evidence together and state what each piece shows.',
  ],
  worked: { head: 'Exam technique', q: 'How would you lay out a combined-analysis answer?',
    steps: [['Formula', 'empirical → molecular (with working)'], ['IR', 'each absorption → bond → group'], ['MS', 'M⁺ and fragments → structure; then name it']], size: 11 },
  workedH: 1.75,
  qc: 'Which fragment suggests the –COOH group is present?',
  notes: `QUICK CHECK ANSWER: m/z 45, COOH⁺.\nSpec 4.2.4 (e). IR generated from peak data (ranges asserted, identified as "${identify('butanoic')}"); MS M⁺ asserted ${Math.round(Mr('C4H8O2'))}; fragment masses COOH⁺ ${mz('COOH⁺')} and C₃H₇⁺ ${mz('C₃H₇⁺')}. Real butanoic acid has a McLafferty peak at 60 (beyond AS).`,
}), '4.2.4 (e) Deducing structure');

// ======================= 19 PRACTICE: COMBINED =======================
{
  const s = D.contentHeader('Practice: Combined Analysis', 'Specification 4.2.4 (e) • % → empirical → molecular → IR → MS → structure', { tag: '4.2.4 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Compound B: C 66.7%, H 11.1%, O 22.2%; M⁺ 72; IR: 1715 cm⁻¹, no O–H; MS: 43, 57. Identify B.',
    [['Empirical', `C : H : O = ${ratio(ex2).map(r => r[1]).join(' : ')} → ${F('C4H8O')}`], ['Molecular', `72 ÷ ${Mr('C4H8O').toFixed(1)} = 1 → ${F('C4H8O')}`], ['IR', 'C=O, no O–H: aldehyde or ketone'], ['MS', '43 CH₃CO⁺; 57 C₂H₅CO⁺'], ['Answer', 'butanone']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Compound C: C 85.7%, H 14.3%; M⁺ 56; decolourises bromine water. Identify C (two possible structures).',
    '**2** Compound D, C₃H₈O, has a broad IR peak at 3350 cm⁻¹ and a base peak at m/z 31. Identify D.',
    '**3** Compound E, C₃H₆O, has a C=O peak and a base peak at m/z 29. Suggest E.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the **first** step in every combined-analysis question?');
  D.notes(s, `YOUR TURN ANSWERS: 1) CH₂ empirical; 56 ÷ 14.0 = 4 → C₄H₈; an alkene, e.g. but-1-ene or but-2-ene. 2) Propan-1-ol (alcohol O–H; CH₂OH⁺ at 31). 3) Propanal (C=O; base peak 29 = CHO⁺/C₂H₅⁺; propanone would give 43).\nQUICK CHECK: work out the empirical (then molecular) formula.\nRatios asserted in the build script.`);
  reg(s, 'Practice: combined');
}

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.2.4 (e) • combined analysis', [
  { q: 'A compound contains C 85.7% and H 14.3% by mass. Calculate its empirical formula.', marks: 2, ms: 'C 7.14, H 14.3 (1); CH₂ (1).' },
  { q: 'The compound has M⁺ at m/z 56. Give its molecular formula.', marks: 1, ms: 'C₄H₈ (1).' },
  { q: 'A compound C₄H₈O₂ shows a very broad absorption at 2500–3300 cm⁻¹ and one at 1710 cm⁻¹. Identify the functional group and explain.', marks: 3, ms: 'Carboxylic acid (1); very broad O–H of an acid (1); C=O (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Infrared spectroscopy', 'Bonds absorb IR at characteristic wavenumbers.'],
  ['Wavenumber', 'cm⁻¹; the x-axis of an IR spectrum.'],
  ['Transmittance', 'y-axis: dips are absorptions.'],
  ['Alcohol O–H', '3200–3600 cm⁻¹, broad.'],
  ['Acid O–H', '2500–3300 cm⁻¹, very broad.'],
  ['C=O', '1630–1820 cm⁻¹, strong.'],
  ['Fingerprint region', 'Below 1500 cm⁻¹; unique pattern.'],
  ['Greenhouse gas', 'Absorbs IR: H₂O, CO₂, CH₄.'],
  ['Breathalyser', 'IR measures ethanol in breath.'],
  ['Molecular ion, M⁺', 'Highest m/z peak = Mᵣ.'],
  ['Base peak', 'Tallest peak (100%).'],
  ['Fragmentation', 'M⁺ → fragment ion + radical.'],
  ['Fragment ion', 'Detected positive piece, e.g. CH₃CO⁺.'],
  ['m/z', 'Mass-to-charge ratio.'],
  ['Elemental analysis', '% by mass → empirical formula.'],
  ['Combined analysis', 'Use %, MS and IR together.'],
], { notes: 'Cover-and-recall. IR answers: wavenumber range + bond + functional group.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion('Compound X contains C 60.0%, H 13.3% and O 26.7% by mass. Its mass spectrum has M⁺ at m/z 60 and a base peak at m/z 45. Its IR spectrum has a broad absorption at 3350 cm⁻¹ and none between 1630 and 1820 cm⁻¹.', [
  { l: 'a', q: 'Calculate the empirical formula of X.', marks: 3, ms: 'C 5.00, H 13.3, O 1.67 (1); ÷ 1.67: 3 : 8 : 1 (1); C₃H₈O (1).' },
  { l: 'b', q: 'Use the mass spectrum to give the molecular formula of X.', marks: 1, ms: 'Mᵣ 60 = empirical mass, so C₃H₈O (1).' },
  { l: 'c', q: 'Explain what the IR spectrum shows.', marks: 2, ms: 'Broad O–H at 3200–3600: alcohol (1); no C=O (1).' },
  { l: 'd', q: 'Identify the ion at m/z 45 and hence identify X.', marks: 3, ms: 'CH₃CHOH⁺ (1); formed by loss of CH₃ from the carbon bearing OH (1); X is propan-2-ol (1).' },
  { l: 'e', q: 'X is heated under reflux with acidified dichromate. Name the product and describe how its IR spectrum differs from that of X.', marks: 3, ms: 'Propanone (1); broad O–H 3200–3600 absent (1); C=O at 1630–1820 present (1).' },
  { l: 'f', q: 'State what the molecular ion peak represents.', marks: 1, ms: 'The relative molecular mass / the unfragmented ionised molecule (1).' },
], 13, { subtitle: 'Specification 4.2.4 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Explain why carbon dioxide is a greenhouse gas, in terms of its bonds.', marks: 2, ms: 'C=O bonds absorb infrared radiation (1); energy re-emitted / atmosphere warms (1).' },
  { n: '2', q: 'Give the IR evidence that distinguishes ethanol, ethanal and ethanoic acid.', marks: 3, ms: 'Ethanol: broad O–H 3200–3600, no C=O (1); ethanal: C=O 1630–1820, no O–H (1); ethanoic acid: C=O and very broad O–H 2500–3300 (1).' },
  { n: '3', q: 'Identify the fragment ions at m/z 15, 29 and 43.', marks: 3, ms: 'CH₃⁺ (1); C₂H₅⁺ or CHO⁺ (1); C₃H₇⁺ or CH₃CO⁺ (1).' },
  { n: '4', q: 'A hydrocarbon contains 85.7% C by mass and has M⁺ at 56. Find its empirical and molecular formulae.', marks: 3, ms: 'C 7.14, H 14.3 → 1 : 2 (1); CH₂ (1); C₄H₈ (1).' },
  { n: '5', q: '**Extended response.** Explain how IR spectroscopy and mass spectrometry could be used together to distinguish propanal from propanone.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Both C₃H₆O: same Mᵣ, so M⁺ at m/z 58 in both.',
    'IR: both show C=O at 1630–1820 cm⁻¹ and no O–H; IR alone cannot distinguish them (fingerprint region differs).',
    'Propanone: base peak at 43 (CH₃CO⁺), also 15 (CH₃⁺).',
    'Propanal: peaks at 29 (C₂H₅⁺ / CHO⁺) and 57 (M − H).',
    'Fragments differ because the C=O is at the end (aldehyde) or in the middle (ketone).',
    'Compare fingerprint regions with database spectra to confirm.',
  ], 'Level 3 answers explain what IR shows and its limits AND use specific fragment ions to tell them apart.');
}
D.homework('Answer every question. Quote ranges and ions precisely.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.2.4_AnalyticalTechniques.pptx')).then(() => { console.log(SLIDES.join('\n')); });
