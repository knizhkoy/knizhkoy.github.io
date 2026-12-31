import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOVA,OSHIBKI,VARIANTY,GROUPS,BANK,najti,normal,vowels,stress,poyasnenie,udarnyySlog,variants,vzyat,verno,REZHIMY,context,PLAN,PRACTICE} from '../site/js/engine/udareniya.js';
test('Словарь, шесть частей речи, источники и ударные буквы',()=>{
 assert.equal(SLOVA.length,326);
 assert.equal(new Set(SLOVA.map(q=>q.word)).size,326);
 assert.equal(new Set(SLOVA.map(q=>normal(q.word))).size,324);
 assert.equal(SLOVA.filter(q=>q.source==='F').length,280);assert.equal(SLOVA.filter(q=>q.source==='N').length,46);
 assert.equal(SLOVA.filter(q=>q.page>0).length,285);
 for(const q of SLOVA){
  assert.equal([...q.word].filter(c=>'АЕЁИОУЫЭЮЯ'.includes(c)).length,1,q.word);
  assert.ok(vowels(q.word).length>1&&stress(q.word)>=0&&GROUPS.some(g=>g[0]===q.group),q.word);
  assert.ok(q.phrase.includes(q.word)&&q.hint.replace(/-/g,'').includes(q.word),q.word);
  assert.ok(q.source==='F'||q.page>0,q.word);
 }
});
test('Ударения в избранных формах из списка ФИПИ 2026',()=>{
 for(const w of ['аэропОрты','каталОг','красИвее','клАла','занялА','зАнял','вручИт','углублЁнный','принятА','понЯв','надОлго']){
 assert.ok(SLOVA.some(q=>q.word===w&&q.source==='F'),w);
 }
 assert.equal(najti('начал').slova[0].word,'нАчал');
});
test('Поиск: регистр, ё, нанесённый знак ударения, непонятный ввод',()=>{
 assert.equal(najti(' ЗВОНИТ ').slova[0].word,'звонИт');
 assert.equal(najti('катало́г').slova[0].word,'каталОг');
 assert.equal(najti('свекла').slova[0].word,'свЁкла');
 assert.equal(najti('свёкла').slova[0].word,'свЁкла');
 assert.equal(najti('крас').ok,false);assert.ok(najti('крас').variants.includes('красивее'));
 for(const s of ['',0,'123','abc','слово слово','<script>','а'.repeat(100)])assert.equal(najti(s).ok,false);
});
test('Омографы показаны в разных значениях и формах',()=>{
 const a=najti('отзыв').slova;assert.deepEqual(new Set(a.map(w=>w.word)),new Set(['Отзыв','отзЫв']));
 assert.ok(a.some(w=>w.phrase.includes('книге'))&&a.some(w=>w.phrase.includes('посла')));
 assert.deepEqual(new Set(najti('кружева').slova.map(q=>q.word)),new Set(['крУжева','кружевА']));
 for(const q of a)assert.ok(context(q).includes('…')&&!context(q).includes(q.word));
});
test('Двойные нормы словаря ИРЯ РАН 2025 не попадают в тест с одним ответом',()=>{
 assert.equal(Object.keys(VARIANTY).length,11);
 assert.deepEqual(VARIANTY.творог,['твОрог','творОг']);
 assert.deepEqual(VARIANTY.сверлит,['свЕрлит','сверлИт']);
 assert.deepEqual(VARIANTY.баловать,['бАловать','баловАть']);
 assert.deepEqual(VARIANTY.обеспечение,['обеспЕчение','обеспечЕние']);
 for(const [k,a] of Object.entries(VARIANTY)){assert.equal(a.length,2);assert.ok(a.every(w=>normal(w)===k));assert.ok(!BANK.some(q=>normal(q.word)===k));}
});
test('315 заданий: в каждом одна ударная гласная, разные места правильного ответа',()=>{
 assert.equal(BANK.length,315);let first=0,last=0,middle=0;
 for(const q of BANK){const a=variants(q),i=stress(q.word);
  assert.equal(a.length,vowels(q.word).length);assert.equal(a.filter(x=>x.verno).length,1);
  assert.ok(verno(q,i));for(const j of vowels(q.word))if(j!==i)assert.equal(verno(q,j),false);
  if(i===vowels(q.word)[0])first++;else if(i===vowels(q.word).at(-1))last++;else middle++;
  assert.ok(poyasnenie(q).length>15);
 }
 assert.ok(first>40&&last>40&&middle>40);
});
test('Режимы и выбор без повторяющихся форм',()=>{
 for(const [mode] of REZHIMY){const a=vzyat(mode,20,()=>.27);assert.ok(a.length>0&&a.length<=20);assert.equal(new Set(a.map(q=>q.word)).size,a.length);
 if(mode==='ege')assert.ok(a.every(q=>q.source==='F'));if(GROUPS.some(g=>g[0]===mode))assert.ok(a.every(q=>q.group===mode));}
});
test('60 ошибок: исходная словоформа сохранена, неверное ударение действительно отличается',()=>{
 assert.equal(OSHIBKI.length,60);assert.equal(new Set(OSHIBKI.map(x=>x[0])).size,60);
 for(const [a,b] of OSHIBKI){assert.ok(SLOVA.some(q=>q.word===a),a);assert.equal(normal(a),normal(b),b);assert.notEqual(stress(a),stress(b));assert.ok(!VARIANTY[normal(a)],a);}
});
test('Пояснения к исключениям, ё и формам',()=>{
 const get=w=>najti(w).slova[0];
 assert.equal(udarnyySlog('каталОг'),3);
 assert.match(poyasnenie(get('клала')),/исключение/);
 assert.match(poyasnenie(get('свекла')),/ё/);
 assert.match(poyasnenie(get('началА')),/прошедшего времени/);
 assert.match(poyasnenie(get('сверлит')),/ФИПИ 2026/);
});
test('План: 300 разных слов; три независимых набора по 30 слов',()=>{
 assert.equal(PLAN.length,300);assert.equal(new Set(PLAN.map(q=>normal(q.word))).size,300);
 assert.deepEqual(PRACTICE.map(x=>x.length),[30,30,30]);
 assert.equal(new Set(PRACTICE.flat().map(q=>normal(q.word))).size,90);
});
