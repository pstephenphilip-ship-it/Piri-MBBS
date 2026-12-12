# SPEC_4_2_4 — OCR A Level Chemistry A (H432), 4.2.4 Analytical techniques

Module 4 Core organic chemistry, 4.2 Alcohols, haloalkanes and analysis. Assessed on Papers 2 and 3.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 4.2.4 (a) | Infrared absorbed by C=O, O–H and C–H bonds in CO₂, H₂O and CH₄; link to global warming | 11 | High |
| 4.2.4 (b) | Using IR spectra (with the data sheet) to identify alcohols (O–H), aldehydes and ketones (C=O) and carboxylic acids (C=O and broad O–H) | 5–10 | High |
| 4.2.4 (c) | IR in breathalysers and in monitoring air pollution (e.g. CO, NO) | 11 | High |
| 4.2.4 (d) | Mass spectra: molecular ion peak gives Mᵣ; fragment ions identify parts of a structure | 12–16 | High |
| 4.2.4 (e) | Combined use of elemental analysis, mass spectra and IR spectra to deduce structures | 17–20, 22 | High |

Letters (a)–(e) are approximate. IR ranges follow the OCR data sheet as remembered (O–H alcohol 3200–3600, O–H acid 2500–3300, C–H 2850–3100, C=O 1630–1820, C–O 1000–1300); check against the current data sheet.
In `build_4_2_4.js` each IR spectrum is generated from a list of peaks, and every peak is asserted to lie inside its data-sheet range; a rule function identifies the compound type and is asserted for each spectrum. Mass-spectrum M⁺ peaks are asserted to equal the rounded Mᵣ, base peaks to equal the computed fragment-ion masses, and elemental-analysis ratios are computed and asserted to be within 0.05 of whole numbers. Bar heights and fingerprint-region shapes are illustrative.
