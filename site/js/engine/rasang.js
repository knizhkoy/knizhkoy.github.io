// Движок страницы «Рассказ на английском с переводом».
// Конструктор рассказов с проверкой грамматики (a/an, have/has, he/she, множественное число),
// выборка 30 готовых рассказов и 8 рассказов для чтения, проверка ответов тренажёра и разметка PDF.

import { RASSKAZY_1 } from './rasang-dannye-1.js';
import { RASSKAZY_2 } from './rasang-dannye-2.js';
import {
  FAQ,
  HOBBIES,
  MISTAKES,
  PETS,
  PHRASES,
  READING_STORIES,
  SUBJECTS,
  TEMY,
  TRAINER_BUILD,
  TRAINER_FILL,
  UROVNI,
} from './rasang-slova.js';
import { shirina } from './shirina.js';

export {
  FAQ,
  HOBBIES,
  MISTAKES,
  PETS,
  PHRASES,
  READING_STORIES,
  SUBJECTS,
  TEMY,
  TRAINER_BUILD,
  TRAINER_FILL,
  UROVNI,
};

export const ALL_STORIES = [...RASSKAZY_1, ...RASSKAZY_2];

export const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const countWords = (text) => {
  const t = String(text ?? '').trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
};

export const estKirillicaVAngl = (s) => /[А-Яа-яЁё]/.test(String(s ?? ''));
export const hasLongDash = (s) => /\u2014/.test(String(s ?? ''));

export function getAllStories() { return ALL_STORIES; }
export function getReadingStories() { return READING_STORIES; }
export function getStory(tema, uroven) {
  return ALL_STORIES.find((s) => s.tema === tema && s.uroven === uroven) ?? ALL_STORIES[0];
}
export function getStoriesByTema(tema) {
  return ALL_STORIES.filter((s) => s.tema === tema);
}
export function getStoriesByLevel(uroven) {
  return ALL_STORIES.filter((s) => s.uroven === uroven);
}

/** Выбор артикля a / an по первому звуку английского слова. */
export function articleFor(phrase) {
  const w = String(phrase ?? '').trim().toLowerCase().replace(/^[^a-z]+/, '');
  if (!w) return 'a';
  if (/^(hour|honest|honour|heir)/.test(w)) return 'an';
  if (/^(uni[fv]|euro|use|one|once|utensil|ukulele)/.test(w)) return 'a';
  if (/^[aeiou]/.test(w)) return 'an';
  return 'a';
}

export const withArticle = (phrase) => `${articleFor(phrase)} ${String(phrase ?? '').trim()}`;

/** Множественное число для английского существительного. */
export function pluralEn(n, sg, pl) {
  const count = Number(n);
  if (count === 1) return `one ${sg}`;
  const form = pl ?? `${sg}s`;
  return `${numWordEn(count)} ${form}`;
}

const NUM_WORDS_EN = [
  'no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
];

export function numWordEn(n) {
  const v = Math.max(0, Math.round(Number(n) || 0));
  return v < NUM_WORDS_EN.length ? NUM_WORDS_EN[v] : String(v);
}

export function pluralRu(n, one, few, many) {
  const v = Math.abs(Math.round(Number(n) || 0));
  const m10 = v % 10;
  const m100 = v % 100;
  if (m100 >= 11 && m100 <= 14) return many;
  if (m10 === 1) return one;
  if (m10 >= 2 && m10 <= 4) return few;
  return many;
}

const NUM_RU = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять', 'десять', 'одиннадцать', 'двенадцать', 'тринадцать'];
const DETEY = ['', 'один', 'двое', 'трое', 'четверо', 'пятеро', 'шестеро', 'семеро'];
const goda = (n) => `${n}\u00a0${pluralRu(n, 'год', 'года', 'лет')}`;

// Имена и клички, которые знаем в обе стороны; остальные русские пишем латиницей по буквам.
const IMENA = {
  Коля: 'Kolya', Лена: 'Lena', Петя: 'Petya', Оля: 'Olya', Миша: 'Misha', Катя: 'Katya', Света: 'Sveta', Игорь: 'Igor',
  Мурка: 'Murka', Барсик: 'Barsik', Тоби: 'Toby', Рекс: 'Rex', Киви: 'Kiwi', Санни: 'Sunny', Голди: 'Goldie',
};
const LAT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
// Город: по-английски и «в …» по-русски.
const GORODA = {
  Москва: ['Moscow', 'Москве'], 'Санкт-Петербург': ['St Petersburg', 'Санкт-Петербурге'], Казань: ['Kazan', 'Казани'], Новосибирск: ['Novosibirsk', 'Новосибирске'],
  Екатеринбург: ['Yekaterinburg', 'Екатеринбурге'], Самара: ['Samara', 'Самаре'], Омск: ['Omsk', 'Омске'], Челябинск: ['Chelyabinsk', 'Челябинске'], Уфа: ['Ufa', 'Уфе'],
  Пермь: ['Perm', 'Перми'], Волгоград: ['Volgograd', 'Волгограде'], Воронеж: ['Voronezh', 'Воронеже'], Саратов: ['Saratov', 'Саратове'], Тюмень: ['Tyumen', 'Тюмени'],
  'Нижний Новгород': ['Nizhny Novgorod', 'Нижнем Новгороде'], 'Ростов-на-Дону': ['Rostov-on-Don', 'Ростове-на-Дону'],
  Сочи: ['Sochi', 'Сочи'], Тула: ['Tula', 'Туле'], Тверь: ['Tver', 'Твери'], Минск: ['Minsk', 'Минске'], Томск: ['Tomsk', 'Томске'], Иркутск: ['Irkutsk', 'Иркутске'],
};

const bolshaya = (s) => s.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/-(На|Де|Ла)-/g, (x) => x.toLowerCase());

