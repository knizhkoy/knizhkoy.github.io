// Картинки и PDF страниц «Фразеологизмы», «Загадки», «Пословицы», «Скороговорки»: node scripts/make-sborniki.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/sborniki-listy.mjs';

const [, , tolko, odna] = process.argv;
await gotovit(odna);
for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!odna || odna === papka) await sobrat(papka, papka, tolko, n);
