import test from 'node:test';
import assert from 'node:assert/strict';
import { initial, update, elapsed, laps, serialize, restore, formatTime, raceInitial, raceUpdate, raceResults, speed, blind, train } from '../site/js/engine/sekun.js';

const close=(a,b,label='')=>assert.ok(Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b)),label+': '+a+' вместо '+b);
let seed=20270917;
function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}

test('1000 цепочек нажатий по независимой модели накопления времени',()=>{
  let checked=0;
  for(let run=0;run<1000;run++){
    let s=initial(), clock=100, sum=0, running=false, marks=[];
    assert.deepEqual(s,{elapsed:0,start:null,laps:[]});
    for(let i=0;i<25;i++){
      const dt=rnd(80000);
      clock+=dt;
      if(running)sum+=dt;
      const action=['start','stop','lap','reset'][rnd(4)];
      const previous=s,old=JSON.stringify(s);
      const oldElapsed=elapsed(s,clock);
      s=update(s,action,clock);
      assert.equal(JSON.stringify(previous),old,'update не изменяет старое состояние');
      if(action==='start')running=true;
      if(action==='stop')running=false;
      if(action==='lap'&&running)marks.push(sum);
      if(action==='reset'){sum=0;running=false;marks=[];}
      assert.equal(elapsed(s,clock),sum,run+' '+i+' '+action);
      assert.equal(s.start!==null,running,run+' '+i+' '+action+' запущен');
      assert.equal(s.laps.length,marks.length,run+' '+i+' '+action+' число кругов');
      const got=laps(s);
      assert.equal(got.rows.length,marks.length);
      for(let j=0;j<marks.length;j++){
        const row=got.rows[j];
        assert.equal(row.number,j+1);
        assert.equal(row.total,Math.floor(marks[j]/10)*10);
        assert.equal(row.lap,(Math.floor(marks[j]/10)-Math.floor((marks[j-1]||0)/10))*10);
      }
      if(marks.length)close(got.average,Math.floor(marks.at(-1)/10)*10/marks.length);
      assert.ok(oldElapsed>=0);
      checked++;
    }
  }
  assert.equal(checked,25000);
});

test('пауза, повторный старт, двойной стоп, круг после стопа, неизменяемость',()=>{
  let s=initial();
  const original=s;
  s=update(s,'start',0);
  assert.deepEqual(original,{elapsed:0,start:null,laps:[]});
  const running=s;
  s=update(s,'start',1250);
  assert.equal(elapsed(s,2000),2000);
  assert.equal(elapsed(running,2000),2000);
  s=update(s,'lap',2000);
  const beforePause=s;
  s=update(s,'stop',2750);
  assert.equal(elapsed(s,40000),2750);
  assert.equal(elapsed(beforePause,4000),4000);
  s=update(s,'stop',41000);
  assert.equal(elapsed(s,50000),2750);
  s=update(s,'lap',51000);
  assert.equal(laps(s).rows.length,1);
  s=update(s,'start',52000);
  assert.equal(elapsed(s,52250),3000);
  s=update(s,'lap',52250);
  assert.deepEqual(laps(s).rows.map(x=>[x.lap,x.total]),[[2000,2000],[1000,3000]]);
  s=update(s,'reset',60000);
  assert.deepEqual(s,initial());
});

test('формат времени, миллисекунды отбрасываются, часы не переполняются',()=>{
  const samples=[
    [0,'00:00:00,00'],[9,'00:00:00,00'],[10,'00:00:00,01'],
    [999,'00:00:00,99'],[1000,'00:00:01,00'],[59999,'00:00:59,99'],
    [60000,'00:01:00,00'],[3599999,'00:59:59,99'],[3600000,'01:00:00,00'],
    [86399999,'23:59:59,99'],[86400000,'24:00:00,00'],
    [359999999,'99:59:59,99'],[360000000,'100:00:00,00'],[360012345,'100:00:12,34']
  ];
  for(const [v,s] of samples)assert.equal(formatTime(v),s);
});

test('быстрый и медленный круги, среднее не включает незавершённый круг',()=>{
  let s=update(initial(),'start',0);
  s=update(s,'lap',2000); s=update(s,'lap',5500); s=update(s,'lap',7000);
  const r=laps(s);
  assert.deepEqual(r.rows.map(x=>[x.number,x.lap,x.total]),[[1,2000,2000],[2,3500,5500],[3,1500,7000]]);
  assert.equal(r.rows[2].fast,true);assert.equal(r.rows[1].slow,true);
  assert.ok(!r.rows[0].fast&&!r.rows[0].slow);
  assert.ok(!r.rows[1].fast&&!r.rows[2].slow);
  close(r.average,7000/3);
  assert.equal(elapsed(s,10000),10000);
  close(laps(s).average,7000/3);
});

test('перезапуск через полночь: время восстановления по часам',()=>{
  const wallStart=Date.UTC(2026,11,31,23,59,58);
  let s=update(initial(),'start',250);
  s=update(s,'lap',1250);
  const saved=serialize(s,1750,wallStart+1500);
  const recovered=restore(JSON.parse(JSON.stringify(saved)),50,wallStart+5000);
  assert.equal(elapsed(recovered,50),5000);
  assert.equal(elapsed(recovered,1050),6000);
  assert.deepEqual(laps(recovered).rows.map(x=>x.total),[1000]);
  const next=update(recovered,'lap',1050);
  assert.deepEqual(laps(next).rows.map(x=>x.lap),[1000,5000]);
});

