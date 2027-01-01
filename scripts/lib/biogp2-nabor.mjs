// Наборы печатных листов А4 для страниц «Биография Толстого», «Биография Чехова», «Биография Некрасова», «Биография Есенина»: по 14 листов.
import { CHEHOV, ESENIN, NEKRASOV, TOLSTOY } from '../../site/js/engine/biogp2.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { abzac, levo, liniya, listy, OTV, pole, T } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const X0 = 19;
const SHIR = 172;
const VERH = 38;
const NIZ = 278;
const SER = '#444444';

const zag = (t, pod = '') => [
  T(t, 105, 18, Math.min(7, (7 * 172) / shirina(t, 7, true)), { zhirno: true }),
  ...(pod ? [T(pod, 105, 26, 4.6, { c: SER })] : []),
];

/** Строчки для записи от y до низа листа; если места мало, ничего не рисуем. */
function strochki(podpis, y) {
  if (y + 14 > NIZ) return [];
  const out = [levo(podpis, X0, y, 4.8, { zhirno: true })];
  for (let q = y + 11; q <= NIZ; q += 10) out.push(liniya(X0, q, X0 + SHIR, q, 0.2, '#888888'));
  return out;
}

/** Рассказ: подбираем самый крупный кегль, при котором текст занимает не больше stranic листов. */
function prozaListy(nazv, pod, tekst, stranic, dopNiz, krupno = 5.8) {
  const abzacy = String(tekst).split(/\n\n+/).map((s) => s.trim()).filter(Boolean);
  for (let size = krupno; size >= 4.6; size -= 0.1) {
    const str = [[]];
    let y = VERH;
    for (const ab of abzacy) {
      let b = abzac(ab, X0, y, SHIR, size, { shag: size * 1.48 });
      if (b.niz - size * 1.48 > NIZ && str.at(-1).length) {
        str.push([]);
        b = abzac(ab, X0, VERH, SHIR, size, { shag: size * 1.48 });
      }
      str.at(-1).push(...b.chasti);
      y = b.niz + 2.6;
    }
    if (str.length > stranic) continue;
    const nizPosl = y;
    return str.map((chasti, i) => () => [
      ...zag(str.length > 1 ? `${nazv}, лист ${i + 1}` : nazv, pod),
      ...chasti.map((q) => ({ ...q })),
      ...(i === str.length - 1 ? strochki(dopNiz, nizPosl + 7) : []),
    ]);
  }
  throw new Error(`${nazv}: рассказ не помещается`);
}

/** Лист-памятка: разделы [заголовок, текст], кегль подбирается, внизу строчки для заметок. */
function blokiList(nazv, pod, bloki, podpis = 'Мои заметки:') {
  return () => {
    for (let size = 6; size >= 4.5; size -= 0.1) {
      const out = zag(nazv, pod);
      let y = VERH;
      for (const [z, t] of bloki) {
        const a = abzac(z, X0, y, SHIR, size * 1.05, { shag: size * 1.38, zhirno: true, c: OTV });
        const b = abzac(t, X0, a.niz + 0.6, SHIR, size, { shag: size * 1.4 });
        out.push(...a.chasti, ...b.chasti);
        y = b.niz + 3.6;
      }
      if (y - 3.6 - size * 1.4 <= NIZ) return [...out, ...strochki(podpis, y + 5)];
    }
    throw new Error(`${nazv}: памятка не помещается`);
  };
}

