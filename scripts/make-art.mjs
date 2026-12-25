// Картинки и PDF страниц «Артикуляционная гимнастика» и «Викторины»: node scripts/make-art.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/art-listy.mjs';

const [, , tolko, odna] = process.argv;
await gotovit(odna);
for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!odna || odna === papka) await sobrat(papka, papka, tolko, n);
