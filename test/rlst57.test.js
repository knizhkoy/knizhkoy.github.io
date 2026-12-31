import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  KLASSY, PREDMETY, PREDMETY_PO_KLASSU, TRUDNOST, TIPY, BANK,
  temy, sobrat, smeshannyy, formatCard, layoutList, plan, layoutPlan,
  ochistitImya, ochistitKlass, PROC_SUBJ,
} from '../site/js/engine/rlst57.js';
import { shirina } from '../site/js/engine/shirina.js';

const FILES = [
  'site/js/engine/rlst57.js',
  'site/js/engine/rlst57-mat.js',
  'site/js/engine/rlst57-5.js',
  'site/js/engine/rlst57-6.js',
  'site/js/engine/rlst57-7.js',
  'site/js/rlst57-stranica.js',
  'scripts/lib/rlst57-nabor.mjs',
];

test('размеры всех файлов строго меньше 300 КБ и без длинного тире', () => {
  for (const f of FILES) {
    const st = statSync(f);
    assert.ok(st.size < 300 * 1024, `${f}: размер ${st.size} >= 300 КБ`);
    const txt = readFileSync(f, 'utf8');
    assert.ok(!txt.includes('\u2014'), `${f}: найдено длинное тире`);
  }
});

test('банк карточек 5–7 классов: 2160 карточек, 6 типов по 4, без мусора', () => {
  let total = 0;
  for (const g of KLASSY) {
    for (const subj of PREDMETY_PO_KLASSU[g]) {
      if (PROC_SUBJ.has(subj)) continue;
      const list = BANK[g][subj];
      assert.equal(list.length, 6, `${g} ${subj}: ожидалось 6 тем`);
      for (const th of list) {
        assert.equal(th.cards.length, 24, `${g} ${subj} ${th.id}: ожидалось 24 карточки`);
        const counts = {};
        for (const c of th.cards) {
          total++;
          assert.ok(TIPY.includes(c.type), `Неизвестный тип ${c.type}`);
          assert.ok(c.prompt && c.answer && c.hint && c.solution, `Пустое поле в ${g} ${subj} ${th.id}`);
          const all = [c.type, c.prompt, c.answer, c.hint, c.solution].join(' ');
          assert.ok(!/NaN|undefined|null|\[object|→|←|⌫|≥|≤/.test(all), `Запрещённый текст/символ в ${g} ${subj} ${th.id}`);
          counts[c.type] = (counts[c.type] || 0) + 1;
        }
        for (const t of TIPY) {
          assert.equal(counts[t], 4, `${g} ${subj} ${th.id}: тип ${t} = ${counts[t]}`);
        }
      }
    }
  }
  assert.equal(total, 2160);
});

test('массовая генерация всех 30 процедурных тем (математика, алгебра, геометрия, физика)', () => {
  let checked = 0;
  for (const g of KLASSY) {
    for (const subj of PREDMETY_PO_KLASSU[g]) {
      if (!PROC_SUBJ.has(subj)) continue;
      const list = temy(g, subj);
      assert.equal(list.length, 6, `${g} ${subj}: должно быть 6 тем`);
      for (const t of list) {
        for (const d of [1, 2, 3]) {
          for (const seed of [1, 17, 42, 105, 777]) {
            const sh = sobrat(g, subj, t.id, d, 6, seed);
            assert.equal(sh.ok, true, `Ошибка сборки ${g} ${subj} ${t.id} d=${d} seed=${seed}`);
            assert.equal(sh.cards.length, 6);
            for (const c of sh.cards) {
              const s = JSON.stringify(c);
              assert.ok(!/NaN|undefined|null|Infinity|\[object/.test(s), `Битое значение в ${g} ${subj} ${t.id}: ${s}`);
              assert.ok(c.hint.length >= 5, `Короткая подсказка в ${g} ${subj} ${t.id}`);
              assert.ok(c.solution.length >= 5, `Короткое решение в ${g} ${subj} ${t.id}`);
              checked++;
            }
          }
        }
      }
    }
  }
  assert.ok(checked >= 2500);
});

test('разнообразие вариантов при разных номерах листа', () => {
  const a = sobrat(5, 'mat', 'natural', 2, 6, 101);
  const b = sobrat(5, 'mat', 'natural', 2, 6, 202);
  const c = sobrat(7, 'rus', 'oborot', 2, 6, 101);
  const d = sobrat(7, 'rus', 'oborot', 2, 6, 202);
  assert.notDeepEqual(a.cards.map((x) => x.answer), b.cards.map((x) => x.answer));
  assert.notDeepEqual(c.cards.map((x) => x.prompt), d.cards.map((x) => x.prompt));
});

test('смешанные листы для 5, 6 и 7 классов', () => {
  for (const g of KLASSY) {
    const sh = smeshannyy(g, 6, 300 + g);
    assert.equal(sh.ok, true);
    assert.equal(sh.cards.length, 6);
    assert.ok(sh.cards.every((c) => c.subjectLabel && c.prompt && c.answer));
  }
});

test('форматирование карточек «Соедини» и «Таблица»', () => {
  const m = formatCard(BANK[5].rus[0].cards.find((c) => c.type === 'Соедини'));
  assert.ok(Array.isArray(m.grid) && m.grid.length >= 2, 'Соедини должно разбираться в grid');
  const tb = formatCard(BANK[6].bio[0].cards.find((c) => c.type === 'Таблица'));
  assert.ok(Array.isArray(tb.table) && tb.table.length >= 3, 'Таблица должна разбираться в table');
});

test('раскладка А4: шрифт >= 4,6 мм, границы листа и отсутствие NaN', () => {
  for (const g of KLASSY) {
    for (const subj of PREDMETY_PO_KLASSU[g]) {
      const t = temy(g, subj)[0];
      const sh = sobrat(g, subj, t.id, 2, 6, 500 + g);
      for (const ans of [false, true]) {
        const pages = layoutList(sh, ans);
        assert.ok(pages.length >= 1 && pages.length <= 2, `Странное число страниц ${g} ${subj} ans=${ans}: ${pages.length}`);
        for (const items of pages) {
          for (const it of items) {
            if (it.t) {
              assert.ok(!/NaN|undefined|null/.test(it.t), `NaN/undefined в тексте: ${it.t}`);
              assert.ok(it.size >= 4.6 && it.sleva, `Мелкий шрифт ${it.size} < 4.6: ${it.t}`);
              assert.ok(it.x >= 12 && it.y <= 282, `Выход за поля: ${it.x}, ${it.y} (${it.t})`);
              const w = shirina(it.t, it.size, it.zhirno);
              assert.ok(it.x + w <= 198, `Выход за правый край: ${(it.x + w).toFixed(1)} (${it.t})`);
            }
          }
        }
      }
    }
  }
});

test('план «Лист в день» и очистка пользовательского ввода', () => {
  for (const g of KLASSY) {
    const p = plan(g, 2, PREDMETY_PO_KLASSU[g]);
    assert.equal(p.ok, true);
    assert.equal(p.rows.length, 14);
    const pages = layoutPlan(p);
    assert.equal(pages.length, 2);
  }
  assert.equal(plan(5, 2, []).ok, false);
  assert.equal(ochistitImya('<b>Коля</b> \u2014 тест').includes('<'), false);
  assert.equal(ochistitImya('<b>Коля</b> \u2014 тест').includes('\u2014'), false);
  assert.equal(ochistitKlass('5А класс').length <= 12, true);
});
