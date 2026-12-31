import test from 'node:test';
import assert from 'node:assert/strict';
import {duration,clock,Timer,intervals} from '../site/js/engine/taymer.js';
test('ввод',()=>{
  assert.equal(duration('002','05'),125000);
  for(const v of ['','-2','2,5','1/2','1000','999999999999','3e2','0']) assert.throws(()=>duration(v,'0'));
  assert.throws(()=>duration('1','60'));
});
test('границы минуты и часа',()=>{
  assert.equal(clock(59001),'01:00');
  assert.equal(clock(duration('65','7')),'01:05:07');
  assert.equal(clock(3600139,true),'01:00:00,13');
});
test('пауза сохраняет долю секунды',()=>{
  const t=new Timer([5000]);t.start(10);t.pause(1345);t.tick(9000);
  t.start(10000);t.tick(13664);assert.equal(t.value,1);
  assert.ok(t.tick(13665));assert.ok(!t.tick(17000));assert.equal(t.display,'00:00');
  t.start(18000);assert.equal(t.value,5000);
});
test('продление и сброс',()=>{
  const t=new Timer([300000]);assert.equal(t.display,'05:00');
  t.add();assert.equal(t.display,'06:00');t.start(0);t.tick(90000);assert.equal(t.display,'04:30');
  t.reset();assert.equal(t.display,'05:00');assert.ok(!t.running);
});
test('после сна не накапливается сдвиг',()=>{
  const t=new Timer(intervals('gym',4));t.start(0);t.tick(113500);
  assert.equal(t.index,5);assert.equal(t.value,6500);
  t.tick(160000);assert.ok(t.done);
});
test('круги не включают паузу',()=>{
  const t=new Timer();t.start(0);t.lap(1200);t.pause(2000);t.start(5000);t.lap(6000);
  assert.deepEqual(t.laps,[[1200,1200],[1800,3000]]);t.reset();assert.equal(t.laps.length,0);
});
test('расчёты страницы',()=>{
  const minutes=(key,n)=>intervals(key,n).reduce((a,b)=>a+b)/60000;
  assert.equal(minutes('focus',2),60);assert.equal(minutes('read',1),20);
  assert.equal(minutes('gym',3),2);
  const t=new Timer([duration('5','0')]);t.start(0);t.tick(duration('3','30'));
  assert.equal(t.display,'01:30');t.add();assert.equal(t.display,'02:30');
  assert.equal(duration('40','0')-duration('5','0'),duration('35','0'));
  assert.equal(duration('2','0')/1000,120);
  assert.equal(clock(duration('60','0')),'01:00:00');
  assert.equal(clock(duration('5','30')),'05:30');
});
test('прибавка действует только на текущий отдых',()=>{
  const t=new Timer(intervals('read',2));t.start(0);t.tick(900000);t.add();
  assert.equal(t.display,'06:00');t.tick(1260000);assert.equal(t.display,'15:00');
  t.tick(2160000);assert.equal(t.display,'05:00');
});
