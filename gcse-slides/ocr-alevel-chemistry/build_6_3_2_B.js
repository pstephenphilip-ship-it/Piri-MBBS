// build_6_3_2_B.js — OCR A Level Chemistry A (H432) 6.3.2 Spectroscopy, part B: proton NMR and combined techniques.
// 1H NMR: proton environments, chemical shift, relative peak areas, n+1 splitting, predicting spectra; D₂O exchange for O–H/N–H;
// deducing structures from elemental analysis, mass spectra, IR, 13C and 1H NMR. All spectra from nmr_common.js (checked).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_3_2_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, draw } = require('./alevel_common');
const N = require('./nmr_common');

const DECK = {
  code: '6.3.2',
  title: 'Spectroscopy B: proton NMR',
  subtitle: 'Peak areas, n+1 splitting, D₂O exchange and combined techniques',
  specRange: '6.3.2 (b)–(e)',
  paper: 'Papers 2 and 3',
  keywords: ['Proton environment', 'Integration', 'Spin–spin splitting', 'n+1 rule', 'D₂O exchange', 'Combined techniques'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sub = t => t.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const H = k => N.h1(N.M[k]);
const AB = { singlet: 's', doublet: 'd', triplet: 't', quartet: 'q', quintet: 'quin', sextet: 'sext', septet: 'sept', multiplet: 'm' };
const desc = k => H(k).map(p => `δ ${p.d.toFixed(1)} (${p.area}H, ${p.mult})`).join('; ');
const nEnv = k => H(k).length;

// ======================= CHECKS =======================
calc('1H env ethanol', nEnv('ethanol'), 3);
calc('1H env propan-2-ol', nEnv('propan-2-ol'), 3);
calc('1H env methylbenzene', nEnv('methylbenzene'), 2);
assert.strictEqual(N.ratio(H('ethyl ethanoate')), '2 : 3 : 3');
assert.strictEqual(N.ratio(H('methyl propanoate')), '3 : 2 : 3');
// D₂O removes exactly the O–H / N–H peaks
const d2o = k => H(k).filter(p => N.M[k].at[p.atom].sym === 'C');
calc('ethanol peaks after D2O', d2o('ethanol').length, 2);
calc('propanoic acid peaks after D2O', d2o('propanoic acid').length, 2);
calc('ethylamine peaks after D2O', d2o('ethylamine').length, 2);
// C4H8O2 isomers give different patterns
const C4H8O2 = ['ethyl ethanoate', 'methyl propanoate', 'propyl methanoate', 'butanoic acid'];
C4H8O2.forEach(k => assert.strictEqual(N.formula(N.M[k]), 'C4H8O2'));
const patt = k => H(k).map(p => `${p.area}${AB[p.mult]}@${p.d.toFixed(1)}`).join(',');
assert.strictEqual(new Set(C4H8O2.map(patt)).size, C4H8O2.length);
// splitting pattern intensities (Pascal's triangle)
const pascal = n => { const r = [1]; for (let k = 0; k < n; k++) { r.push(0); for (let j = r.length - 1; j > 0; j--) r[j] += r[j - 1]; } return r; };
assert.deepStrictEqual(pascal(3), [1, 3, 3, 1]);
// empirical formula for the combined problem: C 54.5, H 9.1, O 36.4 → C2H4O; M+ 88
const AR = { C: 12.0, H: 1.0, O: 16.0 };
const emp = pc => { const m = Object.fromEntries(Object.entries(pc).map(([k, v]) => [k, v / AR[k]])), mn = Math.min(...Object.values(m)); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Math.round(v / mn)])); };
assert.deepStrictEqual(emp({ C: 54.5, H: 9.1, O: 36.4 }), { C: 2, H: 4, O: 1 });
assert.deepStrictEqual(emp({ C: 80.0, H: 6.7, O: 13.3 }), { C: 8, H: 8, O: 1 });
calc('Mr C8H8O', 8 * 12 + 8 + 16, 120);
calc('13C phenylethanone', N.c13(N.M.phenylethanone).length, 6);
assert.strictEqual(N.formula(N.M.phenylethanone), 'C8H8O');

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
const COLS = ['1565C0', 'C62828', '2E7D32', '6A1B9A', 'EF6C00'];
function h1plot(s, x, y, w, h, name, o = {}) {
  const g = N.spectrumAxes(D, s, x, y, w, h, 'H');
  const ps = o.peaks || H(name);
  N.spectrum(D, s, g, ps, 'H', { colors: COLS, labels: p => `**${p.area}H ${AB[p.mult]}**`, size: 8.5, stagger: o.stagger });
  if (o.title !== false) label(s, x, y - 0.3, w, o.titleText || `**${name}** (${sub(N.formula(N.M[name]))}): ${ps.length} peaks, ratio ${N.ratio(ps)}`, { size: 10, h: 0.26, color: C.ink });
  return ps;
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Spectroscopy B: proton NMR',
  titleSize: 30,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: '¹H', text: 'Proton environments, peak areas, n+1 splitting, D₂O exchange, and deducing structures from combined data' },
    { icon: '✓', text: 'Ratios and splitting patterns found from each structure and checked; spectra simulated from data-sheet ranges' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.3.2 Spectroscopy: (b) high-resolution ¹H NMR: (i) number of proton environments, (ii) types of environment from chemical shift, (iii) relative numbers of each type from peak areas (integration), (iv) number of non-equivalent protons on adjacent carbons from spin–spin splitting (n+1 rule), (v) possible structures; (c) predicting ¹H spectra; (d)(iii) identifying O–H and N–H protons by exchange with D₂O; (e) deducing structures from combined data (elemental analysis, MS, IR, NMR). Letters from memory: see SPEC_6_3_2.md. Shifts are approximate; use the data sheet.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.3.2 (b)', text: 'Count **proton environments**.' },
  { code: '6.3.2 (b)', text: 'Assign **types** of proton from chemical shift.' },
  { code: '6.3.2 (b)', text: 'Use **peak areas** for the **ratio** of protons.' },
  { code: '6.3.2 (b)', text: 'Apply the **n+1 rule** to splitting patterns.' },
  { code: '6.3.2 (c)', text: '**Predict** a ¹H NMR spectrum.' },
  { code: '6.3.2 (d)', text: 'Identify **O–H** and **N–H** using **D₂O**.' },
  { code: '6.3.2 (b)', text: 'Use ¹H NMR to **distinguish isomers**.' },
  { code: '6.3.2 (e)', text: '**Combine** elemental analysis, MS, IR and NMR.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.3.2 (b)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.3', [
  'Follows **part A** (TMS, CDCl₃, ¹³C NMR) and uses **IR / MS** from 4.2.4.',
  '¹H NMR shows **how many H** are in each environment and **what is next to them**.',
  'The final topic: **combined techniques** draw on every organic module.',
  'Exam errors: n counts **own** H; forgetting O–H is a **singlet**; ratio not simplified; δ ranges from memory, not the **data sheet**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '6.3.2 A • NMR', q: 'Why is TMS used as the standard?' },
  { from: '6.3.2 A • NMR', q: 'Why is CDCl₃ used as the solvent?' },
  { from: '6.3.2 A • ¹³C', q: 'How many ¹³C peaks for propan-2-ol?' },
  { from: '4.2.4 • IR', q: 'Give the IR range for the O–H in a carboxylic acid.' },
  { from: '4.2.4 • MS', q: 'What causes a peak at m/z 29 in many mass spectra?' },
  { from: '2.1.3 • formulae', q: 'C 40.0%, H 6.7%, O 53.3%. Empirical formula?' },
], { subtitle: 'Recall from 2.1.3, 4.2.4 and 6.3.2 A • 6 minutes • no notes', notes: 'ANSWERS\n1. One sharp peak, δ = 0, inert, volatile.\n2. No ¹H, so no solvent peak.\n3. Two.\n4. 2500–3300 cm⁻¹ (broad).\n5. C₂H₅⁺ (or CHO⁺).\n6. CH₂O.' }), 'Retrieval starter');

