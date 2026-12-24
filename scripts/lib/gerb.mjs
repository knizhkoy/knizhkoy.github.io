// Герб семьи: щиты, деления, цвета, знаки со значениями, украшения вокруг. Собирает герб site/js/engine/gerb.js.
// Щит описан в поле 120 × 140 (plechi — где на него ложится крыша), знаки 100 × 100, украшения в миллиметрах от середины верхнего края щита.
import { chasti as korotko } from './lyudi.mjs';
import { ZNAKI } from './gerb-znaki.mjs';
import { krug, lin, list, M, na, oblako, oval, perenos, pr, romashka, serdce, sloi, truba, zvezda } from './poetapno.mjs';
import { ris } from './vse-risunki.mjs';

const [KRAS, SIN, GOL, ZEL, ZHEL, BEL, FIO, TEM, ORA, ROZ] = ['#e0354a', '#4a86c8', '#a9d5f2', '#8cc573', '#ffd34d', '#ffffff', '#b89be0', '#4a5568', '#f59a3c', '#ffb3c6'];
const [ZOL, ZEL2, KOR] = ['#f2b632', '#4f9e55', '#a9764b'];

/* ---------- Щиты ---------- */
export const SHCHITY = {
  fr: { n: 'французский', s: 'такой чаще всего выбирали в России', d: 'M0 0H120V102C120 117 113 124 98 124H76C67 124 62 129 60 138C58 129 53 124 44 124H22C7 124 0 117 0 102Z' },
  var: { n: 'варяжский', s: 'один из самых древних', d: 'M0 0H120C120 62 104 108 60 140C16 108 0 62 0 0Z' },
  isp: { n: 'испанский', s: 'прямой сверху, круглый снизу', d: 'M0 0H120V80C120 113 93 140 60 140C27 140 0 113 0 80Z' },
  ang: { n: 'английский', s: 'с ушками наверху', d: 'M0 11C8 11 14 7 16 0H104C106 7 112 11 120 11V80C120 113 86 119 60 140C34 119 0 113 0 80Z' },
  ital: { n: 'итальянский', s: 'овальный', plechi: 24, d: 'M60 0C94 0 117 30 117 70C117 110 94 140 60 140C26 140 3 110 3 70C3 30 26 0 60 0Z' },
  germ: { n: 'немецкий', s: 'с вырезом для копья', d: 'M12 2C34 -3 46 8 62 8C80 8 98 -3 117 4C112 22 120 42 120 66C120 104 92 122 60 140C28 122 1 106 1 72C1 62 13 60 13 49C13 39 1 40 1 28C1 16 14 16 12 2Z' },
  kaplya: { n: 'каплевидный', s: 'с такими ходили воины Древней Руси', plechi: 17, d: 'M60 0C93 0 120 18 120 48C120 88 88 116 60 140C32 116 0 88 0 48C0 18 27 0 60 0Z' },
  krug: { n: 'круглый', s: 'восточный', plechi: 27, d: 'M60 4C96 4 125 33 125 69C125 105 96 134 60 134C24 134 -5 105 -5 69C-5 33 24 4 60 4Z' },
  serdce: { n: 'сердце', s: 'для малышей', plechi: 9, d: 'M60 30C54 8 38 -4 20 0C1 4 -7 28 -2 52C6 88 36 112 60 138C84 112 114 88 122 52C127 28 119 4 100 0C82 -4 66 8 60 30Z' },
  dom: { n: 'домик', s: 'щит с крышей', plechi: 30, d: 'M60 -14L122 27V92C122 116 88 124 60 140C32 124 -2 116 -2 92V27Z' },
};

/* ---------- Деления: поле — это куски щита, кусок — полуплоскости [a, b, c], где a·x + b·y + c ≥ 0 ---------- */
const [levee, pravee, vyshe, nizhe] = [(x) => [-1, 0, x], (x) => [1, 0, -x], (y) => [0, -1, y], (y) => [0, 1, -y]];
/** Прямая через точку с наклоном: vyshePryamoy — что над ней. */
const vyshePryamoy = (x, y, k) => [k, -1, y - k * x];
const nizhePryamoy = (x, y, k) => [-k, 1, k * x - y];
const pryamaya = (x, y, k) => [-80, y + k * (-80 - x), 200, y + k * (200 - x)];
const [CX, CY] = [60, 63];
const NAKLON = 1.06;
const vert = (x) => [x, -60, x, 200];
const gor = (y) => [-60, y, 200, y];
const pole = (okna, q = {}) => ({ okna: Array.isArray(okna[0]?.[0]) || !okna.length ? (okna.length ? okna : [[]]) : [okna], ...q });
export const DELENIYA = {
  celyy: { n: 'целый', polya: [pole([])], linii: [] },
  rassechyon: { n: 'пополам вдоль', polya: [pole([levee(CX)]), pole([pravee(CX)])], linii: [vert(CX)] },
  peresechyon: { n: 'пополам поперёк', polya: [pole([vyshe(66)]), pole([nizhe(66)])], linii: [gor(66)] },
  skoshen: { n: 'наискосок', polya: [pole([vyshePryamoy(CX, CY, NAKLON)]), pole([nizhePryamoy(CX, CY, NAKLON)])], linii: [pryamaya(CX, CY, NAKLON)] },
  chetyre: { n: 'на 4 части', polya: [pole([levee(CX), vyshe(CY)]), pole([pravee(CX), vyshe(CY)]), pole([levee(CX), nizhe(CY)]), pole([pravee(CX), nizhe(CY)])], linii: [vert(CX), gor(CY)] },
  dva_odin: { n: '2 сверху, 1 снизу', polya: [pole([levee(CX), vyshe(62)]), pole([pravee(CX), vyshe(62)]), pole([nizhe(62)])], linii: [[CX, -60, CX, 62], gor(62)] },
  odin_dva: { n: '1 сверху, 2 снизу', polya: [pole([vyshe(60)]), pole([levee(CX), nizhe(60)]), pole([pravee(CX), nizhe(60)])], linii: [[CX, 60, CX, 200], gor(60)] },
  vilka: { n: 'вилкой', polya: [pole([vyshePryamoy(CX, CX, 1), vyshePryamoy(CX, CX, -1)]), pole([levee(CX), nizhePryamoy(CX, CX, 1)]), pole([pravee(CX), nizhePryamoy(CX, CX, -1)])], linii: [[-80, -80, CX, CX], [200, -80, CX, CX], [CX, CX, CX, 200]] },
  glava: { n: 'полоса сверху', polya: [pole([nizhe(42)]), pole([vyshe(42)], { n: 3 })], linii: [gor(42)] },
  poyas: { n: 'пояс', polya: [pole([vyshe(46)]), pole([nizhe(46), vyshe(82)], { n: 3 }), pole([nizhe(82)])], linii: [gor(46), gor(82)] },
  stolb: { n: 'столб', polya: [pole([pravee(38), levee(82)], { n: 3 }), pole([levee(38)]), pole([pravee(82)])], linii: [vert(38), vert(82)] },
  perevyaz: { n: 'лента наискосок', polya: [pole([vyshePryamoy(CX, 40, NAKLON)]), pole([nizhePryamoy(CX, 40, NAKLON), vyshePryamoy(CX, 86, NAKLON)], { n: 3, vdol: [1, NAKLON] }), pole([nizhePryamoy(CX, 86, NAKLON)])], linii: [pryamaya(CX, 40, NAKLON), pryamaya(CX, 86, NAKLON)] },
  stropilo: { n: 'уголок', polya: [pole([nizhePryamoy(CX, 70, 0.8), nizhePryamoy(CX, 70, -0.8)]), pole([[levee(CX + 0.2), vyshePryamoy(CX, 40, -0.8)], [pravee(CX - 0.2), vyshePryamoy(CX, 40, 0.8)]], { n: 2, tolko: [2] }), pole([[levee(CX + 0.2), nizhePryamoy(CX, 40, -0.8), vyshePryamoy(CX, 70, -0.8)], [pravee(CX - 0.2), nizhePryamoy(CX, 40, 0.8), vyshePryamoy(CX, 70, 0.8)]], { n: 0, tolko: [] })], linii: [[CX, 40, -80, 152], [CX, 40, 200, 152], [CX, 70, -80, 182], [CX, 70, 200, 182]] },
  shchitok: { n: 'щиток в центре', polya: [pole([levee(CX), vyshe(CY)]), pole([pravee(CX), vyshe(CY)]), pole([levee(CX), nizhe(CY)]), pole([pravee(CX), nizhe(CY)]), { vnutri: 0.4 }], linii: [vert(CX), gor(CY)] },
  volna: { n: 'волна', izgib: 'volna', polya: [pole([vyshe(84)]), pole([nizhe(84)])], linii: [gor(84)] },
  holm: { n: 'холм', izgib: 'holm', polya: [pole([vyshe(98)]), pole([nizhe(98)])], linii: [gor(98)] },
};

