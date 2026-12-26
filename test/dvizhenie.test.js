import test from 'node:test';
import assert from 'node:assert/strict';
import {solve,convert,parseNumber} from '../site/js/engine/dvizhenie.js';
import {tasks,listyDvizhenie,selectTasks} from '../site/js/engine/dvizhenie-list.js';
import {formSpec,taskOptions} from '../site/js/dvizhenie-stranica.js';
import {shirina} from '../site/js/engine/shirina.js';
test('общее число задач и уникальность',()=>{assert.equal(tasks.length,60);assert.equal(new Set(tasks.map(t=>t.question)).size,60)});
test('прямой расчёт и единицы',()=>{let r=solve({type:'distance',values:{speed:'15',time:'2'},units:{speed:'км/ч',time:'ч',answer:'км'}});assert(r.ok);assert.match(r.answer,/30/);});
test('формы ввода',()=>assert.equal(formSpec('single','distance').keys.length,2));
test('варианты ответа без повторов',()=>{for(const q of tasks){const a=taskOptions(q);assert.equal(a.filter(x=>x.verno).length,1);assert.equal(new Set(a.map(x=>x.t)).size,a.length);}});
test('5 задач и ответы соответствуют',()=>{for(const opts of [{klass:4},{klass:5},{tip:'river'},{klass:6}]){const selected=selectTasks({...opts,kolichestvo:5}),p=listyDvizhenie({...opts,kolichestvo:5});assert.equal(p.length,2);selected.forEach((q,i)=>{assert(p[1].some(z=>z.t==='Ответ: '+q.answer));assert(p[0].some(z=>z.t===(i+1)+')'))})}});
test('все 60 помещаются на листы',()=>{for(const p of listyDvizhenie({kolichestvo:60}))for(const q of p.filter(x=>x.t)){let w=shirina(q.t,q.size,!q.sleva||q.zhirno),left=q.sleva?q.x:q.x-w/2;assert(left>=10&&left+w<=200&&q.y<=285&&q.y-q.size>=10,q.t);}});
test('две версии памятки',()=>{const a=listyDvizhenie({vid:'pamyatka'}),b=listyDvizhenie({vid:'pamyatka',cvet:false});assert.deepEqual(a[0].map(q=>q.t),b[0].map(q=>q.t));assert(a[0].some(q=>q.c==='#c2185b'));});

const qty=text=>{const m=text.match(/(\?|\d+(?:[.,]\d+)?)\s*(км\/ч|м\/мин|м\/с|км|мин|м|ч|с)/);return m?[m[1],m[2]]:[]};
function bySource(t){
 const {type,category,question}=t;
 const values={},units={};let target;
 const read=(key,str)=>{const [n,u]=qty(str);if(n==='?'){target=key;units.answer=u}else if(n!==undefined){values[key]=n;units[key]=u}};
 if(category==='single'){
  read('speed',t.v1);read('time',t.t);read('distance',t.s);
 }else if(category==='river'){
  if(type==='riverBoth'){read('downstream',t.v1);read('upstream',t.v2);target='speed'}
  else {read('speed',t.v1);read('current',t.v2);read('time',t.t);read('distance',t.s)}
 }else{
  read('v1',t.v1);read('v2',t.v2);read('time',t.t);read('distance',t.s);
  if(category==='delay'){
   read('delay',t.t);delete values.time;delete units.time;
   if(t.t.includes('? мин'))units.answer='мин';else units.answer='ч';
   target='time';
  }
  if(type==='opposite'&&t.s.includes('сначала')){
   read('initial',t.s.split(';')[0]);read('distance',t.s.split(';')[1]);
  }
  if(type==='catchup'&&t.id===41){[values.v1,values.v2]=[values.v2,values.v1];[units.v1,units.v2]=[units.v2,units.v1]}
 }
 if(type==='catchup'&&Number(values.v1)>Number(values.v2)&&target==='time'){[values.v1,values.v2]=[values.v2,values.v1];[units.v1,units.v2]=[units.v2,units.v1]}
 const direction=question.includes('против течения')?'upstream':'downstream';
 return solve({type,target,values,units,direction});
}

test("пересчёт всех 60 исходных задач",()=>{for(const t of tasks){
 const r=bySource(t);
 assert.equal(r.ok,true,'Problem '+t.id+': '+JSON.stringify(r));
 const [n,u]=qty(t.answer);
 assert.deepEqual(parseNumber(r.value),parseNumber(n),'Answer problem '+t.id);
 assert.equal(r.unit,u,'unit '+t.id);
 if(t.type==='riverBoth'){assert.equal(r.answers[1].answer,'3 км/ч')}
}});
test("100 случайных проверок",()=>{let n=12345;const rnd=x=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n%x+1;};for(let i=0;i<100;i++){const a=rnd(70),b=rnd(70),t=rnd(12);const r=solve({type:"meeting",target:"distance",values:{v1:a,v2:b,time:t}});assert.equal(r.value,String((BigInt(a)+BigInt(b))*BigInt(t)));}});
