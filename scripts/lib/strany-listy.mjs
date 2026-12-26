// Готовые листы страницы: те же части, подпись внизу общая.
import {listyStrany} from '../../site/js/engine/strany-list.js';
import {REGIONS} from '../../site/js/engine/strany.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {tekst} from './rebusy-listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {stol,karandash} from './stol.mjs';
const id='strany-i-stolicy';
const listy=o=>()=>listyStrany(o).map(p=>sheet(P,tekst(vSvg(p))));
const IH=['Страны Европы и их столицы','Страны Азии и их столицы','Страны Африки и их столицы','Страны Северной Америки и их столицы','Страны Южной Америки и их столицы','Страны Австралии и Океании и их столицы'];
const codes=['evropa','aziya','afrika','severnaya-amerika','yuzhnaya-amerika','okeaniya'];
export const LISTY=[
 ...REGIONS.map((r,i)=>({id:id+'-'+codes[i],r:'tablicy',n:IH[i],t:r,alt:'таблица А4',listy:listy({region:r})})),
 {id:id+'-chb',r:'tablicy',n:'Страны и столицы: чёрно-белые таблицы',t:'Все части света, чёрно-белые листы',alt:'195 стран, шесть групп',listy:listy({vid:'vse',cvet:false})},
 {id:id+'-kartochki',r:'tablicy',n:'40 карточек стран и столиц',t:'Карточки с оборотом – 40 пар',alt:'8 карточек на листе, лицевая и оборотная стороны',listy:listy({vid:'kartochki'})},
 {id:id+'-trenirovka',r:'tablicy',n:'Соедини пары и впиши столицу',t:'Тренировка: 4 листа и ответы',alt:'два уровня, соединение и запись столиц',listy:listy({vid:'trenirovka'})}
];
const one=i=>LISTY[i].listy()[0];
export const svgGlavnaya=()=>stol(naStole(100,196,188,-6,one(7))+naStole(446,196,188,6,one(8))+naStole(272,188,226,1,one(0))+karandash(18,336,-14,'#c2185b'));
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222"/><rect x="16" y="19" width="88" height="50" rx="3" fill="#e3f2fb" stroke="#555"/>${text('Австралия',60,38,9)}${text('Канберра',60,56,10)}${vpisat('Страны и столицы',60,89,9,94)}${text('таблицы и задания',60,102,6.3,'s')}</svg>`;
