import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { AR_TABLE, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprhim8-dannye.js';
import {
  ballySlovo, etalonnyyOtvet, formatHimHtml, gotovyyVariant, normOtvet, ocenkaPoBallam, proveritPunkt,
  podgotovkaPoTemam, proveritOtvet, proveritUravnenie, sobratVariant,
  summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprhim8.js';

test('метаданные и структура совпадают со спецификацией (10 заданий, 44 балла, 90 минут)', () => {
  assert.equal(META.taskCount, 10);
  assert.equal(META.part1Count, 5);
  assert.equal(META.part2Count, 5);
  assert.equal(META.maxPoints, 44);
  assert.equal(META.minutes, 90);
  assert.equal(STRUCTURE.length, 10);
  assert.equal(TYPE_ORDER.length, 10);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 24);
  assert.equal(p2, 20);
  assert.equal(p1 + p2, 44);
  assert.deepEqual(STRUCTURE.map((r) => r[2]), [4, 3, 2, 8, 7, 2, 6, 8, 2, 2]);
});

test('подпункты, их баллы и вид ответа – по официальному описанию', () => {
  const plan = {
    1: [['1.1', 3, 'fields'], ['1.2', 1, 'fields']],
    2: [['2.1', 2, 'two'], ['2.2', 1, 'self']],
    3: [['3.1', 1, 'self'], ['3.2', 1, 'self']],
    4: [['4.1', 2, 'fields'], ['4.2', 2, 'self'], ['4.3', 2, 'fields'], ['4.4', 2, 'fields']],
    5: [['5.1', 1, 'fields'], ['5.2', 2, 'fields'], ['5.3', 1, 'fields'], ['5.4', 2, 'fields'], ['5.5', 1, 'fields']],
    6: [['6.1', 1, 'fields'], ['6.2', 1, 'fields']],
    7: [['7.1', 2, 'oneerr'], ['7.2', 1, 'exact'], ['7.3', 2, 'self'], ['7.4', 1, 'fields']],
    8: [['8.1', 4, 'fields'], ['8.2', 1, 'self'], ['8.3', 2, 'fields'], ['8.4', 1, 'self']],
    9: [['9.1', 1, 'fields'], ['9.2', 1, 'fields']],
    10: [['10', 2, 'any']],
  };
  for (const t of TASKS) {
    assert.deepEqual(t.parts.map((p) => [p.key, p.pts, p.kind]), plan[t.type], t.id);
    assert.equal(t.parts.reduce((s, p) => s + p.pts, 0), t.maxPoints, t.id);
  }
});

test('шкала перевода первичных баллов в отметку (0–15, 16–27, 28–37, 38–44)', () => {
  for (let b = 0; b <= 15; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 16; b <= 27; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 28; b <= 37; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 38; b <= 44; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(45));
});

test('банк заданий: 14 на № 1–9, 8 на № 10, уникальные id, без длинного тире и чужих имён', () => {
  assert.equal(TASKS.length, 9 * 14 + 8);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 9 ? 14 : 8;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя', 'Кирилл', 'Ольга'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    assert.ok(t.fakt, `нет поля fakt в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое слово ${nm} в ${t.id}`);
    assert.ok(!/sdamgia|vprklass|vpr-ege|https?:/i.test(raw), `чужая ссылка в ${t.id}`);
  }
});

test('8 готовых вариантов без повторов и всегда 44 балла', () => {
  assert.equal(VARIANTS.length, 8);
  const allIds = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 44);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    allIds.push(...v.map((t) => t.id));
  }
  assert.equal(new Set(allIds).size, 8 * 10);
});

test('300 собранных вариантов: без пустых мест и всегда 44 балла', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 10);
    assert.equal(summaBallov(v), 44);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('нормализация и проверка всех ответов', () => {
  assert.equal(normOtvet('  0,5 моль '), '0.5');
  assert.equal(normOtvet('20 %'), '20');
  assert.equal(normOtvet('98 г/моль'), '98');
  assert.equal(normOtvet('564 мл'), '564');
  assert.equal(normOtvet('2,24 л'), '2.24');
  assert.equal(normOtvet('−5'), '-5');
  assert.equal(formatHimHtml('H_2SO_4 и A_r'), 'H<sub>2</sub>SO<sub>4</sub> и A<sub>r</sub>');

  // Эталонный ответ принимается на полный балл, пустой – 0
  for (const t of TASKS) {
    const r = proveritOtvet(t, etalonnyyOtvet(t));
    assert.equal(r.verno, true, `не принят свой ответ в ${t.id}`);
    assert.equal(r.bally, t.maxPoints, `неполный балл для своего ответа в ${t.id}`);
    assert.equal(proveritOtvet(t, {}).bally, 0, t.id);
  }
});

