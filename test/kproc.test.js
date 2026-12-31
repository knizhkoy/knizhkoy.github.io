import test from 'node:test';
import assert from 'node:assert/strict';
import { parse,calc,discount,compound,shares,show,train } from '../site/js/engine/kproc.js';
const R=(n,d=1)=>[BigInt(n),BigInt(d)];
function equal(actual,expected,label=''){
  assert.ok(Array.isArray(actual)&&actual.length===2,label);
  assert.equal(typeof actual[0],'bigint',label);assert.equal(typeof actual[1],'bigint',label);
  assert.ok(actual[1]>0n,label);
  assert.equal(actual[0]*expected[1],actual[1]*expected[0],label);
  let a=actual[0]<0n?-actual[0]:actual[0],b=actual[1];
  while(b){const c=a%b;a=b;b=c;} assert.equal(a,1n,label+' (сокращение)');
}
const value=(v)=>Number(v[0])/Number(v[1]);
const close=(a,b,label='')=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),label+': '+a+' != '+b);
let seed=0x6e872aff;
function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
const err=(fn,label)=>{let m='';try{const x=fn();m=x?.error||x?.oshibka||'';}catch(e){m=e.message;}assert.equal(typeof m,'string',label);assert.ok(/[а-яё]/i.test(m),label+' (русское сообщение)');};
test('1000 независимых расчётов: шесть видов процентов',()=>{
  const modes=['of','how','add','sub','change','whole'];
  for(let i=0;i<1000;i++){
    // a=A/10, b=B/100; ожидаемый результат через целые числители.
    const A=BigInt(rnd(20001)-10000)||1n,B=BigInt(rnd(200001)-100000)||1n;
    const a=[A,10n],b=[B,100n];
    const expected=[
      [A*B,100000n],
      [A*1000n,B],
      [B*(1000n+A),100000n],
      [B*(1000n-A),100000n],
      [(B-10n*A)*100n,10n*A],
      [A*1000n,B]
    ];
    // whole: a это b%, поэтому a/(b/100)=A*1000/B
    const k=i%6,m=modes[k],r=calc(m,a,b);
    equal(r.value,expected[k],m+' '+A+' '+B);
    assert.ok(Array.isArray(r.steps)&&r.steps.length);
  }
});

test('известные ответы и знаки',()=>{
  const cases=[
    ['of','15','240',36,1],['how','30','120',25,1],['add','20','100',120,1],
    ['sub','20','100',80,1],['change','100','80',-20,1],['whole','30','15',200,1],
    ['change','80','100',25,1],['of','0','100',0,1],['of','2,5','40',1,1],
    ['how','1','3',100,3],['whole','2','3',200,3],['sub','120','50',-10,1],
    ['of','-25','16',-4,1],['add','-10','80',72,1],
    ['of','1/3','9',3,100],['how','-3','12',-25,1],
    ['change','250','300',20,1],['change','10','10',0,1],
    ['whole','0','5',0,1]
  ];
  for(const [mode,a,b,n,d] of cases)equal(calc(mode,a,b).value,R(n,d),mode+' '+a+' '+b);
});
test('parse: точные числа, дроби, знаки и группировка',()=>{
  for(const [s,n,d] of [['123 456,75',493827,4],['12\u00a0345.50',24691,2],['1\u202f000',1000,1],['-0,5',-1,2],['−0.75',-3,4],['-3/9',-1,3],['0',0,1],['999999999999999','999999999999999',1],[' 2,5 ',5,2],['1/8',1,8]])equal(parse(s),R(n,d),s);
});
test('скидки: произведение множителей, эффективный процент и перестановки',()=>{
  equal(discount('100',['20','10']).value,R(72),'две скидки');
  equal(discount('100',['20','10']).effective,R(28));
  equal(discount('72',['20','10'],true).value,R(100));
  equal(discount('100',['100']).value,R(0));
  equal(discount('100',['-20','10']).value,R(108));
  for(let i=0;i<150;i++){
    const price=1+rnd(100000),a=rnd(100),b=rnd(100),c=rnd(100),p=BigInt(price);
    const factor=BigInt((100-a)*(100-b)*(100-c)),den=1000000n;
    for(const perm of [[a,b,c],[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]]){
      const rates=perm.map(String),r=discount(String(price),rates);
      equal(r.value,[p*factor,den],rates.join(','));
      equal(r.effective,[(den-factor)*100n,den]);
      equal(discount(r.value,rates,true).value,R(price));
    }
  }
});

