// Картинки и PDF страницы «Консультации для родителей»: node scripts/make-kons.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABOR, PAPKA, gotovit } from './lib/kons-listy.mjs';

await gotovit();
// Картинка-предпросмотр нужна только подборкам: у отдельной памятки на странице есть свой рисунок
const podborki = NABOR.LISTY.filter((q) => q.r);
for (const chto of process.argv[2] ? [process.argv[2]] : ['listy', 'vid', 'karty']) await sobrat(PAPKA, PAPKA, chto, chto === 'listy' ? NABOR : { ...NABOR, LISTY: podborki });