/* ---------- Цвета: название, старинное имя, что значит ---------- */
export const CVETA = {
  [KRAS]: { n: 'красный', g: 'червлень', s: 'храбрость и любовь' },
  [SIN]: { n: 'синий', g: 'лазурь', s: 'верность и честность' },
  [GOL]: { n: 'голубой', g: 'светлая лазурь', s: 'мир и мечта' },
  [ZEL]: { n: 'зелёный', g: 'зелень', s: 'надежда и природа' },
  [ZHEL]: { n: 'жёлтый', g: 'золото', s: 'щедрость и достаток' },
  [BEL]: { n: 'белый', g: 'серебро', s: 'чистые помыслы' },
  [FIO]: { n: 'фиолетовый', g: 'пурпур', s: 'мудрость и достоинство' },
  [TEM]: { n: 'чёрный', g: 'чернь', s: 'постоянство и скромность' },
  [ORA]: { n: 'оранжевый', s: 'тепло и радость' },
  [ROZ]: { n: 'розовый', s: 'нежность и забота' },
};

/* ---------- Знаки: имя, что значит, фраза от всей семьи, откуда рисунок (без адреса — из gerb-znaki.mjs) ---------- */
/** Фразы, которые в гербе класса звучат иначе. */
const KLASS = {
  serdce: 'Умеем дружить.',
  dom: 'Школа — наш второй дом.',
  semya: 'Мы как одна семья.',
  kolca: 'Дружба без начала и конца.',
  karavay: 'Рады гостям и новичкам.',
  samovar: 'Любим классные чаепития.',
  mayak: 'Подскажем дорогу тому, кто сбился.',
  koster: 'Собираемся вместе и рассказываем истории.',
  medved: 'За своих стоим горой.',
  kot: 'В классе тепло и спокойно.',
  belka: 'Копим знания и делимся с друзьями.',
  yozh: 'Каждый день приносит что-то новое.',
  golub: 'Ссоримся редко, миримся быстро.',
  lebed: 'Дружим по-настоящему.',
  zhuravl: 'Закончим школу и всё равно вернёмся.',
  petuh: 'На первый урок не опаздываем.',
  snegir: 'Зимой гуляем всем классом.',
  dub: 'Растём из маленького жёлудя.',
  romashka: 'Рады каждому, кто рядом.',
  yabloko: 'Собираем урожай знаний.',
  kolos: 'Без труда не бывает хороших отметок.',
  mesyac: 'Мечтаем и придумываем.',
  kaska: 'Строим своё будущее.',
  rul: 'Сами выбираем путь.',
  kolpak: 'На каждый праздник печём что-нибудь вкусное.',
  nitki: 'Делаем подарки своими руками.',
  leyka: 'Ухаживаем за цветами в классе.',
  stetoskop: 'Заботимся друг о друге.',
  yakor: 'Крепко держимся вместе.',
  velosiped: 'На месте не сидим.',
  gantel: 'Любим физкультуру.',
  medal: 'Гордимся каждым.',
  palatka: 'Ходим в походы всем классом.',
  mashina: 'Любим экскурсии.',
  fotoapparat: 'Бережём каждый школьный день.',
  gitara: 'Поём на переменах и у костра.',
  klubok: 'Доводим дело до конца.',
  bashnya: 'Своих в обиду не даём.',
  klyuch: 'Подберём ключик к любой задаче.',
  svecha: 'Ученье — свет.',
  korona: 'Дорожим честью класса.',
};
export const GRUPPY = {
  dom: ['Дом и семья', [
    ['serdce', 'Сердце', 'любовь', 'Главное у нас общее.'],
    ['dom', 'Дом', 'семейный очаг', 'Здесь нас всегда ждут.'],
    ['semya', 'Семья', 'единство', 'Держимся за руки.', 'semya:tri'],
    ['ladoshki', 'Ладошки', 'поддержка', 'Всегда подадим руку.', 'semya:ladoshki'],
    ['kolca', 'Два кольца', 'союз', 'Два рода стали одним.'],
    ['karavay', 'Каравай', 'гостеприимство', 'Рады гостям.'],
    ['samovar', 'Самовар', 'уют и беседа', 'За чаем решаются все дела.', 'maslenica:samovar'],
    ['mayak', 'Маяк', 'надежда', 'Свет в нашем окне горит всегда.'],
    ['zontik', 'Зонтик', 'забота', 'Укроем друг друга от любого дождя.', 'legkie:zontik'],
    ['koster', 'Костёр', 'тепло', 'Собираемся вместе и рассказываем истории.', 'maslenica:koster'],
  ]],
  zveri: ['Звери и птицы', [
    ['lev', 'Лев', 'сила и смелость', 'Не отступаем перед трудностями.', 'zhivotnye:lev'],
    ['medved', 'Медведь', 'сила и добродушие', 'За своих стоим горой.', 'medved:stoit'],
    ['volk', 'Волк', 'верность стае', 'Своих не бросаем.', 'volk:volchonok'],
    ['lisa', 'Лиса', 'смекалка', 'Выход находится всегда.', 'lisa:sidit'],
    ['olen', 'Олень', 'благородство', 'Держим слово.', 'olen:olen'],
    ['kon', 'Конь', 'трудолюбие', 'Лёгкие на подъём и работы не боимся.', 'zhivotnye:loshadka'],
    ['sobaka', 'Собака', 'верность', 'Всегда рядом, когда нужно.', 'sobaka:shchenok'],
    ['kot', 'Кот', 'уют', 'Дома тепло и спокойно.', 'kot:sidit'],
    ['zayac', 'Заяц', 'быстрота', 'Всё успеваем.', 'zayac:zaychik'],
    ['belka', 'Белка', 'бережливость', 'Готовим запасы и делимся с соседями.', 'zhivotnye:belka'],
    ['yozh', 'Ёж', 'хозяйственность', 'Всё несём в дом.', 'zhivotnye:yozhik'],
    ['slon', 'Слон', 'мудрость и надёжность', 'Помним всё хорошее.', 'zhivotnye:slon'],
    ['cherepaha', 'Черепаха', 'терпение и долголетие', 'Идём не спеша и доходим.', 'legkie:cherepashka'],
    ['delfin', 'Дельфин', 'дружелюбие', 'Любим море и приходим на помощь.', 'zhivotnye:delfin'],
    ['ryba', 'Рыба', 'спокойствие', 'Умеем ждать и любим посидеть у воды.', 'legkie:rybka'],
    ['pchela', 'Пчела', 'труд', 'Каждый делает своё, а мёд общий.', 'legkie:pchyolka'],
    ['sova', 'Сова', 'мудрость', 'Любим узнавать новое.', 'legkie:sovyonok'],
    ['orel', 'Орёл', 'зоркость и высокая цель', 'Видим далеко и летим высоко.'],
    ['golub', 'Голубь', 'мир', 'Ссоримся редко, миримся быстро.'],
    ['lebed', 'Лебедь', 'верная любовь', 'Вместе на всю жизнь.', 'skazka:lebed'],
    ['zhuravl', 'Журавль', 'любовь к родному дому', 'Куда бы ни улетели, возвращаемся.', 'krasnaya:sterh'],
    ['petuh', 'Петух', 'бодрость', 'Встаём рано и всё успеваем до обеда.', 'zhivotnye:petushok'],
    ['snegir', 'Снегирь', 'стойкость', 'Зимы не боимся.', 'zhivotnye:snegir'],
    ['babochka', 'Бабочка', 'лёгкость и радость', 'Умеем меняться к лучшему.', 'zhivotnye:babochka'],
  ]],
  priroda: ['Природа', [
    ['dub', 'Дуб', 'крепкий род', 'Корни — бабушки и дедушки, крона — дети.'],
    ['yolka', 'Ёлка', 'постоянство', 'Не меняемся ни в жару, ни в мороз.', 'legkie:yolochka'],
    ['romashka', 'Ромашка', 'любовь и верность', 'Это цветок Дня семьи, 8 июля.'],
    ['roza', 'Роза', 'красота', 'Замечаем красивое и создаём его сами.', '8-marta:roza'],
    ['tyulpan', 'Тюльпан', 'нежность', 'Бережём друг друга.', '8-marta:tyulpan'],
    ['podsolnuh', 'Подсолнух', 'радость', 'Поворачиваемся к солнцу.'],
    ['klever', 'Клевер', 'удача', 'Четыре листика находит тот, кто ищет.'],
    ['yabloko', 'Яблоко', 'здоровье и урожай', 'Яблоко от яблони недалеко падает, и мы этому рады.'],
    ['kolos', 'Колосья', 'достаток и труд', 'Хлеб на столе заработан своими руками.'],
    ['grib', 'Гриб', 'любовь к лесу', 'Знаем свои грибные места.', 'legkie:grib'],
    ['gora', 'Горы', 'упорство', 'Поднимаемся шаг за шагом.'],
    ['solnce', 'Солнце', 'тепло и радость', 'Рядом с нами светло.', 'legkie:solnyshko'],
    ['mesyac', 'Месяц', 'мечта и покой', 'Любим вечера вместе.', 'legkie:mesyac'],
    ['zvezda', 'Звезда', 'мечта и цель', 'Знаем, к чему идём.'],
    ['raduga', 'Радуга', 'надежда', 'После дождя всегда светлеет.', 'legkie:raduga'],
  ]],
  delo: ['Дело и профессия', [
    ['kniga', 'Книга', 'знания', 'Читаем, учимся и учим.'],
    ['stetoskop', 'Стетоскоп', 'забота о здоровье', 'Лечим и бережём людей.'],
    ['kaska', 'Каска', 'стройка', 'Строим так, чтобы стояло долго.'],
    ['rul', 'Руль', 'дорога', 'Доедем куда угодно.'],
    ['kolpak', 'Колпак повара', 'вкусный дом', 'Накормим всех.'],
    ['molotok', 'Молоток и ключ', 'мастерство', 'Всё делаем своими руками.'],
    ['shesteryonka', 'Шестерёнка', 'техника', 'Разберём, починим и соберём.'],
    ['noutbuk', 'Ноутбук', 'точный ум', 'Любую задачу раскладываем по шагам.'],
    ['kolba', 'Колба', 'наука', 'Любим опыты и открытия.'],
    ['palitra', 'Палитра', 'творчество', 'Добавляем красок каждому дню.'],
    ['nota', 'Скрипичный ключ', 'музыка', 'У нас поют все.'],
    ['pero', 'Перо', 'слово', 'Умеем рассказывать.'],
    ['nitki', 'Нитка и игла', 'рукоделие', 'Из лоскутка сделаем красоту.'],
    ['leyka', 'Лейка', 'забота о земле', 'Что посадим, то и вырастет.'],
    ['yakor', 'Якорь', 'море и надёжность', 'Крепко держимся вместе.'],
    ['samolyot', 'Самолёт', 'небо', 'Высоты не боимся.', '23:samolyotik'],
    ['raketa', 'Ракета', 'открытия', 'Мечтаем о большом.', 'legkie:raketa'],
  ]],
  uvlechenie: ['Увлечения', [
    ['myach', 'Мяч', 'спорт и команда', 'Играем вместе и болеем друг за друга.'],
    ['velosiped', 'Велосипед', 'движение', 'Дома не сидим.'],
    ['gantel', 'Гантель', 'сила и здоровье', 'Начинаем день с зарядки.'],
    ['kubok', 'Кубок', 'победы', 'Стараемся и добиваемся.'],
    ['medal', 'Медаль', 'заслуги', 'Гордимся своими.', '23:medal'],
    ['shahmaty', 'Шахматный конь', 'ум', 'Думаем на ход вперёд.'],
    ['palatka', 'Палатка', 'походы', 'Нам везде дом.'],
    ['kompas', 'Компас', 'верный путь', 'Знаем, куда идём.'],
    ['korablik', 'Кораблик', 'путешествия', 'Ждём попутного ветра и не боимся встречного.', '23:korablik'],
    ['mashina', 'Машина', 'поездки', 'Собираемся за пять минут.'],
    ['fotoapparat', 'Фотоаппарат', 'память', 'Бережём каждый хороший день.'],
    ['gitara', 'Гитара', 'песни', 'Поём и дома, и у костра.'],
    ['klubok', 'Клубок', 'терпение', 'Петля за петлёй, и тепло готово.'],
  ]],
  shkola: ['Школа', [
    ['bukva', 'Буква', 'начало нашей фамилии', ''],
    ['globus', 'Глобус', 'любопытство', 'Хотим увидеть весь мир.'],
    ['kolokolchik', 'Звонок', 'школьные годы', 'Помним свой первый звонок.'],
    ['karandash', 'Карандаш', 'старание', 'Ошибки исправляем сами.'],
    ['ryukzak', 'Рюкзак', 'готовность', 'Всё нужное всегда с собой.', 'legkie:ryukzak'],
    ['ruki', 'Рукопожатие', 'дружба', 'На нас можно положиться.'],
    ['chasy', 'Часы', 'порядок', 'Бережём своё и чужое время.'],
    ['lampochka', 'Лампочка', 'идеи', 'Придумываем каждый день.', 'legkie:lampochka'],
  ]],
  starina: ['Старинные знаки', [
    ['shlem', 'Рыцарский шлем', 'честь', 'Защищаем тех, кто слабее.'],
    ['korona', 'Корона', 'достоинство', 'Дорожим своим именем.'],
    ['bashnya', 'Башня', 'защита', 'Наш дом — наша крепость.'],
    ['klyuch', 'Ключ', 'открытость', 'Наша дверь открыта для друзей.'],
    ['podkova', 'Подкова', 'счастье', 'Удача любит дружных.'],
    ['svecha', 'Свеча', 'память', 'Помним тех, кто был до нас.'],
    ['vesy', 'Весы', 'справедливость', 'Решаем по-честному.'],
  ]],
};

