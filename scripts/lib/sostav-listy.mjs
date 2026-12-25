// Листы страниц «Разбор слова по составу»: памятка, таблицы приставок и суффиксов, карточки и задания по классам с ответами.
import { vSvg } from '../../site/js/engine/list.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { nayti } from '../../site/js/engine/sostav.js';
import { VIDY, shirinaSlova, slovo } from '../../site/js/engine/sostav-list.js';
import { SLOVA } from '../../site/js/engine/sostav-slova.js';
import { P, rule, sheet, text } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { karandash, stol } from './stol.mjs';
import { SHAPKA, abzac, f1, naStole, razbit, vpisat, zagolovok } from './listy-teksta.mjs';
import { PRISTAVKI, SUFFIKSY, ZADANIYA } from './sostav-zadaniya.mjs';

const vz = (s) => { const q = nayti(SLOVA, s); if (!q) throw new Error(`нет слова ${s}`); return q; };
const list = (l) => sheet(P, tekst(vSvg(l.filter((q) => q.t !== 'книжкой.рф'))));
/** Слово со знаками на листе. */
const mz = (q, x, y, size, w = 200, tolko) => { const r = typeof q === 'string' ? { r: q, ch: '' } : q; return tekst(vSvg(slovo(r, x, y, f1(Math.min(size, (size * w) / shirinaSlova(r.r, size))), tolko))); };

/* ---------- Памятка и таблицы ---------- */
const PORYADOK = [
  ['Прочитай слово. Какая это часть речи?', 'Подорожник: что? Имя существительное.'],
  ['Найди окончание: измени слово', 'Подорожник, подорожника, подорожнику. Окончание нулевое.'],
  ['Отметь основу: всё слово без окончания', 'Основа: подорожник.'],
  ['Найди корень: подбери родственные слова', 'Дорога, дорожка, придорожный. Корень дорож.'],
  ['Найди приставку: она стоит перед корнем', 'Приставка по-.'],
  ['Найди суффикс: он между корнем и окончанием', 'Суффикс -ник, как в слове «лесник».'],
];
const pamyatka = () => sheet(P, `${zagolovok('Разбор слова по составу', 'Памятка: делай по порядку')}
${PORYADOK.map((q, i) => { const y = 45 + i * 25; return `<circle cx="21" cy="${y}" r="7.5" fill="#ffd200" stroke="#222" stroke-width=".6"/>${text(i + 1, 21, y + 3, 8.4)}${vpisat(q[0], 34, y - 0.5, 6.6, 164, 'b l')}${vpisat(q[1], 34, y + 7.6, 5.4, 164, 's l')}`; }).join('')}
<rect x="12" y="192" width="186" height="46" rx="3" fill="#fff6d6"/>${mz(vz('подорожник'), 34, 224, 26, 150)}
${[['окончание', 'лес(а)', 'ok'], ['корень', '[лес]^ник(0)', 'ko'], ['приставка', 'пере-[лес]^ок(0)', 'pr'], ['суффикс', '[лес]^ник(0)', 'su']].map(([n, r, v], i) => { const x = 14 + i * 47; return `${v === 'ok' ? mz('[лес](а)', x, 264, 8.6, 40, 'ok') : mz(r, x, 264, 8.6, 40, v)}${text(n, x, 276, 5.4, 's l')}`; }).join('')}`);

