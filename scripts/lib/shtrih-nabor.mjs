import {encode,checkDigit,posBars} from '../../site/js/engine/shtrih.js';
import {T,levo,liniya,pole,zagolovok,abzac,listy,OTV} from './chasti-lista.mjs';
import {dva,nabor} from './shkola-listy.mjs';
const data='460123456789',q=encode('ean13',data);
const bars=(code,x,y,k,h)=>posBars(code).map(b=>pole(x+b.x*k,y,b.n*k,h+(b.guard?5*k:0),'#222'));
function memo(){
 const k=1.4,x=105-q.total*k/2,y=46,h=35;
 const out=[...zagolovok('Как устроен EAN-13','Рассмотри полосы и цифры'),...bars(q,x,y,k,h),
 T('4',x+q.quiet[0]*k/2,y+h+7.8,5),T(q.value.slice(1,7),x+(q.quiet[0]+24)*k,y+h+7.8,5),T(q.value.slice(7),x+(q.quiet[0]+71)*k,y+h+7.8,5),
 T('Белые поля вокруг полос',105,109,5.6,{c:OTV}),...abzac('Слева оставляют 11 узких полос, справа – 7. Не обрезай пустые края.',15,120,180,5).chasti,
 T('Первые цифры',105,145,5.6,{c:OTV}),...abzac('Они связаны с организацией, выдавшей номер. Они не говорят, где сделали товар.',15,157,180,5).chasti,
 T('Номер предприятия и товара',105,184,5.6,{c:OTV}),...abzac('Эти части номера бывают разной длины. Их используют для учёта товаров.',15,196,180,5).chasti,
 T('Контрольная цифра',105,220,5.6,{c:OTV}),...abzac('Последняя цифра помогает проверить номер. Под полосами 13 цифр.',15,232,180,5).chasti,
 T('В нашем коде последняя цифра – '+checkDigit(data)+'.',105,255,5.4),
 levo('Запиши последние четыре цифры: __________',15,278,5.4)];
 return out;
}
const nums=['460123456789','123456789012','900000012345','210034567890','800123000456','123400567891','590777000111','701020304050','300456780123','411222333444'];
function checks(ans){
 const out=[...zagolovok(ans?'Контрольная цифра: ответы':'Найди контрольную цифру',ans?'Сверь свои ответы.':'У каждого номера не хватает последней цифры. Дополни его.'),
 ...abzac('Сложи цифры на нечётных местах. Прибавь утроенную сумму цифр на чётных местах. Найди, сколько не хватает до десятка.',15,39,180,4.8).chasti,
 levo('Если сумма кратна 10, последняя цифра – 0.',15,65,4.8)];
 nums.forEach((s,i)=>{let y=80+i*21.5;out.push(levo((i+1)+') '+s,15,y,6.2));if(ans){const odd=[...s].reduce((z,c,j)=>z+(j%2?0:Number(c)),0),even=[...s].reduce((z,c,j)=>z+(j%2?Number(c):0),0);out.push(T(checkDigit(s),90,y,6.2,{c:OTV}),levo(odd+' + 3 · '+even+' = '+(odd+3*even)+'; цифра '+checkDigit(s),99,y,4.7,{c:OTV}));}else{out.push(liniya(94,y+1,117,y+1,.4),liniya(15,y+8,195,y+8,.2,'#888'));}});
 return out;
}
function grid(){
 const out=[...zagolovok('Сетка этикеток 3 × 8','Нарисуй или приклей свои коды. Разрежь по линиям.')];
 const x=12,y=34,w=62,h=30;
 for(let i=0;i<=3;i++)out.push(liniya(x+i*w,y,x+i*w,y+8*h,.25,'#777'));
 for(let i=0;i<=8;i++)out.push(liniya(x,y+i*h,x+3*w,y+i*h,.25,'#777'));
 return [...out,T('24 этикетки · 62 × 30 мм',105,282,4.6)];
}
const list=[
{id:'pamyatka',n:'Как устроен штрихкод EAN-13',alt:'полосы, цифры, пояснения к структуре номера',t:'Памятка: EAN-13',listy:listy(memo)},
{id:'kontrol',n:'Найди контрольную цифру штрихкода',alt:'десять номеров без последней цифры, ответы отдельно',t:'10 задач на контрольную цифру',listy:dva(checks)},
{id:'setka',n:'Пустая сетка этикеток 3 на 8',alt:'24 прямоугольника с линиями разреза',t:'Сетка этикеток 3 × 8',listy:listy(grid)}
];
export const NABORY={shtrih:nabor('generator-shtrih-kodov',list,[0,1,2,'#4075a6'],['Штрихкоды','цифры и полосы',q.pattern.split('').map((b,i)=>b==='1'?'<rect x="'+(15+i*.95)+'" y="26" width=".95" height="38" fill="#222"/>':'').join('')])};