/* ---------- Над щитом: 0, 0 — середина верхнего края. szadi рисуется под щитом ---------- */
const luchi = (r1, r2, n, a0, a1) => Array.from({ length: n }, (_, i) => perenos(`M${r1} -4.200L${r2} 0L${r1} 4.200Z`, 0, 2, 1, a0 + ((a1 - a0) * i) / (n - 1))).join('');
const golubOb = (x, z) => ({ z: 'golub', x, y: -17, k: 0.36, zerkalo: z });
export const NAD = {
  solnce: { n: 'солнце', im: 'Солнце над щитом', s: 'тепло и радость', t: 'В нашем доме светло.', tk: 'В нашем классе светло.', h: 40, szadi: [na(luchi(25, 40, 9, -168, -12), ORA), na(krug(0, 2, 23), ZHEL)] },
  zvyozdy: { n: 'три звезды', im: 'Три звезды над щитом', s: 'мечты', t: 'У каждого своя, а небо одно.', h: 32, speredi: [na(zvezda(0, -18, 14, 5, 0.45) + zvezda(-31, -13, 9.5, 5, 0.45, -100) + zvezda(31, -13, 9.5, 5, 0.45, -80), ZHEL)] },
  raduga: { n: 'радуга', im: 'Радуга над щитом', s: 'надежда', t: 'После дождя всегда светлеет.', h: 42, szadi: [[62, KRAS], [55, ZHEL], [48, ZEL], [41, SIN], [34, BEL]].map(([r, c]) => na(`M${-r} 20A${r} ${r} 0 0 1 ${r} 20Z`, c)), speredi: [na(oblako(-54, 1, 1.25) + oblako(54, 1, 1.25), BEL)] },
  golubi: { n: 'голуби', im: 'Голуби над щитом', s: 'мир и согласие', t: 'Умеем слышать друг друга.', ik: 'golub', h: 36, speredi: [na(serdce(0, -18, 15), KRAS)], znaki: [golubOb(-27, false), golubOb(27, true)] },
  krysha: { n: 'крыша', im: 'Крыша над щитом', s: 'защита', t: 'Под ней всем хватает места.', h: 44, plechi: true, szadi: [na(pr(30, -37, 13, 24), '#d98a6a'), na(pr(27.5, -40, 18, 6, 1), KOR)], speredi: [na(M('-74 3, 0 -42, 74 3, 66 9, 0 -30, -66 9'), KRAS)] },
  ...Object.fromEntries([['serdce', 34], ['korona', 36], ['shlem', 48], ['orel', 48], ['sova', 44], ['kniga', 34], ['kubok', 44], ['yakor', 44], ['romashka', 38]].map(([z, h]) => [z, { z, h }])),
};

