// Автотесты для страницы «Тесты 8 класс»: качество банка, расчёты, движок и размеры файлов.
import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import {
  PREDMETY,
  BUKVY,
  VSEGO_VOPROSOV,
  zagrPredmet,
  otmetka,
  vybratVoprosy,
  variantyKontrolnoy,
  listyKontrolnoy,
  sklonenieVoprosov,
  proveritRaschet,
} from '../site/js/engine/test8.js';

const BAD_PAREN = /\((по формуле|после упрощения|при расчёте|в ответе|без скобок|точно|приближённо|без учёта потерь|по шкале|по площади|в полушарии|в океане|по данным|на карте|по атласу|по теореме|по рисунку|по чертежу|в коде|в памяти|в файле|на диске|в программе|в XVI веке|в XVII веке|в XVIII веке|по хроникам|в Европе|в ту эпоху|условно|по правилу|на письме|в тексте|в предложении|по форме|в этом слове|у растений|в природе|в школьном курсе|по строению|обычно|в большинстве)\)/i;
const BAD_TAIL = /(по формуле|по расчёту|в опыте|после упрощения|при расчёте|в ответе|без скобок|в коде|в памяти|в файле|на диске|в программе)\s*$/i;
const ALLOWED_NAMES = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
const OTHER_NAMES = ['Вася', 'Зина', 'Аня', 'Лиза', 'Саша', 'Дима', 'Паша', 'Ваня', 'Нина', 'Вера', 'Гриша', 'Таня', 'Сергей', 'Андрей', 'Иван', 'Артём'];

const normOpt = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

async function loadAll() {
  const all = [];
  for (const p of PREDMETY) {
    const bank = await zagrPredmet(p.id);
    assert.equal(bank.length, p.vsego, `${p.id}: ожидалось ${p.vsego} вопросов, получено ${bank.length}`);
    for (const q of bank) all.push({ pred: p.id, ...q });
  }
  return all;
}

test('все 9 предметов загружаются, вопросов не меньше 450, размеры файлов в норме', async () => {
  const all = await loadAll();
  assert.equal(PREDMETY.length, 9);
  assert.equal(all.length, VSEGO_VOPROSOV);
  assert.ok(all.length >= 450, `всего вопросов ${all.length} < 450`);
  for (const p of PREDMETY) {
    const sz = statSync(new URL(`../site/js/engine/test8-${p.id}.js`, import.meta.url)).size;
    assert.ok(sz <= 120 * 1024, `test8-${p.id}.js слишком большой: ${sz} байт`);
  }
  for (const f of ['test8.js', 'test8-slova.js']) {
    const sz = statSync(new URL(`../site/js/engine/${f}`, import.meta.url)).size;
    assert.ok(sz <= 300 * 1024, `${f} превышает 300 КБ`);
  }
  assert.ok(statSync(new URL('../site/js/test8-stranica.js', import.meta.url)).size <= 300 * 1024);
});

test('качество вариантов: 4 уникальных, без мусорных приписок в скобках и в конце', async () => {
  const all = await loadAll();
  const seenQ = new Set();
  for (const [idx, q] of all.entries()) {
    const tag = `${q.pred}#${idx + 1}`;
    assert.ok(q.q && q.q.trim().length >= 10, `${tag}: пустой или слишком короткий вопрос`);
    assert.ok(q.o && q.o.trim().length >= 10, `${tag}: пустое или слишком короткое пояснение`);
    assert.equal(q.v.length, 4, `${tag}: должно быть ровно 4 варианта`);
    assert.ok(Number.isInteger(q.p) && q.p >= 0 && q.p <= 3, `${tag}: неверный индекс ответа ${q.p}`);

    // Проверка на дубли вопросов
    const qKey = normOpt(q.q);
    assert.ok(!seenQ.has(qKey), `${tag}: повтор вопроса «${q.q}»`);
    seenQ.add(qKey);

    // Проверка уникальности 4 вариантов без учёта регистра и пробелов
    const vSet = new Set(q.v.map(normOpt));
    assert.equal(vSet.size, 4, `${tag}: повторяющиеся варианты в «${q.q}»: ${JSON.stringify(q.v)}`);

    // Проверка на мусорные приписки
    for (const opt of q.v) {
      assert.ok(!BAD_PAREN.test(opt), `${tag}: мусорная приписка в скобках в «${opt}»`);
      assert.ok(!BAD_TAIL.test(opt), `${tag}: мусорный хвост в «${opt}»`);
    }

    // Проверка на длинное тире
    const full = [q.q, q.o, q.fraza ?? '', ...q.v].join(' ');
    assert.ok(!full.includes('\u2014'), `${tag}: найдено длинное тире (\u2014)`);

    // Проверка на запрещённые имена (кроме исторических деятелей в курсе истории)
    if (q.pred !== 'ist') {
      for (const nm of OTHER_NAMES) {
        const re = new RegExp(`(?<![А-ЯЁа-яё])${nm}(?![А-ЯЁа-яё])`);
        assert.ok(!re.test(full), `${tag}: имя вне списка «${nm}»`);
      }
    }
  }
  assert.ok(ALLOWED_NAMES.size === 8);
});

