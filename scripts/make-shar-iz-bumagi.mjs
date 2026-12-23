// Новогодний шар из бумаги: site/shablony/shar-iz-bumagi/
// node scripts/make-shar-iz-bumagi.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, bolshoj, C, cvetnye, K, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinka, krupno, razmery } from './lib/kontury.mjs';
import { dlyaFoto2, dlyaFoto6, dorisuj, formy, izDvadcati, izPolosok, izShesti, kartDorisuj, kartDvadcat, kartFoto, kartNomera, kartOkno, kartPolosok, kartProdolzhi, kartShest, kartUkras, kartVeer, kartZhelaniya, naOkno, pary, poNomeram, poSkolko, prodolzhi, scenaShary, shagiDvadcat, shagiPolosok, SHARY, SHK, trafaretShary, ukras, veerom, zhelaniya } from './lib/shar-iz-bumagi.mjs';

const DIR = 'site/shablony/shar-iz-bumagi/';
const KONT = 'Шаблон новогоднего шара для вырезания';
const CHETYRE = ['Шар на дверь', 'Большой новогодний шар'];
const okno = (vid, name, alt) => ['okna', `shar-na-okno-${vid}`, () => [naOkno(vid)], () => kartOkno(vid), name, `Шаблон новогоднего шара на окно, вытынанка ${alt}`];

export const SPISOK = [
  ['kontury', 'shar-kontur-bolshoj', () => [krupno(SHK, K)], () => kartinka(SHK, K), 'Во весь лист, 19 см', `${KONT}: контур на весь лист`],
  ['kontury', 'shar-kontur-4', ...list(poSkolko, 2, 2), '9 см, 4 на листе', `${KONT}: контур 9 см, 4 на листе`],
  ['kontury', 'shar-kontur-6', ...list(poSkolko, 2, 3), '7,5 см, 6 на листе', `${KONT}: контур 7,5 см, 6 на листе`],
  ['kontury', 'shar-kontur-12', ...list(poSkolko, 3, 4), '5,5 см, 12 на листе', `${KONT}: контур 5,5 см, 12 на листе`],
  ['kontury', 'shar-kontur-24', ...list(poSkolko, 4, 6), '3,5 см, 24 на листе', `${KONT}: маленькие, 24 на листе`],
  ['kontury', 'shar-kontur-razmery', ...list(razmery, SHK, [[120], [80, 65], [50, 40, 30]], K), 'Разные размеры', `${KONT}: шесть размеров на одном листе`],
  ['kontury', 'shar-kontur-formy', ...list(formy), 'Шесть форм', `${KONT}: круглый, капля, луковка, овал, волчок, бочонок`],
  ...cvetnye(SHARY),
  bolshoj('shar-iz-4-listov', SHARY[0].fig, C, ...CHETYRE),
  bolshoj('shar-iz-4-listov', SHARY[0].fig, B, ...CHETYRE),
  bolshoj('shar-iz-4-listov', SHK, K, ...CHETYRE),
  ...para('obyomnye', 'shar-iz-polosok', (m) => izPolosok('ng', m), 'Из полосок, с ёлочками', 'Объёмный шар из полосок бумаги, шаблон: 14 полосок с узором', kartPolosok('ng')),
  ...para('obyomnye', 'shar-iz-polosok-zimniy', (m) => izPolosok('zima', m), 'Из полосок, зимний', 'Объёмный шар из полосок бумаги, шаблон: сине-белый', kartPolosok('zima')),
  para('obyomnye', 'shar-iz-polosok-raduga', (m) => izPolosok('raduga', m), 'Из полосок, радуга', 'Объёмный шар из полосок бумаги, шаблон: семь цветов', kartPolosok('raduga'))[0],
  ...para('obyomnye', 'shar-iz-20-krugov', izDvadcati, 'Из двадцати кругов', 'Объёмный шар из бумаги, схема: 20 кругов, согнуть и склеить', kartDvadcat),
  ...para('obyomnye', 'shar-iz-6-krugov', (m) => izShesti(0, m), 'Из шести больших кругов', 'Объёмный новогодний шар из бумаги, шаблон: 6 кругов по 9 см', kartShest(0)),
  para('obyomnye', 'shar-iz-6-krugov-siniy', (m) => izShesti(1, m), 'Из шести кругов, синий', 'Объёмный новогодний шар из бумаги, шаблон: 6 синих кругов', kartShest(1))[0],
  ...para('obyomnye', 'shar-veer', veerom, 'Веером, из гармошки', 'Новогодний шар из бумаги гармошкой, шаблон: две полосы, середина, колпачок', kartVeer),
  ...para('foto', 'shar-dlya-foto-2', dlyaFoto2, 'Для фото 7 см, 2 на листе', 'Шаблон новогоднего шара для фото: 2 на листе', kartFoto(0)),
  ...para('foto', 'shar-dlya-foto-6', dlyaFoto6, 'Для фото 5 см, 6 на листе', 'Шаблон новогоднего шара для фото: 6 на листе', kartFoto(1)),
  okno('snezhinka', 'Со снежинкой', 'со снежинкой'),
  okno('zvezda', 'Со звездой', 'со звездой'),
  okno('yolochki', 'С ёлочками', 'с ёлочками'),
  okno('serdechki', 'С сердечками', 'с сердечками'),
  okno('2027', 'С цифрами 2027', 'с цифрами 2027'),
  ['okna', 'shary-trafaret', ...list(trafaretShary), 'Трафарет для пасты и снега', 'Трафарет новогоднего шара на окно: пять шаров для зубной пасты или искусственного снега'],
  ...para('ukras', 'shar-ukras', ukras, 'Укрась шар: наклей узор', 'Укрась новогодний шар, аппликация для детей: шар и лист с деталями', kartUkras),
  ...para('ukras', 'shary-zhelaniy', zhelaniya, 'Шары желаний', 'Шаблон новогоднего шара для желаний, 4 на листе', kartZhelaniya),
  ...para('ukras', 'shary-najdi-paru', pary, 'Найди пару', 'Игра «Найди пару», новогодние шары: 12 карточек'),
  ['ukras', 'shar-po-nomeram', () => [poNomeram()], kartNomera, 'Раскрась по номерам', 'Новогодний шар, раскраска по номерам для детей'],
  ['ukras', 'shar-prodolzhi-uzor', () => [prodolzhi()], kartProdolzhi, 'Продолжи узор', 'Продолжи узор на новогоднем шаре, задание для детей'],
  ...[['yolochki', 'ёлочки'], ['snezhinki', 'снежинка'], ['vyazanyy', 'вязаный узор']].map(([id, chto]) => ['ukras', `shar-dorisuj-${id}`, () => [dorisuj(id)], () => kartDorisuj(id), `Дорисуй половинку: ${chto}`, `Дорисуй половинку новогоднего шара по клеточкам, ${chto}`]),
];
const SHAGI = () => [...shagiPolosok(), ...shagiDvadcat()];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: scenaShary, shagi: SHAGI });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${['polosy', 'krugi'][Math.floor(i / 4)]}-shag-${(i % 4) + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shar-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaShary()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
