// build_2_1_4.js — OCR A Level Biology A (H420) 2.1.4 Enzymes.
// Role of enzymes (intracellular, extracellular); mechanism (lock and key, induced fit, activation energy); effects of temperature,
// pH, enzyme and substrate concentration (Q10); cofactors, coenzymes and prosthetic groups; competitive, non-competitive and
// end-product inhibition. Rate graphs are drawn from models (Michaelis–Menten, Q10 with denaturation) and checked. PAG 4.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_4.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, sig } = B;

const DECK = {
  code: '2.1.4',
  title: 'Enzymes',
  subtitle: 'Mechanism, factors affecting rate, cofactors and inhibitors',
  specRange: '2.1.4 (a)–(e)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Active site', 'Induced fit', 'Activation energy', 'Denaturation', 'Q10', 'Inhibitor'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH, axes, px, py, plotLine, fnLine, points } = D;
const { whereFits, ball, ellipse } = B.draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;

// ======================= MODELS (checked) =======================
// temperature: rate doubles per 10 °C (Q10 = 2) × fraction not denatured (sigmoid, Tm 45 °C)
const rateT = T0 => 2 ** ((T0 - 20) / 10) / (1 + Math.exp((T0 - 45) / 3));
let opt = 0, best = 0; for (let t = 0; t <= 70; t += 0.1) { const r = rateT(t); if (r > best) { best = r; opt = t; } }
assert(opt > 35 && opt < 45, 'optimum ' + opt); calc('model optimum (nearest degree)', Math.round(opt), 41);
calc('model Q10 20→30', r1(rateT(30) / rateT(20)), 2);
assert(rateT(60) < rateT(20)); // denatured above the optimum
const Q = { t1: 25, r1: 0.84, t2: 35, r2: 1.72 }; calc('Q10 from data', r2(Q.r2 / Q.r1), 2.05);
const Qhw = r2(3.6 / 1.5); calc('Q10 hw', Qhw, 2.4);
// pH: bell curves
const pHcurve = (p0, w) => p => Math.exp(-((p - p0) ** 2) / (2 * w * w));
const PEPSIN = pHcurve(2, 0.9), AMYLASE = pHcurve(7, 1.0);
assert(PEPSIN(2) === 1 && AMYLASE(7) === 1 && AMYLASE(2) < 0.01);
// Michaelis–Menten with inhibitors
const VM = 10, KM = 2, KI = 1;
const mm = (S, Vm = VM, Km = KM) => Vm * S / (Km + S);
const comp = (S, I) => mm(S, VM, KM * (1 + I / KI)), nonc = (S, I) => mm(S, VM / (1 + I / KI), KM);
calc('no inhibitor at S=20', r2(mm(20)), 9.09); calc('competitive I=2 at S=20', r2(comp(20, 2)), 7.69); calc('non-competitive I=1 at S=20', r2(nonc(20, 1)), 4.55);
assert(comp(1000, 2) > 9.9 && nonc(1000, 1) < 5.01); // competitive overcome by excess substrate; non-competitive is not
calc('half Vmax at S = Km', mm(KM), VM / 2);
// enzyme concentration: rate ∝ [E] while substrate in excess, then limited
const rateE = (E, Smax = 6) => Math.min(E, Smax);
// catalase: O2 volume V = Vt(1 − e^(−kt))
const CAT = { Vt: 40, k: 0.05 };
const V = t => CAT.Vt * (1 - Math.exp(-CAT.k * t)), dV = t => CAT.Vt * CAT.k * Math.exp(-CAT.k * t);
calc('initial rate cm3/s', r2(dV(0)), 2); calc('mean rate first 30 s', r2(V(30) / 30), 1.04); calc('rate at 20 s', r2(dV(20)), 0.74);
calc('rate from time 25 s', 1 / 25, 0.04); calc('rate from time 40 s', 1 / 40, 0.025);
const TABLE_T = [[10, 82], [20, 41], [30, 21], [40, 14], [50, 60]]; // time to end point (s)
const RT = TABLE_T.map(([t, s2]) => [t, r2(1000 / s2) / 1000]);
calc('rate at 30 C (1/t)', sig(1 / 21, 2), 0.048);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
const ENZ = 'A5D6A7', ENZE = '2E7D32', SUB = 'FFB74D', SUBE = 'E65100', INH = 'EF9A9A', INHE = C.red || 'C62828', BLUE = '1565C0';
const tri = (s, x, y, w, h, fill, edge, down) => s.addShape(SH.ISOSCELES_TRIANGLE, { x, y, w, h, flipV: !!down, fill: { color: fill }, line: { color: edge, width: 1.25 } });
// enzyme with a V-shaped active site at the top; site width ws (narrower = distorted)
function enzyme(s, x, y, w, h, ws = 0.6, lab = 'enzyme') {
  box(s, x, y, w, h, ENZ, ENZE, { shape: SH.ROUNDED_RECTANGLE, r: 0.2, lw: 1.5 });
  tri(s, x + w / 2 - ws / 2, y - 0.01, ws, 0.5, 'F3EEF8', 'F3EEF8', true);
  line(s, x + w / 2 - ws / 2, y, x + w / 2, y + 0.49, ENZE, 1.5); line(s, x + w / 2, y + 0.49, x + w / 2 + ws / 2, y, ENZE, 1.5);
  label(s, x, y + h - 0.32, w, `**${lab}**`, { size: 9, h: 0.26, color: ENZE });
}
const substrate = (s, cx, ytop, w = 0.56, fill = SUB, edge = SUBE) => tri(s, cx - w / 2, ytop, w, 0.48, fill, edge, true);

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Enzymes',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • PAG 4` },
    { icon: 'E', text: 'Lock and key, induced fit, activation energy, factors affecting rate, Q10, cofactors and inhibitors' },
    { icon: '✓', text: 'Rate graphs drawn from checked models; Q10, initial rates and inhibitor effects calculated in the build script' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.4 Enzymes: (a) role of enzymes in catalysing intracellular and extracellular reactions (e.g. catalase; amylase and trypsin); (b) mechanism: specificity, active site, lock and key, induced fit, enzyme–substrate complex, lowering activation energy; (c) effects of pH, temperature (including Q10), enzyme concentration and substrate concentration; (d) cofactors, coenzymes and prosthetic groups; (e) competitive and non-competitive inhibition, reversible and irreversible, end-product inhibition, poisons and drugs. PAG 4. Letters from memory: see SPEC_2_1_4.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.4 (a)', text: 'Explain the role of **intracellular** and **extracellular** enzymes.' },
  { code: '2.1.4 (b)', text: 'Explain **lock and key** and **induced fit**.' },
  { code: '2.1.4 (b)', text: 'Explain how enzymes lower **activation energy**.' },
  { code: '2.1.4 (c)', text: 'Explain the effects of **temperature** and calculate **Q10**.' },
  { code: '2.1.4 (c)', text: 'Explain the effects of **pH** and **concentration**.' },
  { code: '2.1.4 (c)', text: 'Measure **initial rates** (PAG 4).' },
  { code: '2.1.4 (d)', text: 'Describe **cofactors**, **coenzymes** and **prosthetic groups**.' },
  { code: '2.1.4 (e)', text: 'Compare **competitive** and **non-competitive** inhibition.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.4 (a)–(e), letters from memory; PAG 4.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.4', [
  'Enzymes are **globular proteins**: their shape comes from tertiary structure (2.1.2).',
  'Return in **digestion**, **respiration** and **photosynthesis** (5.2) and **DNA** enzymes (2.1.3).',
  'Rates and graphs link to **PAG 4** and data analysis.',
  'Exam errors: enzymes are not “killed”; say **active site changes shape**; Q10 uses rates **10 °C apart**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.1.2 • proteins', q: 'Name the bonds that hold tertiary structure.' },
  { from: '2.1.2 • proteins', q: 'What is a globular protein?' },
  { from: 'GCSE • enzymes', q: 'What is the active site?' },
  { from: 'GCSE • enzymes', q: 'What happens to an enzyme above its optimum temperature?' },
  { from: '2.1.2 • proteins', q: 'What is a prosthetic group?' },
  { from: 'GCSE • maths', q: 'How do you find the gradient of a tangent?' },
], { subtitle: 'Recall from 2.1.2 and GCSE • 6 minutes • no notes', notes: 'ANSWERS\n1. Hydrogen, ionic, disulfide bonds and hydrophobic interactions.\n2. Compact, roughly spherical, soluble protein with metabolic roles.\n3. The region of an enzyme where the substrate binds.\n4. It denatures: the active site changes shape.\n5. A non-protein group permanently bound to a protein (e.g. haem).\n6. Change in y ÷ change in x for the straight line touching the curve.' }), 'Retrieval starter');

