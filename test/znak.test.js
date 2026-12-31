import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOVA,FORMY,razobrat,ZADANIYA,REZHIMY,vzyat} from '../site/js/engine/znak.js';
import {SLOGI,OSHIBKI,DIKTANT,LIST_IDS,listyZnak,proveritRazmery} from '../site/js/engine/znak-list.js';
import {LISTY} from '../scripts/lib/znak-listy.mjs';
test('170 разных слов, 80/50/40',()=>{
 assert.equal(new Set(SLOVA.map(q=>q.slovo)).size,170);
 for(const [tip,n] of [['razd',80],['tv',50],['myag',40]])assert.equal(SLOVA.filter(q=>q.tip===tip).length,n);
 for(const w of SLOVA){assert.equal(w.slogi.replace(/-/g,''),w.slovo);assert.ok(w.slogi.split('-').every(s=>[...s].filter(c=>'аеёиоуыэюя'.includes(c)).length===1),w.slovo);assert.equal((w.slovo.match(w.tip==='tv'?/ъ/g:/ь/g)||[]).length,1,w.slovo);}
});
test('Знак и соседняя буква в каждой словарной группе',()=>{
 for(const q of SLOVA){const m=q.slovo.match(/[ьъ]/),n=q.slovo[m.index+1]||'';assert.equal(m[0],q.tip==='tv'?'ъ':'ь');
 if(q.tip==='tv')assert.ok('еёюя'.includes(n)&&n,q.slovo);
 if(q.tip==='razd')assert.ok('еёюяио'.includes(n)&&n,q.slovo);
 if(q.tip==='myag')assert.ok(!n||!('аеёиоуыэюя'.includes(n)),q.slovo);
 assert.equal(razobrat(q.slovo).signs[0].tip,q.tip,q.slovo);}
});
test('Четыре вида знака, формы слов',()=>{
 for(const [w,k] of [['семья','razd'],['вьюга','razd'],['съёмка','tv'],['подъезд','tv'],['пальто','myag'],['день','myag'],['мышь','forma'],['читаешь','forma'],['учиться','forma']])assert.equal(razobrat(w).signs[0].tip,k);
 for(const w of FORMY)assert.equal(razobrat(w).signs[0].tip,'forma',w);
});
test('Заимствования и сложные слова',()=>{
 for(const w of ['бульон','почтальон','павильон','батальон','компаньон'])assert.equal(razobrat(w).signs[0].tip,'razd');
 for(const w of ['адъютант','объект','инъекция','двухъярусный','четырёхъярусный'])assert.equal(razobrat(w).signs[0].tip,'tv');
});
test('Исправления, прописные, ё и неверный ввод',()=>{
 for(const [bad,good] of [['обьявление','объявление'],['въюга','вьюга'],['подезд','подъезд'],['съол','']]){
 const q=razobrat(bad);if(good)assert.equal(q.corrected,good);else assert.ok(!q.corrected);}
 assert.equal(razobrat(' СЪЕМКА ').slovo,'съёмка');
 for(const w of ['',null,'abc','слово','семья и дом','123','<ь>'])assert.equal(razobrat(w).ok,false);
 assert.equal(razobrat('семя').ok,false);
 assert.ok(!razobrat('кьо').known);
});
test('153 задания, пять режимов, уникальный правильный ответ',()=>{
 assert.equal(ZADANIYA.length,153);assert.equal(new Set(ZADANIYA.map(q=>q.id)).size,153);
 assert.equal(new Set(ZADANIYA.map(q=>q.mode+'|'+q.pole+'|'+q.v.map(x=>x.t).join())).size,153);
 for(const q of ZADANIYA){assert.equal(q.v.filter(x=>x.verno).length,1,q.id);assert.equal(new Set(q.v.map(x=>x.t)).size,q.v.length);}
 for(const q of REZHIMY){const a=vzyat(q[0],10,()=>.4);assert.equal(a.length,10);assert.equal(new Set(a.map(x=>x.id)).size,10);assert.ok(a.some(x=>x.v[0].verno)&&a.some(x=>!x.v[0].verno));}
});
test('Контекстная вставка и переносы',()=>{
 for(const q of ZADANIYA){const r=q.v.find(x=>x.verno).t;
 if(q.mode==='vstav'){const s=q.pole.match(/[а-яё]*_[а-яё]*/i)[0].replace('_',r).toLowerCase();assert.ok(q.answer.startsWith(s+' – '),q.pole);}
 if(q.mode==='perenos'){assert.equal(r.replace('-',''),q.pole);assert.ok(r.split('-').every(x=>x.length>1));assert.ok(!/-[ьъ]/.test(r));assert.match(q.v.find(x=>!x.verno).t,/-[ьъ]/);}
 }
});
test('Слоги, пары ошибок, диктант',()=>{
 for(const [s,w] of SLOGI){const q=SLOVA.find(x=>x.slovo===w);assert.ok(q,w);assert.deepEqual(s.split(', ').sort(),q.slogi.split('-').sort(),w);}
 for(const {w,a,b} of OSHIBKI){assert.ok(a===w||b===w);assert.notEqual(a,b);assert.equal(razobrat(w).corrected,null);}
 assert.equal(new Set(DIKTANT).size,30);assert.ok(DIKTANT.every(w=>razobrat(w).known));
});
test('Восемь наборов, двенадцать страниц и размеры',()=>{
 assert.equal(LISTY.length,8);assert.equal(new Set(LISTY.map(x=>x.id)).size,8);
 assert.equal(LISTY.reduce((n,x)=>n+x.listy().length,0),12);
 for(const id of LIST_IDS)for(const p of listyZnak(id))assert.deepEqual(proveritRazmery(p),[],id);
 const svg=LISTY.flatMap(q=>q.listy());assert.equal(new Set(svg).size,12);assert.ok(svg.every(s=>!/NaN|undefined|\[object Object\]/.test(s)));
});
test('Два знака в одном слове',()=>{assert.deepEqual(razobrat('подъехать').signs.map(x=>x.tip),['tv','forma']);});
test('Страница импортируется без DOM',async()=>{assert.equal(typeof(await import('../site/js/znak-stranica.js')).zapusk,'function');});
