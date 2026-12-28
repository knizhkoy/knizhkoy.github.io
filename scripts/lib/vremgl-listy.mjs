import { sheets, listVremgl } from '../../site/js/engine/vremgl-list.js';
import { vSvg } from '../../site/js/engine/list.js';

// В общей таблице стилей печати text задан цвет. Сохраняем цвет ответов.
const content = q => vSvg(listVremgl(q.id)).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,
  'style="text-anchor:$1;font-weight:$2;fill:$3"');
const sheet = q => '<svg class="sheet" width="210mm" height="297mm" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>' + content(q) + '</svg>';
export const LISTY = sheets.map(q=>({
  id:q.id, r:'raspechatat', n:q.label ? q.title + '. ' + q.label : q.title,
  alt:q.help, t:q.label || q.title, listy:()=>[sheet(q)]
}));
const preview = (i,x,y,w) => '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+w*297/210+'" viewBox="0 0 210 297"><rect width="210" height="297" fill="#fff"/>'+content(sheets[i])+'</svg>';
export const svgGlavnaya = () => '<svg width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="#ffd200"/>'+preview(0,60,40,510)+preview(3,630,40,510)+'</svg>';
export const svgKarty = () => '<svg width="480" height="480" viewBox="0 0 480 480"><rect width="480" height="480" fill="#ffd200"/>'+preview(0,85,20,310)+'</svg>';
export const cards = () => '<ul class="pics tituly">\n'+LISTY.map(q =>
  '<li id="'+q.id+'"><a href="'+q.id+'.pdf" download><img src="'+q.id+'.webp" width="480" height="679" alt="'+q.n+': '+q.alt+'" loading="lazy"><span>'+q.t+'</span></a></li>'
).join('\n')+'\n</ul>';
