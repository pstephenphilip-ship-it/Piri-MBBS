// alevel_common.js — shared chemistry data, checks and drawing helpers for OCR A Level Chemistry A (H432) decks.
// Used with ocr_alevel_template.js: the OCR data-sheet relative atomic masses, a formula parser that handles charges and
// hydrates, an equation checker (atoms, charge, state symbols) and drawing helpers that later decks add to.
'use strict';
const assert = require('assert');
const T = require('./ocr_alevel_template');
const { C, calc } = T;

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


// ---- ionic formulae from charges: ion = [formula, charge, polyatomic?] ----
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function ionic(cat, an) {
  const [cf, cq, cp] = cat, [af, aq, ap] = an;
  const l = cq * Math.abs(aq) / gcd(cq, Math.abs(aq));
  const nc = l / cq, na = l / Math.abs(aq);
  const part = (f, n, poly) => n === 1 ? f : (poly ? `(${f})${n}` : `${f}${n}`);
  const out = part(cf, nc, cp) + part(af, na, ap);
  assert.strictEqual(parseF(out).charge, 0);
  return out;
}
// charge expected from group number (main-group ions)
const groupCharge = g => ({ 1: 1, 2: 2, 3: 3, 13: 3, 5: -3, 15: -3, 6: -2, 16: -2, 7: -1, 17: -1 })[g];

// ---- particles in an atom or ion: sym, mass number A, charge q -> [p, n, e] ----
function pne(sym, A, q = 0) { const p = Z[sym]; assert(p, 'no Z for ' + sym); return [p, A - p, p - q]; }
// weighted mean from [mass, abundance] pairs (abundances need not total 100)
function wmean(list) { return list.reduce((a, [m, p]) => a + m * p, 0) / list.reduce((a, [, p]) => a + p, 0); }

