# SPEC_5_1_2 — OCR A Level Chemistry A (H432), 5.1.2 How far?

Module 5 Physical chemistry and transition elements, 5.1 Rates, equilibrium and pH. Assessed on Papers 1 and 3.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.1.2 (a) | Mole fraction and partial pressure | 10, 13 | High |
| 5.1.2 (b) | Kc and Kp expressions for homogeneous and heterogeneous equilibria (solids omitted); units | 5, 11 | High |
| 5.1.2 (c) | Calculations of Kc and Kp from equilibrium amounts, given initial amounts and one equilibrium quantity | 6–8, 12–13 | High |
| 5.1.2 (d) | Qualitative effect of temperature on K; K unaffected by concentration, pressure and catalysts | 15–17 | High |
| 5.1.2 (e) | How the position of equilibrium shifts to restore K after a change in concentration or pressure | 16–17 | High |

Letters (a)–(e) are approximate.
In `build_5_1_2.js` every ICE table is computed from initial amounts and one equilibrium amount via the extent of reaction (amounts asserted non-negative); partial pressures are asserted to sum to the total pressure; Kc and Kp values and their units (from Δn) are asserted. The pressure-change slide solves the degree of dissociation of N₂O₄ from Kp at 200 and 400 kPa, and asserts that the quotient just after doubling the pressure is 2 × Kp. The temperature graph uses the van 't Hoff relation only to draw the trends (beyond the specification). Equations balanced by `eq()`.
