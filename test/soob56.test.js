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
  tempKlassa,
  VIDY_TEM,
  VIKTORINA,
  VOPROSY_VIDOV,
  vremyaChteniya
} from '../site/js/engine/soob56.js';
import { PREDMETY_5, TEMY_5 } from '../scripts/lib/soob56-data-5.mjs';
import { PREDMETY_6, TEMY_6 } from '../scripts/lib/soob56-data-6.mjs';
import { NABORY } from '../scripts/lib/soob56-nabor.mjs';

test('виды тем и пять вопросов-подсказок заполнены для всех 6 видов', () => {
  assert.equal(VIDY_TEM.length, 6);
  for (const v of VIDY_TEM) {
    const q = VOPROSY_VIDOV[v.id];
    assert.ok(Array.isArray(q) && q.length === 5, `вид ${v.id}: нужно 5 вопросов`);
    for (const item of q) {
      assert.ok(item.kl && item.vopros.length > 10 && item.podskazka.length > 5 && item.nachalo.length > 3);
    }
  }
});

test('темы 5 и 6 классов: по 31 теме, точный объём слов (90–110 и 180–220), нет повторов', () => {
  const pary = [
    [5, PREDMETY_5, TEMY_5],
    [6, PREDMETY_6, TEMY_6]
  ];
  const vseIds = new Set();
  const vseNazv = new Set();

  for (const [k, pred, list] of pary) {
    assert.ok(list.length >= 30, `${k} класс: тем ${list.length}`);
    for (const pr of pred) {
      assert.ok(list.some((t) => t.predmet === pr), `${k} класс: нет тем по предмету ${pr}`);
    }
    for (const t of list) {
      assert.equal(t.klass, k);
      assert.ok(!vseIds.has(t.id), `дубль id ${t.id}`);
      assert.ok(!vseNazv.has(t.nazvanie.toLowerCase()), `дубль названия ${t.nazvanie}`);
      vseIds.add(t.id);
      vseNazv.add(t.nazvanie.toLowerCase());
      assert.ok(VIDY_TEM.some((v) => v.id === t.vid), `неизвестный вид ${t.vid}`);

      const kSl = poschitatSlova(t.korotkiy);
      const pSl = poschitatSlova(t.podrobnyy);
      assert.ok(kSl >= 90 && kSl <= 110, `${t.id}: короткий ${kSl} слов (нужно 90–110)`);
      assert.ok(pSl >= 180 && pSl <= 220, `${t.id}: подробный ${pSl} слов (нужно 180–220)`);

      assert.ok(t.plan.length >= 4 && t.plan.length <= 5, `${t.id}: план ${t.plan.length}`);
      assert.ok(t.slova.length >= 2, `${t.id}: нужен словарь`);
      assert.equal(t.voprosy.length, 3, `${t.id}: нужно 3 вопроса слушателям`);
      for (const [vq, vo] of t.voprosy) {
        assert.ok(vq.length > 8 && vo.length > 2, `${t.id}: пустой вопрос или ответ`);
      }
      assert.ok(t.fakt.length > 12, `${t.id}: нет факта`);
    }
  }
});

