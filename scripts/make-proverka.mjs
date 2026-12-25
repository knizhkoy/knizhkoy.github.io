// Картинки и PDF страниц про проверочные слова и орфограммы: node scripts/make-proverka.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV } from './lib/proverka-listy.mjs';

for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!process.argv[3] || process.argv[3] === papka) await sobrat(papka, papka, process.argv[2], n);
