import test from 'node:test';
import assert from 'node:assert/strict';
import {analyze,byInfinitive,strip,EXCEPTIONS,SLOVA,paradigms} from '../site/js/engine/spryazhenie.js';
import {questionBank,tasks,listySpryazhenie,gotovyeSpryazhenie} from '../site/js/engine/spryazhenie-list.js';
import {markup,render,trainerStep} from '../site/js/spryazhenie-stranica.js';
test('читать I',()=>assert.equal(byInfinitive('читать').conj,'1'));
test('строить II',()=>assert.equal(byInfinitive('строить').conj,'2'));
test('11 исключений',()=>{assert.equal(EXCEPTIONS.length,11);for(const x of EXCEPTIONS)assert.equal(byInfinitive(x).conj,'2')});
test('брить и стелить',()=>{for(const w of ['брить','стелить'])assert.equal(byInfinitive(w).conj,'1')});
test('личная форма и составное будущее',()=>{for(const s of ['смотришь','буду смотреть'])assert.ok(analyze(s).results.some(r=>r.entry.lemma==='смотреть'))});
test('разноспрягаемые и особые',()=>{for(const s of ['хотеть','бежать'])assert.equal(byInfinitive(s).conj,'mixed');for(const s of ['есть','дать','быть'])assert.equal(byInfinitive(s).conj,'special')});
test('варианты значений болеть',()=>assert.equal(analyze('болеть').results.length,2));
test('банк заданий',()=>{for(const m of ['conj','end','tsya']){const q=tasks(m,13,30);assert.equal(q.length,30);for(const a of q){assert.equal(a.options.filter(x=>x===a.answer).length,1);assert.equal(trainerStep({q:a,k:0},42).v.filter(x=>x.verno).length,1)}}});
test('листы и цвет',()=>{for(const vid of ['memo','table','exceptions'])assert.equal(listySpryazhenie(vid).length,1);assert.notDeepEqual(listySpryazhenie('memo'),listySpryazhenie({vid:'memo',cvet:false}));});
test('4 упражнения и ответы',()=>{for(const vid of ['conj','end1','end2','tsya']){const p=gotovyeSpryazhenie(vid);assert.equal(p.length,2);assert.ok(p[1].some(x=>x.c==='#c2185b'));for(const a of p)for(const t of a.filter(x=>x.t)){assert.ok(t.y<=285&&t.y>=12&&t.x>=12&&t.x<=198)}}});
test('Node-safe разметка',()=>{assert.ok(markup().includes('spr-word'));assert.ok(!markup().includes('type="submit">Определить'));assert.ok(render(analyze('смотреть')).includes('II спряжение'));});

test('единая подпись своих листов',()=>{for(const vid of ['table','memo','exceptions','conj','end','tsya']){for(const p of listySpryazhenie({vid,svoi:true}))assert.equal(p.filter(x=>x.t==='книжкой.рф').length,1);for(const p of listySpryazhenie({vid}))assert.ok(!p.some(x=>x.t==='книжкой.рф'));}for(const vid of ['conj','end1','end2','tsya'])for(const p of gotovyeSpryazhenie(vid))assert.equal(p.filter(x=>/^\d+\)$/.test(x.t)).length,12);});
