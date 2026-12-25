// Картинки и PDF страниц о природных зонах: node scripts/make-zony.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/zony-listy.mjs';

await gotovit();
for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!process.argv[3] || process.argv[3] === papka) await sobrat(papka, papka, process.argv[2], n);