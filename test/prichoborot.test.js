import test from 'node:test';
import assert from 'node:assert/strict';
import { primery, razbor, forma, zadaniya, shag, seriya } from '../site/js/engine/prichoborot.js';

test('60 разных предложений, границы и знаки',()=>{
  assert.equal(new Set(primery.map(q=>q.sentence)).size,60);
  for(const q of primery){
    assert.ok(q.group.includes(q.part) && q.group.includes(' '));
    assert.ok(!q.group.split(' ').includes(q.head));
    assert.equal(q.count,Number(q.tag.includes(', ['))+Number(q.tag.includes('],')));
    assert.equal(razbor(q.sentence.replace(/,/g,'')).exact,q);
  }
});
test('местоимение и причина',()=>{
  assert.match(primery[16].reason,/местоимению/);
  assert.match(primery[18].reason,/потому что/);
});
test('суффиксы и возвратные формы',()=>{
  for(const w of ['рисующий','несущая','дышащего','строящие','прочитавшим','ушедших','улыбающийся']) assert.equal(forma(w).active,true,w);
  for(const w of ['вымытый','полученного','созданная','решённую','читаемый','хранимые','ведомый']) assert.equal(forma(w).active,false,w);
});
test('прилагательные и краткие формы',()=>{
  for(const w of ['желтый','золотой','деревянном','стеклянные','длинным','настоящий','осенняя','каменных','закрыта','построен']) assert.equal(forma(w),null,w);
});
test('две границы по запятым',()=>{
  const x=razbor('Ручей, журчащий за домом, замёрз.').found[0];
  assert.equal(x.group,'журчащий за домом'); assert.equal(x.head,'Ручей');
});
test('определяемое слово справа',()=>{
  for(const [s,h] of [['Играющий с мячом щенок устал.','щенок'],['Написанная мной сказка всем понравилась.','сказка'],['Читающий книгу мальчик улыбнулся.','мальчик'],['Летящие над лесом птицы кричали.','птицы'],['Сидящая на ветке белка грызёт орех.','белка']]){
    const x=razbor(s).found[0]; assert.equal(x.head,h); assert.ok(!x.group.includes(h));
  }
});
test('без запятых и с двумя оборотами',()=>{
  assert.equal(razbor('Девочка читающая книгу сидела у окна').found[0].group,'читающая книгу');
  assert.equal(razbor('Лист, упавший на землю, и цветок, выросший у стены.').found.length,2);
});
test('одиночное причастие',()=>{
  const x=razbor('Спящий кот мурлычет.').found[0]; assert.equal(x.group,x.part);
});
test('подсказка вместо пустого ответа',()=>{
  for(const s of ['',0,-5,'1,4','1/2','9'.repeat(700),'Мы гуляли.']) assert.ok(razbor(s).hint);
});
test('120 вопросов и единственный ответ',()=>{
  assert.equal(new Set(zadaniya.map(z=>z.pole+z.ask)).size,120);
  const positions=new Set();
  for(const z of zadaniya){
    const {v}=shag({q:z,k:0}); assert.equal(v.filter(x=>x.verno).length,1);
    assert.equal(new Set(v.map(x=>x.t)).size,v.length);
    assert.ok(v.every(x=>x.h.length>20));
    positions.add(z.index);
    if(z.ask.startsWith('Сколько')) assert.equal(z.index,z.q.sentence.split(',').length-1);
  }
  assert.equal(positions.size,3);
});
test('в серии нет двух вопросов об одном предложении',()=>{
  assert.equal(new Set(seriya().map(x=>x.q)).size,10);
});
