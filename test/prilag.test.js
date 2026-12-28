import test from 'node:test';
import assert from 'node:assert/strict';
import { slovar, najti, stroki, podskazka, zadaniya, seriya } from '../site/js/engine/prilag.js';

// Независимые образцы в порядке И, Р, Д, В (неодуш.), Т, П.
const tipi = [
 ['новый','новая новое новые нового новой новых новому новым новую новом новыми'],
 ['синий','синяя синее синие синего синей синих синему синим синюю синем синими'],
 ['хороший','хорошая хорошее хорошие хорошего хорошей хороших хорошему хорошим хорошую хорошем хорошими'],
 ['большой','большая большое большие большого большой больших большому большим большую большом большими'],
 ['тихий','тихая тихое тихие тихого тихой тихих тихому тихим тихую тихом тихими'],
 ['лисий','лисья лисье лисьи лисьего лисьей лисьих лисьему лисьим лисью лисьем лисьими'],
 ['мамин','мамина мамино мамины маминого маминой маминых маминому маминым мамину мамином мамиными']
];
test('Для каждого слова сверяем 24 клетки с образцом и проверяем одушевлённость', () => {
  assert.ok(slovar.length >= 300);
  assert.equal(new Set(slovar.map(x => x.slovo)).size, slovar.length);
  const used = new Set();
  for (const x of slovar) {
    const w = x.slovo;
    const n = /ин$/.test(w) ? 6 : /^(лисий|волчий|заячий|медвежий|беличий|барсучий|олений|рысий|кошачий|собачий|телячий|коровий|бычий|козий|овечий|птичий)$/.test(w) ? 5 :
      /[гкх]..$/.test(w) ? 4 : /[шжчщ]ой$/.test(w) ? 3 : /[жшчщ]ий$/.test(w) ? 2 : /ий$/.test(w) ? 1 : 0;
    used.add(n);
    const [obrazec, ryad] = tipi[n];
    const len = n === 6 ? 0 : 2;
    const [f,s,p,r,z,h,d,m,u,l,t] = ryad.split(' ').map(v =>
      w.substring(0,w.length-len) + v.slice(obrazec.length-len));
    const a = [[w,f,s,p],[r,z,r,h],[d,z,d,m],[w,u,s,p],[m,z,m,t],[l,z,l,h]];
    assert.deepEqual(stroki(x,false),a,w);
    a[3] = [r,u,s,h];
    assert.deepEqual(stroki(x,true),a,w);
    for (const v of a.flat()) assert.equal(najti(v)?.slovo,w,v);
  }
  assert.equal(used.size,7);
});
test('Особые написания', () => {
  for (const [v,w] of Object.entries({строгим:'строгий',горячего:'горячий',летнюю:'летний',свежем:'свежий',волчьими:'волчий',заячьей:'заячий',папину:'папин',русского:'русский',глухие:'глухой',птичьем:'птичий'}))
    assert.equal(najti(v).slovo,w);
});
test('Краткие формы во всех родах и во множественном числе', () => {
  for (const [w, a] of Object.entries({синий:'син синя сине сини',свежий:'свеж свежа свежо свежи',лёгкий:'лёгок легка легко легки',добрый:'добр добра добро добры',сильный:'силён сильна сильно сильны',длинный:'длинен длинна длинно длинны',высокий:'высок высока высоко высоки'}))
    assert.equal(najti(w).kr.join(' '),a);
  for (const x of slovar) {
    assert.equal(x.kr.length, x.razryad || ['большой','маленький'].includes(x.slovo) ? 0 : 4);
    assert.ok(!/[жшчщ]ь$/.test(x.kr[0]));
  }
});
test('Разряды в сочетаниях и нормализация', () => {
  assert.equal(najti('  ТЕПЛЫЙ ').raz,'качественное');
  assert.equal(najti('школьный двор').raz,'относительное');
  assert.equal(najti('лисья').raz,'притяжательное');
  assert.equal(najti('деревя́нный').slovo,'деревянный');
});
test('Сочетания из объяснений и разбора', () => {
  for (const [w, a, b, form] of [
    ['бабушкин',0,1,'бабушкина'], ['глиняный',0,1,'глиняная'],
    ['высокий',4,3,'высокими'], ['зимний',2,0,'зимнему'],
    ['сладкий',4,0,'сладким'], ['цветной',4,3,'цветными'],
    ['высокий',4,0,'высоким'], ['старый',2,0,'старому'],
    ['вечерний',4,2,'вечерним'], ['вечерний',5,2,'вечернем'],
    ['лесной',4,3,'лесными'], ['новый',2,1,'новой'],
    ['синий',0,1,'синяя'], ['зелёный',3,1,'зелёную']
  ]) assert.equal(najti(w).forms[a][b],form);
  for (const [w,s] of [['белый','белого белую белое белых'],['мамин','маминого мамину мамино маминых']])
    assert.equal(stroki(najti(w),true)[3].join(' '),s);
  for (const v of ['тихо','сладок','высок','горяч','узка','светел','светлы','свеж'])
    assert.ok(najti(v).kr.includes(v));
});
test('Подсказки при ошибке', () => {
  for (const v of ['', '  ', '0','−','-1','1,2','3/4','9'.repeat(300),'синеквадратный','<svg>','constructor']) {
    assert.equal(najti(v),undefined);
    assert.match(podskazka(v),/слово|словаре|прилагательное/);
  }
});
test('Банк заданий, подсказки и выбор без повторов', () => {
  assert.ok(new Set(zadaniya.map(q => q.pole)).size >= 80);
  for (const q of zadaniya) {
    assert.equal(q.v.filter(v => v.verno).length,1);
    assert.equal(q.v.find(v => v.verno).t,q.x.raz);
    assert.ok(q.v.every(v => v.h.length > 15) && q.itog.includes(q.x.fraza));
  }
  for (const j of [0,1,2]) assert.equal(new Set(zadaniya.filter(q=>q.x.razryad===j).map(q=>q.v.findIndex(v=>v.verno))).size,3);
  const a = seriya();
  assert.equal(new Set(a).size,10);
  assert.equal(new Set(a.map(q=>q.x.raz)).size,3);
});
