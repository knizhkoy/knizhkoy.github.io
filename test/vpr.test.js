import test from 'node:test';import assert from 'node:assert/strict';
import {PAGES} from '../site/js/engine/vpr-dannye.js';import {mark,total,check,drawing,tableRows} from '../site/js/engine/vpr.js';
for(const d of Object.values(PAGES))test(d.subject+' – три полных варианта, баллы и шкала',()=>{assert.equal(d.variants.length,3);for(const v of d.variants){assert.equal(total(v.tasks.map(t=>t.points),v.tasks),d.max);assert.ok(v.tasks.every(t=>t.prompt&&t.answer&&t.criteria));assert.equal(new Set(v.tasks.map(t=>t.id)).size,v.tasks.length);}assert.equal(mark(0,d.scale),2);for(let i=0;i<4;i++)assert.equal(mark(d.scale[i],d.scale),i+2);});
test('Проверка короткого ответа',()=>{assert.equal(check({answer:'39.',points:1},'39'),1);assert.equal(check({answer:'39.',points:1},'38'),0);assert.equal(check({answer:'2 3 1 2 3',sequence:true},'2 3 1 1 3'),4)});
test('Математика: рисунки, таблицы',()=>{const d=Object.values(PAGES)[0];for(const v of d.variants){assert.ok(drawing(v.tasks[4]).includes('polygon'));assert.ok(drawing(v.tasks[9],true).includes('polyline'));assert.ok(tableRows(v.tasks[5]).length>=4);}});
test('Русский: чтение и взрослый диктант',()=>{const d=Object.values(PAGES)[1];for(const v of d.variants){assert.ok(v.reading.includes('(14)'));assert.ok(v.tasks[0].adult.length>300);}});
test('Вычисления, время и текстовые задачи во всех вариантах',()=>{
 const values=[
  [57+28-46,90-(24+18)/6,500-(2*145+87),14*60+20-95,24192/8+137*6,(500-4*80)/30,(12+15)*2,(68-14*4)/(6-4)],
  [82-47+26,63+(56-20)/9,700-(186+3*79),11*60+5+155,385*7-1980/9,(8000-5*600)/250,270/2-65,43-18*2],
  [76-39+18,84-(35+7)/7,300-2*96-47,10*60+45+100,16240/8+245*3,(600-6*50)/25,(58+62)*3,(62-16*3)/(5-3)]
 ];
 for(const [i,v] of math.variants.entries()){
  for(const [k,id] of [1,2,3,4,7,8,9,11].entries()){
   const answer=v.tasks[id-1].answer;
   const result=id===4?answer.split(':').reduce((h,m)=>60*h+Number(m),0):parseInt(answer,10);
   assert.equal(result,values[i][k],answer);
  }
 }
});

import {readFileSync} from 'node:fs';
import {OVERVIEW} from '../site/js/engine/vpr-dannye.js';
import {questionHTML,solutionHTML,adultHTML,contextHTML,tableCells,choices,esc} from '../site/js/engine/vpr.js';
import {shirina} from '../site/js/engine/shirina.js';
import {bundle} from '../scripts/lib/vpr-listy.mjs';

const subjects=Object.values(PAGES);
const [math,rus,world,english]=subjects;

test('Ответы по позициям, пустые поля, лишние номера и порядок',()=>{
 for(const d of subjects)for(const v of d.variants)for(const t of v.tasks){
  if(t.auto||t.sequence||t.autoSet){
   assert.equal(check(t,t.answer),t.points);
   assert.equal(check(t,''),0);
  }
 }
 for(const [i,v] of english.variants.entries()){
  const [a,b,c,form]=v.tasks;
  assert.deepEqual([a,b,c].map(t=>t.answer.replaceAll(' ','')),
   [['31231','12122','23123'],['23133','21313','23123'],['31331','22132','12321']][i]);
  assert.equal(form.fields.length,8);
  assert.equal(form.answer.split(';').length,8);
  for(const word of form.answer.split('; '))assert.ok(form.prompt.split(/[^a-z]+/i).includes(word),word);
  const heard=choices(a).rows.map((row,k)=>row[+a.answer.split(' ')[k]].slice(3));
  assert.deepEqual(heard,[
   ['yellow','London','fish','twelve','PE'],
   ['Friday','London','dog','eleven','art'],
   ['May','green','fish','Bath','eight']
  ][i]);
  for(const word of heard){
   assert.ok(a.adult.split(/[^a-z]+/i).includes(word));
   assert.ok(!form.prompt.split(/[^a-z]+/i).includes(word));
  }
  for(const t of [a,b,c]){
   const rows=t.prompt.split('\n').filter(s=>/^\(\d\)/.test(s));
   assert.equal(rows.length,5);
   assert.ok(rows.every(s=>/1\) .+2\) .+3\) .+/.test(s)));
  }
 }
 const seq=english.variants[0].tasks[0];
 for(const answer of ['3–231','3,,2,3,1',['3','','2','3','1'],['3','12','2','3','1']])
  assert.equal(check(seq,answer),4);
 const set=world.variants[2].tasks.find(t=>t.id==='5');
 for(const [answer,points] of [['32',2],['3, 2, 3',2],['2',1],['236',1],['13',0],['1234',0]])
  assert.equal(check(set,answer),points);
});

