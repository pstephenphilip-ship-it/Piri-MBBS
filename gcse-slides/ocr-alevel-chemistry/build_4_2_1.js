// build_4_2_1.js — OCR A Level Chemistry A (H432) 4.2.1 Alcohols:
// polarity, hydrogen bonding, solubility and volatility; primary/secondary/tertiary; combustion;
// oxidation with acidified dichromate (distillation vs reflux, PAG 5); dehydration; substitution with halide ions.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_2_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, Mr, mrCheck, eq, EQ, draw, molFormula, chain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.2.1',
  title: 'Alcohols',
  subtitle: 'Properties, classification, oxidation, dehydration and substitution',
  specRange: '4.2.1 (a)–(e)',
  paper: 'Papers 2 and 3',
  keywords: ['Hydrogen bonding', 'Primary alcohol', 'Oxidation', 'Reflux', 'Dehydration', 'Substitution'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');
const half = k => { EQ[k] = EQ[k].replace(/(^|\s)(\d*)\.5(?=\S)/g, (m, a, b) => `${a}${b === '0' || b === '' ? '' : b}½`); return EQ[k]; };

// ======================= MOLECULES AND CLASSIFICATION (checked) =======================
const M = {};
const def = (k, m, f) => { assert.strictEqual(molFormula(m), f, k); M[k] = m; return m; };
def('butan1ol', chain(4, { subs: [[1, 'O']] }), 'C4H10O');
def('butan2ol', chain(4, { subs: [[2, 'O']] }), 'C4H10O');
def('mp2ol', { at: [['C', 0.9, 0.9], ['C', 0, 0.9], ['C', 1.8, 0.9], ['C', 0.9, 1.8], ['O', 0.9, 0]], bd: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, 'C4H10O'); // 2-methylpropan-2-ol
def('ethanol', chain(2, { subs: [[2, 'O']] }), 'C2H6O');
def('propan1ol', chain(3, { subs: [[1, 'O']] }), 'C3H8O');
def('propan2ol', chain(3, { subs: [[2, 'O']] }), 'C3H8O');
def('ethanal', chain(2, { subs: [[2, 'O', 2]] }), 'C2H4O');
def('ethanoic', chain(2, { subs: [[2, 'O', 2, 'up'], [2, 'O', 1, 'right']] }), 'C2H4O2');
def('propanone', chain(3, { subs: [[2, 'O', 2]] }), 'C3H6O');
def('propanal', chain(3, { subs: [[3, 'O', 2]] }), 'C3H6O');
def('propanoic', chain(3, { subs: [[3, 'O', 2, 'up'], [3, 'O', 1, 'right']] }), 'C3H6O2');
def('but1ene', chain(4, { dbl: [1] }), 'C4H8'); def('but2ene', chain(4, { dbl: [2] }), 'C4H8');
def('bromoethane', chain(2, { subs: [[2, 'Br']] }), 'C2H5Br');
def('cyclohexanol', (() => { const at = [], bd = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; at.push(['C', 0.75 * Math.cos(a), 0.75 * Math.sin(a)]); } for (let k = 0; k < 6; k++) bd.push([k, (k + 1) % 6, 1]); at.push(['O', 0.75 * Math.cos(-Math.PI / 6) + 0.6, 0.75 * Math.sin(-Math.PI / 6) - 0.35]); bd.push([5, 6, 1]); return { at, bd }; })(), 'C6H12O');
// classify an alcohol from its graph: count carbons on the carbon bearing –OH
function classify(m) {
  const o = m.at.findIndex(a => a[0] === 'O'); const nb = i => m.bd.filter(b => b[0] === i || b[1] === i).map(b => (b[0] === i ? b[1] : b[0]));
  const c = nb(o).find(i => m.at[i][0] === 'C'); const nC = nb(c).filter(i => m.at[i][0] === 'C').length;
  return nC <= 1 ? 'primary' : nC === 2 ? 'secondary' : 'tertiary';
}
assert.strictEqual(classify(M.butan1ol), 'primary'); assert.strictEqual(classify(M.butan2ol), 'secondary'); assert.strictEqual(classify(M.mp2ol), 'tertiary');
assert.strictEqual(classify(M.ethanol), 'primary'); assert.strictEqual(classify(M.propan2ol), 'secondary'); assert.strictEqual(classify(M.cyclohexanol), 'secondary');
const OXP = { primary: 'aldehyde → carboxylic acid', secondary: 'ketone', tertiary: 'no reaction' };
// boiling points: alcohols vs alkanes of similar Mr
const BPP = [['methanol', 'CH3OH', 65, 'ethane', 'C2H6', -89], ['ethanol', 'C2H5OH', 78, 'propane', 'C3H8', -42], ['propan-1-ol', 'C3H7OH', 97, 'butane', 'C4H10', -1], ['butan-1-ol', 'C4H9OH', 118, 'pentane', 'C5H12', 36]];
BPP.forEach(([a, fa, ba, k, fk, bk]) => { assert(ba > bk, a); assert(Math.abs(Mr(fa) - Mr(fk)) <= 2.1, a + ' Mr'); });
mrCheck('ethanol', 'C2H5OH', 46.0); mrCheck('butanol', 'C4H9OH', 74.0); mrCheck('pentane', 'C5H12', 72.0);
const SOL = [['methanol', 'miscible', 99], ['ethanol', 'miscible', 99], ['propan-1-ol', 'miscible', 99], ['butan-1-ol', '7.7', 7.7], ['pentan-1-ol', '2.2', 2.2], ['hexan-1-ol', '0.6', 0.6]];
for (let i = 1; i < SOL.length; i++) assert(SOL[i][2] <= SOL[i - 1][2]);
// equations
eq('EtOH comb', [[1, 'C2H5OH', 'l'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'l']]);
eq('MeOH comb', [[1, 'CH3OH', 'l'], [1.5, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]); half('MeOH comb');
eq('BuOH comb', [[1, 'C4H9OH', 'l'], [6, 'O2', 'g']], [[4, 'CO2', 'g'], [5, 'H2O', 'l']]);
const OX = (k, lhs, rhs, show) => { eq(k, lhs, rhs, { noStates: true }); EQ[k] = show; };
OX('ox ald', [[1, 'C2H5OH'], [1, 'O']], [[1, 'CH3CHO'], [1, 'H2O']], 'CH₃CH₂OH + [O] → CH₃CHO + H₂O');
OX('ox acid', [[1, 'C2H5OH'], [2, 'O']], [[1, 'CH3COOH'], [1, 'H2O']], 'CH₃CH₂OH + 2[O] → CH₃COOH + H₂O');
OX('ox ket', [[1, 'C3H7OH'], [1, 'O']], [[1, 'C3H6O'], [1, 'H2O']], 'CH₃CH(OH)CH₃ + [O] → CH₃COCH₃ + H₂O');
OX('ox prop ald', [[1, 'C3H7OH'], [1, 'O']], [[1, 'C2H5CHO'], [1, 'H2O']], 'CH₃CH₂CH₂OH + [O] → CH₃CH₂CHO + H₂O');
OX('ox prop acid', [[1, 'C3H7OH'], [2, 'O']], [[1, 'C2H5COOH'], [1, 'H2O']], 'CH₃CH₂CH₂OH + 2[O] → CH₃CH₂COOH + H₂O');
OX('ox but acid', [[1, 'C4H9OH'], [2, 'O']], [[1, 'C3H7COOH'], [1, 'H2O']], 'CH₃CH₂CH₂CH₂OH + 2[O] → CH₃CH₂CH₂COOH + H₂O');
OX('ox ald acid', [[1, 'CH3CHO'], [1, 'O']], [[1, 'CH3COOH']], 'CH₃CHO + [O] → CH₃COOH');
OX('ox cyc', [[1, 'C6H11OH'], [1, 'O']], [[1, 'C6H10O'], [1, 'H2O']], 'C₆H₁₁OH + [O] → C₆H₁₀O + H₂O');
eq('dehyd', [[1, 'C2H5OH', 'l']], [[1, 'C2H4', 'g'], [1, 'H2O', 'l']]);
eq('dehyd but', [[1, 'C4H9OH', 'l']], [[1, 'C4H8', 'g'], [1, 'H2O', 'l']]);
eq('dehyd cyc', [[1, 'C6H11OH', 'l']], [[1, 'C6H10', 'l'], [1, 'H2O', 'l']]);
eq('subst', [[1, 'C2H5OH', 'l'], [1, 'HBr', 'aq']], [[1, 'C2H5Br', 'l'], [1, 'H2O', 'l']]);
eq('HBr make', [[1, 'NaBr', 's'], [1, 'H2SO4', 'l']], [[1, 'NaHSO4', 's'], [1, 'HBr', 'g']]);
eq('subst but', [[1, 'C4H9OH', 'l'], [1, 'HBr', 'aq']], [[1, 'C4H9Br', 'l'], [1, 'H2O', 'l']]);
eq('subst Cl', [[1, 'C3H7OH', 'l'], [1, 'HCl', 'aq']], [[1, 'C3H7Cl', 'l'], [1, 'H2O', 'l']]);

// ======================= local drawing =======================
const cap = (s, x, y, w, t, col = C.ink) => label(s, x, y, w, t, { size: 10, h: 0.26, color: col });
function flask(s, x, y, r, liquid = 'DCEBF7') {
  s.addShape(SH.OVAL, { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF' }, line: { color: C.ink, width: 1.5 } });
  s.addShape(SH.CHORD || SH.OVAL, { x: x - r + 0.04, y: y, w: 2 * r - 0.08, h: r - 0.04, fill: { color: liquid }, line: { color: liquid, width: 0.5 } });
  box(s, x - 0.09, y - r - 0.35, 0.18, 0.37, 'FFFFFF', C.ink, { lw: 1.25 });
}
function flame(s, x, y) { s.addShape(SH.OVAL, { x: x - 0.14, y, w: 0.28, h: 0.42, fill: { color: 'F5A742' }, line: { color: 'E57C1F', width: 1 } }); s.addShape(SH.OVAL, { x: x - 0.07, y: y + 0.12, w: 0.14, h: 0.25, fill: { color: '5B7FD1' }, line: { color: '5B7FD1', width: 0.5 } }); }
function condenser(s, x1, y1, x2, y2) {
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
  [0.13, -0.13].forEach(o => line(s, x1 + nx * o, y1 + ny * o, x2 + nx * o, y2 + ny * o, C.blue, 1.5));
  line(s, x1 - (x2 - x1) * 0.25 / L, y1 - (y2 - y1) * 0.25 / L, x2 + (x2 - x1) * 0.2 / L, y2 + (y2 - y1) * 0.2 / L, C.ink, 1.5);
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Alcohols',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry • PAG 5` },
    { icon: 'OH', text: 'Hydrogen bonding, classification, oxidation, dehydration and substitution' },
    { icon: '✓', text: 'Every alcohol is classified from its drawn structure, and every equation is balanced' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.2.1 Alcohols: (a) polarity and hydrogen bonding: water solubility and low volatility compared with alkanes; primary, secondary and tertiary; (b) combustion; (c) oxidation by acidified dichromate: primary → aldehyde (distil) or carboxylic acid (reflux); secondary → ketone; tertiary not oxidised; (d) elimination of water (acid catalyst) → alkene; (e) substitution with halide ions in acid → haloalkane. Letters from memory: see SPEC_4_2_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.2.1 (a)', text: 'Explain the **solubility** and **low volatility** of alcohols using **hydrogen bonding**.' },
  { code: '4.2.1 (a)', text: 'Classify alcohols as **primary, secondary** or **tertiary**.' },
  { code: '4.2.1 (b)', text: 'Write equations for the **combustion** of alcohols.' },
  { code: '4.2.1 (c)', text: 'Describe **oxidation** with **acidified dichromate** and its colour change.' },
  { code: '4.2.1 (c)', text: 'Choose **distillation** (aldehyde) or **reflux** (carboxylic acid) (PAG 5).' },
  { code: '4.2.1 (c)', text: 'Write oxidation equations using **[O]**.' },
  { code: '4.2.1 (d)', text: 'Describe **dehydration** to alkenes with an **acid catalyst**.' },
  { code: '4.2.1 (e)', text: 'Describe **substitution** with halide ions to make **haloalkanes**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.2.1 (a)–(e) and PAG 5, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.2.1', [
  'Uses **hydrogen bonding** (2.2.2) and **naming/isomers** (4.1.1).',
  'Alcohols are made by **hydrating alkenes** (4.1.3) and can be turned back into alkenes here.',
  'Haloalkanes made here are studied in 4.2.2; **reflux and distillation** are practised in 4.2.3.',
  'Exam errors: wrong **classification**; forgetting **"acidified"**; using reflux for an **aldehyde**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.2 B • H-bonds', q: 'Which atoms must be present for **hydrogen bonding**?' },
  { from: '4.1.1 • naming', q: 'Name CH₃CH(OH)CH₃.' },
  { from: '4.1.3 A • hydration', q: 'Give the reagent and catalyst for making ethanol from ethene.' },
  { from: '2.1.5 • redox', q: 'Give the oxidation number of Cr in **Cr₂O₇²⁻**.' },
  { from: '4.1.2 • combustion', q: 'Name the products of complete combustion of a hydrocarbon.' },
  { from: 'GCSE • alcohols', q: 'What is the functional group of the **alcohols**?' },
], { subtitle: 'Recall from 2.1.5, 2.2.2, 4.1.1–4.1.3 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. H bonded to N, O or F, and a lone pair on N, O or F in another molecule.\n2. Propan-2-ol.\n3. Steam with phosphoric acid catalyst.\n4. +6.\n5. CO₂ and H₂O.\n6. Hydroxyl, –OH.' }), 'Retrieval starter');

// ======================= 5 PROPERTIES =======================
reg(D.contentSlide({
  title: 'Properties of Alcohols: Hydrogen Bonding',
  subtitle: 'Specification 4.2.1 (a)',
  tag: '4.2.1 (a)', caption: 'alcohols boil far higher than alkanes of similar Mᵣ',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = BPP.map(([a, fa, ba, k, fk, bk]) => [`${a} (${Mr(fa).toFixed(1)})`, `${ba}`, `${k} (${Mr(fk).toFixed(1)})`, `${bk}`]);
    s.addTable([[HDR('Alcohol (Mᵣ)'), HDR('b.p. / °C'), HDR('Alkane (Mᵣ)'), HDR('b.p. / °C')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j % 2 === 0, align: j % 2 ? 'center' : 'left', color: j === 1 ? C.red : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.9, 0.85, 1.9, 0.85], rowH: 0.38, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    const HDR2 = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.blue } } });
    s.addTable([[HDR2('Alcohol'), ...SOL.map(r => HDR2(r[0].replace('-1-ol', '-1-ol')))], [{ text: 'g per 100 g water', options: { bold: true } }, ...SOL.map(r => ({ text: r[1], options: { align: 'center' } }))]],
      { x: 0.75, y: 3.7, w: 5.5, colW: [1.0, ...Array(6).fill(0.75)], rowH: 0.42, fontFace: 'Calibri', fontSize: 9, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.75, 4.65, 5.5, 'longer hydrocarbon chain → less soluble', { size: 10, h: 0.26, color: C.grey });
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'The O–H bond is **polar** (Oδ−, Hδ+): alcohols form **hydrogen bonds**.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    '**Low volatility:** alcohols have **hydrogen bonds** between molecules (as well as London forces), so more energy is needed to separate them: **higher boiling points** than alkanes of similar Mᵣ.',
    '**Water solubility:** small alcohols form **hydrogen bonds with water**.',
    'As the **non-polar chain** gets longer, solubility **falls**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ethanol is soluble in water but hexan-1-ol is not.',
    steps: [['OH group', 'both can hydrogen bond with water'], ['Chain', 'hexan-1-ol has a long non-polar chain'], ['Answer', 'chain cannot H-bond, so hexan-1-ol is much less soluble']], size: 11 },
  workedH: 1.75,
  qc: 'Why does ethanol (78 °C) boil higher than propane (−42 °C), although their Mᵣ values are similar?',
  notes: `QUICK CHECK ANSWER: ethanol has hydrogen bonds between molecules; propane has only London forces.\nSpec 4.2.1 (a)(i): polarity of alcohols; water solubility and relatively low volatility compared with alkanes, explained by hydrogen bonding. Mᵣ computed from the data sheet and pairs asserted within 2.1 of each other; b.p. and solubility trends asserted (rounded data-book values).`,
}), '4.2.1 (a) Properties');

// ======================= 6 CLASSIFICATION =======================
reg(D.contentSlide({
  title: 'Primary, Secondary and Tertiary Alcohols',
  subtitle: 'Specification 4.2.1 (a)',
  tag: '4.2.1 (a)', caption: `three isomers of ${F('C4H10O')}: count the carbons on the C–OH carbon`,
  draw: (s, p) => {
    [['butan1ol', 'butan-1-ol', 1.0, 2.3], ['butan2ol', 'butan-2-ol', 3.95, 2.3], ['mp2ol', '2-methylpropan-2-ol', 2.15, 3.55]].forEach(([k, n, x, y]) => {
      skeletal(s, x, y, k === 'mp2ol' ? 0.5 : 0.48, M[k]);
      const cls = classify(M[k]);
      cap(s, x - 0.4, y + (k === 'mp2ol' ? 0.95 : 0.4), 2.4, `**${n}**: ${cls}`, cls === 'primary' ? C.green : cls === 'secondary' ? C.blue : C.red);
    });
  },
  head: 'Key ideas',
  lines: [
    'Look at the carbon attached to the **–OH** group.',
    '**Primary:** that carbon is bonded to **one** other carbon (or none: methanol).',
    '**Secondary:** bonded to **two** other carbons.',
    '**Tertiary:** bonded to **three** other carbons.',
  ],
  worked: { head: 'Worked example', q: 'Classify cyclohexanol.',
    steps: [['C–OH carbon', 'part of the ring'], ['Carbons attached', 'two ring neighbours'], ['Answer', classify(M.cyclohexanol)]], size: 11 },
  workedH: 1.75,
  qc: 'Classify propan-2-ol and pentan-3-ol.',
  notes: `QUICK CHECK ANSWER: both secondary.\nSpec 4.2.1 (a)(ii): classification of alcohols. Each structure is an atom graph; the class shown is computed by counting carbons on the C–OH carbon and asserted (butan-1-ol primary, butan-2-ol secondary, 2-methylpropan-2-ol tertiary; all ${F('C4H10O')}).`,
}), '4.2.1 (a) Classification');

// ======================= 7 COMBUSTION =======================
reg(D.contentSlide({
  title: 'Combustion of Alcohols',
  subtitle: 'Specification 4.2.1 (b)',
  tag: '4.2.1 (b)', caption: 'alcohols burn cleanly with a blue flame: useful fuels',
  draw: (s, p) => {
    ['EtOH comb', 'MeOH comb', 'BuOH comb'].forEach((k, i) => { const y = 1.6 + i * 0.75; box(s, 0.85, y, 5.3, 0.55, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y, 5.1, `**${EQ[k]}**`, { size: 12, h: 0.55 }); });
    box(s, 0.75, 4.05, 5.5, 1.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.1, 5.2, '**Bioethanol** is made by fermenting sugars from crops. It is **renewable**, and the CO₂ released was absorbed by the plants as they grew, although energy is still used in farming and distilling.', { size: 10.5, h: 1.5, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Alcohols burn completely in plenty of oxygen to give **CO₂ and H₂O**.',
    'The equation is balanced for **one mole** of alcohol; the O in –OH counts.',
    'Ethanol is used as a **fuel** and **petrol additive**.',
    'Combustion is very **exothermic**.',
  ],
  worked: { head: 'Worked example', q: 'Balance the complete combustion of propan-1-ol, C₃H₇OH.',
    steps: [['C and H', '3 CO₂ and 4 H₂O'], ['O needed', '6 + 4 − 1 = 9 atoms → 4½ O₂'], ['Answer', 'C₃H₇OH + 4½O₂ → 3CO₂ + 4H₂O']], size: 11 },
  workedH: 1.75,
  qc: 'Why is ethanol only described as "nearly" carbon neutral?',
  notes: `QUICK CHECK ANSWER: fossil-fuel energy is used to grow, transport and distil it, releasing extra CO₂.\nSpec 4.2.1 (b): combustion of alcohols. All equations balanced in the build script (½ checked as .5).`,
}), '4.2.1 (b) Combustion');
eq('PrOH comb', [[1, 'C3H7OH', 'l'], [4.5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.2.1 (a)–(b) • properties, classification, combustion', [
  { q: 'Explain why ethanol has a much higher boiling point than propane.', marks: 2, ms: 'Ethanol has hydrogen bonds between molecules (1); stronger than London forces in propane, so more energy needed (1).' },
  { q: 'Classify butan-2-ol and 2-methylpropan-2-ol.', marks: 2, ms: 'Secondary (1); tertiary (1).' },
  { q: 'Write the equation for the complete combustion of ethanol.', marks: 2, ms: `Correct formulae (1); balanced: ${EQ['EtOH comb']} (1).` },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 OXIDATION OVERVIEW =======================
reg(D.contentSlide({
  title: 'Oxidation of Alcohols',
  subtitle: 'Specification 4.2.1 (c)',
  tag: '4.2.1 (c)', pag: 5, caption: 'acidified potassium dichromate(VI): orange Cr₂O₇²⁻ is reduced to green Cr³⁺',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = ['primary', 'secondary', 'tertiary'].map(c => [c, OXP[c], c === 'tertiary' ? 'stays orange' : 'orange → green']);
    s.addTable([[HDR('Alcohol'), HDR('Product'), HDR('Colour')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', color: j === 2 && i < 2 ? '2E7D32' : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [1.3, 2.6, 1.6], rowH: 0.45, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    [['F39A3B', 'before', 1.4], ['4CAF50', 'primary / secondary', 3.0], ['F39A3B', 'tertiary', 4.6]].forEach(([c, t, x]) => {
      box(s, x + 0.03, 4.0, 0.54, 0.65, c, null); s.addShape(SH.ROUNDED_RECTANGLE, { x, y: 3.55, w: 0.6, h: 1.1, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 } , rectRadius: 0.3 });
      label(s, x - 0.5, 4.68, 1.6, t, { size: 9.5, h: 0.26 });
    });
    box(s, 0.75, 5.05, 5.5, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.05, 5.3, 'Oxidising agent: **K₂Cr₂O₇ / H₂SO₄**, written **[O]**', { size: 11.5, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**Primary** alcohols → **aldehydes**, then (with more oxidising agent) → **carboxylic acids**.',
    '**Secondary** alcohols → **ketones** (no further oxidation).',
    '**Tertiary** alcohols are **not oxidised**: the C–OH carbon has no H to remove.',
    'The dichromate turns from **orange to green** when an alcohol is oxidised.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why 2-methylpropan-2-ol does not change the colour of acidified dichromate.',
    steps: [['Class', 'tertiary'], ['Structure', 'no H on the carbon bearing –OH'], ['Answer', 'cannot be oxidised: stays orange']], size: 11 },
  workedH: 1.75,
  qc: 'What is the oxidation number of chromium in the green product?',
  notes: 'QUICK CHECK ANSWER: +3 (Cr³⁺).\nSpec 4.2.1 (c): oxidation of alcohols by acidified dichromate: primary → aldehyde / carboxylic acid; secondary → ketone; tertiary not oxidised; orange to green. The product column is generated from the classification in the build script.',
}), '4.2.1 (c) Oxidation');

// ======================= 10 DISTILLATION VS REFLUX =======================
reg(D.contentSlide({
  title: 'Distillation or Reflux?',
  subtitle: 'Specification 4.2.1 (c) • PAG 5',
  tag: '4.2.1 (c)', pag: 5, caption: 'left: distillation (aldehyde escapes); right: reflux (everything returns to the flask)',
  draw: (s, p) => {
    // distillation
    flask(s, 1.2, 3.6, 0.38); flame(s, 1.2, 4.15);
    line(s, 1.2, 2.86, 1.2, 2.55, C.ink, 1.5); line(s, 1.2, 2.55, 1.55, 2.55, C.ink, 1.5);
    condenser(s, 1.6, 2.6, 2.75, 3.3); flask(s, 3.05, 3.95, 0.25, 'F7F7F7');
    label(s, 0.6, 1.6, 2.6, '**Distillation** → aldehyde', { size: 11, h: 0.28, color: C.green });
    label(s, 1.6, 1.95, 1.8, 'aldehyde distils off\nas it forms', { size: 9, h: 0.45, color: C.grey });
    // reflux
    flask(s, 4.9, 3.6, 0.38); flame(s, 4.9, 4.15);
    condenser(s, 4.9, 2.85, 4.9, 1.75);
    arrow(s, 5.25, 2.75, 5.05, 2.75, C.blue, 1.25); arrow(s, 4.75, 1.95, 4.55, 1.95, C.blue, 1.25);
    label(s, 5.25, 2.62, 1.0, 'water in', { size: 9, h: 0.24, color: C.blue, align: 'left' }); label(s, 3.85, 1.82, 0.7, 'out', { size: 9, h: 0.24, color: C.blue, align: 'right' });
    label(s, 3.9, 1.35, 2.4, '**Reflux** → carboxylic acid', { size: 11, h: 0.28, color: C.red });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Reflux: vapours condense and **drip back**, so the aldehyde is **oxidised further**.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**Aldehyde:** gently heat with a **limited** amount of oxidising agent and **distil** the aldehyde off **as it forms** (low b.p.: no H-bonds).',
    '**Carboxylic acid:** heat **under reflux** with **excess** oxidising agent: the aldehyde cannot escape and is oxidised further.',
    'Reflux lets a mixture be heated for a long time **without losing volatile** reactants or products.',
    '**Anti-bumping granules** give smooth boiling; never seal the apparatus.',
  ],
  worked: { head: 'Exam technique', q: 'Why does the aldehyde distil off before it can be oxidised?',
    steps: [['Aldehyde', 'no O–H: no hydrogen bonding'], ['B.p.', 'lower than the alcohol and the acid'], ['Answer', 'it evaporates and leaves the flask first']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the reflux condenser **open** at the top?',
  notes: 'QUICK CHECK ANSWER: a sealed system would build up pressure when heated and could explode.\nSpec 4.2.1 (c) and PAG 5: distillation to collect an aldehyde; heating under reflux to make a carboxylic acid. Apparatus sketches are schematic (Quickfit). Heating is often with an electric heater or water bath because alcohols are flammable.',
}), '4.2.1 (c) Distil or reflux');

// ======================= 11 OXIDATION EQUATIONS =======================
reg(D.contentSlide({
  title: 'Writing Oxidation Equations',
  subtitle: 'Specification 4.2.1 (c)',
  tag: '4.2.1 (c)', caption: '[O] represents an oxygen atom from the oxidising agent',
  draw: (s, p) => {
    const rows = [['Primary → aldehyde (distil)', 'ox ald', 'ethanal'], ['Primary → carboxylic acid (reflux)', 'ox acid', 'ethanoic'], ['Secondary → ketone (reflux)', 'ox ket', 'propanone']];
    rows.forEach(([h, k, mk], i) => {
      const y = 1.45 + i * 1.4;
      label(s, 0.85, y, 5.3, `**${h}**`, { size: 11, h: 0.28, align: 'left', color: C.blue });
      box(s, 0.85, y + 0.32, 5.3, 0.48, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.95, y + 0.32, 5.1, `**${EQ[k]}**`, { size: 12, h: 0.48 });
      skeletal(s, 4.6, y + 1.15, 0.3, M[mk]);
    });
  },
  head: 'Key ideas',
  lines: [
    'Use **[O]** for the oxidising agent; **water** is always a product from the alcohol.',
    '**Alcohol → aldehyde/ketone:** + **[O]** → product + **H₂O**.',
    '**Alcohol → acid:** + **2[O]** → acid + **H₂O**.',
    '**Aldehyde → acid:** + **[O]** → acid (no water).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for propan-1-ol → propanoic acid.',
    steps: [['Reagent', '2[O], reflux'], ['Products', 'CH₃CH₂COOH + H₂O'], ['Answer', EQ['ox prop acid']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Write the equation for ethanal → ethanoic acid.',
  notes: `QUICK CHECK ANSWER: ${EQ['ox ald acid']}.\nSpec 4.2.1 (c). Every [O] equation is atom-balanced in the build script (treating [O] as one O atom); product skeletal formulae drawn from atom graphs.`,
}), '4.2.1 (c) [O] equations');

// ======================= 12 PRACTICE: OXIDATION =======================
{
  const s = D.contentHeader('Practice: Oxidation Products', 'Specification 4.2.1 (c) • classify → product → conditions → [O] equation', { tag: '4.2.1 (c)', pag: 5 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Propan-1-ol is heated with acidified dichromate. Give both possible organic products and how to obtain each.',
    [['Class', classify(M.propan1ol)], ['Distil', `propanal: ${EQ['ox prop ald']}`], ['Reflux', `propanoic acid: ${EQ['ox prop acid']}`], ['Colour', 'orange → green in both']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name the product when butan-2-ol is refluxed with acidified dichromate.',
    '**2** Write the equation for the complete oxidation of butan-1-ol.',
    '**3** Cyclohexanol is oxidised. Name the product and write the equation (use C₆H₁₁OH).',
    '**4** A C₄H₁₀O alcohol does not turn dichromate green. Name it.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is **excess** oxidising agent used under reflux?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Butanone (secondary → ketone). 2) ${EQ['ox but acid']}. 3) Cyclohexanone: ${EQ['ox cyc']}. 4) 2-methylpropan-2-ol (tertiary).\nQUICK CHECK: to make sure all the aldehyde is oxidised to the carboxylic acid.\nAll equations atom-balanced in the build script.`);
  reg(s, 'Practice: oxidation');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.2.1 (c) • oxidation', [
  { q: 'State the reagents for oxidising an alcohol and the colour change.', marks: 2, ms: 'Acidified potassium dichromate / K₂Cr₂O₇ + H₂SO₄ (1); orange to green (1).' },
  { q: 'Explain how you would make ethanal rather than ethanoic acid from ethanol.', marks: 2, ms: 'Distil the product off as it forms (1); with limited oxidising agent / so it is not oxidised further (1).' },
  { q: 'Write the equation, using [O], for the oxidation of propan-2-ol.', marks: 1, ms: `${EQ['ox ket']} (1).` },
  { q: 'Explain why tertiary alcohols are not oxidised.', marks: 1, ms: 'No hydrogen atom on the carbon bonded to –OH (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 DEHYDRATION =======================
reg(D.contentSlide({
  title: 'Dehydration: Elimination of Water',
  subtitle: 'Specification 4.2.1 (d)',
  tag: '4.2.1 (d)', caption: 'butan-2-ol can lose water in two directions: three alkenes form',
  draw: (s, p) => {
    box(s, 0.85, 1.5, 5.3, 0.5, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.95, 1.5, 5.1, `**${strip('dehyd')}**   (H₃PO₄ or conc. H₂SO₄, heat)`, { size: 11.5, h: 0.5 });
    skeletal(s, 1.0, 3.05, 0.48, M.butan2ol); cap(s, 0.75, 3.35, 1.8, '**butan-2-ol**');
    arrow(s, 2.6, 2.95, 3.3, 2.5, C.ink, 1.75); arrow(s, 2.6, 3.05, 3.3, 3.6, C.ink, 1.75);
    skeletal(s, 3.6, 2.55, 0.42, M.but1ene); cap(s, 3.4, 2.82, 2.2, '**but-1-ene**');
    skeletal(s, 3.6, 3.85, 0.42, M.but2ene); cap(s, 3.4, 4.12, 2.6, '**but-2-ene** (E and Z)');
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'An **elimination** reaction: H and OH are removed from **adjacent** carbons.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**Dehydration:** alcohol → **alkene + water**.',
    'Conditions: heat with an **acid catalyst**: **concentrated H₃PO₄** or **H₂SO₄**.',
    'The OH and an H on a **neighbouring carbon** are removed: a **C=C** forms between them.',
    'Unsymmetrical alcohols can give **several alkenes**, including **E/Z** isomers.',
  ],
  worked: { head: 'Exam technique', q: 'How many alkenes form when butan-2-ol is dehydrated? Name them.',
    steps: [['C1 side', 'but-1-ene'], ['C3 side', 'but-2-ene, which has E/Z isomers'], ['Answer', 'three: but-1-ene, (E)- and (Z)-but-2-ene']], size: 11 },
  workedH: 1.75,
  qc: 'Name the alkene formed by dehydrating cyclohexanol.',
  notes: `QUICK CHECK ANSWER: cyclohexene (${strip('dehyd cyc')}).\nSpec 4.2.1 (d): elimination of H₂O from alcohols in the presence of an acid catalyst and heat to form alkenes. ${strip('dehyd but')} (balanced); structures from atom graphs (both alkenes ${F('C4H8')}).`,
}), '4.2.1 (d) Dehydration');

// ======================= 15 SUBSTITUTION =======================
reg(D.contentSlide({
  title: 'Substitution: Making Haloalkanes',
  subtitle: 'Specification 4.2.1 (e)',
  tag: '4.2.1 (e)', caption: 'the –OH group is replaced by a halogen atom',
  draw: (s, p) => {
    [['HBr make', 'HBr made in the flask'], ['subst', 'then substitution']].forEach(([k, t], i) => {
      const y = 1.5 + i * 0.95;
      label(s, 0.85, y, 5.3, `**${t}**`, { size: 11, h: 0.28, align: 'left', color: C.blue });
      box(s, 0.85, y + 0.3, 5.3, 0.48, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.95, y + 0.3, 5.1, `**${strip(k)}**`, { size: 12, h: 0.48 });
    });
    skeletal(s, 1.4, 3.85, 0.5, M.ethanol); arrow(s, 2.5, 3.75, 3.5, 3.75, C.ink, 1.75); label(s, 2.35, 3.35, 1.3, 'NaBr / H₂SO₄', { size: 9.5, h: 0.24, color: C.grey });
    skeletal(s, 4.0, 3.85, 0.5, M.bromoethane);
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Heat under **reflux**; the haloalkane is then separated and purified (4.2.3).', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Alcohol + **hydrogen halide** → **haloalkane** + water: a **substitution** reaction.',
    'For bromoalkanes, HBr is made **in situ** from **NaBr** (or KBr) and **concentrated H₂SO₄**.',
    'The mixture is heated under **reflux**.',
    'Chloroalkanes can be made using **HCl**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for butan-1-ol reacting with HBr.',
    steps: [['Swap', '–OH replaced by –Br'], ['By-product', 'H₂O'], ['Answer', strip('subst but')]], size: 11 },
  workedH: 1.75,
  qc: 'Why is HBr made in the flask rather than added as a gas?',
  notes: `QUICK CHECK ANSWER: HBr is a toxic, corrosive gas; making it in situ from NaBr and H₂SO₄ is safer and easier.\nSpec 4.2.1 (e): substitution with halide ions in the presence of acid (e.g. NaBr/H₂SO₄) to form haloalkanes. Equations balanced in the build script (${strip('subst Cl')} also checked).`,
}), '4.2.1 (e) Substitution');

// ======================= 16 PRACTICE: PATHWAYS =======================
{
  const s = D.contentHeader('Practice: Alcohol Reaction Pathways', 'Specification 4.2.1 (c)–(e) • name the reaction type, reagents and conditions', { tag: '4.2.1 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Starting from propan-2-ol, give the reagents and product for (a) oxidation, (b) dehydration, (c) substitution.',
    [['Oxidation', 'K₂Cr₂O₇/H₂SO₄, reflux → propanone'], ['Dehydration', 'H₃PO₄, heat → propene'], ['Substitution', 'NaBr/H₂SO₄, reflux → 2-bromopropane'], ['Types', 'oxidation; elimination; substitution']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Give the reagents and conditions to convert ethanol into ethene.',
    '**2** Name the product of propan-1-ol with HCl.',
    '**3** Suggest a two-step route from propene to propanone.',
    '**4** Name the organic product when 2-methylpropan-2-ol is heated with conc. H₃PO₄.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which of these reactions **removes** a small molecule?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Concentrated H₃PO₄ (or H₂SO₄), heat. 2) 1-chloropropane. 3) Steam + H₃PO₄ → propan-2-ol (major); then K₂Cr₂O₇/H₂SO₄, reflux → propanone. 4) 2-methylpropene.\nQUICK CHECK: dehydration (elimination of water).');
  reg(s, 'Practice: pathways');
}

// ======================= 17 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.2.1 (d)–(e) • dehydration and substitution', [
  { q: 'Give the reagents and conditions for the dehydration of ethanol.', marks: 2, ms: 'Concentrated H₃PO₄ or H₂SO₄ (1); heat (1).' },
  { q: 'Name all the alkenes formed when butan-2-ol is dehydrated.', marks: 2, ms: 'But-1-ene (1); (E)- and (Z)-but-2-ene (1).' },
  { q: 'Write the equation for ethanol reacting with HBr and name the type of reaction.', marks: 2, ms: `${strip('subst')} (1); substitution (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 18 SUMMARY =======================
{
  const s = D.contentHeader('Summary: Reactions of Alcohols', 'Specification 4.2.1 • reagent, conditions, product, type', { tag: 'Summary' });
  const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
  const rows = [
    ['Combustion', 'O₂', 'ignite', 'CO₂ + H₂O', 'oxidation'],
    ['Oxidation (1°, limited)', 'K₂Cr₂O₇ / H₂SO₄', 'warm, distil', 'aldehyde', 'oxidation'],
    ['Oxidation (1°, excess)', 'K₂Cr₂O₇ / H₂SO₄', 'reflux', 'carboxylic acid', 'oxidation'],
    ['Oxidation (2°)', 'K₂Cr₂O₇ / H₂SO₄', 'reflux', 'ketone', 'oxidation'],
    ['Dehydration', 'conc. H₃PO₄ or H₂SO₄', 'heat', 'alkene + H₂O', 'elimination'],
    ['Substitution', 'NaBr + H₂SO₄ (HBr)', 'reflux', 'haloalkane + H₂O', 'substitution'],
  ];
  s.addTable([[HDR('Reaction'), HDR('Reagent'), HDR('Conditions'), HDR('Product'), HDR('Type')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x: 0.45, y: 1.35, w: 12.43, colW: [2.6, 2.8, 2.0, 2.8, 2.23], rowH: 0.65, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Which alcohol class gives **no** reaction with acidified dichromate?');
  D.notes(s, 'QUICK CHECK ANSWER: tertiary.\nSummary of 4.2.1 (b)–(e).');
  reg(s, 'Summary: reactions');
}

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Hydroxyl group', '–OH, the alcohol functional group.'],
  ['Hydrogen bonding', 'Raises b.p.; makes small alcohols soluble.'],
  ['Volatility', 'Alcohols less volatile than alkanes.'],
  ['Primary alcohol', 'C–OH carbon bonded to ≤ 1 carbon.'],
  ['Secondary alcohol', 'C–OH carbon bonded to 2 carbons.'],
  ['Tertiary alcohol', 'C–OH carbon bonded to 3 carbons.'],
  ['Acidified dichromate', 'K₂Cr₂O₇/H₂SO₄: orange → green.'],
  ['[O]', 'Oxygen from the oxidising agent.'],
  ['Aldehyde', 'Primary oxidation product; distil off.'],
  ['Carboxylic acid', 'Full oxidation of 1°; reflux.'],
  ['Ketone', 'Oxidation product of a 2° alcohol.'],
  ['Distillation', 'Separates a volatile product as it forms.'],
  ['Reflux', 'Continuous boiling and condensing.'],
  ['Dehydration', 'Elimination of water → alkene.'],
  ['Acid catalyst', 'Conc. H₃PO₄ or H₂SO₄.'],
  ['Substitution', '–OH replaced by halogen.'],
], { notes: 'Cover-and-recall. Oxidation answers need "acidified", the colour change and distil vs reflux.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('This question is about butan-1-ol, CH₃CH₂CH₂CH₂OH (Mᵣ 74.0).', [
  { l: 'a', q: 'Classify butan-1-ol.', marks: 1, ms: `${classify(M.butan1ol)} (1).` },
  { l: 'b', q: 'Butan-1-ol boils at 118 °C and pentane (Mᵣ 72.0) at 36 °C. Explain the difference.', marks: 3, ms: 'Butan-1-ol has hydrogen bonds (1); pentane only London forces (1); hydrogen bonds stronger, more energy needed (1).' },
  { l: 'c', q: 'State the reagents for oxidising butan-1-ol and the colour change.', marks: 2, ms: 'Acidified potassium dichromate / K₂Cr₂O₇ + H₂SO₄ (1); orange to green (1).' },
  { l: 'd', q: 'Explain how the conditions decide whether butanal or butanoic acid is made.', marks: 2, ms: 'Distil (limited oxidant) to remove butanal as it forms (1); reflux (excess oxidant) to give butanoic acid (1).' },
  { l: 'e', q: 'Write the equation, using [O], for the oxidation of butan-1-ol to butanoic acid.', marks: 1, ms: `${EQ['ox but acid']} (1).` },
  { l: 'f', q: 'Name the organic product and give the conditions for the dehydration of butan-1-ol.', marks: 2, ms: 'But-1-ene (1); conc. H₃PO₄ / H₂SO₄, heat (1).' },
  { l: 'g', q: 'Name the product with NaBr / H₂SO₄ and the type of reaction.', marks: 2, ms: '1-bromobutane (1); substitution (1).' },
], 13, { subtitle: 'Specification 4.2.1 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Classify: propan-1-ol, pentan-3-ol, 2-methylbutan-2-ol.', marks: 3, ms: 'Primary (1); secondary (1); tertiary (1).' },
  { n: '2', q: 'Explain why ethanol is miscible with water but hexan-1-ol is only slightly soluble.', marks: 3, ms: 'Both have –OH that hydrogen bonds with water (1); hexan-1-ol has a long non-polar chain (1); which cannot hydrogen bond / disrupts water H-bonding (1).' },
  { n: '3', q: 'Give the two possible products of oxidising propan-1-ol, the conditions for each and the [O] equations.', marks: 4, ms: `Propanal, distil (1); ${EQ['ox prop ald']} (1); propanoic acid, reflux (1); ${EQ['ox prop acid']} (1).` },
  { n: '4', q: 'Explain why a tertiary alcohol does not react with acidified dichromate.', marks: 1, ms: 'No H on the C–OH carbon (1).' },
  { n: '5', q: '**Extended response.** Butan-2-ol is heated with concentrated phosphoric acid. Name and explain the products, including any stereoisomers.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Dehydration / elimination of water; acid catalyst, heat.',
    'OH and H removed from adjacent carbons; C=C forms.',
    'H removed from C1 gives but-1-ene.',
    'H removed from C3 gives but-2-ene.',
    'But-2-ene shows E/Z isomerism: two different groups on each C of C=C.',
    'So three alkenes: but-1-ene, (E)-but-2-ene, (Z)-but-2-ene; equation C₄H₉OH → C₄H₈ + H₂O.',
  ], 'Level 3 answers name all three alkenes, explain why each forms AND explain the E/Z isomerism.');
}
D.homework('Answer every question. Always state conditions.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.2.1_Alcohols.pptx')).then(() => { console.log(SLIDES.join('\n')); });
