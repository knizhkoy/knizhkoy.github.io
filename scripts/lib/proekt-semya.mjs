// Школьный проект «Моя семья»: листы про каждого, рамки для фото, картинки и слова, которые помогают заполнить.
// Строчка листа: [слово, готовый текст, сколько строк, пример]. Пусто — семья впишет сама; из примеров собран образец «Семья Ромашкиных».
import { derevo, elka, oblaka, solnce, trava, ves, zabor } from './les.mjs';
import { ch, cvet, cvetik, G, I, krug, lin, list, M, na, oval, pr, serdce, slovo, truba, zvezda } from './poetapno.mjs';
import { cvety, komnata, kartina, luzhayka, okno, RISUNKI as SEMYA, SCENY } from './risuem-semya.mjs';
import { ris } from './vse-risunki.mjs';

const [BEL, KRAS, ROZ, ZHEL, ORANZH, ZEL, ZEL2, GOL, SIN, SIREN, NEBO, KOR, KOR2, DEREVO, SER, SER2] = ['#fff', '#e0354a', '#ff8fab', '#ffcf3d', '#ffb52e', '#8cc573', '#5f9f6a', '#bfe3f7', '#4a86c8', '#b89be0', '#dff0fb', '#8a5a3c', '#a9764b', '#e3b98a', '#d3dae1', '#8d98a6'];

export const PAPKA = 'proekt-moya-semya';
/** Проект о себе: тексты пишет семья, готовых рассказов нет. */
export const LICHNYY = true;
export const TEMA = { tema: 'Моя семья', podzag: '', nad: 'Проект по окружающему миру', svoy: 'Наша страница', akcent: '#c0345f', kegl: 6.9 };

