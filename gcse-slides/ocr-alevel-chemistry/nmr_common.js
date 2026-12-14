// nmr_common.js — shared NMR analysis for the 6.3.2 decks.
// Molecules are written as simple SMILES strings (C, N, O, Cl, Br, aromatic c, =, #, branches, ring digits).
// From the graph we find: carbon environments (13C), proton environments with relative areas and n+1 splitting (1H),
// and an approximate chemical shift for each environment from OCR-style data-sheet ranges. All values feed the slides.
'use strict';
const assert = require('assert');

const VAL = { C: 4, N: 3, O: 2, Cl: 1, Br: 1 };
function smiles(str) {
  const at = [], bd = [], stack = [], rings = {};
  let prev = null, ord = 1, i = 0;
  const bond = (a, b, o) => bd.push([a, b, o]);
  while (i < str.length) {
    const two = str.slice(i, i + 2), ch = str[i];
    let sym = null, arom = false;
    if (two === 'Cl' || two === 'Br') { sym = two; i += 2; }
    else if ('CNO'.includes(ch)) { sym = ch; i++; }
    else if (ch === 'c') { sym = 'C'; arom = true; i++; }
    else if (ch === '(') { stack.push(prev); i++; continue; }
    else if (ch === ')') { prev = stack.pop(); i++; continue; }
    else if (ch === '=') { ord = 2; i++; continue; }
    else if (ch === '#') { ord = 3; i++; continue; }
    else if (/\d/.test(ch)) {
      if (ch in rings) { const j = rings[ch]; bond(prev, j, at[prev].arom && at[j].arom && ord === 1 ? 1.5 : ord); delete rings[ch]; }
      else rings[ch] = prev;
      ord = 1; i++; continue;
    } else throw new Error('bad SMILES char ' + ch);
    at.push({ sym, arom }); const k = at.length - 1;
    if (prev !== null) bond(prev, k, arom && at[prev].arom && ord === 1 ? 1.5 : ord);
    prev = k; ord = 1;
  }
  assert.strictEqual(Object.keys(rings).length, 0, 'unclosed ring in ' + str);
  const m = { at, bd, str };
  m.nb = at.map((_, a) => bd.filter(([p, q]) => p === a || q === a).map(([p, q, o]) => [p === a ? q : p, o]));
  m.H = at.map((x, a) => { const h = Math.round(VAL[x.sym] - m.nb[a].reduce((t, [, o]) => t + o, 0)); assert(h >= 0, 'valence ' + str); return h; });
  return m;
}
function formula(m) {
  const n = {}; m.at.forEach((x, a) => { n[x.sym] = (n[x.sym] || 0) + 1; n.H = (n.H || 0) + m.H[a]; });
  return ['C', 'H', ...Object.keys(n).filter(k => k !== 'C' && k !== 'H').sort()].filter(k => n[k]).map(k => k + (n[k] > 1 ? n[k] : '')).join('');
}
// rooted signature (tree unfolding); equal signatures = equivalent environments
function sig(m, a, from, d) {
  const kids = m.nb[a].filter(([b]) => b !== from).map(([b, o]) => o + (d > 0 ? sig(m, b, a, d - 1) : m.at[b].sym));
  for (let k = 0; k < m.H[a]; k++) kids.push('H');
  return m.at[a].sym + (m.at[a].arom ? 'ar' : '') + '(' + kids.sort().join(',') + ')';
}
function classes(m) {
  const s = m.at.map((_, a) => sig(m, a, -1, 10)), ids = {}, cls = s.map(x => (x in ids ? ids[x] : (ids[x] = Object.keys(ids).length)));
  return cls;
}
const has = (m, a, pred) => m.nb[a].some(([b, o]) => pred(m.at[b], o, b));
const isCO = (m, a) => m.at[a].sym === 'C' && has(m, a, (x, o) => x.sym === 'O' && o === 2);
// ---------- 13C ----------
function c13shift(m, a) {
  const x = m.at[a], h = m.H[a];
  if (isCO(m, a)) return has(m, a, (y, o) => (y.sym === 'O' || y.sym === 'N') && o === 1) ? [172, 'C=O (acid, ester, amide)', 160, 185] : (h ? [200, 'C=O (aldehyde)', 190, 220] : [207, 'C=O (ketone)', 190, 220]);
  if (has(m, a, (y, o) => y.sym === 'N' && o === 3)) return [118, 'C≡N', 110, 125];
  if (x.arom) {
    if (has(m, a, y => y.sym === 'O')) return [155, 'aromatic C–O', 110, 160];
    if (has(m, a, y => !y.arom)) return [137, 'aromatic C (substituted)', 110, 160];
    // distance to nearest substituted ring atom
    const sub = m.at.map((y, b) => y.arom && m.nb[b].some(([c]) => !m.at[c].arom)), dist = bfs(m, a);
    const d = Math.min(...sub.map((v, b) => (v ? dist[b] : 99)));
    return [[0, 129.0, 128.3, 125.8][Math.min(d, 3)], 'aromatic C–H', 110, 160];
  }
  if (has(m, a, (y, o) => y.sym === 'C' && o === 2)) return [h === 2 ? 115 : 135, 'C=C', 110, 160];
  if (has(m, a, (y, o) => y.sym === 'O' && o === 1)) return [[70, 68, 61, 52][h], 'C–O', 50, 90];
  if (has(m, a, y => y.sym === 'N')) return [42, 'C–N', 30, 65];
  if (has(m, a, y => y.sym === 'Cl')) return [h === 1 ? 54 : 46, 'C–Cl', 30, 70];
  if (has(m, a, y => y.sym === 'Br')) return [h === 1 ? 45 : 35, 'C–Br', 30, 70];
  const nextCO = has(m, a, (y, o, b) => isCO(m, b)), nextAr = has(m, a, y => y.arom);
  if (nextCO) return [h === 3 ? (has(m, a, (y, o, b) => isCO(m, b) && has(m, b, (z, oo) => z.sym === 'O' && oo === 1)) ? 21 : 29) : 36, 'C–C (next to C=O)', 5, 50];
  if (nextAr) return [21, 'C–C (next to ring)', 5, 50];
  return [[32, 30, 23, 14][h] + (h === 3 && m.nb[a].length === 1 && m.nb[m.nb[a][0][0]].length >= 3 ? 9 : 0), 'C–C', 5, 50];
}
function bfs(m, a) { const d = m.at.map(() => 99); d[a] = 0; const q = [a]; while (q.length) { const u = q.shift(); m.nb[u].forEach(([v]) => { if (d[v] > d[u] + 1) { d[v] = d[u] + 1; q.push(v); } }); } return d; }
function c13(m) {
  const cls = classes(m), seen = {}, out = [];
  m.at.forEach((x, a) => { if (x.sym !== 'C') return; if (cls[a] in seen) { seen[cls[a]].n++; return; } const [d, type, lo, hi] = c13shift(m, a); seen[cls[a]] = { atom: a, n: 1, d, type, lo, hi }; out.push(seen[cls[a]]); });
  out.forEach(p => assert(p.d >= p.lo && p.d <= p.hi, `13C shift outside range: ${m.str} ${p.type}`));
  // separate exactly coincident simulated shifts so peaks stay visible
  out.sort((p, q) => q.d - p.d); for (let k = 1; k < out.length; k++) if (Math.abs(out[k].d - out[k - 1].d) < 1.5) out[k].d = out[k - 1].d - 1.5;
  return out;
}
// ---------- 1H ----------
const MULT = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet', 'octet', 'nonet'];
function h1shift(m, a) {
  const x = m.at[a], h = m.H[a];
  if (x.sym === 'O') {
    const c = m.nb[a][0][0];
    if (isCO(m, c)) return [11.0, 'COOH', 10.0, 12.0];
    if (m.at[c].arom) return [5.5, 'phenol OH', 4.5, 7.0];
    return [2.5, 'alcohol OH', 0.5, 5.0];
  }
  if (x.sym === 'N') return [1.5, 'amine NH', 1.0, 5.0];
  if (isCO(m, a)) return has(m, a, (y, o) => y.sym === 'O' && o === 1) ? [8.0, 'methanoate H–C(=O)–O', 7.5, 8.5] : [9.7, 'aldehyde CHO', 9.0, 10.0];
  if (x.arom) return [7.2, 'aromatic H', 6.5, 8.0];
  if (has(m, a, (y, o) => y.sym === 'C' && o === 2)) return [5.5, 'alkene H', 4.5, 6.5];
  if (has(m, a, (y, o) => y.sym === 'O' && o === 1)) { const ester = has(m, a, (y, o, b) => y.sym === 'O' && m.nb[b].some(([c]) => c !== a && isCO(m, c))); return [ester ? [0, 4.9, 4.1, 3.7][h] : [0, 3.9, 3.6, 3.4][h], 'H–C–O', 3.3, 4.3]; }
  if (has(m, a, y => y.sym === 'Cl' || y.sym === 'Br')) return [[0, 4.1, 3.5, 3.3][h], 'H–C–Hal', 3.0, 4.3];
  if (has(m, a, (y, o, b) => isCO(m, b) || y.sym === 'N' || y.arom)) return [[0, 2.7, 2.4, 2.1][h], 'H–C–C=O / H–C–N / H–C–Ar', 2.0, 3.0];
  return [[0, 1.6, 1.3, 0.9][h], 'alkyl H–C–C', 0.5, 2.0];
}
function h1(m) {
  const cls = classes(m), groups = {}, out = [];
  m.at.forEach((x, a) => {
    if (!m.H[a]) return;
    const key = x.arom ? 'ar' : cls[a];
    if (!(key in groups)) {
      const [d, type, lo, hi] = h1shift(m, a);
      let mult;
      if (x.sym !== 'C') mult = 'singlet';
      else if (x.arom) mult = 'multiplet';
      else { const n = m.nb[a].filter(([b]) => m.at[b].sym === 'C' && cls[b] !== cls[a]).reduce((t, [b]) => t + m.H[b], 0); mult = MULT[n]; }
      groups[key] = { atom: a, area: 0, d, type, lo, hi, mult };
      out.push(groups[key]);
    }
    groups[key].area += m.H[a];
  });
  if (groups.ar) { const arCls = new Set(m.at.map((x, k) => (x.arom && m.H[k] ? cls[k] : null)).filter(v => v !== null)); if (arCls.size === 1) groups.ar.mult = 'singlet'; }
  out.forEach(p => assert(p.d >= p.lo && p.d <= p.hi, `1H shift outside range: ${m.str} ${p.type}`));
  out.sort((p, q) => q.d - p.d); for (let k = 1; k < out.length; k++) if (Math.abs(out[k].d - out[k - 1].d) < 0.15) out[k].d = out[k - 1].d - 0.15;
  return out;
}
const ratio = ps => { const g = (a, b) => (b ? g(b, a % b) : a), d = ps.map(p => p.area).reduce(g); return ps.map(p => p.area / d).join(' : '); };

