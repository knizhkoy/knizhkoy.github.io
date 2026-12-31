import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {ALL} from '../../site/js/engine/testfiz-all.js';
import {shuffle} from '../../site/js/engine/testfiz.js';
import {testPages,keyPages,blankPage,graphSheet,memo} from '../../site/js/engine/testfiz-print.js';
const quiz=(k)=>{const pool=shuffle(ALL.filter(q=>q.grade===k),2920+k);const pages=[];for(let i=0;i<2;i++){const q=pool.slice(10*i,10*i+10);if(q.length!==10)throw Error('Мало вопросов');pages.push(...testPages(q,'Физика '+k+' класс',i+1),blankPage(10,i+1),...keyPages(q,'Физика '+k+' класс, ответы',i+1));}return listy(...pages.map(p=>()=>p));};
export const NABORY={testfiz:nabor('testy-po-fizike',[
 ...[7,8,9].map(k=>({id:k+'-klass',n:'Тесты по физике: '+k+' класс',alt:'Тесты по физике, '+k+' класс: задания, бланки и ответы',t:'Физика, '+k+' класс: два варианта',listy:quiz(k)})),
 {id:'grafiki',n:'Графики движения: физика, 9 класс',alt:'графики координаты и скорости с заданиями и ответами',t:'Читаем графики движения',listy:listy(()=>graphSheet(0),()=>graphSheet(1),()=>graphSheet(0,true),()=>graphSheet(1,true))},
 {id:'formuly',n:'Формулы по физике: 7–11 класс',alt:'две страницы формул с единицами величин',t:'Формулы и единицы',listy:listy(()=>memo(0),()=>memo(1))}
],[2,1,0,'#234c71'],['Тесты по физике','7–11 класс','<rect x="26" y="18" width="68" height="62" rx="3" stroke="#222" fill="#e6f1ff"/><path d="M35 30h46M35 42h46M35 54h46M35 66h46" stroke="#444" stroke-width="1.5"/><path d="M30 29l2 3 4-5M30 41l2 3 4-5M30 53l2 3 4-5" stroke="#08794a" stroke-width="1.4" fill="none"/>'])};