/** Таблица «год – событие – что написал»: высота строки по тексту, остаток места делим поровну. */
function tablicaZhizni(nazv, pod, rows) {
  return () => {
    const w = [24, 83, 65];
    const x = [X0, X0 + w[0], X0 + w[0] + w[1]];
    const size = 4.5;
    const shag = 5.8;
    const shapka = 10;
    const yacheyki = rows.map((r) => r.map((c, j) => (c ? abzac(c, x[j] + 2, 0, w[j] - 4, size, { shag, zhirno: j === 0 }).chasti : [])));
    const strok = yacheyki.map((r) => Math.max(...r.map((c) => c.length)));
    const pusto = (NIZ - 34 - shapka - strok.reduce((s, n) => s + n * shag, 0)) / rows.length;
    if (pusto < 2.2) throw new Error(`${nazv}: таблица не помещается`);
    const zapas = Math.min(pusto, 9);
    const out = [...zag(nazv, pod), pole(X0, 34, SHIR, shapka, '#ffe27a')];
    ['Год', 'Событие', 'Что написал'].forEach((h, j) => out.push(T(h, x[j] + w[j] / 2, 40.7, 4.6, { zhirno: true })));
    let y = 34 + shapka;
    const linii = [34];
    yacheyki.forEach((r, i) => {
      const h = strok[i] * shag + zapas;
      if (i % 2) out.push(pole(X0, y, SHIR, h, '#f6f3e8'));
      linii.push(y);
      r.forEach((c) => out.push(...c.map((q) => ({ ...q, y: q.y + y + zapas / 2 + 4.4 }))));
      y += h;
    });
    linii.push(y);
    out.push(...linii.map((q) => liniya(X0, q, X0 + SHIR, q, 0.3)), ...[...x, X0 + SHIR].map((q) => liniya(q, 34, q, y, 0.3)));
    return [...out, ...strochki('Даты, которые я выучу:', y + 9)];
  };
}

/** Лента времени: точки [год, заголовок, текст]. */
function lentaList(nazv, pod, tochki) {
  return () => {
    const shag = 39;
    const out = [...zag(nazv, pod), liniya(X0 + 6, 44, X0 + 6, 44 + shag * (tochki.length - 1), 0.8, '#2a5db0')];
    tochki.forEach(([god, z, t], i) => {
      const y = 44 + i * shag;
      const [cx, r] = [X0 + 6, 3.4];
      out.push(
        { d: `M${cx - r} ${y}A${r} ${r} 0 1 0 ${cx + r} ${y}A${r} ${r} 0 1 0 ${cx - r} ${y}Z`, m: [0, 0, 1], fill: '#b30062', stroke: '#222222', lw: 0.4 },
        levo(god, X0 + 15, y + 2, 5.8, { zhirno: true, c: OTV }),
        levo(z, X0 + 36, y + 2, 5, { zhirno: true }),
        ...abzac(t, X0 + 15, y + 11, SHIR - 15, 4.8, { shag: 7 }).chasti
      );
    });
    out.push(levo('Подумай, какое событие ты добавил(а) бы на ленту, и впиши его.', X0, 275, 4.5, { c: SER }));
    return out;
  };
}

/** Бланк: разделы [заголовок, сколько строчек]. */
function blank(nazv, pod, tema, bloki) {
  return () => {
    const out = [
      ...zag(nazv, pod),
      levo(`Тема: ${tema}`, X0, 38, 4.8, { zhirno: true }),
      levo('Класс:', X0 + 118, 38, 4.8),
      liniya(X0 + 134, 39, X0 + SHIR, 39, 0.25, '#666666'),
    ];
    const linij = bloki.reduce((s, b) => s + b[1], 0);
    const shag = (NIZ - 50 - bloki.length * 9) / linij;
    let y = 50;
    for (const [z, n] of bloki) {
      out.push(levo(z, X0, y, 4.8, { zhirno: true, c: OTV }));
      for (let k = 1; k <= n; k++) out.push(liniya(X0, y + k * shag, X0 + SHIR, y + k * shag, 0.2, '#888888'));
      y += n * shag + 9;
    }
    return out;
  };
}

const BLOKI_DOKLADA = [
  ['1. Когда и где родился, в какой семье', 3],
  ['2. Где учился', 2],
  ['3. Главные события (3–4 даты)', 4],
  ['4. Что написал', 3],
  ['5. Интересный факт', 3],
  ['6. Мой вывод: что мне понравилось', 3],
];

