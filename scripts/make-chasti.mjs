// Картинки и PDF страниц «Части речи», «Морфологический разбор», «Разбор предложения»: node scripts/make-chasti.mjs [listy|vid|karty] [папка]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV } from './lib/chasti-listy.mjs';

for (const [papka, n] of Object.entries(NABORY_LISTOV)) if (!process.argv[3] || process.argv[3] === papka) await sobrat(papka, papka, process.argv[2], n);
