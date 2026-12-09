# SPEC_4_1_3_A — OCR A Level Chemistry A (H432), 4.1.3 Alkenes (part A)

Module 4 Core organic chemistry. Assessed on Papers 2 and 3. Part B covers the electrophilic addition mechanism, Markownikoff, addition polymers and waste polymers.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 4.1.3 (a)–(b) | C=C as σ + π; π-bond by sideways overlap of p-orbitals; restricted rotation | 5 | High |
| 4.1.3 (c) | Trigonal planar shape, 120° around C=C carbons | 6 | High |
| 4.1.3 (d) | Stereoisomerism: E/Z with CIP priority rules; cis–trans as a special case | 8–11 | High |
| 4.1.3 (e) | Reactivity: lower bond enthalpy of the π-bond | 13 | High |
| 4.1.3 (f) | Addition of H₂ (Ni), halogens, hydrogen halides, steam (H₃PO₄ catalyst) | 14–15, 17 | High |
| 4.1.3 (g) | Bromine test for C=C | 16 | High |

Letters (a)–(g) are approximate. Hydration conditions quoted as H₃PO₄, ~300 °C (pressure ~6–7 MPa in many texts).
In `build_4_1_3_A.js` alkenes are planar atom graphs; every E/Z label is computed from CIP priorities (atomic number of the attached atom, ethyl > methyl), cis/trans is computed separately, and the 2-bromobut-2-ene case where they disagree is asserted. Molecular formulae of all drawings are asserted; equations balanced by `eq()`; π-bond enthalpy estimated as 612 − 347 = 265 kJ mol⁻¹.