// ---------- library (checked against known answers) ----------
const LIB = {
  ethanol: 'CCO', 'propan-1-ol': 'CCCO', 'propan-2-ol': 'CC(O)C', 'butan-1-ol': 'CCCCO', 'butan-2-ol': 'CCC(O)C',
  '2-methylpropan-1-ol': 'CC(C)CO', '2-methylpropan-2-ol': 'CC(C)(C)O', propanone: 'CC(=O)C', propanal: 'CCC=O', butanone: 'CCC(=O)C', butanal: 'CCCC=O',
  'ethanoic acid': 'CC(=O)O', 'propanoic acid': 'CCC(=O)O', 'butanoic acid': 'CCCC(=O)O', 'ethyl ethanoate': 'CC(=O)OCC', 'methyl propanoate': 'CCC(=O)OC', 'propyl methanoate': 'O=COCCC',
  '1-chloropropane': 'CCCCl', '2-chloropropane': 'CC(Cl)C', '1-bromobutane': 'CCCCBr', 'ethylamine': 'CCN', '2,2-dimethylpropane': 'CC(C)(C)C',
  benzene: 'c1ccccc1', methylbenzene: 'Cc1ccccc1', '1,2-dimethylbenzene': 'Cc1ccccc1C', '1,3-dimethylbenzene': 'Cc1cccc(C)c1', '1,4-dimethylbenzene': 'Cc1ccc(C)cc1', phenol: 'Oc1ccccc1',
  phenylethanone: 'CC(=O)c1ccccc1', ethylbenzene: 'CCc1ccccc1', propanenitrile: 'CCC#N', 'methyl ethanoate': 'CC(=O)OC', 'pentan-3-one': 'CCC(=O)CC',
};
const M = Object.fromEntries(Object.entries(LIB).map(([k, v]) => [k, smiles(v)]));
const KNOWN13 = { ethanol: 2, 'propan-1-ol': 3, 'propan-2-ol': 2, 'butan-1-ol': 4, 'butan-2-ol': 4, '2-methylpropan-1-ol': 3, '2-methylpropan-2-ol': 2, propanone: 2, propanal: 3, butanone: 4,
  'ethyl ethanoate': 4, 'methyl propanoate': 4, benzene: 1, methylbenzene: 5, '1,2-dimethylbenzene': 4, '1,3-dimethylbenzene': 5, '1,4-dimethylbenzene': 3, phenol: 4, '2,2-dimethylpropane': 2, 'pentan-3-one': 3 };
