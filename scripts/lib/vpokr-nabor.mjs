import {reshit,diagram,zapis} from '../../site/js/engine/vpokr.js';
import {T,levo,liniya,listy,OTV,pole,zagolovok} from './chasti-lista.mjs';
import {nabor,dva} from './shkola-listy.mjs';
import {text} from './listy.mjs';
const RED='#b30062',BLUE='#245da8';
const C=(x,y,r,color,fill='none',lw=.45)=>({d:`M${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}Z`,m:[0,0,1],stroke:color,fill,lw});
const polygon=(P)=>({d:'M'+P.map(q=>q.join(' ')).join('L')+'Z',m:[0,0,1],stroke:'#222',fill:'none',lw:.55});
const draw=(g,x,y,w,h,{I=true,O=true,hide=false,construct=false}={})=>{
 const q=diagram(g,x,y,w,h,3,{showI:I,showO:O});
 const out=[polygon(q.P)];
 if(!hide){
  if(q.O){out.push(C(...q.O,q.R,BLUE),liniya(...q.O,...q.P[0],.45,BLUE));}
  if(q.I){out.push(C(...q.I,q.r,RED),liniya(...q.I,...q.foot,.45,RED));}
  if(construct&&q.I)for(const P of q.P.slice(0,2))out.push(liniya(...P,...q.I,.3,'#888'));
  if(construct&&q.O)for(let i=0;i<2;i++){
   const a=q.P[i],b=q.P[(i+1)%q.P.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   if(Math.hypot(m[0]-q.O[0],m[1]-q.O[1])>0.01)out.push(liniya(...m,...q.O,.3,'#888'));
  }
  if(q.O)out.push(C(...q.O,1,BLUE,BLUE));
  if(q.I)out.push(C(...q.I,q.coincident?.55:1,RED,RED));
 }
 return out;
};
const title=(a,b)=>[...zagolovok(a),T(b,105,27,4.4)];
const foot=t=>T(t,105,284,4.4);
const R=(f,args)=>{const q=reshit(f,args);if(!q.ok)throw Error(q.oshibka+' '+args);return q;};
const val=v=>v?.exact??(v?'≈ '+v.rounded:'нет');
const answer=(v,x,y)=>[T(val(v)+(v?' см':''),x,y,5.2,{c:OTV}),...(v?.exact&&zapis(v).includes('≈')?[T('≈ '+v.rounded+' см',x,y+6,4.4,{c:OTV})]:[])];
function plakat(){
 const q=R('treug',[5,5,6]),out=title('Две окружности и их центры','Окружность вписана в фигуру или описана около неё.');
 const st=[
 [36,'Вписанная окружность','Касается всех сторон.','Центр – пересечение','биссектрис углов.','r = S : p',true,false],
 [154,'Описанная окружность','Проходит через вершины.','Центр – пересечение','серединных','перпендикуляров.','R = abc : (4S)',false,true]
 ];
 for(const item of st){const [y,n,a,b,c,...last]=item, I=last[last.length-2],O=last[last.length-1],lines=[a,b,c,...last.slice(0,-2)];
  out.push(pole(12,y,186,109,'#fffdf3',.25),T(n,105,y+12,6.4),...draw(q.geom,16,y+19,92,80,{I,O,construct:true}),
   ...lines.map((t,i)=>levo(t,112,y+32+i*11,4.8,{c:i===lines.length-1?(I?RED:BLUE):'#222'})));
 }
 out.push(foot('S – площадь; p – полупериметр; a, b, c – стороны треугольника.'));
 return out;
}
function formuly(){
 const out=title('Формулы радиусов окружностей','r – вписанной; R – описанной; p – полупериметр.');
 const rows=[
 ['Треугольник','r = S : p','R = abc : (4S)'],
 ['Прямоугольный треугольник','r = (a + b − c) : 2','R = c : 2'],
 ['Равносторонний треугольник','r = a√3 : 6','R = a√3 : 3'],
 ['Квадрат','r = a : 2','R = a√2 : 2'],
 ['Прямоугольник','r – только если квадрат','R = √(a² + b²) : 2'],
 ['Правильный n-угольник','r = a : (2 tg(180° : n))','R = a : (2 sin(180° : n))'],
 ['Четырёхугольник','r = S : p, если a + c = b + d','R = √((ab + cd)(ac + bd)(ad + bc)) : (4S), если вписанный']
 ];
 rows.forEach(([a,r,R],i)=>{const y=35+i*33;out.push(pole(12,y,186,31,i%2?'#fff':'#fff3c9',.25),levo(a,16,y+7,5.3,{zhirno:true}),levo(r,16,y+17,5,{c:RED}),levo(R,16,y+26,5,{c:BLUE}));});
 out.push(foot('В прямоугольном треугольнике c – гипотенуза.'));
 return out;
}
export const TASK_R=[
 ['treug',[3,4,5],'Треугольник','Стороны 3, 4, 5 см'],
 ['treug',[5,5,6],'Треугольник','Стороны 5, 5, 6 см'],
 ['pryam',[5,12],'Прямоугольный треугольник','Катеты 5 и 12 см'],
 ['pryam',[8,15],'Прямоугольный треугольник','Катеты 8 и 15 см'],
 ['kvadrat',[8],'Квадрат','Сторона 8 см'],
 ['ravn',[6],'Равносторонний треугольник','Сторона 6 см'],
 ['pravilnyy',[6,8],'Правильный шестиугольник','Сторона 8 см'],
 ['chetyre',[6,6,6,6,30],'Ромб','Сторона 6 см, S = 30 см²']
];
export const TASK_BIG_R=[
 ['treug',[13,14,15],'Треугольник','Стороны 13, 14, 15 см'],
 ['pryam',[7,24],'Прямоугольный треугольник','Катеты 7 и 24 см'],
 ['treug',[4,5,6],'Треугольник','Стороны 4, 5, 6 см'],
 ['ravn',[9],'Равносторонний треугольник','Сторона 9 см'],
 ['kvadrat',[10],'Квадрат','Сторона 10 см'],
 ['pryamougolnik',[9,12],'Прямоугольник','Стороны 9 и 12 см'],
 ['pravilnyy',[6,7],'Правильный шестиугольник','Сторона 7 см'],
 ['chetyre',[3,4,3,4,12],'Прямоугольник','Стороны 3 и 4 см']
];
function tasks(big,o){
 const a=big?TASK_BIG_R:TASK_R,t=big?'Найди радиус R':'Найди радиус r',out=title(t+(o?': ответы':''),o?'Ответы указаны цветом.':'Найди радиус в сантиметрах. Запиши вычисления.');
 a.forEach(([f,args,n,info],i)=>{
  const q=R(f,args),x=12+(i%2)*96,y=34+Math.floor(i/2)*61.3;
  out.push(levo(i+1+'. '+n,x,y+5,4.5,{zhirno:true}),levo(info,x+2,y+12,4.4),...draw(q.geom,x+10,y+14,70,28,{I:!big,O:big}));
  if(o)out.push(...answer(big?q.R:q.r,x+45,y+51));
  else out.push(liniya(x+2,y+49,x+87,y+49,.25,'#777'),liniya(x+2,y+59,x+87,y+59,.25,'#777'));
 });
 out.push(foot(big?'R – радиус описанной окружности.':'r – радиус вписанной окружности.'));return out;
}
const angleGeom=(a)=>{const b=(360-2*a)/3,U=[0,b,b+2*a*.45,b+2*a],R=5;return {P:U.map(t=>[R*Math.cos(t*Math.PI/180),R*Math.sin(t*Math.PI/180)]),I:null,O:[0,0],r:null,R};};
export const QUAD=[
 {f:[4,6,8,6,30],txt:['Стороны 4, 6, 8, 6 см.','Можно вписать окружность?'],a:'Да, 4 + 8 = 6 + 6.'},
 {f:[3,4,3,4,12],txt:['Стороны 3, 4, 3, 4 см.','Можно вписать окружность?'],a:'Нет, 3 + 3 ≠ 4 + 4.'},
 {f:[6,8,10,8,48],txt:['Стороны по порядку 6, 8, 10, d.','Описан около окружности. Найди d.'],a:'d = 6 + 10 − 8 = 8 см.'},
 {f:[7,9,7,9,63],txt:['Стороны 7, 9, 7, 9 см.','Все углы прямые. Найди R.'],a:'R = √130/2 см.'},
 {angle:75,txt:['Угол вписанного','четырёхугольника 75°.','Найди противоположный угол.'],a:'180° − 75° = 105°.'},
 {angle:118,txt:['Угол вписанного','четырёхугольника 118°.','Найди противоположный угол.'],a:'180° − 118° = 62°.'}
];
function che(o){
 const out=title('Четырёхугольники'+(o?': ответы':''),o?'Верные решения указаны цветом.':'Реши задачи на свойства окружностей.');
 QUAD.forEach((q,i)=>{
  const x=12+(i%2)*96,y=35+Math.floor(i/2)*80.5,g=q.f?R('chetyre',q.f).geom:angleGeom(q.angle);
  q.txt.forEach((t,j)=>out.push(levo((j?'':i+1+'. ')+t,x,y+5+j*7.2,4.4)));
  out.push(...draw(g,x+12,y+24,66,39,{I:false,O:!!q.angle}));
  if(o)out.push(T(q.a,x+45,y+73,4.8,{c:OTV}));else out.push(liniya(x+2,y+74,x+87,y+74,.25,'#777'));
 });
 out.push(foot('Проверь суммы противоположных сторон или углов.'));return out;
}
export const POST=[
 [[5,5,6],true],[[5,6,7],false],[[6,7,9],true],[[4,5,6],false]
];
function post(o){
 const out=title('Построй окружности'+(o?': ответы':''),o?'Центры и радиусы показаны на построениях.':'Возьми циркуль и линейку. Построй окружность.');
 POST.forEach(([a,I],i)=>{
  const x=12+(i%2)*96,y=35+Math.floor(i/2)*121,q=R('treug',a);
  out.push(pole(x,y,90,116,'none',.25),T((i+1)+'. '+(I?'Впиши окружность':'Опиши окружность'),x+45,y+9,5),
  T(I?'Построй биссектрисы.':'Построй перпендикуляры.',x+45,y+18,4.4),
  ...draw(q.geom,x+4,y+23,82,87,{I,O:!I,hide:!o,construct:o}));
 });
 out.push(foot('Проверь: окружность касается сторон или проходит через вершины.'));return out;
}
export const NABORY={vpokr:nabor('vpisannaya-okruzhnost',[
 {id:'pamyatka',n:'Вписанная и описанная окружность: памятка',alt:'два чертежа треугольника и свойства радиусов',t:'Памятка с двумя окружностями',listy:listy(plakat)},
 {id:'formuly',n:'Таблица формул радиусов окружностей',alt:'семь фигур и формулы для r и R',t:'Таблица формул радиусов',listy:listy(formuly)},
 {id:'radius-vpisannoy',n:'Найди радиус вписанной окружности',alt:'восемь задач с чертежами и листом ответов',t:'Задачи на радиус r, с ответами',listy:dva(o=>tasks(false,o))},
 {id:'radius-opisannoy',n:'Найди радиус описанной окружности',alt:'восемь задач по радиусу R с ответами',t:'Задачи на радиус R, с ответами',listy:dva(o=>tasks(true,o))},
 {id:'chetyre',n:'Вписанные и описанные четырёхугольники',alt:'шесть задач на стороны, радиус и углы',t:'Четырёхугольники, с ответами',listy:dva(che)},
 {id:'postroenie',n:'Построение окружностей циркулем',alt:'четыре треугольника для построений с ключом',t:'Построй окружности, с ответами',listy:dva(post)}
],[2,3,0,'#245da8'],['Две окружности','радиусы и центры','<circle cx="60" cy="46" r="28" fill="none" stroke="#245da8" stroke-width="1.5"/><path d="M60 18L36 60L84 60Z" fill="none" stroke="#222" stroke-width="1.5"/><circle cx="60" cy="46" r="14" fill="none" stroke="#b30062" stroke-width="1.5"/>'+text('r и R',60,84,10,'b')])};
