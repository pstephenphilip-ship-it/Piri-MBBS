# OCR H432 6.3.1 Chromatography and qualitative analysis — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF returned 403, so please check against the current H432 specification.

| Point | Content | Slides |
|---|---|---|
| 6.3.1 (a) | Chromatography: stationary and mobile phases; one-way TLC and Rf values | 5, 6, 7, 8, 9 |
| 6.3.1 (b) | Gas chromatography: retention times; amounts and proportions from peak areas; calibration curves | 10, 11, 12, 13, 14 |
| 6.3.1 (c) | Test-tube tests for organic functional groups: alkenes, haloalkanes, phenols, carbonyls, aldehydes, 1°/2° alcohols, carboxylic acids | 15, 16, 17, 18 |

Checks in build_6_3_1.js: Rf values and TLC plate drawn to scale; GC peak areas and percentages (sum 100%); least-squares calibration (slope 119.9, unknown 0.345 mol dm⁻³); search over all subsets of six tests shows 5 are needed to distinguish eight compounds; test equations balanced by eq().
