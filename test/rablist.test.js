import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import {listyPdf} from '../site/js/engine/list-pdf.js';
import {shirina} from '../site/js/engine/shirina.js';
import {BANK,KLASSY,temy,sobrat,smeshannyy,formatCard,layoutList,plan,layoutPlan,ochistitImya,ochistitKlass} from '../site/js/engine/rablist.js';
import {TIPY} from '../site/js/engine/rablist-mat.js';
// Check arithmetic independently of the calculation routine of the page.
function solve(e){
 const a=BigInt(e.a),b=BigInt(e.b),c=BigInt(e.c);
 if(e.op==='cmp')return a===b?'=':a<b?'<':'>';
 let n;
 if(e.op==='add')n=a+b;
 else if(e.op==='sub')n=a-b;
 else if(e.op==='mul'||e.op==='area'||e.op==='dist'){n=0n;for(let i=0n;i<b;i++)n+=a;}
 else if(e.op==='div'){assert.equal(a%b,0n);n=a/b;}
 else if(e.op==='length')n=a*b+c;
 else if(e.op==='perim')n=a+b+a+b;
 else if(e.op==='frac'){assert.equal(a%b,0n);n=a*c/b;}
 else if(e.op==='place')n=a*10n+b;
 else if(e.op==='two')n=a*b+c;
 else throw Error(e.op);
 assert.ok(n>=0n);return Number(n);
}
const unit={perim:'см',area:'кв. см',length:'см',dist:'км'};
const val=e=>String(solve(e))+(unit[e.op]?' '+unit[e.op]:'');
function expr(e){
 const {a,b,c,op}=e;
 return ({add:a+' + '+b,sub:a+' − '+b,mul:a+' · '+b,div:a+' : '+b,perim:'Периметр: '+a+' см и '+b+' см',area:'Площадь: '+a+' см и '+b+' см',frac:c+'/'+b+' от '+a,length:a+' '+(b===10?'дм':'м')+(c?' '+c+' см':'')+' в см',place:a+' дес. '+b+' ед.',dist:a+' км/ч, '+b+' ч',two:a+' · '+b+' + '+c,cmp:a+' и '+b})[op];
}
function checkMath(s){
 assert.ok(s.ok);assert.equal(new Set(s.cards.map(c=>c.type)).size,Math.min(6,s.cards.length));
 assert.equal(new Set(s.cards.flatMap(c=>c.data.exprs.map(expr))).size,s.cards.flatMap(c=>c.data.exprs).length);
 for(const c of s.cards){
  const {kind,exprs,index,property,wrong,right}=c.data,values=exprs.map(val);
  if(kind==='match'){assert.equal(c.answer,values.map((x,i)=>(i+1)+' – '+x).join('; '));assert.equal(new Set(values).size,values.length);assert.deepEqual([...right].sort(),[...values].sort());assert.ok(right.every((x,i)=>x!==values[i]));assert.deepEqual(c.grid.map(r=>r[1]),right);}
  else if(kind==='table'){assert.equal(c.answer,values.join('; '));assert.equal(c.table.length,exprs.length+1);}
  else if(kind==='odd'){const nums=exprs.map(solve);assert.equal(c.answer,expr(exprs[index]));if(property==='maximum'){assert.equal(nums[index],Math.max(...nums));assert.equal(nums.filter(x=>x===nums[index]).length,1);}else{assert.equal(nums.filter(x=>x===nums[index]).length,1);assert.equal(new Set(nums.filter((_,i)=>i!==index)).size,1);}}
  else if(kind==='column'){assert.equal(c.answer,values.map((x,i)=>(i+1)+') '+x).join('; '));assert.equal(c.primery.length,exprs.length);assert.ok(exprs.length>=4);}
  else if(kind==='missing'){assert.equal(c.answer,String(exprs[0].b));assert.equal(solve(exprs[0]),s.theme==='chislo5'?5:6);}
  else {assert.equal(c.answer,values[0],c.prompt);if(kind==='fix')assert.notEqual(wrong,values[0]);if(c.dots)assert.equal(c.dots,Number(c.answer));}
  for(const e of exprs){if(s.klass===1){assert.ok(e.a<=20&&e.b<=20);if(typeof solve(e)==='number')assert.ok(solve(e)<=20);}if(e.op==='div'||e.op==='frac')assert.equal(e.a%e.b,0);}
 }
}
function checkLayout(pages){
 assert.ok(pages.length>=1&&pages.length<=2);
 for(const p of pages){
  const boxes=[];
  for(const q of p)if(q.t){
   const w=shirina(q.t,q.size,q.zhirno)*1.08;
   assert.ok(q.x>=12&&q.x+w<=198.01&&q.y>=8&&q.y<=280,q.t+' '+(q.x+w)+' '+q.y);
   assert.ok(q.size>=4.3);
   const b=[q.x,q.y-q.size*.78,q.x+w,q.y+q.size*.2,q.t];
   for(const o of boxes)assert.ok(Math.min(o[2],b[2])-Math.max(o[0],b[0])<.6||Math.min(o[3],b[3])-Math.max(o[1],b[1])<.6,'Пересечение: '+b[4]+' / '+o[4]);
   boxes.push(b);
  }else{assert.ok(q.d&&q.m.every(Number.isFinite));}
 }
}
for(const g of KLASSY)test('Математика '+g+' класс: 500 независимо пересчитанных листов',()=>{
 const ts=temy(g,'mat');assert.ok(ts.length>=6);
 const seen=new Set();
 for(let i=0;i<500;i++){const t=ts[i%ts.length];const s=sobrat(g,'mat',t.id,i%3,4+(i%5),i+1);checkMath(s);assert.ok(s.cards.length>=4&&s.cards.length<=8);seen.add(JSON.stringify(s.cards));if(i%10===0){checkLayout(layoutList(s));checkLayout(layoutList(s,true));}}
 assert.ok(seen.size>490);
});
test('1152 карточки русского языка и окружающего мира: по 24, все шесть типов, таблицы и пары',()=>{
 let n=0;for(const g of KLASSY)for(const sub of ['rus','mir']){
  assert.equal(BANK[g][sub].length,6);
  const ids=BANK[g][sub].map(t=>t.id);assert.equal(new Set(ids).size,ids.length);
  for(const t of BANK[g][sub]){
   assert.ok(t.cards.length>=24);assert.equal(new Set(t.cards.map(c=>c.prompt)).size,t.cards.length);
   for(const type of TIPY)assert.equal(t.cards.filter(c=>c.type===type).length,4);
   for(const c of t.cards){n++;assert.ok(c.prompt&&c.answer);assert.ok(c.prompt.length<=120);assert.ok(!/[\u2014→←]/u.test(c.prompt+c.answer));const f=formatCard(c);
    if(c.type==='Соедини'){assert.ok(f.grid&&f.grid.length>=2,c.prompt);assert.equal(new Set(f.grid.map(x=>x[0])).size,f.grid.length);}
    if(c.type==='Таблица'){assert.ok(f.table&&f.table.length>=2,c.prompt);assert.ok(f.table.flat().some(x=>x===''||x.includes('__')),c.prompt);}
    checkLayout(layoutList({ok:true,klass:g,subject:sub,title:t.title,cards:[c],name:'',klassText:''}));
   }
   for(let d=0;d<3;d++){const s=sobrat(g,sub,t.id,d,8,100+d);assert.ok(s.ok);assert.equal(new Set(s.cards.map(c=>c.id)).size,8);assert.deepEqual(s,sobrat(g,sub,t.id,d,8,100+d));checkLayout(layoutList(s));}
  }
 }
 assert.equal(n,1152);
});
test('Граничные значения, сложность, имя и класс, смена темы',()=>{
 assert.equal(sobrat(0,'mat','chisla',1,4,1).ok,false);assert.equal(sobrat(1,'bogus','chisla',1,4,1).ok,false);assert.equal(sobrat(1,'mat','bogus',1,4,1).ok,false);assert.equal(sobrat(1,'mat','chisla',3,4,1).ok,false);assert.equal(sobrat(1,'mat','chisla',1,9,1).ok,false);assert.equal(sobrat(1,'mat','chisla',1,4,0).ok,false);
 assert.equal(ochistitImya('<script>Коля</script>'),'Коля');assert.equal(ochistitKlass('2 А'),'2 А');assert.equal(ochistitImya('').length,0);
 const a=sobrat(1,'mat','chislo5',1,4,1),b=sobrat(1,'mat','chislo6',1,4,1);assert.notEqual(a.title,b.title);assert.notDeepEqual(a.cards,b.cards);
});
test('Смешанные листы и план по дням, выбор предметов',()=>{
 for(const g of KLASSY){const s=smeshannyy(g,19);assert.equal(s.cards.length,6);assert.equal(new Set(s.cards.map(c=>c.subject)).size,3);assert.equal(new Set(s.cards.map(c=>c.type)).size,6);checkLayout(layoutList(s));checkLayout(layoutList(s,true));const p=plan(g,8,['mat','rus']);assert.equal(p.rows.length,56);assert.equal(p.rows.filter(r=>r.subject==='Отдых').length,16);assert.equal(layoutPlan(p).length,8);assert.ok(p.rows.every(r=>r.subject!=='Окружающий мир'));}
 assert.equal(plan(1,0,['mat']).ok,false);assert.equal(plan(2,2,[]).ok,false);
});
test('Лист, отдельный ключ и календарь: PDF с настоящими шрифтами не пустой',async()=>{
 const fonts=['Regular','Bold'].map(x=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+x+'.ttf',import.meta.url))));
 const s=sobrat(1,'mat','chisla',1,4,19,'Катя','1 А');
 for(const a of [layoutList(s),layoutList(s,true),layoutPlan(plan(4,2,['mat','rus','mir']))]){
  const bytes=await listyPdf(a,fonts,'Рабочий лист');assert.ok(bytes.length>2000);assert.equal((await PDFDocument.load(bytes)).getPageCount(),a.length);
 }
});
