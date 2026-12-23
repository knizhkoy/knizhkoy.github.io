// Шаблон сердца: site/shablony/shablon-serdca/
// node scripts/make-shablon-serdca.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { bolshoj, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinka } from './lib/kontury.mjs';
import { B, bolshoj4, C, chyornye, dva, formy, K, kartLista, kartNadpisi, kartShest, krasnoe, kruzhochki, LICA, listPazla, matryoshka, nadpisi, NRAV, pazl, poDnyam, polovinki, poSkolko, raduga, razmery, rozovoe, SEMYA, sF, shest, SLOVA, soSlovom, trafaretBolshoj, trafaretRazmery, trafaretUzor, uzornye, vesList } from './lib/serdca.mjs';
import { gotovaKorobochka, gotovaOtkrytka, gotovo3d, gotovoIzPolosok, gotovyeLadoshki, IZ_SERDECHEK, izPolosok, izShesti, kart, kartAjris, kartIzSerdechek, kartIzShesti, kartKvadraty, kartOrigami, korobochka, kvadratyOrigami, ladoshkaDobra, ladoshkiKontur, ladoshkiOtkrytka, listAjris, listIzSerdechek, ORIGAMI, otkrytka, scenaSerdca, serdce3d, shagiObyom, shagiPolosok, shemaOrigami } from './lib/serdca-podelki.mjs';

const DIR = 'site/shablony/shablon-serdca/';
const SH = 'Шаблон сердца для вырезания';
const SK = sF();
const odin = (razdel, id, ris, name, alt) => [razdel, id, () => [ris(C)], () => kartLista(ris)(C), name, alt];
const kontur = (id, a, name, alt) => ['kontury', `serdce-kontur-${id}`, () => [poSkolko([SK], ...a)], () => kartLista(() => poSkolko([SK], ...a), 2.6)(K), name, `${SH}: ${alt}`];
const CHETYRE = ['Сердце 41 см', 'Большое сердце'];

