// build_4_7.js — AQA GCSE Chemistry (8462, separate science) 4.7 Organic chemistry, HIGHER TIER, one deck with grade 7–9 stretch.
// 4.7.1 crude oil, fuels and cracking; 4.7.2 alkenes, alcohols, carboxylic acids and esters; 4.7.3 synthetic and natural polymers.
// Template: aqa_sep_template.js (house style). Equation checker and drawing helpers spliced from ../../edexcel-chemistry/build_T9.js.
// Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_4_7.js
'use strict';
const path = require('path');
const assert = require('assert');
const T = require('./aqa_sep_template');
const { calc, C } = T;

const DECK = {
  topic: '4.7',
  title: 'Organic Chemistry',
  subtitle: 'Fuels and cracking, alkenes, alcohols, carboxylic acids, esters and polymers',
  specRange: '4.7.1–4.7.3',
  keywords: ['Crude oil', 'Cracking', 'Alkenes', 'Alcohols', 'Carboxylic acids', 'Esters', 'Polymers'],
};
const D = T.init(DECK);
const { line, arrow, label, box, SH } = D;
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= EQUATIONS: atoms balanced and asserted (from build_T9.js) =======================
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

// ======================= DRAWING HELPERS (from build_T9.js) =======================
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

// ======================= EQUATIONS for 4.7 (every one atom-balanced) =======================
// 4.7.1 combustion
eq('CH4 burn', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('C3H8 burn', [[1, 'C3H8', 'g'], [5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('C5H12 burn', [[1, 'C5H12', 'l'], [8, 'O2', 'g']], [[5, 'CO2', 'g'], [6, 'H2O', 'l']]);
eq('C8H18 burn', [[2, 'C8H18', 'l'], [25, 'O2', 'g']], [[16, 'CO2', 'g'], [18, 'H2O', 'l']]);
eq('C10H22 burn', [[2, 'C10H22', 'l'], [31, 'O2', 'g']], [[20, 'CO2', 'g'], [22, 'H2O', 'l']]);
eq('C12H26 burn', [[2, 'C12H26', 'l'], [37, 'O2', 'g']], [[24, 'CO2', 'g'], [26, 'H2O', 'l']]);
eq('C6H14 burn', [[2, 'C6H14', 'l'], [19, 'O2', 'g']], [[12, 'CO2', 'g'], [14, 'H2O', 'l']]);
// 4.7.1.4 cracking
eq('crack 1', [[1, 'C10H22', 'g']], [[1, 'C8H18', 'g'], [1, 'C2H4', 'g']]);
eq('crack 2', [[1, 'C16H34', 'g']], [[1, 'C10H22', 'g'], [1, 'C6H12', 'g']]);
eq('crack 3', [[1, 'C12H26', 'g']], [[1, 'C6H14', 'g'], [2, 'C3H6', 'g']]);
eq('crack 4', [[1, 'C16H34', 'g']], [[1, 'C10H22', 'g'], [3, 'C2H4', 'g']]);
eq('crack 5', [[1, 'C20H42', 'g']], [[1, 'C10H22', 'g'], [1, 'C2H4', 'g'], [1, 'C8H16', 'g']]);
eq('crack 6', [[1, 'C11H24', 'g']], [[1, 'C7H16', 'g'], [2, 'C2H4', 'g']]);
eq('crack 7', [[1, 'C14H30', 'g']], [[1, 'C10H22', 'g'], [1, 'C4H8', 'g']]);
eq('crack 8', [[1, 'C20H42', 'g']], [[1, 'C12H26', 'g'], [2, 'C2H4', 'g'], [1, 'C4H8', 'g']]);
eq('crack 9', [[1, 'C8H18', 'g']], [[1, 'C6H14', 'g'], [1, 'C2H4', 'g']]);
// 4.7.2 alkenes
eq('ethene burn', [[1, 'C2H4', 'g'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('ethene incomplete', [[1, 'C2H4', 'g'], [2, 'O2', 'g']], [[2, 'CO', 'g'], [2, 'H2O', 'l']]);
eq('ethene H2', [[1, 'C2H4', 'g'], [1, 'H2', 'g']], [[1, 'C2H6', 'g']]);
eq('ethene H2O', [[1, 'C2H4', 'g'], [1, 'H2O', 'g']], [[1, 'C2H5OH', 'g']]);
eq('ethene Br2', [[1, 'C2H4', 'g'], [1, 'Br2', 'aq']], [[1, 'C2H4Br2', 'l']]);
eq('propene H2', [[1, 'C3H6', 'g'], [1, 'H2', 'g']], [[1, 'C3H8', 'g']]);
eq('propene Br2', [[1, 'C3H6', 'g'], [1, 'Br2', 'aq']], [[1, 'C3H6Br2', 'l']]);
eq('propene H2O', [[1, 'C3H6', 'g'], [1, 'H2O', 'g']], [[1, 'C3H7OH', 'g']]);
eq('butene Cl2', [[1, 'C4H8', 'g'], [1, 'Cl2', 'g']], [[1, 'C4H8Cl2', 'l']]);
// alcohols
eq('ethanol Na', [[2, 'C2H5OH', 'l'], [2, 'Na', 's']], [[2, 'C2H5ONa', 'aq'], [1, 'H2', 'g']]);
eq('ethanol burn', [[1, 'C2H5OH', 'l'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'l']]);
eq('propanol burn', [[2, 'C3H7OH', 'l'], [9, 'O2', 'g']], [[6, 'CO2', 'g'], [8, 'H2O', 'l']]);
eq('butanol burn', [[1, 'C4H9OH', 'l'], [6, 'O2', 'g']], [[4, 'CO2', 'g'], [5, 'H2O', 'l']]);
eq('methanol burn', [[2, 'CH3OH', 'l'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('ethanol ox', [[1, 'C2H5OH', 'l'], [1, 'O2', 'g']], [[1, 'CH3COOH', 'aq'], [1, 'H2O', 'l']]);
eq('ferment', [[1, 'C6H12O6', 'aq']], [[2, 'C2H5OH', 'aq'], [2, 'CO2', 'g']]);
// carboxylic acids and esters
eq('acid carbonate', [[2, 'CH3COOH', 'aq'], [1, 'Na2CO3', 's']], [[2, 'CH3COONa', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('acid CaCO3', [[2, 'CH3COOH', 'aq'], [1, 'CaCO3', 's']], [[1, '(CH3COO)2Ca', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
eq('acid ionise', [[1, 'CH3COOH', 'aq']], [[1, 'CH3COO^-', 'aq'], [1, 'H^+', 'aq']], { rev: true });
eq('HCl ionise', [[1, 'HCl', 'aq']], [[1, 'H^+', 'aq'], [1, 'Cl^-', 'aq']]);
eq('ester', [[1, 'CH3COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'CH3COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('ester 2', [[1, 'HCOOH', 'l'], [1, 'CH3OH', 'l']], [[1, 'HCOOCH3', 'l'], [1, 'H2O', 'l']], { rev: true });
eq('ester 3', [[1, 'C2H5COOH', 'l'], [1, 'C2H5OH', 'l']], [[1, 'C2H5COOC2H5', 'l'], [1, 'H2O', 'l']], { rev: true });
// 4.7.3 polymers: one repeating unit (HT condensation and amino acids)
eq('polyester unit', [[1, 'HOCH2CH2OH', 'l'], [1, 'HOOC(CH2)4COOH', 's']], [[1, 'C8H12O4', 's'], [2, 'H2O', 'l']]);
eq('dipeptide', [[2, 'NH2CH2COOH', 'aq']], [[1, 'C4H8N2O3', 'aq'], [1, 'H2O', 'l']]);
// addition polymer: repeating unit has the same atoms as the monomer
[['C2H4', 'C2H4'], ['C3H6', 'C3H6'], ['C2H3Cl', 'C2H3Cl'], ['C2F4', 'C2F4']].forEach(([m, u]) => assert.deepStrictEqual(parseF(m).atoms, parseF(u).atoms));

// ======================= DATA (asserted) =======================
const AR = { C: 12, H: 1, O: 16, N: 14, Cl: 35.5, Br: 80, Na: 23, F: 19 };
const Mr = f => Object.entries(parseF(f).atoms).reduce((t, [k, v]) => t + AR[k] * v, 0);
const alkF = n => `C${n}H${2 * n + 2}`;
const isAlkane = f => { const a = parseF(f).atoms; return Object.keys(a).every(k => k === 'C' || k === 'H') && a.H === 2 * a.C + 2; };
const isAlkene = f => { const a = parseF(f).atoms; return Object.keys(a).every(k => k === 'C' || k === 'H') && a.H === 2 * a.C; };
['CH4', 'C2H6', 'C3H8', 'C4H10', 'C7H16', 'C9H20', 'C10H22', 'C20H42'].forEach(f => assert(isAlkane(f), f));
['C3H6', 'C2H6O', 'C4H8'].forEach(f => assert(!isAlkane(f), f));
['C2H4', 'C3H6', 'C4H8', 'C5H10', 'C6H12', 'C8H16'].forEach(f => assert(isAlkene(f), f));
assert.strictEqual(alkF(6), 'C6H14'); assert.strictEqual(alkF(10), 'C10H22');
// O2 needed for complete combustion of CnH2n+2: (3n+1)/2
const o2 = n => (3 * n + 1) / 2;
calc('O2 propane', o2(3), 5); calc('O2 octane', o2(8), 12.5); calc('O2 decane', o2(10), 15.5); calc('O2 dodecane', o2(12), 18.5);
// boiling points (data book, rounded) rise with chain length
const BP = [['CH₄', -162], ['C₂H₆', -89], ['C₃H₈', -42], ['C₄H₁₀', -1], ['C₆H₁₄', 69], ['C₈H₁₈', 126], ['C₁₀H₂₂', 174]];
BP.forEach((r, i) => { if (i) assert(r[1] > BP[i - 1][1]); });
// fractions
const FRACS = [['refinery gases', 'bottled gas (LPG)', '1–4', 'DCE8F7'], ['petrol', 'fuel for cars', '5–10', 'E3EEF9'], ['kerosene', 'jet fuel', '10–16', 'EFE6FA'],
  ['diesel oil', 'lorries, buses, trains', '14–20', 'F6E6F2'], ['heavy fuel oil', 'ships, power stations', '20–40', 'FBE6DA'], ['bitumen', 'roads and roofs', '40+', 'E8DCCB']];
// supply and demand (example figures, % of crude oil)
const SD = [['gases', 2, 4], ['petrol', 16, 27], ['kerosene', 13, 8], ['diesel', 19, 23], ['fuel oil +\nbitumen', 50, 38]];
calc('supply total', SD.reduce((t, r) => t + r[1], 0), 100); calc('demand total', SD.reduce((t, r) => t + r[2], 0), 100);
const REF = 250000;
const petrolMade = REF * 16 / 100, petrolNeed = REF * 27 / 100;
calc('petrol made', petrolMade, 40000); calc('petrol needed', petrolNeed, 67500); calc('petrol shortfall', petrolNeed - petrolMade, 27500);
calc('heavy surplus', REF * (50 - 38) / 100, 30000);
const HW_REF = 400000; calc('HW diesel shortfall', HW_REF * (23 - 19) / 100, 16000);
// atom economy of making ethanol
calc('Mr ethanol', Mr('C2H5OH'), 46); calc('Mr glucose', Mr('C6H12O6'), 180); calc('Mr ethene', Mr('C2H4'), 28);
const aeHyd = Mr('C2H5OH') / (Mr('C2H4') + Mr('H2O')) * 100, aeFer = 2 * Mr('C2H5OH') / Mr('C6H12O6') * 100;
calc('AE hydration', aeHyd, 100); calc('AE fermentation (1 dp)', Math.round(aeFer * 10) / 10, 51.1);
// ester Mr and polymer Mr
calc('Mr ethyl ethanoate', Mr('CH3COOC2H5'), 88);
calc('Mr ethanoic acid', Mr('CH3COOH'), 60);
calc('Mr poly(ethene) n = 5000', 5000 * Mr('C2H4'), 140000);
calc('Mr PVC unit', Mr('C2H3Cl'), 62.5);
calc('Mr glycine', Mr('NH2CH2COOH'), 75); calc('Mr dipeptide', Mr('C4H8N2O3'), 132);
calc('Mr tripeptide', 3 * 75 - 2 * 18, 189);
calc('water from polyester n = 100', 2 * 100, 200);
calc('Mr polyester unit', Mr('C8H12O4'), 172);

// ======================= deck-specific drawing =======================
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => tcell(String(c2), i, { bold: j === 0 && o.bold0 !== false, align: o.align || 'center', color: (o.colors || {})[`${i},${j}`] })))],
    { x, y, w, colW, rowH: o.rowH || 0.36, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
// row molecule: row [{a,u,d,uo,do}], bonds between row atoms (o.orders), optional left/right end atoms
function rowMol(s, x0, y0, row, o = {}) {
  const atoms = [], bonds = [], idx = [];
  const k0 = o.left ? 2 : 0;
  if (o.left) atoms.push([o.left, 0, 0]);
  row.forEach((r, i) => {
    const gx = k0 + 2 * i; idx.push(atoms.length); atoms.push([r.a || 'C', gx, 0]);
    if (r.u) { atoms.push([r.u, gx, -2]); bonds.push([idx[i], atoms.length - 1, r.uo || 1]); }
    if (r.d) { atoms.push([r.d, gx, 2]); bonds.push([idx[i], atoms.length - 1, r.do || 1]); }
  });
  row.forEach((r, i) => { if (i) bonds.push([idx[i - 1], idx[i], (o.orders || [])[i - 1] || 1]); });
  if (o.left) bonds.push([0, idx[0], 1]);
  const last = k0 + 2 * (row.length - 1);
  if (o.right) { atoms.push([o.right, last + 2, 0]); bonds.push([idx[row.length - 1], atoms.length - 1, 1]); }
  const g = o.g || 0.42;
  mol(s, x0, y0, atoms, bonds, { g, size: o.size });
  return { cx: i => x0 + (k0 + 2 * i) * g, x1: x0, x2: x0 + (last + (o.right ? 2 : 0)) * g, y: y0, g };
}
const H2 = { u: 'H', d: 'H' };
const ALK = n => Array.from({ length: n }, () => H2);
// repeating unit: brackets and n around a row of carbons with open bonds
function repeatUnit(s, info, nC, o = {}) {
  const xa = info.cx(0), xb = info.cx(nC - 1), y = info.y, ext = o.ext || 0.62, hh = o.hh || 0.62;
  line(s, xa - 0.13, y, xa - ext, y, C.ink, 1.25); line(s, xb + 0.13, y, xb + ext, y, C.ink, 1.25);
  [[xa - ext * 0.62, 1], [xb + ext * 0.62, -1]].forEach(([bx, d]) => {
    line(s, bx, y - hh, bx, y + hh, C.ink, 1.5); line(s, bx, y - hh, bx + d * 0.08, y - hh, C.ink, 1.5); line(s, bx, y + hh, bx + d * 0.08, y + hh, C.ink, 1.5);
  });
  label(s, xb + ext * 0.62 + 0.02, y + hh - 0.12, 0.3, '**n**', { size: 12, h: 0.28, align: 'left', color: C.blue });
}
function displayedAlkane(s, x, y, n, sp = 0.5, sz = 11) {
  for (let k = 0; k < n; k++) {
    const cx = x + k * sp;
    label(s, cx - 0.15, y - 0.14, 0.3, '**C**', { size: sz, h: 0.28 });
    if (k < n - 1) line(s, cx + 0.12, y, cx + sp - 0.12, y, C.ink, 1.25);
    label(s, cx - 0.15, y - 0.55, 0.3, 'H', { size: sz - 1, h: 0.26 }); line(s, cx, y - 0.3, cx, y - 0.14, C.ink, 1);
    label(s, cx - 0.15, y + 0.28, 0.3, 'H', { size: sz - 1, h: 0.26 }); line(s, cx, y + 0.14, cx, y + 0.3, C.ink, 1);
  }
  label(s, x - 0.55, y - 0.14, 0.3, 'H', { size: sz - 1, h: 0.26 }); line(s, x - 0.27, y, x - 0.12, y, C.ink, 1);
  const ex = x + (n - 1) * sp;
  label(s, ex + 0.25, y - 0.14, 0.3, 'H', { size: sz - 1, h: 0.26 }); line(s, ex + 0.12, y, ex + 0.27, y, C.ink, 1);
}
function chainBeads(s, x, y, n, col = C.blue, sp = 0.2) { for (let k = 0; k < n; k++) { if (k) line(s, x + (k - 1) * sp, y, x + k * sp, y, col, 1.5); ball(s, x + k * sp, y, 0.07, col, col); } }
function testTube(s, x, y, w, h, level, liq) {
  box(s, x, y, w, h, 'F7FAFD', null, { shape: SH.ROUNDED_RECTANGLE, r: 0.12 });
  if (level) box(s, x, y + h * (1 - level), w, h * level, liq, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.12 });
  box(s, x, y, w, h, null, C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.12, lw: 1.25 });
}
function eqBanner(s, x, y, w, t, o = {}) { eqn(s, x, y, w, t, Object.assign({ fill: C.ink, edge: C.ink, color: C.white, h: 0.5, size: 13 }, o)); }
function block(s, x, y, w, h, fill, edge, t, o = {}) { box(s, x, y, w, h, fill, edge, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 1.25 }); if (t) label(s, x, y, w, t, { size: o.size || 9.5, h, color: o.color || C.ink }); }
function glabel(s, x, y, w, t, o = {}) { label(s, x, y, w, t, Object.assign({ size: 10, h: 0.26, color: C.ink }, o)); }

const WAT = ['CFE4F7', '5B9BD5'];
// common molecules (displayed formulae built from rowMol)
const M = {
  methane: [[H2], { left: 'H', right: 'H' }],
  ethane: [ALK(2), { left: 'H', right: 'H' }],
  propane: [ALK(3), { left: 'H', right: 'H' }],
  butane: [ALK(4), { left: 'H', right: 'H' }],
  ethene: [[H2, H2], { orders: [2] }],
  propene: [[H2, { u: 'H' }, H2], { orders: [2, 1], right: 'H' }],
  butene: [[H2, { u: 'H' }, H2, H2], { orders: [2, 1, 1], right: 'H' }],
  pentene: [[H2, { u: 'H' }, H2, H2, H2], { orders: [2, 1, 1, 1], right: 'H' }],
  dibromoethane: [[{ u: 'Br', d: 'H' }, { u: 'Br', d: 'H' }], { left: 'H', right: 'H' }],
  ethanolA: [[...ALK(2)], { left: 'H', right: 'O', rightH: true }],
};
// alcohol / acid / ester drawn with explicit atoms so the O–H bond is shown
function alcohol(s, x0, y0, n, g = 0.36, size = 11) {
  const atoms = [['H', 0, 0]], bonds = [];
  for (let i = 0; i < n; i++) { const gx = 2 + 2 * i, k = atoms.length; atoms.push(['C', gx, 0], ['H', gx, -2], ['H', gx, 2]); bonds.push([k, k + 1, 1], [k, k + 2, 1], [i ? k - 3 : 0, k, 1]); }
  const last = atoms.length - 3, ox = 2 * n + 2; atoms.push(['O', ox, 0], ['H', ox + 2, 0]); bonds.push([last, atoms.length - 2, 1], [atoms.length - 2, atoms.length - 1, 1]);
  mol(s, x0, y0, atoms, bonds, { g, size }); return x0 + (ox + 2) * g;
}
function acid(s, x0, y0, n, g = 0.36, size = 11) {
  const atoms = [['H', 0, 0]], bonds = [];
  let prev = 0;
  for (let i = 0; i < n - 1; i++) { const gx = 2 + 2 * i, k = atoms.length; atoms.push(['C', gx, 0], ['H', gx, -2], ['H', gx, 2]); bonds.push([k, k + 1, 1], [k, k + 2, 1], [prev, k, 1]); prev = k; }
  const cx = 2 + 2 * (n - 1), k = atoms.length; atoms.push(['C', cx, 0], ['O', cx, -2], ['O', cx + 2, 0], ['H', cx + 4, 0]);
  bonds.push([prev, k, 1], [k, k + 1, 2], [k, k + 2, 1], [k + 2, k + 3, 1]);
  mol(s, x0, y0, atoms, bonds, { g, size }); return x0 + (cx + 4) * g;
}
function draw(s, key, x0, y0, g, size) { const [row, o] = M[key]; return rowMol(s, x0, y0, row, Object.assign({ g, size }, o)); }
// bar chart helper
function bars(s, x0, y0, w, h, cats, series, cols, o = {}) {
  const max = o.max, nC = cats.length, gw = w / nC, bw = (gw - 0.2) / series.length;
  line(s, x0, y0 + h, x0 + w, y0 + h, C.ink, 1.25); line(s, x0, y0, x0, y0 + h, C.ink, 1.25);
  (o.ticks || []).forEach(t => { const y = y0 + h - t / max * h; line(s, x0 - 0.05, y, x0, y, C.ink, 1); label(s, x0 - 0.5, y - 0.12, 0.42, String(t), { size: 9, h: 0.24, align: 'right' }); if (t) line(s, x0, y, x0 + w, y, 'E3DCEE', 0.5, { dash: 'dash' }); });
  cats.forEach((c, i) => {
    series.forEach((ser, j) => { const v = ser[i], bh = Math.abs(v) / max * h, bx = x0 + i * gw + 0.1 + j * bw; const by = v >= 0 ? y0 + h - bh : y0 + h; box(s, bx, by, bw - 0.04, bh, cols[j], null); if (o.values) label(s, bx - 0.05, v >= 0 ? by - 0.22 : by + bh, bw + 0.06, String(v), { size: 8.5, h: 0.2, color: C.ink }); });
    label(s, x0 + i * gw, y0 + h + (o.labY || 0.04), gw, c, { size: 9, h: 0.4, valign: 'top' });
  });
}
function vlabel(s, cx, cy, len, t) { label(s, cx - len / 2, cy - 0.15, len, t, { size: 9.5, h: 0.3, rotate: 270 }); }
function legend(s, x, y, items) { items.forEach(([t, c], i) => { box(s, x + i * 1.35, y + 0.05, 0.18, 0.18, c, null); label(s, x + i * 1.35 + 0.24, y, 1.05, t, { size: 9.5, h: 0.28, align: 'left' }); }); }

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Organic Chemistry',
  rows: [
    { icon: '§', text: 'Specification 4.7.1–4.7.3 • the full separate-science (8462) topic, not the Trilogy subset' },
    { icon: '★', text: 'Higher Tier throughout • HT-only content flagged • grade 7–9 stretch slides' },
    { icon: '2', text: 'Paper 2 • every equation, formula and number in this deck is checked' },
  ],
  footer: 'AQA GCSE Chemistry 8462 • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'Separate-science version of Topic 7. Combined Science (8464) only examines 4.7.1 (crude oil, fractions, combustion, cracking). Chemistry 8462 adds 4.7.2 reactions of alkenes, alcohols, carboxylic acids and esters, and 4.7.3 synthetic and natural polymers. HT-only statements: weak-acid ionisation of carboxylic acids (4.7.2.3), condensation polymerisation (4.7.3.2) and amino acids (4.7.3.3).',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '4.7.1.1–2', text: 'Describe **crude oil**, the **alkanes** (CₙH₂ₙ₊₂) and **fractional distillation**.' },
  { code: '4.7.1.3', text: 'Explain how **boiling point, viscosity** and **flammability** depend on chain length; balance **combustion** equations.' },
  { code: '4.7.1.4', text: 'Describe **cracking**, balance cracking equations and explain **why** it is needed.' },
  { code: '4.7.2.1', text: 'Describe **alkenes** (CₙH₂ₙ) and their reactions with **oxygen, hydrogen, water** and **halogens**.' },
  { code: '4.7.2.2', text: 'Describe the **alcohols**, their reactions and uses, and **fermentation**.' },
  { code: '4.7.2.3–4', text: 'Describe **carboxylic acids** (weak acids) and how **esters** are made.', ht: true },
  { code: '4.7.3.1–2', text: 'Draw **addition** and **condensation** polymers from their monomers.', ht: true },
  { code: '4.7.3.3–4', text: 'Describe **amino acids**, **proteins**, **DNA**, **starch** and **cellulose**.', ht: true },
], { subtitle: 'Specification 4.7.1–4.7.3 • by the end of this topic you can…', notes: 'HT pills mark objectives that contain Higher-only statements: 4.7.2.3 (weak acids, partial ionisation), 4.7.3.2 condensation polymerisation, 4.7.3.3 amino acids. The whole deck is Higher tier.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
{
  const s = D.contentHeader('Where this fits', 'Separate science (8462) versus Combined Science: Trilogy (8464)', { tag: 'Context' });
  const nodes = [
    ['4.7.1.1', 'Crude oil, hydrocarbons and alkanes', 'BOTH'], ['4.7.1.2', 'Fractional distillation and petrochemicals', 'BOTH'],
    ['4.7.1.3', 'Properties of hydrocarbons; combustion', 'BOTH'], ['4.7.1.4', 'Cracking and alkenes', 'BOTH'],
    ['4.7.2.1', 'Structure and reactions of alkenes', 'CHEM'], ['4.7.2.2', 'Alcohols and fermentation', 'CHEM'],
    ['4.7.2.3', 'Carboxylic acids (weak acids HT)', 'CHEM'], ['4.7.2.4', 'Esters', 'CHEM'],
    ['4.7.3.1', 'Addition polymerisation', 'CHEM'], ['4.7.3.2', 'Condensation polymerisation (HT)', 'CHEM'],
    ['4.7.3.3', 'Amino acids and proteins (HT)', 'CHEM'], ['4.7.3.4', 'DNA and other natural polymers', 'CHEM'],
  ];
  nodes.forEach(([c, t, k], i) => {
    const y = 1.3 + i * 0.41, both = k === 'BOTH';
    box(s, 0.45, y, 7.4, 0.36, both ? C.cardBlue : 'FBEFF1', both ? C.line : 'F0C9CE', { shape: SH.ROUNDED_RECTANGLE, r: 0.04, lw: 0.75 });
    label(s, 0.55, y, 0.95, `**${c}**`, { size: 10.5, h: 0.36, align: 'left', color: C.blue });
    label(s, 1.5, y, 4.6, t, { size: 11, h: 0.36, align: 'left' });
    D.pill(s, 6.15, y + 0.03, both ? 'BOTH COURSES' : 'CHEMISTRY ONLY', both ? C.blue : C.red, 1.6);
  });
  D.card(s, 8.1, 1.3, 4.78, 2.35, 'What your old deck covered', [
    'The Trilogy deck stops at **4.7.1**: crude oil, fractions, combustion, cracking and the bromine-water test.',
    'In separate chemistry this is only **one third** of the topic.',
  ]);
  D.card(s, 8.1, 3.8, 4.78, 1.55, 'How this is assessed', [
    '**Paper 2** • 1 h 45 min • 100 marks • Higher tier.',
    'Organic questions often link to **4.4 acids**, **4.3 Mr** and **4.9** atmosphere.',
  ], { fill: C.cream, border: 'F1D9A8', headColor: C.orange });
  D.card(s, 8.1, 5.5, 4.78, 0.75, null, ['Red rows are **new** in this deck: about half of the slides.'], { fill: 'FBEFF1', border: 'F0C9CE' });
  D.notes(s, 'AQA 8462 subject content 4.7 Organic chemistry. Trilogy (8464) 5.7 contains only 5.7.1 (= 4.7.1). The whole of 4.7.2 and 4.7.3 is chemistry only. Paper 2 of 8462: 1 h 45 min, 100 marks, 50% of the GCSE; topics 4.6–4.10.');
  reg(s, 'Where this fits');
}

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '4.2 Bonding', q: 'What type of bond holds the atoms in a hydrocarbon molecule together? How many bonds does carbon form?' },
  { from: '4.2 Structure', q: 'Why do simple molecular substances have **low boiling points**?' },
  { from: '4.3 Quantitative', q: 'Calculate the Mr of ethanol, C₂H₅OH. (C = 12, H = 1, O = 16)' },
  { from: '4.1 Equations', q: 'Balance:  CH₄ + O₂ → CO₂ + H₂O' },
  { from: '4.4 Acids', q: 'What ion do all acids release in water? What is a **weak** acid?' },
  { from: '4.6 Equilibria', q: 'What does the symbol ⇌ mean?' },
], { subtitle: 'Prior knowledge this topic builds on • 6 minutes', notes: 'Answers: 1 covalent bonds; 4 bonds. 2 weak intermolecular forces need little energy to overcome (the covalent bonds are not broken). 3 Mr = 2(12) + 6(1) + 16 = 46. 4 CH₄ + 2O₂ → CO₂ + 2H₂O. 5 H⁺ ions; a weak acid is only partially ionised in water. 6 a reversible reaction (can reach equilibrium).' }), 'Retrieval starter');

// ======================= 4.7.1.1 CRUDE OIL =======================
reg(D.contentSlide({
  title: 'Crude oil and hydrocarbons', subtitle: 'Specification 4.7.1.1 • a finite resource made from ancient biomass', tag: '4.7.1.1',
  caption: 'crude oil forms over millions of years from plankton buried in mud',
  draw: (s, p) => {
    const st = [['sea with plankton and algae', 'CFE4F7'], ['remains buried in mud on the sea bed', 'D9CBB0'], ['more layers: heat and pressure, no oxygen', 'BFA987'], ['crude oil trapped in porous rock', '4A3A2A']];
    st.forEach(([t, c], i) => {
      const y = 1.55 + i * 1.08;
      box(s, 0.8, y, 2.6, 0.8, c, '6B6B6B', { lw: 0.75 });
      if (i < 3) arrow(s, 2.1, y + 0.8, 2.1, y + 1.08, C.ink, 1.5);
      label(s, 3.6, y + 0.1, 2.8, t, { size: 11, h: 0.6, align: 'left' });
    });
    for (let k = 0; k < 9; k++) ball(s, 1.0 + k * 0.27, 1.85 + (k % 2) * 0.2, 0.05, '3E7F2E', '3E7F2E');
    for (let k = 0; k < 6; k++) oval(s, 1.15 + k * 0.4, 5.2 + (k % 2) * 0.15, 0.22, 0.12, '111111', null);
  },
  head: 'Key ideas',
  lines: [
    '**Crude oil** is a finite resource found in rocks: the remains of ancient biomass, mainly **plankton**, buried in mud.',
    'It is a **mixture** of a very large number of compounds.',
    'Most of them are **hydrocarbons**: molecules made of **hydrogen and carbon atoms only**.',
    'Most of the hydrocarbons are **alkanes**.',
  ],
  worked: { head: 'Watch the wording', q: 'Is ethanol, C₂H₅OH, a hydrocarbon?', steps: [['Check', 'which elements are present: C, H **and O**'], ['Rule', 'a hydrocarbon has C and H **only**'], ['Answer', 'No: it contains oxygen']] },
  qc: 'Why is crude oil described as **finite**? Why is it a **mixture** and not a compound?',
  notes: 'Answers: finite because it is being used far faster than it forms (millions of years), so it will run out. Mixture: many different compounds, not chemically joined, can be separated by physical means (fractional distillation). Exam trap: "hydrogen and carbon only" – "only" earns the mark.',
}), 'Crude oil');

// ======================= ALKANES =======================
reg(D.contentSlide({
  title: 'The alkanes: a homologous series', subtitle: 'Specification 4.7.1.1 • general formula CₙH₂ₙ₊₂ • saturated', tag: '4.7.1.1',
  caption: 'displayed formulae of the first four alkanes: every line is a single covalent bond',
  draw: (s, p) => {
    [['methane', 'CH₄', 'methane'], ['ethane', 'C₂H₆', 'ethane'], ['propane', 'C₃H₈', 'propane'], ['butane', 'C₄H₁₀', 'butane']].forEach(([k, f, n], i) => {
      const y = 1.95 + i * 1.08;
      label(s, 0.6, y - 0.18, 1.2, `**${n}**`, { size: 11, h: 0.24, align: 'left' });
      label(s, 0.6, y + 0.06, 1.2, f, { size: 11, h: 0.24, align: 'left', color: C.blue, bold: true });
      draw(s, k, 2.0, y, 0.22, 10);
    });
  },
  head: 'Key ideas',
  lines: [
    'Alkanes have the general formula **CₙH₂ₙ₊₂**.',
    'They are **saturated**: every carbon–carbon bond is a **single** bond; the molecules hold as many H atoms as possible.',
    'A **homologous series** has the same general formula, **similar chemical properties** and a **trend** in physical properties; each member differs by **CH₂**.',
    'Learn names and formulae of the first four: **m**ethane, **e**thane, **p**ropane, **b**utane.',
  ],
  worked: { head: 'Worked example', q: 'Give the formula of the alkane with 12 carbon atoms.', steps: [['Rule', 'H = 2n + 2'], ['Substitute', 'H = 2 × 12 + 2 = 26'], ['Answer', 'C₁₂H₂₆']] },
  qc: 'Write the formula of the alkane with **7** carbons, and the number of carbons in the alkane with **42** hydrogens.',
  notes: 'Answers: C₇H₁₆; 2n + 2 = 42 so n = 20 (C₂₀H₄₂). AQA only expects the first four names, but students must be able to apply CₙH₂ₙ₊₂ to any value of n.',
}), 'Alkanes');

// ======================= IS IT AN ALKANE? (stretch) =======================
{
  const s = D.contentHeader('Is it an alkane?', 'Specification 4.7.1.1 • apply CₙH₂ₙ₊₂ to unfamiliar formulae', { stretch: true, tag: '4.7.1.1' });
  const rows = [['C₉H₂₀', 'C, H only', '2(9) + 2 = 20', '!!Yes!!'], ['C₃H₆', 'C, H only', '2(3) + 2 = 8 ≠ 6', 'No: an alkene (CₙH₂ₙ)'], ['C₂H₆O', 'contains O', '—', 'No: not a hydrocarbon'],
    ['C₁₀H₂₂', 'C, H only', '2(10) + 2 = 22', '!!Yes!!'], ['C₄H₈', 'C, H only', '2(4) + 2 = 10 ≠ 8', 'No: an alkene'], ['C₂₀H₄₂', 'C, H only', '2(20) + 2 = 42', '!!Yes!!']];
  ['C9H20', 'C10H22', 'C20H42'].forEach(f => assert(isAlkane(f))); ['C3H6', 'C2H6O', 'C4H8'].forEach(f => assert(!isAlkane(f)));
  s.addTable([['Formula', 'Elements', 'Test H = 2n + 2', 'Alkane?'].map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: T.rich(c2, { fontSize: 12, color: C.text }), options: { fill: { color: i % 2 ? C.white : C.cardBlue }, bold: j === 0 } })))],
    { x: 0.45, y: 1.35, w: 7.6, colW: [1.4, 1.6, 2.1, 2.5], rowH: 0.5, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 8.3, 1.35, 4.58, 2.4, 'Two-step test', ['1  Only **C and H**? If not, it is not a hydrocarbon.', '2  Does **H = 2n + 2**? If yes, alkane. If **H = 2n**, it could be an **alkene**.']);
  D.workedSteps(s, 8.3, 3.9, 4.58, 2.3, 'Grade 9 move', 'A hydrocarbon has Mr = 142. It is an alkane. Find its formula.', [['Equation', 'Mr = 12n + (2n + 2) = 14n + 2'], ['Solve', '14n + 2 = 142, so n = 10'], ['Answer', 'C₁₀H₂₂']]);
  calc('Mr C10H22', Mr('C10H22'), 142); calc('n from Mr 142', (142 - 2) / 14, 10);
  D.quickCheck(s, 'An alkane has Mr = **72**. Find its formula.');
  D.notes(s, 'Quick check: 14n + 2 = 72, n = 5, C₅H₁₂ (pentane). The Mr method is a common grade 8–9 discriminator.');
  calc('n from Mr 72', (72 - 2) / 14, 5); calc('Mr C5H12', Mr('C5H12'), 72);
  reg(s, 'Is it an alkane?');
}

// ======================= RECAP 1 =======================
const RC = [];
RC.push(D.recapSlide(1, 'Specification 4.7.1.1 • crude oil and alkanes', [
  { q: 'Crude oil is a mixture of hydrocarbons. (a) What is meant by a **hydrocarbon**? (b) Name the homologous series that most of these hydrocarbons belong to.', marks: 2, ms: '(a) a compound of hydrogen and carbon (atoms) only (1). (b) alkanes (1).' },
  { q: 'Pentane is the fifth alkane. Give its molecular formula and draw its displayed formula.', marks: 2, ms: 'C₅H₁₂ (1); displayed formula with 5 C in a chain, all single bonds, 12 H each with one bond (1).' },
  { q: 'Explain why alkanes are described as **saturated** and why they are called a **homologous series**.', marks: 3, ms: 'only single (C–C) bonds / no C=C (1); same general formula / differ by CH₂ (1); similar chemical properties or trend in physical properties (1).' },
]));
reg(RC[0].s, 'Recap 1');

// ======================= FRACTIONAL DISTILLATION =======================
reg(D.contentSlide({
  title: 'Fractional distillation of crude oil', subtitle: 'Specification 4.7.1.2 • separating the mixture by boiling point', tag: '4.7.1.2',
  caption: 'fractionating column: hot at the bottom, cooler at the top',
  draw: (s, p) => {
    const x0 = 1.15, w = 1.4, top = 1.55, bot = 5.4, n = FRACS.length, hh = (bot - top) / n;
    box(s, x0, top, w, bot - top, 'F4F4F4', '4A5262', { lw: 1.75 });
    FRACS.forEach(([f, u, cn, col], i) => {
      const y = top + i * hh;
      box(s, x0, y, w, hh, col, null);
      if (i) line(s, x0, y, x0 + w, y, '4A5262', 1);
      arrow(s, x0 + w, y + hh / 2, x0 + w + 0.4, y + hh / 2, C.ink, 1.5);
      label(s, x0 + w + 0.45, y + 0.02, 2.2, `**${f}**`, { size: 10.5, h: 0.3, align: 'left' });
      label(s, x0 + w + 0.45, y + 0.28, 2.6, `${u} • C${cn}`, { size: 9, h: 0.28, align: 'left', color: C.grey });
    });
    box(s, x0 - 0.75, bot - 0.55, 0.6, 0.5, 'F6C9A8', 'B8730A', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, x0 - 0.8, bot - 0.55, 0.7, 'heater', { size: 9, h: 0.5 });
    arrow(s, x0 - 0.15, bot - 0.3, x0, bot - 0.3, C.red, 2.5);
    label(s, 0.5, 4.3, 0.75, 'crude oil vapour', { size: 9, h: 0.5, color: C.red });
    arrow(s, 0.85, 4.15, 0.85, 1.9, C.orange, 2); label(s, 0.5, 1.6, 0.75, 'cooler', { size: 9, h: 0.25, color: C.orange });
  },
  head: 'How it works',
  lines: [
    'Crude oil is **heated** until most of it evaporates; the vapour enters near the bottom of the column.',
    'The column has a **temperature gradient**: **hot at the bottom**, **cooler at the top**.',
    'Vapour rises; each hydrocarbon **condenses** when it reaches a level **below its boiling point** and is piped off.',
    'Each **fraction** is a mixture of molecules with a **similar number of carbon atoms** and similar boiling points.',
  ],
  worked: { head: 'Exam move', q: 'Why do refinery gases leave at the top?', steps: [['Molecules', 'smallest (1–4 carbons)'], ['Boiling point', 'lowest: below the top temperature'], ['Answer', 'they never condense, so leave as gases']], size: 11 },
  qc: 'Say **condense**, not "settle" or "sink". Why is bitumen removed at the **bottom**?',
  notes: 'Quick check: bitumen molecules are the largest (40+ carbons) with the highest boiling points, so they do not evaporate / condense straight away at the hot bottom. Marking point commonly missed: "fractions condense at different heights because they have different boiling points".',
}), 'Fractional distillation');

// ======================= FRACTIONS & USES =======================
{
  const s = D.contentHeader('Fractions, fuels and feedstock', 'Specification 4.7.1.2 • modern life depends on crude oil', { tag: '4.7.1.2' });
  s.addTable([['Fraction', 'Carbon atoms', 'Main use'].map(HDR), ...FRACS.map(([f, u, cn], i) => [tcell(f, i, { bold: true }), tcell(cn, i), tcell(u, i)])],
    { x: 0.45, y: 1.35, w: 6.6, colW: [2.0, 1.5, 3.1], rowH: 0.45, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 7.3, 1.35, 5.58, 2.1, 'Fuels', ['Many fractions are **fuels**: petrol, diesel oil, kerosene, heavy fuel oil and liquefied petroleum gases (LPG).', 'Burning them releases the energy for transport, heating and electricity.']);
  D.card(s, 7.3, 3.6, 5.58, 2.6, 'Feedstock for the petrochemical industry', ['Fractions are processed to make **solvents, lubricants, polymers, detergents** and many other useful materials.',
    'Carbon can form **families of similar compounds** with chains and rings, so a huge variety of natural and synthetic carbon compounds exists.'], { fill: C.cream, border: 'F1D9A8', headColor: C.orange });
  box(s, 0.45, 4.6, 6.6, 1.6, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05, lw: 0.75 });
  label(s, 0.65, 4.68, 6.2, '**Memory chain, top to bottom:**  "**G**reat **P**eople **K**now **D**iesel **F**uels **B**urn"', { size: 11.5, h: 0.4, align: 'left' });
  label(s, 0.65, 5.1, 6.2, 'gases • petrol • kerosene • diesel oil • (heavy) fuel oil • bitumen', { size: 11, h: 0.35, align: 'left', color: C.blue });
  label(s, 0.65, 5.5, 6.2, 'Order matters in exams: you may be asked which fraction has the **highest boiling point** (bitumen).', { size: 11, h: 0.6, align: 'left' });
  D.quickCheck(s, 'Name **two** products of the petrochemical industry that are not fuels.');
  D.notes(s, 'Spec 4.7.1.2: fuels named in the spec: petrol, diesel oil, kerosene, heavy fuel oil, LPG. Useful materials: solvents, lubricants, polymers, detergents. Quick check: any two of solvents, lubricants, polymers (plastics), detergents.');
  reg(s, 'Fractions and uses');
}

// ======================= PROPERTIES vs CHAIN LENGTH =======================
reg(D.contentSlide({
  title: 'Properties depend on chain length', subtitle: 'Specification 4.7.1.3 • boiling point, viscosity and flammability', tag: '4.7.1.3',
  caption: 'boiling points of straight-chain alkanes (data-book values, rounded)',
  draw: (s, p) => {
    const x0 = 1.35, y0 = 1.65, w = 4.8, h = 3.1, min = -200, max = 200, Y = v => y0 + h - (v - min) / (max - min) * h;
    line(s, x0, y0, x0, y0 + h, C.ink, 1.25); line(s, x0, Y(0), x0 + w, Y(0), C.ink, 1.25);
    [-200, -100, 0, 100, 200].forEach(t => { line(s, x0 - 0.05, Y(t), x0, Y(t), C.ink, 1); label(s, x0 - 0.55, Y(t) - 0.12, 0.48, String(t), { size: 9, h: 0.24, align: 'right' }); });
    vlabel(s, 0.68, y0 + h / 2, 2.0, 'boiling point / °C');
    const bw = w / BP.length;
    BP.forEach(([f, v], i) => {
      const bx = x0 + i * bw + 0.1, top = Math.min(Y(v), Y(0)), bh = Math.abs(Y(v) - Y(0));
      box(s, bx, top, bw - 0.2, bh, v < 0 ? 'A9C8F0' : 'F5B27A', null);
      label(s, bx - 0.1, v < 0 ? Y(v) + 0.02 : Y(v) - 0.24, bw, String(v), { size: 9, h: 0.22, bold: true });
      label(s, bx - 0.1, y0 + h + 0.05, bw, f, { size: 9, h: 0.26 });
    });
    label(s, x0, y0 + h + 0.32, w, 'number of carbon atoms increases →', { size: 10, h: 0.26, italic: true });
    D.card(s, 0.75, 5.3, 5.5, 0.6, null, ['Blue: gas at 20 °C   •   orange: liquid at 20 °C'], { size: 10 });
  },
  head: 'As the chain gets longer…',
  lines: [
    '**Boiling point increases**: larger molecules have stronger intermolecular forces.',
    '**Viscosity increases**: the liquid flows less easily (thicker, like bitumen).',
    '**Flammability decreases**: harder to ignite; burns with a smokier flame.',
    'Short-chain hydrocarbons are **more useful as fuels**: low boiling point, flow easily, ignite easily.',
  ],
  worked: { head: 'Use the data', q: 'Which alkanes in the chart are gases at room temperature (20 °C)?', steps: [['Rule', 'gas if boiling point is below 20 °C'], ['Read', 'CH₄, C₂H₆, C₃H₈, C₄H₁₀ all boil below 20 °C'], ['Answer', 'methane, ethane, propane and butane']] },
  qc: 'Describe the trend in **viscosity** from petrol to bitumen.',
  notes: 'Spec 4.7.1.3: students should know how boiling point, viscosity and flammability change with size and how this influences use as fuels. Quick check: viscosity increases (bitumen is the most viscous). Data: CH₄ −162, C₂H₆ −89, C₃H₈ −42, C₄H₁₀ −1, C₆H₁₄ 69, C₈H₁₈ 126, C₁₀H₂₂ 174 °C.',
}), 'Properties vs size');

// ======================= INTERMOLECULAR FORCES (stretch) =======================
{
  const s = D.contentHeader('Why boiling point rises: intermolecular forces', 'Specification 4.7.1.3 with 4.2.2.4 • explaining the trend at grade 7–9', { stretch: true, tag: '4.7.1.3' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'short molecules touch at fewer points than long ones');
  label(s, 0.7, 1.45, 2.7, '**short chains** (e.g. C₅)', { size: 11, h: 0.3 });
  label(s, 3.55, 1.45, 2.8, '**long chains** (e.g. C₁₆)', { size: 11, h: 0.3 });
  [[0.9, 2.1], [1.95, 2.5], [1.0, 3.2], [2.2, 3.6], [1.2, 4.3], [2.1, 4.9]].forEach(([x, y]) => chainBeads(s, x, y, 5, C.blue, 0.2));
  [0, 1, 2, 3, 4, 5, 6].forEach(k => chainBeads(s, 3.7, 2.05 + k * 0.48, 13, 'B8730A', 0.2));
  [0, 1, 2, 3, 4, 5].forEach(k => { for (let j = 0; j < 12; j += 2) line(s, 3.75 + j * 0.2, 2.12 + k * 0.48, 3.75 + j * 0.2, 2.46 + k * 0.48, C.red, 0.75, { dash: 'sysDot' }); });
  label(s, 3.6, 5.45, 2.8, '!!red dots!! = intermolecular forces', { size: 9.5, h: 0.25 });
  D.card(s, 6.8, 1.3, 6.08, 2.65, 'The grade 9 explanation', [
    'Boiling **does not break covalent bonds** inside the molecules: it overcomes the **intermolecular forces** between them.',
    'Longer molecules have **more contact** (greater surface area), so the intermolecular forces are **stronger**.',
    'More **energy** is needed to overcome them, so the boiling point is **higher**.',
  ]);
  D.workedSteps(s, 6.8, 4.1, 6.08, 2.15, 'Mark-scheme language', 'Explain why C₁₀H₂₂ has a higher boiling point than C₅H₁₂. [3]', [['Size', 'C₁₀H₂₂ is a larger molecule'], ['Forces', 'stronger intermolecular forces (between molecules)'], ['Answer', 'more energy needed to overcome them']]);
  D.quickCheck(s, 'A student writes "the bonds are stronger in bigger molecules". Why does this lose the mark?');
  D.notes(s, 'Quick check: "bonds" suggests covalent bonds within molecules are broken. They are not: only the forces BETWEEN molecules are overcome. Students must say "intermolecular forces" or "forces between molecules". Spec link 4.2.2.4.');
  reg(s, 'Intermolecular forces');
}

// ======================= COMBUSTION =======================
reg(D.contentSlide({
  title: 'Combustion of hydrocarbon fuels', subtitle: 'Specification 4.7.1.3 • complete combustion releases energy', tag: '4.7.1.3',
  caption: 'complete combustion: the carbon and hydrogen in the fuel are both oxidised',
  draw: (s, p) => {
    eqBanner(s, 0.7, 1.55, 5.6, 'hydrocarbon + oxygen → carbon dioxide + water');
    ['CH4 burn', 'C3H8 burn', 'C5H12 burn'].forEach((k, i) => eqn(s, 0.9, 2.35 + i * 0.6, 5.2, EQ[k], { size: 13 }));
    label(s, 0.7, 4.3, 5.6, '**Oxidation**: C → CO₂ and H → H₂O.  The reaction is **exothermic**.', { size: 11.5, h: 0.35 });
    box(s, 0.8, 4.75, 2.6, 0.9, 'FBEFF1', 'F0C9CE', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.78, 2.5, '**Incomplete** (limited O₂)', { size: 10.5, h: 0.3 });
    label(s, 0.85, 5.08, 2.5, 'CO (toxic) and C (soot)', { size: 10, h: 0.5 });
    box(s, 3.6, 4.75, 2.6, 0.9, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 3.65, 4.78, 2.5, '**Test the products**', { size: 10.5, h: 0.3 });
    label(s, 3.65, 5.08, 2.5, 'CO₂ turns limewater milky; water turns cobalt chloride paper pink', { size: 9.5, h: 0.55 });
  },
  head: 'Balancing in three moves',
  lines: [
    '1  **C**: number of CO₂ = number of C atoms.',
    '2  **H**: number of H₂O = H atoms ÷ 2.',
    '3  **O**: count O atoms on the right, then halve to get O₂.',
    'Leave **O₂ until last**: it is the only element on its own.',
  ],
  worked: { head: 'Worked example', q: 'Balance the complete combustion of propane, C₃H₈.', steps: [['C', '3 C → 3CO₂'], ['H', '8 H → 4H₂O'], ['O', 'right: 6 + 4 = 10 O → 5O₂'], ['Answer', EQ['C3H8 burn']]] },
  qc: 'Balance the complete combustion of **pentane**, C₅H₁₂.',
  notes: 'Answer: ' + EQ['C5H12 burn'] + '. Spec 4.7.1.3 asks students to write balanced equations for the complete combustion of hydrocarbons with a given formula. Incomplete combustion details are in 4.9.3.1 (atmospheric pollutants) and are included for context.',
}), 'Combustion');

// ======================= HALVES x2 (stretch) =======================
{
  const s = D.contentHeader('Odd numbers of O atoms: the "double it" trick', 'Specification 4.7.1.3 • balancing alkanes with an even number of carbons', { stretch: true, tag: '4.7.1.3' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 2.55, 'Worked example: octane, C₈H₁₈', null, [['C and H', 'C₈H₁₈ + ? O₂ → 8CO₂ + 9H₂O'], ['O count', 'right side: 16 + 9 = 25 O atoms → 12½ O₂'], ['Double', 'multiply every term by 2'], ['Answer', EQ['C8H18 burn']]], { size: 12 });
  D.card(s, 6.8, 1.3, 6.08, 2.55, 'A rule you can prove (grade 9)', [
    'For CₙH₂ₙ₊₂:  CO₂ = **n**,  H₂O = **n + 1**.',
    'O atoms needed = 2n + (n + 1) = **3n + 1**, so O₂ = **(3n + 1) ÷ 2**.',
    'If n is **even**, 3n + 1 is odd: you get a half, so **double** the equation.',
    `Check: n = 8 → (24 + 1) ÷ 2 = **${o2(8)}** O₂ ✓`,
  ]);
  s.addTable([['Alkane', 'O₂ per molecule', 'Balanced equation (whole numbers)'].map(HDR),
    ...[['C₆H₁₄', o2(6), EQ['C6H14 burn']], ['C₁₀H₂₂', o2(10), EQ['C10H22 burn']], ['C₁₂H₂₆', o2(12), EQ['C12H26 burn']]].map((r, i) => r.map((c2, j) => tcell(String(c2), i, { bold: j === 0 })))],
    { x: 0.45, y: 4.0, w: 12.43, colW: [1.6, 2.2, 8.63], rowH: 0.52, fontFace: 'Calibri', fontSize: 12, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  calc('O2 hexane', o2(6), 9.5);
  D.quickCheck(s, 'Use (3n + 1) ÷ 2 to find how many O₂ molecules burn **one** molecule of C₂₀H₄₂. Then write the equation with whole numbers.');
  eq('C20H42 burn', [[2, 'C20H42', 'l'], [61, 'O2', 'g']], [[40, 'CO2', 'g'], [42, 'H2O', 'l']]);
  calc('O2 C20', o2(20), 30.5);
  D.notes(s, 'Quick check: (60 + 1)/2 = 30.5 O₂; ' + EQ['C20H42 burn'] + '. All equations on this slide are checked by the build script for atom balance.');
  reg(s, 'Balancing with halves');
}

// ======================= RECAP 2 / HIGHER 1 =======================
RC.push(D.recapSlide(2, 'Specification 4.7.1.2–4.7.1.3 • fractional distillation, properties, combustion', [
  { q: 'Describe how crude oil is separated into fractions by fractional distillation.', marks: 4, ms: 'crude oil heated / vaporised (1); column hotter at bottom, cooler at top / temperature gradient (1); vapour rises and fractions condense at different heights (1); because they have different boiling points (1).' },
  { q: 'Kerosene molecules have 10–16 carbon atoms; diesel molecules have 14–20. Give **two** ways in which diesel differs from kerosene in its properties.', marks: 2, ms: 'any two: higher boiling point (1); more viscous (1); less flammable / harder to ignite (1).' },
  { q: 'Write a balanced equation for the complete combustion of butane, C₄H₁₀.', marks: 2, ms: 'correct formulae of products CO₂ and H₂O (1); balanced 2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O (1). Accept C₄H₁₀ + 6½O₂ → 4CO₂ + 5H₂O.' },
]));
eq('C4H10 burn', [[2, 'C4H10', 'g'], [13, 'O2', 'g']], [[8, 'CO2', 'g'], [10, 'H2O', 'l']]);
reg(RC[1].s, 'Recap 2');
RC.push(D.recapSlide(1, 'Grade 7–9 • explain, apply and calculate', [
  { q: 'Explain, in terms of structure and bonding, why hexane (C₆H₁₄) has a higher boiling point than propane (C₃H₈).', marks: 3, ms: 'hexane has larger molecules (1); stronger intermolecular forces / more forces between molecules (1); more energy needed to overcome (not break covalent bonds) (1).' },
  { q: 'An alkane has a relative formula mass of 114. Determine its molecular formula. Show your working. (C = 12, H = 1)', marks: 3, ms: 'Mr = 14n + 2 (1); 14n + 2 = 114 so n = 8 (1); C₈H₁₈ (1).' },
  { q: 'Write a balanced equation, using whole numbers, for the complete combustion of decane, C₁₀H₂₂. Explain why the equation must be doubled.', marks: 3, ms: 'CO₂ and H₂O as products, 10 CO₂ and 11 H₂O for one molecule (1); 2C₁₀H₂₂ + 31O₂ → 20CO₂ + 22H₂O (1); one molecule needs 15½ O₂ (an odd number of O atoms, 31), so double to get whole numbers (1).' },
], { higher: true }));
calc('alkane Mr 114', (114 - 2) / 14, 8);
reg(RC[2].s, 'Higher practice 1');

// ======================= CRACKING =======================
reg(D.contentSlide({
  title: 'Cracking: breaking long chains', subtitle: 'Specification 4.7.1.4 • catalytic cracking and steam cracking', tag: '4.7.1.4',
  caption: 'cracking liquid paraffin in the lab; the gas is collected over water',
  draw: (s, p) => {
    // boiling tube on its side
    box(s, 0.8, 2.6, 2.7, 0.7, 'F7FAFD', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.3, lw: 1.5 });
    box(s, 0.9, 2.72, 0.55, 0.46, 'E9DFC4', '9A8A5A', { lw: 0.75 }); label(s, 0.55, 2.05, 1.4, 'mineral wool soaked in paraffin', { size: 9, h: 0.45 }); line(s, 1.17, 2.5, 1.17, 2.72, '8A8F99', 0.75);
    [[2.3, 2.9], [2.6, 3.05], [2.85, 2.85], [2.45, 3.1], [3.1, 3.0]].forEach(([x, y]) => box(s, x - 0.09, y - 0.07, 0.18, 0.14, 'C9A27A', '8A6A3A', { lw: 0.5 }));
    label(s, 2.0, 2.05, 1.6, 'hot catalyst (porous pot or aluminium oxide)', { size: 9, h: 0.5 }); line(s, 2.7, 2.55, 2.7, 2.83, '8A8F99', 0.75);
    box(s, 3.5, 2.85, 0.18, 0.22, '9A7A5A', null);
    line(s, 3.68, 2.95, 4.6, 2.95, C.ink, 2); line(s, 4.6, 2.95, 4.6, 4.45, C.ink, 2); line(s, 4.6, 4.45, 4.95, 4.45, C.ink, 2);
    // trough
    box(s, 4.15, 4.0, 1.95, 1.1, WAT[0], null); line(s, 4.15, 4.0, 6.1, 4.0, WAT[1], 1);
    line(s, 4.15, 3.6, 4.15, 5.1, C.ink, 1.5); line(s, 6.1, 3.6, 6.1, 5.1, C.ink, 1.5); line(s, 4.15, 5.1, 6.1, 5.1, C.ink, 1.5);
    box(s, 5.0, 2.7, 0.5, 2.0, 'FFFFFF', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.2, lw: 1.25 }); box(s, 5.03, 3.55, 0.44, 1.12, WAT[0], null);
    label(s, 5.5, 2.75, 0.75, 'gas (alkenes)', { size: 9, h: 0.5 });
    [[5.2, 4.35], [5.3, 4.0], [5.22, 3.75]].forEach(([x, y]) => ball(s, x, y, 0.04, 'FFFFFF', WAT[1], 0.6));
    // Bunsen flames
    [1.15, 2.6].forEach(x => { flame(s, x, 4.25, 'F2A541'); box(s, x - 0.12, 4.25, 0.24, 0.65, '8A8F99', C.ink, { lw: 0.75 }); });
    label(s, 0.7, 4.95, 2.6, 'heat the wool, then mainly the catalyst', { size: 9, h: 0.3 });
  },
  head: 'Key ideas',
  lines: [
    '**Cracking** breaks long-chain hydrocarbons into **shorter, more useful** molecules.',
    '**Catalytic cracking**: vaporise, pass the vapour over a **hot catalyst**.',
    '**Steam cracking**: mix the vapour with **steam** at a **very high temperature**.',
    'Products: **shorter alkanes** and **alkenes**. It is a **thermal decomposition**.',
  ],
  worked: { head: 'Safety in the practical', q: 'Why remove the delivery tube from the water before you stop heating?', steps: [['Problem', 'gas in the tube cools and contracts'], ['Effect', 'cold water is sucked back onto the hot glass'], ['Answer', 'prevents **suck-back** cracking the tube']] },
  qc: 'Give **two** differences between catalytic cracking and steam cracking.',
  notes: 'Quick check: catalytic uses a (hot) catalyst, steam cracking uses steam; steam cracking uses a higher temperature. AQA spec 4.7.1.4: "Hydrocarbons can be broken down (cracked) to produce smaller, more useful molecules. Cracking can be done by various methods including catalytic cracking and steam cracking."',
}), 'Cracking');

// ======================= BALANCING CRACKING =======================
{
  const s = D.contentHeader('Balancing cracking equations', 'Specification 4.7.1.4 • atoms are rearranged, never lost', { tag: '4.7.1.4' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'decane splits into octane and ethene');
  displayedAlkane(s, 1.25, 2.25, 10, 0.44, 10);
  label(s, 0.6, 1.5, 5.8, '**C₁₀H₂₂**  (decane, an alkane)', { size: 11, h: 0.3 });
  line(s, 4.55, 1.85, 4.55, 2.7, C.red, 2, { dash: 'dash' }); label(s, 4.25, 2.75, 0.6, '!!split!!', { size: 9, h: 0.22 });
  arrow(s, 3.5, 3.1, 3.5, 3.5, C.ink, 2);
  displayedAlkane(s, 1.0, 4.15, 8, 0.38, 10); label(s, 0.6, 4.72, 3.8, '**C₈H₁₈** octane (alkane → petrol)', { size: 10.5, h: 0.3, align: 'left' });
  draw(s, 'ethene', 4.75, 4.15, 0.27, 10); label(s, 4.3, 4.72, 2.1, '**C₂H₄** ethene (alkene)', { size: 10.5, h: 0.3 });
  eqBanner(s, 0.75, 5.17, 5.5, EQ['crack 1'], { size: 14 });
  D.card(s, 6.8, 1.3, 6.08, 2.5, 'The method', ['**Carbon** and **hydrogen** totals must be the same on both sides.',
    'Missing product? Subtract: C left over and H left over give its formula.',
    'Then check it: **CₙH₂ₙ** is an alkene; **CₙH₂ₙ₊₂** is an alkane.']);
  D.workedSteps(s, 6.8, 3.95, 6.08, 2.3, 'Worked example', 'C₁₆H₃₄ → C₁₀H₂₂ + X. Identify X.', [['Carbon', '16 − 10 = 6'], ['Hydrogen', '34 − 22 = 12'], ['Answer', 'X = C₆H₁₂, an alkene (H = 2n)']]);
  D.quickCheck(s, 'Complete:  C₈H₁₈ → C₆H₁₄ + ____   and name the product.');
  D.notes(s, 'Quick check: C₂H₄, ethene. Checked: ' + EQ['crack 9'] + '; ' + EQ['crack 2'] + '. Note that cracking always produces at least one alkene, because an alkane cannot split into two alkanes (H count would not balance).');
  reg(s, 'Balancing cracking');
}

// ======================= HARDER CRACKING (stretch) =======================
{
  const s = D.contentHeader('Harder cracking equations', 'Specification 4.7.1.4 • more than two products', { stretch: true, tag: '4.7.1.4' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 2.4, 'Worked example 1', 'C₁₆H₃₄ → C₁₀H₂₂ + __ C₂H₄', [['Carbon', '16 − 10 = 6 C left'], ['Divide', '6 ÷ 2 = 3 ethene; check H: 3 × 4 = 12 = 34 − 22 ✓'], ['Answer', EQ['crack 4']]]);
  D.workedSteps(s, 0.45, 3.85, 6.1, 2.4, 'Worked example 2', 'C₂₀H₄₂ → C₁₂H₂₆ + 2C₂H₄ + Y. Find Y.', [['Carbon', '20 − 12 − 4 = 4'], ['Hydrogen', '42 − 26 − 8 = 8'], ['Answer', 'Y = C₄H₈ (an alkene)']]);
  D.card(s, 6.8, 1.3, 6.08, 2.2, 'Why there is always an alkene', [
    'An alkane has H = 2n + 2. Two alkanes would need **2n + 4** H atoms in total, but the starting alkane has only **2n + 2**.',
    'So at least one product **must** have fewer H: an **alkene**.',
  ]);
  s.addTable([['Cracking equation (all checked)', 'Alkene product(s)'].map(HDR), ...[['crack 3', 'propene'], ['crack 6', 'ethene'], ['crack 7', 'butene'], ['crack 5', 'ethene, octene']].map(([k, a], i) => [tcell(EQ[k], i, { bold: true }), tcell(a, i)])],
    { x: 6.8, y: 3.65, w: 6.08, colW: [4.28, 1.8], rowH: 0.42, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.quickCheck(s, 'Complete:  C₁₄H₃₀ → C₈H₁₈ + __ C₃H₆   (find the number of propene molecules)');
  eq('crack qc', [[1, 'C14H30', 'g']], [[1, 'C8H18', 'g'], [2, 'C3H6', 'g']]);
  D.notes(s, 'Quick check: 14 − 8 = 6 C → 2C₃H₆; H check 30 − 18 = 12 = 2 × 6 ✓. ' + EQ['crack qc'] + '. Proof on the slide: C_aH_(2a+2) + C_bH_(2b+2) has 2(a+b)+4 H but C_(a+b)H_(2(a+b)+2) has only 2(a+b)+2.');
  reg(s, 'Harder cracking');
}

// ======================= BROMINE WATER TEST =======================
reg(D.contentSlide({
  title: 'Testing for alkenes: bromine water', subtitle: 'Specification 4.7.1.4 • alkenes are more reactive than alkanes', tag: '4.7.1.4',
  caption: 'shake each hydrocarbon with orange bromine water',
  draw: (s, p) => {
    [[1.3, 'F2A541', 'alkane (e.g. hexane)', 'stays **orange**'], [4.0, 'E4EEF8', 'alkene (e.g. hexene)', 'turns **colourless**']].forEach(([x, liq, t, r]) => {
      label(s, x - 0.7, 1.6, 2.0, `**${t}**`, { size: 11, h: 0.3 });
      testTube(s, x, 2.05, 0.6, 2.4, 0.55, liq);
      label(s, x - 0.7, 4.6, 2.0, r, { size: 11.5, h: 0.3 });
    });
    label(s, 0.7, 5.05, 5.6, '**C₂H₄ + Br₂ → C₂H₄Br₂**: bromine adds across the C=C', { size: 11, h: 0.35 });
  },
  head: 'Key ideas',
  lines: [
    'Cracking gives **alkenes**: hydrocarbons with a **C=C double bond**.',
    'Alkenes are **more reactive** than alkanes.',
    'Test: add **bromine water** and shake.',
    'Alkene: orange → **colourless**.  Alkane: **no change** (stays orange).',
  ],
  worked: { head: 'Exam trap', q: 'Describe the result of the bromine water test for an alkene.', steps: [['Wrong', '"goes clear" loses the mark (clear ≠ colourless)'], ['Right', 'from orange to colourless'], ['Answer', '**orange → colourless**']] },
  qc: 'Why is ethene, C₂H₄, called **unsaturated**?',
  notes: 'Quick check: it contains a C=C double bond, so it has fewer H atoms than the maximum and can take part in addition reactions. Clear means transparent, not colourless: bromine water is clear and orange.',
}), 'Bromine water test');

// ======================= SUPPLY AND DEMAND =======================
reg(D.contentSlide({
  title: 'Why crack? Supply and demand', subtitle: 'Specification 4.7.1.4 • matching crude oil to what we need', tag: '4.7.1.4',
  caption: 'example figures: % of crude oil supplied by distillation vs % demanded',
  draw: (s, p) => {
    bars(s, 1.25, 1.75, 4.95, 3.1, SD.map(r => r[0]), [SD.map(r => r[1]), SD.map(r => r[2])], ['6A3FA0', 'F2A541'], { max: 60, ticks: [0, 10, 20, 30, 40, 50, 60], values: true });
    vlabel(s, 0.62, 3.3, 2.0, '% of crude oil');
    legend(s, 2.3, 5.35, [['supply', '6A3FA0'], ['demand', 'F2A541']]);
  },
  head: 'Key ideas',
  lines: [
    'Fractional distillation gives **more long-chain** hydrocarbons than we need, and **too few short-chain** ones.',
    'Short chains (petrol, gases) are in **high demand** as fuels.',
    'Cracking turns surplus long chains into **petrol** and **alkenes**.',
    'Alkenes are used to make **polymers** and as **starting materials** for other chemicals.',
  ],
  worked: { head: 'Read the chart', q: 'Which fractions are in surplus?', steps: [['Rule', 'surplus where supply > demand'], ['Read', 'kerosene 13 > 8; fuel oil + bitumen 50 > 38'], ['Answer', 'kerosene and fuel oil + bitumen']] },
  qc: 'Use the chart: which fraction has the **largest shortage**? By how many percentage points?',
  notes: 'Quick check: petrol, 27 − 16 = 11 percentage points. Figures are illustrative (as in the Trilogy deck); they total 100% for supply and demand, checked by the build. Spec 4.7.1.4: "Modern life depends on the uses of hydrocarbons... cracking produces alkenes used to produce polymers and as starting materials for the production of many other chemicals."',
}), 'Supply and demand');

// ======================= SHORTFALL CALC (stretch) =======================
{
  const s = D.contentHeader('Supply and demand: calculations', 'Specification 4.7.1.4 with 4.3 • turning percentages into tonnes', { stretch: true, tag: '4.7.1.4' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'demand minus supply for each fraction (percentage points)');
  const diff = SD.map(r => r[2] - r[1]);
  assert.deepStrictEqual(diff, [2, 11, -5, 4, -12]);
  const x0 = 1.25, y0 = 1.65, w = 4.95, h = 3.4, Y = v => y0 + h / 2 - v / 15 * (h / 2), gw = w / 5;
  line(s, x0, y0, x0, y0 + h, C.ink, 1.25); line(s, x0, Y(0), x0 + w, Y(0), C.ink, 1.25);
  [-15, -10, -5, 0, 5, 10, 15].forEach(t => { line(s, x0 - 0.05, Y(t), x0, Y(t), C.ink, 1); label(s, x0 - 0.5, Y(t) - 0.12, 0.42, String(t), { size: 9, h: 0.24, align: 'right' }); });
  diff.forEach((v, i) => { const bx = x0 + i * gw + 0.15; box(s, bx, Math.min(Y(v), Y(0)), gw - 0.3, Math.abs(Y(v) - Y(0)), v > 0 ? 'C8414C' : '2E8B57', null); label(s, bx - 0.1, v > 0 ? Y(v) - 0.24 : Y(v) + 0.02, gw - 0.1, (v > 0 ? '+' : '') + v, { size: 9.5, h: 0.22, bold: true }); });
  SD.forEach((r, i) => label(s, x0 + i * gw, y0 + h + 0.03, gw, r[0], { size: 9, h: 0.4, valign: 'top' }));
  vlabel(s, 0.62, 3.35, 2.4, 'demand − supply (% points)');
  label(s, 1.4, 5.6, 4.8, '!!red!! = shortage (crack to make more) • green = surplus (crack this)', { size: 9.5, h: 0.3 });
  D.workedSteps(s, 6.8, 1.3, 6.08, 2.75, 'Worked example', `A refinery distils ${REF.toLocaleString('en-GB')} tonnes of crude oil. Find the petrol shortfall.`, [['Made', `16% × ${REF.toLocaleString('en-GB')} = ${petrolMade.toLocaleString('en-GB')} t`], ['Needed', `27% × ${REF.toLocaleString('en-GB')} = ${petrolNeed.toLocaleString('en-GB')} t`], ['Answer', `shortfall = ${(petrolNeed - petrolMade).toLocaleString('en-GB')} tonnes`]]);
  D.card(s, 6.8, 4.2, 6.08, 2.05, 'Evaluate (6-mark style)', [`The heavy fractions have a surplus of 12% (= **${(REF * 0.12).toLocaleString('en-GB')} t**). Cracking can convert this to petrol **and** to alkenes for polymers.`, 'Cracking needs **energy** (high temperature), so it has costs as well as benefits.']);
  D.quickCheck(s, `For ${HW_REF.toLocaleString('en-GB')} tonnes of crude oil, calculate the shortfall of **diesel**.`);
  D.notes(s, `Quick check: (23 − 19)% × ${HW_REF} = ${HW_REF * 0.04} tonnes (16 000 t). All figures checked in the build.`);
  reg(s, 'Supply and demand calculation');
}

// ======================= RECAP 3 / HIGHER 2 =======================
RC.push(D.recapSlide(3, 'Specification 4.7.1.4 • cracking and alkenes', [
  { q: 'Dodecane, C₁₂H₂₆, is cracked:  C₁₂H₂₆ → C₆H₁₄ + 2X. Give the formula of X and name the homologous series it belongs to.', marks: 2, ms: 'C₃H₆ (1); alkenes (1).' },
  { q: 'Describe a test to show that X is unsaturated. Give the result.', marks: 2, ms: 'add / shake with bromine water (1); orange to colourless (1). "Clear" scores 0 for the result.' },
  { q: 'Give **two** reasons why oil companies crack long-chain hydrocarbons.', marks: 2, ms: 'demand for short chains / petrol is greater than supply, or there is a surplus of long chains (1); to make alkenes to produce polymers / other chemicals (1).' },
]));
reg(RC[3].s, 'Recap 3');
RC.push(D.recapSlide(2, 'Grade 7–9 • cracking with unfamiliar data', [
  { q: 'Icosane, C₂₀H₄₂, is cracked into dodecane, ethene and one other hydrocarbon:  C₂₀H₄₂ → C₁₂H₂₆ + 2C₂H₄ + Z. Determine the formula of Z and explain how you know it is an alkene.', marks: 3, ms: 'C: 20 − 12 − 4 = 4 and H: 42 − 26 − 8 = 8 (1); Z = C₄H₈ (1); fits CₙH₂ₙ / H = 2 × C, so it has a C=C (1).' },
  { q: 'Explain why it is impossible to crack an alkane into **only** two smaller alkanes.', marks: 2, ms: 'two alkanes would need 2 more H atoms in total / 2n + 4 H vs 2n + 2 available (1); so (at least) one product must have fewer H, an alkene (1).' },
  { q: `A refinery processes 1.2 million tonnes of crude oil. Petrol supplied = 16%; demand = 27%. Calculate the mass of long-chain fraction that must be cracked to make up the shortfall, assuming 80% of the cracked mass becomes petrol.`, marks: 4, ms: 'shortfall % = 11% (1); 0.11 × 1 200 000 = 132 000 t (1); mass to crack = 132 000 ÷ 0.80 (1); = 165 000 t (1).' },
], { higher: true }));
calc('HP2 shortfall', 0.11 * 1200000, 132000); calc('HP2 crack mass', 132000 / 0.8, 165000);
eq('HP2 crack', [[1, 'C20H42', 'g']], [[1, 'C12H26', 'g'], [2, 'C2H4', 'g'], [1, 'C4H8', 'g']]);
reg(RC[4].s, 'Higher practice 2');

// ============================================================ 4.7.2 ============================================================
// ======================= ALKENES STRUCTURE =======================
{
  const s = D.contentHeader('The alkenes: structure', 'Specification 4.7.2.1 • general formula CₙH₂ₙ • functional group C=C', { p: true, tag: '4.7.2.1' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'displayed formulae of the first four alkenes (C=C at the end of the chain)');
  [['ethene', 'C₂H₄'], ['propene', 'C₃H₆'], ['butene', 'C₄H₈'], ['pentene', 'C₅H₁₀']].forEach(([n, f], i) => {
    const y = 1.95 + i * 1.08;
    label(s, 0.6, y - 0.18, 1.2, `**${n}**`, { size: 11, h: 0.24, align: 'left' });
    label(s, 0.6, y + 0.06, 1.2, f, { size: 11, h: 0.24, align: 'left', color: C.blue, bold: true });
    draw(s, n, 2.0, y, 0.22, 10);
  });
  ALKENES_CHECK();
  D.card(s, 6.8, 1.3, 6.08, 2.75, 'Key ideas', [
    'Alkenes are hydrocarbons with a **double carbon–carbon bond**, C=C.',
    'General formula **CₙH₂ₙ**: two fewer H atoms than the alkane with the same n.',
    'They are **unsaturated**: they could hold more H atoms.',
    'The C=C is the **functional group**: it decides how alkenes react.',
  ]);
  D.workedSteps(s, 6.8, 4.2, 6.08, 2.05, 'Name and formula', 'An alkene has 6 carbon atoms.', [['Rule', 'H = 2n = 12'], ['Name', 'hex- + -ene'], ['Answer', 'hexene, C₆H₁₂']]);
  D.quickCheck(s, 'Why is there no alkene with **one** carbon atom?');
  D.notes(s, 'Quick check: a C=C double bond needs at least two carbon atoms. AQA 4.7.2.1 expects names, formulae and structures of the first four alkenes: ethene, propene, butene, pentene. Isomers (but-1-ene/but-2-ene) are not required: the deck draws the double bond at C1.');
  reg(s, 'Alkenes structure');
}
function ALKENES_CHECK() { [['C2H4', 2], ['C3H6', 3], ['C4H8', 4], ['C5H10', 5]].forEach(([f, n]) => { assert(isAlkene(f)); calc('alkene C ' + f, parseF(f).atoms.C, n); }); }

// ======================= ALKENES + OXYGEN =======================
reg(D.contentSlide({
  title: 'Alkenes burn with a smoky flame', subtitle: 'Specification 4.7.2.1 • reaction with oxygen', tag: '4.7.2.1', p: true,
  caption: 'the alkene has a higher % of carbon, so it burns less cleanly',
  draw: (s, p) => {
    [[1.9, 'ethane C₂H₆', 'F2C200', 'clean blue-yellow flame', 0], [4.6, 'ethene C₂H₄', 'E8862C', 'smoky yellow flame', 1]].forEach(([x, t, col, r, smoky]) => {
      label(s, x - 1.1, 1.55, 2.2, `**${t}**`, { size: 11, h: 0.3 });
      flame(s, x, 3.7, col);
      if (smoky) [[x - 0.2, 2.45], [x + 0.1, 2.25], [x - 0.05, 2.0], [x + 0.25, 1.95], [x - 0.3, 2.15]].forEach(([a, b]) => ball(s, a, b, 0.09, '4A4A4A', '2A2A2A'));
      box(s, x - 0.15, 3.7, 0.3, 0.8, '8A8F99', C.ink, { lw: 0.75 });
      label(s, x - 1.1, 4.6, 2.2, r, { size: 10.5, h: 0.3 });
    });
    const pe = Math.round(24 / Mr('C2H4') * 1000) / 10, pa = Math.round(24 / Mr('C2H6') * 1000) / 10;
    calc('%C ethene', pe, 85.7); calc('%C ethane', pa, 80.0);
    label(s, 0.7, 5.05, 5.6, `% carbon by mass: ethane **${pa.toFixed(1)}%**, ethene **${pe.toFixed(1)}%**`, { size: 11, h: 0.35 });
  },
  head: 'Key ideas',
  lines: [
    'Alkenes react with oxygen in combustion reactions, just like other hydrocarbons.',
    'In air they tend to burn **incompletely**: **smoky yellow flame**, producing carbon (soot) and carbon monoxide.',
    'Complete:  ' + EQ['ethene burn'],
    'Incomplete:  ' + EQ['ethene incomplete'],
  ],
  worked: { head: 'Explain it (grade 8)', q: 'Why is ethene\'s flame smokier than ethane\'s?', steps: [['Compare', 'ethene has a higher % of carbon'], ['So', 'needs relatively more O₂; not all C is oxidised'], ['Answer', 'unburnt carbon forms soot: a smoky flame']] },
  qc: 'Balance the complete combustion of **propene**, C₃H₆, using whole numbers.',
  notes: 'Quick check: 2C₃H₆ + 9O₂ → 6CO₂ + 6H₂O (checked). Spec 4.7.2.1: "Alkenes react with oxygen in combustion reactions in the same way as other hydrocarbons"; "they tend to burn in air with smoky flames because of incomplete combustion" is in the spec content. % carbon: C₂H₄ 24/28 = 85.7%, C₂H₆ 24/30 = 80.0%.',
}), 'Alkenes and oxygen');
eq('propene burn', [[2, 'C3H6', 'g'], [9, 'O2', 'g']], [[6, 'CO2', 'g'], [6, 'H2O', 'l']]);

// ======================= ADDITION REACTIONS =======================
{
  const s = D.contentHeader('Addition reactions of alkenes', 'Specification 4.7.2.1 • the C=C opens and atoms add on', { p: true, tag: '4.7.2.1' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'bromine adds across the double bond: ethene → 1,2-dibromoethane');
  draw(s, 'ethene', 0.85, 2.55, 0.3, 11);
  label(s, 1.75, 2.38, 0.4, '**+**', { size: 16, h: 0.34 });
  label(s, 2.15, 2.4, 0.4, 'Br', { size: 11, h: 0.3, color: '8A4A1A' }); line(s, 2.55, 2.55, 2.85, 2.55, C.ink, 1.25); label(s, 2.85, 2.4, 0.4, 'Br', { size: 11, h: 0.3, color: '8A4A1A' });
  arrow(s, 3.35, 2.55, 3.9, 2.55, C.ink, 2);
  draw(s, 'dibromoethane', 4.15, 2.55, 0.3, 11);
  label(s, 0.7, 3.4, 5.6, 'The double bond becomes a single bond; each carbon gains one Br.', { size: 10.5, h: 0.3 });
  s.addTable([['Adds', 'Conditions', 'Product from ethene'].map(HDR),
    [tcell('hydrogen H₂', 0, { bold: true }), tcell('60 °C, nickel catalyst', 0), tcell('ethane (alkane): hydrogenation', 0)],
    [tcell('water H₂O (steam)', 1, { bold: true }), tcell('~300 °C, 60–70 atm, H₃PO₄ catalyst', 1), tcell('ethanol (alcohol): hydration', 1)],
    [tcell('halogen Cl₂, Br₂, I₂', 2, { bold: true }), tcell('room temperature', 2), tcell('dihaloalkane, e.g. C₂H₄Br₂', 2)]],
    { x: 0.6, y: 3.8, w: 5.8, colW: [1.55, 2.25, 2.0], rowH: 0.48, fontFace: 'Calibri', fontSize: 10, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 6.8, 1.3, 6.08, 2.6, 'Key ideas', [
    'Alkenes react by **addition**: atoms add across the **C=C**, which becomes C–C.',
    'Only **one** product forms, so the atom economy is **100%**.',
    ...['ethene H2', 'ethene H2O', 'ethene Br2'].map(k => '**' + EQ[k] + '**'),
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.05, 6.08, 2.2, 'Predict the product', 'Propene, C₃H₆, reacts with bromine.', [['Add', 'C₃H₆ + Br₂'], ['Count', '3 C, 6 H, 2 Br'], ['Answer', EQ['propene Br2'] + '  (1,2-dibromopropane)']]);
  D.quickCheck(s, 'Write the equation for propene + hydrogen and name the product. Which **catalyst** is used?');
  D.notes(s, 'Quick check: ' + EQ['propene H2'] + ', propane, nickel catalyst. Conditions: hydrogenation ~60 °C with Ni catalyst; hydration of ethene: steam, ~300 °C, 60–70 atm, phosphoric acid catalyst. AQA expects: alkenes react with hydrogen, water and the halogens by addition across the C=C; draw displayed formulae of the products for the first four alkenes.');
  reg(s, 'Addition reactions');
}

// ======================= DRAWING ADDITION PRODUCTS (stretch) =======================
{
  const s = D.contentHeader('Drawing addition products', 'Specification 4.7.2.1 • displayed formulae for the first four alkenes', { stretch: true, p: true, tag: '4.7.2.1' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'propene + water and butene + chlorine: atoms add to the two C=C carbons');
  label(s, 0.65, 1.42, 5.7, '**propene + steam → propanol**', { size: 11, h: 0.28, align: 'left' });
  draw(s, 'propene', 0.85, 2.3, 0.26, 10);
  arrow(s, 2.95, 2.3, 3.45, 2.3, C.ink, 2); label(s, 2.85, 1.95, 0.7, '+ H₂O', { size: 10, h: 0.25 });
  rowMol(s, 3.75, 2.3, [{ u: 'H', d: 'H' }, { u: 'H', d: 'O' }, H2], { left: 'H', right: 'H', g: 0.26, size: 10 });
  line(s, 4.79, 2.96, 4.79, 3.12, C.ink, 1); label(s, 4.64, 3.1, 0.3, 'H', { size: 9, h: 0.22 });
  label(s, 0.65, 3.55, 5.7, '**butene + chlorine → dichlorobutane**', { size: 11, h: 0.28, align: 'left' });
  draw(s, 'butene', 0.75, 4.45, 0.22, 9.5);
  arrow(s, 2.85, 4.45, 3.3, 4.45, C.ink, 2); label(s, 2.75, 4.1, 0.65, '+ Cl₂', { size: 10, h: 0.25 });
  rowMol(s, 3.55, 4.45, [{ u: 'Cl', d: 'H' }, { u: 'Cl', d: 'H' }, H2, H2], { left: 'H', right: 'H', g: 0.22, size: 9.5 });
  D.card(s, 6.8, 1.3, 6.08, 2.45, 'Rules for drawing the product', [
    'Find the **two carbons** joined by C=C. Change it to **C–C**.',
    'Put **one** new atom or group on **each** of those two carbons.',
    'Everything else is **copied unchanged**. Check every C has **4 bonds**.',
  ]);
  D.workedSteps(s, 6.8, 3.9, 6.08, 2.35, 'Grade 9 move: work backwards', 'Addition of Br₂ gives C₅H₁₀Br₂. Identify the alkene and the Mr increase.', [['Remove', 'C₅H₁₀Br₂ − Br₂ = C₅H₁₀'], ['Name', 'pentene'], ['Answer', `Mr rises by 160 (${Mr('C5H10')} → ${Mr('C5H10Br2')})`]]);
  calc('Mr pentene', Mr('C5H10'), 70); calc('Mr C5H10Br2', Mr('C5H10Br2'), 230);
  eq('butene Cl2 check', [[1, 'C4H8', 'g'], [1, 'Cl2', 'g']], [[1, 'C4H8Cl2', 'l']]);
  D.quickCheck(s, 'Draw the displayed formula of the product of **ethene + hydrogen**. Why does it no longer decolourise bromine water?');
  D.notes(s, 'Note on the propanol drawing: the OH has been drawn on C2 (propan-2-ol); adding to C1 gives propan-1-ol. Both are allowed at GCSE: AQA does not require isomer names. Quick check: ethane, H3C–CH3 with all single bonds; it is saturated (no C=C), so cannot react with bromine by addition.');
  reg(s, 'Drawing addition products');
}

// ======================= RECAP 4 =======================
RC.push(D.recapSlide(4, 'Specification 4.7.2.1 • alkenes', [
  { q: 'Butene is an alkene. (a) Give its molecular formula. (b) Name the functional group in alkenes.', marks: 2, ms: '(a) C₄H₈ (1). (b) C=C / carbon–carbon double bond (1).' },
  { q: 'Ethene reacts with steam to make ethanol. Give the conditions used and write the equation.', marks: 3, ms: 'high temperature ~300 °C and high pressure 60–70 atm (1); phosphoric acid catalyst (1); C₂H₄ + H₂O → C₂H₅OH (1).' },
  { q: 'Draw the displayed formula of the product formed when propene reacts with bromine.', marks: 2, ms: '3 carbons all single bonds (1); one Br on each of two adjacent carbons, correct H count (6 H) (1).' },
]));
reg(RC[5].s, 'Recap 4');

// ======================= ALCOHOLS STRUCTURE =======================
{
  const s = D.contentHeader('The alcohols', 'Specification 4.7.2.2 • functional group –OH • CₙH₂ₙ₊₁OH', { p: true, tag: '4.7.2.2' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'displayed formulae: always show the O–H bond');
  [['methanol', 'CH₃OH', 1], ['ethanol', 'C₂H₅OH', 2], ['propanol', 'C₃H₇OH', 3], ['butanol', 'C₄H₉OH', 4]].forEach(([n, f, k], i) => {
    const y = 1.95 + i * 1.08;
    label(s, 0.6, y - 0.18, 1.2, `**${n}**`, { size: 11, h: 0.24, align: 'left' });
    label(s, 0.6, y + 0.06, 1.2, f, { size: 11, h: 0.24, align: 'left', color: C.blue, bold: true });
    alcohol(s, 1.95, y, k, 0.22, 10);
  });
  D.card(s, 6.8, 1.3, 6.08, 2.85, 'Key ideas', [
    'Alcohols contain the **–OH functional group**.',
    'Names end in **-ol**; general formula **CₙH₂ₙ₊₁OH**.',
    'You must know the first four: **methanol, ethanol, propanol, butanol**.',
    'They can be shown as molecular (C₂H₆O), condensed (**C₂H₅OH**, CH₃CH₂OH) or displayed formulae.',
  ]);
  D.workedSteps(s, 6.8, 4.3, 6.08, 1.95, 'Common error', 'Write ethanol\'s formula.', [['Wrong', 'C₂H₆O hides the –OH group'], ['Better', 'C₂H₅OH or CH₃CH₂OH'], ['Answer', 'show the **functional group**']]);
  D.quickCheck(s, 'Give the formula of **pentanol** using CₙH₂ₙ₊₁OH. Is an alcohol a hydrocarbon?');
  D.notes(s, 'Quick check: C₅H₁₁OH; no, it contains oxygen. AQA: "Alcohols contain the functional group –OH. Methanol, ethanol, propanol and butanol are the first four members of a homologous series of alcohols." Students should recognise alcohols from names or formulae, and draw displayed formulae (not required to know isomers).');
  reg(s, 'Alcohols structure');
}

// ======================= ALCOHOL REACTIONS =======================
{
  const s = D.contentHeader('Reactions and uses of alcohols', 'Specification 4.7.2.2 • sodium, air, water and oxidising agents', { p: true, tag: '4.7.2.2' });
  const rows = [
    ['sodium', 'fizzes (slower than with water); sodium dissolves', 'hydrogen gas + sodium ethoxide', EQ['ethanol Na']],
    ['burn in air', 'clean blue flame', 'carbon dioxide + water', EQ['ethanol burn']],
    ['add to water', 'mixes / dissolves', 'neutral solution (pH 7)', '—'],
    ['oxidising agent (e.g. acidified potassium dichromate) or microbes in air', 'orange → green with dichromate', 'carboxylic acid (ethanoic acid = vinegar)', EQ['ethanol ox'] + ' *'],
  ];
  s.addTable([['Reacts with', 'Observation', 'Product', 'Equation (ethanol)'].map(HDR), ...rows.map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 0 })))],
    { x: 0.45, y: 1.3, w: 12.43, colW: [2.6, 2.75, 2.9, 4.18], rowH: [0.38, 0.62, 0.55, 0.5, 0.78], fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 0.45, 4.35, 6.1, 1.9, 'Uses', ['**Fuels** (burn cleanly; ethanol is a biofuel) • **solvents** (e.g. in perfumes, inks) • ethanol is the main alcohol in **alcoholic drinks**.'], { size: 11.5 });
  D.card(s, 6.8, 4.35, 6.08, 1.9, '* Exam note', ['The oxidation equation is simplified: real oxidising agents are written as [O]. AQA requires the **product** (a carboxylic acid), not this equation.'], { fill: C.cream, border: 'F1D9A8', headColor: C.orange, size: 11 });
  D.quickCheck(s, 'Methanol reacts with sodium. Name the gas produced and describe a test for it.');
  D.notes(s, 'Quick check: hydrogen; lit splint gives a squeaky pop. Spec 4.7.2.2 requires: describe what happens when any of the first four alcohols react with sodium, burn in air, are added to water, react with an oxidising agent; know the main uses of these alcohols. Equations checked: ' + EQ['ethanol Na'] + '; ' + EQ['ethanol burn'] + '.');
  reg(s, 'Alcohol reactions');
}

// ======================= FERMENTATION =======================
reg(D.contentSlide({
  title: 'Making ethanol by fermentation', subtitle: 'Specification 4.7.2.2 • yeast converts sugar to ethanol', tag: '4.7.2.2', p: true,
  caption: 'CO₂ escapes through the delivery tube into limewater; air is kept out',
  draw: (s, p) => {
    conicalFlask(s, 1.4, 2.3, 2.2, 2.7, 0.55, 'F3E2B5');
    for (let k = 0; k < 10; k++) ball(s, 1.85 + (k % 5) * 0.32, 4.35 + Math.floor(k / 5) * 0.25, 0.05, 'C9A27A', '8A6A3A');
    label(s, 1.4, 4.0, 2.2, 'sugar solution + yeast', { size: 9.5, h: 0.25 });
    box(s, 2.3, 1.9, 0.4, 0.4, '6B4F3A', null);
    line(s, 2.5, 1.9, 2.5, 1.55, C.ink, 2); line(s, 2.5, 1.55, 4.3, 1.55, C.ink, 2); testTube(s, 4.0, 2.4, 0.6, 2.0, 0.55, 'EDEDED');
    line(s, 4.3, 1.55, 4.3, 3.95, C.ink, 2);
    [[4.25, 3.5], [4.35, 3.2], [4.28, 3.85]].forEach(([x, y]) => ball(s, x, y, 0.04, 'FFFFFF', '8A8F99', 0.6));
    label(s, 3.6, 4.5, 1.5, 'limewater turns milky (CO₂)', { size: 9.5, h: 0.45 });
    box(s, 0.9, 5.05, 3.2, 0.32, 'FBE6DA', 'E8B48A', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 }); label(s, 0.9, 5.05, 3.2, 'warm water bath 30–35 °C', { size: 9.5, h: 0.32 });
  },
  head: 'Key ideas',
  lines: [
    'Aqueous **sugar** (glucose) solution + **yeast**.',
    'Temperature **30–35 °C**: fast, but the yeast enzymes do not denature.',
    '**Anaerobic** (no oxygen): air would oxidise ethanol to ethanoic acid.',
    '**' + EQ['ferment'] + '**',
  ],
  worked: { head: 'Explain the conditions', q: 'Why not ferment at 60 °C?', steps: [['Enzymes', 'yeast enzymes denature at high temperature'], ['Effect', 'active site changes shape'], ['Answer', 'fermentation stops']] },
  qc: 'Why does fermentation stop at about **15%** ethanol, even if sugar is left?',
  notes: 'Quick check: the ethanol concentration becomes toxic and kills the yeast. Spec 4.7.2.2: "Aqueous solutions of ethanol are produced when sugar solutions are fermented using yeast. Students should know the conditions used for fermentation of sugar using yeast." Equation checked: ' + EQ['ferment'] + '.',
}), 'Fermentation');
function conicalFlask(s, x, y, w, h, level, liq) {
  const neck = w * 0.22, cx = x + w / 2, nh = h * 0.28;
  const pts = [[cx - neck / 2, y], [cx + neck / 2, y], [cx + neck / 2, y + nh], [x + w, y + h], [x, y + h], [cx - neck / 2, y + nh]];
  const ly = y + h - level * (h - nh), f = (ly - (y + nh)) / (h - nh);
  poly(s, [[cx - neck / 2 - f * (w - neck) / 2, ly], [cx + neck / 2 + f * (w - neck) / 2, ly], [x + w, y + h], [x, y + h]], liq, null);
  poly(s, pts, null, C.ink, { lw: 1.5 });
}

// ======================= FERMENTATION vs HYDRATION (stretch) =======================
{
  const s = D.contentHeader('Two ways to make ethanol', 'Specification 4.7.2.1–4.7.2.2 with 4.3.3 • evaluate using atom economy', { stretch: true, p: true, tag: '4.7.2.2' });
  s.addTable([['', 'Fermentation of sugar', 'Hydration of ethene'].map(HDR),
    ...[['Equation', EQ['ferment'], EQ['ethene H2O']], ['Raw material', 'sugar from crops: **renewable**', 'ethene from crude oil: **finite**'], ['Conditions', '30–35 °C, 1 atm, yeast', '300 °C, 60–70 atm, H₃PO₄'], ['Process', 'slow; **batch**', 'fast; **continuous**'],
      ['Product', 'dilute ethanol (~15%): needs distilling', 'pure ethanol'], ['Atom economy', `**${(Math.round(aeFer * 10) / 10).toFixed(1)}%**`, `**${aeHyd.toFixed(0)}%**`]].map((r, i) => r.map((c2, j) => ({ text: T.rich(c2, { fontSize: 11.5, color: C.text }), options: { fill: { color: i % 2 ? C.white : C.cardBlue }, bold: j === 0 } })))],
    { x: 0.45, y: 1.3, w: 7.6, colW: [1.5, 3.05, 3.05], rowH: 0.56, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.workedSteps(s, 8.3, 1.3, 4.58, 3.05, 'Atom economy of fermentation', 'Mr: C₆H₁₂O₆ = 180, C₂H₅OH = 46', [['Equation', 'AE = Mr of useful product ÷ Mr of reactants × 100'], ['Substitute', '(2 × 46) ÷ 180 × 100'], ['Answer', `= ${(Math.round(aeFer * 10) / 10).toFixed(1)}%  (CO₂ is waste)`]]);
  D.card(s, 8.3, 4.5, 4.58, 1.75, 'Evaluate', ['Fermentation: renewable but low AE, slow, impure. Hydration: 100% AE, fast, pure, but uses finite crude oil and lots of **energy**.'], { size: 11 });
  D.quickCheck(s, 'A country has lots of sugar cane and no oil. Which method should it use? Give **two** reasons.');
  D.notes(s, 'Quick check: fermentation: sugar cane is a renewable raw material that they have; no need to import crude oil; low-temperature process uses less energy. AE values computed: fermentation 92/180 = 51.1%, hydration 46/46 = 100%.');
  reg(s, 'Fermentation vs hydration');
}

// ======================= RECAP 5 =======================
RC.push(D.recapSlide(5, 'Specification 4.7.2.2 • alcohols', [
  { q: 'Give the name and formula of the alcohol with three carbon atoms, and name its functional group.', marks: 2, ms: 'propanol, C₃H₇OH (1); hydroxyl / –OH (1).' },
  { q: 'A small piece of sodium is added to ethanol. Give **two** observations and name the gas produced.', marks: 3, ms: 'fizzing / bubbles (1); sodium gets smaller / disappears (1); hydrogen (1).' },
  { q: 'Describe the conditions needed to make ethanol by fermentation and explain why air must be kept out.', marks: 4, ms: 'sugar solution + yeast (1); 30–35 °C (1); anaerobic (1); oxygen would oxidise the ethanol to ethanoic acid / vinegar (1).' },
]));
reg(RC[6].s, 'Recap 5');

// ======================= CARBOXYLIC ACIDS =======================
{
  const s = D.contentHeader('Carboxylic acids', 'Specification 4.7.2.3 • functional group –COOH', { p: true, tag: '4.7.2.3' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'the –COOH group: C=O and O–H on the same carbon');
  [['methanoic acid', 'HCOOH', 1], ['ethanoic acid', 'CH₃COOH', 2], ['propanoic acid', 'C₂H₅COOH', 3], ['butanoic acid', 'C₃H₇COOH', 4]].forEach(([n, f, k], i) => {
    const y = 2.05 + i * 1.05;
    label(s, 0.6, y - 0.18, 1.6, `**${n}**`, { size: 10.5, h: 0.24, align: 'left' });
    label(s, 0.6, y + 0.06, 1.6, f, { size: 10.5, h: 0.24, align: 'left', color: C.blue, bold: true });
    acid(s, 2.15, y, k, 0.22, 10);
  });
  D.card(s, 6.8, 1.3, 6.08, 2.4, 'Key ideas', [
    'Carboxylic acids contain the **–COOH** functional group; names end in **-oic acid**.',
    'The carbon in –COOH **counts** in the name: CH₃COOH has 2 C, so it is **eth**anoic acid.',
    'First four: **methanoic, ethanoic, propanoic, butanoic** acid.',
  ]);
  s.addTable([['Reacts with', 'What happens'].map(HDR), [tcell('carbonates', 0, { bold: true }), tcell('fizz: salt + water + **CO₂**', 0)], [tcell('water', 1, { bold: true }), tcell('dissolve: acidic solution (pH 3–4)', 1)], [tcell('alcohols', 0, { bold: true }), tcell('make **esters** (acid catalyst)', 0)]].map((r, ri) => ri ? r.map(c2 => (c2.text = T.rich(c2.text, { fontSize: 11.5, color: C.text }), c2)) : r),
    { x: 6.8, y: 3.85, w: 6.08, colW: [1.7, 4.38], rowH: 0.4, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  label(s, 6.8, 5.5, 6.08, '**' + EQ['acid carbonate'] + '**', { size: 11.5, h: 0.4 });
  label(s, 6.8, 5.85, 6.08, 'sodium ethanoate is the salt (ethanoate = CH₃COO⁻)', { size: 10, h: 0.3, color: C.grey });
  D.quickCheck(s, 'Name the salt formed when **propanoic acid** reacts with sodium carbonate. Give the test for the gas.');
  D.notes(s, 'Quick check: sodium propanoate; CO₂ turns limewater milky (cloudy). Spec 4.7.2.3: describe what happens when any of the first four carboxylic acids react with carbonates, dissolve in water, react with alcohols. Equation checked: ' + EQ['acid carbonate'] + '.');
  reg(s, 'Carboxylic acids');
}

// ======================= WEAK ACIDS (HT) =======================
{
  const s = D.contentHeader('Why carboxylic acids are weak acids', 'Specification 4.7.2.3 with 4.4.2.6 • partial ionisation', { ht: true, p: true, tag: '4.7.2.3' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'same concentration: HCl fully ionises; CH₃COOH only partly');
  const ionBall = (x, y, t, col) => { ball(s, x, y, 0.16, col[0], col[1], 1); label(s, x - 0.3, y - 0.14, 0.6, `**${t}**`, { size: 8.5, h: 0.28, color: C.ink }); };
  const molBall = (x, y) => { oval(s, x, y, 0.62, 0.3, 'E6DCF3', '6A3FA0'); label(s, x - 0.4, y - 0.13, 0.8, 'CH₃COOH', { size: 7.5, h: 0.26, color: C.ink }); };
  [[0.8, 'HCl (strong)'], [3.6, 'CH₃COOH (weak)']].forEach(([x, t]) => { label(s, x, 1.45, 2.4, `**${t}**`, { size: 11, h: 0.3 }); box(s, x, 1.85, 2.4, 2.8, 'EEF5FB', null); line(s, x, 1.85, x, 4.65, C.ink, 1.5); line(s, x + 2.4, 1.85, x + 2.4, 4.65, C.ink, 1.5); line(s, x, 4.65, x + 2.4, 4.65, C.ink, 1.5); });
  [[1.1, 2.2], [1.8, 2.5], [1.2, 3.1], [2.0, 3.4], [1.0, 4.0], [1.75, 4.25]].forEach(([x, y]) => ionBall(x, y, 'H⁺', ['F6B0A8', 'B7372B']));
  [[1.55, 2.15], [2.7, 2.35], [1.55, 3.35], [2.7, 3.1], [1.45, 3.75], [2.65, 4.2]].forEach(([x, y]) => ionBall(x, y, 'Cl⁻', ['B9E0A8', '3E7F2E']));
  [[4.15, 2.2], [5.4, 2.45], [4.2, 3.0], [5.35, 3.4], [4.15, 4.25], [5.45, 4.25]].forEach(([x, y]) => molBall(x, y));
  ionBall(4.6, 3.7, 'H⁺', ['F6B0A8', 'B7372B']); oval(s, 5.25, 3.85, 0.66, 0.3, 'D6E9C6', '4E7A35'); label(s, 4.85, 3.72, 0.8, 'CH₃COO⁻', { size: 7.5, h: 0.26 });
  label(s, 0.7, 4.8, 5.6, `${EQ['HCl ionise']}  (complete, →)`, { size: 10.5, h: 0.28 });
  label(s, 0.7, 5.12, 5.6, `**${EQ['acid ionise']}**  (partial, ⇌)`, { size: 10.5, h: 0.28 });
  D.card(s, 6.8, 1.3, 6.08, 2.75, 'Key ideas (HT)', [
    'Carboxylic acids are **weak acids**: in water they **only partially ionise**.',
    'Most molecules stay un-ionised, so [H⁺] is **lower** than for a strong acid of the **same concentration**.',
    'So their solutions have a **higher pH** (less acidic) and react **more slowly**, e.g. with carbonates.',
  ]);
  D.workedSteps(s, 6.8, 4.2, 6.08, 2.05, 'Weak ≠ dilute', 'Compare 0.1 mol/dm³ HCl with 0.1 mol/dm³ CH₃COOH.', [['Concentration', 'the same: both 0.1 mol/dm³'], ['Strength', 'HCl fully ionised, CH₃COOH partly'], ['Answer', 'HCl has the lower pH (more H⁺)']]);
  D.quickCheck(s, 'Magnesium is added to equal concentrations of hydrochloric and ethanoic acid. Which fizzes **faster**? Explain.');
  D.notes(s, 'HT only (4.7.2.3): "Carboxylic acids are weak acids, explain why in terms of partial ionisation (do not need to know the equilibrium expression)". Quick check: hydrochloric acid: fully ionised so higher concentration of H⁺ ions, more frequent collisions with Mg. Approximate pH of 0.1 mol/dm³: HCl 1, ethanoic acid about 2.9.');
  reg(s, 'Weak acids (HT)');
}

// ======================= ESTERS =======================
{
  const s = D.contentHeader('Esters', 'Specification 4.7.2.4 • carboxylic acid + alcohol ⇌ ester + water', { p: true, tag: '4.7.2.4' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'ethanoic acid + ethanol → ethyl ethanoate + water (acid catalyst)');
  label(s, 0.6, 1.45, 2.4, '**ethanoic acid**', { size: 10.5, h: 0.26 });
  acid(s, 0.75, 2.4, 2, 0.24, 10);
  label(s, 2.95, 2.22, 0.3, '**+**', { size: 14, h: 0.34 });
  label(s, 3.2, 1.45, 3.0, '**ethanol**', { size: 10.5, h: 0.26 });
  alcohol(s, 3.45, 2.4, 2, 0.24, 10);
  oval(s, 2.43, 2.4, 0.78, 0.42, null, C.red, { dash: 'dash', lw: 1.25 }); oval(s, 3.45, 2.4, 0.36, 0.36, null, C.red, { dash: 'dash', lw: 1.25 });
  label(s, 0.6, 3.05, 5.6, 'The –**OH** from the acid and the **H** from the alcohol join to form **water**.', { size: 10, h: 0.3, color: C.red });
  arrow(s, 3.4, 3.4, 3.4, 3.75, C.ink, 2);
  label(s, 0.6, 3.85, 5.6, '**ethyl ethanoate** (an ester) + H₂O', { size: 10.5, h: 0.26 });
  rowMol(s, 1.3, 4.7, [H2, { u: 'O', uo: 2 }, { a: 'O' }, H2, H2], { left: 'H', right: 'H', g: 0.27, size: 10 });
  label(s, 0.6, 5.35, 5.6, 'functional group  **–COO–**', { size: 10.5, h: 0.28, color: C.blue });
  D.card(s, 6.8, 1.3, 6.08, 2.6, 'Key ideas', [
    'Esters have the functional group **–COO–**.',
    'Made by warming a **carboxylic acid** with an **alcohol** and a **concentrated sulfuric acid catalyst**.',
    '**' + EQ['ester'] + '**',
    'Esters are **volatile** with **fruity smells**: used in **perfumes** and **food flavourings**; ethyl ethanoate is a **solvent**.',
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.05, 6.08, 2.2, 'Naming an ester', 'Name the ester made from ethanol and ethanoic acid.', [['Alcohol part', 'ethanol → **ethyl** (first word)'], ['Acid part', 'ethanoic acid → **ethanoate** (second word)'], ['Answer', 'ethyl ethanoate, CH₃COOC₂H₅']]);
  D.quickCheck(s, 'How could you tell, safely, that an ester has formed? Why does the reaction mixture need a **catalyst**?');
  D.notes(s, 'AQA 4.7.2.4: "Esters have the functional group –COO–. Ethanoic acid reacts with ethanol in the presence of an acid catalyst to produce ethyl ethanoate. Students should know that ethyl ethanoate is the product of the reaction between ethanol and ethanoic acid; recognise esters from names or formulae; know uses." Only ethyl ethanoate needs to be named at GCSE; naming others is stretch. Quick check: waft to smell a fruity odour (or pour into sodium carbonate solution and smell); the reaction is slow and reversible, the catalyst speeds it up.');
  reg(s, 'Esters');
}
function ring(s, cx, cy, r) { oval(s, cx, cy, 2 * r + 0.16, 2 * r + 0.16, null, C.red, { dash: 'dash', lw: 1.25 }); }

// ======================= NAMING ESTERS (stretch) =======================
{
  const s = D.contentHeader('Esters: naming, formulae and Mr', 'Specification 4.7.2.4 • beyond ethyl ethanoate', { stretch: true, p: true, tag: '4.7.2.4' });
  const rows = [['methanol', 'methanoic acid', 'methyl methanoate', EQ['ester 2']], ['ethanol', 'ethanoic acid', 'ethyl ethanoate', EQ['ester']], ['ethanol', 'propanoic acid', 'ethyl propanoate', EQ['ester 3']]];
  s.addTable([['Alcohol', 'Carboxylic acid', 'Ester', 'Equation (checked)'].map(HDR), ...rows.map((r, i) => r.map((c2, j) => tcell(c2, i, { bold: j === 2 })))],
    { x: 0.45, y: 1.3, w: 12.43, colW: [1.7, 2.0, 2.2, 6.53], rowH: 0.48, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.workedSteps(s, 0.45, 3.4, 6.1, 2.85, 'Worked example: Mr and yield', '6.0 g of ethanoic acid reacts with excess ethanol. Find the maximum mass of ethyl ethanoate.', [['Moles', `6.0 ÷ ${Mr('CH3COOH')} = 0.10 mol`], ['Ratio', '1 : 1, so 0.10 mol of ester'], ['Answer', `0.10 × ${Mr('CH3COOC2H5')} = 8.8 g`]]);
  calc('mol ethanoic', 6.0 / 60, 0.1); calc('mass ester', 0.1 * 88, 8.8, 1e-9);
  D.card(s, 6.8, 3.4, 6.08, 2.85, 'Why the yield is below 100%', [
    'The reaction is **reversible** (⇌): it reaches **equilibrium**, so the acid and alcohol never fully react.',
    'Esters are **volatile**: some is lost by evaporation.',
    `If 5.5 g is collected: percentage yield = 5.5 ÷ 8.8 × 100 = **${(5.5 / 8.8 * 100).toFixed(1)}%**.`,
  ]);
  calc('ester yield', Math.round(5.5 / 8.8 * 1000) / 10, 62.5);
  D.quickCheck(s, 'Name the ester made from **methanol** and **ethanoic acid**, and give its molecular formula.');
  eq('methyl ethanoate', [[1, 'CH3COOH', 'l'], [1, 'CH3OH', 'l']], [[1, 'CH3COOCH3', 'l'], [1, 'H2O', 'l']], { rev: true });
  D.notes(s, 'Quick check: methyl ethanoate, CH₃COOCH₃ (C₃H₆O₂). Mr ethyl ethanoate 88, ethanoic acid 60: checked. Naming esters other than ethyl ethanoate is beyond the AQA requirement: used here as stretch only.');
  reg(s, 'Naming esters');
}

// ======================= RECAP 6 / HIGHER 3 =======================
RC.push(D.recapSlide(6, 'Specification 4.7.2.3–4.7.2.4 • carboxylic acids and esters', [
  { q: 'Ethanoic acid is added to calcium carbonate. Give **one** observation and name **all** the products.', marks: 3, ms: 'fizzing / bubbles / solid disappears (1); calcium ethanoate (1); water and carbon dioxide (1).' },
  { q: 'Name the ester formed when ethanol reacts with ethanoic acid and give the catalyst used.', marks: 2, ms: 'ethyl ethanoate (1); (concentrated) sulfuric acid / an acid catalyst (1).' },
  { q: 'Give **two** properties of esters that make them useful in perfumes.', marks: 2, ms: 'volatile / evaporate easily (1); pleasant / fruity smell (1).' },
]));
eq('CaCO3 check', [[2, 'CH3COOH', 'aq'], [1, 'CaCO3', 's']], [[1, 'Ca(CH3COO)2', 'aq'], [1, 'H2O', 'l'], [1, 'CO2', 'g']]);
reg(RC[7].s, 'Recap 6');
RC.push(D.recapSlide(3, 'Grade 7–9 • alkenes, alcohols, acids and esters', [
  { q: 'Explain why a 0.1 mol/dm³ solution of ethanoic acid has a higher pH than a 0.1 mol/dm³ solution of hydrochloric acid.', marks: 3, ht: true, ms: 'ethanoic acid is a weak acid (1); only partially ionised in water (1); so the concentration of H⁺ ions is lower (than in HCl, which is fully ionised) (1).' },
  { q: 'A student says "ethene can be converted into ethyl ethanoate in **three** steps". Name the reagents for each step and the substance made at the end of each step.', marks: 4, ms: 'ethene + steam (H₃PO₄ catalyst) → ethanol (1); ethanol + oxidising agent (e.g. acidified potassium dichromate) → ethanoic acid (1); ethanoic acid + ethanol (1); with acid catalyst → ethyl ethanoate (1).' },
  { q: '4.6 g of ethanol is burned completely. Calculate the mass of carbon dioxide produced. (Mr: C₂H₅OH = 46, CO₂ = 44)', marks: 3, ms: 'moles ethanol = 4.6 ÷ 46 = 0.10 (1); 1 : 2 ratio so 0.20 mol CO₂ (1); 0.20 × 44 = 8.8 g (1).' },
], { higher: true }));
calc('HP3 mol', 4.6 / 46, 0.1, 1e-12); calc('HP3 CO2 mass', 0.2 * 44, 8.8, 1e-9); calc('Mr CO2', Mr('CO2'), 44);
reg(RC[8].s, 'Higher practice 3');

// ============================================================ 4.7.3 ============================================================
// ======================= ADDITION POLYMERISATION =======================
{
  const s = D.contentHeader('Addition polymerisation', 'Specification 4.7.3.1 • many alkene monomers join into one long chain', { p: true, tag: '4.7.3.1' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'n ethene molecules → poly(ethene): the C=C opens to link the monomers');
  label(s, 0.7, 2.35, 0.4, '**n**', { size: 16, h: 0.4, color: C.blue });
  draw(s, 'ethene', 1.25, 2.55, 0.32, 12);
  arrow(s, 2.55, 2.55, 3.35, 2.55, C.ink, 2.5);
  label(s, 2.4, 2.1, 1.1, 'heat, pressure, catalyst', { size: 8.5, h: 0.38 });
  const info = rowMol(s, 4.2, 2.55, [H2, H2], { g: 0.32, size: 12 }); repeatUnit(s, info, 2, { ext: 0.55, hh: 0.8 });
  label(s, 0.8, 3.45, 2.2, 'monomer: **ethene**', { size: 10.5, h: 0.3 }); label(s, 3.7, 3.45, 2.6, 'polymer: **poly(ethene)**', { size: 10.5, h: 0.3 });
  label(s, 0.6, 3.78, 5.8, 'a short section of the chain:', { size: 10, h: 0.26, italic: true, align: 'left' });
  rowMol(s, 1.0, 4.8, ALK(8), { g: 0.29, size: 10 });
  line(s, 0.75, 4.8, 0.87, 4.8, C.ink, 1.25); line(s, 1.0 + 14 * 0.29 + 0.13, 4.8, 1.0 + 14 * 0.29 + 0.27, 4.8, C.ink, 1.25);
  label(s, 0.45, 4.67, 0.3, '…', { size: 12, h: 0.26 }); label(s, 5.4, 4.67, 0.3, '…', { size: 12, h: 0.26 });
  D.card(s, 6.8, 1.3, 6.08, 2.85, 'Key ideas', [
    'Alkenes can be used to make polymers such as **poly(ethene)** and **poly(propene)** by **addition polymerisation**.',
    'Many small **monomers** join to make very large molecules (**polymers**).',
    'In addition polymers the **repeating unit has the same atoms as the monomer**: no other molecule is formed.',
    'The C=C of the monomer becomes a C–C in the chain; the bonds out of the brackets join the next unit.',
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.3, 6.08, 1.95, 'Drawing a repeating unit', 'Draw poly(propene) from propene, CH₂=CHCH₃.', [['Draw', 'the two C=C carbons in a row, now joined by C–C'], ['Copy', 'H, H on one; H and CH₃ on the other'], ['Answer', 'brackets through the end bonds; n outside']]);
  D.quickCheck(s, 'Why is addition polymerisation said to have **100% atom economy**?');
  D.notes(s, 'Quick check: all monomer atoms end up in the polymer; there is only one product. AQA 4.7.3.1: "Students should be able to recognise addition polymers and monomers from diagrams in the forms shown and from the presence of the functional group C=C in the monomers; draw diagrams to represent the formation of a polymer from a given alkene monomer; relate the repeating unit to the monomer."');
  reg(s, 'Addition polymerisation');
}

// ======================= MONOMER <-> REPEATING UNIT =======================
{
  const s = D.contentHeader('Monomers and repeating units', 'Specification 4.7.3.1 • going both ways', { p: true, tag: '4.7.3.1' });
  const items = [
    ['propene', 'poly(propene)', [H2, { u: 'H', d: 'CH₃' }], 'C₃H₆'],
    ['chloroethene', 'poly(chloroethene) PVC', [H2, { u: 'H', d: 'Cl' }], 'C₂H₃Cl'],
    ['tetrafluoroethene', 'poly(tetrafluoroethene) PTFE', [{ u: 'F', d: 'F' }, { u: 'F', d: 'F' }], 'C₂F₄'],
  ];
  items.forEach(([mon, pol, row, f], i) => {
    const x = 0.45 + i * 4.2;
    box(s, x, 1.3, 4.0, 3.75, C.panel, 'DED4EE', { shape: SH.ROUNDED_RECTANGLE, r: 0.06, lw: 0.75 });
    label(s, x, 1.36, 4.0, `**${mon}** (${f})`, { size: 11.5, h: 0.3 });
    rowMol(s, x + 1.7, 2.45, row.map(r => Object.assign({}, r)), { orders: [2], g: 0.3, size: 11 });
    arrow(s, x + 2.0, 3.15, x + 2.0, 3.45, C.ink, 2);
    const info = rowMol(s, x + 1.7, 4.1, row.map(r => Object.assign({}, r)), { g: 0.3, size: 11 }); repeatUnit(s, info, 2, { ext: 0.55, hh: 0.6 });
    label(s, x, 4.84, 4.0, `**${pol}**`, { size: 10.5, h: 0.2, color: C.blue });
  });
  D.card(s, 0.45, 5.17, 6.1, 1.08, 'Polymer → monomer', ['Take the repeating unit, **remove the brackets and the end bonds**, and put a **C=C** between the two carbons.'], { size: 11 });
  D.card(s, 6.8, 5.17, 6.08, 1.08, 'Name it', ['Polymer name = **poly(monomer name)**. Brackets are needed for names with more than one word.'], { size: 11 });
  D.quickCheck(s, 'Poly(styrene) has the repeating unit –CH₂–CH(C₆H₅)–. Draw the **monomer** and give its molecular formula.');
  calc('styrene', parseF('C8H8').atoms.C, 8);
  D.notes(s, 'Quick check: styrene CH₂=CH–C₆H₅, C₈H₈. Drawing note: the CH₃ group is written as a condensed group on the diagram to save space; in exams either style is accepted if the bonding is correct.');
  reg(s, 'Monomers and repeating units');
}

// ======================= POLYMER CALCULATIONS (stretch) =======================
{
  const s = D.contentHeader('Polymers: Mr and chain length', 'Specification 4.7.3.1 with 4.3.1 • n, Mr and atom economy', { stretch: true, p: true, tag: '4.7.3.1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 2.45, 'Worked example 1', 'A poly(ethene) molecule has n = 5000. Calculate its Mr.', [['Unit', 'C₂H₄: 2(12) + 4(1) = 28'], ['Multiply', '5000 × 28'], ['Answer', `Mr = ${(5000 * Mr('C2H4')).toLocaleString('en-GB')}`]]);
  D.workedSteps(s, 0.45, 3.9, 6.1, 2.35, 'Worked example 2', 'A sample of PVC has Mr = 125 000. Find n.', [['Unit', `C₂H₃Cl: 24 + 3 + 35.5 = ${Mr('C2H3Cl')}`], ['Divide', `125 000 ÷ ${Mr('C2H3Cl')}`], ['Answer', `n = ${125000 / Mr('C2H3Cl')} repeating units`]]);
  calc('PVC n', 125000 / Mr('C2H3Cl'), 2000);
  D.card(s, 6.8, 1.3, 6.08, 2.45, 'Real polymers are mixtures', [
    'A polymer sample contains chains of **different lengths**, so the Mr quoted is an **average**.',
    'Longer chains → more **intermolecular forces** → higher melting point and stronger material (link to 4.2.2.5).',
  ], { size: 11 });
  D.card(s, 6.8, 3.9, 6.08, 2.35, 'Identify the polymer type', [
    'Monomer has **C=C**, one product → **addition** polymer.',
    'Two different monomers, each with **two functional groups**, and **water** is lost → **condensation** polymer (next slide, HT).',
  ], { fill: C.cream, border: 'F1D9A8', headColor: C.orange, size: 11 });
  D.quickCheck(s, 'A poly(propene) chain has Mr = 84 000. How many propene monomers joined to make it?');
  calc('PP n', 84000 / Mr('C3H6'), 2000);
  D.notes(s, 'Quick check: Mr(C₃H₆) = 42; 84 000 ÷ 42 = 2000. All values checked in the build.');
  reg(s, 'Polymer calculations');
}

// ======================= CONDENSATION POLYMERISATION (HT) =======================
{
  const s = D.contentHeader('Condensation polymerisation', 'Specification 4.7.3.2 • two functional groups per monomer; water is lost', { ht: true, p: true, tag: '4.7.3.2' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'block diagram: a diol and a dicarboxylic acid make a polyester');
  const blk = (x, y, col, t) => block(s, x, y, 0.7, 0.42, col[0], col[1], t, { size: 9 });
  const A = ['D6E9C6', '4E7A35'], B = ['F5D1A0', 'A86A12'];
  label(s, 0.6, 1.45, 5.8, '**diol** (alcohol group at **each** end) + **dicarboxylic acid** (–COOH at each end)', { size: 10, h: 0.3 });
  label(s, 0.55, 2.0, 0.55, 'HO–', { size: 11, h: 0.42, color: C.red, bold: true }); blk(1.05, 2.0, A, ''); label(s, 1.75, 2.0, 0.5, '–OH', { size: 11, h: 0.42, color: C.red, bold: true });
  label(s, 2.3, 2.0, 0.3, '+', { size: 14, h: 0.42, bold: true });
  label(s, 2.55, 2.0, 0.85, 'HOOC–', { size: 11, h: 0.42, color: C.red, bold: true }); blk(3.38, 2.0, B, ''); label(s, 4.08, 2.0, 0.85, '–COOH', { size: 11, h: 0.42, color: C.red, bold: true });
  arrow(s, 3.3, 2.6, 3.3, 3.05, C.ink, 2);
  label(s, 0.55, 3.25, 0.4, '…–', { size: 11, h: 0.42 });
  let x = 0.95; const lk = ['–O–CO–', '–CO–O–', '–O–CO–', '–…']; for (let k = 0; k < 4; k++) { block(s, x, 3.25, 0.55, 0.42, (k % 2 ? B : A)[0], (k % 2 ? B : A)[1], ''); label(s, x + 0.55, 3.25, 0.8, lk[k], { size: 9.5, h: 0.42, bold: true, color: C.blue }); x += 1.35; }
  label(s, 0.6, 3.75, 5.8, 'ester links  **–O–CO–**  join the monomers', { size: 10, h: 0.28 });
  label(s, 0.6, 4.1, 5.8, '**+ water**: one H₂O for every new ester link', { size: 11, h: 0.3, color: C.red });
  label(s, 0.6, 4.55, 5.8, 'repeating unit contains **one of each** monomer', { size: 10.5, h: 0.28 });
  label(s, 0.6, 4.85, 5.8, '–[ –O–■–O–CO–▲–CO– ]ₙ–   +  2n H₂O', { size: 12, h: 0.32, bold: true });
  D.card(s, 6.8, 1.3, 6.08, 2.7, 'Key ideas (HT)', [
    'Condensation polymerisation involves monomers with **two functional groups** each.',
    'When they react they join together, usually **losing small molecules such as water**: so it is called **condensation**.',
    'The simplest: **two different monomers**, each with **two of the same** functional group (e.g. a diol + a dicarboxylic acid → **polyester**).',
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.15, 6.08, 2.1, 'Count the water', 'How many water molecules form when n diol + n diacid make a polyester?', [['Links', 'each repeating unit contains 2 ester links'], ['Rule', 'one H₂O per link'], ['Answer', '2n H₂O']]);
  D.quickCheck(s, 'Give **two** differences between addition and condensation polymerisation.');
  D.notes(s, 'HT only. AQA 4.7.3.2: "Condensation polymerisation involves monomers with two functional groups. When these types of monomers react they join together, usually losing small molecules such as water, and so the reactions are called condensation reactions. The simplest polymers are produced from two different monomers with two of the same functional groups on each monomer. Students should be able to explain the basic principles of condensation polymerisation by reference to the functional groups in the monomers and the repeating units in the polymers." Blocks represent the carbon chains. Quick check: addition: one monomer type with C=C, only one product; condensation: two functional groups per monomer (often two monomers), small molecule (water) also formed.');
  reg(s, 'Condensation polymerisation (HT)');
}

// ======================= CONDENSATION: worked example (HT stretch) =======================
{
  const s = D.contentHeader('A real polyester: counting atoms', 'Specification 4.7.3.2 • ethane-1,2-diol + hexanedioic acid', { ht: true, stretch: true, p: true, tag: '4.7.3.2' });
  D.card(s, 0.45, 1.3, 6.1, 2.1, 'The monomers', [
    '**ethane-1,2-diol**  HO–CH₂–CH₂–OH   (C₂H₆O₂)',
    '**hexanedioic acid**  HOOC–(CH₂)₄–COOH   (C₆H₁₀O₄)',
    `Repeating unit: –O–CH₂CH₂–O–CO–(CH₂)₄–CO–  =  **C₈H₁₂O₄** (Mr ${Mr('C8H12O4')})`,
  ], { size: 11 });
  D.workedSteps(s, 0.45, 3.55, 6.1, 2.7, 'Check it balances', 'C₂H₆O₂ + C₆H₁₀O₄ → repeating unit + water', [['Add', 'C₈H₁₆O₆ in the two monomers'], ['Subtract', 'repeating unit C₈H₁₂O₄ leaves H₄O₂'], ['Answer', '= **2H₂O** per repeating unit ✓']]);
  calc('Mr diol', Mr('C2H6O2'), 62); calc('Mr diacid', Mr('C6H10O4'), 146); calc('unit + 2 water', Mr('C8H12O4') + 2 * 18, 62 + 146);
  D.card(s, 6.8, 1.3, 6.08, 2.1, 'Mass lost as water', [
    `For each repeating unit: mass of monomers = 62 + 146 = **208**; polymer gains **172**; water = **36**.`,
    `% of monomer mass lost as water = 36 ÷ 208 × 100 = **${(36 / 208 * 100).toFixed(1)}%**`,
  ], { size: 11 });
  calc('% water lost', Math.round(36 / 208 * 1000) / 10, 17.3);
  D.workedSteps(s, 6.8, 3.55, 6.08, 2.7, 'Grade 9: predict the mass', '208 kg of monomers (1 : 1 by moles) polymerise completely. Mass of polyester?', [['Ratio', '208 g → 172 g polymer + 36 g water'], ['Scale', '208 kg of monomers in total'], ['Answer', '172 kg of polyester (36 kg water)']]);
  D.quickCheck(s, 'Why is the atom economy of a condensation polymerisation **always below 100%**?');
  D.notes(s, 'Quick check: a second product (water) is always formed, so not all atoms of the reactants end up in the polymer. Atom economy here = 172/208 × 100 = 82.7%. Names of the monomers are not required by AQA: stretch only.');
  calc('AE polyester', Math.round(172 / 208 * 1000) / 10, 82.7);
  reg(s, 'Polyester worked example');
}

// ======================= AMINO ACIDS (HT) =======================
{
  const s = D.contentHeader('Amino acids and proteins', 'Specification 4.7.3.3 • a natural condensation polymer', { ht: true, p: true, tag: '4.7.3.3' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'glycine has an amine group and a carboxylic acid group');
  label(s, 0.6, 1.4, 5.8, '**glycine**, H₂NCH₂COOH', { size: 11, h: 0.28 });
  rowMol(s, 1.2, 2.6, [{ a: 'N', u: 'H' }, H2, { u: 'O', uo: 2 }, { a: 'O' }], { left: 'H', right: 'H', g: 0.33, size: 11 });
  box(s, 1.0, 1.75, 1.1, 1.05, null, '2F5FA8', { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1.25 }); label(s, 0.85, 2.85, 1.4, 'amine group –NH₂', { size: 9.5, h: 0.25, color: '2F5FA8' });
  box(s, 2.95, 1.75, 1.77, 1.05, null, C.red, { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1.25 }); label(s, 2.9, 2.85, 1.9, 'carboxylic acid –COOH', { size: 9.5, h: 0.25, color: C.red });
  label(s, 0.6, 3.5, 5.8, '**amino acids join**: –COOH of one reacts with –NH₂ of the next', { size: 10.5, h: 0.3 });
  const cols = [['F6C6DC', 'C2185B'], ['A9C8F0', '2F5FA8'], ['D6E9C6', '4E7A35'], ['F5D1A0', 'A86A12'], ['E6DCF3', '6A3FA0']];
  cols.forEach((c, k) => { ball(s, 1.1 + k * 0.95, 4.2, 0.26, c[0], c[1], 1.25); if (k) line(s, 1.36 + (k - 1) * 0.95, 4.2, 0.84 + k * 0.95, 4.2, C.ink, 2); });
  cols.slice(1).forEach((c, k) => label(s, 1.15 + k * 0.95, 4.5, 0.9, '+H₂O', { size: 8.5, h: 0.22, color: C.red }));
  label(s, 0.6, 4.85, 5.8, 'polypeptide (protein): different amino acids in a specific order', { size: 10, h: 0.3, italic: true });
  D.card(s, 6.8, 1.3, 6.08, 2.7, 'Key ideas (HT)', [
    'Amino acids have **two different functional groups**: an **amine** (–NH₂) and a **carboxylic acid** (–COOH).',
    'They react by **condensation polymerisation** to produce **polypeptides**, losing **water**.',
    '**Different amino acids** can be combined in the same chain to produce **proteins**.',
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.15, 6.08, 2.1, 'Count the water', 'A protein chain is made from 150 amino acids. How many H₂O are released?', [['Rule', 'n amino acids → (n − 1) links'], ['Apply', '150 − 1'], ['Answer', '149 water molecules']]);
  D.quickCheck(s, 'Glycine (Mr 75) forms a chain of 3. Calculate the Mr of the tripeptide.');
  D.notes(s, 'HT only (4.7.3.3). Spec: "Amino acids have two different functional groups in a molecule. Amino acids react by condensation polymerisation to produce polypeptides. For example: glycine is H₂NCH₂COOH and polymerises to produce the polypeptide (–HNCH₂COO–)ₙ + nH₂O. Different amino acids can be combined in the same chain to produce proteins." Quick check: 3 × 75 − 2 × 18 = 189 (checked). Dipeptide checked: ' + EQ['dipeptide'] + '.');
  reg(s, 'Amino acids (HT)');
}

// ======================= DNA AND NATURAL POLYMERS =======================
{
  const s = D.contentHeader('DNA and other naturally occurring polymers', 'Specification 4.7.3.4 • the polymers of life', { p: true, tag: '4.7.3.4' });
  const p = D.panel(s, 0.45, 1.3, 6.1, 4.95, 'DNA: two polymer chains wound into a double helix');
  const N = 60, x0 = 0.9, x1 = 6.1, yc = 3.0, A = 0.85;
  const pt = (k, ph) => [x0 + (x1 - x0) * k / N, yc + A * Math.sin(k / N * 4 * Math.PI + ph)];
  for (let k = 0; k < N; k++) { const [a, b] = pt(k, 0), [c2, d] = pt(k + 1, 0); line(s, a, b, c2, d, '6A3FA0', 2.5); const [e, f] = pt(k, Math.PI), [g, h] = pt(k + 1, Math.PI); line(s, e, f, g, h, 'B8730A', 2.5); }
  const baseC = ['E06666', '5B9BD5', '6AA84F', 'F2C200'];
  for (let k = 2; k < N; k += 4) { const [a, b] = pt(k, 0), [, d] = pt(k, Math.PI); const mid = (b + d) / 2; line(s, a, b, a, mid, baseC[(k / 2) % 4 | 0], 2.5); line(s, a, mid, a, d, baseC[((k / 2) + 2) % 4 | 0], 2.5); }
  label(s, 0.7, 4.05, 5.6, 'sugar–phosphate backbones (purple, orange) • base pairs (coloured rungs)', { size: 9.5, h: 0.28, italic: true });
  s.addTable([['Natural polymer', 'Monomer'].map(HDR), [tcell('DNA', 0, { bold: true }), tcell('nucleotides (four different ones)', 0)], [tcell('proteins', 1, { bold: true }), tcell('amino acids', 1)], [tcell('starch, cellulose', 0, { bold: true }), tcell('sugars (glucose)', 0)]],
    { x: 0.75, y: 4.4, w: 5.5, colW: [2.0, 3.5], rowH: 0.34, fontFace: 'Calibri', fontSize: 10.5, color: C.text, valign: 'middle', align: 'center', border: { type: 'solid', color: C.line, pt: 0.75 } });
  D.card(s, 6.8, 1.3, 6.08, 3.1, 'Key ideas', [
    '**DNA** (deoxyribonucleic acid) encodes the **genetic instructions** for the development and functioning of living organisms and viruses.',
    'Most DNA molecules are **two polymer chains**, made from **four different monomers** called **nucleotides**, in a **double helix**.',
    'Other natural polymers: **proteins** (amino acids), **starch** and **cellulose** (sugars).',
  ], { size: 11 });
  D.workedSteps(s, 6.8, 4.55, 6.08, 1.7, 'Link to biology', 'Why can starch be broken down into glucose?', [['Polymer', 'starch is a chain of glucose monomers'], ['Answer', 'hydrolysis breaks the links (reverse of condensation)']]);
  D.quickCheck(s, 'Name the **monomers** of (a) DNA, (b) cellulose, (c) proteins.');
  D.notes(s, 'AQA 4.7.3.4: "DNA (deoxyribonucleic acid) is a large molecule essential for life. DNA encodes genetic instructions for the development and functioning of living organisms and viruses. Most DNA molecules are two polymer chains, made from four different monomers called nucleotides, in the form of a double helix. Other naturally occurring polymers important for life include proteins, starch and cellulose. Students should be able to name the types of monomers from which these naturally occurring polymers are made." Quick check: nucleotides; sugars (glucose); amino acids. The hydrolysis line is a biology link, beyond the chemistry spec.');
  reg(s, 'DNA and natural polymers');
}

// ======================= RECAP 7 / HIGHER 4 =======================
RC.push(D.recapSlide(7, 'Specification 4.7.3 • polymers', [
  { q: 'Draw the repeating unit of the polymer made from chloroethene, CH₂=CHCl, and name the polymer.', marks: 3, ms: 'two carbons, single C–C bond, 3 H and 1 Cl (1); bonds through brackets with n (1); poly(chloroethene) / PVC (1).' },
  { q: 'Name the monomers of (a) starch and (b) DNA.', marks: 2, ms: '(a) sugars / glucose (1). (b) nucleotides (1).' },
  { q: 'Describe the structure of a DNA molecule.', marks: 2, ms: 'two polymer chains (1); in a double helix (1). Accept made from four different nucleotides.' },
]));
reg(RC[9].s, 'Recap 7');
RC.push(D.recapSlide(4, 'Grade 7–9 • polymers (HT)', [
  { q: 'Compare addition polymerisation and condensation polymerisation. Refer to the monomers, the functional groups and the products.', marks: 4, ht: true, ms: 'addition: monomers contain C=C (1); addition: only one product / polymer only (1); condensation: monomers have two functional groups (each) / often two different monomers (1); condensation: a small molecule such as water is also formed (1).' },
  { q: 'Glycine (Mr 75) and alanine (Mr 89) join to form a dipeptide. Calculate the Mr of the dipeptide.', marks: 2, ht: true, ms: '75 + 89 = 164 (1); − 18 for water = 146 (1).' },
  { q: 'A sample of poly(tetrafluoroethene) has an average Mr of 250 000. Calculate the average number of monomer units per chain. (C = 12, F = 19)', marks: 2, ms: 'Mr of C₂F₄ = 100 (1); n = 2500 (1).' },
], { higher: true }));
calc('dipeptide gly-ala', 75 + 89 - 18, 146); calc('Mr alanine', Mr('NH2CH(CH3)COOH'), 89); calc('Mr C2F4', Mr('C2F4'), 100); calc('PTFE n', 250000 / 100, 2500);
reg(RC[10].s, 'Higher practice 4');

// ======================= SUMMARY: REACTION MAP =======================
{
  const s = D.contentHeader('Summary: the organic reaction map', '4.7.1–4.7.3 • learn the reagents and conditions on every arrow', { stretch: true, tag: 'Summary' });
  const nodes = {
    crude: [0.6, 1.5, 'crude oil', ['E8DCCB', '8A6A3A']], alkane: [0.6, 3.15, 'alkanes CₙH₂ₙ₊₂', ['DCE8F7', '2F5FA8']],
    alkene: [4.6, 3.15, 'alkenes CₙH₂ₙ', ['EFE6FA', '6A3FA0']], poly: [4.6, 5.3, 'poly(alkenes)', ['F6E6F2', 'C2185B']],
    dihalo: [4.6, 1.5, 'dihaloalkanes', ['D6E9C6', '4E7A35']], alcohol: [8.6, 3.15, 'alcohols –OH', ['FBE6DA', 'B8730A']],
    sugar: [8.6, 1.5, 'sugar (glucose)', ['F7F0D0', '9A7A1A']], acidN: [8.6, 5.3, 'carboxylic acids –COOH', ['F9E0DA', 'C8414C']],
    ester: [11.0, 5.3, 'esters –COO–', ['E3EEF9', '2F5FA8']], co2: [0.6, 5.3, 'CO₂ + H₂O', ['EEEEEE', '6B7385']],
  };
  const NW = 2.2, NH = 0.62;
  Object.values(nodes).forEach(([x, y, t, c]) => { const w = x > 10 ? 1.85 : NW; box(s, x, y, w, NH, c[0], c[1], { shape: SH.ROUNDED_RECTANGLE, r: 0.08, lw: 1.5 }); label(s, x, y, w, `**${t}**`, { size: 11, h: NH }); });
  const L = (x1, y1, x2, y2, t, lx, ly, lw = 1.8) => { arrow(s, x1, y1, x2, y2, C.ink, 1.75); label(s, lx, ly, lw, t, { size: 9, h: 0.42, color: C.blue }); };
  L(1.7, 2.12, 1.7, 3.15, 'fractional distillation', 1.8, 2.4);
  L(2.8, 3.46, 4.6, 3.46, 'cracking (catalyst or steam)', 2.85, 2.98);
  L(4.6, 3.7, 2.8, 3.7, '+ H₂, Ni, 60 °C', 2.85, 3.75);
  L(5.7, 3.15, 5.7, 2.12, '+ Br₂ / Cl₂ (room temp)', 5.8, 2.4);
  L(5.7, 3.77, 5.7, 5.3, 'addition polymerisation', 5.8, 4.3);
  L(6.8, 3.46, 8.6, 3.46, '+ steam, 300 °C, 60–70 atm, H₃PO₄', 6.85, 2.9, 1.75);
  L(9.7, 2.12, 9.7, 3.15, 'yeast, 30–35 °C, anaerobic', 9.8, 2.4, 2.4);
  L(9.7, 3.77, 9.7, 5.3, 'oxidising agent', 9.8, 4.3);
  L(10.8, 5.61, 11.0, 5.61, '', 10.6, 5.0, 0.1);
  label(s, 10.55, 4.6, 2.3, '+ alcohol, conc. H₂SO₄ ⇌', { size: 9, h: 0.42, color: C.blue });
  L(1.7, 3.77, 1.7, 5.3, 'complete combustion (+ O₂)', 1.8, 4.3);
  D.quickCheck(s, 'Cover the blue labels. For each arrow, name the **type of reaction** (e.g. addition, oxidation, fermentation, condensation).');
  D.notes(s, 'Reaction types: fractional distillation (physical separation); cracking (thermal decomposition); hydrogenation, halogenation, hydration (all addition); addition polymerisation; fermentation; oxidation; esterification (a condensation reaction, reversible); combustion (oxidation). A common 6-mark question asks students to describe how to convert one substance into another in several steps.');
  reg(s, 'Reaction map');
}

// ======================= KEY WORDS =======================
reg(D.keyWords([
  ['Hydrocarbon', 'A compound of **hydrogen and carbon only**.'],
  ['Homologous series', 'Same general formula and functional group, similar chemical properties; members differ by **CH₂**.'],
  ['Alkane', 'Saturated hydrocarbon, **CₙH₂ₙ₊₂**; only C–C single bonds.'],
  ['Fractional distillation', 'Separating crude oil into **fractions** by boiling point in a column with a temperature gradient.'],
  ['Viscosity', 'How **thick** a liquid is; increases with chain length.'],
  ['Cracking', '**Thermal decomposition** of long-chain hydrocarbons into shorter alkanes and alkenes.'],
  ['Alkene', 'Unsaturated hydrocarbon with a **C=C**, **CₙH₂ₙ**.'],
  ['Unsaturated', 'Contains a **C=C double bond**; decolourises bromine water.'],
  ['Addition reaction', 'Atoms add across a **C=C**; one product.'],
  ['Functional group', 'The group of atoms that decides how a compound reacts: C=C, –OH, –COOH, –COO–.'],
  ['Fermentation', 'Sugar → ethanol + CO₂ using **yeast**, 30–35 °C, **anaerobic**.'],
  ['Weak acid (HT)', '**Partially ionises** in water, e.g. ethanoic acid.'],
  ['Ester', 'Made from an **alcohol + carboxylic acid**; **–COO–**; volatile, fruity smell.'],
  ['Addition polymer', 'Long chain from **alkene monomers**; repeating unit has the same atoms as the monomer.'],
  ['Condensation polymer (HT)', 'Monomers with **two functional groups** join and lose a **small molecule** (water).'],
  ['Nucleotide', 'One of the **four monomers** that make up the two chains of DNA.'],
], { notes: 'Cover the definitions and test each other. Higher-only terms are labelled HT.' }), 'Key words');

// ======================= FULL QUESTION =======================
reg(D.fullQuestion('From crude oil to esters. A company makes ethyl ethanoate (a solvent) starting from crude oil.', [
  { l: 'a', q: 'Petrol is collected higher up the fractionating column than diesel. Explain why.', marks: 2, ms: 'petrol molecules are smaller / have lower boiling points (1); so they condense at a lower temperature, higher up the column (where it is cooler) (1).' },
  { l: 'b', q: 'Decane is cracked:  C₁₀H₂₂ → C₆H₁₄ + 2X. Give the formula of X, name it, and describe the test that shows X is an alkene, with the result.', marks: 3, ms: 'C₂H₄ / ethene (1); add bromine water (1); orange to colourless (1).' },
  { l: 'c', q: 'X reacts with steam to make ethanol. Give **two** conditions and the equation.', marks: 3, ms: 'any two: ~300 °C / 60–70 atm / phosphoric acid catalyst (2); C₂H₄ + H₂O → C₂H₅OH (1).' },
  { l: 'd', q: 'Some ethanol is oxidised to ethanoic acid. Explain why ethanoic acid is described as a **weak** acid.', marks: 2, ht: true, ms: 'only partially / not fully ionised (1); in (aqueous) solution / releases few H⁺ ions (1).' },
  { l: 'e', q: 'Ethanol and ethanoic acid react to make ethyl ethanoate. Name the catalyst, write the equation and give the functional group of an ester.', marks: 3, ms: '(conc.) sulfuric acid (1); CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O (1); –COO– (1).' },
  { l: 'f', q: 'X can also be made into a polymer. Draw the repeating unit and name the type of polymerisation.', marks: 2, ms: 'repeating unit –CH₂–CH₂– with brackets and n (1); addition (1).', h: 0.9 },
  { l: 'g', q: '2.3 g of ethanol reacts with excess ethanoic acid. 2.9 g of ethyl ethanoate is collected. Calculate the percentage yield. (Mr: C₂H₅OH = 46, CH₃COOC₂H₅ = 88)', marks: 3, ms: 'moles ethanol = 2.3 ÷ 46 = 0.050 (1); theoretical mass = 0.050 × 88 = 4.4 g (1); yield = 2.9 ÷ 4.4 × 100 = 65.9% (1).', h: 1.25 },
  { l: 'h', q: 'Give **two** reasons why the yield in (g) is less than 100%.', marks: 2, ms: 'reaction is reversible / reaches equilibrium (1); ester is volatile, lost by evaporation / lost when separating (1).', h: 0.85 },
], 20, { subtitle: '20 marks • about 25 minutes • includes HT content', notes: 'Synoptic: links 4.7 with 4.3 (yield) and 4.6 (reversible reactions).' }), 'Full question');
calc('FQ moles', 2.3 / 46, 0.05, 1e-12); calc('FQ theo', 0.05 * 88, 4.4, 1e-9); calc('FQ yield', Math.round(2.9 / 4.4 * 1000) / 10, 65.9);
eq('FQ crack', [[1, 'C10H22', 'g']], [[1, 'C6H14', 'g'], [2, 'C2H4', 'g']]);

// ======================= HOMEWORK =======================
eq('HW heptane', [[1, 'C7H16', 'l'], [11, 'O2', 'g']], [[7, 'CO2', 'g'], [8, 'H2O', 'l']]);
eq('HW crack', [[1, 'C18H38', 'g']], [[1, 'C10H22', 'g'], [2, 'C2H4', 'g'], [1, 'C4H8', 'g']]);
eq('HW butene H2', [[1, 'C4H8', 'g'], [1, 'H2', 'g']], [[1, 'C4H10', 'g']]);
calc('HW C14 Mr', Mr('C14H30'), 198); assert(isAlkane('C14H30'));
calc('HW tetrapeptide', 4 * 75 - 3 * 18, 246);
const HW = [
  { n: '1', q: 'What is meant by a **homologous series**?', marks: 2, ms: 'same general formula (1); similar chemical properties / differ by CH₂ / trend in physical properties (1).' },
  { n: '2', q: 'Give the formula and the Mr of the alkane with 14 carbon atoms. (C = 12, H = 1)', marks: 2, ms: 'C₁₄H₃₀ (1); Mr = 198 (1).' },
  { n: '3', q: 'Balance the complete combustion of heptane, C₇H₁₆.', marks: 2, ms: 'CO₂ and H₂O (1); C₇H₁₆ + 11O₂ → 7CO₂ + 8H₂O (1).' },
  { n: '4', q: 'C₁₈H₃₈ → C₁₀H₂₂ + 2C₂H₄ + Y. Find Y and explain why cracking is useful.', marks: 3, ms: 'Y = C₄H₈ (1); makes shorter chains / petrol which are in demand (1); makes alkenes for polymers (1).' },
  { n: '5', q: 'Butene reacts with hydrogen. Name the product, the catalyst and the type of reaction.', marks: 2, ms: 'butane and nickel catalyst (1); addition / hydrogenation (1).' },
  { n: '6', q: 'Describe what you would **see** when propanol is added to (a) sodium and (b) water.', marks: 2, ms: '(a) fizzing / sodium disappears (1); (b) mixes / dissolves, no visible reaction (1).' },
  { n: '7', q: 'Write a balanced equation for ethanoic acid reacting with sodium carbonate.', marks: 2, ms: 'correct products sodium ethanoate, water, CO₂ (1); 2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂ (1).' },
  { n: '8', q: 'Explain why propanoic acid has a higher pH than nitric acid of the same concentration.', marks: 2, ht: true, ms: 'propanoic acid is weak / partially ionised (1); lower concentration of H⁺ ions (1).' },
  { n: '9', q: 'Draw the repeating unit of poly(propene).', marks: 2, ms: 'two C single bonded, 3 H and one CH₃ (1); brackets through end bonds and n (1).' },
  { n: '10', q: 'Four glycine molecules (Mr 75) join to form a chain. Calculate the Mr of the chain and name the type of polymerisation.', marks: 3, ht: true, ms: '3 water lost (1); 4 × 75 − 3 × 18 = 246 (1); condensation (1).' },
  { n: '11', q: 'Ethanol can be made by **fermentation** of sugar or by **hydration** of ethene. Evaluate the two methods. [6-mark extended response]', marks: 6, levels: true, h: 1.9, ms: D.levels6([
    'Fermentation: sugar from crops is renewable; low temperature (30–35 °C) so less energy; yeast catalyst.',
    'Fermentation: slow batch process; dilute product (~15%) needs fractional distillation; atom economy 51% (CO₂ waste, though CO₂ was absorbed by the crops).',
    'Hydration: ethene from crude oil, which is finite; high temperature and pressure so high energy cost.',
    'Hydration: fast continuous process; pure ethanol; atom economy 100%.',
    'Judgement: depends on the country, e.g. fermentation where sugar cane is plentiful; hydration where oil is cheap and lots of pure ethanol is needed.',
  ], 'Level 3 answers compare at least two factors for each method AND give a justified conclusion.') },
];
D.homework('Answer every question in full sentences. HT questions are Higher tier only. Use correct formulae.', HW, 28);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
RC.forEach((r, i) => console.log(`practice slide ${i + 1}: ${r.total} marks`));
assert.deepStrictEqual(RC.map(r => r.total), [7, 8, 9, 6, 9, 7, 9, 7, 10, 7, 8]);
console.log(`${EQLIST.length} equations asserted`);
const out = path.join(__dirname, 'Section_4_7_OrganicChemistry_Higher.pptx');
D.save(out).then(() => { console.log(`slides: ${D.slideNo}`); console.log(SLIDES.join('\n')); });
