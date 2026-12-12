// build_5_2_1.js — OCR A Level Chemistry A (H432) 5.2.1 Lattice enthalpy:
// lattice enthalpy; enthalpy changes in Born–Haber cycles (formation, atomisation, ionisation energy, electron affinity);
// Born–Haber calculations; effect of ionic charge and radius; enthalpy changes of solution and hydration.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_2_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.2.1',
  title: 'Lattice enthalpy',
  subtitle: 'Born–Haber cycles, ionic charge and radius, and enthalpy changes of solution and hydration',
  specRange: '5.2.1 (a)–(e)',
  paper: 'Papers 1 and 3',
  keywords: ['Lattice enthalpy', 'Born–Haber cycle', 'Electron affinity', 'Atomisation', 'Hydration', 'Solution'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const sg = v => (v > 0 ? `+${v}` : `${v}`).replace('-', '−');

// ======================= EQUATIONS (definitions) =======================
eq('LE NaCl', [[1, 'Na^+', 'g'], [1, 'Cl^-', 'g']], [[1, 'NaCl', 's']]);
eq('LE MgCl2', [[1, 'Mg^2+', 'g'], [2, 'Cl^-', 'g']], [[1, 'MgCl2', 's']]);
eq('LE CaCl2', [[1, 'Ca^2+', 'g'], [2, 'Cl^-', 'g']], [[1, 'CaCl2', 's']]);
eq('f NaCl', [[1, 'Na', 's'], [0.5, 'Cl2', 'g']], [[1, 'NaCl', 's']]);
eq('at Na', [[1, 'Na', 's']], [[1, 'Na', 'g']]);
eq('at Cl', [[0.5, 'Cl2', 'g']], [[1, 'Cl', 'g']]);
eq('IE Na', [[1, 'Na', 'g']], [[1, 'Na^+', 'g'], [1, 'e-']]);
eq('EA1 Cl', [[1, 'Cl', 'g'], [1, 'e-']], [[1, 'Cl^-', 'g']]);
eq('EA2 O', [[1, 'O^-', 'g'], [1, 'e-']], [[1, 'O^2-', 'g']]);
eq('EA1 Br', [[1, 'Br', 'g'], [1, 'e-']], [[1, 'Br^-', 'g']]);
eq('hyd Na', [[1, 'Na^+', 'g']], [[1, 'Na^+', 'aq']]);
eq('hyd Cl', [[1, 'Cl^-', 'g']], [[1, 'Cl^-', 'aq']]);
eq('sol NaCl', [[1, 'NaCl', 's']], [[1, 'Na^+', 'aq'], [1, 'Cl^-', 'aq']]);
eq('IE2 Ca', [[1, 'Ca^+', 'g']], [[1, 'Ca^2+', 'g'], [1, 'e-']]);
const half = t => t.replace(/0\.5/g, '½');

// ======================= BORN–HABER DATA (kJ mol⁻¹, typical data-book values) =======================
// steps: [name, value, label of the new level]
const BH = {
  NaCl: { start: 'Na(s) + ½Cl₂(g)', f: -411, ions: 'Na⁺(g) + Cl⁻(g)', prod: 'NaCl(s)', steps: [['ΔatH(Na)', 107, 'Na(g) + ½Cl₂(g)'], ['IE₁(Na)', 496, 'Na⁺(g) + e⁻ + ½Cl₂(g)'], ['ΔatH(Cl)', 122, 'Na⁺(g) + e⁻ + Cl(g)'], ['EA₁(Cl)', -349, 'Na⁺(g) + Cl⁻(g)']] },
  MgCl2: { start: 'Mg(s) + Cl₂(g)', f: -641, ions: 'Mg²⁺(g) + 2Cl⁻(g)', prod: 'MgCl₂(s)', steps: [['ΔatH(Mg)', 148, 'Mg(g) + Cl₂(g)'], ['IE₁(Mg)', 738, 'Mg⁺(g) + e⁻ + Cl₂(g)'], ['IE₂(Mg)', 1451, 'Mg²⁺(g) + 2e⁻ + Cl₂(g)'], ['2 × ΔatH(Cl)', 244, 'Mg²⁺(g) + 2e⁻ + 2Cl(g)'], ['2 × EA₁(Cl)', -698, 'Mg²⁺(g) + 2Cl⁻(g)']] },
  KCl: { start: 'K(s) + ½Cl₂(g)', f: -437, steps: [['ΔatH(K)', 89], ['IE₁(K)', 419], ['ΔatH(Cl)', 122], ['EA₁(Cl)', -349]] },
  MgO: { start: 'Mg(s) + ½O₂(g)', f: -602, steps: [['ΔatH(Mg)', 148], ['IE₁(Mg)', 738], ['IE₂(Mg)', 1451], ['ΔatH(O)', 249], ['EA₁(O)', -141], ['EA₂(O)', 798]] },
  CaCl2: { start: 'Ca(s) + Cl₂(g)', f: -796, steps: [['ΔatH(Ca)', 178], ['IE₁(Ca)', 590], ['IE₂(Ca)', 1145], ['2 × ΔatH(Cl)', 244], ['2 × EA₁(Cl)', -698]] },
  NaBr: { start: 'Na(s) + ½Br₂(l)', f: -361, steps: [['ΔatH(Na)', 107], ['IE₁(Na)', 496], ['ΔatH(Br)', 112], ['EA₁(Br)', -325]] },
};
const sumSteps = k => BH[k].steps.reduce((a, s) => a + s[1], 0);
const LE = k => BH[k].f - sumSteps(k);
calc('LE NaCl', LE('NaCl'), -787); calc('LE MgCl2', LE('MgCl2'), -2524); calc('LE KCl', LE('KCl'), -718);
calc('LE MgO', LE('MgO'), -3845); calc('LE CaCl2', LE('CaCl2'), -2255); calc('LE NaBr', LE('NaBr'), -751);
assert(LE('MgO') < LE('MgCl2') && LE('MgCl2') < LE('NaCl'), 'charge trend');
assert(LE('MgCl2') < LE('CaCl2'), 'radius trend Mg vs Ca');

// ======================= RADIUS TREND (data-book lattice enthalpies) =======================
const RC = { 'Li⁺': 76, 'Na⁺': 102, 'K⁺': 138 }, RA = { 'F⁻': 133, 'Cl⁻': 181, 'Br⁻': 196, 'I⁻': 220 };
const LEDB = { 'Li⁺': [-1037, -852, -815, -761], 'Na⁺': [-923, -787, -747, -704], 'K⁺': [-821, -718, -682, -644] };
const PTS = [];
Object.entries(LEDB).forEach(([c, vals]) => { vals.forEach((v, i) => PTS.push({ c, a: Object.keys(RA)[i], x: 1000 / (RC[c] + Object.values(RA)[i]), y: -v })); for (let i = 1; i < 4; i++) assert(vals[i] > vals[i - 1], 'LE less exothermic as anion grows'); });
Object.keys(RA).forEach((a, i) => { assert(LEDB['Li⁺'][i] < LEDB['Na⁺'][i] && LEDB['Na⁺'][i] < LEDB['K⁺'][i], 'cation size trend'); });
const corr = (() => { const n = PTS.length, mx = PTS.reduce((a, p) => a + p.x, 0) / n, my = PTS.reduce((a, p) => a + p.y, 0) / n; let sxy = 0, sxx = 0, syy = 0; PTS.forEach(p => { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); })();
assert(corr > 0.95, 'correlation ' + corr);
calc('NaCl LE data-book vs cycle', LEDB['Na⁺'][1], LE('NaCl'));

// ======================= SOLUTION AND HYDRATION =======================
const HYD = { 'Li⁺': -519, 'Na⁺': -406, 'K⁺': -322, 'Mg²⁺': -1926, 'Ca²⁺': -1579, 'Cl⁻': -378 };
const RHY = { 'Li⁺': 76, 'Na⁺': 102, 'K⁺': 138, 'Mg²⁺': 72, 'Ca²⁺': 100, 'Cl⁻': 181 };
assert(HYD['Li⁺'] < HYD['Na⁺'] && HYD['Na⁺'] < HYD['K⁺'] && HYD['Mg²⁺'] < HYD['Ca²⁺'] && HYD['Ca²⁺'] < HYD['Li⁺']);
const sol = (le, hyds) => hyds.reduce((a, b) => a + b, 0) - le;
calc('sol NaCl', sol(LE('NaCl'), [HYD['Na⁺'], HYD['Cl⁻']]), 3);
calc('sol KCl', sol(LE('KCl'), [HYD['K⁺'], HYD['Cl⁻']]), 18);
calc('sol MgCl2', sol(LE('MgCl2'), [HYD['Mg²⁺'], 2 * HYD['Cl⁻']]), -158);
calc('sol CaCl2', sol(LE('CaCl2'), [HYD['Ca²⁺'], 2 * HYD['Cl⁻']]), -80);
calc('sol LiCl', sol(LEDB['Li⁺'][1], [HYD['Li⁺'], HYD['Cl⁻']]), -45);
calc('hyd Cl rearranged', 3 + LE('NaCl') - HYD['Na⁺'], HYD['Cl⁻']);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: j === 0 && o.leftFirst ? 'left' : 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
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
// Born–Haber cycle drawn to scale
function bhDiagram(s, k, x, y, w, h, o = {}) {
  const d = BH[k], E = [0]; d.steps.forEach(st => E.push(E[E.length - 1] + st[1]));
  const Ep = d.f, Emax = Math.max(...E), Emin = Math.min(0, Ep);
  const Y = e => y + (Emax - e) / (Emax - Emin) * h;
  const dx = o.dx || 0.44, ax0 = x + 0.85, labX = x + w - (o.labW || 2.3);
  const lvl = (e, t, col = C.ink) => { line(s, x + 0.15, Y(e), x + w, Y(e), col, 1.25); label(s, labX, Y(e) - 0.2, o.labW || 2.3, t, { size: o.ls || 8.5, h: 0.19, align: 'right', color: col }); };
  lvl(0, d.start); d.steps.forEach((st, i) => lvl(E[i + 1], st[2])); lvl(Ep, d.prod, C.blue);
  d.steps.forEach((st, i) => {
    const X = ax0 + i * dx; arrow(s, X, Y(E[i]), X, Y(E[i + 1]), st[1] > 0 ? C.red : C.green, 1.75);
    label(s, X - dx + 0.04, (Y(E[i]) + Y(E[i + 1])) / 2 - 0.1, dx - 0.06, sg(st[1]), { size: 8, h: 0.2, align: 'right', color: st[1] > 0 ? C.red : C.green });
  });
  const Xl = ax0 + d.steps.length * dx; arrow(s, Xl, Y(E[E.length - 1]), Xl, Y(Ep), C.blue, 2.25);
  label(s, Xl + 0.05, Y(Ep) - 0.45, 1.1, `**ΔLEH = ${sg(LE(k))}**`, { size: 9, h: 0.2, align: 'left', color: C.blue });
  arrow(s, x + 0.35, Y(0), x + 0.35, Y(Ep), C.ink, 1.75);
  label(s, x - 0.45, (Y(0) + Y(Ep)) / 2 - 0.18, 0.75, `ΔfH\n${sg(Ep)}`, { size: 8, h: 0.36, align: 'right' });
}
// solution / hydration triangle
function solTriangle(s, x, y, w, ions, solid, aq, le, hyd, dsol) {
  const bw = 2.1, bh = 0.5;
  const top = [x + w / 2 - bw / 2, y], bl = [x, y + 2.2], br = [x + w - bw, y + 2.2];
  [[top, ions], [bl, solid], [br, aq]].forEach(([[bx, by], t]) => { box(s, bx, by, bw, bh, C.white, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 }); label(s, bx, by, bw, `**${t}**`, { size: 11, h: bh }); });
  arrow(s, top[0] + 0.3, y + bh, bl[0] + bw / 2, bl[1], C.blue, 2);
  label(s, x - 0.1, y + 1.1, 1.8, `ΔLEH\n**${sg(le)}**`, { size: 10, h: 0.45, color: C.blue });
  arrow(s, top[0] + bw - 0.3, y + bh, br[0] + bw / 2, br[1], C.green, 2);
  label(s, x + w - 1.7, y + 1.1, 1.8, `ΣΔhydH\n**${sg(hyd)}**`, { size: 10, h: 0.45, color: C.green });
  arrow(s, bl[0] + bw, bl[1] + bh / 2, br[0], br[1] + bh / 2, C.red, 2);
  label(s, bl[0] + bw, bl[1] + bh / 2 + 0.05, br[0] - bl[0] - bw, `ΔsolH = **${sg(dsol)}**`, { size: 10, h: 0.26, color: C.red });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Lattice enthalpy',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'ΔH', text: 'Born–Haber cycles, ionic charge and radius, enthalpy changes of solution and hydration' },
    { icon: '✓', text: 'Every cycle is drawn to scale and every lattice enthalpy is calculated in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.2.1 Lattice enthalpy: (a) lattice enthalpy as a measure of ionic bond strength (formation of 1 mol of ionic lattice from gaseous ions; exothermic); (b) Born–Haber cycles to calculate lattice enthalpy, using enthalpy change of formation, atomisation, first and successive ionisation energies, and first and second electron affinities; (c) definitions and equations for these; (d) enthalpy changes of solution and hydration and cycles linking them to lattice enthalpy; (e) qualitative effect of ionic charge and ionic radius on lattice enthalpy and hydration enthalpy. Letters from memory: see SPEC_5_2_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.2.1 (a)', text: 'Define **lattice enthalpy** and explain its sign.' },
  { code: '5.2.1 (c)', text: 'Define **atomisation**, **ionisation energy** and **electron affinity**.' },
  { code: '5.2.1 (b)', text: 'Construct a **Born–Haber cycle**.' },
  { code: '5.2.1 (b)', text: 'Calculate a **lattice enthalpy** from a cycle.' },
  { code: '5.2.1 (e)', text: 'Explain the effect of **ionic charge** and **radius** on lattice enthalpy.' },
  { code: '5.2.1 (d)', text: 'Define enthalpy changes of **solution** and **hydration**.' },
  { code: '5.2.1 (d)', text: 'Calculate **ΔsolH** from lattice and hydration enthalpies.' },
  { code: '5.2.1 (e)', text: 'Explain the trends in **hydration enthalpy**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.2.1 (a)–(e), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.2.1', [
  'Builds on **ionic bonding** (2.2.2) and **ionisation energies** (3.1.1).',
  'Uses **Hess’s law** and enthalpy cycles (3.2.1).',
  'Leads to **entropy and Gibbs energy** (5.2.2): why some salts dissolve endothermically.',
  'Exam errors: wrong **sign** of lattice enthalpy; forgetting **×2** for two ions; EA₂ sign.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.2 • ionic bonding', q: 'Describe the structure of sodium chloride.' },
  { from: '3.1.1 • IE', q: 'Define **first ionisation energy**.' },
  { from: '3.1.1 • IE', q: 'Why is the second IE of Mg larger than the first?' },
  { from: '3.2.1 • Hess', q: 'State **Hess’s law**.' },
  { from: '3.2.1 • ΔfH', q: 'Define the standard enthalpy change of **formation**.' },
  { from: '3.2.1 • bonds', q: 'Is bond breaking exothermic or endothermic?' },
], { subtitle: 'Recall from 2.2.2, 3.1.1 and 3.2.1 • 6 minutes • no notes', notes: 'ANSWERS\n1. Giant ionic lattice: Na⁺ and Cl⁻ ions held by electrostatic attraction in all directions.\n2. The energy required to remove one electron from each atom in one mole of gaseous atoms to form one mole of gaseous 1+ ions.\n3. Electron removed from a positive ion: greater attraction (smaller radius, same nuclear charge).\n4. The enthalpy change of a reaction is independent of the route taken.\n5. Enthalpy change when 1 mol of a compound is formed from its elements in their standard states under standard conditions.\n6. Endothermic.' }), 'Retrieval starter');