test('сложный процент: закрытые формулы при отсутствии пополнений',()=>{
  for(const periods of [1,2,4,12]){
    for(const months of [1,5,6,12,13,25,60]){
      const principal=1500,rate=12,step=12/periods,q=Math.floor(months/step),rem=months-q*step;
      const factor=(1+rate/100/periods)**q*(1+rate*rem/1200);
      const r=compound(String(principal),String(rate),months,'0',periods);
      close(value(r.total),principal*factor);close(value(r.income),principal*(factor-1));
      equal(r.contributions,R(principal));
    }
  }
  equal(compound('1000','10',24,'0',1).total,R(1210));
  equal(compound('1000','12',12,'0',12).total,R(1000n*101n**12n,100n**12n));
});

test('пополнение в конце месяца, проценты до пополнения',()=>{
  // При ежемесячном начислении замкнутая формула аннуитета.
  for(const months of [1,2,3,6,12,36,60]){
    const p=1000,m=100,i=.01;
    const expected=p*(1+i)**months+m*((1+i)**months-1)/i;
    const r=compound('1000','12',months,'100',12);
    close(value(r.total),expected);
    equal(r.contributions,R(p+m*months));close(value(r.income),expected-p-m*months);
  }
  // Квартал: проценты от остатков 1000, 1100, 1200 по 1% = 33.
  equal(compound('1000','12',3,'100',4).total,R(1333));
  // Следующий квартал: проценты от 1333,1433,1533 = 42,99.
  equal(compound('1000','12',6,'100',4).total,R(167599,100));
  // 4 месяца: квартальный итог 1333; следующий месяц 1% и +100.
  equal(compound('1000','12',4,'100',4).total,R(144633,100));
  equal(compound('0','0',600,'12,5',1).total,R(7500));
  equal(compound('1000','12',0,'100',4).total,R(1000));
  const y=compound('1000','12',25,'100',4).years;
  assert.deepEqual(y.map(r=>r.month),[12,24,25]);
  for(const row of y){equal(row.contributions,R(1000+100*row.month));equal(row.total,[row.income[0]*row.contributions[1]+row.contributions[0]*row.income[1],row.income[1]*row.contributions[1]]);}
});

test('500 распределений: независимая проверка остатков, суммы и ничьих',()=>{
  for(let i=0;i<500;i++){
    const values=Array.from({length:2+rnd(11)},()=>rnd(1001));
    if(values.every(x=>x===0))values[0]=1;
    const dec=i%3,base=100*10**dec,total=values.reduce((a,b)=>a+b,0);
    const got=shares(values.map(String),dec);
    const floors=values.map(x=>Math.floor(x*base/total));
    const rem=values.map(x=>(x*base)%total);
    let rest=base-floors.reduce((a,b)=>a+b,0);
    // Выбираем по одному максимальному остатку, первый при равенстве.
    const selected=new Set();
    while(rest--){let best=-1;for(let j=0;j<rem.length;j++)if(!selected.has(j)&&(best<0||rem[j]>rem[best]))best=j;floors[best]++;selected.add(best);}
    assert.equal(got.totalUnits,base);assert.deepEqual(got.units,floors);
    assert.equal(got.units.reduce((a,b)=>a+b,0),base);
    for(let k=0;k<values.length;k++)equal(got.exact[k],R(values[k]*100,total));
  }
  assert.deepEqual(shares(['1','1','1'],0).units,[34,33,33]);
  assert.deepEqual(shares(['1','1','1'],2).units,[3334,3333,3333]);
  assert.deepEqual(shares(['0','1','0'],1).units,[0,1000,0]);
});

