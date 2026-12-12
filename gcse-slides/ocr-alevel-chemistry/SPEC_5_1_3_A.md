# SPEC_5_1_3_A — OCR A Level Chemistry A (H432), 5.1.3 Acids, bases and buffers (part A: acids, bases and pH)

Module 5 Physical chemistry and transition elements, 5.1 Rates, equilibrium and pH. Assessed on Papers 1 and 3. Part B (buffers, pH curves, indicators; PAG 11) follows in 5.1.3 B.

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.1.3 (a) | Brønsted–Lowry acid and base; conjugate acid–base pairs; monobasic, dibasic and tribasic acids | 5–6 | High |
| 5.1.3 (b) | Role of H⁺ in reactions of acids with metals, carbonates, metal oxides and alkalis; ionic equations | 6 | High |
| 5.1.3 (c) | pH = −log[H⁺], [H⁺] = 10^−pH; Ka, pKa = −log Ka, Ka = 10^−pKa | 7, 11 | High |
| 5.1.3 (d) | pH of strong monobasic acids | 8–9 | High |
| 5.1.3 (e) | pH of weak monobasic acids with approximations; Ka from pH; limitations of the approximations | 12–15 | High |
| 5.1.3 (f) | Kw = [H⁺][OH⁻]; pH of strong bases using Kw | 17–19 | High |

Letters (a)–(f) are approximate.
In `build_5_1_3_A.js` every pH, [H⁺], Ka, pKa and Kw value is computed and asserted; the approximate weak-acid pH is compared with the exact quadratic solution, and the error is asserted to grow on dilution. Ka values are typical data-book values; the Kw values at 0, 50 and 100 °C are approximate literature values. Ionic equations balanced for atoms and charge by `eq()`.
