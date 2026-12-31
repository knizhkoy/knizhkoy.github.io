import test from 'node:test';
import assert from 'node:assert/strict';
import {BANK,TASKS,MAKS,CH1MAX,POINTS,MINUTY,SCALE,gotovyyVariant,sobratVariant,proverit,manual,testovyj,svgZadaniya,planPodgotovki,listPlana,uslovieHtml} from '../site/js/engine/egeobs.js';
import {ALL_PARTS} from '../scripts/lib/egeobs-nabor.mjs';
const expected={"eo-9-1": "14", "eo-9-2": "125", "eo-9-3": "2345", "eo-9-4": "14", "eo-9-5": "234", "eo-9-6": "1245", "eo-9-7": "45", "eo-9-8": "135", "eo-9-9": "1345", "eo-9-10": "13", "eo-9-11": "125", "eo-9-12": "1245", "eo-9-13": "12", "eo-9-14": "123", "eo-10-1": "125", "eo-10-2": "234", "eo-10-3": "134", "eo-10-4": "234", "eo-10-5": "235", "eo-10-6": "345", "eo-10-7": "125", "eo-10-8": "235", "eo-10-9": "234", "eo-10-10": "235", "eo-10-11": "125", "eo-10-12": "145", "eo-10-13": "124", "eo-10-14": "134", "eo-11-1": "235", "eo-11-2": "234", "eo-11-3": "123", "eo-11-4": "245", "eo-11-5": "145", "eo-11-6": "126", "eo-11-7": "246", "eo-11-8": "235", "eo-11-9": "126", "eo-11-10": "123", "eo-11-11": "156", "eo-11-12": "126", "eo-11-13": "234", "eo-11-14": "136", "eo-12-1": "35", "eo-12-2": "135", "eo-12-3": "1345", "eo-12-4": "45", "eo-12-5": "135", "eo-12-6": "1234", "eo-12-7": "25", "eo-12-8": "123", "eo-12-9": "1345", "eo-12-10": "13", "eo-12-11": "145", "eo-12-12": "1234", "eo-12-13": "25", "eo-12-14": "245", "eo-13-1": "31123", "eo-13-2": "23321", "eo-13-3": "22313", "eo-13-4": "32123", "eo-13-5": "31231", "eo-13-6": "21111", "eo-13-7": "21112", "eo-13-8": "22211", "eo-13-9": "21112", "eo-13-10": "21111", "eo-13-11": "11122", "eo-13-12": "12212", "eo-13-13": "12211", "eo-13-14": "12222", "eo-14-1": "234", "eo-14-2": "135", "eo-14-3": "124", "eo-14-4": "135", "eo-14-5": "134", "eo-14-6": "234", "eo-14-7": "235", "eo-14-8": "124", "eo-14-9": "125", "eo-14-10": "123", "eo-14-11": "235", "eo-14-12": "125", "eo-14-13": "134", "eo-14-14": "345", "eo-15-1": "23132", "eo-15-2": "21212", "eo-15-3": "22121", "eo-15-4": "11122", "eo-15-5": "12121", "eo-15-6": "21321", "eo-15-7": "13221", "eo-15-8": "11221", "eo-15-9": "13221", "eo-15-10": "12121", "eo-15-11": "31213", "eo-15-12": "32112", "eo-15-13": "11122", "eo-15-14": "21122", "eo-16-1": "346", "eo-16-2": "124", "eo-16-3": "146", "eo-16-4": "135", "eo-16-5": "456", "eo-16-6": "245", "eo-16-7": "235", "eo-16-8": "456", "eo-16-9": "123", "eo-16-10": "156", "eo-16-11": "124", "eo-16-12": "356", "eo-16-13": "123", "eo-16-14": "134", "eo-1-1": "34", "eo-1-2": "24", "eo-1-3": "36", "eo-1-4": "46", "eo-1-5": "36", "eo-1-6": "24", "eo-1-7": "35", "eo-1-8": "26", "eo-1-9": "34", "eo-1-10": "35", "eo-1-11": "13", "eo-1-12": "34", "eo-1-13": "16", "eo-1-14": "24", "eo-2-1": "123", "eo-2-2": "135", "eo-2-3": "134", "eo-2-4": "234", "eo-2-5": "123", "eo-2-6": "124", "eo-2-7": "145", "eo-2-8": "123", "eo-2-9": "345", "eo-2-10": "234", "eo-2-11": "124", "eo-2-12": "234", "eo-2-13": "124", "eo-2-14": "235", "eo-3-1": "21212", "eo-3-2": "21121", "eo-3-3": "21211", "eo-3-4": "12321", "eo-3-5": "32113", "eo-3-6": "21132", "eo-3-7": "21312", "eo-3-8": "21221", "eo-3-9": "11221", "eo-3-10": "22112", "eo-3-11": "22211", "eo-3-12": "31132", "eo-3-13": "32112", "eo-3-14": "11322", "eo-4-1": "235", "eo-4-2": "124", "eo-4-3": "135", "eo-4-4": "156", "eo-4-5": "256", "eo-4-6": "125", "eo-4-7": "246", "eo-4-8": "456", "eo-4-9": "256", "eo-4-10": "234", "eo-4-11": "456", "eo-4-12": "245", "eo-4-13": "356", "eo-4-14": "146", "eo-5-1": "245", "eo-5-2": "123", "eo-5-3": "145", "eo-5-4": "245", "eo-5-5": "145", "eo-5-6": "235", "eo-5-7": "125", "eo-5-8": "123", "eo-5-9": "345", "eo-5-10": "125", "eo-5-11": "345", "eo-5-12": "234", "eo-5-13": "345", "eo-5-14": "245", "eo-6-1": "12212", "eo-6-2": "32311", "eo-6-3": "12132", "eo-6-4": "21123", "eo-6-5": "12122", "eo-6-6": "21221", "eo-6-7": "12323", "eo-6-8": "13232", "eo-6-9": "21133", "eo-6-10": "11322", "eo-6-11": "21112", "eo-6-12": "11222", "eo-6-13": "21112", "eo-6-14": "11122", "eo-7-1": "145", "eo-7-2": "345", "eo-7-3": "136", "eo-7-4": "246", "eo-7-5": "245", "eo-7-6": "124", "eo-7-7": "126", "eo-7-8": "134", "eo-7-9": "346", "eo-7-10": "123", "eo-7-11": "235", "eo-7-12": "256", "eo-7-13": "345", "eo-7-14": "125", "eo-8-1": "235", "eo-8-2": "123", "eo-8-3": "125", "eo-8-4": "135", "eo-8-5": "145", "eo-8-6": "123", "eo-8-7": "135", "eo-8-8": "123", "eo-8-9": "135", "eo-8-10": "124", "eo-8-11": "345", "eo-8-12": "235", "eo-8-13": "234", "eo-8-14": "134"};
test('структура ФИПИ 2027: 25, 28+30=58, 210 минут',()=>{
 assert.equal(MINUTY,210);assert.equal(CH1MAX,28);assert.equal(MAKS,58);
 const independent=[1,2,1,2,2,2,2,2,1,2,2,1,2,2,2,2,2,2,3,3,3,4,3,4,6];
 assert.deepEqual(POINTS.slice(1),independent);
 assert.equal(independent.slice(0,16).reduce((s,x)=>s+x,0),28);
 assert.equal(independent.slice(16).reduce((s,x)=>s+x,0),30);
 assert.equal(independent.reduce((s,x)=>s+x,0),58);
 for(let n=1;n<=25;n++){assert.equal(BANK[n].length,n<=16?14:8);assert(BANK[n].every(t=>t.maxPoints===independent[n-1]));}
});
test('296 уникальных заданий, заполненные поля, 224 ключа по правилам',()=>{
 assert.equal(TASKS.length,296);assert.equal(new Set(TASKS.map(t=>t.id)).size,296);
 for(const t of TASKS){assert(t.fakt&&t.source&&t.checked==='31.12.2026'&&t.prompt&&t.hint&&t.steps.length&&t.answer,t.id);assert(!t.prompt.includes('\u2014'));assert.equal(t.part,t.n<=16?1:2);
 if(t.part===1){assert.equal(t.answer,expected[t.id]);assert.equal(new Set(t.options).size,t.kind==='match'?5:t.options.length);
  const computed=t.kind==='match'?t.mapping.join(''):t.truth.map((v,i)=>v?String(i+1):'').join('');
  assert.equal(computed,expected[t.id],t.id);
  assert.equal(proverit(t,t.answer),t.maxPoints);assert.equal(proverit(t,' '+t.answer.split('').join(', ')+' '),t.maxPoints);
 }else{assert(t.criteria?.length);assert.equal(proverit(t,t.answer),null);}
 }
});
test('внутри номера нет повторов и одинаковых ключей подряд; не более трёх одинаковых ключей',()=>{
 for(let n=1;n<=16;n++){const a=BANK[n],counts={};assert.equal(new Set(a.map(t=>t.prompt+'|'+t.options.join('|'))).size,14);
  for(let i=0;i<a.length;i++){const k=a[i].answer;counts[k]=(counts[k]||0)+1;if(i)assert.notEqual(k,a[i-1].answer,a[i].id);}
  assert(Math.max(...Object.values(counts))<=3,n);
 }
});
test('частичный балл: порядок, замена, пропуск, добавление, недопустимые символы',()=>{
 for(const t of TASKS.filter(t=>t.part===1)){
  const k=t.answer,wrong=Array.from({length:t.kind==='match'?t.labels.length:t.options.length},(_,i)=>String(i+1)).find(s=>t.kind==='match'?s!==k[0]:!k.includes(s));
  assert.equal(proverit(t,''),0);assert.equal(proverit(t,'0'),0);assert.equal(proverit(t,'abc'),0);assert.equal(proverit(t,k+k[0]),0);
  if(t.kind==='match'){
   assert.equal(proverit(t,k.slice(1)),0);assert.equal(proverit(t,wrong+k.slice(1)),t.maxPoints===2?1:0);
  }else{
   assert.equal(proverit(t,[...k].reverse().join('')),t.maxPoints);
   assert.equal(proverit(t,k.slice(1)),t.maxPoints===2?1:0);
   if(wrong){assert.equal(proverit(t,k+wrong),t.maxPoints===2?1:0);assert.equal(proverit(t,wrong+k.slice(1)),t.maxPoints===2?1:0);}
   assert.equal(proverit(t,k.slice(2)),0);
  }
 }
});
test('диаграммы: заново вычислены все сравнения из двух рядов данных',()=>{
 for(const t of BANK[9]){
  const {values,predicates}=t.data;
  const digits=predicates.map(([op,g,i,h,j],p)=>({gt:values[g][i]>values[h][j],lt:values[g][i]<values[h][j],eq:values[g][i]===values[h][j]}[op]?p+1:'')).join('');
  assert.equal(digits,t.answer,t.id);assert(digits.length>=2&&digits.length<=4);assert(svgZadaniya(t).includes('Условные данные'));assert(t.data.names.length===4);
 }
});
test('графики № 21: независимое решение равновесия линейных кривых',()=>{
 // Для координат рисунка исходные кривые симметричны. После горизонтального
 // сдвига на 40 решение двух линейных уравнений меняет y ровно на 109*40/384.
 for(const t of BANK[21]){
  const {curve,shift}=t.data;
  const xS=curve==='S'?40*shift:0,xD=curve==='D'?40*shift:0;
  const m=109/192,x=(72+xS+72+xD+192)/2,y=137-m*(x-72-xS),old=82.5;
  assert.equal(y<old,t.answer.startsWith('Равновесная цена повысилась'),t.id);
  assert(svgZadaniya(t).includes(curve+'1'));assert(svgZadaniya(t).includes('stroke-dasharray'));
 }
});
test('8 готовых вариантов без повторов, 300 сборок, связанные задания 17–20 и 24–25',()=>{
 const ids=new Set();function vcheck(v){assert.equal(v.tasks.length,25);assert.deepEqual(v.tasks.map(t=>t.n),Array.from({length:25},(_,i)=>i+1));assert.equal(v.tasks.reduce((s,t)=>s+t.maxPoints,0),58);assert(v.tasks.slice(16,20).every(t=>t.context===v.tasks[16].context&&t.group===v.tasks[16].group));assert.equal(v.tasks[23].title,v.tasks[24].title);}
 for(let i=0;i<8;i++){const v=gotovyyVariant(i);vcheck(v);v.tasks.forEach(t=>{assert(!ids.has(t.id));ids.add(t.id);});}
 for(let i=0;i<300;i++){const a=sobratVariant(i);vcheck(a);assert.deepEqual(a,sobratVariant(i));}
});
test('перевод баллов: табличные значения 2026, границы, порог',()=>{
 assert.equal(SCALE.length,59);assert.equal(testovyj(0),0);assert.equal(testovyj(21),42);assert.equal(testovyj(23),45);assert.equal(testovyj(43),72);assert.equal(testovyj(58),100);assert.equal(testovyj(24),47);assert.equal(testovyj(51),86);
 for(let i=1;i<=58;i++)assert(SCALE[i]>SCALE[i-1]);
 for(const x of [-1,59,1.5,'','x'])assert.equal(testovyj(x),null);
});
test('самооценка развёрнутого ответа, план подготовки и календарь',()=>{
 for(const n of [17,18,19,20,21,22,23,24,25]){const t=BANK[n][0];assert.equal(manual(t,t.maxPoints),t.maxPoints);assert.equal(manual(t,0),0);assert.equal(manual(t,''),null);assert.equal(manual(t,t.maxPoints+1),null);}
 const r=planPodgotovki(70,[1,2,3],8);assert(r.ok);assert.equal(r.base,4);assert.equal(r.goalPoints,41);assert.equal(r.need,37);assert.equal(r.calendar.length,8);assert(r.focus.reduce((s,x)=>s+x.gain,0)>=r.need);
 assert.equal(planPodgotovki(101,[],3).ok,false);assert.equal(planPodgotovki(70,[],0).ok,false);assert(listPlana(r).length);
});
test('условия, рисунки и ответы доступны для разбора каждого номера',()=>{
 for(let n=1;n<=25;n++){const t=BANK[n][0],html=uslovieHtml(t);assert(html.includes('<p>'));assert(!html.includes('undefined'));if(t.svgType)assert(html.includes('<svg'));if(t.context)assert(html.includes('Текст к заданию'));if(t.kind==='match')assert(html.includes('Категории'));}
});
test('обращение на «вы», без двойных точек', () => {
 const ty = /(?<![а-яё])(выбери|запиши|найди|соотнеси|назови|объясни|сформулируй|приведи|составь|обоснуй|изложи|используй|вспомни|отличай|различай|определи|выдели|раскрой|укажи|проверь|сравни|повтори|реши)(?![а-яё])/i;
 for (const t of TASKS) {
  assert(!ty.test([t.prompt, t.hint, ...(t.criteria || [])].join(' ')), t.id);
  assert(!/\.\.|\.;/.test(t.steps.join(' ')), t.id);
 }
});
test('разбор перечисляет ровно те варианты, что заданы в задании', () => {
 for (const t of TASKS.filter((t) => t.kind === 'multi' && t.n !== 9)) {
  const s = t.steps.join(' ');
  t.options.forEach((o, i) => assert(s.includes((i + 1) + ') ' + o.replace(/[.;]+$/, '')), t.id + ' ' + (i + 1)));
 }
});
test('диаграммы: выводы в тексте вариантов совпадают с данными', () => {
 for (const t of BANK[9]) {
  const { names, values } = t.data, V = (g, n) => values[g][names.indexOf(n)];
  t.options.forEach((o, k) => {
   let m, res;
   if ((m = /^Во? (первой|второй) группе доля ответа «(.+?)» выше доли ответа «(.+?)»\.$/.exec(o))) { const g = m[1] === 'первой' ? 0 : 1; res = V(g, m[2]) > V(g, m[3]); }
   else if ((m = /^Доли ответа «(.+?)» в обеих группах равны\.$/.exec(o))) res = V(0, m[1]) === V(1, m[1]);
   else if ((m = /^Доля ответа «(.+?)» во второй группе (меньше|больше), чем в первой\.$/.exec(o))) res = m[2] === 'меньше' ? V(1, m[1]) < V(0, m[1]) : V(1, m[1]) > V(0, m[1]);
   else assert.fail('не разобрано: ' + o);
   assert.equal(res, t.answer.includes(String(k + 1)), t.id + ' ' + (k + 1));
  });
 }
});
test('листы: кегль не мельче 4,4 и низ не ниже 282 мм', () => {
 assert(ALL_PARTS.length > 20);
 ALL_PARTS.forEach((page, k) => page.filter((o) => o.t !== undefined).forEach((o) => {
  assert(o.size >= 4.39, 'лист ' + (k + 1) + ': ' + o.size + ' ' + o.t);
  assert(o.y <= 282, 'лист ' + (k + 1) + ': ' + o.t);
 }));
});
