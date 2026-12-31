import {bank,selectQuestions} from '../../site/js/engine/erud.js';
import {makeQuestionPages,answerBlank,TRUEFALSE,truthPage} from '../../site/js/engine/erud-list.js';
import {listy} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
const L=[];
for(const [level,id,name,seed] of [[1,'legkie','Лёгкие вопросы',123],[2,'srednie','Средние вопросы',456],[3,'trudnye','Трудные вопросы',789]]){
 const qs=selectQuestions(await bank('all',level),30,seed);
 const pages=[...makeQuestionPages(qs,name,'Отметьте один вариант ответа.'),...makeQuestionPages(qs,name+': ответы','Сверьте ответы с пояснениями.',true)];
 L.push({id,n:'Эрудиция: '+name.toLowerCase()+', 30 заданий',alt:name+' по десяти областям и листы с пояснениями',t:name+' – 30, с ответами',listy:listy(...pages.map(a=>()=>a))});
}
L.push({id:'komandy',n:'Бланки команд для викторины',alt:'Бланки на 10, 20 и 30 вопросов для викторины',t:'Бланки для команд',listy:listy(...[10,20,30].map(n=>()=>answerBlank(n,'Бланк команды на '+n+' вопросов')))});
const truths=[];for(let i=0;i<TRUEFALSE.length;i+=6)truths.push(truthPage(TRUEFALSE.slice(i,i+6),i));for(let i=0;i<TRUEFALSE.length;i+=6)truths.push(truthPage(TRUEFALSE.slice(i,i+6),i,true));
L.push({id:'pravda',n:'Викторина правда или нет, 24 утверждения',alt:'24 утверждения с вариантами правда или нет и ключи',t:'Правда или нет, с ответами',listy:listy(...truths.map(a=>()=>a))});
export const NABORY={erud:nabor('test-na-erudiciyu',L,[0,2,4,'#3475aa'],['Эрудит','вопросы с ответами','<rect x="22" y="23" width="76" height="52" rx="4" fill="#e6f0ff" stroke="#3475aa"/><path d="M35 40h12m7 0h31M35 51h12m7 0h31M35 62h12m7 0h31" stroke="#222" fill="none" stroke-width="2"/>'])};
