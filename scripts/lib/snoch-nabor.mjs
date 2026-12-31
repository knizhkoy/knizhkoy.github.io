// Печатные листы А4 для страницы «Короткие сказки на ночь: читать и слушать».
import { SKAZKI, listySkazkiData, spisokSkazokData } from '../../site/js/engine/snoch.js';
import { risSvg } from '../../site/js/engine/snoch-ris.js';
import { listy } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const vListy = (stranicy) => listy(...stranicy.map((chasti) => () => chasti));

const LISTY = [
  ...SKAZKI.map((s) => {
    const str = listySkazkiData(s);
    return {
      id: s.id,
      n: `Сказка на ночь: ${s.title}`,
      alt: `Сказка «${s.title.replace(/[«»]/g, '')}» для детей ${s.ageLabel.replace('года', 'лет')}, ${str.length === 1 ? 'лист А4' : 'два листа А4'}`,
      t: s.title,
      listy: vListy(str),
    };
  }),
  {
    id: 'spisok-skazok',
    n: 'Сказки на ночь: наш список',
    alt: 'Список 24 сказок с клеточками и местом для даты',
    t: 'Наш список сказок',
    listy: vListy(spisokSkazokData()),
  },
];

export const NABORY = {
  snoch: nabor(
    'skazki-na-noch',
    LISTY,
    [0, 10, 24, '#2e3b5e'],
    ['Сказки на ночь', 'читать и слушать', `<g transform="translate(28 12) scale(1.6)">${risSvg('mesyac', 40).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`],
  ),
};
