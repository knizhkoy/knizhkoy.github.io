// Листы А4 для страницы «Округление чисел»: 6 наборов (ответы считает движок okrug.js).
import { okruglit, RAZRYADY, RAZRYAD_PO_P } from '../../site/js/engine/okrug.js';
import { LIST_DESYATICHNYE, LIST_NATURALNYE, LIST_PRIKIDKA, LIST_PRYAMAYA, LIST_ZADACHI } from '../../site/js/engine/okrug-slova.js';
import { shirina } from '../../site/js/engine/shirina.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { znaki } from './indeksy.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const put = (d, o) => ({ d, m: [0, 0, 1], ...o });
const primenitZnaki = (arr) => arr.flatMap((e) => {
  if (!e || !e.t) return [e];
  const isPow = /10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(e.t);
  return znaki(isPow ? { ...e, size: Math.max(e.size, 5.3) } : e);
});

/** Наглядная числовая прямая на листе А4 (масштаб точный, подписи разнесены). */
function shkalaNaListe(r, x, y, w, { otvety = false } = {}) {
  const x0 = x + 14;
  const x1 = x + w - 14;
  const len = x1 - x0;
  const px = x0 + Math.max(0, Math.min(1, r.pos)) * len;
  const pxMid = x0 + len / 2;
  const roundedIsRight = r.exact ? (r.pos >= 0.5) : ((r.sign > 0 && r.upMag) || (r.sign < 0 && !r.upMag));
  const targetX = r.exact ? px : (roundedIsRight ? x1 : x0);

  const out = [
    liniya(x + 4, y, x + w - 4, y, 0.55, '#222'),
    put(`M${x + w - 4} ${y - 1.5}L${x + w - 0.5} ${y}L${x + w - 4} ${y + 1.5}Z`, { fill: '#222' }),
    // Деления через 1/10 отрезка (узнаваемая школьная шкала)
    ...Array.from({ length: 11 }, (_, i) => {
      const tx = x0 + (i / 10) * len;
      const major = i === 0 || i === 10;
      const mid = i === 5;
      const hh = major ? 3.8 : mid ? 2.8 : 1.5;
      const lw = major ? 0.65 : mid ? 0.45 : 0.25;
      return liniya(tx, y - hh, tx, y + hh, lw, major ? '#222' : '#666');
    }),
    // Подписи концов и середины строго ниже линии
    T(r.leftVal, x0, y + 9.2, 4.4, { c: otvety && !roundedIsRight ? OTV : '#222' }),
    T(r.midVal, pxMid, y + 8.6, 3.6, { c: '#666' }),
    T(r.rightVal, x1, y + 9.2, 4.4, { c: otvety && roundedIsRight ? OTV : '#222' }),
  ];

  if (otvety) {
    // На листе ответов отмечаем исходную точку и стрелку к ближайшему круглому числу
    if (!r.exact) {
      const mx = (px + targetX) / 2;
      out.push(put(`M${px.toFixed(1)} ${y - 1.2}Q${mx.toFixed(1)} ${y - 9} ${targetX.toFixed(1)} ${y - 1.2}`, { stroke: OTV, lw: 0.55 }));
    }
    out.push(
      liniya(px, y - 5.5, px, y, 0.4, '#2a5db0'),
      put(`M${(px - 1.6).toFixed(1)} ${y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`, { fill: '#2a5db0', stroke: '#fff', lw: 0.3 }),
      T(r.ishh, Math.max(x0 + 4, Math.min(x1 - 4, px)), y - 7.4, 4.2, { c: '#2a5db0' }),
    );
  }
  return out;
}

