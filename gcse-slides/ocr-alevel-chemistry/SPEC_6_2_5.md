# OCR H432 6.2.5 Organic synthesis — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF returned 403, so please check against the current H432 specification.

Split into two decks: **A** (practical techniques) and **B** (functional groups and synthetic routes).

| Point | Content | Deck / slides |
|---|---|---|
| 6.2.5 (a) | Techniques and procedures: Quickfit apparatus (reflux, distillation), filtration under reduced pressure, recrystallisation, melting point measurement | A: 5–18 |
| 6.2.5 (b) | Molecules with several functional groups: (i) identifying the groups, (ii) predicting properties and reactions | B: 5–9 |
| 6.2.5 (c) | Multi-stage synthetic routes | B: 10–18 |

Checks in build_6_2_5_A.js: equations balanced by eq(); Mr values; percentage yields (aspirin 70.9%, benzoic acid 70.0%); recrystallisation recovery from a model solubility curve (92.8%, 85.5% with double solvent); recovery 80.0%.

Checks in build_6_2_5_B.js: routes found by breadth-first search over the reaction map with carbons added tracked (12 route lengths asserted); every route equation balanced by eq(); moles of reagent per molecule predicted from functional groups and cross-checked against 10 balanced equations; overall yield 51.2%.
