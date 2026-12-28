import test from 'node:test';
import assert from 'node:assert/strict';
import {razbory,poisk,pokaz,seriya,zadachi,temy} from '../site/js/engine/deeproborot.js';

test('60 разных фраз и 60 форм',()=>{
  assert.equal(razbory.length,60);
  for(const k of ['sentence','ger','inf']) assert.equal(new Set(razbory.map(r=>r[k])).size,60);
});
test('границы и знаки во всех позициях',()=>{
  for(const r of razbory) {
    const parts=r.sentence.toLowerCase().slice(0,-1).split(', ');
    assert.equal(parts.length,r.pos===1?3:2);
    assert.equal(parts.splice(r.pos===0?0:1,1)[0],[r.prefix,r.ger,r.dep].filter(Boolean).join(' '));
    assert.equal(parts.join(' '),(r.who+' '+r.main).toLowerCase());
    assert.ok(r.action && r.why.includes(' '));
  }
});
test('разметка не меняет слова и запятые',()=>{
  for(const r of razbory){
    const html=pokaz(r);
    assert.equal(html.split('</div>')[0].replace(/<[^>]*>/g,''),r.sentence);
    for(const k of ['line','verb']) assert.equal(html.split('deeproborot-'+k).length,2);
    assert.ok(html.includes(r.who+' '+r.action));
  }
});
test('вид и вопрос',()=>{
  for(const [word,q] of [['подойти','что сделав?'],['искать','что делая?'],['кататься','что делая?'],['вернуться','что сделав?']])
    assert.equal(poisk(word).find(r=>r.inf===word).question,q);
});
test('поиск без регистра, запятых и точек над ё',()=>{
  assert.equal(poisk('  ОТКРЫВ окно Лена ')[0].sentence,'Открыв окно, Лена услышала пение дрозда.');
  assert.equal(poisk('с трудом')[0].group,'с трудом разломив яблоко');
  assert.match(pokaz(poisk('напевать')[0]),/тихо <b>напевая<\/b> старую песню/);
  assert.equal(poisk('актер').length,0);
  assert.equal(poisk('контролер')[0].id,11);
  for(const pos of ['0','1','2']) assert.equal(poisk('',pos).length,20);
  assert.equal(poisk('карту','1')[0].sentence,'Капитан, развернув карту, показал нам бухту.');
});
test('пустое поле сбрасывает фильтр, неизвестный ввод даёт подсказку',()=>{
  assert.equal(poisk('').length,60);
  for(const x of ['0','-','1,5','3/4','9'.repeat(200),'<b>',',']){
    assert.equal(poisk(x).length,0);
    assert.match(pokaz(poisk(x)[0]),/Совпадений нет/);
  }
});
test('кнопки, пояснения и места ответа',()=>{
  assert.ok(zadachi.length>=80);
  assert.equal(new Set(zadachi.map(q=>q.pole+q.vopros)).size,zadachi.length);
  for(const q of zadachi){
    assert.equal(q.v.filter(x=>x.verno).length,1);
    assert.equal(new Set(q.v.map(x=>x.t)).size,q.v.length);
    assert.ok(q.v.every(x=>x.verno||x.h.length>15));
    assert.ok(q.karta.length>40 && !q.karta.includes('undefined'));
  }
  temy.forEach((_,i)=>{
    const a=zadachi.filter(q=>q.theme===i);
    assert.equal(new Set(a.map(q=>q.v.findIndex(x=>x.verno))).size,a[0].v.length);
  });
});
test('серии без повторов',()=>{
  for(const t of ['all','0','1','2','3','4']){
    const a=seriya(t);
    assert.equal(new Set(a.map(q=>q.pole.replace(/,/g,''))).size,10);
    assert.ok(a.every(q=>t==='all'||q.theme===Number(t)));
  }
});
test('контрольные ответы по смыслу',()=>{
  const answer=s=>zadachi.find(q=>q.pole.includes(s)).v.find(x=>x.verno).t;
  assert.equal(answer('Поднявшись на холм'),'мы увидели город');
  assert.equal(answer('не покладая рук'),'Запятых нет');
  assert.match(answer('Не спеша с выводами'),/^Нужны/);
});
