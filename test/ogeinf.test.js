// Независимая проверка движка ОГЭ по информатике 2027 (без чтения podklyuchenie.json, dobavit-v-schet.css и sborka/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CSV_DEMO, META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/ogeinf-slova.js';
import {
  ballySlovo, csvTablicy, gotovyyVariant, matrixOf, normOtvet,
  ocenkaPoBallam, podgotovkaPoTemam, proveritOtvet, sklonenie,
  sobratVariant, summaBallov, svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/ogeinf.js';

test('структура и сумма баллов совпадают со спецификацией (16 заданий, 21 балл)', () => {
  assert.equal(STRUCTURE.length, 16);
  assert.equal(META.maxPoints, 21);
  assert.equal(META.minutes, 150);
  const sum = STRUCTURE.reduce((s, r) => s + Number(r[3]), 0);
  assert.equal(sum, 21);
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(10), 3);
  assert.equal(ocenkaPoBallam(11), 4);
  assert.equal(ocenkaPoBallam(16), 4);
  assert.equal(ocenkaPoBallam(17), 5);
  assert.equal(ocenkaPoBallam(21), 5);
});

test('достаточное количество уникальных заданий по всем 16 номерам', () => {
  const ids = new Set(TASKS.map((t) => t.id));
  assert.equal(ids.size, TASKS.length);
  for (let i = 1; i <= 10; i++) {
    const pool = zadaniyaPoTipu(String(i));
    assert.ok(pool.length >= 14, `номер ${i}: ${pool.length}`);
    for (const t of pool) {
      assert.equal(t.auto, true);
      assert.ok(t.hint && t.hint.length > 10);
      assert.ok(t.steps.length >= 2);
    }
  }
  for (let i = 11; i <= 16; i++) {
    const pool = zadaniyaPoTipu(String(i));
    assert.ok(pool.length >= 3, `номер ${i}: ${pool.length}`);
    for (const t of pool) {
      assert.equal(t.auto, i <= 12, t.id);
      assert.ok(t.criteria && t.criteria.length > 10);
    }
  }
});

test('независимая проверка ответов № 1 (объём текста)', () => {
  for (const t of zadaniyaPoTipu('1')) {
    const d = t.data;
    let expect;
    if (d.kind === 'len') expect = d.phrase.length * d.mult;
    else if (d.kind === 'del') expect = d.delta / d.bpc - 2;
    else if (d.kind === 'page') expect = (d.p * d.r * d.c * d.bpc) / 1024;
    else if (d.kind === 'rev') expect = (d.kb * 1024) / d.bpc / d.r;
    assert.equal(Number(t.answer), expect, t.id);
  }
});

test('независимая проверка ответов № 2 (однозначная расшифровка)', () => {
  for (const t of zadaniyaPoTipu('2')) {
    const { map, encoded } = t.data;
    const rev = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
    // Проверим префиксность
    const codes = Object.values(map);
    for (let i = 0; i < codes.length; i++) {
      for (let j = 0; j < codes.length; j++) {
        if (i !== j) assert.equal(codes[j].startsWith(codes[i]), false, `${t.id}: ${codes[i]} / ${codes[j]}`);
      }
    }
    let pos = 0, out = '';
    while (pos < encoded.length) {
      const hit = codes.find((c) => encoded.startsWith(c, pos));
      assert.ok(hit, `${t.id} pos ${pos}`);
      out += rev[hit];
      pos += hit.length;
    }
    assert.equal(out, t.answer, t.id);
  }
});

test('независимая проверка ответов № 3 (логические выражения)', () => {
  for (const t of zadaniyaPoTipu('3')) {
    const { mode, jsExpr, lo, hi } = t.data;
    const fn = new Function('x', `return Boolean(${jsExpr});`);
    const ok = [];
    for (let x = lo; x <= hi; x++) if (fn(x)) ok.push(x);
    assert.ok(ok.length > 0, t.id);
    const expect = mode === 'min' ? Math.min(...ok) : Math.max(...ok);
    assert.equal(Number(t.answer), expect, t.id);
  }
});

test('независимая проверка ответов № 4 (кратчайший путь перебором Беллмана–Форда)', () => {
  for (const t of zadaniyaPoTipu('4')) {
    const { nodes, edges, src, dst } = t.data;
    const dist = Object.fromEntries(nodes.map((n) => [n, Infinity]));
    dist[src] = 0;
    for (let k = 0; k < nodes.length - 1; k++) {
      for (const [a, b, w] of edges) {
        if (dist[a] + w < dist[b]) dist[b] = dist[a] + w;
        if (dist[b] + w < dist[a]) dist[a] = dist[b] + w;
      }
    }
    assert.equal(Number(t.answer), dist[dst], t.id);
    assert.ok(matrixOf(nodes, edges).length === nodes.length);
  }
});

