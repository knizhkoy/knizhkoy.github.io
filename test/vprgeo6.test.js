import test from 'node:test';
import assert from 'node:assert/strict';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS, WORLD_MAP_DATA } from '../site/js/engine/vprgeo6-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenitChastichno, ocenkaPoBallam,
  proveritOtvet, raschetTemperatury, sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/vprgeo6.js';

const CHOICE_TYPES = ['3', '4', '6', '9', '11', '14', '15'];
const OPEN_TYPES = ['10', '16'];
const ALLOWED_TAGS = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);

test('официальная структура ВПР 2027 и сумма баллов по номерам', () => {
  assert.equal(META.year, 2027);
  assert.equal(META.totalTasks, 16);
  assert.equal(META.part1Count, 9);
  assert.equal(META.part2Count, 7);
  assert.equal(META.maxPoints, 18);
  assert.equal(META.minutes, 90);
  assert.deepEqual(META.scale, [4, 9, 15, 18]);
  assert.equal(STRUCTURE.length, 16);
  assert.equal(STRUCTURE.reduce((s, r) => s + Number(r[2]), 0), 18);
  assert.equal(STRUCTURE.find((r) => r[0] === '10')[2], '2');
  assert.equal(STRUCTURE.find((r) => r[0] === '16')[2], '2');
  assert.equal(STRUCTURE.find((r) => r[0] === '16')[3], 'П');
  for (const tp of TYPE_ORDER) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 8, `Номер ${tp}: ожидалось >= 8 заданий, получено ${cnt}`);
  }
});

test('запрещённые символы, город, имена и обязательные поля', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS, VARIANTS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');

  const badNames = ['Вася', 'Даша', 'Маша', 'Саша', 'Дима', 'Максим', 'Аня', 'Вова', 'Сергей', 'Наташа'];
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0 && t.fakt, `Пустое поле в ${t.id}`);
    for (const nm of badNames) {
      assert.equal(t.prompt.includes(nm), false, `${t.id}: недопустимое имя ${nm}`);
    }
  }
});

test('разнообразие ответов: один ответ не чаще трёх раз на номер и перемешанные варианты', () => {
  for (const tp of TYPE_ORDER) {
    if (OPEN_TYPES.includes(tp) || tp === '2') continue;
    const pool = TASKS.filter((t) => t.type === tp);
    const freq = new Map();
    for (const t of pool) {
      const k = normOtvet(t.answer);
      freq.set(k, (freq.get(k) || 0) + 1);
    }
    for (const [k, cnt] of freq.entries()) {
      assert.ok(cnt <= 3, `Номер ${tp}: ответ «${k}» встречается ${cnt} раз (> 3)`);
    }
  }
  for (const tp of CHOICE_TYPES) {
    for (const t of TASKS.filter((x) => x.type === tp)) {
      assert.equal(t.options.length, 4, `${t.id}: не 4 варианта`);
      assert.equal(new Set(t.options).size, 4, `${t.id}: дубликаты вариантов`);
      const rightText = t.options[Number(t.answer) - 1];
      assert.ok(t.displayAnswer.includes(rightText), `${t.id}: displayAnswer не совпадает с вариантом`);
    }
  }
});

test('карта мира: ≥ 40 точек на крупный материк, реки, течения и проверка № 1 и № 2', () => {
  for (const c of WORLD_MAP_DATA.continents) {
    assert.ok(c.pts.length >= 40, `Материк ${c.name}: ${c.pts.length} точек (< 40)`);
  }
  assert.ok(WORLD_MAP_DATA.rivers.length >= 10, 'Мало рек на карте');
  assert.ok(WORLD_MAP_DATA.currents.length >= 6, 'Мало течений на карте');
  for (const t of TASKS.filter((x) => x.type === '1')) {
    const r = proveritOtvet(t, t.answer);
    assert.equal(r.verno, true, `${t.id}: не прошла проверка № 1`);
  }
  for (const t of TASKS.filter((x) => x.type === '2')) {
    assert.equal(t.kind, 'map');
    const ok = proveritOtvet(t, `${t.data.targetLat},${t.data.targetLon}`);
    assert.equal(ok.verno, true, `${t.id}: точная точка должна засчитываться`);
    const farLat = t.data.targetLat > 0 ? -60 : 60;
    const farLon = t.data.targetLon > 0 ? -120 : 120;
    const miss = proveritOtvet(t, `${farLat},${farLon}`);
    assert.equal(miss.verno, false, `${t.id}: далёкая точка не должна засчитываться`);
  }
});

