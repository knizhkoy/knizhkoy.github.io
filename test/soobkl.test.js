import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KLASSY,
  listySoobshcheniya,
  minutSlovom,
  poschitatSlova,
  sklonenie,
  slovSlovom,
  sobratSoobshchenie,
  VIDY_TEM,
  VIKTORINA,
  VOPROSY_VIDOV,
  vremyaChteniya
} from '../site/js/engine/soobkl.js';
import { OBRAZCY, PREDMETY, TEMY } from '../scripts/lib/soobkl-spisok.mjs';
import { NABORY } from '../scripts/lib/soobkl-nabor.mjs';

const LIMITY_SLOV = {
  2: [90, 140],
  3: [120, 180],
  4: [150, 220]
};

test('виды тем и вопросы-подсказки заполнены для всех 7 видов', () => {
  assert.equal(VIDY_TEM.length, 7);
  for (const v of VIDY_TEM) {
    const q = VOPROSY_VIDOV[v.id];
    assert.ok(Array.isArray(q) && q.length === 5, `вид ${v.id}: должно быть 5 вопросов`);
    for (const item of q) {
      assert.ok(item.kl && item.vopros.length > 10 && item.podskazka.length > 5 && item.nachalo.length > 3);
    }
  }
});

test('образцы сообщений: 14 на класс, точный объём слов, полнота полей', () => {
  assert.equal(OBRAZCY.length, 42);
  const ids = new Set();
  const names = new Set();
  for (const k of KLASSY) {
    const arr = OBRAZCY.filter((o) => o.klass === k);
    assert.ok(arr.length >= 14, `${k} класс: ${arr.length}`);
    const [minS, maxS] = LIMITY_SLOV[k];
    for (const o of arr) {
      assert.ok(!ids.has(o.id), `дубль id ${o.id}`);
      assert.ok(!names.has(o.nazvanie.toLowerCase()), `дубль названия ${o.nazvanie}`);
      ids.add(o.id);
      names.add(o.nazvanie.toLowerCase());
      assert.equal(o.abzacy.length, 3, `${o.id}: нужно 3 абзаца`);
      const n = poschitatSlova(o.abzacy.join(' '));
      assert.ok(n >= minS && n <= maxS, `${o.id} (${k} кл.): ${n} слов, нужно ${minS}–${maxS}`);
      assert.ok(o.plan.length >= 4 && o.plan.length <= 5, `${o.id}: план ${o.plan.length} пунктов`);
      assert.equal(o.voprosy.length, 3, `${o.id}: нужно 3 вопроса классу`);
      assert.ok(o.istochnik.length > 10, `${o.id}: нет источника`);
      assert.ok(o.fakt.length > 10, `${o.id}: нет поля fakt`);
      assert.ok(VIDY_TEM.some((v) => v.id === o.vid), `${o.id}: неизвестный вид ${o.vid}`);
    }
  }
});

test('темы сообщений: не менее 60 на класс, уникальность и все предметы', () => {
  const ids = new Set();
  const nazvs = new Set();
  for (const k of KLASSY) {
    const arr = TEMY.filter((t) => t.klass === k);
    assert.ok(arr.length >= 60, `${k} класс: тем ${arr.length}`);
    for (const pr of PREDMETY) {
      assert.ok(arr.some((t) => t.predmet === pr), `${k} класс: нет тем по предмету ${pr}`);
    }
    for (const t of arr) {
      assert.ok(!ids.has(t.id), `дубль id темы ${t.id}`);
      assert.ok(!nazvs.has(t.nazv.toLowerCase()), `дубль темы ${t.nazv}`);
      ids.add(t.id);
      nazvs.add(t.nazv.toLowerCase());
      assert.ok(VIDY_TEM.some((v) => v.id === t.vid), `неизвестный вид ${t.vid} у ${t.id}`);
    }
  }
});

test('sobratSoobshchenie не подставляет чужой текст и верно считает слова и время', () => {
  const pusto = sobratSoobshchenie({ vid: 'rastenie', klass: 2, nazvanie: '', otvety: {} });
  assert.equal(pusto.zapolneno, 0);
  assert.equal(pusto.slov, 0);
  assert.equal(pusto.vremya.sek, 0);
  assert.ok(pusto.abzacy[0].stroki.join(' ').includes('_____'));

  const chast = sobratSoobshchenie({
    vid: 'zhivotnoe',
    klass: 4,
    nazvanie: 'Обыкновенный бобр',
    avtor: 'Петя',
    otvety: {
      kto: 'Бобр живёт на тихих лесных реках.',
      vid: 'У него плоский хвост и острые резцы.'
    }
  });
  assert.equal(chast.zapolneno, 2);
  assert.equal(chast.vsego, 5);
  assert.ok(chast.slov > 10);
  assert.ok(chast.vremya.sek > 0);
  assert.ok(chast.abzacy[1].stroki[2].includes('_____'));
  assert.ok(chast.abzacy[2].stroki[0].includes('_____'));

  const l = listySoobshcheniya(chast);
  assert.equal(l.length, 3);
  for (const page of l) {
    const str = JSON.stringify(page);
    assert.ok(!/NaN|undefined|\[object/.test(str));
  }
});

test('склонения, и время чтения работают точно', () => {
  assert.equal(sklonenie(1, 'слово', 'слова', 'слов'), 'слово');
  assert.equal(sklonenie(2, 'слово', 'слова', 'слов'), 'слова');
  assert.equal(sklonenie(5, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(sklonenie(11, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(sklonenie(21, 'слово', 'слова', 'слов'), 'слово');
  assert.equal(slovSlovom(100), '100\u00a0слов');
  assert.equal(minutSlovom(1), '1\u00a0минута');
  assert.equal(minutSlovom(2), '2\u00a0минуты');
  assert.equal(minutSlovom(1.5), '1,5\u00a0минуты');

  assert.equal(vremyaChteniya(100, 4).sek, 60);
  assert.equal(vremyaChteniya(70, 2).sek, 60);
  assert.equal(vremyaChteniya(85, 3).sek, 60);
});

test('викторина и чистота текстов (без длинного тире)', () => {
  assert.equal(VIKTORINA.length, 8);
  for (const q of VIKTORINA) {
    assert.equal(new Set(q.o).size, 4);
    assert.ok(q.prav >= 0 && q.prav < 4);
    assert.ok(q.poyasn.length > 15);
  }
  const vse = JSON.stringify({ OBRAZCY, TEMY, VIDY_TEM, VOPROSY_VIDOV, VIKTORINA });
  assert.ok(!vse.includes('\u2014'), 'в данных найдено длинное тире');
});

test('набор печатных листов soobkl-nabor: папка, уникальность, валидные SVG', () => {
  for (const klass of [2, 3, 4]) {
  const n = NABORY[`soobkl${klass}`];
  assert.equal(n.id, `soobshcheniya-${klass}-klass`);
  assert.equal(n.LISTY.length, 13);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(n.LISTY.map((x) => x[k])).size, n.LISTY.length, `повтор поля ${k}`);
  }
  for (const item of n.LISTY) {
    const pages = item.listy();
    assert.ok(pages.length >= 1);
    for (const svg of pages) {
      assert.ok(!/NaN|undefined|\[object/.test(svg), `${item.id}: плохое значение`);
      assert.ok(!svg.includes('\u2014'), `${item.id}: длинное тире в листе`);
    }
  }
  }
});
