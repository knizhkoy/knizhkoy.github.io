// Картинки и PDF четырёх страниц «Разбор слова по составу»: node scripts/make-sostav.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { STRANICY } from './lib/sostav-listy.mjs';

for (const [papka, nabor] of Object.entries(STRANICY)) await sobrat(papka, papka, process.argv[2], nabor);
