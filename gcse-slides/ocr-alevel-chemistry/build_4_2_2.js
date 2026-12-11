// build_4_2_2.js — OCR A Level Chemistry A (H432) 4.2.2 Haloalkanes:
// polarity and classification; nucleophiles; hydrolysis with aqueous hydroxide (nucleophilic substitution mechanism);
// rates of hydrolysis and C–X bond enthalpy (AgNO₃/ethanol practical); ozone, CFCs and radical catalysis.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_2_2.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, molFormula, chain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.2.2',
  title: 'Haloalkanes',
  subtitle: 'Nucleophilic substitution, rates of hydrolysis, CFCs and the ozone layer',
  specRange: '4.2.2 (a)–(f)',
  paper: 'Papers 2 and 3',
  keywords: ['Haloalkane', 'Nucleophile', 'Hydrolysis', 'Bond enthalpy', 'CFC', 'Ozone'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits, skeletal, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');

// ======================= DATA (checked) =======================
const HAL = [['C–F', 467, 4.0, 'F'], ['C–Cl', 346, 3.0, 'Cl'], ['C–Br', 290, 2.8, 'Br'], ['C–I', 228, 2.5, 'I']];
for (let i = 1; i < HAL.length; i++) { assert(HAL[i][1] < HAL[i - 1][1]); assert(HAL[i][2] < HAL[i - 1][2]); }
// rate depends on bond enthalpy (weakest bond fastest), not polarity: fastest = C–I
const fastest = HAL.reduce((a, b) => (b[1] < a[1] ? b : a)); assert.strictEqual(fastest[0], 'C–I');
const RATE = [['1-chlorobutane', 'white', 'very slow (> 10 min)', 'F7F7F7'], ['1-bromobutane', 'cream', 'slower (a few minutes)', 'F3E5B5'], ['1-iodobutane', 'yellow', 'fastest (under a minute)', 'F2D64B']];
// molecules
const M = {};
const def = (k, m, f) => { assert.strictEqual(molFormula(m), f, k); M[k] = m; return m; };
def('1bb', chain(4, { subs: [[1, 'Br']] }), 'C4H9Br'); def('2bb', chain(4, { subs: [[2, 'Br']] }), 'C4H9Br');
def('2b2mp', { at: [['C', 0.9, 0.9], ['C', 0, 0.9], ['C', 1.8, 0.9], ['C', 0.9, 1.8], ['Br', 0.9, 0]], bd: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] }, 'C4H9Br');
def('butan1ol', chain(4, { subs: [[1, 'O']] }), 'C4H10O');
function classify(m, X) { const xi = m.at.findIndex(a => a[0] === X); const nb = i => m.bd.filter(b => b[0] === i || b[1] === i).map(b => (b[0] === i ? b[1] : b[0])); const c = nb(xi)[0]; const n = nb(c).filter(i => m.at[i][0] === 'C').length; return n <= 1 ? 'primary' : n === 2 ? 'secondary' : 'tertiary'; }
assert.strictEqual(classify(M['1bb'], 'Br'), 'primary'); assert.strictEqual(classify(M['2bb'], 'Br'), 'secondary'); assert.strictEqual(classify(M['2b2mp'], 'Br'), 'tertiary');
// equations
eq('hyd OH', [[1, 'C2H5Br', 'l'], [1, 'OH^-', 'aq']], [[1, 'C2H5OH', 'l'], [1, 'Br^-', 'aq']]);
eq('hyd NaOH', [[1, 'C4H9Br', 'l'], [1, 'NaOH', 'aq']], [[1, 'C4H9OH', 'l'], [1, 'NaBr', 'aq']]);
eq('hyd water', [[1, 'C4H9I', 'l'], [1, 'H2O', 'l']], [[1, 'C4H9OH', 'l'], [1, 'H^+', 'aq'], [1, 'I^-', 'aq']]);
eq('Ag I', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('Ag Br', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('hyd 2cp', [[1, 'C3H7Cl', 'l'], [1, 'NaOH', 'aq']], [[1, 'C3H7OH', 'l'], [1, 'NaCl', 'aq']]);
const R = (k, lhs, rhs, show) => { eq(k, lhs, rhs, { noStates: true }); EQ[k] = show; };
R('O2 split', [[1, 'O2']], [[2, 'O']], 'O₂ → 2O');
R('O3 form', [[1, 'O'], [1, 'O2']], [[1, 'O3']], 'O + O₂ → O₃');
R('O3 split', [[1, 'O3']], [[1, 'O2'], [1, 'O']], 'O₃ → O₂ + O');
R('CFC', [[1, 'CCl2F2']], [[1, 'CClF2'], [1, 'Cl']], 'CCl₂F₂ → •CClF₂ + Cl•');
R('CFC11', [[1, 'CCl3F']], [[1, 'CCl2F'], [1, 'Cl']], 'CCl₃F → •CCl₂F + Cl•');
R('Cl1', [[1, 'Cl'], [1, 'O3']], [[1, 'ClO'], [1, 'O2']], 'Cl• + O₃ → ClO• + O₂');
R('Cl2', [[1, 'ClO'], [1, 'O']], [[1, 'Cl'], [1, 'O2']], 'ClO• + O → Cl• + O₂');
R('overall', [[1, 'O3'], [1, 'O']], [[2, 'O2']], 'O₃ + O → 2O₂');
R('NO1', [[1, 'NO'], [1, 'O3']], [[1, 'NO2'], [1, 'O2']], 'NO• + O₃ → NO₂• + O₂');
R('NO2', [[1, 'NO2'], [1, 'O']], [[1, 'NO'], [1, 'O2']], 'NO₂• + O → NO• + O₂');
R('Br1', [[1, 'Br'], [1, 'O3']], [[1, 'BrO'], [1, 'O2']], 'Br• + O₃ → BrO• + O₂');
R('Br2', [[1, 'BrO'], [1, 'O']], [[1, 'Br'], [1, 'O2']], 'BrO• + O → Br• + O₂');
// the two catalytic steps add up to the overall equation (the radical is regenerated)
function sums(a, b) { const net = {}; const add = (side, k) => side.forEach(([n, f]) => { net[f] = (net[f] || 0) + k * n; }); [a, b].forEach(([l, r]) => { add(l, -1); add(r, 1); }); Object.keys(net).forEach(k => { if (!net[k]) delete net[k]; }); return net; }
assert.deepStrictEqual(sums([[[1, 'Cl'], [1, 'O3']], [[1, 'ClO'], [1, 'O2']]], [[[1, 'ClO'], [1, 'O']], [[1, 'Cl'], [1, 'O2']]]), { O3: -1, O2: 2, O: -1 });
assert.deepStrictEqual(sums([[[1, 'NO'], [1, 'O3']], [[1, 'NO2'], [1, 'O2']]], [[[1, 'NO2'], [1, 'O']], [[1, 'NO'], [1, 'O2']]]), { O3: -1, O2: 2, O: -1 });

// ======================= local drawing =======================
function frag(s, x0, y0, u, atoms, bonds, o = {}) {
  const P = atoms.map(([, gx, gy]) => [x0 + gx * u, y0 + gy * u]);
  const cut = t => (!t ? 0 : Math.min(0.24, 0.07 + 0.05 * t.replace(/[₀-₉⁺⁻δ:]/g, '').length));
  bonds.forEach(([i, j]) => { const [x1, y1] = P[i], [x2, y2] = P[j], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; line(s, x1 + ux * cut(atoms[i][0]), y1 + uy * cut(atoms[i][0]), x2 - ux * cut(atoms[j][0]), y2 - uy * cut(atoms[j][0]), C.ink, 1.75); });
  atoms.forEach(([t, , , col], i) => { if (t) label(s, P[i][0] - 0.35, P[i][1] - 0.14, 0.7, `**${t}**`, { size: o.size || 12, h: 0.28, color: col || (t.includes('Br') ? '8D3B1F' : t.includes('O') ? 'C62828' : C.ink) }); });
  return P;
}
const dl = (s, x, y, t, col) => label(s, x - 0.25, y - 0.12, 0.5, t, { size: 10, h: 0.24, color: col });
function lp(s, x, y) { ball(s, x - 0.045, y, 0.022, C.ink, C.ink); ball(s, x + 0.045, y, 0.022, C.ink, C.ink); }
// nucleophilic substitution: HO⁻ + CH₃CH₂Br
function snMech(s, X = 'Br', prod = 'ethanol') {
  const u = 0.55;
  const A = frag(s, 2.35, 2.9, u, [['C', 0, 0], ['H₃C', 0, -1.0], ['H', -0.7, 0.6], ['H', 0.7, 0.6], [X, 1.3, 0]], [[0, 1], [0, 2], [0, 3], [0, 4]]);
  dl(s, A[0][0] + 0.22, A[0][1] - 0.3, 'δ+', C.red); dl(s, A[4][0], A[4][1] - 0.35, 'δ−', C.blue);
  label(s, 0.7, A[0][1] - 0.14, 0.8, '**HO⁻**', { size: 13, h: 0.28, color: 'C62828' }); lp(s, 1.27, A[0][1] - 0.2);
  curly(s, 1.3, A[0][1] - 0.24, A[0][0] - 0.16, A[0][1] - 0.08, -0.3, C.red);
  curly(s, (A[0][0] + A[4][0]) / 2, A[0][1] + 0.04, A[4][0] + 0.05, A[4][1] + 0.18, 0.25, C.red);
  arrow(s, 3.95, 2.9, 4.55, 2.9, C.ink, 1.75);
  label(s, 4.6, 2.55, 1.7, `**CH₃CH₂OH**\n**+ ${X}⁻**`, { size: 12, h: 0.7, align: 'left' });
  label(s, 4.6, 3.3, 1.7, prod, { size: 10, h: 0.26, color: C.grey, align: 'left' });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Haloalkanes',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'X', text: 'Nucleophilic substitution, rates of hydrolysis, CFCs and ozone depletion' },
    { icon: '✓', text: 'Every equation is balanced and the ozone cycles are checked to regenerate the radical' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.2.2 Haloalkanes: (a) hydrolysis by aqueous alkali / water; (b) nucleophile as an electron-pair donor; (c) nucleophilic substitution mechanism for hydrolysis of primary haloalkanes with OH⁻; (d) rates of hydrolysis explained by C–X bond enthalpy (AgNO₃/ethanol practical); (e) ozone layer, CFCs and the production of halogen radicals by UV; (f) catalysed breakdown of ozone by Cl• and other radicals (e.g. NO•). Letters from memory: see SPEC_4_2_2.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.2.2', text: 'Explain the **polarity** of the C–X bond and **classify** haloalkanes.' },
  { code: '4.2.2 (b)', text: 'Define a **nucleophile** and give examples.' },
  { code: '4.2.2 (a)', text: 'Describe **hydrolysis** with aqueous hydroxide.' },
  { code: '4.2.2 (c)', text: 'Draw the **nucleophilic substitution** mechanism with curly arrows.' },
  { code: '4.2.2 (d)', text: 'Explain hydrolysis **rates** using **C–X bond enthalpy**.' },
  { code: '4.2.2 (d)', text: 'Describe the **AgNO₃ / ethanol** experiment to compare rates.' },
  { code: '4.2.2 (e)', text: 'Explain how **CFCs** release **Cl•** radicals in the stratosphere.' },
  { code: '4.2.2 (f)', text: 'Write equations for the **catalytic breakdown** of ozone by Cl• and NO•.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.2.2 (a)–(f), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.2.2', [
  'Haloalkanes are made from **alkanes** (4.1.2), **alkenes** (4.1.3) or **alcohols** (4.2.1).',
  'Hydrolysis turns them into **alcohols**: a key step in synthesis (4.2.3).',
  'Uses **bond enthalpy** (3.2.1), **radicals** (4.1.2) and the **halide test** (3.1.3).',
  'Exam errors: arrow from O (not the **lone pair**); explaining rates by **polarity**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.1 • fission', q: 'What is **heterolytic fission**?' },
  { from: '4.1.3 B • electrophile', q: 'Define an **electrophile**.' },
  { from: '3.1.3 • halides', q: 'Give the colours of AgCl, AgBr and AgI.' },
  { from: '3.2.1 B • bonds', q: 'Is a **high** bond enthalpy a strong or a weak bond?' },
  { from: '4.1.2 • radicals', q: 'Write the initiation step for Cl₂ in UV light.' },
  { from: 'GCSE • atmosphere', q: 'Why is the **ozone layer** important?' },
], { subtitle: 'Recall from 3.1.3, 3.2.1, 4.1.1–4.1.3 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. A bond breaks with one atom taking both electrons, forming ions.\n2. An electron-pair acceptor.\n3. White, cream, yellow.\n4. Strong.\n5. Cl₂ → 2Cl•.\n6. It absorbs harmful UV radiation from the Sun.' }), 'Retrieval starter');

// ======================= 5 HALOALKANES =======================
reg(D.contentSlide({
  title: 'Haloalkanes: Structure and Polarity',
  subtitle: 'Specification 4.2.2',
  tag: '4.2.2', caption: `three isomers of ${F('C4H9Br')}: classify by the carbons on the C–X carbon`,
  draw: (s, p) => {
    [['1bb', '1-bromobutane', 1.0, 2.15], ['2bb', '2-bromobutane', 3.95, 2.15], ['2b2mp', '2-bromo-2-methylpropane', 2.15, 3.3]].forEach(([k, n, x, y]) => {
      skeletal(s, x, y, k === '2b2mp' ? 0.45 : 0.45, M[k]);
      label(s, x - 0.45, y + (k === '2b2mp' ? 0.85 : 0.35), 2.6, `**${n}**: ${classify(M[k], 'Br')}`, { size: 10, h: 0.26 });
    });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**Cδ+–Xδ−**: the halogen is more electronegative, so the carbon is **electron-deficient**.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Haloalkanes contain a **C–X** bond (X = F, Cl, Br, I). Prefixes: fluoro-, chloro-, bromo-, iodo-.',
    'The C–X bond is **polar**: **Cδ+** and **Xδ−**.',
    'The δ+ carbon is attacked by **nucleophiles**.',
    'Classified **primary, secondary, tertiary** like alcohols.',
  ],
  worked: { head: 'Worked example', q: 'Name and classify (CH₃)₃CBr.',
    steps: [['Chain', 'propane with a methyl on C2'], ['Br', 'on C2, which has 3 C neighbours'], ['Answer', '2-bromo-2-methylpropane, tertiary']], size: 11 },
  workedH: 1.75,
  qc: 'Which atom in chloroethane is attacked by a nucleophile?',
  notes: `QUICK CHECK ANSWER: the carbon bonded to Cl (Cδ+).\nSpec 4.2.2: polarity of C–X; naming and classification. Structures are atom graphs; classes computed and asserted.`,
}), '4.2.2 Structure');

// ======================= 6 NUCLEOPHILES =======================
reg(D.contentSlide({
  title: 'Nucleophiles',
  subtitle: 'Specification 4.2.2 (b)',
  tag: '4.2.2 (b)', caption: 'every nucleophile has a lone pair it can donate to a δ+ carbon',
  draw: (s, p) => {
    [['HO⁻', 'hydroxide ion', 'C62828'], ['H₂O', 'water', 'C62828'], ['NH₃', 'ammonia (Year 2)', '1565C0'], ['CN⁻', 'cyanide (Year 2)', C.ink]].forEach(([t, n, col], i) => {
      const x = 0.85 + (i % 2) * 2.75, y = 1.6 + Math.floor(i / 2) * 1.5;
      box(s, x, y, 2.5, 1.25, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, x, y + 0.15, 2.5, `**${t}**`, { size: 18, h: 0.5, color: col });
      lp(s, x + 1.25, y + 0.15);
      label(s, x, y + 0.7, 2.5, n, { size: 10.5, h: 0.3, color: C.grey });
    });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**Nucleophile:** an **electron-pair donor**.', { size: 12, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'A **nucleophile** donates an **electron pair** to form a new covalent bond.',
    'It is attracted to an **electron-deficient** (δ+) carbon.',
    'Nucleophiles have a **lone pair**; many are **negative ions**.',
    'Compare: an **electrophile** **accepts** an electron pair (4.1.3).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why water can act as a nucleophile.',
    steps: [['Structure', 'O has two lone pairs'], ['Donation', 'can donate a lone pair to Cδ+'], ['Answer', 'it is an electron-pair donor']], size: 11 },
  workedH: 1.75,
  qc: 'Why is OH⁻ a better nucleophile than H₂O?',
  notes: 'QUICK CHECK ANSWER: it carries a full negative charge, so it is more strongly attracted to the δ+ carbon.\nSpec 4.2.2 (b): definition and use of the term nucleophile (an electron-pair donor).',
}), '4.2.2 (b) Nucleophiles');

// ======================= 7 HYDROLYSIS =======================
reg(D.contentSlide({
  title: 'Hydrolysis of Haloalkanes',
  subtitle: 'Specification 4.2.2 (a)',
  tag: '4.2.2 (a)', caption: 'haloalkane + aqueous hydroxide → alcohol + halide ion',
  draw: (s, p) => {
    [['hyd OH', 'Ionic equation'], ['hyd NaOH', 'With sodium hydroxide']].forEach(([k, t], i) => {
      const y = 1.5 + i * 0.95;
      label(s, 0.85, y, 5.3, `**${t}**`, { size: 11, h: 0.28, align: 'left', color: C.blue });
      box(s, 0.85, y + 0.3, 5.3, 0.48, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.95, y + 0.3, 5.1, `**${strip(k)}**`, { size: 12, h: 0.48 });
    });
    skeletal(s, 1.3, 3.9, 0.45, M['1bb']); arrow(s, 2.85, 3.8, 3.7, 3.8, C.ink, 1.75); label(s, 2.65, 3.4, 1.3, 'NaOH(aq), reflux', { size: 9.5, h: 0.24, color: C.grey });
    skeletal(s, 4.1, 3.9, 0.45, M.butan1ol);
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**Hydrolysis:** a reaction in which **water** (or OH⁻) breaks a bond.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Haloalkanes are hydrolysed by **aqueous NaOH** (or KOH), heated under **reflux**.',
    'The halogen is **replaced** by –OH: an **alcohol** forms.',
    'This is **nucleophilic substitution**: OH⁻ is the nucleophile.',
    'Water also hydrolyses haloalkanes, but **more slowly**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for 2-chloropropane with NaOH(aq).',
    steps: [['Swap', 'Cl → OH'], ['Product', 'propan-2-ol + NaCl'], ['Answer', strip('hyd 2cp')]], size: 11 },
  workedH: 1.75,
  qc: 'Why must the NaOH be **aqueous**?',
  notes: `QUICK CHECK ANSWER: water is the solvent that allows substitution; in ethanol, hot NaOH favours elimination (Year 2 / beyond AS).\nSpec 4.2.2 (a): hydrolysis of haloalkanes in a substitution reaction by aqueous alkali. Equations balanced in the build script; structures from atom graphs.`,
}), '4.2.2 (a) Hydrolysis');

// ======================= 8 MECHANISM =======================
reg(D.contentSlide({
  title: 'Nucleophilic Substitution Mechanism',
  subtitle: 'Specification 4.2.2 (c)',
  tag: '4.2.2 (c)', caption: 'bromoethane + hydroxide ion: two curly arrows in one step',
  draw: (s, p) => {
    snMech(s, 'Br', 'ethanol + bromide ion');
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, 'Arrow 1: **lone pair on O → Cδ+**. Arrow 2: **C–Br bond → Br** (heterolytic fission).', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'The **OH⁻** lone pair is attracted to the **δ+ carbon**.',
    'Curly arrow from the **lone pair on O** to the **carbon**.',
    'At the same time, curly arrow from the **C–Br bond** to **Br**: the bond breaks **heterolytically**.',
    'Products: **alcohol** and **Br⁻**.',
  ],
  worked: { head: 'Mark scheme checklist', q: 'What earns the marks for this mechanism?',
    steps: [['Dipole', 'Cδ+ and Brδ−'], ['Arrows', 'lone pair (on O of OH⁻) → C; C–Br bond → Br'], ['Products', 'CH₃CH₂OH and Br⁻']], size: 11 },
  workedH: 1.75,
  qc: 'Where must the first curly arrow start?',
  notes: `QUICK CHECK ANSWER: on a lone pair of the oxygen in OH⁻ (draw the lone pair or the negative charge on O).\nSpec 4.2.2 (c): mechanism for nucleophilic substitution in the hydrolysis of primary haloalkanes with aqueous hydroxide ions. ${strip('hyd OH')} (balanced). Curly arrows drawn as quadratic curves.`,
}), '4.2.2 (c) Mechanism');

// ======================= 9 PRACTICE: MECHANISM =======================
{
  const s = D.contentHeader('Practice: Nucleophilic Substitution', 'Specification 4.2.2 (a)–(c) • dipole, lone pair arrow, bond arrow, products', { tag: '4.2.2 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe the mechanism for 1-iodopropane with aqueous KOH.',
    [['Dipole', 'Cδ+–Iδ− on C1'], ['Arrow 1', 'lone pair on O of OH⁻ → C1'], ['Arrow 2', 'C–I bond → I'], ['Products', 'propan-1-ol + I⁻'], ['Type', 'nucleophilic substitution (hydrolysis)']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the mechanism for chloromethane with OH⁻.',
    '**2** Write the equation for 1-bromobutane with NaOH(aq).',
    '**3** Name the organic product of 2-bromopropane with NaOH(aq).',
    '**4** Water reacts with 1-iodobutane. Write the equation.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What type of **bond fission** happens to the C–X bond?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Cδ+–Clδ−; arrow from O lone pair to C; arrow from C–Cl bond to Cl; methanol + Cl⁻. 2) ${strip('hyd NaOH')}. 3) Propan-2-ol. 4) ${strip('hyd water')}.\nQUICK CHECK: heterolytic.\nEquations balanced in the build script.`);
  reg(s, 'Practice: mechanism');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.2.2 (a)–(c) • nucleophilic substitution', [
  { q: 'Define the term **nucleophile**.', marks: 1, ms: 'An electron-pair donor (1).' },
  { q: 'State the reagent and conditions to convert 1-bromobutane into butan-1-ol.', marks: 2, ms: 'NaOH(aq) / aqueous hydroxide (1); heat under reflux (1).' },
  { q: 'Describe the mechanism of the reaction of bromoethane with OH⁻.', marks: 3, ms: 'Cδ+–Brδ− dipole (1); arrow from lone pair on O of OH⁻ to C (1); arrow from C–Br bond to Br, forming Br⁻ (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 RATES AND BOND ENTHALPY =======================
reg(D.contentSlide({
  title: 'Rates of Hydrolysis: Bond Enthalpy',
  subtitle: 'Specification 4.2.2 (d)',
  tag: '4.2.2 (d)', caption: 'C–X bond enthalpies (kJ mol⁻¹): the weakest bond breaks fastest',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.3 };
    HAL.forEach(([b, be, en], i) => {
      const y = g.y + i * 0.72, w = be / 500 * g.w;
      box(s, g.x, y, w, 0.5, ['9CD67B', '5BBF6A', 'C08A5B', '8E4FC9'][i], null);
      label(s, g.x - 0.9, y, 0.85, `**${b}**`, { size: 11, h: 0.5, align: 'right' });
      label(s, g.x + w + 0.05, y, 0.6, String(be), { size: 11, h: 0.5, bold: true, align: 'left' });
    });
    arrow(s, 6.15, 1.7, 6.15, 4.4, C.red, 2); label(s, 5.0, 4.45, 1.4, 'faster hydrolysis', { size: 10, h: 0.26, color: C.red });
    box(s, 0.75, 4.85, 5.5, 0.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.85, 5.3, 'Polarity predicts C–F fastest, but experiments show **C–I fastest**: **bond enthalpy** decides.', { size: 10.5, h: 0.8 });
  },
  head: 'Key ideas',
  lines: [
    'Down the group the **C–X bond enthalpy decreases**: C–F > C–Cl > C–Br > C–I.',
    'A weaker bond needs **less energy to break**, so hydrolysis is **faster**.',
    'Rate order: **iodoalkanes > bromoalkanes > chloroalkanes** (fluoroalkanes barely react).',
    'Polarity actually **decreases** down the group, so it cannot explain the trend.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why 1-iodobutane hydrolyses faster than 1-chlorobutane.',
    steps: [['Bond', 'C–I bond enthalpy lower than C–Cl'], ['Energy', 'less energy needed to break C–I'], ['Answer', 'C–I breaks more easily: faster reaction']], size: 11 },
  workedH: 1.75,
  qc: 'Why is it wrong to explain the trend using polarity?',
  notes: `QUICK CHECK ANSWER: C–F is the most polar (most δ+ carbon) yet reacts slowest; the observed order follows bond enthalpy.\nSpec 4.2.2 (d): rates of hydrolysis of primary haloalkanes in terms of bond enthalpies. Bond enthalpies ${HAL.map(r => `${r[0]} ${r[1]}`).join(', ')} kJ mol⁻¹ (typical data-book values); decreasing order and electronegativities asserted.`,
}), '4.2.2 (d) Bond enthalpy');

// ======================= 12 PRACTICAL =======================
reg(D.contentSlide({
  title: 'Comparing Rates: The Silver Nitrate Experiment',
  subtitle: 'Specification 4.2.2 (d)',
  tag: '4.2.2 (d)', caption: 'typical results in a 50 °C water bath: the first precipitate appears fastest with iodobutane',
  draw: (s, p) => {
    RATE.forEach(([n, col, t, hex], i) => {
      const x = 1.2 + i * 1.8;
      box(s, x + 0.03, 3.05, 0.54, 0.7, 'F4F8FC', null);
      for (let k = 0; k < 8; k++) ball(s, x + 0.12 + (k % 4) * 0.12, 3.62 - Math.floor(k / 4) * 0.1, 0.04, hex, '999999', 0.5);
      s.addShape(SH.ROUNDED_RECTANGLE, { x, y: 2.1, w: 0.6, h: 1.7, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 }, rectRadius: 0.3 });
      label(s, x - 0.55, 3.85, 1.7, `**${n}**\n${col} ppt`, { size: 9.5, h: 0.45 });
      label(s, x - 0.55, 4.3, 1.7, t, { size: 9, h: 0.26, color: C.grey });
    });
    label(s, 0.85, 1.5, 5.3, 'haloalkane + ethanol + AgNO₃(aq), warmed in a water bath', { size: 10.5, h: 0.28, color: C.grey });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, `**${strip('hyd water')}**   then   **${strip('Ag I')}**`, { size: 10.5, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Mix the haloalkane with **ethanol** (a common solvent) and **aqueous AgNO₃**; warm in a **water bath**.',
    '**Water** is the nucleophile: it hydrolyses the haloalkane and releases **X⁻**.',
    'X⁻ reacts with Ag⁺ to form a **precipitate**: time how long it takes to appear.',
    'Fair test: same **amounts**, same **temperature**, **primary** haloalkanes with the same chain.',
  ],
  worked: { head: 'Exam technique', q: 'Why is ethanol added?',
    steps: [['Problem', 'haloalkanes are insoluble in water'], ['Ethanol', 'dissolves both the haloalkane and AgNO₃(aq)'], ['Answer', 'reactants mix: a common solvent']], size: 11 },
  workedH: 1.75,
  qc: 'Why is water used as the nucleophile, rather than OH⁻, in this experiment?',
  notes: `QUICK CHECK ANSWER: OH⁻ would react with Ag⁺ to give a silver oxide precipitate, and would react too fast to compare.\nSpec 4.2.2 (d) practical. Times are typical qualitative results (vary with conditions). Equations balanced in the build script (${strip('Ag Br')} also checked).`,
}), '4.2.2 (d) AgNO₃ experiment');

// ======================= 13 PRACTICE: RATES =======================
{
  const s = D.contentHeader('Practice: Explaining Rates of Hydrolysis', 'Specification 4.2.2 (d) • observation → bond enthalpy → rate', { tag: '4.2.2 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '1-bromobutane gives a cream precipitate after 3 minutes; 1-chlorobutane gives a white one after 15 minutes. Explain.',
    [['Ion', 'Br⁻ gives cream AgBr; Cl⁻ gives white AgCl'], ['Bonds', `C–Br ${HAL[2][1]} < C–Cl ${HAL[1][1]} kJ mol⁻¹`], ['Energy', 'C–Br needs less energy to break'], ['Answer', 'faster hydrolysis, Br⁻ released sooner']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Predict the colour of precipitate and relative time for 1-iodopropane.',
    '**2** Suggest why 1-fluorobutane gives no precipitate in this experiment.',
    '**3** State two variables that must be controlled.',
    '**4** Write the ionic equation for the formation of the precipitate from 1-bromobutane.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which bond is the **most polar** but the **slowest** to hydrolyse?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Yellow AgI, fastest. 2) C–F bond is too strong (${HAL[0][1]} kJ mol⁻¹) to break at this temperature. 3) Any two: temperature, volumes/concentrations, chain length / primary haloalkanes, amount of ethanol. 4) ${strip('Ag Br')}.\nQUICK CHECK: C–F.`);
  reg(s, 'Practice: rates');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.2.2 (d) • rates of hydrolysis', [
  { q: 'Give the order of rate of hydrolysis for chloro-, bromo- and iodoalkanes.', marks: 1, ms: 'Iodo > bromo > chloro (1).' },
  { q: 'Explain this order.', marks: 2, ms: 'C–X bond enthalpy decreases from C–Cl to C–I (1); weaker bond broken more easily / less energy needed (1).' },
  { q: 'Describe how the rates can be compared in the laboratory.', marks: 3, ms: 'Haloalkane with ethanol and AgNO₃(aq) (1); in a water bath at the same temperature (1); time for a precipitate to appear (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 OZONE LAYER =======================
reg(D.contentSlide({
  title: 'The Ozone Layer',
  subtitle: 'Specification 4.2.2 (e)',
  tag: '4.2.2 (e)', caption: 'ozone is formed and broken down continuously in the stratosphere',
  draw: (s, p) => {
    ['O2 split', 'O3 form', 'O3 split'].forEach((k, i) => { const y = 1.55 + i * 0.62; box(s, 0.85, y, 5.3, 0.5, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y, 5.1, `**${EQ[k]}**${i !== 1 ? '   (UV)' : ''}`, { size: 12.5, h: 0.5 }); });
    box(s, 0.75, 3.55, 5.5, 2.1, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 3.6, 5.2, 'Ozone **absorbs harmful UV-B** radiation. Less ozone means more UV-B reaches the surface: higher risk of **skin cancer**, **cataracts** and damage to crops and plankton.', { size: 11, h: 2.0, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'The **ozone layer** is in the **stratosphere** (about 10–50 km up).',
    'UV splits O₂ into O atoms; O + O₂ → O₃.',
    'O₃ absorbs UV and splits again: a **steady state**.',
    'This absorption **protects** life from harmful **UV-B**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is ozone depletion a problem for humans?',
    steps: [['Ozone', 'absorbs UV-B'], ['Less ozone', 'more UV-B reaches the Earth'], ['Answer', 'more skin cancer and cataracts']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for the formation of ozone from oxygen atoms.',
  notes: `QUICK CHECK ANSWER: ${EQ['O3 form']}.\nSpec 4.2.2 (e): the ozone layer and its importance. Equations atom-balanced in the build script.`,
}), '4.2.2 (e) Ozone layer');

// ======================= 16 CFCs =======================
reg(D.contentSlide({
  title: 'CFCs and Chlorine Radicals',
  subtitle: 'Specification 4.2.2 (e)',
  tag: '4.2.2 (e)', caption: 'UV in the stratosphere breaks the C–Cl bond homolytically',
  draw: (s, p) => {
    ['CFC', 'CFC11'].forEach((k, i) => { const y = 1.55 + i * 0.7; box(s, 0.85, y, 5.3, 0.55, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y, 5.1, `**${EQ[k]}**   (UV)`, { size: 13, h: 0.55 }); });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['Properties', 'unreactive, non-toxic, non-flammable, volatile'], ['Uses (past)', 'refrigerants, aerosol propellants, blowing foams'], ['Problem', 'so stable they reach the stratosphere'], ['Action', 'Montreal Protocol (1987) phased them out']];
    s.addTable([[HDR('CFCs'), HDR('')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.1, w: 5.5, colW: [1.5, 4.0], rowH: 0.42, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**CFCs** (chlorofluorocarbons) are very **unreactive**, so they last long enough to drift into the **stratosphere**.',
    'There, **UV radiation** breaks the **C–Cl** bond **homolytically**: **Cl• radicals** form.',
    'C–Cl breaks rather than C–F because the **C–Cl bond is weaker**.',
    'Replacements: **HFCs** (no Cl).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why C–Cl, not C–F, breaks in CCl₂F₂.',
    steps: [['Bonds', `C–Cl ${HAL[1][1]}, C–F ${HAL[0][1]} kJ mol⁻¹`], ['Energy', 'UV has enough energy for C–Cl only'], ['Answer', 'C–Cl weaker: Cl• radicals form']], size: 11 },
  workedH: 1.75,
  qc: 'Why were CFCs so useful as aerosol propellants?',
  notes: `QUICK CHECK ANSWER: unreactive, non-toxic, non-flammable and volatile.\nSpec 4.2.2 (e): production of halogen radicals by the action of UV on CFCs in the upper atmosphere. Equations atom-balanced in the build script.`,
}), '4.2.2 (e) CFCs');

// ======================= 17 CATALYTIC BREAKDOWN =======================
reg(D.contentSlide({
  title: 'Radicals Catalyse Ozone Breakdown',
  subtitle: 'Specification 4.2.2 (f)',
  tag: '4.2.2 (f)', caption: 'the radical is regenerated: one Cl• can destroy many thousands of O₃ molecules',
  draw: (s, p) => {
    const blk = (y, head, keys, col) => {
      label(s, 0.85, y, 5.3, `**${head}**`, { size: 11, h: 0.28, align: 'left', color: col });
      keys.forEach((k, i) => { box(s, 0.85, y + 0.3 + i * 0.44, 5.3, 0.38, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.95, y + 0.3 + i * 0.44, 5.1, `**${EQ[k]}**`, { size: 12, h: 0.38 }); });
    };
    blk(1.45, 'Chlorine radicals (from CFCs)', ['Cl1', 'Cl2'], C.green);
    blk(2.75, 'Nitrogen monoxide radicals (from aircraft, lightning)', ['NO1', 'NO2'], C.blue);
    box(s, 0.75, 4.25, 5.5, 0.55, 'FDECEC', 'E8A5A5', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.25, 5.3, `Overall: **${EQ['overall']}**`, { size: 13, h: 0.55 });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'The radical is **used** and then **regenerated**: it acts as a **catalyst**.', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Cl• reacts with O₃ to form **ClO•**; ClO• reacts with an O atom to **regenerate Cl•**.',
    'Adding the two steps: **O₃ + O → 2O₂**. Cl• does not appear: it is a **catalyst**.',
    'This is a **chain reaction**: one Cl• destroys many O₃ molecules.',
    '**NO•** radicals catalyse the same breakdown in the same way.',
  ],
  worked: { head: 'Exam technique', q: 'Show that Cl• acts as a catalyst.',
    steps: [['Step 1', 'Cl• used up making ClO•'], ['Step 2', 'Cl• regenerated from ClO•'], ['Answer', 'not in the overall equation: unchanged, so catalyst']], size: 11 },
  workedH: 1.75,
  qc: 'Write the two equations for Br• radicals destroying ozone.',
  notes: `QUICK CHECK ANSWER: ${EQ['Br1']}; ${EQ['Br2']}.\nSpec 4.2.2 (f): catalysed breakdown of ozone by Cl• and other radicals, e.g. NO•. Every step atom-balanced; the build script also adds the two steps for Cl• and for NO• and asserts the overall equation O₃ + O → 2O₂ (radical cancels).`,
}), '4.2.2 (f) Ozone breakdown');

// ======================= 18 PRACTICE: OZONE =======================
{
  const s = D.contentHeader('Practice: Radical Equations for Ozone', 'Specification 4.2.2 (e)–(f) • dots on radicals; check the radical is regenerated', { tag: '4.2.2 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Halons such as CF₃Br release Br• radicals. Write equations to show Br• catalysing ozone breakdown.',
    [['Formation', 'CF₃Br → •CF₃ + Br• (UV)'], ['Step 1', EQ['Br1']], ['Step 2', EQ['Br2']], ['Overall', EQ['overall']]], { size: 13 });
  R('halon', [[1, 'CF3Br']], [[1, 'CF3'], [1, 'Br']], 'CF₃Br → •CF₃ + Br•');
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for the formation of Cl• from CCl₃F.',
    '**2** Write two equations to show NO• catalysing ozone breakdown.',
    '**3** Explain why HFCs do not damage the ozone layer.',
    '**4** Explain why a small amount of CFC can destroy a large amount of ozone.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What must be true of the radical in the two catalytic steps?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['CFC11']}. 2) ${EQ['NO1']}; ${EQ['NO2']}. 3) No C–Cl bonds: C–F and C–H are too strong to form radicals in UV. 4) Cl• is regenerated each cycle: a chain reaction / catalyst.\nQUICK CHECK: it is used in the first step and regenerated in the second.`);
  reg(s, 'Practice: ozone');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.2.2 (e)–(f) • CFCs and ozone', [
  { q: 'Write the equation for the formation of Cl• from CCl₂F₂ in the stratosphere.', marks: 1, ms: `${EQ['CFC']} (1).` },
  { q: 'Write two equations to show how Cl• radicals break down ozone.', marks: 2, ms: `${EQ['Cl1']} (1); ${EQ['Cl2']} (1).` },
  { q: 'Explain why Cl• is described as a catalyst.', marks: 1, ms: 'It is regenerated / not used up overall (1).' },
  { q: 'Explain why ozone depletion is harmful.', marks: 2, ms: 'Less UV-B absorbed / more UV reaches the surface (1); skin cancer / cataracts / crop damage (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Haloalkane', 'Alkane with a halogen atom, C–X.'],
  ['Cδ+–Xδ−', 'Polar bond: carbon electron-deficient.'],
  ['Nucleophile', 'Electron-pair donor.'],
  ['Nucleophilic substitution', 'Nucleophile replaces the halogen.'],
  ['Hydrolysis', 'Bond broken by reaction with water / OH⁻.'],
  ['Aqueous NaOH, reflux', 'Converts haloalkane → alcohol.'],
  ['Lone pair', 'Start of the first curly arrow.'],
  ['Heterolytic fission', 'C–X breaks: X takes both electrons.'],
  ['C–X bond enthalpy', 'Falls from C–F to C–I.'],
  ['Rate of hydrolysis', 'Iodo > bromo > chloro.'],
  ['AgNO₃ / ethanol test', 'Time for AgX precipitate.'],
  ['Ozone layer', 'Stratospheric O₃: absorbs UV-B.'],
  ['CFC', 'Chlorofluorocarbon; source of Cl•.'],
  ['Cl• radical', 'Formed by UV breaking C–Cl.'],
  ['Catalytic cycle', 'Radical used and regenerated.'],
  ['NO•', 'Another radical that destroys O₃.'],
], { notes: 'Cover-and-recall. Rates: bond enthalpy, not polarity.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('1-bromobutane, CH₃CH₂CH₂CH₂Br, is a primary haloalkane.', [
  { l: 'a', q: 'Define the term **nucleophile**.', marks: 1, ms: 'Electron-pair donor (1).' },
  { l: 'b', q: 'Give the reagent and conditions to convert 1-bromobutane into butan-1-ol.', marks: 2, ms: 'NaOH(aq) (1); heat under reflux (1).' },
  { l: 'c', q: 'Draw the mechanism for this reaction, showing curly arrows and dipoles.', marks: 4, ms: 'Cδ+–Brδ− (1); arrow from lone pair on O of OH⁻ to C (1); arrow from C–Br bond to Br (1); butan-1-ol and Br⁻ (1).' },
  { l: 'd', q: '1-chlorobutane, 1-bromobutane and 1-iodobutane are warmed with ethanol and AgNO₃(aq). Give the order in which precipitates appear and explain.', marks: 3, ms: 'Iodo first, then bromo, then chloro (1); C–I bond enthalpy lowest / C–Cl highest (1); weaker bond broken faster (1).' },
  { l: 'e', q: 'CFCs damage the ozone layer. Write two equations showing how Cl• radicals break down ozone, and explain why Cl• is a catalyst.', marks: 3, ms: `${EQ['Cl1']} (1); ${EQ['Cl2']} (1); Cl• regenerated (1).` },
], 13, { subtitle: 'Specification 4.2.2 (a)–(f) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define nucleophile and give two examples.', marks: 3, ms: 'Electron-pair donor (1); OH⁻ (1); H₂O / NH₃ / CN⁻ (1).' },
  { n: '2', q: 'Write the equation for 2-chloropropane with NaOH(aq) and name the organic product.', marks: 2, ms: `${strip('hyd 2cp')} (1); propan-2-ol (1).` },
  { n: '3', q: 'Explain why iodoalkanes hydrolyse faster than chloroalkanes, even though the C–Cl bond is more polar.', marks: 3, ms: 'C–I bond enthalpy lower (1); less energy to break (1); bond enthalpy, not polarity, determines the rate (1).' },
  { n: '4', q: 'Write equations to show how NO• radicals catalyse the breakdown of ozone, and the overall equation.', marks: 3, ms: `${EQ['NO1']} (1); ${EQ['NO2']} (1); ${EQ['overall']} (1).` },
  { n: '5', q: '**Extended response.** Describe an experiment to compare the rates of hydrolysis of 1-chloro-, 1-bromo- and 1-iodobutane. Include observations, equations and an explanation.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Same volume of each haloalkane with ethanol (common solvent) and AgNO₃(aq).',
    'Warm in a water bath at the same temperature; time until a precipitate appears.',
    'Iodo: yellow AgI fastest; bromo: cream AgBr; chloro: white AgCl slowest.',
    `Equations: ${strip('hyd water')}; ${strip('Ag I')}.`,
    'C–X bond enthalpy decreases C–Cl > C–Br > C–I.',
    'Weaker bond broken more easily: faster hydrolysis; polarity does not explain the order.',
  ], 'Level 3 answers give a controlled method, correct observations with equations AND a bond-enthalpy explanation.');
}
D.homework('Answer every question. Show lone pairs and radicals clearly.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.2.2_Haloalkanes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
