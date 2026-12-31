import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cellInfo,
  domiki,
  isPerehod,
  kartochki,
  piramidy,
  primeryDo10,
  primeryDo20Perehod,
  razlozhitPerehod,
  razlozhitVychitanie,
  seriya,
  sostavChisla,
  tablica,
  VIDY,
  ZADACHI,
} from '../site/js/engine/tabslozh.js';
import { listyTabslozh, VIDY_LISTOV } from '../site/js/engine/tabslozh-list.js';
import { shirina } from '../site/js/engine/shirina.js';

test('таблица 10×10 и переход через десяток', () => {
  const rows = tablica();
  assert.equal(rows.length, 10);
  assert.equal(rows[0].length, 10);
  assert.equal(rows[0][0].sum, 2);
  assert.equal(rows[9][9].sum, 20);
  assert.equal(isPerehod(7, 8), true);
  assert.equal(isPerehod(5, 5), false);
  assert.equal(isPerehod(10, 2), false);
  assert.equal(isPerehod(9, 9), true);
});

test('разбор клетки: обратные примеры, перестановка и состав числа', () => {
  const info = cellInfo(7, 8);
  assert.equal(info.sum, 15);
  assert.equal(info.primer, '7 + 8 = 15');
  assert.equal(info.perestanovka, '8 + 7 = 15');
  assert.deepEqual(info.obratnye, ['15 − 7 = 8', '15 − 8 = 7']);
  assert.equal(info.perehod, true);
  assert.equal(info.shagi.zapis, '7 + 8 = 7 + 3 + 5 = 10 + 5 = 15');
  assert.deepEqual(sostavChisla(15, true), [[6, 9], [7, 8], [8, 7], [9, 6]]);
  assert.equal(cellInfo(5, 5).perestanovka, null);
  assert.deepEqual(cellInfo(5, 5).obratnye, ['10 − 5 = 5']);
  assert.throws(() => cellInfo(0, 5));
});

test('пошаговое вычитание с переходом через десяток', () => {
  const v = razlozhitVychitanie(15, 8);
  assert.equal(v.do10, 5);
  assert.equal(v.ost, 3);
  assert.equal(v.zapis, '15 − 8 = 15 − 5 − 3 = 10 − 3 = 7');
  assert.equal(razlozhitPerehod(4, 5), null);
  assert.equal(razlozhitVychitanie(10, 4), null);
});

test('тренажёр: 4 вида, повторяемый посев и верный ответ не всегда первый', () => {
  for (const vid of Object.keys(VIDY)) {
    const s1 = seriya(vid, true, 7, 8);
    const s2 = seriya(vid, true, 7, 8);
    assert.deepEqual(s1, s2);
    assert.equal(s1.length, 8);
    const firstIdx = s1.map((q) => q.v.findIndex((x) => x.verno));
    assert.ok(new Set(firstIdx).size >= 2, `вид ${vid}: верный ответ всегда на одной позиции`);
    for (const q of s1) {
      assert.equal(q.v.length, 3);
      assert.equal(q.v.filter((x) => x.verno).length, 1);
      assert.equal(new Set(q.v.map((x) => x.t)).size, 3);
      assert.ok(isPerehod(q.a, q.b));
    }
  }
});

test('тренажёр без перехода включает суммы до 10', () => {
  const s = seriya('slozhenie', false, 19, 12);
  assert.ok(s.some((q) => q.sum <= 10));
});

test('уникальные примеры до 10 и до 20 с переходом без нулей', () => {
  const p10 = primeryDo10(11, 24);
  const p20 = primeryDo20Perehod(23, 24);
  assert.equal(new Set(p10.map((x) => x.text)).size, 24);
  assert.equal(new Set(p20.map((x) => x.text)).size, 24);
  for (const x of p10) {
    assert.ok(x.otvet > 0 && x.a > 0 && x.b > 0);
    assert.ok(x.vid === 'add' ? x.a + x.b <= 10 : x.a <= 10);
  }
  for (const x of p20) {
    assert.ok(x.vid === 'add' ? isPerehod(x.a, x.b) : isPerehod(x.b, x.otvet));
  }
});

test('домики 11–18 и числовые пирамиды верны', () => {
  const d = domiki();
  assert.deepEqual(d.map((x) => x.n), [11, 12, 13, 14, 15, 16, 17, 18]);
  for (const h of d) {
    for (const [a, b] of h.pary) assert.equal(a + b, h.n);
  }
  const pirs = piramidy();
  assert.equal(pirs.length, 6);
  for (const rows of pirs) {
    for (let r = 0; r < rows.length - 1; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        assert.equal(rows[r][c], rows[r + 1][c] + rows[r + 1][c + 1]);
      }
    }
  }
});

test('карточки имеют 2 листа с зеркальными столбцами', () => {
  const c = kartochki(31, 12);
  assert.equal(c.length, 12);
  const sheets = listyTabslozh('kartochki');
  assert.equal(sheets.length, 2);
  const f1 = sheets[0].find((q) => q.t === '№ 1');
  const b1 = sheets[1].find((q) => q.t === '№ 1');
  assert.ok(f1 && b1);
  // Карточка №1: лицевая слева (col=0), оборотная справа (col=2)
  assert.ok(f1.x < 40);
  assert.ok(b1.x > 130);
});

test('листы А4: все строки внутри полей и без слишком мелкого шрифта', () => {
  for (const vid of VIDY_LISTOV) {
    const pages = listyTabslozh(vid);
    assert.ok(pages.length >= 1, vid);
    for (const page of pages) {
      for (const q of page) {
        if (!q.t) continue;
        const bold = !q.sleva || Boolean(q.zhirno);
        const w = shirina(q.t, q.size, bold);
        const left = q.sleva ? q.x : q.x - w / 2;
        const right = q.sleva ? q.x + w : q.x + w / 2;
        assert.ok(left >= 9.5, `${vid}: левый край ${left.toFixed(1)} для «${q.t}»`);
        assert.ok(right <= 200.5, `${vid}: правый край ${right.toFixed(1)} для «${q.t}»`);
        assert.ok(q.y >= 10 && q.y <= 290, `${vid}: y=${q.y} для «${q.t}»`);
        assert.ok(q.size >= 4.4 || (q.y >= 285 && q.size >= 3.4), `${vid}: мелкий шрифт ${q.size} для «${q.t}»`);
      }
    }
  }
});

test('имена в задачах только из разрешённого списка', () => {
  const allowed = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
  for (const z of ZADACHI) assert.ok(allowed.has(z.imya), z.imya);
});
