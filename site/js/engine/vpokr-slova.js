// Самостоятельные наборы задач; все данные согласованы с чертежами.
import {reshit,obratno,zapis,svgGeom} from './vpokr.js';
import {okrugl} from './schet.js';
export const TROIKI=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[9,12,15],[12,16,20],[9,40,41],[20,21,29],[10,24,26],[15,20,25],[12,35,37],[16,30,34]];
export const KVADRATY=[4,6,8,10,12,14,16,18];
export const PRYAM=[ [3,4],[6,8],[5,12],[8,15],[7,24],[9,40],[12,16],[20,21] ];
export const CHE = [
 [5,5,5,5,20], [4,6,8,6,30], [6,8,10,8,48], [3,4,3,4,12],
 [5,6,5,6,24], [6,6,6,6,30], [7,9,7,9,63], [5,7,9,7,40]
];
export const REZHIMY=[['vse','Все вопросы'],['r','Радиус r'],['R','Радиус R'],['centr','Центр и свойства'],['che','Четырёхугольник'],['oge','Задачи ОГЭ № 16']];
const Q=[];
const add=(mode,question,geom,right,wrong,why,showI=true,showO=true)=>{
 const vs=[right,...wrong].map(String);
 if(new Set(vs).size!==vs.length)throw Error('Повтор варианта: '+question);
 Q.push({id:Q.length+1,mode,question,geom,right:String(right),why,showI,showO,options:vs});
};
const tr=(f,x)=>{const q=reshit(f,x);if(!q.ok)throw Error(q.oshibka+' '+x);return q;};
const N=n=>okrugl(n,2);
const numOpts=n=>[N(n/2),N(n+1),N(n+3)];
function numeric(mode,question,g,v,why,showI=true,showO=true){
 add(mode,question,g,N(v),numOpts(v),why,showI,showO);
}
for(const [a,b,c] of TROIKI){
 const q=tr('treug',[a,b,c]);
 numeric('r','Стороны треугольника: '+a+', '+b+', '+c+' см. Найди r.',q.geom,q.r.v,'r = S : p = '+zapis(q.r)+' см.',true,false);
 numeric('R','Стороны прямоугольного треугольника: '+a+', '+b+', '+c+' см. Найди R.',q.geom,q.R.v,'R = '+c+' : 2 = '+zapis(q.R)+' см.',false,true);
}
for(const a of KVADRATY){
 const q=tr('kvadrat',[a]);
 numeric('r','Сторона квадрата '+a+' см. Найди r.',q.geom,q.r.v,'r = '+a+' : 2 = '+zapis(q.r)+' см.',true,false);
 const k=a/2,q2=obratno('kvadrat','r',k);
 numeric('oge','В квадрат вписана окружность радиуса '+k+' см. Найди сторону квадрата.',q2.geom,q2.a.v,'a = 2r = '+a+' см.',true,false);
}
for(const [a,b] of PRYAM){
 const q=tr('pryamougolnik',[a,b]);
 numeric('R','Стороны прямоугольника '+a+' и '+b+' см. Найди R.',q.geom,q.R.v,'R = √(a² + b²) : 2 = '+zapis(q.R)+' см.',false,true);
}
for(const a of [3,5,7,9,11,13]){
 const q=tr('pravilnyy',[6,a]);
 numeric('oge','Сторона правильного шестиугольника '+a+' см. Найди R.',q.geom,q.R.v,'R = a = '+a+' см.',false,true);
}
const base=tr('treug',[5,5,6]),right=tr('pryam',[6,8]),obtuse=tr('treug',[4,5,8]),square=tr('kvadrat',[7]),eq=tr('ravn',[6]);
add('centr','Как найти центр вписанной окружности треугольника?',base.geom,'Пересечь биссектрисы',['Пересечь медианы','Пересечь высоты'],'Центр равноудалён от сторон.',true,false);
add('centr','Как найти центр описанной окружности треугольника?',base.geom,'Пересечь серединные перпендикуляры',['Пересечь биссектрисы','Пересечь медианы'],'Центр равноудалён от вершин.',false,true);
add('centr','Где центр описанной окружности прямоугольного треугольника?',right.geom,'На середине гипотенузы',['На вершине прямого угла','На середине катета'],'Гипотенуза – диаметр.',false,true);
add('centr','Где центр описанной окружности тупоугольного треугольника?',obtuse.geom,'Вне треугольника',['Внутри треугольника','На середине стороны'],'У тупоугольного треугольника центр описанной окружности находится снаружи.',false,true);
add('centr','Где центр вписанной окружности тупоугольного треугольника?',obtuse.geom,'Внутри треугольника',['Вне треугольника','В вершине'],'Биссектрисы пересекаются внутри.',true,false);
add('centr','Что верно о центрах окружностей квадрата?',square.geom,'Они совпадают',['Они на разных сторонах','Один снаружи'],'Оба центра лежат на пересечении диагоналей.');
add('centr','Что верно о центрах окружностей равностороннего треугольника?',eq.geom,'Они совпадают',['Они всегда разные','Один на стороне'],'Биссектрисы и серединные перпендикуляры совпадают.');
add('centr','Где лежит радиус к точке касания со стороной?',base.geom,'Перпендикулярно стороне',['Вдоль стороны','Под углом 45°'],'Радиус к точке касания перпендикулярен касательной.',true,false);
add('centr','Что лежит на описанной окружности треугольника?',base.geom,'Все вершины',['Все середины сторон','Только одна вершина'],'Описанная окружность проходит через все вершины.',false,true);
add('centr','Где располагаются точки касания вписанной окружности квадрата?',square.geom,'На серединах сторон',['В вершинах','В центре квадрата'],'Центр квадрата равноудалён от сторон, радиус перпендикулярен стороне.',true,false);
for(const [a,b,c,d,S] of CHE){
 const q=tr('chetyre',[a,b,c,d,S]);
 add('che','Стороны выпуклого четырёхугольника по порядку: '+[a,b,c,d].join(', ')+' см. Можно вписать окружность?',q.geom,q.r?'Да':'Нет',[q.r?'Нет':'Да'],'Сравним a + c = '+(a+c)+' и b + d = '+(b+d)+'.',false,false);
 if(q.r)numeric('oge','В четырёхугольник со сторонами '+[a,b,c,d].join(', ')+' см вписана окружность. Площадь '+S+' см². Найди r.',q.geom,q.r.v,'r = S : p = '+zapis(q.r)+' см.',true,false);
}
const cyclic=(a)=>{
 // Четыре вершины на одной окружности. Противоположный данному угол 180° − a.
 const b=(360-2*a)/3,d=360-2*a-b,c=2*a*.44;
 const U=[0,b,b+c,b+2*a],R=5,P=U.map(t=>[R*Math.cos(t*Math.PI/180),R*Math.sin(t*Math.PI/180)]);
 return {P,I:null,O:[0,0],r:null,R};
};
for(const a of [55,65,72,78,95,105,115,125,135,145]){
 const n=180-a,g=cyclic(a);
 numeric('che','Угол вписанного четырёхугольника '+a+'°. Найди противоположный угол.',g,n,'180° − '+a+'° = '+n+'°.',false,true);
}
for(const [a,b,c,d,S] of CHE.filter((x,i)=>i<3||i===5||i===7)){
 const q=tr('chetyre',[a,b,c,d,S]);
 numeric('oge','В четырёхугольник вписана окружность. Три стороны по порядку '+a+', '+b+', '+c+' см. Найди четвёртую.',q.geom,d,'d = a + c − b = '+d+' см.',false,false);
}
export const ZADANIYA=Q;
const mix=(a,r)=>{const x=a.slice();for(let l=x.length-1;l>0;l--){const j=Math.floor(r()*(l+1));[x[l],x[j]]=[x[j],x[l]];}return x;};
export function vzyat(mode='vse',n=10,r=Math.random){
 const a=mix(Q.filter(q=>mode==='vse'||q.mode===mode),r).slice(0,n).map(q=>({...q,v:mix(q.options,r).map(t=>({t,verno:t===q.right,h:'Вспомни нужную формулу или свойство окружности.'}))}));
 if(a.length>1&&a.every(q=>q.v[0].verno)){const q=a[Math.floor(r()*a.length)];q.v.reverse();}
 return a;
}
export const risQ=q=>svgGeom(q.geom,{showI:q.showI,showO:q.showO,height:175});