/* ---------- Вокруг щита: левая половина, правая отражается. Звери стоят по бокам, рисунок берётся из знаков ---------- */
const VETKA = [[-5, 166], [-66, 160], [-104, 92], [-80, 2]];
/** Точка и направление на изогнутой ветке, u от 0 до 1. */
const naVetke = (u) => { const w = 1 - u; const [a, b, c, d] = VETKA; const [x, y] = [0, 1].map((i) => w ** 3 * a[i] + 3 * w * w * u * b[i] + 3 * w * u * u * c[i] + u ** 3 * d[i]); const [p, q] = [0, 1].map((i) => w * w * (b[i] - a[i]) + 2 * w * u * (c[i] - b[i]) + u * u * (d[i] - c[i])); return { x, y, ug: (Math.atan2(q, p) * 180) / Math.PI }; };
const po = (ot, doo, n, kak) => Array.from({ length: n }, (_, i) => kak(naVetke(ot + ((doo - ot) * i) / (n - 1)), i));
const STEBEL = lin(`M${VETKA[0].join(' ')}C${VETKA.slice(1).flat().join(' ')}`, KOR);
const DUBOVYY = 'M0 0C3 -1 4 -4 6.500 -4.500C8.500 -5 9 -3 11 -4.200C13 -5.500 14.500 -4.800 15 -3C17 -3.500 19.500 -2.500 20.500 0C19.500 2.500 17 3.500 15 3C14.500 4.800 13 5.500 11 4.200C9 3 8.500 5 6.500 4.500C4 4 3 1 0 0Z';
const zerno = (p, z) => list(p.x, p.y, 12, 2.3, p.ug + z * 34);
const vetka = (im, s, t, n, szadi, tk) => ({ n, im, s, t, ...(tk ? { tk } : {}), szadi });
const pero = (x0, y0, x, y, a, b, c) => na(truba(`${x0} ${y0}, ${(x0 + x) / 2 - 4} ${(y0 + y) / 2 - 5}, ${x} ${y}`, a, b), c);
export const VOKRUG = {
  lavr: vetka('Лавровые ветви', 'победы и успехи', 'Радуемся им вместе.', 'лавровые ветви', [STEBEL, na(po(0.14, 0.93, 11, (p) => list(p.x, p.y, 21, 3.6, p.ug + 40)).join(''), ZEL2), na(po(0.14, 0.93, 11, (p) => list(p.x, p.y, 19, 3.4, p.ug - 40)).join(''), ZEL), na(po(0.98, 1, 2, (p, i) => (i ? list(p.x, p.y, 20, 3.4, p.ug) : '')).join(''), ZEL2)]),
  dubovye: vetka('Дубовые ветви', 'сила и долголетие', 'Стоим крепко и помним свои корни.', 'дубовые ветви', [STEBEL, na(po(0.13, 0.9, 8, (p) => perenos(DUBOVYY, p.x, p.y, 1.2, p.ug + 42)).join(''), ZEL2), na(po(0.13, 0.9, 8, (p) => perenos(DUBOVYY, p.x, p.y, 1.08, p.ug - 42)).join('') + perenos(DUBOVYY, ...(({ x, y, ug }) => [x, y, 1.1, ug])(naVetke(0.98))), ZEL), na(po(0.3, 0.86, 4, (p) => oval(p.x - 5, p.y + 3, 3, 4)).join(''), ZOL), na(po(0.3, 0.86, 4, (p) => `M${p.x - 9} ${p.y + 1}Q${p.x - 5} ${p.y - 5} ${p.x - 1} ${p.y + 1}Z`).join(''), KOR)]),
  kolosya: vetka('Колосья', 'достаток', 'Хлеб на столе заработан своими руками.', 'колосья', [STEBEL, na(po(0.12, 0.42, 4, (p, i) => list(p.x, p.y, 30, 3, p.ug + (i % 2 ? 30 : -30))).join(''), ZEL), na(po(0.5, 0.97, 9, (p) => zerno(p, 1) + zerno(p, -1)).join('') + zerno(naVetke(1), 0), ZHEL)], 'Что посеем на уроках, то и соберём.'),
  romashki: vetka('Ромашки', 'любовь и верность', 'Это цветок Дня семьи, 8 июля.', 'ромашки', [STEBEL, na(po(0.14, 0.94, 7, (p, i) => list(p.x, p.y, 18, 3.2, p.ug + (i % 2 ? 44 : -44))).join(''), ZEL), po(0.2, 1, 6, (p, i) => romashka(p.x, p.y, 13 - i * 0.7, BEL, 9, ZHEL))], 'Дружим по-настоящему.'),
  krylya: vetka('Крылья', 'мечта и свобода', 'Поддерживаем смелые планы.', 'крылья', [
    ...[[-66, 112, 6], [-77, 98, 6.4], [-85, 81, 6.8], [-90, 61, 7.2], [-91, 39, 7.5], [-88, 15, 7.8]].map(([x, y, b]) => pero(-46, 62, x, y, 6, b, BEL)),
    ...[[-67, 80, 5], [-74, 65, 5.4], [-78, 48, 5.8], [-77, 29, 6.2]].map(([x, y, b]) => pero(-44, 48, x, y, 6, b, '#e3eefa')),
  ]),
  ...Object.fromEntries([['lev', 'Львы у щита', 'львы'], ['medved', 'Медведи у щита', 'медведи'], ['kon', 'Кони у щита', 'кони'], ['olen', 'Олени у щита', 'олени'], ['sobaka', 'Собаки у щита', 'собаки'], ['kot', 'Коты у щита', 'коты'], ['lisa', 'Лисы у щита', 'лисы'], ['petuh', 'Петухи у щита', 'петухи']].map(([z, im, n]) => [z, { n, im, z }])),
};
export const LENTA = ['#ffe07a', '#ffffff', '#f7a8b4', '#bfe3f7', '#c6e3b1'];

