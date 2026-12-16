// bio_common.js — shared helpers for OCR A Level Biology A (H420) decks.
// Used with ocr_bio_template.js: unit conversion and magnification checks, and drawing helpers
// (the "where this fits" module ladder) that later decks add to. Every number on a slide goes through calc().
'use strict';
const assert = require('assert');
const T = require('./ocr_bio_template');
const { C, calc } = T;

// ---------- lengths ----------
const UNIT = { m: 1e6, cm: 1e4, mm: 1e3, 'µm': 1, nm: 1e-3 }; // in micrometres
const toUm = (v, u) => { assert(u in UNIT, 'unit ' + u); return v * UNIT[u]; };
const fromUm = (v, u) => v / UNIT[u];
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
// I = A × M (all lengths converted to µm first)
const actual = (image, iu, mag) => toUm(image, iu) / mag;              // µm
const magnification = (image, iu, act, au) => toUm(image, iu) / toUm(act, au);
const imageSize = (act, au, mag) => toUm(act, au) * mag;               // µm
// eyepiece graticule calibration: stage micrometer divisions (each sd µm) lined up with eyepiece units
const graticule = (stageDivs, sdUm, epu) => stageDivs * sdUm / epu;    // µm per eyepiece unit
// significant figures for display
const sig = (x, n = 3) => +(+x).toPrecision(n);

