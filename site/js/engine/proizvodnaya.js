import { chislo, drob, plus, umn, delit, chislom } from './schet.js';

// В дереве первый элемент – знак операции. Числа храним точными дробями.
const N = n => ['#', Array.isArray(n) ? n : drob(BigInt(n))];
const X = ['x'], one = N(1), zero = N(0), neg = N(-1);
const num = a => a[0] === '#';
const is = (a,n) => num(a) && a[1][1] === 1n && a[1][0] === BigInt(n);
const depends = a => a[0] === 'x' || (!num(a) && a.slice(1).some(depends));
const fail = t => { throw new Error(t); };
const funcs = ['arcsin','arccos','arctg','sqrt','sin','cos','ctg','tg','ln','lg'];
const aliases = {'√':'sqrt','π':'pi','х':'x','−':'-','–':'-','·':'*','×':'*',':':'/'};
export function parse(s) {
  if (!s.trim()) fail('Введите функцию от x.');
  if (s.length > 120) fail('Оставьте до 120 знаков.');
  const tokens = [];
  for (let t = s.toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^'+[...m].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')); t;) {
    const m = /^(\s+|\d+(?:[.,]\d+)?|[.,]\d+|arcsin|arccos|arctg|sqrt|sin|cos|ctg|tg|ln|lg|pi|.)/u.exec(t)[0];
    t = t.slice(m.length);
    if (!m.trim()) continue;
    const k = aliases[m] || m;
    if (/^(?:\d|[.,]\d)/.test(k)) {
      if (!chislo(k)) fail('В числе допустимо до 12 цифр с каждой стороны запятой.');
      if (Array.isArray(tokens.at(-1))) fail('Между числами нужен знак действия.');
      tokens.push(N(chislo(k)));
    } else if (funcs.includes(k) || ['pi','x','e','+','-','*','/','^','(',')'].includes(k)) tokens.push(k);
    else fail('Непонятный знак «'+m+'».');
  }
  let i = 0;
  function read(min=0,bare=false) {
    let k = tokens[i++], a;
    if (!k) fail('Не хватает числа, x или скобки в конце.');
    if (Array.isArray(k)) a=k;
    else if (k==='(') {
      a=read();
      if (tokens[i++]!==')') fail('Закройте скобку «)».');
    } else if (k==='-' || k==='+') a=k==='-' ? ['~',read(3)] : read(3);
    else if (funcs.includes(k)) {
      // Скобки ограничивают аргумент. Без них sin 2x читается как sin(2x).
      if (tokens[i]==='(') {
        i++; a=[k,read()];
        if (tokens[i++]!==')') fail('После аргумента нужна «)».');
      } else a=[k,read(2.5,true)];
    } else if (['x','e','pi'].includes(k)) a=[k];
    else fail('Перед знаком «'+k+'» не хватает выражения.');
    while (i<tokens.length && tokens[i]!==')') {
      const op=tokens[i], level={'+':1,'-':1,'*':2,'/':2,'^':4}[op] || 2.5;
      if(level<min||(!bare&&min===2.5&&level===2.5)) break;
      if(level!==2.5) i++;
      a=[level===2.5?'*':op,a,read(level===4?4:level+0.5)];
    }
    return a;
  }
  const a=read();
  if(i!==tokens.length) fail('Лишняя скобка «)».');
  return a;
}

