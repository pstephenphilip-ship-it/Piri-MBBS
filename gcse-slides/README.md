# GCSE science slide decks: build files

This folder holds the scripts and briefs used to build the GCSE science PowerPoint decks. It is not part of the website.

## What's here

- `briefs/`: the build briefs for the OCR J260 biology, chemistry and physics decks and the Edexcel 1PH0 physics decks. They were recovered from the conversation history after the build container was reset on 25 Oct 2026.
- `aqa-merge/jobs_chem.py`: the job list that merged the AQA separate-chemistry add-ons into the Higher chemistry decks. `merge.js` itself was lost in the reset.

## Lost in the reset

The build scripts (`build_*.js`) for the decks below were lost. The finished `.pptx` decks are held by the teacher.

- AQA Trilogy Foundation and Higher
- AQA separate-science add-ons
- OCR 21C B1–B3, C1–C3, P1–P4
- Edexcel 1PH0 Topics 11–14

From now on, every new build script, spec note and finished deck is saved here.

## Build

    cd gcse-slides && npm install pptxgenjs@3.12.0
    NODE_PATH=node_modules node <build script>

## AQA GCSE Biology 8461 (new format)

`aqa-biology/` holds the two-hour lesson decks for AQA GCSE Biology (8461, separate science), built in the same phone-safe style as the maths decks (Arial, plain shapes, a PDF with every deck). They reuse `aqa-maths/maths_lesson.js`; the deck's `DECK.kicker`, `DECK.footer` and `DECK.palette` set the science branding.

## AQA GCSE Chemistry 8462 (separate science)

`aqa-chemistry/` holds the two-hour lesson decks for AQA GCSE Chemistry (8462), in the same style as the Biology decks (Arial, plain shapes, a PDF with every deck, Higher content tagged in red). They reuse `aqa-maths/maths_lesson.js`. `aqa-chemistry/chem_common.js` sets the purple Chemistry branding and adds a formula parser, so every formula's atom count and every balanced equation is checked when a deck is built.

`aqa-chemistry/separate/` holds the Section-style (house style: Georgia titles, lilac header band, orange and red exam-question tabs) separate-science decks. `Section_4_7_OrganicChemistry_Higher.pptx` (54 slides) covers all of 4.7 at Higher tier with grade 7–9 stretch. Build it with `NODE_PATH=node_modules node aqa-chemistry/separate/build_4_7.js`; it uses `aqa_sep_template.js` (an AQA-branded copy of `edexcel-chemistry/edx_chem_template.js`) and asserts every equation and number.

Build and render one deck with `aqa-chemistry/render_<lesson>.sh`; `render_template.sh` is the starting point for a new lesson. Write `^{...}` in slide text for a true superscript (e.g. `10^{−10}`), because the font has no superscript zero.

| Lesson | Deck |
|---|---|
| 4.1 A | Atoms, elements, compounds, equations, mixtures and separation |
| 4.1 B | Atomic model history, subatomic particles, isotopes, relative atomic mass, electronic structure |
| 4.1 C | The periodic table, metals and non-metals, groups 0, 1 and 7, transition metals |
| 4.2 A | Ionic, covalent and metallic bonding, dot-and-cross diagrams, ionic formulae |
| 4.2 B | States of matter, predicting states, properties of ionic, molecular, polymer, giant covalent and metallic substances, alloys |
| 4.2 C | Diamond, graphite, graphene, fullerenes, nanoparticles, surface area to volume ratio |
| 4.3 A | Conservation of mass, relative formula mass, mass changes with gases, uncertainty |
| 4.3 B | (HT) Moles, Avogadro constant, reacting masses, balancing from masses, limiting reactants |
| 4.3 C | Concentration (g/dm³), percentage yield, atom economy, (HT) titration calculations and gas volumes |
| 4.4 A | Metal oxides, reactivity series, displacement, extraction with carbon, (HT) ionic and half equations |
| 4.4 B | Reactions of acids, salts, RP1 soluble salt, pH, neutralisation, RP2 titration, (HT) strong and weak acids |
| 4.4 C | Electrolysis of molten and aqueous compounds, aluminium extraction, RP3, (HT) electrode half equations |
| 4.5 A | Exothermic and endothermic reactions, RP4 temperature changes, reaction profiles, (HT) bond energies |
| 4.5 B | Chemical cells and batteries, hydrogen fuel cells, (HT) fuel cell half equations |
| 4.6 A | Measuring rates, mean rate, rate graphs, (HT) tangents and mol/s, factors, RP5 |
| 4.6 B | Collision theory, concentration, pressure, surface area, temperature, catalysts |
| 4.6 C | Reversible reactions, energy changes, dynamic equilibrium, (HT) Le Chatelier |
| 4.7 A | Crude oil, alkanes, fractional distillation, properties, combustion, cracking, bromine water test |
| 4.7 B | Alkenes and addition reactions, alcohols and fermentation, carboxylic acids, (HT) weak acids, esters |
| 4.7 C | Addition polymers, (HT) condensation polymers and amino acids, DNA and natural polymers |
| 4.8 A | Pure substances, formulations, chromatography and Rf (RP6), gas tests |
| 4.8 B | Flame tests, hydroxide precipitates, carbonate/halide/sulfate tests (RP7), instrumental methods |
| 4.9 | The atmosphere: evolution, greenhouse effect, climate change, carbon footprint, pollutants |
| 4.10 A | Sustainability, potable water, RP8, waste water, (HT) phytomining and bioleaching, LCA, recycling |
| 4.10 B | Corrosion, alloys, ceramics, polymers, composites, Haber process (HT conditions), NPK fertilisers |