/* ---------- 1. Памятка ---------- */
const listPamyatka = () => {
  const rDemo = okruglit('399,97', -1);
  const demoLine = okruglit('6,7', 0);
  const out = [
    ...zagolovok('Памятка: округление чисел', 'как за три шага округлить любое число до нужного разряда'),
    levo('Правило за три шага', 12, 36, 5.6, { zhirno: true, c: OTV }),
    pole(12, 40, 186, 38, '#fff3c9', 0.4),
    levo('1. Найди цифру разряда, до которого нужно округлить.', 17, 48, 4.8),
    levo('2. Посмотри на цифру справа: 0, 1, 2, 3, 4 – оставь цифру разряда без изменений;', 17, 56, 4.8),
    levo('    5, 6, 7, 8, 9 – прибавь к ней 1.', 17, 64, 4.8),

    levo('3. В целой части цифры справа замени нулями, в дробной – отбрось.', 17, 72, 4.8),
    levo('Точное число пиши через «=», округлённое – через «≈».', 12, 88, 4.8, { zhirno: true }),

    levo('Таблица разрядов (от миллионов до тысячных)', 12, 99, 5.4, { zhirno: true, c: OTV }),
    ...tablica(12, 103, [62, 62, 62], 7.6, [
      ['Разряд', 'Число', 'Округлили'],
      ...RAZRYADY.map((q) => {
        const primer = q.p >= 0 ? '4 285 617' : '4 285,6174';
        const res = okruglit(primer, q.p);
        return [q.korotko, primer, `${res.znak} ${res.otvet}`];
      }),
    ], { shapka: 8.5, size: 4.3, levyy: [0], znachki: true }).chasti,

    levo('Случай с девятками: перенос влево', 12, 200, 5.4, { zhirno: true, c: OTV }),
    pole(12, 204, 186, 17, '#fffdf3', 0.35),
    levo(`399,97 до десятых: 9 + 1 = 10, единица переходит влево → 399,97 ≈ ${rDemo.otvet}.`, 17, 212, 4.6, { zhirno: true }),
    levo('1,005 до сотых ≈ 1,01. Пятёрка всегда увеличивает цифру слева на 1.', 17, 218.5, 4.4),

    levo('Округление на числовой прямой', 12, 231, 5.4, { zhirno: true, c: OTV }),
    ...shkalaNaListe(demoLine, 12, 246, 186, { otvety: true }),
    ...abzac('Не округляй по цепочке: 6,49 до целых ≈ 6, а не 6,49 → 6,5 → 7. Смотри сразу на первую цифру справа от нужного разряда.', 12, 265, 186, 4.4).chasti,
  ];
  return primenitZnaki(out);
};

/* ---------- 2. Округли натуральные числа ---------- */
const listNaturalnye = (otvety) => {
  const stroki = [['№', 'Число', 'Разряд', otvety ? 'Ответ' : 'Запиши ответ']];
  LIST_NATURALNYE.forEach(([n, p], i) => {
    const r = okruglit(n, p);
    stroki.push([String(i + 1), n, RAZRYAD_PO_P[p].korotko, otvety ? `${r.znak} ${r.otvet}` : '']);
  });
  const t = tablica(12, 36, [12, 46, 56, 72], 14, stroki, {
    shapka: 9.5,
    size: 4.8,
    levyy: [2],
    cveta: (_, j) => (otvety && j === 3 ? OTV : null),
  });
  const podsk = otvety
    ? levo('Помни: после округления натурального числа все цифры справа меняются на нули.', 12, t.niz + 9, 4.4)
    : levo('Подсказка: найди нужный разряд и посмотри на цифру сразу справа от него.', 12, t.niz + 9, 4.4);
  return [...zagolovok(otvety ? 'Округли натуральные числа: ответы' : 'Округли натуральные числа', otvety ? '' : 'поставь знак ≈ и замени оставшиеся цифры нулями'), ...t.chasti, podsk];
};

