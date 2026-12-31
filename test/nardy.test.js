import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LONG,SHORT,nachalo,poziciya,protiv,sluchay,razvernut,razresheno,sdelat,zapert,pobeda,novaya,begin,legal,hod,otmena,peredat,sluchHod,bot,kod,ISHODY,kolish} from '../site/js/engine/nardy.js';
import {ZADACHI} from '../site/js/engine/nardy-zadachi.js';
import {VOPROSY} from '../site/js/engine/nardy-voprosy.js';
const P=poziciya, R=(type,x,y,d,h=0,l=1)=>razresheno(type,P(type,x,y),0,d,h,l).moves;
const enc=(m)=>kod(m);
test('Начальная расстановка, соответствие пунктов, случайные кости без смещения',()=>{
 assert.deepEqual(nachalo(LONG)[0].map((n,i)=>n?i:0).filter(Boolean),[24]);
 for(const side of nachalo(SHORT))assert.deepEqual(Object.fromEntries(side.map((n,i)=>[i,n]).filter(x=>x[1])),{6:5,8:3,13:5,24:2});
 for(const type of [LONG,SHORT])for(let p=1;p<=24;p++)assert.equal(protiv(type,protiv(type,p)),p);
 assert.deepEqual(razvernut([4,4]),[4,4,4,4]);assert.deepEqual(razvernut([2,5]),[2,5]);
 assert.throws(()=>razvernut([0,6]));let calls=0;const c={getRandomValues:a=>{a[0]=[++calls===1?4294967295:5][0];return a;}};
 assert.equal(sluchay(6,c),5);assert.equal(calls,2);
});
test('Первый бросок по одной кости, исключение головы на первом броске второго игрока',()=>{
 let g=novaya(LONG,()=>[5,3]);assert.equal(g.side,0);assert.equal(g.headLimit,1);
 for(const m of sluchHod(g,()=>0))g=hod(g,m);assert.equal(g.headUsed,1);
 const other=peredat(g);
 for(const d of [3,4,6])assert.equal(begin(other,[d,d]).headLimit,2);
 for(const d of [1,2,5])assert.equal(begin(other,[d,d]).headLimit,1);
 let h=begin(other,[3,3]);const path=sluchHod(h,()=>0);for(const m of path)h=hod(h,m);assert.equal(h.headUsed,2);assert.equal(path.length,4);
 let q=novaya(SHORT,()=>[1,6]);assert.equal(q.side,1);
 assert.deepEqual(q.remaining,[1,6]);
});
test('Длинные: одна шашка с головы, любой одиночный чужой пункт закрыт',()=>{
 const x={24:14,20:1},y={24:15};
 const a=R(LONG,x,y,[1,2],1,1);
 assert.ok(a.length&&a.every(m=>m.from!==24));
 // Пункт 20 белых занят одной чёрной шашкой, стоящей на своём пункте 8.
 assert.ok(!R(LONG,{24:15},{8:1,24:14},[4]).length);
});
test('Шесть подряд: полный запрет, в том числе на промежуточном шаге; хотя бы одна шашка впереди разрешает блок',()=>{
 const own={14:1,15:1,16:1,17:1,18:1,20:1,24:9};
 assert.ok(!R(LONG,own,{24:15},[1]).some(m=>m.from===20&&m.to===19));
 assert.ok(R(LONG,own,{1:1,24:14},[1]).some(m=>m.from===20&&m.to===19));
 assert.ok(!R(LONG,own,{24:15},[1,2]).some(m=>m.from===20&&m.to===19));
});
test('Короткие: бар первым, взятие блота, закрытый пункт',()=>{
 const pos=P(SHORT,{25:1,6:14},{2:1,12:14});
 const m=razresheno(SHORT,pos,0,[2]).moves;
 assert.deepEqual(m.map(enc),['25/23/2']);assert.equal(m[0].hit,true);
 const next=sdelat(SHORT,pos,0,m[0]);assert.equal(next[1][25],1);assert.equal(next[1][2],0);assert.equal(next[0][23],1);
 assert.deepEqual(R(SHORT,{25:1,6:14},{2:2,12:13},[2]),[]);
});
test('Обязательность максимума костей и большего числа',()=>{
 const a=R(SHORT,{25:1,0:14},{3:2,6:13},[1,2]);
 assert.deepEqual(a.map(enc),['25/23/2']);
 const b=R(SHORT,{6:1,0:14},{20:2,12:13},[1,2]);assert.ok(b.length&&b.every(m=>m.die===2));
 const c=R(SHORT,{25:2,0:13},{2:2,12:13},[2,2,2,2]);assert.equal(c.length,0);
});
test('Выброс: только после входа в дом, точный или старший с дальнего пункта',()=>{
 assert.ok(!R(SHORT,{7:1,2:1,0:13},{12:15},[6]).some(m=>m.to===0));
 const a=R(LONG,{2:1,4:1,0:13},{24:15},[6]);assert.deepEqual(a.map(enc),['4/0/6']);
 const b=R(SHORT,{2:1,4:1,0:13},{12:15},[2]);assert.ok(b.some(m=>m.from===2&&m.to===0));assert.ok(b.some(m=>m.from===4&&m.to===2));
 assert.ok(R(SHORT,{1:1,0:14},{12:15},[1,6]).some(m=>m.to===0));
});
test('Оин, марс, кокс; отмена до передачи сохраняет бросок',()=>{
 assert.deepEqual(pobeda(LONG,P(LONG,{0:15},{0:1,24:14})),{side:0,points:1,name:'Оин'});
 assert.equal(pobeda(LONG,P(LONG,{0:15},{24:15})).points,2);
 assert.equal(pobeda(SHORT,P(SHORT,{0:15},{1:15})).points,2);
 assert.equal(pobeda(SHORT,P(SHORT,{0:15},{25:1,1:14})).points,3);
 assert.equal(pobeda(SHORT,P(SHORT,{0:15},{20:1,1:14})).points,3);
 const g=novaya(LONG,()=>[4,2]);const next=hod(g,legal(g).moves[0]);
 assert.deepEqual(otmena(next).positions,g.positions);assert.deepEqual(otmena(next).remaining,g.remaining);
 assert.throws(()=>peredat(g));
});
test('30 положений, 70 вопросов, ровно один разрешённый вариант среди предложенных',()=>{
 assert.equal(ZADACHI.length,30);assert.equal(VOPROSY.length,70);
 for(const z of ZADACHI){
  const p=P(z.type,...z.pos),legal=razresheno(z.type,p,z.side,z.remaining,z.headUsed,z.headLimit).moves;
  const selected=z.options.filter(m=>legal.some(x=>kod(m)===kod(x)));
  assert.equal(selected.length,1);assert.equal(kod(selected[0]),z.answer);
 }
 for(const q of VOPROSY){assert.equal(q.options.filter(t=>t===q.a).length,1);assert.equal(new Set(q.options).size,q.options.length);}
 assert.equal(new Set(ZADACHI.map(z=>JSON.stringify([z.type,z.pos,z.side,z.remaining]))).size,30);
 assert.equal(ISHODY.length,36);assert.equal(kolish((a,b)=>a===b),6);assert.equal(kolish((a,b)=>a+b===7),6);assert.equal(kolish((a,b)=>a===6||b===6),11);
});
test('Бот уровня 2 и 3 исследует полные ходы; крайний срок возвращает законный ход',()=>{
 for(const type of [LONG,SHORT])for(const level of [1,2,3]){
  const g=novaya(type,()=>[6,5]);const r=bot(g,level,740,()=>0);
  let t=g;for(const m of r.moves)t=hod(t,m);
  assert.ok(t.result||!legal(t).moves.length);
  if(level!==1)assert.ok(r.complete);
 }
 let i=0;const g=novaya(SHORT,()=>[6,5]);const r=bot(g,3,0,()=>0,()=>i++);
 let t=g;for(const m of r.moves)t=hod(t,m);assert.ok(!legal(t).moves.length);assert.equal(r.complete,false);
});
// Независимый проверяющий: отдельное представление пункта соперника,
// проверка непрерывного блока через интервалы из шести и полный перебор костей.
function rawOracle(type,positions,s,d,h,l){
 const a=positions[s],b=positions[1-s],out=[];
 const map=p=>type===SHORT?24-(p-1):p<=12?p+12:p-12;
 const far=a.reduce((m,n,i)=>n?i:m,0);
 for(let from=1;from<=25;from++){
  if(!a[from]||a[25]&&from!==25||type===LONG&&from===24&&h>=l)continue;
  const to=Math.max(0,from-d);
  if(to===0&&(far>6||from<d&&from<far))continue;
  const other=to?map(to):0;
  if(to&&b[other]>=(type===LONG?1:2))continue;
  const hit=type===SHORT&&to&&b[other]===1;
  const next=positions.map(x=>[...x]);next[s][from]--;next[s][to]++;
  if(hit){next[1-s][other]--;next[1-s][25]++;}
  if(type===LONG&&to&&!b[0]){
   let blocked=false;
   for(let low=1;low<=19&&!blocked;low++){
    if(!Array.from({length:6},(_,j)=>next[s][map(low+j)]).every(Boolean))continue;
    const behind=b.slice(low+6).reduce((n,x)=>n+x,0);
    if(behind===15)blocked=true;
   }
   if(blocked)continue;
  }
  out.push({from,to,die:d,hit:Boolean(hit),next});
 }
 return out;
}
function maxOracle(type,pos,s,dice,h,l){
 if(!dice.length||pos[s][0]===15)return dice.length;
 let max=0;
 for(let i=0;i<dice.length;i++){
  if(i&&dice[i]===dice[i-1])continue;
  for(const m of rawOracle(type,pos,s,dice[i],h,l)){
   const rest=[...dice];rest.splice(i,1);
   const count=1+maxOracle(type,m.next,s,rest,h+(type===LONG&&m.from===24?1:0),l);
   if(count===dice.length)return count;
   max=Math.max(max,count);
  }
 }
 return max;
}
test('1000 полных партий каждого вида: независимая проверка каждого хода, костей, 15 шашек и конца партии',()=>{
 let seed=0x1234abcd,total=0,maxTurns=0;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;};
 const dice=()=>[rnd(6)+1,rnd(6)+1];
 for(const type of [LONG,SHORT]){
  for(let i=0;i<1000;i++){
   let g=novaya(type,dice),turns=0;
   while(!g.result){
    assert.ok(turns++<10000);
    const expected=maxOracle(type,g.positions,g.side,g.remaining,g.headUsed,g.headLimit),roll=g.remaining.slice();
    const moves=sluchHod(g,rnd);
    if(expected===1&&new Set(roll).size===2){
      const high=Math.max(...roll.filter(d=>rawOracle(type,g.positions,g.side,d,g.headUsed,g.headLimit).length));assert.equal(moves[0].die,high);
    }
    for(const m of moves){
     const alt=rawOracle(type,g.positions,g.side,m.die,g.headUsed,g.headLimit).find(x=>x.from===m.from&&x.to===m.to&&x.hit===m.hit);
     assert.ok(alt);g=hod(g,m);assert.deepEqual(g.positions,alt.next);
     assert.deepEqual(g.positions.map(a=>a.reduce((s,x)=>s+x,0)),[15,15]);
     for(let p=1;p<=24;p++)assert.ok(!g.positions[0][p]||!g.positions[1][protiv(type,p)]);
    }
    if(!g.result){assert.equal(moves.length,expected);g=begin(peredat(g),dice());}
   }
   assert.equal(g.positions[g.result.side][0],15);assert.ok(g.positions[1-g.result.side][0]<15);
   total++;maxTurns=Math.max(maxTurns,turns);
  }
 }
 assert.equal(total,2000);console.log('Проверено полных партий:',total,'максимум бросков в партии:',maxTurns);
});
test('Страница запускается без браузера: ход, отмена, инструмент костей и положение',async()=>{
 const names=('nardy nr-type nr-mode nr-color nr-level nr-board nr-turn nr-counts nr-off-info nr-bar-info nr-roll-display nr-remaining nr-head nr-last nr-note nr-roll nr-pass nr-undo nr-bar nr-off nr-choice nr-new nr-cast nr-cast-pics nr-cast-result nr-puzzle nr-pboard nr-pinfo nr-poptions nr-panswer nr-pfeedback nr-pnext nr-quiz-count tr-schet tr-pole tr-vopros tr-varianty tr-otvet tr-itog tr-knopki').split(' ');
 class El{
  constructor(){this.value='';this.dataset={};this.handlers={};this.innerHTML='';this.textContent='';this.firstChild={focus(){}};}
  addEventListener(k,f){this.handlers[k]=f;}
  querySelector(){return {focus(){}};}
  fire(k,target=this){this.handlers[k]?.({target,preventDefault(){}});}
 }
 const el=Object.fromEntries(names.map(x=>[x,new El()]));
 const old=Object.fromEntries(['document','localStorage','location','crypto'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));let c=0;
 Object.defineProperties(globalThis,{
  document:{configurable:true,value:{body:{},getElementById:id=>{assert.ok(el[id],id);return el[id];},querySelectorAll:()=>[],addEventListener(){}}},
  localStorage:{configurable:true,value:{getItem:()=> 'no'}},location:{configurable:true,value:{hash:''}},
  crypto:{configurable:true,value:{getRandomValues:a=>{a[0]=c++%2===0?2:1;return a;}}}
 });
 el['nr-type'].value='long';el['nr-mode'].value='local';el['nr-color'].value='0';el['nr-level'].value='1';el['nr-puzzle'].value='1';el['nr-quiz-count'].value='10';
 try{
  await import('../site/js/nardy-stranica.js');
  assert.equal(el.nardy.dataset.gotovo,'1');assert.match(el['nr-counts'].textContent,/Белых на доске и баре: 15/);
  const click=p=>el['nr-board'].fire('click',{closest:()=>({dataset:{abs:String(p)}})});
  click(24);click(21);assert.match(el['nr-last'].textContent,/24 → 21/);
  el['nr-undo'].fire('click');assert.match(el['nr-last'].textContent,/ещё не было/);
  el['nr-cast'].fire('click');assert.match(el['nr-cast-result'].textContent,/Сумма: 5/);
  el['nr-puzzle'].value='16';el['nr-puzzle'].fire('change');assert.match(el['nr-pinfo'].textContent,/Короткие нарды/);
  assert.match(el['tr-pole'].innerHTML,/class="mr-fraza"/);
 }finally{for(const [k,v] of Object.entries(old)){if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k];}}
});