/** Лист «Есть окончание, нулевое, нет окончания». */
const nulevoe = () => sheet(P, `${zagolovok('Какое здесь окончание?', 'Измени слово и посмотри, меняется ли последняя часть')}
${[['Окончание есть', 'Последняя часть меняется', ['река', 'лесной', 'окно'], 'река, реки, рекой', '#e6f1fb'], ['Окончание нулевое', 'В этом слове его не слышно, но в других формах оно появляется', ['стол', 'лесник', 'ночь'], 'стол, стола, столом', '#fff6d6'], ['Окончания нет', 'Слово никогда не меняется, рамку не рисуем', ['легко', 'пальто', 'слева'], 'пальто, в пальто, без пальто', '#e9f6e6']].map(([n, p, s, prim, fon], i) => { const y = 34 + i * 82; return `<rect x="12" y="${y}" width="186" height="76" rx="3" fill="${fon}"/>${text(n, 20, y + 13, 8.4, 'b l')}${vpisat(p, 20, y + 21, 5, 170, 's l')}${s.map((w, j) => mz(vz(w), 20 + j * 60, y + 46, 12, 52, 'ok')).join('')}${vpisat(`Проверка: ${prim}.`, 20, y + 67, 5.4, 170, 'l')}`; }).join('')}`);

/** Таблица морфем: часть, что значит, примеры со знаками. */
function tablicaChastey(nazv, chto, stroki, vid) {
  const na = 13;
  return Array.from({ length: Math.ceil(stroki.length / na) }, (_, l) => stroki.slice(l * na, (l + 1) * na)).map((c) => sheet(P, `${zagolovok(nazv, chto)}
${c.map(([m, smysl, primery], i) => { const y = 34 + i * 19.2; return `<rect x="12" y="${f1(y)}" width="186" height="17.4" rx="2" fill="${i % 2 ? '#fff' : '#f7f3e6'}"/>${vpisat(vid === 'pr' ? `${m}-` : `-${m}`, 16, f1(y + 11.4), 8.2, 30, 'b l')}${razbit(smysl, 46, 4.3).slice(0, 3).map((s, j, a) => text(s, 48, f1(y + 10.6 + (j - (a.length - 1) / 2) * 4.8), 4.3, 'l')).join('')}${primery.slice(0, 2).map((r, j) => mz(r, 100 + j * 49, f1(y + 11.6), 7, 45, `${vid} ko`)).join('')}`; }).join('')}`));
}

/** Пустые бланки: четыре карточки под любые слова. */
const blank = () => sheet(P, `<path d="M105 8V289M8 148.500H202" stroke="#b5b5b5" stroke-width=".3" stroke-dasharray="3 2"/>${[0, 1, 2, 3].map((i) => { const [x, y] = [12 + (i % 2) * 97, 10 + Math.floor(i / 2) * 140.5]; return `${text('Слово', x, y + 10, 4.6, 's l')}<rect x="${x}" y="${y + 13}" width="87" height="24" rx="2" fill="none" stroke="#8a8a8a" stroke-width=".4"/>${['Часть речи', 'Измени слово', 'Окончание', 'Однокоренные', 'Корень', 'Приставка', 'Суффикс'].map((v, j) => { const yy = y + 50 + j * 11.6; return `${text(v, x, f1(yy), 4.8, 'l')}${rule(f1(x + 2.5 + shirina(v, 4.8)), x + 87, f1(yy + 0.8))}`; }).join('')}`; }).join('')}`);