test('независимый пересчёт № 5, № 7, № 8 и № 12', () => {
  for (const t of TASKS.filter((x) => x.type === '5')) {
    assert.equal(proveritOtvet(t, t.answer).verno, true, t.id);
    if (t.svgType === 'waterBalance' && t.answer === '24') {
      assert.equal(t.data.values[3] - t.data.values[1], 24, t.id);
    }
  }
  for (const t of TASKS.filter((x) => x.type === '7')) {
    const h = t.data.heights;
    const inc = t.prompt.includes('повышения');
    const expected = [0, 1, 2].sort((a, b) => (inc ? h[b] - h[a] : h[a] - h[b])).map((i) => i + 1).join('');
    assert.equal(t.answer, expected, `${t.id}: ожидалось ${expected}, получено ${t.answer}`);
  }
  for (const t of TASKS.filter((x) => x.type === '8')) {
    const vals = t.data.values;
    assert.equal(Number(t.answer), Math.max(...vals) - Math.min(...vals), t.id);
  }
  for (const t of TASKS.filter((x) => x.type === '12')) {
    const { zenith, lats } = t.data;
    const dists = lats.map((l) => Math.abs(l - zenith));
    const inc = t.prompt.includes('увеличения');
    const expected = [0, 1, 2].sort((a, b) => (inc ? dists[b] - dists[a] : dists[a] - dists[b])).map((i) => i + 1).join('');
    assert.equal(t.answer, expected, `${t.id}: ожидалось ${expected}, получено ${t.answer}`);
  }
});

test('проверка всех авто-ответов и частичные баллы 0/1/2 для № 10 и № 16', () => {
  for (const t of TASKS) {
    if (t.auto) {
      const r = proveritOtvet(t, t.answer);
      assert.equal(r.verno, true, `${t.id}: верный ответ не принят`);
      assert.equal(r.bally, t.points, `${t.id}: неверное число баллов`);
    } else {
      assert.equal(t.points, 2, `${t.id}: развёрнутое задание должно стоить 2 балла`);
      assert.ok(t.criteria && t.criteria.includes('2 балла') && t.criteria.includes('1 балл') && t.criteria.includes('0 баллов'), t.id);
      assert.equal(ocenitChastichno(t, -1), 0);
      assert.equal(ocenitChastichno(t, 0), 0);
      assert.equal(ocenitChastichno(t, 1), 1);
      assert.equal(ocenitChastichno(t, 2), 2);
      assert.equal(ocenitChastichno(t, 5), 2);
    }
  }
});

test('SVG содержит только разрешённые теги и не содержит NaN/undefined', () => {
  for (const t of TASKS) {
    const svg = svgZadaniya(t);
    if (!svg) continue;
    assert.equal(/NaN|undefined|null/.test(svg), false, `${t.id}: мусор в SVG`);
    for (const m of svg.matchAll(/<([a-zA-Z][\w-]*)\b/g)) {
      assert.ok(ALLOWED_TAGS.has(m[1]), `${t.id}: запрещённый SVG-тег <${m[1]}>`);
    }
  }
});

test('шкала оценок 2027 года, нормализация и расчёт температуры', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(10), 4);
  assert.equal(ocenkaPoBallam(15), 4);
  assert.equal(ocenkaPoBallam(16), 5);
  assert.equal(ocenkaPoBallam(18), 5);
  const r = raschetTemperatury('-6, -2, 0, 4, 9');
  assert.equal(r.amp, '15');
  assert.equal(r.mean, '1');
  assert.equal(normOtvet('  Ёлка , 12 м '), 'елка.12');
});

test('8 готовых вариантов без повторов и 300 собранных вариантов на 18 баллов', () => {
  assert.equal(VARIANTS.length, 8);
  const seen = new Set();
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 16);
    assert.equal(summaBallov(v), 18);
    assert.equal(itogVariantBally(v, v.map((t) => t.points)), 18);
    for (const t of v) {
      assert.equal(seen.has(t.id), false, `Повтор задания ${t.id} между готовыми вариантами`);
      seen.add(t.id);
    }
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 16);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 18);
  }
});
