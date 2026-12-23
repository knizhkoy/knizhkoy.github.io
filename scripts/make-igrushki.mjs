// Ёлочные игрушки из бумаги: site/shablony/igrushki-na-yolku/
// node scripts/make-igrushki.mjs [часть имени | scena | shagi | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { obyom2d, obyomnye } from './lib/girlyandy.mjs';
import { BOLSHIE, bolshaya2, dvoynye, kartBolshoj, konfetaGotova, konfetaS, kristall, kristallGotov, NABORY, naVetkah, podarochek, podarokGotov, pticaGotova, ptichka, scenaIgrushki, shagiDvoynye, shagiKonfeta, shagiPtichka, vykroyki } from './lib/igrushki.mjs';

const DIR = 'site/shablony/igrushki-na-yolku/';
const F = (m) => `<rect width="100" height="100" fill="${m === C ? '#eaf3fb' : '#fff'}"/>`;
const nabor = (razdel, id, name, alt) => para(razdel, `igrushki-${id}`, (m) => dvoynye(id, m), name, alt, (m) => naVetkah(NABORY[id], m));
const ob = (vid) => (m) => F(m) + `<path d="M-2 10Q50 24 102 10" fill="none" stroke="#222" stroke-width=".8"/>` + [[24, 16, 0], [76, 16, 1]].map(([x, y, n]) => `<path d="M${x} ${y - 1}V${y + 14}" stroke="#222" stroke-width=".7"/>${obyom2d(vid, x, y + 38, 24, m, n)}`).join('');

