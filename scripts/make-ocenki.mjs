// Картинки и PDF страницы «Калькулятор оценок»: node scripts/make-ocenki.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as nabor from './lib/ocenki-listy.mjs';

for (const c of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat('kalkulyator-ocenok', 'kalkulyator-ocenok', c, nabor);
