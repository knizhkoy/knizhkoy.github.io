// Страницы «Диктанты»: node scripts/make-diktanty.mjs [listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import { STRANICY, gotovit } from './lib/diktanty-listy.mjs';

await gotovit();
for (const [papka, nabor] of Object.entries(STRANICY)) await sobrat(papka, papka, process.argv[2], nabor);
