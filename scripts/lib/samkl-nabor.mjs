// Наборы печатных листов А4 для трёх страниц самостоятельных работ (2, 3 и 4 классы).
// По листу на каждую тему года: 14 по математике и 12 по русскому языку, два варианта и ответы.
import { CHETVERTI, poluchitTemy, sobratRabotu } from '../../site/js/engine/samkl.js';
import { rabotaVListy } from '../../site/js/engine/samkl-list.js';
import { listy } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const chKor = (k) => CHETVERTI.find((c) => c.k === k)?.kor ?? '';

/** Сначала листы с заданиями, потом листы ответов. */
function makeListyFn(rabota) {
  return listy(...[...rabotaVListy(rabota, false), ...rabotaVListy(rabota, true)].map((els) => () => els));
}

function buildClassListy(klass) {
  return [['math', 'm', 'математика', 'по математике', 'Математика'], ['rus', 'r', 'русский язык', 'по русскому языку', 'Русский язык']]
    .flatMap(([predmet, bukva, nazv, po, zag]) => poluchitTemy(klass, predmet).map((t, idx) => {
      const rab = sobratRabotu({ klass, predmet, tema: t.k, varianti: 2, partiya: 1 });
      return {
        id: `${klass}kl-${bukva}-${idx + 1}`,
        n: `Самостоятельная, ${klass} класс, ${nazv}: ${t.n}`,
        alt: `два варианта самостоятельной работы ${po} для ${klass} класса на тему ${t.n} и ответы`,
        t: `${zag} · ${t.n} (${chKor(t.q)})`,
        listy: makeListyFn(rab),
      };
    }));
}

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="32" x2="86" y2="32" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="44" x2="74" y2="44" stroke="#b30062" stroke-width="2.5"/>'
  + '<line x1="34" y1="56" x2="62" y2="56" stroke="#222" stroke-width="2"/>'
  + `<text x="86" y="66" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

const sdelatNabor = (klass) => nabor(
  `samostoyatelnye-raboty-${klass}-klass`,
  buildClassListy(klass),
  [0, 14, 5, '#b30062'],
  ['Самостоятельные', `${klass} класс`, ikonka(String(klass))],
);

export const NABORY = {
  samkl2: sdelatNabor(2),
  samkl3: sdelatNabor(3),
  samkl4: sdelatNabor(4),
};
