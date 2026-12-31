// Движок страницы «Сочинения 2–4 класс»: темы, картины, образцы, сборка черновика, подсчёт слов/предложений и поиск повторов.
import { TEMY, VIDY } from './sochkl-slova.js';
import { shirina } from './shirina.js';
import { KAK_SMOTRET, KARTINY, OBRAZCY, VOPROSY_PROVERKA } from './sochkl-obrazcy.js';

export const KLASSY = [2, 3, 4];
export const NORMY = {
  2: [40, 60],
  3: [60, 90],
  4: [90, 130],
};

export { VIDY, TEMY, KARTINY, OBRAZCY, KAK_SMOTRET, VOPROSY_PROVERKA };

const SLUZHEBNYE = new Set([
  'или', 'как', 'что', 'где', 'при', 'без', 'для', 'над', 'под', 'про', 'через',
  'это', 'всё', 'все', 'она', 'они', 'оно', 'ему', 'её', 'его', 'там', 'тут',
  'уже', 'ещё', 'вот', 'был', 'была', 'было', 'были', 'быть', 'есть', 'нет',
  'тоже', 'даже', 'очень', 'чтобы', 'потом', 'так', 'тебе', 'себя', 'мне', 'нас', 'вас',
]);

/** Подсчёт слов (буквы/цифры; слова через дефис считаются одним словом; одиночные тире не считаются). */
export function podschetSlov(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  const m = s.match(/[А-Яа-яЁёA-Za-z0-9]+(?:[-–][А-Яа-яЁёA-Za-z0-9]+)*/g);
  return m ? m.length : 0;
}

/** Подсчёт предложений по знакам завершения (. ! ? ...). */
export function podschetPredlozheniy(text) {
  const s = String(text ?? '').trim();
  if (!s) return 0;
  const chasti = s.split(/[.!?…]+/).map((x) => x.trim()).filter((x) => podschetSlov(x) > 0);
  return chasti.length;
}

