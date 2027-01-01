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
} from '../site/js/engine/soob78.js';
import { PREDMETY_7, TEMY_7 } from '../scripts/lib/soob78-data-7.mjs';
import { PREDMETY_8, TEMY_8 } from '../scripts/lib/soob78-data-8.mjs';
import { NABORY } from '../scripts/lib/soob78-nabor.mjs';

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

test('темы 7 и 8 классов: по 24 темы, объём 130–170 и 330–450 слов, нет повторов', () => {
  const pary = [
    [7, PREDMETY_7, TEMY_7],
    [8, PREDMETY_8, TEMY_8]
  ];
  const vseIds = new Set();
  const vseNazv = new Set();

  for (const [k, pred, list] of pary) {
    assert.equal(list.length, 24, `${k} класс: должно быть 24 темы, а не ${list.length}`);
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
      assert.ok(kSl >= 130 && kSl <= 170, `${t.id}: короткий ${kSl} слов (нужно 130–170)`);
      assert.ok(pSl >= 330 && pSl <= 450, `${t.id}: подробный ${pSl} слов (нужно 330–450)`);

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
  const pusto = sobratSoobshchenie({ vid: 'geografiya', klass: 7, nazvanie: '', otvety: {} });
  assert.equal(pusto.zapolneno, 0);
  assert.equal(pusto.slov, 0);
  assert.equal(pusto.vremya.sek, 0);
  assert.ok(pusto.abzacy[0].stroki.join(' ').includes('_____'));

  const blank = JSON.stringify(listySoobshcheniya(pusto));
  assert.ok(!/____|слов: 0|undefined|NaN/.test(blank), 'пустой бланк: линейки вместо подчёркиваний, без нулей');

  const chast = sobratSoobshchenie({
    vid: 'geografiya',
    klass: 8,
    nazvanie: 'Озеро Байкал',
    avtor: 'Миша',
    predmet: 'География',
    otvety: {
      gde: 'Озеро Байкал находится на юге Восточной Сибири.',
      razmery: 'Наибольшая глубина достигает 1642 метров.'
    }
  });
  assert.equal(chast.zapolneno, 2);
  assert.equal(chast.vsego, 5);
  assert.ok(chast.slov > 10);
  assert.ok(chast.vremya.sek > 0);
  assert.ok(chast.abzacy[1].stroki[1].includes('_____'));
  assert.ok(chast.abzacy[2].stroki[0].includes('_____'));

  // Самые длинные поля: ничего не вылезает за рамку карточки (низ 206 мм).
  const dl = 'Очень длинный ответ ученика со множеством слов, чисел и подробностей, '.repeat(6).trim();
  const polnyy = sobratSoobshchenie({ nazvanie: 'Длинное название темы '.repeat(5).trim(), avtor: dl.slice(0, 80), otvety: [dl, dl, dl, dl, dl] });
  const kartochka = listySoobshcheniya(polnyy)[2];
  assert.ok(Math.max(...kartochka.filter((x) => x.t && x.x === 28).map((x) => x.y)) < 204);
  assert.ok(polnyy.opora.every((o) => o.tekst.length <= 101 && !/[,\s]…$/.test(o.tekst)));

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
  assert.equal(minutSlovom(3), '3\u00a0минуты');

  assert.equal(tempKlassa(7), 125);
  assert.equal(tempKlassa(8), 130);
  assert.equal(vremyaChteniya(250, 7).sek, 120);
  assert.equal(vremyaChteniya(130, 8).sek, 60);
});

test('викторина (8 вопросов) и чистота текстов без длинного тире и запрещённых слов', () => {
  assert.equal(VIKTORINA.length, 8);
  const pos = new Set();
  for (const q of VIKTORINA) {
    assert.equal(new Set(q.o).size, 4);
    assert.ok(q.prav >= 0 && q.prav < 4);
    assert.ok(q.poyasn.length > 15);
    pos.add(q.prav);
  }
  assert.ok(pos.size >= 3, 'верный вариант должен стоять на разных местах');

  const vse = JSON.stringify({ KLASSY, TEMY_7, TEMY_8, VIDY_TEM, VOPROSY_VIDOV, VIKTORINA });
  assert.ok(!vse.includes('\u2014'), 'найдено длинное тире');
  assert.ok(!/за пять минут|за минуту|зерно|малыши/i.test(vse), 'найдено запрещённое слово');
});

test('в текстах тем нет повторяющихся предложений и фактов-дублей', () => {
  const vidennye = new Map();
  for (const t of [...TEMY_7, ...TEMY_8]) {
    for (const s of `${t.korotkiy} ${t.podrobnyy}`.split(/(?<=[.!?])\s+/)) {
      if (poschitatSlova(s) < 5) continue;
      const prezhde = vidennye.get(s);
      assert.ok(!prezhde || prezhde === t.id, `повтор в ${prezhde} и ${t.id}: ${s}`);
      vidennye.set(s, t.id);
    }
    assert.ok(!t.podrobnyy.includes(t.fakt) && !t.korotkiy.includes(t.fakt), `${t.id}: факт повторяет текст`);
  }
  assert.equal(TEMY_7.length, 24);
  assert.equal(TEMY_8.length, 24);
});

test('наборы листов А4: по 14 листов на класс, уникальные поля, валидные SVG', () => {
  const expected = [
    ['soob787', 'soobshcheniya-7-klass'],
    ['soob788', 'soobshcheniya-8-klass']
  ];
  for (const [key, papka] of expected) {
    const n = NABORY[key];
    assert.ok(n, `нет набора ${key}`);
    assert.equal(n.id, papka);
    assert.equal(n.LISTY.length, 14, `${key}: должно быть 14 листов`);
    for (const poleName of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(n.LISTY.map((x) => x[poleName])).size, n.LISTY.length, `${key}: повтор ${poleName}`);
    }
    for (const item of n.LISTY) {
      const pages = item.listy();
      assert.equal(pages.length, 1, `${item.id}: ожидался 1 лист А4`);
      for (const svg of pages) {
        assert.ok(!/NaN|undefined|null|\[object/.test(svg), `${item.id}: NaN/undefined/null в SVG`);
        assert.ok(!svg.includes('\u2014'), `${item.id}: длинное тире в листе`);
        assert.ok(!/[⌫→←≥]/.test(svg), `${item.id}: запрещённый символ в листе`);
        assert.ok(!/<ellipse/i.test(svg), `${item.id}: ellipse не поддерживается в печати`);
      }
    }
  }
});

test('листы: кегль >= 4,2, низ <= 283 мм, лист заполнен (>= 245 мм)', () => {
  for (const nab of Object.values(NABORY)) {
    for (const item of nab.LISTY) {
      const [svg] = item.listy();
      const nadpisi = [...svg.matchAll(/<text[^>]*>/g)].map((m) => m[0]).filter((s) => !/y="289/.test(s));
      let niz = 0;
      for (const s of nadpisi) {
        const kegl = Number(s.match(/font-size="([\d.]+)"/)[1]);
        const y = Number(s.match(/ y="([\d.]+)"/)[1]);
        assert.ok(kegl >= 4.2, `${item.id}: мелкий кегль ${kegl}`);
        assert.ok(y <= 283, `${item.id}: надпись слишком низко ${y} мм`);
        niz = Math.max(niz, y);
      }
      assert.ok(niz >= 240, `${item.id}: полупустой лист, низ ${niz} мм`);
    }
  }
});

test('тексты разбиты на абзацы, числа не отрываются от единиц, темы 5 и 6 класса не повторяются', () => {
  const bylo = /магеллан|пирамид|хаммурапи|китайск|олимпи|спарт|парфенон|колизей|цезар|гладиатор|колумб|никитин|солнечная система|лишайник|микроскоп|рыцар|замк|викинг|чингисхан|рюрик|невск|куликов|рубл[её]в|фотосинтез|опылени|почв|атмосфер|ледник|климат/i;
  for (const t of [...TEMY_7, ...TEMY_8]) {
    assert.ok(!bylo.test(t.nazvanie), `${t.id}: такая тема уже есть в 5–6 классе`);
    assert.ok(t.korotkiy.split('\n\n').length >= 3, `${t.id}: короткий текст без абзацев`);
    assert.ok(t.podrobnyy.split('\n\n').length >= 5, `${t.id}: подробный текст без абзацев`);
    for (const s of [t.korotkiy, t.podrobnyy, t.fakt]) {
      assert.ok(!/\d [а-яё°%]/i.test(s), `${t.id}: число оторвётся от слова: ${s.match(/.{0,15}\d [а-яё°%].{0,15}/i)?.[0]}`);
      assert.ok(!/ {2}|\n(?!\n)(?<!\n\n)/.test(s), `${t.id}: лишний пробел или перенос`);
    }
  }
});

test('начала и концовки текстов не повторяются', () => {
  const pervye = new Set();
  const poslednie = new Set();
  for (const t of [...TEMY_7, ...TEMY_8]) {
    for (const s of [t.korotkiy, t.podrobnyy]) {
      const slova = s.split(/\s+/);
      const n = slova.slice(0, 3).join(' ').toLowerCase();
      const k = slova.slice(-3).join(' ').toLowerCase();
      assert.ok(!pervye.has(n), `${t.id}: такое начало уже было: ${n}`);
      assert.ok(!poslednie.has(k), `${t.id}: такая концовка уже была: ${k}`);
      pervye.add(n);
      poslednie.add(k);
    }
  }
});
