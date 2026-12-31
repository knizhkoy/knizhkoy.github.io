import test from 'node:test';
import assert from 'node:assert/strict';
import {BANK,TASKS,POINTS,MAKS,MINUTY,CH1MAX,NOM_TIP,OLD_SCALE,MAPS,ART,CULT,WORLD,CONTEXTS,DATES,GOALS,orientir,gotovyyVariant,sobratVariant,proverit,zamechanie,manual,sharedKey,mapSvg,artSvg,diagramSvg,planPodgotovki,listPlana,uslovieHtml} from '../site/js/engine/ogeist.js';
import {shirina} from '../site/js/engine/shirina.js';
import {ALL_PARTS,NABORY} from '../scripts/lib/ogeist-nabor.mjs';
const teksty=[...TASKS.map(t=>[t.id,[t.title,t.prompt,t.answer,t.hint,t.fakt,t.source,...t.steps,...(t.options||[]),...(t.labels||[]),...(t.criteria||[]),...(t.elements||[])].join('\n')]),
 ...Object.entries({MAPS,ART,CULT,WORLD,CONTEXTS,DATES}).map(([k,v])=>[k,JSON.stringify(v)])];
test('Модель 2027: 23 задания, 35 баллов, 180 минут, полный банк',()=>{
 assert.deepEqual(POINTS.slice(1),[2,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,2,2,3,2,3]);
 assert.equal(POINTS.slice(1,18).reduce((a,b)=>a+b),CH1MAX);assert.equal(CH1MAX,21);assert.equal(POINTS.reduce((a,b)=>a+b),MAKS);assert.equal(MAKS,35);assert.equal(MINUTY,180);assert.equal(NOM_TIP.length,24);
 assert.equal(TASKS.length,286);assert.equal(new Set(TASKS.map(t=>t.id)).size,286);
 const vid={1:'match',2:'seq',3:'word',4:'multi',5:'choice',6:'pairs',7:'match',8:'word',9:'word',10:'map',11:'choice',12:'word',13:'multi',14:'culture',15:'world',16:'world',17:'world'};
 for(let n=1;n<=23;n++){assert.equal(BANK[n].length,n<=17?14:8);for(const t of BANK[n]){
  assert.ok(t.fakt&&t.source&&t.hint&&t.prompt&&t.steps.length,t.id);assert.equal(t.n,n);assert.equal(t.maxPoints,POINTS[n]);assert.equal(t.part,n<=17?1:2);
  if(n<=17)assert.equal(t.kind,vid[n],t.id);
  if(n>17){assert.ok(t.criteria.length>=3&&t.elements.length>=2,t.id);assert.ok(t.criteria[0].startsWith(POINTS[n]+' '),t.id);}
 }}
});
test('Нет повторов: условия разные, внутри варианта общие блоки одни и те же',()=>{
 for(let n=1;n<=23;n++){const s=BANK[n].map(t=>[t.prompt,(t.options||[]).join(),t.mapId||t.cultureId||t.worldId||t.contextId||'',JSON.stringify(t.diagram||t.table||t.imageId||'')].join('|'));assert.equal(new Set(s).size,s.length,'№ '+n);}
 const ids=new Set();for(let i=0;i<8;i++)for(const t of gotovyyVariant(i).tasks){assert.ok(!ids.has(t.id));ids.add(t.id);}
 assert.equal(ids.size,8*23);
 for(let i=0;i<300;i++){const a=sobratVariant(i).tasks;assert.equal(a.length,23);assert.equal(new Set(a.map(t=>t.id)).size,23);assert.equal(a.reduce((s,t)=>s+t.maxPoints,0),35);for(const nums of [[8,9,10],[13,14],[15,16,17],[18,19,20]])assert.equal(new Set(nums.map(n=>sharedKey(a[n-1]))).size,1);}
});
test('Даты и порядок независимо по справочнику событий',()=>{
 const e=new Map(DATES.map(([y,s])=>[s,y]));
 for(const t of BANK[1]){const a=t.options.map(s=>String(t.labels.indexOf(e.get(s)+' г.')+1)).join('');assert.equal(a,t.answer,t.id);assert.equal(new Set(t.labels).size,t.labels.length);}
 for(const t of BANK[2]){const y=t.options.map(s=>e.get(s));assert.equal(new Set(y).size,y.length,t.id);const a=t.options.map((s,i)=>[e.get(s),i+1]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]).join('');assert.equal(a,t.answer,t.id);}
 for(const [s,y] of [['Крещение Руси при Владимире Святославиче',988],['Восстание декабристов на Сенатской площади',1825]])assert.equal(e.get(s),y);
});
test('Таблицы № 7: ответы пересчитаны по числам',()=>{
 const okr=x=>Math.round(x*10)/10;
 for(const t of BANK[7]){
  const h=t.table[0],r=t.table.slice(1),st=n=>r.find(x=>x[0]===n),L=t.labels;
  assert.equal(L.length,5);assert.equal(new Set(L).size,5);assert.ok(t.tableTitle,t.id);assert.equal(t.check.length,3);
  const naibolshee=(f,z=1)=>{const a=[...r].sort((x,y)=>z*(f(y)-f(x)));assert.notEqual(f(a[0]),f(a[1]),t.id);return a[0][0];};
  const shagi=(c,z)=>{const d=r.slice(1).map((x,i)=>[x[c]-r[i][c],r[i][0].replace(' г.','')+'–'+x[0].replace(' г.',' гг.')]).sort((x,y)=>z*(y[0]-x[0]));assert.notEqual(okr(d[0][0]),okr(d[1][0]));return d[0][1];};
  const raz=k=>({raz:k});
  const ozh=t.check.map(c=>{switch(c.op){
   case 'first':return r.find(x=>x[c.col]>c.over)[0];
   case 'max':return naibolshee(x=>x[c.col]);
   case 'min':return naibolshee(x=>x[c.col],-1);
   case 'maxstep':return shagi(c.col,1);
   case 'minstep':return shagi(c.col,-1);
   case 'maxtimes':return naibolshee(x=>x[c.to]/x[c.from]);
   case 'maxplus':return naibolshee(x=>x[c.to]-x[c.from]);
   case 'plus':return String(okr(st(c.to)[c.col]-st(c.from)[c.col])).replace('.',',')+c.unit;
   case 'acrossplus':return String(okr(Math.abs(st(c.row)[c.to]-st(c.row)[c.from]))).replace('.',',')+c.unit;
   case 'cell':return String(st(c.row)[c.col]).replace('.',',')+c.unit;
   case 'count':return ['ноль','один','два','три','четыре'][r.filter(x=>x[c.col]>c.over).length];
   case 'mincell':{let m=[Infinity];for(const x of r)for(let i=1;i<x.length;i++)if(x[i]<m[0])m=[x[i],x[0]+'|'+h[i]];return c.names[m[1]];}
   case 'times':return raz(st(c.to)[c.col]/st(c.from)[c.col]);
   case 'across':return raz(Math.max(st(c.row)[c.to]/st(c.row)[c.from],st(c.row)[c.from]/st(c.row)[c.to]));
   default:throw Error(c.op);
  }});
  ozh.forEach((o,i)=>{const got=L[+t.answer[i]-1];if(o.raz){const k=parseInt(got,10);assert.ok(/ раз/.test(got),t.id);assert.equal(t.check[i].round?Math.round(o.raz):Math.floor(o.raz),k,t.id);}
   else assert.equal(o.toLowerCase(),got.toLowerCase(),t.id+' '+i);});
 }
});
test('Карты, памятники, перечни: проверка по данным блоков',()=>{
 const cent={'девятый':9,'десятый':10,'одиннадцатый':11,'тринадцатый':13,'четырнадцатый':14,'пятнадцатый':15,'шестнадцатый':16,'семнадцатый':17,'восемнадцатый':18,'девятнадцатый':19};
 for(const t of BANK[8]){assert.ok(cent[t.answer]&&MAPS[t.mapId]);const g=t.steps[0].match(/\d{3,4}/g).map(y=>Math.ceil(y/100));assert.ok(g.includes(cent[t.answer]),t.id);}
 for(const t of BANK[10]){const point=MAPS[t.mapId].points.find(x=>x[0]===t.city);assert.equal(point[3],t.answer,t.id);assert.ok(!t.prompt.includes(t.city),t.id);}
 for(const t of BANK[13]){const ref=CULT[t.cultureId];assert.equal(ref.filter(x=>x.cent===t.century).length,2);assert.equal(ref.map((x,i)=>x.cent===t.century?i+1:'').join(''),t.answer,t.id);}
 for(const t of BANK[14])assert.equal(String(CULT[t.cultureId].findIndex(r=>r.key===t.target)+1),t.answer,t.id);
 for(const n of [15,16,17])for(const t of BANK[n])assert.equal(String(WORLD[t.worldId].indexOf(t.target)+1),t.answer,t.id);
 for(const id of Object.keys(WORLD))assert.equal(new Set([15,16,17].map(n=>BANK[n].find(t=>t.worldId===id).answer)).size,3,id);
 for(const n of [4,5,11])for(const t of BANK[n]){assert.equal(t.options.map((s,i)=>t.correctOptions.includes(s)?i+1:'').join(''),t.answer,t.id);assert.equal(new Set(t.options).size,t.options.length);}
 for(const t of BANK[6]){const a=t.pairs.flat().join('');assert.equal(a,t.answer);assert.equal(new Set(a).size,4);assert.equal(proverit(t,t.pairs.slice().reverse().flat().join('')),1);}
 for(const n of [18,19,20])for(const t of BANK[n])assert.ok(CONTEXTS[t.contextId].text.length>400);
});
test('Места верных ответов разные, верный не выделяется длиной',()=>{
 for(const n of [5,10,11,14,15,16,17]){const k={};for(const t of BANK[n])k[t.answer]=(k[t.answer]||0)+1;assert.ok(Object.keys(k).length>=4,'№ '+n);assert.ok(Math.max(...Object.values(k))<=5,'№ '+n+' '+JSON.stringify(k));}
 for(const n of [5,11]){const d=BANK[n].filter(t=>{const v=t.correctOptions[0].length;return t.options.every(o=>o===t.correctOptions[0]||o.length<v);}).length;assert.ok(d<=6,'№ '+n+': самый длинный верен в '+d);}
});
test('Вычитка терминов, схем и имён к картам',()=>{
 assert.deepEqual(new Set(BANK[3].map(t=>t.answer)),new Set(['полюдье','погосты','вече','ярлык','местничество','поместье','приказы','мануфактура','рекрутская','коллегии','секуляризация','аракчеевщина','земства','отруб']));
 assert.deepEqual(new Set(BANK[12].map(t=>t.answer)),new Set(['Владимир','Алексей Михайлович','Василий Третий','Иван Четвёртый','вотчина','Речь Посполитая','Синод','1785','1810','Николай Первый','Кутузов','1864','1870','1906']));
 assert.deepEqual(new Set(BANK[9].map(t=>t.answer)),new Set(['Олег','Владимир','Ярослав Мудрый','Александр Невский','Дмитрий Донской','Иван Третий','Иван Четвёртый','Пожарский','Ермак','Пётр Первый','Кючук-Кайнарджийский','Кутузов','Парижский','Александр Третий']));
});
test('№ 21: обе ошибки есть в тексте, баллы – как в критериях 2027 года',()=>{
 for(const t of BANK[21]){
  assert.equal(t.elements.length,2);
  for(const e of t.elements){const q=/^Ошибка: «(.*)»\. Верно: /.exec(e);assert.ok(q,t.id);for(const ch of q[1].split(' … '))assert.ok(t.prompt.includes(ch),t.id+': '+ch);}
  assert.deepEqual(t.criteria.map(c=>c[0]),['3','2','1','0']);assert.match(t.criteria[2],/только два ошибочных положения/);
 }
});
test('Проверка всех ответов и частичные баллы',()=>{
 for(const t of TASKS.filter(t=>t.part===1)){
  assert.equal(proverit(t,t.answer),t.maxPoints,t.id);assert.equal(proverit(t,''),0);
  if(t.kind==='word'){assert.equal(proverit(t,t.answer.toUpperCase().replace(/Ё/g,'Е')),1);for(const a of t.aliases||[])assert.equal(proverit(t,a),1);}
  if(t.kind==='match'){const a=(+t.answer[0]%t.labels.length+1)+t.answer.slice(1);assert.equal(proverit(t,a),1);assert.equal(proverit(t,t.answer+'1'),0);assert.equal(proverit(t,t.answer.slice(1)),0);}
  if(t.kind==='multi'){assert.equal(proverit(t,[...t.answer].reverse().join('')),2);assert.equal(proverit(t,t.answer+'1'),1);assert.equal(proverit(t,t.answer.slice(1)),1);assert.equal(proverit(t,t.answer+'11'),0);}
 }
 for(const t of TASKS.filter(t=>t.part===2)){assert.equal(manual(t,t.maxPoints),t.maxPoints);assert.equal(manual(t,t.maxPoints+1),null);assert.equal(manual(t,''),null);}
});
test('Век и номер государя – только буквами, с подсказкой',()=>{
 for(const t of [...BANK[8],...BANK[9]])for(const a of [t.answer,...(t.aliases||[])])assert.ok(!/\d|[IVX]/.test(a),t.id+' '+a);
 const petr=BANK[9].find(t=>t.answer==='Пётр Первый');
 for(const a of ['Пётр I','Петр 1']){assert.equal(proverit(petr,a),0);assert.match(zamechanie(petr,a),/словом/);}
 assert.equal(zamechanie(petr,'петр первый'),'');assert.match(zamechanie(BANK[8][0],'18'),/словом/);
});
test('Карты и рисунки: точки внутри рамки, без подсказок и пустых мест',()=>{
 for(const m of Object.values(MAPS)){
  assert.equal(new Set(m.points.map(p=>p[3])).size,m.points.length);
  const [x0,x1,y0,y1]=m.box;for(const p of m.points)assert.ok(p[1]>x0&&p[1]<x1&&p[2]>y0&&p[2]<y1,p[0]);
  assert.ok(m.points.some(p=>p[0]===m.ref));const s=mapSvg(m);assert.ok(s.startsWith('<svg')&&!/NaN|undefined/.test(s));
  for(const p of m.points)if(p[0]!==m.ref)assert.ok(!s.includes('>'+p[0]+'<'),m.title+': подписан '+p[0]);
 }
 for(const k of Object.keys(ART)){const s=artSvg(k);assert.ok(s.length>300,k);assert.ok(ART[k].note,k);assert.ok(!s.includes(ART[k].name));assert.ok(!/NaN|undefined|<ellipse|<image/.test(s));}
 for(const t of BANK[12]){const s=diagramSvg(t.diagram);assert.ok(s.includes('>?</text>'));assert.ok(!s.toLowerCase().includes(t.answer.toLowerCase()),t.id);}
 for(const t of TASKS)assert.ok(uslovieHtml(t).length>40&&!/undefined|NaN/.test(uslovieHtml(t)));
});
test('Язык: обращение на «вы», без ссылок и длинного тире',()=>{
 const TY=/(?<![А-Яа-яё])(ты|тебе|тебя|тво[йяеёи]|Установи|Расположи|Запиши|Вспомни|Сравни|Сопоставь|Найди|Назови|Укажи|Прочитай|Посмотри|Рассмотри|Определи|Подумай|Проверь|Различай|Ищи)(?![а-яё])/;
 for(const [id,s] of teksty){assert.ok(!TY.test(s),id+': '+TY.exec(s)?.[0]);assert.ok(!/https?:|www\.|\u2014|undefined| {2}/.test(s),id);assert.ok(!/\.\.(?!\.)/.test(s.replace(/…/g,'')),id);}
});
test('Шкала 2026 года отдельно, тренировочный ориентир и план',()=>{
 assert.deepEqual(OLD_SCALE,[10,20,29,37]);
 assert.deepEqual(GOALS,{3:11,4:20,5:29});assert.equal(orientir(0).mark,2);assert.equal(orientir(35).percent,100);assert.equal(orientir(29).mark,5);assert.equal(orientir(28).mark,4);assert.equal(orientir(36),null);assert.equal(orientir(''),null);
 const p=planPodgotovki(5,[],8);assert.equal(p.goalPoints,29);assert.equal(p.calendar.length,8);assert.ok(p.focus.reduce((s,t)=>s+t.gain,0)>=29);assert.equal(planPodgotovki(6,[],8).ok,false);
 for(const pg of listPlana(p))for(const c of pg)assert.ok(c.y<=282&&c.size>=4.6);
});
test('Листы А4: кегль от 4,8 (мелкое от 4,2), низ до 282 мм, поля, без полупустых',()=>{
 const L=NABORY.ogeist.LISTY;
 assert.deepEqual(L.map(l=>l.id.replace('oge-po-istorii-','')),['varianty','otvety','balli','pamyatka','plan']);
 let melko=0,vsego=0;
 ALL_PARTS.forEach((p,i)=>{let niz=0;for(const c of p){if(c.y===286)continue; // подвал сайта
  if(c.t!==undefined){const w=shirina(c.t,c.size,c.zhirno),x=c.sleva?c.x:c.x-w/2;assert.ok(c.size>=4.2,i+': '+c.t);assert.ok(c.y<=282,i+': низ '+c.t);assert.ok(x>=8&&x+w<=202,i+': поля '+c.t);vsego++;if(c.size<4.8)melko++;niz=Math.max(niz,c.y);assert.ok(!/undefined|NaN|\u2014/.test(c.t),c.t);}
  const m=typeof c.d==='string'&&/^M[\d.]+ ([\d.]+)/.exec(c.d);if(m){assert.ok(+m[1]<=282,i+': линия');niz=Math.max(niz,+m[1]);}
 }assert.ok(niz>150,'полупустой лист '+i+': '+niz);});
 assert.ok(melko/vsego<.25,'мелкого текста '+Math.round(melko/vsego*100)+' %');
 assert.equal(L.reduce((s,l)=>s+l.listy().length,0),ALL_PARTS.length);
 const zag=ALL_PARTS.slice(0,L[0].listy().length).flat().filter(c=>c.t).map(c=>c.t);for(let n=1;n<=23;n++)assert.equal(zag.filter(s=>s.startsWith('№ '+n+'. '+NOM_TIP[n].slice(0,8))).length,4,'№ '+n);
});
