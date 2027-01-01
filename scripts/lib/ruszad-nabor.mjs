// Листы А4 для страниц «Задания по русскому языку, 1–4 класс»: по 16 на класс.
import { KLASSY, PAPKI, temy, diktanty, pamyatka } from '../../site/js/engine/ruszad.js';
import { diktantListy, pamyatkaList, temaListy } from '../../site/js/engine/ruszad-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { P, sheet } from './listy.mjs';
import { tekst } from './rebusy-listy.mjs';
import { levo, listy, OTV, tablica, zagolovok } from './chasti-lista.mjs';
import { nabor } from './shkola-listy.mjs';

/** Сначала листы заданий, за ними листы ответов. */
const sOtvetami = (f) => () => [...f(false), ...f(true)].map((q) => sheet(P, tekst(vSvg(q))));

const tablicaOkonchaniy = () => {
  const a = tablica(14, 34, [18, 48, 36, 42, 36], 15, [
    ['Падеж', 'Вопросы', '1-е', '2-е', '3-е'],
    ['И.', 'кто? что?', '-а, -я', 'нет, -о, -е', 'нет'],
    ['Р.', 'кого? чего?', '-ы, -и', '-а, -я', '-и'],
    ['Д.', 'кому? чему?', '-е', '-у, -ю', '-и'],
    ['В.', 'кого? что?', '-у, -ю', 'как И. или Р.', 'нет'],
    ['Т.', 'кем? чем?', '-ой, -ей', '-ом, -ем', '-ю'],
    ['П.', 'о ком? о чём?', '-е', '-е', '-и'],
  ], { size: 5.2, levyy: [0, 1], shapka: 11, shs: 4.8 });
  const b = tablica(14, a.niz + 18, [34, 62, 84], 13, [
    ['Слово на', 'Пишем -и', 'Образец'],
    ['-ия', 'в Р., Д., П. падежах', 'из армии, к станции, о линии'],
    ['-ий', 'в П. падеже', 'о санатории, в планетарии'],
    ['-ие', 'в П. падеже', 'о здании, в растении'],
  ], { size: 5, levyy: [0, 1, 2], shapka: 10, shs: 4.8 });
  const y = b.niz + 14;
  return [...zagolovok('Склонения и спряжения, 4 класс', 'Окончания существительных в единственном числе и глаголы-исключения'),
    ...a.chasti, levo('Особые слова', 14, a.niz + 13, 5.6, { zhirno: true, c: OTV }), ...b.chasti,
    levo('Глаголы-исключения', 14, y, 5.6, { zhirno: true, c: OTV }),
    levo('II спряжение на -ать: гнать, держать, дышать, слышать.', 14, y + 10, 5.2),
    levo('II спряжение на -еть: смотреть, видеть, ненавидеть, обидеть,', 14, y + 20, 5.2),
    levo('терпеть, вертеть, зависеть.', 14, y + 28, 5.2),
    levo('I спряжение на -ить: брить, стелить.', 14, y + 38, 5.2),
    levo('Приставка не меняет спряжения: дышать – подышать, видеть – увидеть.', 14, y + 50, 5)];
};

/** Как шесть текстов делятся на комплекты, чтобы вместе с темами и памяткой вышло 16. */
const DELENIE = { 1: [[0, 2], [2, 4], [4, 6]], 2: [[0, 4], [4, 6]], 3: [[0, 6]], 4: [[0, 2], [2, 4], [4, 6]] };

const komplekt = (g) => {
  const L = temy(g).map((t) => ({
    id: `tema-${t.id}`, n: `${t.nazv}, ${g} класс`, t: `${t.nazv}: 8 заданий`,
    alt: `Лист А4 по русскому языку для ${g} класса: ${t.nazv}, восемь заданий и ответы`,
    listy: sOtvetami((o) => temaListy(g, t.id, o)),
  }));
  DELENIE[g].forEach(([a, b], i) => {
    const d = diktanty(g).slice(a, b);
    const imena = d.map((x) => `«${x.nazv}»`).join(', ');
    L.push({
      id: `diktant-${i + 1}`, n: `Задания к диктанту, ${g} класс: ${a + 1}–${b}`, t: `Задания к диктанту: тексты ${a + 1}–${b}`,
      alt: `Грамматические задания к диктантам ${imena} для ${g} класса с ответами`,
      listy: sOtvetami((o) => diktantListy(g, d, o)),
    });
  });
  L.push({ id: 'pamyatka', n: `Памятка по русскому языку, ${g} класс`, t: `Памятка: правила за ${g} класс`, alt: `Памятка с главными правилами русского языка за ${g} класс`, listy: listy(() => pamyatkaList(g, pamyatka(g))) });
  if (g === 4) L.push({ id: 'okonchaniya', n: 'Таблица склонений и спряжений, 4 класс', t: 'Таблица: склонения и спряжения', alt: 'Таблица падежных окончаний трёх склонений и глаголы-исключения', listy: listy(tablicaOkonchaniy) });
  return L;
};

const CVETA = { 1: '#2a5db0', 2: '#1d7a37', 3: '#b36b00', 4: '#b30062' };
const znak = (g) => `<rect x="24" y="16" width="72" height="62" rx="4" fill="#ffe27a" stroke="#222" stroke-width="2"/><text x="60" y="60" font-size="40" font-weight="700" text-anchor="middle" fill="${CVETA[g]}">${g}</text>`;

export const NABORY = Object.fromEntries(KLASSY.map((g) => [`ruszad${g}`, nabor(PAPKI[g], komplekt(g), [0, 4, 8, CVETA[g]], ['Задания', `русский, ${g} класс`, znak(g)])]));
