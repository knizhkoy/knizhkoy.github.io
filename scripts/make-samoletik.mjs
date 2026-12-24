// Страница «Самолётик из бумаги»: шаги складывания, шаблоны с линиями, раскрашенные самолётики, турнир.
// node scripts/make-samoletik.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/pamyatka.mjs';
import { RASKRASKI } from './lib/samoletiki-raskraski.mjs';
import * as S from './lib/samoletiki-listy.mjs';

const DIR = 'site/shablony/samoletik-iz-bumagi/';
const kad = (id) => kartinki(S.mod(id), { cvet: S.MODELI[id].cvet });
const im = Object.entries(S.MODELI);

export const SPISOK = [
  ...im.map(([id, q]) => ['shablony', `samoletik-${id}-shablon`, ...list(() => S.shablon(id)), `«${q.name}», линии сгиба`, `Самолётик «${q.name}»: шаблон с линиями сгиба на листе А4`]),
  ...Object.entries(S.NABOR).flatMap(([id, nabor]) => nabor.flatMap(([r, kontur]) => [C, ...(kontur ? [B] : [])].map((m) => {
    const rn = RASKRASKI[r].name; const n = S.MODELI[id].name;
    return [m === C ? id : 'raskraska', `samoletik-${id}-${r}${m === C ? '' : '-raskraska'}`, () => S.listRaskraski(id, r, m), () => S.kartRaskraski(id, r, m), m === C ? rn : `${rn}, «${n}»`, `Самолётик из бумаги «${n}», ${rn.toLowerCase()}: ${m === C ? 'цветной шаблон' : 'раскраска'}`];
  }))),
  ['turnir', 'tablica-turnira-samoletikov', ...list(S.tablica), 'Таблица турнира', 'Турнир бумажных самолётиков: таблица результатов'],
  ...para('turnir', 'misheni-dlya-samoletikov', S.misheni, 'Мишени, 4 листа', 'Мишени для бумажных самолётиков: 10, 20, 50 и 100 очков', S.kartMisheni),
  ...S.DIPLOMY.flatMap((q) => para('turnir', `diplom-samoletik-${q.id}`, (m) => S.diplom(q, m), q.name, `Диплом «${q.name}» для турнира бумажных самолётиков`, (m) => S.kartDiplom(q, m))),
  ['turnir', 'opyt-s-samoletikami', ...list(S.opyt), 'Опыт для школы', 'Лист опыта: какой бумажный самолётик летит дальше'],
  ...im.map(([id, q]) => ['pamyatki', `pamyatka-samoletik-${id}`, () => [pamyatka(`Самолётик «${q.name}»`, S.mod(id), q.cvet)], () => kad(id).at(-1)[0], `«${q.name}» по шагам`, `Памятка: как сложить самолётик «${q.name}» из бумаги`]),
];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: S.scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const [id] of im) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}samoletik-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${S.scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
