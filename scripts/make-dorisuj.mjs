// Листы и картинки страницы «Дорисуй картинку»: node scripts/make-dorisuj.mjs [раздел | имя листа | shagi | glavnaya]
import { existsSync, mkdirSync } from 'node:fs';
import { glavnaya, LISTY, SHAGI } from './lib/dorisuj.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';

const DIR = 'site/shablony/dorisuj/';
const only = process.argv[2];
mkdirSync(DIR, { recursive: true });
const jobs = Object.entries(LISTY).filter(([id, q]) => !only || only === id || only === q.razdel).map(([id, q]) => async (pg) => { await writePdf(pg, `${DIR}dorisuj-${id}.pdf`, q.alt, q.listy()); await writeWebp(pg, `${DIR}dorisuj-${id}.webp`, q.kart()); });
if (!only || only === 'shagi') SHAGI.forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}dorisuj-shag-${i + 1}.webp`, s())));
if (!only || only === 'glavnaya') jobs.push((pg) => writeScene(pg, `${DIR}dorisuj.webp`, glavnaya(), 1200, 800));
if (!jobs.length) throw new Error(`нет такого листа или раздела: ${only}`);
await run(jobs);
const cards = {};
for (const [id, q] of Object.entries(LISTY)) (cards[q.razdel] ??= []).push(card(`dorisuj-${id}`, q.slova, q.alt));
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