/** Поиск повторяющихся слов длиной от 3 букв (без предлогов и частых служебных слов). */
export function poiskPovtorov(text) {
  const s = String(text ?? '').toLowerCase();
  const slova = s.match(/[а-яё]{3,}/g) ?? [];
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

/** Правильное окончание для существительного после числа. */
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

/** Вопросы к пунктам плана каждого сюжета. */
const VOPROSY_K = {
  'k2-1': ['Какое время года и куда мы попали?', 'Как выглядят ели в снегу?', 'Что видно на тропинке и дальше?', 'Что чувствуешь в таком лесу?'],
  'k2-2': ['Какое утро во дворе?', 'Что стало белым от снега?', 'Как одеты дети и что они делают?', 'Почему дети радуются?'],
  'k2-3': ['Кто сидит и где?', 'Какого цвета кот, какая у него шерсть?', 'Что видно на улице?', 'Почему в комнате хорошо?'],
  'k2-4': ['Какой день и какая горка?', 'Как ребята съезжают?', 'Что делают те, кто внизу?', 'Какое настроение у ребят?'],
  'k2-5': ['По каким приметам видно, что пришла весна?', 'Как выглядят берёзы и гнёзда?', 'Что делают грачи и какой снег?', 'Что видно за забором и что ты чувствуешь?'],
  'k2-6': ['Какое время дня и что это за лес?', 'Что делают медвежата?', 'Где стоит медведица и куда смотрит?', 'Откуда идёт свет и где туман?'],
  'k2-7': ['Где растёт клён?', 'Какого цвета его листья?', 'Что лежит на ступеньках?', 'Какой это день: тёплый или холодный?'],
  'k2-8': ['Какое время года на поляне?', 'Какие цветы растут и кто над ними летает?', 'Что видно вдали?', 'Почему на поляне радостно?'],
  'k3-1': ['Какое время года и по каким приметам это видно?', 'Что ближе всего к зрителю?', 'Какого цвета деревья, куда уходит река, что на дальнем берегу?', 'Какое настроение у картины?'],
  'k3-2': ['По чему видно, что это начало весны?', 'Что стоит у дома и кто там ждёт?', 'Какой снег и какие на нём тени?', 'Какое настроение создают краски?'],
  'k3-3': ['Как выглядит сад осенью?', 'Что видно на яблонях и на земле?', 'Как работают ребята?', 'Кому и за что можно сказать спасибо?'],
  'k3-4': ['Где стоит домик?', 'Какие у него ставни и что ведёт к воде?', 'Где лодка и что отражается в реке?', 'Хочется ли тебе там отдохнуть и почему?'],
  'k3-5': ['Кто изображён на картине?', 'Как сидит девушка, какое у неё лицо?', 'Что растёт вокруг и какая вода?', 'Почему картина кажется грустной?'],
  'k3-6': ['Как выглядит парк зимой?', 'Где висит кормушка и что в ней?', 'Как ведут себя снегири и синицы?', 'Зачем зимой кормить птиц?'],
  'k3-7': ['Где и когда идёт прогулка?', 'Кто гуляет и как ведёт себя собака?', 'Что освещают фонари и что лежит на скамейке?', 'Что напоминает о доме?'],
  'k3-8': ['Что лежит и стоит на столе?', 'Какой формы и цвета плоды?', 'Что в кувшине и куда падает свет?', 'Что красивого в простых вещах?'],
  'k4-1': ['Какая пора изображена?', 'Где река и берёзы, какого они цвета?', 'Что видно на лугу и на горизонте?', 'Какие краски главные и что ты чувствуешь?'],
  'k4-2': ['Что это за комната?', 'Как одета девочка и как она смотрит?', 'Что лежит на столе и что видно позади?', 'О чём, по-твоему, думает девочка?'],
  'k4-3': ['Что за праздник и где он проходит?', 'Как мчатся сани?', 'Что происходит вдали, в городе?', 'Какими красками художник показал веселье?'],
  'k4-4': ['Какой это зимний день?', 'Как стоит лошадь и что за ней?', 'Что видно вдали и какое небо?', 'Почему картина кажется тихой?'],
  'k4-5': ['Как река просыпается весной?', 'Как плывут льдины?', 'Какие берег и небо?', 'В чём чувствуется сила весны?'],
  'k4-6': ['Как выглядит читальный зал?', 'Что стоит на полках и столе?', 'Чем заняты ребята?', 'Зачем людям библиотека?'],
  'k4-7': ['По чему видно, что скоро пойдёт дождь?', 'Какая туча и что ветер делает с травой?', 'Где светло, а где темно?', 'Чем красива природа перед грозой?'],
  'k4-8': ['Куда ведёт улица?', 'Какие дома, окна и мостовая?', 'Какие деревья растут и где лежат тени?', 'Что эта улица могла видеть раньше?'],
};

const kartinaKakTema = (x) => {
  const kartina = x.avtor !== 'свободный сюжет';
  const nazv = x.t.replace(/\s*\([^)]*\)$/, '').replace(/[«»]/g, '');
  return {
    id: x.id,
    k: x.k,
    vid: 'kartina',
    t: x.t,
    plan: x.plan.map((p, i) => [p, VOPROSY_K[x.id][i]]),
    slova: x.slova,
    nach: kartina
      ? [`Я хочу рассказать о картине «${nazv}».`, `Передо мной картина «${nazv}».`]
      : [`Моё сочинение называется «${nazv}».`, 'Я представляю это так, будто вижу своими глазами.'],
    kon: kartina
      ? ['Эту картину хочется долго рассматривать.', 'Художник помог мне заметить то, мимо чего легко пройти.']
      : ['Хорошо бы там оказаться!', 'Вот такую картинку я представляю.'],
  };
};

export function temyPoKlassu(klass, vid = 'vse') {
  const k = Number(klass);
  if (vid === 'kartina') return KARTINY.filter((x) => x.k === k).map(kartinaKakTema);
  const b = TEMY.filter((t) => t.k === k && (vid === 'vse' || t.vid === vid));
  return vid === 'vse' ? b.concat(KARTINY.filter((x) => x.k === k).map(kartinaKakTema)) : b;
}

