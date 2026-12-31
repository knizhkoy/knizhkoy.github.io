// Чистые расчёты и выбор заданий: без DOM.
export const TEMY = ['Вещества и смеси','Строение атома','Периодический закон','Химическая связь','Оксиды','Кислоты','Основания','Соли','Реакции и их типы','Растворы и ионы','Металлы и неметаллы','Органические вещества'];
export const KEYS = TEMY.map((_,i)=>String(i+1));
const LOAD = [()=>import('./testhim-1.js'),()=>import('./testhim-2.js'),()=>import('./testhim-3.js'),()=>import('./testhim-4.js'),()=>import('./testhim-5.js'),()=>import('./testhim-6.js'),()=>import('./testhim-7.js'),()=>import('./testhim-8.js'),()=>import('./testhim-9.js'),()=>import('./testhim-10.js'),()=>import('./testhim-11.js'),()=>import('./testhim-12.js')];
// klass: 'all' или номер класса – тогда только вопросы, которые к этому классу уже проходили.
export async function bank(topic='all',klass='all') {
  const i=KEYS.indexOf(String(topic)); if(topic!=='all'&&i<0) throw Error('Выберите тему');
  const k=klass==='all'?11:Number(klass); if(![8,9,10,11].includes(k)) throw Error('Выберите класс');
  const a=topic==='all'?(await Promise.all(LOAD.map(f=>f()))).flatMap(m=>m.VOPROSY):(await LOAD[i]()).VOPROSY;
  return a.filter(q=>q.klass<=k);
}
export const MALO='Для этой темы и класса вопросов не хватает. Выберите «Все классы» или 10 вопросов.';
export function shuffle(a, rng=Math.random) { const b=[...a]; for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b; }
export const select=(pool,count,rng)=>shuffle(pool,rng).slice(0,Math.max(0,Math.min(pool.length,Math.trunc(count)||0)));
export function variants(pool,count,num,rng=Math.random){
  if(count>pool.length) throw Error(MALO);
  if(!Number.isInteger(count)||count<1||!Number.isInteger(num)||num<1||num>4) throw Error('Выберите число вопросов и вариантов');
  const seq=shuffle(pool,rng);
  return Array.from({length:num},(_,i)=>shuffle(Array.from({length:count},(_,j)=>seq[(i*count+j)%seq.length]),rng));
}
export function mark(correct,total) {
  if(!Number.isInteger(correct)||!Number.isInteger(total)||correct<0||correct>total||total<1) return null;
  if(correct*100>=total*90) return 5;
  if(correct*100>=total*70) return 4;
  if(correct*100>=total*50) return 3;
  return 2;
}
export const right=(q,i)=>q.correct===i;
export function result(questions,answers){
  const bad=questions.filter((q,i)=>!right(q,answers[i]));
  return {correct:questions.length-bad.length,total:questions.length,bad,mark:mark(questions.length-bad.length,questions.length)};
}
export const seconds=(end,now)=>Math.max(0,Math.ceil((end-now)/1000));
export const MASS = Object.freeze({H:1,C:12,N:14,O:16,Na:23,Mg:24,Al:27,Si:28,P:31,S:32,Cl:35.5,K:39,Ca:40,Cr:52,Mn:55,Fe:56,Co:59,Ni:59,Cu:64,Zn:65,Br:80,Ag:108,I:127,Ba:137,Li:7,B:11,Sr:88,F:19,Pb:207,Sn:119});
export function atoms(formula) {
  const s=String(formula);let i=0;
  const readNum=()=>{let start=i;while(i<s.length&&/[0-9]/.test(s[i]))i++;if(i===start)return 1;const n=Number(s.slice(start,i));if(!Number.isSafeInteger(n)||n<1||n>9999)throw Error('Неверный индекс');return n;};
  const readGroup=(nested)=>{let o={};let count=0;while(i<s.length&&s[i]!==')'){let a;if(s[i]==='('){i++;a=readGroup(true);if(s[i]!==')')throw Error('Нет закрывающей скобки');i++;}else{const m=s.slice(i).match(/^[A-Z][a-z]?/);if(!m||!(m[0] in MASS))throw Error('Неизвестный элемент');i+=m[0].length;a={[m[0]]:1};}const n=readNum();for(const k of Object.keys(a))o[k]=(o[k]||0)+a[k]*n;count++;}
    if(!count||(!nested&&i!==s.length))throw Error('Неверная формула');return o;};
  if(s.length>100)throw Error('Слишком длинная формула');return readGroup(false);
}
export const molar=formula=>Object.entries(atoms(formula)).reduce((a,[k,n])=>a+MASS[k]*n,0);
export function fraction(formula,element){
  if(!(element in MASS))throw Error('Неизвестный элемент');return ((atoms(formula)[element]||0)*MASS[element])/molar(formula)*100;
}
export const amount=(formula,mass)=>{if(!Number.isFinite(mass)||mass<0)throw Error('Укажите массу');return mass/molar(formula)};
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function checkEquation(eq,coeffs){
  if(!Array.isArray(coeffs)||coeffs.length!==eq.left.length+eq.right.length||coeffs.some(c=>!Number.isSafeInteger(c)||c<1||c>9999))return {valid:false,balanced:false,minimal:false,rows:[]};
  const counts=(f,cc)=>f.reduce((o,z,i)=>{for(const [e,n] of Object.entries(atoms(z)))o[e]=(o[e]||0)+n*cc[i];return o},{});
  const left=counts(eq.left,coeffs.slice(0,eq.left.length)),right=counts(eq.right,coeffs.slice(eq.left.length));
  const rows=[...new Set([...Object.keys(left),...Object.keys(right)])].sort().map(e=>[e,left[e]||0,right[e]||0]);
  const balanced=rows.every(([,a,b])=>a===b);
  return {valid:true,balanced,minimal:balanced&&coeffs.reduce(gcd)===1,rows};
}
// Рациональная матрица методом Гаусса: однопараметрический баланс.
export function balance(eq) {
  const fs=[...eq.left,...eq.right].map(atoms), el=[...new Set(fs.flatMap(Object.keys))];
  const cols=fs.length;
  const abs=n=>n<0n?-n:n, G=(a,b)=>b?G(b,a%b):abs(a);
  const f=(n,d=1n)=>{if(!d)throw Error('Деление на ноль');const g=G(n,d),s=d<0n?-1n:1n;return [n/g*s,d/g*s]};
  const mul=(a,b)=>f(a[0]*b[0],a[1]*b[1]), sub=(a,b)=>f(a[0]*b[1]-b[0]*a[1],a[1]*b[1]), div=(a,b)=>f(a[0]*b[1],a[1]*b[0]);
  const m=el.map(e=>fs.map((o,i)=>f(BigInt((o[e]||0)*(i<eq.left.length?1:-1)))));
  let row=0;const piv=[];
  for(let c=0;c<cols&&row<m.length;c++){let r=row;while(r<m.length&&!m[r][c][0])r++;if(r===m.length)continue;[m[row],m[r]]=[m[r],m[row]];const d=m[row][c];m[row]=m[row].map(a=>div(a,d));for(let i=0;i<m.length;i++)if(i!==row){const k=m[i][c];m[i]=m[i].map((a,j)=>sub(a,mul(k,m[row][j])))}piv.push(c);row++;}
  const free=Array.from({length:cols},(_,i)=>i).filter(i=>!piv.includes(i));if(free.length!==1)throw Error('Нет единственного баланса');
  const x=Array.from({length:cols},()=>f(0n));x[free[0]]=f(1n);for(let r=0;r<piv.length;r++)x[piv[r]]=f(-m[r][free[0]][0],m[r][free[0]][1]);
  let l=1n;for(const z of x)l=l*z[1]/G(l,z[1]);let a=x.map(z=>z[0]*l/z[1]);if(a.every(n=>n<0n))a=a.map(n=>-n);
  if(a.some(n=>n<=0n||n>9999n))throw Error('Нет допустимых коэффициентов');return a.map(Number);
}
export const letters=['А','Б','В','Г'];
// Индексы в формулах: H2SO4 → H₂SO₄, коэффициенты остаются обычными цифрами.
export const vid=s=>String(s).replace(/([A-Za-zЭ)])(\d+)/g,(_,a,b)=>a+[...b].map(n=>'₀₁₂₃₄₅₆₇₈₉'[+n]).join(''));
export const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
export const equationText=(eq,coefficients,arrow='→')=>{
  const a=[...eq.left,...eq.right].map((s,i)=>{const k=coefficients?.[i];return k===undefined?'___\u00a0'+vid(s):(k===1?'':String(k))+vid(s)});
  return a.slice(0,eq.left.length).join(' + ')+' '+arrow+' '+a.slice(eq.left.length).join(' + ');
};
export const compoundMass=(formula,moles)=>molar(formula)*moles;
export const solutionFraction=(part,total)=>{if(!Number.isFinite(part)||!Number.isFinite(total)||part<0||total<=0||part>total)throw Error('Неверные массы');return 100*part/total;};
export function calcValue(c) {
  switch(c.kind){
    case 'molar': return molar(c.formula);
    case 'fraction': return fraction(c.formula,c.element);
    case 'amount': return amount(c.formula,c.mass);
    case 'mass':return compoundMass(c.formula,c.moles);
    case 'solution':return solutionFraction(c.part,c.total);
    case 'part':return c.total*c.percent/100;
    case 'total':return c.part*100/c.percent;
    case 'coef':return balance(c.eq)[c.index];
    case 'sumcoef':return balance(c.eq).reduce((a,b)=>a+b,0);
    case 'ratio':{const b=balance(c.eq);return c.amount*b[c.to]/b[c.from];}
    default:throw Error('Неизвестный расчёт');
  }
}
export function question(q) {
  if(!q.calc)return q;
  const a=fmt(calcValue(q.calc))+(q.calc.unit||'');
  const options=[...q.options];if(options[q.correct]!==a)throw Error(q.id+': не совпал ответ '+a+' / '+options[q.correct]);
  options[q.correct]=a;return {...q,options};
}
