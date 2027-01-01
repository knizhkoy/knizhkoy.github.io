// Движок страницы «Сочинение по картине»: подсчёт слов, опорные слова, связный черновик и листы PDF.
import {
  CVETA_TABLICA,
  KARTINY,
  OSHIBKI,
  SHAGI_OPISANIYA,
  VOPROSY_FAQ,
  VOPROSY_PROVERKA,
  ZHANRY,
} from './sochkar-slova.js';
import { OBRAZCY_1 } from './sochkar-obrazcy-1.js';
import { OBRAZCY_2 } from './sochkar-obrazcy-2.js';
import { shirina } from './shirina.js';

export {
  CVETA_TABLICA,
  KARTINY,
  OSHIBKI,
  SHAGI_OPISANIYA,
  VOPROSY_FAQ,
  VOPROSY_PROVERKA,
  ZHANRY,
};

export const OBRAZCY = { ...OBRAZCY_1, ...OBRAZCY_2 };
export const NORMY = {
  mlad: [80, 120],
  star: [150, 220],
};

const SLUZHEBNYE = new Set([
  'или', 'как', 'что', 'где', 'при', 'без', 'для', 'над', 'под', 'про', 'через',
  'это', 'всё', 'все', 'она', 'они', 'оно', 'ему', 'его', 'там', 'тут',
  'уже', 'ещё', 'вот', 'был', 'была', 'было', 'были', 'быть', 'есть', 'нет',
  'тоже', 'даже', 'очень', 'чтобы', 'потом', 'так', 'тебе', 'себя', 'мне', 'нас', 'вас',
  'который', 'которая', 'которое', 'которые', 'того', 'этом', 'этой', 'этих', 'всегда', 'только',
  'потому', 'когда', 'если', 'хотя', 'ведь', 'себе', 'свой', 'своя', 'своё', 'свои', 'своей', 'своих',
  'более', 'менее', 'лишь', 'почти', 'между', 'после', 'перед', 'около', 'вместе', 'здесь', 'туда', 'сюда',
]);

/** Подсчёт слов (буквы/цифры; слова через дефис считаются одним словом; одиночные тире не считаются). */
export function podschetSlov(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  const m = s.match(/[А-Яа-яЁёA-Za-z0-9]+(?:[-–][А-Яа-яЁёA-Za-z0-9]+)*/g);
  return m ? m.length : 0;
}

/** Подсчёт предложений по знакам завершения. */
export function podschetPredlozheniy(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  return s.split(/[.!?…]+/).map((x) => x.trim()).filter((x) => podschetSlov(x) > 0).length;
}

/** Правильное окончание существительного после числа. */
export function skl(n, one, two, five) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return five;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return two;
  return five;
}

export const slovTekst = (n) => `${n}\u00a0${skl(n, 'слово', 'слова', 'слов')}`;
export const predlTekst = (n) => `${n}\u00a0${skl(n, 'предложение', 'предложения', 'предложений')}`;