export const SPISOK = [
  ['kontury', 'serdce-kontur-bolshoe', () => [vesList(SK, K)], () => kartinka(SK, K), 'Во весь лист, 20 см', `${SH}: контур на весь лист А4`],
  kontur('2', [1, 2, K], '14 см, 2 на листе', 'контур 14 см, 2 на листе'),
  kontur('4', [2, 2, K, true], '10 см, 4 на листе', 'контур 10 см, 4 на листе'),
  kontur('6', [2, 3, K], '9 см, 6 на листе', 'контур 9 см, 6 на листе'),
  kontur('12', [3, 4, K], '6 см, 12 на листе', 'контур 6 см, 12 на листе'),
  kontur('24', [4, 6, K], '4,5 см, 24 на листе', 'маленькие, 24 на листе'),
  kontur('54', [6, 9, K], '3 см, 54 на листе', 'мелкие, 54 на листе'),
  ['kontury', 'serdce-kontur-razmery', () => [razmery()], () => kartLista(razmery, 2.6)(K), '11 размеров, от 2 до 10 см', `${SH}: одиннадцать размеров на одном листе`],
  ['kontury', 'serdce-kontur-odno-v-drugom', () => [matryoshka()], () => kartLista(matryoshka, 2.6)(K), 'Одно в другом, от 2 до 20 см', `${SH}: десять размеров один в другом`],
  ['kontury', 'serdce-kontur-formy', () => [formy()], () => kartLista(formy, 2.6)(K), 'Шесть форм', 'Шаблоны сердец разной формы: обычное, пышное, вытянутое, широкое, как на картах, от руки'],
  ['kontury', 'serdce-polovinka', () => [polovinki()], () => kartLista(polovinki, 2.2)(K), 'Половинка для сгиба', 'Шаблон половины сердца: приложить к сгибу и вырезать'],
  ['kontury', 'serdce-kontur-dvoynoe', () => [vesList(dva(), K)], () => kartinka(dva(), K), 'Двойное сердце', 'Шаблон двойного сердца для вырезания: контур'],
  ['cvetnye', 'serdce-krasnoe', () => [vesList(krasnoe, C)], () => kartinka(krasnoe, C), 'Красное, во весь лист', 'Красное сердце, шаблон для вырезания на весь лист А4'],
  ...[['6', [2, 3], '9 см'], ['12', [3, 4], '6 см'], ['24', [4, 6], '4,5 см']].map(([n, a, sm]) => ['cvetnye', `serdca-krasnye-${n}`, ...list(poSkolko, [krasnoe], ...a, C), `Красные ${sm}, ${n} на листе`, `Красные сердечки для вырезания ${sm}, ${n} на листе`]),
  ['cvetnye', 'serdce-rozovoe', () => [vesList(rozovoe, C)], () => kartinka(rozovoe, C), 'Розовое, во весь лист', 'Розовое сердце, шаблон для вырезания на весь лист А4'],
  ['cvetnye', 'serdca-raznocvetnye-12', ...list(poSkolko, raduga, 3, 4, C), 'Разноцветные, 12 на листе', 'Разноцветные сердечки для вырезания 6 см, 12 на листе'],
  ['cvetnye', 'serdca-raznocvetnye-54', ...list(poSkolko, raduga, 6, 9, C), 'Разноцветные, 54 на листе', 'Маленькие разноцветные сердечки для вырезания, 54 на листе'],
  ['cvetnye', 'serdce-chyornoe', ...list(chyornye), 'Чёрное, 7 штук', 'Чёрное сердце, шаблон для вырезания: силуэты трёх размеров'],
  ...para('cvetnye', 'dva-serdca', (m) => vesList(dva(), m), 'Два сердца', 'Два сердца вместе, шаблон для вырезания', (m) => kartinka(dva(), m)),
  ...para('cvetnye', 'serdca-s-uzorom', (m) => poSkolko(uzornye, 2, 3, m), 'С узором', 'Сердца с узором для вырезания: горошек, полоски, звёздочки, клетка', kartShest(uzornye.map((fig) => ({ fig })), [0, 2, 3, 4])),
  ...para('cvetnye', 'serdca-raznye', (m) => shest(NRAV, m), 'Со стрелой, с крыльями и ещё 4', 'Шаблоны сердец: со стрелой, с крыльями, с лентой, с бантом, с замочком, с пластырем', kartShest(NRAV, [0, 1, 3, 4])),
  ...para('cvetnye', 'serdechki-s-licami', (m) => shest(LICA, m), 'Настроения', 'Сердечки с лицами для детей: рад, влюблён, хитрит, спит, удивлён, смеётся', kartShest(LICA, [0, 1, 4, 5])),
  ...[['mame', ['Любимой', 'маме'], 'Любимой маме', 'маме'], ['babushke', ['Любимой', 'бабушке'], 'Любимой бабушке', 'бабушке'], ['pape', ['Любимому', 'папе'], 'Любимому папе', 'папе']].flatMap(([id, s, name, komu]) => para('nadpisi', `serdce-${id}`, soSlovom(s), name, `Сердце ${komu}: шаблон с надписью «${name}»`, kartLista(soSlovom(s)))),
  ...para('nadpisi', 'serdca-semya', (m) => nadpisi(SEMYA, m), 'Всей семье, 6 на листе', 'Сердечки с надписями: маме, папе, бабушке, дедушке, сестрёнке, братику', kartNadpisi(SEMYA)),
  ...para('nadpisi', 'serdca-so-slovami', (m) => nadpisi(SLOVA, m), 'Тёплые слова, 6 на листе', 'Сердечки с надписями: люблю, спасибо, ты чудо, обнимаю', kartNadpisi(SLOVA)),
  bolshoj('serdce-iz-4-listov', krasnoe, C, ...CHETYRE, true),
  bolshoj('serdce-iz-4-listov', SK, K, ...CHETYRE, true),
  ['bolshie', 'serdce-pazl-iz-4-listov', () => bolshoj4(pazl(12), B), () => kartinka(pazl(12), B), 'Пазл на весь класс, 4 листа', 'Большое сердце-пазл из четырёх листов А4: двенадцать деталей для пожеланий'],
  odin('trafarety', 'serdce-trafaret-bolshoj', trafaretBolshoj, 'Большой, 18 см', 'Трафарет сердца на лист А4'),
  odin('trafarety', 'serdce-trafaret-razmery', trafaretRazmery, 'Тринадцать размеров', 'Трафарет сердечек разных размеров'),
  odin('trafarety', 'serdce-trafaret-uzor', trafaretUzor, 'Сердце из сердечек', 'Трафарет сердца из сердечек на окно или торт'),
  ...para('obyomnye', 'serdce-obyomnoe', izShesti, 'Из шести сердечек', 'Объёмное сердце из бумаги, шаблон: шесть сердечек с горошком', kartIzShesti),
  ...para('obyomnye', 'serdce-3d', serdce3d, 'Сердце 3D', 'Сердце 3D из бумаги, шаблон для склейки: две половинки с клапанами', kart((m) => [gotovo3d(m), [-50, 0, 100, 90]])),
  ...para('obyomnye', 'serdce-iz-polosok', izPolosok, 'Из полосок', 'Сердечко из полосок бумаги, шаблон: полоски четырёх размеров', kart(gotovoIzPolosok, 4)),
  ...para('obyomnye', 'serdce-korobochka', korobochka, 'Коробочка с крышкой', 'Коробочка-сердечко из бумаги, шаблон: дно, крышка и стенки', kart(gotovaKorobochka, 4)),
  ...para('obyomnye', 'serdce-otkrytka', otkrytka(), 'Открытка, раскладная', 'Открытка в виде сердца, шаблон для вырезания, раскладная', kart(gotovaOtkrytka(), 4)),
  ...para('obyomnye', 'serdce-otkrytka-mame', otkrytka('Маме'), 'Открытка маме', 'Открытка-сердечко маме, шаблон для вырезания, раскладная', kart(gotovaOtkrytka('Маме'), 4)),
  ...para('ladoshki', 'serdce-v-ladoshkah', ladoshkiOtkrytka, 'Ладошки с сердцем, открытка', 'Ладошки с сердцем, шаблон поделки: руки открываются, сердце раскрывается гармошкой', kart(gotovyeLadoshki, 4)),
  ['ladoshki', 'ladoshki-kontur', () => [ladoshkiKontur()], () => kartLista(ladoshkiKontur, 2.2)(K), 'Контур, две пары', 'Шаблон детской ладошки для вырезания: левая и правая'],
  ...para('ladoshki', 'ladoshka-dobra', ladoshkaDobra, 'Ладошка добра', 'Ладошка добра, шаблон: сердце на ладони и место для добрых дел', kartLista(ladoshkaDobra)),
  ...Object.entries(IZ_SERDECHEK).flatMap(([id, q]) => para('applikaciya', `iz-serdechek-${id}`, listIzSerdechek(q), q.name, `Аппликация из сердечек: ${q.alt}, шаблон`, kartIzSerdechek(q))),
  ['origami', 'serdechko-origami-shema', ...list(shemaOrigami).slice(0, 1), kartOrigami, 'Схема на одном листе', 'Оригами сердечко из бумаги, схема: восемь шагов'],
  ['origami', 'serdechko-origami-kvadraty', kvadratyOrigami, kartKvadraty, 'Квадраты с линиями сгиба', 'Оригами сердечко: два квадрата с линиями сгиба на обороте'],
  ...[6, 12].flatMap((n) => para('raznoe', `serdce-pazl-${n}`, listPazla(n), `Пазл, ${n} деталей`, `Сердце-пазл, шаблон: ${n} деталей`, (m) => kartinka(pazl(n), m, m === C ? '#fdeef2' : '#fff'))),
  ['raznoe', 'serdce-ajris-folding', () => [listAjris()], kartAjris, 'Айрис-фолдинг', 'Айрис-фолдинг сердце, шаблон: схема полосок по номерам и карточка с окошком'],
  odin('raznoe', 'serdce-365-dnej', () => poDnyam(365, ['Закрашивай по одному', 'сердечку в день.']), 'На 365 дней', 'Сердце на 365 дней: закрашивать по одному сердечку в день'),
  odin('raznoe', 'serdce-30-dnej', () => poDnyam(30, ['Каждый день доброе дело.', 'Готово? Закрась сердечко.']), '30 добрых дел', 'Сердце на 30 дней: закрашивать за доброе дело'),
  ['raznoe', 'serdce-kruzhochki', () => [kruzhochki()], () => kartLista(kruzhochki, 2)(C), 'Укрась сердце', 'Укрась сердце пластилином, пуговицами или пальчиками, шаблон для малышей'],
];
const SHAGI = [['origami', () => ORIGAMI.map(([, s]) => s())], ['polosy', shagiPolosok], ['obyom', shagiObyom]];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: scenaSerdca, shagi: () => SHAGI.flatMap(([, s]) => s()) });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI.forEach(([id, s]) => s().forEach((q, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, q))));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shablon-serdca.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaSerdca()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
