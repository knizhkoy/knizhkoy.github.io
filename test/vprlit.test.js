import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync } from 'node:fs';
import { CLASSES, CLASS_INFO, META, TYPE_ORDER } from '../site/js/engine/vprlit-dannye.js';
import {
  ballySlovo, gotovyyVariant, normOtvet, ocenkaPoBallam, podgotovkaPoTemam,
  proveritOtvet, schetSlov, sklonenie, slovaSlovo, sobratVariant, summaBallov,
  svgShemaSyuzheta, TASKS, VARIANTS, zadaniyaPoTipu,
} from '../site/js/engine/vprlit.js';

test('метаданные и структура совпадают с описанием ВПР 2027 (4 задания, 20 баллов, 45 минут)', () => {
  assert.equal(META.taskCount, 4);
  assert.equal(META.maxPoints, 20);
  assert.equal(META.minutes, 45);
  assert.deepEqual(TYPE_ORDER, ['1', '2', '3', '4']);
  for (const klass of CLASSES) {
    const info = CLASS_INFO[klass];
    assert.equal(info.structure.length, 4);
    const pts = info.structure.map((r) => r.maxPoints);
    assert.deepEqual(pts, [5, 3, 5, 7], `баллы в ${klass} классе`);
    assert.equal(pts.reduce((a, b) => a + b, 0), 20);
    const base = info.structure.filter((r) => r.level === 'Б').reduce((a, r) => a + r.maxPoints, 0);
    const adv = info.structure.filter((r) => r.level === 'П').reduce((a, r) => a + r.maxPoints, 0);
    assert.equal(base, 13);
    assert.equal(adv, 7);
  }
});

test('шкала перевода первичных баллов в отметку для 5–8 классов', () => {
  for (let b = 0; b <= 8; b++) assert.equal(ocenkaPoBallam(b), 2);
  for (let b = 9; b <= 12; b++) assert.equal(ocenkaPoBallam(b), 3);
  for (let b = 13; b <= 16; b++) assert.equal(ocenkaPoBallam(b), 4);
  for (let b = 17; b <= 20; b++) assert.equal(ocenkaPoBallam(b), 5);
  assert.throws(() => ocenkaPoBallam(-1));
  assert.throws(() => ocenkaPoBallam(21));
});

test('банк заданий: количество, уникальные id, без длинного тире и чужих имён, объём образцов', () => {
  assert.equal(TASKS.length, 4 * (8 + 12 + 8 + 8));
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  const forbidden = ['Аня', 'Вася', 'Саша', 'Маша', 'Дима', 'Юля', 'Женя', 'Коляша'];

  for (const klass of CLASSES) {
    assert.equal(zadaniyaPoTipu(klass, '1').length, 8, `${klass} кл. № 1`);
    assert.equal(zadaniyaPoTipu(klass, '2').length, 12, `${klass} кл. № 2`);
    assert.equal(zadaniyaPoTipu(klass, '3').length, 8, `${klass} кл. № 3`);
    assert.equal(zadaniyaPoTipu(klass, '4').length, 8, `${klass} кл. № 4`);
  }

  for (const t of TASKS) {
    const raw = JSON.stringify(t);
    assert.ok(!raw.includes('\u2014'), `длинное тире в ${t.id}`);
    assert.ok(t.prompt && t.hint && t.fakt && Array.isArray(t.steps) && t.steps.length > 0, `пустые поля в ${t.id}`);
    for (const nm of forbidden) assert.ok(!raw.includes(nm), `запрещённое слово ${nm} в ${t.id}`);

    if (t.type === '2') {
      assert.equal(t.sub.length, 3, `не 3 подпункта в ${t.id}`);
      for (const s of t.sub) {
        assert.ok(s.q && s.answer && s.hint && s.step, `пустой подпункт в ${t.id}`);
        assert.equal(schetSlov(s.answer), 1, `ответ должен быть одним словом в ${t.id}: «${s.answer}»`);
      }
    } else {
      assert.ok(t.sample && Array.isArray(t.criteria) && t.criteria.length >= 3, `нет образца/критериев в ${t.id}`);
      assert.ok(schetSlov(t.sample) >= t.minWords, `короткий образец в ${t.id}: ${schetSlov(t.sample)} < ${t.minWords}`);
    }
  }
});

