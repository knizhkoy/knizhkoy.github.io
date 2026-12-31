// Картинки и PDF страницы «Таблица сложения и вычитания»: node scripts/make-tabslozh.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/tabslozh-listy.mjs';

const P = 'tablica-slozheniya';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