// ======================= 5 ENZYMES AS CATALYSTS =======================
reg(D.contentSlide({
  title: 'Enzymes as Biological Catalysts',
  subtitle: 'Specification 2.1.4 (a), (b)',
  tag: '2.1.4 (a)', caption: 'enzymes lower the activation energy of a reaction',
  draw: (s, p) => {
    const g = { x: 1.5, y: 1.65, w: 4.4, h: 1.95, xmin: 0, xmax: 10, xstep: 10, ymin: 0, ymax: 10, ystep: 10, xlabel: 'progress of reaction', ylabel: 'energy', grid: false, fmt: () => '', yfmt: () => '' };
    axes(s, g);
    const prof = h => x => (x < 2 ? 6 : x > 8 ? 2.5 : 6 + (h - 6) * Math.sin(Math.PI * (x - 2) / 6) ** 2 - 3.5 * ((x - 2) / 6) ** 2 * (x > 5 ? 1 : 0) * 0 - 3.5 * (x - 2) / 6 * 0);
    const curve = h => { const pts = []; for (let k = 0; k <= 60; k++) { const x = k / 6; const base = x < 2 ? 6 : x > 8 ? 2.5 : 6 - 3.5 * (x - 2) / 6; const bump = x < 2 || x > 8 ? 0 : (h - 4.25) * Math.sin(Math.PI * (x - 2) / 6); pts.push([x, base + bump]); } return pts; };
    plotLine(s, g, curve(9.5), C.red, 2); plotLine(s, g, curve(7.2), ENZE, 2.25);
    label(s, px(g, 6.6), py(g, 8.6), 1.4, 'without enzyme', { size: 9, h: 0.22, color: C.red, align: 'left' });
    label(s, px(g, 5) - 0.9, py(g, 7.0) + 0.05, 1.8, 'with enzyme', { size: 9, h: 0.22, color: ENZE });
    table(s, 0.85, 4.35, 5.3, [1.6, 1.6, 2.1], ['type', 'example', 'role'], [['intracellular', 'catalase', 'breaks down toxic H₂O₂'], ['extracellular', 'amylase', 'starch → maltose'], ['extracellular', 'trypsin', 'proteins → peptides']], { size: 9.5, rowH: 0.32 });
  },
  head: 'Key ideas',
  lines: [
    'Enzymes are **globular proteins** that act as **catalysts**: speed reactions, unchanged at the end.',
    'They lower the **activation energy**, so reactions happen at body temperature.',
    '**Intracellular** enzymes work inside cells; **extracellular** enzymes are secreted.',
    'Enzymes control **metabolism**: every pathway is a series of enzyme-controlled steps.',
  ],
  worked: { head: 'Exam technique', q: 'Why are enzymes needed at body temperature?',
    steps: [['Without', 'too few molecules have enough energy'], ['Enzyme', 'lowers activation energy'], ['Result', 'fast reactions at 37 °C']], size: 11 },
  workedH: 1.75,
  qc: 'Give one intracellular and one extracellular enzyme.',
  notes: 'QUICK CHECK ANSWER: catalase (intracellular); amylase or trypsin (extracellular).\nSpec 2.1.4 (a), (b). Energy profile schematic.',
}), '2.1.4 (a) Catalysts');

