// Банк сюжетов для 2 класса: 12 тем по 12 разных сюжетов (144 шаблона с уникальными id).
import {
  ch,
  fmt,
  IMENA_DAT,
  IMENA_ROD,
  kPeriod,
  pick,
  pickTwo,
  ri,
  rodGl,
  skl,
  VSE_IMENA,
} from './zadkl-slova.js';

// Согласование сказуемого с числом: so(21, «остался», «осталось») → «остался».
const so = (n, odin, mnogo) => (n % 10 === 1 && n % 100 !== 11 ? odin : mnogo);

const sum2 = (id, vid, ed, make) => ({ id, vid, ed, make });

// Удобная обёртка для сборки ответа без двойных точек и повторов формулировок.
const mk = (o) => ({
  ...o,
  otvetPolnyy: kPeriod(o.otvetPolnyy),
});

// 1. Сумма и остаток (12 сюжетов)
const SUMMA = [
  sum2('g2-summa-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 12 : 24, u === 1 ? 28 : 56);
    const b = ri(rng, u === 1 ? 5 : 9, a - 4);
    const ans = a - b;
    const f = ['книга', 'книги', 'книг'];
    return mk({
      uslovie: `В школьной библиотеке на нижней полке ${so(a, 'стояла', 'стояло')} ${ch(a, f)}. Ребята взяли почитать ${ch(b, ['книгу', 'книги', 'книг'])}. Сколько книг осталось на полке?`,
      kratkaya: [`Стояло – ${ch(a, f)}`, `Взяли – ${ch(b, f)}`, 'Осталось – ?'],
      podskazka: 'Чтобы найти остаток, вычтите взятое число из того, что было сначала.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – осталось на полке.`],
      otvet: ans,
      otvetPolnyy: `На полке ${so(ans, 'осталась', 'осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `Взяли ${b}`],
    });
  }),
  sum2('g2-summa-02', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 7 : 12, u === 1 ? 18 : 34);
    const b = ri(rng, u === 1 ? 6 : 11, u === 1 ? 16 : 29);
    const ans = a + b;
    const f = ['куст', 'куста', 'кустов'];
    return mk({
      uslovie: `На первой грядке в огороде посадили ${ch(a, f)} клубники, а на второй – ${ch(b, f)}. Сколько всего кустов клубники посадили?`,
      kratkaya: [`1-я грядка – ${ch(a, f)}`, `2-я грядка – ${ch(b, f)}`, 'Всего – ?'],
      podskazka: 'Объедините две грядки одним сложением.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – на обеих грядках.`],
      otvet: ans,
      otvetPolnyy: `Всего посадили ${ch(ans, f)} клубники`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: ${b}`],
    });
  }),
  sum2('g2-summa-03', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 14 : 22, u === 1 ? 30 : 48);
    const b = ri(rng, 4, 12);
    const ans = a - b;
    const f = ['пассажир', 'пассажира', 'пассажиров'];
    return mk({
      uslovie: `В автобусе ${so(a, 'ехал', 'ехали')} ${ch(a, f)}. На остановке вышли ${ch(b, f)}. Сколько пассажиров поехали дальше?`,
      kratkaya: [`Ехали – ${ch(a, f)}`, `Вышли – ${ch(b, f)}`, 'Поехали дальше – ?'],
      podskazka: 'Часть пассажиров вышла, поэтому число людей уменьшилось.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – едут дальше.`],
      otvet: ans,
      otvetPolnyy: `Дальше ${so(ans, 'поехал', 'поехали')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Ехали ${a}`, `Вышли ${b}`],
    });
  }),
  sum2('g2-summa-04', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 9 : 15, u === 1 ? 21 : 39);
    const b = ri(rng, 5, 18);
    const ans = a + b;
    const f = ['кисть', 'кисти', 'кистей'];
    return mk({
      uslovie: `В мастерской на столе ${so(a, 'лежала', 'лежало')} ${ch(a, f)}. После урока принесли ещё ${ch(b, ['кисть', 'кисти', 'кистей'])}. Сколько кистей стало на столе?`,
      kratkaya: [`Лежало – ${ch(a, f)}`, `Принесли – ${ch(b, f)}`, 'Стало – ?'],
      podskazka: 'Прибавьте новые кисти к тем, что уже лежали.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – стало на столе.`],
      otvet: ans,
      otvetPolnyy: `На столе ${so(ans, 'стала', 'стало')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `+${b}`],
    });
  }),
  sum2('g2-summa-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 15 : 25, u === 1 ? 35 : 55);
    const b = ri(rng, 5, Math.min(15, a - 2));
    const ans = a - b;
    const f = ['билет', 'билета', 'билетов'];
    return mk({
      uslovie: `В кассе театра ${so(a, 'был', 'было')} ${ch(a, f)} на утренний спектакль. До обеда продали ${ch(b, f)}. Сколько билетов ещё можно купить?`,
      kratkaya: [`Было – ${ch(a, f)}`, `Продали – ${ch(b, f)}`, 'Осталось – ?'],
      podskazka: 'Найдите разность между начальным количеством билетов и проданными.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – осталось в кассе.`],
      otvet: ans,
      otvetPolnyy: `Можно купить ещё ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `Продали ${b}`],
    });
  }),
  sum2('g2-summa-06', 'pryamoy', '', (rng, u) => {
    const [n1, n2] = pickTwo(rng, VSE_IMENA);
    const a = ri(rng, 6, u === 1 ? 15 : 28);
    const b = ri(rng, 5, u === 1 ? 14 : 25);
    const ans = a + b;
    const f = ['открытка', 'открытки', 'открыток'];
    return mk({
      uslovie: `На почте ${n1} ${rodGl(n1, 'отправил', 'отправила')} ${ch(a, ['открытку', 'открытки', 'открыток'])}, а ${n2} – ${ch(b, ['открытку', 'открытки', 'открыток'])}. Сколько открыток отправили ребята вместе?`,
      kratkaya: [`${n1} – ${ch(a, f)}`, `${n2} – ${ch(b, f)}`, 'Вместе – ?'],
      podskazka: 'Сложите количество открыток обоих ребят.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – отправили вместе.`],
      otvet: ans,
      otvetPolnyy: `Вместе ребята отправили ${ch(ans, ['открытку', 'открытки', 'открыток'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${n1}: ${a}`, `${n2}: ${b}`],
    });
  }),
  sum2('g2-summa-07', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 18 : 30, u === 1 ? 38 : 64);
    const b = ri(rng, 7, Math.min(20, a - 2));
    const ans = a - b;
    const f = ['пластырь', 'пластыря', 'пластырей'];
    return mk({
      uslovie: `В дорожной аптечке ${so(a, 'был', 'было')} ${ch(a, f)}. В походе использовали ${ch(b, f)}. Сколько пластырей осталось в аптечке?`,
      kratkaya: [`Было – ${ch(a, f)}`, `Использовали – ${ch(b, f)}`, 'Осталось – ?'],
      podskazka: 'Вычтите израсходованные пластыри из общего числа.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – осталось в аптечке.`],
      otvet: ans,
      otvetPolnyy: `В аптечке ${so(ans, 'остался', 'осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `Взяли ${b}`],
    });
  }),
  sum2('g2-summa-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 20 : 35);
    const b = ri(rng, 4, u === 1 ? 15 : 28);
    const ans = a + b;
    const f = ['мяч', 'мяча', 'мячей'];
    return mk({
      uslovie: `В спортзале в одной сетке ${ch(a, f)}, а в другой – ${ch(b, f)}. Сколько мячей в обеих сетках?`,
      kratkaya: [`1-я сетка – ${ch(a, f)}`, `2-я сетка – ${ch(b, f)}`, 'Всего – ?'],
      podskazka: 'Чтобы узнать общее количество, выполните сложение.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – в двух сетках.`],
      otvet: ans,
      otvetPolnyy: `В обеих сетках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: ${b}`],
    });
  }),
  sum2('g2-summa-09', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 16 : 28, u === 1 ? 34 : 58);
    const b = ri(rng, 6, Math.min(17, a - 3));
    const ans = a - b;
    const f = ['пирожок', 'пирожка', 'пирожков'];
    return mk({
      uslovie: `На кухне испекли ${ch(a, f)} с яблоками. За ужином съели ${ch(b, f)}. Сколько пирожков осталось на блюде?`,
      kratkaya: [`Испекли – ${ch(a, f)}`, `Съели – ${ch(b, f)}`, 'Осталось – ?'],
      podskazka: 'Уменьшите число испечённых пирожков на число съеденных.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – осталось на блюде.`],
      otvet: ans,
      otvetPolnyy: `На блюде ${so(ans, 'остался', 'осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `Съели ${b}`],
    });
  }),
  sum2('g2-summa-10', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 22 : 40);
    const b = ri(rng, 5, 16);
    const lish = ri(rng, 3, 9);
    const ans = a + b;
    const f = ['карась', 'карася', 'карасей'];
    return mk({
      uslovie: `На рыбалке за утро поймали ${ch(a, ['карася', 'карася', 'карасей'])}, а вечером ещё ${ch(b, ['карася', 'карася', 'карасей'])}. Удочек у рыбаков было ${lish}. Сколько всего карасей поймали за день?`,
      kratkaya: [`Утро – ${ch(a, f)}`, `Вечер – ${ch(b, f)}`, 'Всего – ?'],
      podskazka: 'В условии есть лишнее число: оно не относится к количеству рыбы.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – поймали за весь день.`],
      otvet: ans,
      otvetPolnyy: `За день поймали ${ch(ans, ['карася', 'карася', 'карасей'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Утро: ${a}`, `Вечер: ${b}`],
    });
  }),
  sum2('g2-summa-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 32 : 40, u === 1 ? 45 : 75);
    const b = ri(rng, 6, 15);
    const c = ri(rng, 5, 14);
    const ans = a - b - c;
    const f = ['доска', 'доски', 'досок'];
    return mk({
      uslovie: `На стройку привезли ${ch(a, ['доску', 'доски', 'досок'])}. На забор ушло ${ch(b, f)}, а на скамейку – ${ch(c, f)}. Сколько досок осталось?`,
      kratkaya: [`Привезли – ${ch(a, f)}`, `Расход – ${b} и ${c}`, 'Осталось – ?'],
      podskazka: 'Сначала сложите два расхода или вычитайте их по очереди.',
      shagi: [`1) ${fmt(b)} + ${fmt(c)} = ${fmt(b + c)} (${skl(b + c, f)}) – израсходовали всего.`, `2) ${fmt(a)} − ${fmt(b + c)} = ${fmt(ans)} (${skl(ans, f)}) – осталось.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Осталась', 'Осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было ${a}`, `Ушло ${b + c}`],
    });
  }),
  sum2('g2-summa-12', 'sravn', '', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 20 : 32);
    const b = ri(rng, 6, 15);
    const c = ri(rng, 4, a + b - 5);
    const v1 = a + b;
    const ans = Math.abs(v1 - c);
    const f = ['ракушка', 'ракушки', 'ракушек'];
    return mk({
      uslovie: `В первом аквариуме ${so(a, 'лежала', 'лежало')} ${ch(a, f)}, туда положили ещё ${ch(b, ['ракушку', 'ракушки', 'ракушек'])}. Во втором аквариуме ${ch(c, f)}. На сколько больше ракушек стало в первом аквариуме, чем во втором?`,
      kratkaya: [`1-й – ${a} + ${b}`, `2-й – ${ch(c, f)}`, 'На сколько больше – ?'],
      podskazka: 'Сначала найдите, сколько ракушек стало в первом аквариуме, потом сравните со вторым.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(v1)} (${skl(v1, f)}) – стало в первом аквариуме.`, `2) ${fmt(v1)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `В первом аквариуме на ${ch(ans, ['ракушку', 'ракушки', 'ракушек'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${v1}`, `2-й: ${c}`],
    });
  }),
];

