import {listGlavchl} from '../../site/js/engine/glavchl-list.js';
import {vSvg} from '../../site/js/engine/list.js';

const inner=i=>vSvg(listGlavchl(i)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const sheet=i=>`<svg class="sheet" xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">${inner(i)}</svg>`;
export const LISTY=[
 ['pamyatka','Цветная памятка','шесть разборов с цветными линиями'],
 ['pamyatka-chb','Чёрно-белая памятка','правило и разборы для тетради'],
 ['uroven-1','Подчеркни главные члены · 1','десять предложений с глаголами'],
 ['uroven-2','Подчеркни главные члены · 2','частица, тире и однородные члены'],
 ['uroven-3','Подчеркни главные члены · 3','сложные случаи и обратный порядок'],
 ['osnova','Составь основу','восемь строк для записи'],
 ['vopros','Второстепенные члены: задай вопрос','восемь выделенных слов и сочетаний'],
 ['otvety','Ответы к пяти листам','основы с подчёркиванием и вопросы']
].map(([id,t,alt],i)=>({id:'glavchl-'+id,t,alt,n:'Главные члены предложения. '+t,r:'listy',listy:()=>[sheet(i)]}));
const preview=(i,x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect width="210" height="297" fill="white"/>${inner(i)}</g>`;
export const svgGlavnaya=()=>`<svg width="1200" height="800" viewBox="0 0 500 333"><rect width="500" height="333" fill="#ffd200"/>${preview(0,26,18,1)}${preview(3,264,18,1)}</svg>`;
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 210 210"><rect width="210" height="210" fill="#ffd200"/>${preview(0,6,6,.94)}</svg>`;
export const cards=()=>'<ul class="pics tituly">'+LISTY.map(q=>
  `<li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="480" height="679" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a></li>`).join('\n')+'</ul>';
