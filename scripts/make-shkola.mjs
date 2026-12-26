// Картинки и PDF школьных страниц: node scripts/make-shkola.mjs [listy|vid|karty|-] [ключ набора, например srednee]. Наборы – shkola-listy, shkola2-listy и все lib/*-nabor.mjs
import { readdirSync } from 'node:fs';
import { sobrat } from './lib/azbuka-sborka.mjs';
import { NABORY } from './lib/shkola-listy.mjs';
import { NABORY2 } from './lib/shkola2-listy.mjs';

const [chto, kakoy] = process.argv.slice(2);
const svoi = await Promise.all(readdirSync(new URL('./lib/', import.meta.url)).filter((f) => f.endsWith('-nabor.mjs')).map((f) => import(`./lib/${f}`)));
for (const [k, q] of Object.entries(Object.assign({}, NABORY, NABORY2, ...svoi.map((m) => m.NABORY)))) if (!kakoy || kakoy === k) for (const c of chto && chto !== '-' ? [chto] : ['listy', 'vid', 'karty']) await sobrat(q.id, q.id, c, q);
