import {GRIDS} from '../../site/js/engine/skanv-setki.js';
import {layoutGrid} from '../../site/js/engine/skanv-list.js';
import {listy} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
const g=id=>GRIDS.find(x=>x.id===id);
const pair=(id,large=false)=>[()=>layoutGrid(g(id),{large,min:3.2}),()=>layoutGrid(g(id),{answer:true,large,min:3.2})];
const list=[
 {id:'malenkie',n:'Маленькие сканворды 8 на 10',alt:'две сетки 8 на 10 и отдельные листы ответов',t:'2 маленьких сканворда',listy:listy(...pair(1),...pair(2))},
 {id:'obychnye',n:'Обычные сканворды 10 на 13',alt:'две сетки 10 на 13 и два листа ответов',t:'2 обычных сканворда',listy:listy(...pair(21),...pair(22))},
 {id:'bolshoy',n:'Большой сканворд 12 на 16',alt:'сетка 12 на 16 и ответы на отдельном листе',t:'Большой сканворд',listy:listy(...pair(41))},
 {id:'krupnyy',n:'Сканворд крупным шрифтом',alt:'маленькая сетка с крупными вопросами и ответами',t:'Сканворд крупным шрифтом',listy:listy(...pair(3,true))}
];
const icon=Array.from({length:12},(_,i)=>`<rect x="${25+i%4*17}" y="${18+Math.floor(i/4)*17}" width="17" height="17" fill="${[0,3,6,9].includes(i)?'#f4dd79':'#fff'}" stroke="#444"/>`).join('')+'<path d="M28 28H37l-3-3m3 3-3 3M80 28V34l-3-3m3 3 3-3" stroke="#333" fill="none" stroke-width="1.5"/>';
export const NABORY={skanv:nabor('skanvordy',list,[0,1,2,'#4783a6'],['Сканворды','вопросы и ответы',icon])};
