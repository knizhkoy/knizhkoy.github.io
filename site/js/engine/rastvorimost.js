// Только школьный формальный обмен в водных растворах. Концентрации, ОВР и комплексообразование не вычисляются.
import {CATIONS,ANIONS,MATRIX,RAW_MATRIX,DIFFERENCES,CELL_COMPARISON,COLORS} from './rastvorimost-dannye.js';
export {CATIONS,ANIONS,MATRIX,RAW_MATRIX,DIFFERENCES};
const sub='₀₁₂₃₄₅₆₇₈₉',sup='⁰¹²³⁴⁵⁶⁷⁸⁹';
export const pokFont=s=>String(s).replace(/\d/g,d=>sub[+d]);
export const ionLabel=i=>pokFont(i.formula)+(Math.abs(i.charge)===1?'':sup[Math.abs(i.charge)])+(i.charge>0?'⁺':'⁻');
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a/gcd(a,b)*b;
const cMap=new Map(CATIONS.map((c,i)=>[c.id,{...c,i}])), aMap=new Map(ANIONS.map((a,i)=>[a.id,{...a,i}]));
const acidF={OH:'H2O',F:'HF',Cl:'HCl',Br:'HBr',I:'HI',S:'H2S',HS:'H2S',SO3:'H2SO3',HSO3:'H2SO3',SO4:'H2SO4',HSO4:'H2SO4',NO3:'HNO3',NO2:'HNO2',PO4:'H3PO4',HPO4:'H3PO4',H2PO4:'H3PO4',CO3:'H2CO3',HCO3:'H2CO3',CH3COO:'CH3COOH',SiO3:'H2SiO3',MnO4:'HMnO4',Cr2O7:'H2Cr2O7',CrO4:'H2CrO4',ClO3:'HClO3',ClO4:'HClO4'};
const strong=new Set(['HCl','HBr','HI','HNO3','H2SO4','HClO4','HClO3']);
const labels={'Р':'растворимо','М':'малорастворимо','Н':'практически нерастворимо','–':'не выделяется из водного раствора или не существует','?':'достоверных сведений нет'};
const fmtGroup=(f,n)=>n===1?f:(/^[A-Z][a-z]?$/.test(f)?f:'('+f+')')+n;
export function poIonam(cId,aId){
 const c=cMap.get(cId),a=aMap.get(aId);
 if(!c||!a)throw new Error('Выберите два иона из таблицы.');
 const q=lcm(c.charge,-a.charge),nc=q/c.charge,na=q/-a.charge;
 const reverse=a.id==='CH3COO';
 const formula=c.id==='H'?acidF[a.id]:reverse?fmtGroup(a.formula,na)+fmtGroup(c.formula,nc):fmtGroup(c.formula,nc)+fmtGroup(a.formula,na);
 const name=c.id==='H'?a.acid:a.name+' '+c.name;
 const value=MATRIX[a.i][c.i],raw=RAW_MATRIX[a.i][c.i];
 const diff=DIFFERENCES.find(d=>d.cation===c.id&&d.anion===a.id);
 const warnings=[];
 const coverage=CELL_COMPARISON.find(d=>d.cation===c.id&&d.anion===a.id);if(coverage&&(coverage.astu===null||coverage.istu===null))warnings.push('Независимое сопоставление этой клетки: '+(coverage.astu??'нет данных АГТУ')+' / '+(coverage.istu??'нет данных ИРНИТУ')+'.');
 if(raw==='Р*')warnings.push('В растворе встречается, но из водного раствора не выделяется (Р* в ФИПИ).');
 if(c.id==='H'&&a.id==='OH')warnings.push('В таблице ФИПИ клетка пуста: образуется вода, а не основание или соль.');
 if(c.id==='NH4'&&a.id==='OH')warnings.push('NH4OH – школьная условная запись водного раствора аммиака, слабый электролит.');
 if(diff)warnings.push('В других таблицах: '+diff.other.map(x=>x.source+' '+x.value).join('; ')+'. Здесь сохранена отметка ФИПИ 2027.');
 if(value==='М')warnings.push('Количество растворившегося вещества зависит от температуры и концентраций.');
 if(c.id==='H'&&!strong.has(formula)&&formula!=='H2O')warnings.push('Растворимость кислоты не означает её силу; при ионном уравнении учитывают диссоциацию.');
 return {c,a,nc,na,formula,name,value,raw,diff:!!diff,color:formula==='Fe(OH)2'?'светлый, обычно зеленоватый, на воздухе буреет':COLORS[formula]??null,warnings,explanation:formula==='H2O'?'Ионы водорода и гидроксид-ионы образуют воду.':name+'. По таблице: '+labels[value]+'. Суммарный заряд: '+nc+' · (+'+c.charge+') + '+na+' · (−'+(-a.charge)+') = 0.'};
}
export const formulaPoIonam=poIonam;
function normal(s){if(typeof s!=='string'||s.length>120)throw new Error('Введите короткую нейтральную формулу вещества.');return s.trim().replace(/[₀-₉]/g,c=>String(sub.indexOf(c))).replace(/\s+/g,'');}
const cache=new Map();
for(const a of ANIONS)for(const c of CATIONS){const x=poIonam(c.id,a.id);if(!cache.has(x.formula))cache.set(x.formula,x);if(a.id==='CH3COO'&&c.id!=='H')cache.set(fmtGroup(c.formula,x.nc)+fmtGroup(a.formula,x.na),x);}
cache.set('HCH3COO',cache.get('CH3COOH'));
export function poFormule(s){const key=normal(s);if(!key)throw new Error('Введите формулу, например CaCO3.');const r=cache.get(key);if(!r)throw new Error('Такой формулы нет в школьной таблице. Проверьте латинские буквы, регистр, скобки и индексы.');return r;}
export const poisk=poFormule;
const ion=(i,n)=>({key:ionLabel(i),label:ionLabel(i),n});
const molecular=(f,n,mark='')=>({key:f+mark,label:pokFont(f)+mark,n});
const arrSum=a=>{const m=new Map();for(const x of a){const old=m.get(x.key);if(old)old.n+=x.n;else m.set(x.key,{...x});}return [...m.values()].filter(x=>x.n>0);};
const show=a=>a.map(x=>(x.n===1?'':x.n)+x.label).join(' + ');
const no=(message,status='не идёт')=>({status,message,molecular:'',full:'',net:'',precipitates:[],warnings:[]});
function ionize(x,n,product=false){
 if(x.formula==='H2O')return [molecular('H2O',n)];
 if(product){
  if(x.formula==='H2CO3')return [molecular('CO2',n,'↑'),molecular('H2O',n)];
  if(x.formula==='H2SO3')return [molecular('SO2',n,'↑'),molecular('H2O',n)];
  if(x.formula==='NH4OH')return [molecular('NH3',n,'↑'),molecular('H2O',n)];
  if(x.formula==='H2S')return [molecular('H2S',n,'↑')];
  if(x.value==='Н')return [molecular(x.formula,n,'↓')];
 }
 if(x.c.id==='H'&&!strong.has(x.formula)||x.formula==='NH4OH'||x.value!=='Р')return [molecular(x.formula,n)];
 return [ion(x.c,x.nc*n),ion(x.a,x.na*n)];
}
function molProducts(x,n){
 if(['H2CO3','H2SO3','NH4OH','H2S','H2O'].includes(x.formula))return ionize(x,n,true);
 return [molecular(x.formula,n,x.value==='Н'?'↓':'')];
}
export function obmen(s1,s2){
 const x=poFormule(s1),y=poFormule(s2);
 if(x.c.id===y.c.id||x.a.id===y.a.id)return no('Одинаковый катион или анион: нового состава при обычном обмене не получается.');
 if(x.value!=='Р'||y.value!=='Р')return no('Один из реагентов не относится к растворимым веществам таблицы. Для двух растворов выберите растворимые реагенты.','не определено');
 if(x.formula==='H2O'||y.formula==='H2O'||['H2CO3','H2SO3','H2S','NH4OH'].includes(x.formula)||['H2CO3','H2SO3','H2S','NH4OH'].includes(y.formula))return no('Реагент требует учёта равновесий, слабой диссоциации или газовой фазы. Такой случай не рассчитывается как простой обмен.','не определено');
 if([x,y].some(z=>['MnO4','Cr2O7','CrO4','ClO3','ClO4'].includes(z.a.id))&&[x,y].some(z=>['I','Br','S','HS','SO3','HSO3','NO2'].includes(z.a.id)||['Fe2','Sn','Mn'].includes(z.c.id)))return no('Возможна окислительно-восстановительная реакция. Такой случай не рассчитывается по таблице растворимости.','не определено');
 const p=poIonam(x.c.id,y.a.id),q=poIonam(y.c.id,x.a.id);
 const special=z=>['H2O','H2CO3','H2SO3','NH4OH','H2S'].includes(z.formula);
 if([p,q].some(z=>['–','?'].includes(z.value)&&!special(z)))return no('Возможный продукт не выделяется из раствора или не существует. Возможны гидролиз, окислительно-восстановительный процесс или иное превращение; таблицы недостаточно.','не определено');
 const disputes=[x,y,p,q].filter(z=>z.diff&&!special(z));
 const mild=disputes.length>0&&disputes.every(z=>['Н','М'].includes(z.value)&&DIFFERENCES.find(v=>v.cation===z.c.id&&v.anion===z.a.id).other.every(v=>['Н','М'].includes(v.value)));
 if(disputes.length&&!mild)return no('Для одной из клеток источники расходятся. Без дополнительных данных достоверный прогноз реакции невозможен.','не определено');
 if([p,q].some(z=>z.value==='М'))return no('Один из продуктов малорастворим. Осадок зависит от концентраций и температуры; без этих данных не делаем безусловный вывод.','условно');
 const weak=z=>z.c.id==='H'&&!strong.has(z.formula);
 const drives=[p,q].some(z=>special(z)||z.value==='Н'||weak(z));
 if(!drives)return no('Все возможные продукты растворимы; осадок, газ или слабый электролит не образуются. В растворе остаются те же ионы.');
 if([x,y].some(z=>weak(z))&&!([x,y].some(z=>z.a.id==='OH'&&z.c.id!=='H')&&[x,y].some(z=>['CH3COOH','HF','HNO2'].includes(z.formula))))return no('Исходная кислота слабая; направление требует учёта кислотно-основного равновесия.','не определено');
 // Для кислых солей и иных протолитических равновесий, кроме известной реакции с кислотой, нужен дополнительный анализ.
 if([x,y].some(z=>['HS','HSO3','HSO4','HPO4','H2PO4','HCO3'].includes(z.a.id))&&!([x,y].some(z=>z.c.id==='H')&&[p,q].some(z=>['H2CO3','H2SO3','H2S'].includes(z.formula))))return no('Кислая соль может вступать в дополнительные кислотно-основные реакции. Без условий обмен однозначно не прогнозируется.','не определено');
 const eq=z=>z.nc*z.c.charge,L=[x,y,p,q].map(eq).reduce(lcm,1);
 // Минимальные коэффициенты после деления на НОД.
 const nums=[x,y,p,q].map(z=>L/eq(z)),g=nums.reduce(gcd);const [a,b,c,d]=nums.map(n=>n/g);
 const leftMol=[molecular(x.formula,a),molecular(y.formula,b)],rightMol=arrSum([...molProducts(p,c),...molProducts(q,d)]);
 const left=arrSum([...ionize(x,a),...ionize(y,b)]),right=arrSum([...ionize(p,c,true),...ionize(q,d,true)]);
 const l=left.map(z=>({...z})),r=right.map(z=>({...z}));
 for(const z of l){const match=r.find(v=>v.key===z.key);if(match){const n=Math.min(z.n,match.n);z.n-=n;match.n-=n;}}
 const ln=l.filter(z=>z.n),rn=r.filter(z=>z.n);
 if(!ln.length||!rn.length)return no('После сокращения одинаковых ионов изменения состава не остаётся.');
 const ng=[...ln,...rn].map(z=>z.n).reduce(gcd);for(const v of [...ln,...rn])v.n/=ng;
 const productName=z=>({'H2CO3':'углекислый газ и вода','H2SO3':'сернистый газ и вода','NH4OH':'аммиак и вода','H2S':'сероводород'})[z.formula]||z.name;
 const warnings=['Уравнение – школьная модель для выбранного соотношения растворов при обычных условиях; реальные равновесия и концентрации могут менять результат.'];
 if(mild)warnings.push('Учебное уравнение составлено по отметке ФИПИ; другие таблицы относят этот осадок к малорастворимым. Наличие осадка зависит от концентраций.');
 if([p,q].some(z=>z.formula==='NH4OH'))warnings.push('Аммиак хорошо растворяется в воде; выделение газа усиливается при нагревании.');
 if([p,q].some(z=>['H2S','H2SO3','NH4OH'].includes(z.formula)))warnings.push('Газообразные продукты могут быть опасны. Только теоретическая запись, не проводите такой опыт дома.');
 const precipitates=[p,q].filter(z=>z.value==='Н'&&!special(z)).map(z=>({formula:z.formula,color:z.color}));
 return {status:mild?'условно':'идёт',message:'В принятой школьной модели образуется '+[...new Set([p,q].filter(z=>special(z)||z.value==='Н'||weak(z)).map(productName))].join(', ')+'.',molecular:show(leftMol)+' → '+show(rightMol),full:show(left)+' → '+show(right),net:show(ln)+' → '+show(rn),precipitates,warnings};
}
export const reakciya=obmen;
export function trenirovka(k=20,rnd=Math.random){
 if(!Number.isInteger(k)||k<1||k>100)throw new Error('Число заданий от 1 до 100.');
 const pool=[...cache.values()].filter((z,i,a)=>!z.diff&&['Р','М','Н'].includes(z.value)&&z.raw!=='Р*'&&z.c.id!=='H'&&z.formula!=='NH4OH'&&a.findIndex(v=>v.formula===z.formula)===i);
 const picked=[];while(picked.length<k&&pool.length){const i=Math.max(0,Math.min(pool.length-1,Math.floor(rnd()*pool.length)));const z=pool.splice(i,1)[0];picked.push({formula:z.formula,vopros:'Растворяется ли '+pokFont(z.formula)+' в воде?',otvet:z.value,obyasnenie:z.explanation});}return picked;
}