const key = a => JSON.stringify(a,(_,v)=>typeof v==='bigint'?String(v):v);
function power(a,b) {
  if(is(a,0) && num(b) && b[1][0]<=0n) fail('Ноль нельзя возвести в такую степень.');
  if(is(b,0)||is(a,1)) return one;
  if(is(b,1)) return a;
  if(a[0]==='^' && num(a[2]) && a[2][1][1]===1n && num(b) && b[1][1]===1n)
    return power(a[1],N(umn(a[2][1],b[1])));
  if(num(a)&&num(b)&&b[1][1]===1n && Math.abs(chislom(b[1]))<=32 && String(a[1]).length<40) {
    const n=b[1][0], [p,q]=n<0n?[...a[1]].reverse():a[1];
    return N(drob(p**(n<0n?-n:n),q**(n<0n?-n:n)));
  }
  return ['^',a,b];
}
const unpack = (a,k) => a[0]===k?a.slice(1):[a];
function mul(...args) {
  let c=one[1];
  const factors=new Map();
  function put(a) {
    if(num(a)) { c=umn(c,a[1]); return; }
    if(a[0]==='*') { a.slice(1).forEach(put); return; }
    if(a[0]==='/') {
      put(a[1]);
      for(const v of unpack(a[2],'*')) {
        if(num(v)) c=delit(c,v[1]);
        else if(v[0]==='^'&&num(v[2])&&v[2][1][1]===1n) put(power(v[1],N(-v[2][1][0])));
        else put(power(v,neg));
      }
      return;
    }
    let b=a,n=1n;
    if(a[0]==='^' && num(a[2]) && a[2][1][1]===1n) { b=a[1]; n=a[2][1][0]; }
    const id=key(b);
    factors.set(id,[b,n+(factors.get(id)?.[1]||0n)]);
  }
  args.forEach(put);
  if(!c[0]) return zero;
  const top=[],bottom=[];
  for(const [b,n] of factors.values()) if(n) (n>0n?top:bottom).push(power(b,N(n>0n?n:-n)));
  if(bottom.length && c[1]!==1n) {
    bottom.unshift(N(c[1]));
    c=drob(c[0]);
  }
  if(!is(N(c),1)||!top.length) top.unshift(N(c));
  const prod=l=>l.length===1?l[0]:['*',...l];
  return bottom.length?['/',prod(top),prod(bottom)]:prod(top);
}
function add(...args) {
  const terms=new Map();
  function put(a,c=one[1]) {
    if(a[0]==='+') { a.slice(1).forEach(v=>put(v,c)); return; }
    const l=unpack(a,'*');
    if(num(l[0])) c=umn(c,l.shift()[1]);
    if(l.length===1 && l[0][0]==='+') { put(l[0],c); return; }
    const id=l.map(key).sort().join('|');
    terms.set(id,[plus(terms.get(id)?.[0]||zero[1],c),l]);
  }
  args.forEach(v=>put(v));
  const l=[...terms.values()].filter(([c])=>c[0]).map(([c,m])=>mul(N(c),...m));
  return l.length>1?['+',...l]:l[0]||zero;
}
function div(a,b) {
  if(is(b,0)) fail('На ноль делить нельзя.');
  if(num(b)) return mul(a,N(delit(one[1],b[1])));
  return mul(['/',a,b]);
}
function fn(k,a) {
  if(k==='ln'&&a[0]==='e') return one;
  if(num(a)) {
    const x=chislom(a[1]);
    if((['ln','lg'].includes(k)&&x<=0)||(k==='sqrt'&&x<0)||(['arcsin','arccos'].includes(k)&&Math.abs(x)>1)|| (k==='ctg'&&!x))
      fail('Проверьте аргумент функции '+k+'.');
    if(!x && ['sin','tg','arcsin','arctg','sqrt'].includes(k)) return zero;
    if(!x && k==='cos') return one;
    if(x===1&&['ln','lg'].includes(k)) return zero;
  }
  return [k,a];
}
function simplify(t) {
  if(num(t)||t.length===1) return t;
  const [k,...rest]=t, [a,b]=rest.map(simplify);
  switch(k) {
    case '~': return mul(neg,a);
    case '+': return add(a,b);
    case '-': return add(a,mul(neg,b));
    case '*': return mul(a,b);
    case '/': return div(a,b);
    case '^': return power(a,b);
    default: return fn(k,a);
  }
}

