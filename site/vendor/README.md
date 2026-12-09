# Сторонние библиотеки и шрифты сайта

| Файл | Что | Версия | Лицензия |
|---|---|---|---|
| `pdf-lib.esm.min.js` | pdf-lib — сборка PDF в браузере | 1.17.1 | MIT (`LICENSE-pdf-lib.md`) |
| `fontkit.es.min.js` | @pdf-lib/fontkit — встраивание шрифтов в PDF | 1.1.1 | MIT |
| `pako.min.js` + `pako-shim.js` | pako — сжатие, нужен fontkit | 1.0.11 | MIT и Zlib (`LICENSE-pako`) |
| `../fonts/PTSans-*.ttf` | шрифт PT Sans, ParaType | Google Fonts | SIL Open Font License 1.1 (`../fonts/OFL.txt`) |

Скопированы из `node_modules` (npm) 09–10.12.2026; шрифт — из репозитория Google Fonts на GitHub (с разрешения владельца).
Обновлять — тем же способом, после проверки (`npm test`).
