// Банк сюжетов для 3 класса: 12 тем по 12 разных сюжетов (144 шаблона с уникальными id).
import {
  ch,
  fmt,
  IMENA_ROD,
  kPeriod,
  pickTwo,
  ri,
  rodGl,
  skl,
  VSE_IMENA,
} from './zadkl-slova.js';

// Согласование сказуемого с числом: so(21, «остался», «осталось») → «остался».
const so = (n, odin, mnogo) => (n % 10 === 1 && n % 100 !== 11 ? odin : mnogo);

// Второе число не совпадает с первым: иначе задача про «столько же» решается без счёта.
const drugoe = (x, y) => (x === y ? x + 1 : x);
const s3 = (id, vid, ed, make) => ({ id, vid, ed, make });
const mk = (o) => ({ ...o, otvetPolnyy: kPeriod(o.otvetPolnyy) });

// 1. В … раз больше / меньше (12 сюжетов)
const V_RAZ = [
  s3('g3-v-raz-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 4, u === 1 ? 8 : 14);
    const k = ri(rng, 2, u === 1 ? 4 : 6);
    const ans = a * k;
    const f = ['книга', 'книги', 'книг'];
    return mk({
      uslovie: `В библиотеке на первой полке ${ch(a, f)}, а на второй – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} больше. Сколько книг на второй полке?`,
      kratkaya: [`1-я – ${a}`, `2-я – в ${k} р. больше`, '2-я – ?'],
      podskazka: '«В несколько раз больше» означает умножение.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – на второй полке.`],
      otvet: ans,
      otvetPolnyy: `На второй полке ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: ×${k}`],
    });
  }),
  s3('g3-v-raz-02', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 4, u === 1 ? 8 : 14);
    const a = ans * k;
    const f = ['куст', 'куста', 'кустов'];
    return mk({
      uslovie: `На первой грядке посадили ${ch(a, f)} малины, а на второй – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} меньше. Сколько кустов на второй грядке?`,
      kratkaya: [`1-я – ${a}`, `2-я – в ${k} р. меньше`, '2-я – ?'],
      podskazka: '«В несколько раз меньше» означает деление.',
      shagi: [`1) ${a} : ${k} = ${ans} (${skl(ans, f)}) – на второй грядке.`],
      otvet: ans,
      otvetPolnyy: `На второй грядке ${ch(ans, f)} малины`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: :${k}`],
    });
  }),
  s3('g3-v-raz-03', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 5, 13);
    const k = ri(rng, 2, 5);
    const ans = a * k;
    const f = ['пассажир', 'пассажира', 'пассажиров'];
    return mk({
      uslovie: `В маршрутке ехали ${ch(a, f)}, а в большом автобусе – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} больше. Сколько пассажиров в автобусе?`,
      kratkaya: [`Маршрутка – ${a}`, `Автобус – в ${k} р. больше`, 'Автобус – ?'],
      podskazka: 'Умножьте число людей в маршрутке на заданное число раз.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – в автобусе.`],
      otvet: ans,
      otvetPolnyy: `В автобусе ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Маршр.: ${a}`, `Авт.: ×${k}`],
    });
  }),
  s3('g3-v-raz-04', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 6);
    const ans = ri(rng, 3, 12);
    const a = ans * k;
    const f = ['деталь', 'детали', 'деталей'];
    return mk({
      uslovie: `В мастерской станок сделал ${ch(a, f)}, а ученик вручную – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} меньше. Сколько деталей сделал ученик?`,
      kratkaya: [`Станок – ${a}`, `Ученик – в ${k} р. меньше`, 'Ученик – ?'],
      podskazka: 'Разделите число деталей станка на нужное число раз.',
      shagi: [`1) ${a} : ${k} = ${ans} (${skl(ans, f)}) – сделал ученик.`],
      otvet: ans,
      otvetPolnyy: `Ученик сделал ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Станок: ${a}`, `Уч.: :${k}`],
    });
  }),
  s3('g3-v-raz-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, 15);
    const k = ri(rng, 2, 4);
    const ans = a * k;
    const f = ['дорожка', 'дорожки', 'дорожек'];
    return mk({
      uslovie: `Новичок проплыл в бассейне ${ch(a, ['дорожку', 'дорожки', 'дорожек'])}, а опытный пловец – в ${ch(k, ['раз', 'раза', 'раз'])} больше. Сколько дорожек проплыл опытный пловец?`,
      kratkaya: [`Новичок – ${a}`, `Опытный – в ${k} р. больше`, 'Опытный – ?'],
      podskazka: 'Умножьте результат новичка на число раз.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – опытный пловец.`],
      otvet: ans,
      otvetPolnyy: `Опытный пловец проплыл ${ch(ans, ['дорожку', 'дорожки', 'дорожек'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Новичок: ${a}`, `Опыт.: ×${k}`],
    });
  }),
  s3('g3-v-raz-06', 'pryamoy', '', (rng, u) => {
    const [n1, n2] = pickTwo(rng, VSE_IMENA);
    const a = ri(rng, 5, 12);
    const k = ri(rng, 2, 5);
    const ans = a * k;
    const f = ['фигурка', 'фигурки', 'фигурок'];
    return mk({
      uslovie: `В кружке ${n1} ${rodGl(n1, 'слепил', 'слепила')} ${ch(a, f)}, а ${n2} – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} больше. Сколько фигурок у ${IMENA_ROD[n2]}?`,
      kratkaya: [`${n1} – ${a}`, `${n2} – в ${k} р. больше`, `${n2} – ?`],
      podskazka: 'Выполните умножение.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – у ${IMENA_ROD[n2]}.`],
      otvet: ans,
      otvetPolnyy: `У ${IMENA_ROD[n2]} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${n1}: ${a}`, `×${k}`],
    });
  }),
  s3('g3-v-raz-07', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 5, 14);
    const a = ans * k;
    const f = ['километр', 'километра', 'километров'];
    return mk({
      uslovie: `Туристы проехали на автобусе ${ch(a, f)}, а пешком прошли в ${ch(k, ['раз', 'раза', 'раз'])} меньше. Сколько километров туристы прошли пешком?`,
      kratkaya: [`Автобус – ${a} км`, `Пешком – в ${k} р. меньше`, 'Пешком – ?'],
      podskazka: 'Разделите путь на автобусе на число раз.',
      shagi: [`1) ${a} : ${k} = ${ans} (км) – прошли пешком.`],
      otvet: ans,
      otvetPolnyy: `Пешком прошли ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Авт.: ${a} км`, `:${k}`],
    });
  }),
  s3('g3-v-raz-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 7, 16);
    const k = ri(rng, 2, 4);
    const ans = a * k;
    const f = ['посылка', 'посылки', 'посылок'];
    return mk({
      uslovie: `Утром на почте приняли ${ch(a, f)}, а днём – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} больше. Сколько посылок приняли днём?`,
      kratkaya: [`Утро – ${a}`, `День – в ${k} р. больше`, 'День – ?'],
      podskazka: 'Увеличьте утреннее количество в нужное число раз.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – днём.`],
      otvet: ans,
      otvetPolnyy: `Днём приняли ${ch(ans, ['посылку', 'посылки', 'посылок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Утро: ${a}`, `×${k}`],
    });
  }),
  s3('g3-v-raz-09', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 4);
    const ans = ri(rng, 4, 15);
    const a = ans * k;
    const f = ['плитка', 'плитки', 'плиток'];
    return mk({
      uslovie: `Для ремонта пола уложили ${ch(a, ['плитку', 'плитки', 'плиток'])}, а для стены на кухне – в ${ch(k, ['раз', 'раза', 'раз'])} меньше. Сколько плиток ушло на стену?`,
      kratkaya: [`Пол – ${a}`, `Стена – в ${k} р. меньше`, 'Стена – ?'],
      podskazka: 'Найдите частное двух чисел.',
      shagi: [`1) ${a} : ${k} = ${ans} (${skl(ans, f)}) – на стену.`],
      otvet: ans,
      otvetPolnyy: `На стену ушло ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Пол: ${a}`, `:${k}`],
    });
  }),
  s3('g3-v-raz-10', 'obratnaya', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 5, 13);
    const a = ans * k;
    const f = ['зритель', 'зрителя', 'зрителей'];
    return mk({
      uslovie: `В партере театра ${so(a, 'сидит', 'сидят')} ${ch(a, f)}. Это в ${ch(k, ['раз', 'раза', 'раз'])} больше, чем в ложе. Сколько зрителей в ложе?`,
      kratkaya: [`Партер – ${a} (в ${k} р. больше)`, 'Ложа – ?'],
      podskazka: 'В партере больше, значит в ложе во столько же раз меньше.',
      shagi: [`1) ${a} : ${k} = ${ans} (${skl(ans, f)}) – в ложе.`],
      otvet: ans,
      otvetPolnyy: `В ложе ${so(ans, 'сидит', 'сидят')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Партер: ${a}`, 'Ложа: ?'],
    });
  }),
  s3('g3-v-raz-11', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 6, 14);
    const k = ri(rng, 2, 4);
    const lish = ri(rng, 2, 5);
    const ans = a * k;
    const f = ['мяч', 'мяча', 'мячей'];
    return mk({
      uslovie: `В спортзале ${ch(a, f)} с песком, а обычных – в ${ch(k, ['раз', 'раза', 'раз'])} больше. Все мячи лежат на ${lish} полках. Сколько обычных мячей в спортзале?`,
      kratkaya: [`С песком – ${a}`, `Обычных – в ${k} раз${k < 5 ? 'а' : ''} больше`, 'Обычных – ?'],
      podskazka: 'Число полок для решения не нужно.',
      shagi: [`1) ${a} · ${k} = ${ans} (${skl(ans, f)}) – обычных.`],
      otvet: ans,
      otvetPolnyy: `Обычных мячей в спортзале ${ans}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`С песк.: ${a}`, `×${k}`],
    });
  }),
  s3('g3-v-raz-12', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 5, 12);
    const k = ri(rng, 2, 4);
    const b = a * k;
    const ans = a + b;
    const f = ['рыбка', 'рыбки', 'рыбок'];
    return mk({
      uslovie: `В одном аквариуме зоопарка ${ch(a, f)}, а в другом – в ${k} ${skl(k, ['раз', 'раза', 'раз'])} больше. Сколько рыбок в обоих аквариумах?`,
      kratkaya: [`1-й – ${a}`, `2-й – в ${k} р. больше`, 'Всего – ?'],
      podskazka: 'Сначала умножением найдите второй аквариум, затем сложите оба.',
      shagi: [
        `1) ${a} · ${k} = ${b} (${skl(b, f)}) – во втором аквариуме.`,
        `2) ${a} + ${b} = ${ans} (${skl(ans, f)}) – всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `В обоих аквариумах ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${a}`, `2-й: ${b}`],
    });
  }),
];

// 2. Кратное сравнение (12 сюжетов)
const KRATNOE = [
  s3('g3-kratnoe-01', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 4, 11);
    const k = ri(rng, 2, 7);
    const a = b * k;
    return mk({
      uslovie: `В библиотеке ${ch(a, ['сборник', 'сборника', 'сборников'])} сказок и ${ch(b, ['энциклопедия', 'энциклопедии', 'энциклопедий'])}. Во сколько раз больше сборников сказок, чем энциклопедий?`,
      kratkaya: [`Сказки – ${a}`, `Энциклопедии – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Чтобы узнать, во сколько раз одно число больше другого, разделите большее на меньшее.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько раз больше.`],
      otvet: k,
      otvetPolnyy: `Сборников сказок в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Сказки: ${a}`, `Энц.: ${b}`],
    });
  }),
  s3('g3-kratnoe-02', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 3, 9);
    const k = ri(rng, 2, 8);
    const a = b * k;
    return mk({
      uslovie: `С первой грядки собрали ${a} кг картофеля, а со второй – ${b} кг. Во сколько раз больше картофеля собрали с первой грядки?`,
      kratkaya: [`1-я – ${a} кг`, `2-я – ${b} кг`, 'Во ск. раз – ?'],
      podskazka: 'Разделите большую массу на меньшую.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – отношение.`],
      otvet: k,
      otvetPolnyy: `С первой грядки собрали в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a} кг`, `2-я: ${b} кг`],
    });
  }),
  s3('g3-kratnoe-03', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 4, 10);
    const k = ri(rng, 2, 6);
    const a = b * k;
    return mk({
      uslovie: `На стройке за день вывезли ${a} м³ земли грузовиком и ${b} м³ тачкой. Во сколько раз меньше вывезли тачкой?`,
      kratkaya: [`Грузовик – ${a}`, `Тачка – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Разделите большее число на меньшее.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько раз меньше вывезли тачкой.`],
      otvet: k,
      otvetPolnyy: `Тачкой вывезли в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Груз.: ${a}`, `Тачка: ${b}`],
    });
  }),
  s3('g3-kratnoe-04', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 5, 12);
    const k = ri(rng, 2, 6);
    const a = b * k;
    return mk({
      uslovie: `В театре на вечерний спектакль ${so(a, 'пришёл', 'пришли')} ${ch(a, ['зритель', 'зрителя', 'зрителей'])}, а на дневной – ${b}. Во сколько раз больше зрителей было вечером?`,
      kratkaya: [`Вечер – ${a}`, `День – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Чтобы сравнить во сколько раз, выполните деление.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько больше.`],
      otvet: k,
      otvetPolnyy: `Вечером зрителей в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Вечер: ${a}`, `День: ${b}`],
    });
  }),
  s3('g3-kratnoe-05', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 3, 10);
    const k = ri(rng, 3, 7);
    const a = b * k;
    return mk({
      uslovie: `В бассейне Петя проплыл ${a} м, а Миша – ${b} м. Во сколько раз длиннее дистанция у Пети?`,
      kratkaya: [`Петя – ${a} м`, `Миша – ${b} м`, 'Во ск. раз – ?'],
      podskazka: 'Разделите большую дистанцию на меньшую.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько раз.`],
      otvet: k,
      otvetPolnyy: `Дистанция Пети в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} длиннее`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Петя: ${a} м`, `Миша: ${b} м`],
    });
  }),
  s3('g3-kratnoe-06', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 4, 9);
    const k = ri(rng, 2, 7);
    const a = b * k;
    return mk({
      uslovie: `В спортзале ${ch(a, ['скакалка', 'скакалки', 'скакалок'])} и ${ch(b, ['обруч', 'обруча', 'обручей'])}. Во сколько раз меньше обручей, чем скакалок?`,
      kratkaya: [`Скакалки – ${a}`, `Обручи – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Найдите частное большего числа и меньшего.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – отношение.`],
      otvet: k,
      otvetPolnyy: `Обручей в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Скак.: ${a}`, `Обручи: ${b}`],
    });
  }),
  s3('g3-kratnoe-07', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 5, 11);
    const k = ri(rng, 2, 6);
    const a = b * k;
    return mk({
      uslovie: `На рыбалке поймали ${ch(a, ['мелкого карася', 'мелких карася', 'мелких карасей'])} и ${b} крупных. Во сколько раз больше поймали мелких карасей, чем крупных?`,
      kratkaya: [`Мелкие – ${a}`, `Крупные – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Разделите число мелких карасей на число крупных.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – кратность.`],
      otvet: k,
      otvetPolnyy: `Мелких карасей в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Мелк.: ${a}`, `Крупн.: ${b}`],
    });
  }),
  s3('g3-kratnoe-08', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 4, 10);
    const k = ri(rng, 2, 8);
    const a = b * k;
    return mk({
      uslovie: `На почте отправили ${ch(a, ['письмо', 'письма', 'писем'])} и ${ch(b, ['посылку', 'посылки', 'посылок'])}. Во сколько раз меньше отправили посылок, чем писем?`,
      kratkaya: [`Письма – ${a}`, `Посылки – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Поделите большее число на меньшее.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько раз.`],
      otvet: k,
      otvetPolnyy: `Посылок отправили в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Письма: ${a}`, `Посылки: ${b}`],
    });
  }),
  s3('g3-kratnoe-09', 'pryamoy', '', (rng, u) => {
    const b = ri(rng, 3, 9);
    const k = ri(rng, 2, 6);
    const a = b * k;
    return mk({
      uslovie: `В мастерской израсходовали ${ch(a, ['гвоздь', 'гвоздя', 'гвоздей'])} и ${ch(b, ['шуруп', 'шурупа', 'шурупов'])}. Во сколько раз больше ушло гвоздей, чем шурупов?`,
      kratkaya: [`Гвозди – ${a}`, `Шурупы – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Чтобы найти, во сколько раз больше, нужно делить.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – отношение.`],
      otvet: k,
      otvetPolnyy: `Гвоздей ушло в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Гвозди: ${a}`, `Шурупы: ${b}`],
    });
  }),
  s3('g3-kratnoe-10', 'lishnee', '', (rng, u) => {
    const b = ri(rng, 4, 9);
    const k = ri(rng, 2, 6);
    const a = b * k;
    const lish = ri(rng, 2, 4);
    return mk({
      uslovie: `В зоопарке за ${lish} дня тиграм дали ${a} кг корма, а лисам – ${b} кг. Во сколько раз больше корма дали тиграм?`,
      kratkaya: [`Тигры – ${a} кг`, `Лисы – ${b} кг`, 'Во ск. раз – ?'],
      podskazka: 'Количество дней не меняет отношение масс.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько больше.`],
      otvet: k,
      otvetPolnyy: `Тиграм дали в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше корма`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Тигры: ${a}`, `Лисы: ${b}`],
    });
  }),
  s3('g3-kratnoe-11', 'dvashaga', '', (rng, u) => {
    const b = ri(rng, 4, 9);
    const k = ri(rng, 2, 5);
    const p1 = ri(rng, 5, b * k - 3);
    const p2 = b * k - p1;
    const a = p1 + p2;
    return mk({
      uslovie: `Белых чашек на кухне ${p1}, синих – ${p2}, а кувшинов – ${b}. Во сколько раз больше чашек, чем кувшинов?`,
      kratkaya: [`Чашки – ${p1} + ${p2}`, `Кувшины – ${b}`, 'Во ск. раз – ?'],
      podskazka: 'Сначала сложите все чашки, затем разделите на число кувшинов.',
      shagi: [`1) ${p1} + ${p2} = ${a} (${skl(a, ['чашка', 'чашки', 'чашек'])}) – всего.`, `2) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – отношение.`],
      otvet: k,
      otvetPolnyy: `Чашек в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Чашки: ${a}`, `Кувш.: ${b}`],
    });
  }),
  s3('g3-kratnoe-12', 'sravn', '', (rng, u) => {
    const b = ri(rng, 4, 8);
    const k = ri(rng, 3, 6);
    const a = b * k;
    return mk({
      uslovie: `В походе на автобусе проехали ${a} км, а на лодке – ${b} км. Во сколько раз длиннее путь на автобусе, чем на лодке?`,
      kratkaya: [`Автобус – ${a} км`, `Лодка – ${b} км`, 'Во ск. раз – ?'],
      podskazka: 'Разделите больший путь на меньший.',
      shagi: [`1) ${a} : ${b} = ${k} (${skl(k, ['раз', 'раза', 'раз'])}) – во столько раз.`],
      otvet: k,
      otvetPolnyy: `Путь на автобусе в ${k}\u00a0${skl(k, ['раз', 'раза', 'раз'])} длиннее`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Авт.: ${a} км`, `Лодка: ${b} км`],
    });
  }),
];

