import {T,levo,liniya,pole,listy,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
import {calendar,MES,calc,period,fmt} from '../../site/js/engine/otpusk.js';
const head=(t,s)=>[T(t,105,20,7.4),T(s,105,30,4.6,{c:'#444'})];
const sample=calc({start:'2027-07-01',days:14,rows:period('2027-07-01').map(()=>({salary:'60000',bonus:'0',excluded:0}))});
const memo=()=>{const p=head('Отпускные: памятка','Расчёт по календарным дням');
 const data=[['Полный расчётный период','12 месяцев · 29,3 = 351,6 дня','Средний дневной = заработок : расчётные дни.'],['Неполный месяц','29,3 : дни месяца · учитываемые дни','Июнь: 29,3 : 30 · 15 = 14,65 дня.'],['Отпуск на 14 дней','720 000 : 351,6 · 14 ≈ '+fmt(sample.gross)+' руб.','Премии за работу учти, прошлые отпускные – нет.'],['Праздники и срок выплаты','Праздники не входят в дни отпуска.','Между выплатой и отпуском – три полных дня.']];
 data.forEach(([h,f,s],i)=>{const y=47+i*60;p.push(levo(h,14,y,5.8,{c:OTV,zhirno:true}),pole(12,y+7,186,15,'#fff3c9'),T(f,105,y+17,5.1),levo(s,14,y+36,4.8));});return p;};
const blank=()=>{const p=head('Бланк расчёта отпускных','Впиши учитываемый заработок по месяцам');const x=[12,48,94,130,165,198],y=40,h=15;
 p.push(pole(12,y,186,h,'#fff3c9'));['Месяц','Заработок','Премия','Искл. дни','Расч. дни'].forEach((s,j)=>p.push(T(s,(x[j]+x[j+1])/2,y+10,4.4)));
 for(let i=0;i<=13;i++)p.push(liniya(12,y+i*h,198,y+i*h));for(const a of x)p.push(liniya(a,y,a,y+13*h));
 p.push(levo('Средний дневной:',14,248,4.8),liniya(72,250,197,250),levo('Начислено:',14,262,4.8),liniya(72,264,197,264),levo('На руки:',14,276,4.8),liniya(72,278,197,278));return p;};
const graph=()=>{const p=head('График отпусков на год','Отметь даты начала и окончания');const x=[12,48,92,136,167,198],y=40,h=18;
 p.push(pole(12,y,186,h,'#fff3c9'));['Имя','Начало','Конец','Дней','Год'].forEach((s,j)=>p.push(T(s,(x[j]+x[j+1])/2,y+11,4.8)));for(let i=0;i<=13;i++)p.push(liniya(12,y+i*h,198,y+i*h));x.forEach(a=>p.push(liniya(a,y,a,y+13*h)));p.push(T('Проверь количество дней отпуска.',105,282,4.5));return p;};
const cal=part=>()=>{const p=head('Календарь отпусков 2027: '+part+' из 2','Красные числа – нерабочие праздничные дни');
 for(let i=0;i<6;i++){const m=(part-1)*6+i+1,x=13+(i%2)*94,y=43+Math.floor(i/2)*78,days=calendar(2027,m),offset=days[0].weekday;
 p.push(T(MES[m-1],x+43.5,y,5.5,{zhirno:true}));['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].forEach((s,j)=>p.push(T(s,x+6.2+j*12.4,y+8,4.5)));
 days.forEach(d=>{const j=offset+d.day-1,xx=x+6.2+(j%7)*12.4,yy=y+16+Math.floor(j/7)*8;if(!d.work&&!d.holiday)p.push(pole(xx-5,yy-5.5,10,7,'#ececec'));p.push(T(d.day,xx,yy,4.8,d.holiday?{c:OTV,zhirno:true}:{}));});
 p.push(levo('Отпуск:',x,y+66,4.6),liniya(x+24,y+67,x+86,y+67,.3,'#777'));
 }
 p.push(T('Серый фон – выходной. 20 февраля – рабочая суббота.',105,280,4.5));return p;};
export const PARTS=[memo(),blank(),graph(),cal(1)(),cal(2)()];
export const LISTY=[
{id:'pamyatka',n:'Памятка расчёта отпускных',alt:'Формулы полных и неполных месяцев, отпуск и праздники',t:'Памятка по отпускным',listy:listy(memo)},
{id:'blank',n:'Бланк расчёта отпускных по месяцам',alt:'Двенадцать строк заработка и поля для итога',t:'Бланк расчёта',listy:listy(blank)},
{id:'grafik',n:'График отпусков на год для семьи и отдела',alt:'Пустая таблица из двенадцати строк дат',t:'График отпусков',listy:listy(graph)},
{id:'kalendar',n:'Календарь отпусков 2027 с праздничными днями',alt:'Два листа с календарными сетками 2027 и строками отпуска',t:'Календарь 2027, 2 листа',listy:listy(cal(1),cal(2))}];
export const NABORY={otpusk:nabor('kalkulyator-otpusknyh',LISTY,[0,1,3,'#b30062'],['Отпускные','расчёт и график',text('29,3',60,40,11)])};