export const SPISOK = [
  ...nabor('nabory', 'shary', 'Шары, шесть форм', 'Ёлочные игрушки из бумаги, шары шести форм: вырезать, согнуть, склеить'),
  ...nabor('nabory', 'ded', 'Дед Мороз и друзья', 'Ёлочные игрушки из бумаги, Дед Мороз и друзья: Снегурочка, зайчик, снегирь'),
  ...nabor('nabory', 'zveryata', 'Зверята', 'Ёлочные игрушки из бумаги, зверята: мишка, зайчик, лиса, пингвин, сова, оленёнок'),
  ...nabor('nabory', 'pryaniki', 'Пряники', 'Ёлочные игрушки из бумаги, пряники: человечек, домик, звезда, ёлочка'),
  ...nabor('nabory', 'retro', 'Как у бабушки', 'Ретро игрушки на ёлку из бумаги: сосулька, часы, домик, шишка, мухомор, рыбка'),
  ...nabor('nabory', 'sladosti', 'Сладости', 'Ёлочные игрушки из бумаги, сладости: трость, леденец, конфета, кекс, мандарин, пончик'),
  ...nabor('nabory', 'zima', 'Зима', 'Ёлочные игрушки из бумаги, зима: снеговик, варежка, шапка, конёк, сапожок, снежинка'),
  ...nabor('nabory', 'transport', 'Машинки и ракета', 'Игрушки на ёлку для мальчиков: паровозик, машина с ёлкой, ракета, самолёт, кораблик, трактор'),
  ...nabor('nabory', 'futbol', 'Футбол', 'Футбольная игрушка на ёлку из бумаги: мяч, футболка, бутса, кубок, перчатка, медаль'),
  ...nabor('nabory', 'imennye', 'С именем', 'Именная игрушка на ёлку из бумаги: место для имени ребёнка'),
  ...nabor('koza', 'koza', 'Козочки и овечка, 2027', 'Коза на ёлку из бумаги, символ 2027 года: козочка, овечка, козлик'),
  ...para('obyomnye', 'igrushka-ptichka', ptichka, 'Птичка, крылья веером', 'Объёмная игрушка на ёлку из бумаги: птичка с крыльями гармошкой', (m) => `${F(m)}<g transform="translate(6 40) scale(.76)">${pticaGotova(0, m)}</g>`),
  ...para('obyomnye', 'igrushka-konfeta-syurpriz', (m) => konfetaS('ng', m), 'Конфета с сюрпризом', 'Игрушка на ёлку из втулки: конфета с подарком внутри', (m) => `${F(m)}<g transform="translate(-5 21) scale(1.1)">${konfetaGotova('ng', m)}</g>`),
  ...para('obyomnye', 'igrushka-konfeta-zimnyaya', (m) => konfetaS('zima', m), 'Конфета зимняя', 'Игрушка на ёлку из втулки: зимняя конфета с подарком внутри', (m) => `${F(m)}<g transform="translate(-5 21) scale(1.1)">${konfetaGotova('zima', m)}</g>`),
  ...para('obyomnye', 'igrushka-podarochek', podarochek, 'Подарочек', 'Объёмная игрушка на ёлку из бумаги: подарок с бантом, развёртка кубика', (m) => `${F(m)}<g transform="translate(2 4) scale(.96)">${podarokGotov(m)}</g>`),
  ...para('obyomnye', 'igrushka-sosulka', kristall, 'Сосульки с гранями', 'Объёмная игрушка на ёлку из бумаги: сосулька с гранями, развёртка', (m) => `${F(m)}<g transform="translate(-20 7) scale(.88)">${kristallGotov(0, m)}</g><g transform="translate(32 7) scale(.88)">${kristallGotov(1, m)}</g>`),
  ...para('obyomnye', 'igrushka-obyomnaya-kolokolchik', (m) => obyomnye('kolokolchiki', m), 'Объёмные колокольчики', 'Объёмные колокольчики на ёлку из бумаги: шесть деталей, согнуть и склеить', ob('kolokolchiki')),
  ...para('obyomnye', 'igrushka-obyomnaya-zvyozdochka', (m) => obyomnye('zvyozdochki', m), 'Объёмные звёздочки', 'Объёмные звёздочки на ёлку из бумаги: шесть деталей, согнуть и склеить', ob('zvyozdochki')),
  ...para('obyomnye', 'igrushka-obyomnaya-kapelka', (m) => obyomnye('kapelki', m), 'Объёмные капельки', 'Объёмные капельки на ёлку из бумаги: шесть деталей, согнуть и склеить', ob('kapelki')),
  ...[['shar', 'Большой шар', 'шар'], ['snegovik', 'Большой снеговик', 'снеговик'], ['domik', 'Большой домик', 'домик'], ['zvezda', 'Большая звезда', 'звезда'], ['konfeta', 'Большая конфета', 'конфета'], ['kozlik', 'Большой козлик', 'козлик'], ['ded-moroz', 'Большой Дед Мороз', 'Дед Мороз']].flatMap(([id, name, chto]) => para('bolshie', `igrushka-bolshaya-${id}`, (m) => bolshaya2(BOLSHIE[id], m), name, `Большая игрушка на уличную ёлку своими руками: ${chto}, лицо и оборот`, (m) => kartBolshoj(BOLSHIE[id], m))),
  ...[['shary', 'Шары', 'шары'], ['zima', 'Зима', 'снеговик, варежка, шапка, снежинка'], ['pryaniki', 'Пряники', 'пряничный человечек, домик, звезда'], ['zveryata', 'Зверята', 'мишка, зайчик, лиса, пингвин'], ['transport', 'Машинки и ракета', 'паровозик, машинка, ракета'], ['koza', 'Козочки', 'коза и овечка']].map(([id, name, chto]) => ['vykroyki', `igrushki-${id}-vykroyka`, ...list(vykroyki, id), name, `Шаблон ёлочной игрушки для вырезания, контур для фетра и фоамирана: ${chto}`]),
];
const SHAGI = () => [...shagiDvoynye(), ...shagiPtichka(), ...shagiKonfeta()];

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: scenaIgrushki, shagi: SHAGI });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kart) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
if (!only || only === 'shagi') SHAGI().forEach((s, i) => jobs.push((pg) => writeWebp(pg, `${DIR}${['igrushka', 'ptichka', 'konfeta'][Math.floor(i / 4)]}-shag-${(i % 4) + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}igrushki-na-yolku.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${scenaIgrushki()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
