import {nabor} from './shkola-listy.mjs';
import {T,levo,liniya,pole,listy,abzac,OTV} from './chasti-lista.mjs';
import {shirina} from '../../site/js/engine/shirina.js';
import {REGIONS,RUSSIA,NAMES,fmt,tasks} from '../../site/js/engine/pmin.js';
const sorted=REGIONS.slice().sort((a,b)=>a[0].localeCompare(b[0],'ru'));
const title=(t,sub)=>[T(t,105,18,6.5,{zhirno:true}),T(sub,105,26,4.3)];
function table(page){
 const start=page*30,rows=sorted.slice(start,start+30),x=12,w=[72,28.5,28.5,28.5,28.5],top=32,header=10,height=7.65;
 const out=[...title('Прожиточный минимум: 2027 год','Рубли в месяц, в целом по региону. Лист '+(page+1)+' из 3.')];
 const heads=['Регион','На душу','Трудосп.','Пенс.','Дети'];
 out.push(pole(x,top,186,header,'#fff0bc',0));
 let xx=x;
 for(let j=0;j<5;j++){out.push(T(heads[j],xx+w[j]/2,top+6.8,4.3,{zhirno:true}));xx+=w[j];}
 rows.forEach((r,i)=>{
  const y=top+header+i*height;
  if(i%2===1)out.push(pole(x,y,186,height,'#f5f4ed',0));
  const name=r[0],s=4.3;
  if(shirina(name,s)*1.08>68)throw Error('Длинное название: '+name);
  out.push(levo(name,x+2,y+5.2,s));
  r[2].forEach((v,j)=>out.push(T(fmt(v),x+w[0]+w[1]*(j+0.5),y+5.2,4.5)));
 });
 const bot=top+header+height*rows.length;
 let a=x;for(const v of [...w,0]){out.push(liniya(a,top,a,bot,0.24));a+=v;}
 out.push(liniya(x,top,198,top,0.3));for(let i=0;i<=rows.length;i++)out.push(liniya(x,top+header+height*i,198,top+header+height*i,0.25));
 
 return out;
}
function memo(){
 const out=title('Четыре числа 2027 года','Федеральные показатели, в рублях в месяц.');
 const expl=['Для сравнения дохода семьи с порогом нуждаемости.','Для расчёта некоторых выплат и защиты доходов.','Для сравнения с материальным обеспечением пенсионера.','Для определения размера ряда детских выплат.'];
 NAMES.forEach((n,i)=>{
  const y=35+49*i;
  out.push(pole(12,y,186,40,'#fff5d5',0.35),levo(n,18,y+8,5.4,{zhirno:true}),levo(fmt(RUSSIA[1][i])+' руб.',18,y+21,7.6,{zhirno:true,c:OTV}));
  out.push(...abzac(expl[i],18,y+31,150,4.5).chasti);
 });
 out.push(...abzac('Федеральный закон от 30.11.2026 № 358-ФЗ, часть 4 статьи 8. Для выплат проверьте суммы своего региона и условия назначения.',12,242,158,4.5).chasti);
 out.push(levo('В 2026 году минимум на душу населения: 18 939 руб.',12,268,4.6));
 return out;
}
function blank(){
 const out=title('Доход на человека в семье','Бланк для расчёта за 12 месяцев.');
 const labels=['Регион и местность','Год расчёта','Количество взрослых (без пенсионеров)','Количество пенсионеров','Количество детей','Всего членов семьи','Доходы за 12 месяцев, руб.','Доходы за один месяц, руб.','Доход на человека в месяц, руб.','Один прожиточный минимум, руб.','Два прожиточных минимума, руб.'];
 labels.forEach((t,i)=>{const y=38+i*19;out.push(levo(t,12,y,4.7),liniya(12,y+8,198,y+8,0.28,'#888'));});
 out.push(...abzac('Сравните доход на человека с одним и двумя минимумами. Это не решение о назначении выплаты.',12,254,158,4.5).chasti,liniya(12,276,198,276,0.25,'#888'));
 return out;
}
function exercises(answer){
 const out=title(answer?'Финансовая грамотность: ответы':'Финансовая грамотность','Шесть задач на доходы и прожиточный минимум.');
 tasks.forEach(([q,a,s],i)=>{
  const y=38+i*39.5;
  const t=abzac((i+1)+'. '+q,12,y,158,4.5);
  out.push(...t.chasti);
  if(answer){out.push(...abzac(s,18,t.niz+4,158,4.5,{c:OTV,zhirno:true}).chasti);}
  else{out.push(liniya(18,t.niz+4,198,t.niz+4,0.25,'#999'),liniya(18,t.niz+13,198,t.niz+13,0.25,'#999'));}
 });
 return out;
}
export const NABORY={pmin:nabor('prozhitochnyy-minimum-2027',[
 {id:'tablica',n:'Прожиточный минимум по 89 регионам на 2027 год',alt:'Четыре значения по каждому региону на трёх листах',t:'Таблица регионов, 3 листа',listy:listy(()=>table(0),()=>table(1),()=>table(2))},
 {id:'pamyatka',n:'Четыре числа: прожиточный минимум 2027',alt:'Федеральные суммы и назначение четырёх показателей',t:'Четыре числа 2027 года',listy:listy(memo)},
 {id:'dohod',n:'Бланк расчёта дохода семьи',alt:'Поля для семейного дохода за год и сравнения с минимумом',t:'Расчёт дохода семьи',listy:listy(blank)},
 {id:'zadachi',n:'Финансовая грамотность: прожиточный минимум',alt:'Шесть задач на семейный доход, разницу и доли с ответами',t:'6 задач с ответами',listy:listy(()=>exercises(false),()=>exercises(true))}
],[0,1,2,'#276f8f'],['Прожиточный минимум','2027 год','<rect x="18" y="28" width="84" height="43" rx="3" fill="#fff0bc"/><text x="60" y="47" font-size="12" text-anchor="middle">20 227</text><text x="60" y="62" font-size="8" text-anchor="middle">руб. в месяц</text>'])};
