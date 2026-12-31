// Автотесты движка и банка вопросов «Тесты 7 класс».
// Не читает podklyuchenie.json и папку sborka.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  PREDMETY,
  zagruzitPredmet,
  vzyatVoprosy,
  proveritOtvet,
  ocenkaPoVernym,
  slovoVoprosov,
  slovoVariantov,
  proveritRaschet,
  sobratKontrolnuyu,
} from '../site/js/engine/test7.js';

const EXPECTED_COUNTS = {
  fiz: 120,
  ist: 100,
  bio: 75,
  geo: 60,
  alg: 75,
  geom: 45,
  rus: 60,
  inf: 20,
};

const GARBAGE_SUFFIX_RE = /(?:(?:\s*\((?:после упрощения|при расчёте|по формуле|в ответе|без скобок|точно|у растений|в природе|в школьном курсе|по строению|обычно|в большинстве|приближённо|без учёта потерь|по шкале|по площади|в полушарии|в океане|по данным|на карте|по атласу|по теореме|по рисунку|по чертежу|в коде|в памяти|в файле|на диске|в программе|в [XV]+I* веке|по хроникам|в Европе|в ту эпоху|условно|по правилу|на письме|в тексте|в предложении|по форме|в этом слове)\))|(?:\s+(?:по расчёту|по формуле|в опыте)))\s*$/i;

function normVariant(v) {
  return String(v).trim().toLowerCase().replace(/\s+/g, '');
}

async function loadAll() {
  const all = [];
  for (const p of PREDMETY) {
    const list = await zagruzitPredmet(p.id);
    all.push({ p, list });
  }
  return all;
}

test('8 предметов, всего не меньше 450 вопросов, точные объёмы по предметам', async () => {
  assert.equal(PREDMETY.length, 8);
  const all = await loadAll();
  let total = 0;
  for (const { p, list } of all) {
    assert.equal(list.length, EXPECTED_COUNTS[p.id], `${p.id}: ожидалось ${EXPECTED_COUNTS[p.id]}, получено ${list.length}`);
    total += list.length;
  }
  assert.ok(total >= 450, `всего вопросов ${total} < 450`);
});

test('каждый вопрос: 4 уникальных варианта (без регистра и пробелов), один верный, непустое объяснение', async () => {
  const all = await loadAll();
  const seenQ = new Set();
  for (const { p, list } of all) {
    for (const q of list) {
      assert.ok(q.q && q.q.trim().length > 5, `${p.id}: пустой вопрос`);
      assert.ok(!seenQ.has(q.q.trim().toLowerCase()), `${p.id}: повтор вопроса «${q.q}»`);
      seenQ.add(q.q.trim().toLowerCase());
      assert.equal(q.v.length, 4, `${p.id}: не 4 варианта в «${q.q}»`);
      assert.equal(new Set(q.v.map(normVariant)).size, 4, `${p.id}: повторяются варианты в «${q.q}»`);
      if (Array.isArray(q.o)) {
        assert.equal(q.o.length, 2);
      } else {
        assert.ok(q.o >= 0 && q.o < 4, `${p.id}: неверный индекс ответа в «${q.q}»`);
      }
      assert.ok(q.e && q.e.trim().length > 5, `${p.id}: пустое объяснение в «${q.q}»`);
    }
  }
});

test('ни один вариант не кончается мусорной припиской', async () => {
  const all = await loadAll();
  for (const { p, list } of all) {
    for (const q of list) {
      for (const opt of q.v) {
        assert.ok(
          !GARBAGE_SUFFIX_RE.test(String(opt)),
          `${p.id}: мусорная приписка в «${opt}» (вопрос: «${q.q}»)`,
        );
      }
    }
  }
});

