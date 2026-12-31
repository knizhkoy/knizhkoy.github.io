import test from 'node:test';
import assert from 'node:assert/strict';
import { reshit, seriya, vidy, istorii, istoriya } from '../site/js/engine/ostatok.js';
import { reshit as drob } from '../site/js/engine/drobi.js';
import { listOstatok, sets } from '../site/js/engine/ostatok-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { razbor } from '../site/js/ostatok-stranica.js';
import { LISTY } from '../scripts/lib/ostatok-listy.mjs';

test('Начало страницы, ноль и неполная группа',()=>{
  assert.equal(reshit(17,5).answer,'17 : 5 = 3 (ост. 2)');
  assert.equal(reshit(0,7).q,0);
  assert.equal(reshit(3,8).r,3);
  assert.equal(reshit(12,4).r,0);
  assert.equal(reshit(999999999999,1).q,999999999999);
  assert.equal(reshit(725,7).g.otvet,'103');
  assert.match(razbor(725,7),/725 : 7 = 103 \(ост\. 4\)/);
});
test('Сообщения об ошибках',()=>{
  for(const [a,b,t] of [[1,0,'ноль'],[-2,4,'отрицательных'],[1,'3,4','дробь'],['',2,'оба'],[4,'x','цифрами'],[1e12,7,'12']])
    assert.ok(reshit(a,b).error.includes(t));
});
test('Столбик, деление целых и выделение целой части дроби',()=>{
  for(let a=0;a<90;a++) for(let b=1;b<15;b++){
    const {q,r,steps}=reshit(a,b);
    assert.deepEqual([q,r,steps.length],[Math.floor(a/b),a%b,5]);
    if(a>b && r) {
      const [s]=drob(`${a}/${b}`).otvet;
      assert.equal(+s.w,q);
      assert.equal(+s.c*b,+s.z*r);
    }
  }
});
test('Количество кружков, столбик и ноль в частном',()=>{
  for(let a=0;a<=61;a++){
    const html=razbor(a,7);
    assert.equal((html.match(/●/g)||[]).length,a>60?0:a-a%7);
    assert.equal((html.match(/○/g)||[]).length,a>60?0:a%7);
  }
  assert.match(razbor(725,7),/Ноль в частном/);
});
test('Посев, восемь разных заданий, все позиции верного ответа',()=>{
  for(const vid of Object.keys(vidy)) for(const k of [3,4,5]) for(let seed=1;seed<=30;seed++){
    const rows=seriya(vid,k,seed);
    assert.deepEqual(rows,seriya(vid,k,seed));
    assert.notDeepEqual(rows,seriya(vid,k,seed+1));
    assert.equal(new Set(rows.map(d=>d.pole)).size,8);
    assert.equal(new Set(rows.map(d=>d.v.findIndex(x=>x.verno))).size,3);
    for(const {a,b,q,r,v} of rows){
      assert.ok(q>1 && b>1 && r>0 && r<b && a===b*q+r);
      assert.equal(v.filter(x=>x.verno).length,1);
      assert.equal(new Set(v.map(x=>x.t)).size,3);
    }
  }
});
test('40 условий, три смысла ответа и подстановка чисел',()=>{
  const tasks=istorii.map((_,i)=>istoriya(i,27,6));
  assert.equal(new Set(tasks.map(d=>d.pole)).size,40);
  tasks.forEach(({pole,value,type},i)=>{
    assert.ok(pole.includes('27') && pole.includes('6') && !/[#%|@]/.test(pole));
    assert.equal(value,{need:5,full:4,rest:3}[type]);
    assert.equal(istoriya(i,23,7).value,{need:4,full:3,rest:2}[type]);
  });
});
test('Девять разных листов А4 и ключ к каждому заданию',()=>{
  const svg=LISTY.map(s=>s.listy()[0]);
  assert.equal(new Set(svg).size,9);
  assert.ok(svg.every(s=>s.includes('width="210mm" height="297mm"') && !/NaN|undefined/.test(s)));
  const all=sets.flat();
  assert.equal(new Set(all.map(d=>d.a+':'+d.b)).size,all.length);
  const key=listOstatok('otvety').filter(d=>d.c==='#c2185b');
  assert.deepEqual(key.map(d=>d.t),sets.flatMap((set,i)=>set.map(({a,b,q,r,story})=>{
    assert.ok(a%b===r && r>0 && b>1 && q>1 && a===b*q+r);
    return story ? story.value+' '+story.unit : i===5 ? String(r) : `${q} (${r})`;
  })));
});
function bounds(p){
  if(p.t){
    const w=shirina(p.t,p.size,!p.sleva || p.zhirno), x=p.sleva?p.x:p.x-w/2;
    return [x,p.y-.88*p.size,x+w,p.y+.26*p.size];
  }
  const [x,y,u,v]=p.d.match(/[\d.]+/g).map(Number),h=p.lw/2;
  return [x-h,y-h,u+h,v+h];
}
test('Поля, ширина строк, вертикальные интервалы, пересечения текста и линий',()=>{
  for(const {id} of LISTY){
    const parts=listOstatok(id.slice('delenie-s-ostatkom-'.length));
    const boxes=parts.map(bounds);
    assert.ok(Math.max(...boxes.slice(3).map(b=>b[3]))>=272);
    boxes.forEach(([l,t,r,b],i)=>{
      const p=parts[i],name=id+' '+(p.t||p.d);
      assert.ok(l>=10 && t>=10 && r<=200 && b<=287,name+' '+boxes[i]);
      if(!p.t)return;
      assert.ok(p.size>=(i===2?3.4:4.4),name);
      boxes.forEach(([x,y,u,v],j)=>{
        if(i!==j)assert.ok(r<=x || l>=u || b<=y || t>=v,name+' / '+(parts[j].t||parts[j].d));
      });
    });
  }
});