/** Викторина: вопросы ot…do; без ответов или лист ответов. Варианты А–Г в двух ровных столбцах. */
function viktorinaList(nazv, voprosy, ot, doN) {
  return dva((o) => {
    const size = 4.5;
    const bloki = voprosy.slice(ot, doN).map((q, i) => {
      const v = abzac(`${ot + i + 1}. ${q.vopros}`, X0, 0, SHIR, size, { zhirno: true, shag: 6.2 });
      if (o) {
        const a = abzac(q.poyasnenie, X0 + 5, v.niz + 6.8, SHIR - 5, size, { shag: 6.2 });
        return { chasti: [...v.chasti, levo(`${'АБВГ'[q.verno]}) ${q.otvety[q.verno]}`, X0 + 5, v.niz + 0.4, size, { zhirno: true, c: OTV }), ...a.chasti], h: a.niz };
      }
      const t = q.otvety.map((s, j) => `${'АБВГ'[j]}) ${s}`);
      const vDva = t.every((s) => shirina(s, size) < 80);
      return {
        chasti: [...v.chasti, ...t.map((s, j) => levo(s, X0 + 5 + (vDva ? (j % 2) * 84 : 0), v.niz + 0.8 + (vDva ? Math.floor(j / 2) : j) * 6.8, size))],
        h: v.niz + 0.8 + (vDva ? 2 : 4) * 6.8,
      };
    });
    const zazor = (NIZ + 4 - VERH - bloki.reduce((s, b) => s + b.h, 0)) / Math.max(1, bloki.length - 1);
    if (zazor < 1.8) throw new Error(`${nazv}: вопросы не помещаются`);
    const out = zag(o ? `${nazv}: ответы` : nazv, o ? 'Сверь буквы и прочитай пояснения' : 'Обведи букву верного ответа');
    let y = VERH;
    for (const b of bloki) {
      out.push(...b.chasti.map((c) => ({ ...c, y: c.y + y })));
      y += b.h + zazor;
    }
    return out;
  });
}

const znak = (cvet, telo) => `<path d="M24 18h72v58h-72Z" fill="${cvet}" stroke="#222" stroke-width="2"/>${telo}`;
const znakTol = znak('#ffe27a', '<path d="M36 33h48M36 45h40M36 57h34" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="78" cy="58" r="7" fill="#b30062"/>');
const znakChe = znak('#d8ecff', '<path d="M36 34h48M36 46h42M36 58h30" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="78" cy="58" r="7" fill="#2a5db0"/>');
const znakNek = znak('#dff3e4', '<path d="M36 34h48M36 46h36M36 58h44" stroke="#222" stroke-width="2" stroke-linecap="round"/><circle cx="78" cy="36" r="6" fill="#1d7a37"/>');
const znakEse = znak('#fce4ec', '<path d="M32 62l20-26 16 18 14-14 10 22Z" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="74" cy="30" r="5" fill="#b30062"/>');

