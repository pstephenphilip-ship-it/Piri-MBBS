# OCR H420 2.1.2 Biological molecules — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF could not be downloaded in this session, so please check against the current H420 specification.

Split into two decks: **A** (water, carbohydrates, lipids) and **B** (proteins, inorganic ions, tests).

| Point | Content | Deck / slides |
|---|---|---|
| 2.1.2 (a) | Hydrogen bonding in water; properties and roles of water | A: 6–9 |
| 2.1.2 (b) | Monomers and polymers; condensation and hydrolysis | A: 5, 9 |
| 2.1.2 (c) | Elements in biological molecules | A: 5, 9 |
| 2.1.2 (d) | α- and β-glucose ring structures | A: 10, 15 |
| 2.1.2 (e) | Ribose as a pentose | A: 10 |
| 2.1.2 (f) | Glycosidic bonds in disaccharides and polysaccharides | A: 11, 14, 15 |
| 2.1.2 (g) | Amylose, amylopectin, glycogen, cellulose: structure and function | A: 12–15 |
| 2.1.2 (h) | Triglycerides and phospholipids | A: 16, 17 |
| 2.1.2 (i) | Ester bonds: synthesis and breakdown of triglycerides | A: 16, 19 |
| 2.1.2 (j) | Triglycerides, phospholipids and cholesterol: structure, properties, functions | A: 16–19 |
| 2.1.2 (k) | General structure of an amino acid | B: 5, 10 |
| 2.1.2 (l) | Peptide bonds: synthesis and breakdown | B: 6, 9, 10 |
| 2.1.2 (m) | Levels of protein structure; bonds in tertiary structure | B: 7–10 |
| 2.1.2 (n) | Globular proteins: haemoglobin (conjugated), insulin, pepsin | B: 11, 14, 15 |
| 2.1.2 (o) | Fibrous proteins: collagen, keratin, elastin | B: 12, 14, 15 |
| 2.1.2 (p) | Inorganic ions | B: 13–15 |
| 2.1.2 (q) | Biochemical tests: Benedict’s (reducing and non-reducing), reagent strips, iodine, biuret, emulsion | B: 16, 17, 20, 21 |
| 2.1.2 (r) | Quantitative methods: colorimetry with calibration curves (biosensors mentioned) | B: 18, 20 |
| 2.1.2 (s) | Paper and thin-layer chromatography; Rf values | B: 19, 20 |

Checks in build_2_1_2_A.js: condensation/hydrolysis equations for maltose and a triglyceride balanced by the chemistry equation checker; polysaccharide chain formula n C₆H₁₂O₆ − (n − 1) H₂O asserted; Mr values, H:O ratios, energy and water heat calculations (16 values asserted). Energy densities (37 and 17 kJ g⁻¹), specific heat capacity (4.2 J g⁻¹ °C⁻¹) and latent heat (2260 J g⁻¹) are standard textbook values.

Checks in build_2_1_2_B.js: dipeptide formation and hydrolysis balanced; least-squares calibration (slope −0.070, unknowns 4.98 and 6.98 mmol dm⁻³); dilution volumes checked with C₁V₁ = C₂V₂; Rf values; carbohydrate identification answers generated from an expected-results table (10 values asserted). PAG 5 (colorimetry), PAG 6 (chromatography), PAG 9 (qualitative tests).
