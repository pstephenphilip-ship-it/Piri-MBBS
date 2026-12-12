// build_5_3_1.js — OCR A Level Chemistry A (H432) 5.3.1 Transition elements:
// electron configurations; properties (variable oxidation states, coloured ions, catalysis); complex ions, ligands,
// coordination number and shapes; stereoisomerism (cis/trans, optical), cisplatin; ligand substitution (Cu, Cr),
// haemoglobin; precipitation reactions; redox reactions of Fe, Cr, Mn and Cu.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_5_3_1.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '5.3.1',
  title: 'Transition elements',
  subtitle: 'Configurations, complex ions, isomerism, ligand substitution, precipitation and redox',
  specRange: '5.3.1 (a)–(i)',
  paper: 'Papers 1 and 3',
  keywords: ['d-block', 'Complex ion', 'Ligand', 'Stereoisomerism', 'Ligand substitution', 'Precipitation'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= ELECTRON CONFIGURATIONS (checked) =======================
const SYM = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn'];
const Zof = s => { const z = SYM.indexOf(s); assert(z > 0, s); return z; };
function atom(sym) { const Z = Zof(sym); let d = Z - 20, s4 = 2; if (Z === 24 || Z === 29) { d += 1; s4 = 1; } if (Z < 21) { d = 0; s4 = Z - 18; } return { s4, d }; }
function ion(sym, q) { const a = atom(sym); let r = q; const s4 = Math.max(0, a.s4 - r); r -= a.s4 - s4; return { s4, d: a.d - r }; } // 4s removed first
const supN = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
const cfg = o => `[Ar] 3d${supN(o.d)}${o.s4 ? ` 4s${supN(o.s4)}` : ''}`;
const KNOWN = { Sc: [3, 1], Ti: [2, 2], V: [2, 3], Cr: [1, 5], Mn: [2, 5], Fe: [2, 6], Co: [2, 7], Ni: [2, 8], Cu: [1, 10], Zn: [2, 10] };
Object.entries(KNOWN).forEach(([s, [s4, d]]) => { if (s === 'Sc') { assert.deepStrictEqual(atom(s), { s4: 2, d: 1 }); return; } assert.deepStrictEqual(atom(s), { s4, d }, s); });
const IONS = { Sc: 3, Ti: 2, V: 3, Cr: 3, Mn: 2, Fe: 3, Co: 2, Ni: 2, Cu: 2, Zn: 2 };
const isTM = sym => { const qs = { Sc: [3], Zn: [2] }[sym] || [2, 3]; return qs.some(q => { const d = ion(sym, q).d; return d > 0 && d < 10; }); };
assert(!isTM('Sc') && !isTM('Zn') && isTM('Fe') && isTM('Cu') && isTM('Ti'));
assert.strictEqual(cfg(ion('Fe', 2)), '[Ar] 3d⁶'); assert.strictEqual(cfg(ion('Fe', 3)), '[Ar] 3d⁵'); assert.strictEqual(cfg(ion('Cu', 2)), '[Ar] 3d⁹'); assert.strictEqual(cfg(ion('Cr', 3)), '[Ar] 3d³');
assert.strictEqual(cfg(ion('Cu', 1)), '[Ar] 3d¹⁰'); assert.strictEqual(cfg(ion('Zn', 2)), '[Ar] 3d¹⁰'); assert.strictEqual(cfg(ion('Sc', 3)), '[Ar] 3d⁰');
calc('Cr config total', 18 + atom('Cr').d + atom('Cr').s4, 24); calc('Cu config total', 18 + atom('Cu').d + atom('Cu').s4, 29);

// ======================= COMPLEXES (checked) =======================
const LIG = { 'H₂O': [0, 1], 'NH₃': [0, 1], 'Cl⁻': [-1, 1], 'OH⁻': [-1, 1], 'CN⁻': [-1, 1], en: [0, 2], 'C₂O₄²⁻': [-2, 2] };
function cx(metal, ligs, charge) { const cn = ligs.reduce((a, [l, n]) => a + n * LIG[l][1], 0); const ox = charge - ligs.reduce((a, [l, n]) => a + n * LIG[l][0], 0); const shape = cn === 6 ? 'octahedral' : metal === 'Pt' ? 'square planar' : 'tetrahedral'; return { cn, ox, shape }; }
const CX = {
  '[Cu(H₂O)₆]²⁺': cx('Cu', [['H₂O', 6]], 2), '[CuCl₄]²⁻': cx('Cu', [['Cl⁻', 4]], -2), '[Cu(NH₃)₄(H₂O)₂]²⁺': cx('Cu', [['NH₃', 4], ['H₂O', 2]], 2),
  '[Co(NH₃)₄Cl₂]⁺': cx('Co', [['NH₃', 4], ['Cl⁻', 2]], 1), '[Pt(NH₃)₂Cl₂]': cx('Pt', [['NH₃', 2], ['Cl⁻', 2]], 0), '[Ni(en)₃]²⁺': cx('Ni', [['en', 3]], 2),
  '[Cr(OH)₆]³⁻': cx('Cr', [['OH⁻', 6]], -3), '[Fe(CN)₆]³⁻': cx('Fe', [['CN⁻', 6]], -3), '[Co(en)₂Cl₂]⁺': cx('Co', [['en', 2], ['Cl⁻', 2]], 1), '[Fe(C₂O₄)₃]³⁻': cx('Fe', [['C₂O₄²⁻', 3]], -3),
};
const expect = { '[Cu(H₂O)₆]²⁺': [6, 2], '[CuCl₄]²⁻': [4, 2], '[Cu(NH₃)₄(H₂O)₂]²⁺': [6, 2], '[Co(NH₃)₄Cl₂]⁺': [6, 3], '[Pt(NH₃)₂Cl₂]': [4, 2], '[Ni(en)₃]²⁺': [6, 2], '[Cr(OH)₆]³⁻': [6, 3], '[Fe(CN)₆]³⁻': [6, 3], '[Co(en)₂Cl₂]⁺': [6, 3], '[Fe(C₂O₄)₃]³⁻': [6, 3] };
Object.entries(expect).forEach(([k, [cn, ox]]) => { assert.strictEqual(CX[k].cn, cn, k); assert.strictEqual(CX[k].ox, ox, k); });
assert.strictEqual(CX['[CuCl₄]²⁻'].shape, 'tetrahedral'); assert.strictEqual(CX['[Pt(NH₃)₂Cl₂]'].shape, 'square planar');
const sgn = n => (n > 0 ? `+${n}` : `${n}`);

// ======================= EQUATIONS (checked) =======================
eq('Cu NH3', [[1, '[Cu(H2O)6]^2+', 'aq'], [4, 'NH3', 'aq']], [[1, '[Cu(NH3)4(H2O)2]^2+', 'aq'], [4, 'H2O', 'l']]);
eq('Cu Cl', [[1, '[Cu(H2O)6]^2+', 'aq'], [4, 'Cl^-', 'aq']], [[1, '[CuCl4]^2-', 'aq'], [6, 'H2O', 'l']], { rev: true });
eq('Cr NH3', [[1, '[Cr(H2O)6]^3+', 'aq'], [6, 'NH3', 'aq']], [[1, '[Cr(NH3)6]^3+', 'aq'], [6, 'H2O', 'l']]);
eq('Cu OH', [[1, 'Cu^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Cu(OH)2', 's']]);
eq('Fe2 OH', [[1, 'Fe^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Fe(OH)2', 's']]);
eq('Fe3 OH', [[1, 'Fe^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Fe(OH)3', 's']]);
eq('Mn OH', [[1, 'Mn^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Mn(OH)2', 's']]);
eq('Cr OH', [[1, 'Cr^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Cr(OH)3', 's']]);
eq('Cr excess OH', [[1, 'Cr(OH)3', 's'], [3, 'OH^-', 'aq']], [[1, '[Cr(OH)6]^3-', 'aq']]);
eq('Cr excess NH3', [[1, 'Cr(OH)3', 's'], [6, 'NH3', 'aq']], [[1, '[Cr(NH3)6]^3+', 'aq'], [3, 'OH^-', 'aq']]);
eq('Cu excess NH3', [[1, 'Cu(OH)2', 's'], [4, 'NH3', 'aq'], [2, 'H2O', 'l']], [[1, '[Cu(NH3)4(H2O)2]^2+', 'aq'], [2, 'OH^-', 'aq']]);
eq('Cr2O7 Zn', [[1, 'Cr2O7^2-', 'aq'], [14, 'H^+', 'aq'], [3, 'Zn', 's']], [[2, 'Cr^3+', 'aq'], [7, 'H2O', 'l'], [3, 'Zn^2+', 'aq']]);
eq('Cr3 Zn', [[2, 'Cr^3+', 'aq'], [1, 'Zn', 's']], [[2, 'Cr^2+', 'aq'], [1, 'Zn^2+', 'aq']]);
eq('Cr3 H2O2', [[2, 'Cr^3+', 'aq'], [3, 'H2O2', 'aq'], [10, 'OH^-', 'aq']], [[2, 'CrO4^2-', 'aq'], [8, 'H2O', 'l']]);
eq('Cu2O', [[1, 'Cu2O', 's'], [2, 'H^+', 'aq']], [[1, 'Cu', 's'], [1, 'Cu^2+', 'aq'], [1, 'H2O', 'l']]);
eq('Cu I', [[2, 'Cu^2+', 'aq'], [4, 'I^-', 'aq']], [[2, 'CuI', 's'], [1, 'I2', 'aq']]);
eq('MnO4 Fe', [[1, 'MnO4^-', 'aq'], [8, 'H^+', 'aq'], [5, 'Fe^2+', 'aq']], [[1, 'Mn^2+', 'aq'], [4, 'H2O', 'l'], [5, 'Fe^3+', 'aq']]);
eq('Fe3 I', [[2, 'Fe^3+', 'aq'], [2, 'I^-', 'aq']], [[2, 'Fe^2+', 'aq'], [1, 'I2', 'aq']]);
// oxidation numbers in disproportionation: Cu(+1) → Cu(0) + Cu(+2)
calc('Cu2O ox', 2 * 1 + -2, 0);

// colours (approximate swatches)
const COL = { '[Cu(H₂O)₆]²⁺': ['A7D8F5', 'pale blue'], '[Cu(NH₃)₄(H₂O)₂]²⁺': ['1F3FBF', 'deep blue'], '[CuCl₄]²⁻': ['E8D44D', 'yellow'], '[Cr(H₂O)₆]³⁺': ['8E6CB5', 'violet (often green)'], '[Cr(NH₃)₆]³⁺': ['7B3F9E', 'purple'],
  'Cu(OH)₂': ['4F8FD6', 'blue ppt'], 'Fe(OH)₂': ['5E8C4A', 'green ppt'], 'Fe(OH)₃': ['B5651D', 'orange-brown ppt'], 'Mn(OH)₂': ['C8A27A', 'pale brown ppt'], 'Cr(OH)₃': ['7A8F6E', 'grey-green ppt'], '[Cr(OH)₆]³⁻': ['2E6B3A', 'dark green'],
  'Cr₂O₇²⁻': ['F28C28', 'orange'], 'CrO₄²⁻': ['F2D21B', 'yellow'], 'Cr³⁺': ['4E9A57', 'green'], 'Cr²⁺': ['3A7BD5', 'blue'], 'MnO₄⁻': ['6A1B9A', 'purple'], 'Fe²⁺': ['C5E1A5', 'pale green'], 'Fe³⁺': ['D9A441', 'yellow / orange'] };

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
function swatch(s, x, y, key, o = {}) { const [c, t] = COL[key]; box(s, x, y, o.w || 0.34, o.h || 0.34, c, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 0.75 }); if (!o.noText) label(s, x + (o.w || 0.34) + 0.06, y, o.tw || 1.4, o.key ? `${key}: ${t}` : t, { size: o.size || 9, h: o.h || 0.34, align: 'left' }); }
// orbital boxes: 3d (5) and 4s (1)
function orbRow(s, x, y, lab, nOrb, nE, o = {}) {
  const w = o.w || 0.3, h = o.h || 0.36;
  label(s, x - 0.5, y, 0.45, `**${lab}**`, { size: 10, h, align: 'right' });
  const ups = Math.min(nE, nOrb), downs = Math.max(0, nE - nOrb);
  for (let i = 0; i < nOrb; i++) {
    box(s, x + i * w, y, w, h, C.white, C.ink, { lw: 1 });
    if (i < ups) arrow(s, x + i * w + w * 0.33, y + h - 0.05, x + i * w + w * 0.33, y + 0.05, C.red, 1.5);
    if (i < downs) arrow(s, x + i * w + w * 0.67, y + 0.05, x + i * w + w * 0.67, y + h - 0.05, C.blue, 1.5);
  }
}
// complex shapes: positions in units of r around (cx, cy)
const POS = {
  octahedral: [[0, -1, 's'], [0, 1, 's'], [-1, 0, 's'], [1, 0, 's'], [-0.55, 0.45, 'w'], [0.55, -0.45, 'd']],
  tetrahedral: [[0, -1, 's'], [-0.95, 0.45, 's'], [0.95, 0.45, 'd'], [0.2, 0.85, 'w']],
  'square planar': [[0, -1, 's'], [0, 1, 's'], [-1, 0, 's'], [1, 0, 's']],
};
function shape(s, cx0, cy0, r, type, M, ligs, o = {}) {
  POS[type].forEach(([dx, dy, st], i) => {
    const x2 = cx0 + dx * r, y2 = cy0 + dy * r;
    line(s, cx0, cy0, x2, y2, C.ink, st === 'w' ? 4 : 1.5, st === 'd' ? { dash: 'dash' } : {});
    const L = ligs[i]; const col = o.hi && o.hi.includes(i) ? C.red : C.blue;
    label(s, x2 - 0.4 + dx * 0.28, y2 - 0.12 + dy * 0.18, 0.8, `**${L}**`, { size: o.ls || 9.5, h: 0.24, color: col });
  });
  s.addShape(SH.OVAL, { x: cx0 - 0.2, y: cy0 - 0.2, w: 0.4, h: 0.4, fill: { color: C.white }, line: { color: C.ink, width: 1 } });
  label(s, cx0 - 0.2, cy0 - 0.2, 0.4, `**${M}**`, { size: 9.5, h: 0.4 });
}
// bidentate arc between two positions (quadratic bezier bulging outwards)
function arc(s, cx0, cy0, r, p1, p2, col) {
  const a = [cx0 + p1[0] * r, cy0 + p1[1] * r], b = [cx0 + p2[0] * r, cy0 + p2[1] * r];
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dir = [m[0] - cx0, m[1] - cy0], L = Math.hypot(...dir) || 1;
  const c = [m[0] + dir[0] / L * r * 0.55, m[1] + dir[1] / L * r * 0.55];
  let prev = a; for (let t = 0.1; t <= 1.0001; t += 0.1) { const q = [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]; line(s, prev[0], prev[1], q[0], q[1], col, 2.25); prev = q; }
}
function enComplex(s, cx0, cy0, r, mirror) {
  const P = POS.octahedral.map(([x, y, st]) => [mirror ? -x : x, y, st]);
  P.forEach(([dx, dy, st]) => line(s, cx0, cy0, cx0 + dx * r, cy0 + dy * r, C.ink, st === 'w' ? 4 : 1.25, st === 'd' ? { dash: 'dash' } : {}));
  [[0, 2], [4, 1], [3, 5]].forEach(([i, j], k) => arc(s, cx0, cy0, r, P[i], P[j], [C.red, C.green, C.blue][k]));
  s.addShape(SH.OVAL, { x: cx0 - 0.2, y: cy0 - 0.2, w: 0.4, h: 0.4, fill: { color: C.white }, line: { color: C.ink, width: 1 } });
  label(s, cx0 - 0.2, cy0 - 0.2, 0.4, '**Ni**', { size: 9.5, h: 0.4 });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Transition elements',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 5 Physical chemistry and transition elements` },
    { icon: 'd', text: 'Electron configurations, complex ions and isomerism, ligand substitution, precipitation and redox' },
    { icon: '✓', text: 'Configurations, oxidation numbers, coordination numbers and every equation are checked in the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 5.3.1 Transition elements: (a) d-block electron configurations, including Cr and Cu, and of ions; (b) transition element definition (ion with incomplete d sub-shell); Sc and Zn not transition elements; (c) properties: variable oxidation states, coloured ions, catalysis; (d) ligands, coordination number, complex ions; monodentate and bidentate ligands; (e) shapes: octahedral, tetrahedral, square planar; (f) stereoisomerism: cis/trans and optical; cisplatin as an anticancer drug; (g) ligand substitution: [Cu(H₂O)₆]²⁺ with NH₃ and Cl⁻, [Cr(H₂O)₆]³⁺ with NH₃; haemoglobin, O₂ and CO; (h) precipitation reactions of Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺ with OH⁻ and NH₃; (i) redox reactions of Fe²⁺/Fe³⁺, Cr₂O₇²⁻/Cr³⁺/Cr²⁺/CrO₄²⁻, MnO₄⁻, Cu²⁺/Cu⁺ (including disproportionation). Letters from memory: see SPEC_5_3_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '5.3.1 (a)', text: 'Write **electron configurations** of d-block atoms and ions.' },
  { code: '5.3.1 (b)', text: 'Define a **transition element**; explain why **Sc and Zn** are not.' },
  { code: '5.3.1 (c)', text: 'Describe **variable oxidation states**, **coloured ions** and **catalysis**.' },
  { code: '5.3.1 (d)', text: 'Explain **ligands**, **complex ions** and **coordination number**.' },
  { code: '5.3.1 (e)', text: 'Describe **octahedral**, **tetrahedral** and **square planar** shapes.' },
  { code: '5.3.1 (f)', text: 'Explain **cis/trans** and **optical** isomerism; **cisplatin**.' },
  { code: '5.3.1 (g)', text: 'Write **ligand substitution** equations; explain **CO poisoning**.' },
  { code: '5.3.1 (h)(i)', text: 'Describe **precipitation** and **redox** reactions with colours.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 5.3.1 (a)–(i), letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('5.3.1', [
  'Builds on **electron configurations** (2.2.1) and **redox** (2.1.5, 5.2.3).',
  'Uses **shapes of molecules** (2.2.2) and **optical isomerism** ideas (6.2.2).',
  'Leads to **qualitative analysis** of ions (5.3.2).',
  'Exam errors: removing **3d before 4s**; wrong **charge** on a complex; colours not linked to the **species**.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.1 • configurations', q: 'Write the full electron configuration of iron.' },
  { from: '2.2.1 • ions', q: 'Which sub-shell loses electrons first when Fe forms an ion?' },
  { from: '2.2.2 • bonding', q: 'What is a **dative covalent** bond?' },
  { from: '2.2.2 • shapes', q: 'Give the bond angle in a tetrahedral molecule.' },
  { from: '5.2.3 • redox', q: 'Give the oxidation number of Cr in Cr₂O₇²⁻.' },
  { from: '3.2.2 • catalysts', q: 'How does a catalyst increase the rate of reaction?' },
], { subtitle: 'Recall from 2.2.1, 2.2.2, 3.2.2 and 5.2.3 • 6 minutes • no notes', notes: `ANSWERS\n1. 1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s².\n2. 4s.\n3. A covalent bond in which both shared electrons come from one atom.\n4. 109.5°.\n5. +6.\n6. Provides an alternative route with a lower activation energy.` }), 'Retrieval starter');

