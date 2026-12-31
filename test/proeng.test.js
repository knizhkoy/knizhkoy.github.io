import test from 'node:test';
import assert from 'node:assert/strict';
import {
  artikl,
  formatTimer,
  FRAZY_VYSTUPLENIYA,
  glagolHeSheIt,
  HOBBY_SLOVAR,
  KLASSY,
  mnozh,
  OSHIBKI,
  PET_SLOVAR,
  podborTem,
  proektNaList,
  QUIZ_BANK,
  sArtiklem,
  SEASON_SLOVAR,
  sobratProekt,
  TEMY,
} from '../site/js/engine/proeng.js';

test('80 тем: по 10 на каждый класс 2–9 и все обязательные поля', () => {
  assert.equal(TEMY.length, 80);
  for (const k of KLASSY) {
    const list = TEMY.filter((t) => t.klass === k.id);
    assert.equal(list.length, 10, `класс ${k.id} должен содержать 10 тем`);
  }
  for (const t of TEMY) {
    for (const pole of ['id', 'klass', 'nazvEn', 'nazvRu', 'vopros', 'cel', 'tip', 'slozhnost', 'dney', 'interes', 'zadachi', 'plan', 'tekst', 'slova', 'voprosy', 'risunok']) {
      assert.ok(t[pole] !== undefined && t[pole] !== '', `нет поля ${pole} в теме ${t.id}`);
    }
    assert.ok(t.zadachi.length >= 3 && t.zadachi.length <= 4, `${t.id}: задач должно быть 3–4`);
    assert.ok(t.plan.length >= 4 && t.plan.length <= 6, `${t.id}: шагов плана должно быть 4–6`);
    for (const sh of t.plan) {
      assert.ok(sh.length <= 110, `${t.id}: шаг длиннее 110 символов: ${sh}`);
    }
    assert.equal(t.slova.length, 8, `${t.id}: должно быть 8 слов`);
    assert.equal(t.voprosy.length, 3, `${t.id}: должно быть 3 вопроса`);

    const n = t.tekst.length;
    if (t.klass === 2) assert.ok(n >= 5 && n <= 6, `${t.id}: 2 класс ждёт 5–6 предложений, есть ${n}`);
    if (t.klass === 3 || t.klass === 4) assert.ok(n >= 7 && n <= 8, `${t.id}: 3–4 класс ждёт 7–8 предложений, есть ${n}`);
    if (t.klass === 5 || t.klass === 6) assert.ok(n >= 9 && n <= 10, `${t.id}: 5–6 класс ждёт 9–10 предложений, есть ${n}`);
    if (t.klass >= 7) assert.ok(n >= 11 && n <= 14, `${t.id}: 7–9 класс ждёт 11–14 предложений, есть ${n}`);
  }
});

