// Картинки и PDF страницы «Цепи питания»: node scripts/make-cepi.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/cepi-listy.mjs';

await gotovit();
for (const [papka, n] of Object.entries(NABORY_LISTOV)) await sobrat(papka, papka, process.argv[2], n);
