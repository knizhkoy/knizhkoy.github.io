// Страница «Словарные слова»: node scripts/make-slovar.mjs [listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as listy from './lib/slovar-listy.mjs';

await listy.gotovit();
await sobrat('slovarnye-slova', 'slovarnye-slova', process.argv[2], listy);
