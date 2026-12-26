// Картинки и PDF страниц про числа: node scripts/make-chisla.mjs [listy|vid|karty] [rimskie-cifry|chislo-propisyu]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/chisla-listy.mjs';

await gotovit();
const [, , chto, papka] = process.argv;
for (const p of papka ? [papka] : Object.keys(NABORY_LISTOV)) for (const c of chto ? [chto] : ['listy', 'vid', 'karty']) await sobrat(p, p, c, NABORY_LISTOV[p]);
