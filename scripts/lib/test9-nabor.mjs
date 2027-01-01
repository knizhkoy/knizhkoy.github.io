import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {loadQuestions,shuffle} from '../../site/js/engine/test9.js';
import {testPages,keyPages,blankPage} from '../../site/js/engine/test9-print.js';
const data=await loadQuestions('all');
function quiz(ids,name,num=1){
 const pool=shuffle(data.filter(q=>ids.includes(q.subject)),219+ids[0]),pages=[];
 for(let i=0;i<num;i++){const q=pool.slice(i*10,i*10+10);pages.push(...testPages(q,name,i+1),blankPage(10,i+1),...keyPages(q,'Ответы: '+name,i+1));}
 return listy(...pages.map(page=>()=>page));
}
const groups=[['istoriya','История',[0],1],['fizika','Физика',[4],2],['himiya','Химия',[5],1],['matematika','Алгебра и геометрия',[6,7],1],['russkiy','Русский язык',[8],1]];
export const NABORY={test9:nabor('testy-9-klass',groups.map(([id,t,a,n])=>({id,n:'Тесты 9 класс: '+t+(n===2?' в двух вариантах':''),alt:'Задания для 9 класса: '+t+', бланки и ответы',t:t+' 9 класс',listy:quiz(a,t,n)})),[2,1,0,'#234c71'],['Тесты 9 класс','вопросы и ответы','<rect x="26" y="18" width="68" height="62" rx="3" stroke="#222" fill="#e6f1ff"/><path d="M35 30h46M35 42h46M35 54h46M35 66h46" stroke="#444" stroke-width="1.5"/><path d="M30 29l2 3 4-5M30 41l2 3 4-5M30 53l2 3 4-5" stroke="#08794a" stroke-width="1.4" fill="none"/>'])};