// 2. На … больше / меньше (12 сюжетов)
const BOLSHE_NA = [
  sum2('g2-bolshe-na-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 18 : 34);
    const d = ri(rng, 3, u === 1 ? 9 : 15);
    const ans = a + d;
    const f = ['журнал', 'журнала', 'журналов'];
    return mk({
      uslovie: `В библиотеке на верхней полке ${ch(a, f)}, а на нижней – на ${ch(d, f)} больше. Сколько журналов на нижней полке?`,
      kratkaya: [`Верхняя – ${ch(a, f)}`, `Нижняя – на ${d} больше`, 'Нижняя – ?'],
      podskazka: '«На больше» означает прибавить разницу.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – на нижней полке.`],
      otvet: ans,
      otvetPolnyy: `На нижней полке ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Верх: ${a}`, `Низ: +${d}`],
    });
  }),
  sum2('g2-bolshe-na-02', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 14 : 22, u === 1 ? 30 : 52);
    const d = ri(rng, 4, 12);
    const ans = a - d;
    const f = ['помидор', 'помидора', 'помидоров'];
    return mk({
      uslovie: `С первой грядки собрали ${ch(a, f)}, а со второй – на ${ch(d, f)} меньше. Сколько помидоров собрали со второй грядки?`,
      kratkaya: [`1-я грядка – ${ch(a, f)}`, `2-я – на ${d} меньше`, '2-я – ?'],
      podskazka: '«На меньше» означает вычесть разницу из первого числа.',
      shagi: [`1) ${fmt(a)} − ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – со второй грядки.`],
      otvet: ans,
      otvetPolnyy: `Со второй грядки собрали ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: −${d}`],
    });
  }),
  sum2('g2-bolshe-na-03', 'pryamoy', '', (rng, u) => {
    const [n1, n2] = pickTwo(rng, VSE_IMENA);
    const a = ri(rng, 9, u === 1 ? 18 : 30);
    const d = ri(rng, 3, 11);
    const ans = a + d;
    const f = ['узор', 'узора', 'узоров'];
    return mk({
      uslovie: `В кружке ${n1} ${rodGl(n1, 'вырезал', 'вырезала')} ${ch(a, f)}, а ${n2} – на ${ch(d, f)} больше. Сколько узоров у ${IMENA_ROD[n2]}?`,
      kratkaya: [`${n1} – ${ch(a, f)}`, `${n2} – на ${d} больше`, `${n2} – ?`],
      podskazka: 'Увеличьте число узоров первого ученика на заданную разницу.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – у ${IMENA_ROD[n2]}.`],
      otvet: ans,
      otvetPolnyy: `У ${IMENA_ROD[n2]} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${n1}: ${a}`, `+${d}`],
    });
  }),
  sum2('g2-bolshe-na-04', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 16 : 24, u === 1 ? 30 : 48);
    const d = ri(rng, 5, 13);
    const ans = a - d;
    const f = ['метр', 'метра', 'метров'];
    return mk({
      uslovie: `Пловец утром проплыл в бассейне ${ch(a, f)}, а вечером – на ${ch(d, f)} меньше. Сколько метров проплыл пловец вечером?`,
      kratkaya: [`Утро – ${ch(a, f)}`, `Вечер – на ${d} меньше`, 'Вечер – ?'],
      podskazka: 'Вычтите разницу из утреннего результата.',
      shagi: [`1) ${fmt(a)} − ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – проплыл вечером.`],
      otvet: ans,
      otvetPolnyy: `Вечером пловец проплыл ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Утро: ${a}`, `−${d}`],
    });
  }),
  sum2('g2-bolshe-na-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 7, u === 1 ? 19 : 35);
    const d = ri(rng, 4, 14);
    const ans = a + d;
    const f = ['гвоздь', 'гвоздя', 'гвоздей'];
    return mk({
      uslovie: `В мастерской для рамки взяли ${ch(a, f)}, а для полки – на ${ch(d, f)} больше. Сколько гвоздей ушло на полку?`,
      kratkaya: [`Рамка – ${ch(a, f)}`, `Полка – на ${d} больше`, 'Полка – ?'],
      podskazka: 'На полку ушло больше, значит нужно сложить.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – ушло на полку.`],
      otvet: ans,
      otvetPolnyy: `На полку ушло ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Рамка: ${a}`, `+${d}`],
    });
  }),
  sum2('g2-bolshe-na-06', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 18 : 28, u === 1 ? 32 : 50);
    const d = ri(rng, 4, 14);
    const ans = a - d;
    const f = ['шаг', 'шага', 'шагов'];
    return mk({
      uslovie: `От палатки до родника ${ch(a, f)}, а до мостика – на ${ch(d, f)} меньше. Сколько шагов от палатки до мостика?`,
      kratkaya: [`Родник – ${ch(a, f)}`, `Мостик – на ${d} меньше`, 'Мостик – ?'],
      podskazka: 'До мостика короче, значит вычитаем.',
      shagi: [`1) ${fmt(a)} − ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – до мостика.`],
      otvet: ans,
      otvetPolnyy: `До мостика ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Родник: ${a}`, `−${d}`],
    });
  }),
  sum2('g2-bolshe-na-07', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 22 : 38);
    const d = ri(rng, 3, 12);
    const ans = a + d;
    const f = ['письмо', 'письма', 'писем'];
    return mk({
      uslovie: `Утром на почте рассортировали ${ch(a, f)}, а днём – на ${ch(d, f)} больше. Сколько писем рассортировали днём?`,
      kratkaya: [`Утро – ${ch(a, f)}`, `День – на ${d} больше`, 'День – ?'],
      podskazka: 'Прибавьте разницу к утреннему числу писем.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – днём.`],
      otvet: ans,
      otvetPolnyy: `Днём рассортировали ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Утро: ${a}`, `+${d}`],
    });
  }),
  sum2('g2-bolshe-na-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 15 : 25, u === 1 ? 29 : 46);
    const d = ri(rng, 5, 11);
    const ans = a - d;
    const f = ['ложка', 'ложки', 'ложек'];
    return mk({
      uslovie: `Маленьких ложек в ящике ${a}, а больших – на ${d} меньше. Сколько больших ложек в ящике?`,
      kratkaya: [`Маленьких – ${ch(a, f)}`, `Больших – на ${d} меньше`, 'Больших – ?'],
      podskazka: 'Найдите разность двух чисел.',
      shagi: [`1) ${fmt(a)} − ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – больших.`],
      otvet: ans,
      otvetPolnyy: `Больших ложек в ящике ${ans}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Мал.: ${a}`, `−${d}`],
    });
  }),
  sum2('g2-bolshe-na-09', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 16 : 29);
    const d = ri(rng, 3, 10);
    const ans = a + d;
    const f = ['птица', 'птицы', 'птиц'];
    return mk({
      uslovie: `В зоопарке в первом вольере ${ch(a, f)}, а во втором – на ${ch(d, f)} больше. Сколько птиц во втором вольере?`,
      kratkaya: [`1-й вольер – ${ch(a, f)}`, `2-й – на ${d} больше`, '2-й – ?'],
      podskazka: 'Во втором вольере птиц больше, значит складываем.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – во втором вольере.`],
      otvet: ans,
      otvetPolnyy: `Во втором вольере ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${a}`, `+${d}`],
    });
  }),
  sum2('g2-bolshe-na-10', 'obratnaya', '', (rng, u) => {
    const b = ri(rng, 14, u === 1 ? 22 : 34);
    const d = ri(rng, 4, 12);
    const ans = b - d;
    const f = ['рулон', 'рулона', 'рулонов'];
    return mk({
      uslovie: `Для ремонта школьного коридора купили ${ch(b, f)} обоев. Это на ${ch(d, f)} больше, чем для класса. Сколько рулонов обоев купили для класса?`,
      kratkaya: [`Коридор – ${ch(b, f)}`, `Это на ${d} больше, чем для класса`, 'Класс – ?'],
      podskazka: 'Для коридора купили больше, значит для класса – меньше.',
      shagi: [`1) ${fmt(b)} − ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – для класса.`],
      otvet: ans,
      otvetPolnyy: `Для класса купили ${ch(ans, f)} обоев`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Коридор: ${b}`, `Класс: ?`],
    });
  }),
  sum2('g2-bolshe-na-11', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 12, u === 1 ? 24 : 38);
    const d = ri(rng, 3, 9);
    const lish = ri(rng, 2, 6);
    const ans = a + d;
    const f = ['прыжок', 'прыжка', 'прыжков'];
    return mk({
      uslovie: `В спортзале за ${lish} мин Игорь сделал ${ch(a, f)} на скакалке, а Миша – на ${ch(d, f)} больше. Сколько прыжков сделал Миша?`,
      kratkaya: [`Игорь – ${ch(a, f)}`, `Миша – на ${d} больше`, 'Миша – ?'],
      podskazka: 'Число минут здесь не участвует в вычислении.',
      shagi: [`1) ${fmt(a)} + ${fmt(d)} = ${fmt(ans)} (${skl(ans, f)}) – сделал Миша.`],
      otvet: ans,
      otvetPolnyy: `Миша сделал ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Игорь: ${a}`, `+${d}`],
    });
  }),
  sum2('g2-bolshe-na-12', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 16 : 26);
    const d = ri(rng, 3, 9);
    const b = a + d;
    const ans = a + b;
    const f = ['саженец', 'саженца', 'саженцев'];
    return mk({
      uslovie: `У школы посадили ${ch(a, f)} берёзы, а клёна – на ${ch(d, f)} больше. Сколько всего саженцев посадили?`,
      kratkaya: [`Берёзы – ${ch(a, f)}`, `Клёны – на ${d} больше`, 'Всего – ?'],
      podskazka: 'Сначала узнайте число саженцев клёна, затем сложите оба вида.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(d)} = ${fmt(b)} (${skl(b, f)}) – клёна.`,
        `2) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – посадили всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `Всего посадили ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Берёзы: ${a}`, `Клёны: ${b}`],
    });
  }),
];

// 3. Сравнение (на сколько больше / меньше) (12 сюжетов)
const SRAVNENIE = [
  sum2('g2-sravnenie-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 14 : 25, u === 1 ? 28 : 54);
    const b = ri(rng, 6, a - 3);
    const ans = a - b;
    const f = ['сказка', 'сказки', 'сказок'];
    return mk({
      uslovie: `В книге для чтения ${ch(a, f)} о природе и ${ch(b, f)} о путешествиях. На сколько больше сказок о природе?`,
      kratkaya: [`О природе – ${ch(a, f)}`, `О путешествиях – ${ch(b, f)}`, 'На сколько больше – ?'],
      podskazka: 'Чтобы узнать, на сколько одно число больше другого, вычтите меньшее из большего.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Сказок о природе на ${ans} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Природа: ${a}`, `Путеш.: ${b}`],
    });
  }),
  sum2('g2-sravnenie-02', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 16 : 28, u === 1 ? 32 : 60);
    const b = ri(rng, 7, a - 4);
    const ans = a - b;
    const f = ['кабачок', 'кабачка', 'кабачков'];
    return mk({
      uslovie: `С первой грядки сняли ${ch(a, f)}, а со второй – ${ch(b, f)}. На сколько меньше кабачков на второй грядке?`,
      kratkaya: [`1-я – ${ch(a, f)}`, `2-я – ${ch(b, f)}`, 'На сколько меньше – ?'],
      podskazka: 'Сравнение всегда выполняется вычитанием из большего числа.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Кабачков на второй грядке на ${ans} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: ${b}`],
    });
  }),
  sum2('g2-sravnenie-03', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, u === 1 ? 18 : 26, u === 1 ? 34 : 52);
    const b = ri(rng, 8, a - 3);
    const ans = a - b;
    const f = ['место', 'места', 'мест'];
    return mk({
      uslovie: `В большом автобусе ${ch(a, f)}, а в маленьком – ${ch(b, f)}. На сколько мест больше в большом автобусе?`,
      kratkaya: [`Большой – ${ch(a, f)}`, `Микро – ${ch(b, f)}`, 'Разница – ?'],
      podskazka: 'Найдите разность между числом мест в двух автобусах.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `В большом автобусе на ${ch(ans, f)} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Бол.: ${a}`, `Микро: ${b}`],
    });
  }),
  sum2('g2-sravnenie-04', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 14, u === 1 ? 26 : 45);
    const b = ri(rng, 5, a - 3);
    const ans = a - b;
    const f = ['деталь', 'детали', 'деталей'];
    return mk({
      uslovie: `В мастерской Коля выпилил ${ch(a, f)}, а Петя – ${ch(b, f)}. На сколько деталей больше выпилил Коля?`,
      kratkaya: [`Коля – ${ch(a, f)}`, `Петя – ${ch(b, f)}`, 'Разница – ?'],
      podskazka: 'Вычтите результат Пети из результата Коли.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Коля выпилил на ${ch(ans, f)} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Коля: ${a}`, `Петя: ${b}`],
    });
  }),
  sum2('g2-sravnenie-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 15, u === 1 ? 29 : 49);
    const b = ri(rng, 6, a - 4);
    const ans = a - b;
    const f = ['скамейка', 'скамейки', 'скамеек'];
    return mk({
      uslovie: `В большом парке ${ch(a, f)}, а в маленьком – ${ch(b, f)}. На сколько скамеек меньше в маленьком парке?`,
      kratkaya: [`Большой – ${ch(a, f)}`, `Малый – ${ch(b, f)}`, 'Разница – ?'],
      podskazka: 'Вычтите меньшее число из большего.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `В маленьком парке на ${ch(ans, ['скамейку', 'скамейки', 'скамеек'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Бол.: ${a}`, `Мал.: ${b}`],
    });
  }),
  sum2('g2-sravnenie-06', 'pryamoy', '', (rng, u) => {
    const [n1, n2] = pickTwo(rng, VSE_IMENA);
    const a = ri(rng, 13, u === 1 ? 25 : 42);
    const b = ri(rng, 4, a - 3);
    const ans = a - b;
    const f = ['рисунок', 'рисунка', 'рисунков'];
    return mk({
      uslovie: `На выставку в кружке ${n1} ${rodGl(n1, 'принёс', 'принесла')} ${ch(a, f)}, а ${n2} – ${ch(b, f)}. На сколько меньше рисунков у ${IMENA_ROD[n2]}?`,
      kratkaya: [`${n1} – ${ch(a, f)}`, `${n2} – ${ch(b, f)}`, 'На сколько меньше – ?'],
      podskazka: 'Чтобы сравнить два числа, из большего вычтите меньшее.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `У ${IMENA_ROD[n2]} на ${ch(ans, f)} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`${n1}: ${a}`, `${n2}: ${b}`],
    });
  }),
  sum2('g2-sravnenie-07', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 20, u === 1 ? 30 : 40);
    const b = ri(rng, 9, a - 5);
    const ans = a - b;
    const f = ['ряд', 'ряда', 'рядов'];
    return mk({
      uslovie: `В большом зале театра ${ch(a, f)}, а в малом – ${ch(b, f)}. На сколько рядов больше в большом зале?`,
      kratkaya: [`Большой – ${ch(a, f)}`, `Малый – ${ch(b, f)}`, 'Разница – ?'],
      podskazka: 'Сравните два зала с помощью вычитания.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `В большом зале на ${ch(ans, f)} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Бол.: ${a}`, `Мал.: ${b}`],
    });
  }),
  sum2('g2-sravnenie-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 16, u === 1 ? 28 : 48);
    const b = ri(rng, 5, a - 3);
    const ans = a - b;
    const f = ['банка', 'банки', 'банок'];
    return mk({
      uslovie: `Для ремонта школы купили ${ch(a, ['банку', 'банки', 'банок'])} белой краски и ${ch(b, ['банку', 'банки', 'банок'])} синей. На сколько больше купили банок белой краски, чем синей?`,
      kratkaya: [`Белая – ${ch(a, f)}`, `Синяя – ${ch(b, f)}`, 'На сколько больше – ?'],
      podskazka: 'Вычтите число банок синей краски из числа белой.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Белой краски купили на ${ch(ans, ['банку', 'банки', 'банок'])} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Белая: ${a}`, `Синяя: ${b}`],
    });
  }),
  sum2('g2-sravnenie-09', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 18, u === 1 ? 30 : 50);
    const b = ri(rng, 7, a - 4);
    const ans = a - b;
    const f = ['окунь', 'окуня', 'окуней'];
    return mk({
      uslovie: `На рыбалке в первом ведре ${ch(a, f)}, а во втором – ${ch(b, f)}. На сколько меньше окуней во втором ведре?`,
      kratkaya: [`1-е ведро – ${ch(a, f)}`, `2-е ведро – ${ch(b, f)}`, 'Разница – ?'],
      podskazka: 'Отнимите меньшее число от большего.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Во втором ведре на ${ch(ans, ['окуня', 'окуня', 'окуней'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-е: ${a}`, `2-е: ${b}`],
    });
  }),
  sum2('g2-sravnenie-10', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 17, u === 1 ? 28 : 44);
    const b = ri(rng, 6, a - 3);
    const lish = ri(rng, 4, 12);
    const ans = a - b;
    const f = ['посылка', 'посылки', 'посылок'];
    return mk({
      uslovie: `На почту привезли ${ch(a, ['посылку', 'посылки', 'посылок'])} и ${ch(b, ['бандероль', 'бандероли', 'бандеролей'])}. Пустых коробок на складе было ${lish}. На сколько больше привезли посылок, чем бандеролей?`,
      kratkaya: [`Посылки – ${a}`, `Бандероли – ${b}`, 'Разница – ?'],
      podskazka: 'Пустые коробки сравнивать не нужно.',
      shagi: [`1) ${fmt(a)} − ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Посылок привезли на ${ans} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Посылки: ${a}`, `Банд.: ${b}`],
    });
  }),
  sum2('g2-sravnenie-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 18 : 28);
    const b = ri(rng, 5, 14);
    const c = ri(rng, 6, a + b - 4);
    const sum = a + b;
    const ans = sum - c;
    const f = ['обруч', 'обруча', 'обручей'];
    return mk({
      uslovie: `В спортзале красных обручей ${a}, синих – ${b}, а зелёных – ${c}. На сколько красных и синих обручей вместе больше, чем зелёных?`,
      kratkaya: [`Кр. и син. – ${a} и ${b}`, `Зелёных – ${c}`, 'Разница – ?'],
      podskazka: 'Сначала сложите красные и синие обручи, затем сравните с зелёными.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(sum)} (${skl(sum, f)}) – красных и синих.`,
        `2) ${fmt(sum)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – на столько больше.`,
      ],
      otvet: ans,
      otvetPolnyy: `Красных и синих обручей вместе на ${ans} больше, чем зелёных`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Кр.+син.: ${sum}`, `Зел.: ${c}`],
    });
  }),
  sum2('g2-sravnenie-12', 'sravn', '', (rng, u) => {
    const a = ri(rng, 12, u === 1 ? 20 : 32);
    const b = ri(rng, 7, 15);
    const c = ri(rng, 8, a - 3);
    const ans = a - c;
    const f = ['ступенька', 'ступеньки', 'ступенек'];
    return mk({
      uslovie: `От школьного холла до библиотеки ${ch(a, f)}, до столовой – ${ch(b, f)}, а до спортзала – ${ch(c, f)}. На сколько ступенек меньше до спортзала, чем до библиотеки?`,
      kratkaya: [`До библиотеки – ${a}`, `Спортзал – ${c}`, 'Разница – ?'],
      podskazka: 'Выделите только две величины из вопроса: путь до библиотеки и путь до спортзала.',
      shagi: [`1) ${fmt(a)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `До спортзала на ${ch(ans, ['ступеньку', 'ступеньки', 'ступенек'])} меньше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Библ.: ${a}`, `Спортзал: ${c}`],
    });
  }),
];

