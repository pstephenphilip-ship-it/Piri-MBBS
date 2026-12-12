# SPEC_5_1_3_B — OCR A Level Chemistry A (H432), 5.1.3 Acids, bases and buffers (part B: buffers and titration curves)

Module 5 Physical chemistry and transition elements, 5.1 Rates, equilibrium and pH. Assessed on Papers 1 and 3. Practical: PAG 11 (pH titration curves).

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403). The letters (g)–(k) used in the deck are placeholders following on from part A; check them against the specification.

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.1.3 (g) | Buffer definition; action of a weak acid / conjugate base buffer and the role of each component; formation from a weak acid and its salt or by partial neutralisation; the H₂CO₃/HCO₃⁻ blood buffer | 5–6, 8, 11 | High |
| 5.1.3 (h) | Calculating the pH of a buffer from Ka and equilibrium concentrations | 7–9 | High |
| 5.1.3 (i) | pH titration curves for strong/weak acid and base combinations; equivalence point (PAG 11) | 12–14 | High |
| 5.1.3 (j) | Interpreting curves: buffer region, half-equivalence pH = pKa | 16 | Medium |
| 5.1.3 (k) | Indicators: colour change, end point, choice from the vertical section | 17–18 | High |

In `build_5_1_3_B.js` all buffer pH values use [H⁺] = Ka[HA]/[A⁻] with moles after reaction (asserted). Every titration curve is computed by solving the charge balance [H⁺] + [cation] = [OH⁻] + [anion] at each volume (bisection), with Ka(CH₃COOH) = 1.74 × 10⁻⁵ and Kb(NH₃) = 1.8 × 10⁻⁵. Equivalence pH ranges are asserted, the half-equivalence pH is asserted to be within 0.03 of pKa, and indicator choice is computed (the indicator's whole range must lie within the pH between Veq ± 0.50 cm³) and asserted for all four curve types. The blood-buffer pKa of 6.10 is the effective value for the CO₂/HCO₃⁻ system. Indicator ranges are typical data-book values.