## OCR A Level Chemistry A (H432)

`ocr-alevel-chemistry/` holds the A Level decks, one per specification section, in the teacher's house style. The template `ocr_alevel_template.js` is a rebranded copy of the Edexcel chemistry template. `alevel_common.js` adds the OCR Data Sheet Ar values, a formula parser for charges and hydrates, an equation checker (atoms, charge, state symbols) and drawing helpers such as mass spectra. The deck plan is in `briefs/OCR_ALEVEL_CHEM_PLAN.md`. Build and render one deck with `ocr-alevel-chemistry/render_<code>.sh`.

| Section | Deck |
|---|---|
| 2.1.1 | Atomic structure and isotopes |
| 2.1.2 | Compounds, formulae and equations |
| 2.1.3 A | Amount of substance: moles, empirical and molecular formulae, hydrated salts (PAG 1) |
| 2.1.3 B | Amount of substance: gas volumes, pV = nRT, solutions, reacting quantities, yield, atom economy (PAG 1) |
| 2.1.4 | Acids: strong and weak acids, neutralisation, standard solutions, titrations (PAG 2) |
| 2.1.5 | Redox: oxidation numbers, Roman numerals, oxidation and reduction, metals with acids |
| 2.2.1 | Electron structure: shells, sub-shells, orbitals, configurations of atoms and ions |
| 2.2.2 A | Bonding and shapes: ionic, covalent and dative bonding, bond enthalpy, electron-pair repulsion |
| 2.2.2 B | Polarity and intermolecular forces: electronegativity, polarity, London, dipole–dipole, hydrogen bonding |
| 3.1.1 | Periodicity: blocks, ionisation energies and trends, metallic and giant covalent structures, melting points |
| 3.1.2 | Group 2: redox with oxygen, water and acids, reactivity trend, oxides and hydroxides, uses as bases |
| 3.1.3 | The halogens: boiling points, displacement and colours, reactivity trend, disproportionation, water treatment, halide test |
| 3.1.4 | Qualitative analysis: carbonate, sulfate, halide and ammonium tests, sequence of tests, PAG 4 |
| 3.2.1 A | Enthalpy changes and calorimetry: exo/endo, profiles, activation energy, standard enthalpy changes, q = mcΔT, PAG 3 |
| 3.2.1 B | Bond enthalpies and Hess’ law: average bond enthalpy, bonds broken and made, formation, combustion and unfamiliar cycles |
| 3.2.2 | Reaction rates: collision theory, tangents, catalysts, Boltzmann distribution, PAG 9 |
| 3.2.3 | Chemical equilibrium: dynamic equilibrium, le Chatelier, catalysts, compromise conditions, Kc expressions, units and calculations |
| 4.1.1 | Basic concepts of organic chemistry: homologous series, formula types, naming, structural isomers, fission, curly arrows |
| 4.1.2 | Alkanes: σ-bonds, shape, boiling points, low reactivity, combustion, radical substitution and its limitations |
| 4.1.3 A | Alkenes: σ and π bonds, shape, E/Z and cis–trans (CIP rules), reactivity, addition reactions, bromine test |
| 4.1.3 B | Alkenes: electrophilic addition mechanism, Markownikoff, addition polymers, waste and degradable polymers |
| 4.2.1 | Alcohols: hydrogen bonding, classification, combustion, oxidation (distil vs reflux), dehydration, substitution |
| 4.2.2 | Haloalkanes: nucleophiles, hydrolysis mechanism, rates and bond enthalpy (AgNO₃ test), CFCs and ozone |
| 4.2.3 | Organic synthesis: reflux, distillation, purification, functional groups, reaction map, two-step routes, yield |
| 4.2.4 | Analytical techniques: IR absorptions, alcohol/carbonyl/acid spectra, greenhouse effect, breathalysers, mass spectra, molecular ion, fragmentation, combined analysis |
| 5.1.1 | How fast?: rate equations, orders, units of k, initial rates, concentration–time and rate–concentration graphs, half-life, clock reactions, rate-determining step, Arrhenius |
| 5.1.2 | How far?: Kc and Kp expressions and units, ICE tables, mole fractions and partial pressures, heterogeneous equilibria, temperature and K, how K controls the position |
| 5.1.3 A | Acids, bases and pH: Brønsted–Lowry, conjugate pairs, ionic equations, pH, strong acids, Ka and pKa, weak acids and approximations, Kw, strong bases |
| 5.1.3 B | Buffers and titration curves: buffer action and pH, partial neutralisation, blood buffer, pH curves (PAG 11), half-equivalence and pKa, indicators |
| 5.2.1 | Lattice enthalpy: definitions, Born–Haber cycles drawn to scale (NaCl, MgCl₂), charge and radius trends, enthalpies of solution and hydration |
| 5.2.2 | Enthalpy and entropy: entropy, sign and calculation of ΔS, Gibbs free energy, feasibility temperatures, four ΔH/ΔS combinations, kinetic limitations |
| 5.2.3 | Redox and electrode potentials: half-equations, MnO₄⁻ and iodine–thiosulfate titrations (PAG 8), SHE and half-cells, electrochemical series, Ecell, feasibility and limits, storage and fuel cells |
| 5.3.1 | Transition elements: configurations (Cr, Cu, ions), properties, complexes and shapes, cis/trans and optical isomers, cisplatin, ligand substitution, haemoglobin, precipitation and redox colours |
| 5.3.2 | Qualitative analysis: anion and NH₄⁺ recap, transition metal cation tests (NaOH, NH₃, air, excess), cation and anion flowcharts, unknown salts, planning the fewest tests (PAG 4) |
| 6.1.1 | Aromatic compounds: Kekulé vs delocalised benzene, bond-length and hydrogenation evidence, naming, nitration and halogenation mechanisms, Friedel–Crafts, phenol acidity and reactivity, directing groups |
| 6.1.2 | Carbonyl compounds: aldehydes and ketones, oxidation, NaBH₄ reduction and mechanism, HCN addition and mechanism, 2,4-DNP with derivative melting points, Tollens’ |
| 6.1.3 | Carboxylic acids and esters: solubility, reactions as acids, esterification (acid and anhydride routes), acid vs alkaline hydrolysis, acyl chlorides (SOCl₂) and their reactions |
| 6.2.1 | Amines: classification and naming, basicity and salts, haloalkane + excess ethanolic NH₃ with a multiple-substitution model, phenylamine from nitrobenzene (Sn/HCl) |
| 6.2.2 | Amino acids, amides and chirality: α-amino acid reactions (acid, alkali, esterification), primary and secondary amides, peptide links, chiral centres found by a checked routine, 3D enantiomer drawings |
| 6.2.3 | Polyesters and polyamides: condensation polymerisation (PET, PLA, nylon-6,6, nylon-6, Kevlar), acid and base hydrolysis per repeat unit, monomers from a polymer section, addition vs condensation, repeat-unit formulae and Mr checked |
| 6.2.4 | Carbon–carbon bond formation: nitriles from haloalkanes (KCN/ethanol, SN2 mechanism) and carbonyls (HCN), reduction (H₂/Ni) and acid hydrolysis of nitriles, two-step routes, Friedel–Crafts alkylation and acylation mechanisms; yields and atom economy checked |
| 6.2.5 A | Organic synthesis A, practical techniques: Quickfit recap, filtration under reduced pressure, recrystallisation steps and solvent choice (solubility-curve recovery), melting points and purity, aspirin and benzoic acid preparations with yields |
| 6.2.5 B | Organic synthesis B, synthetic routes: functional group tests, predicting reactions of multifunctional molecules (mole ratios checked against equations), full reagent summary, two- and three-step routes found by a search that tracks carbons added |
| 6.3.1 | Chromatography and qualitative analysis: stationary/mobile phases, TLC plate drawn from Rf values, GC retention times, peak-area percentages, least-squares calibration curve, functional group tests with a computed minimum test set |
| 6.3.2 A | Spectroscopy A, NMR and carbon-13: TMS and CDCl₃, ¹³C shift ranges, counting environments by symmetry (checked routine), simulated ¹³C spectra, isomers (dimethylbenzenes, C₄H₁₀O alcohols), elemental analysis + M⁺ + ¹³C |
| 6.3.2 B | Spectroscopy B, proton NMR: environments and peak-area ratios, ¹H shift ranges, n+1 splitting (Pascal patterns), simulated spectra, D₂O exchange, distinguishing C₄H₈O₂ isomers, combined EA + MS + IR + NMR problems |