test('частичные баллы и варианты записи', () => {
  const p = (type, key) => zadaniyaPoTipu(type)[0].parts.find((x) => x.key === key);
  // 2.1: верно 24
  const two = p('2', '2.1');
  for (const [v, b] of [['24', 2], ['4, 2', 2], ['2', 1], ['23', 1], ['245', 1], ['1', 0], ['13', 0], ['1234', 0]]) {
    assert.equal(proveritPunkt(two, [v]).bally, b, `2.1: ${v}`);
  }
  // 10: верно 13
  const any = p('10', '10');
  for (const [v, b] of [['13', 2], ['1', 1], ['134', 1], ['12', 0], ['24', 0], ['1234', 0]]) {
    assert.equal(proveritPunkt(any, [v]).bally, b, `10: ${v}`);
  }
  // 7.1: одна ошибка – 1 балл
  const f = p('7', '7.1');
  const ok = f.fields.map((x) => x.accept[0]);
  assert.equal(proveritPunkt(f, ['Zn', 'Н₂SО₄', 'ZnSO4', 'H2', 'CuO', 'O2']).bally, 2);
  assert.equal(proveritPunkt(f, ['x', ...ok.slice(1)]).bally, 1);
  assert.equal(proveritPunkt(f, ['x', 'x', ...ok.slice(2)]).bally, 0);
  // 8.1: порядок веществ и кратные коэффициенты допускаются, без коэффициентов – 1 балл из 2
  const eq = p('8', '8.1');
  assert.equal(proveritPunkt(eq, ['H2SO4 + Zn -> H2 + ZnSO4', '4H2+2O2=4H2O']).bally, 4);
  assert.equal(proveritPunkt(eq, ['Zn+H2SO4=ZnSO4+H2', 'H2+O2=H2O']).bally, 3);
  assert.equal(proveritPunkt(eq, ['Zn+H2SO4=ZnSO4', '']).bally, 0);
  // регистр в формулах важен
  assert.equal(proveritPunkt(p('1', '1.1'), ['CU', 'H2O', 'NaCl']).bally, 2);
  // 5.2 и 9.1
  assert.equal(proveritPunkt(p('5', '5.2'), ['3 и 1', '3, 6']).bally, 2);
  assert.equal(proveritPunkt(p('9', '9.1'), ['Кислород', 'О₂']).bally, 1);
  assert.equal(proveritPunkt(p('9', '9.1'), ['Кислород', 'O3']).bally, 0);
  // самооценка не выходит за максимум
  assert.equal(proveritPunkt(p('4', '4.2'), 5).bally, 2);
});

test('разнообразие ответов: верные номера не стоят по шаблону', () => {
  for (const tp of TYPE_ORDER.slice(0, 9)) {
    const uniq = new Set(zadaniyaPoTipu(tp).map((t) => t.displayAnswer));
    assert.ok(uniq.size >= 8, `мало разных ответов в № ${tp}: ${uniq.size}`);
  }
  for (const [tp, key] of [['1', '1.2'], ['2', '2.1'], ['9', '9.2'], ['10', '10']]) {
    const list = zadaniyaPoTipu(tp).map((t) => t.parts.find((p) => p.key === key).fields[0].accept[0]);
    const max = Math.max(...[...new Set(list)].map((v) => list.filter((x) => x === v).length));
    assert.ok(max <= Math.ceil(list.length * 0.4), `однообразные ответы в ${key}`);
  }
  for (const [tp, key] of [['3', '3.1'], ['8', '8.4']]) {
    const list = zadaniyaPoTipu(tp).map((t) => /\d/.exec(t.parts.find((p) => p.key === key).sample)[0]);
    assert.equal(new Set(list).size, 3, key);
  }
});

