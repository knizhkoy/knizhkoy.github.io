import {test} from 'node:test';import assert from 'node:assert/strict';import {VIDY,message,proekt,UZNAY,rasskaz,vybrat} from '../site/js/engine/kkros.js';
test('36 видов и группы',()=>{assert.equal(VIDY.length,36);assert.deepEqual(['Звери','Птицы','Рыбы и земноводные','Насекомые','Растения'].map(g=>vybrat(g).length),[14,10,3,3,6]);assert.equal(new Set(VIDY.map(v=>v.nazv)).size,36)});
test('категории и поля',()=>{for(const v of VIDY){assert.ok(v.kategoriya>=0&&v.kategoriya<=5);for(const k of ['mesto','zona','razmer','pitanie','ugroza','ohrana'])assert.ok(v[k]);assert.ok(message(v).length>=6&&message(v).length<=7);assert.ok(v.kto)}});
test('оглавление',()=>{for(let n=4;n<=8;n++){const p=proekt(VIDY.slice(0,n).map(v=>v.id));assert.equal(p.length,n+4);for(let i=2;i<2+n;i++)assert.equal(p[1].lines[i-2],p[i].title+' – '+(i+1));}});
test('40 вопросов',()=>{assert.equal(UZNAY.length,40);for(const q of UZNAY){assert.equal(new Set(q.opts).size,4);assert.equal(q.opts.filter(x=>x===q.a).length,1);}});
test('рассказ',()=>{for(const n of [5,8,12])assert.equal(rasskaz([1,2,3,4],n).length,n);assert.notDeepEqual(rasskaz([1,2,3,4],8),rasskaz([5,6,7,8],8))});