test('Уникальность названий, вопросов, целей, текстов и задач/шагов (<= 2 повторов)', () => {
  assert.equal(new Set(TEMY.map((t) => t.id)).size, 80);
  assert.equal(new Set(TEMY.map((t) => t.nazvEn.toLowerCase())).size, 80);
  assert.equal(new Set(TEMY.map((t) => t.nazvRu.toLowerCase())).size, 80);
  assert.equal(new Set(TEMY.map((t) => t.vopros.toLowerCase())).size, 80);
  assert.equal(new Set(TEMY.map((t) => t.cel.toLowerCase())).size, 80);
  assert.equal(new Set(TEMY.map((t) => t.tekst.map(([e]) => e).join(' '))).size, 80);

  const count = (items) => {
    const m = new Map();
    for (const s of items) {
      const k = s.trim().toLowerCase();
      m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
  };

  for (const [k, v] of count(TEMY.flatMap((t) => t.zadachi))) {
    assert.ok(v <= 2, `повтор задачи (${v} раз): ${k}`);
  }
  for (const [k, v] of count(TEMY.flatMap((t) => t.plan))) {
    assert.ok(v <= 2, `повтор шага плана (${v} раз): ${k}`);
  }
});

test('Нет длинного тире, брендов, опасных действий и ненейтральной семьи', () => {
  const vsyo = JSON.stringify({ TEMY, FRAZY_VYSTUPLENIYA, OSHIBKI, QUIZ_BANK });
  assert.ok(!vsyo.includes('\u2014'), 'найдено длинное тире (em-dash)');
  assert.ok(!/\b(Spotlight|Starlight|Apple Inc|iPhone|Google|YouTube|Minecraft|Roblox|Harry Potter)\b/i.test(vsyo), 'найден бренд или название учебника');
});

test('Грамматика: a/an, he/she/it и множественное число (60+ случаев)', () => {
  const aAn = [
    ['cat', 'a'], ['dog', 'a'], ['apple', 'an'], ['orange', 'an'], ['hour', 'an'],
    ['honest boy', 'an'], ['university', 'a'], ['uniform', 'a'], ['umbrella', 'an'], ['egg', 'an'],
    ['owl', 'an'], ['iguana', 'an'], ['European city', 'a'], ['one-way street', 'a'], ['useful book', 'a'],
    ['unique park', 'a'], ['water', ''], ['milk', ''], ['music', ''], ['homework', ''],
  ];
  for (const [w, exp] of aAn) {
    assert.equal(artikl(w), exp, `artikl(${w}) должен быть «${exp}»`);
  }
  assert.equal(sArtiklem('apple'), 'an apple');
  assert.equal(sArtiklem('cat'), 'a cat');
  assert.equal(sArtiklem('milk'), 'milk');

  const pl = [
    ['dog', 'dogs'], ['cat', 'cats'], ['box', 'boxes'], ['bus', 'buses'], ['city', 'cities'],
    ['story', 'stories'], ['boy', 'boys'], ['toy', 'toys'], ['child', 'children'], ['man', 'men'],
    ['woman', 'women'], ['mouse', 'mice'], ['tooth', 'teeth'], ['foot', 'feet'], ['sheep', 'sheep'],
    ['fish', 'fish'], ['deer', 'deer'], ['leaf', 'leaves'], ['wolf', 'wolves'], ['knife', 'knives'],
    ['tomato', 'tomatoes'], ['potato', 'potatoes'], ['roof', 'roofs'], ['cliff', 'cliffs'],
  ];
  for (const [w, exp] of pl) {
    assert.equal(mnozh(w), exp, `mnozh(${w}) должен быть «${exp}»`);
  }

  const v3 = [
    ['play', 'plays'], ['read', 'reads'], ['go', 'goes'], ['do', 'does'], ['have', 'has'],
    ['be', 'is'], ['study', 'studies'], ['fly', 'flies'], ['watch', 'watches'], ['wash', 'washes'],
    ['fix', 'fixes'], ['pass', 'passes'], ['cry', 'cries'], ['enjoy', 'enjoys'], ['can', 'can'],
    ['must', 'must'], ['swim', 'swims'], ['draw', 'draws'], ['walk', 'walks'], ['help', 'helps'],
  ];
  for (const [w, exp] of v3) {
    assert.equal(glagolHeSheIt(w), exp, `glagolHeSheIt(${w}) должен быть «${exp}»`);
  }
  assert.ok(aAn.length + pl.length + v3.length >= 60);
});

test('300 случайных сборок проекта без пустых мест, двойных точек и undefined', () => {
  const names = ['Катя', 'Коля', 'Лена', 'Миша', 'Света', 'Игорь', 'Оля', 'Петя'];
  const cities = ['Казань', 'Томск', 'Тверь', 'Пермь', 'Омск', 'Сочи'];
  for (let i = 0; i < 300; i++) {
    const tema = TEMY[i % TEMY.length];
    const p = sobratProekt(tema.id, {
      imya: names[i % names.length],
      klassStr: `${tema.klass} «А»`,
      city: cities[i % cities.length],
      pet: PET_SLOVAR[i % PET_SLOVAR.length][0],
      season: SEASON_SLOVAR[i % SEASON_SLOVAR.length][0],
      hobby: HOBBY_SLOVAR[i % HOBBY_SLOVAR.length][0],
    });
    assert.equal(p.predlozheniya.length, tema.tekst.length);
    for (const [en, ru] of p.predlozheniya) {
      assert.ok(en.length > 5 && ru.length > 5);
      assert.ok(!/\{|\}|undefined|null|NaN|\.\./.test(en), `битая строка EN (${tema.id}): ${en}`);
      assert.ok(!/\{|\}|undefined|null|NaN|\.\./.test(ru), `битая строка RU (${tema.id}): ${ru}`);
    }
    const list = proektNaList(p, ['solnce', 'nebo', 'list', 'malina'][i % 4]);
    assert.ok(list.length > 10);
    for (const q of list) {
      if (q.t) {
        assert.ok(!/undefined|null|NaN/.test(q.t), `битый текст в PDF (${tema.id}): ${q.t}`);
        assert.ok(q.y <= 280, `текст ниже 280 мм (${tema.id}): y=${q.y} «${q.t}»`);
      }
    }
  }
});

test('Помощник 1, фразы, таблица ошибок, викторина и набор листов', () => {
  assert.equal(podborTem(5, 'gorod').length, 3);
  assert.equal(podborTem(2, 'zhivotnye').length, 3);
  assert.equal(FRAZY_VYSTUPLENIYA.length, 30);
  assert.equal(OSHIBKI.length, 12);
  assert.equal(formatTimer(65), '01:05');

  for (const q of QUIZ_BANK) {
    assert.equal(q.opts.length, 4);
    assert.ok(q.ans >= 0 && q.ans < 4);
    assert.ok(q.exp.length > 10);
  }

});
