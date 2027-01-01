// Deterministic tasks and exact rational arithmetic. No DOM or storage.
export function random(seed){let x=(Number(seed)>>>0)||1;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
const int=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pick=(r,a)=>a[int(r,0,a.length-1)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;};
export function rat(n,d=1){if(!Number.isSafeInteger(n)||!Number.isSafeInteger(d)||!d)throw Error('Неверная дробь.');if(d<0){n=-n;d=-d;}const g=gcd(n,d);return [n/g,d/g];}
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const sub=(a,b)=>rat(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
const mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]);
const div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const val=x=>Array.isArray(x)?x:rat(x);
export function fmt(n){return String(n).replace(/-/g,'−').replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');}
export function frac(a){return a[1]===1?fmt(a[0]):fmt(a[0])+'/'+fmt(a[1]);}
function decimal(a){let [n,d]=a,s=n<0?'−':'',abs=Math.abs(n),whole=Math.floor(abs/d),rem=abs%d,tail='';for(let i=0;rem&&i<10;i++){rem*=10;tail+=Math.floor(rem/d);rem%=d;}if(rem)throw Error('Дробь не является конечной десятичной.');return s+fmt(whole)+(tail?','+tail:'');}
function decimalRaw(n,d=10){return decimal(rat(n,d));}
const cmp=(a,b)=>a===b?'=':a<b?'<':'>';
const plain=x=>Array.isArray(x)?frac(x):fmt(x);
const opText={'+':'+','-':'−','*':'·','/':':'};
function compute(ast){if(typeof ast==='number')return rat(ast);if(ast[0]==='f')return rat(ast[1],ast[2]);const a=compute(ast[1]),b=compute(ast[2]);return ({'+':add,'-':sub,'*':mul,'/':div})[ast[0]](a,b);}
function answerFor(q){if(q.kind==='compare')return q.answer;if(q.kind==='pair'){const [a,b]=q.answer;if(q.meta.type==='clock')return String(a).padStart(2,'0')+':'+String(b).padStart(2,'0');if(q.meta.type==='rem')return fmt(a)+' (ост. '+fmt(b)+')';return '('+fmt(a)+'; '+fmt(b)+')';}if(q.kind==='fraction')return frac(q.answer);if(q.kind==='decimal')return decimal(q.answer);return fmt(q.answer[0]);}
const mk=(prompt,kind,answer,steps,meta,short=prompt,labels)=>({prompt,short,kind,answer,steps,meta,labels});
function numberTask(prompt,ast,steps,short=prompt,kind='integer'){const answer=compute(ast);return mk(prompt,kind,answer,[...steps,'Ответ: '+(kind==='decimal'?decimal(answer):fmt(answer[0]))+'.'],{type:'ast',ast},short);}
// Разрядные слагаемые: 4706 → 4000, 700, 6.
const places=n=>String(n).split('').map((x,i,A)=>Number(x)*10**(A.length-1-i)).filter(Boolean);
function addSteps(a,b){
 const s=a+b;
 if(a>=100||b>=100){let cur=a;const parts=places(b);return ['Прибавляй по разрядам: '+fmt(b)+' = '+parts.map(fmt).join(' + ')+'.',...parts.map(k=>{const was=cur;cur+=k;return fmt(was)+' + '+fmt(k)+' = '+fmt(cur)+'.';})];}
 if(a>=10&&b>=10){const a1=a-a%10,a2=a%10,b1=b-b%10,b2=b%10;
  if(!a2&&!b2)return ['Сложи десятки: '+a1/10+' дес. + '+b1/10+' дес. = '+s/10+' дес.','Это число '+s+'.'];
  return ['Сложи десятки: '+a1+' + '+b1+' = '+(a1+b1)+'.','Сложи единицы: '+a2+' + '+b2+' = '+(a2+b2)+'.','Сложи то, что получилось: '+(a1+b1)+' + '+(a2+b2)+' = '+s+'.'];}
 if(a>=10||b>=10){const big=Math.max(a,b),low=Math.min(a,b),u=big%10,t=big-u;
  if(!u)return ['Число '+big+' состоит только из десятков.','Добавь единицы: '+big+' + '+low+' = '+s+'.'];
  return ['Разложи большее число: '+big+' = '+t+' + '+u+'.','Сложи единицы: '+u+' + '+low+' = '+(u+low)+'.','Прибавь десятки: '+t+' + '+(u+low)+' = '+s+'.'];}
 if(s>10){const k=10-a;return ['До 10 не хватает '+k+'.','Разложи '+b+' на '+k+' и '+(b-k)+'.',a+' + '+k+' = 10; 10 + '+(b-k)+' = '+s+'.'];}
 return ['Начни с '+a+'. Прибавь '+b+'.',a+' + '+b+' = '+s+'.'];
}
function subSteps(a,b){
 const r=a-b,check='Проверка: '+fmt(r)+' + '+fmt(b)+' = '+fmt(a)+'.';
 if(b>=100){let cur=a;const parts=places(b);return ['Вычитай по разрядам: '+fmt(b)+' = '+parts.map(fmt).join(' + ')+'.',...parts.map(k=>{const was=cur;cur-=k;return fmt(was)+' − '+fmt(k)+' = '+fmt(cur)+'.';})];}
 if(b>=10){const k=b-b%10,l=b%10;
  if(!l)return ['Вычитаются только десятки: '+fmt(a)+' − '+b+' = '+fmt(r)+'.',check];
  return ['Разложи вычитаемое: '+b+' = '+k+' + '+l+'.',fmt(a)+' − '+k+' = '+fmt(a-k)+'.',fmt(a-k)+' − '+l+' = '+fmt(r)+'.'];}
 if(a>10&&b){const u=a%10;
  if(u&&u<b)return ['Сначала вычти '+u+', чтобы получить '+(a-u)+'.','Осталось вычесть '+(b-u)+': '+(a-u)+' − '+(b-u)+' = '+r+'.'];
  if(!u)return ['Займи один десяток: '+a+' = '+(a-10)+' + 10.','10 − '+b+' = '+(10-b)+'.',(a-10)+' + '+(10-b)+' = '+r+'.'];
  return ['Вычти из единиц: '+u+' − '+b+' = '+(u-b)+'.','Прибавь десятки: '+(a-u)+' + '+(u-b)+' = '+r+'.'];}
 return ['Из '+a+' вычти '+b+': '+a+' − '+b+' = '+r+'.',check];
}
function mulSteps(a,b){
 const r=a*b;
 if(a===10||b===10){const x=a===10?b:a;return ['Чтобы умножить число на 10, припиши к нему справа ноль.',fmt(x)+' · 10 = '+fmt(r)+'.'];}
 if(a>=10){const parts=places(a);
  if(parts.length===1){const z=10**(String(a).length-1),d=a/z;return ['Умножь без нулей: '+d+' · '+b+' = '+d*b+'.','Умножь на '+fmt(z)+': '+d*b+' · '+fmt(z)+' = '+fmt(r)+'.'];}
  return ['Разложи множитель: '+fmt(a)+' = '+parts.map(fmt).join(' + ')+'.',...parts.map(k=>fmt(k)+' · '+fmt(b)+' = '+fmt(k*b)+'.'),'Сложи произведения: '+parts.map(k=>fmt(k*b)).join(' + ')+' = '+fmt(r)+'.'];}
 const sum=Array(b).fill(a).join(' + ');
 return ['Умножение заменяет сложение одинаковых слагаемых: '+sum+' = '+r+'.','Значит, '+a+' · '+b+' = '+r+'.'];
}
function simple(a,b,op){
 const ast=[op,a,b],result=compute(ast)[0];
 const steps=op==='+'?addSteps(a,b):op==='-'?subSteps(a,b):op==='*'?mulSteps(a,b):['Найди число, которое при умножении на '+fmt(b)+' даёт '+fmt(a)+'.',fmt(result)+' · '+fmt(b)+' = '+fmt(a)+'.',fmt(a)+' : '+fmt(b)+' = '+fmt(result)+'.'];
 return numberTask(fmt(a)+' '+opText[op]+' '+fmt(b)+' = ?',ast,steps);
}
function compare(a,b,kind='integer'){
 const A=kind==='fraction'?frac(a):fmt(a),B=kind==='fraction'?frac(b):fmt(b);
 const left=kind==='fraction'?a[0]*b[1]:a,right=kind==='fraction'?b[0]*a[1]:b,sign=cmp(left,right);
 return mk('Сравни: '+A+' и '+B,'compare',sign,[kind==='fraction'&&a[1]===b[1]?'Знаменатели одинаковы. Сравни числители: '+a[0]+' и '+b[0]+'.':kind==='fraction'?'Сравни произведения крест-накрест: '+fmt(left)+' и '+fmt(right)+'.':'На числовой прямой большее число правее.','Ответ: '+A+' '+sign+' '+B+'.'],{type:'cmp',a,b},A+' ? '+B);
}
function missing(r,max){let a=int(r,1,max-1),b=int(r,1,max-a),s=a+b;return numberTask(fmt(a)+' + x = '+fmt(s),['-',s,a],['Чтобы найти неизвестное слагаемое, вычти известное из суммы.', 'x = '+fmt(s)+' − '+fmt(a)+' = '+fmt(b)+'.']);}
function carry(r,op,max){for(;;){const a=int(r,op==='+'?1:10,max),b=int(r,1,Math.min(max,op==='+'?max-a:a));if(op==='+'&&a%10+b%10>=10&&a+b<=max||op==='-'&&a%10<b%10&&a>=b)return simple(a,b,op);}}
function small(r,max,op){const a=int(r,1,op==='+'?max-1:max),b=int(r,1,op==='+'?max-a:a);return simple(a,b,op);}
function clock(r){const h=int(r,1,10),m=pick(r,[0,5,10,15,20,25,30,35,40,45,50,55]),d=int(r,1,10)*5,all=h*60+m+d,H=Math.floor(all/60),M=all%60,hh=(a,b)=>String(a).padStart(2,'0')+':'+String(b).padStart(2,'0');return mk('Было '+hh(h,m)+'. Прошло '+d+' мин. Который час?','pair',[H,M],['Прибавь минуты: '+m+' + '+d+' = '+(m+d)+'.','Каждые 60 минут образуют 1 час.','Ответ: '+hh(H,M)+'.'],{type:'clock',h,m,d},hh(h,m)+' + '+d+' мин',['часы','минуты']);}
function table(r,a){return simple(a??int(r,2,10),int(r,2,10),'*');}
function exactDivision(r,a=2,b=9,c=2,d=9){const k=int(r,a,b),q=int(r,c,d);return simple(k*q,k,'/');}
function remainder(r){const d=int(r,2,9),q=int(r,2,9),rem=int(r,1,d-1),a=d*q+rem;return mk(fmt(a)+' : '+d+' (с остатком)','pair',[q,rem],['Найди наибольшее кратное '+d+', не больше '+a+': '+d+' · '+q+' = '+(d*q)+'.','Вычти: '+a+' − '+(d*q)+' = '+rem+'.','Проверка: '+rem+' < '+d+'. Ответ: '+q+', остаток '+rem+'.'],{type:'rem',a,d},a+' : '+d+' (ост.)',['частное','остаток']);}
function order(r,grade){const a=int(r,2,9),b=int(r,2,9),c=int(r,2,9),d=int(r,1,5);if(grade===3)return numberTask(a+' + '+b+' · '+c+' = ?',['+',a,['*',b,c]],['Сначала умножение: '+b+' · '+c+' = '+b*c+'.','Затем сложение: '+a+' + '+b*c+' = '+(a+b*c)+'.']);return numberTask('('+a+' + '+b+') · '+c+' − '+d+' = ?',['-',['*',['+',a,b],c],d],['Сначала скобки: '+a+' + '+b+' = '+(a+b)+'.','Потом умножение: '+(a+b)+' · '+c+' = '+(a+b)*c+'.','Вычти '+d+': '+(a+b)*c+' − '+d+' = '+((a+b)*c-d)+'.']);}
function part(r){const d=int(r,2,10),q=int(r,2,25),a=d*q;return numberTask('Найди 1/'+d+' от '+a+'.',['/',a,d],['Раздели число на '+d+': '+a+' : '+d+' = '+q+'.'],'1/'+d+' от '+a);}
function speed(r,mode){const v=int(r,2,18)*5,t=int(r,2,6),s=v*t;if(mode==='s')return numberTask('v = '+v+' км/ч, t = '+t+' ч. Найди путь (км).',['*',v,t],['s = v · t.','Подставь: '+v+' · '+t+' = '+s+' км.'],'v='+v+' км/ч; t='+t+' ч; s, км');
 if(mode==='v')return numberTask('s = '+s+' км, t = '+t+' ч. Найди скорость (км/ч).',['/',s,t],['v = s : t.','Подставь: '+s+' : '+t+' = '+v+' км/ч.'],'s='+s+' км; t='+t+' ч; v, км/ч');
 return numberTask('s = '+s+' км, v = '+v+' км/ч. Найди время (ч).',['/',s,v],['t = s : v.','Подставь: '+s+' : '+v+' = '+t+' ч.'],'s='+s+' км; v='+v+' км/ч; t, ч');
}
function units(r,grade){const data=grade===3?[[100,'м','см'],[10,'дм','см'],[1000,'км','м'],[60,'ч','мин']]:[[1000,'кг','г'],[1000,'т','кг'],[10000,'м²','см²'],[100,'м','см'],[60,'мин','с'],[1000,'км','м']];const [k,u,w]=pick(r,data),x=int(r,1,grade===3?9:30);return numberTask('Переведи '+fmt(x)+' '+u+' в '+w+'.',['*',x,k],['1 '+u+' = '+fmt(k)+' '+w+'.','Умножь: '+fmt(x)+' · '+fmt(k)+' = '+fmt(x*k)+' '+w+'.'],fmt(x)+' '+u+' = ? '+w);}
function fractionTask(r,op,same){
 let d=int(r,2,12),e=same?d:int(r,2,12);while(!same&&e===d)e=int(r,2,12);
 let a=int(r,1,d-1),b=int(r,1,e-1);if(op==='-'&&a*e<b*d){[a,b]=[b,a];[d,e]=[e,d];}
 const A=['f',a,d],B=['f',b,e],ast=[op,A,B],answer=compute(ast),steps=[];
 if(op==='+'||op==='-'){const D=d*e/gcd(d,e),aa=a*(D/d),bb=b*(D/e);if(d!==e)steps.push('Общий знаменатель: '+D+'.','Приведи дроби: '+a+'/'+d+' = '+aa+'/'+D+'; '+b+'/'+e+' = '+bb+'/'+D+'.');else steps.push('Знаменатель '+d+' общий.');
 steps.push((op==='+'?'Сложи':'Вычти')+' числители: '+aa+' '+opText[op]+' '+bb+' = '+(op==='+'?aa+bb:aa-bb)+'.');
 const raw=op==='+'?aa+bb:aa-bb;steps.push('Получается '+raw+'/'+D+'.'+(gcd(raw,D)>1?' Сократи на '+gcd(raw,D)+'.':''));}
 else if(op==='*'){steps.push('Умножь числители: '+a+' · '+b+' = '+a*b+'.','Умножь знаменатели: '+d+' · '+e+' = '+d*e+'.','Получается '+a*b+'/'+(d*e)+'.'+(gcd(a*b,d*e)>1?' Сократи на '+gcd(a*b,d*e)+'.':''));}
 else{steps.push('Замени деление умножением на обратную дробь '+e+'/'+b+'.',a+'/'+d+' · '+e+'/'+b+' = '+a*e+'/'+(d*b)+'.'+(gcd(a*e,d*b)>1?' Сократи на '+gcd(a*e,d*b)+'.':''));}
 steps.push('Ответ: '+frac(answer)+'.');
 return mk(a+'/'+d+' '+opText[op]+' '+b+'/'+e+' = ?','fraction',answer,steps,{type:'ast',ast});
}
function dec(r,op){let a=int(r,11,199),b=int(r,11,99),D=10;if(op==='-'&&a<b)[a,b]=[b,a];if(op==='/'){const q=int(r,2,30),d=int(r,2,9);a=q*d;b=d;return numberTask(decimalRaw(a)+' : '+b+' = ?',['/',['f',a,10],b],['Раздели '+a+' десятых на '+b+': '+a+' : '+b+' = '+q+'.','Запиши '+q+' десятых: '+decimalRaw(q)+'.'],decimalRaw(a)+' : '+b+' = ?','decimal');}
 const ast=[op,['f',a,D],['f',b,D]],result=compute(ast);
 if(op==='*')return numberTask(decimalRaw(a)+' · '+decimalRaw(b)+' = ?',ast,['Умножь как целые: '+a+' · '+b+' = '+fmt(a*b)+'.','В каждом множителе можно записать по одному знаку после запятой. В произведении отдели два знака: '+decimal(result)+'.'],decimalRaw(a)+' · '+decimalRaw(b)+' = ?','decimal');
 return numberTask(decimalRaw(a)+' '+opText[op]+' '+decimalRaw(b)+' = ?',ast,['Запиши оба числа в десятых: '+a+' и '+b+'.',(op==='+'?'Сложи':'Вычти')+': '+a+' '+opText[op]+' '+b+' = '+(op==='+'?a+b:a-b)+'.','Верни запятую: '+decimal(result)+'.'],decimalRaw(a)+' '+opText[op]+' '+decimalRaw(b)+' = ?','decimal');}
function percent(r){const p=pick(r,[5,10,15,20,25,30,40,50,60,75,80]),a=int(r,2,30)*20,result=a*p/100;return numberTask('Найди '+p+' % от '+fmt(a)+'.',['/',['*',a,p],100],['Раздели число на 100 и умножь на '+p+'.',fmt(a)+' · '+p+' : 100 = '+fmt(result)+'.'],p+' % от '+fmt(a));}
function equation(r){const a=int(r,2,12),x=int(r,2,20),b=int(r,1,50),c=a*x+b;return numberTask(a+'x + '+b+' = '+c,['/',['-',c,b],a],['Найди неизвестное слагаемое: '+a+'x = '+c+' − '+b+' = '+a*x+'.','x = '+a*x+' : '+a+' = '+x+'.']);}
function fracOf(r){let d=int(r,2,12),a=int(r,1,d-1),q=int(r,2,30),n=d*q;return numberTask('Найди '+a+'/'+d+' от '+n+'.',['*',['/',n,d],a],['Найди одну долю: '+n+' : '+d+' = '+q+'.','Умножь на числитель: '+q+' · '+a+' = '+q*a+'.'],a+'/'+d+' от '+n);}
function signed(r,op){const a=pick(r,[-1,1])*int(r,2,18),b=pick(r,[-1,1])*int(r,2,12),A=op==='/'?a*b:a,B=b;const f=x=>x<0?'('+fmt(x)+')':fmt(x),ast=[op,A,B],answer=compute(ast);
 let steps;if(op==='+'||op==='-'){const b2=op==='-'?-B:B;steps=[op==='-'?'Замени вычитание сложением с противоположным числом: '+fmt(A)+' + '+f(b2)+'.':'Сравни знаки и модули слагаемых.',Math.sign(A)===Math.sign(b2)?'Знаки одинаковые: сложи модули, сохрани знак.':(Math.abs(A)===Math.abs(b2)?'Модули равны, знаки разные: сумма равна нулю.':'Знаки разные: вычти меньший модуль из большего, возьми знак числа с большим модулем.'),fmt(A)+' + '+f(b2)+' = '+fmt(answer[0])+'.'];}
 else steps=[Math.sign(A)===Math.sign(B)?'Знаки одинаковые, результат положительный.':'Знаки разные, результат отрицательный.','Выполни действие с модулями: '+Math.abs(A)+' '+opText[op]+' '+Math.abs(B)+' = '+Math.abs(answer[0])+'.'];
 return numberTask(f(A)+' '+opText[op]+' '+f(B)+' = ?',ast,steps);}
function proportion(r){const a=int(r,2,9),b=int(r,2,12),k=int(r,2,9),c=a*k,x=b*k;return numberTask(a+' : '+b+' = '+c+' : x',['/',['*',b,c],a],['Перемножь крайние и средние члены: '+a+'x = '+b+' · '+c+'.','x = '+b*c+' : '+a+' = '+x+'.']);}
function coords(r){const x=int(r,-9,9),y=int(r,-9,9),axis=pick(r,['Ox','Oy','O']),a=axis==='Ox'?x:-x,b=axis==='Oy'?y:-y;return mk('Отрази точку ('+fmt(x)+'; '+fmt(y)+') относительно '+(axis==='O'?'начала координат O':'оси '+axis)+'.','pair',[a,b],[axis==='Ox'?'Относительно оси Ox меняется знак ординаты.':axis==='Oy'?'Относительно оси Oy меняется знак абсциссы.':'Относительно начала координат меняются оба знака.','Ответ: ('+fmt(a)+'; '+fmt(b)+').'],{type:'coord',x,y,axis},'('+fmt(x)+'; '+fmt(y)+') симм. '+axis,['x','y']);}
const T=(id,name,gen)=>({id,name,gen});
export const CLASSES=[
 [T('add10','Сложение до 10',r=>small(r,10,'+')),T('sub10','Вычитание до 10',r=>small(r,10,'-')),T('add20','Сложение до 20',r=>small(r,20,'+')),T('sub20','Вычитание до 20',r=>small(r,20,'-')),T('carry20','Сложение с переходом через десяток',r=>carry(r,'+',20)),T('borrow20','Вычитание с переходом через десяток',r=>carry(r,'-',20)),T('cmp20','Сравнение чисел до 20',r=>compare(int(r,0,20),int(r,0,20))),T('missing10','Найди слагаемое до 10',r=>missing(r,10))],
 [T('add100','Сложение до 100',r=>small(r,100,'+')),T('sub100','Вычитание до 100',r=>small(r,100,'-')),T('carry100','Сложение с переходом до 100',r=>carry(r,'+',100)),T('borrow100','Вычитание с переходом до 100',r=>carry(r,'-',100)),...[2,3,4,5].map(k=>T('mul'+k,'Таблица умножения на '+k,r=>table(r,k))),T('time','Часы и минуты',clock)],
 [T('table','Вся таблица умножения',table),T('divtable','Табличное деление',r=>exactDivision(r,2,10,2,10)),T('rem','Деление с остатком',remainder),T('mul2digit','Умножение двузначного числа',r=>simple(int(r,11,99),int(r,2,9),'*')),T('div2digit','Внетабличное деление',r=>exactDivision(r,2,9,11,25)),T('order3','Порядок двух действий',r=>order(r,3)),T('unit3','Единицы длины и времени',r=>units(r,3)),T('missing100','Найди слагаемое до 100',r=>missing(r,100))],
 [T('addbig','Сложение многозначных чисел',r=>simple(int(r,1000,99999),int(r,1000,99999),'+')),T('subbig','Вычитание многозначных чисел',r=>{let a=int(r,1000,99999),b=int(r,1000,a);return simple(a,b,'-');}),T('mulbig','Умножение многозначных чисел',r=>simple(int(r,100,9999),int(r,2,19),'*')),T('divbig','Деление многозначных чисел',r=>exactDivision(r,2,19,100,999)),T('order4','Порядок действий со скобками',r=>order(r,4)),T('share','Доли числа',part),T('distance','Скорость и время: путь',r=>speed(r,'s')),T('speed','Путь и время: скорость',r=>speed(r,'v')),T('duration','Путь и скорость: время',r=>speed(r,'t')),T('unit4','Единицы величин',r=>units(r,4))],
 [T('fradd5','Сложение дробей с равными знаменателями',r=>fractionTask(r,'+',true)),T('frsub5','Вычитание дробей с равными знаменателями',r=>fractionTask(r,'-',true)),T('frcmp','Сравнение дробей',r=>{let d=int(r,2,12);return compare([int(r,1,d-1),d],[int(r,1,d-1),d],'fraction');}),T('decadd','Сложение десятичных дробей',r=>dec(r,'+')),T('decsub','Вычитание десятичных дробей',r=>dec(r,'-')),T('decmul','Умножение десятичных дробей',r=>dec(r,'*')),T('decdiv','Деление десятичных дробей',r=>dec(r,'/')),T('percent','Процент от числа',percent),T('equation','Простые уравнения',equation),T('fracof','Дробь от числа',fracOf)],
 [T('fradd6','Сложение дробей с разными знаменателями',r=>fractionTask(r,'+',false)),T('frsub6','Вычитание дробей с разными знаменателями',r=>fractionTask(r,'-',false)),T('frmul6','Умножение обыкновенных дробей',r=>fractionTask(r,'*',false)),T('frdiv6','Деление обыкновенных дробей',r=>fractionTask(r,'/',false)),T('negadd','Сложение чисел со знаками',r=>signed(r,'+')),T('negsub','Вычитание чисел со знаками',r=>signed(r,'-')),T('negmul','Умножение чисел со знаками',r=>signed(r,'*')),T('negdiv','Деление чисел со знаками',r=>signed(r,'/')),T('proportion','Пропорции',proportion),T('coords','Координаты и симметрия',coords)]
];
export const THEMES=CLASSES.flatMap((a,i)=>a.map(({id,name})=>({id,name,grade:i+1})));
const rules=new Map(CLASSES.flatMap((a,i)=>a.map(q=>[q.id,{...q,grade:i+1}])));
export function task(id,seed){const t=rules.get(id);if(!t)throw Error('Выбери тему.');if(!Number.isFinite(Number(seed)))throw Error('Неверный номер набора.');const q=t.gen(random(seed));return {...q,id,grade:t.grade,seed:Number(seed)>>>0,key:id+'|'+q.prompt,displayAnswer:answerFor(q)};}
function parseIntExact(s){s=String(s??'').trim().replace(/[\u00a0\u202f ]/g,'').replace('−','-');if(!/^[+-]?\d{1,12}$/.test(s))return null;const v=Number(s);return Number.isSafeInteger(v)?v:null;}
function parseDecimal(s){s=String(s??'').trim().replace(/[\u00a0\u202f ]/g,'').replace('−','-').replace(',','.');if(!/^[+-]?\d{1,10}(?:\.\d{1,6})?$/.test(s))return null;const [a,b='']=s.split('.'),d=10**b.length,n=Number(a)*d+(a.startsWith('-')?-1:1)*Number(b);if(!Number.isSafeInteger(n))return null;return rat(n,d);}
export function check(q,inputs){
 const a=Array.isArray(inputs)?inputs:[inputs];
 if(q.kind==='compare'){if(!['<','>','='].includes(a[0]))return {valid:false,correct:false,message:'Выберите знак сравнения.'};return {valid:true,correct:a[0]===q.answer};}
 if(q.kind==='pair'){const p=a.map(parseIntExact);if(p.length!==2||p.some(x=>x===null))return {valid:false,correct:false,message:'Заполните обе клетки целыми числами.'};return {valid:true,correct:p.every((x,i)=>x===q.answer[i])};}
 if(q.kind==='fraction'){const n=parseIntExact(a[0]),d=q.answer[1]===1&&String(a[1]??'').trim()===''?1:parseIntExact(a[1]);if(n===null||d===null||d<=0)return {valid:false,correct:false,message:'Введите числитель и положительный знаменатель.'};const z=rat(n,d),correct=z[0]===q.answer[0]&&z[1]===q.answer[1];return {valid:true,correct,reduce:correct&&gcd(n,d)>1};}
 const x=q.kind==='decimal'?parseDecimal(a[0]):(parseIntExact(a[0])===null?null:rat(parseIntExact(a[0])));
 if(!x)return {valid:false,correct:false,message:q.kind==='decimal'?'Введите число, дробную часть отделите запятой.':'Введите целое число.'};
 return {valid:true,correct:x[0]===q.answer[0]&&x[1]===q.answer[1]};
}
export function answerInputs(q){if(q.kind==='fraction'||q.kind==='pair')return q.answer.map(String);if(q.kind==='compare')return [q.answer];return [q.kind==='decimal'?decimal(q.answer):String(q.answer[0])];}
// Зерно перемешивается: иначе соседние задания берут один и тот же поток чисел (a + b, затем b + c).
const mix=x=>{x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
export function printTasks(id,count,number=1,seed=1){
 if(![20,40,60].includes(count)||!Number.isInteger(number)||number<1||number>10)throw Error('Выбери 20, 40 или 60 примеров и от 1 до 10 вариантов.');
 if(!rules.has(id))throw Error('Выбери тему.');const rng=random(seed),out=[],used=new Set();let repeated=false;
 for(let v=0;v<number;v++){const batch=[],inside=new Set();let tries=0;while(batch.length<count){const q=task(id,mix(Math.floor(rng()*4294967296)));if(used.has(q.key)||inside.has(q.key)){tries++;if(tries<1000)continue;
  // Small finite domains (one multiplication table, sums within 10).
  used.clear();inside.clear();repeated=true;tries=0;if(batch.length&&batch[batch.length-1].key===q.key)continue;
 }used.add(q.key);inside.add(q.key);batch.push(q);tries=0;}
 out.push(batch);}
 return {variants:out,repeated};
}
export function mixedTasks(grade,count=20,seed=1){if(!CLASSES[grade-1])throw Error('Выбери класс.');const rng=random(seed),list=[],used=new Set(),themes=CLASSES[grade-1];while(list.length<count){const t=themes[list.length%themes.length],q=task(t.id,mix(Math.floor(rng()*4294967296)));if(!used.has(q.key)){used.add(q.key);list.push(q);}}return list;}
export function progressStep(progress,q,correct){
 const a={...progress},p=a[q.id]||{done:0,right:0,weak:[]},weak=(Array.isArray(p.weak)?p.weak:[]).filter(x=>x.key!==q.key);
 if(!correct)weak.push({seed:q.seed,key:q.key});
 a[q.id]={done:p.done+1,right:p.right+(correct?1:0),weak:weak.slice(-100)};return a;
}
export function weakTasks(progress,id){return (progress[id]?.weak||[]).map(x=>task(id,x.seed));}