/* ---------- 3. Округли десятичные дроби ---------- */
const listDesyatichnye = (otvety) => {
  const stroki = [['№', 'Число', 'Разряд', otvety ? 'Ответ' : 'Запиши ответ']];
  LIST_DESYATICHNYE.forEach(([n, p], i) => {
    const r = okruglit(n, p);
    stroki.push([String(i + 1), n, RAZRYAD_PO_P[p].korotko, otvety ? `${r.znak} ${r.otvet}` : '']);
  });
  const t = tablica(12, 36, [12, 44, 54, 76], 14, stroki, {
    shapka: 9.5,
    size: 4.8,
    levyy: [2],
    cveta: (_, j) => (otvety && j === 3 ? OTV : null),
  });
  const podsk = otvety
    ? levo('Для отрицательного числа округляем число без минуса, потом возвращаем «−».', 12, t.niz + 9, 4.4)
    : levo('Подсказка: в дробной части все цифры после нужного разряда отбрасываются.', 12, t.niz + 9, 4.4);
  return [...zagolovok(otvety ? 'Округли десятичные дроби: ответы' : 'Округли десятичные дроби', otvety ? '' : 'округли до указанного разряда; девятки переносят единицу влево'), ...t.chasti, podsk];
};

/* ---------- 4. На числовой прямой ---------- */
const listPryamaya = (otvety) => {
  const out = [...zagolovok(otvety ? 'Округление на числовой прямой: ответы' : 'Округление на числовой прямой', otvety ? '' : 'отметь число точкой, обведи ближайшее круглое число и запиши ответ')];
  LIST_PRYAMAYA.forEach(({ n, p }, i) => {
    const r = okruglit(n, p);
    const y = 38 + i * 40;
    const nazv = `${i + 1}. Отметь число ${r.ishh} и округли ${r.razryad.nazv}.`;
    out.push(levo(nazv, 12, y, 4.8, { zhirno: true }));
    if (otvety) {
      out.push(levo(`${r.ishh} ${r.znak} ${r.otvet}`, 152, y, 4.8, { zhirno: true, c: OTV }));
    } else {
      out.push(levo('Ответ: __________', 152, y, 4.6));
    }
    out.push(...shkalaNaListe(r, 12, y + 15, 186, { otvety }));
    if (i < LIST_PRYAMAYA.length - 1) out.push(liniya(12, y + 32, 198, y + 32, 0.2, '#ddd'));
  });
  return out;
};

/* ---------- 5. Прикинь ответ ---------- */
const listPrikidka = (otvety) => {
  const stroki = [['№', 'Выражение', 'Округли', otvety ? 'Прикидка' : 'Ответ ≈']];
  LIST_PRIKIDKA.forEach((item, i) => {
    const ra = okruglit(item.a, item.p);
    const rb = okruglit(item.b, item.b.includes(',') || Number(item.b.replace(/\s+/g, '')) >= 100 ? item.p : 1);
    const na = Number(ra.otvetKorotko.replace(/\s+/g, '').replace(',', '.'));
    const nb = Number(rb.otvetKorotko.replace(/\s+/g, '').replace(',', '.'));
    let res = 0;
    if (item.op === '+') res = na + nb;
    else if (item.op === '−') res = na - nb;
    else if (item.op === '·') res = na * nb;
    else if (item.op === ':') res = na / nb;
    const resStr = String(Math.round(res * 100) / 100).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const bVal = item.op === ':' && item.b === '3' ? '3' : item.op === ':' && item.b === '2' ? '2' : item.op === ':' && item.b === '4' ? '4' : item.op === '·' && item.b.length === 1 ? item.b : rb.otvetKorotko;
    const bNum = Number(bVal.replace(/\s+/g, '').replace(',', '.'));
    if (item.op === '·') res = na * bNum;
    if (item.op === ':') res = na / bNum;
    const finalRes = String(Math.round(res * 100) / 100).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    stroki.push([
      String(i + 1),
      item.wyr,
      otvety ? `${ra.otvetKorotko} ${item.op} ${bVal}` : '',
      otvety ? `≈ ${finalRes}` : '',
    ]);
  });
  const t = tablica(12, 36, [12, 54, 68, 52], 15.8, stroki, {
    shapka: 9.5,
    size: 4.8,
    levyy: [],
    cveta: (_, j) => (otvety && j >= 2 ? OTV : null),
  });
  return [
    ...zagolovok(otvety ? 'Прикинь ответ: ответы' : 'Прикинь ответ', otvety ? '' : 'округли числа так, чтобы посчитать в уме'),
    ...t.chasti,
    levo(otvety ? 'Прикидка помогает быстро заметить грубую ошибку в вычислениях.' : 'Сначала округли каждое число, потом устно найди приближённый ответ.', 12, t.niz + 9, 4.4),
  ];
};