function monografiya(d, papka, { rod, pred, gran, lenta, cvet, znak: z }) {
  const [a, b] = [d.tablica.slice(0, gran), d.tablica.slice(gran)];
  const god = (r) => r[0].slice(0, 4);
  const chast = (r) => `${god(r[0])}–${god(r.at(-1))}`;
  const im = d.kratko.split(' ').at(-1);
  const vikt = [[0, 7], [7, 14], [14, 20]].map(([x, y], i) => ({
    id: `viktorina-${i + 1}`,
    n: `Викторина ${pred}: вопросы ${x + 1}–${y}`,
    alt: `вопросы ${x + 1}–${y} ${pred} и отдельный лист ответов`,
    t: `Викторина ${x + 1}–${y} с ответами`,
    listy: viktorinaList(`Викторина ${pred}, ${x + 1}–${y}`, d.viktorina, x, y),
  }));
  return nabor(papka, [
    { id: 'rasskaz-1-4', n: `Биография ${rod} для 1–4 класса`, alt: `короткий рассказ ${pred} крупными буквами`, t: 'Рассказ для 1–4 класса', listy: listy(...prozaListy(d.kratko, 'Рассказ для 1–4 класса', d.rasskazy['1-4'], 1, 'Мне запомнилось:', 7)) },
    { id: 'rasskaz-5-7', n: `Биография ${rod} для 5–7 класса`, alt: `рассказ ${pred} на одном листе для средней школы`, t: 'Рассказ для 5–7 класса', listy: listy(...prozaListy(d.kratko, 'Рассказ для 5–7 класса', d.rasskazy['5-7'], 1, 'Мне запомнилось:')) },
    { id: 'rasskaz-9', n: `Биография ${rod} для 9 класса`, alt: `подробный рассказ ${pred} на двух листах`, t: 'Рассказ для 9 класса', listy: listy(...prozaListy(d.kratko, 'Рассказ для 9 класса', d.rasskazy['9'], 2, 'Главные даты и книги:')) },
    { id: 'tablica-1', n: `${im}: таблица жизни ${chast(a)}`, alt: 'год, событие, что написал: первая часть', t: `Таблица жизни: ${chast(a)}`, listy: listy(tablicaZhizni(`${d.kratko}: таблица жизни`, `${chast(a)} годы`, a)) },
    { id: 'tablica-2', n: `${im}: таблица жизни ${chast(b)}`, alt: 'год, событие, что написал: вторая часть', t: `Таблица жизни: ${chast(b)}`, listy: listy(tablicaZhizni(`${d.kratko}: таблица жизни`, `${chast(b)} годы`, b)) },
    { id: 'lenta-vremeni', n: `${im}: лента времени`, alt: `шесть главных дат жизни ${rod}`, t: `Лента времени: ${im}`, listy: listy(lentaList(`${d.kratko}: лента времени`, 'Шесть главных дат', lenta)) },
    { id: 'semya-ucheba', n: `${im}: семья, учёба и друзья`, alt: `памятка о родных, учёбе и друзьях ${rod}`, t: 'Семья, учёба и друзья', listy: listy(blokiList(`${im}: семья, учёба, друзья`, 'Памятка для доклада', [['Семья', d.semya], ['Учёба', d.ucheba], ['Друзья', d.druzya]])) },
    { id: 'sluzhba-mesta', n: `${im}: работа, последние годы и музеи`, alt: `памятка о труде, последних годах и музеях ${rod}`, t: 'Работа, последние годы, музеи', listy: listy(blokiList(`${im}: работа, последние годы, музеи`, 'Памятка для доклада', [['Служба и работа', d.sluzhba], ['Последние годы', d.final], ['Где побывать', d.mesta]])) },
    { id: 'fakty', n: `${im}: 10 интересных фактов`, alt: `десять коротких фактов ${pred}`, t: '10 интересных фактов', listy: listy(blokiList(`${im}: 10 фактов`, 'Выбери два-три для своего доклада', d.fakty)) },
    { id: 'oshibki', n: `${im}: 5 частых ошибок в докладах`, alt: 'пять неверных утверждений и как на самом деле', t: 'Ошибки в докладах', listy: listy(blokiList(`${im}: 5 частых ошибок`, 'Проверь свой доклад перед выступлением', d.oshibki.map(([p, n], i) => [`${i + 1}. Неверно: ${p.replace(/^(К|Сначала) /, (s) => s.toLowerCase())}`, `На самом деле: ${n}`]), 'Что я исправил(а) в своём докладе:')) },
    ...vikt,
    { id: 'blank-doklada', n: `Бланк доклада ${pred}`, alt: `план доклада ${pred} со строчками для записи`, t: `Бланк доклада ${pred}`, listy: listy(blank(`Мой доклад ${pred}`, 'Заполни строчки и рассказывай по ним', `${d.kratko} (${d.rodilsya}–${d.umer})`, BLOKI_DOKLADA)) },
  ], [0, 3, 10, cvet], [im, 'биография, факты, викторина', z]);
}