test('Схемы, прогноз, тексты, номера предложений и связанные подпункты',()=>{
 for(const [i,v] of world.variants.entries()){
  const t=id=>v.tasks.find(t=>t.id===String(id));
  const rows=tableCells(t(1));
  assert.ok(rows.length>=5);
  for(const row of rows)assert.equal(row.reduce((n,c)=>n+c.span,0),i===2?4:13);
  assert.equal(t(1).answer,i?'1, 3':'2, 4');
  assert.ok(t(2.1).layout&&drawing(t(2.1)));
  assert.match(t(2.1).answer,[/Африка, 4/,/Тундра, 1/,/Южная Америка, 2/][i]);
  if(i===2){
   assert.match(t(2.2).answer,/Гуанако, ягуар/i);
   assert.doesNotMatch(t(2.2).prompt+t(2.3).prompt,/Южн\S* Америк|лама/i);
   assert.match(t(5).prompt,/2\) Глаза помогают видеть/);
  }
  assert.match(drawing(t(4)),i?/локоть/:/колено/);
  const signs=drawing(t(6.1));
  for(const letter of 'АБВ')assert.ok(signs.includes('>'+letter+'</text>'));
  for(const id of [2.2,2.3,6.2,7.2,8.2,9.2,10.2])
   assert.ok(contextHTML(v,t(id),[]).includes(questionHTML(t(Math.floor(id)+0.1))));
  const {reading,tasks}=rus.variants[i];
  assert.equal((reading.match(/\(\d+\)/g)||[]).length,14);
  const parts=reading.split(/\(\d+\) /);
  assert.ok(parts[12].includes(['пакетики','входа','лопатки'][i]));
  assert.ok(parts[11].toLowerCase().includes(tasks[13].answer.split('.')[0].toLowerCase()));
  assert.ok(parts[3].includes(tasks[12].answer.replace('.','')));
  assert.equal(tasks[0].adult.split('\n').slice(1).join(' ').split(/\s+/).length,[76,74,68][i]);
  assert.ok(tasks[0].answer.includes(['76 слов','74 слова','68 слов'][i]+' без заголовка'));
  assert.equal(tasks[0].criteria,rus.variants[0].tasks[0].criteria);
  assert.doesNotMatch(tasks[0].criteria,/Дополнительные условия ниже/);
  const sentences=tasks[0].adult.split('\n').slice(1).join(' ').split('. ');
  for(const j of [1,2])assert.ok(tasks[j].answer.startsWith(sentences[2*j+3]+'.'));
  assert.match(tasks[11].answer,[/пакет-ик-и/,/в-ход-а/,/лопат-к-и/][i]);
  assert.equal(check(tasks[5],['берёзка','книжка','сладкая'][i]),1);
 }
});

