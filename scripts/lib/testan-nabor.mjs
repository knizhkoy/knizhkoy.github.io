// Листы А4 для печати к странице «Тесты по английскому языку».
// Пять наборов: тест A1–A2 (2 варианта), тест B1, времена-памятка, неправильные глаголы, чтение с вопросами.
import { BANK, GLAGOLY, TEKSTY, VREMENA } from '../../site/js/engine/testan.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, listy, OTV, pamyatka, pole, T, tablica, zadaniya, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const BUKVY = ['A', 'B', 'C', 'D'];

/** Форматирование тестового задания с 4 вариантами в два ровных столбца. */
function testList(nazv, pod, voprosy, { otvety = false } = {}) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? '' : pod)];
  let y = 34;
  voprosy.forEach((v, i) => {
    const qText = v.f && v.t !== 'reading' ? `${i + 1}. ${v.q} ${v.f}` : `${i + 1}. ${v.q}`;
    const a = abzac(qText, 12, y, 172, 3.9, { shag: 5.0 });
    out.push(...a.chasti);
    y = a.niz;
    if (otvety) {
      const ot = `${BUKVY[v.a]}) ${v.o[v.a]} – ${v.e}`;
      const b = abzac(ot, 18, y, 166, 3.85, { zhirno: true, c: OTV, shag: 5.0 });
      out.push(...b.chasti);
      y = b.niz + 2.8;
    } else {
      const row1L = `${BUKVY[0]}) ${v.o[0]}`;
      const row1R = `${BUKVY[1]}) ${v.o[1]}`;
      const row2L = `${BUKVY[2]}) ${v.o[2]}`;
      const row2R = `${BUKVY[3]}) ${v.o[3]}`;
      out.push(levo(row1L, 18, y + 2.5, 3.85));
      out.push(levo(row1R, 106, y + 2.5, 3.85));
      out.push(levo(row2L, 18, y + 7.2, 3.85));
      out.push(levo(row2R, 106, y + 7.2, 3.85));
      out.push(liniya(18, y + 9.6, 192, y + 9.6, 0.15, '#bbb'));
      y += 13.8;
    }
  });
  if (y < 245) {
    const fy = Math.min(272, Math.max(y + 6, 250));
    out.push(pole(12, fy, 186, 18, '#fffdf3', 0.3));
    out.push(levo(otvety ? 'Проверь себя: отметь вопросы, где ты ошибся, и повтори правило.' : 'Ответы запиши в тетрадь или подчеркни нужную букву на листе.', 16, fy + 10.5, 4.1, { c: '#444' }));
  }
  return out;
}

const A1A2_V1_IDS = ['tb01', 'tb05', 'ps01', 'ps03', 'pc01', 'pt02', 'pt04', 'fu01', 'md01', 'ar01', 'pr02', 'cm01'];
const A1A2_V2_IDS = ['tb03', 'tb07', 'ps02', 'ps04', 'pc02', 'pt06', 'pt05', 'fu02', 'md03', 'ar02', 'pr03', 'cm02'];
const B1_IDS = ['pf01', 'pf05', 'pf07', 'pf11', 'ar14', 'pr15', 'cn02', 'cn05', 'pv03', 'pv09', 'rp01', 'rp09'];
const byId = (ids) => ids.map((id) => BANK.find((v) => v.id === id)).filter(Boolean);

const listA1A2 = (o) => [
  ...testList('Тест A1–A2, вариант 1', 'выбери один верный ответ в каждом задании', byId(A1A2_V1_IDS), { otvety: o }),
];
const listA1A2v2 = (o) => [
  ...testList('Тест A1–A2, вариант 2', 'выбери один верный ответ в каждом задании', byId(A1A2_V2_IDS), { otvety: o }),
];
const listB1 = (o) => [
  ...testList('Тест B1 по грамматике', 'выбери один верный ответ; проверь себя по второму листу', byId(B1_IDS), { otvety: o }),
];

/** Памятка по временам на одном листе А4. */
const listVremena = () => {
  const out = [...zagolovok('Времена английского глагола: памятка', 'все примеры с одним глаголом work (работать)')];
  const rows = [['Время', 'Пример', 'Когда используем'], ...VREMENA];
  const t = tablica(12, 34, [48, 56, 82], 14.5, rows, { shapka: 10, levyy: [0, 1, 2], size: 4.1, shs: 4.0 });
  out.push(...t.chasti);
  let y = t.niz + 10;
  out.push(levo('Схема выбора артикля', 12, y, 5.4, { zhirno: true, c: OTV }));
  y += 7;
  const art = [
    ['1. Неисчисляемое или множественное число в общем смысле?', 'Артикль не нужен: water, books.'],
    ['2. Понятно, о каком именно предмете речь, или он единственный?', 'Ставь the: the sun, the door.'],
    ['3. Предмет исчисляемый, один и назван впервые?', 'Ставь a перед согласным звуком, an перед гласным: a pen, an apple.'],
  ];
  for (const [z, s] of art) {
    out.push(pole(12, y, 186, 17, '#fffdf3', 0.3));
    const a1 = abzac(z, 16, y + 6, 174, 4.1, { zhirno: true });
    const a2 = abzac(s, 16, y + 12, 174, 4.0, { c: '#444' });
    out.push(...a1.chasti, ...a2.chasti);
    y += 20;
  }
  out.push(pole(12, y + 2, 186, 20, '#fff3c9', 0.35));
  out.push(levo('Слова-помощники: always, every day – Present Simple; now, Look! – Present Continuous;', 16, y + 9, 3.9));
  out.push(levo('yesterday, ago, last week – Past Simple; already, yet, ever, since, for – Present Perfect.', 16, y + 15.5, 3.9));
  return out;
};