// 3. Цена – количество – стоимость (12 сюжетов)
const CENA = [
  s3('g3-cena-01', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 55, u === 1 ? 75 : 95);
    const k = ri(rng, 3, u === 1 ? 5 : 8);
    const ans = c * k;
    return mk({
      uslovie: `Для кружка купили ${ch(k, ['одинаковый альбом', 'одинаковых альбома', 'одинаковых альбомов'])} по ${c} руб. Сколько стоит вся покупка?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k} альб.`, 'С – ?'],
      podskazka: 'Стоимость равна цене, умноженной на количество.',
      shagi: [`1) ${fmt(c)} · ${k} = ${fmt(ans)} (руб.) – стоимость покупки.`],
      otvet: ans,
      otvetPolnyy: `Вся покупка стоит ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-02', 'pryamoy', 'руб.', (rng, u) => {
    const k = ri(rng, 2, 4);
    const c = ri(rng, 150, 240);
    const s = c * k;
    return mk({
      uslovie: `За ${ch(k, ['одинаковый билет', 'одинаковых билета', 'одинаковых билетов'])} в театр заплатили ${fmt(s)} руб. Сколько стоит один билет?`,
      kratkaya: [`С = ${fmt(s)} руб.`, `К = ${k} бил.`, 'Ц – ?'],
      podskazka: 'Цена равна стоимости, разделённой на количество.',
      shagi: [`1) ${fmt(s)} : ${k} = ${c} (руб.) – цена одного билета.`],
      otvet: c,
      otvetPolnyy: `Один билет стоит ${c}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'doli',
      svgMetki: ['? руб.', `Всего: ${s}`],
      svgRazm: [k],
    });
  }),
  s3('g3-cena-03', 'pryamoy', '', (rng, u) => {
    const c = ri(rng, 15, 60);
    const k = ri(rng, 3, 9);
    const s = c * k;
    return mk({
      uslovie: `Открытка на почте стоит ${c} руб. Сколько открыток можно купить на ${fmt(s)} руб.?`,
      kratkaya: [`Ц = ${c} руб.`, `С = ${fmt(s)} руб.`, 'К – ?'],
      podskazka: 'Количество равно стоимости, разделённой на цену одной вещи.',
      shagi: [`1) ${fmt(s)} : ${c} = ${k} (${skl(k, ['открытка', 'открытки', 'открыток'])}) – можно купить.`],
      otvet: k,
      otvetPolnyy: `Можно купить ${ch(k, ['открытка', 'открытки', 'открыток'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${c} руб.`, `Всего: ${s}`],
      svgRazm: [Math.min(k, 8)],
    });
  }),
  s3('g3-cena-04', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 180, 320);
    const k = ri(rng, 2, 3);
    const ans = c * k;
    return mk({
      uslovie: `Мастер купил для ремонта ${ch(k, ['банку', 'банки', 'банок'])} лака по ${c} руб. Сколько рублей он заплатил?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k} шт.`, 'С – ?'],
      podskazka: 'Умножьте цену одной банки на их количество.',
      shagi: [`1) ${fmt(c)} · ${k} = ${fmt(ans)} (руб.) – заплатил мастер.`],
      otvet: ans,
      otvetPolnyy: `Мастер заплатил ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-05', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 120, 190);
    const k = ri(rng, 3, 5);
    const ans = c * k;
    return mk({
      uslovie: `Для спортзала купили ${ch(k, ['одинаковую скакалку', 'одинаковые скакалки', 'одинаковых скакалок'])} по ${c} руб. Сколько стоит вся покупка?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k}`, 'С – ?'],
      podskazka: 'Найдите произведение цены и количества.',
      shagi: [`1) ${c} · ${k} = ${fmt(ans)} (руб.) – общая стоимость.`],
      otvet: ans,
      otvetPolnyy: `Вся покупка стоит ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-06', 'pryamoy', 'руб.', (rng, u) => {
    const k = ri(rng, 3, 8);
    const c = ri(rng, 60, 120);
    const s = c * k;
    return mk({
      uslovie: `Для кухни купили ${ch(k, ['пакет', 'пакета', 'пакетов'])} крупы и отдали ${fmt(s)} руб. Сколько стоит один пакет крупы?`,
      kratkaya: [`К = ${k}`, `С = ${fmt(s)} руб.`, 'Ц – ?'],
      podskazka: 'Разделите сумму на количество пакетов.',
      shagi: [`1) ${fmt(s)} : ${k} = ${c} (руб.) – стоит один пакет.`],
      otvet: c,
      otvetPolnyy: `Один пакет крупы стоит ${c}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'doli',
      svgMetki: ['? руб.', `Всего: ${s}`],
      svgRazm: [k],
    });
  }),
  s3('g3-cena-07', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 180, 320);
    const k = ri(rng, 2, 3);
    const ans = c * k;
    return mk({
      uslovie: `Для школьной библиотеки купили ${ch(k, ['одинаковый словарь', 'одинаковых словаря', 'одинаковых словарей'])} по ${c} руб. Сколько рублей потратили?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k}`, 'С – ?'],
      podskazka: 'Умножьте цену словаря на число словарей.',
      shagi: [`1) ${c} · ${k} = ${fmt(ans)} (руб.) – потратили.`],
      otvet: ans,
      otvetPolnyy: `На словари потратили ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-08', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 24, 65);
    const k = ri(rng, 3, 6);
    const ans = c * k;
    return mk({
      uslovie: `Игорь купил для рыбалки ${ch(k, ['поплавок', 'поплавка', 'поплавков'])} по ${c} руб. Сколько стоила покупка?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k}`, 'С – ?'],
      podskazka: 'С = Ц · К.',
      shagi: [`1) ${c} · ${k} = ${fmt(ans)} (руб.) – стоимость.`],
      otvet: ans,
      otvetPolnyy: `Покупка стоила ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-09', 'pryamoy', 'руб.', (rng, u) => {
    const c = ri(rng, 16, 48);
    const k = ri(rng, 4, 8);
    const ans = c * k;
    return mk({
      uslovie: `Для аптечки купили ${ch(k, ['бинт', 'бинта', 'бинтов'])} по ${c} руб. Сколько стоят все бинты?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k}`, 'С – ?'],
      podskazka: 'Умножьте цену одного бинта на их количество.',
      shagi: [`1) ${c} · ${k} = ${fmt(ans)} (руб.) – стоимость бинтов.`],
      otvet: ans,
      otvetPolnyy: `Все бинты стоят ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-10', 'dvashaga', 'руб.', (rng, u) => {
    const c1 = ri(rng, 18, 45);
    const k1 = ri(rng, 2, 4);
    const c2 = ri(rng, 25, 60);
    const k2 = ri(rng, 2, 3);
    const ans = c1 * k1 + c2 * k2;
    return mk({
      uslovie: `Катя купила ${k1} тетради по ${c1} руб. и ${k2} ручки по ${c2} руб. Сколько стоит вся покупка?`,
      kratkaya: [`${k1} × ${c1} руб.`, `${k2} × ${c2} руб.`, 'Всего – ?'],
      podskazka: 'Сначала найдите стоимость каждого вида покупок, потом сложите.',
      shagi: [
        `1) ${c1} · ${k1} = ${c1 * k1} (руб.) – тетради.`,
        `2) ${c2} · ${k2} = ${c2 * k2} (руб.) – ручки.`,
        `3) ${c1 * k1} + ${c2 * k2} = ${fmt(ans)} (руб.) – вся покупка.`,
      ],
      otvet: ans,
      otvetPolnyy: `Вся покупка стоит ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Тетр.: ${c1 * k1}`, `Руч.: ${c2 * k2}`],
    });
  }),
  s3('g3-cena-11', 'lishnee', 'руб.', (rng, u) => {
    const c = ri(rng, 25, 70);
    const k = ri(rng, 2, 5);
    const lish = ri(rng, 5, 9) * 100;
    const ans = c * k;
    return mk({
      uslovie: `У Оли было ${lish} руб. В зоопарке она купила ${ch(k, ['пакет', 'пакета', 'пакетов'])} корма для птиц по ${c} руб. Сколько рублей Оля заплатила за корм?`,
      kratkaya: [`Ц = ${c} руб.`, `К = ${k}`, 'С – ?'],
      podskazka: 'Сумма, которая была с собой, не нужна для ответа о стоимости.',
      shagi: [`1) ${c} · ${k} = ${fmt(ans)} (руб.) – заплатила Оля.`],
      otvet: ans,
      otvetPolnyy: `Оля заплатила за корм ${fmt(ans)}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${c} руб.`, `× ${k}`],
    });
  }),
  s3('g3-cena-12', 'sravn', 'руб.', (rng, u) => {
    const c1 = ri(rng, 90, 180);
    const k1 = ri(rng, 2, 4);
    const c2 = ri(rng, 40, 55);
    const k2 = ri(rng, 2, 3);
    const s1 = c1 * k1;
    const s2 = c2 * k2 === s1 ? (c2 + 5) * k2 : c2 * k2;
    const c3 = s2 / k2;
    const ans = Math.abs(s1 - s2);
    return mk({
      uslovie: `Для похода купили ${ch(k1, ['фонарик', 'фонарика', 'фонариков'])} по ${c1} руб. и ${ch(k2, ['свисток', 'свистка', 'свистков'])} по ${c3} руб. На сколько рублей отличается стоимость фонариков и свистков?`,
      kratkaya: [`Фонарики: ${k1} × ${c1}`, `Свистки: ${k2} × ${c3}`, 'Разница – ?'],
      podskazka: 'Вычислите обе стоимости и вычтите меньшую из большей.',
      shagi: [`1) ${c1} · ${k1} = ${s1} (руб.) – фонарики.`, `2) ${c3} · ${k2} = ${s2} (руб.) – свистки.`, `3) ${Math.max(s1, s2)} − ${Math.min(s1, s2)} = ${ans} (руб.) – разница.`],
      otvet: ans,
      otvetPolnyy: `Покупки отличаются на ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${s1}`, `2-я: ${s2}`],
    });
  }),
];

