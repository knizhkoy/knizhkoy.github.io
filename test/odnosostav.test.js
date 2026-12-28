import test from 'node:test';
import assert from 'node:assert/strict';
import {slovar,vidy} from '../site/js/engine/odnosostav-slova.js';
import {bank,osnova,proverit,round,shag} from '../site/js/engine/odnosostav.js';

test('Пять равных групп и уникальные фразы',()=>{
  assert.equal(new Set(slovar.map(q=>q.text)).size,120);
  for(const id of Object.keys(vidy)) assert.equal(slovar.filter(q=>q.vid===id).length,24);
});
test('Разметка сохраняет все слова и границы основы',()=>{
  for(const q of bank){
    const html=osnova(q);
    assert.equal(html.replace(/<[^>]+>/g,''),q.text);
    assert.ok(html.includes('>'+q.base+'</u>'));
    assert.ok(q.why.length>20 && q.base.trim()===q.base);
    assert.equal(proverit(q.text).q,q);
  }
});
test('Формы и падежи',()=>{
  for(const [s,b,v] of [[' МНЕ   холодно!','холодно','b'],['Нет времени','Нет','b'],['Вот и наша станция','станция','n'],['Пойдешь со мной в бассейн?','Пойдёшь','d'],['Меня пригласили в кружок','пригласили','u'],['В спешке чаще забываешь мелочи','забываешь','g'],['Мы будем шить фартуки','будем шить','two']]){
    const q=proverit(s).q;
    assert.deepEqual([q.base,q.vid],[b,v]);
  }
});
test('Числа и несколько фраз',()=>{
  for(const s of ['',' ','0','−','-7','3,5','1/3','9'.repeat(400),'Ночь. Я сплю.']) assert.ok(proverit(s).hint);
});
test('Точное совпадение и ручной режим',()=>{
  assert.equal(proverit('Мне холодно.',[],true).id,'start');
  assert.equal(proverit('Мне холодно в зале.').id,'start');
});
test('Все ветви вопросов имеют выход',()=>{
  const results=new Set();
  function walk(path){
    assert.ok(path.length<7);
    const r=proverit('Здесь светло.',path);
    assert.equal(r.history.length,path.length);
    if(r.options) for(const [id] of r.options) walk([...path,id]);
    else {assert.ok(r.title && r.why);results.add(r.id);}
  }
  walk([]);
  assert.equal(results.size,10);
});
test('Различаем действие любого и конкретного лица',()=>{
  for(const [form,answer,title] of [['personal','d','Определённо-личное'],['personal','g','Обобщённо-личное'],['plural','u','Неопределённо-личное'],['state','b','Безличное'],['inf','free','Безличное (инфинитивное)']])
    assert.equal(proverit('Слово',['pred','form',form,answer]).title,title);
});
test('Один верный вариант, пояснения и разные места',()=>{
  const positions=new Set();
  let x=12;
  for(const q of bank){
    const {v}=shag({q,k:0},()=>((x=x*16807%2147483647)/2147483647));
    assert.equal(v.filter(a=>a.verno).length,1);
    assert.ok(v.every(a=>a.h));
    assert.equal(v.find(a=>a.verno).t,vidy[q.vid]??'Двусоставное');
    positions.add(v.findIndex(a=>a.verno));
    assert.equal(shag({q,k:1}),null);
  }
  assert.equal(positions.size,6);
});
test('Без повторов в серии',()=>{
  assert.equal(new Set(round(132)).size,132);
  assert.equal(round().length,10);
});