test('распределение верных ответов по позициям 0–3 равномерно, самый длинный не чаще 1/3', async () => {
  const all = await loadAll();
  const counts = [0, 0, 0, 0];
  let longestCorrect = 0;
  for (const q of all) {
    counts[q.p]++;
    const maxLen = Math.max(...q.v.map((x) => x.length));
    const minLen = Math.min(...q.v.map((x) => x.length));
    if (maxLen > minLen && q.v[q.p].length === maxLen) longestCorrect++;
  }
  const avg = all.length / 4;
  for (let i = 0; i < 4; i++) {
    assert.ok(Math.abs(counts[i] - avg) <= 10, `перекос позиций: ${JSON.stringify(counts)}`);
  }
  const share = longestCorrect / all.length;
  assert.ok(share <= 1 / 3, `самый длинный вариант верен слишком часто: ${(share * 100).toFixed(1)}%`);
});

test('все расчётные ответы и коэффициенты уравнений сходятся с независимой проверкой', async () => {
  const all = await loadAll();
  let checked = 0;
  for (const [idx, q] of all.entries()) {
    if (q.calc) {
      checked++;
      assert.ok(proveritRaschet(q.calc), `${q.pred}#${idx + 1}: расчёт не сошёлся: ${JSON.stringify(q.calc)}`);
    }
  }
  assert.ok(checked >= 30, `проверено мало расчётных вопросов: ${checked}`);
});

test('функции движка: отметка, склонение, выборка, контрольная и листы PDF', async () => {
  assert.equal(otmetka(10, 10).ocenka, 5);
  assert.equal(otmetka(9, 10).ocenka, 5);
  assert.equal(otmetka(7, 10).ocenka, 4);
  assert.equal(otmetka(5, 10).ocenka, 3);
  assert.equal(otmetka(4, 10).ocenka, 2);
  assert.equal(otmetka(0, 0).ocenka, 0);

  assert.equal(sklonenieVoprosov(1), '1 вопрос');
  assert.equal(sklonenieVoprosov(3), '3 вопроса');
  assert.equal(sklonenieVoprosov(5), '5 вопросов');
  assert.equal(sklonenieVoprosov(11), '11 вопросов');
  assert.equal(sklonenieVoprosov(21), '21 вопрос');

  let seed = 42;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const fiz = await zagrPredmet('fiz');
  const sel = vybratVoprosy(fiz, 'teplo', 10, rnd);
  assert.equal(sel.length, 10);
  assert.ok(sel.every((q) => q.t === 'teplo' && q.v.length === 4 && BUKVY[q.p]));

  const vars = variantyKontrolnoy(fiz, 'vse', 10, 3, rnd);
  assert.equal(vars.length, 3);
  assert.ok(vars.every((x) => x.length === 10));

  const pages = listyKontrolnoy('Физика', 'Всё вместе', vars);
  assert.ok(pages.length >= 5, 'должны быть 3 варианта + бланк + ответы');
  for (const pg of pages) {
    for (const item of pg) {
      if (item.t !== undefined) assert.ok(!/undefined|NaN|null/.test(item.t));
    }
  }
});
