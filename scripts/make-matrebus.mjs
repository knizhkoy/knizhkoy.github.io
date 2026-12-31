// Картинки и PDF страницы «Математические ребусы»: node scripts/make-matrebus.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/matrebus-listy.mjs';

const P = 'matematicheskie-rebusy';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
