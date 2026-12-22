// Письма от Деда Мороза и к нему: готовые тексты, бланки, конверты, марки, фоны для письма с именем.
// node scripts/make-pisma.mjs [часть имени | fon | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { listikom } from './lib/kontury.mjs';
import { blank, G, gramota, konvert, marki, pismo, vpishi } from './lib/pisma.mjs';
import { naklejka } from './lib/risovannye.mjs';
import { FONY, sostavit, TEKSTY } from '../site/js/engine/pismo.js';

const OT = 'site/shablony/pismo-ot-deda-moroza/';
const K = 'site/shablony/pismo-dedu-morozu/';
const [C, B] = ['cvet', 'chb'];
const IMYA = '______________';
/** Цветной лист и раскраска. */
const para = (dir, razdel, id, sdelat, name, alt) => [C, B].map((m) => [dir, razdel, `${id}${m === C ? '' : '-raskraska'}`, () => [sdelat(m)], () => listikom(sdelat(m)), `${name}${m === C ? '' : ', раскраска'}`, `${alt}${m === C ? '' : ', раскраска'}`]);
const s = (kogo) => (m, fon) => pismo(fon, m, 'ot', { obrashchenie: sostavit(TEKSTY[kogo][1], { imya: IMYA }), tekst: sostavit(TEKSTY[kogo][2], {}), podpis: `${/^Здравствуйте/.test(TEKSTY[kogo][1]) ? 'Ваш' : 'Твой'} Дед Мороз`, data: 'Великий Устюг, 31 декабря 2026 года' });
const gotovoe = (kogo, id, fon, name, alt) => para(OT, 'gotovye', id, (m) => s(kogo)(m, fon), name, alt);

const SPISOK = [
  ...gotovoe('malysh', 'pismo-ot-deda-moroza-malyshu', 'les', 'Малышу, 3–5 лет', 'Письмо от Деда Мороза малышу: готовый текст'),
  ...gotovoe('mladshiy', 'pismo-ot-deda-moroza-6-8-let', 'sani', 'Ребёнку 6–8 лет', 'Письмо от Деда Мороза ребёнку 6–8 лет: готовый текст'),
  ...gotovoe('shkolnik', 'pismo-ot-deda-moroza-shkolniku', 'pochta', 'Школьнику, 9–12 лет', 'Письмо от Деда Мороза школьнику: готовый текст'),
  ...gotovoe('vmeste', 'pismo-ot-deda-moroza-bratyam-i-sestram', 'koza', 'Братьям и сёстрам', 'Письмо от Деда Мороза братьям и сёстрам: готовый текст'),
  ...gotovoe('gruppa', 'pismo-ot-deda-moroza-gruppe', 'terem', 'Группе или классу', 'Письмо от Деда Мороза детям в детский сад и в школу: готовый текст'),
  ...gotovoe('vzroslomu', 'pismo-ot-deda-moroza-vzroslomu', 'svitok', 'Взрослому', 'Письмо от Деда Мороза взрослому: готовый текст'),
  ...gotovoe('proshchalnoe', 'pismo-ot-deda-moroza-proshchalnoe', 'svitok', 'Прощальное', 'Прощальное письмо от Деда Мороза: готовый текст'),
  ...Object.entries(FONY).flatMap(([id, { korotko }]) => [
    [OT, 'blanki', `pismo-blank-${id}`, () => [blank(id, C, 'ot')], () => listikom(blank(id, C, 'ot')), `${korotko}, со строчками`, `Бланк письма от Деда Мороза «${korotko}»: со строчками`],
    [OT, 'blanki', `pismo-blank-${id}-bez-strok`, () => [blank(id, C, 'ot', 'chisto')], () => listikom(blank(id, C, 'ot', 'chisto')), `${korotko}, без строчек`, `Бланк письма от Деда Мороза «${korotko}»: без строчек`],
    [OT, 'blanki', `pismo-blank-${id}-raskraska`, () => [blank(id, B, 'ot')], () => listikom(blank(id, B, 'ot')), `${korotko}, раскраска`, `Бланк письма от Деда Мороза «${korotko}»: раскраска`],
    ...[C, B].map((m) => [K, 'novye', `pismo-dedu-morozu-${id}${m === C ? '' : '-raskraska'}`, () => [blank(id, m, 'k')], () => listikom(blank(id, m, 'k')), `${korotko}${m === C ? '' : ', раскраска'}`, `Письмо Деду Морозу «${korotko}»: ${m === C ? 'цветной бланк' : 'раскраска'}`]),
  ]),
  ...['les', 'sani', 'koza'].flatMap((id) => para(K, 'vpishi', `pismo-dedu-morozu-vpishi-${id}`, (m) => vpishi(id, m), FONY[id].korotko, `Письмо Деду Морозу, где осталось вписать слова: ${FONY[id].korotko.toLowerCase()}`)),
  ...para(OT, 'konvert', 'konvert-ot-deda-moroza', (m) => konvert(m, 'ot'), 'Конверт от Деда Мороза', 'Конверт от Деда Мороза: сложить из листа А4'),
  ...para(OT, 'konvert', 'marki-ot-deda-moroza', marki, 'Марки, штампы, печати', 'Марки, штампы и печати Деда Мороза: вырезать'),
  ...para(OT, 'konvert', 'gramota-ot-deda-moroza', gramota, 'Грамота от Деда Мороза', 'Грамота от Деда Мороза: вписать имя'),
  ...para(K, 'konverty', 'konvert-dedu-morozu-s-zaychikom', (m) => konvert(m, 'k'), 'Конверт с зайчиком', 'Конверт для письма Деду Морозу с зайчиком: сложить из листа А4'),
];

