// Наборы печатных листов А4 для страницы «Тесты по информатике».
// Собираются только через listy / dva из chasti-lista.mjs и shkola-listy.mjs.
import { abzac, levo, liniya, OTV, pole, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { text } from './listy.mjs';
import { VOPROSY as B1 } from '../../site/js/engine/testinf-baza-1.js';
import { VOPROSY as B2 } from '../../site/js/engine/testinf-baza-2.js';
import { VOPROSY as B3 } from '../../site/js/engine/testinf-baza-3.js';
import { VOPROSY as B4 } from '../../site/js/engine/testinf-baza-4.js';

const BUKVY = ['А', 'Б', 'В', 'Г'];
const chistit = (s) => String(s)
  .replace(/\s*→\s*/g, ', ')
  .replace(/↔/g, ' = ')
  .replace(/≥/g, '>=')
  .replace(/—/g, '–')
  .replace(/ⁱ/g, '^i')
  .replace(/ᴺ/g, '^N');

/** Лист тестовых вопросов: варианты А–Г в два ровных столбца, ширина вопроса <= 172 мм. */
function listTesta(nazv, pod, voprosy, otvety = false) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'проверь свои ответы и разбери ошибки' : pod)];
  let y = 34;
  const shir = 160;
  const colW = 86;

  voprosy.forEach((q, i) => {
    const tekstVop = chistit(`${i + 1}. ${q.q}`);
    const a = abzac(tekstVop, 12, y, shir, 4.2, { zhirno: true, shag: 5.7 });
    out.push(...a.chasti);
    y = a.niz;

    if (otvety) {
      const verno = chistit(`${BUKVY[q.a]}) ${q.v[q.a]}`);
      const o = abzac(`Ответ: ${verno}. ${chistit(q.o)}`, 16, y + 0.5, shir - 6, 3.9, { c: OTV, shag: 5.2 });
      out.push(...o.chasti);
      y = o.niz + 3.2;
    } else {
      const r1a = abzac(`${BUKVY[0]}) ${chistit(q.v[0])}`, 16, y + 0.8, colW - 4, 3.9, { shag: 5.0 });
      const r1b = abzac(`${BUKVY[1]}) ${chistit(q.v[1])}`, 16 + colW, y + 0.8, colW - 4, 3.9, { shag: 5.0 });
      out.push(...r1a.chasti, ...r1b.chasti);
      y = Math.max(r1a.niz, r1b.niz);

      const r2a = abzac(`${BUKVY[2]}) ${chistit(q.v[2])}`, 16, y + 0.8, colW - 4, 3.9, { shag: 5.0 });
      const r2b = abzac(`${BUKVY[3]}) ${chistit(q.v[3])}`, 16 + colW, y + 0.8, colW - 4, 3.9, { shag: 5.0 });
      out.push(...r2a.chasti, ...r2b.chasti);
      y = Math.max(r2a.niz, r2b.niz) + 3.5;

      if (i < voprosy.length - 1) {
        out.push(liniya(12, y - 1.5, 198, y - 1.5, 0.18, '#d4d0c4'));
        y += 1.4;
      }
    }
  });

  const podY = Math.max(y + 4, 260);
  out.push(pole(12, podY, 186, 12, otvety ? '#fff3c9' : '#f6f3e8', 0.3));
  if (otvety) {
    out.push(levo('Если ошибся, вернись к правилу на странице и реши этот номер ещё раз.', 16, podY + 7.5, 3.9));
  } else {
    out.push(levo(`Твои ответы (1–${voprosy.length}): ___________________________________  Отметка: ______`, 16, podY + 7.5, 3.9));
  }

  return out;
}

