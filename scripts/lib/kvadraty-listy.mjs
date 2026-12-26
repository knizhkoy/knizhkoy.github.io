import {listyKvadraty,PECHAT_NABORY} from '../../site/js/engine/kvadraty-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {P,sheet,text} from './listy.mjs';
import {naStole,vpisat} from './listy-teksta.mjs';
import {tekst} from './rebusy-listy.mjs';
import {karandash,stol} from './stol.mjs';
const I='tablica-kvadratov';
const pages=n=>()=>listyKvadraty(n).map(p=>sheet(P,tekst(vSvg(p))));
export const LISTY=[
 {id:I+'-10-99',r:'tablicy',n:'Квадраты чисел от 10 до 99',alt:'цветная таблица на весь лист А4',t:'Квадраты 10–99, цветная',listy:pages({vid:'kvadraty',cvet:true})},
 {id:I+'-10-99-chb',r:'tablicy',n:'Квадраты чисел от 10 до 99, чёрно-белая',alt:'таблица на весь лист А4',t:'Квадраты 10–99, чёрно-белая',listy:pages({vid:'kvadraty',cvet:false})},
 {id:'kvadraty-i-kuby-1-20',r:'tablicy',n:'Квадраты и кубы 1–20',alt:'все квадраты и кубы от 1 до 20',t:'Квадраты и кубы 1–20',listy:pages({vid:'kubiki'})},
 {id:'stepeni-2-10',r:'tablicy',n:'Таблица степеней 2–10',alt:'основания и показатели 2–10',t:'Степени чисел 2–10',listy:pages({vid:'stepeni'})},
 {id:I+'-pustaya',r:'zadaniya',n:'Заполни таблицу квадратов',alt:'пустая таблица и отдельный лист ответов',t:'Пустая таблица 10–99, 2 листа',listy:pages({vid:'pustaya'})},
 ...PECHAT_NABORY.map((q,i)=>({id:I+'-trenirovka-'+(i+1),r:'zadaniya',n:q.title+' – задания',alt:'18 выражений и отдельные ответы',t:q.title+', 2 листа',listy:pages({vid:'uprazhneniya',...q})}))
];
export const svgGlavnaya=()=>stol(`${naStole(442,198,188,7,LISTY[5].listy()[0])}${naStole(98,198,188,-6,LISTY[2].listy()[0])}${naStole(272,188,226,1,LISTY[0].listy()[0])}${karandash(18,336,-14,'#c2185b')}`);
export const svgKarty=()=>`<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="9" y="9" width="102" height="102" rx="3" fill="#fff" stroke="#222" stroke-width="1"/><svg x="9" y="9" width="102" height="78" viewBox="0 35 210 160">${tekst(vSvg(listyKvadraty({vid:'kvadraty'})[0]))}</svg><rect x="10" y="87" width="100" height="23" fill="#fff"/>${vpisat('Таблица квадратов',60,97,9.3,94)}${text('квадраты, кубы и корни',60,105,6.1,'s')}</svg>`;
for(const k of ['id','n','t'])if(new Set(LISTY.map(q=>q[k])).size!==LISTY.length)throw Error('Повтор '+k);

