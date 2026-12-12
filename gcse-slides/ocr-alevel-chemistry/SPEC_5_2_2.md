# SPEC_5_2_2 — OCR A Level Chemistry A (H432), 5.2.2 Enthalpy and entropy

Module 5 Physical chemistry and transition elements, 5.2 Energy. Assessed on Papers 1 and 3.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.2.2 (a) | Entropy as the dispersal of energy / disorder; standard entropies | 5 | High |
| 5.2.2 (b) | Sign of ΔS for changes of state, dissolving and reactions changing the number of gas molecules | 6, 8 | High |
| 5.2.2 (c) | Calculating ΔS from standard entropies | 7–8 | High |
| 5.2.2 (d) | ΔG = ΔH − TΔS; feasibility (ΔG < 0); calculating ΔG and the temperature at which a reaction becomes feasible | 10–14, 17 | High |
| 5.2.2 (e) | Limitations of predictions from ΔG: kinetics (activation energy) and standard conditions | 16–17 | High |

Letters (a)–(e) are approximate; check the exact feasibility wording (ΔG < 0 or ΔG ≤ 0) in the current specification.
In `build_5_2_2.js` ΔH is computed from ΔfH and ΔS from standard entropies (typical data-book values) for every reaction; ΔG and the feasibility temperature T = ΔH/ΔS are computed and asserted (e.g. CaCO₃ 1110 K, Haber 463 K, MgCO₃ 572 K, NaHCO₃ 404 K, melting ice 274 K). The sign of ΔS is asserted to match the change in moles of gas. Equations balanced by `eq()`.
