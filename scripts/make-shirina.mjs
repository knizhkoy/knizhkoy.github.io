// Ширина букв (тысячные доли размера) — чтобы строки на экране, в PDF и в Word рвались одинаково: site/js/engine/shirina.js, shirina-times.js и shirina-arial.js.
// Liberation Serif — свободный шрифт, буквы той же ширины, что у Times New Roman. Наклонный Arial меряем прямо в Windows: сайту нужны только числа.
import { readFileSync, writeFileSync } from 'node:fs';
import * as fontkit from '../site/vendor/fontkit.es.min.js';

const OTREZKI = [[0x20, 0x7e], [0xa0, 0xa0], [0xab, 0xab], [0xb0, 0xb7], [0xbb, 0xbb], [0xc0, 0xff], [0x141, 0x142], [0x158, 0x159], [0x401, 0x401], [0x410, 0x44f], [0x451, 0x451], [0x2013, 0x2014], [0x2018, 0x2019], [0x201c, 0x201e], [0x2022, 0x2022], [0x2026, 0x2026], [0x2081, 0x2082], [0x2116, 0x2116], [0x2212, 0x2212], [0x221a, 0x221a], [0x2248, 0x2248], [0x2260, 0x2260], [0x2264, 0x2265]];
const kit = fontkit.create ? fontkit : fontkit.default;
const ryad = (file) => {
  const font = kit.create(new Uint8Array(readFileSync(file)));
  return OTREZKI.map(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => Math.round((font.glyphForCodePoint(a + i).advanceWidth * 1000) / font.unitsPerEm)));
};
const sobrat = (shrifty, fayl, imya) => {
  const [plain, bold] = shrifty.map(ryad);
  writeFileSync(`site/js/engine/${fayl}`, `// Ширина букв ${imya}. Собирает scripts/make-shirina.mjs, руками не править.
const OTREZKI = ${JSON.stringify(OTREZKI.map(([a]) => a))};
const PLAIN = ${JSON.stringify(plain)};
${bold ? `const BOLD = ${JSON.stringify(bold)};\n` : ''}const bukva = (t, kod) => { for (let i = OTREZKI.length - 1; i >= 0; i--) if (kod >= OTREZKI[i]) return t[i][kod - OTREZKI[i]] ?? 600; return 600; };
/** Ширина строки в тех же единицах, что и size. */
export const shirina = (s, size${bold ? ', bold = false' : ''}) => { let w = 0; for (const c of s) w += bukva(${bold ? 'bold ? BOLD : PLAIN' : 'PLAIN'}, c.codePointAt(0)); return (w * size) / 1000; };
`);
  console.log(fayl, plain.flat().length);
};
const para = (shrift) => ['Regular', 'Bold'].map((n) => `site/fonts/${shrift}-${n}.ttf`);
sobrat(para('PTSans'), 'shirina.js', 'PT Sans');
sobrat(para('LiberationSerif'), 'shirina-times.js', 'Times New Roman');
sobrat(['C:/Windows/Fonts/ariali.ttf'], 'shirina-arial.js', 'наклонного Arial');
