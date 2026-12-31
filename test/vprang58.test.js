import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CLASSES,
  countWords,
  getMeta,
  getTasks,
  getVariants,
  gotovyyVariant,
  ocenkaPoBallam,
  podgotovkaPoTemam,
  proveritOtvet,
  sobratVariant,
  summaBallov,
  zadaniyaPoTipu
} from '../site/js/engine/vprang58.js';

const FORBIDDEN_NAMES = [
  'Аня', 'Вася', 'Василий', 'Саша', 'Александр',
  'Маша', 'Дима', 'Дмитрий', 
  'Юля', 'Юлия', 'Женя', 'Евгений', 'Вера', 'Гриша'
];

test('структура и сумма баллов по всем 4 классам равна 25', () => {
  assert.deepEqual(CLASSES, [5, 6, 7, 8]);
  for (const g of CLASSES) {
    const m = getMeta(g);
    assert.equal(m.maxPoints, 25);
    assert.equal(m.minutes, 45);
    assert.equal(m.structure.length, 4);
    assert.equal(summaBallov(m.structure.map(r => r[2])), 25);
    assert.deepEqual(m.scale, [9, 14, 21, 25]);
  }
});

test('шкала перевода баллов 0–9/10–14/15–21/22–25', () => {
  for (const g of CLASSES) {
    assert.equal(ocenkaPoBallam(0, g).ocenka, 2);
    assert.equal(ocenkaPoBallam(9, g).ocenka, 2);
    assert.equal(ocenkaPoBallam(10, g).ocenka, 3);
    assert.equal(ocenkaPoBallam(14, g).ocenka, 3);
    assert.equal(ocenkaPoBallam(15, g).ocenka, 4);
    assert.equal(ocenkaPoBallam(21, g).ocenka, 4);
    assert.equal(ocenkaPoBallam(22, g).ocenka, 5);
    assert.equal(ocenkaPoBallam(25, g).ocenka, 5);
  }
});

test('объём банка заданий и уникальность id', () => {
  const allIds = new Set();
  for (const g of CLASSES) {
    assert.ok(zadaniyaPoTipu(g, '1').length >= 12);
    assert.ok(zadaniyaPoTipu(g, '2').length >= 12);
    assert.ok(zadaniyaPoTipu(g, '3').length >= 12);
    assert.ok(zadaniyaPoTipu(g, '4').length >= 5);
    for (const t of getTasks(g)) {
      assert.equal(allIds.has(t.id), false, `Повтор id: ${t.id}`);
      allIds.add(t.id);
      assert.ok(t.hint && t.hint.length > 10, `Нет подсказки: ${t.id}`);
      assert.ok(t.fakt && t.fakt.length > 10, `Нет fakt: ${t.id}`);
      assert.ok(Array.isArray(t.steps) && t.steps.length >= 2, `Мало шагов решения: ${t.id}`);
      if (t.kind === 'open') {
        assert.ok(t.sample && t.sample.length > 30, `Нет образца письма: ${t.id}`);
        assert.ok(Array.isArray(t.criteria) && t.criteria.length >= 3, `Нет критериев: ${t.id}`);
      } else {
        assert.equal(t.items.length, 5, `Должно быть 5 подпунктов: ${t.id}`);
      }
    }
  }
});