## OCR A Level Biology A (H420)

`ocr-alevel-biology/` holds the A Level Biology decks, one per specification section, in the same house style. The template `ocr_bio_template.js` is a rebranded copy of the chemistry template. `bio_common.js` adds unit conversion and magnification checks and the H420 "where this fits" ladder; later decks add statistics, genetics and drawing helpers. The deck plan is in `briefs/OCR_ALEVEL_BIO_PLAN.md`. Build and render one deck with `ocr-alevel-biology/render_<code>.sh`.

| Section | Deck |
|---|---|
| 2.1.1 A | Cell structure A, microscopy: light, TEM, SEM and confocal microscopes, magnification vs resolution, I = A × M with units, scale bars, eyepiece graticule calibration, slides, staining, scientific drawings (PAG 1) |
| 2.1.1 B | Cell structure B, organelles: animal and plant cell ultrastructure diagrams, organelle functions by membrane number, mitochondria and chloroplasts, the secretory pathway, cytoskeleton, prokaryotic cells, prokaryote vs eukaryote, micrograph sizes |
| 2.1.2 A | Biological molecules A, water, carbohydrates, lipids: hydrogen bonding diagram, properties of water with heat calculations, α/β-glucose and ribose rings, glycosidic bonds, starch/glycogen/cellulose chains, triglycerides with balanced esterification, phospholipid bilayer, cholesterol |
| 2.1.2 B | Biological molecules B, proteins and tests: amino acid and displayed dipeptide, protein structure levels and tertiary bonds, haemoglobin, collagen and fibrous proteins, inorganic ions, food tests and non-reducing sugars, colorimetry calibration curve, TLC with Rf (PAG 5, 6, 9) |
| 2.1.3 | Nucleotides and nucleic acids: nucleotide, polynucleotide and ATP diagrams, DNA ladder with hydrogen bonds, Chargaff calculations, DNA extraction, replication fork, Meselson–Stahl bands, genetic code, transcription and translation with sequences checked against the standard code |
| 2.1.4 | Enzymes: activation energy profile, lock-and-key and induced-fit diagrams, model temperature curve with Q10, pH curves, Michaelis–Menten substrate curve, catalase initial-rate tangents (PAG 4), cofactors, competitive and non-competitive inhibitor diagrams and graphs, end-product inhibition |
| 2.1.5 | Biological membranes: roles, labelled fluid mosaic diagram, components and cell signalling, beetroot temperature graph (PAG 5), diffusion and facilitated diffusion with SA:V, active transport and endocytosis diagrams, water potential, osmosis in animal and plant cells, potato water potential graph by interpolation (PAG 8) |
| 2.1.6 A | Cell division: cell cycle timeline and DNA-content graph, checkpoints, mitosis stage diagrams, budding yeast, root tip squash and mitotic index with stage durations (PAG 1), meiosis flow diagram, crossing over and independent assortment (2ⁿ), mitosis vs meiosis table |
| 2.1.6 B | Cell diversity: erythrocyte, neutrophil and sperm diagrams with erythrocyte SA:V vs sphere, palisade, root hair and guard cells, magnification practice, squamous and ciliated epithelia, cartilage and muscle, xylem and phloem sections, levels of organisation, stem cell potency, bone marrow and meristem differentiation, uses and ethics |
