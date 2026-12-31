import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/vprinf7-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov,
  svgZadaniya, zadaniyaPoTipu,
} from '../site/js/engine/vprinf7.js';

test('структура совпадает с официальным описанием ВПР 2027 (15 заданий, 19 баллов)', () => {
  assert.equal(META.taskCount, 15);
  assert.equal(META.part1Count, 12);
  assert.equal(META.part2Count, 3);
  assert.equal(META.maxPoints, 19);
  assert.equal(STRUCTURE.length, 15);
  assert.equal(TYPE_ORDER.length, 15);
  const p1 = STRUCTURE.filter((r) => r[3] === 1).reduce((s, r) => s + Number(r[2]), 0);
  const p2 = STRUCTURE.filter((r) => r[3] === 2).reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(p1, 13);
  assert.equal(p2, 6);
  assert.equal(p1 + p2, 19);
  const bCount = STRUCTURE.filter((r) => r[4] === 'Б').length;
  const pCount = STRUCTURE.filter((r) => r[4] === 'П').length;
  assert.equal(bCount, 11);
  assert.equal(pCount, 4);
  const bPts = STRUCTURE.filter((r) => r[4] === 'Б').reduce((s, r) => s + Number(r[2]), 0);
  const pPts = STRUCTURE.filter((r) => r[4] === 'П').reduce((s, r) => s + Number(r[2]), 0);
  assert.equal(bPts, 13);
  assert.equal(pPts, 6);
});

test('шкала перевода первичных баллов в отметку (0–5, 6–10, 11–15, 16–19)', () => {
  for (let b = 0; b <= 5; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 6; b <= 10; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 11; b <= 15; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 16; b <= 19; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(20));
});

test('банк заданий: 14 на часть 1, 6 на часть 2, уникальные id, без длинного тире и чужих имён', () => {
  assert.equal(TASKS.length, 12 * 14 + 3 * 6);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  for (const tp of TYPE_ORDER) {
    const need = Number(tp) <= 12 ? 14 : 6;
    assert.equal(zadaniyaPoTipu(tp).length, need, `номер ${tp}`);
  }
  const forbiddenNames = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя', 'Кирилл', 'Ольга'];
  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.answer && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbiddenNames) assert.ok(!raw.includes(nm), `запрещённое слово ${nm} в ${t.id}`);
    if (t.options) {
      assert.equal(t.options.length, 4, `не 4 варианта в ${t.id}`);
      assert.equal(new Set(t.options).size, 4, `дубли вариантов в ${t.id}`);
    }
  }
  // Разнообразие позиций верного ответа в заданиях с выбором (2, 10, 11)
  for (const tp of ['2', '10', '11']) {
    const ansPos = new Set(zadaniyaPoTipu(tp).map((t) => t.answer));
    assert.equal(ansPos.size, 4, `не все позиции 1–4 использованы в № ${tp}`);
  }
});

test('8 готовых вариантов: 19 баллов и отсутствие повторов части 1', () => {
  assert.equal(VARIANTS.length, 8);
  const p1All = [];
  for (let i = 0; i < 8; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 15);
    assert.equal(summaBallov(v), 19);
    assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
    p1All.push(...v.filter((t) => t.part === 1).map((t) => t.id));
  }
  assert.equal(new Set(p1All).size, 8 * 12);
});

test('300 собранных вариантов: без пустых мест и всегда 19 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 15);
    assert.equal(summaBallov(v), 19);
    assert.ok(v.every((t) => t && t.id && t.answer !== ''));
  }
});

test('проверка ответов: нормализация, частичный балл № 12, самооценка № 14–15', () => {
  assert.equal(normOtvet('  1 024  байт '), '1024');
  assert.equal(normOtvet('2,5'), '2.5');
  assert.equal(normOtvet('Пиксёль'), 'пиксель');

  for (const t of TASKS) {
    if (t.kind === 'open') {
      assert.equal(proveritOtvet(t, 'любой').manual, true, t.id);
    } else {
      const r = proveritOtvet(t, t.answer);
      assert.equal(r.verno, true, `не принят верный ответ ${t.id}: ${t.answer}`);
      assert.equal(r.bally, t.maxPoints, `неполный балл ${t.id}`);
    }
  }

  const n12 = { kind: 'multi12', maxPoints: 2, part: 1, answer: '146' };
  assert.equal(proveritOtvet(n12, '641').bally, 2);
  assert.equal(proveritOtvet(n12, '14').bally, 1);
  assert.equal(proveritOtvet(n12, '145').bally, 1);
  assert.equal(proveritOtvet(n12, '257').bally, 0);
  assert.equal(proveritOtvet(n12, '157').bally, 1); // две замены – две ошибки
  assert.equal(proveritOtvet(n12, '1234567').bally, 0);
});

test('банк: ответы не по шаблону, адреса выдуманные, фрагменты адреса не повторяются', () => {
  for (const tp of ['1', '3', '5', '12']) {
    const count = {};
    for (const t of zadaniyaPoTipu(tp)) count[t.answer] = (count[t.answer] ?? 0) + 1;
    assert.ok(Math.max(...Object.values(count)) <= 2, `один ответ слишком часто в № ${tp}`);
  }
  for (const t of zadaniyaPoTipu('4')) {
    const frag = t.prompt.split('\n').filter((s) => /^[А-Ж]\) /.test(s)).map((s) => s.slice(3));
    assert.equal(new Set(frag).size, 7, t.id);
    const url = [...t.answer].map((c) => frag['АБВГДЕЖ'.indexOf(c)]).join('');
    assert.ok(t.displayAnswer.endsWith(`(${url})`), t.id);
    assert.match(url, /^(https?|ftp):\/\/[a-z]+\.example\.ru\/([a-z]+\/)?[a-z]+\.[a-z0-9]+$/, t.id);
  }
  const n13 = { kind: 'word', maxPoints: 1, answer: 'понедельник', accept: ['по понедельникам'] };
  assert.equal(proveritOtvet(n13, 'По понедельникам').verno, true);
  assert.equal(proveritOtvet({ kind: 'word', maxPoints: 1, answer: 'лес' }, 'ле').verno, false);
});