// 4. Неизвестное слагаемое (12 сюжетов)
const SLAGAEMOE = [
  sum2('g2-slagaemoe-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 7, u === 1 ? 15 : 28);
    const b = ri(rng, 6, u === 1 ? 14 : 26);
    const tot = a + b;
    const f = ['учебник', 'учебника', 'учебников'];
    return mk({
      uslovie: `В библиотечной стопке ${ch(tot, f)}. Из них ${ch(a, f)} по математике, а остальные по чтению. Сколько учебников по чтению?`,
      kratkaya: [`Всего – ${ch(tot, f)}`, `Математика – ${a}`, 'Чтение – ?'],
      podskazka: 'Чтобы найти неизвестное слагаемое, вычтите известное из суммы.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – по чтению.`],
      otvet: b,
      otvetPolnyy: `В стопке ${ch(b, f)} по чтению`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Матем.: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-02', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 16 : 30);
    const b = ri(rng, 5, u === 1 ? 15 : 25);
    const tot = a + b;
    const f = ['куст', 'куста', 'кустов'];
    return mk({
      uslovie: `На двух грядках растёт ${ch(tot, f)} смородины. На первой грядке ${ch(a, f)}. Сколько кустов на второй грядке?`,
      kratkaya: [`Всего – ${tot}`, `1-я грядка – ${a}`, '2-я – ?'],
      podskazka: 'Из общего числа вычтите число кустов на первой грядке.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – на второй грядке.`],
      otvet: b,
      otvetPolnyy: `На второй грядке ${ch(b, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `1-я: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-03', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 9, u === 1 ? 18 : 32);
    const b = ri(rng, 6, u === 1 ? 16 : 24);
    const tot = a + b;
    const f = ['школьник', 'школьника', 'школьников'];
    return mk({
      uslovie: `В автобусе ${so(tot, 'едет', 'едут')} ${ch(tot, f)}. Из них ${ch(a, f)} из 2 «А», а остальные из 2 «Б». Сколько школьников из 2 «Б»?`,
      kratkaya: [`Всего – ${tot}`, `2 «А» – ${a}`, '2 «Б» – ?'],
      podskazka: 'Найдите вторую часть, вычитая первую из целого.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – из 2 «Б».`],
      otvet: b,
      otvetPolnyy: `Из 2 «Б» ${so(b, 'едет', 'едут')} ${ch(b, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `2 «А»: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-04', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 15 : 27);
    const b = ri(rng, 7, u === 1 ? 14 : 25);
    const tot = a + b;
    const f = ['шуруп', 'шурупа', 'шурупов'];
    return mk({
      uslovie: `В коробке ${ch(tot, f)}. Коротких шурупов ${a}, остальные длинные. Сколько длинных шурупов в коробке?`,
      kratkaya: [`Всего – ${tot}`, `Коротких – ${a}`, 'Длинных – ?'],
      podskazka: 'Отнимите короткие шурупы от общего количества.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – длинных.`],
      otvet: b,
      otvetPolnyy: `Длинных шурупов в коробке ${b}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Кор.: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 17 : 29);
    const b = ri(rng, 5, u === 1 ? 14 : 22);
    const tot = a + b;
    const f = ['поделка', 'поделки', 'поделок'];
    return mk({
      uslovie: `Для выставки кружок сделал ${ch(tot, ['поделку', 'поделки', 'поделок'])}. Поделок из бумаги ${a}, остальные из глины. Сколько поделок из глины?`,
      kratkaya: [`Всего – ${tot}`, `Из бумаги – ${a}`, 'Из глины – ?'],
      podskazka: 'Чтобы найти неизвестное слагаемое, из суммы вычтите известное.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – из глины.`],
      otvet: b,
      otvetPolnyy: `Из глины сделали ${ch(b, ['поделку', 'поделки', 'поделок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Бумага: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-06', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 7, u === 1 ? 16 : 28);
    const b = ri(rng, 6, u === 1 ? 15 : 24);
    const tot = a + b;
    const f = ['палатка', 'палатки', 'палаток'];
    return mk({
      uslovie: `В походе на поляне поставили ${ch(tot, ['палатку', 'палатки', 'палаток'])}. Жёлтых палаток ${a}, остальные синие. Сколько синих палаток на поляне?`,
      kratkaya: [`Всего – ${tot}`, `Жёлтых – ${a}`, 'Синих – ?'],
      podskazka: 'Вычтите жёлтые палатки из общего числа.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – синих.`],
      otvet: b,
      otvetPolnyy: `Синих палаток на поляне ${b}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Жёлт.: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-07', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 9, u === 1 ? 18 : 31);
    const b = ri(rng, 5, u === 1 ? 14 : 23);
    const tot = a + b;
    const f = ['марка', 'марки', 'марок'];
    return mk({
      uslovie: `На почте в альбоме ${ch(tot, f)}. Марок с цветами ${a}, остальные с птицами. Сколько марок с птицами?`,
      kratkaya: [`Всего – ${tot}`, `С цветами – ${a}`, 'С птицами – ?'],
      podskazka: 'Найдите недостающую часть суммы вычитанием.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – с птицами.`],
      otvet: b,
      otvetPolnyy: `Марок с птицами в альбоме ${b}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Цветы: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 15 : 27);
    const b = ri(rng, 7, u === 1 ? 16 : 26);
    const tot = a + b;
    const f = ['тарелка', 'тарелки', 'тарелок'];
    return mk({
      uslovie: `На кухне в шкафу ${ch(tot, f)}. Глубоких тарелок ${a}, остальные мелкие. Сколько мелких тарелок в шкафу?`,
      kratkaya: [`Всего – ${tot}`, `Глубоких – ${a}`, 'Мелких – ?'],
      podskazka: 'Из всей посуды вычтите глубокие тарелки.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – мелких.`],
      otvet: b,
      otvetPolnyy: `Мелких тарелок в шкафу ${b}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Глуб.: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-09', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 14 : 25);
    const b = ri(rng, 8, u === 1 ? 15 : 28);
    const tot = a + b;
    const f = ['кирпич', 'кирпича', 'кирпичей'];
    return mk({
      uslovie: `На стройку привезли ${ch(tot, f)}. На первую стенку ${so(a, 'ушёл', 'ушло')} ${ch(a, f)}, остальные – на вторую. Сколько кирпичей пошло на вторую стенку?`,
      kratkaya: [`Всего – ${tot}`, `1-я стена – ${a}`, '2-я стена – ?'],
      podskazka: 'Вычтите число кирпичей первой стены из общего количества.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – на вторую стенку.`],
      otvet: b,
      otvetPolnyy: `На вторую стенку ${so(b, 'пошёл', 'пошло')} ${ch(b, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `1-я: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-10', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 7, u === 1 ? 15 : 24);
    const b = ri(rng, 6, u === 1 ? 15 : 24);
    const tot = a + b;
    const lish = ri(rng, 2, 5);
    const f = ['актёр', 'актёра', 'актёров'];
    return mk({
      uslovie: `В спектакле ${so(tot, 'участвует', 'участвуют')} ${ch(tot, f)}. Взрослых актёров ${a}, остальные – дети. За спектакль декорации меняют ${ch(lish, ['раз', 'раза', 'раз'])}. Сколько детей участвует в спектакле?`,
      kratkaya: [`Всего – ${tot}`, `Взрослых – ${a}`, 'Детей – ?'],
      podskazka: 'В условии есть лишнее число: оно не относится к актёрам.',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – дети.`],
      otvet: b,
      otvetPolnyy: `В спектакле ${so(b, 'участвует', 'участвуют')} ${ch(b, ['ребёнок', 'ребёнка', 'детей'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Взр.: ${a}`],
    });
  }),
  sum2('g2-slagaemoe-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 5, 14);
    const b = ri(rng, 6, 15);
    const c = ri(rng, 6, 16);
    const tot = a + b + c;
    const f = ['рыбка', 'рыбки', 'рыбок'];
    return mk({
      uslovie: `В аквариуме зоопарка ${ch(tot, f)}. Из них ${a} красных, ${b} жёлтых, остальные полосатые. Сколько полосатых рыбок в аквариуме?`,
      kratkaya: [`Всего – ${tot}`, `Кр. – ${a}, жёлт. – ${b}`, 'Полосатых – ?'],
      podskazka: 'Сначала сложите красных и жёлтых рыбок, потом вычтите из общего числа.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – красных и жёлтых.`,
        `2) ${fmt(tot)} − ${fmt(a + b)} = ${fmt(c)} (${skl(c, f)}) – полосатых.`,
      ],
      otvet: c,
      otvetPolnyy: `Полосатых рыбок в аквариуме ${c}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${tot}`, `Кр.+жёлт.: ${a + b}`],
    });
  }),
  sum2('g2-slagaemoe-12', 'obratnaya', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 18 : 30);
    const b = ri(rng, 6, u === 1 ? 14 : 24);
    const tot = a + b;
    const f = ['крючок', 'крючка', 'крючков'];
    return mk({
      uslovie: `У рыбака ${so(a, 'был', 'было')} ${ch(a, f)}. После покупки новых у него ${so(tot, 'стал', 'стало')} ${ch(tot, f)}. Сколько крючков купил рыбак?`,
      kratkaya: [`Было – ${a}`, `Купил – ?`, `Стало – ${tot}`],
      podskazka: 'Сколько нужно прибавить к первому числу, чтобы получить итоговое?',
      shagi: [`1) ${fmt(tot)} − ${fmt(a)} = ${fmt(b)} (${skl(b, f)}) – купил рыбак.`],
      otvet: b,
      otvetPolnyy: `Рыбак купил ${ch(b, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Стало: ${tot}`, `Было: ${a}`],
    });
  }),
];

