// Автотесты для «Проект «Мой класс и моя школа»». Не читают podklyuchenie.json и папку sborka.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OBRAZEC,
  VIKTORINA,
  VYBOR,
  chistitTekst,
  chisloPropisyu,
  chisloUchenikov,
  normData,
  risunokShkolaSvg,
  sklonenie,
  sobratRasskaz,
  sobratStranicyProekta,
  sobratTekstFayl,
  sobratVoprosyKlassa,
} from '../site/js/engine/moshk.js';
import { ANGL_RASSKAZ, CHASTYE_VOPROSY, GOTOVYE_RASSKAZY, IMENA_SPISOK, SPISOK_FOTO } from '../site/js/engine/moshk-slova.js';
import { vSvg } from '../site/js/engine/list.js';

let s = 42;
const rand = (n) => {
  s = (s * 1103515245 + 12345) % 2147483648;
  return Math.floor((s / 2147483648) * n);
};
const pick = (arr) => arr[rand(arr.length)][0];

test('согласование рода и числа учеников', () => {
  assert.equal(chisloUchenikov(21, true), 'двадцать один ученик');
  assert.equal(chisloUchenikov(22, true), 'двадцать два ученика');
  assert.equal(chisloUchenikov(25, true), 'двадцать пять учеников');
  assert.equal(chisloUchenikov(11, true), 'одиннадцать учеников');
  assert.equal(chisloUchenikov(12, true), 'двенадцать учеников');
  assert.equal(chisloUchenikov(14, true), 'четырнадцать учеников');
  assert.equal(chisloUchenikov(1), '1 ученик');
  assert.equal(chisloUchenikov(2), '2 ученика');
  assert.equal(chisloUchenikov(5), '5 учеников');
  assert.equal(sklonenie(31, 'ученик', 'ученика', 'учеников'), 'ученик');
  assert.equal(chisloPropisyu(34), 'тридцать четыре');
});

test('500 случайных ответов дают чистый рассказ без пустых мест и двойных точек', () => {
  const unikalnye = new Set();
  for (let i = 0; i < 500; i++) {
    const raw = {
      imya: IMENA_SPISOK[rand(IMENA_SPISOK.length)],
      klass: `1 «${['А', 'Б', 'В'][rand(3)]}»`,
      shkola: `Школа № ${1 + rand(50)}`,
      gorod: ['город Тверь', 'село Берёзки', 'посёлок Светлый', 'наш город'][rand(4)],
      uchitel: rand(2) ? '' : 'наш классный руководитель',
      skolko: 1 + rand(40),
      mesto: pick(VYBOR.mesto),
      urok: pick(VYBOR.urok),
      peremena: pick(VYBOR.peremena),
      stolovaya: pick(VYBOR.stolovaya),
      zal: pick(VYBOR.zal),
      prazdnik: pick(VYBOR.prazdnik),
      dobavit: pick(VYBOR.dobavit),
    };
    const len = [5, 8, 12][rand(3)];
    const r = sobratRasskaz(raw, len);
    assert.equal(r.predlozheniya.length, len);
    assert.ok(r.tekst.length > 40);
    assert.ok(!/\.\.|undefined|null|NaN|\u2014|\[|\]|__/.test(r.tekst), `Плохой текст: ${r.tekst}`);
    assert.ok(!/  /.test(r.tekst), `Двойной пробел: ${r.tekst}`);
    if (len === 8) unikalnye.add(r.tekst);
  }
  assert.ok(unikalnye.size > 150, `Слишком мало разных рассказов: ${unikalnye.size}`);
});

test('разные ответы дают разные рассказы, а замена предложений работает', () => {
  const a = sobratRasskaz({ ...OBRAZEC, imya: 'Коля', urok: 'risovanie', mesto: 'biblioteka' }, 8);
  const b = sobratRasskaz({ ...OBRAZEC, imya: 'Лена', urok: 'fizra', mesto: 'dvor' }, 8);
  assert.notEqual(a.tekst, b.tekst);
  const aZam = sobratRasskaz({ ...OBRAZEC, imya: 'Коля', urok: 'risovanie', mesto: 'biblioteka' }, 8, { 0: 1, 1: 1 });
  assert.notEqual(a.tekst, aZam.tekst);
});