test('sobratSoobshchenie не подставляет чужой текст и строит 3 валидных листа PDF', () => {
  const pusto = sobratSoobshchenie({ vid: 'istoriya', klass: 5, nazvanie: '', otvety: {} });
  assert.equal(pusto.zapolneno, 0);
  assert.equal(pusto.slov, 0);
  assert.equal(pusto.vremya.sek, 0);
  assert.ok(pusto.abzacy[0].stroki.join(' ').includes('_____'));

  const chast = sobratSoobshchenie({
    vid: 'pamyatnik',
    klass: 5,
    nazvanie: 'Парфенон',
    avtor: 'Лена',
    predmet: 'История Древнего мира',
    otvety: {
      chto: 'Парфенон – главный храм Древних Афин.',
      kogda: 'Его построили в 447–438 годах до нашей эры.'
    }
  });
  assert.equal(chast.zapolneno, 2);
  assert.equal(chast.vsego, 5);
  assert.ok(chast.slov > 10);
  assert.ok(chast.vremya.sek > 0);
  assert.ok(chast.abzacy[1].stroki[1].includes('_____'));
  assert.ok(chast.abzacy[2].stroki[0].includes('_____'));

  const pdfListy = listySoobshcheniya(chast);
  assert.equal(pdfListy.length, 3);
  for (const page of pdfListy) {
    const s = JSON.stringify(page);
    assert.ok(!/NaN|undefined|\[object/.test(s));
    assert.ok(!s.includes('\u2014'));
  }
});

test('склонения, темп класса и расчёт времени чтения', () => {
  assert.equal(sklonenie(1, 'слово', 'слова', 'слов'), 'слово');
  assert.equal(sklonenie(3, 'слово', 'слова', 'слов'), 'слова');
  assert.equal(sklonenie(7, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(sklonenie(14, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(slovSlovom(101), '101\u00a0слово');
  assert.equal(minutSlovom(1), '1\u00a0минута');
  assert.equal(minutSlovom(1.5), '1,5\u00a0минуты');
  assert.equal(minutSlovom(2), '2\u00a0минуты');

  assert.equal(tempKlassa(5), 100);
  assert.equal(tempKlassa(6), 110);
  assert.equal(vremyaChteniya(200, 5).sek, 120);
  assert.equal(vremyaChteniya(110, 6).sek, 60);
});

test('викторина (8 вопросов) и чистота текстов без длинного тире', () => {
  assert.equal(VIKTORINA.length, 8);
  const pos = new Set();
  for (const q of VIKTORINA) {
    assert.equal(new Set(q.o).size, 4);
    assert.ok(q.prav >= 0 && q.prav < 4);
    assert.ok(q.poyasn.length > 15);
    pos.add(q.prav);
  }
  assert.ok(pos.size >= 3, 'верный вариант должен стоять на разных местах');

  const vse = JSON.stringify({ KLASSY, TEMY_5, TEMY_6, VIDY_TEM, VOPROSY_VIDOV, VIKTORINA });
  assert.ok(!vse.includes('\u2014'), 'найдено длинное тире');
  assert.ok(!/за пять минут|за минуту|зерно|малыши/i.test(vse), 'найдено запрещённое слово');
});

test('наборы листов А4: по 16 листов на класс, уникальные поля, валидные SVG', () => {
  const expected = [
    ['soob565', 'soobshcheniya-5-klass'],
    ['soob566', 'soobshcheniya-6-klass']
  ];
  for (const [key, papka] of expected) {
    const n = NABORY[key];
    assert.ok(n, `нет набора ${key}`);
    assert.equal(n.id, papka);
    assert.equal(n.LISTY.length, 16, `${key}: должно быть 16 листов`);
    for (const poleName of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(n.LISTY.map((x) => x[poleName])).size, n.LISTY.length, `${key}: повтор ${poleName}`);
    }
    for (const item of n.LISTY) {
      const pages = item.listy();
      assert.equal(pages.length, 1, `${item.id}: ожидался 1 лист А4`);
      for (const svg of pages) {
        assert.ok(!/NaN|undefined|\[object/.test(svg), `${item.id}: NaN/undefined в SVG`);
        assert.ok(!svg.includes('\u2014'), `${item.id}: длинное тире в листе`);
        assert.ok(!/[⌫→←≥]/.test(svg), `${item.id}: запрещённый символ в листе`);
      }
    }
  }
});

test('в текстах тем нет повторяющихся предложений и штампов', () => {
  const vidennye = new Map();
  for (const t of [...TEMY_5, ...TEMY_6]) {
    for (const s of `${t.korotkiy} ${t.podrobnyy}`.split(/(?<=[.!?])\s+/)) {
      if (poschitatSlova(s) < 4) continue;
      const prezhde = vidennye.get(s);
      assert.ok(!prezhde || prezhde === t.id, `повтор в ${prezhde} и ${t.id}: ${s}`);
      vidennye.set(s, t.id);
    }
    assert.ok(!t.podrobnyy.includes('Интересный факт'), `${t.id}: шаблонная фраза`);
    assert.ok(!t.podrobnyy.includes(t.fakt) && !t.korotkiy.includes(t.fakt), `${t.id}: факт повторяет текст`);
  }
  assert.equal(TEMY_5.length, 31);
  assert.equal(TEMY_6.length, 31);
});

test('листы: кегль не мельче 4,6, низ не ниже 282 мм, лист заполнен', () => {
  for (const nab of Object.values(NABORY)) {
    for (const item of nab.LISTY) {
      const [svg] = item.listy();
      const nadpisi = [...svg.matchAll(/<text[^>]*>/g)].map((m) => m[0]).filter((s) => !/y="289/.test(s));
      let niz = 0;
      for (const s of nadpisi) {
        const kegl = Number(s.match(/font-size="([\d.]+)"/)[1]);
        const y = Number(s.match(/ y="([\d.]+)"/)[1]);
        assert.ok(kegl >= 4.59, `${item.id}: кегль ${kegl}`);
        assert.ok(y <= 282, `${item.id}: надпись на ${y} мм`);
        niz = Math.max(niz, y);
      }
      assert.ok(niz >= 245, `${item.id}: полупустой лист, низ ${niz}`);
    }
  }
});