function draw(D) {
  const { line, label, box, SH } = D;
  function ball(s, cx, cy, r, fill, edge, lw = 0.75) { s.addShape(SH.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: fill ? { color: fill } : { type: 'none' }, line: { color: edge || fill, width: lw } }); }
  // module ladders: [code, title, faded]
  const LADDER = {
    2: { head: 'Module 2: Foundations in biology', papers: 'Module 2 can appear on **all three** papers.', rows: [['2.1.1', 'Cell structure'], ['2.1.2', 'Biological molecules'], ['2.1.3', 'Nucleotides and nucleic acids'],
      ['2.1.4', 'Enzymes'], ['2.1.5', 'Biological membranes'], ['2.1.6', 'Cell division, cell diversity and organisation'],
      ['3', 'Module 3: Exchange and transport', 1], ['4', 'Module 4: Biodiversity, evolution and disease', 1], ['5–6', 'Modules 5–6: Year 2 content', 1]] },
    3: { head: 'Module 3: Exchange and transport', papers: 'Module 3 is assessed on **Paper 1** and **Paper 3**.', rows: [['2', 'Module 2: Foundations in biology (done)', 1],
      ['3.1.1', 'Exchange surfaces'], ['3.1.2', 'Transport in animals'], ['3.1.3', 'Transport in plants'],
      ['4', 'Module 4: Biodiversity, evolution and disease', 1], ['5', 'Module 5: Communication, homeostasis and energy', 1], ['6', 'Module 6: Genetics, evolution and ecosystems', 1]] },
    4: { head: 'Module 4: Biodiversity, evolution and disease', papers: 'Module 4 is assessed on **Paper 2** and **Paper 3**.', rows: [['2–3', 'Modules 2–3 (done)', 1],
      ['4.1.1', 'Communicable diseases and the immune system'], ['4.2.1', 'Biodiversity'], ['4.2.2', 'Classification and evolution'],
      ['5', 'Module 5: Communication, homeostasis and energy', 1], ['6', 'Module 6: Genetics, evolution and ecosystems', 1]] },
    5: { head: 'Module 5: Communication, homeostasis and energy', papers: 'Module 5 is assessed on **Paper 1** and **Paper 3**.', rows: [['2–4', 'Modules 2–4: AS content (done)', 1],
      ['5.1.1', 'Communication and homeostasis'], ['5.1.2', 'Excretion'], ['5.1.3', 'Neuronal communication'], ['5.1.4', 'Hormonal communication'],
      ['5.1.5', 'Plant and animal responses'], ['5.2.1', 'Photosynthesis'], ['5.2.2', 'Respiration'], ['6', 'Module 6: Genetics, evolution and ecosystems', 1]] },
    6: { head: 'Module 6: Genetics, evolution and ecosystems', papers: 'Module 6 is assessed on **Paper 2** and **Paper 3**.', rows: [['2–5', 'Modules 2–5 (done)', 1],
      ['6.1.1', 'Cellular control'], ['6.1.2', 'Patterns of inheritance'], ['6.1.3', 'Manipulating genomes'], ['6.2.1', 'Cloning and biotechnology'],
      ['6.3.1', 'Ecosystems'], ['6.3.2', 'Populations and sustainability']] },
  };
  function whereFits(current, focus, note) {
    const L = LADDER[current[0]];
    assert(L, 'no ladder for ' + current);
    const s = D.contentHeader('Where this fits in the specification', 'OCR A Level Biology A (H420)', { tag: 'Context' });
    box(s, 0.45, 1.3, 7.0, 5.55, C.panel, 'DDD3EC', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    label(s, 0.7, 1.42, 6.5, `**${L.head}**`, { size: 12, align: 'left', color: C.ink, h: 0.3 });
    assert(L.rows.some(r => r[0] === current), 'current not in ladder ' + current);
    L.rows.forEach(([c, t2, fade], i) => {
      const y = 1.85 + i * 0.5, on = c === current;
      box(s, 0.75, y, 0.95, 0.38, on ? C.blue : fade ? 'D9D0E8' : 'C9B8E6', null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, 0.75, y, 0.95, c, { size: 10, bold: true, color: on ? C.white : C.ink, h: 0.38 });
      label(s, 1.85, y, 5.4, t2, { size: on ? 11.5 : 10.5, bold: on, color: fade ? C.grey : C.ink, align: 'left', h: 0.38 });
    });
    box(s, 7.7, 1.3, 5.18, 2.7, C.navy, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    s.addText([
      { text: 'How this is assessed', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.white, breakLine: true } },
      ...D.para([
        '**Paper 1** Biological processes (2 h 15, 100 marks).',
        '**Paper 2** Biological diversity (2 h 15, 100 marks).',
        '**Paper 3** Unified biology (1 h 30, 70 marks).',
        L.papers,
      ], { size: 11.5, color: 'E9E1F7' }),
    ], { x: 7.9, y: 1.4, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
    box(s, 7.7, 4.15, 5.18, 2.7, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    s.addText([
      { text: 'A Level focus', options: { fontFace: 'Georgia', bold: true, fontSize: 15, color: C.orange, breakLine: true } },
      ...D.para(focus, { size: 11.5 }),
    ], { x: 7.9, y: 4.25, w: 4.8, h: 2.5, valign: 'top', margin: 0, fontFace: 'Calibri' });
    D.notes(s, note || 'Section order and paper details from memory of the H420 specification: check against the OCR PDF. Paper weightings: 37%, 37%, 26%.');
    return s;
  }
  // ---------- cell-diagram helpers ----------
  function ellipse(s, cx, cy, rx, ry, fill, edge, lw = 1.25, o = {}) {
    s.addShape(SH.OVAL, { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry, rotate: o.rot || 0, fill: fill ? { color: fill } : { type: 'none' }, line: { color: edge || fill, width: lw, dashType: o.dash } });
  }
  function arcPts(s, cx, cy, rx, ry, a0, a1, col, lw = 1.25, step = 8) {
    let prev = null;
    for (let a = a0; a <= a1 + 0.01; a += step) { const t = a * Math.PI / 180, p = [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; if (prev) line(s, prev[0], prev[1], p[0], p[1], col, lw); prev = p; }
  }
  // sine-wave membrane from (x1,y) to (x2,y)
  function wave(s, x1, y, x2, amp, waves, col, lw = 1.25, dots) {
    const n = waves * 8; let prev = null;
    for (let k = 0; k <= n; k++) { const x = x1 + (x2 - x1) * k / n, yy = y + amp * Math.sin(2 * Math.PI * waves * k / n), p = [x, yy]; if (prev) line(s, prev[0], prev[1], x, yy, col, lw); prev = p; if (dots && k % 4 === 2) ball(s, x, yy - amp * 0.9 * Math.sign(Math.sin(2 * Math.PI * waves * k / n) || 1), 0.025, dots, dots); }
  }
  // mitochondrion: double membrane with folded cristae
  function mito(s, cx, cy, rx, ry, o = {}) {
    ellipse(s, cx, cy, rx, ry, o.fill || 'FFE0B2', 'E65100', 1.5);
    ellipse(s, cx, cy, rx * 0.88, ry * 0.8, null, 'EF6C00', 0.75);
    const n = o.cristae || 4;
    for (let k = 1; k <= n; k++) { const x = cx - rx * 0.8 + 1.6 * rx * k / (n + 1), up = k % 2; line(s, x, cy + (up ? -1 : 1) * ry * 0.78, x, cy + (up ? 1 : -1) * ry * 0.15, 'EF6C00', 1); }
  }
  // chloroplast: double membrane, grana stacks and stroma
  function chloroplast(s, cx, cy, rx, ry, o = {}) {
    ellipse(s, cx, cy, rx, ry, o.fill || 'C8E6C9', '2E7D32', 1.5);
    ellipse(s, cx, cy, rx * 0.9, ry * 0.82, null, '388E3C', 0.75);
    const g = o.grana || 3;
    for (let k = 0; k < g; k++) {
      const gx = cx - rx * 0.55 + 1.1 * rx * k / Math.max(1, g - 1) - 0.07;
      for (let j = 0; j < 4; j++) box(s, gx, cy - ry * 0.35 + j * ry * 0.18, 0.14, ry * 0.12, '2E7D32', null);
      if (k < g - 1) line(s, gx + 0.14, cy, gx + 1.1 * rx / Math.max(1, g - 1), cy, '2E7D32', 0.75);
    }
  }
  // labels in a column on the right with leader lines: items [[x, y, text]]
  function labelsRight(s, items, o = {}) {
    const x0 = o.x || 4.35, y0 = o.y || 1.7, dy = o.dy || 0.4, w = o.w || 1.8;
    items.forEach(([x, y, t], i) => { const ly = y0 + i * dy; line(s, x, y, x0 - 0.05, ly + 0.12, o.lineCol || '757575', 0.75); label(s, x0, ly, w, t, { size: o.size || 10, h: 0.25, align: 'left', color: o.color || C.ink }); });
  }
  // ---------- molecular ring structures (Haworth projections) ----------
  // type: 'alpha' | 'beta' glucose (hexose) or 'ribose' (pentose). k = scale. Returns anchor points for linking.
  function haworth(s, cx, cy, type, o = {}) {
    const k = o.k || 1, sz = o.size || 10, col = C.ink, RED = 'C62828';
    const P = type === 'ribose'
      ? { O: [0, -0.38], C1: [0.55, -0.05], C2: [0.33, 0.38], C3: [-0.33, 0.38], C4: [-0.55, -0.05] }
      : { C5: [-0.38, -0.32], O: [0.38, -0.32], C1: [0.78, 0], C2: [0.42, 0.36], C3: [-0.42, 0.36], C4: [-0.78, 0] };
    const pt = n => [cx + P[n][0] * k, cy + P[n][1] * k];
    const ring = type === 'ribose' ? ['O', 'C1', 'C2', 'C3', 'C4'] : ['C5', 'O', 'C1', 'C2', 'C3', 'C4'];
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], [x1, y1] = pt(a), [x2, y2] = pt(b), front = P[a][1] > 0.1 && P[b][1] > 0.1; line(s, x1, y1, x2, y2, col, front ? 3.5 : 1.75); });
    const [ox, oy] = pt('O'); ball(s, ox, oy, 0.11 * Math.max(0.8, k), 'FFFFFF', 'FFFFFF', 0.5); label(s, ox - 0.13, oy - 0.14, 0.26, '**O**', { size: sz, h: 0.26, color: RED });
    const sub = (n, up, txt, c2) => { const [x, y] = pt(n), d = 0.32 * k * (up ? -1 : 1); line(s, x, y, x, y + d, col, 1.25); label(s, x - 0.35, y + d + (up ? -0.24 : 0), 0.7, `**${txt}**`, { size: sz - 1, h: 0.24, color: c2 || (txt.includes('O') ? RED : col) }); };
    const out = {};
    if (type === 'ribose') {
      sub('C1', true, 'OH'); sub('C1', false, 'H'); sub('C2', false, 'OH'); sub('C3', false, 'OH');
      const [x4, y4] = pt('C4'); line(s, x4, y4, x4, y4 - 0.3 * k, col, 1.25); label(s, x4 - 0.4, y4 - 0.3 * k - 0.24, 0.8, '**CH₂OH**', { size: sz - 1, h: 0.24, color: RED });
    } else {
      const alpha = type === 'alpha';
      if (!o.noC1) { sub('C1', !alpha, 'OH'); sub('C1', alpha, 'H'); }
      sub('C2', false, 'OH'); sub('C2', true, 'H'); sub('C3', true, 'OH'); sub('C3', false, 'H');
      if (!o.noC4) { sub('C4', false, 'OH'); } sub('C4', true, 'H');
      const [x5, y5] = pt('C5'); line(s, x5, y5, x5, y5 - 0.3 * k, col, 1.25); label(s, x5 - 0.4, y5 - 0.3 * k - 0.24, 0.8, '**CH₂OH**', { size: sz - 1, h: 0.24, color: RED });
      if (o.numbers) [['C1', 0.1, 0], ['C4', -0.22, 0]].forEach(([n, dx, dy]) => { const [x, y] = pt(n); label(s, x + dx - 0.05, y + dy - 0.1, 0.2, n.slice(1), { size: 8, h: 0.2, color: C.grey }); });
    }
    Object.keys(P).forEach(n => { out[n] = pt(n); });
    return out;
  }
  // chain of beads with optional branches: units = [[x, y]], col
  function beads(s, pts, col, r = 0.07) { pts.forEach(([x, y], i) => { if (i) line(s, pts[i - 1][0], pts[i - 1][1], x, y, col, 1.25); }); pts.forEach(([x, y]) => ball(s, x, y, r, 'FFFFFF', col, 1.5)); }
  return { ball, whereFits, ellipse, arcPts, wave, mito, chloroplast, labelsRight, haworth, beads };
}

// ---------- nucleic acids ----------
const DNA_COMP = { A: 'T', T: 'A', G: 'C', C: 'G' }, RNA_OF = { A: 'U', T: 'A', G: 'C', C: 'G' };
const clean = s => s.replace(/[^ACGTU]/g, '');
const complement = s => clean(s).split('').map(b => DNA_COMP[b]).join('');
const coding2mRNA = s => clean(s).replace(/T/g, 'U');                     // coding (sense) strand 5'→3' → mRNA
const template2mRNA = t => clean(t).split('').map(b => RNA_OF[b]).join(''); // template written 3'→5' → mRNA 5'→3'
const hbonds = s => clean(s).split('').reduce((t, b) => t + (b === 'G' || b === 'C' ? 3 : 2), 0);
const chargaff = (base, pct) => { const pair = { A: 'T', T: 'A', G: 'C', C: 'G' }[base], other = (100 - 2 * pct) / 2; return { [base]: pct, [pair]: pct, ...(base === 'A' || base === 'T' ? { G: other, C: other } : { A: other, T: other }) }; };
// standard genetic code (first, second, third base in UCAG order)
const BASES = 'UCAG', AA1 = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const AA3 = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop' };
const codon = c => AA3[AA1[16 * BASES.indexOf(c[0]) + 4 * BASES.indexOf(c[1]) + BASES.indexOf(c[2])]];
const codons = m => clean(m).match(/.{3}/g) || [];
const translate = m => { const out = []; for (const c of codons(m)) { const a = codon(c); out.push(a); if (a === 'Stop') break; } return out; };
const anticodon = c => c.split('').map(b => ({ A: 'U', U: 'A', G: 'C', C: 'G' })[b]).join('');
// Meselson–Stahl: after n generations in ¹⁴N from ¹⁵N DNA: fraction hybrid and light
const meselson = n => (n === 0 ? { heavy: 1, hybrid: 0, light: 0 } : { heavy: 0, hybrid: 2 / 2 ** n, light: 1 - 2 / 2 ** n });

// self-checks
assert.strictEqual(AA1.length, 64);
assert.strictEqual(codon('AUG'), 'Met'); assert.strictEqual(codon('UGG'), 'Trp'); assert.strictEqual(codon('UAA'), 'Stop'); assert.strictEqual(codon('GCC'), 'Ala');
assert.strictEqual(Object.values(AA3).length, 21); assert.strictEqual(new Set(AA1.replace(/\*/g, '')).size, 20);
assert.strictEqual(complement('ATGC'), 'TACG'); assert.strictEqual(template2mRNA('TAC'), 'AUG'); assert.strictEqual(hbonds('ATGC'), 10);
assert.deepStrictEqual(chargaff('A', 30), { A: 30, T: 30, G: 20, C: 20 });
assert.deepStrictEqual(meselson(1), { heavy: 0, hybrid: 1, light: 0 }); assert.deepStrictEqual(meselson(2), { heavy: 0, hybrid: 0.5, light: 0.5 });
assert(near(actual(25, 'mm', 5000), 5));
assert(near(magnification(20, 'mm', 10, 'µm'), 2000));
assert(near(graticule(25, 10, 100), 2.5));
assert(near(toUm(1, 'mm'), 1000) && near(fromUm(500, 'nm'), 500000));

module.exports = { T, C, calc, UNIT, toUm, fromUm, near, actual, magnification, imageSize, graticule, sig, draw, complement, coding2mRNA, template2mRNA, hbonds, chargaff, codon, codons, translate, anticodon, meselson, AA3, AA1, BASES };
