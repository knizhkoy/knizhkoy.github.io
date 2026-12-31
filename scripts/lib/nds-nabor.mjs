import {T,levo,liniya,pole,abzac,listy,OTV} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {text} from './listy.mjs';
import {calc,summa} from '../../site/js/engine/nds.js';
const head=(title,sub)=>[T(title,105,20,7.4),T(sub,105,30,4.6,{c:'#444444'})];
const memo=()=>{const out=head('НДС: памятка','Начисли или выдели налог');const data=[
 ['Начисление НДС','НДС = сумма без НДС · ставка : 100','1 000 · 22 : 100 = 220 руб.','1 000 + 220 = 1 220 руб.'],
 ['Выделение НДС','НДС = сумма с НДС · ставка : (100 + ставка)','1 220 · 22 : 122 = 220 руб.','1 220 − 220 = 1 000 руб.'],
 ['Расчётные ставки','22/122;  20/120;  10/110;  7/107;  5/105','Выделяй налог из полной суммы.','При ставке 0 % НДС равен нулю.'],
 ['Проверка','Сумма без НДС + НДС = сумма с НДС','Округляй налог до копеек.','Сложи итоговые суммы по товарам.']
 ];data.forEach(([title,...arr],i)=>{const y=45+i*60;out.push(levo(title,14,y,6,{c:OTV,zhirno:true}),pole(12,y+6,186,15,'#fff3c9'),T(arr[0],105,y+16,5.1),...arr.slice(1).map((s,j)=>levo(s,16,y+32+j*9,5.1)));});return out;};
const sums=[100,200,300,500,1000,1500,2000,5000,10000,15000,20000,25000,50000,75000,100000];
const table=r=>()=>{const out=head('Таблица НДС '+r+' %','Начисление налога на сумму без НДС, рубли');const x=[12,76,136,198], y=40,h=15;
 out.push(pole(12,y,186,h,'#fff3c9'));const data=[['Без НДС','НДС','С НДС'],...sums.map(s=>{const q=calc(String(s),String(r));return [summa(q.net),summa(q.tax),summa(q.gross)];})];
 data.forEach((row,i)=>{if(i%2===0&&i>0)out.push(pole(12,y+i*h,186,h,'#f6f3e8'));row.forEach((s,j)=>out.push(T(s,(x[j]+x[j+1])/2,y+i*h+9.5,i?5.2:5.0,{...(j===1&&i?{c:OTV}:{})})));out.push(liniya(12,y+i*h,198,y+i*h));});out.push(liniya(12,280,198,280));x.forEach(a=>out.push(liniya(a,y,a,280)));return out;};
const blank=()=>{const out=head('Бланк расчёта НДС','Запиши товары и посчитай итог');const y=43,x=[12,52,83,111,138,168,198];
 out.push(pole(12,y,186,17,'#fff3c9'));
 ['Товар','Цена','Кол-во','Ставка','НДС','С НДС'].forEach((s,j)=>out.push(T(s,(x[j]+x[j+1])/2,54,4.6)));
 x.forEach(a=>out.push(liniya(a,y,a,220)));for(let i=0;i<=8;i++)out.push(liniya(12,60+20*i,198,60+20*i));out.push(liniya(12,y,198,y));
 for(const [i,s] of ['Всего без НДС','Всего НДС','Всего с НДС'].entries()){const yy=236+i*19;out.push(levo(s,14,yy,5.2),liniya(84,yy+2,196,yy+2,0.3,'#888'));}return out;};
export const PARTS=[memo(),table(22)(),table(10)(),blank()];
export const LISTY=[
{id:'pamyatka',n:'Памятка по начислению и выделению НДС',alt:'Формулы НДС с решением',t:'Памятка НДС А4',listy:listy(memo)},
{id:'tablica-22',n:'Таблица НДС 22 процента от 100 до 100000 рублей',alt:'Суммы без НДС, налог 22 %, итог',t:'Таблица 22 %',listy:listy(table(22))},
{id:'tablica-10',n:'Таблица НДС 10 процентов от 100 до 100000 рублей',alt:'Суммы без НДС, налог 10 %, итог',t:'Таблица 10 %',listy:listy(table(10))},
{id:'blank',n:'Бланк расчёта НДС по товарам',alt:'Пустая таблица для цены, ставки и итога',t:'Бланк для товаров',listy:listy(blank)}];
export const NABORY={nds:nabor('kalkulyator-nds',LISTY,[0,1,3,'#b30062'],['НДС','расчёт налога',text('22 %',60,40,11)])};
