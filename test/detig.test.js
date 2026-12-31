import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOVAR,BY_ID,paths} from '../site/js/engine/detig-slova.js';
import {GAMES,gamesFor,task,activeTask,newState,answer,restore,resume,reveal,SYLLABLE_WORDS} from '../site/js/engine/detig.js';
const expect=(q,p)=>assert.deepEqual(q.choices.filter(p).map(x=>x.key),[q.answer]);
test('83 самостоятельных рисунка, разные контуры',()=>{
 assert.equal(SLOVAR.length,83);
 assert.equal(new Set(SLOVAR.map(s=>s.id)).size,83);
 assert.equal(new Set(SLOVAR.map(s=>JSON.stringify(s.draw()))).size,83);
 for(const s of SLOVAR)for(const mode of ['color','bw','shadow']){
  const a=paths({id:s.id},mode);assert.ok(a.length);
  for(const x of a){assert.match(x.d,/^M/);assert.ok(!/NaN|undefined/.test(x.d));}
 }
});
test('500 заданий каждого вида: ответ один, варианты без повторов, задания повторимы',()=>{
 for(const g of GAMES)for(let i=0;i<500;i++){
  const age=Math.max(g.age,3+i%4),level=1+i%5,q=task(g.id,1000+i,level,age,i);
  assert.deepEqual(q,task(g.id,1000+i,level,age,i));
  assert.equal(new Set(q.choices.map(x=>x.key)).size,q.choices.length);
  assert.equal(q.choices.filter(x=>x.key===q.answer).length,1);
  for(const o of q.choices)if(o.kind==='image')assert.ok(BY_ID[o.id]);
  switch(g.id){
  case 'pair':
   assert.equal(q.choices.length+1,4*level);expect(q,x=>x.id===q.target.id);break;
  case 'odd':
   expect(q,x=>BY_ID[x.id].group!==q.group);
   assert.equal(BY_ID[q.target.id].group,q.group);
   assert.ok(!q.choices.some(x=>x.id===q.target.id));
   assert.ok(q.choices.filter(x=>BY_ID[x.id].group===q.group).length>=3);break;
  case 'sort':expect(q,x=>x.shape===q.target.shape&&x.color===q.target.color);break;
  case 'shadow':assert.equal(q.target.shadow,true);expect(q,x=>x.id===q.target.id);break;
  case 'count':
   assert.equal(q.quantity,q.items.length);
   assert.ok(q.quantity>=1&&q.quantity<=(age<=4||level<=2?5:10));
   expect(q,x=>x.value===q.items.length);break;
  case 'row':{
   const keys=q.sequence.map(x=>x.key),period=[2,3].find(n=>keys.every((x,k)=>x===keys[k%n]));
   assert.ok(period);expect(q,x=>x.key===keys[keys.length%period]);break;
  }
  case 'home':expect(q,x=>x.id===BY_ID[q.target.id].group);break;
  case 'size':expect(q,x=>x.size===q.size);assert.equal(new Set(q.choices.map(x=>x.size)).size,3);break;
  case 'missing':
   assert.equal(new Set(q.items.map(x=>x.id)).size,q.items.length);
   assert.equal(q.items.length-q.remaining.length,1);
   expect(q,x=>q.items.some(y=>y.id===x.id)&&!q.remaining.some(y=>y.id===x.id));break;
  case 'letters':
   if(q.syllable){const syll=SYLLABLE_WORDS.find(x=>x[0]===q.target.id)[1];assert.ok(BY_ID[q.target.id].name.toUpperCase().startsWith(syll));expect(q,x=>x.value===syll);}
   else expect(q,x=>x.value===BY_ID[q.target.id].name[0].toUpperCase());break;
  }
 }
});
test('возрастные группы, буквы только с шести',()=>{
 assert.deepEqual([3,4,5,6].map(a=>gamesFor(a).length),[5,9,9,10]);assert.throws(()=>task('letters',0,1,5));
});
test('после трёх ответов выше уровень, после двух промахов ниже',()=>{
 let s=newState(3,'pair',15);
 for(let i=0;i<3;i++)s=answer(s,activeTask(s).answer).state;
 assert.equal(s.level,2);assert.equal(s.correct,0);
 for(let i=0;i<2;i++)s=answer(s,activeTask(s).choices.find(x=>x.key!==activeTask(s).answer).key).state;
 assert.equal(s.level,1);assert.equal(s.miss,0);assert.equal(s.step,4);
});
test('после пяти заданий отдых; сохранение и восстановление задания',()=>{
 let s=newState(4,'missing',111,3);
 for(let i=0;i<5;i++){
  assert.equal(answer(s,activeTask(s).answer).accepted,false);
  s=reveal(s);assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);
  s=answer(s,activeTask(s).answer).state;
 }
 assert.ok(s.rest);assert.equal(answer(s,activeTask(s).answer).accepted,false);
 assert.equal(resume(s).done,0);assert.equal(resume(s).rest,false);
 assert.equal(restore({}),null);assert.equal(restore({...s,level:0}),null);
 assert.equal(restore({...s,game:'x'}),null);
});
test('достижение границ уровней, неверный ключ не меняет состояние',()=>{
 let s=newState(6,'letters',12,5);
 for(let k=0;k<3;k++)s=answer(s,activeTask(s).answer).state;
 assert.equal(s.level,5);assert.equal(answer(s,'?').state,s);
 s=newState(3,'pair',7,1);
 for(let k=0;k<2;k++)s=answer(s,activeTask(s).choices.find(x=>x.key!==activeTask(s).answer).key).state;
 assert.equal(s.level,1);
});
test('точка входа страницы: первый ответ и смена возраста/игры',async()=>{
 const {init,draw}=await import('../site/js/detig-stranica.js');
 const nodes=new Map(),listeners=new Map();
 const make=id=>({id,value:'',textContent:'',innerHTML:'',disabled:false,addEventListener(name,fn){listeners.set(id+':'+name,fn);},setAttribute(){},classList:{add(){},remove(){},contains(){return false;}},focus(){}});
 const root={dataset:{},querySelector(s){if(!nodes.has(s.slice(1)))nodes.set(s.slice(1),make(s.slice(1)));return nodes.get(s.slice(1));}};
 let data='';
 globalThis.localStorage={getItem(){return null;},setItem(k,v){assert.equal(k,'kn-igry-dlya-detey-onlayn-v1');data=v;}};
 globalThis.document={addEventListener(){}};globalThis.window={};
 try{
  init(root);assert.equal(root.dataset.gotovo,'1');
  assert.equal(nodes.get('dg-prompt').textContent,'Найди такую же картинку.');
  assert.match(nodes.get('dg-board').innerHTML,/id="dg-option-0"/);
  listeners.get('dg-board:click')({target:{closest(){return {dataset:{answer:'jug'},id:'dg-option-0'};}},detail:1});
  assert.equal(nodes.get('dg-feedback').textContent,'Получилось!');
  assert.equal(JSON.parse(data).step,1);
  nodes.get('dg-age').value='6';listeners.get('dg-age:change')();
  assert.match(nodes.get('dg-game').innerHTML,/value="letters"/);
  nodes.get('dg-game').value='count';listeners.get('dg-game:change')();
  assert.equal(nodes.get('dg-prompt').textContent,'Сосчитай картинки и нажми число.');
  assert.match(nodes.get('dg-board').innerHTML,/detig-items/);
  for(const s of SLOVAR)assert.match(draw({kind:'image',id:s.id}),/^<svg /);
 }finally{delete globalThis.localStorage;delete globalThis.document;delete globalThis.window;}
});