test('перезапуск на паузе и обратный скачок календарных часов',()=>{
  let s=update(initial(),'start',10);
  s=update(s,'stop',1010);
  const paused=restore(serialize(s,8000,10000),7,200000);
  assert.equal(elapsed(paused,1007),1000);
  assert.equal(paused.start,null);
  s=update(s,'start',9000);
  const back=restore(serialize(s,10000,30000),5,20000);
  assert.equal(elapsed(back,5),2000);
  assert.equal(elapsed(back,1005),3000);
});

test('соревнование: места по отображаемым сотым, отставание, без финиша',()=>{
  let s=raceInitial(['Коля','Лена','Петя','Оля','Миша']);
  s=raceUpdate(s,'start',1000);
  s=raceUpdate(s,'finish',3501,2);
  s=raceUpdate(s,'finish',2501,0);
  s=raceUpdate(s,'finish',2509,1);
  s=raceUpdate(s,'finish',4500,3);
  const arr=raceResults(s), byIndex=i=>arr.find(x=>x.index===i);
  assert.equal(arr.length,5);
  for(const [i,t,place] of [[0,1501,1],[1,1509,1],[2,2501,3],[3,3500,4]]){
    const r=byIndex(i);
    assert.equal(r.name,s.names[i]);assert.equal(r.time,Math.floor(t/10)*10);assert.equal(r.place,place);
    assert.ok(r.behind>=0);
  }
  // Время от победителя должно совпасть в показанных сотых.
  assert.equal(Math.floor(byIndex(0).behind/10),0);
  assert.equal(Math.floor(byIndex(1).behind/10),0);
  assert.equal(Math.floor(byIndex(2).behind/10),100);
  assert.equal(byIndex(4).time,null);assert.equal(byIndex(4).place,null);assert.equal(byIndex(4).behind,null);
  s=raceUpdate(s,'finish',5000,0);
  assert.equal(raceResults(s).find(x=>x.index===0) .time,1500,'финиш не перезаписывается');
  s=raceUpdate(s,'reset',6000);
  assert.ok(raceResults(s).every(x=>x.time===null&&x.place===null&&x.behind===null));
});

test('8 дорожек, независимые финиши, повторный старт не меняет время',()=>{
  const names=['Коля','Лена','Петя','Оля','Миша','Катя','Света','Игорь'];
  let s=raceInitial(names);
  s=raceUpdate(s,'start',2000);
  s=raceUpdate(s,'start',3000);
  const previous=s;
  for(let i=7;i>=0;i--)s=raceUpdate(s,'finish',2000+(i+1)*1000,i);
  const r=raceResults(s);
  assert.deepEqual(r.slice().sort((a,b)=>a.index-b.index).map(x=>[x.name,x.time,x.place]),names.map((name,i)=>[name,(i+1)*1000,i+1]));
  assert.ok(raceResults(previous).every(x=>x.time===null),'исходное состояние не изменилось');
});

test('скорость, м/с, км/ч и темп: независимая физическая проверка',()=>{
  for(const [dist,t,unit,m] of [[100,10000,'m',100],[1,240000,'km',1000],[2.5,600000,'km',2500],[42.195,12600000,'km',42195],[400,80000,'m',400]]){
    const s=speed(dist,t,unit);
    close(s.ms,m*1000/t);close(s.kmh,m*3600/t);close(s.paceMs,t*1000/m);
  }
  // 60 случайных независимых преобразований: километры и метры совпадают.
  for(let i=0;i<60;i++){
    const m=1+rnd(50000),t=1+rnd(1000000),a=speed(m,t,'m'),b=speed(m/1000,t,'km');
    close(a.ms,b.ms);close(a.kmh,b.kmh);close(a.paceMs,b.paceMs);
    close(a.ms*t/1000,m);
    close(a.kmh*a.paceMs,3600000);
  }
});

test('слепой отсчёт: знак и величина ошибки',()=>{
  for(const [ms,err] of [[0,-10000],[9700,-300],[9999,-1],[10000,0],[10001,1],[10500,500],[20000,10000]])assert.equal(blind(ms),err);
});

test('тренажёр: не меньше 60 разных вопросов и один правильный вариант',()=>{
  const q=train();
  assert.ok(Array.isArray(q)&&q.length>=60);
  assert.ok(new Set(q.map(x=>x.question)).size>=60);
  for(const c of q){
    assert.ok(typeof c.question==='string'&&c.question.length);
    assert.ok(Array.isArray(c.choices)&&c.choices.length>=2);
    assert.equal(new Set(c.choices).size,c.choices.length);
    assert.equal(c.choices.filter(x=>x===c.answer).length,1);
    assert.equal(typeof c.note,'string');
  }
});

test('Таблицы PDF: 1000 кругов и 8 дорожек, поля, ширина, пересечения',async()=>{
 const {tablePages}=await import('../site/js/engine/sekun-list.js');
 const {shirina}=await import('../site/js/engine/shirina.js');
 const data=Array.from({length:1000},(_,i)=>[String(i+1),'99:59:59,99','199:59:59,99','Быстрый и медленный']);
 const race=Array.from({length:8},(_,i)=>[String(i+1)+'. '+('Участник ').repeat(3),'99:59:59,99',String(i+1),'+00:10:20,33']);
 for(const [title,head,rows] of [['Круги секундомера',['Круг','Время круга','Общее','Отметка'],data],['Протокол забега',['Участник','Время','Место','Отставание'],race]]){
  const p=tablePages(title,head,rows,'Средний круг = 99:59:59,99');
  for(const sheet of p){
   const boxes=sheet.filter(q=>q.t).map(q=>[q.x,q.x+shirina(q.t,q.size,q.zhirno)*1.08,q.y-q.size*.8,q.y+q.size*.2]);
   for(const b of boxes)assert.ok(b[0]>=12&&b[1]<=198&&b[2]>=12&&b[3]<=283);
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert.ok(!(a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]));}
  }
 }
});
