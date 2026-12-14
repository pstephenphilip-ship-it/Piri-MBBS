# OCR H432 6.3.2 Spectroscopy — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF returned 403, so please check against the current H432 specification.
Chemical shift values in the simulated spectra are typical values inside data-sheet-style ranges; students should use the OCR data sheet.

Split into two decks: **A** (NMR principles and ¹³C NMR) and **B** (¹H NMR and combined techniques).

| Point | Content | Deck / slides |
|---|---|---|
| 6.3.2 (a) | ¹³C NMR: number and types of carbon environments; possible structures | A: 6–15 |
| 6.3.2 (b) | ¹H NMR: number and types of proton environments; relative peak areas; n+1 splitting; possible structures | B: 5–15 |
| 6.3.2 (c) | Predicting ¹³C and ¹H spectra for a given molecule | A: 7–9, 13; B: 8–9, 13 |
| 6.3.2 (d) | (i) TMS standard; (ii) deuterated solvents (CDCl₃); (iii) O–H / N–H identification by D₂O exchange | A: 5; B: 11 |
| 6.3.2 (e) | Deducing structures from elemental analysis, mass spectra, IR and NMR | A: 16–18; B: 16–18 |

Checks: nmr_common.js parses each structure and finds environments by symmetry; ¹³C peak counts asserted for 20 molecules; ¹H ratios and n+1 multiplicities asserted for 11 molecules; every simulated shift asserted to lie in its data-sheet range; empirical formulae calculated.
