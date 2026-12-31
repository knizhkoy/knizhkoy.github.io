// Набор печатных листов А4 для страницы «Контрольные работы 1 класс» (18 наборов).
// Все листы собираются через rabotaVListy и функции listy / dva из chasti-lista.mjs / shkola-listy.mjs.
import { CHETVERTI, sobratRabotu } from '../../site/js/engine/konr1.js';
import { rabotaVListy } from '../../site/js/engine/konr1-list.js';
import { listy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const chNazv = (k) => CHETVERTI.find((c) => c.k === k)?.n ?? '';
const chKor = (k) => CHETVERTI.find((c) => c.k === k)?.kor ?? '';

/** Возвращает функцию генерации листов: dva, если по 1 странице, иначе listy для всех страниц. */
function makeListyFn(rabota) {
  const qPages = rabotaVListy(rabota, false);
  const aPages = rabotaVListy(rabota, true);
  if (qPages.length === 1 && aPages.length === 1) {
    return dva((o) => (o ? aPages[0] : qPages[0]));
  }
  const fns = [...qPages, ...aPages].map((els) => () => els);
  return listy(...fns);
}

/** Строит 18 наборов: 10 по математике и 8 по русскому языку, ответы отдельными листами. */
function buildListy() {
  const out = [];

  // Математика: 4 четверти × 2 варианта = 8
  for (const q of ['q1', 'q2', 'q3', 'q4']) {
    for (const v of [1, 2]) {
      const rab = sobratRabotu({ predmet: 'math', chetvert: q, variant: v, partiya: 1 });
      out.push({
        id: `1kl-math-${q}-v${v}`,
        n: `Контрольная, 1 класс, математика, ${chNazv(q)}, вариант ${v}`,
        alt: `задания и ответы по математике для 1 класса, ${chNazv(q)}, вариант ${v}`,
        t: `Математика · ${chKor(q)} · вар. ${v}`,
        listy: makeListyFn(rab),
      });
    }
  }
  // Математика: полугодие и год = 2 (итого 10)
  for (const p of ['h1', 'god']) {
    const rab = sobratRabotu({ predmet: 'math', chetvert: p, variant: 1, partiya: 1 });
    out.push({
      id: `1kl-math-${p}`,
      n: `Контрольная, 1 класс, математика, ${chNazv(p)}`,
      alt: `итоговая работа и ответы по математике для 1 класса, ${chNazv(p)}`,
      t: `Математика · ${chKor(p)}`,
      listy: makeListyFn(rab),
    });
  }

  // Русский язык: 4 четверти = 4
  for (const q of ['q1', 'q2', 'q3', 'q4']) {
    const rab = sobratRabotu({ predmet: 'rus', chetvert: q, variant: 1, partiya: 1, bezDiktanta: false });
    out.push({
      id: `1kl-rus-${q}`,
      n: `Контрольная, 1 класс, русский язык, ${chNazv(q)}`,
      alt: `задания и ответы по русскому языку для 1 класса, ${chNazv(q)}`,
      t: `Русский язык · ${chKor(q)}`,
      listy: makeListyFn(rab),
    });
  }
  // Русский язык: полугодие и год × 2 варианта = 4 (итого 8; всего 18)
  for (const p of ['h1', 'god']) {
    for (const v of [1, 2]) {
      const rab = sobratRabotu({ predmet: 'rus', chetvert: p, variant: v, partiya: 1, bezDiktanta: false });
      out.push({
        id: `1kl-rus-${p}-v${v}`,
        n: `Контрольная, 1 класс, русский язык, ${chNazv(p)}, вариант ${v}`,
        alt: `итоговые задания и ответы по русскому языку для 1 класса, ${chNazv(p)}, вариант ${v}`,
        t: `Русский · ${chKor(p)} · вар. ${v}`,
        listy: makeListyFn(rab),
      });
    }
  }

  return out;
}

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="34" x2="86" y2="34" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="47" x2="72" y2="47" stroke="#b30062" stroke-width="2.5"/>'
  + `<text x="86" y="64" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

export const NABORY = {
  konr1: nabor(
    'kontrolnye-raboty-1-klass',
    buildListy(),
    [0, 10, 12, '#b30062'],
    ['Контрольные работы', '1 класс', ikonka('1')],
  ),
};
