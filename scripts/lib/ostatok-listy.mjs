import { sheets, listOstatok } from '../../site/js/engine/ostatok-list.js';
import { vSvg } from '../../site/js/engine/list.js';
import { listok, stol, karandash } from './stol.mjs';

export const papka='delenie-s-ostatkom';
function body(id) {
  return vSvg(listOstatok(id)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
    'style="text-anchor:$1;font-weight:$2;fill:$3"');
}
function a4(id) {
  return `<svg class="sheet" xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>${body(id)}</svg>`;
}
export const LISTY=sheets.map(([key,n,alt,t])=>({
  id:papka+'-'+key,r:'raspechatat',n:key==='pamyatka-chb'?n+' без цвета':n,alt,t,listy:()=>[a4(key)]
}));
const preview=(id,x,y,w,angle)=>listok(x,y,w,w*297/210,angle,
  `<g transform="scale(${w/210}) translate(-105 -148.5)">${body(id)}</g>`);
export const svgGlavnaya=()=>stol(preview('stolbik',112,191,181,-7)+preview('kartochki',428,192,180,7)+preview('pamyatka',270,178,222,0)+karandash(20,335,-14,'#c2185b'));
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 210 210"><rect width="210" height="210" fill="#ffd200"/><rect x="8" y="8" width="194" height="194" fill="#fff"/><g transform="translate(10 12) scale(.9)">${vSvg(listOstatok('pamyatka').filter(p=>p.y<190))}</g></svg>`;

// Ссылки доступны и при сборке одной страницы без браузера.
export const kartochki=()=>`  <!-- kletki:raspechatat -->
  <ul class="pics tituly">
${LISTY.map(({id,t,n,alt})=>`    <li id="${id}"><a href="${id}.pdf" download><img src="${id}.webp" width="480" height="679" loading="lazy" alt="${n}: ${alt}"><span>${t}</span></a></li>`).join('\n')}
  </ul>
  <!-- /kletki:raspechatat -->`;
