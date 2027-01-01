import {nabor} from './shkola-listy.mjs';
import {listy} from './chasti-lista.mjs';
import {bank,WORKS} from '../../site/js/engine/testlit.js';
import {questionPages} from '../../site/js/engine/testlit-pechat.js';
const all=await bank();
const mumu=WORKS.find(w=>w.title==='«Муму»').id;
const grade=(...g)=>all.filter(q=>g.includes(WORKS.find(w=>w.id===q.work)?.grade));
const pick=(qs,n)=>{const r=[];const used=new Set();for(const q of qs){if(!used.has(q.work)){used.add(q.work);r.push(q)}}for(const q of qs){if(r.length>=n)break;if(!r.includes(q))r.push(q)}return r.slice(0,n)};
const quiz=(title,qs)=>listy(...[...questionPages(title,qs),...questionPages(title+': ответы',qs,true)].map(page=>()=>page));
export const NABORY={testlit:nabor('testy-po-literature',[
 {id:'mumu',n:'Тест по рассказу Муму с ответами',alt:'вопросы о Герасиме, собаке, героях и событиях рассказа',t:'Муму: тест с ответами',listy:quiz('Муму: проверка чтения',all.filter(q=>q.work===mumu).slice(0,10))},
 {id:'6-7-klass',n:'Тест по литературе 6–7 класс',alt:'вопросы о произведениях для шестого и седьмого классов',t:'Литература 6–7 класс: тест',listy:quiz('Литература: 6–7 класс',pick(grade(6,7),10))},
 {id:'8-klass',n:'Тест по литературе 8 класс',alt:'герои, жанры и сюжеты для восьмого класса',t:'Литература 8 класс: тест',listy:quiz('Литература: 8 класс',pick(grade(8),10))},
 {id:'9-klass',n:'Тест по литературе 9 класс',alt:'вопросы о произведениях девятого класса',t:'Литература 9 класс: тест',listy:quiz('Литература: 9 класс',pick(grade(9),10))},
 {id:'teoriya',n:'Тест по теории литературы с ответами',alt:'роды, жанры, тропы и стихотворные размеры',t:'Теория литературы: тест',listy:quiz('Теория литературы',Array.from({length:10},(_,i)=>all.filter(q=>q.work==='theory')[i*4]))}
],[2,1,0,'#5a668c'],['Литература','тесты с ответами','<rect x="26" y="18" width="68" height="62" rx="3" stroke="#222" fill="#fff3c9"/><path d="M35 30h46M35 42h46M35 54h46M35 66h46" stroke="#444" stroke-width="1.5"/><path d="M30 29l2 3 4-5M30 41l2 3 4-5M30 53l2 3 4-5" stroke="#08794a" stroke-width="1.4" fill="none"/>'])};