// ======================= 5 TRANSITION ELEMENTS =======================
const DB = ['Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn'];
reg(D.contentSlide({
  title: 'The d-Block and Transition Elements',
  subtitle: 'Specification 5.3.1 (a) and (b)',
  tag: '5.3.1 (b)', caption: 'configurations generated in the build script (4s removed before 3d to form ions)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [0.65, 1.55, 0.75, 1.35, 1.0], ['', 'atom', 'ion', 'ion configuration', 'transition?'],
      DB.map(e => { const q = IONS[e]; return [e, cfg(atom(e)), `${e}${supN(q)}⁺`, cfg(ion(e, q)), isTM(e) ? 'yes' : 'NO']; }), { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    '**d-block elements:** the highest-energy electron is in a **d sub-shell**.',
    '**Transition element:** a d-block element that forms **at least one ion** with an **incomplete d sub-shell**.',
    '**Sc** only forms Sc³⁺ (3d⁰) and **Zn** only Zn²⁺ (3d¹⁰): **not** transition elements.',
    'When forming ions, **4s electrons are lost first**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why zinc is not a transition element.',
    steps: [['Ion', 'zinc only forms Zn²⁺'], ['Configuration', '[Ar] 3d¹⁰: d sub-shell full'], ['Answer', 'no ion with an incomplete d sub-shell']], size: 11 },
  workedH: 1.75,
  qc: 'Write the configuration of Fe²⁺ and Fe³⁺.',
  notes: `QUICK CHECK ANSWER: Fe²⁺ ${cfg(ion('Fe', 2))}; Fe³⁺ ${cfg(ion('Fe', 3))}.\nSpec 5.3.1 (a)(b). Atom configurations (including Cr 3d⁵4s¹ and Cu 3d¹⁰4s¹) asserted; transition status computed from the d-electron count of common ions and asserted.`,
}), '5.3.1 (b) Transition elements');

