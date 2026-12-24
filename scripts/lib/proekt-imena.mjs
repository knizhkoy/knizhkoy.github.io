// Школьный проект «Тайна имени»: что значит имя, откуда пришло, как склоняется и кто носил его раньше.
// Здесь листы пустые. Их заполняет имя: считает и вписывает site/js/engine/imena.js, сведения лежат в imena/*.txt.
// Строчка листа: [слово, готовый текст, сколько строк, пример]. Пусто — ребёнок впишет сам.
import { poImeni, tablicaPadezhey } from '../../site/js/engine/imena.js';
import { IMENA as SPISOK } from './imena.mjs';
import { GDE_IMYA, RISUNKI, SCENY, ZNACHKI as VSE_ZNACHKI } from './imena-kartinki.mjs';
import { RAMKI, RAMKI_IMENA } from './proekt-semya.mjs';

export { RISUNKI };
/** Сведения об именах: make-proekt положит их рядом со страницей, в imena.json. */
export const IMENA = SPISOK;
export const PAPKA = 'proekt-tayna-imeni';
export const LICHNYY = true;
export const KLASS = 3;
export const TEMA = { tema: 'Тайна имени', podzag: '', nad: 'Проект по русскому языку', svoy: 'Ещё о моём имени', akcent: '#7b4fc9', kegl: 6.8, krupno: true };