export function poluchitTemu(id) {
  const t = TEMY.find((x) => x.id === id);
  if (t) return t;
  const k = KARTINY.find((x) => x.id === id);
  return k ? kartinaKakTema(k) : null;
}

export function kartinyPoKlassu(klass) {
  return KARTINY.filter((x) => x.k === Number(klass));
}

export function obrazcyPoKlassu(klass) {
  return OBRAZCY.filter((x) => x.k === Number(klass));
}

export function vidNazvanie(kod) {
  return VIDY.find(([v]) => v === kod)?.[1] ?? kod;
}

/** Собирает черновик из начала, ответов на пункты плана и конца; возвращает статистику и подсказку по объёму. */
export function sobratChernovik({ klass, nachalo = '', otvety = [], konec = '' }) {
  const kuski = [nachalo, ...otvety, konec]
    .map((x) => String(x ?? '').trim())
    .filter(Boolean)
    .map((x) => (/[.!?…]$/.test(x) ? x : `${x}.`));
  const tekst = kuski.join(' ');
  const slov = podschetSlov(tekst);
  const predl = podschetPredlozheniy(tekst);
  const povtory = poiskPovtorov(tekst);
  const [min, max] = NORMY[Number(klass)] ?? NORMY[4];
  let status = 'norma';
  let sovet = `Объём подходит для ${klass}\u00a0класса (${min}–${max}\u00a0слов).`;
  if (slov === 0) {
    status = 'pusto';
    sovet = 'Выберите начало, ответьте на вопросы плана или выберите конец – черновик появится здесь.';
  } else if (slov < min) {
    status = 'malo';
    sovet = `Пока не хватает ${slovTekst(min - slov)} до обычного объёма ${klass}\u00a0класса (${min}–${max}).`;
  } else if (slov > max) {
    status = 'mnogo';
    sovet = `Текст получился длиннее нормы ${klass}\u00a0класса (${min}–${max}). Это хорошо, главное – не уйти от темы.`;
  }
  return { tekst, slov, predl, povtory, min, max, status, sovet };
}

/** План выбранной темы и черновик – страницы А4 для PDF (engine/list-pdf.js). */
export function stranicyPdf({ klass, tema, chernovik }) {
  const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
  const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
  const lin = (y) => ({ d: `M14 ${y}L196 ${y}`, m: [0, 0, 1], stroke: '#888888', lw: 0.25 });
  const razb = (txt, size) => {
    const out = [''];
    for (const s of String(txt).split(/\s+/).filter(Boolean)) {
      const p = out.at(-1) ? `${out.at(-1)} ${s}` : s;
      if (out.at(-1) && shirina(p, size) > 178) out.push(s);
      else out[out.length - 1] = p;
    }
    return out;
  };
  const listy = [[T(`Сочинение, ${klass} класс`, 105, 18, 7, { zhirno: true }), T(tema.t, 105, 26, 5.2, { c: '#444444' })]];
  let y = 38;
  const stroka = (t, x, size, o) => {
    if (y > 278) { listy.push([]); y = 22; }
    listy.at(-1).push(levo(t, x, y, size, o));
    y += size * 1.36;
  };
  const razdel = (t) => { y += 3; stroka(t, 14, 4.8, { zhirno: true, c: '#b30062' }); y += 0.8; };
  razdel('План и вопросы');
  tema.plan.forEach(([p, v], i) => { razb(`${i + 1}. ${p}. ${v}`, 4.6).forEach((s) => stroka(s, 16, 4.6)); y += 1; });
  razdel('Опорные слова');
  razb(tema.slova.join(', '), 4.6).forEach((s) => stroka(s, 16, 4.6));
  const est = chernovik?.trim();
  if (est) { razdel('Мой черновик'); razb(est, 4.6).forEach((s) => stroka(s, 16, 4.6)); }
  if (y < 250) razdel(est ? 'Чистовик' : 'Моё сочинение');
  for (y += 6; y <= 280; y += 10) listy.at(-1).push(lin(y));
  return listy;
}