Object.entries(KNOWN13).forEach(([k, n]) => assert.strictEqual(c13(M[k]).length, n, '13C ' + k));
const KNOWNF = { ethanol: 'C2H6O', 'ethyl ethanoate': 'C4H8O2', methylbenzene: 'C7H8', phenol: 'C6H6O', propanenitrile: 'C3H5N', phenylethanone: 'C8H8O' };
Object.entries(KNOWNF).forEach(([k, f]) => assert.strictEqual(formula(M[k]), f, 'formula ' + k));
const KNOWN1 = {
  ethanol: ['3 : 2 : 1', ['triplet', 'quartet', 'singlet']],
  'propan-2-ol': ['6 : 1 : 1', ['doublet', 'septet', 'singlet']],
  'ethyl ethanoate': ['3 : 2 : 3', ['singlet', 'quartet', 'triplet']],
  'methyl propanoate': ['3 : 2 : 3', ['singlet', 'quartet', 'triplet']],
  '1-chloropropane': ['2 : 2 : 3', ['triplet', 'sextet', 'triplet']],
  propanal: ['1 : 2 : 3', ['triplet', 'quintet', 'triplet']],
  'propanoic acid': ['1 : 2 : 3', ['singlet', 'quartet', 'triplet']],
  propanone: ['1', ['singlet']],
  methylbenzene: ['5 : 3', ['multiplet', 'singlet']],
  '1,4-dimethylbenzene': ['2 : 3', ['singlet', 'singlet']],
  benzene: ['1', ['singlet']],
  '2-methylpropan-2-ol': ['9 : 1', ['singlet', 'singlet']],
};
Object.entries(KNOWN1).forEach(([k, [r, mults]]) => {
  const ps = h1(M[k]);
  assert.deepStrictEqual(ps.map(p => p.mult).sort(), [...mults].sort(), 'mult ' + k);
  assert.deepStrictEqual(ratio(ps).split(' : ').map(Number).sort((a, b) => a - b), r.split(' : ').map(Number).sort((a, b) => a - b), 'ratio ' + k);
});
// ethyl ethanoate vs methyl propanoate: same pattern, different shifts of the quartet
const q = n => h1(M[n]).find(p => p.mult === 'quartet').d;
assert(q('ethyl ethanoate') > 3.3 && q('methyl propanoate') < 3.0);