/* ---------- Листы ---------- */
const KTO_ETO = 'Кто это и чем знаменит';
export const LISTY = [
  { id: 'oblozhka', tip: 'oblozhka', name: 'Обложка', kart: 'oblozhka' },
  { id: 'soderzhanie', tip: 'soderzhanie', name: 'Содержание' },
  { id: 'plan', tip: 'rasskaz', name: 'Цель и план работы', net: true, bloki: [
    ['Цель', 'узнать, откуда пришло моё имя, что оно значит и кто носил его до меня.'],
    ['Что нужно сделать', 'расспросить родителей, почему меня так назвали. Узнать, что значит имя. Просклонять его и посчитать буквы и звуки. Найти знаменитых тёзок. Собрать листы в папку и выступить перед классом.'],
    ['Где искать', 'у родителей, бабушек и дедушек, в словаре имён, в библиотеке.'],
    ['Что получится', 'книжка о моём имени с рисунками и рассказами.'],
  ] },
  { id: 'chto', tip: 'rasskaz', name: 'Что такое имя', kart: 'chto', bloki: [
    ['Имя', 'слово, которым называют человека, чтобы отличить его от других.'],
    ['Полное имя', 'складывается из трёх слов: фамилии, имени и отчества.'],
    ['Как пишем', 'с большой буквы, ведь это имя собственное.'],
    ['Кто изучает имена', 'учёные. Их наука называется антропонимика.'],
  ], fakt: 'людей с одинаковыми именами называют тёзками.' },
  { id: 'vidy', tip: 'vidy' },
  { id: 'russkiy', tip: 'padezhi', name: 'Имя на уроке русского языка', chisla: [['Букв', ''], ['Звуков', ''], ['Слогов', ''], ['Ударный слог', '']], razbor: '', ryady: tablicaPadezhey('') },
  { id: 'bukvy', tip: 'bukvy', name: 'Имя по буквам', bukvy: Array.from({ length: 8 }, () => ['', '']), eshche: 'А ещё я:' },
  { id: 'shifr', tip: 'karty', znaki: true, name: 'Моё имя тайным шифром', eshche: 'Мой собственный шифр:', karty: [
    ['Номерами букв: А это 1, Б это 2', '', 'z-cifry'],
    ['Азбукой Морзе', '', 'z-morze'],
    ['Наоборот, с последней буквы', '', 'z-zerkalo'],
    ['Латинскими буквами', '', 'z-pasport'],
  ] },
  { id: 'tyozki', tip: 'karty', znaki: true, name: 'Знаменитые тёзки', eshche: 'Ещё один знаменитый тёзка:', karty: ['zvezda', 'kniga', 'palitra', 'kubok'].map((z) => [KTO_ETO, '', `z-${z}`]) },
  { id: 'knigi', tip: 'karty', znaki: true, name: 'Моё имя в книгах и вокруг нас', eshche: 'Где ещё встречается это имя:', karty: [
    ['Герой книги', '', 'z-kniga'],
    ['Герой фильма или мультфильма', '', 'z-kino'],
    ['Город, улица или парк', '', 'z-dom'],
    ['Цветок, корабль или звезда', '', 'z-korabl'],
  ] },
  { id: 'strany', tip: 'karty', znaki: true, name: 'Моё имя в других странах', eshche: 'Ещё в одной стране:', karty: [
    ['В Англии', '', 'z-flag-en'],
    ['Во Франции', '', 'z-flag-fr'],
    ['В Италии', '', 'z-flag-it'],
    ['В Испании', '', 'z-flag-es'],
  ] },
  { id: 'istoriya', tip: 'rasskaz', name: 'Откуда берутся имена', net: true, kart: 'istoriya', bloki: [
    ['В Древней Руси', 'имя рассказывало о человеке. Ждана долго ждали, Третьяк родился третьим, Добрыня рос добрым.'],
    ['После крещения Руси', 'детей стали называть по церковным книгам. Эти имена пришли из греческого, латинского и древнееврейского языков.'],
    ['Фамилии', 'часто получались из имён. «Чей ты сын?» «Иванов, Петров, Павлов».'],
    ['Сейчас', 'имя выбирают родители.'],
  ], fakt: 'имя Нинель появилось сто лет назад. Если прочитать его наоборот, получится «Ленин».' },
  { id: 'ryadom', tip: 'rasskaz', name: 'Мои тёзки рядом', net: true, bloki: [
    ['В моей семье', '', undefined, 'прабабушка Анна Петровна.'],
    ['В нашем классе', '', undefined, 'Аня Соколова, мы сидим за одной партой.'],
    ['Среди друзей и соседей', '', undefined, 'тётя Аня с пятого этажа.'],
    ['Самое частое имя в классе', '', 1, 'София, их целых три'],
    ['Самое редкое имя в классе', '', 1, 'Тихон'],
  ] },
  { id: 'poslovicy', tip: 'spisok', name: 'Пословицы об имени', net: true, eshche: 'Пословица или песенка с моим именем:', punkty: [
    'Не имя красит человека, а человек имя.',
    'Доброе имя дороже богатства.',
    'Добрая слава лежит, а худая бежит.',
    'Береги платье снову, а честь смолоду.',
    'Каков Савва, такова ему и слава.',
    'По Сеньке и шапка.',
    'Федот, да не тот.',
    'Мели, Емеля, твоя неделя.',
  ] },
  { id: 'vyvod', tip: 'rasskaz', name: 'Вывод', kart: 'vyvod', bloki: [
    ['Моё имя', '', undefined, 'София, «мудрость». Откуда оно: из греческого языка.'],
    ['Что меня удивило', '', undefined, 'моё имя читается одинаково с двух сторон.'],
    ['Чем я могу прославить своё имя', '', undefined, 'хорошо учиться, много читать и помогать другим.'],
  ] },
  { id: 'istochniki', tip: 'spisok', name: 'Источники', net: true, eshche: 'А ещё помогли:', punkty: [
    'Рассказы мамы, папы, бабушки и дедушки.',
    'Страница «Тайна имени» на сайте книжкой.рф',
    'Словарь имён из школьной библиотеки.',
  ] },
];
export const RAZDELY = { moyo: 'О моём имени' };
export const VIDY = {
  pochemu: { razdel: 'moyo', zag: 'Почему меня так назвали', kart: 'pochemu', ramka: 'foto-romashki', bloki: [
    ['Кто выбрал мне имя', '', 1, 'мама и папа вместе'],
    ['Почему выбрали это имя', '', undefined, 'так звали мою прабабушку. Она была учительницей, и её все любили.'],
    ['Какие ещё имена предлагали', '', 1, 'Вера, Полина и Ксения'],
    ['Чем мне нравится моё имя', '', undefined, 'оно короткое и красивое.'],
  ], fakt: 'раньше имя часто искали в церковном календаре: смотрели, чьи именины скоро.' },
  otkuda: { razdel: 'moyo', zag: 'Откуда пришло моё имя', kart: 'otkuda', bloki: [
    ['Откуда пришло', '', 1, 'из греческого языка'],
    ['Что значит', '', 1, '«мудрость»'],
    ['История', '', undefined, 'это имя носили царицы. На Руси его знают больше тысячи лет.'],
    ['Именины', '', 1, '30 сентября'],
  ] },
  formy: { razdel: 'moyo', zag: 'Имя полное, короткое и ласковое', korotko: 'Полное, короткое и ласковое', kart: 'formy-d', bloki: [
    ['Полное имя', '', 1, 'София'],
    ['Короткое имя', '', 1, 'Соня, Софа'],
    ['Ласковое имя', '', undefined, 'Сонечка, Софьюшка.'],
    ['Фамилии от этого имени', '', undefined, 'Софьин, Сонин.'],
    ['Дома меня зовут', '', 1, 'Анюта'],
  ] },
};
export const SRAZU = Object.keys(VIDY);
/** Свои страницы: [слово, сколько строк, пример]. */
export const SVOI_SLOVA = {
  tyozka: [['Как зовут', 1, 'Анна Павлова'], ['Кто это', 1, 'балерина'], ['Чем знаменит этот человек', undefined, 'танцевала «Умирающего лебедя» и объехала с балетом весь мир.'], ['Почему я о нём рассказываю', undefined, 'мне нравится, что она много трудилась и радовала людей.']],
  svoe: [['Главное', undefined, 'в нашем городе есть улица с моим именем.'], ['Откуда я это знаю', undefined, 'рассказал дедушка, мы с ним там гуляли.'], ['Что я об этом думаю', undefined, 'приятно, когда имя встречает тебя на каждом доме.']],
};
export const SVOI_NAZVANIYA = { tyozka: 'знаменитый тёзка', svoe: 'что-то ещё об имени' };
export const SVOI_ZAG = { tyozka: 'Мой знаменитый тёзка', svoe: 'Ещё о моём имени' };

