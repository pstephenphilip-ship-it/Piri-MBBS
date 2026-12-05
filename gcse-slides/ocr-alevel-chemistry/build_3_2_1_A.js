// build_3_2_1_A.js — OCR A Level Chemistry A (H432) 3.2.1 Enthalpy changes, part A:
// exothermic and endothermic, enthalpy profile diagrams, activation energy, standard conditions and states,
// ΔrH, ΔfH, ΔcH, ΔneutH definitions, q = mcΔT calorimetry (PAG 3). Part B: bond enthalpies and Hess' law.
// House style: ocr_alevel_template.js. Run: NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_2_1_A.js
'use strict';
const path = require('path');
const assert = require('assert');
const { T, C, calc, mrCheck, eq, EQ, draw } = require('./alevel_common');

const DECK = {
  code: '3.2.1 A',
  title: 'Enthalpy changes and calorimetry',
  subtitle: 'Exothermic and endothermic, enthalpy profiles, standard enthalpy changes and q = mcΔT',
  specRange: '3.2.1 (a)–(d)',
  paper: 'Papers 1 and 3',
  keywords: ['Enthalpy change', 'Exothermic', 'Endothermic', 'Activation energy', 'Standard conditions', 'Calorimetry'],
};
const D = T.init(DECK);
const { line, arrow, label, box, axes, points, plotLine, px, py, SH } = D;
const { whereFits } = draw(D);
const SLIDES = [];
const reg = (s, name) => { SLIDES.push(`${s._no}. ${name}`); return s; };
const p3 = v => (v * (1 + 1e-12)).toPrecision(3);
const CW = 4.18; // J g−1 K−1
const frac = k => { EQ[k] = EQ[k].replace(/(^|\s)0\.5/g, '$1½').replace(/(^|\s)1\.5/g, '$11½').replace(/(^|\s)3\.5/g, '$13½'); return EQ[k]; };

