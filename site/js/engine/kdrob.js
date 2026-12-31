// Точный расчёт. Числа в виде n/d, d > 0. Все вычисления на BigInt.
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a); b=abs(b); while(b) [a,b]=[b,a%b]; return a;};
const fail=t=>{throw new Error(t);};
export function fraction(n,d=1n){
  n=BigInt(n); d=BigInt(d);
  if(!d) fail('Знаменатель не может быть равен нулю.');
  if(d<0n){ n=-n; d=-d; }
  const g=gcd(n,d); return {n:n/g,d:d/g};
}
const digits=s=>{if(s.length>12) fail('В одном числе можно ввести не больше 12 цифр.');return BigInt(s||'0');};
const pow=k=>10n**BigInt(k);
const norm=s=>String(s).trim().replace(/[−–\u2014\u2011\u2012]/g,'-').replace(/\u00a0/g,' ');
const group=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
export function format(n,d,mixed=false){
  n=BigInt(n);d=BigInt(d);
  if(d<0n){n=-n;d=-d;}
  const sign=n<0n?['−']:[]; n=abs(n);
  if(d===1n)return [...sign,group(n)];
  if(mixed&&n>=d){const w=n/d,c=n%d;return c?[...sign,{w:group(w),c:group(c),z:group(d)}]:[...sign,group(w)];}
  return [...sign,{c:group(n),z:group(d)}];
}
const fmt=(r,m=false)=>format(r.n,r.d,m);
const join=(...a)=>a.flat();
const eq=(...a)=>a.flatMap((r,i)=>i?[' = ',...r]:r);
const par=(r,b)=>b.n<0n?['(',...r,')']:r;
const sign={'+':' + ','-':' − ','*':' · ','/':' : '};
const binary=(a,op,b)=>join(fmt(a),[sign[op]],par(fmt(b),b));
const raw=(n,d)=>({n,d});
const decimalInput=(whole,part,period)=>{
  digits(whole+part+period);
  const base=digits(whole||'0')*pow(part.length)+digits(part);
  if(!period)return {n:base,d:pow(part.length)};
  return {n:base*(pow(period.length)-1n)+digits(period),d:pow(part.length)*(pow(period.length)-1n)};
};
export function decimal(n,d,limit=400) {
  const r=fraction(n,d);n=abs(r.n);d=r.d;
  let text=(r.n<0n?'−':'')+group(n/d), rem=n%d, tail='';
  if(!rem)return {text,exact:true};
  const seen=new Map();
  while(rem){
    if(seen.has(rem)){const i=seen.get(rem);return {text:text+','+tail.slice(0,i)+'('+tail.slice(i)+')',exact:true};}
    if(tail.length===limit)return {text:text+','+tail+'…',exact:false};
    seen.set(rem,tail.length);rem*=10n;tail+=String(rem/d);rem%=d;
  }
  return {text:text+','+tail,exact:true};
}
// Косая черта между двумя целыми без пробелов обозначает дробь;
// с пробелами – деление. Для деления двух дробей лучше использовать двоеточие.
function tokenize(s){
  s=norm(s);
  if(!s)fail('Введите число или пример.');
  if(s.length>700)fail('Пример слишком длинный.');
  const tokens=[];
  while(s){
    let m;
    if((m=s.match(/^\s+/))){s=s.slice(m[0].length);continue;}
    if((m=s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.,])/))){
      const [w,c,d]=m.slice(1).map(digits);
      if(!d)fail('Знаменатель не может быть равен нулю.');
      if(c>=d)fail('В смешанном числе числитель меньше знаменателя.');
      tokens.push({kind:'num',n:w*d+c,d,show:[{w:group(w),c:group(c),z:group(d)}],type:'mixed'});
    }else if((m=s.match(/^(\d+)\/(\d+)(?![\d.,])/))){
      const [n,d]=m.slice(1).map(digits);if(!d)fail('Знаменатель не может быть равен нулю.');tokens.push({kind:'num',n,d,show:[{c:group(n),z:group(d)}],type:'fraction'});
    }else if((m=s.match(/^(\d*)[.,](\d*)(?:\((\d+)\))?/))){
      if(!m[2]&&!m[3])fail('После запятой нужны цифры.');
      const r=decimalInput(m[1],m[2],m[3]||'');
      tokens.push({kind:'num',...r,show:[m[0].replace('.',',')],type:m[3]?'period':'decimal',parts:m.slice(1)});
    }else if((m=s.match(/^\d+/))){const n=digits(m[0]);tokens.push({kind:'num',n,d:1n,show:[group(n)],type:'whole'});}
    else if((m=s.match(/^[+\-*/:÷·×()]/))){tokens.push({kind:({'÷':'/',':':'/','·':'*','×':'*'})[m[0]]||m[0]});}
    else fail('Используйте цифры, дроби, скобки и знаки действий.');
    s=s.slice(m[0].length);
  }
  return tokens;
}
function parse(s){
  const t=tokenize(s);let i=0,count=0,depth=0;
  const at=()=>t[i]?.kind;
  const chain=(ops,next)=>{let a=next();while(at()&&ops.includes(at())){const index=i,op=t[i++].kind;if(++count>12)fail('В примере может быть не больше 12 действий.');a={op,a,b:next(),depth,index};}return a;};
  const sum=()=>chain(['+','-'],()=>chain(['*','/'],atom));
  function atom(){
    if(at()==='+'||at()==='-'){const index=i,op=t[i++].kind;return {op:op==='-'?'neg':'pos',a:atom(),depth,index};}
    if(at()==='num')return t[i++];
    if(at()==='('){i++;depth++;const a=sum();depth--;if(at()!==')')fail('Не хватает закрывающей скобки.');i++;return a;}
    fail('Не хватает числа.');
  }
  const tree=sum();if(i<t.length)fail('Проверьте скобки и знаки между числами.');
  return {tree,count};
}
const step=(steps,title,lines,note)=>steps.push({title,lines,note});
function reduceStep(n,d,steps){
  const r=fraction(n,d);
  if(d<0n){n=-n;d=-d;}
  const g=gcd(n,d);
  if(g>1n)step(steps,'Сокращаем дробь',[eq(format(n,d),fmt(r))],`Числитель и знаменатель делим на ${group(g)}.`);
  return r;
}
function evaluate(node,steps,neg=false){
  if(node.kind==='raw')return neg?raw(-node.n,node.d):node;
  if(node.kind==='num'){
    const n=neg?-node.n:node.n,d=node.d;
    let shown=neg?['−',...node.show]:node.show;
    if(node.type==='mixed'){
      const w=abs(n)/d,c=abs(n)%d;
      step(steps,'Переводим смешанное число',[eq(shown,[...(neg?['−']:[]),{c:`${group(w)} · ${group(d)} + ${group(c)}`,z:group(d)}],format(n,d))],'Умножаем целую часть на знаменатель и прибавляем числитель.');
    }else if(node.type==='decimal'||node.type==='period'){
      const [w,p,rep]=node.parts;
      const txt=node.type==='period'?'Из числа с одним периодом вычитаем число до периода. В знаменателе пишем девятки для периода и нули для цифр до периода.':'В знаменателе пишем единицу и столько нулей, сколько цифр после запятой.';
      let expr=format(n,d);
      if(rep){const a=BigInt((w||'0')+(p||'')+rep),b=BigInt((w||'0')+(p||''));expr=[...(neg?['−']:[]),{c:group(a)+' − '+group(b),z:group(d)}];}
      step(steps,'Записываем обыкновенную дробь',[rep?eq(shown,expr,format(n,d)):eq(shown,format(n,d))],txt);
    }
    // Сохраняем исходный знаменатель до действия, чтобы был виден общий знаменатель.
    return raw(n,d);
  }
  if(node.op==='neg'||node.op==='pos'){
    const r=evaluate(node.a,steps,neg!==(node.op==='neg'));
    if(node.a.kind==='raw'&&node.op==='neg')step(steps,'Меняем знак',[eq(join(['−('],fmt(node.a),[')']),fmt(r))],'Минус меняет знак числа.');
    return r;
  }
  const a=evaluate(node.a,steps), b=evaluate(node.b,steps);
  let n,d;
  if(node.op==='+'||node.op==='-'){
    d=a.d/gcd(a.d,b.d)*b.d;
    const u=d/a.d,v=d/b.d,p=a.n*u,q=b.n*v;
    if(a.d!==b.d){
      const convert=(r,k,N)=>eq(fmt(r),[...(r.n<0n?['−']:[]),{c:group(abs(r.n))+' · '+group(k),z:group(r.d)+' · '+group(k)}],format(N,d));
      step(steps,'Приводим к общему знаменателю',[convert(a,u,p),convert(b,v,q)],`Общий знаменатель: ${group(d)}. Дополнительные множители: ${group(u)} и ${group(v)}.`);
    }
    n=node.op==='+'?p+q:p-q;
    step(steps,node.op==='+'?'Складываем числители':'Вычитаем числители',[eq(join(format(p,d),[sign[node.op]],par(format(q,d),raw(q,d))),format(n,d))],'Знаменатель не меняется.');
  }else{
    let x=a.n,y=b.n,u=a.d,v=b.d;
    if(node.op==='/'){
      if(!y)fail('На ноль делить нельзя.');
      const inv=raw(y<0n?-v:v,abs(y));
      step(steps,'Заменяем деление умножением',[eq(binary(a,'/',b),binary(a,'*',inv))],'Переворачиваем вторую дробь.');
      y=inv.n;v=inv.d;
    }
    n=x*y;d=u*v;
    const expression=[...(n<0n?['−']:[]),{c:group(abs(x))+' · '+group(abs(y)),z:group(u)+' · '+group(v)}];
    step(steps,'Умножаем числители и знаменатели',[eq(binary(raw(x,u),'*',raw(y,v)),expression,format(n,d))],'Числитель умножаем на числитель, знаменатель на знаменатель.');
  }
  const r=reduceStep(n,d,steps);
  if(!neg)return r;
  step(steps,'Меняем знак',[eq(join(['−('],fmt(r),[') ']),format(-r.n,r.d))],'Минус перед скобками меняет знак числа.');
  return raw(-r.n,r.d);
}
export function solve(expr){
  const {tree,count}=parse(expr);const steps=[];
  const values=new Map(),nodes=[];
  function collect(u){if(u.kind){values.set(u,evaluate(u,steps));return;}nodes.push(u);collect(u.a);if(u.b)collect(u.b);}
  collect(tree);
  let action=0;
  const priority=u=>u.op==='neg'||u.op==='pos'?3:u.op==='*'||u.op==='/'?2:1;
  while(nodes.length){
    const ready=nodes.filter(u=>values.has(u.a)&&(!u.b||values.has(u.b))).sort((a,b)=>b.depth-a.depth||priority(b)-priority(a)||a.index-b.index);
    if(!ready.length)fail('Проверьте порядок действий.');
    const u=ready[0],a={kind:'raw',...values.get(u.a)},b=u.b?{kind:'raw',...values.get(u.b)}:undefined;
    if(u.b&&count>1)step(steps,'Действие '+ (++action),[binary(a,u.op,b)],'Выполняем действие.');
    values.set(u,evaluate({...u,a,b},steps));nodes.splice(nodes.indexOf(u),1);
  }
  const q=values.get(tree);const r=reduceStep(q.n,q.d,steps);
  if(!steps.length)step(steps,r.d===1n?'Целое число':'Дробь уже сокращена',[fmt(r)],r.d===1n?'Дробная часть равна нулю.':'Общих делителей, кроме 1, нет.');
  if(abs(r.n)>=r.d&&r.d>1n)step(steps,'Выделяем целую часть',[eq(fmt(r),fmt(r,true))],`${group(abs(r.n))} : ${group(r.d)} = ${group(abs(r.n)/r.d)} (остаток ${group(abs(r.n)%r.d)}).`);
  return {...r,steps,decimal:decimal(r.n,r.d),count};
}
export function readNumber(text){
  const {tree,count}=parse(norm(text).replace(/^(\s*[+-]?\d+)\s*\/\s*(\d+)$/,'$1/$2'));
  if(count)fail('Введите одно число.');
  const r=evaluate(tree,[]);return fraction(r.n,r.d);
}
export function fromFields(whole,num,den){
  whole=norm(whole);num=norm(num);den=norm(den);
  const valid=s=>/^[+-]?\d{1,12}$/.test(s);
  if(whole&&!valid(whole))fail('Введите целую часть, не больше 12 цифр.');
  if(!num&&!den){if(!whole)fail('Введите дробь.');return whole;}
  if(!valid(num)||!/^\d{1,12}$/.test(den))fail('Введите целые числитель и знаменатель (до 12 цифр).');
  if(BigInt(den)===0n)fail('Знаменатель не может быть равен нулю.');
  if(!whole)return num+'/'+den;
  if(BigInt(num)<0n)fail('У смешанного числа знак пишите перед целой частью.');
  if(BigInt(num)>=BigInt(den))fail('В смешанном числе числитель меньше знаменателя.');
  return whole+' '+num.replace(/^\+/,'')+'/'+den;
}
const cmp=(a,b)=>{const k=a.n*b.d-b.n*a.d;return k<0n?-1:k>0n?1:0;};
export function compare(inputs){
  if(inputs.length<2||inputs.length>6)fail('Введите от двух до шести дробей.');
  const sorted=inputs.map(input=>({input,...readNumber(input)})).sort(cmp),steps=[];
  const d=sorted.reduce((r,q)=>r/gcd(r,q.d)*q.d,1n);
  step(steps,'Приводим к общему знаменателю',sorted.map(q=>eq(fmt(q),format(q.n*(d/q.d),d))),`Общий знаменатель: ${group(d)}. Сравниваем числители.`);
  return {sorted,steps};
}
export function portion(number,part,inverse=false){
  readNumber(number);readNumber(part);
  const r=solve('('+number+') '+(inverse?':':'·')+' ('+part+')');
  return r;
}
const plain=r=>r.d===1n?String(r.n):r.n+'/'+r.d;
export function train(){
  const list=[], seen=new Set();
  const add=expr=>{
    if(seen.has(expr))return;seen.add(expr);
    const r=solve(expr),a=plain(r),wrong=[fraction(r.n+r.d,r.d),fraction(r.n-r.d,r.d),fraction(r.n+1n,r.d),fraction(r.n-1n,r.d)].map(plain).filter(x=>x!==a);
    const choices=[a,...new Set(wrong)].slice(0,4);
    const at=list.length%4;choices.splice(at,0,choices.shift());
    list.push({expr,answer:a,choices});
  };
  for(let k=2;k<=27;k++){
    const a=1+k%4,b=2+k%5,c=k+3,d=k+5;
    for(const op of ['+','−','·',':'])add(a+'/'+c+' '+op+' '+b+'/'+d);
    if(k%2===0)add('('+a+'/'+c+' + '+b+'/'+d+') · 2');
  }
  return list;
}
