// Страницы о развёртках: готовые листы, плакат, задания и картинки шагов. Чертежи считает site/js/engine/razvertki.js.
// node scripts/make-razvertki.mjs <figur | kuba …> [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { sobrat } from './lib/nabor-figur.mjs';

const [, , kto, only, png, imena] = process.argv;
const { DIR, SPISOK, SHAGI = [], SCENA, KARTINY = [] } = await import(`./lib/razvertki-${kto}.mjs`);
if (only === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(png, imena, SPISOK, { scena: SCENA?.[1] });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const [imya, risunki] of SHAGI) risunki().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${imya}-${i + 1}.webp`, s)));
if (SCENA && (!only || only === 'scena')) jobs.push((pg) => writeScene(pg, `${DIR}${SCENA[0]}.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA[1]()}</svg>`, 1200, 800));
// Прочие большие картинки: имя, рисунок, ширина и высота в точках, поле рисунка
if (!only || only === 'scena') for (const [imya, chto, w, h, pole] of KARTINY) jobs.push((pg) => writeScene(pg, `${DIR}${imya}.webp`, `<svg width="${w}" height="${h}" viewBox="${pole}">${chto()}</svg>`, w, h));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