// ======================= 6 MECHANISM =======================
reg(D.contentSlide({
  title: 'How Enzymes Work',
  subtitle: 'Specification 2.1.4 (b)',
  tag: '2.1.4 (b)', caption: 'lock and key (top) and induced fit (bottom)',
  draw: (s, p) => {
    substrate(s, 1.55, 1.7); enzyme(s, 1.0, 2.25, 1.1, 0.95);
    arrow(s, 2.3, 2.6, 2.7, 2.6, C.ink, 1.5);
    enzyme(s, 2.9, 2.25, 1.1, 0.95, 0.6, 'E–S complex'); substrate(s, 3.45, 2.25);
    arrow(s, 4.2, 2.6, 4.6, 2.6, C.ink, 1.5);
    enzyme(s, 4.8, 2.25, 1.1, 0.95); tri(s, 5.2, 1.65, 0.28, 0.25, SUB, SUBE, true); tri(s, 5.6, 1.75, 0.28, 0.25, SUB, SUBE, true);
    label(s, 0.9, 3.3, 5.2, '**lock and key:** substrate is complementary to a rigid active site', { size: 9.5, h: 0.26, align: 'left' });
    substrate(s, 1.55, 3.75, 0.7); enzyme(s, 1.0, 4.3, 1.1, 0.95, 0.45);
    arrow(s, 2.3, 4.65, 2.7, 4.65, C.ink, 1.5);
    enzyme(s, 2.9, 4.3, 1.1, 0.95, 0.7, 'shape moulds'); substrate(s, 3.45, 4.3, 0.7);
    label(s, 4.1, 4.4, 2.0, 'active site changes shape slightly as the substrate binds; strains bonds', { size: 9, h: 0.75, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'The **active site** has a specific shape **complementary** to one substrate: **specificity**.',
    'Substrate binds to form an **enzyme–substrate complex**; products form and are released.',
    '**Induced fit:** the active site changes shape as the substrate binds, putting **strain** on bonds.',
    'Induced fit is the accepted model: it explains the lowered activation energy.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why an enzyme is specific.',
    steps: [['Shape', 'active site has a precise 3D shape'], ['From', 'tertiary structure of the protein'], ['Answer', 'only a complementary substrate fits and forms an E–S complex']], size: 11 },
  workedH: 1.75,
  qc: 'What does “complementary” mean here?',
  notes: 'QUICK CHECK ANSWER: the substrate’s shape fits (matches) the shape of the active site so they can bind.\nSpec 2.1.4 (b). Diagrams schematic.',
}), '2.1.4 (b) Mechanism');

// ======================= 7 PRACTICE =======================
{
  const s = D.contentHeader('Practice: Enzyme Action', 'Specification 2.1.4 (a), (b) • shape → fit → reaction', { tag: '2.1.4 (b)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Explain, using the induced-fit model, how an enzyme speeds up a reaction.',
    [['Binding', 'substrate enters the active site'], ['Induced fit', 'active site changes shape around it: E–S complex'], ['Strain', 'bonds in the substrate are stressed / groups brought together'], ['Result', 'lower activation energy: faster reaction']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Define activation energy.',
    '**2** Compare the lock-and-key and induced-fit models.',
    '**3** Why does catalase need to work inside cells?',
    '**4** Explain why a change in primary structure may stop an enzyme working.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Is an enzyme used up in the reaction?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) The minimum energy needed for a reaction to start. 2) Both: complementary active site, E–S complex; lock and key: rigid site; induced fit: site changes shape when substrate binds. 3) H₂O₂ is a toxic product of metabolism made inside cells. 4) Different R groups and bonds: tertiary structure and active site shape change, no longer complementary.\nQUICK CHECK: no: it is released unchanged.');
  reg(s, 'Practice: action');
}

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.4 (a), (b) • enzyme action', [
  { q: 'Explain what is meant by an enzyme–substrate complex.', marks: 1, ms: 'Substrate bound to the active site of the enzyme (1).' },
  { q: 'Describe the induced-fit model.', marks: 2, ms: 'Active site not exactly complementary at first / changes shape as substrate binds (1); strains bonds, lowering activation energy (1).' },
  { q: 'Give one example of an extracellular enzyme and its reaction.', marks: 1, ms: 'Amylase: starch → maltose / trypsin: protein → peptides (1).' },
  { q: 'Explain why enzymes are specific.', marks: 2, ms: 'Active site has a specific shape (tertiary structure) (1); only a complementary substrate fits (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 TEMPERATURE =======================
reg(D.contentSlide({
  title: 'Effect of Temperature',
  subtitle: 'Specification 2.1.4 (c)',
  tag: '2.1.4 (c)', caption: `model curve: Q10 = 2 until denaturation; optimum ≈ ${Math.round(opt)} °C`,
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 2.8, xmin: 0, xmax: 70, xstep: 10, ymin: 0, ymax: 1.0, ystep: 0.2, xlabel: 'temperature / °C', ylabel: 'relative rate', grid: true, yfmt: v => v.toFixed(1) };
    axes(s, g);
    fnLine(s, g, t => rateT(t) / best, 0, 70, 70, ENZE, 2.25);
    line(s, px(g, opt), py(g, 0), px(g, opt), py(g, 1), C.grey, 1, { dash: 'dash' });
    label(s, px(g, opt) - 0.5, py(g, 1) - 0.27, 1.0, `**optimum ${Math.round(opt)} °C**`, { size: 9, h: 0.22, color: C.grey });
    label(s, px(g, 1), py(g, 0.95), 1.6, 'more kinetic energy: more collisions', { size: 8.5, h: 0.4, color: BLUE, align: 'left' });
    label(s, px(g, 50) + 0.05, py(g, 0.7), 1.2, 'H bonds break: denatured', { size: 8.5, h: 0.4, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Rising temperature: more **kinetic energy**, more **successful collisions**, more E–S complexes.',
    'Above the **optimum**, vibrations break **hydrogen and ionic bonds**: active site changes shape.',
    '**Denaturation** is permanent: substrate no longer fits.',
    '**Q10 = rate at (T + 10 °C) ÷ rate at T**; usually about 2 below the optimum.',
  ],
  worked: { head: 'Worked example', q: `Rate at ${Q.t1} °C is ${Q.r1} and at ${Q.t2} °C is ${Q.r2} (arbitrary units). Q10?`,
    steps: [['Q10', `${Q.r2} ÷ ${Q.r1}`], ['Value', `${r2(Q.r2 / Q.r1)}`], ['Meaning', 'rate roughly doubles per 10 °C']], size: 11 },
  workedH: 1.75,
  qc: 'Why does the rate fall quickly above the optimum?',
  notes: `QUICK CHECK ANSWER: bonds holding the tertiary structure break, so active sites change shape and fewer E–S complexes form.\nSpec 2.1.4 (c). Model: rate ∝ 2^((T − 20)/10) × fraction not denatured (sigmoid centred at 45 °C); optimum found numerically; Q10 from the model between 20 and 30 °C = ${r1(rateT(30) / rateT(20))}.`,
}), '2.1.4 (c) Temperature');

// ======================= 10 pH =======================
reg(D.contentSlide({
  title: 'Effect of pH',
  subtitle: 'Specification 2.1.4 (c)',
  tag: '2.1.4 (c)', caption: 'each enzyme has an optimum pH (pepsin ≈ 2, salivary amylase ≈ 7)',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 2.8, xmin: 0, xmax: 12, xstep: 2, ymin: 0, ymax: 1.0, ystep: 0.2, xlabel: 'pH', ylabel: 'relative rate', grid: true, yfmt: v => v.toFixed(1) };
    axes(s, g);
    fnLine(s, g, PEPSIN, 0, 12, 60, C.red, 2.25); fnLine(s, g, AMYLASE, 0, 12, 60, BLUE, 2.25);
    label(s, px(g, 2) - 0.5, py(g, 1) - 0.27, 1.0, '**pepsin**', { size: 9.5, h: 0.22, color: C.red });
    label(s, px(g, 7) - 0.5, py(g, 1) - 0.27, 1.0, '**amylase**', { size: 9.5, h: 0.22, color: BLUE });
  },
  head: 'Key ideas',
  lines: [
    'pH is a measure of **H⁺** concentration.',
    'H⁺ (or OH⁻) ions interact with charged R groups: **ionic and hydrogen bonds** are disrupted.',
    'Active site shape changes: fewer E–S complexes; extremes **denature** the enzyme.',
    'Optimum suits the **location**: pepsin in the acidic stomach, amylase in the mouth.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why amylase stops working in the stomach.',
    steps: [['Stomach', 'pH about 2: high H⁺'], ['Bonds', 'ionic/H bonds in tertiary structure disrupted'], ['Answer', 'active site changes shape: denatured']], size: 11 },
  workedH: 1.75,
  qc: 'How are buffers used in enzyme experiments?',
  notes: 'QUICK CHECK ANSWER: buffers keep pH constant so it is a controlled variable (or set different pH values).\nSpec 2.1.4 (c). Curves schematic (Gaussian about each optimum).',
}), '2.1.4 (c) pH');

// ======================= 11 CONCENTRATION =======================
reg(D.contentSlide({
  title: 'Substrate and Enzyme Concentration',
  subtitle: 'Specification 2.1.4 (c)',
  tag: '2.1.4 (c)', caption: 'substrate (left) levels off at Vmax; enzyme (right) linear until substrate limits',
  draw: (s, p) => {
    const g1 = { x: 1.3, y: 1.75, w: 2.15, h: 2.5, xmin: 0, xmax: 20, xstep: 5, ymin: 0, ymax: 12, ystep: 2, xlabel: '[substrate]', ylabel: 'rate', grid: false };
    axes(s, g1); fnLine(s, g1, S => mm(S), 0, 20, 50, ENZE, 2.25);
    line(s, px(g1, 0), py(g1, VM), px(g1, 20), py(g1, VM), C.grey, 1, { dash: 'dash' }); label(s, px(g1, 12), py(g1, VM) - 0.26, 0.8, 'Vmax', { size: 9, h: 0.22, color: C.grey });
    const g2 = { x: 4.0, y: 1.75, w: 2.0, h: 2.5, xmin: 0, xmax: 10, xstep: 2, ymin: 0, ymax: 8, ystep: 2, xlabel: '[enzyme]', ylabel: '', grid: false };
    axes(s, g2); fnLine(s, g2, E => rateE(E), 0, 10, 50, BLUE, 2.25);
    label(s, px(g2, 6.2), py(g2, 6) - 0.3, 1.2, 'substrate limiting', { size: 8.5, h: 0.22, color: C.grey, align: 'left' });
    cream(s, 0.85, 4.85, 5.3, 0.8, [`At [S] = Km (${KM}) the rate is half Vmax (${mm(KM)}).`], 10);
  },
  head: 'Key ideas',
  lines: [
    'More substrate → more collisions → faster rate, until all **active sites are occupied**.',
    'Then **enzyme concentration** is the limiting factor: the rate plateaus at **Vmax**.',
    'More enzyme → more active sites → faster rate, if substrate is in **excess**.',
    'When substrate becomes limiting, adding enzyme has no further effect.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why the substrate curve levels off.',
    steps: [['High [S]', 'all active sites occupied (saturated)'], ['Limiting', 'enzyme concentration'], ['Answer', 'no further increase in rate']], size: 11 },
  workedH: 1.75,
  qc: 'What limits the rate at low substrate concentration?',
  notes: `QUICK CHECK ANSWER: substrate concentration (few E–S collisions).\nSpec 2.1.4 (c). Substrate curve from the Michaelis–Menten model (Vmax ${VM}, Km ${KM}); enzyme curve min([E], substrate limit).`,
}), '2.1.4 (c) Concentration');

// ======================= 12 INITIAL RATE (PAG 4) =======================
reg(D.contentSlide({
  title: 'Measuring Rate: Catalase',
  subtitle: 'Specification 2.1.4 (c) • PAG 4',
  tag: '2.1.4 (c)', pag: 4, caption: 'O₂ from H₂O₂ with catalase (model data); tangents give the rate at a given time',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 2.8, xmin: 0, xmax: 80, xstep: 20, ymin: 0, ymax: 45, ystep: 10, xlabel: 'time / s', ylabel: 'O₂ volume / cm³', grid: true };
    axes(s, g);
    fnLine(s, g, V, 0, 80, 80, BLUE, 2.25);
    points(s, g, [0, 10, 20, 30, 40, 60, 80].map(t => [t, Math.round(V(t) * 10) / 10]), C.ink);
    plotLine(s, g, [[0, 0], [20, dV(0) * 20]], C.red, 1.5, { dash: 'dash' });
    plotLine(s, g, [[5, V(20) - dV(20) * 15], [35, V(20) + dV(20) * 15]], 'E65100', 1.5, { dash: 'dash' });
    label(s, px(g, 8), py(g, 42), 1.6, `initial rate ${r2(dV(0))} cm³ s⁻¹`, { size: 8.5, h: 0.22, color: C.red, align: 'left' });
    label(s, px(g, 38), py(g, 22), 1.6, `rate at 20 s ${r2(dV(20))}`, { size: 8.5, h: 0.22, color: 'E65100', align: 'left' });
    label(s, 0.9, 4.95, 5.2, 'Collect gas in an inverted measuring cylinder or gas syringe; record volume every 10 s.', { size: 9.5, h: 0.5, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Initial rate:** gradient of the tangent at t = 0, before substrate runs low.',
    'Or: **rate = 1 ÷ time** to reach an end point (e.g. starch–iodine colour disappears).',
    'Control **temperature** (water bath), **pH** (buffer), volumes and concentrations.',
    'Repeat and calculate a **mean**; identify anomalies.',
  ],
  worked: { head: 'Worked example', q: 'Calculate the mean rate over the first 30 s.',
    steps: [['Volume at 30 s', `${r1(V(30))} cm³`], ['÷ 30 s', `${r1(V(30))} ÷ 30`], ['Answer', `${r2(V(30) / 30)} cm³ s⁻¹ (less than initial rate)`]], size: 11 },
  workedH: 1.75,
  qc: 'Why does the rate decrease over time?',
  notes: `QUICK CHECK ANSWER: substrate (H₂O₂) is used up, so fewer E–S collisions.\nSpec 2.1.4 (c); PAG 4. Model V = 40(1 − e^(−0.05t)): initial rate ${r2(dV(0))}, rate at 20 s ${r2(dV(20))}, mean over 30 s ${r2(V(30) / 30)} cm³ s⁻¹.`,
}), '2.1.4 (c) Initial rate');

// ======================= 13 PRACTICE: CALCULATIONS =======================
{
  const s = D.contentHeader('Practice: Rates and Q10', 'Specification 2.1.4 (c) • tangents, 1/t and Q10', { tag: '2.1.4 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Starch–iodine end points: 82 s at 10 °C, 41 s at 20 °C, 21 s at 30 °C. Calculate the rate at each and Q10 between 10 and 20 °C.',
    [['Rate = 1/t', `${sig(1 / 82, 2)}, ${sig(1 / 41, 2)}, ${sig(1 / 21, 2)} s⁻¹`], ['Q10', `(1/41) ÷ (1/82) = 82 ÷ 41`], ['Value', `${82 / 41}`], ['Meaning', 'rate doubles for a 10 °C rise']], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Rates: 1.5 at 30 °C and 3.6 at 40 °C. Calculate Q10.',
    '**2** Time to end point at 50 °C is 60 s. Explain why it is slower than at 40 °C (14 s).',
    '**3** Why is the initial rate used rather than a mean over the whole reaction?',
    '**4** Name three variables to control in the catalase experiment.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'What are the units of rate when it is calculated as 1/t?');
  D.notes(s, `YOUR TURN ANSWERS: 1) 3.6 ÷ 1.5 = ${Qhw}. 2) Above the optimum: enzyme partly denatured, fewer active sites fit the substrate. 3) Substrate concentration falls during the reaction; the initial rate is when it is known and highest. 4) Any three: temperature, pH (buffer), H₂O₂ volume/concentration, amount of catalase/tissue, surface area.\nQUICK CHECK: s⁻¹.`);
  reg(s, 'Practice: rates');
}
calc('Q10 82/41', 82 / 41, 2);

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.4 (c) • factors and rates', [
  { q: 'Explain the effect of increasing temperature above the optimum.', marks: 2, ms: 'Bonds (H/ionic) in tertiary structure break (1); active site changes shape: denatured, fewer E–S complexes (1).' },
  { q: `Rates are ${Q.r1} at ${Q.t1} °C and ${Q.r2} at ${Q.t2} °C. Calculate Q10.`, marks: 1, ms: `${r2(Q.r2 / Q.r1)} (1).` },
  { q: 'Explain why the rate levels off at high substrate concentration.', marks: 2, ms: 'All active sites occupied (1); enzyme concentration becomes limiting (1).' },
  { q: 'How is the initial rate found from a graph of product against time?', marks: 1, ms: 'Gradient of a tangent at t = 0 (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 COFACTORS =======================
reg(D.contentSlide({
  title: 'Cofactors, Coenzymes and Prosthetic Groups',
  subtitle: 'Specification 2.1.4 (d)',
  tag: '2.1.4 (d)', caption: 'non-protein helpers some enzymes need',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.5, 2.0, 1.8], ['type', 'description', 'example'], [
      ['cofactor (inorganic)', 'ion that binds briefly to enzyme or substrate', 'Cl⁻ for amylase'],
      ['coenzyme', 'organic molecule, often from a vitamin; carries groups between enzymes', 'NAD (from vitamin B₃), coenzyme A'],
      ['prosthetic group', 'permanently bound cofactor', 'Zn²⁺ in carbonic anhydrase'],
    ], { size: 9.5, rowH: 0.62 });
    cream(s, 0.85, 4.35, 5.3, 1.3, ['Without its cofactor some enzymes cannot form E–S complexes.', 'Vitamin deficiencies reduce coenzyme supply.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Cofactor:** non-protein substance needed for some enzymes to work.',
    '**Inorganic cofactors** (ions) help the substrate or enzyme bind: e.g. **Cl⁻** with amylase.',
    '**Coenzymes** are organic; many come from **vitamins**; they are changed and recycled.',
    '**Prosthetic groups** are **tightly, permanently** bound: e.g. **Zn²⁺** in carbonic anhydrase.',
  ],
  worked: { head: 'Exam technique', q: 'Distinguish a coenzyme from a prosthetic group.',
    steps: [['Coenzyme', 'organic; binds temporarily; recycled'], ['Prosthetic group', 'permanently bound part of enzyme'], ['Both', 'non-protein cofactors']], size: 11 },
  workedH: 1.75,
  qc: 'Which ion activates salivary amylase?',
  notes: 'QUICK CHECK ANSWER: chloride, Cl⁻.\nSpec 2.1.4 (d).',
}), '2.1.4 (d) Cofactors');

// ======================= 16 INHIBITORS =======================
reg(D.contentSlide({
  title: 'Enzyme Inhibitors',
  subtitle: 'Specification 2.1.4 (e)',
  tag: '2.1.4 (e)', caption: 'competitive (top) blocks the active site; non-competitive (bottom) changes it',
  draw: (s, p) => {
    enzyme(s, 1.0, 2.2, 1.2, 0.95); tri(s, 1.35, 2.2, 0.5, 0.45, INH, INHE, true);
    substrate(s, 2.65, 1.75); label(s, 2.3, 2.3, 0.75, 'substrate cannot bind', { size: 8.5, h: 0.4, color: C.grey });
    label(s, 3.3, 2.25, 2.8, '**competitive:** similar shape to substrate; competes for the active site', { size: 9.5, h: 0.75, align: 'left' });
    enzyme(s, 1.0, 4.05, 1.2, 0.95, 0.32); box(s, 2.15, 4.4, 0.28, 0.28, INH, INHE, { lw: 1.25 });
    substrate(s, 2.95, 3.6); label(s, 2.6, 4.15, 0.75, 'no longer fits', { size: 8.5, h: 0.3, color: C.grey });
    label(s, 3.3, 4.1, 2.8, '**non-competitive:** binds an allosteric site; active site changes shape', { size: 9.5, h: 0.75, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**Competitive:** similar shape to the substrate; occupies the active site; fewer E–S complexes.',
    'Raising **substrate concentration** reduces the effect of a competitive inhibitor.',
    '**Non-competitive:** binds to an **allosteric site**; the active site changes shape.',
    'Extra substrate **cannot** overcome non-competitive inhibition.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why adding more substrate overcomes a competitive inhibitor.',
    steps: [['Competition', 'substrate and inhibitor compete for active sites'], ['More substrate', 'more likely to collide with active site'], ['Result', 'rate approaches Vmax']], size: 11 },
  workedH: 1.75,
  qc: 'What is an allosteric site?',
  notes: 'QUICK CHECK ANSWER: a site on the enzyme other than the active site.\nSpec 2.1.4 (e). Diagrams schematic.',
}), '2.1.4 (e) Inhibitors');

// ======================= 17 INHIBITOR GRAPHS =======================
reg(D.contentSlide({
  title: 'Inhibitors and Rate Graphs',
  subtitle: 'Specification 2.1.4 (e)',
  tag: '2.1.4 (e)', caption: 'model curves: no inhibitor, competitive inhibitor and non-competitive inhibitor',
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.65, w: 4.4, h: 3.0, xmin: 0, xmax: 30, xstep: 5, ymin: 0, ymax: 11, ystep: 2, xlabel: '[substrate] (arbitrary units)', ylabel: 'rate', grid: true };
    axes(s, g);
    fnLine(s, g, S => mm(S), 0, 30, 60, ENZE, 2.25); fnLine(s, g, S => comp(S, 2), 0, 30, 60, 'E65100', 2.25); fnLine(s, g, S => nonc(S, 1), 0, 30, 60, C.red, 2.25);
    label(s, px(g, 22), py(g, mm(30)) - 0.3, 1.2, 'no inhibitor', { size: 9, h: 0.22, color: ENZE, align: 'left' });
    label(s, px(g, 22), py(g, comp(30, 2)) + 0.03, 1.2, 'competitive', { size: 9, h: 0.22, color: 'E65100', align: 'left' });
    label(s, px(g, 22), py(g, nonc(30, 1)) - 0.3, 1.4, 'non-competitive', { size: 9, h: 0.22, color: C.red, align: 'left' });
    label(s, 0.9, 5.1, 5.2, `At [S] = 20: ${r2(mm(20))}, ${r2(comp(20, 2))}, ${r2(nonc(20, 1))}`, { size: 9.5, h: 0.3, align: 'left', color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**Competitive:** curve rises more slowly but reaches the **same Vmax** at high [S].',
    '**Non-competitive:** Vmax is **lowered**: fewer working enzyme molecules.',
    'Use the graph shape to identify the type of inhibitor.',
    'Inhibition may be **reversible** (weak bonds) or **irreversible** (covalent).',
  ],
  worked: { head: 'Exam technique', q: 'A drug lowers the maximum rate, even at high substrate concentration. Which type?',
    steps: [['High [S]', 'does not restore Vmax'], ['So', 'not competing for the active site'], ['Answer', 'non-competitive']], size: 11 },
  workedH: 1.75,
  qc: 'Does a competitive inhibitor change Vmax?',
  notes: `QUICK CHECK ANSWER: no: with enough substrate the rate still reaches Vmax.\nSpec 2.1.4 (e). Model: Michaelis–Menten Vmax ${VM}, Km ${KM}; competitive Km × (1 + I/Ki); non-competitive Vmax ÷ (1 + I/Ki); asserted that the competitive curve approaches Vmax and the non-competitive one does not.`,
}), '2.1.4 (e) Inhibitor graphs');

// ======================= 18 END-PRODUCT INHIBITION =======================
reg(D.contentSlide({
  title: 'End-product Inhibition, Poisons and Drugs',
  subtitle: 'Specification 2.1.4 (e)',
  tag: '2.1.4 (e)', caption: 'a metabolic pathway controlled by its own product',
  draw: (s, p) => {
    const nodes = ['A', 'B', 'C', 'D'], enz = ['enzyme 1', 'enzyme 2', 'enzyme 3'];
    nodes.forEach((n, i) => { ball(s, 1.3 + i * 1.45, 2.3, 0.28, i === 3 ? 'FFCDD2' : 'E3F2FD', i === 3 ? C.red : BLUE, 1.5); label(s, 1.02 + i * 1.45, 2.16, 0.56, `**${n}**`, { size: 12, h: 0.28 }); if (i < 3) { arrow(s, 1.62 + i * 1.45, 2.3, 2.43 + i * 1.45, 2.3, C.ink, 1.5); label(s, 1.55 + i * 1.45, 1.85, 1.0, enz[i], { size: 8.5, h: 0.22, color: ENZE }); } });
    D.arrow(s, 5.65, 2.6, 2.05, 2.62, C.red, 1.25);
    label(s, 2.5, 2.7, 3.0, 'end product D inhibits enzyme 1', { size: 9, h: 0.24, color: C.red });
    table(s, 0.85, 3.25, 5.3, [1.8, 3.5], ['inhibitor', 'effect'], [['cyanide', 'non-competitive: stops cytochrome c oxidase (respiration)'], ['penicillin', 'inhibits enzyme building bacterial cell walls'], ['aspirin', 'irreversibly inhibits COX (prostaglandins)'], ['ACE inhibitors', 'lower blood pressure']], { size: 9.5, rowH: 0.48 });
  },
  head: 'Key ideas',
  lines: [
    '**End-product inhibition:** the final product inhibits an early enzyme in the pathway.',
    'It is **negative feedback**: product levels stay steady; no wasted resources.',
    'Usually **reversible** and non-competitive (allosteric).',
    'Many **poisons** and **medicinal drugs** are enzyme inhibitors.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why end-product inhibition is useful to a cell.',
    steps: [['Excess product', 'inhibits first enzyme'], ['Less made', 'until product is used up'], ['Result', 'saves energy and raw materials; steady level']], size: 11 },
  workedH: 1.75,
  qc: 'Why are irreversible inhibitors often toxic?',
  notes: 'QUICK CHECK ANSWER: they bind permanently (covalently), so enzyme activity is lost until new enzyme is made; vital pathways stop.\nSpec 2.1.4 (e).',
}), '2.1.4 (e) End product');

// ======================= 19 PRACTICE: INHIBITORS =======================
{
  const s = D.contentHeader('Practice: Inhibitors', 'Specification 2.1.4 (d), (e) • where does it bind?', { tag: '2.1.4 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Malonate has a similar shape to succinate, the substrate of succinate dehydrogenase. Predict and explain its effect, and how it changes at high succinate concentration.',
    [['Shape', 'similar to substrate: competitive inhibitor'], ['Effect', 'binds active site; fewer E–S complexes; rate falls'], ['High [S]', 'substrate outcompetes inhibitor'], ['Graph', 'reaches the same Vmax']], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Sketch rate against [substrate] for no inhibitor, competitive and non-competitive.',
    '**2** Describe end-product inhibition with an example pathway.',
    '**3** Explain why vitamin deficiency can reduce enzyme activity.',
    '**4** Compare reversible and irreversible inhibition.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which type of inhibitor binds to an allosteric site?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) As on the graph slide: competitive slower rise, same Vmax; non-competitive lower Vmax. 2) End product inhibits the first enzyme of the pathway (e.g. ATP inhibits phosphofructokinase in glycolysis). 3) Vitamins are used to make coenzymes; without them some enzymes cannot work. 4) Reversible: weak bonds, inhibitor can leave; irreversible: covalent bonds, permanent.\nQUICK CHECK: non-competitive.');
  reg(s, 'Practice: inhibitors');
}

// ======================= 20 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.4 (d), (e) • cofactors and inhibitors', [
  { q: 'Explain the difference between a coenzyme and a prosthetic group.', marks: 2, ms: 'Coenzyme: organic, binds temporarily (1); prosthetic group permanently bound (1).' },
  { q: 'Explain how a non-competitive inhibitor reduces the rate of reaction.', marks: 2, ms: 'Binds at allosteric site (1); changes shape of active site, substrate can no longer bind (1).' },
  { q: 'Explain why increasing substrate concentration reduces the effect of a competitive inhibitor.', marks: 2, ms: 'Substrate and inhibitor compete for active site (1); more substrate molecules more likely to bind (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 21 KEY WORDS =======================
reg(D.keyWords([
  ['Enzyme', 'Biological catalyst (globular protein).'],
  ['Active site', 'Region where substrate binds.'],
  ['Specificity', 'Active site fits one substrate.'],
  ['E–S complex', 'Substrate bound in active site.'],
  ['Induced fit', 'Active site moulds around substrate.'],
  ['Activation energy', 'Minimum energy to start a reaction.'],
  ['Denaturation', 'Permanent change to active site.'],
  ['Optimum', 'Condition giving the fastest rate.'],
  ['Q10', 'Rate at T + 10 ÷ rate at T.'],
  ['Vmax', 'Maximum rate: active sites saturated.'],
  ['Initial rate', 'Tangent gradient at t = 0.'],
  ['Cofactor', 'Non-protein helper (often an ion).'],
  ['Coenzyme', 'Organic cofactor, often from vitamins.'],
  ['Competitive inhibitor', 'Competes for the active site.'],
  ['Non-competitive inhibitor', 'Binds an allosteric site.'],
  ['End-product inhibition', 'Product inhibits an early enzyme.'],
], { notes: 'Cover-and-recall. Say “active site changes shape”, never “the enzyme dies”.' }), 'Summary: key words');

// ======================= 22 FULL QUESTION =======================
reg(D.fullQuestion('A student investigates the effect of temperature on the rate of starch digestion by amylase.', [
  { l: 'a', q: 'Explain how amylase lowers the activation energy of starch hydrolysis.', marks: 2, ms: 'Starch binds active site forming E–S complex (1); induced fit strains glycosidic bonds (1).' },
  { l: 'b', q: 'The time for the starch–iodine colour to disappear was 82 s at 10 °C and 41 s at 20 °C. Calculate the rate at each temperature and Q10.', marks: 3, ms: `${sig(1 / 82, 2)} and ${sig(1 / 41, 2)} s⁻¹ (1); Q10 = rate 20 ÷ rate 10 (1); = ${82 / 41} (1).` },
  { l: 'c', q: 'At 50 °C the time was 60 s. Explain this result.', marks: 2, ms: 'Above optimum: H/ionic bonds break (1); active sites change shape, enzyme denatured, fewer E–S complexes (1).' },
  { l: 'd', q: 'Give two variables the student should control, and how.', marks: 2, ms: 'pH with a buffer (1); concentration/volume of starch and amylase measured with a pipette/syringe (1).' },
  { l: 'e', q: 'Amylase needs chloride ions. Name this type of substance.', marks: 1, ms: 'Cofactor (inorganic) (1).' },
  { l: 'f', q: 'Acarbose is a competitive inhibitor of amylase. Describe and explain the effect of increasing starch concentration on its inhibition.', marks: 3, ms: 'Inhibition decreases (1); starch and acarbose compete for the active site (1); more starch more likely to bind; Vmax reached (1).' },
], 13, { subtitle: 'Specification 2.1.4 (a)–(e) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 23–24 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Describe the induced-fit model of enzyme action.', marks: 2, ms: 'Substrate binds; active site changes shape to fit (1); E–S complex, strain lowers activation energy (1).' },
  { n: '2', q: 'Rates are 1.5 at 30 °C and 3.6 at 40 °C. Calculate Q10 and explain what it shows.', marks: 2, ms: `${Qhw} (1); rate more than doubles for a 10 °C rise (1).` },
  { n: '3', q: 'Sketch and explain the effect of substrate concentration on rate, with and without a non-competitive inhibitor.', marks: 4, ms: 'Curve rises then plateaus at Vmax (1); plateau as active sites saturated (1); inhibitor curve lower Vmax (1); inhibitor changes active site shape, extra substrate cannot overcome it (1).' },
  { n: '4', q: 'Explain what cofactors, coenzymes and prosthetic groups are, with an example of each.', marks: 3, ms: 'Cofactor e.g. Cl⁻ for amylase (1); coenzyme e.g. NAD from vitamin (1); prosthetic group e.g. Zn²⁺ in carbonic anhydrase (1).' },
  { n: '5', q: '**Extended response.** Describe how you would investigate the effect of temperature on the activity of catalase, and explain the results you would expect.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'H₂O₂ and catalase (e.g. potato or yeast) in water baths at a range of temperatures (e.g. 10–60 °C).',
    'Equilibrate both before mixing; measure O₂ volume with a gas syringe or cylinder at intervals.',
    'Control pH (buffer), volumes, concentrations, mass/surface area of tissue; repeat for means.',
    'Calculate initial rate from tangent at t = 0 (or volume in first 30 s).',
    'Rate rises with temperature (more kinetic energy, more E–S complexes) up to an optimum.',
    'Above the optimum, bonds break, active site changes shape: denatured, rate falls.',
  ], 'Level 3 answers give a controlled, repeatable method with rate calculation and fully explained results.');
}
D.homework('Answer every question. Explain using active sites and E–S complexes.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.4_Enzymes.pptx')).then(() => { console.log(SLIDES.join('\n')); });
