// build_6_2_2.js — OCR A Level Chemistry A (H432) 6.2.2 Amino acids, amides and chirality:
// α-amino acids (general formula; reactions with acids, alkalis and alcohols); primary and secondary amides;
// peptide (amide) links; optical isomerism: chiral centres, enantiomers, 3D drawings, racemic mixtures.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, chain, molFormula, implicitH } = require('./alevel_common');

const DECK = {
  code: '6.2.2',
  title: 'Amino acids, amides and chirality',
  subtitle: 'α-Amino acids, amides, peptide links and optical isomerism',
  specRange: '6.2.2 (a)–(d)',
  paper: 'Papers 2 and 3',
  keywords: ['α-Amino acid', 'Amide', 'Peptide link', 'Chiral centre', 'Enantiomers', 'Racemic mixture'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, skeletal } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

// ======================= CHIRAL CENTRE FINDER (checked) =======================
function nbrs(m, i) { const r = []; m.bd.forEach(([a, b, o]) => { if (a === i) r.push([b, o]); if (b === i) r.push([a, o]); }); return r; }
function sig(m, a, from, depth) {
  const kids = nbrs(m, a).filter(([b]) => b !== from).map(([b, o]) => o + (depth > 0 ? sig(m, b, a, depth - 1) : m.at[b][0]));
  for (let k = 0; k < implicitH(m, a); k++) kids.push('1H');
  return m.at[a][0] + '(' + kids.sort().join(',') + ')';
}
function chiralCentres(m) {
  const out = [];
  m.at.forEach(([sym], i) => {
    if (sym !== 'C') return;
    const nb = nbrs(m, i); if (nb.some(([, o]) => o > 1)) return;
    const h = implicitH(m, i); if (nb.length + h !== 4 || h > 1) return;
    const sigs = nb.map(([b]) => sig(m, b, i, 8)); if (h) sigs.push('H');
    if (new Set(sigs).size === 4) out.push(i);
  });
  return out;
}
const MOL = {
  'butan-2-ol': chain(4, { subs: [[2, 'O', 1]] }),
  'propan-2-ol': chain(3, { subs: [[2, 'O', 1]] }),
  '2-bromobutane': chain(4, { subs: [[2, 'Br', 1]] }),
  'alanine': chain(3, { subs: [[2, 'N', 1, 'down'], [3, 'O', 2, 'up'], [3, 'O', 1, 'right']] }),
  'glycine': chain(2, { subs: [[1, 'N', 1, 'left'], [2, 'O', 2, 'up'], [2, 'O', 1, 'right']] }),
  'lactic acid': chain(3, { subs: [[2, 'O', 1, 'down'], [3, 'O', 2, 'up'], [3, 'O', 1, 'right']] }),
  '2-hydroxypropanenitrile': chain(3, { subs: [[2, 'O', 1, 'down'], [3, 'N', 3, 'right']] }),
  '3-methylhexane': chain(6, { subs: [[3, 'C', 1]] }),
  '2,3-dibromobutane': chain(4, { subs: [[2, 'Br', 1], [3, 'Br', 1]] }),
  '2-hydroxy-2-methylpropanenitrile': chain(3, { subs: [[2, 'O', 1, 'up'], [2, 'C', 1, 'down'], [3, 'N', 3, 'right']] }),
};
const EXP = { 'butan-2-ol': [1, 'C4H10O'], 'propan-2-ol': [0, 'C3H8O'], '2-bromobutane': [1, 'C4H9Br'], alanine: [1, 'C3H7NO2'], glycine: [0, 'C2H5NO2'], 'lactic acid': [1, 'C3H6O3'], '2-hydroxypropanenitrile': [1, 'C3H5NO'], '3-methylhexane': [1, 'C7H16'], '2,3-dibromobutane': [2, 'C4H8Br2'], '2-hydroxy-2-methylpropanenitrile': [0, 'C4H7NO'] };
Object.entries(EXP).forEach(([n, [c, f]]) => { assert.strictEqual(molFormula(MOL[n]), f, n); calc('chiral ' + n, chiralCentres(MOL[n]).length, c); });

// ======================= AMINO ACIDS (checked) =======================
const AA = [['glycine', 'H', 'C2H5NO2'], ['alanine', 'CH₃', 'C3H7NO2'], ['valine', 'CH(CH₃)₂', 'C5H11NO2'], ['serine', 'CH₂OH', 'C3H7NO3'], ['cysteine', 'CH₂SH', 'C3H7NO2S'], ['aspartic acid', 'CH₂COOH', 'C4H7NO4']];
// general formula: RCH(NH2)COOH = R + C2H4NO2
const plain = r => r.replace(/[₀-₉]/g, c => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)]);
const { parseF } = require('./alevel_common');
AA.forEach(([n, R, f]) => { const a = parseF(plain(R) === 'H' ? 'HCH(NH2)COOH' : plain(R) + 'CH(NH2)COOH').atoms, b = parseF(f).atoms; assert.deepStrictEqual(Object.keys(a).sort().map(k => [k, a[k]]), Object.keys(b).sort().map(k => [k, b[k]]), n); });