/** Русские буквы – латиницей: Антон – Anton, Юля – Yulya. */
export function latinicey(s) {
  return String(s ?? '').replace(/[А-Яа-яЁё]/g, (b) => {
    const l = LAT[b.toLowerCase()] ?? '';
    return b === b.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1);
  });
}

export function cleanEnglishText(s, fallback) {
  const chistoe = latinicey(s).replace(/[^A-Za-z0-9\s'’-]/g, '').replace(/\s+/g, ' ').trim();
  return /[A-Za-z]/.test(chistoe) ? chistoe : fallback;
}

/** Имя или кличка на двух языках. */
export function resolveNames(nameInput, fallbackEn = 'Kolya') {
  const raw = String(nameInput ?? '').replace(/[^\p{L}\p{N}\s'’-]/gu, '').replace(/\s+/g, ' ').trim();
  const imya = bolshaya(/\p{L}/u.test(raw) ? raw : fallbackEn);
  const para = Object.entries(IMENA).find(([ru, en]) => ru === imya || en === imya);
  if (para) return { en: para[1], ru: para[0] };
  return { en: cleanEnglishText(imya, fallbackEn), ru: imya };
}

/** Город: en – после in, ru – уже с предлогом «в». obshchiy – название не указано. */
export function resolveCity(cityInput) {
  const raw = String(cityInput ?? '').replace(/[^\p{L}\p{N}\s.'’-]/gu, '').replace(/\s+/g, ' ').trim();
  const low = raw.toLowerCase().replace(/^(an?|the|my|small|мой|моя|моё|небольшой|маленький|город|г\.|село|деревня|пос[её]лок|станица)\s+/g, '').replace(/^(small|big)\s+/, '');
  if (/^(village|деревня|село|пос[её]лок|станица)$/.test(low)) return { en: 'a small village', ru: 'в\u00a0небольшом селе', obshchiy: true };
  if (!/\p{L}/u.test(raw) || /^(town|city|город|городок)$/.test(low)) return { en: 'a small town', ru: 'в\u00a0небольшом городе', obshchiy: true };
  const vid = /^(село|деревня|пос[её]лок|станица)\s/i.exec(raw)?.[1].toLowerCase();
  const nazv = bolshaya(raw.replace(/^(г\.\s*|(город|село|деревня|пос[её]лок|станица)\s+)/i, ''));
  const para = Object.entries(GORODA).find(([ru, [en]]) => ru.toLowerCase() === nazv.toLowerCase() || en.toLowerCase() === nazv.toLowerCase());
  if (para) return { en: para[1][0], ru: `в\u00a0${para[1][1]}`, obshchiy: false };
  const gde = { село: 'селе', деревня: 'деревне', поселок: 'посёлке', посёлок: 'посёлке', станица: 'станице' }[vid] ?? 'городе';
  return { en: cleanEnglishText(nazv, 'a small town'), ru: `в\u00a0${gde} ${nazv}`, obshchiy: false };
}

const spisok = (a, i) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${i} ${a.at(-1)}`);

function getHobbyObjects(ids) {
  const vse = [...new Set(Array.isArray(ids) ? ids : [])].map((id) => HOBBIES.find((h) => h.id === id)).filter(Boolean);
  return vse.length ? vse.slice(0, 4) : [HOBBIES[0], HOBBIES[2]];
}

/** Перечень увлечений: игры собираем вместе – playing football and chess, играть в футбол и шахматы. */
function perechen(hh, pole) {
  const po = { en: 'playing', verb: 'play', we: 'play', inf: 'играть в', ya: 'играю в', my: 'играем в' }[pole];
  const ru = /^(inf|ya|my)$/.test(pole);
  const i = ru ? 'и' : 'and';
  const igry = hh.filter((h) => h.game).map((h) => h.game[ru ? 1 : 0]);
  const chasti = hh.filter((h) => !h.game).map((h) => h[pole]);
  if (igry.length) chasti.push(`${po} ${spisok(igry, i)}`);
  return spisok(chasti, i);
}

function semya(b, s) {
  const en = ['my mum', 'my dad'];
  const ru = ['мама', 'папа'];
  if (b) { en.push(b === 1 ? 'my brother' : `my ${numWordEn(b)} brothers`); ru.push(b === 1 ? 'брат' : `${NUM_RU[b]} ${pluralRu(b, 'брат', 'брата', 'братьев')}`); }
  if (s) { en.push(s === 1 ? 'my sister' : `my ${numWordEn(s)} sisters`); ru.push(s === 1 ? 'сестра' : `${s === 2 ? 'две' : NUM_RU[s]} ${pluralRu(s, 'сестра', 'сестры', 'сестёр')}`); }
  const n = 3 + b + s;
  return [
    `There are ${numWordEn(n)} people in my family: ${spisok([...en, 'me'], 'and')}.`,
    `В моей семье ${NUM_RU[n]} ${pluralRu(n, 'человек', 'человека', 'человек')}: ${spisok([...ru, 'я'], 'и')}.`,
  ];
}

const chislo = (v, zapas, min, max) => {
  const n = v === '' || v == null ? NaN : Math.round(Number(v));
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : zapas));
};

// Где глагол переводится не так, как после «люблю».
const SLOVAR_DEL = { swimming: 'ходить в бассейн', cooking: 'готовить что-нибудь простое', gardening: 'ухаживать за своими растениями' };

// Слова к теме: в словарик попадают только те, что есть в самом рассказе.
const SLOVA_TEM = {
  'o-sebe': [['favourite', 'любимый'], ['free time', 'свободное время'], ['calm', 'спокойный'], ['walk home', 'идти домой'], ['race against time', 'гонка со временем'], ['dictionary', 'словарь']],
  'o-seme': [['people', 'люди'], ['have tea', 'пить чай'], ['kitchen', 'кухня'], ['tell', 'рассказывать'], ['wash up', 'мыть посуду'], ['rubbish', 'мусор'], ['pancakes', 'блины'], ['quiet', 'тихий'], ['photo album', 'фотоальбом'], ['kettle', 'чайник']],
  'o-druge': [['kind', 'добрый'], ['tell the truth', 'говорить правду'], ['tells the truth', 'говорит правду'], ['ill', 'больной'], ['argue', 'спорить'], ['laugh', 'смеяться'], ['quiet', 'тихий'], ['honestly', 'честно'], ['same class', 'один и тот же класс'], ['after school', 'после школы']],
  'o-klasse': [['pupils', 'ученики'], ['windowsills', 'подоконники'], ['share a desk', 'сидеть за одной партой'], ['shout', 'кричать'], ['at break', 'на перемене'], ['poster', 'плакат'], ['fall behind', 'отставать'], ['falls behind', 'отстаёт']],
  'o-shkole': [['floors', 'этажи'], ['yard', 'двор'], ['same class', 'один и тот же класс'], ['canteen', 'столовая'], ['ground floor', 'первый этаж (брит.)'], ['library', 'библиотека'], ['give a talk', 'делать доклад'], ['gave a talk', 'делал(а) доклад'], ['test', 'контрольная']],
  'o-pitomce': [['fresh water', 'свежая вода'], ['look after', 'ухаживать, заботиться'], ['looking after', 'забота, уход'], ['wake up', 'просыпаться'], ['never bored', 'никогда не скучно'], ['fridge', 'холодильник'], ['dream of', 'мечтать о'], ['responsibility', 'ответственность'], ['ears', 'уши'], ['choose', 'выбирать'], ['throw a ball', 'бросать мяч'], ['every morning', 'каждое утро'], ['live', 'жить'], ['lived', 'жил(а)']],
  'moy-den': [['get up', 'вставать'], ['get dressed', 'одеваться'], ['porridge', 'каша'], ['have lunch', 'обедать'], ['has dinner', 'ужинает'], ['homework', 'домашнее задание'], ['pack my bag', 'собирать рюкзак'], ['alarm clocks', 'будильники'], ['go to bed', 'ложиться спать']],
  'moyo-hobbi': [['favourite', 'любимый'], ['at weekends', 'по выходным'], ['never bored', 'никогда не скучно'], ['remember', 'помнить'], ['time flies', 'время летит'], ['waste of time', 'трата времени'], ['relax', 'расслабиться']],
  'moya-komnata': [['bed', 'кровать'], ['desk', 'письменный стол'], ['wardrobe', 'шкаф для одежды'], ['street', 'улица'], ['walls', 'стены'], ['tidy', 'убирать'], ['dust', 'вытирать пыль'], ['cosy', 'уютный'], ['paint', 'красить'], ['bookcase', 'книжный шкаф']],
  kanikuly: [['holidays', 'каникулы'], ['stay at home', 'оставаться дома'], ['near', 'рядом'], ['sleep late', 'спать допоздна'], ['village', 'деревня'], ['raspberries', 'малина'], ['row a boat', 'грести, плыть на вёслах'], ['lake', 'озеро'], ['tent', 'палатка'], ['storm', 'гроза, буря'], ['miss', 'скучать по']],
};

/**
 * Конструктор «Мой рассказ»: у каждой из 10 тем свой текст на трёх уровнях.
 * 2–4 класс – 6 предложений, 5–6 – 10, 7–9 – 14; каждая пара – одно предложение и его перевод.
 */
export function generateStory(opts = {}) {
  const tema = TEMY.some((t) => t.id === opts.tema) ? opts.tema : 'o-sebe';
  const uroven = UROVNI.some((u) => u.id === opts.uroven) ? opts.uroven : '5-6';
  const L = ['2-4', '5-6', '7-9'].indexOf(uroven) + 1;
  const g = (m, f) => (opts.gender === 'girl' ? f : m);
  const d = (m, f) => (opts.friendGender === 'girl' ? f : m);
  const imya = resolveNames(opts.name, g('Kolya', 'Lena'));
  const drug = resolveNames(opts.friendName, d('Misha', 'Katya'));
  const city = resolveCity(opts.city);
  const age = chislo(opts.age, [9, 11, 14][L - 1], 6, 18);
  const klass = chislo(opts.classNum, [3, 5, 8][L - 1], 1, 11);
  const b = chislo(opts.brothers, 0, 0, 5);
  const s = chislo(opts.sisters, 0, 0, 5);
  const subj = SUBJECTS.find((x) => x.id.toLowerCase() === String(opts.subject ?? '').toLowerCase()) ?? SUBJECTS[0];
  const hh = getHobbyObjects(opts.hobbies);
  const pet = PETS.find((x) => x.id === opts.pet) ?? PETS[0];
  const est = pet.id !== 'none';
  const klichka = est ? resolveNames(opts.petName, pet.defaultName) : null;

  const h = (pole, a = hh) => perechen(a, pole);
  const He = d('He', 'She');
  const he = He.toLowerCase();
  const druG = d('друг', 'подруга');
  const moyDrug = `${d('мой друг', 'моя подруга')} ${drug.ru}`;
  const MoyDrug = `М${moyDrug.slice(1)}`;
  // {N} – просто кличка; polno – «My cat Murka» там, где питомец ещё не назван.
  const pro = (para, polno) => [
    para[0].replaceAll('{N}', (_, i) => (polno ? `${i ? 'my' : 'My'} ${pet.en} ${klichka.en}` : klichka.en)),
    para[1].replaceAll('{N}', (_, i) => (polno ? `${i ? (pet.rod === 'f' ? 'моя' : 'мой') : (pet.rod === 'f' ? 'Моя' : 'Мой')} ${pet.ru} ${klichka.ru}` : klichka.ru)),
  ];
  const uMenya = est
    ? [`I have ${withArticle(pet.en)} called ${klichka.en}.`, `У меня есть ${pet.ru} по кличке ${klichka.ru}.`]
    : ['I do not have a pet, but I would love to have a dog.', 'У меня нет питомца, но я очень хочу собаку.'];

  // [с какого уровня нужно, английский, русский]
  const T = [];
  const est1 = (...a) => T.push([1, ...a]);
  const est2 = (...a) => T.push([2, ...a]);
  const est3 = (...a) => T.push([3, ...a]);
  const tolko1 = (...a) => { if (L === 1) T.push([1, ...a]); };

  if (tema === 'o-sebe') {
    est1(`Hello, my name is ${imya.en}.`, `Привет, меня зовут ${imya.ru}.`);
    est1(`I am ${numWordEn(age)} years old, and I am in Year ${klass}.`, `Мне ${goda(age)}, я учусь в\u00a0${klass}\u00a0классе.`);
    est1(`I live in ${city.en} with my family.`, `Я живу ${city.ru} со своей семьёй.`);
    est2(...semya(b, s));
    est1(`My favourite subject is ${subj.id} ${subj.why[0]}.`, `Мой любимый предмет – ${subj.ru}, ${subj.why[1]}.`);
    est3('I am not very good at getting up early, so every morning is a race against time.', 'Рано вставать у меня получается плохо, поэтому каждое утро – это гонка со временем.');
    est1(`In my free time I like ${h('en')}.`, `В свободное время я люблю ${h('inf')}.`);
    est2(...hh[0].d);
    est1(...uMenya);
    est2(...(est ? pro(pet.c) : ['For now I often walk our neighbour’s dog.', 'А пока я часто гуляю с соседской собакой.']));
    est3(`My best friend ${drug.en} is in my class, and we usually walk home together.`, `${d('Мой лучший друг', 'Моя лучшая подруга')} ${drug.ru} учится со мной в\u00a0одном классе, и домой мы обычно идём вместе.`);
    est2('I am quite calm, but with my friends I laugh a lot.', 'Я довольно спокойный человек, но с друзьями много смеюсь.');
    est3('This year I want to read a whole book in English without a dictionary.', 'В этом году я хочу прочитать целую книгу на английском без словаря.');
    est3('I do not know yet what job I will choose, but I would like to do something useful.', 'Я пока не знаю, какую профессию выберу, но хочу заниматься чем-то полезным.');
  } else if (tema === 'o-seme') {
    est1(`My name is ${imya.en}, and I am ${numWordEn(age)}.`, `Меня зовут ${imya.ru}, мне ${goda(age)}.`);
    est1(...semya(b, s));
    est1(`We live in ${city.en}.`, `Мы живём ${city.ru}.`);
    if (b + s === 0) est2('I have no brothers or sisters, but my cousins often come to see us.', 'Родных братьев и сестёр у меня нет, но к нам часто приезжают двоюродные.');
    else if (b + s === 1) est2(`Sometimes my ${b ? 'brother' : 'sister'} and I argue, but we never stay angry for long.`, `Иногда мы с ${b ? 'братом' : 'сестрой'} ссоримся, но никогда не сердимся долго.`);
    else est2(`It is never quiet at home, because there are ${numWordEn(b + s + 1)} children in our family.`, `Дома никогда не бывает тихо, ведь у нас в семье ${DETEY[b + s + 1] ?? NUM_RU[b + s + 1]} детей.`);
    est1(...(est ? [`We also have ${withArticle(pet.en)} called ${klichka.en}.`, `Ещё у нас есть ${pet.ru} по кличке ${klichka.ru}.`] : ['We do not have a pet yet, but we often talk about a dog.', 'Питомца у нас пока нет, но мы часто говорим о собаке.']));
    est2('Everyone has a job at home: Dad cooks dinner, Mum waters the plants, and I take out the rubbish.', 'Дома у каждого есть своё дело: папа готовит ужин, мама поливает цветы, а я выношу мусор.');
    est1('In the evening we have tea in the kitchen and tell each other about our day.', 'Вечером мы пьём чай на кухне и рассказываем друг другу, как прошёл день.');
    est2(`At weekends we like ${h('en')} together.`, `По выходным мы любим вместе ${h('inf')}.`);
    est3(`My parents know that I love ${subj.id}, so they often ask what we did in class.`, `Родители знают, что я люблю ${subj.vin}, и часто спрашивают, что мы делали на уроке.`);
    est3('We have an old photo album, and Granny knows a story about every picture in it.', 'У нас есть старый фотоальбом, и бабушка знает историю про каждую фотографию в нём.');
    est3('Every New Year we mark how tall we are on the kitchen door.', 'Каждый Новый год мы отмечаем свой рост на кухонной двери.');
    est3('When somebody is tired or upset, the others do not ask too many questions and just put the kettle on.', 'Когда кто-то устал или расстроен, остальные не задают лишних вопросов, а просто ставят чайник.');
    tolko1('I love my family very much.', 'Я очень люблю свою семью.');
    est2('I would not change anything about my family.', `Я бы ничего не ${g('стал', 'стала')} менять в своей семье.`);
  } else if (tema === 'o-druge') {
    est1(`My best friend is called ${drug.en}.`, `${d('Моего лучшего друга', 'Мою лучшую подругу')} зовут ${drug.ru}.`);
    est1(`We are both ${numWordEn(age)}, and we are in the same class.`, `Нам ${opts.gender === 'girl' && opts.friendGender === 'girl' ? 'обеим' : 'обоим'} по ${goda(age)}, и мы учимся в\u00a0одном классе.`);
    est2(`We met on my first day at school, when ${drug.en} gave me a green pencil.`, `Мы познакомились в мой первый школьный день: ${drug.ru} ${d('подарил', 'подарила')} мне зелёный карандаш.`);
    est1(`${He} is kind and funny, and ${he} always tells the truth.`, `${d('Он добрый и весёлый и всегда говорит правду', 'Она добрая и весёлая и всегда говорит правду')}.`);
    est3(`We are quite different: I think first and then speak, and ${drug.en} does it the other way round.`, `Мы довольно разные: я сначала думаю, а потом говорю, а ${drug.ru} – наоборот.`);
    est1(`We both like ${subj.id} ${subj.why[0]}.`, `Мы ${opts.gender === 'girl' && opts.friendGender === 'girl' ? 'обе' : 'оба'} любим ${subj.vin}, ${subj.why[1]}.`);
    est1(`After school we often ${h('we')} together.`, `После школы мы часто вместе ${h('my')}.`);
    est2(...(est
      ? [`${drug.en} often visits me and always says hello to my ${pet.en} ${klichka.en} first.`, `${drug.ru} часто приходит ко мне в гости и всегда сначала здоровается с ${pet.tv} по кличке ${klichka.ru}.`]
      : [`${He} has a funny little dog, and we often walk it together.`, `У ${d('него', 'неё')} есть смешная маленькая собака, и мы часто гуляем с ней вместе.`]));
    est2(`When I am ill, ${he} calls me and tells me what the homework is.`, `Когда я болею, ${d('он', 'она')} звонит мне и говорит, что задали на дом.`);
    est3(`Once ${he} told me honestly that my project was boring, and ${he} was right.`, `Однажды ${d('он честно сказал', 'она честно сказала')} мне, что мой проект скучный, и ${d('был прав', 'была права')}.`);
    est3('I did not like it at first, but then we made the project better together.', 'Сначала мне это не понравилось, но потом мы вместе сделали проект лучше.');
    est2('Sometimes we argue, but ten minutes later we are laughing again.', 'Иногда мы спорим, но через десять минут уже снова смеёмся.');
    est1('I am very happy to have such a friend.', `Я очень ${g('рад', 'рада')}, что у меня есть ${d('такой друг', 'такая подруга')}.`);
    est3('For me, a real friend is someone you can also be quiet with.', 'Для меня настоящий друг – это тот, с кем можно и помолчать.');
  } else if (tema === 'o-klasse') {
    est1(`My name is ${imya.en}, and I am in Year ${klass}.`, `Меня зовут ${imya.ru}, я учусь в\u00a0${klass}\u00a0классе.`);
    est1('There are twenty-five pupils in our class.', 'В нашем классе двадцать пять учеников.');
    est1('Our classroom is light, and there are plants on the windowsills.', 'Наш кабинет светлый, а на подоконниках стоят цветы.');
    est1(`I share a desk with my friend ${drug.en}.`, `Со мной за партой сидит ${moyDrug}.`);
    est1(`Most of all I like ${subj.id} ${subj.why[0]}.`, `Больше всего я люблю ${subj.vin}, ${subj.why[1]}.`);
    est3('Some of us are good at maths, others sing or draw, so we do every project as a team.', 'Одни у нас сильны в математике, другие поют или рисуют, поэтому каждый проект мы делаем командой.');
    est2(`I also like ${h('en')}, and some of my classmates do too.`, `Ещё я люблю ${h('inf')}, и некоторые мои одноклассники тоже.`);
    est2('Our teacher never shouts: she just waits until we are quiet.', 'Наша учительница никогда не кричит: она просто ждёт, пока мы успокоимся.');
    est2(...(est
      ? [`Last month we made a poster about our pets, and my ${pet.en} ${klichka.en} is on it too.`, `В прошлом месяце мы делали плакат о наших питомцах, и ${pet.rod === 'f' ? 'моя' : 'мой'} ${pet.ru} ${klichka.ru} там тоже есть.`]
      : ['Last month we made a poster about our families, and everyone brought a photo.', 'В прошлом месяце мы делали плакат о наших семьях, и каждый принёс фотографию.']));
    est3('We do not always agree, and some class meetings turn into long debates.', 'Мы не всегда согласны друг с другом, и некоторые классные собрания превращаются в долгие споры.');
    est3('But when someone falls behind, there is always a person who stays after lessons to help.', 'Но если кто-то отстаёт, всегда находится тот, кто остаётся после уроков и помогает.');
    est3('In spring we are going on a trip together, and we have already decided what to eat on the way.', 'Весной мы вместе едем в поездку и уже решили, что будем есть в дороге.');
    tolko1('I like my class very much.', 'Мне очень нравится мой класс.');
    est2('We are noisy at break, but I would not swap my class for any other.', `На перемене мы шумим, но я бы не ${g('променял', 'променяла')} свой класс ни на какой другой.`);
  } else if (tema === 'o-shkole') {
    est1(`My name is ${imya.en}, and I am in Year ${klass}.`, `Меня зовут ${imya.ru}, я учусь в\u00a0${klass}\u00a0классе.`);
    est1(`My school is in ${city.en}.`, `Моя школа находится ${city.ru}.`);
    est1('It has three floors and a big yard.', 'В ней три этажа и большой двор.');
    est2('Lessons start at half past eight, but I usually come ten minutes early.', 'Уроки начинаются в половине девятого, но обычно я прихожу на десять минут раньше.');
    est2('The canteen is on the ground floor, so in the morning the whole school smells of buns.', 'Столовая на первом этаже, поэтому утром вся школа пахнет булочками.');
    est1(`My favourite subject is ${subj.id} ${subj.why[0]}.`, `Мой любимый предмет – ${subj.ru}, ${subj.why[1]}.`);
    est1(`My best friend ${drug.en} is in the same class.`, `${d('Мой лучший друг', 'Моя лучшая подруга')} ${drug.ru} учится в том же классе.`);
    est2('I also like the library: it is warm and quiet there.', 'Ещё я люблю библиотеку: там тепло и тихо.');
    est3('Once a year older pupils teach the younger ones for a whole day.', 'Раз в год старшеклассники целый день сами ведут уроки у младших.');
    est3('Last year I gave a talk in front of the whole school, and my hands were shaking.', `В прошлом году я ${g('делал', 'делала')} доклад перед всей школой, и у меня дрожали руки.`);
    est3('Now I know that it gets easier every time.', 'Теперь я знаю, что с каждым разом становится легче.');
    est2(`After lessons I do my homework, and then I ${h('verb')}.`, `После уроков я делаю домашнее задание, а потом ${h('ya')}.`);
    est3('Of course, sometimes I get tired of tests and count the days until the holidays.', 'Конечно, иногда я устаю от контрольных и считаю дни до каникул.');
    tolko1('I like going to school.', 'Мне нравится ходить в школу.');
    est2('It is an ordinary school, but for me it is the best one.', 'Это обычная школа, но для меня она самая лучшая.');
  } else if (tema === 'o-pitomce' && est) {
    est1(...uMenya);
    est1(`${klichka.en} has lived with us for two years.`, `${klichka.ru} живёт у нас два года.`);
    est3(`Before we got ${withArticle(pet.en)}, I read two books about ${pet.many}.`, `Прежде чем мы завели ${pet.zavel}, я ${g('прочитал', 'прочитала')} две книги о ${pet.mn}.`);
    est3('In real life many things turned out to be different.', 'В жизни многое оказалось не так, как в книгах.');
    est1(...pro(pet.a));
    est1(...pro(pet.b));
    est2(...pro(pet.c));
    est1(`Every morning I give my ${pet.en} food${pet.id === 'fish' ? '' : ' and fresh water'}.`, pet.id === 'fish' ? `Каждое утро я кормлю ${pet.vin}.` : `Каждое утро я даю ${pet.dat} еду и свежую воду.`);
    est2(`I am ${numWordEn(age)}, and looking after ${klichka.en} is my job.`, `Мне ${goda(age)}, и забота о питомце – моя обязанность.`);
    est2(`When my friend ${drug.en} comes to see me, ${he} says hello to ${klichka.en} first and then to me.`, `Когда ко мне приходит ${moyDrug}, ${d('он', 'она')} сначала здоровается с ${pet.tv}, а потом со мной.`);
    est3('When I go away, I leave a long list of instructions on the fridge.', 'Когда я уезжаю, я оставляю на холодильнике длинный список указаний.');
    est3('You cannot forget about a living creature just because you are tired.', 'О живом существе нельзя забыть только потому, что ты устал.');
    est1(`I love my ${pet.en} very much.`, `Я очень люблю ${pet.vin}.`);
    est2('A pet is a lot of work, but I am never bored.', 'Питомец – это много хлопот, зато мне никогда не скучно.');
  } else if (tema === 'o-pitomce') {
    est1('I do not have a pet yet, but I dream of a dog.', 'У меня пока нет питомца, но я мечтаю о собаке.');
    est1('I want a small brown dog with long ears.', 'Я хочу маленькую коричневую собаку с длинными ушами.');
    est1('I have already chosen a name: Toby.', `Я уже ${g('выбрал', 'выбрала')} кличку – Тоби.`);
    est2(`My parents say that a dog is a big responsibility, and I am only ${numWordEn(age)}.`, `Родители говорят, что собака – это большая ответственность, а мне всего ${goda(age)}.`);
    est2('That is why I am practising: I get up early and water the plants every day.', 'Поэтому я тренируюсь: рано встаю и каждый день поливаю цветы.');
    est2('I have also read a book about dogs.', `А ещё я ${g('прочитал', 'прочитала')} книгу о собаках.`);
    est3('A dog needs at least two walks a day, even in the rain.', 'Собаке нужно не меньше двух прогулок в день, даже в дождь.');
    est3('It also needs training, and that takes patience.', 'Ещё её нужно учить, а для этого требуется терпение.');
    est1(`My friend ${drug.en} often walks ${d('his', 'her')} dog and takes me with ${d('him', 'her')}.`, `${MoyDrug} часто гуляет со своей собакой и берёт меня с собой.`);
    est1('We throw a ball, and the dog always brings it back.', 'Мы бросаем мяч, и собака всегда приносит его обратно.');
    est3('My family is still thinking, but last week Dad looked at dog baskets in a shop.', 'В семье пока думают, но на прошлой неделе папа разглядывал в магазине лежанки для собак.');
    est3('I think it is a good sign.', 'По-моему, это хороший знак.');
    est2('I know that I will have to walk my dog before school.', 'Я знаю, что гулять с собакой придётся ещё до школы.');
    est1('I hope that one day I will have my own dog.', 'Надеюсь, что однажды у меня будет своя собака.');
  } else if (tema === 'moy-den') {
    est1('I usually get up at seven o’clock.', 'Обычно я встаю в семь часов.');
    est3('Mornings are hard for me, so I set two alarm clocks.', 'Утро даётся мне тяжело, поэтому я завожу два будильника.');
    est1('I wash, get dressed and have porridge for breakfast.', 'Я умываюсь, одеваюсь и ем на завтрак кашу.');
    est2(...(est ? [`Before school I also feed my ${pet.en} ${klichka.en}.`, `Перед школой я ещё кормлю ${pet.vin} по кличке ${klichka.ru}.`] : ['Before school I always check my bag.', 'Перед школой я всегда проверяю рюкзак.']));
    est2(`My friend ${drug.en} waits for me at the corner, and we walk to school together.`, `${MoyDrug} ждёт меня на углу, и мы вместе идём в школу.`);
    est1(`Lessons start at half past eight, and I am always happy when we have ${subj.id}.`, `Уроки начинаются в половине девятого, и я всегда ${g('рад', 'рада')}, когда у нас ${subj.ru}.`);
    est1('After school I have lunch and do my homework.', 'После школы я обедаю и делаю домашнее задание.');
    est3('I start with the hardest task while my head is still fresh.', 'Я начинаю с самого трудного задания, пока голова ещё свежая.');
    est1(`Then I ${h('verb')}.`, `Потом я ${h('ya')}.`);
    est3('On Tuesdays and Thursdays I have extra English, so those days are longer.', 'По вторникам и четвергам у меня дополнительный английский, поэтому эти дни длиннее.');
    est2('At seven in the evening the whole family has dinner.', 'В семь вечера вся семья ужинает.');
    est2('Before bed I pack my bag and choose my clothes for the next day.', 'Перед сном я собираю рюкзак и выбираю одежду на следующий день.');
    if (L < 3) est1('I go to bed at half past nine.', 'Я ложусь спать в половине десятого.');
    est3('I go to bed at half past ten.', 'Я ложусь спать в половине одиннадцатого.');
    est3('In the morning both alarm clocks ring, and it all starts again.', 'А утром звонят оба будильника, и всё начинается сначала.');
  } else if (tema === 'moyo-hobbi') {
    const [h0, ...drugie] = hh;
    est1(`My favourite hobby is ${h0.en}.`, `Моё любимое занятие – ${h0.inf}.`);
    est2(`I started when I was ${numWordEn(Math.max(5, age - 2))}.`, `Я ${g('начал', 'начала')}, когда мне было ${goda(Math.max(5, age - 2))}.`);
    est2('I still remember how it all started.', 'Я до сих пор помню, как всё начиналось.');
    est1(...h0.d);
    est3(...h0.d2);
    est1('I usually have time for my hobby after school or at weekends.', 'Обычно время на любимое занятие у меня есть после школы или по выходным.');
    est1(`My friend ${drug.en} likes ${h0.en} too.`, `${MoyDrug} тоже любит ${h0.inf}.`);
    est3('Some people say that a hobby is a waste of time, but I do not agree.', `Некоторые говорят, что хобби – пустая трата времени, но я не ${g('согласен', 'согласна')}.`);
    est3('After a difficult test my hobby helps me to relax and think about something else.', 'После трудной контрольной любимое занятие помогает мне расслабиться и подумать о другом.');
    est2('My family supports me, and Mum always asks how it is going.', 'Семья меня поддерживает, а мама всегда спрашивает, как идут дела.');
    est1(...(drugie.length ? [`I also like ${h('en', drugie)}.`, `Ещё я люблю ${h('inf', drugie)}.`] : ['I would also like to learn to play the guitar.', 'Ещё я хочу научиться играть на гитаре.']));
    est3('I do not think about becoming famous: I simply enjoy it.', 'Я не думаю о славе: мне просто это нравится.');
    tolko1('I am never bored!', 'Мне никогда не скучно!');
    est2('When I am busy with my hobby, time flies.', 'Когда я занимаюсь любимым делом, время летит незаметно.');
  } else if (tema === 'moya-komnata') {
    est1('My room is small, but I like it.', 'Моя комната небольшая, но она мне нравится.');
    est1('There is a bed, a desk and a wardrobe in it.', 'В ней стоят кровать, письменный стол и шкаф.');
    est1('My desk is near the window, so I can see the street.', 'Мой стол стоит у окна, поэтому мне видно улицу.');
    est2('The walls are light green, and even in winter it feels like spring.', 'Стены светло-зелёные, и даже зимой кажется, что пришла весна.');
    est3('Last summer Dad and I painted them ourselves.', 'Прошлым летом мы с папой сами их покрасили.');
    est1(...hh[0].room);
    est1(...(est ? pro(pet.room, true) : ['There is a soft blue carpet on the floor.', 'На полу лежит мягкий синий ковёр.']));
    est3('I have a rule: only the things I need today can be on the desk.', 'У меня есть правило: на столе может лежать только то, что нужно сегодня.');
    est3('To be honest, the rule does not always work, especially before tests.', 'Честно говоря, правило работает не всегда, особенно перед контрольными.');
    est2('On Saturdays I tidy the room and dust the shelves.', 'По субботам я убираю в комнате и вытираю пыль на полках.');
    est2(`When my friend ${drug.en} comes to see me, we sit on the floor, talk and laugh.`, `Когда ко мне приходит ${moyDrug}, мы сидим на полу, болтаем и смеёмся.`);
    est2('In the evening I switch on a small lamp, and the room becomes very cosy.', 'Вечером я включаю маленькую лампу, и в комнате становится очень уютно.');
    est3('If I could change one thing, I would buy a bigger bookcase.', `Если бы можно было изменить что-то одно, я бы ${g('купил', 'купила')} книжный шкаф побольше.`);
    est1('It is my favourite place at home.', 'Это моё любимое место в доме.');
  } else {
    est1('I love summer holidays because I can sleep late.', 'Я люблю летние каникулы, потому что можно подольше поспать.');
    est1(...(city.obshchiy ? ['In June I stay at home.', 'В июне я остаюсь дома.'] : [`In June I stay at home in ${city.en}.`, `В июне я остаюсь дома, ${city.ru}.`]));
    est1(`My friend ${drug.en} lives near me, and we meet almost every day.`, `${MoyDrug} живёт рядом, и мы видимся почти каждый день.`);
    est1(`Together we ${h('we')}.`, `Вместе мы ${h('my')}.`);
    est1('In July I go to my granny’s village.', 'В июле я еду к бабушке в деревню.');
    est2(...(est ? pro([pet.trip[0].replace('with us', 'with me'), pet.trip[1].replace('с нами', 'со мной')], true) : ['In the evening we sit in the garden and listen to the frogs.', 'Вечером мы сидим в саду и слушаем лягушек.']));
    est2('In the village I pick raspberries and help in the garden.', 'В деревне я собираю малину и помогаю в огороде.');
    est2('Last year I learned to row a boat there.', `В прошлом году я ${g('научился', 'научилась')} там грести.`);
    est2('In August the whole family goes to a lake for a week.', 'В августе мы всей семьёй на неделю едем на озеро.');
    est3('We sleep in a tent, cook outside, and nobody looks at their phone.', 'Мы спим в палатке, готовим на улице, и никто не смотрит в телефон.');
    est3('Last summer there was a big storm one night, so we sat in the car and told stories until morning.', 'Прошлым летом однажды ночью была сильная гроза, поэтому мы до утра сидели в машине и рассказывали истории.');
    est3('Strangely enough, that is the night I remember best.', 'Как ни странно, именно эту ночь я помню лучше всего.');
    est3(`By the end of August I even miss ${subj.id} a little.`, `К концу августа я даже немного скучаю по ${subj.dat}.`);
    est1('Summer always ends too soon.', 'Лето всегда кончается слишком быстро.');
  }

  const sentences = T.filter(([u]) => u <= L).map(([, en, ru]) => [en, ru]);
  const en = sentences.map(([e]) => e).join(' ');
  const ru = sentences.map(([, r]) => r).join(' ');
  const temaObj = TEMY.find((t) => t.id === tema);
  const estV = (x) => new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, /^[A-Z]+$/.test(x) ? '' : 'i').test(en);
  const words = [
    ...SLOVA_TEM[tema],
    [subj.id, subj.ru],
    ...hh.map((x) => (estV(x.verb) ? [x.verb, SLOVAR_DEL[x.id] ?? x.inf] : [x.en, x.ru])),
    ...(est ? [[pet.en, pet.ru]] : []),
  ].filter(([x], i, vse) => estV(x) && vse.findIndex((y) => y[0] === x) === i).slice(0, 8);

  return { tema, uroven, titleEn: temaObj.en, titleRu: temaObj.ru, en, ru, sentences, words };
}

/** Текст из окна (его могли поправить) – снова парами: у нетронутых предложений перевод остаётся. */
export function paryIzTeksta(text, sentences = []) {
  let t = String(text ?? '').replace(/\s+/g, ' ').trim();
  const pary = [];
  while (t) {
    const znakomoe = sentences.find(([en]) => t.startsWith(en) && (t.length === en.length || t[en.length] === ' '));
    const kusok = znakomoe ? znakomoe[0] : (/^.*?[.!?…]+[”"’)]*(?=\s|$)/.exec(t)?.[0] ?? t);
    pary.push([kusok, znakomoe ? znakomoe[1] : '']);
    t = t.slice(kusok.length).trim();
  }
  return pary;
}


const norm = (s) => String(s ?? '')
  .toLowerCase()
  .replace(/[\u2019\u2018`]/g, "'")
  .replace(/[.,!?–\u2014-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

/** Проверка ответа в тренажёре «Собери предложение». Второе – задание целиком (с also) или одна строка. */
export function checkBuildAnswer(userText, item) {
  const vernye = typeof item === 'string' ? [item] : [item.answer, ...(item.also ?? [])];
  return vernye.some((v) => norm(v) === norm(userText));
}

/** Перемешать слова задания: порядок всегда один и тот же, но не верный и не верный задом наперёд. */
export function peremeshat(words, seed = 0) {
  const kak = (a) => norm(a.join(' '));
  const nelzya = [kak(words), kak([...words].reverse())];
  let s = (seed + 1) * 9301 + 49297;
  for (let raz = 0; raz < 50; raz++) {
    const a = [...words];
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const j = Math.floor((s / 4294967296) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (!nelzya.includes(kak(a)) && a[0] !== words[0]) return a;
  }
  return [...words].reverse();
}

/** Разбивка строки по ширине для PDF-листа (в миллиметрах). */
function wrapLine(text, maxW, size, bold = false) {
  const out = [];
  let cur = '';
  for (const w of String(text ?? '').split(/[ \n\t]+/).filter(Boolean)) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && shirina(next, size, bold) > maxW) {
      out.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) out.push(cur);
  return out.length ? out : [''];
}

/** Рассказ – в листы для listyPdf (engine/list-pdf.js); длинный переходит на следующий лист. */
export function storyToPdfParts(title, sentences = [], words = []) {
  const NIZ = 276;
  const maxW = 180;
  const listy = [];
  let list;
  let y;
  const novyy = () => {
    list = [];
    listy.push(list);
    y = 20;
  };
  novyy();
  for (const line of wrapLine(title || 'Мой рассказ на английском', maxW, 7, true)) {
    list.push({ t: line, x: 105, y, size: 7, zhirno: true });
    y += 8;
  }
  list.push({ d: `M14 ${y - 4}L196 ${y - 4}`, m: [0, 0, 1], stroke: '#222', lw: 0.4 });
  y += 5;

  for (const [en, ru] of sentences) {
    const enL = wrapLine(en, maxW, 4.6, true);
    const ruL = ru ? wrapLine(ru, maxW, 4.2, false) : [];
    if (y + enL.length * 6.2 + ruL.length * 5.6 > NIZ) novyy();
    for (const t of enL) { list.push({ t, x: 14, y, size: 4.6, sleva: true, zhirno: true }); y += 6.2; }
    for (const t of ruL) { list.push({ t, x: 14, y, size: 4.2, sleva: true, c: '#444' }); y += 5.6; }
    y += 2.2;
  }

  if (words.length) {
    const vsego = words.slice(0, 8);
    if (y + 10 + Math.ceil(vsego.length / 2) * 6.4 > NIZ) novyy();
    y += 4;
    list.push({ t: 'Словарь', x: 14, y, size: 4.8, sleva: true, zhirno: true, c: '#b30062' });
    y += 7;
    vsego.forEach(([en, ru], i) => list.push({ t: `${en} – ${ru}`, x: i % 2 ? 108 : 14, y: y + Math.floor(i / 2) * 6.4, size: 4.2, sleva: true }));
  }
  return listy;
}