test('независимый пересчёт всех расчётов по таблице AR_TABLE (№ 4–8)', () => {
  const mol = (f) => {
    const st = [0];
    for (const m of f.matchAll(/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g)) {
      if (m[1]) st[st.length - 1] += AR_TABLE[m[1]] * Number(m[2] || 1);
      else if (m[3]) st.push(0);
      else { const g = st.pop(); st[st.length - 1] += g * Number(m[4] || 1); }
    }
    return st[0];
  };
  const val = (t, key, i = 0) => Number(t.parts.find((p) => p.key === key).fields[i].accept[0].replace(',', '.'));
  const eq = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-3, `${what}: ${a} != ${b}`);
  for (const t of zadaniyaPoTipu('4')) {
    const c = t.calc;
    eq(val(t, '4.1'), mol(c.x), t.id);
    eq(val(t, '4.1', 1), mol(c.y), t.id);
    eq(val(t, '4.3'), (c.m3 / mol(c.x)) * 22.4, t.id);
    eq(val(t, '4.4'), (c.V4 / 22.4) * mol(c.x), t.id);
  }
  for (const t of zadaniyaPoTipu('5')) {
    t.calc.pair.forEach((sym, i) => {
      const shells = t.data.atoms[i];
      const Z = shells.reduce((a, b) => a + b, 0);
      const f = (key) => t.parts.find((p) => p.key === key).fields[i].accept;
      assert.ok(f('5.1').includes(sym), t.id);
      assert.equal(f('5.2')[0], `${shells.length}${shells.at(-1)}`, `${t.id}, Z = ${Z}`);
      assert.ok(f('5.4')[0].startsWith(sym), t.id);
    });
  }
  for (const t of zadaniyaPoTipu('6')) {
    const ms = val(t, '6.1');
    const V = val(t, '6.2');
    eq((ms / (ms + V)) * 100, t.calc.w, t.id);
    eq(ms + V, t.calc.m, t.id);
  }
  for (const t of zadaniyaPoTipu('7')) eq(val(t, '7.4'), (t.calc.N / 6.02) * mol(t.calc.mf), t.id);
  for (const t of zadaniyaPoTipu('8')) {
    const c = t.calc;
    const terms = t.parts[0].fields[c.eq].accept[0].split(/ = | \+ /).map((x) => /^(\d*)(.*)$/.exec(x));
    const k = (f) => Number(terms.find((m) => m[2] === f)[1] || 1);
    const n = (c.mFrom / mol(c.from)) * (k(c.to) / k(c.from));
    eq(val(t, '8.3'), c.what === 'V' ? n * 22.4 : n * mol(c.to), t.id);
  }
});

test('все уравнения реакций в № 8 уравнены по атомам, № 7 и № 8 имеют общий список веществ', () => {
  for (const t of zadaniyaPoTipu('8')) {
    assert.equal(t.equations.length, 2, t.id);
    for (const e of t.equations) assert.equal(proveritUravnenie(e), true, `не уравнено ${t.id}`);
  }
  for (let seed = 1; seed <= 100; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v[6].calc.set, v[7].calc.set);
  }
});
test('все SVG валидны, только разрешённые теги, без aria-label и без NaN/undefined', () => {
  const allowed = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/aria-label/i.test(svg), `обнаружен aria-label в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
    for (const m of svg.matchAll(/<\/?([a-zA-Z0-9]+)/g)) {
      assert.ok(allowed.has(m[1]), `запрещённый тег ${m[1]} в ${t.id}`);
    }
  }
  assert.ok(count >= 28, `SVG мало: ${count}`);
});

test('план подготовки, склонение «балл» и размер файлов до 300 КБ', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(44), '44 балла');

  const plan = podgotovkaPoTemam([], '5', '2027-04-20', new Date(2026, 11, 31));
  assert.equal(plan.targetPoints, 38);
  assert.ok(plan.calendar.length >= 1);

  for (const rel of [
    'site/js/engine/vprhim8-dannye.js',
    'site/js/engine/vprhim8.js',
    'site/js/vprhim8-stranica.js',
    'scripts/lib/vprhim8-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
