# SPEC_5_3_1 — OCR A Level Chemistry A (H432), 5.3.1 Transition elements

Module 5 Physical chemistry and transition elements, 5.3 Transition elements. Assessed on Papers 1 and 3.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.3.1 (a) | Electron configurations of d-block atoms and ions (Cr, Cu; 4s lost first) | 5–6, 8 | High |
| 5.3.1 (b) | Transition element definition; Sc and Zn not transition elements | 5, 8 | High |
| 5.3.1 (c) | Variable oxidation states, coloured ions, catalysis | 7 | High |
| 5.3.1 (d) | Ligands, dative bonds, complex ions, coordination number; monodentate and bidentate ligands | 10 | High |
| 5.3.1 (e) | Shapes: octahedral, tetrahedral, square planar | 11 | High |
| 5.3.1 (f) | Cis/trans and optical isomerism; cisplatin as an anticancer drug | 12–14 | High |
| 5.3.1 (g) | Ligand substitution ([Cu(H₂O)₆]²⁺ with NH₃ and Cl⁻; [Cr(H₂O)₆]³⁺ with NH₃); haemoglobin, O₂ and CO | 17–18 | High |
| 5.3.1 (h) | Precipitation reactions of Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺ with NaOH and NH₃ | 19 | High |
| 5.3.1 (i) | Redox reactions: Fe²⁺/Fe³⁺, Cr₂O₇²⁻/Cr³⁺/Cr²⁺/CrO₄²⁻, MnO₄⁻, Cu²⁺/I⁻, Cu(I) disproportionation | 20 | High |

Letters (a)–(i) are approximate.
In `build_5_3_1.js` atom and ion configurations are generated (Cr and Cu exceptions; 4s removed first) and asserted; transition status is computed from d-electron counts. Coordination numbers, metal oxidation numbers and shapes are computed from ligand denticity and charge for ten complexes and asserted. Every equation (including complex ions) is balanced for atoms and charge by `eq()`. Colour swatches are approximate.
