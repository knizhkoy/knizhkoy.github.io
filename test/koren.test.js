import test from 'node:test';
import assert from 'node:assert/strict';
import { izvlech, deystvie, stolbik } from '../site/js/engine/koren.js';
import { izKornya } from '../site/js/engine/pifagor.js';
import { chislo } from '../site/js/engine/schet.js';

test('Квадратный корень и квадратный множитель', () => {
  for (let a=0;a<=1000;a++) {
    const {k:[k,b],m,bounds} = izvlech(a);
    assert.equal(k*k*m,BigInt(a)*b*b);
    for (let i=2n;i*i<=m;i++) assert.notEqual(m%(i*i),0n);
    assert.deepEqual(bounds.map(Number),[Math.floor(Math.sqrt(a)),Math.ceil(Math.sqrt(a))]);
  }
  assert.equal(izvlech(72).result,'6√2');
});
test('Десятичные, смешанные и обыкновенные дроби', () => {
  for (const [t,s] of [['0,81','0,9'],['4/9','2/3'],['1 9/16','1,25'],['2/3','√6/3'],['0.08','√2/5'],['1/8','√2/4']])
    assert.equal(izvlech(t).result,s);
});
test('Нечётный показатель и отрицательные границы', () => {
  assert.equal(izvlech('−54',3).result,'−3 · ³√2');
  assert.deepEqual(izvlech(-54,3).bounds,[-4n,-3n]);
  assert.equal(izvlech('-8/27',3).result,'−2/3');
  assert.equal(izvlech(-1,999).result,'−1');
  assert.deepEqual(izvlech('-0,1',5).bounds,[-1n,0n]);
});
test('Степени выше третьей и приближение', () => {
  for (let n=4;n<=36;n++) assert.equal(izvlech(2**n,n).result,'2');
  assert.equal(izvlech(162,4).result,'3 · ⁴√2');
  for (const n of [2,3,4,11,123,999]) {
    const r = izvlech(37,n);
    assert.ok(Math.abs(Number(r.approx.replace(',','.'))-37**(1/n))<=0.0000005);
  }
});
test('Граница рядом с полным квадратом и большая дробь', () => {
  assert.deepEqual(izvlech('999999999999').bounds,[999999n,1000000n]);
  const {k:[a,b],m} = izvlech('999999999989/999999999997');
  assert.equal(a*a*m*999999999997n,b*b*999999999989n);
});
test('Подсказки при ошибке', () => {
  for (const s of ['', '3/0', '1,2,3','8'.repeat(60),'-9','<b>']) assert.ok(izvlech(s).error);
  for (const n of ['',1,2.5,1000]) assert.ok(izvlech(4,n).error);
  assert.ok(stolbik('1/3').error);
  assert.ok(deystvie(1,2,'div',1,0).error);
  assert.ok(deystvie(1,2,'div',0,5).error);
});
test('Суммы, разности, нули', () => {
  assert.equal(deystvie(2,3,'add',1,12).result,'4√3');
  assert.equal(deystvie(1,18,'sub',1,8).result,'√2');
  assert.equal(deystvie(1,3,'sub',-2,5).result,'√3 + 2√5');
  assert.equal(deystvie(2,5,'sub',1,20).result,'0');
  assert.equal(deystvie(0,2,'sub',1,3).result,'−√3');
});
test('Умножение и деление с сокращением', () => {
  assert.equal(deystvie(-2,6,'mul',3,15).result,'−18√10');
  assert.equal(deystvie(1,6,'div',1,15).result,'√10/5');
  assert.equal(deystvie(1,1,'div',1,3).result,'√3/3');
  assert.equal(deystvie('1/2',8,'div',1,'1/2').result,'2');
  assert.equal(deystvie(1,0,'mul',1,2).result,'0');
});
test('Пары, запятая, нули и остановка', () => {
  for (const [t,p,s,exact] of [['1521',3,'39',true],['0',2,'0',true],['2',4,'1,4142',false],['0,0004',2,'0,02',true],['1/4',0,'0',false],['1002001',0,'1001',true],['100,01',1,'10,0',false]]) {
    const r = stolbik(t,p);
    assert.equal(r.result,s);
    assert.equal(r.exact,exact);
  }
});
test('Промежуточные квадраты столбика', () => {
  for (const a of [2,73,1369,57003,999999999999]) {
    let prefix = 0n;
    for (const row of stolbik(a,8).rows) {
      prefix = 100n*prefix+BigInt(row.pair);
      const v = BigInt(row.partial.replace(',',''));
      assert.equal(prefix-v*v,row.rem);
      assert.ok(v*v<=prefix && (v+1n)**2n>prefix);
    }
  }
});

test('Числа из правил, вопросов, кнопок и памятки', () => {
  for (const [s,v] of Object.entries({
    0:'0',49:'7',36:'6',64:'8',9:'3',4:'2',11:'√11',45:'3√5',72:'6√2',48:'4√3',
    12:'2√3',50:'5√2',8:'2√2',90:'3√10',25:'5',80:'4√5',20:'2√5',98:'7√2',
    1521:'39',1002001:'1001','5,76':'2,4','0,04':'0,2','0,09':'0,3','16/25':'0,8','4/9':'2/3'
  })) {
    assert.equal(izvlech(s).result,v);
    assert.equal(izKornya(chislo(s)).slovom,v);
  }
  for (const [s,n,v] of [[125,3,'5'],[-27,3,'−3'],[54,3,'3 · ³√2'],[16,4,'2'],[81,4,'3']])
    assert.equal(izvlech(s,n).result,v);
  assert.ok(izvlech(-9).error);
  assert.equal(Math.sqrt(2).toFixed(2),'1.41');
  assert.equal(Math.sqrt(70).toFixed(1),'8.4');
  assert.deepEqual([830,840,835].map(x => x*x),[688900,705600,697225]);
  assert.ok(8**2<70 && 9**2>70 && 4*7>9*3 && -Math.sqrt(8)<-Math.sqrt(5));
  assert.ok(Math.abs(1/(Math.sqrt(3)+1)-(Math.sqrt(3)-1)/2)<1e-14);
  assert.ok(Math.hypot(3,4)===5 && Math.sqrt(13)<4 && 3*Math.sqrt(5)<7);
  assert.deepEqual(stolbik(1521).rows.map(r => [r.current,r.product,r.rem]),[[15n,9n,6n],[621n,621n,0n]]);
  assert.equal(stolbik(2,4).result,'1,4142');
});

test('Действия из разбора и точность обеих таблиц', () => {
  for (const [a,op,b,v] of [[50,'sub',8,'3√2'],[6,'mul',15,'3√10'],[45,'div',5,'3'],[1,'div',5,'√5/5'],[4,'add',9,'5'],[2,'add',3,'√2 + √3'],[27,'add',12,'5√3'],[6,'mul',10,'2√15'],[63,'div',7,'3']])
    assert.equal(deystvie(1,a,op,1,b).result,v);
  for (let a=1;a<=100;a++) {
    const h = Math.round(Math.sqrt(a)*100);
    assert.ok((2*h-1)**2<=40000*a && 40000*a<(2*h+1)**2);
  }
  for (let i=0;i<=10;i++) assert.equal(izvlech(i*i*i,3).result,String(i));
});
