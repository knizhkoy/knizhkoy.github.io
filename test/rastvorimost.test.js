import test from 'node:test';
import assert from 'node:assert/strict';
import {CATIONS,ANIONS,RAW_MATRIX,poIonam,poFormule,obmen} from '../site/js/engine/rastvorimost.js';
import {tableA4,precipitateTasks,PRECIPITATE_PAIRS,ACTIVITY} from '../site/js/engine/rastvorimost-list.js';
import {markup,tableMarkup} from '../site/js/rastvorimost-stranica.js';
test('500 клеток сохранены без изменений',()=>{assert.equal(CATIONS.length,20);assert.equal(ANIONS.length,25);for(let i=0;i<25;i++)for(let j=0;j<20;j++)assert.equal(poIonam(CATIONS[j].id,ANIONS[i].id).raw,RAW_MATRIX[i][j]);});
test('стартовый пример',()=>{const r=poIonam('Ca','CO3');assert.equal(r.formula,'CaCO3');assert.equal(r.value,'Н');});
test('поиск по формуле с индексом',()=>assert.equal(poFormule('Al(OH)3').formula,'Al(OH)3'));
test('нет формулы',()=>assert.throws(()=>poFormule('не знаю')));
test('обмен с осадком',()=>assert.equal(obmen('BaCl2','Na2SO4').precipitates[0].formula,'BaSO4'));
test('обмен без осадка',()=>assert.equal(obmen('NaCl','KNO3').status,'не идёт'));
test('полная таблица и ряд металлов',()=>{for(const flag of [true,false]){const l=tableA4({chb:flag});assert.equal(l.width,297);assert.equal(l.height,210);assert.equal(l.filter(x=>x.fill).length,546);assert.ok(l.some(x=>x.t===ACTIVITY));}});
test('пустая таблица, все 500 ответов выделены',()=>{const a=tableA4({pusto:true}),b=tableA4({otvet:true});assert.equal(a.filter(x=>x.fill).length,546);assert.equal(b.filter(x=>x.c==='#c2185b').length,500);assert.equal(a.filter(x=>x.t&&['Р','М','Н','Р*','–'].includes(x.t)).length,0);});
test('16 неповторяющихся задач с однозначным выводом',()=>{assert.equal(new Set(PRECIPITATE_PAIRS.map(p=>p.slice().sort().join('+'))).size,16);const answers=['BaSO4',null,'AgCl','CaCO3','Cu(OH)2',null,'Fe(OH)3',null,'CuS','AgBr',null,'AgI',null,null,null,null];PRECIPITATE_PAIRS.forEach((p,i)=>{const r=obmen(...p);assert.equal(r.status,answers[i]?'идёт':'не идёт');assert.equal(r.precipitates[0]?.formula??null,answers[i]);});assert.equal(precipitateTasks(true).filter(x=>x.c==='#c2185b').length,16);});
test('интерактивная таблица и live интерфейс',()=>{assert.equal((tableMarkup('Ca','CO3').match(/data-c=/g)||[]).length,500);assert.ok(markup().includes('rast-result'));assert.ok(!markup().includes('rast-printtype'));});
test('номер и отдельная формула на каждом листе заданий',()=>{
 for(const a of [false,true]){const p=precipitateTasks(a);const nums=p.filter(q=>/^\d+\)$/.test(q.t||''));assert.equal(nums.length,16);for(const n of nums)assert.ok(p.some(q=>q.t&&q.y===n.y&&q.x===n.x+15));}
});
