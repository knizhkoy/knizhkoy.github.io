// Картинки и PDF страницы «Стороны горизонта»: node scripts/make-gorizont.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/gorizont-listy.mjs';

const P = 'storony-gorizonta';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
