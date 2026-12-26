import test from 'node:test';
import assert from 'node:assert/strict';
import {reshit,okruglit,sravnit,vObyknovennuyu,izObyknovennoy} from '../site/js/engine/desyatichnye.js';
import {listPamyatka,listRazryady,listyDesyatichnye,PECHAT_NABORY,primeryDesyatichnye} from '../site/js/engine/desyatichnye-list.js';
import {rationalKey,variants,renderResult} from '../site/js/desyatichnye-stranica.js';
import {shirina} from '../site/js/engine/shirina.js';

test('Точные действия и сравнение',()=>{
 assert.equal(reshit('3,45','+','1,8').otvet,'5,25');
 assert.equal(reshit('8,2','−','3,47').otvet,'4,73');
 assert.equal(reshit('0,24','·','0,3').otvet,'0,072');
 assert.equal(reshit('4,8',':','0,12').otvet,'40');
 assert.equal(sravnit('2,50','2,5').otvet,'=');
});
test('Период без округления',()=>assert.equal(reshit('1',':','3',{znakov:3}).otvet,'0,(3)'));
test('Переводы и округление',()=>{
 assert.equal(vObyknovennuyu('0,36').otvet,'9/25');
 assert.equal(izObyknovennoy('3/8').otvet,'0,375');
 assert.equal(okruglit('2,998',2).otvet,'3,00');
});
test('Неверный ввод и деление на ноль',()=>{
 assert.throws(()=>reshit('3',':','0'));assert.throws(()=>reshit('2,,4','+','1'));
});
test('Начало ответа до пояснений',()=>assert.ok(renderResult(reshit('3,45','+','1,8')).startsWith('<p class="des-result">Ответ: 5,25')));
test('Равные записи не становятся неверными вариантами',()=>{
 assert.equal(rationalKey('0,50'),rationalKey('1/2'));
 for(const otvet of ['0,50','1/2','0,(3)','<','−1,5','0','3,00']){
  const v=variants({otvet},()=>.4);assert.equal(v.filter(x=>x.verno).length,1);
  assert.equal(new Set(v.map(x=>rationalKey(x.t)||x.t)).size,v.length);
 }
});
function check(pages){
 for(const list of pages)for(const q of list){
  if(q.t){assert.ok(q.size>=4.4,JSON.stringify(q));const w=shirina(q.t,q.size,!q.sleva||q.zhirno),x=q.sleva?q.x:q.x-w/2;
    assert.ok(x>=10&&x+w<=200&&q.y-q.size>=10&&q.y+q.size*.3<=287,JSON.stringify(q));}
  else{assert.equal(q.m.join(), '0,0,1');let x=0,y=0;for(const [,a,b,c] of q.d.matchAll(/([MLHV])([\d.]+)(?: ([\d.]+))?/g)){if(a==='M'||a==='L'){x=+b;y=+c;}else if(a==='H')x=+b;else y=+b;assert.ok(x>=10&&x<=200&&y>=10&&y<=287,JSON.stringify(q));}}
 }
}
test('Памятка и таблица: цвет и чёрно-белая',()=>{
 for(const fn of [listPamyatka,listRazryady])for(const c of [true,false])check(fn(c));
});
test('Четыре готовых листа по 8 задач и отдельные ответы',()=>{
 assert.equal(PECHAT_NABORY.length,4);
 for(const n of PECHAT_NABORY){assert.equal(n.zadachi.length,8);const p=listyDesyatichnye(n);assert.equal(p.length,2);check(p);for(const q of n.zadachi)assert.ok(p[1].some(z=>z.t?.includes('Ответ: '+q.otvet)&&z.c==='#c2185b'));}
});
test('Все 30 режимов тренировки и листы без пустых примеров',()=>{
 for(const vid of ['slozhenie','vychitanie','umnozhenie','delenie','sravnenie','okruglenie','v-ob','iz-ob','na10','smeshannye'])for(const uroven of [1,2,3]){
  const a=primeryDesyatichnye({vid,uroven,skolko:20,posev:17});assert.equal(new Set(a.map(q=>q.uslovie)).size,20);
  const one=t=>/^0*1(?:[,.]0*)?$/.test(t||'');assert.ok(a.every(q=>!(q.znak==='·'&&(one(q.a)||one(q.b))||q.znak===':'&&one(q.b))));
  check(listyDesyatichnye(a));
 }
});
test('Неполный лист ошибок',()=>{const a=PECHAT_NABORY[0].zadachi.slice(0,1);assert.equal(listyDesyatichnye(a).length,2);check(listyDesyatichnye(a));});


test('Нумерация со скобкой и отступом в задачах и ответах; знак столбика',()=>{
 const p=listyDesyatichnye({vid:'smeshannye',uroven:2,skolko:18,posev:1});
 for(const page of p){
  const nums=page.filter(q=>/^\d+\)$/.test(q.t||''));
  assert.ok(nums.length>0);
  for(const n of nums){const expr=page.find(q=>q.t&&q.y===n.y&&q.x===n.x+12);assert.ok(expr);assert.ok(expr.x-n.x-shirina(n.t,n.size,true)>=3);}
  assert.ok(!page.some(q=>q.t?.startsWith('№ ')));
  assert.ok(!page.some(q=>q.t==='книжкой.рф'));
 }
 const memo=listPamyatka()[0];assert.ok(memo.some(q=>q.t==='×'));assert.ok(memo.some(q=>q.t==='·'));assert.ok(memo.some(q=>q.t?.includes('0,24 · 0,3')));
});
