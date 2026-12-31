import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KLUCHI_PREDMETOV,
  perevesti,
  perevestiBazu,
  PREDMETY,
  proveritShkaly,
  razborCeloe,
  skolkoNuzhno,
  slovoBall,
  sobratPervichnyy,
  summaDlyaPostupleniya,
} from '../site/js/engine/balege.js';

test('все шкалы монотонны, 0 → 0, максимум → 100, задания сходятся с максимумом', () => {
  assert.deepEqual(proveritShkaly(), []);
});

test('контрольные точки официальных шкал 2026 года', () => {
  assert.equal(perevesti('russkiy', 10).testovyy, 24);
  assert.equal(perevesti('russkiy', 15).testovyy, 36);
  assert.equal(perevesti('russkiy', 40).testovyy, 73);
  assert.equal(perevesti('russkiy', 50).testovyy, 100);
  assert.equal(perevesti('matematika', 5).testovyy, 27);
  assert.equal(perevesti('matematika', 12).testovyy, 70);
  assert.equal(perevesti('matematika', 23).testovyy, 92);
  assert.equal(perevesti('matematika', 30).testovyy, 100);
  assert.equal(perevesti('matematika', 32).testovyy, 100);
  assert.equal(perevesti('informatika', 29).testovyy, 100);
  assert.equal(perevesti('obshchestvo', 58).testovyy, 100);
});

test('ошибки ввода в perevesti обрабатываются словами без NaN', () => {
  assert.ok(perevesti('russkiy', null).oshibka);
  assert.ok(perevesti('russkiy', -1).oshibka);
  assert.ok(perevesti('russkiy', 51).oshibka);
  assert.ok(perevesti('russkiy', NaN).oshibka);
  assert.ok(perevesti('net', 10).oshibka);
});

test('ступени 60, 70, 80, 90 считаются точно', () => {
  const r = perevesti('russkiy', 40);
  assert.equal(r.testovyy, 73);
  assert.equal(r.stupeni.find((s) => s.cel === 60).dostignuto, true);
  assert.equal(r.stupeni.find((s) => s.cel === 70).dostignuto, true);
  const s80 = r.stupeni.find((s) => s.cel === 80);
  assert.equal(s80.nuzhnoPerv, 43);
  assert.equal(s80.ostalos, 3);
  assert.equal(r.stupeni.find((s) => s.cel === 90).nuzhnoPerv, 47);
});

test('базовая математика переводится в отметку 2–5', () => {
  assert.equal(perevestiBazu(0).ocenka, 2);
  assert.equal(perevestiBazu(6).ocenka, 2);
  assert.equal(perevestiBazu(7).ocenka, 3);
  assert.equal(perevestiBazu(12).ocenka, 4);
  assert.equal(perevestiBazu(17).ocenka, 5);
  assert.equal(perevestiBazu(21).ocenka, 5);
  assert.ok(perevestiBazu(22).oshibka);
});

test('сбор первичного балла по заданиям', () => {
  const ruMax = PREDMETY.russkiy.zadaniya.map(([, b]) => b);
  const r = sobratPervichnyy('russkiy', ruMax);
  assert.equal(r.pervichnyy, 50);
  assert.equal(r.testovyy, 100);
  const maZero = PREDMETY.matematika.zadaniya.map(() => 0);
  assert.equal(sobratPervichnyy('matematika', maZero).testovyy, 0);
});

test('300 случайных сумм для поступления', () => {
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (let i = 0; i < 300; i++) {
    const k = rnd() < 0.3 ? 4 : 3;
    const b1 = Math.floor(rnd() * 101);
    const b2 = Math.floor(rnd() * 101);
    const b3 = Math.floor(rnd() * 101);
    const b4 = k === 4 ? Math.floor(rnd() * 101) : null;
    const id = Math.floor(rnd() * 11);
    const proh = Math.floor(rnd() * (k * 100 + 11));
    const r = summaDlyaPostupleniya([b1, b2, b3, b4], id, proh);
    const expected = b1 + b2 + b3 + (b4 ?? 0) + id;
    assert.equal(r.summa, expected);
    assert.equal(r.raznica, expected - proh);
  }
});

test('ограничение индивидуальных достижений и минимум трёх предметов', () => {
  assert.ok(summaDlyaPostupleniya([70, 80, null, null], 5, 200).oshibka);
  assert.ok(summaDlyaPostupleniya([70, 80, 90, null], 11, 200).oshibka);
  assert.ok(summaDlyaPostupleniya([70, 80, 101, null], 0, 200).oshibka);
});

test('расчёт необходимого балла на третьем предмете', () => {
  assert.equal(skolkoNuzhno(240, 81, 76, 5).nuzhno, 78);
  assert.equal(skolkoNuzhno(150, 80, 80, 5).status, 'uzhe');
  assert.equal(skolkoNuzhno(290, 80, 80, 0).status, 'nemogno');
});

test('склонение слова «балл», разбор целого и количество предметов', () => {
  assert.equal(slovoBall(1), 'балл');
  assert.equal(slovoBall(2), 'балла');
  assert.equal(slovoBall(5), 'баллов');
  assert.equal(slovoBall(11), 'баллов');
  assert.equal(slovoBall(21), 'балл');
  assert.equal(razborCeloe(' 40 '), 40);
  assert.equal(razborCeloe(''), null);
  assert.ok(Number.isNaN(razborCeloe('12,5')));
  assert.equal(KLUCHI_PREDMETOV.length, 12);
});
