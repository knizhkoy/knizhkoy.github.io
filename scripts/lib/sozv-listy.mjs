import { LISTY as meta, listSozv } from '../../site/js/engine/sozv-list.js';
import { vSvg } from '../../site/js/engine/list.js';

// Общий CSS печати задаёт чёрный цвет text. Для ответов важен встроенный стиль.
const render = id => vSvg(listSozv(id)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const sheet = id => `<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${render(id)}</svg>`;
export const LISTY = meta.map(q => ({
  ...q, t:q.n, r:'raspechatat', listy: () => [sheet(q.id)],
}));

export function kartochki() {
  const cards = LISTY.map(({id,n,alt,t}) =>
    `    <li id="${id}"><a href="${id}.pdf" download><img src="${id}.webp" width="480" height="679" alt="${n}: ${alt}" loading="lazy"><span>${t}</span></a></li>`);
  return `<!-- kletki:raspechatat -->
  <ul class="pics tituly">
${cards.join('\n')}
  </ul>
  <!-- /kletki:raspechatat -->`;
}

// Обложки из готовых листов, без второго варианта схем.
export const svgGlavnaya = () => `<svg width="1200" height="800" viewBox="0 0 512 342">
  <rect width="512" height="342" fill="#081c3c"/>
  ${[0,4].map((i,j) => `<g transform="translate(${32+238*j} 22)"><rect width="210" height="297" fill="#fff"/>${render(LISTY[i].id)}</g>`).join('')}
</svg>`;
export const svgKarty = () => `<svg width="480" height="480" viewBox="0 0 210 210">
  <rect width="210" height="210" fill="#fff"/>
  <svg x="0" y="0" width="210" height="210" viewBox="0 27 210 195" preserveAspectRatio="xMidYMid meet">
    ${vSvg(listSozv(LISTY[2].id).filter(p => !p.t || (p.y >= 30 && p.y < 220)))}
  </svg></svg>`;
