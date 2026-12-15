# OCR H420 2.1.1 Cell structure — spec coverage (UNVERIFIED)

Spec letters written from memory: the OCR specification PDF could not be downloaded in this session, so please check against the current H420 specification.

Split into two decks: **A** (microscopy) and **B** (organelles and cell types).

| Point | Content | Deck / slides |
|---|---|---|
| 2.1.1 (a) | Microscopy: light, TEM, SEM, laser scanning confocal | A: 5–9, 12 |
| 2.1.1 (b) | Preparing and examining slides | A: 15, 18 |
| 2.1.1 (c) | Producing and interpreting scientific drawings | A: 17, 18 |
| 2.1.1 (d) | Staining, including differential staining | A: 16 |
| 2.1.1 (e) | Representing cell structure seen under the light microscope | A: 17 |
| 2.1.1 (f) | Using and manipulating the magnification formula | A: 10–14 |
| 2.1.1 (g) | Magnification and resolution | A: 6, 9 |
| 2.1.1 (h) | Ultrastructure of plant and animal cells; organelle functions | B: 5–10, 17 |
| 2.1.1 (i) | Organelles in the production and secretion of proteins | B: 11, 13, 14 |
| 2.1.1 (j) | The cytoskeleton: support, movement of organelles and cells | B: 12, 14 |
| 2.1.1 (k) | Prokaryotic vs eukaryotic cells | B: 15, 16, 18, 19 |

PAG 1 (microscopy): slides 5, 12, 15, 17, 18.

Checks in build_2_1_1_A.js (with bio_common.js): all magnification, scale-bar and graticule answers calculated from the formula with unit conversion (21 values asserted); which structures a light microscope can resolve decided by comparing typical sizes with the resolution limit. Microscope magnification and resolution values are typical textbook figures and vary between sources.

Checks in build_2_1_1_B.js: organelle facts held in one data table (membranes; presence in animal, plant, prokaryotic cells) with double/single/none, plant-only, animal-only and shared lists generated and asserted; secretory-pathway ordering answer generated from the canonical order; volume ratio, SA:V and micrograph sizes calculated (10 values asserted).
