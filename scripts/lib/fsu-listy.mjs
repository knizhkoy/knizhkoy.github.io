import {pamyatkaFsu,geometriyaFsu,kartochki7Fsu,treningFsu} from '../../site/js/engine/fsu-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {stol,karandash} from './stol.mjs';
const one=p=>sheet(P,tekst(vSvg(p)));
const make=f=>()=>f().map(one);
export const LISTY=[
{id:'fsu-pamyatka-cvet',r:'formuly',n:'Семь формул, цветные',alt:'памятка с примерами',t:'Цветная памятка',listy:make(()=>[pamyatkaFsu(true)])},
{id:'fsu-pamyatka-chb',r:'formuly',n:'Семь формул, чёрно-белые',alt:'памятка с примерами',t:'Чёрно-белая памятка',listy:make(()=>[pamyatkaFsu(false)])},
{id:'fsu-geometriya',r:'formuly',n:'Геометрическое доказательство',alt:'квадрат суммы и разность квадратов',t:'Две схемы с площадями',listy:make(()=>[geometriyaFsu()])},
{id:'fsu-kartochki',r:'formuly',n:'Карточки начало – конец',alt:'семь разрезных пар',t:'7 пар карточек',listy:make(()=>[kartochki7Fsu()])},
{id:'fsu-raskryt',r:'zadaniya',n:'Раскрой скобки',alt:'12 заданий с ответами',t:'Раскрытие, 2 листа',listy:make(()=>[treningFsu('raskryt'),treningFsu('raskryt',true)])},
{id:'fsu-razlozhit',r:'zadaniya',n:'Разложи на множители',alt:'12 заданий с ответами',t:'Разложение, 2 листа',listy:make(()=>[treningFsu('razlozhit'),treningFsu('razlozhit',true)])}
];
export const svgGlavnaya=()=>stol(naStole(123,198,187,-8,one(geometriyaFsu()))+naStole(416,198,187,8,one(treningFsu('raskryt')))+naStole(270,177,207,0,one(pamyatkaFsu()))+karandash(30,340,-10,'#c2185b'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="16" y="10" width="88" height="99" fill="#fff"/>'+text('(a + b)²',60,37,14,'b')+text('a² + 2ab + b²',60,56,11,'b')+text('a² − b²',60,81,14,'b')+text('(a − b)(a + b)',60,98,10,'b')+'</svg>';
