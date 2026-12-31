import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MESTA,REGIONY,POLYA,OBRAZCY,chisto,dannye,predlozheniya,rasskaz,project,voprosy,layout,cropRect} from '../site/js/engine/maloro.js';
import {shirina} from '../site/js/engine/shirina.js';
import {RASSKAZY,POSLOVICY,KUSKI} from '../site/js/engine/maloro-slova.js';
test('Шесть видов места и три рода',()=>{
 const rows=[['gorod','городе','Мой город','свой город'],['poselok','посёлке','Мой посёлок','свой посёлок'],['selo','селе','Моё село','своё село'],['derevnya','деревне','Моя деревня','свою деревню'],['stanica','станице','Моя станица','свою станицу'],['hutor','хуторе','Мой хутор','свой хутор']];
 for(const [kind,prp,nom,acc] of rows){const a=predlozheniya({...OBRAZCY[0],kind,place:'Утро'});assert.equal(a[1][0],'Я живу в '+prp+' Утро.');assert.equal(a[1][1],nom+' называется Утро.');assert.ok(a[11][0].startsWith('Я люблю '+acc+' '));}
});
test('500 случайных сочетаний и пустые поля',()=>{
 let seed=1411;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(let k=0;k<500;k++){
  const r={kind:Object.keys(MESTA)[rand(6)],region:rand(2)?REGIONY[rand(REGIONY.length)]:'',klass:String(1+rand(4))};
  for(const [key] of POLYA)r[key]=rand(3)?(KUSKI[key]?.[rand(KUSKI[key]?.length)]||OBRAZCY[rand(2)][key]||'Петя'):'';
  for(const len of [5,8,12]){
   const v=Object.fromEntries(Array.from({length:12},(_,i)=>[i,rand(2)]));const arr=rasskaz(r,len,v);
   assert.equal(arr.length,len);const t=arr.map(a=>a.text).join(' ');assert.equal((t.match(/\./g)||[]).length,len);assert.doesNotMatch(t,/ {2,}|\.\.|undefined|null|NaN| :| –\./);
   assert.ok(arr.every(a=>a.text.length>=5&&a.text.endsWith('.')));
  }
 }
});
test('Пустой и неправильный ввод',()=>{assert.equal(dannye({kind:'constructor',region:'Неверный',klass:0}).kind,'gorod');assert.equal(dannye({kind:'__proto__'}).kind,'gorod');assert.equal(dannye({klass:'9'}).klass,'1');assert.equal(chisto('  Коля   ... —   '),'Коля');assert.throws(()=>chisto('а'.repeat(36),35),/Сократите/);assert.equal(rasskaz({},5).length,5);});
test('Замены предложений и правка',()=>{const a=rasskaz(OBRAZCY[0],5),b=rasskaz(OBRAZCY[0],5,{1:1},{11:'Люблю свой парк!'});assert.notEqual(a[1].text,b[1].text);assert.equal(b[4].text,'Люблю свой парк.');assert.equal(a[4].text,'Я люблю свой город за тихие прогулки.');});
test('Смена входных ответов меняет текст',()=>{assert.notDeepEqual(rasskaz(OBRAZCY[0],8).map(a=>a.text),rasskaz(OBRAZCY[1],8).map(a=>a.text));assert.ok(voprosy(OBRAZCY[1]).flat().join(' ').includes('селе Берёзовка'));assert.equal(voprosy(OBRAZCY[0]).length,12);});
test('Три формата и точное число страниц',()=>{for(const r of OBRAZCY) for(const [f,n] of [['full',8],['one',1],['poster',2]]){const a=project(r,f);assert.equal(a.length,n);assert.equal(new Set(a.map(p=>p.id)).size,n);assert.ok(a.every(p=>p.title&&p.lines.length));}assert.equal(project(OBRAZCY[0],'full',{cover:{title:'Мой альбом',body:'Первый абзац.\nВторой абзац.'}})[0].lines.join(' '),'Первый абзац. Второй абзац.');});
test('Лист не выходит за поля, рамка не пересекается с текстом',()=>{for(const [k] of Object.entries(MESTA))for(const f of ['full','one','poster']){const p=project({...OBRAZCY[0],kind:k},f);p.forEach((q,i)=>{for(const hasPhoto of [true,false]){const {list,frame}=layout(q,i+1,p.length,hasPhoto);assert.ok(frame.y+frame.h<=278);assert.ok(frame.h>28);for(const el of list.filter(o=>o.t)){const w=shirina(el.t,el.size,!el.sleva||el.zhirno)*1.08;assert.ok(el.size>=4.2);assert.ok(el.sleva?el.x+w<=198:el.x-w/2>=12&&el.x+w/2<=198);assert.ok(el.y<=278);}}});}});
test('Кадрирование: центры и отношение сторон',()=>{for(const [w,h] of [[6000,3000],[800,4200],[100,100]]){const a=cropRect(w,h,174,101);assert.ok(Math.abs(a.w/a.h-174/101)<1e-9);assert.equal(a.x*2+a.w,w);assert.equal(a.y*2+a.h,h);}assert.throws(()=>cropRect(0,2,3,4),/размер/);});
test('Ровно восемь образцов рассказа и десять пословиц',()=>{assert.equal(RASSKAZY.length,8);for(const [,p] of RASSKAZY){const n=p.split(/[.!?]+/).filter(x=>x.trim()).length;assert.ok(n>=6&&n<=9);}assert.equal(POSLOVICY.length,10);assert.equal(new Set(POSLOVICY).size,10);});
