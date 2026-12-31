// Наборы печатных листов А4 (210 × 297 мм) для страницы «Состав почвы».
// Общий сборщик сам добавляет адрес сайта внизу листа.
import { listy } from './chasti-lista.mjs';
import { shirina } from '../../site/js/engine/shirina.js';
import { SLOI, SOSTAV, OPYTY, VIDY_POCHV, ZHITELI, LIST_ZADANIYA, RAZREZ_GEOM } from '../../site/js/engine/pochva.js';

const OTV = '#b30062';
const SER = '#777777';
const TUSH = '#222222';
const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const liniya = (x1, y1, x2, y2, lw = 0.3, c = TUSH) => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
const pryam = (x, y, w, h, fill = 'none', lw = 0, stroke = TUSH) => ({
  d: `M${x} ${y}h${w}v${h}h${-w}Z`,
  m: [0, 0, 1],
  fill,
  ...(lw ? { stroke, lw } : {}),
});
const zag = (nazv, pod = '') => [
  T(nazv, 105, 19, nazv.length > 34 ? 6.6 : 7.6),
  ...(pod ? [T(pod, 105, 26.5, 4.1, { c: '#444444' })] : []),
];

const razbit = (t, w, size, zhirno = false) => {
  const st = [''];
  for (const s of String(t).split(' ')) {
    const p = `${st.at(-1)} ${s}`.trim();
    if (st.at(-1) && shirina(p, size, zhirno) > w) st.push(s);
    else st[st.length - 1] = p;
  }
  return st;
};

const abzac = (t, x, y, w, size, o = {}) => {
  const st = razbit(t, w, size, !!o.zhirno);
  const shag = o.shag ?? size * 1.44;
  return {
    chasti: st.map((s, i) => levo(s, x, y + i * shag, size, { ...(o.zhirno ? { zhirno: true } : {}), ...(o.c ? { c: o.c } : {}) })),
    niz: y + st.length * shag,
  };
};

function tablica(x, y, shir, stroki, { vys = 14, shapka = 10, size = 4.2, shs = 4.0, cveta = () => null } = {}) {
  const W = shir.reduce((a, b) => a + b, 0);
  const out = [pryam(x, y, W, shapka, '#ffe27a')];
  let q = y;
  stroki.forEach((s, i) => {
    const h = i ? (typeof vys === 'function' ? vys(i) : vys) : shapka;
    if (i && i % 2 === 0) out.push(pryam(x, q, W, h, '#f6f3e8'));
    let a = x;
    s.forEach((c, j) => {
      const txt = String(c);
      if (txt) {
        const m = i ? size : Math.min(size, shs);
        const lines = razbit(txt, shir[j] - 4, m, !i);
        const lineH = m * 1.32;
        const startY = q + h / 2 - ((lines.length - 1) * lineH) / 2 + m * 0.34;
        const cr = i ? cveta(i, j) : null;
        lines.forEach((ln, k) => {
          out.push(levo(ln, a + 2.2, startY + k * lineH, m, { ...(!i ? { zhirno: true } : {}), ...(cr ? { c: cr } : {}) }));
        });
      }
      a += shir[j];
    });
    q += h;
  });
  let a = x;
  for (const w of [...shir, 0]) {
    out.push(liniya(a, y, a, q, 0.3));
    a += w;
  }
  q = y;
  stroki.forEach((_, i) => {
    out.push(liniya(x, q, x + W, q, i < 2 ? 0.5 : 0.28));
    q += i ? (typeof vys === 'function' ? vys(i) : vys) : shapka;
  });
  out.push(liniya(x, q, x + W, q, 0.5));
  return { chasti: out, niz: q };
}

const odin = (f) => listy(() => f());
const dva = (f) => listy(() => f(false), () => f(true));

