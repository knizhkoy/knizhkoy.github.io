import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  ballySlovo, gotovyyVariant, META, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, podschetSlov, proveritOtvet, slovoSlov, sobratVariant,
  STRUCTURE, summaBallov, svgDiagramma, TASKS, testovyyBall, TYPE_ORDER,
  VARIANTS, zadaniyaPoTipu,
} from '../site/js/engine/egeang.js';

test('структура и сумма баллов строго совпадают со спецификацией ФИПИ 2027', () => {
  assert.equal(META.taskCount, 42);
  assert.equal(META.writtenCount, 38);
  assert.equal(META.speakingCount, 4);
  assert.equal(META.shortCount, 36);
  assert.equal(META.openCount, 6);
  assert.equal(META.maxPoints, 82);
  assert.equal(META.writtenMinutes, 190);
  assert.equal(META.speakingMinutes, 17);
  assert.equal(STRUCTURE.length, 42);
  assert.equal(TYPE_ORDER.length, 42);

  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 42);
  assert.equal(p2, 40);
  assert.equal(p1 + p2, 82);
});

test('шкала перевода первичных баллов в тестовые (2026 год)', () => {
  assert.equal(META.scale.length, 83);
  assert.equal(testovyyBall(0), 0);
  assert.equal(testovyyBall(18), 22);
  assert.equal(testovyyBall(34), 40);
  assert.equal(testovyyBall(73), 82);
  assert.equal(testovyyBall(82), 100);
  for (let p = 1; p <= 82; p += 1) {
    assert.ok(testovyyBall(p) >= testovyyBall(p - 1), `нарушена монотонность на ${p}`);
  }
  assert.equal(ocenkaPoBallam(18), 3);
  assert.equal(ocenkaPoBallam(72), 4);
  assert.equal(ocenkaPoBallam(82), 5);
  assert.throws(() => testovyyBall(-1));
  assert.throws(() => testovyyBall(83));
});

test('банк заданий: уникальные id, объём, без длинного тире и кириллицы в английских ответах', () => {
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const pool = zadaniyaPoTipu(tp);
    const n = Number(tp);
    if ((n >= 3 && n <= 9) || (n >= 12 && n <= 18)) assert.ok(pool.length >= 8, `№ ${tp}: ${pool.length}`);
    else if (n >= 1 && n <= 11) assert.ok(pool.length >= 12, `№ ${tp}: ${pool.length}`);
    else if (n >= 19 && n <= 36) assert.ok(pool.length >= 14, `№ ${tp}: ${pool.length}`);
    else assert.ok(pool.length >= 5, `№ ${tp}: ${pool.length}`);
  }
  const cyrRe = /[А-Яа-яЁё]/;
  const choiceDist = new Set();
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.hint && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    if (t.part === 1) {
      assert.ok(t.answer && !cyrRe.test(t.answer), `кириллица или пусто в answer ${t.id}`);
      if (t.accept) {
        for (const a of t.accept) assert.ok(!cyrRe.test(a), `кириллица в accept ${t.id}: ${a}`);
      }
      if (t.audioScript) assert.ok(!cyrRe.test(t.audioScript), `кириллица в audioScript ${t.id}`);
      if (t.options) {
        assert.ok(t.options.length >= 3 && t.options.length <= 4, `варианты ${t.id}`);
        assert.equal(new Set(t.options).size, t.options.length, `дубли вариантов ${t.id}`);
        for (const o of t.options) assert.ok(!cyrRe.test(o), `кириллица в option ${t.id}: ${o}`);
        choiceDist.add(t.answer);
      }
    }
  }
  assert.ok(choiceDist.size >= 3, 'ответы choice недостаточно перемешаны');
});

test('8 готовых вариантов: по 42 задания и 82 балла, без повторов в части 1', () => {
  assert.equal(VARIANTS.length, 8);
  const seenP1 = [];
  for (let i = 0; i < 8; i += 1) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 42);
    assert.equal(summaBallov(v), 82);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    seenP1.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(seenP1).size, 8 * 36);
});

test('300 собранных вариантов: без пустых мест и всегда 82 балла', () => {
  for (let seed = 1; seed <= 300; seed += 1) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 42);
    assert.equal(summaBallov(v), 82);
    assert.ok(v.every((t) => t && t.id));
  }
});

