// Наборы печатных листов А4 для страниц «Контрольные работы, 5 класс» и «Контрольные работы, 6 класс».
// Раскладка общая со скачиванием на странице: rabotaVListy из site/js/engine/konr56-list.js.
import { CHETVERTI, sobratRabotu } from '../../site/js/engine/konr56.js';
import { rabotaVListy } from '../../site/js/engine/konr56-list.js';
import { listy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

const chNazv = (k) => CHETVERTI.find((c) => c.k === k)?.n ?? '';
const chKor = (k) => CHETVERTI.find((c) => c.k === k)?.kor ?? '';

function makeListyFn(rabota) {
  const qPages = rabotaVListy(rabota, false);
  const aPages = rabotaVListy(rabota, true);
  if (qPages.length === 1 && aPages.length === 1) {
    return dva((o) => (o ? aPages[0] : qPages[0]));
  }
  return listy(...[...qPages, ...aPages].map((els) => () => els));
}

/** 24 работы на класс: математика и русский, по два варианта на каждую четверть, полугодие и год. */
function buildClassListy(klass) {
  const rabota = (predmet, chetvert, variant) => {
    const math = predmet === 'math';
    const srok = chNazv(chetvert).toLowerCase();
    return {
      id: `${klass}kl-${predmet}-${chetvert}-v${variant}`,
      n: `${math ? 'Контрольная' : 'Диктант и задания'}, ${klass} класс, ${math ? 'математика' : 'русский язык'}, ${srok}, вариант ${variant}`,
      alt: `${math ? 'задания и ответы по математике' : 'текст для диктовки, задания и ответы по русскому языку'} для ${klass} класса, ${srok}, вариант ${variant}`,
      t: `${math ? 'Математика' : 'Русский язык'} · ${chKor(chetvert)} · вар. ${variant}`,
      listy: makeListyFn(sobratRabotu({ klass, predmet, chetvert, variant, partiya: 1 })),
    };
  };
  const out = [];
  for (const sroki of [['q1', 'q2', 'q3', 'q4'], ['h1'], ['god']]) {
    for (const predmet of ['math', 'rus']) {
      for (const chetvert of sroki) {
        for (const variant of [1, 2]) out.push(rabota(predmet, chetvert, variant));
      }
    }
  }
  return out;
}

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="34" x2="86" y2="34" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="47" x2="72" y2="47" stroke="#b30062" stroke-width="2.5"/>'
  + `<text x="86" y="64" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

// На обложке: математика и русский за 1 четверть и математика за год.
export const NABORY = {
  konr565: nabor('kontrolnye-raboty-5-klass', buildClassListy(5), [0, 8, 20, '#b30062'], ['Контрольные работы', '5 класс', ikonka('5')]),
  konr566: nabor('kontrolnye-raboty-6-klass', buildClassListy(6), [0, 8, 20, '#b30062'], ['Контрольные работы', '6 класс', ikonka('6')]),
};
