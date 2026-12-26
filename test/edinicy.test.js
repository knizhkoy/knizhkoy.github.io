import test from 'node:test';
import assert from 'node:assert/strict';
import {convertSimple,convertCompound,renderSolution,markup,trainerStep,unitsFor} from '../site/js/edinicy-stranica.js';
import {segmentText,plakatEdinicy,KARTOCHKI_EDINICY,kartochkiEdinicy,trenirovkaEdinicy} from '../site/js/engine/edinicy-list.js';

const simple=(v,a,b)=>segmentText(convertSimple(v,a,b).otvet);
const compound=v=>segmentText(convertCompound(v).otvet);
test('десятичная длина, начальный ответ',()=>assert.equal(simple('3,5','м','см'),'350 см'));
test('точные коэффициенты площади',()=>assert.equal(simple('2','м²','см²'),'20000 см²'));
test('точные коэффициенты объёма',()=>assert.equal(simple('4','м³','дм³'),'4000 дм³'));
test('время с неодинаковыми коэффициентами',()=>assert.equal(simple('2','ч','мин'),'120 мин'));
test('скорость',()=>assert.equal(simple('36','км/ч','м/с'),'10 м/с'));
test('несовместимые величины',()=>assert.throws(()=>convertSimple('1','м','кг')));
test('составные величины',()=>{assert.equal(compound('3 м 5 см = ? см'),'305 см');assert.equal(compound('7250 г = ? кг ? г'),'7 кг 250 г');});
test('порядок вывода и отсутствие конструктора листов',()=>{const s=renderSolution(convertSimple('3,5','м','см'));assert.ok(s.indexOf('350 см')<s.indexOf('ed-steps'));assert.ok(markup().includes('value="3,5"'));assert.ok(!markup().includes('Свои листы'));assert.ok(!markup().includes('type="submit"'));assert.ok(unitsFor('длина').includes('см'));});
test('цветной и чёрно-белый плакаты: размеры, 5 секций',()=>{for(const c of [true,false]){const p=plakatEdinicy(c);assert.equal(p.filter(x=>x.d).length,5);assert.ok(p.filter(x=>x.t).every(x=>x.size>=4.4 && x.x>=12 && x.x<=198 && x.y>=12 && x.y<=285));}});
test('48 уникальных заданий и точные ответы листов',()=>{const expected=[
['400 см','7000 м','8,5 м','9 см','60 см','24 дм','3000 г','800 кг','2,5 кг','6000 кг','5 ц','9000 мг'],
['360 мин','480 с','72 ч','28 сут','3 ч','4 мин','2 сут','3 нед','60 мес','3 века','145 мин','2 ч 15 мин'],
['500 дм²','900 см²','12 дм²','700 мм²','24 см²','30000 м²','600 га','2800 м²','5 га','6 м²','20000 см²','9 м²'],
['4000 дм³','7000 см³','5000 мл','4,5 л','8000 л','0,75 л','3 дм³','9000 мм³','308 см','4250 г','6200 мл','7 кг 250 г']];
assert.equal(KARTOCHKI_EDINICY.length,4);assert.equal(new Set(KARTOCHKI_EDINICY.flatMap(x=>x.items.map(JSON.stringify))).size,48);
KARTOCHKI_EDINICY.forEach((set,i)=>{assert.equal(set.items.length,12);for(const mode of [false,true]){const l=kartochkiEdinicy(set.id,mode);assert.equal(l.filter(x=>x.fill==='#fff').length,12);if(mode)assert.deepEqual(l.filter(x=>x.c==='#c2185b').map(x=>x.t),expected[i]);}});});
test('тренажёр и один правильный ответ',()=>{for(const t of ['all','convert','compare','add']){const a=trenirovkaEdinicy(t,12,10);assert.equal(a.length,10);for(const q of a){const v=trainerStep({k:0,q},12);assert.equal(v.v.filter(x=>x.verno).length,1);}}});
test('номер со скобкой и отдельным отступом',()=>{
 for(const s of KARTOCHKI_EDINICY)for(const a of [false,true]){
 const p=kartochkiEdinicy(s.id,a);const nums=p.filter(x=>/^\d+\)$/.test(x.t||''));
 assert.equal(nums.length,12);for(const n of nums)assert.ok(p.some(q=>q.t&&q.y===n.y&&q.x===n.x+15&&q.t.includes('=')));
 }
});
