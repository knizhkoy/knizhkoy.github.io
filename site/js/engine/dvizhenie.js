// Независимый движок: все вычисления рациональными числами, без округления.
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a||1n};
const q=(a,b=1n)=>{if(!b)throw Error('Нельзя делить на ноль.');if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
const add=([a,b],[c,d])=>q(a*d+c*b,b*d);
const sub=([a,b],[c,d])=>q(a*d-c*b,b*d);
const mul=([a,b],[c,d])=>q(a*c,b*d);
const div=([a,b],[c,d])=>q(a*d,b*c);
const eq=([a,b],[c,d])=>a===c&&b===d;
const zero=q(0n), two=q(2n);
export function parseNumber(value) {
 const s=String(value??'').trim().replace(/^−/,'-');
 if(!s || s.length>40)throw Error('Введите число (не более 40 знаков).');
 const dec=s.match(/^([+-]?)(\d+)(?:[.,](\d+))?$/);
 if(dec){const a=BigInt(dec[2]+(dec[3]||''))*(dec[1]==='-'?-1n:1n);return q(a,10n**BigInt((dec[3]||'').length))}
 const frac=s.match(/^([+-]?)(?:(\d+)\s+)?(\d+)\/(\d+)$/);
 if(frac){const d=BigInt(frac[4]);if(!d)throw Error('Знаменатель должен быть больше нуля.');const n=BigInt(frac[2]||0)*d+BigInt(frac[3]);return q(n*(frac[1]==='-'?-1n:1n),d)}
 throw Error('Введите целое число, десятичную или обыкновенную дробь.');
}
export function formatNumber(r) {
 const [a,b]=r;if(b===1n)return String(a);
 let d=b,n2=0,n5=0;while(d%2n===0n){d/=2n;n2++}while(d%5n===0n){d/=5n;n5++}
 if(d!==1n)return String(a)+'/'+String(b);
 const n=Math.max(n2,n5);
 if(n>12)return String(a)+'/'+String(b);
 const s=(a<0n?-a:a)*10n**BigInt(n)/b;const t=String(s).padStart(n+1,'0');
 return (a<0n?'−':'')+t.slice(0,-n)+','+t.slice(-n);
}
const factors={
 'км/ч': ['v',q(5n,18n)],'м/мин':['v',q(1n,60n)],'м/с':['v',q(1n)],
 'км':['s',q(1000n)],'м':['s',q(1n)],'ч':['t',q(3600n)],'мин':['t',q(60n)],'с':['t',q(1n)]
};
export const unitsByKind={v:['км/ч','м/мин','м/с'],s:['км','м'],t:['ч','мин','с']};
const kind={v1:'v',v2:'v',speed:'v',current:'v',groundSpeed:'v',downstream:'v',upstream:'v',distance:'s',initial:'s',time:'t',delay:'t'};
const fmt=formatNumber;
export function convert(value,from,to){
 if(!factors[from]||!factors[to]||factors[from][0]!==factors[to][0])throw Error('Несовместимые единицы измерения.');
 return fmt(div(mul(parseNumber(value),factors[from][1]),factors[to][1]));
}
export const types={distance:'Одно тело: расстояние',speed:'Одно тело: скорость',time:'Одно тело: время',meeting:'Навстречу',opposite:'В противоположные стороны',catchup:'Вдогонку',delayedMeeting:'Навстречу с задержкой',delayedCatchup:'Вдогонку с задержкой',river:'По реке',riverBoth:'Скорости по реке',riverRound:'По реке туда и обратно'};
const title={distance:'расстояние',speed:'скорость',time:'время',v1:'скорость первого',v2:'скорость второго',current:'скорость течения',initial:'начальное расстояние',delay:'задержка',groundSpeed:'скорость относительно берега',downstream:'скорость по течению',upstream:'скорость против течения'};
const present=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
function compute({type,values={},units={},target,find,direction}={}){
 if(!Object.prototype.hasOwnProperty.call(types,type))throw Error('Выберите вид движения.');
 const working=['км/ч','м/мин','м/с'].find(u=>Object.keys(units).some(k=>kind[k]==='v'&&units[k]===u))||'км/ч';
 const work={v:working,s:working==='км/ч'?'км':'м',t:working==='км/ч'?'ч':working==='м/мин'?'мин':'с'};
 const steps=[],v={},labels=[],arrows=[];
 const label=(k,x)=>fmt(x)+' '+work[kind[k]];
 function get(k,optional=false){
  if(Object.prototype.hasOwnProperty.call(v,k))return v[k];
  if(!present(values[k])){if(optional)return zero;throw Error('Укажите '+(title[k]||k)+'.')}
  const u=units[k]||work[kind[k]];
  if(!factors[u]||factors[u][0]!==kind[k])throw Error('Неверная единица: '+(title[k]||k)+'.');
  const n=parseNumber(values[k]);if(n[0]<0n)throw Error('Величины не могут быть отрицательными.');
  const x=div(mul(n,factors[u][1]),factors[work[kind[k]]][1]);v[k]=x;
  if(u!==work[kind[k]])steps.push(fmt(n)+' '+u+' = '+label(k,x)+' (перевод единиц).');
  return x
 }
 const positive=(r,err)=>{if(r[0]<=0n)throw Error(err);return r};
 const nonnegative=(r,err)=>{if(r[0]<0n)throw Error(err);return r};
 const step=(a,op,b,r,u,why)=>steps.push(fmt(a)+' '+op+' '+fmt(b)+' = '+fmt(r)+' '+u+'. '+why);
 const primary=['distance','speed','time'].includes(type);
 let k=target||find||values.find||(primary?type:type==='opposite'?'distance':type==='river'?'distance':'time'),r,caption=types[type];
 const out=(x,key)=>{if(x[0]<0n)throw Error('Из условия получается отрицательная величина. Проверьте исходные данные.');let u=units.answer||units[key]||work[kind[key]];if(!factors[u]||factors[u][0]!==kind[key])throw Error('Неверная единица результата.');const y=div(mul(x,factors[work[kind[key]]][1]),factors[u][1]);if(u!==work[kind[key]])steps.push(label(key,x)+' = '+fmt(y)+' '+u+' (перевод результата).');return {value:fmt(y),unit:u,answer:fmt(y)+' '+u}};
 if(primary){
  k=type;
  if(k==='distance'){const a=get('speed'),b=get('time');r=mul(a,b);step(a,'·',b,r,work.s,'Скорость умножаем на время.')}
  if(k==='speed'){const a=get('distance'),b=positive(get('time'),'Для нахождения скорости время должно быть больше нуля.');r=div(a,b);step(a,':',b,r,work.v,'Путь делим на время.')}
  if(k==='time'){const a=get('distance'),b=positive(get('speed'),'Для нахождения времени скорость должна быть больше нуля.');r=div(a,b);step(a,':',b,r,work.t,'Путь делим на скорость.')}
  labels.push('Старт','Финиш');arrows.push({from:0,to:1,label:label('speed',k==='speed'?r:v.speed)});
 }else if(['meeting','opposite','catchup'].includes(type)){
  if(!['time','distance','v1','v2'].includes(k))throw Error('Выберите искомую величину.');
  const opp=type==='opposite',catchup=type==='catchup',initial=opp?get('initial',true):zero;
  const text=catchup?'Скорость сближения равна разности скоростей.':opp?'Скорость удаления равна сумме скоростей.':'Скорость сближения равна сумме скоростей.';
  if(k==='v1'||k==='v2'){
   const dist=nonnegative(sub(get('distance'),initial),'Конечное расстояние меньше начального.');
   if(opp&&initial[0])step(v.distance,'−',initial,dist,work.s,'Прирост расстояния.');
   const time=positive(get('time'),'Время должно быть больше нуля.');
   const rel=div(dist,time);step(dist,':',time,rel,work.v,text);
   const known=get(k==='v1'?'v2':'v1');
   r=catchup&&k==='v2'?add(known,rel):catchup&&k==='v1'?sub(known,rel):sub(rel,known);
   step(catchup?known:rel,catchup&&k==='v2'?'+':'−',catchup?rel:known,r,work.v,'Находим неизвестную скорость.');
   nonnegative(r,'Неизвестная скорость отрицательна: проверьте условие.');
   if(catchup&&rel[0]===0n)throw Error('При равных скоростях положительный отрыв не исчезает.');
  }else{
   const a=get('v1'),b=get('v2'),rel=catchup?sub(b,a):add(a,b);
   if(catchup&&rel[0]<=0n)throw Error('Догоняющий должен ехать быстрее того, кто впереди.');
   step(catchup?b:a,catchup?'−':'+',catchup?a:b,rel,work.v,text);
   if(k==='time'){
    positive(rel,'Скорость сближения или удаления должна быть больше нуля.');
    const d=nonnegative(sub(get('distance'),initial),'Конечное расстояние меньше начального.');
    if(opp&&initial[0])step(v.distance,'−',initial,d,work.s,'Прирост расстояния.');
    r=div(d,rel);step(d,':',rel,r,work.t,opp?'Время до заданного расстояния.':'Время до встречи.');
   }else{
    const t=get('time'),d=mul(rel,t);step(rel,'·',t,d,work.s,opp?'На столько увеличилось расстояние.':'Начальный промежуток между участниками.');
    r=add(initial,d);if(opp&&initial[0])step(initial,'+',d,r,work.s,'Расстояние между участниками.');
   }
  }
  const a=k==='v1'?r:v.v1,b=k==='v2'?r:v.v2;
  labels.push(...(catchup?['Второй сзади','Первый впереди']:['Первый','Второй']));arrows.push({from:catchup?1:0,to:opp?-1:catchup?2:1,label:label('v1',a)},{from:catchup?0:1,to:opp?2:catchup?1:0,label:label('v2',b)});
 }else if(type==='delayedMeeting'||type==='delayedCatchup'){
  k='time';const a=get('v1'),b=get('v2'),delay=get('delay'),early=mul(a,delay),catchup=type==='delayedCatchup';
  step(a,'·',delay,early,work.s,'Первый прошёл до старта второго.');
  const remaining=catchup?early:sub(get('distance'),early);
  if(!catchup&&remaining[0]<0n)throw Error('Первый достиг второго места до старта второго.');
  if(!catchup)step(v.distance,'−',early,remaining,work.s,'Осталось между участниками к старту второго.');
  const rel=catchup?sub(b,a):add(a,b);positive(rel,catchup?'Догоняющий должен ехать быстрее.':'Скорость сближения должна быть больше нуля.');
  step(catchup?b:a,catchup?'−':'+',catchup?a:b,rel,work.v,'Скорость сближения.');
  r=div(remaining,rel);step(remaining,':',rel,r,work.t,'Время от старта второго до встречи.');
  caption+=': время от второго старта';labels.push(...(catchup?['Второй сзади','Первый впереди']:['Первый','Второй']));arrows.push({from:catchup?1:0,to:catchup?2:1,label:label('v1',a)},{from:catchup?0:1,to:catchup?1:0,label:label('v2',b)});
 }else if(type==='river'){
  if(!['speed','current','distance','time','groundSpeed'].includes(k))throw Error('Выберите искомую величину.');
  const dir=direction||values.direction||'downstream',up=dir==='upstream';
  if(!['upstream','downstream'].includes(dir))throw Error('Укажите направление течения.');
  if(k==='speed'||k==='current'){
    const d=get('distance'),t=positive(get('time'),'Время должно быть больше нуля.'),g=div(d,t);if(up)positive(g,'Для движения вверх по реке скорость относительно берега должна быть больше нуля.');step(d,':',t,g,work.v,'Скорость относительно берега.');
    const a=get(k==='speed'?'current':'speed');r=k==='speed'?(up?add(g,a):sub(g,a)):(up?sub(a,g):sub(g,a));
    step(k==='current'&&up?a:g,(k==='speed'&&up)?'+':'−',k==='current'&&up?g:a,r,work.v,'Искомая скорость.');
    nonnegative(r,'Получилась отрицательная скорость.');
  }else{
   const a=get('speed'),b=get('current'),g=up?sub(a,b):add(a,b);
   if(up)positive(g,'Собственная скорость должна быть больше скорости течения для движения вверх по реке.');
   step(a,up?'−':'+',b,g,work.v,up?'Скорость против течения.':'Скорость по течению.');
   if(k==='groundSpeed')r=g;
   if(k==='distance'){const t=get('time');r=mul(g,t);step(g,'·',t,r,work.s,'Пройденный путь.')}
   if(k==='time'){positive(g,'Скорость должна быть больше нуля.');const d=get('distance');r=div(d,g);step(d,':',g,r,work.t,'Время движения.')}
  }
  labels.push('Берег А','Берег Б');arrows.push({from:0,to:1,label:'Течение'},{from:up?1:0,to:up?0:1,label:'Судно'});
 }else if(type==='riverRound'){
  k='time';const a=get('speed'),b=get('current'),d=get('distance'),g=add(a,b),u=positive(sub(a,b),'Собственная скорость должна быть больше скорости течения.');
  step(a,'+',b,g,work.v,'Скорость по течению.');step(a,'−',b,u,work.v,'Скорость против течения.');
  const t1=div(d,g),t2=div(d,u);step(d,':',g,t1,work.t,'Время по течению.');step(d,':',u,t2,work.t,'Время против течения.');r=add(t1,t2);step(t1,'+',t2,r,work.t,'Общее время без остановок.');
 }else if(type==='riverBoth'){
  const d=get('downstream'),u=get('upstream');positive(u,'Скорость против течения должна быть больше нуля.');nonnegative(sub(d,u),'Скорость по течению не может быть меньше скорости против течения.');
  const a=div(add(d,u),two),b=div(sub(d,u),two);
  steps.push('('+fmt(d)+' + '+fmt(u)+') : 2 = '+label('speed',a)+'. Собственная скорость.','('+fmt(d)+' − '+fmt(u)+') : 2 = '+label('current',b)+'. Скорость течения.');
  const first=out(a,'speed'),second=out(b,'current');
  return {ok:true,...first,answer:first.answer+' (собственная); '+second.answer+' (течение)',answers:[first,second],steps,diagram:{type,labels:['По течению','Против течения'],arrows:[{from:0,to:1,label:first.answer},{from:1,to:0,label:second.answer}],caption}};
 }
 const result=out(r,k);
 return {ok:true,...result,steps,diagram:{type,labels,arrows,caption}};
}
export function solve(params){try{return compute(params)}catch(e){return {ok:false,error:e.message}}}