// ======================= EQUATIONS (checked) =======================
eq('fH CH4', [[1, 'C', 's'], [2, 'H2', 'g']], [[1, 'CH4', 'g']]);
eq('fH H2O', [[1, 'H2', 'g'], [0.5, 'O2', 'g']], [[1, 'H2O', 'l']]); frac('fH H2O');
eq('fH C2H5OH', [[2, 'C', 's'], [3, 'H2', 'g'], [0.5, 'O2', 'g']], [[1, 'C2H5OH', 'l']]); frac('fH C2H5OH');
eq('fH NaCl', [[1, 'Na', 's'], [0.5, 'Cl2', 'g']], [[1, 'NaCl', 's']]); frac('fH NaCl');
eq('fH C3H8', [[3, 'C', 's'], [4, 'H2', 'g']], [[1, 'C3H8', 'g']]);
eq('fH CO2', [[1, 'C', 's'], [1, 'O2', 'g']], [[1, 'CO2', 'g']]);
eq('cH CH4', [[1, 'CH4', 'g'], [2, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]);
eq('cH C2H5OH', [[1, 'C2H5OH', 'l'], [3, 'O2', 'g']], [[2, 'CO2', 'g'], [3, 'H2O', 'l']]);
eq('cH C3H8', [[1, 'C3H8', 'g'], [5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]);
eq('cH CH3OH', [[1, 'CH3OH', 'l'], [1.5, 'O2', 'g']], [[1, 'CO2', 'g'], [2, 'H2O', 'l']]); frac('cH CH3OH');
eq('cH C3H7OH', [[1, 'C3H7OH', 'l'], [4.5, 'O2', 'g']], [[3, 'CO2', 'g'], [4, 'H2O', 'l']]); EQ['cH C3H7OH'] = EQ['cH C3H7OH'].replace(/(^|\s)4\.5/, '$14½');
eq('cH H2', [[1, 'H2', 'g'], [0.5, 'O2', 'g']], [[1, 'H2O', 'l']]); frac('cH H2');
eq('neut', [[1, 'H^+', 'aq'], [1, 'OH^-', 'aq']], [[1, 'H2O', 'l']]);
eq('neut HCl', [[1, 'HCl', 'aq'], [1, 'NaOH', 'aq']], [[1, 'NaCl', 'aq'], [1, 'H2O', 'l']]);
eq('neut H2SO4', [[0.5, 'H2SO4', 'aq'], [1, 'NaOH', 'aq']], [[0.5, 'Na2SO4', 'aq'], [1, 'H2O', 'l']]); frac('neut H2SO4');
eq('Zn Cu', [[1, 'Zn', 's'], [1, 'Cu^2+', 'aq']], [[1, 'Zn^2+', 'aq'], [1, 'Cu', 's']]);
assert(EQ['fH H2O'].startsWith('H₂(g) + ½O₂(g)'), EQ['fH H2O']);
assert(EQ['cH C3H7OH'].includes('4½O₂'), EQ['cH C3H7OH']);

// ======================= CALCULATIONS (checked) =======================
mrCheck('C2H5OH', 'C2H5OH', 46.0); mrCheck('CH3OH', 'CH3OH', 32.0); mrCheck('C3H7OH', 'C3H7OH', 60.0); mrCheck('NH4NO3', 'NH4NO3', 80.0);
// profile reading: reactants 0, products −92, peak +80 (kJ mol−1)
const PR = { R: 0, P: -92, peak: 80 };
calc('Ea forward', PR.peak - PR.R, 80); calc('dH', PR.P - PR.R, -92); calc('Ea reverse', PR.peak - PR.P, 172);
// spirit burner (worked): 100 g water, ΔT 20.0 K, 0.920 g ethanol
const sbq = 100 * CW * 20.0, sbn = 0.920 / 46.0, sbH = -sbq / 1000 / sbn;
calc('SB q', sbq, 8360); calc('SB n', +p3(sbn), 0.0200); calc('SB dH', +p3(sbH), -418);
// neutralisation (my turn): 25.0 + 25.0 cm3 of 1.00 mol dm−3, ΔT 6.8 K
const nq = 50.0 * CW * 6.8, nn = 0.0250, nH = -nq / 1000 / nn;
calc('N q', +nq.toFixed(1), 1421.2); calc('N dH', +p3(nH), -56.8);
// your turn
const y1q = 50.0 * CW * 10.2, y1H = -y1q / 1000 / (0.0500 * 0.200); calc('Y1 dH', +p3(y1H), -213);
const y2q = 50.0 * CW * 3.1, y2H = +y2q / 1000 / (2.00 / 80.0); calc('Y2 dH', +p3(y2H), 25.9);
const y3q = 150 * CW * 22.0, y3H = -y3q / 1000 / (0.600 / 60.0); calc('Y3 dH', +p3(y3H), -1380);
// cooling curve: 21.0 °C for 0–3 min; mix at 4 min; readings 5–10 min fall 0.30 per minute
const PRE = [[0, 21.0], [1, 21.0], [2, 21.0], [3, 21.0]];
const POST = [5, 6, 7, 8, 9, 10].map((t, i) => [t, +(27.4 - 0.3 * i).toFixed(1)]);
const slope = (POST[5][1] - POST[0][1]) / (POST[5][0] - POST[0][0]);
calc('cooling slope', +slope.toFixed(2), -0.30);
POST.forEach(([t, v]) => assert(Math.abs(v - (POST[0][1] + slope * (t - 5))) < 1e-9, 'not linear'));
const Tmax = +(POST[0][1] + slope * (4 - 5)).toFixed(1); calc('extrapolated Tmax', Tmax, 27.7); calc('dT corrected', +(Tmax - 21.0).toFixed(1), 6.7);
// full question: methanol 0.640 g, 200 g water, ΔT 14.6 K
const fq = 200 * CW * 14.6, fn = 0.640 / 32.0, fH = -fq / 1000 / fn;
calc('FQ q', +fq.toFixed(1), 12205.6); calc('FQ n', +p3(fn), 0.0200); calc('FQ dH', +p3(fH), -610);
// homework: 50.0 + 50.0 cm3 of 2.00 mol dm−3, ΔT 13.4 K; profile R 0, P −90, peak +130
const hq = 100 * CW * 13.4, hH = -hq / 1000 / (0.0500 * 2.00); calc('HW dH', +p3(hH), -56.0);
const HP = { R: 0, P: -90, peak: 130 }; calc('HW Ea', HP.peak - HP.R, 130); calc('HW Ea rev', HP.peak - HP.P, 220);

// ======================= local drawing =======================
// enthalpy profile in graph g: flat reactants, hump, flat products (values in kJ mol−1 on g's y-axis)
function profile(s, g, R, P, peak, col = C.blue) {
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    let y = x < 0.2 ? R : x < 0.5 ? R + (peak - R) * (1 - Math.cos(Math.PI * (x - 0.2) / 0.3)) / 2 : x < 0.8 ? P + (peak - P) * (1 + Math.cos(Math.PI * (x - 0.5) / 0.3)) / 2 : P;
    pts.push([x, y]);
  }
  plotLine(s, g, pts, col, 2.25);
}
function eqBox(s, x, y, w, key, o = {}) {
  box(s, x, y, w, o.h || 0.48, o.fill || C.white, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
  label(s, x + 0.1, y, w - 0.2, `**${o.text || EQ[key]}**`, { size: o.size || 12, h: o.h || 0.48, color: C.ink });
}
const NOAX = { xmin: 0, xmax: 1, xstep: 1, grid: false, fmt: () => '' };

// ======================= 1 COVER =======================
reg(D.coverSlide({
  bigTitle: 'Enthalpy changes and calorimetry', titleSize: 28,
  rows: [
    { icon: '§', text: `Specification ${DECK.specRange} • Module 3 Periodic table and energy • PAG 3` },
    { icon: 'B', text: 'Part B: average bond enthalpies and Hess’ law cycles' },
    { icon: '✓', text: 'Every equation is balanced and every calorimetry calculation is checked by the build script' },
  ],
  footer: 'OCR A Level Chemistry A (H432) • teacher deck • mark schemes and answers in the speaker notes',
  notes: 'OCR H432 3.2.1 Enthalpy changes, part A: (a) exothermic and endothermic changes; enthalpy profile diagrams; (b) activation energy; (c) standard conditions and states; ΔrH, ΔfH, ΔcH, ΔneutH; (d) determination of enthalpy changes from experimental results using q = mcΔT (PAG 3). Letters from memory: see SPEC_3_2_1_A.md.',
}), 'Title');

// ======================= 2 OBJECTIVES =======================
reg(D.objectivesSlide([
  { code: '3.2.1 (a)', text: 'Explain **exothermic** (ΔH −) and **endothermic** (ΔH +) changes.' },
  { code: '3.2.1 (a)', text: 'Draw and label **enthalpy profile diagrams**.' },
  { code: '3.2.1 (b)', text: 'Explain **activation energy** and show it on a profile.' },
  { code: '3.2.1 (c)', text: 'State **standard conditions** and **standard states**.' },
  { code: '3.2.1 (c)', text: 'Define **ΔrH⦵**, **ΔfH⦵**, **ΔcH⦵** and **ΔneutH⦵** and write their equations.' },
  { code: '3.2.1 (d)', text: 'Use **q = mcΔT** to calculate energy transferred.' },
  { code: '3.2.1 (d)', text: 'Calculate **ΔH** in kJ mol⁻¹ from experimental results, with the correct **sign**.' },
  { code: 'PAG 3', text: 'Evaluate calorimetry: **heat loss**, **cooling curves**, improvements.' },
], { subtitle: 'By the end of this deck, you will be able to:', notes: 'Spec 3.2.1 (a)–(d) and PAG 3, letters from memory.' }), 'Learning objectives');

// ======================= 3 WHERE THIS FITS =======================
reg(whereFits('3.2.1', [
  'Uses **moles** (2.1.3): ΔH is always **per mole**, so n is in every calculation.',
  'Part B (bond enthalpies, Hess’ law) builds directly on these **definitions**.',
  'Activation energy returns in **3.2.2 rates** (Boltzmann distribution, catalysts).',
  'Exam errors: wrong **sign**, **m** = mass of reactants instead of water, J not kJ.',
]), 'Where this fits');

// ======================= 4 RETRIEVAL =======================
reg(D.retrievalSlide([
  { from: '2.2.2 A • bonds', q: 'Is breaking a covalent bond **exothermic** or **endothermic**?' },
  { from: '2.1.3 • moles', q: 'How many moles in **0.920 g** of ethanol (Mᵣ 46.0)?' },
  { from: '2.1.3 • solutions', q: 'How many moles of HCl in **25.0 cm³** of **1.00 mol dm⁻³** HCl?' },
  { from: '2.1.4 • acids', q: 'Write the ionic equation for **neutralisation**.' },
  { from: 'GCSE • energy', q: 'What happens to the **temperature** of the surroundings in an exothermic reaction?' },
  { from: 'GCSE • combustion', q: 'Balance: **C₃H₈ + O₂ → CO₂ + H₂O**.' },
], { subtitle: 'Recall from 2.1.3, 2.1.4, 2.2.2 and GCSE • 6 minutes • no notes', notes: `ANSWERS\n1. Endothermic (energy is needed).\n2. 0.0200 mol.\n3. 0.0250 mol.\n4. H⁺(aq) + OH⁻(aq) → H₂O(l).\n5. It increases.\n6. ${EQ['cH C3H8'].replace(/\([a-z]+\)/g, '')}.` }), 'Retrieval starter');

// ======================= 5 EXOTHERMIC AND ENDOTHERMIC =======================
reg(D.contentSlide({
  title: 'Exothermic and Endothermic Changes',
  subtitle: 'Specification 3.2.1 (a)(i)',
  tag: '3.2.1 (a)', caption: 'energy flows between the chemical system and the surroundings',
  draw: (s, p) => {
    [['Exothermic', 'ΔH negative', 'FDECEC', 'E8A5A5', C.red, 'system → surroundings', 'temperature of surroundings **rises**', 'combustion, neutralisation, respiration', 0.75],
     ['Endothermic', 'ΔH positive', 'E3F2FD', '9EC5E8', C.blue, 'surroundings → system', 'temperature of surroundings **falls**', 'thermal decomposition, photosynthesis, dissolving NH₄NO₃', 3.6]].forEach(([h, sign, f, b, col, flow, temp, ex, x]) => {
      box(s, x, 1.5, 2.65, 4.15, f, b, { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
      label(s, x, 1.6, 2.65, `**${h}**`, { size: 14, h: 0.35, color: col });
      label(s, x, 1.95, 2.65, `**${sign}**`, { size: 12, h: 0.3, color: C.ink });
      box(s, x + 0.75, 2.45, 1.15, 0.8, C.white, col, { shape: SH.ROUNDED_RECTANGLE, r: 0.08 }); label(s, x + 0.75, 2.45, 1.15, 'system', { size: 10.5, h: 0.8 });
      if (h === 'Exothermic') [[-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => arrow(s, x + 1.33 + dx * 0.6, 2.85 + dy * 0.42, x + 1.33 + dx * 1.15, 2.85 + dy * 0.8, col, 1.75));
      else [[-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => arrow(s, x + 1.33 + dx * 1.15, 2.85 + dy * 0.8, x + 1.33 + dx * 0.6, 2.85 + dy * 0.42, col, 1.75));
      label(s, x + 0.12, 3.8, 2.41, `heat: ${flow}`, { size: 10.5, h: 0.3, color: col });
      label(s, x + 0.12, 4.15, 2.41, temp, { size: 10.5, h: 0.45 });
      label(s, x + 0.12, 4.65, 2.41, `e.g. ${ex}`, { size: 10, h: 0.85, color: C.grey });
    });
  },
  head: 'Key ideas',
  lines: [
    '**Enthalpy, H:** the heat energy stored in a chemical system. We measure the **change**, **ΔH**, in kJ mol⁻¹.',
    '**Exothermic:** heat is released to the surroundings; products have **less** enthalpy: **ΔH negative**.',
    '**Endothermic:** heat is taken in from the surroundings; products have **more** enthalpy: **ΔH positive**.',
    'Energy is **conserved**: what the system loses, the surroundings gain.',
  ],
  worked: { head: 'Worked example', q: 'Dissolving NH₄NO₃ in water makes the water colder. Give the sign of ΔH and explain.',
    steps: [['Observation', 'surroundings (water) cool down'], ['Flow', 'heat taken in by the system'], ['Answer', 'endothermic: ΔH is positive']], size: 11 },
  workedH: 1.75,
  qc: 'The combustion of methane has ΔH = −890 kJ mol⁻¹. Is it exothermic or endothermic?',
  notes: 'QUICK CHECK ANSWER: exothermic (negative ΔH).\nSpec 3.2.1 (a)(i): reactions accompanied by enthalpy changes that are exothermic (ΔH negative) or endothermic (ΔH positive).',
}), '3.2.1 (a) Exo and endo');

// ======================= 6 ENTHALPY PROFILES =======================
reg(D.contentSlide({
  title: 'Enthalpy Profile Diagrams',
  subtitle: 'Specification 3.2.1 (a)(ii)–(b)',
  tag: '3.2.1 (a)', caption: 'exothermic (left) and endothermic (right) profiles with activation energy',
  draw: (s, p) => {
    [[0.95, 'Exothermic', 0, -60, 40, C.red], [3.85, 'Endothermic', 0, 50, 90, C.blue]].forEach(([x, t, R, P, peak, col]) => {
      const g = { ...NOAX, x: x + 0.25, y: 1.85, w: 2.3, h: 2.8, ymin: -80, ymax: 110, ystep: 190, ylabel: 'enthalpy', xlabel: 'progress of reaction' };
      axes(s, g); profile(s, g, R, P, peak, col);
      label(s, g.x, 1.45, g.w, `**${t}**`, { size: 12, h: 0.3, color: col });
      label(s, g.x + 0.02, py(g, R) - 0.27, 0.9, 'reactants', { size: 9, h: 0.22, align: 'left' });
      label(s, g.x + g.w - 0.85, P < R ? py(g, P) + 0.05 : py(g, P) - 0.27, 0.85, 'products', { size: 9, h: 0.22, align: 'right' });
      // Ea arrow from reactant level to peak
      line(s, px(g, 0.05), py(g, R), px(g, 0.5), py(g, R), C.grey, 1, { dash: 'dash' });
      arrow(s, px(g, 0.5), py(g, R), px(g, 0.5), py(g, peak), C.green, 1.5); label(s, px(g, 0.5) - 0.33, py(g, (R + peak) / 2 - 5) - 0.12, 0.3, '**Eₐ**', { size: 10, h: 0.24, color: C.green, align: 'right' });
      // ΔH arrow from reactant to product level
      line(s, px(g, 0.6), py(g, R), px(g, 0.95), py(g, R), C.grey, 1, { dash: 'dash' });
      arrow(s, px(g, 0.88), py(g, R), px(g, 0.88), py(g, P), col, 1.75); label(s, px(g, 0.88) - 0.62, py(g, (R + P) / 2) - 0.12, 0.55, '**ΔH**', { size: 10, h: 0.24, color: col, align: 'right' });
    });
  },
  head: 'Key ideas',
  lines: [
    'An **enthalpy profile** shows the enthalpy of **reactants** and **products** and the route between them.',
    '**ΔH** arrow: from the **reactants** level to the **products** level (down = exothermic, up = endothermic).',
    '**Activation energy, Eₐ:** the **minimum energy** needed for a reaction to start (to break bonds). Arrow from **reactants** up to the **peak**.',
    'Label the axes: **enthalpy** (y) and **progress of reaction** (x).',
  ],
  worked: { head: 'Drawing marks', q: 'What earns the marks on a profile diagram?',
    steps: [['Levels', 'reactants and products in the correct order'], ['Arrows', 'ΔH from reactants to products; Eₐ from reactants to peak'], ['Answer', 'labelled axes and correct arrow directions']], size: 11 },
  workedH: 1.75,
  qc: 'On an exothermic profile, are the products above or below the reactants?',
  notes: 'QUICK CHECK ANSWER: below (they have less enthalpy).\nSpec 3.2.1 (a)(ii): enthalpy profile diagrams; (b) qualitative explanation of activation energy, including use of enthalpy profile diagrams. Curves are drawn from flat levels joined by cosine humps in the build script (illustrative).',
}), '3.2.1 (a)(b) Profiles');

// ======================= 7 READING A PROFILE =======================
reg(D.contentSlide({
  title: 'Reading Values from a Profile',
  subtitle: 'Specification 3.2.1 (a)–(b)',
  tag: '3.2.1 (b)', caption: `a profile with values: reactants ${PR.R}, products ${PR.P}, peak +${PR.peak} kJ mol⁻¹`,
  draw: (s, p) => {
    const g = { x: 1.7, y: 1.65, w: 4.3, h: 3.6, xmin: 0, xmax: 1, xstep: 1, ymin: -120, ymax: 120, ystep: 40, ylabel: 'enthalpy / kJ mol⁻¹', xlabel: 'progress of reaction', grid: true, fmt: () => '', yfmt: v => String(v) };
    axes(s, g); profile(s, g, PR.R, PR.P, PR.peak, C.red);
    arrow(s, px(g, 0.5), py(g, PR.R), px(g, 0.5), py(g, PR.peak), C.green, 1.5); label(s, px(g, 0.5) - 0.95, py(g, 30) - 0.12, 0.9, `**Eₐ = ${PR.peak - PR.R}**`, { size: 10, h: 0.24, color: C.green, align: 'right' });
    arrow(s, px(g, 0.88), py(g, PR.R), px(g, 0.88), py(g, PR.P), C.red, 1.75); label(s, px(g, 0.88) - 1.05, py(g, -46) - 0.12, 1.0, `**ΔH = ${PR.P}**`, { size: 10, h: 0.24, color: C.red, align: 'right' });
    line(s, px(g, 0.2), py(g, PR.R), px(g, 0.95), py(g, PR.R), C.grey, 1, { dash: 'dash' });
    line(s, px(g, 0.62), py(g, PR.P), px(g, 0.8), py(g, PR.P), C.grey, 1, { dash: 'dash' }); arrow(s, px(g, 0.62), py(g, PR.P), px(g, 0.62), py(g, PR.peak), C.blue, 1.25, { dash: 'dash' }); label(s, px(g, 0.62) - 1.45, py(g, -60) - 0.12, 1.4, `Eₐ(reverse) = ${PR.peak - PR.P}`, { size: 9.5, h: 0.24, color: C.blue, align: 'right' });
  },
  head: 'Key ideas',
  lines: [
    '**ΔH = H(products) − H(reactants)**.',
    '**Eₐ (forward) = H(peak) − H(reactants)**.',
    'The **reverse** reaction has the **opposite** ΔH and a **different** activation energy: Eₐ(reverse) = H(peak) − H(products).',
    'A reaction with a **large Eₐ** may be very slow, even if it is very exothermic.',
  ],
  worked: { head: 'Worked example', q: 'From the profile, find ΔH, Eₐ, and Eₐ for the reverse reaction.',
    steps: [['ΔH', `${PR.P} − ${PR.R} = ${PR.P} kJ mol⁻¹`], ['Eₐ', `${PR.peak} − ${PR.R} = +${PR.peak - PR.R} kJ mol⁻¹`], ['Reverse', `${PR.peak} − (${PR.P}) = +${PR.peak - PR.P} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'What is ΔH for the **reverse** reaction?',
  notes: `QUICK CHECK ANSWER: +${-PR.P} kJ mol⁻¹.\nSpec 3.2.1 (a)(ii) and (b). Values chosen for practice and checked in the build script (Eₐ ${PR.peak - PR.R}, ΔH ${PR.P}, Eₐ reverse ${PR.peak - PR.P}).`,
}), '3.2.1 (b) Reading profiles');

// ======================= 8 RECAP 1 =======================
const R1 = D.recapSlide(1, 'Specification 3.2.1 (a)–(b) • exo, endo and profiles', [
  { q: 'State what is meant by an **endothermic** reaction, including the sign of ΔH.', marks: 2, ms: 'Heat energy taken in from the surroundings (1); ΔH positive (1).' },
  { q: 'Define **activation energy**.', marks: 1, ms: 'The minimum energy needed for a reaction to occur / to start (1).' },
  { q: 'Sketch and label an enthalpy profile for an exothermic reaction.', marks: 3, ms: 'Products below reactants with labelled axes (1); ΔH arrow from reactants down to products (1); Eₐ arrow from reactants to the peak (1).' },
]);
reg(R1.s, 'Recap 1');

// ======================= 9 STANDARD CONDITIONS =======================
reg(D.contentSlide({
  title: 'Standard Conditions and Standard States',
  subtitle: 'Specification 3.2.1 (c)(i)',
  tag: '3.2.1 (c)', caption: 'the ⦵ symbol means standard conditions, with every substance in its standard state',
  draw: (s, p) => {
    [['Pressure', '100 kPa', '(1 bar)'], ['Temperature', '298 K', '(25 °C)'], ['Concentration', '1 mol dm⁻³', '(solutions)']].forEach(([h, v, n], i) => {
      const x = 0.85 + i * 1.8;
      box(s, x, 1.55, 1.65, 1.3, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
      label(s, x, 1.6, 1.65, `**${h}**`, { size: 11, h: 0.3, color: C.blue });
      label(s, x, 1.95, 1.65, `**${v}**`, { size: 15, h: 0.45, color: C.ink });
      label(s, x, 2.4, 1.65, n, { size: 10, h: 0.3, color: C.grey });
    });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    const rows = [['H₂O', 'liquid (l)'], ['O₂, H₂, N₂, Cl₂', 'gas (g)'], ['Br₂', 'liquid (l)'], ['C', 'solid (s), graphite'], ['Na, Mg, S, I₂', 'solid (s)']];
    s.addTable([[HDR('Substance'), HDR('Standard state (298 K, 100 kPa)')], ...rows.map((r, i) => r.map((c2, j) => ({ text: c2, options: { bold: j === 0, align: 'center', fill: { color: i % 2 ? C.white : C.cardBlue } } })))],
      { x: 0.75, y: 3.15, w: 5.5, colW: [2.2, 3.3], rowH: 0.38, fontFace: 'Calibri', fontSize: 11.5, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    '**Standard conditions:** **100 kPa** and a stated temperature, usually **298 K**; solutions at **1 mol dm⁻³**.',
    '**Standard state:** the physical state of a substance under standard conditions.',
    '**ΔH⦵** (or ΔH⦵₂₉₈) is the enthalpy change measured under standard conditions, with everything in its **standard state**.',
    'Water is a **liquid** in its standard state: combustion equations show **H₂O(l)**.',
  ],
  worked: { head: 'Exam technique', q: 'Why is ΔcH⦵ for hydrogen quoted with H₂O(l), not H₂O(g)?',
    steps: [['Standard state', 'water at 298 K and 100 kPa is liquid'], ['Effect', 'condensing releases extra energy'], ['Answer', 'standard values use the standard state, H₂O(l)']], size: 11 },
  workedH: 1.75,
  qc: 'Give the standard state of bromine and of iodine.',
  notes: 'QUICK CHECK ANSWER: bromine liquid; iodine solid.\nSpec 3.2.1 (c)(i): standard conditions and standard states (physical states under standard conditions). OCR uses 100 kPa and 298 K; check the OCR data sheet for the exact wording.',
}), '3.2.1 (c) Standard conditions');

// ======================= 10 ΔrH AND ΔfH =======================
reg(D.contentSlide({
  title: 'Enthalpy of Reaction and Formation',
  subtitle: 'Specification 3.2.1 (c)(ii)',
  tag: '3.2.1 (c)', caption: 'formation equations: elements in their standard states → 1 mole of compound',
  draw: (s, p) => {
    label(s, 0.85, 1.5, 5.3, '**ΔfH⦵ of methane**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 1.8, 5.3, 'fH CH4', { size: 13 });
    label(s, 0.85, 2.45, 5.3, '**ΔfH⦵ of water**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 2.75, 5.3, 'fH H2O', { size: 13 });
    label(s, 0.85, 3.4, 5.3, '**ΔfH⦵ of sodium chloride**', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 3.7, 5.3, 'fH NaCl', { size: 13 });
    box(s, 0.75, 4.45, 5.5, 1.2, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.9, 4.45, 5.2, 'Fractions are allowed (½O₂) because the product must be **exactly 1 mole**. ΔfH⦵ of an **element** in its standard state is **zero**.', { size: 11, h: 1.2, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    '**ΔrH⦵ (reaction):** the enthalpy change for a reaction in the **molar quantities shown** in the equation, under standard conditions.',
    '**ΔfH⦵ (formation):** the enthalpy change when **1 mole** of a compound is formed from its **elements** in their **standard states**, under standard conditions.',
    'Elements in their standard states have **ΔfH⦵ = 0** (e.g. O₂(g), C(s, graphite)).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for ΔfH⦵ of ethanol, C₂H₅OH(l).',
    steps: [['Elements', 'C(s), H₂(g), O₂(g)'], ['1 mole', 'balance to one C₂H₅OH'], ['Answer', EQ['fH C2H5OH']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Why is "2H₂(g) + O₂(g) → 2H₂O(l)" **not** the formation equation for water?',
  notes: `QUICK CHECK ANSWER: it forms 2 moles of water; ΔfH⦵ is for exactly 1 mole (use ½O₂).\nSpec 3.2.1 (c)(ii): ΔrH, ΔfH. Equations balanced in the build script (fractional coefficients checked as 0.5 and shown as ½).`,
}), '3.2.1 (c) Reaction and formation');

// ======================= 11 ΔcH AND ΔneutH =======================
reg(D.contentSlide({
  title: 'Enthalpy of Combustion and Neutralisation',
  subtitle: 'Specification 3.2.1 (c)(ii)',
  tag: '3.2.1 (c)', caption: 'combustion: 1 mole of fuel; neutralisation: 1 mole of water',
  draw: (s, p) => {
    label(s, 0.85, 1.5, 5.3, '**ΔcH⦵ of methane** = −890 kJ mol⁻¹', { size: 11, h: 0.28, align: 'left', color: C.red });
    eqBox(s, 0.85, 1.8, 5.3, 'cH CH4', { size: 12.5 });
    label(s, 0.85, 2.45, 5.3, '**ΔcH⦵ of methanol** (fractions allowed)', { size: 11, h: 0.28, align: 'left', color: C.red });
    eqBox(s, 0.85, 2.75, 5.3, 'cH CH3OH', { size: 12.5 });
    label(s, 0.85, 3.4, 5.3, '**ΔneutH⦵** ≈ −57 kJ mol⁻¹', { size: 11, h: 0.28, align: 'left', color: C.blue });
    eqBox(s, 0.85, 3.7, 5.3, 'neut', { size: 12.5 });
    eqBox(s, 0.85, 4.25, 5.3, 'neut H2SO4', { size: 11.5, fill: C.cream });
    label(s, 0.85, 4.8, 5.3, 'for H₂SO₄: ½ mole of acid gives 1 mole of water', { size: 10, h: 0.26, color: C.grey });
  },
  head: 'Key ideas',
  lines: [
    '**ΔcH⦵ (combustion):** the enthalpy change when **1 mole** of a substance reacts **completely** with **oxygen**, under standard conditions. Always **exothermic**.',
    '**ΔneutH⦵ (neutralisation):** the enthalpy change when an acid and a base react to form **1 mole of water**, under standard conditions.',
    'Strong acid + strong base: ΔneutH ≈ **−57 kJ mol⁻¹** every time (same reaction: H⁺ + OH⁻).',
  ],
  worked: { head: 'Worked example', q: 'Write the equation for ΔcH⦵ of ethanol.',
    steps: [['Products', 'CO₂(g) and H₂O(l)'], ['1 mole', 'one C₂H₅OH, then balance O₂'], ['Answer', EQ['cH C2H5OH']]], size: 10.5 },
  workedH: 1.75,
  qc: 'Which standard enthalpy changes have the **same** equation for hydrogen: ΔfH⦵(H₂O) and ΔcH⦵(H₂)?',
  notes: `QUICK CHECK ANSWER: yes, both are ${EQ['cH H2']}, so ΔfH⦵(H₂O(l)) = ΔcH⦵(H₂(g)).\nSpec 3.2.1 (c)(ii): ΔcH, ΔneutH. ΔcH⦵(CH₄) −890 and ΔneutH⦵ ≈ −57 kJ mol⁻¹ are data-book values. Equations balanced in the build script.`,
}), '3.2.1 (c) Combustion and neutralisation');

// ======================= 12 PRACTICE: DEFINITION EQUATIONS =======================
{
  const s = D.contentHeader('Practice: Writing Definition Equations', 'Specification 3.2.1 (c) • 1 mole of the right thing, standard states, state symbols', { tag: '3.2.1 (c)' });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', 'Write the equations for ΔfH⦵ and ΔcH⦵ of propane, C₃H₈(g).',
    [['ΔfH⦵', '1 mol C₃H₈ from C(s) and H₂(g)'], ['Equation', EQ['fH C3H8']], ['ΔcH⦵', '1 mol C₃H₈ burned in O₂'], ['Equation', EQ['cH C3H8']], ['Check', 'water as H₂O(l); carbon as C(s)']], { size: 13 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Write the equation for ΔfH⦵ of carbon dioxide.',
    '**2** Write the equation for ΔcH⦵ of propan-1-ol, C₃H₇OH(l).',
    '**3** Write an equation for ΔneutH⦵ for HCl(aq) with NaOH(aq).',
    '**4** Explain why ΔfH⦵(CO₂) and ΔcH⦵(C) have the same value.',
  ], { size: 14.5, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'Why is ΔfH⦵ of O₂(g) equal to **zero**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) ${EQ['fH CO2']}. 2) ${EQ['cH C3H7OH']}. 3) ${EQ['neut HCl']}. 4) Both are C(s) + O₂(g) → CO₂(g): the same reaction.\nQUICK CHECK: it is an element in its standard state; nothing is formed.\nEquations balanced in the build script.`);
  reg(s, 'Practice: definitions');
}

// ======================= 13 RECAP 2 =======================
const R2 = D.recapSlide(2, 'Specification 3.2.1 (c) • standard enthalpy changes', [
  { q: 'State the standard conditions of pressure and temperature.', marks: 1, ms: '100 kPa and 298 K (1).' },
  { q: 'Define **standard enthalpy change of formation**.', marks: 3, ms: 'Enthalpy change when 1 mole of a compound is formed (1); from its elements in their standard states (1); under standard conditions (1).' },
  { q: 'Write the equation for the standard enthalpy change of combustion of methanol, CH₃OH(l).', marks: 2, ms: `Correct species and state symbols (1); balanced for 1 mole of CH₃OH: ${EQ['cH CH3OH']} (1).` },
]);
reg(R2.s, 'Recap 2');

// ======================= 14 CALORIMETRY q = mcΔT =======================
reg(D.contentSlide({
  title: 'Calorimetry: q = mcΔT',
  subtitle: 'Specification 3.2.1 (d)',
  tag: '3.2.1 (d)', pag: 3, caption: 'reactions in solution: polystyrene cup calorimeter',
  draw: (s, p) => {
    // cup
    s.addShape(SH.TRAPEZOID || SH.ROUNDED_RECTANGLE, { x: 1.2, y: 2.2, w: 1.8, h: 2.3, fill: { color: 'FAFAFA' }, line: { color: C.ink, width: 1.5 }, flipV: true });
    box(s, 1.35, 3.2, 1.5, 1.2, 'DCEBF7', null);
    box(s, 1.1, 2.05, 2.0, 0.18, 'E0E0E0', C.ink, { lw: 1 });
    box(s, 1.98, 1.35, 0.1, 2.9, C.white, C.ink, { lw: 1 }); box(s, 2.0, 3.4, 0.06, 0.85, C.red, null);
    s.addShape(SH.OVAL, { x: 1.94, y: 4.15, w: 0.18, h: 0.18, fill: { color: C.red }, line: { color: C.ink, width: 1 } });
    label(s, 2.2, 1.4, 1.5, 'thermometer', { size: 10, h: 0.26, align: 'left' });
    label(s, 3.15, 2.0, 1.2, 'lid', { size: 10, h: 0.26, align: 'left' });
    label(s, 3.15, 3.5, 1.9, 'polystyrene cup\n(insulator)', { size: 10, h: 0.5, align: 'left' });
    box(s, 3.95, 1.55, 2.25, 1.45, C.cardBlue, C.line, { shape: SH.ROUNDED_RECTANGLE, r: 0.06 });
    label(s, 3.95, 1.6, 2.25, '**q = mcΔT**', { size: 16, h: 0.45, color: C.ink });
    label(s, 4.05, 2.05, 2.1, 'q in J; m in g; c = 4.18 J g⁻¹ K⁻¹; ΔT in K', { size: 9.5, h: 0.8, color: C.grey });
    box(s, 0.75, 4.75, 5.5, 0.9, C.cream, 'F1D9A8', { shape: SH.ROUNDED_RECTANGLE, r: 0.05 });
    label(s, 0.85, 4.75, 5.3, '**ΔH = −q ÷ n** (in kJ mol⁻¹): **negative** if the temperature **rises**.', { size: 12, h: 0.9 });
  },
  head: 'Key ideas',
  lines: [
    '**q** = energy transferred to (or from) the surroundings, in **J**.',
    '**m** = mass of the **water or solution** being heated (1 cm³ of solution ≈ 1 g), **not** the mass of solid reactant.',
    '**c** = specific heat capacity (4.18 J g⁻¹ K⁻¹ for water); **ΔT** = temperature change (same in K and °C).',
    'Then: **convert J → kJ**, find **n** (mol of the limiting reactant or water), and **ΔH = −q/n**.',
  ],
  worked: { head: 'Common mistakes', q: 'What are the three most common errors in calorimetry calculations?',
    steps: [['Mass', 'using the mass of reactant instead of the water/solution'], ['Units', 'forgetting to divide J by 1000'], ['Sign', 'missing the minus for an exothermic reaction']], size: 11 },
  workedH: 1.75,
  qc: '50.0 cm³ of solution rises by 4.0 K. Calculate q.',
  notes: `QUICK CHECK ANSWER: q = 50.0 × 4.18 × 4.0 = ${50 * CW * 4.0} J (0.836 kJ).\nSpec 3.2.1 (d)(i): determination of enthalpy changes from experimental results, including q = mcΔT. PAG 3: enthalpy determination. c(water) = 4.18 J g⁻¹ K⁻¹ (OCR data sheet). Calorimeter drawing is a sketch.`,
}), '3.2.1 (d) q = mcΔT');
calc('QC q', 50 * CW * 4.0, 836);

// ======================= 15 COMBUSTION CALORIMETRY =======================
reg(D.contentSlide({
  title: 'Enthalpy of Combustion from Experiment',
  subtitle: 'Specification 3.2.1 (d)',
  tag: '3.2.1 (d)', pag: 3, caption: 'a spirit burner heats water in a copper can; weigh the burner before and after',
  draw: (s, p) => {
    // clamp & can
    line(s, 1.0, 1.45, 1.0, 5.4, C.grey, 3); line(s, 1.0, 1.75, 2.0, 1.75, C.grey, 3);
    box(s, 1.7, 1.75, 1.6, 1.4, 'E0A060', '8D5A2B', { lw: 1.5 }); box(s, 1.78, 2.15, 1.44, 0.95, 'DCEBF7', null);
    box(s, 2.45, 1.3, 0.1, 1.6, C.white, C.ink, { lw: 1 }); box(s, 2.47, 2.4, 0.06, 0.5, C.red, null);
    label(s, 3.4, 1.85, 2.5, 'copper can + 100 g water', { size: 10, h: 0.26, align: 'left' });
    s.addShape(SH.OVAL, { x: 2.3, y: 3.35, w: 0.4, h: 0.65, fill: { color: 'F5A742' }, line: { color: 'E57C1F', width: 1 } });
    s.addShape(SH.OVAL, { x: 2.4, y: 3.55, w: 0.2, h: 0.4, fill: { color: '5B7FD1' }, line: { color: '5B7FD1', width: 0.5 } });
    box(s, 2.1, 4.0, 0.8, 0.9, 'DCEBF7', C.ink, { shape: SH.ROUNDED_RECTANGLE, r: 0.1, lw: 1.25 });
    label(s, 3.4, 4.2, 2.5, 'spirit burner (ethanol)', { size: 10, h: 0.26, align: 'left' });
    const HDR = t => ({ text: t, options: { bold: true, color: C.white, fill: { color: C.ink } } });
    s.addTable([[HDR('Mass of water'), HDR('ΔT'), HDR('Ethanol burned')], [{ text: '100 g', options: { align: 'center' } }, { text: '20.0 K', options: { align: 'center' } }, { text: '0.920 g', options: { align: 'center' } }]],
      { x: 0.75, y: 5.05, w: 5.5, colW: [1.9, 1.6, 2.0], rowH: 0.3, fontFace: 'Calibri', fontSize: 11, color: C.text, valign: 'middle', border: { type: 'solid', color: C.line, pt: 0.75 } });
  },
  head: 'Key ideas',
  lines: [
    'Measure: mass of **water**, **ΔT**, and **mass of fuel burned** (weigh the burner before and after).',
    'q = mcΔT uses the **water**; n uses the **fuel**.',
    `Result: about **${p3(sbH)} kJ mol⁻¹**, much less exothermic than the data-book value (−1367).`,
    'Why: **heat loss** to the surroundings, **incomplete combustion**, evaporation of fuel, heat absorbed by the can.',
  ],
  worked: { head: 'Worked example', q: 'Calculate ΔcH of ethanol from the results in the table.',
    steps: [['q', `100 × 4.18 × 20.0 = ${sbq} J = ${sbq / 1000} kJ`], ['n', `0.920 ÷ 46.0 = ${p3(sbn)} mol`], ['ΔcH', `−${sbq / 1000} ÷ ${p3(sbn)} = ${p3(sbH)} kJ mol⁻¹`]], size: 11 },
  workedH: 1.75,
  qc: 'Suggest one improvement to reduce heat loss in this experiment.',
  notes: `QUICK CHECK ANSWER: use a draught shield / lid on the can / insulate the can / put the flame closer to the can.\nSpec 3.2.1 (d)(ii) and PAG 3. Calculation asserted in the build script: q ${sbq} J, n ${p3(sbn)} mol, ΔcH ${p3(sbH)} kJ mol⁻¹ (data book ΔcH⦵(C₂H₅OH) −1367 kJ mol⁻¹).`,
}), '3.2.1 (d) Combustion experiment');

// ======================= 16 PRACTICE: CALORIMETRY =======================
{
  const s = D.contentHeader('Practice: Calorimetry Calculations', 'Specification 3.2.1 (d) • PAG 3 • q = mcΔT → kJ → n → ΔH with sign', { tag: '3.2.1 (d)', pag: 3 });
  D.workedSteps(s, 0.45, 1.3, 6.1, 4.95, 'My turn', '25.0 cm³ of 1.00 mol dm⁻³ HCl is mixed with 25.0 cm³ of 1.00 mol dm⁻³ NaOH. The temperature rises by 6.8 K. Calculate ΔneutH.',
    [['m', '25.0 + 25.0 = 50.0 g of solution'], ['q', `50.0 × 4.18 × 6.8 = ${nq.toFixed(1)} J`], ['n(H₂O)', '0.0250 × 1.00 = 0.0250 mol'], ['ΔH', `−${(nq / 1000).toFixed(4)} ÷ 0.0250`], ['Answer', `${p3(nH)} kJ mol⁻¹`]], { size: 12.5 });
  D.card(s, 6.8, 1.3, 6.08, 4.95, 'Your turn', [
    '**1** Excess zinc is added to 50.0 cm³ of 0.200 mol dm⁻³ CuSO₄. ΔT = +10.2 K. Calculate ΔrH.',
    '**2** 2.00 g of NH₄NO₃ dissolves in 50.0 g of water. The temperature falls by 3.1 K. Calculate ΔH of solution.',
    '**3** Burning 0.600 g of propan-1-ol heats 150 g of water by 22.0 K. Calculate ΔcH.',
    '**4** Give two reasons why the answer to 3 is less negative than the data value (−2021).',
  ], { size: 14, fill: C.cream, border: 'F1D9A8' });
  D.quickCheck(s, 'In question 2, why is ΔH **positive**?');
  D.notes(s, `YOUR TURN ANSWERS: 1) q = 50.0 × 4.18 × 10.2 = ${y1q.toFixed(1)} J; n(CuSO₄) = 0.0100 mol; ΔH = ${p3(y1H)} kJ mol⁻¹ (${EQ['Zn Cu']}). 2) q = ${y2q.toFixed(1)} J; n = 2.00 ÷ 80.0 = 0.0250 mol; ΔH = +${p3(y2H)} kJ mol⁻¹. 3) q = ${y3q} J; n = 0.0100 mol; ΔcH = ${p3(y3H)} kJ mol⁻¹. 4) Heat loss to surroundings; incomplete combustion; evaporation of the alcohol; heat absorbed by the container.\nQUICK CHECK: the temperature fell, so energy was taken in: endothermic.\nAll values asserted in the build script.`);
  reg(s, 'Practice: calorimetry');
}

// ======================= 17 COOLING CURVES =======================
reg(D.contentSlide({
  title: 'Improving Accuracy: Cooling Curves',
  subtitle: 'Specification 3.2.1 (d) • PAG 3',
  tag: 'PAG 3', pag: 3, caption: `reactants mixed at 4 minutes; extrapolating the cooling line back gives ΔT = ${(Tmax - 21.0).toFixed(1)} K`,
  draw: (s, p) => {
    const g = { x: 1.55, y: 1.6, w: 4.5, h: 3.4, xmin: 0, xmax: 10, xstep: 1, ymin: 20, ymax: 29, ystep: 1, xlabel: 'time / min', ylabel: 'temperature / °C', grid: true };
    axes(s, g);
    points(s, g, PRE, C.blue); plotLine(s, g, PRE, C.blue, 1.5);
    points(s, g, POST, C.red); plotLine(s, g, [[4, Tmax], [10, POST[5][1]]], C.red, 1.5, { dash: 'dash' });
    line(s, px(g, 4), py(g, 21.0), px(g, 4), py(g, Tmax), C.green, 2);
    label(s, px(g, 4) - 1.05, py(g, 24.3) - 0.12, 1.0, `**ΔT = ${(Tmax - 21.0).toFixed(1)} K**`, { size: 10, h: 0.24, color: C.green, align: 'right' });
    label(s, px(g, 4) + 0.08, py(g, Tmax) - 0.3, 1.2, `${Tmax} °C`, { size: 9.5, h: 0.22, color: C.red, align: 'left' });
  },
  head: 'Key ideas',
  lines: [
    'Heat is lost to the surroundings **while** the reaction happens, so the highest reading is **too low**.',
    'Take readings **before** mixing and for several minutes **after**.',
    'Draw a line through the **cooling** points and **extrapolate back** to the time of mixing.',
    'ΔT = extrapolated temperature − starting temperature: this **corrects for heat loss**.',
  ],
  worked: { head: 'Worked example', q: 'Find ΔT from the cooling curve.',
    steps: [['Start', '21.0 °C (steady before mixing)'], ['Extrapolate', `cooling line back to 4 min: ${Tmax} °C`], ['Answer', `ΔT = ${Tmax} − 21.0 = ${(Tmax - 21.0).toFixed(1)} K`]], size: 11 },
  workedH: 1.75,
  qc: 'Why not just use the highest temperature recorded (27.4 °C)?',
  notes: `QUICK CHECK ANSWER: heat was already being lost before the reading was taken; the highest reading underestimates ΔT (6.4 K instead of ${(Tmax - 21.0).toFixed(1)} K).\nPAG 3 / spec 3.2.1 (d). Data: steady 21.0 °C (0–3 min); after mixing ${POST.map(r => r[1]).join(', ')} °C (5–10 min). Linear cooling (−0.30 °C per min) and the extrapolation are asserted in the build script.`,
}), 'PAG 3 Cooling curves');

// ======================= 18 RECAP 3 =======================
const R3 = D.recapSlide(3, 'Specification 3.2.1 (d) • calorimetry', [
  { q: `0.920 g of ethanol (Mᵣ 46.0) heats 100 g of water by 20.0 K. Calculate ΔcH of ethanol in kJ mol⁻¹.`, marks: 3, ms: `q = ${sbq} J (1); n = 0.0200 mol (1); ΔcH = ${p3(sbH)} kJ mol⁻¹ (1, sign needed).` },
  { q: 'Give two reasons why experimental values of ΔcH are less exothermic than data-book values.', marks: 2, ms: 'Any two: heat loss to surroundings; incomplete combustion; evaporation of fuel; heat absorbed by the container (1 each).' },
  { q: 'State why the mass in q = mcΔT is the mass of water, not of the fuel.', marks: 1, ms: 'The water is what is heated / absorbs the energy (1).' },
]);
reg(R3.s, 'Recap 3');

// ======================= 19 KEY WORDS =======================
reg(D.keyWords([
  ['Enthalpy change, ΔH', 'Heat change at constant pressure (kJ mol⁻¹).'],
  ['Exothermic', 'Heat released; ΔH negative.'],
  ['Endothermic', 'Heat absorbed; ΔH positive.'],
  ['Enthalpy profile', 'Diagram of enthalpy against progress.'],
  ['Activation energy', 'Minimum energy needed for a reaction.'],
  ['Standard conditions', '100 kPa, 298 K, 1 mol dm⁻³.'],
  ['Standard state', 'Physical state under standard conditions.'],
  ['ΔrH⦵', 'Molar quantities as in the equation.'],
  ['ΔfH⦵', '1 mol compound from elements.'],
  ['ΔcH⦵', '1 mol burned completely in O₂.'],
  ['ΔneutH⦵', 'Forming 1 mol of water.'],
  ['q = mcΔT', 'Energy transferred (J).'],
  ['Specific heat capacity', 'Water: 4.18 J g⁻¹ K⁻¹.'],
  ['Calorimeter', 'Insulated vessel for measuring ΔT.'],
  ['Heat loss', 'Main source of error: ΔH too small.'],
  ['Cooling curve', 'Extrapolate back to correct ΔT.'],
], { notes: 'Cover-and-recall. Definitions need three parts: amount (1 mol of …), what reacts or forms, standard conditions / states.' }), 'Summary: key words');

// ======================= 20 FULL QUESTION =======================
reg(D.fullQuestion('A student burns methanol, CH₃OH(l), in a spirit burner to heat 200 g of water. 0.640 g of methanol burns and the temperature rises by 14.6 K.', [
  { l: 'a', q: 'Define **standard enthalpy change of combustion**.', marks: 2, ms: 'Enthalpy change when 1 mole of a substance reacts completely with oxygen (1); under standard conditions with all substances in standard states (1).' },
  { l: 'b', q: 'Write the equation, with state symbols, for ΔcH⦵ of methanol.', marks: 2, ms: `Correct formulae and states (1); balanced for 1 mole: ${EQ['cH CH3OH']} (1).` },
  { l: 'c', q: 'Calculate the energy transferred to the water, q.', marks: 1, ms: `q = 200 × 4.18 × 14.6 = ${fq.toFixed(1)} J (1).` },
  { l: 'd', q: 'Calculate ΔcH of methanol in kJ mol⁻¹ (Mᵣ 32.0).', marks: 3, ms: `n = 0.640 ÷ 32.0 = 0.0200 mol (1); ${(fq / 1000).toFixed(4)} ÷ 0.0200 (1); ΔcH = ${p3(fH)} kJ mol⁻¹, sign needed (1).` },
  { l: 'e', q: 'The data-book value is −726 kJ mol⁻¹. Give two reasons for the difference.', marks: 2, ms: 'Heat loss to surroundings (1); incomplete combustion / evaporation of methanol / heat absorbed by container (1).' },
  { l: 'f', q: 'Sketch a labelled enthalpy profile for this combustion, showing ΔH and Eₐ.', marks: 3, ms: 'Products below reactants, labelled (1); ΔH arrow reactants → products, downwards (1); Eₐ from reactants to peak (1).' },
], 13, { subtitle: 'Specification 3.2.1 (a)–(d) • answer every part • 13 marks • about 16 minutes' }), 'Full question');

// ======================= 21–22 HOMEWORK =======================
const HW = [
  { n: '1', q: 'Write the equation for ΔfH⦵ of propane, C₃H₈(g), and explain why ΔfH⦵ of H₂(g) is zero.', marks: 2, ms: `${EQ['fH C3H8']} (1); H₂(g) is an element in its standard state (1).` },
  { n: '2', q: '50.0 cm³ of 2.00 mol dm⁻³ HCl reacts with 50.0 cm³ of 2.00 mol dm⁻³ NaOH. ΔT = 13.4 K. Calculate ΔneutH.', marks: 3, ms: `q = 100 × 4.18 × 13.4 = ${hq.toFixed(1)} J (1); n(H₂O) = 0.100 mol (1); ΔH = ${p3(hH)} kJ mol⁻¹ (1).` },
  { n: '3', q: `A profile has reactants at 0, products at ${HP.P} and the peak at +${HP.peak} kJ mol⁻¹. Give ΔH, Eₐ, and Eₐ for the reverse reaction.`, marks: 3, ms: `ΔH = ${HP.P} kJ mol⁻¹ (1); Eₐ = +${HP.peak - HP.R} (1); reverse Eₐ = +${HP.peak - HP.P} kJ mol⁻¹ (1).` },
  { n: '4', q: 'Explain how a cooling curve gives a more accurate ΔT in a solution calorimetry experiment.', marks: 3, ms: 'Readings taken before and after mixing (1); cooling line extrapolated back to the time of mixing (1); corrects for heat lost while reacting (1).' },
  { n: '5', q: '**Extended response.** Plan an experiment to find ΔcH of a liquid fuel. Include measurements, the calculation and how to improve accuracy.', marks: 6, levels: true, h: 2.6, ms: levelsHW() },
];
function levelsHW() {
  return D.levels6([
    'Measure a known mass/volume of water into a copper can; record its starting temperature.',
    'Weigh the spirit burner with fuel; light it, heat the water and stir; record the highest temperature.',
    'Reweigh the burner to find the mass of fuel burned.',
    'q = mcΔT (m = mass of water, c = 4.18 J g⁻¹ K⁻¹); n = mass ÷ Mᵣ; ΔcH = −q ÷ n in kJ mol⁻¹.',
    'Errors: heat loss, incomplete combustion, evaporation of fuel, heat absorbed by can.',
    'Improvements: draught shield, lid, insulation, flame close to can, repeat and average.',
  ], 'Level 3 answers give a full method AND the complete calculation with sign and units AND explained improvements.');
}
D.homework('Answer every question. Show the sign and units of every ΔH.', HW, 17);
SLIDES.push(`${D.slideNo - 1}. Homework divider`);
SLIDES.push(`${D.slideNo}. Homework`);

// ======================= checks & save =======================
[R1, R2, R3].forEach((r, i) => console.log(`recap ${i + 1}: ${r.total} marks`));
[R1, R2, R3].forEach(r => assert.strictEqual(r.total, 6));
assert(D.slideNo >= 18 && D.slideNo <= 30, 'slide count ' + D.slideNo);
D.save(path.join(__dirname, 'OCR_H432_3.2.1_A_EnthalpyCalorimetry.pptx')).then(() => { console.log(SLIDES.join('\n')); });