// ---- drawing helpers (template primitives; added to as decks need them) ----
function draw(D) {
  const { line, label, box, SH } = D;
  function ball(s, cx, cy, r, fill, edge, lw = 0.75) { s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: fill ? { color: fill } : { type: 'none' }, line: { color: edge || fill, width: lw } }); }
  // nuclide symbol: A top-left, Z bottom-left, optional charge top-right (size = symbol font size)
  function nuclide(s, x, y, A, Zn, sym, size = 40, charge) {
    const k = size / 72, ns = Math.round(size * 0.48);
    label(s, x, y, 0.75, String(A), { size: ns, bold: true, color: C.blue, align: 'right', h: k * 0.7 });
    label(s, x, y + k * 0.75, 0.75, String(Zn), { size: ns, bold: true, color: C.red, align: 'right', h: k * 0.7 });
    label(s, x + 0.8, y + k * 0.2, k * 1.4, sym, { size, bold: true, color: C.ink, align: 'left', h: k * 1.2, font: 'Georgia' });
    if (charge) label(s, x + 0.8 + k * 0.62 * sym.length + 0.05, y, 0.7, charge, { size: ns, bold: true, color: C.orange, align: 'left', h: k * 0.7 });
  }
  // mass spectrum: peaks [[m/z, height]] in the box x, y, w, h
  function massSpec(s, x, y, w, h, peaks, o = {}) {
    const xmin = o.xmin, xmax = o.xmax, ymax = o.ymax || 100, ystep = o.ystep || 20;
    const X = v => x + (v - xmin) / (xmax - xmin) * w, Y = v => y + h - v / ymax * h;
    for (let v = 0; v <= ymax + 1e-9; v += ystep) {
      if (v > 0) line(s, x, Y(v), x + w, Y(v), 'E6DFF0', 0.75);
      line(s, x - 0.07, Y(v), x, Y(v), C.ink, 1);
      label(s, x - 0.6, Y(v) - 0.13, 0.5, String(v), { size: 10, align: 'right', h: 0.26 });
    }
    for (let v = xmin; v <= xmax; v += (o.xstep || 1)) {
      line(s, X(v), y + h, X(v), y + h + 0.07, C.ink, 1);
      label(s, X(v) - 0.3, y + h + 0.09, 0.6, String(v), { size: 10, h: 0.26 });
    }
    line(s, x, y, x, y + h, C.ink, 1.5); line(s, x, y + h, x + w, y + h, C.ink, 1.5);
    peaks.forEach(([m, a]) => {
      const bw = o.bw || 0.08;
      box(s, X(m) - bw / 2, Y(a), bw, y + h - Y(a), o.col || C.blue, null);
      if (o.labels !== false && a >= (o.minLabel || 0.5)) label(s, X(m) - 0.4, Y(a) - 0.3, 0.8, String(a), { size: 10.5, bold: true, color: C.ink, h: 0.26 });
    });
    label(s, x, y + h + 0.36, w, o.xlabel || 'm/z', { size: 11, bold: true, h: 0.28 });
    label(s, x - 0.8 - h / 2, y + h / 2 - 0.14, h, o.ylabel || 'relative abundance (%)', { size: 11, bold: true, h: 0.28, rotate: 270 });
  }
  // "Where this fits" slide: Module 2 ladder with the current section highlighted
  // section ladders: [code, title, faded]
  const LADDER = {
    2: { head: 'Module 2: Foundations in chemistry', papers: 'Module 2 can appear on **all three** papers.', rows: [['2.1.1', 'Atomic structure and isotopes'], ['2.1.2', 'Compounds, formulae and equations'], ['2.1.3', 'Amount of substance'],
      ['2.1.4', 'Acids'], ['2.1.5', 'Redox'], ['2.2.1', 'Electron structure'], ['2.2.2', 'Bonding and structure'],
      ['3', 'Module 3: Periodic table and energy', 1], ['4', 'Module 4: Core organic chemistry', 1], ['5–6', 'Modules 5–6: Year 2 content', 1]] },
    3: { head: 'Module 3: Periodic table and energy', papers: 'Module 3 is assessed on **Paper 1** and **Paper 3**.', rows: [['2', 'Module 2: Foundations in chemistry (done)', 1],
      ['3.1.1', 'Periodicity'], ['3.1.2', 'Group 2'], ['3.1.3', 'The halogens'], ['3.1.4', 'Qualitative analysis'],
      ['3.2.1', 'Enthalpy changes'], ['3.2.2', 'Reaction rates'], ['3.2.3', 'Chemical equilibrium'],
      ['4', 'Module 4: Core organic chemistry', 1], ['5–6', 'Modules 5–6: Year 2 content', 1]] },
    4: { head: 'Module 4: Core organic chemistry', papers: 'Module 4 is assessed on **Paper 2** and **Paper 3**.', rows: [['2–3', 'Modules 2–3 (done)', 1],
      ['4.1.1', 'Basic concepts of organic chemistry'], ['4.1.2', 'Alkanes'], ['4.1.3', 'Alkenes'], ['4.2.1', 'Alcohols'],
      ['4.2.2', 'Haloalkanes'], ['4.2.3', 'Organic synthesis'], ['4.2.4', 'Analytical techniques (IR and MS)'],
      ['5', 'Module 5: Physical chemistry and transition elements', 1], ['6', 'Module 6: Organic chemistry and analysis', 1]] },
    5: { head: 'Module 5: Physical chemistry and transition elements', papers: 'Module 5 is assessed on **Paper 1** and **Paper 3**.', rows: [['2–4', 'Modules 2–4: AS content (done)', 1],
      ['5.1.1', 'How fast? (rates)'], ['5.1.2', 'How far? (equilibrium)'], ['5.1.3', 'Acids, bases and buffers'],
      ['5.2.1', 'Lattice enthalpy'], ['5.2.2', 'Enthalpy and entropy'], ['5.2.3', 'Redox and electrode potentials'],
      ['5.3.1', 'Transition elements'], ['5.3.2', 'Qualitative analysis'], ['6', 'Module 6: Organic chemistry and analysis', 1]] },
    6: { head: 'Module 6: Organic chemistry and analysis', papers: 'Module 6 is assessed on **Paper 2** and **Paper 3**.', rows: [['2–5', 'Modules 2–5 (done)', 1],
      ['6.1.1', 'Aromatic compounds'], ['6.1.2', 'Carbonyl compounds'], ['6.1.3', 'Carboxylic acids and esters'], ['6.2.1', 'Amines'],
      ['6.2.2', 'Amino acids, amides and chirality'], ['6.2.3', 'Polyesters and polyamides'], ['6.2.4', 'Carbon–carbon bond formation'], ['6.2.5', 'Organic synthesis'], ['6.3', 'Chromatography and spectroscopy']] },
  };
  function whereFits(current, focus, note) {
    const L = LADDER[current[0]];
    assert(L, 'no ladder for ' + current);
    const s = D.contentHeader('Where this fits in the specification', 'OCR A Level Chemistry A (H432)', { tag: 'Context' });
    box(s, 0.45, 1.3, 7.0, 5.55, C.panel, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    label(s, 0.7, 1.42, 5, `**${L.head}**`, { size: 12, align: 'left', color: C.ink, h: 0.3 });
    assert(L.rows.some(r => r[0] === current), 'current not in ladder ' + current);
    L.rows.forEach(([c, t2, fade], i) => {
      const y = 1.85 + i * 0.47, on = c === current;
      box(s, 0.75, y, 0.95, 0.36, on ? C.blue : fade ? 'D9D0E8' : 'C9B8E6', null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.75, y, 0.95, c, { size: 10, bold: true, color: on ? C.white : C.ink, h: 0.36 });
      label(s, 1.85, y, 5.3, t2, { size: on ? 11.5 : 10.5, bold: on, color: fade ? C.grey : C.ink, align: 'left', h: 0.36 });
    });
    box(s, 7.7, 1.3, 5.18, 2.7, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    s.addText([
      { text: 'How this is assessed', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.white, breakLine: true } },
      ...D.para([
        '**Paper 1** Periodic table, elements and physical chemistry (2 h 15, 100 marks).',
        '**Paper 2** Synthesis and analytical techniques (2 h 15, 100 marks).',
        '**Paper 3** Unified chemistry (1 h 30, 70 marks).',
        L.papers,
      ], { size: 11.5, color: 'E9E1F7' }),
    ], { x: 7.9, y: 1.4, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
    box(s, 7.7, 4.15, 5.18, 2.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    s.addText([
      { text: 'A Level focus', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.orange, breakLine: true } },
      ...D.para(focus, { size: 11.5 }),
    ], { x: 7.9, y: 4.25, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
    D.notes(s, note || 'Section order and paper details from memory of the H432 specification: check against the OCR PDF. Paper weightings: 37%, 37%, 26%.');
    return s;
  }
  // charge blocks: each ion is a block whose width = |charge| units; cations above the line, anions below
  function chargeBlocks(s, x, y, u, cat, an, o = {}) {
    const [cl, cq, cn] = cat, [al, aq, anN] = an, h = o.h || 0.5;
    for (let i = 0; i < cn; i++) { box(s, x + i * cq * u, y, cq * u, h, 'F3C1C5', C.red, { lw: 1.25 }); label(s, x + i * cq * u, y, cq * u, `**${cl}**`, { size: o.size || 11, h, color: C.ink }); }
    for (let i = 0; i < anN; i++) { box(s, x + i * Math.abs(aq) * u, y + h + 0.08, Math.abs(aq) * u, h, 'D2C3EE', C.blue, { lw: 1.25 }); label(s, x + i * Math.abs(aq) * u, y + h + 0.08, Math.abs(aq) * u, `**${al}**`, { size: o.size || 11, h, color: C.ink }); }
    assert.strictEqual(cn * cq, anN * Math.abs(aq), 'charge blocks do not balance');
    return cn * cq * u;
  }
  // ---------- organic structures ----------
  // molecule graph: { at: [[sym, x, y]], bd: [[i, j, order]] } in grid units; hydrogens implicit (skeletal) or explicit (displayed)
  function bondLines(s, x1, y1, x2, y2, order, cut1, cut2, col, lw) {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const ax = x1 + ux * cut1, ay = y1 + uy * cut1, bx = x2 - ux * cut2, by = y2 - uy * cut2;
    if (order === 1) { line(s, ax, ay, bx, by, col, lw); return; }
    const o = 0.035, nx = -uy * o, ny = ux * o;
    line(s, ax + nx, ay + ny, bx + nx, by + ny, col, lw); line(s, ax - nx, ay - ny, bx - nx, by - ny, col, lw);
    if (order === 3) line(s, ax, ay, bx, by, col, lw);
  }
  // skeletal formula: carbons unlabelled (unless o.showC), heteroatoms labelled with their H count
  function skeletal(s, x0, y0, u, m, o = {}) {
    const col = o.color || C.ink, lw = o.lw || 2, P = m.at.map(([, gx, gy]) => [x0 + gx * u, y0 + gy * u]);
    const lab = i => { const sym = m.at[i][0]; if (sym === 'C' && !(o.showC || []).includes(i)) return null; const h = implicitH(m, i); return sym + (h ? 'H' + (h > 1 ? '₂₃'[h - 2] : '') : ''); };
    m.bd.forEach(([i, j, ord]) => bondLines(s, P[i][0], P[i][1], P[j][0], P[j][1], ord, lab(i) ? 0.15 : 0, lab(j) ? 0.15 : 0, col, lw));
    m.at.forEach((a, i) => { const t = lab(i); if (t) label(s, P[i][0] - 0.3, P[i][1] - 0.14, 0.6, `**${t}**`, { size: o.size || 11, h: 0.28, color: a[0] === 'O' ? 'C62828' : a[0] === 'N' ? '1565C0' : '2E7D32' }); });
    (o.numbers || []).forEach(([i, n]) => label(s, P[i][0] - 0.2, P[i][1] + (o.numBelow ? 0.08 : -0.32), 0.4, String(n), { size: 9, h: 0.22, color: C.red }));
    return P;
  }
  // displayed formula: every atom labelled, every bond drawn
  function displayed(s, x0, y0, u, m, o = {}) {
    const col = o.color || C.ink, P = m.at.map(([, gx, gy]) => [x0 + gx * u, y0 + gy * u]);
    m.bd.forEach(([i, j, ord]) => bondLines(s, P[i][0], P[i][1], P[j][0], P[j][1], ord, 0.12, 0.12, col, o.lw || 1.5));
    m.at.forEach(([sym], i) => label(s, P[i][0] - 0.2, P[i][1] - 0.13, 0.4, `**${sym}**`, { size: o.size || 11, h: 0.26, color: sym === 'O' ? 'C62828' : sym === 'C' ? C.ink : sym === 'H' ? '555555' : '2E7D32' }));
    return P;
  }
  // curly arrow along a quadratic curve from (x1,y1) to (x2,y2); bend in inches (sign sets side); half = fish-hook
  function curly(s, x1, y1, x2, y2, bend, col = C.red, half = false, lw = 1.5) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    const cx = mx + nx * bend, cy = my + ny * bend, N = 16, pts = [];
    for (let k = 0; k <= N; k++) { const t = k / N; pts.push([(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2]); }
    for (let k = 0; k < N - 1; k++) line(s, pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], col, lw);
    const [ax, ay] = pts[N - 1], [bx, by] = pts[N];
    if (!half) { D.arrow(s, ax, ay, bx, by, col, lw); return; }
    line(s, ax, ay, bx, by, col, lw);
    const dl = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / dl, uy = (by - ay) / dl;
    line(s, bx, by, bx - ux * 0.12 + uy * 0.08 * Math.sign(bend || 1), by - uy * 0.12 - ux * 0.08 * Math.sign(bend || 1), col, lw);
  }
  return { ball, nuclide, massSpec, whereFits, chargeBlocks, skeletal, displayed, curly };
}

// ---- organic molecule graphs ----
const VALENCE = { C: 4, O: 2, N: 3, H: 1, F: 1, Cl: 1, Br: 1, I: 1 };
function bondSum(m, i) { return m.bd.reduce((a, [p, q, o]) => a + (p === i || q === i ? o : 0), 0); }
function implicitH(m, i) { const h = VALENCE[m.at[i][0]] - bondSum(m, i); assert(h >= 0, `valence exceeded at atom ${i} (${m.at[i][0]})`); return m.explicitH ? 0 : h; }
// molecular formula in Hill order (C, H, then alphabetical) from a skeletal or displayed graph
function molFormula(m) {
  const n = {};
  m.at.forEach(([sym], i) => { n[sym] = (n[sym] || 0) + 1; if (!m.explicitH && sym !== 'H') n.H = (n.H || 0) + implicitH(m, i); });
  if (m.explicitH) m.at.forEach(([sym], i) => { if (sym !== 'H') assert.strictEqual(bondSum(m, i), VALENCE[sym], `valence wrong at ${i} (${sym})`); });
  const keys = Object.keys(n).filter(k => n[k]).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a < b ? -1 : 1));
  return keys.map(k => k + (n[k] > 1 ? n[k] : '')).join('');
}
function empirical(f) { const p = parseF(f).atoms, g = Object.values(p).reduce(gcd); const keys = Object.keys(p).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a < b ? -1 : 1)); return keys.map(k => k + (p[k] / g > 1 ? p[k] / g : '')).join(''); }
// zig-zag chain coordinates (grid units) for n carbons
const zig = (n, x0 = 0, y0 = 0, up = true) => Array.from({ length: n }, (_, i) => ['C', x0 + i * 0.87, y0 + ((i % 2 === 0) === up ? 0 : -0.5)]);
// a straight chain written as a skeletal graph: n carbons, optional double bond positions (1-based between k and k+1), substituents [[carbon(1-based), sym, order]]
function chain(n, o = {}) {
  const at = zig(n, 0, 0, o.up !== false), bd = [];
  for (let i = 0; i < n - 1; i++) bd.push([i, i + 1, (o.dbl || []).includes(i + 1) ? 2 : 1]);
  (o.subs || []).forEach(([c, sym, ord = 1, dir]) => { const [, x, y] = at[c - 1]; const isUp = y < 0; const d = dir || (c === 1 ? 'left' : c === n ? 'right' : isUp ? 'up' : 'down');
    const [dx, dy] = { up: [0, -0.75], down: [0, 0.75], left: [-0.75, 0], right: [0.75, 0] }[d]; at.push([sym, x + dx, y + dy]); bd.push([c - 1, at.length - 1, ord]); });
  return { at, bd };
}
// a straight chain as a fully displayed graph (all H shown), carbons on a straight line
function dchain(n, o = {}) {
  const at = [], bd = [], add = (sym, x, y) => { at.push([sym, x, y]); return at.length - 1; };
  const Cs = Array.from({ length: n }, (_, i) => add('C', i, 0));
  for (let i = 0; i < n - 1; i++) bd.push([Cs[i], Cs[i + 1], (o.dbl || []).includes(i + 1) ? 2 : 1]);
  const sub = {}; (o.subs || []).forEach(([c, slot, grp]) => { sub[`${c}:${slot}`] = grp; });
  const out = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  Cs.forEach((ci, i) => {
    const slots = ['up', 'down']; if (i === 0) slots.push('left'); if (i === n - 1) slots.push('right');
    slots.forEach(slot => {
      const grp = sub[`${i + 1}:${slot}`];
      if (grp === null || grp === '-') return;
      const [dx, dy] = out[slot], x = i + dx, y = dy;
      if (!grp || grp === 'H') { if (bondSum({ bd }, ci) < 4) bd.push([ci, add('H', x, y), 1]); return; }
      if (grp === '=O') { bd.push([ci, add('O', x, y), 2]); return; }
      if (grp === 'OH') { const oi = add('O', x, y); bd.push([ci, oi, 1]); bd.push([oi, add('H', x + dx, y + dy), 1]); return; }
      bd.push([ci, add(grp, x, y), 1]);
    });
  });
  return { at, bd, explicitH: true };
}
module.exports = { T, C, calc, AR, Z, CONST, parseF, Mr, mrCheck, r1, r2, fmtF, eq, EQ, EQLIST, pne, wmean, ionic, groupCharge, draw, molFormula, empirical, chain, dchain, zig, implicitH, VALENCE };
