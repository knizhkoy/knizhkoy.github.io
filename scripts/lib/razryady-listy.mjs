import { listy, listRazryady } from '../../site/js/engine/razryady-list.js';
import { vSvg } from '../../site/js/engine/list.js';

const inner = id => vSvg(listRazryady(id)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const sheet = id => `<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${inner(id)}</svg>`;

export const LISTY = listy.map(([key,title,t,alt]) => ({
  id: 'razryady-'+key, r:'raspechatat', n: key==='tablica-chb' ? title+' (чёрно-белая)' : title,
  alt: key === 'sravni' ? 'Двенадцать пар чисел для сравнения' : alt, t, listy: () => [sheet(key)]
}));
const preview = (key,x,y,scale) => `<g transform="translate(${x} ${y}) scale(${scale})"><rect width="210" height="297" fill="white" stroke="#222"/>${inner(key)}</g>`;
export const svgGlavnaya = () => `<svg width="1200" height="800" viewBox="0 0 600 400"><rect width="600" height="400" fill="#ffd200"/>${preview('kartochki',18,80,.82)}${preview('schety',410,80,.82)}${preview('tablica',184,36,1.1)}</svg>`;
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 240 240"><rect width="240" height="240" fill="#ffd200"/>${preview('tablica',42,10,.74)}</svg>`;

// Сборка карточек работает и без зависимостей для печати.
export function kartochki() {
  return '  <!-- kletki:raspechatat -->\n  <ul class="pics tituly">\n' +
    LISTY.map(q => `    <li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="480" height="679" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a></li>`).join('\n') +
    '\n  </ul>\n  <!-- /kletki:raspechatat -->';
}
