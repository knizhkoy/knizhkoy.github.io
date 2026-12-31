// Автотесты банка вопросов и движка «Тесты по обществознанию».
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  otmetka,
  sklonitBall,
  sklonitVopros,
  sobratKontrolnuyu,
  SUZHDENIYA,
  SUZHDENIYA_VAR,
  TEMY,
  VSE_VOPROSY,
  vybratSuzhdeniya,
  vybratVoprosy,
} from '../site/js/engine/testobsh.js';

const RAZRESHENNYE_IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
const ZAPRET_PRIPISKI = /(\([^)]*(по закону|в обществе|по формуле|неверно|верно|ошибка|правильно)[^)]*\)|\b(по закону|в обществе|по формуле)\s*$)/i;

test('в банке ровно 12 тем по 25 вопросов (всего 300) и 80 пар суждений', () => {
  assert.equal(TEMY.length, 12);
  assert.equal(VSE_VOPROSY.length, 300);
  for (const t of TEMY) {
    const cnt = VSE_VOPROSY.filter((q) => q.tema === t.id).length;
    assert.equal(cnt, 25, `тема ${t.id}: ожидали 25, получили ${cnt}`);
  }
  assert.equal(SUZHDENIYA.length, 80);
  assert.equal(SUZHDENIYA_VAR.length, 4);
});

test('нет повторов вопросов, 4 уникальных варианта, объяснения не пустые', () => {
  const voprosySet = new Set();
  for (const [i, q] of VSE_VOPROSY.entries()) {
    const normV = q.v.trim().toLowerCase().replace(/\s+/g, ' ');
    assert.ok(!voprosySet.has(normV), `повтор вопроса #${i}: ${q.v}`);
    voprosySet.add(normV);

    assert.equal(q.var.length, 4, `вопрос #${i}: должно быть 4 варианта`);
    const vSet = new Set(q.var.map((x) => x.trim().toLowerCase().replace(/\s+/g, ' ')));
    assert.equal(vSet.size, 4, `вопрос #${i}: повторяются варианты: ${q.var.join(' | ')}`);

    assert.ok(q.p >= 0 && q.p <= 3 && Number.isInteger(q.p), `вопрос #${i}: неверный индекс ответа`);
    assert.ok(typeof q.ob === 'string' && q.ob.trim().length >= 10, `вопрос #${i}: пустое или слишком короткое объяснение`);
  }
});

test('нет мусорных приписок в скобках или в конце вариантов', () => {
  for (const [i, q] of VSE_VOPROSY.entries()) {
    for (const [j, opt] of q.var.entries()) {
      assert.ok(!ZAPRET_PRIPISKI.test(opt), `вопрос #${i}, вариант #${j}: мусорная приписка «${opt}»`);
      assert.ok(!/\([^)]*неверн|верн[^)]*\)/i.test(opt), `вопрос #${i}, вариант #${j}: подсказка в скобках «${opt}»`);
      assert.ok(!opt.includes('\u2014'), `вопрос #${i}, вариант #${j}: длинное тире «${opt}»`);
    }
    assert.ok(!q.v.includes('\u2014'), `вопрос #${i}: длинное тире в вопросе`);
    assert.ok(!q.ob.includes('\u2014'), `вопрос #${i}: длинное тире в объяснении`);
  }
  for (const [i, s] of SUZHDENIYA.entries()) {
    assert.ok(!s.a.includes('\u2014') && !s.b.includes('\u2014') && !s.ob.includes('\u2014'), `суждение #${i}: длинное тире`);
    assert.ok(s.p >= 0 && s.p <= 3, `суждение #${i}: неверный ответ`);
    assert.ok(s.ob.trim().length >= 8, `суждение #${i}: пустое объяснение`);
  }
});

test('позиции верного ответа распределены поровну, самый длинный вариант верен не чаще трети', () => {
  const pos = [0, 0, 0, 0];
  let samyyDlinnyy = 0;
  for (const q of VSE_VOPROSY) {
    pos[q.p]++;
    const lens = q.var.map((x) => x.trim().length);
    const maxLen = Math.max(...lens);
    if (lens[q.p] === maxLen && lens.filter((l) => l === maxLen).length === 1) samyyDlinnyy++;
  }
  for (let i = 0; i < 4; i++) {
    assert.ok(pos[i] >= 65 && pos[i] <= 85, `позиция ${i}: ${pos[i]} (должно быть примерно поровну)`);
  }
  assert.ok(samyyDlinnyy <= Math.floor(VSE_VOPROSY.length / 3), `самый длинный вариант верен ${samyyDlinnyy} раз (максимум ${Math.floor(VSE_VOPROSY.length / 3)})`);
});

test('выборка вопросов, суждений и контрольная без повторов между вариантами', () => {
  const v1 = vybratVoprosy('pravo', 10, 5);
  assert.equal(v1.length, 10);
  assert.equal(new Set(v1.map((x) => x.v)).size, 10);

  const s1 = vybratSuzhdeniya(12, 3);
  assert.equal(s1.length, 12);
  assert.equal(new Set(s1.map((x) => x.a)).size, 12);

  const k = sobratKontrolnuyu('ekonomika', 5, 4, 2);
  assert.equal(k.varianty.length, 4);
  const vseV = k.varianty.flatMap((vr) => vr.zadaniya.map((z) => z.v));
  assert.equal(vseV.length, 20);
  assert.equal(new Set(vseV).size, 20, 'в 4 вариантах по 5 вопросов не должно быть повторов (в теме 25 вопросов)');
});

test('отметки и склонения работают верно', () => {
  assert.equal(otmetka(10, 10).ball, 5);
  assert.equal(otmetka(8, 10).ball, 4);
  assert.equal(otmetka(5, 10).ball, 3);
  assert.equal(otmetka(2, 10).ball, 2);
  assert.equal(sklonitVopros(1), '1 вопрос');
  assert.equal(sklonitVopros(3), '3 вопроса');
  assert.equal(sklonitVopros(5), '5 вопросов');
  assert.equal(sklonitVopros(11), '11 вопросов');
  assert.equal(sklonitBall(1), '1 балл');
  assert.equal(sklonitBall(4), '4 балла');
  assert.equal(sklonitBall(12), '12 баллов');
});
