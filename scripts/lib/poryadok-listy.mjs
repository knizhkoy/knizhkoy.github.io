import { listPoryadok } from '../../site/js/engine/poryadok-list.js';
import { vSvg } from '../../site/js/engine/list.js';

const prefix = 'poryadok-deystviy';
const inner = i => vSvg(listPoryadok(i)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const sheet = i => `<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${inner(i)}</svg>`;

export const LISTY = [
  ['pamyatka','Цветная памятка','пять правил с разбором по шагам'],
  ['chb','Чёрно-белая памятка','номера действий и вычисления'],
  ['2-klass','2 класс','сложение и вычитание со скобками'],
  ['3-klass','3 класс','четыре действия и таблица умножения'],
  ['4-klass','4 класс','вычисления с многозначными числами'],
  ['5-klass','5 класс','скобки в скобках'],
  ['nomera','Расставь порядок','место для номеров над знаками'],
  ['skobki','Расставь скобки','шесть равенств с пропущенными скобками'],
  ['otvety','Ответы','ключ ко всем шести листам заданий']
].map(([suffix,t,alt],i) => ({ id:prefix+'-'+suffix, r:'raspechatat', n:'Порядок действий. '+t, t, alt, listy:()=>[sheet(i)] }));

// Для обложек берём те же листы с крупной записью.
const paper = (i,x,y,k,angle) => `<g transform="translate(${x} ${y}) rotate(${angle} 105 148) scale(${k})"><rect width="210" height="297" fill="white" stroke="#222" stroke-width="1"/>${inner(i)}</g>`;
export const svgGlavnaya = () => `<svg width="1200" height="800" viewBox="0 0 600 400"><rect width="600" height="400" fill="#ffd200"/>${paper(4,32,62,.95,-7)}${paper(6,368,63,.95,7)}${paper(0,180,28,1.15,0)}</svg>`;
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 230 230"><rect width="230" height="230" fill="#ffd200"/>${paper(0,10,12,1,0)}</svg>`;
