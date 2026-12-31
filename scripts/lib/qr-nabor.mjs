import {encodeQR} from '../../site/js/engine/qr.js';
import {T,levo,liniya,pole,zagolovok,abzac,listy,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
const q=encodeQR('MIR','M'),m=q.matrix;
const blocks=(mat,x,y,k)=>mat.flatMap((row,j)=>row.flatMap((b,i)=>b?[pole(x+i*k,y+j*k,k+.04,k+.04,'#222')]:[]));
function info(){
 const x=63,y=47,k=4;
 const out=[...zagolovok('Как устроен QR-код','Рассмотри клетки и узоры'),pole(x-4*k,y-4*k,29*k,29*k,'#fff',0.25),...blocks(m,x,y,k)];
 
 out.push(T('Три больших квадрата',105,158,5.6,{c:OTV}),T('Они помогают камере найти края кода и его поворот.',105,166,5,{c:'#333'}),
 T('Светлые и тёмные клетки',105,183,5.6,{c:OTV}),T('В клетках записаны данные и сведения для их восстановления.',105,191,5,{c:'#333'}),
 T('Белое поле вокруг',105,213,5.6,{c:OTV}),T('Оставь вокруг кода четыре пустые клетки. Не закрашивай их.',105,221,5,{c:'#333'}),
 T('Проверь код',105,245,5.6,{c:OTV}),T('Наведи камеру телефона на код. Прочитай слово на экране.',105,253,5,{c:'#333'}),
 T('Запиши слово: __________________________',105,274,5.5));return out;
}
function wifi(){
 const out=[...zagolovok('Wi-Fi для гостей','Табличка с местом для QR-кода'),pole(15,38,180,240,'#fff',.7),
 T('Подключайтесь к нашей сети',105,61,7),
 T('Название сети',105,80,5.5),liniya(30,91,180,91,.45),pole(36,104,138,138,'#fff',.5),
 T('Вставьте или приклейте сюда QR-код',105,170,5),
 T('Откройте камеру и наведите на код',105,260,5),T('Проверьте, что код читается',105,272,5)];
 return out;
}
function ranges(row){
 const out=[];for(let x=0;x<row.length;x++)if(row[x]){let end=x;while(end+1<row.length&&row[end+1])end++;out.push(end===x?String(x+1):(x+1)+'–'+(end+1));x=end;}return out.join(', ');
}
function paint(answer){
 const x=50.4,y=60,k=5.2;
 const out=[...zagolovok(answer?'Раскрась QR-код: ответ':'Раскрась QR-код','Закрась клетки по номерам в каждой строке.'),pole(x-4*k,y-4*k,29*k,29*k,'#fff',.2)];
 if(answer)out.push(...blocks(m,x,y,k));
 else{
  for(let i=0;i<=21;i++){out.push(liniya(x+i*k,y,x+i*k,y+21*k,.22,'#8a8a8a'),liniya(x,y+i*k,x+21*k,y+i*k,.22,'#8a8a8a'));}
  for(let i=0;i<21;i++){out.push(T(i+1,x+(i+.5)*k,y-4*k-(i>8&&i%2?5.2:1.8),3.3),T(i+1,x-4*k-4,y+(i+.5)*k+1.2,3.5));}
 }
 if(answer){out.push(T('Код содержит слово MIR.',105,203,6,{c:OTV}),...abzac('Проверь, что у тебя такие же тёмные клетки. Покажи код камере телефона.',15,214,180,5.5).chasti,T('Не закрашивай белое поле вокруг.',105,240,5.5),T('MIR – слово «мир» латинскими буквами.',105,256,6),T('Слово можно прочитать без интернета.',105,278,4.8));return out;}
 out.push(levo('Номера тёмных клеток (слева направо):',15,199,4.7,{zhirno:true}));
 m.forEach((r,i)=>{const half=i<11?0:1,j=i<11?i:i-11;out.push(levo((i+1)+': '+ranges(r),half?108:15,206+j*6.2,4.3));});
 out.push(levo('Покажи код камере. Слово: __________________',15,278,5));return out;
}
const list=[
 {id:'pamyatka',n:'Как устроен QR-код: памятка',t:'Три квадрата и клетки QR-кода',alt:'схема кода, четыре пояснения и строка для слова',listy:listy(info)},
 {id:'wifi',n:'Табличка Wi-Fi для гостей',t:'Гостевая сеть: рамка для кода',alt:'белая рамка с местом для QR-кода и названием сети',listy:listy(wifi)},
 {id:'raskras',n:'Раскрась QR-код по клеткам',t:'Сетка QR-кода с номерами клеток',alt:'матрица 21 на 21, список клеток и лист ответов',listy:dva(paint)}
];
export const NABORY={qr:nabor('generator-qr-koda',list,[0,1,2,'#4c7195'],['QR-код','ссылка, текст, Wi-Fi',m.flatMap((r,y)=>r.flatMap((b,x)=>b?[`<rect x="${28+x*3}" y="${12+y*3}" width="3" height="3" fill="#222"/>`]:[])).join('')])};
