import test from 'node:test';
import assert from 'node:assert/strict';
import {SUBJECTS,IDs,granicy,perevod,slozhit,celOcenka,moi,shkala2026} from '../site/js/engine/ogebal.js';
const data={ru:[38,16,27,34,37,15,26,33],ma:[31,8,15,22,31,8,15,22],ob:[32,13,21,28,37,14,24,32],bi:[47,13,26,38,47,13,26,38],gg:[31,12,19,26,31,12,19,26],inf:[21,5,11,17,21,5,11,17],fi:[39,10,20,30,39,10,20,30],hi:[38,10,21,31,38,10,21,31],is:[35,11,20,29,37,11,21,30],li:[40,16,25,33,40,16,25,33],en:[68,29,46,58,68,29,46,58],de:[68,29,46,58,68,29,46,58],fr:[68,29,46,58,68,29,46,58],es:[68,29,46,58,68,29,46,58]};
const u=(k,b)=>k==='ru'?Math.min(b,12):k==='ma'?Math.min(b,11):null;
test('14 шкал: все целые баллы и границы 2026/ориентир 2027',()=>{
 for(const[k,[max,a,b,c,old,x,y,z]]of Object.entries(data)){
  assert.equal(SUBJECTS[k].max,max);assert.deepEqual(granicy(k),[a,b,c]);
  assert.deepEqual(shkala2026(k),[[0,x-1],[x,y-1],[y,z-1],[z,old]]);
  for(let n=0;n<=max;n++)assert.equal(perevod(k,n,u(k,n)).o,n>=c?5:n>=b?4:n>=a?3:2,k+' '+n);
 }
});
test('Математика: геометрия, пороги и профиль',()=>{
 assert.equal(perevod('ma',20,1).o,2);
 assert.equal(perevod('ma',8,2).o,3);
 assert.equal(perevod('ma',21,2).o,4);
 assert.equal(perevod('ma',22,2).o,5);
 assert.deepEqual(perevod('ma',19,6).profile.map(x=>x.ok),[true,true,false]);
 assert.throws(()=>perevod('ma',31,2));assert.throws(()=>perevod('ma',9,10));
});
test('Русский: отдельно ГК, ФК не входит, пороги только ориентир',()=>{
 assert.equal(perevod('ru',27,5).o,3);assert.equal(perevod('ru',27,6).o,4);
 assert.equal(perevod('ru',34,8).o,4);assert.equal(perevod('ru',34,9).o,5);
 assert.equal(perevod('ru',38,12).orient,true);assert.throws(()=>perevod('ru',38,11));
});
test('Суммы по заданиям совпадают с официальными максимумами',()=>{
 const lengths=[18,25,20,26,30,16,22,23,23,5,38,38,38,38];
 IDs.forEach((k,i)=>{let d=SUBJECTS[k];assert.equal(d.tasks.length,lengths[i]);assert.equal(slozhit(k,d.tasks.map(t=>t[1])).b,data[k][0]);assert.equal(slozhit(k,d.tasks.map(()=>0)).o,2);});
 assert.equal(slozhit('ma',SUBJECTS.ma.tasks.map(t=>SUBJECTS.ma.geo.includes(t[0])?t[1]:0)).u,11);
 assert.equal(slozhit('ru',SUBJECTS.ru.tasks.map(t=>t[0]==='ФК1'?1:0)).u,0);
});
test('Цель: прямой перебор минимального числа полностью выполненных заданий',()=>{
 for(const k of IDs)for(const m of [3,4,5]){const r=celOcenka(k,m),d=SUBJECTS[k];let ways=d.tasks.filter(t=>d.first.includes(t[0])).map(t=>t[1]).sort((x,y)=>y-x);
 let idx=ways.findIndex((_,i)=>ways.slice(0,i+1).reduce((a,b)=>a+b,0)>=r.min);assert.equal(r.count,idx<0?null:idx+1);}
 assert.equal(celOcenka('ma',4).min,15);assert.equal(celOcenka('ma',4).geo,2);
});
test('Неверный ввод отклоняется без округления',()=>{
 for(const v of ['','-1','1,5','2/3','4e1','Infinity',-1,1.5,100,NaN,null])assert.throws(()=>perevod('ma',v,2));
 assert.throws(()=>perevod('zh',1,null));assert.throws(()=>slozhit('ma',[1]));assert.throws(()=>slozhit('ma',Array(25).fill(99)));assert.throws(()=>perevod('ru',20,''));
});
test('Четыре предмета, среднее, повтор и обязательные предметы',()=>{
 const a=[{k:'ma',b:18,u:3},{k:'ru',b:29,u:7},{k:'gg',b:25},{k:'inf',b:17}];
 const x=moi(a);assert.deepEqual(x.results.map(r=>r.o),[4,4,4,5]);assert.equal(x.average,4.25);
 assert.throws(()=>moi([a[0],a[1],a[0],a[2]]));assert.throws(()=>moi([a[0],a[0],a[2],a[3]]));
});
test('Следующая отметка учитывает отдельное условие',()=>{
 let r=perevod('ma',19,1);assert.equal(r.next,3);assert.equal(r.geo,1);
 r=perevod('ru',27,5);assert.equal(r.next,4);assert.equal(r.gk,1);
 assert.equal(perevod('ma',31,11).next,null);
});