/* ---------- 1. Плакат состава ---------- */
function plakatSostava() {
  const out = [...zag('Состав почвы: плакат-памятка', 'обычная почва по объёму и главные правила')];
  // Масштабная диаграмма состава (x: 14..196, ширина 182 мм)
  const bx = 14;
  const bw = 182;
  const by = 40;
  const bh = 18;
  let cx = bx;
  SOSTAV.forEach((s) => {
    const w = (s.dolya / 100) * bw;
    out.push(pryam(cx, by, w, bh, s.cvet, 0.4));
    if (s.dolya >= 15) {
      out.push(T(`${s.dolya} %`, cx + w / 2, by + 11.2, 5.2, { c: TUSH }));
    } else {
      out.push(liniya(cx + w / 2, by, cx + w / 2, by - 3.2, 0.35), T(`${s.dolya} %`, cx + w / 2, by - 4.8, 4.4, { c: TUSH }));
    }
    cx += w;
  });
  // Легенда под полоской
  SOSTAV.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = 14 + col * 94;
    const ly = 68 + row * 19;
    out.push(pryam(lx, ly - 4, 6, 6, s.cvet, 0.35));
    out.push(levo(`${s.nazv} – ${s.dolya} %`, lx + 9, ly + 0.5, 4.6, { zhirno: true }));
    const a = abzac(s.dop, lx + 9, ly + 6.5, 79, 4.0, { c: '#444444' });
    out.push(...a.chasti);
  });

  // Треугольник состава (глина / песок / ил) в точном равностороннем масштабе
  out.push(levo('Треугольник твёрдой части почвы', 14, 114, 5.4, { zhirno: true, c: OTV }));
  const top = [68, 126];
  const left = [32, 188];
  const right = [104, 188];
  const pt = (gl, pe, il) => [
    (gl * top[0] + pe * left[0] + il * right[0]) / 100,
    (gl * top[1] + pe * left[1] + il * right[1]) / 100,
  ];
  const poly = (pts, fill) => ({
    d: `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`,
    m: [0, 0, 1],
    fill,
    stroke: TUSH,
    lw: 0.35,
  });
  out.push(
    poly([pt(100, 0, 0), pt(45, 55, 0), pt(45, 0, 55)], '#c89b7b'),
    poly([pt(45, 55, 0), pt(20, 80, 0), pt(20, 20, 60), pt(0, 20, 80), pt(0, 0, 100), pt(45, 0, 55)], '#e5cca8'),
    poly([pt(20, 80, 0), pt(10, 90, 0), pt(10, 50, 40), pt(0, 50, 50), pt(0, 20, 80), pt(20, 20, 60)], '#f1dfb9'),
    poly([pt(10, 90, 0), pt(0, 100, 0), pt(0, 50, 50), pt(10, 50, 40)], '#f7e78b'),
    T('Глина 100 %', top[0], top[1] - 3, 4.2),
    T('Песок 100 %', left[0], left[1] + 6, 4.2),
    T('Ил 100 %', right[0], right[1] + 6, 4.2),
    T('глина', ...pt(64, 18, 18), 4.0),
    T('суглинок', ...pt(24, 24, 52), 4.0),
    T('супесь', ...pt(10, 48, 42), 3.6),
    T('песок', ...pt(4, 80, 16), 3.4),
  );

  // Справа от треугольника – короткие свойства
  let sy = 128;
  const fakti = [
    ['Плодородие', 'Главное свойство почвы кормить растения. Зависит от перегноя (гумуса).'],
    ['Как образуется', '1 см почвы в умеренном климате образуется за 100–300 лет.'],
    ['Живой мир', 'В 1 г плодородной почвы живут миллионы и даже миллиарды бактерий.'],
  ];
  fakti.forEach(([z, t]) => {
    out.push(levo(z, 118, sy, 4.6, { zhirno: true, c: OTV }));
    const a = abzac(t, 118, sy + 6, 78, 4.2);
    out.push(...a.chasti);
    sy = a.niz + 6;
  });

  // Нижний блок – правила бережного отношения (заполняем до ~278 мм)
  out.push(liniya(14, 206, 196, 206, 0.35, '#bbbbbb'));
  out.push(levo('Как беречь почву', 14, 217, 5.6, { zhirno: true, c: OTV }));
  const pravila = [
    '1. Не оставляй в лесу и парке мусор, пластик и батарейки – они отравляют землю.',
    '2. Не жги сухую траву: огонь губит полезных червей, жуков и бактерий.',
    '3. Ходи по тропинкам, чтобы не уплотнять землю и оставлять воздух корням.',
    '4. Сажай деревья и кусты на склонах: их корни не дают дождю и ветру смыть почву.',
    '5. Рыхли грядки после дождя и добавляй компост из растительных остатков.',
  ];
  let py = 228;
  pravila.forEach((p) => {
    const a = abzac(p, 14, py, 182, 4.4);
    out.push(...a.chasti);
    py = a.niz + 3.5;
  });
  return out;
}

