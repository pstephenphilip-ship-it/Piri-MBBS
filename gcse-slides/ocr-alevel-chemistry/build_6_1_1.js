// build_6_1_1.js — OCR A Level Chemistry A (H432) 6.1.1 Aromatic compounds:
// Kekulé and delocalised models of benzene and the evidence; naming; electrophilic substitution (nitration,
// halogenation, Friedel–Crafts alkylation and acylation) and mechanisms; resistance to addition;
// phenol: acidity, bromination and nitration; directing effects.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_1_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '6.1.1',
  title: 'Aromatic compounds',
  subtitle: 'Benzene’s structure, electrophilic substitution, phenol and directing groups',
  specRange: '6.1.1 (a)–(l)',
  paper: 'Papers 2 and 3',
  keywords: ['Benzene', 'Delocalisation', 'Electrophilic substitution', 'Halogen carrier', 'Phenol', 'Directing groups'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits, curly } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= EQUATIONS (checked) =======================
eq('nitration', [[1, 'C6H6', 'l'], [1, 'HNO3', 'l']], [[1, 'C6H5NO2', 'l'], [1, 'H2O', 'l']]);
eq('NO2+', [[1, 'HNO3', 'l'], [1, 'H2SO4', 'l']], [[1, 'NO2^+', 'l'], [1, 'HSO4^-', 'l'], [1, 'H2O', 'l']]);
eq('regen H2SO4', [[1, 'H^+', 'l'], [1, 'HSO4^-', 'l']], [[1, 'H2SO4', 'l']]);
eq('bromination', [[1, 'C6H6', 'l'], [1, 'Br2', 'l']], [[1, 'C6H5Br', 'l'], [1, 'HBr', 'g']]);
eq('Br+', [[1, 'Br2', 'l'], [1, 'FeBr3', 's']], [[1, 'Br^+', 'l'], [1, 'FeBr4^-', 'l']]);
eq('regen FeBr3', [[1, 'H^+', 'l'], [1, 'FeBr4^-', 'l']], [[1, 'FeBr3', 's'], [1, 'HBr', 'g']]);
eq('chlorination', [[1, 'C6H6', 'l'], [1, 'Cl2', 'g']], [[1, 'C6H5Cl', 'l'], [1, 'HCl', 'g']]);
eq('alkylation', [[1, 'C6H6', 'l'], [1, 'C2H5Cl', 'l']], [[1, 'C6H5C2H5', 'l'], [1, 'HCl', 'g']]);
eq('R+', [[1, 'C2H5Cl', 'l'], [1, 'AlCl3', 's']], [[1, 'C2H5^+', 'l'], [1, 'AlCl4^-', 'l']]);
eq('acylation', [[1, 'C6H6', 'l'], [1, 'CH3COCl', 'l']], [[1, 'C6H5COCH3', 'l'], [1, 'HCl', 'g']]);
eq('RCO+', [[1, 'CH3COCl', 'l'], [1, 'AlCl3', 's']], [[1, 'CH3CO^+', 'l'], [1, 'AlCl4^-', 'l']]);
eq('regen AlCl3', [[1, 'H^+', 'l'], [1, 'AlCl4^-', 'l']], [[1, 'AlCl3', 's'], [1, 'HCl', 'g']]);
eq('phenol NaOH', [[1, 'C6H5OH', 's'], [1, 'NaOH', 'aq']], [[1, 'C6H5ONa', 'aq'], [1, 'H2O', 'l']]);
eq('phenol Br2', [[1, 'C6H5OH', 'aq'], [3, 'Br2', 'aq']], [[1, 'C6H2Br3OH', 's'], [3, 'HBr', 'aq']]);
eq('phenol HNO3', [[1, 'C6H5OH', 's'], [1, 'HNO3', 'aq']], [[1, 'C6H4(OH)NO2', 's'], [1, 'H2O', 'l']]);
eq('nitrobenzene Br2', [[1, 'C6H5NO2', 'l'], [1, 'Br2', 'l']], [[1, 'C6H4BrNO2', 'l'], [1, 'HBr', 'g']]);
eq('hydrogenation', [[1, 'C6H6', 'l'], [3, 'H2', 'g']], [[1, 'C6H12', 'l']]);
eq('cyclohexene H2', [[1, 'C6H10', 'l'], [1, 'H2', 'g']], [[1, 'C6H12', 'l']]);
eq('acid carbonate', [[2, 'CH3COOH', 'aq'], [1, 'Na2CO3', 'aq']], [[2, 'CH3COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('cyclohexene Br2', [[1, 'C6H10', 'l'], [1, 'Br2', 'aq']], [[1, 'C6H10Br2', 'l']]);

// ======================= EVIDENCE (checked) =======================
const dHcyc = -120, dHbenz = -208;
const kekule = 3 * dHcyc; calc('Kekulé predicted', kekule, -360);
const stab = dHbenz - kekule; calc('stabilisation', stab, 152);
const BL = [['C–C (alkane)', 0.154], ['benzene C–C', 0.139], ['C=C (alkene)', 0.134]];
assert(BL[1][1] < BL[0][1] && BL[1][1] > BL[2][1], 'benzene bond between single and double');
calc('R1 stab', -208 - 3 * -120, 152);
calc('FQ stab', -208 - 3 * -119, 149);

// ======================= DIRECTING EFFECTS (checked) =======================
const DIR = { OH: [2, 4], NH2: [2, 4], NO2: [3] };
function substitute(group, n = 1) { const d = DIR[group]; const pos = d[0] === 3 ? [3, 5] : [2, 4, 6]; return pos.slice(0, n); }
assert.deepStrictEqual(substitute('NO2'), [3]); assert.deepStrictEqual(substitute('OH', 3), [2, 4, 6]); assert.deepStrictEqual(substitute('NH2', 3), [2, 4, 6]);
calc('Br on phenol', substitute('OH', 3).length, 3);
// pKa values (typical)
const PKA = [['ethanol', 16.0], ['phenol', 9.9], ['ethanoic acid', 4.76]];
for (let i = 1; i < PKA.length; i++) assert(PKA[i][1] < PKA[i - 1][1]);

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
// benzene ring: pointy top; vertex k at angle −90° + 60k (k = 0 top, clockwise)
const V = (cx, cy, r, k) => { const a = (-90 + 60 * k) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
function ring(s, cx, cy, r, o = {}) {
  for (let k = 0; k < 6; k++) { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r, k + 1); line(s, x1, y1, x2, y2, C.ink, 1.75); }
  if (o.kekule) [0, 2, 4].forEach(k => { const [x1, y1] = V(cx, cy, r * 0.78, k), [x2, y2] = V(cx, cy, r * 0.78, k + 1); line(s, x1, y1, x2, y2, C.ink, 1.75); });
  else if (o.horseshoe) arcPts(s, cx, cy, r * 0.55, -35, 215, C.ink);
  else s.addShape(SH.OVAL, { x: cx - r * 0.58, y: cy - r * 0.58, w: r * 1.16, h: r * 1.16, fill: { type: 'none' }, line: { color: C.ink, width: 1.75 } });
  (o.subs || []).forEach(([k, t, col]) => { const [x1, y1] = V(cx, cy, r, k), [x2, y2] = V(cx, cy, r + 0.32, k); line(s, x1, y1, x2, y2, C.ink, 1.75); const [lx, ly] = V(cx, cy, r + 0.52, k); label(s, lx - 0.4, ly - 0.13, 0.8, `**${t}**`, { size: o.size || 10.5, h: 0.26, color: col || (/O|N/.test(t) ? 'C62828' : '2E7D32') }); });
}
function arcPts(s, cx, cy, rr, a0, a1, col) { let prev = null; for (let a = a0; a <= a1 + 0.01; a += 10) { const t = a * Math.PI / 180, p = [cx + rr * Math.cos(t), cy + rr * Math.sin(t)]; if (prev) line(s, prev[0], prev[1], p[0], p[1], col, 1.75); prev = p; } }
// electrophilic substitution mechanism, three stages
function mech(s, x, y, E, o = {}) {
  const r = 0.45, c1 = [x + 0.55, y + 0.75];
  ring(s, c1[0], c1[1], r);
  label(s, x + 1.2, y + 0.05, 0.7, `**${E}**`, { size: 12, h: 0.3, color: C.red });
  curly(s, c1[0] + 0.12, c1[1] - 0.2, x + 1.3, y + 0.25, -0.25, C.red);
  line(s, x + 1.65, y + 0.75, x + 2.05, y + 0.75, C.ink, 1.5, { head: true });
  const c2 = [x + 2.75, y + 0.85];
  ring(s, c2[0], c2[1], r, { horseshoe: true });
  label(s, c2[0] - 0.15, c2[1] - 0.05, 0.3, '**+**', { size: 12, h: 0.26, color: C.red });
  const [tx, ty] = V(c2[0], c2[1], r, 0);
  line(s, tx, ty, tx - 0.32, ty - 0.3, C.ink, 1.5); label(s, tx - 0.58, ty - 0.52, 0.3, '**H**', { size: 10.5, h: 0.24 });
  line(s, tx, ty, tx + 0.32, ty - 0.3, C.ink, 1.5); label(s, tx + 0.22, ty - 0.55, 0.8, `**${o.Eg || E.replace('⁺', '')}**`, { size: 10.5, h: 0.24, color: '2E7D32', align: 'left' });
  curly(s, tx - 0.16, ty - 0.15, c2[0] - 0.05, c2[1] - 0.25, 0.22, C.red);
  label(s, x + 2.15, y + 1.45, 1.3, 'intermediate', { size: 8.5, h: 0.22, color: C.grey });
  line(s, x + 3.5, y + 0.75, x + 3.9, y + 0.75, C.ink, 1.5, { head: true });
  const c3 = [x + 4.55, y + 0.85];
  ring(s, c3[0], c3[1], r, { subs: [[0, o.Eg || E.replace('⁺', '')]] , size: 10 });
  label(s, x + 4.85, y + 1.35, 0.6, '**+ H⁺**', { size: 11, h: 0.26 });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Aromatic compounds',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: '⌬', text: 'Benzene’s structure, electrophilic substitution, phenol and directing groups' },
    { icon: '✓', text: 'Every equation is balanced and the stabilisation energy and directing positions are checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.1.1 Aromatic compounds: (a) Kekulé and delocalised models; (b) evidence: bond lengths, hydrogenation enthalpy, resistance to reaction; (c) naming aromatic compounds; (d) electrophilic substitution: nitration, halogenation (halogen carrier), (e) mechanisms; (f) Friedel–Crafts alkylation and acylation; (g) the lack of reactivity of benzene with bromine compared with alkenes; (h) weak acidity of phenols; (i) bromination and nitration of phenol; (j) relative ease of substitution of phenol vs benzene (lone pair delocalised); (k) phenols as antiseptics / uses; (l) 2- and 4-directing (OH, NH₂) and 3-directing (NO₂) groups. Letters from memory: see SPEC_6_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.1.1 (a)', text: 'Compare the **Kekulé** and **delocalised** models of benzene.' },
  { code: '6.1.1 (b)', text: 'Use **bond lengths**, **hydrogenation enthalpy** and **reactivity** as evidence.' },
  { code: '6.1.1 (c)', text: '**Name** aromatic compounds.' },
  { code: '6.1.1 (d)(e)', text: 'Describe **nitration** and **halogenation**, with mechanisms.' },
  { code: '6.1.1 (f)', text: 'Describe **Friedel–Crafts** alkylation and acylation.' },
  { code: '6.1.1 (g)', text: 'Explain why benzene **resists addition** of bromine.' },
  { code: '6.1.1 (h)–(j)', text: 'Explain the **acidity** and **reactivity** of phenol.' },
  { code: '6.1.1 (l)', text: 'Predict substitution positions using **directing groups**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.1.1 (a)–(l), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.1.1', [
  'Builds on **alkenes** and **electrophilic addition** (4.1.3) and **bond enthalpies** (3.2.1).',
  'Friedel–Crafts reactions return in **C–C bond formation** (6.2.4).',
  'Phenylamine and azo compounds link to **amines** (6.2.1).',
  'Exam errors: curly arrow **from the ring** (not an H); forgetting to **regenerate** the catalyst; horseshoe drawn **through** the sp³ carbon.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.3 • alkenes', q: 'What is a **π bond** and how is it formed?' },
  { from: '4.1.3 • addition', q: 'Name the mechanism for ethene + bromine.' },
  { from: '4.1.3 • test', q: 'Describe the test for an alkene.' },
  { from: '3.2.1 • ΔH', q: 'Is hydrogenation of an alkene exothermic or endothermic?' },
  { from: '4.1.3 • electrophile', q: 'Define the term **electrophile**.' },
  { from: '5.1.3 • acids', q: 'Which is the stronger acid: pKa 4.8 or pKa 9.9?' },
], { subtitle: 'Recall from 3.2.1, 4.1.3 and 5.1.3 • 6 minutes • no notes', notes: 'ANSWERS\n1. A bond formed by sideways overlap of p orbitals above and below the plane of the bonding atoms.\n2. Electrophilic addition.\n3. Add bromine water: orange → colourless.\n4. Exothermic.\n5. An electron-pair acceptor.\n6. pKa 4.8 (smaller pKa = stronger acid).' }), 'Retrieval starter');

// ======================= 5 MODELS =======================
reg(D.contentSlide({
  title: 'Models of Benzene',
  subtitle: 'Specification 6.1.1 (a)',
  tag: '6.1.1 (a)', caption: 'Kekulé: alternating single and double bonds; delocalised: a ring of π electrons above and below the plane',
  draw: (s, p) => {
    ring(s, 2.0, 2.45, 0.75, { kekule: true }); label(s, 1.1, 3.4, 1.8, '**Kekulé** (1865)', { size: 11, h: 0.28 });
    ring(s, 5.0, 2.45, 0.75); label(s, 4.1, 3.4, 1.8, '**delocalised**', { size: 11, h: 0.28 });
    cream(s, 0.85, 3.95, 5.3, 1.7, ['Each C: 3 σ bonds (2 C, 1 H) in a planar ring, 120°.', 'The 4th electron of each C is in a **p orbital**.', 'p orbitals overlap **sideways all round** the ring:', '6 **delocalised π electrons**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Benzene is C₆H₆: a **planar hexagon** of carbon atoms.',
    '**Kekulé model:** three C=C and three C–C bonds alternating.',
    '**Delocalised model:** p orbitals overlap to form **π-bonding rings** above and below the plane.',
    'All six C–C bonds are **identical**.',
  ],
  worked: { head: 'Exam technique', q: 'Describe the bonding in benzene (delocalised model).',
    steps: [['σ', 'each C forms 3 σ bonds; planar, 120°'], ['p orbitals', 'one p electron per C, overlap sideways'], ['Answer', 'delocalised ring of 6 π electrons above and below the plane']], size: 10.5 },
  workedH: 1.75,
  qc: 'How many delocalised electrons are there in benzene?',
  notes: 'QUICK CHECK ANSWER: six (one from each carbon atom).\nSpec 6.1.1 (a).',
}), '6.1.1 (a) Models');

// ======================= 6 EVIDENCE: BOND LENGTHS AND REACTIVITY =======================
reg(D.contentSlide({
  title: 'Evidence Against the Kekulé Model',
  subtitle: 'Specification 6.1.1 (b) and (g)',
  tag: '6.1.1 (b)', caption: 'bond lengths / nm: all six C–C bonds in benzene are the same length',
  draw: (s, p) => {
    BL.forEach(([n, v], i) => {
      const y = 1.7 + i * 0.6, w = (v - 0.12) / 0.04 * 3.6;
      label(s, 0.85, y, 1.4, `**${n}**`, { size: 10.5, h: 0.4, align: 'left' });
      box(s, 2.3, y + 0.05, w, 0.3, i === 1 ? C.blue : 'B39DDB', null);
      label(s, 2.35 + w, y, 0.8, v.toFixed(3), { size: 10, h: 0.4, align: 'left' });
    });
    table(s, 0.85, 3.65, 5.3, [1.7, 1.8, 1.8], ['Test', 'cyclohexene', 'benzene'], [['bromine water', 'decolourised', 'no reaction'], ['mechanism', 'electrophilic addition', 'needs halogen carrier: substitution']], { size: 10.5, rowH: 0.44 });
    label(s, 2.3, 3.25, 3.8, 'bar length ∝ (bond length − 0.120 nm)', { size: 8.5, h: 0.22, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Bond lengths:** all 0.139 nm, between C–C and C=C (X-ray diffraction).',
    'Kekulé predicts **two** lengths: 0.154 and 0.134 nm.',
    '**Reactivity:** benzene does **not** decolourise bromine water.',
    'Kekulé would predict addition, like an alkene.',
  ],
  worked: { head: 'Exam technique', q: 'Explain how bond-length data disprove the Kekulé model.',
    steps: [['Kekulé', 'three short C=C and three long C–C'], ['Data', 'all six bonds 0.139 nm'], ['Answer', 'bonds identical: electrons delocalised']], size: 11 },
  workedH: 1.75,
  qc: 'Which experimental technique measures bond lengths in benzene?',
  notes: `QUICK CHECK ANSWER: X-ray diffraction.\nSpec 6.1.1 (b)(g). Typical bond lengths; benzene value asserted to lie between the single and double values. Cyclohexene + Br₂: ${EQ['cyclohexene Br2']}.`,
}), '6.1.1 (b) Evidence');

// ======================= 7 HYDROGENATION ENTHALPY =======================
reg(D.contentSlide({
  title: 'Evidence: Enthalpy of Hydrogenation',
  subtitle: 'Specification 6.1.1 (b)',
  tag: '6.1.1 (b)', caption: 'benzene is 152 kJ mol⁻¹ more stable than the Kekulé structure predicts (drawn to scale)',
  draw: (s, p) => {
    const Y = e => 5.2 - e / 400 * 3.4;
    [[0, 'cyclohexane, C₆H₁₂', C.ink], [-dHbenz, 'benzene + 3H₂', C.blue], [-kekule, '"cyclohexa-1,3,5-triene" + 3H₂ (Kekulé)', C.red]].forEach(([e, t, col]) => { line(s, 1.0, Y(e), 6.0, Y(e), col, 2); label(s, 2.7, Y(e) - 0.27, 3.3, t, { size: 9.5, h: 0.24, align: 'right', color: col }); });
    line(s, 1.4, Y(-kekule), 1.4, Y(0), C.red, 1.5, { head: true }); label(s, 0.85, Y(180) - 0.2, 0.55, `${kekule}`, { size: 9.5, h: 0.4, color: C.red });
    line(s, 2.3, Y(-dHbenz), 2.3, Y(0), C.blue, 1.5, { head: true }); label(s, 1.55, Y(100) - 0.2, 0.7, `${dHbenz}`, { size: 9.5, h: 0.4, color: C.blue });
    line(s, 3.0, Y(-kekule), 3.0, Y(-dHbenz), C.green, 1.5, { head: true, tail: true }); label(s, 3.1, Y(284) - 0.13, 2.5, `**${stab} kJ mol⁻¹ more stable**`, { size: 10, h: 0.26, color: C.green, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    `Cyclohexene + H₂: ΔH = **${dHcyc}** kJ mol⁻¹ (one C=C).`,
    `Kekulé (three C=C) predicts 3 × (${dHcyc}) = **${kekule}** kJ mol⁻¹.`,
    `Actual value for benzene: **${dHbenz}** kJ mol⁻¹.`,
    `Benzene is **${stab} kJ mol⁻¹** more stable: **delocalisation energy**.`,
  ],
  worked: { head: 'Worked example', q: 'Calculate the extra stability of benzene from the data.',
    steps: [['Predicted', `3 × ${dHcyc} = ${kekule}`], ['Actual', `${dHbenz}`], ['Answer', `${dHbenz} − (${kekule}) = ${stab} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does a less exothermic hydrogenation show that benzene is more stable?',
  notes: `QUICK CHECK ANSWER: less energy is released because benzene starts at a lower energy (it is more stable) than the Kekulé structure.\nSpec 6.1.1 (b). ${EQ.hydrogenation}; ${EQ['cyclohexene H2']}. Values asserted: predicted ${kekule}, stabilisation ${stab} kJ mol⁻¹.`,
}), '6.1.1 (b) Hydrogenation');

// ======================= 8 NAMING =======================
reg(D.contentSlide({
  title: 'Naming Aromatic Compounds',
  subtitle: 'Specification 6.1.1 (c)',
  tag: '6.1.1 (c)', caption: 'benzene as the parent name, or phenyl (C₆H₅–) as a substituent',
  draw: (s, p) => {
    const items = [[[[0, 'CH₃']], 'methylbenzene'], [[[0, 'NO₂']], 'nitrobenzene'], [[[0, 'COOH']], 'benzoic acid'], [[[0, 'OH']], 'phenol'], [[[0, 'NH₂']], 'phenylamine'], [[[0, 'NO₂'], [2, 'NO₂']], '1,3-dinitrobenzene']];
    items.forEach(([subs, name], i) => { const cx = 1.5 + (i % 3) * 1.8, cy = 2.25 + Math.floor(i / 3) * 1.75; ring(s, cx, cy, 0.38, { subs, size: 9 }); label(s, cx - 0.85, cy + 0.5, 1.7, `**${name}**`, { size: 9.5, h: 0.26 }); });
  },
  head: 'Key ideas',
  lines: [
    'Most substituents are **prefixes**: chloro-, bromo-, nitro-, methyl- + **benzene**.',
    'Some have special names: **phenol** (–OH), **benzoic acid** (–COOH), **phenylamine** (–NH₂).',
    '**Phenyl**, C₆H₅–, is used when the ring is a substituent (e.g. phenylethanone).',
    'Number the ring to give the **lowest** numbers; the special group is carbon 1.',
  ],
  worked: { head: 'Worked example', q: 'Name the compound with –OH on C1 and –CH₃ on C2.',
    steps: [['Parent', 'phenol (OH on C1)'], ['Substituent', 'methyl on C2'], ['Answer', '2-methylphenol']], size: 11 },
  workedH: 1.75,
  qc: 'Name C₆H₅COCH₃.',
  notes: 'QUICK CHECK ANSWER: phenylethanone.\nSpec 6.1.1 (c).',
}), '6.1.1 (c) Naming');

// ======================= 9 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Structure and Evidence', 'Specification 6.1.1 (a)–(c)', { tag: '6.1.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain three pieces of evidence that benzene is not cyclohexa-1,3,5-triene.',
    [['Bonds', 'all C–C 0.139 nm (Kekulé: two lengths)'], ['Enthalpy', `ΔhydH ${dHbenz}, not ${kekule}: ${stab} kJ mol⁻¹ more stable`], ['Bromine', 'no decolourisation of bromine water'], ['Answer', 'π electrons delocalised, not localised C=C']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Name: C₆H₅Cl; C₆H₅CH₂CH₃; C₆H₄(NO₂)₂ with groups on C1 and C4.',
    '**2** Draw 4-nitrophenol.',
    '**3** Cyclohexene ΔhydH = −119 kJ mol⁻¹; benzene −208. Calculate the delocalisation energy.',
    '**4** Describe how the p orbitals in benzene overlap.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is benzene described as **planar**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) chlorobenzene; ethylbenzene; 1,4-dinitrobenzene. 2) Ring with OH on C1 and NO₂ on C4. 3) 3 × (−119) = −357; −208 − (−357) = 149 kJ mol⁻¹. 4) Sideways, all around the ring, forming π-electron rings above and below the plane.\nQUICK CHECK: all six C and six H atoms lie in one plane (each C is trigonal planar, 120°).`);
  reg(s, 'Practice: structure');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.1.1 (a)–(c) • structure of benzene', [
  { q: 'Describe the delocalised model of benzene.', marks: 2, ms: 'p orbitals of each C overlap sideways (1); ring of 6 delocalised π electrons above and below the plane (1).' },
  { q: 'Explain how bond lengths provide evidence against the Kekulé model.', marks: 2, ms: 'All C–C bonds the same length (0.139 nm) (1); Kekulé would have shorter C=C and longer C–C (1).' },
  { q: 'Cyclohexene ΔhydH = −120 kJ mol⁻¹; benzene ΔhydH = −208 kJ mol⁻¹. Calculate the delocalisation (stabilisation) energy.', marks: 2, ms: `3 × −120 = −360 (1); ${stab} kJ mol⁻¹ (1).` },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 NITRATION =======================
reg(D.contentSlide({
  title: 'Nitration of Benzene',
  subtitle: 'Specification 6.1.1 (d) and (e)',
  tag: '6.1.1 (e)', caption: 'electrophilic substitution: attack by NO₂⁺, then loss of H⁺ restores the aromatic ring',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.55, 5.3, EQ['NO2+'], { size: 10.5, h: 0.45 });
    mech(s, 0.9, 2.2, 'NO₂⁺');
    cream(s, 0.85, 4.35, 5.3, 1.3, [`Catalyst regenerated: ${EQ['regen H2SO4']}`, `Overall: ${EQ.nitration}`], 10);
  },
  head: 'Key ideas',
  lines: [
    'Reagents: **conc. HNO₃** and **conc. H₂SO₄** (catalyst); **50 °C** (higher T gives multiple nitration).',
    'H₂SO₄ generates the electrophile, the **nitronium ion, NO₂⁺**.',
    'The π electrons attack NO₂⁺; the **intermediate** has a broken ring (horseshoe) and a + charge.',
    'The C–H bond breaks; its electrons **restore the delocalised ring**.',
  ],
  worked: { head: 'Exam technique', q: 'Where do the three curly arrows start and finish?',
    steps: [['Arrow 1', 'from the delocalised ring to N of NO₂⁺'], ['Arrow 2', 'from the C–H bond back into the ring'], ['Check', 'horseshoe does not cover the sp³ carbon']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the temperature kept at about 50 °C?',
  notes: 'QUICK CHECK ANSWER: above about 50 °C further substitution gives dinitrobenzene.\nSpec 6.1.1 (d)(e). Equations balanced by eq(). Mechanism schematic: ring → NO₂⁺; intermediate with horseshoe and +; C–H electrons return to the ring.',
}), '6.1.1 (e) Nitration');

// ======================= 12 HALOGENATION =======================
reg(D.contentSlide({
  title: 'Halogenation: the Halogen Carrier',
  subtitle: 'Specification 6.1.1 (d) and (e)',
  tag: '6.1.1 (e)', caption: 'a halogen carrier (FeBr₃, AlBr₃ or Fe filings) polarises Br₂ to make Br⁺',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.55, 5.3, EQ['Br+'], { size: 11, h: 0.45 });
    mech(s, 0.9, 2.2, 'Br⁺');
    cream(s, 0.85, 4.35, 5.3, 1.3, [`Carrier regenerated: ${EQ['regen FeBr3']}`, `Overall: ${EQ.bromination}`], 10);
  },
  head: 'Key ideas',
  lines: [
    'Benzene + Br₂ needs a **halogen carrier** catalyst: FeBr₃ or AlBr₃ (or Fe, which forms FeBr₃).',
    'The carrier accepts electrons from Br₂, generating the electrophile **Br⁺**.',
    'Same mechanism as nitration: **electrophilic substitution**.',
    `Chlorination uses AlCl₃ or FeCl₃: ${EQ.chlorination}.`,
  ],
  worked: { head: 'Exam technique', q: 'Why is a halogen carrier needed for benzene but not for cyclohexene?',
    steps: [['Cyclohexene', 'localised π electrons polarise Br₂'], ['Benzene', 'delocalised: lower electron density'], ['Answer', 'cannot polarise Br₂ enough: Br⁺ must be made']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for the regeneration of the FeBr₃ catalyst.',
  notes: `QUICK CHECK ANSWER: ${EQ['regen FeBr3']}.\nSpec 6.1.1 (d)(e). Equations balanced by eq().`,
}), '6.1.1 (e) Halogenation');

// ======================= 13 FRIEDEL–CRAFTS =======================
reg(D.contentSlide({
  title: 'Friedel–Crafts Alkylation and Acylation',
  subtitle: 'Specification 6.1.1 (f)',
  tag: '6.1.1 (f)', caption: 'new C–C bonds to the ring, using AlCl₃ as a halogen carrier',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.25, 4.05], ['', 'equations'], [
      ['alkylation', EQ['R+']], ['', EQ.alkylation], ['acylation', EQ['RCO+']], ['', EQ.acylation], ['regenerate', EQ['regen AlCl3']],
    ], { size: 9.5, rowH: 0.34 });
    ring(s, 2.0, 4.8, 0.32, { subs: [[0, 'C₂H₅']], size: 9 }); label(s, 1.15, 5.2, 1.7, '**ethylbenzene**', { size: 9.5, h: 0.24 });
    ring(s, 4.7, 4.8, 0.32, { subs: [[0, 'COCH₃']], size: 9 }); label(s, 3.85, 5.2, 1.7, '**phenylethanone**', { size: 9.5, h: 0.24 });
  },
  head: 'Key ideas',
  lines: [
    '**Alkylation:** haloalkane + AlCl₃ → **carbocation** R⁺ (electrophile).',
    '**Acylation:** acyl chloride + AlCl₃ → **acylium ion** RCO⁺, giving an aromatic **ketone**.',
    'Conditions: **anhydrous**, AlCl₃ catalyst, reflux.',
    'Both are **electrophilic substitution**: important for making C–C bonds.',
  ],
  worked: { head: 'Exam technique', q: 'Give the electrophile and product for benzene + CH₃COCl / AlCl₃.',
    steps: [['Electrophile', 'CH₃CO⁺ (acylium ion)'], ['Product', 'phenylethanone, C₆H₅COCH₃'], ['By-product', 'HCl; AlCl₃ regenerated']], size: 11 },
  workedH: 1.75,
  qc: 'Why must the conditions be anhydrous?',
  notes: 'QUICK CHECK ANSWER: AlCl₃ reacts (hydrolyses) with water, destroying the catalyst.\nSpec 6.1.1 (f). All equations balanced by eq().',
}), '6.1.1 (f) Friedel–Crafts');

// ======================= 14 PRACTICE: MECHANISMS =======================
{
  const s = D.contentHeader('Practice: Electrophilic Substitution', 'Specification 6.1.1 (d)–(g) • electrophile → mechanism → regenerate catalyst', { tag: '6.1.1 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Benzene reacts with Cl₂ and AlCl₃. Give the equation for forming the electrophile, the overall equation and the catalyst regeneration.',
    [['Electrophile', 'Cl₂ + AlCl₃ → Cl⁺ + AlCl₄⁻'], ['Overall', EQ.chlorination], ['Regenerate', 'H⁺ + AlCl₄⁻ → AlCl₃ + HCl'], ['Mechanism', 'electrophilic substitution']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the mechanism for the bromination of benzene.',
    '**2** Give reagents and conditions for making nitrobenzene.',
    '**3** Write equations for making ethylbenzene by Friedel–Crafts alkylation.',
    '**4** Explain why benzene does not react with bromine water.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What is **regenerated** at the end of every electrophilic substitution?');
  eq('Cl+', [[1, 'Cl2', 'g'], [1, 'AlCl3', 's']], [[1, 'Cl^+', 'l'], [1, 'AlCl4^-', 'l']]);
  D.notes(s, `YOUR TURN ANSWERS: 1) Ring → Br⁺; intermediate with horseshoe; C–H → ring; + H⁺ (see slide 12). 2) Conc. HNO₃ and conc. H₂SO₄, 50 °C. 3) ${EQ['R+']}; ${EQ.alkylation}. 4) Delocalised π electrons give lower electron density than a C=C, so Br₂ is not polarised enough; substitution keeps the stable ring.\nQUICK CHECK: the catalyst (H₂SO₄, FeBr₃ or AlCl₃).`);
  reg(s, 'Practice: mechanisms');
}

// ======================= 15 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.1.1 (d)–(g) • electrophilic substitution', [
  { q: 'Give the reagents and conditions for the nitration of benzene.', marks: 2, ms: 'Conc. HNO₃ and conc. H₂SO₄ (1); about 50 °C (1).' },
  { q: 'Write an equation for the formation of the electrophile in nitration.', marks: 1, ms: `${EQ['NO2+']} (1).` },
  { q: 'Explain the role of FeBr₃ in the bromination of benzene and write an equation.', marks: 2, ms: `Halogen carrier: generates the electrophile Br⁺ (1); ${EQ['Br+']} (1).` },
  { q: 'Name the type of mechanism for these reactions.', marks: 1, ms: 'Electrophilic substitution (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 16 PHENOL ACIDITY =======================
reg(D.contentSlide({
  title: 'Phenol: a Weak Acid',
  subtitle: 'Specification 6.1.1 (h)',
  tag: '6.1.1 (h)', caption: 'phenol is more acidic than alcohols but less acidic than carboxylic acids',
  draw: (s, p) => {
    PKA.forEach(([n, v], i) => { const y = 1.7 + i * 0.6, w = v / 16 * 3.6; label(s, 0.85, y, 1.4, `**${n}**`, { size: 10.5, h: 0.4, align: 'left' }); box(s, 2.3, y + 0.05, w, 0.3, i === 1 ? C.blue : 'B39DDB', null); label(s, 2.35 + w, y, 1.2, `pKa ${v}`, { size: 10, h: 0.4, align: 'left' }); });
    table(s, 0.85, 3.65, 5.3, [1.7, 1.2, 1.2, 1.2], ['Reagent', 'ethanol', 'phenol', 'ethanoic acid'], [['NaOH(aq)', 'no reaction', 'reacts', 'reacts'], ['Na₂CO₃(aq)', 'no reaction', 'no reaction', 'CO₂ fizzes']], { size: 10.5, rowH: 0.44 });
  },
  head: 'Key ideas',
  lines: [
    'Phenol partially dissociates: C₆H₅OH ⇌ C₆H₅O⁻ + H⁺.',
    `Reacts with **NaOH**: ${EQ['phenol NaOH']} (sodium phenoxide).`,
    'Does **not** react with **carbonates**: not acidic enough to release CO₂.',
    'Carbonate test **distinguishes** phenols from carboxylic acids.',
  ],
  worked: { head: 'Exam technique', q: 'How could you distinguish phenol from ethanoic acid?',
    steps: [['Reagent', 'add Na₂CO₃(aq)'], ['Ethanoic acid', `effervescence: ${EQ['acid carbonate']}`], ['Phenol', 'no effervescence']], size: 10.5 },
  workedH: 1.75,
  qc: 'Arrange ethanol, phenol and ethanoic acid in order of increasing acidity.',
  notes: 'QUICK CHECK ANSWER: ethanol < phenol < ethanoic acid.\nSpec 6.1.1 (h). Typical pKa values; order asserted. Equations balanced by eq().',
}), '6.1.1 (h) Phenol acidity');

// ======================= 17 PHENOL REACTIVITY =======================
reg(D.contentSlide({
  title: 'Phenol: Bromination and Nitration',
  subtitle: 'Specification 6.1.1 (i) and (j)',
  tag: '6.1.1 (j)', caption: 'phenol reacts with bromine water at room temperature: no halogen carrier needed',
  draw: (s, p) => {
    ring(s, 1.6, 2.3, 0.45, { subs: [[0, 'OH']] });
    label(s, 2.35, 2.05, 1.2, '+ 3Br₂(aq)', { size: 11, h: 0.3 }); line(s, 2.45, 2.4, 3.4, 2.4, C.ink, 1.5, { head: true });
    ring(s, 4.5, 2.3, 0.42, { subs: [[0, 'OH'], [1, 'Br'], [3, 'Br'], [5, 'Br']], size: 10 });
    label(s, 5.3, 2.75, 0.9, '+ 3HBr', { size: 11, h: 0.3 });
    label(s, 3.35, 3.5, 2.3, '2,4,6-tribromophenol (white ppt)', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 3.9, 5.3, 1.75, ['A lone pair on O is **partially delocalised** into the ring.', '**Higher electron density** in the ring.', 'Br₂ is **polarised** more easily: no halogen carrier.', 'Dilute HNO₃ at room temperature → 2- and 4-nitrophenol.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    `**Bromination:** orange bromine water **decolourised**, **white precipitate**: ${EQ['phenol Br2']}.`,
    `**Nitration:** dilute HNO₃, room temperature: ${EQ['phenol HNO3']} (2- or 4-nitrophenol).`,
    'Phenol is **much more reactive** than benzene.',
    'Reason: O lone pair delocalised into the π system **activates** the ring.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why phenol reacts with bromine more readily than benzene.',
    steps: [['Lone pair', 'p-orbital lone pair on O delocalised into the ring'], ['Density', 'electron density of the ring increases'], ['Answer', 'Br₂ polarised more; attacks without a carrier']], size: 10.5 },
  workedH: 1.75,
  qc: 'State two observations when bromine water is added to phenol.',
  notes: `QUICK CHECK ANSWER: bromine water decolourised (orange → colourless); white precipitate forms.\nSpec 6.1.1 (i)(j). Positions 2, 4, 6 from the directing rule in the build script (asserted). Equations balanced by eq().`,
}), '6.1.1 (j) Phenol reactivity');

// ======================= 18 DIRECTING GROUPS =======================
reg(D.contentSlide({
  title: 'Directing Groups',
  subtitle: 'Specification 6.1.1 (l)',
  tag: '6.1.1 (l)', caption: 'the group already on the ring decides where the next group goes',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 1.6, 2.1], ['Group', 'directs to', 'example product'], [['–OH', '2- and 4-', '2-nitrophenol / 4-nitrophenol'], ['–NH₂', '2- and 4-', '2,4,6-tribromophenylamine'], ['–NO₂', '3-', '3-bromonitrobenzene']], { size: 10.5, rowH: 0.36 });
    ring(s, 2.0, 4.35, 0.38, { subs: [[0, 'OH'], [1, '2'], [2, ''], [3, '4']].filter(x => x[1] !== '').map(([k, t]) => [k, t, t.match(/\d/) ? C.red : undefined]), size: 10 });
    ring(s, 4.6, 4.35, 0.38, { subs: [[0, 'NO₂'], [2, '3', C.red]], size: 10 });
    label(s, 0.9, 5.4, 1.7, 'activating: 2,4', { size: 9.5, h: 0.24, color: C.grey });
    label(s, 3.75, 5.4, 1.7, 'deactivating: 3', { size: 9.5, h: 0.24, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**2,4-directing:** –OH and –NH₂ (electron-donating: **activate** the ring).',
    '**3-directing:** –NO₂ (electron-withdrawing: **deactivates** the ring).',
    'Used to **plan syntheses**: the order of substitution steps matters.',
    `e.g. ${EQ['nitrobenzene Br2']} gives **3-bromonitrobenzene**.`,
  ],
  worked: { head: 'Exam technique', q: 'Plan a synthesis of 3-bromonitrobenzene from benzene.',
    steps: [['Step 1', 'nitrate first: conc. HNO₃/H₂SO₄, 50 °C'], ['Step 2', 'brominate: Br₂/FeBr₃'], ['Reason', 'NO₂ directs Br to position 3']], size: 11 },
  workedH: 1.75,
  qc: 'Which product forms if benzene is brominated first, then nitrated?',
  notes: 'QUICK CHECK ANSWER: mainly 2- and 4-bromonitrobenzene (halogens are 2,4-directing), not the 3-isomer.\nSpec 6.1.1 (l). The directing rule (OH, NH₂: 2,4; NO₂: 3) is coded in the build script and asserted. Numbers on the rings mark the positions substituted.',
}), '6.1.1 (l) Directing groups');

// ======================= 19 PRACTICE: PHENOL =======================
{
  const s = D.contentHeader('Practice: Phenol and Directing Groups', 'Specification 6.1.1 (h)–(l)', { tag: '6.1.1 (j)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Predict the product when phenylamine reacts with excess bromine water, and explain why no halogen carrier is needed.',
    [['Directing', '–NH₂ is 2,4-directing'], ['Product', '2,4,6-tribromophenylamine (white ppt)'], ['Reason', 'N lone pair delocalised into the ring'], ['Answer', 'ring activated: Br₂ polarised directly']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for phenol reacting with sodium hydroxide.',
    '**2** Explain why phenol does not react with sodium carbonate.',
    '**3** Predict the product of nitrating nitrobenzene.',
    '**4** Write the equation for phenol + bromine water and give two observations.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Is –NO₂ **activating** or **deactivating**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['phenol NaOH']}. 2) Phenol is too weak an acid to react with carbonate / release CO₂. 3) 1,3-dinitrobenzene (NO₂ is 3-directing). 4) ${EQ['phenol Br2']}: bromine water decolourised; white precipitate.\nQUICK CHECK: deactivating (electron-withdrawing).`);
  reg(s, 'Practice: phenol');
}

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.1.1 (h)–(l) • phenol and directing groups', [
  { q: 'Write the equation for the reaction of phenol with bromine water and state one observation.', marks: 2, ms: `${EQ['phenol Br2']} (1); decolourises / white precipitate (1).` },
  { q: 'Explain why phenol reacts with bromine more readily than benzene.', marks: 2, ms: 'O lone pair delocalised into the ring (1); increased electron density polarises Br₂ more easily (1).' },
  { q: 'Predict the position of substitution when nitrobenzene is brominated.', marks: 1, ms: 'Position 3 (3-bromonitrobenzene) (1).' },
  { q: 'Name a reagent that distinguishes phenol from a carboxylic acid.', marks: 1, ms: 'Sodium carbonate (or NaHCO₃): fizzes only with the carboxylic acid (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Kekulé model', 'Alternating C=C and C–C.'],
  ['Delocalised model', 'Ring of 6 π electrons above and below.'],
  ['Bond length evidence', 'All C–C 0.139 nm.'],
  ['Hydrogenation evidence', `${stab} kJ mol⁻¹ more stable.`],
  ['Aromatic', 'Contains a benzene ring.'],
  ['Phenyl', 'C₆H₅– substituent.'],
  ['Electrophilic substitution', 'Electrophile replaces an H on the ring.'],
  ['Nitronium ion', 'NO₂⁺; from conc. HNO₃ + H₂SO₄.'],
  ['Halogen carrier', 'FeBr₃ / AlCl₃: makes X⁺.'],
  ['Friedel–Crafts', 'Alkylation (R⁺) or acylation (RCO⁺).'],
  ['Acylium ion', 'RCO⁺ electrophile.'],
  ['Phenol', 'C₆H₅OH; weak acid.'],
  ['Phenoxide', 'C₆H₅O⁻ (from phenol + NaOH).'],
  ['Activating group', '–OH, –NH₂: 2,4-directing.'],
  ['Deactivating group', '–NO₂: 3-directing.'],
  ['Intermediate', 'Horseshoe ring with + charge.'],
], { notes: 'Cover-and-recall. Mechanisms: arrow from ring; C–H back into ring; regenerate catalyst.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion('Benzene, C₆H₆, was once thought to be cyclohexa-1,3,5-triene. Data: ΔhydH(cyclohexene) = −119 kJ mol⁻¹; ΔhydH(benzene) = −208 kJ mol⁻¹.', [
  { l: 'a', q: 'Describe the delocalised model of benzene.', marks: 2, ms: 'Sideways overlap of p orbitals (1); delocalised ring of π electrons above and below the plane (1).' },
  { l: 'b', q: 'Use the data to calculate how much more stable benzene is than the Kekulé structure.', marks: 2, ms: '3 × (−119) = −357 (1); 149 kJ mol⁻¹ (1).' },
  { l: 'c', q: 'Give the reagents for the nitration of benzene and write an equation for the formation of the electrophile.', marks: 2, ms: `Conc. HNO₃ and conc. H₂SO₄ (50 °C) (1); ${EQ['NO2+']} (1).` },
  { l: 'd', q: 'Outline the mechanism for the nitration of benzene.', marks: 3, ms: 'Arrow from ring to NO₂⁺ (1); intermediate with horseshoe and + charge (1); arrow from C–H bond to ring, H⁺ lost (1).' },
  { l: 'e', q: 'Explain why phenol reacts with bromine water without a halogen carrier.', marks: 2, ms: 'O lone pair delocalised into the ring, increasing electron density (1); Br₂ is polarised enough to react (1).' },
  { l: 'f', q: 'Predict the main organic product of brominating nitrobenzene and explain.', marks: 2, ms: '3-bromonitrobenzene (1); –NO₂ is 3-directing (1).' },
], 13, { subtitle: 'Specification 6.1.1 (a)–(l) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Name C₆H₅NO₂ and draw 2,4,6-tribromophenol.', marks: 2, ms: 'Nitrobenzene (1); ring with OH on C1 and Br on C2, C4, C6 (1).' },
  { n: '2', q: 'Write equations for the formation of the electrophile and for the overall reaction when benzene reacts with CH₃COCl and AlCl₃.', marks: 3, ms: `${EQ['RCO+']} (1); ${EQ.acylation} (1); product named phenylethanone (1).` },
  { n: '3', q: 'Describe a test to distinguish phenol from ethanoic acid, with an equation.', marks: 3, ms: `Add Na₂CO₃(aq) (1); ethanoic acid fizzes, phenol does not (1); ${EQ['acid carbonate']} (1).` },
  { n: '4', q: 'Explain why benzene does not decolourise bromine water but phenol does.', marks: 3, ms: 'Benzene: delocalised, lower electron density than C=C, cannot polarise Br₂ (1); phenol: O lone pair delocalised into ring (1); higher electron density polarises Br₂ (1).' },
  { n: '5', q: '**Extended response.** Compare the Kekulé and delocalised models of benzene. Explain three pieces of experimental evidence that support the delocalised model.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Kekulé: alternating single and double C–C bonds; delocalised: p-orbital overlap gives a π ring above and below the plane.',
    'Bond lengths: all 0.139 nm, between C–C (0.154) and C=C (0.134); Kekulé predicts two lengths.',
    `Hydrogenation: expected 3 × (−120) = −360; actual −208; benzene ${stab} kJ mol⁻¹ more stable.`,
    'Reactivity: benzene does not decolourise bromine water; needs a halogen carrier.',
    'Benzene undergoes substitution, not addition, keeping the stable delocalised ring.',
    'Conclusion: evidence supports the delocalised model.',
  ], 'Level 3 answers describe both models and explain three pieces of evidence with data.');
}
D.homework('Answer every question. Show curly arrows carefully.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.1.1_AromaticCompounds.pptx')).then(() => { console.log(SLIDES.join('\n')); });
