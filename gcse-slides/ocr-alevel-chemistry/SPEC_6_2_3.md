# OCR H432 6.2.3 Polyesters and polyamides — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF returned 403, so please check against the current H432 specification.

| Point | Content | Slides |
|---|---|---|
| 6.2.3 (a) | Condensation polymerisation to form polyesters and polyamides | 5, 6, 7, 8, 9, 10 |
| 6.2.3 (b) | Acid and base hydrolysis of the ester or amide groups in polyesters and polyamides | 11, 12, 13, 14 |
| 6.2.3 (c) | Predicting, for addition and condensation polymers: (i) the repeat unit from monomer(s); (ii) monomer(s) from a polymer section; (iii) the type of polymerisation | 9, 15, 16, 17, 18 |

Checks in build_6_2_3.js: every repeat-unit formula equals the monomers minus the water (or HCl) lost; Mr of each repeat unit (Ar C 12.0, H 1.0, N 14.0, O 16.0); chain lengths n; hydrolysis equations balanced by eq() per repeat unit; addition repeat units have the same formula as the monomer.
