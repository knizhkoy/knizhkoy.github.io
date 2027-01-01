// Набор из 18 карточек листов А4 для страницы «Сочинение по картине» (2–7 класс).
import { abzac, levo, liniya, listy, OTV, pole, razbit, T } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import {
  CVETA_TABLICA,
  KARTINY,
  OBRAZCY,
  SHAGI_OPISANIYA,
  podschetSlov,
  slovTekst,
} from '../../site/js/engine/sochkar.js';

const X0 = 14;
const X1 = 196;
const W = X1 - X0;
const NIZ = 280;

const zag = (t, pod) => {
  let size = 7.2;
  while (size > 5.4 && razbit(t, 176, size).length > 1) size -= 0.2;
  return [T(t, 105, 18, size), T(pod, 105, 26, 4.8, { c: '#444' })];
};

const shapka = (t, pod) => [
  ...zag(t, pod),
  levo('Имя', X0, 36, 4.8),
  liniya(26, 37, 122, 37),
  levo('Дата', 130, 36, 4.8),
  liniya(144, 37, X1, 37),
];

const razdel = (t, y) => levo(t, X0, y, 5.2, { zhirno: true, c: OTV });

function lineyki(out, y, konec, shag = 10) {
  for (; y <= konec + 0.01; y += shag) out.push(liniya(X0, y, X1, y, 0.25, '#888'));
}

/** Самый крупный кегль, при котором лист заполнен, но не вылезает за нижний край. */
const podgon = (nazv, sobrat, ot = 6.2, doo = 4.8) => {
  for (let k = ot; k >= doo - 0.01; k -= 0.1) {
    const r = sobrat(k);
    if (r.niz <= NIZ) return r.out;
  }
  throw new Error(`${nazv}: лист не помещается`);
};

const karta = (id) => {
  const k = KARTINY.find((x) => x.id === id);
  if (!k) throw new Error(`нет картины ${id}`);
  return k;
};

const listPlanBlank = () => {
  const out = shapka('План сочинения по картине', 'Запиши наблюдения коротко, потом составь из них черновик');
  let y = 47;
  for (const [n, strok] of [
    ['1. Название картины, художник, год', 2],
    ['2. Что ближе всего к тебе (передний план)', 4],
    ['3. Что в середине и вдали', 4],
    ['4. Откуда падает свет, какие краски главные', 3],
    ['5. Что здесь слышно, какое настроение', 3],
    ['6. Твоя мысль о картине', 3],
  ]) {
    out.push(razdel(n, y));
    lineyki(out, y + 9.5, y + 9.5 + (strok - 1) * 9.5, 9.5);
    y += 11.5 + strok * 9.5 - 2.4;
  }
  return out;
};

const listRamkaPlany = () => {
  const out = shapka('Рамка: три плана картины', 'Представь, что рамка – это картина. Впиши, где что находится');
  out.push(levo('Картина', X0, 48, 4.8, { zhirno: true }), liniya(38, 49, X1, 49));
  const polosy = [['Вдали: небо, горизонт, лес, дома', '#eef4ff'], ['В середине', '#f3f8ec'], ['Впереди: самое крупное и чёткое', '#fff8e3']];
  polosy.forEach(([n, cvet], i) => {
    const y = 56 + i * 52;
    out.push(pole(X0, y, W, 52, cvet, 0.4), levo(n, X0 + 5, y + 8, 5, { zhirno: true, c: OTV }));
    for (const d of [19, 30, 41]) out.push(liniya(X0 + 5, y + d, X1 - 5, y + d, 0.25, '#888'));
  });
  out.push(razdel('Свет, четыре главные краски и настроение', 223));
  lineyki(out, 234, 254, 10);
  out.push(levo('Веди взгляд от ближнего к дальнему – так читателю легче представить картину.', X0, 269, 4.8, { c: '#444' }));
  return out;
};

