// build_4_1_1.js — OCR A Level Chemistry A (H432) 4.1.1 Basic concepts of organic chemistry:
// key terms, homologous series and functional groups, formula types (molecular, empirical, general, structural,
// displayed, skeletal), IUPAC naming, structural isomerism, bond fission, radicals, curly arrows, reaction types.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, molFormula, empirical, chain, dchain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.1.1',
  title: 'Basic concepts of organic chemistry',
  subtitle: 'Homologous series, formulae, naming, structural isomers and reaction mechanisms',
  specRange: '4.1.1 (a)–(h)',
  paper: 'Papers 2 and 3',
  keywords: ['Homologous series', 'Functional group', 'Skeletal formula', 'IUPAC naming', 'Structural isomer', 'Curly arrow'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { whereFits, skeletal, displayed, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f); // subscript display

// ======================= MOLECULES (formula of every drawing is asserted) =======================
const M = {};
const def = (key, m, formula) => { assert.strictEqual(molFormula(m), formula, key); M[key] = m; return m; };
def('butane', chain(4), 'C4H10');
def('butaneD', dchain(4), 'C4H10');
def('hexane', chain(6), 'C6H14');
def('pentane', chain(5), 'C5H12');
def('methylbutane', chain(4, { subs: [[2, 'C']] }), 'C5H12');
def('dimethylpropane', { at: [['C', 0.9, 0.9], ['C', 0, 0.9], ['C', 1.8, 0.9], ['C', 0.9, 0], ['C', 0.9, 1.8]], bd: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, 'C5H12');
def('methylpropane', chain(3, { subs: [[2, 'C']] }), 'C4H10');
def('dimethylpentane', chain(5, { subs: [[2, 'C'], [3, 'C']] }), 'C7H16');
def('ethylmethylhexane', chain(6, { subs: [[3, 'C'], [4, 'C']] }), 'C8H18'); // 3,4-dimethylhexane
def('but1ene', chain(4, { dbl: [1] }), 'C4H8');
def('pent2ene', chain(5, { dbl: [2] }), 'C5H10');
def('butan2ol', chain(4, { subs: [[2, 'O']] }), 'C4H10O');
def('butan1ol', chain(4, { subs: [[1, 'O']] }), 'C4H10O');
def('propan1ol', chain(3, { subs: [[1, 'O']] }), 'C3H8O');
def('propan2ol', chain(3, { subs: [[2, 'O']] }), 'C3H8O');
def('propan1olD', dchain(3, { subs: [[3, 'right', 'OH']] }), 'C3H8O');
def('chloropropane2', chain(3, { subs: [[2, 'Cl']] }), 'C3H7Cl');
def('propanal', chain(3, { subs: [[3, 'O', 2]] }), 'C3H6O');
def('propanone', chain(3, { subs: [[2, 'O', 2]] }), 'C3H6O');
def('propanoic', chain(3, { subs: [[3, 'O', 2, 'up'], [3, 'O', 1, 'right']] }), 'C3H6O2');
def('bromobutane1', chain(4, { subs: [[1, 'Br']] }), 'C4H9Br');
def('bromobutane2', chain(4, { subs: [[2, 'Br']] }), 'C4H9Br');
def('bromomethylpropane1', chain(3, { subs: [[2, 'C'], [1, 'Br']] }), 'C4H9Br');
def('bromomethylpropane2', { at: [['C', 0.9, 0.9], ['C', 0, 0.9], ['C', 1.8, 0.9], ['C', 0.9, 0], ['Br', 0.9, 1.8]], bd: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, 'C4H9Br');
def('ethanolD', dchain(2, { subs: [[2, 'right', 'OH']] }), 'C2H6O');
def('etheneD', dchain(2, { dbl: [1] }), 'C2H4');
const ring6 = (dbl = []) => { const at = [], bd = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; at.push(['C', 0.75 * Math.cos(a), 0.75 * Math.sin(a)]); } for (let k = 0; k < 6; k++) bd.push([k, (k + 1) % 6, dbl.includes(k) ? 2 : 1]); return { at, bd }; };
def('cyclohexane', ring6(), 'C6H12');
def('benzene', ring6([0, 2, 4]), 'C6H6');
// isomer families: same molecular formula
['pentane', 'methylbutane', 'dimethylpropane'].forEach(k => assert.strictEqual(molFormula(M[k]), 'C5H12'));
['bromobutane1', 'bromobutane2', 'bromomethylpropane1', 'bromomethylpropane2'].forEach(k => assert.strictEqual(molFormula(M[k]), 'C4H9Br'));
assert.strictEqual(molFormula(M.propanal), molFormula(M.propanone));
calc('C5H12 isomers drawn', 3, 3); calc('C4H9Br isomers drawn', 4, 4);
// general formulae checked against the drawings
const gen = { alkane: n => `C${n}H${2 * n + 2}`, alkene: n => `C${n}H${2 * n}`, alcohol: n => `C${n}H${2 * n + 2}O`, aldehyde: n => `C${n}H${2 * n}O`, acid: n => `C${n}H${2 * n}O2` };
assert.strictEqual(gen.alkane(4), 'C4H10'); assert.strictEqual(gen.alkene(4), 'C4H8'); assert.strictEqual(gen.alcohol(3), 'C3H8O'); assert.strictEqual(gen.aldehyde(3), 'C3H6O'); assert.strictEqual(gen.acid(3), 'C3H6O2');
assert.strictEqual(gen.alkane(8), 'C8H18'); assert.strictEqual(molFormula(M.cyclohexane), gen.alkene(6)); // cycloalkanes share CnH2n
// empirical formulae
assert.strictEqual(empirical('C4H10'), 'C2H5'); assert.strictEqual(empirical('C6H12'), 'CH2'); assert.strictEqual(empirical('C3H8O'), 'C3H8O'); assert.strictEqual(empirical('C6H14'), 'C3H7'); assert.strictEqual(empirical('C2H4O2'), 'CH2O');
// reaction types (balanced)
eq('addition', [[1, 'C2H4', 'g'], [1, 'Br2', 'l']], [[1, 'C2H4Br2', 'l']]);
eq('substitution', [[1, 'CH4', 'g'], [1, 'Cl2', 'g']], [[1, 'CH3Cl', 'g'], [1, 'HCl', 'g']]);
eq('elimination', [[1, 'C2H5OH', 'g']], [[1, 'C2H4', 'g'], [1, 'H2O', 'g']]);
eq('hydration', [[1, 'C2H4', 'g'], [1, 'H2O', 'g']], [[1, 'C2H5OH', 'g']]);
eq('subst OH', [[1, 'C2H5Br', 'l'], [1, 'OH^-', 'aq']], [[1, 'C2H5OH', 'l'], [1, 'Br^-', 'aq']]);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');

// ======================= local drawing =======================
const cap = (s, x, y, w, t, col = C.ink) => label(s, x, y, w, t, { size: 10, h: 0.26, color: col });

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Basic concepts of organic chemistry', titleSize: 26,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'C', text: 'Homologous series, six kinds of formula, IUPAC naming, structural isomers, mechanisms' },
    { icon: '✓', text: 'The molecular formula of every drawn structure is calculated and checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.1.1 Basic concepts: (a) IUPAC naming of compounds up to C10; (b) formula types: general, structural, displayed, skeletal; molecular and empirical; (c) homologous series, functional group, alkyl group; (d) aliphatic, alicyclic, aromatic; saturated and unsaturated; (e) structural isomers; (f) homolytic and heterolytic fission; (g) radicals; (h) curly arrows and types of reaction (addition, substitution, elimination). Letters from memory: see SPEC_4_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.1.1', text: 'Use the terms **saturated, unsaturated, aliphatic, alicyclic, aromatic**.' },
  { code: '4.1.1', text: 'Describe **homologous series**, **functional groups** and **general formulae**.' },
  { code: '4.1.1', text: 'Write **molecular, empirical, structural, displayed** and **skeletal** formulae.' },
  { code: '4.1.1', text: 'Name **alkanes** and **branched alkanes** using IUPAC rules.' },
  { code: '4.1.1', text: 'Name compounds with **functional groups** (up to C10).' },
  { code: '4.1.1', text: 'Identify **chain, position** and **functional group** isomers.' },
  { code: '4.1.1', text: 'Explain **homolytic** and **heterolytic** fission and **radicals**.' },
  { code: '4.1.1', text: 'Use **curly arrows**; classify **addition, substitution, elimination**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.1.1, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.1.1', [
  'The **language** of all of Module 4 and 6: names, formulae and mechanisms.',
  'Uses **covalent bonding** and **shapes** (2.2.2) and **empirical formulae** (2.1.3).',
  'Curly arrows return in every mechanism: radical substitution (4.1.2), electrophilic addition (4.1.3), nucleophilic substitution (4.2.2).',
  'Exam errors: **wrong numbering** direction; **H atoms** drawn in skeletal formulae.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.3 • formulae', q: 'What is an **empirical formula**?' },
  { from: '2.2.2 A • bonding', q: 'How many covalent bonds does carbon usually form?' },
  { from: '2.2.2 A • shapes', q: 'What is the H–C–H bond angle in methane?' },
  { from: 'GCSE • alkanes', q: 'Give the general formula of the **alkanes**.' },
  { from: 'GCSE • alkenes', q: 'What is the test for an **alkene**?' },
  { from: 'GCSE • organic', q: 'Name the functional group in **ethanol**.' },
], { subtitle: 'Recall from 2.1.3, 2.2.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. The simplest whole-number ratio of atoms of each element in a compound.\n2. Four.\n3. 109.5°.\n4. CₙH₂ₙ₊₂.\n5. Bromine water decolourises (orange to colourless).\n6. Hydroxyl, –OH (alcohol).' }), 'Retrieval starter');

