// Гирлянда из бумаги: флажки, колечки, хоровод, фигурки на нитке, объёмные, бусы.
// node scripts/make-girlyandy.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { nozhnicy } from './lib/ukrasheniya.mjs';
import { C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { busy, cepFigurok, cepochka, FIGURKI, flazhki, garmoshka, horovod, horovodRyad, kolechki, nanitke, naVerevke, nitkaS, obyom2d, obyomnye, pustye, shagiHorovod, shagiKolechki, shagiObyom } from './lib/girlyandy.mjs';

const DIR = 'site/shablony/girlyanda-iz-bumagi/';
const F = (m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>`;
/** Готовый вид на карточке. */
const ryadFlazhkov = (vid, nabor) => (m) => F(m) + naVerevke(-4, 104, 12, 7, vid, nabor, 4, 25, 22, m) + `<g transform="translate(0 38)">${naVerevke(-4, 104, 12, 7, vid, nabor === 'ng' ? 'ng' : nabor, 4, 25, 22, m)}</g>`;
const cep = (nabor) => (m) => F(m) + cepochka(-6, 106, 14, 20, 9, 10, nabor, m) + `<g transform="translate(0 44)">${cepochka(-6, 106, 10, 16, 9, 10, nabor, m)}</g>`;
const nit = (id, n = 3) => (m) => F(m) + nitkaS(-2, 102, 8, 4, FIGURKI[id].slice(0, n), 36, m) + nitkaS(-2, 102, 54, 4, FIGURKI[id].slice(n, 2 * n), 36, m);
const ob = (vid) => (m) => F(m) + `<path d="M-2 10Q50 24 102 10" fill="none" stroke="#222" stroke-width=".8"/>` + [[24, 16, 0], [76, 16, 1]].map(([x, y, n]) => `<path d="M${x} ${y - 1}V${y + 14}" stroke="#222" stroke-width=".7"/>${obyom2d(vid, x, y + 36, 23, m, n)}`).join('');

export const SPISOK = [
  ...para('novyy-god', 'girlyanda-flazhki-novogodnie', (m) => flazhki('ugol', 'ng', m), 'Новогодние флажки', 'Гирлянда из флажков, новогодняя: вырезать и повесить на нитку', ryadFlazhkov('ugol', 'ng')),
  ...para('novyy-god', 'girlyanda-lampochki', (m) => nanitke(FIGURKI.lampochki, 4, m), 'Лампочки', 'Гирлянда из бумажных лампочек: вырезать и повесить на нитку', nit('lampochki', 4)),
  ...para('novyy-god', 'girlyanda-shary', (m) => nanitke(FIGURKI.shary, 2, m), 'Ёлочные шары', 'Гирлянда из бумажных ёлочных шаров: вырезать и повесить на нитку', nit('shary')),
  ...para('novyy-god', 'girlyanda-sapozhki', (m) => nanitke(FIGURKI.sapozhki, 2, m), 'Сапожки для подарков', 'Гирлянда из новогодних сапожков: вырезать и повесить на нитку', nit('sapozhki')),
  ...para('novyy-god', 'girlyanda-pryaniki', (m) => nanitke(FIGURKI.pryaniki, 2, m), 'Пряничные человечки', 'Гирлянда из пряничных человечков: вырезать и повесить на нитку', nit('pryaniki')),
  ...para('novyy-god', 'girlyanda-assorti', (m) => nanitke(FIGURKI.assorti, 2, m), 'Новогоднее ассорти', 'Новогодняя гирлянда ассорти: шар, ёлка, звезда, сапожок, пряник, конфета', nit('assorti')),
  ...para('kolechki', 'girlyanda-kolechki-novogodnie', (m) => kolechki('ng', m), 'Новогодняя цепочка', 'Гирлянда из колечек, новогодняя: полоски с узором', cep('ng')),
  ...para('kolechki', 'girlyanda-kolechki-zimnie', (m) => kolechki('zima', m), 'Зимняя цепочка', 'Гирлянда из колечек, зимняя: полоски с узором', cep('zima')),
  ...para('kolechki', 'girlyanda-kolechki-raduga', (m) => kolechki('raduga', m), 'Радужная цепочка', 'Гирлянда из колечек, радужная: полоски с узором', cep('raduga')),
  ...[['chelovechki', 'Человечки'], ['yolochki', 'Ёлочки'], ['snegoviki', 'Снеговики'], ['zvyozdochki', 'Звёздочки'], ['serdechki', 'Сердечки'], ['mishki', 'Мишки']].map(([id, name]) => ['horovod', `girlyanda-garmoshka-${id}`, () => [garmoshka(id)], () => `${F(C)}<g transform="translate(2 6) scale(.52)">${cepFigurok(id, 4, C)}</g>`, `${name}, гармошкой`, `Гирлянда ${name.toLowerCase()} гармошкой: сложить и вырезать`]),
  ...[['rebyata', 'Ребята держатся за руки', 'хоровод ребят'], ['snegoviki', 'Хоровод снеговиков', 'хоровод снеговиков'], ['yolochki', 'Хоровод ёлочек', 'хоровод ёлочек']].flatMap(([id, name, alt]) => para('horovod', `girlyanda-horovod-${id}`, (m) => horovod(id, m), name, `Гирлянда, ${alt}: вырезать одним куском`, (m) => `${F(m)}<g transform="translate(2 6) scale(.46)">${horovodRyad(id, 3, 69, 88, m)}</g><g transform="translate(2 52) scale(.46)">${horovodRyad(id, 3, 69, 88, m, 1)}</g>`)),
  ...para('obyomnaya', 'girlyanda-obyomnye-shariki', (m) => obyomnye('shariki', m), 'Объёмные шарики', 'Объёмная гирлянда, шарики из кругов: вырезать, согнуть и склеить', ob('shariki')),
  ...para('obyomnaya', 'girlyanda-obyomnye-yolochki', (m) => obyomnye('yolochki', m), 'Объёмные ёлочки', 'Объёмная гирлянда, ёлочки: вырезать, согнуть и склеить', ob('yolochki')),
  ...para('obyomnaya', 'girlyanda-obyomnye-serdechki', (m) => obyomnye('serdechki', m), 'Объёмные сердечки', 'Объёмная гирлянда, сердечки: вырезать, согнуть и склеить', ob('serdechki')),
  ...para('prazdnik', 'girlyanda-flazhki-prazdnichnye', (m) => flazhki('ugol', 'prazdnik', m), 'Флажки на любой праздник', 'Гирлянда из флажков на любой праздник: вырезать и повесить на нитку', ryadFlazhkov('ugol', 'prazdnik')),
  ...para('prazdnik', 'girlyanda-flazhki-den-rozhdeniya', (m) => flazhki('hvost', 'den', m), 'Флажки на день рождения', 'Гирлянда из флажков на день рождения: вырезать и повесить на нитку', ryadFlazhkov('hvost', 'den')),
  ...para('prazdnik', 'girlyanda-flazhki-zimnie', (m) => flazhki('krug', 'zima', m), 'Зимние флажки', 'Гирлянда из круглых флажков, зимняя: вырезать и повесить на нитку', ryadFlazhkov('krug', 'zima')),
  ...para('prazdnik', 'girlyanda-sladosti', (m) => nanitke(FIGURKI.sladosti, 2, m), 'Сладости и шарики', 'Гирлянда на день рождения, кексы, конфеты и шарики: вырезать и повесить на нитку', nit('sladosti')),
  ...para('prazdnik', 'girlyanda-zvyozdy', (m) => nanitke(FIGURKI.zvyozdy, 2, m), 'Весёлые звёзды', 'Гирлянда из весёлых звёзд: вырезать и повесить на нитку', nit('zvyozdy')),
  ...para('prazdnik', 'girlyanda-busy-novogodnie', (m) => busy('ng', m), 'Новогодние бусы', 'Гирлянда из кружков, новогодние бусы: вырезать и приклеить на нитку'),
  ...para('prazdnik', 'girlyanda-busy-raznotsvetnye', (m) => busy('prazdnik', m), 'Разноцветные бусы', 'Гирлянда из кружков, разноцветные бусы: вырезать и приклеить на нитку'),
  ...[['ugol', 'treugolnye', 'Треугольные, пустые', 'Шаблон треугольных флажков для гирлянды'], ['hvost', 's-hvostikami', 'С хвостиками, пустые', 'Шаблон флажков с хвостиками для гирлянды'], ['krug', 'kruglye', 'Круглые, пустые', 'Шаблон круглых флажков для гирлянды']].map(([v, id, name, alt]) => ['pustye', `girlyanda-flazhki-${id}`, ...list(pustye, v), name, `${alt}: пустые, вписать буквы или раскрасить`]),
];
const SHAGI = () => [...shagiKolechki(nozhnicy), ...shagiObyom(nozhnicy), ...shagiHorovod(nozhnicy)];
const SCENA = () => `<defs><linearGradient id="gs" x2="0" y2="1"><stop stop-color="#fdf1dd"/><stop offset="1" stop-color="#fbe6c8"/></linearGradient></defs><rect width="540" height="360" fill="url(#gs)"/><rect y="306" width="540" height="54" fill="#d9a970"/><path d="M0 306H540" stroke="#b9854c" stroke-width="2"/>` +
  naVerevke(-20, 560, 16, 22, 'ugol', 'ng', 9, 58, 50, C) + nitkaS(-20, 560, 100, 14, [...FIGURKI.assorti, FIGURKI.lampochki[1], FIGURKI.lampochki[2]], 62, C) + cepochka(-14, 554, 194, 20, 19, 19, 'ng', C) +
  [[60, 0, 'shariki'], [476, 1, 'shariki']].map(([x, n, v]) => obyom2d(v, x, 262, 28, C, n)).join('') + `<g transform="translate(126 238) scale(1.03)">${horovodRyad('rebyata', 4, 69, 88, C)}</g>`;

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA, shagi: SHAGI });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${['kolechki', 'obyom', 'horovod'][Math.floor(i / 4)]}-shag-${(i % 4) + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}girlyanda-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
