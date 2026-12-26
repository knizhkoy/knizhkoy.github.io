// Картинки и PDF страницы «Восточный календарь»: node scripts/make-vostok.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as NABOR from './lib/vostok-listy.mjs';

const P = 'vostochnyy-kalendar';
for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(P, P, c, NABOR);
