// Страница «Таблицы Шульте»: node scripts/make-shulte.mjs [listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as listy from './lib/shulte-listy.mjs';

await sobrat('tablicy-shulte', 'tablicy-shulte', process.argv[2], listy);
