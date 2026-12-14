// build_6_2_3.js — OCR A Level Chemistry A (H432) 6.2.3 Polyesters and polyamides:
// condensation polymerisation (polyesters, polyamides); acid and base hydrolysis of ester and amide groups in polymers;
// predicting repeat units from monomers, monomers from a polymer section, and the type of polymerisation.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_6_2_3.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, parseF } = require('./alevel_common');

const DECK = {
  code: '6.2.3',
  title: 'Polyesters and polyamides',
  subtitle: 'Condensation polymers, hydrolysis and predicting monomers',
  specRange: '6.2.3 (a)–(c)',
  paper: 'Papers 2 and 3',
  keywords: ['Condensation polymer', 'Polyester', 'Polyamide', 'Repeat unit', 'Hydrolysis', 'Monomer'],
};
const D = T.init(DECK);
const { line, label, box, SH } = D;
const { whereFits } = require('./alevel_common').draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);

// ======================= FORMULA ARITHMETIC (checked) =======================
const AR = { C: 12.0, H: 1.0, N: 14.0, O: 16.0, Cl: 35.5, Na: 23.0 };
const atoms = f => parseF(f).atoms;
function combine(add, lose) {
  const n = {};
  add.forEach(f => Object.entries(atoms(f)).forEach(([k, v]) => n[k] = (n[k] || 0) + v));
  lose.forEach(([k2, f]) => Object.entries(atoms(f)).forEach(([k, v]) => n[k] -= k2 * v));
  return n;
}
const hill = n => ['C', 'H', ...Object.keys(n).filter(k => k !== 'C' && k !== 'H').sort()].filter(k => n[k]).map(k => k + (n[k] > 1 ? n[k] : '')).join('');
const mr = f => Math.round(Object.entries(atoms(f)).reduce((t, [k, v]) => t + AR[k] * v, 0) * 10) / 10;
const POLY = {
  PET: { name: 'PET (Terylene)', type: 'polyester', mons: ['HOOCC6H4COOH', 'HOCH2CH2OH'], monNames: ['benzene-1,4-dicarboxylic acid', 'ethane-1,2-diol'], lose: 2, ru: '[OCC6H4COOCH2CH2O]', toks: ['CO', 'ring', 'CO', 'O', 'CH₂CH₂', 'O'], mr: 192.0 },
  PLA: { name: 'poly(lactic acid)', type: 'polyester', mons: ['CH3CH(OH)COOH'], monNames: ['2-hydroxypropanoic acid'], lose: 1, ru: '[OCH(CH3)CO]', toks: ['O', 'CH(CH₃)', 'CO'], mr: 72.0 },
  N66: { name: 'nylon-6,6', type: 'polyamide', mons: ['HOOC(CH2)4COOH', 'H2N(CH2)6NH2'], monNames: ['hexanedioic acid', 'hexane-1,6-diamine'], lose: 2, ru: '[OC(CH2)4CONH(CH2)6NH]', toks: ['CO', '(CH₂)₄', 'CO', 'NH', '(CH₂)₆', 'NH'], mr: 226.0 },
  KEV: { name: 'Kevlar', type: 'polyamide', mons: ['HOOCC6H4COOH', 'H2NC6H4NH2'], monNames: ['benzene-1,4-dicarboxylic acid', 'benzene-1,4-diamine'], lose: 2, ru: '[OCC6H4CONHC6H4NH]', toks: ['CO', 'ring', 'CO', 'NH', 'ring', 'NH'], mr: 238.0 },
  N6: { name: 'nylon-6', type: 'polyamide', mons: ['H2N(CH2)5COOH'], monNames: ['6-aminohexanoic acid'], lose: 1, ru: '[NH(CH2)5CO]', toks: ['NH', '(CH₂)₅', 'CO'], mr: 113.0 },
};
Object.entries(POLY).forEach(([k, p]) => {
  const want = hill(combine(p.mons, [[p.lose, 'H2O']]));
  assert.strictEqual(hill(atoms(p.ru)), want, 'repeat unit ' + k);
  p.formula = want;
  calc('Mr repeat ' + k, mr(p.ru), p.mr);
});
// addition polymers: repeat unit has the same formula as the monomer
const ADD = [['propene', 'CH2=CHCH3', 'poly(propene)', '–CH₂–CH(CH₃)–'], ['chloroethene', 'CH2=CHCl', 'poly(chloroethene) (PVC)', '–CH₂–CHCl–'], ['tetrafluoroethene', 'CF2=CF2', 'PTFE', '–CF₂–CF₂–'], ['phenylethene', 'CH2=CHC6H5', 'poly(phenylethene)', '–CH₂–CH(C₆H₅)–']];
ADD.forEach(([m, f, , ru]) => assert.deepStrictEqual(atoms(f.replace('=', '')), atoms(ru.replace(/[–()]/g, x => x === '–' ? '' : x).replace(/[₀-₉]/g, c => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)])), m));
// acyl chloride route to nylon-6,6: loses HCl instead of water
assert.strictEqual(hill(combine(['ClOC(CH2)4COCl', 'H2N(CH2)6NH2'], [[2, 'HCl']])), POLY.N66.formula);
// chain lengths
const nOf = (M, p) => Math.round(M / POLY[p].mr);
calc('n nylon', nOf(45200, 'N66'), 200);
calc('n PLA', nOf(144000, 'PLA'), 2000);
calc('n Kevlar', nOf(59500, 'KEV'), 250);
calc('%N nylon', Math.round(28 / 226 * 1000) / 10, 12.4);
calc('mass water per mol PET repeat', 2 * 18, 36);

