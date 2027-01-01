// Наборы печатных листов А4 для страниц «Контрольные работы по русскому языку, 7, 8 и 9 класс».
// По 16 листов на каждый класс: работа (и диктант) на отдельных листах, ответы – на отдельных.
import { sobratRabotu, temyDlyaListov } from '../../site/js/engine/konrus79.js';
import { rabotaVListy } from '../../site/js/engine/konrus79-list.js';
import { listy } from './chasti-lista.mjs';
import { dva, nabor } from './shkola-listy.mjs';

function makeListyFn(rabota) {
  const qPages = rabotaVListy(rabota, false);
  const aPages = rabotaVListy(rabota, true);
  if (qPages.length === 1 && aPages.length === 1) {
    return dva((o) => (o ? aPages[0] : qPages[0]));
  }
  return listy(...[...qPages, ...aPages].map((els) => () => els));
}

function buildClassListy(klass) {
  const temy = temyDlyaListov(klass);
  const out = [];
  for (const t of temy) {
    for (const variant of [1, 2]) {
      const rabota = sobratRabotu({ klass, tema: t.k, variant });
      const vid = t.tip === 'dikt' ? 'Диктант и задания' : 'Тест';
      const kor = t.n.replace(/ \(.*\)$/, '');
      out.push({
        id: `${klass}kl-${t.k}-v${variant}`,
        n: `${vid}, ${klass} класс, русский язык, ${kor.toLowerCase()}, вариант ${variant}`,
        alt: `${vid.toLowerCase()} и ответы по русскому языку для ${klass} класса, ${kor.toLowerCase()}, вариант ${variant}`,
        t: `${t.kor} · вар. ${variant}`,
        listy: makeListyFn(rabota),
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
  konrus797: nabor('kontrolnye-raboty-po-russkomu-7-klass', buildClassListy(7), [0, 2, 8, '#b30062'], ['Русский язык', 'контрольные 7 класс', ikonka('7')]),
  konrus798: nabor('kontrolnye-raboty-po-russkomu-8-klass', buildClassListy(8), [0, 2, 8, '#b30062'], ['Русский язык', 'контрольные 8 класс', ikonka('8')]),
  konrus799: nabor('kontrolnye-raboty-po-russkomu-9-klass', buildClassListy(9), [0, 2, 8, '#b30062'], ['Русский язык', 'контрольные 9 класс', ikonka('9')]),
};