// ======================= 5 ENVIRONMENTS AND AREAS =======================
const ENVS = ['ethanol', 'propan-2-ol', '1-chloropropane', 'propanone', 'methylbenzene', '2-methylpropan-2-ol'];
reg(D.contentSlide({
  title: 'Proton Environments and Peak Areas',
  subtitle: 'Specification 6.3.2 (b)',
  tag: '6.3.2 (b)', caption: 'number of ¹H environments and ratio of peak areas (from the symmetry routine)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [2.2, 1.2, 0.9, 1.0], ['compound', 'formula', 'peaks', 'ratio'], ENVS.map(k => [k, sub(N.formula(N.M[k])), String(nEnv(k)), N.ratio(H(k))]), { size: 10, rowH: 0.48 });
    label(s, 0.85, 5.1, 5.3, 'Ratios listed from **high δ to low δ**; aromatic ring H treated as one multiplet.', { size: 9.5, h: 0.5, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Each **proton environment** gives one peak (or group of peaks).',
    'The **area** under each peak ∝ the **number of H** in that environment.',
    'Areas are shown as an **integration trace** or as numbers.',
    'Give the **simplest** whole-number ratio.',
  ],
  worked: { head: 'Worked example', q: 'Give the number of peaks and their ratio for propan-2-ol.',
    steps: [['Environments', '(CH₃)₂, CH, OH'], ['Areas', '6, 1, 1'], ['Answer', `${nEnv('propan-2-ol')} peaks, ${N.ratio(H('propan-2-ol'))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does 2-methylpropan-2-ol give only two ¹H peaks?',
  notes: `QUICK CHECK ANSWER: the three CH₃ groups are equivalent (9H) and the OH is the other environment (1H).\nSpec 6.3.2 (b)(i), (iii). Environments and areas found by the symmetry routine and asserted for known molecules.`,
}), '6.3.2 (b) Environments');

// ======================= 6 1H SHIFTS =======================
reg(D.contentSlide({
  title: 'Proton Chemical Shifts',
  subtitle: 'Specification 6.3.2 (b)',
  tag: '6.3.2 (b)', caption: 'approximate ¹H chemical shift ranges: always use the data sheet in the exam',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [3.2, 2.1], ['type of proton', 'δ / ppm'], [
      ['R–CH (alkyl)', '0.5–2.0'], ['H–C–C=O, H–C–N, H–C–Ar', '2.0–3.0'], ['H–C–O, H–C–Cl/Br', '3.0–4.3'], ['R–OH, R–NH (variable)', '0.5–5.0'],
      ['alkene C=C–H', '4.5–6.5'], ['phenol OH', '4.5–7.0'], ['aromatic H', '6.5–8.0'], ['aldehyde CHO', '9.0–10.0'], ['carboxylic acid COOH', '10.0–12.0'],
    ], { size: 10, rowH: 0.4 });
  },
  head: 'Key ideas',
  lines: [
    'Protons near **electronegative** atoms are **deshielded**: higher δ.',
    'The C=O group raises δ of protons on the **next** carbon.',
    '**O–H and N–H** shifts vary (hydrogen bonding, concentration).',
    'Aldehyde H (9–10) and COOH (10–12) are very distinctive.',
  ],
  worked: { head: 'Exam technique', q: 'A peak at δ 3.7 with area 3H. Suggest the group.',
    steps: [['Range', '3.0–4.3: H–C–O'], ['3H', 'a CH₃ group'], ['Answer', 'CH₃–O (e.g. methyl ester)']], size: 11 },
  workedH: 1.75,
  qc: 'Which proton type appears at δ 9.7?',
  notes: 'QUICK CHECK ANSWER: an aldehyde H (–CHO).\nSpec 6.3.2 (b)(ii). Ranges approximate, matching the style of the OCR data sheet.',
}), '6.3.2 (b) 1H shifts');

// ======================= 7 SPLITTING =======================
reg(D.contentSlide({
  title: 'Spin–Spin Splitting: the n+1 Rule',
  subtitle: 'Specification 6.3.2 (b)',
  tag: '6.3.2 (b)', caption: 'splitting patterns: relative heights follow Pascal’s triangle',
  draw: (s, p) => {
    ['singlet', 'doublet', 'triplet', 'quartet'].forEach((mlt, i) => {
      const cx = 1.35 + i * 1.3, base = 3.0, c = pascal(i), mx = Math.max(...c);
      c.forEach((v, k) => line(s, cx + (k - i / 2) * 0.17, base, cx + (k - i / 2) * 0.17, base - 1.0 * v / mx, COLS[i], 2.5));
      line(s, cx - 0.5, base, cx + 0.5, base, C.grey, 1);
      label(s, cx - 0.6, base + 0.05, 1.2, `**${mlt}**`, { size: 10, h: 0.24, color: COLS[i] });
      label(s, cx - 0.6, base + 0.3, 1.2, `n = ${i}`, { size: 9.5, h: 0.22, color: C.grey });
      label(s, cx - 0.6, base + 0.52, 1.2, c.join(' : '), { size: 9, h: 0.22, color: C.grey });
    });
    cream(s, 0.85, 4.0, 5.3, 1.65, ['**n** = number of H on **adjacent** carbons (non-equivalent).', 'Peak splits into **n + 1** lines.', 'O–H protons usually appear as **singlets**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Protons on **neighbouring carbons** split each other’s peaks.',
    '**n+1 rule:** n adjacent H → n+1 lines.',
    'Equivalent protons do **not** split each other.',
    'Ethyl group: CH₃ **triplet** + CH₂ **quartet**.',
  ],
  worked: { head: 'Exam technique', q: 'What splitting does the CH of propan-2-ol show?',
    steps: [['Neighbours', 'two CH₃ = 6 H'], ['n + 1', '7'], ['Answer', H('propan-2-ol').find(q => q.area === 1 && N.M['propan-2-ol'].at[q.atom].sym === 'C').mult]], size: 11 },
  workedH: 1.75,
  qc: 'A peak is a triplet. How many H are on the adjacent carbon(s)?',
  notes: 'QUICK CHECK ANSWER: two.\nSpec 6.3.2 (b)(iv). Splitting from the structure: n = H on adjacent carbons in other environments; O–H treated as a singlet.',
}), '6.3.2 (b) Splitting');

// ======================= 8 WORKED SPECTRUM =======================
reg(D.contentSlide({
  title: 'Interpreting a ¹H Spectrum',
  subtitle: 'Specification 6.3.2 (b), (c)',
  tag: '6.3.2 (c)', caption: 'simulated ¹H spectrum of ethyl ethanoate (positions approximate)',
  draw: (s, p) => {
    const ps = h1plot(s, 1.05, 1.95, 4.95, 1.6, 'ethyl ethanoate');
    table(s, 0.85, 4.15, 5.3, [0.7, 0.7, 1.0, 1.4, 1.5], ['δ', 'area', 'splitting', 'neighbours', 'group'], ps.map((q, i) => [q.d.toFixed(1), q.area + 'H', q.mult, ['CH₃ (3H)', 'none', 'CH₂ (2H)'][i], ['O–CH₂', 'CH₃–C=O', 'CH₂–CH₃'][i]]), { size: 9.5, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    'For each peak, use **δ** (type), **area** (how many H) and **splitting** (neighbours).',
    'Quartet + triplet with 2 : 3 areas → **ethyl group** CH₂CH₃.',
    'A 3H **singlet** → CH₃ with no H on the next carbon (e.g. CH₃–C=O).',
    'O–CH₂ at **higher δ** than CH₂ next to C=O.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the CH₃–C=O peak a singlet?',
    steps: [['Neighbour', 'the C=O carbon'], ['H on it', 'none (n = 0)'], ['Answer', 'n + 1 = 1: singlet']], size: 11 },
  workedH: 1.75,
  qc: 'Which peak shows the CH₂ is bonded to oxygen?',
  notes: `QUICK CHECK ANSWER: the quartet at about δ 4.1 (H–C–O range).\nSpec 6.3.2 (b), (c). Predicted: ${desc('ethyl ethanoate')}.`,
}), '6.3.2 Worked spectrum');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Predicting ¹H Spectra', 'Specification 6.3.2 (b), (c) • environments, areas, n+1, δ', { tag: '6.3.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Predict the ¹H NMR spectrum of 1-chloropropane, CH₃CH₂CH₂Cl.',
    [['Environments', `${nEnv('1-chloropropane')}`], ['Ratio', N.ratio(H('1-chloropropane'))], ['Peaks', desc('1-chloropropane')], ['Check', 'CH₂Cl highest δ (H–C–Cl)']], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Predict the ¹H spectrum of ethanol (δ, area, splitting).',
    '**2** Predict the ¹H spectrum of propanal.',
    '**3** How many ¹H peaks for propanone? Explain its splitting.',
    '**4** Predict the splitting of each peak in 2-chloropropane.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Do the CH₂ protons of ethanol split each other?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${desc('ethanol')}. 2) ${desc('propanal')}. 3) One singlet (6 equivalent H; no H on the C=O carbon). 4) ${desc('2-chloropropane')}.\nQUICK CHECK: no: equivalent protons do not split each other.`);
  reg(s, 'Practice: predicting');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.3.2 (b) • ¹H NMR basics', [
  { q: 'State what the relative peak areas in a ¹H spectrum show.', marks: 1, ms: 'Relative number of H in each environment (1).' },
  { q: 'State the n+1 rule.', marks: 1, ms: 'n H on adjacent carbon(s) split a peak into n+1 lines (1).' },
  { q: 'Give the number of peaks and the ratio for ethanol.', marks: 2, ms: `${nEnv('ethanol')} (1); ${N.ratio(H('ethanol'))} (1).` },
  { q: 'Give the splitting of each peak in ethyl ethanoate.', marks: 2, ms: 'Quartet (OCH₂), singlet (CH₃CO), triplet (CH₃) (2; 1 for two).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 D2O =======================
reg(D.contentSlide({
  title: 'O–H and N–H Protons: D₂O Exchange',
  subtitle: 'Specification 6.3.2 (d)',
  tag: '6.3.2 (d)', caption: 'simulated ¹H spectra of ethanol before (top) and after (bottom) shaking with D₂O',
  draw: (s, p) => {
    h1plot(s, 1.05, 1.95, 4.95, 1.2, 'ethanol', { titleText: '**ethanol** in CDCl₃' });
    h1plot(s, 1.05, 3.95, 4.95, 1.2, 'ethanol', { peaks: d2o('ethanol'), titleText: '**after adding D₂O**: O–H peak gone' });
  },
  head: 'Key ideas',
  lines: [
    'O–H and N–H peaks can appear **anywhere** over a wide range and are often **broad**.',
    'Shake the sample with **D₂O**: –OH + D₂O ⇌ –OD + HDO.',
    'D does not absorb in ¹H NMR: the O–H / N–H peak **disappears**.',
    'Compare spectra before and after to **identify** the O–H or N–H peak.',
  ],
  worked: { head: 'Exam technique', q: 'A peak at δ 2.5 disappears with D₂O. What does this show?',
    steps: [['D₂O', 'exchanges O–H / N–H protons'], ['Peak gone', 'it was O–H or N–H'], ['Answer', 'compound has an –OH (or –NH) group']], size: 11 },
  workedH: 1.75,
  qc: 'Which peaks of propanoic acid disappear with D₂O?',
  notes: `QUICK CHECK ANSWER: the COOH peak at δ 10–12 only: ${H('propanoic acid').length} peaks become ${d2o('propanoic acid').length}.\nSpec 6.3.2 (d)(iii).`,
}), '6.3.2 (d) D2O');

// ======================= 12 ISOMERS =======================
reg(D.contentSlide({
  title: 'Distinguishing Isomeric Esters',
  subtitle: 'Specification 6.3.2 (b)',
  tag: '6.3.2 (b)', caption: 'simulated ¹H spectra: ethyl ethanoate (top) and methyl propanoate (bottom)',
  draw: (s, p) => {
    h1plot(s, 1.05, 1.95, 4.95, 1.2, 'ethyl ethanoate');
    h1plot(s, 1.05, 3.95, 4.95, 1.2, 'methyl propanoate');
  },
  head: 'Key ideas',
  lines: [
    'Both give **3 peaks**: singlet, quartet, triplet with areas 3 : 2 : 3.',
    'The **δ values** decide: in ethyl ethanoate the **quartet** is at ~4.1 (O–CH₂).',
    'In methyl propanoate the **singlet** is at ~3.7 (O–CH₃).',
    'So: which group is on the **oxygen** side of the ester?',
  ],
  worked: { head: 'Exam technique', q: 'A C₄H₈O₂ ester has a 3H singlet at δ 3.7. Which ester?',
    steps: [['δ 3.7', 'H–C–O'], ['3H singlet', 'O–CH₃'], ['Answer', 'methyl propanoate']], size: 11 },
  workedH: 1.75,
  qc: 'How many ¹³C peaks do these two esters give?',
  notes: `QUICK CHECK ANSWER: four each, so ¹³C peak count alone cannot distinguish them.\nSpec 6.3.2 (b)(v). Ethyl ethanoate: ${desc('ethyl ethanoate')}. Methyl propanoate: ${desc('methyl propanoate')}.`,
}), '6.3.2 Isomers');

// ======================= 13 C4H8O2 TABLE =======================
reg(D.contentSlide({
  title: 'Predicted ¹H Patterns for C₄H₈O₂',
  subtitle: 'Specification 6.3.2 (b), (c)',
  tag: '6.3.2 (c)', caption: 'every C₄H₈O₂ isomer here gives a different pattern (checked in the build)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.8, 3.5], ['isomer', 'peaks: δ (area, splitting)'], C4H8O2.map(k => [k, H(k).map(q => `${q.d.toFixed(1)} (${q.area}H ${AB[q.mult]})`).join(', ')]), { size: 9.5, rowH: 0.6 });
    label(s, 0.85, 4.85, 5.3, 's singlet • d doublet • t triplet • q quartet • sext sextet • quin quintet', { size: 9, h: 0.3, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Butanoic acid:** COOH singlet at 10–12 (disappears with D₂O).',
    '**Propyl methanoate:** H–C(=O)–O singlet at about δ 8.',
    'Count the peaks, then use **areas**, **splitting** and **δ**.',
    'IR distinguishes the acid (broad O–H) from the esters.',
  ],
  worked: { head: 'Exam technique', q: 'Which isomer gives a 1H singlet at δ 11?',
    steps: [['δ 11', 'COOH'], ['1H', 'one acid proton'], ['Answer', 'butanoic acid']], size: 11 },
  workedH: 1.75,
  qc: 'Which isomer shows a sextet? Why?',
  notes: `QUICK CHECK ANSWER: butanoic acid and propyl methanoate: the middle CH₂ has 5 H on adjacent carbons (CH₃ + CH₂).\nSpec 6.3.2 (b), (c). Patterns generated from structures and checked to be all different.`,
}), '6.3.2 C4H8O2');

// ======================= 14 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Deducing from ¹H Data', 'Specification 6.3.2 (b) • δ → type; area → how many; splitting → neighbours', { tag: '6.3.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `C₃H₆O₂ gives: ${desc('propanoic acid')}. The δ 11.0 peak disappears with D₂O. Identify it.`,
    [['δ 11.0, 1H s', 'COOH (exchanges with D₂O)'], ['2H q + 3H t', 'ethyl group CH₂CH₃'], ['δ 2.4', 'CH₂ next to C=O'], ['Answer', 'propanoic acid, CH₃CH₂COOH']], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** C₃H₈O: ${desc('propan-2-ol')}. Identify it.`,
    `**2** C₂H₇N: ${desc('ethylamine')}. Which peak disappears with D₂O?`,
    `**3** C₇H₈: ${desc('methylbenzene')}. Identify it.`,
    '**4** Explain why the CH₃ of ethylamine is a triplet.',
  ], { size: 13, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What does a 6H doublet usually indicate?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Propan-2-ol (6H doublet: two CH₃ next to CH; 1H septet). 2) The NH₂ singlet. 3) Methylbenzene (5H aromatic + CH₃ singlet at 2.0–3.0). 4) Adjacent CH₂ has 2 H: n + 1 = 3.\nQUICK CHECK: two equivalent CH₃ groups on a CH (isopropyl group).');
  reg(s, 'Practice: deducing');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.3.2 (b), (d) • interpreting ¹H spectra', [
  { q: 'Describe how D₂O is used to identify an O–H peak.', marks: 2, ms: 'Shake sample with D₂O (1); O–H peak disappears (H exchanged for D) (1).' },
  { q: 'Give the splitting of each peak in propan-2-ol.', marks: 2, ms: 'Doublet (6H), septet (1H), singlet (OH) (2; 1 for two).' },
  { q: 'An ester shows a 2H quartet at δ 4.1. What does this suggest?', marks: 1, ms: 'O–CH₂ next to a CH₃ (ethyl on the oxygen) (1).' },
  { q: 'Give the δ range for a COOH proton.', marks: 1, ms: '10–12 ppm (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 COMBINED TECHNIQUES =======================
reg(D.contentSlide({
  title: 'Combining Analytical Techniques',
  subtitle: 'Specification 6.3.2 (e)',
  tag: '6.3.2 (e)', caption: 'each technique supplies one part of the answer',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 3.7], ['technique', 'what it tells you'], [
      ['elemental analysis', 'empirical formula (% by mass)'],
      ['mass spectrum', 'Mr from M⁺; fragments (e.g. 29 = C₂H₅⁺)'],
      ['infrared', 'functional groups (C=O, O–H, N–H)'],
      ['¹³C NMR', 'number and types of carbon environments'],
      ['¹H NMR', 'H environments, ratio, neighbours (n+1)'],
      ['chemical tests', 'confirm groups (Tollens’, Na₂CO₃ …)'],
    ], { size: 10, rowH: 0.5 });
  },
  head: 'Key ideas',
  lines: [
    'Work in order: **formula → groups → skeleton**.',
    'Check every piece of data **agrees** with your final structure.',
    'Use **all** the data: each fact usually earns a mark.',
    'Draw the final structure clearly (displayed or skeletal).',
  ],
  worked: { head: 'Worked example', q: 'C 54.5%, H 9.1%, O 36.4%; M⁺ 88; IR 1740, no broad O–H; ¹H: 3.7 (3H s), 2.4 (2H q), 0.9 (3H t).',
    steps: [['Formula', 'C₂H₄O → C₄H₈O₂'], ['IR', 'ester C=O'], ['¹H', 'O–CH₃ singlet + ethyl next to C=O: methyl propanoate']], size: 10 },
  workedH: 1.75,
  qc: 'Which technique shows whether a compound contains a C=O group?',
  notes: `QUICK CHECK ANSWER: infrared (strong absorption 1630–1820 cm⁻¹); ¹³C NMR also shows C=O at 160–220.\nSpec 6.3.2 (e). Methyl propanoate predicted: ${desc('methyl propanoate')}.`,
}), '6.3.2 (e) Combined');

// ======================= 17 PRACTICE: COMBINED =======================
{
  const s = D.contentHeader('Practice: Combined Problem', 'Specification 6.3.2 (e) • use every piece of data', { tag: '6.3.2 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `Compound Y: C 80.0%, H 6.7%, O 13.3%; M⁺ 120; IR 1690 cm⁻¹; ¹³C: ${N.c13(N.M.phenylethanone).length} peaks; ¹H: ${desc('phenylethanone')}. Identify Y.`,
    [['Formula', 'C₈H₈O (Mr 120)'], ['IR', 'C=O (ketone)'], ['¹H', '5H aromatic (C₆H₅–) + CH₃ singlet next to C=O'], ['Answer', 'phenylethanone, C₆H₅COCH₃']], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Show that the ¹³C data agree with your structure for Y.',
    '**2** Suggest the m/z of a fragment from Y containing the ring and C=O.',
    '**3** Give a chemical test that would confirm Y is a ketone, not an aldehyde.',
    '**4** Why is the CH₃ peak of Y a singlet?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which data give the molecular formula?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${N.c13(N.M.phenylethanone).length} environments: C=O, CH₃, 4 ring carbons. 2) 105 (C₆H₅CO⁺). 3) 2,4-DNP positive (orange ppt) but no silver mirror with Tollens’. 4) Adjacent carbon is the C=O carbon with no H.\nQUICK CHECK: elemental analysis (empirical formula) + M⁺ (Mr).`);
  reg(s, 'Practice: combined');
}
calc('fragment C6H5CO', 6 * 12 + 5 + 12 + 16, 105);

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.3.2 (e) • combined techniques', [
  { q: 'Which technique gives the relative molecular mass?', marks: 1, ms: 'Mass spectrometry (M⁺ peak) (1).' },
  { q: 'C 54.5%, H 9.1%, O 36.4%; M⁺ 88. Give the molecular formula.', marks: 2, ms: 'C₂H₄O (1); C₄H₈O₂ (1).' },
  { q: 'An IR spectrum shows a broad peak at 2500–3300 cm⁻¹ and a peak at 1710 cm⁻¹. Which group?', marks: 1, ms: 'Carboxylic acid (1).' },
  { q: 'A ¹H spectrum shows a 5H multiplet at δ 7.2. What does this suggest?', marks: 1, ms: 'Monosubstituted benzene ring, C₆H₅– (1).' },
  { q: 'Which technique would show the number of carbon environments?', marks: 1, ms: '¹³C NMR (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Proton environment', 'Set of equivalent H atoms.'],
  ['Integration', 'Peak area ∝ number of H.'],
  ['Relative peak areas', 'Ratio of H in environments.'],
  ['Spin–spin splitting', 'Neighbouring H split peaks.'],
  ['n+1 rule', 'n adjacent H → n+1 lines.'],
  ['Singlet', 'No H on adjacent carbon.'],
  ['Doublet', '1 adjacent H.'],
  ['Triplet', '2 adjacent H.'],
  ['Quartet', '3 adjacent H.'],
  ['D₂O exchange', 'O–H / N–H peak disappears.'],
  ['Deshielding', 'Nearby O, N, C=O raise δ.'],
  ['Aromatic H', '6.5–8.0 ppm.'],
  ['Aldehyde H', '9.0–10.0 ppm.'],
  ['COOH', '10–12 ppm.'],
  ['Ethyl group', 'Quartet + triplet, 2 : 3.'],
  ['Combined techniques', 'EA, MS, IR, NMR together.'],
], { notes: 'Cover-and-recall. n counts H on ADJACENT carbons, not the H in the environment itself.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('An alcohol A has molecular formula C₃H₈O.', [
  { l: 'a', q: 'Draw the two alcohols with formula C₃H₈O.', marks: 2, ms: 'Propan-1-ol (1); propan-2-ol (1).' },
  { l: 'b', q: 'Predict the number of peaks and the ratio of areas in the ¹H spectrum of each.', marks: 2, ms: `Propan-1-ol: ${nEnv('propan-1-ol')} peaks, ${N.ratio(H('propan-1-ol'))} (1); propan-2-ol: ${nEnv('propan-2-ol')} peaks, ${N.ratio(H('propan-2-ol'))} (1).` },
  { l: 'c', q: 'The spectrum of A contains a 6H doublet and a 1H septet. Identify A and explain the splitting.', marks: 3, ms: 'Propan-2-ol (1); doublet: CH₃ next to 1 H on CH (1); septet: CH next to 6 H (1).' },
  { l: 'd', q: 'Explain how D₂O would identify the O–H peak.', marks: 2, ms: 'O–H exchanges with D (1); that peak disappears (1).' },
  { l: 'e', q: 'Predict the number of ¹³C peaks for each alcohol.', marks: 2, ms: `Propan-1-ol ${N.c13(N.M['propan-1-ol']).length} (1); propan-2-ol ${N.c13(N.M['propan-2-ol']).length} (1).` },
  { l: 'f', q: 'Give the δ range for the H on the carbon bonded to O, and explain why it is at higher δ than other C–H.', marks: 2, ms: '3.0–4.3 (approximately) (1); O is electronegative: deshields (1).' },
], 13, { subtitle: 'Specification 6.3.2 (b)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Predict the ¹H NMR spectrum of ethanol: δ, relative area and splitting of each peak.', marks: 3, ms: `${desc('ethanol')} (3; 1 per peak).` },
  { n: '2', q: 'Explain the n+1 rule using the ethyl group as an example.', marks: 2, ms: 'CH₃ next to CH₂ (2 H): triplet (1); CH₂ next to CH₃ (3 H): quartet (1).' },
  { n: '3', q: 'How could ¹H NMR distinguish ethyl ethanoate from methyl propanoate?', marks: 2, ms: 'Ethyl ethanoate: quartet at ~4.1 (O–CH₂) (1); methyl propanoate: singlet at ~3.7 (O–CH₃) (1).' },
  { n: '4', q: 'Compound Z (C₂H₇N) shows a peak that disappears with D₂O. Identify Z and predict its full ¹H spectrum.', marks: 4, ms: `Ethylamine (1); ${desc('ethylamine')} (3).` },
  { n: '5', q: '**Extended response.** C 54.5%, H 9.1%, O 36.4%; M⁺ 88; IR 1740 cm⁻¹ with no broad O–H; ¹H NMR: δ 4.1 (2H, quartet), 2.1 (3H, singlet), 1.2 (3H, triplet). Deduce the structure, using all the data.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Empirical formula C₂H₄O; M⁺ 88 → molecular formula C₄H₈O₂.',
    'IR 1740 cm⁻¹: C=O; no broad O–H: not a carboxylic acid → ester.',
    'δ 4.1, 2H quartet: O–CH₂ next to CH₃.',
    'δ 2.1, 3H singlet: CH₃–C=O (no H on the next carbon).',
    'δ 1.2, 3H triplet: CH₃ next to CH₂.',
    'Structure: ethyl ethanoate, CH₃COOCH₂CH₃, consistent with all data.',
  ], 'Level 3 answers use every piece of data, explain each deduction and give the correct structure.');
}
D.homework('Answer every question. Use the data sheet for chemical shifts.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);
calc('1H env ethylamine', nEnv('ethylamine'), 3);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.3.2B_ProtonNMR.pptx')).then(() => { console.log(SLIDES.join('\n')); });
