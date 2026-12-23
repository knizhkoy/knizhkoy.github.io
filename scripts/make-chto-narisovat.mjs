// Листы и картинки страницы «Что нарисовать»: node scripts/make-chto-narisovat.mjs [kubiki | banka | 30-dnej | glavnaya]
import { existsSync, mkdirSync } from 'node:fs';
import { glavnaya, LISTY } from './lib/idei-listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';

const DIR = 'site/shablony/chto-narisovat/';
const only = process.argv[2];
mkdirSync(DIR, { recursive: true });
const jobs = Object.entries(LISTY).filter(([id]) => !only || only === id).map(([id, q]) => async (pg) => { await writePdf(pg, `${DIR}chto-narisovat-${id}.pdf`, q.alt, q.listy()); await writeWebp(pg, `${DIR}chto-narisovat-${id}.webp`, q.kart()); });
if (!only || only === 'glavnaya') jobs.push((pg) => writeScene(pg, `${DIR}chto-narisovat.webp`, glavnaya(), 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, { pechat: Object.entries(LISTY).map(([id, q]) => card(`chto-narisovat-${id}`, q.slova, q.alt)) });