test('Пересчёт по координатам рисунков, строкам таблиц и ключам',()=>{
 for(const [i,{tasks}] of math.variants.entries()){
  const expressions=[
  [
    "57 + 28 − 46",
    "90 − (24 + 18) : 6",
    "24 192 : 8 + 137 · 6"
  ],
  [
    "82 − 47 + 26",
    "63 + (56 − 20) : 9",
    "385 · 7 − 1980 : 9"
  ],
  [
    "76 − 39 + 18",
    "84 − (35 + 7) : 7",
    "16 240 : 8 + 245 · 3"
  ]
];
  assert.deepEqual([0,1,6].map(n=>tasks[n].prompt.split('\n')[1]),expressions[i]);
  const {vertices:p}=tasks[4].layout;
  let perimeter=0,area=0;
  p.forEach(([x,y],k)=>{
   const [u,v]=p[(k+1)%p.length];
   perimeter+=Math.hypot(u-x,v-y);area+=x*v-u*y;
  });
  assert.equal(tasks[4].answer,'1) '+perimeter+' см. 2) '+Math.abs(area)/2+' см².');
  const sums=tableRows(tasks[5]).slice(1).map(([name,...cells])=>[name,cells.reduce((n,x)=>n+Number(x),0)]);
  assert.deepEqual(sums.map(row=>row[1]),[[27,27,20,24],[43,29,32,38],[27,24,21]][i]);
  assert.deepEqual([perimeter,Math.abs(area)/2],[[22,26],[28,29],[22,28]][i]);
  assert.ok(tasks[5].answer.includes(String(sums[i===1?0:1][1])));
  assert.ok(tasks[5].answer.includes(sums.sort((a,b)=>a[1]-b[1])[0][0]));
  const mirror=tasks[9],{w,h,vertices,dots}=mirror.layout;
  const key=drawing(mirror,true);
  assert.equal((drawing(mirror).match(/<polyline/g)||[]).length,1);
  assert.equal((key.match(/<polyline/g)||[]).length,2);
  assert.equal((key.match(/<circle/g)||[]).length,dots.length*2);
  assert.deepEqual([...vertices,...dots],[
   [[1,2],[2,4],[4,3],[4,6],[2,1],[3,5]],
   [[2,1],[2,3],[4,5],[5,3],[1,4],[3,2],[4,6]],
   [[1,1],[3,2],[2,4],[4,5],[1,5],[4,1]]
  ][i]);
  for(const [x,y] of [...vertices,...dots]){
   assert.ok(x>0&&x<w/2&&y>0&&y<h);
   assert.ok(mirror.answer.includes('('+(w-x)+'; '+y+')'));
   const X=(w-x+1)*20,Y=(h-y+1)*20;
   assert.ok(key.includes(X+','+Y)||key.includes('cx="'+X+'" cy="'+Y+'"'));
  }
  for(const n of [3,8,9,11])assert.match(tasks[n-1].prompt,/Запиши решение и ответ/);
  assert.match(tasks[2].prompt,/стоит .+ рублей, а .+ – \d+ рублей\./);
  assert.doesNotMatch(tasks[2].prompt,/с ценой/);
  assert.ok(tasks[2].prompt.endsWith('Запиши решение и ответ.'));
 }
});

// Прямоугольники независимых элементов. Внутри рисунков проверяем подписи,
// а рамки таблицы считаем границами ячеек, не препятствиями для текста.
function verifySheet(svg){
 assert.doesNotMatch(svg,/NaN|undefined|Infinity/);
 const boxes=[],cells=[];
 let offset=0,end=0,previous=0;
 const add=(x,y,w,h,label)=>{
  const box={x,y:y+offset,r:x+w,b:y+offset+h,label};
  assert.ok(x>=10&&box.r<=200&&box.y>=9&&box.b<=293,label);
  if(end)assert.ok(y>=-0.01&&box.b<=end+.01,label);
  for(const a of boxes){
   const overlaps=Math.min(a.r,box.r)>Math.max(a.x,box.x)+.01&&
     Math.min(a.b,box.b)>Math.max(a.y,box.y)+.01;
   assert.ok(!overlaps,a.label+' / '+label);
  }
  boxes.push(box);
 };
 for(const [s] of svg.matchAll(/<g data-task[^>]+>|<\/g>|<svg x="[^]*?<\/svg>|<text [^>]+>[^<]*<\/text>|<rect x="[^>]+>|<path class="rule"[^>]+>/g)){
  const num=k=>Number(s.match(new RegExp(k+'="([\\d.]+)"'))[1]);
  if(s.startsWith('<g ')){
   offset=Number(s.match(/translate\(0 ([\d.]+)/)[1]);
   end=offset+num('data-height');
   assert.ok(offset>=previous-.01&&end<=285.01);
   previous=end;
  }else if(s==='</g>'){offset=end=0;}
  else if(s.startsWith('<svg')){
   add(num('x'),num('y'),num('width'),num('height'),'рисунок');
   const [,w,h]=s.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
   for(const [,x,y,size,label] of s.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="([\d.]+)"[^>]*>([^<]+)</g)){
    const half=shirina(label,+size)/2;
    assert.ok(x-half>0&&Number(x)+half<w&&y-size>0&&Number(y)+size*.25<h,label);
    assert.ok(size*num('width')/w>=4.4,label);
   }
  }else if(s.startsWith('<rect')){
   cells.push([num('x'),num('y')+offset,num('width'),num('height')]);
  }else if(s.startsWith('<path')){
   const [,x,y,r]=s.match(/M([\d.]+) ([\d.]+) H([\d.]+)/).map(Number);
   add(x,y-.18,r-x,.36,'линия');
  }else{
   const cls=s.match(/class="([^"]*)"/)[1],size=num('font-size'),y=num('y');
   const str=s.split('>')[1].split('<')[0],w=shirina(str,size,cls.includes('b'));
   const x=num('x')-(cls.includes('l')?0:w/2);
   add(x,y-size,w,size*1.25,str);
   const cell=cells.find(([l,t,a,b])=>x+w/2>=l&&x+w/2<=l+a&&y+offset>=t&&y+offset<t+b);
   if(cell){
    const [l,t,a,b]=cell;
    assert.ok(x>=l+.5&&x+w<=l+a-.5&&y+offset-size>=t&&y+offset+size*.25<=t+b,str);
   }
  }
 }
 assert.ok(Math.max(...boxes.filter(a=>a.label!=='книжкой.рф').map(a=>a.b))>=272,JSON.stringify(boxes.slice(-4)));
}

