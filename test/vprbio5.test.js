import test from 'node:test';
import assert from 'node:assert/strict';
import {TASKS,STRUCTURE,META,TYPE_ORDER,VARIANTS} from '../site/js/engine/vprbio5-dannye.js';
import {gotovyyVariant,sobratVariant,proveritOtvet,summaBallov,ocenkaPoBallam,svgZadaniya,podgotovkaPoTemam,normOtvet,itogVariantBally} from '../site/js/engine/vprbio5.js';
const get=n=>TASKS.filter(t=>t.type===String(n));
const maxima=[5,2,2,2,4,2,2,2,1,1,2,3,1,2,3,3,1,2];
test('описание 2027: 18 номеров, 40 баллов, части и подзадания',()=>{
 assert.deepEqual(STRUCTURE.map(r=>+r[2]),maxima);assert.equal(META.basedOnYear,2027);assert.equal(META.minutes,90);assert.equal(TASKS.length,144);
 const pp={1:[2,1,2],2:[1,1],4:[1,1],5:[2,2],12:[2,1],15:[1,1,1],16:[2,1]};
 for(let n=1;n<=18;n++){assert.equal(get(n).length,8);for(const t of get(n)){
 assert.equal(t.points,maxima[n-1]);assert.deepEqual(t.parts.map(p=>p.points),pp[n]||[maxima[n-1]]);
 assert.equal(t.parts.reduce((s,p)=>s+p.points,0),t.points);assert.ok(t.prompt&&t.fakt&&t.hint&&t.steps.length);
 for(const p of t.parts){assert.ok(p.label&&p.prompt&&p.hint&&p.steps.length&&p.displayAnswer);if(!p.auto)assert.ok(p.criteria);if(p.options)assert.equal(new Set(p.options).size,p.options.length);}
 }}
 assert.equal(new Set(TASKS.map(t=>t.id)).size,144);assert.ok(!JSON.stringify(TASKS).includes('—'));
});
test('ключ всех кратких ответов, неверный и пустой ввод, баллы',()=>{
 for(let n=1;n<=18;n++){get(n).forEach((t)=>{
 t.parts.forEach((p)=>{if(!p.auto)return;for(const v of [p.answer,...(p.accept||[])])assert.equal(proveritOtvet(p,v).bally,p.points,t.id+' '+v);assert.equal(proveritOtvet(p,'неверно').bally,0);assert.equal(proveritOtvet(p,'').bally,0);});
 });}
});
test('развёрнутые: смысловые элементы каждого ключа и отдельная самооценка',()=>{
 for(const t of TASKS)for(const p of t.parts)if(!p.auto){assert.ok(p.displayAnswer.length>8,t.id);assert.ok(p.criteria,t.id);assert.equal(proveritOtvet(p,p.answer).bally,0);}
});
test('частичные баллы для выбора и последовательностей',()=>{
 for(const t of TASKS)for(const p of t.parts)if(['set','ordered'].includes(p.mode)){
  const a=p.answer;assert.equal(proveritOtvet(p,a[0]===a[1]?a:a.split('').join(' ')).bally,2);
  assert.equal(proveritOtvet(p,a.slice(1)).bally,1,t.id);
  assert.equal(proveritOtvet(p,a+'9').bally,1,t.id);
  assert.equal(proveritOtvet(p,'9'+a.slice(1)).bally,1,t.id);
  assert.equal(proveritOtvet(p,'99').bally,0,t.id);
  if(p.mode==='set')assert.equal(proveritOtvet(p,[...a].reverse().join(', ')).bally,2,t.id);
  else assert.ok(proveritOtvet(p,a[1]+a[0]+a.slice(2)).bally<2,t.id);
 }
});
test('микроскоп и лупа: расчёт из чисел условия',()=>get(15).forEach(t=>{
 const [a,b]=t.prompt.match(/\d+/g).map(Number);const value=t.svgType==='loupe'?Math.max(a,b)/Math.min(a,b):a*b;
 assert.equal(Number(t.parts[2].answer),value);assert.equal(proveritOtvet(t.parts[2],String(value)).verno,true);
}));
test('перемешанные ответы и уникальные варианты',()=>{
 for(const n of [9,10,12,17]){const count={};for(const t of get(n)){const p=t.parts.find(p=>p.mode==='choice');count[p.answer]=(count[p.answer]||0)+1;assert.ok(p.displayAnswer.endsWith(p.options[+p.answer-1]));}assert.ok(Object.values(count).every(v=>v<=3));}
 const ids=[];for(let i=0;i<8;i++){const a=gotovyyVariant(i);assert.equal(a.length,18);assert.equal(summaBallov(a),40);ids.push(...a.map(t=>t.id));}assert.equal(new Set(ids).size,144);
 for(let seed=1;seed<=300;seed++){const a=sobratVariant(seed);assert.equal(a.length,18);assert.equal(summaBallov(a),40);assert.equal(new Set(a.map(t=>t.type)).size,18);}
});
test('шкала и нормализация',()=>{
 for(let i=0;i<=40;i++)assert.equal(ocenkaPoBallam(i),i<=10?2:i<=21?3:i<=32?4:5);
 assert.equal(normOtvet('  ЗЕЛЁНЫЙ   ЛИСТ '),'зеленыйлист');
 assert.equal(itogVariantBally(gotovyyVariant(0),maxima),40);
});
test('все рисунки состоят только из печатаемых SVG элементов; нейтральные подписи',()=>{
 for(const t of TASKS.filter(t=>t.svgType)){
 const svg=svgZadaniya(t);assert.match(svg,/<svg[^>]+viewBox="[-\d.]+ [-\d.]+ /);assert.ok(!/NaN|undefined/.test(svg),t.id);assert.ok(svg.length>160,t.id);
 for(const m of svg.matchAll(/<([a-z]+)\b/g))assert.ok(['svg','rect','line','polyline','polygon','circle','path','text'].includes(m[1]),t.id);
 assert.ok(!/aria-label="[^"]*(ядро|хлоропласт|микроскоп|лупа|цветок|рыба|гриб)/.test(svg));
 }
});
test('план по трудным номерам',()=>{
 const p=podgotovkaPoTemam(['5','10'],'2027-04-20',new Date(2027,3,10));assert.equal(p.daysLeft,10);assert.equal(p.plan.length,10);assert.equal(p.topics.length,2);
});