// ======================= 5 LATTICE ENTHALPY =======================
reg(D.contentSlide({
  title: 'Lattice Enthalpy',
  subtitle: 'Specification 5.2.1 (a)',
  tag: '5.2.1 (a)', caption: 'lattice enthalpy: gaseous ions → 1 mol of solid lattice (always exothermic)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, EQ['LE NaCl'] + `    ΔLEH = ${sg(LE('NaCl'))} kJ mol⁻¹`, { size: 12, h: 0.55 });
    eqBox(s, 0.85, 2.3, 5.3, EQ['LE MgCl2'] + `    ΔLEH = ${sg(LE('MgCl2'))} kJ mol⁻¹`, { size: 12, h: 0.55 });
    // simple lattice picture
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const na = (r + c) % 2 === 0; const cx = 1.4 + c * 0.42, cy = 3.25 + r * 0.42; s.addShape(SH.OVAL, { x: cx - (na ? 0.13 : 0.18), y: cy - (na ? 0.13 : 0.18), w: na ? 0.26 : 0.36, h: na ? 0.26 : 0.36, fill: { color: na ? 'B39DDB' : '7CB342' }, line: { color: C.white, width: 0.5 } }); }
    label(s, 4.45, 3.3, 1.7, '● Na⁺ (small)', { size: 10, h: 0.26, align: 'left', color: '7E57C2' });
    label(s, 4.45, 3.65, 1.7, '● Cl⁻ (large)', { size: 10, h: 0.26, align: 'left', color: '558B2F' });
    label(s, 4.45, 4.05, 1.7, 'strong attraction between oppositely charged ions', { size: 9.5, h: 0.75, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Lattice enthalpy, ΔLEH:** the enthalpy change when **1 mole** of an ionic compound is formed from its **gaseous ions** under standard conditions.',
    'Always **exothermic** (negative): ions attract, so energy is released.',
    'A measure of **ionic bond strength**: more negative = stronger lattice.',
    'Cannot be measured **directly**: found from a **Born–Haber cycle**.',
  ],
  worked: { head: 'Exam technique', q: 'Write the equation for the lattice enthalpy of CaCl₂.',
    steps: [['Reactants', 'gaseous ions: Ca²⁺(g) + 2Cl⁻(g)'], ['Product', '1 mol solid'], ['Answer', EQ['LE CaCl2']]], size: 11 },
  workedH: 1.75,
  qc: 'Why can lattice enthalpy not be measured directly?',
  notes: `QUICK CHECK ANSWER: it is impossible to form a lattice directly from separate gaseous ions in an experiment.\nSpec 5.2.1 (a). OCR defines lattice enthalpy as formation from gaseous ions (negative). Values from the Born–Haber cycles in this deck (computed).`,
}), '5.2.1 (a) Lattice enthalpy');

