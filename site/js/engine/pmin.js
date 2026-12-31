import {REGIONS,RUSSIA,ZONES} from './pmin-slova.js';
export {REGIONS,RUSSIA,ZONES};
export const NAMES=['На душу населения','Трудоспособные','Пенсионеры','Дети'];
// 2027 – последний год в таблице. Будущие годы не подменяем выдуманными суммами.
export const yearDefault=(year=new Date().getFullYear())=>2027;
export const fmt=(n,d=0)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:d}).format(n).replace(/[\u202f ]/g,'\u00a0');
export function values(region,year,zone=''){
  if(year!==2026&&year!==2027) throw Error('Выберите 2026 или 2027 год.');
  const r=region==='Россия'?RUSSIA:REGIONS.find(x=>x[0]===region)?.slice(1);
  if(!r) throw Error('Выберите регион.');
  if(zone){
    const z=year===2027&&ZONES[region]?.find(x=>x[0]===zone);
    if(!z) throw Error('Для этой зоны нет данных за выбранный год.');
    return z[1].slice();
  }
  return r[year-2026].slice();
}
export function growth(region){
  const a=values(region,2026),b=values(region,2027);
  return b.map((v,i)=>({diff:v-a[i],pct:(v-a[i])*100/a[i]}));
}
export function money(s){
  const raw=String(s??'').trim().replace(/[\u00a0\u202f ]/g,'').replace(',','.');
  if(!/^\d{1,12}(?:\.\d{1,2})?$/.test(raw)) throw Error('Введите сумму от 0 до 999 999 999 999 руб., не больше двух знаков после запятой.');
  const [r,k='']=raw.split('.');
  return Number(r)*100+Number(k.padEnd(2,'0'));
}
export function count(s){
  if(!/^\d{1,2}$/.test(String(s).trim())) throw Error('Введите целое число от 0 до 99.');
  return Number(s);
}
export function family({region,year,zone='',adults,pensioners,children,annual}){
  const people=count(adults)+count(pensioners)+count(children);
  if(!people) throw Error('Укажите хотя бы одного члена семьи.');
  const pm=values(region,year,zone)[0], cents=money(annual), divisor=people*12;
  const average=cents/divisor/100;
  return {people,pm,average,exact:cents%divisor===0,underOne:cents<=pm*100*divisor,underTwo:cents<=pm*200*divisor};
}
export function pension({region,year,zone='',pension,other='0',working=false}){
  const pm=values(region,year,zone)[2], total=money(pension)+money(other);
  return {pm,total:total/100,shortfall:Math.max(0,pm*100-total)/100,dop:working?null:Math.max(0,pm*100-total)/100,working,type:pm<=values('Россия',year)[2]?'федеральная':'региональная'};
}
export function compare(a,b,year,za='',zb=''){
  const x=values(a,year,za),y=values(b,year,zb);
  return x.map((v,i)=>({a:v,b:y[i],difference:v-y[i]}));
}
export const tasks=[
  ['За год семья из трёх человек получила 720 000 руб. Найди доход на человека в месяц.',20000,'720 000 : 12 : 3 = 20 000 руб.'],
  ['Семья из четырёх человек получила за год 864 000 руб. Найди доход на человека в месяц.',18000,'864 000 : 12 : 4 = 18 000 руб.'],
  ['Минимум пенсионера равен 18 000 руб., а его материальное обеспечение – 15 600 руб. Найди разницу.',2400,'18 000 − 15 600 = 2 400 руб.'],
  ['В 2026 году минимум на душу населения в России был 18 939 руб., в 2027 году – 20 227 руб. Найди рост в рублях.',1288,'20 227 − 18 939 = 1 288 руб.'],
  ['Минимум на ребёнка в России в 2027 году – 19 620 руб. Найди половину этой суммы.',9810,'19 620 : 2 = 9 810 руб.'],
  ['В регионе минимум на душу населения равен 18 500 руб. Найди два таких минимума.',37000,'18 500 · 2 = 37 000 руб.']
];
