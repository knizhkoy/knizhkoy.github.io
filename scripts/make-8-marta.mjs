// Поделки к 8 Марта: site/shablony/podelki-na-8-marta/ и складные открытки в site/shablony/otkrytka-8-marta/.
// node scripts/make-8-marta.mjs [часть имени | scena | shagi | netakogo | obzor <png> <имена через запятую | =часть | scena | shagi>]
import { existsSync, mkdirSync } from 'node:fs';
import { CSS, text } from './lib/listy.mjs';
import { card, fillPics, run, writePdf, writeScene, writeWebp } from './lib/pechat.mjs';
import { f, kartinka, listikom, vpisat } from './lib/kontury.mjs';
import { cv, lico, na4, o, serdce } from './lib/ukrasheniya.mjs';
import { buketGotov, cvetokG } from './lib/bukety.mjs';
import { cvetok } from './lib/cvety.mjs';
import { at } from './lib/podelki.mjs';
import * as O from './lib/marta-otkrytki.mjs';
import * as D from './lib/marta-podelki.mjs';
import { oblozhka, otkrytka, risunok } from './lib/otkrytka.mjs';

const [C, B] = ['cvet', 'chb'];
const DIR = { podelki: 'site/shablony/podelki-na-8-marta/', otkrytki: 'site/shablony/otkrytka-8-marta/' };

/* ---------- Поделки: [раздел, имя файла, листы, картинка, подпись, alt] ---------- */
const SPISOK = [];
const kart = (x, m) => { if (x.gotov) return O.kvadrat(x.gotov, m); if (x.na4) return na4(x.na4, m); if (x.fig) return kartinka(x.fig[0], x.fig[1] ?? m, m === C && !x.fig[1] ? '#eaf3fb' : '#fff', 5, 0.8); return listikom(x.listy(m)[0]); };
const odin = (razdel, id, x, name, alt, m = C) => SPISOK.push([razdel, id, () => x.listy(m), () => kart(x, m), name, alt]);
const para = (razdel, id, x, name, alt, altB) => { odin(razdel, id, x, name, alt); odin(razdel, `${id}-raskraska`, x, `${name}, раскраска`, altB ?? `${alt}, раскраска`, B); };

