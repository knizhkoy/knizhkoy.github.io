// Наборы печатных листов А4 для двух страниц самостоятельных работ (5 и 6 классы).
// По набору из двух листов на каждую тему: задания (2 варианта с линией разреза) и отдельно ответы с ходом решения.
import { poluchitTemy, sobratRabotu } from '../../site/js/engine/smk56.js';
import { rabotaVListy } from '../../site/js/engine/smk56-list.js';
import { dva, nabor } from './shkola-listy.mjs';

function buildClassListy(klass) {
  return poluchitTemy(klass).map((tema) => {
    const rab = sobratRabotu({ klass, temaId: tema.id, variantov: 2, partiya: 1 });
    const [zad] = rabotaVListy(rab, false);
    const [otv] = rabotaVListy(rab, true);
    return {
      id: tema.id,
      n: `Самостоятельная работа, ${klass} класс: ${tema.nazv}`,
      alt: `два варианта самостоятельной работы и ответы по теме «${tema.nazv}», ${klass} класс`,
      t: `${tema.nazv} (${klass} класс)`,
      listy: dva((o) => (o ? otv : zad)),
    };
  });
}

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="34" x2="86" y2="34" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="47" x2="72" y2="47" stroke="#b30062" stroke-width="2.5"/>'
  + `<text x="86" y="64" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

const sdelatNabor = (klass) => nabor(`samostoyatelnye-raboty-${klass}-klass`, buildClassListy(klass), [0, 8, 12, '#b30062'], ['Самостоятельные', `${klass} класс`, ikonka(String(klass))]);

export const NABORY = { smk565: sdelatNabor(5), smk566: sdelatNabor(6) };
