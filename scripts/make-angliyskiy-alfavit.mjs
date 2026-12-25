// Страница «Английский алфавит»: node scripts/make-angliyskiy-alfavit.mjs [json | listy | vid | karty]; без слова — всё.
import { sobrat } from './lib/azbuka-sborka.mjs';
import * as listy from './lib/angliyskiy-listy.mjs';

await sobrat('angliyskiy-alfavit', 'english-alphabet', process.argv[2], listy);
