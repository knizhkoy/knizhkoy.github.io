import {listy,T,levo,abzac,liniya,pole,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {geometry,path,W,H,edgeCount} from '../../site/js/engine/pazl.js';
function template(n){
 const g=geometry(n,20261231+n),scale=.195,left=(210-H*scale)/2,top=36;
 const p=([x,y])=>[left+(H-y)*scale,top+x*scale],map=e=>e.map(s=>({...s,a:p(s.a),b:p(s.b),...(s.c?{c:p(s.c),d:p(s.d)}:{})}));
 const out=[T('Пазл на '+n+' деталей',105,18,7.3),T('Нарисуй свою картину, затем вырежи детали.',105,26,4.6),pole(left,top,H*scale,W*scale,'#fff',.42)];
 for(const e of [...g.horizontal.slice(1,-1).flat(),...g.vertical.flatMap(row=>row.slice(1,-1))])out.push({d:path(map(e)),m:[0,0,1],stroke:'#333',lw:.3,fill:'none'});
 out.push(T('Перемешай детали и собери картинку.',105,282,4.8));return out;
}
const tasks=[
 [4,3,'Сколько всего деталей в пазле из 4 столбцов и 3 рядов?',(a,b)=>a*b],
 [6,4,'В пазле 6 столбцов и 4 ряда. Сколько деталей по краям?',edgeCount],
 [8,6,'В пазле 8 столбцов и 6 рядов. Сколько внутренних деталей?',(a,b)=>a*b-edgeCount(a,b)],
 [12,8,'Посчитай краевые детали пазла из 12 столбцов и 8 рядов.',edgeCount],
 [3,2,'В пазле 3 столбца и 2 ряда. Сколько внутренних деталей?',(a,b)=>a*b-edgeCount(a,b)],
 [9,7,'Сколько деталей в пазле из 9 столбцов и 7 рядов?',(a,b)=>a*b],
 [5,4,'В пазле 5 столбцов и 4 ряда. Сколько деталей внутри рамки?',(a,b)=>a*b-edgeCount(a,b)],
 [10,6,'В пазле 10 столбцов и 6 рядов. Сколько деталей по краям?',edgeCount]
];
function sheet(key){
 const out=[T(key?'Задачи на пазлы – ответы':'Посчитай детали пазла',105,18,7.3),T(key?'Сверь ответы.':'Запиши решение и ответ.',105,26,4.6)];
 let y=38;
 tasks.forEach(([a,b,q,fn],i)=>{
  const x=abzac((i+1)+'. '+q,12,y,172,5.1,{shag:7.3});out.push(...x.chasti);
  if(key)out.push(levo('Ответ: '+fn(a,b)+'.',18,x.niz+3,5.1,{c:OTV,zhirno:true}));
  else {out.push(liniya(18,x.niz+4,198,x.niz+4,.3));}
  y+=30;
 });
 out.push(T(key?'Проверь: всего деталей = столбцы · ряды.':'Считай четыре угла только один раз.',105,282,4.7));return out;
}
const item=n=>({id:'zagotovka-'+n,n:'Заготовка пазла на '+n+' деталей',t:'Белый пазл: '+n+' деталей',alt:'белая заготовка с плавными взаимными замками на '+n+' частей',listy:listy(()=>template(n))});
export const NABORY={pazl:nabor('pazly-onlayn',[
 item(12),item(24),item(48),{id:'zadachi',n:'Задачи на число деталей пазла',t:'Восемь задач с ответами',alt:'задачи на количество угловых, краевых и внутренних деталей',listy:listy(()=>sheet(false),()=>sheet(true))}
],[0,1,2,'#4f89b4'],['Пазлы','нарисуй и вырежи','<path d="M24 20h26q-8 12 8 12t8-12h26v22q-12-8-12 8t12 8v20H68q8-12-8-12t-8 12H24V58q12 8 12-8t-12-8Z" fill="#d6e7f5" stroke="#315c84" stroke-width="2"/>'])};