/* ---------- 2. Подпиши слои почвы ---------- */
function podpishiSloi(o) {
  const out = [...zag(o ? 'Слои почвы: ответы' : 'Подпиши слои почвы', o ? '' : 'посмотри на стенку ямы и напиши название каждого слоя на линии справа')];
  const x = 14;
  const w = 96;
  // Небо и трава сверху
  out.push(pryam(x, 38, w, 16, '#dff0fa', 0.3));
  out.push(liniya(x, 54, x + w, 54, 0.8, '#2d5a27'));
  // Стебли травы
  [[24, 46], [28, 43], [48, 44], [52, 41], [78, 45], [82, 42], [96, 46]].forEach(([gx, gy]) => {
    out.push(liniya(gx, 54, gx + 2, gy, 0.6, '#3b7a32'));
  });
  const scaleY = 186 / (332 - 54);
  RAZREZ_GEOM.forEach((g) => {
    const s = SLOI.find((q) => q.id === g.id);
    const y1 = 54 + (g.y1 - 54) * scaleY;
    const y2 = 54 + (g.y2 - 54) * scaleY;
    const h = y2 - y1;
    const ym = (y1 + y2) / 2;
    const fill = g.id === 'a0' ? '#e7d6c3' : g.id === 'a1' ? '#c8b6a6' : g.id === 'a2' ? '#efefef' : g.id === 'b' ? '#e0cbbd' : '#d8d5cf';
    out.push(pryam(x, y1, w, h, fill, 0.45));
    out.push(levo(s.kod, x + 4, ym + 1.8, 5.2, { zhirno: true }));
    // Выноска
    out.push(liniya(x + w, ym, 118, ym, 0.35));
    if (o) {
      out.push(levo(s.nazv, 121, ym + 1.6, 5.2, { zhirno: true, c: OTV }));
      out.push(levo(s.glubina, 121, ym + 7.2, 4.0, { c: '#444444' }));
    } else {
      out.push(liniya(121, ym + 2, 196, ym + 2, 0.28, SER));
    }
  });
  // Корни в A1 и A2
  out.push(
    { d: 'M52 54 C50 74 44 88 38 100 M52 54 C54 78 58 96 60 120 M55 78 C64 84 72 90 78 100', m: [0, 0, 1], stroke: '#5a3d29', lw: 0.65 },
    { d: 'M82 54 C80 72 74 84 68 94 M82 54 C86 74 90 88 94 102', m: [0, 0, 1], stroke: '#5a3d29', lw: 0.55 },
  );
  // Червь в A1
  out.push({ d: 'M68 82 C72 78 76 86 80 82 C84 78 88 82 90 80', m: [0, 0, 1], stroke: '#b85c5c', lw: 1.5 });
  // Камешки в C
  [[34, 212], [58, 222], [86, 216], [44, 228], [76, 229]].forEach(([kx, ky]) => {
    out.push(pryam(kx, ky, 9, 5, '#b5b0a8', 0.35));
  });

  // Задание под рисунком (заполнение до низа)
  out.push(levo(o ? 'Подсказки для проверки:' : 'Ответь на вопросы:', 14, 250, 5.0, { zhirno: true, c: OTV }));
  if (o) {
    out.push(levo('1. Самый плодородный слой – перегнойный (A₁).', 14, 260, 4.4, { c: OTV }));
    out.push(levo('2. Из материнской породы (C) образуется почва.', 14, 269, 4.4, { c: OTV }));
    out.push(levo('3. Листья и хвоя лежат в подстилке (A₀).', 14, 278, 4.4, { c: OTV }));
  } else {
    out.push(levo('1. Какой слой самый плодородный?', 14, 259, 4.4), liniya(100, 260, 196, 260, 0.25, SER));
    out.push(levo('2. Из какого слоя образуется почва?', 14, 269, 4.4), liniya(100, 270, 196, 270, 0.25, SER));
    out.push(levo('3. Где лежат сухие листья и хвоя?', 14, 279, 4.4), liniya(100, 280, 196, 280, 0.25, SER));
  }
  return out;
}