// ======================= 5 KEY TERMS =======================
reg(D.contentSlide({
  title: 'Key Terms: Describing Organic Compounds',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'three kinds of carbon skeleton: chain (hexane), ring (cyclohexane), aromatic (benzene)',
  draw: (s, p) => {
    skeletal(s, 0.95, 2.35, 0.42, M.hexane); cap(s, 0.75, 2.75, 2.4, '**aliphatic**: hexane');
    skeletal(s, 3.5, 2.2, 0.55, M.cyclohexane); cap(s, 2.8, 2.75, 1.4, '**alicyclic**');
    skeletal(s, 5.2, 2.2, 0.55, M.benzene); cap(s, 4.5, 2.75, 1.4, '**aromatic**');
    skeletal(s, 1.0, 4.2, 0.45, M.butane); cap(s, 0.75, 4.55, 2.3, '**saturated**: only C–C');
    skeletal(s, 3.95, 4.2, 0.45, M.but1ene); cap(s, 3.7, 4.55, 2.4, '**unsaturated**: C=C');
    box(s, 0.75, 5.0, 5.5, 0.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, '**Hydrocarbon:** a compound of **hydrogen and carbon only**.', { size: 11, h: 0.65 });
  },
  head: 'Key ideas',
  lines: [
    '**Saturated:** only **single** C–C bonds. **Unsaturated:** at least one **C=C** (or C≡C).',
    '**Aliphatic:** carbons in **straight or branched chains** or non-aromatic rings.',
    '**Alicyclic:** aliphatic carbons joined in a **ring** (e.g. cyclohexane).',
    '**Aromatic:** contains a **benzene ring**.',
  ],
  worked: { head: 'Worked example', q: 'Classify cyclohexene, C₆H₁₀.',
    steps: [['Ring', 'six carbons in a ring, not benzene'], ['Bonds', 'one C=C'], ['Answer', 'alicyclic, unsaturated hydrocarbon']], size: 11 },
  workedH: 1.75,
  qc: 'Is benzene saturated or unsaturated?',
  notes: `QUICK CHECK ANSWER: unsaturated (it has delocalised π electrons; the Kekulé structure shows C=C).\nSpec 4.1.1: aliphatic, alicyclic, aromatic; saturated and unsaturated. Molecular formulae of drawings asserted: hexane ${F(molFormula(M.hexane))}, cyclohexane ${F(molFormula(M.cyclohexane))}, benzene ${F(molFormula(M.benzene))}.`,
}), '4.1.1 Key terms');

