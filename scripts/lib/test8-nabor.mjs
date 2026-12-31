// Листы А4 для страницы «Тесты 8 класс»: 5 наборов с ответами на отдельных листах.
import { FIZ } from '../../site/js/engine/test8-fiz.js';
import { HIM } from '../../site/js/engine/test8-him.js';
import { IST } from '../../site/js/engine/test8-ist.js';
import { ALG } from '../../site/js/engine/test8-alg.js';
import { GEOM } from '../../site/js/engine/test8-geom.js';
import { RUS } from '../../site/js/engine/test8-rus.js';
import { BUKVY } from '../../site/js/engine/test8-slova.js';
import { text } from './listy.mjs';
import { abzac, levo, liniya, OTV, razbit, T, zagolovok } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const bezMarkup = (s) => String(s ?? '').replace(/<[^>]+>/g, '');

/** Лист с тестовыми вопросами в два столбца вариантов А–Г (или ответами на отдельном листе). */
function listTesta(nazv, pod, voprosy, otvety) {
  if (otvety) {
    const out = [...zagolovok(`${nazv}: ответы`, 'сверь свои буквы с ключом')];
    let y = 38;
    voprosy.forEach((q, i) => {
      const a = abzac(`${i + 1}. ${BUKVY[q.p]} – ${q.v[q.p]}`, 12, y, 172, 4.4, { zhirno: true, c: OTV });
      out.push(...a.chasti);
      y = a.niz + 0.5;
      const b = abzac(bezMarkup(q.o), 18, y, 166, 4.0);
      out.push(...b.chasti);
      y = b.niz + 5.6;
      if (i < voprosy.length - 1) out.push(liniya(12, y - 5.6, 198, y - 5.6, 0.2, '#ccc'));
    });
    if (y < 245) out.push(levo('Отметка: 9–10 верных – 5; 7–8 – 4; 5–6 – 3; меньше 5 – повтори тему.', 12, 268, 4.2));
    return out;
  }

  const out = [...zagolovok(nazv, pod)];
  let y = 34;
  voprosy.forEach((q, i) => {
    const qText = q.fraza && !q.q.includes(bezMarkup(q.fraza).replace(/[.!?]$/, '')) ? `${q.q} (${bezMarkup(q.fraza)})` : q.q;
    const a = abzac(`${i + 1}. ${bezMarkup(qText)}`, 12, y, 172, 4.2, { zhirno: true });
    out.push(...a.chasti);
    y = a.niz + 1.0;
    const colW = 77;
    for (let r = 0; r < 2; r++) {
      const iL = r * 2;
      const iR = r * 2 + 1;
      const lSt = razbit(`${BUKVY[iL]}) ${q.v[iL]}`, colW, 3.9, false);
      const rSt = razbit(`${BUKVY[iR]}) ${q.v[iR]}`, colW, 3.9, false);
      lSt.forEach((s, li) => out.push(levo(s, 16, y + li * 4.9, 3.9)));
      rSt.forEach((s, li) => out.push(levo(s, 106, y + li * 4.9, 3.9)));
      y += Math.max(lSt.length, rSt.length) * 4.7;
    }
    if (i < voprosy.length - 1) {
      out.push(liniya(12, y - 1.9, 198, y - 1.9, 0.2, '#bbb'));
      y += 3.5;
    }
  });
  const nizY = Math.max(264, Math.min(278, y + 6));
  out.push(levo('Запиши ответы: ' + voprosy.map((_, i) => `${i + 1}) ___`).join('  '), 12, nizY, 3.8));
  if (nizY > 281) throw new Error(`${nazv}: низ листа ${nizY.toFixed(1)} мм`);
  return out;
}

const vybr = (arr, idxs) => idxs.map((i) => arr[i]);

const FIZ_V1 = vybr(FIZ, [1, 4, 5, 16, 17, 30, 45, 47, 51, 75]);
const FIZ_V2 = vybr(FIZ, [2, 9, 18, 20, 32, 46, 52, 55, 60, 77]);
const HIM_SET = vybr(HIM, [0, 1, 9, 16, 17, 31, 32, 45, 46, 64]);
const IST_SET = vybr(IST, [0, 1, 3, 4, 16, 19, 30, 33, 35, 45]);
const ALG_GEOM_SET = [...vybr(ALG, [0, 12, 13, 24, 37]), ...vybr(GEOM, [0, 2, 12, 14, 37])];
const RUS_SET = vybr(RUS, [0, 1, 2, 3, 15, 16, 30, 33, 45, 46]);

export const NABORY = {
  test8: nabor(
    'testy-8-klass',
    [
      {
        id: 'fizika',
        n: 'Тест по физике 8 класс: два варианта с ответами',
        alt: 'тепловые, электрические, магнитные и световые явления с ключом',
        t: 'Физика: вариант 1 и ответы',
        listy: dva((o) => listTesta('Физика 8 класс, вариант 1', 'обведи верную букву в каждом вопросе', FIZ_V1, o)),
      },
      {
        id: 'fizika-2',
        n: 'Тест по физике 8 класс: второй вариант с ответами',
        alt: 'второй вариант по физике за 8 класс с разбором ответов',
        t: 'Физика: вариант 2 и ответы',
        listy: dva((o) => listTesta('Физика 8 класс, вариант 2', 'обведи верную букву в каждом вопросе', FIZ_V2, o)),
      },
      {
        id: 'himiya',
        n: 'Тест по химии 8 класс с ответами',
        alt: 'смеси, молекулярная масса, уравнения реакций и классы веществ',
        t: 'Химия: 10 вопросов с ответами',
        listy: dva((o) => listTesta('Химия 8 класс', 'выбери один верный ответ', HIM_SET, o)),
      },
      {
        id: 'istoriya',
        n: 'Тест по истории 8 класс: XVIII век с ответами',
        alt: 'Пётр I, дворцовые перевороты, Екатерина II и Просвещение',
        t: 'История XVIII века с ответами',
        listy: dva((o) => listTesta('История 8 класс: XVIII век', 'обведи верную букву', IST_SET, o)),
      },
      {
        id: 'algebra-geometriya',
        n: 'Тест по алгебре и геометрии 8 класс с ответами',
        alt: 'дроби, корни, квадратные уравнения, углы и площади',
        t: 'Алгебра и геометрия с ответами',
        listy: dva((o) => listTesta('Алгебра и геометрия, 8 класс', 'реши задачи и отметь верный ответ', ALG_GEOM_SET, o)),
      },
      {
        id: 'russkiy',
        n: 'Тест по русскому языку 8 класс с ответами',
        alt: 'словосочетание, односоставные предложения, запятые и обращения',
        t: 'Русский язык: 10 вопросов с ответами',
        listy: dva((o) => listTesta('Русский язык 8 класс', 'выбери верный ответ', RUS_SET, o)),
      },
    ],
    [0, 2, 4, '#2a5db0'],
    [
      'Тесты 8 класс',
      '9 предметов с ответами',
      `${text('А  Б  В  Г', 60, 42, 12, 'b')}<rect x="24" y="52" width="16" height="16" rx="2" fill="#ffe27a" stroke="#222" stroke-width="1.2"/>${text('5', 32, 64, 11, 'b')}<rect x="52" y="52" width="44" height="16" rx="2" fill="#f6f3e8" stroke="#222" stroke-width="1.2"/>${text('✓', 74, 64, 11, 'b')}`,
    ],
  ),
};