/* ---------- Листы ---------- */
export const LISTY = [
  { id: 'oblozhka', tip: 'oblozhka', name: 'Обложка', kart: 'bolshaya' },
  { id: 'soderzhanie', tip: 'soderzhanie', name: 'Содержание', net: true },
  { id: 'plan', tip: 'rasskaz', name: 'Цель и план работы', net: true, bloki: [
    ['Цель', 'рассказать о своей семье и узнать о ней что-то новое.'],
    ['Что нужно сделать', 'расспросить маму, папу, бабушку и дедушку. Найти фотографии или нарисовать портреты. Записать, кого как зовут и кто кем работает. Собрать семейное древо. Вспомнить наши традиции. Сложить листы в папку и рассказать о семье в классе.'],
    ['Кто поможет', 'все, кто живёт с нами.'],
    ['Что получится', 'книжка о нашей семье.'],
  ] },
  { id: 'chto', tip: 'rasskaz', name: 'Что такое семья', kart: 'chto', bloki: [
    ['Кто входит в семью', 'родители и дети, бабушки и дедушки, братья и сёстры. Это самые близкие люди.'],
    ['Зачем нужна семья', 'чтобы заботиться друг о друге, вместе радоваться и помогать, когда трудно.'],
    ['Что делает семью дружной', 'добрые слова, общие дела и внимание к каждому.'],
  ], fakt: '8 июля в России отмечают День семьи, любви и верности. В этот день дарят ромашки.' },
  { id: 'nasha', tip: 'rasskaz', name: 'Наша семья', kart: 'progulka', bloki: [
    ['Наша фамилия', '', 1, 'Ромашкины'],
    ['Кто в нашей семье', '', 2, 'папа, мама, сестра Аня, я и кот Барсик.'],
    ['Где живём', '', 1, 'в Москве, на пятом этаже'],
    ['Любим вместе', '', undefined, 'гулять в парке, печь пироги и смотреть кино.'],
    ['У нас принято', '', undefined, 'рассказывать за ужином, как прошёл день.'],
  ] },
  { id: 'drevo', tip: 'drevo', name: 'Семейное древо' },
  { id: 'vidy', tip: 'vidy' },
  { id: 'tradicii', tip: 'karty', name: 'Наши традиции', karty: [
    ['День рождения', 'Дарим подарки и говорим имениннику добрые слова.', 'tort'],
    ['Новый год', 'Вместе наряжаем ёлку и загадываем желания.', 'elka'],
    ['Общий ужин', 'Собираемся за столом и рассказываем, как прошёл день.', 'uzhin'],
    ['Выходной вместе', 'Гуляем, катаемся на велосипедах, ходим в гости.', 'velosiped'],
    ['Чтение вслух', 'Перед сном читаем по одной главе.', 'chtenie'],
    ['День Победы', 'Вспоминаем прадедушек и прабабушек, смотрим салют.', 'salyut'],
  ] },
  { id: 'dela', tip: 'karty', name: 'Как я помогаю дома', karty: [
    ['Убираю игрушки', 'У каждой игрушки есть своё место.', 'igrushki'],
    ['Мою посуду', 'Сначала чашки, потом тарелки.', 'posuda'],
    ['Поливаю цветы', 'Проверяю пальцем: земля сухая, значит пора.', 'cvety'],
    ['Кормлю питомца', 'Насыпаю корм и наливаю чистую воду.', 'korm'],
    ['Накрываю на стол', 'Раскладываю тарелки, ложки, вилки и салфетки.', 'pribory'],
    ['Помогаю младшим', 'Играю с ними и читаю сказки.', 'mladshie'],
  ] },
  { id: 'gerb', tip: 'rasskaz', name: 'Герб нашей семьи', kart: 'gerb', bloki: [
    ['Наш девиз', '', 1, 'Вместе мы сила!'],
    ['Что на гербе', '', undefined, 'дом, ромашка, рыба и сердце.'],
    ['Что это значит', '', undefined, 'дома нам хорошо, фамилия у нас цветочная, рыбу мы ловим с дедушкой, а сердце значит любовь.'],
  ] },
  { id: 'poslovicy', tip: 'spisok', name: 'Пословицы о семье', eshche: 'А в нашей семье говорят:', punkty: [
    'Вся семья вместе, так и душа на месте.',
    'Дерево держится корнями, а человек семьёй.',
    'В гостях хорошо, а дома лучше.',
    'На что и клад, коли в семье лад.',
    'При солнышке тепло, при матушке добро.',
    'Семьёй и горох молотят.',
    'Нет лучше дружка, чем родная матушка.',
    'В дружной семье и в холод тепло.',
  ] },
  { id: 'pravila', tip: 'spisok', name: 'Правила нашей семьи', net: true, eshche: 'Ещё одно правило:', punkty: [
    'Говорим друг другу правду.',
    'Утром здороваемся, вечером желаем доброй ночи.',
    'Помогаем, не дожидаясь просьбы.',
    'Ужинаем вместе и без телефонов.',
    'Убираем за собой.',
    'Не ложимся спать в ссоре.',
    'Радуемся успехам друг друга.',
  ] },
  { id: 'vyvod', tip: 'rasskaz', name: 'Вывод', kart: 'doma', bloki: [
    ['Главное', 'ближе семьи никого нет. Вместе нам хорошо, и мы помогаем друг другу.'],
    ['Что нового удалось узнать', '', undefined, 'дедушка в детстве сам построил лодку.'],
    ['Чем я горжусь', '', undefined, 'тем, что у нас большая и дружная семья.'],
  ] },
];
export const RAZDELY = { semya: 'Кто в вашей семье', pitomcy: 'Кто ещё живёт с вами', vmeste: 'Что делаете вместе' };
const chelovek = (kogo, [zovut, kem, lyubit, vmeste, zachto]) => [['Зовут', '', 1, zovut], ['Профессия', '', 1, kem], ['Любит', '', undefined, lyubit], ['Вместе мы', '', undefined, vmeste], [`За что я люблю ${kogo}`, '', undefined, zachto]];
const rebyonok = (kogo, [zovut, let_, lyubit, vmeste, zachto]) => [['Зовут', '', 1, zovut], ['Сколько лет', '', 1, let_], ['Любит', '', undefined, lyubit], ['Вместе мы', '', undefined, vmeste], [`За что я люблю ${kogo}`, '', undefined, zachto]];
const pitomec = ([klichka, otkuda, lyubit, umeet, zabota]) => [['Кличка', '', 1, klichka], ['Как попал к нам', '', undefined, otkuda], ['Любит', '', undefined, lyubit], ['Умеет', '', undefined, umeet], ['Как мы заботимся', '', undefined, zabota]];
/** galka — подпись в форме, mini — картинка для выбора, kart — первая картинка листа, ramka — рамка для фото, vDreve — подпись ребёнка на древе (взрослых древо знает само). */
export const VIDY = {
  ya: { razdel: 'semya', zag: 'Это я', galka: 'Я', mini: 'ya-malchik', kart: 'ya', ramka: 'ya', bloki: [['Меня зовут', '{imya}', 1, 'Ваня Ромашкин'], ['Сколько мне лет', '', 1, '7 лет'], ['Учусь', '', 1, 'в 1 «А» классе, школа № 5'], ['Люблю', '', 2, 'строить из кубиков и гонять мяч.'], ['Умею', '', 2, 'кататься на велосипеде и жарить яичницу с папой.'], ['Мечтаю', '', undefined, 'увидеть море и научиться нырять.']] },
  mama: { razdel: 'semya', zag: 'Моя мама', galka: 'Мама', ramka: 'foto-serdca', bloki: chelovek('маму', ['Ольга Ивановна', 'врач в детской поликлинике', 'цветы, книги и весёлые комедии.', 'печём пироги и ходим в парк.', 'она добрая, всё понимает и читает мне перед сном.']) },
  papa: { razdel: 'semya', zag: 'Мой папа', galka: 'Папа', ramka: 'foto-zvyozdy', bloki: chelovek('папу', ['Сергей Петрович', 'водитель автобуса', 'футбол, шутки и вкусный борщ.', 'чиним велосипед и запускаем змея.', 'он сильный и умеет починить всё на свете.']) },
  sestra: { razdel: 'semya', zag: 'Моя сестра', galka: 'Сестра', vDreve: 'Сестра', ramka: 'foto-romashki', bloki: rebyonok('сестру', ['Аня', '4 года', 'рисовать и наряжать кукол.', 'строим домик из подушек.', 'с ней весело, и она делится конфетами.']) },
  brat: { razdel: 'semya', zag: 'Мой брат', galka: 'Брат', vDreve: 'Брат', ramka: 'foto-zvyozdy', bloki: rebyonok('брата', ['Миша', '10 лет', 'читать про космос.', 'собираем модели самолётов.', 'он заступается за меня и помогает с уроками.']) },
  malysh: { razdel: 'semya', zag: 'Наш малыш', galka: 'Малыш', vDreve: 'Малыш', ramka: 'foto-serdca', bloki: [['Зовут', '', 1, 'Кирюша'], ['Сколько месяцев или лет', '', 1, '8 месяцев'], ['Любит', '', undefined, 'погремушку и купаться.'], ['Уже умеет', '', undefined, 'ползать и смеяться.'], ['Как я помогаю с малышом', '', undefined, 'качаю коляску и подаю бутылочку.']] },
  'bab-m': { razdel: 'semya', zag: 'Бабушка, мамина мама', kart: 'babushka', ramka: 'foto-romashki', bloki: chelovek('бабушку', ['Галина Сергеевна', 'учительница музыки', 'цветы, вязание и старые песни.', 'лепим вареники и поливаем грядки.', 'она всё умеет и знает много сказок.']) },
  'ded-m': { razdel: 'semya', zag: 'Дедушка, мамин папа', kart: 'dedushka-2', ramka: 'foto-listya', bloki: chelovek('дедушку', ['Иван Николаевич', 'строитель', 'лес, грибы и рыбалку.', 'играем в шахматы и ловим рыбу.', 'он рассказывает о своём детстве.']) },
  'bab-p': { razdel: 'semya', zag: 'Бабушка, папина мама', kart: 'babushka-2', ramka: 'foto-serdca', bloki: chelovek('бабушку', ['Нина Васильевна', 'повар в школьной столовой', 'гостей и большие праздники.', 'печём блины и смотрим старые фотографии.', 'у неё самые вкусные блины и тёплые руки.']) },
  'ded-p': { razdel: 'semya', zag: 'Дедушка, папин папа', kart: 'dedushka', ramka: 'foto-listya', bloki: chelovek('дедушку', ['Пётр Алексеевич', 'машинист поезда', 'технику и крепкий чай.', 'мастерим скворечники.', 'он терпеливый и никогда не торопит.']) },
  kot: { razdel: 'pitomcy', zag: 'Наш кот', galka: 'Кот или кошка', ramka: 'foto-romashki', bloki: pitomec(['Барсик', 'мы нашли его во дворе маленьким котёнком.', 'спать на батарее и охотиться на носки.', 'открывать дверь лапой.', 'насыпаем корм, наливаем воду и вычёсываем шерсть.']) },
  sobaka: { razdel: 'pitomcy', zag: 'Наша собака', galka: 'Собака', ramka: 'foto-zvyozdy', bloki: pitomec(['Рекс', 'папа привёз его из приюта.', 'гулять и приносить мячик.', 'давать лапу и находить спрятанное печенье.', 'гуляем с ним утром и вечером, моем лапы.']) },
  homyak: { razdel: 'pitomcy', zag: 'Наш хомяк', galka: 'Хомяк', ramka: 'foto-zvyozdy', bloki: pitomec(['Пуфик', 'его подарили на день рождения.', 'семечки и бегать в колесе.', 'прятать еду за щёки.', 'меняем опилки и наливаем свежую воду.']) },
  krolik: { razdel: 'pitomcy', zag: 'Наш кролик', galka: 'Кролик', ramka: 'foto-romashki', bloki: pitomec(['Снежок', 'его привезла бабушка из деревни.', 'морковку и когда гладят по спинке.', 'вставать столбиком.', 'даём сено и убираем клетку.']) },
  popugay: { razdel: 'pitomcy', zag: 'Наш попугай', galka: 'Попугай', ramka: 'foto-listya', bloki: pitomec(['Гоша', 'мы выбрали его в зоомагазине.', 'зеркальце и яблоки.', 'говорить «привет» и свистеть.', 'насыпаем зёрна и выпускаем полетать.']) },
  rybki: { razdel: 'pitomcy', zag: 'Наши рыбки', galka: 'Рыбки', ramka: 'foto-zvyozdy', bloki: [['Как их зовут', '', 1, 'Искорка и Пузырёк'], ['Как попали к нам', '', undefined, 'папа подарил их маме вместе с аквариумом.'], ['Любят', '', undefined, 'прятаться в водорослях.'], ['Умеют', '', undefined, 'подплывать к стеклу, когда мы подходим.'], ['Как мы заботимся', '', undefined, 'кормим понемногу и меняем воду.']] },
  cherepaha: { razdel: 'pitomcy', zag: 'Наша черепаха', galka: 'Черепаха', ramka: 'foto-listya', bloki: pitomec(['Тоша', 'её отдали нам соседи.', 'одуванчики и греться под лампой.', 'быстро бегать, когда чует салат.', 'включаем ей лампу и купаем в тазике.']) },
  prazdnik: { razdel: 'vmeste', zag: 'Наш любимый праздник', galka: 'Праздник', kart: 'yolka', ramka: 'foto-zvyozdy', bloki: [['Праздник', '', 1, 'Новый год'], ['Кто собирается', '', undefined, 'бабушки, дедушки, мама, папа, Аня и я.'], ['Как готовимся', '', undefined, 'наряжаем ёлку, лепим пельмени и прячем подарки.'], ['Что нравится больше всего', '', undefined, 'загадывать желание, когда бьют часы.']] },
  otdyh: { razdel: 'vmeste', zag: 'Как мы отдыхаем', galka: 'Отдых', kart: 'more', ramka: 'foto-listya', bloki: [['Где мы были', '', 1, 'на море'], ['С кем', '', 1, 'с мамой, папой и Аней'], ['Чем занимались', '', undefined, 'строили замок из песка и искали ракушки.'], ['Что запомнилось', '', undefined, 'как мы увидели дельфинов.']] },
};
/** Кто отмечен сразу. */
export const SRAZU = ['ya', 'mama', 'papa'];
/** Свои страницы: [слово, сколько строк, пример]. */
export const SVOI_SLOVA = {
  chelovek: [['Зовут', 1, 'Елена Ивановна'], ['Кто это', 1, 'моя тётя, мамина сестра'], ['Профессия', 1, 'парикмахер'], ['Любит', undefined, 'танцевать и путешествовать.'], ['Вместе мы', undefined, 'катаемся на коньках.']],
  pitomec: [['Кличка', 1, 'Иголка'], ['Кто это', 1, 'ёжик'], ['Как попал к нам', undefined, 'мы нашли его осенью в саду.'], ['Любит', undefined, 'творог и темноту.'], ['Как мы заботимся', undefined, 'сделали домик с сухими листьями.']],
  sobytie: [['Что это было', 1, 'свадьба дяди Миши'], ['Когда и где', 1, 'летом, в деревне'], ['Кто был с нами', undefined, 'вся наша родня, тридцать человек.'], ['Что запомнилось', undefined, 'как дедушка играл на баяне.']],
  recept: [['Блюдо', 1, 'бабушкин яблочный пирог'], ['Кто научил', 1, 'бабушка Нина'], ['Что нужно', undefined, 'четыре яйца, стакан сахара, стакан муки, три яблока.'], ['Как готовим', undefined, 'взбиваем яйца с сахаром, добавляем муку, кладём яблоки и печём 40 минут.']],
};
export const SVOI_NAZVANIYA = { chelovek: 'ещё один человек', pitomec: 'другой питомец', sobytie: 'событие', recept: 'семейный рецепт' };
export const SVOI_ZAG = { chelovek: 'Мой родной человек', pitomec: 'Наш питомец', sobytie: 'Наше событие', recept: 'Наш семейный рецепт' };

