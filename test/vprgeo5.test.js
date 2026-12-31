import test from 'node:test';
import assert from 'node:assert/strict';
import {META,STRUCTURE,TASKS,PLANS,TYPE_ORDER,VARIANTS} from '../site/js/engine/vprgeo5-dannye.js';
import {proveritOtvet,gotovyyVariant,sobratVariant,summaBallov,ocenkaPoBallam,svgZadaniya,project,COASTS,riverBankCalc,directionCalc,schitatRasstoyanie} from '../site/js/engine/vprgeo5.js';
const group=n=>TASKS.filter(t=>+t.type===n);
const expected={
 1:['Африка; Атлантический океан','Южная Америка; Индийский океан','Австралия; Тихий океан','Северная Америка; Северный Ледовитый океан','Евразия; Атлантический океан','Антарктида; Тихий океан','Индийский океан; Северная Америка','Атлантический океан; Австралия'],
 2:['Гималаи','Анды','Уральские горы','Амазонская низменность','Западно-Сибирская равнина','Кордильеры','Восточно-Европейская равнина','Великая Китайская равнина'],
 3:['3','1','4','2','1','3','2','4'],4:['241','234','413','142','431','214','342','134'],5:['13','24','12','43','21','32','24','34'],6:['241','325','452','314','153','531','214','532'],
 7:['левый','правый','левый','правый','левый','правый','левый','правый'],8:['юго-восток','север','северо-восток','юг','юго-запад','восток','северо-запад','север'],9:['250','400','100','225','1000','200','600','120'],
 10:['3','1','4','2','1','3','2','4'],11:['2','4','1','3','4','2','3','1'],
 12:['45° с. ш.; 75° з. д.','15° ю. ш.; 45° з. д.','15° с. ш.; 75° в. д.','45° ю. ш.; 135° в. д.','60° с. ш.; 90° в. д.','30° с. ш.; 105° з. д.','30° ю. ш.; 15° в. д.','15° с. ш.; 135° з. д.'],
 13:['3330','3885','1920','2880','4440','2125','6660','3850'],14:['2','4','1','3','2','3','1','4'],15:['4','2','1','3','2','4','3','1']
};
test('официальная структура 2027, 128 заданий, 18 баллов',()=>{
 assert.equal(META.year,2027);assert.equal(META.totalTasks,16);assert.equal(META.part1Count,9);assert.equal(META.maxPoints,18);
 assert.deepEqual(STRUCTURE.map(r=>+r[3]),[1,1,1,1,1,2,1,1,1,1,1,1,2,1,1,1]);assert.equal(TASKS.length,128);
 for(let n=1;n<=16;n++){assert.equal(group(n).length,8);for(const t of group(n)){assert.ok(t.prompt&&t.answer&&t.displayAnswer&&t.hint&&t.fakt&&t.steps.length,t.id);assert.equal(t.auto,![13,16].includes(n));if(!t.auto)assert.ok(t.criteria);if(t.options)assert.equal(t.options.length,new Set(t.options).size,t.id);}}
 assert.equal(new Set(TASKS.map(t=>t.id)).size,128);assert.ok(!JSON.stringify(TASKS).includes('—'));
});
test('ключ по всем условиям: верный, пустой и посторонний ввод',()=>{
 for(let n=1;n<=15;n++)group(n).forEach((t,i)=>{assert.equal(t.answer,expected[n][i],t.id);if(t.auto){assert.equal(proveritOtvet(t,expected[n][i]).bally,t.points,t.id);assert.equal(proveritOtvet(t,'ошибка').bally,0,t.id);assert.equal(proveritOtvet(t,'').bally,0,t.id);}else assert.equal(proveritOtvet(t,t.answer).bally,0);});
 const reasoning=['вращается вокруг оси','наклонена к плоскости','сейсмические волны','магмы на поверхность','обращается вокруг Солнца','граница света и тени','шарообразную форму','видимое положение Солнца'];
 group(16).forEach((t,i)=>{assert.ok(t.displayAnswer.includes(reasoning[i]),t.id);assert.equal(proveritOtvet(t,t.answer).bally,0);});
});
test('частичные баллы задания 6, порядок и лишние цифры; № 12 только целиком',()=>{
 for(const t of group(6)){const a=t.answer;assert.equal(proveritOtvet(t,a.split('').join(' ')).bally,2);assert.equal(proveritOtvet(t,'9'+a.slice(1)).bally,1);assert.equal(proveritOtvet(t,a.slice(1)).bally,1);assert.equal(proveritOtvet(t,a+'9').bally,1);assert.equal(proveritOtvet(t,'99'+a[2]).bally,0);}
 for(const t of group(5))assert.equal(proveritOtvet(t,[...t.answer].reverse().join(',')).bally,1);
 for(const t of group(12)){assert.equal(proveritOtvet(t,t.answer.split(';')[0]).bally,0);assert.equal(proveritOtvet(t,t.answer+' 99° в. д.').bally,0);}
 assert.equal(proveritOtvet(group(7)[0],'правый и левый').bally,0);
 assert.equal(proveritOtvet(group(9)[0],'250 км').bally,0);
});
test('план: стороны реки, направления, расстояния по масштабу и печатная геометрия',()=>{
 for(let i=0;i<8;i++){const p=PLANS[i],a=p.a,b=p.b,v=p.test,[r,s]=p.river;
  // Вектор вправо при движении в экранных координатах.
  const right=[r[1]-s[1],s[0]-r[0]],dot=(v[0]-r[0])*right[0]+(v[1]-r[1])*right[1];
  assert.equal(dot>0?'правый':'левый',group(7)[i].answer);assert.equal(riverBankCalc(p.river,{x:v[0],y:v[1]}),group(7)[i].answer);
  const dx=b[0]-a[0],dy=b[1]-a[1];let dir=dy<0?'север':dy>0?'юг':'';dir+=(dir&&dx?'-':'')+(dx<0?'запад':dx>0?'восток':'');if(dir==='север-восток')dir='северо-восток';if(dir==='север-запад')dir='северо-запад';if(dir==='юг-восток')dir='юго-восток';if(dir==='юг-запад')dir='юго-запад';
  assert.equal(dir,group(8)[i].answer);assert.equal(directionCalc({x:a[0],y:a[1]},{x:b[0],y:b[1]}),dir);
  let centimeters=Math.sqrt(dx*dx+dy*dy)/10;assert.equal(centimeters*p.scale,+group(9)[i].answer);
  const printed=svgZadaniya(group(7)[i],{print:true}),screen=svgZadaniya(group(7)[i]);
  assert.match(printed,/viewBox="0 0 160 89"/);assert.ok(printed.includes(`x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"`));assert.ok(!printed.includes('Длина АБ'));assert.ok(screen.includes('Длина АБ на листе'));
  assert.equal(svgZadaniya(group(8)[i]),screen);assert.equal(svgZadaniya(group(9)[i]),screen);
 }
});
test('масштаб: независимая проверка вместимости и оптимальности; дуга градусной сети',()=>{
 for(const t of group(10)){const {w,h,pw,ph,den}=t.data;const limit=Math.max(w/pw,h/ph)*100;const optimal=Math.min(...den.filter(n=>n>=limit));assert.equal(den[+t.answer-1],optimal,t.id);}
 for(const t of group(13)){const {a,b,k}=t.data;const km=(Math.max(a,b)-Math.min(a,b))*k;assert.equal(+t.answer,km,t.id);assert.equal(schitatRasstoyanie(Math.abs(a),a>=0?'N':'S',Math.abs(b),b>=0?'N':'S',k).km,km);}
 assert.ok(schitatRasstoyanie('', 'N', 10,'S',111).error);
});
test('солнцестояния: независимо сравниваем подсолнечную широту и длину дня',()=>{
 for(const t of group(14)){const {date,what,lats}=t.data;const decl=date.startsWith('июнь')?23.44:date.startsWith('декабрь')?-23.44:0;
  const vals=lats.map(phi=>what.includes('высота')?90-Math.abs(phi-decl):Math.acos(-Math.tan(phi*Math.PI/180)*Math.tan(decl*Math.PI/180))*24/Math.PI);
  const best=what.includes('ниже')||what.includes('короче')?Math.min(...vals):Math.max(...vals);assert.equal(vals.indexOf(best)+1,+t.answer,t.id);assert.equal(vals.filter(v=>v===best).length,1,t.id);
 }
});
test('карты: контуры >= 40 точек, маркеры в своих координатах, суша и океан',()=>{
 function inside(x,y,p){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit;}return hit;}
 for(const p of Object.values(COASTS))assert.ok(p.length>=40);
 const landName={Африка:'africa','Южная Америка':'southAmerica',Австралия:'australia','Северная Америка':'northAmerica',Евразия:'eurasia',Антарктида:'antarctica'};
 for(const t of TASKS.filter(t=>t.data?.markers)){
  const svg=svgZadaniya(t);
  for(const [k,lon,lat] of t.data.markers){const [x,y]=project(lon,lat);assert.equal(x,210+lon);assert.equal(y,114-lat);assert.ok(svg.includes(`cx="${x}" cy="${y}"`),t.id);
   const matches=Object.entries(COASTS).filter(([_,p])=>inside(lon,lat,p)).map(([n])=>n);
   if(t.type==='1'){const name=t.answer.split('; ')[k==='А'?0:1];assert.equal(matches[0],landName[name],t.id);}
   if(t.type==='2')assert.ok(matches.length>0,t.id);
   if(t.type==='15')assert.equal(matches.length>0,t.data.land,t.id);
  }
 }
});
test('8 готовых вариантов и 300 новых: общий план 7–9, без повторов в готовых',()=>{
 const ids=[];for(let i=0;i<8;i++){const v=gotovyyVariant(i);assert.equal(v.length,16);assert.equal(summaBallov(v),18);ids.push(...v.map(t=>t.id));assert.equal(v[6].data.plan,v[7].data.plan);assert.equal(v[7].data.plan,v[8].data.plan);}
 assert.equal(new Set(ids).size,128);
 for(let s=1;s<=300;s++){const v=sobratVariant(s);assert.equal(v.length,16);assert.equal(summaBallov(v),18);assert.equal(v[6].data.plan,v[7].data.plan);assert.equal(v[7].data.plan,v[8].data.plan);assert.equal(new Set(v.map(t=>t.type)).size,16);}
});
test('разнообразие ключей, шкала и разрешённые SVG-теги',()=>{
 for(let n=1;n<=15;n++){if(n===7)continue;let x={};for(const t of group(n)){let a=t.mode==='set'?[...t.answer].sort().join(''):t.answer;x[a]=(x[a]||0)+1;}assert.ok(Object.values(x).every(v=>v<=3),String(n));}
 for(let i=0;i<=18;i++)assert.equal(ocenkaPoBallam(i),i<=4?2:i<=9?3:i<=15?4:5);
 for(const t of TASKS.filter(t=>t.svgType)){const s=svgZadaniya(t);assert.ok(!/NaN|undefined/.test(s),t.id);for(const m of s.matchAll(/<([a-z]+)\b/g))assert.ok(['svg','rect','line','polyline','polygon','circle','path','text'].includes(m[1]));assert.ok(s.includes('aria-label="Рисунок к заданию"'));}
});
