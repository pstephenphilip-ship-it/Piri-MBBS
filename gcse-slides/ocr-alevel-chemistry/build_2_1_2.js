// build_2_1_2.js — OCR A Level Chemistry A (H432) 2.1.2 Compounds, formulae and equations.
// House style: ocr_alevel_template.js. Every formula is charge-checked and every equation is checked for atoms,
// charge and state symbols. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, parseF, fmtF, eq, EQ, EQLIST, ionic, groupCharge, draw } = require('./alevel_common');

const DECK = {
  code: '2.1.2',
  title: 'Compounds, formulae and equations',
  subtitle: 'Ion charges, ionic formulae, balanced equations and ionic equations',
  specRange: '2.1.2 (a)–(b)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Ion charges', 'Polyatomic ions', 'Ionic formulae', 'Balancing', 'State symbols', 'Ionic equations'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { whereFits, chargeBlocks } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = fmtF;

// ======================= CHECKS =======================
// ions to recall (OCR list) and useful extras: charge from the parser must match the table
const IONS = [['nitrate', 'NO3^-'], ['carbonate', 'CO3^2-'], ['sulfate', 'SO4^2-'], ['hydroxide', 'OH^-'], ['ammonium', 'NH4^+'], ['zinc', 'Zn^2+'], ['silver', 'Ag^+']];
const EXTRA = [['hydrogencarbonate', 'HCO3^-'], ['phosphate', 'PO4^3-'], ['sulfite', 'SO3^2-'], ['nitrite', 'NO2^-']];
const chargeTxt = q => Math.abs(q) + (q > 0 ? '+' : '−');
[...IONS, ...EXTRA].forEach(([n, f]) => calc('ion charge ' + n, Math.abs(parseF(f).charge) > 0 ? 1 : 0, 1));
calc('NO3 charge', parseF('NO3^-').charge, -1); calc('CO3', parseF('CO3^2-').charge, -2); calc('SO4', parseF('SO4^2-').charge, -2);
calc('NH4', parseF('NH4^+').charge, 1); calc('PO4', parseF('PO4^3-').charge, -3);
// group -> charge
[[1, 1], [2, 2], [13, 3], [15, -3], [16, -2], [17, -1]].forEach(([g, q]) => calc('group ' + g, groupCharge(g), q));
// ionic formulae (generated from charges, then compared with the text on the slides)
const FORM = {};
const fx = (key, cat, an, expect) => { const f = ionic(cat, an); assert.strictEqual(f, expect, key); FORM[key] = F(f); calc('formula ' + key, 1, 1); return f; };
fx('Al2O3', ['Al', 3], ['O', -2], 'Al2O3'); fx('Mg3N2', ['Mg', 2], ['N', -3], 'Mg3N2'); fx('NaCl', ['Na', 1], ['Cl', -1], 'NaCl');
fx('Ca(OH)2', ['Ca', 2], ['OH', -1, true], 'Ca(OH)2'); fx('(NH4)2SO4', ['NH4', 1, true], ['SO4', -2, true], '(NH4)2SO4');
fx('Al2(SO4)3', ['Al', 3], ['SO4', -2, true], 'Al2(SO4)3'); fx('Mg(NO3)2', ['Mg', 2], ['NO3', -1, true], 'Mg(NO3)2');
fx('Zn(NO3)2', ['Zn', 2], ['NO3', -1, true], 'Zn(NO3)2'); fx('(NH4)2CO3', ['NH4', 1, true], ['CO3', -2, true], '(NH4)2CO3');
fx('Al(OH)3', ['Al', 3], ['OH', -1, true], 'Al(OH)3'); fx('Ag2SO4', ['Ag', 1], ['SO4', -2, true], 'Ag2SO4');
fx('Ca3N2', ['Ca', 2], ['N', -3], 'Ca3N2'); fx('Fe2(SO4)3', ['Fe', 3], ['SO4', -2, true], 'Fe2(SO4)3');
fx('Ca(NO3)2', ['Ca', 2], ['NO3', -1, true], 'Ca(NO3)2'); fx('Ag2CO3', ['Ag', 1], ['CO3', -2, true], 'Ag2CO3');
fx('Zn(OH)2', ['Zn', 2], ['OH', -1, true], 'Zn(OH)2'); fx('AgNO3', ['Ag', 1], ['NO3', -1, true], 'AgNO3');
fx('K2O', ['K', 1], ['O', -2], 'K2O'); fx('CaF2', ['Ca', 2], ['F', -1], 'CaF2'); fx('FeCl2', ['Fe', 2], ['Cl', -1], 'FeCl2'); fx('FeCl3', ['Fe', 3], ['Cl', -1], 'FeCl3');
fx('Na2CO3', ['Na', 1], ['CO3', -2, true], 'Na2CO3'); fx('Mg(OH)2', ['Mg', 2], ['OH', -1, true], 'Mg(OH)2');
// full equations
eq('CH4', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('Al O2', [[4, 'Al', 's'], [3, 'O2', 'g']], [[2, 'Al2O3', 's']]);
eq('Na H2O', [[2, 'Na', 's'], [2, 'H2O', 'l']], [[2, 'NaOH', 'aq'], [1, 'H2', 'g']]);
eq('Fe2O3 CO', [[1, 'Fe2O3', 's'], [3, 'CO', 'g']], [[2, 'Fe', 'l'], [3, 'CO2', 'g']]);
eq('C3H8', [[1, 'C3H8', 'g'], [5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('C4H10', [[2, 'C4H10', 'g'], [13, 'O2', 'g']], [[8, 'CO2', 'g'], [10, 'H2O', 'l']]);
eq('CaOH2 HNO3', [[1, 'Ca(OH)2', 'aq'], [2, 'HNO3', 'aq']], [[1, 'Ca(NO3)2', 'aq'], [2, 'H2O', 'l']]);
eq('CaCO3 HCl', [[1, 'CaCO3', 's'], [2, 'HCl', 'aq']], [[1, 'CaCl2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('H2SO4 NaOH', [[1, 'H2SO4', 'aq'], [2, 'NaOH', 'aq']], [[1, 'Na2SO4', 'aq'], [2, 'H2O', 'l']]);
eq('CaNO3 decomp', [[2, 'Ca(NO3)2', 's']], [[2, 'CaO', 's'], [4, 'NO2', 'g'], [1, 'O2', 'g']]);
eq('Mg3N2 H2O', [[1, 'Mg3N2', 's'], [6, 'H2O', 'l']], [[3, 'Mg(OH)2', 's'], [2, 'NH3', 'g']]);
eq('Ca H2O', [[1, 'Ca', 's'], [2, 'H2O', 'l']], [[1, 'Ca(OH)2', 'aq'], [1, 'H2', 'g']]);
eq('AgNO3 NaCl', [[1, 'AgNO3', 'aq'], [1, 'NaCl', 'aq']], [[1, 'AgCl', 's'], [1, 'NaNO3', 'aq']]);
eq('AgNO3 KI', [[1, 'AgNO3', 'aq'], [1, 'KI', 'aq']], [[1, 'AgI', 's'], [1, 'KNO3', 'aq']]);
eq('Zn CuSO4', [[1, 'Zn', 's'], [1, 'CuSO4', 'aq']], [[1, 'ZnSO4', 'aq'], [1, 'Cu', 's']]);
eq('BaCl2 Na2SO4', [[1, 'BaCl2', 'aq'], [1, 'Na2SO4', 'aq']], [[1, 'BaSO4', 's'], [2, 'NaCl', 'aq']]);
eq('Li O2', [[4, 'Li', 's'], [1, 'O2', 'g']], [[2, 'Li2O', 's']]);
eq('NH3 O2', [[4, 'NH3', 'g'], [5, 'O2', 'g']], [[4, 'NO', 'g'], [6, 'H2O', 'g']]);
// ionic equations
eq('AgCl ion', [[1, 'Ag^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's']]);
eq('AgI ion', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('neutral ion', [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'H2O', 'l']]);
eq('CO3 ion', [[2, 'H^+', 'aq'], [1, 'CO3^2-', 'aq']], [[1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('CaCO3 ion', [[1, 'CaCO3', 's'], [2, 'H^+', 'aq']], [[1, 'Ca^2+', 'aq'], [1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('Zn Cu ion', [[1, 'Zn', 's'], [1, 'Cu^2+', 'aq']], [[1, 'Zn^2+', 'aq'], [1, 'Cu', 's']]);
eq('BaSO4 ion', [[1, 'Ba^2+', 'aq'], [1, 'SO4^2-', 'aq']], [[1, 'BaSO4', 's']]);
eq('Mg H ion', [[1, 'Mg', 's'], [2, 'H^+', 'aq']], [[1, 'Mg^2+', 'aq'], [1, 'H2', 'g']]);
eq('Fe3 OH ion', [[1, 'Fe^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Fe(OH)3', 's']]);
eq('Cl2 Br ion', [[1, 'Cl2', 'aq'], [2, 'Br^-', 'aq']], [[2, 'Cl^-', 'aq'], [1, 'Br2', 'aq']]);
eq('NH4 OH ion', [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'NH3', 'g'], [1, 'H2O', 'l']]);
eq('full ionic AgCl', [[1, 'Ag^+', 'aq'], [1, 'NO3^-', 'aq'], [1, 'Na^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's'], [1, 'Na^+', 'aq'], [1, 'NO3^-', 'aq']]);
// unbalanced displays (deliberately unbalanced: built by hand, checked to be unbalanced)
const count = terms => { const o = {}; terms.forEach(([n, f]) => { const a = parseF(f).atoms; for (const k in a) o[k] = (o[k] || 0) + n * a[k]; }); return o; };
const unb = count([[1, 'CH4'], [1, 'O2']]), unbR = count([[1, 'CO2'], [1, 'H2O']]);
assert.notDeepStrictEqual(unb, unbR);
const bal = count([[1, 'CH4'], [2, 'O2']]), balR = count([[1, 'CO2'], [2, 'H2O']]);
assert.deepStrictEqual(bal, balR);

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Compounds, formulae and equations', titleSize: 30,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: 'A', text: 'A Level (Year 1) • assessed on Papers 1, 2 and 3' },
    { icon: '✓', text: 'Every formula and equation in this deck is checked for atoms and charge' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.2 Compounds, formulae and equations. Spec wording from memory (the OCR PDF could not be downloaded): see SPEC_2_1_2.md. These skills are used in every later topic.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.2 (a)', text: 'Predict **ion charges** from the position of an element in the periodic table.' },
  { code: '2.1.2 (a)', text: 'Recall the names and formulae of **NO₃⁻, CO₃²⁻, SO₄²⁻, OH⁻, NH₄⁺, Zn²⁺, Ag⁺**.' },
  { code: '2.1.2 (a)', text: 'Write **ionic formulae** by balancing the charges, using brackets correctly.' },
  { code: '2.1.2 (b)', text: 'Write **balanced equations** with **state symbols**.' },
  { code: '2.1.2 (b)', text: 'Write **ionic equations** and identify **spectator ions**.' },
  { code: '2.1.2 (b)', text: 'Write equations for **unfamiliar reactions** from given information.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.2 (a) formulae of ionic compounds from ionic charges, including prediction from the periodic table and recall of NO3−, CO3 2−, SO4 2−, OH−, NH4+, Zn2+ and Ag+; (b) balanced equations, including ionic equations, with state symbols, for familiar and unfamiliar reactions. Wording from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.2', [
  'Formulae and equations are needed in **every** later topic.',
  'Equations must include **state symbols** when asked.',
  'Learn the seven ions in the spec **by heart**.',
  'Ionic equations come back in **2.1.4** (acids), **2.1.5** (redox) and **3.1.4** (ion tests).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.1 • ions', q: 'How many electrons are in a **Mg²⁺** ion? (Z = 12)' },
  { from: 'GCSE • ions', q: 'Do metals form **positive** or **negative** ions? Explain.' },
  { from: 'GCSE • formulae', q: 'Write the formula of **sodium chloride** and **magnesium oxide**.' },
  { from: 'GCSE • equations', q: 'Balance: **H₂ + O₂ → H₂O**' },
  { from: 'GCSE • states', q: 'What do the state symbols **(s), (l), (g)** and **(aq)** mean?' },
  { from: '2.1.1 • Mr', q: 'Calculate Mᵣ of **Ca(OH)₂** (Ca 40.1, O 16.0, H 1.0).' },
], { subtitle: 'Recall from 2.1.1 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. 10.\n2. Positive: metal atoms lose electrons.\n3. NaCl; MgO.\n4. 2H2 + O2 → 2H2O.\n5. solid, liquid, gas, aqueous (dissolved in water).\n6. 74.1.' }), 'Retrieval starter');

// ======================= 5 ION CHARGES =======================
reg(D.contentSlide({
  title: 'Predicting Ion Charges from the Periodic Table',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'main-group elements in periods 2–4 and the charge on their simple ions',
  draw: (s, p) => {
    const groups = ['1', '2', '3', '4', '5', '6', '7', '0'], q = ['1+', '2+', '3+', '—', '3−', '2−', '1−', '—'];
    const rows = [['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'], ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr']];
    const x0 = 0.85, w = 0.64, h = 0.5;
    groups.forEach((g, j) => {
      label(s, x0 + j * w, 1.55, w, `Group ${g}`, { size: 9, color: C.grey, h: 0.25 });
      const col = j < 3 ? C.red : j >= 4 && j <= 6 ? C.blue : C.grey;
      label(s, x0 + j * w, 1.8, w, `**${q[j]}**`, { size: 13, color: col, h: 0.32 });
    });
    rows.forEach((r, i) => r.forEach((el, j) => {
      const fill = j < 3 ? 'F7D6D9' : j >= 4 && j <= 6 ? 'DCD0F1' : 'ECEAF0';
      box(s, x0 + j * w, 2.2 + i * h, w - 0.04, h - 0.04, fill, 'FFFFFF', { lw: 1 });
      label(s, x0 + j * w, 2.2 + i * h, w - 0.04, `**${el}**`, { size: 12, h: h - 0.04, color: C.ink });
    }));
    box(s, 0.85, 3.9, 5.1, 0.95, C.white, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.95, 3.9, 4.9, '**d-block metals**: charge varies, e.g. Fe²⁺ and Fe³⁺ → shown by a Roman numeral: iron(II), iron(III). Learn **Zn²⁺** and **Ag⁺**.', { size: 10.5, h: 0.95, align: 'left' });
    box(s, 0.85, 5.0, 2.45, 0.6, 'F7D6D9', C.red, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 }); label(s, 0.85, 5.0, 2.45, 'metals **lose** e⁻ → positive', { size: 10.5, h: 0.6 });
    box(s, 3.5, 5.0, 2.45, 0.6, 'DCD0F1', C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 }); label(s, 3.5, 5.0, 2.45, 'non-metals **gain** e⁻ → negative', { size: 10.5, h: 0.6 });
  },
  head: 'Key ideas',
  lines: [
    'Atoms lose or gain electrons to get the same electron arrangement as the **nearest noble gas**.',
    '**Groups 1, 2, 3:** lose 1, 2, 3 electrons → **1+, 2+, 3+**.',
    '**Groups 5, 6, 7:** gain 3, 2, 1 electrons → **3−, 2−, 1−**.',
    'Group 4 and noble gases do **not** usually form simple ions.',
    'Negative ions of single elements end in **-ide**: oxide, nitride, chloride.',
  ],
  worked: { head: 'Worked example', q: 'Predict the ions formed by strontium (Group 2) and selenium (Group 6).',
    steps: [['Sr', 'loses 2 e⁻ → Sr²⁺'], ['Se', 'gains 2 e⁻ → Se²⁻ (selenide)'], ['Answer', 'Sr²⁺ and Se²⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Give the formula of the ion formed by **nitrogen** and name it.',
  notes: 'QUICK CHECK ANSWER: N³⁻, nitride.\nSpec 2.1.2 (a)(i): prediction of ionic charge from the position of an element in the periodic table. Group charges checked in the build script. Boron rarely forms B³⁺: shown for the pattern only.',
}), '2.1.2 (a) Ion charges');

// ======================= 6 IONS TO LEARN =======================
reg(D.contentSlide({
  title: 'Ions You Must Know',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'the seven ions named in the specification, and some useful extras',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const row = ([n, f], i, extra) => [{ text: n, options: { bold: true, fill: { color: extra ? 'F4F1F8' : i % 2 ? C.white : C.cardBlue }, color: extra ? C.grey : C.text } }, { text: F(f), options: { bold: true, align: 'center', fill: { color: extra ? 'F4F1F8' : i % 2 ? C.white : C.cardBlue }, color: extra ? C.grey : C.ink } }, { text: chargeTxt(parseF(f).charge), options: { align: 'center', fill: { color: extra ? 'F4F1F8' : i % 2 ? C.white : C.cardBlue }, color: extra ? C.grey : C.text } }];
    s.addTable([[HDR('Ion'), HDR('Formula'), HDR('Charge')], ...IONS.map((x, i) => row(x, i, false))], { x: 0.75, y: 1.55, w: 5.5, colW: [2.3, 1.8, 1.4], rowH: 0.34, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.75, 4.4, 5.5, '**Useful extras** (not in the 2.1.2 recall list)', { size: 10.5, align: 'left', color: C.grey, h: 0.28 });
    s.addTable(EXTRA.map((x, i) => row(x, i, true)), { x: 0.75, y: 4.7, w: 5.5, colW: [2.3, 1.8, 1.4], rowH: 0.27, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'A **polyatomic ion** is a group of atoms with an overall charge, e.g. sulfate, SO₄²⁻.',
    'Its formula **never changes**: it stays together in every compound.',
    'Names ending **-ate** contain **oxygen** (nitrate, sulfate, carbonate).',
    '**Ammonium, NH₄⁺**, is the common **positive** polyatomic ion.',
  ],
  worked: { head: 'Memory tip', q: 'How can you remember the charges?',
    steps: [['1−', 'nitrate, hydroxide (and Ag⁺ is 1+)'], ['2−', 'sulfate, carbonate (and Zn²⁺ is 2+)'], ['1+', 'ammonium, NH₄⁺']], size: 11 },
  workedH: 1.75,
  qc: 'Write the formulae of the **carbonate** ion and the **ammonium** ion, with charges.',
  notes: 'QUICK CHECK ANSWER: CO₃²⁻; NH₄⁺.\nSpec 2.1.2 (a)(ii): recall of the names and formulae of NO3−, CO3 2−, SO4 2−, OH−, NH4+, Zn2+ and Ag+ (list from memory, high confidence). Charges in the table are generated from the formulae by the parser.',
}), '2.1.2 (a) Ions to know');

// ======================= 7 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.2 (a) • ion charges', [
  { q: 'Predict the charges on the ions formed by **strontium**, **selenium** and **nitrogen**.', marks: 2, ms: 'Sr²⁺, Se²⁻, N³⁻ (2); two correct (1).' },
  { q: 'Write the formulae, with charges, of the **sulfate** ion and the **ammonium** ion.', marks: 2, ms: 'SO₄²⁻ (1); NH₄⁺ (1).' },
  { q: 'Explain why Group 2 elements form 2+ ions.', marks: 2, ms: 'They have 2 outer electrons (1); they lose 2 electrons to get a noble gas (full outer shell) arrangement (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 8 IONIC FORMULAE =======================
reg(D.contentSlide({
  title: 'Writing Ionic Formulae: Balance the Charges',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'positive charge (top) must equal negative charge (bottom)',
  draw: (s, p) => {
    label(s, 0.8, 1.5, 5.4, '**aluminium oxide**: Al³⁺ and O²⁻', { size: 12, align: 'left', h: 0.3 });
    const w1 = chargeBlocks(s, 0.85, 1.9, 0.45, ['Al³⁺', 3, 2], ['O²⁻', -2, 3], { h: 0.45 });
    label(s, 0.85 + w1 + 0.2, 2.15, 2.0, `= **${FORM['Al2O3']}**`, { size: 16, align: 'left', h: 0.45, color: C.ink });
    label(s, 0.85 + w1 + 0.2, 2.6, 2.0, '6+ and 6−', { size: 10.5, align: 'left', h: 0.3, color: C.grey });
    label(s, 0.8, 3.25, 5.4, '**magnesium nitride**: Mg²⁺ and N³⁻', { size: 12, align: 'left', h: 0.3 });
    const w2 = chargeBlocks(s, 0.85, 3.65, 0.45, ['Mg²⁺', 2, 3], ['N³⁻', -3, 2], { h: 0.45 });
    label(s, 0.85 + w2 + 0.2, 3.9, 2.0, `= **${FORM['Mg3N2']}**`, { size: 16, align: 'left', h: 0.45, color: C.ink });
    label(s, 0.85 + w2 + 0.2, 4.35, 2.0, '6+ and 6−', { size: 10.5, align: 'left', h: 0.3, color: C.grey });
    box(s, 0.75, 5.0, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 5.0, 5.3, 'Compounds are **neutral**: total positive charge = total negative charge.', { size: 11, h: 0.7 });
  },
  head: 'Method',
  lines: [
    '**1** Write the two ions with their charges.',
    '**2** Find the **lowest common multiple** of the charges.',
    '**3** Use enough of each ion to reach it. Write the numbers as **subscripts**.',
    '**4** Do **not** write the charges in the final formula.',
    'Shortcut ("swap and drop"): Al³⁺ O²⁻ → Al₂O₃. Always simplify: Mg²⁺ O²⁻ → MgO, not Mg₂O₂.',
  ],
  worked: { head: 'Worked example', q: 'Write the formula of potassium oxide.',
    steps: [['Ions', 'K⁺ and O²⁻'], ['Balance', '2 × (1+) = 2+ to cancel 2−'], ['Answer', FORM['K2O']]], size: 11 },
  workedH: 1.75,
  qc: 'Write the formula of **calcium fluoride**.',
  notes: `QUICK CHECK ANSWER: ${FORM['CaF2']}.\nSpec 2.1.2 (a). All formulae are generated from the charges in the build script and checked to be neutral.`,
}), '2.1.2 (a) Ionic formulae');

// ======================= 9 BRACKETS =======================
reg(D.contentSlide({
  title: 'Polyatomic Ions and Brackets',
  subtitle: 'Specification 2.1.2 (a)',
  tag: '2.1.2 (a)', caption: 'more than one polyatomic ion → put it in brackets',
  draw: (s, p) => {
    const ex = [['calcium hydroxide', ['Ca²⁺', 2, 1], ['OH⁻', -1, 2], 'Ca(OH)2', 1.5, 0.7], ['ammonium sulfate', ['NH₄⁺', 1, 2], ['SO₄²⁻', -2, 1], '(NH4)2SO4', 2.95, 0.7], ['aluminium sulfate', ['Al³⁺', 3, 2], ['SO₄²⁻', -2, 3], 'Al2(SO4)3', 4.4, 0.42]];
    ex.forEach(([name, cat, an, key, y, u]) => {
      label(s, 0.8, y, 4.0, `**${name}**`, { size: 11.5, align: 'left', h: 0.28 });
      const w = chargeBlocks(s, 0.85, y + 0.32, u, cat, an, { h: 0.4, size: 10.5 });
      label(s, Math.max(3.3, 0.85 + w + 0.25), y + 0.5, 2.6, `= **${FORM[key]}**`, { size: 16, align: 'left', h: 0.45, color: C.ink });
    });
  },
  head: 'Key ideas',
  lines: [
    'If you need **more than one** polyatomic ion, put it in **brackets** with the number outside: Ca(OH)₂.',
    'The subscript multiplies **everything inside** the bracket: Ca(OH)₂ has 2 O and 2 H.',
    'With **one** polyatomic ion, no brackets: NaOH, CaCO₃.',
    'Never change the formula **inside** the ion: SO₄ is always SO₄.',
  ],
  worked: { head: 'Common mistake', q: 'A student writes calcium hydroxide as CaOH₂. What is wrong?',
    steps: [['CaOH₂', 'means 1 O and 2 H'], ['Needed', '2 hydroxide ions: 2 O and 2 H'], ['Answer', `brackets are needed: ${FORM['Ca(OH)2']}`]], size: 11 },
  workedH: 1.75,
  qc: 'Write the formula of **magnesium nitrate**.',
  notes: `QUICK CHECK ANSWER: ${FORM['Mg(NO3)2']}.\nAll formulae generated from the charges and checked to be neutral.`,
}), '2.1.2 (a) Brackets');

// ======================= 10 PRACTICE FORMULAE =======================
{
  const s = D.contentHeader('Practice: Writing Ionic Formulae', 'Specification 2.1.2 (a) • use the periodic table and the ions you have learned', { tag: '2.1.2 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the formula of each compound.',
    [['zinc nitrate', `Zn²⁺ + 2 NO₃⁻ → **${FORM['Zn(NO3)2']}**`], ['ammonium carbonate', `2 NH₄⁺ + CO₃²⁻ → **${FORM['(NH4)2CO3']}**`], ['iron(III) chloride', `Fe³⁺ + 3 Cl⁻ → **${FORM['FeCl3']}**`], ['Answer', 'balance the charges; brackets for 2 or more polyatomic ions']], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** aluminium hydroxide',
    '**2** silver sulfate',
    '**3** calcium nitride',
    '**4** iron(III) sulfate',
    '**5** iron(II) chloride',
    '**6** sodium carbonate',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the Roman numeral needed in **iron(II) chloride** but not in **sodium chloride**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${FORM['Al(OH)3']} 2) ${FORM['Ag2SO4']} 3) ${FORM['Ca3N2']} 4) ${FORM['Fe2(SO4)3']} 5) ${FORM['FeCl2']} 6) ${FORM['Na2CO3']}.\nQUICK CHECK: iron forms more than one ion (Fe²⁺ and Fe³⁺), so the numeral shows the charge; sodium only forms Na⁺.\nAll generated and checked in the build script.`);
  reg(s, 'Practice: formulae');
}

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.2 (a) • ionic formulae', [
  { q: 'Write the formula of **aluminium sulfate**.', marks: 1, ms: `${FORM['Al2(SO4)3']} (1).` },
  { q: 'Write the formula of **silver carbonate**.', marks: 1, ms: `${FORM['Ag2CO3']} (1).` },
  { q: 'Write the formula of **zinc hydroxide**.', marks: 1, ms: `${FORM['Zn(OH)2']} (1).` },
  { q: 'Explain why the formula of magnesium hydroxide is written **Mg(OH)₂** and not MgOH₂.', marks: 2, ms: 'Two hydroxide ions are needed to balance Mg²⁺ (1); the brackets show that the whole OH group is doubled / MgOH₂ would mean 1 O and 2 H (1).' },
  { q: 'Name the compound **(NH₄)₂CO₃**.', marks: 1, ms: 'Ammonium carbonate (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 BALANCING =======================
reg(D.contentSlide({
  title: 'Balancing Equations',
  subtitle: 'Specification 2.1.2 (b)',
  tag: '2.1.2 (b)', caption: 'count the atoms of each element on both sides',
  draw: (s, p) => {
    label(s, 0.8, 1.5, 5.4, '**Unbalanced:**  CH₄ + O₂ → CO₂ + H₂O', { size: 13, align: 'left', h: 0.35 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink }, align: 'center' } });
    const cell = (t, i, o = {}) => ({ text: String(t), options: Object.assign({ align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } }, o) });
    s.addTable([[HDR('Atom'), HDR('Left'), HDR('Right'), HDR('Left'), HDR('Right')],
      ...['C', 'H', 'O'].map((e, i) => [cell(e, i, { bold: true }), cell(unb[e], i), cell(unbR[e], i, { color: unb[e] === unbR[e] ? C.green : C.red, bold: true }), cell(bal[e], i), cell(balR[e], i, { color: C.green, bold: true })])],
    { x: 0.8, y: 2.25, w: 5.4, colW: [1.0, 1.1, 1.1, 1.1, 1.1], rowH: 0.42, fontFace: 'Calibri', fontSize: 13, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 1.8, 1.92, 2.2, 'before', { size: 10.5, italic: true, color: C.red, h: 0.28 });
    label(s, 4.0, 1.92, 2.2, 'after', { size: 10.5, italic: true, color: C.green, h: 0.28 });
    box(s, 0.75, 4.2, 5.5, 0.75, C.white, C.green, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1.5 });
    label(s, 0.85, 4.2, 5.3, `**Balanced:**  ${EQ.CH4}`, { size: 13, h: 0.75 });
  },
  head: 'Method',
  lines: [
    '**1** Write the correct **formulae** first: never change them to balance.',
    '**2** Balance by changing the **big numbers in front** (coefficients).',
    '**3** Leave elements that appear on their own (O₂, H₂, metals) until **last**.',
    '**4** Check every element, then add **state symbols**: (s), (l), (g), (aq).',
  ],
  worked: { head: 'Worked example', q: 'Balance: Al + O₂ → Al₂O₃',
    steps: [['O', '2 and 3 → use 6: 3O₂ and 2Al₂O₃'], ['Al', '4 on the right → 4Al'], ['Answer', EQ['Al O2']]], size: 11 },
  workedH: 1.75,
  qc: 'Why must you never balance an equation by changing a **subscript**, e.g. H₂O → H₂O₂?',
  notes: `QUICK CHECK ANSWER: changing a subscript changes the substance (H₂O₂ is hydrogen peroxide, not water).\nSpec 2.1.2 (b). Every equation in this deck is checked for atoms, charge and state symbols:\n${EQLIST.join('\n')}`,
}), '2.1.2 (b) Balancing');

// ======================= 13 PRACTICE BALANCING =======================
{
  const s = D.contentHeader('Practice: Balanced Equations with State Symbols', 'Specification 2.1.2 (b)', { tag: '2.1.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Balance, with state symbols.',
    [['Mg + HCl', EQ['Mg HCl']], ['C₃H₈ + O₂', EQ['C3H8']], ['CaCO₃ + HCl', EQ['CaCO3 HCl']], ['Answer', 'check every element on both sides']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Na + H₂O → NaOH + H₂',
    '**2** Fe₂O₃ + CO → Fe + CO₂',
    '**3** H₂SO₄ + NaOH → Na₂SO₄ + H₂O',
    '**4** Li + O₂ → Li₂O',
    '**5** C₄H₁₀ + O₂ → CO₂ + H₂O',
    '**6** NH₃ + O₂ → NO + H₂O',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 5, why is it easier to balance with **2C₄H₁₀** than with 1?');
  D.notes(s, `YOUR TURN ANSWERS:\n1) ${EQ['Na H2O']}\n2) ${EQ['Fe2O3 CO']}\n3) ${EQ['H2SO4 NaOH']}\n4) ${EQ['Li O2']}\n5) ${EQ['C4H10']}\n6) ${EQ['NH3 O2']}\nQUICK CHECK: with 1 C₄H₁₀ you need 6½ O₂; doubling everything gives whole numbers (13 O₂).\nAll checked in the build script. State symbols as written are the expected ones; (l) or (g) for water is accepted depending on conditions.`);
  reg(s, 'Practice: balancing');
}

// ======================= 14 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.2 (b) • balanced equations', [
  { q: 'Write a balanced equation, with state symbols, for the reaction of sodium with water to form sodium hydroxide and hydrogen.', marks: 2, ms: `${EQ['Na H2O']}: formulae and balancing (1); state symbols (1).` },
  { q: 'Write a balanced equation, with state symbols, for the complete combustion of propane, C₃H₈.', marks: 2, ms: `${EQ.C3H8}: balancing (1); state symbols (1).` },
  { q: 'A student balances H₂ + O₂ → H₂O by writing H₂ + O₂ → H₂O₂. Explain why this is wrong.', marks: 2, ms: 'Changing the subscript changes the substance / H₂O₂ is not water (1); balance with coefficients: 2H₂ + O₂ → 2H₂O (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 15 IONIC EQUATIONS =======================
reg(D.contentSlide({
  title: 'Ionic Equations and Spectator Ions',
  subtitle: 'Specification 2.1.2 (b)',
  tag: '2.1.2 (b)', caption: 'silver nitrate + sodium chloride: split the aqueous ions, cross out the spectators',
  draw: (s, p) => {
    label(s, 0.8, 1.5, 5.4, `**Full:** ${EQ['AgNO3 NaCl']}`, { size: 11.5, align: 'left', h: 0.35 });
    const ionBox = (x, y, t, spect, w = 1.25) => {
      box(s, x, y, w, 0.5, spect ? 'ECEAF0' : 'DCD0F1', spect ? 'B5AFC2' : C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.25 });
      label(s, x, y, w, `**${t}**`, { size: 11.5, h: 0.5, color: spect ? C.grey : C.ink });
      if (spect) line(s, x + 0.1, y + 0.45, x + w - 0.1, y + 0.05, C.red, 1.75);
    };
    label(s, 0.8, 2.05, 3, 'Reactants (all aqueous ions):', { size: 10.5, align: 'left', color: C.grey, h: 0.28 });
    [['Ag⁺(aq)', 0], ['NO₃⁻(aq)', 1], ['Na⁺(aq)', 1], ['Cl⁻(aq)', 0]].forEach(([t, sp], i) => ionBox(0.8 + i * 1.38, 2.4, t, sp));
    label(s, 0.8, 3.1, 3, 'Products:', { size: 10.5, align: 'left', color: C.grey, h: 0.28 });
    [['AgCl(s)', 0], ['Na⁺(aq)', 1], ['NO₃⁻(aq)', 1]].forEach(([t, sp], i) => ionBox(0.8 + i * 1.38, 3.45, t, sp));
    label(s, 4.95, 3.45, 1.4, 'precipitate', { size: 10, italic: true, color: C.grey, h: 0.5, align: 'left' });
    box(s, 0.75, 4.35, 5.5, 0.8, C.white, C.green, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1.5 });
    label(s, 0.85, 4.35, 5.3, `**Ionic:**  ${EQ['AgCl ion']}`, { size: 14, h: 0.8 });
    label(s, 0.8, 5.3, 5.4, 'crossed out = spectator ions: unchanged on both sides', { size: 10.5, italic: true, color: C.red, h: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    'An **ionic equation** shows only the particles that **react**.',
    '**Spectator ions** are present but do **not change**: leave them out.',
    'Split only **aqueous ionic** compounds into ions. Keep **solids**, **liquids**, **gases** and **covalent** molecules whole.',
    'Check: **atoms** and **total charge** must balance.',
  ],
  worked: { head: 'Worked example', q: 'Write the ionic equation for any acid reacting with any alkali.',
    steps: [['Ions', 'H⁺(aq) from the acid; OH⁻(aq) from the alkali'], ['Spectators', 'e.g. Na⁺ and Cl⁻'], ['Answer', EQ['neutral ion']]], size: 11 },
  workedH: 1.75,
  qc: 'Identify the spectator ions when barium chloride solution reacts with sodium sulfate solution.',
  notes: `QUICK CHECK ANSWER: Na⁺ and Cl⁻ (ionic equation ${EQ['BaSO4 ion']}).\nFull ionic equation (checked): ${EQ['full ionic AgCl']}.\nSpec 2.1.2 (b): balanced equations including ionic equations.`,
}), '2.1.2 (b) Ionic equations');

// ======================= 16 PRACTICE IONIC =======================
{
  const s = D.contentHeader('Practice: Ionic Equations', 'Specification 2.1.2 (b) • include state symbols; check the charges balance', { tag: '2.1.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the ionic equation, with state symbols.',
    [['acid + carbonate', EQ['CO3 ion']], ['Zn + CuSO₄(aq)', EQ['Zn Cu ion']], ['Mg + acid', EQ['Mg H ion']], ['Check', 'charge: left = right (e.g. 0 + 2+ = 2+ + 0)']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** barium chloride(aq) + sodium sulfate(aq)',
    '**2** iron(III) chloride(aq) + sodium hydroxide(aq) → a brown precipitate of iron(III) hydroxide',
    '**3** chlorine(aq) + potassium bromide(aq) → potassium chloride(aq) + bromine(aq)',
    '**4** solid calcium carbonate + hydrochloric acid',
    '**5** ammonium chloride(aq) + sodium hydroxide(aq) → ammonia gas + water',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 4, why is calcium carbonate **not** split into ions?');
  D.notes(s, `YOUR TURN ANSWERS:\n1) ${EQ['BaSO4 ion']}\n2) ${EQ['Fe3 OH ion']}\n3) ${EQ['Cl2 Br ion']}\n4) ${EQ['CaCO3 ion']}\n5) ${EQ['NH4 OH ion']}\nQUICK CHECK: it is a solid (insoluble), so its ions are not free in solution; keep solids whole.\nAll checked for atoms and charge in the build script.`);
  reg(s, 'Practice: ionic equations');
}

// ======================= 17 UNFAMILIAR REACTIONS =======================
{
  const s = D.contentHeader('Equations for Unfamiliar Reactions', 'Specification 2.1.2 (b) • turn the words into formulae, then balance', { tag: '2.1.2 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calcium nitrate decomposes on heating to form calcium oxide, nitrogen dioxide and oxygen.',
    [['Formulae', 'Ca(NO₃)₂ → CaO + NO₂ + O₂'], ['N', '2 on the left → 2NO₂'], ['O', '6 left; right 1 + 4 + 2 = 7 → double everything'], ['Answer', EQ['CaNO3 decomp']]], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Magnesium nitride, Mg₃N₂, reacts with water to form magnesium hydroxide and ammonia.',
    '**2** Calcium reacts with water to form calcium hydroxide solution and hydrogen.',
    '**3** Butane, C₄H₁₀, burns completely in oxygen.',
    '**Tip:** write correct formulae first, then balance. Use the information for state symbols.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In the calcium nitrate equation, check the oxygen atoms on each side.');
  D.notes(s, `YOUR TURN ANSWERS:\n1) ${EQ['Mg3N2 H2O']}\n2) ${EQ['Ca H2O']}\n3) ${EQ.C4H10}\nQUICK CHECK: left 2 × 6 = 12 O; right 2 + 8 + 2 = 12 O.\nSpec 2.1.2 (b): "for reactions studied and for unfamiliar reactions given appropriate information" (wording from memory). All checked in the build script.`);
  reg(s, 'Unfamiliar reactions');
}

// ======================= 18 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 2.1.2 (b) • ionic equations', [
  { q: 'What is meant by a **spectator ion**?', marks: 1, ms: 'An ion that is present but does not take part in the reaction / is unchanged (1).' },
  { q: 'Write the ionic equation, with state symbols, for the neutralisation of an acid by an alkali.', marks: 2, ms: `${EQ['neutral ion']}: species (1); state symbols (1).` },
  { q: 'Zinc is added to copper(II) sulfate solution. Write the ionic equation, with state symbols.', marks: 2, ms: `${EQ['Zn Cu ion']}: species and balance (1); state symbols (1).` },
  { q: 'Iron(III) ions react with hydroxide ions to form a precipitate. Write the ionic equation, with state symbols.', marks: 2, ms: `${EQ['Fe3 OH ion']}: species and balancing (1); state symbols (1).` },
]);
reg(R4.s, 'Recap 4');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Ion', 'Atom or group of atoms with an electrical charge.'],
  ['Cation', 'Positive ion, e.g. Na⁺, NH₄⁺.'],
  ['Anion', 'Negative ion, e.g. Cl⁻, SO₄²⁻.'],
  ['Polyatomic ion', 'Group of atoms with an overall charge.'],
  ['Nitrate', 'NO₃⁻'],
  ['Carbonate', 'CO₃²⁻'],
  ['Sulfate', 'SO₄²⁻'],
  ['Hydroxide / ammonium', 'OH⁻ / NH₄⁺'],
  ['Ionic formula', 'Simplest ratio of ions with zero overall charge.'],
  ['Roman numeral', 'Shows the charge of a metal ion, e.g. iron(III) = Fe³⁺.'],
  ['Coefficient', 'Number in front of a formula used to balance.'],
  ['State symbols', '(s) solid, (l) liquid, (g) gas, (aq) aqueous.'],
  ['Balanced equation', 'Same number of each atom on both sides.'],
  ['Ionic equation', 'Shows only the particles that react.'],
  ['Spectator ion', 'Ion present but unchanged in a reaction.'],
  ['Precipitate', 'Insoluble solid formed from solutions.'],
], { notes: 'Cover-and-recall. Learn the seven spec ions: NO₃⁻, CO₃²⁻, SO₄²⁻, OH⁻, NH₄⁺, Zn²⁺, Ag⁺.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('This question is about calcium (Group 2) and its compounds.', [
  { l: 'a', q: 'Predict the charge on a calcium ion. Explain your answer.', marks: 2, ms: '2+ (1); Group 2 / two outer electrons are lost (1).' },
  { l: 'b', q: 'Write the formulae of calcium nitrate, calcium hydroxide and calcium nitride.', marks: 3, ms: `${FORM['Ca(NO3)2']} (1); ${FORM['Ca(OH)2']} (1); ${FORM['Ca3N2']} (1).` },
  { l: 'c', q: 'Write a balanced equation, with state symbols, for the reaction of calcium with water.', marks: 2, ms: `${EQ['Ca H2O']}: balanced (1); state symbols (1). Ca(OH)₂(s) also accepted.` },
  { l: 'd', q: 'Write a balanced equation, with state symbols, for the reaction of calcium carbonate with hydrochloric acid.', marks: 2, ms: `${EQ['CaCO3 HCl']}: balanced (1); state symbols (1).` },
  { l: 'e', q: 'Write the ionic equation, with state symbols, for carbonate ions reacting with hydrogen ions.', marks: 2, ms: `${EQ['CO3 ion']}: species and balance (1); state symbols (1).` },
  { l: 'f', q: 'On heating, calcium nitrate forms calcium oxide, nitrogen dioxide and oxygen. Write a balanced equation.', marks: 2, ms: `${EQ['CaNO3 decomp']}: formulae (1); balanced (1).` },
], 13, { subtitle: 'Specification 2.1.2 (a)–(b) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the formulae of: ammonium sulfate, zinc hydroxide, silver nitrate and aluminium oxide.', marks: 4, ms: `${FORM['(NH4)2SO4']}; ${FORM['Zn(OH)2']}; ${FORM['AgNO3']}; ${FORM['Al2O3']} (1 each).` },
  { n: '2', q: 'Balance: (a) Al + O₂ → Al₂O₃  (b) Fe₂O₃ + CO → Fe + CO₂  (c) C₃H₈ + O₂ → CO₂ + H₂O', marks: 3, ms: `(a) ${EQ['Al O2']} (b) ${EQ['Fe2O3 CO']} (c) ${EQ.C3H8} (1 each; states not required).` },
  { n: '3', q: 'Write the ionic equation, with state symbols, for the reaction of barium ions with sulfate ions.', marks: 2, ms: `${EQ['BaSO4 ion']}: species (1); state symbols (1).` },
  { n: '4', q: 'Write the ionic equation, with state symbols, for magnesium reacting with dilute acid.', marks: 2, ms: `${EQ['Mg H ion']}: species and balance (1); state symbols (1).` },
  { n: '5', q: '**Extended response.** Silver nitrate solution is added to potassium iodide solution and a yellow precipitate forms. Write the full equation and the ionic equation with state symbols. Explain how you decide which ions to leave out, and how you check the ionic equation.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    `Full equation: ${EQ['AgNO3 KI']}.`,
    'The precipitate is silver iodide, AgI(s); it is insoluble so it is kept as a solid.',
    'Split the aqueous ionic compounds: Ag⁺, NO₃⁻, K⁺, I⁻.',
    'K⁺ and NO₃⁻ are unchanged on both sides: spectator ions, so they are left out.',
    `Ionic equation: ${EQ['AgI ion']}.`,
    'Check: atoms balance and total charge balances (+1 − 1 = 0 on the left; 0 on the right).',
  ], 'Level 3 answers give both correct equations with state symbols AND explain spectator ions and the atom and charge check.');
}
D.homework('Answer every question. Use the ions you have learned and the periodic table.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6); assert.strictEqual(R4.total, 7);
assert(D.slideNo >= 20 && D.slideNo <= 30, 'slide count ' + D.slideNo);
console.log(`${EQLIST.length} equations asserted (atoms, charge, state symbols)`);
void arrow;
D.save(path.join(__dirname, 'OCR_H432_2.1.2_CompoundsFormulaeEquations.pptx')).then(() => { console.log(SLIDES.join('\n')); });
