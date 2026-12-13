// build_6_1_3.js — OCR A Level Chemistry A (H432) 6.1.3 Carboxylic acids and esters:
// carboxylic acids (solubility, reactions as acids); esters (naming; from acids and from anhydrides; hydrolysis
// in acid and alkali); acyl chlorides (preparation; reactions with water, alcohols, phenols, ammonia and amines).
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_1_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, chain, molFormula } = require('./alevel_common');

const DECK = {
  code: '6.1.3',
  title: 'Carboxylic acids and esters',
  subtitle: 'Acidity, esterification, hydrolysis and acyl chlorides',
  specRange: '6.1.3 (a)–(f)',
  paper: 'Papers 2 and 3',
  keywords: ['Carboxylic acid', 'Ester', 'Acid anhydride', 'Hydrolysis', 'Acyl chloride', 'Amide'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= STRUCTURES (checked) =======================
const ACID = n => chain(n, { subs: [[n, 'O', 2, 'up'], [n, 'O', 1, 'right']] });
assert.strictEqual(molFormula(ACID(2)), 'C2H4O2'); assert.strictEqual(molFormula(ACID(3)), 'C3H6O2');
// ethyl ethanoate drawn as a graph: CH3–C(=O)–O–CH2–CH3
const ETHAC = { at: [['C', 0, 0], ['C', 0.87, -0.5], ['O', 0.87, -1.25], ['O', 1.74, 0], ['C', 2.61, -0.5], ['C', 3.48, 0]], bd: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [4, 5, 1]] };
assert.strictEqual(molFormula(ETHAC), 'C4H8O2');
const ACYL = { at: [['C', 0, 0], ['C', 0.87, -0.5], ['O', 0.87, -1.25], ['Cl', 1.74, 0]], bd: [[0, 1, 1], [1, 2, 2], [1, 3, 1]] };
assert.strictEqual(molFormula(ACYL), 'C2H3ClO');

// ======================= NAMING ESTERS (checked) =======================
const ALK = ['', 'methyl', 'ethyl', 'propyl', 'butyl'], ATE = ['', 'methanoate', 'ethanoate', 'propanoate', 'butanoate'];
const esterName = (alc, acid) => `${ALK[alc]} ${ATE[acid]}`;
const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// formulae: acid CnH(2n)O2 + alcohol CmH(2m+2)O → ester C(n+m)H(2(n+m))O2 + H2O
function esterify(acid, alc) {
  const a = `C${acid}H${2 * acid}O2`, b = `C${alc}H${2 * alc + 2}O`, e = `C${acid + alc}H${2 * (acid + alc)}O2`;
  eq(`est ${acid},${alc}`, [[1, a, 'l'], [1, b, 'l']], [[1, e, 'l'], [1, 'H2O', 'l']], { rev: true });
  return e;
}
assert.strictEqual(esterName(2, 2), 'ethyl ethanoate'); assert.strictEqual(esterName(1, 3), 'methyl propanoate');
assert.strictEqual(esterify(2, 2), 'C4H8O2'); assert.strictEqual(esterify(3, 1), 'C4H8O2'); assert.strictEqual(esterify(1, 3), 'C4H8O2');
// isomers: C4H8O2 esters
const C4 = [[1, 3], [3, 1], [2, 2]].map(([acid, alc]) => esterName(alc, acid));
assert.deepStrictEqual(C4, ['propyl methanoate', 'methyl propanoate', 'ethyl ethanoate']);

// ======================= EQUATIONS (checked) =======================
eq('Mg', [[2, 'CH3COOH', 'aq'], [1, 'Mg', 's']], [[1, '(CH3COO)2Mg', 'aq'], [1, 'H2', 'g']]);
eq('Mg ionic', [[2, 'H^+', 'aq'], [1, 'Mg', 's']], [[1, 'Mg^2+', 'aq'], [1, 'H2', 'g']]);
eq('carbonate', [[2, 'CH3COOH', 'aq'], [1, 'Na2CO3', 'aq']], [[2, 'CH3COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('carb ionic', [[2, 'H^+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('NaOH', [[1, 'CH3COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'CH3COONa', 'aq'], [1, 'H2O', 'l']]);
eq('OH ionic', [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'H2O', 'l']]);
eq('CuO', [[2, 'CH3COOH', 'aq'], [1, 'CuO', 's']], [[1, '(CH3COO)2Cu', 'aq'], [1, 'H2O', 'l']]);
eq('esterif', [[1, 'CH3COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('prop meth', [[1, 'CH3CH2COOH', 'l'], [1, 'CH3OH', 'l']], [[1, 'CH3CH2COOCH3', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('anhydride', [[1, '(CH3CO)2O', 'l'], [1, 'CH3OH', 'l']], [[1, 'CH3COOCH3', 'l'], [1, 'CH3COOH', 'l']]);
eq('anh phenol', [[1, '(CH3CO)2O', 'l'], [1, 'C6H5OH', 's']], [[1, 'CH3COOC6H5', 'l'], [1, 'CH3COOH', 'l']]);
eq('aspirin', [[1, 'C7H6O3', 's'], [1, '(CH3CO)2O', 'l']], [[1, 'C9H8O4', 's'], [1, 'CH3COOH', 'l']]);
eq('hyd acid', [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], [[1, 'CH3COOH', 'aq'], [1, 'C2H5OH', 'aq']], { rev: true });
eq('hyd alk', [[1, 'CH3COOC2H5', 'l'], [1, 'NaOH', 'aq']], [[1, 'CH3COONa', 'aq'], [1, 'C2H5OH', 'aq']]);
eq('hyd alk mp', [[1, 'CH3CH2COOCH3', 'l'], [1, 'NaOH', 'aq']], [[1, 'CH3CH2COONa', 'aq'], [1, 'CH3OH', 'aq']]);
eq('SOCl2', [[1, 'CH3COOH', 'l'], [1, 'SOCl2', 'l']], [[1, 'CH3COCl', 'l'], [1, 'SO2', 'g'], [1, 'HCl', 'g']]);
eq('SOCl2 prop', [[1, 'CH3CH2COOH', 'l'], [1, 'SOCl2', 'l']], [[1, 'CH3CH2COCl', 'l'], [1, 'SO2', 'g'], [1, 'HCl', 'g']]);
eq('acyl water', [[1, 'CH3COCl', 'l'], [1, 'H2O', 'l']], [[1, 'CH3COOH', 'aq'], [1, 'HCl', 'g']]);
eq('acyl alcohol', [[1, 'CH3COCl', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'HCl', 'g']]);
eq('acyl phenol', [[1, 'CH3COCl', 'l'], [1, 'C6H5OH', 's']], [[1, 'CH3COOC6H5', 'l'], [1, 'HCl', 'g']]);
eq('acyl NH3', [[1, 'CH3COCl', 'l'], [2, 'NH3', 'aq']], [[1, 'CH3CONH2', 's'], [1, 'NH4Cl', 'aq']]);
eq('acyl amine', [[1, 'CH3COCl', 'l'], [2, 'CH3NH2', 'aq']], [[1, 'CH3CONHCH3', 's'], [1, 'CH3NH3Cl', 'aq']]);
eq('prop ethylamine', [[1, 'CH3CH2COCl', 'l'], [2, 'C2H5NH2', 'aq']], [[1, 'CH3CH2CONHC2H5', 's'], [1, 'C2H5NH3Cl', 'aq']]);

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

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Carboxylic acids and esters',
  titleSize: 36,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'COO', text: 'Acidity, esterification, hydrolysis and the reactions of acyl chlorides' },
    { icon: '✓', text: 'Every equation is balanced, ester names are generated from formulae, and structures are checked' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.1.3 Carboxylic acids and esters: (a) solubility of carboxylic acids (hydrogen bonding); (b) reactions as acids with metals, carbonates and bases; (c) esterification of carboxylic acids with alcohols (acid catalyst) and of acid anhydrides with alcohols and phenols; (d) hydrolysis of esters in hot aqueous acid and hot aqueous alkali; (e) formation of acyl chlorides from carboxylic acids using SOCl₂; (f) reactions of acyl chlorides with water, alcohols, phenols, ammonia and primary amines. Letters from memory: see SPEC_6_1_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.1.3 (a)', text: 'Explain the **solubility** of carboxylic acids.' },
  { code: '6.1.3 (b)', text: 'Write equations for carboxylic acids with **metals, carbonates and bases**.' },
  { code: '6.1.3 (c)', text: '**Name** esters and make them from **acids and alcohols**.' },
  { code: '6.1.3 (c)', text: 'Make esters from **acid anhydrides**.' },
  { code: '6.1.3 (d)', text: 'Compare **acid** and **alkaline hydrolysis** of esters.' },
  { code: '6.1.3 (e)', text: 'Prepare **acyl chlorides** with SOCl₂.' },
  { code: '6.1.3 (f)', text: 'Write equations for acyl chlorides with **water, alcohols and phenols**.' },
  { code: '6.1.3 (f)', text: 'Write equations for acyl chlorides with **ammonia and amines**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.1.3 (a)–(f), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.1.3', [
  'Builds on **oxidation of alcohols and aldehydes** (4.2.1, 6.1.2) and **acids** (2.1.4).',
  'Acyl chlorides + amines make **amides**, leading to **polyamides** (6.2.2, 6.2.3).',
  'Ester hydrolysis returns in **polyesters** (6.2.3).',
  'Exam errors: ester names **back to front**; forgetting **2NH₃**; hydrolysis in alkali gives the **salt**, not the acid.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2.1 • oxidation', q: 'How is ethanoic acid made from ethanol?' },
  { from: '2.1.4 • acids', q: 'Write the ionic equation for an acid with a carbonate.' },
  { from: '2.2.2 • H bonds', q: 'Which atoms are needed for hydrogen bonding?' },
  { from: '5.1.3 • weak acids', q: 'Write the Ka expression for ethanoic acid.' },
  { from: '3.2.3 • equilibrium', q: 'How can the yield of a reversible reaction be increased?' },
  { from: '6.1.1 • phenol', q: 'Does phenol react with sodium carbonate?' },
], { subtitle: 'Recall from 2.1.4, 2.2.2, 3.2.3, 4.2.1, 5.1.3 and 6.1.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Heat under reflux with excess acidified potassium dichromate(VI).\n2. 2H⁺ + CO₃²⁻ → H₂O + CO₂.\n3. H bonded to N, O or F; and a lone pair on N, O or F.\n4. Ka = [H⁺][CH₃COO⁻] / [CH₃COOH].\n5. Use an excess of one reactant, or remove a product.\n6. No.' }), 'Retrieval starter');

// ======================= 5 CARBOXYLIC ACIDS =======================
reg(D.contentSlide({
  title: 'Carboxylic Acids',
  subtitle: 'Specification 6.1.3 (a)',
  tag: '6.1.3 (a)', caption: 'the carboxyl group, –COOH, forms hydrogen bonds with water',
  draw: (s, p) => {
    skeletal(s, 1.2, 2.5, 0.6, ACID(2)); label(s, 0.9, 2.85, 2.2, `**ethanoic acid** (${sub(molFormula(ACID(2)))})`, { size: 10, h: 0.26, align: 'left' });
    skeletal(s, 3.9, 2.5, 0.6, ACID(3)); label(s, 3.6, 2.85, 2.4, `**propanoic acid** (${sub(molFormula(ACID(3)))})`, { size: 10, h: 0.26, align: 'left' });
    table(s, 0.85, 3.35, 5.3, [2.0, 3.3], ['Acid', 'formula'], [['methanoic acid', 'HCOOH'], ['ethanoic acid', 'CH₃COOH'], ['benzoic acid', 'C₆H₅COOH'], ['ethanedioic acid', 'HOOC–COOH']], { size: 10.5, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    '**Carboxyl group:** –COOH; names end in **-oic acid**.',
    'Small acids are **soluble**: C=O and O–H form **hydrogen bonds** with water.',
    'Solubility **decreases** as the non-polar hydrocarbon chain gets longer.',
    'They are **weak acids**: RCOOH ⇌ RCOO⁻ + H⁺.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ethanoic acid is soluble in water.',
    steps: [['Groups', 'polar C=O and O–H'], ['Bonding', 'hydrogen bonds form with water'], ['Answer', 'mixes with water: soluble']], size: 11 },
  workedH: 1.75,
  qc: 'Why is hexanoic acid less soluble than ethanoic acid?',
  notes: 'QUICK CHECK ANSWER: the longer non-polar hydrocarbon chain cannot hydrogen bond with water and disrupts water’s hydrogen bonding.\nSpec 6.1.3 (a). Skeletal structures drawn from atom graphs; formulae asserted.',
}), '6.1.3 (a) Carboxylic acids');

// ======================= 6 REACTIONS AS ACIDS =======================
reg(D.contentSlide({
  title: 'Reactions of Carboxylic Acids as Acids',
  subtitle: 'Specification 6.1.3 (b)',
  tag: '6.1.3 (b)', caption: 'salts are named as carboxylates: ethanoic acid → ethanoate',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.1, 4.2], ['React with', 'full and ionic equations'], [
      ['metal', EQ.Mg], ['', EQ['Mg ionic']], ['carbonate', EQ.carbonate], ['', EQ['carb ionic']], ['alkali', EQ.NaOH], ['', EQ['OH ionic']], ['metal oxide', EQ.CuO],
    ], { size: 9, rowH: 0.48 });
  },
  head: 'Key ideas',
  lines: [
    '**Metal:** salt + **hydrogen** (redox; effervescence).',
    '**Carbonate:** salt + water + **CO₂** (effervescence): the test for –COOH.',
    '**Alkali / metal oxide:** salt + water (neutralisation).',
    'The salt contains the **carboxylate** ion, RCOO⁻.',
  ],
  worked: { head: 'Exam technique', q: 'How can you show a compound contains –COOH and not a phenol –OH?',
    steps: [['Reagent', 'Na₂CO₃(aq)'], ['–COOH', 'effervescence: CO₂ turns limewater milky'], ['Phenol', 'no effervescence']], size: 11 },
  workedH: 1.75,
  qc: 'Name the salt formed from propanoic acid and sodium hydroxide.',
  notes: 'QUICK CHECK ANSWER: sodium propanoate, CH₃CH₂COONa.\nSpec 6.1.3 (b). All full and ionic equations balanced by eq().',
}), '6.1.3 (b) Acid reactions');

// ======================= 7 PRACTICE: ACIDS =======================
{
  const s = D.contentHeader('Practice: Carboxylic Acids', 'Specification 6.1.3 (a), (b) • full and ionic equations', { tag: '6.1.3 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write full and ionic equations for ethanoic acid + magnesium, and state two observations.',
    [['Full', EQ.Mg], ['Ionic', EQ['Mg ionic']], ['Observe', 'effervescence; magnesium dissolves'], ['Type', 'redox']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for methanoic acid with sodium carbonate.',
    '**2** Name CH₃CH₂COOK.',
    '**3** Explain how solubility changes from methanoic acid to hexanoic acid.',
    '**4** Write the equation for ethanoic acid with copper(II) oxide.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which gas is produced by a carboxylic acid with a **metal**?');
  eq('methanoic carb', [[2, 'HCOOH', 'aq'], [1, 'Na2CO3', 'aq']], [[2, 'HCOONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['methanoic carb']}. 2) Potassium propanoate. 3) Decreases: longer non-polar chain. 4) ${EQ.CuO}.\nQUICK CHECK: hydrogen.`);
  reg(s, 'Practice: acids');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.1.3 (a), (b) • carboxylic acids', [
  { q: 'Explain why ethanoic acid is soluble in water.', marks: 2, ms: 'Polar C=O / O–H groups (1); form hydrogen bonds with water (1).' },
  { q: 'Write the equation for ethanoic acid with magnesium and state one observation.', marks: 2, ms: `${EQ.Mg} (1); effervescence / Mg dissolves (1).` },
  { q: 'Write the ionic equation for a carboxylic acid reacting with a carbonate.', marks: 1, ms: `${EQ['carb ionic']} (1).` },
  { q: 'Name CH₃CH₂COONa.', marks: 1, ms: 'Sodium propanoate (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 ESTERS =======================
reg(D.contentSlide({
  title: 'Esters: Naming and Esterification',
  subtitle: 'Specification 6.1.3 (c)',
  tag: '6.1.3 (c)', caption: 'ethyl ethanoate: the "ethyl" part comes from the alcohol; the "ethanoate" part from the acid',
  draw: (s, p) => {
    skeletal(s, 1.4, 2.55, 0.65, ETHAC);
    label(s, 0.95, 2.85, 1.6, 'from the acid', { size: 9, h: 0.22, color: C.blue }); label(s, 2.95, 2.85, 1.6, 'from the alcohol', { size: 9, h: 0.22, color: C.green });
    label(s, 0.85, 3.15, 5.3, `**ethyl ethanoate** (${sub(molFormula(ETHAC))})`, { size: 10.5, h: 0.26 });
    eqBox(s, 0.85, 3.55, 5.3, EQ.esterif, { size: 10.5, h: 0.45 });
    table(s, 0.85, 4.15, 5.3, [1.8, 1.8, 1.7], ['acid', 'alcohol', 'ester'], [['ethanoic', 'ethanol', esterName(2, 2)], ['propanoic', 'methanol', esterName(1, 3)], ['methanoic', 'propan-1-ol', esterName(3, 1)]], { size: 10, rowH: 0.34 });
  },
  head: 'Key ideas',
  lines: [
    '**Esterification:** carboxylic acid + alcohol ⇌ ester + water.',
    'Conditions: **conc. H₂SO₄** catalyst, warm (or reflux); **reversible**.',
    'Name: **alkyl** (from the alcohol) + **-oate** (from the acid).',
    'Esters have **fruity smells**: used in flavourings, perfumes and solvents.',
  ],
  worked: { head: 'Worked example', q: 'Name and write the equation for the ester from propanoic acid and methanol.',
    steps: [['Alcohol', 'methyl'], ['Acid', 'propanoate'], ['Answer', `${esterName(1, 3)}: ${EQ['prop meth']}`]], size: 10.5 },
  workedH: 1.75,
  qc: `Name the three esters with formula C₄H₈O₂.`,
  notes: `QUICK CHECK ANSWER: ${C4.join(', ')}.\nSpec 6.1.3 (c). Ester names are generated from the acid and alcohol chain lengths; formulae (CₙH₂ₙO₂) checked by balancing each esterification with eq().`,
}), '6.1.3 (c) Esterification');

// ======================= 10 ANHYDRIDES =======================
reg(D.contentSlide({
  title: 'Esters from Acid Anhydrides',
  subtitle: 'Specification 6.1.3 (c)',
  tag: '6.1.3 (c)', caption: 'ethanoic anhydride, (CH₃CO)₂O, reacts with alcohols and phenols',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ.anhydride, { size: 10.5, h: 0.48 });
    label(s, 0.85, 2.1, 5.3, 'methanol → **methyl ethanoate** + ethanoic acid', { size: 9.5, h: 0.24, color: C.grey });
    eqBox(s, 0.85, 2.45, 5.3, EQ['anh phenol'], { size: 10.5, h: 0.48 });
    label(s, 0.85, 2.95, 5.3, 'phenol → **phenyl ethanoate** (phenols do not esterify well with acids)', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 3.4, 5.3, 2.25, ['**Aspirin** is made this way:', `${EQ.aspirin}`, '(2-hydroxybenzoic acid + ethanoic anhydride)', 'Anhydride preferred: not reversible, safer than acyl chlorides.'], 10);
  },
  head: 'Key ideas',
  lines: [
    'An **acid anhydride** + alcohol (or phenol) → **ester + carboxylic acid**.',
    'Warm; **not reversible**, so the **yield is higher** than acid + alcohol.',
    'Works with **phenols**, which react only slowly with carboxylic acids.',
    'Less vigorous than acyl chlorides; no HCl given off.',
  ],
  worked: { head: 'Exam technique', q: 'Why is ethanoic anhydride used industrially to make aspirin rather than ethanoyl chloride?',
    steps: [['Reactivity', 'less vigorous: safer, controllable'], ['By-product', 'ethanoic acid, not corrosive HCl'], ['Cost', 'cheaper']], size: 11 },
  workedH: 1.75,
  qc: 'Give one advantage of using an anhydride rather than a carboxylic acid to make an ester.',
  notes: 'QUICK CHECK ANSWER: the reaction is not reversible, giving a higher yield (and it works with phenols).\nSpec 6.1.3 (c). Equations balanced by eq().',
}), '6.1.3 (c) Anhydrides');

// ======================= 11 HYDROLYSIS =======================
reg(D.contentSlide({
  title: 'Hydrolysis of Esters',
  subtitle: 'Specification 6.1.3 (d)',
  tag: '6.1.3 (d)', caption: 'heat under reflux with dilute acid (reversible) or with aqueous alkali (complete)',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**acid hydrolysis** (H₂SO₄(aq) or HCl(aq), reflux)', { size: 10.5, h: 0.26, align: 'left' });
    eqBox(s, 0.85, 1.85, 5.3, EQ['hyd acid'], { size: 10.5, h: 0.45 });
    label(s, 0.85, 2.45, 5.3, '**alkaline hydrolysis** (NaOH(aq), reflux)', { size: 10.5, h: 0.26, align: 'left' });
    eqBox(s, 0.85, 2.75, 5.3, EQ['hyd alk'], { size: 10.5, h: 0.45 });
    table(s, 0.85, 3.45, 5.3, [1.5, 1.9, 1.9], ['', 'acid', 'alkali'], [['reversible?', 'yes (equilibrium)', 'no (goes to completion)'], ['products', 'carboxylic acid + alcohol', 'carboxylate salt + alcohol'], ['use', '—', 'soap making (saponification)']], { size: 10, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    '**Hydrolysis:** splitting by reaction with water: the reverse of esterification.',
    '**Acid** hydrolysis is **reversible**: incomplete.',
    '**Alkaline** hydrolysis is **irreversible**: the carboxylate ion cannot react with the alcohol.',
    'Acidify afterwards to obtain the free carboxylic acid.',
  ],
  worked: { head: 'Worked example', q: 'Give the products of hydrolysing methyl propanoate with NaOH(aq).',
    steps: [['Equation', EQ['hyd alk mp']], ['Products', 'sodium propanoate + methanol'], ['Why complete', 'carboxylate cannot re-form the ester']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is alkaline hydrolysis usually preferred?',
  notes: 'QUICK CHECK ANSWER: it goes to completion (higher yield) and is faster.\nSpec 6.1.3 (d). Equations balanced by eq().',
}), '6.1.3 (d) Hydrolysis');

// ======================= 12 PRACTICE: ESTERS =======================
{
  const s = D.contentHeader('Practice: Esters', 'Specification 6.1.3 (c), (d) • name from alcohol + acid; hydrolysis splits them', { tag: '6.1.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Ethyl ethanoate is heated with NaOH(aq), then the mixture is acidified. Name the organic products at each stage.',
    [['Hydrolysis', EQ['hyd alk']], ['Stage 1', 'sodium ethanoate + ethanol'], ['Acidify', 'CH₃COO⁻ + H⁺ → CH₃COOH'], ['Answer', 'ethanoic acid and ethanol']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name CH₃COOCH₂CH₂CH₃ and CH₃CH₂CH₂COOCH₃.',
    '**2** Write the equation for making methyl ethanoate from ethanoic anhydride.',
    '**3** Give the conditions for esterification from an acid and an alcohol.',
    '**4** Explain why acid hydrolysis gives a low yield.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which part of an ester name comes from the **alcohol**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${esterName(3, 2)}; ${esterName(1, 4)}. 2) ${EQ.anhydride}. 3) Conc. H₂SO₄ catalyst, warm/reflux. 4) It is reversible: equilibrium mixture.\nQUICK CHECK: the first word (alkyl group).`);
  reg(s, 'Practice: esters');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.1.3 (c), (d) • esters', [
  { q: 'Name CH₃CH₂COOCH₃.', marks: 1, ms: `${esterName(1, 3)} (1).` },
  { q: 'Give the conditions and equation for making ethyl ethanoate from ethanoic acid.', marks: 3, ms: `Conc. H₂SO₄ catalyst (1); warm/reflux (1); ${EQ.esterif} (1).` },
  { q: 'Name the products of hydrolysing ethyl ethanoate with hot aqueous NaOH.', marks: 2, ms: 'Sodium ethanoate (1); ethanol (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 ACYL CHLORIDES =======================
reg(D.contentSlide({
  title: 'Acyl Chlorides',
  subtitle: 'Specification 6.1.3 (e)',
  tag: '6.1.3 (e)', caption: 'ethanoyl chloride: very reactive, fumes in moist air',
  draw: (s, p) => {
    skeletal(s, 2.4, 2.55, 0.7, ACYL);
    label(s, 0.85, 2.9, 5.3, `**ethanoyl chloride** (CH₃COCl)`, { size: 10.5, h: 0.26 });
    eqBox(s, 0.85, 3.4, 5.3, EQ.SOCl2, { size: 10.5, h: 0.45 });
    cream(s, 0.85, 4.05, 5.3, 1.6, ['Made with **thionyl chloride, SOCl₂**.', 'By-products SO₂ and HCl are **gases**: easy to separate.', 'Use a **fume cupboard**: SO₂ and HCl are toxic.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Acyl chlorides:** –COCl group; names end in **-oyl chloride**.',
    'Made from carboxylic acids with **SOCl₂**.',
    'Very **reactive**: the C is strongly δ+ (bonded to both O and Cl).',
    'Used to make esters and amides in high yield.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for making propanoyl chloride.',
    steps: [['Reagent', 'SOCl₂'], ['Equation', EQ['SOCl2 prop']], ['Note', 'by-products SO₂ and HCl escape']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why are the by-products of the SOCl₂ reaction convenient?',
  notes: 'QUICK CHECK ANSWER: both are gases, so they leave the mixture and the acyl chloride is easily purified.\nSpec 6.1.3 (e). Structure drawn from an atom graph; formula asserted. Equations balanced by eq().',
}), '6.1.3 (e) Acyl chlorides');

// ======================= 15 ACYL CHLORIDE REACTIONS =======================
reg(D.contentSlide({
  title: 'Reactions of Acyl Chlorides',
  subtitle: 'Specification 6.1.3 (f)',
  tag: '6.1.3 (f)', caption: 'all are vigorous at room temperature; HCl is produced (or NH₄Cl / an amine salt)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.15, 4.15], ['With', 'equation → product'], [
      ['water', EQ['acyl water']], ['alcohol', EQ['acyl alcohol']], ['phenol', EQ['acyl phenol']], ['ammonia', EQ['acyl NH3']], ['1° amine', EQ['acyl amine']],
    ], { size: 9.5, rowH: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    '**Water** → carboxylic acid (misty fumes of HCl).',
    '**Alcohols / phenols** → **esters**: not reversible, high yield.',
    '**Ammonia** → primary **amide**; **primary amine** → secondary (N-substituted) amide.',
    'Use **2 mol** of NH₃ or amine: the second neutralises the HCl.',
  ],
  worked: { head: 'Exam technique', q: 'Name the product of ethanoyl chloride + methylamine.',
    steps: [['Equation', EQ['acyl amine']], ['Amide', 'CH₃CONHCH₃'], ['Answer', 'N-methylethanamide']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why are 2 moles of NH₃ needed for each mole of acyl chloride?',
  notes: 'QUICK CHECK ANSWER: one reacts to form the amide; the second reacts with the HCl formed, giving NH₄Cl.\nSpec 6.1.3 (f). All equations balanced by eq().',
}), '6.1.3 (f) Acyl reactions');

// ======================= 16 COMPARING ROUTES =======================
reg(D.contentSlide({
  title: 'Three Routes to an Ester',
  subtitle: 'Specification 6.1.3 (c)–(f)',
  tag: '6.1.3 (f)', caption: 'choosing the reagent: yield, conditions, by-products and safety',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.4, 1.3, 1.3, 1.3], ['', 'acid + alcohol', 'anhydride', 'acyl chloride'], [
      ['conditions', 'conc. H₂SO₄, reflux', 'warm', 'room temp.'], ['reversible?', 'yes', 'no', 'no'], ['yield', 'low', 'high', 'high'], ['by-product', 'H₂O', 'RCOOH', 'HCl (toxic)'], ['with phenols', 'very slow', 'yes', 'yes'],
    ], { size: 9.5, rowH: 0.5 });
  },
  head: 'Key ideas',
  lines: [
    '**Acid + alcohol:** cheap, but an **equilibrium**: lower yield.',
    '**Anhydride:** higher yield; safer: used industrially (aspirin).',
    '**Acyl chloride:** fastest and highest yield, but vigorous; HCl fumes.',
    'Choose by **yield, cost, safety** and whether a **phenol** is involved.',
  ],
  worked: { head: 'Exam technique', q: 'Suggest the best route to make phenyl ethanoate in a school lab.',
    steps: [['Problem', 'phenol reacts slowly with acids'], ['Choice', 'ethanoic anhydride (or ethanoyl chloride in a fume cupboard)'], ['Reason', 'not reversible, good yield']], size: 10.5 },
  workedH: 1.75,
  qc: 'Which route produces a corrosive gas?',
  notes: 'QUICK CHECK ANSWER: the acyl chloride route (HCl).\nSpec 6.1.3 (c)–(f).',
}), '6.1.3 Routes');

// ======================= 17 PRACTICE: ACYL =======================
{
  const s = D.contentHeader('Practice: Acyl Chlorides', 'Specification 6.1.3 (e), (f) • RCOCl + H–X → RCO–X + HCl', { tag: '6.1.3 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Propanoic acid is converted into N-ethylpropanamide in two steps. Give reagents and equations.',
    [['Step 1', `SOCl₂: ${EQ['SOCl2 prop']}`], ['Step 2', 'ethylamine (2 mol)'], ['Equation', EQ['prop ethylamine']], ['Answer', 'N-ethylpropanamide']], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for ethanoyl chloride + water and state one observation.',
    '**2** Write the equation for ethanoyl chloride + phenol and name the product.',
    '**3** Write the equation for ethanoyl chloride + ammonia and name the product.',
    '**4** Name CH₃CH₂COCl.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What type of compound is formed from an acyl chloride and an **amine**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['acyl water']}; misty (steamy) fumes. 2) ${EQ['acyl phenol']}; phenyl ethanoate. 3) ${EQ['acyl NH3']}; ethanamide. 4) Propanoyl chloride.\nQUICK CHECK: an N-substituted (secondary) amide.`);
  reg(s, 'Practice: acyl chlorides');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.1.3 (e), (f) • acyl chlorides', [
  { q: 'Give the reagent and equation for preparing ethanoyl chloride from ethanoic acid.', marks: 2, ms: `SOCl₂ (1); ${EQ.SOCl2} (1).` },
  { q: 'Write the equation for ethanoyl chloride reacting with water and give one observation.', marks: 2, ms: `${EQ['acyl water']} (1); misty fumes / vigorous reaction (1).` },
  { q: 'Name the organic product of ethanoyl chloride with ammonia.', marks: 1, ms: 'Ethanamide (1).' },
  { q: 'Give one reason why an acyl chloride is used instead of a carboxylic acid to make an ester.', marks: 1, ms: 'Not reversible / higher yield / faster at room temperature (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Carboxylic acid', '–COOH; -oic acid.'],
  ['Carboxylate', 'RCOO⁻ salt, e.g. sodium ethanoate.'],
  ['Hydrogen bonding', 'Makes small acids soluble.'],
  ['Ester', 'RCOOR′; alkyl ...-oate.'],
  ['Esterification', 'Acid + alcohol ⇌ ester + water.'],
  ['Conc. H₂SO₄', 'Catalyst for esterification.'],
  ['Acid anhydride', '(RCO)₂O; esters + RCOOH.'],
  ['Hydrolysis', 'Splitting by reaction with water.'],
  ['Acid hydrolysis', 'Reversible.'],
  ['Alkaline hydrolysis', 'Complete; gives carboxylate.'],
  ['Saponification', 'Alkaline hydrolysis of fats → soap.'],
  ['Acyl chloride', 'RCOCl; -oyl chloride.'],
  ['SOCl₂', 'Converts RCOOH to RCOCl.'],
  ['Amide', 'RCONH₂ (from NH₃).'],
  ['N-substituted amide', 'RCONHR′ (from an amine).'],
  ['2 mol NH₃', 'Second mole removes HCl.'],
], { notes: 'Cover-and-recall. Ester names: alcohol part first.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Propanoic acid, CH₃CH₂COOH, is used to make several derivatives.', [
  { l: 'a', q: 'Explain why propanoic acid is soluble in water.', marks: 2, ms: 'Polar C=O and O–H groups (1); hydrogen bond with water (1).' },
  { l: 'b', q: 'Write the ionic equation for propanoic acid reacting with sodium carbonate and give one observation.', marks: 2, ms: `${EQ['carb ionic']} (1); effervescence (1).` },
  { l: 'c', q: 'Propanoic acid reacts with methanol. Give the conditions, the equation and the name of the ester.', marks: 3, ms: `Conc. H₂SO₄, reflux (1); ${EQ['prop meth']} (1); ${esterName(1, 3)} (1).` },
  { l: 'd', q: 'The ester is hydrolysed with hot NaOH(aq). Name the products and explain why the reaction goes to completion.', marks: 2, ms: 'Sodium propanoate and methanol (1); carboxylate ion cannot react with the alcohol / not reversible (1).' },
  { l: 'e', q: 'Give the reagent and equation for converting propanoic acid into propanoyl chloride.', marks: 2, ms: `SOCl₂ (1); ${EQ['SOCl2 prop']} (1).` },
  { l: 'f', q: 'Propanoyl chloride reacts with ethylamine. Write the equation and name the organic product.', marks: 2, ms: `${EQ['prop ethylamine']} (1); N-ethylpropanamide (1).` },
], 13, { subtitle: 'Specification 6.1.3 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Name HCOOCH₂CH₃ and draw the structure of methyl butanoate.', marks: 2, ms: `${esterName(2, 1)} (1); CH₃CH₂CH₂COOCH₃ drawn (1).` },
  { n: '2', q: 'Write ionic equations for ethanoic acid with magnesium and with sodium hydroxide.', marks: 2, ms: `${EQ['Mg ionic']} (1); ${EQ['OH ionic']} (1).` },
  { n: '3', q: 'Compare making ethyl ethanoate from ethanoic acid and from ethanoic anhydride.', marks: 3, ms: 'Acid: conc. H₂SO₄, reversible, lower yield (1); anhydride: warm, not reversible, higher yield (1); by-products water vs ethanoic acid (1).' },
  { n: '4', q: 'Write equations for ethanoyl chloride with ethanol and with ammonia, naming the organic products.', marks: 4, ms: `${EQ['acyl alcohol']} (1); ethyl ethanoate (1); ${EQ['acyl NH3']} (1); ethanamide (1).` },
  { n: '5', q: '**Extended response.** Compare the hydrolysis of esters in acidic and alkaline conditions. Include conditions, equations for ethyl ethanoate, the products, and why one goes to completion.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Both: heat under reflux with aqueous reagent; hydrolysis splits the ester.',
    `Acid: dilute H₂SO₄/HCl; ${EQ['hyd acid']}.`,
    'Acid hydrolysis is reversible: equilibrium; incomplete.',
    `Alkali: NaOH(aq); ${EQ['hyd alk']}.`,
    'Alkaline hydrolysis is complete: the carboxylate ion does not react with the alcohol.',
    'Acidify the alkaline products to obtain the carboxylic acid; used to make soap (saponification).',
  ], 'Level 3 answers give both sets of conditions and equations and explain the difference in completeness.');
}
D.homework('Answer every question. Name every organic product.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.1.3_CarboxylicAcidsEsters.pptx')).then(() => { console.log(SLIDES.join('\n')); });