/* ---------- Картинки ---------- */
const nuzhny = new Set([
  ...SPISOK.flatMap((z) => [...[...z.lyudi, ...z.geroi, ...z.mesta].map(([k]) => k), ...z.strany.map(([kod]) => `flag-${kod}`)]),
  ...LISTY.flatMap((l) => (l.znaki ? l.karty.map(([, , k]) => k.slice(2)) : [])),
]);
export const ZNACHKI = Object.fromEntries(Object.entries(VSE_ZNACHKI).filter(([k]) => nuzhny.has(k)));
const SCENA = { ...SCENY, ...Object.fromEntries(RAMKI_IMENA.map(([id]) => [id, RAMKI[id]])) };
export const scenaDlya = (id) => SCENA[id];
export const KARTINKI = [...Object.keys(SCENA), ...Object.keys(ZNACHKI).map((k) => `z-${k}`)];

/** Что можно выбрать для листа: [картинка, подпись]. */
const OTKUDA = [['otkuda', 'книги и глобус'], ['otkuda-gr', 'Древняя Греция'], ['otkuda-lat', 'Древний Рим'], ['otkuda-evr', 'древний город в пустыне'], ['otkuda-slav', 'Русь'], ['otkuda-skan', 'корабль варягов'], ['otkuda-zamok', 'замок'], ['otkuda-vostok', 'восточный город'], ['otkuda-egip', 'Древний Египет']];
export const VARIANTY = {
  oblozhka: [['oblozhka', 'девочка и мальчик'], ['oblozhka-d', 'девочка'], ['oblozhka-m', 'мальчик']],
  otkuda: OTKUDA,
  formy: [['formy-d', 'девочка'], ['formy-m', 'мальчик']],
};

/* ---------- Данные для страницы: всё, кроме картинок ---------- */
const vysota = (id) => Math.round(((176 * SCENA[id].razmer[1]) / 297) * 100) / 100;
export const DANNYE = {
  ...TEMA, lichnyy: LICHNYY,
  listy: LISTY,
  vidy: Object.fromEntries(Object.entries(VIDY).map(([id, { ramka: _, ...v }]) => [id, v])),
  vysoty: Object.fromEntries(Object.keys(SCENA).filter((id) => (SCENA[id].razmer?.[1] ?? 181) !== 181).map((id) => [id, vysota(id)])),
  varianty: VARIANTY, ramki: RAMKI_IMENA,
  poPolu: { oblozhka: { m: 'oblozhka-m', zh: 'oblozhka-d' }, formy: { m: 'formy-m', zh: 'formy-d' } }, gdeImya: GDE_IMYA,
  svoiSlova: SVOI_SLOVA, svoiNazvaniya: SVOI_NAZVANIYA, svoiZag: SVOI_ZAG, svoiKartinki: [...OTKUDA, ['istoriya', 'старинные книги'], ['chto', 'дети']],
};

/* ---------- Файлы и картинки страницы ---------- */
export const FAYL = 'tayna-imeni';
export const SLOVA_LISTA = 'Проект «Тайна имени», лист';
export const FAYLY = { pochemu: 'pochemu-tak-nazvali', otkuda: 'otkuda-prishlo', formy: 'polnoe-i-korotkoe' };
export const SLOVA = { dobavit: 'Добавить свою страницу' };
export const PUSTYE = { tyozka: 'Мой знаменитый тёзка' };
export const OBSHCHIE_LISTY = [['oblozhka', 'oblozhka', 'Обложка'], ['plan', 'cel-i-plan', 'Цель и план', 'Со строчками'], ['chto', 'chto-takoe-imya', 'Что такое имя'], ['russkiy', 'sklonenie', 'Имя по падежам', ''], ['bukvy', 'po-bukvam', 'Имя по буквам', ''], ['shifr', 'shifr', 'Имя шифром'], ['tyozki', 'tyozki', 'Знаменитые тёзки'], ['knigi', 'v-knigah', 'Имя в книгах и вокруг нас'], ['strany', 'v-drugih-stranah', 'Имя в других странах'], ['ryadom', 'tyozki-ryadom', 'Мои тёзки рядом', ''], ['istoriya', 'otkuda-berutsya', 'Откуда берутся имена'], ['poslovicy', 'poslovicy', 'Пословицы об имени', ''], ['vyvod', 'vyvod', 'Вывод'], ['tyozka', 'pustaya-stranica', 'Пустая страница: тёзка', '']];

