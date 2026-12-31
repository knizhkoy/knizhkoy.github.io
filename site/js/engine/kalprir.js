// Григорианский календарь. Месяцы 1–12, неделя начинается с понедельника.
export const MESYACY=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
export const NED=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
export const DNY=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
export const GODY=Array.from({length:10},(_,i)=>2026+i);
export const VOZRAST=[['sad','Детский сад'],['school','1–4 класс']];
export function kalendar(year=2027,month=1){
 const y=Number(year),m=Number(month);
 if(!Number.isInteger(y)||y<2026||y>2035||!Number.isInteger(m)||m<1||m>12)throw Error('Выберите год от 2026 до 2035 и месяц от 1 до 12.');
 const count=new Date(Date.UTC(y,m,0)).getUTCDate(),first=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+6)%7;
 const weeks=Math.ceil((count+first)/7),cells=Array.from({length:weeks*7},(_,i)=>{
 const n=i-first+1;
 return n>=1&&n<=count?{day:n,weekday:i%7,week:Math.floor(i/7)}:null;
 });
 return {year:y,month:m,nazvanie:MESYACY[m-1],count,first,weeks,cells};
}
export function dnei(n){const r=n%10,z=n%100;return n+' '+(r===1&&z!==11?'день':r>=2&&r<=4&&(z<12||z>14)?'дня':'дней');}
export function opis(year,month,age){
 if(!VOZRAST.some(([v])=>v===age))throw Error('Выберите возраст.');
 const k=kalendar(year,month);
 return k.nazvanie+' '+k.year+': '+dnei(k.count)+', первое число – '+NED[k.first].toLowerCase()+'. '+(age==='sad'?'Для детского сада.':'Для 1–4 класса.');
}
// Наблюдения по сезону, не прогноз погоды. Не требуют поиска данных по городу.
export const NABLYUDENIYA=[
 'Посмотри, лежит ли снег, есть ли следы птиц и животных.',
 'Сравни длину светлого времени суток, посмотри на почки деревьев.',
 'Отметь, где появился открытый грунт и где ещё лежит снег.',
 'Посмотри, появились ли почки, молодые листья и лужи.',
 'Заметь цветущие растения и птиц возле дома.',
 'Отметь, когда светло утром и вечером, как изменилась трава.',
 'Сравни погоду утром и днём. Понаблюдай за растениями.',
 'Посмотри, появились ли плоды и семена, меняется ли цвет листьев.',
 'Отметь, какие листья меняют цвет и какие птицы ещё рядом.',
 'Сравни цвет и количество листьев на деревьях.',
 'Посмотри, есть ли иней, лёд, снег или лужи.',
 'Посмотри, как выглядит выбранное дерево и есть ли следы на снегу.'
];
export const ZNAKI=[
 ['sun','Солнце','Ясно, солнце видно.'],
 ['part','Переменная облачность','Видно солнце и облака.'],
 ['cloud','Облачно','Небо закрыто облаками.'],
 ['rain','Дождь','Падают капли воды.'],
 ['snow','Снег','Падают снежинки.'],
 ['storm','Гроза','Есть молния и гром.'],
 ['fog','Туман','Вдали плохо видно.'],
 ['wind','Ветер','Качаются ветки, движется воздух.'],
 ['frost','Иней','Кристаллики льда на поверхности.'],
 ['rainbow','Радуга','Цветная дуга на небе.']
];
// Собственные контурные значки 100 × 100. Для экрана и PDF – одинаковые пути.
const C='#222222',LW=.65;
const f=(x)=>Number(x.toFixed(3));
const cloud='M16 65C6 63 6 46 20 42C20 25 40 16 53 32C65 25 82 33 84 45C96 47 98 65 82 66Z';
const smallCloud='M15 52C6 50 8 36 20 33C20 18 40 11 52 27C64 19 80 27 83 37C95 39 97 52 82 53Z';
const circle=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}Z`;
const line=(a,b)=>'M'+a.map(f).join(' ')+'L'+b.map(f).join(' ');
const rays=(x,y,r1,r2)=>Array.from({length:8},(_,i)=>{const u=i*Math.PI/4;return line([x+r1*Math.cos(u),y+r1*Math.sin(u)],[x+r2*Math.cos(u),y+r2*Math.sin(u)]);}).join('');
const snowflake=(x,y,r)=>Array.from({length:3},(_,i)=>{const u=i*Math.PI/3;return line([x+r*Math.cos(u),y+r*Math.sin(u)],[x-r*Math.cos(u),y-r*Math.sin(u)]);}).join('');
export function znak(id,x=0,y=0,size=32,cvet=true){
 if(!ZNAKI.some(q=>q[0]===id)||!Number.isFinite(size)||size<=0)throw Error('Неизвестный значок.');
 const k=size/100,part=(d,fill,stroke=C)=>({d,m:[x,y,k],stroke:cvet?stroke:C,lw:LW,...(fill?{fill:cvet?fill:'#ffffff'}:{})});
 const z=[];
 if(id==='sun')z.push(part(circle(50,50,24),'#ffe37a'),part(rays(50,50,32,43)));
 if(id==='part')z.push(part(circle(33,31,15),'#ffe37a'),part(rays(33,31,22,29)),part('M25 80C13 78 13 63 27 59C28 47 44 38 55 49C66 42 81 50 83 62C96 64 96 80 80 80Z','#edf2f7'));
 if(id==='cloud')z.push(part(cloud,'#edf2f7'));
 if(id==='rain')z.push(part(smallCloud,'#dbe8f7'),part('M27 63L19 79M49 63L41 79M71 63L63 79M83 71L75 87'));
 if(id==='snow')z.push(part(smallCloud,'#edf2f7'),part(snowflake(24,72,8)+snowflake(50,77,8)+snowflake(76,72,8)));
 if(id==='storm')z.push(part(smallCloud,'#cfd8dc'),part('M55 52L40 74H53L46 94L72 65H57Z','#ffe37a'));
 if(id==='fog')z.push(part('M10 25H78M22 41H90M10 57H78M22 73H90'));
 if(id==='wind')z.push(part('M8 34H68C87 34 90 15 74 12C65 10 59 15 59 21M8 50H86M8 66H60C78 66 81 86 65 89C57 91 51 86 51 80'));
 if(id==='frost')z.push(part('M18 88H82M50 88V18M50 32L28 18M50 47L73 31M50 62L24 47M50 72L76 58'),part(snowflake(28,18,6)+snowflake(73,31,6)+snowflake(24,47,6)+snowflake(76,58,6)));
 if(id==='rainbow')z.push(part('M10 82A40 40 0 0 1 90 82',null,'#b72c28'),part('M21 82A29 29 0 0 1 79 82',null,'#ba7200'),part('M32 82A18 18 0 0 1 68 82',null,'#245da8'));
 return z;
}
