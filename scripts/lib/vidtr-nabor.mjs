import { poStorona, poUglam, vpisat, otmetki, schetTreugolnikov } from '../../site/js/engine/vidtr.js';
import { OPREDELI,RASKRASKA,NACHERTI,UGLY,GOLOVOLOMKI } from '../../site/js/engine/vidtr-slova.js';
import { levo,liniya,listy,OTV,pole,T,zagolovok } from './chasti-lista.mjs';
import { dva,nabor } from './shkola-listy.mjs';
import { text } from './listy.mjs';

const R=(a,b,c)=>poStorona(a,b,c);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const put=(d,o)=>({d,m:[0,0,1],...o});
const path=q=>q.map(p=>p.map(n=>n.toFixed(4)).join(' ')).join('L');
const SER='#777', yellow='#ffe27a', blue='#cfe3ff', green='#d9f2dd';
const CV={остроугольный:yellow,прямоугольный:blue,тупоугольный:green};
function figura(r,x,y,w,h,fill='none',scale=null,pad=4) {
  const Q=vpisat(r.P,x,y,w,h,pad,scale);
  return [put('M'+path(Q)+'Z',{fill,stroke:'#222',lw:0.65}),
    ...otmetki(Q,r,5).map(([a,b])=>liniya(...a,...b,0.45))];
}
const title=(s,p)=>[...zagolovok(s),T(p,105,27,4.3,{c:'#444'})];
const ost=R(4,5,6), pr=R(3,4,5), tup=R(3,4,6), ravn=R(4,4,4), bed=R(5,5,6), razn=R(5,7,8);
function plakat() {
  const data=[[ost,'Остроугольный','Все углы меньше 90°.'],[ravn,'Равносторонний','Три равные стороны.'],
    [pr,'Прямоугольный','Один угол равен 90°.'],[bed,'Равнобедренный','Две равные стороны.'],
    [tup,'Тупоугольный','Один угол больше 90°.'],[razn,'Разносторонний','Стороны разной длины.']];
  const out=title('Виды треугольников','Геометрия: по углам и по сторонам');
  out.push(T('По углам',57,42,6.2,{c:OTV}),T('По сторонам',153,42,6.2,{c:OTV}));
  data.forEach(([r,n,p],i)=>{
    const x=12+(i%2)*96,y=47+Math.floor(i/2)*69;
    out.push(pole(x,y,90,65,'#fffdf3',.25),...figura(r,x+5,y+2,80,42,i%2?blue:yellow),
      T(n,x+45,y+51,5.1),T(p,x+45,y+59,4.3));
  });
  out.push(T('Сумма углов любого треугольника – 180°.',105,270,5.1),
    T('Периметр – сумма длин всех сторон.',105,279,4.5));
  return out;
}
function opredeli(o) {
  const out=title(o?'Определи вид: ответы':'Определи вид треугольника',o?'Ответы обозначены цветом.':'Подпиши вид по углам и по сторонам.');
  OPREDELI.forEach((xs,i)=>{
    const r=R(...xs),x=12+(i%2)*96,y=36+Math.floor(i/2)*62.5;
    out.push(levo(i+1+'.',x,y+5,5),...figura(r,x+9,y,73,41));
    if(o)out.push(levo('По углам: '+r.vidUgly,x+2,y+48,4.3,{c:OTV}),levo('По сторонам: '+r.vidStorony,x+2,y+56,4.3,{c:OTV}));
    else out.push(levo('По углам:',x+2,y+48,4.3),liniya(x+31,y+49,x+88,y+49,.25,SER),levo('По сторонам:',x+2,y+56,4.3),liniya(x+36,y+57,x+88,y+57,.25,SER));
  });
  return out;
}
function raskraska(o) {
  const out=title(o?'Раскраска: ответы':'Раскрась по видам',o?'Цвет показывает вид по углам.':'Остроугольные – жёлтые; прямоугольные – голубые; тупоугольные – зелёные.');
  RASKRASKA.forEach((xs,i)=>{
    const r=R(...xs),x=12+(i%3)*63,y=36+Math.floor(i/3)*57;
    out.push(...figura(r,x+2,y,57,44,o?CV[r.vidUgly]:'none',null,2),T(i+1,x+30,y+51,5,o?{c:OTV}:{}));
  });
  out.push(T(o?'Жёлтые – 2, 5, 7, 10; голубые – 3, 4, 9, 11; зелёные – 1, 6, 8, 12.':'Проверь: один прямой угол отмечен квадратиком.',105,271,4.4,{c:o?OTV:'#222'}));
  return out;
}
function nacherti(o) {
  const out=title(o?'Начерти: ответы':'Начерти треугольники',o?'Чертежи в масштабе 1 : 1.':'Используй линейку и циркуль. Размеры указаны в сантиметрах.');
  NACHERTI.forEach((xs,i)=>{
    const r=R(...xs),x=12+(i%2)*96,y=36+Math.floor(i/2)*122;
    out.push(pole(x,y,90,112,'none',.25),T(i+1+'. Стороны: '+r.storony.join('; ')+' см',x+45,y+9,4.5));
    // Область построения – 86 на 78 мм. На ответах 1 см = 10 мм.
    if(o)out.push(...figura(r,x+2,y+14,86,78,'#fff3c9',10),T(r.vidStorony,x+45,y+101,4.6,{c:OTV}));
    else out.push(liniya(x+8,y+100,x+82,y+100,.25,SER));
    out.push(T(o?r.vidUgly:'Подпиши вид по углам.',x+45,y+108,4.3,o?{c:OTV}:{}));
  });
  out.push(T('Сравни длины сторон линейкой.',105,279,4.3));
  return out;
}
function ugly(o) {
  const out=title(o?'Найди третий угол: ответы':'Найди третий угол',o?'Вычисления указаны цветом.':'Из 180° вычти два известных угла.');
  UGLY.forEach((xs,i)=>{
    const y=41+i*24,r=poUglam(...xs);
    out.push(levo(i+1+'.   Угол A = '+xs[0]+'°; угол B = '+xs[1]+'°',12,y,4.8));
    if(o)out.push(levo('Угол C = 180° − '+xs[0]+'° − '+xs[1]+'° = '+r.tochU[2]+'°',25,y+10,4.6,{c:OTV}));
    else out.push(levo('Угол C =',25,y+10,4.6),liniya(52,y+11,196,y+11,.25,SER));
  });
  out.push(T('Сумма углов треугольника равна 180°.',105,279,4.5));
  return out;
}
function gol(o) {
  const out=title(o?'Сколько треугольников: ответы':'Сколько треугольников?',o?'Сосчитай все размеры, в том числе самые большие.':'Сосчитай все треугольники, маленькие и большие.');
  GOLOVOLOMKI.forEach((q,i)=>{
    const y=35+i*79.5,Q=vpisat(q.P,44,y,122,66,5),count=schetTreugolnikov(q).length;
    out.push(T(i+1+'.',30,y+8,5),...q.S.map(([a,b])=>liniya(...Q[a],...Q[b],.65)));
    if(o)out.push(T('Ответ: '+count,105,y+72,5.4,{c:OTV}));
    else out.push(levo('Ответ:',69,y+72,5),liniya(92,y+73,142,y+73,.25,SER));
  });
  return out;
}
export const NABORY={vidtr:nabor('vidy-treugolnikov',[
  {id:'vidy',n:'Виды треугольников: плакат',alt:'шесть геометрических фигур с названиями и свойствами',t:'Памятка по углам и сторонам',listy:listy(plakat)},
  {id:'opredeli',n:'Определи вид треугольника по рисунку',alt:'восемь фигур для классификации по двум признакам',t:'Определи вид по рисункам, с ответами',listy:dva(opredeli)},
  {id:'raskraska',n:'Раскрась треугольники по углам',alt:'двенадцать фигур для раскраски в три цвета',t:'Раскраска по видам, с ответами',listy:dva(raskraska)},
  {id:'nacherti',n:'Начерти треугольники по размерам',alt:'четыре задания с длинами сторон и чертежами ответов',t:'Построения линейкой и циркулем',listy:dva(nacherti)},
  {id:'ugly',n:'Найди третий угол треугольника',alt:'десять заданий на вычисление третьего угла',t:'Третий угол: вычисли, с ответами',listy:dva(ugly)},
  {id:'schet',n:'Посчитай треугольники на рисунке',alt:'три новые геометрические головоломки с отрезками',t:'Головоломки с треугольниками',listy:dva(gol)}
],[1,2,0,'#2a5db0'],['Виды треугольников','по углам и сторонам','<path d="M15 75L45 22L75 75Z" fill="#ffe27a" stroke="#222" stroke-width="1.5"/><path d="M62 75L102 32L110 75Z" fill="#cfe3ff" stroke="#222" stroke-width="1.5"/>'+text('180°',61,93,8,'b')])};
