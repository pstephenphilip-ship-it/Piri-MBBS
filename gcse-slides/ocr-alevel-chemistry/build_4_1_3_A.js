// build_4_1_3_A.js — OCR A Level Chemistry A (H432) 4.1.3 Alkenes, part A:
// σ and π bonds; trigonal planar shape; stereoisomerism (E/Z with CIP rules, cis–trans); reactivity;
// addition reactions (H₂, halogens, hydrogen halides, steam); bromine test.
// Part B: electrophilic addition mechanism, Markownikoff, addition polymers, waste polymers.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_1_3_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw, molFormula, chain, fmtF, Z } = require('./alevel_common');

const DECK = {
  code: '4.1.3 A',
  title: 'Alkenes: bonding, isomerism and addition',
  subtitle: 'π-bonds, shape, E/Z isomerism, reactivity and addition reactions',
  specRange: '4.1.3 (a)–(g)',
  paper: 'Papers 2 and 3',
  keywords: ['π-bond', 'Trigonal planar', 'Stereoisomer', 'E/Z isomerism', 'CIP rules', 'Addition'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { ball, whereFits, skeletal, displayed } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const F = f => fmtF(f);
const strip = k => EQ[k].replace(/\([a-z]+\)/g, '');

// ======================= PLANAR ALKENES (formulae and E/Z asserted) =======================
// groups: [top-left, bottom-left, top-right, bottom-right]; 'H', 'CH3', 'C2H5', 'Br', 'Cl', 'F', 'I', 'OH'
const ATOMNO = { H: 1, C: 6, O: 8, F: 9, Cl: 17, Br: 35, I: 53 };
function alkene(groups) {
  const at = [['C', 0, 0], ['C', 0.9, 0]], bd = [[0, 1, 2]], showC = [];
  const pos = [[-0.5, -0.8], [-0.5, 0.8], [1.4, -0.8], [1.4, 0.8]];
  groups.forEach((g, k) => {
    const host = k < 2 ? 0 : 1, [x, y] = pos[k];
    const sym = g === 'CH3' || g === 'C2H5' ? 'C' : g === 'OH' ? 'O' : g;
    at.push([sym, x, y]); bd.push([host, at.length - 1, 1]);
    if (g === 'CH3') showC.push(at.length - 1);
    if (g === 'C2H5') { const dx = k < 2 ? -0.75 : 0.75; at.push(['C', x + dx, y]); bd.push([at.length - 2, at.length - 1, 1]); }
  });
  return { at, bd, showC, groups };
}
// CIP: priority by atomic number of the atom attached (ties broken by the next atoms; only simple cases used here)
const firstAtom = g => ({ H: 'H', CH3: 'C', C2H5: 'C', Br: 'Br', Cl: 'Cl', F: 'F', I: 'I', OH: 'O' })[g];
const rank = g => ATOMNO[firstAtom(g)] + (g === 'C2H5' ? 0.1 : 0); // ethyl > methyl (C,H,H vs H,H,H)
function ezOf(m) {
  const [tl, bl, tr, br] = m.groups;
  if (tl === bl || tr === br) return 'none';
  const leftHigh = rank(tl) > rank(bl) ? 'top' : 'bottom', rightHigh = rank(tr) > rank(br) ? 'top' : 'bottom';
  return leftHigh === rightHigh ? 'Z' : 'E';
}
function cisTrans(m) { // only when one group is common to both carbons
  const [tl, bl, tr, br] = m.groups;
  if (tl === tr && tl !== bl && tr !== br) return 'cis'; if (bl === br && bl !== tl && br !== tr) return 'cis';
  if (tl === br && tl !== bl) return 'trans'; if (bl === tr && bl !== tl) return 'trans';
  return null;
}
const MOL = {};
const def = (k, m, f) => { assert.strictEqual(molFormula(m), f, k); MOL[k] = m; return m; };
def('Zbut2ene', alkene(['CH3', 'H', 'CH3', 'H']), 'C4H8');
def('Ebut2ene', alkene(['CH3', 'H', 'H', 'CH3']), 'C4H8');
def('but1ene', alkene(['C2H5', 'H', 'H', 'H']), 'C4H8');
def('Zdce', alkene(['Cl', 'H', 'Cl', 'H']), 'C2H2Cl2');
def('Edce', alkene(['Cl', 'H', 'H', 'Cl']), 'C2H2Cl2');
def('Ebrb', alkene(['CH3', 'Br', 'CH3', 'H']), 'C4H7Br'); // cis (CH3 same side) but E
def('Zbrb', alkene(['Br', 'CH3', 'CH3', 'H']), 'C4H7Br'); // trans but Z
def('propene', alkene(['CH3', 'H', 'H', 'H']), 'C3H6');
def('Zpent2ene', alkene(['CH3', 'H', 'C2H5', 'H']), 'C5H10');
def('Epent2ene', alkene(['CH3', 'H', 'H', 'C2H5']), 'C5H10');
def('ex1', alkene(['Br', 'Cl', 'CH3', 'H']), 'C3H4BrCl');
assert.strictEqual(ezOf(MOL.Zbut2ene), 'Z'); assert.strictEqual(ezOf(MOL.Ebut2ene), 'E'); assert.strictEqual(ezOf(MOL.but1ene), 'none'); assert.strictEqual(ezOf(MOL.propene), 'none');
assert.strictEqual(ezOf(MOL.Zdce), 'Z'); assert.strictEqual(ezOf(MOL.Edce), 'E'); assert.strictEqual(ezOf(MOL.Zpent2ene), 'Z'); assert.strictEqual(ezOf(MOL.Epent2ene), 'E');
assert.strictEqual(ezOf(MOL.Ebrb), 'E'); assert.strictEqual(cisTrans(MOL.Ebrb), 'cis'); // the classic mismatch
assert.strictEqual(ezOf(MOL.Zbrb), 'Z'); assert.strictEqual(cisTrans(MOL.Zbrb), 'trans');
assert.strictEqual(cisTrans(MOL.Zbut2ene), 'cis'); assert.strictEqual(cisTrans(MOL.Ebut2ene), 'trans');
assert.strictEqual(ezOf(MOL.ex1), 'Z'); // Br (35) > Cl (17) top-left; CH3 (6) > H top-right
assert.strictEqual(Z.Br, 35); assert.strictEqual(Z.Cl, 17);
// π-bond strength from average bond enthalpies
const BE = { 'C=C': 612, 'C–C': 347 }; const PI = BE['C=C'] - BE['C–C']; calc('π bond enthalpy', PI, 265); assert(PI < BE['C–C']);
// addition reactions (balanced)
eq('H2', [[1, 'C2H4', 'g'], [1, 'H2', 'g']], [[1, 'C2H6', 'g']]);
eq('Br2', [[1, 'C3H6', 'g'], [1, 'Br2', 'l']], [[1, 'C3H6Br2', 'l']]);
eq('HBr', [[1, 'C2H4', 'g'], [1, 'HBr', 'g']], [[1, 'C2H5Br', 'l']]);
eq('H2O', [[1, 'C2H4', 'g'], [1, 'H2O', 'g']], [[1, 'C2H5OH', 'g']]);
eq('but2ene HCl', [[1, 'C4H8', 'g'], [1, 'HCl', 'g']], [[1, 'C4H9Cl', 'l']]);
eq('Cl2 ethene', [[1, 'C2H4', 'g'], [1, 'Cl2', 'g']], [[1, 'C2H4Cl2', 'l']]);
eq('pent H2', [[1, 'C5H10', 'l'], [1, 'H2', 'g']], [[1, 'C5H12', 'l']]);
eq('pent H2O', [[1, 'C5H10', 'l'], [1, 'H2O', 'g']], [[1, 'C5H11OH', 'l']]);
eq('cyhex Br2', [[1, 'C6H10', 'l'], [1, 'Br2', 'aq']], [[1, 'C6H10Br2', 'l']]);
// products drawn as skeletal graphs
const P = {
  ethane: def('ethane', chain(2), 'C2H6'),
  dbp: def('dbp', chain(3, { subs: [[1, 'Br'], [2, 'Br']] }), 'C3H6Br2'),
  bromoethane: def('bromoethane', chain(2, { subs: [[2, 'Br']] }), 'C2H5Br'),
  ethanol: def('ethanol', chain(2, { subs: [[2, 'O']] }), 'C2H6O'),
  chlorobutane2: def('chlorobutane2', chain(4, { subs: [[2, 'Cl']] }), 'C4H9Cl'),
  propeneS: def('propeneS', chain(3, { dbl: [1] }), 'C3H6'),
  etheneS: def('etheneS', chain(2, { dbl: [1] }), 'C2H4'),
  but2eneS: def('but2eneS', chain(4, { dbl: [2] }), 'C4H8'),
};
def('pentan2ol', chain(5, { subs: [[2, 'O']] }), 'C5H12O'); def('pentan3ol', chain(5, { subs: [[3, 'O']] }), 'C5H12O');
const etheneD = { at: [['C', 0, 0], ['C', 1.1, 0], ['H', -0.6, -0.9], ['H', -0.6, 0.9], ['H', 1.7, -0.9], ['H', 1.7, 0.9]], bd: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], explicitH: true };
assert.strictEqual(molFormula(etheneD), 'C2H4');

// ======================= local drawing =======================
const cap = (s, x, y, w, t, col = C.ink, size = 10) => label(s, x, y, w, t, { size, h: 0.26, color: col });
const drawAlkene = (s, x, y, u, m) => skeletal(s, x, y, u, m, { showC: m.showC, size: 10 });
function addRow(s, y, left, reagent, cond, right, title) {
  label(s, 0.85, y - 0.05, 5.3, `**${title}**`, { size: 11, h: 0.26, align: 'left', color: C.blue });
  skeletal(s, 1.0, y + 0.62, 0.55, P[left]);
  label(s, 1.75, y + 0.3, 1.6, `**+ ${reagent}**`, { size: 11, h: 0.3 });
  arrow(s, 2.1, y + 0.65, 3.25, y + 0.65, C.ink, 1.75); label(s, 2.0, y + 0.7, 1.5, cond, { size: 9, h: 0.24, color: C.grey });
  skeletal(s, 4.15, y + 0.62, 0.55, P[right]);
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Alkenes: bonding, isomerism and addition', titleSize: 26,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 4 Core organic chemistry` },
    { icon: 'B', text: 'Part B: electrophilic addition mechanism, Markownikoff, addition polymers and waste' },
    { icon: '✓', text: 'Every E/Z label is worked out from the priority rules, and every formula is checked' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 4.1.3 Alkenes, part A: (a) alkenes as unsaturated hydrocarbons with a C=C of σ and π bonds; (b) π-bond by sideways overlap of p-orbitals; restricted rotation; (c) trigonal planar shape, 120°; (d) stereoisomerism: E/Z with CIP priority rules; cis–trans as a special case; (e) reactivity compared with alkanes (lower π-bond enthalpy); (f) addition of H₂ (Ni), halogens, hydrogen halides and steam (acid catalyst); (g) bromine test. Letters from memory: see SPEC_4_1_3_A.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.1.3 (a)(b)', text: 'Describe the **σ** and **π** bonds in a C=C, and **restricted rotation**.' },
  { code: '4.1.3 (c)', text: 'Explain the **trigonal planar** shape and **120°** angle.' },
  { code: '4.1.3 (d)', text: 'Explain **stereoisomerism** and the conditions for **E/Z** isomerism.' },
  { code: '4.1.3 (d)', text: 'Use **CIP priority rules** to name E and Z isomers.' },
  { code: '4.1.3 (d)', text: 'Explain **cis–trans** as a special case (and when it disagrees with E/Z).' },
  { code: '4.1.3 (e)', text: 'Explain why alkenes are **more reactive** than alkanes.' },
  { code: '4.1.3 (f)', text: 'Write **addition reactions** with H₂, halogens, HX and steam, with conditions.' },
  { code: '4.1.3 (g)', text: 'Describe the **bromine test** for unsaturation.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 4.1.3 (a)–(g), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('4.1.3', [
  'Builds on **σ-bonds** (4.1.2) and **shapes** (2.2.2).',
  'Uses **naming** and **structural isomers** (4.1.1); E/Z is a new kind of isomerism.',
  'Part B gives the **mechanism** for these addition reactions.',
  'Exam errors: E/Z by **counting carbons** instead of priorities; missing **conditions** (Ni, H₃PO₄).',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.2 • σ-bonds', q: 'What is a **σ-bond**?' },
  { from: '4.1.1 • terms', q: 'Define **unsaturated**.' },
  { from: '4.1.1 • isomers', q: 'Define **structural isomers**.' },
  { from: '2.2.2 A • shapes', q: 'Give the shape and angle for **3 bonding regions**, no lone pairs.' },
  { from: '2.2.1 • electrons', q: 'Which orbitals hold the outer electrons of carbon?' },
  { from: 'GCSE • alkenes', q: 'What is seen when **bromine water** is added to an alkene?' },
], { subtitle: 'Recall from 2.2.1, 2.2.2, 4.1.1, 4.1.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Direct overlap of orbitals between the bonding atoms.\n2. Contains at least one C=C (or C≡C) bond.\n3. Same molecular formula, different structural formula.\n4. Trigonal planar, 120°.\n5. 2s and 2p.\n6. Orange to colourless (decolourised).' }), 'Retrieval starter');

// ======================= 5 σ AND π BONDS =======================
reg(D.contentSlide({
  title: 'The C=C Double Bond: σ and π',
  subtitle: 'Specification 4.1.3 (a)–(b)',
  tag: '4.1.3 (a)', caption: 'the π-bond: sideways overlap of p-orbitals, above and below the plane',
  draw: (s, p) => {
    const c1 = 2.4, c2 = 3.9, cy = 3.0;
    const lobe = (x, y, col, t = 35) => s.addShape(SH.OVAL, { x: x - 0.28, y: y - 0.5, w: 0.56, h: 1.0, fill: { color: col, transparency: t }, line: { color: C.ink, width: 1 } });
    [c1, c2].forEach(x => { lobe(x, cy - 0.5, 'C9B8E6'); lobe(x, cy + 0.5, 'C9B8E6'); });
    s.addShape(SH.OVAL, { x: c1 - 0.1, y: cy - 1.15, w: c2 - c1 + 0.2, h: 0.6, fill: { color: 'F7C9C9', transparency: 30 }, line: { color: C.red, width: 1.25 } });
    s.addShape(SH.OVAL, { x: c1 - 0.1, y: cy + 0.55, w: c2 - c1 + 0.2, h: 0.6, fill: { color: 'F7C9C9', transparency: 30 }, line: { color: C.red, width: 1.25 } });
    line(s, c1, cy, c2, cy, C.blue, 3); ball(s, c1, cy, 0.12, '4A4A4A', '222222'); ball(s, c2, cy, 0.12, '4A4A4A', '222222');
    label(s, c2 + 0.3, cy - 1.15, 1.8, '**π-bond**\n(above and below)', { size: 10, h: 0.5, color: C.red, align: 'left' });
    label(s, c2 + 0.3, cy - 0.15, 1.6, '**σ-bond**', { size: 10, h: 0.3, color: C.blue, align: 'left' });
    label(s, 0.75, cy - 0.2, 1.4, 'p-orbitals\noverlap\nsideways', { size: 9.5, h: 0.7, color: C.grey });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**No rotation** about C=C: rotating would **break the π-bond** overlap.', { size: 11, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    'Alkenes are **unsaturated** hydrocarbons with at least one **C=C**; general formula **CₙH₂ₙ**.',
    'A C=C is **one σ-bond** and **one π-bond**.',
    '**π-bond:** **sideways overlap** of two **p-orbitals** (one from each carbon), with electron density **above and below** the plane of the molecule.',
    'The π-bond **locks** the C=C: **restricted rotation**.',
  ],
  worked: { head: 'Exam technique', q: 'Describe how the π-bond in ethene forms.',
    steps: [['Orbitals', 'one p-orbital on each carbon'], ['Overlap', 'sideways'], ['Answer', 'electron density above and below the C–C axis']], size: 11 },
  workedH: 1.75,
  qc: 'How many σ-bonds and π-bonds are in ethene, C₂H₄?',
  notes: 'QUICK CHECK ANSWER: 5 σ (four C–H and one C–C) and 1 π.\nSpec 4.1.3 (a)–(b): σ and π bonds in C=C; π-bond formed by sideways overlap of adjacent p-orbitals above and below the bonding C atoms; restricted rotation. Orbital diagram qualitative.',
}), '4.1.3 (a)(b) σ and π');

// ======================= 6 SHAPE =======================
reg(D.contentSlide({
  title: 'The Shape Around a C=C',
  subtitle: 'Specification 4.1.3 (c)',
  tag: '4.1.3 (c)', caption: 'ethene: planar, with 120° bond angles around each carbon',
  draw: (s, p) => {
    displayed(s, 2.4, 2.9, 0.8, etheneD, { size: 13, lw: 2 });
    label(s, 1.15, 2.75, 1.0, '**120°**', { size: 12, h: 0.3, color: C.red });
    s.addShape(SH.ARC || SH.OVAL, { x: 2.05, y: 2.45, w: 0.7, h: 0.9, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.red, width: 1.25 } });
    box(s, 0.75, 4.3, 5.5, 1.35, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.3, 5.2, 'Each carbon has **three bonding regions** (two single bonds and the double bond), **no lone pairs**: they repel equally → **trigonal planar, 120°**.', { size: 11, h: 1.35, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Around each C of the C=C there are **three regions** of electron density.',
    'They repel equally and get as far apart as possible: **trigonal planar**, **120°**.',
    'The two carbons and the four atoms attached to them all lie in **one plane**.',
    'Other carbons (in CH₃ groups) are still **tetrahedral**, 109.5°.',
  ],
  worked: { head: 'Exam technique', q: 'Explain the H–C–H bond angle in ethene.',
    steps: [['Regions', '3 bonding regions, 0 lone pairs'], ['Repulsion', 'equal repulsion, maximum separation'], ['Answer', 'trigonal planar, 120°']], size: 11 },
  workedH: 1.75,
  qc: 'Give the bond angles around C1 and C3 in propene.',
  notes: `QUICK CHECK ANSWER: C1 (part of C=C): 120°; C3 (CH₃): 109.5°.\nSpec 4.1.3 (c): trigonal planar shape and 120° around each carbon in C=C, from electron-pair repulsion. Displayed formula generated from an atom graph (${F(molFormula(etheneD))}, asserted).`,
}), '4.1.3 (c) Shape');

// ======================= 7 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 4.1.3 (a)–(c) • bonding and shape', [
  { q: 'Describe the formation of a π-bond.', marks: 2, ms: 'Sideways overlap of p-orbitals (1); electron density above and below the plane / bonding atoms (1).' },
  { q: 'State why there is no rotation about a C=C bond.', marks: 1, ms: 'Rotation would break the π-bond / p-orbital overlap (1).' },
  { q: 'State and explain the bond angle around each carbon of the C=C in ethene.', marks: 3, ms: '120° (1); three bonding regions / no lone pairs (1); repel equally to be as far apart as possible (trigonal planar) (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 8 E/Z ISOMERISM =======================
reg(D.contentSlide({
  title: 'Stereoisomerism: E/Z Isomers',
  subtitle: 'Specification 4.1.3 (d)',
  tag: '4.1.3 (d)', caption: 'but-2-ene exists as two stereoisomers; but-1-ene does not',
  draw: (s, p) => {
    drawAlkene(s, 1.35, 2.3, 0.62, MOL.Zbut2ene); cap(s, 0.75, 3.05, 2.4, `**(${ezOf(MOL.Zbut2ene)})-but-2-ene**`);
    drawAlkene(s, 4.25, 2.3, 0.62, MOL.Ebut2ene); cap(s, 3.65, 3.05, 2.4, `**(E)-but-2-ene**`);
    drawAlkene(s, 1.35, 4.25, 0.62, MOL.but1ene); cap(s, 0.75, 5.0, 2.6, '**but-1-ene**: two H on C1, so **no** E/Z');
    box(s, 3.6, 3.75, 2.65, 1.5, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 3.7, 3.75, 2.45, '**Z** = zusammen (together): high priorities **same side**\n**E** = entgegen (opposite)', { size: 10.5, h: 1.5, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Stereoisomers:** same **structural formula** but a **different arrangement of atoms in space**.',
    '**E/Z isomerism** needs **two** things: a **C=C** (restricted rotation) **and** **two different groups** on **each** carbon of the C=C.',
    '**Z**: the higher-priority groups are on the **same side**. **E**: on **opposite sides**.',
  ],
  worked: { head: 'Worked example', q: 'Does pent-2-ene show E/Z isomerism?',
    steps: [['C2', 'CH₃ and H: different'], ['C3', 'C₂H₅ and H: different'], ['Answer', 'yes: (E)- and (Z)-pent-2-ene']], size: 11 },
  workedH: 1.75,
  qc: 'Does 2-methylpropene, (CH₃)₂C=CH₂, show E/Z isomerism?',
  notes: `QUICK CHECK ANSWER: no: both carbons carry two identical groups (two CH₃ on one, two H on the other).\nSpec 4.1.3 (d)(i)–(ii): stereoisomers; E/Z isomerism requires C=C and two different groups on each carbon. Every E/Z label in this deck is computed from the CIP rule (atomic number of the first atom) in the build script.`,
}), '4.1.3 (d) E/Z isomerism');

// ======================= 9 CIP RULES =======================
reg(D.contentSlide({
  title: 'Cahn–Ingold–Prelog Priority Rules',
  subtitle: 'Specification 4.1.3 (d)',
  tag: '4.1.3 (d)', caption: 'compare the atoms attached directly to each carbon of the C=C',
  draw: (s, p) => {
    drawAlkene(s, 1.6, 2.4, 0.75, MOL.ex1);
    label(s, 0.2, 1.68, 0.75, '35 ✓', { size: 10, h: 0.26, color: C.red, bold: true, align: 'right' });
    label(s, 0.2, 2.88, 0.75, '17', { size: 10, h: 0.26, color: C.grey, align: 'right' });
    label(s, 3.0, 1.68, 0.9, '6 ✓', { size: 10, h: 0.26, color: C.red, bold: true, align: 'left' });
    label(s, 3.0, 2.88, 0.9, '1', { size: 10, h: 0.26, color: C.grey, align: 'left' });
    label(s, 0.75, 3.65, 5.5, `both higher priorities on the **top** → **(${ezOf(MOL.ex1)})**-1-bromo-1-chloropropene`, { size: 11, h: 0.3 });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Atom'), HDR('I'), HDR('Br'), HDR('Cl'), HDR('F'), HDR('O'), HDR('C'), HDR('H')], [{ text: 'Atomic no.', options: { bold: true } }, ...['I', 'Br', 'Cl', 'F', 'O', 'C', 'H'].map(e => ({ text: String(ATOMNO[e]), options: { align: 'center' } }))]],
      { x: 0.75, y: 4.2, w: 5.5, colW: [1.1, ...Array(7).fill(0.628)], rowH: 0.36, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 0.75, 5.0, 5.5, 'priority falls from left to right', { size: 10, h: 0.26, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'Look at **each carbon of the C=C separately**.',
    'The attached atom with the **higher atomic number** has **higher priority**.',
    'If the attached atoms are the **same**, compare the **next atoms** along (e.g. –C₂H₅ beats –CH₃).',
    'Highest priorities **same side → Z**; **opposite sides → E**.',
  ],
  worked: { head: 'Worked example', q: 'Assign E or Z to 1,2-dichloroethene with the Cl atoms on opposite sides.',
    steps: [['Each C', 'Cl (17) beats H (1)'], ['Positions', 'Cl atoms on opposite sides'], ['Answer', `(${ezOf(MOL.Edce)})-1,2-dichloroethene`]], size: 11 },
  workedH: 1.75,
  qc: 'Which has higher priority: –OH or –CH₃?',
  notes: `QUICK CHECK ANSWER: –OH (O = 8 > C = 6).\nSpec 4.1.3 (d)(ii): CIP priority rules. Atomic numbers from the data sheet (Br ${Z.Br}, Cl ${Z.Cl}, asserted); E/Z computed from priorities in the build script.`,
}), '4.1.3 (d) CIP rules');

// ======================= 10 CIS–TRANS =======================
reg(D.contentSlide({
  title: 'Cis–Trans: A Special Case',
  subtitle: 'Specification 4.1.3 (d)',
  tag: '4.1.3 (d)', caption: '2-bromobut-2-ene: cis (CH₃ groups same side) is the E isomer',
  draw: (s, p) => {
    drawAlkene(s, 1.35, 2.4, 0.65, MOL.Ebrb);
    cap(s, 0.65, 3.2, 2.6, `**cis** • **(${ezOf(MOL.Ebrb)})**-2-bromobut-2-ene`);
    drawAlkene(s, 4.25, 2.4, 0.65, MOL.Zbrb);
    cap(s, 3.55, 3.2, 2.6, `**trans** • **(${ezOf(MOL.Zbrb)})**-2-bromobut-2-ene`);
    box(s, 0.75, 3.75, 5.5, 1.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 3.8, 5.2, '**Cis–trans** compares the **same group** on each carbon (here the CH₃ groups). **E/Z** compares **priorities**: on C2, **Br (35)** beats CH₃ (6). When Br and CH₃ are on the same side, it is **Z**, even though the CH₃ groups are trans.', { size: 10.5, h: 1.8, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Cis–trans** is a special case of E/Z where **one group is the same** on both carbons (often H).',
    '**Cis** = those groups on the **same side**; **trans** = opposite.',
    'For but-2-ene: **cis = Z** and **trans = E**.',
    'But cis–trans and E/Z **do not always match**: always use **priorities** for E/Z.',
  ],
  worked: { head: 'Exam technique', q: 'Name cis-but-2-ene using the E/Z system.',
    steps: [['Priorities', 'CH₃ beats H on each carbon'], ['Positions', 'both CH₃ on the same side'], ['Answer', `(${ezOf(MOL.Zbut2ene)})-but-2-ene`]], size: 11 },
  workedH: 1.75,
  qc: 'Can 1-bromo-1-chloropropene be named using cis–trans? Explain.',
  notes: `QUICK CHECK ANSWER: no: there is no group common to both carbons (Br, Cl on one; CH₃, H on the other), so only E/Z works.\nSpec 4.1.3 (d)(iii): cis–trans isomerism as a special case of E/Z. The cis/trans and E/Z labels for both 2-bromobut-2-ene isomers are computed and asserted to disagree in the build script.`,
}), '4.1.3 (d) Cis–trans');

// ======================= 11 PRACTICE: E/Z =======================
{
  const s = D.contentHeader('Practice: Assigning E and Z', 'Specification 4.1.3 (d) • priority on each carbon → same side Z, opposite E', { tag: '4.1.3 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Name this isomer of pent-2-ene (drawn below).',
    [['C2', 'CH₃ (C) beats H'], ['C3', 'C₂H₅ (C) beats H'], ['Positions', 'CH₃ top-left, C₂H₅ bottom-right'], ['Answer', `(${ezOf(MOL.Epent2ene)})-pent-2-ene`]], { size: 13 });
  drawAlkene(s, 2.4, 4.9, 0.55, MOL.Epent2ene);
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Which of these show E/Z isomerism: propene, but-2-ene, 2-methylbut-2-ene, 1,2-dibromoethene?',
    '**2** Draw (Z)-1,2-dichloroethene.',
    '**3** On one carbon there are Cl and CH₃; on the other, H and CH₃. Which group has priority on each carbon?',
    '**4** Explain why cis–trans cannot be used for 1-bromo-2-chloro-2-fluoroethene.',
  ], { size: 13.5, fill: C.cream, border: 'F1D9A8' });
  [['propene', alkene(['CH3', 'H', 'H', 'H'])], ['2-methylbut-2-ene', alkene(['CH3', 'CH3', 'CH3', 'H'])], ['1,2-dibromoethene', alkene(['Br', 'H', 'Br', 'H'])]].forEach(([n, m], i) => assert.strictEqual(ezOf(m) !== 'none', [false, false, true][i], n));
  D.quickCheck(s, 'What do you compare on **each carbon** to decide priority?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) but-2-ene and 1,2-dibromoethene (propene and 2-methylbut-2-ene have two identical groups on one carbon; asserted). 2) Both Cl on the same side of C=C, both H on the other. 3) Cl (17) on the first carbon; CH₃ (6) on the second. 4) The four groups (Br, H, Cl, F) are all different: no group is common to both carbons.\nQUICK CHECK: the atomic numbers of the atoms directly attached.');
  reg(s, 'Practice: E/Z');
}

// ======================= 12 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 4.1.3 (d) • stereoisomerism', [
  { q: 'Define **stereoisomers**.', marks: 1, ms: 'Same structural formula, different arrangement of atoms in space (1).' },
  { q: 'State the two conditions for E/Z isomerism.', marks: 2, ms: 'C=C (restricted rotation) (1); two different groups on each carbon of the C=C (1).' },
  { q: 'Explain why but-1-ene does not show E/Z isomerism.', marks: 1, ms: 'C1 has two identical groups (two H atoms) (1).' },
  { q: 'In 2-bromobut-2-ene with both CH₃ groups on the same side, assign E or Z and explain.', marks: 2, ms: 'Br has higher priority than CH₃ on C2 and is opposite the CH₃ on C3 (1); E (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 13 REACTIVITY =======================
reg(D.contentSlide({
  title: 'Why Alkenes Are More Reactive than Alkanes',
  subtitle: 'Specification 4.1.3 (e)',
  tag: '4.1.3 (e)', caption: `π-bond ≈ C=C − C–C = ${BE['C=C']} − ${BE['C–C']} = ${PI} kJ mol⁻¹`,
  draw: (s, p) => {
    const g = { x: 1.4, y: 1.7, w: 4.5, h: 2.6 };
    [['C–C (σ)', BE['C–C'], C.blue], ['π-bond', PI, C.red], ['C=C (σ + π)', BE['C=C'], '6A3FA0']].forEach(([t, v, col], i) => {
      const w = v / 650 * g.w, y = g.y + i * 0.85;
      box(s, g.x, y, w, 0.55, col, null); label(s, g.x - 1.0, y, 0.95, `**${t}**`, { size: 10, h: 0.55, align: 'right' });
      label(s, g.x + w + 0.05, y, 0.8, `${v}`, { size: 11, h: 0.55, bold: true, align: 'left' });
    });
    box(s, 0.75, 4.6, 5.5, 1.05, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.6, 5.2, 'The π-electrons are **exposed** above and below the plane: they attract **electrophiles**.', { size: 11, h: 1.05, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'The **π-bond** has a **lower bond enthalpy** than a σ-bond: it **breaks more easily**.',
    'Its electron density is **outside** the C–C axis, so it is **more exposed** to attack.',
    'Alkenes take part in **addition** reactions: the π-bond breaks and two new σ-bonds form.',
    'The product is **saturated**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ethene reacts with bromine but ethane does not (in the dark).',
    steps: [['Ethene', 'π-bond: weaker and electron-rich, exposed'], ['Ethane', 'only strong, non-polar σ-bonds'], ['Answer', 'π-bond breaks easily: addition occurs']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the π-bond weaker than the σ-bond?',
  notes: `QUICK CHECK ANSWER: sideways overlap of p-orbitals is less effective than direct (end-on) overlap.\nSpec 4.1.3 (e): reactivity of alkenes in terms of the relatively low bond enthalpy of the π-bond. π estimated from average bond enthalpies: ${BE['C=C']} − ${BE['C–C']} = ${PI} kJ mol⁻¹ (asserted < σ).`,
}), '4.1.3 (e) Reactivity');

// ======================= 14 ADDITION: H2 AND HALOGENS =======================
reg(D.contentSlide({
  title: 'Addition of Hydrogen and Halogens',
  subtitle: 'Specification 4.1.3 (f)',
  tag: '4.1.3 (f)', caption: 'the C=C opens and one atom adds to each carbon',
  draw: (s, p) => {
    addRow(s, 1.5, 'etheneS', 'H₂', 'Ni, 150 °C', 'ethane', 'Hydrogenation');
    addRow(s, 2.85, 'propeneS', 'Br₂', 'room temp.', 'dbp', 'Halogenation');
    cap(s, 3.7, 3.85, 2.4, '1,2-dibromopropane', C.ink);
    box(s, 0.75, 4.5, 5.5, 1.15, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.5, 5.2, `${strip('H2')}\n${strip('Br2')}`, { size: 11.5, h: 1.15, align: 'left', bold: true });
  },
  head: 'Key ideas',
  lines: [
    '**Hydrogen:** alkene + H₂ → **alkane**; **nickel catalyst**, about **150 °C**.',
    'Used to **harden** vegetable oils into margarine.',
    '**Halogens:** alkene + X₂ → **dihaloalkane** at **room temperature**.',
    'One atom adds to **each** carbon of the C=C.',
  ],
  worked: { head: 'Worked example', q: 'Name the product of but-2-ene with chlorine.',
    steps: [['Add', 'Cl to C2 and Cl to C3'], ['Chain', 'butane'], ['Answer', '2,3-dichlorobutane']], size: 11 },
  workedH: 1.75,
  qc: 'State the catalyst and temperature for hydrogenation.',
  notes: `QUICK CHECK ANSWER: nickel, about 150 °C.\nSpec 4.1.3 (f)(i)–(ii): addition of hydrogen (Ni catalyst) and halogens. Skeletal structures from atom graphs; ${strip('H2')}; ${strip('Br2')} (balanced).`,
}), '4.1.3 (f) H₂ and halogens');

// ======================= 15 ADDITION: HX AND STEAM =======================
reg(D.contentSlide({
  title: 'Addition of Hydrogen Halides and Steam',
  subtitle: 'Specification 4.1.3 (f)',
  tag: '4.1.3 (f)', caption: 'H adds to one carbon, the other atom or group to the other',
  draw: (s, p) => {
    addRow(s, 1.5, 'etheneS', 'HBr', 'room temp.', 'bromoethane', 'Hydrogen halide');
    addRow(s, 2.85, 'etheneS', 'H₂O(g)', 'H₃PO₄, 300 °C', 'ethanol', 'Hydration (steam)');
    box(s, 0.75, 4.5, 5.5, 1.15, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.5, 5.2, 'Unsymmetrical alkenes (propene) can give **two products**: see Markownikoff in part B.', { size: 11, h: 1.15, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Hydrogen halides:** alkene + HX → **haloalkane**, room temperature (gaseous HX).',
    '**Steam:** alkene + H₂O(g) → **alcohol**, with **phosphoric acid (H₃PO₄)** catalyst, high temperature and pressure.',
    'Hydration of ethene is the industrial route to **ethanol**.',
    'With a symmetrical alkene there is only **one** product.',
  ],
  worked: { head: 'Worked example', q: 'Name the product of but-2-ene with HCl.',
    steps: [['Add', 'H to one C, Cl to the other'], ['Symmetrical', 'only one product'], ['Answer', `2-chlorobutane (${F(molFormula(P.chlorobutane2))})`]], size: 11 },
  workedH: 1.75,
  qc: 'Name the catalyst for the hydration of ethene.',
  notes: `QUICK CHECK ANSWER: phosphoric acid, H₃PO₄.\nSpec 4.1.3 (f)(iii)–(iv): addition of hydrogen halides and of steam in the presence of an acid catalyst. Typical industrial conditions ~300 °C, 6–7 MPa (check textbook). ${strip('HBr')}; ${strip('H2O')}; ${strip('but2ene HCl')} (balanced).`,
}), '4.1.3 (f) HX and steam');

// ======================= 16 BROMINE TEST =======================
reg(D.contentSlide({
  title: 'Testing for Unsaturation',
  subtitle: 'Specification 4.1.3 (g)',
  tag: '4.1.3 (g)', caption: 'bromine water: stays orange with an alkane, decolourises with an alkene',
  draw: (s, p) => {
    const tube = (x, col, t) => { box(s, x + 0.03, 2.6, 0.54, 1.3, col, null); s.addShape(SH.ROUNDED_RECTANGLE, { x, y: 1.75, w: 0.6, h: 2.15, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: C.ink, width: 1.5 }, rectRadius: 0.3 }); label(s, x - 0.5, 3.95, 1.6, t, { size: 10, h: 0.5 }); };
    tube(1.2, 'F39A3B', '**before**\norange');
    tube(3.0, 'F39A3B', '**+ alkane**\nstays orange');
    tube(4.8, 'F4F8FC', '**+ alkene**\ncolourless');
    box(s, 0.75, 4.7, 5.5, 0.95, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.7, 5.2, `e.g. cyclohexene: ${strip('cyhex Br2')} (bromine adds across C=C)`, { size: 10.5, h: 0.95, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Add **bromine water** (orange) and **shake**.',
    '**Alkene:** bromine water **decolourises** (orange → colourless) as Br₂ **adds** across the C=C.',
    '**Alkane:** **no change** (stays orange): no reaction in the dark.',
    'Always say "**decolourises**", not "goes clear".',
  ],
  worked: { head: 'Exam technique', q: 'Describe a test to distinguish hexane from hex-1-ene.',
    steps: [['Reagent', 'bromine water, shake'], ['Hex-1-ene', 'orange → colourless'], ['Hexane', 'stays orange']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the test work for any C=C compound?',
  notes: `QUICK CHECK ANSWER: Br₂ adds across any C=C, using up the orange bromine.\nSpec 4.1.3 (g): the use of bromine to test for the presence of C=C. ${strip('cyhex Br2')} (balanced). Tube colours illustrative.`,
}), '4.1.3 (g) Bromine test');

// ======================= 17 PRACTICE: ADDITION =======================
{
  const s = D.contentHeader('Practice: Addition Reactions', 'Specification 4.1.3 (f) • reagent → product → conditions', { tag: '4.1.3 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Pent-2-ene reacts with steam. Name the products and state the conditions.',
    [['Reagent', 'H₂O(g), H₃PO₄ catalyst'], ['Add', 'H to one C, OH to the other'], ['Products', 'pentan-2-ol and pentan-3-ol'], ['Formula', `both ${F(molFormula(MOL.pentan2ol))}`], ['Answer', 'two position isomers form']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for ethene with chlorine and name the product.',
    '**2** Give the product and conditions for pent-2-ene with hydrogen.',
    '**3** Name the product of cyclohexene with HBr.',
    '**4** Propene reacts with HBr. Name the two possible products.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why does but-2-ene give only **one** product with HBr?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${strip('Cl2 ethene')}: 1,2-dichloroethane. 2) Pentane, ${F('C5H12')}; Ni catalyst, about 150 °C (${strip('pent H2')}). 3) Bromocyclohexane. 4) 1-bromopropane and 2-bromopropane (2-bromopropane is the major product: part B).\nQUICK CHECK: it is symmetrical: adding H and Br either way round gives 2-bromobutane.`);
  reg(s, 'Practice: addition');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 4.1.3 (e)–(g) • reactivity and addition', [
  { q: 'Explain why alkenes are more reactive than alkanes.', marks: 2, ms: 'π-bond has a lower bond enthalpy / is weaker than σ (1); π-electrons exposed above and below the plane (1).' },
  { q: 'Write the equation for ethene with steam and give the catalyst.', marks: 2, ms: `${strip('H2O')} (1); H₃PO₄ (1).` },
  { q: 'Describe the test for an alkene and the positive result.', marks: 2, ms: 'Bromine water (1); orange to colourless / decolourised (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Alkene', 'Unsaturated hydrocarbon, CₙH₂ₙ, with C=C.'],
  ['π-bond', 'Sideways overlap of p-orbitals.'],
  ['σ-bond', 'Direct overlap between nuclei.'],
  ['Restricted rotation', 'No rotation about C=C.'],
  ['Trigonal planar', '3 regions, 120°.'],
  ['Stereoisomers', 'Same structural formula, different 3D arrangement.'],
  ['E/Z isomerism', 'C=C with two different groups on each carbon.'],
  ['CIP rules', 'Higher atomic number = higher priority.'],
  ['Z', 'Higher priorities on the same side.'],
  ['E', 'Higher priorities on opposite sides.'],
  ['Cis–trans', 'Special case: one group common to both carbons.'],
  ['Addition reaction', 'Two reactants → one product.'],
  ['Hydrogenation', 'H₂, Ni catalyst, 150 °C.'],
  ['Hydration', 'Steam, H₃PO₄ catalyst.'],
  ['Halogenation', 'X₂ adds at room temperature.'],
  ['Bromine water test', 'Orange → colourless with C=C.'],
], { notes: 'Cover-and-recall. E/Z: priorities on EACH carbon, then same side (Z) or opposite (E).' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Pent-2-ene, CH₃CH=CHCH₂CH₃, is an alkene.', [
  { l: 'a', q: 'Describe how the π-bond in pent-2-ene forms.', marks: 2, ms: 'Sideways overlap of p-orbitals (1); electron density above and below the plane (1).' },
  { l: 'b', q: 'State the bond angle around each carbon of the C=C.', marks: 1, ms: '120° (1).' },
  { l: 'c', q: 'Explain why pent-2-ene shows E/Z isomerism.', marks: 2, ms: 'Restricted rotation about C=C (1); each carbon of C=C has two different groups (1).' },
  { l: 'd', q: 'Name the isomer in which the CH₃ and C₂H₅ groups are on the same side.', marks: 1, ms: `(${ezOf(MOL.Zpent2ene)})-pent-2-ene (1).` },
  { l: 'e', q: 'Explain why pent-2-ene is more reactive than pentane.', marks: 2, ms: 'π-bond weaker than σ (lower bond enthalpy) (1); π-electrons exposed to attack (1).' },
  { l: 'f', q: 'Write the equation for pent-2-ene with hydrogen and give the conditions.', marks: 2, ms: `${strip('pent H2')} (1); Ni catalyst, about 150 °C (1).` },
  { l: 'g', q: 'Pent-2-ene reacts with steam. Name the two products.', marks: 1, ms: 'Pentan-2-ol and pentan-3-ol (1).' },
  { l: 'h', q: 'Describe a chemical test to show pent-2-ene is unsaturated.', marks: 2, ms: 'Add bromine water (1); orange to colourless (1).' },
], 13, { subtitle: 'Specification 4.1.3 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define stereoisomers and state the two conditions for E/Z isomerism.', marks: 3, ms: 'Same structural formula, different spatial arrangement (1); C=C / restricted rotation (1); two different groups on each carbon (1).' },
  { n: '2', q: 'Which show E/Z isomerism: propene, but-2-ene, 2-methylpropene, 1,2-dichloroethene?', marks: 2, ms: 'But-2-ene (1); 1,2-dichloroethene (1).' },
  { n: '3', q: 'Give the products of propene with (a) H₂ (b) Br₂ (c) HBr (d) steam, with conditions for (a) and (d).', marks: 4, ms: '(a) propane, Ni 150 °C (1); (b) 1,2-dibromopropane (1); (c) 2-bromopropane / 1-bromopropane (1); (d) propan-2-ol / propan-1-ol, H₃PO₄ (1).' },
  { n: '4', q: 'Explain why the π-bond makes alkenes more reactive than alkanes.', marks: 2, ms: 'Lower bond enthalpy than σ (1); electron density exposed above and below the plane (1).' },
  { n: '5', q: '**Extended response.** Explain E/Z and cis–trans isomerism. Use but-2-ene and 2-bromobut-2-ene to show how CIP priorities are used and why cis–trans can disagree with E/Z.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Stereoisomers: same structural formula, different arrangement in space; need C=C and two different groups on each carbon.',
    'CIP: higher atomic number of attached atom = higher priority on each carbon.',
    'Z: higher priorities same side; E: opposite sides.',
    'But-2-ene: CH₃ beats H; cis = Z, trans = E.',
    '2-bromobut-2-ene: on C2, Br beats CH₃; so the isomer with CH₃ groups cis is E.',
    'Cis–trans only applies when one group is common to both carbons; E/Z always applies.',
  ], 'Level 3 answers define the terms, apply CIP rules correctly to both examples AND explain why cis–trans and E/Z can differ.');
}
D.homework('Answer every question. For E/Z, state the priority on each carbon.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_4.1.3_A_AlkenesBondingAddition.pptx')).then(() => { console.log(SLIDES.join('\n')); });
