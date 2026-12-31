import {nabor} from './shkola-listy.mjs';
import {listy,zagolovok,T,pole,levo,abzac,liniya,tablica} from './chasti-lista.mjs';
import {NAMES,TYPES} from '../../site/js/engine/pasy.js';
import {RULES} from '../../site/js/engine/pasy-rules.js';
import {layout} from '../../site/js/engine/pasy-vid.js';
const header=(t,p)=>zagolovok(t,p).map(v=>v.size===4?{...v,size:4.4}:v);
const short=s=>s.replace(/Разложите/g,'Разложи').replace(/Переносите/g,'Переноси').replace(/Кладите/g,'Клади').replace(/Открывайте/g,'Открывай').replace(/Соберите/g,'Собери').replace(/Возьмите/g,'Возьми').replace(/Выложите/g,'Выложи').replace(/держите/g,'держи').replace(/Откройте/g,'Открой').replace(/Положите/g,'Положи').replace(/повторите/g,'повтори').replace(/выньте/g,'вынь').replace(/продолжайте/g,'продолжай').replace(/Берите/g,'Бери').replace(/положите/g,'положи').replace(/Доведите/g,'Доведи').replace(/оставьте/g,'оставь').replace(/раздайте/g,'раздай').replace(/ставьте/g,'ставь').replace(/Выберите/g,'Выбери').replace(/Сдвигайте/g,'Сдвигай').replace(/можно перенести/g,'можно перенести');
function ruleBlock(t,y){const out=[levo(NAMES[t],12,y,6,{zhirno:true,c:'#245b42'})],text=RULES[t].map((s,i)=>(i+1)+'. '+short(s)),heights=text.map(s=>abzac(s,12,0,170,4.6,{shag:6.6}).niz),gap=(104-heights.reduce((a,b)=>a+b,0))/4;let q=y+11;text.forEach((s,i)=>{const a=abzac(s,12,q,170,4.6,{shag:6.6});out.push(...a.chasti);q=a.niz+(i<4?gap:0);});return out;}
const memo=(t,u)=>()=>[...header('Правила пасьянсов',''),...ruleBlock(t,34),liniya(12,151,198,151,.4,'#879e8e'),...ruleBlock(u,163),T('Сначала разложи карты по схеме, затем играй.',105,280,4.6)];
const NOTES={
yukon:'Семь столбцов: 1, 6, 7, 8, 9, 10, 11. Вверху четыре дома.',
thieves:'40 карт: 10 столбцов по 4. Запас 64, сброс и 8 домов.',
clock:'13 стопок по 4 карты. Короли в центре.',
calc:'4 дома начинают туз, двойка, тройка и четвёрка. Запас 48, 4 стопки.',
scorpion:'7 столбцов по 7 карт. В запасе ещё 3 карты.',
accordion:'52 карты по одной стопке. Строки считаются одним рядом.'
};
function draw(t,x,y,w,h){const a=layout(t),minX=Math.min(...a.map(p=>p[0])),minY=Math.min(...a.map(p=>p[1])),k=Math.min(w/(Math.max(...a.map(p=>p[0]))-minX+1),h/(Math.max(...a.map(p=>p[1]))-minY+1.4));return a.map(([X,Y],i)=>pole(x+(X-minX)*k,y+(Y-minY)*k,k*.88,k*1.32,i%5===0?'#e4edf4':'#fff',.3));}
const schemes=(types)=>()=>[...header('Схемы раскладов',''),...types.flatMap((t,i)=>{const y=33+i*81;return [levo(NAMES[t],12,y+5,5.6,{zhirno:true}),...abzac(NOTES[t],12,y+14,62,4.6,{shag:6.7}).chasti,...draw(t,82,y,116,70)];}),T('Для игр используй колоду без джокеров.',105,280,4.6)];
const month=()=>[...header('Календарь побед',''),levo('Месяц: __________________',12,35,5),...tablica(12,42,[16,29,28,28,28,28,29],7.1,[['День','Юкон','40 разб.','Часы','Кальк.','Скорп.','Аккорд.'],...Array.from({length:31},(_,i)=>[String(i+1),'','','','','',''])],{size:4.6,shs:4.4,shapka:9,levyy:[]}).chasti,T('Запиши число побед в каждой игре за день.',105,280,4.6)];
export const NABORY={pasy:nabor('pasyansy-onlayn',[
{id:'pravila',n:'Правила шести пасьянсов',t:'Три листа с правилами',alt:'по два пасьянса на каждом листе',listy:listy(memo('yukon','thieves'),memo('clock','calc'),memo('scorpion','accordion'))},
{id:'shemy',n:'Схемы шести карточных раскладов',t:'Два листа со схемами',alt:'схемы всех шести пасьянсов',listy:listy(schemes(TYPES.slice(0,3)),schemes(TYPES.slice(3)))},
{id:'pobedy',n:'Таблица побед в пасьянсах',t:'Календарь побед на месяц',alt:'таблица на 31 день и шесть игр',listy:listy(month)}
],[0,1,2,'#438065'],['Пасьянсы','шесть правил и схем','<rect x="32" y="24" width="35" height="52" rx="3" fill="#fff" stroke="#333"/><rect x="60" y="32" width="35" height="52" rx="3" fill="#e4edf4" stroke="#333"/>'])};