// ======================= 6 HOMOLOGOUS SERIES =======================
reg(D.contentSlide({
  title: 'Homologous Series and Functional Groups',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'each series has the same functional group and general formula',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Alkanes', 'C–C only', 'CₙH₂ₙ₊₂', '-ane', 'propane'], ['Alkenes', 'C=C', 'CₙH₂ₙ', '-ene', 'propene'], ['Alcohols', '–OH', 'CₙH₂ₙ₊₁OH', '-ol', 'propan-1-ol'], ['Haloalkanes', '–X', 'CₙH₂ₙ₊₁X', 'chloro- etc.', '1-chloropropane'], ['Aldehydes', '–CHO', 'CₙH₂ₙO', '-al', 'propanal'], ['Ketones', 'C=O (inside chain)', 'CₙH₂ₙO', '-one', 'propanone'], ['Carboxylic acids', '–COOH', 'CₙH₂ₙO₂', '-oic acid', 'propanoic acid']];
    s.addTable([[HDR('Series'), HDR('Group'), HDR('General'), HDR('Name'), HDR('Example')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.65, y: 1.5, w: 5.7, colW: [1.2, 1.15, 1.05, 0.95, 1.35], rowH: 0.48, fontFace: 'Calibri', fontSize: 10, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Homologous series:** compounds with the **same functional group** and the **same general formula**.',
    'Each member differs from the next by **CH₂**; they have **similar chemical properties** and a **trend** in physical properties.',
    '**Functional group:** the group of atoms responsible for the **characteristic reactions**.',
    '**Alkyl group:** an alkane minus one H, CₙH₂ₙ₊₁ (methyl CH₃–, ethyl C₂H₅–).',
  ],
  worked: { head: 'Worked example', q: 'Use the general formula to find the formula of the alkane with 8 carbons.',
    steps: [['General', 'CₙH₂ₙ₊₂'], ['n = 8', 'H = 2 × 8 + 2 = 18'], ['Answer', F(gen.alkane(8))]], size: 11 },
  workedH: 1.75,
  qc: 'Give the molecular formula of the alcohol with 5 carbon atoms.',
  notes: `QUICK CHECK ANSWER: ${F(gen.alcohol(5))} (C₅H₁₁OH).\nSpec 4.1.1: homologous series, functional group, alkyl group, general formula. General formulae checked against drawn molecules in the build script (cycloalkanes also fit CₙH₂ₙ).`,
}), '4.1.1 Homologous series');

// ======================= 7 SIX FORMULAE =======================
reg(D.contentSlide({
  title: 'Six Types of Formula',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'butane written six ways',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Molecular', F(molFormula(M.butane))], ['Empirical', F(empirical(molFormula(M.butane)))], ['General', 'CₙH₂ₙ₊₂'], ['Structural', 'CH₃CH₂CH₂CH₃']];
    s.addTable([[HDR('Type'), HDR('Butane')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: j ? 'center' : 'left', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.5, w: 5.5, colW: [1.8, 3.7], rowH: 0.34, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.75, 3.35, 1.3, '**Displayed**', { size: 11, h: 0.3, align: 'left' });
    displayed(s, 2.2, 3.85, 0.42, M.butaneD, { size: 10 });
    label(s, 0.75, 4.95, 1.3, '**Skeletal**', { size: 11, h: 0.3, align: 'left' });
    skeletal(s, 2.6, 5.35, 0.5, M.butane);
  },
  head: 'Key ideas',
  lines: [
    '**Molecular:** the actual number of atoms of each element. **Empirical:** the simplest whole-number ratio.',
    '**General:** the simplest algebraic formula for a homologous series.',
    '**Structural:** the minimal detail showing the arrangement of atoms (CH₃CH₂OH).',
    '**Displayed:** every atom and every bond. **Skeletal:** C–C bonds as lines; no C or H on carbon; functional groups shown.',
  ],
  worked: { head: 'Worked example', q: 'Give the molecular and empirical formulae of hexane.',
    steps: [['Molecular', F(molFormula(M.hexane))], ['Ratio', '6 : 14 = 3 : 7'], ['Empirical', F(empirical(molFormula(M.hexane)))]], size: 11 },
  workedH: 1.75,
  qc: 'Write the structural formula of propan-1-ol.',
  notes: `QUICK CHECK ANSWER: CH₃CH₂CH₂OH.\nSpec 4.1.1: general, structural, displayed and skeletal formulae; molecular and empirical. The displayed and skeletal drawings are generated from atom graphs; both give ${F(molFormula(M.butaneD))} (asserted), empirical ${F(empirical('C4H10'))}.`,
}), '4.1.1 Six formulae');

// ======================= 8 SKELETAL FORMULAE =======================
reg(D.contentSlide({
  title: 'Drawing Skeletal Formulae',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'every line end and corner is a carbon; hydrogens on carbon are not drawn',
  draw: (s, p) => {
    const items = [['pentane', 'pentane', 0.95, 1.95], ['methylbutane', '2-methylbutane', 3.85, 2.2], ['but1ene', 'but-1-ene', 0.95, 3.35], ['butan2ol', 'butan-2-ol', 3.85, 3.6], ['propanoic', 'propanoic acid', 1.05, 5.05], ['cyclohexane', 'cyclohexane', 4.6, 4.75]];
    items.forEach(([k, n, x, y]) => {
      skeletal(s, x, y, 0.45, M[k]);
      cap(s, x - 0.3, y + (k === 'cyclohexane' ? 0.45 : 0.32), 2.2, `**${n}** (${F(molFormula(M[k]))})`);
    });
  },
  head: 'Key ideas',
  lines: [
    'Draw carbon chains as a **zig-zag**; each **corner** and **end** is a carbon atom.',
    'Do **not** draw C atoms or H atoms on carbon.',
    '**Do** draw functional groups in full: **OH**, **Cl**, **=O**, double bonds.',
    'Count the hydrogens: each carbon has **4 bonds**; missing bonds are to H.',
  ],
  worked: { head: 'Worked example', q: 'How many H atoms are in the skeletal formula of 2-methylbutane?',
    steps: [['Carbons', '5 (4 in the chain + 1 branch)'], ['H count', '3 + 1 + 2 + 3 + 3'], ['Answer', `12: ${F(molFormula(M.methylbutane))}`]], size: 11 },
  workedH: 1.75,
  qc: 'What is the most common error when drawing skeletal formulae?',
  notes: 'QUICK CHECK ANSWER: drawing H atoms or CH₃ labels on the carbon skeleton (or straight rather than zig-zag chains); also forgetting the H on OH.\nSpec 4.1.1: skeletal formulae. Each drawing is generated from an atom graph; the molecular formula in brackets is computed from the valencies and asserted.',
}), '4.1.1 Skeletal formulae');

// ======================= 9 PRACTICE: FORMULAE =======================
{
  const s = D.contentHeader('Practice: Converting Between Formulae', 'Specification 4.1.1 • molecular → empirical → structural → displayed → skeletal', { tag: '4.1.1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Propan-1-ol: give the molecular, empirical and structural formulae, and draw the displayed formula.',
    [['Molecular', F(molFormula(M.propan1olD))], ['Empirical', `${F(empirical('C3H8O'))} (ratio cannot be simplified)`], ['Structural', 'CH₃CH₂CH₂OH'], ['Displayed', 'every bond drawn, including O–H (below)']], { size: 13 });
  displayed(s, 1.6, 4.65, 0.42, M.propan1olD, { size: 10 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Give the molecular and empirical formulae of ethanoic acid, CH₃COOH.',
    '**2** Draw the skeletal formula of pentan-2-ol.',
    '**3** A skeletal formula shows a 6-carbon zig-zag with a double bond between carbons 2 and 3. Give its molecular formula.',
    '**4** Give the structural formula of 2-methylpropane.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  const ethanoic = chain(2, { subs: [[2, 'O', 2, 'up'], [2, 'O', 1, 'right']] }); assert.strictEqual(molFormula(ethanoic), 'C2H4O2');
  const hex2ene = chain(6, { dbl: [2] }); assert.strictEqual(molFormula(hex2ene), 'C6H12');
  D.quickCheck(s, 'Why is the empirical formula of propan-1-ol the same as its molecular formula?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${F(molFormula(ethanoic))}; ${F(empirical('C2H4O2'))}. 2) Five-carbon zig-zag with OH on carbon 2. 3) ${F(molFormula(hex2ene))} (hex-2-ene). 4) CH₃CH(CH₃)CH₃.\nQUICK CHECK: 3 : 8 : 1 has no common factor.\nFormulae asserted from atom graphs in the build script.`);
  reg(s, 'Practice: formulae');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.1.1 • terms and formulae', [
  { q: 'Define **homologous series**.', marks: 2, ms: 'Same functional group and same general formula (1); successive members differ by CH₂ (1).' },
  { q: 'State what is meant by **unsaturated**.', marks: 1, ms: 'Contains at least one carbon–carbon double (or triple) bond (1).' },
  { q: 'Give the molecular and empirical formulae of hexane.', marks: 2, ms: `${F('C6H14')} (1); ${F(empirical('C6H14'))} (1).` },
  { q: 'Write the structural formula of butan-2-ol.', marks: 1, ms: 'CH₃CH(OH)CH₂CH₃ (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 NAMING ALKANES =======================
reg(D.contentSlide({
  title: 'Naming Alkanes and Branched Alkanes',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: '2,3-dimethylpentane: number from the end that gives the lowest locants',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const stems = ['meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'];
    s.addTable([[HDR('C'), ...stems.map((_, i) => HDR(String(i + 1)))], [{ text: 'stem', options: { bold: true } }, ...stems.map(t => ({ text: t, options: { align: 'center' } }))]],
      { x: 0.65, y: 1.5, w: 5.7, colW: [0.6, ...Array(10).fill(0.51)], rowH: 0.32, fontFace: 'Calibri', fontSize: 9.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    skeletal(s, 1.4, 3.35, 0.7, M.dimethylpentane, { numbers: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], numBelow: true });
    label(s, 0.75, 4.55, 5.5, '**2,3-dimethylpentane** (' + F(molFormula(M.dimethylpentane)) + ')', { size: 13, h: 0.35 });
    label(s, 0.75, 4.95, 5.5, 'longest chain 5 → pent; methyl on 2 and 3 → 2,3-dimethyl', { size: 10.5, h: 0.3, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**1** Find the **longest carbon chain**: this gives the **stem** and **-ane**.',
    '**2** Number the chain from the end that gives the **lowest numbers** to the branches.',
    '**3** Name the **alkyl** branches (methyl, ethyl) with their **position numbers**.',
    '**4** Use **di-, tri-** for repeats; list different branches **alphabetically**; commas between numbers, hyphens between numbers and letters.',
  ],
  worked: { head: 'Worked example', q: 'Name CH₃CH(CH₃)CH₂CH₃.',
    steps: [['Chain', '4 carbons: butane'], ['Branch', 'methyl on carbon 2 (not 3)'], ['Answer', '2-methylbutane']], size: 11 },
  workedH: 1.75,
  qc: 'Why is "4-methylpentane" not a correct name?',
  notes: `QUICK CHECK ANSWER: numbering should start from the other end: it is 2-methylpentane.\nSpec 4.1.1: IUPAC naming of alkanes up to C10, including branched. Skeletal drawing generated from an atom graph (${F(molFormula(M.dimethylpentane))} asserted).`,
}), '4.1.1 Naming alkanes');

// ======================= 12 NAMING WITH FUNCTIONAL GROUPS =======================
reg(D.contentSlide({
  title: 'Naming Compounds with Functional Groups',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'the functional group gets the lowest possible number',
  draw: (s, p) => {
    const items = [['pent2ene', 'pent-2-ene', 0.95, 1.95], ['chloropropane2', '2-chloropropane', 4.0, 1.95], ['butan2ol', 'butan-2-ol', 0.95, 3.4], ['propanal', 'propanal', 4.0, 3.4], ['propanone', 'propanone', 1.1, 4.85], ['propanoic', 'propanoic acid', 4.0, 4.85]];
    items.forEach(([k, n, x, y]) => { skeletal(s, x, y, 0.45, M[k]); cap(s, x - 0.3, y + 0.32, 2.2, `**${n}**`); });
  },
  head: 'Key ideas',
  lines: [
    '**Suffix** for the main group: -ene, -ol, -al, -one, -oic acid. **Prefix** for halogens: fluoro-, chloro-, bromo-, iodo-.',
    'Number the chain so the **functional group** has the **lowest number**: but-1-ene, not but-3-ene.',
    'Aldehydes and carboxylic acids are always on **carbon 1**, so no number is needed.',
    'The final **e** of the stem is dropped before a vowel: propan**one**, propan**al**, propan-1-**ol**.',
  ],
  worked: { head: 'Worked example', q: 'Name CH₃CH₂CH(Br)CH₃.',
    steps: [['Chain', '4 carbons: butane'], ['Group', 'Br on carbon 2 (from the right)'], ['Answer', '2-bromobutane']], size: 11 },
  workedH: 1.75,
  qc: 'Name CH₃COCH₂CH₃.',
  notes: `QUICK CHECK ANSWER: butanone (only one possible ketone position, so no number needed).\nSpec 4.1.1: naming compounds containing the functional groups in Module 4 (up to C10). Molecular formulae of drawings asserted: propanal and propanone are both ${F(molFormula(M.propanal))}.`,
}), '4.1.1 Naming functional groups');

// ======================= 13 PRACTICE: NAMING =======================
{
  const s = D.contentHeader('Practice: Naming Organic Compounds', 'Specification 4.1.1 • chain → numbering → prefixes → suffix', { tag: '4.1.1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Name the compound shown below (a 6-carbon chain with methyl groups on carbons 3 and 4).',
    [['Chain', 'longest chain: 6 C → hexane'], ['Numbering', 'either end gives 3 and 4'], ['Prefix', 'two methyl → 3,4-dimethyl'], ['Answer', `3,4-dimethylhexane (${F(molFormula(M.ethylmethylhexane))})`]], { size: 13 });
  skeletal(s, 1.3, 5.3, 0.55, M.ethylmethylhexane);
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name CH₃CH₂CH₂CH₂OH.',
    '**2** Name CH₂=CHCH₂CH₃.',
    '**3** Name (CH₃)₃CBr.',
    '**4** Name CH₃CH₂CH₂CHO and CH₃CH₂COOH.',
    '**5** Draw the skeletal formula of 2-methylpentan-3-ol.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the 3,4-dimethylhexane chain not counted as a longer branch path?');
  const mp3ol = chain(5, { subs: [[2, 'C'], [3, 'O']] }); assert.strictEqual(molFormula(mp3ol), 'C6H14O');
  D.notes(s, `YOUR TURN ANSWERS: 1) butan-1-ol. 2) but-1-ene. 3) 2-bromo-2-methylpropane. 4) butanal; propanoic acid. 5) Five-carbon zig-zag, methyl on C2, OH on C3 (${F(molFormula(mp3ol))}).\nQUICK CHECK: the longest continuous chain is 6 carbons whichever way you trace it; the branches are the two methyl groups.`);
  reg(s, 'Practice: naming');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.1.1 • naming', [
  { q: 'Name CH₃CH(CH₃)CH(CH₃)CH₂CH₃.', marks: 1, ms: '2,3-dimethylpentane (1).' },
  { q: 'Name CH₃CH₂CH=CHCH₃.', marks: 1, ms: 'pent-2-ene (1).' },
  { q: 'Name CH₃CH(OH)CH₃ and state the homologous series.', marks: 2, ms: 'propan-2-ol (1); alcohols (1).' },
  { q: 'Draw the skeletal formula of 2-chlorobutane.', marks: 2, ms: 'Four-carbon zig-zag (1); Cl on carbon 2 (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 STRUCTURAL ISOMERS =======================
reg(D.contentSlide({
  title: 'Structural Isomers',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'same molecular formula, different structural formula',
  draw: (s, p) => {
    const row = (y, t, pairs) => { label(s, 0.75, y - 0.45, 5.5, t, { size: 11, h: 0.28, align: 'left', color: C.blue }); pairs.forEach(([k, n, x]) => { skeletal(s, x, y, 0.42, M[k]); cap(s, x - 0.35, y + 0.3, 2.0, n); }); };
    row(2.15, `**Chain** isomers (${F('C4H10')})`, [['butane', 'butane', 1.0], ['methylpropane', 'methylpropane', 3.9]]);
    row(3.55, `**Position** isomers (${F('C3H8O')})`, [['propan1ol', 'propan-1-ol', 1.0], ['propan2ol', 'propan-2-ol', 3.9]]);
    row(4.95, `**Functional group** isomers (${F('C3H6O')})`, [['propanal', 'propanal (aldehyde)', 1.0], ['propanone', 'propanone (ketone)', 3.9]]);
    assert.strictEqual(molFormula(M.butane), molFormula(M.methylpropane)); assert.strictEqual(molFormula(M.propan1ol), molFormula(M.propan2ol));
  },
  head: 'Key ideas',
  lines: [
    '**Structural isomers:** compounds with the **same molecular formula** but **different structural formulae**.',
    '**Chain:** different arrangement of the carbon skeleton (branching).',
    '**Position:** same functional group in a **different position** on the chain.',
    '**Functional group:** atoms arranged into **different functional groups** (aldehyde/ketone; alcohol/ether).',
  ],
  worked: { head: 'Worked example', q: 'Classify but-1-ene and but-2-ene.',
    steps: [['Formula', 'both C₄H₈'], ['Difference', 'C=C at a different position'], ['Answer', 'position isomers']], size: 11 },
  workedH: 1.75,
  qc: 'Are butane and but-1-ene isomers? Explain.',
  notes: `QUICK CHECK ANSWER: no: different molecular formulae (C₄H₁₀ and C₄H₈).\nSpec 4.1.1: structural isomers. Each pair is generated from atom graphs and asserted to share a molecular formula.`,
}), '4.1.1 Structural isomers');

// ======================= 16 PRACTICE: ISOMERS =======================
{
  const s = D.contentHeader('Practice: Drawing All the Isomers', 'Specification 4.1.1 • be systematic: longest chain first, then shorter chains', { tag: '4.1.1' });
  box(s, 0.45, 1.3, 6.1, 4.95, 'FFF8EC', 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, 0.65, 1.38, 5.7, '**My turn:** the three chain isomers of C₅H₁₂', { size: 13, h: 0.35, align: 'left', color: C.blue });
  [['pentane', 'pentane', 0.95, 2.35], ['methylbutane', '2-methylbutane', 3.75, 2.55], ['dimethylpropane', '2,2-dimethylpropane', 2.45, 3.55]].forEach(([k, n, x, y]) => { skeletal(s, x, y, k === 'dimethylpropane' ? 0.55 : 0.45, M[k]); cap(s, x - 0.3, y + (k === 'dimethylpropane' ? 1.05 : 0.35), 2.4, `**${n}**`); });
  label(s, 0.65, 5.2, 5.7, 'Check: each has 5 C and 12 H; no duplicates (a bent chain is not a new isomer).', { size: 11, h: 0.5, align: 'left', color: C.grey });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw and name the **four** structural isomers of C₄H₉Br.',
    '**2** Classify 1-bromobutane and 2-bromobutane as chain or position isomers.',
    '**3** Draw two **functional group** isomers of C₂H₆O.',
    '**4** Draw the **five** chain isomers of C₆H₁₄ (stretch).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is "1-methylbutane" not a separate isomer?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 1-bromobutane, 2-bromobutane, 1-bromo-2-methylpropane, 2-bromo-2-methylpropane (all C₄H₉Br, asserted). 2) Position isomers. 3) Ethanol CH₃CH₂OH and methoxymethane CH₃OCH₃. 4) Hexane, 2-methylpentane, 3-methylpentane, 2,2-dimethylbutane, 2,3-dimethylbutane.\nQUICK CHECK: a methyl on carbon 1 just extends the chain: it is pentane.');
  reg(s, 'Practice: isomers');
}

// ======================= 17 BOND FISSION =======================
reg(D.contentSlide({
  title: 'Bond Fission and Radicals',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'fish-hook arrows move one electron; full arrows move an electron pair',
  draw: (s, p) => {
    label(s, 0.75, 1.45, 5.5, '**Homolytic fission**', { size: 12, h: 0.3, align: 'left', color: C.blue });
    label(s, 1.05, 2.15, 0.5, '**Cl**', { size: 14, h: 0.35, color: '2E7D32' }); line(s, 1.6, 2.33, 2.25, 2.33, C.ink, 2); label(s, 2.3, 2.15, 0.5, '**Cl**', { size: 14, h: 0.35, color: '2E7D32' });
    curly(s, 1.92, 2.25, 1.35, 2.05, 0.25, C.red, true); curly(s, 1.92, 2.25, 2.55, 2.05, -0.25, C.red, true);
    arrow(s, 3.0, 2.33, 3.6, 2.33, C.ink, 1.75);
    label(s, 3.7, 2.15, 2.4, '**2 Cl•**  (two radicals)', { size: 13, h: 0.35, align: 'left' });
    label(s, 0.75, 3.05, 5.5, '**Heterolytic fission**', { size: 12, h: 0.3, align: 'left', color: C.blue });
    label(s, 1.05, 3.75, 0.5, '**H**', { size: 14, h: 0.35 }); line(s, 1.6, 3.93, 2.25, 3.93, C.ink, 2); label(s, 2.3, 3.75, 0.5, '**Br**', { size: 14, h: 0.35, color: '8D3B1F' });
    label(s, 1.0, 3.45, 0.6, 'δ+', { size: 10, h: 0.24, color: C.red }); label(s, 2.25, 3.45, 0.6, 'δ−', { size: 10, h: 0.24, color: C.blue });
    curly(s, 1.92, 3.85, 2.55, 3.65, -0.3, C.red, false);
    arrow(s, 3.0, 3.93, 3.6, 3.93, C.ink, 1.75);
    label(s, 3.7, 3.75, 2.4, '**H⁺ + :Br⁻**  (ions)', { size: 13, h: 0.35, align: 'left' });
    box(s, 0.75, 4.6, 5.5, 1.05, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.6, 5.2, 'A **curly arrow** starts at a **bond or lone pair** and ends where the **electrons go**.', { size: 11, h: 1.05, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Homolytic fission:** a covalent bond breaks and **each atom takes one electron**: two **radicals** form.',
    '**Radical:** a species with an **unpaired electron**, shown with a dot (Cl•, CH₃•). Very reactive.',
    '**Heterolytic fission:** **one atom takes both electrons**: a **cation** and an **anion** form.',
    'The more **electronegative** atom usually takes the pair.',
  ],
  worked: { head: 'Exam technique', q: 'Describe homolytic fission of the C–H bond in methane.',
    steps: [['Bond', 'C–H shared pair'], ['Split', 'one electron to C, one to H'], ['Answer', 'CH₃• and H• radicals form']], size: 11 },
  workedH: 1.75,
  qc: 'What does a curly arrow with a **half** head (fish-hook) show?',
  notes: 'QUICK CHECK ANSWER: the movement of a single electron.\nSpec 4.1.1: homolytic and heterolytic fission; radicals; curly arrows showing movement of electron pairs. Curly arrows drawn as quadratic curves in the build script.',
}), '4.1.1 Bond fission');

// ======================= 18 REACTION TYPES =======================
reg(D.contentSlide({
  title: 'Types of Organic Reaction',
  subtitle: 'Specification 4.1.1',
  tag: '4.1.1', caption: 'addition, substitution and elimination',
  draw: (s, p) => {
    const rows = [['Addition', 'two reactants form **one** product', 'addition'], ['Substitution', 'an atom or group is **replaced**', 'substitution'], ['Elimination', 'a **small molecule** is removed', 'elimination']];
    rows.forEach(([h, t, k], i) => {
      const y = 1.5 + i * 1.35;
      label(s, 0.85, y, 1.6, `**${h}**`, { size: 12.5, h: 0.32, align: 'left', color: C.blue });
      label(s, 2.4, y, 3.8, t, { size: 10.5, h: 0.32, align: 'left' });
      box(s, 0.85, y + 0.38, 5.3, 0.5, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.95, y + 0.38, 5.1, `**${strip(k)}**`, { size: 12, h: 0.5 });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Addition:** two reactants join to make a **single** product (typical of alkenes).',
    '**Substitution:** one atom or group is **replaced** by another (alkanes, haloalkanes).',
    '**Elimination:** a small molecule (H₂O, HX) is **removed** from a larger one.',
    'Mechanisms are named by **reagent type + reaction type**, e.g. **electrophilic addition**, **radical substitution**.',
  ],
  worked: { head: 'Worked example', q: `Classify ${strip('hydration')}.`,
    steps: [['Reactants', 'two molecules'], ['Products', 'one molecule'], ['Answer', 'addition (hydration of ethene)']], size: 11 },
  workedH: 1.75,
  qc: `Classify ${strip('subst OH')}.`,
  notes: `QUICK CHECK ANSWER: substitution (OH replaces Br).\nSpec 4.1.1: types of reaction: addition, substitution, elimination. Equations balanced in the build script (molecular formulae shown for brevity; C₂H₄Br₂ is 1,2-dibromoethane).`,
}), '4.1.1 Reaction types');

// ======================= 19 PRACTICE: MECHANISM LANGUAGE =======================
{
  const s = D.contentHeader('Practice: Classifying Reactions and Fission', 'Specification 4.1.1 • reaction type, fission type, species formed', { tag: '4.1.1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'UV light splits Br₂ into two Br• in the reaction of methane with bromine. Classify the fission and name Br•.',
    [['Electrons', 'one electron to each Br atom'], ['Fission', 'homolytic'], ['Species', 'Br• has an unpaired electron'], ['Answer', 'homolytic fission; Br• is a radical']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** Classify: ${strip('elimination')}.`,
    `**2** Classify: ${strip('substitution')}.`,
    '**3** C–Br breaks so that Br takes both electrons. Name the fission and the species formed.',
    '**4** Draw a curly arrow for the bond in H–Cl breaking heterolytically.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which type of fission forms **ions**?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) elimination (water removed). 2) substitution (Cl replaces H). 3) heterolytic fission: a carbocation and Br⁻. 4) Arrow from the middle of the H–Cl bond to Cl (forms H⁺ and Cl⁻).\nQUICK CHECK: heterolytic.');
  reg(s, 'Practice: mechanisms');
}

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.1.1 • isomers and mechanisms', [
  { q: 'Define **structural isomers**.', marks: 1, ms: 'Same molecular formula, different structural formula (1).' },
  { q: 'Name the type of structural isomerism shown by propanal and propanone.', marks: 1, ms: 'Functional group isomerism (1).' },
  { q: 'Define a **radical** and state how it is formed.', marks: 2, ms: 'Species with an unpaired electron (1); formed by homolytic fission (1).' },
  { q: 'State what a curly arrow represents and where it starts.', marks: 2, ms: 'Movement of a pair of electrons (1); starts at a bond or lone pair (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Hydrocarbon', 'Hydrogen and carbon only.'],
  ['Saturated / unsaturated', 'Single bonds only / contains C=C.'],
  ['Aliphatic / alicyclic', 'Chains / non-aromatic rings.'],
  ['Aromatic', 'Contains a benzene ring.'],
  ['Homologous series', 'Same functional group and general formula.'],
  ['Functional group', 'Atoms responsible for the reactions.'],
  ['Alkyl group', 'CₙH₂ₙ₊₁– (methyl, ethyl).'],
  ['General formula', 'Algebraic formula for a series.'],
  ['Displayed formula', 'Every atom and bond shown.'],
  ['Skeletal formula', 'Lines for C–C; no C or H on carbon.'],
  ['Structural isomers', 'Same molecular, different structural formula.'],
  ['Homolytic fission', 'Each atom takes one electron.'],
  ['Heterolytic fission', 'One atom takes both electrons.'],
  ['Radical', 'Species with an unpaired electron.'],
  ['Curly arrow', 'Movement of an electron pair.'],
  ['Addition / substitution / elimination', 'Join / replace / remove.'],
], { notes: 'Cover-and-recall. Naming: longest chain, lowest numbers, alphabetical prefixes.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion('This question is about organic compounds with four carbon atoms.', [
  { l: 'a', q: 'Define **homologous series**.', marks: 2, ms: 'Same functional group and same general formula (1); differ by CH₂ (1).' },
  { l: 'b', q: 'Give the general formula of the alkanes and the molecular formula of the alkane with 8 carbons.', marks: 2, ms: `CₙH₂ₙ₊₂ (1); ${F(gen.alkane(8))} (1).` },
  { l: 'c', q: 'Name CH₃CH(CH₃)CH₃.', marks: 1, ms: '(2-)methylpropane (1).' },
  { l: 'd', q: 'Name two alcohols with molecular formula C₄H₁₀O that are position isomers, and explain why they are position isomers.', marks: 3, ms: 'Butan-1-ol (1); butan-2-ol (1); same chain and functional group, OH at a different position (1).' },
  { l: 'e', q: 'Give the empirical formula of butene, C₄H₈.', marks: 1, ms: `${F(empirical('C4H8'))} (1).` },
  { l: 'f', q: 'Explain the term **homolytic fission** and name the species formed.', marks: 2, ms: 'Bond breaks with each atom taking one electron (1); radicals (1).' },
  { l: 'g', q: 'Classify the reactions: (i) C₄H₈ + HBr → C₄H₉Br, (ii) C₄H₉Br + OH⁻ → C₄H₉OH + Br⁻.', marks: 2, ms: '(i) addition (1); (ii) substitution (1).' },
], 13, { subtitle: 'Specification 4.1.1 • answer every part • 13 marks • about 16 minutes' }), 'Full question');
assert.strictEqual(empirical('C4H8'), 'CH2');
eq('C4H8 HBr', [[1, 'C4H8', 'g'], [1, 'HBr', 'g']], [[1, 'C4H9Br', 'l']]);
eq('C4H9Br OH', [[1, 'C4H9Br', 'l'], [1, 'OH^-', 'aq']], [[1, 'C4H9OH', 'l'], [1, 'Br^-', 'aq']]);

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define the terms **saturated**, **unsaturated** and **functional group**.', marks: 3, ms: 'Saturated: single C–C bonds only (1); unsaturated: contains C=C (1); functional group: group of atoms responsible for characteristic reactions (1).' },
  { n: '2', q: 'Give the molecular, empirical and structural formulae of hexane.', marks: 3, ms: `${F('C6H14')} (1); ${F(empirical('C6H14'))} (1); CH₃CH₂CH₂CH₂CH₂CH₃ (1).` },
  { n: '3', q: 'Name: (a) CH₃CH₂CH(CH₃)CH₂CH₃ (b) CH₃CH=CHCH₂CH₃ (c) CH₃CH₂CHO (d) CH₃CHBrCH₃.', marks: 4, ms: '(a) 3-methylpentane (b) pent-2-ene (c) propanal (d) 2-bromopropane (1 each).' },
  { n: '4', q: 'State what a curly arrow represents.', marks: 1, ms: 'The movement of a pair of electrons (1).' },
  { n: '5', q: '**Extended response.** Describe the three types of structural isomerism. For each, draw and name two isomers with four carbon atoms.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Structural isomers: same molecular formula, different structural formula.',
    'Chain: butane and methylpropane (C₄H₁₀), different carbon skeleton.',
    'Position: but-1-ene and but-2-ene, or butan-1-ol and butan-2-ol.',
    'Functional group: butanal and butanone (C₄H₈O); or butan-1-ol and ethoxyethane.',
    'Correct skeletal or displayed formulae with all H accounted for.',
    'Correct IUPAC names, including position numbers.',
  ], 'Level 3 answers define structural isomerism AND give correct, named examples of all three types.');
}
D.homework('Answer every question. Use skeletal formulae where you draw.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.1.1_BasicConceptsOrganic.pptx')).then(() => { console.log(SLIDES.join('\n')); });