// 5. Неизвестное уменьшаемое (12 сюжетов)
const UMENSHAEMOE = [
  sum2('g2-umenshaemoe-01', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 14 : 25);
    const b = ri(rng, 7, u === 1 ? 18 : 32);
    const ans = a + b;
    const f = ['бинт', 'бинта', 'бинтов'];
    return mk({
      uslovie: `Из коробки в медпункте взяли ${ch(a, f)}, после чего в ней ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько бинтов было в коробке сначала?`,
      kratkaya: [`Было – ?`, `Взяли – ${a}`, `Осталось – ${b}`],
      podskazka: 'Чтобы найти неизвестное уменьшаемое, сложите вычитаемое и остаток.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – было сначала.`],
      otvet: ans,
      otvetPolnyy: `В коробке сначала ${so(ans, 'был', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Взяли: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-02', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 15 : 24);
    const b = ri(rng, 8, u === 1 ? 18 : 30);
    const ans = a + b;
    const f = ['книга', 'книги', 'книг'];
    return mk({
      uslovie: `С полки в библиотеке выдали ${ch(a, ['книгу', 'книги', 'книг'])}, после этого там ${so(b, 'осталась', 'осталось')} ${ch(b, f)}. Сколько книг стояло на полке до выдачи?`,
      kratkaya: [`Было – ?`, `Выдали – ${a}`, `Осталось – ${b}`],
      podskazka: 'Целое «было» равно сумме выданных и оставшихся книг.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – стояло сначала.`],
      otvet: ans,
      otvetPolnyy: `До выдачи на полке ${so(ans, 'стояла', 'стояло')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Выдали: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-03', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 4, u === 1 ? 12 : 22);
    const b = ri(rng, 8, u === 1 ? 18 : 30);
    const ans = a + b;
    const f = ['огурец', 'огурца', 'огурцов'];
    return mk({
      uslovie: `С грядки сорвали ${ch(a, f)}, а на ней ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько огурцов выросло на грядке?`,
      kratkaya: [`Росло – ?`, `Сорвали – ${a}`, `Осталось – ${b}`],
      podskazka: 'Сложите сорванные и оставшиеся огурцы.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – выросло на грядке.`],
      otvet: ans,
      otvetPolnyy: `На грядке ${so(ans, 'вырос', 'выросло')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Сорвали: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-04', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 12 : 20);
    const b = ri(rng, 9, u === 1 ? 20 : 34);
    const ans = a + b;
    const f = ['человек', 'человека', 'человек'];
    return mk({
      uslovie: `На остановке из автобуса вышли ${ch(a, f)}, и в нём ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько человек ехало в автобусе?`,
      kratkaya: [`Ехало – ?`, `Вышли – ${a}`, `Осталось – ${b}`],
      podskazka: 'Чтобы узнать начальное число, сложите вышедших и оставшихся.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – ехало сначала.`],
      otvet: ans,
      otvetPolnyy: `В автобусе ${so(ans, 'ехал', 'ехало')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Вышли: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-05', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 14 : 26);
    const b = ri(rng, 7, u === 1 ? 18 : 28);
    const ans = a + b;
    const f = ['плитка', 'плитки', 'плиток'];
    return mk({
      uslovie: `Во время ремонта уложили ${ch(a, ['плитку', 'плитки', 'плиток'])}, и в коробке ${so(b, 'осталась', 'осталось')} ${ch(b, f)}. Сколько плиток было в коробке?`,
      kratkaya: [`Было – ?`, `Уложили – ${a}`, `Осталось – ${b}`],
      podskazka: 'Объедините уложенные и оставшиеся плитки.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – было в коробке.`],
      otvet: ans,
      otvetPolnyy: `В коробке ${so(ans, 'была', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Уложили: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-06', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 15 : 23);
    const b = ri(rng, 7, u === 1 ? 17 : 29);
    const ans = a + b;
    const f = ['шарик', 'шарика', 'шариков'];
    return mk({
      uslovie: `После праздника в театре раздали ${ch(a, f)}, и в связке ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько шариков было в связке?`,
      kratkaya: [`Было – ?`, `Раздали – ${a}`, `Осталось – ${b}`],
      podskazka: 'Сложите розданные и оставшиеся шарики.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – было в связке.`],
      otvet: ans,
      otvetPolnyy: `В связке ${so(ans, 'был', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Раздали: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-07', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 6, u === 1 ? 13 : 24);
    const b = ri(rng, 6, u === 1 ? 16 : 27);
    const ans = a + b;
    const f = ['открытка', 'открытки', 'открыток'];
    return mk({
      uslovie: `На почте купили ${ch(a, ['открытку', 'открытки', 'открыток'])}, и на витрине ${so(b, 'осталась', 'осталось')} ${ch(b, f)}. Сколько открыток было на витрине сначала?`,
      kratkaya: [`Было – ?`, `Купили – ${a}`, `Осталось – ${b}`],
      podskazka: 'Чтобы найти целое, сложите части.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – было на витрине.`],
      otvet: ans,
      otvetPolnyy: `На витрине ${so(ans, 'была', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Купили: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-08', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 4, u === 1 ? 11 : 19);
    const b = ri(rng, 8, u === 1 ? 16 : 28);
    const ans = a + b;
    const f = ['сырник', 'сырника', 'сырников'];
    return mk({
      uslovie: `За завтраком съели ${ch(a, f)}, и на тарелке ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько сырников лежало на тарелке?`,
      kratkaya: [`Лежало – ?`, `Съели – ${a}`, `Осталось – ${b}`],
      podskazka: 'Сложите количество съеденных и оставшихся.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – было на тарелке.`],
      otvet: ans,
      otvetPolnyy: `На тарелке ${so(ans, 'лежал', 'лежало')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Съели: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-09', 'pryamoy', '', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 12 : 21);
    const b = ri(rng, 8, u === 1 ? 17 : 29);
    const ans = a + b;
    const f = ['скакалка', 'скакалки', 'скакалок'];
    return mk({
      uslovie: `В спортзале выдали ${ch(a, ['скакалку', 'скакалки', 'скакалок'])}, и на крючке ${so(b, 'осталась', 'осталось')} ${ch(b, f)}. Сколько скакалок висело на крючке?`,
      kratkaya: [`Висело – ?`, `Выдали – ${a}`, `Осталось – ${b}`],
      podskazka: 'Чтобы найти уменьшаемое, прибавьте остаток к вычитаемому.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – висело сначала.`],
      otvet: ans,
      otvetPolnyy: `На крючке ${so(ans, 'висела', 'висело')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Выдали: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-10', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 12 : 20);
    const b = ri(rng, 6, u === 1 ? 16 : 26);
    const lish = ri(rng, 2, 7);
    const ans = a + b;
    return mk({
      uslovie: `Из садка рыбак отпустил ${ch(a, ['рыбку', 'рыбки', 'рыбок'])}, и там ${so(b, 'осталась', 'осталось')} ${ch(b, ['рыбка', 'рыбки', 'рыбок'])}. Рыбалка длилась ${ch(lish, ['час', 'часа', 'часов'])}. Сколько рыбок было в садке сначала?`,
      kratkaya: [`Было – ?`, `Отпустил – ${a}`, `Осталось – ${b}`],
      podskazka: 'Число вёдер не нужно для ответа.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, ['рыбка', 'рыбки', 'рыбок'])}) – было сначала.`],
      otvet: ans,
      otvetPolnyy: `В садке сначала ${so(ans, 'была', 'было')} ${ch(ans, ['рыбка', 'рыбки', 'рыбок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Отп.: ${a}`, `Ост.: ${b}`],
    });
  }),
  sum2('g2-umenshaemoe-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 4, 11);
    const b = ri(rng, 5, 12);
    const c = ri(rng, 6, 15);
    const ans = a + b + c;
    const f = ['брусок', 'бруска', 'брусков'];
    return mk({
      uslovie: `В мастерской на шкатулку ушло ${ch(a, f)}, на подставку – ${ch(b, f)}, и ещё ${so(c, 'остался', 'осталось')} ${ch(c, f)}. Сколько брусков было в ящике сначала?`,
      kratkaya: [`Было – ?`, `Ушло – ${a} и ${b}`, `Осталось – ${c}`],
      podskazka: 'Сложите все три части: два расхода и остаток.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – израсходовали.`,
        `2) ${fmt(a + b)} + ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – было сначала.`,
      ],
      otvet: ans,
      otvetPolnyy: `В ящике сначала ${so(ans, 'был', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Ушло: ${a + b}`, `Ост.: ${c}`],
    });
  }),
  sum2('g2-umenshaemoe-12', 'obratnaya', '', (rng, u) => {
    const a = ri(rng, 7, 16);
    const b = ri(rng, 8, 22);
    const ans = a + b;
    const f = ['лист', 'листа', 'листов'];
    return mk({
      uslovie: `Когда в кружке раздали ${ch(a, f)} картона, в пачке ${so(b, 'остался', 'осталось')} ${ch(b, f)}. Сколько листов картона лежало в пачке сначала?`,
      kratkaya: [`Лежало – ?`, `Раздали – ${a}`, `Осталось – ${b}`],
      podskazka: 'Чтобы найти начальное число листов, сложите розданные и оставшиеся.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – лежало в пачке.`],
      otvet: ans,
      otvetPolnyy: `В пачке сначала ${so(ans, 'лежал', 'лежало')} ${ch(ans, f)} картона`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Разд.: ${a}`, `Ост.: ${b}`],
    });
  }),
];

// 6. Неизвестное вычитаемое (12 сюжетов)
const VYCHITAEMOE = [
  sum2('g2-vychitaemoe-01', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 6, u === 1 ? 15 : 26);
    const v = ri(rng, 5, u === 1 ? 14 : 24);
    const bylo = ost + v;
    const f = ['тетрадь', 'тетради', 'тетрадей'];
    return mk({
      uslovie: `В школе на столе ${so(bylo, 'лежала', 'лежало')} ${ch(bylo, f)}. Несколько тетрадей раздали ученикам, и ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько тетрадей раздали?`,
      kratkaya: [`Было – ${bylo}`, `Раздали – ?`, `Осталось – ${ost}`],
      podskazka: 'Чтобы найти неизвестное вычитаемое, вычтите остаток из уменьшаемого.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – раздали ученикам.`],
      otvet: v,
      otvetPolnyy: `Ученикам раздали ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-02', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 7, u === 1 ? 16 : 25);
    const v = ri(rng, 6, u === 1 ? 15 : 23);
    const bylo = ost + v;
    const f = ['ромашка', 'ромашки', 'ромашек'];
    return mk({
      uslovie: `На клумбе ${so(bylo, 'цвела', 'цвело')} ${ch(bylo, f)}. Часть из них срезали для букета, и ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько ромашек срезали?`,
      kratkaya: [`Цвело – ${bylo}`, `Срезали – ?`, `Осталось – ${ost}`],
      podskazka: 'Вычтите оставшиеся цветы из тех, что были сначала.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – срезали.`],
      otvet: v,
      otvetPolnyy: `Для букета срезали ${ch(v, ['ромашку', 'ромашки', 'ромашек'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-03', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 5, u === 1 ? 14 : 24);
    const v = ri(rng, 6, u === 1 ? 13 : 22);
    const bylo = ost + v;
    const f = ['маска', 'маски', 'масок'];
    return mk({
      uslovie: `В медпункте ${so(bylo, 'была', 'было')} ${ch(bylo, f)}. Часть использовали, и ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько масок использовали?`,
      kratkaya: [`Было – ${bylo}`, `Использовали – ?`, `Осталось – ${ost}`],
      podskazka: 'Найдите разность между начальным числом и остатком.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – использовали.`],
      otvet: v,
      otvetPolnyy: `Использовали ${ch(v, ['маску', 'маски', 'масок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-04', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 6, u === 1 ? 15 : 26);
    const v = ri(rng, 5, u === 1 ? 12 : 20);
    const bylo = ost + v;
    const f = ['сухарик', 'сухарика', 'сухариков'];
    return mk({
      uslovie: `В поход взяли пакет, в котором ${so(bylo, 'был', 'было')} ${ch(bylo, f)}. После привала ${so(ost, 'остался', 'осталось')} ${ch(ost, f)}. Сколько сухариков съели на привале?`,
      kratkaya: [`Было – ${bylo}`, `Съели – ?`, `Осталось – ${ost}`],
      podskazka: 'Отнимите остаток от начального количества.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – съели.`],
      otvet: v,
      otvetPolnyy: `На привале съели ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-05', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 8, u === 1 ? 18 : 28);
    const v = ri(rng, 5, u === 1 ? 13 : 21);
    const bylo = ost + v;
    const f = ['конверт', 'конверта', 'конвертов'];
    return mk({
      uslovie: `На почте в стопке ${so(bylo, 'лежал', 'лежало')} ${ch(bylo, f)}. После продажи ${so(ost, 'остался', 'осталось')} ${ch(ost, f)}. Сколько конвертов продали?`,
      kratkaya: [`Было – ${bylo}`, `Продали – ?`, `Осталось – ${ost}`],
      podskazka: 'Чтобы найти вычитаемое, из уменьшаемого вычтите разность.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – продали.`],
      otvet: v,
      otvetPolnyy: `На почте продали ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-06', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 7, u === 1 ? 16 : 27);
    const v = ri(rng, 6, u === 1 ? 14 : 24);
    const bylo = ost + v;
    const f = ['валик', 'валика', 'валиков'];
    return mk({
      uslovie: `Для ремонта на склад привезли ${ch(bylo, f)}. Мастера взяли часть, и ${so(ost, 'остался', 'осталось')} ${ch(ost, f)}. Сколько валиков взяли мастера?`,
      kratkaya: [`Было – ${bylo}`, `Взяли – ?`, `Осталось – ${ost}`],
      podskazka: 'Вычтите оставшиеся валики из общего числа.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – взяли мастера.`],
      otvet: v,
      otvetPolnyy: `Мастера взяли ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-07', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 6, u === 1 ? 15 : 25);
    const v = ri(rng, 7, u === 1 ? 16 : 26);
    const bylo = ost + v;
    const f = ['гантель', 'гантели', 'гантелей'];
    return mk({
      uslovie: `В спортзале на стойке ${so(bylo, 'была', 'было')} ${ch(bylo, f)}. Когда часть разобрали, ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько гантелей разобрали?`,
      kratkaya: [`Было – ${bylo}`, `Разобрали – ?`, `Осталось – ${ost}`],
      podskazka: 'Из начального количества вычтите то, что осталось на стойке.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – разобрали.`],
      otvet: v,
      otvetPolnyy: `Разобрали ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-08', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 8, u === 1 ? 16 : 28);
    const v = ri(rng, 6, u === 1 ? 14 : 20);
    const bylo = ost + v;
    const f = ['пряник', 'пряника', 'пряников'];
    return mk({
      uslovie: `На кухне в вазе ${so(bylo, 'был', 'было')} ${ch(bylo, f)}. После чаепития ${so(ost, 'остался', 'осталось')} ${ch(ost, f)}. Сколько пряников съели за чаепитием?`,
      kratkaya: [`Было – ${bylo}`, `Съели – ?`, `Осталось – ${ost}`],
      podskazka: 'Отнимите остаток в вазе от начального числа пряников.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – съели.`],
      otvet: v,
      otvetPolnyy: `За чаепитием съели ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-09', 'pryamoy', '', (rng, u) => {
    const ost = ri(rng, 7, u === 1 ? 15 : 24);
    const v = ri(rng, 6, u === 1 ? 13 : 22);
    const bylo = ost + v;
    const f = ['морковка', 'морковки', 'морковок'];
    return mk({
      uslovie: `В зоопарк привезли ${ch(bylo, ['морковку', 'морковки', 'морковок'])}. После кормления кроликов ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько морковок дали кроликам?`,
      kratkaya: [`Привезли – ${bylo}`, `Дали – ?`, `Осталось – ${ost}`],
      podskazka: 'Вычтите оставшиеся морковки из привезённых.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – дали кроликам.`],
      otvet: v,
      otvetPolnyy: `Кроликам дали ${ch(v, ['морковку', 'морковки', 'морковок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-10', 'lishnee', '', (rng, u) => {
    const ost = ri(rng, 6, u === 1 ? 14 : 24);
    const v = ri(rng, 5, u === 1 ? 13 : 21);
    const bylo = ost + v;
    const lish = ri(rng, 2, 6);
    const f = ['гвоздь', 'гвоздя', 'гвоздей'];
    return mk({
      uslovie: `На стройке в ${lish} банках ${so(bylo, 'лежал', 'лежало')} ${ch(bylo, f)}. Когда часть забрали, ${so(ost, 'остался', 'осталось')} ${ch(ost, f)}. Сколько гвоздей забрали?`,
      kratkaya: [`Было – ${bylo}`, `Забрали – ?`, `Осталось – ${ost}`],
      podskazka: 'Количество банок в решении не используется.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – забрали.`],
      otvet: v,
      otvetPolnyy: `Забрали ${ch(v, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-11', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 6, 14);
    const b = ri(rng, 5, 13);
    const ost = ri(rng, 5, 12);
    const bylo = a + b + ost;
    const f = ['кресло', 'кресла', 'кресел'];
    return mk({
      uslovie: `В зале театра ${ch(bylo, f)}. Сначала зрители заняли ${ch(a, f)}, потом ещё несколько, и свободных кресел осталось ${ost}. Сколько всего кресел заняли зрители?`,
      kratkaya: [`Было – ${bylo}`, `Заняли – ?`, `Осталось – ${ost}`],
      podskazka: 'Найдите, сколько всего кресел заняли: вычтите свободные из общего числа.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(a + b)} (${skl(a + b, f)}) – заняли всего.`],
      otvet: a + b,
      otvetPolnyy: `Зрители заняли ${ch(a + b, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
  sum2('g2-vychitaemoe-12', 'obratnaya', '', (rng, u) => {
    const ost = ri(rng, 5, 14);
    const v = ri(rng, 6, 18);
    const bylo = ost + v;
    const f = ['кружка', 'кружки', 'кружек'];
    return mk({
      uslovie: `В школьной столовой на полке ${so(bylo, 'стояла', 'стояло')} ${ch(bylo, f)}. Когда часть унесли мыть, на полке ${so(ost, 'осталась', 'осталось')} ${ch(ost, f)}. Сколько кружек унесли?`,
      kratkaya: [`Было – ${bylo}`, `Унесли – ?`, `Осталось – ${ost}`],
      podskazka: 'Вычтите оставшиеся кружки из тех, что были.',
      shagi: [`1) ${fmt(bylo)} − ${fmt(ost)} = ${fmt(v)} (${skl(v, f)}) – унесли.`],
      otvet: v,
      otvetPolnyy: `Мыть унесли ${ch(v, ['кружку', 'кружки', 'кружек'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${bylo}`, `Ост.: ${ost}`],
    });
  }),
];

// 7. Составные в 2 действия (12 сюжетов)
const DVA_DEYSTVIYA = [
  sum2('g2-dva-deystviya-01', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 22 : 38);
    const b = ri(rng, 4, Math.min(12, a - 2));
    const c = ri(rng, 5, 15);
    const ans = a - b + c;
    const f = ['человек', 'человека', 'человек'];
    return mk({
      uslovie: `В автобусе ${so(a, 'ехал', 'ехали')} ${ch(a, f)}. На остановке ${ch(b, f)} вышли, а ${ch(c, f)} вошли. Сколько человек стало в автобусе?`,
      kratkaya: [`Было – ${a}`, `Вышли – ${b}`, `Вошли – ${c}`],
      podskazka: 'Сначала вычтите тех, кто вышел, потом прибавьте вошедших.',
      shagi: [
        `1) ${fmt(a)} − ${fmt(b)} = ${fmt(a - b)} (${skl(a - b, f)}) – осталось после выхода.`,
        `2) ${fmt(a - b)} + ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – стало в автобусе.`,
      ],
      otvet: ans,
      otvetPolnyy: `В автобусе ${so(ans, 'стал', 'стало')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${a}`, `−${b} +${c}`],
    });
  }),
  sum2('g2-dva-deystviya-02', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 8, u === 1 ? 16 : 26);
    const d = ri(rng, 3, 9);
    const b = a + d;
    const ans = a + b;
    const f = ['саженец', 'саженца', 'саженцев'];
    return mk({
      uslovie: `В первом ряду школьного сада посадили ${ch(a, f)}, во втором – на ${d} больше. Сколько всего саженцев посадили?`,
      kratkaya: [`1-й ряд – ${a}`, `2-й – на ${d} больше`, 'Всего – ?'],
      podskazka: 'Сначала узнайте число саженцев во втором ряду, затем сложите оба ряда.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(d)} = ${fmt(b)} (${skl(b, f)}) – во втором ряду.`,
        `2) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – всего посадили.`,
      ],
      otvet: ans,
      otvetPolnyy: `Всего посадили ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${a}`, `2-й: ${b}`],
    });
  }),
  sum2('g2-dva-deystviya-03', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 14, u === 1 ? 26 : 44);
    const d = ri(rng, 4, 10);
    const b = a - d;
    const ans = a + b;
    const f = ['кукла', 'куклы', 'кукол'];
    return mk({
      uslovie: `В театре на одной полке ${ch(a, f)}, а на другой – на ${d} меньше. Сколько кукол на обеих полках?`,
      kratkaya: [`1-я – ${a}`, `2-я – на ${d} меньше`, 'Всего – ?'],
      podskazka: 'Сначала найдите число кукол на второй полке вычитанием, потом сложите.',
      shagi: [
        `1) ${fmt(a)} − ${fmt(d)} = ${fmt(b)} (${skl(b, f)}) – на второй полке.`,
        `2) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – всего на полках.`,
      ],
      otvet: ans,
      otvetPolnyy: `На обеих полках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${a}`, `2-я: ${b}`],
    });
  }),
  sum2('g2-dva-deystviya-04', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 9, 20);
    const b = ri(rng, 6, 15);
    const c = ri(rng, 4, a + b - 5);
    const ans = a + b - c;
    const f = ['журнал', 'журнала', 'журналов'];
    return mk({
      uslovie: `В библиотеку привезли детские и спортивные журналы: детских – ${a}, спортивных – ${b}. До вечера выдали ${ch(c, f)}. Сколько журналов осталось?`,
      kratkaya: [`Привезли – ${a} и ${b}`, `Выдали – ${c}`, 'Осталось – ?'],
      podskazka: 'Сложите все привезённые журналы, затем вычтите выданные.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – привезли всего.`,
        `2) ${fmt(a + b)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – осталось.`,
      ],
      otvet: ans,
      otvetPolnyy: `В библиотеке ${so(ans, 'остался', 'осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${a + b}`, `Выдали: ${c}`],
    });
  }),
  sum2('g2-dva-deystviya-05', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 32, u === 1 ? 48 : 72);
    const b = ri(rng, 6, 15);
    const c = ri(rng, 5, 14);
    const ans = a - b - c;
    const f = ['плитка', 'плитки', 'плиток'];
    return mk({
      uslovie: `Для ремонта привезли ${ch(a, ['плитку', 'плитки', 'плиток'])}. В первый день уложили ${ch(b, ['плитку', 'плитки', 'плиток'])}, во второй – ${ch(c, ['плитку', 'плитки', 'плиток'])}. Сколько плиток осталось уложить?`,
      kratkaya: [`Было – ${a}`, `Уложили – ${b} и ${c}`, 'Осталось – ?'],
      podskazka: 'Найдите сумму уложенных плиток за два дня, потом вычтите из общего числа.',
      shagi: [
        `1) ${fmt(b)} + ${fmt(c)} = ${fmt(b + c)} (${skl(b + c, f)}) – уложили за два дня.`,
        `2) ${fmt(a)} − ${fmt(b + c)} = ${fmt(ans)} (${skl(ans, f)}) – осталось.`,
      ],
      otvet: ans,
      otvetPolnyy: `Осталось уложить ${ch(ans, ['плитку', 'плитки', 'плиток'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${a}`, `Ушло: ${b + c}`],
    });
  }),
  sum2('g2-dva-deystviya-06', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 8, 18);
    const b = ri(rng, 7, 15);
    const c = ri(rng, 5, 12);
    const ans = a + b + c;
    const f = ['посылка', 'посылки', 'посылок'];
    return mk({
      uslovie: `На почту утром принесли ${ch(a, f)}, днём – ${ch(b, f)}, а вечером – ${ch(c, f)}. Сколько всего посылок принесли за день?`,
      kratkaya: [`Утро – ${a}`, `День – ${b}`, `Вечер – ${c}`],
      podskazka: 'Сложите все три числа по порядку.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – утром и днём.`,
        `2) ${fmt(a + b)} + ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – за весь день.`,
      ],
      otvet: ans,
      otvetPolnyy: `За день принесли ${ch(ans, ['посылку', 'посылки', 'посылок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`У+Д: ${a + b}`, `Веч.: ${c}`],
    });
  }),
  sum2('g2-dva-deystviya-07', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 10, 22);
    const d = ri(rng, 3, 8);
    const b = a + d;
    const ans = a + b;
    const f = ['тарелка', 'тарелки', 'тарелок'];
    return mk({
      uslovie: `Мелких тарелок на кухне вымыли ${a}, а глубоких – на ${d} больше. Сколько всего тарелок вымыли?`,
      kratkaya: [`Мелких – ${a}`, `Глубоких – на ${d} больше`, 'Всего – ?'],
      podskazka: 'Сначала найдите число глубоких тарелок, потом сложите обе группы.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(d)} = ${fmt(b)} (${skl(b, f)}) – глубоких.`,
        `2) ${fmt(a)} + ${fmt(b)} = ${fmt(ans)} (${skl(ans, f)}) – вымыли всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `Всего вымыли ${ch(ans, ['тарелку', 'тарелки', 'тарелок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Мел.: ${a}`, `Глуб.: ${b}`],
    });
  }),
  sum2('g2-dva-deystviya-08', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 16, 30);
    const b = ri(rng, 5, 11);
    const c = ri(rng, 4, 12);
    const ans = a - b + c;
    const f = ['рыбка', 'рыбки', 'рыбок'];
    return mk({
      uslovie: `В пруду зоопарка ${so(a, 'плавала', 'плавало')} ${ch(a, f)}. Из них ${ch(b, f)} пересадили в другой пруд, а потом в этот пруд выпустили ещё ${ch(c, ['рыбку', 'рыбки', 'рыбок'])}. Сколько рыбок стало в пруду?`,
      kratkaya: [`Было – ${a}`, `Убрали – ${b}`, `Добавили – ${c}`],
      podskazka: 'Вычтите пересаженных рыбок, затем прибавьте новых.',
      shagi: [
        `1) ${fmt(a)} − ${fmt(b)} = ${fmt(a - b)} (${skl(a - b, f)}) – осталось.`,
        `2) ${fmt(a - b)} + ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – стало в пруду.`,
      ],
      otvet: ans,
      otvetPolnyy: `В пруду ${so(ans, 'стала', 'стало')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Было: ${a}`, `−${b} +${c}`],
    });
  }),
  sum2('g2-dva-deystviya-09', 'dvashaga', '', (rng, u) => {
    const a = ri(rng, 12, 24);
    const b = ri(rng, 6, 12);
    const c = ri(rng, 3, a + b - 4);
    const ans = a + b - c;
    const f = ['деталь', 'детали', 'деталей'];
    return mk({
      uslovie: `В мастерской изготовили деревянные и пластмассовые детали: деревянных – ${a}, пластмассовых – ${b}. Для модели взяли ${ch(c, f)}. Сколько деталей осталось?`,
      kratkaya: [`Изготовили – ${a} и ${b}`, `Собрали – ${c}`, 'Осталось – ?'],
      podskazka: 'Узнайте общее число деталей, потом вычтите использованные.',
      shagi: [`1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – всего изготовили.`, `2) ${fmt(a + b)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – осталось.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Осталась', 'Осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${a + b}`, `Собр.: ${c}`],
    });
  }),
  sum2('g2-dva-deystviya-10', 'lishnee', '', (rng, u) => {
    const a = ri(rng, 8, 16);
    const b = ri(rng, 6, 14);
    const c = ri(rng, 4, 10);
    const lish = ri(rng, 2, 5);
    const ans = a + b - c;
    const f = ['мяч', 'мяча', 'мячей'];
    return mk({
      uslovie: `В спортзале на ${lish} полках лежали волейбольные и футбольные мячи: волейбольных – ${a}, футбольных – ${b}. На урок взяли ${ch(c, f)}. Сколько мячей осталось на полках?`,
      kratkaya: [`Было – ${a} и ${b}`, `Взяли – ${c}`, 'Осталось – ?'],
      podskazka: 'Число полок не нужно для решения задачи.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)} (${skl(a + b, f)}) – всего было.`,
        `2) ${fmt(a + b)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – осталось.`,
      ],
      otvet: ans,
      otvetPolnyy: `На полках ${so(ans, 'остался', 'осталось')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${a + b}`, `Взяли: ${c}`],
    });
  }),
  sum2('g2-dva-deystviya-11', 'sravn', '', (rng, u) => {
    const a = ri(rng, 9, 18);
    const b = ri(rng, 6, 13);
    const c = ri(rng, 4, 9);
    const d = ri(rng, 3, a + b - c - 2);
    const v1 = a + b;
    const v2 = c + d;
    const ans = v1 - v2;
    const f = ['крючок', 'крючка', 'крючков'];
    return mk({
      uslovie: `У рыбака в первой коробке больших крючков ${a}, а маленьких – ${b}. Во второй коробке больших крючков ${c}, а маленьких – ${d}. На сколько крючков больше в первой коробке?`,
      kratkaya: [`1-я – ${a} + ${b}`, `2-я – ${c} + ${d}`, 'Разница – ?'],
      podskazka: 'Сначала найдите сумму в каждой коробке, затем сравните.',
      shagi: [
        `1) ${fmt(a)} + ${fmt(b)} = ${fmt(v1)} (${skl(v1, f)}) – в первой.`,
        `2) ${fmt(c)} + ${fmt(d)} = ${fmt(v2)} (${skl(v2, f)}) – во второй.`,
        `3) ${fmt(v1)} − ${fmt(v2)} = ${fmt(ans)} (${skl(ans, f)}) – разница.`,
      ],
      otvet: ans,
      otvetPolnyy: `В первой коробке на ${ch(ans, f)} больше`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-я: ${v1}`, `2-я: ${v2}`],
    });
  }),
  sum2('g2-dva-deystviya-12', 'obratnaya', '', (rng, u) => {
    const b = ri(rng, 6, 14);
    const c = ri(rng, 5, 13);
    const ost = ri(rng, 8, 20);
    const ans = ost + b - c;
    const f = ['турист', 'туриста', 'туристов'];
    return mk({
      uslovie: `В лагере отдыхали туристы. Утром ${b} из них ушли в поход, а потом приехали ещё ${c}. После этого в лагере ${so(ost, 'стал', 'стало')} ${ch(ost, f)}. Сколько туристов было в лагере сначала?`,
      kratkaya: [`Было – ?`, `Ушли – ${b}, приехали – ${c}`, `Стало – ${ost}`],
      podskazka: 'Идите с конца: верните ушедших (+) и уберите приехавших (−).',
      shagi: [`1) ${fmt(ost)} + ${fmt(b)} = ${fmt(ost + b)} (${skl(ost + b, f)}) – были сначала и приехали потом.`, `2) ${fmt(ost + b)} − ${fmt(c)} = ${fmt(ans)} (${skl(ans, f)}) – были сначала.`],
      otvet: ans,
      otvetPolnyy: `Сначала в лагере ${so(ans, 'был', 'было')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Стало: ${ost}`, `Было: ?`],
    });
  }),
];

// 8. Периметр фигур (12 сюжетов)
const PERIMETR2 = [
  sum2('g2-perimetr2-01', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 15 : 20);
    const b = ri(rng, 8, a - 1);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Длина прямоугольной рамки для фото ${a} см, а ширина ${b} см. Найдите периметр рамки.`,
      kratkaya: [`a = ${a} см`, `b = ${b} см`, 'P – ?'],
      podskazka: 'Сложите длину и ширину, затем умножьте сумму на 2.',
      shagi: [`1) ${a} + ${b} = ${a + b} (см) – полупериметр.`, `2) ${a + b} · 2 = ${ans} (см) – периметр рамки.`],
      otvet: ans,
      otvetPolnyy: `Периметр рамки равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${b} см`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-02', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 10, u === 1 ? 15 : 24);
    const ans = a * 4;
    return mk({
      uslovie: `Сторона квадратной салфетки ${a} см. Какой периметр у этой салфетки?`,
      kratkaya: [`Сторона = ${a} см`, 'Фигура – квадрат', 'P – ?'],
      podskazka: 'У квадрата 4 равные стороны.',
      shagi: [`1) ${a} · 4 = ${ans} (см) – периметр салфетки.`],
      otvet: ans,
      otvetPolnyy: `Периметр салфетки равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${a} см`],
      svgRazm: [a, a],
    });
  }),
  sum2('g2-perimetr2-03', 'pryamoy', 'м', (rng, u) => {
    const a = ri(rng, 5, u === 1 ? 10 : 18);
    const b = ri(rng, 2, a - 1);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Длина грядки ${a} м, а ширина ${b} м. Сколько метров ленты нужно, чтобы оградить грядку по периметру?`,
      kratkaya: [`a = ${a} м`, `b = ${b} м`, 'P – ?'],
      podskazka: 'Оградить по периметру – значит найти сумму длин всех четырёх сторон.',
      shagi: [`1) ${a} + ${b} = ${a + b} (м) – сумма двух сторон.`, `2) ${a + b} · 2 = ${ans} (м) – периметр грядки.`],
      otvet: ans,
      otvetPolnyy: `Нужно ${ans}\u00a0м ленты`,
      ed: 'м',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-04', 'pryamoy', 'дм', (rng, u) => {
    const a = ri(rng, 4, 12);
    const b = ri(rng, 2, a - 1);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Прямоугольный коврик у двери имеет длину ${a} дм и ширину ${b} дм. Найдите периметр коврика.`,
      kratkaya: [`a = ${a} дм`, `b = ${b} дм`, 'P – ?'],
      podskazka: 'Периметр прямоугольника равен удвоенной сумме длины и ширины.',
      shagi: [`1) ${a} + ${b} = ${a + b} (дм) – длина и ширина вместе.`, `2) ${a + b} · 2 = ${ans} (дм) – периметр.`],
      otvet: ans,
      otvetPolnyy: `Периметр коврика равен ${ans}\u00a0дм`,
      ed: 'дм',
      svgTip: 'pryam',
      svgMetki: [`${a} дм`, `${b} дм`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-05', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 4, 11);
    const b = ri(rng, 4, 11);
    const c = ri(rng, Math.max(4, Math.abs(a - b) + 1), Math.min(11, a + b - 1));
    const ans = a + b + c;
    return mk({
      uslovie: `Стороны треугольного флажка равны ${a} см, ${b} см и ${c} см. Найдите его периметр.`,
      kratkaya: [`Стороны: ${a}, ${b}, ${c} см`, 'P – ?'],
      podskazka: 'Периметр треугольника – сумма длин трёх его сторон.',
      shagi: [`1) ${a} + ${b} + ${c} = ${ans} (см) – периметр треугольника.`],
      otvet: ans,
      otvetPolnyy: `Периметр флажка равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${a} + ${b}`, `+ ${c} см`],
    });
  }),
  sum2('g2-perimetr2-06', 'pryamoy', 'м', (rng, u) => {
    const a = ri(rng, 2, 5);
    const ans = a * 4;
    return mk({
      uslovie: `Песочница имеет форму квадрата со стороной ${a} м. Найдите длину бортика вокруг всей песочницы.`,
      kratkaya: [`Сторона = ${a} м`, '4 равные стороны', 'P – ?'],
      podskazka: 'Умножьте длину одной стороны на 4.',
      shagi: [`1) ${a} · 4 = ${ans} (м) – длина бортика.`],
      otvet: ans,
      otvetPolnyy: `Длина бортика равна ${ans}\u00a0м`,
      ed: 'м',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${a} м`],
      svgRazm: [a, a],
    });
  }),
  sum2('g2-perimetr2-07', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 6, 15);
    const b = ri(rng, 3, a - 1);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `В мастерской вырезали прямоугольную табличку длиной ${a} см и шириной ${b} см. Найдите её периметр.`,
      kratkaya: [`a = ${a} см`, `b = ${b} см`, 'P – ?'],
      podskazka: 'Сложите две разные стороны и умножьте результат на 2.',
      shagi: [`1) (${a} + ${b}) · 2 = ${ans} (см) – периметр таблички.`],
      otvet: ans,
      otvetPolnyy: `Периметр таблички равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${b} см`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-08', 'pryamoy', 'м', (rng, u) => {
    const a = ri(rng, 8, 20);
    const b = ri(rng, 5, a - 2);
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Длина пола в спортзале ${a} м, ширина ${b} м. Найдите периметр пола.`,
      kratkaya: [`Длина – ${a} м`, `Ширина – ${b} м`, 'P – ?'],
      podskazka: 'У пола две длины и две ширины.',
      shagi: [`1) ${a} + ${b} = ${a + b} (м) – сумма длины и ширины.`, `2) ${a + b} · 2 = ${ans} (м) – периметр пола.`],
      otvet: ans,
      otvetPolnyy: `Периметр пола равен ${ans}\u00a0м`,
      ed: 'м',
      svgTip: 'pryam',
      svgMetki: [`${a} м`, `${b} м`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-09', 'pryamoy', 'см', (rng, u) => {
    const a = ri(rng, 5, 12);
    const ans = a * 3;
    return mk({
      uslovie: `Все стороны треугольной наклейки равны ${a} см. Найдите её периметр.`,
      kratkaya: [`3 стороны по ${a} см`, 'P – ?'],
      podskazka: 'Сложите три одинаковые стороны или умножьте на 3.',
      shagi: [`1) ${a} · 3 = ${ans} (см) – периметр наклейки.`],
      otvet: ans,
      otvetPolnyy: `Периметр наклейки равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'otrezki',
      svgMetki: [`${a} см`, '× 3 стороны'],
    });
  }),
  sum2('g2-perimetr2-10', 'obratnaya', 'см', (rng, u) => {
    const a = ri(rng, 4, 12);
    const p = a * 4;
    return mk({
      uslovie: `Периметр квадратной плитки равен ${p} см. Чему равна сторона этой плитки?`,
      kratkaya: [`P = ${p} см`, 'Квадрат – 4 стороны', 'a – ?'],
      podskazka: 'Разделите периметр квадрата на 4 равные стороны.',
      shagi: [`1) ${p} : 4 = ${a} (см) – сторона плитки.`],
      otvet: a,
      otvetPolnyy: `Сторона плитки равна ${a}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: ['? см', '? см'],
      svgRazm: [a, a],
    });
  }),
  sum2('g2-perimetr2-11', 'dvashaga', 'см', (rng, u) => {
    const a = ri(rng, 6, 14);
    const d = ri(rng, 2, 5);
    const b = a - d;
    const ans = (a + b) * 2;
    return mk({
      uslovie: `Длина прямоугольной открытки ${a} см, а ширина на ${d} см меньше. Найдите периметр открытки.`,
      kratkaya: [`a = ${a} см`, `b – на ${d} см меньше`, 'P – ?'],
      podskazka: 'Сначала найдите ширину открытки, потом вычислите периметр.',
      shagi: [`1) ${a} − ${d} = ${b} (см) – ширина открытки.`, `2) (${a} + ${b}) · 2 = ${ans} (см) – периметр открытки.`],
      otvet: ans,
      otvetPolnyy: `Периметр открытки равен ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a} см`, `${b} см`],
      svgRazm: [a, b],
    });
  }),
  sum2('g2-perimetr2-12', 'sravn', 'см', (rng, u) => {
    const a = ri(rng, 5, 10);
    const b = ri(rng, 3, a - 1);
    const k = ri(rng, 3, 7);
    const p1 = (a + b) * 2;
    const st = k * 4 === p1 ? k + 1 : k;
    const p2 = st * 4;
    const ans = Math.abs(p1 - p2);
    return mk({
      uslovie: `Стороны прямоугольной рамки равны ${a} см и ${b} см, а сторона квадратной рамки – ${st} см. На сколько сантиметров отличаются периметры этих рамок?`,
      kratkaya: [`Прямоуг.: ${a} и ${b} см`, `Квадрат: ${st} см`, 'Разница P – ?'],
      podskazka: 'Найдите оба периметра и вычтите меньший из большего.',
      shagi: [`1) (${a} + ${b}) · 2 = ${p1} (см) – периметр прямоугольника.`, `2) ${st} · 4 = ${p2} (см) – периметр квадрата.`, `3) ${Math.max(p1, p2)} − ${Math.min(p1, p2)} = ${ans} (см) – разница.`],
      otvet: ans,
      otvetPolnyy: `Периметры отличаются на ${ans}\u00a0см`,
      ed: 'см',
      svgTip: 'pryam',
      svgMetki: [`${a}×${b}`, `кв. ${k}`],
      svgRazm: [a, b],
    });
  }),
];