test('независимая проверка ответов № 5 (исполнитель)', () => {
  for (const t of zadaniyaPoTipu('5')) {
    const { c1, prog, start, end } = t.data;
    const b = Number(t.answer);
    const m = /(прибавь|вычти) (\d+)/.exec(c1);
    assert.ok(m, t.id);
    const delta = m[1] === 'прибавь' ? Number(m[2]) : -Number(m[2]);
    let v = start;
    for (const ch of prog) v = ch === '1' ? v + delta : v * b;
    assert.equal(v, end, t.id);
  }
});

test('независимая проверка ответов № 6 (программа с условием)', () => {
  for (const t of zadaniyaPoTipu('6')) {
    const fn = new Function('s', 't', `return Boolean(${t.data.condJs});`);
    const cnt = t.data.pairs.reduce((acc, [s, tv]) => acc + (fn(s, tv) ? 1 : 0), 0);
    assert.equal(Number(t.answer), cnt, t.id);
  }
});

test('независимая проверка ответов № 7 (адрес файла в сети)', () => {
  for (const t of zadaniyaPoTipu('7')) {
    const dict = Object.fromEntries(t.data.parts);
    const rebuilt = [...t.answer].map((ch) => dict[ch]).join('');
    assert.equal(rebuilt, t.data.url, t.id);
  }
});

test('независимая проверка ответов № 8 (круги Эйлера)', () => {
  for (const t of zadaniyaPoTipu('8')) {
    const { a, b, c } = t.data;
    assert.equal(Number(t.answer), a + b - c, t.id);
  }
});

test('независимая проверка ответов № 9 (число путей прямым перебором)', () => {
  for (const t of zadaniyaPoTipu('9')) {
    const { edges, src, dst } = t.data;
    const adj = {};
    for (const [u, v] of edges) {
      if (!adj[u]) adj[u] = [];
      adj[u].push(v);
    }
    let count = 0;
    const walk = (u, path) => {
      if (u === dst) { count++; return; }
      for (const v of adj[u] ?? []) {
        if (!path.includes(v)) walk(v, [...path, v]);
      }
    };
    walk(src, [src]);
    assert.equal(Number(t.answer), count, t.id);
  }
});

test('независимая проверка ответов № 10 (системы счисления)', () => {
  for (const t of zadaniyaPoTipu('10')) {
    const vals = t.data.nums.map(([s, b]) => parseInt(s, b));
    const expect = t.data.mode === 'max' ? Math.max(...vals) : Math.min(...vals);
    assert.equal(Number(t.answer), expect, t.id);
  }
});

test('готовые варианты (8 шт.) без повторов и 300 случайных вариантов валидны', () => {
  assert.equal(VARIANTS.length, 8);
  const usedPart1 = new Set();
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 16);
    assert.equal(summaBallov(v), 21);
    for (const t of v.slice(0, 10)) {
      assert.equal(usedPart1.has(t.id), false, `повтор ${t.id}`);
      usedPart1.add(t.id);
    }
  }
  for (let s = 1; s <= 300; s++) {
    const v = sobratVariant(s);
    assert.equal(v.length, 16);
    assert.equal(summaBallov(v), 21);
    assert.ok(v.every((t) => t && t.prompt && t.answer));
  }
});

test('SVG без <path>, CSV корректный, нет длинного тире, проверка ответов гибкая', () => {
  for (const t of TASKS) {
    const svg = svgZadaniya(t);
    if (svg) assert.equal(/<path\b/i.test(svg), false, t.id);
  }
  const csv = csvTablicy();
  assert.ok(csv.includes('Имя;Класс;Балл'));
  assert.equal(CSV_DEMO.length, 12);

  // Нормализация ответа
  const t2 = zadaniyaPoTipu('2')[0];
  assert.equal(proveritOtvet(t2, `  ${t2.answer.toLowerCase()}  `).verno, true);
  assert.equal(normOtvet('  Ёжик, 1,5! '), 'ежик.1.5');
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(sklonenie(11, 'день', 'дня', 'дней'), 'дней');

  // План подготовки
  const plan = podgotovkaPoTemam(['1', '14'], 5, '2027-06-05', new Date(2027, 3, 1));
  assert.equal(plan.topics[0].type, '14');
  assert.equal(plan.potentialPoints, 4);

  // Проверка отсутствия длинного тире в движках
  for (const f of ['site/js/engine/ogeinf.js', 'site/js/engine/ogeinf-slova.js', 'site/js/ogeinf-stranica.js']) {
    const txt = readFileSync(f, 'utf8');
    assert.equal(txt.includes('\u2014'), false, `найдено длинное тире в ${f}`);
  }
});
