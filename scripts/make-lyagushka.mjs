// Страница «Лягушка из бумаги»: шаги складывания, лягушки с рисунком, раскраски, шаблон со сгибами, игры с прыжками, дипломы.
// node scripts/make-lyagushka.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/pamyatka.mjs';
import { LYAGUSHKI } from './lib/lyagushka-okraski.mjs';
import * as S from './lib/lyagushka-listy.mjs';

const DIR = 'site/shablony/lyagushka-iz-bumagi/';
const SHAGI = { lyagushka: S.shagi(), lyagushonok: S.shagiLyagushonka() };
const kad = (id) => kartinki({ shagi: SHAGI[id] }, { cvet: S.CVET });
/** Раскраска нужна там, где есть что раскрашивать и она не похожа на соседнюю. */
const S_RASKRASKOY = ['zelyonaya', 'kvaksha', 'zhaba', 'drevolaz', 'tsarevna', 'raduga', 'arbuz', 'kosmos'];

export const SPISOK = [
  ['shema', 'lyagushka-shablon', ...list(S.shablon), 'Шаблон со сгибами', 'Прыгающая лягушка из бумаги: шаблон с линиями сгиба'],
  ['shema', 'pamyatka-lyagushka', () => [pamyatka('Прыгающая лягушка', { shagi: SHAGI.lyagushka }, S.CVET)], () => kad('lyagushka')[7][0], 'Схема на одном листе', 'Памятка: прыгающая лягушка из бумаги, все шаги на одном листе'],
  ...Object.entries(LYAGUSHKI).filter(([id, q]) => id !== 'svoya' && !q.gonka).map(([id, { name }]) => ['cvetnye', `lyagushka-${id}`, () => [S.listLyagushki(id, C)], () => S.kartLyagushki(id, C), name, `Прыгающая лягушка из бумаги «${name}»: цветной шаблон`]),
  ...S_RASKRASKOY.map((id) => ['raskraski', `lyagushka-${id}-raskraska`, () => [S.listLyagushki(id, B)], () => S.kartLyagushki(id, B), LYAGUSHKI[id].name, `Прыгающая лягушка из бумаги «${LYAGUSHKI[id].name}»: раскраска`]),
  ['raskraski', 'lyagushka-svoya', () => [S.listLyagushki('svoya', B)], () => S.kartLyagushki('svoya', B), 'Своя лягушка, пустая', 'Прыгающая лягушка из бумаги «Своя лягушка»: придумать узор и раскрасить'],
  ...para('kvadrat', 'lyagushonok', (m) => S.listFigurki('lyagushonok', m), 'Лягушонок', 'Лягушонок из квадрата, оригами', S.kartLyagushonka),
  ...para('igry', 'chetyre-lyagushki', S.chetyre, 'Четыре лягушки с номерами', 'Четыре прыгающие лягушки с номерами для гонок', S.kartChetyre),
  ...para('igry', 'boloto-mishen', S.boloto, 'Болото-мишень', 'Игра «Болото-мишень» для прыгающих лягушек', S.kartBoloto),
  ...para('igry', 'lyagushka-ohotitsya', S.komary, 'Комары, мухи и осы', 'Игра «Лягушка охотится»: карточки с насекомыми', S.kartKomary),
  ['igry', 'merka-dlya-pryzhkov', () => [S.merka(C)], () => S.kartMerka(C), 'Мерка на один метр', 'Мерка для прыжков лягушки: метр из четырёх полосок'],
  ['igry', 'tablica-pryzhkov', ...list(S.tablica), 'Таблица прыжков', 'Соревнование бумажных лягушек: таблица прыжков'],
  ...S.DIPLOMY.flatMap((q) => para('igry', `diplom-lyagushka-${q.id}`, (m) => S.diplom(q, m), q.name, `Диплом «${q.name}» для соревнований бумажных лягушек`, (m) => S.kartDiplom(q, m))),
  ['igry', 'opyt-pryzhok', ...list(S.opyt), 'Опыт с прыжками', 'Лист опыта: какая бумажная лягушка прыгает дальше'],
].map(([r, id, ...q]) => [r === 'raskraska' ? (id.startsWith('lyagushonok') ? 'kvadrat' : 'igry') : r, id, ...q]);

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: S.scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const id of Object.keys(SHAGI)) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}lyagushka-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${S.scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
