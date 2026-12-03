// alevel_common.js — shared settings and helpers for OCR A Level Chemistry A (H432) lesson decks.
// Built on the AQA lesson template (aqa-maths/maths_lesson.js) like aqa-chemistry/chem_common.js:
// OCR branding, the OCR data-sheet relative atomic masses, a formula parser that handles charges and hydrates,
// an equation checker (atoms, charge, state symbols) and drawing helpers that later decks add to.
'use strict';
const assert = require('assert');
const T = require('../aqa-maths/maths_lesson');
const chem = require('../aqa-chemistry/chem_common');
const { C, calc } = T;

function deck(code, title) {
  return {
    code, title,
    kicker: 'OCR A LEVEL CHEMISTRY A (H432)',
    footer: 'OCR A Level Chemistry A H432', author: 'A Level Chemistry', docPrefix: 'OCR H432',
    palette: { maroon: '0E4D64', accent: '137C8B', soft: 'EEF7F8', line: 'CFE6EA', ink: '14232B' },
    light: 'CBE7EC',
  };
}

// ---- relative atomic masses (OCR Data Sheet values, 1 d.p.) and atomic numbers ----
const AR = {
  H: 1.0, He: 4.0, Li: 6.9, Be: 9.0, B: 10.8, C: 12.0, N: 14.0, O: 16.0, F: 19.0, Ne: 20.2,
  Na: 23.0, Mg: 24.3, Al: 27.0, Si: 28.1, P: 31.0, S: 32.1, Cl: 35.5, Ar: 39.9, K: 39.1, Ca: 40.1,
  Sc: 45.0, Ti: 47.9, V: 50.9, Cr: 52.0, Mn: 54.9, Fe: 55.8, Co: 58.9, Ni: 58.7, Cu: 63.5, Zn: 65.4,
  Ga: 69.7, Ge: 72.6, As: 74.9, Se: 79.0, Br: 79.9, Kr: 83.8, Rb: 85.5, Sr: 87.6, Ag: 107.9, Sn: 118.7,
  I: 126.9, Xe: 131.3, Cs: 132.9, Ba: 137.3, Pt: 195.1, Au: 197.0, Hg: 200.6, Pb: 207.2,
};
const Z = {
  H: 1, He: 2, Li: 3, Be: 4, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18,
  K: 19, Ca: 20, Sc: 21, Ti: 22, V: 23, Cr: 24, Mn: 25, Fe: 26, Co: 27, Ni: 28, Cu: 29, Zn: 30, Ga: 31, Ge: 32, As: 33, Se: 34,
  Br: 35, Kr: 36, Rb: 37, Sr: 38, Ag: 47, Sn: 50, I: 53, Xe: 54, Cs: 55, Ba: 56, Ir: 77, Pt: 78, Au: 79, Hg: 80, Pb: 82, U: 92,
};
const CONST = { NA: 6.02e23, R: 8.314, Vm: 24.0, Kw: 1.00e-14, c: 3.00e8, h: 6.63e-34 };

// ---- formula parser: 'Ca(OH)2', 'SO4^2-', 'CuSO4.5H2O', 'e-' ----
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
const r1 = x => Math.round(x * 10 + 1e-9) / 10;
const r2 = x => Math.round(x * 100 + 1e-9) / 100;
// relative formula mass from the data-sheet Ar values (unrounded sum; round with r1 for display)
function Mr(f) {
  const p = parseF(f).atoms;
  return Object.entries(p).reduce((a, [e, k]) => { assert(AR[e] != null, 'no Ar for ' + e); return a + AR[e] * k; }, 0);
}
// check a displayed Mr (1 d.p.) against the parser
function mrCheck(label, f, shown) { return calc('Mr ' + label, r1(Mr(f)), shown, 1e-9); }

// ---- display ----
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
  }).join('•') + ch;
}

// ---- equations: atoms, charge and state symbols asserted ----
function side(terms) {
  const tot = { atoms: {}, charge: 0 };
  terms.forEach(([n, f]) => { const p = parseF(f); tot.charge += n * p.charge; for (const [k, v] of Object.entries(p.atoms)) tot.atoms[k] = (tot.atoms[k] || 0) + n * v; });
  return tot;
}
const termStr = ([n, f, st]) => (n === 1 ? '' : n) + fmtF(f) + (st ? `(${st})` : '');
const EQ = {}, EQLIST = [];
function eq(key, lhs, rhs, o = {}) {
  const a = side(lhs), b = side(rhs);
  const norm = x => Object.keys(x.atoms).filter(k => x.atoms[k]).sort().map(k => [k, x.atoms[k]]);
  assert.deepStrictEqual(norm(a), norm(b), `atoms not balanced: ${key}`);
  assert.strictEqual(a.charge, b.charge, `charge not balanced: ${key}`);
  if (!o.noStates) [...lhs, ...rhs].forEach(t => assert(t[1] === 'e-' || t[2], `state symbol missing in ${key}: ${t[1]}`));
  const str = lhs.map(termStr).join(' + ') + (o.rev ? ' ⇌ ' : ' → ') + rhs.map(termStr).join(' + ');
  assert(!EQ[key], 'duplicate key ' + key);
  EQ[key] = str; EQLIST.push(`${key}: ${str}`);
  return str;
}
// self-tests
assert.deepStrictEqual(parseF('CuSO4.5H2O').atoms, { Cu: 1, S: 1, O: 9, H: 10 });
assert.strictEqual(parseF('SO4^2-').charge, -2);
assert.strictEqual(fmtF('Ca(OH)2'), 'Ca(OH)₂');
assert.strictEqual(r1(Mr('H2SO4')), 98.1);
assert.throws(() => eq('t1', [[1, 'Mg', 's'], [1, 'HCl', 'aq']], [[1, 'MgCl2', 'aq'], [1, 'H2', 'g']]));

