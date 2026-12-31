// Четыре набора листов А4 для страницы «Расчёт обоев».
import { calcKraska, calcLaminat, calcOboi, calcPlitka } from '../../site/js/engine/oboi.js';
import { PERIMETRY_TAB, VYSOTY_TAB, ZNAKI_ETIKETKI } from '../../site/js/engine/oboi-slova.js';
import { okrugl } from '../../site/js/engine/schet.js';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { text } from './listy.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const fmt = (n, k = 2) => okrugl(n, k);

/* ---------- 1. Бланк замеров комнаты ---------- */
const blankZamerov = () => {
  const out = [...zagolovok('Бланк замеров комнаты', 'запиши размеры перед походом за обоями')];
  out.push(levo('Комната:', 12, 35, 4.3, { zhirno: true }), liniya(34, 36, 120, 36, 0.3, '#666'));
  out.push(levo('Дата:', 126, 35, 4.3, { zhirno: true }), liniya(140, 36, 198, 36, 0.3, '#666'));

  const stenyTab = tablica(12, 41, [42, 46, 46, 52], 10, [
    ['Стена', 'Длина, м', 'Высота, м', 'Заметки (трубы, углы)'],
    ['Стена 1', '', '', ''],
    ['Стена 2', '', '', ''],
    ['Стена 3', '', '', ''],
    ['Стена 4', '', '', ''],
    ['Сумма (периметр)', '', '', ''],
  ], { shapka: 9, size: 4.2, levyy: [0] });
  out.push(...stenyTab.chasti);

  const proemyTab = tablica(12, stenyTab.niz + 7, [56, 34, 48, 48], 10, [
    ['Проём', 'Сколько', 'Ширина, м', 'Высота, м'],
    ['Окно 1', '', '', ''],
    ['Окно 2', '', '', ''],
    ['Дверь 1', '', '', ''],
    ['Дверь 2', '', '', ''],
  ], { shapka: 9, size: 4.2, levyy: [0] });
  out.push(...proemyTab.chasti);

  const yRul = proemyTab.niz + 8;
  out.push(pole(12, yRul, 186, 38, '#fffdf3', 0.4));
  out.push(levo('Данные с этикетки рулона', 18, yRul + 8, 4.7, { zhirno: true, c: OTV }));
  out.push(levo('Ширина и длина:', 18, yRul + 18, 4.2), liniya(56, yRul + 19, 108, yRul + 19, 0.3, '#666'));
  out.push(levo('Партия:', 114, yRul + 18, 4.2), liniya(132, yRul + 19, 192, yRul + 19, 0.3, '#666'));
  out.push(levo('Раппорт, см:', 18, yRul + 29, 4.2), liniya(50, yRul + 30, 102, yRul + 30, 0.3, '#666'));
  out.push(levo('Стыковка:', 110, yRul + 29, 4.2), liniya(132, yRul + 30, 192, yRul + 30, 0.3, '#666'));

  const yRas = yRul + 46;
  out.push(levo('Расчёт по полосам', 12, yRas, 4.7, { zhirno: true }));
  const rasTab = tablica(12, yRas + 4, [118, 68], 10, [
    ['Что считаешь', 'Запиши ответ'],
    ['Длина полосы (высота + запас + раппорт)', ''],
    ['Целых полос из одного рулона (округли вниз)', ''],
    ['Всего полос на комнату (округли вверх)', ''],
    ['Нужно рулонов (+1 запасной)', ''],
  ], { shapka: 9, size: 4.1, levyy: [0] });
  out.push(...rasTab.chasti);

  out.push(...abzac('Совет: измеряй каждую стену вверху и внизу – бери большее число. Покупай все рулоны с одним номером партии.', 12, rasTab.niz + 9, 186, 4.0).chasti);
  return out;
};

