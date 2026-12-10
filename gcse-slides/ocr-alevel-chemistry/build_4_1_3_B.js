// build_4_1_3_B.js — OCR A Level Chemistry A (H432) 4.1.3 Alkenes, part B:
// electrophilic addition mechanism (Br₂, HBr) with curly arrows; carbocation stability and Markownikoff;
// addition polymers and repeat units; processing waste polymers; biodegradable and photodegradable polymers.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_1_3_B.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, mrCheck, eq, EQ, draw, molFormula, chain, fmtF } = require('./alevel_common');

const DECK = {
  code: '4.1.3 B',
  title: 'Alkenes: mechanism and polymers',
  subtitle: 'Electrophilic addition, Markownikoff’s rule, addition polymers and waste polymers',
  specRange: '4.1.3 (h)–(l)',
  paper: 'Papers 2 and 3',
  keywords: ['Electrophile', 'Carbocation', 'Markownikoff', 'Addition polymer', 'Repeat unit', 'Biodegradable'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits, skeletal, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');

// ======================= CHEMISTRY (checked) =======================
eq('Br2', [[1, 'C2H4', 'g'], [1, 'Br2', 'l']], [[1, 'C2H4Br2', 'l']]);
eq('HBr', [[1, 'C2H4', 'g'], [1, 'HBr', 'g']], [[1, 'C2H5Br', 'l']]);
eq('propene HBr', [[1, 'C3H6', 'g'], [1, 'HBr', 'g']], [[1, 'C3H7Br', 'l']]);
eq('but2ene HCl', [[1, 'C4H8', 'g'], [1, 'HCl', 'g']], [[1, 'C4H9Cl', 'l']]);
eq('mbut HBr', [[1, 'C5H10', 'l'], [1, 'HBr', 'g']], [[1, 'C5H11Br', 'l']]);
eq('scrub CaO', [[1, 'CaO', 's'], [2, 'HCl', 'g']], [[1, 'CaCl2', 's'], [1, 'H2O', 'l']]);
eq('scrub NaOH', [[1, 'NaOH', 'aq'], [1, 'HCl', 'g']], [[1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('PVC burn', [[2, 'C2H3Cl', 's'], [5, 'O2', 'g']], [[4, 'CO2', 'g'], [2, 'H2O', 'l'], [2, 'HCl', 'g']]);
// carbocation classes: number of alkyl groups on C+
const CAT = { primary: 1, secondary: 2, tertiary: 3 };
const stab = k => CAT[k]; assert(stab('tertiary') > stab('secondary') && stab('secondary') > stab('primary'));
// Markownikoff: H adds to the C=C carbon with more H, giving the more substituted carbocation
function markownikoff(hOnC1, hOnC2) { return hOnC1 >= hOnC2 ? 'H to C1, X to C2' : 'H to C2, X to C1'; }
assert.strictEqual(markownikoff(2, 1), 'H to C1, X to C2'); // propene: CH2=CH–CH3
// products drawn as skeletal graphs (formulae asserted)
const M = {};
const def = (k, m, f) => { assert.strictEqual(molFormula(m), f, k); M[k] = m; return m; };
def('2bp', chain(3, { subs: [[2, 'Br']] }), 'C3H7Br'); def('1bp', chain(3, { subs: [[1, 'Br']] }), 'C3H7Br');
def('dbe', chain(2, { subs: [[1, 'Br'], [2, 'Br']] }), 'C2H4Br2'); def('be', chain(2, { subs: [[2, 'Br']] }), 'C2H5Br');
def('2cb', chain(4, { subs: [[2, 'Cl']] }), 'C4H9Cl');
def('2b2mb', { at: [['C', 0, 0], ['C', 0.87, -0.5], ['C', 1.74, 0], ['C', 2.61, -0.5], ['C', 0.87, -1.25], ['Br', 1.62, -0.95]], bd: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [1, 4, 1], [1, 5, 1]] }, 'C5H11Br'); // 2-bromo-2-methylbutane
// monomers and repeat units
const MONO = [
  ['ethene', 'poly(ethene)', ['H', 'H', 'H', 'H'], 'C2H4', 28.0],
  ['propene', 'poly(propene)', ['H', 'H', 'H', 'CH3'], 'C3H6', 42.0],
  ['chloroethene', 'poly(chloroethene), PVC', ['H', 'H', 'H', 'Cl'], 'C2H3Cl', 62.5],
  ['tetrafluoroethene', 'poly(tetrafluoroethene), PTFE', ['F', 'F', 'F', 'F'], 'C2F4', 100.0],
];
function monoGraph(g) { const at = [['C', 0, 0], ['C', 1, 0]], bd = [[0, 1, 2]]; g.forEach((x, k) => { at.push([x === 'CH3' ? 'C' : x, 0, 0]); bd.push([k < 2 ? 0 : 1, at.length - 1, 1]); }); return { at, bd }; }
MONO.forEach(([n, , g, f, mr]) => { assert.strictEqual(molFormula(monoGraph(g)), f, n); mrCheck(n, f, mr); });
const nPP = 210000 / 42.0; calc('n poly(propene)', nPP, 5000);
const nPTFE = 500000 / 100.0; calc('n PTFE', nPTFE, 5000);
const nPVC = 125000 / 62.5; calc('n PVC', nPVC, 2000);

// ======================= local drawing =======================
const SUBN = { CH3: 'CH₃', CH2: 'CH₂' };
const txt = t => SUBN[t] || t;
// fragment: atoms [text, gx, gy, colour?], bonds [i, j, order]; returns positions in inches
function frag(s, x0, y0, u, atoms, bonds, o = {}) {
  const P = atoms.map(([, gx, gy]) => [x0 + gx * u, y0 + gy * u]);
  const cut = t => (!t ? 0 : Math.min(0.24, 0.07 + 0.05 * t.replace(/[₀-₉⁺⁻δ]/g, '').length));
  bonds.forEach(([i, j, ord]) => {
    const [x1, y1] = P[i], [x2, y2] = P[j], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const a = cut(atoms[i][0]), b = cut(atoms[j][0]);
    const sx = x1 + ux * a, sy = y1 + uy * a, ex = x2 - ux * b, ey = y2 - uy * b;
    if (ord === 2) { const nx = -uy * 0.035, ny = ux * 0.035; line(s, sx + nx, sy + ny, ex + nx, ey + ny, C.ink, 1.75); line(s, sx - nx, sy - ny, ex - nx, ey - ny, C.ink, 1.75); }
    else line(s, sx, sy, ex, ey, C.ink, 1.75);
  });
  atoms.forEach(([t, , , col], i) => { if (t) label(s, P[i][0] - 0.35, P[i][1] - 0.14, 0.7, `**${t}**`, { size: o.size || 12, h: 0.28, color: col || (t.startsWith('Br') ? '8D3B1F' : t.startsWith('Cl') ? '2E7D32' : C.ink) }); });
  return P;
}
const plus = (s, x, y) => label(s, x - 0.15, y - 0.14, 0.3, '**+**', { size: 13, h: 0.28, color: C.red });
const dl = (s, x, y, t, col) => label(s, x - 0.25, y - 0.12, 0.5, t, { size: 10, h: 0.24, color: col });
function lonePair(s, x, y) { ball(s, x - 0.05, y, 0.025, C.ink, C.ink); ball(s, x + 0.05, y, 0.025, C.ink, C.ink); }
// mechanism: ethene + X–Y (X = Br or H, the δ+ end), drawn in two stages
function mechanism(s, X, Y, prodName) {
  const u = 0.5;
  // stage 1: ethene with X–Y above
  const A = frag(s, 0.95, 3.3, u, [['C', 0, 0], ['C', 1.3, 0], ['H', -0.6, -0.75], ['H', -0.6, 0.75], ['H', 1.9, -0.75], ['H', 1.9, 0.75], [X, 0.65, -1.5], [Y, 0.65, -2.6]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1], [6, 7, 1]]);
  dl(s, A[6][0] + 0.35, A[6][1], 'δ+', C.red); dl(s, A[7][0] + 0.35, A[7][1], 'δ−', C.blue);
  curly(s, (A[0][0] + A[1][0]) / 2, A[0][1] - 0.08, A[6][0] - 0.03, A[6][1] + 0.16, 0.25, C.red);
  curly(s, A[6][0] + 0.03, (A[6][1] + A[7][1]) / 2, A[7][0] + 0.2, A[7][1] + 0.05, -0.18, C.red);
  arrow(s, 2.55, 2.85, 3.3, 2.85, C.ink, 1.75);
  // stage 2: carbocation and Y−
  const B = frag(s, 3.75, 3.3, u, [['C', 0, 0], ['C', 1.3, 0], ['H', -0.6, 0.75], ['H', -0.75, 0], [X, 0, -1.0], ['H', 1.9, -0.75], ['H', 1.9, 0.75]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1]]);
  plus(s, B[1][0] - 0.02, B[1][1] + 0.3);
  const yx = B[1][0] + 0.2, yy = B[1][1] - 1.35;
  label(s, yx - 0.3, yy - 0.14, 0.6, `**:${Y}⁻**`, { size: 12, h: 0.28, color: '8D3B1F' });
  curly(s, yx - 0.18, yy + 0.12, B[1][0] + 0.02, B[1][1] - 0.18, 0.2, C.red);
  label(s, 3.55, 4.0, 2.7, 'carbocation intermediate', { size: 10, h: 0.26, color: C.grey });
  label(s, 0.75, 4.55, 5.5, `→ **${prodName}**`, { size: 12, h: 0.3 });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Alkenes: mechanism and polymers', titleSize: 28,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'A', text: 'Part A: σ and π bonds, E/Z isomerism and the addition reactions' },
    { icon: '✓', text: 'Every structure, monomer and polymer calculation is checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.1.3 Alkenes, part B: (h) electrophilic addition mechanism with curly arrows, carbocation intermediate; (i) Markownikoff’s rule and carbocation stability; (j) addition polymerisation: repeat units, monomer ↔ polymer; (k) processing waste polymers: combustion for energy, organic feedstock, removing toxic HCl; (l) biodegradable and photodegradable polymers. Letters from memory: see SPEC_4_1_3_B.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.1.3 (h)', text: 'Define an **electrophile** and a **carbocation**.' },
  { code: '4.1.3 (h)', text: 'Draw the **electrophilic addition** mechanism for **Br₂** with curly arrows.' },
  { code: '4.1.3 (h)', text: 'Draw the mechanism for **HBr** (hydrogen halides).' },
  { code: '4.1.3 (i)', text: 'Explain **carbocation stability**: tertiary > secondary > primary.' },
  { code: '4.1.3 (i)', text: 'Use **Markownikoff’s rule** to predict the **major** product.' },
  { code: '4.1.3 (j)', text: 'Draw **repeat units** and identify **monomers** of addition polymers.' },
  { code: '4.1.3 (k)', text: 'Describe ways of **processing waste polymers** and their benefits.' },
  { code: '4.1.3 (l)', text: 'Explain **biodegradable** and **photodegradable** polymers.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.1.3 (h)–(l), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.1.3', [
  'Part A gave the **reactions**; part B gives the **mechanism**.',
  'Uses **heterolytic fission** and **curly arrows** from 4.1.1, and **polarity** from 2.2.2.',
  'Carbocations return in 4.2.1 (dehydration) and Year 2 organic.',
  'Mechanism marks: **δ+/δ−**, arrows from the **π-bond** and the **bond**, the **+** charge, **lone pair** on X⁻.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.1 • fission', q: 'What is **heterolytic fission**?' },
  { from: '4.1.1 • arrows', q: 'What does a curly arrow show, and where does it start?' },
  { from: '4.1.3 A • π-bond', q: 'Where is the electron density of a π-bond?' },
  { from: '4.1.3 A • addition', q: 'Name the product of ethene and HBr.' },
  { from: '2.2.2 B • polarity', q: 'Which end of H–Br is δ+?' },
  { from: 'GCSE • polymers', q: 'Name the polymer made from ethene.' },
], { subtitle: 'Recall from 2.2.2, 4.1.1, 4.1.3 A and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. A bond breaks with one atom taking both electrons, forming ions.\n2. Movement of a pair of electrons; starts at a bond or a lone pair.\n3. Above and below the plane of the molecule.\n4. Bromoethane.\n5. H (Br is more electronegative).\n6. Poly(ethene).' }), 'Retrieval starter');

// ======================= 5 ELECTROPHILES =======================
reg(D.contentSlide({
  title: 'Electrophiles and Electrophilic Addition',
  subtitle: 'Specification 4.1.3 (h)',
  tag: '4.1.3 (h)', caption: 'electrophiles are attracted to the electron-rich π-bond',
  draw: (s, p) => {
    const A = frag(s, 1.4, 2.6, 0.55, [['C', 0, 0], ['C', 1.3, 0]], [[0, 1, 2]]);
    s.addShape(SH.OVAL, { x: A[0][0] - 0.05, y: A[0][1] - 0.55, w: A[1][0] - A[0][0] + 0.1, h: 0.35, fill: { color: 'F7C9C9', transparency: 30 }, line: { color: C.red, width: 1 } });
    s.addShape(SH.OVAL, { x: A[0][0] - 0.05, y: A[0][1] + 0.2, w: A[1][0] - A[0][0] + 0.1, h: 0.35, fill: { color: 'F7C9C9', transparency: 30 }, line: { color: C.red, width: 1 } });
    label(s, 3.25, 2.1, 2.9, '**high electron density** (π)', { size: 10.5, h: 0.3, color: C.red, align: 'left' });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['H⁺, H–Br (Hδ+)', 'permanent dipole'], ['Br–Br', 'dipole induced by the π-electrons'], ['NO₂⁺ (Year 2)', 'positive ion']];
    s.addTable([[HDR('Electrophile'), HDR('Why it is electron-deficient')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.55, w: 5.5, colW: [2.0, 3.5], rowH: 0.42, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Electrophile:** an **electron-pair acceptor** (attracted to regions of high electron density).',
    'The **π-bond** of an alkene is **electron-rich** and exposed.',
    '**Electrophilic addition:** an electrophile attacks the C=C and the π-bond breaks; two atoms add.',
    'The reaction goes via a **carbocation**: an ion with a **positively charged carbon**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why Br₂ can act as an electrophile even though it is non-polar.',
    steps: [['Approach', 'Br₂ comes near the π-electrons'], ['Induced dipole', 'electrons in Br–Br repelled: nearer Br becomes δ+'], ['Answer', 'the δ+ Br accepts an electron pair from the π-bond']], size: 11 },
  workedH: 1.75,
  qc: 'Define a **carbocation**.',
  notes: 'QUICK CHECK ANSWER: an ion containing a positively charged carbon atom.\nSpec 4.1.3 (h): electrophile as an electron-pair acceptor; electrophilic addition via a carbocation.',
}), '4.1.3 (h) Electrophiles');

// ======================= 6 MECHANISM: Br2 =======================
reg(D.contentSlide({
  title: 'Mechanism: Ethene and Bromine',
  subtitle: 'Specification 4.1.3 (h)',
  tag: '4.1.3 (h)', caption: 'step 1: π-bond attacks Brδ+, Br–Br breaks heterolytically; step 2: Br⁻ attacks C⁺',
  draw: (s, p) => {
    mechanism(s, 'Br', 'Br', '1,2-dibromoethane');
    skeletal(s, 3.4, 5.25, 0.5, M.dbe);
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** the π-electrons **induce a dipole** in Br₂. A curly arrow goes **from the π-bond to Brδ+**; another goes **from the Br–Br bond to Brδ−** (heterolytic fission).',
    'A **carbocation** and a **bromide ion** form.',
    '**Step 2:** a curly arrow goes **from a lone pair on Br⁻ to C⁺**.',
    'Product: **1,2-dibromoethane**.',
  ],
  worked: { head: 'Mark scheme checklist', q: 'What earns the 4 marks for this mechanism?',
    steps: [['Dipole', 'δ+ / δ− on Br–Br'], ['Arrows', 'π-bond → Br; Br–Br bond → Br'], ['Answer', 'C⁺ carbocation; lone pair on Br⁻ → C⁺']], size: 11 },
  workedH: 1.75,
  qc: 'Where must the first curly arrow **start**?',
  notes: `QUICK CHECK ANSWER: at the C=C (the π-bond), not at a carbon atom.\nSpec 4.1.3 (h): electrophilic addition mechanism with curly arrows. ${strip('Br2')} (balanced); product drawn from an atom graph (${F(molFormula(M.dbe))}).`,
}), '4.1.3 (h) Mechanism Br₂');

// ======================= 7 MECHANISM: HBr =======================
reg(D.contentSlide({
  title: 'Mechanism: Ethene and Hydrogen Bromide',
  subtitle: 'Specification 4.1.3 (h)',
  tag: '4.1.3 (h)', caption: 'HBr has a permanent dipole: the π-bond attacks Hδ+',
  draw: (s, p) => {
    mechanism(s, 'H', 'Br', 'bromoethane');
    skeletal(s, 3.6, 5.25, 0.5, M.be);
  },
  head: 'Key ideas',
  lines: [
    'H–Br is **polar**: **Hδ+** and **Brδ−** (permanent dipole).',
    '**Step 1:** arrow from the **π-bond to Hδ+**; arrow from the **H–Br bond to Brδ−**.',
    'A **carbocation** and **Br⁻** form.',
    '**Step 2:** arrow from a **lone pair on Br⁻** to **C⁺**: **bromoethane**.',
  ],
  worked: { head: 'Exam technique', q: 'How does this mechanism differ from the Br₂ mechanism?',
    steps: [['Dipole', 'HBr: permanent; Br₂: induced'], ['Electrophile', 'H adds first (not Br)'], ['Answer', 'otherwise the same two steps']], size: 11 },
  workedH: 1.75,
  qc: 'Which atom of HBr bonds to the carbon first?',
  notes: `QUICK CHECK ANSWER: the hydrogen (δ+).\nSpec 4.1.3 (h). ${strip('HBr')} (balanced); product ${F(molFormula(M.be))} drawn from an atom graph. Curly arrows drawn as quadratic curves.`,
}), '4.1.3 (h) Mechanism HBr');

// ======================= 8 PRACTICE: MECHANISM =======================
{
  const s = D.contentHeader('Practice: Electrophilic Addition Mechanisms', 'Specification 4.1.3 (h) • dipole, two arrows, carbocation, lone pair arrow', { tag: '4.1.3 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe the mechanism of but-2-ene with HCl.',
    [['Dipole', 'Hδ+–Clδ−'], ['Arrow 1', 'from the C=C π-bond to Hδ+'], ['Arrow 2', 'from the H–Cl bond to Clδ−'], ['Intermediate', 'secondary carbocation + Cl⁻'], ['Arrow 3', 'lone pair on Cl⁻ to C⁺: 2-chlorobutane']], { size: 13 });
  skeletal(s, 2.4, 5.65, 0.42, M['2cb']);
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the full mechanism for cyclohexene with bromine.',
    '**2** Draw the mechanism for ethene with HCl.',
    '**3** Name the type of bond fission in step 1.',
    '**4** Bromine water contains water as well. Suggest why some BrCH₂CH₂OH forms.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is the **intermediate** in every electrophilic addition?');
  D.notes(s, `YOUR TURN ANSWERS: 1) As for ethene: induced dipole, π → Brδ+, Br–Br → Brδ−, carbocation, Br⁻ lone pair → C⁺; product 1,2-dibromocyclohexane. 2) π → Hδ+, H–Cl → Clδ−, carbocation, Cl⁻ → C⁺; chloroethane. 3) Heterolytic. 4) Water (lone pair on O) can attack the carbocation instead of Br⁻.\nQUICK CHECK: a carbocation.\n${strip('but2ene HCl')} (balanced).`);
  reg(s, 'Practice: mechanism');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.1.3 (h) • electrophilic addition', [
  { q: 'Define an **electrophile**.', marks: 1, ms: 'An electron-pair acceptor (1).' },
  { q: 'Describe the mechanism for ethene reacting with bromine, including all curly arrows.', marks: 4, ms: 'Induced dipole δ+/δ− on Br₂ (1); arrow from C=C to Brδ+ and from Br–Br bond to Brδ− (1); carbocation intermediate (1); arrow from lone pair on Br⁻ to C⁺ (1).' },
  { q: 'Name the type of bond fission that occurs in the Br–Br bond.', marks: 1, ms: 'Heterolytic (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 CARBOCATION STABILITY =======================
reg(D.contentSlide({
  title: 'Carbocation Stability',
  subtitle: 'Specification 4.1.3 (i)',
  tag: '4.1.3 (i)', caption: 'alkyl groups (R) push electron density towards C⁺ and stabilise it',
  draw: (s, p) => {
    const cats = [['primary', ['R', 'H', 'H']], ['secondary', ['R', 'R', 'H']], ['tertiary', ['R', 'R', 'R']]];
    cats.forEach(([n, g], i) => {
      const x = 1.0 + i * 1.8, y = 2.7;
      const P = frag(s, x, y, 0.5, [['C', 0.8, 0], [g[0], 0, 0], [g[1], 1.3, -0.8], [g[2], 1.3, 0.8]], [[0, 1, 1], [0, 2, 1], [0, 3, 1]]);
      plus(s, P[0][0] + 0.02, P[0][1] - 0.32);
      g.forEach((t, k) => { if (t === 'R') { const [ax, ay] = P[k + 1], [bx, by] = P[0]; arrow(s, ax + (bx - ax) * 0.3, ay + (by - ay) * 0.3 + 0.12, ax + (bx - ax) * 0.65, ay + (by - ay) * 0.65 + 0.12, C.blue, 1.25); } });
      label(s, x - 0.3, 3.55, 1.6, `**${n}**`, { size: 11, h: 0.28 });
      label(s, x - 0.3, 3.82, 1.6, `${CAT[n]} alkyl group${CAT[n] > 1 ? 's' : ''}`, { size: 9.5, h: 0.24, color: C.grey });
    });
    arrow(s, 1.0, 4.45, 6.0, 4.45, C.green, 2); label(s, 1.0, 4.5, 5.0, '**increasing stability**', { size: 11, h: 0.28, color: C.green });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, '**tertiary > secondary > primary**', { size: 13, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Carbocations are classified by the number of **alkyl groups** attached to **C⁺**.',
    'Alkyl groups **donate (push) electron density** towards the positive carbon.',
    'This **spreads out** the positive charge, making the carbocation **more stable**.',
    'More alkyl groups → more stable: **tertiary > secondary > primary**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why a tertiary carbocation is more stable than a primary one.',
    steps: [['Alkyl groups', 'three, compared with one'], ['Effect', 'more electron density pushed onto C⁺'], ['Answer', 'charge more spread out: more stable']], size: 11 },
  workedH: 1.75,
  qc: 'Classify the carbocation CH₃CH⁺CH₃.',
  notes: 'QUICK CHECK ANSWER: secondary (two alkyl groups on C⁺).\nSpec 4.1.3 (i): Markownikoff’s rule explained by the relative stabilities of carbocations. Stability order asserted in the build script.',
}), '4.1.3 (i) Carbocation stability');

// ======================= 11 MARKOWNIKOFF =======================
reg(D.contentSlide({
  title: 'Markownikoff’s Rule: Propene and HBr',
  subtitle: 'Specification 4.1.3 (i)',
  tag: '4.1.3 (i)', caption: 'the more stable secondary carbocation leads to the major product',
  draw: (s, p) => {
    label(s, 0.85, 1.45, 5.3, '**Route 1**: H adds to CH₂ end → **secondary** carbocation', { size: 10.5, h: 0.28, align: 'left', color: C.green });
    const A = frag(s, 1.1, 2.15, 0.48, [['H₃C', 0, 0], ['C', 1.3, 0], ['CH₃', 2.6, 0], ['H', 1.3, -0.85]], [[0, 1, 1], [1, 2, 1], [1, 3, 1]], { size: 11 });
    plus(s, A[1][0] + 0.05, A[1][1] + 0.3);
    arrow(s, 2.75, 2.15, 3.45, 2.15, C.green, 1.75);
    skeletal(s, 4.2, 2.3, 0.45, M['2bp']); label(s, 3.85, 2.55, 2.2, '**2-bromopropane** (major)', { size: 10.5, h: 0.28, color: C.green });
    label(s, 0.85, 3.2, 5.3, '**Route 2**: H adds to the middle C → **primary** carbocation', { size: 10.5, h: 0.28, align: 'left', color: C.red });
    const B = frag(s, 1.1, 3.95, 0.48, [['H₃C', 0, 0], ['CH₂', 1.3, 0], ['CH₂', 2.6, 0]], [[0, 1, 1], [1, 2, 1]], { size: 11 });
    plus(s, B[2][0] + 0.3, B[2][1] - 0.25);
    arrow(s, 2.75, 3.95, 3.45, 3.95, C.red, 1.75);
    skeletal(s, 4.25, 4.1, 0.45, M['1bp']); label(s, 3.9, 4.35, 2.2, '**1-bromopropane** (minor)', { size: 10.5, h: 0.28, color: C.red });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, 'H adds to the carbon that **already has more H atoms**.', { size: 11, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'An **unsymmetrical** alkene + HX can give **two** products.',
    '**Markownikoff’s rule:** the **major product** forms via the **more stable carbocation**.',
    'In practice: **H** adds to the C=C carbon with **more hydrogens**; **X** adds to the carbon with fewer.',
    'Both products form; the **minor** product is via the less stable carbocation.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why 2-bromopropane is the major product.',
    steps: [['Intermediate', 'forms via a secondary carbocation'], ['Stability', 'secondary more stable than primary (two alkyl groups)'], ['Answer', 'this route is favoured: major product']], size: 11 },
  workedH: 1.75,
  qc: 'Predict the major product of propene with HCl.',
  notes: `QUICK CHECK ANSWER: 2-chloropropane.\nSpec 4.1.3 (i): Markownikoff’s rule via carbocation stability. ${strip('propene HBr')} (balanced); both products ${F(molFormula(M['2bp']))} (asserted); rule encoded in the build script (propene: ${markownikoff(2, 1)}).`,
}), '4.1.3 (i) Markownikoff');

// ======================= 12 PRACTICE: MAJOR PRODUCTS =======================
{
  const s = D.contentHeader('Practice: Predicting the Major Product', 'Specification 4.1.3 (i) • find the more stable carbocation', { tag: '4.1.3 (i)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '2-methylbut-1-ene, CH₂=C(CH₃)CH₂CH₃, reacts with HBr. Predict the major product.',
    [['Option A', 'H to C1 → tertiary carbocation on C2'], ['Option B', 'H to C2 → primary carbocation on C1'], ['More stable', 'tertiary'], ['Answer', '2-bromo-2-methylbutane (major)']], { size: 13 });
  skeletal(s, 2.2, 5.55, 0.45, M['2b2mb']);
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Predict the major product of but-1-ene with HBr.',
    '**2** Propene reacts with steam (H₃PO₄). Name the major product.',
    '**3** Explain why but-2-ene gives only one product with HBr.',
    '**4** Draw the two carbocations formed from 2-methylpropene and HCl, and classify each.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which carbocation is the **least** stable?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 2-bromobutane (via a secondary carbocation). 2) Propan-2-ol. 3) Symmetrical: both carbocations are secondary and identical, so only 2-bromobutane forms. 4) (CH₃)₃C⁺ tertiary (major route → 2-chloro-2-methylpropane); (CH₃)₂CHCH₂⁺ primary (minor).\nQUICK CHECK: primary.\nMy turn product drawn from an atom graph (${F(molFormula(M['2b2mb']))}); ${strip('mbut HBr')} balanced.`);
  reg(s, 'Practice: major products');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.1.3 (i) • Markownikoff', [
  { q: 'Give the order of stability of primary, secondary and tertiary carbocations.', marks: 1, ms: 'Tertiary > secondary > primary (1).' },
  { q: 'Explain why alkyl groups stabilise carbocations.', marks: 2, ms: 'Alkyl groups donate / push electron density towards C⁺ (1); spreads (reduces) the positive charge (1).' },
  { q: 'Propene reacts with HBr. Name the major product and explain why it is the major product.', marks: 3, ms: '2-bromopropane (1); formed via a secondary carbocation (1); more stable than the primary carbocation (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 ADDITION POLYMERS =======================
reg(D.contentSlide({
  title: 'Addition Polymerisation',
  subtitle: 'Specification 4.1.3 (j)',
  tag: '4.1.3 (j)', caption: 'open the C=C, draw two carbons with extension bonds, add brackets and n',
  draw: (s, p) => {
    MONO.slice(1, 3).forEach(([n, pn, g], i) => {
      const y = 2.1 + i * 1.75;
      label(s, 0.75, y - 0.62, 5.5, `**${n}** → **${pn}**`, { size: 11, h: 0.28, align: 'left', color: C.blue });
      const m = frag(s, 1.15, y + 0.1, 0.45, [['C', 0, 0], ['C', 1.3, 0], [txt(g[0]), -0.6, -0.8], [txt(g[1]), -0.6, 0.8], [txt(g[2]), 1.9, -0.8], [txt(g[3]), 1.9, 0.8]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], { size: 11 });
      label(s, 0.55, m[0][1] - 0.14, 0.4, '**n**', { size: 12, h: 0.28 });
      arrow(s, 2.5, y + 0.1, 3.2, y + 0.1, C.ink, 1.75);
      const r = frag(s, 3.75, y + 0.1, 0.45, [['C', 0, 0], ['C', 1.3, 0], [txt(g[0]), 0, -1.0], [txt(g[1]), 0, 1.0], [txt(g[2]), 1.3, -1.0], [txt(g[3]), 1.3, 1.0], ['', -0.9, 0], ['', 2.2, 0]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1], [0, 6, 1], [1, 7, 1]], { size: 11 });
      [[r[0][0] - 0.25, 1], [r[1][0] + 0.25, -1]].forEach(([bx, dir]) => { line(s, bx, y - 0.4, bx, y + 0.6, C.ink, 1.5); line(s, bx, y - 0.4, bx + dir * 0.08, y - 0.4, C.ink, 1.5); line(s, bx, y + 0.6, bx + dir * 0.08, y + 0.6, C.ink, 1.5); });
      label(s, r[1][0] + 0.3, y + 0.45, 0.3, '**n**', { size: 12, h: 0.28 });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Addition polymer:** many alkene **monomers** join; the C=C opens and they link with C–C bonds.',
    'The polymer is **saturated**: **no C=C** in the chain.',
    '**Repeat unit:** the two carbons from one monomer, with **extension bonds** through square brackets and **n**.',
    'Polymer and monomer have the **same empirical formula**.',
  ],
  worked: { head: 'Exam technique', q: 'Draw the repeat unit of poly(chloroethene).',
    steps: [['Monomer', 'CH₂=CHCl'], ['Open C=C', 'two carbons, single bond'], ['Answer', '[–CH₂–CHCl–]ₙ with extension bonds']], size: 11 },
  workedH: 1.75,
  qc: 'Why is poly(ethene) unreactive even though ethene is reactive?',
  notes: `QUICK CHECK ANSWER: the polymer has no C=C (saturated): only strong, non-polar C–C and C–H σ-bonds.\nSpec 4.1.3 (j): addition polymerisation: repeat units, polymer from monomer and monomer from polymer. Monomer formulae asserted: ${MONO.map(r => `${r[0]} ${F(r[3])}`).join(', ')}.`,
}), '4.1.3 (j) Addition polymers');

// ======================= 15 PRACTICE: POLYMERS =======================
{
  const s = D.contentHeader('Practice: Polymers and Chain Length', 'Specification 4.1.3 (j) • two-carbon repeat unit • n = Mᵣ(polymer) ÷ Mᵣ(monomer)', { tag: '4.1.3 (j)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A sample of poly(propene) has Mᵣ = 210 000. How many monomer units are in one chain?',
    [['Monomer', `propene ${F('C3H6')}, Mᵣ = 42.0`], ['n', '210 000 ÷ 42.0'], ['Answer', `${nPP} monomer units`]], { size: 13.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the repeat unit of PTFE and name its monomer.',
    '**2** A polymer has the repeat unit –CH₂–CH(CN)–. Draw the monomer.',
    '**3** A PVC sample has Mᵣ = 125 000. Calculate n.',
    '**4** Draw two repeat units of poly(propene).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why do poly(propene) and propene have the same **empirical** formula?');
  D.notes(s, `YOUR TURN ANSWERS: 1) [–CF₂–CF₂–]ₙ; tetrafluoroethene, CF₂=CF₂. 2) CH₂=CH(CN) (propenenitrile). 3) 125 000 ÷ 62.5 = ${nPVC}. 4) –CH₂–CH(CH₃)–CH₂–CH(CH₃)– (methyl groups on alternate carbons).\nQUICK CHECK: no atoms are lost or gained when monomers add together.\nMᵣ values from the OCR data sheet (asserted).`);
  reg(s, 'Practice: polymers');
}

// ======================= 16 WASTE POLYMERS =======================
reg(D.contentSlide({
  title: 'Dealing with Waste Polymers',
  subtitle: 'Specification 4.1.3 (k)',
  tag: '4.1.3 (k)', caption: 'polymers are non-biodegradable: chemists reuse them rather than landfill them',
  draw: (s, p) => {
    const items = [
      ['Recycling', 'sort by type, melt and remould', 'E3F2FD'],
      ['Combustion for energy', 'burn to generate electricity', 'FDECEC'],
      ['Feedstock recycling', 'crack into monomers / chemicals for new plastics', 'E8F5E9'],
      ['Removing toxic gases', 'PVC releases HCl: absorb with a base', 'FFF3E0'],
    ];
    items.forEach(([h, t, f], i) => {
      const y = 1.5 + i * 0.85;
      box(s, 0.75, y, 5.5, 0.72, f, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, 0.9, y, 2.0, `**${h}**`, { size: 11, h: 0.72, align: 'left', color: C.ink });
      label(s, 2.9, y, 3.25, t, { size: 10.5, h: 0.72, align: 'left' });
    });
    box(s, 0.75, 4.95, 5.5, 0.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.95, 5.3, `**${strip('scrub CaO')}**`, { size: 12, h: 0.7 });
  },
  head: 'Key ideas',
  lines: [
    'Addition polymers are **unreactive**: they do not break down in **landfill**.',
    '**Combustion for energy** saves fossil fuels but releases **CO₂**.',
    'Burning **PVC** releases **toxic HCl**: removed by **gas scrubbers** with a **base** (e.g. CaO).',
    '**Feedstock recycling:** waste polymers are processed into chemicals used to make **new plastics**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why PVC waste needs extra treatment when burned.',
    steps: [['Product', 'HCl gas forms'], ['Hazard', 'toxic and acidic'], ['Answer', 'remove with a base in a scrubber (e.g. CaO)']], size: 11 },
  workedH: 1.75,
  qc: 'Give one sustainability benefit of feedstock recycling.',
  notes: `QUICK CHECK ANSWER: reduces the use of finite crude oil for new plastics (and reduces landfill).\nSpec 4.1.3 (k): benefits for sustainability of processing waste polymers: combustion for energy production; use as an organic feedstock; removal of toxic waste products such as HCl. ${strip('PVC burn')}; ${strip('scrub CaO')}; ${strip('scrub NaOH')} (balanced).`,
}), '4.1.3 (k) Waste polymers');

// ======================= 17 BIODEGRADABLE =======================
reg(D.contentSlide({
  title: 'Biodegradable and Photodegradable Polymers',
  subtitle: 'Specification 4.1.3 (l)',
  tag: '4.1.3 (l)', caption: 'new polymers designed to break down after use',
  draw: (s, p) => {
    const col = (x, head, fill, border, items, hc) => {
      box(s, x, 1.5, 2.65, 4.15, fill, border, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, x, 1.6, 2.65, `**${head}**`, { size: 12.5, h: 0.35, color: hc });
      s.addText(D.para(items, { size: 10.5 }), { x: x + 0.15, y: 2.05, w: 2.35, h: 3.5, valign: 'top', margin: 0, fontFace: 'Calibri', paraSpaceAfter: 4 });
    };
    col(0.75, 'Biodegradable', 'E8F5E9', '9CCC9C', ['Broken down by **microorganisms** into CO₂, water and biomass.', 'Made from **plant starch** or cellulose (renewable), e.g. compostable bags.', 'Need the right conditions (composting).'], C.green);
    col(3.6, 'Photodegradable', 'FFF3E0', 'F1C27D', ['Contain bonds (e.g. **C=O**) that **absorb light**.', 'Light energy **breaks** the polymer chains.', 'Must be **exposed to light**: not buried in landfill.'], 'E07B00');
  },
  head: 'Key ideas',
  lines: [
    '**Biodegradable** polymers are broken down by **microorganisms**.',
    'Often made from **renewable** plant materials (starch, cellulose).',
    '**Photodegradable** polymers break down when they **absorb light**.',
    'Both reduce long-term waste, but need the **right conditions** and may cost more.',
  ],
  worked: { head: 'Exam technique', q: 'Give one advantage and one disadvantage of biodegradable polymers.',
    steps: [['Advantage', 'break down: less landfill; renewable source'], ['Disadvantage', 'need specific conditions / may be weaker or costlier'], ['Answer', 'one of each, clearly labelled']], size: 11 },
  workedH: 1.75,
  qc: 'Why will a photodegradable polymer not break down in a landfill site?',
  notes: 'QUICK CHECK ANSWER: it is buried, so it is not exposed to light.\nSpec 4.1.3 (l): biodegradable and photodegradable polymers.',
}), '4.1.3 (l) Degradable polymers');

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.1.3 (j)–(l) • polymers', [
  { q: 'Draw the repeat unit of poly(propene).', marks: 1, ms: '[–CH₂–CH(CH₃)–]ₙ with extension bonds (1).' },
  { q: 'Calculate n for a PTFE chain with Mᵣ = 500 000.', marks: 1, ms: `500 000 ÷ 100.0 = ${nPTFE} (1).` },
  { q: 'Give two ways of processing waste polymers.', marks: 2, ms: 'Any two: combustion for energy; feedstock recycling; mechanical recycling (1 each).' },
  { q: 'Explain how photodegradable polymers break down.', marks: 2, ms: 'Contain bonds (e.g. C=O) that absorb light (1); energy breaks the polymer chains (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Electrophile', 'Electron-pair acceptor.'],
  ['Electrophilic addition', 'Electrophile adds across C=C.'],
  ['Induced dipole', 'π-electrons polarise Br₂.'],
  ['Carbocation', 'Ion with a positive carbon.'],
  ['Heterolytic fission', 'Both electrons to one atom.'],
  ['Curly arrow', 'Movement of an electron pair.'],
  ['Primary / secondary / tertiary', '1 / 2 / 3 alkyl groups on C⁺.'],
  ['Carbocation stability', 'Tertiary > secondary > primary.'],
  ['Markownikoff’s rule', 'Major product via the more stable carbocation.'],
  ['Major product', 'Formed via the more stable intermediate.'],
  ['Addition polymer', 'Monomers join; C=C opens.'],
  ['Repeat unit', 'Two carbons in brackets with n.'],
  ['Feedstock recycling', 'Polymer waste → chemicals for new plastics.'],
  ['Gas scrubbing', 'Base removes HCl from burning PVC.'],
  ['Biodegradable', 'Broken down by microorganisms.'],
  ['Photodegradable', 'Broken down by absorbing light.'],
], { notes: 'Cover-and-recall. Mechanism: dipole → two arrows → C⁺ → lone pair arrow.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Propene, CH₂=CHCH₃, reacts with hydrogen bromide. Propene is also used to make poly(propene).', [
  { l: 'a', q: 'Define the term **electrophile**.', marks: 1, ms: 'Electron-pair acceptor (1).' },
  { l: 'b', q: 'Draw the mechanism for propene with HBr to form the major product. Show curly arrows and relevant dipoles.', marks: 4, ms: 'Hδ+–Brδ− and arrow from C=C to H (1); arrow from H–Br bond to Br (1); secondary carbocation (1); lone pair on Br⁻ to C⁺ (1).' },
  { l: 'c', q: 'Explain why 2-bromopropane is the major product.', marks: 2, ms: 'Formed via a secondary carbocation (1); more stable than primary (more alkyl groups donate electron density) (1).' },
  { l: 'd', q: 'Draw the repeat unit of poly(propene).', marks: 1, ms: '[–CH₂–CH(CH₃)–]ₙ (1).' },
  { l: 'e', q: 'A chain of poly(propene) has Mᵣ = 210 000. Calculate the number of monomer units.', marks: 2, ms: 'Mᵣ(propene) = 42.0 (1); 210 000 ÷ 42.0 = 5000 (1).' },
  { l: 'f', q: 'Describe two ways of processing waste poly(propene) and one benefit for sustainability.', marks: 3, ms: 'Combustion for energy (1); feedstock recycling / mechanical recycling (1); saves crude oil / reduces landfill (1).' },
], 13, { subtitle: 'Specification 4.1.3 (h)–(l) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define electrophile and carbocation, and state what a curly arrow shows.', marks: 3, ms: 'Electron-pair acceptor (1); ion with a positively charged carbon (1); movement of an electron pair (1).' },
  { n: '2', q: 'Explain the order of stability of primary, secondary and tertiary carbocations.', marks: 3, ms: 'Tertiary > secondary > primary (1); alkyl groups donate electron density (1); spreads the positive charge (1).' },
  { n: '3', q: 'Draw the repeat unit of PVC and explain why burning PVC waste needs extra treatment.', marks: 3, ms: '[–CH₂–CHCl–]ₙ (1); HCl (toxic, acidic) is released (1); removed by a base in a scrubber (1).' },
  { n: '4', q: 'Calculate the number of monomer units in a PTFE chain of Mᵣ 500 000.', marks: 2, ms: 'Mᵣ(C₂F₄) = 100.0 (1); 5000 (1).' },
  { n: '5', q: '**Extended response.** Describe and explain the mechanism of the reaction between but-1-ene and HBr, including why two products form and which is major.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'HBr polar: Hδ+, Brδ−; the π-bond is electron-rich.',
    'Arrow from C=C to Hδ+; arrow from H–Br bond to Br (heterolytic fission).',
    'Carbocation intermediate and Br⁻; arrow from lone pair on Br⁻ to C⁺.',
    'Two carbocations possible: secondary (H on C1) or primary (H on C2).',
    'Secondary more stable: alkyl groups donate electron density.',
    'Major product 2-bromobutane; minor 1-bromobutane (Markownikoff).',
  ], 'Level 3 answers give a correct mechanism with all arrows and charges AND explain both products with carbocation stability.');
}
D.homework('Answer every question. Draw every curly arrow from a bond or lone pair.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.1.3_B_AlkenesMechanismPolymers.pptx')).then(() => { console.log(SLIDES.join('\n')); });
