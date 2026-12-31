import test from 'node:test';
import assert from 'node:assert/strict';
import {BANK,TASKS,POINTS,MAPS,ART,VISUALS,POSTERS,CONTEXTS,DATES,SCALE,NOM_TIP,orientir,testovyj,gotovyyVariant,sobratVariant,proverit,ciframi,manual,sharedKey,mapSvg,artSvg,posterSvg,planPodgotovki,listPlana,uslovieHtml} from '../site/js/engine/egeist.js';
test('Структура ЕГЭ 2027 – 22 задания, 43 балла',()=>{
 assert.deepEqual(POINTS.slice(1),[2,1,2,3,2,2,2,1,1,1,1,2,2,2,2,2,2,3,3,2,3,2]);
 assert.equal(POINTS.slice(1,13).reduce((a,b)=>a+b),20);assert.equal(POINTS.reduce((a,b)=>a+b),43);assert.equal(NOM_TIP.length,23);
 assert.equal(TASKS.length,248);assert.equal(new Set(TASKS.map(t=>t.id)).size,248);
 for(let n=1;n<=22;n++){assert.equal(BANK[n].length,n<=12?14:8);for(const t of BANK[n]){assert.equal(t.n,n);assert.equal(t.maxPoints,POINTS[n]);assert.equal(t.part,n<=12?1:2);assert.ok(t.hint&&t.fakt&&t.source&&t.steps.length,t.id);if(n>12)assert.ok(t.criteria.length>=3);}}
});
test('№ 1 и 2: ответы следуют из годов',()=>{
 const god=new Set(DATES.map(d=>d[0]));
 for(const t of BANK[1]){assert.equal(t.years.map(y=>t.labels.indexOf(y+' г.')+1).join(''),t.answer,t.id);assert.equal(new Set(t.labels).size,6);for(const y of t.years)assert.ok(god.has(y),t.id+' '+y);const l=t.labels.map(s=>parseInt(s));assert.deepEqual(l,[...l].sort((a,b)=>a-b),t.id);}
 for(const t of BANK[2]){assert.equal(new Set(t.years).size,3,t.id);assert.equal(t.years.map((y,i)=>[y,i+1]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(''),t.answer,t.id);}
 for(const n of [1,2])assert.ok(new Set(BANK[n].map(t=>t.answer)).size>=4);
});
test('№ 4: пропуски восстанавливаются по полным строкам',()=>{
 for(const t of BANK[4]){
  const values=[];for(const [i,r] of t.table.slice(1).entries())r.forEach((x,j)=>{if(/^[АБВГДЕ]$/.test(x))values['АБВГДЕ'.indexOf(x)]=t.complete[i][j];else assert.equal(x,t.complete[i][j]);});
  assert.equal(values.length,6);assert.equal(values.map(x=>t.labels.indexOf(x)+1).join(''),t.answer,t.id);assert.equal(new Set(t.labels).size,9,t.id);
 }
});
test('Соответствия и суждения',()=>{
 for(const n of [3,5,7])for(const t of BANK[n]){assert.equal(t.correctLabels.map(s=>t.labels.indexOf(s)+1).join(''),t.answer,t.id);assert.equal(new Set(t.answer).size,4);assert.equal(new Set(t.labels).size,6);assert.equal(new Set(t.options).size,4);}
 for(const n of [6,12])for(const t of BANK[n]){assert.equal(t.truth.map((v,i)=>v?i+1:'').join(''),t.answer,t.id);assert.ok(t.answer.length>=2&&t.answer.length<=4,t.id);assert.equal(new Set(t.options).size,6);assert.equal(t.steps.length,6);t.steps.forEach((s,i)=>assert.ok(s.startsWith((i+1)+') '+(t.truth[i]?'Верно':'Неверно')),t.id));}
});
test('№ 8–12: марки и схемы',()=>{
 for(const t of BANK[8]){const p=POSTERS[t.posterId];assert.equal(p.issued-p.ann,t.year,t.id);assert.ok(!posterSvg(p).includes(String(p.issued))&&!posterSvg(p).includes(String(t.year)),t.id);}
 for(const n of [8,9])for(const t of BANK[n]){assert.match(t.answer,/^[а-яё ]+$/);assert.equal(proverit(t,String(t.year)),0);assert.ok(ciframi(t,String(t.year)),t.id);}
 assert.deepEqual(BANK[9].map(t=>t.year).sort((a,b)=>a-b),[882,988,1242,1380,1478,1552,1612,1700,1774,1812,1922,1941,1944,1945]);
 for(const n of [10,11])for(const t of BANK[n]){const m=MAPS[t.mapId],point=m.points.find(p=>p[0]===t.target);assert.ok(point,t.id+' '+t.target);assert.notEqual(t.target,m.ref,t.id);if(n===10)assert.ok(t.prompt.includes('цифрой «'+point[3]+'»'),t.id);else assert.equal(t.prompt.match(/_{3,}/g).length,2,t.id);}
 for(const t of BANK[12]){const nums=MAPS[t.mapId].points.map(p=>p[3]);for(const s of t.options)for(const m of s.matchAll(/«(\d)»/g))assert.ok(nums.includes(m[1]),t.id+': '+s);}
 for(const n of [9,10,11,12])BANK[n].forEach((t,i)=>assert.equal(t.mapId,BANK[9][i].mapId));
});
test('№ 16 и 17: медали',()=>{
 for(const t of BANK[17]){const v=VISUALS[t.visualId];assert.equal(new Set(v.icons).size,4);assert.ok(t.elements[0].startsWith('Цифра '+(v.icons.indexOf(v.target)+1)+' '),t.id);assert.ok(t.elements[1].length>4);for(const k of v.icons)assert.ok(ART[k].clue&&!ART[k].clue.includes(ART[k].name),k);}
 for(const t of BANK[16]){const v=VISUALS[t.visualId];assert.equal(v.year+v.ann,v.issued);assert.ok(t.elements[1].includes(String(v.issued))&&t.elements[1].includes(String(v.year)),t.id);assert.ok(!posterSvg(v,true).includes(String(v.issued)));}
});
test('Все ответы и частичные баллы',()=>{
 for(const t of TASKS.filter(t=>t.part===1)){
  assert.equal(proverit(t,t.answer),t.maxPoints,t.id);assert.equal(proverit(t,''),0);
  if(t.kind==='word'){assert.equal(proverit(t,t.answer.toUpperCase().replace(/Ё/g,'Е')),1);for(const a of t.aliases||[])assert.equal(proverit(t,a),1);}
  if(t.kind==='match'||t.kind==='table'){
   const alternate=n=>[...t.answer].map((c,i)=>i<n?String(+c%t.labels.length+1):c).join('');
   assert.equal(proverit(t,alternate(1)),t.maxPoints-1);assert.equal(proverit(t,t.answer+'1'),0);assert.equal(proverit(t,t.answer.slice(1)),0);
   if(t.kind==='table'){assert.equal(proverit(t,alternate(2)),1);assert.equal(proverit(t,alternate(3)),1);assert.equal(proverit(t,alternate(4)),0);}
   else assert.equal(proverit(t,alternate(2)),0);
  }
  if(t.kind==='multi'){assert.equal(proverit(t,[...t.answer].reverse().join('')),2);assert.equal(proverit(t,t.answer+'1'),1);assert.equal(proverit(t,t.answer.slice(1)),1);assert.equal(proverit(t,t.answer+'11'),0);}
 }
 for(const t of TASKS.filter(t=>t.part===2)){assert.equal(manual(t,t.maxPoints),t.maxPoints);assert.equal(manual(t,t.maxPoints+1),null);assert.equal(manual(t,''),null);}
});
test('Вторая часть: критерии, элементы и общие тексты',()=>{
 for(const n of [13,14,15])for(const t of BANK[n]){assert.ok(CONTEXTS[t.contextId].text.length>=350,t.id);assert.equal(t.elements.length,n===15?2:3,t.id);}
 for(const n of [16,17,20,22])for(const t of BANK[n])assert.equal(t.elements.length,2,t.id);
 for(const n of [18,19,21])for(const t of BANK[n])assert.equal(t.elements.length,3,t.id);
 for(const t of TASKS.filter(t=>t.part===2))t.criteria.slice(0,t.maxPoints+1).forEach((s,i)=>assert.ok(s.startsWith(String(t.maxPoints-i)+' '),t.id+' '+s));
});
test('8 готовых и 300 случайных вариантов с общими блоками',()=>{
 const ids=new Set();
 for(let i=0;i<8;i++){const a=gotovyyVariant(i).tasks;assert.equal(a.length,22);for(const t of a){assert.ok(!ids.has(t.id));ids.add(t.id);}}
 assert.equal(ids.size,176);
 for(let i=0;i<300;i++){const a=sobratVariant(i).tasks;assert.equal(new Set(a.map(t=>t.id)).size,22);assert.equal(a.reduce((s,t)=>s+t.maxPoints,0),43);for(const nums of [[9,10,11,12],[13,14,15],[16,17]])assert.equal(new Set(nums.map(n=>sharedKey(a[n-1]))).size,1);}
});
test('Рисунки: точки внутри рамки, номера не пересекаются, ответ не подписан',()=>{
 for(const m of Object.values(MAPS)){
  const [x0,x1,y0,y1]=m.box;for(const p of m.points)assert.ok(p[1]>x0&&p[1]<x1&&p[2]>y0&&p[2]<y1,p[0]);
  const svg=mapSvg(m),p=[...svg.matchAll(/<circle cx="([^"]+)" cy="([^"]+)" r="8\.5"/g)].map(x=>[+x[1],+x[2]]);
  assert.equal(p.length,m.points.length,m.title);for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)assert.ok(Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])>=17,m.title);
  for(const q of m.points)if(q[0]!==m.ref)assert.ok(!svg.includes(q[0]),m.title+': '+q[0]);
 }
 for(const t of BANK[17])for(const k of VISUALS[t.visualId].icons){const s=artSvg(k);assert.ok(s.length>300,k);assert.ok(!s.includes(ART[k].name));}
 for(const t of TASKS){const s=uslovieHtml(t);assert.ok(s.length>40);assert.ok(!/undefined|NaN|\[object/.test(s),t.id);}
});
test('Шкала 2026, ориентир 2027 и план',()=>{
 assert.equal(SCALE.length,43);assert.equal(testovyj(8),32);assert.equal(testovyj(12),40);assert.equal(testovyj(42),100);assert.equal(testovyj(43),null);
 assert.deepEqual(orientir(43),{percent:100,test:100});assert.equal(orientir(44),null);assert.equal(orientir(''),null);
 const p=planPodgotovki(100,[],8);assert.equal(p.goalPoints,43);assert.equal(p.focus.reduce((s,t)=>s+t.gain,0),43);assert.equal(p.calendar.length,8);assert.ok(listPlana(p).length>=1);
 assert.equal(planPodgotovki(0,[],8).ok,false);
});
