// build_2_1_1_A.js — OCR A Level Biology A (H420) 2.1.1 Cell structure, part A: microscopy.
// Light, electron and laser scanning confocal microscopes; magnification and resolution; units; the magnification formula;
// scale bars; eyepiece graticule calibration; preparing slides; staining (including differential staining); scientific drawings. PAG 1.
// House style: ocr_bio_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_2_1_1_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const B = require('./bio_common');
const { T, C, calc, actual, magnification, imageSize, graticule, toUm, fromUm, sig } = B;

const DECK = {
  code: '2.1.1',
  title: 'Cell structure A: microscopy',
  subtitle: 'Microscopes, magnification, resolution, staining and drawings',
  specRange: '2.1.1 (a)–(g)',
  paper: 'Papers 1, 2 and 3',
  keywords: ['Magnification', 'Resolution', 'Electron microscope', 'Eyepiece graticule', 'Staining', 'Scientific drawing'],
};
const D = T.init(DECK);
const { line, label, box, arrow, SH } = D;
const { whereFits, ball } = B.draw(D);
const SLIDES = [];
const nf = x => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };

// ======================= CALCULATIONS (checked) =======================
calc('total magnification', 10 * 40, 400);
// microscope comparison (typical values used in A level texts)
const SCOPES = [
  ['light', '×1500', 200, 'living or dead; colour; cheap'],
  ['TEM', '×500 000', 0.5, 'dead, thin sections; 2D; internal detail'],
  ['SEM', '×100 000', 5, 'dead; 3D surface image'],
  ['laser scanning confocal', '×1500', 200, 'fluorescent tags; 3D; living cells'],
];
const resolves = (sizeNm, resNm) => sizeNm > resNm;
const STRUCT = [['nucleus', 10000], ['mitochondrion', 1000], ['ribosome', 25], ['cell surface membrane (thickness)', 7]];
const LMcan = STRUCT.map(([n, d]) => [n, resolves(d, 200)]);
assert.deepStrictEqual(LMcan.map(x => x[1]), [true, true, false, false]);
assert(STRUCT.every(([, d]) => resolves(d, 0.5)));
// worked examples
const W1 = { img: 30, iu: 'mm', mag: 25000 }; W1.act = actual(W1.img, W1.iu, W1.mag); calc('mitochondrion actual µm', sig(W1.act), 1.2);
const W2 = { act: 7.5, au: 'µm', mag: 400 }; W2.img = fromUm(imageSize(W2.act, W2.au, W2.mag), 'mm'); calc('RBC image mm', sig(W2.img), 3);
const W3 = { img: 45, iu: 'mm', act: 15, au: 'µm' }; W3.mag = magnification(W3.img, W3.iu, W3.act, W3.au); calc('mag from sizes', W3.mag, 3000);
// scale bar
const SB = { bar: 20, barU: 'mm', label: 10, labU: 'µm', cell: 45 };
SB.mag = magnification(SB.bar, SB.barU, SB.label, SB.labU); SB.act = actual(SB.cell, 'mm', SB.mag);
calc('scale bar mag', SB.mag, 2000); calc('scale bar actual', SB.act, 22.5);
// graticule calibration
const GR = { stage: 25, sd: 10, epu: 100, cell: 18 };
GR.per = graticule(GR.stage, GR.sd, GR.epu); GR.act = GR.cell * GR.per;
calc('µm per epu x400', GR.per, 2.5); calc('cell by graticule', GR.act, 45);
calc('µm per epu x100', GR.per * 4, 10);
// practice and full question numbers
calc('practice 1', sig(actual(12, 'mm', 6000)), 2);
calc('practice 2', magnification(5, 'cm', 25, 'µm'), 2000);
calc('practice 3', sig(fromUm(imageSize(250, 'nm', 40000), 'mm')), 10);
calc('practice 4', graticule(40, 10, 100) * 32, 128);
const FQ = { chl: magnification(24, 'mm', 4, 'µm'), epuPer: graticule(20, 10, 100), cellEpu: 40, bar: magnification(15, 'mm', 5, 'µm'), nuc: actual(27, 'mm', 3000) };
calc('FQ chloroplast mag', FQ.chl, 6000); calc('FQ epu', FQ.epuPer, 2); calc('FQ cell', FQ.cellEpu * FQ.epuPer, 80);
calc('FQ bar mag', FQ.bar, 3000); calc('FQ nucleus', FQ.nuc, 9);
calc('unit 0.2 µm in nm', fromUm(0.2, 'nm'), 200); calc('unit 1.5 mm in µm', toUm(1.5, 'mm'), 1500);