test('верные ответы распределены поровну по позициям 0..3', async () => {
  const all = await loadAll();
  const counts = [0, 0, 0, 0];
  let n = 0;
  for (const { list } of all) {
    for (const q of list) {
      if (!Array.isArray(q.o)) {
        counts[q.o]++;
        n++;
      }
    }
  }
  const avg = n / 4;
  for (let i = 0; i < 4; i++) {
    assert.ok(Math.abs(counts[i] - avg) <= 4, `позиция ${i}: ${counts[i]} при среднем ${avg}`);
  }
});

test('самый длинный вариант верен не чаще чем в трети вопросов', async () => {
  const all = await loadAll();
  let strictLongest = 0;
  let total = 0;
  for (const { list } of all) {
    for (const q of list) {
      if (Array.isArray(q.o)) continue;
      total++;
      const clen = String(q.v[q.o]).length;
      const otherMax = Math.max(...q.v.filter((_, i) => i !== q.o).map((x) => String(x).length));
      if (clen > otherMax) strictLongest++;
    }
  }
  assert.ok(strictLongest / total <= 1 / 3, `строго самый длинный: ${strictLongest}/${total}`);
});

test('все расчётные ответы совпадают с независимым вычислением', async () => {
  const all = await loadAll();
  let checked = 0;
  for (const { p, list } of all) {
    for (const q of list) {
      if (q.calc) {
        checked++;
        assert.ok(proveritRaschet(q.calc), `${p.id}: ошибка расчёта в «${q.q}» (${JSON.stringify(q.calc)})`);
      }
    }
  }
  assert.ok(checked >= 50, `слишком мало проверенных расчётов: ${checked}`);
});

test('нет длинного тире и файлы вопросов до 120 КБ', () => {
  const files = [
    'site/js/engine/test7.js',
    ...PREDMETY.map((p) => `site/js/engine/test7-${p.id}.js`),
    'site/js/test7-stranica.js',
  ];
  for (const f of files) {
    const url = new URL(`../${f}`, import.meta.url);
    const size = statSync(url).size;
    assert.ok(size < 120_000, `${f} больше 120 КБ: ${size}`);
    const txt = readFileSync(url, 'utf8');
    assert.ok(!txt.includes('\u2014'), `${f}: найдено длинное тире`);
  }
});

test('отметки, склонения и выборка вопросов работают точно', async () => {
  assert.equal(ocenkaPoVernym(10, 10), 5);
  assert.equal(ocenkaPoVernym(9, 10), 5);
  assert.equal(ocenkaPoVernym(8, 10), 4);
  assert.equal(ocenkaPoVernym(7, 10), 4);
  assert.equal(ocenkaPoVernym(6, 10), 3);
  assert.equal(ocenkaPoVernym(5, 10), 3);
  assert.equal(ocenkaPoVernym(4, 10), 2);
  assert.equal(slovoVoprosov(1), '1 вопрос');
  assert.equal(slovoVoprosov(3), '3 вопроса');
  assert.equal(slovoVoprosov(5), '5 вопросов');
  assert.equal(slovoVariantov(2), '2 варианта');
  const fiz = await zagruzitPredmet('fiz');
  const part = vzyatVoprosy(fiz, 'davl', 10, () => 0.42);
  assert.equal(part.length, 10);
  assert.ok(part.every((q) => q.k === 'davl'));
  assert.equal(proveritOtvet(part[0], part[0].o), true);
});

test('контрольная для PDF формирует варианты, бланк и ответы без NaN', async () => {
  const alg = await zagruzitPredmet('alg');
  const pages = sobratKontrolnuyu(alg, {
    predmetNazv: 'Алгебра',
    temaNazv: 'Все темы',
    skolko: 10,
    varianty: 3,
    rand: () => 0.25,
  });
  assert.ok(pages.length >= 5, `ожидалось не меньше 5 страниц, получено ${pages.length}`);
  const ser = JSON.stringify(pages);
  assert.ok(!/NaN|undefined|\[object/.test(ser));
  assert.ok(!ser.includes('\u2014'));
});
