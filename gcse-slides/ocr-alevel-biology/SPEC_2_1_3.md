# OCR H420 2.1.3 Nucleotides and nucleic acids — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF could not be downloaded in this session, so please check against the current H420 specification.

| Point | Content | Slides |
|---|---|---|
| 2.1.3 (a) | Structure of a nucleotide (DNA and RNA; purines and pyrimidines) | 5, 8, 9 |
| 2.1.3 (b) | Polynucleotides: phosphodiester bonds by condensation and hydrolysis | 6, 8, 9 |
| 2.1.3 (c) | ADP and ATP as phosphorylated nucleotides | 7–9 |
| 2.1.3 (d)(i) | DNA structure: double helix, antiparallel, complementary base pairing, hydrogen bonds | 10, 11, 15, 16 |
| 2.1.3 (d)(ii) | Purification of DNA by precipitation | 12 |
| 2.1.3 (e) | Semi-conservative replication: helicase, DNA polymerase; Meselson–Stahl evidence | 13–16 |
| 2.1.3 (f) | The genetic code: triplet, degenerate, non-overlapping, universal | 17, 20, 21 |
| 2.1.3 (g) | Transcription and translation | 18–21 |

Checks in build_2_1_3.js (with bio_common.js): complementary strands, hydrogen-bond counts and Chargaff percentages from checked helpers; template → mRNA → amino acids translated with the full 64-codon standard genetic code (all three worked sequences asserted); codon degeneracy counts (Leu 6, Met 1, stop 3) from the table; Meselson–Stahl band fractions (hybrid = 2 ÷ 2ⁿ) calculated (16 values asserted).