// ---- particles in an atom or ion: sym, mass number A, charge q -> [p, n, e] ----
function pne(sym, A, q = 0) { const p = Z[sym]; assert(p, 'no Z for ' + sym); return [p, A - p, p - q]; }
// weighted mean from [mass, abundance] pairs (abundances need not total 100)
function wmean(list) { return list.reduce((a, [m, p]) => a + m * p, 0) / list.reduce((a, [, p]) => a + p, 0); }

// ---- drawing helpers (added to as decks need them) ----
function helpers(D) {
  const base = chem.helpers(D);
  const { txt, rect, circle, hline, vline } = D;
  // nuclide symbol: A top-left, Z bottom-left, optional charge top-right
  function nuclide(s, x, y, A, Zn, sym, size = 40, charge) {
    const big = size / 72;
    txt(s, String(A), x, y, 0.9, 0.45, { size: Math.round(size * 0.5), bold: true, color: C.accent, align: 'right' });
    txt(s, String(Zn), x, y + big * 0.95, 0.9, 0.45, { size: Math.round(size * 0.5), bold: true, color: C.red, align: 'right' });
    txt(s, sym, x + 0.95, y + 0.12, big * 1.6, big * 1.4, { size, bold: true });
    if (charge) txt(s, charge, x + 0.95 + D.textW(sym, size, true) + 0.03, y - 0.02, 0.9, 0.45, { size: Math.round(size * 0.5), bold: true, color: C.orange });
  }
  // mass spectrum: peaks [[m/z, height]], axes box at x,y,w,h
  function massSpec(s, x, y, w, h, peaks, o = {}) {
    const xmin = o.xmin, xmax = o.xmax, ymax = o.ymax || 100, ystep = o.ystep || 20;
    const X = v => x + (v - xmin) / (xmax - xmin) * w, Y = v => y + h - v / ymax * h;
    for (let v = 0; v <= ymax + 1e-9; v += ystep) {
      if (o.grid !== false && v > 0) hline(s, x, Y(v), x + w, 'E3ECEF', 0.75);
      hline(s, x - 0.08, Y(v), x, C.ink, 1);
      txt(s, String(v), x - 0.75, Y(v) - 0.15, 0.6, 0.3, { size: o.tick || 13, align: 'right' });
    }
    for (let v = xmin; v <= xmax; v += (o.xstep || 1)) {
      vline(s, X(v), y + h, y + h + 0.08, C.ink, 1);
      txt(s, String(v), X(v) - 0.35, y + h + 0.1, 0.7, 0.3, { size: o.tick || 13, align: 'center' });
    }
    vline(s, x, y, y + h, C.ink, 1.5); hline(s, x, y + h, x + w, C.ink, 1.5);
    peaks.forEach(([m, a]) => {
      const bw = o.bw || 0.09;
      rect(s, X(m) - bw / 2, Y(a), bw, y + h - Y(a), o.col || C.accent);
      if (o.labels !== false) txt(s, String(a), X(m) - 0.5, Y(a) - 0.36, 1.0, 0.32, { size: o.lsize || 14, bold: true, align: 'center', color: C.maroon });
    });
    txt(s, o.xlabel || 'm/z', x, y + h + 0.42, w, 0.35, { size: 15, bold: true, align: 'center' });
    s.addText(o.ylabel || 'relative abundance (%)', { x: x - 0.95 - h / 2, y: y + h / 2 - 0.2, w: h, h: 0.4, rotate: 270, fontFace: 'Arial', fontSize: 15, bold: true, color: C.ink, align: 'center', margin: 0, valign: 'middle' });
    void circle;
  }
  return Object.assign({}, base, { nuclide, massSpec });
}

module.exports = { T, C, calc, deck, AR, Z, CONST, parseF, Mr, mrCheck, r1, r2, fmtF, eq, EQ, EQLIST, pne, wmean, helpers };