/* ---------- Картинки ---------- */
/** Люди собираются из тех же частей, что в сборщике на странице «Рисунок „Моя семья“»: тело, причёска, цвет волос, одежда, её цвет, мелочи. */
const chel = (telo, volosy, cv, odezhda, co, dop = []) => ({ telo, volosy, cv, odezhda, co, dop, rost: telo === 'd' ? 84 : 118 });
const [CHYORN, KASHTAN, RUS, SVET, RYZH, SED] = ['#3a3336', '#7a4a2b', '#b07c43', '#f2cc6b', '#d9682b', '#dfe5ea'];
const LYUDI = {
  'ya-devochka': ['holm', chel('d', 'hvostiki', KASHTAN, 'plate', '#ff8fab')],
  'ya-devochka-2': ['ploshchadka', chel('d', 'kosy', SVET, 'yubka', '#8fc1ea', ['vesnushki'])],
  'ya-malchik': ['ploshchadka', chel('d', 'vihry', RUS, 'futbolka', '#ffd84d')],
  'ya-malchik-2': ['holm', chel('d', 'nabok', CHYORN, 'kofta', '#e0354a', ['ochki'])],
  mama: ['sad', chel('zh', 'dlinnye', KASHTAN, 'plate', SIREN)],
  'mama-2': ['sad', chel('zh', 'kare', SVET, 'bluzka', '#8fc1ea')],
  'mama-3': ['sad', chel('zh', 'kudri', RYZH, 'yubka', '#8cc573')],
  'mama-4': ['sad', chel('zh', 'hvost', CHYORN, 'plate', '#ff8a75')],
  papa: ['dvor', chel('m', 'nabok', '#5c3a28', 'rubashka', SIN)],
  'papa-2': ['dvor', chel('m', 'yozhik', RUS, 'futbolka', '#8cc573')],
  'papa-3': ['dvor', chel('m', 'kudryashki', CHYORN, 'sviter', '#e0354a', ['boroda'])],
  'papa-4': ['dvor', chel('m', 'korotkie', SVET, 'rubashka', '#ffb52e', ['ochki'])],
  sestra: ['detskaya', chel('d', 'hvostiki', KASHTAN, 'plate', '#ff8fab')],
  'sestra-2': ['detskaya', chel('d', 'kare', CHYORN, 'plate', '#ffb52e')],
  'sestra-3': ['detskaya', chel('d', 'hvost', RYZH, 'futbolka', '#b89be0', ['vesnushki'])],
  'sestra-4': ['detskaya', chel('d', 'kosy', SVET, 'yubka', '#8cc573')],
  brat: ['ploshchadka', chel('d', 'nabok', KASHTAN, 'kofta', '#4fb3a5')],
  'brat-2': ['ploshchadka', chel('d', 'yozhik', SVET, 'futbolka', '#8fc1ea', ['kepka'])],
  'brat-3': ['ploshchadka', chel('d', 'kudryashki', CHYORN, 'futbolka', '#ff8a75')],
  malysh: ['detskaya', { celyy: 'malysh', co: '#8fc1ea' }],
  'malysh-2': ['holm', { celyy: 'kolyaska', co: '#ff8fab' }],
  babushka: ['kuhnya', chel('zh', 'puchok', SED, 'fartuk', '#ff8fab', ['ochki'])],
  'babushka-2': ['gostinaya', chel('zh', 'korotkie', KASHTAN, 'plate', '#4fb3a5', ['ochki'])],
  'babushka-3': ['kuhnya', chel('zh', 'platok', SED, 'fartuk', '#ff8a75')],
  dedushka: ['dacha', chel('m', 'lysina', SED, 'zhilet', '#a9764b', ['usy'])],
  'dedushka-2': ['reka', chel('m', 'yozhik', SED, 'sviter', '#4a86c8', ['ochki'])],
  'dedushka-3': ['reka', chel('m', 'nabok', SED, 'zhilet', '#7a9a5b', ['boroda', 'kepka'])],
};
const PITOMCY = {
  kot: ['gostinaya', [['kot', 78, 34, 142]]], 'kot-2': ['gostinaya', [['koshka', 78, 34, 142]]], 'kot-3': ['gostinaya', [['kot-chyornyy', 78, 34, 142]]],
  sobaka: ['dvor', [['sobaka', 78, 34, 142]]], ...Object.fromEntries(['korgi', 'taksa', 'shpic', 'pudel', 'dalmatinec', 'mops', 'ovcharka'].map((p) => [p, ['dvor', [[p, 78, 34, 142]]]])),
  homyak: ['koleso', [['homyak', 66, 46, 130]]], krolik: ['dacha', [['krolik', 78, 34, 142]]], popugay: ['gostinaya', [['popugay', 78, 24, 146]]],
  rybki: ['akvarium', [['rybka', 26, 58, 92], ['rybka-2', 170, 24, 96], ['rybka-3', 128, 108, 62]]], cherepaha: ['holm', [['cherepaha', 78, 44, 142]]],
};
const okrasit = (r, chem) => ({ ...r, shagi: r.shagi.map(([t, ...q]) => [t, ...q.flat(9).map((p) => ({ ...p, ...(chem[p.c] ? { c: chem[p.c] } : {}), ...(chem[p.lc] ? { lc: chem[p.lc] } : {}) }))]) });
const cvetaRisunka = (r) => [...new Set(r.shagi.flatMap(([, ...q]) => q.flat(9).map((p) => p.c)).filter((c) => c && c !== BEL))];
const RYBKA = ris('legkie:rybka');
const [r1, r2] = cvetaRisunka(RYBKA);
export const RISUNKI = {
  ...SEMYA, kot: ris('kot:kotyonok'), koshka: ris('kot:koshka'), 'kot-chyornyy': ris('kot:chyornyy'), sobaka: ris('sobaka:shchenok'), ...Object.fromEntries(['korgi', 'taksa', 'shpic', 'pudel', 'dalmatinec', 'mops', 'ovcharka'].map((p) => [p, ris(`sobaka:${p}`)])),
  homyak: ris('zhivotnye:homyak'), krolik: ris('zayac:krolik'), popugay: ris('zhivotnye:popugay'), rybka: RYBKA, 'rybka-2': okrasit(RYBKA, { [r1]: '#7ab8e8', [r2]: '#4a86c8' }), 'rybka-3': okrasit(RYBKA, { [r1]: '#ffd34d', [r2]: '#ff9d5c' }), cherepaha: ris('legkie:cherepashka'),
  shchenok: ris('sobaka:shchenok'), kotyonok: ris('kot:kotyonok'), spit: ris('kot:spit'), samovar: ris('maslenica:samovar'), tort: ris('rozhdenie:tort'), podarok: ris('rozhdenie:podarok'),
  yolochka: ris('legkie:yolochka'), salyut: ris('23:salyut'), mishka: ris('medved:plyushevyy'), miska: ris('kot:mordochka'), knizhka: ris('legkie:knizhka'),
};
const myach = (x, y, r) => [na(krug(x, y, r), BEL), na(`M${x} ${y - r}C${x - r * 0.75} ${y - r * 0.6} ${x - r * 0.75} ${y + r * 0.6} ${x} ${y + r}C${x - r * 0.3} ${y + r * 0.35} ${x - r * 0.3} ${y - r * 0.35} ${x} ${y - r}ZM${x} ${y - r}C${x + r * 0.75} ${y - r * 0.6} ${x + r * 0.75} ${y + r * 0.6} ${x} ${y + r}C${x + r * 0.3} ${y + r * 0.35} ${x + r * 0.3} ${y - r * 0.35} ${x} ${y - r}Z`, KRAS)];
const kniga = (x, y, w, h, c) => na(pr(x, y, w, h, 0.8), c);
const polka = (x, y, w, knigi) => [knigi.map(([dx, kw, kh, c]) => kniga(x + dx, y - kh, kw, kh, c)), na(pr(x, y, w, 5, 1), DEREVO)];
const kovyor = (c, c2) => [na(oval(148.5, 166, 104, 13), c), na(oval(148.5, 166, 88, 9), c2)];
/** Фоны: миллиметры листа 297 × 181, ноги стоят на линии 168. */
const FON = {
  sad: { niz: [ves(NEBO), solnce(196, 26, 10), oblaka([[106, 24, 1.1]]), derevo(44, 128, 1.75, '#f9bfd0'), derevo(256, 126, 1.85, '#f7cad8'), ch([[24, 30], [50, 22], [62, 48], [34, 52], [232, 24], [262, 16], [276, 44], [246, 48]].map(([x, y]) => krug(x, y, 2.6)).join(''), BEL), luzhayka(134)], verh: [cvety([[14, 146, KRAS], [32, 156, ZHEL], [54, 148, ROZ], [76, 158, KRAS], [222, 158, ZHEL], [244, 148, KRAS], [264, 157, ROZ], [284, 146, ZHEL]]), trava([[22, 176], [66, 178], [98, 172], [204, 176], [254, 178]])] },
  dvor: { niz: [ves(NEBO), solnce(206, 28, 11), oblaka([[126, 20, 0.9]]), derevo(268, 128, 1.45, '#a8d39c'), na(pr(12, 64, 82, 72), '#ffe7b5'), na(pr(70, 26, 11, 28), '#d98a6a'), na(M('0 68, 53 20, 106 68'), KRAS), na(pr(24, 80, 26, 24), GOL), lin('M37 80V104M24 92H50'), na(pr(62, 86, 20, 50, 2), KOR), ch(krug(78, 112, 1.3), ZHEL), luzhayka(134), zabor(196, 303, 142, 32)], verh: [myach(248, 158, 12), trava([[16, 172], [48, 176], [84, 170], [212, 176], [282, 174]])] },
  kuhnya: { niz: [komnata('#fff1d6', 138), okno(22, 16, 62, 52, NEBO, [oblaka([[50, 40, 0.9]])]), na('M18 12H40C40 36 32 56 18 70ZM88 12H66C66 36 74 56 88 70Z', '#ffd9e2'), polka(208, 46, 78, [[6, 13, 20, '#ff9d8f'], [24, 13, 17, '#ffcf3d'], [42, 13, 22, '#8cc573'], [60, 12, 18, '#b89be0']]), lin('M214 32H227M232 34H245M250 30H263M268 34H280'), na(pr(212, 60, 4, 16, 1), SER), na(oval(214, 82, 6, 8), SER), na(pr(236, 60, 4, 20, 1), DEREVO), na(pr(231, 78, 14, 14, 3), DEREVO), na(pr(262, 60, 4, 14, 1), SER), na(krug(264, 84, 11), '#5b6b82')], verh: [na('M196 128H303V200H196Z', '#fff8ec'), na(pr(190, 122, 113, 9, 2), DEREVO), lin('M208 140V181M226 140V181M244 140V181M262 140V181M280 140V181', '#ffc1cf'), na(oval(246, 122, 34, 6), GOL), na(oval(230, 114, 12, 7.5), '#e9a95b'), na(oval(262, 114, 12, 7.5), '#e9a95b'), na(oval(246, 107, 12, 7.5), '#e9a95b')] },
  gostinaya: { niz: [komnata('#e6f0fb', 138), kartina(24, 18, 50, 38, KRAS), polka(212, 42, 74, [[4, 8, 26, KRAS], [13, 7, 30, SIN], [21, 9, 24, ZHEL], [32, 7, 28, ZEL], [40, 8, 26, SIREN], [58, 12, 14, ROZ]]), lin('M276 28C270 20 280 14 276 5M276 28C284 21 284 15 290 12', ZEL2), na('M14 146V96Q14 84 26 84H58Q70 84 70 96V146Z', '#8fc9b8'), na(pr(6, 112, 18, 40, 8) + pr(60, 112, 18, 40, 8), '#79b8a5'), na(pr(20, 118, 44, 26, 4), '#a9dccd'), na(pr(236, 80, 4, 66, 1), KOR2), na('M218 82L226 58H250L258 82Z', '#ffe07a'), na(oval(238, 148, 15, 4), KOR2), kovyor('#e88ba2', '#ffd9e2')], verh: [] },
  detskaya: { niz: [komnata('#fdeef2', 138), okno(24, 16, 58, 50, NEBO, [solnce(66, 32, 6), oblaka([[42, 46, 0.7]])]), polka(208, 52, 78, [[4, 9, 26, SIN], [14, 8, 22, ZHEL], [23, 9, 28, ZEL], [34, 8, 24, KRAS]]), na(krug(262, 42, 9), ORANZH), na(M('272 52, 280 36, 288 52'), SIREN), kovyor('#8fc1ea', '#cfe6f6'), ], verh: [na(pr(30, 140, 22, 22, 2), KRAS), na(pr(54, 142, 20, 20, 2), ZHEL), na(pr(42, 119, 21, 21, 2), SIN), slovo('А', 41, 156, 14, BEL), slovo('Б', 64, 157, 13, '#222'), slovo('В', 52.5, 134, 13, BEL), myach(248, 154, 13)] },
  holm: { niz: [ves(NEBO), solnce(34, 30, 12), oblaka([[92, 26, 1.3], [196, 22, 1]]), derevo(22, 132, 1, '#a8d39c'), lin('M250 48C244 70 262 84 250 104C242 118 226 124 214 128'), na(M('250 6, 270 28, 250 52, 230 28'), ROZ), na(M('250 6, 270 28, 250 28'), ZHEL), na(M('250 28, 250 52, 230 28'), SIN), na('M247 62L238 58V68ZM247 62L256 57V68ZM255 84L246 80V90ZM255 84L264 79V90Z', KRAS), na('M-4 150C50 118 100 124 150 122C210 118 260 128 303 150V200H-4Z', '#a9d08e')], verh: [cvety([[24, 152, KRAS], [48, 146, ZHEL], [74, 156, ROZ], [226, 156, KRAS], [258, 150, ZHEL], [282, 158, ROZ]]), trava([[12, 176], [60, 178], [100, 172], [206, 176], [242, 178], [276, 176]])] },
  ploshchadka: { niz: [ves(NEBO), solnce(228, 26, 11), oblaka([[70, 24, 1.3], [190, 18, 0.9]]), derevo(20, 120, 1.2, '#a8d39c'), derevo(282, 122, 1.2, '#b9dcb2'), na('M-4 118C60 110 130 122 200 114C250 110 280 116 303 112V200H-4Z', '#a9d08e'), na(pr(52, 58, 194, 84, 1), '#e9f3fa'), lin(`${Array.from({ length: 12 }, (_, i) => `M${68 + i * 15} 62V142`).join('')}${Array.from({ length: 5 }, (_, i) => `M54 ${74 + i * 14}H244`).join('')}`, '#b4bac2'), na(pr(48, 54, 6, 90, 1) + pr(244, 54, 6, 90, 1) + pr(48, 52, 202, 6, 1), BEL)], verh: [myach(214, 158, 13), trava([[26, 172], [70, 178], [104, 172], [250, 176], [280, 170]])] },
  dacha: { niz: [ves(NEBO), solnce(36, 28, 12), oblaka([[104, 24, 1.3], [180, 20, 0.9]]), zabor(-6, 303, 124, 34), luzhayka(130), na('M228 156C234 130 230 106 226 84L246 82C246 106 248 130 256 156Z', KOR2), na('M236 100C204 104 184 84 194 62C184 40 206 18 230 24C246 6 278 16 278 38C296 52 292 84 270 90C262 102 246 104 236 100Z', ZEL), na([[214, 50], [242, 40], [266, 58], [226, 74], [254, 80]].map(([x, y]) => krug(x, y, 6)).join(''), KRAS)], verh: [na('M-4 200V172Q74 162 150 170Q226 178 303 168V200Z', KOR2), Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 27; return [na(`M${x - 4} 180Q${x} 175 ${x + 4} 180L${x + 1} 187H${x - 1}Z`, ORANZH), lin(`M${x} 177V164M${x} 177L${x - 6} 166M${x} 177L${x + 6} 166`, ZEL2)]; })] },
  reka: { niz: [ves(NEBO), solnce(204, 26, 10), oblaka([[98, 24, 1.2]]), [[14, 86, 0.9], [40, 84, 1.1], [72, 86, 0.8], [226, 84, 0.9], [252, 84, 1.1], [284, 86, 0.9]].map(([x, y, k]) => elka(x, y, k, '#8bbd8f')), na('M-4 92C60 86 130 96 200 90C250 88 280 92 303 90V120H-4Z', '#a9d08e'), na('M-4 104H303V160H-4Z', '#7fbfe6'), lin('M20 116h26M62 126h22M216 118h28M258 130h24M34 138h18M236 142h20', BEL), na('M-4 200V152C60 140 130 148 180 146C240 142 280 148 303 152V200Z', '#a9d08e')], verh: [lin('M214 168L276 40M276 40V112', KOR), na(krug(276, 116, 4.5), KRAS), na('M32 146H64L60 172H36Z', SER), lin('M32 146C34 130 62 130 64 146'), na(oval(48, 146, 16, 4), SIN), lin('M12 166C10 146 14 130 12 116M22 170C24 150 20 138 24 126', ZEL2), na(oval(12, 112, 3, 9), KOR), na(oval(24, 122, 3, 9), KOR), trava([[86, 176], [206, 178], [252, 174], [284, 178]])] },
  koleso: { niz: [komnata('#fff1d6', 138), kartina(20, 18, 46, 34, KRAS), na(krug(206, 92, 62), GOL), na(krug(206, 92, 52), '#fff8ec'), lin(Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 6; const [c, s] = [Math.cos(a) * 52, Math.sin(a) * 52]; return `M${(206 - c).toFixed(1)} ${(92 - s).toFixed(1)}L${(206 + c).toFixed(1)} ${(92 + s).toFixed(1)}`; }).join(''), SER2), na(krug(206, 92, 7), SER), na(M('206 92, 172 168, 182 168, 210 98') + M('206 92, 240 168, 230 168, 202 98'), SIN)], verh: [na('M-4 160H303V200H-4Z', DEREVO), lin('M-4 170H303', '#c99c69'), na([[34, 168], [48, 173], [22, 174], [252, 170], [268, 175], [280, 168]].map(([x, y]) => list(x, y, 9, 3, 200)).join(''), SER), na('M38 128H76L72 158H42Z', KRAS), na(oval(57, 128, 19, 5), '#ffe07a')] },
  akvarium: { niz: [ves('#cdeaf8'), na('M-4 0H303V14H-4Z', '#a5d6f0'), lin('M-4 14q14 -7 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0', BEL), na('M-4 200V150C40 140 80 154 130 148C190 142 240 154 303 144V200Z', '#f3dfae'), lin('M30 156C20 130 40 116 28 88M44 158C54 134 36 120 48 98M268 150C258 124 280 108 266 78M282 152C292 128 274 114 286 94', ZEL2), na(G('70 162, 74 150, 88 146, 102 152, 106 164'), SER), na(G('212 160, 214 146, 226 140, 240 146, 246 160'), '#c9b8a4')], verh: [na([[120, 40, 4], [128, 26, 3], [114, 20, 2.4], [160, 100, 3.4], [168, 88, 2.4], [22, 60, 3], [16, 46, 2.2]].map(([x, y, r]) => krug(x, y, r)).join(''), BEL)] },
};
const NIZ = 168;
const rostNaListe = (o) => (o.celyy ? 128 : o.telo === 'd' ? 136 : 150);
/** Лицо на картинке: середина и радиус кружка, чтобы поставить его на семейное древо. */
const lico = (o) => {
  const k = rostNaListe(o) / 100;
  const [x, y, r] = o.celyy === 'kolyaska' ? [35, 38, 20] : o.celyy ? [50, 36, 24] : o.telo === 'd' ? [50, 22, 22] : [50, 18, 19];
  return [148.5 + (x - 50) * k, NIZ - (96.5 - y) * k, r * k].map((n) => Math.round(n * 10) / 10);
};

