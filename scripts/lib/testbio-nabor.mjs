import { nabor } from './shkola-listy.mjs';
import { listy } from './chasti-lista.mjs';
import { loadTopic,takeQuestions } from '../../site/js/engine/testbio.js';
import { testPages,schemePage,solvedGenetics } from '../../site/js/engine/testbio-list.js';
const seed=x=>()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
const choose=async(k,n,s)=>takeQuestions(await loadTopic(k),n,seed(s));
const c=await choose('cell',10,121),p=await choose('plant_structure',5,123),p2=await choose('plant_life',5,125);
const z=[...await choose('invertebrates',5,126),...await choose('vertebrates',5,128)];
const human=async s=>(await Promise.all(['movement','blood','nutrition','nerves'].map((k,i)=>choose(k,3,s+i)))).flat();
const h1=await human(311),h2=await human(712);
const g=(await loadTopic('genetics')).slice(20);
const mk=(a,n)=>[...testPages(a,n),...testPages(a,n,true)];
const groups=[
 {id:'kletka-rasteniya',n:'Тесты по биологии: клетка и растения',alt:'Два теста о клетке, строении и жизни растений, ответы',t:'Клетка и растения',pages:[...mk(c,'Клетка'),...mk([...p,...p2],'Растения')]},
 {id:'zhivotnye',n:'Тесты по биологии: животные',alt:'Тест о беспозвоночных и позвоночных с ответами',t:'Животные',pages:mk(z,'Животные')},
 {id:'chelovek',n:'Тесты по биологии: человек, два варианта',alt:'Два варианта теста об органах человека, ответы отдельно',t:'Человек: два варианта',pages:[...testPages(h1,'Человек – вариант 1'),...testPages(h2,'Человек – вариант 2'),...testPages(h1,'Человек – вариант 1',true),...testPages(h2,'Человек – вариант 2',true)]},
 {id:'genetika',n:'Задачи по генетике с решением',alt:'Генетическая решётка, задачи на расщепление и ответы',t:'Генетика с решением',pages:[solvedGenetics(),...mk(g,'Генетика')]},
 {id:'shemy',n:'Схемы по биологии без подписей с ответами',alt:'Восемь схем органов и клеток для подписи, ключи отдельно',t:'Подпиши схемы',pages:[...Array.from({length:4},(_,i)=>schemePage(i*2)),...Array.from({length:4},(_,i)=>schemePage(i*2,true))]}
];
export const NABORY={testbio:nabor('testy-po-biologii',groups.map(({pages,...q})=>({...q,listy:listy(...pages.map(page=>()=>page))})),[0,2,4,'#65a66c'],['Биология','Тесты и схемы','<rect x="28" y="18" width="64" height="57" rx="9" fill="#e0f2ba" stroke="#4b8152"/><ellipse cx="49" cy="40" rx="11" ry="9" fill="#d7b4ee"/><ellipse cx="74" cy="51" rx="12" ry="16" fill="#bfe5f5"/><ellipse cx="42" cy="64" rx="8" ry="3" fill="#75b87e"/>'])};