// 4. Приведение к единице (12 сюжетов)
const EDINICA = [
  s3('g3-edinica-01', 'dvashaga', '', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const one = ri(rng, 4, 12);
    const n2 = drugoe(ri(rng, 5, 9), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    const f = ['карандаш', 'карандаша', 'карандашей'];
    return mk({
      uslovie: `В ${n1} одинаковых коробках ${ch(tot1, f)}. Сколько карандашей в ${n2} таких же коробках?`,
      kratkaya: [`${n1} кор. – ${tot1}`, `${n2} кор. – ?`],
      podskazka: 'Сначала узнайте, сколько в одной коробке, затем умножьте на новое число коробок.',
      shagi: [
        `1) ${tot1} : ${n1} = ${one} (${skl(one, f)}) – в одной коробке.`,
        `2) ${one} · ${n2} = ${ans} (${skl(ans, f)}) – в ${n2} коробках.`,
      ],
      otvet: ans,
      otvetPolnyy: `В ${n2} коробках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`${one} в 1 кор.`, `Всего ${n1}: ${tot1}`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-02', 'dvashaga', 'л', (rng, u) => {
    const n1 = ri(rng, 3, 6);
    const one = ri(rng, 3, 9);
    const n2 = drugoe(ri(rng, 4, 8), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `В ${n1} одинаковых банках ${tot1} л сока. Сколько литров сока в ${n2} таких же банках?`,
      kratkaya: [`${n1} бан. – ${tot1} л`, `${n2} бан. – ?`],
      podskazka: 'Найдите объём одной банки делением, затем умножьте.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (л) – в одной банке.`, `2) ${one} · ${n2} = ${ans} (л) – в ${n2} банках.`],
      otvet: ans,
      otvetPolnyy: `В ${n2} банках ${ans}\u00a0л сока`,
      ed: 'л',
      svgTip: 'doli',
      svgMetki: [`${one} л в 1`, `${tot1} л`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-03', 'dvashaga', 'руб.', (rng, u) => {
    const n1 = ri(rng, 2, 5);
    const one = ri(rng, 18, 45);
    const n2 = drugoe(ri(rng, 4, 8), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `За ${ch(n1, ['одинаковый конверт', 'одинаковых конверта', 'одинаковых конвертов'])} на почте заплатили ${tot1} руб. Сколько стоят ${ch(n2, ['такой же конверт', 'таких же конверта', 'таких же конвертов'])}?`,
      kratkaya: [`${n1} конв. – ${tot1} руб.`, `${n2} конв. – ?`],
      podskazka: 'Узнайте цену одного конверта, затем умножьте на новое количество.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (руб.) – один конверт.`, `2) ${one} · ${n2} = ${ans} (руб.) – ${ch(n2, ['конверт', 'конверта', 'конвертов'])}.`],
      otvet: ans,
      otvetPolnyy: `${ch(n2, ['конверт', 'конверта', 'конвертов'])} стоят ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`1 шт.: ${one} руб.`, `× ${n2}`],
    });
  }),
  s3('g3-edinica-04', 'dvashaga', 'кг', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const one = ri(rng, 5, 14);
    const n2 = drugoe(ri(rng, 6, 9), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `В ${n1} одинаковых мешках ${tot1} кг картофеля. Сколько килограммов картофеля в ${n2} таких же мешках?`,
      kratkaya: [`${n1} меш. – ${tot1} кг`, `${n2} меш. – ?`],
      podskazka: 'Сначала найдите массу одного мешка.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (кг) – в одном мешке.`, `2) ${one} · ${n2} = ${ans} (кг) – в ${n2} мешках.`],
      otvet: ans,
      otvetPolnyy: `В ${n2} мешках ${ans}\u00a0кг картофеля`,
      ed: 'кг',
      svgTip: 'doli',
      svgMetki: [`${one} кг в 1`, `${tot1} кг`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-05', 'dvashaga', 'м', (rng, u) => {
    const n1 = ri(rng, 3, 6);
    const one = ri(rng, 2, 5);
    const n2 = drugoe(ri(rng, 5, 9), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `На ${ch(n1, ['одинаковую занавеску', 'одинаковые занавески', 'одинаковых занавесок'])} для театра ушло ${tot1} м ткани. Сколько метров ткани нужно на ${n2} таких же занавесок?`,
      kratkaya: [`${n1} шт. – ${tot1} м`, `${n2} шт. – ?`],
      podskazka: 'Найдите расход ткани на одну занавеску, затем умножьте.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (м) – на одну занавеску.`, `2) ${one} · ${n2} = ${ans} (м) – на ${n2} занавесок.`],
      otvet: ans,
      otvetPolnyy: `На ${n2} занавесок нужно ${ans}\u00a0м ткани`,
      ed: 'м',
      svgTip: 'doli',
      svgMetki: [`${one} м`, `${tot1} м`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-06', 'dvashaga', '', (rng, u) => {
    const n1 = ri(rng, 2, 5);
    const one = ri(rng, 6, 15);
    const n2 = drugoe(ri(rng, 4, 8), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    const f = ['кирпич', 'кирпича', 'кирпичей'];
    return mk({
      uslovie: `На стройке в ${n1} одинаковых стопках ${ch(tot1, f)}. Сколько кирпичей в ${n2} таких же стопках?`,
      kratkaya: [`${n1} стоп. – ${tot1}`, `${n2} стоп. – ?`],
      podskazka: 'Вычислите количество в одной стопке делением.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (${skl(one, f)}) – в одной стопке.`, `2) ${one} · ${n2} = ${ans} (${skl(ans, f)}) – в ${n2} стопках.`],
      otvet: ans,
      otvetPolnyy: `В ${n2} стопках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`${one}`, `${tot1}`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-07', 'dvashaga', 'мин', (rng, u) => {
    const n1 = ri(rng, 2, 5);
    const one = ri(rng, 4, 12);
    const n2 = drugoe(ri(rng, 4, 8), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `Автобус проезжает ${ch(n1, ['одинаковый перегон', 'одинаковых перегона', 'одинаковых перегонов'])} за ${tot1} мин. За сколько минут он проедет ${ch(n2, ['такой же перегон', 'таких же перегона', 'таких же перегонов'])}?`,
      kratkaya: [`${n1} перег. – ${tot1} мин`, `${n2} перег. – ?`],
      podskazka: 'Сначала найдите время одного перегона.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (мин) – один перегон.`, `2) ${one} · ${n2} = ${ans} (мин) – ${ch(n2, ['перегон', 'перегона', 'перегонов'])}.`],
      otvet: ans,
      otvetPolnyy: `${ch(n2, ['перегон', 'перегона', 'перегонов'])} автобус проедет за ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'doli',
      svgMetki: [`${one} мин`, `${tot1} мин`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-08', 'dvashaga', 'стр.', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const one = ri(rng, 8, 18);
    const n2 = drugoe(ri(rng, 4, 7), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `За ${ch(n1, ['день', 'дня', 'дней'])} Катя прочитала ${ch(tot1, ['страницу', 'страницы', 'страниц'])} книги, каждый день поровну. Сколько страниц она прочитает за ${ch(n2, ['день', 'дня', 'дней'])}, если будет читать так же?`,
      kratkaya: [`За ${n1} дн. – ${tot1} стр.`, `За ${n2} дн. – ?`],
      podskazka: 'Сначала узнайте, сколько страниц Катя читает за один день.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (стр.) – за 1 день.`, `2) ${one} · ${n2} = ${ans} (стр.) – за ${ch(n2, ['день', 'дня', 'дней'])}.`],
      otvet: ans,
      otvetPolnyy: `За ${ch(n2, ['день', 'дня', 'дней'])} Катя прочитает ${ans}\u00a0стр.`,
      ed: 'стр.',
      svgTip: 'doli',
      svgMetki: [`${one} стр.`, `${tot1} стр.`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-09', 'dvashaga', 'г', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const one = ri(rng, 25, 80);
    const n2 = drugoe(ri(rng, 4, 7), n1);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `В ${n1} одинаковых пачках ${tot1} г чая. Сколько граммов чая в ${n2} таких же пачках?`,
      kratkaya: [`${n1} пач. – ${tot1} г`, `${n2} пач. – ?`],
      podskazka: 'Узнайте массу одной пачки делением.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (г) – в одной пачке.`, `2) ${one} · ${n2} = ${ans} (г) – в ${n2} пачках.`],
      otvet: ans,
      otvetPolnyy: `В ${n2} пачках ${ans}\u00a0г чая`,
      ed: 'г',
      svgTip: 'doli',
      svgMetki: [`${one} г`, `${tot1} г`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-10', 'obratnaya', '', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const one = ri(rng, 4, 9);
    const k = ri(rng, 4, 8);
    const tot1 = n1 * one;
    const tot2 = k * one;
    return mk({
      uslovie: `В ${n1} одинаковых пакетах ${ch(tot1, ['луковица', 'луковицы', 'луковиц'])}. Сколько нужно таких же пакетов для ${ch(tot2, ['луковицы', 'луковиц', 'луковиц'])}?`,
      kratkaya: [`${n1} пак. – ${tot1} лук.`, `? пак. – ${tot2} лук.`],
      podskazka: 'Сначала узнайте, сколько луковиц в 1 пакете, потом разделите новое число на эту норму.',
      shagi: [
        `1) ${tot1} : ${n1} = ${one} (${skl(one, ['луковица', 'луковицы', 'луковиц'])}) – в одном пакете.`,
        `2) ${tot2} : ${one} = ${k} (${skl(k, ['пакет', 'пакета', 'пакетов'])}) – потребуется.`,
      ],
      otvet: k,
      otvetPolnyy: `Нужно ${ch(k, ['пакет', 'пакета', 'пакетов'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`${one} в 1 пак.`, `Всего: ${tot2}`],
      svgRazm: [n1],
    });
  }),
  s3('g3-edinica-11', 'lishnee', 'дет.', (rng, u) => {
    const n1 = ri(rng, 2, 5);
    const one = ri(rng, 6, 15);
    const n2 = drugoe(ri(rng, 4, 8), n1);
    const lish = ri(rng, 3, 7);
    const tot1 = n1 * one;
    const ans = n2 * one;
    return mk({
      uslovie: `В мастерской на ${lish} станках за ${n1} ч выточили ${ch(tot1, ['деталь', 'детали', 'деталей'])}. Сколько деталей выточат за ${n2} ч, если будут работать так же?`,
      kratkaya: [`${n1} ч – ${tot1} дет.`, `${n2} ч – ?`],
      podskazka: 'Число станков для решения не нужно.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (${skl(one, ['деталь', 'детали', 'деталей'])}) – за 1 ч.`, `2) ${one} · ${n2} = ${ans} (${skl(ans, ['деталь', 'детали', 'деталей'])}) – за ${n2} ч.`],
      otvet: ans,
      otvetPolnyy: `За ${n2} ч выточат ${ch(ans, ['деталь', 'детали', 'деталей'])}`,
      ed: 'дет.',
      svgTip: 'otrezki',
      svgMetki: [`1 ч: ${one} дет.`, `× ${n2} ч`],
    });
  }),
  s3('g3-edinica-12', 'dvashaga', 'руб.', (rng, u) => {
    const n1 = ri(rng, 2, 4);
    const one = ri(rng, 25, 45);
    const tot1 = n1 * one;
    const n2 = drugoe(ri(rng, 4, 7), n1);
    const ans = (n1 + n2) * one;
    return mk({
      uslovie: `За ${ch(n1, ['пирожок', 'пирожка', 'пирожков'])} в буфете заплатили ${tot1} руб. Сколько стоят ${ch(n1 + n2, ['такой же пирожок', 'таких же пирожка', 'таких же пирожков'])}?`,
      kratkaya: [`${n1} пир. – ${tot1} руб.`, `${n1 + n2} пир. – ?`],
      podskazka: 'Узнайте цену одного пирожка, затем умножьте на новое количество.',
      shagi: [`1) ${tot1} : ${n1} = ${one} (руб.) – один пирожок.`, `2) ${one} · ${n1 + n2} = ${ans} (руб.) – ${ch(n1 + n2, ['пирожок', 'пирожка', 'пирожков'])}.`],
      otvet: ans,
      otvetPolnyy: `${ch(n1 + n2, ['пирожок', 'пирожка', 'пирожков'])} стоят ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`1 пир.: ${one}`, `× ${n1 + n2}`],
    });
  }),
];

// 5. Площадь и периметр (12 сюжетов)
const PLOSHCHAD3 = [
  s3('g3-ploshchad3-01', 'pryamoy', 'см²', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 15 : 18);
    const b = ri(rng, 7, a - 1);
    const ans = a * b;
    return mk({
      uslovie: `Длина фотографии ${a} см, а ширина ${b} см. Найдите площадь фотографии.`,
      kratkaya: [`a = ${a} см`, `b = ${b} см`, 'S – ?'],
      podskazka: 'Площадь прямоугольника равна произведению длины и ширины.',
      shagi: [`1) ${a} · ${b} = ${ans} (см²) – площадь фотографии.`],
      otvet: ans,
      otvetPolnyy: `Площадь фотографии равна ${ans}\u00a0см²`,
      ed: 'см²',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${b} см`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-02', 'pryamoy', 'м²', (rng, u) => {
    const a = ri(rng, 6, 16);
    const b = ri(rng, 3, a - 1);
    const ans = a * b;
    return mk({
      uslovie: `Длина прямоугольной грядки ${a} м, а ширина ${b} м. Найдите её площадь.`,
      kratkaya: [`a = ${a} м`, `b = ${b} м`, 'S – ?'],
      podskazka: 'Умножьте длину на ширину.',
      shagi: [`1) ${a} · ${b} = ${ans} (м²) – площадь грядки.`],
      otvet: ans,
      otvetPolnyy: `Площадь грядки равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-03', 'pryamoy', 'см²', (rng, u) => {
    const a = ri(rng, 4, 12);
    const ans = a * a;
    return mk({
      uslovie: `Сторона квадратной плитки ${a} см. Какова её площадь?`,
      kratkaya: [`Квадрат, a = ${a} см`, 'S – ?'],
      podskazka: 'Умножьте сторону квадрата саму на себя.',
      shagi: [`1) ${a} · ${a} = ${ans} (см²) – площадь плитки.`],
      otvet: ans,
      otvetPolnyy: `Площадь плитки равна ${ans}\u00a0см²`,
      ed: 'см²',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${a} см`],
      svgRazm: [a, a],
    });
  }),
  s3('g3-ploshchad3-04', 'pryamoy', 'м²', (rng, u) => {
    const a = ri(rng, 12, 22);
    const b = ri(rng, 8, 11);
    const ans = a * b;
    return mk({
      uslovie: `Спортивная площадка имеет длину ${a} м и ширину ${b} м. Найдите её площадь.`,
      kratkaya: [`a = ${a} м`, `b = ${b} м`, 'S – ?'],
      podskazka: 'S = a · b.',
      shagi: [`1) ${a} · ${b} = ${ans} (м²) – площадь площадки.`],
      otvet: ans,
      otvetPolnyy: `Площадь площадки равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-05', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 5, 14);
    const b = ri(rng, 3, a - 1);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Длина стенда ${a} дм, а ширина ${b} дм. Найдите его периметр.`,
      kratkaya: [`a = ${a} дм`, `b = ${b} дм`, 'P – ?'],
      podskazka: 'Сложите длину и ширину, затем умножьте на 2.',
      shagi: [`1) (${a} + ${b}) · 2 = ${ans} (дм) – периметр стенда.`],
      otvet: ans,
      otvetPolnyy: `Периметр стенда равен ${ans}\u00a0дм`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a} дм`, `${b} дм`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-06', 'obratnaya', 'м', (rng, u) => {
    const a = ri(rng, 4, 6);
    const b = ri(rng, 2, 3);
    const s = a * b;
    return mk({
      uslovie: `Площадь пола на кухне ${s} м², а длина кухни ${a} м. Найдите ширину кухни.`,
      kratkaya: [`S = ${s} м²`, `a = ${a} м`, 'b – ?'],
      podskazka: 'Чтобы найти сторону прямоугольника, разделите площадь на известную сторону.',
      shagi: [`1) ${s} : ${a} = ${b} (м) – ширина кухни.`],
      otvet: b,
      otvetPolnyy: `Ширина кухни равна ${b}\u00a0м`,
      ed: 'м',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, '? м'],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-07', 'pryamoy', 'м²', (rng, u) => {
    const a = ri(rng, 10, 20);
    const b = ri(rng, 5, 12);
    const ans = a * b;
    return mk({
      uslovie: `Сцена в театре имеет длину ${a} м и ширину ${b} м. Найдите площадь сцены.`,
      kratkaya: [`a = ${a} м`, `b = ${b} м`, 'S – ?'],
      podskazka: 'Умножьте длину сцены на ширину.',
      shagi: [`1) ${a} · ${b} = ${ans} (м²) – площадь сцены.`],
      otvet: ans,
      otvetPolnyy: `Площадь сцены равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-08', 'pryamoy', 'м²', (rng, u) => {
    const a = ri(rng, 12, 25);
    const b = ri(rng, 6, 15);
    const ans = a * b;
    return mk({
      uslovie: `Прямоугольный вольер в зоопарке имеет размеры ${a} м на ${b} м. Найдите его площадь.`,
      kratkaya: [`a = ${a} м`, `b = ${b} м`, 'S – ?'],
      podskazka: 'Перемножьте длину и ширину вольера.',
      shagi: [`1) ${a} · ${b} = ${ans} (м²) – площадь вольера.`],
      otvet: ans,
      otvetPolnyy: `Площадь вольера равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-09', 'pryamoy', 'м²', (rng, u) => {
    const a = ri(rng, 6, 15);
    const ans = a * a;
    return mk({
      uslovie: `Сторона квадратной детской площадки равна ${a} м. Найдите её площадь.`,
      kratkaya: [`Квадрат, a = ${a} м`, 'S – ?'],
      podskazka: 'Площадь квадрата равна произведению двух его равных сторон.',
      shagi: [`1) ${a} · ${a} = ${ans} (м²) – площадь.`],
      otvet: ans,
      otvetPolnyy: `Площадь площадки равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${a} м`],
      svgRazm: [a, a],
    });
  }),
  s3('g3-ploshchad3-10', 'dvashaga', 'м²', (rng, u) => {
    const a = ri(rng, 8, 16);
    const d = ri(rng, 2, 5);
    const b = a - d;
    const ans = a * b;
    return mk({
      uslovie: `Длина прямоугольного бассейна ${a} м, а ширина на ${d} м меньше. Найдите площадь бассейна.`,
      kratkaya: [`a = ${a} м`, `b – на ${d} м меньше`, 'S – ?'],
      podskazka: 'Сначала вычислите ширину вычитанием, потом умножьте её на длину.',
      shagi: [`1) ${a} − ${d} = ${b} (м) – ширина.`, `2) ${a} · ${b} = ${ans} (м²) – площадь.`],
      otvet: ans,
      otvetPolnyy: `Площадь бассейна равна ${ans}\u00a0м²`,
      ed: 'м²',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-11', 'sravn', 'см²', (rng, u) => {
    const a = ri(rng, 6, 12);
    const b = ri(rng, 4, 9);
    const k = ri(rng, 3, 7);
    const s1 = a * b;
    const st = k * k === s1 ? k + 1 : k;
    const s2 = st * st;
    const ans = Math.abs(s1 - s2);
    return mk({
      uslovie: `Прямоугольная открытка имеет стороны ${a} см и ${b} см, а квадратная – сторону ${st} см. На сколько квадратных сантиметров отличаются площади этих открыток?`,
      kratkaya: [`1-я: ${a}×${b}`, `2-я: ${k}×${k}`, 'Разница S – ?'],
      podskazka: 'Вычислите обе площади и вычтите меньшую из большей.',
      shagi: [`1) ${a} · ${b} = ${s1} (см²) – площадь прямоугольной открытки.`, `2) ${st} · ${st} = ${s2} (см²) – площадь квадратной открытки.`, `3) ${Math.max(s1, s2)} − ${Math.min(s1, s2)} = ${ans} (см²) – разница.`],
      otvet: ans,
      otvetPolnyy: `Площади отличаются на ${ans}\u00a0см²`,
      ed: 'см²',
      svgTip: 'pryam',
      svgMetki: [`${a}×${b}`, `${k}×${k}`],
      svgRazm: [a, b],
    });
  }),
  s3('g3-ploshchad3-12', 'obratnaya', 'см', (rng, u) => {
    const b = ri(rng, 4, 9);
    const a = ri(rng, 6, 14);
    const s = a * b;
    return mk({
      uslovie: `Площадь прямоугольной таблички ${s} см², а её ширина ${b} см. Найдите периметр этой таблички.`,
      kratkaya: [`S = ${s} см²`, `b = ${b} см`, 'P – ?'],
      podskazka: 'Сначала найдите длину делением площади на ширину, затем вычислите периметр.',
      shagi: [`1) ${s} : ${b} = ${a} (см) – длина.`, `2) (${a} + ${b}) · 2 = ${(a + b) * 2} (см) – периметр.`],
      otvet: (a + b) * 2,
      otvetPolnyy: `Периметр таблички равен ${(a + b) * 2}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: ['? см', `${b} см`],
      svgRazm: [a, b],
    });
  }),
];

