// Картинки и PDF страницы «Таблица Менделеева»: node scripts/make-mendeleev.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/mendeleev-listy.mjs';

const P = 'tablica-mendeleeva';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
