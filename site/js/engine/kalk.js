// Разбор выражения без вычисления исходного кода. Точные значения – сокращённые дроби BigInt.
import { drob, plus, minus, umn, delit } from './schet.js';
const Q=(a,b=1n)=>({q:drob(a,b)}), approx=v=>({v}), exact=x=>!!x.q;
const abs=n=>n<0n?-n:n;
const fail=(text,pos)=>{const e=new Error(text);e.pos=pos;throw e;};
const chars={ '−':'-', '×':'*', '·':'*', '÷':'/', ':':'/', '√':'sqrt', 'π':'pi' };
const FUNCTIONS=new Set(['sqrt','root','approx','sin','cos','tg','tan','ctg','cot','asin','acos','atg','atan','actg','acot','arcsin','arccos','arctg','arcctg','ln','lg','log','abs','inv','exp','pow10','sqr','cube']);
function lex(source){
 const out=[];let i=0;
 while(i<source.length){
  if(/\s/.test(source[i])){i++;continue;}
  const rem=source.slice(i), n=/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+−-]?\d+)?/.exec(rem),w=/^(?:pow10|[a-zA-Z]+)/i.exec(rem);
  if(n){out.push({t:'num',v:n[0],p:i});i+=n[0].length;continue;}
  if(w){let v=w[0].toLowerCase();if(!FUNCTIONS.has(v)&&v!=='pi'&&v!=='e')fail('Неизвестная функция или знак.',i);out.push({t:v,p:i});i+=w[0].length;continue;}
  const t=chars[source[i]]??source[i];if(!'+-*/^!%();|'.includes(t)&&t!=='sqrt'&&t!=='pi'&&t!=='²'&&t!=='³')fail('Неизвестный знак.',i);
  out.push({t,p:i});i++;
 }
 out.push({t:'end',p:source.length});return out;
}
function literal(t,pos){
 const [s,exp='0']=t.toLowerCase().replace(',','.').replace('−','-').split('e');const e=Number(exp);
 const [a,b='']=s.split('.');
 if(a.length+b.length>600||!Number.isInteger(e)||Math.abs(e)>1000)fail('Число слишком велико или слишком мало.',pos);
 const num=BigInt((a||'0')+b), d=b.length-e;
 return d>=0?Q(num,10n**BigInt(d)):Q(num*10n**BigInt(-d));
}
function finite(n,pos){if(!Number.isFinite(n))fail('Результат слишком велик или действие не определено.',pos);return approx(n);}
function num(x){
 if(!exact(x))return x.v;
 const [a,b]=x.q;if(a===0n)return 0;
 const A=abs(a).toString(),B=b.toString(),la=Math.min(16,A.length),lb=Math.min(16,B.length);
 const n=Number(A.slice(0,la))/Number(B.slice(0,lb))*10**((A.length-la)-(B.length-lb));return a<0n?-n:n;
}
const isZero=x=>exact(x)?x.q[0]===0n:x.v===0;
function limit(x,pos){if(exact(x)&&(abs(x.q[0]).toString().length>6000||x.q[1].toString().length>6000))fail('Точное число слишком велико для вывода.',pos);return x;}
function basic(op,a,b,p){
 if(op==='/'&&isZero(b))fail('На ноль делить нельзя.',p);
 if(exact(a)&&exact(b)){const f={'+':plus,'-':minus,'*':umn,'/':delit}[op];return limit({q:f(a.q,b.q)},p);}
 const x=num(a),y=num(b);if((x===0&&!isZero(a))||(y===0&&!isZero(b)))fail('Число слишком мало для приближённого вычисления.',p);return finite(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:x/y,p);
}
function pow(a,b,p){
 if(isZero(a)&&isZero(b))fail('Нулевая степень нуля не определена.',p);
 if(exact(a)&&exact(b)&&b.q[1]===1n){
  let n=b.q[0];if(abs(n)>1000n)fail('Для точного результата степень не должна превышать 1000 по модулю.',p);
  if(n<0n&&isZero(a))fail('На ноль делить нельзя.',p);
  if((abs(a.q[0]).toString().length+a.q[1].toString().length)*Number(abs(n))>12000)fail('Точное число слишком велико.',p);
  const e=abs(n),[x,y]=a.q;return limit(n>=0n?Q(x**e,y**e):Q(y**e,x**e),p);
 }
 if(num(a)<0)fail('Степень отрицательного числа с нецелым показателем не определена в действительных числах.',p);
 if(isZero(a)&&num(b)<0)fail('На ноль делить нельзя.',p);
 return finite(Math.pow(num(a),num(b)),p);
}
function nth(n,k){
 if(n<2n||k===1n)return n;
 if(k>BigInt(n.toString(2).length))return null;
 let lo=0n,hi=1n<<BigInt(Math.ceil(n.toString(2).length/Number(k))+1);
 while(lo+1n<hi){const mid=(lo+hi)/2n,v=mid**k;if(v===n)return mid;if(v<n)lo=mid;else hi=mid;}
 return lo**k===n?lo:null;
}
function root(degree,a,p){
 if(isZero(degree))fail('Показатель корня не может быть нулём.',p);
 const d=num(degree),v=num(a);
 if(d<=0||!Number.isInteger(d)||d>1000)fail('Введите целый положительный показатель корня от 1 до 1000.',p);
 if(v<0&&d%2===0)fail('Корень чётной степени из отрицательного числа не определён.',p);
 if(exact(a)){const x=nth(abs(a.q[0]),BigInt(d)),y=nth(a.q[1],BigInt(d));if(x!==null&&y!==null)return Q(a.q[0]<0n?-x:x,y);}
 return finite((v<0?-1:1)*Math.pow(Math.abs(v),1/d),p);
}
function factorial(a,p){
 if(!exact(a)||a.q[1]!==1n||a.q[0]<0n||a.q[0]>170n)fail('Факториал определён для целых чисел от 0 до 170.',p);
 let v=1n;for(let k=2n;k<=a.q[0];k++)v*=k;return Q(v);
}
const pretty=n=>String(n).replace('-','−');
function rationalDecimal([a,b]){
 let d=b,two=0,five=0;
 while(d%2n===0n){two++;d/=2n;}while(d%5n===0n){five++;d/=5n;}
 if(d!==1n)return null;
 const k=Math.max(two,five);if(k>500)return null;
 const s=(abs(a)*10n**BigInt(k)/b).toString().padStart(k+1,'0');
 return (a<0n?'−':'')+(k?s.slice(0,-k)+','+s.slice(-k):s);
}
export const fraction=x=>exact(x)?pretty(x.q[0])+(x.q[1]===1n?'':'/'+x.q[1]):null;
export function decimal(x){
 if(exact(x)){const v=rationalDecimal(x.q);if(v!==null)return {text:v,exact:true};}
 if(exact(x)){
  const [a,b]=x.q,n=abs(a);
  if(n===0n)return {text:'0',exact:true};
  let e=n.toString().length-b.toString().length;
  if(e>=0 ? n<b*10n**BigInt(e) : n*10n**BigInt(-e)<b)e--;
  const k=13-e, N=k>=0?n*10n**BigInt(k):n,D=k>=0?b:b*10n**BigInt(-k);
  let digits=((2n*N+D)/(2n*D)).toString();
  if(digits.length>14){digits=digits.slice(0,14);e++;}
  const sign=a<0n?'−':'';
  if(e>=14||e<-6){const tail=digits.slice(1).replace(/0+$/,'');return {text:sign+digits[0]+(tail?','+tail:'')+'e'+pretty(e),exact:false};}
  if(e<0)return {text:sign+'0,'+'0'.repeat(-e-1)+digits.replace(/0+$/,''),exact:false};
  const tail=digits.slice(e+1).replace(/0+$/,'');return {text:sign+digits.slice(0,e+1)+(tail?','+tail:''),exact:false};
 }
 const n=num(x);
 if(!Number.isFinite(n))return {text:'Слишком велико для десятичной записи',exact:false};
 // 14 значащих цифр; чистим нули только до экспоненты.
 const [a,b]=n.toPrecision(14).split('e'),s=a.includes('.')?a.replace(/0+$/,'').replace(/\.$/,''):a;
 return {text:pretty(s).replace('.',',')+(b?'e'+b.replace('-','−'):''),exact:false};
}
export const mixed=x=>{
 if(!exact(x))return null;
 const [a,b]=x.q,m=abs(a)/b,r=abs(a)%b;
 return r&&m?(a<0n?'−':'')+m+' '+r+'/'+b:fraction(x);
};
export const display=x=>{const d=decimal(x);return exact(x)&&d.exact?d.text:exact(x)?fraction(x):d.text;};
export const inserted=x=>exact(x)?(x.q[1]===1n?String(x.q[0]):'('+x.q[0]+'/'+x.q[1]+')'):'approx('+String(Number(x.v.toPrecision(14)))+')';
function call(name,args,mode,p){
 let a=args[0],b=args[1];
 if(['root','log'].includes(name)){if(args.length!==2)fail('Нужны два числа через точку с запятой.',p);}
 else if(args.length!==1)fail('Нужно одно число.',p);
 if(name==='approx')return finite(num(a),p);
 if(name==='sqrt')return root(Q(2n),a,p);
 if(name==='root')return root(a,b,p);
 if(name==='abs')return exact(a)?Q(abs(a.q[0]),a.q[1]):approx(Math.abs(a.v));
 if(name==='inv')return basic('/',Q(1n),a,p);
 if(name==='sqr'||name==='cube')return pow(a,Q(name==='sqr'?2n:3n),p);
 if(name==='pow10')return pow(Q(10n),a,p);
 if(name==='exp')return finite(Math.exp(num(a)),p);
 const n=num(a);
 if(['ln','lg','log'].includes(name)){
  if(n<=0||name==='log'&&(n===1||num(b)<=0))fail('Для логарифма нужны положительные числа, основание не равно 1.',p);
  return finite(name==='ln'?Math.log(n):name==='lg'?Math.log10(n):Math.log(num(b))/Math.log(n),p);
 }
 let x=n;
 if(mode==='deg'){
  if(exact(a))x=num({q:[a.q[0]%(360n*a.q[1]),a.q[1]]});
  else x=n%360;
  x*=Math.PI/180;
 }
 if(['sin','cos','tg','tan','ctg','cot'].includes(name)){
  let s=Math.sin(x),c=Math.cos(x);
  if(mode==='deg'){
   const angle=exact(a)?a.q[0]%(360n*a.q[1]):null;
   if(angle!==null&&angle%(90n*a.q[1])===0n){const k=Number((angle/(90n*a.q[1])+4n)%4n);s=[0,1,0,-1][k];c=[1,0,-1,0][k];}
  }
  if(mode==='rad'){const k=x/(Math.PI/2);if(Number.isInteger(k)&&Math.abs(k)<=100000){const j=(k%4+4)%4;s=[0,1,0,-1][j];c=[1,0,-1,0][j];}}
  if(name==='sin')return approx(s);if(name==='cos')return approx(c);
  if((name==='tg'||name==='tan')&&Math.abs(c)<1e-15)fail('Точка слишком близка к месту, где тангенс не определён.',p);
  if((name==='ctg'||name==='cot')&&Math.abs(s)<1e-15)fail('Точка слишком близка к месту, где котангенс не определён.',p);
  return finite(name==='tg'||name==='tan'?s/c:c/s,p);
 }
 let v;
 if(name==='asin'||name==='arcsin')v=Math.asin(n);
 else if(name==='acos'||name==='arccos')v=Math.acos(n);
 else if(name==='atg'||name==='atan'||name==='arctg')v=Math.atan(n);
 else v=Math.atan2(1,n); // арккотангенс: от 0 до π.
 return finite(mode==='deg'?v*180/Math.PI:v,p);
}
function parser(tokens){
 let i=0,depth=0;
 const peek=()=>tokens[i],take=()=>tokens[i++];
 const eat=(t)=>{if(peek().t!==t)fail(t===')'?'Не хватает закрывающей скобки.':'Ожидается другой знак.',peek().p);return take();};
 const starts=t=>t==='num'||t==='pi'||t==='e'||t==='('||t==='|'||FUNCTIONS.has(t);
 const expr=(min=0,stopBar=false)=>{
  if(++depth>150)fail('Слишком много вложенных действий.',peek().p);
  const t=take();let a;
  if(t.t==='num')a={kind:'literal',value:literal(t.v,t.p),p:t.p};
  else if(t.t==='pi'||t.t==='e')a={kind:'literal',value:approx(t.t==='pi'?Math.PI:Math.E),p:t.p};
  else if(t.t==='+'||t.t==='-')a={kind:'unary',op:t.t,a:expr(30,stopBar),p:t.p};
  else if(t.t==='('){a=expr();eat(')');}
  else if(t.t==='|'){a={kind:'fn',name:'abs',args:[expr(0,true)],p:t.p};eat('|');}
  else if(FUNCTIONS.has(t.t)){
   let args=[];
   if(peek().t==='('){take();args=[expr()];while(peek().t===';'){take();args.push(expr());}eat(')');}
   else if(t.t==='sqrt')args=[expr(45,stopBar)];
   else fail('После функции нужна открывающая скобка.',peek().p);
   a={kind:'fn',name:t.t,args,p:t.p};
  }else fail(t.t===')'?'Лишняя закрывающая скобка.':'Ожидается число или функция.',t.p);
  for(;;){
   const q=peek();if(stopBar&&q.t==='|')break;
   if(['!','%','²','³'].includes(q.t)){if(50<min)break;take();a={kind:'post',op:q.t,a,p:q.p};continue;}
   const implicit=starts(q.t)&&(q.t!=='num'||[')', '|', '!', '%', '²', '³'].includes(tokens[i-1]?.t));const op=implicit?'*':q.t;
   const bp={'+':10,'-':10,'*':20,'/':20,'^':40}[op];
   if(bp===undefined||bp<min)break;
   if(!implicit)take();
   const b=expr(op==='^'?bp:bp+1,stopBar);a={kind:'binary',op,a,b,p:q.p};
  }
  depth--;return a;
 };
 const tree=expr();if(peek().t!=='end')fail(peek().t===')'?'Лишняя закрывающая скобка.':'Не хватает знака между числами.',peek().p);return tree;
}
export function calculate(source,{mode='deg'}={}){
 const steps=[];
 try{
  source=String(source);if(!source.trim())fail('Введите выражение.',0);
  if(source.length>600)fail('Выражение слишком длинное (до 600 знаков).',600);
  const ast=parser(lex(source));
  function run(n){
   if(n.kind==='literal')return n.value;
   const step=(text,value)=>{steps.push(text+(exact(value)?' = ':' ≈ ')+display(value));return value;};
   if(n.kind==='unary'){const a=run(n.a);return n.op==='+'?a:step('Меняем знак числа '+display(a),{...basic('*',Q(-1n),a,n.p),percent:a.percent});}
   if(n.kind==='post'){
    const a=run(n.a);
    if(n.op==='%'){const x=basic('/',a,Q(100n),n.p);return {...step(display(a)+' : 100',x),percent:true};}
    if(n.op==='!')return step(display(a)+'!',factorial(a,n.p));
    return step(display(a)+n.op,pow(a,Q(n.op==='²'?2n:3n),n.p));
   }
   if(n.kind==='fn'){const values=n.args.map(run);return step(n.name+'('+values.map(display).join('; ')+')',call(n.name,values,mode,n.p));}
   let a=run(n.a),b=run(n.b);
   if((n.op==='+'||n.op==='-')&&b.percent){b=step('Находим долю от '+display(a)+': '+display(a)+' · '+display(b),basic('*',a,b,n.p));}
   const symbol={'+':'+','-':'−','*':'·','/':':','^':'^'}[n.op];
   const sk=(v,pervoe)=>{const t=display(v);return (/^[−-]/.test(t)&&(!pervoe||n.op==='^'))||(/\//.test(t)&&/[*/^]/.test(n.op))?'('+t+')':t;};
    return step(sk(a,true)+' '+symbol+' '+sk(b),n.op==='^'?pow(a,b,n.p):basic(n.op,a,b,n.p));
  }
  const value=run(ast);return {value,steps,decimal:decimal(value),fraction:fraction(value),mixed:mixed(value)};
 }catch(e){return {error:e.message,pos:(e.pos??0)+1,steps};}
}
export const memoryAdd=(memory,value,subtract=false)=>basic(subtract?'-':'+',memory??Q(0n),value,0);