/* ---------- Готовые гербы: имя, щит, деление, поля [цвет, знак, сколько, как красить], над щитом, вокруг, девиз, лента ---------- */
const gerb = (n, shchit, delenie, polya, nad, vokrug, deviz, lenta = 0, q = {}) => [n, { shchit, delenie, polya: polya.map(([c, z, kol, k]) => ({ c, ...(z ? { z } : {}), ...(kol ? { n: kol } : {}), ...(k ? { k } : {}) })), nad, vokrug, deviz, lenta: LENTA[lenta], ...q }];
export const GOTOVYE = {
  semya: {
    druzhnaya: gerb('Дружная семья', 'fr', 'chetyre', [[BEL, 'serdce'], [GOL, 'dom'], [ZHEL, 'semya'], [ZEL, 'dub']], 'solnce', 'lavr', 'Вместе мы сила'),
    smelaya: gerb('Сила и смелость', 'var', 'celyy', [[SIN, 'lev', 1, 'zoloto']], 'korona', 'dubovye', 'Смелым помогает удача', 1),
    medvedi: gerb('Семья медведей', 'isp', 'dva_odin', [[ZHEL, 'pchela'], [ZEL, 'yolka'], [GOL, 'medved']], 'zvyozdy', 'medved', 'За своих горой', 4),
    romashka: gerb('Ко Дню семьи', 'serdce', 'celyy', [[GOL, 'semya']], 'golubi', 'romashki', 'Любим и верим', 2),
    sad: gerb('Для детского сада', 'dom', 'holm', [[GOL, 'semya'], [ZEL, 'yozh']], '', 'romashki', 'Дружно жить — не тужить'),
    bolshaya: gerb('Большая семья', 'isp', 'glava', [[GOL, 'semya'], [ROZ, 'serdce', 3]], 'krysha', 'lavr', 'Чем нас больше, тем веселее', 2),
    rytsari: gerb('Рыцарский герб', 'ang', 'shchitok', [[KRAS, 'lev', 1, 'zoloto'], [SIN, 'bashnya', 1, 'serebro'], [SIN, 'klyuch', 1, 'serebro'], [KRAS, 'korona', 1, 'zoloto'], [BEL, 'serdce']], 'shlem', 'lev', 'Наш дом — наша крепость', 1),
    sport: gerb('Спортивная семья', 'germ', 'poyas', [[KRAS, 'myach', 1], [BEL, 'zvezda', 3], [KRAS, 'kubok', 1]], 'orel', 'krylya', 'Быстрее, выше и вместе'),
    puteshestviya: gerb('Путешественники', 'fr', 'perevyaz', [[ZEL, 'velosiped'], [BEL, 'klever', 3], [ZEL, 'kompas']], 'raduga', 'dubovye', 'Дорогу осилит идущий'),
    moryaki: gerb('Морская семья', 'kaplya', 'volna', [[GOL, 'korablik'], [SIN, 'ryba', 1]], 'yakor', 'lavr', 'Семь футов под килем', 3),
    sadovody: gerb('Дачники и садоводы', 'isp', 'odin_dva', [[ZHEL, 'yabloko', 3], [ZEL, 'leyka'], [GOL, 'podsolnuh']], 'solnce', 'kolosya', 'Что посеешь, то и пожнёшь'),
    uchitelya: gerb('Семья учителей', 'ang', 'glava', [[SIN, 'sova'], [ZHEL, 'kniga', 3]], 'zvyozdy', 'lavr', 'Век живи — век учись'),
    vrachi: gerb('Семья врачей', 'fr', 'peresechyon', [[GOL, 'stetoskop'], [BEL, 'serdce', 3]], 'golubi', 'lavr', 'Бережём людей', 3, { kayma: SIN }),
    mastera: gerb('Строители и мастера', 'dom', 'peresechyon', [[GOL, 'dom'], [ZHEL, 'molotok']], '', 'dubovye', 'Строим на века'),
    povara: gerb('Вкусный дом', 'ital', 'peresechyon', [[ORA, 'kolpak'], [ZHEL, 'karavay']], 'krysha', 'kolosya', 'Накормим всех'),
    inzhenery: gerb('Инженеры и программисты', 'isp', 'chetyre', [[SIN, 'shesteryonka'], [BEL, 'noutbuk'], [BEL, 'raketa'], [SIN, 'kolba']], 'kniga', 'lavr', 'Решим любую задачу', 3),
    muzykanty: gerb('Музыкальная семья', 'krug', 'vilka', [[ORA, 'nota'], [FIO, 'gitara'], [ZHEL, 'snegir']], 'zvyozdy', 'lavr', 'С песней по жизни', 3),
    tvorchestvo: gerb('Творческая семья', 'ital', 'dva_odin', [[ROZ, 'pero'], [GOL, 'nitki'], [ZHEL, 'palitra']], 'raduga', 'romashki', 'Каждый день — новая краска', 2),
    les: gerb('Лес и походы', 'var', 'stropilo', [[ZEL, 'palatka'], [GOL, 'yolka', 2], [ORA]], 'sova', 'olen', 'Лес — наш второй дом', 4),
    pitomcy: gerb('Дом с питомцами', 'serdce', 'rassechyon', [[GOL, 'sobaka'], [ZHEL, 'kot']], 'solnce', '', 'Места хватит всем'),
  },
  klass: {
    druzhnyy: gerb('Дружный класс', 'fr', 'chetyre', [[BEL, 'serdce'], [GOL, 'ruki'], [ZHEL, 'kniga'], [ZEL, 'globus']], 'solnce', 'lavr', 'Один за всех, и все за одного'),
    nomer: gerb('С местом для номера', 'isp', 'peresechyon', [[BEL, 'bukva'], [KRAS, 'kniga']], 'zvyozdy', 'dubovye', 'Дружба, учёба, успех'),
    znaniya: gerb('Мудрая сова', 'ang', 'glava', [[SIN, 'sova'], [ZHEL, 'zvezda', 3]], 'kniga', 'lavr', 'Знания — наша сила'),
    pervyy: gerb('Первоклассники', 'dom', 'holm', [[GOL, 'kolokolchik'], [ZEL, 'karandash']], '', 'romashki', 'Мал, да удал'),
    kosmos: gerb('Космический класс', 'kaplya', 'volna', [[SIN, 'raketa'], [FIO, 'zvezda', 3]], 'orel', 'krylya', 'Через тернии к звёздам', 3),
    sport: gerb('Спортивный класс', 'germ', 'poyas', [[KRAS, 'myach', 1], [BEL, 'zvezda', 3], [KRAS, 'kubok', 1]], 'orel', 'lavr', 'Вперёд к победе'),
    lev: gerb('Смелый класс', 'var', 'celyy', [[KRAS, 'lev', 1, 'zoloto']], 'shlem', 'dubovye', 'Смелые всегда вместе', 1),
    orly: gerb('Класс орлов', 'fr', 'celyy', [[SIN, 'orel', 1, 'zoloto']], 'korona', 'lavr', 'Летаем высоко'),
    rytsari: gerb('Рыцарский класс', 'ang', 'shchitok', [[KRAS, 'lev', 1, 'zoloto'], [SIN, 'bashnya', 1, 'serebro'], [SIN, 'klyuch', 1, 'serebro'], [KRAS, 'korona', 1, 'zoloto'], [BEL, 'bukva']], 'shlem', 'lev', 'Честь и дружба', 1),
    matematiki: gerb('Математики и техники', 'isp', 'chetyre', [[SIN, 'shesteryonka'], [BEL, 'noutbuk'], [BEL, 'shahmaty'], [SIN, 'kolba']], 'zvyozdy', 'lavr', 'Решим любую задачу', 3),
    priroda: gerb('Друзья природы', 'isp', 'odin_dva', [[GOL, 'zhuravl'], [ZEL, 'yolka'], [ZHEL, 'podsolnuh']], 'solnce', 'kolosya', 'Бережём природу', 4),
    puteshestviya: gerb('Путешественники', 'krug', 'rassechyon', [[ZHEL, 'globus'], [GOL, 'kompas']], 'raduga', 'dubovye', 'Весь мир перед нами'),
    tvorchestvo: gerb('Творческий класс', 'ital', 'dva_odin', [[ROZ, 'pero'], [GOL, 'nota'], [ZHEL, 'palitra']], 'raduga', 'romashki', 'Скучно не бывает', 2),
    ulej: gerb('Класс-улей', 'isp', 'celyy', [[ZHEL, 'pchela', 3]], 'solnce', 'romashki', 'Каждый делает своё, а мёд общий'),
    knigi: gerb('Читающий класс', 'fr', 'stropilo', [[ZEL, 'kniga'], [GOL, 'pero', 2], [KRAS]], 'sova', 'lavr', 'Читаем и думаем', 4),
    solnce: gerb('Солнечный класс', 'krug', 'celyy', [[GOL, 'solnce']], 'raduga', 'romashki', 'Светим всем'),
    ...Object.fromEntries([
      ['dom', 'holm', [[GOL, 'bukva'], [ZEL, 'kolokolchik']], '', 'romashki', 'Мал, да удал'],
      ['isp', 'peresechyon', [[ZHEL, 'bukva'], [GOL, 'karandash']], 'solnce', 'romashki', 'Учимся с улыбкой', 4],
      ['krug', 'peresechyon', [[GOL, 'bukva'], [ZHEL, 'globus']], 'raduga', 'lavr', 'Нам всё интересно'],
      ['fr', 'peresechyon', [[ZEL, 'bukva'], [BEL, 'kniga']], 'zvyozdy', 'lavr', 'Дальше — больше'],
      ['isp', 'glava', [[SIN, 'bukva'], [ZHEL, 'ryukzak', 3]], 'sova', 'dubovye', 'Новые предметы, старые друзья', 3],
      ['var', 'glava', [[KRAS, 'bukva'], [BEL, 'kompas', 3]], 'shlem', 'dubovye', 'Идём только вперёд', 1],
      ['ang', 'peresechyon', [[ZHEL, 'bukva'], [SIN, 'shesteryonka']], 'kniga', 'lavr', 'Семь раз отмерь, один отрежь', 3],
      ['fr', 'rassechyon', [[FIO, 'bukva'], [ZHEL, 'raketa']], 'zvyozdy', 'krylya', 'Выше, чем вчера'],
      ['isp', 'volna', [[GOL, 'bukva'], [SIN, 'korablik']], 'yakor', 'lavr', 'Выбираем свой курс', 3],
      ['var', 'celyy', [[KRAS, 'bukva']], 'orel', 'dubovye', 'Один за всех, и все за одного'],
      ['fr', 'peresechyon', [[SIN, 'bukva'], [ZHEL, 'kolokolchik']], 'sova', 'lavr', 'Последний звонок — первый шаг', 1],
    ].map((q, i) => [`klass-${i + 1}`, gerb(`${i + 1} класс`, ...q, ...(q.length < 7 ? [0] : []), { nazvanie: `Герб ${i + 1} класса`, bukva: String(i + 1) })])),
  },
};
/** Пустые щиты: их заполняют сами. */
const pustoy = (n, shchit, delenie, nad, vokrug) => [n, { shchit, delenie, polya: DELENIYA[delenie].polya.map(() => ({ c: BEL })), nad, vokrug, deviz: '', lenta: LENTA[0] }];
export const PUSTYE = {
  'chetyre-polya': pustoy('Четыре поля, лавр', 'fr', 'chetyre', '', 'lavr'),
  odnopole: pustoy('Одно поле', 'fr', 'celyy', '', ''),
  dub: pustoy('Варяжский, дуб', 'var', 'celyy', 'korona', 'dubovye'),
  'tri-polya': pustoy('Три поля, звёзды', 'isp', 'dva_odin', 'zvyozdy', 'lavr'),
  serdce: pustoy('Сердце, ромашки', 'serdce', 'celyy', 'golubi', 'romashki'),
  domik: pustoy('Домик, колосья', 'dom', 'celyy', '', 'kolosya'),
  shlem: pustoy('С рыцарским шлемом', 'ang', 'chetyre', 'shlem', ''),
  lvy: pustoy('Львы у щита', 'fr', 'shchitok', 'korona', 'lev'),
  solnce: pustoy('Круглый, солнце', 'krug', 'vilka', 'solnce', 'lavr'),
  kaplya: pustoy('Как у богатырей', 'kaplya', 'peresechyon', '', 'dubovye'),
  oval: pustoy('Овальный', 'ital', 'rassechyon', 'zvyozdy', 'romashki'),
  krylya: pustoy('С крыльями', 'germ', 'poyas', 'orel', 'krylya'),
  lenta: pustoy('Лента наискосок', 'isp', 'perevyaz', 'solnce', ''),
  ugolok: pustoy('Уголок, олени', 'var', 'stropilo', '', 'olen'),
};
export const DEVIZY = {
  semya: ['Вместе мы сила', 'За своих горой', 'Держимся за руки', 'Где дружба, там и дом', 'Дружно жить — не тужить', 'Наш дом — наша крепость', 'Любим и верим', 'Дорогу осилит идущий', 'Век живи — век учись', 'Что посеешь, то и пожнёшь', 'Места хватит всем', 'Чем нас больше, тем веселее', 'Смелым помогает удача', 'Всё делаем вместе', 'Один за всех, и все за одного', 'Держим слово', 'Трудимся и не унываем', 'Помним свои корни', 'Добро возвращается', 'Дом там, где мы', 'Радость на всех, забота пополам', 'Всё получится, если вместе', 'Честь и труд', 'Вера, труд, забота', 'Бережём друг друга', 'Не отступаем', 'С песней по жизни', 'Шутим, любим, помогаем', 'Каждый день — новая краска', 'Мир в доме, хлеб на столе'],
  klass: ['Дружба, учёба, успех', 'Один за всех, и все за одного', 'Знания — наша сила', 'Вместе мы класс', 'Учимся, дружим, побеждаем', 'Своих не бросаем', 'Решим любую задачу', 'Светим всем', 'Честь и дружба', 'Бережём природу', 'Через тернии к звёздам', 'Читаем и думаем', 'Вперёд к победе', 'Весь мир перед нами', 'Скучно не бывает', 'Каждый важен', 'Ни дня без открытия', 'Сегодня лучше, чем вчера', 'Мал, да удал', 'Терпение и труд всё перетрут', 'Ученье — свет', 'Смелые всегда вместе', 'Летаем высоко', 'Вместе на уроке и на перемене', 'Ошибёмся — исправим', 'Дело говорит за нас', 'Слово дал — держи', 'Сами придумали, сами сделали', 'Помогаем и не хвастаемся', 'Нам всё интересно'],
};

