// Готовые печатные листы А4 для страниц «Карточки по математике, 2, 3 и 4 класс».
// Карточки рисует тот же движок, что и PDF на странице.
import { mestoStrok, razrezKartochki, razbitStroki, sobratListy, strokaLista, temyKlassa } from '../../site/js/engine/karmat.js';
import { levo, liniya, listy, OTV, pole, T } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';
import { kusochki, shirinaRyada } from '../../site/js/engine/drob-pokaz.js';

/** Памятка: все темы класса с образцами, равномерно по листу. */
function listPamyatka(klass) {
  const temy = temyKlassa(klass).filter((t) => !t.id.startsWith('smesh'));
  const out = [T(`Памятка по математике, ${klass} класс`, 105, 17, 7)];
  const shag = (280 - 26) / temy.length;
  temy.forEach((t, i) => {
    const y = 26 + i * shag;
    out.push(liniya(12, y, 198, y, 0.25, '#999'), levo(t.nazv, 12, y + 6.5, 5, { zhirno: true }));
    const st = razbitStroki(t.obrazec, 186, 4.8);
    const m = mestoStrok(st, 4.8, 5.8);
    st.forEach((s, j) => out.push(...strokaLista(s, 12, y + 8.9 + m.bazy[j], 4.8)));
  });
  return out;
}

/** 24 разрезные карточки «вопрос – ответ»: 4 столбца по 6. На обороте столбцы идут зеркально. */
function listRazrez24(klass, vid, nazv, oborot) {
  const pary = razrezKartochki(klass, vid);
  const out = [
    T(oborot ? `${nazv}: ответы (оборот)` : nazv, 105, 17, 6.4),
    T(oborot ? 'Печатай на обороте листа с вопросами, переворот по длинному краю' : 'Разрежь по линиям: ответ будет на обороте', 105, 26, 4.8, { c: '#444' }),
  ];
  const cw = 46.5;
  const ch = 41;
  for (let i = 0; i < 24; i++) {
    const c = i % 4;
    const x = 12 + (oborot ? 3 - c : c) * cw;
    const y = 33 + Math.floor(i / 4) * ch;
    out.push(pole(x, y, cw, ch, oborot ? '#fffdf3' : '#fff', 0.35));
    const txt = oborot ? pary[i].o : pary[i].v;
    const size = txt.length > 12 ? 5 : 6.4;
    const st = razbitStroki(txt, cw - 6, size, true);
    st.forEach((s, j) => {
      const yy = y + ch / 2 + size * 0.35 + (j - (st.length - 1) / 2) * size * 1.6;
      const color = oborot ? OTV : '#222222';
      if (kusochki(s).every((q) => typeof q === 'string')) out.push(T(s, x + cw / 2, yy, size, { c: color }));
      else out.push(...strokaLista(s, x + cw / 2 - shirinaRyada(kusochki(s), size, true) / 2, yy, size, { c: color, zhirno: true }));
    });
    out.push(levo(`№ ${i + 1}`, x + 2.5, y + ch - 3, 4.4, { c: '#666' }));
  }
  return out;
}

/** Лист карточек: страница заданий и страница ответов. */
const karty = (klass, temaId, vid, partiya) => {
  const n = vid === '4' ? 4 : 2;
  const list = (otvety) => sobratListy(klass, temaId, vid, n, partiya, otvety)[0];
  return listy(() => list(false), () => list(true));
};

const ikonka = (podpis) => `<rect x="20" y="18" width="80" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><line x1="60" y1="18" x2="60" y2="76" stroke="#222" stroke-width="1.2"/><line x1="20" y1="47" x2="100" y2="47" stroke="#222" stroke-width="1.2"/><text x="60" y="38" font-size="11" font-weight="700" text-anchor="middle" fill="#222">2 + 3</text><text x="60" y="66" font-size="10" font-weight="700" text-anchor="middle" fill="#b30062">${podpis}</text>`;

const TRETIY = {
  2: ['Сложение и вычитание', 'сложению и вычитанию', '24 карточки: плюс и минус'],
  3: ['Доли числа', 'долям числа', '24 карточки: доли'],
  4: ['Дроби от числа', 'дробям от числа', '24 карточки: дроби'],
};
const UMN = {
  2: ['Умножение на 2, 3, 4', 'таблице умножения на 2, 3 и 4'],
  3: ['Таблица умножения', 'таблице умножения на 6–9'],
  4: ['Устный счёт', 'устному умножению и делению'],
};

function postroitSpisok(klass) {
  const items = temyKlassa(klass).map((t, i) => ({
    id: `m${klass}-${t.id}`,
    n: `Карточки ${klass} класс: ${t.nazv}`,
    alt: `лист из двух карточек и лист ответов по теме «${t.nazv}» для ${klass} класса`,
    t: t.nazv,
    listy: karty(klass, t.id, '2', i + 1),
  }));
  items.push({
    id: `m${klass}-pamyatka`,
    n: `Памятка по математике, ${klass} класс`,
    alt: `образцы по всем темам ${klass} класса на одном листе`,
    t: 'Памятка с образцами',
    listy: listy(() => listPamyatka(klass)),
  });
  items.push({
    id: `m${klass}-razrez-4`,
    n: `4 карточки на листе, ${klass} класс`,
    alt: 'четыре разных варианта со смешанными заданиями и лист ответов',
    t: '4 смешанные карточки',
    listy: karty(klass, `smesh-${klass}`, '4', 15),
  });
  const razrez = (id, vid, nazv, chemu, t) => items.push({
    id: `m${klass}-vopr-${id}`,
    n: `Разрезные: ${nazv.toLowerCase()}, ${klass} класс`,
    alt: `24 двусторонние карточки вопрос – ответ по ${chemu}`,
    t,
    listy: dva((o) => listRazrez24(klass, vid, `${nazv}, ${klass} класс`, o)),
  });
  razrez('tablica', 'tablica', ...UMN[klass], klass === 4 ? '24 карточки: устный счёт' : '24 карточки: умножение');
  razrez('edinicy', 'edinicy', 'Единицы измерения', 'единицам измерения', '24 карточки: единицы');
  razrez('doli', 'tretiy', ...TRETIY[klass]);
  return items;
}

const gotovyy = (klass, gl, cvet) => nabor(`kartochki-po-matematike-${klass}-klass`, postroitSpisok(klass), [0, 1, gl, cvet], ['Карточки', `математика ${klass} класс`, ikonka(`${klass} класс`)]);

export const NABORY = {
  karmat2: gotovyy(2, 12, '#1d7a37'),
  karmat3: gotovyy(3, 13, '#2a5db0'),
  karmat4: gotovyy(4, 11, '#b30062'),
};
