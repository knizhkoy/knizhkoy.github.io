import {readFileSync} from 'node:fs';
import {RAMKI,kartinka} from '../../site/js/engine/portfolio.js';
import {listyPortfolio,fonPortfolio} from '../../site/js/engine/portfolio-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {stol} from './stol.mjs';
const I='portfolio-uchenika';
const bg=id=>kartinka(id)?fonPortfolio(id,'data:image/jpeg;base64,'+readFileSync(new URL('../../site/shablony/'+I+'/'+kartinka(id),import.meta.url)).toString('base64')):'';
const inner=(id,p)=>bg(id)+vSvg(p).replace(/text-anchor="(\w+)" font-weight="(\d+)" fill="([^"]+)"/g,'style="text-anchor:$1;font-weight:$2;fill:$3"');
const l=(id,vid='uchenik')=>listyPortfolio({ramka:id,vid}).map(p=>sheet(P,inner(id,p)));
export const LISTY=[
 ...RAMKI.map(r=>({id:I+'-'+r.id,r:'raspechatat',n:'Портфолио – '+r.n.toLowerCase(),alt:'полный набор '+r.n.toLowerCase()+', 12 листов',t:r.n+' · 12 листов',listy:()=>l(r.id)})),
 {id:I+'-tituly',r:'raspechatat',n:'Титульные листы ученика',alt:'6 цветных и один чёрно-белый титульный лист',t:'Титулы школьника · 7 листов',listy:()=>RAMKI.map(r=>l(r.id)[0])},
 {id:I+'-tituly-doshkolnik',r:'raspechatat',n:'Титульные листы дошкольника',alt:'6 цветных и один чёрно-белый титульный лист дошкольника',t:'Титулы дошкольника · 7 листов',listy:()=>RAMKI.map(r=>l(r.id,'doshkolnik')[0])}
];
const paper=(id,i,x,y,k,angle)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+k+')"><rect width="210" height="297" fill="#ffffff" stroke="#777777" stroke-width=".8"/>'+inner(id,listyPortfolio({ramka:id})[i])+'</g>';
export const svgGlavnaya=()=>stol(paper('cvety',0,25,35,.85,-5)+paper('shkola',2,212,40,.85,2)+paper('kosmos',0,364,35,.75,5));
export const svgKarty=()=>'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/>'+paper('shkola',0,26,3,.32,0)+text('Портфолио',60,114,6.5)+'</svg>';
