// Наборы листов А4 для страницы контрольных работ 9 класса: по теме – вариант 1, вариант 2 и ответы с решениями.
import { TEMY, PREDMETY, sobratRabotu } from '../../site/js/engine/konr9.js';
import { otvetyDvuh, rabotaVListy } from '../../site/js/engine/konr78-list.js';
import { listy } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const listyTemy = (t) => {
  const [r1, r2] = [1, 2].map((variant) => sobratRabotu({ predmet: t.p, tema: t.k, variant, partiya: 1 }));
  const pages = [rabotaVListy(r1)[0], rabotaVListy(r2)[0], ...otvetyDvuh(r1, r2)];
  return listy(...pages.map((p) => () => p));
};

const sobrat = () => TEMY.map((t) => {
  const predmet = PREDMETY.find((p) => p.k === t.p).n;
  return {
    id: `${t.k}-v12`,
    n: `Контрольная, 9 класс, ${predmet.toLowerCase()}: ${t.n.toLowerCase()}`,
    alt: `два варианта и ответы с решениями: ${t.n.toLowerCase()}, ${predmet.toLowerCase()}, 9 класс`,
    t: `${predmet} · ${t.kor}`,
    listy: listyTemy(t),
  };
});

const ikonka = (num) => '<rect x="22" y="18" width="76" height="58" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/>'
  + '<line x1="34" y1="34" x2="86" y2="34" stroke="#222" stroke-width="2.5"/>'
  + '<line x1="34" y1="47" x2="72" y2="47" stroke="#b30062" stroke-width="2.5"/>'
  + `<text x="86" y="64" text-anchor="end" font-size="16" font-weight="700" fill="#222">${num}</text>`;

export const NABORY = {
  konr9: nabor('kontrolnye-raboty-9-klass', sobrat(), [0, 7, 13, '#b30062'], ['Контрольные работы', '9 класс', ikonka('9')]),
};
