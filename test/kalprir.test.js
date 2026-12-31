import test from 'node:test';
import assert from 'node:assert/strict';
import {kalendar,opis,dnei,MESYACY,DNY,GODY,ZNAKI,znak,NABLYUDENIYA} from '../site/js/engine/kalprir.js';
import {mesyacList,LIST_IDS,listyKalprir,proveritRazmery} from '../site/js/engine/kalprir-list.js';
import {shirina} from '../site/js/engine/shirina.js';
import {vSvg} from '../site/js/engine/list.js';
// Независимый расчёт: длина месяца через правило високосного года,
// день недели через формулу Целлера (0 – суббота).
const days=(y,m)=>[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
function zeller(y,m,d=1){if(m<3){m+=12;y--;}const k=y%100,j=Math.floor(y/100),h=(d+Math.floor(13*(m+1)/5)+k+Math.floor(k/4)+Math.floor(j/4)+5*j)%7;return (h+5)%7;}
const textRects=p=>p.filter(q=>q.t).map(q=>{
 const w=shirina(q.t,q.size,!q.sleva||q.zhirno),l=q.sleva?q.x:q.x-w/2;
 return {l,r:l+w,t:q.y-q.size*.96,b:q.y+q.size*.22,s:q.t};
});
function noOverlap(p,id){const a=textRects(p);for(let i=0;i<a.length;i++)for(const b of a.slice(i+1)){const c=a[i];
 assert.ok(Math.min(c.r,b.r)-Math.max(c.l,b.l)<=.1||Math.min(c.b,b.b)-Math.max(c.t,b.t)<=.1,id+': '+c.s+' / '+b.s);}}
test('120 месяцев: независимая проверка дня недели и количества дней',()=>{
 let n=0,six=0;
 for(const y of GODY)for(let m=1;m<=12;m++){
  const k=kalendar(y,m);n++;assert.equal(k.count,days(y,m),y+' '+m);assert.equal(k.first,zeller(y,m),y+' '+m);
  const a=k.cells.filter(Boolean);assert.equal(k.cells.length,7*k.weeks);assert.deepEqual(a.map(q=>q.day),Array.from({length:k.count},(_,i)=>i+1));
  assert.ok(a.every(q=>q.weekday===zeller(y,m,q.day)));assert.ok(k.weeks>=4&&k.weeks<=6);
  if(k.weeks===6)six++;
 }
 assert.equal(n,120);assert.ok(six>0);
});
test('Известные даты: январь 2027, февраль 2027 и 2028, 2032',()=>{
 assert.equal(kalendar(2027,1).first,4);assert.equal(kalendar(2027,1).count,31);
 assert.equal(kalendar(2027,2).first,0);assert.equal(kalendar(2027,2).weeks,4);
 assert.equal(kalendar(2028,2).first,1);assert.equal(kalendar(2028,2).count,29);
 assert.equal(kalendar(2032,2).count,29);
 assert.equal(opis(2027,1,'sad'),'Январь 2027: 31 день, первое число – пятница. Для детского сада.');
});
test('Все 240 календарных листов: даты по порядку, положение в клетке и текстовые границы',()=>{
 for(const y of GODY)for(let m=1;m<=12;m++)for(const age of ['sad','school']){
  const k=kalendar(y,m),p=mesyacList(y,m,age),id=y+' '+m+' '+age;
  const a=p.filter(q=>/^\d+$/.test(q.t??''));
  assert.deepEqual(a.map(q=>Number(q.t)),Array.from({length:k.count},(_,i)=>i+1),id);
  a.forEach((q,i)=>{const col=Math.floor((q.x-12)/(186/7)),row=Math.floor((q.y-39)/(236/k.weeks));assert.equal(col,zeller(y,m,i+1),id);assert.equal(row,Math.floor((k.first+i)/7),id);});
  assert.deepEqual(proveritRazmery(p),[],id);noOverlap(p,id);
  assert.ok(!/NaN|undefined|Infinity/.test(vSvg(p)),id);
 }
});
test('Шесть недель: все даты внутри сетки и поля в каждой клетке',()=>{
 let n=0;for(const y of GODY)for(let m=1;m<=12;m++)if(kalendar(y,m).weeks===6){
  n++;const p=mesyacList(y,m,'school');
  for(const f of ['t, °C','В','О','Обл.'])assert.equal(p.filter(q=>q.t===f).length,kalendar(y,m).count);
  assert.ok(p.filter(q=>/^\d+$/.test(q.t??'')).at(-1).y<275);
 }assert.ok(n>0);
});
test('Десять различающихся значков, одна толщина и чёрно-белый вариант',()=>{
 assert.equal(ZNAKI.length,10);const seen=new Set();
 for(const [id] of ZNAKI){const a=znak(id,0,0,32,true),b=znak(id,0,0,32,false);assert.ok(a.length>0);
  assert.ok(a.every(q=>q.lw===.65&&q.stroke&&q.fill!=='none'));assert.ok(b.every(q=>q.lw===.65&&q.stroke==='#222222'&&(!q.fill||q.fill==='#ffffff')));
  assert.deepEqual(a.map(q=>q.d),b.map(q=>q.d));seen.add(a.map(q=>q.d).join(''));
 }assert.equal(seen.size,10);
});
test('Девять разных листов, шрифт и отсутствие перекрытий',()=>{
 assert.equal(LIST_IDS.length,9);const seen=new Set();
 for(const id of LIST_IDS){const p=listyKalprir(id);assert.equal(p.length,1);
  assert.deepEqual(proveritRazmery(p[0]),[],id);noOverlap(p[0],id);const s=vSvg(p[0]);assert.ok(!seen.has(s));seen.add(s);
  assert.ok(!/NaN|undefined|Infinity/.test(s));assert.ok(p[0].some(q=>q.t&&q.y>=280));assert.ok(p[0].every(q=>q.fill!=='none'));
 }assert.equal(seen.size,9);
});
test('График и дневники',()=>{
 const g=listyKalprir('itogi')[0],nums=g.filter(q=>/^\d+$/.test(q.t??''));
 assert.deepEqual(nums.map(q=>Number(q.t)),Array.from({length:16},(_,i)=>2*i+1));
 const tree=listyKalprir('derevo')[0];assert.ok(MESYACY.every(m=>tree.some(q=>q.t===m)));
 const w=listyKalprir('nedelya')[0];assert.equal(w.filter(q=>q.t==='Дата:').length,7);
 assert.equal(NABLYUDENIYA.length,12);
});
test('Некорректный выбор и склонение числа дней',()=>{
 for(const [y,m] of [[2025,1],[2036,1],[2027,0],[2027,13],[2027,1.2],['abc',3]])assert.throws(()=>kalendar(y,m));
 assert.throws(()=>mesyacList(2027,1,'other'));assert.throws(()=>znak('other'));assert.throws(()=>listyKalprir('other'));
 assert.equal(dnei(21),'21 день');assert.equal(dnei(22),'22 дня');assert.equal(dnei(11),'11 дней');assert.equal(dnei(28),'28 дней');
});
test('Скрипт страницы импортируется под Node без DOM',async()=>{assert.equal(typeof(await import('../site/js/kalprir-stranica.js')).zapusk,'function');});