test('тексты помечены как свои, не повторяются, задания 2–4 варианта идут по одному фрагменту', () => {
  for (const t of TASKS) {
    assert.equal(t.source, 'Текст составлен для тренировки', t.id);
    assert.ok(t.text, `нет текста в ${t.id}`);
    if (t.sample) assert.ok(!/…|\.\.\./.test(t.sample), `обрезанный образец ${t.id}`);
  }
  for (const klass of CLASSES) {
    for (const tp of ['1', '2']) {
      const pool = zadaniyaPoTipu(klass, tp);
      assert.equal(new Set(pool.map((t) => t.text)).size, pool.length, `повтор текста ${klass}/${tp}`);
    }
    const all = [...VARIANTS[klass].map((_, i) => gotovyyVariant(klass, i))];
    for (let s = 1; s <= 100; s++) all.push(sobratVariant(klass, s));
    for (const v of all) {
      assert.equal(v[1].text, v[2].text);
      assert.equal(v[1].text, v[3].text);
    }
  }
  const samples = TASKS.filter((t) => t.sample).map((t) => t.sample);
  assert.equal(new Set(samples).size, samples.length, 'повтор образца');
  for (const t of TASKS.filter((x) => x.sample)) {
    assert.ok(schetSlov(t.sample) >= t.minWords + 10, `образец впритык ${t.id}: ${schetSlov(t.sample)}`);
  }
  const nachala = TASKS.filter((t) => t.sample).map((t) => t.sample.split(/(?<=[.!?])\s/)[0]);
  assert.equal(new Set(nachala).size, nachala.length, 'одинаковое первое предложение');
});

test('вопросы и подсказки не выдают краткий ответ, слово № 3 есть в тексте', () => {
  const slova = (s) => normOtvet(s).split(' ');
  const osnova = (w) => (w.length > 5 ? w.slice(0, w.length - 2) : w);
  const vydaet = (tekst, answer) => slova(tekst).some((w) => w.startsWith(osnova(normOtvet(answer))));
  for (const t of TASKS.filter((x) => x.type === '2')) {
    const vTekste = slova(t.text);
    assert.ok(t.sub[2].accept.some((f) => vTekste.includes(normOtvet(f))), `слова нет в тексте ${t.id}: ${t.sub[2].answer}`);
    for (const s of t.sub) {
      assert.ok(!vydaet(s.hint, s.answer), `подсказка выдаёт ответ ${t.id}: ${s.answer} – ${s.hint}`);
      assert.ok(!vydaet(s.q, s.answer), `вопрос выдаёт ответ ${t.id}: ${s.answer} – ${s.q}`);
      for (const o of TASKS.filter((x) => x.frag === t.frag && x.type !== '2')) {
        assert.ok(!vydaet(`${o.prompt} ${o.hint}`, s.answer), `${o.id} выдаёт ответ ${t.id}: ${s.answer}`);
      }
    }
  }
});

test('проверка всех ответов задания 2 и частичных баллов (0, 1, 2, 3)', () => {
  const shortTasks = TASKS.filter((t) => t.type === '2');
  for (const t of shortTasks) {
    const allRight = t.sub.map((s) => s.answer);
    const r3 = proveritOtvet(t, allRight);
    assert.equal(r3.bally, 3, `полный балл в ${t.id}`);
    assert.equal(r3.verno, true);

    const r2 = proveritOtvet(t, [allRight[0], allRight[1], 'неверно']);
    assert.equal(r2.bally, 2, `2 из 3 в ${t.id}`);
    assert.equal(r2.verno, false);

    const r1 = proveritOtvet(t, ['неверно', allRight[1], '']);
    assert.equal(r1.bally, 1, `1 из 3 в ${t.id}`);

    const r0 = proveritOtvet(t, ['ошибка', 'нет', 'мимо']);
    assert.equal(r0.bally, 0, `0 из 3 в ${t.id}`);

    // проверка строки через запятую
    const rStr = proveritOtvet(t, allRight.join(', '));
    assert.equal(rStr.bally, 3, `проверка строкой в ${t.id}`);
  }
});

