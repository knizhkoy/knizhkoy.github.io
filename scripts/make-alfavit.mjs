// Страница «Русский алфавит»: node scripts/make-alfavit.mjs [json | listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as listy from './lib/alfavit-listy.mjs';

await sobrat('alfavit', 'alfavit', process.argv[2], listy);