/* ---------- 3. Дневник опытов ---------- */
function dnevnikOpytov() {
  const out = [...zag('Дневник опытов с почвой', 'опыты с нагреванием и горячим стеклом проводит только взрослый')];
  out.push(pryam(14, 34, 182, 13, '#fde4e9', 0.4, '#c4183c'));
  out.push(T('Важно: огонь и нагревание – только вместе со взрослым!', 105, 42.3, 4.5, { c: '#7a0e25' }));
  out.push(levo('Имя:', 14, 57, 4.6), liniya(28, 58, 108, 58, 0.25, SER));
  out.push(levo('Дата:', 118, 57, 4.6), liniya(132, 58, 196, 58, 0.25, SER));

  const rows = [
    ['Опыт', 'Что делаем', 'Что ты увидел', 'Вывод (что доказали)'],
    ...OPYTY.map((o) => [o.vzroslyy ? `${o.nazv} (взрослый)` : o.nazv, o.chto, '', '']),
  ];
  const t = tablica(14, 66, [38, 58, 44, 42], rows, { vys: 39, shapka: 11, size: 3.9, shs: 3.9 });
  out.push(...t.chasti);

  out.push(levo('Какой опыт понравился больше всего и почему?', 14, t.niz + 14, 4.6, { zhirno: true }));
  out.push(liniya(14, t.niz + 25, 196, t.niz + 25, 0.25, SER));
  out.push(liniya(14, t.niz + 36, 196, t.niz + 36, 0.25, SER));
  out.push(levo('Отметь галочкой, что удалось найти в почве:', 14, 274, 4.4));
  ['воздух', 'вода', 'перегной', 'песок', 'глина', 'соли'].forEach((w, i) => {
    const x = 14 + i * 31;
    out.push(pryam(x, 280, 4.5, 4.5, '#fff', 0.35), levo(w, x + 6.5, 284, 4.2));
  });
  return out;
}

/* ---------- 4. Кто живёт в почве ---------- */
const KTO_ZAD = [
  ['Кто пропускает землю через себя и делает ходы для воздуха и воды?', 'Дождевой червь'],
  ['Кто строит на лугу заметные земляные кучки – кротовины?', 'Крот'],
  ['Какие невидимые без микроскопа существа превращают листья в перегной?', 'Бактерии'],
  ['Кто помогает разносить семена лесных растений по своим тропинкам?', 'Муравьи'],
  ['Почему после ливня дождевые черви выползают на поверхность?', 'Вода вытесняет воздух из ходов, и им нечем дышать'],
];
function ktoZhivet(o) {
  const out = [...zag(o ? 'Кто живёт в почве: ответы' : 'Кто живёт в почве', o ? '' : 'прочитай таблицу и ответь на вопросы ниже')];
  const rows = [
    ['Житель', 'Чем помогает почве', 'Сколько в природе'],
    ...ZHITELI.map((z) => [z.nazv, z.polza, z.chislo]),
  ];
  const t = tablica(14, 36, [44, 96, 42], rows, { vys: 19, shapka: 10, size: 4.1 });
  out.push(...t.chasti);
  let y = t.niz + 14;
  out.push(levo(o ? 'Ответы:' : 'Ответь на вопросы:', 14, y, 5.2, { zhirno: true, c: OTV }));
  y += 10;
  KTO_ZAD.forEach(([q, a], i) => {
    const aq = abzac(`${i + 1}. ${q}`, 14, y, 182, 4.4);
    out.push(...aq.chasti);
    y = aq.niz;
    if (o) {
      const aa = abzac(a, 20, y + 1, 176, 4.4, { zhirno: true, c: OTV });
      out.push(...aa.chasti);
      y = aa.niz + 5;
    } else {
      out.push(liniya(20, y + 6, 196, y + 6, 0.25, SER));
      y += 13;
    }
  });
  return out;
}

