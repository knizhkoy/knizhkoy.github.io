// Поделки на Масленицу: site/shablony/podelki-na-maslenitsu/
// node scripts/make-maslenica.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { kartinka, listikom } from './lib/kontury.mjs';
import { na4 } from './lib/ukrasheniya.mjs';
import { kvadrat } from './lib/marta-otkrytki.mjs';
import * as M from './lib/maslenica-podelki.mjs';
import * as PR from './lib/maslenica-prazdnik.mjs';

const [C, B] = ['cvet', 'chb'];
const DIR = 'site/shablony/podelki-na-maslenitsu/';

/** [раздел, имя файла, листы, картинка, подпись, alt] */
const SPISOK = [];
const pole = (g, m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>${g}`;
const kart = (x, m) => { if (x.kart) return pole(x.kart(m), m); if (x.gotov) return kvadrat(x.gotov, m); if (x.na4) return na4(x.na4, m); if (x.fig) return kartinka(x.fig, x.figM ?? m, m === C && !x.figM ? '#eaf3fb' : '#fff', 5, 0.8); return listikom(x.listy(m)[0]); };
const odin = (razdel, id, x, name, alt, m = C) => SPISOK.push([razdel, id, () => x.listy(m), () => kart(x, m), name, alt]);
const para = (razdel, id, x, name, alt) => { odin(razdel, id, x, name, alt); odin(razdel, `${id}-raskraska`, x, `${name}, раскраска`, `${alt}, раскраска`, B); };
const vse = (razdel, prefix, spisok) => { for (const [id, x] of Object.entries(spisok)) (x.bez ? (r, i, q, n, a) => odin(r, i, q, n, a, B) : para)(razdel, `${prefix}${id}`, x, x.name, x.alt); };

para('kukly', 'chuchelo-na-palochke', M.naPalochke, 'Чучело на палочке', 'Чучело Масленицы из бумаги на палочке: перед и спина, шаблон');
para('kukly', 'chuchelo-malenkie', M.malenkie, 'Шесть маленьких', 'Маленькие чучела Масленицы на шпажках: шесть штук на листе, шаблон');
para('kukly', 'kukla-konus', M.konus, 'Кукла-конус', 'Кукла Масленица из бумаги: сарафан-конус, голова и руки, шаблон');
para('kukly', 'kukla-s-yubkoy-garmoshkoy', M.garmoshkaKukla, 'Юбка-гармошка', 'Кукла Масленица из бумаги с юбкой-гармошкой, шаблон');
para('kukly', 'kukla-odevalka', M.odevalka, 'Кукла с нарядами', 'Бумажная кукла Масленица с нарядами: четыре сарафана и платка');
vse('lica', 'lico-', M.lica);
vse('solnyshko', 'solnyshko-', M.solnyshko);
vse('solnyshko', 'solnyshko-shablon-', M.solnceShablon);
for (const [id, x] of Object.entries(M.applikacii)) para('applikacii', `applikaciya-${id}`, x, x.name, `Аппликация на Масленицу «${x.name}», шаблон с деталями`);
for (const [id, x] of Object.entries(M.syurprizy)) para('bliny', `bliny-${id}`, { ...x, kart: M.kartSyurpriz(id) }, x.name, x.alt);
para('bliny', 'igra-blinnaya', M.blinnaya, 'Игра «Блинная»', 'Блины из бумаги с начинками: игра «Блинная», шаблон');
for (const [id, [name]] of Object.entries(M.OBODKI)) para('obodki', `obodok-${id}`, M.obodok(id), name, `Ободок на голову для сценки на Масленицу: ${name.toLowerCase()}, шаблон`);
for (const [razdel, prefix, spisok] of PR.RAZDELY) vse(razdel, prefix, spisok);

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { shagi: () => PR.SHAGI().map(([, s]) => s), scena: PR.SCENA });
  console.log('готово');
  process.exit(0);
}

/* ---------- Запись ---------- */
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [razdel, id, listy, k, label, alt] of SPISOK) {
  (cards[razdel] ??= []).push(card(id, label, alt));
  if (!only || id.includes(only)) jobs.push(async (pg) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, k()); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}podelki-na-maslenitsu.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${PR.SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') PR.SHAGI().forEach(([id, s]) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}.webp`, s)));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, 'листов', SPISOK.reduce((s, x) => s + x[2]().length, 0), JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
