import test from 'node:test';
import {drobi,mathHtml,doBallov} from '../site/js/engine/egefiz.js';
import {ALL_PARTS,NABORY} from '../scripts/lib/egefiz-nabor.mjs';
import assert from 'node:assert/strict';
import {BANK,TASKS,POINTS,MAKS,SCALE,gotovyyVariant,sobratVariant,proverit,manual,svgZadaniya,planPodgotovki,testovyj,CONSTANTS} from '../site/js/engine/egefiz.js';
const near=(x,y,where='')=>assert.ok(Math.abs(x-y)<=1e-8*Math.max(1,Math.abs(y)),where+': '+x+' ≠ '+y);
const numeric=s=>Number(String(s).replace(/−/g,'-').replace(',','.').match(/-?\d+(?:\.\d+)?/)[0]);
const G=10;
// Independent recalculation: work in SI, express the requested quantity from
// the physical constraints rather than reading the displayed answer.
function solve(c,p){
 const [a,b,d,e,f]=p;
 switch(c){
 case 'slope':return (b-a)/d;
 case 'triangle':return a*b*.5;
 case 'trapezoid':return a*d+(b-a)*d/2;
 case 'velocity':return a+b*d;
 case 'centripetal':return a/(b/a);
 case 'difference_force':return a/d-b/d;
 case 'lift':return a*G+a*b;
 case 'friction':return d/a-b*G;
 case 'hooke':return a*b;
 case 'atwood':return G-2*a*G/(a+b);
 case 'gravity':return a/b/b;
 case 'incline':return (G*b)*a;
 case 'stick':return b/(1+d/a);
 case 'work_g':return -G*b*a;
 case 'impulse':return (a*b+d*e)/a;
 case 'spring_energy':return a*b*b*.5;
 case 'delta_ke':return .5*a*d*d-.5*a*b*b;
 case 'power':return a*G*(b/d);
 case 'hypot':return Math.hypot(a,b);
 case 'lever':return (a*G/b)*(d/100)*100;
 case 'arch':return (d===undefined?b:0)*1e-6*a*G;
 case 'depth':return a*1e3/(G*b);
 case 'press':return d/a*b;
 case 'osc_path':return (a*b)*4*d;
 case 'ratio':return a/b;
 case 'submerged':return (b*1e-6*a/d)*1e6;
 case 'gas_volume':return (a*.001*b/d)*1000;
 case 'mono':return 1.5*a*1e3*b*.001;
 case 'rms':return Math.sqrt(a*a*b);
 case 'humidity':return 100*a/b;
 case 'product':return a*b;
 case 'heat_kj':return a*(b*d)/1000;
 case 'subtract':return a-b;
 case 'carnot':return (a-b)/a*100;
 case 'series':return a*d+b*d;
 case 'parallel_current':return d*(1/a+1/b);
 case 'terminal':return a/(1+d/b);
 case 'res_power':return (b/d)**2*a;
 case 'harmonic':return 1/(1/a+1/b);
 case 'triple':return a*(b*d);
 case 'emf':return a*(b/d);
 case 'lc_ratio':return a/Math.sqrt(b*d);
 case 'square_div':return a*(a/b);
 case 'lens':return 1/(1/b-1/a);
 case 'reciprocal':return 1/a;
 case 'reflect':return 180-2*a;
 case 'magnify':return d*b/a;
 case 'mirror':return 2*(a+b); // replaced below by direct symmetry
 case 'decay':return a*Math.exp(-Math.LN2*d/b);
 case 'decayed':return a-a*Math.exp(-Math.LN2*d/b);
 case 'scale':return [a+b*d,b];
 // Derived-quantity vectors for the five statements.
 case 'mech_acc':{const v=b+d*e;return {v,s:(v+b)*e/2,F:a*(v-b)/e,p:a*v,E:a*v*v/2};}
 case 'mech_fric':{const N=a*G,fr=d*N,acc=b/a-d*G;return {N,fr,a:acc,W:b*e,Wnet:a*acc*e};}
 case 'spring_metrics':{const F1=a*b,F2=2*F1,W1=F1*b/2,W2=F2*b;return {F1,F2,W1,W2,dW:W2-W1};}
 case 'float_metrics':{const V=a*1e-6,m=V*b,G0=m*G,Fa=1000*G*V;return {m,G:G0,Vsub:m/1000*1e6,Fa,Fhold:Fa-G0};}
 case 'fall_metrics':{const t=Math.sqrt(2*b/G),v=G*t;return {t,v,E:.5*a*v*v,G:a*G,p:a*v};}
 case 'collision_metrics':{const p0=a*d,v=p0/(a+b),E0=p0*d/2,E=p0*v/2;return {p:p0,v,E0,E,loss:E0-E};}
 case 'osc_metrics':{const T=1/a;return {T,x:b,s:4*b,N:3/T,quarter:T/4};}
 case 'isobar_metrics':{const p=a*1000,V=b*.001,V2=V*d,T2=e*d,A=p*(V2-V),dU=1.5*p*V2-1.5*p*V;return {V:V2*1000,T:T2,A,dU,Q:A+dU};}
 case 'isochor_metrics':{const U0=1.5*a*1000*b*.001,U=2*U0;return {p:2*a,T:2*d,U0,U,Q:U-U0};}
 case 'engine_metrics':{const eta=(a-b)/a,W=d*eta;return {eta:eta*100,W,Qc:d-W,dT:a-b,cycles:3*W};}
 case 'mix_metrics':{const T=(a*d+b*e)/(a+b);return {T,m:a+b,Q:4200*b*(e-T),C:4200*(a+b),dT:T-d};}
 case 'ice_metrics':{const Q1=a*b*2100,Q2=a*330000;return {Q1,Q2,Q:Q1+Q2,mass:a,C:a*2100};}
 case 'iso_metrics':{const V=b/d,p=a*d;return {p,ratio:b/V,U:1.5*p*V,V,dU:1.5*(p*V-a*b)};}
 case 'gas_metrics':{const n=a*.001/.004,PV=n*8.31*b;return {n,N:n*6,U:PV*1.5,PV,M:a/n};}
 case 'cap_metrics':{const C=a*1e-6/d,q=a*1e-6*b,U=q/C,W=q*U/2;return {C:C*1e6,q:q*1e6,U,W:W*1e6,ratio:U/b};}
 case 'parallel_metrics':{const I1=b/a,I2=b/(2*a);return {I1,I2,I:I1+I2,P1:I1*b,P:(I1+I2)*b};}
 case 'series_metrics':{const R=3*a,I=b/R,U1=I*a,U2=b-U1;return {R,I,U1,U2,P:b*I};}
 case 'source_metrics':{const I=a/(b+d),U=a-I*b,P=U*I,loss=I*(a-U);return {I,U,P,loss,eta:100*P/(P+loss)};}
 case 'ind_metrics':{const em=(a*b)/d,I=em/e,P=I*em;return {em,I,q:I*d,P,Q:P*d};}
 case 'lens_metrics':{const Fm=1/(100/a+100/b),G=b/a;return {F:Fm*100,D:1/Fm,G,H:d*G,distance:a+b};}
 case 'cap_parallel':{const c=a*1e-6,q=c*b,W=q*b/2;return {C:2*c*1e6,q:q*1e6,Q:2*q*1e6,W:W*1e6,total:2*W*1e6};}
 case 'density':{const m=a/G,V=(a-b)/(1000*G);return m/V;}
 case 'brake':return (a*a/(2*b))/G;
 case 'slope_pull':return a*G*d+b*a*G*e;
 case 'spring_mass':return (a*d+b*d)/G;
 case 'gas_fraction':return (b/e)/(a/d);
 case 'isobar_heat':{const W=a*1000*(d-b)*.001;return W+1.5*W;}
 case 'density_gas':return a*(d/f)/(b/e);
 case 'mix':return (a*d+b*e)/(a+b);
 case 'ice_mix':{const initial=a*4200*d-b*2100*e;assert.ok(initial>b*330000);return (initial-b*330000)/(4200*(a+b));}
 case 'gas_mix':return (a*d+b*e)/(d+e);
 case 'cycle':{// p от a до 2a, V от b до d*b (если d не задан, то 2)
  const k=d??2,p2=2*a,V2=k*b,W=(p2-a)*(V2-b),Q12=1.5*(p2-a)*b,Q23=p2*(V2-b)+1.5*p2*(V2-b);return W/(Q12+Q23)*100;}
 case 'vapor':{const total=a*b+d,rho=total/(2*a);return Math.min(1,rho/b)*100;}
 case 'branch_power':{const U=a/(1+(b+e)/(d/2));return U*U/d;}
 case 'charge_share':{const c1=a*1e-6,c2=b*1e-6,q=c1*d;return (q*d/2-q*q/(2*(c1+c2)))*1e6;}
 case 'lc_current':{const W=.5*a*1e-6*d*d,Wc=.5*a*1e-6*e*e;return Math.sqrt(2*(W-Wc)/b);}
 case 'bessel':{const x=(a+b)/2,y=a-x;return 1/(1/x+1/y);}
 case 'collision_spring':{const p0=a*d,E=.5*p0*p0/(a+b);return Math.sqrt(2*E/e);}
 case 'blocks':return d*G*a/a*(a+b);
 case 'pendulum':{const E=a*G*d;return a*G+2*E/b;}
 case 'incline_stop':return (a-d*b*f)/e;
 default:throw Error('Нет независимой проверки '+c);
 }
}
test('Структура по приложенной демоверсии ФИПИ, 26 заданий и 45 баллов',()=>{
 assert.deepEqual(POINTS.slice(1),[1,1,1,1,2,2,1,1,2,2,1,1,1,2,2,1,2,2,1,1,3,2,2,3,3,4]);
 assert.equal(POINTS.slice(1,21).reduce((a,b)=>a+b),28);assert.equal(POINTS.reduce((a,b)=>a+b),45);
 assert.equal(TASKS.length,328);assert.equal(new Set(TASKS.map(t=>t.id)).size,328);
 for(let n=1;n<=26;n++){assert.equal(BANK[n].length,n<=20?14:8);for(const t of BANK[n]){assert.equal(t.maxPoints,POINTS[n]);assert.equal(t.part,n<=20?1:2);assert.ok(t.prompt&&t.hint&&t.fakt&&t.source&&t.checked&&t.steps.length);if(n>20)assert.ok(t.criteria.length>=3);}}
});
test('Каждый числовой ответ и развёрнутый расчёт проверен независимо',()=>{
 let count=0;
 for(const t of TASKS){
  if(!t.check||t.kind==='multi'||t.kind==='match')continue;
  const v=t.check==='mirror'?2*(t.params[0]+t.params[1]):solve(t.check,t.params);
  if(t.kind==='pair'){near(v[0],numeric(t.pair[0]),t.id);near(v[1],numeric(t.pair[1]),t.id);}
  else {if(t.numeric!==undefined)near(v,t.numeric,t.id);const expected=t.roundDigits===undefined?v:Number(v.toFixed(t.roundDigits));near(numeric(t.displayAnswer),expected,t.id);}
  count++;
 }
 assert.equal(count,194);
});
test('Каждое утверждение с вычислениями и пара опытов проверены независимо',()=>{
 for(const t of TASKS.filter(t=>t.kind==='multi')){
  if(t.check==='experiment'){
   const valid=[];t.params.forEach((r,i)=>t.params.slice(i+1).forEach((s,k)=>{if(r[0]!==s[0]&&r[1]===s[1]&&r[2]===s[2])valid.push(String(i+1)+String(i+k+2));}));assert.deepEqual(valid,[t.answer],t.id);continue;
  }
  let truth=t.truth;if(t.check){const metrics=solve(t.check,t.params);truth=t.predicates.map(([key,v])=>Math.abs(metrics[key]-v)<1e-7*Math.max(1,Math.abs(v)));assert.deepEqual(truth,t.truth,t.id);}
  assert.equal(truth.map((x,i)=>x?i+1:'').join(''),t.answer,t.id);
  assert.equal(new Set(t.options).size,t.options.length);assert.ok([2,3].includes(t.answer.length));
 }
});
test('Все соответствия, ответы и частичный балл',()=>{
 for(const t of TASKS.filter(t=>t.part===1)){
  assert.equal(proverit(t,t.answer),t.maxPoints,t.id);assert.equal(proverit(t,''),0);
  if(t.kind==='match'){
   if(t.correctLabels)assert.deepEqual([...t.answer].map(x=>t.labels[+x-1]),t.correctLabels,t.id);
   const b=(+t.answer[0]%t.labels.length+1)+t.answer.slice(1);
   assert.equal(proverit(t,b),1,t.id);assert.equal(proverit(t,t.answer+'1'),0);
  }else if(t.kind==='multi'){
   assert.equal(proverit(t,[...t.answer].reverse().join('')),t.maxPoints);
   assert.equal(proverit(t,t.answer+'1'),t.maxPoints===2?1:0,t.id);
   assert.equal(proverit(t,t.answer.slice(1)),t.maxPoints===2?1:0);
   assert.equal(proverit(t,t.answer+'11'),0);
  }else if(t.kind==='pair'){assert.equal(proverit(t,t.pair.join(' ± ')),1);}
  else {assert.equal(proverit(t,t.answer.replace(',','.')),1);assert.equal(proverit(t,'NaN'),0);}
 }
 for(const t of BANK[26]){assert.equal(manual(t,4),4);assert.equal(manual(t,5),null);assert.equal(manual(t,''),null);}
});
test('8 готовых и 300 новых вариантов',()=>{
 const all=new Set();for(let i=0;i<8;i++)for(const t of gotovyyVariant(i).tasks){assert.ok(!all.has(t.id));all.add(t.id);}
 assert.equal(all.size,208);
 for(let i=0;i<300;i++){const v=sobratVariant(i).tasks;assert.equal(v.length,26);assert.equal(new Set(v.map(t=>t.id)).size,26);assert.equal(v.reduce((s,t)=>s+t.maxPoints,0),MAKS);assert.deepEqual(v.map(t=>t.n),Array.from({length:26},(_,k)=>k+1));}
});
test('Графики, схемы, шкалы и справочные данные',()=>{
 for(const t of TASKS.filter(t=>t.svgType)){const s=svgZadaniya(t);assert.ok(s.startsWith('<svg viewBox="0 0 '));assert.ok(!/NaN|Infinity|<ellipse|<image|<g\b/.test(s));if(t.svgType==='scale')assert.ok(t.data.index>=0&&t.data.index<=t.data.count);}
 assert.ok(CONSTANTS.some(r=>r[1].includes('4200')));
 assert.ok(CONSTANTS.some(r=>r[1].includes('6,6 · 10⁻³⁴')));
});
test('Шкала, календарь и граничные значения',()=>{
 assert.equal(SCALE.length,46);assert.equal(testovyj(8),36);assert.equal(testovyj(10),41);assert.equal(testovyj(35),80);assert.equal(testovyj(45),100);assert.equal(testovyj(46),null);assert.equal(testovyj(''),null);
 const p=planPodgotovki(100,[],8);assert.equal(p.focus.reduce((s,t)=>s+t.gain,0),45);assert.equal(p.calendar.length,8);assert.equal(planPodgotovki(101,[],3).ok,false);
});
test('Независимо вычитанные качественные ключи и соответствия',()=>{
 const exp={
  6:['21','22','32','21','11','13','31','13','31','23','13','23','22','13'],
  10:['12','13','23','22','31','23','12','13','22','13','31','11','21','23'],
  15:['22','23','21','13','21','13','32','13','11','13','12','13','43','13'],
  17:['21','12','13','12','21','41','43','41','23','41','12','13','32','13'],
  18:['23','235','34','134','45','235','45','125','45','124','15','123','13','345']
 };
 for(const [n,keys] of Object.entries(exp))assert.deepEqual(BANK[n].map(t=>t.answer),keys);
 assert.equal(BANK[21].length,8);
});