// ======================= 6 DEFINITIONS =======================
reg(D.contentSlide({
  title: 'Enthalpy Changes in a Born–Haber Cycle',
  subtitle: 'Specification 5.2.1 (c)',
  tag: '5.2.1 (c)', caption: 'each definition refers to 1 mole and gaseous particles where shown',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.45, 2.85, 1.0], ['Change', 'Example equation', 'Sign'], [
      ['formation', half(EQ['f NaCl']), '−'],
      ['atomisation', half(EQ['at Cl']), '+'],
      ['1st ionisation', EQ['IE Na'], '+'],
      ['1st electron affinity', EQ['EA1 Cl'], '−'],
      ['2nd electron affinity', EQ['EA2 O'], '+'],
      ['lattice enthalpy', EQ['LE NaCl'], '−'],
    ], { size: 10, rowH: 0.52 });
  },
  head: 'Key ideas',
  lines: [
    '**Atomisation:** forms **1 mol of gaseous atoms** from the element in its standard state (endothermic).',
    '**First electron affinity:** 1 mol of gaseous atoms each gain one electron to form 1 mol of gaseous **1− ions** (usually exothermic).',
    '**Second electron affinity:** 1− ions gain an electron: **endothermic** (repulsion).',
    'Ionisation energies: always **endothermic**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is the atomisation of chlorine written per mole of Cl atoms?',
    steps: [['Definition', 'per 1 mol of gaseous atoms formed'], ['Equation', '½Cl₂(g) → Cl(g)'], ['Answer', 'so use ½Cl₂, not Cl₂']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why the second electron affinity of oxygen is endothermic.',
  notes: 'QUICK CHECK ANSWER: the electron is added to a negative ion (O⁻), so energy is needed to overcome the repulsion.\nSpec 5.2.1 (c). All equations balanced for atoms and charge by eq().',
}), '5.2.1 (c) Definitions');