/* ---------- Задания Dot ---------- */
const po = (k, vid) => ZADANIYA.filter((z) => z.k === k && z.vid === vid);
const nomer = (i, x, y) => text(`${i + 1}`, x, f1(y), 4.2, 's');
const porcii = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, (i + 1) * n));
/** Лист ответов: номер и строка, запись частей печатается знаками. */
function otvetyList(nazv, z) {
  let y = 38;
  const out = [];
  let kuski = '';
  z.forEach((q, i) => {
    const x = q.or ? 92 : 24;
    const stroka = () => (q.o ? abzac(q.o, x, y + (q.or ? 3.6 : 1.5), 198 - x, 4.7, 6) : ['', y]);
    const h = Math.max(q.or ? 15.4 : 9, stroka()[1] - y + 3.4);
    if (y + h > 284) { out.push(kuski); kuski = ''; y = 38; }
    kuski += `${nomer(i, 16, y + 2)}${stroka()[0]}${q.or ? mz({ r: q.or, ch: q.och ?? '' }, 24, f1(y + 5), 8, 62) : ''}`;
    y += h;
  });
  out.push(kuski);
  return out.map((s) => sheet(P, `${zagolovok(`${nazv}: ответы`, 'Лист для взрослого')}${s}`));
}
const VID = {
  ЛИШНЕЕ: ['Найди лишнее слово', 'Четыре слова родственные, у одного другой корень. Зачеркни его', 14, (q, y, h) => { const s = q.slova; return s.map((w, j) => vpisat(w, f1(24 + j * 35.4), f1(y + h * 0.55), 6.8, 32, 'b l')).join(''); }],
  ФОРМА: ['Форма слова или однокоренное?', 'Три слова: формы одного слова. Подчеркни их, а однокоренные обведи', 10, (q, y, h) => `${q.slova.map((w, j) => vpisat(w, f1(24 + j * 35.4), f1(y + h * 0.4), 6.8, 32, 'b l')).join('')}${text('Однокоренные', 24, f1(y + h * 0.78), 4.2, 's l')}${rule(54, 198, f1(y + h * 0.8))}`],
  СХЕМА: ['Подбери слово к схеме', 'К схеме подходит одно слово. Обведи его и разбери', 12, (q, y, h) => `<rect x="22" y="${f1(y + 1)}" width="82" height="${f1(h - 3.4)}" rx="2" fill="#f7f3e6"/>${shemaZnak(q.shema, 26, y + h * 0.5)}${q.slova.map((w, j) => vpisat(w, 112 + (j % 2) * 45, f1(y + h * (j < 2 ? 0.36 : 0.78)), 6.4, 42, 'b l')).join('')}`],
  СОБЕРИ: ['Собери слово из частей', 'Возьми из каждого слова нужную часть и запиши, что получилось', 12, (q, y, h) => `${razbit(q.z, 172, 5).map((s, j) => text(s, 24, f1(y + 5 + j * 6), 5, 'l')).join('')}${rule(110, 198, f1(y + h - 3.2))}`],
  ОБРАЗУЙ: ['Образуй слово и разбери его', 'Напиши новое слово на строке и выдели в нём части', 12, (q, y, h) => `${razbit(q.z, 96, 5.2).map((s, j) => text(s, 24, f1(y + h * 0.5 + j * 6), 5.2, 'l')).join('')}${rule(124, 198, f1(y + h * 0.62))}`],
  ОШИБКА: ['Найди ошибку в разборе', 'В каждом слове ученик ошибся один раз. Напиши слово и разбери верно', 12, (q, y, h) => `${mz({ r: q.r, ch: q.och ?? '' }, 24, f1(y + h * 0.56), 9, 74)}${rule(110, 198, f1(y + h * 0.62))}`],
};
/** Схема без букв: знаки по порядку. */
function shemaZnak(s, x, y) {
  let k = x;
  const p = (d) => `<path d="${d}" fill="none" stroke="#c2185b" stroke-width=".6" stroke-linejoin="round"/>`;
  const [chi, net] = s.split(', ');
  return chi.split(/\s*\+\s*/).map((c) => {
    const x0 = k; const t = c.toLowerCase();
    if (/приставка/.test(t)) { k += 14; return p(`M${x0} ${f1(y - 4)}h12v4.500`); }
    if (/корень/.test(t)) { k += 20; return p(`M${x0} ${f1(y + 0.5)}q9 -9 18 0`); }
    if (/суффикс/.test(t)) { k += 14; return p(`M${x0} ${f1(y + 0.5)}l6 -5 6 5`); }
    if (/окончание/.test(t)) { k += 14; return p(`M${x0} ${f1(y - 5)}h${/нулев/.test(t) ? 5 : 10}v7h${/нулев/.test(t) ? -5 : -10}z`); }
    if (/соединительн/.test(t)) { k += 11; return `<circle cx="${x0 + 3.5}" cy="${f1(y - 1.5)}" r="3.4" fill="none" stroke="#c2185b" stroke-width=".6"/>${text(t.at(-1), x0 + 3.5, f1(y), 4.6)}`; }
    throw new Error(`схема: ${c}`);
  }).join('') + (net ? text(net, x, f1(y + 5.4), 4, 's l') : '');
}
function zadanie(k, vid) {
  const [nazv, chto, na, risuj] = VID[vid];
  const z = po(k, vid);
  return [...porcii(z, na).map((c, l) => { const h = f1(236 / Math.max(c.length, na - 2)); return sheet(P, `${SHAPKA}${vpisat(nazv, 105, 32, 8.4, 184)}${vpisat(chto, 105, 39.6, 4.7, 184, 's')}${c.map((q, i) => { const y = f1(48 + i * h); return `${nomer(l * na + i, 16, y + (vid === 'СОБЕРИ' ? 5 : vid === 'СХЕМА' ? h * 0.5 : vid === 'ФОРМА' ? h * 0.4 : h * 0.55))}${risuj(q, y, h)}`; }).join('')}`); }), ...otvetyList(`${nazv.replace('?', '')}, ${k} класс`, z)];
}

