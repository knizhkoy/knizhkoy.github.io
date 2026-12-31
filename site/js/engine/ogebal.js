import { SUBJECTS, SOURCES } from './ogebal-data.js';
export { SUBJECTS, SOURCES };
export const IDs=Object.keys(SUBJECTS).filter(k=>!SUBJECTS[k].unavailable);
export function cel(s,max,name='баллы'){
 if(typeof s==='string' && !/^\d+$/.test(s.trim()))throw new Error('Введите целое неотрицательное число: '+name+'.');
 if(typeof s!=='string' && typeof s!=='number')throw new Error('Введите число: '+name+'.');
 const n=Number(s); if(!Number.isSafeInteger(n)||n<0||n>max)throw new Error('Допустимо от 0 до '+max+': '+name+'.');
 return n;
}
export function predmet(k){let d=SUBJECTS[k];if(!d||d.unavailable)throw new Error('Для этого предмета нет шкалы ОГЭ.');return d;}
export function granicy(k){const d=predmet(k);return d.limits.map(x=>Math.ceil(x*d.max/d.oldMax));}
export function shkala2026(k){const d=predmet(k),[a,b,c]=d.limits;return [[0,a-1],[a,b-1],[b,c-1],[c,d.oldMax]];}
function usl(k,total,x){
 const d=predmet(k);if(!d.condition)return null;
 const max=d.condition==='geo'?11:12, name=d.condition==='geo'?'геометрия':'грамотность';
 const u=cel(x,max,name);
 if(u>total || total-u>d.max-max)throw new Error('Сумма и баллы за '+name+' не совпадают.');
 return u;
}
function ocenka(k,b,u){
 const g=granicy(k);let o=b>=g[2]?5:b>=g[1]?4:b>=g[0]?3:2;
 if(k==='ma'&&u<2)o=2;
 if(k==='ru'){if(o===5&&u<9)o=4;if(o===4&&u<6)o=3;}
 return o;
}
export function procent(b,max){return Math.round(b*1000/max)/10;}
export function profil(k,b,u){
 const d=predmet(k);
 if(d.profiles)return d.profiles.map(([name,min,geo])=>({name,min,geo,ok:b>=min&&u>=geo,orient:false}));
 const min=Math.ceil(d.profile*d.max/d.oldMax);
 return [{name:'Профильный класс',min,old:d.profile,ok:b>=min,orient:!!d.changed}];
}
export function perevod(k,s,x){
 const d=predmet(k),b=cel(s,d.max),u=usl(k,b,x),o=ocenka(k,b,u),limits=granicy(k);
 const next=o<5?o+1:null, target=next===null?null:limits[next-3];
 const geo=k==='ma'&&next!==null?Math.max(0,2-u):0;
 const gk=k==='ru'&&next!==null?Math.max(0,(next===5?9:next===4?6:0)-u):0;
 return {k,b,u,o,next,need:target===null?0:Math.max(0,target-b,geo,gk),geo,gk,limits,percent:procent(b,d.max),max:d.max,orient:!!d.changed,profile:profil(k,b,u)};
}
export function slozhit(k,values){
 const d=predmet(k);
 if(!Array.isArray(values)||values.length!==d.tasks.length)throw new Error('Отметьте баллы каждого задания.');
 const a=values.map((x,i)=>cel(x,d.tasks[i][1],d.tasks[i][0]));
 const b=a.reduce((s,x)=>s+x,0);
 const u=k==='ma'?a.reduce((s,x,i)=>s+(d.geo.includes(d.tasks[i][0])?x:0),0):k==='ru'?a.reduce((s,x,i)=>s+(d.tasks[i][0].startsWith('ГК')?x:0),0):null;
 return perevod(k,b,u);
}
export function celOcenka(k,mark){
 const d=predmet(k),m=cel(mark,5,'отметка');
 if(m<3)throw new Error('Выберите отметку от 3 до 5.');
 const min=granicy(k)[m-3], pct=procent(min,d.max);
 const pts=d.tasks.filter(t=>d.first.includes(t[0])).map(t=>t[1]).sort((a,b)=>b-a);
 let sum=0,count=0;while(count<pts.length&&sum<min)sum+=pts[count++];
 return {min,pct,orient:!!d.changed,label:d.firstLabel,count:sum>=min?count:null,firstSum:pts.reduce((s,x)=>s+x,0),geo:k==='ma'?2:0,gk:k==='ru'?(m===5?9:m===4?6:0):0};
}
export function moi(rows){
 if(!Array.isArray(rows)||rows.length!==4)throw new Error('Нужно четыре предмета.');
 const keys=rows.map(r=>r.k);if(new Set(keys).size!==4)throw new Error('Выберите четыре разных предмета.');
 if(!keys.includes('ma')||!keys.includes('ru'))throw new Error('Добавьте русский язык и математику.');
 const results=rows.map(r=>perevod(r.k,r.b,r.u));return {results,average:results.reduce((s,r)=>s+r.o,0)/4,allPassed:results.every(r=>r.o>=3)};
}
