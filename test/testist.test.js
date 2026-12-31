// Автотесты движка и банка вопросов «Тесты по истории».
// Не читает podklyuchenie.json и папку sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TEMY,
  DATY,
  DATY_ROSSII_TAB,
  DATY_MIRA_TAB,
  PRAVITELI,
  PONYATIYA,
  zagruzitTemu,
  zagruzitVse,
  otmetka,
  proveritOtvet,
  vybratVoprosy,
  sostavitKontrolnuyu,
  generator,
  slovaVoprosov,
  slovaVernyh,
  slovaOshibok,
} from '../site/js/engine/testist.js';

const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
const normKey = (s) => String(s).toLowerCase().replace(/[^а-яёa-z0-9]/g, '');

// Запрещённые мусорные приписки в скобках и в конце вариантов ответа.
const MUSOR_RE = /\((по формуле|по расч[ёе]ту|в природе|в школьном курсе|обычно|в большинстве|в ответе|без скобок|после упрощения|приближ[ёе]нно|без уч[ёе]та потерь|по шкале|по теореме|по рисунку|по чертежу|точно|в коде|в памяти|в файле|на диске|в программе|по хроникам|в Европе|в ту эпоху|условно|по площади|в полушарии|в океане|по данным|на карте|по атласу|по правилу|на письме|в тексте|в предложении|по форме|в этом слове|в [IVX]+ веке)\)|\b(по формуле|по расч[ёе]ту|в опыте|в природе|в ту эпоху|условно)$/i;

test('банк содержит 12 тем по 30 вопросов (всего 360) и 120 дат', async () => {
  assert.equal(TEMY.length, 12);
  let vsego = 0;
  for (const t of TEMY) {
    const qs = await zagruzitTemu(t.id);
    assert.equal(qs.length, 30, `Тема ${t.id}: ожидалось 30, получено ${qs.length}`);
    vsego += qs.length;
  }
  assert.equal(vsego, 360);
  assert.equal(DATY.length, 120);
  assert.equal(DATY_ROSSII_TAB.length, 40);
  assert.equal(DATY_MIRA_TAB.length, 25);
  assert.ok(PRAVITELI.length >= 20);
  assert.equal(PONYATIYA.length, 10);
});

test('каждый вопрос: 4 уникальных варианта, без мусорных приписок и длинного тире', async () => {
  const seen = new Set();
  const vse = await zagruzitVse();
  for (const q of vse) {
    assert.ok(!q.vopros.includes('\u2014'), `Длинное тире в вопросе: ${q.vopros}`);
    assert.ok(!q.poyasnenie.includes('\u2014'), `Длинное тире в пояснении: ${q.vopros}`);
    assert.equal(q.varianty.length, 4, `Не 4 варианта: ${q.vopros}`);
    const unikalnye = new Set(q.varianty.map(norm));
    assert.equal(unikalnye.size, 4, `Дублирующиеся варианты: ${q.vopros}`);
    for (const v of q.varianty) {
      assert.ok(v.trim().length > 0, `Пустой вариант: ${q.vopros}`);
      assert.ok(!v.includes('\u2014'), `Длинное тире в варианте: ${q.vopros} -> ${v}`);
      assert.ok(!MUSOR_RE.test(v.trim()), `Мусорная приписка в варианте: ${q.vopros} -> ${v}`);
    }
    assert.ok(Number.isInteger(q.otv) && q.otv >= 0 && q.otv < 4, `Неверный индекс otv: ${q.vopros}`);
    assert.ok(q.poyasnenie && q.poyasnenie.trim().length >= 10, `Слишком короткое пояснение: ${q.vopros}`);
    const k = normKey(q.vopros);
    assert.ok(!seen.has(k), `Повтор вопроса: ${q.vopros}`);
    seen.add(k);
  }
});

