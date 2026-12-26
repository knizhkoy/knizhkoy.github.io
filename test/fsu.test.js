import test from 'node:test';
import assert from 'node:assert/strict';
import {FORMULY,reshit,proverit} from '../site/js/engine/fsu.js';
import {pamyatkaFsu,geometriyaFsu,kartochki7Fsu,treningFsu,READY_EXPAND,READY_FACTOR,listyFsu,zadaniyaFsu} from '../site/js/engine/fsu-list.js';
import {solveUI,renderSolution,html} from '../site/js/fsu-stranica.js';
test('ответ при открытии',()=>assert.equal(solveUI('(2x+3)^2','auto').otvet,'4x² + 12x + 9'));
test('формула разности квадратов',()=>assert.equal(reshit('x²−49','razlozhit').otvet,'(x − 7)(x + 7)'));
test('точные дроби и число',()=>{assert.equal(reshit('(1/2+1/3)^2').otvet,'25/36');assert.equal(reshit('98·102').otvet,'9996');});
test('ошибочный ввод',()=>assert.throws(()=>reshit('x/0')));
test('7 формул с примерами',()=>{for(const color of [true,false]){const p=pamyatkaFsu(color);for(const q of FORMULY.slice(0,7)){assert.ok(p.some(x=>x.t===q.zapis));assert.ok(p.some(x=>x.t===q.primer));assert.ok(proverit(...q.primer.split(' = ')));}}});
test('два геометрических тождества',()=>{const p=geometriyaFsu();assert.ok(p.some(x=>x.t==='(a + b)² = a² + 2ab + b²'));assert.ok(p.some(x=>x.t==='a² − b² = (a − b)(a + b)'));assert.ok(p.filter(x=>x.d).length>=10);});
test('7 разрезных пар',()=>{const p=kartochki7Fsu();assert.equal(p.filter(x=>x.t==='Конец').length,7);for(const q of FORMULY.slice(0,7))assert.ok(q.zapis.split(' = ').every(v=>p.some(x=>x.t===v)));});
test('12 независимых ответов на раскрытие',()=>{const a=['4x² + 12x + 9','9x² − 24x + 16','a² − 49','y³ + 6y² + 12y + 8','x³ − 12x² + 48x − 64','m³ + 125','p³ − 216','16a² + 8a + 1','4b² − 20b + 25','9y² − 4','a³ + 12a² + 48a + 64','b³ − 9b² + 27b − 27'];assert.deepEqual(READY_EXPAND.map(q=>reshit(q,'raskryt').otvet),a);assert.deepEqual(treningFsu('raskryt',true).filter(q=>q.c==='#c2185b').map(q=>q.t),a);});
test('12 независимых ответов на разложение',()=>{const a=['(5x + 2)²','(3y − 5)²','(a − 5)(a + 5)','(x + 3)(x² − 3x + 9)','(2m − 5)(4m² + 10m + 25)','(p + 2)³','(b − 5)³','(4a − 1)²','(7 − x)(7 + x)','(y − 4)(y² + 4y + 16)','(3m + 2)(9m² − 6m + 4)','(z + 7)²'];READY_FACTOR.forEach((q,i)=>assert.ok(proverit(q,a[i])&&proverit(q,reshit(q,'razlozhit').otvet)));assert.equal(treningFsu('razlozhit',true).filter(x=>x.c==='#c2185b').length,12);});
test('тренажёр',()=>{for(const v of ['propusk','formula'])for(const q of zadaniyaFsu(v,18,42))assert.equal(q.varianty.filter(x=>x===q.otvet).length,1);});
test('печатный конструктор',()=>{assert.equal(listyFsu({vid:'pamyatka'}).length,1);assert.equal(listyFsu({vid:'kartochki'}).length,1);for(const count of [6,12,18,24,30])assert.equal(listyFsu({vid:'zadaniya',tip:'smeshannye',kolichestvo:count,posev:1}).length,Math.ceil(count/12)*2);});
test('номер отдельно и единственный футер пользовательского PDF',async()=>{
 const {withFootFsu}=await import('../site/js/fsu-stranica.js');
 const sheets=listyFsu({vid:'zadaniya',tip:'smeshannye',kolichestvo:12,posev:1});
 for(const p of sheets){const nums=p.filter(q=>/^\d+\)$/.test(q.t||''));assert.equal(nums.length,12);for(const n of nums)assert.ok(p.some(q=>q.t&&q.y===n.y&&q.x===n.x+16));}
 assert.ok(sheets.every(p=>!p.some(q=>q.t==='книжкой.рф')));
 for(const p of withFootFsu(withFootFsu(sheets)))assert.equal(p.filter(q=>q.t==='книжкой.рф').length,1);
});
