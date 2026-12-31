import test from 'node:test';
import assert from 'node:assert/strict';
import {META,STRUCTURE,TASKS,TIMELINES,REGIONS,MONUMENTS} from '../site/js/engine/vprist5-dannye.js';
import {proveritOtvet,gotovyyVariant,sobratVariant,summaBallov,ocenkaPoBallam,schetaLet,svgZadaniya,svgTimeline,timelineX,timelinePick,projectMap,unprojectMap,mapFrame,COASTS,MAP_TOLERANCE,autoPart,podgotovkaPoTemam} from '../site/js/engine/vprist5.js';
const group=n=>TASKS.filter(t=>+t.type===n);
test('9 номеров, 72 задания, 18 баллов, структура и шкала ВПР 2027',()=>{
 assert.equal(META.year,2027);assert.equal(META.minutes,45);assert.equal(META.maxPoints,18);assert.deepEqual(STRUCTURE.map(r=>+r[2]),[2,1,2,2,1,2,3,2,3]);
 assert.equal(TASKS.length,72);assert.equal(new Set(TASKS.map(t=>t.id)).size,72);
 for(let n=1;n<=9;n++){assert.equal(group(n).length,8);for(const t of group(n)){assert.ok(t.prompt&&t.answer&&t.displayAnswer&&t.hint&&t.steps.length&&t.fakt,t.id);if(t.options)assert.equal(new Set(t.options).size,t.options.length);if(!t.auto||t.points===2)assert.ok(t.criteria,t.id);}}
 for(let i=0;i<=18;i++)assert.equal(ocenkaPoBallam(i),i<=4?2:i<=9?3:i<=13?4:5);
 assert.ok(!JSON.stringify(TASKS).includes('—'));
});
test('счёт лет по порядковой шкале без нулевого года',()=>{
 const cases=[[776,'bce',2024,'ce',2799],[44,'bce',476,'ce',519],[753,'bce',509,'bce',244],[1,'bce',1,'ce',1],[1,'ce',1,'bce',1],[2,'bce',2,'ce',3],[100,'ce',400,'ce',300],[490,'bce',480,'bce',10],[10,'ce',10,'ce',0]];
 for(const [a,e,b,f,w] of cases){assert.equal(schetaLet(a,e,b,f).diff,w);assert.equal(schetaLet(b,f,a,e).diff,w);}
 assert.ok(schetaLet(0,'bce',1,'ce').error);assert.ok(schetaLet(2,'nonsense',1,'ce').error);assert.ok(!svgTimeline(-776,2024).includes('0 г. н. э.'));
});
test('ленты: независимый обход последовательных лет, ввод, касание и частичные баллы',()=>{
 const expected=['2 8','3 6','8 2','4 8','6 3','5 9','7 2','9 4'];
 for(let i=0;i<8;i++){const d=TIMELINES[i],t=group(1)[i];let y=d.start,seq=[y];for(let j=1;j<d.count;j++){for(let k=0;k<d.step;k++)y=y===-1?1:y+1;seq.push(y);}
 assert.ok(seq.every(v=>v!==0));assert.equal(t.answer,expected[i]);assert.deepEqual(t.data.years,d.indices.map(k=>seq[k-1]));
 for(let j=1;j<=d.count;j++)assert.equal(timelinePick(t,timelineX(d,j)),j,t.id);
 const [a,b]=expected[i].split(' ');assert.equal(proveritOtvet(t,[a,b]).bally,2);assert.equal(proveritOtvet(t,[a,'']).bally,1);assert.equal(proveritOtvet(t,['',b]).bally,1);assert.equal(proveritOtvet(t,[b,a]).bally,0);
 assert.ok(d.indices.every(k=>!d.labels.includes(k)));
 const blank=svgZadaniya(t),key=svgZadaniya(t,{answers:true});assert.ok(!blank.includes('>А</text>'));assert.ok(key.includes('>А</text>')&&key.includes('>Б</text>'));
 }
});
test('ключи атрибуции карты, изображений и текстов',()=>{
 const keys={2:['Древний Египет','Вавилон','Персидская держава','Цинь Шихуанди','Афины','Римская империя','Инд','Финикия'],4:['241','234','413','142','431','214','342','134'],5:['В','А','Г','Б','А','В','Б','Г']};
 for(const [n,arr] of Object.entries(keys))group(n).forEach((t,i)=>{assert.equal(t.answer,arr[i],t.id);assert.equal(proveritOtvet(t,arr[i]).bally,t.points);assert.equal(proveritOtvet(t,'неверно').bally,0);assert.equal(proveritOtvet(t,'').bally,0);});
 group(4).forEach(t=>{const a=t.answer;assert.equal(proveritOtvet(t,a.slice(1)).bally,1);assert.equal(proveritOtvet(t,'9'+a.slice(1)).bally,1);assert.equal(proveritOtvet(t,a+'9').bally,1);assert.equal(proveritOtvet(t,'99'+a[2]).bally,0);t.data.keys.forEach((k,i)=>assert.equal(t.options[Number(a[i])-1],MONUMENTS[k][1],t.id));});
 for(const t of group(5))assert.ok(t.prompt.startsWith('Текст составлен для тренировки.'));
});
test('контурная карта: координаты, проекция, обратное преобразование, допуск, непересечение целей',()=>{
 const cities=[['Мемфис','Фивы'],['Вавилон','Ниневия'],['Афины','Спарта'],['Рим','Карфаген'],['Тир','Карфаген'],['Сузы','Персеполь'],['Хараппа','Мохенджо-Даро'],['Сяньян','Лоян']];
 for(const p of Object.values(COASTS))assert.ok(p.length>=40);
 for(const t of [...group(2),...group(3)]){const f=mapFrame(t.data.region);const m=t.data.targets||t.data.markers;const points=m.map(([_,lon,lat])=>{
   const [x,y]=projectMap(t.data.region,lon,lat);assert.equal(x,f.left+(lon-f.lon0)*f.scale);assert.equal(y,f.top+(f.lat1-lat)*f.scale);
   assert.ok(x>=f.left&&x<=f.left+f.width&&y>=f.top&&y<=f.top+f.height,t.id);
   const [a,b]=unprojectMap(t.data.region,x,y);assert.ok(Math.abs(a-lon)<1e-8&&Math.abs(b-lat)<1e-8,t.id);return [lon,lat];});
 if(t.type==='2'){assert.ok(svgZadaniya(t).includes(`cx="${projectMap(t.data.region,...points[0])[0]}"`));continue;}
 const i=Number(t.id.split('-')[1])-1;assert.deepEqual(m.map(a=>a[0]),cities[i]);assert.equal(proveritOtvet(t,points).bally,2);
 assert.equal(proveritOtvet(t,[points[0],null]).bally,1);assert.equal(proveritOtvet(t,[points[1],points[0]]).bally,0);
 const [x,y]=projectMap(t.data.region,...points[0]),[a,b]=projectMap(t.data.region,...points[1]);assert.ok(Math.hypot(x-a,y-b)>2*MAP_TOLERANCE);
 const inside=unprojectMap(t.data.region,x+MAP_TOLERANCE-0.1,y),outside=unprojectMap(t.data.region,x+MAP_TOLERANCE+0.1,y);assert.equal(proveritOtvet(t,[inside,points[1]]).bally,2);assert.equal(proveritOtvet(t,[outside,points[1]]).bally,1);
 assert.ok(!svgZadaniya(t).includes('>А</text>'));assert.ok(svgZadaniya(t,{answers:true}).includes('>А</text>'));
 }
});
test('6–9: смысловые опоры для развёрнутых ответов, альтернативы и причинные связи',()=>{
 const anchors6=['Ячмень и пшеницу','глиняных табличках','Кедровая древесина','Наместники','Желания','Меры длины и веса','Обсуждали законы','Консулов'];
 group(6).forEach((t,i)=>{assert.ok(t.displayAnswer.includes(anchors6[i]));assert.ok(t.prompt.startsWith('Текст составлен для тренировки.'));assert.ok(t.criteria.includes('1 балл'));assert.equal(proveritOtvet(t,t.answer).bally,0);});
 const terms=[['фараон','варна','полис'],['клинопись','сатрап','народный трибун'],['пурпурная краска','конфуцианство','консул'],['сатрап','мумия','агора'],['варна','зиккурат','полис'],['конфуцианство','фараон','народный трибун'],['полис','пурпурная краска','сатрап'],['народный трибун','клинопись','варна']];
 group(7).forEach((t,i)=>{assert.deepEqual(t.data.items.map(r=>r.term),terms[i]);for(let j=0;j<3;j++){const v=t.data.items[j];assert.equal(t.options[v.number-1],v.term);assert.equal(autoPart(t,{choice:String(j),term:String(v.number)}),1);assert.equal(autoPart(t,{choice:String(j),term:'9'}),0);}assert.equal(autoPart(t,{choice:'',term:''}),0);});
 const choices=['3','1','4','2','1','3','2','4'];group(8).forEach((t,i)=>{assert.equal(t.answer,choices[i]);assert.equal(autoPart(t,{term:choices[i]}),1);assert.equal(autoPart(t,{term:'9'}),0);assert.ok(t.data.explanation);});
 const mem=['Волгоград','Ленинград','Москва','Мурманск','Тула','Новороссийск','24 июня 1945 года','Смоленск'];group(9).forEach((t,i)=>{assert.ok(t.displayAnswer.includes(mem[i]));assert.ok(t.source.startsWith('https://'));assert.ok(t.criteria);assert.equal(proveritOtvet(t,t.answer).bally,0);});
});
test('8 готовых и 300 новых вариантов, без повторов',()=>{
 let ids=[];for(let i=0;i<8;i++){const v=gotovyyVariant(i);assert.equal(v.length,9);assert.equal(summaBallov(v),18);ids.push(...v.map(t=>t.id));}assert.equal(new Set(ids).size,72);
 for(let i=1;i<=300;i++){const v=sobratVariant(i);assert.equal(v.length,9);assert.equal(summaBallov(v),18);assert.equal(new Set(v.map(t=>t.type)).size,9);}
 for(let n=1;n<=9;n++){const c={};for(const t of group(n))c[t.answer]=(c[t.answer]||0)+1;assert.ok(Object.values(c).every(v=>v<=3),String(n));}
});
test('все рисунки содержат только поддерживаемые теги и нейтральные подписи',()=>{
 for(const t of TASKS.filter(t=>t.svgType)){const s=svgZadaniya(t);assert.match(s,/<svg[^>]+viewBox="0 0 /);assert.ok(s.includes('aria-label="Рисунок к заданию"'));assert.ok(!/NaN|undefined/.test(s));for(const m of s.matchAll(/<([a-z]+)\b/g))assert.ok(['svg','rect','line','polyline','polygon','circle','path','text'].includes(m[1]),t.id);}
});
test('план подготовки и цели',()=>{const p=podgotovkaPoTemam(['1','7'],'2027-04-20',5,new Date(2027,3,10));assert.equal(p.daysLeft,10);assert.equal(p.needPoints,14);assert.equal(p.potentialGain,5);});