// ======================= 7 BORN–HABER NaCl =======================
reg(D.contentSlide({
  title: 'The Born–Haber Cycle for Sodium Chloride',
  subtitle: 'Specification 5.2.1 (b)',
  tag: '5.2.1 (b)', caption: 'drawn to scale (kJ mol⁻¹): endothermic steps red (up), exothermic green (down)',
  draw: (s, p) => bhDiagram(s, 'NaCl', 0.85, 1.75, 5.3, 3.9),
  head: 'Key ideas',
  lines: [
    'Start from the **elements** (0 kJ mol⁻¹).',
    'Go **up**: atomise both elements, ionise the metal.',
    'Come **down**: electron affinity, then **lattice enthalpy** to the solid.',
    'The direct route is **ΔfH**: by Hess’s law both routes are equal.',
  ],
  worked: { head: 'Worked example', q: 'Calculate ΔLEH(NaCl).',
    steps: [['Hess', 'ΔfH = steps + ΔLEH'], ['Sum steps', `107 + 496 + 122 − 349 = ${sumSteps('NaCl')}`], ['Answer', `ΔLEH = −411 − ${sumSteps('NaCl')} = ${sg(LE('NaCl'))} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Which steps in the cycle are **exothermic**?',
  notes: `QUICK CHECK ANSWER: first electron affinity of Cl, lattice enthalpy and the enthalpy of formation.\nSpec 5.2.1 (b). Data-book values (kJ mol⁻¹); levels drawn to scale from the cumulative sums; ΔLEH = ${LE('NaCl')} asserted.`,
}), '5.2.1 (b) Born–Haber NaCl');

// ======================= 8 CALCULATION METHOD =======================
reg(D.contentSlide({
  title: 'Calculating Lattice Enthalpy',
  subtitle: 'Specification 5.2.1 (b)',
  tag: '5.2.1 (b)', caption: 'ΔLEH = ΔfH − (sum of all the other steps)',
  draw: (s, p) => {
    eqBox(s, 0.85, 1.6, 5.3, 'ΔLEH = ΔfH − (ΔatH + IE + ΔatH + EA)', { size: 13, h: 0.55 });
    table(s, 0.85, 2.35, 5.3, [2.6, 1.3, 1.4], ['Step (KCl)', 'ΔH / kJ mol⁻¹', 'running total'], (() => { let t = 0; return BH.KCl.steps.map(([n, v]) => { t += v; return [n, sg(v), sg(t)]; }); })(), { size: 11, rowH: 0.4 });
    cream(s, 0.85, 4.5, 5.3, 1.15, [`ΔfH(KCl) = ${sg(BH.KCl.f)} kJ mol⁻¹`, `ΔLEH = ${sg(BH.KCl.f)} − (${sg(sumSteps('KCl'))}) = **${sg(LE('KCl'))} kJ mol⁻¹**`]);
  },
  head: 'Key ideas',
  lines: [
    'Write every step with its **sign** and the correct **multiple**.',
    'Add up all steps from the elements to the gaseous ions.',
    '**ΔLEH = ΔfH − (that sum)**.',
    'Check: the answer must be **negative** and large (hundreds or thousands of kJ mol⁻¹).',
  ],
  worked: { head: 'Exam technique', q: 'What are the commonest slips?',
    steps: [['Slip 1', 'forgetting 2 × ΔatH and 2 × EA for MCl₂'], ['Slip 2', 'leaving out IE₂ for M²⁺'], ['Slip 3', 'sign of EA₂ (positive)']], size: 11 },
  workedH: 1.75,
  qc: 'Calculate ΔLEH for NaBr: ΔfH −361, ΔatH(Na) +107, IE₁ +496, ΔatH(Br) +112, EA₁(Br) −325.',
  notes: `QUICK CHECK ANSWER: −361 − (107 + 496 + 112 − 325) = −361 − ${sumSteps('NaBr')} = ${sg(LE('NaBr'))} kJ mol⁻¹.\nSpec 5.2.1 (b). KCl ΔLEH = ${LE('KCl')} kJ mol⁻¹ (asserted).`,
}), '5.2.1 (b) Calculation');

// ======================= 9 BORN–HABER MgCl2 =======================
reg(D.contentSlide({
  title: 'The Born–Haber Cycle for Magnesium Chloride',
  subtitle: 'Specification 5.2.1 (b)',
  tag: '5.2.1 (b)', caption: 'two ionisation energies, and two Cl atoms and two electron affinities',
  draw: (s, p) => bhDiagram(s, 'MgCl2', 0.85, 1.75, 5.3, 3.9, { dx: 0.4 }),
  head: 'Key ideas',
  lines: [
    'Mg²⁺ needs **IE₁ + IE₂**.',
    'MgCl₂ has **two** Cl⁻: use **2 × ΔatH(Cl)** and **2 × EA₁(Cl)**.',
    'The large IE₂ is more than repaid by the much larger lattice enthalpy.',
    'That is why MgCl₂ forms rather than MgCl.',
  ],
  worked: { head: 'Worked example', q: 'Calculate ΔLEH(MgCl₂).',
    steps: [['Sum steps', `148 + 738 + 1451 + 244 − 698 = ${sumSteps('MgCl2')}`], ['ΔfH', '−641'], ['Answer', `ΔLEH = −641 − ${sumSteps('MgCl2')} = ${sg(LE('MgCl2'))} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Which single step is the largest **endothermic** step for MgCl₂?',
  notes: `QUICK CHECK ANSWER: the second ionisation energy of Mg (+1451 kJ mol⁻¹).\nSpec 5.2.1 (b). Drawn to scale; ΔLEH = ${LE('MgCl2')} kJ mol⁻¹ asserted (data book ≈ −2526).`,
}), '5.2.1 (b) Born–Haber MgCl2');

// ======================= 10 PRACTICE: BORN–HABER =======================
{
  const s = D.contentHeader('Practice: Born–Haber Calculations', 'Specification 5.2.1 (b), (c) • list every step with sign and multiple', { tag: '5.2.1 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate ΔLEH(MgO). ΔfH −602; ΔatH(Mg) +148; IE₁ +738; IE₂ +1451; ΔatH(O) +249; EA₁(O) −141; EA₂(O) +798.',
    [['Metal', '148 + 738 + 1451 = 2337'], ['Oxygen', '249 − 141 + 798 = 906'], ['Sum', `${sumSteps('MgO')}`], ['ΔLEH', `−602 − ${sumSteps('MgO')}`], ['Answer', `${sg(LE('MgO'))} kJ mol⁻¹`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate ΔLEH(CaCl₂). ΔfH −796; ΔatH(Ca) +178; IE₁ +590; IE₂ +1145; ΔatH(Cl) +122; EA₁(Cl) −349.',
    '**2** Write equations, with state symbols, for the first electron affinity of bromine and the atomisation of bromine.',
    '**3** Explain why EA₂(O) is endothermic even though EA₁(O) is exothermic.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is the oxygen part of the MgO cycle **endothermic overall**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Sum = 178 + 590 + 1145 + 244 − 698 = ${sumSteps('CaCl2')}; ΔLEH = −796 − ${sumSteps('CaCl2')} = ${sg(LE('CaCl2'))} kJ mol⁻¹. 2) ${EQ['EA1 Br']}; ½Br₂(l) → Br(g). 3) The second electron is added to a negative ion, so energy is needed to overcome repulsion.\nQUICK CHECK: EA₂ (+798) is larger than EA₁ (−141), so forming O²⁻(g) needs energy overall; the very large lattice enthalpy makes up for it.\nMgO values: data-book figures vary by source; computed ${LE('MgO')} kJ mol⁻¹ (data book often ≈ −3791).`);
  reg(s, 'Practice: Born–Haber');
}

// ======================= 11 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.2.1 (a)–(c) • Born–Haber cycles', [
  { q: 'Define the term lattice enthalpy.', marks: 2, ms: 'Enthalpy change when 1 mole of an ionic compound is formed (1) from its gaseous ions (1).' },
  { q: 'Write an equation, with state symbols, for the first electron affinity of chlorine.', marks: 1, ms: `${EQ['EA1 Cl']} (1).` },
  { q: 'Calculate ΔLEH(KCl). ΔfH −437; ΔatH(K) +89; IE₁(K) +419; ΔatH(Cl) +122; EA₁(Cl) −349 (all kJ mol⁻¹).', marks: 3, ms: `Sum = ${sumSteps('KCl')} (1); −437 − ${sumSteps('KCl')} (1); = ${sg(LE('KCl'))} kJ mol⁻¹ (1).` },
]);
reg(R1.s, 'Recap 1');

// ======================= 12 IONIC RADIUS =======================
const COLS = { 'Li⁺': C.red, 'Na⁺': C.blue, 'K⁺': C.green };
reg(D.contentSlide({
  title: 'Ionic Radius and Lattice Enthalpy',
  subtitle: 'Specification 5.2.1 (e)',
  tag: '5.2.1 (e)', caption: 'group 1 halides: smaller ions (larger 1/(r₊ + r₋)) → more exothermic lattice enthalpy',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.55, w: 4.55, h: 3.5, xmin: 2.5, xmax: 5.0, xstep: 0.5, ymin: 600, ymax: 1100, ystep: 100, xlabel: '1000 / (r₊ + r₋) / pm⁻¹', ylabel: '−ΔLEH / kJ mol⁻¹', grid: true, fmt: v => v.toFixed(1), yfmt: v => String(v) };
    axes(s, g);
    Object.keys(LEDB).forEach(c => {
      const pts = PTS.filter(q => q.c === c).sort((a, b) => a.x - b.x);
      for (let i = 0; i < pts.length - 1; i++) line(s, px(g, pts[i].x), py(g, pts[i].y), px(g, pts[i + 1].x), py(g, pts[i + 1].y), COLS[c], 1, { dash: 'dash' });
      pts.forEach(q => { s.addShape(SH.OVAL, { x: px(g, q.x) - 0.05, y: py(g, q.y) - 0.05, w: 0.1, h: 0.1, fill: { color: COLS[c] }, line: { color: COLS[c] } }); });
      const top = pts[pts.length - 1];
      label(s, px(g, top.x) + 0.06, py(g, top.y) - 0.12, 0.6, `**${c}X**`, { size: 9, h: 0.22, align: 'left', color: COLS[c] });
    });
    label(s, px(g, 2.6), py(g, 1080), 2.2, 'each line: F⁻ (right) → I⁻ (left)', { size: 9, h: 0.22, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Smaller ions** → ions closer together → **stronger attraction**.',
    'So lattice enthalpy is **more exothermic** (more negative).',
    'Down group 1 (Li⁺ → K⁺) and down group 17 (F⁻ → I⁻), ions get **larger**: ΔLEH less exothermic.',
    'Lattice enthalpy also depends on **charge** (next slide).',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ΔLEH(NaF) is more exothermic than ΔLEH(NaCl).',
    steps: [['Size', 'F⁻ is smaller than Cl⁻'], ['Attraction', 'stronger attraction between Na⁺ and F⁻'], ['Answer', 'more energy released when the lattice forms']], size: 11 },
  workedH: 1.75,
  qc: 'Predict which has the more exothermic lattice enthalpy: KBr or NaBr. Explain.',
  notes: `QUICK CHECK ANSWER: NaBr (${LEDB['Na⁺'][2]} vs ${LEDB['K⁺'][2]} kJ mol⁻¹): Na⁺ is smaller than K⁺, so the attraction is stronger.\nSpec 5.2.1 (e). Data-book lattice enthalpies and Shannon-type ionic radii (pm); both trends asserted monotonic and correlation with 1/(r₊ + r₋) asserted > 0.95 (r = ${corr.toFixed(3)}).`,
}), '5.2.1 (e) Ionic radius');

// ======================= 13 IONIC CHARGE =======================
reg(D.contentSlide({
  title: 'Ionic Charge and Lattice Enthalpy',
  subtitle: 'Specification 5.2.1 (e)',
  tag: '5.2.1 (e)', caption: 'higher ionic charges give much more exothermic lattice enthalpies (values from this deck’s cycles)',
  draw: (s, p) => {
    const data = [['NaCl', 'Na⁺, Cl⁻', LE('NaCl')], ['KCl', 'K⁺, Cl⁻', LE('KCl')], ['CaCl₂', 'Ca²⁺, 2Cl⁻', LE('CaCl2')], ['MgCl₂', 'Mg²⁺, 2Cl⁻', LE('MgCl2')], ['MgO', 'Mg²⁺, O²⁻', LE('MgO')]];
    const maxV = 4000, bw = 3.3;
    data.forEach(([n, ions, v], i) => {
      const y = 1.7 + i * 0.66;
      label(s, 0.85, y, 0.9, `**${n}**`, { size: 11, h: 0.42, align: 'left' });
      box(s, 1.8, y + 0.04, bw * -v / maxV, 0.34, i > 1 ? C.blue : 'B39DDB', null);
      label(s, 1.85 + bw * -v / maxV, y, 1.0, sg(v), { size: 10, h: 0.42, align: 'left' });
      label(s, 1.8, y + 0.38, 2.0, ions, { size: 8.5, h: 0.2, align: 'left', color: C.grey });
    });
    label(s, 1.8, 5.05, 4.2, 'bar length ∝ −ΔLEH / kJ mol⁻¹', { size: 9, h: 0.22, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Higher charge** → **stronger attraction** between ions.',
    'So lattice enthalpy is **much more exothermic** (MgO ≫ NaCl).',
    'Mg²⁺ is also **smaller** than Na⁺: both effects add up.',
    'Strongest lattices: **small, highly charged** ions.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ΔLEH(MgO) is far more exothermic than ΔLEH(NaCl).',
    steps: [['Charge', 'Mg²⁺ and O²⁻ have double the charges'], ['Size', 'Mg²⁺ and O²⁻ are smaller than Na⁺ and Cl⁻'], ['Answer', 'much stronger attraction between ions']], size: 11 },
  workedH: 1.75,
  qc: 'Why is ΔLEH(CaCl₂) less exothermic than ΔLEH(MgCl₂)?',
  notes: `QUICK CHECK ANSWER: Ca²⁺ is larger than Mg²⁺ (same charge), so weaker attraction to Cl⁻.\nSpec 5.2.1 (e). Values computed from the Born–Haber data in this deck; orders asserted (MgO < MgCl₂ < NaCl; MgCl₂ < CaCl₂).`,
}), '5.2.1 (e) Ionic charge');

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.2.1 (e) • charge and radius', [
  { q: 'Explain why the lattice enthalpy of NaF is more exothermic than that of NaCl.', marks: 2, ms: 'F⁻ is smaller than Cl⁻ (1); stronger attraction between ions (1).' },
  { q: 'Explain why the lattice enthalpy of MgO is much more exothermic than that of NaCl.', marks: 2, ms: 'Mg²⁺/O²⁻ have greater charges (and are smaller) (1); much stronger attraction between ions (1).' },
  { q: 'Explain why the second electron affinity of oxygen is endothermic.', marks: 2, ms: 'Electron added to a negative ion, O⁻ (1); energy needed to overcome repulsion (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 SOLUTION AND HYDRATION =======================
reg(D.contentSlide({
  title: 'Enthalpy Changes of Solution and Hydration',
  subtitle: 'Specification 5.2.1 (d)',
  tag: '5.2.1 (d)', caption: 'Hess cycle for dissolving NaCl (kJ mol⁻¹)',
  draw: (s, p) => {
    solTriangle(s, 0.85, 1.7, 5.3, 'Na⁺(g) + Cl⁻(g)', 'NaCl(s)', 'Na⁺(aq) + Cl⁻(aq)', LE('NaCl'), HYD['Na⁺'] + HYD['Cl⁻'], sol(LE('NaCl'), [HYD['Na⁺'], HYD['Cl⁻']]));
    cream(s, 0.85, 4.65, 5.3, 1.0, ['**ΔsolH = ΣΔhydH − ΔLEH**', `= (−406 − 378) − (−787) = **${sg(sol(LE('NaCl'), [HYD['Na⁺'], HYD['Cl⁻']]))} kJ mol⁻¹**`]);
  },
  head: 'Key ideas',
  lines: [
    '**Enthalpy change of solution, ΔsolH:** 1 mol of a solute dissolves in a solvent (water).',
    '**Enthalpy change of hydration, ΔhydH:** 1 mol of **gaseous ions** dissolves in water: e.g. Na⁺(g) → Na⁺(aq). Always **exothermic**.',
    'Route 1: solid → ions (aq) directly (ΔsolH).',
    'Route 2: solid → gaseous ions (**−ΔLEH**), then hydrate them (ΣΔhydH).',
  ],
  worked: { head: 'Exam technique', q: 'Why is hydration exothermic?',
    steps: [['Attraction', 'ions attract polar water molecules'], ['Bonds', 'ion–dipole attractions form'], ['Answer', 'energy released']], size: 11 },
  workedH: 1.75,
  qc: `Write the equation for the hydration of Cl⁻.`,
  notes: `QUICK CHECK ANSWER: ${EQ['hyd Cl']}.\nSpec 5.2.1 (d). Typical hydration enthalpies (Na⁺ −406, Cl⁻ −378 kJ mol⁻¹); ΔsolH(NaCl) = ${sol(LE('NaCl'), [HYD['Na⁺'], HYD['Cl⁻']])} kJ mol⁻¹ (asserted; measured ≈ +4).`,
}), '5.2.1 (d) Solution and hydration');

// ======================= 16 CALCULATING ΔsolH =======================
reg(D.contentSlide({
  title: 'Calculating Enthalpy Changes of Solution',
  subtitle: 'Specification 5.2.1 (d)',
  tag: '5.2.1 (d)', caption: 'MgCl₂ dissolves exothermically; KCl dissolves endothermically',
  draw: (s, p) => {
    const rows = [['NaCl', LE('NaCl'), HYD['Na⁺'] + HYD['Cl⁻']], ['KCl', LE('KCl'), HYD['K⁺'] + HYD['Cl⁻']], ['MgCl₂', LE('MgCl2'), HYD['Mg²⁺'] + 2 * HYD['Cl⁻']], ['CaCl₂', LE('CaCl2'), HYD['Ca²⁺'] + 2 * HYD['Cl⁻']]];
    table(s, 0.85, 1.6, 5.3, [1.1, 1.3, 1.5, 1.4], ['Salt', 'ΔLEH', 'ΣΔhydH', 'ΔsolH'], rows.map(([n, l, h]) => [n, sg(l), sg(h), sg(h - l)]), { size: 11.5, rowH: 0.44 });
    cream(s, 0.85, 3.95, 5.3, 1.7, ['MgCl₂: ΣΔhydH = −1926 + 2(−378) = −2682', `ΔsolH = −2682 − (${sg(LE('MgCl2'))})`, `= **${sg(sol(LE('MgCl2'), [HYD['Mg²⁺'], 2 * HYD['Cl⁻']]))} kJ mol⁻¹**`]);
  },
  head: 'Key ideas',
  lines: [
    '**ΔsolH = ΣΔhydH − ΔLEH** (remember ΔLEH is negative).',
    'Multiply hydration enthalpies by the **number of each ion**.',
    'If ΣΔhydH is more negative than ΔLEH, dissolving is **exothermic**.',
    'Rearrange to find a missing **ΔhydH** or **ΔLEH**.',
  ],
  worked: { head: 'Worked example', q: 'ΔsolH(NaCl) = +3, ΔLEH = −787, ΔhydH(Na⁺) = −406. Find ΔhydH(Cl⁻).',
    steps: [['Rearrange', 'ΔhydH(Cl⁻) = ΔsolH + ΔLEH − ΔhydH(Na⁺)'], ['Substitute', '3 + (−787) − (−406)'], ['Answer', `${sg(3 + LE('NaCl') - HYD['Na⁺'])} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'KCl dissolves endothermically, yet it is soluble. What does this suggest?',
  notes: `QUICK CHECK ANSWER: enthalpy alone does not decide whether something dissolves: entropy increases on dissolving (5.2.2).\nSpec 5.2.1 (d). All ΔsolH values computed from this deck's lattice enthalpies and typical hydration enthalpies (asserted: NaCl +3, KCl +18, MgCl₂ −158, CaCl₂ −80; measured ≈ +4, +17, −155, −82).`,
}), '5.2.1 (d) ΔsolH');

// ======================= 17 HYDRATION TRENDS =======================
reg(D.contentSlide({
  title: 'Factors Affecting Hydration Enthalpy',
  subtitle: 'Specification 5.2.1 (e)',
  tag: '5.2.1 (e)', caption: 'hydration enthalpy is most exothermic for small, highly charged ions',
  draw: (s, p) => {
    const ions = ['K⁺', 'Na⁺', 'Li⁺', 'Ca²⁺', 'Mg²⁺'];
    const bw = 3.2, maxV = 2000;
    ions.forEach((ion, i) => {
      const y = 1.7 + i * 0.66, v = HYD[ion];
      label(s, 0.85, y, 0.8, `**${ion}**`, { size: 12, h: 0.42, align: 'left' });
      box(s, 1.7, y + 0.04, bw * -v / maxV, 0.34, ion.includes('²') ? C.blue : 'B39DDB', null);
      label(s, 1.75 + bw * -v / maxV, y, 0.9, sg(v), { size: 10, h: 0.42, align: 'left' });
      label(s, 1.7, y + 0.38, 2.2, `radius ${RHY[ion]} pm`, { size: 8.5, h: 0.2, align: 'left', color: C.grey });
    });
    label(s, 1.7, 5.05, 4.3, 'bar length ∝ −ΔhydH / kJ mol⁻¹', { size: 9, h: 0.22, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Smaller ion** → water molecules get **closer** → stronger attraction → **more exothermic** ΔhydH.',
    '**Higher charge** → stronger attraction to the polar water molecules.',
    'Cations attract the **δ− oxygen**; anions attract the **δ+ hydrogens**.',
    'Same trends as lattice enthalpy: small and highly charged = most exothermic.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ΔhydH(Mg²⁺) is more exothermic than ΔhydH(Na⁺).',
    steps: [['Charge', 'Mg²⁺ has a greater charge'], ['Size', 'Mg²⁺ is smaller (72 vs 102 pm)'], ['Answer', 'stronger attraction to water molecules']], size: 11 },
  workedH: 1.75,
  qc: 'Which part of a water molecule is attracted to a Cl⁻ ion?',
  notes: 'QUICK CHECK ANSWER: the δ+ hydrogen atoms.\nSpec 5.2.1 (e). Typical hydration enthalpies and ionic radii; the order Mg²⁺ < Ca²⁺ < Li⁺ < Na⁺ < K⁺ (most to least exothermic) is asserted.',
}), '5.2.1 (e) Hydration trends');

// ======================= 18 PRACTICE: SOLUTION =======================
{
  const s = D.contentHeader('Practice: Solution and Hydration', 'Specification 5.2.1 (d), (e) • ΔsolH = ΣΔhydH − ΔLEH', { tag: '5.2.1 (d)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Calculate ΔsolH(KCl). ΔLEH(KCl) = −718; ΔhydH(K⁺) = −322; ΔhydH(Cl⁻) = −378 kJ mol⁻¹.',
    [['ΣΔhydH', '−322 + (−378) = −700'], ['ΔsolH', '−700 − (−718)'], ['Answer', `${sg(sol(LE('KCl'), [HYD['K⁺'], HYD['Cl⁻']]))} kJ mol⁻¹ (endothermic)`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Calculate ΔsolH(LiCl): ΔLEH −852; ΔhydH(Li⁺) −519; ΔhydH(Cl⁻) −378.',
    '**2** Calculate ΔsolH(CaCl₂): ΔLEH −2255; ΔhydH(Ca²⁺) −1579; ΔhydH(Cl⁻) −378.',
    '**3** Explain why ΔhydH(Li⁺) is more exothermic than ΔhydH(K⁺).',
    '**4** Define enthalpy change of solution.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In ΔsolH = ΣΔhydH − ΔLEH, why is ΔLEH **subtracted**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) −897 − (−852) = ${sg(sol(LEDB['Li⁺'][1], [HYD['Li⁺'], HYD['Cl⁻']]))} kJ mol⁻¹. 2) −1579 − 756 − (−2255) = ${sg(sol(LE('CaCl2'), [HYD['Ca²⁺'], 2 * HYD['Cl⁻']]))} kJ mol⁻¹. 3) Li⁺ is smaller (same charge), so stronger attraction to water molecules. 4) The enthalpy change when 1 mol of a solute dissolves in a solvent.\nQUICK CHECK: the cycle goes from the solid to gaseous ions, which is the reverse of the lattice enthalpy.`);
  reg(s, 'Practice: solution');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.2.1 (d), (e) • solution and hydration', [
  { q: 'Define the enthalpy change of hydration.', marks: 1, ms: 'Enthalpy change when 1 mol of gaseous ions dissolves in water (1).' },
  { q: 'Calculate ΔsolH(KCl): ΔLEH −718; ΔhydH(K⁺) −322; ΔhydH(Cl⁻) −378 kJ mol⁻¹.', marks: 2, ms: `−700 − (−718) (1); = ${sg(sol(LE('KCl'), [HYD['K⁺'], HYD['Cl⁻']]))} kJ mol⁻¹ (1).` },
  { q: 'Explain why ΔhydH(Mg²⁺) is more exothermic than ΔhydH(Ca²⁺).', marks: 2, ms: 'Mg²⁺ is smaller (same charge) (1); stronger attraction to water molecules (1).' },
  { q: 'Write the equation for the hydration of Na⁺.', marks: 1, ms: `${EQ['hyd Na']} (1).` },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Lattice enthalpy', '1 mol ionic solid from gaseous ions; exothermic.'],
  ['Born–Haber cycle', 'Hess cycle to find lattice enthalpy.'],
  ['ΔfH', '1 mol compound from elements.'],
  ['ΔatH', '1 mol gaseous atoms from element.'],
  ['First ionisation energy', '1 mol gaseous 1+ ions from atoms.'],
  ['Second ionisation energy', '1 mol 2+ ions from 1+ ions.'],
  ['First electron affinity', '1 mol gaseous 1− ions from atoms.'],
  ['Second electron affinity', '1− → 2− ions; endothermic.'],
  ['Ionic charge', 'Higher → more exothermic ΔLEH.'],
  ['Ionic radius', 'Smaller → more exothermic ΔLEH.'],
  ['ΔsolH', '1 mol solute dissolves in water.'],
  ['ΔhydH', '1 mol gaseous ions dissolve in water.'],
  ['Solution cycle', 'ΔsolH = ΣΔhydH − ΔLEH.'],
  ['Ion–dipole attraction', 'Ions attract polar water.'],
  ['Hess’s law', 'Route-independent ΔH.'],
  ['Standard conditions', '100 kPa; stated temperature (298 K).'],
], { notes: 'Cover-and-recall. Every definition: 1 mole, states, sign.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('Calcium chloride, CaCl₂, is an ionic compound. Data (kJ mol⁻¹): ΔfH(CaCl₂) −796; ΔatH(Ca) +178; IE₁(Ca) +590; IE₂(Ca) +1145; ΔatH(Cl) +122; EA₁(Cl) −349; ΔhydH(Ca²⁺) −1579; ΔhydH(Cl⁻) −378.', [
  { l: 'a', q: 'Write an equation, with state symbols, for the lattice enthalpy of CaCl₂.', marks: 1, ms: `${EQ['LE CaCl2']} (1).` },
  { l: 'b', q: 'Define the second ionisation energy of calcium and write its equation.', marks: 2, ms: `Energy to remove 1 electron from each ion in 1 mol of gaseous 1+ ions to form 1 mol of gaseous 2+ ions (1); ${EQ['IE2 Ca']} (1).` },
  { l: 'c', q: 'Calculate the lattice enthalpy of CaCl₂.', marks: 3, ms: `Uses 2 × 122 and 2 × (−349) (1); sum = ${sumSteps('CaCl2')} (1); ΔLEH = ${sg(LE('CaCl2'))} kJ mol⁻¹ (1).` },
  { l: 'd', q: 'Explain why the lattice enthalpy of CaCl₂ is less exothermic than that of MgCl₂.', marks: 2, ms: 'Ca²⁺ larger than Mg²⁺ (same charge) (1); weaker attraction to Cl⁻ (1).' },
  { l: 'e', q: 'Calculate the enthalpy change of solution of CaCl₂.', marks: 3, ms: `ΣΔhydH = −1579 + 2(−378) = −2335 (1); ΔsolH = −2335 − (${sg(LE('CaCl2'))}) (1); = ${sg(sol(LE('CaCl2'), [HYD['Ca²⁺'], 2 * HYD['Cl⁻']]))} kJ mol⁻¹ (1).` },
  { l: 'f', q: 'Explain why the second ionisation energy of calcium is greater than the first.', marks: 2, ms: 'Electron removed from a positive ion / fewer electrons, same nuclear charge (1); greater attraction / smaller radius (1).' },
], 13, { subtitle: 'Specification 5.2.1 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Define the first electron affinity and write an equation for the first electron affinity of bromine.', marks: 2, ms: `1 mol of gaseous atoms each gain one electron to form 1 mol of gaseous 1− ions (1); ${EQ['EA1 Br']} (1).` },
  { n: '2', q: 'Calculate ΔLEH(NaBr): ΔfH −361; ΔatH(Na) +107; IE₁(Na) +496; ΔatH(Br) +112; EA₁(Br) −325 kJ mol⁻¹.', marks: 3, ms: `Sum = ${sumSteps('NaBr')} (1); −361 − ${sumSteps('NaBr')} (1); = ${sg(LE('NaBr'))} kJ mol⁻¹ (1).` },
  { n: '3', q: 'Calculate ΔsolH(LiCl): ΔLEH −852; ΔhydH(Li⁺) −519; ΔhydH(Cl⁻) −378 kJ mol⁻¹.', marks: 3, ms: `ΣΔhydH = −897 (1); −897 − (−852) (1); = ${sg(sol(LEDB['Li⁺'][1], [HYD['Li⁺'], HYD['Cl⁻']]))} kJ mol⁻¹ (1).` },
  { n: '4', q: 'Describe and explain the trend in lattice enthalpy from NaF to NaI.', marks: 3, ms: 'Becomes less exothermic (1); halide ion radius increases (1); weaker attraction between ions (1).' },
  { n: '5', q: '**Extended response.** Using MgCl₂ and NaCl as examples, explain how ionic charge and ionic radius affect lattice enthalpy and hydration enthalpy, and hence why MgCl₂ dissolves much more exothermically than NaCl.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Mg²⁺ has a higher charge and smaller radius than Na⁺.',
    `So ΔLEH(MgCl₂) (${LE('MgCl2')}) is much more exothermic than ΔLEH(NaCl) (${LE('NaCl')}): stronger attraction between ions.`,
    'Same factors make ΔhydH(Mg²⁺) (−1926) far more exothermic than ΔhydH(Na⁺) (−406): stronger ion–dipole attraction.',
    'ΔsolH = ΣΔhydH − ΔLEH.',
    `NaCl: −784 + 787 = ${sg(sol(LE('NaCl'), [HYD['Na⁺'], HYD['Cl⁻']]))}; MgCl₂: −2682 + 2524 = ${sg(sol(LE('MgCl2'), [HYD['Mg²⁺'], 2 * HYD['Cl⁻']]))} kJ mol⁻¹.`,
    'For MgCl₂ the hydration enthalpies outweigh the lattice enthalpy by more, so dissolving is exothermic.',
  ], 'Level 3 answers link charge and radius to both quantities and use the cycle with correct numbers.');
}
D.homework('Answer every question. Watch signs and multiples.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.2.1_LatticeEnthalpy.pptx')).then(() => { console.log(SLIDES.join('\n')); });
