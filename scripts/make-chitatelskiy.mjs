// Картинки и PDF страниц «Читательский дневник»: node scripts/make-chitatelskiy.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { gotovit, STRANICY } from './lib/dnevnik-listy.mjs';

await gotovit();
for (const [papka, nabor] of Object.entries(STRANICY)) if (!process.argv[3] || process.argv[3] === papka) await sobrat(papka, papka, process.argv[2], nabor);