test('проверка всех ответов и частичных баллов (match5 и words5)', () => {
  for (const g of CLASSES) {
    for (const t of getTasks(g)) {
      if (t.kind === 'match5') {
        const right = t.items.map(it => String(it.ans));
        const rFull = proveritOtvet(t, right);
        assert.equal(rFull.ok, true, `Не прошёл полный match5: ${t.id}`);
        assert.equal(rFull.ball, 5);

        // Частичный балл: меняем 2 пункта на неверные
        const partial = [...right];
        partial[0] = partial[0] === '1' ? '2' : '1';
        partial[4] = partial[4] === '1' ? '2' : '1';
        const rPart = proveritOtvet(t, partial);
        assert.equal(rPart.ok, false);
        assert.equal(rPart.ball, 3, `Неверный частичный балл: ${t.id}`);
      } else if (t.kind === 'words5') {
        const right = t.items.map(it => it.ans);
        const rFull = proveritOtvet(t, right);
        assert.equal(rFull.ok, true, `Не прошёл полный words5: ${t.id}`);
        assert.equal(rFull.ball, 5);

        // Регистр и лишние пробелы
        const messy = right.map(w => `  ${w.toUpperCase()}  `);
        const rMessy = proveritOtvet(t, messy);
        assert.equal(rMessy.ball, 5, `Нормализация words5 не сработала: ${t.id}`);

        // Частичный балл
        const partial = [...right];
        partial[1] = 'wrongword';
        partial[3] = '';
        const rPart = proveritOtvet(t, partial);
        assert.equal(rPart.ball, 3, `Неверный частичный балл words5: ${t.id}`);
      } else if (t.kind === 'open') {
        assert.equal(proveritOtvet(t, '').ball, 0);
        assert.equal(proveritOtvet(t, '7').ball, 7);
        assert.equal(proveritOtvet(t, '15').ball, 10);
      }
    }
  }
});

test('8 готовых вариантов и 300 собранных вариантов на класс', () => {
  for (const g of CLASSES) {
    assert.equal(getVariants(g).length, 8);
    for (let i = 0; i < 8; i++) {
      const v = gotovyyVariant(g, i);
      assert.equal(v.length, 4);
      assert.equal(summaBallov(v.map(t => t.maxPoints)), 25);
    }
    for (let seed = 1; seed <= 300; seed++) {
      const v = sobratVariant(g, seed);
      assert.equal(v.length, 4);
      assert.equal(summaBallov(v.map(t => t.maxPoints)), 25);
    }
  }
});

test('разнообразие ответов match5 (не застревает на одной цифре)', () => {
  for (const g of CLASSES) {
    const counts = new Map();
    let total = 0;
    for (const t of getTasks(g)) {
      if (t.kind !== 'match5') continue;
      for (const it of t.items) {
        const k = String(it.ans);
        counts.set(k, (counts.get(k) || 0) + 1);
        total += 1;
      }
    }
    assert.ok(counts.size >= 3, `Мало разных ответов match5 в ${g} классе`);
    for (const [k, v] of counts.entries()) {
      assert.ok(v / total < 0.6, `Слишком частый ответ ${k} в ${g} классе: ${v}/${total}`);
    }
  }
});

test('счётчик слов и план подготовки', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords("Dear Tom, I'm happy to write!"), 6);
  const p = podgotovkaPoTemam(['4', '2'], 5, '');
  assert.equal(p.minScore, 22);
  assert.ok(p.plan.length >= 4);
  assert.equal(p.potentialGain, 15);
});

test('нет длинного тире, запрещённых имён и смешанной кириллицы в данных', () => {
  const files = [
    'site/js/engine/vprang58.js',
    'site/js/engine/vprang58-kl5.js',
    'site/js/engine/vprang58-kl6.js',
    'site/js/engine/vprang58-kl7.js',
    'site/js/engine/vprang58-kl8.js',
    'site/js/vprang58-stranica.js',
    'scripts/lib/vprang58-nabor.mjs'
  ];
  for (const f of files) {
    const stat = fs.statSync(f);
    assert.ok(stat.size < 300 * 1024, `Файл ${f} превышает 300 КБ`);
    const txt = fs.readFileSync(f, 'utf8');
    assert.equal(txt.includes('\u2014'), false, `Найдено длинное тире в ${f}`);
    for (const bad of FORBIDDEN_NAMES) {
      const re = new RegExp(`(?<![А-Яа-яЁё])${bad}(?![А-Яа-яЁё])`);
      assert.equal(re.test(txt), false, `Запрещённое имя/город «${bad}» в ${f}`);
    }
  }

  for (const g of CLASSES) {
    for (const t of getTasks(g)) {
      const fields = [t.audioScript || '', t.sample || '', t.prompt, ...(t.steps || []), ...(t.items || []).map(i => `${i.ans} ${(i.opts || []).join(' ')}`)];
      for (const s of fields) {
        assert.equal(/[A-Za-z][А-Яа-яЁё]|[А-Яа-яЁё][A-Za-z]/.test(s), false, `Смешанная кириллица/латиница в ${t.id}: ${s}`);
      }
    }
  }
});