const listPamyatka = () => podgon('памятка', (k) => {
  const out = zag('Памятка: как описать картину', 'Держи рядом, пока пишешь черновик');
  let y = 34;
  const blok = (z, t, cvet) => {
    const a = abzac(t, X0 + 5, y + 8 + k * 1.6, W - 10, k, { shag: k * 1.4 });
    const h = a.niz - y + 1;
    out.push(pole(X0, y, W, h, cvet, 0.35), levo(z, X0 + 5, y + 8, k + 0.5, { zhirno: true, c: OTV }), ...a.chasti);
    y += h + 5;
  };
  SHAGI_OPISANIYA.forEach(([z, t], i) => blok(`${i + 1}. ${z}`, t, i % 2 ? '#f7f9ff' : '#fffdf3'));
  blok('Как говорить о картине', 'Художник написал картину, а не нарисовал. Чтобы не повторять слово «картина», бери другие: полотно, холст, работа, а для видов природы – пейзаж.', '#fff3c9');
  return { out, niz: y - 5 };
}, 6.4);

const listSamoproverka = () => {
  const punkty = [
    ['Название и художник', 'Записаны без ошибок, название стоит в кавычках.'],
    ['Начало', 'Первая фраза сразу что-то показывает: погоду, свет, звук, деталь.'],
    ['Три плана', 'Понятно, что находится впереди, что в середине и что вдали.'],
    ['Краски', 'Вместо слова «красивый» стоят точные слова: золотистый, сизый, алый.'],
    ['Звуки и настроение', 'Написано, что можно услышать и что ты чувствуешь.'],
    ['Повторы', 'Слова «картина», «он», «очень» не стоят в соседних предложениях.'],
    ['Своя мысль', 'В конце есть твоё собственное наблюдение или вопрос.'],
    ['Грамотность', 'Текст прочитан вслух, проверены запятые и трудные слова.'],
  ];
  const out = shapka('Проверь своё сочинение', 'Прочитай пункт, найди это место в тексте и поставь галочку');
  punkty.forEach(([z, t], i) => {
    const y = 52 + i * 25.5;
    out.push(pole(X0, y - 6.5, 9, 9, '#fff', 0.45), levo(`${i + 1}. ${z}`, X0 + 14, y, 5.6, { zhirno: true, c: OTV }), ...abzac(t, X0 + 14, y + 8, W - 16, 5.2, { shag: 6.8 }).chasti);
  });
  out.push(levo('Что я исправлю:', X0, 257, 5, { zhirno: true }));
  lineyki(out, 268, 278, 10);
  return out;
};

const listCveta = () => {
  const out = zag('Точные слова для красок и света', 'Подбирай слово, которое подходит именно к твоей картине');
  let y = 34;
  out.push(pole(X0, y, W, 11, '#ffe27a', 0.4), levo('Обычное слово', X0 + 4, y + 7.5, 5, { zhirno: true }), levo('Чем заменить', X0 + 62, y + 7.5, 5, { zhirno: true }));
  y += 11;
  CVETA_TABLICA.forEach(([ch, z], i) => {
    const a = abzac(z, X0 + 62, y + 7.8, W - 66, 5.2, { shag: 6.8 });
    const h = Math.max(18, a.niz - y);
    out.push(pole(X0, y, W, h, i % 2 ? '#f6f3e8' : '#fff', 0.3), levo(ch, X0 + 4, y + 7.8, 5.2, { zhirno: true }), ...a.chasti);
    y += h;
  });
  out.push(liniya(X0 + 58, 34, X0 + 58, y));
  y += 12;
  out.push(razdel('Мои слова для этой картины', y));
  lineyki(out, y + 11, 279, 11);
  return out;
};

const UPRAZHNENIYA = [
  ['Начни иначе: «Я смотрю на картину об осени. Она мне понравилась».', 'Осень раскрасила берёзы у реки в жёлтый цвет.'],
  ['Убери повтор: «Река синяя. Река холодная. Река уходит вдаль».', 'Синяя холодная река уходит вдаль.'],
  ['Замени слово «красивый»: «У крыльца красивый снег».', 'У крыльца лежит рыхлый голубоватый снег.'],
  ['Скажи точнее: «Художник нарисовал картину красками».', 'Художник написал картину маслом.'],
  ['Скажи точнее: «Сзади картины стоит лес».', 'Вдали темнеет лес. Или: на дальнем плане виден лес.'],
  ['Добавь звук и цвет: «Летят птицы».', 'Белые лебеди летят над морем, и слышно, как свистит в крыльях ветер.'],
];