/* Образцы: выдуманные Аня и Ваня Ромашкины. Имя листы заполняет само, остальное — ответы ребёнка: свои или из примеров. */
const otvety = (name, listy) => {
  const { D } = poImeni(DANNYE, name, IMENA);
  return Object.fromEntries(Object.entries(listy).map(([id, svoi]) => [id, { bloki: (D.vidy[id] ?? D.listy.find((l) => l.id === id)).bloki.map(([k, t, , primer]) => svoi[k] ?? (t ? undefined : primer)) }]));
};
const KTO = { klass: '3 «А»', shkola: 'Школа № 5', uchitel: 'Петрова Елена Сергеевна', gorod: 'Москва', god: '2027' };
const PO_IMENI = ['oblozhka', 'soderzhanie', 'chto', 'russkiy', 'bukvy', 'shifr', 'tyozki', 'knigi', 'strany', 'vyvod', 'istochniki'];
const PUSTOY = ['oblozhka', 'plan', 'chto', 'russkiy', 'bukvy', 'shifr', 'tyozki', 'knigi', 'strany', 'ryadom', 'istoriya', 'poslovicy', 'vyvod'];
export const CELIKOM = [
  { f: `${PAPKA}-obrazec`, name: 'образец', moyo: 'Анна', kto: { ...KTO, imya: 'Ромашкина Аня' }, vidy: SRAZU, listy: PO_IMENI, pravki: otvety('Анна', { pochemu: { 'Чем мне нравится моё имя': 'оно короткое, красивое и читается одинаково с двух сторон.' }, formy: {}, vyvod: {} }), word: `${PAPKA}-obrazec`, veer: ['russkiy', 'formy', 'oblozhka', 'otkuda', 'tyozki'], fon: '#d9c6ea' },
  { f: `${PAPKA}-obrazec-malchik`, name: 'образец для мальчика', moyo: 'Иван', kto: { ...KTO, imya: 'Ромашкин Ваня' }, vidy: SRAZU, listy: PO_IMENI, pravki: otvety('Иван', {
    pochemu: { 'Кто выбрал мне имя': 'папа, а мама согласилась', 'Почему выбрали это имя': 'в честь дедушки. Его зовут Иван Николаевич, он строитель.', 'Какие ещё имена предлагали': 'Пётр и Матвей', 'Чем мне нравится моё имя': 'оно сильное и простое. Так зовут героев многих сказок.' },
    formy: { 'Дома меня зовут': 'Ванюша' },
    vyvod: { 'Что меня удивило': 'в каждой стране есть свой Иван, только пишут его по-разному.', 'Чем я могу прославить своё имя': 'научиться строить дома, как дедушка.' },
  }), word: `${PAPKA}-obrazec-malchik`, veer: ['bukvy', 'formy', 'oblozhka', 'otkuda', 'strany'], fon: '#bfe3f7' },
  { f: `${PAPKA}-shablon`, name: 'шаблон', vidy: SRAZU, listy: PUSTOY, shablon: true, word: `${PAPKA}-shablon`, veer: ['tyozki', 'formy', 'oblozhka', 'pochemu', 'russkiy'], fon: '#ffd200' },
  { f: `${PAPKA}-raskraska`, name: 'раскраска', vidy: SRAZU, listy: PUSTOY, shablon: true, chb: true, stroki: true, veer: ['tyozki', 'formy', 'oblozhka', 'otkuda', 'vyvod'], fon: '#b8e0b0' },
];
export const KARTA = ['образец', ['formy', 'oblozhka', 'otkuda'], '#d9c6ea'];
/** Главная картинка: листы на столе [лист, x, y, ширина, наклон]. */
export const NA_STOLE = [['russkiy', 74, 122, 126, -7], ['tyozki', 466, 120, 126, 6], ['strany', 452, 262, 122, -4], ['shifr', 92, 268, 122, 5], ['formy', 352, 186, 166, 3], ['oblozhka', 200, 184, 178, -3]];
export const KARANDASHI = [[232, 338, -4, '#e0354a', 96], [322, 25, 6, '#4a86c8', 60]];