/* ---------- 2. Таблица рулонов ---------- */
const tablicaRulonov = () => {
  const out = [...zagolovok('Таблица рулонов на комнату', 'рулон длиной 10 м, без подгона рисунка, запас 10 см на полосу')];

  const stUzkie = PERIMETRY_TAB.map((p) => [
    `${p} м`,
    ...VYSOTY_TAB.map((h) => String(calcOboi({ rezhim: 'steny', stenyText: String(p), vysota: String(h), shirinaRul: '0,53', dlinaRul: '10', zapasCm: '10', sovm: 'bez' }).rulonov)),
  ]);
  const stShirokie = PERIMETRY_TAB.map((p) => [
    `${p} м`,
    ...VYSOTY_TAB.map((h) => String(calcOboi({ rezhim: 'steny', stenyText: String(p), vysota: String(h), shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', sovm: 'bez' }).rulonov)),
  ]);

  out.push(levo('Узкие обои: ширина 0,53 м, длина 10 м', 12, 37, 4.7, { zhirno: true, c: OTV }));
  const t1 = tablica(12, 41, [48, 46, 46, 46], 9.2, [
    ['Периметр', '2,5 м', '2,7 м', '3,0 м'],
    ...stUzkie,
  ], { shapka: 9.5, levyy: [], size: 4.5 });
  out.push(...t1.chasti);

  const y2 = t1.niz + 12;
  out.push(levo('Широкие обои: ширина 1,06 м, длина 10 м', 12, y2, 4.7, { zhirno: true, c: OTV }));
  const t2 = tablica(12, y2 + 4, [48, 46, 46, 46], 9.2, [
    ['Периметр', '2,5 м', '2,7 м', '3,0 м'],
    ...stShirokie,
  ], { shapka: 9.5, levyy: [], size: 4.5 });
  out.push(...t2.chasti);

  const a1 = abzac('В таблице указано число рулонов без вычета окон и дверей. Если есть повтор рисунка, добавь 1–2 рулона или пересчитай по полосам.', 12, t2.niz + 9, 186, 4.2);
  out.push(...a1.chasti);
  const a2 = abzac('Пример: комната 4 × 3 м даёт периметр (4 + 3) · 2 = 14 м. При высоте 2,7 м нужно 9 узких или 5 широких рулонов.', 12, a1.niz + 5, 186, 4.1, { zhirno: true });
  out.push(...a2.chasti);
  return out;
};

/* ---------- 3. Памятка: знаки на этикетке ---------- */
function risovatZnak(kod, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const out = [pole(x, y, w, h, '#fffdf3', 0.35)];
  if (kod === 'bez') {
    out.push(liniya(x + 4, cy, x + w - 4, cy, 0.55), T('0', cx, cy - 2, 4.2));
  } else if (kod === 'pryamoy') {
    out.push(liniya(x + 4, y + 5, x + w - 4, y + 5, 0.4), liniya(x + 4, y + 10, x + w - 4, y + 10, 0.4), liniya(x + 4, y + 15, x + w - 4, y + 15, 0.4));
    out.push(liniya(cx, y + 3, cx, y + h - 3, 0.45, OTV));
  } else if (kod === 'sdvig') {
    out.push(liniya(x + 4, y + 6, cx - 1, y + 6, 0.45), liniya(cx + 1, y + 10, x + w - 4, y + 10, 0.45));
    out.push(liniya(x + 4, y + 14, cx - 1, y + 14, 0.45), liniya(cx, y + 3, cx, y + h - 3, 0.4, OTV));
  } else if (kod === 'vstrech') {
    out.push(liniya(x + 8, y + 4, x + 8, y + h - 4, 0.5), liniya(x + 6, y + 7, x + 8, y + 4, 0.5), liniya(x + 10, y + 7, x + 8, y + 4, 0.5));
    out.push(liniya(x + w - 8, y + 4, x + w - 8, y + h - 4, 0.5), liniya(x + w - 10, y + h - 7, x + w - 8, y + h - 4, 0.5), liniya(x + w - 6, y + h - 7, x + w - 8, y + h - 4, 0.5));
  } else if (kod === 'kley-stena') {
    out.push(pole(x + 5, y + 4, 6, 12, '#cfe3ff', 0.35), liniya(x + 14, y + 13, x + 22, y + 6, 0.6), liniya(x + 18, y + 9, x + 22, y + 13, 0.35));
  } else if (kod === 'kley-polotno') {
    out.push(pole(x + 5, y + 4, 18, 12, '#ffe27a', 0.35), liniya(x + 9, y + 10, x + 19, y + 10, 0.55));
  } else if (kod === 'vlaga') {
    out.push({ d: `M${x + 4} ${cy + 1}Q${x + 9} ${cy - 4} ${x + 14} ${cy + 1}T${x + 24} ${cy + 1}`, m: [0, 0, 1], stroke: '#2a5db0', lw: 0.6 });
    out.push({ d: `M${x + 4} ${cy + 5}Q${x + 9} ${cy} ${x + 14} ${cy + 5}T${x + 24} ${cy + 5}`, m: [0, 0, 1], stroke: '#2a5db0', lw: 0.6 });
  } else if (kod === 'svet') {
    out.push({ d: `M${cx} ${cy}m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0`, m: [0, 0, 1], fill: '#ffd200', stroke: '#222', lw: 0.4 });
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      out.push(liniya(cx + Math.cos(ang) * 5, cy + Math.sin(ang) * 5, cx + Math.cos(ang) * 7.2, cy + Math.sin(ang) * 7.2, 0.4));
    }
  }
  return out;
}

const pamyatkaZnaki = () => {
  const out = [...zagolovok('Знаки на этикетке обоев', 'памятка: как читать значки перед покупкой и поклейкой')];
  let y = 34;
  for (const [kod, nazv, opis] of ZNAKI_ETIKETKI) {
    out.push(...risovatZnak(kod, 12, y, 28, 20));
    out.push(levo(nazv, 46, y + 6.5, 4.9, { zhirno: true, c: OTV }));
    const a = abzac(opis, 46, y + 13, 150, 4.3);
    out.push(...a.chasti);
    y += 26;
  }
  out.push(pole(12, y + 3, 186, 26, '#fff3c9', 0.4));
  out.push(levo('Не забудь проверить номер партии!', 18, y + 12, 4.7, { zhirno: true }));
  out.push(...abzac('Одинаковый рисунок из разных партий может чуть отличаться по оттенку. Бери все рулоны с одним номером партии.', 18, y + 20, 174, 4.1).chasti);
  return out;
};

/* ---------- 4. Проект «Ремонт в комнате» (5–6 класс) ---------- */
const z1 = calcOboi({ rezhim: 'komnata', dlina: '4', shirina: '3', vysota: '2,5', shirinaRul: '0,53', dlinaRul: '10', zapasCm: '0', sovm: 'bez' });
const z2 = calcOboi({ rezhim: 'komnata', dlina: '5', shirina: '4', vysota: '2,7', shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', sovm: 'bez' });
const z3 = calcOboi({ rezhim: 'steny', stenyText: '16', vysota: '2,6', shirinaRul: '1,06', dlinaRul: '10', zapasCm: '10', sovm: 'pryamoy', rapportCm: '64' });
const z4 = calcKraska({ ploshchad: '18', sloi: '2', rashod: '9', obemBanki: '2,5', zapasPct: '0' });
const z5 = calcPlitka({ dlina: '2', shirina: '1,5', plitkaA: '30', plitkaB: '30', shovMm: '0', raskladka: 'pryam', zapasPct: '10', shtukVUpak: '11' });
const z6 = calcLaminat({ dlina: '4', shirina: '3', doskaA: '1200', doskaB: '200', shtukVUpak: '8', zapasPct: '10', proemDverM: '0,8', plintusDlina: '2,5' });

const PROEKT = [
  [
    'Коля оклеивает комнату 4 × 3 м и высотой 2,5 м узкими обоями (0,53 × 10 м) без подгона и запаса. Сколько рулонов ему нужно?',
    `Периметр: (4 + 3) · 2 = 14 м. Полос: 14 : 0,53 ≈ 26,4 → ${z1.vsegoPolos} шт. Из рулона: 10 : 2,5 = ${z1.polosIzRulona} полосы. Рулонов: ${z1.vsegoPolos} : ${z1.polosIzRulona} = ${fmt(z1.vsegoPolos / z1.polosIzRulona)} → ${z1.rulonov} шт.`,
  ],
  [
    'Лена выбрала широкие обои (1,06 × 10 м) для комнаты 5 × 4 м, высота 2,7 м, запас на полосу 10 см. Сколько рулонов понадобится?',
    `Периметр: 18 м. Полос: 18 : 1,06 ≈ 16,98 → ${z2.vsegoPolos} шт. Полоса: 2,7 + 0,1 = 2,8 м. Из рулона: 10 : 2,8 ≈ 3,57 → ${z2.polosIzRulona} полосы. Рулонов: ${z2.rulonov} шт.`,
  ],
  [
    'Петя клеит обои с прямым раппортом 64 см (1,06 × 10 м). Периметр 16 м, высота 2,6 м, запас 10 см. Сколько полос выйдет из рулона и сколько нужно рулонов?',
    `Длина полосы: 2,6 + 0,1 + 0,64 = ${fmt(z3.dlinaPolosy)} м. Из рулона: 10 : ${fmt(z3.dlinaPolosy)} → ${z3.polosIzRulona} полосы. Всего полос: ${z3.vsegoPolos}. Рулонов: ${z3.rulonov} шт.`,
  ],
  [
    'Оля красит потолок площадью 18 м² в 2 слоя. Расход краски – 9 м² на литр. Сколько литров и банок по 2,5 л нужно купить?',
    `Литров: 18 · 2 : 9 = ${fmt(z4.litrov)} л. Банок по 2,5 л: 4 : 2,5 = 1,6 → ${z4.banok} шт.`,
  ],
  [
    'Миша кладёт на пол прихожей 2 × 1,5 м квадратную плитку 30 × 30 см (без учёта шва) с запасом 10%. В упаковке 11 штук. Сколько упаковок нужно?',
    `Площадь: 3 м². Плитка: 0,09 м². Без запаса: 3 : 0,09 → ${z5.bezZapasa} шт. С запасом 10%: ${z5.shtuk} шт. → ${z5.upakovok} упаковки.`,
  ],
  [
    'Катя и Игорь стелют ламинат в комнате 4 × 3 м с запасом 10%. В упаковке 8 досок 1200 × 200 мм. Дверь шириной 0,8 м. Сколько упаковок ламината и плинтусов по 2,5 м им нужно?',
    `Пол с запасом: 12 · 1,1 = ${fmt(z6.sSZapasom)} м². Упаковка: ${fmt(z6.sUpak)} м². Ламината: ${z6.upakovok} уп. Плинтус: 14 − 0,8 = ${fmt(z6.plintusM)} м → ${z6.plintusShtuk} шт.`,
  ],
];

const proektList = (otvety) => {
  const out = zadaniya(
    'Проект «Ремонт в комнате»',
    '5–6 класс: рулоны, банки и упаковки округляй вверх',
    PROEKT,
    { otvety, strok: 3, size: 4.5, verh: 38, shag: 9.2 },
  );
  if (otvety) {
    out.push(pole(12, 230, 186, 38, '#fff3c9', 0.4));
    out.push(levo('Памятка по округлению', 18, 240, 4.8, { zhirno: true }));
    out.push(...abzac('Количество полос из одного рулона округляй ВНИЗ: из короткого остатка целая полоса не выйдет. Число рулонов, банок, упаковок плитки, ламината и планок плинтуса округляй ВВЕРХ.', 18, 249, 168, 4.3).chasti);
  }
  return out;
};

const oboi = nabor('raschet-oboev', [
  { id: 'blank-zamerov', n: 'Бланк замеров комнаты для расчёта обоев', alt: 'таблица стен, окон, дверей и этикетки рулона', t: 'Бланк замеров комнаты', listy: listy(blankZamerov) },
  { id: 'tablica-rulonov', n: 'Таблица рулонов по периметру и высоте', alt: 'сколько рулонов 0,53 и 1,06 м нужно на комнату 10–26 м', t: 'Таблица рулонов 0,53 и 1,06 м', listy: listy(tablicaRulonov) },
  { id: 'pamyatka-znaki', n: 'Памятка: знаки на этикетке обоев', alt: 'восемь главных значков маркировки обоев с пояснениями', t: 'Памятка: знаки на этикетке', listy: listy(pamyatkaZnaki) },
  { id: 'proekt-remont', n: 'Проект «Ремонт в комнате» для 5–6 класса с ответами', alt: 'шесть задач про обои, краску, плитку и ламинат с решениями', t: 'Проект «Ремонт» с ответами', listy: dva(proektList) },
], [1, 2, 0, '#b36b00'], [
  'Расчёт обоев',
  'полосы, рулоны, замеры',
  `<rect x="26" y="18" width="68" height="52" fill="#fff3c9" stroke="#222" stroke-width="1.6"/>` +
  `<line x1="43" y1="18" x2="43" y2="70" stroke="#222" stroke-width="1" stroke-dasharray="3,2"/>` +
  `<line x1="60" y1="18" x2="60" y2="70" stroke="#222" stroke-width="1" stroke-dasharray="3,2"/>` +
  `<line x1="77" y1="18" x2="77" y2="70" stroke="#222" stroke-width="1" stroke-dasharray="3,2"/>` +
  `${text('10 м', 60, 48, 12, 'b').replace('<text', '<text style="fill:#b30062"')}`,
]);

export const NABORY = { oboi };