// ======================= EQUATIONS (checked) =======================
eq('ala HCl', [[1, 'H2NCH(CH3)COOH', 'aq'], [1, 'HCl', 'aq']], [[1, 'ClH3NCH(CH3)COOH', 'aq']]);
eq('gly HCl', [[1, 'H2NCH2COOH', 'aq'], [1, 'HCl', 'aq']], [[1, 'ClH3NCH2COOH', 'aq']]);
eq('ala NaOH', [[1, 'H2NCH(CH3)COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'H2NCH(CH3)COONa', 'aq'], [1, 'H2O', 'l']]);
eq('ala ester', [[1, 'H2NCH(CH3)COOH', 's'], [1, 'CH3OH', 'l']], [[1, 'H2NCH(CH3)COOCH3', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('ser HCl', [[1, 'HOCH2CH(NH2)COOH', 'aq'], [1, 'HCl', 'aq']], [[1, 'HOCH2CH(NH3Cl)COOH', 'aq']]);
eq('ser NaOH', [[1, 'HOCH2CH(NH2)COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, 'HOCH2CH(NH2)COONa', 'aq'], [1, 'H2O', 'l']]);
eq('ser ester', [[1, 'HOCH2CH(NH2)COOH', 's'], [1, 'C2H5OH', 'l']], [[1, 'HOCH2CH(NH2)COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('val HCl', [[1, '(CH3)2CHCH(NH2)COOH', 'aq'], [1, 'HCl', 'aq']], [[1, '(CH3)2CHCH(NH3Cl)COOH', 'aq']]);
eq('val NaOH', [[1, '(CH3)2CHCH(NH2)COOH', 'aq'], [1, 'NaOH', 'aq']], [[1, '(CH3)2CHCH(NH2)COONa', 'aq'], [1, 'H2O', 'l']]);
eq('gly-ala', [[1, 'H2NCH2COOH', 'aq'], [1, 'H2NCH(CH3)COOH', 'aq']], [[1, 'H2NCH2CONHCH(CH3)COOH', 'aq'], [1, 'H2O', 'l']]);
eq('gly-ser', [[1, 'H2NCH2COOH', 'aq'], [1, 'HOCH2CH(NH2)COOH', 'aq']], [[1, 'H2NCH2CONHCH(CH2OH)COOH', 'aq'], [1, 'H2O', 'l']]);
eq('primary amide', [[1, 'CH3COCl', 'l'], [2, 'NH3', 'aq']], [[1, 'CH3CONH2', 's'], [1, 'NH4Cl', 'aq']]);
eq('secondary amide', [[1, 'CH3COCl', 'l'], [2, 'CH3NH2', 'aq']], [[1, 'CH3CONHCH3', 's'], [1, 'CH3NH3Cl', 'aq']]);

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
const COLS = ['2E7D32', '1565C0', 'C62828', '6A1B9A'];
// tetrahedral carbon in 3D: up (plain), lower-left (plain), lower-right (wedge), right (dash); mirror flips x
function tetra(s, cx, cy, groups, mirror) {
  const f = mirror ? -1 : 1, P = [[0, -0.7, 'p'], [-0.62 * f, 0.38, 'p'], [0.5 * f, 0.55, 'w'], [0.72 * f, -0.12, 'd']];
  P.forEach(([dx, dy, st], i) => {
    line(s, cx, cy, cx + dx, cy + dy, C.ink, st === 'w' ? 4.5 : 1.5, st === 'd' ? { dash: 'dash' } : {});
    label(s, cx + dx * 1.35 - 0.45, cy + dy * 1.3 - 0.13, 0.9, `**${groups[i]}**`, { size: 10.5, h: 0.26, color: COLS[i] });
  });
  label(s, cx - 0.2, cy - 0.14, 0.4, '**C**', { size: 11, h: 0.28 });
}
function mirrorPair(s, cx, cy, groups, gap = 2.6) {
  tetra(s, cx - gap / 2, cy, groups, false); tetra(s, cx + gap / 2, cy, groups, true);
  line(s, cx, cy - 1.0, cx, cy + 1.0, C.grey, 1.25, { dash: 'dash' });
  label(s, cx - 0.5, cy + 1.02, 1.0, 'mirror', { size: 9, h: 0.22, color: C.grey });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Amino acids, amides and chirality',
  titleSize: 32,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: 'C*', text: 'α-Amino acids and their reactions, amides and peptide links, and optical isomerism' },
    { icon: '✓', text: 'Equations are balanced and chiral centres are found by a structure-checking routine' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.2 Amino acids, amides and chirality: (a) general formula of an α-amino acid, RCH(NH₂)COOH; (b) reactions of the amine group with acids and of the carboxylic acid group with alkalis and with alcohols (esterification, acid catalyst); (c) structures of primary and secondary amides; (d) optical isomerism: chiral centres, identifying them in organic molecules, drawing 3D diagrams of optical isomers (enantiomers). Letters from memory: see SPEC_6_2_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.2 (a)', text: 'Write the **general formula** of an α-amino acid.' },
  { code: '6.2.2 (b)', text: 'React the **amine group** with acids.' },
  { code: '6.2.2 (b)', text: 'React the **carboxylic acid group** with alkalis.' },
  { code: '6.2.2 (b)', text: '**Esterify** amino acids with alcohols.' },
  { code: '6.2.2 (c)', text: 'Draw **primary** and **secondary amides**; identify a **peptide link**.' },
  { code: '6.2.2 (d)', text: 'Define **chiral centre** and **enantiomers**.' },
  { code: '6.2.2 (d)', text: '**Identify chiral centres** in organic molecules.' },
  { code: '6.2.2 (d)', text: 'Draw **3D diagrams** of optical isomers.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.2 (a)–(d), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.2', [
  'Uses **amines as bases** (6.2.1) and **carboxylic acids and esters** (6.1.3).',
  'Optical isomerism completes **stereoisomerism** (E/Z in 4.1.3; complexes in 5.3.1).',
  'Racemic products from **HCN addition** (6.1.2); peptide links lead to **polyamides** (6.2.3).',
  'Exam errors: 3D drawings that are **not mirror images**; marking C with **two identical** groups as chiral.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '6.2.1 • amines', q: 'Why does an amine react with HCl?' },
  { from: '6.1.3 • acids', q: 'Write the equation for ethanoic acid + NaOH.' },
  { from: '6.1.3 • esters', q: 'Give the conditions for esterifying a carboxylic acid.' },
  { from: '6.1.3 • amides', q: 'What forms from ethanoyl chloride + ammonia?' },
  { from: '4.1.3 • isomers', q: 'Define **stereoisomers**.' },
  { from: '2.2.2 • shapes', q: 'Give the bond angle around a carbon with four single bonds.' },
], { subtitle: 'Recall from 2.2.2, 4.1.3, 6.1.3 and 6.2.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. The N lone pair accepts H⁺ (amine is a base).\n2. CH₃COOH + NaOH → CH₃COONa + H₂O.\n3. Alcohol with a concentrated H₂SO₄ catalyst, heat (reflux).\n4. Ethanamide, CH₃CONH₂ (+ NH₄Cl).\n5. Same structural formula, different arrangement of atoms in space.\n6. 109.5° (tetrahedral).' }), 'Retrieval starter');

// ======================= 5 AMINO ACIDS =======================
reg(D.contentSlide({
  title: 'α-Amino Acids',
  subtitle: 'Specification 6.2.2 (a)',
  tag: '6.2.2 (a)', caption: 'every α-amino acid has NH₂ and COOH on the same (α) carbon; only R differs',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'R–CH(NH₂)–COOH', { size: 18, h: 0.6 });
    table(s, 0.85, 2.4, 5.3, [1.8, 1.8, 1.7], ['amino acid', 'R group', 'formula'], AA.map(([n, R, f]) => [n, R, sub(f)]), { size: 10.5, rowH: 0.4 });
    label(s, 0.85, 5.3, 5.3, 'formulae checked: R + C₂H₄NO₂', { size: 9, h: 0.22, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'General formula: **RCH(NH₂)COOH**.',
    '**α** means the amine group is on the carbon **next to** the –COOH group.',
    'Amino acids have both a **basic** group (–NH₂) and an **acidic** group (–COOH).',
    'All except glycine (R = H) have a **chiral** α-carbon.',
  ],
  worked: { head: 'Exam technique', q: 'Why is glycine not chiral?',
    steps: [['α-carbon', 'bonded to H, H, NH₂, COOH'], ['Groups', 'two are identical (H)'], ['Answer', 'no chiral centre']], size: 11 },
  workedH: 1.75,
  qc: 'Write the structural formula of alanine (R = CH₃).',
  notes: `QUICK CHECK ANSWER: CH₃CH(NH₂)COOH.\nSpec 6.2.2 (a). Formulae of six amino acids checked as R + C₂H₄NO₂ by atom counting; chiral centres of glycine (0) and alanine (1) found by the chiral-centre routine.`,
}), '6.2.2 (a) Amino acids');

// ======================= 6 ACID–BASE REACTIONS =======================
reg(D.contentSlide({
  title: 'Amino Acids as Acids and Bases',
  subtitle: 'Specification 6.2.2 (b)',
  tag: '6.2.2 (b)', caption: 'the –NH₂ group reacts with acids; the –COOH group reacts with alkalis',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**amine group + acid** → ammonium salt', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.85, 5.3, EQ['ala HCl'], { size: 11 });
    label(s, 0.85, 2.5, 5.3, '**carboxylic acid group + alkali** → carboxylate salt', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.8, 5.3, EQ['ala NaOH'], { size: 11 });
    cream(s, 0.85, 3.55, 5.3, 2.1, ['–NH₂: lone pair on N accepts H⁺ (base).', '–COOH: donates H⁺ (acid).', 'An amino acid can **neutralise both acids and alkalis**.', 'Side-chain –OH (serine) does **not** react with NaOH.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**With acid (HCl):** the amine group is protonated: –NH₃⁺Cl⁻.',
    '**With alkali (NaOH):** the carboxylic acid group forms –COO⁻Na⁺ + H₂O.',
    'So amino acids are **amphoteric**: they react as acids and as bases.',
    'With **excess** reagent, only the relevant group reacts.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for glycine with hydrochloric acid.',
    steps: [['Group', '–NH₂ accepts H⁺'], ['Equation', EQ['gly HCl']], ['Product', 'salt: –NH₃⁺Cl⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Which group of serine reacts with NaOH(aq)?',
  notes: `QUICK CHECK ANSWER: only the –COOH group (the alcohol –OH is not acidic enough): ${EQ['ser NaOH']}.\nSpec 6.2.2 (b). Equations balanced by eq() (salts written as single formulae).`,
}), '6.2.2 (b) Acid–base');

// ======================= 7 ESTERIFICATION =======================
reg(D.contentSlide({
  title: 'Esterification of Amino Acids',
  subtitle: 'Specification 6.2.2 (b)',
  tag: '6.2.2 (b)', caption: 'heat with an alcohol and a concentrated acid catalyst (e.g. H₂SO₄)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['ala ester'], { size: 11 });
    label(s, 0.85, 2.1, 5.3, 'alanine + methanol → **methyl ester** of alanine', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 2.55, 5.3, 3.1, ['Conditions: **alcohol**, **conc. H₂SO₄**, heat (reflux).', 'Same reaction as carboxylic acid + alcohol (6.1.3).', 'In the strongly acidic mixture the –NH₂ group is protonated,', 'so the ester is first obtained as its ammonium salt.', 'Neutralise with a weak base to obtain the free ester.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'The **–COOH** group reacts with an **alcohol** to form an **ester**.',
    'Catalyst: **concentrated sulfuric acid**; heat.',
    'Reversible: water is the other product.',
    'The –NH₂ group is protonated by the strong acid.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for serine with ethanol (acid catalyst).',
    steps: [['Group', '–COOH esterified'], ['Equation', EQ['ser ester']], ['Name', 'ethyl ester of serine']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why does the amine group not form part of the ester?',
  notes: 'QUICK CHECK ANSWER: esterification involves the –COOH group and the alcohol; the –NH₂ group is protonated by the acid catalyst and does not react with the alcohol.\nSpec 6.2.2 (b). Equations balanced by eq().',
}), '6.2.2 (b) Esterification');

// ======================= 8 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Reactions of Amino Acids', 'Specification 6.2.2 (a), (b) • –NH₂ with acid; –COOH with alkali or alcohol', { tag: '6.2.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write equations for valine, (CH₃)₂CHCH(NH₂)COOH, with HCl and with NaOH.',
    [['With HCl', EQ['val HCl']], ['Group', 'amine accepts H⁺'], ['With NaOH', EQ['val NaOH']], ['Group', 'carboxylic acid donates H⁺']], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the general formula of an α-amino acid and explain the term α.',
    '**2** Write the equation for alanine with NaOH(aq).',
    '**3** Write the equation for alanine with methanol, and give the conditions.',
    '**4** Explain why amino acids can neutralise both acids and alkalis.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which amino acid has no chiral centre?');
  D.notes(s, `YOUR TURN ANSWERS: 1) RCH(NH₂)COOH; NH₂ on the carbon next to COOH. 2) ${EQ['ala NaOH']}. 3) ${EQ['ala ester']}; conc. H₂SO₄, reflux. 4) Basic –NH₂ (accepts H⁺) and acidic –COOH (donates H⁺).\nQUICK CHECK: glycine.`);
  reg(s, 'Practice: amino acids');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.2 (a), (b) • amino acids', [
  { q: 'Write the general formula of an α-amino acid.', marks: 1, ms: 'RCH(NH₂)COOH (1).' },
  { q: 'Write the equation for glycine reacting with hydrochloric acid.', marks: 1, ms: `${EQ['gly HCl']} (1).` },
  { q: 'Write the equation for alanine reacting with sodium hydroxide.', marks: 1, ms: `${EQ['ala NaOH']} (1).` },
  { q: 'Give the reagents and conditions for making the methyl ester of alanine.', marks: 2, ms: 'Methanol (1); conc. H₂SO₄ catalyst, heat/reflux (1).' },
  { q: 'State what the "α" in α-amino acid means.', marks: 1, ms: 'NH₂ group is on the carbon adjacent to the COOH group (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 AMIDES =======================
reg(D.contentSlide({
  title: 'Primary and Secondary Amides',
  subtitle: 'Specification 6.2.2 (c)',
  tag: '6.2.2 (c)', caption: 'amides contain –CONH–; made from acyl chlorides with ammonia or amines (6.1.3)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.4, 1.6, 2.3], ['type', 'example', 'N bonded to'], [['primary', 'CH₃CONH₂ (ethanamide)', 'one C (the C=O carbon), two H'], ['secondary', 'CH₃CONHCH₃ (N-methylethanamide)', 'two C, one H']], { size: 10, rowH: 0.55 });
    eqBox(s, 0.85, 3.4, 5.3, EQ['primary amide'], { size: 10.5, h: 0.45 });
    eqBox(s, 0.85, 4.0, 5.3, EQ['secondary amide'], { size: 10.5, h: 0.45 });
    label(s, 0.85, 4.6, 5.3, 'Secondary amides are named **N-alkyl**: the alkyl group is on the nitrogen.', { size: 10, h: 0.5, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Amide group:** –CONH₂ (primary) or –CONH– (secondary).',
    '**Primary amide:** N has two H atoms (from NH₃).',
    '**Secondary amide:** N has one H and one alkyl group (from a primary amine).',
    'The **–CONH–** link joins amino acids in **peptides** and proteins.',
  ],
  worked: { head: 'Exam technique', q: 'Classify and name CH₃CH₂CONHCH₃.',
    steps: [['N bonded to', 'C=O carbon, CH₃, H'], ['Type', 'secondary amide'], ['Answer', 'N-methylpropanamide']], size: 11 },
  workedH: 1.75,
  qc: 'Which reagent with ethanoyl chloride gives a **primary** amide?',
  notes: 'QUICK CHECK ANSWER: ammonia (2 mol).\nSpec 6.2.2 (c). Equations balanced by eq().',
}), '6.2.2 (c) Amides');

// ======================= 11 PEPTIDE LINKS =======================
reg(D.contentSlide({
  title: 'Peptide Links',
  subtitle: 'Specification 6.2.2 (c) (links to 6.2.3)',
  tag: '6.2.2 (c)', caption: 'two amino acids join by condensation: –COOH + H₂N– → –CONH– + H₂O',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['gly-ala'], { size: 10, h: 0.5 });
    label(s, 0.85, 2.15, 5.3, 'glycine + alanine → dipeptide (Gly–Ala) + water', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 2.6, 5.3, 3.05, ['The new –CONH– group is an **amide** (peptide) link.', 'This is a **condensation** reaction: water is lost.', 'Two different dipeptides are possible:', '**Gly–Ala** (glycine’s COOH reacts) or **Ala–Gly** (alanine’s COOH reacts).', 'Many links → polypeptides and proteins (6.2.3).'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'The –COOH of one amino acid reacts with the –NH₂ of another.',
    'An **amide (peptide) link** forms and **water** is eliminated.',
    'Order matters: different sequences give **different** dipeptides.',
    'Hydrolysis (acid or alkali) breaks the link again (6.2.3).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for glycine + serine forming Gly–Ser.',
    steps: [['Join', 'COOH of Gly + NH₂ of Ser'], ['Equation', EQ['gly-ser']], ['By-product', 'water']], size: 10 },
  workedH: 1.75,
  qc: 'How many different dipeptides can form from glycine and alanine (using one of each)?',
  notes: 'QUICK CHECK ANSWER: two (Gly–Ala and Ala–Gly).\nSpec 6.2.2 (c), link to 6.2.3. Equations balanced by eq().',
}), '6.2.2 Peptide links');

// ======================= 12 PRACTICE: AMIDES =======================
{
  const s = D.contentHeader('Practice: Amides and Peptides', 'Specification 6.2.2 (c) • count C atoms on N', { tag: '6.2.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the equation for ethanoyl chloride + methylamine, name the product and classify the amide.',
    [['Equation', EQ['secondary amide']], ['Name', 'N-methylethanamide'], ['N bonded to', 'C=O carbon, CH₃, H'], ['Answer', 'secondary amide']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw ethanamide and N-ethylethanamide.',
    '**2** Write the equation for forming Ala–Gly.',
    '**3** Name the type of reaction that forms a peptide link.',
    '**4** Classify CH₃CH₂CONH₂.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  eq('ala-gly', [[1, 'H2NCH(CH3)COOH', 'aq'], [1, 'H2NCH2COOH', 'aq']], [[1, 'H2NCH(CH3)CONHCH2COOH', 'aq'], [1, 'H2O', 'l']]);
  D.quickCheck(s, 'What small molecule is lost when a peptide link forms?');
  D.notes(s, `YOUR TURN ANSWERS: 1) CH₃CONH₂; CH₃CONHCH₂CH₃. 2) ${EQ['ala-gly']}. 3) Condensation. 4) Primary amide (propanamide).\nQUICK CHECK: water.`);
  reg(s, 'Practice: amides');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.2 (c) • amides and peptides', [
  { q: 'Draw the structures of a primary amide and a secondary amide with two carbon atoms in the acyl group.', marks: 2, ms: 'CH₃CONH₂ (1); CH₃CONHR, e.g. CH₃CONHCH₃ (1).' },
  { q: 'Name CH₃CONHCH₃.', marks: 1, ms: 'N-methylethanamide (1).' },
  { q: 'Write the equation for glycine and alanine forming the dipeptide Gly–Ala.', marks: 2, ms: `Correct dipeptide (1); + H₂O (1): ${EQ['gly-ala']}.` },
  { q: 'Name the link formed between the amino acids.', marks: 1, ms: 'Peptide / amide link (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 OPTICAL ISOMERISM =======================
reg(D.contentSlide({
  title: 'Optical Isomerism',
  subtitle: 'Specification 6.2.2 (d)',
  tag: '6.2.2 (d)', caption: 'the two enantiomers of alanine: mirror images that cannot be superimposed',
  draw: (s, p) => {
    mirrorPair(s, 3.5, 2.75, ['COOH', 'H', 'CH₃', 'NH₂']);
    cream(s, 0.85, 4.2, 5.3, 1.45, ['**Wedge** = towards you; **dash** = away from you.', 'Swapping any two groups converts one enantiomer into the other.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Chiral centre:** a carbon atom bonded to **four different** atoms or groups.',
    '**Optical isomers (enantiomers):** **non-superimposable mirror images**.',
    'They rotate **plane-polarised light** by equal amounts in **opposite** directions.',
    '**Racemic mixture:** 50 : 50 of both enantiomers: no overall rotation.',
  ],
  worked: { head: 'Exam technique', q: 'How do you draw a pair of enantiomers?',
    steps: [['Draw', 'one tetrahedral 3D structure'], ['Reflect', 'draw its mirror image (flip left–right)'], ['Check', 'same four groups on each']], size: 11 },
  workedH: 1.75,
  qc: 'Define the term racemic mixture.',
  notes: 'QUICK CHECK ANSWER: an equimolar (50 : 50) mixture of two enantiomers; it does not rotate plane-polarised light.\nSpec 6.2.2 (d). 3D diagrams drawn with wedge and dash bonds; the right-hand structure is the reflection of the left.',
}), '6.2.2 (d) Optical isomerism');

// ======================= 15 FINDING CHIRAL CENTRES =======================
const SHOW = ['butan-2-ol', 'propan-2-ol', '2-bromobutane', 'lactic acid', '2-hydroxypropanenitrile', '2-hydroxy-2-methylpropanenitrile', '3-methylhexane', '2,3-dibromobutane'];
reg(D.contentSlide({
  title: 'Identifying Chiral Centres',
  subtitle: 'Specification 6.2.2 (d)',
  tag: '6.2.2 (d)', caption: 'chiral centres counted by the build script (four groups compared)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [3.0, 1.2, 1.1], ['molecule', 'formula', 'chiral C'], SHOW.map(n => [n, sub(molFormula(MOL[n])), String(chiralCentres(MOL[n]).length)]), { size: 10, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    'Check each **sp³ carbon**: are all **four groups different**?',
    'A carbon with **two H atoms**, two **CH₃** groups or a **double bond** cannot be chiral.',
    'Compare **whole groups**, not just the atom attached (e.g. CH₃ vs CH₂CH₃).',
    'Label each chiral centre with an **asterisk** symbol.',
  ],
  worked: { head: 'Exam technique', q: 'Why is butan-2-ol chiral but propan-2-ol not?',
    steps: [['Butan-2-ol', 'C2: H, OH, CH₃, C₂H₅ (all different)'], ['Propan-2-ol', 'C2: H, OH, CH₃, CH₃'], ['Answer', 'two identical CH₃ groups: not chiral']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the product of propanone + HCN have no chiral centre?',
  notes: `QUICK CHECK ANSWER: the central carbon carries two identical CH₃ groups (with OH and CN).\nSpec 6.2.2 (d). The routine compares the full branch structure on each side of every saturated carbon (8 bonds deep, including implicit H); results asserted for ten molecules.`,
}), '6.2.2 (d) Chiral centres');

// ======================= 16 DRAWING ENANTIOMERS =======================
reg(D.contentSlide({
  title: 'Drawing Enantiomers',
  subtitle: 'Specification 6.2.2 (d)',
  tag: '6.2.2 (d)', caption: 'butan-2-ol: the chiral carbon carries H, OH, CH₃ and C₂H₅',
  draw: (s, p) => {
    skeletal(s, 2.4, 2.3, 0.55, MOL['butan-2-ol'], { size: 10.5 });
    label(s, 2.85, 1.9, 0.4, '*', { size: 16, h: 0.3, color: C.red });
    mirrorPair(s, 3.5, 4.05, ['OH', 'H', 'CH₃', 'C₂H₅']);
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** find the chiral centre and its four groups.',
    '**Step 2:** draw a tetrahedral carbon: two bonds in the plane, one **wedge**, one **dash**.',
    '**Step 3:** draw the **mirror image** with the same groups reflected.',
    'Both structures must show the **same four groups**.',
  ],
  worked: { head: 'Exam technique', q: 'Identify the chiral centre in 2-hydroxypropanenitrile.',
    steps: [['Structure', 'CH₃CH(OH)CN'], ['C2 groups', 'H, OH, CH₃, CN'], ['Answer', 'C2 is chiral (marked *)']], size: 11 },
  workedH: 1.75,
  qc: 'Why does HCN + ethanal give a racemic mixture?',
  notes: `QUICK CHECK ANSWER: the C=O group is planar; CN⁻ attacks from above or below equally, forming both enantiomers in equal amounts (6.1.2).\nSpec 6.2.2 (d). Chiral centre of butan-2-ol found by the routine (atom ${chiralCentres(MOL['butan-2-ol'])[0] + 1} of the chain).`,
}), '6.2.2 (d) Drawing enantiomers');

// ======================= 17 PRACTICE: CHIRALITY =======================
{
  const s = D.contentHeader('Practice: Chirality', 'Specification 6.2.2 (d) • four different groups → chiral', { tag: '6.2.2 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'How many chiral centres are there in 2,3-dibromobutane, CH₃CHBrCHBrCH₃?',
    [['C2', 'H, Br, CH₃, CHBrCH₃: all different'], ['C3', 'H, Br, CH₃, CHBrCH₃: all different'], ['C1, C4', 'CH₃: three H'], ['Answer', `${chiralCentres(MOL['2,3-dibromobutane']).length} chiral centres`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Mark the chiral centre in lactic acid, CH₃CH(OH)COOH.',
    '**2** Draw the two enantiomers of lactic acid.',
    '**3** Does 3-methylhexane have a chiral centre? Explain.',
    '**4** How could you tell two enantiomers apart?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Can a carbon in a C=C double bond be a chiral centre?');
  D.notes(s, `YOUR TURN ANSWERS: 1) C2 (H, OH, CH₃, COOH). 2) Mirror-image 3D tetrahedra with H, OH, CH₃, COOH. 3) Yes: C3 has H, CH₃, C₂H₅ and C₃H₇ (${chiralCentres(MOL['3-methylhexane']).length} centre). 4) They rotate plane-polarised light in opposite directions.\nQUICK CHECK: no: it has only three groups attached.`);
  reg(s, 'Practice: chirality');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.2 (d) • optical isomerism', [
  { q: 'Define the term chiral centre.', marks: 1, ms: 'A carbon atom bonded to four different atoms or groups (1).' },
  { q: 'Define the term enantiomers.', marks: 1, ms: 'Non-superimposable mirror images (1).' },
  { q: 'State the number of chiral centres in 2,3-dibromobutane.', marks: 1, ms: 'Two (1).' },
  { q: 'Draw 3D structures of the two enantiomers of alanine.', marks: 2, ms: 'Tetrahedral 3D structure with H, CH₃, NH₂, COOH (1); correct mirror image (1).' },
  { q: 'What is a racemic mixture?', marks: 1, ms: 'Equal amounts of two enantiomers (no net optical activity) (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['α-Amino acid', 'RCH(NH₂)COOH.'],
  ['α-carbon', 'Carbon bearing NH₂ and COOH.'],
  ['Amphoteric', 'Reacts with acids and bases.'],
  ['–NH₂ + acid', 'Forms –NH₃⁺ salt.'],
  ['–COOH + alkali', 'Forms –COO⁻ salt + water.'],
  ['Esterification', 'Alcohol + conc. H₂SO₄, heat.'],
  ['Primary amide', 'RCONH₂.'],
  ['Secondary amide', 'RCONHR′ (N-substituted).'],
  ['Peptide link', '–CONH– between amino acids.'],
  ['Condensation', 'Joining with loss of water.'],
  ['Chiral centre', 'C with four different groups.'],
  ['Enantiomers', 'Non-superimposable mirror images.'],
  ['Optical isomers', 'Rotate plane-polarised light oppositely.'],
  ['Racemic mixture', '50 : 50 enantiomers.'],
  ['Wedge / dash', 'Towards / away from viewer.'],
  ['Asterisk (*)', 'Marks a chiral centre.'],
], { notes: 'Cover-and-recall. 3D drawings: same four groups, mirror images.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Serine is an α-amino acid: HOCH₂CH(NH₂)COOH.', [
  { l: 'a', q: 'Identify the chiral centre in serine and explain why it is chiral.', marks: 2, ms: 'The α-carbon (bearing NH₂) (1); bonded to four different groups: H, NH₂, COOH, CH₂OH (1).' },
  { l: 'b', q: 'Draw 3D diagrams of the two enantiomers of serine.', marks: 2, ms: 'One correct 3D tetrahedral structure (1); its mirror image (1).' },
  { l: 'c', q: 'Write the equation for serine reacting with hydrochloric acid.', marks: 1, ms: `${EQ['ser HCl']} (1).` },
  { l: 'd', q: 'Write the equation for serine reacting with sodium hydroxide.', marks: 1, ms: `${EQ['ser NaOH']} (1).` },
  { l: 'e', q: 'Give the reagents and conditions for making the ethyl ester of serine, and write the equation.', marks: 2, ms: `Ethanol, conc. H₂SO₄, heat (1); ${EQ['ser ester']} (1).` },
  { l: 'f', q: 'Glycine and serine form the dipeptide Gly–Ser. Write the equation and name the link formed and the type of reaction.', marks: 3, ms: `${EQ['gly-ser']} (1); peptide / amide link (1); condensation (1).` },
  { l: 'g', q: 'Describe how the two enantiomers of serine could be distinguished, and what a racemic mixture would show.', marks: 2, ms: 'Rotate plane-polarised light in opposite directions (1); racemic mixture: no overall rotation (1).' },
], 13, { subtitle: 'Specification 6.2.2 (a)–(d) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the general formula of an α-amino acid and identify the α-carbon.', marks: 2, ms: 'RCH(NH₂)COOH (1); the carbon bonded to NH₂, COOH, R and H (1).' },
  { n: '2', q: 'Write equations for valine with HCl and with NaOH.', marks: 2, ms: `${EQ['val HCl']} (1); ${EQ['val NaOH']} (1).` },
  { n: '3', q: 'Draw and name one primary and one secondary amide, and write an equation for making the secondary amide from an acyl chloride.', marks: 4, ms: `Primary drawn and named (1); secondary drawn and named (1); ${EQ['secondary amide']} (2).` },
  { n: '4', q: 'State the number of chiral centres in: butan-2-ol; propan-2-ol; 2,3-dibromobutane.', marks: 3, ms: `${chiralCentres(MOL['butan-2-ol']).length} (1); ${chiralCentres(MOL['propan-2-ol']).length} (1); ${chiralCentres(MOL['2,3-dibromobutane']).length} (1).` },
  { n: '5', q: '**Extended response.** Using alanine as the example, explain optical isomerism. Include the chiral centre, 3D diagrams, how the enantiomers differ, and why some reactions give racemic mixtures.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Alanine’s α-carbon is bonded to four different groups: H, CH₃, NH₂, COOH: a chiral centre.',
    'Two enantiomers: non-superimposable mirror images, drawn as 3D tetrahedra with wedges and dashes.',
    'They have identical chemical properties with most reagents and identical physical properties except one:',
    'they rotate plane-polarised light by equal amounts in opposite directions.',
    'A racemic mixture (50 : 50) shows no overall rotation.',
    'Reactions at a planar group (e.g. HCN + C=O) attack both faces equally, giving racemic products.',
  ], 'Level 3 answers define the terms, draw correct mirror-image structures, and explain racemic formation.');
}
D.homework('Answer every question. Draw 3D structures with wedges and dashes.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.2_AminoAcidsChirality.pptx')).then(() => { console.log(SLIDES.join('\n')); });
