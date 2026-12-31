import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KNG,
  STIHII,
  ZHIVOTNYE,
  ZNAKI,
  proveritDatu,
  simvolSvg,
  sozvezdieSvg,
  voprosyZodiak,
  vostochnyyPoGodu,
  znakPoDate,
} from '../site/js/engine/zodiak.js';

test('все 12 знаков и 4 стихии по 3 знака', () => {
  assert.equal(ZNAKI.length, 12);
  assert.deepEqual(ZNAKI.map((z) => z.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  for (const k of Object.keys(STIHII)) {
    assert.equal(ZNAKI.filter((z) => z.stihiya === k).length, 3);
  }
});

test('каждый день високосного года (366 дней) попадает ровно в один знак', () => {
  const dni = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let vsego = 0;
  for (let m = 1; m <= 12; m++) {
    for (let d = 1; d <= dni[m - 1]; d++) {
      const r = znakPoDate(d, m);
      assert.equal(r.ok, true, `${d}.${m}`);
      vsego++;
    }
  }
  assert.equal(vsego, 366);
});

test('границы знаков и переход через Новый год (Козерог)', () => {
  assert.equal(znakPoDate(21, 3).znak.id, 'oven');
  assert.equal(znakPoDate(20, 3).znak.id, 'ryby');
  assert.equal(znakPoDate(22, 12).znak.id, 'kozerog');
  assert.equal(znakPoDate(31, 12).znak.id, 'kozerog');
  assert.equal(znakPoDate(1, 1).znak.id, 'kozerog');
  assert.equal(znakPoDate(19, 1).znak.id, 'kozerog');
  assert.equal(znakPoDate(20, 1).znak.id, 'vodoley');
  assert.equal(znakPoDate(15, 5).znak.id, 'telec');
  assert.equal(znakPoDate(29, 2).znak.id, 'ryby');
});

test('неверный ввод даты даёт понятную ошибку', () => {
  assert.equal(proveritDatu(30, 2).ok, false);
  assert.equal(proveritDatu(31, 4).ok, false);
  assert.equal(proveritDatu(0, 5).ok, false);
  assert.equal(znakPoDate(32, 1).ok, false);
  assert.equal(znakPoDate('', '5').ok, false);
  assert.equal(znakPoDate(10, 13).ok, false);
});

test('таблица восточного Нового года покрывает 1950–2035 без пропусков', () => {
  assert.equal(KNG.length, 2035 - 1950 + 1);
  for (let i = 0; i < KNG.length; i++) {
    const [g, m, d] = KNG[i];
    assert.equal(g, 1950 + i);
    assert.ok(m === 1 || m === 2);
    assert.ok((m === 1 && d >= 21 && d <= 31) || (m === 2 && d >= 1 && d <= 20));
  }
});

test('восточный календарь верно учитывает дату до и после Нового года', () => {
  // 2024: Новый год 10 февраля -> Дракон, 2025: 29 января -> Змея, 2026: 17 февраля -> Лошадь
  assert.equal(vostochnyyPoGodu(2024, 5, 15).zhivotnoe, 'Дракон');
  assert.equal(vostochnyyPoGodu(2024, 2, 9).zhivotnoe, 'Кролик');
  assert.equal(vostochnyyPoGodu(2024, 2, 10).zhivotnoe, 'Дракон');
  assert.equal(vostochnyyPoGodu(2025, 1, 20).zhivotnoe, 'Дракон');
  assert.equal(vostochnyyPoGodu(2025, 1, 29).zhivotnoe, 'Змея');
  assert.equal(vostochnyyPoGodu(2026, 2, 16).zhivotnoe, 'Змея');
  assert.equal(vostochnyyPoGodu(2026, 2, 17).zhivotnoe, 'Лошадь');
  assert.equal(vostochnyyPoGodu(2016, 9, 12).zhivotnoe, 'Обезьяна');
  // 1950 — Тигр (независимая формула: (god - 1900) % 12)
  assert.equal(vostochnyyPoGodu(1950, 6, 1).zhivotnoe, ZHIVOTNYE[(1950 - 1900) % 12]);
  assert.equal(vostochnyyPoGodu(1950, 6, 1).zhivotnoe, 'Тигр');
});

test('неверный год рождения не возвращает NaN', () => {
  for (const x of ['', 'abc', '99', '1850', '2200', '202a']) {
    const r = vostochnyyPoGodu(x);
    assert.equal(r.ok, false);
    assert.equal(/NaN|undefined/.test(r.oshibka), false);
  }
});

test('SVG символов и созвездий строятся без ошибок и внешних шрифтов', () => {
  for (const z of ZNAKI) {
    const s = simvolSvg(z);
    assert.ok(s.includes('<svg') && s.includes('<path d="M'));
    assert.equal(/NaN|undefined/.test(s), false);
    const c = sozvezdieSvg(z);
    assert.ok(c.includes('<circle') && c.includes('<line'));
    assert.equal(/NaN|undefined/.test(c), false);
  }
});

test('тренажёр содержит не меньше 60 уникальных вопросов с 3 разными вариантами', () => {
  const qs = voprosyZodiak();
  assert.ok(qs.length >= 60, `вопросов ${qs.length}`);
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length);
  for (const q of qs) {
    assert.equal(q.varianty.length, 3);
    assert.equal(new Set(q.varianty).size, 3, `дубль вариантов в ${q.id}`);
    assert.ok(q.varianty.includes(q.verno), `нет верного ответа в ${q.id}`);
  }
  const tipy = new Set(qs.map((q) => q.tip));
  for (const t of ['data', 'poryadok', 'simvol', 'sozvezdie', 'vostok']) {
    assert.ok(tipy.has(t), `нет типа ${t}`);
  }
});
