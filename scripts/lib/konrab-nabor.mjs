// Наборы печатных листов А4 для трёх страниц контрольных работ (2, 3 и 4 классы).
// Все листы собираются через общую функцию rabotaVListy из site/js/engine/konrab-list.js
// и обёртки listy / dva из chasti-lista.mjs / shkola-listy.mjs.
import { CHETVERTI, sobratRabotu } from '../../site/js/engine/konrab.js';
import { rabotaVListy } from '../../site/js/engine/konrab-list.js';
import { listy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const chNazv = (k) => CHETVERTI.find((c) => c.k === k)?.n ?? '';
const chKor = (k) => CHETVERTI.find((c) => c.k === k)?.kor ?? '';

/** Возвращает функцию генерации листов: использует dva, если по 1 листу, иначе listy для всех страниц. */
function makeListyFn(rabota) {
  const qPages = rabotaVListy(rabota, false);
  const aPages = rabotaVListy(rabota, true);
  if (qPages.length === 1 && aPages.length === 1) {
    return dva((o) => (o ? aPages[0] : qPages[0]));
  }
  const fns = [...qPages, ...aPages].map((els) => () => els);
  return listy(...fns);
}

/** Строит 16 работ на класс: 8 математика (q1–q4 × 2 вар.), 4 русский (q1–q4), 2 полугодие, 2 год. */
function buildClassListy(klass) {
  const out = [];
  for (const q of ['q1', 'q2', 'q3', 'q4']) {
    for (const v of [1, 2]) {
      const rab = sobratRabotu({ klass, predmet: 'math', chetvert: q, variant: v, partiya: 1 });
      out.push({
        id: `${klass}kl-math-${q}-v${v}`,
        n: `Контрольная, ${klass} класс, математика, ${chNazv(q)}, вариант ${v}`,
        alt: `задания и ответы по математике для ${klass} класса, ${chNazv(q)}, вариант ${v}`,
        t: `Математика · ${chKor(q)} · вар. ${v}`,
        listy: makeListyFn(rab),
      });
    }
  }
  for (const q of ['q1', 'q2', 'q3', 'q4']) {
    const rab = sobratRabotu({ klass, predmet: 'rus', chetvert: q, variant: 1, partiya: 1, bezDiktanta: false });
    out.push({
      id: `${klass}kl-rus-${q}`,
      n: `Диктант и задания, ${klass} класс, русский язык, ${chNazv(q)}`,
      alt: `диктант и грамматические задания для ${klass} класса, ${chNazv(q)}`,
      t: `Русский язык · ${chKor(q)}`,
      listy: makeListyFn(rab),
    });
  }
  for (const p of ['h1', 'god']) {
    const rm = sobratRabotu({ klass, predmet: 'math', chetvert: p, variant: 1, partiya: 1 });
    out.push({
      id: `${klass}kl-math-${p}`,
      n: `Контрольная, ${klass} класс, математика, ${chNazv(p)}`,
      alt: `итоговая работа по математике для ${klass} класса, ${chNazv(p)}`,
      t: `Математика · ${chKor(p)}`,
      listy: makeListyFn(rm),
    });
    const rr = sobratRabotu({ klass, predmet: 'rus', chetvert: p, variant: 1, partiya: 1, bezDiktanta: false });
    out.push({
      id: `${klass}kl-rus-${p}`,
      n: `Диктант и задания, ${klass} класс, русский язык, ${chNazv(p)}`,
      alt: `итоговый диктант и задания для ${klass} класса, ${chNazv(p)}`,
      t: `Русский язык · ${chKor(p)}`,
      listy: makeListyFn(rr),
    });
  }
  return out;
}

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="34" x2="86" y2="34" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="47" x2="72" y2="47" stroke="#b30062" stroke-width="2.5"/>'
  + `<text x="86" y="64" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

export const NABORY = {
  konrab2: nabor('kontrolnye-raboty-2-klass', buildClassListy(2), [0, 8, 12, '#b30062'], ['Контрольные работы', '2 класс', ikonka('2')]),
  konrab3: nabor('kontrolnye-raboty-3-klass', buildClassListy(3), [0, 8, 12, '#b30062'], ['Контрольные работы', '3 класс', ikonka('3')]),
  konrab4: nabor('kontrolnye-raboty-4-klass', buildClassListy(4), [0, 8, 12, '#b30062'], ['Контрольные работы', '4 класс', ikonka('4')]),
};
