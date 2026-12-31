import test from 'node:test';
import assert from 'node:assert/strict';
import {META,NOMERA,BANK,STORIES,PART2_BANK,GOTOVYE_VARIANTY,countFor,generirovatZadanie,sobratVariant,proveritOtvet,ocenitVariant,sostavitPlan} from '../site/js/engine/ogemat.js';
import {planSheets} from '../site/js/engine/ogemat-pdf-list.js';
import {shirina} from '../site/js/engine/shirina.js';
const norm=s=>String(s).replace(/−/g,'-').replace(/,/g,'.');
const eq=(a,b,m)=>assert.equal(norm(a),norm(b),m);
test('Структура спецификации ФИПИ 2027: 25 заданий, 31 балл, 235 минут',()=>{
 assert.equal(NOMERA.length,25);assert.equal(NOMERA.filter(x=>x.part===1).length,19);assert.equal(NOMERA.reduce((s,x)=>s+x.ball,0),31);
 assert.deepEqual(NOMERA.filter(x=>x.geom).map(x=>x.n),[15,16,17,18,19,23,24,25]);assert.equal(META.vremyaMin,235);
 for(let n=1;n<=25;n++){assert.ok(countFor(n)>=(n<=19?14:5));for(let i=0;i<countFor(n);i++){const z=generirovatZadanie(n,i);assert.ok(z.vopros&&z.otvet&&z.shagi.length);assert.ok(!/NaN|undefined|\[object Object\]/.test(JSON.stringify(z)));if(n<=19)assert.ok(z.pravilo);else assert.ok(z.kriterii);}}
});
test('16 связанных сюжетов: независимо решены все 80 вопросов',()=>{
 const correct=[
 [231,4*3,14*10-4*3-3*2-6,Math.ceil(17/3),6*460],
 [12,36+12,36/48*60,36/48*60+12/24*60+15,95*2],
 [205,195*.6,15*25.4+2*195*.6,Math.abs(16*25.4+205*1.1-(15*25.4+195*1.2)),4*600],
 [15,3*2.5,3*2.5*2.4,2,27000+1200],
 [20,380-300,(13-10)*50,560,350+80*2+3*50-560],
 [4,60*80,30*40,19,4*240],
 [10,4-2.5,8*1.5,8*2.5*18,8*360],
 [32,4*6,(10-4)*3,10,8500+600],
 [312,4*2,16*12,7,7*515],
 [42,42-18,42/56*60,42/56*60+18/36*60+20,42/56*60-42/84*60],
 [14,215*.5,14*25.4+185*1.3,Math.abs(17*25.4+215-(14*25.4+185*1.3)),4*2300],
 [20,2*(4+2.5),4*2.5*2.2,2,28500+1500],
 [450,450-330,(12-8)*60,490,290+80*3+4*60-490],
 [64-48,2*(48+64),24*32,24,3*280],
 [10,5-3,10*3,10*3*20,10*410],
 [23,12*8,(12-5)*4,14,14*920+750]
 ];
 assert.equal(new Set(STORIES.map(s=>s.id)).size,8);assert.equal(STORIES.length,16);
 for(let i=0;i<16;i++){const s=STORIES[i];assert.equal(s.questions.length,5);assert.ok(s.svg.includes('viewBox'));assert.ok(s.opis.length>50);
 for(let j=0;j<5;j++)assert.ok(Math.abs(Number(norm(s.questions[j].otvet))-correct[i][j])<1e-8,'Сюжет '+i+' номер '+(j+1));}
});
test('84 независимо пересчитанных задания: вычисления, степени, уравнения, вероятность, формулы, прогрессии',()=>{
 const expected={
 6:[11/16,3/12,24*35/1000,576/120,725/100-45/10-18/10,(.4+.3)*4,9/20*5/3,3.2-2,2.5*.48,250*18/100,1.25+.6,60/80,.09/.6+1.35,1-3/8],
 8:[12+5,9*4,128/16,729/81,13-5,.7+.4,1/25,Math.sqrt(72/2),64/16,9,2*5,48/6,15/5+1,.008*125],
 9:[35/7,20/2,7,3,1.8/.6,15-2,24/6,-3,11,18/2,6/3,-6,2.25/.25,22/2],
 10:[7/20,3/6,76/80,1/4,5/25,3/15,1-.28,12/40,12/24,7/10,4/40,6/200,2/4,25/50],
 12:[18*2.5,3.14*25,36/4,45+32,23-8,180/30,2*3*20,10*9/2,.4*15,54/9,7.4/2,80/20,450/1.5,8+6],
 14:[7+7*3,20-5*4,2+4+6+8+10+12+14+16+18+20,3*16,64/8,(24-12)/4,15+5*5,(14+24)*3,Math.sqrt(54/6),5+10+20+40,14-2*5,1+45/5,81+27+9,15*4]
 };
 for(const [n,a] of Object.entries(expected)){assert.equal(BANK[n].length,a.length);for(let i=0;i<a.length;i++)assert.ok(Math.abs(Number(norm(BANK[n][i].otvet))-a[i])<1e-9,'№'+n+' индекс '+i);}
});
test('Числовые прямые, графики и неравенства: проверка выбора отдельно от расстановки',()=>{
 const v=[2,4,1,4,2,3,4,3,4,1,2,3,2,3];BANK[7].forEach((z,i)=>{eq(z.otvet,v[i],'№7');assert.equal(z.vybor.length,4);assert.equal(new Set(z.vybor).size,4);assert.ok(z.svg.includes('Числовая прямая'));});
 const expected=['231','123','213','312','132','321','123','132','213','231','312','321','123','132'];
 BANK[11].forEach((z,i)=>{eq(z.otvet,expected[i]);const {g,order,types}=z.model;assert.equal([...z.otvet].map(x=>types[order[Number(x)-1]].type).join(','),g.map(x=>types[x].type).join(','));assert.equal(new Set(z.otvet).size,3);});
 const fs=[x=>3*x>6,x=>-2*x>=8,x=>5*x+10<0,x=>4*x-12<=0,x=>-3*x<9,x=>2*x+5>=1,x=>7-x>4,x=>6*x<=-12,x=>2*(x-1)>8,x=>-4*(x+2)<=0,x=>(x-1)*(x-5)<0,x=>(x+3)*(x-2)>=0,x=>(x+4)*(x+1)<=0,x=>(x-2)*(x-6)>0];
 BANK[13].forEach((z,i)=>{const {a,b,opts}=z.model;const candidates=opts.filter(o=>{for(let x=-10;x<=10;x+=.5){const closed=o[1]==='C';const r=b===undefined?(o[0]==='L'?(closed?x<=a:x<a):(closed?x>=a:x>a)):o[0]==='I'?(closed?x>=a&&x<=b:x>a&&x<b):(closed?x<=a||x>=b:x<a||x>b);if(r!==fs[i](x))return false;}return true;});assert.deepEqual(candidates,[opts[Number(z.otvet)-1]]);assert.ok(z.svg.includes('Четыре'));});
});
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),area=ps=>Math.abs(ps.reduce((s,p,i)=>{const q=ps[(i+1)%ps.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
test('Геометрия №15–19: 70 проверенных ответов и размеры чертежей',()=>{
 const expected={
 15:[10,12,54,32,12,15,56,27,35,.8,.6,.75,48,12.5],
 16:[34,14,55,132,86,12,284,72,302,20,23,156,100,90],
 17:[10,84,81,55,72,120,5,8,36,15,6,49,8,42],
 18:[12,21,20,18,18,12,16,18,7.5,12,22,24,10,20],
 19:['13','23','3','13','23','12','13','23','12','2','23','13','13','23']
 };
 for(const [n,a] of Object.entries(expected))for(let i=0;i<a.length;i++){const z=BANK[n][i];eq(z.otvet,a[i],'№'+n+' индекс '+i);if(n!=='19')assert.ok(z.svg.includes('viewBox'));}
 BANK[18].forEach(z=>{const {points,what}=z.model;const r=what==='площадь'?area(points):points.reduce((s,p,i)=>s+dist(p,points[(i+1)%points.length]),0);assert.equal(Number(norm(z.otvet)),r);});
 const t=BANK[15].map(x=>x.model.points);
 assert.equal(dist(t[0].B,t[0].C),10);assert.equal(dist(t[1].B,t[1].C),13);assert.equal(area([t[2].A,t[2].B,t[2].C]),54);
 assert.equal(dist(t[3].A,t[3].B),10);assert.equal(dist(t[4].A,t[4].H),12);assert.equal(dist(t[5].B,t[5].C),17);assert.equal(dist(t[6].B,t[6].C),25);
 assert.ok(Math.abs(dist(t[7].A,t[7].C)-9)<1e-12);assert.equal(area([t[8].A,t[8].B,t[8].C]),35);
 assert.equal(dist(t[9].A,t[9].C)/dist(t[9].B,t[9].C),.8);assert.equal(dist(t[10].A,t[10].C)/dist(t[10].B,t[10].C),.6);assert.equal(dist(t[11].A,t[11].C)/dist(t[11].A,t[11].B),.75);assert.equal(area([t[12].A,t[12].B,t[12].C]),48);assert.equal(dist(t[13].A,t[13].M),12.5);
 const qs=BANK[17].map(x=>x.model.points);const ar=i=>area(['A','B','C','D'].map(k=>qs[i][k]));for(const [i,r] of [[1,84],[2,81],[3,55],[4,72],[5,120],[7,96],[10,48],[11,49]])assert.equal(ar(i),r);
 assert.equal(dist(qs[0].A,qs[0].C),10);assert.equal(dist(qs[6].A,qs[6].B),5);assert.equal(dist(qs[8].A,qs[8].B)+dist(qs[8].A,qs[8].D),18);assert.equal(dist(qs[12].A,qs[12].B),10);
});
test('Часть 2: отдельные расчёты и проверка всех 30 решений',()=>{
 const expected={20:['−3; −2; 3','(4; 4 + √7)','−0,5','−2; 7','5; 3'],21:['18 км/ч','6 ч','21%','10 км/ч','15 ч'],22:['6','2','m > −3','−4','m = −2'],23:['4,8','12','38','120','100'],24:['доказано','доказано','доказано','доказано','доказано'],25:['√416 = 4√26','3','10,5','5','81']};
 for(const [n,ans] of Object.entries(expected)){assert.equal(PART2_BANK[n].length,5);for(let i=0;i<5;i++){const z=PART2_BANK[n][i];eq(z.otvet,ans[i]);assert.ok(z.shagi.length>=3);assert.match(z.kriterii,/2 балла/);if(Number(n)>=23)assert.ok(z.svg);if(n==='22')assert.ok(z.reshSvg);}}
 for(const x of [-3,-2,3])assert.equal(x**3+2*x*x-9*x-18,0);
 assert.ok((5-4)**2<Math.sqrt(7)*(5-4));assert.ok(!((3-4)**2<Math.sqrt(7)*(3-4)));assert.equal((4-3)/(1-3),-.5);
 for(const x of [-2,7])assert.equal(14/x+5,x);assert.equal(2*5+3,13);assert.equal(5-3,2);
 assert.equal((18+22)*3,120);assert.equal(1/6+1/12,1/4);assert.equal((4*15+6*25)/10,21);assert.equal(36/(10+2),24/(10-2));assert.equal(30/10+30/15,30/6);
 assert.equal(3+3,6);assert.equal((2**2-4*2+8)/2,2);assert.equal(Math.abs(2-2)-3,-3);assert.equal(-2-2,-4);assert.equal(Math.abs(-1+1)-2,-2);
 assert.equal(6*8/10,4.8);assert.equal(Math.sqrt(13**2-5**2),12);assert.equal(2*(7+12),38);assert.equal(16*Math.sqrt(17**2-8**2)/2,120);assert.equal(4*Math.hypot(7,24),100);
 // Пять доказательств: MB=ND; катеты четырёх треугольников ромба; BE=CE и AB=CD; AM=AN и общий угол; вертикальные углы и половины диагоналей.
 assert.match(PART2_BANK[24][0].shagi.join(' '),/MB = AB/);assert.match(PART2_BANK[24][1].shagi.join(' '),/по двум катетам/);assert.match(PART2_BANK[24][2].shagi.join(' '),/BE = CE/);assert.match(PART2_BANK[24][3].shagi.join(' '),/AM = AN/);assert.match(PART2_BANK[24][4].shagi.join(' '),/вертикальные/);
 assert.equal((24**2+16**2)/2,416);assert.equal(12*8/2/16,3);assert.equal(15/2+(9+12-15)/2,10.5);assert.equal(15*20/2/30,5);assert.equal(16*(18/8)**2,81);
});
test('300 собранных вариантов: полный комплект, один сюжет, без повторов',()=>{
 const variants=new Set();for(let k=1;k<=300;k++){const v=sobratVariant(k);assert.equal(v.maxBall,31);assert.deepEqual(v.zadaniya.map(z=>z.num),Array.from({length:25},(_,i)=>i+1));assert.ok(v.zadaniya.slice(0,5).every(z=>z.story===v.syuzhet));const uniq=new Set(v.zadaniya.map(z=>z.vopros+'|'+(z.svg||'')+'|'+(z.story?.opis||'')));assert.equal(uniq.size,25);variants.add(v.zadaniya.map(z=>z.id).join('|'));}assert.equal(variants.size,300);
 assert.equal(new Set(GOTOVYE_VARIANTY.map(v=>v.syuzhet.id)).size,8);for(let n=6;n<=19;n++)assert.equal(new Set(GOTOVYE_VARIANTY.map(v=>v.zadaniya[n-1].id)).size,8);
});
test('Нормализация, проверка и порог геометрии',()=>{
 assert.ok(proveritOtvet(' − 2,50 ','-2.5'));assert.ok(proveritOtvet('ЁЛКА','елка'));assert.ok(proveritOtvet('1 3','13',true));assert.equal(proveritOtvet('013','13',true),false);assert.equal(proveritOtvet('2.0000000001','2'),false);assert.equal(proveritOtvet('','0'),false);
 const v=GOTOVYE_VARIANTY[0],a=Object.fromEntries(v.zadaniya.slice(0,19).map(z=>[z.num,z.otvet])),b=Object.fromEntries(v.zadaniya.slice(19).map(z=>[z.num,2]));let r=ocenitVariant(v,a,b);assert.deepEqual([r.vsego,r.geom,r.otmetka],[31,11,5]);
 r=ocenitVariant(v,Object.fromEntries(v.zadaniya.slice(0,14).map(z=>[z.num,z.otvet])),{});assert.equal(r.otmetka,2);
 for(const [sum,mark] of [[7,2],[8,3],[14,3],[15,4],[19,4]]){const good=[v.zadaniya[14],v.zadaniya[15],...v.zadaniya.filter(z=>z.num<15||z.num>16&&z.num<20)].slice(0,sum);assert.equal(ocenitVariant(v,Object.fromEntries(good.map(z=>[z.num,z.otvet])),{}).otmetka,mark);}
});
test('Планы:цель 3–5, по геометрии не менее двух, все темы сохранены',()=>{
 for(let m=3;m<=5;m++)for(const weeks of [4,8,12,16,20])for(const selected of [[],[6,7,8,9,10,11,12],[15,16,18],NOMERA.map(x=>x.n)]){const p=sostavitPlan(m,selected,weeks);assert.equal(p.kalendar.length,weeks);assert.ok(p.itogoBallov>=p.nuzhnoBallov);assert.ok(p.itogoGeom>=2);assert.equal(p.kalendar.flatMap(w=>w.temy).length,p.pervyeNomera.length);assert.equal(p.estBallov+p.dobavitBallov,p.itogoBallov);assert.ok(planSheets(p).every(a=>a.filter(t=>t.t).every(t=>t.y<=280)));}
});
test('Листы: все 4 варианта с №1–25 и решениями, реальные размеры текста',async()=>{
 const {DLYA_TESTA,NABORY}=await import('../scripts/lib/ogemat-nabor.mjs');
 assert.equal(NABORY.ogemat.LISTY.length,5);assert.equal(NABORY.ogemat.id,'oge-po-matematike');
 for(let v=1;v<=4;v++){const sheets=DLYA_TESTA.variants.filter(p=>p.some(t=>t.t?.startsWith('Вариант '+v+' · лист')));const numbers=sheets.flatMap(p=>p.filter(t=>t.t&&/^\d{1,2}\. /.test(t.t)).map(t=>Number(t.t.match(/^\d+/)[0])));assert.deepEqual(numbers,Array.from({length:25},(_,i)=>i+1));}
 for(const a of [...DLYA_TESTA.variants,...DLYA_TESTA.keys]){const rects=[];for(const t of a.filter(t=>t.t)){const w=shirina(t.t,t.size,!!t.zhirno),x=t.sleva?t.x:t.x-w/2;assert.ok(x>=8&&x+w<=202&&t.y<=283,t.t);const r=[x,x+w,t.y-t.size*.75,t.y+t.size*.22,t.t];for(const p of rects)assert.ok(r[0]>=p[1]||p[0]>=r[1]||r[2]>=p[3]||p[2]>=r[3],p[4]+' / '+r[4]);rects.push(r);}}
});
test('PDF плана с PT Sans: все недели сохранены, формат A4',async()=>{
 const {readFileSync}=await import('node:fs');const {listyPdf}=await import('../site/js/engine/list-pdf.js');const {PDFDocument}=await import('pdf-lib');
 const fonts=['Regular','Bold'].map(n=>new Uint8Array(readFileSync(new URL('../site/fonts/PTSans-'+n+'.ttf',import.meta.url))));
 const p=sostavitPlan(5,[],16),a=planSheets(p);
 assert.equal(a.flatMap(x=>x.filter(t=>t.t?.startsWith('Неделя '))).length,16);
 const bytes=await listyPdf(a,fonts,'План подготовки к ОГЭ по математике');const d=await PDFDocument.load(bytes);assert.equal(d.getPageCount(),a.length);
 for(const pg of d.getPages()){const s=pg.getSize();assert.ok(Math.abs(s.width-595.27559)<.01&&Math.abs(s.height-841.88976)<.01);}
});
