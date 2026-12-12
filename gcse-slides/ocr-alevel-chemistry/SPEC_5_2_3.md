# SPEC_5_2_3 — OCR A Level Chemistry A (H432), 5.2.3 Redox and electrode potentials

Module 5 Physical chemistry and transition elements, 5.2 Energy. Assessed on Papers 1 and 3. Practical: PAG 8 (redox titrations).

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.2.3 (a) | Redox equations from half-equations / oxidation numbers, including in acidic solution | 5 | High |
| 5.2.3 (b) | Redox titrations: Fe²⁺ with MnO₄⁻ in acid; I₂/S₂O₃²⁻ (iodometric, e.g. Cu²⁺, IO₃⁻, ClO⁻) | 6, 8–9 | High |
| 5.2.3 (c) | Structured and non-structured titration calculations (PAG 8) | 7, 9 | High |
| 5.2.3 (d) | Standard electrode potential; standard hydrogen electrode; measuring E° for metal/ion, ion/ion and non-metal/ion half-cells; electrochemical series | 11–13 | High |
| 5.2.3 (e) | Cell potentials: Ecell = E(positive) − E(negative) | 14, 17 | High |
| 5.2.3 (f) | Predicting feasibility from E°; limitations (rate, non-standard conditions) | 15–17 | High |
| 5.2.3 (g) | Storage and fuel cells; hydrogen fuel cell half-equations (acid and alkali) | 19–20 | High |

Letters (a)–(g) are approximate.
In `build_5_2_3.js` every half-equation and redox equation is balanced for atoms and charge by `eq()`. Titration answers are computed and asserted (e.g. [Fe²⁺] 0.0900 mol dm⁻³, 98.7% FeSO₄·7H₂O with Mᵣ 277.9, [Cu²⁺] 0.0784 mol dm⁻³, 69.8% Cu in brass). Cell potentials are computed from typical data-book E° values; feasibility predictions are computed by comparing E° values and asserted for every example; fuel-cell Ecell = 1.23 V in acid and alkali is asserted.
