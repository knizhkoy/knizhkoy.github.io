import test from 'node:test';
import assert from 'node:assert/strict';
import { slovar, zamena } from '../site/js/engine/slovosoch-slova.js';
import { razbor, put, zadanie } from '../site/js/engine/slovosoch.js';

test('120 разных пар, поровну трёх видов',()=>{
  assert.equal(new Set(slovar.map(q=>q.t)).size,120);
  for(const i of [0,1,2]) assert.equal(slovar.filter(q=>q.tip===i).length,40);
});
test('слова и вопросы не теряются',()=>{
  for(const q of slovar){
    assert.equal(razbor(q.t).q,q);
    assert.ok([q.gl+' '+q.zav,q.zav+' '+q.gl].includes(q.t));
    assert.match(q.vopros,/\?$/);
    assert.ok(q.pochemu.includes(q.zav.split(' ').pop()));
  }
});
test('предлог остаётся при существительном',()=>{
  const {gl,zav,vopros,vid}=razbor('  Мечтать   о МОРЕ! ').q;
  assert.deepEqual([gl,zav,vopros,vid],['мечтать','о море','о чём?','Управление']);
});
test('его в двух ролях',()=>{
  assert.equal(razbor('его книга').q.vid,'Примыкание');
  assert.equal(razbor('увидеть его').q.vid,'Управление');
  assert.equal(razbor('ее рюкзак').q.vopros,'чей?');
});
test('двусторонняя замена сохраняет главное слово',()=>{
  for(const [t,z] of zamena){
    const a=razbor(t).q,b=razbor(t.split(' ')[1]+' '+z).q;
    assert.deepEqual([a.tip,b.tip,a.gl],[0,1,b.gl]);
  }
});
test('не разбираем основу, предлог, равноправные слова и фразеологизм',()=>{
  for(const t of ['дождь идёт','в лесу','соль и перец','зарубить на носу','буду читать'])
    assert.equal(razbor(t).zag,'Не словосочетание');
});
test('подсказки при ошибках',()=>{
  for(const s of ['',null,0,'−','-4','0,5','1/2','9'.repeat(200),'текст','раз два три четыре','<img src=x>'])
    assert.ok(razbor(s).h);
});
test('путь для нового признака',()=>{
  const p=put(['алый','мак'],[true,false,true,true]);
  assert.deepEqual([p.zag,p.gl,p.zav,p.vopros],['Согласование','мак','алый','какой?']);
});
test('путь с предлогом',()=>{
  const p=put(['бежать','к','реке'],[true,true,false,true,false,true]);
  assert.deepEqual([p.zag,p.zav,p.vopros],['Управление','к реке','к чему?']);
  assert.equal(put(['на','дальнем','берегу'],[true,true,false,true]).zav,'дальнем');
  assert.equal(put(['к','окну','подойти'],[true,false,false,false,true]).zav,'к окну');
});
test('три самостоятельных слова и примыкание',()=>{
  const p=put(['очень','резко','тормозить'],[true,false,false,false,false,false,true,true]);
  assert.deepEqual([p.zag,p.gl,p.zav,p.vopros],['Примыкание','тормозить','резко','как?']);
});
test('неподходящая пара и противоречивые ответы',()=>{
  assert.equal(put(['солнце','взошло'],[false]).zag,'Не словосочетание');
  assert.match(put(['раз','два'],[true,true,false,false,false]).zag,/Проверьте/);
});
test('у каждого задания три кнопки и одно решение с объяснением',()=>{
  for(const q of slovar){
    const {v}=zadanie({q,k:0});
    assert.equal(new Set(v.map(x=>x.t)).size,3);
    assert.deepEqual(v.filter(x=>x.verno).map(x=>x.t),[q.vid]);
    assert.ok(v.every(x=>x.h.length>30));
    assert.equal(zadanie({q,k:1}),null);
  }
});