// 6. Доли числа (12 сюжетов)
const DOLI3 = [
  s3('g3-doli3-01', 'pryamoy', 'км', (rng, u) => {
    const d = ri(rng, 2, 6);
    const ans = ri(rng, 4, 15);
    const tot = d * ans;
    return mk({
      uslovie: `В походе туристы прошли 1/${d} маршрута длиной ${tot} км. Сколько километров они прошли?`,
      kratkaya: [`Весь путь – ${tot} км`, `Прошли – 1/${d} пути`, 'Сколько км – ?'],
      podskazka: 'Чтобы найти долю числа, разделите число на знаменатель.',
      shagi: [`1) ${tot} : ${d} = ${ans} (км) – 1/${d} маршрута.`],
      otvet: ans,
      otvetPolnyy: `Туристы прошли ${ans}\u00a0км`,
      ed: 'км',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `Всего: ${tot} км`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-02', 'pryamoy', 'стр.', (rng, u) => {
    const d = ri(rng, 2, 5);
    const ans = ri(rng, 8, 24);
    const tot = d * ans;
    return mk({
      uslovie: `В книге из библиотеки ${tot} стр. Коля прочитал 1/${d} всей книги. Сколько страниц прочитал Коля?`,
      kratkaya: [`Всего – ${tot} стр.`, `Прочитал – 1/${d}`, 'Страниц – ?'],
      podskazka: 'Разделите общее число страниц на число долей.',
      shagi: [`1) ${tot} : ${d} = ${ans} (стр.) – прочитал Коля.`],
      otvet: ans,
      otvetPolnyy: `Коля прочитал ${ans}\u00a0стр.`,
      ed: 'стр.',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} стр.`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-03', 'pryamoy', 'м', (rng, u) => {
    const d = ri(rng, 2, 6);
    const ans = ri(rng, 3, 12);
    const tot = d * ans;
    return mk({
      uslovie: `От мотка провода длиной ${tot} м в мастерской отрезали 1/${d}. Сколько метров отрезали?`,
      kratkaya: [`Длина – ${tot} м`, `Отрезали – 1/${d}`, 'Отрезали – ?'],
      podskazka: 'Делите всю длину на знаменатель дроби.',
      shagi: [`1) ${tot} : ${d} = ${ans} (м) – отрезали.`],
      otvet: ans,
      otvetPolnyy: `Отрезали ${ans}\u00a0м провода`,
      ed: 'м',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} м`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-04', 'pryamoy', 'мин', (rng, u) => {
    const divs = [2, 3, 4, 5, 6];
    const d = divs[Math.floor(rng() * divs.length)];
    const ans = 60 / d;
    return mk({
      uslovie: `Сколько минут составляет 1/${d} часа?`,
      kratkaya: ['1 ч = 60 мин', `Найти 1/${d} ч`],
      podskazka: 'Переведите час в минуты (60 мин) и разделите на знаменатель.',
      shagi: [`1) 60 : ${d} = ${ans} (мин) – 1/${d} часа.`],
      otvet: ans,
      otvetPolnyy: `1/${d} часа составляет ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, '60 мин'],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-05', 'pryamoy', 'кг', (rng, u) => {
    const d = ri(rng, 2, 5);
    const ans = ri(rng, 5, 16);
    const tot = d * ans;
    return mk({
      uslovie: `В огороде собрали ${tot} кг моркови. На кухню отправили 1/${d} урожая. Сколько килограммов моркови отправили на кухню?`,
      kratkaya: [`Урожай – ${tot} кг`, `На кухню – 1/${d}`, 'Сколько кг – ?'],
      podskazka: 'Разделите весь урожай на число равных частей.',
      shagi: [`1) ${tot} : ${d} = ${ans} (кг) – на кухню.`],
      otvet: ans,
      otvetPolnyy: `На кухню отправили ${ans}\u00a0кг моркови`,
      ed: 'кг',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} кг`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-06', 'pryamoy', 'руб.', (rng, u) => {
    const d = ri(rng, 2, 5);
    const ans = ri(rng, 120, 190);
    const tot = d * ans;
    return mk({
      uslovie: `У Лены в копилке было ${fmt(tot)} руб. Она потратила 1/${d} этих денег на книгу. Сколько стоила книга?`,
      kratkaya: [`Было – ${tot} руб.`, `Книга – 1/${d}`, 'Цена – ?'],
      podskazka: 'Найдите одну долю от всей суммы делением.',
      shagi: [`1) ${tot} : ${d} = ${ans} (руб.) – стоила книга.`],
      otvet: ans,
      otvetPolnyy: `Книга стоила ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} руб.`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-07', 'pryamoy', 'см', (rng, u) => {
    const d = ri(rng, 2, 5);
    const ans = ri(rng, 10, 30);
    const tot = d * ans;
    return mk({
      uslovie: `От ленты длиной ${tot} см отрезали 1/${d} для поделки в кружке. Сколько сантиметров ленты отрезали?`,
      kratkaya: [`Лента – ${tot} см`, `Отрезали – 1/${d}`, 'Сколько см – ?'],
      podskazka: 'Разделите длину ленты на знаменатель.',
      shagi: [`1) ${tot} : ${d} = ${ans} (см) – отрезали.`],
      otvet: ans,
      otvetPolnyy: `Отрезали ${ans}\u00a0см ленты`,
      ed: 'см',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} см`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-08', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 2, 6);
    const ans = ri(rng, 4, 12);
    const tot = d * ans;
    const f = ['пассажир', 'пассажира', 'пассажиров'];
    return mk({
      uslovie: `В автобусе ${so(tot, 'ехал', 'ехали')} ${ch(tot, f)}. На первой остановке вышла 1/${d} всех пассажиров. Сколько пассажиров вышло?`,
      kratkaya: [`Всего – ${tot}`, `Вышли – 1/${d}`, 'Вышли – ?'],
      podskazka: 'Разделите общее число пассажиров на знаменатель.',
      shagi: [`1) ${tot} : ${d} = ${ans} (${skl(ans, f)}) – вышли.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Вышел', 'Вышло')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot}`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-09', 'pryamoy', 'л', (rng, u) => {
    const d = ri(rng, 2, 5);
    const ans = ri(rng, 6, 20);
    const tot = d * ans;
    return mk({
      uslovie: `В баке было ${tot} л воды. На ремонт потратили 1/${d} этой воды. Сколько литров потратили?`,
      kratkaya: [`Было – ${tot} л`, `Потратили – 1/${d}`, 'Сколько л – ?'],
      podskazka: 'Найдите долю от числа делением.',
      shagi: [`1) ${tot} : ${d} = ${ans} (л) – потратили.`],
      otvet: ans,
      otvetPolnyy: `Потратили ${ans}\u00a0л воды`,
      ed: 'л',
      svgTip: 'doli',
      svgMetki: [`1/${d}`, `${tot} л`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-10', 'obratnaya', 'м', (rng, u) => {
    const d = ri(rng, 2, 6);
    const part = ri(rng, 5, 18);
    const ans = part * d;
    return mk({
      uslovie: `В бассейне Света проплыла 1/${d} всей дистанции, и это составило ${part} м. Какова вся дистанция?`,
      kratkaya: [`1/${d} = ${part} м`, 'Вся дистанция – ?'],
      podskazka: 'Чтобы найти целое по его доле, умножьте часть на знаменатель.',
      shagi: [`1) ${part} · ${d} = ${ans} (м) – вся дистанция.`],
      otvet: ans,
      otvetPolnyy: `Вся дистанция равна ${ans}\u00a0м`,
      ed: 'м',
      svgTip: 'doli',
      svgMetki: [`${part} м`, 'Всего: ?'],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-11', 'dvashaga', 'кг', (rng, u) => {
    const d = ri(rng, 3, 5);
    const part = ri(rng, 4, 12);
    const tot = d * part;
    const ost = tot - part;
    return mk({
      uslovie: `На стройке было ${tot} кг цемента. Израсходовали 1/${d} всего цемента. Сколько килограммов цемента осталось?`,
      kratkaya: [`Было – ${tot} кг`, `Расход – 1/${d}`, 'Осталось – ?'],
      podskazka: 'Сначала найдите израсходованную долю, потом вычтите её из всего запаса.',
      shagi: [`1) ${tot} : ${d} = ${part} (кг) – израсходовали.`, `2) ${tot} − ${part} = ${ost} (кг) – осталось.`],
      otvet: ost,
      otvetPolnyy: `Осталось ${ost}\u00a0кг цемента`,
      ed: 'кг',
      svgTip: 'doli',
      svgMetki: [`1/${d} = ${part}`, `Ост.: ?`],
      svgRazm: [d],
    });
  }),
  s3('g3-doli3-12', 'sravn', 'см', (rng, u) => {
    const tot = [60, 80, 100, 120][Math.floor(rng() * 4)];
    const d1 = 2;
    const d2 = [4, 5][Math.floor(rng() * 2)];
    const a = tot / d1;
    const b = tot / d2;
    return mk({
      uslovie: `Есть два куска ткани по ${tot} см. От первого отрезали 1/${d1}, а от второго – 1/${d2}. На сколько сантиметров первый отрезанный кусок длиннее второго?`,
      kratkaya: [`1-й: 1/${d1} от ${tot}`, `2-й: 1/${d2} от ${tot}`, 'Разница – ?'],
      podskazka: 'Найдите обе доли и вычтите меньшую из большей.',
      shagi: [`1) ${tot} : ${d1} = ${a} (см) – отрезали от первого куска.`, `2) ${tot} : ${d2} = ${b} (см) – отрезали от второго куска.`, `3) ${a} − ${b} = ${a - b} (см) – разница.`],
      otvet: a - b,
      otvetPolnyy: `Первый отрезанный кусок длиннее на ${a - b}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${a}`, `2-й: ${b}`],
    });
  }),
];

// 7. Масса (г и кг) (12 сюжетов)
const MASSA3 = [
  s3('g3-massa3-01', 'pryamoy', 'г', (rng, u) => {
    const kg = ri(rng, 1, 5);
    const g = ri(rng, 100, 850);
    const ans = kg * 1000 + g;
    return mk({
      uslovie: `Пакет муки на кухне весит ${kg} кг ${g} г. Выразите эту массу в граммах.`,
      kratkaya: [`Масса – ${kg} кг ${g} г`, 'В граммах – ?'],
      podskazka: 'В 1 кг содержится 1 000 г.',
      shagi: [`1) ${kg} · 1\u00a0000 = ${fmt(kg * 1000)} (г).`, `2) ${fmt(kg * 1000)} + ${g} = ${fmt(ans)} (г).`],
      otvet: ans,
      otvetPolnyy: `Масса пакета равна ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${kg} кг`, `${g} г`],
    });
  }),
  s3('g3-massa3-02', 'pryamoy', 'г', (rng, u) => {
    const kg = ri(rng, 2, 6);
    const g = ri(rng, 50, 750);
    const ans = kg * 1000 + g;
    return mk({
      uslovie: `Посылка на почте весит ${kg} кг ${g} г. Сколько это граммов?`,
      kratkaya: [`${kg} кг ${g} г`, 'В граммы – ?'],
      podskazka: 'Умножьте килограммы на 1 000 и прибавьте граммы.',
      shagi: [`1) ${kg} · 1\u00a0000 + ${g} = ${fmt(ans)} (г).`],
      otvet: ans,
      otvetPolnyy: `Посылка весит ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${kg} кг`, `${g} г`],
    });
  }),
  s3('g3-massa3-03', 'pryamoy', 'г', (rng, u) => {
    const a = ri(rng, 250, 650);
    const b = ri(rng, 180, 550);
    const ans = a + b;
    return mk({
      uslovie: `Для похода взяли пакет крупы массой ${a} г и банку орехов массой ${b} г. Какова их общая масса в граммах?`,
      kratkaya: [`Крупа – ${a} г`, `Орехи – ${b} г`, 'Всего – ?'],
      podskazka: 'Обе массы уже в граммах – просто сложите.',
      shagi: [`1) ${a} + ${b} = ${fmt(ans)} (г) – общая масса.`],
      otvet: ans,
      otvetPolnyy: `Общая масса равна ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${a} г`, `${b} г`],
    });
  }),
  s3('g3-massa3-04', 'pryamoy', 'г', (rng, u) => {
    const a = ri(rng, 200, 750);
    const ans = 1000 - a;
    return mk({
      uslovie: `В коробке было 1 кг гвоздей. В мастерской использовали ${a} г. Сколько граммов гвоздей осталось?`,
      kratkaya: ['Было – 1 кг = 1 000 г', `Ушло – ${a} г`, 'Осталось – ?'],
      podskazka: 'Переведите 1 кг в граммы (1 000 г) и вычтите расход.',
      shagi: [`1) 1\u00a0000 − ${a} = ${ans} (г) – осталось.`],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0г гвоздей`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: ['1 000 г', `Ушло: ${a}`],
    });
  }),
  s3('g3-massa3-05', 'pryamoy', 'кг', (rng, u) => {
    const a = ri(rng, 4, 15);
    const b = ri(rng, 3, 12);
    const ans = a + b;
    return mk({
      uslovie: `На рыбалке в первом садке ${a} кг рыбы, а во втором – ${b} кг. Сколько килограммов рыбы всего?`,
      kratkaya: [`1-й – ${a} кг`, `2-й – ${b} кг`, 'Всего – ?'],
      podskazka: 'Сложите массы из обоих садков.',
      shagi: [`1) ${a} + ${b} = ${ans} (кг) – всего рыбы.`],
      otvet: ans,
      otvetPolnyy: `Всего ${ans}\u00a0кг рыбы`,
      ed: 'кг',
      svgTip: 'otrezki',
      svgMetki: [`${a} кг`, `${b} кг`],
    });
  }),
  s3('g3-massa3-06', 'pryamoy', 'г', (rng, u) => {
    const k = ri(rng, 3, 6);
    const m = ri(rng, 150, 350);
    const ans = k * m;
    return mk({
      uslovie: `В аптеку привезли ${ch(k, ['пачку', 'пачки', 'пачек'])} ваты по ${m} г каждая. Найдите общую массу всех пачек в граммах.`,
      kratkaya: [`Пачек – ${k}`, `Одна – ${m} г`, 'Всего – ?'],
      podskazka: 'Умножьте массу одной пачки на число пачек.',
      shagi: [`1) ${m} · ${k} = ${fmt(ans)} (г) – масса всех пачек.`],
      otvet: ans,
      otvetPolnyy: `Масса всех пачек ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${m} г`, `× ${k}`],
    });
  }),
  s3('g3-massa3-07', 'pryamoy', 'г', (rng, u) => {
    const k = ri(rng, 2, 5);
    const one = ri(rng, 120, 400);
    const tot = k * one;
    return mk({
      uslovie: `Для зверей в зоопарке приготовили ${ch(k, ['одинаковую порцию', 'одинаковые порции', 'одинаковых порций'])} корма общей массой ${fmt(tot)} г. Сколько граммов корма в одной порции?`,
      kratkaya: [`Порций – ${k}`, `Всего – ${fmt(tot)} г`, 'Одна – ?'],
      podskazka: 'Разделите общую массу на число порций.',
      shagi: [`1) ${fmt(tot)} : ${k} = ${one} (г) – одна порция.`],
      otvet: one,
      otvetPolnyy: `В одной порции ${one}\u00a0г`,
      ed: 'г',
      svgTip: 'doli',
      svgMetki: ['? г', `${tot} г`],
      svgRazm: [k],
    });
  }),
  s3('g3-massa3-08', 'pryamoy', 'г', (rng, u) => {
    const kg = ri(rng, 1, 3);
    const g = ri(rng, 200, 700);
    const ans = kg * 1000 - g;
    return mk({
      uslovie: `Из пакета сахара массой ${kg} кг на кухне отсыпали ${g} г. Сколько граммов сахара осталось?`,
      kratkaya: [`Было – ${kg} кг`, `Отсыпали – ${g} г`, 'Осталось – ?'],
      podskazka: 'Переведите килограммы в граммы и вычтите отсыпанное.',
      shagi: [`1) ${kg} · 1\u00a0000 = ${fmt(kg * 1000)} (г).`, `2) ${fmt(kg * 1000)} − ${g} = ${fmt(ans)} (г).`],
      otvet: ans,
      otvetPolnyy: `Осталось ${fmt(ans)}\u00a0г сахара`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${kg * 1000} г`, `−${g} г`],
    });
  }),
  s3('g3-massa3-09', 'pryamoy', 'кг', (rng, u) => {
    const a = ri(rng, 8, 24);
    const b = ri(rng, 4, a - 2);
    const ans = a - b;
    return mk({
      uslovie: `С первой грядки собрали ${a} кг тыквы, со второй – на ${b} кг меньше. Сколько килограммов собрали со второй грядки?`,
      kratkaya: [`1-я – ${a} кг`, `2-я – на ${b} кг меньше`, '2-я – ?'],
      podskazka: 'Вычтите разницу из массы с первой грядки.',
      shagi: [`1) ${a} − ${b} = ${ans} (кг) – со второй грядки.`],
      otvet: ans,
      otvetPolnyy: `Со второй грядки собрали ${ans}\u00a0кг`,
      ed: 'кг',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `−${b}`],
    });
  }),
  s3('g3-massa3-10', 'sravn', 'г', (rng, u) => {
    const a = ri(rng, 1, 2);
    const g1 = ri(rng, 200, 600);
    const g2 = ri(rng, 500, 950);
    const m1 = a * 1000 + g1;
    const ans = m1 - g2;
    return mk({
      uslovie: `Книга весит ${a} кг ${g1} г, а тетрадь – ${g2} г. На сколько граммов книга тяжелее тетради?`,
      kratkaya: [`Книга – ${a} кг ${g1} г`, `Тетрадь – ${g2} г`, 'Разница – ?'],
      podskazka: 'Переведите массу книги в граммы, потом вычтите массу тетради.',
      shagi: [`1) ${a} · 1\u00a0000 + ${g1} = ${fmt(m1)} (г).`, `2) ${fmt(m1)} − ${g2} = ${fmt(ans)} (г) – разница.`],
      otvet: ans,
      otvetPolnyy: `Книга тяжелее на ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${m1} г`, `${g2} г`],
    });
  }),
  s3('g3-massa3-11', 'dvashaga', 'г', (rng, u) => {
    const a = ri(rng, 300, 600);
    const b = ri(rng, 200, 450);
    const tot = 2000;
    const ans = tot - a - b;
    return mk({
      uslovie: `Из пакета в 2 кг муки для пирога взяли ${a} г, а для блинов – ${b} г. Сколько граммов муки осталось?`,
      kratkaya: ['Было – 2 кг = 2 000 г', `Взяли – ${a} и ${b} г`, 'Осталось – ?'],
      podskazka: 'Сначала сложите расход, потом вычтите из 2 000 г.',
      shagi: [`1) ${a} + ${b} = ${a + b} (г) – взяли.`, `2) 2\u00a0000 − ${a + b} = ${fmt(ans)} (г) – осталось.`],
      otvet: ans,
      otvetPolnyy: `Осталось ${fmt(ans)}\u00a0г муки`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: ['2 000 г', `Взяли: ${a + b}`],
    });
  }),
  s3('g3-massa3-12', 'lishnee', 'г', (rng, u) => {
    const kg = ri(rng, 2, 4);
    const g = ri(rng, 150, 500);
    const lish = ri(rng, 12, 19) * 50;
    const ans = kg * 1000 + g;
    return mk({
      uslovie: `Ведро краски для ремонта стоит ${lish} руб. Масса краски в нём – ${kg} кг ${g} г. Выразите массу краски в граммах.`,
      kratkaya: [`Масса – ${kg} кг ${g} г`, 'В граммах – ?'],
      podskazka: 'Цена краски для перевода массы не нужна.',
      shagi: [`1) ${kg} · 1\u00a0000 + ${g} = ${fmt(ans)} (г).`],
      otvet: ans,
      otvetPolnyy: `Масса краски ${fmt(ans)}\u00a0г`,
      ed: 'г',
      svgTip: 'otrezki',
      svgMetki: [`${kg} кг`, `${g} г`],
    });
  }),
];

