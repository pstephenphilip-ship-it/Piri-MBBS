#!/bin/bash
# Build and render the deck to PDF, slide PNGs and 3x3 contact sheets.
set -e
cd "$(dirname "$0")"
NODE_PATH=/home/user/Piri-MBBS/gcse-slides/node_modules node build_3_2_1_A.js
rm -rf render_3_2_1_A && mkdir -p render_3_2_1_A
soffice -env:UserInstallation=file://$PWD/lo_3_2_1_A --headless --norestore --convert-to pdf --outdir render_3_2_1_A "$PWD/OCR_H432_3.2.1_A_EnthalpyCalorimetry.pptx" >/dev/null 2>&1
/usr/local/bin/python3.13 -I - <<'PY'
import pymupdf
from PIL import Image
doc = pymupdf.open('render_3_2_1_A/OCR_H432_3.2.1_A_EnthalpyCalorimetry.pdf')
files = []
for i, pg in enumerate(doc):
    f = f'render_3_2_1_A/s{i+1:02d}.png'; pg.get_pixmap(dpi=110).save(f); files.append(f)
print('pages', len(files))
for c in range(0, len(files), 9):
    ims = [Image.open(f) for f in files[c:c+9]]
    w, h = ims[0].size; sw, sh = w//2, h//2
    sheet = Image.new('RGB', (sw*3+20, sh*3+20), 'white')
    for j, im in enumerate(ims):
        sheet.paste(im.resize((sw, sh)), ((j%3)*(sw+10), (j//3)*(sh+10)))
    sheet.save(f'render_3_2_1_A/c{c//9+1}.png')
PY
