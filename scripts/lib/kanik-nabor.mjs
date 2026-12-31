import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {preset} from '../../site/js/engine/kanik.js';
import {wall,dateList,cards,plan} from '../../site/js/engine/kanik-list.js';
const q=preset('quarter',2),first=preset('quarter',1),tr=preset('trimester',2);
export const NABORY={kanik:nabor('kanikuly-2027',[
 {id:'kalendar',n:'Календарь учебного года 2026–2027',alt:'Год на одном листе: четверти, первый класс и вариант триместров',t:'Учебный календарь на стену',listy:listy(()=>wall(q),()=>wall(first),()=>wall(tr))},
 {id:'daty',n:'Даты школьных каникул 2026–2027',alt:'Крупный список дат и возвращение в школу',t:'Даты каникул крупно',listy:listy(()=>dateList(q),()=>dateList(first),()=>dateList(tr))},
 {id:'dnevnik',n:'Карточки каникул для дневника',alt:'Восемь карточек на листе, три учебных графика',t:'Карточки в дневник',listy:listy(()=>cards(q),()=>cards(first),()=>cards(tr))},
 {id:'plan',n:'План школьных каникул',alt:'Пять блоков для записи планов и итогов отдыха',t:'План каникул',listy:listy(plan)}
],[0,1,2,'#568545'],['Каникулы','2026–2027','<rect x="16" y="26" width="88" height="49" rx="4" fill="#d8edc6"/><text x="60" y="45" font-size="11" text-anchor="middle">12 месяцев</text><text x="60" y="62" font-size="10" text-anchor="middle">Даты отдыха</text>'])};