/** Таблица неправильных глаголов (первые 50 самых частых на листе 1, остальные 50 на листе 2). */
const listGlagoly = (chast) => () => {
  const srez = chast === 1 ? GLAGOLY.slice(0, 50) : GLAGOLY.slice(50, 100);
  const levoCol = srez.slice(0, 25);
  const pravoCol = srez.slice(25, 50);
  const fmt = (a) => [['V1', 'V2', 'V3', 'Перевод'], ...a.map(([v1, v2, v3, p]) => [v1, v2, v3, p])];
  const t1 = tablica(10, 34, [19, 19.5, 19.5, 35], 8.9, fmt(levoCol), { shapka: 8, levyy: [0, 1, 2, 3], size: 3.4, shs: 3.5 });
  const t2 = tablica(107, 34, [19, 19.5, 19.5, 35], 8.9, fmt(pravoCol), { shapka: 8, levyy: [0, 1, 2, 3], size: 3.4, shs: 3.5 });
  return [
    ...zagolovok(`Неправильные глаголы (${chast === 1 ? '1–50' : '51–100'})`, 'учи сразу три формы вместе с переводом'),
    ...t1.chasti,
    ...t2.chasti,
    levo(chast === 1 ? 'Продолжение таблицы (глаголы 51–100) – на втором листе.' : 'Совет: читай вслух цепочкой, например go – went – gone.', 12, Math.max(t1.niz, t2.niz) + 9, 4.1, { c: '#444' }),
  ];
};

/** Чтение с вопросами: 2 коротких текста и 6 вопросов с ответами. */
const listChtenie = (o) => {
  const t1 = TEKSTY[0];
  const t2 = TEKSTY[3];
  const q1 = BANK.filter((v) => v.t === 'reading' && v.f === `Text: ${t1.zag}`);
  const q2 = BANK.filter((v) => v.t === 'reading' && v.f === `Text: ${t2.zag}`);
  const out = [...zagolovok(o ? 'Чтение с вопросами: ответы' : 'Чтение с вопросами (A1–A2)', o ? '' : 'прочитай два коротких текста и ответь на вопросы')];
  let y = 33;
  for (const [tx, qs] of [[t1, q1], [t2, q2]]) {
    out.push(levo(tx.zag, 12, y, 4.8, { zhirno: true, c: OTV }));
    y += 5;
    if (!o) {
      const a = abzac(tx.txt, 16, y + 6, 150, 3.85);
      const boxH = Math.max(24, a.niz - y + 1);
      out.push(pole(12, y, 186, boxH, '#fffdf3', 0.3));
      out.push(...a.chasti);
      y += boxH + 7;
    }
    qs.forEach((v, i) => {
      const qa = abzac(`${i + 1}. ${v.q}`, 12, y, 172, 4.1);
      out.push(...qa.chasti);
      y = qa.niz + 0.5;
      if (o) {
        const oa = abzac(`${BUKVY[v.a]}) ${v.o[v.a]} – ${v.e}`, 18, y, 166, 4.0, { zhirno: true, c: OTV });
        out.push(...oa.chasti);
        y = oa.niz + 4;
      } else {
        out.push(levo(`${BUKVY[0]}) ${v.o[0]}`, 18, y + 3.2, 3.9));
        out.push(levo(`${BUKVY[1]}) ${v.o[1]}`, 106, y + 3.2, 3.9));
        out.push(levo(`${BUKVY[2]}) ${v.o[2]}`, 18, y + 8.6, 3.9));
        out.push(levo(`${BUKVY[3]}) ${v.o[3]}`, 106, y + 8.6, 3.9));
        y += 14.5;
      }
    });
    y += 6;
  }
  if (o) {
    out.push(pole(12, 248, 186, 20, '#fff3c9', 0.3));
    out.push(levo('После проверки перечитай текст и выпиши незнакомые слова в тетрадь.', 16, 260, 4.1));
  }
  return out;
};

const testanNabor = nabor('testy-po-angliyskomu-yazyku', [
  { id: 'test-a1-a2', n: 'Тест по английскому A1–A2: два варианта', alt: 'два варианта теста по 12 вопросов с ответами', t: 'Тест A1–A2: 2 варианта с ответами', listy: listy(() => listA1A2(false), () => listA1A2(true), () => listA1A2v2(false), () => listA1A2v2(true)) },
  { id: 'test-b1', n: 'Тест по английскому B1: грамматика', alt: '12 вопросов уровня B1 с ответами и объяснениями', t: 'Тест B1 с ответами', listy: dva(listB1) },
  { id: 'vremena', n: 'Времена английского глагола: памятка', alt: 'таблица времён с глаголом work и схема артиклей', t: 'Памятка: времена и артикли', listy: listy(listVremena) },
  { id: 'nepravilnye-glagoly', n: 'Неправильные глаголы: таблица 100 штук', alt: 'сто неправильных глаголов с тремя формами и переводом', t: 'Таблица: 100 неправильных глаголов', listy: listy(listGlagoly(1), listGlagoly(2)) },
  { id: 'chtenie', n: 'Чтение на английском с вопросами', alt: 'два коротких текста A1–A2 и шесть вопросов с ответами', t: 'Чтение: 2 текста с ответами', listy: dva(listChtenie) },
], [2, 0, 3, '#2a5db0'], ['Тесты по английскому', 'уровень, грамматика, слова', `<rect x="24" y="24" width="72" height="52" rx="6" fill="#cfe3ff" stroke="#222" stroke-width="1.8"/>${text('A1–C1', 60, 56, 15, 'b')}`]);

export const NABORY = { testan: testanNabor };
