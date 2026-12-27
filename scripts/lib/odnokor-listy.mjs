import { listOdnokor } from '../../site/js/engine/odnokor-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { listok, stol } from './stol.mjs';

export const PAPKA = 'odnokorennye-slova';
const dannye = [
  ['pamyatka', 'Памятка в цвете', 'Как найти корень за четыре шага', 'дуги над корнями и три пары для сравнения'],
  ['chb', 'Чёрно-белая памятка', 'Памятка без цвета', 'правило, чередование и ловушки'],
  ['lishnee', 'Найди лишнее слово', 'Найди лишнее слово', 'десять рядов и строки для записи корня'],
  ['domiki', 'Разложи по домикам', 'Три домика для однокоренных слов', 'пятнадцать слов на три корня'],
  ['forma', 'Слово или форма?', 'Однокоренное или форма слова', 'двенадцать пар для сравнения'],
  ['rech', 'Подбери по частям речи', 'Однокоренные слова разных частей речи', 'восемь корней и вопросы к четырём частям речи'],
  ['dvojniki', 'Корни-двойники', 'Корни с разным значением', 'шесть групп по две пары'],
  ['otvety', 'Ответы к пяти листам', 'Ответы к заданиям на однокоренные слова', 'ключи для самопроверки']
];

// Стиль печати задаёт всем text одинаковые цвет и выравнивание.
// Сохраняем настройки каждой надписи, как в rebusy-listy.mjs.
const soderzhimoe = p => vSvg(p).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const list = vid => `<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${soderzhimoe(listOdnokor(vid))}</svg>`;
export const LISTY = dannye.map(([vid, t, n, alt]) => ({
  id: `${PAPKA}-${vid}`, r: 'raspechatat', n, alt, t, listy: () => [list(vid)]
}));

function naStole(vid, x, y, w, ug) {
  const h = w * 297 / 210;
  return listok(x, y, w, h, ug, `<g transform="translate(${-w / 2} ${-h / 2}) scale(${w / 210})">${soderzhimoe(listOdnokor(vid))}</g>`);
}
export const svgGlavnaya = () => stol(naStole('lishnee', 115, 180, 186, -5)
  + naStole('domiki', 425, 180, 186, 5) + naStole('pamyatka', 270, 180, 225, 0));
export function svgKarty() {
  const verh = listOdnokor('pamyatka').filter(q => (q.m ? q.m[1] : q.y) < 205);
  return `<svg width="480" height="480" viewBox="0 0 210 210"><rect width="210" height="210" fill="#fff"/>${soderzhimoe(verh)}</svg>`;
}

// Карточки можно вписать на машине без браузера и без зависимостей печати.
export const kartochki = () => `  <ul class="pics tituly">
${LISTY.map(({ id, n, alt, t }) => `    <li id="${id}"><a href="${id}.pdf" download><img src="${id}.webp" width="480" height="679" alt="${n}: ${alt}" loading="lazy"><span>${t}</span></a></li>`).join('\n')}
  </ul>`;