test('Дроби с чертой: формулы разбираются, единицы измерения не трогаются',()=>{
 assert.equal(drobi('v = 6 м/с, g = 10 м/с², ρ = 2 кг/м³, c в Дж/(кг·К), Н·м²/кг²').length,1);
 assert.deepEqual(drobi('a = (F − F_тр)/m = 6/2'),['a = ',{n:'F − F_тр',d:'m'},' = ',{n:'6',d:'2'}]);
 assert.deepEqual(drobi('|Г| = |b/d|'),['|Г| = |',{n:'b',d:'d'},'|']);
 assert.deepEqual(drobi('2^{−t/T}'),['2^{−t/T}']);
 assert.ok(mathHtml('1/F = 1/d + 1/b').includes('class="egfiz-frac"'));
 assert.ok(!mathHtml('v_x = Δx/3').includes('_'));
});
test('Обращение на «вы», разные ответы в парных развёрнутых вариантах',()=>{
 const ty=/(?<![А-Яа-яЁё])(ты|тебя|тебе|твой|твои|найди|реши|запиши|выбери|определи|объясни|обоснуй|сравни|проверь|подумай|учти|пренебреги|округли)(?![А-Яа-яЁё])/i;
 for(const t of TASKS)assert.ok(!ty.test([t.prompt,t.hint,t.answer,...t.steps,...(t.options||[])].join(' ')),t.id);
 for(let n=22;n<=25;n++)for(let i=0;i<4;i++)assert.notEqual(BANK[n][i].displayAnswer,BANK[n][i+4].displayAnswer,n+'.'+i);
 assert.equal(doBallov(1),'до 1 балла');assert.equal(doBallov(3),'до 3 баллов');
});
test('Листы: кегль не меньше 4,4, низ не ниже 282 мм',()=>{
 ALL_PARTS.forEach((page,i)=>{
  let niz=0;
  for(const e of page){
   if(e.t===undefined)continue;
   assert.ok(!/undefined|NaN|\^\{|_\{/.test(e.t),'лист '+i+': '+e.t);
   // мельче 4,4 бывают только нижние и верхние индексы (0,62 кегля строки)
   assert.ok(e.size>=4.39||(e.size>=3.2&&e.t.length<=8),'лист '+i+': кегль '+e.size+' «'+e.t+'»');
   niz=Math.max(niz,e.y);
  }
  assert.ok(niz<=282,'лист '+i+': низ '+niz);
 });
 for(const l of NABORY.egefiz.LISTY)l.listy().forEach(svg=>assert.ok(!/NaN|undefined|null|\[object/.test(svg),l.id));
});