/** Поиск повторяющихся слов длиной от 4 букв. */
export function poiskPovtorov(text) {
  const s = String(text ?? '').toLowerCase();
  const slova = s.match(/[а-яё]{4,}/g) ?? [];
  const schet = new Map();
  for (const w of slova) {
    if (SLUZHEBNYE.has(w)) continue;
    schet.set(w, (schet.get(w) ?? 0) + 1);
  }
  return [...schet.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ru'))
    .map(([slovo, skolko]) => ({ slovo, skolko }));
}

/** Основы слов, у которых при склонении меняется корень или выпадает гласная; знак $ – только слово целиком. */
const OSNOVY = {
  мох: ['мох', 'мх'], хвоя: ['хво'], тень: ['тен'], тени: ['тен'], река: ['рек'], холм: ['холм'], луг: ['луг'],
  лук: ['лук'], меч: ['меч'], щит: ['щит'], двор: ['двор'], конь: ['конь', 'коня', 'коне$', 'коней', 'кони', 'коню'], кора: ['кора', 'коры', 'коре', 'кору', 'корой'], пена: ['пен'], горе: ['горе', 'горя', 'горю'],
  ели: ['ели', 'елей', 'ель'], заря: ['зар'], море: ['море', 'моря', 'морю'], луна: ['лун'], поля: ['поле', 'поля', 'полю'], полёт: ['полет'], полдень: ['полдн', 'полден', 'полудн'], стая: ['стая', 'стаи', 'стае', 'стаю'], берег: ['берег'], сани: ['сани', 'саня', 'саней'], ветки: ['ветк', 'веток'], ножны: ['ножн', 'ножен'], лучи: ['лучи', 'луча', 'лучей'],
  ветер: ['ветер', 'ветр'], камень: ['камен', 'камн'], песок: ['песок', 'песк'], гребень: ['гребен', 'гребн'], ковёр: ['ковер', 'ковр'],
  вороной: ['ворон'], рассвет: ['рассвет'], глушь: ['глуш'], смех: ['смех'], небо: ['небо', 'неба', 'небе', 'небу'], цветок: ['цветок', 'цветк'], мельница: ['мельниц'], снег: ['снег', 'снеж'],
};
const bezYo = (s) => String(s ?? '').toLowerCase().replace(/ё/g, 'е');
const OSN = Object.fromEntries(Object.entries(OSNOVY).map(([k, v]) => [bezYo(k), v]));
const osnovy = (w) => OSN[w] ?? [w.length <= 5 ? w.slice(0, -1) : w.slice(0, -2)];

/** Какие опорные слова есть в тексте в любой форме. Для словосочетания нужны все слова, а не одно из них. */
export function proveritOpornye(text, keywords) {
  const slova = bezYo(text).match(/[а-я]+/g) ?? [];
  const est = (w) => osnovy(w).some((o) => slova.some((s) => (o.endsWith('$') ? s === o.slice(0, -1) : s.startsWith(o) && s.length <= w.length + 4)));
  const naydeny = [];
  const net = [];
  for (const kw of keywords) (bezYo(kw).match(/[а-я]+/g).every(est) ? naydeny : net).push(kw);
  return { naydeny, net };
}

export const poluchitKartinu = (id) => KARTINY.find((k) => k.id === id) ?? KARTINY[0];

/** Время года в поле помощника и в винительном падеже: «художник выбрал осень». */
export const SEZONY = { весна: 'весну', лето: 'лето', осень: 'осень', зима: 'зиму' };

const chisto = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');
const bolsh = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Первая буква строчная, если это не имя и не название: «Старый пруд» превращается в «старый пруд». */
const malen = (s) => (/^[А-ЯЁ][а-яё]+(\s[а-яё]|[,.]|$)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const bezTochki = (s) => s.replace(/[.,;:\s]+$/, '');
const sTochkoy = (s) => (/[.!?…]»?$/.test(s) ? s : `${bezTochki(s)}.`);
const prilagatelnye = (s, okonch) => bezTochki(s).split(/,\s*|\s+и\s+/).every((x) => okonch.test(x.trim().split(' ').at(-1)));

/** Поле, где уже написано предложение (с заглавной буквы и с точкой), идёт в текст как есть. Обрывок встаёт в оборот, для которого не нужен падеж. */
const vText = (s, oborot) => {
  const t = chisto(s);
  if (!t) return '';
  return /^[«А-ЯЁ0-9]/.test(t) && /[.!?…]»?$/.test(t) ? t : oborot(malen(bezTochki(t)));
};
const OBOROTY = {
  vperedi: (t) => `Ближе всего к нам – ${t}.`,
  seredina: (t) => `Чуть дальше – ${t}.`,
  vdali: (t) => `А вдали – ${t}.`,
  svet: (t) => (prilagatelnye(t, /(ый|ий|ой)$/) ? `Свет на картине ${t}.` : `${bolsh(t)} – вот что освещает картину.`),
  cveta: (t) => `Главные краски здесь такие: ${t}.`,
  zvuki: (t) => `Если прислушаться, можно представить звуки: ${t}.`,
  nastroenie: (t) => (prilagatelnye(t, /(ое|ее)$/) ? `Настроение у картины ${t}.` : `Главное чувство, которое остаётся от картины, – ${t}.`),
};

const PLAN = [
  ['Начало', 'Назови картину и художника, начни с погоды, звука или детали.'],
  ['Что видно на картине', 'Опиши, что впереди, что в середине и что вдали.'],
  ['Свет и цвета', 'Расскажи, откуда падает свет и какие краски здесь главные.'],
  ['Звуки, настроение, твоя мысль', 'Представь, что здесь слышно, и закончи своей мыслью.'],
];

/** План и связный черновик: для картины из списка (kartina) или для своей (nazvanie, hudozhnik). */
export function sobratChernovik({
  kartina = null, nazvanie = '', hudozhnik = '', nachalo = '', sezon = '',
  vperedi = '', seredina = '', vdali = '', svet = '', cveta = '', zvuki = '', nastroenie = '', mysl = '',
  uroven = 'mlad',
} = {}) {
  const f = Object.fromEntries(Object.entries({ vperedi, seredina, vdali, svet, cveta, zvuki, nastroenie }).map(([k, v]) => [k, vText(v, OBOROTY[k])]));
  const vstup = [];
  if (nachalo) vstup.push(sTochkoy(chisto(nachalo)));
  if (kartina) {
    vstup.push(`«${kartina.title}» – картина ${kartina.artistGen}, художник закончил её в ${kartina.year} году.`);
    if (uroven === 'star') vstup.push(`Сейчас она хранится ${kartina.museumGde}.`);
  } else {
    const n = bezTochki(chisto(nazvanie)).replace(/[«»"]/g, '');
    const h = bezTochki(chisto(hudozhnik));
    if (n) vstup.push(`Картина, о которой я расскажу, называется «${n}».`);
    if (h) vstup.push(`Её автор – ${/[А-ЯЁ]\.$/.test(chisto(hudozhnik)) ? chisto(hudozhnik) : `${h}.`}`);
    if (SEZONY[sezon]) vstup.push(`Художник изобразил ${SEZONY[sezon]}.`);
  }
  const vyvod = chisto(mysl) ? sTochkoy(bolsh(chisto(mysl))) : '';
  const abzacy = [vstup, [f.vperedi, f.seredina, f.vdali], [f.svet, f.cveta], [f.zvuki, f.nastroenie, vyvod]];
  const tekst = abzacy.map((a) => a.filter(Boolean).join(' ')).filter(Boolean).join('\n\n');
  const plan = kartina ? [PLAN[0], ...kartina.plan] : PLAN;
  return { plan, tekst, ...ocenit(tekst, uroven) };
}

/** Счёт слов, повторы и совет по объёму. */
export function ocenit(tekst, uroven = 'mlad') {
  const [min, max] = NORMY[uroven] ?? NORMY.mlad;
  const slov = podschetSlov(tekst);
  let status = 'norma';
  let sovet = `Объём в пределах ориентира (${min}–${max}\u00a0слов). Теперь замените готовые фразы своими и прочитайте текст вслух.`;
  if (slov === 0) {
    status = 'pusto';
    sovet = 'Заполните хотя бы два поля, и здесь появится черновик.';
  } else if (slov < min) {
    status = 'malo';
    sovet = `До ориентира (${min}–${max}\u00a0слов) не хватает: ${slovTekst(min - slov)}. Ответьте на вопросы плана и допишите свои наблюдения.`;
  } else if (slov > max) {
    status = 'mnogo';
    sovet = `Текст больше ориентира (${min}–${max}\u00a0слов) на ${slov - max}\u00a0${skl(slov - max, 'слово', 'слова', 'слов')}. Уберите повторы и лишние подробности.`;
  }
  return { slov, predl: podschetPredlozheniy(tekst), povtory: poiskPovtorov(tekst), min, max, status, sovet };
}

function razbit(t, w, size, zhirno = false) {
  const out = [''];
  for (const s of String(t).split(/\s+/).filter(Boolean)) {
    const p = `${out.at(-1)} ${s}`.trim();
    if (out.at(-1) && shirina(p, size, zhirno) > w) out.push(s);
    else out[out.length - 1] = p;
  }
  return out;
}

/** Страницы А4 для PDF: план, опорные слова, черновик целиком (сколько листов понадобится) и линейки для правки. */
export function stranicyPdf({ nazvanie = '', hudozhnik = '', plan = [], slova = [], tekst = '', uroven = 'mlad' }) {
  const [min, max] = NORMY[uroven] ?? NORMY.mlad;
  const X0 = 14;
  const X1 = 196;
  const lin = (x1, x2, y, c = '#888888') => ({ d: `M${x1} ${y}L${x2} ${y}`, m: [0, 0, 1], stroke: c, lw: 0.25 });
  const T = (t, x, y, size, o = {}) => ({ t, x, y, size, ...o });
  const zag = chisto(nazvanie) ? `Сочинение по картине «${bezTochki(chisto(nazvanie)).replace(/[«»"]/g, '')}»` : 'Сочинение по картине';
  let kegl = 6.6;
  while (kegl > 5 && razbit(zag, 180, kegl, true).length > 1) kegl -= 0.2;
  const zagStroki = razbit(zag, 180, kegl, true);
  const list = [zagStroki.map((s, i) => T(s, 105, 17 + i * 7, kegl, { zhirno: true }))];
  let y = 17 + zagStroki.length * 7;
  for (const s of razbit([chisto(hudozhnik), `ориентир ${min}–${max} слов`].filter(Boolean).join(' · '), 180, 4.4)) { list[0].push(T(s, 105, y, 4.4, { c: '#444444' })); y += 6; }
  y += 4;
  list[0].push(T('Имя', X0, y, 4.6, { sleva: true }), lin(25, 122, y + 1, '#222222'), T('Дата', 130, y, 4.6, { sleva: true }), lin(143, X1, y + 1, '#222222'));
  y += 10;
  const stroka = (t, x, size, o = {}) => {
    if (y > 276) { list.push([]); y = 22; }
    list.at(-1).push(T(t, x, y, size, { sleva: true, ...o }));
    y += size * 1.4;
  };
  const razdel = (t) => { if (y > 262) { list.push([]); y = 22; } stroka(t, X0, 5, { zhirno: true, c: '#b30062' }); y += 0.8; };
  razdel('План');
  plan.forEach(([p, v], i) => { razbit(`${i + 1}. ${p}. ${v}`, 178, 4.6).forEach((s) => stroka(s, X0, 4.6)); y += 0.8; });
  if (slova.length) { y += 3; razdel('Опорные слова'); razbit(slova.join(', '), 178, 4.6).forEach((s) => stroka(s, X0, 4.6)); }
  const abzacy = String(tekst).split(/\n+/).map((x) => x.trim()).filter(Boolean);
  if (abzacy.length) {
    y += 3;
    razdel('Черновик');
    for (const a of abzacy) { razbit(a, 178, 4.8).forEach((s) => stroka(s, X0, 4.8)); y += 2; }
  }
  if (y < 246) { y += 3; razdel(abzacy.length ? 'Что я исправлю и добавлю' : 'Моё сочинение'); }
  for (y += 7; y <= 279; y += 10) list.at(-1).push(lin(X0, X1, y));
  return list;
}