test('нормализация ответа (ё/е, регистр, лишние пробелы, знаки препинания)', () => {
  assert.equal(normOtvet('  СЛЁЗЫ!  '), 'слезы');
  assert.equal(normOtvet('«Эпитет»'), 'эпитет');
  assert.equal(normOtvet('   Аллитерация,   '), 'аллитерация');
  const open = TASKS.find((t) => t.type === '1');
  assert.equal(proveritOtvet(open, 'мой текст').manual, true);
});

test('разнообразие ответов в задании 2 (без повторения одного ответа подряд)', () => {
  for (const klass of CLASSES) {
    const pool = zadaniyaPoTipu(klass, '2');
    for (let j = 0; j < 3; j++) {
      const answers = pool.map((t) => normOtvet(t.sub[j].answer));
      assert.ok(new Set(answers).size >= 6, `мало разных ответов в ${klass} кл. подпункт ${j + 1}`);
      for (let i = 2; i < answers.length; i++) {
        assert.ok(!(answers[i] === answers[i - 1] && answers[i] === answers[i - 2]), `три одинаковых ответа подряд в ${klass} кл.`);
      }
    }
  }
});

test('8 готовых вариантов на класс без повторов задания 2 и всегда 20 баллов', () => {
  for (const klass of CLASSES) {
    assert.equal(VARIANTS[klass].length, 8);
    const t2Ids = [];
    for (let i = 0; i < 8; i++) {
      const v = gotovyyVariant(klass, i);
      assert.equal(v.length, 4);
      assert.equal(summaBallov(v), 20);
      assert.deepEqual(v.map((t) => t.type), TYPE_ORDER);
      t2Ids.push(v[1].id);
    }
    assert.equal(new Set(t2Ids).size, 8, `повтор № 2 в ${klass} кл.`);
  }
});

test('300 собранных вариантов без пустых мест и всегда 20 баллов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const klass = CLASSES[seed % CLASSES.length];
    const v = sobratVariant(klass, seed);
    assert.equal(v.length, 4);
    assert.equal(summaBallov(v), 20);
    assert.ok(v.every((t) => t && t.id && t.prompt));
  }
});

test('склонения, подсчёт слов, план подготовки и безопасный SVG', () => {
  assert.equal(sklonenie(1, 'балл', 'балла', 'баллов'), 'балл');
  assert.equal(sklonenie(3, 'балл', 'балла', 'баллов'), 'балла');
  assert.equal(sklonenie(5, 'балл', 'балла', 'баллов'), 'баллов');
  assert.equal(ballySlovo(7), '7\u00a0баллов');
  assert.equal(slovaSlovo(21), '21\u00a0слово');
  assert.equal(schetSlov('  Один, два – три!  '), 3);

  const plan = podgotovkaPoTemam(['2', '4'], '5');
  assert.equal(plan.targetPoints, 17);
  assert.equal(plan.priority.length, 2);
  assert.ok(plan.calendar.length >= 1);

  const svg = svgShemaSyuzheta();
  assert.ok(svg.includes('<svg') && !svg.includes('aria-label') && !svg.includes('<ellipse'));
});

test('размер каждого файла данных меньше 300 КБ', () => {
  for (const f of [
    'site/js/engine/vprlit-dannye.js',
    'site/js/engine/vprlit-bank-56.js',
    'site/js/engine/vprlit-bank-78.js',
    'site/js/engine/vprlit.js',
  ]) {
    assert.ok(statSync(f).size < 300 * 1024, `файл больше 300 КБ: ${f}`);
  }
});
