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
  return { ball, whereFits };
}

// self-checks
assert(near(actual(25, 'mm', 5000), 5));
assert(near(magnification(20, 'mm', 10, 'µm'), 2000));
assert(near(graticule(25, 10, 100), 2.5));
assert(near(toUm(1, 'mm'), 1000) && near(fromUm(500, 'nm'), 500000));

module.exports = { T, C, calc, UNIT, toUm, fromUm, near, actual, magnification, imageSize, graticule, sig, draw };
