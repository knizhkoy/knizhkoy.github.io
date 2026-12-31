import { themes } from '../../site/js/engine/kartoch.js';
import { sheets, svg } from '../../site/js/engine/kartoch-list.js';

export const papka='kartochki-dlya-detey';
export const LISTY=themes.filter(t=>t.ready).map(t=>({
  id:'kartochki-'+t.id, n:t.name, t:t.name, r:'raspechatat', cards:t.cards,
  alt:t.cards.slice(0,3).map(c=>c.word).join(', '),
  listy:url=>sheets(t.cards,{title:t.name}).map(page=>svg(page,url))
}));

export function karty(){
  return '<ul class="pics tituly">\n'+LISTY.map(q=>
    `    <li id="${q.id}"><a href="${q.id}.pdf" download><img src="${q.id}.webp" width="480" height="679" alt="${q.n}: ${q.alt}" loading="lazy"><span>${q.t}</span></a></li>`
  ).join('\n')+'\n  </ul>';
}

export function cover(url, square){
  const [w,h]=square?[480,480]:[1200,800];
  const cards=[0,6,7,21,14,3].map(i=>LISTY[i].cards[0]);
  const n=square?2:3, side=h/2;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${cards.slice(0,n*2).map((c,i)=>
    `<g transform="translate(${i%n*side} ${Math.floor(i/n)*side}) scale(${side/400})">
    <rect x="8" y="8" width="384" height="384" fill="white" stroke="#2a5db0" stroke-width="3"/>
    <image x="48" y="16" width="304" height="304" href="${url(c.img)}"/>
    <text x="200" y="366" font-size="40" font-weight="700" text-anchor="middle">${c.word.toUpperCase()}</text></g>`).join('')}</svg>`;
}
