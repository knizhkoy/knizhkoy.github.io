// Картинки и PDF страницы «Производственный календарь 2027»: node scripts/make-proizv.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/proizv-listy.mjs';

const P = 'proizvodstvennyy-kalendar-2027';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