/* ---------- 6. Задачи (избыток и недостаток) ---------- */
const listZadachi = (otvety) => {
  const out = zadaniya(
    'Задачи: округли вверх или вниз',
    'подумай по смыслу задачи, какой ответ нужен – с избытком или с недостатком',
    LIST_ZADACHI,
    { otvety, strok: 2, size: 4.4, verh: 38, shag: 8.2 },
  );
  if (otvety) {
    out.push(
      pole(12, 224, 186, 47, '#fff3c9', 0.4),
      levo('Как выбирать в текстовых задачах', 18, 234, 5.2, { zhirno: true, c: OTV }),
      levo('• Округляй с избытком (вверх), когда нужно, чтобы хватило на всех или на всё:', 18, 243, 4.4),
      levo('   ряды, лодки, автобусы, банки, лотки, пачки плитки.', 18, 250, 4.4),
      levo('• Округляй с недостатком (вниз), когда считаешь целые покупки или полные части:', 18, 258, 4.4),
      levo('   карандаши, булки, кольца из проволоки, полные страницы альбома.', 18, 265, 4.4),
    );
  }
  return out;
};

const ikona = `<line x1="18" y1="54" x2="102" y2="54" stroke="#222" stroke-width="2.2"/>`
  + `<line x1="24" y1="45" x2="24" y2="63" stroke="#222" stroke-width="2.2"/>`
  + `<line x1="96" y1="45" x2="96" y2="63" stroke="#b30062" stroke-width="2.8"/>`
  + `<line x1="60" y1="49" x2="60" y2="59" stroke="#666" stroke-width="1.6"/>`
  + `<path d="M 74 51 Q 85 36 95 50" fill="none" stroke="#b30062" stroke-width="2" stroke-dasharray="4 2"/>`
  + `<circle cx="74" cy="54" r="5" fill="#2a5db0" stroke="#fff" stroke-width="1.4"/>`
  + `<circle cx="96" cy="54" r="4.5" fill="#b30062"/>`
  + text('399,97 ≈ 400,0', 60, 29, 8.8, 'b');

export const NABORY = {
  okrug: nabor('okruglenie-chisel', [
    { id: 'pamyatka', n: 'Памятка: правила округления чисел', alt: 'правило за три шага, таблица разрядов и перенос девяток', t: 'Памятка с правилами и таблицей', listy: listy(listPamyatka) },
    { id: 'naturalnye', n: 'Округли натуральные числа: задания', alt: '16 примеров от десятков до миллионов и лист ответов', t: 'Округли натуральные числа, с ответами', listy: dva(listNaturalnye) },
    { id: 'desyatichnye', n: 'Округли десятичные дроби: задания', alt: '16 примеров до целых, десятых, сотых и тысячных с ответами', t: 'Округли десятичные дроби, с ответами', listy: dva(listDesyatichnye) },
    { id: 'pryamaya', n: 'Округление на числовой прямой: задания', alt: 'шесть числовых шкал с делениями и ответами', t: 'Числовая прямая: 6 шкал с ответами', listy: dva(listPryamaya) },
    { id: 'prikidka', n: 'Прикинь ответ: устный счёт с округлением', alt: '14 выражений для прикидки и лист ответов', t: 'Прикинь ответ: 14 примеров с ответами', listy: dva(listPrikidka) },
    { id: 'zadachi', n: 'Задачи на округление с избытком и недостатком', alt: 'восемь задач про ряды, банки, лодки и покупки с ответами', t: 'Текстовые задачи с ответами', listy: dva(listZadachi) },
  ], [0, 3, 1, '#2a5db0'], ['Округление чисел', 'правила, шкалы, задачи', ikona]),
};

export { shirina };
