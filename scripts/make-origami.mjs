// Страница «Оригами из бумаги»: шаги складывания, квадраты с рисунком, раскраски, шаблоны с линиями, туловища, фоны.
// node scripts/make-origami.mjs [часть имени | shagi | scena | obzor <png> <имена через запятую | =часть | scena>]
import { existsSync, mkdirSync } from 'node:fs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { B, C, list, para, sobrat } from './lib/nabor-figur.mjs';
import { kartinki } from './lib/skladki.mjs';
import { pamyatka } from './lib/pamyatka.mjs';
import { FIGURKI, ZAKLADKI } from './lib/origami-okraski.mjs';
import * as S from './lib/origami-listy.mjs';

const DIR = 'site/shablony/origami-iz-bumagi/';
const kad = (id) => kartinki(S.shema(id), { cvet: S.SHEMY[id].cvet });
/** Те, у кого раскраска вышла бы такой же, как у соседа, остаются только цветными. */
const BEZ_RASKRASKI = new Set(['dalmatin', 'kotik-seryy', 'panda', 'volk', 'pesets', 'zayac-rozovyy', 'kosatka', 'babochka-sinyaya', 'lebed', 'stakanchik-arbuz']);
const PARY = [['lisa', 'kotik'], ['arbuz', 'pitstsa'], ['klubnika', 'sova'], ['monstr', 'strashilka']];
const cvet = (razdel, id, listy, kart, name, chto, bez) => [C, ...(bez ? [] : [B])].map((m) => [razdel, `${id}${m === C ? '' : '-raskraska'}`, () => [listy(m)], () => kart(m), `${name}${m === C ? '' : ', раскраска'}`, `${chto}: ${m === C ? 'цветной шаблон' : 'раскраска'}`]);
const figury = (shema) => Object.entries(FIGURKI).filter(([, q]) => q.shema === shema && !q.lyagushka).flatMap(([id, { name }]) => cvet(shema, `origami-${id}`, (m) => S.listFigurki(id, m), (m) => S.kartFigurki(id, m), name, `Оригами «${name}»`, BEZ_RASKRASKI.has(id)));
const obshchee = (id) => { const { name } = S.SHEMY[id]; return [[id, `shablon-${id}`, ...list(() => S.shablon(id)), `${name}, линии сгиба`, `Оригами «${name}»: шаблон с линиями сгиба`], [id, `pamyatka-${id}`, () => [pamyatka(`Оригами: ${name[0].toLowerCase()}${name.slice(1)}`, S.shema(id), S.SHEMY[id].cvet)], () => kad(id)[0][0], `${name}, схема на листе`, `Памятка: оригами «${name}», все шаги на одном листе`]]; };

export const SPISOK = [
  ...Object.keys(S.SHEMY).flatMap((id) => [
    ...(id === 'tyulpan' ? cvet(id, 'origami-tyulpan', S.listTyulpana, (m) => S.kartFigurki('tyulpan', m), 'Тюльпан', 'Оригами «Тюльпан»') : id === 'yolka' ? cvet(id, 'origami-yolka', S.listYolki, (m) => S.kartFigurki('yolka', m), 'Ёлка', 'Оригами «Ёлка»')
      : id === 'zakladka' ? PARY.flatMap((q) => { const name = q.map((x) => ZAKLADKI[x].name).join(' и ').replace('Зелёный монстр и Фиолетовый монстр', 'Два монстра').replace(/ и ([А-Я])/, (_, c) => ` и ${c.toLowerCase()}`); return cvet(id, `zakladki-${q[0]}`, (m) => S.listZakladok(q, m), (m) => S.kartZakladok(q, m), name, `Закладки-уголки «${name}»`); }) : figury(id)),
    ...obshchee(id)]),
  ...Object.entries(S.NABORY6).flatMap(([n, { name, kto }]) => cvet('nabory', `shest-mordochek-${n}`, (m) => S.list6(n, m), (m) => S.kart6(n, m), name, `Шесть мордочек оригами «${kto}»`)),
  ...S.TULOVISHCHA.flatMap((id) => cvet('tulovishcha', `tulovishche-${id}`, (m) => S.tulovishche(id, m), (m) => S.kartTulovishcha(id, m), FIGURKI[id].name, `Туловище для оригами «${FIGURKI[id].name}»`, ['tigr', 'panda', 'volk'].includes(id))),
  ...para('fony', 'fon-more', S.fonMore, 'Море для рыбок', 'Фон «Море» для аппликации оригами'), ...para('fony', 'fon-lug', S.fonLug, 'Луг для бабочек', 'Фон «Луг» для аппликации оригами'),
].map(([r, ...q]) => [r === 'raskraska' ? 'fony' : r, ...q]);

if (process.argv[2] === 'obzor') {
  const { obzor } = await import('./lib/obzor.mjs');
  await obzor(process.argv[3], process.argv[4], SPISOK, { scena: S.scena });
  process.exit(0);
}
mkdirSync(DIR, { recursive: true });
const only = process.argv[2];
const { cards, jobs } = sobrat(SPISOK, only, card, async (pg, id, alt, listy, kartochka) => { await writePdf(pg, `${DIR}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR}${id}.webp`, kartochka()); });
if (!only || only === 'shagi') for (const id of Object.keys(S.SHEMY)) kad(id).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}${id}-shag-${i + 1}.webp`, s)));
if (!only || only === 'shagi') kartinki(S.KVADRAT, { cvet: 'biryuz' }).forEach(([s], i) => jobs.push((pg) => writeWebp(pg, `${DIR}kvadrat-shag-${i + 1}.webp`, s)));
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR}origami-iz-bumagi.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${S.scena()}</svg>`, 1200, 800));
await run(jobs);
if (existsSync(`${DIR}index.html`)) fillPics(`${DIR}index.html`, cards);
console.log('карточек', SPISOK.length, JSON.stringify(Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length]))));
