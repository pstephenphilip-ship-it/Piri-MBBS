# OCR H420 2.1.4 Enzymes — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF could not be downloaded in this session, so please check against the current H420 specification.

| Point | Content | Slides |
|---|---|---|
| 2.1.4 (a) | Role of enzymes: intracellular (catalase) and extracellular (amylase, trypsin) | 5, 7, 8 |
| 2.1.4 (b) | Mechanism: active site, specificity, lock and key, induced fit, E–S complex, activation energy | 5–8 |
| 2.1.4 (c) | Effects of temperature (Q10), pH, enzyme and substrate concentration; measuring rates | 9–14 |
| 2.1.4 (d) | Cofactors, coenzymes and prosthetic groups | 15, 20 |
| 2.1.4 (e) | Competitive and non-competitive inhibition; reversible/irreversible; end-product inhibition; poisons and drugs | 16–20 |

PAG 4 (rates of enzyme-controlled reactions): slide 12, practice 13, homework 5.

Checks in build_2_1_4.js: temperature curve from a model (Q10 = 2 × fraction not denatured) with the optimum found numerically (41 °C); Q10 from data; Michaelis–Menten curves with competitive (Km raised) and non-competitive (Vmax lowered) inhibitors, asserting that excess substrate overcomes only the competitive one; catalase O₂ curve V = 40(1 − e^(−0.05t)) with initial rate, rate at 20 s and mean rate calculated; 1/t rates (15 values asserted). All curves are models for teaching, not measured data.