/* ---------- Большие картинки страниц ---------- */
const STOL = `<defs><linearGradient id="st" x2="0" y2="1"><stop stop-color="#7fb3dd"/><stop offset="1" stop-color="#d4e8f7"/></linearGradient></defs><rect width="540" height="360" fill="url(#st)"/>${Array.from({ length: 70 }, (_, i) => { const v = (n) => { const q = Math.sin((i + n) * 12.9898) * 43758.5453; return q - Math.floor(q); }; return `<circle cx="${Math.round(v(1) * 540)}" cy="${Math.round(v(90) * 270)}" r="${(1 + v(300) * 2).toFixed(1)}" fill="#fff" opacity=".85"/>`; }).join('')}<path d="M0 292Q140 270 280 286T540 274V360H0Z" fill="#fff"/>`;
const listok = (svg, x, y, h, a) => `<g transform="translate(${x} ${y}) rotate(${a})" style="filter:drop-shadow(1px 3px 4px #0003)"><svg x="${-h * 0.354}" y="${-h / 2}" width="${h * 0.707}" height="${h}" viewBox="0 0 210 297">${svg.replace(/<svg class="sheet"[^>]*>/, '<g>').replace(/<\/svg>$/, '</g>')}</svg></g>`;
const SCENA = {
  [OT]: () => STOL + listok(pismo('sani', C, 'ot', { obrashchenie: 'Здравствуй, Маша!', tekst: sostavit(TEKSTY.mladshiy[2], { pohvala: 'помогаешь маме' }), podpis: 'Твой Дед Мороз', data: 'Великий Устюг, 31 декабря 2026 года' }), 350, 178, 326, 3) + listok(blank('svitok', C, 'ot'), 466, 196, 236, 9) + naklejka(G('ded'), 116, 346, 292) + naklejka(G('snegir'), 236, 348, 74),
  [K]: () => STOL + listok(blank('les', C, 'k'), 196, 180, 320, -4) + listok(vpishi('koza', C), 366, 186, 300, 5) + naklejka(G('snegurochka'), 482, 350, 250) + naklejka(G('zayac'), 58, 350, 150),
};

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK.map((q) => q.slice(1)), { scena: SCENA[process.argv[5] === 'k' ? K : OT] });
  process.exit(0);
}

for (const d of [OT, K]) mkdirSync(d, { recursive: true });
const only = process.argv[2];
const jobs = [];
const cards = { [OT]: {}, [K]: {} };
for (const [dir, razdel, id, listy, kart, label, alt] of SPISOK) {
  (cards[dir][razdel] ??= []).push(card(id, label, alt));
  if (only && !id.includes(only)) continue;
  jobs.push(async (pg) => { await writePdf(pg, `${dir}${id}.pdf`, alt, listy()); await writeWebp(pg, `${dir}${id}.webp`, kart()); });
}
// Фоны для письма, которое собирается на странице: лист без текста
if (!only || only === 'fon') for (const [dir, kuda] of [[OT, 'ot'], [K, 'k']]) for (const id of Object.keys(FONY)) for (const m of [C, B]) {
  const list = blank(id, m, kuda, 'chisto');
  const f = `${dir}fon-${id}${m === C ? '' : '-raskraska'}`;
  jobs.push(async (pg) => { await writePdf(pg, `${f}.pdf`, 'Письмо', [list]); await writeScene(pg, `${f}.webp`, list.replace(/width="210mm" height="297mm"/, 'width="720" height="1018"'), 720, 1018); });
}
if (!only || only === 'scena') for (const [dir, f] of [[OT, 'pismo-ot-deda-moroza-obrazec'], [K, 'pismo-dedu-morozu-obrazec']]) jobs.push((pg) => writeScene(pg, `${dir}${f}.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA[dir]()}</svg>`, 1200, 800));
await run(jobs);
for (const d of [OT, K]) if (existsSync(`${d}index.html`)) fillPics(`${d}index.html`, cards[d]);
console.log('карточек', SPISOK.length, JSON.stringify(Object.values(cards).map((c) => Object.fromEntries(Object.entries(c).map(([k, l]) => [k, l.length])))));
