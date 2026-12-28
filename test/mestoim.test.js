import test from 'node:test';
import assert from 'node:assert/strict';
import {slovar} from '../site/js/engine/mestoim-slova.js';
import {razbor, zadachi, varianty, forma, priznaki} from '../site/js/engine/mestoim.js';
const find=(s,b,r)=>razbor(s).items.find(x=>x.entry.base===b && (r===undefined||x.entry.r===r));
const cases=(s,b)=>[...new Set(find(s,b).hits.flatMap(h=>h.cases))];
test('Косвенные падежи',()=>{
  for(const [s,b,c] of [['меня','я',[1,3]],['мне','я',[2,5]],['нас','мы',[1,3,5]],['ею','она',[4]],['ней','она',[2,4,5]],['им','они',[2]],['им','оно',[4]],['собою','себя',[4]]])
    assert.deepEqual(cases(s,b),c);
});
test('Предлоги',()=>{
  for(const [s,b,p] of [[' У   НЕГО ','он',1],['благодаря ему','оно',2],['о ней','она',5],['к ним','они',2],['с ним','он',4],['обо мне','я',5],['за неё','она',3],['для нас','мы',1],['внутри его','он',1],['внутри него','он',1],['вне их','они',1]])
    assert.deepEqual(cases(s,b),[p]);
  for(const s of ['благодаря нему','у его','к ей','от меня-то','вне них','не о чём']) assert.ok(razbor(s).error);
});
test('Личные и притяжательные',()=>{
  assert.deepEqual(razbor('его').items.map(t=>t.entry.base).sort(),['его','он','оно']);
  for(const x of ['его','её','их']) assert.equal(find(x,x,2).hits.length,0);
  assert.deepEqual(cases('ее','она'),[1,3]);
});
test('Согласование и одушевлённость',()=>{
  for(const [s,b] of [['нашего','наш'],['этого','этот'],['своих','свой'],['всех','весь'],['таких','такой'],['чьих','чей']])
    assert.ok(cases(s,b).includes(3));
  assert.deepEqual(cases('моей','мой'),[1,2,4,5]);
  assert.equal(find('всё','весь').hits[0].col.gender,'средний');
  assert.equal(razbor('все').items.length,2);
});
test('Предлог внутри формы',()=>{
  assert.deepEqual(find('ни в каком','никакой').hits.map(t=>t.col.gender),['мужской','средний']);
  assert.deepEqual(cases('ни с чьей','ничей'),[1,4]);
  for(const [s,b,p] of [['не с кем','некого',4],['ни о чём','ничто',5],['ни у кого','никто',1],['кое к кому','кое-кто',2],['кое о чём','кое-что',5],['ни в каком','никакой',5],['не о чем','нечего',5],['с кое-какими','кое-какой',4]])
    assert.deepEqual(cases(s,b),[p]);
});
test('Два разряда и производные',()=>{
  for(const s of ['кто','чего','каковы','чьему','скольких','которую','каким']) assert.deepEqual(razbor(s).items.map(x=>x.entry.r),[5,6]);
  for(const s of ['чьим-нибудь','кому-то','какая-либо','некоего','кое-каких','несколькими','что‑то']) assert.ok(razbor(s).items.some(x=>x.entry.r===8));
});
test('Неполные парадигмы',()=>{
  for(const s of ['себя','некого','нечего'])assert.deepEqual(find(s,s).entry.cols[0].forms[0],[]);
  assert.deepEqual(cases('нечто','нечто'),[0,3]);
  assert.deepEqual(cases('некто','некто'),[0]);
});
test('Словарь и обратный поиск',()=>{
  assert.equal(new Set(slovar.map(e=>e.r)).size,9);
  for(const e of slovar) for(const col of e.cols){
    assert.equal(col.forms.length,6);
    col.forms.forEach((a,p)=>a.forEach(w=>{
      const s=forma(e,w,p);
      const t=razbor(s).items.find(x=>x.entry===e&&x.hits.some(h=>h.col===col&&h.cases.includes(p)));
      assert.ok(t,s);
      assert.ok(priznaki(t)[0].length>10);
    }));
  }
});
test('Задания с ключами и объяснениями',()=>{
  const a=zadachi();
  assert.ok(a.length>=80);
  assert.equal(new Set(a.map(q=>q.sentence)).size,a.length);
  for(const q of a){
    const v=varianty(q);
    assert.equal(new Set(v.map(x=>x.t)).size,3);
    assert.deepEqual(v.filter(x=>x.verno).map(x=>x.t),[q.answer]);
    assert.ok(q.why.length>25);
  }
});
test('Число и лицо сохраняются во всех личных формах',()=>{
  for(const [s,person,num] of [['мною',1,'единственное'],['тебе',2,'единственное'],['вами',2,'множественное'],['о них',3,'множественное'],['к нам',1,'множественное']]){
    const [t]=razbor(s).items;
    assert.equal(t.entry.person,person);
    assert.equal(t.hits[0].col.number,num);
  }
});
test('Подсказки',()=>{
  for(const s of ['',null,0,'−','1/2','3,5','9'.repeat(1000),'ихний','евонный','<img>','ни кто','ктото','на тыы']) assert.ok(razbor(s).error);
});