// ======================= 6 Cr AND Cu =======================
reg(D.contentSlide({
  title: 'Electron Configurations: Chromium and Copper',
  subtitle: 'Specification 5.3.1 (a)',
  tag: '5.3.1 (a)', caption: 'orbital boxes generated from the configurations (red = spin up, blue = spin down)',
  draw: (s, p) => {
    [['Fe', 0], ['Cr', 0], ['Cu', 0], ['Fe', 3]].forEach(([e, q], i) => {
      const o = q ? ion(e, q) : atom(e), y = 1.7 + i * 1.0;
      label(s, 0.85, y, 1.4, `**${e}${q ? supN(q) + '⁺' : ''}**`, { size: 12, h: 0.36, align: 'left' });
      label(s, 0.85, y + 0.4, 1.8, cfg(o), { size: 9.5, h: 0.26, align: 'left', color: C.grey });
      orbRow(s, 3.0, y, '3d', 5, o.d);
      orbRow(s, 5.3, y, '4s', 1, o.s4);
    });
  },
  head: 'Key ideas',
  lines: [
    '**Cr:** [Ar] 3d⁵ 4s¹, not 3d⁴ 4s².',
    '**Cu:** [Ar] 3d¹⁰ 4s¹, not 3d⁹ 4s².',
    'A **half-filled** or **full** d sub-shell gives extra stability.',
    'Ions: remove **4s first** (e.g. Fe³⁺ is [Ar] 3d⁵).',
  ],
  worked: { head: 'Worked example', q: 'Write the configuration of Cr³⁺.',
    steps: [['Atom', cfg(atom('Cr'))], ['Remove 3e⁻', '4s¹ first, then two 3d'], ['Answer', cfg(ion('Cr', 3))]], size: 11 },
  workedH: 1.75,
  qc: 'Write the configuration of Cu⁺. Is Cu⁺ a transition-metal ion with an incomplete d sub-shell?',
  notes: `QUICK CHECK ANSWER: ${cfg(ion('Cu', 1))}: no, its d sub-shell is full (copper is still a transition element because Cu²⁺ is 3d⁹).\nSpec 5.3.1 (a). Orbital boxes drawn from the computed configurations (Hund's rule: singly first).`,
}), '5.3.1 (a) Cr and Cu');

