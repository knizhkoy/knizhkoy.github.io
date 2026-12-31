import {kalendar,MESYACY,NED,DNY,VOZRAST,ZNAKI,znak} from './kalprir.js';
import {shirina} from './shirina.js';
const W=210,H=297,BLUE='#e4edf6',YELLOW='#fff3c9',GREY='#eeeeee',C='#333333';
const T=(t,x,y,size=5,o={})=>({t:String(t),x,y,size,...o});
const L=(t,x,y,size=5,o={})=>T(t,x,y,size,{sleva:true,...o});
const line=(x1,y1,x2,y2,lw=.25,stroke='#777777')=>({d:`M${x1} ${y1}L${x2} ${y2}`,m:[0,0,1],stroke,lw});
const box=(x,y,w,h,fill=null,lw=.35)=>({d:`M${x} ${y}h${w}v${h}h${-w}Z`,m:[0,0,1],stroke:C,lw,...(fill?{fill}:{})});
const title=(a,b)=>[T(a,105,18,a.length>36?7:8),T(b,105,27,4.6)];
const footer=t=>T(t,105,284,4.4,{c:'#555555'});
const dash=(x,y,w)=>({d:Array.from({length:Math.ceil(w/5)},(_,i)=>`M${x+5*i} ${y}h${Math.min(3,w-5*i)}`).join(''),m:[0,0,1],stroke:'#777777',lw:.3});
export function mesyacList(year=2027,month=1,age='sad'){
 const k=kalendar(year,month);if(!VOZRAST.some(([v])=>v===age))throw Error('Выберите возраст.');
 const sad=age==='sad',out=title(k.nazvanie+' '+k.year+' – календарь природы',sad?'Каждый день нарисуй или приклей значок погоды.':'Записывай погоду в одно и то же время суток.');
 const start=39,end=275,w=186/7,h=(end-start)/k.weeks;
 DNY.forEach((d,i)=>{out.push(box(12+i*w,32,w,7,YELLOW),T(d,12+(i+.5)*w,37.3,4.8));});
 for(let i=0;i<k.cells.length;i++){
  const q=k.cells[i],x=12+(i%7)*w,y=start+Math.floor(i/7)*h;
  out.push(box(x,y,w,h,q?null:GREY));
  if(!q)continue;
  out.push(L(q.day,x+2,y+7.4,7,{zhirno:true}));
  if(!sad){
   const rh=(h-9)/4;
   ['t, °C','В','О','Обл.'].forEach((s,j)=>{
    const yy=y+9+(j+.73)*rh;
    out.push(L(s,x+1.8,yy,4.4),line(x+12.3,yy+.5,x+w-1.5,yy+.5,.23,'#777777'));
   });
  }
 }
 out.push(footer(sad?'Если погода изменилась, добавь второй маленький значок.':'В – ветер; О – осадки; Обл. – облачность. Отметь словами или значком.'));
 return out;
}
function week(){
 const out=title('Наблюдения за неделю','Веди записи каждый день, сравни изменения.');
 out.push(L('Неделя с',12,36,4.8),line(34,37,85,37),L('по',90,36,4.8),line(100,37,154,37));
 const widths=[37,23,27,28,71],labels=['День','t, °C','Ветер','Осадки','Облака, заметки'],x=[12];
 for(const a of widths)x.push(x.at(-1)+a);
 labels.forEach((s,j)=>{out.push(box(x[j],42,widths[j],9,YELLOW),T(s,x[j]+widths[j]/2,48.5,4.6));});
 NED.forEach((d,i)=>{
  const y=51+i*31.5;
  widths.forEach((w,j)=>out.push(box(x[j],y,w,31.5)));
  out.push(T(d,x[0]+widths[0]/2,y+11,4.4),T('Дата:',x[0]+widths[0]/2,y+20,4.4),line(x[0]+4,y+27,x[1]-4,y+27));
  for(let j=1;j<5;j++){out.push(line(x[j]+3,y+19,x[j+1]-3,y+19));if(j===4)out.push(line(x[j]+3,y+28,x[j+1]-3,y+28));}
 });
 out.push(footer('В конце недели отметь самый тёплый и самый холодный день.'));
 return out;
}
function legend(cvet){
 const out=title(cvet?'Условные обозначения':'Условные обозначения: ч/б','Запомни значки. Выбери подходящий для погоды.');
 ZNAKI.forEach(([id,n,desc],i)=>{
  const x=12+(i%2)*96,y=34+Math.floor(i/2)*48.4;
  out.push(box(x,y,90,45.4,cvet?'#fffdf4':null),...znak(id,x+4,y+7,31,cvet),T(n,x+62,y+11,n.length>17?4.4:5.7));
  const words=desc.split(' '),rows=[''];
  for(const w of words){const s=(rows.at(-1)+' '+w).trim();if(rows.at(-1)&&shirina(s,4.6)>48)rows.push(w);else rows[rows.length-1]=s;}
  rows.forEach((s,j)=>out.push(T(s,x+62,y+23+j*6,4.6)));
 });
 out.push(footer('Значки можно сочетать: например, облака и ветер.'));
 return out;
}
function stickers(){
 const out=title('Значки погоды для вырезания','Вырежи по линиям. Приклей значок в клетку календаря.');
 const w=186/8,h=23.8;
 for(let i=0;i<ZNAKI.length;i++)for(let j=0;j<8;j++){
  const x=12+j*w,y=34+i*h;out.push(box(x,y,w,h,null,.23),...znak(ZNAKI[i][0],x+(w-20)/2,y+1.8,20,true));
 }
 out.push(footer('Если значков не хватит, распечатай этот лист ещё раз.'));
 return out;
}
function graph(){
 const out=title('Итоги месяца','Построй график температуры и ответь на вопросы.');
 out.push(L('Месяц:',12,36,4.8),line(30,37,94,37),L('Год:',105,36,4.8),line(118,37,150,37),
 L('Клетка вверх:',12,46,4.8),line(46,47,68,47),L('°C. Подпиши шкалу слева.',70,46,4.8));
 const X=39,Y=57,step=5,rows=25,cols=31,end=Y+rows*step;
 for(let i=0;i<=cols;i++)out.push(line(X+i*step,Y,X+i*step,end,i%5===0?.4:.19,i%5===0?'#777777':'#bbbbbb'));
 for(let j=0;j<=rows;j++)out.push(line(X,Y+j*step,X+cols*step,Y+j*step,j%5===0?.4:.19,j%5===0?'#777777':'#bbbbbb'));
 out.push(T('°C',18,54,4.8));
 for(let j=0;j<=rows;j+=5)out.push(line(12,Y+j*step+1,35,Y+j*step+1));
 for(let i=1;i<=cols;i+=2)out.push(T(i,X+(i-.5)*step,end+6,4.4));
 out.push(T('Число месяца',105,end+13,4.6));
 const qs=['Самый тёплый день','Самый холодный день','Сколько дней было с осадками?','Что изменилось в природе?'];
 qs.forEach((s,i)=>{const y=205+i*19;out.push(L(s,12,y,5),line(12,y+11,198,y+11));});
 out.push(footer('Отмечай температуру точкой. Соедини точки соседних дней.'));
 return out;
}
function seasons(){
 const out=title('Что изменилось в природе','Нарисуй или запиши свои наблюдения в каждом сезоне.');
 ['Зима','Весна','Лето','Осень'].forEach((n,i)=>{
  const x=12+i%2*96,y=34+Math.floor(i/2)*120;
  out.push(box(x,y,90,115),T(n,x+45,y+9,7),
   L('Погода:',x+4,y+20,4.8),line(x+24,y+21,x+86,y+21),
   L('Растения:',x+4,y+31,4.8),line(x+29,y+32,x+86,y+32),
   L('Животные:',x+4,y+42,4.8),line(x+32,y+43,x+86,y+43),
   T('Мой рисунок',x+45,y+53,4.4),box(x+5,y+57,80,51,null,.25));
 });
 out.push(footer('Сравни рисунки: что осталось таким же, что изменилось?'));
 return out;
}
function tree(){
 const out=title('Дневник наблюдений за деревом','Выбери одно дерево и наблюдай за ним весь год.');
 out.push(L('Дерево:',12,36,4.8),line(33,37,79,37),L('Место:',83,36,4.8),line(103,37,145,37),L('Год:',150,36,4.8),line(164,37,198,37));
 MESYACY.forEach((m,i)=>{
  const x=12+i%3*62,y=42+Math.floor(i/3)*58;
  out.push(box(x,y,60,56),T(m,x+30,y+7,5.8),box(x+4,y+10,52,28,null,.23),
   L('Дата:',x+3,y+44,4.4),line(x+17,y+45,x+56,y+45),line(x+4,y+54,x+56,y+54));
 });
 out.push(footer('Рисуй ветку, почки, листья, цветки или плоды. Не срывай их.'));
 return out;
}
export const LIST_IDS=['sad','school','nedelya','znaki','znaki-chb','vyrezat','itogi','sezony','derevo'];
export function listyKalprir(id,year=2027,month=1){
 switch(id){
 case 'sad':case 'school':return [mesyacList(year,month,id)];
 case 'nedelya':return [week()];
 case 'znaki':return [legend(true)];
 case 'znaki-chb':return [legend(false)];
 case 'vyrezat':return [stickers()];
 case 'itogi':return [graph()];
 case 'sezony':return [seasons()];
 case 'derevo':return [tree()];
 default:throw Error('Неизвестный лист.');
 }
}
export function proveritRazmery(parts){
 return parts.flatMap(q=>{
  if(!q.t)return [];
  const w=shirina(q.t,q.size,!q.sleva||q.zhirno),l=q.sleva?q.x:q.x-w/2,r=l+w;
  return l<11.99||r>198.01||q.y>285||q.y-q.size<9||q.size<4.4?[{t:q.t,l,r,y:q.y,size:q.size}]:[];
 });
}
