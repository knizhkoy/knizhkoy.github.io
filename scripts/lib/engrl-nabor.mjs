// Листы А4 для страниц «Рабочие листы по английскому языку 2, 3 и 4 класс».
// По 20 листов на класс (14 по темам, чтение, кроссворд и 4 проверочные), ответы – отдельным листом через dva.
import { PAPKI, dannyeKlassa, listVChasti, sobratList } from '../../site/js/engine/engrl.js';
import { text } from './listy.mjs';
import { dva, nabor } from './shkola-listy.mjs';

function sobratNaborKlassa(klass, cvet, podpis) {
  const spisok = dannyeKlassa(klass).plan.map((p) => {
    const ws = sobratList(klass, { tema: p.tema, vid: p.vid, seed: p.seed });
    const nazv = `${klass} класс · ${p.t}`;
    return { id: p.id, n: p.n, alt: p.alt, t: p.t, listy: dva((otvety) => listVChasti(ws, { otvety, nazv })) };
  });
  const ikonka = `<rect x="20" y="20" width="80" height="54" rx="5" fill="#fff3c9" stroke="#222" stroke-width="2"/>${text('ABC', 60, 46, 15, 'b')}${text(`${klass} класс`, 60, 65, 11, 'b', ` style="fill:${cvet}"`)}`;
  return nabor(PAPKI[klass], spisok, [0, 1, 2, cvet], [`Английский ${klass} кл.`, podpis, ikonka]);
}

export const NABORY = {
  engrl2: sobratNaborKlassa(2, '#b30062', 'слова, чтение, задания'),
  engrl3: sobratNaborKlassa(3, '#2a5db0', 'времена, темы, ответы'),
  engrl4: sobratNaborKlassa(4, '#1d7a37', 'Past Simple, сказка'),
};
