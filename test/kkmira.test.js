// Автотесты для движка и данных проекта «Международная Красная книга», 4 класс.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ZHIVOTNYE,
  RASTENIYA,
  VIDY,
  KATEGORII,
  MATERIKI,
  ULUCHSHILOS,
  VIKTORINA,
  VIDY_2_KLASSA,
  poOdnomuSMaterika,
  sluchaynyyNabor,
  sobratProektListy,
  sobratRasskaz,
  sobratViktorinu,
  proveritDannye,
} from '../site/js/engine/kkmira.js';

test('количество видов: 40 животных и 12 растений, все поля заполнены', () => {
  assert.equal(ZHIVOTNYE.length, 40);
  assert.equal(RASTENIYA.length, 12);
  assert.equal(VIDY.length, 52);
  const res = proveritDannye();
  assert.equal(res.ok, true, res.oshibki.join('; '));
});

test('не меньше 4 видов на каждом материке и 6 видов с улучшением', () => {
  for (const m of MATERIKI) {
    const count = VIDY.filter((v) => v.materik === m.id).length;
    assert.ok(count >= 4, `${m.imya}: ${count}`);
  }
  assert.equal(ULUCHSHILOS.length, 6);
});

test('пересечение со 2 классом (proekt-krasnaya-kniga) не больше четверти', () => {
  const povtor = VIDY.filter((v) => VIDY_2_KLASSA.includes(v.id));
  assert.ok(povtor.length <= Math.floor(VIDY_2_KLASSA.length / 4), `повторов: ${povtor.length}`);
  assert.equal(povtor.length, 0);
});

test('статусы строго из списка МСОП', () => {
  const dozvol = new Set(['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE']);
  for (const v of VIDY) {
    assert.ok(dozvol.has(v.status), `${v.id}: ${v.status}`);
    assert.ok(KATEGORII[v.status], `${v.id}: нет описания категории ${v.status}`);
    assert.ok(v.god >= 1996 && v.god <= 2026, `${v.id}: странный год ${v.god}`);
  }
});

test('викторина: уникальность 4 вариантов и отсутствие мусорных приписок в скобках', () => {
  assert.ok(VIKTORINA.length >= 10);
  for (const q of VIKTORINA) {
    assert.equal(q.varianty.length, 4, `${q.id}: нужно 4 варианта`);
    const norm = q.varianty.map((s) => s.trim().toLowerCase());
    assert.equal(new Set(norm).size, 4, `${q.id}: дубли вариантов`);
    assert.ok(q.vernyy >= 0 && q.vernyy < 4, `${q.id}: индекс ответа`);
    for (const opt of q.varianty) {
      assert.ok(!/\([^)]*\)/.test(opt), `${q.id}: пояснение в скобках в варианте «${opt}»`);
      assert.ok(!/неверно|ошибка|не подходит|на самом деле/i.test(opt), `${q.id}: мусорное слово в «${opt}»`);
    }
    assert.ok(q.poyasnenie && q.poyasnenie.length > 10, `${q.id}: нет пояснения`);
  }
  const igra = sobratViktorinu(10, 5);
  assert.equal(igra.length, 10);
  for (const item of igra) {
    assert.equal(item.varianty[item.vernyyIndex], item.vernyyText);
  }
});

test('рассказ для класса: 5, 8 и 12 предложений, зависит от выбора', () => {
  const r5 = sobratRasskaz(['gornaya-gorilla', 'koala'], 5, 'Лена');
  const r8 = sobratRasskaz(['gornaya-gorilla', 'koala'], 8, 'Лена');
  const r12 = sobratRasskaz(['gornaya-gorilla', 'koala'], 12, 'Лена');
  assert.equal(r5.length, 5);
  assert.equal(r8.length, 8);
  assert.equal(r12.length, 12);
  const drugoj = sobratRasskaz(['bolshaya-panda', 'kakapo'], 5, 'Миша');
  assert.notDeepEqual(r5, drugoj);
});

test('200 случайных наборов проекта: нет пустых страниц, NaN или undefined', () => {
  for (let i = 1; i <= 200; i++) {
    const vidy = i % 2 === 0 ? poOdnomuSMaterika(i) : sluchaynyyNabor(4 + (i % 5), i);
    const listy = sobratProektListy({ imya: 'Петя', klass: '4 «Б»', vidy });
    assert.ok(listy.length >= 4 + vidy.length, `набор ${i}: мало листов`);
    for (const page of listy) {
      assert.ok(page.length > 5, `набор ${i}: пустая страница`);
      for (const el of page) {
        if (el.t !== undefined) {
          assert.ok(!/NaN|undefined|null|\[object/.test(String(el.t)), `набор ${i}: плохой текст ${el.t}`);
          assert.ok(Number.isFinite(el.x) && Number.isFinite(el.y), `набор ${i}: плохие координаты`);
        }
      }
    }
  }
});

test('в файлах данных и движка нет длинного тире', () => {
  const slova = readFileSync(new URL('../site/js/engine/kkmira-slova.js', import.meta.url), 'utf8');
  const dvizhok = readFileSync(new URL('../site/js/engine/kkmira.js', import.meta.url), 'utf8');
  assert.ok(!slova.includes('\u2014'), 'найдено длинное тире в kkmira-slova.js');
  assert.ok(!dvizhok.includes('\u2014'), 'найдено длинное тире в kkmira.js');
});