export const NABORY = {
  biogp2Tolstoy: monografiya(TOLSTOY, 'biografiya-tolstogo', {
    rod: 'Толстого', pred: 'о Толстом', gran: 13, cvet: '#b30062', znak: znakTol,
    lenta: [
      ['1828', 'Родился в Ясной Поляне', '28 августа по старому стилю, 9 сентября по новому.'],
      ['1852', 'Напечатана повесть «Детство»', 'Её принял в журнал «Современник» поэт Некрасов.'],
      ['1859', 'Открыл школу для крестьянских детей', 'В Ясной Поляне учились без наказаний и уроков на дом.'],
      ['1869', 'Закончил «Войну и мир»', 'Над этим романом Толстой работал шесть лет.'],
      ['1872', 'Выпустил «Азбуку» для детей', 'Через три года вышла «Новая азбука» с рассказом «Филипок».'],
      ['1910', 'Умер на станции Астапово', '7 (20) ноября, в восемьдесят два года.'],
    ],
  }),
  biogp2Chehov: monografiya(CHEHOV, 'biografiya-chehova', {
    rod: 'Чехова', pred: 'о Чехове', gran: 12, cvet: '#2a5db0', znak: znakChe,
    lenta: [
      ['1860', 'Родился в Таганроге', '17 января по старому стилю, 29 января по новому.'],
      ['1884', 'Окончил медицинский факультет', 'Получил диплом врача в Московском университете.'],
      ['1887', 'Написал рассказ «Каштанка»', 'Собака из рассказа теряется и попадает к цирковому артисту.'],
      ['1890', 'Поехал на остров Сахалин', 'Проехал всю Сибирь и записал сведения о тысячах людей.'],
      ['1892', 'Купил имение Мелихово', 'Там он бесплатно лечил крестьян и построил три школы.'],
      ['1904', 'Умер в Баденвейлере', '2 (15) июля, в Германии; похоронен в Москве.'],
    ],
  }),
  biogp2Nekrasov: monografiya(NEKRASOV, 'biografiya-nekrasova', {
    rod: 'Некрасова', pred: 'о Некрасове', gran: 11, cvet: '#1d7a37', znak: znakNek,
    lenta: [
      ['1821', 'Родился в Немирове', '28 ноября по старому стилю, 10 декабря по новому.'],
      ['1840', 'Вышла книга «Мечты и звуки»', 'Её почти не покупали, и автор сам её уничтожил.'],
      ['1847', 'Начал издавать «Современник»', 'В журнале печатались Тургенев, Гончаров, Лев Толстой.'],
      ['1861', 'Купил усадьбу Карабиха', 'В том же году написаны «Крестьянские дети».'],
      ['1870', '«Дедушка Мазай и зайцы»', 'Старый охотник спасает зайцев от весеннего разлива.'],
      ['1877', 'Умер в Петербурге', '27 декабря 1877 (8 января 1878) года.'],
    ],
  }),
  biogp2Esenin: monografiya(ESENIN, 'biografiya-esenina', {
    rod: 'Есенина', pred: 'о Есенине', gran: 10, cvet: '#b30062', znak: znakEse,
    lenta: [
      ['1895', 'Родился в Константинове', '21 сентября по старому стилю, 3 октября по новому.'],
      ['1912', 'Переехал в Москву', 'Окончил учительскую школу, но учить детей не стал.'],
      ['1914', 'Напечатана «Берёза»', 'В детском журнале «Мирок», под псевдонимом Аристон.'],
      ['1916', 'Вышел сборник «Радуница»', 'Первая книга поэта. В тот же год он служил санитаром.'],
      ['1924', 'Начал «Персидские мотивы»', 'Писал их на Кавказе: в Баку, Тифлисе и Батуме.'],
      ['1925', 'Умер в Ленинграде', '28 декабря 1925 года; похоронен в Москве.'],
    ],
  }),
};
