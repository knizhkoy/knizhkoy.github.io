// Страница «Кормушка для птиц своими руками»: картинки по шагам, шаблоны, чертёж, памятки, таблички, листы акции.
// node scripts/make-kormushka.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { list, para, sobrat } from './lib/nabor-figur.mjs';
import { KORMUSHKI, scena } from './lib/kormushka.mjs';
import { appl, blagodarnost, bolshayaTablichka, chertezh, dezhurstvo, domik, gramota, kartAppl, obyavlenie, okoshki, pamyatka, tablichki } from './lib/kormushka-listy.mjs';

const DIR = 'site/shablony/kormushka-dlya-ptic/';
const vid = (id) => KORMUSHKI[id].shagi[3][0];

export const SPISOK = [
  ['shablony', 'shablon-okoshek', ...list(okoshki), 'Окошки в натуральную величину', 'Шаблон окошек для кормушки из бутылки и коробки в натуральную величину'],
  ...para('shablony', 'shablon-kormushki-iz-kartona', domik, 'Домик из картона, 3 листа', 'Шаблон кормушки для вырезания: домик из картона, стенки, дно и крыша', (m) => (m === 'cvet' ? vid('karton') : undefined)),
  ['shablony', 'chertezh-kormushki', () => chertezh(), list(() => chertezh()[0])[1], 'Чертёж с размерами, 2 листа', 'Чертёж деревянной кормушки для птиц с размерами и раскрой деталей'],
  ...para('shablony', 'applikaciya-kormushka', appl, 'Аппликация «Кормушка»', 'Аппликация «Кормушка для птиц»: детали по номерам', kartAppl),
  ...Object.entries(KORMUSHKI).map(([id, q]) => ['pamyatki', `pamyatka-${id}`, () => [pamyatka(id)], () => vid(id), q.korotko, `Памятка: ${q.name.toLowerCase()}, как сделать по шагам`]),
  ...para('tablichki', 'tablichki-na-kormushku', tablichki, 'Пять табличек', 'Таблички на кормушку: «Птичья столовая», «Кормушка пустая?», что можно и нельзя'),
  ...para('tablichki', 'tablichka-stolovaya-dlya-ptic', bolshayaTablichka, 'Большая табличка', 'Табличка «Столовая для птиц» на весь лист'),
  ...para('akciya', 'obyavlenie-pokormite-ptic', obyavlenie, 'Объявление об акции', 'Объявление «Покормите птиц зимой!» с местом для даты'),
  ...para('akciya', 'grafik-dezhurstva-u-kormushki', dezhurstvo, 'График дежурства', 'График дежурства у кормушки на месяц'),
  ...para('akciya', 'gramota-za-kormushku', gramota, 'Грамота за кормушку', 'Грамота за лучшую кормушку для птиц: шаблон'),
  ...para('akciya', 'blagodarnost-za-kormushku', blagodarnost, 'Благодарность', 'Благодарность за участие в акции «Покормите птиц»: шаблон'),
];
// у раскраски домика своей картинки нет: на карточке стоит лист
for (const q of SPISOK) if (q[1] === 'shablon-kormushki-iz-kartona-raskraska') q[3] = list(() => domik('chb')[1])[1];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const [id, q] of Object.entries(KORMUSHKI)) q.shagi.forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}kormushka-dlya-ptic.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
