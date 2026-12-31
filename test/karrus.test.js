// Тесты движка и наборов карточек по русскому языку (2–4 класс).
// Не читает podklyuchenie.json, dobavit-v-schet.css и папку sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as karrus from '../site/js/engine/karrus.js';
import { NABORY } from '../scripts/lib/karrus-nabor.mjs';

test('все классы и темы содержат минимум 60 слов и 24 предложения без пустых полей', () => {
  assert.deepEqual(karrus.KLASSY, [2, 3, 4]);
  for (const g of karrus.KLASSY) {
    const temy = karrus.temyKlassa(g);
    assert.ok(temy.length >= 10, `${g} класс: мало тем (${temy.length})`);
    for (const t of temy) {
      assert.ok(t.id && t.nazv && t.pravilo && t.obrazec && t.chasto, `пустые поля темы ${t.id}`);
      assert.ok(t.slova.length >= 60, `${g}/${t.id}: слов ${t.slova.length}`);
      assert.ok(t.predl.length >= 24, `${g}/${t.id}: предложений ${t.predl.length}`);
      for (const item of [...t.slova, ...t.predl]) {
        assert.ok(item.q && item.otvet && item.prov && item.podskazka && item.celoe, `пустое поле в ${g}/${t.id}: ${item.q}`);
      }
    }
  }
});

test('каждый пропуск (_) однозначно восстанавливает полное слово или предложение', () => {
  for (const g of karrus.KLASSY) {
    for (const t of karrus.temyKlassa(g)) {
      for (const item of [...t.slova, ...t.predl]) {
        if (item.vid === 'propusk') {
          const count = (item.q.match(/_/g) || []).length;
          assert.equal(count, 1, `ожидался ровно 1 пропуск в ${g}/${t.id}: ${item.q}`);
          assert.equal(item.q.replace('_', item.otvet), item.celoe, `не совпало восстановление в ${g}/${t.id}: ${item.q}`);
        }
      }
    }
  }
});

test('нет длинного тире в банке карточек', () => {
  for (const g of karrus.KLASSY) {
    const raw = JSON.stringify(karrus.temyKlassa(g));
    assert.equal(raw.includes('—'), false, `найдено длинное тире в ${g} классе`);
  }
});

test('нормализация и проверка ответов работают корректно', () => {
  assert.equal(karrus.normalizovat('  Ёжик,  '), 'ежик');
  assert.equal(karrus.normalizovat('«Книга»!'), 'книга');
  assert.equal(karrus.proveritOtvet({ otvet: 'берёза' }, ' Береза ').verno, true);
  assert.equal(karrus.proveritOtvet({ otvet: '1-е лицо, ед.ч.' }, '1е лицо ед ч').verno, true);
  assert.equal(karrus.proveritOtvet({ otvet: 'о' }, '').pusto, true);
  assert.equal(karrus.proveritOtvet({ otvet: 'о' }, 'а').verno, false);
});

test('разнообразие карточек: нет повторов внутри карточки и варианты различаются', () => {
  for (const g of karrus.KLASSY) {
    const t0 = karrus.temyKlassa(g)[0].id;
    const n = karrus.sobratKartochki(g, t0, '4', 6, 3);
    assert.equal(n.kartochki.length, 6);
    const pervye = new Set();
    for (const k of n.kartochki) {
      const qs = k.zadaniya.map((z) => z.q);
      assert.equal(new Set(qs).size, qs.length, `повтор вопроса внутри карточки ${g}/${k.variant}`);
      pervye.add(qs[0]);
    }
    assert.ok(pervye.size >= 4, `мало разнообразия между вариантами в ${g} классе`);
  }
});

test('тренажёр возвращает 8 уникальных заданий и итог без процентов', () => {
  const zad = karrus.novyyTrenazher(3, 'smesh', 7);
  assert.equal(zad.length, 8);
  assert.equal(new Set(zad.map((z) => z.q)).size, 8);
  const it = karrus.analizTrenazhera([
    { verno: true, temaNazv: 'Состав слова' },
    { verno: false, temaNazv: 'Приставки и предлоги' },
  ]);
  assert.equal(it.verno, 1);
  assert.equal(it.vsego, 2);
  assert.deepEqual(it.povtorit, ['Приставки и предлоги']);
  assert.equal(it.soobshchenie.includes('%'), false);
});

test('склонение числительных работает точно', () => {
  assert.equal(karrus.skl(1, 'вариант', 'варианта', 'вариантов'), 'вариант');
  assert.equal(karrus.skl(3, 'вариант', 'варианта', 'вариантов'), 'варианта');
  assert.equal(karrus.skl(5, 'вариант', 'варианта', 'вариантов'), 'вариантов');
  assert.equal(karrus.skl(12, 'лист', 'листа', 'листов'), 'листов');
  assert.equal(karrus.skl(21, 'лист', 'листа', 'листов'), 'лист');
});

test('листы для PDF собираются для форматов 4, 2 и 1 без NaN и undefined', () => {
  for (const vid of ['4', '2', '1']) {
    for (const sOtv of [false, true]) {
      const pages = karrus.sobratListy(2, 'bezudarnye', vid, 4, 1, sOtv);
      assert.ok(pages.length >= 1);
      const raw = JSON.stringify(pages);
      assert.equal(/NaN|undefined|\[object/.test(raw), false, `ошибка в листе vid=${vid}, otv=${sOtv}`);
    }
  }
});

test('размер каждого файла сайта строго меньше 300 КБ', () => {
  const files = [
    'site/js/engine/karrus.js',
    'site/js/engine/karrus-slova-2.js',
    'site/js/engine/karrus-slova-2b.js',
    'site/js/engine/karrus-slova-3.js',
    'site/js/engine/karrus-slova-3b.js',
    'site/js/engine/karrus-slova-4.js',
    'site/js/engine/karrus-slova-4b.js',
    'site/js/karrus-stranica.js',
  ];
  for (const f of files) {
    const sz = statSync(f).size;
    assert.ok(sz < 300 * 1024, `${f}: ${sz} байт >= 300 КБ`);
  }
});

test('все импорты страницы из движка существуют в karrus.js', () => {
  const src = readFileSync('site/js/karrus-stranica.js', 'utf8');
  const m = src.match(/import\s*\{([\s\S]*?)\}\s*from\s*'\.\/engine\/karrus\.js'/);
  assert.ok(m, 'не найден блок импорта из karrus.js');
  const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  for (const n of names) {
    assert.ok(n in karrus, `экспорт ${n} отсутствует в karrus.js`);
  }
});

test('наборы листов karrus, karrus2, karrus3, karrus4 содержат минимум по 16 листов без повторов', () => {
  assert.equal(NABORY.karrus2.id, 'kartochki-po-russkomu-2-klass');
  assert.equal(NABORY.karrus3.id, 'kartochki-po-russkomu-3-klass');
  assert.equal(NABORY.karrus4.id, 'kartochki-po-russkomu-4-klass');
  for (const [key, q] of Object.entries(NABORY)) {
    assert.ok(q.LISTY.length >= 16, `${key}: мало листов (${q.LISTY.length})`);
    for (const f of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(q.LISTY.map((x) => x[f])).size, q.LISTY.length, `${key}: повтор ${f}`);
    }
  }
});