// ======================= local drawing =======================
const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
function table(s, x, y, w, colW, head, rows, o = {}) {
  s.addTable([head.map(HDR), ...rows.map((r, i) => r.map((c2, j) => ({ text: String(c2), options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
    { x, y, w, colW, rowH: o.rowH || 0.38, fontFace: 'Calibri', fontSize: o.size || 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
}
function eqBox(s, x, y, w, text, o = {}) {
  box(s, x, y, w, o.h || 0.5, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${text}**`, { size: o.size || 14, h: o.h || 0.5, color: C.ink });
}
function cream(s, x, y, w, h, lines, size = 11.5) {
  box(s, x, y, w, h, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  const lh = (h - 0.16) / lines.length;
  lines.forEach((t, i) => label(s, x + 0.15, y + 0.08 + i * lh, w - 0.3, t, { size, h: lh, align: 'left' }));
}
const GREY = '9E9E9E', DARK = '616161';
// schematic compound light microscope with labels on the right
function microscope(s) {
  box(s, 1.25, 5.15, 2.5, 0.28, DARK, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });          // base
  box(s, 3.05, 2.0, 0.32, 3.2, GREY, null, { shape: SH.ROUNDED_RECTANGLE, r: 0.1 });           // arm
  box(s, 2.15, 1.55, 0.3, 0.55, 'BDBDBD', DARK, { lw: 1 });                                     // eyepiece
  box(s, 2.05, 2.1, 0.5, 0.85, 'E0E0E0', DARK, { lw: 1 });                                      // body tube
  line(s, 2.55, 2.3, 3.05, 2.3, GREY, 6);
  box(s, 1.95, 2.95, 0.7, 0.15, DARK, null);                                                   // nosepiece
  [[2.0, 0.35], [2.24, 0.5], [2.48, 0.28]].forEach(([x, h]) => box(s, x, 3.1, 0.13, h, 'BDBDBD', DARK, { lw: 1 }));
  box(s, 1.4, 3.85, 2.0, 0.12, DARK, null);                                                    // stage
  box(s, 1.95, 3.78, 0.75, 0.07, 'BBDEFB', '1565C0', { lw: 0.75 });                            // slide
  box(s, 2.1, 4.05, 0.45, 0.18, 'BDBDBD', DARK, { lw: 1 });                                     // condenser
  ball(s, 2.32, 4.7, 0.17, 'FFF59D', 'F9A825', 1);                                              // lamp
  ball(s, 3.45, 3.25, 0.22, GREY, DARK, 1); ball(s, 3.45, 3.8, 0.13, GREY, DARK, 1);            // focus knobs
  const L = [[2.45, 1.75, 'eyepiece lens (×10)'], [2.6, 3.35, 'objective lenses'], [3.4, 3.91, 'stage (holds slide)'], [2.55, 4.14, 'condenser lens'],
    [2.5, 4.7, 'light source'], [3.67, 3.25, 'coarse focus'], [3.58, 3.8, 'fine focus']];
  L.forEach(([x, y, t], i) => { const ly = 1.7 + i * 0.52; line(s, x, y, 4.15, ly + 0.13, '757575', 0.75); label(s, 4.2, ly, 1.95, t, { size: 10, h: 0.26, align: 'left', color: C.ink }); });
}
// rulers: eyepiece graticule (top) and stage micrometer (bottom) over the same width
function graticuleFig(s, x, y, w) {
  line(s, x, y + 0.5, x + w, y + 0.5, C.blue, 1.5);
  for (let k = 0; k <= GR.epu; k++) { const xx = x + w * k / GR.epu, big = k % 10 === 0; line(s, xx, y + 0.5, xx, y + 0.5 - (big ? 0.3 : k % 5 === 0 ? 0.2 : 0.12), C.blue, big ? 1.25 : 0.6); if (big) label(s, xx - 0.25, y - 0.02, 0.5, String(k), { size: 9, h: 0.2, color: C.blue }); }
  label(s, x, y - 0.3, w, `**eyepiece graticule: ${GR.epu} eyepiece units**`, { size: 9.5, h: 0.24, color: C.blue });
  const y2 = y + 0.75;
  line(s, x, y2, x + w, y2, C.red, 1.5);
  for (let k = 0; k <= GR.stage; k++) { const xx = x + w * k / GR.stage; line(s, xx, y2, xx, y2 + (k % 5 === 0 ? 0.3 : 0.18), C.red, k % 5 === 0 ? 1.25 : 0.75); }
  label(s, x, y2 + 0.35, w, `**stage micrometer: ${GR.stage} divisions × ${GR.sd} µm = ${GR.stage * GR.sd} µm**`, { size: 9.5, h: 0.24, color: C.red });
}

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Cell structure A: microscopy',
  titleSize: 34,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 2 Foundations in biology • PAG 1 microscopy` },
    { icon: '🔬', text: 'Light, electron and confocal microscopes; magnification and resolution; scale bars; graticules; staining; drawings' },
    { icon: '✓', text: 'Every magnification, scale-bar and graticule calculation is worked out and checked in the build script' },
  ],
  footer: 'OCR A Level Biology A (H420) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H420 2.1.1 Cell structure (part A): (a) microscopy to observe cells: light, transmission and scanning electron, laser scanning confocal; (b) preparing and examining slides; (c) producing and interpreting scientific drawings; (d) staining, including differential staining; (e) representing cell structure seen under the light microscope; (f) using and manipulating the magnification formula; (g) magnification vs resolution. Part B covers ultrastructure, protein secretion, the cytoskeleton and prokaryotes. Letters from memory: see SPEC_2_1_1.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '2.1.1 (a)', text: 'Compare **light**, **electron** and **confocal** microscopes.' },
  { code: '2.1.1 (g)', text: 'Explain **magnification** and **resolution**.' },
  { code: '2.1.1 (f)', text: 'Use **I = A × M** with unit conversions.' },
  { code: '2.1.1 (f)', text: 'Use **scale bars** to find magnification and size.' },
  { code: '2.1.1 (a)', text: 'Calibrate an **eyepiece graticule**.' },
  { code: '2.1.1 (b)', text: '**Prepare** slides for light microscopy.' },
  { code: '2.1.1 (d)', text: 'Explain **staining** and **differential staining**.' },
  { code: '2.1.1 (c)', text: 'Produce accurate **scientific drawings**.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 2.1.1 (a)–(g), letters from memory; PAG 1 microscopy.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('2.1.1', [
  'Builds on GCSE **cell structure** and **magnification**.',
  'Part B (next deck): **organelles**, protein secretion, cytoskeleton, prokaryotes.',
  'Microscopy skills return in **cell division** (2.1.6) and **tissues** (3.1).',
  'Exam errors: unit conversions; confusing **magnification** with **resolution**; shading drawings.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: 'GCSE • cells', q: 'Name three structures found in plant cells but not animal cells.' },
  { from: 'GCSE • microscopy', q: 'Give the formula linking magnification, image size and real size.' },
  { from: 'GCSE • microscopy', q: 'How many micrometres are in one millimetre?' },
  { from: 'GCSE • microscopy', q: 'Why are electron microscopes able to show ribosomes?' },
  { from: 'GCSE • cells', q: 'What is the function of mitochondria?' },
  { from: 'GCSE • maths', q: 'Write 0.000 75 mm in standard form.' },
], { subtitle: 'Recall from GCSE Biology and Maths • 6 minutes • no notes', notes: 'ANSWERS\n1. Cell wall, chloroplasts, permanent vacuole.\n2. Magnification = image size ÷ real size.\n3. 1000.\n4. Higher resolution (electrons have a much shorter wavelength than light).\n5. Site of aerobic respiration, releasing energy (ATP).\n6. 7.5 × 10⁻⁴ mm.' }), 'Retrieval starter');

// ======================= 5 LIGHT MICROSCOPE =======================
reg(D.contentSlide({
  title: 'The Light Microscope',
  subtitle: 'Specification 2.1.1 (a) • PAG 1',
  tag: '2.1.1 (a)', pag: 1, caption: 'schematic light microscope: light passes up through the specimen and two lenses',
  draw: (s, p) => microscope(s),
  head: 'Key ideas',
  lines: [
    'Light passes **through** a thin specimen, then the **objective** and **eyepiece** lenses.',
    '**Total magnification = eyepiece × objective** (e.g. ×10 × ×40 = ×400).',
    'Start on the **lowest** power objective; focus with the coarse knob, then the fine knob.',
    'Specimens can be **living**; images are in **colour** (natural or stained).',
  ],
  worked: { head: 'Worked example', q: 'Eyepiece ×10, objective ×40. Total magnification?',
    steps: [['Multiply', '10 × 40'], ['Total', '×400'], ['Note', 'no units: magnification is a ratio']], size: 11 },
  workedH: 1.75,
  qc: 'Why should you never use the coarse focus with the high-power objective?',
  notes: 'QUICK CHECK ANSWER: the objective is very close to the slide; the coarse knob moves the stage a long way and could crack the slide or damage the lens.\nSpec 2.1.1 (a); PAG 1. Diagram is a schematic.',
}), '2.1.1 (a) Light microscope');

// ======================= 6 MAGNIFICATION AND RESOLUTION =======================
reg(D.contentSlide({
  title: 'Magnification and Resolution',
  subtitle: 'Specification 2.1.1 (a), (g)',
  tag: '2.1.1 (g)', caption: 'typical maximum magnification and resolution (values vary by source)',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.45, 1.0, 1.05, 1.8], ['microscope', 'max. mag.', 'resolution', 'notes'], SCOPES.map(([n, m, r, t]) => [n, m, `${r} nm`, t]), { size: 9.5, rowH: 0.6 });
    label(s, 0.85, 4.75, 5.3, `Light microscope (200 nm) can resolve: ${LMcan.filter(x => x[1]).map(x => x[0]).join(', ')}; **not** ${LMcan.filter(x => !x[1]).map(x => x[0]).join(', ')}.`, { size: 10, h: 0.8, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    '**Magnification:** how many times larger the image is than the real object.',
    '**Resolution:** the smallest distance between two points that can be seen as **separate**.',
    'Higher magnification **without** better resolution gives a bigger but **blurred** image.',
    'Electrons have a much **shorter wavelength** than light, so electron microscopes resolve far more.',
  ],
  worked: { head: 'Exam technique', q: 'Explain why ribosomes are not seen with a light microscope.',
    steps: [['Size', 'about 25 nm'], ['Light resolution', 'about 200 nm'], ['Answer', 'smaller than the resolution limit']], size: 11 },
  workedH: 1.75,
  qc: 'Define resolution.',
  notes: 'QUICK CHECK ANSWER: the minimum distance between two points at which they can still be distinguished as separate.\nSpec 2.1.1 (g). Resolvable structures decided in the build by comparing typical sizes with the resolution limit.',
}), '2.1.1 (g) Mag and resolution');

// ======================= 7 ELECTRON AND CONFOCAL =======================
reg(D.contentSlide({
  title: 'Electron and Confocal Microscopes',
  subtitle: 'Specification 2.1.1 (a)',
  tag: '2.1.1 (a)', caption: 'comparing the three advanced types of microscope',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.2, 2.05, 2.05], ['', 'advantage', 'limitation'], [
      ['TEM', 'highest resolution: internal ultrastructure', 'dead, very thin sections; 2D; black and white'],
      ['SEM', '3D image of surfaces', 'dead specimens; lower resolution than TEM'],
      ['confocal', 'sharp 3D images; living cells; fluorescent labels', 'resolution like a light microscope'],
      ['all EM', 'very high magnification', 'vacuum; expensive; artefacts from preparation'],
    ], { size: 9.5, rowH: 0.72 });
  },
  head: 'Key ideas',
  lines: [
    '**TEM:** electrons pass **through** a thin section: detailed internal structure.',
    '**SEM:** electrons **bounce off** the surface: a 3D image.',
    'Electron images are black and white; colour is added later (**false colour**).',
    '**Laser scanning confocal:** a laser scans a fluorescent-labelled specimen point by point; out-of-focus light is removed.',
  ],
  worked: { head: 'Exam technique', q: 'Suggest which microscope to use to watch a protein move inside a living cell.',
    steps: [['Living', 'rules out electron microscopes'], ['Protein', 'tag with a fluorescent marker'], ['Answer', 'laser scanning confocal']], size: 11 },
  workedH: 1.75,
  qc: 'What is an artefact?',
  notes: 'QUICK CHECK ANSWER: a structure seen in the image that is not present in the living cell, produced by the preparation process.\nSpec 2.1.1 (a).',
}), '2.1.1 (a) EM and confocal');

// ======================= 8 PRACTICE: CHOOSING =======================
{
  const s = D.contentHeader('Practice: Choosing a Microscope', 'Specification 2.1.1 (a), (g) • living? detail? 3D?', { tag: '2.1.1 (a)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'A student wants to see the cristae inside a mitochondrion. Which microscope, and why?',
    [['Size of detail', 'cristae are tens of nm across'], ['Light microscope', 'resolution about 200 nm: too poor'], ['Internal detail', 'needs electrons through a section'], ['Answer', 'TEM']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Which microscope gives a 3D image of a pollen grain’s surface?',
    '**2** Give two reasons why a light microscope is still useful.',
    '**3** Explain why increasing magnification does not always show more detail.',
    '**4** Why must specimens for electron microscopy be in a vacuum?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Which type of microscope can be used on living cells?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) SEM. 2) Any two: living specimens; colour; cheap and portable; quick to prepare. 3) Detail depends on resolution; beyond the resolution limit the image is only bigger and blurred. 4) Electrons would be scattered/absorbed by air molecules.\nQUICK CHECK: light microscope or laser scanning confocal.');
  reg(s, 'Practice: choosing');
}

// ======================= 9 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 2.1.1 (a), (g) • microscopes', [
  { q: 'Define the term magnification.', marks: 1, ms: 'How many times larger the image is than the real object (1).' },
  { q: 'Explain why a TEM has a higher resolution than a light microscope.', marks: 2, ms: 'Electrons have a shorter wavelength than light (1); so points closer together can be distinguished (1).' },
  { q: 'Give one advantage of an SEM over a TEM.', marks: 1, ms: '3D image / thicker specimens can be used (1).' },
  { q: 'State two features of a laser scanning confocal microscope.', marks: 2, ms: 'Any two: laser scans point by point; fluorescent tags; removes out-of-focus light; 3D images; living cells (2).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 10 MAGNIFICATION FORMULA =======================
reg(D.contentSlide({
  title: 'The Magnification Formula',
  subtitle: 'Specification 2.1.1 (f)',
  tag: '2.1.1 (f)', caption: 'convert both lengths to the same unit before dividing',
  draw: (s, p) => {
    eqBox(s, 1.6, 1.65, 3.8, 'image size = actual size × magnification', { size: 13 });
    table(s, 0.85, 2.45, 5.3, [1.2, 1.4, 2.7], ['unit', 'in µm', 'example'], [['1 mm', '1000 µm', 'large cells, image on paper'], ['1 µm', '1 µm', 'cells, nuclei, mitochondria'], ['1 nm', '0.001 µm', 'ribosomes, membranes']], { size: 10, rowH: 0.45 });
    cream(s, 0.85, 4.35, 5.3, 1.3, ['mm → µm: **× 1000**; µm → nm: **× 1000**.', 'Rearrange: **A = I ÷ M**; **M = I ÷ A**.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    '**I = A × M**: image size = actual size × magnification.',
    'Measure the image in **mm**, then convert to **µm**.',
    'Magnification has **no units**: write it as ×400.',
    'Give answers to a sensible number of **significant figures**.',
  ],
  worked: { head: 'Worked example', q: `A mitochondrion is ${W1.img} mm long in a micrograph at ×${nf(W1.mag)}. Actual length?`,
    steps: [['Convert', `${W1.img} mm = ${nf(toUm(W1.img, 'mm'))} µm`], ['A = I ÷ M', `${nf(toUm(W1.img, 'mm'))} ÷ ${nf(W1.mag)}`], ['Answer', `${sig(W1.act)} µm`]], size: 11 },
  workedH: 1.75,
  qc: `A red blood cell is ${W2.act} µm across. How big is its image at ×${W2.mag}?`,
  notes: `QUICK CHECK ANSWER: ${W2.act} × ${W2.mag} = ${nf(imageSize(W2.act, 'µm', W2.mag))} µm = ${sig(W2.img)} mm.\nSpec 2.1.1 (f). All values calculated in the build.`,
}), '2.1.1 (f) Formula');

// ======================= 11 SCALE BARS =======================
reg(D.contentSlide({
  title: 'Using Scale Bars',
  subtitle: 'Specification 2.1.1 (f)',
  tag: '2.1.1 (f)', caption: `on the original: ${SB.label} µm bar = ${SB.bar} mm; cell = ${SB.cell} mm`,
  draw: (s, p) => {
    s.addShape(SH.OVAL, { x: 1.4, y: 1.8, w: 3.6, h: 2.2, fill: { color: 'E8F5E9' }, line: { color: '2E7D32', width: 2 } });
    ball(s, 3.6, 2.9, 0.42, 'C8E6C9', '1B5E20', 1.5);
    arrow(s, 1.42, 4.25, 4.98, 4.25, C.blue, 1.25); arrow(s, 4.98, 4.25, 1.42, 4.25, C.blue, 1.25);
    label(s, 2.2, 4.3, 2.0, `**cell: ${SB.cell} mm**`, { size: 10, h: 0.26, color: C.blue });
    line(s, 1.5, 4.95, 1.5 + 0.8, 4.95, C.ink, 4);
    label(s, 1.3, 5.05, 1.2, `**${SB.label} µm**`, { size: 10, h: 0.26, color: C.ink });
    label(s, 2.6, 4.85, 3.5, `bar = ${SB.bar} mm on the original`, { size: 9.5, h: 0.26, color: C.grey, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'A **scale bar** shows a known real length on the image.',
    '**Magnification = measured bar length ÷ length it represents** (same units).',
    'Then use **A = I ÷ M** for any structure in the image.',
    'Scale bars stay correct when an image is **enlarged** or **printed**.',
  ],
  worked: { head: 'Worked example', q: 'Find the magnification and the actual length of the cell.',
    steps: [['M', `${nf(toUm(SB.bar, 'mm'))} µm ÷ ${SB.label} µm = ×${SB.mag}`], ['Cell', `${nf(toUm(SB.cell, 'mm'))} µm ÷ ${SB.mag}`], ['Answer', `${SB.act} µm`]], size: 11 },
  workedH: 1.75,
  qc: 'Why is a scale bar more useful than a stated magnification on a printed image?',
  notes: 'QUICK CHECK ANSWER: if the image is resized, the bar changes size with it, so it stays accurate; a stated magnification would then be wrong.\nSpec 2.1.1 (f). Drawing is schematic; use the measurements given.',
}), '2.1.1 (f) Scale bars');

// ======================= 12 GRATICULE =======================
reg(D.contentSlide({
  title: 'Calibrating an Eyepiece Graticule',
  subtitle: 'Specification 2.1.1 (a), (f) • PAG 1',
  tag: '2.1.1 (f)', pag: 1, caption: `at ×400, ${GR.epu} eyepiece units line up with ${GR.stage} stage-micrometer divisions`,
  draw: (s, p) => {
    graticuleFig(s, 1.0, 2.0, 5.0);
    cream(s, 0.85, 3.75, 5.3, 1.9, [`1 eyepiece unit = ${GR.stage} × ${GR.sd} µm ÷ ${GR.epu} = **${GR.per} µm**`, `A cell ${GR.cell} eyepiece units long = **${GR.act} µm**.`, `At ×100 each eyepiece unit = **${GR.per * 4} µm** (recalibrate for each objective).`], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'The **eyepiece graticule** is a scale in the eyepiece: its units have **no fixed size**.',
    'A **stage micrometer** is a slide with a scale of known divisions (e.g. 10 µm each).',
    'Line them up and count how many divisions match: calculate µm per eyepiece unit.',
    'Recalibrate whenever the **objective lens** is changed.',
  ],
  worked: { head: 'Worked example', q: `${GR.stage} stage divisions (${GR.sd} µm each) = ${GR.epu} eyepiece units. Size of 1 unit?`,
    steps: [['Stage length', `${GR.stage} × ${GR.sd} = ${GR.stage * GR.sd} µm`], ['÷ units', `${GR.stage * GR.sd} ÷ ${GR.epu}`], ['Answer', `${GR.per} µm`]], size: 11 },
  workedH: 1.75,
  qc: 'Why must the graticule be recalibrated when the objective lens is changed?',
  notes: `QUICK CHECK ANSWER: the eyepiece scale stays the same size but the specimen is magnified more or less, so each eyepiece unit covers a different real length.\nSpec 2.1.1 (a), (f); PAG 1. Figure drawn to scale: the two rulers have equal width.`,
}), '2.1.1 Graticule');

// ======================= 13 PRACTICE: CALCULATIONS =======================
{
  const s = D.contentHeader('Practice: Magnification Calculations', 'Specification 2.1.1 (f) • convert units first', { tag: '2.1.1 (f)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', `A nucleus measures ${W3.img} mm on a micrograph; its actual diameter is ${W3.act} µm. Calculate the magnification.`,
    [['Convert', `${W3.img} mm = ${nf(toUm(W3.img, 'mm'))} µm`], ['M = I ÷ A', `${nf(toUm(W3.img, 'mm'))} ÷ ${W3.act}`], ['Answer', `×${nf(W3.mag)}`], ['Check', 'no units for magnification']], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** An image is 12 mm long at ×6000. Find the actual length in µm.',
    '**2** A 25 µm scale bar measures 5 cm. Find the magnification.',
    '**3** A 250 nm structure is drawn at ×40 000. Image size in mm?',
    '**4** 40 stage divisions (10 µm) = 100 eyepiece units. A cell is 32 units long. Actual length?',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'How many nanometres are in one micrometre?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) 12 000 ÷ 6000 = 2 µm. 2) 50 000 µm ÷ 25 = ×2000. 3) 0.25 µm × 40 000 = 10 000 µm = 10 mm. 4) 1 unit = 4 µm; 32 × 4 = 128 µm.\nQUICK CHECK: 1000.');
  reg(s, 'Practice: calculations');
}

// ======================= 14 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 2.1.1 (f) • magnification calculations', [
  { q: `An image is ${W1.img} mm long at ×${nf(W1.mag)}. Calculate the actual length in µm.`, marks: 2, ms: `${nf(toUm(W1.img, 'mm'))} µm ÷ ${nf(W1.mag)} (1); ${sig(W1.act)} µm (1).` },
  { q: `A ${SB.label} µm scale bar measures ${SB.bar} mm. Calculate the magnification.`, marks: 2, ms: `${nf(toUm(SB.bar, 'mm'))} ÷ ${SB.label} (1); ×${SB.mag} (1).` },
  { q: 'Describe how an eyepiece graticule is calibrated.', marks: 2, ms: 'Line up with a stage micrometer of known divisions (1); count divisions and calculate length of one eyepiece unit (1).' },
]);
reg(R2.s, 'Recap 2');

// ======================= 15 PREPARING SLIDES =======================
reg(D.contentSlide({
  title: 'Preparing Microscope Slides',
  subtitle: 'Specification 2.1.1 (b) • PAG 1',
  tag: '2.1.1 (b)', pag: 1, caption: 'four ways of preparing specimens for light microscopy',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.3, 4.0], ['method', 'how'], [
      ['dry mount', 'thin slice or whole small specimen (pollen, hair) under a coverslip'],
      ['wet mount', 'specimen in a drop of water or stain; coverslip lowered at an angle'],
      ['squash', 'wet mount pressed gently to give one layer of cells (root tip)'],
      ['smear', 'liquid sample (blood) spread thinly with a second slide'],
    ], { size: 10, rowH: 0.65 });
    label(s, 0.85, 4.95, 5.3, 'Lower the coverslip at an angle with a mounted needle to **avoid air bubbles**.', { size: 10.5, h: 0.6, align: 'left', color: C.blue });
  },
  head: 'Key ideas',
  lines: [
    'Specimens must be **thin** so light can pass through.',
    'Thin sections are cut with a **microtome** after embedding in wax or freezing.',
    'Air bubbles appear as black-edged circles: an **artefact**.',
    'Handle stains and sharp blades **safely**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is a root tip squashed before viewing mitosis?',
    steps: [['Squash', 'spreads cells into a single layer'], ['Light', 'passes through one cell layer'], ['Answer', 'individual cells and chromosomes can be seen']], size: 11 },
  workedH: 1.75,
  qc: 'Why is the coverslip lowered at an angle?',
  notes: 'QUICK CHECK ANSWER: to push out air and avoid trapping air bubbles.\nSpec 2.1.1 (b); PAG 1.',
}), '2.1.1 (b) Slides');

// ======================= 16 STAINING =======================
reg(D.contentSlide({
  title: 'Staining',
  subtitle: 'Specification 2.1.1 (d)',
  tag: '2.1.1 (d)', caption: 'common stains and what they show',
  draw: (s, p) => {
    table(s, 0.85, 1.6, 5.3, [1.8, 3.5], ['stain', 'use'], [
      ['methylene blue', 'nuclei and DNA (animal cells, cheek cells)'],
      ['iodine solution', 'starch blue-black; plant cells'],
      ['eosin', 'cytoplasm pink (often with haematoxylin)'],
      ['crystal violet', 'Gram stain: Gram-positive bacteria purple'],
      ['safranin', 'Gram-negative bacteria red; lignin'],
    ], { size: 10, rowH: 0.5 });
    cream(s, 0.85, 4.75, 5.3, 0.9, ['**Differential staining:** different stains bind to different structures or cell types.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Most cell contents are **colourless**: stains increase **contrast**.',
    '**Positive** stains (e.g. methylene blue) are attracted to negatively charged cell parts.',
    '**Negative** stains (e.g. nigrosin) colour the background, leaving cells clear.',
    '**Gram staining** separates bacteria by their **cell wall** type.',
  ],
  worked: { head: 'Exam technique', q: 'Why do Gram-positive bacteria stay purple?',
    steps: [['Cell wall', 'thick peptidoglycan layer'], ['Crystal violet', 'retained after washing'], ['Answer', 'purple; Gram-negative take up safranin (red)']], size: 11 },
  workedH: 1.75,
  qc: 'Give one advantage of a negative stain.',
  notes: 'QUICK CHECK ANSWER: no heat fixing is needed, so cells are less distorted; they can be seen against the dark background.\nSpec 2.1.1 (d).',
}), '2.1.1 (d) Staining');

// ======================= 17 SCIENTIFIC DRAWINGS =======================
reg(D.contentSlide({
  title: 'Scientific Drawings',
  subtitle: 'Specification 2.1.1 (c), (e) • PAG 1',
  tag: '2.1.1 (c)', pag: 1, caption: 'a good biological drawing (left) and common faults (right)',
  draw: (s, p) => {
    s.addShape(SH.OVAL, { x: 1.0, y: 2.0, w: 2.0, h: 1.4, fill: { type: 'none' }, line: { color: C.ink, width: 1.5 } });
    s.addShape(SH.OVAL, { x: 1.9, y: 2.45, w: 0.5, h: 0.45, fill: { type: 'none' }, line: { color: C.ink, width: 1.5 } });
    line(s, 2.15, 2.65, 3.2, 2.0, C.ink, 0.75); label(s, 3.22, 1.86, 0.9, 'nucleus', { size: 9.5, h: 0.24, align: 'left' });
    line(s, 2.95, 3.0, 3.2, 3.2, C.ink, 0.75); label(s, 3.22, 3.08, 1.1, 'cell membrane', { size: 9.5, h: 0.24, align: 'left' });
    label(s, 0.9, 3.55, 2.4, '**Cheek cell (×400)**', { size: 10, h: 0.26 });
    s.addShape(SH.OVAL, { x: 4.4, y: 2.0, w: 1.5, h: 1.2, fill: { color: 'BDBDBD' }, line: { color: C.ink, width: 0.75, dashType: 'dash' } });
    line(s, 5.0, 2.5, 5.6, 3.6, C.red, 0.75, { head: true }); label(s, 4.3, 3.6, 1.8, 'shading, sketchy line, arrowhead', { size: 8.5, h: 0.4, color: C.red });
    cream(s, 0.85, 4.15, 5.3, 1.5, ['Sharp **pencil**; clear, continuous outlines; **no shading**.', 'Ruled label lines (no arrowheads), labels to the side; title and magnification.'], 10.5);
  },
  head: 'Key ideas',
  lines: [
    'Draw **what you see**, not what a textbook shows.',
    'Use a **large** part of the space; keep **proportions** correct.',
    'Label lines are **ruled**, do not cross, and touch the structure.',
    'Include a **title** and the **magnification** (or a scale bar).',
  ],
  worked: { head: 'Exam technique', q: 'Give three faults in a student drawing with shaded nuclei and arrows.',
    steps: [['Shading', 'not allowed'], ['Arrowheads', 'use plain ruled lines'], ['Missing', 'title / magnification']], size: 11 },
  workedH: 1.75,
  qc: 'Why is shading not used in biological drawings?',
  notes: 'QUICK CHECK ANSWER: it hides detail and can be confused with real structures; outlines show the boundaries clearly.\nSpec 2.1.1 (c), (e); PAG 1.',
}), '2.1.1 (c) Drawings');

// ======================= 18 PRACTICE: PAG 1 =======================
{
  const s = D.contentHeader('Practice: PAG 1 Microscopy', 'Specification 2.1.1 (b)–(f) • method, measurement, drawing', { tag: 'PAG 1' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Describe how to prepare and measure an onion epidermis cell at ×400.',
    [['Prepare', 'peel thin epidermis; wet mount in iodine; coverslip at an angle'], ['Focus', 'lowest power first, then ×40 objective with fine focus'], ['Calibrate', 'eyepiece graticule against stage micrometer at ×400'], ['Measure', 'count eyepiece units × µm per unit; repeat for several cells, find mean']], { size: 11.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Why is iodine used to stain onion cells?',
    '**2** Why should you measure several cells and calculate a mean?',
    '**3** A cell is 32 eyepiece units long; 1 unit = 2.5 µm. Actual length?',
    '**4** List four rules for a good scientific drawing.',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  calc('your turn 3', 32 * GR.per, 80);
  D.quickCheck(s, 'Which objective lens should you start with?');
  D.notes(s, 'YOUR TURN ANSWERS: 1) Stains starch / increases contrast so nuclei and walls are visible. 2) Cells vary in size; a mean is more representative and reduces the effect of anomalies. 3) 32 × 2.5 = 80 µm. 4) Pencil; no shading; continuous lines; ruled label lines; title and magnification; proportions correct.\nQUICK CHECK: the lowest power (e.g. ×4).');
  reg(s, 'Practice: PAG 1');
}

// ======================= 19 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 2.1.1 (b)–(e) • slides, stains and drawings', [
  { q: 'Describe how to make a wet mount.', marks: 2, ms: 'Specimen in a drop of water/stain on a slide (1); coverslip lowered at an angle to avoid bubbles (1).' },
  { q: 'Explain why specimens are stained.', marks: 1, ms: 'Increase contrast / make structures visible (1).' },
  { q: 'What is meant by differential staining?', marks: 1, ms: 'Using stains that colour different structures or cell types differently (1).' },
  { q: 'Give two rules for scientific drawings.', marks: 2, ms: 'Any two: pencil; no shading; continuous lines; ruled labels; title; magnification (2).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 20 KEY WORDS =======================
reg(D.keyWords([
  ['Magnification', 'How many times larger the image is.'],
  ['Resolution', 'Smallest distance to see two points apart.'],
  ['I = A × M', 'Image = actual size × magnification.'],
  ['Micrometre (µm)', '10⁻⁶ m; 1 mm = 1000 µm.'],
  ['Nanometre (nm)', '10⁻⁹ m; 1 µm = 1000 nm.'],
  ['TEM', 'Electrons through a section: 2D detail.'],
  ['SEM', 'Electrons off the surface: 3D image.'],
  ['Confocal', 'Laser scan, fluorescent tags, 3D.'],
  ['Scale bar', 'Line showing a known real length.'],
  ['Eyepiece graticule', 'Scale in the eyepiece; needs calibrating.'],
  ['Stage micrometer', 'Slide with a known scale.'],
  ['Artefact', 'Feature produced by preparation.'],
  ['Wet mount', 'Specimen in liquid under a coverslip.'],
  ['Stain', 'Dye that increases contrast.'],
  ['Differential staining', 'Different stains for different parts.'],
  ['Gram stain', 'Positive purple, negative red.'],
], { notes: 'Cover-and-recall. Units: mm × 1000 = µm; µm × 1000 = nm.' }), 'Summary: key words');

// ======================= 21 FULL QUESTION =======================
reg(D.fullQuestion('A student examines leaf cells with a light microscope and then studies electron micrographs.', [
  { l: 'a', q: 'A chloroplast is 24 mm long in a micrograph; its actual length is 4 µm. Calculate the magnification.', marks: 2, ms: `24 000 µm ÷ 4 µm (1); ×${FQ.chl} (1).` },
  { l: 'b', q: 'Using ×400, 20 stage divisions (10 µm each) line up with 100 eyepiece units. A cell is 40 units long. Calculate its length.', marks: 2, ms: `1 unit = ${FQ.epuPer} µm (1); 40 × ${FQ.epuPer} = ${FQ.cellEpu * FQ.epuPer} µm (1).` },
  { l: 'c', q: 'A 5 µm scale bar measures 15 mm. A nucleus measures 27 mm. Calculate the actual diameter of the nucleus.', marks: 2, ms: `M = 15 000 ÷ 5 = ×${FQ.bar} (1); 27 000 ÷ ${FQ.bar} = ${FQ.nuc} µm (1).` },
  { l: 'd', q: 'Explain why ribosomes can be seen in the electron micrograph but not with the light microscope.', marks: 2, ms: 'Ribosomes (~25 nm) smaller than light microscope resolution (~200 nm) (1); electrons have shorter wavelength: higher resolution (1).' },
  { l: 'e', q: 'Explain the difference between magnification and resolution.', marks: 2, ms: 'Magnification: how much larger the image is (1); resolution: ability to distinguish two close points (1).' },
  { l: 'f', q: 'Give three features of a good scientific drawing of the leaf cells.', marks: 3, ms: 'Any three: pencil; no shading; clear continuous lines; ruled label lines; title; magnification; correct proportions (3).' },
], 13, { subtitle: 'Specification 2.1.1 (a)–(g) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 22–23 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Convert: 0.2 µm to nm; 1.5 mm to µm.', marks: 2, ms: '200 nm (1); 1500 µm (1).' },
  { n: '2', q: `A mitochondrion is ${W1.img} mm long in a micrograph at ×${nf(W1.mag)}. Calculate its actual length.`, marks: 2, ms: `Convert to µm (1); ${sig(W1.act)} µm (1).` },
  { n: '3', q: 'Compare TEM and SEM: give two similarities and two differences.', marks: 4, ms: 'Similar: use electrons; high resolution; dead specimens; vacuum (2). Different: TEM through thin section / 2D; SEM surface / 3D; TEM higher resolution (2).' },
  { n: '4', q: `${GR.stage} stage divisions (${GR.sd} µm) = ${GR.epu} eyepiece units. A cell is ${GR.cell} units long. Calculate its length.`, marks: 3, ms: `Stage length ${GR.stage * GR.sd} µm (1); ${GR.per} µm per unit (1); ${GR.act} µm (1).` },
  { n: '5', q: '**Extended response.** Describe how to prepare a stained slide of onion epidermis, measure the length of cells using an eyepiece graticule, and record a scientific drawing.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Peel thin epidermis; place in a drop of iodine on a slide (wet mount); lower coverslip at an angle.',
    'Focus on lowest power with coarse focus, then higher power with fine focus.',
    'Calibrate the eyepiece graticule against a stage micrometer at the magnification used.',
    'Measure cells in eyepiece units; convert to µm; repeat for several cells and find a mean.',
    'Drawing: pencil, no shading, continuous lines, proportions correct.',
    'Ruled label lines, title and magnification or scale bar.',
  ], 'Level 3 answers give a logical, complete method covering preparation, calibration, measurement and drawing.');
}
D.homework('Answer every question. Show your unit conversions.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H420_2.1.1A_Microscopy.pptx')).then(() => { console.log(SLIDES.join('\n')); });
