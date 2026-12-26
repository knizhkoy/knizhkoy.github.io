// Картинки и PDF школьных калькуляторов: node scripts/make-shkola.mjs [listy|vid|karty|-] [srednee|sistemy|diskriminant|pifagor|istinnost]
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY } from './lib/shkola-listy.mjs';

const [chto, kakoy] = process.argv.slice(2);
for (const [k, q] of Object.entries(NABORY)) if (!kakoy || kakoy === k) for (const c of chto && chto !== '-' ? [chto] : ['listy', 'vid', 'karty']) await sobrat(q.id, q.id, c, q);
