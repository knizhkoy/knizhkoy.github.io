// ES-модуль: поиск и расчёт молярной массы по принятому в таблице набору атомных масс.
// Формула имеет регистр химических символов, круглые/квадратные скобки, индексы и гидраты с ·.
// Коэффициент разрешён перед дополнительной частью после ·, а не перед исходной формулой.
// Заряд, элементарные изотопы, уравнения реакции и дробные индексы не поддерживаются.
import { ELEMENTS } from './mendeleev-dannye.js';
export { ELEMENTS };
const norm = x => String(x ?? '').trim().toLowerCase().replace(/ё/g,'е');
const lookup = new Map(ELEMENTS.map(e => [e.symbol,e]));
const keys = e => [e.symbol,e.number,e.name,e.latin,e.english,...(e.aliases||[])].map(norm).filter(Boolean);
export function element(zapros) {
  const q=norm(zapros);
  if (!q) return null;
  return ELEMENTS.find(e=>keys(e).includes(q)) ?? null;
}
export function poisk(zapros) {
  const q=norm(zapros);
  if(!q) return [...ELEMENTS];
  const exact=element(q);
  if(exact) return [exact];
  if(/^\d+$/.test(q)) return [];
  return ELEMENTS.filter(e=>keys(e).some(k=>k.startsWith(q) || k.includes(q)));
}
const subs='₀₁₂₃₄₅₆₇₈₉';
const fail = message => { throw new Error(message); };
const cap=1000000000000000000000n;
const put=(map,s,n)=>{const a=(map.get(s)||0n)+n;if(a>cap)fail('Слишком много атомов. Уменьшите индексы.');map.set(s,a);};
const merge=(out,part,m)=>{for(const [s,n] of part)put(out,s,n*m);};
function parse(value){
  if(typeof value!=='string')fail('Введите химическую формулу.');
  if(value.length>512)fail('Слишком длинная формула.');
  const src=value.trim().replace(/[₀-₉]/g,c=>String(subs.indexOf(c))).replace(/[•⋅]/g,'·');
  if(!src)fail('Введите химическую формулу.');
  if(/\s/.test(src))fail('Уберите пробелы внутри формулы.');
  if(/[+−\-=^⁺⁻]/.test(src))fail('Введите формулу одного вещества без зарядов, уравнения и знаков реакции.');
  if(/\[\d+[A-Z]/.test(src)||/^[0-9]+[A-Z]/.test(src))fail('Изотопная запись или коэффициент перед исходной формулой не поддерживаются.');
  if(/\./.test(src))fail('Для гидрата используйте знак ·, например CuSO4·5H2O; индексы пишите целыми числами.');
  let i=0, depth=0; const groupSteps=[];
  const describe=m=>[...m].map(([s,n])=>s+" – "+n).join("; ");
  const num=()=>{
    const start=i;while(i<src.length && /[0-9]/.test(src[i]))i++;
    if(start===i)return 1n;
    const s=src.slice(start,i);if(s.length>12||s[0]==='0')fail('Индекс или коэффициент должен быть целым положительным числом без ведущих нулей (до 12 цифр).');
    return BigInt(s);
  };
  function seq(end){
    if(++depth>24)fail('Слишком глубокая вложенность скобок.');
    const map=new Map(); let found=false;
    while(i<src.length){
      let c=src[i];
      if(c===end || (!end && c==='·'))break;
      if(c==='('||c==='['){
        i++;
        const close=c==='('?')':']';
        const inside=seq(close);
        if(src[i]!==close)fail('Не закрыта скобка '+c+'.');
        i++; const mult=num(), multiplied=new Map();merge(multiplied,inside,mult);merge(map,inside,mult);groupSteps.push('Раскроем '+c+close+': '+describe(inside)+(mult===1n?'.':' умножаем каждый индекс на '+mult+': '+describe(multiplied)+'.'));found=true;
      } else if(/[A-Z]/.test(c)){
        let symbol=c;i++;
        if(i<src.length && /[a-z]/.test(src[i]))symbol+=src[i++];
        if(!lookup.has(symbol))fail('Неизвестный химический символ: '+symbol+'. Проверьте написание латиницей и регистр.');
        put(map,symbol,num());found=true;
      }else if(c===')'||c===']')fail('Лишняя или неверная закрывающая скобка.');
      else fail('Неожиданный знак '+c+'. Проверьте формулу.');
    }
    depth--;
    if(!found)fail('Пустая формула или пустые скобки.');
    return map;
  }
  const res=seq('');
  while(src[i]==='·'){
    i++;const k=num(),part=seq(''),scaled=new Map();merge(scaled,part,k);merge(res,part,k);groupSteps.push('После точки: '+describe(part)+'; коэффициент '+k+', получаем '+describe(scaled)+'.');
  }
  if(i!==src.length)fail('Формула записана неверно.');
  return { normalized:src, res, groupSteps };
}
function decimal(x){
  const s=String(x).replace(',','.').replace(/^\[(.*?)\]$/,'$1');
  if(!/^\d+(?:\.\d+)?$/.test(s))fail('В таблице нет надёжной числовой массы элемента.');
  const [a,b='']=s.split('.');return {n:BigInt(a+b),s:b.length};
}
function show(n,s){
  const x=n.toString().padStart(s+1,'0');
  if(!s)return x;
  const tail=x.slice(-s).replace(/0+$/,'');return x.slice(0,-s)+(tail?','+tail:'');
}
export function formula(stroka) {
  const {normalized,res,groupSteps}=parse(stroka);
  const atoms=[],warnings=[],arr=[];
  for(const [symbol,count] of res){
    const e=lookup.get(symbol);const m=decimal(e.massText??e.mass);arr.push({e,m,count});
  }
  const scale=Math.max(...arr.map(({m})=>m.s));
  let sum=0n;
  for(const {e,m,count} of arr){
    const product=m.n*count;sum+=product*10n**BigInt(scale-m.s);
    atoms.push({symbol:e.symbol,number:e.number,name:e.name,count:count.toString(),mass:show(m.n,m.s),total:show(product,m.s)});
    if(e.isotope)warnings.push(e.symbol+': в таблице указано массовое число выбранного изотопа в скобках. Это приближённая расчётная масса, не стандартная атомная масса элемента.');
  }
  const mass=show(sum,scale);
  const shagi=[
    ...groupSteps,
    'Посчитаем атомы каждого элемента: '+atoms.map(a=>a.symbol+' – '+a.count).join('; ')+'.',
    ...atoms.map(a=>a.symbol+': '+a.mass+' · '+a.count+' = '+a.total+' г/моль.'),
    'Сложим вклады: '+atoms.map(a=>a.total).join(' + ')+' = '+mass+' г/моль.'
  ];
  return {formula:normalized,atoms,mass,shagi,warnings};
}
export const molyarnayaMassa=formula;