/* ---------- 5. Виды почв таблицей ---------- */
function vidyPochv(o) {
  const out = [...zag(o ? 'Виды почв: ответы' : 'Виды почв: заполни таблицу', o ? '' : 'подпиши цвет, природную зону и плодородие каждой почвы')];
  const rows = [
    ['Вид почвы', 'Цвет', 'Природная зона', 'Плодородие'],
    ...VIDY_POCHV.map((v) => (o
      ? [v.nazv, v.cvet, v.zona, v.plodorodie]
      : [v.nazv, '', '', ''])),
  ];
  const t = tablica(14, 38, [38, 50, 56, 38], rows, { vys: 25, shapka: 11, size: 4.3, cveta: (_, j) => (o && j > 0 ? OTV : null) });
  out.push(...t.chasti);

  let y = t.niz + 14;
  out.push(levo(o ? 'Дополни предложения (ответы):' : 'Дополни предложения:', 14, y, 5.2, { zhirno: true, c: OTV }));
  y += 11;
  const dopolni = [
    ['1. Самая плодородная почва – ', 'чернозём.'],
    ['2. Слово «подзолистая» произошло от слова ', 'зола.'],
    ['3. В тундре росту корней мешает холод и многолетняя ', 'мерзлота.'],
    ['4. В болотной почве слишком много воды и мало ', 'воздуха.'],
    ['5. В сухих степях образуется тёмно-бурая ', 'каштановая почва.'],
  ];
  dopolni.forEach(([q, a]) => {
    out.push(levo(q, 14, y, 4.4));
    const sw = shirina(q, 4.4, false);
    if (o) out.push(levo(a, 14 + sw + 1, y, 4.4, { zhirno: true, c: OTV }));
    else out.push(liniya(14 + sw + 1, y + 1, 196, y + 1, 0.25, SER));
    y += 12;
  });
  return out;
}

/* ---------- 6. Проверочные вопросы ---------- */
function proverochnye(o) {
  const out = [...zag(o ? 'Проверочные вопросы: ответы' : 'Проверочные вопросы: состав почвы', o ? '' : 'прочитай каждый вопрос и запиши полный ответ своими словами')];
  let y = 38;
  LIST_ZADANIYA.forEach(([q, a], i) => {
    const aq = abzac(`${i + 1}. ${q}`, 14, y, 182, 4.3);
    out.push(...aq.chasti);
    y = aq.niz;
    if (o) {
      const aa = abzac(a, 20, y + 0.8, 176, 4.2, { zhirno: true, c: OTV });
      out.push(...aa.chasti);
      y = aa.niz + 4.5;
    } else {
      out.push(liniya(20, y + 6, 196, y + 6, 0.24, SER));
      out.push(liniya(20, y + 14, 196, y + 14, 0.24, SER));
      y += 18;
    }
  });
  return out;
}

const LISTY = [
  { id: 'sostav-pochvy-plakat-sostava', r: 'listy', n: 'Состав почвы: плакат и треугольник состава', alt: 'диаграмма долей, треугольник состава и правила бережного отношения', t: 'Плакат: состав и свойства', listy: odin(plakatSostava) },
  { id: 'sostav-pochvy-podpishi-sloi', r: 'listy', n: 'Подпиши слои почвы: схема ямы', alt: 'разрез почвенной ямы с пятью слоями и лист ответов', t: 'Подпиши слои почвы, с ответами', listy: dva(podpishiSloi) },
  { id: 'sostav-pochvy-dnevnik-opytov', r: 'listy', n: 'Дневник опытов с почвой', alt: 'таблица наблюдений для четырёх школьных опытов', t: 'Дневник опытов: 4 задания', listy: odin(dnevnikOpytov) },
  { id: 'sostav-pochvy-kto-zhivet', r: 'listy', n: 'Кто живёт в почве: таблица и вопросы', alt: 'червь, крот, бактерии, грибы, муравьи и вопросы с ответами', t: 'Кто живёт в почве, с ответами', listy: dva(ktoZhivet) },
  { id: 'sostav-pochvy-vidy-pochv', r: 'listy', n: 'Виды почв: таблица для заполнения', alt: 'чернозём, подзолистая, серая лесная, каштановая, болотная и тундровая', t: 'Виды почв таблицей, с ответами', listy: dva(vidyPochv) },
  { id: 'sostav-pochvy-proverochnye', r: 'listy', n: 'Состав почвы: проверочные вопросы', alt: 'восемь развёрнутых вопросов для проверки знаний и ответы', t: 'Проверочные вопросы с ответами', listy: dva(proverochnye) },
];

const svgKarty = () =>
  `<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><rect x="26" y="20" width="68" height="10" fill="#a67c52"/><rect x="26" y="30" width="68" height="16" fill="#4e3629"/><rect x="26" y="46" width="68" height="12" fill="#b8b2a6"/><rect x="26" y="58" width="68" height="12" fill="#9e6240"/><text x="60" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#222">Состав почвы</text><text x="60" y="102" text-anchor="middle" font-size="7.5" fill="#555">слои, опыты и виды</text></svg>`;

export const NABORY = {
  pochva: {
    id: 'sostav-pochvy',
    LISTY,
    svgGlavnaya: () => LISTY[0].listy()[0],
    svgKarty,
  },
};
