# SPEC_5_2_1 — OCR A Level Chemistry A (H432), 5.2.1 Lattice enthalpy

Module 5 Physical chemistry and transition elements, 5.2 Energy. Assessed on Papers 1 and 3.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.2.1 (a) | Lattice enthalpy (formation of 1 mol of ionic lattice from gaseous ions; exothermic) as a measure of ionic bond strength | 5 | High |
| 5.2.1 (b) | Born–Haber cycles; calculating lattice enthalpy | 7–10 | High |
| 5.2.1 (c) | Definitions and equations: formation, atomisation, first and successive ionisation energies, first and second electron affinities | 6, 10 | High |
| 5.2.1 (d) | Enthalpy changes of solution and hydration; cycles linking them with lattice enthalpy; calculations | 15–16, 18 | High |
| 5.2.1 (e) | Qualitative effect of ionic charge and ionic radius on lattice enthalpy and hydration enthalpy | 12–13, 17 | High |

Letters (a)–(e) are approximate. OCR defines lattice enthalpy as formation from gaseous ions (negative sign).
In `build_5_2_1.js` every Born–Haber cycle is a list of steps; lattice enthalpies are computed by Hess's law and asserted (NaCl −787, KCl −718, NaBr −751, MgCl₂ −2524, CaCl₂ −2255, MgO −3845 kJ mol⁻¹ from the data used; MgO data-book values vary by source). The cycle diagrams are drawn to scale from cumulative sums. Group 1 halide lattice enthalpies (data-book values) are asserted to follow the radius trends and to correlate with 1/(r₊ + r₋) (r > 0.95). Enthalpies of solution are computed from typical hydration enthalpies and asserted. Definition equations are balanced by `eq()`.
