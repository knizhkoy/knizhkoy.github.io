// Картинки и PDF страниц «Синонимы», «Антонимы», «Омонимы»: node scripts/make-leksika.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/leksika-listy.mjs';

await gotovit();
for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!process.argv[3] || process.argv[3] === papka) await sobrat(papka, papka, process.argv[2], n);