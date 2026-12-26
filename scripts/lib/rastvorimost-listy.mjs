import {tableA4,precipitateTasks} from '../../site/js/engine/rastvorimost-list.js';
import {vSvg} from '../../site/js/engine/list.js';
import {L,sheet} from './listy.mjs';
import {tekst} from './rebusy-listy.mjs';
import {listok,stol,karandash} from './stol.mjs';
const I='tablica-rastvorimosti';
const list=p=>sheet(L,tekst(vSvg(p)));
const make=f=>()=>f().map(list);
export const LISTY=[
 {id:'rastvorimost-cvet',r:'tablica',n:'Таблица растворимости, цветная',alt:'полная таблица и ряд напряжений',t:'Цветная, А4 лёжа',listy:make(()=>[tableA4()])},
 {id:'rastvorimost-chb',r:'tablica',n:'Таблица растворимости, чёрно-белая',alt:'полная таблица и ряд напряжений',t:'Чёрно-белая, А4 лёжа',listy:make(()=>[tableA4({chb:true})])},
 {id:'rastvorimost-pustaya',r:'zadaniya',n:'Пустая таблица растворимости',alt:'таблица без обозначений и отдельный лист ответов',t:'Заполни таблицу, 2 листа',listy:make(()=>[tableA4({pusto:true}),tableA4({otvet:true})])},
 {id:'vypadet-li-osadok',r:'zadaniya',n:'Выпадет ли осадок?',alt:'16 заданий с отдельными ответами',t:'16 задач, 2 листа',listy:make(()=>[precipitateTasks(),precipitateTasks(true)])}
];
const lay=(p,x,y,w,ang)=>listok(x,y,w,w*210/297,ang,'<g transform="translate('+(-w/2)+' '+(-w*210/594)+') scale('+(w/297)+')">'+tekst(vSvg(p))+'</g>');
export const svgGlavnaya=()=>stol(lay(precipitateTasks(),372,212,260,8)+lay(tableA4({chb:true}),150,205,260,-9)+lay(tableA4(),268,163,330,0)+karandash(47,326,-12,'#c2185b'));
export const svgKarty=()=>'<svg width="480" height="480" viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffd200"/><rect x="5" y="17" width="110" height="78" rx="2" fill="#fff"/><g transform="translate(5 17) scale(.37)">'+tekst(vSvg(tableA4()))+'</g><text x="60" y="108" font-size="8" font-weight="700">Растворимость</text></svg>';