// ======================= 7 PROPERTIES =======================
reg(D.contentSlide({
  title: 'Properties of Transition Elements',
  subtitle: 'Specification 5.3.1 (c)',
  tag: '5.3.1 (c)', caption: 'variable oxidation states, coloured ions and catalysis',
  draw: (s, p) => {
    label(s, 0.85, 1.55, 5.3, '**Manganese: oxidation states**', { size: 11, h: 0.28, align: 'left' });
    [['+2', 'Mn²⁺', 'Fe²⁺'], ['+4', 'MnO₂', null], ['+7', 'MnO₄⁻', 'MnO₄⁻']].forEach(([ox, sp, col], i) => {
      const x = 0.85 + i * 1.8; box(s, x, 1.9, 1.65, 0.6, C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, x, 1.9, 1.65, `**${ox}**  ${sp}`, { size: 11, h: 0.6 });
    });
    label(s, 0.85, 2.7, 5.3, '**Coloured ions**', { size: 11, h: 0.28, align: 'left' });
    ['[Cu(H₂O)₆]²⁺', 'Fe²⁺', 'Fe³⁺', 'Cr³⁺', 'MnO₄⁻', 'Cr₂O₇²⁻'].forEach((k, i) => swatch(s, 0.85 + (i % 3) * 1.8, 3.05 + Math.floor(i / 3) * 0.45, k, { tw: 1.4, key: true, size: 8 }));
    table(s, 0.85, 4.1, 5.3, [2.0, 3.3], ['Catalyst', 'Process'], [['Fe', 'Haber process (NH₃)'], ['V₂O₅', 'Contact process (SO₃)'], ['MnO₂', 'decomposition of H₂O₂'], ['Ni', 'hydrogenation of alkenes']], { size: 10, rowH: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    '**Variable oxidation states:** 4s and 3d electrons are close in energy.',
    '**Coloured ions:** most compounds and ions are coloured (incomplete d sub-shell).',
    '**Catalysts:** as elements (heterogeneous) and as ions (homogeneous): they can change oxidation state.',
    'Also: form **complex ions**.',
  ],
  worked: { head: 'Exam technique', q: 'Why are transition metals good catalysts?',
    steps: [['Ox. states', 'can gain and lose electrons easily'], ['Surface', 'adsorb reactants (heterogeneous)'], ['Answer', 'provide a lower-energy route']], size: 11 },
  workedH: 1.75,
  qc: 'Give the oxidation state of manganese in MnO₂.',
  notes: 'QUICK CHECK ANSWER: +4.\nSpec 5.3.1 (c). Colour swatches approximate.',
}), '5.3.1 (c) Properties');

// ======================= 8 PRACTICE: CONFIGURATIONS =======================
{
  const s = D.contentHeader('Practice: d-Block Configurations', 'Specification 5.3.1 (a)–(c) • remove 4s before 3d', { tag: '5.3.1 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the configurations of Mn, Mn²⁺ and Mn in MnO₄⁻.',
    [['Mn', cfg(atom('Mn'))], ['Mn²⁺', `${cfg(ion('Mn', 2))} (4s removed)`], ['MnO₄⁻', 'Mn is +7'], ['Answer', `${cfg(ion('Mn', 7))}`]], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the configurations of V and V³⁺.',
    '**2** Write the configuration of Cu²⁺ and explain why Cu is a transition element.',
    '**3** Explain why Sc is not a transition element.',
    '**4** Give two catalysts that are transition elements or their compounds, and the process each catalyses.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why are 4s electrons lost **before** 3d electrons?');
  D.notes(s, `YOUR TURN ANSWERS: 1) V ${cfg(atom('V'))}; V³⁺ ${cfg(ion('V', 3))}. 2) ${cfg(ion('Cu', 2))}: incomplete d sub-shell. 3) Only forms Sc³⁺, which has an empty 3d sub-shell (3d⁰). 4) e.g. Fe (Haber process), V₂O₅ (Contact process), Ni (hydrogenation), MnO₂ (H₂O₂ decomposition).\nQUICK CHECK: once the 3d is occupied, 4s is higher in energy (and further from the nucleus), so it is lost first.`);
  reg(s, 'Practice: configurations');
}
assert.strictEqual(cfg(ion('Mn', 7)), '[Ar] 3d⁰');

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 5.3.1 (a)–(c) • transition elements', [
  { q: 'Define the term transition element.', marks: 1, ms: 'A d-block element that forms at least one ion with an incomplete d sub-shell (1).' },
  { q: 'Explain why zinc is not classed as a transition element.', marks: 2, ms: 'Only forms Zn²⁺ (1); [Ar] 3d¹⁰: d sub-shell full (1).' },
  { q: 'Write the electron configuration of Fe³⁺.', marks: 1, ms: `${cfg(ion('Fe', 3))} (1).` },
  { q: 'State two characteristic properties of transition elements.', marks: 2, ms: 'Any two: variable oxidation states; coloured ions/compounds; catalysts; form complex ions (1)(1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 COMPLEX IONS =======================
reg(D.contentSlide({
  title: 'Complex Ions and Ligands',
  subtitle: 'Specification 5.3.1 (d)',
  tag: '5.3.1 (d)', caption: 'oxidation number and coordination number calculated from the formula of each complex',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.85, 1.35, 1.0, 1.1], ['Complex', 'ligand type', 'coord. no.', 'metal ox. no.'],
      ['[Cu(H₂O)₆]²⁺', '[CuCl₄]²⁻', '[Fe(CN)₆]³⁻', '[Ni(en)₃]²⁺', '[Fe(C₂O₄)₃]³⁻', '[Co(en)₂Cl₂]⁺'].map(k => [k, /Cl₂/.test(k) && /en/.test(k) ? 'bi- + monodentate' : /en|C₂O₄/.test(k) ? 'bidentate' : 'monodentate', CX[k].cn, sgn(CX[k].ox)]), { size: 10.5, rowH: 0.42 });
    cream(s, 0.85, 4.65, 5.3, 1.0, ['**en** = H₂NCH₂CH₂NH₂ (two N donors)', '**ethanedioate** C₂O₄²⁻ (two O donors)'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Ligand:** a molecule or ion that donates a **lone pair** to the metal ion, forming a **dative (coordinate) bond**.',
    '**Complex ion:** a metal ion surrounded by ligands.',
    '**Coordination number:** the number of **dative bonds** to the metal ion.',
    '**Monodentate** ligands form one dative bond; **bidentate** ligands form **two**.',
  ],
  worked: { head: 'Worked example', q: 'Find the oxidation number and coordination number of Co in [Co(en)₂Cl₂]⁺.',
    steps: [['Coord. no.', '2 × 2 (en) + 2 (Cl⁻) = 6'], ['Charges', 'Co + 2(0) + 2(−1) = +1'], ['Answer', `Co is ${sgn(CX['[Co(en)₂Cl₂]⁺'].ox)}; coordination number ${CX['[Co(en)₂Cl₂]⁺'].cn}`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is the coordination number of [Ni(en)₃]²⁺ six, not three?',
  notes: `QUICK CHECK ANSWER: each en is bidentate, forming two dative bonds: 3 × 2 = 6.\nSpec 5.3.1 (d). Coordination numbers and oxidation numbers computed from ligand denticity and charge, and asserted for all ten complexes used in this deck.`,
}), '5.3.1 (d) Complex ions');

// ======================= 11 SHAPES =======================
reg(D.contentSlide({
  title: 'Shapes of Complex Ions',
  subtitle: 'Specification 5.3.1 (e)',
  tag: '5.3.1 (e)', caption: 'wedge = towards you; dashed = away from you',
  draw: (s, p) => {
    shape(s, 1.75, 2.6, 0.75, 'octahedral', 'Cu', ['H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O', 'H₂O'], { ls: 8.5 });
    shape(s, 4.95, 2.6, 0.75, 'tetrahedral', 'Cu', ['Cl', 'Cl', 'Cl', 'Cl']);
    shape(s, 3.35, 4.6, 0.65, 'square planar', 'Pt', ['Cl', 'NH₃', 'Cl', 'NH₃']);
    label(s, 0.85, 3.75, 1.9, '**octahedral** • 6 • 90°', { size: 10, h: 0.26 });
    label(s, 4.0, 3.75, 1.9, '**tetrahedral** • 4 • 109.5°', { size: 10, h: 0.26 });
    label(s, 0.85, 4.4, 1.15, '**square planar**\n4 • 90°', { size: 10, h: 0.45, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Coordination number **6** → **octahedral**, 90° (e.g. [Cu(H₂O)₆]²⁺).',
    'Coordination number **4** → usually **tetrahedral**, 109.5° (e.g. [CuCl₄]²⁻, with large Cl⁻ ligands).',
    'Some 4-coordinate complexes are **square planar**, 90° (e.g. Pt(II) complexes).',
    'Shapes are drawn in 3D with **wedges** and **dashes**.',
  ],
  worked: { head: 'Exam technique', q: 'Why does [CuCl₄]²⁻ have only four ligands?',
    steps: [['Size', 'Cl⁻ ions are large'], ['Space', 'only four fit around Cu²⁺'], ['Answer', 'coordination number 4, tetrahedral']], size: 11 },
  workedH: 1.75,
  qc: 'Give the shape and bond angle of [Fe(CN)₆]³⁻.',
  notes: `QUICK CHECK ANSWER: octahedral, 90° (coordination number ${CX['[Fe(CN)₆]³⁻'].cn}).\nSpec 5.3.1 (e). Shapes assigned from computed coordination numbers (Pt(II) → square planar) and asserted.`,
}), '5.3.1 (e) Shapes');

// ======================= 12 CIS/TRANS =======================
reg(D.contentSlide({
  title: 'Cis–Trans Isomerism in Complexes',
  subtitle: 'Specification 5.3.1 (f)',
  tag: '5.3.1 (f)', caption: 'cis: identical ligands at 90°; trans: identical ligands at 180°',
  draw: (s, p) => {
    shape(s, 1.75, 2.35, 0.6, 'square planar', 'Pt', ['Cl', 'NH₃', 'Cl', 'NH₃'], { hi: [0, 2] });
    shape(s, 4.95, 2.35, 0.6, 'square planar', 'Pt', ['NH₃', 'NH₃', 'Cl', 'Cl'], { hi: [2, 3] });
    label(s, 0.9, 3.25, 1.7, '**cis**-platin', { size: 10.5, h: 0.26 });
    label(s, 4.1, 3.25, 1.7, '**trans**-platin', { size: 10.5, h: 0.26 });
    shape(s, 1.75, 4.6, 0.6, 'octahedral', 'Co', ['Cl', 'NH₃', 'Cl', 'NH₃', 'NH₃', 'NH₃'], { hi: [0, 2], ls: 8.5 });
    shape(s, 4.95, 4.6, 0.6, 'octahedral', 'Co', ['Cl', 'Cl', 'NH₃', 'NH₃', 'NH₃', 'NH₃'], { hi: [0, 1], ls: 8.5 });
    label(s, 0.9, 5.45, 1.7, '**cis**-[Co(NH₃)₄Cl₂]⁺', { size: 9.5, h: 0.24 });
    label(s, 4.1, 5.45, 1.7, '**trans**-[Co(NH₃)₄Cl₂]⁺', { size: 9.5, h: 0.24 });
  },
  head: 'Key ideas',
  lines: [
    '**Stereoisomers:** same structural formula, different **spatial arrangement**.',
    '**Square planar** [MA₂B₂] and **octahedral** [MA₄B₂] complexes show **cis–trans** isomerism.',
    '**Cis:** the two identical ligands are **next to each other** (90°).',
    '**Trans:** they are **opposite** each other (180°).',
  ],
  worked: { head: 'Exam technique', q: 'Can a tetrahedral complex [MA₂B₂] show cis–trans isomerism?',
    steps: [['Angles', 'all positions are 109.5° apart'], ['Arrangements', 'only one possible'], ['Answer', 'no cis–trans isomers']], size: 11 },
  workedH: 1.75,
  qc: 'Which isomer of [Pt(NH₃)₂Cl₂] is the anticancer drug?',
  notes: 'QUICK CHECK ANSWER: the cis isomer (cisplatin).\nSpec 5.3.1 (f). Red ligands mark the identical pair.',
}), '5.3.1 (f) Cis–trans');

// ======================= 13 OPTICAL =======================
reg(D.contentSlide({
  title: 'Optical Isomerism in Complexes',
  subtitle: 'Specification 5.3.1 (f)',
  tag: '5.3.1 (f)', caption: '[Ni(en)₃]²⁺: the two forms are non-superimposable mirror images (each coloured arc = one en ligand)',
  draw: (s, p) => {
    enComplex(s, 1.85, 3.0, 0.85, false); enComplex(s, 4.85, 3.0, 0.85, true);
    line(s, 3.35, 1.8, 3.35, 4.3, C.grey, 1.25, { dash: 'dash' });
    label(s, 2.85, 4.35, 1.0, 'mirror', { size: 9.5, h: 0.24, color: C.grey });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['Also: **cis**-[Co(en)₂Cl₂]⁺ is optically active;', 'the **trans** isomer has a plane of symmetry, so it is not.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**Optical isomers:** non-superimposable **mirror images**.',
    'Shown by octahedral complexes with **three bidentate** ligands, e.g. [Ni(en)₃]²⁺.',
    'Also by **cis**-[M(en)₂X₂] complexes.',
    'The isomers rotate plane-polarised light in **opposite** directions.',
  ],
  worked: { head: 'Exam technique', q: 'How do you draw the optical isomers of [Ni(en)₃]²⁺?',
    steps: [['Draw', 'octahedron with 3 en across cis positions'], ['Mirror', 'draw its reflection'], ['Answer', 'show they cannot be superimposed']], size: 11 },
  workedH: 1.75,
  qc: 'Explain why trans-[Co(en)₂Cl₂]⁺ is not optically active.',
  notes: 'QUICK CHECK ANSWER: it has a plane of symmetry, so its mirror image is superimposable.\nSpec 5.3.1 (f). Schematic: arcs drawn between cis positions of the octahedron; the right-hand drawing is the reflection of the left.',
}), '5.3.1 (f) Optical');

// ======================= 14 CISPLATIN =======================
reg(D.contentSlide({
  title: 'Cisplatin: an Anticancer Drug',
  subtitle: 'Specification 5.3.1 (f)',
  tag: '5.3.1 (f)', caption: 'cis-[Pt(NH₃)₂Cl₂]: square planar, Pt(II)',
  draw: (s, p) => {
    shape(s, 3.35, 2.55, 0.8, 'square planar', 'Pt', ['Cl', 'NH₃', 'Cl', 'NH₃'], { hi: [0, 2] });
    [['1', 'Cl⁻ ligands replaced by water inside cells'], ['2', 'Pt binds to **N atoms of guanine** in DNA'], ['3', 'DNA strands cannot separate: **replication stopped**'], ['4', 'Cancer cells cannot divide; they die']].forEach(([n, t], i) => {
      const y = 3.75 + i * 0.45; box(s, 0.85, y, 0.35, 0.35, C.blue, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 });
      label(s, 0.85, y, 0.35, `**${n}**`, { size: 10, h: 0.35, color: C.white }); label(s, 1.3, y, 4.8, t, { size: 10.5, h: 0.35, align: 'left' });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Cisplatin** is the **cis** isomer of [Pt(NH₃)₂Cl₂].',
    'It binds to **DNA**, preventing **cell division** in cancer cells.',
    'Only the **cis** isomer can bind to two neighbouring sites on DNA.',
    '**Side effects:** it also damages healthy cells (e.g. hair loss, kidney damage).',
  ],
  worked: { head: 'Exam technique', q: 'Why are low doses of cisplatin used?',
    steps: [['Action', 'also affects healthy dividing cells'], ['Risk', 'serious side effects'], ['Answer', 'dose minimised and monitored']], size: 11 },
  workedH: 1.75,
  qc: 'Why is transplatin not effective as an anticancer drug?',
  notes: 'QUICK CHECK ANSWER: the trans arrangement cannot bind to two adjacent guanine bases on DNA.\nSpec 5.3.1 (f).',
}), '5.3.1 (f) Cisplatin');

// ======================= 15 PRACTICE: COMPLEXES =======================
{
  const s = D.contentHeader('Practice: Complex Ions and Isomers', 'Specification 5.3.1 (d)–(f) • count dative bonds; balance charges', { tag: '5.3.1 (e)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'For [Fe(C₂O₄)₃]³⁻: give the oxidation number of Fe, the coordination number, the shape and the type of isomerism.',
    [['Ox. no.', `Fe + 3(−2) = −3 → ${sgn(CX['[Fe(C₂O₄)₃]³⁻'].ox)}`], ['Coord. no.', `3 × 2 = ${CX['[Fe(C₂O₄)₃]³⁻'].cn}`], ['Shape', 'octahedral, 90°'], ['Answer', 'three bidentate ligands: optical isomers']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Define the terms ligand and coordination number.',
    '**2** Give the oxidation number, coordination number and shape of [Cr(OH)₆]³⁻.',
    '**3** Draw the cis and trans isomers of [Co(NH₃)₄Cl₂]⁺.',
    '**4** Explain how cisplatin acts as an anticancer drug.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Name a ligand that is **bidentate**.');
  D.notes(s, `YOUR TURN ANSWERS: 1) A molecule or ion that donates a lone pair to a metal ion (dative bond); the number of dative bonds to the central metal ion. 2) ${sgn(CX['[Cr(OH)₆]³⁻'].ox)}; ${CX['[Cr(OH)₆]³⁻'].cn}; octahedral. 3) Cis: Cl at 90°; trans: Cl at 180° (see slide 12). 4) Binds to DNA (guanine N), stopping replication and cell division.\nQUICK CHECK: ethane-1,2-diamine (en) or ethanedioate (C₂O₄²⁻).`);
  reg(s, 'Practice: complexes');
}

// ======================= 16 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 5.3.1 (d)–(f) • complexes and isomerism', [
  { q: 'Define the terms ligand and coordination number.', marks: 2, ms: 'Donates a lone pair to a metal ion forming a dative bond (1); number of dative bonds to the metal ion (1).' },
  { q: 'State the shape and bond angle of [CuCl₄]²⁻.', marks: 2, ms: 'Tetrahedral (1); 109.5° (1).' },
  { q: 'State the type of stereoisomerism shown by [Ni(en)₃]²⁺ and explain.', marks: 2, ms: 'Optical (1); non-superimposable mirror images (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 17 LIGAND SUBSTITUTION =======================
reg(D.contentSlide({
  title: 'Ligand Substitution',
  subtitle: 'Specification 5.3.1 (g)',
  tag: '5.3.1 (g)', caption: 'one ligand replaced by another: the colour (and sometimes the shape) changes',
  draw: (s, p) => {
    [[['[Cu(H₂O)₆]²⁺', '[Cu(NH₃)₄(H₂O)₂]²⁺'], 'excess NH₃(aq)', 'octahedral → octahedral'], [['[Cu(H₂O)₆]²⁺', '[CuCl₄]²⁻'], 'conc. HCl', 'octahedral → tetrahedral'], [['[Cr(H₂O)₆]³⁺', '[Cr(NH₃)₆]³⁺'], 'excess NH₃(aq)', 'octahedral → octahedral']].forEach(([[a, b], reag, sh], i) => {
      const y = 1.65 + i * 1.3;
      swatch(s, 0.85, y, a, { w: 0.5, h: 0.5, noText: true }); label(s, 0.85, y + 0.52, 1.6, a, { size: 8.5, h: 0.24, align: 'left' });
      line(s, 2.4, y + 0.25, 3.7, y + 0.25, C.ink, 1.5, { head: true }); label(s, 2.3, y - 0.05, 1.5, reag, { size: 9, h: 0.24 }); label(s, 2.3, y + 0.32, 1.5, sh, { size: 8, h: 0.22, color: C.grey });
      swatch(s, 3.9, y, b, { w: 0.5, h: 0.5, noText: true }); label(s, 3.9, y + 0.52, 2.3, b, { size: 8.5, h: 0.24, align: 'left' });
      label(s, 4.5, y + 0.05, 1.6, `${COL[a][1]} → ${COL[b][1]}`, { size: 8.5, h: 0.4, align: 'left', color: C.grey });
    });
  },
  head: 'Key ideas',
  lines: [
    `**Cu²⁺ + NH₃:** ${EQ['Cu NH3']}.`,
    `**Cu²⁺ + Cl⁻:** ${EQ['Cu Cl']}.`,
    `**Cr³⁺ + NH₃:** ${EQ['Cr NH3']}.`,
    'NH₃ and H₂O are similar in size: coordination number stays **6**. Cl⁻ is larger: **4**.',
  ],
  worked: { head: 'Exam technique', q: 'Describe what you see when conc. HCl is added to CuSO₄(aq).',
    steps: [['Start', 'pale blue solution'], ['Change', '[CuCl₄]²⁻ forms'], ['Answer', 'turns yellow (green when partly converted)']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the Cu²⁺/Cl⁻ reaction reversible on adding water?',
  notes: `QUICK CHECK ANSWER: it is an equilibrium; adding water increases [H₂O] and shifts it back to [Cu(H₂O)₆]²⁺ (blue).\nSpec 5.3.1 (g). Equations balanced by eq() (complex brackets ignored in atom counts; charges checked). Colour swatches approximate.`,
}), '5.3.1 (g) Ligand substitution');

// ======================= 18 HAEMOGLOBIN =======================
reg(D.contentSlide({
  title: 'Haemoglobin, Oxygen and Carbon Monoxide',
  subtitle: 'Specification 5.3.1 (g)',
  tag: '5.3.1 (g)', caption: 'Fe²⁺ in haem: four N atoms from the haem ring, one from the protein, one O₂ (or CO) site',
  draw: (s, p) => {
    shape(s, 2.0, 2.9, 0.8, 'octahedral', 'Fe²⁺', ['O₂', 'N (protein)', 'N', 'N', 'N', 'N'], { hi: [0], ls: 9 });
    shape(s, 4.75, 2.9, 0.8, 'octahedral', 'Fe²⁺', ['CO', 'N (protein)', 'N', 'N', 'N', 'N'], { hi: [0], ls: 9 });
    label(s, 1.2, 4.1, 1.6, '**oxyhaemoglobin**', { size: 10, h: 0.26 });
    label(s, 3.95, 4.1, 1.6, '**carboxyhaemoglobin**', { size: 10, h: 0.26 });
    cream(s, 0.85, 4.55, 5.3, 1.1, ['O₂ binds **reversibly** (picked up in lungs, released in tissues).', 'CO binds **much more strongly**: substitution is not easily reversed.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Haemoglobin contains **Fe²⁺** complexes (haem groups): coordination number **6**.',
    '**O₂** binds to Fe²⁺ as a ligand: transported in the blood.',
    '**CO** replaces O₂ by **ligand substitution** and binds more strongly.',
    'Less O₂ can be carried: **carbon monoxide poisoning**.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why carbon monoxide is toxic.',
    steps: [['Ligand', 'CO substitutes for O₂ on Fe²⁺'], ['Strength', 'binds more strongly; hard to reverse'], ['Answer', 'haemoglobin cannot carry O₂ to cells']], size: 11 },
  workedH: 1.75,
  qc: 'Name the type of reaction when CO replaces O₂ in haemoglobin.',
  notes: 'QUICK CHECK ANSWER: ligand substitution.\nSpec 5.3.1 (g). Schematic octahedral representation of the haem iron site.',
}), '5.3.1 (g) Haemoglobin');

// ======================= 19 PRECIPITATION =======================
const PPT = [['Cu²⁺', 'Cu(OH)₂', 'no change', 'deep blue solution', 'Cu OH'], ['Fe²⁺', 'Fe(OH)₂', 'no change*', 'no change*', 'Fe2 OH'], ['Fe³⁺', 'Fe(OH)₃', 'no change', 'no change', 'Fe3 OH'], ['Mn²⁺', 'Mn(OH)₂', 'no change*', 'no change*', 'Mn OH'], ['Cr³⁺', 'Cr(OH)₃', 'dark green solution', 'purple solution', 'Cr OH']];
reg(D.contentSlide({
  title: 'Precipitation Reactions',
  subtitle: 'Specification 5.3.1 (h)',
  tag: '5.3.1 (h)', caption: 'NaOH(aq) or NH₃(aq) added dropwise, then in excess (*darkens on standing in air)',
  draw: (s, p) => {
    PPT.forEach(([ionS, ppt, xsOH, xsNH3], i) => {
      const y = 1.65 + i * 0.66;
      label(s, 0.85, y, 0.6, `**${ionS}**`, { size: 11, h: 0.4, align: 'left' });
      swatch(s, 1.45, y + 0.03, ppt, { tw: 1.45, size: 8.5 });
      label(s, 3.3, y, 1.4, xsOH, { size: 8.5, h: 0.4 }); label(s, 4.75, y, 1.4, xsNH3, { size: 8.5, h: 0.4 });
    });
    label(s, 1.45, 1.35, 1.8, '**precipitate**', { size: 9.5, h: 0.24, align: 'left' });
    label(s, 3.3, 1.35, 1.4, '**excess NaOH**', { size: 9.5, h: 0.24 }); label(s, 4.75, 1.35, 1.4, '**excess NH₃**', { size: 9.5, h: 0.24 });
    cream(s, 0.85, 5.0, 5.3, 0.65, [`e.g. ${EQ['Fe3 OH']}`], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'OH⁻ (from NaOH or NH₃) forms **metal hydroxide precipitates**.',
    'Fe(OH)₂ (green) and Mn(OH)₂ (pale brown) **darken** as air oxidises them.',
    `Excess NaOH: Cr(OH)₃ dissolves → [Cr(OH)₆]³⁻ (dark green).`,
    'Excess NH₃: Cu(OH)₂ → deep blue [Cu(NH₃)₄(H₂O)₂]²⁺; Cr(OH)₃ → purple [Cr(NH₃)₆]³⁺.',
  ],
  worked: { head: 'Exam technique', q: 'Write equations for Cr³⁺ with NaOH(aq), dropwise then excess.',
    steps: [['Dropwise', EQ['Cr OH']], ['Excess', EQ['Cr excess OH']], ['Observe', 'grey-green ppt → dark green solution']], size: 10.5 },
  workedH: 1.75,
  qc: 'How could you distinguish Fe²⁺(aq) from Fe³⁺(aq) using NaOH(aq)?',
  notes: `QUICK CHECK ANSWER: Fe²⁺ gives a green precipitate (darkening to orange-brown on standing); Fe³⁺ gives an orange-brown precipitate.\nSpec 5.3.1 (h). All equations balanced by eq(): ${['Cu OH', 'Fe2 OH', 'Mn OH', 'Cu excess NH3', 'Cr excess NH3'].map(k => EQ[k]).join('; ')}.`,
}), '5.3.1 (h) Precipitation');

// ======================= 20 REDOX =======================
reg(D.contentSlide({
  title: 'Redox Reactions of Transition Metal Ions',
  subtitle: 'Specification 5.3.1 (i)',
  tag: '5.3.1 (i)', caption: 'chromium: four colours from three oxidation states',
  draw: (s, p) => {
    [['Cr₂O₇²⁻', '+6', 0.85], ['Cr³⁺', '+3', 2.2], ['Cr²⁺', '+2', 3.55], ['CrO₄²⁻', '+6', 4.9]].forEach(([k, ox, x]) => { swatch(s, x, 1.65, k, { w: 0.6, h: 0.6, noText: true }); label(s, x - 0.2, 2.3, 1.0, `**${k}**`, { size: 10, h: 0.24 }); label(s, x - 0.2, 2.55, 1.0, `${ox} • ${COL[k][1]}`, { size: 8.5, h: 0.22, color: C.grey }); });
    table(s, 0.85, 3.0, 5.3, [2.0, 3.3], ['Change', 'Reagent'], [['Cr₂O₇²⁻ → Cr³⁺', 'Zn and acid'], ['Cr³⁺ → Cr²⁺', 'excess Zn and acid (no air)'], ['Cr³⁺ → CrO₄²⁻', 'H₂O₂ in alkali, warm'], ['Fe²⁺ → Fe³⁺', 'MnO₄⁻/H⁺ (purple → colourless)'], ['Fe³⁺ → Fe²⁺', 'I⁻ (I₂ formed: brown)'], ['Cu²⁺ → CuI + I₂', 'I⁻ (white ppt in brown solution)']], { size: 9.5, rowH: 0.36 });
  },
  head: 'Key ideas',
  lines: [
    `Dichromate reduced: ${EQ['Cr2O7 Zn']}.`,
    `Cr³⁺ oxidised in alkali: ${EQ['Cr3 H2O2']}.`,
    `Copper(I) **disproportionates**: ${EQ['Cu2O']}.`,
    `Fe²⁺/Fe³⁺: ${EQ['MnO4 Fe']}.`,
  ],
  worked: { head: 'Exam technique', q: 'What is disproportionation? Use Cu⁺ as the example.',
    steps: [['Definition', 'the same element is both oxidised and reduced'], ['Cu', '+1 → 0 and +1 → +2'], ['Answer', 'Cu₂O + 2H⁺ → Cu + Cu²⁺ + H₂O']], size: 11 },
  workedH: 1.75,
  qc: 'Why must air be excluded when reducing Cr³⁺ to Cr²⁺?',
  notes: `QUICK CHECK ANSWER: O₂ in air oxidises Cr²⁺ (blue) back to Cr³⁺ (green).\nSpec 5.3.1 (i). All equations balanced for atoms and charge by eq(): ${EQ['Cr3 Zn']}; ${EQ['Cu I']}; ${EQ['Fe3 I']}.`,
}), '5.3.1 (i) Redox');

// ======================= 21 PRACTICE: REACTIONS =======================
{
  const s = D.contentHeader('Practice: Reactions of Transition Metal Ions', 'Specification 5.3.1 (g)–(i) • observations + equations', { tag: '5.3.1 (h)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe what you see when NH₃(aq) is added dropwise, then in excess, to CuSO₄(aq). Give equations.',
    [['Dropwise', 'blue precipitate'], ['Equation', EQ['Cu OH']], ['Excess', 'dissolves: deep blue solution'], ['Equation', EQ['Cu excess NH3']]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Describe the observations when NaOH(aq) is added to FeSO₄(aq) and the mixture left to stand.',
    '**2** Write the equation for [Cr(H₂O)₆]³⁺ reacting with excess NH₃.',
    '**3** Describe how to convert Cr₂O₇²⁻ into Cr²⁺, with colour changes.',
    '**4** Explain why carbon monoxide is toxic.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which hydroxide precipitates **dissolve in excess NaOH**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) Green precipitate of Fe(OH)₂, turning orange-brown at the surface as air oxidises it to Fe(OH)₃. 2) ${EQ['Cr NH3']}. 3) Zn and acid: orange → green (Cr³⁺) → blue (Cr²⁺), air excluded. 4) CO replaces O₂ on Fe²⁺ in haemoglobin by ligand substitution and binds more strongly, so less O₂ is transported.\nQUICK CHECK: Cr(OH)₃ (forms [Cr(OH)₆]³⁻); of the ions here, only chromium(III).`);
  reg(s, 'Practice: reactions');
}

// ======================= 22 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 5.3.1 (g)–(i) • reactions', [
  { q: 'Write the equation for [Cu(H₂O)₆]²⁺ reacting with excess ammonia and state the colour change.', marks: 2, ms: `${EQ['Cu NH3']} (1); pale blue → deep blue (1).` },
  { q: 'Describe what you see when NaOH(aq) is added to Fe²⁺(aq) and the mixture is left in air.', marks: 2, ms: 'Green precipitate (1); turns orange-brown on standing (1).' },
  { q: 'Write the equation for Cr(OH)₃ dissolving in excess NaOH(aq).', marks: 1, ms: `${EQ['Cr excess OH']} (1).` },
  { q: 'Explain why carbon monoxide is toxic.', marks: 1, ms: 'CO binds to Fe²⁺ in haemoglobin more strongly than O₂, reducing O₂ transport (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 23 KEY WORDS =======================
reg(D.keyWords([
  ['Transition element', 'Forms an ion with an incomplete d sub-shell.'],
  ['Cr and Cu', '3d⁵4s¹ and 3d¹⁰4s¹.'],
  ['4s first', 'Lost before 3d when ions form.'],
  ['Ligand', 'Donates a lone pair: dative bond.'],
  ['Complex ion', 'Metal ion surrounded by ligands.'],
  ['Coordination number', 'Number of dative bonds to the metal.'],
  ['Monodentate / bidentate', 'One / two dative bonds per ligand.'],
  ['Octahedral', '6 ligands, 90°.'],
  ['Tetrahedral', '4 ligands, 109.5°.'],
  ['Square planar', '4 ligands, 90° (e.g. Pt).'],
  ['Cis / trans', 'Identical ligands at 90° / 180°.'],
  ['Optical isomers', 'Non-superimposable mirror images.'],
  ['Cisplatin', 'Binds DNA; stops cell division.'],
  ['Ligand substitution', 'One ligand replaced by another.'],
  ['Precipitation', 'Metal hydroxide forms with OH⁻.'],
  ['Disproportionation', 'Same element oxidised and reduced.'],
], { notes: 'Cover-and-recall. Every observation: colour of the species before and after.' }), 'Summary: key words');

// ======================= 24 FULL QUESTION =======================
reg(D.fullQuestion('Copper is a transition element. Aqueous copper(II) sulfate contains [Cu(H₂O)₆]²⁺ ions.', [
  { l: 'a', q: 'Write the electron configurations of a Cu atom and a Cu²⁺ ion.', marks: 2, ms: `Cu ${cfg(atom('Cu'))} (1); Cu²⁺ ${cfg(ion('Cu', 2))} (1).` },
  { l: 'b', q: 'Concentrated HCl is added to CuSO₄(aq). Write the equation, give the colour change and state the change in shape and coordination number.', marks: 3, ms: `${EQ['Cu Cl']} (1); blue → yellow (1); octahedral, 6 → tetrahedral, 4 (1).` },
  { l: 'c', q: 'Describe what you see when NaOH(aq) is added to CuSO₄(aq) and write the ionic equation.', marks: 2, ms: `Blue precipitate (1); ${EQ['Cu OH']} (1).` },
  { l: 'd', q: 'Write an equation for the reaction of [Cu(H₂O)₆]²⁺ with excess ammonia and state the colour of the product.', marks: 2, ms: `${EQ['Cu NH3']} (1); deep blue (1).` },
  { l: 'e', q: 'Copper(I) oxide reacts with dilute H₂SO₄: Cu₂O + 2H⁺ → Cu + Cu²⁺ + H₂O. Name this type of reaction and explain using oxidation numbers.', marks: 2, ms: 'Disproportionation (1); Cu +1 reduced to 0 and oxidised to +2 (1).' },
  { l: 'f', q: 'Explain why copper is a transition element but zinc is not.', marks: 2, ms: 'Cu²⁺ has an incomplete d sub-shell (3d⁹) (1); Zn²⁺ is 3d¹⁰ (full) and Zn forms no other ion (1).' },
], 13, { subtitle: 'Specification 5.3.1 (a)–(i) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 25–26 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the electron configurations of Cr and Cr³⁺.', marks: 2, ms: `Cr ${cfg(atom('Cr'))} (1); Cr³⁺ ${cfg(ion('Cr', 3))} (1).` },
  { n: '2', q: 'Give the oxidation number and coordination number of the metal in [Co(en)₂Cl₂]⁺.', marks: 2, ms: `${sgn(CX['[Co(en)₂Cl₂]⁺'].ox)} (1); ${CX['[Co(en)₂Cl₂]⁺'].cn} (1).` },
  { n: '3', q: 'Draw the two stereoisomers of [Pt(NH₃)₂Cl₂], name the type of isomerism and identify the anticancer drug.', marks: 3, ms: 'Square planar cis (Cl at 90°) and trans (Cl at 180°) drawn (1); cis–trans isomerism (1); cis isomer = cisplatin (1).' },
  { n: '4', q: 'Describe what you see when NaOH(aq) is added dropwise and then in excess to Cr³⁺(aq). Write two equations.', marks: 4, ms: `Grey-green precipitate (1); dissolves to dark green solution (1); ${EQ['Cr OH']} (1); ${EQ['Cr excess OH']} (1).` },
  { n: '5', q: '**Extended response.** Describe the reactions of [Cu(H₂O)₆]²⁺ with (i) ammonia, dropwise and in excess, and (ii) concentrated hydrochloric acid. Include observations, equations, shapes and coordination numbers.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Dropwise NH₃: blue precipitate Cu(OH)₂ (acts as a base: OH⁻ forms).',
    `Excess NH₃: precipitate dissolves, deep blue solution: ${EQ['Cu excess NH3']}.`,
    `Or overall: ${EQ['Cu NH3']}; still octahedral, coordination number 6.`,
    `Conc. HCl: ${EQ['Cu Cl']}.`,
    'Blue → yellow (green when mixed); octahedral (6) → tetrahedral (4), because Cl⁻ is larger.',
    'Ligand substitution in both cases; the Cl⁻ reaction is reversible on dilution.',
  ], 'Level 3 answers give both reactions with correct observations, equations, shapes and coordination numbers.');
}
D.homework('Answer every question. Give colours of the species before and after.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_5.3.1_TransitionElements.pptx')).then(() => { console.log(SLIDES.join('\n')); });
