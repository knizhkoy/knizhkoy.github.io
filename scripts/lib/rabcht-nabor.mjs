import {KLASSY,proizvedeniya,sdelat,know,think,answers,blankBook,universal} from '../../site/js/engine/rabcht.js';
import {listy} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
function sheets(g){
 const out=[];
 for(const b of proizvedeniya(g)){
  const s=sdelat(g,b.id),a=know(s),c=think(s),k=answers(s),r='listy-'+b.id;
  out.push({r,id:b.id+'-1',n:b.title+': знаю содержание, '+g+' класс',t:b.title+': содержание',alt:'пять вопросов, порядок событий, герои',listy:listy(()=>a)},
    {r,id:b.id+'-2',n:b.title+': думаю и пишу, '+g+' класс',t:b.title+': думаю и пишу',alt:'словарик, характер героя, пословица и рисунок',listy:listy(()=>c)},
    {r,id:b.id+'-otvety',n:b.title+': ответы, '+g+' класс',t:b.title+': ответы',alt:'ответы и образцы к обоим листам',listy:listy(...k.map(p=>()=>p))});
 }
 // Default listy marker always has a printable universal sheet.
 out.push({id:'lyubaya-kniga',n:'Лист по любой книге, '+g+' класс',t:'Лист по любой книге',alt:'план, герой, главная мысль и отзыв',listy:listy(()=>universal(blankBook(),g)[0])});
 // alt must be distinct in the common collector: include each title.
 return out.map(q=>({...q,alt:q.n+' · '+q.alt}));
}
const icon='<path d="M60 30Q40 20 17 23V86Q40 82 60 94Q80 82 103 86V23Q80 20 60 30Z" fill="#fff" stroke="#315b80" stroke-width="2.5"/><path d="M60 30V94M28 40l22 4m-22 8 22 4m-22 8 22 4m20-24 22-4m-22 16 22-4m-22 16 22-4" stroke="#315b80" stroke-width="2" fill="none"/>';
export const NABORY=Object.fromEntries(KLASSY.map(g=>['rabcht'+g,nabor('rabochie-listy-po-chteniyu-'+g+'-klass',sheets(g),[0,1,2,'#315b80'],['Литературное чтение',g+' класс',icon])]));