test('страницы проекта А4 (6, 7, 8) собираются в валидный SVG без ошибок', () => {
  for (const n of [6, 7, 8]) {
    const { stranicy, sloti } = sobratStranicyProekta({ ...OBRAZEC, stranic: n });
    assert.equal(stranicy.length, n);
    assert.ok(sloti.length >= 4);
    for (const st of stranicy) {
      const svg = vSvg(st);
      assert.ok(svg.length > 100);
      assert.ok(!/NaN|undefined|null|\u2014/.test(svg));
    }
  }
  const colorSvg = risunokShkolaSvg(false);
  const lineSvg = risunokShkolaSvg(true);
  assert.ok(colorSvg.includes('<svg') && lineSvg.includes('<svg'));
});

test('12 вопросов после рассказа и экспорт в текст', () => {
  const v = sobratVoprosyKlassa(OBRAZEC);
  assert.equal(v.length, 12);
  assert.ok(v.every(([q, a]) => q.length > 5 && a.length > 1 && !/\u2014|undefined|NaN/.test(q + a)));
  const txt = sobratTekstFayl(OBRAZEC, 8);
  assert.ok(txt.includes('Коля') && txt.includes('Школа № 14') && !/\u2014|undefined|NaN/.test(txt));
});

test('нормализация пустого и странного ввода', () => {
  const d = normData({ imya: '   ', skolko: -5, mesto: 'нет-такого', stranic: 99 });
  assert.equal(d.imya, OBRAZEC.imya);
  assert.equal(d.skolko, OBRAZEC.skolko);
  assert.equal(d.mesto, OBRAZEC.mesto);
  assert.equal(d.stranic, 8);
  assert.equal(chistitTekst('Привет \u2014 мир..  !'), 'Привет – мир.!');
});

test('банк вопросов: 4 уникальных варианта, без пояснений в скобках и мусорных приписок', () => {
  assert.ok(VIKTORINA.length >= 6);
  const musorRe = /(неверно|неправильно|не подходит|на самом деле|ошибка|шутка)/i;
  for (const [i, q] of VIKTORINA.entries()) {
    assert.equal(q.varianty.length, 4, `Вопрос ${i}: должно быть 4 варианта`);
    const norm = q.varianty.map((v) => v.trim().toLowerCase());
    assert.equal(new Set(norm).size, 4, `Вопрос ${i}: есть дубли вариантов`);
    assert.ok(q.verno >= 0 && q.verno < 4, `Вопрос ${i}: неверный индекс ответа`);
    assert.ok(q.poyasnenie && q.poyasnenie.length > 10, `Вопрос ${i}: пустое пояснение`);
    assert.ok(!/\u2014/.test(q.vopros + q.poyasnenie), `Вопрос ${i}: длинное тире`);
    for (let j = 0; j < 4; j++) {
      assert.ok(!/\u2014/.test(q.varianty[j]), `Вопрос ${i}, вариант ${j}: длинное тире`);
      if (j !== q.verno) {
        assert.ok(!/\([^)]*\)/.test(q.varianty[j]), `Вопрос ${i}, неверный вариант ${j}: скобки-подсказки запрещены`);
        assert.ok(!musorRe.test(q.varianty[j]), `Вопрос ${i}, неверный вариант ${j}: мусорная приписка`);
      }
    }
  }
});

test('готовые рассказы, список фото, английский и FAQ без длинного тире', () => {
  assert.equal(GOTOVYE_RASSKAZY.length, 8);
  assert.equal(SPISOK_FOTO.length, 10);
  assert.equal(ANGL_RASSKAZ.length, 8);
  assert.equal(CHASTYE_VOPROSY.length, 8);
  const all = [
    ...GOTOVYE_RASSKAZY.map((x) => x.nazvanie + ' ' + x.tekst),
    ...SPISOK_FOTO,
    ...ANGL_RASSKAZ.flat(),
    ...CHASTYE_VOPROSY.flat(),
  ].join('\n');
  assert.ok(!/\u2014/.test(all), 'Найдено длинное тире в текстах');
});
