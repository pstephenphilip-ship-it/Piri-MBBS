// build_T9.js — Edexcel GCSE Chemistry 1CH0 Topic 9 Separate chemistry 2 (one deck, both tiers; all chemistry-only)
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_T9.js
// Structure copied from build_T5.js / build_T8.js. edx_chem_template.js is NOT edited: the equation checker and
// glassware helpers are spliced in from build_T3.js; T9 helpers (displayed formulae, flame, spectra, calorimeter) below.
'use strict';
const path = require('path');
const assert = require('assert');
const T = require('./edx_chem_template');
const { calc, sf, C } = T;

const DECK = {
  topic: 9,
  title: 'Separate chemistry 2',
  shortTitle: 'T9',
  subtitle: 'Ion tests, instrumental analysis, organic chemistry, polymers, nanoparticles and materials',
  specRange: '9.1C–9.31C',
  pOnly: [],
  paper: 'Paper 2',
  keywords: ['Ion tests', 'Flame photometry', 'Polymers', 'Alcohols', 'Carboxylic acids', 'Nanoparticles'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, fnLine, px, py, SH } = D;
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const CO = { p: true };

// ======================= EQUATIONS: atom AND charge balance asserted; display text generated from the same data =======================
function parseFormula(f) {
  let charge = 0;
  if (f === 'e-') return { atoms: {}, charge: -1 };
  const m = f.match(/^(.*)\^(\d?)([+-])$/);
  let body = f;
  if (m) { body = m[1]; charge = (m[3] === '+' ? 1 : -1) * (m[2] ? +m[2] : 1); }
  const stack = [{}];
  const tokens = body.match(/([A-Z][a-z]?|\(|\)|\d+)/g) || [];
  let lastAdded = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '(') { stack.push({}); lastAdded = null; }
    else if (t === ')') {
      const grp = stack.pop(); let n = 1;
      if (tokens[i + 1] && /^\d+$/.test(tokens[i + 1])) n = +tokens[++i];
      for (const [k, v] of Object.entries(grp)) stack[stack.length - 1][k] = (stack[stack.length - 1][k] || 0) + v * n;
      lastAdded = null;
    } else if (/^\d+$/.test(t)) { stack[stack.length - 1][lastAdded] += +t - 1; }
    else { stack[stack.length - 1][t] = (stack[stack.length - 1][t] || 0) + 1; lastAdded = t; }
  }
  return { atoms: stack[0], charge };
}
// handles hydrates written 'CuSO4.5H2O'
function parseF(f) {
  if (f === 'e-') return parseFormula(f);
  const tot = { atoms: {}, charge: 0 };
  f.split('.').forEach((p, i) => {
    let n = 1; const mm = p.match(/^(\d+)(.*)$/);
    if (i > 0 && mm) { n = +mm[1]; p = mm[2]; }
    const r = parseFormula(p); tot.charge += n * r.charge;
    for (const [k, v] of Object.entries(r.atoms)) tot.atoms[k] = (tot.atoms[k] || 0) + n * v;
  });
  return tot;
}
function side(terms) {
  const tot = { atoms: {}, charge: 0 };
  terms.forEach(([n, f]) => { const p = parseF(f); tot.charge += n * p.charge; for (const [k, v] of Object.entries(p.atoms)) tot.atoms[k] = (tot.atoms[k] || 0) + n * v; });
  return tot;
}
const SUBD = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const SUPD = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' };
function fmtF(f) {
  if (f === 'e-') return 'e⁻';
  let body = f, ch = '';
  const m = f.match(/^(.*)\^(\d?[+-])$/);
  if (m) { body = m[1]; ch = m[2].split('').map(c => SUPD[c]).join(''); }
  return body.split('.').map((p, i) => {
    let lead = '';
    if (i > 0) { const mm = p.match(/^(\d+)(.*)$/); if (mm) { lead = mm[1]; p = mm[2]; } }
    return lead + p.replace(/([A-Za-z)])(\d+)/g, (_, a, d) => a + d.split('').map(c => SUBD[c]).join(''));
  }).join('·') + ch;
}
const termStr = ([n, f, st]) => (n === 1 ? '' : n) + fmtF(f) + (st ? `(${st})` : '');
const EQ = {}, EQLIST = [];
// eq(key, lhs, rhs, o): terms [coefficient, formula, state]. Asserts atoms and charge; returns the display string.
function eq(key, lhs, rhs, o = {}) {
  const a = side(lhs), b = side(rhs);
  const norm = x => Object.keys(x.atoms).filter(k => x.atoms[k]).sort().map(k => [k, x.atoms[k]]);
  assert.deepStrictEqual(norm(a), norm(b), `atoms not balanced: ${key}`);
  assert.strictEqual(a.charge, b.charge, `charge not balanced: ${key}`);
  if (!o.noStates) [...lhs, ...rhs].forEach(t => assert(t[1] === 'e-' || t[2], `state symbol missing in ${key}: ${t[1]}`));
  const str = lhs.map(termStr).join(' + ') + (o.rev ? ' ⇌ ' : ' → ') + rhs.map(termStr).join(' + ');
  assert(!EQ[key], 'duplicate key ' + key);
  EQ[key] = str; EQ[key + '_d'] = { lhs, rhs, a, b }; EQLIST.push(`${key}: ${str}`);
  return str;
}
// charge total of one side, as text (for the "check" steps)
const qStr = q => q === 0 ? '0' : (q > 0 ? '+' + q : '−' + Math.abs(q));
// parser and formatter self-tests
assert.deepStrictEqual(parseF('CuSO4.5H2O').atoms, { Cu: 1, S: 1, O: 9, H: 10 });
assert.strictEqual(fmtF('SO4^2-'), 'SO₄²⁻');
assert.strictEqual(fmtF('Ca(OH)2'), 'Ca(OH)₂');
assert.strictEqual(fmtF('CuSO4.5H2O'), 'CuSO₄·5H₂O');
assert.throws(() => eq('test unbalanced', [[1, 'Mg', 's'], [1, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]));
assert.throws(() => eq('test charge', [[1, 'Cl^-', 'aq']], [[1, 'Cl2', 'g']], { noStates: true }));



// --- Topic 9 equations ---
eq('Cu ppt', [[1, 'Cu^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Cu(OH)2', 's']]);
eq('Fe2 ppt', [[1, 'Fe^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Fe(OH)2', 's']]);
eq('Fe3 ppt', [[1, 'Fe^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Fe(OH)3', 's']]);
eq('Al ppt', [[1, 'Al^3+', 'aq'], [3, 'OH^-', 'aq']], [[1, 'Al(OH)3', 's']]);
eq('Ca ppt', [[1, 'Ca^2+', 'aq'], [2, 'OH^-', 'aq']], [[1, 'Ca(OH)2', 's']]);
eq('NH4 test', [[1, 'NH4^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'NH3', 'g'], [1, 'H2O', 'l']]);
eq('AgCl', [[1, 'Ag^+', 'aq'], [1, 'Cl^-', 'aq']], [[1, 'AgCl', 's']]);
eq('AgBr', [[1, 'Ag^+', 'aq'], [1, 'Br^-', 'aq']], [[1, 'AgBr', 's']]);
eq('AgI', [[1, 'Ag^+', 'aq'], [1, 'I^-', 'aq']], [[1, 'AgI', 's']]);
eq('BaSO4', [[1, 'Ba^2+', 'aq'], [1, 'SO4^2-', 'aq']], [[1, 'BaSO4', 's']]);
eq('CO3 acid', [[1, 'CO3^2-', 's'], [2, 'H^+', 'aq']], [[1, 'CO2', 'g'], [1, 'H2O', 'l']]);
eq('ethene Br2', [[1, 'C2H4', 'g'], [1, 'Br2', 'aq']], [[1, 'C2H4Br2', 'l']]);
eq('ethene burn', [[1, 'C2H4', 'g'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('propane burn', [[1, 'C3H8', 'g'], [5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('ferment', [[1, 'C6H12O6', 'aq']], [[2, 'C2H5OH', 'aq'], [2, 'CO2', 'g']]);
eq('ethanol burn', [[1, 'C2H5OH', 'l'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'l']]);
eq('propanol burn', [[2, 'C3H7OH', 'l'], [9, 'O2', 'g']], [[6, 'CO2', 'g'], [8, 'H2O', 'l']]);
eq('ethanol ox', [[1, 'C2H5OH', 'l'], [1, 'O2', 'g']], [[1, 'CH3COOH', 'aq'], [1, 'H2O', 'l']]);
eq('acid carbonate', [[2, 'CH3COOH', 'aq'], [1, 'Na2CO3', 's']], [[2, 'CH3COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('acid Mg', [[2, 'CH3COOH', 'aq'], [1, 'Mg', 's']], [[1, '(CH3COO)2Mg', 'aq'], [1, 'H2', 'g']]);
eq('acid ionise', [[1, 'CH3COOH', 'aq']], [[1, 'CH3COO^-', 'aq'], [1, 'H^+', 'aq']], { rev: true });

// ======================= DATA (asserted) =======================
const FLAME = [['Li⁺', 'red (crimson)', 'D7263D'], ['Na⁺', 'yellow', 'F2C200'], ['K⁺', 'lilac', 'B57EDC'], ['Ca²⁺', 'orange-red', 'E8622C'], ['Cu²⁺', 'blue-green', '1FA39A']];
const PPT = [['Al³⁺', 'white; dissolves in excess', ['F4F4F4', '9AA3B0'], 'Al ppt'], ['Ca²⁺', 'white; does not dissolve', ['F4F4F4', '9AA3B0'], 'Ca ppt'], ['Cu²⁺', 'blue', ['5BA4E6', '1F5F99'], 'Cu ppt'], ['Fe²⁺', 'green', ['7DB86A', '3E7F2E'], 'Fe2 ppt'], ['Fe³⁺', 'orange-brown', ['C8743A', '8A4A1A'], 'Fe3 ppt']];
const HAL = [['Cl⁻', 'white', ['F4F4F4', '9AA3B0']], ['Br⁻', 'cream', ['F2E6C0', 'B8A060']], ['I⁻', 'yellow', ['F5E050', 'B8A010']]];
// flame photometry calibration (illustrative): intensity = 12.5 × conc (mg/dm³)
const CAL = [0, 2, 4, 6, 8].map(c => [c, 12.5 * c]);
calc('unknown Li conc from intensity 62.5', 62.5 / 12.5, 5.0, 1e-12);
// alkanes, alkenes, alcohols, acids
const ALKANES = [['methane', 'CH4'], ['ethane', 'C2H6'], ['propane', 'C3H8'], ['butane', 'C4H10']];
const ALKENES = [['ethene', 'C2H4'], ['propene', 'C3H6'], ['butene', 'C4H8']];
const ALCOHOLS = [['methanol', 'CH3OH'], ['ethanol', 'C2H5OH'], ['propanol', 'C3H7OH'], ['butanol', 'C4H9OH']];
const ACIDS = [['methanoic acid', 'HCOOH'], ['ethanoic acid', 'CH3COOH'], ['propanoic acid', 'C2H5COOH'], ['butanoic acid', 'C3H7COOH']];
ALKANES.forEach(([, f], i) => { const a = parseF(f).atoms; calc('alkane ' + f, a.H, 2 * a.C + 2); calc('alkane n ' + f, a.C, i + 1); });
ALKENES.forEach(([, f], i) => { const a = parseF(f).atoms; calc('alkene ' + f, a.H, 2 * a.C); calc('alkene n ' + f, a.C, i + 2); });
ALCOHOLS.forEach(([, f], i) => { const a = parseF(f).atoms; calc('alcohol ' + f, a.H, 2 * a.C + 2); calc('alcohol O ' + f, a.O, 1); calc('alcohol n ' + f, a.C, i + 1); });
ACIDS.forEach(([, f], i) => { const a = parseF(f).atoms; calc('acid ' + f, a.H, 2 * a.C); calc('acid O ' + f, a.O, 2); calc('acid n ' + f, a.C, i + 1); });
// CP 9.23C: illustrative temperature rise of 100 g water for 0.50 g alcohol burned, 35% transfer (data-book energies kJ/g)
const ALC = [['ethanol', 2, 29.7], ['propanol', 3, 33.6], ['butanol', 4, 36.1], ['pentanol', 5, 37.7]];
const dT = e => Math.round(0.35 * e * 0.50 * 1000 / (100 * 4.18) * 10) / 10;
const ALCDT = ALC.map(([n, c, e]) => [c, dT(e)]);
assert.deepStrictEqual(ALCDT.map(r => r[1]), [12.4, 14.1, 15.1, 15.8]);
for (let i = 1; i < ALCDT.length; i++) assert(ALCDT[i][1] > ALCDT[i - 1][1]);
calc('ethanol rise per gram', ALCDT[0][1] / 0.50, 24.8, 1e-9);
// nanoparticles: SA:V = 6/L for a cube
calc('SA:V 10 nm cube (per nm)', 6 / 10, 0.6, 1e-12); calc('SA:V 100 nm cube (per nm)', 6 / 100, 0.06, 1e-12);
calc('ratio of SA:V 10 nm vs 100 nm', (6 / 10) / (6 / 100), 10, 1e-9);
calc('100 nm in m', 100e-9, 1e-7, 1e-20);
calc('atoms vs nano (0.1 nm atom, 100 nm particle)', 100 / 0.1, 1000, 1e-9);

// ======================= DECK-SPECIFIC drawing helpers (not in edx_chem_template.js) =======================
function ball(s, cx, cy, r, fill, edge, lw = 0.75) { s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: fill }, line: { color: edge || fill, width: lw } }); }
function oval(s, cx, cy, w, h, fill, edge, o = {}) {
  s.addShape(SH.OVAL, { x: cx - w / 2, y: cy - h / 2, w, h, fill: fill ? { color: fill, transparency: o.tr || 0 } : { type: 'none' },
    line: edge ? { color: edge, width: o.lw || 1, dashType: o.dash } : { type: 'none' } });
}
function poly(s, pts, fill, edge, o = {}) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 0.01, h = Math.max(...ys) - y0 || 0.01;
  s.addShape(SH.CUSTOM_GEOMETRY, { x: x0, y: y0, w, h, points: [...pts.map(([x, y]) => ({ x: x - x0, y: y - y0 })), ...(o.open ? [] : [{ close: true }])],
    fill: fill ? { color: fill, transparency: o.tr || 0 } : { type: 'none' }, line: edge ? { color: edge, width: o.lw || 1, dashType: o.dash } : { type: 'none' } });
}
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
const tcell = (t, i, o = {}) => ({ text: t, options: Object.assign({ fill: { color: i % 2 ? C.white : C.cardBlue } }, o) });
function pbox(s, x, y, w, h, text, fill, edge, o = {}) {
  box(s, x, y, w, h, fill, edge, { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: o.lw || 1.25 });
  label(s, x + 0.06, y, w - 0.12, text, { size: o.size || 11, bold: o.bold, color: o.color || C.text, h, valign: 'middle', align: o.align });
}
// equation box (bold, centred)
function eqn(s, x, y, w, t, o = {}) {
  box(s, x, y, w, o.h || 0.42, o.fill || C.white, o.edge || C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: o.lw || 1 });
  label(s, x + 0.08, y, w - 0.16, t, { size: o.size || 12, h: o.h || 0.42, color: o.color || C.ink, bold: o.bold !== false, align: o.align });
}
function callout(s, x, y, w, t, tx, ty, o = {}) {
  label(s, x, y, w, t, { size: o.size || 10.5, h: o.h || 0.26, align: o.align || 'left', color: o.color || C.text, bold: o.bold, valign: 'middle' });
  const ax = o.align === 'right' ? x + w + 0.03 : x - 0.03, ay = y + (o.h || 0.26) / 2;
  line(s, ax, ay, tx, ty, o.lc || '8A8F99', 0.75);
}
function badge(s, cx, cy, n, col = C.blue, r = 0.2) { ball(s, cx, cy, r, col, C.white, 1.5); label(s, cx - r, cy - r, 2 * r, String(n), { size: 13, bold: true, color: C.white, h: 2 * r }); }
const GLASS = 'EEF5FB', WAT = ['CFE4F7', '5B9BD5'], ACIDC = 'F9E0DA', CUSO4 = ['8EC9F0', '2F7FC1'], CUO = ['3A3A3A', '1A1A1A'], GRAPH = ['4A4F5A', '2A2F3A'], COPPER = ['C8783A', '8A4A1A'];
const PINK = ['F6C6DC', 'C2185B'];
// ions: coloured ball with the symbol written on it
const IONC = {
  'H⁺': ['F6B0A8', 'B7372B'], 'OH⁻': ['A9C8F0', '2F5FA8'], 'Cl⁻': ['B9E0A8', '3E7F2E'], 'Na⁺': ['F7E08A', '9A7A1A'], 'NO₃⁻': ['D7C4EE', '6A3FA0'],
  'SO₄²⁻': ['F5D1A0', 'A86A12'], 'Ag⁺': ['E3E6EA', '6B7385'], 'Cu²⁺': ['8EC9F0', '1F5F99'], 'A⁻': ['D6E9C6', '4E7A35'], 'Ba²⁺': ['F2C9E0', '9A3F6E'],
  'Br⁻': ['E8B48A', '8A4A1A'], 'Pb²⁺': ['C9CDD3', '4A5262'], 'K⁺': ['F7E08A', '9A7A1A'],
};
function ion(s, cx, cy, t, r = 0.17, o = {}) {
  const [f, e] = IONC[t] || ['FFFFFF', '8A8F99'];
  ball(s, cx, cy, r, f, e, 1);
  label(s, cx - r - 0.12, cy - r, 2 * r + 0.24, `**${t}**`, { size: o.size || 10, h: 2 * r, color: C.ink });
}
// spectator: dashed ring round an ion
function ring(s, cx, cy, r) { oval(s, cx, cy, 2 * r + 0.12, 2 * r + 0.12, null, C.red, { dash: 'dash', lw: 1.25 }); }
function water(s, cx, cy, r = 0.1) {
  ball(s, cx - r * 1.05, cy + r * 0.75, r * 0.62, 'FFFFFF', '8A8F99', 0.75); ball(s, cx + r * 1.05, cy + r * 0.75, r * 0.62, 'FFFFFF', '8A8F99', 0.75);
  ball(s, cx, cy, r, 'E06666', '9E2A2A', 0.75);
}
// un-ionised weak-acid molecule "HA"
function molHA(s, cx, cy) {
  ball(s, cx - 0.1, cy, 0.12, 'F6B0A8', 'B7372B', 1); ball(s, cx + 0.12, cy, 0.15, 'D6E9C6', '4E7A35', 1);
  label(s, cx - 0.3, cy - 0.15, 0.6, '**HA**', { size: 10, h: 0.3, color: C.ink });
}
function beaker(s, x, y, w, h, level = 0, liq = WAT[0], o = {}) {
  box(s, x, y, w, h, GLASS, null);
  if (level) box(s, x, y + h - level * h, w, level * h, liq, null);
  if (level) line(s, x, y + h - level * h, x + w, y + h - level * h, o.surface || WAT[1], 1);
  line(s, x, y, x, y + h, C.ink, 1.5); line(s, x + w, y, x + w, y + h, C.ink, 1.5); line(s, x, y + h, x + w, y + h, C.ink, 1.5);
  line(s, x - 0.06, y, x, y, C.ink, 1.5); line(s, x + w, y, x + w + 0.06, y, C.ink, 1.5);
}
function tube(s, x, y, w, h, level = 0, liq = WAT[0], o = {}) {
  const r = w / 2, cx = x + r, yb = y + h - r;
  const arc = (y0, a0, a1, n = 16) => { const p = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(t), y0 + r * Math.sin(t)]); } return p; };
  poly(s, [[x, y], [x + w, y], ...arc(yb, 0, Math.PI)], GLASS, null);
  if (level) { const ly = y + h - level * h; poly(s, [[x, Math.min(ly, yb)], [x + w, Math.min(ly, yb)], ...arc(yb, 0, Math.PI)], liq, null); }
  if (o.ppt) { poly(s, [[x, yb - 0.02], [x + w, yb - 0.02], ...arc(yb, 0, Math.PI)], o.ppt[0], null); for (let i = 0; i < 7; i++) ball(s, x + 0.08 + (w - 0.16) * ((i * 37) % 7) / 6, yb - 0.12 - ((i * 53) % 5) * 0.09, 0.025, o.ppt[0], o.ppt[1], 0.5); }
  line(s, x, y, x, yb, C.ink, 1.5); line(s, x + w, y, x + w, yb, C.ink, 1.5);
  poly(s, arc(yb, 0, Math.PI), null, C.ink, { open: true, lw: 1.5 });
  if (o.lip !== false) { line(s, x - 0.04, y, x, y, C.ink, 1.5); line(s, x + w, y, x + w + 0.04, y, C.ink, 1.5); }
  return { cx, yb };
}
function bubbles(s, pts, r = 0.035) { pts.forEach(([x, y]) => ball(s, x, y, r, 'FFFFFF', WAT[1], 0.6)); }
function conical(s, cx, top, w, h, level = 0, liq = WAT[0]) {
  const nw = Math.min(0.32, w * 0.3), nh = h * 0.3;
  const pts = [[cx - nw / 2, top], [cx - nw / 2, top + nh], [cx - w / 2, top + h], [cx + w / 2, top + h], [cx + nw / 2, top + nh], [cx + nw / 2, top]];
  poly(s, pts, GLASS, null);
  if (level) {
    const ch = h - nh, yl = top + h - level * ch, hw = nw / 2 + (w / 2 - nw / 2) * ((yl - top - nh) / ch);
    poly(s, [[cx - hw, yl], [cx - w / 2, top + h], [cx + w / 2, top + h], [cx + hw, yl]], liq, null);
    line(s, cx - hw, yl, cx + hw, yl, WAT[1], 1);
  }
  poly(s, pts, null, C.ink, { open: true, lw: 1.5 });
}
function funnel(s, cx, top, w, h, o = {}) {
  const sw = 0.1, stem = o.stem || 0.45;
  poly(s, [[cx - w / 2, top], [cx + w / 2, top], [cx + sw / 2, top + h], [cx - sw / 2, top + h]], GLASS, C.ink, { lw: 1.5 });
  box(s, cx - sw / 2, top + h, sw, stem, GLASS, C.ink, { lw: 1.25 });
  poly(s, [[cx - w / 2 + 0.07, top + 0.03], [cx + w / 2 - 0.07, top + 0.03], [cx, top + h + 0.02]], 'FFFFFF', '9AA3B0', { lw: 0.75 });
  if (o.residue) { const rh = h * 0.42, rw = (w / 2 - 0.07) * 0.42; poly(s, [[cx - rw, top + h - rh], [cx + rw, top + h - rh], [cx, top + h]], o.residue[0], o.residue[1], { lw: 0.5 }); }
  if (o.drip) ball(s, cx, top + h + stem + 0.07, 0.035, o.drip, o.drip);
}
function basin(s, cx, y, w, d, liq) {
  const pts = []; for (let i = 0; i <= 24; i++) { const t = Math.PI * i / 24; pts.push([cx + (w / 2) * Math.cos(t), y + d * Math.sin(t)]); }
  poly(s, pts, 'F4F4F4', null);
  if (liq) {
    const pts2 = []; for (let i = 0; i <= 24; i++) { const t = 0.35 + (Math.PI - 0.7) * i / 24; pts2.push([cx + (w / 2) * Math.cos(t), y + d * Math.sin(t)]); }
    poly(s, pts2, liq, null);
  }
  poly(s, pts, null, C.ink, { open: true, lw: 1.5 });
  line(s, cx - w / 2, y, cx + w / 2, y, C.ink, 1.5);
}
function crystal(s, cx, cy, r, col = CUSO4) { poly(s, [[cx - r * 0.3, cy - r], [cx + r, cy - r * 0.45], [cx + r * 0.3, cy + r], [cx - r, cy + r * 0.45]], col[0], col[1], { lw: 0.75 }); }
const UI = ['D7191C', 'E8402A', 'F26B22', 'F7941D', 'FDB813', 'FFDE17', 'C8D82B', '7DC242', '2FA84F', '00A88F', '00A4D6', '0072BC', '2E3192', '5B2C8F', '4B1E6E'];
function phStrip(s, x, y, w, h, o = {}) {
  const cw = w / 15;
  UI.forEach((c, i) => {
    box(s, x + i * cw, y, cw, h, c, 'FFFFFF', { lw: 0.5 });
    label(s, x + i * cw, y, cw, `**${i}**`, { size: o.size || 11, h, color: (i <= 1 || i >= 11) ? C.white : C.ink });
  });
  return cw;
}
function phMeter(s, x, y, w, reading, pxp, py0, py1) {
  box(s, x, y, w, 0.8, 'E8EBF0', '4A5568', { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 });
  box(s, x + 0.12, y + 0.1, w - 0.24, 0.4, '1F2A3A', null);
  label(s, x + 0.12, y + 0.1, w - 0.24, reading, { size: 13, bold: true, color: '7CFC9A', h: 0.4 });
  label(s, x, y + 0.53, w, 'pH meter', { size: 10, h: 0.22, color: C.grey });
  line(s, x + w, y + 0.4, pxp, py0, '4A5568', 1.25);
  box(s, pxp - 0.05, py0, 0.1, py1 - py0, 'D9DEE6', '4A5568', { lw: 1 });
  ball(s, pxp, py1, 0.07, 'F2F2F2', '4A5568', 1);
}
function tripodBunsen(s, cx, y, yb, o = {}) {
  const hw = o.hw || 0.6;
  box(s, cx - hw - 0.05, y, 2 * hw + 0.1, 0.05, '9AA3B0', '5A6275', { lw: 0.75 });
  line(s, cx - hw + 0.05, y + 0.05, cx - hw - 0.05, yb, '5A6275', 2); line(s, cx + hw - 0.05, y + 0.05, cx + hw + 0.05, yb, '5A6275', 2);
  box(s, cx - 0.25, yb - 0.08, 0.5, 0.08, '5A6275', '3A4255');
  const th = Math.max(0.3, (yb - y) * 0.42);
  box(s, cx - 0.06, yb - th, 0.12, th - 0.08, '8C96A8', '5A6275', { lw: 0.75 });
  const fh = Math.min(0.45, yb - th - y - 0.08);
  if (fh > 0.05) {
    s.addShape(SH.ISOSCELES_TRIANGLE, { x: cx - 0.11, y: yb - th - fh, w: 0.22, h: fh, fill: { color: '5B8DEF' }, line: { color: '2F5FBF', width: 0.75 } });
    s.addShape(SH.ISOSCELES_TRIANGLE, { x: cx - 0.05, y: yb - th - fh * 0.6, w: 0.1, h: fh * 0.6, fill: { color: 'BFD4FB' }, line: { type: 'none' } });
  }
}
function balance(s, x, y, reading) {
  box(s, x, y, 1.35, 0.55, 'E8EBF0', '4A5568', { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 });
  box(s, x + 0.1, y + 0.13, 1.15, 0.29, '1F2A3A', null);
  label(s, x + 0.1, y + 0.13, 1.15, reading, { size: 11, bold: true, color: '7CFC9A', h: 0.29 });
  box(s, x + 0.15, y - 0.12, 1.05, 0.11, '9AA3B0', '4A5568', { lw: 0.75 });
}
function spatula(s, x1, y1, x2, y2, powder) {
  line(s, x1, y1, x2, y2, '6B7385', 3);
  oval(s, x2, y2, 0.26, 0.11, 'B8BEC9', '6B7385', { lw: 0.75 });
  if (powder) oval(s, x2, y2 - 0.04, 0.2, 0.08, powder[0], powder[1], { lw: 0.5 });
}
// burette: centre cx, top yTop, tube length len; level = reading (cm³); scale 0 at top
function burette(s, cx, yTop, len, o = {}) {
  const w = o.w || 0.2, y0 = yTop + 0.15, y50 = yTop + len - 0.2, yv = v => y0 + (y50 - y0) * v / 50;
  box(s, cx - w / 2, yTop, w, len, GLASS, null);
  const ly = yv(o.level || 0);
  box(s, cx - w / 2, ly, w, yTop + len - ly, o.liquid || ACIDC, null);
  for (let v = 0; v <= 50; v += 5) {
    const maj = v % 10 === 0;
    line(s, cx - w / 2, yv(v), cx - w / 2 + (maj ? 0.1 : 0.06), yv(v), C.ink, 0.6);
    if (maj && o.numbers) label(s, cx - w / 2 - 0.4, yv(v) - 0.1, 0.36, String(v), { size: 10, h: 0.2, align: 'right', color: C.grey });
  }
  line(s, cx - w / 2, yTop, cx - w / 2, yTop + len, C.ink, 1.25); line(s, cx + w / 2, yTop, cx + w / 2, yTop + len, C.ink, 1.25);
  const yt = yTop + len;
  box(s, cx - 0.05, yt, 0.1, 0.16, o.liquid || ACIDC, C.ink, { lw: 1 });
  box(s, cx - 0.17, yt + 0.04, 0.34, 0.08, '4A5568', '2A2F3A', { lw: 0.75 });
  poly(s, [[cx - 0.05, yt + 0.16], [cx + 0.05, yt + 0.16], [cx + 0.02, yt + 0.38], [cx - 0.02, yt + 0.38]], o.liquid || ACIDC, C.ink, { lw: 1 });
  return { yTap: yt + 0.08, yJet: yt + 0.38, yv };
}
function pipette(s, cx, yTop, len) {
  const sw = 0.07, bulbH = len * 0.28, bulbW = 0.28, yb0 = yTop + len * 0.38, yb1 = yb0 + bulbH;
  box(s, cx - sw / 2, yTop, sw, yb0 - yTop + 0.03, GLASS, C.ink, { lw: 1 });
  oval(s, cx, (yb0 + yb1) / 2, bulbW, bulbH, GLASS, C.ink, { lw: 1.25 });
  poly(s, [[cx - sw / 2, yb1 - 0.03], [cx + sw / 2, yb1 - 0.03], [cx + 0.015, yTop + len], [cx - 0.015, yTop + len]], GLASS, C.ink, { lw: 1 });
  line(s, cx - 0.09, yTop + len * 0.14, cx + 0.09, yTop + len * 0.14, C.red, 1.5);
}
function meniscus(s, x0, x1, yEdge, yBot, yEnd, col) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, x = x0 + (x1 - x0) * t; pts.push([x, yBot - (yBot - yEdge) * Math.pow(2 * t - 1, 2)]); }
  poly(s, [...pts, [x1, yEnd], [x0, yEnd]], col, null);
  poly(s, pts, null, '3A6EA5', { open: true, lw: 1.5 });
}
// titration rig: clamp stand + burette over conical flask on a white tile
function rig(s, x, yBase, o = {}) {
  const bx = x + 1.15, len = o.len || 2.9, yTop = yBase - len - 1.55;
  box(s, x - 0.35, yBase - 0.12, 1.75, 0.12, '5A6275', '4A5262');
  box(s, x - 0.04, yTop - 0.15, 0.08, yBase - yTop + 0.03, '8C96A8', '6B7385');
  box(s, x, yTop + 0.45, bx - x - 0.1, 0.06, '8C96A8', '6B7385');
  box(s, bx - 0.16, yTop + 0.38, 0.32, 0.2, '4A5262', '4A5262', { shape: SH.ROUNDED_RECTANGLE, r: 0.04 });
  const b = burette(s, bx, yTop, len, { level: o.level || 0, numbers: o.numbers });
  box(s, bx - 0.65, yBase - 0.22, 1.3, 0.1, C.white, '9AA3B0', { lw: 1 });
  conical(s, bx, yBase - 0.22 - 1.05, 1.0, 1.05, 0.42, o.flask || PINK[0]);
  return { bx, yTop, len, b };
}
// d.c. supply box with − (left) and + (right) terminals; returns terminal points
function dcSupply(s, cx, cy, w = 1.6) {
  box(s, cx - w / 2, cy - 0.3, w, 0.6, 'E8EBF0', '4A5568', { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 });
  label(s, cx - w / 2, cy - 0.3, w, 'd.c. supply', { size: 10.5, bold: true, h: 0.6 });
  const tl = [cx - w / 2 - 0.12, cy], tr = [cx + w / 2 + 0.12, cy];
  ball(s, tl[0], tl[1], 0.1, '2A2F3A', '2A2F3A'); label(s, tl[0] - 0.1, tl[1] - 0.12, 0.2, '−', { size: 12, bold: true, color: C.white, h: 0.22 });
  ball(s, tr[0], tr[1], 0.1, C.red, C.red); label(s, tr[0] - 0.1, tr[1] - 0.12, 0.2, '+', { size: 12, bold: true, color: C.white, h: 0.22 });
  return { tl, tr };
}
// electrolysis cell: beaker top-left (x, y) size w×h; cathode (−) on the LEFT, anode (+) on the RIGHT
function eCell(s, x, y, w, h, o = {}) {
  beaker(s, x, y, w, h, o.level || 0.78, o.liq || CUSO4[0], { surface: o.surf || CUSO4[1] });
  const xC = x + w * 0.27, xA = x + w * 0.73, eTop = y - (o.above || 0.35), eBot = y + h - (o.gap || 0.3);
  const ew = o.ew || 0.16;
  const cc = o.cathode || GRAPH, ac = o.anode || GRAPH;
  box(s, xC - (o.cw || ew) / 2, eTop, o.cw || ew, eBot - eTop, cc[0], cc[1], { lw: 1 });
  box(s, xA - (o.aw || ew) / 2, eTop, o.aw || ew, eBot - eTop, ac[0], ac[1], { lw: 1 });
  const ySup = o.ySup != null ? o.ySup : y - 0.95;
  const T2 = dcSupply(s, (xC + xA) / 2, ySup, Math.min(1.6, xA - xC - 0.5));
  wire(s, [[xC, eTop], [xC, ySup], [T2.tl[0] - 0.1, ySup]], C.ink, 1.5);
  wire(s, [[xA, eTop], [xA, ySup], [T2.tr[0] + 0.1, ySup]], C.ink, 1.5);
  if (o.labels !== false) {
    const cwh = (o.cw || ew) / 2, awh = (o.aw || ew) / 2;
    label(s, xC - cwh - 1.4, y - (o.cNote ? 0.6 : 0.36), 1.32, '**cathode (−)**', { size: 10.5, align: 'right', color: '2A2F3A' });
    label(s, xA + awh + 0.08, y - (o.aNote ? 0.6 : 0.36), 1.32, '**anode (+)**', { size: 10.5, align: 'left', color: C.red });
    if (o.cNote) label(s, xC - cwh - 1.75, y - 0.36, 1.67, o.cNote, { size: 10, align: 'right', h: 0.24 });
    if (o.aNote) label(s, xA + awh + 0.08, y - 0.36, 1.67, o.aNote, { size: 10, align: 'left', h: 0.24 });
  }
  return { xC, xA, eTop, eBot, ySurf: y + h * (1 - (o.level || 0.78)), yb: y + h };
}
const HT_FILL = 'FBE3E4';
// equation as runs, with chosen terms struck through (spectator ions) — text from the same eq() data


// ======================= T9 drawing helpers =======================
function eqLine(s, x, y, w, key, o = {}) { eqn(s, x, y, w, EQ[key], Object.assign({ size: 11.5 }, o)); }
function flowBox(s, x, y, w, h, head, sub, col) {
  box(s, x, y, w, h, col[0], col[1], { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 1.25 });
  label(s, x + 0.05, y + 0.04, w - 0.1, `**${head}**`, { size: 11, h: 0.3, color: C.ink });
  if (sub) label(s, x + 0.05, y + 0.34, w - 0.1, sub, { size: 9.5, h: h - 0.38, color: C.text, valign: 'top' });
}
// displayed formula: atoms [sym, gx, gy] on a grid (spacing g), bonds [i, j, order]
function mol(s, x0, y0, atoms, bonds, o = {}) {
  const g = o.g || 0.42, sz = o.size || 11, P = a => [x0 + a[1] * g, y0 + a[2] * g];
  bonds.forEach(([i, j, n]) => {
    const [x1, y1] = P(atoms[i]), [x2, y2] = P(atoms[j]), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, sh = 0.13;
    const a = [x1 + ux * sh, y1 + uy * sh], b = [x2 - ux * sh, y2 - uy * sh];
    if (n === 2) { const vx = -uy * 0.045, vy = ux * 0.045; line(s, a[0] + vx, a[1] + vy, b[0] + vx, b[1] + vy, C.ink, 1.25); line(s, a[0] - vx, a[1] - vy, b[0] - vx, b[1] - vy, C.ink, 1.25); }
    else line(s, a[0], a[1], b[0], b[1], C.ink, 1.25);
  });
  atoms.forEach(a => { const [x, y] = P(a); label(s, x - 0.17, y - 0.14, 0.34, a[0] === 'C' ? '**C**' : a[0], { size: a[0] === 'C' ? sz : sz - 1, h: 0.28, color: a[0] === 'O' ? C.red : a[0] === 'Br' ? '8A4A1A' : a[0] === 'Cl' ? '3E7F2E' : C.ink }); });
}
function flame(s, cx, yb, col) {
  s.addShape(SH.ISOSCELES_TRIANGLE, { x: cx - 0.28, y: yb - 1.0, w: 0.56, h: 1.0, fill: { color: col }, line: { color: col, width: 1 } });
  s.addShape(SH.ISOSCELES_TRIANGLE, { x: cx - 0.12, y: yb - 0.55, w: 0.24, h: 0.55, fill: { color: 'FFFFFF', transparency: 40 }, line: { type: 'none' } });
}
function spectrum(s, x, y, w, h, lines, labelText) {
  box(s, x, y, w, h, '1A1F2A', '1A1F2A');
  lines.forEach(([pos, col]) => box(s, x + pos * w - 0.02, y + 0.03, 0.04, h - 0.06, col, col));
  label(s, x - 1.1, y, 1.05, labelText, { size: 10, h, align: 'right', bold: true });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Separate chemistry 2',
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • the whole topic is chemistry only (not in Combined Science)` },
    { icon: 'CP', text: 'Core Practicals 9.7C (identifying ions) and 9.23C (combustion of alcohols)' },
    { icon: 'H', text: 'Higher & Foundation in one deck • ionic equations for precipitates are HT' },
  ],
  footer: 'Pearson Edexcel GCSE (9–1) Chemistry 1CH0 • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'Topic 9 Separate chemistry 2 (Paper 2). Every statement has a C suffix: chemistry only. Core Practicals 9.7C (ion tests on unknown salts) and 9.23C (temperature rise from burning alcohols). Higher-only (HT pill, medium confidence): ionic equations for the precipitate tests. Numbering reconstructed: see SPEC_T9.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '9.1C–9.4C', text: 'Test for **cations**: **flame tests**, **NaOH** precipitates, ammonium.' },
  { code: '9.4C', text: 'Write **ionic equations** for precipitation tests.', ht: true },
  { code: '9.5C–9.7C CP', text: 'Test for **anions**; **Core Practical:** identify ions in **unknown salts**.' },
  { code: '9.8C–9.9C', text: 'Explain **flame photometry**; use **spectra** and **calibration curves**.' },
  { code: '9.10C–9.13C', text: 'Describe **alkanes** and **alkenes**; **bromine water**; combustion.' },
  { code: '9.14C–9.20C', text: 'Explain **addition** and **condensation polymers**, natural polymers, **recycling**.' },
  { code: '9.21C–9.26C', text: '**Alcohols** and **carboxylic acids**; **Core Practical 9.23C**.' },
  { code: '9.27C–9.31C', text: '**Nanoparticles**; **ceramics**, **polymers**, **composites**, **metals**.' },
], { subtitle: `Specification ${DECK.specRange} • by the end of this topic you can…`, notes: 'All of Topic 9 is chemistry only. HT pill: ionic equations for precipitates (medium confidence).' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
{
  const s = D.contentHeader('Where this fits', `Specification ${DECK.specRange} • Topic 9 is assessed on Paper 2`, { tag: 'Context', p: true });
  const nodes = [
    ['9.1C–9.7C', 'Ion tests; CP 9.7C identifying salts', 'CORE PRACTICAL', C.orange],
    ['9.8C–9.9C', 'Flame photometry', 'CHEMISTRY ONLY', C.blue],
    ['9.10C–9.13C', 'Alkanes and alkenes', 'CHEMISTRY ONLY', C.blue],
    ['9.14C–9.20C', 'Polymers', 'CHEMISTRY ONLY', C.blue],
    ['9.21C–9.26C', 'Alcohols, acids; CP 9.23C', 'CORE PRACTICAL', C.orange],
    ['9.27C–9.28C', 'Nanoparticles', 'CHEMISTRY ONLY', C.blue],
    ['9.29C–9.31C', 'Bulk materials and composites', 'CHEMISTRY ONLY', C.blue],
  ];
  box(s, 0.45, 1.3, 2.3, 0.7, C.ink, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  label(s, 0.45, 1.3, 2.3, 'Topic 9\nSeparate chemistry 2', { h: 0.7, size: 12, bold: true, color: C.white });
  line(s, 1.0, 2.0, 1.0, 2.15 + 6 * 0.62 + 0.27, C.blue, 1.5);
  nodes.forEach(([code, txt, tg, col], i) => {
    const y = 2.15 + i * 0.62;
    line(s, 1.0, y + 0.27, 1.45, y + 0.27, C.blue, 1.5);
    box(s, 1.45, y, 5.6, 0.54, tg === 'CORE PRACTICAL' ? C.cream : C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    s.addText([{ text: code + '   ', options: { bold: true, color: C.blue } }, { text: txt, options: { color: C.text } }], { x: 1.6, y, w: 4.05, h: 0.54, fontFace: 'Calibri', fontSize: 11, valign: 'middle', margin: 0 });
    D.pill(s, 5.7, y + 0.12, tg, col, 1.28);
  });
  label(s, 0.45, 6.6, 6.6, 'Links: Topic 3 precipitates • Topic 6 halogens • Topic 8 crude oil, alkanes, cracking', { size: 10.5, italic: true, color: C.grey });
  box(s, 7.35, 1.3, 5.53, 2.75, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
  s.addText([
    { text: 'How this is assessed', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.white, breakLine: true } },
    ...D.para([
      '1CH0 **Paper 2** (2F or 2H): 1 h 45 min, 100 marks, Topics 1 and 6–9.',
      '**Chemistry only:** Combined Science 1SC0 classes do **not** study Topic 9.',
      'Two Core Practicals: **9.7C** ion tests, **9.23C** burning alcohols.',
      'Lots of **identification** and **evaluation** questions.',
    ], { size: 11.5, color: 'E9E1F7' }),
  ], { x: 7.55, y: 1.4, w: 5.15, h: 2.55, valign: 'top', margin: 0, fontFace: 'Calibri' });
  box(s, 7.35, 4.2, 5.53, 2.65, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  s.addText([
    { text: 'One deck for both tiers', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.orange, breakLine: true } },
    ...D.para([
      '**CHEMISTRY ONLY** pill on every slide.',
      '**HT** pill: ionic equations for precipitates.',
      'Every equation and formula in the deck is **checked**.',
    ], { size: 11.5 }),
  ], { x: 7.55, y: 4.3, w: 5.15, h: 2.45, valign: 'top', margin: 0, fontFace: 'Calibri' });
  D.notes(s, 'All statements carry the C suffix. HT markers medium-low confidence. Numbering reconstructed: see SPEC_T9.md.');
  reg(s, 'Where this fits');
}

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'Topic 3 • precipitates', q: 'What is a **precipitate**?' },
  { from: 'Topic 6 • halogens', q: 'Name the halide ions formed by chlorine, bromine and iodine.' },
  { from: 'Topic 8 • alkanes', q: 'What is the general formula of the **alkanes**?' },
  { from: 'Topic 8 • cracking', q: 'Cracking makes which type of hydrocarbon used for plastics?' },
  { from: 'Topic 3 • acids', q: 'Acid + carbonate → ?' },
  { from: 'Topic 7 • energy', q: 'Combustion is exothermic. What does that mean?' },
], { subtitle: 'Recall from Topics 3, 6, 7 and 8 • 6 minutes • no notes', notes: 'ANSWERS\n1. An insoluble solid that forms when two solutions are mixed.\n2. Chloride Cl⁻, bromide Br⁻, iodide I⁻.\n3. CₙH₂ₙ₊₂.\n4. Alkenes (e.g. ethene).\n5. Salt + water + carbon dioxide.\n6. Energy is transferred to the surroundings; the temperature rises.' }), 'Retrieval starter');

// ======================= 5 FLAME TESTS =======================
reg(D.contentSlide(Object.assign({
  title: 'Tests for cations: flame tests',
  subtitle: 'Specification 9.1C–9.2C • metal ions give characteristic flame colours',
  tag: '9.1C–9.2C', caption: 'flame colours for five metal ions',
  draw: (s, p) => {
    FLAME.forEach(([ion, col, hex], i) => {
      const cx = 1.0 + i * 1.2;
      flame(s, cx, 3.4, hex);
      box(s, cx - 0.1, 3.4, 0.2, 0.55, '8C96A8', '5A6275', { lw: 0.75 });
      label(s, cx - 0.55, 4.05, 1.1, `**${ion}**`, { size: 12, h: 0.3 });
      label(s, cx - 0.6, 4.35, 1.2, col, { size: 9.5, h: 0.45 });
    });
    box(s, 0.7, 4.95, 5.7, 0.6, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.8, 4.95, 5.5, '**Ammonium, NH₄⁺:** warm with NaOH(aq): ammonia turns **damp red litmus blue**', { size: 10.5, h: 0.6 });
  },
  head: 'Method',
  lines: [
    'Clean a **nichrome** (or platinum) wire loop by dipping it in **hydrochloric acid** and holding it in a hot (blue) flame until no colour is seen.',
    'Dip the loop in the solid (moistened with acid) and hold it at the **edge** of a hot flame.',
    'Record the **colour** of the flame.',
    '**Problem:** a mixture of ions gives mixed colours; one colour (e.g. yellow sodium) can **mask** others.',
  ],
  worked: { head: 'Identify', q: 'A white solid gives a lilac flame. Which ion?',
    steps: [['Lilac', 'potassium'], ['Answer', 'K⁺']], size: 11 },
  workedH: 1.4,
  qc: 'Why must the wire loop be **cleaned** before each test?',
  notes: `QUICK CHECK ANSWER: to remove traces of other metal ions from earlier tests (1); which would give the wrong colour (1).\nAmmonium test: ${EQ['NH4 test']}. Spec 9.1C–9.2C.`,
}, CO)), '9.1C–9.2C Flame tests');

// ======================= 6 HYDROXIDE PRECIPITATES =======================
reg(D.contentSlide(Object.assign({
  title: 'Tests for cations: sodium hydroxide',
  subtitle: 'Specification 9.3C–9.4C • coloured hydroxide precipitates',
  tag: '9.3C–9.4C', caption: 'add a few drops of sodium hydroxide solution to a solution of the salt',
  draw: (s, p) => {
    PPT.forEach(([ion, t, col], i) => {
      const x = 0.85 + i * 1.15;
      tube(s, x, 1.7, 0.5, 2.5, 0.55, 'EEF5FB', { ppt: col });
      label(s, x - 0.3, 4.3, 1.1, `**${ion}**`, { size: 12, h: 0.3 });
      label(s, x - 0.33, 4.6, 1.16, t, { size: 9, h: 0.55 });
    });
    label(s, 0.65, 5.25, 5.75, `HT: ${EQ['Cu ppt']}`, { size: 11, h: 0.32, bold: true, color: '1F5F99' });
  },
  head: 'Key ideas',
  lines: [
    'Add a few drops of **sodium hydroxide solution**; many metal ions form **insoluble hydroxides** (precipitates).',
    '**Al³⁺** and **Ca²⁺** both give **white** precipitates: add **excess** NaOH: only aluminium hydroxide **dissolves**. (Or use a flame test: calcium is orange-red.)',
    '**Cu²⁺** blue; **Fe²⁺** green; **Fe³⁺** orange-brown.',
    '**HT:** write ionic equations: metal ion + hydroxide ions → metal hydroxide (s).',
  ],
  worked: { head: 'HT ionic equations', q: '',
    steps: [['Fe²⁺', EQ['Fe2 ppt']], ['Fe³⁺', EQ['Fe3 ppt']], ['Al³⁺', EQ['Al ppt']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Two solutions give white precipitates with NaOH. How could you tell which contains **aluminium** ions?',
  notes: `QUICK CHECK ANSWER: add excess sodium hydroxide (1); the aluminium hydroxide precipitate dissolves, calcium hydroxide does not (1).\nAll ionic equations checked for atoms and charge (also ${EQ['Ca ppt']}). Spec 9.3C–9.4C (ionic equations HT).`,
}, CO)), '9.3C–9.4C Hydroxide precipitates');

// ======================= 7 ANION TESTS =======================
reg(D.contentSlide(Object.assign({
  title: 'Tests for anions',
  subtitle: 'Specification 9.5C • halides, sulfate and carbonate',
  tag: '9.5C', caption: 'halide test: dilute nitric acid then silver nitrate solution',
  draw: (s, p) => {
    HAL.forEach(([ion, t, col], i) => {
      const x = 0.95 + i * 1.3;
      tube(s, x, 1.7, 0.55, 2.4, 0.55, 'EEF5FB', { ppt: col });
      label(s, x - 0.3, 4.2, 1.15, `**${ion}**`, { size: 12, h: 0.3 }); label(s, x - 0.3, 4.5, 1.15, t, { size: 10, h: 0.3 });
    });
    box(s, 4.85, 1.7, 1.55, 2.4, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 4.9, 1.75, 1.45, '**Sulfate**\nHCl, then BaCl₂(aq): **white** ppt\n\n**Carbonate**\nadd acid: **fizzes**; CO₂ turns limewater milky', { size: 9.5, h: 2.3, valign: 'top' });
    eqLine(s, 0.65, 4.95, 2.85, 'AgCl', { size: 10 }); eqLine(s, 3.6, 4.95, 2.8, 'BaSO4', { size: 10 });
  },
  head: 'Method and results',
  lines: [
    '**Halides:** add **dilute nitric acid**, then **silver nitrate** solution: chloride **white**, bromide **cream**, iodide **yellow** precipitate.',
    '**Sulfate:** add **dilute hydrochloric acid**, then **barium chloride** solution: **white** precipitate (barium sulfate).',
    '**Carbonate:** add **dilute acid**: bubbles of CO₂, which turn **limewater milky**.',
    'The acid is added **first** to remove carbonate ions, which would also give a precipitate.',
  ],
  worked: { head: 'Explain', q: 'Why is nitric acid (not hydrochloric) added in the halide test?',
    steps: [['HCl', 'contains chloride ions'], ['Effect', 'would give a white AgCl precipitate anyway'], ['Answer', 'false positive for chloride']], size: 11 },
  workedH: 1.75,
  qc: 'A solution gives a **cream** precipitate with acidified silver nitrate. Which ion is present?',
  notes: `QUICK CHECK ANSWER: bromide, Br⁻ (1).\nIonic equations checked: ${EQ.AgCl}; ${EQ.AgBr}; ${EQ.AgI}; ${EQ.BaSO4}; ${EQ['CO3 acid']}. Spec 9.5C.`,
}, CO)), '9.5C Anion tests');

// ======================= 8 CP 9.7C =======================
{
  const s = D.contentHeader('Core Practical: identifying unknown salts', 'Specification 9.6C–9.7C • combine cation and anion tests', { p: true, cp: true, tag: '9.7C CP' });
  const rows = [[HDR('Salt'), HDR('Flame test'), HDR('NaOH(aq)'), HDR('HNO₃ + AgNO₃'), HDR('HCl + BaCl₂'), HDR('Identity')],
    ...[['A', 'no colour', 'blue ppt', 'white ppt', 'no change', 'copper(II) chloride'], ['B', 'lilac', 'no ppt', 'no change', 'white ppt', 'potassium sulfate'], ['C', 'no colour', 'orange-brown ppt', 'yellow ppt', 'no change', 'iron(III) iodide'],
      ['D', 'orange-red', 'white ppt (not in excess)', 'cream ppt', 'no change', 'calcium bromide']].map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0 || j === 5, color: j === 5 ? C.green : C.text })))];
  s.addTable(rows, { x: 0.45, y: 1.3, w: 12.43, colW: [0.8, 1.7, 2.6, 2.2, 1.8, 3.33], rowH: 0.48, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 0.45, 3.85, 6.1, 2.4, 'Method', ['Dissolve a small amount of each salt in **deionised** water.', 'Do a **flame test** on the solid; add **NaOH** to a portion; test other portions for **halide**, **sulfate** and **carbonate**.', 'Record observations in a table; combine the cation and anion to name the salt.'], { size: 11.5 });
  D.card(s, 6.78, 3.85, 6.1, 2.4, 'Safety and errors', ['Eye protection; **silver nitrate** stains skin; **barium chloride** is toxic.', 'Use **deionised** water: tap water contains Cl⁻ and SO₄²⁻.', 'Use **small** amounts of NaOH first, then excess (Al³⁺ test).'], { size: 11.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Salt E gives a yellow flame and a white precipitate with acidified barium chloride. Name salt E.');
  D.notes(s, 'QUICK CHECK ANSWER: sodium sulfate (1 for sodium, 1 for sulfate).\nTable results follow the standard test results on slides 5–7. Spec 9.6C–9.7C Core Practical (chemistry only).');
  reg(s, '9.7C CP identifying salts');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 9.1C–9.7C • ion tests', [
  { q: 'Give the flame colour for **sodium** and for **copper(II)** ions.', marks: 2, ms: 'Sodium: yellow (1); copper: blue-green (1).' },
  { q: 'Describe the test for **ammonium** ions.', marks: 2, ms: 'Add sodium hydroxide solution and warm (1); ammonia gas turns damp red litmus paper blue (1).' },
  { q: '**HT** Write the ionic equation for iron(III) ions reacting with hydroxide ions, with state symbols.', marks: 2, ms: `${EQ['Fe3 ppt']}: species and balancing (1); state symbols (1).` },
  { q: 'Describe the test for **sulfate** ions and its positive result.', marks: 2, ms: 'Add dilute HCl then barium chloride solution (1); white precipitate (1).' },
], { p: true });
reg(R1.s, 'Recap 1');

// ======================= 10 FLAME PHOTOMETRY =======================
reg(D.contentSlide(Object.assign({
  title: 'Instrumental analysis: flame photometry',
  subtitle: 'Specification 9.8C–9.9C • identify ions from spectra; concentration from a calibration curve',
  tag: '9.8C–9.9C', caption: 'emission spectra (illustrative line positions) and a calibration curve (illustrative)',
  draw: (s, p) => {
    const W = 3.1, x = 1.8;
    spectrum(s, x, 1.6, W, 0.38, [[0.62, 'E04848'], [0.30, 'F2A040']], 'Li');
    spectrum(s, x, 2.05, W, 0.38, [[0.45, 'F2D200']], 'Na');
    spectrum(s, x, 2.5, W, 0.38, [[0.62, 'E04848'], [0.30, 'F2A040'], [0.45, 'F2D200']], 'unknown');
    label(s, x + W + 0.1, 2.5, 1.4, 'Li + Na', { size: 10.5, h: 0.38, align: 'left', bold: true, color: C.green });
    const g = { x: 1.5, y: 3.3, w: 4.3, h: 1.8, xmin: 0, xmax: 8, xstep: 2, ymin: 0, ymax: 100, ystep: 25, xlabel: 'Li⁺ concentration (mg/dm³)', ylabel: 'intensity', grid: true };
    axes(s, g); plotLine(s, g, CAL, '7B4FB8', 2); points(s, g, CAL, '7B4FB8');
    line(s, px(g, 0), py(g, 62.5), px(g, 5), py(g, 62.5), C.red, 1.25, { dash: 'dash' }); line(s, px(g, 5), py(g, 62.5), px(g, 5), py(g, 0), C.red, 1.25, { dash: 'dash' });
  },
  head: 'Key ideas',
  lines: [
    'In a **flame photometer**, the sample is sprayed into a flame; the light given out is split into a **spectrum** of lines.',
    'Each metal ion gives its own **pattern of lines**: compare with reference spectra to **identify** ions, even in a **mixture**.',
    'The **intensity** of the light depends on the **concentration**: read it off a **calibration curve**.',
    '**Advantages** over flame tests: more **accurate**, more **sensitive** (tiny amounts), **faster**, works for **mixtures**.',
  ],
  worked: { head: 'Use the curve', q: 'An unknown solution gives an intensity of 62.5. Find the Li⁺ concentration.',
    steps: [['Read across', 'from 62.5 on the intensity axis'], ['Read down', 'to the concentration axis'], ['Answer', '5.0 mg/dm³']], size: 11 },
  workedH: 1.75,
  qc: 'Give **two** advantages of flame photometry over a simple flame test.',
  notes: 'QUICK CHECK ANSWER: any two: more accurate; more sensitive; faster; identifies ions in mixtures; measures concentration (1 each).\nSpectral line positions and the calibration data are illustrative (calibration linear, checked). Spec 9.8C–9.9C.',
}, CO)), '9.8C–9.9C Flame photometry');

// ======================= 11 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 9.8C–9.9C • flame photometry', [
  { q: 'Explain why a flame test cannot easily identify the metal ions in a **mixture**.', marks: 2, ms: 'The colours mix / one colour masks another (1); e.g. yellow sodium hides other colours (1).' },
  { q: 'How does flame photometry identify the ions in a sample?', marks: 2, ms: 'Each ion gives a unique pattern of spectral lines (1); compare with reference spectra (1).' },
  { q: 'Describe how a calibration curve is used to find a concentration.', marks: 2, ms: 'Measure the intensity for standard solutions of known concentration and plot the curve (1); measure the unknown and read its concentration from the curve (1).' },
], { p: true });
reg(R2.s, 'Recap 2');

// ======================= 12 ALKANES AND ALKENES =======================
reg(D.contentSlide(Object.assign({
  title: 'Alkanes and alkenes',
  subtitle: 'Specification 9.10C–9.11C • saturated and unsaturated hydrocarbons',
  tag: '9.10C–9.11C', caption: 'displayed formulae: ethane (single bonds) and ethene (C=C double bond)',
  draw: (s, p) => {
    label(s, 0.7, 1.45, 2.6, '**ethane, C₂H₆** (alkane)', { size: 11, h: 0.3, align: 'left', color: C.blue });
    mol(s, 1.2, 2.7, [['C', 1, 0], ['C', 3, 0], ['H', -1, 0], ['H', 5, 0], ['H', 1, -2], ['H', 1, 2], ['H', 3, -2], ['H', 3, 2]], [[0, 1, 1], [0, 2, 1], [1, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1]]);
    label(s, 3.6, 1.45, 2.8, '**ethene, C₂H₄** (alkene)', { size: 11, h: 0.3, align: 'left', color: C.red });
    mol(s, 4.25, 2.7, [['C', 1, 0], ['C', 3, 0], ['H', 0, -1.6], ['H', 0, 1.6], ['H', 4, -1.6], ['H', 4, 1.6]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]);
    const rows = [[HDR('Alkanes CₙH₂ₙ₊₂'), HDR('Alkenes CₙH₂ₙ')], ...[0, 1, 2, 3].map(i => [tcell(`${ALKANES[i][0]}  ${fmtF(ALKANES[i][1])}`, i), tcell(ALKENES[i - 1] ? `${ALKENES[i - 1][0]}  ${fmtF(ALKENES[i - 1][1])}` : '—', i)])];
    s.addTable(rows, { x: 0.7, y: 3.75, w: 5.7, colW: [2.85, 2.85], rowH: 0.31, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Alkanes** are **saturated**: only **single** C–C bonds. General formula **CₙH₂ₙ₊₂**.',
    '**Alkenes** are **unsaturated**: they contain a **C=C double bond**. General formula **CₙH₂ₙ**.',
    'The C=C double bond is the **functional group** of alkenes: it makes them **more reactive**.',
    'There is no alkene with one carbon: the C=C needs two carbon atoms.',
  ],
  worked: { head: 'Use the formula', q: 'Write the formula of the alkene with 5 carbon atoms.',
    steps: [['CₙH₂ₙ', 'n = 5, H = 10'], ['Answer', 'C₅H₁₀ (pentene)']], size: 11 },
  workedH: 1.5,
  qc: 'Is C₃H₈ an alkane or an alkene? Explain.',
  notes: 'QUICK CHECK ANSWER: alkane (1); it fits CₙH₂ₙ₊₂ (n = 3, H = 8) / it is saturated (1).\nAll formulae checked against the general formulae in node. Spec 9.10C–9.11C.',
}, CO)), '9.10C–9.11C Alkanes and alkenes');

// ======================= 13 BROMINE WATER AND COMBUSTION =======================
reg(D.contentSlide(Object.assign({
  title: 'Bromine water and combustion',
  subtitle: 'Specification 9.12C–9.13C • test for alkenes; burning hydrocarbons',
  tag: '9.12C–9.13C', caption: 'shake with bromine water: an alkene decolourises it; an alkane does not',
  draw: (s, p) => {
    [[1.2, 'alkane', 'E8A070', 'stays orange'], [3.3, 'alkene', 'F7F7F0', 'colourless']].forEach(([x, t, col, r]) => {
      tube(s, x, 1.65, 0.6, 2.4, 0.55, col);
      label(s, x - 0.45, 4.15, 1.5, `**${t}**`, { size: 12, h: 0.3 }); label(s, x - 0.45, 4.45, 1.5, r, { size: 10.5, h: 0.3, color: t === 'alkene' ? C.green : C.grey });
    });
    label(s, 4.4, 2.2, 2.0, 'bromine water is **orange**', { size: 10.5, h: 0.6, align: 'left' });
    eqLine(s, 0.65, 4.95, 5.75, 'ethene Br2', { size: 11 });
  },
  head: 'Key ideas',
  lines: [
    '**Test for alkenes:** shake with **bromine water**: it turns from **orange to colourless**.',
    'Bromine **adds across** the C=C double bond (an **addition reaction**). Alkanes do not react.',
    'Alkanes and alkenes burn in plenty of oxygen to form **carbon dioxide and water** (complete combustion).',
    'Alkenes often burn with a **smokier** flame (more incomplete combustion).',
  ],
  worked: { head: 'Equations', q: '',
    steps: [['Alkene', EQ['ethene burn']], ['Alkane', EQ['propane burn']]], size: 10.5 },
  workedH: 1.4,
  qc: 'Describe a test to distinguish **hexane** from **hexene**.',
  notes: 'QUICK CHECK ANSWER: shake each with bromine water (1); hexene turns it colourless, hexane stays orange (1).\nEquations checked. Spec 9.12C–9.13C.',
}, CO)), '9.12C–9.13C Bromine water');

// ======================= 14 ADDITION POLYMERS =======================
reg(D.contentSlide(Object.assign({
  title: 'Addition polymerisation',
  subtitle: 'Specification 9.14C–9.15C • many alkene monomers join together',
  tag: '9.14C–9.15C', caption: 'ethene → poly(ethene): the double bond opens and monomers join',
  draw: (s, p) => {
    label(s, 0.55, 2.05, 0.4, '**n**', { size: 14, h: 0.35 });
    mol(s, 0.95, 2.25, [['C', 1, 0], ['C', 3, 0], ['H', 0, -1.6], ['H', 0, 1.6], ['H', 4, -1.6], ['H', 4, 1.6]], [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]);
    arrow(s, 2.95, 2.25, 3.55, 2.25, C.ink, 2);
    mol(s, 3.65, 2.25, [['C', 1.5, 0], ['C', 3.5, 0], ['H', 1.5, -2], ['H', 1.5, 2], ['H', 3.5, -2], ['H', 3.5, 2]], [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]);
    line(s, 3.65 + 0.42 * 0.4, 2.25, 3.65 + 0.42 * 1.35, 2.25, C.ink, 1.25); line(s, 3.65 + 0.42 * 3.65, 2.25, 3.65 + 0.42 * 4.6, 2.25, C.ink, 1.25);
    [3.65 + 0.42 * 0.85, 3.65 + 0.42 * 4.15].forEach((bx, k) => { line(s, bx, 1.3, bx, 3.2, C.ink, 1.5); line(s, bx, 1.3, bx + (k ? -0.08 : 0.08), 1.3, C.ink, 1.5); line(s, bx, 3.2, bx + (k ? -0.08 : 0.08), 3.2, C.ink, 1.5); });
    label(s, 3.65 + 0.42 * 4.2, 3.0, 0.3, '**n**', { size: 12, h: 0.3 });
    const rows = [[HDR('Monomer'), HDR('Polymer'), HDR('Use')], ...[['ethene', 'poly(ethene)', 'bags, bottles'], ['propene', 'poly(propene)', 'crates, rope'], ['chloroethene', 'poly(chloroethene), PVC', 'pipes, window frames'], ['tetrafluoroethene', 'PTFE', 'non-stick pans']].map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0 })))];
    s.addTable(rows, { x: 0.65, y: 3.45, w: 5.75, colW: [1.8, 2.15, 1.8], rowH: 0.36, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'In **addition polymerisation**, many small **unsaturated** monomers (alkenes) join to form a long **polymer** chain.',
    'The **C=C** double bond opens up; **no other product** forms.',
    'Draw the **repeat unit**: the two carbons with single bonds, the side groups, **bonds out through brackets** and **n**.',
    'Work back: the **monomer** has the same atoms with a **C=C** between the two carbons.',
  ],
  worked: { head: 'Deduce the monomer', q: 'The repeat unit of PVC is –(CH₂–CHCl)ₙ–. Name the monomer.',
    steps: [['Put back C=C', 'CH₂=CHCl'], ['Answer', 'chloroethene']], size: 11 },
  workedH: 1.5,
  qc: 'Draw the repeat unit of **poly(propene)** (monomer CH₂=CH–CH₃).',
  notes: 'QUICK CHECK ANSWER: two carbons joined by a single bond (1); one carbon with two H, the other with one H and a CH₃ group, bonds through brackets and n (1).\nSpec 9.14C–9.15C.',
}, CO)), '9.14C–9.15C Addition polymers');

// ======================= 15 POLYMER USES, PROBLEMS, RECYCLING =======================
{
  const s = D.contentHeader('Polymers: uses, problems and recycling', 'Specification 9.16C–9.17C, 9.20C • properties, disposal and evaluation', { p: true, tag: '9.16C–9.20C' });
  D.card(s, 0.45, 1.3, 4.0, 4.95, 'Uses depend on properties', ['**Poly(ethene):** flexible, cheap, waterproof: **bags**.', '**Poly(propene):** strong, tough: **crates**, ropes.', '**PVC:** tough, rigid, waterproof: **pipes**, window frames.', '**PTFE:** non-stick, heat resistant: **frying pans**.'], { size: 12 });
  D.card(s, 4.65, 1.3, 4.0, 4.95, 'Problems of disposal', ['Most addition polymers are **non-biodegradable**: they last for hundreds of years in **landfill**.', '**Incineration** releases energy but also **CO₂** and possibly **toxic** gases (e.g. HCl from PVC).', 'Made from **crude oil**: a **finite** resource.', 'Litter harms wildlife (oceans).'], { size: 12 });
  D.card(s, 8.85, 1.3, 4.03, 4.95, 'Recycling: evaluate', ['**For:** less landfill; conserves crude oil; less energy than making new polymer.', '**Against:** polymers must be **collected** and **sorted** by type (cost, energy); products may be lower quality; some cannot be recycled.'], { size: 12, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Give **one** advantage and **one** disadvantage of **incinerating** waste polymers.');
  D.notes(s, 'QUICK CHECK ANSWER: advantage: reduces landfill / energy can generate electricity (1); disadvantage: releases CO₂ (greenhouse gas) / toxic gases (1).\nSpec 9.16C–9.17C, 9.20C.');
  reg(s, '9.16C–9.20C Polymer problems');
}

// ======================= 16 CONDENSATION AND NATURAL POLYMERS =======================
reg(D.contentSlide(Object.assign({
  title: 'Condensation and natural polymers',
  subtitle: 'Specification 9.18C–9.19C • polyesters; DNA, proteins, carbohydrates',
  tag: '9.18C–9.19C', caption: 'block diagram: a dicarboxylic acid and a diol join, losing water each time',
  draw: (s, p) => {
    const b = (x, y, t, col) => { box(s, x, y, 1.6, 0.5, col[0], col[1], { shape: SH.ROUNDED_RECTANGLE, r: 0.06 }); label(s, x, y, 1.6, t, { size: 10, h: 0.5, bold: true }); };
    b(0.75, 1.7, 'HOOC–▢–COOH', ['DCE8F7', '7A9CC9']); label(s, 2.4, 1.75, 0.3, '+', { size: 16, h: 0.4 });
    b(2.75, 1.7, 'HO–◯–OH', ['FBE6DA', 'C2685A']); arrow(s, 4.45, 1.95, 4.95, 1.95, C.ink, 2);
    label(s, 4.95, 1.65, 1.5, '**polyester**\n+ water (H₂O)', { size: 10.5, h: 0.6, bold: true, color: C.green });
    label(s, 0.7, 2.45, 5.7, 'dicarboxylic acid (two –COOH) + diol (two –OH) → **polyester** + **water**', { size: 10.5, h: 0.4 });
    const rows = [[HDR('Natural polymer'), HDR('Monomer')], ...[['DNA', 'nucleotides'], ['proteins', 'amino acids'], ['starch, cellulose', 'sugars (glucose)']].map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0 })))];
    s.addTable(rows, { x: 0.75, y: 3.2, w: 5.6, colW: [2.8, 2.8], rowH: 0.42, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Condensation polymerisation** joins monomers with **two functional groups**; a **small molecule** (usually **water**) is released at each link.',
    '**Polyesters** form from a **dicarboxylic acid** and a **diol** (two –OH groups). Some are **biodegradable**.',
    'Compare: **addition** polymers: one product only; **condensation**: polymer + water.',
    '**Natural polymers:** **DNA** (nucleotides), **proteins** (amino acids), **starch** and **cellulose** (sugars).',
  ],
  worked: { head: 'Compare', q: 'How does condensation polymerisation differ from addition?',
    steps: [['Monomers', 'two functional groups (not C=C)'], ['Products', 'polymer AND water'], ['Addition', 'alkene monomers; polymer only']], size: 11 },
  workedH: 1.75,
  qc: 'Name the small molecule released when a polyester forms.',
  notes: 'QUICK CHECK ANSWER: water (1).\nBlock diagram is schematic (▢ and ◯ represent the rest of each molecule). Spec 9.18C–9.19C (condensation polymers: HT marker uncertain, taught to both tiers).',
}, CO)), '9.18C–9.19C Condensation polymers');

// ======================= 17 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 9.10C–9.20C • hydrocarbons and polymers', [
  { q: 'Describe the test for an alkene and its result.', marks: 2, ms: 'Shake with bromine water (1); orange to colourless (1).' },
  { q: 'Write the formula of the alkene with **4** carbon atoms.', marks: 1, ms: 'C₄H₈ (1).' },
  { q: 'Name the polymer made from tetrafluoroethene and give **one** use.', marks: 2, ms: 'PTFE / poly(tetrafluoroethene) (1); non-stick coatings for pans (1).' },
  { q: 'Give **two** differences between addition and condensation polymerisation.', marks: 2, ms: 'Addition: alkene / C=C monomers; condensation: monomers with two functional groups (1); addition gives only the polymer, condensation also releases water / a small molecule (1).' },
], { p: true });
reg(R3.s, 'Recap 3');

// ======================= 18 ALCOHOLS =======================
reg(D.contentSlide(Object.assign({
  title: 'Alcohols',
  subtitle: 'Specification 9.21C–9.22C • the –OH functional group; making ethanol',
  tag: '9.21C–9.22C', caption: 'displayed formula of ethanol, C₂H₅OH',
  draw: (s, p) => {
    mol(s, 1.4, 2.3, [['C', 1, 0], ['C', 3, 0], ['O', 5, 0], ['H', 6.6, 0], ['H', -0.6, 0], ['H', 1, -1.8], ['H', 1, 1.8], ['H', 3, -1.8], ['H', 3, 1.8]], [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]]);
    oval(s, 1.4 + 0.42 * 5.8, 2.3, 1.0, 0.5, null, C.red, { dash: 'dash', lw: 1.25 }); label(s, 4.3, 1.55, 1.8, '–OH group', { size: 10, h: 0.26, color: C.red, bold: true });
    const rows = [[HDR('Alcohol'), HDR('Formula')], ...ALCOHOLS.map(([n, f], i) => [tcell(n, i, { bold: true }), tcell(fmtF(f), i, { align: 'center' })])];
    s.addTable(rows, { x: 0.8, y: 3.3, w: 2.9, colW: [1.5, 1.4], rowH: 0.36, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    box(s, 3.95, 3.3, 2.45, 1.8, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 4.0, 3.35, 2.35, '**Fermentation**\nsugar + yeast, 30–40 °C, no air\n→ dilute ethanol\nthen **fractional distillation**', { size: 10, h: 1.7 });
  },
  head: 'Key ideas',
  lines: [
    'Alcohols contain the **–OH** functional group. They form a **homologous series**: methanol, ethanol, propanol, butanol.',
    '**Ethanol** can be made by **fermentation** of sugars using **yeast** (enzymes), at about **30–40 °C**, without air.',
    'Fermentation gives a **dilute** solution (about 15%); **fractional distillation** concentrates the ethanol.',
    'Alcohols burn in air: ' + EQ['ethanol burn'],
  ],
  worked: { head: 'Explain', q: 'Why is fermentation kept at 30–40 °C?',
    steps: [['Too cold', 'enzymes work slowly'], ['Too hot', 'enzymes in yeast are denatured'], ['Answer', 'optimum temperature for the yeast enzymes']], size: 11 },
  workedH: 1.75,
  qc: 'Write the equation for fermentation of glucose.',
  notes: `QUICK CHECK ANSWER: ${EQ.ferment} (1 for products; 1 for balancing).\nAlcohol formulae checked (CₙH₂ₙ₊₁OH). Spec 9.21C–9.22C.`,
}, CO)), '9.21C–9.22C Alcohols');

// ======================= 19 CP 9.23C METHOD =======================
{
  const s = D.contentSlide(Object.assign({
    title: 'Core Practical: burning alcohols (method)',
    subtitle: 'Specification 9.23C • temperature rise of water heated by burning alcohols', cp: true,
    tag: '9.23C CP', caption: 'spirit burner under a copper can of 100 cm³ of water',
    draw: (s, p) => {
      box(s, 0.9, 5.3, 1.6, 0.12, '5A6275', '4A5262'); box(s, 1.0, 1.4, 0.08, 3.95, '8C96A8', '6B7385'); box(s, 1.04, 2.2, 0.9, 0.06, '8C96A8', '6B7385');
      box(s, 1.7, 2.1, 1.2, 1.35, 'C8783A', '8A4A1A', { lw: 1.25 }); box(s, 1.75, 2.35, 1.1, 1.05, 'CFE4F7', null);
      box(s, 2.3, 1.45, 0.07, 1.8, 'FFFFFF', '6B7385', { lw: 0.75 }); ball(s, 2.335, 3.25, 0.06, C.red, C.red);
      oval(s, 2.3, 4.85, 0.9, 0.55, 'EEF5FB', C.ink, { lw: 1.25 }); box(s, 2.25, 4.3, 0.1, 0.3, '9AA3B0', '6B7385');
      s.addShape(SH.ISOSCELES_TRIANGLE, { x: 2.15, y: 3.6, w: 0.3, h: 0.7, fill: { color: 'F7C548' }, line: { color: 'E09A1A', width: 1 } });
      callout(s, 3.3, 1.5, 1.5, '**thermometer**', 2.4, 1.8, {}); callout(s, 3.3, 2.6, 1.8, '**copper can**: 100 cm³ water', 2.9, 2.8, {});
      callout(s, 3.3, 4.7, 1.6, '**spirit burner**', 2.75, 4.85, {});
      label(s, 3.3, 3.4, 3.0, '**Variables**\nindependent: alcohol\ndependent: temperature rise\ncontrol: water volume, can height, mass of alcohol burned', { size: 9.5, h: 1.25, align: 'left', valign: 'top' });
    },
    head: 'Method',
    lines: [
      '**1** Weigh the spirit burner (with lid). Put **100 cm³** of water in the copper can; record the start temperature.',
      '**2** Light the burner and heat until the temperature rises by about **20 °C** (or burn a fixed mass); stir.',
      '**3** Put the lid on, **reweigh** the burner; calculate the **mass of alcohol burned**.',
      '**4** Repeat for ethanol, propanol, butanol and pentanol. Compare **temperature rise per gram**.',
    ],
    worked: { head: 'Safety', q: '',
      steps: [['Hazard', 'alcohols are highly flammable'], ['Control', 'keep stoppered; no other flames; eye protection; heat-proof mat']], size: 10.5 },
    workedH: 1.4,
    qc: 'Why is the burner **lid** put back on before reweighing?',
    notes: 'QUICK CHECK ANSWER: to stop the alcohol evaporating (1), which would make the mass burned seem too large (1).\nSpec 9.23C Core Practical (chemistry only).',
  }, CO));
  reg(s, '9.23C CP method');
}

// ======================= 20 CP 9.23C RESULTS =======================
reg(D.contentSlide(Object.assign({
  title: 'Core Practical: burning alcohols (results)',
  subtitle: 'Specification 9.23C • a longer chain releases more energy per gram', cp: true,
  tag: '9.23C CP', caption: 'illustrative results: temperature rise of 100 g water for 0.50 g of each alcohol',
  draw: (s, p) => {
    const g = { x: 1.3, y: 1.6, w: 4.8, h: 3.3, xmin: 1, xmax: 6, xstep: 1, ymin: 10, ymax: 17, ystep: 1, xlabel: 'number of carbon atoms', ylabel: 'temperature rise (°C)', grid: true };
    axes(s, g); plotLine(s, g, ALCDT, C.red, 2); points(s, g, ALCDT, C.red);
    ALC.forEach(([n], i) => label(s, px(g, ALCDT[i][0]) + (i ? -1.3 : 0.1), py(g, ALCDT[i][1]) + (i ? -0.3 : 0.02), 1.2, `${n} ${ALCDT[i][1]}`, { size: 9.5, h: 0.26 }));
  },
  head: 'Analysis and evaluation',
  lines: [
    'The **temperature rise increases** with the number of carbon atoms: longer-chain alcohols release **more energy per gram**.',
    'The increase gets **smaller** each time (each adds one CH₂).',
    '**Errors:** heat **lost** to the surroundings (draughts, the can, the air), **incomplete combustion** (soot on the can), alcohol **evaporating**.',
    '**Improve:** draught shields, lid on the can, a shorter distance between flame and can.',
  ],
  worked: { head: 'Per gram', q: 'Ethanol: 0.50 g gave a 12.4 °C rise. Find the rise per gram.',
    steps: [['Divide', '12.4 ÷ 0.50'], ['Answer', '24.8 °C per gram']], size: 11 },
  workedH: 1.4,
  qc: 'Why are the measured energies **much lower** than data-book values?',
  notes: 'QUICK CHECK ANSWER: much of the heat is lost to the surroundings rather than the water (1); and some incomplete combustion (1).\nModel values: 35% of data-book energies (29.7, 33.6, 36.1, 37.7 kJ/g) heating 100 g water, 0.50 g burned; rises 12.4, 14.1, 15.1, 15.8 °C (asserted). Illustrative, not real readings. Spec 9.23C.',
}, CO)), '9.23C CP results');

// ======================= 21 CARBOXYLIC ACIDS =======================
reg(D.contentSlide(Object.assign({
  title: 'Carboxylic acids',
  subtitle: 'Specification 9.24C–9.26C • the –COOH group; from alcohols; reactions as acids',
  tag: '9.24C–9.26C', caption: 'displayed formula of ethanoic acid, CH₃COOH',
  draw: (s, p) => {
    mol(s, 1.4, 2.4, [['C', 1, 0], ['C', 3, 0], ['O', 4.4, -1.6], ['O', 5, 0.6], ['H', 6.5, 0.6], ['H', -0.6, 0], ['H', 1, -1.8], ['H', 1, 1.8]], [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]]);
    label(s, 4.4, 1.5, 2.0, '–COOH group', { size: 10, h: 0.26, color: C.red, bold: true });
    const rows = [[HDR('Acid'), HDR('Formula')], ...ACIDS.map(([n, f], i) => [tcell(n, i, { bold: true }), tcell(fmtF(f), i, { align: 'center' })])];
    s.addTable(rows, { x: 0.8, y: 3.4, w: 3.4, colW: [2.0, 1.4], rowH: 0.34, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 4.4, 3.4, 2.0, 'vinegar is a dilute solution of **ethanoic acid**', { size: 10, h: 0.8, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Carboxylic acids contain the **–COOH** functional group: methanoic, ethanoic, propanoic, butanoic acid.',
    'Alcohols are **oxidised** to carboxylic acids (by oxygen from the air with microbes, or by oxidising agents): ' + EQ['ethanol ox'],
    'They are **weak acids** (partially ionise). They react with **carbonates** (fizz, CO₂) and **metals** (H₂) to form salts.',
  ],
  worked: { head: 'Reactions', q: '',
    steps: [['Carbonate', EQ['acid carbonate']], ['Metal', EQ['acid Mg']]], size: 10 },
  workedH: 1.5,
  qc: 'Why does wine turn sour (vinegary) if left open to the air?',
  notes: `QUICK CHECK ANSWER: ethanol is oxidised (by oxygen / microbes in air) (1) to ethanoic acid (1).\nWeak acid: ${EQ['acid ionise']}. Acid formulae checked. Spec 9.24C–9.26C.`,
}, CO)), '9.24C–9.26C Carboxylic acids');

// ======================= 22 RECAP 4 =======================
const R4 = D.recapSlide(4, 'Specification 9.21C–9.26C • alcohols and acids', [
  { q: 'Name the functional group in alcohols and in carboxylic acids.', marks: 2, ms: 'Alcohols: –OH / hydroxyl (1); carboxylic acids: –COOH / carboxyl (1).' },
  { q: 'Give **two** conditions for fermentation.', marks: 2, ms: 'Any two: yeast; 30–40 °C (warm); absence of air / anaerobic; sugar solution (1 each).' },
  { q: 'In the alcohol Core Practical, give **two** reasons why the temperature rise is lower than expected.', marks: 2, ms: 'Heat lost to the surroundings (1); incomplete combustion / evaporation of alcohol (1).' },
  { q: 'Name the gas given off when ethanoic acid reacts with sodium carbonate.', marks: 1, ms: 'Carbon dioxide (1).' },
], { p: true });
reg(R4.s, 'Recap 4');

// ======================= 23 NANOPARTICLES =======================
reg(D.contentSlide(Object.assign({
  title: 'Nanoparticles',
  subtitle: 'Specification 9.27C–9.28C • 1–100 nm; huge surface area to volume ratio',
  tag: '9.27C–9.28C', caption: 'size scale (logarithmic): atoms, nanoparticles and fine particles',
  draw: (s, p) => {
    const x0 = 0.8, w = 5.6, lg = v => x0 + (Math.log10(v) + 1) / 5 * w;
    line(s, x0, 2.6, x0 + w, 2.6, C.ink, 2);
    [0.1, 1, 10, 100, 1000, 10000].forEach(v => { line(s, lg(v), 2.5, lg(v), 2.7, C.ink, 1.5); label(s, lg(v) - 0.4, 2.75, 0.8, v >= 1000 ? `${v / 1000} μm` : `${v} nm`, { size: 9, h: 0.26 }); });
    box(s, lg(1), 2.05, lg(100) - lg(1), 0.35, '7B4FB8', '7B4FB8'); label(s, lg(1), 2.05, lg(100) - lg(1), 'nanoparticles 1–100 nm', { size: 9.5, h: 0.35, color: C.white, bold: true });
    box(s, lg(100), 1.6, lg(2500) - lg(100), 0.35, 'C9CDD3', '8A8F99'); label(s, lg(100), 1.6, lg(2500) - lg(100), 'fine particles (PM2.5)', { size: 9, h: 0.35 });
    label(s, lg(0.1) - 0.2, 1.6, 1.0, 'atom ~0.1 nm', { size: 9, h: 0.35, align: 'left' });
    const rows = [[HDR('Cube side'), HDR('SA : V (per nm)')], [tcell('100 nm', 0), tcell('0.06', 0, { align: 'center' })], [tcell('10 nm', 1), tcell('0.6 (10× more)', 1, { align: 'center', bold: true, color: C.green })]];
    s.addTable(rows, { x: 0.8, y: 3.4, w: 3.6, colW: [1.6, 2.0], rowH: 0.38, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
    label(s, 4.6, 3.4, 1.9, 'SA : V = 6 ÷ side for a cube', { size: 10, h: 0.8, align: 'left', italic: true });
  },
  head: 'Key ideas',
  lines: [
    '**Nanoparticles** are **1–100 nm** across (1 nm = 10⁻⁹ m): a few hundred atoms.',
    'They have a very **large surface area to volume ratio**, so their properties differ from the same material in bulk (e.g. better **catalysts**).',
    '**Uses:** catalysts, **sun creams** (titanium oxide blocks UV), **cosmetics**, antibacterial silver in **socks and dressings**, electronics.',
    '**Risks:** may enter cells, the blood or the environment; long-term effects **not yet known**.',
  ],
  worked: { head: 'Explain', q: 'Why are nanoparticles good catalysts?',
    steps: [['SA : V', 'very large surface area for their volume'], ['Effect', 'more reactant particles can collide with the surface'], ['Answer', 'less catalyst needed for the same effect']], size: 11 },
  workedH: 1.75,
  qc: 'Give **one** benefit and **one** risk of nanoparticles in sun creams.',
  notes: 'QUICK CHECK ANSWER: benefit: better UV protection / transparent, no white marks (1); risk: may be absorbed into the body / harm cells / damage the environment; effects unknown (1).\nSA:V values checked (6/L). Spec 9.27C–9.28C.',
}, CO)), '9.27C–9.28C Nanoparticles');

// ======================= 24 MATERIALS =======================
{
  const s = D.contentHeader('Choosing materials', 'Specification 9.29C–9.31C • ceramics, polymers, composites and metals', { p: true, tag: '9.29C–9.31C' });
  const rows = [[HDR('Material'), HDR('Typical properties'), HDR('Examples and uses')],
    ...[['Ceramics (glass, clay)', 'hard, brittle, high melting point, electrical and heat insulators', 'glass windows, plates, insulators on power lines'],
      ['Polymers', 'low density, flexible, insulators, often low melting point', 'bags, pipes, insulation on wires'],
      ['Metals', 'strong, malleable, good conductors, high density, may corrode', 'bridges, wires, car bodies'],
      ['Composites', 'combine properties: a reinforcement in a matrix', 'fibreglass, carbon-fibre (bikes, aircraft), reinforced concrete']].map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0 })))];
  s.addTable(rows, { x: 0.45, y: 1.3, w: 12.43, colW: [2.6, 5.2, 4.63], rowH: 0.55, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 0.45, 4.2, 12.43, 2.05, 'Evaluating a choice', ['Compare the **properties needed** for the job (strength, density, cost, corrosion resistance, conductivity).', 'Example: **carbon-fibre** bike frames are **strong and light** but **expensive**; **steel** is cheaper and strong but **heavier** and can **rust**; **aluminium** is light and resists corrosion.'], { size: 12 });
  D.quickCheck(s, 'Suggest why **reinforced concrete**, not plain concrete, is used for bridges.');
  D.notes(s, 'QUICK CHECK ANSWER: concrete is strong when squashed but weak when stretched (1); steel rods add tensile strength, so the composite is strong in both (1).\nSpec 9.29C–9.31C.');
  reg(s, '9.29C–9.31C Materials');
}

// ======================= 25 RECAP 5 =======================
const R5 = D.recapSlide(5, 'Specification 9.27C–9.31C • nanoparticles and materials', [
  { q: 'Give the size range of **nanoparticles**.', marks: 1, ms: '1–100 nm (1).' },
  { q: 'Explain why nanoparticles have different properties from the bulk material.', marks: 2, ms: 'Very large surface area to volume ratio (1); so a much larger proportion of atoms are on the surface / more reactive (1).' },
  { q: 'What is a **composite** material? Give **one** example.', marks: 2, ms: 'Two or more materials combined / a reinforcement in a matrix (1); e.g. fibreglass, carbon fibre, reinforced concrete, wood (1).' },
  { q: 'Give **two** properties of ceramics.', marks: 2, ms: 'Any two: hard; brittle; high melting point; insulators (1 each).' },
], { p: true });
reg(R5.s, 'Recap 5');

// ======================= 26 SUMMARY: TESTS AND EQUATIONS =======================
{
  const s = D.contentHeader('Summary: tests and equations', 'Specification 9.1C–9.26C • every equation checked for atoms and charges', { p: true, tag: 'Summary' });
  const rows = [[HDR('Test'), HDR('Positive result'), HDR('Ionic / overall equation')],
    ...[['Cu²⁺ + NaOH', 'blue precipitate', EQ['Cu ppt']], ['Fe³⁺ + NaOH', 'orange-brown precipitate', EQ['Fe3 ppt']], ['NH₄⁺ + NaOH, warm', 'damp red litmus turns blue', EQ['NH4 test']],
      ['Cl⁻ + HNO₃ + AgNO₃', 'white precipitate', EQ.AgCl], ['SO₄²⁻ + HCl + BaCl₂', 'white precipitate', EQ.BaSO4], ['CO₃²⁻ + acid', 'fizzes; limewater milky', EQ['CO3 acid']],
      ['Alkene + bromine water', 'orange → colourless', EQ['ethene Br2']]].map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0, fontSize: j === 2 ? 12 : 11.5 })))];
  s.addTable(rows, { x: 0.45, y: 1.3, w: 12.43, colW: [3.2, 3.2, 6.03], rowH: 0.48, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Cover the result column. Give the positive result for each test.');
  D.notes(s, 'Equations asserted in build_T9.js:\n' + EQLIST.join('\n'));
  reg(s, 'Summary: tests');
}

// ======================= 27 KEY WORDS =======================
reg(D.keyWords([
  ['Flame test', 'Identifies metal ions by flame colour.'],
  ['Precipitate', 'Insoluble solid formed in a solution.'],
  ['Flame photometry', 'Instrument: spectrum lines identify and measure ions.'],
  ['Calibration curve', 'Graph from standards to find an unknown concentration.'],
  ['Saturated', 'Only single C–C bonds (alkanes).'],
  ['Unsaturated', 'Contains C=C (alkenes).'],
  ['Functional group', 'Group of atoms that gives a family its reactions.'],
  ['Addition polymer', 'Alkene monomers join; no other product.'],
  ['Condensation polymer', 'Monomers join, releasing water.'],
  ['Repeat unit', 'Part of a polymer that repeats; shown in brackets with n.'],
  ['Biodegradable', 'Broken down by microorganisms.'],
  ['Alcohol', 'Contains –OH, e.g. ethanol C₂H₅OH.'],
  ['Carboxylic acid', 'Contains –COOH, e.g. ethanoic acid.'],
  ['Fermentation', 'Yeast turns sugar into ethanol and CO₂.'],
  ['Nanoparticle', '1–100 nm; very large SA : V.'],
  ['Composite', 'Reinforcement in a matrix, e.g. fibreglass.'],
], { notes: 'Cover-and-recall activity.' }), 'Summary: key words');

// ======================= 28 FULL QUESTION =======================
reg(D.fullQuestion('A student has an unknown white solid, salt X. A flame test gives an **orange-red** flame.', [
  { l: 'a', q: 'Identify the metal ion in salt X.', marks: 1, ms: 'Calcium, Ca²⁺ (1).' },
  { l: 'b', q: 'Sodium hydroxide solution is added to a solution of X. Describe what is seen, including when excess is added.', marks: 2, ms: 'White precipitate (1); does not dissolve in excess (1).' },
  { l: 'c', q: 'Dilute nitric acid and silver nitrate solution are added to a solution of X. A **cream** precipitate forms. Name salt X.', marks: 2, ms: 'Bromide ions present (1); calcium bromide (1).' },
  { l: 'd', q: '**HT** Write the ionic equation, with state symbols, for the precipitate in (c).', marks: 2, ht: true, ms: `${EQ.AgBr}: species (1); state symbols (1).` },
  { l: 'e', q: 'Explain why flame photometry would be better than a flame test if X were a **mixture** of salts.', marks: 2, ms: 'Each ion gives its own spectral lines, so ions in a mixture can be identified (1); more sensitive / accurate; colours do not mask each other (1).' },
  { l: 'f', q: 'The student burns ethanol and butanol to heat water. Predict which gives the bigger temperature rise per gram, and give **two** sources of error.', marks: 4, ms: 'Butanol (1); longer chain releases more energy per gram (1); errors: heat lost to surroundings (1); incomplete combustion / evaporation of alcohol / not stirring (1).', h: 1.3 },
], 13, { ht: true, p: true, subtitle: 'Specification 9.1C–9.23C • answer every part • 13 marks (part d is HT)' }), 'Full question');

// ======================= 29–30 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Give the colour of the precipitate formed when NaOH is added to solutions containing (a) Fe²⁺ and (b) Cu²⁺.', marks: 2, ms: '(a) green (1); (b) blue (1).', h: 0.8 },
  { n: '2', q: 'Describe the test for **carbonate** ions and its result.', marks: 2, ms: 'Add dilute acid (1); fizzes; gas turns limewater milky (1).', h: 0.8 },
  { n: '3', q: 'Draw the repeat unit of **poly(ethene)**.', marks: 2, ms: 'Two carbons joined by a single bond, each with two H (1); bonds extending through brackets with n (1).', h: 0.85 },
  { n: '4', q: '**HT** Write the ionic equation for the test for sulfate ions.', marks: 2, ht: true, ms: `${EQ.BaSO4}: species (1); state symbols (1).`, h: 0.8 },
  { n: '5', q: 'Write the formula of **propanoic acid** and name the alcohol that is oxidised to make it.', marks: 3, ms: 'C₂H₅COOH (1); propanol (1); oxidation (1 for stating the process).', h: 0.9 },
  { n: '6', q: 'Evaluate the use of **nanoparticles** of silver in socks and wound dressings.', marks: 6, levels: true, h: 1.45, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Nanoparticles are 1–100 nm across.',
    'They have a very large surface area to volume ratio, so silver nanoparticles are very effective.',
    'Silver is antibacterial: kills bacteria that cause smells and infections.',
    'Only a small mass is needed, so it is cost-effective.',
    'Risks: nanoparticles may wash out into rivers and harm aquatic organisms / useful bacteria.',
    'They may be absorbed through the skin or enter cells; long-term effects are unknown.',
    'More research and testing is needed before widespread use.',
    'Judgement: benefits for wound dressings may outweigh risks; for socks the benefit is smaller.',
  ], 'Level 3 answers explain both benefits and risks using the properties of nanoparticles AND reach a justified conclusion.');
}
D.homework('Answer every question. Question 4 is Higher tier. Use correct formulae.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3, R4, R5].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
assert.strictEqual(R1.total, 8); assert.strictEqual(R2.total, 6); assert.strictEqual(R3.total, 7); assert.strictEqual(R4.total, 7); assert.strictEqual(R5.total, 7);
assert(D.slideNo >= 28 && D.slideNo <= 34, 'slide count ' + D.slideNo);
console.log(`${EQLIST.length} equations asserted (atoms and charges)`);
const out = path.join(__dirname, 'EDX_1CH0_T9_SeparateChemistry2.pptx');
D.save(out).then(n => { console.log(SLIDES.join('\n')); });