const listOshibki = (otv) => {
  const out = otv ? zag('Исправь фразы: ответы', 'Это примерные варианты, твои могут звучать иначе') : shapka('Исправь фразы', 'Запиши каждую фразу так, чтобы читатель увидел картину');
  let y = otv ? 42 : 50;
  UPRAZHNENIYA.forEach(([q, o], i) => {
    const a = abzac(`${i + 1}. ${q}`, X0, y, W, 5.2, { shag: 6.8 });
    out.push(...a.chasti);
    if (otv) {
      const b = abzac(o, X0 + 6, a.niz + 3, W - 6, 5.2, { zhirno: true, c: OTV, shag: 6.8 });
      out.push(...b.chasti);
    } else for (const d of [5, 15]) out.push(liniya(X0 + 6, a.niz + d, X1, a.niz + d, 0.25, '#888'));
    y += otv ? 44 : 41;
  });
  return out;
};

const listOpornye = (nazv, ids) => () => podgon(nazv, (k) => {
  const out = zag(nazv, 'Подчеркни слова, которые тебе пригодятся, и добавь свои');
  let y = 33;
  ids.map(karta).forEach((q, i) => {
    const sl = abzac(q.keywords.join(', '), X0 + 5, y + 24, W - 10, k, { shag: k * 1.4 });
    const n = abzac(`Можно начать так: ${q.openings[1]}`, X0 + 5, sl.niz + 2, W - 10, k, { shag: k * 1.4 });
    const h = n.niz - y + 17;
    out.push(
      pole(X0, y, W, h, i % 2 ? '#f7f9ff' : '#fffdf3', 0.35),
      levo(`«${q.title}»`, X0 + 5, y + 8, 6, { zhirno: true, c: OTV }),
      levo(`${q.artistShort}, ${q.yearLabel} · ${q.genre}`, X0 + 5, y + 15, 4.8, { c: '#444' }),
      ...sl.chasti, ...n.chasti,
      levo('Мои слова:', X0 + 5, n.niz + 7, 5),
      liniya(X0 + 34, n.niz + 8, X1 - 5, n.niz + 8, 0.25, '#888'),
    );
    y += h + 5;
  });
  return { out, niz: y - 5 };
}, 6.4);

const listObrazcy = (nazv, ids) => () => podgon(nazv, (k) => {
  const out = zag(nazv, 'Прочитай, закрой лист и напиши по-своему');
  let y = 38;
  for (const q of ids.map(karta)) {
    const t = OBRAZCY[q.id].mlad;
    out.push(levo(`«${q.title}», ${q.artistShort}`, X0, y, 5.8, { zhirno: true, c: OTV }), levo(`2–4 класс, ${slovTekst(podschetSlov(t))}`, X0, y + 7, 4.8, { c: '#444' }));
    y += 16.5;
    for (const s of t.split(/\n+/)) {
      const a = abzac(s, X0, y, W, k, { shag: k * 1.36 });
      out.push(...a.chasti);
      y = a.niz + 2;
    }
    y += 7;
  }
  return { out, niz: y - 9 - k };
}, 6.4);

const listChistovik = () => {
  const out = shapka('Сочинение по картине', 'Чистовик: перепиши исправленный черновик');
  out.push(levo('Картина', X0, 48, 4.8, { zhirno: true }), liniya(38, 49, X1, 49));
  lineyki(out, 62, 262, 10);
  out.push(levo('Слов в тексте', X0, 276, 4.8), liniya(50, 277, 78, 277), levo('Проверил(а)', 112, 276, 4.8), liniya(144, 277, X1, 277));
  return out;
};

