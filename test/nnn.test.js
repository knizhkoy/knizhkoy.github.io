import test from 'node:test';
import assert from 'node:assert/strict';
import {dictionary,lookup,guide,round,task} from '../site/js/engine/nnn.js';

const check=(letters,words)=>words.split('|').forEach(s=>assert.equal(lookup(s).match?.letters,letters,s));
test('450 самостоятельных заданий',()=>{
  assert.equal(dictionary.length,450);
  assert.equal(new Set(dictionary.map(q=>q.mask)).size,450);
  for(const q of dictionary){
    assert.equal(q.mask.replace('…',q.letters.toLowerCase()),q.phrase);
    assert.equal(lookup(q.mask).match,q);
    assert.ok(q.steps.length>=2 && q.rule.length>20);
  }
});
test('суффиксы и стык',()=>{
  check('Н','песчаный|лебединый|серебряный|юный');
  check('НН','станционный|осенний|карманный|соломенный');
});
test('исключения и ввод без ё',()=>{
  check('Н','ВЕТРЕННЫЙ|жеваный|раненый|кованый');
  check('НН','безветренный|стекля_ый|оловянный|деревянный|нечаянный|желанный');
});
test('зависимые слова',()=>{
  check('Н','жаренная картошка|вязаный шарф|крашеный забор');
  check('НН',' Жареная   в масле картошка!|вязанный бабушкой шарф|раненный в руку|кованный мастером сундук');
});
test('вид, приставки, суффиксы',()=>{
  check('Н','некрашеный|незваный');
  check('НН','решенный|связанный|маринованный|корчеванный');
});
test('краткие формы и контекст',()=>{
  assert.deepEqual(lookup('воспита_а').variants.map(x=>x.letters),['Н','НН']);
  check('Н','письмо написано|встреча организована классом');
  check('НН','речь торжественна|ученица рассеянна');
});
test('производные',()=>{
  check('Н','ветреность|юность|путано');
  check('НН','рассеянно|медленно|искренность|ценность');
});
test('вопросы вместо угадывания',()=>{
  assert.ok(lookup('неизвестное сочетание').unknown);
  for(const [path,result] of [['1','Н'],['011','НН'],['0010','Н'],['00010000','Н'],['000101','НН'],['00011001','НН'],['0001001','НН'],['000011','Н'],['0000101','НН'],['00000','']])
    assert.equal(guide([...path].map(x=>x==='1')).letters,result,path);
});
test('подсказки',()=>{
  for(const s of ['','0','−','-','2,5','1/3','9'.repeat(150),'<script>']) assert.ok(lookup(s).error);
  assert.equal(lookup('стекляная').model.word,'стеклянный');
});
test('в каждом задании один ответ и возможны оба порядка',()=>{
  assert.equal(new Set(round()).size,10);
  for(const q of dictionary) {
    const a=task(q,false).v,b=task(q,true).v;
    assert.equal(a.filter(v=>v.verno).length,1);
    assert.equal(a[0].verno,b[1].verno);
    assert.ok(a.every(v=>v.h.includes(q.rule)));
  }
});
