// Точная арифметика процентов на рациональных числах [числитель, знаменатель].
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;};
export function fraction(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('На ноль делить нельзя.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];}
const add=(a,b)=>{const g=gcd(a[1],b[1]),x=a[1]/g,y=b[1]/g,n=a[0]*y+b[0]*x,d=gcd(n,g);return [n/d,x*b[1]/d];};
const sub=(a,b)=>add(a,[-b[0],b[1]]);
const mul=(a,b)=>{const g=gcd(a[0],b[1]),h=gcd(b[0],a[1]);return [(a[0]/g)*(b[0]/h),(a[1]/h)*(b[1]/g)];};
const div=(a,b)=>fraction(a[0]*b[1],a[1]*b[0]);
const cmp=(a,b)=>a[0]*b[1]-b[0]*a[1];
const ZERO=[0n,1n],ONE=[1n,1n],HUNDRED=[100n,1n],TWELVE=[12n,1n];
const pow10=n=>10n**BigInt(n);
const group=s=>String(s).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const clean=s=>String(s).trim().replace(/[−–\u2014\u2011]/g,'-').replace(/[\u00a0\u202f]/g,' ');
function decimal(s){
 const m=/^([+-]?)(?:(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d+))?|[.,](\d+))$/.exec(s);
 if(!m)throw Error('Введите число, например 1 250,50.');
 const whole=(m[2]||'0').replace(/ /g,''),frac=m[3]||m[4]||'';
 if((m[2]?whole.length:0)+frac.length>15)throw Error('В каждом числе может быть не больше 15 цифр.');
 const n=BigInt(whole+frac)*(m[1]==='-'?-1n:1n);
 return fraction(n,pow10(frac.length));
}
export function parse(s){
 if(Array.isArray(s)&&s.length===2)return fraction(s[0],s[1]);
 if(typeof s!=='string'&&typeof s!=='number')throw Error('Введите число.');
 const t=clean(s);
 if(!t)throw Error('Введите число.');
 if(t.length>80)throw Error('Введено слишком много символов.');
 const parts=t.split('/');
 if(parts.length===1)return decimal(t);
 if(parts.length===2)return div(decimal(parts[0].trim()),decimal(parts[1].trim()));
 throw Error('Введите число или одну дробь.');
}
export function show(value,maxDecimals=8){
 const [n,d]=Array.isArray(value)&&value.length===2&&value[1]>0n?value:parse(value);if(!Number.isInteger(maxDecimals)||maxDecimals<0||maxDecimals>15)throw Error('Некорректная точность.');
 const scale=pow10(maxDecimals),v=abs(n)*scale,rem=v%d;
 let q=v/d;if(rem*2n>=d)q++;
 let s=String(q).padStart(maxDecimals+1,'0');
 const whole=maxDecimals?s.slice(0,-maxDecimals):s,frac=maxDecimals?s.slice(-maxDecimals).replace(/0+$/,''):'';
 return {text:(n<0n&&q!==0n?'−':'')+group(whole)+(frac?','+frac:''),exact:!rem};
}
const exactText=v=>{const r=show(v,15);return r.exact?r.text:(v[0]<0n?'−':'')+group(abs(v[0]))+'/'+group(v[1]);};
const op=v=>v[0]<0n?'('+exactText(v)+')':exactText(v);
function assertRange(v,lo,hi,message){if(cmp(v,lo)<0n||cmp(v,hi)>0n)throw Error(message);}
const percent=v=>div(v,HUNDRED);
export function calc(mode,a,b){
 a=parse(a);b=parse(b);
 const A=op(a),B=op(b);let value,steps;
 switch(mode){
 case 'of':value=mul(percent(a),b);steps=[`${A} % = ${exactText(percent(a))}`,`${B} · ${exactText(percent(a))} = ${exactText(value)}`];break;
 case 'how':if(!b[0])throw Error('Число, от которого ищем процент, не может быть нулём.');value=mul(div(a,b),HUNDRED);steps=[`${A} : ${B} · 100 = ${exactText(value)} %`];break;
 case 'add':value=mul(b,add(ONE,percent(a)));steps=[`${B} · ${op(percent(a))} = ${exactText(mul(b,percent(a)))}`,`${B} + ${op(mul(b,percent(a)))} = ${exactText(value)}`];break;
 case 'sub':value=mul(b,sub(ONE,percent(a)));steps=[`${B} · ${op(percent(a))} = ${exactText(mul(b,percent(a)))}`,`${B} − ${op(mul(b,percent(a)))} = ${exactText(value)}`];break;
 case 'change':if(!a[0])throw Error('От нуля процентное изменение не определено.');value=mul(div(sub(b,a),a),HUNDRED);steps=[`${B} − ${A} = ${exactText(sub(b,a))}`,`${op(sub(b,a))} : ${A} · 100 = ${exactText(value)} %`];break;
 case 'whole':if(!b[0])throw Error('Если процент равен нулю, целое однозначно найти нельзя.');value=div(a,percent(b));steps=[`${B} % = ${exactText(percent(b))}`,`${A} : ${op(percent(b))} = ${exactText(value)}`];break;
 default:throw Error('Неизвестный расчёт.');
 }
 return {value,steps};
}
// Положительная ставка – скидка, отрицательная – наценка.
export function discount(price,rates,reverse=false){
 let p=parse(price);if(cmp(p,ZERO)<0n)throw Error('Цена не может быть отрицательной.');
 if(!Array.isArray(rates)||rates.length<1||rates.length>3)throw Error('Введите от одной до трёх скидок.');
 const factors=rates.map(s=>{const r=parse(s);assertRange(r,[-1000n,1n],HUNDRED,'Скидка от 0 до 100 %, наценка от 0 до 1 000 %.');return sub(ONE,percent(r));});
 const f=factors.reduce(mul,ONE),effective=mul(sub(ONE,f),HUNDRED);
 const steps=[];
 if(reverse){
  if(!f[0])throw Error('После скидки 100 % исходную цену найти нельзя.');
  const value=div(p,f);steps.push(`Общий множитель: ${factors.map(exactText).join(' · ')} = ${exactText(f)}.`,`${exactText(p)} : ${op(f)} = ${exactText(value)}`);return {value,effective,steps};
 }
 for(const q of factors){const next=mul(p,q);steps.push(`${exactText(p)} · ${exactText(q)} = ${exactText(next)}`);p=next;}
 return {value:p,effective,steps};
}
// Номинальная годовая ставка. Ежемесячно начисляется простой процент
// на капитал на начало месяца; накопленный процент капитализируется в конце
// выбранного периода или срока, после этого вносится ежемесячное пополнение.
export function compound(principal,rate,months,monthly,periods){
 const p=parse(principal),r=parse(rate),m=parse(monthly);
 if(cmp(p,ZERO)<0n||cmp(m,ZERO)<0n)throw Error('Сумма и пополнение не могут быть отрицательными.');
 assertRange(r,ZERO,[1000n,1n],'Ставка должна быть от 0 до 1 000 %.');
 if(!Number.isInteger(months)||months<0||months>600)throw Error('Срок должен быть целым числом от 0 до 600 месяцев.');
 if(![1,2,4,12].includes(periods))throw Error('Выберите частоту начисления.');
 const k=12/periods,rMonthly=div(percent(r),TWELVE);
 let N=p[0],D=p[1],balance=p,contributions=p,month=0;
 const years=[],cache=new Map();
 const affine=L=>{
  if(cache.has(L))return cache.get(L);
  const n=BigInt(L),F=add(ONE,mul(rMonthly,[n,1n]));
  const C=add(mul(m,[n,1n]),mul(mul(rMonthly,m),[n*(n-1n)/2n,1n]));
  const den=F[1]/gcd(F[1],C[1])*C[1];
  const step={f:F[0]*(den/F[1]),c:C[0]*(den/C[1]),d:den};cache.set(L,step);return step;
 };
 while(month<months){
  const L=Math.min(k,months-month),q=affine(L);
  N=N*q.f+D*q.c;D*=q.d;month+=L;
  if(month%12===0||month===months){
   balance=fraction(N,D);[N,D]=balance;
   contributions=add(p,mul(m,[BigInt(month),1n]));
   years.push({month,total:balance,contributions,income:sub(balance,contributions)});
  }
 }
 return {total:balance,contributions,income:sub(balance,contributions),years};
}
export function shares(values,decimals=0){
 if(!Array.isArray(values)||values.length<1||values.length>12)throw Error('Введите от одной до 12 долей.');
 if(!Number.isInteger(decimals)||decimals<0||decimals>2)throw Error('Выберите от 0 до 2 знаков после запятой.');
 const a=values.map(parse);if(a.some(x=>x[0]<0n))throw Error('Доли не могут быть отрицательными.');
 const sum=a.reduce(add,ZERO);if(!sum[0])throw Error('Сумма долей должна быть больше нуля.');
 const exact=a.map(x=>mul(div(x,sum),HUNDRED)),scale=pow10(decimals),q=exact.map(x=>mul(x,[scale,1n]));
 const units=q.map(x=>Number(x[0]/x[1])),totalUnits=Number(100n*scale);
 const order=q.map((x,i)=>({i,r:[x[0]%x[1],x[1]]})).sort((x,y)=>cmp(x.r,y.r)>0n?-1:cmp(x.r,y.r)<0n?1:x.i-y.i);
 let rest=totalUnits-units.reduce((a,b)=>a+b,0);
 for(let i=0;i<rest;i++)units[order[i].i]++;
 return {units,totalUnits,exact,sum};
}
export function train(){
 const list=[];
 const push=(question,mode,a,b)=>{
  const r=calc(mode,String(a),String(b));if(r.value[1]!==1n)throw Error('Нецелый ответ тренажёра.');
  const n=Number(r.value[0]),unit=mode==='how'||mode==='change'?' %':'',answer=group(n).replace('-','−')+unit;
  const wrong=[n+5,n-5,n+10,n-10,n*2,0].filter(x=>x!==n&&((mode==='change')||x>=0));
  const choices=[answer,...[...new Set(wrong)].slice(0,3).map(x=>group(x).replace('-','−')+unit)];
  choices.splice(list.length%4,0,choices.shift());list.push({question,answer,choices,note:r.steps.join('. ')+'.'});
 };
 for(let i=1;i<=12;i++){
  const b=100*(i+2),p=5+i*5,part=b*p/100;
  push('Найдите '+p+' % от '+b+'.','of',p,b);
  push(part+' – сколько процентов от '+b+'?','how',part,b);
  push('Увеличьте '+b+' на '+p+' %.','add',p,b);
  push('Уменьшите '+b+' на '+p+' %.','sub',p,b);
  push('Число изменилось с '+b+' до '+(b+(i%2?-part:part))+'. На сколько процентов?','change',b,b+(i%2?-part:part));
  push(part+' составляет '+p+' % числа. Найдите число.','whole',part,p);
 }
 return list;
}