/* Рамки для фото: в белом окне ровно помещается снимок 10 × 15 */
const [OKNO_X, OKNO_Y, OKNO_W, OKNO_H] = [17, 15.5, 263, 179];
const poKrayu = () => [...Array.from({ length: 13 }, (_, i) => 8.5 + i * 23.33).flatMap((x) => [[x, 7.8], [x, 202.2]]), ...Array.from({ length: 7 }, (_, i) => 32.1 + i * 24.3).flatMap((y) => [[8.5, y], [288.5, y]])];
/** ugly — крупные рисунки слева сверху и справа внизу: мелкие под ними не нужны. */
const ramka = (fon, znak, ugly, verh = []) => ({ razmer: [297, 210], niz: [ves(fon), poKrayu().filter(([x, y]) => !ugly.length || !((x < 62 && y < 44) || (x > 235 && y > 166))).map(([x, y], i) => znak(x, y, i)), na(pr(OKNO_X, OKNO_Y, OKNO_W, OKNO_H, 5), BEL)], sostav: [], verh: [...ugly, ...verh] });
const romashka = (x, y, r) => cvetik(x, y, r, BEL, 8, ZHEL);
export const RAMKI = {
  'foto-serdca': ramka('#ffe3ea', (x, y, i) => na(serdce(x, y, 10.5), [KRAS, ROZ, '#ff9d8f'][i % 3]), [na(serdce(24, 25, 24), KRAS), na(serdce(43, 17, 14), ROZ), na(serdce(273, 185, 24), KRAS), na(serdce(254, 194, 14), ROZ)]),
  'foto-zvyozdy': ramka('#d6e8f7', (x, y, i) => na(zvezda(x, y, 6.2, 5, 0.5), [ZHEL, BEL, ORANZH][i % 3]), [na(zvezda(25, 24, 15, 5, 0.5), ZHEL), na(zvezda(47, 16, 8.5, 5, 0.5), ORANZH), na(zvezda(272, 186, 15, 5, 0.5), ZHEL), na(zvezda(250, 194, 8.5, 5, 0.5), ORANZH)]),
  'foto-romashki': ramka('#d9edc8', (x, y, i) => (i % 2 ? romashka(x, y, 5.6) : na(list(x - 5, y + 3, 12, 3.2, -28), ZEL)), [na(list(24, 26, 30, 7, 18) + list(24, 26, 26, 7, 74), ZEL), romashka(25, 25, 14), romashka(47, 17, 8), na(list(273, 184, 30, 7, 198) + list(273, 184, 26, 7, 254), ZEL), romashka(272, 185, 14), romashka(250, 193, 8)]),
  'foto-listya': ramka('#fdeccb', (x, y, i) => na(list(x - 5.5 * Math.cos(i), y - 5.5 * Math.sin(i), 12, 3.4, (i * 180) / Math.PI), [ORANZH, '#e8743b', ZHEL, '#b5c46a'][i % 4]), [na(list(12, 12, 36, 9.5, 42), '#e8743b'), na(list(14, 30, 30, 8, 12), ZHEL), na(list(30, 10, 28, 8, 70), ORANZH), na(list(285, 198, 36, 9.5, 222), '#e8743b'), na(list(283, 180, 30, 8, 192), ZHEL), na(list(267, 200, 28, 8, 250), ORANZH)]),
  ya: ramka('#fff0bd', (x, y, i) => (i % 2 ? na(zvezda(x, y, 6.2, 5, 0.5), [KRAS, SIN][(i >> 1) % 2]) : na(krug(x, y, 4.4), [ZEL, ORANZH, SIREN][(i >> 1) % 3])), [], [na('M88 8L74 24L88 34H98V8ZM209 8L223 24L209 34H199V8Z', '#b32640'), na(pr(94, 3, 109, 27, 3), KRAS), slovo('Это я!', 148.5, 23.5, 19, BEL)]),
};