// 8. Деление с остатком (12 сюжетов)
const OSTATOK3 = [
  s3('g3-ostatok3-01', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 3, 7);
    const q = ri(rng, 3, 9);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В библиотеке ${ch(tot, ['книгу', 'книги', 'книг'])} раскладывают в коробки, по ${ch(d, ['книге', 'книги', 'книг'])} в каждую. Сколько полных коробок получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d} в коробке`, 'Полных – ?'],
      podskazka: 'Разделите с остатком. В ответ запишите только неполное частное.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных коробок и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${q} ${skl(q, ['полная коробка', 'полные коробки', 'полных коробок'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `Всего: ${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-02', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 4, 8);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `На кухне ${ch(tot, ['сливу', 'сливы', 'слив'])} раскладывают в пакеты, по ${ch(d, ['сливе', 'сливы', 'слив'])} в каждый. Сколько полных пакетов получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d} в пакете`, 'Полных – ?'],
      podskazka: 'Найдите, сколько раз делитель целиком помещается в делимом.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных пакетов и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полный пакет', 'полных пакета', 'полных пакетов'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-03', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 3, 6);
    const q = ri(rng, 4, 9);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В мастерской ${ch(tot, ['гайку', 'гайки', 'гаек'])} раскладывают в ячейки, по ${ch(d, ['гайке', 'гайки', 'гаек'])} в каждую. Сколько полных ячеек получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных ячеек – ?'],
      podskazka: 'Выполните деление с остатком; остаток должен быть меньше делителя.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных ячеек и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная ячейка', 'полные ячейки', 'полных ячеек'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-04', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 4, 7);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `На почте ${ch(tot, ['открытку', 'открытки', 'открыток'])} раскладывают в конверты, по ${ch(d, ['открытке', 'открытки', 'открыток'])} в каждый. Сколько полных конвертов получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Запишите только целое число полных конвертов.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных конвертов и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полный конверт', 'полных конверта', 'полных конвертов'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-05', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 3, 6);
    const q = ri(rng, 3, 9);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В поход ${so(tot, 'пошёл', 'пошли')} ${ch(tot, ['турист', 'туриста', 'туристов'])}. Их делят на группы по ${ch(d, ['человеку', 'человека', 'человек'])}. Сколько полных групп получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных групп – ?'],
      podskazka: 'Разделите число туристов на размер группы и возьмите целую часть.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных групп и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная группа', 'полные группы', 'полных групп'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-06', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 4, 8);
    const q = ri(rng, 3, 7);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В спортзале ${ch(tot, ['теннисный мяч', 'теннисных мяча', 'теннисных мячей'])} кладут в коробки, по ${ch(d, ['мячу', 'мяча', 'мячей'])} в каждую. Сколько полных коробок получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных коробок – ?'],
      podskazka: 'Деление с остатком: неполное частное и есть ответ.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных коробок и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная коробка', 'полные коробки', 'полных коробок'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-07', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 3, 7);
    const q = ri(rng, 4, 9);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `С грядки собрали ${ch(tot, ['редиску', 'редиски', 'редисок'])} и вяжут их в пучки по ${ch(d, ['штуке', 'штуки', 'штук'])}. Сколько полных пучков получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Найдите ближайшее меньшее число, которое делится без остатка.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных пучков и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полный пучок', 'полных пучка', 'полных пучков'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-08', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 4, 8);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В театре ${ch(tot, ['маску', 'маски', 'масок'])} раскладывают в коробки, по ${ch(d, ['маске', 'маски', 'масок'])} в каждую. Сколько полных коробок получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Вычислите неполное частное.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных коробок и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная коробка', 'полные коробки', 'полных коробок'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-09', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 3, 6);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `Рыбаки поймали ${ch(tot, ['окуня', 'окуня', 'окуней'])} и раскладывают их на тарелки, по ${ch(d, ['рыбе', 'рыбы', 'рыб'])} на каждую. Сколько полных тарелок получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Поделите с остатком и укажите целое число полных тарелок.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных тарелок и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная тарелка', 'полные тарелки', 'полных тарелок'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-10', 'obratnaya', '', (rng, u) => {
    const d = ri(rng, 4, 7);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `В кружке кисточки разложили в коробки. Получилось ${ch(q, ['полная коробка', 'полные коробки', 'полных коробок'])} по ${ch(d, ['кисточке', 'кисточки', 'кисточек'])}, а в остатке – ${ch(r, ['кисточка', 'кисточки', 'кисточек'])}. Сколько всего кисточек было?`,
      kratkaya: [`${q} кор. по ${d}`, `Ост. – ${r}`, 'Всего – ?'],
      podskazka: 'Обратная задача: умножьте частное на делитель и прибавьте остаток.',
      shagi: [`1) ${d} · ${q} = ${d * q} (${skl(d * q, ['кисточка', 'кисточки', 'кисточек'])}) – в коробках.`, `2) ${d * q} + ${r} = ${tot} (${skl(tot, ['кисточка', 'кисточки', 'кисточек'])}) – всего.`],
      otvet: tot,
      otvetPolnyy: `Всего ${so(tot, 'была', 'было')} ${ch(tot, ['кисточка', 'кисточки', 'кисточек'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`В кор.: ${d * q}`, `+ ${r} ост.`],
    });
  }),
  s3('g3-ostatok3-11', 'lishnee', '', (rng, u) => {
    const d = ri(rng, 4, 7);
    const q = ri(rng, 3, 8);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    const lish = ri(rng, 2, 5);
    return mk({
      uslovie: `На стройке ${ch(tot, ['саморез', 'самореза', 'саморезов'])} нужно разложить в пакеты, по ${ch(d, ['штуке', 'штуки', 'штук'])} в каждый. Этим заняты ${lish} рабочих. Сколько полных пакетов получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Число рабочих не влияет на количество пакетов.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных пакетов и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полный пакет', 'полных пакета', 'полных пакетов'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
  s3('g3-ostatok3-12', 'pryamoy', '', (rng, u) => {
    const d = ri(rng, 5, 9);
    const q = ri(rng, 3, 7);
    const r = ri(rng, 1, d - 1);
    const tot = d * q + r;
    return mk({
      uslovie: `Нужно разложить ${ch(tot, ['пластырь', 'пластыря', 'пластырей'])} в упаковки, по ${ch(d, ['штуке', 'штуки', 'штук'])} в каждую. Сколько полных упаковок получится?`,
      kratkaya: [`Всего – ${tot}`, `По ${d}`, 'Полных – ?'],
      podskazka: 'Разделите общее число на число в одной упаковке.',
      shagi: [`1) ${tot} : ${d} = ${q} (ост. ${r}) – число полных упаковок и остаток.`],
      otvet: q,
      otvetPolnyy: `Получится ${ch(q, ['полная упаковка', 'полные упаковки', 'полных упаковок'])}, ост. ${r}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${d}`, `${tot}`],
      svgRazm: [Math.min(q, 8)],
    });
  }),
];

