// Ширина букв (тысячные доли размера) — чтобы строки на экране, в PDF и в Word рвались одинаково: site/js/engine/shirina.js и shirina-times.js.
// Liberation Serif — свободный шрифт, буквы той же ширины, что у Times New Roman.
import { readFileSync, writeFileSync } from 'node:fs';
import * as fontkit from '../site/vendor/fontkit.es.min.js';

const OTREZKI = [[0x20, 0x7e], [0xa0, 0xa0], [0xab, 0xab], [0xb0, 0xb0], [0xbb, 0xbb], [0x401, 0x401], [0x410, 0x44f], [0x451, 0x451], [0x2013, 0x2014], [0x2018, 0x2019], [0x201c, 0x201e], [0x2026, 0x2026], [0x2116, 0x2116]];
const kit = fontkit.create ? fontkit : fontkit.default;
const ryad = (file) => {
  const font = kit.create(new Uint8Array(readFileSync(file)));
  return OTREZKI.map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => Math.round((font.glyphForCodePoint(a + i).advanceWidth * 1000) / font.unitsPerEm)));
};
const sobrat = (shrift, fayl, imya) => {
  const [plain, bold] = ['Regular', 'Bold'].map((n) => ryad(`site/fonts/${shrift}-${n}.ttf`));
  writeFileSync(`site/js/engine/${fayl}`, `// Ширина букв ${imya}. Собирает scripts/make-shirina.mjs, руками не править.
const OTREZKI = ${JSON.stringify(OTREZKI.map(([a]) => a))};
const PLAIN = ${JSON.stringify(plain)};
const BOLD = ${JSON.stringify(bold)};
const bukva = (t, kod) => { for (let i = OTREZKI.length - 1; i >= 0; i--) if (kod >= OTREZKI[i]) return t[i][kod - OTREZKI[i]] ?? 600; return 600; };
/** Ширина строки в тех же единицах, что и size. */
export const shirina = (s, size, bold = false) => { let w = 0; for (const c of s) w += bukva(bold ? BOLD : PLAIN, c.codePointAt(0)); return (w * size) / 1000; };
`);
  console.log(fayl, plain.flat().length);
};
sobrat('PTSans', 'shirina.js', 'PT Sans');
sobrat('LiberationSerif', 'shirina-times.js', 'Times New Roman');