test('Пять страниц, 141 задание, 30 наборов А4, границы и пересечения',()=>{
 let count=0,sets=0;
 assert.deepEqual(subjects.map(d=>d.scale),[[4,8,13,18],[12,22,31,36],[13,18,24,28],[9,14,21,25]]);
 const points=[[1,1,2,1,2,2,1,2,2,2,2],[7,3,4,2,1,1,2,3,2,1,1,2,1,3,3],
               [2,1,2,2,1,2,2,1,2,2,1,1,3,1,1,1,3],[5,5,5,10]];
 for(const [i,d] of subjects.entries())for(const v of d.variants)
  assert.deepEqual(v.tasks.map(t=>t.points),points[i]);
 for(const id of [OVERVIEW,...Object.keys(PAGES)]){
  const html=readFileSync(new URL('../site/shablony/'+id+'/index.html',import.meta.url),'utf8');
  const {LISTY}=bundle(id);
  for(const [k,q] of LISTY.entries()){
   const pages=q.listy();sets++;
   pages.forEach(verifySheet);
   const v=PAGES[id]?.variants[Math.floor(k/2)];
   assert.ok(html.includes(q.id+'.pdf'));
   if(!v)continue;
   const key=k%2===1;
   const raw=pages.join('');
   const clean=s=>s.replace(/<[^>]*>|\s+/g,'');
   assert.deepEqual([...raw.matchAll(/data-task="([^"]+)"/g)].map(m=>m[1]),v.tasks.map(t=>t.id));
   for(const page of pages)for(const [,n] of page.matchAll(/data-task="(\d+)\.[23]"/g))
    assert.ok(page.includes('data-task="'+n+'.1"'));
   if(!key&&v.reading)assert.ok(clean(raw).includes(clean(v.reading)));
   for(const t of v.tasks){
    if(!key)count++;
    const body=raw.split('data-task="'+t.id+'"')[1].split('data-task=')[0];
    assert.ok(html.includes(questionHTML(t))&&html.includes(solutionHTML(t)));
    if(t.adult)assert.ok(html.includes(adultHTML(t)));
    if(t.sequence)assert.ok(clean(questionHTML(t)).includes(clean(esc(t.prompt))));
    for(const s of key?[t.answer,t.criteria,t.adult]:[t.prompt,t.legend,...(t.fields||[]),...tableRows(t).flat()]){
     if(s)assert.ok(clean(body).includes(clean(esc(s))),q.n+' '+t.id+' '+s);
    }
    if(t.adult)assert.equal(raw.includes(esc(t.adult).split('\n')[0].slice(0,18)),key);
    if(t.layout&&(!key||t.id==='10'))assert.ok(body.includes('<svg '),q.n+' '+t.id);
   }
  }
 }
 assert.equal(count,141);
 assert.equal(sets,30);
});