/* Герб: щит и лента для девиза */
const SHCHIT = 'M62 18H235V112C235 160 196 188 148.5 206C101 188 62 160 62 112Z';
const LENTA = [na('M40 214L20 208L30 228L18 246L52 242V216ZM257 214L277 208L267 228L279 246L245 242V216Z', '#d9a63a'), na('M44 206Q148.5 232 253 206V236Q148.5 262 44 236Z', '#ffe07a')];
const gerb = (vnutri = [], naLente = []) => ({ razmer: [297, 253], niz: [cvet('M0 0H297V253H0Z', '#eef6fb'), na('M52 8H245V112C245 166 202 196 148.5 217C95 196 52 166 52 112Z', KRAS), na(SHCHIT, BEL), vnutri], sostav: [], verh: [LENTA, naLente] });
const CHETYRE = lin('M148.5 18V206M62 108H235');
const chetvert = (x, y, w, h, c) => na(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, c);
const GERBY = {
  gerb: gerb(),
  'gerb-4': gerb([CHETYRE]),
  'gerb-3': gerb([na('M62 78H235V122H62Z', '#ffe9ee')]),
  'gerb-romashkiny': { ...gerb([chetvert(62, 18, 86.5, 90, '#cfe6f6'), chetvert(148.5, 18, 86.5, 90, '#c6e3b1'), na('M62 108H148.5V206C101 188 62 160 62 112Z', '#ffe9b0'), na('M148.5 108H235V112C235 160 196 188 148.5 206Z', '#a5d6f0')], [slovo('Вместе мы сила!', 148.5, 240, 15.5, '#222')]), sostav: [['dom', 71, 26, 68], ['rybka', 152, 116, 64]], pered: [cvetik(191.5, 63, 27, BEL, 10, ZHEL), na(serdce(111, 142, 44), KRAS)] },
};

