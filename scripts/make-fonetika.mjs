// Картинки и PDF страницы «Фонетический разбор»: node scripts/make-fonetika.mjs [listy|vid|karty]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABOR } from './lib/fonetika-listy.mjs';

await sobrat('foneticheskiy-razbor', 'foneticheskiy-razbor', process.argv[2], NABOR);
