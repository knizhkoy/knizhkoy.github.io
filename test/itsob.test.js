import test from 'node:test';
import assert from 'node:assert/strict';
import { VARIANTY, MAX, ZACHET, ETAPY, DATY, KRITERII, PRIMER, UDARENIYA, ocenka, ostatok, vremya, sobratMonolog, frazy, PRIMER_MONO, listMonologa, risunok } from '../site/js/engine/itsob.js';
const all={read:true,dialog:true,monolog:true,ch1:true,ch2:true,ch3:true,d1:true,d2:true,d3:true,d4:true,d5:true,phrases:10,facts:0,logic:true,ortho:0,grammar:0,speech:0};
test('12 разных полных вариантов, 170–190 слов; 5 вопросов и 3 темы',()=>{
 assert.equal(VARIANTY.length,12);const uniq=new Set(), themes=new Set();
 for(const [i,v] of VARIANTY.entries()){
  assert.equal(v.id,i+1);assert.ok(!uniq.has(v.text));uniq.add(v.text);
  const words=v.text.match(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*|\d+(?:[–-]\d+)?/gu);
  assert.ok(words.length>=170&&words.length<=190,v.title+': '+words.length);
  assert.equal(v.questions.length,5);assert.equal(new Set(v.questions.map(q=>q[0])).size,5);
  assert.ok(v.text.includes(v.quote));assert.ok(v.questions[4][0].includes(v.quote.replace(/\.$/,'')));
  v.questions.forEach(q=>assert.ok(q[0].length>8&&q[1].length>15));
  assert.deepEqual(v.themes.map(x=>x.type),['Описание','Рассказ','Рассуждение']);
  for(const t of v.themes){assert.equal(t.plan.length,4);assert.ok(!themes.has(t.title));themes.add(t.title);assert.ok(t.plan.every(p=>p.endsWith('?')));}
  assert.ok(v.themes[0].scene.length>40);assert.ok(risunok(i).length>20);
  assert.match(v.source,/^https:\/\//);
 }
});
test('официальные максимумы и порог',()=>{assert.equal(KRITERII.reduce((s,k)=>s+k[2],0),17);assert.equal(MAX,17);assert.equal(ZACHET,10);assert.equal(ocenka(all).total,17);assert.deepEqual(ocenka(all).groups,[3,5,3,6]);assert.equal(ocenka(PRIMER).total,11)});
test('монолог: границы фраз, фактические и логические ошибки',()=>{for(const n of [0,4,5,9,10,20])for(const facts of [0,1,2,3])for(const logic of [true,false]){const r=ocenka({...all,phrases:n,facts,logic});const m=n<5||facts>=2?0:n<10?1:2;assert.equal(r.groups[2],m+(m>0&&logic?1:0));}});
test('речь: границы ошибок каждого вида',()=>{for(let i=0;i<=8;i++) {const r=ocenka({...all,ortho:i,grammar:i,speech:i});assert.equal(r.groups[3],(i===0?4:i<=2?2:0)+(i<3?2:i<5?1:0));}});
test('если не приступил к заданиям',()=>{for(let i=0;i<8;i++){const r=ocenka({...all,read:!!(i&1),dialog:!!(i&2),monolog:!!(i&4)});const n=[1,2,4].filter(x=>i&x).length;assert.deepEqual(r.groups,[i&1?3:0,i&2?5:0,i&4?3:0,n>=2?6:0]);}});
test('зачёт ровно от 10, незачёт при 9',()=>{const a={...all,ch1:false,ch2:false,ch3:false,d1:false,d2:false,d3:false,d4:false,logic:false};assert.equal(ocenka(a).total,9);assert.equal(ocenka(a).zachet,false);assert.equal(ocenka({...a,d1:true}).total,10);assert.equal(ocenka({...a,d1:true}).zachet,true);});
test('ошибочный ввод не даёт результата',()=>{for(const v of ['', ' ', '-1','1.1','1e6','abc',NaN,Infinity,null,undefined])assert.equal(ocenka({...all,phrases:v}).ok,false);});
test('таймер, 5 этапов, общие 16 минут и календарь',()=>{assert.deepEqual(ETAPY.map(e=>e[1]),[300,120,240,120,180]);assert.equal(ETAPY.reduce((s,e)=>s+e[1],0),960);for(const [i,e] of ETAPY.entries()){assert.equal(ostatok(i,1000,1000),e[1]);assert.equal(ostatok(i,1000,2001),e[1]-1);assert.equal(ostatok(i,1000,1000+e[1]*1000),0);assert.equal(ostatok(i,1000,999),e[1]);}assert.equal(vremya(65),'1:05');assert.equal(vremya(0),'0:00');for(const [month,day,wd] of [[1,10,3],[2,10,3],[3,19,1]])assert.equal(new Date(Date.UTC(2027,month,day)).getUTCDay(),wd);assert.equal(DATY.length,3);});
test('200 монологов: десять предложений, ни одной потерянной части',()=>{for(let i=0;i<200;i++){const a=PRIMER_MONO.map((p,j)=>p+' '.repeat(i%3)+(j===0&&i%2?'Вокруг было тихо.':''));if(i%2)a[0]=a[0].replace('погода.Вокруг','погода. Вокруг');const r=sobratMonolog(a);assert.ok(r.ok);assert.ok(r.phrases>=10);assert.equal(r.text.split('\n\n').length,5);assert.ok(!/undefined|null/.test(r.text));}assert.equal(sobratMonolog(['','','','','']).ok,false);assert.equal(frazy('Первое предложение. Второе предложение! Третье?'),3);});
test('подготовка страниц PDF не теряет текст и ограничивает ширину',()=>{const t=PRIMER_MONO.join('\n\n');const pages=listMonologa('Прогулка',t);assert.equal(pages.length,1);assert.ok(pages[0].every(q=>q.y<=272));const s=pages[0].slice(2).map(x=>x.t).join(' ');assert.equal(s,t.replace(/\n+/g,' '));assert.ok(listMonologa('Длинный текст',Array(80).fill(t).join('\n')).length>1);assert.throws(()=>listMonologa('Тема','а'.repeat(500)));});
test('40 неповторяющихся слов с отмеченным ударением',()=>{assert.equal(UDARENIYA.length,40);assert.equal(new Set(UDARENIYA).size,40);assert.ok(UDARENIYA.every(w=>/[́ё]/u.test(w)));});
test('рисунки 12 сюжетов имеют уникальные данные и конечные координаты',()=>{const r=Array.from({length:12},(_,i)=>JSON.stringify(risunok(i)));assert.equal(new Set(r).size,12);for(const v of r)assert.ok(!/NaN|undefined|null/.test(v));});
