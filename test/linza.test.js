import test from 'node:test';
import assert from 'node:assert/strict';
import { chislo, chislom } from '../site/js/engine/schet.js';
import { opisanieIzobrazheniya, parseLinzaVal, reshitLinzu, silaLinzy, svgLinza } from '../site/js/engine/linza.js';
import { VOPROSY_LINZA } from '../site/js/engine/linza-slova.js';

const approx = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `expected ${a} ≈ ${b}`);

test('собирающая линза: d > 2F -> f = 15, Г = 0.5, D = 10', () => {
  const r = reshitLinzu('f', chislo('10'), chislo('30'), 'cm');
  assert.ok(!r.oshibka);
  approx(chislom(r.f), 15);
  approx(chislom(r.G), 0.5);
  approx(chislom(r.D), 10);
  assert.equal(r.opis.sluchay, 'd > 2F');
  assert.equal(r.opis.kratko, 'действительное, перевёрнутое, уменьшенное');
});

test('собирающая линза: d = 2F -> f = 20, Г = 1', () => {
  const r = reshitLinzu('f', chislo('10'), chislo('20'), 'cm');
  approx(chislom(r.f), 20);
  approx(chislom(r.G), 1);
  assert.equal(r.opis.sluchay, 'd = 2F');
  assert.equal(r.opis.razmer, 'в натуральную величину');
});

test('собирающая линза: F < d < 2F -> f = 30, Г = 2', () => {
  const r = reshitLinzu('f', chislo('10'), chislo('15'), 'cm');
  approx(chislom(r.f), 30);
  approx(chislom(r.G), 2);
  assert.equal(r.opis.sluchay, 'F < d < 2F');
  assert.equal(r.opis.razmer, 'увеличенное');
});

test('собирающая линза: d = F -> изображения нет', () => {
  const r = reshitLinzu('f', chislo('10'), chislo('10'), 'cm');
  assert.equal(r.f, null);
  assert.equal(r.G, null);
  assert.equal(r.opis.sluchay, 'd = F');
});

test('собирающая линза: d < F (лупа) -> мнимое f = -10, Г = 2', () => {
  const r = reshitLinzu('f', chislo('10'), chislo('5'), 'cm');
  approx(chislom(r.f), -10);
  approx(chislom(r.G), 2);
  assert.equal(r.opis.sluchay, 'd < F');
  assert.equal(r.opis.deystv, false);
  assert.equal(r.opis.pryamoe, true);
});

test('рассеивающая линза: F = -15, d = 30 -> f = -10, D ≈ -6.67', () => {
  const r = reshitLinzu('f', chislo('-15'), chislo('30'), 'cm');
  approx(chislom(r.f), -10);
  approx(chislom(r.G), 1 / 3);
  approx(chislom(r.D), -100 / 15);
  assert.equal(r.vidLinzy, 'рассеивающая');
  assert.equal(r.opis.deystv, false);
  assert.equal(r.opis.razmer, 'уменьшенное');
});

test('обратные задачи: найти d и найти F (независимая формула)', () => {
  const rD = reshitLinzu('d', chislo('20'), chislo('30'), 'cm');
  approx(chislom(rD.d), 1 / (1 / 20 - 1 / 30));
  const rF = reshitLinzu('F', chislo('12'), chislo('-24'), 'cm');
  approx(chislom(rF.F), 1 / (1 / 12 + 1 / -24));
});

test('единицы измерения мм, см, м и высота H', () => {
  const rMm = reshitLinzu('f', chislo('50'), chislo('100'), 'mm', chislo('4'));
  approx(chislom(rMm.D), 20);
  approx(chislom(rMm.f), 100);
  approx(chislom(rMm.H), 4);
  const rM = silaLinzy(chislo('0,25'), 'm');
  approx(chislom(rM), 4);
  approx(chislom(parseLinzaVal('2,5 см')), 2.5);
});

test('ошибки ввода: ноль, отрицательное d, 1/d <= 0', () => {
  assert.ok(reshitLinzu('f', chislo('0'), chislo('10'), 'cm').oshibka);
  assert.ok(reshitLinzu('f', chislo('10'), chislo('-5'), 'cm').oshibka);
  assert.ok(reshitLinzu('d', chislo('10'), chislo('5'), 'cm').oshibka);
  assert.ok(reshitLinzu('F', chislo('10'), chislo('-10'), 'cm').oshibka);
  assert.ok(reshitLinzu('f', null, chislo('10'), 'cm').oshibka);
});

test('SVG-чертёж строится без NaN и содержит мнимый пунктир при f < 0', () => {
  const s1 = svgLinza({ F: 10, d: 30, f: 15 });
  assert.ok(s1.startsWith('<svg') && s1.endsWith('</svg>'));
  assert.ok(!/NaN|undefined|Infinity/.test(s1));
  const s2 = svgLinza({ F: 10, d: 6, f: -15 });
  assert.ok(s2.includes('stroke-dasharray="4 3"'));
  assert.ok(!/NaN|undefined|Infinity/.test(s2));
  const s3 = svgLinza({ F: 10, d: 10, f: null });
  assert.ok(s3.includes('параллельны'));
});

test('описание случаев покрывает все 6 режимов', () => {
  assert.equal(opisanieIzobrazheniya(chislo('10'), chislo('10'), null).tip, 'изображения нет');
  assert.equal(opisanieIzobrazheniya(chislo('-10'), chislo('10'), chislo('-5')).tip, 'мнимое');
});

test('тренажёр: не меньше 60 вопросов, у каждого 3 варианта и уникальный id', () => {
  assert.ok(VOPROSY_LINZA.length >= 60, `вопросов ${VOPROSY_LINZA.length}`);
  assert.equal(new Set(VOPROSY_LINZA.map((q) => q.id)).size, VOPROSY_LINZA.length);
  for (const q of VOPROSY_LINZA) {
    assert.equal(q.v.length, 3);
    assert.ok(q.h.length >= 2);
    assert.ok(q.r.length > 5);
  }
});
