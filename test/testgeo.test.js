import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  TEMY,
  VSE_VOPROSY,
  ocenka,
  raschetZadachi,
  sklonit,
  sobratKontrolnuyu,
  sobratTest,
} from '../site/js/engine/testgeo.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('банк содержит 12 тем по 30 вопросов (360 всего)', () => {
  assert.equal(TEMY.length, 12);
  assert.equal(VSE_VOPROSY.length, 360);
  for (const t of TEMY) {
    const k = VSE_VOPROSY.filter((x) => x.t === t.id).length;
    assert.equal(k, 30, `Тема ${t.id} содержит ${k} вопросов вместо 30`);
  }
});

test('каждый вопрос имеет 4 уникальных варианта и непустое пояснение', () => {
  const seenQ = new Set();
  for (const q of VSE_VOPROSY) {
    assert.ok(q.q && q.q.trim().length > 10, `Пустой или короткий вопрос: ${q.q}`);
    assert.ok(q.e && q.e.trim().length > 10, `Пустое пояснение к вопросу: ${q.q}`);
    assert.equal(q.v.length, 4, `Не 4 варианта: ${q.q}`);
    assert.ok(Number.isInteger(q.o) && q.o >= 0 && q.o <= 3, `Неверный индекс ответа: ${q.q}`);
    const keyQ = q.q.toLowerCase().replace(/\s+/g, ' ').trim();
    assert.ok(!seenQ.has(keyQ), `Повтор вопроса: ${q.q}`);
    seenQ.add(keyQ);
    const norm = q.v.map((s) => s.toLowerCase().replace(/\s+/g, ' ').trim());
    assert.equal(new Set(norm).size, 4, `Повтор вариантов в вопросе: ${q.q}`);
  }
});

test('в вариантах нет мусорных приписок в скобках и слов-подсказок', () => {
  const musor = /\b(по формуле|в природе|на карте)\b/i;
  for (const q of VSE_VOPROSY) {
    for (const [i, opt] of q.v.entries()) {
      assert.ok(!/\([^)]+\)/.test(opt), `Скобки в варианте ${i} вопроса «${q.q}»: ${opt}`);
      if (i !== q.o) {
        assert.ok(!musor.test(opt), `Мусорная приписка в неверном варианте «${q.q}»: ${opt}`);
      }
    }
  }
});

test('позиции верных ответов распределены ровно и длинный вариант не выдаёт ответ', () => {
  const pos = [0, 0, 0, 0];
  let longestCorrect = 0;
  for (const q of VSE_VOPROSY) {
    pos[q.o]++;
    const lens = q.v.map((s) => s.length);
    const maxL = Math.max(...lens);
    if (q.v[q.o].length === maxL && lens.filter((l) => l === maxL).length === 1) {
      longestCorrect++;
    }
  }
  for (let i = 0; i < 4; i++) {
    assert.ok(pos[i] >= 80 && pos[i] <= 100, `Перекос позиции ${i}: ${pos[i]}`);
  }
  assert.ok(longestCorrect <= VSE_VOPROSY.length / 3, `Самый длинный вариант верен слишком часто: ${longestCorrect}`);
});

test('длинного тире нет в вопросах и движке', () => {
  for (const f of ['testgeo.js', 'testgeo-q1.js', 'testgeo-q2.js', 'testgeo-q3.js', 'testgeo-q4.js']) {
    const s = readFileSync(join(ROOT, 'site/js/engine', f), 'utf8');
    assert.ok(!s.includes('—'), `Найдено длинное тире в ${f}`);
  }
});

test('sobratTest возвращает нужное число вопросов без повторов', () => {
  const a = sobratTest({ tema: 'zemlya', skolko: 10, zerno: 42 });
  assert.equal(a.length, 10);
  assert.equal(new Set(a.map((x) => x.q)).size, 10);
  const b = sobratTest({ tema: 'vse', skolko: 20, zerno: 7 });
  assert.equal(b.length, 20);
  assert.equal(new Set(b.map((x) => x.q)).size, 20);
});

test('sobratKontrolnuyu не повторяет вопросы между вариантами при достаточном банке', () => {
  const k = sobratKontrolnuyu({ tema: 'voda', skolko: 7, variantov: 4, zerno: 5 });
  assert.equal(k.length, 4);
  const vse = k.flatMap((v) => v.voprosy.map((x) => x.q));
  assert.equal(vse.length, 28);
  assert.equal(new Set(vse).size, 28);
});

test('raschetZadachi строит 40 детерминированных и верных задач', () => {
  const z1 = raschetZadachi(13);
  const z2 = raschetZadachi(13);
  assert.equal(z1.length, 40);
  assert.deepEqual(z1, z2);
  for (const z of z1) {
    assert.ok(Number.isFinite(z.otvet), `Нечисловой ответ в задаче ${z.n}`);
    assert.ok(z.razbor && z.razbor.length > 5, `Нет разбора в задаче ${z.n}`);
    if (z.tip === 'Температура с высотой') {
      const m = z.q.match(/\+(\d+).*?(\d+)\s*км/);
      assert.ok(m, `Не распознан текст температуры: ${z.q}`);
      assert.equal(z.otvet, Number(m[1]) - Number(m[2]) * 6);
    } else if (z.tip === 'Градусная сетка') {
      const m = z.q.match(/(\d+)°.*?(\d+)°/);
      assert.ok(m, `Не распознан текст широты: ${z.q}`);
      assert.equal(z.otvet, (Number(m[2]) - Number(m[1])) * 111);
    }
  }
});

test('оценка и склонения работают точно', () => {
  assert.equal(ocenka(9, 10).ball, 5);
  assert.equal(ocenka(7, 10).ball, 4);
  assert.equal(ocenka(5, 10).ball, 3);
  assert.equal(ocenka(4, 10).ball, 2);
  assert.equal(sklonit(1, 'вопрос', 'вопроса', 'вопросов'), 'вопрос');
  assert.equal(sklonit(3, 'вопрос', 'вопроса', 'вопросов'), 'вопроса');
  assert.equal(sklonit(5, 'вопрос', 'вопроса', 'вопросов'), 'вопросов');
  assert.equal(sklonit(11, 'вопрос', 'вопроса', 'вопросов'), 'вопросов');
});

test('размер файлов вопросов до 120 КБ и всех файлов сайта до 300 КБ', () => {
  const dir = join(ROOT, 'site/js/engine');
  for (const f of readdirSync(dir).filter((x) => x.startsWith('testgeo'))) {
    const st = statSync(join(dir, f));
    if (/^testgeo-q\d+\.js$/.test(f)) {
      assert.ok(st.size < 120 * 1024, `Файл вопросов ${f} превышает 120 КБ`);
    }
    assert.ok(st.size < 300 * 1024, `Файл ${f} превышает 300 КБ`);
  }
});
