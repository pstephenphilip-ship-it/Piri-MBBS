# SPEC_4_2_3 — OCR A Level Chemistry A (H432), 4.2.3 Organic synthesis

Module 4 Core organic chemistry, 4.2 Alcohols, haloalkanes and analysis. Assessed on Papers 2 and 3. Practical: PAG 5 (synthesis of an organic liquid).

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 4.2.3 (a)(i) | Quickfit apparatus: distillation and heating under reflux | 5–6 | High |
| 4.2.3 (a)(ii) | Preparation and purification of an organic liquid: separating funnel, drying with an anhydrous salt, redistillation | 7–9 | High |
| 4.2.3 (b) | Identifying functional groups in multifunctional molecules; predicting properties and reactions | 11–12 | High |
| 4.2.3 (c) | Two-stage synthetic routes | 13–15 | High |
| 2.1.3 link | Percentage yield in synthesis | 17–18 | High |

Letters (a)–(c) are approximate; PAG 5 linkage from the plan.
In `build_4_2_3.js` the reaction map is a list of edges (reagents and conditions); routes are found by a breadth-first search and route lengths/intermediates asserted (e.g. alkene → ketone via alcohol; no AS route from an acid back to an alcohol). Equations balanced by `eq()`; yields use OCR data-sheet Mᵣ and are asserted; density comparisons asserted.
