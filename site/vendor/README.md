# Сторонние библиотеки и шрифты сайта

| Файл | Что | Версия | Лицензия |
|---|---|---|---|
| `pdf-lib.esm.min.js` | pdf-lib — сборка PDF в браузере | 1.17.1 | MIT (`LICENSE-pdf-lib.md`) |
| `fontkit.es.min.js` | @pdf-lib/fontkit — встраивание шрифтов в PDF | 1.1.1 | MIT |
| `pako.min.js` + `pako-shim.js` | pako — сжатие, нужен fontkit | 1.0.11 | MIT и Zlib (`LICENSE-pako`) |
| `pdfjs/pdf.min.mjs`, `pdfjs/pdf.worker.min.mjs` | pdf.js (Mozilla) — миниатюры страниц для предпросмотра; сборка `legacy` (работает и в старых браузерах). Грузится, только когда выбран PDF | 6.5.438 | Apache-2.0 (`pdfjs/LICENSE`) |
| `pdfjs/wasm/*.wasm` | декодеры pdf.js для сканов (JBIG2, JPEG 2000) и цветовых профилей — грузятся, только если такие картинки есть в файле | 6.5.438 | лицензии рядом (`pdfjs/wasm/LICENSE_*`) |
| `onnx/ort*.mjs`, `onnx/ort-wasm-simd-threaded.wasm` | onnxruntime-web (Microsoft) — запускает нейросеть в браузере. Грузится, только когда человек выбирает фото для раскраски | 1.31.1 | MIT (`onnx/LICENSE-onnxruntime`) |
| `onnx/kontury.onnx` | Informative Drawings (Caroline Chan и соавторы) — нейросеть «снимок → контурный рисунок», перевод в ONNX — huggingface.co/rocca/informative-drawings-line-art-onnx. Веса сжаты до int8 программой `scripts/szhat-nejroset.mjs`: 17,2 → 4,3 МБ, ответ тот же (средняя разница 0,0015) | 2022 | MIT (`onnx/LICENSE-informative-drawings`) |
| `../fonts/PTSans-*.ttf` | шрифт PT Sans, ParaType — для надписей в PDF (шаблоны, пробный лист) | Google Fonts | SIL Open Font License 1.1 (`../fonts/OFL.txt`) |
| `../fonts/web/unbounded-*.woff2` | шрифт заголовков сайта Unbounded (кириллица и латиница) | @fontsource-variable/unbounded 5.3.1 | SIL OFL 1.1 (`../fonts/web/OFL-Unbounded.txt`) |
| `../fonts/web/onest-*.woff2` | шрифт текста сайта Onest | @fontsource-variable/onest 5.3.2 | SIL OFL 1.1 (`../fonts/web/OFL-Onest.txt`) |
| `../fonts/web/jetbrains-mono-*.woff2` | моноширинный шрифт подписей JetBrains Mono (500) | @fontsource/jetbrains-mono 5.3.1 | SIL OFL 1.1 (`../fonts/web/OFL-JetBrainsMono.txt`) |

Скопированы из `node_modules` (npm) 09–10.12.2026, pdf.js — 13.12.2026 (пакет `pdfjs-dist`), нейросеть и её библиотека — 22.12.2026 (с разрешения владельца). Поменялись файлы в `onnx/` — увеличить номер хранилища ONNX в `sw.js`; шрифт — из репозитория Google Fonts на GitHub (с разрешения владельца).
Обновлять — тем же способом, после проверки (`npm test`).