for (const [id, name, slovo] of [['krasnoe', 'Платье в горошек', 'красное платье в горошек'], ['goluboe', 'Платье с ромашками', 'голубое платье с ромашками'], ['sirenevoe', 'Платье с сердечками', 'сиреневое платье с сердечками']]) para('otkrytki', `otkrytka-plate-${id}`, O.plate(id), name, `Открытка на 8 Марта «${name}»: ${slovo}, шаблон`, `Открытка на 8 Марта «${name}», раскраска`);
odin('otkrytki', 'otkrytka-plate-svoy-uzor', O.plate('pustoe'), 'Платье, свой узор', 'Открытка-платье на 8 Марта: шаблон, узор рисуют сами', B);
para('otkrytki', 'otkrytka-vaza-s-sekretom', O.vazaSekret, 'Букет с секретом', 'Открытка на 8 Марта: букет с письмом внутри вазы, шаблон', 'Открытка на 8 Марта «Букет с секретом», раскраска');
para('otkrytki', 'otkrytka-obyomnaya-gorshki', O.obyomnaya, 'Объёмная, с горшками', 'Объёмная открытка на 8 Марта с цветами в горшках, шаблон', 'Объёмная открытка на 8 Марта, раскраска');
para('otkrytki', 'otkrytka-sumochka', O.sumochka, 'Сумочка с подарками', 'Открытка-сумочка на 8 Марта, внутри бумажные подарки, шаблон', 'Открытка-сумочка на 8 Марта, раскраска');
para('otkrytki', 'otkrytka-chashka', O.chashka, 'Чашка чая', 'Открытка-чашка на 8 Марта с приглашением на чай, шаблон', 'Открытка-чашка на 8 Марта, раскраска');
para('otkrytki', 'otkrytka-vosmyorka', O.vosmyorka, 'Восьмёрка', 'Открытка на 8 Марта в виде восьмёрки, шаблон', 'Открытка-восьмёрка на 8 Марта, раскраска');
para('otkrytki', 'cvetok-kotoryy-raskryvaetsya', O.naVode, 'Цветок на воде', 'Бумажный цветок, который раскрывается на воде, с поздравлением маме', 'Бумажный цветок, который раскрывается на воде, раскраска');
for (const [id, x] of Object.entries(D.palchiki)) para('malysham', `risuem-palchikami-${id}`, x, x.name, `${x.name} к 8 Марта: ${x.alt}`, `${x.name} к 8 Марта, чёрно-белый шаблон`);
for (const [id, x] of Object.entries(D.applikacii)) para('applikacii', `applikaciya-8-marta-${id}`, x, x.name, `Аппликация на 8 Марта «${x.name}», шаблон с деталями`, `Аппликация на 8 Марта «${x.name}», раскраска`);
for (const [id, x] of Object.entries(D.cifra8)) (x.bez ? odin : para)('cifra', `cifra-8-${id}`, x, x.name, x.alt, x.bez ? undefined : x.altB);
for (const [id, x] of Object.entries(D.medali)) para('medali', `medali-8-marta-${id}`, x, x.name, x.alt, `${x.alt}, раскраска`);
para('korzinki', 'korzinka-iz-bumagi', D.korzinka, 'Корзинка', 'Корзинка из бумаги, шаблон для вырезания');
para('korzinki', 'kulyok-dlya-cvetov', D.kulyok, 'Кулёк для цветов', 'Кулёк из бумаги для цветов и конфет, шаблон');
for (const [id, x] of Object.entries(D.klassu)) para('klass', id.replace('stengazeta', 'stengazeta-8-marta').replace(/^(plakat|flazhki)$/, '$1-8-marta'), x, x.name, x.alt, x.altB);
for (const [id, x] of Object.entries(D.ankety)) para('mama', `anketa-moya-${id}`, x, x.name, x.alt, `${x.name}, чёрно-белая`);
para('mama', 'kupony-mame', D.kupony, 'Купоны маме', 'Купоны маме на 8 Марта: вымою посуду, завтрак, час тишины', 'Купоны маме на 8 Марта, раскраска');