test('проверка ответов и частичные баллы (№ 1, 2, 10, 11, грамматика, часть 2)', () => {
  assert.equal(normOtvet('  DON’T  '), "don't");

  const n1 = { kind: 'match', part: 1, maxPoints: 2, answer: '123456' };
  assert.equal(proveritOtvet(n1, '123456').bally, 2);
  assert.equal(proveritOtvet(n1, '123457').bally, 1);
  assert.equal(proveritOtvet(n1, '123477').bally, 0);
  assert.equal(proveritOtvet(n1, '12345').bally, 1);
  assert.equal(proveritOtvet(n1, '1234567').bally, 0);

  const n2 = { kind: 'match', part: 1, maxPoints: 3, answer: '1231231' };
  assert.equal(proveritOtvet(n2, '1231231').bally, 3);
  assert.equal(proveritOtvet(n2, '1231232').bally, 2);
  assert.equal(proveritOtvet(n2, '1231222').bally, 1);
  assert.equal(proveritOtvet(n2, '1232222').bally, 0);

  const gw = { kind: 'word', part: 1, maxPoints: 1, answer: 'had already left', accept: ['hadalreadyleft'] };
  assert.equal(proveritOtvet(gw, 'had  already left').bally, 1);
  assert.equal(proveritOtvet(gw, 'HADALREADYLEFT').bally, 1);
  assert.equal(proveritOtvet(gw, 'left').bally, 0);

  const op = { kind: 'email', part: 2, maxPoints: 6 };
  assert.equal(proveritOtvet(op, 'любой текст').manual, true);
});

test('образцы письма (№ 37) и проекта (№ 38) укладываются в нормы слов ФИПИ', () => {
  for (const t of zadaniyaPoTipu('37')) {
    const wc = podschetSlov(t.sample);
    assert.ok(wc >= 100 && wc <= 140, `№ 37 ${t.id}: ${wc} слов`);
  }
  for (const t of zadaniyaPoTipu('38')) {
    const wc = podschetSlov(t.sample);
    assert.ok(wc >= 200 && wc <= 250, `№ 38 ${t.id}: ${wc} слов`);
  }
});

test('SVG-диаграммы задания 38 валидны и без aria-label', () => {
  for (const t of zadaniyaPoTipu('38')) {
    assert.ok(t.chart, `нет данных диаграммы в ${t.id}`);
    const svg = svgDiagramma(t.chart);
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'));
    assert.ok(!/aria-label/i.test(svg), `aria-label в SVG ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
  }
});

test('склонения и план подготовки', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(82), '82 балла');
  assert.equal(slovoSlov(1), '1 слово');
  assert.equal(slovoSlov(3), '3 слова');
  assert.equal(slovoSlov(120), '120 слов');

  const pl = podgotovkaPoTemam(['38', '37', '19'], 70, '2027-06-08', new Date(2026, 11, 31));
  assert.equal(pl.targetTest, 70);
  assert.equal(pl.potentialGain, 21);
  assert.ok(pl.calendar.length >= 1);
});

test('каждый файл сайта строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/egeang-meta.js',
    'site/js/engine/egeang-audcht.js',
    'site/js/engine/egeang-gramlek.js',
    'site/js/engine/egeang-intervyu.js',
    'site/js/engine/egeang-chtenie.js',
    'site/js/engine/egeang-teksty.js',
    'site/js/engine/egeang-otkrytye.js',
    'site/js/engine/egeang.js',
    'site/js/egeang-stranica.js',
    'scripts/lib/egeang-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});

test('связный набор: в варианте 3–9, 12–18, 19–24, 25–29, 30–36 из одного текста', () => {
  const blocks = [[3, 9], [12, 18], [19, 24], [25, 29], [30, 36]];
  const all = [...Array.from({ length: 8 }, (_, i) => gotovyyVariant(i)), ...Array.from({ length: 50 }, (_, i) => sobratVariant(i + 1))];
  for (const v of all) {
    for (const [lo, hi] of blocks) {
      const groups = new Set(v.filter((x) => Number(x.type) >= lo && Number(x.type) <= hi).map((x) => x.group));
      assert.equal(groups.size, 1);
      assert.ok([...groups][0]);
    }
  }
});