// 9. Время (часы и минуты) (12 сюжетов)
const VREMYA2 = [
  sum2('g2-vremya2-01', 'pryamoy', 'мин', (rng, u) => {
    const h = 1;
    const m = ri(rng, 10, 39);
    const ans = h * 60 + m;
    return mk({
      uslovie: `Спектакль в театре шёл ${ch(h, ['час', 'часа', 'часов'])} ${ch(m, ['минуту', 'минуты', 'минут'])}. Сколько это минут?`,
      kratkaya: [`Время – ${h} ч ${m} мин`, 'Перевести в мин'],
      podskazka: 'Вспомните: в 1 часе 60 минут.',
      shagi: [`1) ${h} · 60 = ${h * 60} (мин) – в ${h} ч.`, `2) ${h * 60} + ${m} = ${ans} (мин) – всего.`],
      otvet: ans,
      otvetPolnyy: `Спектакль шёл ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${h} ч = ${h * 60} мин`, `+${m} мин`],
    });
  }),
  sum2('g2-vremya2-02', 'pryamoy', 'мин', (rng, u) => {
    const h = 1;
    const m = ri(rng, 5, 39);
    const ans = h * 60 + m;
    return mk({
      uslovie: `Поездка на автобусе длилась ${ch(h, ['час', 'часа', 'часов'])} ${ch(m, ['минуту', 'минуты', 'минут'])}. Выразите время в минутах.`,
      kratkaya: [`Длительность – ${h} ч ${m} мин`, 'Всего минут – ?'],
      podskazka: 'Сначала переведите часы в минуты, затем прибавьте оставшиеся минуты.',
      shagi: [`1) ${h} · 60 = ${h * 60} (мин).`, `2) ${h * 60} + ${m} = ${ans} (мин).`],
      otvet: ans,
      otvetPolnyy: `Поездка длилась ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${h} ч`, `${m} мин`],
    });
  }),
  sum2('g2-vremya2-03', 'pryamoy', 'мин', (rng, u) => {
    const a = ri(rng, 20, 45);
    const b = ri(rng, 10, 30);
    const ans = a + b;
    return mk({
      uslovie: `В бассейне разминка длилась ${a} мин, а плавание – ${b} мин. Сколько всего минут длилась тренировка?`,
      kratkaya: [`Разминка – ${a} мин`, `Плавание – ${b} мин`, 'Всего – ?'],
      podskazka: 'Сложите время обеих частей тренировки.',
      shagi: [`1) ${a} + ${b} = ${ans} (мин) – вся тренировка.`],
      otvet: ans,
      otvetPolnyy: `Тренировка длилась ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${a} мин`, `${b} мин`],
    });
  }),
  sum2('g2-vremya2-04', 'pryamoy', 'мин', (rng, u) => {
    const a = ri(rng, 35, 55);
    const b = ri(rng, 10, 25);
    const ans = a - b;
    return mk({
      uslovie: `Занятие в школе длится ${a} мин. Прошло уже ${b} мин. Сколько минут осталось до звонка?`,
      kratkaya: [`Весь урок – ${a} мин`, `Прошло – ${b} мин`, 'Осталось – ?'],
      podskazka: 'Вычтите прошедшее время из всей длительности урока.',
      shagi: [`1) ${a} − ${b} = ${ans} (мин) – до звонка.`],
      otvet: ans,
      otvetPolnyy: `До звонка осталось ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${a}`, `Прошло: ${b}`],
    });
  }),
  sum2('g2-vremya2-05', 'pryamoy', 'мин', (rng, u) => {
    const m = ri(rng, 15, 45);
    const ans = 60 - m;
    return mk({
      uslovie: `Пирог на кухне печётся ровно 1 час. Прошло ${m} мин. Сколько минут осталось ждать?`,
      kratkaya: [`1 ч = 60 мин`, `Прошло – ${m} мин`, 'Осталось – ?'],
      podskazka: 'Переведите 1 час в минуты и вычтите прошедшие минуты.',
      shagi: [`1) 60 − ${m} = ${ans} (мин) – осталось печься.`],
      otvet: ans,
      otvetPolnyy: `Осталось ждать ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: ['60 мин', `Прошло: ${m}`],
    });
  }),
  sum2('g2-vremya2-06', 'pryamoy', 'мин', (rng, u) => {
    const h = ri(rng, 10, 35);
    const ans = 60 + h;
    return mk({
      uslovie: `Пешая прогулка в походе длилась на ${h} мин дольше, чем 1 час. Сколько минут длилась прогулка?`,
      kratkaya: [`Дольше 1 ч на ${h} мин`, 'Всего минут – ?'],
      podskazka: 'Вспомните, что в 1 часе 60 минут.',
      shagi: [`1) 60 + ${h} = ${ans} (мин) – длилась прогулка.`],
      otvet: ans,
      otvetPolnyy: `Прогулка длилась ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${h} ч`, '× 60 мин'],
    });
  }),
  sum2('g2-vremya2-07', 'pryamoy', 'мин', (rng, u) => {
    const a = ri(rng, 25, 40);
    const b = ri(rng, 15, 35);
    const ans = a + b;
    return mk({
      uslovie: `В кружке лепили фигурку ${a} мин и раскрашивали её ${b} мин. Сколько минут заняла вся работа?`,
      kratkaya: [`Лепка – ${a} мин`, `Раскраска – ${b} мин`, 'Всего – ?'],
      podskazka: 'Сложите время лепки и раскраски.',
      shagi: [`1) ${a} + ${b} = ${ans} (мин) – вся работа.`],
      otvet: ans,
      otvetPolnyy: `Вся работа заняла ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${a} мин`, `${b} мин`],
    });
  }),
  sum2('g2-vremya2-08', 'pryamoy', 'мин', (rng, u) => {
    const a = ri(rng, 10, 25);
    const b = ri(rng, 15, 30);
    const ans = a + b;
    return mk({
      uslovie: `На почте Оля простояла в очереди ${a} мин и ещё ${b} мин оформляла посылку. Сколько минут Оля провела на почте?`,
      kratkaya: [`Очередь – ${a} мин`, `Оформление – ${b} мин`, 'Всего – ?'],
      podskazka: 'Сложите оба отрезка времени.',
      shagi: [`1) ${a} + ${b} = ${ans} (мин) – на почте.`],
      otvet: ans,
      otvetPolnyy: `Оля провела на почте ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${a} мин`, `${b} мин`],
    });
  }),
  sum2('g2-vremya2-09', 'pryamoy', 'ч', (rng, u) => {
    const s = ri(rng, 9, 14);
    const d = ri(rng, 2, 5);
    const k = s + d;
    return mk({
      uslovie: `Экскурсия в зоопарк началась в ${s}:00 и закончилась в ${k}:00. Сколько часов длилась экскурсия?`,
      kratkaya: [`Начало – ${s}:00`, `Конец – ${k}:00`, 'Длительность – ?'],
      podskazka: 'Вычтите время начала из времени окончания.',
      shagi: [`1) ${k} − ${s} = ${d} (ч) – длилась экскурсия.`],
      otvet: d,
      otvetPolnyy: `Экскурсия длилась ${d}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: [`${s}:00`, `${k}:00`],
    });
  }),
  sum2('g2-vremya2-10', 'sravn', 'мин', (rng, u) => {
    const a = ri(rng, 40, 65);
    const b = ri(rng, 18, 35);
    const ans = a - b;
    return mk({
      uslovie: `Уборка в комнате заняла ${a} мин, а зарядка в спортзале – ${b} мин. На сколько минут дольше длилась уборка?`,
      kratkaya: [`Уборка – ${a} мин`, `Зарядка – ${b} мин`, 'Разница – ?'],
      podskazka: 'Вычтите меньшее время из большего.',
      shagi: [`1) ${a} − ${b} = ${ans} (мин) – разница.`],
      otvet: ans,
      otvetPolnyy: `Уборка длилась на ${ans}\u00a0мин дольше`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`${a} мин`, `${b} мин`],
    });
  }),
  sum2('g2-vremya2-11', 'dvashaga', 'мин', (rng, u) => {
    const h = 1;
    const m = ri(rng, 10, 25);
    const p = ri(rng, 15, 30);
    const ans = h * 60 + m - p;
    return mk({
      uslovie: `Рыбалка должна длиться ${h} ч ${m} мин. Прошло уже ${p} мин. Сколько минут осталось до конца рыбалки?`,
      kratkaya: [`Всего – ${h} ч ${m} мин`, `Прошло – ${p} мин`, 'Осталось – ?'],
      podskazka: 'Сначала переведите всё время в минуты, потом вычтите прошедшее.',
      shagi: [
        `1) ${h} · 60 + ${m} = ${h * 60 + m} (мин) – всего времени.`,
        `2) ${h * 60 + m} − ${p} = ${ans} (мин) – осталось.`,
      ],
      otvet: ans,
      otvetPolnyy: `Осталось ${ans}\u00a0мин`,
      ed: 'мин',
      svgTip: 'otrezki',
      svgMetki: [`Всего: ${h * 60 + m}`, `Прошло: ${p}`],
    });
  }),
  sum2('g2-vremya2-12', 'obratnaya', 'ч', (rng, u) => {
    const k = ri(rng, 12, 18);
    const d = ri(rng, 2, 4);
    const s = k - d;
    return mk({
      uslovie: `Мастерская работала ${d} ч и закрылась в ${k}:00. Во сколько часов открылась мастерская?`,
      kratkaya: [`Закрылась – ${k}:00`, `Работала – ${d} ч`, 'Открылась – ?'],
      podskazka: 'Отсчитайте длительность работы назад от времени закрытия.',
      shagi: [`1) ${k} − ${d} = ${s} (ч) – время открытия.`],
      otvet: s,
      otvetPolnyy: `Мастерская открылась в ${s}\u00a0ч`,
      ed: 'ч',
      svgTip: 'otrezki',
      svgMetki: ['Начало: ?', `${k}:00`],
    });
  }),
];

