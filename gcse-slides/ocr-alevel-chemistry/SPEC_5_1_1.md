# SPEC_5_1_1 — OCR A Level Chemistry A (H432), 5.1.1 How fast?

Module 5 Physical chemistry and transition elements, 5.1 Rates, equilibrium and pH. Assessed on Papers 1 and 3. Practicals: PAG 9 (rates by continuous monitoring), PAG 10 (initial rates, clock reaction).

**Source confidence: UNVERIFIED (memory).** The OCR H432 specification PDF could not be downloaded from this session (network policy 403).

| Point | Content (summary) | Deck slides | Confidence |
|---|---|---|---|
| 5.1.1 (a) | Definitions: rate, order, overall order, rate constant, half-life, rate-determining step | 5, 11, 16 | High |
| 5.1.1 (b) | Rate equation rate = k[A]^m[B]^n (orders 0, 1, 2); calculating k and its units | 5–8 | High |
| 5.1.1 (c) | Concentration–time graphs from continuous monitoring: zero and first order; constant half-life; k from t½; rates from tangents | 10–11, 14 | High |
| 5.1.1 (d) | Rate–concentration graphs; initial rates method; clock reactions (rate ∝ 1/t) | 7, 12–14 | High |
| 5.1.1 (e) | Rate-determining step; mechanisms consistent with the rate equation | 16–17 | High |
| 5.1.1 (f) | Effect of temperature on k; Arrhenius equation k = Ae^(−Ea/RT), ln k = −Ea/RT + ln A; Ea and A from a graph | 18–20 | High |

Letters (a)–(f) are approximate.
In `build_5_1_1.js` initial-rates data are generated from a stated rate equation, and orders are deduced back by the script (log of rate ratio ÷ log of concentration ratio, asserted integer); units of k come from a function of overall order; half-life concentrations, clock-reaction proportionality, mechanism step sums (intermediates cancel; slow-step species match the rate equation) and the Arrhenius least-squares fit (Ea recovered within 1%) are all asserted. Equations balanced by `eq()`. R = 8.314 J mol⁻¹ K⁻¹.