/* ---------- Наборы слов по классам ---------- */
const KART = {
  2: 'лесной домик рыбка снег зимний книжка пригород травка зубной столик горка грибник'.split(' '),
  3: 'подорожник подснежник пришкольный снежинка подоконник перелесок бесшумный лётчик рассказчик серебристый подводный волчонок кормушка загородный подсказка моряк пушистый настольный зеленоватый дождливый'.split(' '),
  4: 'снегопад водопад прочитал перечитывать предрассветный безвыходный легко слева учительница самолёт пальто переписать мясорубка бесперебойный читала налево выучить безрадостный'.split(' '),
};
const RAZBOR = {
  2: 'лес дом река рыба садик мостик грибок рыбка стенка травка лунный дубовый садовый зимний выход вход переход лисёнок слонёнок котёнок'.split(' '),
  3: 'безводный наземный приморский подстаканник переписка отгадка разгадка берёзка морозный кожаный глиняный лесистый травяной заботливый беленький синеватый речной морской земляной тигрёнок подводник пригорок грузчик переводчик прибрежный беззубый безоблачный надводный настенный дорожный лесок рыбак медвежонок сахарный каменный песчаный тихонький снежный ветровой записка'.split(' '),
  4: 'пораздумать попридержать безвозвратный беспросветный безразмерный поразмыслить читательница писательница скрипачка пароходик водокачка заботливость пугливость разучить лесопилка направо досуха заново насухо добела кино читать решать белеть закрасить рассказывать дописать побелеть ледоход ледокол листопад лесовоз паровоз луноход теплоход землекоп пешеход пылесос рыболов переписали'.split(' '),
};
const sl = (m) => m.map(vz);
const poKlassu = (k) => [
  ...(k === 2 ? [{ id: 'razbor-2-koren', r: 'listy', n: 'Найди корень, 2 класс', alt: 'слова и строки для двух однокоренных', t: 'Найди корень и запиши родственные слова, с ответами', listy: () => VIDY.koren(sl('лес дом сад снег гриб вода рыба трава гора зима школа книга стол зуб'.split(' ')), 'Найди корень, 2 класс').map(list) }] : []),
  { id: `razbor-${k}-kartochki`, r: 'listy', n: `Карточки «Разбор слова по составу», ${k} класс`, alt: 'шесть карточек на листе: слово и строки для частей', t: `Карточки: ${KART[k].length} слов, по шесть на листе, с ответами`, listy: () => VIDY.kartochki(sl(KART[k]), `Карточки, ${k} класс`).map(list) },
  { id: `razbor-${k}-slova`, r: 'listy', n: `Выдели части слова, ${k} класс`, alt: 'двадцать слов в две колонки, под каждым строка', t: `Выдели части слова: ${RAZBOR[k].length} слов, с ответами`, listy: () => VIDY.vydeli(sl(RAZBOR[k]), `Выдели части слова, ${k} класс`).map(list) },
  ...Object.keys(VID).filter((v) => po(k, v).length).map((v) => ({ id: `razbor-${k}-${{ ЛИШНЕЕ: 'lishnee', ФОРМА: 'forma', СХЕМА: 'shema', СОБЕРИ: 'soberi', ОБРАЗУЙ: 'obrazuy', ОШИБКА: 'oshibka' }[v]}`, r: 'listy', n: `${VID[v][0].replace(/\?$/, '')}, ${k} класс`, alt: `${po(k, v).length} заданий на листе`, t: `${VID[v][0]}${VID[v][0].endsWith('?') ? ' С ответами' : ', с ответами'}`, listy: () => zadanie(k, v) })),
];
const PAMYATKI = [
  { id: 'razbor-pamyatka', r: 'pamyatki', n: 'Памятка «Разбор слова по составу»', alt: 'шесть шагов и слово «подорожник» со всеми знаками', t: 'Памятка: порядок разбора и знаки', listy: () => [pamyatka()] },
  { id: 'razbor-okonchanie', r: 'pamyatki', n: 'Окончание есть, нулевое или его нет', alt: 'три блока с примерами слов', t: 'Есть окончание, нулевое или его нет', listy: () => [nulevoe()] },
  { id: 'razbor-pristavki', r: 'pamyatki', n: 'Таблица приставок', alt: 'приставка, что она добавляет, примеры со знаками', t: `Приставки: ${PRISTAVKI.length} с примерами`, listy: () => tablicaChastey('Приставки', 'Что приставка добавляет к слову', PRISTAVKI, 'pr') },
  { id: 'razbor-suffiksy', r: 'pamyatki', n: 'Таблица суффиксов', alt: 'суффикс, что он обозначает, примеры со знаками', t: `Суффиксы: ${SUFFIKSY.length} с примерами`, listy: () => tablicaChastey('Суффиксы', 'Что суффикс рассказывает о слове', SUFFIKSY, 'su') },
  { id: 'razbor-blank', r: 'pamyatki', n: 'Пустой бланк для разбора слов', alt: 'четыре карточки со строками для частей слова', t: 'Пустой бланк: четыре карточки под свои слова', listy: () => [blank()] },
];

