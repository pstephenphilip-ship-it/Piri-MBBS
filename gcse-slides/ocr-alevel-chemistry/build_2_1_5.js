// build_2_1_5.js — OCR A Level Chemistry A (H432) 2.1.5 Redox.
// Oxidation numbers, Roman numerals, oxidation and reduction, metals with acids, interpreting redox equations.
// House style: ocr_alevel_template.js. Every oxidation number is calculated from the formula and charge.
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_5.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, parseF, fmtF, eq, EQ, EQLIST, draw } = require('./alevel_common');

const DECK = {
  code: '2.1.5',
  title: 'Redox',
  subtitle: 'Oxidation numbers, Roman numerals, oxidation and reduction, and metals with acids',
  specRange: '2.1.5 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Oxidation number', 'Roman numerals', 'OIL RIG', 'Oxidising agent', 'Reducing agent', 'Metals + acids'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sgn = v => (v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0');

// ======================= OXIDATION NUMBERS =======================
// default oxidation numbers used when an element is not the unknown
const DEF = { H: 1, O: -2, F: -1, Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Ba: 2, Al: 3, Zn: 2 };
// ox(formula, element, overrides): oxidation number of `element` in `formula` (formula may carry a charge, e.g. 'MnO4^-')
function ox(f, el, over = {}) {
  const p = parseF(f), atoms = p.atoms, known = Object.assign({}, DEF, over);
  if (Object.keys(atoms).length === 1) return p.charge / atoms[el];
  let rest = 0;
  for (const [e, n] of Object.entries(atoms)) if (e !== el) { assert(known[e] != null, `no default for ${e} in ${f}`); rest += known[e] * n; }
  const v = (p.charge - rest) / atoms[el];
  assert(Number.isInteger(v), `non-integer oxidation number for ${el} in ${f}`);
  return v;
}
const OX = (f, el, expect, over) => { const v = ox(f, el, over); calc(`ox ${el} in ${f}`, v, expect); return sgn(v); };

// worked examples and practice
OX('H2SO4', 'S', 6); OX('MnO4^-', 'Mn', 7); OX('Cr2O7^2-', 'Cr', 6); OX('NH4^+', 'N', -3); OX('ClO3^-', 'Cl', 5);
OX('SO2', 'S', 4); OX('NO2', 'N', 4); OX('NaClO', 'Cl', 1); OX('Fe2O3', 'Fe', 3); OX('CO3^2-', 'C', 4);
OX('NH3', 'N', -3); OX('H2O2', 'O', -1, { O: undefined }); OX('NaH', 'H', -1, { H: undefined });
OX('HNO3', 'N', 5); OX('NO3^-', 'N', 5); OX('NO2^-', 'N', 3); OX('SO3^2-', 'S', 4); OX('SO4^2-', 'S', 6);
OX('MnO2', 'Mn', 4); OX('H3PO4', 'P', 5); OX('K2Cr2O7', 'Cr', 6); OX('Cu2O', 'Cu', 1); OX('CuO', 'Cu', 2);
OX('FeSO4', 'Fe', 2, { S: 6 }); OX('Fe2(SO4)3', 'Fe', 3, { S: 6 }); OX('KMnO4', 'Mn', 7); OX('Na2SO3', 'S', 4); OX('NaClO3', 'Cl', 5);
OX('NaNO2', 'N', 3); OX('S2O3^2-', 'S', 2); OX('VO2^+', 'V', 5); OX('HCl', 'Cl', -1); OX('MgCl2', 'Mg', 2, { Mg: undefined, Cl: -1 });
OX('AlCl3', 'Al', 3, { Al: undefined, Cl: -1 }); OX('Cl2', 'Cl', 0); OX('OF2', 'O', 2, { O: undefined }); OX('PCl5', 'P', 5, { Cl: -1 });
OX('ClO^-', 'Cl', 1); OX('IO3^-', 'I', 5); OX('N2O', 'N', 1);
// equations
eq('Mg HCl', [[1, 'Mg', 's'], [2, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]);
eq('Mg H ion', [[1, 'Mg', 's'], [2, 'H^+', 'aq']], [[1, 'Mg^2+', 'aq'], [1, 'H2', 'g']]);
eq('Al HCl', [[2, 'Al', 's'], [6, 'HCl', 'aq']], [[2, 'AlCl3', 'aq'], [3, 'H2', 'g']]);
eq('Al H ion', [[2, 'Al', 's'], [6, 'H^+', 'aq']], [[2, 'Al^3+', 'aq'], [3, 'H2', 'g']]);
eq('Zn H2SO4', [[1, 'Zn', 's'], [1, 'H2SO4', 'aq']], [[1, 'ZnSO4', 'aq'], [1, 'H2', 'g']]);
eq('Fe H2SO4', [[1, 'Fe', 's'], [1, 'H2SO4', 'aq']], [[1, 'FeSO4', 'aq'], [1, 'H2', 'g']]);
eq('Fe H ion', [[1, 'Fe', 's'], [2, 'H^+', 'aq']], [[1, 'Fe^2+', 'aq'], [1, 'H2', 'g']]);
eq('Mg H2SO4', [[1, 'Mg', 's'], [1, 'H2SO4', 'aq']], [[1, 'MgSO4', 'aq'], [1, 'H2', 'g']]);
eq('Zn HCl', [[1, 'Zn', 's'], [2, 'HCl', 'aq']], [[1, 'ZnCl2', 'aq'], [1, 'H2', 'g']]);
eq('Cl2 NaBr', [[1, 'Cl2', 'aq'], [2, 'NaBr', 'aq']], [[2, 'NaCl', 'aq'], [1, 'Br2', 'aq']]);
eq('Cu HNO3', [[1, 'Cu', 's'], [4, 'HNO3', 'aq']], [[1, 'Cu(NO3)2', 'aq'], [2, 'NO2', 'g'], [2, 'H2O', 'l']]);
eq('Fe3 I', [[2, 'Fe^3+', 'aq'], [2, 'I^-', 'aq']], [[2, 'Fe^2+', 'aq'], [1, 'I2', 'aq']]);
eq('KMnO4 HCl', [[2, 'KMnO4', 's'], [16, 'HCl', 'aq']], [[2, 'KCl', 'aq'], [2, 'MnCl2', 'aq'], [5, 'Cl2', 'g'], [8, 'H2O', 'l']]);
eq('SO2 H2S', [[1, 'SO2', 'g'], [2, 'H2S', 'g']], [[3, 'S', 's'], [2, 'H2O', 'l']]);
eq('NH3 O2', [[4, 'NH3', 'g'], [5, 'O2', 'g']], [[4, 'NO', 'g'], [6, 'H2O', 'g']]);
eq('Cl2 NaOH', [[1, 'Cl2', 'aq'], [2, 'NaOH', 'aq']], [[1, 'NaCl', 'aq'], [1, 'NaClO', 'aq'], [1, 'H2O', 'l']]);
eq('CuO H2', [[1, 'CuO', 's'], [1, 'H2', 'g']], [[1, 'Cu', 's'], [1, 'H2O', 'l']]);
eq('Mg half', [[1, 'Mg', 's']], [[1, 'Mg^2+', 'aq'], [2, 'e-']]);
eq('H half', [[2, 'H^+', 'aq'], [2, 'e-']], [[1, 'H2', 'g']]);
eq('Al half', [[1, 'Al', 's']], [[1, 'Al^3+', 'aq'], [3, 'e-']]);
// electron bookkeeping for the slides (changes x number of atoms)
calc('KMnO4 e gained', 2 * (7 - 2), 10); calc('KMnO4 e lost', 10 * (0 - -1), 10);
calc('Cu HNO3 e lost', 1 * (2 - 0), 2); calc('Cu HNO3 e gained', 2 * (5 - 4), 2);
calc('SO2 H2S gain', 1 * (4 - 0), 4); calc('SO2 H2S lose', 2 * (0 - -2), 4);
calc('NH3 O2 lose', 4 * (2 - -3), 20); calc('NH3 O2 gain', 10 * (0 - -2), 20);
calc('Al e lost', 2 * 3, 6); calc('Al H gained', 6 * 1, 6);
OX('NO', 'N', 2); OX('H2S', 'S', -2);

// ======================= local drawing =======================
function speciesRow(s, x0, y, items) {
  // items: [text, w, oxLabels[[dx, text, color]]]
  let x = x0;
  items.forEach(([t, w, oxs]) => {
    label(s, x, y, w, `**${t}**`, { size: 15, h: 0.45, color: C.ink });
    (oxs || []).forEach(([dx, tt, col]) => label(s, x + dx - 0.3, y - 0.42, 0.6, `**${tt}**`, { size: 11.5, h: 0.32, color: col || C.blue }));
    x += w;
  });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Redox',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in chemistry` },
    { icon: '±', text: 'Oxidation numbers are used again in 3.1 (halogens), 5.2.3 (electrode potentials) and 5.3 (transition elements)' },
    { icon: '✓', text: 'Every oxidation number in this deck is calculated from the formula and charge' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 2.1.5 Redox. (a) rules for assigning and calculating oxidation numbers in elements, compounds and ions; (b) writing formulae and names using oxidation numbers (Roman numerals); (c) oxidation and reduction as electron transfer and change in oxidation number; (d) redox reactions of metals with acids to form salts, including full equations; (e) interpreting redox equations and unfamiliar redox reactions. Wording from memory: see SPEC_2_1_5.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.5 (a)', text: 'Use the **rules** for oxidation numbers.' },
  { code: '2.1.5 (a)', text: 'Calculate oxidation numbers in **compounds** and **ions**.' },
  { code: '2.1.5 (b)', text: 'Use **Roman numerals** in names and write formulae from them.' },
  { code: '2.1.5 (c)', text: 'Define **oxidation** and **reduction** by electrons and by oxidation number.' },
  { code: '2.1.5 (c)', text: 'Identify **oxidising** and **reducing agents**.' },
  { code: '2.1.5 (d)', text: 'Write **full and ionic equations** for metals with acids and explain the redox.' },
  { code: '2.1.5 (e)', text: 'Interpret **unfamiliar** redox equations using oxidation numbers.' },
  { code: 'Stretch', text: 'Spot **disproportionation**: one element both oxidised and reduced.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.5 (a)–(e), wording from memory. Half-equations are developed further in 5.2.3. Disproportionation is named in 3.1.3 (halogens).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.5', [
  'Always write the **sign** before the number: +3, not 3+.',
  'Oxidation numbers are for **one atom** of the element.',
  'Explain redox by **both** electrons and oxidation numbers when asked.',
  'Used again in **3.1.3**, **5.2.3** and **5.3**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'GCSE • redox', q: 'What does **OIL RIG** stand for?' },
  { from: '2.1.2 • ions', q: 'What is the charge on an **aluminium** ion and a **sulfide** ion?' },
  { from: '2.1.2 • ions', q: 'Write the formula of the **sulfate** ion.' },
  { from: '2.1.4 • acids', q: 'Name the salt formed when **zinc** reacts with **sulfuric acid**.' },
  { from: 'GCSE • reactivity', q: 'Which gas is made when a metal reacts with dilute acid?' },
  { from: '2.1.2 • equations', q: 'Write the ionic equation for **Mg** reacting with **H⁺** ions.' },
], { subtitle: 'Recall from 2.1.2, 2.1.4 and GCSE • 6 minutes • no notes', notes: `ANSWERS\n1. Oxidation Is Loss (of electrons), Reduction Is Gain.\n2. Al³⁺, S²⁻.\n3. SO₄²⁻.\n4. Zinc sulfate.\n5. Hydrogen.\n6. ${EQ['Mg H ion']}.` }), 'Retrieval starter');

// ======================= 5 RULES =======================
reg(D.contentSlide({
  title: 'Rules for Oxidation Numbers',
  subtitle: 'Specification 2.1.5 (a)',
  tag: '2.1.5 (a)', caption: 'apply the rules in order; the element you are finding comes last',
  draw: (s, p) => {
    const cards = [['Element', 'always **0**: Mg, O₂, Cl₂, S₈'], ['Simple ion', '= the **charge**: Al³⁺ is **+3**'], ['Compound', 'oxidation numbers add up to **0**'], ['Polyatomic ion', 'add up to the **ion charge**'], ['Oxygen', '**−2** (peroxides **−1**; OF₂ **+2**)'], ['Hydrogen', '**+1** (metal hydrides **−1**, e.g. NaH)'], ['Fluorine', 'always **−1**'], ['Groups 1 and 2', '**+1** and **+2** in compounds']];
    cards.forEach(([h, t], i) => {
      const x = 0.75 + (i % 2) * 2.8, y = 1.5 + Math.floor(i / 2) * 1.05;
      box(s, x, y, 2.65, 0.92, i % 2 ? C.white : C.cardBlue, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, x + 0.1, y + 0.05, 2.45, `**${h}**`, { size: 11.5, h: 0.3, align: 'left', color: C.blue });
      label(s, x + 0.1, y + 0.36, 2.45, t, { size: 10.5, h: 0.5, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    'An **oxidation number** shows how many electrons an atom has lost (+) or gained (−) compared with the element.',
    'Write the **sign first**: **+3**, not 3+ (that is a charge).',
    'Chlorine is usually **−1**, but **positive** when bonded to O or F (e.g. ClO⁻: +1).',
    'Many elements (S, N, Cl, Mn, Cr, Fe) have **variable** oxidation numbers.',
  ],
  worked: { head: 'Exceptions', q: 'Find the oxidation number of the unusual element.',
    steps: [['H₂O₂', `O is ${sgn(ox('H2O2', 'O'))} (peroxide)`], ['NaH', `H is ${sgn(ox('NaH', 'H', { H: undefined }))} (metal hydride)`], ['OF₂', `O is ${sgn(ox('OF2', 'O', { O: undefined }))}`]], size: 11 },
  workedH: 1.75,
  qc: 'Give the oxidation number of chlorine in Cl₂ and in HCl.',
  notes: 'QUICK CHECK ANSWER: 0 and −1.\nSpec 2.1.5 (a): rules for assigning and calculating oxidation numbers for atoms in elements, compounds and ions. Exceptions computed in the build script.',
}), '2.1.5 (a) Rules');

// ======================= 6 CALCULATING =======================
reg(D.contentSlide({
  title: 'Calculating Oxidation Numbers',
  subtitle: 'Specification 2.1.5 (a)',
  tag: '2.1.5 (a)', caption: 'let the unknown be x; the total must equal the overall charge',
  draw: (s, p) => {
    const ex = [['MnO₄⁻', 'x + 4(−2) = −1', `Mn = ${OX('MnO4^-', 'Mn', 7)}`], ['Cr₂O₇²⁻', '2x + 7(−2) = −2', `Cr = ${OX('Cr2O7^2-', 'Cr', 6)}`], ['NH₄⁺', 'x + 4(+1) = +1', `N = ${OX('NH4^+', 'N', -3)}`], ['ClO₃⁻', 'x + 3(−2) = −1', `Cl = ${OX('ClO3^-', 'Cl', 5)}`]];
    ex.forEach(([f, w, a], i) => {
      const y = 1.5 + i * 1.0;
      box(s, 0.75, y, 1.35, 0.82, 'DCD0F1', C.blue, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 }); label(s, 0.75, y, 1.35, `**${f}**`, { size: 14, h: 0.82, color: C.ink });
      label(s, 2.25, y, 2.35, w, { size: 13, h: 0.82, align: 'left' });
      box(s, 4.65, y + 0.12, 1.6, 0.58, C.white, C.green, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1.5 }); label(s, 4.65, y + 0.12, 1.6, `**${a}**`, { size: 13, h: 0.58, color: C.green });
    });
  },
  head: 'Method',
  lines: [
    '**1** Write the **known** oxidation numbers (O −2, H +1, group 1 +1 …).',
    '**2** Multiply each by the **number of atoms**.',
    '**3** Set the total equal to the **overall charge** (0 for a compound).',
    '**4** Solve for x; give the oxidation number **per atom**.',
  ],
  worked: { head: 'Worked example', q: 'Find the oxidation number of S in H₂SO₄.',
    steps: [['Known', 'H +1 (×2); O −2 (×4)'], ['Equation', '2(+1) + x + 4(−2) = 0'], ['Answer', `x = ${OX('H2SO4', 'S', 6)}`]], size: 11 },
  workedH: 1.75,
  qc: 'Find the oxidation number of carbon in the carbonate ion, CO₃²⁻.',
  notes: `QUICK CHECK ANSWER: ${sgn(ox('CO3^2-', 'C'))}.\nAll oxidation numbers calculated from the formula and charge by the build script.`,
}), '2.1.5 (a) Calculating');

// ======================= 7 PRACTICE OX =======================
{
  const s = D.contentHeader('Practice: Oxidation Numbers', 'Specification 2.1.5 (a) • the element in bold', { tag: '2.1.5 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '',
    [['**S** in SO₂', `x + 2(−2) = 0 → **${sgn(ox('SO2', 'S'))}**`], ['**N** in NO₂⁻', `x + 2(−2) = −1 → **${sgn(ox('NO2^-', 'N'))}**`], ['**Fe** in Fe₂O₃', `2x + 3(−2) = 0 → **${sgn(ox('Fe2O3', 'Fe'))}**`], ['**Cl** in NaClO', `+1 + x − 2 = 0 → **${sgn(ox('NaClO', 'Cl'))}**`]], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** **N** in HNO₃',
    '**2** **Mn** in MnO₂',
    '**3** **P** in H₃PO₄',
    '**4** **S** in S₂O₃²⁻',
    '**5** **Cr** in K₂Cr₂O₇',
    '**6** **V** in VO₂⁺',
    '**7** **I** in IO₃⁻',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Sulfur in S₂O₃²⁻ has the oxidation number +2. Is that possible? Explain.');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${sgn(ox('HNO3', 'N'))} 2) ${sgn(ox('MnO2', 'Mn'))} 3) ${sgn(ox('H3PO4', 'P'))} 4) ${sgn(ox('S2O3^2-', 'S'))} 5) ${sgn(ox('K2Cr2O7', 'Cr'))} 6) ${sgn(ox('VO2^+', 'V'))} 7) ${sgn(ox('IO3^-', 'I'))}.\nQUICK CHECK: yes: it is the average for the two S atoms (the S atoms are actually in different environments); oxidation numbers can be averages.\nAll calculated in the build script.`);
  reg(s, 'Practice: oxidation numbers');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.5 (a) • oxidation numbers', [
  { q: 'Give the oxidation number of sulfur in the sulfate ion, SO₄²⁻.', marks: 1, ms: `${sgn(ox('SO4^2-', 'S'))} (1).` },
  { q: 'Give the oxidation number of nitrogen in the ammonium ion, NH₄⁺.', marks: 1, ms: `${sgn(ox('NH4^+', 'N'))} (1).` },
  { q: 'Give the oxidation number of chromium in K₂Cr₂O₇.', marks: 1, ms: `${sgn(ox('K2Cr2O7', 'Cr'))} (1).` },
  { q: 'Give the oxidation number of hydrogen in sodium hydride, NaH, and explain your answer.', marks: 2, ms: '−1 (1); Na is always +1 in compounds, and the total must be 0 / H is bonded to a metal (1).' },
  { q: 'Give the oxidation number of oxygen in hydrogen peroxide, H₂O₂.', marks: 1, ms: '−1 (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 ROMAN NUMERALS =======================
reg(D.contentSlide({
  title: 'Roman Numerals in Names',
  subtitle: 'Specification 2.1.5 (b)',
  tag: '2.1.5 (b)', caption: 'the numeral is the oxidation number of the element just before it',
  draw: (s, p) => {
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['iron(II) sulfate', 'FeSO₄', OX('FeSO4', 'Fe', 2, { S: 6 })], ['iron(III) chloride', 'FeCl₃', '+3'], ['copper(I) oxide', 'Cu₂O', OX('Cu2O', 'Cu', 1)], ['manganate(VII)', 'MnO₄⁻', OX('MnO4^-', 'Mn', 7)], ['chlorate(I)', 'ClO⁻', OX('ClO^-', 'Cl', 1)], ['chlorate(V)', 'ClO₃⁻', OX('ClO3^-', 'Cl', 5)], ['sulfate(IV)', 'SO₃²⁻', OX('SO3^2-', 'S', 4)], ['nitrate(III)', 'NO₂⁻', OX('NO2^-', 'N', 3)]];
    s.addTable([[HDR('Name'), HDR('Formula'), HDR('Oxidation no.')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 1, align: j ? 'center' : 'left', color: j === 2 ? C.blue : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 1.55, w: 5.5, colW: [2.4, 1.5, 1.6], rowH: 0.42, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Roman numerals show the **oxidation number** where an element can have **more than one**.',
    'Metals: **iron(II)** = Fe²⁺, **iron(III)** = Fe³⁺.',
    'Oxyanions: the numeral belongs to the **central atom**: sulfate(**VI**) is SO₄²⁻ (S +6); sulfate(**IV**) is SO₃²⁻ (S +4).',
    'Just “sulfate” and “nitrate” mean the **highest** common states: SO₄²⁻ and NO₃⁻.',
  ],
  worked: { head: 'Worked example', q: 'Name KMnO₄ and NaClO₃.',
    steps: [['KMnO₄', `Mn ${sgn(ox('KMnO4', 'Mn'))} → potassium manganate(VII)`], ['NaClO₃', `Cl ${sgn(ox('NaClO3', 'Cl'))} → sodium chlorate(V)`], ['Answer', 'numeral = oxidation number of Mn / Cl']], size: 11 },
  workedH: 1.75,
  qc: 'Write the formula of **potassium chlorate(I)**.',
  notes: 'QUICK CHECK ANSWER: KClO.\nSpec 2.1.5 (b): use of a Roman numeral to indicate the magnitude of the oxidation number of an element. All values calculated in the build script.',
}), '2.1.5 (b) Roman numerals');

// ======================= 10 OXIDATION AND REDUCTION =======================
reg(D.contentSlide({
  title: 'Oxidation and Reduction',
  subtitle: 'Specification 2.1.5 (c)',
  tag: '2.1.5 (c)', caption: 'oxidation numbers of nitrogen: up = oxidation, down = reduction',
  draw: (s, p) => {
    const x = 2.2, top = 1.6, bot = 5.5, val = v => bot - (v + 3) / 8 * (bot - top);
    line(s, x, top - 0.05, x, bot + 0.05, C.ink, 2);
    for (let v = -3; v <= 5; v++) { line(s, x - 0.1, val(v), x + 0.1, val(v), C.ink, 1.25); label(s, x - 0.75, val(v) - 0.14, 0.55, sgn(v), { size: 11, bold: true, h: 0.28, align: 'right' }); }
    [['NH₃', -3], ['N₂', 0], ['N₂O', 1], ['NO', 2], ['NO₂⁻', 3], ['NO₂', 4], ['HNO₃, NO₃⁻', 5]].forEach(([f, v]) => label(s, x + 0.2, val(v) - 0.15, 1.6, `**${f}**`, { size: 11.5, align: 'left', h: 0.3, color: C.ink }));
    arrow(s, 4.3, val(-2), 4.3, val(4), C.red, 3); label(s, 4.45, val(1.6), 1.8, '**oxidation**\nloss of e⁻', { size: 11, align: 'left', color: C.red, h: 0.55 });
    arrow(s, 5.65, val(4), 5.65, val(-2), C.blue, 3); label(s, 4.45, val(-1.2), 1.15, '**reduction**\ngain of e⁻', { size: 11, align: 'right', color: C.blue, h: 0.55 });
  },
  head: 'Key ideas',
  lines: [
    '**Oxidation:** **loss of electrons**; oxidation number **increases**.',
    '**Reduction:** **gain of electrons**; oxidation number **decreases**.',
    '**Redox:** oxidation and reduction happen **together**: electrons lost = electrons gained.',
    '**Oxidising agent:** accepts electrons, so it is **reduced**. **Reducing agent:** donates electrons, so it is **oxidised**.',
  ],
  worked: { head: 'Half-equations', q: 'Show electron transfer for Mg + 2H⁺.',
    steps: [['Oxidation', EQ['Mg half']], ['Reduction', EQ['H half']], ['Answer', 'Mg is the reducing agent; H⁺ is the oxidising agent']], size: 11 },
  workedH: 1.75,
  qc: 'Nitrogen changes from **+5** to **+4**. Is it oxidised or reduced? How many electrons per N atom?',
  notes: 'QUICK CHECK ANSWER: reduced; gains 1 electron per N atom.\nSpec 2.1.5 (c): oxidation and reduction in terms of electron transfer and changes in oxidation number. Nitrogen values on the ladder calculated in the build script.',
}), '2.1.5 (c) Oxidation and reduction');
OX('N2O', 'N', 1); calc('N2 0', ox('N2', 'N'), 0);

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.5 (b)–(c) • names and definitions', [
  { q: 'Name Cu₂O, using a Roman numeral.', marks: 1, ms: 'Copper(I) oxide (1).' },
  { q: 'Write the formula of potassium chlorate(V).', marks: 1, ms: 'KClO₃ (1).' },
  { q: 'Define **oxidation** in terms of electrons **and** in terms of oxidation number.', marks: 2, ms: 'Loss of electrons (1); increase in oxidation number (1).' },
  { q: 'What is an **oxidising agent**?', marks: 1, ms: 'A species that accepts electrons / is reduced (and oxidises another species) (1).' },
  { q: 'Name NaNO₂, using a Roman numeral.', marks: 1, ms: 'Sodium nitrate(III) (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 12 METALS + ACIDS =======================
reg(D.contentSlide({
  title: 'Metals with Acids: a Redox Reaction',
  subtitle: 'Specification 2.1.5 (d)',
  tag: '2.1.5 (d)', caption: 'oxidation numbers written above each element',
  draw: (s, p) => {
    const y0 = 2.6, xMg = 0.85 + 0.37, xH = 0.85 + 0.75 + 0.45 + 0.62, xMg2 = 0.85 + 0.75 + 0.45 + 1.1 + 0.5 + 0.32, xH2 = 0.85 + 0.75 + 0.45 + 1.1 + 0.5 + 1.15 + 0.45 + 0.33;
    speciesRow(s, 0.85, y0, [['Mg', 0.75, [[0.37, '0', C.red]]], ['+', 0.45], ['2HCl', 1.1, [[0.62, '+1', C.blue], [0.92, '−1']]], ['→', 0.5], ['MgCl₂', 1.15, [[0.32, '+2', C.red], [0.75, '−1']]], ['+', 0.45], ['H₂', 0.65, [[0.33, '0', C.blue]]]]);
    line(s, xMg, 2.15, xMg, 1.95, C.red, 2); line(s, xMg, 1.95, xMg2, 1.95, C.red, 2); arrow(s, xMg2, 1.95, xMg2, 2.15, C.red, 2);
    label(s, 0.85, 1.5, 5.3, '**Mg: 0 → +2: oxidised** (loses 2e⁻)', { size: 11, color: C.red, h: 0.35 });
    line(s, xH, 3.1, xH, 3.4, C.blue, 2); line(s, xH, 3.4, xH2, 3.4, C.blue, 2); arrow(s, xH2, 3.4, xH2, 3.1, C.blue, 2);
    label(s, 0.85, 3.5, 5.3, '**H: +1 → 0: reduced** (gains e⁻)', { size: 11, color: C.blue, h: 0.35 });
    box(s, 0.75, 4.35, 5.5, 1.3, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.4, 5.3, `Ionic: **${EQ['Mg H ion']}**`, { size: 12, h: 0.4 });
    label(s, 0.85, 4.85, 5.3, 'Cl⁻ is a **spectator ion**: its oxidation number stays −1.', { size: 11, h: 0.4 });
  },
  head: 'Key ideas',
  lines: [
    '**metal + acid → salt + hydrogen** is a **redox** reaction (unlike neutralisation).',
    'The **metal** is **oxidised** (loses electrons, forms a positive ion).',
    'The **H⁺ ions** are **reduced** to H₂ gas.',
    'Typical metals: Mg, Al, Zn, Fe with dilute HCl or H₂SO₄.',
  ],
  worked: { head: 'Worked example', q: 'Write the full and ionic equations for aluminium with hydrochloric acid.',
    steps: [['Full', EQ['Al HCl']], ['Ionic', EQ['Al H ion']], ['Electrons', '2 Al lose 6e⁻; 6 H⁺ gain 6e⁻']], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is acid + metal **redox** but acid + metal oxide **not**?',
  notes: 'QUICK CHECK ANSWER: with a metal, oxidation numbers change (metal 0 → positive; H +1 → 0); with a metal oxide, all oxidation numbers stay the same (it is a neutralisation).\nSpec 2.1.5 (d): redox reactions of metals with acids to form salts, including full equations. All equations checked.',
}), '2.1.5 (d) Metals + acids');

// ======================= 13 PRACTICE METALS + ACIDS =======================
{
  const s = D.contentHeader('Practice: Metals with Acids', 'Specification 2.1.5 (d) • full and ionic equations with state symbols', { tag: '2.1.5 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Zinc with dilute sulfuric acid.',
    [['Full', EQ['Zn H2SO4']], ['Oxidised', 'Zn: 0 → +2 (loses 2e⁻)'], ['Reduced', 'H: +1 → 0 (each H⁺ gains 1e⁻)'], ['Answer', 'Zn is the reducing agent; H⁺ is the oxidising agent']], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Iron with dilute sulfuric acid (iron(II) sulfate forms). Full and ionic equations.',
    '**2** Magnesium with dilute sulfuric acid. Full equation.',
    '**3** Zinc with hydrochloric acid. Full equation; identify the species oxidised.',
    '**4** Write the half-equation for aluminium atoms forming ions.',
  ], { size: 15, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In the reaction of iron with sulfuric acid, what is the oxidation number of **S** before and after?');
  D.notes(s, `YOUR TURN ANSWERS:\n1) ${EQ['Fe H2SO4']}; ionic ${EQ['Fe H ion']}\n2) ${EQ['Mg H2SO4']}\n3) ${EQ['Zn HCl']}; zinc is oxidised (0 → +2)\n4) ${EQ['Al half']}\nQUICK CHECK: +6 in both: sulfate is a spectator ion.\nAll equations checked.`);
  reg(s, 'Practice: metals + acids');
}

// ======================= 14 INTERPRETING REDOX =======================
reg(D.contentSlide({
  title: 'Interpreting Unfamiliar Redox Equations',
  subtitle: 'Specification 2.1.5 (e)',
  tag: '2.1.5 (e)', caption: 'copper with concentrated nitric acid',
  draw: (s, p) => {
    label(s, 0.8, 1.55, 5.4, `**${EQ['Cu HNO3']}**`, { size: 12, h: 0.4 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Cu', '0', `${sgn(2)} in Cu(NO₃)₂`, 'oxidised: loses 2e⁻'], ['N (2 of the 4)', `${OX('HNO3', 'N', 5)} in HNO₃`, `${OX('NO2', 'N', 4)} in NO₂`, 'reduced: each gains 1e⁻'], ['N (other 2)', '+5', '+5 in NO₃⁻', 'unchanged'], ['H, O', '+1, −2', '+1, −2', 'unchanged']];
    s.addTable([[HDR('Element'), HDR('Before'), HDR('After'), HDR('Change')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, color: j === 3 ? (c2.startsWith('oxid') ? C.red : c2.startsWith('red') ? C.blue : C.grey) : C.text, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 2.15, w: 5.5, colW: [1.25, 1.2, 1.4, 1.65], rowH: 0.48, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Electrons: Cu loses **2**; 2 N atoms gain **1 each** = **2**. Balanced.', { size: 11.5, h: 0.9 });
  },
  head: 'Method',
  lines: [
    '**1** Write the oxidation number of **every element** on both sides.',
    '**2** Find the elements whose oxidation number **changes**.',
    '**3** **Increase** = oxidised (reducing agent); **decrease** = reduced (oxidising agent).',
    '**4** Check: total electrons lost = total electrons gained.',
  ],
  worked: { head: 'Worked example', q: `Interpret: ${EQ['Fe3 I']}`,
    steps: [['Fe', '+3 → +2: reduced; Fe³⁺ is the oxidising agent'], ['I', '−1 → 0: oxidised; I⁻ is the reducing agent'], ['Electrons', '2 lost = 2 gained']], size: 10.5 },
  workedH: 1.75,
  qc: 'In the copper–nitric acid reaction, name the **oxidising agent**.',
  notes: 'QUICK CHECK ANSWER: nitric acid / HNO₃ (the N in it is reduced).\nSpec 2.1.5 (e): interpretation of redox equations and unfamiliar redox reactions, in terms of oxidation numbers and electron loss/gain. Electron totals checked in the build script.',
}), '2.1.5 (e) Interpreting redox');

// ======================= 15 PRACTICE UNFAMILIAR =======================
{
  const s = D.contentHeader('Practice: Unfamiliar Redox Reactions', 'Specification 2.1.5 (e) • identify what is oxidised, reduced and the agents', { tag: '2.1.5 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', EQ['KMnO4 HCl'],
    [['Mn', `${sgn(ox('KMnO4', 'Mn'))} → ${sgn(ox('MnCl2', 'Mn', { Mn: undefined, Cl: -1 }))}: reduced; KMnO₄ is the oxidising agent`], ['Cl', '−1 → 0 (in Cl₂): oxidised; HCl is the reducing agent'], ['Electrons', '2 Mn gain 2 × 5 = 10; 10 Cl lose 10 × 1 = 10'], ['Note', '6 of the 16 Cl stay at −1 (in KCl and MnCl₂)']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    `**1** ${EQ['SO2 H2S']}`,
    `**2** ${EQ['NH3 O2']}`,
    `**3** ${EQ['Cl2 NaBr']}`,
    `**4** ${EQ['Cl2 NaOH']}  (stretch: what is unusual?)`,
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 4, chlorine is both oxidised and reduced. What is this called?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) S in SO₂ +4 → 0 (reduced; SO₂ oxidising agent); S in H₂S −2 → 0 (oxidised; H₂S reducing agent); 4e⁻ = 2 × 2e⁻. 2) N −3 → +2 (oxidised; NH₃ reducing agent); O 0 → −2 (reduced; O₂ oxidising agent); 20e⁻ each way. 3) Cl 0 → −1 (reduced; Cl₂ oxidising agent); Br −1 → 0 (oxidised; Br⁻ reducing agent). 4) Cl 0 → −1 in NaCl (reduced) and 0 → +1 in NaClO (oxidised).\nQUICK CHECK: disproportionation (named fully in 3.1.3).\nAll oxidation numbers and electron totals checked in the build script.');
  reg(s, 'Practice: unfamiliar redox');
}
OX('MnCl2', 'Mn', 2, { Mn: undefined, Cl: -1 });

// ======================= 16 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.5 (d)–(e) • redox reactions', [
  { q: 'Write the equation, with state symbols, for zinc reacting with dilute sulfuric acid.', marks: 2, ms: `${EQ['Zn H2SO4']}: balanced (1); state symbols (1).` },
  { q: 'Use oxidation numbers to explain which species is oxidised and which is reduced when magnesium reacts with hydrochloric acid.', marks: 2, ms: 'Mg 0 → +2: oxidised (1); H +1 → 0: reduced (1).' },
  { q: `${EQ['Fe3 I']}. Identify the reducing agent and explain your answer.`, marks: 2, ms: 'I⁻ (1); it loses electrons / its oxidation number increases from −1 to 0 (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 17 KEY WORDS =======================
reg(D.keyWords([
  ['Oxidation number', 'Charge an atom would have if all bonds were ionic.'],
  ['Element', 'Oxidation number 0.'],
  ['Sum rule', 'Compound: total 0; ion: total = charge.'],
  ['Peroxide', 'O is −1, e.g. H₂O₂.'],
  ['Metal hydride', 'H is −1, e.g. NaH.'],
  ['Roman numeral', 'Shows the oxidation number, e.g. iron(III).'],
  ['Manganate(VII)', 'MnO₄⁻ (Mn +7).'],
  ['Chlorate(I) / (V)', 'ClO⁻ (Cl +1) / ClO₃⁻ (Cl +5).'],
  ['Oxidation', 'Loss of electrons; oxidation number increases.'],
  ['Reduction', 'Gain of electrons; oxidation number decreases.'],
  ['Redox', 'Oxidation and reduction together.'],
  ['Oxidising agent', 'Accepts electrons; is reduced.'],
  ['Reducing agent', 'Donates electrons; is oxidised.'],
  ['Half-equation', 'Shows the electrons lost or gained.'],
  ['Spectator ion', 'Oxidation number unchanged.'],
  ['Disproportionation', 'Same element oxidised and reduced.'],
], { notes: 'Cover-and-recall. Write oxidation numbers as +3, not 3+.' }), 'Summary: key words');

// ======================= 18 FULL QUESTION =======================
reg(D.fullQuestion('Chlorine forms compounds in several oxidation states.', [
  { l: 'a', q: 'Give the oxidation number of chlorine in Cl₂, HCl, NaClO and NaClO₃.', marks: 2, ms: `0, −1, ${sgn(ox('NaClO', 'Cl'))}, ${sgn(ox('NaClO3', 'Cl'))}: all four (2); two or three (1).` },
  { l: 'b', q: 'Name NaClO₃ using a Roman numeral.', marks: 1, ms: 'Sodium chlorate(V) (1).' },
  { l: 'c', q: `${EQ['Cl2 NaOH']}. Use oxidation numbers to explain why this is a redox reaction.`, marks: 3, ms: 'Cl 0 → −1 in NaCl: reduced (1); Cl 0 → +1 in NaClO: oxidised (1); the same element is both oxidised and reduced / disproportionation (1).' },
  { l: 'd', q: 'Write the equation, with state symbols, for aluminium reacting with dilute hydrochloric acid.', marks: 2, ms: `${EQ['Al HCl']}: balanced (1); state symbols (1).` },
  { l: 'e', q: 'In terms of electrons, explain which species is oxidised in (d).', marks: 2, ms: 'Aluminium / Al atoms (1); each loses 3 electrons to form Al³⁺ (1).' },
  { l: 'f', q: `${EQ['Cu HNO3']}. Give the change in the oxidation number of nitrogen and identify the oxidising agent.`, marks: 3, ms: '+5 (in HNO₃) (1); → +4 (in NO₂) (1); HNO₃ is the oxidising agent (1).' },
], 13, { subtitle: 'Specification 2.1.5 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 19–20 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give the oxidation number of: P in H₃PO₄; N in NO₃⁻; Mn in MnO₂; Fe in Fe₂O₃.', marks: 4, ms: `${sgn(ox('H3PO4', 'P'))}; ${sgn(ox('NO3^-', 'N'))}; ${sgn(ox('MnO2', 'Mn'))}; ${sgn(ox('Fe2O3', 'Fe'))} (1 each).` },
  { n: '2', q: 'Name, using Roman numerals: Fe₂(SO₄)₃, KMnO₄, Na₂SO₃.', marks: 3, ms: 'Iron(III) sulfate (1); potassium manganate(VII) (1); sodium sulfate(IV) (1).' },
  { n: '3', q: 'Write the full and ionic equations, with state symbols, for iron reacting with dilute sulfuric acid to form iron(II) sulfate.', marks: 2, ms: `${EQ['Fe H2SO4']} (1); ${EQ['Fe H ion']} (1).` },
  { n: '4', q: 'Define **reduction** in terms of electrons and in terms of oxidation number.', marks: 2, ms: 'Gain of electrons (1); decrease in oxidation number (1).' },
  { n: '5', q: `**Extended response.** ${EQ['KMnO4 HCl']}. Use oxidation numbers and electron transfer to explain the redox in this reaction. Identify the oxidising and reducing agents and show that electrons balance.`, marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Mn: +7 in KMnO₄ → +2 in MnCl₂: decrease, so Mn is reduced (gains 5 electrons per Mn).',
    'Cl: −1 in HCl → 0 in Cl₂: increase, so Cl is oxidised (loses 1 electron per Cl).',
    'KMnO₄ (MnO₄⁻) is the oxidising agent; HCl (Cl⁻) is the reducing agent.',
    'Electrons: 2 Mn × 5 = 10 gained; 10 Cl × 1 = 10 lost (5 Cl₂).',
    'Not all the Cl is oxidised: 6 Cl stay at −1 in KCl and MnCl₂.',
    'K, H and O do not change oxidation number.',
  ], 'Level 3 answers give correct oxidation numbers for Mn and Cl, link the changes to electron gain and loss, identify both agents AND show the electron balance.');
}
D.homework('Answer every question. Write oxidation numbers with the sign first.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 6); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 6);
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
console.log(`${EQLIST.length} equations asserted`);
void fmtF;
D.save(path.join(__dirname, 'OCR_H432_2.1.5_Redox.pptx')).then(() => { console.log(SLIDES.join('\n')); });
