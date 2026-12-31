import test from 'node:test';
import assert from 'node:assert/strict';
import {predlozheniya as bank,poUrovnyu,proverit,zadanie,seriya,temy} from '../site/js/engine/glavchl.js';
import {marked,panel} from '../site/js/glavchl-stranica.js';
import {listGlavchl,gruppy,target} from '../site/js/engine/glavchl-list.js';
import {shirina} from '../site/js/engine/shirina.js';
import {LISTY,cards} from '../scripts/lib/glavchl-listy.mjs';

test('Разные фразы всех тем и уровней',()=>{
  assert.ok(bank.length>=150);
  assert.equal(new Set(bank.map(a=>a.text)).size,bank.length);
  for(const l of [1,2,3])assert.ok(poUrovnyu(l).length>=30);
  temy.forEach((_,i)=>assert.ok(poUrovnyu(0,i).length));
});
test('Слова, вопросы и связи',()=>{
  for(const a of bank){
    assert.equal(a.tokens.map(x=>x.w).join(' ')+'.',a.text);
    for(const x of a.parts)if(x.r!=='-'){
      assert.ok(x.q.endsWith('?'));
      if(x.from)assert.ok(a.parts.some(z=>z.t===x.from));
    }
    assert.ok(a.s);
    assert.equal(!a.p,[6,7].includes(a.tema));
    assert.ok(marked(a).includes('gc-s'));
  }
});
test('Частица, будущее время и составное сказуемое',()=>{
  for(const s of ['не ест','будет читать','любит рисовать']){
    const a=bank.find(x=>x.s===s);
    assert.equal(a.tokens.filter(z=>z.r==='s').length,2);
  }
});
test('Союз и совместное действие',()=>{
  assert.equal(poUrovnyu(0,12)[0].tokens[1].r,'i');
  assert.equal(poUrovnyu(0,13)[0].tokens[1].r,'p');
  assert.equal(bank.find(a=>a.text.startsWith('Портрет')).base,'художник нарисовал');
});
test('Отклик на выбор ребёнка',()=>{
  assert.ok(panel.includes('gc-next'));
  assert.equal(bank[0].text,'Ёж несёт яблоко.');
  assert.match(proverit(bank[1],0,'p').answer,/Верно! рисует → \(кто\?\) Лена/);
  assert.ok(!proverit(bank[1],2,'s').ok);
  assert.match(proverit(bank[1],1,'s').answer,/Лена → \(что делает\?\) рисует/);
});
test('Пять типов заданий, единственный ответ на разных позициях',()=>{
  for(let k=0;k<5;k++){
    const rows=bank.map(a=>zadanie(a,k)).filter(Boolean);
    assert.ok(rows.length>=50);
    assert.equal(new Set(rows.map(q=>q.v.findIndex(x=>x.verno))).size,3);
    for(const q of rows){
      assert.equal(q.v.filter(x=>x.verno).length,1);
      assert.equal(new Set(q.v.map(x=>x.t)).size,q.v.length);
      assert.ok(q.v.every(x=>x.t&&x.h));
    }
  }
});
test('В каждой серии десять разных предложений',()=>{
  for(const l of [0,1,2,3])for(let k=-1;k<5;k++)
    assert.equal(new Set(seriya(l,k).map(q=>q.a.id)).size,10);
});
test('Нет повторов упражнений. В последней группе есть зависимые слова',()=>{
  assert.equal(new Set(gruppy.flat()).size,gruppy.flat().length);
  for(const a of gruppy[4])assert.ok(target(a).from);
});
test('Восемь разных А4 с карточками',()=>{
  const pages=LISTY.map(x=>x.listy()[0]);
  assert.equal(new Set(pages).size,8);
  for(const q of LISTY){
    assert.ok(cards().includes(q.id+'.pdf'));
    assert.ok(q.listy()[0].includes('width="210mm" height="297mm"'));
  }
  assert.ok(!pages[1].includes('#c2185b')&&pages[7].includes('#c2185b'));
});
test('Поля, кегль, низ страницы, пересечения текста и линий',()=>{
  LISTY.forEach(({id},i)=>{
    const boxes=listGlavchl(i).map(q=>{
      if(!q.t){
        const [x,y]=q.m;
        return [x-q.lw/2,y-q.lw/2,x+Number(q.d.split('h')[1])+q.lw/2,y+q.lw/2,'линия'];
      }
      assert.ok(q.size>=4.4,q.t);
      return [q.x,q.y-.84*q.size,q.x+shirina(q.t,q.size,q.zhirno),q.y+.24*q.size,q.t];
    });
    assert.ok(Math.max(...boxes.map(b=>b[3]))>=272);
    boxes.forEach(([l,t,r,b,s],j)=>{
      assert.ok(l>=10&&t>=10&&r<=200&&b<=287,id+' '+s+' '+[l,t,r,b]);
      for(const [x,y,u,v,z] of boxes.slice(0,j))
        assert.ok(l>=u-.001||r<=x+.001||t>=v-.001||b<=y+.001,id+' '+s+' / '+z);
    });
  });
});
