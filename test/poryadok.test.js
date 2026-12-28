import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, provereno, zadaniya, kontrol } from '../site/js/engine/poryadok.js';
import { razbor, shag, forma } from '../site/js/poryadok-stranica.js';
import { listPoryadok, raboty } from '../site/js/engine/poryadok-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { LISTY, svgGlavnaya, svgKarty } from '../scripts/lib/poryadok-listy.mjs';

test('порядок над знаками и ответ', () => {
  for (const [s,v,o] of [['60 − 24 : 6 · 3','48','312'],['100 − (35 + 5) : 8','95','312'],['2 + 2 · 2','6','21'],['60 : 2 · (1 + 2)','90','231'],['60 : [2 · (1 + 2)]','10','321'],['28 − 9 + 2','21','12']]) {
    const r = provereno(s);
    assert.equal(r.otvet,v);
    assert.equal(r.tokeny.map(u => u.nomer).join(''),o);
  }
});
test('сначала внутренние группы', () => {
  const r = provereno('12 · 2 + [30 − (4 + 1)] : (2 + 3)');
  assert.deepEqual(r.shagi.map(h=>h.text),['4 + 1 = 5','30 − 5 = 25','2 + 3 = 5','12 · 2 = 24','25 : 5 = 5','24 + 5 = 29']);
});
test('точные дроби, разные знаки и 12 цифр', () => {
  assert.equal(reshit(' 0,1 + 0,2 × 3 ÷ 2 ').otvet,'0,4');
  assert.equal(reshit('999999999999*999999999999').otvet,'999999999998000000000001');
  assert.equal(reshit('[1/3 + 2/3] * (−7)').otvet,'−7');
  assert.equal(reshit('0,00000000001 · 100000000000').otvet,'1');
  assert.throws(()=>reshit('1234567890123'),/12 цифр/);
});
test('деление, округление и остаток', () => {
  const r = reshit('17:6');
  assert.deepEqual([r.otvet,r.decimal,r.ostatok],['17/6','2,833333','2 (ост. 5)']);
  assert.equal(reshit('1:6').decimal,'0,166667');
  assert.equal(reshit('19999999/20000000').decimal,'1');
  assert.equal(reshit('5/2').drob,'5/2');
  for (const s of ['18:6','5,1:2','3:2+1','(4+1):2']) assert.equal(reshit(s).ostatok,undefined);
});
test('позиции и подсказки', () => {
  for (const [s,i,msg] of [['6:(5-5)',1,/ноль/],['5+*2',2,/Два/],['4+()',3,/Пустые/],['3+1)',3,/Лишняя/],['60:2(1+2)',4,/Пропущен/],['[5+2)',4,/Закройте/],['7+(8',2,/Не хватает/]]) {
    assert.throws(()=>reshit(s),e=>e.pos===i && msg.test(e.message));
  }
});
test('разметка и ответ при открытии', () => {
  const s = forma.match(/id="pd-vvod" value="([^"]+)"/)[1];
  const h = razbor(reshit(s));
  assert.match(h,/Ответ: 48/);
  assert.match(h,/1\) 24 : 6 = 4/);
  assert.equal(h.match(/<sup>/g).length,3);
  assert.match(razbor(reshit('17:5'),'rest'),/3 \(ост\. 2\)/);
});
test('посев и все режимы, включая повторный расчёт вариантов', () => {
  for (let klass=2; klass<=5; klass++) for (let vid=0; vid<4; vid++) {
    for (const seed of [1,2,73,144,999999]) {
      const a = zadaniya(klass,vid,seed);
      assert.deepEqual(a,zadaniya(klass,vid,seed));
      assert.equal(new Set(a.map(q=>q.s)).size,6);
      const places = new Set();
      for (const q of a) {
        const order = kontrol(q.s).order;
        let k = 0;
        for (;k < (vid===1 ? order.length : 1);k++) {
          const step = shag({q,k});
          if (vid<2) assert.deepEqual(order.filter(i=>step.nazh(i).verno),[order[k]]);
          else {
            assert.equal(step.v.filter(v=>v.verno).length,1);
            places.add(step.v.findIndex(v=>v.verno));
            const t = step.v.find(v=>v.verno).t;
            assert.equal(vid===3 ? reshit(t).otvet : t, q.goal);
          }
        }
        assert.equal(shag({q,k}),null);
      }
      if (vid>=2) assert.ok(places.size>1);
    }
  }
});
test('уникальные листы, карточки и обложки', () => {
  assert.equal(LISTY.length,9);
  for (const field of ['id','n','t']) assert.equal(new Set(LISTY.map(l=>l[field])).size,9);
  const svg = LISTY.map(l=>l.listy()[0]);
  assert.equal(new Set(svg).size,9);
  for (const s of [...svg,svgGlavnaya(),svgKarty()]) {
    assert.match(s,/^<svg/);
    assert.doesNotMatch(s,/undefined|NaN/);
  }
});
test('ключи, изменённые равенства и отсутствие пустых случаев', () => {
  assert.equal(new Set(raboty.flat().map(q=>q.s)).size,36);
  for (const [j,row] of raboty.entries()) for (const {s,r,key,expr} of row) {
    const check = kontrol(expr);
    if (j===5) assert.notEqual(reshit(s).otvet,reshit(key).otvet);
    else if (j===4) assert.equal(key,r.tokeny.filter(t=>t.nomer).map(t=>check.order.indexOf(t.i)+1).join('  '));
    else assert.equal(key,String(check.value));
    for (const {a,b,op} of r.shagi) {
      if (op.t==='·') assert.notEqual(a.n,1n);
      if ('·:'.includes(op.t)) assert.notEqual(b.n,1n);
    }
  }
});
test('А4 – поля, заполнение, ширина текста, пересечения текста и линеек', () => {
  for (let i=0;i<9;i++) {
    const boxes = [];
    for (const u of listPoryadok(i)) {
      const w = u.t ? shirina(u.t,u.size,!u.sleva || u.zhirno) : u.w+u.lw;
      const x = u.t ? u.x-(u.sleva ? 0 : w/2) : u.m[0]-u.lw/2;
      const top = u.t ? u.y-.84*u.size : u.m[1]-u.lw/2;
      const bottom = u.t ? u.y+.24*u.size : u.m[1]+u.lw/2;
      const name = (i+1)+' '+(u.t||'линия')+' '+x+','+top;
      assert.ok(x>=10 && x+w<=200 && top>=10 && bottom<=287,name);
      for (const b of boxes) {
        assert.ok(x+w<=b.x+.001 || b.right<=x+.001 || bottom<=b.top || b.bottom<=top,name+' / '+b.name);
      }
      boxes.push({name,x,right:x+w,top,bottom});
    }
    assert.ok(Math.max(...boxes.map(b=>b.bottom))>=272);
  }
});