const frac = ([p,q]) => (q===1n?String(p):p+'/'+q).replace('-','−');
export function show(t,parent=0) {
  const [k,a,b]=t;
  let s,prec=6;
  if(num(t)) { s=frac(a); prec=a[0]<0n?3:a[1]!==1n?2:6; }
  else if(k==='pi') s='π';
  else if(!a) s=k;
  else if(k==='~') { s='−'+show(a,4);prec=3; }
  else if(k==='+'||k==='-') {
    prec=1;
    s=t.slice(1).map((v,i)=>{
      const z=show(v,k==='-'&&i?2:1);
      return !i?z:k==='-'?' − '+(z.startsWith('−')?'('+z+')':z):z.startsWith('−')?' − '+z.slice(1):' + '+z;
    }).join('');
  } else if(k==='*') {
    prec=2;
    const l=t.slice(1);
    s=is(l[0],-1)?(l.shift(),'−'):'';
    s+=l.map((v,i)=>(i && !(i===1&&num(l[0])&&l[0][1][1]===1n&&['x','pi','e'].includes(v[0]==='^'?v[1][0]:v[0]))?' · ':'')+show(v, i?3:2)).join('');
  } else if(k==='/') {
    prec=2;
    s=show(a,3)+'/'+show(b,4);
  }
  else if(k==='^') { prec=5; s=show(a,6)+'<sup>'+show(b)+'</sup>'; }
  else s=(k==='sqrt'?'√':k)+'('+show(a)+')';
  return prec<parent?'('+s+')':s;
}

function derivative(t,steps) {
  const [k,u,v]=t;
  let d,rule;
  const sub=a=>derivative(a,steps);
  if(!depends(t)) { d=zero; rule='Постоянная'; }
  else if(k==='x') { d=one; rule='Производная x'; }
  else if(k==='~') { d=mul(neg,sub(u)); rule='Сохраняем минус'; }
  else if(k==='+'||k==='-') {
    const a=sub(u),b=sub(v);
    d=add(a,k==='+'?b:mul(neg,b)); rule=k==='+'?'Складываем производные':'Разность производных';
  } else {
    const a=simplify(u),b=v&&simplify(v);
    if(k==='*') {
      if(!depends(u)||!depends(v)) {
        d=depends(u)?mul(b,sub(u)):mul(a,sub(v)); rule='Выносим постоянный множитель '+show(depends(u)?b:a);
      } else {
        const du=sub(u),dv=sub(v);
        d=add(mul(du,b),mul(a,dv));
        rule='Произведение u′ · v + u · v′, где u = '+show(u)+', v = '+show(v)+
          '. Подставляем '+show(['+',['*',du,b],['*',a,dv]]);
      }
    } else if(k==='/') {
      if(!depends(v)) { d=div(sub(u),b); rule='Делим производную числителя на '+show(b); }
      else {
        const du=sub(u),dv=sub(v),den=power(b,N(2));
        d=div(add(mul(du,b),mul(neg,a,dv)),den);
        rule='Частное (u′ · v − u · v′)/v<sup>2</sup>, где u = '+show(u)+', v = '+show(v)+
          '. Подставляем '+show(['/', ['-', ['*',du,b], ['*',a,dv]],den]);
      }
    } else if(k==='^') {
      if(!depends(v)) {
        d=is(b,0)?zero:mul(b,power(a,add(b,neg)),sub(u));
        rule=is(b,0)?'Нулевая степень': 'Степень с показателем '+show(b)+(u[0]==='x'?'':', умножаем на ('+show(u)+')′');
      } else if(!depends(u)) {
        d=is(a,0)?zero:mul(power(a,b),fn('ln',a),sub(v));
        rule='Показательная функция с основанием '+show(a)+', показатель '+show(b);
      } else {
        d=mul(power(a,b),add(mul(sub(v),fn('ln',a)),div(mul(b,sub(u)),a)));
        rule='При положительном основании берём логарифм степени и дифференцируем '+show(mul(b,fn('ln',a)));
      }
    } else {
      const da=sub(u), sq=x=>power(x,N(2));
      const outer={
        sin:()=>fn('cos',a),cos:()=>mul(neg,fn('sin',a)),
        tg:()=>div(one,sq(fn('cos',a))),ctg:()=>div(neg,sq(fn('sin',a))),
        sqrt:()=>div(one,mul(N(2),fn('sqrt',a))),ln:()=>div(one,a),
        lg:()=>div(one,mul(a,fn('ln',N(10)))),
        arcsin:()=>div(one,fn('sqrt',add(one,mul(neg,sq(a))))),
        arccos:()=>div(neg,fn('sqrt',add(one,mul(neg,sq(a))))),
        arctg:()=>div(one,add(one,sq(a)))
      }[k]();
      d=mul(outer,da);
      rule=u[0]==='x'?'По таблице':'Сложная функция, внешняя даёт '+show(outer)+', умножаем на ('+show(u)+')′ = '+show(da);
    }
  }
  const line='('+show(t)+')′ = '+show(d);
  if(!steps.has(line)) steps.set(line,rule);
  return d;
}

