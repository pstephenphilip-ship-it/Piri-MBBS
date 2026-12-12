# SPEC_5_3_2 — OCR A Level Chemistry A (H432), 5.3.2 Qualitative analysis

Module 5 Physical chemistry and transition elements, 5.3 Transition elements. Assessed on Papers 1 and 3. Practical: PAG 4 (qualitative analysis of ions).

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.3.2 (a) | Test-tube tests to identify anions CO₃²⁻, SO₄²⁻, Cl⁻, Br⁻, I⁻ (from 3.1.4) and cations NH₄⁺ (from 3.1.4), Cu²⁺, Fe²⁺, Fe³⁺, Mn²⁺, Cr³⁺ using NaOH(aq) and NH₃(aq) (from 5.3.1); identifying unknown compounds | 5–17 | High |

5.3.2 is a short section that draws together 3.1.4 and 5.3.1; this deck recaps the anion and NH₄⁺ tests briefly (they have their own AS deck) and concentrates on the cation tests, identification and planning.
In `build_5_3_2.js` the observations for each ion are modelled and asserted to be distinct; decision functions that mirror the cation and anion flowcharts are asserted to return the correct ion for every case; all 30 cation–anion combinations are asserted to give distinct observation sets; and a search over every combination of six tests finds the smallest set that distinguishes six unlabelled solutions (2 tests, asserted). Equations balanced by `eq()`. Colours approximate.
