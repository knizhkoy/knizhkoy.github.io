import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, format, readNumber, fromFields, compare, portion, train } from '../site/js/engine/kdrob.js';

// Независимый расчёт: дроби НЕ сокращаются на промежуточных шагах.
// Проверка равенства выполняется перекрёстным умножением.
const R = (n,d=1) => [BigInt(n),BigInt(d)];
function arithmetic(a,op,b) {
  const [n,d]=a, [m,e]=b;
  switch(op) {
    case '+': return [n*e+m*d,d*e];
    case '-': return [n*e-m*d,d*e];
    case '*': return [n*m,d*e];
    case '/': assert.notEqual(m,0n); return [n*e,d*m];
    default: throw Error('Неверный оператор теста');
  }
}
function equal(r,expected,label) {
  assert.equal(typeof r.n,'bigint',label);
  assert.equal(typeof r.d,'bigint',label);
  assert.ok(r.d>0n,label+' (знаменатель положителен)');
  assert.equal(r.n*expected[1],expected[0]*r.d,label);
  let a=r.n<0n?-r.n:r.n,b=r.d;
  while(b){const t=a%b;a=b;b=t;}
  assert.equal(a,1n,label+' (ответ сокращён)');
}
function result(expr,n,d=1) { const r=solve(expr); equal(r,R(n,d),expr); return r; }
let seed=0x37c9ab1d;
function random(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
const operators=['+','-','*', '/'];
const signs={'+':'+','-':'−','*':'·','/':':'};
function atom(nonzero=false){
  const n=nonzero?1+random(12):random(13), d=2+random(10), neg=random(2)===0;
  if(random(4)===0){
    const w=1+random(8),v=1+random(d-1);
    return {text:(neg?'−':'')+w+' '+v+'/'+d,val:R((neg?-1:1)*(w*d+v),d)};
  }
  if(random(5)===0){
    return {text:(neg?'−':'')+n+',5',val:R((neg?-1:1)*(n*10+5),10)};
  }
  return {text:(neg?'−':'')+n+'/'+d,val:R((neg?-1:1)*n,d)};
}
function pair(a,op,b){return {text:'('+a.text+' '+signs[op]+' '+b.text+')',val:arithmetic(a.val,op,b.val)};}

test('3000 случайных примеров: перекрёстное умножение и независимые скобки',()=>{
  let count=0;
  for(let i=0;i<3000;i++){
    let x=atom(), y=atom(true);
    let op=operators[random(4)];
    if(op==='/'&&y.val[0]===0n)y=atom(true);
    let a=pair(x,op,y);
    if(i%3!==0){
      let z=atom(true), k=operators[random(4)];
      a=pair(a,k,z);
      if(i%3===2){
        let b=pair(atom(),operators[random(3)],atom());
        k=operators[random(4)];
        if(k==='/'&&b.val[0]===0n)k='+';
        a=pair(a,k,b);
      }
    }
    equal(solve(a.text),a.val,a.text);
    count++;
  }
  assert.equal(count,3000);
});

test('60 заранее вычисленных ответов',()=>{
  const cases=[
    ['1/2 + 1/3',5,6],['2/5 + 3/10',7,10],['3/8 + 5/12',19,24],
    ['7/9 + 2/9',1,1],['5/6 + 5/6',5,3],['1/7 + 2/3',17,21],
    ['1/2 − 1/3',1,6],['7/8 − 1/4',5,8],['1/6 − 5/9',-7,18],
    ['2/3 − 2/3',0,1],['3/5 − 4/5',-1,5],['3/4 − 2/9',19,36],
    ['2/3 · 9/10',3,5],['3/7 · 14/15',2,5],['9/16 · 8/27',1,6],
    ['4/9 · 3/2',2,3],['7/8 · 0',0,1],['−2/3 · −3/4',1,2],
    ['2/3 : 4/5',5,6],['5/8 : 15/16',2,3],['7/9 : 14/3',1,6],
    ['2 : 3/7',14,3],['1/3 : 1/3',1,1],['0 : 2/5',0,1],
    ['2 1/3 + 1 1/6',7,2],['2 3/5 − 1 1/4',27,20],
    ['3 1/2 · 2/7',1,1],['2 1/4 : 3/8',6,1],['−2 1/3 + 1/3',-2,1],
    ['−3 1/2 − 1 1/2',-5,1],['−2 2/5 · 5/6',-2,1],['−1 1/2 : −3/4',2,1],
    ['0,5 + 1/4',3,4],['0.125 · 8',1,1],['2,75 − 1 1/2',5,4],
    ['0,1(6)',1,6],['0,(3)',1,3],['1,(6)',5,3],['0,(27)',3,11],
    ['2,1(6)',13,6],['−0,(6)',-2,3],['0,12(3)',37,300],
    ['(1/2 + 1/3) · 6',5,1],['1/2 + 1/3 · 6',5,2],
    ['(1/2 − 1/3) : 1/6',1,1],['1/2 − 1/3 : 2',1,3],
    ['3/4 − (1/2 − 1/4)',1,2],['(3/4 − 1/2) · (2 + 2)',1,1],
    ['2 + 3 · (1/2 + 1/6)',4,1],['−(2/3 + 1/6)',-5,6],
    ['1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13',91,1],
    ['999999999999/999999999999',1,1],['123456789012/12',10288065751,1],
    ['999999999999/7',999999999999,7],['5/11 + 6/11',1,1],
    ['0,25 : 0,5',1,2],['3/4 : −1/2',-3,2],
    ['−1/2 + 3/8',-1,8],['1 − (−3/7)',10,7],
    ['2 1/3 + 0,5 · (3/4 − 1/6)',21,8]
  ];
  assert.equal(cases.length,60);
  for(const [expr,n,d] of cases) result(expr,n,d);
});

test('80 разных записей чисел, пробелов и знаков',()=>{
  const variants=[
    ['2/3+1/6',5,6],['2/3 + 1/6',5,6],['2 / 3 + 1 / 6',5,6],['(2/3)+(1/6)',5,6],
    ['2/3\t+\t1/6',5,6],['2/3\u00a0+\u00a01/6',5,6],['2/3\u202f+\u202f1/6',5,6],[' 2/3 + 1/6 ',5,6],
    ['1/2-1/4',1,4],['1/2−1/4',1,4],['1/2–1/4',1,4],['1/2 – 1/4',1,4],
    ['-1/2+1/4',-1,4],['−1/2 + 1/4',-1,4],['–1/2 + 1/4',-1,4],['  −1/2 + 1/4 ',-1,4],
    ['2/3*3/4',1,2],['2/3·3/4',1,2],['2/3×3/4',1,2],['2/3 * 3/4',1,2],
    ['2/3 · 3/4',1,2],['2/3 × 3/4',1,2],['(2/3)×(3/4)',1,2],[' ( 2/3 ) · ( 3/4 ) ',1,2],
    ['2/3:4/3',1,2],['2/3÷4/3',1,2],['(2/3)/(4/3)',1,2],['(2/3) / (4/3)',1,2],
    ['2/3 : 4/3',1,2],['2/3 ÷ 4/3',1,2],['2 / 4',1,2],['2÷4',1,2],
    ['0,5+0,25',3,4],['0.5+0.25',3,4],['0.5 + 0,25',3,4],['0,5 + 0.25',3,4],
    ['0.75',3,4],['0,75',3,4],[' 0,75 ',3,4],['-0.75',-3,4],
    ['0,(3)',1,3],['0.(3)',1,3],['0,1(6)',1,6],['0.1(6)',1,6],
    ['1,(2)',11,9],['1.(2)',11,9],['−1,(2)',-11,9],['-1.(2)',-11,9],
    ['2 1/3',7,3],['2\u00a01/3',7,3],['2\u202f1/3',7,3],[' 2 1/3 ',7,3],
    ['−2 1/3',-7,3],['-2 1/3',-7,3],['−2\u00a01/3',-7,3],['−2\u202f1/3',-7,3],
    ['2 1/3 + 1/3',8,3],['2\u00a01/3+1/3',8,3],['2\u202f1/3+1/3',8,3],['(2 1/3)+1/3',8,3],
    ['2 1/3 − 1/3',2,1],['2 1/3 - 1/3',2,1],['2 1/3 – 1/3',2,1],['2 1/3−1/3',2,1],
    ['3/9',1,3],['3 /9',1,3],['3/ 9',1,3],[' 3 / 9 ',1,3],
    ['(3/9)',1,3],['((3/9))',1,3],['( 3/9 )',1,3],['(( 3 / 9 ))',1,3],
    ['−(1/2)',-1,2],['-(1/2)',-1,2],['− ( 1/2 )',-1,2],['(-1/2)',-1,2],
    ['0002/0004',1,2],['00,50',1,2],['00.50',1,2],['0002 / 0004',1,2]
  ];
  assert.equal(variants.length,80);
  for(const [expr,n,d] of variants) result(expr,n,d);
});

test('readNumber: отдельные дроби, знак, смешанное число, период',()=>{
  for(const [expr,n,d] of [['3/9',1,3],['-2 1/3',-7,3],['−0,25',-1,4],['0.(6)',2,3],['4',4,1],['−0,1(6)',-1,6],['999999999999',999999999999,1],['0',0,1]]) {
    equal(readNumber(expr),R(n,d),expr);
  }
});

test('fromFields: поля для простой и смешанной дроби',()=>{
  for(const [w,n,d,a,b] of [['','3','4',3,4],['','-3','4',-3,4],['2','1','3',7,3],['-2','1','3',-7,3],['0','2','7',2,7],['','0','3',0,1]]) {
    const expr=fromFields(w,n,d);
    assert.equal(typeof expr,'string');
    result(expr,a,b);
  }
});

test('десятичная запись: конечные дроби и период, точность',()=>{
  for(const [n,d,expected] of [[1,2,'0,5'],[7,8,'0,875'],[-3,4,'-0,75'],[1,3,'0,(3)'],[1,6,'0,1(6)'],[22,7,'3,(142857)'],[1,7,'0,(142857)'],[5,2,'2,5'],[0,1,'0']]){
    const r=solve(n+'/'+d);
    const s=r.decimal.text.replace(/−/g,'-').replace(/\./g,',').replace(/[\s\u00a0\u202f]/g,'');
    assert.equal(s,expected,n+'/'+d);
    assert.equal(r.decimal.exact,true,n+'/'+d);
  }
});

test('format: обыкновенная и смешанная запись пригодны для отображения',()=>{
  for(const [n,d] of [[1n,2n],[7n,3n],[-7n,3n],[0n,1n],[99n,7n]]){
    for(const mixed of [false,true]){
      const f=format(n,d,mixed);
      assert.ok(Array.isArray(f)&&f.length>0);
      for(const p of f){
        assert.ok(typeof p==='string'||(p&&typeof p==='object'&&'c'in p&&'z'in p));
      }
      assert.ok(!/undefined|NaN|Infinity/.test(JSON.stringify(f,(_,v)=>typeof v==='bigint'?String(v):v)));
    }
  }
});

test('compare: от меньшего к большему, включая равные и отрицательные',()=>{
  const sets=[['1/2','2/3'],['4/5','-1/3','0','3/4'],['2 1/3','-2 1/3','0,(3)','1/3','-0,5','1/2']];
  for(const inputs of sets){
    const r=compare(inputs);
    assert.equal(r.sorted.length,inputs.length);
    assert.deepEqual(r.sorted.map(x=>x.input).sort(),inputs.slice().sort());
    for(let i=1;i<r.sorted.length;i++){
      const p=r.sorted[i-1],q=r.sorted[i];
      assert.ok(p.n*q.d<=q.n*p.d);
    }
    assert.ok(Array.isArray(r.steps)&&r.steps.length);
  }
});

test('дробь от числа и число по дроби',()=>{
  for(const [number,fraction,n,d] of [['12','3/4',9,1],['2,5','2/5',1,1],['7','3/7',3,1],['-12','1/4',-3,1]]){
    equal(portion(number,fraction),R(n,d),number+' от '+fraction);
  }
  for(const [part,fraction,n,d] of [['9','3/4',12,1],['1','2/5',5,2],['3','3/7',7,1],['-3','1/4',-12,1]]){
    equal(portion(part,fraction,true),R(n,d),part+' по '+fraction);
  }
});

test('понятные ошибки, нулевой знаменатель и делитель, предел ввода',()=>{
  const bad=['','   ','abc','1/0','0/0','1/2 : 0','(1 + 2','1+2)','1/2 +','2..5','0,()','3,5,6','1/2 : (1−1)','1234567890123/1','1/1234567890123','1+1+1+1+1+1+1+1+1+1+1+1+1+1'];
  const reject=(fn,label)=>{
    let msg='';
    try{const v=fn();msg=v?.error||v?.oshibka||'';}catch(e){msg=e.message;}
    assert.equal(typeof msg,'string',label);
    assert.ok(/[а-яё]/i.test(msg),label+' (понятное русское сообщение)');
    assert.ok(!/NaN|Infinity|undefined|RangeError|SyntaxError|BigInt/i.test(msg),label);
  };
  for(const v of bad)reject(()=>solve(v),v);
  for(const v of ['','1/0','0,()'])reject(()=>readNumber(v),v);
  reject(()=>portion('5','0',true),'обратная задача с нулём');
});

test('ход решения и тренажёр: полные шаги и проверенные варианты',()=>{
  for(const expr of ['1/2+1/3','3/7·14/15','2/3:4/5','2 1/3 + 0,5 · (3/4 − 1/6)']){
    const r=solve(expr);
    assert.ok(Array.isArray(r.steps)&&r.steps.length>0,expr);
    for(const s of r.steps){
      assert.equal(typeof s.title,'string');
      assert.ok(Array.isArray(s.lines)&&s.lines.length,expr);
      assert.ok(s.lines.every(Array.isArray),expr);
      for(const ln of s.lines)for(const p of ln)assert.ok(typeof p==='string'||(p&&'c'in p&&'z'in p));
    }
  }
  const cards=train();
  assert.ok(Array.isArray(cards)&&cards.length>=90);
  assert.ok(new Set(cards.map(c=>c.expr)).size>=90,'не менее 90 разных примеров');
  for(const card of cards){
    assert.equal(typeof card.expr,'string');
    assert.equal(typeof card.answer,'string');
    assert.ok(Array.isArray(card.choices)&&card.choices.length>=2);
    assert.equal(new Set(card.choices).size,card.choices.length);
    assert.ok(card.choices.includes(card.answer));
    const correct=solve(card.expr);
    let matches=0;
    for(const ch of card.choices){
      const v=readNumber(ch);
      if(v.n*correct.d===correct.n*v.d)matches++;
      if(ch===card.answer)equal(v,[correct.n,correct.d],card.expr);
    }
    assert.equal(matches,1,card.expr+' (однозначный ответ)');
  }
});

test('PDF: 12 действий, длинные дроби и запас ширины', async () => {
 const {documentPages}=await import('../site/js/engine/kdrob-list.js');
 const {shirina}=await import('../site/js/engine/shirina.js');
 const source='999999999999/999999999989';
 for(const expr of [Array(13).fill(source).join(' · '),'2 1/3 + 0,5 · (3/4 − 1/6)','0,1(6)']){
  const r=solve(expr), pages=documentPages({title:'Пример строкой',expr,rows:[{label:'Ответ',line:format(r.n,r.d)},{label:'Десятичная запись',line:[r.decimal.exact?'= ':'≈ ',r.decimal.text]}],steps:r.steps});
  for(const page of pages){
   const boxes=page.filter(q=>q.t).map(q=>[q.x,q.x+shirina(q.t,q.size,q.zhirno)*1.08,q.y-q.size*.8,q.y+q.size*.2]);
   for(const b of boxes)assert.ok(b[0]>=12&&b[1]<=198&&b[2]>=12&&b[3]<=285);
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert.ok(!(a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]));}
  }
 }
});
