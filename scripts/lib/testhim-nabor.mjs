import { nabor } from './shkola-listy.mjs';
import { listy, levo, liniya, OTV } from './chasti-lista.mjs';
import { bank, fmt, calcValue } from '../../site/js/engine/testhim.js';
import { REAKCII } from '../../site/js/engine/testhim-reakcii.js';
import { questionPages, eqPage, stroka, dlina } from '../../site/js/engine/testhim-pechat.js';
const a=await bank('all');
const q=(t,i)=>a.find(x=>x.topic===t&&x.id===`th-${t}-${i}`);
const first=[[1,4],[2,6],[3,12],[4,3],[5,7],[6,3],[7,6],[8,7]];
const second=[[1,9],[2,11],[3,14],[4,15],[5,18],[6,9],[7,8],[8,1]];
const ninth=[[5,17],[7,11],[8,15],[9,12],[10,5],[10,21],[11,17],[11,18]];
const org=[[12,1],[12,4],[12,7],[12,11],[12,13],[12,15],[12,19],[12,25]];
const tasks=[[1,18],[5,19],[5,20],[6,21],[7,18],[8,20],[8,21],[10,3]].map(([t,i])=>q(t,i));
const get=z=>z.map(([t,i])=>q(t,i));
const quiz=(title,qs)=>[...questionPages(title,qs),...questionPages(title+': ответы',qs,true)];
const quizes=(...sets)=>listy(...sets.flat().map(page=>()=>page));
const equations=['r26','r74','r24','r38','r54','r66','r77','r80'].map(id=>REAKCII.find(e=>e.id===id));
function probs(answer){
  const title='Расчёты по химии'+(answer?': ответы':'');
  const parts=[levo(title,12,16,5.6,{zhirno:true}),levo(answer?'Сверь ответ и ход решения.':'Запиши решение и ответ с единицей.',12,26,4.4)];
  const lines=(s,w,size=4.2,bold=false)=>{const a=[];for(const word of s.split(/ +/)){const n=a.length?a[a.length-1]+' '+word:word;if(a.length&&dlina(n,size,bold)*1.08<=w)a[a.length-1]=n;else a.push(word);}return a};
  tasks.forEach((z,i)=>{let y=41+i*29;
    const r=lines(`${i+1}. ${z.prompt}`,184,4.2,true);r.forEach((s,j)=>parts.push(...stroka(s,12,y+j*6,4.2,{zhirno:true})));y+=r.length*6;
    if(answer){const r=lines('Ответ: '+fmt(calcValue(z.calc))+(z.calc.unit||'')+'. '+z.explanation,180);r.forEach((s,j)=>parts.push(...stroka(s,16,y+j*6,4.2,{c:OTV})));if(r.length*6+y>41+i*29+27)throw Error('Длинный разбор '+z.id)}
    else{parts.push(liniya(16,y+3,198,y+3,.2,'#888'),liniya(16,y+12,198,y+12,.2,'#888'))}
  });
  parts.push(levo(answer?'Не сошлось? Проверь формулу, числа и единицы.':'Обведи номера задач, которые хочешь повторить.',12,275,4.2));return parts;
}
export const NABORY={testhim:nabor('testy-po-himii',[
  {id:'8-klass',n:'Тесты по химии: 8 класс',alt:'два варианта по основам химии и ответы с пояснениями',t:'Химия 8 класс: два варианта',listy:quizes(quiz('Химия 8 класс. Вариант 1',get(first)),quiz('Химия 8 класс. Вариант 2',get(second)))},
  {id:'9-klass',n:'Тест по химии: 9 класс',alt:'соли, основания, растворы, реакции и металлы',t:'Химия 9 класс: тест',listy:quizes(quiz('Химия 9 класс',get(ninth)))},
  {id:'uravneniya',n:'Уравнения реакций: химия, 8 класс',alt:'восемь химических уравнений и решения',t:'Уравнения: коэффициенты',listy:listy(()=>eqPage('Уравнения реакций',equations),()=>eqPage('Уравнения реакций: ответы',equations,true))},
  {id:'zadachi',n:'Расчётные задачи по химии: 8 класс',alt:'восемь задач на молярную массу, долю и количество вещества',t:'Расчётные задачи',listy:listy(()=>probs(false),()=>probs(true))},
  {id:'organika',n:'Органическая химия: 10 класс',alt:'углеводороды, функциональные группы, полимеры',t:'Органическая химия: тест',listy:quizes(quiz('Органическая химия',get(org)))}
],[2,1,0,'#2b8a8a'],['Тесты по химии','вопросы и ответы','<rect x="26" y="18" width="68" height="62" rx="3" stroke="#222" fill="#fff3c9"/><path d="M35 30h46M35 42h46M35 54h46M35 66h46" stroke="#444" stroke-width="1.5"/><path d="M30 29l2 3 4-5M30 41l2 3 4-5M30 53l2 3 4-5" stroke="#08794a" stroke-width="1.4" fill="none"/>'])};