// ---------- drawing ----------
function spectrumAxes(D, s, x, y, w, h, kind) {
  const max = kind === 'C' ? 220 : 12, step = kind === 'C' ? 20 : 1;
  const g = { x, y, w, h, xmin: 0, xmax: max, xstep: step, ymin: 0, ymax: 1, ystep: 1, xlabel: 'chemical shift δ / ppm', ylabel: '', grid: false, fmt: v => String(Math.round(max - v)), yfmt: () => '' };
  D.axes(s, g);
  g.X = d => D.px(g, max - d);
  return g;
}
// C: sticks; H: split multiplets with binomial heights and area labels
function spectrum(D, s, g, peaks, kind, o = {}) {
  const base = g.y + g.h, top = g.y + 0.25, line = D.line;
  if (o.tms !== false) { line(s, g.X(0), base, g.X(0), base - 0.35 * g.h, '9E9E9E', 1.5); D.label(s, g.X(0) - 0.35, base - 0.35 * g.h - 0.22, 0.7, 'TMS', { size: 8, h: 0.2, color: '9E9E9E' }); }
  const maxA = Math.max(...peaks.map(p => (kind === 'C' ? 1 : p.area)));
  peaks.forEach((p, i) => {
    const H = (kind === 'C' ? 0.8 : 0.35 + 0.55 * p.area / maxA) * (base - top), col = o.colors ? o.colors[i % o.colors.length] : '1565C0';
    if (kind === 'C' || p.mult === 'multiplet' || p.mult === 'singlet') {
      if (p.mult === 'multiplet') [-0.06, -0.02, 0.02, 0.06].forEach((dd, k) => line(s, g.X(p.d + dd), base, g.X(p.d + dd), base - H * [0.7, 1, 0.9, 0.6][k], col, 1.25));
      else line(s, g.X(p.d), base, g.X(p.d), base - H, col, 2);
    } else {
      const n = MULT.indexOf(p.mult), coef = [1]; for (let k = 0; k < n; k++) { coef.push(0); for (let j = coef.length - 1; j > 0; j--) coef[j] += coef[j - 1]; }
      const mx = Math.max(...coef), sp = o.sp || 0.07;
      coef.forEach((c, k) => { const dd = (k - n / 2) * sp; line(s, g.X(p.d + dd), base, g.X(p.d + dd), base - H * c / mx, col, 1.25); });
    }
    if (o.labels) { const t = o.labels(p, i); if (t) D.label(s, g.X(p.d) - 0.5, base - H - 0.27 - (o.stagger && i % 2 ? 0.22 : 0), 1.0, t, { size: o.size || 8.5, h: 0.24, color: col }); }
  });
}

module.exports = { smiles, formula, c13, h1, ratio, MULT, LIB, M, spectrumAxes, spectrum, classes };