test('справочник дат и таблицы без длинных тире и дублей', () => {
  const seen = new Set();
  for (const [god, sob, gr] of DATY) {
    assert.ok(god && sob && (gr === 'ru' || gr === 'mir'));
    assert.ok(!god.includes('\u2014') && !sob.includes('\u2014'), `Длинное тире в датах: ${god} ${sob}`);
    const k = normKey(`${god} ${sob}`);
    assert.ok(!seen.has(k), `Повтор даты: ${god} ${sob}`);
    seen.add(k);
  }
  for (const [a, b] of [...DATY_ROSSII_TAB, ...DATY_MIRA_TAB, ...PRAVITELI, ...PONYATIYA]) {
    assert.ok(!String(a).includes('\u2014') && !String(b).includes('\u2014'), `Длинное тире в таблице: ${a}`);
  }
});

test('верные ответы распределены равномерно, самый длинный верен не чаще трети', async () => {
  const vse = await zagruzitVse();
  const pos = [0, 0, 0, 0];
  let strictLongest = 0;
  for (const q of vse) {
    pos[q.otv]++;
    const lens = q.varianty.map((s) => s.length);
    const maxL = Math.max(...lens);
    if (lens.filter((x) => x === maxL).length === 1 && lens[q.otv] === maxL) strictLongest++;
  }
  for (let i = 0; i < 4; i++) {
    assert.ok(pos[i] >= 80 && pos[i] <= 100, `Неравномерные позиции ответов: ${pos.join(', ')}`);
  }
  assert.ok(strictLongest <= vse.length / 3, `Самый длинный вариант верен слишком часто: ${strictLongest}/${vse.length}`);
});

test('проверка ответа и вычисление отметки', async () => {
  const qs = await zagruzitTemu('vov');
  const ok = proveritOtvet(qs[0], qs[0].otv);
  assert.equal(ok.verno, true);
  assert.equal(ok.pravilnyy, qs[0].varianty[qs[0].otv]);
  const bad = proveritOtvet(qs[0], (qs[0].otv + 1) % 4);
  assert.equal(bad.verno, false);

  assert.equal(otmetka(10, 10).ball, 5);
  assert.equal(otmetka(9, 10).ball, 5);
  assert.equal(otmetka(7, 10).ball, 4);
  assert.equal(otmetka(5, 10).ball, 3);
  assert.equal(otmetka(4, 10).ball, 2);
  assert.equal(otmetka(0, 0).ball, 2);
});

test('выборка вопросов и сборка контрольной для класса', async () => {
  const qs = await zagruzitTemu('rus');
  const rnd = generator(123);
  const vybr = vybratVoprosy(qs, 10, rnd);
  assert.equal(vybr.length, 10);
  assert.equal(new Set(vybr.map((x) => x.vopros)).size, 10);

  const kr = sostavitKontrolnuyu(qs, 8, 4, generator(99));
  assert.equal(kr.length, 4);
  for (const v of kr) {
    assert.equal(v.voprosy.length, 8);
    for (const q of v.voprosy) {
      assert.equal(q.varianty.length, 4);
      assert.equal(['А', 'Б', 'В', 'Г'][q.otv], q.bukva);
    }
  }
});

test('склонения чисел в подписях', () => {
  assert.equal(slovaVoprosov(1), '1\u00a0вопрос');
  assert.equal(slovaVoprosov(2), '2\u00a0вопроса');
  assert.equal(slovaVoprosov(5), '5\u00a0вопросов');
  assert.equal(slovaVoprosov(11), '11\u00a0вопросов');
  assert.equal(slovaVernyh(1), '1\u00a0верный ответ');
  assert.equal(slovaVernyh(3), '3\u00a0верных ответа');
  assert.equal(slovaVernyh(10), '10\u00a0верных ответов');
  assert.equal(slovaOshibok(1), '1\u00a0ошибка');
  assert.equal(slovaOshibok(4), '4\u00a0ошибки');
  assert.equal(slovaOshibok(12), '12\u00a0ошибок');
});