test('письма: три вопроса в стимуле, образец в пределах объёма, с обращением, благодарностью, вопросом и концовкой', () => {
  const okna = { 5: [46, 60], 6: [60, 70], 7: [60, 70], 8: [90, 110] };
  const obraztsy = new Set();
  for (const g of CLASSES) {
    for (const t of zadaniyaPoTipu(g, '4')) {
      const pismo = t.prompt.match(/"([\s\S]+)"/)[1];
      assert.equal((pismo.match(/\?/g) || []).length, 3, `Не три вопроса: ${t.id}`);
      const n = countWords(t.sample);
      assert.ok(n >= okna[g][0] && n <= okna[g][1], `Объём образца ${t.id}: ${n}`);
      assert.match(t.sample, /^Dear [A-Z][a-z]+,\n\n/);
      assert.match(t.sample, /(Thanks|great to hear)/);
      assert.match(t.sample, /\?/);
      assert.match(t.sample, /Best wishes,\n[A-Z][a-z]+$/);
      assert.ok(t.displayAnswer.startsWith(`Образец (${n} `) && !t.displayAnswer.includes('...'), `Образец не полный: ${t.id}`);
      assert.equal(obraztsy.has(t.sample), false);
      obraztsy.add(t.sample);
    }
  }
});

test('тексты: объём чтения и аудирования по классам, без повторов', () => {
  const chtenie = { 5: [180, 205], 6: [245, 300], 7: [200, 350], 8: [250, 350] };
  const audio = { 5: 110, 6: 160, 7: 160, 8: 220 }; // слов при темпе около 110 в минуту
  const teksty = new Set();
  for (const g of CLASSES) {
    for (const t of zadaniyaPoTipu(g, '2')) {
      const telo = t.prompt.slice(t.prompt.indexOf('\n\n') + 2);
      const n = countWords(telo);
      assert.ok(n >= chtenie[g][0] && n <= chtenie[g][1], `Объём чтения ${t.id}: ${n}`);
      assert.equal(teksty.has(telo), false);
      teksty.add(telo);
    }
    for (const t of zadaniyaPoTipu(g, '1')) {
      assert.ok(countWords(t.audioScript) <= audio[g], `Длинная запись ${t.id}`);
      assert.equal(teksty.has(t.audioScript), false);
      teksty.add(t.audioScript);
    }
  }
});

test('ключи совпадают с ответами пунктов и не повторяют один шаблон', () => {
  for (const g of CLASSES) {
    const keys = [];
    for (const t of getTasks(g)) {
      if (t.kind !== 'match5') continue;
      assert.equal(t.answer, t.items.map((i) => i.ans).join(''), `Ключ: ${t.id}`);
      assert.equal(t.displayAnswer, t.answer);
      for (const i of t.items) {
        assert.equal(i.opts.length, 3);
        assert.equal(new Set(i.opts).size, 3, `Повтор вариантов: ${t.id}`);
      }
      keys.push(t.answer);
    }
    assert.equal(new Set(keys).size, keys.length, `Одинаковые ключи в ${g} классе`);
  }
});

test('8 класс, задание 3: пять пропусков по порядку, допустимые формы принимаются', () => {
  for (const t of zadaniyaPoTipu(8, '3')) {
    assert.equal([...t.prompt.matchAll(/\((\d)\)___ \(([A-Z]+)\)/g)].map((m) => m[1]).join(''), '12345', t.id);
    for (let i = 0; i < 5; i++) {
      for (const alt of t.items[i].alts) {
        const otvet = t.items.map((x) => x.ans);
        otvet[i] = alt.replace(/'/g, '\u2019');
        assert.equal(proveritOtvet(t, otvet).ball, 5, `${t.id}: ${alt}`);
      }
    }
  }
});