// 10. Деньги и сдача (12 сюжетов)
const DENGI2 = [
  sum2('g2-dengi2-01', 'pryamoy', 'руб.', (rng, u) => {
    const p = ri(rng, 25, 78);
    const ans = 100 - p;
    return mk({
      uslovie: `Катя купила блокнот за ${p} руб. и подала купюру 100 руб. Сколько рублей сдачи получит Катя?`,
      kratkaya: [`Дали – 100 руб.`, `Цена – ${p} руб.`, 'Сдача – ?'],
      podskazka: 'Чтобы найти сдачу, вычтите цену покупки из отданной суммы.',
      shagi: [`1) 100 − ${p} = ${ans} (руб.) – сдача.`],
      otvet: ans,
      otvetPolnyy: `Катя получит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['100 руб.', `Цена: ${p}`],
    });
  }),
  sum2('g2-dengi2-02', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 18, 45);
    const b = ri(rng, 15, 42);
    const ans = a + b;
    return mk({
      uslovie: `В школьном буфете сок стоит ${a} руб., а булочка – ${b} руб. Сколько стоят сок и булочка вместе?`,
      kratkaya: [`Сок – ${a} руб.`, `Булочка – ${b} руб.`, 'Вместе – ?'],
      podskazka: 'Сложите цены двух покупок.',
      shagi: [`1) ${a} + ${b} = ${ans} (руб.) – вся покупка.`],
      otvet: ans,
      otvetPolnyy: `Покупка стоит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Сок: ${a}`, `Бул.: ${b}`],
    });
  }),
  sum2('g2-dengi2-03', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 20, 48);
    const b = ri(rng, 12, 35);
    const ans = 100 - (a + b);
    return mk({
      uslovie: `На почте Миша купил марку за ${a} руб. и конверт за ${b} руб. Он заплатил 100 руб. Какую сдачу ему дадут?`,
      kratkaya: [`Марка – ${a} руб., конв. – ${b} руб.`, `Заплатил – 100 руб.`, 'Сдача – ?'],
      podskazka: 'Сначала сложите цены, затем вычтите сумму из 100 руб.',
      shagi: [
        `1) ${a} + ${b} = ${a + b} (руб.) – стоимость покупки.`,
        `2) 100 − ${a + b} = ${ans} (руб.) – сдача.`,
      ],
      otvet: ans,
      otvetPolnyy: `Мише дадут ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['100 руб.', `Покупка: ${a + b}`],
    });
  }),
  sum2('g2-dengi2-04', 'pryamoy', 'руб.', (rng, u) => {
    const p = ri(rng, 16, 42);
    const ans = 50 - p;
    return mk({
      uslovie: `Проезд в автобусе стоит ${p} руб. Лена дала водителю 50 руб. Сколько рублей сдачи вернёт водитель?`,
      kratkaya: [`Оплата – 50 руб.`, `Проезд – ${p} руб.`, 'Сдача – ?'],
      podskazka: 'Вычтите цену билета из 50 руб.',
      shagi: [`1) 50 − ${p} = ${ans} (руб.) – сдача.`],
      otvet: ans,
      otvetPolnyy: `Водитель вернёт ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['50 руб.', `Билет: ${p}`],
    });
  }),
  sum2('g2-dengi2-05', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 45, 85);
    const b = ri(rng, 20, a - 5);
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    const diff = hi - lo;
    return mk({
      uslovie: `В буфете театра пирожное стоит ${hi} руб., а сок – ${lo} руб. На сколько рублей пирожное дороже сока?`,
      kratkaya: [`Пирожное – ${hi} руб.`, `Сок – ${lo} руб.`, 'Разница – ?'],
      podskazka: 'Вычтите меньшую цену из большей.',
      shagi: [`1) ${hi} − ${lo} = ${diff} (руб.) – разница в цене.`],
      otvet: diff,
      otvetPolnyy: `Пирожное дороже сока на ${diff}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Пирож.: ${hi}`, `Сок: ${lo}`],
    });
  }),
  sum2('g2-dengi2-06', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 10, 35);
    const b = ri(rng, 12, 38);
    const ans = a + b;
    return mk({
      uslovie: `Для аптечки купили бинт за ${a} руб. и пластырь за ${b} руб. Сколько стоит вся покупка?`,
      kratkaya: [`Бинт – ${a} руб.`, `Пластырь – ${b} руб.`, 'Всего – ?'],
      podskazka: 'Сложите стоимость бинта и пластыря.',
      shagi: [`1) ${a} + ${b} = ${ans} (руб.) – всего.`],
      otvet: ans,
      otvetPolnyy: `Вся покупка стоит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${a} руб.`, `${b} руб.`],
    });
  }),
  sum2('g2-dengi2-07', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 25, 65);
    const b = ri(rng, 15, 45);
    const ans = a + b;
    return mk({
      uslovie: `Для кружка купили краски за ${a} руб. и кисть за ${b} руб. Какова вся стоимость покупки?`,
      kratkaya: [`Краски – ${a} руб.`, `Кисть – ${b} руб.`, 'Всего – ?'],
      podskazka: 'Выполните сложение двух цен.',
      shagi: [`1) ${a} + ${b} = ${ans} (руб.) – стоимость покупки.`],
      otvet: ans,
      otvetPolnyy: `Вся покупка стоит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${a} руб.`, `${b} руб.`],
    });
  }),
  sum2('g2-dengi2-08', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 62, 95);
    const ans = 100 - a;
    return mk({
      uslovie: `Пакет молока стоит ${a} руб. Света дала продавцу 100 руб. Сколько рублей сдачи она получит?`,
      kratkaya: [`Было – 100 руб.`, `Молоко – ${a} руб.`, 'Сдача – ?'],
      podskazka: 'Из 100 руб. вычтите цену молока.',
      shagi: [`1) 100 − ${a} = ${ans} (руб.) – сдача.`],
      otvet: ans,
      otvetPolnyy: `Света получит ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['100 руб.', `Молоко: ${a}`],
    });
  }),
  sum2('g2-dengi2-09', 'pryamoy', 'руб.', (rng, u) => {
    const a = ri(rng, 20, 45);
    const b = ri(rng, 15, 40);
    const ans = a + b;
    return mk({
      uslovie: `В зоопарке пакетик корма для птиц стоит ${a} руб., а бутылка воды – ${b} руб. Сколько рублей нужно на обе покупки?`,
      kratkaya: [`Корм – ${a} руб.`, `Вода – ${b} руб.`, 'Всего – ?'],
      podskazka: 'Сложите две стоимости.',
      shagi: [`1) ${a} + ${b} = ${ans} (руб.) – всего нужно.`],
      otvet: ans,
      otvetPolnyy: `На обе покупки нужно ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${a} руб.`, `${b} руб.`],
    });
  }),
  sum2('g2-dengi2-10', 'obratnaya', 'руб.', (rng, u) => {
    const sd = ri(rng, 12, 48);
    const ans = 100 - sd;
    return mk({
      uslovie: `Игорь заплатил за пакет гвоздей для ремонта 100 руб. и получил сдачу ${sd} руб. Сколько стоили гвозди?`,
      kratkaya: [`Заплатил – 100 руб.`, `Сдача – ${sd} руб.`, 'Цена – ?'],
      podskazka: 'Вычтите сдачу из отданной купюры.',
      shagi: [`1) 100 − ${sd} = ${ans} (руб.) – цена гвоздей.`],
      otvet: ans,
      otvetPolnyy: `Гвозди стоили ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: ['100 руб.', `Сдача: ${sd}`],
    });
  }),
  sum2('g2-dengi2-11', 'lishnee', 'руб.', (rng, u) => {
    const a = ri(rng, 18, 42);
    const b = ri(rng, 15, 35);
    const lish = ri(rng, 2, 5);
    const ans = a + b;
    return mk({
      uslovie: `Петя купил открытку за ${a} руб. и значок за ${b} руб. Перед ним в очереди ${so(lish, 'стоял', 'стояло')} ${ch(lish, ['человек', 'человека', 'человек'])}. Сколько рублей потратил Петя?`,
      kratkaya: [`Открытка – ${a} руб.`, `Значок – ${b} руб.`, 'Всего – ?'],
      podskazka: 'В условии есть лишнее число: оно не относится к цене покупок.',
      shagi: [`1) ${a} + ${b} = ${ans} (руб.) – потратил Петя.`],
      otvet: ans,
      otvetPolnyy: `Петя потратил ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`${a} руб.`, `${b} руб.`],
    });
  }),
  sum2('g2-dengi2-12', 'dvashaga', 'руб.', (rng, u) => {
    const a = ri(rng, 22, 48);
    const d = ri(rng, 6, 15);
    const b = a + d;
    const ans = a + b;
    return mk({
      uslovie: `Ручка стоит ${a} руб., а блокнот – на ${d} руб. дороже. Сколько стоят ручка и блокнот вместе?`,
      kratkaya: [`Ручка – ${a} руб.`, `Блокнот – на ${d} руб. дороже`, 'Вместе – ?'],
      podskazka: 'Сначала узнайте цену блокнота, потом сложите обе цены.',
      shagi: [`1) ${a} + ${d} = ${b} (руб.) – стоит блокнот.`, `2) ${a} + ${b} = ${ans} (руб.) – вся покупка.`],
      otvet: ans,
      otvetPolnyy: `Ручка и блокнот вместе стоят ${ans}\u00a0руб.`,
      ed: 'руб.',
      svgTip: 'otrezki',
      svgMetki: [`Ручка: ${a}`, `Блокнот: ${b}`],
    });
  }),
];