/* ---------- Для страницы: короткие части и размеры знаков ---------- */
/** Концы и сгибы контура точками: чтобы узнать, сколько места занимает рисунок. */
export function vTochki(d) {
  const o = []; let [x, y] = [0, 0]; let [x0, y0] = [0, 0]; let q = null;
  for (const [, bukva, s] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const c = bukva.toUpperCase();
    const n = (s.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (c === 'Z') { [x, y] = [x0, y0]; continue; }
    const shag = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, T: 2, A: 7 }[c];
    for (let i = 0; i < n.length; i += shag) {
      const v = n.slice(i, i + shag);
      if (c !== bukva) v.forEach((_, j) => { if (c !== 'A' || j > 4) v[j] += c === 'H' ? x : c === 'V' ? y : c === 'A' ? [x, y][j - 5] : [x, y][j % 2]; }); // маленькая буква — счёт от прежней точки
      const [a, b] = c === 'H' ? [v[0], y] : c === 'V' ? [x, v[0]] : v.slice(-2);
      if (c === 'C' || c === 'Q' || c === 'T') {
        if (c === 'T') q = q ? [2 * x - q[0], 2 * y - q[1]] : [x, y]; else if (c === 'Q') q = v.slice(0, 2);
        const p = c === 'C' ? [[x, y], v.slice(0, 2), v.slice(2, 4), [a, b]] : [[x, y], [x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y)], [a + (2 / 3) * (q[0] - a), b + (2 / 3) * (q[1] - b)], [a, b]];
        for (let u = 1; u <= 8; u++) { const t = u / 8; const w = 1 - t; o.push([0, 1].map((j) => w ** 3 * p[0][j] + 3 * w * w * t * p[1][j] + 3 * w * t * t * p[2][j] + t ** 3 * p[3][j])); }
      } else if (c === 'A') {
        // дуга: середина эллипса по правилам SVG
        const [rx0, ry0, ug, bolshaya, po2] = v; const f = (ug * Math.PI) / 180; const [cs, sn] = [Math.cos(f), Math.sin(f)];
        const [dx, dy] = [(x - a) / 2, (y - b) / 2]; const [x1, y1] = [cs * dx + sn * dy, -sn * dx + cs * dy];
        const l = Math.max(1, Math.hypot(x1 / rx0, y1 / ry0)); const [rx, ry] = [rx0 * l, ry0 * l];
        const k = (bolshaya === po2 ? -1 : 1) * Math.sqrt(Math.max(0, (rx * ry) ** 2 / ((rx * y1) ** 2 + (ry * x1) ** 2 || 1) - 1));
        const [c1, c2] = [(k * rx * y1) / ry, (-k * ry * x1) / rx]; const [cx, cy] = [cs * c1 - sn * c2 + (x + a) / 2, sn * c1 + cs * c2 + (y + b) / 2];
        const u1 = Math.atan2((y1 - c2) / ry, (x1 - c1) / rx); let du = Math.atan2((-y1 - c2) / ry, (-x1 - c1) / rx) - u1; if (po2 && du < 0) du += 2 * Math.PI; if (!po2 && du > 0) du -= 2 * Math.PI;
        for (let j = 1; j <= 16; j++) { const u = u1 + (du * j) / 16; o.push([cx + rx * Math.cos(u) * cs - ry * Math.sin(u) * sn, cy + rx * Math.cos(u) * sn + ry * Math.sin(u) * cs]); }
      } else o.push([a, b]);
      if (c !== 'Q' && c !== 'T') q = null;
      [x, y] = [a, b];
      if (c === 'M' && !i) [x0, y0] = [a, b];
    }
  }
  return o;
}
const okrugl = (n) => Math.round(n * 10) / 10 || 0;
const ramka = (chasti) => { const t = chasti.flatMap((q) => vTochki(q.d)); const [x, y] = [0, 1].map((i) => Math.min(...t.map((p) => p[i]))); return [x, y, Math.max(...t.map((p) => p[0])) - x, Math.max(...t.map((p) => p[1])) - y].map(okrugl); };
const melko = (vse) => korotko(vse).map((q) => ({ ...q, d: q.d.replace(/-?\d*\.\d+/g, (n) => String(okrugl(n))) }));
const izRisunka = (adres) => sloi(ris(adres)).filter((q) => q.d && !q.doShaga && !q.odin && !q.fon);
const figura = ([, n, s, t, adres], id) => { if (id === 'bukva') return { n, s, t, ramka: [0, 0, 60, 70], chasti: [] }; const chasti = melko(adres ? izRisunka(adres) : ZNAKI[id]); return { n, s, t, ...(KLASS[id] ? { tk: KLASS[id] } : {}), ramka: ramka(chasti), chasti }; };
const kazhdyy = (o, kak) => Object.fromEntries(Object.entries(o).map(([k, q]) => [k, kak(q, k)]));
/** dvoe — левая половина: место на листе считаем с отражением. */
const ukrashenie = (dvoe) => ({ szadi, speredi, ...q }) => { if (!szadi && !speredi) return q; const [a, b] = [szadi, speredi].map((v) => v && melko(v)); const [x, y, w, h] = ramka([...(a ?? []), ...(b ?? [])]); return { ...q, ...(a ? { szadi: a } : {}), ...(b ? { speredi: b } : {}), ramka: dvoe ? [x, y, -2 * x, h] : [x, y, w, h] }; };
export const dannye = () => ({
  shchity: SHCHITY, deleniya: DELENIYA, cveta: CVETA, lenty: LENTA,
  gruppy: kazhdyy(GRUPPY, ([n, vse]) => ({ n, idy: vse.map(([id]) => id) })),
  figury: Object.fromEntries(Object.values(GRUPPY).flatMap(([, vse]) => vse.map((q) => [q[0], figura(q, q[0])]))),
  nad: kazhdyy(NAD, ukrashenie(false)), vokrug: kazhdyy(VOKRUG, ukrashenie(true)),
  gotovye: GOTOVYE, devizy: DEVIZY,
});