/** Семейные сцены со страницы рисунков: для обложки и общих листов. */
const SEMEYNYE = { bolshaya: ['bolshaya', 'большая семья'], progulka: ['park', 'мама, папа и я'], doma: ['doma', 'вечер дома'], chaepitie: ['stol', 'чаепитие'], yolka: ['yolka', 'у ёлки'], naDache: ['dacha', 'на даче'], more: ['more', 'на море'], pohod: ['pohod', 'в походе'] };
const CHTO = { razmer: [297, 181], niz: [ves('#fff0f3'), na([[34, 40, 16], [62, 22, 10], [26, 92, 12], [56, 132, 18], [240, 28, 12], [266, 60, 18], [236, 116, 14], [272, 142, 12]].map(([x, y, w]) => serdce(x, y, w)).join(''), '#ffc1cf')], sostav: [['ladoshki', 62, 6, 172]], verh: [] };
/** Все картинки листов: имя → рисунок. */
const SCENA = {
  ...Object.fromEntries(Object.entries(LYUDI).map(([id, [fon, o]]) => [id, { ...FON[fon], sostav: [], lyudi: [[o, 148.5, NIZ, rostNaListe(o)]] }])),
  ...Object.fromEntries(Object.entries(PITOMCY).map(([id, [fon, sostav]]) => [id, { ...FON[fon], sostav }])),
  ...Object.fromEntries(Object.entries(SEMEYNYE).map(([id, [sc]]) => [id, { ...SCENY[sc], razmer: [297, 210] }])),
  ...RAMKI, ...GERBY, chto: CHTO,
};
export const KARTINKI = Object.keys(SCENA);
export const scenaDlya = (id) => SCENA[id];
/** Маленькие рисунки к листам «Наши традиции» и «Как я помогаю дома»: поле 100 × 100. */
const PAR = (x, y) => lin(I(`${x} ${y}, ${x - 4} ${y - 7}, ${x + 3} ${y - 13}, ${x - 1} ${y - 20}`), SER2);
export const ZNACHKI = {
  tort: { niz: [], sostav: [['tort', 2, 0, 96]], verh: [] },
  elka: { niz: [], sostav: [['yolochka', 2, 1, 96]], verh: [] },
  salyut: { niz: [], sostav: [['salyut', 0, 0, 100]], verh: [] },
  uzhin: { niz: [PAR(36, 36), PAR(52, 32), PAR(66, 36)], sostav: [], verh: [na('M6 78H94V86H6Z', DEREVO), na(pr(14, 86, 7, 12) + pr(79, 86, 7, 12), DEREVO), na('M24 46H78V68Q78 78 66 78H36Q24 78 24 68Z', KRAS), na(oval(51, 46, 27, 6), ORANZH), na(pr(14, 50, 11, 7, 3) + pr(77, 50, 11, 7, 3), KRAS), na(pr(8, 70, 14, 8, 2) + pr(81, 70, 12, 8, 2), GOL)] },
  velosiped: { niz: [na(krug(25, 68, 20) + krug(75, 68, 20), BEL), na(krug(25, 68, 4) + krug(75, 68, 4), SER)], sostav: [], verh: [na(truba('25 68!, 40 40!, 66 40!, 75 68', 2), SIN), na(truba('25 68!, 48 68!, 66 40', 2), SIN), na(truba('40 40!, 48 68', 2), SIN), na(truba('66 40!, 63 26!, 74 24', 1.8), SER2), na(oval(38, 34, 10, 4), KOR), lin('M39 38V41'), na(krug(48, 68, 5), ZHEL)] },
  chtenie: { niz: [na(krug(50, 40, 38), '#4a5a8c'), na('M58 14C44 16 40 34 52 42C40 44 28 34 32 22C35 14 46 9 58 14Z', '#ffe9a8'), ch(zvezda(70, 28, 4) + zvezda(66, 48, 3) + zvezda(24, 44, 3), '#ffe9a8')], sostav: [], verh: [na('M50 62C40 54 22 54 8 58V88C22 84 40 84 50 92C60 84 78 84 92 88V58C78 54 60 54 50 62Z', BEL), lin('M50 62V92M16 66Q30 63 42 68M16 74Q30 71 42 76M58 68Q70 63 84 66M58 76Q70 71 84 74')] },
  igrushki: { niz: [], sostav: [['mishka', 6, 2, 62]], verh: [myach(70, 42, 15), na('M8 54H92L86 94H14Z', '#8fc1ea'), na(pr(4, 48, 92, 11, 3), SIN), na(zvezda(50, 76, 12, 5, 0.5), ZHEL)] },
  posuda: { niz: [na(oval(50, 86, 42, 8), GOL)], sostav: [], verh: [na(krug(42, 46, 32), BEL), na(krug(42, 46, 21), '#cfe6f6'), na('M58 52H88V70Q88 84 73 84Q58 84 58 70Z', ZHEL), lin('M88 58Q98 58 97 66Q96 74 87 74'), na(krug(18, 78, 8) + krug(30, 84, 7) + krug(46, 86, 6), BEL), na(krug(78, 24, 5) + krug(88, 36, 3.5) + krug(88, 16, 3), BEL)] },
  cvety: { niz: [], sostav: [], verh: [lin('M30 60V36M30 60Q22 48 16 46M30 60Q38 48 45 47', ZEL2), cvetik(30, 26, 11, KRAS, 6, ZHEL), cvetik(14, 42, 7, ROZ, 5, ZHEL), cvetik(47, 43, 7, ROZ, 5, ZHEL), na('M12 62H48L43 92H17Z', '#e8743b'), na(pr(9, 57, 42, 9, 2), '#d95f2b'), na('M64 58H90V88H64Z', SIN), na(truba('66 78!, 56 56', 3), SIN), lin('M90 62Q100 64 98 76Q96 84 90 84'), lin('M54 52L50 48M52 56L46 54', SIN)] },
  korm: { niz: [], sostav: [['miska', 18, 0, 64]], verh: [na('M12 68H88L80 94H20Z', KRAS), na(oval(50, 68, 38, 7), '#8a5a3c'), ch(krug(34, 67, 2.6) + krug(44, 70, 2.6) + krug(54, 66, 2.6) + krug(64, 69, 2.6) + krug(72, 66, 2.6), '#d9a05b'), na('M30 82C38 72 52 72 60 81L70 75V90L60 84C52 93 38 92 30 82Z', BEL), ch(krug(38, 81, 1.8))] },
  pribory: { niz: [na(pr(3, 10, 94, 82, 5), '#d9edc8')], sostav: [], verh: [na(krug(50, 51, 27), BEL), na(krug(50, 51, 18), '#ffe9b0'), na('M10 22V38Q10 46 14 47V82H19V47Q23 46 23 38V22H20V36H18V22H15V36H13V22Z', SER), na('M80 82V22Q91 28 90 50L85.500 53V82Z', SER)] },
  mladshie: { niz: [], sostav: [['kolyaska', 0, 0, 100]], verh: [] },
};
/** Что можно выбрать для листа: [картинка, подпись]. Первая стоит сразу. */
const semeynye = (pervye) => [...pervye, ...Object.keys(SEMEYNYE).filter((k) => !pervye.includes(k))].map((k) => [k, SEMEYNYE[k][1]]);
const [MAMY, PAPY, BABUSHKI, DEDUSHKI] = [
  [['mama', 'тёмные волосы'], ['mama-2', 'светлые волосы'], ['mama-3', 'рыжие кудри'], ['mama-4', 'чёрные волосы']],
  [['papa', 'тёмные волосы'], ['papa-2', 'русые волосы'], ['papa-3', 'чёрные волосы и борода'], ['papa-4', 'светлые волосы и очки']],
  [['babushka', 'седые волосы, фартук'], ['babushka-2', 'тёмные волосы, платье'], ['babushka-3', 'в платке']],
  [['dedushka', 'с усами'], ['dedushka-2', 'в очках'], ['dedushka-3', 'с бородой']],
];
export const VARIANTY = {
  oblozhka: semeynye(['bolshaya']), nasha: semeynye(['progulka']), vyvod: semeynye(['doma']), prazdnik: semeynye(['yolka', 'chaepitie']), otdyh: semeynye(['more', 'pohod', 'naDache']),
  ya: [['ya', 'рамка «Это я!»'], ['ya-devochka', 'девочка с хвостиками'], ['ya-devochka-2', 'девочка с косами'], ['ya-malchik', 'мальчик с русыми волосами'], ['ya-malchik-2', 'мальчик в очках']],
  mama: MAMY, papa: PAPY, 'bab-m': BABUSHKI, 'bab-p': [BABUSHKI[1], BABUSHKI[0], BABUSHKI[2]], 'ded-m': [DEDUSHKI[1], DEDUSHKI[0], DEDUSHKI[2]], 'ded-p': DEDUSHKI,
  sestra: [['sestra', 'тёмные хвостики'], ['sestra-2', 'чёрные волосы'], ['sestra-3', 'рыжие волосы'], ['sestra-4', 'светлые косы']], brat: [['brat', 'тёмные волосы'], ['brat-2', 'в кепке'], ['brat-3', 'чёрные кудри']], malysh: [['malysh', 'малыш'], ['malysh-2', 'в коляске']],
  kot: [['kot', 'рыжий котёнок'], ['kot-2', 'серая кошка'], ['kot-3', 'чёрный кот']],
  sobaka: [['sobaka', 'щенок'], ['korgi', 'корги'], ['taksa', 'такса'], ['shpic', 'шпиц'], ['pudel', 'пудель'], ['dalmatinec', 'далматинец'], ['mops', 'мопс'], ['ovcharka', 'овчарка']],
  gerb: [['gerb', 'пустой щит'], ['gerb-4', 'щит из четырёх частей'], ['gerb-3', 'щит с полосой'], ['gerb-romashkiny', 'образец']],
};
export const RAMKI_IMENA = [['foto-serdca', 'рамка для фото: сердечки'], ['foto-zvyozdy', 'рамка для фото: звёзды'], ['foto-romashki', 'рамка для фото: ромашки'], ['foto-listya', 'рамка для фото: листья']];

