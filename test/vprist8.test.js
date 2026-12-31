import assert from 'node:assert/strict';
import test from 'node:test';
import {
  gotovyyVariant, META, ocenkaPoBallam, podgotovkaPoTemam, proveritKartu,
  proveritOtvet, SCALE, sobratVariant, STRUCTURE, summaBallov, svgZadaniya,
  TASKS, TYPE_ORDER, VARIANTS, zadaniyaPoTipu,
} from '../site/js/engine/vprist8.js';
import { LAND_MAIN, RIVERS } from '../site/js/engine/vprist8-svgs.js';

test('метаданные и структура строго по описанию ВПР 2027 (10 заданий, 18 баллов, 45 минут)', () => {
  assert.equal(META.taskCount, 10);
  assert.equal(META.baseCount, 9);
  assert.equal(META.highCount, 1);
  assert.equal(META.maxPoints, 18);
  assert.equal(META.minutes, 45);
  assert.equal(STRUCTURE.length, 10);
  assert.equal(TYPE_ORDER.length, 10);
  const basePts = STRUCTURE.filter((r) => r[3] === 'Б').reduce((s, r) => s + r[2], 0);
  const highPts = STRUCTURE.filter((r) => r[3] === 'П').reduce((s, r) => s + r[2], 0);
  assert.equal(basePts, 15);
  assert.equal(highPts, 3);
  assert.equal(basePts + highPts, 18);
  assert.equal(STRUCTURE.find((r) => r[0] === '9')[3], 'П');
});

test('шкала перевода первичных баллов в отметки (0–4, 5–9, 10–14, 15–18)', () => {
  assert.equal(SCALE.length, 4);
  for (let b = 0; b <= 4; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 5; b <= 9; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 10; b <= 14; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 15; b <= 18; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(19));
});

test('банк заданий: минимум 8 на номер, уникальные id, без длинного тире', () => {
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const arr = zadaniyaPoTipu(tp);
    assert.ok(arr.length >= 8, `меньше 8 заданий в № ${tp}`);
  }
  const badNames = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Даша', 'Юля', 'Женя'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустое поле в ${t.id}`);
    for (const nm of badNames) assert.ok(!raw.includes(nm), `недопустимое слово ${nm} в ${t.id}`);
    if (t.type === '5' || t.type === '6') {
      assert.ok(t.excerpt && t.excerpt.includes('текст составлен для тренировки'), `нет пометки в ${t.id}`);
    }
    if (['5', '6', '9', '10'].includes(t.type)) {
      assert.ok(t.sample && Array.isArray(t.criteria) && t.criteria.length >= 3, `нет образца/критериев в ${t.id}`);
    }
  }
});

test('8 готовых вариантов без повторов и сумма каждого = 18', () => {
  assert.equal(VARIANTS.length, 8);
  const seen = new Set();
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 18);
    for (const t of v) {
      assert.ok(!seen.has(t.id), `повтор ${t.id} между вариантами`);
      seen.add(t.id);
    }
  }
  for (let s = 0; s < 50; s++) {
    const v = sobratVariant(s);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 18);
  }
});

test('проверка ответов, частичные баллы в № 4 и № 7', () => {
  for (const t of TASKS.filter((x) => ['1', '2', '3', '7', '8'].includes(x.type))) {
    const r = proveritOtvet(t, t.answer);
    assert.equal(r.score, t.maxPoints, `верный ответ не засчитан в ${t.id}`);
    if (t.type === '7') {
      const rev = [...t.answer].reverse().join('');
      assert.equal(proveritOtvet(t, rev).score, 2, `порядок цифр в ${t.id}`);
      assert.equal(proveritOtvet(t, t.answer[0]).score, 1, `1 цифра (частичный балл) в ${t.id}`);
      const wrong = ['1', '2', '3', '4'].filter((d) => !t.answer.includes(d)).join('');
      assert.equal(proveritOtvet(t, wrong).score, 0, `2 ошибки в ${t.id}`);
    }
  }
  for (const t of zadaniyaPoTipu('4')) {
    const pts2 = t.targets.map((tg) => ({ lon: tg.lon, lat: tg.lat }));
    assert.equal(proveritKartu(t, pts2).score, 2, `2 из 2 на карте ${t.id}`);
    assert.equal(proveritKartu(t, [pts2[0]]).score, 1, `1 из 2 на карте ${t.id}`);
    assert.equal(proveritKartu(t, [{ lon: 2, lat: 67 }]).score, 0, `0 из 2 на карте ${t.id}`);
  }
});

test('разнообразие ответов в № 1, 2, 3', () => {
  assert.ok(new Set(zadaniyaPoTipu('1').map((t) => t.answer)).size >= 4);
  assert.ok(new Set(zadaniyaPoTipu('2').map((t) => t.answer)).size >= 3);
  assert.ok(new Set(zadaniyaPoTipu('3').map((t) => t.answer)).size >= 2);
});

test('координатная карта: контур >= 40 точек, реки ломаными, допустимые теги SVG без aria-label', () => {
  assert.ok(LAND_MAIN.length >= 40, `точек контура ${LAND_MAIN.length}`);
  assert.ok(RIVERS.length >= 5);
  const allowed = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
  for (const t of TASKS.filter((x) => x.svgKind === 'map' || x.svgKind === 'source2' || x.svgKind === 'task10' || x.type === '4')) {
    const svg = svgZadaniya(t, t.type === '4' ? { showAnswers: false } : {});
    assert.ok(svg.startsWith('<svg') && !svg.includes('aria-label'), `недопустимый svg в ${t.id}`);
    for (const m of svg.matchAll(/<\/?([a-zA-Z0-9]+)/g)) {
      assert.ok(allowed.has(m[1]), `запрещённый тег ${m[1]} в ${t.id}`);
    }
  }
});

test('план подготовки по темам возвращает приоритетные номера', () => {
  const p = podgotovkaPoTemam(['1', '2'], 5);
  assert.equal(p.need, 15);
  assert.equal(p.already, 2);
  assert.equal(p.missing, 13);
  assert.ok(p.pick.length > 0);
});
