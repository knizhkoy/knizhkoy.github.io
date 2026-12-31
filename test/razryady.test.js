import test from 'node:test';
import assert from 'node:assert/strict';
import { razbor, seriya, zapis } from '../site/js/engine/razryady.js';
import { listRazryady, listy } from '../site/js/engine/razryady-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { otvet, model } from '../site/js/razryady-stranica.js';
import { LISTY } from '../scripts/lib/razryady-listy.mjs';

test('Ввод и границы', () => {
  for (const s of ['', ' ', '1e3', '-8', '+5', '1,2', '1234567890123']) assert.equal(razbor(s),null);
  assert.equal(razbor('00 001 002').slova,'одна тысяча два');
  assert.equal(razbor(999999999999).posle,1e12);
  assert.equal(razbor(0).do,-1);
  assert.deepEqual(razbor(0).summa,[0]);
});

test('Классы с нулями и чтение', () => {
  const a = razbor(201000002015);
  assert.equal(a.slova,'двести один миллиард две тысячи пятнадцать');
  assert.deepEqual(a.summa,[200000000000,1000000000,2000,10,5]);
  assert.match(otvet(a),/4-й, миллиардов/);
});

test('Цифра и общее число десятков', () => {
  const a = razbor(348);
  assert.deepEqual(a.cifry,[8,4,3]);
  assert.deepEqual(a.vsego,[348,34,3]);
  assert.match(otvet(a),/id="rz-total-1">34</);
});

test('Две модели для четырёх разрядов', () => {
  for (const n of [0, 7, 4052, 9999]) {
    const count = razbor(n).cifry.reduce((a,b)=>a+b,0);
    assert.equal((model(n,'schety').match(/<ellipse[^>]*fill="#/g)||[]).length,count);
    assert.equal((model(n,'palochki').match(/translate\(0 /g)||[]).length,count);
  }
  assert.equal(model(10000,'schety'),'');
});

test('Посев, разные места правильного ответа, разные вопросы', () => {
  for (let k=1;k<=5;k++) for (let t=0;t<5;t++) {
    const a = seriya(k,t,712);
    assert.deepEqual(a,seriya(k,t,712));
    assert.equal(new Set(a.map(q=>q.pole)).size,8);
    assert.equal(new Set(a.map(q=>q.v.findIndex(x=>x.verno))).size,3);
    for (const q of a) {
      assert.deepEqual(q.v.filter(x=>x.verno).map(x=>x.t),[zapis(q.otvet)]);
      assert.equal(new Set(q.v.map(x=>x.t)).size,3);
    }
  }
});

test('Сравнение и полные десятки', () => {
  for (let k=1;k<=5;k++) for (let seed=0;seed<12;seed++) {
    for (const q of seriya(k,3,seed)) {
      const [a,b] = q.pole.replace(/\s/g,'').split('…').map(Number);
      assert.equal(q.otvet, a === b ? '=' : a > b ? '>' : '<');
    }
    for (const q of seriya(k,1,seed)) assert.equal(q.otvet, Math.trunc(razbor(q.pole).n/10));
  }
});

test('Девять разных листов А4', () => {
  const svg = LISTY.flatMap(l=>l.listy());
  assert.equal(new Set(svg).size,9);
  for (const key of ['id','n','t']) assert.equal(new Set(LISTY.map(l=>l[key])).size,9);
  for (const s of svg) assert.match(s,/width="210mm" height="297mm"/);
  assert.equal((svg[8].match(/#c2185b/g)||[]).length,38);
});

test('Поля, размеры и нижняя граница всех частей', () => {
  for (const [id] of listy) {
    const parts = listRazryady(id);
    for (const { box:[x,y,w,h], t, size } of parts) {
      assert.ok(x>=10 && y>=10 && x+w<=200 && y+h<=287,id);
      if (t) assert.ok(size>=4.4 && shirina(t,size,true)+1<=w,id+' '+t);
    }
    assert.ok(Math.max(...parts.map(p=>p.box[1]+p.box[3]))>=272,id);
  }
});

test('Надписи не пересекаются друг с другом, рамками и спицами', () => {
  for (const [id] of listy) {
    const parts = listRazryady(id);
    for (const a of parts.filter(p=>p.t)) {
      const r = shirina(a.t,a.size,true)/2+.2;
      const l=a.x-r, right=a.x+r, top=a.y-.91*a.size, bottom=a.y+.28*a.size;
      for (const b of parts) {
        if (b===a) continue;
        const [x,y,w,h]=b.box;
        if (l>=x+w || right<=x || bottom<=y || top>=y+h) continue;
        assert.ok(!b.t && l>x && right<x+w && top>y && bottom<y+h,id+' '+a.t+' / '+(b.t||b.d));
      }
    }
  }
});