/* ---------- Файлы и картинки страницы ---------- */
export const FAYL = 'moya-semya';
export const SLOVA_LISTA = 'Проект «Моя семья», лист';
export const FAYLY = { ya: 'eto-ya', 'bab-m': 'babushka-mamina-mama', 'bab-p': 'babushka-papina-mama', 'ded-m': 'dedushka-mamin-papa', 'ded-p': 'dedushka-papin-papa', kot: 'nash-kot', prazdnik: 'nash-prazdnik', otdyh: 'kak-my-otdyhaem' };
export const SLOVA = { dobavit: 'Добавить свою страницу' };
export const PUSTYE = SVOI_ZAG;
export const OBSHCHIE_LISTY = [['oblozhka', 'oblozhka', 'Обложка'], ['chto', 'chto-takoe-semya', 'Что такое семья', 'Со строчками'], ['nasha', 'nasha-semya', 'Наша семья'], ['drevo', 'semeynoe-drevo', 'Семейное древо'], ['tradicii', 'nashi-tradicii', 'Наши традиции', 'Со строчками'], ['dela', 'kak-ya-pomogayu', 'Как я помогаю дома', 'Со строчками'], ['gerb', 'gerb-semi', 'Герб семьи'], ['poslovicy', 'poslovicy-o-semye', 'Пословицы о семье', ''], ['pravila', 'pravila-semi', 'Правила семьи', ''], ['plan', 'cel-i-plan', 'Цель и план', 'Со строчками'], ['vyvod', 'vyvod', 'Вывод'], ['chelovek', 'eshchyo-odin-chelovek', 'Ещё один человек', ''], ['sobytie', 'semeynoe-sobytie', 'Семейное событие', ''], ['recept', 'semeynyy-recept', 'Семейный рецепт', '']];