const multipleOfPi=x=>Math.abs(x)<1e6 && x===Math.round(x/Math.PI)*Math.PI;
const math={sin:x=>multipleOfPi(x)?0:Math.sin(x),cos:x=>multipleOfPi(x-Math.PI/2)?0:Math.cos(x),
  tg:x=>multipleOfPi(x)?0:Math.tan(x),ctg:x=>math.cos(x)/math.sin(x),
  ln:Math.log,lg:Math.log10,sqrt:Math.sqrt,arcsin:Math.asin,arccos:Math.acos,arctg:Math.atan};
export function value(t,x) {
  const k=t[0];
  if(num(t)) return chislom(t[1]);
  if(k==='x') return x;
  if(k==='e') return Math.E;
  if(k==='pi') return Math.PI;
  const l=t.slice(1).map(a=>value(a,x)),[a,b]=l;
  if(!l.every(Number.isFinite)) return NaN;
  switch(k) {
    case '+': return l.reduce((s,n)=>s+n);
    case '-': return a-b;
    case '~': return -a;
    case '*': return l.reduce((s,n)=>s*n);
    case '/': return a/b;
    case '^': return (a===0&&b===0)||(a<0&&depends(t[2]))?NaN:a**b;
    case 'tg': if(Math.abs(Math.cos(a))<1e-14) return NaN; break;
    case 'ctg': if(Math.abs(Math.sin(a))<1e-14) return NaN; break;
  }
  return math[k](a);
}
export function solve(s) {
  const f=parse(s),steps=new Map();
  simplify(f);
  function check(a) {
    if(num(a)||a.length===1) return;
    if(!depends(a) && !Number.isFinite(value(a,0))) fail('Проверьте область определения или уменьшите числа.');
    if(a[0]==='^' && !depends(a[1]) && depends(a[2]) && value(a[1],0)<=0)
      fail('Для переменного показателя нужно положительное основание.');
    a.slice(1).forEach(check);
  }
  check(f);
  const d=derivative(f,steps);
  return {f,d,formula:show(d),steps:[...steps].map(([line,rule])=>[rule,line])};
}
const fmt = n => String(+n.toPrecision(10)).replace('.',',').replace(/-/g,'−');
export function tangent({f,d},s) {
  const a=parse(s);
  if(depends(a)) fail('Вместо x введите число, дробь или π.');
  const x=value(a,0), y=value(f,x), k=value(d,x);
  const intercept=y-k*x;
  const b=Math.abs(intercept)<Number.EPSILON*4*Math.abs(y)?0:intercept;
  if(!Number.isFinite(x)) fail('Проверьте координату точки.');
  if(!Number.isFinite(y)) fail('При таком x значение функции не удалось вычислить. Проверьте область определения.');
  if(!Number.isFinite(k)) fail('В этой точке формула не даёт конечного наклона. Проверьте производную по определению.');
  if(!Number.isFinite(b)||Math.max(...[x,y,k,b].map(Math.abs))>1e14) fail('Слишком большие значения. Выберите другую точку.');
  const approx=b!==intercept||[x,y,k,b].some(n=>+n.toPrecision(10)!==n);
  const relation=n=>+n.toPrecision(10)===n?' = ':' ≈ ';
  const line=!k?fmt(y):(k===1?'':k===-1?'−':fmt(k))+'x'+(!b?'':(b<0?' − ':' + ')+fmt(Math.abs(b)));
  return {x,y,k,b,line,answer:'f('+fmt(x)+')'+relation(y)+fmt(y)+', f′('+fmt(x)+')'+relation(k)+fmt(k),
    note:approx?'Числа округлены до 10 значащих цифр.':''};
}

