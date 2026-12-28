import test from 'node:test';
import assert from 'node:assert/strict';
import { lookup, table, exercises, answer } from '../site/js/engine/vremgl.js';
import { SLOVA } from '../site/js/engine/spryazhenie.js';
import { shirina } from '../site/js/engine/shirina.js';
import { sheets, listVremgl } from '../site/js/engine/vremgl-list.js';
import { LISTY } from '../scripts/lib/vremgl-listy.mjs';
import '../site/js/vremgl-stranica.js';

const first = s => lookup(s).results[0];
test('Три времени',()=>{
  const r=first('читать');
  assert.deepEqual([r.present[0],r.past[1],r.future[5]],['читаю','читала','будут читать']);
  assert.equal(first('  БУДЕМ   читать ').labels[0],'будущее');
});
test('Совершенный вид',()=>{
  assert.equal(first('прочитать').present.length,0);
  assert.equal(first('бегу').labels[0],'настоящее');
  assert.equal(first('прибегу').labels[0],'будущее');
  assert.match(answer('прочитал'),/нет: глагол совершенного вида/);
});
test('Исключения',()=>{
  const words='идти нести мочь лечь есть вести расти сесть прийти найти'.split(' ');
  assert.equal(words.map(w=>first(w).past[0]).join(' '),'шёл нёс мог лёг ел вёл рос сел пришёл нашёл');
  assert.deepEqual(first('шел').past,['шёл','шла','шло','шли']);
});
test('Особые формы',()=>{
  assert.equal(first('быть').future[1],'будешь');
  assert.equal(lookup('есть').results.length,2);
  assert.equal(first('будет хотеться').future[2],'будет хотеться');
  assert.equal(first('дать').past[2],'дало');
});
test('Не выдумывает формы',()=>{
  assert.match(answer('абракадабрить'),/нет в нашем словаре/);
  assert.doesNotMatch(answer('<svg>'),/<svg>/);
  assert.match(answer(''),/Введите/);
});
test('Формы всего словаря',()=>{
  for(const e of SLOVA){
    const t=table(e);
    assert.equal(t.past.length,4);
    assert.equal(t.future.length,6);
    assert.equal(!t.present.length,e.aspect==='св');
  }
});
test('Пять тем и разные задания',()=>{
  const bank=exercises();
  assert.equal(new Set(bank.map(q=>q.pole+q.vopros)).size,120);
  for(let i=0;i<5;i++) assert.equal(bank.filter(q=>q.topic===i).length,24);
});
test('Один верный ответ, порядок меняется',()=>{
  const bank=exercises();
  for(const {v} of bank){
    assert.equal(v.filter(o=>o.verno).length,1);
    assert.equal(new Set(v.map(o=>o.t)).size,v.length);
    assert(v.every(o=>o.t && !/[–/]/.test(o.t)),JSON.stringify(v));
  }
  assert(bank.some(q=>q.v[2]?.verno));
});
test('Восемь разных листов и 50 ответов',()=>{
  const svg=LISTY.map(q=>q.listy()[0]);
  assert.equal(new Set(svg).size,8);
  assert.equal(svg[7].match(/#c2185b/g).length,50);
  assert(!svg[1].includes('#c2185b'));
  assert(!svg.join('').includes('undefined'));
});
test('Ответы к упражнениям',()=>{
  const [,,a,b,c,d,e]=sheets;
  for(const q of [a,b,c,d,e]) assert.equal(new Set(q.rows.map(r=>r[0])).size,10);
  for(const r of c.rows) assert(lookup(r[2]).results.some(t=>t.labels.includes(r[1])));
  assert.deepEqual(e.rows[0],['открыл','открыть','СВ','прошедшее']);
  assert.deepEqual(b.rows[6],['идти','идёт','шёл','будет идти']);
});
function bounds(p) {
  if(p.d) return [p.m[0],p.m[1],p.m[0]+p.w,p.m[1]+p.h];
  const w=shirina(p.t,p.size,!p.sleva),x=p.x-(p.sleva?0:w/2);
  return [x,p.y-p.size,x+w,p.y+.3*p.size];
}
test('Поля и кегль',()=>{
  for(const q of sheets){
    const a=listVremgl(q.id);
    for(const p of a){
      const [l,t,r,b]=bounds(p);
      assert(l>=10 && r<=200 && t>=10 && b<=287 && (!p.t||p.size>=4.4),JSON.stringify(p));
    }
    assert(Math.max(...a.map(p=>bounds(p)[3]))>=272);
  }
});
test('Нет пересечений надписей и границ ячеек',()=>{
  for(const q of sheets){
    const a=listVremgl(q.id);
    for(const p of a.filter(el=>el.t)){
      const [l,t,r,b]=bounds(p);
      for(const second of a.filter(el=>el!==p)){
        const [x,y,u,v]=bounds(second);
        if(l>=u||r<=x||t>=v||b<=y) continue;
        assert(second.d && l>x+.15 && r<u-.15 && t>y+.15 && b<v-.15,p.t+' / '+(second.t||second.d));
      }
    }
  }
});
