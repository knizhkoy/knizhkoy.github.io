import {BANK_A} from './egefiz-a.js';
import {BANK_B} from './egefiz-b.js';
import {BANK_C} from './egefiz-c.js';
import {BANK_D} from './egefiz-d.js';
import {shirina} from './shirina.js';
export const BANK={...BANK_A,...BANK_B,...BANK_C,...BANK_D};
export const TASKS=Object.values(BANK).flat();
export const MINUTY=235, MAKS=45, CH1MAX=28;
export const POINTS=[0,1,1,1,1,2,2,1,1,2,2,1,1,1,2,2,1,2,2,1,1,3,2,2,3,3,4];
export const NOM_TIP=['','Кинематика','Динамика','Импульс, работа и энергия','Статика, жидкости, колебания','Механика: анализ','Механика: соответствие','Молекулярная физика','Термодинамика','Молекулярная физика: анализ','МКТ и термодинамика: соответствие','Электростатика и постоянный ток','Магнетизм и электромагнитные колебания','Оптика','Электродинамика: анализ','Электродинамика: соответствие','Квантовая физика','Квантовая физика: соответствие','Физические законы','Показания прибора','Планирование опыта','Качественная задача по электродинамике','Расчётная задача по механике','Расчётная задача по МКТ и термодинамике','Сложная задача по МКТ и термодинамике','Сложная задача по электродинамике','Механика: обоснование модели и расчёт'];
export const SOURCES={fipi:'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',document:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/fi_11_2027.zip',changes:'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/Izmeneniya_KIM_EGE_2027.pdf',scale:'https://obrnadzor.gov.ru/wp-content/uploads/2026/04/tabliczy-sootvetstviya-pervichnyh-i-testovyh-ballov-ege.pdf',minimum:'https://publication.pravo.gov.ru/document/0001202612160036',date:'31.12.2026'};
export const SCALE=[0,5,9,14,18,23,27,32,36,39,41,43,44,46,48,49,51,53,54,56,58,59,61,62,64,65,67,68,70,71,73,74,76,77,79,80,82,84,86,88,90,92,94,96,98,100];
export function testovyj(v){const s=String(v).trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return n>=0&&n<=MAKS?SCALE[n]:null;}
export const normOtvet=raw=>String(raw??'').toLowerCase().replace(/ё/g,'е').replace(/−/g,'-').replace(/\s+/g,'').replace(/,/g,'.');
const dec=s=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s));
export function proverit(t,raw){
 if(t.part!==1)return null;
 const a=normOtvet(raw),b=normOtvet(t.answer);
 if(!a)return 0;
 if(t.kind==='num')return dec(a)&&Number(a)===Number(b)?1:0;
 if(t.kind==='pair'){
  if(a===b)return 1;
  const parts=a.replace(/^\(|\)$/g,'').split(/±|\+\/-|;/);
  return parts.length===2&&parts.every(dec)&&parts.every((v,i)=>Number(v)===Number(normOtvet(t.pair[i])))?1:0;
 }
 if(!/^\d+$/.test(a))return 0;
 const max=t.kind==='match'?t.labels.length:t.options.length;
 if([...a].some(c=>+c<1||+c>max))return 0;
 if(t.kind==='match'){
  if(a.length!==b.length)return 0;
  const diff=[...a].filter((v,i)=>v!==b[i]).length;
  return diff===0?t.maxPoints:diff===1?1:0;
 }
 // A repeated digit counts as a superfluous symbol. One additional, missing or
 // replaced symbol is one error, in the 2-point multiple-select tasks only.
 const remaining=[...b];let extra=0;
 for(const ch of a){const idx=remaining.indexOf(ch);if(idx>=0)remaining.splice(idx,1);else extra++;}
 const missing=remaining.length;
 if(!missing&&!extra)return t.maxPoints;
 return t.maxPoints===2&&Math.max(missing,extra)===1?1:0;
}
export const manual=(t,v)=>t.part===2&&String(v).trim()!==''&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=t.maxPoints?Number(v):null;
export function gotovyyVariant(i=0){const n=Number(i);if(!Number.isInteger(n)||n<0||n>7)throw Error('Номер варианта от 1 до 8');return {id:n+1,tasks:Array.from({length:26},(_,j)=>BANK[j+1][n])};}
function rnd(seed){let s=Number(seed)>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function sobratVariant(seed){
 const r=seed===undefined?Math.random:rnd(seed),pick=n=>Math.floor(r()*n);
 return {id:null,tasks:Array.from({length:26},(_,j)=>{
  const n=j+1;return BANK[n][pick(BANK[n].length)];
 })};
}
export const zadacha=(n,i=0)=>BANK[n]?.[((i%BANK[n].length)+BANK[n].length)%BANK[n].length]||null;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const letter=i=>'АБВГД'[i];
export const bally=n=>n%100>=11&&n%100<=14?'баллов':n%10===1?'балл':n%10>=2&&n%10<=4?'балла':'баллов';
export function vremya(s){s=Math.max(0,Math.floor(s));return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');}
export const doBallov=n=>'до '+n+' '+(n===1?'балла':'баллов');
export function planPodgotovki(goal,known,weeks){
 goal=Number(goal);weeks=Number(weeks);
 if(!Number.isInteger(goal)||goal<1||goal>100||!Number.isInteger(weeks)||weeks<1||weeks>12)return {ok:false,error:'Укажите цель от 1 до 100 тестовых баллов и срок от 1 до 12 недель.'};
 const have=[...new Set(known)].filter(n=>Number.isInteger(n)&&n>=1&&n<=26),base=have.reduce((s,n)=>s+POINTS[n],0),goalPoints=SCALE.findIndex(n=>n>=goal),need=Math.max(0,goalPoints-base);
 // Prerequisites and economical points first, followed by open tasks.
 const order=[1,2,3,4,7,8,11,12,13,16,19,20,6,10,15,17,5,9,14,18,22,23,21,24,25,26];
 const missing=order.filter(n=>!have.includes(n));let total=0;const focus=[];
 for(const n of missing){if(total>=need)break;focus.push({n,name:'№ '+n+'. '+NOM_TIP[n],gain:POINTS[n]});total+=POINTS[n];}
 const calendar=Array.from({length:weeks},(_,i)=>({week:i+1,tasks:[]}));
 focus.forEach((f,i)=>calendar[Math.min(weeks-1,Math.floor(i*weeks/Math.max(1,focus.length)))].tasks.push(f.name+' – '+doBallov(f.gain)));
 calendar.forEach((w,i)=>{if(!w.tasks.length)w.tasks.push('Повторите трудные понятия и решите задания по выбранным номерам.');w.tasks.push(i===weeks-1?'Решите полный вариант за 235 минут и сверьте баллы.':'Проверьте ошибки и повторите правило для каждого неверного ответа.');});
 return {ok:true,goal,weeks,base,goalPoints,need,focus,calendar};
}
export function listPlana(plan){
 if(!plan.ok)throw Error('Нет плана');const pages=[];let pg,y;
 const start=()=>{pg=[{t:'Мой план подготовки к ЕГЭ',x:105,y:18,size:6.4}];pages.push(pg);y=32;};
 function para(s,size=4.6,bold=false){
  let row='';const rows=[];for(const w of s.split(' ')){const q=(row+' '+w).trim();if(row&&shirina(q,size,bold)>168){rows.push(row);row=w;}else row=q;}if(row)rows.push(row);
  if(y+rows.length*size*1.45>273)start();
  rows.forEach(t=>{pg.push({t,x:14,y,size,sleva:true,zhirno:bold});y+=size*1.45;});y+=3;
 }
 start();para('Цель: '+plan.goal+' тестовых баллов по шкале 2026 года. Сейчас '+plan.base+' из 45 первичных.');para('Цель в первичных баллах: '+plan.goalPoints+'. Недостаёт: '+plan.need+'.');
 for(const w of plan.calendar){if(y>232)start();para('Неделя '+w.week,5.2,true);w.tasks.forEach(s=>para(s));}
 return pages;
}
export const format=n=>String(+Number(n).toFixed(10)).replace(/-/g,'−').replace('.',',');
const line=(x1,y1,x2,y2,c='#222',w=1.5)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const txt=(s,x,y,align='start',fs=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+fs+'" text-anchor="'+align+'" fill="#222">'+esc(s)+'</text>';
const rect=(x,y,w,h,fill='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="#222" stroke-width="1.5" fill="'+fill+'"/>';
const poly=(pts,fill='none',w=2)=>'<'+(fill==='none'?'polyline':'polygon')+' points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="#222" stroke-width="'+w+'" fill="'+fill+'"/>';
const svg=(w,h,body)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Рисунок к заданию" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
export function svgZadaniya(t){
 const d=t.data;if(!d)return '';
 if(t.svgType==='graph'){
  const {points,xtick,ytick}=d,w=370,h=230;
  const maxX=Math.max(...points.map(p=>p[0]))+xtick,minY=Math.min(0,...points.map(p=>p[1])),maxY=Math.ceil(Math.max(0,...points.map(p=>p[1]))/ytick)*ytick+ytick;
  const X=x=>52+x/maxX*288,Y=y=>188-(y-minY)/(maxY-minY)*153;
  let s='';for(let x=0;x<=maxX;x+=xtick){s+=line(X(x),35,X(x),188,'#ccc',.7)+txt(format(x),X(x),207,'middle',12);}
  for(let y=Math.floor(minY/ytick)*ytick;y<=maxY;y+=ytick){if(y<minY)continue;s+=line(52,Y(y),340,Y(y),'#ccc',.7)+txt(format(y),44,Y(y)+4,'end',12);}
  s+=line(52,35,52,188)+line(52,Y(0),340,Y(0))+txt(d.xname,350,222,'end');
  const os=d.yname.split('ₓ');
  if(os.length>1){const x=52+shirina(os[0],13,false);s+=txt(os[0],52,19)+txt('x',+x.toFixed(1),22,'start',12)+txt(os[1],+(x+shirina('x',12,false)+1).toFixed(1),19);}else s+=txt(d.yname,52,19);
  s+=poly(points.map(([x,y])=>[X(x),Y(y)]),'none',2.6);
  if(d.arrows){
   for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],x=(X(a[0])+X(b[0]))/2,y=(Y(a[1])+Y(b[1]))/2,ang=Math.atan2(Y(b[1])-Y(a[1]),X(b[0])-X(a[0]));const p=[x+6*Math.cos(ang),y+6*Math.sin(ang)];s+=poly([p,[x-6*Math.cos(ang)+4*Math.sin(ang),y-6*Math.sin(ang)-4*Math.cos(ang)],[x-6*Math.cos(ang)-4*Math.sin(ang),y-6*Math.sin(ang)+4*Math.cos(ang)]],'#222',1);}
   const labels=[[10,13],[10,-9],[-8,-9],[-8,13]];points.slice(0,4).forEach(([x,y],i)=>{s+=txt(String(i+1),X(x)+labels[i][0],Y(y)+labels[i][1],i>=2?'end':'start',13);});
  }
  return svg(w,h,s);
 }
 if(t.svgType==='circuit'){
  let s='';
  if(d.mode==='series'){
   s+=line(22,65,97,65)+rect(97,51,60,28)+line(157,65,212,65)+rect(212,51,60,28)+line(272,65,348,65)+txt('R₁ = '+format(d.r1)+' Ом',127,39,'middle')+txt('R₂ = '+format(d.r2)+' Ом',242,39,'middle');
  }else{
   s+=line(22,90,68,90)+line(68,45,68,135)+line(68,45,145,45)+rect(145,32,80,26)+line(225,45,302,45)+line(68,135,145,135)+rect(145,122,80,26)+line(225,135,302,135)+line(302,45,302,135)+line(302,90,348,90)+txt('R₁ = '+format(d.r1)+' Ом',185,21,'middle')+txt('R₂ = '+format(d.r2)+' Ом',185,111,'middle');
  }
  return svg(370,d.mode==='series'?95:160,s);
 }
 if(t.svgType==='lens'){
  const x=183,f=d.focus/d.object*115;
  let s=line(15,76,350,76)+line(x,17,x,135)+poly([[x-5,26],[x,17],[x+5,26]])+poly([[x-5,126],[x,135],[x+5,126]]);
  s+=line(x-115,76,x-115,34,'#222',2.4)+poly([[x-120,42],[x-115,34],[x-110,42]],'#222',1)+txt('предмет',x-115,24,'middle');
  for(const q of [x-f,x+f])s+=line(q,72,q,80)+txt('F',q,94,'middle');
  s+=txt('O',x+9,93)+txt('линза',x+13,22);
  return svg(370,146,s);
 }
 if(t.svgType==='levels'){
  const Y=e=>155-e*22;
  let s='';d.energy.forEach((e,i)=>{s+=line(48,Y(e),316,Y(e))+txt(d.labels[i],35,Y(e)+4,'end');});
  d.transitions.forEach(([a,b],i)=>{const x=125+i*100,y1=Y(d.energy[a]),y2=Y(d.energy[b]),sign=Math.sign(y2-y1);s+=line(x,y1,x,y2-sign*3,'#222',2)+poly([[x,y2],[x-5,y2-9*sign],[x+5,y2-9*sign]],'#222',1);});
  return svg(360,177,s);
 }
 if(t.svgType==='scale'){
  const vertical=d.unit==='°С'||d.unit==='мл';
  let s='';
  if(vertical){
   const Y=i=>195-8*i;
   s+=rect(99,25,26,180,'#fff')+rect(105,Y(d.index),14,200-Y(d.index),'#bbb');
   for(let i=0;i<=d.count;i++){let y=Y(i);s+=line(125,y,i%5===0?147:136,y);if(i%5===0)s+=txt(format(d.start+i*d.step),153,y+4,'start',13);}
   s+=txt(d.unit,112,16,'middle',14)+line(105,Y(d.index),125,Y(d.index),'#222',2.5);
   return svg(250,216,s);
  }
  const X=i=>33+15*i;
  s+=rect(14,18,338,88,'#fff')+line(X(0),66,X(20),66);
  for(let i=0;i<=d.count;i++){const x=X(i);s+=line(x,66,x,i%5===0?47:56);if(i%5===0)s+=txt(format(d.start+i*d.step),x,40,'middle',13);}
  const x=X(d.index);s+=line(x,98,x,73,'#222',2.5)+poly([[x,67],[x-5,77],[x+5,77]],'#222',1)+txt(d.unit,340,98,'end',12);
  return svg(366,116,s);
 }
 return '';
}
// Разбор строки на текст и дроби: «a/b» становится дробью с чертой; единицы измерения (м/с, кг/м³) не трогаются.
const CHLEN=/[A-Za-zА-Яа-яЁё0-9_ΔπρλνμφηεαβΦℰ√·|²³⁰¹⁴⁵⁶⁷⁸⁹⁻₀-₉ₓₐₙ^{}]/;
const chlen=(s,i)=>s[i]!==undefined&&(CHLEN.test(s[i])||s[i]===','&&(/\d/.test(s[i-1]||'')&&/\d/.test(s[i+1]||'')||s.slice(i-2,i)==='_к'));
function para(s,i,shag){const [a,b]=shag>0?['(',')']:[')','('];let n=0;for(let j=i;j>=0&&j<s.length;j+=shag){if(s[j]===a)n++;else if(s[j]===b&&!--n)return j;}return -1;}
const bezSkobok=v=>v[0]==='('&&para(v,0,1)===v.length-1?v.slice(1,-1):v;
const edinica=v=>/[А-Яа-яЁё]/.test(v.replace(/_(?:\{[^}]*\}|[А-Яа-яЁё]+(?:,max)?)/g,'').replace(/Г/g,''));
export function drobi(s){
 s=String(s);const out=[];let done=0;
 for(let i=0;i<s.length;i++){
  if(s[i]!=='/'||s.slice(0,i).split('{').length!==s.slice(0,i).split('}').length)continue;
  let a=i-1;while(a>=done){if(s[a]===')'){const o=para(s,a,-1);if(o<0)break;a=o-1;}else if(chlen(s,a))a--;else break;}
  let b=i+1;while(b<s.length){if(s[b]==='('){const c=para(s,b,1);if(c<0)break;b=c+1;}else if(chlen(s,b))b++;else break;}
  let x=a+1,y=b,num=s.slice(x,i),den=s.slice(i+1,y);
  if(num.startsWith('|')&&(num.split('|').length%2===0)){x++;num=num.slice(1);}
  if(den.endsWith('|')&&(den.split('|').length%2===0)){y--;den=den.slice(0,-1);}
  if(!num||!den||edinica(num)||edinica(den))continue;
  if(x>done)out.push(s.slice(done,x));
  out.push({n:bezSkobok(num),d:bezSkobok(den)});done=y;i=y-1;
 }
 if(done<s.length)out.push(s.slice(done));
 return out;
}
const indeksy=s=>esc(s).replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>').replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/([A-Za-zА-Яа-яЁёρληℰνφΦ])_([A-Za-zА-Яа-яЁё]+(?:,max)?)/g,'$1<sub>$2</sub>');
export const mathHtml=s=>drobi(s).map(k=>typeof k==='string'?indeksy(k):'<span class="egfiz-frac"><span>'+mathHtml(k.n)+'</span><span class="egfiz-sl">/</span><span>'+mathHtml(k.d)+'</span></span>').join('');
export function uslovieHtml(t){
 let html=t.prompt.split('\n').map(s=>'<p>'+mathHtml(s)+'</p>').join('');
 if(t.svgType)html+='<div class="egfiz-figure">'+svgZadaniya(t)+'</div>';
 if(t.labels)html+='<div class="egfiz-match"><div><b>Величины</b>'+t.options.map((s,i)=>'<p>'+letter(i)+') '+mathHtml(s)+'</p>').join('')+'</div><div><b>Варианты</b><ol>'+t.labels.map(s=>'<li>'+mathHtml(s)+'</li>').join('')+'</ol></div></div>';
 else if(t.options)html+='<ol>'+t.options.map(s=>'<li>'+mathHtml(s)+'</li>').join('')+'</ol>';
 return html;
}
export const CONSTANTS=[
 ['Десятичные приставки','гига Г: 10⁹; мега М: 10⁶; кило к: 10³; гекто г: 10²; деци д: 10⁻¹'],['Десятичные приставки','санти с: 10⁻²; милли м: 10⁻³; микро мк: 10⁻⁶; нано н: 10⁻⁹; пико п: 10⁻¹²'],
 ['Число π','3,14'],['Ускорение свободного падения g','10 м/с²'],['Гравитационная постоянная G','6,7 · 10⁻¹¹ Н·м²/кг²'],['Газовая постоянная R','8,31 Дж/(моль·К)'],['Постоянная Больцмана k','1,38 · 10⁻²³ Дж/К'],['Постоянная Авогадро N_A','6 · 10²³ моль⁻¹'],['Скорость света c','3 · 10⁸ м/с'],['Коэффициент закона Кулона','9 · 10⁹ Н·м²/Кл²'],['Электрическая постоянная ε₀','8,85 · 10⁻¹² Ф/м'],['Модуль заряда электрона e','1,6 · 10⁻¹⁹ Кл'],['Постоянная Планка h','6,6 · 10⁻³⁴ Дж·с'],
 ['Температура','0 К ≈ −273 °С'],['Атомная единица массы','1 а.е.м. = 1,66 · 10⁻²⁷ кг; эквивалент 931,5 МэВ'],['Электронвольт','1 эВ = 1,6 · 10⁻¹⁹ Дж'],
 ['Масса электрона','9,1 · 10⁻³¹ кг ≈ 5,5 · 10⁻⁴ а.е.м.'],['Масса протона','1,673 · 10⁻²⁷ кг ≈ 1,007 а.е.м.'],['Масса нейтрона','1,675 · 10⁻²⁷ кг ≈ 1,008 а.е.м.'],
 ['Плотность, кг/м³','сосна 400; бензин 710; парафин 900; спирт 800; лёд 900; керосин 800'],['Плотность, кг/м³','алюминий 2700; подсолнечное масло 900; цинк 7100; вода 1000; железо 7800'],['Плотность, кг/м³','глицерин 1260; медь 8900; ртуть 13 600; свинец 11 350'],
 ['Удельная теплоёмкость, Дж/(кг·К)','вода 4200; чугун 500; спирт 2400; железо 460; лёд 2100; свинец 130; алюминий 900; медь 380'],
 ['Удельная теплота парообразования, Дж/кг','вода 2,3 · 10⁶; спирт 9,0 · 10⁵'],['Удельная теплота плавления, Дж/кг','лёд 3,3 · 10⁵; сталь 7,8 · 10⁴; свинец 2,5 · 10⁴'],
 ['Нормальные условия','10⁵ Па, 0 °С'],['Молярная масса, г/моль','азот 28; гелий 4; аргон 40; кислород 32; водород 2; литий 6; воздух 29; неон 20; вода 18; углекислый газ 44']
];
