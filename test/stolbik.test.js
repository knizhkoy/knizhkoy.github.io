import test from 'node:test';
import assert from 'node:assert/strict';
import {stolbik} from '../site/js/engine/stolbik.js';
import {GOTOVYE,primeryStolbik,listyStolbik,NABORY_STOLBIK,gotovyeListyStolbik,pamyatkaStolbik} from '../site/js/engine/stolbik-list.js';
import {slozhitMnogie,blanks,proveritKletki} from '../site/js/stolbik-stranica.js';
test('четыре действия и заём через нули',()=>{for(const [a,z,b,ans] of [[487,'+',236,'723'],[1000,'−',467,'533'],[36,'·',24,'864'],[936,':',4,'234']])assert.equal(stolbik(String(a),z,String(b)).otvet,ans);});
test('десятичные операции точны',()=>{assert.equal(stolbik('45,7','+','6,85').otvet,'52,55');assert.equal(stolbik('8,4',':','1,2',{rezhim:'desyatichnaya',znakov:4}).otvet,'7');});
test('несколько слагаемых',()=>assert.equal(slozhitMnogie(['38','27','69','46']).otvet,'180'));
test('запрещённое деление',()=>assert.throws(()=>stolbik('12',':','0')));
test('все постоянные наборы уникальны, без умножения и деления на 1',()=>{for(const o of GOTOVYE){const qs=primeryStolbik(o);assert.equal(qs.length,o.skolko);assert.equal(new Set(qs.map(q=>[q.a,q.b,q.znak].join('|'))).size,qs.length);for(const q of qs){if(['·',':'].includes(q.znak))assert.ok(BigInt(q.b)>1n);if(q.znak===':')assert.ok(BigInt(q.otvet)>=10n);}}});
test('300 случайных арифметических проверок генератора',()=>{for(let i=0;i<50;i++){const op=['+','−','·',':'][i%4];for(const q of primeryStolbik({znak:op,znakov:3,znakovB:op===':'||op==='·'?1:2,posev:i,skolko:6})){const a=BigInt(q.a),b=BigInt(q.b);const expected=op==='+'?a+b:op==='−'?a-b:op==='·'?a*b:a/b;assert.equal(q.otvet,String(expected));if(op===':')assert.equal(q.ostatok,String(a%b));}}});
test('семь готовых наборов по восемь',()=>{assert.equal(NABORY_STOLBIK.length,7);for(const n of NABORY_STOLBIK){assert.equal(n.rows.length,8);assert.equal(gotovyeListyStolbik(n.id).length,2);for(const [a,z,b] of n.rows){assert.ok(a!=='1'&&b!=='1');if(n.id==='delenie-s-ostatkom')assert.notEqual(stolbik(a,z,b).ostatok,'0');}}});
test('печатные решения содержат розовые цифры, задания их не раскрывают',()=>{for(const n of NABORY_STOLBIK){const [q,a]=gotovyeListyStolbik(n.id);assert.ok(!q.some(t=>t.c==='#c2185b'));assert.ok(a.some(t=>t.c==='#c2185b'));assert.equal(a.filter(t=>/^\d+\)$/.test(t.t||'')).length,8);}});
test('сетки готовых листов и памяток в полях',()=>{for(const p of [...pamyatkaStolbik(),...pamyatkaStolbik(false),...NABORY_STOLBIK.flatMap(n=>gotovyeListyStolbik(n.id))])for(const q of p){if(q.t){assert.ok(q.y>=12&&q.y<=285,q.t);assert.ok(q.size>=4.4,q.t);}else assert.ok(q.d&&q.m);}});
test('собственные листы не пишут остаток 0',()=>{for(const o of GOTOVYE.filter(p=>p.znak===':'))for(const p of listyStolbik(o))assert.ok(!p.some(q=>q.t?.includes('ост. 0')));});
test('вписываемые цифры и проверка',()=>{const q=stolbik('487','+','236'),ids=blanks(q),values=Object.fromEntries(ids.map(i=>[i,q.kletki[i].t]));assert.ok(ids.length>0);assert.equal(proveritKletki(q,ids,values).ok,true);values[ids[0]]='';assert.equal(proveritKletki(q,ids,values).ok,false);});


test('номер отдельно, × в столбике и · в строке, подпись только своего листа',()=>{const [a,b]=gotovyeListyStolbik('umnozhenie-na-odnoznachnoe');for(const p of [a,b]){assert.equal(p.filter(q=>/^\d+\)$/.test(q.t||'')).length,8);assert.ok(p.some(q=>q.t==='247 · 6'));assert.ok(!p.some(q=>q.t==='книжкой.рф'));}assert.ok(b.some(q=>q.t==='×'));assert.ok(pamyatkaStolbik()[0].some(q=>q.t==='4 − 1 = 3.'));for(const p of listyStolbik(GOTOVYE[0]))assert.equal(p.filter(q=>q.t==='книжкой.рф').length,1);});