/* ---------- Складные открытки: лист А4 вчетверо ---------- */
const KR = '#e5484d';
/** Линии толще, чтобы в маленьком рисунке не пропали. */
const linii = (s, q) => s.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${Number(w) < 2 ? f(w * q) : w}"`);
const vR = (inner, [x, y, w, h], [X, Y, W, H] = [12, 30, 81, 104]) => { const k = Math.min(W / w, H / h); return `<g transform="translate(${f(X + W / 2 - (x + w / 2) * k)} ${f(Y + H / 2 - (y + h / 2) * k)}) scale(${Number(k.toFixed(4))})">${linii(inner, k < 1 ? k ** -0.55 : 1)}</g>`; };
const fonO = (c, uz = '') => `<clipPath id="fo"><rect x="7" y="7" width="91" height="134.500" rx="5"/></clipPath><g clip-path="url(#fo)"><rect width="105" height="149" fill="${c}"/>${uz}</g>`;
const LUCHI = (c) => Array.from({ length: 16 }, (_, i) => `<path transform="translate(52.500 84) rotate(${i * 22.5})" d="M0 0L-13 -130H13Z" fill="${c}"/>`).join('');
const GOROH = (c) => Array.from({ length: 14 }, (_, r) => Array.from({ length: 9 }, (_, i) => `<circle cx="${i * 12 + (r % 2 ? 6 : 0)}" cy="${6 + r * 11}" r="1.500" fill="${c}"/>`).join('')).join('');
const TRAVA = (c, y) => `<path d="M0 ${y}Q30 ${y - 6} 55 ${y}T105 ${y - 3}V150H0Z" fill="${c}"/>`;
const POLOSKI = (c) => Array.from({ length: 9 }, (_, i) => `<rect x="${i * 12}" y="0" width="6" height="150" fill="${c}"/>`).join('');
const ryad = (ids, y, d, m) => ids.map((id, i) => cvetokG(id, 14 + ((i + 0.5) * 77) / ids.length, y + (i % 2 ? 3 : 0), d, m, 0.45)).join('');
/** Сердце, выложенное цветами. */
const venok = (m) => {
  const t = Array.from({ length: 721 }, (_, i) => { const a = (i * Math.PI) / 360; return [52.5 + 34.4 * Math.sin(a) ** 3, 80 - 2.15 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
  const put = [0]; t.slice(1).forEach(([x, y], i) => put.push(put[i] + Math.hypot(x - t[i][0], y - t[i][1])));
  const n = 18;
  return serdce(52.5, 79, 34, '#ffe3ec', m, 0.4) + Array.from({ length: n }, (_, i) => t[put.findIndex((s) => s >= (put.at(-1) * i) / n)]).map(([x, y], i) => cvetokG(['roza', 'romashka', 'nezabudka', 'pion', 'gerbera', 'yablonya'][i % 6], x, y, i % 2 ? 12.6 : 14.4, m, 0.42, i * 31)).join('') + text('Я тебя', 52.5, 83, 7.2) + text('люблю!', 52.5, 91.5, 7.2);
};
const solnce = (x, y, r, m) => Array.from({ length: 12 }, (_, i) => `<path transform="translate(${x} ${y}) rotate(${i * 30})" d="M-2.600 ${-r - 1.6}L0 ${-r - 8}L2.600 ${-r - 1.6}Z" fill="${cv(m, '#ffc02e')}" ${o(0.45)}/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r}" fill="${cv(m, '#ffd23f')}" ${o(0.55)}/>` + lico(x, y - 1.6, r * 0.32, m, 0.45);
/** [имя, подпись, заголовок, рисунок(вид), фон, цвет заголовка, начало поздравления] */
const SKLAD = [
  ['buket', 'Букет', 'С 8 Марта!', (m) => vR(buketGotov(m, 0.9), [0, 12, 213, 273]), fonO('#fdeaf1', LUCHI('#fbd9e6')), KR, 'Желаю тебе'],
  ['serdce-iz-cvetov', 'Сердце из цветов', 'Любимой маме', venok, fonO('#eaf5fd', GOROH('#cfe6f7')), KR, 'Мама, спасибо тебе за'],
  ['korzinka', 'Корзинка бабушке', 'Любимой бабушке', (m) => vR(D.korzGotova(m), [-66, -122, 132, 150]), fonO('#fff6dc', GOROH('#ffe5a8')), KR, 'Бабушка, спасибо тебе за'],
  ['vosmyorka', 'Восьмёрка', 'С праздником!', (m) => vpisat(D.V_CVET, 20, 30, 65, 104, m, 0.55), fonO('#eaf5fd', LUCHI('#d3eafa')), KR, 'Желаю тебе'],
  ['mimoza', 'Мимоза', 'С 8 Марта!', (m) => vpisat(cvetok('mimoza'), 13, 30, 79, 104, m, 0.55), fonO('#dff0fb', POLOSKI('#d1e8f7')), '#ffc02e', 'Желаю тебе'],
  ['vaza', 'Учителю', 'Любимому учителю', (m) => vR(O.pismo(m, true) + O.vaza(m), [-76, -100, 152, 202]), fonO('#fff3d6', POLOSKI('#ffebc0')), KR, 'Спасибо Вам за'],
  ['tyulpany', 'Воспитателю', 'Воспитателю', (m) => solnce(52.5, 47, 11, m) + D.polyana(m, 13, 92, 135, 68, ['tyulpan', 'tyulpan', 'tyulpan'], 0.55), fonO('#d9effc', TRAVA('#bfe3b4', 116)), KR, 'Спасибо Вам за'],
  ['babochka', 'Сестре', 'Любимой сестре', (m) => vR(D.sobrana('babochka', m), [26, 76, 158, 134], [12, 30, 81, 72]) + ryad(['romashka', 'nezabudka', 'yablonya', 'gerbera'], 119, 21, m), fonO('#eef9ea', TRAVA('#cfe9bd', 108)), '#9a6be0', 'Желаю тебе'],
  ['chashka', 'Подруге', 'Лучшей подруге', (m) => vR(O.chGotova(m), [-60, -38, 136, 124], [12, 52, 81, 82]) + [[34, 44, 6], [52.5, 38, 8], [71, 44, 6]].map(([x, y, r]) => serdce(x, y, r, '#ff8fb0', m, 0.5)).join(''), fonO('#f3f0ff', GOROH('#ddd4fb')), '#9a6be0', 'Желаю тебе'],
  ['plate', 'Самой красивой', 'Самой красивой', (m) => vR(...O.plate('sirenevoe').gotov(m), [12, 32, 81, 76]) + ryad(['yablonya', 'romashka', 'nezabudka', 'yablonya'], 122, 19, m), fonO('#fff6fa', POLOSKI('#ffe9f1')), '#9a6be0', 'Желаю тебе'],
  ['kotyonok', 'Котёнок', 'С 8 Марта!', (m) => vR(D.sobrana('kotyonok', m), [58, 78, 112, 162]), fonO('#fdeaf1', TRAVA('#ffd3e2', 122)), KR, 'Желаю тебе'],
  ['yozhik', 'Ёжик', 'Мамочке', (m) => vR(D.sobrana('yozhik', m), [26, 104, 150, 128], [12, 36, 81, 72]) + ryad(['romashka', 'yablonya', 'romashka', 'yablonya'], 119, 19, m), fonO('#eaf5fd', TRAVA('#cfe9bd', 102)), KR, 'Мама, спасибо тебе за'],
];
const RISUNKI = [
  ['buket-mame', 'Букет маме', 'Любимой маме'], ['mama-i-dochka', 'Мама и дочка', 'Любимой маме'], ['zavtrak-mame', 'Завтрак маме', 'Любимой маме'], ['serdce-cvety', 'Сердце с цветами', 'С 8 Марта!'], ['kotik-s-buketom', 'Котик с букетом', 'С 8 Марта!'], ['medvezhonok-s-tyulpanom', 'Медвежонок с тюльпаном', 'С 8 Марта!'],
  ['babushka-i-vnuchka', 'Бабушка и внучка', 'Любимой бабушке'], ['babushka-pechet-bliny', 'Бабушка печёт блины', 'Любимой бабушке'], ['feya-v-tyulpane', 'Фея в тюльпане', 'Любимой сестре'], ['kotenok-i-cvety', 'Котёнок и цветы', 'С 8 Марта!'], ['tyulpany', 'Тюльпаны', 'С 8 Марта!'], ['', 'Нарисуй сам', 'С 8 Марта!'],
];
/** Что на обложке: для подписи картинки и поиска. */
const CHTO = { buket: 'букет', 'serdce-iz-cvetov': 'маме, сердце из цветов', korzinka: 'бабушке, корзинка с цветами', vosmyorka: 'восьмёрка из цветов', mimoza: 'мимоза', vaza: 'учителю, ваза с цветами', tyulpany: 'воспитателю, тюльпаны и солнце', babochka: 'сестре, бабочка', chashka: 'подруге, чашка чая', plate: 'девочке, платье', kotyonok: 'котёнок с сердцем', yozhik: 'маме, ёжик с цветами' };
const nachalo = (t) => (t === 'Любимой маме' ? 'Мама, спасибо тебе за' : t === 'Любимой бабушке' ? 'Бабушка, спасибо тебе за' : 'Желаю тебе');
const skladnaya = ([, , title, art, fon, cvet, start], m) => otkrytka({ title, art: art(m), start, ...(m === C ? { fon, cvet, podpis: 'Открытку сделал(а)' } : {}) });
const VCHETVERO = [
  ...SKLAD.map((x) => ['cvetnye', `otkrytka-8-marta-cvetnaya-${x[0]}`, () => skladnaya(x, C), x[1], `Открытка на 8 Марта: ${CHTO[x[0]]}, цветная`]),
  ...RISUNKI.map(([id, name, title]) => ['raskraski', `otkrytka-8-marta-raskraska-${id || 'pustaya'}`, () => otkrytka({ title, art: id ? risunok(id, 12, 29, 81, 106.5) : '', start: nachalo(title) }), name, `Открытка-раскраска на 8 Марта: ${name.toLowerCase()}`]),
  ...SKLAD.map((x) => ['raskraski', `otkrytka-8-marta-raskraska-${x[0]}-iz-bumagi`, () => skladnaya(x, B), x[1], `Открытка-раскраска на 8 Марта: ${CHTO[x[0]]}`]),
];

/* ---------- Большая картинка страницы и картинки по шагам ---------- */
const SCENA = () => {
  const G = ({ gotov }, X, Y, W, H, ten = true) => { const [g, [x, y, w, h]] = gotov(C); const k = Math.min(W / w, H / h); return `${ten ? `<ellipse cx="${X + W / 2}" cy="${Y + H - 1}" rx="${f(w * k * 0.46)}" ry="6" fill="#24425c" opacity=".16"/>` : ''}<g transform="translate(${f(X + W / 2 - (x + w / 2) * k)} ${f(Y + H - (y + h) * k)}) scale(${Number(k.toFixed(4))})">${g}</g>`; };
  const list = (x, X, Y, H, a) => { const [g, [bx, by, bw, bh]] = x.gotov(C); const k = H / bh; return `<g transform="translate(${X} ${Y}) rotate(${a}) scale(${Number(k.toFixed(4))}) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})"><rect x="${bx + 2}" y="${by + 3}" width="${bw}" height="${bh}" rx="6" fill="#24425c" opacity=".16"/>${g}</g>`; };
  return `<rect width="540" height="360" fill="#fdf0f4"/>${Array.from({ length: 23 }, (_, i) => `<rect x="${i * 24}" width="12" height="246" fill="#fbe6ee"/>`).join('')}<rect y="240" width="540" height="120" fill="#ecd3b2"/><rect y="240" width="540" height="5" fill="#d9b98f"/>
<path d="M96 8Q270 44 444 8" fill="none" stroke="#8a97a3" stroke-width="1.4"/>${[...'С8МАРТА!'].map((b, i) => { const x = 112 + i * 39 + (i > 1 ? 6 : 0); const t = (x - 96) / 348; return at(x, 7.6 + 72 * t * (1 - t), D.flazhok(b, i, C), (Math.atan((72 * (1 - 2 * (t + 0.048))) / 348) * 180) / Math.PI, 0.36); }).join('')}
${G({ gotov: (m) => O.plate('krasnoe').gotov(m) }, 10, 92, 140, 142)}${list(O.vazaSekret, 212, 164, 172, -3)}${G(O.vosmyorka, 280, 88, 110, 168)}${G(O.obyomnaya, 392, 96, 140, 150, false)}
${G(O.sumochka, 14, 246, 92, 98)}${G(O.chashka, 112, 266, 98, 82, false)}${G(D.korzinka, 216, 230, 108, 122)}${G(D.medali.mame, 334, 262, 62, 84, false)}${G(O.naVode, 408, 262, 116, 88)}`;
};
const SHAGI = () => [...O.shagiObyom().map((g, i) => [`obyomnaya-otkrytka-${i + 1}`, g]), ...O.shagiSekret().map((g, i) => [`buket-s-sekretom-${i + 1}`, g]), ...O.shagiVoda().map((g, i) => [`cvetok-na-vode-${i + 1}`, g])].map(([id, g]) => [id, O.kvadrat(() => g, C)]);

if (process.argv[2] === 'obzor') {
  const { chromium } = await import('@playwright/test');
  const b = await chromium.launch({ channel: 'msedge' });
  const pg = await b.newPage({ viewport: { width: 1900, height: 700 } });
  const kv = (s, w = 262) => `<svg width="${w}" height="${w}" viewBox="0 0 100 100" style="background:#fff">${s}</svg>`;
  const A4 = (s, w = 372) => s.replace(/width="210mm" height="297mm"/, `width="${w}" height="${Math.round(w * 1.4143)}"`);
  const out = process.argv[4].split(',').flatMap((k) => {
    if (k === 'scena') return [`<svg width="1500" height="1000" viewBox="0 0 540 360">${SCENA()}</svg>`];
    if (k === 'shagi') return SHAGI().map(([, s]) => kv(s, 300));
    if (k.startsWith('=')) return [...SPISOK.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(x[3]())), ...VCHETVERO.filter((x) => x[1].includes(k.slice(1)) || x[0] === k.slice(1)).map((x) => kv(oblozhka(x[2]()), 370))];
    return [...SPISOK.filter((x) => x[1] === k).flatMap((x) => x[2]().map((s) => A4(s))), ...VCHETVERO.filter((x) => x[1] === k).map((x) => A4(x[2](), 620))];
  });
  await pg.setContent(`<style>${CSS}body{display:flex;flex-wrap:wrap;gap:6px;background:#888}</style>${out.join('')}`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: process.argv[3], fullPage: true });
  await b.close();
  console.log('на картинке', out.length);
  process.exit(0);
}

/* ---------- Запись ---------- */
Object.values(DIR).forEach((d) => mkdirSync(d, { recursive: true }));
const only = process.argv[2];
const jobs = [];
const cards = {};
for (const [razdel, id, listy, k, label, alt] of SPISOK) {
  (cards[razdel] ??= []).push([DIR.podelki, id, label, alt]);
  if (!only || id.includes(only)) jobs.push(async (pg) => { await writePdf(pg, `${DIR.podelki}${id}.pdf`, alt, listy()); await writeWebp(pg, `${DIR.podelki}${id}.webp`, k()); });
}
for (const [razdel, id, list, label, alt] of VCHETVERO) {
  (cards[razdel] ??= []).push([DIR.otkrytki, id, label, alt]);
  if (!only || id.includes(only)) jobs.push(async (pg) => { const s = list(); await writePdf(pg, `${DIR.otkrytki}${id}.pdf`, alt, [s]); await writeWebp(pg, `${DIR.otkrytki}${id}.webp`, oblozhka(s)); });
}
if (!only || only === 'scena') jobs.push((pg) => writeScene(pg, `${DIR.podelki}podelki-na-8-marta.webp`, `<svg width="1200" height="800" viewBox="0 0 540 360">${SCENA()}</svg>`, 1200, 800));
if (!only || only === 'shagi') SHAGI().forEach(([id, s]) => jobs.push((pg) => writeWebp(pg, `${DIR.podelki}${id}.webp`, s)));
await run(jobs);
/** Карточки для страницы в папке here: соседние файлы — через ../ */
const dlya = (here, list) => list.map(([d, id, label, alt]) => card(`${d === here ? '' : `../${d.split('/').at(-2)}/`}${id}`, label, alt));
const { cvetnye, raskraski, ...podelki } = cards;
for (const [here, razdely] of [[DIR.podelki, { ...podelki, skladnye: [...cvetnye.slice(0, 4), ...raskraski.slice(0, 2)] }], [DIR.otkrytki, { cvetnye, raskraski, 'svoimi-rukami': podelki.otkrytki }]]) if (existsSync(`${here}index.html`)) fillPics(`${here}index.html`, Object.fromEntries(Object.entries(razdely).map(([k, l]) => [k, dlya(here, l)])));
console.log('поделок', SPISOK.length, 'открыток', VCHETVERO.length, Object.fromEntries(Object.entries(cards).map(([k, l]) => [k, l.length])));