const opornye = (i, nazv, t, ids) => ({
  id: `opornye-${i}`, n: `Опорные слова: ${nazv}`, alt: `опорные слова и начало сочинения: ${ids.map((x) => karta(x).title).join(', ')}`, t,
  listy: listy(listOpornye(`Опорные слова: ${nazv}`, ids)),
});
const obrazcy = (i, nazv, t, ids) => ({
  id: `obrazcy-${i}`, n: `Сочинения, 2–4 класс: ${nazv}`, alt: `два готовых сочинения для 2–4 класса: ${ids.map((x) => karta(x).title).join(', ')}`, t,
  listy: listy(listObrazcy(`Сочинения: ${nazv}`, ids)),
});

const spisok = [
  { id: 'plan-blank', n: 'План сочинения по картине: бланк', alt: 'бланк плана сочинения по картине, шесть пунктов со строчками', t: 'План: бланк', listy: listy(listPlanBlank) },
  { id: 'ramka-plany', n: 'Рамка: три плана картины', alt: 'рамка с тремя полосами: вдали, в середине, впереди', t: 'Три плана картины', listy: listy(listRamkaPlany) },
  { id: 'pamyatka', n: 'Памятка: как описать картину', alt: 'памятка с пятью шагами описания картины', t: 'Памятка по шагам', listy: listy(listPamyatka) },
  { id: 'samoproverka', n: 'Проверь своё сочинение', alt: 'восемь пунктов для проверки сочинения с квадратами для галочек', t: 'Самопроверка', listy: listy(listSamoproverka) },
  { id: 'cveta', n: 'Точные слова для красок и света', alt: 'таблица: чем заменить слово красивый и названия цветов', t: 'Краски и свет', listy: listy(listCveta) },
  { id: 'oshibki', n: 'Исправь фразы, с ответами', alt: 'шесть фраз из сочинений для исправления и лист с ответами', t: 'Исправь фразы', listy: dva(listOshibki) },
  opornye(1, 'лес, поле, осень', 'Слова: лес и поле', ['utro-v-sosnovom-lesu', 'rozh', 'zolotaya-osen-levitan']),
  opornye(2, 'весна и дождь', 'Слова: весна и дождь', ['mart-levitan', 'grachi-prileteli', 'mokryy-lug']),
  opornye(3, 'двор, ночь, роща', 'Слова: двор и ночь', ['moskovskiy-dvorik', 'lunnaya-noch-na-dnepre', 'berezovaya-roshcha']),
  opornye(4, 'море, былина, сказка', 'Слова: море и былина', ['devyatyy-val', 'bogatyri', 'alenushka']),
  opornye(5, 'труд и игра', 'Слова: труд и игра', ['burlaki-na-volge', 'troyka-perov', 'vzyatie-snezhnogo-gorodka']),
  opornye(6, 'праздник, полёт, чудо', 'Слова: праздник и чудо', ['maslenica-kustodiev', 'v-golubom-prostore', 'carevna-lebed']),
  obrazcy(1, 'лес и поле', 'Тексты: лес и поле', ['utro-v-sosnovom-lesu', 'rozh']),
  obrazcy(2, 'осень и март', 'Тексты: осень и март', ['zolotaya-osen-levitan', 'mart-levitan']),
  obrazcy(3, 'грачи и луг', 'Тексты: грачи и луг', ['grachi-prileteli', 'mokryy-lug']),
  obrazcy(4, 'двор и роща', 'Тексты: двор и роща', ['moskovskiy-dvorik', 'berezovaya-roshcha']),
  obrazcy(5, 'богатыри и Алёнушка', 'Тексты: богатыри', ['bogatyri', 'alenushka']),
  { id: 'chistovik', n: 'Сочинение по картине: чистовик', alt: 'лист в линейку для чистовика, строки для имени, даты и названия картины', t: 'Чистовик в линейку', listy: listy(listChistovik) },
];

const znak = '<path d="M22 20h76v50H22z" fill="#fff3c9" stroke="#222" stroke-width="1.6"/><path d="M26 62l20-20 16 14 14-18 18 24" fill="none" stroke="#b30062" stroke-width="1.6"/><circle cx="42" cy="34" r="5" fill="#ffe27a" stroke="#222" stroke-width="1.2"/>';

export const NABORY = {
  sochkar: nabor('sochinenie-po-kartine', spisok, [0, 6, 12, '#2a5db0'], ['Сочинение', 'по картине · 2–7 класс', znak]),
};
