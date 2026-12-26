import {listySpryazhenie,gotovyeSpryazhenie} from '../../site/js/engine/spryazhenie-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {karandash,stol} from './stol.mjs';
const pages=f=>()=>f().map(l=>sheet(P,tekst(vSvg(l))));
export const LISTY=[
 {id:'spryazhenie-pamyatka',r:'pamyatki',n:'Как определить спряжение',alt:'цветная схема со стрелками',t:'Памятка цветная',listy:pages(()=>listySpryazhenie('memo'))},
 {id:'spryazhenie-pamyatka-chb',r:'pamyatki',n:'Как определить спряжение чёрно-белая',alt:'схема со стрелками на А4',t:'Памятка чёрно-белая',listy:pages(()=>listySpryazhenie({vid:'memo',cvet:false}))},
 {id:'spryazhenie-okonchaniya',r:'pamyatki',n:'Личные окончания глаголов',alt:'таблица двух спряжений с примерами',t:'Таблица окончаний',listy:pages(()=>listySpryazhenie('table'))},
 {id:'spryazhenie-isklyucheniya',r:'pamyatki',n:'11 глаголов-исключений',alt:'четыре на -ать и семь на -еть',t:'11 исключений',listy:pages(()=>listySpryazhenie('exceptions'))},
 ...[['conj','Определи спряжение'],['end1','Вставь букву: обычные глаголы'],['end2','Вставь букву: сложнее'],['tsya','-тся или -ться']].map(([id,n])=>({id:'spryazhenie-'+id,r:'zadaniya',n,alt:'12 заданий и отдельный лист ответов',t:n,listy:pages(()=>gotovyeSpryazhenie(id))}))
];
export const svgGlavnaya=()=>stol(naStole(446,196,188,6,LISTY[2].listy()[0])+naStole(100,196,188,-6,LISTY[4].listy()[0])+naStole(272,188,226,1,LISTY[0].listy()[0])+karandash(18,336,-14,'#c2185b'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/>'+text('I',34,30,14)+text('II',86,30,14)+text('читаешь',34,56,9)+text('строишь',86,56,9)+text('читают',34,73,9)+text('строят',86,73,9)+vpisat('Спряжение',60,96,12,92)+'</svg>';
