import { PREDMETY, temy, sobrat, smeshannyy, layoutList } from '../../site/js/engine/rlst57.js';
import { listy } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

const PLAN_TEM = {
  5: [
    ['mat', 3], ['rus', 3], ['ist', 2], ['bio', 2], ['geo', 2], ['eng', 3],
  ],
  6: [
    ['mat', 3], ['rus', 3], ['ist', 2], ['bio', 2], ['geo', 2], ['eng', 3],
  ],
  7: [
    ['alg', 2], ['geom', 2], ['fiz', 2], ['rus', 2], ['ist', 2], ['bio', 2], ['geo', 2], ['eng', 1],
  ],
};

function nayti(g, subject, id, seed) {
  for (const n of [6, 4]) {
    const q = sobrat(g, subject, id, 2, n, seed);
    if (q.ok && layoutList(q).length === 1 && layoutList(q, true).length === 1) return q;
  }
  const fallback = sobrat(g, subject, id, 1, 4, seed);
  if (fallback.ok && layoutList(fallback).length === 1 && layoutList(fallback, true).length === 1) return fallback;
  throw Error(`Лист не помещается на один А4: ${g} ${subject} ${id}`);
}

function works(g) {
  const sheets = [];
  for (const [subject, take] of PLAN_TEM[g]) {
    const list = temy(g, subject).slice(0, take);
    for (const t of list) {
      sheets.push(nayti(g, subject, t.id, 5000 + g * 313 + sheets.length * 29));
    }
  }
  let mix = null;
  for (const n of [6, 4]) {
    const q = smeshannyy(g, n, 7000 + g * 197);
    if (q.ok && layoutList(q).length === 1 && layoutList(q, true).length === 1) {
      mix = q;
      break;
    }
  }
  if (!mix) throw Error(`Смешанный лист не помещается на один А4: ${g}`);
  sheets.push(mix);
  return sheets;
}

const icon = () => (
  '<rect x="24" y="18" width="66" height="80" rx="4" fill="#fff" stroke="#2b547e" stroke-width="2.5"/>'
  + '<line x1="35" y1="36" x2="79" y2="36" stroke="#2b547e" stroke-width="2.5"/>'
  + '<line x1="35" y1="50" x2="79" y2="50" stroke="#2b547e" stroke-width="2.5"/>'
  + '<line x1="35" y1="64" x2="66" y2="64" stroke="#2b547e" stroke-width="2.5"/>'
  + '<circle cx="84" cy="86" r="15" fill="#d9eaf7" stroke="#2b547e" stroke-width="2.5"/>'
  + '<path d="M77 86l5 5 9-11" stroke="#257242" stroke-width="3" fill="none"/>'
);

const card = (g, q) => {
  const pages = layoutList(q, false);
  const keys = layoutList(q, true);
  if (pages.length !== 1 || keys.length !== 1) {
    throw Error(`Статический лист должен занимать один А4: ${g} ${q.subject} ${q.id}`);
  }
  const subj = q.subject === 'mix' ? 'Повторение' : PREDMETY[q.subject];
  const label = q.subject === 'mix' ? 'Повторение' : `${subj}: ${q.title}`;
  return {
    id: `${q.subject}-${q.id}`,
    n: `Рабочий лист для ${g} класса: ${label}`,
    alt: `Рабочий лист для ${g} класса, ${label}, ${q.cards.length} ${q.cards.length === 4 ? 'задания' : 'заданий'} и ответы`,
    t: label,
    listy: listy(() => pages[0], () => keys[0]),
  };
};

export const NABORY = {
  rlst575: nabor('rabochie-listy-5-klass', works(5).map((q) => card(5, q)), [0, 3, 7, '#2b547e'], ['Рабочие листы', '5 класс', icon()]),
  rlst576: nabor('rabochie-listy-6-klass', works(6).map((q) => card(6, q)), [0, 3, 7, '#2b547e'], ['Рабочие листы', '6 класс', icon()]),
  rlst577: nabor('rabochie-listy-7-klass', works(7).map((q) => card(7, q)), [0, 3, 7, '#2b547e'], ['Рабочие листы', '7 класс', icon()]),
};