/* Образец: вымышленная семья Ромашкиных, слова взяты из примеров */
const izPrimerov = Object.fromEntries([...LISTY.filter((l) => l.bloki).map((l) => [l.id, l.bloki]), ...Object.entries(VIDY).map(([id, v]) => [id, v.bloki])].map(([id, b]) => [id, { bloki: b.map(([, t, , primer]) => t || primer || '') }]));
const OBRAZEC = { ...izPrimerov, ya: { ...izPrimerov.ya, bloki: ['Ваня Ромашкин', ...izPrimerov.ya.bloki.slice(1)], kart: 'ya-malchik' }, nasha: { ...izPrimerov.nasha, kart: 'doma' }, vyvod: { ...izPrimerov.vyvod, kart: 'chaepitie' }, gerb: { ...izPrimerov.gerb, kart: 'gerb-romashkiny' } };
const ROMASHKINY = ['ya', 'mama', 'papa', 'sestra', 'bab-m', 'ded-m', 'bab-p', 'ded-p', 'kot', 'prazdnik', 'otdyh'];
/** Для древа без лиц и для шаблонов: все, кто бывает почти в каждой семье. */
export const NA_DREVE = ['ya', 'mama', 'papa', 'sestra', 'brat', 'bab-m', 'ded-m', 'bab-p', 'ded-p'];
export const PRAVKI_LISTOV = { drevo: { lica: 'net' } };
const PITOMEC = [{ id: 'pitomec', chto: 'pitomec' }];
const BEZ_PLANA = LISTY.filter((l) => l.id !== 'vidy' && !l.net).map((l) => l.id);
const sRamkami = Object.fromEntries([...Object.entries(VIDY).map(([id, v]) => [id, { kart: v.ramka }]), ['nasha', { kart: 'foto-romashki' }], ['pitomec', { kart: 'foto-zvyozdy' }], ['vyvod', { kart: 'foto-serdca' }]]);
/** Проекты целиком: shablon — без номеров страниц и лишних детей на древе: ненужный лист просто не кладут. */
export const CELIKOM = [
  { f: `${PAPKA}-s-ramkami`, name: 'шаблон с рамками для фото', vidy: [...NA_DREVE, 'prazdnik', 'otdyh'], svoi: PITOMEC, listy: BEZ_PLANA, pravki: sRamkami, shablon: true, veer: ['papa', 'mama', 'oblozhka', 'drevo', 'bab-m'], fon: '#ffd200' },
  { f: `${PAPKA}-s-risunkami`, name: 'шаблон с рисунками', vidy: [...NA_DREVE, 'kot', 'sobaka', 'prazdnik', 'otdyh'], listy: BEZ_PLANA, pravki: PRAVKI_LISTOV, shablon: true, veer: ['tradicii', 'papa', 'mama', 'bab-m', 'gerb'], fon: '#ff9d8f' },
  { f: `${PAPKA}-raskraska`, name: 'раскраска', vidy: [...NA_DREVE, 'kot', 'sobaka', 'prazdnik', 'otdyh'], listy: BEZ_PLANA, pravki: PRAVKI_LISTOV, shablon: true, chb: true, veer: ['drevo', 'mama', 'nasha', 'papa', 'gerb'], fon: '#bfe3f7' },
  { f: `${PAPKA}-obrazec`, name: 'образец', kto: { imya: 'Ромашкин Ваня', klass: '1 «А»', shkola: 'Школа № 5', uchitel: 'Петрова Анна Сергеевна', gorod: 'Москва', god: '2027' }, vidy: ROMASHKINY, listy: LISTY.filter((l) => !['vidy', 'pravila'].includes(l.id)).map((l) => l.id), pravki: OBRAZEC, word: `${PAPKA}-obrazec`, veer: ['mama', 'ya', 'drevo', 'papa', 'gerb'], fon: '#b8e0b0' },
];
export const KARTA = ['образец', ['mama', 'drevo', 'papa'], '#ffb0c0'];
/** Главная картинка: листы образца на столе [лист, x, y, ширина, наклон]. */
export const NA_STOLE = [['gerb', 74, 122, 126, -7], ['papa', 466, 120, 126, 6], ['tradicii', 452, 262, 122, -4], ['mama', 92, 268, 122, 5], ['drevo', 352, 186, 166, 3], ['oblozhka', 200, 184, 178, -3]];
export const KARANDASHI = [[232, 338, -4, '#e0354a', 96], [392, 24, 6, '#4a86c8', 60]];
/** Данные для страницы: всё, кроме картинок. */
const vysota = (id) => Math.round(((176 * (SCENA[id].razmer?.[1] ?? 181)) / 297) * 100) / 100;
export const DANNYE = {
  ...TEMA, lichnyy: true,
  listy: LISTY.map((l) => (l.karty ? { ...l, karty: l.karty.map(([a, b]) => [a, b]) } : l)),
  vidy: Object.fromEntries(Object.entries(VIDY).map(([id, { ramka: _, galka: __, mini: ___, ...v }]) => [id, v])),
  vysoty: Object.fromEntries(KARTINKI.filter((id) => SCENA[id].razmer && SCENA[id].razmer[1] !== 181).map((id) => [id, vysota(id)])),
  lica: Object.fromEntries(Object.entries(LYUDI).map(([id, [, o]]) => [id, lico(o)])),
  varianty: VARIANTY, ramki: RAMKI_IMENA,
  svoiSlova: SVOI_SLOVA, svoiNazvaniya: SVOI_NAZVANIYA, svoiZag: SVOI_ZAG,
  svoiKartinki: [...MAMY.map(([k, t]) => [k, `женщина: ${t}`]), ...PAPY.map(([k, t]) => [k, `мужчина: ${t}`]), ...BABUSHKI.map(([k, t]) => [k, `бабушка: ${t}`]), ...DEDUSHKI.map(([k, t]) => [k, `дедушка: ${t}`]), ...VARIANTY.sestra.map(([k, t]) => [k, `девочка: ${t}`]), ...VARIANTY.brat.map(([k, t]) => [k, `мальчик: ${t}`]), ...semeynye([]).map(([k, t]) => [k, `семья: ${t}`])],
};
