// Тесты движка и банка вопросов «Тесты 5 класс» (без podklyuchenie.json и без sborka).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ocenka,
  PREDMETY,
  proverit,
  proveritBank,
  rng,
  sklonenie,
  sobratKontrolnuyu,
  temaImya,
  vernayaBukva,
  vernyyTekst,
  vybratVoprosy,
} from '../site/js/engine/test5.js';
import { geografiya, istoriya } from '../site/js/engine/test5-slova-a.js';
import { literatura, russkiy } from '../site/js/engine/test5-slova-b.js';
import { angliyskiy, biologiya, matematika } from '../site/js/engine/test5-slova-c.js';

const BANK = { istoriya, russkiy, biologiya, geografiya, matematika, literatura, angliyskiy };

test('общий объём вопросов и разбивка по предметам', () => {
  const total = Object.values(BANK).reduce((s, a) => s + a.length, 0);
  assert.ok(total >= 380, `ожидалось >= 380, получено ${total}`);
  assert.equal(istoriya.length, 100);
  assert.equal(russkiy.length, 80);
  assert.equal(biologiya.length, 60);
  assert.equal(geografiya.length, 60);
  assert.equal(matematika.length, 60);
  assert.equal(literatura.length, 30);
  assert.equal(angliyskiy.length, 40);
});

test('целостность банка: без повторов, пустых полей, перекоса и длинных тире', () => {
  const errs = proveritBank(BANK);
  assert.deepEqual(errs, []);
});

test('каждая тема из PREDMETY заполнена вопросами', () => {
  for (const p of PREDMETY) {
    const arr = BANK[p.id];
    for (const [tid] of p.temy) {
      const n = arr.filter((q) => q.t === tid).length;
      assert.ok(n >= 20, `${p.id}/${tid}: мало вопросов (${n})`);
    }
  }
});

test('проверка ответов: одиночный, выбор двух и порядок', () => {
  const q1 = { q: '2+2', v: ['3', '4', '5', '6'], o: 1, h: '4' };
  assert.equal(proverit(q1, 1), true);
  assert.equal(proverit(q1, 0), false);
  const q2 = { tip: 'dva', q: 'Чётные', v: ['1', '2', '3', '4'], o: [1, 3], h: '2 и 4' };
  assert.equal(proverit(q2, [3, 1]), true);
  assert.equal(proverit(q2, [1, 2]), false);
  assert.equal(proverit(q2, [1]), false);
  const q3 = { tip: 'poryadok', q: 'Порядок', v: ['В', 'А', 'Б', 'Г'], o: [1, 2, 0, 3], h: 'АБВГ' };
  assert.equal(proverit(q3, [1, 2, 0, 3]), true);
  assert.equal(proverit(q3, [1, 0, 2, 3]), false);
  assert.equal(vernayaBukva(q1), 'Б');
  assert.equal(vernayaBukva(q2), 'Б, Г');
  assert.equal(vernyyTekst(q1), '4');
});

test('отметка и словесный итог по числу верных', () => {
  assert.equal(ocenka(10, 10).ball, 5);
  assert.equal(ocenka(9, 10).ball, 5);
  assert.equal(ocenka(8, 10).ball, 4);
  assert.equal(ocenka(7, 10).ball, 4);
  assert.equal(ocenka(6, 10).ball, 3);
  assert.equal(ocenka(5, 10).ball, 3);
  assert.equal(ocenka(4, 10).ball, 2);
  assert.equal(ocenka(0, 0).ball, 2);
});

test('выбор вопросов по теме и склонения', () => {
  const r = rng(42);
  const sel = vybratVoprosy(istoriya, 'egipet', 10, r);
  assert.equal(sel.length, 10);
  assert.ok(sel.every((q) => q.t === 'egipet'));
  assert.equal(sklonenie(1, 'вопрос', 'вопроса', 'вопросов'), '1 вопрос');
  assert.equal(sklonenie(3, 'вопрос', 'вопроса', 'вопросов'), '3 вопроса');
  assert.equal(sklonenie(5, 'вопрос', 'вопроса', 'вопросов'), '5 вопросов');
  assert.equal(sklonenie(11, 'вопрос', 'вопроса', 'вопросов'), '11 вопросов');
  assert.equal(temaImya('istoriya', 'egipet'), 'Древний Египет');
});

test('сборка вариантов контрольной воспроизводима по номеру партии', () => {
  const a = sobratKontrolnuyu(matematika, { tema: 'vse', skolko: 10, varianty: 3, nomer: 7 });
  const b = sobratKontrolnuyu(matematika, { tema: 'vse', skolko: 10, varianty: 3, nomer: 7 });
  assert.equal(a.length, 3);
  assert.deepEqual(a, b);
  for (const v of a) {
    assert.equal(v.voprosy.length, 10);
    for (const q of v.voprosy) assert.ok(proverit(q, q.o));
  }
});

test('имена в вопросах только из разрешённого списка', () => {
  const zapret = /(^|[^А-Яа-яЁё])(Вася|Маша|Даша|Саша|Женя|Настя|Аня|Дима|Сергей|Андрей|Максим|Артём)([^А-Яа-яЁё]|$)/;
  for (const [k, arr] of Object.entries(BANK)) {
    for (const q of arr) {
      assert.ok(!zapret.test(`${q.q} ${q.v.join(' ')} ${q.h} ${q.f || ''}`), `${k}: лишнее имя в «${q.q}»`);
    }
  }
});