/* ---------- Главные картинки и карточки каталога ---------- */
const glavnaya = (a, b, c) => () => stol(`${naStole(438, 190, 188, 6, b())}${naStole(104, 192, 188, -6, c())}${naStole(272, 186, 222, 1, a())}${karandash(18, 330, -14, '#2f7d4f')}`);
const karta = (s, podpis) => () => { const q = vz(s); const size = f1(Math.min(24, (24 * 82) / shirinaSlova(q.r, 24))); return `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="10" y="10" width="100" height="100" rx="3" fill="#fff" stroke="#222" stroke-width="1"/>${mz(q, f1(60 - shirinaSlova(q.r, size) / 2), 56, size)}${vpisat(podpis, 60, 96, 15, 90)}</svg>`; };
const l0 = (k, i) => () => poKlassu(k)[i].listy()[0];
export const STRANICY = {
  'razbor-slova-po-sostavu': { LISTY: PAMYATKI, svgGlavnaya: glavnaya(pamyatka, l0(3, 1), l0(3, 0)), svgKarty: karta('подорожник', 'Разбор') },
  'razbor-slova-2-klass': { LISTY: poKlassu(2), svgGlavnaya: glavnaya(l0(2, 0), l0(2, 3), l0(2, 1)), svgKarty: karta('лесной', '2 класс') },
  'razbor-slova-3-klass': { LISTY: poKlassu(3), svgGlavnaya: glavnaya(l0(3, 1), l0(3, 3), l0(3, 0)), svgKarty: karta('подснежник', '3 класс') },
  'razbor-slova-4-klass': { LISTY: poKlassu(4), svgGlavnaya: glavnaya(l0(4, 1), l0(4, 3), l0(4, 0)), svgKarty: karta('снегопад', '4 класс') },
};
export const LISTY = Object.values(STRANICY).flatMap((q) => q.LISTY);