// 9. Составные в 2–3 действия (12 сюжетов)
const SOSTAVNYE3 = [
  s3('g3-sostavnye3-01', 'dvashaga', '', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const k1 = ri(rng, 6, 12);
    const d = ri(rng, 5, 18);
    const ans = n1 * k1 + d;
    return mk({
      uslovie: `В библиотеку привезли ${ch(n1, ['пачку', 'пачки', 'пачек'])} книг, по ${ch(k1, ['книге', 'книги', 'книг'])} в каждой, и ещё ${ch(d, ['книгу', 'книги', 'книг'])} отдельно. Сколько всего книг привезли?`,
      kratkaya: [`${n1} пач. по ${k1}`, `Отдельно – ${d}`, 'Всего – ?'],
      podskazka: 'Умножением найдите книги в пачках, затем прибавьте отдельные.',
      shagi: [`1) ${k1} · ${n1} = ${n1 * k1} (${skl(n1 * k1, ['книга', 'книги', 'книг'])}) – в пачках.`, `2) ${n1 * k1} + ${d} = ${ans} (${skl(ans, ['книга', 'книги', 'книг'])}) – всего.`],
      otvet: ans,
      otvetPolnyy: `Всего привезли ${ch(ans, ['книгу', 'книги', 'книг'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Пачки: ${n1 * k1}`, `+ ${d}`],
    });
  }),
  s3('g3-sostavnye3-02', 'dvashaga', '', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const k1 = ri(rng, 5, 10);
    const n2 = ri(rng, 2, 4);
    const k2 = ri(rng, 4, 9);
    const ans = n1 * k1 + n2 * k2;
    return mk({
      uslovie: `На клумбе посадили ${ch(n1, ['ряд', 'ряда', 'рядов'])} тюльпанов по ${ch(k1, ['луковице', 'луковицы', 'луковиц'])} и ${ch(n2, ['ряд', 'ряда', 'рядов'])} нарциссов по ${ch(k2, ['луковице', 'луковицы', 'луковиц'])}. Сколько всего луковиц посадили?`,
      kratkaya: [`Тюльпаны: ${n1}×${k1}`, `Нарциссы: ${n2}×${k2}`, 'Всего – ?'],
      podskazka: 'Найдите оба произведения, затем сложите их.',
      shagi: [`1) ${k1} · ${n1} = ${n1 * k1} (${skl(n1 * k1, ['луковица', 'луковицы', 'луковиц'])}) – тюльпанов.`, `2) ${k2} · ${n2} = ${n2 * k2} (${skl(n2 * k2, ['луковица', 'луковицы', 'луковиц'])}) – нарциссов.`, `3) ${n1 * k1} + ${n2 * k2} = ${ans} (${skl(ans, ['луковица', 'луковицы', 'луковиц'])}) – всего.`],
      otvet: ans,
      otvetPolnyy: `Всего посадили ${ch(ans, ['луковицу', 'луковицы', 'луковиц'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Тюльп.: ${n1 * k1}`, `Нарц.: ${n2 * k2}`],
    });
  }),
  s3('g3-sostavnye3-03', 'dvashaga', '', (rng, u) => {
    const tot = ri(rng, 60, 110);
    const n = ri(rng, 3, 5);
    const k = ri(rng, 6, 12);
    const ans = tot - n * k;
    return mk({
      uslovie: `В мастерскую привезли ${ch(tot, ['шуруп', 'шурупа', 'шурупов'])}. Затем ${ch(n, ['мастер', 'мастера', 'мастеров'])} взяли по ${ch(k, ['шурупу', 'шурупа', 'шурупов'])} каждый. Сколько шурупов осталось?`,
      kratkaya: [`Привезли – ${tot}`, `Мастеров – ${n}, каждый взял ${k}`, 'Осталось – ?'],
      podskazka: 'Сначала найдите, сколько шурупов взяли все мастера.',
      shagi: [`1) ${k} · ${n} = ${n * k} (${skl(n * k, ['шуруп', 'шурупа', 'шурупов'])}) – взяли мастера.`, `2) ${tot} − ${n * k} = ${ans} (${skl(ans, ['шуруп', 'шурупа', 'шурупов'])}) – осталось.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Остался', 'Осталось')} ${ch(ans, ['шуруп', 'шурупа', 'шурупов'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${tot}`, `Ушло: ${n * k}`],
    });
  }),
  s3('g3-sostavnye3-04', 'dvashaga', 'руб.', (rng, u) => {
    const c1 = ri(rng, 20, 45);
    const k1 = ri(rng, 2, 4);
    const tot = 200;
    const ans = tot - c1 * k1;
    return mk({
      uslovie: `В театре Лена купила ${k1} программки по ${c1} руб. и заплатила 200 руб. Какую сдачу ей дадут?`,
      kratkaya: ['Было – 200 руб.', `Покупка – ${k1}×${c1}`, 'Сдача – ?'],
      podskazka: 'Сначала посчитайте стоимость программок, затем вычтите из 200 руб.',
      shagi: [`1) ${c1} · ${k1} = ${c1 * k1} (руб.) – покупка.`, `2) 200 − ${c1 * k1} = ${ans} (руб.) – сдача.`],
      otvet: ans,
      otvetPolnyy: `Лене дадут ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['200 руб.', `Покупка: ${c1 * k1}`],
    });
  }),
  s3('g3-sostavnye3-05', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 18, 36);
    const b = ri(rng, 12, 24);
    const k = ri(rng, 2, 4);
    const one = a + b;
    const ans = Math.floor(one / k) * k; // guarantee divisible
    const x1 = ans - b;
    const res = ans / k;
    return mk({
      uslovie: `В кружке сделали флажки: красных – ${x1}, синих – ${b}. Все флажки разложили поровну в ${ch(k, ['коробку', 'коробки', 'коробок'])}. Сколько флажков в одной коробке?`,
      kratkaya: [`Флажки – ${x1} + ${b}`, `Коробок – ${k}`, 'В одной – ?'],
      podskazka: 'Сначала сложите все флажки, потом разделите на число коробок.',
      shagi: [`1) ${x1} + ${b} = ${ans} (${skl(ans, ['флажок', 'флажка', 'флажков'])}) – всего.`, `2) ${ans} : ${k} = ${res} (${skl(res, ['флажок', 'флажка', 'флажков'])}) – в одной коробке.`],
      otvet: res,
      otvetPolnyy: `В одной коробке ${ch(res, ['флажок', 'флажка', 'флажков'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${ans}`],
      svgRazm: [k],
    });
  }),
  s3('g3-sostavnye3-06', 'dvashaga', 'кг', (rng, u) => {
    const n1 = ri(rng, 2, 4);
    const m1 = ri(rng, 6, 12);
    const n2 = ri(rng, 3, 5);
    const m2 = ri(rng, 4, 9);
    const ans = n1 * m1 + n2 * m2;
    return mk({
      uslovie: `В зоопарк привезли ${ch(n1, ['ящик', 'ящика', 'ящиков'])} яблок по ${m1} кг и ${ch(n2, ['ящик', 'ящика', 'ящиков'])} моркови по ${m2} кг. Какова общая масса яблок и моркови?`,
      kratkaya: [`Яблоки: ${n1}×${m1}`, `Морковь: ${n2}×${m2}`, 'Всего – ?'],
      podskazka: 'Найдите массу яблок и массу моркови отдельно, затем сложите.',
      shagi: [
        `1) ${m1} · ${n1} = ${n1 * m1} (кг) – яблок.`,
        `2) ${m2} · ${n2} = ${n2 * m2} (кг) – моркови.`,
        `3) ${n1 * m1} + ${n2 * m2} = ${ans} (кг) – всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `Общая масса ${ans}\u00a0кг`,
      ed: 'кг',
      svgTip: 'otrezki',
      svgMetki: [`Ябл.: ${n1 * m1}`, `Морк.: ${n2 * m2}`],
    });
  }),
  s3('g3-sostavnye3-07', 'dvashaga', '', (rng, u) => {
    const k = ri(rng, 2, 4);
    const r = ri(rng, 4, 8);
    const a = k * r;
    const add = ri(rng, 5, 14);
    const ans = r + add;
    return mk({
      uslovie: `В первом автобусе ${so(a, 'ехал', 'ехали')} ${ch(a, ['пассажир', 'пассажира', 'пассажиров'])}, а во втором – в ${ch(k, ['раз', 'раза', 'раз'])} меньше. На остановке во второй автобус ${so(add, 'вошёл', 'вошли')} ещё ${ch(add, ['человек', 'человека', 'человек'])}. Сколько пассажиров стало во втором автобусе?`,
      kratkaya: [`В первом – ${a}`, `Во втором – в ${k} раз${k < 5 ? 'а' : ''} меньше`, `Вошли ещё ${add}`, 'Стало во втором – ?'],
      podskazka: 'Сначала найдите, сколько пассажиров было во втором автобусе.',
      shagi: [`1) ${a} : ${k} = ${r} (${skl(r, ['пассажир', 'пассажира', 'пассажиров'])}) – было во втором автобусе.`, `2) ${r} + ${add} = ${ans} (${skl(ans, ['пассажир', 'пассажира', 'пассажиров'])}) – стало во втором автобусе.`],
      otvet: ans,
      otvetPolnyy: `Во втором автобусе ${so(ans, 'стал', 'стало')} ${ch(ans, ['пассажир', 'пассажира', 'пассажиров'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Во 2-м: ${r}`, `+ ${add}`],
    });
  }),
  s3('g3-sostavnye3-08', 'dvashaga', 'м', (rng, u) => {
    const n1 = ri(rng, 3, 5);
    const l1 = ri(rng, 4, 9);
    const n2 = ri(rng, 2, 4);
    const l2 = ri(rng, 3, 7);
    const ans = n1 * l1 + n2 * l2;
    return mk({
      uslovie: `Для ремонта купили ${ch(n1, ['моток', 'мотка', 'мотков'])} шнура по ${l1} м и ${ch(n2, ['моток', 'мотка', 'мотков'])} ленты по ${l2} м. Сколько всего метров купили?`,
      kratkaya: [`Шнур: ${n1}×${l1}`, `Лента: ${n2}×${l2}`, 'Всего – ?'],
      podskazka: 'Вычислите длину шнура и длину ленты, потом сложите.',
      shagi: [
        `1) ${l1} · ${n1} = ${n1 * l1} (м) – шнур.`,
        `2) ${l2} · ${n2} = ${n2 * l2} (м) – лента.`,
        `3) ${n1 * l1} + ${n2 * l2} = ${ans} (м) – всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `Всего купили ${ans}\u00a0м`,
      ed: 'м',
      svgTip: 'otrezki',
      svgMetki: [`Шнур: ${n1 * l1}`, `Лента: ${n2 * l2}`],
    });
  }),
  s3('g3-sostavnye3-09', 'dvashaga', '', (rng, u) => {
    const n1 = ri(rng, 2, 5);
    const p1 = ri(rng, 10, 18);
    const d = ri(rng, 6, 15);
    const ans = n1 * p1 - d;
    return mk({
      uslovie: `На почту привезли ${ch(n1, ['пачку', 'пачки', 'пачек'])} газет, по ${ch(p1, ['газете', 'газеты', 'газет'])} в каждой. До полудня разнесли ${ch(d, ['газету', 'газеты', 'газет'])}. Сколько газет осталось на почте?`,
      kratkaya: [`Привезли – ${n1}×${p1}`, `Разнесли – ${d}`, 'Осталось – ?'],
      podskazka: 'Сначала умножением узнайте все газеты, затем вычтите разнесённые.',
      shagi: [`1) ${p1} · ${n1} = ${n1 * p1} (${skl(n1 * p1, ['газета', 'газеты', 'газет'])}) – привезли.`, `2) ${n1 * p1} − ${d} = ${ans} (${skl(ans, ['газета', 'газеты', 'газет'])}) – осталось.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Осталась', 'Осталось')} ${ch(ans, ['газета', 'газеты', 'газет'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${n1 * p1}`, `− ${d}`],
    });
  }),
  s3('g3-sostavnye3-10', 'sravn', 'руб.', (rng, u) => {
    const c1 = ri(rng, 40, 55);
    const k1 = ri(rng, 2, 4);
    const c2 = ri(rng, 20, 25);
    const k2 = ri(rng, 2, 3);
    const s1 = c1 * k1;
    const s2 = c2 * k2;
    const ans = Math.abs(s1 - s2);
    return mk({
      uslovie: `Для стройки купили ${ch(k1, ['кисть', 'кисти', 'кистей'])} по ${c1} руб. и ${ch(k2, ['валик', 'валика', 'валиков'])} по ${c2} руб. На сколько рублей отличается стоимость кистей и валиков?`,
      kratkaya: [`Кисти: ${k1}×${c1}`, `Валики: ${k2}×${c2}`, 'Разница – ?'],
      podskazka: 'Сначала посчитайте стоимость каждой группы, затем вычтите меньшую сумму из большей.',
      shagi: [
        `1) ${c1} · ${k1} = ${s1} (руб.) – кисти.`,
        `2) ${c2} · ${k2} = ${s2} (руб.) – валики.`,
        `3) ${Math.max(s1, s2)} − ${Math.min(s1, s2)} = ${ans} (руб.) – разница.`,
      ],
      otvet: ans,
      otvetPolnyy: `Покупки отличаются на ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${s1} руб.`, `${s2} руб.`],
    });
  }),
  s3('g3-sostavnye3-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 4, 8);
    const b = ri(rng, 3, 6);
    const k = ri(rng, 2, 3);
    const ans = (a + b) * k;
    return mk({
      uslovie: `В походе одному отряду нужно ${ch(a, ['банка', 'банки', 'банок'])} каши и ${ch(b, ['банка', 'банки', 'банок'])} супа. Сколько всего банок нужно для ${k} таких отрядов?`,
      kratkaya: [`1 отряд – ${a} + ${b}`, `Отрядов – ${k}`, 'Всего – ?'],
      podskazka: 'Сложите банки для одного отряда, затем умножьте на число отрядов.',
      shagi: [`1) ${a} + ${b} = ${a + b} (${skl(a + b, ['банка', 'банки', 'банок'])}) – для 1 отряда.`, `2) ${a + b} · ${k} = ${ans} (${skl(ans, ['банка', 'банки', 'банок'])}) – для ${k} отрядов.`],
      otvet: ans,
      otvetPolnyy: `Всего ${so(ans, 'нужна', 'нужно')} ${ch(ans, ['банка', 'банки', 'банок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1 отр.: ${a + b}`, `× ${k}`],
    });
  }),
  s3('g3-sostavnye3-12', 'lishnee', '', (rng, u) => {
    const n = ri(rng, 3, 6);
    const k = ri(rng, 5, 11);
    const d = ri(rng, 4, 15);
    const lish = ri(rng, 40, 45);
    const ans = n * k + d;
    return mk({
      uslovie: `Урок физкультуры длится ${lish} мин. Для него вынесли ${ch(n, ['сетку', 'сетки', 'сеток'])} с мячами, по ${ch(k, ['мячу', 'мяча', 'мячей'])} в каждой, и ещё ${ch(d, ['запасной мяч', 'запасных мяча', 'запасных мячей'])}. Сколько всего мячей вынесли?`,
      kratkaya: [`Сетки – ${n}×${k}`, `Запасных – ${d}`, 'Всего – ?'],
      podskazka: 'Длительность урока для решения не нужна.',
      shagi: [`1) ${k} · ${n} = ${n * k} (${skl(n * k, ['мяч', 'мяча', 'мячей'])}) – в сетках.`, `2) ${n * k} + ${d} = ${ans} (${skl(ans, ['мяч', 'мяча', 'мячей'])}) – всего.`],
      otvet: ans,
      otvetPolnyy: `Всего вынесли ${ch(ans, ['мяч', 'мяча', 'мячей'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Сетки: ${n * k}`, `+ ${d}`],
    });
  }),
];

