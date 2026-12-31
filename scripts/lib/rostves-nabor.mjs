import {T,levo,liniya,pole,listy,abzac,zagolovok,tablica} from './chasti-lista.mjs';
import {nabor} from './shkola-listy.mjs';
import {reference} from '../../site/js/engine/rostves.js';
const ruler=(base)=>()=>{const out=[...zagolovok('Ростомер '+base+'–'+(base+25)+' см'),T('Печатайте в масштабе 100%, без подгонки.',105,25,4.5),liniya(68,30,68,280,.4),liniya(56,30,150,30,.35),liniya(56,280,150,280,.35)];
 for(let i=0;i<=25;i++){const y=280-i*10,major=i%5===0;out.push(liniya(68,y,major?91:81,y,major?.5:.25));if(major)out.push(levo(String(base+i)+' см',96,y===280?277:y===30?34:y+1.7,5.2));}
 // measurement reference is tick, not the text baseline
 out.push(...abzac('Срежьте по верхней и нижней горизонтальным линиям. Совместите одинаковые деления соседних полос без нахлёста.',116,78,72,4.4,{shag:6.2}).chasti,...abzac('Расстояние между соседними рисками равно 10 мм. Проверьте линейкой после печати.',116,150,72,4.4,{shag:6.2}).chasti);
 return out;};
const diary=()=>{const t=tablica(12,45,[37,36,33,42,38],16,[['Дата','Рост, см','Вес, кг','Голова, см','Лёжа/стоя'],...Array.from({length:13},()=>['','','','',''])],{size:4.7,shapka:12,shs:4.4,levyy:[]});return [...zagolovok('Дневник измерений'),T('Заполняйте по датам и покажите педиатру.',105,25,4.5),levo('Дата рождения: ________________________________',12,37,4.5),...t.chasti,levo('Примечания: _________________________________________________',12,279,4.5)];};
const f=x=>x.toFixed(1).replace('.',',');
const cell=(key,sex,age)=>{const r=reference(key,sex,age);return r?'≈ '+f(r[2])+' ('+f(r[1])+'–'+f(r[3])+')':'–';};
const ages=[Array.from({length:13},(_,i)=>i),Array.from({length:16},(_,i)=>15+i*3),Array.from({length:14},(_,i)=>72+12*i)];
const table=(sex,part)=>()=>{const arr=ages[part],title='Рост и вес: '+(sex==='m'?'мальчики':'девочки')+' ('+(part===0?'0–12 мес.':part===1?'15–60 мес.':'6–19 лет')+')';const t=tablica(12,42,[38,74,74],Math.floor((274-42-13)/arr.length),[['Возраст','Рост, см','Вес, кг'],...arr.map(m=>[m<72?m+' мес.':Math.round(m/12)+' лет',cell('h',sex,m),cell('w',sex,m)])],{size:4.7,shapka:13,shs:4.5,levyy:[0]});return [...zagolovok(title),T('ВОЗ: медиана (15–85-я центильные линии)',105,25,4.5),...t.chasti,levo('Числа округлены. Таблица не заменяет врача.',12,282,4.4)];};
export const NABORY={rostves:nabor('rost-i-ves-rebenka',[
{id:'rostomer',n:'Ростомер 0–200 см из полос А4',alt:'восемь полос ростомера с сантиметровыми делениями',t:'Ростомер 0–200 см',listy:listy(...Array.from({length:8},(_,i)=>ruler(i*25)))},
{id:'dnevnik',n:'Дневник роста и веса ребёнка',alt:'таблица записи измерений ребёнка',t:'Дневник измерений',listy:listy(diary)},
{id:'malchiki',n:'Рост и вес по возрасту мальчиков',alt:'три листа таблиц роста и веса мальчиков',t:'Таблицы для мальчиков',listy:listy(...ages.map((_,i)=>table('m',i)))},
{id:'devochki',n:'Рост и вес по возрасту девочек',alt:'три листа таблиц роста и веса девочек',t:'Таблицы для девочек',listy:listy(...ages.map((_,i)=>table('f',i)))}
],[0,1,2,'#316e99'],['Рост и вес','дневник измерений','<path d="M35 10V80H48V10Z" fill="#e8f3fb" stroke="#316e99" stroke-width="2"/><path d="M35 20h9M35 30h6M35 40h9M35 50h6M35 60h9M35 70h6" stroke="#316e99"/><circle cx="73" cy="28" r="11" fill="#ffe27a" stroke="#316e99"/><path d="M73 39V59L63 78M73 59L84 78M73 43L60 54M73 43L86 54" stroke="#316e99" stroke-width="3" fill="none"/>'])};