// 11. Умножение по смыслу (12 сюжетов)
const UMN2 = [
  sum2('g2-umn2-01', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, u === 1 ? 4 : 6);
    const n = ri(rng, 3, u === 1 ? 6 : 9);
    const ans = k * n;
    const f = ['книга', 'книги', 'книг'];
    return mk({
      uslovie: `В библиотеке на ${ch(k, ['полка', 'полки', 'полок'])} поставили по ${ch(n, f)}. Сколько всего книг на этих полках?`,
      kratkaya: [`Полок – ${k}`, `На каждой – по ${n}`, 'Всего – ?'],
      podskazka: 'Замените сложение одинаковых чисел умножением.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – всего на полках.`],
      otvet: ans,
      otvetPolnyy: `На полках всего ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k} пол.`],
    });
  }),
  sum2('g2-umn2-02', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, u === 1 ? 5 : 7);
    const n = ri(rng, 3, u === 1 ? 6 : 8);
    const ans = k * n;
    const f = ['луковица', 'луковицы', 'луковиц'];
    return mk({
      uslovie: `На грядке сделали ${ch(k, ['ряд', 'ряда', 'рядов'])} и посадили по ${ch(n, f)} тюльпанов в каждый ряд. Сколько всего луковиц посадили?`,
      kratkaya: [`Рядов – ${k}`, `В ряду – по ${n}`, 'Всего – ?'],
      podskazka: 'Умножьте количество луковиц в одном ряду на число рядов.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – посадили.`],
      otvet: ans,
      otvetPolnyy: `Посадили ${ch(ans, ['луковицу', 'луковицы', 'луковиц'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k} ряд.`],
    });
  }),
  sum2('g2-umn2-03', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const n = ri(rng, 4, 8);
    const ans = k * n;
    const f = ['колесо', 'колеса', 'колёс'];
    return mk({
      uslovie: `В мастерской собрали ${ch(k, ['велосипед', 'велосипеда', 'велосипедов'])}, для каждого нужно по ${ch(n, ['болт', 'болта', 'болтов'])}. Сколько болтов понадобилось?`,
      kratkaya: [`Велосипедов – ${k}`, `На каждый – по ${n}`, 'Всего – ?'],
      podskazka: 'Повторите число болтов столько раз, сколько велосипедов.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, ['болт', 'болта', 'болтов'])}) – понадобилось.`],
      otvet: ans,
      otvetPolnyy: `${so(ans, 'Понадобился', 'Понадобилось')} ${ch(ans, ['болт', 'болта', 'болтов'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-04', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 3, 6);
    const n = ri(rng, 2, 7);
    const ans = k * n;
    const f = ['пирожок', 'пирожка', 'пирожков'];
    return mk({
      uslovie: `На кухне на ${ch(k, ['тарелка', 'тарелки', 'тарелок'])} разложили по ${ch(n, f)}. Сколько всего пирожков на тарелках?`,
      kratkaya: [`Тарелок – ${k}`, `На каждой – по ${n}`, 'Всего – ?'],
      podskazka: 'Умножьте число пирожков на одной тарелке на число тарелок.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – на всех тарелках.`],
      otvet: ans,
      otvetPolnyy: `На тарелках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-05', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 6);
    const n = ri(rng, 3, 8);
    const ans = k * n;
    const f = ['турист', 'туриста', 'туристов'];
    return mk({
      uslovie: `Туристы разместились в ${k} микроавтобусах, по ${ch(n, f)} в каждом. Сколько всего туристов едет в микроавтобусах?`,
      kratkaya: [`Машин – ${k}`, `В каждой – по ${n}`, 'Всего – ?'],
      podskazka: 'Используйте умножение вместо длинного сложения.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – всего едет.`],
      otvet: ans,
      otvetPolnyy: `Всего ${so(ans, 'едет', 'едут')} ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-06', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const n = ri(rng, 4, 9);
    const ans = k * n;
    const f = ['мяч', 'мяча', 'мячей'];
    return mk({
      uslovie: `В спортзале в ${k} одинаковых корзинах лежит по ${ch(n, f)}. Сколько мячей во всех корзинах?`,
      kratkaya: [`Корзин – ${k}`, `В каждой – по ${n}`, 'Всего – ?'],
      podskazka: 'Умножьте число мячей в одной корзине на количество корзин.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – во всех корзинах.`],
      otvet: ans,
      otvetPolnyy: `Во всех корзинах ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-07', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 3, 7);
    const n = ri(rng, 2, 6);
    const ans = k * n;
    const f = ['фонарик', 'фонарика', 'фонариков'];
    return mk({
      uslovie: `В поход пошли ${ch(k, ['отряд', 'отряда', 'отрядов'])}. У каждого отряда по ${ch(n, f)}. Сколько всего фонариков у туристов?`,
      kratkaya: [`Отрядов – ${k}`, `В каждом – по ${n}`, 'Всего – ?'],
      podskazka: 'Повторите слагаемое столько раз, сколько отрядов.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – всего.`],
      otvet: ans,
      otvetPolnyy: `У туристов ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-08', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 6);
    const n = ri(rng, 3, 9);
    const ans = k * n;
    const f = ['марка', 'марки', 'марок'];
    return mk({
      uslovie: `На почте на ${k} листах наклеено по ${ch(n, f)}. Сколько всего марок на листах?`,
      kratkaya: [`Листов – ${k}`, `На каждом – по ${n}`, 'Всего – ?'],
      podskazka: 'Умножьте количество марок на листе на число листов.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – всего.`],
      otvet: ans,
      otvetPolnyy: `На листах ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-09', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const n = ri(rng, 5, 9);
    const ans = k * n;
    const f = ['пачка', 'пачки', 'пачек'];
    return mk({
      uslovie: `В каждой из ${k} дорожных аптечек лежит по ${ch(n, ['таблетка', 'таблетки', 'таблеток'])} от простуды. Сколько всего таблеток в этих аптечках?`,
      kratkaya: [`Наборов – ${k}`, `В каждом – по ${n}`, 'Всего – ?'],
      podskazka: 'Чтобы найти общее число, умножьте.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, ['таблетка', 'таблетки', 'таблеток'])}) – всего.`],
      otvet: ans,
      otvetPolnyy: `Всего ${ch(ans, ['таблетка', 'таблетки', 'таблеток'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-10', 'lishnee', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const n = ri(rng, 3, 7);
    const lish = ri(rng, 18, 24);
    const ans = k * n;
    const f = ['птичка', 'птички', 'птичек'];
    return mk({
      uslovie: `В зоопарке ${ch(k, ['клетка', 'клетки', 'клеток'])} с птичками, в каждой клетке по ${ch(n, f)}. Температура в зале – ${lish} °C. Сколько всего птичек в клетках?`,
      kratkaya: [`Клеток – ${k}`, `В каждой – по ${n}`, 'Всего – ?'],
      podskazka: 'Температура в условии лишняя.',
      shagi: [`1) ${n} · ${k} = ${ans} (${skl(ans, f)}) – всего.`],
      otvet: ans,
      otvetPolnyy: `В клетках ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`По ${n}`, `× ${k}`],
    });
  }),
  sum2('g2-umn2-11', 'dvashaga', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const n = ri(rng, 3, 7);
    const d = ri(rng, 4, 12);
    const ans = k * n + d;
    const f = ['билет', 'билета', 'билетов'];
    return mk({
      uslovie: `Для класса купили ${ch(k, ['пачку', 'пачки', 'пачек'])} билетов в театр, по ${ch(n, f)} в каждой, и ещё ${ch(d, f)} отдельно. Сколько всего билетов купили?`,
      kratkaya: [`Пачек – ${k} по ${n}`, `Отдельно – ${d}`, 'Всего – ?'],
      podskazka: 'Сначала умножением найдите билеты в пачках, затем прибавьте отдельные.',
      shagi: [
        `1) ${n} · ${k} = ${k * n} (${skl(k * n, f)}) – в пачках.`,
        `2) ${k * n} + ${d} = ${ans} (${skl(ans, f)}) – всего.`,
      ],
      otvet: ans,
      otvetPolnyy: `Всего купили ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Пачки: ${k * n}`, `+${d}`],
    });
  }),
  sum2('g2-umn2-12', 'sravn', '', (rng, u) => {
    const k1 = ri(rng, 3, 5);
    const n1 = ri(rng, 4, 7);
    const k2 = ri(rng, 2, 4);
    const n2 = ri(rng, 2, 5);
    const p1 = k1 * n1;
    const sklad = k2 * n2 === p1 ? (k2 === 2 ? 3 : 2) : k2;
    const p2 = sklad * n2;
    const ans = Math.abs(p1 - p2);
    const f = ['банка', 'банки', 'банок'];
    return mk({
      uslovie: `На стройке ${ch(k1, ['ящик', 'ящика', 'ящиков'])} по ${ch(n1, f)} краски в каждом, а на складе ${ch(sklad, ['коробка', 'коробки', 'коробок'])} по ${ch(n2, f)} в каждой. На сколько банок отличаются эти запасы?`,
      kratkaya: [`Ящики: ${k1} по ${n1}`, `Коробки: ${sklad} по ${n2}`, 'Разница – ?'],
      podskazka: 'Найдите оба произведения, затем вычтите меньшее из большего.',
      shagi: [`1) ${n1} · ${k1} = ${p1} (${skl(p1, f)}) – на стройке.`, `2) ${n2} · ${sklad} = ${p2} (${skl(p2, f)}) – на складе.`, `3) ${Math.max(p1, p2)} − ${Math.min(p1, p2)} = ${ans} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Запасы отличаются на ${ch(ans, ['банку', 'банки', 'банок'])}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`1-й: ${p1}`, `2-й: ${p2}`],
    });
  }),
];

// 12. Деление по смыслу (12 сюжетов)
const DEL2 = [
  sum2('g2-del2-01', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 3, u === 1 ? 6 : 9);
    const tot = k * ans;
    const f = ['тетрадь', 'тетради', 'тетрадей'];
    return mk({
      uslovie: `В школе ${ch(tot, f)} раздали поровну ${k} ученикам. Сколько тетрадей получил каждый ученик?`,
      kratkaya: [`Всего – ${tot}`, `Учеников – ${k}`, 'Каждому – ?'],
      podskazka: 'Деление на равные части: разделите общее число на число учеников.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, f)}) – каждому ученику.`],
      otvet: ans,
      otvetPolnyy: `Каждый ученик получил ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['? шт.', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-02', 'pryamoy', '', (rng, u) => {
    const po = ri(rng, 2, 6);
    const ans = ri(rng, 3, u === 1 ? 6 : 9);
    const tot = po * ans;
    const f = ['яблоко', 'яблока', 'яблок'];
    return mk({
      uslovie: `На кухне ${ch(tot, f)} разложили в пакеты, по ${ch(po, f)} в каждый. Сколько пакетов получилось?`,
      kratkaya: [`Всего – ${tot}`, `В пакете – по ${po}`, 'Пакетов – ?'],
      podskazka: 'Деление по содержанию: узнайте, сколько раз по заданному числу уместится во всём количестве.',
      shagi: [`1) ${tot} : ${po} = ${ans} (${skl(ans, ['пакет', 'пакета', 'пакетов'])}) – получилось.`],
      otvet: ans,
      otvetPolnyy: `Получилось ${ch(ans, ['пакет', 'пакета', 'пакетов'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${po}`, `Всего: ${tot}`],
      svgRazm: [Math.min(ans, 8)],
    });
  }),
  sum2('g2-del2-03', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 3, 8);
    const tot = k * ans;
    const f = ['книга', 'книги', 'книг'];
    return mk({
      uslovie: `В библиотеке ${ch(tot, ['книгу', 'книги', 'книг'])} расставили поровну на ${ch(k, ['полку', 'полки', 'полок'])}. Сколько книг на одной полке?`,
      kratkaya: [`Всего – ${tot}`, `Полок – ${k}`, 'На одной – ?'],
      podskazka: 'Разделите все книги на количество полок.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, f)}) – на одной полке.`],
      otvet: ans,
      otvetPolnyy: `На одной полке ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-04', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 6);
    const ans = ri(rng, 2, 8);
    const tot = k * ans;
    const f = ['шайба', 'шайбы', 'шайб'];
    return mk({
      uslovie: `В мастерской ${ch(tot, ['шайбу', 'шайбы', 'шайб'])} разложили поровну в ${ch(k, ['ящик', 'ящика', 'ящиков'])}. Сколько шайб в каждом ящике?`,
      kratkaya: [`Всего – ${tot}`, `Ящиков – ${k}`, 'В каждом – ?'],
      podskazka: 'Выполните деление общего количества на число ящиков.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, f)}) – в каждом ящике.`],
      otvet: ans,
      otvetPolnyy: `В каждом ящике ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-05', 'pryamoy', '', (rng, u) => {
    const po = ri(rng, 3, 6);
    const ans = ri(rng, 3, 8);
    const tot = po * ans;
    const f = ['скакалка', 'скакалки', 'скакалок'];
    return mk({
      uslovie: `В спортзале ${ch(tot, ['скакалку', 'скакалки', 'скакалок'])} связали в пучки, по ${ch(po, ['штуке', 'штуки', 'штук'])} в каждый. Сколько пучков получилось?`,
      kratkaya: [`Всего – ${tot}`, `В пучке – по ${po}`, 'Пучков – ?'],
      podskazka: 'Разделите все скакалки на число в одном пучке.',
      shagi: [`1) ${tot} : ${po} = ${ans} (${skl(ans, ['пучок', 'пучка', 'пучков'])}) – получилось.`],
      otvet: ans,
      otvetPolnyy: `Получилось ${ch(ans, ['пучок', 'пучка', 'пучков'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${po}`, `Всего: ${tot}`],
      svgRazm: [Math.min(ans, 8)],
    });
  }),
  sum2('g2-del2-06', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 3, 8);
    const tot = k * ans;
    const f = ['капуста', 'капусты', 'капуст'];
    return mk({
      uslovie: `На ${k} одинаковых грядках ${so(tot, 'вырос', 'выросло')} ${ch(tot, ['кочан', 'кочана', 'кочанов'])} капусты, на всех поровну. Сколько кочанов на каждой грядке?`,
      kratkaya: [`Всего – ${tot}`, `Грядок – ${k}`, 'На одной – ?'],
      podskazka: 'Разделите общее число кочанов на количество грядок.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, ['кочан', 'кочана', 'кочанов'])}) – на одной грядке.`],
      otvet: ans,
      otvetPolnyy: `На каждой грядке ${ch(ans, ['кочан', 'кочана', 'кочанов'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-07', 'pryamoy', '', (rng, u) => {
    const po = ri(rng, 2, 5);
    const ans = ri(rng, 3, 9);
    const tot = po * ans;
    return mk({
      uslovie: `В походе ${ch(tot, ['турист', 'туриста', 'туристов'])} ${so(tot, 'разместился', 'разместились')} в палатках, по ${ch(po, ['человеку', 'человека', 'человек'])} в каждой. Сколько палаток заняли туристы?`,
      kratkaya: [`Всего – ${tot}`, `В палатке – по ${po}`, 'Палаток – ?'],
      podskazka: 'Разделите всех туристов на вместимость одной палатки.',
      shagi: [`1) ${tot} : ${po} = ${ans} (${skl(ans, ['палатка', 'палатки', 'палаток'])}) – заняли.`],
      otvet: ans,
      otvetPolnyy: `Туристы заняли ${ch(ans, ['палатка', 'палатки', 'палаток'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${po}`, `Всего: ${tot}`],
      svgRazm: [Math.min(ans, 8)],
    });
  }),
  sum2('g2-del2-08', 'pryamoy', '', (rng, u) => {
    const k = ri(rng, 2, 6);
    const ans = ri(rng, 2, 7);
    const tot = k * ans;
    const f = ['открытка', 'открытки', 'открыток'];
    return mk({
      uslovie: `На почте ${ch(tot, ['открытку', 'открытки', 'открыток'])} разложили поровну в ${ch(k, ['конверт', 'конверта', 'конвертов'])}. Сколько открыток положили в каждый конверт?`,
      kratkaya: [`Всего – ${tot}`, `Конвертов – ${k}`, 'В одном – ?'],
      podskazka: 'Выполните деление общего количества открыток на число конвертов.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, f)}) – в каждом конверте.`],
      otvet: ans,
      otvetPolnyy: `В каждый конверт положили ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-09', 'pryamoy', '', (rng, u) => {
    const po = ri(rng, 3, 6);
    const ans = ri(rng, 2, 8);
    const tot = po * ans;
    const f = ['карась', 'карася', 'карасей'];
    return mk({
      uslovie: `Весь улов – ${ch(tot, f)} – рыбаки разложили в миски, по ${ch(po, ['штуке', 'штуки', 'штук'])} в каждую. Сколько мисок понадобилось?`,
      kratkaya: [`Всего – ${tot}`, `В миске – по ${po}`, 'Мисок – ?'],
      podskazka: 'Разделите число карасей на количество в одной миске.',
      shagi: [`1) ${tot} : ${po} = ${ans} (${skl(ans, ['миска', 'миски', 'мисок'])}) – понадобилось.`],
      otvet: ans,
      otvetPolnyy: `Понадобилось ${ch(ans, ['миска', 'миски', 'мисок'])}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: [`По ${po}`, `Всего: ${tot}`],
      svgRazm: [Math.min(ans, 8)],
    });
  }),
  sum2('g2-del2-10', 'lishnee', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 3, 8);
    const tot = k * ans;
    const lish = ri(rng, 10, 20);
    const f = ['кисточка', 'кисточки', 'кисточек'];
    return mk({
      uslovie: `В кружке ${ch(tot, ['кисточку', 'кисточки', 'кисточек'])} раздали поровну ${k} ребятам. Столов в комнате было ${lish}. Сколько кисточек получил каждый?`,
      kratkaya: [`Всего – ${tot}`, `Ребят – ${k}`, 'Каждому – ?'],
      podskazka: 'Количество столов для решения не нужно.',
      shagi: [`1) ${tot} : ${k} = ${ans} (${skl(ans, f)}) – получил каждый.`],
      otvet: ans,
      otvetPolnyy: `Каждый получил ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${tot}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-11', 'dvashaga', '', (rng, u) => {
    const k = ri(rng, 2, 5);
    const ans = ri(rng, 3, 7);
    const a = ri(rng, 5, 14);
    const b = k * ans - a;
    if (b < 2) return DEL2[0].make(rng, u);
    const f = ['шишка', 'шишки', 'шишек'];
    return mk({
      uslovie: `Для поделок собрали шишки: еловых – ${a}, сосновых – ${b}. Все шишки разложили поровну в ${ch(k, ['коробку', 'коробки', 'коробок'])}. Сколько шишек в одной коробке?`,
      kratkaya: [`Собрали – ${a} и ${b}`, `Коробок – ${k}`, 'В одной – ?'],
      podskazka: 'Сначала сложите все шишки, потом разделите на число коробок.',
      shagi: [
        `1) ${a} + ${b} = ${a + b} (${skl(a + b, f)}) – всего шишек.`,
        `2) ${a + b} : ${k} = ${ans} (${skl(ans, f)}) – в одной коробке.`,
      ],
      otvet: ans,
      otvetPolnyy: `В одной коробке ${ch(ans, f)}`,
      ed: '',
      svgTip: 'doli',
      svgMetki: ['?', `Всего: ${a + b}`],
      svgRazm: [k],
    });
  }),
  sum2('g2-del2-12', 'sravn', '', (rng, u) => {
    const k1 = ri(rng, 2, 4);
    const r1 = ri(rng, 4, 8);
    const k2 = ri(rng, 2, 4);
    const r2 = ri(rng, 2, 5);
    const b2 = r2 === r1 ? r2 - 1 : r2;
    const ans = Math.abs(r1 - b2);
    const f = ['орех', 'ореха', 'орехов'];
    return mk({
      uslovie: `В зоопарке ${ch(k1 * r1, f)} раздали поровну ${k1} белкам, а ${ch(k2 * b2, f)} – поровну ${k2} бурундукам. На сколько орехов отличаются порции белки и бурундука?`,
      kratkaya: [`Белкам: ${k1 * r1} на ${k1}`, `Бурундукам: ${k2 * b2} на ${k2}`, 'Разница – ?'],
      podskazka: 'Узнайте порцию одной белки и одного бурундука, затем вычтите меньшее из большего.',
      shagi: [`1) ${k1 * r1} : ${k1} = ${r1} (${skl(r1, f)}) – одной белке.`, `2) ${k2 * b2} : ${k2} = ${b2} (${skl(b2, f)}) – одному бурундуку.`, `3) ${Math.max(r1, b2)} − ${Math.min(r1, b2)} = ${ans} (${skl(ans, f)}) – разница.`],
      otvet: ans,
      otvetPolnyy: `Порции отличаются на ${ch(ans, f)}`,
      ed: '',
      svgTip: 'otrezki',
      svgMetki: [`Белка: ${r1}`, `Бурунд.: ${b2}`],
    });
  }),
];

export const SYUZHETY_2 = {
  summa: SUMMA,
  'bolshe-na': BOLSHE_NA,
  sravnenie: SRAVNENIE,
  slagaemoe: SLAGAEMOE,
  umenshaemoe: UMENSHAEMOE,
  vychitaemoe: VYCHITAEMOE,
  'dva-deystviya': DVA_DEYSTVIYA,
  perimetr2: PERIMETR2,
  vremya2: VREMYA2,
  dengi2: DENGI2,
  umn2: UMN2,
  del2: DEL2,
};
