// Страница «Коробочка из бумаги»: шаги складывания, коробочки с рисунком на крышке, раскраски, коробочки для склеивания, торт из двенадцати кусочков.
// node scripts/make-korobochka.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, C, list, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/pamyatka.mjs';
import { A4, KVADRAT } from './lib/korobochki-okraski.mjs';
import * as S from './lib/korobochki-listy.mjs';
import * as T from './lib/korobochki-skleit.mjs';
import { scena, scenaTorta } from './lib/korobochki-scena.mjs';

const DIR = 'site/shablony/korobochka-iz-bumagi/';
const kad = (id) => kartinki(S.MODELI[id], { cvet: S.CVETA_SHEM[id] });
const NAZV = { a4: 'Коробочка из листа А4', kvadrat: 'Коробочка из квадрата', klej: 'Коробочка с клеем' };
/** Строки «цветная» и «раскраска» для одного набора. rask — у кого есть раскраска, bez — кого в цвете не показываем. */
const nabor = (razdel, pristavka, spisok, listy, kart, alt, rask) => Object.entries(spisok).flatMap(([id, { name }]) => {
  const pust = id === 'svoya' || id === 'svoy'; const mnogo = (m) => () => [listy(id, m)].flat();
  return [...(pust ? [] : [[razdel, `${pristavka}-${id}`, mnogo(C), () => kart(id, C), name, `${alt} «${name}»: цветной шаблон`]]), ...(pust ? [[`${razdel}-raskraski`, `${pristavka}-${id}`, mnogo(B), () => kart(id, B), name, `${alt} без рисунка: пустой шаблон`]] : rask.includes(id) ? [[`${razdel}-raskraski`, `${pristavka}-${id}-raskraska`, mnogo(B), () => kart(id, B), name, `${alt} «${name}»: раскраска`]] : [])];
});

export const SPISOK = [
  ['shema', 'pamyatka-korobochka-a4', () => [pamyatka(NAZV.a4, S.MODELI.a4, S.CVETA_SHEM.a4)], () => kad('a4')[7][0], 'Из листа А4: схема на одном листе', 'Памятка: коробочка из листа А4 без клея, все шаги'],
  ['shema', 'korobochka-a4-shablon', ...list(S.shablonA4), 'Из листа А4: шаблон со сгибами', 'Коробочка из листа А4: шаблон с линиями сгиба'],
  ['shema-kvadrat', 'pamyatka-korobochka-kvadrat', () => [pamyatka(NAZV.kvadrat, S.MODELI.kvadrat, S.CVETA_SHEM.kvadrat)], () => kad('kvadrat')[7][0], 'Из квадрата: схема на одном листе', 'Памятка: коробочка оригами из квадрата, все шаги'],
  ['shema-kvadrat', 'korobochka-kvadrat-shablon', ...list(S.shablonKvadrat), 'Из квадрата: шаблон со сгибами', 'Коробочка из квадрата: шаблон с линиями сгиба'],
  ['shema-klej', 'korobochka-s-kleem', ...list(S.shablonKlej, C), 'Простая коробочка с клеем', 'Простая коробочка с клеем: цветной шаблон'],
  ['shema-klej', 'korobochka-s-kleem-raskraska', ...list(S.shablonKlej, B), 'Простая коробочка, раскраска', 'Простая коробочка с клеем: раскраска'],
  ...nabor('kvadrat', 'korobochka', KVADRAT, S.listyKvadrat, S.kartKvadrat, 'Коробочка с крышкой', ['kotik', 'shchenok', 'lisa', 'lyagushka', 'podarok', 'serdce', 'snezhinka', 'romashka']),
  ...nabor('a4', 'bolshaya-korobochka', A4, S.listyA4, S.kartA4, 'Коробочка из А4', ['podarok', 'den-rozhdeniya', '8-marta', 'novyy-god', 'sunduk']),
  ...nabor('kubik', 'kubik', T.KUBIKI, T.listKuba, T.kartKuba, 'Кубик-коробочка', ['podarok', 'kotik', 'snegovik', 'igralnyy']),
  ...nabor('podushka', 'podushka', T.PODUSHKI, T.listPodushki, T.kartPodushki, 'Коробочка-подушечка', ['dlya-tebya', 'den-rozhdeniya', '8-marta']),
  ...nabor('piramida', 'piramidka', T.PIRAMIDY, T.listPiramidy, T.kartPiramidy, 'Коробочка-пирамидка', ['yolka', 'vigvam']),
  ...nabor('domik', 'domik', T.DOMIKI, T.listDoma, T.kartDoma, 'Домик-коробочка', ['pryanichnyy', 'izbushka']),
  ...nabor('tort', 'kusochek-torta', T.TORTY, T.listKuska, T.kartKuska, 'Кусочек торта из бумаги', ['klubnika']),
  ['tort', 'pozhelaniya-dlya-torta', () => [T.pozhelaniya(C)], () => T.kartPozhelaniy(false), 'Двенадцать пожеланий', 'Пожелания для торта из бумаги: двенадцать карточек'],
  ['tort', 'svoi-pozhelaniya-dlya-torta', () => [T.pozhelaniya(C, true)], () => T.kartPozhelaniy(true), 'Свои пожелания, пустые', 'Пожелания для торта из бумаги: пустые карточки'],
].map(([r, ...q]) => [({ 'kvadrat-raskraski': 'raskraski', 'a4-raskraski': 'raskraski' })[r] ?? r.replace('-raskraski', ''), ...q]);

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: process.env.TORT ? scenaTorta : scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const id of Object.keys(S.MODELI)) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}korobochka-${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') for (const [imya, risuem] of [['korobochka-iz-bumagi', scena], ['tort-iz-bumagi', scenaTorta]]) jobs.push((pg) => writeScene(pg, `${DIR}${imya}.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${risuem()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
