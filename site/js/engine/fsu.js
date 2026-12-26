/**
 * fsu.js – формулы сокращённого умножения, чистый ES-модуль.
 * Точный расчёт коэффициентов через BigInt (целые, конечные десятичные и
 * обыкновенные дроби); односимвольные русские/латинские переменные,
 * + − - · * × : /, скобки, неявное умножение, ^0..20 и надстрочные цифры.
 * Деление только на ненулевую числовую константу. Нет eval.
 * Ограничения: 512 знаков, 240 токенов, глубина 40, степень 20, 256
 * одночленов, до 200 цифр в числителе и знаменателе коэффициента.
 * reshit(stroka, rezhim='auto'): auto, raskryt, razlozhit.
 * {otvet,formula (id или null),nazvanie,status:'ok'|'noFormula',
 * rezhim,shagi:[{chto,stroki:[string],poyasnenie}],zapis:[string]}.
 * Формула называется только после точной проверки полиномиального равенства.
 * Не является универсальным факторизатором произвольных многочленов.
 */
const fail=t=>{throw Error(t);};
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t;}return a;}
function Q(c,z=1n){if(!z)fail('На ноль делить нельзя.');if(z<0n){c=-c;z=-z;}const d=gcd(c,z);c/=d;z/=d;if(abs(c).toString().length>200||z.toString().length>200)fail('Слишком большие коэффициенты.');return {c,z};}
const addQ=(a,b)=>Q(a.c*b.z+b.c*a.z,a.z*b.z);
const mulQ=(a,b)=>Q(a.c*b.c,a.z*b.z);
const negQ=a=>({c:-a.c,z:a.z});
const eqQ=(a,b)=>a.c===b.c&&a.z===b.z;
const num=(c,z=1n)=>c===0n?new Map():new Map([['',Q(c,z)]]);
const variable=v=>new Map([[v+':1',Q(1n)]]);
function exponents(k){return k?k.split(',').map(x=>{const [v,n]=x.split(':');return [v,Number(n)];}):[];}
const degree=k=>exponents(k).reduce((n,[,v])=>n+v,0);
function key(ex){return [...ex].filter(([,n])=>n).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([v,n])=>v+':'+n).join(',');}
function mergeKey(a,b){const m=new Map(exponents(a));for(const [v,n] of exponents(b))m.set(v,(m.get(v)||0)+n);const k=key(m);if(degree(k)>20)fail('Степень многочлена больше 20.');return k;}
function put(p,k,q){if(!q.c)p.delete(k);else p.set(k,q);if(p.size>256)fail('Слишком много одночленов.');}
function A(a,b){const p=new Map(a);for(const [k,v] of b)put(p,k,addQ(p.get(k)||Q(0n),v));return p;}
const N=a=>new Map([...a].map(([k,v])=>[k,negQ(v)]));
const S=(a,b)=>A(a,N(b));
function M(a,b){const p=new Map();for(const [k,v] of a)for(const [l,w] of b){const t=mergeKey(k,l);put(p,t,addQ(p.get(t)||Q(0n),mulQ(v,w)));}return p;}
function P(a,n){if(!Number.isInteger(n)||n<0||n>20)fail('Показатель степени должен быть целым от 0 до 20.');if(n===0){if(!a.size)fail('0⁰ не определено.');return num(1n);}let p=num(1n),b=a;while(n){if(n&1)p=M(p,b);n>>=1;if(n)b=M(b,b);}return p;}
const eq=(a,b)=>a.size===b.size&&[...a].every(([k,v])=>b.has(k)&&eqQ(v,b.get(k)));
function constQ(p){if(!p.size)return Q(0n);return p.size===1&&p.has('')?p.get(''):null;}
const scale=(p,q)=>M(p,num(q.c,q.z));
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const exp=n=>String(n).split('').map(c=>SUP[Number(c)]).join('');
const qtext=q=>(q.c<0n?'−':'')+abs(q.c)+(q.z===1n?'':'/'+q.z);
function ordered(p){const vars=[...new Set([...p.keys()].flatMap(k=>exponents(k).map(x=>x[0])))].sort();return [...p].sort(([a],[b])=>{const d=degree(b)-degree(a);if(d)return d;const aa=new Map(exponents(a)),bb=new Map(exponents(b));for(const v of vars){const n=(bb.get(v)||0)-(aa.get(v)||0);if(n)return n;}return 0;});}
function polyText(p){
 if(!p.size)return '0';
 return ordered(p).map(([k,q],i)=>{
  const mon=exponents(k).map(([v,n])=>v+(n===1?'':exp(n))).join('');
  const c=abs(q.c),qv=q.z===1n?String(c):c+'/'+q.z;
  const coeff=mon?(c===1n&&q.z===1n?'':q.z===1n?qv:'('+qv+')'):qv;
  return (q.c<0n?(i?' − ':'−'):(i?' + ':''))+coeff+mon;
 }).join('');
}
const leadNegative=p=>p.size>0&&ordered(p)[0][1].c<0n;
const par=p=>p.size>1||leadNegative(p)||constQ(p)?.z!==1n&&constQ(p)!==null?'('+polyText(p)+')':polyText(p);
const powerText=(p,n)=>{const t=polyText(p);return (p.size>1||leadNegative(p)||p.size===1&&([...p.keys()][0]!==''&&(abs([...p.values()][0].c)!==1n||[...p.values()][0].z!==1n||degree([...p.keys()][0])!==1))||p.size===1&&p.has('')&&p.get('').z!==1n?'('+t+')':t)+exp(n);};
const mulText=(a,b)=>par(a)+' · '+par(b);
function lex(input){
 if(typeof input!=='string'||input.length>512)fail('Введите выражение не длиннее 512 знаков.');
 const s=input.trim().replace(/=$/,'').replace(/[−–]/g,'-').replace(/[·×]/g,'*').replace(/÷/g,':').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+[...m].map(c=>SUP.indexOf(c)).join(''));
 const out=[];let i=0;
 while(i<s.length){
  if(/\s/.test(s[i])){i++;continue;}
  const t=s.slice(i),m=t.match(/^(?:\d+(?:[.,]\d+)?|[.,]\d+)/);
  if(m){const raw=m[0].replace(',','.');if(raw.replace('.','').length>40)fail('Слишком длинное число.');const [w,f='']=raw.split('.');out.push({k:'num',q:Q(BigInt((w||'0')+f),10n**BigInt(f.length)),raw});i+=m[0].length;}
  else if(/^[a-zA-Zа-яёА-ЯЁ]/.test(t)){out.push({k:'var',v:s[i]});i++;}
  else if('+-*/:^()'.includes(s[i]))out.push({k:s[i++]});
  else fail('Неподдерживаемый знак: '+s[i]+'.');
  if(out.length>240)fail('Слишком много символов в выражении.');
 }
 if(!out.length)fail('Введите выражение.');
 out.push({k:'end'});return out;
}
function parse(input){
 const tt=lex(input);let i=0,depth=0;const peek=()=>tt[i].k,take=k=>{if(peek()!==k)fail('Ожидался знак «'+k+'».');return tt[i++];};
 function atom(){
  if(peek()==='num')return {k:'num',q:take('num').q};
  if(peek()==='var')return {k:'var',v:take('var').v};
  if(peek()==='('){take('(');if(++depth>40)fail('Слишком много вложенных скобок.');const a=sum();depth--;take(')');return a;}
  fail('Нужны число, буква или скобки.');
 }
 function pow(){let a=atom();if(peek()==='^'){take('^');const bracket=peek()==='(';if(bracket)take('(');const q=take('num').q;if(q.z!==1n||q.c<0n||q.c>20n)fail('Показатель степени должен быть целым от 0 до 20.');if(bracket)take(')');a={k:'pow',a,n:Number(q.c)};}return a;}
 function unary(){if(peek()==='+'||peek()==='-'){const sign=tt[i++].k;if(++depth>40)fail('Слишком много знаков.');const a=unary();depth--;return sign==='-'?{k:'neg',a}:a;}return pow();}
 function product(){let a=unary();for(;;){const k=peek();if(k==='*'||k==='/'||k===':'){i++;a={k:k==='*'?'mul':'div',a,b:unary()};}
 else if(k==='var'||k==='(')a={k:'mul',a,b:unary()};else return a;}}
 function sum(){let a=product();while(peek()==='+'||peek()==='-'){const k=tt[i++].k;a={k:k==='+'?'add':'sub',a,b:product()};}return a;}
 const a=sum();if(peek()!=='end')fail('Лишний знак или незакрытая скобка.');return a;
}
function evaluate(t){
 if(t.k==='num')return num(t.q.c,t.q.z);
 if(t.k==='var')return variable(t.v);
 const a=evaluate(t.a);
 if(t.k==='neg')return N(a);
 if(t.k==='pow')return P(a,t.n);
 const b=evaluate(t.b);
 if(t.k==='add')return A(a,b);if(t.k==='sub')return S(a,b);if(t.k==='mul')return M(a,b);
 if(t.k==='div'){const q=constQ(b);if(!q)fail('Деление на выражение с переменной не поддерживается.');if(!q.c)fail('На ноль делить нельзя.');return scale(a,Q(q.z,q.c));}
 fail('Неизвестная операция.');
}
function signedTerms(t,sign=1){
 if(t.k==='add')return [...signedTerms(t.a,sign),...signedTerms(t.b,sign)];
 if(t.k==='sub')return [...signedTerms(t.a,sign),...signedTerms(t.b,-sign)];
 if(t.k==='neg')return signedTerms(t.a,-sign);
 const p=evaluate(t);return [sign===1?p:N(p)];
}
function rootInt(n,k){if(n<0n)return null;if(n<2n)return n;let a=0n,b=1n<<BigInt(Math.ceil(n.toString(2).length/k)+1);while(a+1n<b){const m=(a+b)>>1n;if(m**BigInt(k)<=n)a=m;else b=m;}return a**BigInt(k)===n?a:null;}
function monoRoot(p,n){
 if(p.size!==1)return null;
 const [[k,q]]=[...p];if(q.c<0n&&n%2===0)return null;
 const c=rootInt(abs(q.c),n),z=rootInt(q.z,n);if(c===null||z===null)return null;
 const ex=exponents(k);if(ex.some(([,i])=>i%n))return null;
 return new Map([[key(ex.map(([v,i])=>[v,i/n])),Q(q.c<0n?-c:c,z)]]);
}
const monoTerms=p=>ordered(p).map(([k,v])=>new Map([[k,v]]));
const F=[
 ['sum2','Квадрат суммы','(a + b)² = a² + 2ab + b²','Квадрат первого выражения плюс удвоенное произведение обоих плюс квадрат второго.','(2x + 3)² = 4x² + 12x + 9','Забывают удвоенное произведение.'],
 ['diff2','Квадрат разности','(a − b)² = a² − 2ab + b²','Квадрат первого выражения минус удвоенное произведение плюс квадрат второго.','(3x − 2)² = 9x² − 12x + 4','Последний квадрат ошибочно ставят со знаком минус.'],
 ['diffsq','Разность квадратов','a² − b² = (a − b)(a + b)','Разность квадратов равна произведению разности выражений на их сумму.','x² − 49 = (x − 7)(x + 7)','Путают с квадратом разности.'],
 ['sum3','Куб суммы','(a + b)³ = a³ + 3a²b + 3ab² + b³','Куб первого плюс утроенный квадрат первого на второе плюс утроенное первое на квадрат второго плюс куб второго.','(x + 2)³ = x³ + 6x² + 12x + 8','Пишут только два куба.'],
 ['diff3','Куб разности','(a − b)³ = a³ − 3a²b + 3ab² − b³','Куб первого минус утроенный квадрат первого на второе плюс утроенное первое на квадрат второго минус куб второго.','(x − 2)³ = x³ − 6x² + 12x − 8','Нарушают чередование знаков.'],
 ['sumcubes','Сумма кубов','a³ + b³ = (a + b)(a² − ab + b²)','Сумма кубов равна произведению суммы на неполный квадрат разности.','8a³ + 27 = (2a + 3)(4a² − 6a + 9)','В неполном квадрате ошибочно пишут 2ab.'],
 ['diffcubes','Разность кубов','a³ − b³ = (a − b)(a² + ab + b²)','Разность кубов равна произведению разности на неполный квадрат суммы.','x³ − 8 = (x − 2)(x² + 2x + 4)','Путают знак среднего члена во второй скобке.'],
 ['trinomial','Квадрат трёхчлена','(a + b + c)² = a² + b² + c² + 2ab + 2ac + 2bc','Сложите три квадрата и удвоенные произведения каждой пары.','(x + y − 2)² = x² + 2xy + y² − 4x − 4y + 4','Пропускают одну из трёх пар.'],
 ['diffn','Разность одинаковых степеней','aⁿ − bⁿ = (a − b)(aⁿ⁻¹ + aⁿ⁻²b + … + bⁿ⁻¹)','При целом n ≥ 2 вынесите разность; степени первого уменьшаются, второго увеличиваются, вторая скобка содержит n слагаемых.','x⁵ − 32 = (x − 2)(x⁴ + 2x³ + 4x² + 8x + 16)','Путают число слагаемых и степени.']
];
export const FORMULY=Object.freeze(F.map(([id,nazvanie,zapis,slovami,primer,oshibka],i)=>Object.freeze({id,nazvanie,zapis,slovami,primer,oshibka,klass:7,uroven:i===0||i===1||i===2?'базовый':'дополнительный / углублённый'})));
const byId=id=>FORMULY.find(x=>x.id===id);
const st=(chto,stroki,poyasnenie)=>({chto,stroki,poyasnenie});
// множители пишем в порядке формулы: 49 − x² = (7 − x)(7 + x), а не (−x + 7)(x + 7)
const ryad=(...m)=>m.map((p,i)=>{const minus=leadNegative(p);return (minus?(i?' − ':'−'):(i?' + ':''))+polyText(minus?N(p):p);}).join('');
function result(id,otvet,source,mode,notes=[]){
 const f=byId(id),nazvanie=f?.nazvanie||'Обычное преобразование';
 const shagi=f?[st('Выберите формулу',[f.zapis],f.slovami),...notes,st('Ответ',[otvet],'Преобразование проверено точным сравнением коэффициентов.')]:[...notes,st('Ответ',[otvet],'Формула сокращённого умножения не распознана; показано обычное упрощение.')];
 return {otvet,formula:id||null,nazvanie,status:id?'ok':'noFormula',rezhim:mode,shagi,zapis:[source+' = '+otvet]};
}
function expandBin(a,b,minus,n,p,source){
 const bb=minus?N(b):b,base=A(a,bb);
 if(!eq(P(base,n),p))return null;
 const id=n===2?(minus?'diff2':'sum2'):(minus?'diff3':'sum3');
 const terms=n===2?[P(a,2),scale(M(a,bb),Q(2n)),P(bb,2)]:[P(a,3),scale(M(P(a,2),bb),Q(3n)),scale(M(a,P(bb,2)),Q(3n)),P(bb,3)];
 const calc=terms.reduce(A,new Map());if(!eq(calc,p))return null;
 const sub=n===2?powerText(a,2)+(minus?' − ':' + ')+'2 · '+mulText(a,b)+' + '+powerText(b,2):
 powerText(a,3)+(minus?' − ':' + ')+'3 · '+powerText(a,2)+' · '+par(b)+' + 3 · '+par(a)+' · '+powerText(b,2)+(minus?' − ':' + ')+powerText(b,3);
 return result(id,polyText(p),source,'raskryt',[st('Подставьте выражения',['a = '+polyText(a),'b = '+polyText(b),sub],'Вместо a и b возьмите целые выражения, включая коэффициенты и знаки.'),st('Выполните действия',[terms.map(polyText).map((x,i)=>i?'('+x+')':x).join(' + '),polyText(p)],'Вычислите степени и произведения, затем приведите подобные слагаемые.')]);
}
function expandTri(a,b,c,p,source){
 const t=[P(a,2),P(b,2),P(c,2),scale(M(a,b),Q(2n)),scale(M(a,c),Q(2n)),scale(M(b,c),Q(2n))];
 if(!eq(t.reduce(A,new Map()),p))return null;
 return result('trinomial',polyText(p),source,'raskryt',[st('Подставьте три слагаемых',['a = '+polyText(a),'b = '+polyText(b),'c = '+polyText(c)],'Если слагаемое отрицательное, подставляйте его вместе со знаком.'),st('Вычислите шесть членов',[t.map(polyText).map((x,i)=>i?'('+x+')':x).join(' + '),polyText(p)],'Три квадрата и три удвоенных произведения.')]);
}
function differenceProduct(a,b,p,source){
 if(!eq(S(P(a,2),P(b,2)),p))return null;
 return result('diffsq',polyText(p),source,'raskryt',[st('Найдите общую часть и противоположные слагаемые',['a = '+polyText(a),'b = '+polyText(b)],'В скобках одинаковые выражения с противоположными знаками у второго.'),st('Вычислите разность квадратов',[powerText(a,2)+' − '+powerText(b,2),polyText(p)],'Смешанные произведения взаимно уничтожаются.')]);
}
function factorBin(a,b,minus,n,p,source){
 const bb=minus?N(b):b;if(!eq(P(A(a,bb),n),p))return null;
 const id=n===2?(minus?'diff2':'sum2'):(minus?'diff3':'sum3'),t='('+polyText(A(a,bb))+')'+exp(n);
 return result(id,t,source,'razlozhit',[st('Найдите степени и средние члены',['a = '+polyText(a),'b = '+polyText(b)],'Проверьте не только крайние члены, но и все промежуточные.'),st('Сверните многочлен',[polyText(p)+' = '+t],'При обратном раскрытии получается исходное выражение.')]);
}
function factorTwo(a,b,n,plus,p,source){
 const ap=P(a,n),bp=P(b,n);if(!eq(plus?A(ap,bp):S(ap,bp),p))return null;
 let id,second,first;
 if(n===2&&!plus){id='diffsq';first=S(a,b);second=A(a,b);}
 else if(n===3){id=plus?'sumcubes':'diffcubes';first=plus?A(a,b):S(a,b);second=A(plus?S(P(a,2),M(a,b)):A(P(a,2),M(a,b)),P(b,2));}
 else if(!plus&&n>=2){id='diffn';first=S(a,b);second=new Map();for(let i=0;i<n;i++)second=A(second,M(P(a,n-1-i),P(b,i)));}
 else return null;
 if(!eq(M(first,second),p))return null;
 const vtoroy=n===2?[a,b]:n===3?[P(a,2),plus?N(M(a,b)):M(a,b),P(b,2)]:Array.from({length:n},(_,i)=>M(P(a,n-1-i),P(b,i)));
 const t='('+ryad(a,plus?b:N(b))+')('+ryad(...vtoroy)+')';
 return result(id,t,source,'razlozhit',[st('Представьте члены как одинаковые степени',[polyText(ap)+' = '+powerText(a,n),polyText(bp)+' = '+powerText(b,n)],'Показатель одинаковый у обоих выражений.'),st('Подставьте в формулу',['a = '+polyText(a),'b = '+polyText(b),t],'Это точное разложение. При необходимости полученные множители можно преобразовать дальше.')]);
}
function factor(p,source){
 const terms=monoTerms(p);
 if(terms.length===2){
  const [t,u]=terms;if(leadNegative(t)!==leadNegative(u)){
   const a=leadNegative(t)?u:t,b=N(leadNegative(t)?t:u);
   for(const n of [2,3,...Array.from({length:17},(_,i)=>20-i)]){
    const x=monoRoot(a,n),y=monoRoot(b,n);if(x&&y){const v=factorTwo(x,y,n,false,p,source);if(v)return v;}
   }
  }
  const a=monoRoot(t,3),b=monoRoot(u,3);if(a&&b){const v=leadNegative(b)?factorTwo(a,N(b),3,false,p,source):factorTwo(a,b,3,true,p,source);if(v)return v;}
 }
 if(terms.length===3||terms.length===4||terms.length===5||terms.length===6){
  const squares=terms.map(t=>monoRoot(t,2)).filter(Boolean);
  for(let i=0;i<squares.length;i++)for(let j=i+1;j<squares.length;j++){for(const minus of [false,true]){const v=factorBin(squares[i],squares[j],minus,2,p,source);if(v)return v;}}
  if(terms.length>=4){const cubes=terms.map(t=>monoRoot(t,3)).filter(Boolean);for(let i=0;i<cubes.length;i++)for(let j=i+1;j<cubes.length;j++){
    const a=cubes[i],b=cubes[j],neg=leadNegative(b),v=factorBin(a,neg?N(b):b,neg,3,p,source);if(v)return v;
  }}
  if(terms.length>=4){for(let i=0;i<squares.length;i++)for(let j=i+1;j<squares.length;j++)for(let k=j+1;k<squares.length;k++)for(const s of [1,-1])for(const t of [1,-1]){
   const a=squares[i],b=s===1?squares[j]:N(squares[j]),c=t===1?squares[k]:N(squares[k]),v=A(A(a,b),c);
   if(eq(P(v,2),p))return result('trinomial','('+polyText(v)+')²',source,'razlozhit',[st('Найдите три слагаемых',['a = '+polyText(a),'b = '+polyText(b),'c = '+polyText(c)],'Проверьте квадраты и все три удвоенных произведения.'),st('Сверните в квадрат',['('+polyText(v)+')²'],'Повторное раскрытие даёт исходный многочлен.')]);
  }}
 }
 return null;
}
function numeric(t,p,source){
 if(t.k==='pow'&&(t.n===2||t.n===3)){const q=constQ(evaluate(t.a));if(q&&q.z===1n&&abs(q.c)>=10n){
  const n=q.c,base=(n<0n?-1n:1n)*((abs(n)+5n)/10n*10n),diff=n-base;
  if(diff!==0n)return expandBin(num(base),num(abs(diff)),diff<0n,t.n,p,source);
 }}
 if(t.k==='mul'){const a=constQ(evaluate(t.a)),b=constQ(evaluate(t.b));if(a&&b&&a.z===1n&&b.z===1n&&(a.c+b.c)%2n===0n){const center=(a.c+b.c)/2n,d=abs(a.c-b.c)/2n;if(center%10n===0n&&d>0n&&d<=abs(center)/2n)return differenceProduct(num(center),num(d),p,source);}}
 return null;
}
function expand(t,p,source){
 const oral=numeric(t,p,source);if(oral)return oral;
 if(t.k==='pow'&&(t.n===2||t.n===3)){
  const terms=signedTerms(t.a);
  if(terms.length===2){
   if(t.a.k==='sub')return expandBin(evaluate(t.a.a),evaluate(t.a.b),true,t.n,p,source);
   const negative=leadNegative(terms[1]);return expandBin(terms[0],negative?N(terms[1]):terms[1],negative,t.n,p,source);
  }
  if(t.n===2&&terms.length===3)return expandTri(...terms,p,source);
 }
 if(t.k==='mul'){
  const a=signedTerms(t.a),b=signedTerms(t.b);
  if(a.length===2&&b.length===2)for(let i=0;i<2;i++)for(let j=0;j<2;j++)if(eq(a[i],b[j])&&eq(a[1-i],N(b[1-j])))return differenceProduct(a[i],a[1-i],p,source);
  for(const [terms,second] of [[a,evaluate(t.b)],[b,evaluate(t.a)]])if(terms.length===2){
   const first=terms[0],negative=leadNegative(terms[1]),other=negative?N(terms[1]):terms[1];
   const expected=A(negative?A(P(first,2),M(first,other)):S(P(first,2),M(first,other)),P(other,2));
   if(eq(expected,second)&&eq(negative?S(P(first,3),P(other,3)):A(P(first,3),P(other,3)),p))return result(negative?'diffcubes':'sumcubes',polyText(p),source,'raskryt',[st('Найдите выражения',['a = '+polyText(first),'b = '+polyText(other)],'Вторая скобка – неполный квадрат.'),st('Примените формулу кубов',[powerText(first,3)+(negative?' − ':' + ')+powerText(other,3),polyText(p)],'При умножении промежуточные члены взаимно уничтожаются.')]);
   if(negative)for(let n=4;n<=20;n++){if(Math.max(0,...[...first.keys(),...other.keys()].map(degree))*n>20)break;let expectedN=new Map();try{for(let j=0;j<n;j++)expectedN=A(expectedN,M(P(first,n-1-j),P(other,j)));}catch{break;}if(eq(expectedN,second)&&eq(S(P(first,n),P(other,n)),p))return result('diffn',polyText(p),source,'raskryt',[st('Найдите одинаковые степени',['a = '+polyText(first),'b = '+polyText(other),'n = '+n],'Во второй скобке ровно n слагаемых.'),st('Сократите промежуточные члены',[powerText(first,n)+' − '+powerText(other,n),polyText(p)],'Произведение равно разности одинаковых степеней.')]);}
  }
 }
 return null;
}
export function reshit(input,rezhim='auto'){
 if(!['auto','raskryt','razlozhit'].includes(rezhim))fail('Выберите раскрытие скобок или разложение на множители.');
 const source=typeof input==='string'?input.trim().replace(/=$/,'').replace(/-/g,'−'):input;
 // General symbolic exponent: the identity is valid for integer n >= 2.
 // We display the formula as an identity, not a computed polynomial.
 if(typeof source==='string'){
  const m=source.replace(/\s/g,'').match(/^([a-zA-Zа-яёА-ЯЁ])\^n[−–]([a-zA-Zа-яёА-ЯЁ])\^n$/);
  if(m&&rezhim!=='raskryt'){const [,a,b]=m,t='('+a+' − '+b+')('+a+'ⁿ⁻¹ + '+a+'ⁿ⁻²'+b+' + … + '+b+'ⁿ⁻¹)';const r=result('diffn',t,source,'razlozhit',[st('Общее тождество',[t],'Показатель n – целое число не меньше 2; во второй скобке n слагаемых. При n=1 разность уже записана.')]);r.shagi[r.shagi.length-1].poyasnenie='При раскрытии произведения все промежуточные слагаемые взаимно уничтожаются, остаются aⁿ и −bⁿ.';return r;}
 }
 const t=parse(input),p=evaluate(t);
 let r;
 if(rezhim==='auto')r=expand(t,p,source)||factor(p,source);
 else if(rezhim==='raskryt')r=expand(t,p,source);
 else r=factor(p,source);
 return r||result(null,polyText(p),source,rezhim==='razlozhit'?'razlozhit':'raskryt',[st('Приведите подобные слагаемые',[polyText(p)],rezhim==='razlozhit'?'Не удалось найти одну из поддерживаемых формул разложения. Возможно, нужен другой способ.':'Раскройте скобки по распределительному закону, затем сложите подобные члены.')]);
}
export function uprostit(stroka){return polyText(evaluate(parse(stroka)));}
export function proverit(a,b){return eq(evaluate(parse(a)),evaluate(parse(b)));}

