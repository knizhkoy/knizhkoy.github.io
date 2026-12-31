// Наборы листов А4 для страницы «Колесо фортуны»:
// 1) заготовка колеса на 6, 8, 10 и 12 секторов со стрелкой;
// 2) фанты для детей (24 добрых карточки);
// 3) колесо домашних дел;
// 4) колесо «Чем заняться»;
// 5) задачи о вероятности с ответами.
import { DELA_12, FANTY_24, ZANYATSA_12 } from '../../site/js/engine/koleso-slova.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const f1 = (n) => n.toFixed(2);
const put = (d, o = {}) => ({ d, m: [0, 0, 1], ...o });

const CVETA_LISTA = ['#fff9db', '#e8f2ff', '#eaf8ec', '#ffeaf1', '#fff0de', '#f0ecff'];

/** Нарисовать колесо на листе А4 в координатах (cx, cy, r). */
function kolesoRisunok(cx, cy, r, kolvo, { podpisi = [], cvetno = false, nomera = false } = {}) {
  const out = [];
  const shag = 360 / kolvo;
  for (let i = 0; i < kolvo; i++) {
    const a1 = ((i * shag - 90) * Math.PI) / 180;
    const a2 = (((i + 1) * shag - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const bolsh = shag > 180 ? 1 : 0;
    const fill = cvetno ? CVETA_LISTA[i % CVETA_LISTA.length] : '#fff';
    out.push(put(`M${f1(cx)} ${f1(cy)}L${f1(x1)} ${f1(y1)}A${f1(r)} ${f1(r)} 0 ${bolsh} 1 ${f1(x2)} ${f1(y2)}Z`, { fill, stroke: '#222', lw: 0.5 }));

    if (nomera) {
      const am = (((i + 0.5) * shag - 90) * Math.PI) / 180;
      const rx = cx + r * 0.66 * Math.cos(am);
      const ry = cy + r * 0.66 * Math.sin(am);
      out.push(T(i + 1, rx, ry + 1.8, 5.2, { c: '#666' }));
    } else if (podpisi[i]) {
      // Две короткие строки в широкой части сектора по центру луча (без наложений).
      const am = (((i + 0.5) * shag - 90) * Math.PI) / 180;
      const slova = podpisi[i].split(' ');
      const stroki = slova.length > 1 && podpisi[i].length > 11
        ? [slova.slice(0, Math.ceil(slova.length / 2)).join(' '), slova.slice(Math.ceil(slova.length / 2)).join(' ')]
        : [podpisi[i]];
      const radText = r * 0.68;
      const tx = cx + radText * Math.cos(am);
      const ty = cy + radText * Math.sin(am);
      const razm = kolvo >= 12 ? 3.5 : 4.2;
      const wMax = Math.max(...stroki.map((s) => shirina(s, razm, true)));
      const k = Math.min(1, 30 / Math.max(1, wMax));
      const sItog = Math.max(3.2, razm * k);
      stroki.forEach((s, j) => {
        const dy = (j - (stroki.length - 1) / 2) * (sItog * 1.25) + sItog * 0.35;
        out.push(T(s, tx, ty + dy, sItog));
      });
    }
  }
  out.push(put(`M${f1(cx - 5)} ${f1(cy)}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0`, { fill: '#fff', stroke: '#222', lw: 0.5 }));
  out.push(put(`M${f1(cx - 1.2)} ${f1(cy)}a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0`, { fill: '#222' }));
  return out;
}

/** Стрелка для вырезания (рядом с колесом). */
function strelkaVyrez(x, y, w = 44, h = 11) {
  return [
    put(`M${f1(x)} ${f1(y + h * 0.32)}h${f1(w * 0.65)}v${f1(-h * 0.32)}l${f1(w * 0.35)} ${f1(h * 0.5)}l${f1(-w * 0.35)} ${f1(h * 0.5)}v${f1(-h * 0.32)}h${f1(-w * 0.65)}Z`, { fill: '#ffe27a', stroke: '#222', lw: 0.5 }),
    put(`M${f1(x + 4.5)} ${f1(y + h * 0.5)}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0`, { fill: '#fff', stroke: '#222', lw: 0.4 }),
    levo('вырежи стрелку и наколи по центру', x, y + h + 5.5, 3.6, { c: '#555' }),
  ];
}

/* ---------- 1. Заготовки колеса на 6, 8, 10 и 12 секторов ---------- */
const zagotovkaList = (a, b, nazv, pod) => () => [
  ...zagolovok(nazv, pod),
  ...kolesoRisunok(105, 86, 46, a, { nomera: true }),
  T(`Колесо на ${a} секторов`, 105, 139, 4.8),
  ...kolesoRisunok(105, 198, 46, b, { nomera: true }),
  T(`Колесо на ${b} секторов`, 105, 251, 4.8),
  ...strelkaVyrez(18, 260, 42, 10),
  ...strelkaVyrez(114, 260, 42, 10),
  levo('Совет: наклей лист на плотный картон и крути стрелку на скрепке или кнопке.', 18, 282, 3.8, { c: '#444' }),
];

/* ---------- 2. Фанты для детей (24 добрые карточки) ---------- */
const fantyList = (chast, str) => () => {
  const out = [...zagolovok(`Фанты для детей: часть ${str}`, 'разрежь по линиям – получатся добрые карточки для игры')];
  const cols = 3;
  const w = 60;
  const h = 54;
  const startX = 12;
  const startY = 36;
  const gap = 3;

  chast.forEach((txt, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = startX + col * (w + gap);
    const y = startY + row * (h + gap);
    const nomer = (str - 1) * 12 + i + 1;

    out.push(pole(x, y, w, h, CVETA_LISTA[i % CVETA_LISTA.length], 0.4));
    out.push(T(`Фант № ${nomer}`, x + w / 2, y + 10, 4.6, { c: OTV }));
    const a = abzac(txt, x + 5, y + 20, w - 10, 4.2, { shag: 5.8 });
    out.push(...a.chasti);
  });

  out.push(levo('Сложи карточки в шапку или коробочку и тяни по очереди. Все задания добрые и без споров.', 12, 276, 4.1, { c: '#444' }));
  return out;
};

/* ---------- 3. Колесо домашних дел и «Чем заняться» ---------- */
const kolesoSDelami = (nazv, pod, elementy, sovet) => () => {
  const out = [...zagolovok(nazv, pod)];
  out.push(...kolesoRisunok(105, 118, 78, elementy.length, { podpisi: elementy, cvetno: true }));
  // Полоса с правилами и стрелкой внизу листа.
  out.push(pole(12, 206, 186, 28, '#fffdf3', 0.4));
  const p1 = abzac(sovet, 18, 215, 174, 4.2);
  out.push(...p1.chasti);
  out.push(levo('Если сектор уже выпал сегодня – крути ещё раз или поменяйся с другим участником.', 18, 228, 3.9, { c: '#555' }));
  out.push(...strelkaVyrez(18, 245, 52, 12));
  const k1 = abzac('Как закрепить: наклей колесо на картон, проткни середину зубочисткой или карандашом. Подойдёт и канцелярская скрепка в центре.', 88, 248, 108, 3.9, { shag: 5.3 });
  out.push(...k1.chasti);
  out.push(levo('Лист можно заламинировать или убрать в файл, чтобы отмечать выполненные дела маркером.', 12, 278, 3.9, { c: '#555' }));
  return out;
};

/* ---------- 4. Задачи о вероятности с ответами ---------- */
const ZADACHI_VER = [
  ['Колесо разделено на 8 равных секторов: от 1 до 8. Найди вероятность, что выпадет число 5.', '1 : 8 = 1/8 = 0,125'],
  ['У Коли колесо на 6 равных секторов: 2 зелёных, 3 синих и 1 жёлтый. Какова вероятность синего сектора?', '3 : 6 = 1/2 = 0,5'],
  ['На колесе 10 равных секторов с числами от 1 до 10. Найди вероятность, что выпадет чётное число.', 'Чётных чисел 5 (2, 4, 6, 8, 10). 5 : 10 = 1/2 = 0,5'],
  ['Лена нарисовала колесо на 12 равных секторов. Из них 4 сектора «Приз». Какова вероятность вытянуть приз?', '4 : 12 = 1/3 ≈ 0,33'],
  ['Петя разделил колесо на 8 секторов: 3 красных и 5 белых. Что вероятнее – красный или белый сектор?', 'Белый: 5/8 = 0,625; красный: 3/8 = 0,375. Вероятнее белый.'],
  ['Оля крутит колесо с числами 1, 2, 3, 4, 5, 6. Найди вероятность, что выпадет число больше 4.', 'Подходят 5 и 6 (2 сектора). 2 : 6 = 1/3 ≈ 0,33'],
  ['У Миши колесо на 4 равных сектора. Выпал синий 3 раза подряд. Какова вероятность синего при следующем запуске?', '1 : 4 = 1/4 = 0,25. Прошлые запуски не влияют.'],
  ['Катя, Света и Игорь поделили колесо на 3 равных сектора. Какова вероятность, что выпадет не Света?', 'Подходят Катя и Игорь (2 сектора). 2 : 3 = 2/3 ≈ 0,67'],
];

const zadachiList = (otvety) => {
  const out = [...zagolovok(otvety ? 'Задачи о вероятности: ответы' : 'Задачи о вероятности на колесе', otvety ? '' : 'считай долю: подходящие секторы раздели на все равные секторы')];
  let y = 35;
  ZADACHI_VER.forEach(([q, o], i) => {
    const a = abzac(`${i + 1}. ${q}`, 12, y, 172, 4.2, { shag: 5.5 });
    out.push(...a.chasti);
    y = a.niz;
    if (otvety) {
      const b = abzac(o, 18, y + 1, 166, 4.2, { zhirno: true, c: OTV, shag: 5.5 });
      out.push(...b.chasti);
      y = b.niz + 7.5;
    } else {
      out.push(liniya(18, y + 4, 198, y + 4, 0.25, '#888'));
      out.push(liniya(18, y + 10, 198, y + 10, 0.25, '#888'));
      y += 17;
    }
  });

  // Нижняя памятка с формулой, без пересечения со строками выше и в пределах листа.
  const fy = Math.min(Math.max(y + 2, 248), 260);
  out.push(pole(12, fy, 186, 22, '#fff3c9', 0.4));
  const fText = abzac('Вероятность события = число подходящих секторов : число всех равных секторов. Точный ответ пиши через «=», округлённый – через «≈».', 16, fy + 8, 164, 4.0, { shag: 5.4 });
  out.push(...fText.chasti);
  return out;
};

/* ---------- Экспорт 5 наборов ---------- */
export const NABORY = {
  koleso: nabor(
    'koleso-fortuny',
    [
      {
        id: 'zagotovka',
        n: 'Колесо-заготовка на 6, 8, 10 и 12 секторов',
        alt: 'пустые колёса на 6, 8, 10 и 12 равных секторов со стрелками для вырезания',
        t: 'Заготовки на 6, 8, 10 и 12 секторов',
        listy: listy(
          zagotovkaList(6, 8, 'Колесо-заготовка: 6 и 8 секторов', 'впиши свои варианты, вырежи колесо и стрелку'),
          zagotovkaList(10, 12, 'Колесо-заготовка: 10 и 12 секторов', 'впиши свои варианты, вырежи колесо и стрелку'),
        ),
      },
      {
        id: 'fanty',
        n: 'Фанты для детей: 24 добрые карточки',
        alt: 'два листа по двенадцать карточек с добрыми заданиями для детей',
        t: 'Фанты для детей (24 карточки)',
        listy: listy(fantyList(FANTY_24.slice(0, 12), 1), fantyList(FANTY_24.slice(12, 24), 2)),
      },
      {
        id: 'dela',
        n: 'Колесо домашних дел для детей',
        alt: 'цветное колесо на двенадцать домашних дел со стрелкой для вырезания',
        t: 'Колесо домашних дел',
        listy: listy(
          kolesoSDelami(
            'Колесо домашних дел',
            'покрути стрелку и выполни одно дело без споров',
            DELA_12,
            'Как играть: выберите время (например, после школы), крутите колесо по очереди и сразу отмечайте галочкой, что уже сделано.',
          ),
        ),
      },
      {
        id: 'chem-zanyatsya',
        n: 'Колесо «Чем заняться» без экрана',
        alt: 'цветное колесо на двенадцать спокойных игр и дел дома со стрелкой',
        t: 'Колесо «Чем заняться»',
        listy: listy(
          kolesoSDelami(
            'Колесо «Чем заняться»',
            'идеи для спокойного отдыха дома без телефона',
            ZANYATSA_12,
            'Как играть: если стало скучно, просто крути стрелку. Договоритесь заранее, что выпавшее дело пробуете хотя бы 15 минут.',
          ),
        ),
      },
      {
        id: 'zadachi',
        n: 'Задачи о вероятности на колесе с ответами',
        alt: 'восемь школьных задач про вероятность выпадения секторов и лист с решениями',
        t: 'Задачи о вероятности с ответами',
        listy: dva(zadachiList),
      },
    ],
    [0, 2, 4, '#2a5db0'],
    [
      'Колесо фортуны',
      'заготовки, фанты, дела и задачи',
      `<circle cx="60" cy="48" r="24" fill="#ffe27a" stroke="#222" stroke-width="1.6"/><path d="M60 48V24A24 24 0 0 1 84 48Z" fill="#cfe3ff" stroke="#222" stroke-width="1.2"/><path d="M60 48H84A24 24 0 0 1 60 72Z" fill="#d9f2dd" stroke="#222" stroke-width="1.2"/><path d="M60 48V72A24 24 0 0 1 36 48Z" fill="#ffd9e6" stroke="#222" stroke-width="1.2"/><path d="M60 48H36A24 24 0 0 1 60 24Z" fill="#ffe6c7" stroke="#222" stroke-width="1.2"/><path d="M60 26L56 17H64Z" fill="#b30062" stroke="#222" stroke-width="1"/>${text('6 · 8 · 12', 60, 51, 6.2, 'b')}`,
    ],
  ),
};
