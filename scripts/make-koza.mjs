// Шаблоны козы и овечки — символ 2027 года: контуры, цветные, размеры, трафареты на окно, большие из четырёх листов, гирлянда, раскраски.
// node scripts/make-koza.mjs [часть имени | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { P, sheet } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { izChetyryoh, kartinka, krupno, listikom, razmery, setka, trafaret, vpisat } from './lib/kontury.mjs';
import { na4, tenPod } from './lib/ukrasheniya.mjs';
import { naklejka, risovannaya, sUshkom } from './lib/risovannye.mjs';

const DIR = 'site/shablony/shablon-kozy/';
const [K, C, B] = ['kontur', 'cvet', 'chb'];
/** имя листа, рисунок, подпись, «шаблон …» */
const GEROI = [
  ['koza-s-rogami', 'profil', 'Коза с рогами', 'козы с большими рогами'],
  ['koza-s-kolokolchikom', 'kolokolchik', 'Козочка с колокольчиком', 'козочки с колокольчиком'],
  ['koza-ognennaya', 'ognennaya', 'Огненная коза', 'огненной козы'],
  ['koza-s-podarkom', 'kozlik', 'Козлик с подарком', 'козлика в шапке и с подарком'],
  ['koza-golova', 'golova', 'Голова козы', 'головы козы'],
  ['ovechka-s-bantom', 'ovechka', 'Овечка с бантом', 'овечки с бантом'],
  ['ovechka-barashek', 'barashek', 'Барашек в шарфе', 'барашка в шарфе'],
  ['ovechka-golova', 'golova-ovechki', 'Голова овечки', 'головы овечки'],
].map(([id, ris, name, kogo]) => ({ id, name, kogo, fig: risovannaya('kozy', ris) }));
const g = (id) => GEROI.find((x) => x.id === id).fig;
const VSE = GEROI.map((x) => x.fig);