test('независимая проверка расчётов и декодирования (№ 6, 7, 8, 9, 10)', () => {
  // № 6: декодирование слева направо
  for (const t of zadaniyaPoTipu('6')) {
    const inv = Object.fromEntries(Object.entries(t.calc.cmap).map(([ch, code]) => [code, ch]));
    let s = t.calc.encoded;
    let decoded = '';
    while (s.length > 0) {
      const key = Object.keys(inv).find((k) => s.startsWith(k));
      assert.ok(key, `не удалось декодировать ${t.id}: ${s}`);
      decoded += inv[key];
      s = s.slice(key.length);
    }
    assert.equal(decoded, t.answer, `ошибка декодирования в ${t.id}`);
  }
  // № 7: единицы измерения
  const conv = {
    bytes_to_bits: (v) => v * 8,
    bits_to_bytes: (v) => v / 8,
    kb_to_bytes: (v) => v * 1024,
    bytes_to_kb: (v) => v / 1024,
    mb_to_kb: (v) => v * 1024,
    kb_to_mb: (v) => v / 1024,
    gb_to_mb: (v) => v * 1024,
    mb_to_gb: (v) => v / 1024,
    kb_to_bits: (v) => v * 1024 * 8,
    bits_to_kb: (v) => v / (1024 * 8),
  };
  for (const t of zadaniyaPoTipu('7')) {
    assert.equal(Number(t.answer), conv[t.calc.op](t.calc.val), `ошибка перевода единиц в ${t.id}`);
  }
  // № 8: алфавит и объём
  for (const t of zadaniyaPoTipu('8')) {
    const { mode, N, K, I_bytes } = t.calc;
    const iBits = Math.log2(N);
    const want = mode === 'vol_bytes' ? (K * iBits) / 8 : mode === 'vol_bits' ? K * iBits : mode === 'find_i' ? iBits : (I_bytes * 8) / iBits;
    assert.equal(Number(t.answer), want, `ошибка алфавита в ${t.id}`);
  }
  // № 9: скорость передачи
  for (const t of zadaniyaPoTipu('9')) {
    const { mode, a, b, ua, ub } = t.calc;
    let want;
    if (mode === 'time_s') {
      if (ua === 'байт' && ub === 'бит/с') want = (a * 8) / b;
      else if (ua === 'Кбайт' && ub === 'бит/с') want = (a * 1024 * 8) / b;
      else want = a / b;
    } else if (mode === 'vol_kb') want = (a * b) / 8;
    else if (mode === 'vol_bytes') want = (a * b) / 8;
    else if (mode === 'speed_bps') want = (a * 1024 * 8) / b;
    else want = (a * 8) / b;
    assert.equal(Number(t.answer), want, `ошибка скорости в ${t.id}`);
  }
  // № 10: объём фразы
  for (const t of zadaniyaPoTipu('10')) {
    const wantBytes = (t.calc.phrase.length * t.calc.bits) / 8;
    const chosenOpt = t.options[Number(t.answer) - 1];
    assert.ok(chosenOpt.startsWith(`${wantBytes} `), `ошибка объёма текста в ${t.id}: ${chosenOpt} vs ${wantBytes}`);
  }
});

test('все SVG-схемы валидны: без ellipse, aria-label, NaN и undefined', () => {
  const allowedTags = new Set(['svg', 'rect', 'line', 'polyline', 'polygon', 'circle', 'path', 'text']);
  let count = 0;
  for (const t of TASKS) {
    if (!t.svgType) continue;
    const svg = svgZadaniya(t);
    count += 1;
    assert.ok(svg.startsWith('<svg ') && svg.endsWith('</svg>'), t.id);
    assert.ok(!/aria-label/i.test(svg), `aria-label в ${t.id}`);
    assert.ok(!/<ellipse\b/i.test(svg), `ellipse в ${t.id}`);
    assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в SVG ${t.id}`);
    for (const m of svg.matchAll(/<([a-zA-Z]+)/g)) {
      assert.ok(allowedTags.has(m[1]), `запрещённый тег <${m[1]}> в ${t.id}`);
    }
  }
  assert.ok(count >= 60, `рисунков слишком мало: ${count}`);
});

test('план подготовки и склонение слова «балл»', () => {
  assert.equal(ballySlovo(1), '1 балл');
  assert.equal(ballySlovo(2), '2 балла');
  assert.equal(ballySlovo(5), '5 баллов');
  assert.equal(ballySlovo(19), '19 баллов');
  const p4 = podgotovkaPoTemam([], '4', '2027-04-26', new Date(2026, 11, 31));
  assert.equal(p4.targetPoints, 11);
  assert.ok(p4.calendar.length >= 1);
});

test('размер каждого рабочего файла строго до 300 КБ', () => {
  for (const rel of [
    'site/js/engine/vprinf7-zadachi-a.js',
    'site/js/engine/vprinf7-zadachi-b.js',
    'site/js/engine/vprinf7-dannye.js',
    'site/js/engine/vprinf7.js',
    'site/js/vprinf7-stranica.js',
    'scripts/lib/vprinf7-nabor.mjs',
  ]) {
    const buf = readFileSync(rel);
    assert.ok(buf.byteLength < 300 * 1024, `${rel}: ${buf.byteLength} байт`);
  }
});