// ======================= EQUATIONS (checked) =======================
eq('PET dimer', [[1, 'HOOCC6H4COOH', 's'], [1, 'HOCH2CH2OH', 'l']], [[1, 'HOOCC6H4COOCH2CH2OH', 's'], [1, 'H2O', 'l']]);
eq('nylon dimer', [[1, 'HOOC(CH2)4COOH', 's'], [1, 'H2N(CH2)6NH2', 's']], [[1, 'HOOC(CH2)4CONH(CH2)6NH2', 's'], [1, 'H2O', 'l']]);
eq('nylon acyl', [[1, 'ClOC(CH2)4COCl', 'l'], [1, 'H2N(CH2)6NH2', 'l']], [[1, 'ClOC(CH2)4CONH(CH2)6NH2', 's'], [1, 'HCl', 'g']]);
eq('PLA dimer', [[2, 'CH3CH(OH)COOH', 'l']], [[1, 'CH3CH(OH)COOCH(CH3)COOH', 'l'], [1, 'H2O', 'l']]);
eq('PET acid', [[1, '[OCC6H4COOCH2CH2O]', 's'], [2, 'H2O', 'l']], [[1, 'HOOCC6H4COOH', 's'], [1, 'HOCH2CH2OH', 'aq']]);
eq('PET base', [[1, '[OCC6H4COOCH2CH2O]', 's'], [2, 'NaOH', 'aq']], [[1, 'NaOOCC6H4COONa', 'aq'], [1, 'HOCH2CH2OH', 'aq']]);
eq('PLA acid', [[1, '[OCH(CH3)CO]', 's'], [1, 'H2O', 'l']], [[1, 'CH3CH(OH)COOH', 'aq']]);
eq('PLA base', [[1, '[OCH(CH3)CO]', 's'], [1, 'NaOH', 'aq']], [[1, 'CH3CH(OH)COONa', 'aq']]);
eq('N66 acid', [[1, '[OC(CH2)4CONH(CH2)6NH]', 's'], [2, 'H2O', 'l'], [2, 'HCl', 'aq']], [[1, 'HOOC(CH2)4COOH', 'aq'], [1, 'ClH3N(CH2)6NH3Cl', 'aq']]);
eq('N66 base', [[1, '[OC(CH2)4CONH(CH2)6NH]', 's'], [2, 'NaOH', 'aq']], [[1, 'NaOOC(CH2)4COONa', 'aq'], [1, 'H2N(CH2)6NH2', 'aq']]);
eq('N6 acid', [[1, '[NH(CH2)5CO]', 's'], [1, 'H2O', 'l'], [1, 'HCl', 'aq']], [[1, 'ClH3N(CH2)5COOH', 'aq']]);
eq('N6 base', [[1, '[NH(CH2)5CO]', 's'], [1, 'NaOH', 'aq']], [[1, 'H2N(CH2)5COONa', 'aq']]);
eq('KEV acid', [[1, '[OCC6H4CONHC6H4NH]', 's'], [2, 'H2O', 'l'], [2, 'HCl', 'aq']], [[1, 'HOOCC6H4COOH', 's'], [1, 'ClH3NC6H4NH3Cl', 'aq']]);
// polymer equations with n (atoms checked above via repeat-unit formulae)
const NEQ = {
  PET: 'n HOOCC₆H₄COOH + n HOCH₂CH₂OH → –[OCC₆H₄COOCH₂CH₂O]ₙ– + 2n H₂O',
  PLA: 'n CH₃CH(OH)COOH → –[OCH(CH₃)CO]ₙ– + n H₂O',
  N66: 'n HOOC(CH₂)₄COOH + n H₂N(CH₂)₆NH₂ → –[OC(CH₂)₄CONH(CH₂)₆NH]ₙ– + 2n H₂O',
  KEV: 'n HOOCC₆H₄COOH + n H₂NC₆H₄NH₂ → –[OCC₆H₄CONHC₆H₄NH]ₙ– + 2n H₂O',
};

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
// horizontal displayed chain: tokens are groups, 'CO' (C with =O above), 'NH' (N with H below), 'ring' (para benzene)
const ATCOL = t => /^(O|OH|HO)$/.test(t) ? 'C62828' : /^(N|NH₂|H₂N)$/.test(t) ? '1565C0' : C.ink;
const VH = (cx, cy, r, k) => { const a = 60 * k * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
function chainDraw(s, x, y, toks, o = {}) {
  const sz = o.size || 11, bl = o.bond || 0.2, dry = !!o.dry, r = 0.26;
  const L = (...a) => { if (!dry) line(...a); }, LB = (...a) => { if (!dry) label(...a); };
  let cx = x;
  const tw = t => Math.max(0.22, [...t].length * 0.088 * sz / 11 + 0.06);
  const ext = side => { // continuation bond with bracket (poly) or plain bond (section)
    L(s, cx, y, cx + 0.38, y, C.ink, 1.5);
    if (o.poly) { const bx = cx + 0.19, d = side === 'L' ? 0.08 : -0.08; L(s, bx, y - 0.5, bx, y + 0.5, C.ink, 1.25); L(s, bx, y - 0.5, bx + d, y - 0.5, C.ink, 1.25); L(s, bx, y + 0.5, bx + d, y + 0.5, C.ink, 1.25); if (side === 'R') LB(s, bx + 0.02, y + 0.3, 0.3, '**n**', { size: 11, h: 0.26, align: 'left' }); }
    cx += 0.38;
  };
  if (o.poly || o.section) ext('L');
  toks.forEach((t, i) => {
    if (i > 0) { L(s, cx, y, cx + bl, y, C.ink, 1.5); cx += bl; }
    if (t === 'ring') {
      const c = cx + r;
      if (!dry) { for (let k = 0; k < 6; k++) { const [x1, y1] = VH(c, y, r, k), [x2, y2] = VH(c, y, r, k + 1); line(s, x1, y1, x2, y2, C.ink, 1.5); } s.addShape(SH.OVAL, { x: c - r * 0.58, y: y - r * 0.58, w: r * 1.16, h: r * 1.16, fill: { type: 'none' }, line: { color: C.ink, width: 1.25 } }); }
      cx += 2 * r; return;
    }
    const txt = t === 'CO' ? 'C' : t === 'NH' ? 'N' : t, w = tw(txt);
    LB(s, cx, y - 0.14, w, `**${txt}**`, { size: sz, h: 0.28, color: ATCOL(txt) });
    const m = cx + w / 2;
    if (t === 'CO') { L(s, m - 0.035, y - 0.13, m - 0.035, y - 0.42, C.ink, 1.25); L(s, m + 0.035, y - 0.13, m + 0.035, y - 0.42, C.ink, 1.25); LB(s, m - 0.15, y - 0.68, 0.3, '**O**', { size: sz, h: 0.26, color: 'C62828' }); }
    if (t === 'NH') { L(s, m, y + 0.13, m, y + 0.38, C.ink, 1.25); LB(s, m - 0.15, y + 0.38, 0.3, '**H**', { size: sz, h: 0.26, color: '1565C0' }); }
    cx += w;
  });
  if (o.poly || o.section) ext('R');
  return cx - x;
}
const chainC = (s, xc, y, toks, o = {}) => { const w = chainDraw(s, 0, y, toks, { ...o, dry: true }); chainDraw(s, xc - w / 2, y, toks, o); return w; };

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Polyesters and polyamides',
  titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 6 Organic chemistry and analysis` },
    { icon: '[ ]ₙ', text: 'Condensation polymerisation, hydrolysis of polymers, and predicting repeat units and monomers' },
    { icon: '✓', text: 'Repeat-unit formulae are checked against monomers minus water; hydrolysis equations balanced' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 6.2.3 Polyesters and polyamides: (a) condensation polymerisation to form polyesters and polyamides; (b) acid and base hydrolysis of the ester or amide groups in polyesters and polyamides; (c) prediction from addition and condensation polymerisation of (i) the repeat unit from given monomer(s), (ii) the monomer(s) required for a given section of polymer, (iii) the type of polymerisation. Letters from memory: see SPEC_6_2_3.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '6.2.3 (a)', text: 'Describe **condensation polymerisation**.' },
  { code: '6.2.3 (a)', text: 'Form **polyesters** from diols and dicarboxylic acids.' },
  { code: '6.2.3 (a)', text: 'Form **polyamides** from diamines and dicarboxylic acids.' },
  { code: '6.2.3 (b)', text: 'Write equations for **acid hydrolysis** of polymers.' },
  { code: '6.2.3 (b)', text: 'Write equations for **base hydrolysis** of polymers.' },
  { code: '6.2.3 (c)', text: 'Draw the **repeat unit** from given monomers.' },
  { code: '6.2.3 (c)', text: 'Deduce **monomers** from a polymer section.' },
  { code: '6.2.3 (c)', text: 'Decide whether a polymer is **addition** or **condensation**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 6.2.3 (a)–(c), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('6.2.3', [
  'Builds on **esters** (6.1.3), **amides and peptide links** (6.2.2) and **addition polymers** (4.1.3).',
  'Hydrolysis uses the same chemistry as ester and amide hydrolysis.',
  'Leads to **organic synthesis** (6.2.5) and links to biodegradable polymers.',
  'Exam errors: **missing continuation bonds** or n; putting **–O–** at both ends of a repeat unit.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.1.3 • alkenes', q: 'Draw the repeat unit of poly(ethene).' },
  { from: '6.1.3 • esters', q: 'Name the products of ethyl ethanoate + NaOH(aq).' },
  { from: '6.1.3 • acyl chlorides', q: 'What forms from an acyl chloride and an alcohol?' },
  { from: '6.2.2 • peptides', q: 'What small molecule forms when a peptide link is made?' },
  { from: '6.2.1 • amines', q: 'Write the formula of the salt from H₂NCH₂CH₂NH₂ + excess HCl.' },
  { from: '2.1.3 • moles', q: 'Calculate Mr of H₂O and HCl.' },
], { subtitle: 'Recall from 2.1.3, 4.1.3, 6.1.3, 6.2.1 and 6.2.2 • 6 minutes • no notes', notes: 'ANSWERS\n1. –[CH₂–CH₂]ₙ– with continuation bonds.\n2. Sodium ethanoate and ethanol.\n3. An ester (+ HCl).\n4. Water.\n5. ClH₃NCH₂CH₂NH₃Cl.\n6. 18.0 and 36.5.' }), 'Retrieval starter');

// ======================= 5 CONDENSATION POLYMERISATION =======================
reg(D.contentSlide({
  title: 'Condensation Polymerisation',
  subtitle: 'Specification 6.2.3 (a)',
  tag: '6.2.3 (a)', caption: 'condensation: each new link releases a small molecule; addition: no other product',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.4, 1.95, 1.95], ['', 'addition', 'condensation'], [
      ['monomers', 'alkenes (C=C)', 'two functional groups each'],
      ['other product', 'none', 'H₂O (or HCl)'],
      ['backbone', 'C–C only', 'contains ester / amide link'],
      ['examples', 'poly(propene), PVC', 'PET, nylon-6,6, Kevlar'],
      ['breakdown', 'inert: not hydrolysed', 'hydrolysed by acid/base'],
    ], { size: 10.5, rowH: 0.48 });
    label(s, 0.85, 4.65, 5.3, 'Each monomer needs **two** reactive groups so the chain can grow at both ends.', { size: 10.5, h: 0.6, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Condensation polymerisation:** monomers join with loss of a **small molecule** (usually water).',
    '**Polyesters:** ester links –COO–. **Polyamides:** amide links –CONH–.',
    'Monomers are **bifunctional**: two reactive groups per molecule.',
    'Either two different monomers, or **one** monomer with both groups.',
  ],
  worked: { head: 'Exam technique', q: 'Why can ethanol not form a polyester with a dicarboxylic acid?',
    steps: [['Ethanol', 'only one –OH group'], ['Result', 'reacts once: chain stops'], ['Answer', 'need a diol (two –OH)']], size: 11 },
  workedH: 1.75,
  qc: 'Name the small molecule lost when a diol reacts with a dicarboxylic acid.',
  notes: 'QUICK CHECK ANSWER: water.\nSpec 6.2.3 (a).',
}), '6.2.3 (a) Condensation');

// ======================= 6 POLYESTERS =======================
reg(D.contentSlide({
  title: 'Polyesters',
  subtitle: 'Specification 6.2.3 (a)',
  tag: '6.2.3 (a)', caption: 'repeat unit of PET: one acid part + one diol part, linked by ester groups',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**dicarboxylic acid + diol → polyester + water**', { size: 11, h: 0.28, color: C.blue });
    chainC(s, 3.5, 2.75, POLY.PET.toks, { poly: true, size: 11 });
    eqBox(s, 0.85, 3.6, 5.3, NEQ.PET, { size: 9.5, h: 0.5 });
    cream(s, 0.85, 4.25, 5.3, 1.4, [`Monomers: ${POLY.PET.monNames.join(' + ')}.`, `Repeat unit ${sub(POLY.PET.formula)}, Mr = ${POLY.PET.mr.toFixed(1)} (monomers − 2 H₂O).`], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'The –COOH of one monomer reacts with the –OH of another: **ester link** –COO–.',
    '**2n H₂O** forms for n repeat units from two monomers.',
    'Draw the repeat unit with **brackets**, **continuation bonds** and **n**.',
    'Using a **diacyl dichloride** instead of the acid releases **HCl**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for the first ester link in PET.',
    steps: [['Join', '–COOH + HO–'], ['Equation', EQ['PET dimer']], ['Link', '–COO– (ester)']], size: 10.5 },
  workedH: 1.75,
  qc: 'What is lost when hexanedioyl dichloride reacts with a diol?',
  notes: `QUICK CHECK ANSWER: HCl.\nSpec 6.2.3 (a). Repeat-unit formula checked as monomers − 2 H₂O; Mr from Ar C 12.0, H 1.0, O 16.0.`,
}), '6.2.3 (a) Polyesters');

// ======================= 7 ONE-MONOMER POLYESTER =======================
reg(D.contentSlide({
  title: 'Polyesters from One Monomer',
  subtitle: 'Specification 6.2.3 (a)',
  tag: '6.2.3 (a)', caption: 'a hydroxycarboxylic acid has –OH and –COOH, so it can polymerise on its own',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, 'monomer: 2-hydroxypropanoic acid (lactic acid)', { size: 10.5, h: 0.26, color: C.blue });
    chainC(s, 3.5, 2.6, ['HO', 'CH(CH₃)', 'CO', 'OH'], { size: 11 });
    label(s, 0.85, 3.0, 5.3, 'repeat unit of poly(lactic acid), PLA', { size: 10.5, h: 0.26, color: C.blue });
    chainC(s, 3.5, 4.05, POLY.PLA.toks, { poly: true, size: 11 });
    eqBox(s, 0.85, 4.7, 5.3, NEQ.PLA, { size: 10.5, h: 0.42 });
    label(s, 0.85, 5.15, 5.3, `Repeat unit ${sub(POLY.PLA.formula)}, Mr = ${POLY.PLA.mr.toFixed(1)}: monomer − H₂O.`, { size: 10, h: 0.3, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'One monomer with **both** –OH and –COOH forms a polyester alone.',
    'Repeat unit = **one** monomer − **one** H₂O.',
    'PLA is made from plant sugars and is **biodegradable** (hydrolysed).',
    'Same idea for polyamides: 6-aminohexanoic acid → **nylon-6**.',
  ],
  worked: { head: 'Worked example', q: 'Draw the repeat unit of nylon-6 from H₂N(CH₂)₅COOH.',
    steps: [['Groups', '–NH₂ and –COOH on one molecule'], ['Repeat unit', '–[NH(CH₂)₅CO]ₙ–'], ['Check', `${sub(POLY.N6.formula)} = monomer − H₂O`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is poly(lactic acid) biodegradable but poly(propene) is not?',
  notes: 'QUICK CHECK ANSWER: PLA has polar ester links that can be hydrolysed; poly(propene) has only non-polar C–C and C–H bonds.\nSpec 6.2.3 (a). Formulae checked.',
}), '6.2.3 (a) One monomer');

// ======================= 8 POLYAMIDES =======================
reg(D.contentSlide({
  title: 'Polyamides',
  subtitle: 'Specification 6.2.3 (a)',
  tag: '6.2.3 (a)', caption: 'repeat units of nylon-6,6 (top) and Kevlar (bottom): amide links –CONH–',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**dicarboxylic acid + diamine → polyamide + water**', { size: 11, h: 0.28, color: C.blue });
    chainC(s, 3.5, 2.6, POLY.N66.toks, { poly: true, size: 10.5, bond: 0.16 });
    label(s, 0.85, 3.2, 5.3, `nylon-6,6: ${sub(POLY.N66.formula)}, Mr ${POLY.N66.mr.toFixed(1)}`, { size: 9.5, h: 0.24, color: C.grey });
    chainC(s, 3.5, 4.35, POLY.KEV.toks, { poly: true, size: 10.5, bond: 0.16 });
    label(s, 0.85, 4.95, 5.3, `Kevlar: ${sub(POLY.KEV.formula)}, Mr ${POLY.KEV.mr.toFixed(1)}`, { size: 9.5, h: 0.24, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    'The –COOH of one monomer reacts with the –NH₂ of another: **amide link** –CONH–.',
    '**Nylon-6,6:** hexanedioic acid + hexane-1,6-diamine (6 C each).',
    '**Kevlar:** benzene-1,4-dicarboxylic acid + benzene-1,4-diamine.',
    'Hydrogen bonds between chains (N–H···O=C) make polyamides **strong**.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for forming nylon-6,6.',
    steps: [['Monomers', 'n of each'], ['Equation', NEQ.N66], ['Water', '2n H₂O']], size: 10 },
  workedH: 1.75,
  qc: 'Which monomer can replace hexanedioic acid, giving HCl instead of water?',
  notes: `QUICK CHECK ANSWER: hexanedioyl dichloride, ClOC(CH₂)₄COCl: ${EQ['nylon acyl']}.\nSpec 6.2.3 (a). Repeat-unit formulae checked against monomers − 2 H₂O (and − 2 HCl for the acyl chloride route).`,
}), '6.2.3 (a) Polyamides');

// ======================= 9 PRACTICE: REPEAT UNITS =======================
{
  const s = D.contentHeader('Practice: Repeat Units', 'Specification 6.2.3 (a), (c) • monomers − water = repeat unit', { tag: '6.2.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A sample of nylon-6,6 has Mr = 45 200. How many repeat units are there in one chain?',
    [['Repeat unit', `${sub(POLY.N66.formula)}`], ['Mr', `12 × 12.0 + 22 × 1.0 + 2 × 14.0 + 2 × 16.0 = ${POLY.N66.mr.toFixed(1)}`], ['n', `45 200 ÷ 226.0 = ${nOf(45200, 'N66')}`], ['Answer', `${nOf(45200, 'N66')} repeat units`]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Draw the repeat unit formed from HOOC(CH₂)₂COOH and HOCH₂CH₂OH.',
    '**2** Draw the repeat unit of nylon-6 and give its Mr.',
    '**3** A PLA chain has Mr = 144 000. Calculate n.',
    '**4** Calculate the percentage by mass of N in nylon-6,6.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many water molecules are released per repeat unit of PET?');
  D.notes(s, `YOUR TURN ANSWERS: 1) –[OC(CH₂)₂COOCH₂CH₂O]ₙ–. 2) –[NH(CH₂)₅CO]ₙ–, Mr ${POLY.N6.mr.toFixed(1)}. 3) 144 000 ÷ 72.0 = ${nOf(144000, 'PLA')}. 4) 28.0 ÷ 226.0 × 100 = 12.4%.\nQUICK CHECK: two.`);
  reg(s, 'Practice: repeat units');
}

// ======================= 10 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 6.2.3 (a) • condensation polymers', [
  { q: 'State what is meant by condensation polymerisation.', marks: 1, ms: 'Monomers join with the loss of a small molecule such as water (1).' },
  { q: 'Draw the repeat unit of the polyester formed from benzene-1,4-dicarboxylic acid and ethane-1,2-diol.', marks: 2, ms: '–[OCC₆H₄COOCH₂CH₂O]ₙ– with ester link correct (1); brackets, continuation bonds, n (1).' },
  { q: 'Name the two monomers used to make nylon-6,6.', marks: 2, ms: 'Hexanedioic acid (or hexanedioyl dichloride) (1); hexane-1,6-diamine (1).' },
  { q: 'Give the molecule lost when a diacyl dichloride reacts with a diamine.', marks: 1, ms: 'HCl (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 11 HYDROLYSIS OF POLYESTERS =======================
reg(D.contentSlide({
  title: 'Hydrolysis of Polyesters',
  subtitle: 'Specification 6.2.3 (b)',
  tag: '6.2.3 (b)', caption: 'the ester links break; the polymer returns to its monomers (or their salts)',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**acid hydrolysis** (hot aqueous acid) → dicarboxylic acid + diol', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.85, 5.3, EQ['PET acid'], { size: 10, h: 0.55 });
    label(s, 0.85, 2.6, 5.3, '**base hydrolysis** (hot NaOH(aq)) → carboxylate salt + diol', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.9, 5.3, EQ['PET base'], { size: 10, h: 0.55 });
    cream(s, 0.85, 3.7, 5.3, 1.95, ['Equations are per **repeat unit** (multiply by n for the chain).', 'Acid: 2 H₂O per repeat unit (two ester links).', 'Base: 2 NaOH per repeat unit; the acid ends become –COO⁻Na⁺.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Acid hydrolysis:** heat with aqueous acid (e.g. HCl): gives the **dicarboxylic acid** and the **diol**.',
    '**Base hydrolysis:** heat with NaOH(aq): gives the **carboxylate salt** and the **diol**.',
    'The diol is the same either way; only the acid part changes.',
    'Base hydrolysis is faster and goes to completion.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for base hydrolysis of PLA (per repeat unit).',
    steps: [['Link broken', 'ester –COO–'], ['Equation', EQ['PLA base']], ['Product', 'sodium 2-hydroxypropanoate']], size: 10.5 },
  workedH: 1.75,
  qc: 'Name the organic products of acid hydrolysis of PLA.',
  notes: `QUICK CHECK ANSWER: 2-hydroxypropanoic acid (lactic acid) only: ${EQ['PLA acid']}.\nSpec 6.2.3 (b). Equations balanced by eq() with the repeat unit written as a formula in square brackets.`,
}), '6.2.3 (b) Polyester hydrolysis');

// ======================= 12 HYDROLYSIS OF POLYAMIDES =======================
reg(D.contentSlide({
  title: 'Hydrolysis of Polyamides',
  subtitle: 'Specification 6.2.3 (b)',
  tag: '6.2.3 (b)', caption: 'acid: the amine end is protonated (ammonium salt); base: the acid end is deprotonated',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**acid hydrolysis** (HCl(aq), heat) → dicarboxylic acid + ammonium salt', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.85, 5.3, EQ['N66 acid'], { size: 9.5, h: 0.62 });
    label(s, 0.85, 2.65, 5.3, '**base hydrolysis** (NaOH(aq), heat) → carboxylate salt + diamine', { size: 10.5, h: 0.26, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.95, 5.3, EQ['N66 base'], { size: 9.5, h: 0.62 });
    table(s, 0.85, 3.85, 5.3, [1.3, 2.0, 2.0], ['', 'acid part', 'amine part'], [['acid', '–COOH', '–NH₃⁺Cl⁻'], ['base', '–COO⁻Na⁺', '–NH₂']], { size: 10.5, rowH: 0.42 });
  },
  head: 'Key ideas',
  lines: [
    '**Acid:** the amide link breaks; the amine is protonated: **–NH₃⁺** salt.',
    '**Base:** the amide link breaks; the acid is deprotonated: **–COO⁻** salt.',
    'Per repeat unit of nylon-6,6: **2 H₂O + 2 HCl** or **2 NaOH**.',
    'Amide links are harder to hydrolyse than ester links.',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for acid hydrolysis of nylon-6 (per repeat unit).',
    steps: [['Link broken', 'amide –CONH–'], ['Equation', EQ['N6 acid']], ['Product', 'ammonium salt of the amino acid']], size: 10.5 },
  workedH: 1.75,
  qc: 'Give the organic products of base hydrolysis of nylon-6,6.',
  notes: `QUICK CHECK ANSWER: sodium hexanedioate and hexane-1,6-diamine: ${EQ['N66 base']}.\nSpec 6.2.3 (b). Equations balanced by eq().`,
}), '6.2.3 (b) Polyamide hydrolysis');

// ======================= 13 PRACTICE: HYDROLYSIS =======================
{
  const s = D.contentHeader('Practice: Hydrolysis', 'Specification 6.2.3 (b) • acid: –COOH and –NH₃⁺ • base: –COO⁻ and –NH₂', { tag: '6.2.3 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Kevlar is hydrolysed by hot HCl(aq). Write the equation per repeat unit.',
    [['Links', 'two amide links per repeat unit'], ['Reagents', '2 H₂O + 2 HCl'], ['Equation', EQ['KEV acid']], ['Products', 'benzene-1,4-dicarboxylic acid + diammonium salt']], { size: 11 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for acid hydrolysis of PET (per repeat unit).',
    '**2** Write the equation for base hydrolysis of nylon-6.',
    '**3** Name the products of base hydrolysis of PET.',
    '**4** Why do polyesters and polyamides degrade but poly(alkenes) do not?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which link is broken in the hydrolysis of a polyamide?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['PET acid']}. 2) ${EQ['N6 base']}. 3) Sodium benzene-1,4-dicarboxylate and ethane-1,2-diol. 4) Polar ester/amide links can be hydrolysed; C–C and C–H bonds in addition polymers are non-polar and unreactive.\nQUICK CHECK: the amide (C–N) link.`);
  reg(s, 'Practice: hydrolysis');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 6.2.3 (b) • hydrolysis', [
  { q: 'Give the reagent and condition for base hydrolysis of a polyester.', marks: 1, ms: 'NaOH(aq) and heat (1).' },
  { q: 'Write the equation for acid hydrolysis of one repeat unit of nylon-6,6.', marks: 2, ms: `Correct products (1); balanced with 2H₂O + 2HCl (1): ${EQ['N66 acid']}.` },
  { q: 'Name the organic products of base hydrolysis of PET.', marks: 2, ms: 'Sodium benzene-1,4-dicarboxylate (1); ethane-1,2-diol (1).' },
  { q: 'Explain why poly(propene) is not hydrolysed.', marks: 1, ms: 'No polar ester/amide links: only non-polar C–C and C–H bonds (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 MONOMERS FROM A POLYMER SECTION =======================
reg(D.contentSlide({
  title: 'Monomers from a Polymer Section',
  subtitle: 'Specification 6.2.3 (c)',
  tag: '6.2.3 (c)', caption: 'polyamide section: break each C–N amide bond; add –OH to C=O, –H to N',
  draw: (s, p) => {
    chainC(s, 3.5, 2.2, ['NH', '(CH₂)₂', 'NH', 'CO', '(CH₂)₃', 'CO', 'NH', '(CH₂)₂', 'NH'], { section: true, size: 10, bond: 0.13 });
    label(s, 0.85, 2.85, 5.3, '↓ hydrolyse each amide link', { size: 10.5, h: 0.26, color: C.red });
    chainC(s, 3.5, 3.95, ['HO', 'CO', '(CH₂)₃', 'CO', 'OH'], { size: 10.5 });
    label(s, 0.85, 4.25, 5.3, 'pentanedioic acid', { size: 9.5, h: 0.24, color: C.grey });
    chainC(s, 3.5, 4.85, ['H₂N', '(CH₂)₂', 'NH₂'], { size: 10.5 });
    label(s, 0.85, 5.15, 5.3, 'ethane-1,2-diamine', { size: 9.5, h: 0.24, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Step 1:** find the **ester** (–COO–) or **amide** (–CONH–) links.',
    '**Step 2:** break the **C–O** (ester) or **C–N** (amide) single bond.',
    '**Step 3:** add **–OH** to each C=O (gives –COOH); add **–H** to O or N.',
    'If the backbone is only C–C, it is an **addition** polymer: put back the C=C.',
  ],
  worked: { head: 'Worked example', q: 'Give the monomer(s) of –[OCH₂CH₂OOC(CH₂)₄CO]ₙ–.',
    steps: [['Links', 'ester'], ['Diol', 'HOCH₂CH₂OH'], ['Acid', 'HOOC(CH₂)₄COOH']], size: 11 },
  workedH: 1.75,
  qc: 'How many different monomers give a polymer whose repeat unit is –[NH(CH₂)₃CO]ₙ–?',
  notes: 'QUICK CHECK ANSWER: one: 4-aminobutanoic acid, H₂N(CH₂)₃COOH.\nSpec 6.2.3 (c)(ii). Check: monomers − 2 H₂O = repeat unit.',
}), '6.2.3 (c) Monomers');
assert.strictEqual(hill(combine(['HOOC(CH2)3COOH', 'H2N(CH2)2NH2'], [[2, 'H2O']])), hill(atoms('[OC(CH2)3CONH(CH2)2NH]')));
assert.strictEqual(hill(combine(['HOOC(CH2)4COOH', 'HOCH2CH2OH'], [[2, 'H2O']])), hill(atoms('[OCH2CH2OOC(CH2)4CO]')));

// ======================= 16 ADDITION OR CONDENSATION =======================
reg(D.contentSlide({
  title: 'Addition or Condensation?',
  subtitle: 'Specification 6.2.3 (c)',
  tag: '6.2.3 (c)', caption: 'addition polymers: the repeat unit has the same formula as the monomer (checked)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.6, 2.1, 1.6], ['monomer', 'polymer', 'repeat unit'], ADD.map(([m, , pn, ru]) => [m, pn, ru]), { size: 10, rowH: 0.48 });
    cream(s, 0.85, 4.15, 5.3, 1.5, ['**Monomer has C=C** → addition.', '**Monomers have –OH/–NH₂ and –COOH** → condensation.', '**Polymer backbone has –COO– or –CONH–** → condensation.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Addition:** C=C opens; repeat unit = monomer formula; **no** by-product.',
    '**Condensation:** ester/amide links; a small molecule is **lost**.',
    'From the polymer: **heteroatoms in the backbone** → condensation.',
    'From the monomers: **C=C** → addition; **two functional groups** → condensation.',
  ],
  worked: { head: 'Exam technique', q: 'Classify the polymer –[CH₂–CH(COOCH₃)]ₙ–.',
    steps: [['Backbone', 'C–C only (ester is a side group)'], ['Monomer', 'CH₂=CHCOOCH₃'], ['Answer', 'addition polymer']], size: 11 },
  workedH: 1.75,
  qc: 'Is poly(lactic acid) an addition or a condensation polymer?',
  notes: 'QUICK CHECK ANSWER: condensation (ester links in the backbone; water lost).\nSpec 6.2.3 (c)(iii). Addition repeat-unit formulae asserted equal to the monomer formulae.',
}), '6.2.3 (c) Type of polymer');

// ======================= 17 PRACTICE: PREDICTING =======================
{
  const s = D.contentHeader('Practice: Predicting Polymers', 'Specification 6.2.3 (c) • find the links, split, add OH and H', { tag: '6.2.3 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A section of polymer is –OCH₂CH₂OOC(CH₂)₄COOCH₂CH₂OOC(CH₂)₄CO–. Give the type of polymer and the monomers.',
    [['Links', '–COO– in the backbone: polyester'], ['Type', 'condensation'], ['Monomer 1', 'HOCH₂CH₂OH (ethane-1,2-diol)'], ['Monomer 2', 'HOOC(CH₂)₄COOH (hexanedioic acid)']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Give the monomers of –[NH(CH₂)₆NHOC(CH₂)₈CO]ₙ–.',
    '**2** Draw the repeat unit of poly(chloroethene) and state the type of polymerisation.',
    '**3** Draw the repeat unit formed from HOCH₂COOH.',
    '**4** Give the monomer of –[CH₂–CH(CN)]ₙ–.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  assert.strictEqual(hill(combine(['H2N(CH2)6NH2', 'HOOC(CH2)8COOH'], [[2, 'H2O']])), hill(atoms('[NH(CH2)6NHOC(CH2)8CO]')));
  D.quickCheck(s, 'What must you always add to a repeat unit diagram?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Hexane-1,6-diamine and decanedioic acid (or the diacyl dichloride). 2) –[CH₂–CHCl]ₙ–; addition. 3) –[OCH₂CO]ₙ–. 4) CH₂=CHCN.\nQUICK CHECK: brackets, continuation bonds through them, and n.');
  reg(s, 'Practice: predicting');
}

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 6.2.3 (c) • predicting polymers', [
  { q: 'Give the monomers of –[OC(CH₂)₂COOCH₂CH₂O]ₙ–.', marks: 2, ms: 'HOOC(CH₂)₂COOH / butanedioic acid (1); HOCH₂CH₂OH / ethane-1,2-diol (1).' },
  { q: 'Draw the repeat unit of poly(propene).', marks: 1, ms: '–[CH₂–CH(CH₃)]ₙ– with brackets and n (1).' },
  { q: 'State the type of polymerisation for each polymer above.', marks: 1, ms: 'Condensation and addition, respectively (1).' },
  { q: 'Draw the repeat unit of the polymer formed from H₂N(CH₂)₃COOH.', marks: 1, ms: '–[NH(CH₂)₃CO]ₙ– (1).' },
  { q: 'Give one way of telling from the backbone that a polymer is a condensation polymer.', marks: 1, ms: 'Ester or amide links (O or N atoms) in the main chain (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Condensation polymer', 'Forms with loss of small molecules.'],
  ['Addition polymer', 'From C=C monomers; no by-product.'],
  ['Polyester', 'Monomers joined by –COO– links.'],
  ['Polyamide', 'Monomers joined by –CONH– links.'],
  ['Diol', 'Two –OH groups.'],
  ['Dicarboxylic acid', 'Two –COOH groups.'],
  ['Diamine', 'Two –NH₂ groups.'],
  ['Diacyl dichloride', 'Two –COCl groups; HCl lost.'],
  ['Repeat unit', 'Smallest repeating section; brackets + n.'],
  ['Continuation bond', 'Bond through the bracket.'],
  ['PET', 'Polyester: benzenedicarboxylic acid + ethanediol.'],
  ['Nylon-6,6', 'Hexanedioic acid + hexanediamine.'],
  ['Kevlar', 'Aromatic polyamide.'],
  ['Acid hydrolysis', '–COOH and –NH₃⁺ ends.'],
  ['Base hydrolysis', '–COO⁻ and –NH₂ ends.'],
  ['Biodegradable', 'Broken down (e.g. PLA hydrolysis).'],
], { notes: 'Cover-and-recall. Acid: –COOH and –NH₃⁺; base: –COO⁻ and –NH₂.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('Kevlar is made from benzene-1,4-dicarboxylic acid and benzene-1,4-diamine.', [
  { l: 'a', q: 'Name the type of polymerisation and the type of link formed.', marks: 2, ms: 'Condensation (1); amide / peptide link (1).' },
  { l: 'b', q: 'Draw the repeat unit of Kevlar.', marks: 2, ms: '–[OCC₆H₄CONHC₆H₄NH]ₙ– with correct amide link (1); brackets, continuation bonds and n (1).' },
  { l: 'c', q: 'Write the equation for forming Kevlar from n molecules of each monomer.', marks: 2, ms: `Polymer correct (1); 2n H₂O (1): ${NEQ.KEV}.` },
  { l: 'd', q: `A Kevlar chain has Mr = 59 500. Calculate the number of repeat units (Mr of repeat unit = ${POLY.KEV.mr.toFixed(1)}).`, marks: 1, ms: `59 500 ÷ 238.0 = ${nOf(59500, 'KEV')} (1).` },
  { l: 'e', q: 'Suggest a different monomer that could replace the dicarboxylic acid, and the other product formed.', marks: 2, ms: 'Benzene-1,4-dicarbonyl dichloride (1); HCl (1).' },
  { l: 'f', q: 'Write the equation for hydrolysis of one repeat unit by hot HCl(aq).', marks: 2, ms: `Correct products (1); balanced (1): ${EQ['KEV acid']}.` },
  { l: 'g', q: 'Give the organic products if NaOH(aq) were used instead.', marks: 2, ms: 'Sodium benzene-1,4-dicarboxylate (1); benzene-1,4-diamine (1).' },
], 13, { subtitle: 'Specification 6.2.3 (a)–(c) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Draw the repeat unit of the polymer formed from HOOC(CH₂)₂COOH and H₂N(CH₂)₄NH₂, and name the type of link.', marks: 2, ms: '–[OC(CH₂)₂CONH(CH₂)₄NH]ₙ– (1); amide (1).' },
  { n: '2', q: 'Write equations for the acid and base hydrolysis of one repeat unit of PLA.', marks: 2, ms: `${EQ['PLA acid']} (1); ${EQ['PLA base']} (1).` },
  { n: '3', q: 'A nylon-6,6 chain has Mr = 45 200. Calculate n and the percentage by mass of nitrogen in the polymer.', marks: 3, ms: `Mr repeat 226.0 (1); n = ${nOf(45200, 'N66')} (1); %N = 12.4% (1).` },
  { n: '4', q: 'Give the monomers of –[OCH₂CH₂OOCC₆H₄CO]ₙ– and of –[CH₂–CHCl]ₙ–, and the type of polymerisation of each.', marks: 4, ms: 'Ethane-1,2-diol + benzene-1,4-dicarboxylic acid (1); condensation (1); chloroethene (1); addition (1).' },
  { n: '5', q: '**Extended response.** Compare polyesters and polyamides with addition polymers. Include how they form, their links, how they are hydrolysed (acid and base) and what this means for disposal.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Addition: C=C monomers, no by-product, C–C backbone. Condensation: bifunctional monomers, H₂O or HCl lost.',
    'Polyesters have –COO– links (diol + diacid); polyamides have –CONH– links (diamine + diacid).',
    'Acid hydrolysis: polyester → diacid + diol; polyamide → diacid + ammonium salt.',
    'Base hydrolysis: polyester → carboxylate salt + diol; polyamide → carboxylate salt + diamine.',
    'Polar ester/amide links can be hydrolysed, so condensation polymers can be biodegradable / chemically recycled.',
    'Addition polymers are non-polar and inert: they persist in landfill and must be burned or recycled.',
  ], 'Level 3 answers compare formation, link type and hydrolysis products, with correct reasoning about disposal.');
}
D.homework('Answer every question. Draw repeat units with brackets, continuation bonds and n.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_6.2.3_PolyestersPolyamides.pptx')).then(() => { console.log(SLIDES.join('\n')); });