// 10. Время и календарь (12 сюжетов)
const VREMYA3 = [
  s3('g3-vremya3-01', 'pryamoy', 'ч', (rng, u) => {
    const sut = ri(rng, 2, 5);
    const h = ri(rng, 3, 14);
    const ans = sut * 24 + h;
    return mk({
      uslovie: `Экспедиция длилась ${ch(sut, ['сутки', 'суток', 'суток'])} и ${ch(h, ['час', 'часа', 'часов'])}. Сколько это часов?`,
      kratkaya: [`${sut} сут. ${h} ч`, 'В часах – ?'],
      podskazka: 'В одних сутках 24 часа.',
      shagi: [`1) ${sut} · 24 = ${sut * 24} (ч).`, `2) ${sut * 24} + ${h} = ${ans} (ч).`],
      otvet: ans,
      otvetPolnyy: `Экспедиция длилась ${ans}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: [`${sut} сут.`, `${h} ч`],
    });
  }),
  s3('g3-vremya3-02', 'pryamoy', 'мин', (rng, u) => {
    const h = ri(rng, 2, 5);
    const m = ri(rng, 10, 50);
    const ans = h * 60 + m;
    return mk({
      uslovie: `Дорога на поезде заняла ${h} ч ${m} мин. Выразите это время в минутах.`,
      kratkaya: [`${h} ч ${m} мин`, 'В минутах – ?'],
      podskazka: 'Умножьте часы на 60 и прибавьте минуты.',
      shagi: [`1) ${h} · 60 = ${h * 60} (мин).`, `2) ${h * 60} + ${m} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `Дорога заняла ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${h} ч`, `${m} мин`],
    });
  }),
  s3('g3-vremya3-03', 'pryamoy', '', (rng, u) => {
    const w = ri(rng, 3, 8);
    const d = ri(rng, 1, 6);
    const ans = w * 7 + d;
    return mk({
      uslovie: `До каникул осталось ${ch(w, ['неделя', 'недели', 'недель'])} и ${ch(d, ['день', 'дня', 'дней'])}. Сколько это дней?`,
      kratkaya: [`${w} нед. ${d} дн.`, 'В днях – ?'],
      podskazka: 'В одной неделе 7 дней.',
      shagi: [`1) ${w} · 7 = ${w * 7} (дн.).`, `2) ${w * 7} + ${d} = ${ans} (дн.).`],
      otvet: ans,
      otvetPolnyy: `До каникул осталось ${ch(ans, ['день', 'дня', 'дней'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${w} нед.`, `${d} дн.`],
    });
  }),
  s3('g3-vremya3-04', 'pryamoy', 'мин', (rng, u) => {
    const s = ri(rng, 20, 40);
    const a = ri(rng, 15, 35);
    const ans = s + a;
    return mk({
      uslovie: `В бассейне плавали ${s} мин, а затем отдыхали ${a} мин. Сколько всего минут провели в бассейне?`,
      kratkaya: [`Плавание – ${s} мин`, `Отдых – ${a} мин`, 'Всего – ?'],
      podskazka: 'Сложите оба промежутка времени.',
      shagi: [`1) ${s} + ${a} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `В бассейне провели ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${s} мин`, `${a} мин`],
    });
  }),
  s3('g3-vremya3-05', 'pryamoy', 'ч', (rng, u) => {
    const d = ri(rng, 2, 4);
    const ans = d * 24;
    return mk({
      uslovie: `Сколько часов в ${d} сутках?`,
      kratkaya: [`${d} сут.`, 'В часах – ?'],
      podskazka: 'Умножьте количество суток на 24.',
      shagi: [`1) ${d} · 24 = ${ans} (ч).`],
      otvet: ans,
      otvetPolnyy: `В ${d} сутках ${ans}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: [`${d} сут.`, '× 24 ч'],
    });
  }),
  s3('g3-vremya3-06', 'pryamoy', '', (rng, u) => {
    const w = ri(rng, 4, 9);
    const ans = w * 7;
    return mk({
      uslovie: `Кружок в школе работал ${ch(w, ['неделя', 'недели', 'недель'])}. Сколько это дней?`,
      kratkaya: [`${w} нед.`, 'В днях – ?'],
      podskazka: 'Умножьте число недель на 7.',
      shagi: [`1) ${w} · 7 = ${ans} (дн.).`],
      otvet: ans,
      otvetPolnyy: `Кружок работал ${ch(ans, ['день', 'дня', 'дней'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${w} нед.`, '× 7 дн.'],
    });
  }),
  s3('g3-vremya3-07', 'pryamoy', 'мин', (rng, u) => {
    const a = ri(rng, 10, 25);
    const ans = 120 - a;
    return mk({
      uslovie: `Спектакль длится 2 часа. Прошло уже ${a} мин. Сколько минут осталось до конца?`,
      kratkaya: ['Всего – 2 ч = 120 мин', `Прошло – ${a} мин`, 'Осталось – ?'],
      podskazka: 'Переведите 2 часа в минуты (120 мин), затем вычтите.',
      shagi: [`1) 2 · 60 = 120 (мин).`, `2) 120 − ${a} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: ['120 мин', `Прошло: ${a}`],
    });
  }),
  s3('g3-vremya3-08', 'pryamoy', 'ч', (rng, u) => {
    const k = ri(rng, 13, 19);
    const s = ri(rng, 8, 12);
    const ans = k - s;
    return mk({
      uslovie: `Почта открылась в ${s}:00 и работала до ${k}:00. Сколько часов была открыта почта?`,
      kratkaya: [`Открылась – ${s}:00`, `Закрылась – ${k}:00`, 'Длительность – ?'],
      podskazka: 'Вычтите время начала из времени окончания.',
      shagi: [`1) ${k} − ${s} = ${ans} (ч).`],
      otvet: ans,
      otvetPolnyy: `Почта была открыта ${ans}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: [`${s}:00`, `${k}:00`],
    });
  }),
  s3('g3-vremya3-09', 'pryamoy', 'мин', (rng, u) => {
    const t = ri(rng, 15, 35);
    const k = ri(rng, 3, 5);
    const ans = t * k;
    return mk({
      uslovie: `На одну поделку в мастерской уходит ${t} мин. Сколько минут нужно на ${ch(k, ['такую поделку', 'такие поделки', 'таких поделок'])}?`,
      kratkaya: [`Одна – ${t} мин`, `Поделок – ${k}`, 'Всего – ?'],
      podskazka: 'Умножьте время одной поделки на их количество.',
      shagi: [`1) ${t} · ${k} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `На ${ch(k, ['поделку', 'поделки', 'поделок'])} нужно ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${t} мин`, `× ${k}`],
    });
  }),
  s3('g3-vremya3-10', 'obratnaya', 'ч', (rng, u) => {
    const k = ri(rng, 12, 18);
    const d = ri(rng, 2, 3);
    const s = k - d;
    return mk({
      uslovie: `Экскурсия по зоопарку длилась ${d} ч и закончилась в ${k}:00. Во сколько часов она началась?`,
      kratkaya: [`Конец – ${k}:00`, `Длительность – ${d} ч`, 'Начало – ?'],
      podskazka: 'Отнимите длительность экскурсии от времени её окончания.',
      shagi: [`1) ${k} − ${d} = ${s} (ч).`],
      otvet: s,
      otvetPolnyy: `Экскурсия началась в ${s}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: ['Начало: ?', `${k}:00`],
    });
  }),
  s3('g3-vremya3-11', 'sravn', 'мин', (rng, u) => {
    const a = ri(rng, 65, 95);
    const b = ri(rng, 25, 50);
    const ans = a - b;
    return mk({
      uslovie: `Сборка модели заняла ${a} мин, а уборка на кухне – ${b} мин. На сколько минут дольше длилась сборка?`,
      kratkaya: [`Сборка – ${a} мин`, `Уборка – ${b} мин`, 'Разница – ?'],
      podskazka: 'Вычтите меньшее время из большего.',
      shagi: [`1) ${a} − ${b} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `Сборка длилась на ${ans}\u00a0мин дольше`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${a} мин`, `${b} мин`],
    });
  }),
  s3('g3-vremya3-12', 'lishnee', 'мин', (rng, u) => {
    const h = ri(rng, 2, 4);
    const m = ri(rng, 10, 45);
    const lish = ri(rng, 5, 12);
    const ans = h * 60 + m;
    return mk({
      uslovie: `Соревнования в спортзале длились ${h} ч ${m} мин. В них участвовали ${ch(lish, ['ученик', 'ученика', 'учеников'])}. Выразите длительность соревнований в минутах.`,
      kratkaya: [`Время – ${h} ч ${m} мин`, 'В минутах – ?'],
      podskazka: 'Число учеников для решения не нужно.',
      shagi: [`1) ${h} · 60 + ${m} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `Соревнования длились ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${h} ч`, `${m} мин`],
    });
  }),
];

// 11. Единицы длины (см, дм, м) (12 сюжетов)
const DLINA3 = [
  s3('g3-dlina3-01', 'pryamoy', 'см', (rng, u) => {
    const m = ri(rng, 2, 6);
    const cm = ri(rng, 10, 85);
    const ans = m * 100 + cm;
    return mk({
      uslovie: `Длина ленты в мастерской ${m} м ${cm} см. Выразите длину в сантиметрах.`,
      kratkaya: [`${m} м ${cm} см`, 'В см – ?'],
      podskazka: 'В 1 м содержится 100 см.',
      shagi: [`1) ${m} · 100 + ${cm} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Длина ленты равна ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${m} м`, `${cm} см`],
    });
  }),
  s3('g3-dlina3-02', 'pryamoy', 'см', (rng, u) => {
    const dm = ri(rng, 3, 9);
    const cm = ri(rng, 2, 9);
    const ans = dm * 10 + cm;
    return mk({
      uslovie: `Ширина окна ${dm} дм ${cm} см. Сколько это сантиметров?`,
      kratkaya: [`${dm} дм ${cm} см`, 'В см – ?'],
      podskazka: 'В 1 дм содержится 10 см.',
      shagi: [`1) ${dm} · 10 + ${cm} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Ширина окна равна ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${dm} дм`, `${cm} см`],
    });
  }),
  s3('g3-dlina3-03', 'pryamoy', 'дм', (rng, u) => {
    const m = ri(rng, 2, 7);
    const dm = ri(rng, 1, 9);
    const ans = m * 10 + dm;
    return mk({
      uslovie: `Высота фонарного столба ${m} м ${dm} дм. Выразите высоту в дециметрах.`,
      kratkaya: [`${m} м ${dm} дм`, 'В дм – ?'],
      podskazka: 'В 1 м содержится 10 дм.',
      shagi: [`1) ${m} · 10 + ${dm} = ${ans} (дм).`],
      otvet: ans,
      otvetPolnyy: `Высота столба равна ${ans}\u00a0дм`,
      ed: 'дм',
      svgTip: 'otrezki',
      svgMetki: [`${m} м`, `${dm} дм`],
    });
  }),
  s3('g3-dlina3-04', 'pryamoy', 'см', (rng, u) => {
    const m = ri(rng, 1, 4);
    const cm = ri(rng, 15, 75);
    const ans = m * 100 - cm;
    return mk({
      uslovie: `От шнура длиной ${m} м отрезали ${cm} см. Сколько сантиметров осталось?`,
      kratkaya: [`Было – ${m} м`, `Отрезали – ${cm} см`, 'Осталось – ?'],
      podskazka: 'Переведите метры в сантиметры, затем вычтите отрезанный кусок.',
      shagi: [`1) ${m} · 100 = ${m * 100} (см).`, `2) ${m * 100} − ${cm} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0см шнура`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${m * 100} см`, `−${cm} см`],
    });
  }),
  s3('g3-dlina3-05', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 120, 240);
    const b = ri(rng, 45, 95);
    const ans = a + b;
    return mk({
      uslovie: `На стройке соединили две рейки длиной ${a} см и ${b} см. Какова общая длина?`,
      kratkaya: [`1-я – ${a} см`, `2-я – ${b} см`, 'Всего – ?'],
      podskazka: 'Сложите длины двух реек.',
      shagi: [`1) ${a} + ${b} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Общая длина равна ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${a} см`, `${b} см`],
    });
  }),
  s3('g3-dlina3-06', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 25, 60);
    const k = ri(rng, 3, 6);
    const ans = a * k;
    return mk({
      uslovie: `Для похода нарезали ${ch(k, ['одинаковый кусок', 'одинаковых куска', 'одинаковых кусков'])} верёвки по ${a} см. Какова общая длина всех кусков?`,
      kratkaya: [`Кусков – ${k}`, `Один – ${a} см`, 'Всего – ?'],
      podskazka: 'Умножьте длину одного куска на их число.',
      shagi: [`1) ${a} · ${k} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Общая длина ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${a} см`, `× ${k}`],
    });
  }),
  s3('g3-dlina3-07', 'pryamoy', 'м', (rng, u) => {
    const a = ri(rng, 12, 35);
    const b = ri(rng, 8, 25);
    const ans = a + b;
    return mk({
      uslovie: `Длина первой грядки ${a} м, второй – ${b} м. Найдите общую длину двух грядок.`,
      kratkaya: [`1-я – ${a} м`, `2-я – ${b} м`, 'Всего – ?'],
      podskazka: 'Сложите две длины.',
      shagi: [`1) ${a} + ${b} = ${ans} (м).`],
      otvet: ans,
      otvetPolnyy: `Общая длина ${ans}\u00a0м`,
      ed: 'м',
      svgTip: 'otrezki',
      svgMetki: [`${a} м`, `${b} м`],
    });
  }),
  s3('g3-dlina3-08', 'pryamoy', 'см', (rng, u) => {
    const dm = ri(rng, 4, 12);
    const ans = dm * 10;
    return mk({
      uslovie: `Длина полотенца ${dm} дм. Выразите её в сантиметрах.`,
      kratkaya: [`${dm} дм`, 'В см – ?'],
      podskazka: 'Умножьте число дециметров на 10.',
      shagi: [`1) ${dm} · 10 = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Длина равна ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${dm} дм`, '× 10'],
    });
  }),
  s3('g3-dlina3-09', 'pryamoy', 'м', (rng, u) => {
    const a = ri(rng, 25, 50);
    const b = ri(rng, 10, a - 5);
    const ans = a - b;
    return mk({
      uslovie: `На катушке у рыбака было ${a} м лески. Он отмотал ${b} м. Сколько метров лески осталось на катушке?`,
      kratkaya: [`Было – ${a} м`, `Отмотал – ${b} м`, 'Осталось – ?'],
      podskazka: 'Вычтите отмотанную часть из всей длины.',
      shagi: [`1) ${a} − ${b} = ${ans} (м).`],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0м лески`,
      ed: 'м',
      svgTip: 'otrezki',
      svgMetki: [`${a} м`, `−${b} м`],
    });
  }),
  s3('g3-dlina3-10', 'sravn', 'см', (rng, u) => {
    const m = ri(rng, 1, 3);
    const c1 = ri(rng, 10, 45);
    const c2 = ri(rng, 40, 85);
    const l1 = m * 100 + c1;
    const ans = l1 - c2;
    return mk({
      uslovie: `Одна доска длиной ${m} м ${c1} см, другая – ${c2} см. На сколько сантиметров первая доска длиннее второй?`,
      kratkaya: [`1-я: ${m} м ${c1} см`, `2-я: ${c2} см`, 'Разница – ?'],
      podskazka: 'Переведите первую длину в сантиметры и вычтите вторую.',
      shagi: [`1) ${m} · 100 + ${c1} = ${l1} (см).`, `2) ${l1} − ${c2} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Первая доска длиннее на ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${l1} см`, `${c2} см`],
    });
  }),
  s3('g3-dlina3-11', 'dvashaga', 'см', (rng, u) => {
    const m = 2;
    const a = ri(rng, 30, 60);
    const b = ri(rng, 25, 55);
    const ans = m * 100 - a - b;
    return mk({
      uslovie: `Из ленты длиной ${m} м отрезали ${a} см, а потом ещё ${b} см. Сколько сантиметров осталось?`,
      kratkaya: ['Было – 2 м = 200 см', `Отрезали – ${a} и ${b} см`, 'Осталось – ?'],
      podskazka: 'Сначала сложите два отрезанных куска, затем вычтите из 200 см.',
      shagi: [`1) ${a} + ${b} = ${a + b} (см).`, `2) 200 − ${a + b} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0см ленты`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: ['200 см', `−${a + b} см`],
    });
  }),
  s3('g3-dlina3-12', 'lishnee', 'см', (rng, u) => {
    const m = ri(rng, 6, 9);
    const cm = ri(rng, 10, 60);
    const lish = ri(rng, 3, 9);
    const ans = m * 100 + cm;
    return mk({
      uslovie: `Длина спортивного зала ${m} м ${cm} см, в нём ${ch(lish, ['окно', 'окна', 'окон'])}. Выразите длину зала в сантиметрах.`,
      kratkaya: [`Длина – ${m} м ${cm} см`, 'В сантиметрах – ?'],
      podskazka: 'Число окон для решения не нужно.',
      shagi: [`1) ${m} · 100 + ${cm} = ${ans} (см).`],
      otvet: ans,
      otvetPolnyy: `Длина зала равна ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${m} м`, `${cm} см`],
    });
  }),
];

// 12. Обратные задачи (кратность и цена) (12 сюжетов)
const OBRATNYE3 = [
  s3('g3-obratnye3-01', 'obratnaya', 'руб.', (rng, u) => {
    const k = ri(rng, 3, 7);
    const c = ri(rng, 18, 60);
    const s = k * c;
    return mk({
      uslovie: `За ${ch(k, ['одинаковую открытку', 'одинаковые открытки', 'одинаковых открыток'])} на почте заплатили ${s} руб. Сколько стоит одна открытка?`,
      kratkaya: [`С = ${s} руб.`, `К = ${k}`, 'Ц – ?'],
      podskazka: 'Разделите общую стоимость на количество открыток.',
      shagi: [`1) ${s} : ${k} = ${c} (руб.) – одна открытка.`],
      otvet: c,
      otvetPolnyy: `Одна открытка стоит ${c}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'doli',
      svgMetki: ['? руб.', `${s} руб.`],
      svgRazm: [k],
    });
  }),
  s3('g3-obratnye3-02', 'obratnaya', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const one = ri(rng, 5, 14);
    const tot = k * one;
    return mk({
      uslovie: `В библиотеке на первой полке ${ch(tot, ['журнал', 'журнала', 'журналов'])} – в ${ch(k, ['раз', 'раза', 'раз'])} больше, чем на второй. Сколько журналов на второй полке?`,
      kratkaya: [`1-я – ${tot} (в ${k} р. больше)`, '2-я – ?'],
      podskazka: 'На первой полке больше, значит на второй меньше в столько же раз.',
      shagi: [`1) ${tot} : ${k} = ${one} (${skl(one, ['журнал', 'журнала', 'журналов'])}) – на второй.`],
      otvet: one,
      otvetPolnyy: `На второй полке ${ch(one, ['журнал', 'журнала', 'журналов'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${tot}`, '2-я: ?'],
    });
  }),
  s3('g3-obratnye3-03', 'obratnaya', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const small = ri(rng, 6, 15);
    const big = k * small;
    return mk({
      uslovie: `В школьной секции ${ch(small, ['девочка', 'девочки', 'девочек'])}. Это в ${ch(k, ['раз', 'раза', 'раз'])} меньше, чем мальчиков. Сколько мальчиков в секции?`,
      kratkaya: [`Девочек – ${small} (в ${k} р. меньше)`, 'Мальчиков – ?'],
      podskazka: 'Если девочек меньше в несколько раз, то мальчиков во столько же раз больше.',
      shagi: [`1) ${small} · ${k} = ${big} (${skl(big, ['мальчик', 'мальчика', 'мальчиков'])}) – в секции.`],
      otvet: big,
      otvetPolnyy: `В секции ${ch(big, ['мальчик', 'мальчика', 'мальчиков'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Дев.: ${small}`, 'Мальч.: ?'],
    });
  }),
  s3('g3-obratnye3-04', 'obratnaya', '', (rng, u) => {
    const c = ri(rng, 16, 48);
    const k = ri(rng, 3, 8);
    const s = c * k;
    return mk({
      uslovie: `Один билет в автобусе стоит ${c} руб. За несколько билетов заплатили ${s} руб. Сколько билетов купили?`,
      kratkaya: [`Ц = ${c} руб.`, `С = ${s} руб.`, 'К – ?'],
      podskazka: 'Разделите стоимость на цену одного билета.',
      shagi: [`1) ${s} : ${c} = ${k} (${skl(k, ['билет', 'билета', 'билетов'])}).`],
      otvet: k,
      otvetPolnyy: `Купили ${ch(k, ['билет', 'билета', 'билетов'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${c} руб.`, `${s} руб.`],
      svgRazm: [Math.min(k, 8)],
    });
  }),
  s3('g3-obratnye3-05', 'obratnaya', '', (rng, u) => {
    const k = ri(rng, 2, 4);
    const one = ri(rng, 7, 16);
    const tot = k * one;
    return mk({
      uslovie: `С первой грядки сняли ${ch(tot, ['огурец', 'огурца', 'огурцов'])}. Это в ${ch(k, ['раз', 'раза', 'раз'])} больше, чем со второй. Сколько огурцов сняли со второй грядки?`,
      kratkaya: [`1-я – ${tot} (в ${k} р. больше)`, '2-я – ?'],
      podskazka: 'Разделите урожай первой грядки на кратность.',
      shagi: [`1) ${tot} : ${k} = ${one} (${skl(one, ['огурец', 'огурца', 'огурцов'])}) – со второй.`],
      otvet: one,
      otvetPolnyy: `Со второй грядки сняли ${ch(one, ['огурец', 'огурца', 'огурцов'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${tot}`, '2-я: ?'],
    });
  }),
  s3('g3-obratnye3-06', 'obratnaya', 'руб.', (rng, u) => {
    const k = ri(rng, 3, 6);
    const c = ri(rng, 25, 70);
    const s = k * c;
    return mk({
      uslovie: `Для ремонта купили ${ch(k, ['одинаковую кисть', 'одинаковые кисти', 'одинаковых кистей'])} и отдали ${s} руб. Сколько стоит одна кисть?`,
      kratkaya: [`К = ${k}`, `С = ${s} руб.`, 'Ц – ?'],
      podskazka: 'Цена = стоимость : количество.',
      shagi: [`1) ${s} : ${k} = ${c} (руб.) – одна кисть.`],
      otvet: c,
      otvetPolnyy: `Одна кисть стоит ${c}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'doli',
      svgMetki: ['? руб.', `${s} руб.`],
      svgRazm: [k],
    });
  }),
  s3('g3-obratnye3-07', 'obratnaya', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const small = ri(rng, 5, 13);
    const big = k * small;
    return mk({
      uslovie: `В мастерской ${ch(small, ['мастер', 'мастера', 'мастеров'])}. Это в ${ch(k, ['раз', 'раза', 'раз'])} меньше, чем учеников. Сколько учеников в мастерской?`,
      kratkaya: [`Мастеров – ${small}`, `Это в ${k} раз${k < 5 ? 'а' : ''} меньше, чем учеников`, 'Учеников – ?'],
      podskazka: 'Если мастеров в несколько раз меньше, то учеников во столько же раз больше.',
      shagi: [`1) ${small} · ${k} = ${big} (${skl(big, ['ученик', 'ученика', 'учеников'])}) – в мастерской.`],
      otvet: big,
      otvetPolnyy: `В мастерской ${ch(big, ['ученик', 'ученика', 'учеников'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Маст.: ${small}`, 'Уч.: ?'],
    });
  }),
  s3('g3-obratnye3-08', 'obratnaya', 'м', (rng, u) => {
    const k = ri(rng, 2, 5);
    const small = ri(rng, 40, 120);
    const big = k * small;
    return mk({
      uslovie: `Короткая дорожка в парке имеет длину ${small} м. Она в ${ch(k, ['раз', 'раза', 'раз'])} короче длинной. Какова длина длинной дорожки?`,
      kratkaya: [`Короткая – ${small} м (в ${k} р. короче)`, 'Длинная – ?'],
      podskazka: 'Если короткая короче, то длинная длиннее в столько же раз.',
      shagi: [`1) ${small} · ${k} = ${big} (м) – длинная дорожка.`],
      otvet: big,
      otvetPolnyy: `Длина длинной дорожки ${big}\u00a0м`,
      ed: 'м',
      svgTip: 'otrezki',
      svgMetki: [`Короткая: ${small}`, 'Длинная: ?'],
    });
  }),
  s3('g3-obratnye3-09', 'obratnaya', '', (rng, u) => {
    const c = ri(rng, 100, 140);
    const k = ri(rng, 3, 7);
    const s = c * k;
    return mk({
      uslovie: `Билет на аттракцион в зоопарке стоит ${c} руб. Всего заплатили ${s} руб. Сколько билетов взяли?`,
      kratkaya: [`Ц = ${c} руб.`, `С = ${s} руб.`, 'К – ?'],
      podskazka: 'Количество равно сумме, делённой на цену.',
      shagi: [`1) ${s} : ${c} = ${k} (${skl(k, ['билет', 'билета', 'билетов'])}).`],
      otvet: k,
      otvetPolnyy: `Взяли ${ch(k, ['билет', 'билета', 'билетов'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${c} руб.`, `${s} руб.`],
      svgRazm: [Math.min(k, 8)],
    });
  }),
  s3('g3-obratnye3-10', 'dvashaga', 'руб.', (rng, u) => {
    const k = ri(rng, 3, 4);
    const c = ri(rng, 150, 220);
    const s = k * c;
    const d = ri(rng, 100, 250);
    const ans = c + d;
    return mk({
      uslovie: `За ${ch(k, ['одинаковую кружку', 'одинаковые кружки', 'одинаковых кружек'])} для кухни заплатили ${s} руб., а чайник стоит на ${d} руб. дороже одной кружки. Сколько стоит чайник?`,
      kratkaya: [`${k} круж. – ${s} руб.`, `Чайник – на ${d} руб. дороже`, 'Чайник – ?'],
      podskazka: 'Сначала узнайте цену одной кружки, затем прибавьте разницу.',
      shagi: [`1) ${s} : ${k} = ${c} (руб.) – одна кружка.`, `2) ${c} + ${d} = ${ans} (руб.) – чайник.`],
      otvet: ans,
      otvetPolnyy: `Чайник стоит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Круж.: ${c}`, `+ ${d}`],
    });
  }),
  s3('g3-obratnye3-11', 'lishnee', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const one = ri(rng, 6, 15);
    const tot = k * one;
    const lish = ri(rng, 10, 20);
    return mk({
      uslovie: `В театре ${so(tot, 'сидит', 'сидят')} ${ch(tot, ['ребёнок', 'ребёнка', 'детей'])} – в ${ch(k, ['раз', 'раза', 'раз'])} больше, чем взрослых. Зрители заняли ${ch(lish, ['ряд', 'ряда', 'рядов'])}. Сколько взрослых в театре?`,
      kratkaya: [`Детей – ${tot} (в ${k} р. больше)`, 'Взрослых – ?'],
      podskazka: 'Число рядов для решения не нужно.',
      shagi: [`1) ${tot} : ${k} = ${one} (${skl(one, ['взрослый', 'взрослых', 'взрослых'])}) – в театре.`],
      otvet: one,
      otvetPolnyy: `В театре ${ch(one, ['взрослый', 'взрослых', 'взрослых'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Дети: ${tot}`, 'Взр.: ?'],
    });
  }),
  s3('g3-obratnye3-12', 'sravn', 'руб.', (rng, u) => {
    const k1 = ri(rng, 2, 4);
    const c1 = ri(rng, 40, 60);
    const k2 = ri(rng, 3, 5);
    const c2 = ri(rng, 15, 35);
    const s1 = k1 * c1;
    const s2 = k2 * c2;
    const ans = Math.abs(c1 - c2);
    return mk({
      uslovie: `Для стройки купили ${ch(k1, ['одинаковую кисть', 'одинаковые кисти', 'одинаковых кистей'])} за ${s1} руб. и ${ch(k2, ['одинаковый валик', 'одинаковых валика', 'одинаковых валиков'])} за ${s2} руб. На сколько рублей одна кисть дороже одного валика?`,
      kratkaya: [`Кисть: ${s1} : ${k1}`, `Валик: ${s2} : ${k2}`, 'Разница – ?'],
      podskazka: 'Найдите цену одной кисти и одного валика, затем сравните.',
      shagi: [
        `1) ${s1} : ${k1} = ${c1} (руб.) – одна кисть.`,
        `2) ${s2} : ${k2} = ${c2} (руб.) – один валик.`,
        `3) ${Math.max(c1, c2)} − ${Math.min(c1, c2)} = ${ans} (руб.) – разница.`,
      ],
      otvet: ans,
      otvetPolnyy: `Кисть дороже валика на ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Кисть: ${c1}`, `Валик: ${c2}`],
    });
  }),
];

export const SYUZHETY_3 = {
  'v-raz': V_RAZ,
  kratnoe: KRATNOE,
  cena: CENA,
  edinica: EDINICA,
  ploshchad3: PLOSHCHAD3,
  doli3: DOLI3,
  massa3: MASSA3,
  ostatok3: OSTATOK3,
  sostavnye3: SOSTAVNYE3,
  vremya3: VREMYA3,
  dlina3: DLINA3,
  obratnye3: OBRATNYE3,
};