/** Двухколоночный лист для коротких программ на Python (10 заданий, чтобы всё помещалось на А4). */
function listPython(nazv, pod, voprosy, otvety = false) {
  const out = [...zagolovok(otvety ? `${nazv}: ответы` : nazv, otvety ? 'проверь свой ответ и объяснение' : pod)];
  const colX = [12, 108];
  const colW = 88;
  const rowH = 44;
  const startY = 35;

  voprosy.forEach((q, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = colX[col];
    let y = startY + row * rowH;

    out.push(pole(x, y - 4, colW, rowH - 3, '#ffffff', 0.25));
    const a = abzac(chistit(`${i + 1}. ${q.q}`), x + 2.5, y, colW - 5, 3.8, { zhirno: true, shag: 4.9 });
    out.push(...a.chasti);
    y = a.niz;

    if (q.kod) {
      const stroki = q.kod.split('\n');
      const h = stroki.length * 4.1 + 2.2;
      out.push(pole(x + 2.5, y - 2.4, colW - 5, h + 1, '#f6f3e8', 0.2));
      stroki.forEach((st, idx) => {
        out.push(levo(st.trim(), x + 4.5 + (st.length - st.trimStart().length) * 1.6, y + 1.9 + idx * 4.1, 3.5));
      });
      y += h + 0.6;
    }

    if (otvety) {
      const verno = chistit(`${BUKVY[q.a]}) ${q.v[q.a]}`);
      const o = abzac(`Ответ: ${verno}. ${chistit(q.o)}`, x + 2.5, y + 2, colW - 25, 3.3, { c: OTV, shag: 4.1 });
      out.push(...o.chasti);
    } else {
      const r1 = `${BUKVY[0]}) ${chistit(q.v[0])}`;
      const r2 = `${BUKVY[1]}) ${chistit(q.v[1])}`;
      const r3 = `${BUKVY[2]}) ${chistit(q.v[2])}`;
      const r4 = `${BUKVY[3]}) ${chistit(q.v[3])}`;
      out.push(levo(r1, x + 3, y + 2.5, 3.6), levo(r2, x + colW / 2 + 1, y + 2.5, 3.6));
      out.push(levo(r3, x + 3, y + 7.5, 3.6), levo(r4, x + colW / 2 + 1, y + 7.5, 3.6));
    }
  });

  const podY = 260;
  out.push(pole(12, podY, 186, 12, otvety ? '#fff3c9' : '#f6f3e8', 0.3));
  if (otvety) {
    out.push(levo('Если ответ не совпал, проследи за значениями переменных шаг за шагом.', 16, podY + 7.5, 3.9));
  } else {
    out.push(levo(`Твои ответы (1–${voprosy.length}): ___________________________________  Отметка: ______`, 16, podY + 7.5, 3.9));
  }
  return out;
}

const poId = (spisok, ids) => ids.map((id) => spisok.find((q) => q.id === id)).filter(Boolean);
const VSE = [...B1, ...B2, ...B3, ...B4];

const K7 = poId(VSE, ['inf-01', 'inf-03', 'inf-09', 'inf-13', 'ust-01', 'ust-02', 'ust-04', 'fay-01', 'fay-03', 'fay-05']);
const K8 = poId(VSE, ['txt-01', 'txt-03', 'txt-06', 'cvz-01', 'cvz-04', 'cvz-06', 'sis-02', 'sis-03', 'log-01', 'log-03']);
const K9 = poId(VSE, ['alg-01', 'alg-02', 'alg-03', 'alg-05', 'tab-01', 'tab-03', 'baz-01', 'baz-05', 'set-02', 'set-04']);
const SIS = poId(VSE, ['sis-01', 'sis-04', 'sis-05', 'sis-06', 'sis-08', 'sis-09', 'sis-10', 'sis-13', 'sis-15', 'sis-20']);
const PYT = poId(VSE, ['py-01', 'py-02', 'py-03', 'py-04', 'py-05', 'py-08', 'py-09', 'py-14', 'py-18', 'py-21']);

export const NABORY = {
  testinf: nabor('testy-po-informatike', [
    {
      id: '7-klass',
      n: 'Тесты по информатике: 7 класс',
      alt: 'десять вопросов по информации, устройству ПК и файлам с ответами',
      t: '7 класс: 10 вопросов с ответами',
      listy: dva((o) => listTesta('Информатика: 7 класс', 'обведи одну букву верного ответа в каждом задании', K7, o)),
    },
    {
      id: '8-klass',
      n: 'Тесты по информатике: 8 класс',
      alt: 'десять вопросов по кодированию, системам счисления и логике с ответами',
      t: '8 класс: 10 вопросов с ответами',
      listy: dva((o) => listTesta('Информатика: 8 класс', 'выбери один верный ответ для каждого вопроса', K8, o)),
    },
    {
      id: '9-klass',
      n: 'Тесты по информатике: 9 класс',
      alt: 'десять вопросов по алгоритмам, таблицам, базам данных и сетям с ответами',
      t: '9 класс: 10 вопросов с ответами',
      listy: dva((o) => listTesta('Информатика: 9 класс', 'отметь верный вариант и проверь себя по второму листу', K9, o)),
    },
    {
      id: 'sistemy',
      n: 'Системы счисления: тест и ответы',
      alt: 'десять заданий на перевод между двоичной, восьмеричной и шестнадцатеричной системами',
      t: 'Системы счисления: 10 заданий с ответами',
      listy: dva((o) => listTesta('Системы счисления: тест', 'реши переводы на черновике и обведи верную букву', SIS, o)),
    },
    {
      id: 'python',
      n: 'Программы на Python: тест и ответы',
      alt: 'десять коротких программ на Python с вопросом что выведет код и ответами',
      t: 'Программы на Python: 10 заданий с ответами',
      listy: dva((o) => listPython('Программы на Python: тест', 'определи, что выведет каждая короткая программа', PYT, o)),
    },
  ], [0, 3, 4, '#2a5db0'], [
    'Тесты по информатике',
    '7–11 класс, 5 наборов',
    `<rect x="24" y="24" width="72" height="44" rx="4" fill="#ffe27a" stroke="#222" stroke-width="1.8"/>${text('1010 -> 10', 60, 42, 9.5, 'b')}${text('print(7 // 2)', 60, 58, 7.6, 'b').replace('<text', '<text style="fill:#b30062"')}`,
  ]),
};
