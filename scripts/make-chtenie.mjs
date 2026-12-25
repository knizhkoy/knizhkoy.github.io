// Страницы «Техника чтения»: node scripts/make-chtenie.mjs [listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import { STRANICY, gotovit } from './lib/chtenie-listy.mjs';

await gotovit();
for (const [papka, nabor] of Object.entries(STRANICY)) await sobrat(papka, papka, process.argv[2], nabor);
