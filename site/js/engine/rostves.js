import {WHO_DATA} from './rostves-dannye.js';
export const CENTILES=[3,15,50,85,97],Z=[-1.88079360815125,-1.03643338949379,0,1.03643338949379,1.88079360815125];
export const NAMES={h:'Длина или рост',w:'Вес по возрасту',b:'ИМТ по возрасту',c:'Окружность головы'};
export const UNITS={h:'см',w:'кг',b:'кг/м²',c:'см'};
export const MONTH=30.4375;
const cache={};
export function raw(key){
 if(cache[key])return cache[key];
 const v=WHO_DATA[key];if(!v)return null;const [lo,hi,b64]=v,bytes=atob(b64);const rows=[];let o=0,prev=[0,0,0];const scale=[10000,10000,100000];
 function next(){let z=0,m=1;while(o<bytes.length){const q=bytes.charCodeAt(o++);z+=(q&127)*m;if(q<128)return z%2?-(z+1)/2:z/2;m*=128;}throw Error('Ошибка таблицы ВОЗ');}
 for(let n=lo;n<=hi;n++){const row=prev.map((p,i)=>{prev[i]=p+next();return prev[i]/scale[i];});rows.push(row);}
 if(o!==bytes.length)throw Error('Ошибка длины таблицы ВОЗ');return cache[key]={lo,hi,rows};
}
export function lms(ind,sex,days){
 if(!['m','f'].includes(sex)||!Object.prototype.hasOwnProperty.call(NAMES,ind)||!Number.isInteger(days)||days<0)return null;
 if(days<=1856)return raw(ind+'0'+sex)?.rows[days]||null;
 const months=days/MONTH,complete=Math.floor(months),d=raw(ind+'5'+sex);
 if(!d||complete<d.lo||complete>d.hi)return null;
 const a=d.rows[complete-d.lo],b=d.rows[Math.min(complete+1,d.hi)-d.lo],t=months-complete;return a.map((x,i)=>x+(b[i]-x)*t);
}
export function valueAt([l,m,s],z){
 const b=1+l*s*z;if(Math.abs(l)<1e-10)return m*Math.exp(s*z);
 return b>0?m*Math.exp(Math.log1p(l*s*z)/l):NaN;
}
export function zScore(row,y,restricted=true){
 if(!Number.isFinite(y)||y<=0)throw Error('Введите положительное измерение.');
 const [l,m,s]=row,log=Math.log(y/m);
 const z=Math.abs(l)<1e-10?log/s:Math.expm1(l*log)/(l*s);
 if(!restricted||Math.abs(z)<=3)return z;
 const sign=Math.sign(z),a=valueAt(row,3*sign),b=valueAt(row,2*sign);
 return sign*3+(y-a)/Math.abs(a-b);
}
// Numerical normal CDF (Abramowitz-Stegun, error < 8e-8).
export function percentile(z){const u=Math.abs(z),t=1/(1+0.2316419*u),p=1-Math.exp(-u*u/2)/Math.sqrt(2*Math.PI)*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z===0?50:100*(z<0?1-p:p);}
function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Введите дату рождения и дату измерения.');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s)throw Error('Проверьте дату.');return t;}
export function ageDays(birth,when){const d=(date(when)-date(birth))/86400000;if(d<0)throw Error('Дата измерения раньше рождения.');return d;}
export function corrected(days,week=40,extra=0){if(week===null||week==='')week=40;else week=Number(week);extra=Number(extra||0);if(!Number.isInteger(week)||week<20||week>42||!Number.isInteger(extra)||extra<0||extra>6||week===42&&extra>0)throw Error('Введите срок беременности при рождении: полные недели и дни.');return days<731&&week<37?days-(280-(week*7+extra)):days;}
export function measureHeight(days,height,posture){
 if(!['lie','stand'].includes(posture))throw Error('Укажите, как измеряли рост.');
 // Anthro/AnthroPlus under 61 completed months. For older children request standing measurement.
 if(days>1856&&posture==='lie')return null;
 return height+(days<731&&posture==='stand'?0.7:days>=731&&posture==='lie'?-0.7:0);
}
export function numeric(s,label,max=500){const v=String(s).trim().replace(',','.');if(!/^\d+(?:\.\d+)?$/.test(v)||!Number.isFinite(Number(v))||Number(v)<=0||Number(v)>max)throw Error('Проверьте поле «'+label+'».');return Number(v);}
export function assess(o){
 const chronological=ageDays(o.birth,o.when),days=corrected(chronological,o.week,o.extra);
 if(!['m','f'].includes(o.sex))throw Error('Укажите пол ребёнка.');
 const h=numeric(o.height,'Рост',300),w=numeric(o.weight,'Вес',500),c=String(o.head??'').trim()?numeric(o.head,'Окружность головы',100):null;
 if(days<0)return {chronological,days,results:[],notice:'До предполагаемого срока рождения таблицы ВОЗ не применяются. Обсудите измерения с педиатром.'};
 if(Math.floor(days/MONTH)>228)return {chronological,days,results:[],notice:'Таблицы ВОЗ заканчиваются на возрасте 228 полных месяцев.'};
 const adjusted=measureHeight(days,h,o.posture),bmi=adjusted&&w/(adjusted/100)**2,results=[];
 for(const [ind,y] of [['h',adjusted],['w',w],['b',bmi],['c',c]]){
  if(y===null)continue;
  // Do not evaluate weight-by-age and head circumference for older ages.
  const row=lms(ind,o.sex,days);if(!row)continue;
  const z=zScore(row,y,ind==='w'||ind==='b');
  const bounds={h:[-6,6],w:[-6,5],b:[-5,5],c:[-5,5]}[ind];
  const flag=!Number.isFinite(z)||z<bounds[0]||z>bounds[1];
  const pc=flag||Math.abs(z)>3?null:percentile(z);
  results.push({ind,y,z:flag?null:z,percentile:pc,outside:flag||z<Z[0]||z>Z[4],flag,median:row[1]});
 }
 return {chronological,days,height:adjusted,bmi,results,notice:adjusted===null?'Для детей старше пяти лет измерьте рост стоя.':null};
}
export function adultHeight(sex,mother,father){if(!['m','f'].includes(sex))throw Error('Выберите пол ребёнка.');const m=numeric(mother,'Рост матери',300),f=numeric(father,'Рост отца',300);if(m<100||f<100)throw Error('Проверьте рост родителей в сантиметрах.');const center=(m+f+(sex==='m'?12.7:-12.7))/2;return {center,min:center-10.16,max:center+10.16};}
export function reference(ind,sex,months){const d=lms(ind,sex,Math.round(months*MONTH));return d?Z.map(z=>valueAt(d,z)):null;}
export const EXAMPLE={sex:'m',birth:'2025-01-01',when:'2026-01-01',height:'76',weight:'9,6',head:'46',posture:'lie',week:'40',extra:'0'};