test('show: округление отличимо от точного результата',()=>{
  for(const [n,d,exact] of [[1,2,true],[1,3,false],[3,8,true],[-5,4,true],[0,1,true],[1,1000000000,false]]){
    const r=show(R(n,d));assert.equal(r.exact,exact);
    assert.ok(typeof r.text==='string'&&r.text.length);
    const s=r.text.replace(/[\s\u00a0\u202f]/g,'').replace('−','-').replace(',','.');
    if(exact)close(Number(s),n/d);
  }
});
test('нулевой делитель, неподходящий ввод и недопустимые пределы',()=>{
  for(const s of ['','абв','1/0','1,2,3','1234567890123456'])err(()=>parse(s),s);
  for(const m of ['how','whole'])err(()=>calc(m,'1','0'),m);
  err(()=>calc('change','0','1'),'рост от нуля');
  err(()=>discount('10',['100'],true),'обратный расчёт скидки 100%');
  err(()=>discount('10',['101']),'скидка больше 100%');
  err(()=>discount('10',['1','2','3','4']),'четыре скидки');
  err(()=>compound('100','-1',12,'0',12),'отрицательная ставка');
  err(()=>compound('100','1',601,'0',12),'срок');
  err(()=>compound('-1','1',12,'0',12),'отрицательный вклад');
  err(()=>compound('100','1',12,'-1',12),'отрицательное пополнение');
  err(()=>shares(['0','0'],0),'все доли нулевые');
  err(()=>shares(['1','-1'],0),'отрицательная доля');
  err(()=>shares(['1','1'],3),'точность');
  err(()=>shares(Array(13).fill('1'),0),'13 долей');
});
test('тренажёр: варианты разные, ответ ровно один, есть пояснение',()=>{
  const cards=train();
  assert.ok(Array.isArray(cards)&&cards.length>=60);
  assert.equal(new Set(cards.map(x=>x.question)).size,cards.length);
  for(const c of cards){
    assert.equal(typeof c.question,'string');
    assert.ok(Array.isArray(c.choices)&&c.choices.length>=2);
    assert.equal(new Set(c.choices).size,c.choices.length);
    assert.equal(c.choices.filter(v=>v===c.answer).length,1,c.question);
    assert.ok(typeof c.note==='string'&&c.note.length);
  }
});

test('Макет PDF: 12 длинных строк, запас 8 %, поля и пересечения',async()=>{
 const {sharePages}=await import('../site/js/engine/kproc-list.js');
 const {shirina}=await import('../site/js/engine/shirina.js');
 const pages=sharePages(Array.from({length:12},(_,i)=>['Доля '+(i+1)+' с длинным названием','123456789012345/999999999999999','≈ 8,33 %']));
 for(const page of pages){
  const boxes=page.filter(q=>q.t).map(q=>[q.x,q.x+shirina(q.t,q.size,q.zhirno)*1.08,q.y-q.size*.8,q.y+q.size*.2]);
  for(const b of boxes)assert.ok(b[0]>=12&&b[1]<=198&&b[2]>=12&&b[3]<=283);
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){const a=boxes[i],b=boxes[j];assert.ok(!(a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2]));}
 }
});
test('Сложный процент, 600 месяцев и 15-значные суммы без переполнения',()=>{
 const p=999999999999999n,m=999999999999998n,F=101n**600n,D=100n**600n;
 const r=compound(String(p),'12',600,String(m),12);
 equal(r.total,[p*F+m*100n*(F-D),D]);
 equal(r.contributions,[p+m*600n,1n]);
 assert.equal(r.years.length,50);
});
