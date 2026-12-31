import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/egeprof-dannye.js';
import * as eng from '../site/js/engine/egeprof.js';

test('метаданные и структура совпадают со спецификацией ФИПИ 2027 (19 заданий, 32 балла, 235 минут)', () => {
  assert.equal(META.taskCount, 19);
  assert.equal(META.part1Count, 12);
  assert.equal(META.part2Count, 7);
  assert.equal(META.maxPoints, 32);
  assert.equal(META.minutes, 235);
  assert.equal(STRUCTURE.length, 19);
  assert.equal(TYPE_ORDER.length, 19);
  const sumPts = STRUCTURE.reduce((s, r) => s + Number(r[3]), 0);
  assert.equal(sumPts, 32);
});

test('шкала перевода первичных баллов в тестовые (0–32 → 0–100)', () => {
  assert.equal(META.scale.length, 33);
  assert.equal(eng.testovyyBall(0), 0);
  assert.equal(eng.testovyyBall(5), 27);
  assert.equal(eng.testovyyBall(7), 40);
  assert.equal(eng.testovyyBall(12), 70);
  assert.equal(eng.testovyyBall(17), 80);
  assert.equal(eng.testovyyBall(22), 90);
  assert.equal(eng.testovyyBall(30), 100);
  assert.equal(eng.testovyyBall(32), 100);
  assert.throws(() => eng.testovyyBall(-1));
  assert.throws(() => eng.testovyyBall(33));
});

test('банк заданий: 14 на каждый № 1–12, 8 на каждый № 13–19, уникальные id, без длинного тире и лишних имён', () => {
  assert.equal(TASKS.length, 12 * 14 + 7 * 8);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (let n = 1; n <= 12; n++) assert.equal(eng.zadaniyaPoTipu(n).length, 14, `№ ${n}`);
  for (let n = 13; n <= 19; n++) assert.equal(eng.zadaniyaPoTipu(n).length, 8, `№ ${n}`);
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя', 'Иван', 'Анна'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое имя ${nm} в ${t.id}`);
  }
});

test('8 готовых вариантов: всегда 32 балла и без повторов', () => {
  assert.equal(VARIANTS.length, 8);
  const p1Ids = [];
  for (let i = 0; i < 8; i++) {
    const v = eng.gotovyyVariant(i);
    assert.equal(v.length, 19);
    assert.equal(eng.summaBallov(v), 32);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1Ids.push(...v.map((t) => t.id));
  }
  assert.equal(new Set(p1Ids).size, 8 * 19);
});

test('300 собранных вариантов: без пустых мест и всегда 32 балла', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = eng.sobratVariant(seed);
    assert.equal(v.length, 19);
    assert.equal(eng.summaBallov(v), 32);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация и проверка ответов части 1', () => {
  assert.equal(eng.normOtvet('  0,25 '), '0.25');
  assert.equal(eng.normOtvet('1 200'), '1200');
  assert.equal(eng.normOtvet('−5'), '-5');
  assert.equal(eng.normOtvet('15 руб.'), '15');

  const decTask = { part: 1, maxPoints: 1, answer: '0,28' };
  assert.equal(eng.proveritOtvet(decTask, '0.28').verno, true);
  assert.equal(eng.proveritOtvet(decTask, ' 0,28 ').verno, true);
  assert.equal(eng.proveritOtvet(decTask, '7/25').verno, true);
  assert.equal(eng.proveritOtvet(decTask, '0,3').verno, false);

  const empty = eng.proveritOtvet(decTask, '  ');
  assert.equal(empty.pusto, true);
  assert.equal(empty.verno, false);
});

test('ответы первой части – целые числа или конечные десятичные дроби, есть решение и подсказка', () => {
  for (const t of TASKS.filter((x) => x.part === 1)) {
    assert.match(String(t.answer), /^[-−]?\d+(,\d{1,6})?$/, t.id);
    assert.ok(t.steps.length && t.hint && !/undefined|NaN/.test(JSON.stringify(t)), t.id);
    assert.ok(!/на (рисунке|графике)/i.test(t.prompt) || t.svgType, `обещан рисунок: ${t.id}`);
    assert.ok(eng.proveritOtvet(t, t.answer).verno, t.id);
  }
  assert.equal(new Set(TASKS.map((t) => t.prompt)).size, TASKS.length);
});

test('все SVG-рисунки валидны, без path, без NaN и undefined', () => {
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = eng.svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/<path\b/i.test(svg), `обнаружен path в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
  }
  assert.ok(count >= 4);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(eng.ballySlovo(1), '1 балл');
  assert.equal(eng.ballySlovo(2), '2 балла');
  assert.equal(eng.ballySlovo(5), '5 баллов');
  assert.equal(eng.ballySlovo(32), '32 балла');

  const p70 = eng.podgotovkaPoTemam([], 70, '2027-06-01', new Date(2026, 11, 31));
  assert.equal(p70.targetPrimary, 12);
  assert.ok(p70.calendar.length >= 1);
});

test('совпадение экспортов движка и импортов страницы', () => {
  const src = readFileSync('site/js/egeprof-stranica.js', 'utf8');
  const m = src.match(/import\s*\{([^}]+)\}\s*from\s*'\.\/engine\/egeprof\.js'/);
  assert.ok(m, 'не найден import из ./engine/egeprof.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const name of names) assert.ok(name in eng, `в движке нет экспорта ${name}`);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/egeprof-dannye.js',
    'site/js/engine/egeprof.js',
    'site/js/egeprof-stranica.js',
    'scripts/lib/egeprof-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