// Массив коэффициентов в порядке возрастания степени. Раскрываем скобки
// независимо от записи символьной производной, включая сокращение старших членов.
function polynomial(t) {
  const [k,a,b]=t;
  if(num(t)) return [a];
  if(k==='x') return [zero[1],one[1]];
  if(!['~','+','-','*','/','^'].includes(k)) return null;
  const u=polynomial(a),v=b?polynomial(b):[neg[1]];
  if(!u||!v) return null;
  function product(l,r) {
    if(l.length+r.length>34 || [...l,...r].some(c=>String(c).length>160)) return null;
    const w=Array(l.length+r.length-1).fill(zero[1]);
    l.forEach((p,i)=>r.forEach((q,j)=>{w[i+j]=plus(w[i+j],umn(p,q));}));
    return w;
  }
  if(k==='*'||k==='~') return product(u,v);
  if(k==='/') return v.length===1&&v[0][0]?u.map(c=>delit(c,v[0])):null;
  if(k==='^') {
    if(v.length!==1||v[0][1]!==1n||v[0][0]<0n||v[0][0]>32n) return null;
    let p=[one[1]];
    for(let i=0;p&&i<Number(v[0][0]);i++) p=product(p,u);
    return p;
  }
  const w=Array.from({length:Math.max(u.length,v.length)},(_,i)=>plus(u[i]||zero[1],umn(k==='+'?one[1]:neg[1],v[i]||zero[1])));
  while(w.length>1&&!w.at(-1)[0]) w.pop();
  return w;
}
function root(n) {
  if(!n) return 0n;
  let a=n,b=(n+1n)/2n;
  while(b<a) {a=b;b=(a+n/a)/2n;}
  return a;
}
export function stationary({f}) {
  const p=polynomial(f);
  if(!p||p.length>4||p.some(q=>q[1]!==1n)) return {message:'Здесь нужен многочлен до третьей степени с целыми коэффициентами.'};
  if(p.some(q=>String(q[0]).length>100)) return {message:'Уменьшите коэффициенты многочлена.'};
  const [,C=0n,l=0n,h=0n]=p.map(q=>q[0]);
  const A=3n*h,B=2n*l;
  const equation=show(add(mul(N(A),power(X,N(2))),mul(N(B),X),N(C)))+' = 0';
  if(!A&&!B) return {equation,message:C?'Решений нет.':'Подходит любое действительное x.'};
  const D=B*B-4n*A*C;
  const info={equation,detail:A?'D = '+frac([D,1n]):''};
  if(D<0n) return {...info,message:'Действительных корней нет.'};
  const r=root(D);
  const point=(label,x,rational)=>{
    const y=rational?p.reduceRight((s,c)=>plus(umn(s,rational),c),zero[1]):null;
    const n=y?chislom(y):value(f,x);
    return {x,y:n,label:'x '+(y?'= ':'≈ ')+label+(y?', f(x) = '+frac(y):Number.isFinite(n)?', f(x) ≈ '+fmt(n):'')};
  };
  if(!A||r*r===D) {
    const q=!A?[drob(-C,B)]:D?[drob(-B-r,2n*A),drob(-B+r,2n*A)]:[drob(-B,2n*A)];
    return {...info,points:q.map(c=>point(frac(c),chislom(c),c)).sort((a,b)=>a.x-b.x)};
  }
  const q=-0.5*(Number(B)+(B<0n?-1:1)*Math.sqrt(Number(D)));
  const xs=[q/Number(A),Number(C)/q].sort((a,b)=>a-b);
  return {...info,detail:info.detail+', x = ('+frac([-B,1n])+' ± √'+D+')/('+frac([2n*A,1n])+')',
    points:xs.map(x=>point(fmt(x),x))};
}
