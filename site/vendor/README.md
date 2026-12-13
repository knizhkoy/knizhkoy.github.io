# Сторонние библиотеки и шрифты сайта

| Файл | Что | Версия | Лицензия |
|---|---|---|---|
| `pdf-lib.esm.min.js` | pdf-lib — сборка PDF в браузере | 1.17.1 | MIT (`LICENSE-pdf-lib.md`) |
| `fontkit.es.min.js` | @pdf-lib/fontkit — встраивание шрифтов в PDF | 1.1.1 | MIT |
| `pako.min.js` + `pako-shim.js` | pako — сжатие, нужен fontkit | 1.0.11 | MIT и Zlib (`LICENSE-pako`) |
| `pdfjs/pdf.min.mjs`, `pdfjs/pdf.worker.min.mjs` | pdf.js (Mozilla) — миниатюры страниц для предпросмотра; сборка `legacy` (работает и в старых браузерах). Грузится, только когда выбран PDF | 6.5.438 | Apache-2.0 (`pdfjs/LICENSE`) |
| `pdfjs/wasm/*.wasm` | декодеры pdf.js для сканов (JBIG2, JPEG 2000) и цветовых профилей — грузятся, только если такие картинки есть в файле | 6.5.438 | лицензии рядом (`pdfjs/wasm/LICENSE_*`) |
| `../fonts/PTSans-*.ttf` | шрифт PT Sans, ParaType | Google Fonts | SIL Open Font License 1.1 (`../fonts/OFL.txt`) |

Скопированы из `node_modules` (npm) 09–10.12.2026, pdf.js — 13.12.2026 (пакет `pdfjs-dist`); шрифт — из репозитория Google Fonts на GitHub (с разрешения владельца).
Обновлять — тем же способом, после проверки (`npm test`).