/** Одна большая и две поменьше; высокому герою отдаём весь лист. */
const bolshaya = (fig, m) => (fig.h > fig.w * 1.2 ? krupno(fig, m) : sheet(P, vpisat(fig, 11, 9, 188, 176, m, 0.9) + [11, 107].map((x) => vpisat(fig, x, 193, 92, 87, m, 0.7)).join('')));
const girlyanda = (figury, m) => sheet(P, figury.map((fig, i) => sUshkom(fig, 10 + (i % 2) * 98, 9 + Math.floor(i / 2) * 92, 92, 88, m)).join(''));
const list = (sdelat, ...a) => [() => [sdelat(...a)], () => listikom(sdelat(...a))];
const para = (razdel, id, sdelat, name, alt) => [C, B].map((m) => [m === C ? razdel : 'raskraska', `${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)], () => listikom(sdelat(m)), `${name}${m === C ? '' : ', раскраска'}`, `${alt}${m === C ? '' : ', раскраска'}`]);
const OKNO4 = [[16, 14, 84, 122], [110, 14, 84, 122], [16, 148, 84, 122], [110, 148, 84, 122]];
const bolshoj = (id, fig, m, slova, alt, bok) => ['bolshie', `${id}${{ [K]: '-kontur', [C]: '', [B]: '-raskraska' }[m]}`, () => izChetyryoh(fig, m, 1.4, bok), () => na4(fig, m, bok), `${slova}${{ [K]: ', контур', [C]: '', [B]: ', раскраска' }[m]}, 4 листа`, `${alt} из четырёх листов А4${{ [K]: ': контур', [C]: '', [B]: ', раскраска' }[m]}`];

const SPISOK = [
  ...GEROI.filter((x) => x.id !== 'ovechka-barashek').map(({ id, name, kogo, fig }) => ['kontury', `${id}-kontur`, () => [bolshaya(fig, K)], () => kartinka(fig, K), name, `Шаблон ${kogo} для вырезания: контур`]),
  ...GEROI.flatMap(({ id, name, kogo, fig }) => [C, B].map((m) => [m === C ? 'cvetnye' : 'raskraska', `${id}${m === C ? '' : '-raskraska'}`, () => [bolshaya(fig, m)], () => kartinka(fig, m), `${name}${m === C ? '' : ', раскраска'}`, `Шаблон ${kogo} для вырезания: ${m === C ? 'цветной' : 'раскраска'}`])),
  ...para('cvetnye', 'koza-vse-na-liste', (m) => setka(VSE, 2, 4, m), 'Все на одном листе', 'Восемь козочек и овечек на одном листе'),
  ...para('cvetnye', 'koza-dvenadcat-na-liste', (m) => setka([...VSE, ...['koza-ognennaya', 'koza-s-kolokolchikom', 'ovechka-s-bantom', 'koza-s-podarkom'].map(g)], 3, 4, m), 'Двенадцать маленьких', 'Двенадцать маленьких козочек и овечек на листе'),
  ['razmery', 'koza-razmery', ...list(razmery, g('koza-s-rogami'), [[100, 70], [80, 60, 30], [50, 50, 50]], K), 'Коза, от 3 до 10 см', 'Шаблон козы в разных размерах: от 3 до 10 сантиметров'],
  ['razmery', 'koza-razmery-kozochka', ...list(razmery, g('koza-s-kolokolchikom'), [[100, 70], [80, 60, 30], [50, 50, 50]], K), 'Козочка, от 3 до 10 см', 'Шаблон козочки в разных размерах: от 3 до 10 сантиметров'],
  ['razmery', 'koza-6-na-liste', ...list(setka, [g('koza-s-kolokolchikom')], 2, 3, K), 'Шесть на листе', 'Шесть одинаковых козочек на листе: шаблон'],
  ['razmery', 'koza-24-na-liste', ...list(setka, [g('koza-s-rogami')], 4, 6, K, 0.5), 'Двадцать четыре на листе', 'Двадцать четыре маленькие козы на листе: шаблон'],
  ['razmery', 'ovechka-razmery', ...list(razmery, g('ovechka-s-bantom'), [[100, 70], [80, 60, 30], [50, 50, 50]], K), 'Овечка, от 3 до 10 см', 'Шаблон овечки в разных размерах: от 3 до 10 сантиметров'],
  ['razmery', 'ovechka-6-na-liste', ...list(setka, [g('ovechka-s-bantom')], 2, 3, K), 'Шесть овечек на листе', 'Шесть одинаковых овечек на листе: шаблон'],
  ['razmery', 'ovechka-15-na-liste', ...list(setka, [g('ovechka-s-bantom')], 3, 5, K, 0.5), 'Пятнадцать овечек на листе', 'Пятнадцать маленьких овечек на листе: шаблон'],
  ['trafarety', 'koza-trafaret-bolshoy', ...list(trafaret, [g('koza-s-rogami'), g('koza-s-kolokolchikom')], [[15, 14, 180, 168], [62, 194, 86, 80]]), 'Большая и маленькая', 'Трафарет козы на окно: большая и маленькая'],
  ['trafarety', 'koza-trafaret-ognennaya', ...list(trafaret, [g('koza-ognennaya')], [[18, 36, 174, 200]]), 'Огненная коза', 'Трафарет огненной козы на окно'],
  ['trafarety', 'koza-trafaret-s-podarkom', ...list(trafaret, [g('koza-s-podarkom')], [[25, 14, 160, 254]]), 'Козлик с подарком', 'Трафарет на окно: козлик с подарком'],
  ['trafarety', 'koza-trafaret-golova', ...list(trafaret, [g('koza-golova'), g('ovechka-golova')], [[30, 12, 150, 132], [30, 152, 150, 122]]), 'Голова козы и овечки', 'Трафарет головы козы и овечки'],
  ['trafarety', 'koza-trafaret-chetyre', ...list(trafaret, ['koza-s-rogami', 'koza-s-kolokolchikom', 'koza-ognennaya', 'ovechka-s-bantom'].map(g), OKNO4), 'Четыре поменьше', 'Трафарет на окно: три козочки и овечка'],
  bolshoj('koza-bolshaya-ognennaya', g('koza-ognennaya'), C, 'Огненная коза', 'Большая огненная коза', true),
  bolshoj('koza-bolshaya-ognennaya', g('koza-ognennaya'), B, 'Огненная коза', 'Большая огненная коза', true),
  bolshoj('koza-bolshaya-s-podarkom', g('koza-s-podarkom'), C, 'Козлик с подарком', 'Большой козлик с подарком'),
  bolshoj('koza-bolshaya-s-podarkom', g('koza-s-podarkom'), B, 'Козлик с подарком', 'Большой козлик с подарком'),
  bolshoj('koza-bolshaya-s-rogami', g('koza-s-rogami'), K, 'Коза с рогами', 'Большая коза с рогами', true),
  bolshoj('ovechka-bolshaya', g('ovechka-s-bantom'), C, 'Овечка', 'Большая овечка', true),
  ...para('girlyanda', 'koza-girlyanda', (m) => girlyanda(['koza-s-kolokolchikom', 'koza-ognennaya', 'koza-s-podarkom', 'ovechka-s-bantom', 'koza-s-rogami', 'ovechka-barashek'].map(g), m), 'Гирлянда', 'Гирлянда из козочек и овечек'),
];

const SCENA = () => {
  const sl = (i) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const sneg = Array.from({ length: 80 }, (_, i) => `<circle cx="${Math.round(sl(i + 1) * 540)}" cy="${Math.round(sl(i + 200) * 210)}" r="${(1 + sl(i + 400) * 2.2).toFixed(1)}" fill="#fff" opacity=".85"/>`).join('');
  const el = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 -8H4V4H-4Z" fill="#8a5a3a"/>${[[0, -78, 20], [0, -58, 27], [0, -36, 34]].map(([a, b, w]) => `<path d="M${a} ${b}L${w} ${b + 32}H${-w}Z" fill="#3f9d6b"/><path d="M${a} ${b}L${w * 0.45} ${b + 14.4}Q0 ${b + 20} ${-w * 0.45} ${b + 14.4}Z" fill="#fff"/>`).join('')}</g>`;
  const st = (id, x, y, h) => { const fig = g(id); return tenPod(x, y - 2, (fig.w * h) / fig.h * 0.42, 7) + naklejka(fig, x, y, h); };
  return `<defs><linearGradient id="nebo" x2="0" y2="1"><stop stop-color="#5a9bd8"/><stop offset="1" stop-color="#cfe7f8"/></linearGradient></defs><rect width="540" height="360" fill="url(#nebo)"/>${sneg}<path d="M0 196Q150 160 300 190T540 176V360H0Z" fill="#e4f0fa"/>${el(40, 214, 1.1)}${el(502, 206, 1.25)}${el(300, 196, 0.8)}${el(236, 200, 0.62)}<path d="M0 262Q140 236 300 256T540 246V360H0Z" fill="#fff"/>
  ${st('koza-s-rogami', 128, 232, 122)}${st('ovechka-barashek', 474, 212, 90)}
  ${st('koza-s-kolokolchikom', 82, 346, 122)}${st('koza-s-podarkom', 248, 348, 200)}${st('koza-ognennaya', 386, 350, 146)}${st('ovechka-s-bantom', 490, 352, 82)}`;
};

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: SCENA });
  process.exit(0);
}

mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [razdel, id, listy, kart, label, alt] of SPISOK) {
  (cards[razdel] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kart()); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}shablon-kozy.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));
