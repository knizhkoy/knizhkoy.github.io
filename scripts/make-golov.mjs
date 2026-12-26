// Картинки и PDF страниц с головоломками: node scripts/make-golov.mjs [listy|vid|karty] [sudoku|filvordy|yaponskie-krossvordy]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY_LISTOV, gotovit } from './lib/golov-listy.mjs';

await gotovit();
const [, , chto, papka] = process.argv;
for (const p of papka ? [papka] : Object.keys(NABORY_LISTOV)) for (const c of chto ? [chto] : ['listy', 'vid', 'karty']) await sobrat(p, p, c, NABORY_LISTOV[p]);
