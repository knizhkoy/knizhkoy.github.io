import test from 'node:test';
import assert from 'node:assert/strict';
import {
  reshitUgol,
  reshitPloshchad,
  opredelitVid,
  svgFigur,
  tochkiFig,
} from '../site/js/engine/chetyr.js';
import {
  VOPROSY,
  UTVERZHDENIYA,
  TABLICA_MOB,
  TABLICA_SVOYSTV,
} from '../site/js/engine/chetyr-slova.js';

test('углы произвольного четырёхугольника', () => {
  const r = reshitUgol('obshchiy', ['70', '110', '80']);
  assert.equal(r.oshibka, undefined);
  assert.deepEqual(r.angles, [70, 110, 80, 100]);
  assert.match(r.itog, /100°/);
});

test('углы: некорректный ввод возвращает подсказку без NaN', () => {
  const r1 = reshitUgol('obshchiy', ['100', '100', '170']);
  assert.ok(r1.oshibka);
  const r2 = reshitUgol('obshchiy', ['', '80', '90']);
  assert.ok(r2.oshibka);
  const r3 = reshitUgol('obshchiy', ['-10', '80', '90']);
  assert.ok(r3.oshibka);
  const r4 = reshitUgol('obshchiy', ['180', '60', '60']);
  assert.ok(r4.oshibka);
});

test('углы: параллелограмм, ромб, трапеции', () => {
  assert.deepEqual(reshitUgol('parallelogramm', ['65']).angles, [65, 115, 65, 115]);
  assert.deepEqual(reshitUgol('romb', ['50']).angles, [50, 130, 50, 130]);
  assert.deepEqual(reshitUgol('rb_trap', ['68']).angles, [68, 112, 112, 68]);
  assert.deepEqual(reshitUgol('pr_trap', ['60']).angles, [90, 90, 120, 60]);
  assert.ok(reshitUgol('pr_trap', ['90']).oshibka);
});

test('углы: вписанный четырёхугольник (2 угла и 1 угол)', () => {
  const r = reshitUgol('vpisannyy', ['75', '105']);
  assert.deepEqual(r.angles, [75, 105, 105, 75]);
  const rOne = reshitUgol('vpisannyy', ['82', '']);
  assert.deepEqual(rOne.angles, [82, null, 98, null]);
  assert.match(rOne.itog, /98°/);
});

test('площадь по диагоналям и углу между ними', () => {
  const r = reshitPloshchad('diag', ['10', '8', '30']);
  assert.equal(r.oshibka, undefined);
  assert.ok(Math.abs(r.S - 20) < 1e-6);
  const r2 = reshitPloshchad('diag', ['10', '6', '90']);
  assert.ok(Math.abs(r2.S - 30) < 1e-6);
  assert.ok(reshitPloshchad('diag', ['0', '8', '30']).oshibka);
});

test('площадь ромба по диагоналям и дробный ввод', () => {
  const r = reshitPloshchad('romb', ['12', '16']);
  assert.equal(r.S, 96);
  const r2 = reshitPloshchad('romb', ['7,5', '4']);
  assert.equal(r2.S, 15);
  const r3 = reshitPloshchad('romb', ['1/2', '8']);
  assert.equal(r3.S, 2);
});

test('площадь параллелограмма и трапеции', () => {
  assert.equal(reshitPloshchad('par', ['12', '5']).S, 60);
  assert.equal(reshitPloshchad('trap', ['14', '8', '5']).S, 55);
  assert.ok(reshitPloshchad('trap', ['14', '8', '-2']).oshibka);
});

test('площадь по формуле Брахмагупты (проверка независимой формулой)', () => {
  const [a, b, c, d] = [5, 6, 7, 8];
  const p = (a + b + c + d) / 2;
  const expected = Math.sqrt((p - a) * (p - b) * (p - c) * (p - d));
  const r = reshitPloshchad('brahm', ['5', '6', '7', '8']);
  assert.ok(Math.abs(r.S - expected) < 1e-9);
  assert.equal(r.okrugleno, true);
  assert.ok(reshitPloshchad('brahm', ['1', '2', '3', '10']).oshibka);
});

test('определение вида по свойствам', () => {
  assert.equal(opredelitVid({ dvePary: true, vseRavny: true, pryamoyUgol: true }).nazv, 'Квадрат');
  assert.equal(opredelitVid({ vseRavny: true, diagRavny: true }).nazv, 'Квадрат');
  assert.equal(opredelitVid({ dvePary: true, pryamoyUgol: true }).nazv, 'Прямоугольник');
  assert.equal(opredelitVid({ dvePary: true, diagRavny: true }).nazv, 'Прямоугольник');
  assert.equal(opredelitVid({ vseRavny: true }).nazv, 'Ромб');
  assert.equal(opredelitVid({ dvePary: true, diagPerp: true }).nazv, 'Ромб');
  assert.equal(opredelitVid({ dvePary: true }).nazv, 'Параллелограмм');
  assert.equal(opredelitVid({}).nazv, 'Произвольный четырёхугольник');
});

test('SVG-чертежи содержат вершины A, B, C, D и без NaN/undefined', () => {
  for (const vid of ['kvadrat', 'pryamougolnik', 'romb', 'parallelogramm', 'rb_trap', 'pr_trap', 'trap', 'vpisannyy', 'obshchiy']) {
    const svg = svgFigur({ pts: tochkiFig(vid), okruzhnost: vid === 'vpisannyy', diag: true });
    assert.ok(svg.startsWith('<svg'));
    assert.ok(!/NaN|undefined|null/.test(svg), `Ошибка в SVG для ${vid}`);
    for (const bukva of ['A', 'B', 'C', 'D']) {
      assert.ok(svg.includes(`>${bukva}<`), `Нет вершины ${bukva} для ${vid}`);
    }
  }
});

test('банк вопросов содержит ≥ 60 уникальных задач всех 6 тем', () => {
  assert.ok(VOPROSY.length >= 60, `Вопросов ${VOPROSY.length}, нужно ≥ 60`);
  const ids = new Set(VOPROSY.map((q) => q.id));
  assert.equal(ids.size, VOPROSY.length, 'Найдены повторяющиеся id вопросов');
  const tipy = new Set(VOPROSY.map((q) => q.tip));
  for (const t of ['vid', 'ugol', 'perimetr', 'ploshchad', 'verno', 'okruzhnost']) {
    assert.ok(tipy.has(t), `Отсутствует тема ${t}`);
  }
  for (const q of VOPROSY) {
    assert.ok(q.v.length === 3, `У ${q.id} должно быть 3 варианта`);
    assert.ok(q.ok >= 0 && q.ok < 3, `Некорректный индекс ответа у ${q.id}`);
    assert.ok(q.h && q.razbor, `Нет подсказки/разбора у ${q.id}`);
  }
});

test('утверждения и таблицы свойств корректны', () => {
  assert.ok(UTVERZHDENIYA.length >= 16);
  for (const [txt, da, why] of UTVERZHDENIYA) {
    assert.equal(typeof txt, 'string');
    assert.equal(typeof da, 'boolean');
    assert.equal(typeof why, 'string');
  }
  assert.ok(TABLICA_MOB.length >= 7);
  assert.ok(TABLICA_SVOYSTV.length >= 7);
});
