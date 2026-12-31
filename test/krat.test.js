// Краткое содержание: проверяется каждая книга из krat-spisok.js, сколько бы их ни было.
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { KNIGI } from '../site/js/engine/krat-spisok.js';
import { dnevnikZapis, kolvoFraz, kolvoSlov, meta, poChastyam, proveritKnigu, proveritTest, skl } from '../site/js/engine/krat.js';
import { dnevnikList } from '../site/js/engine/krat-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/krat-nabor.mjs';

const VSE = await Promise.all(KNIGI.map(async (id) => (await import(`../site/js/engine/krat-${id}.js`)).K));
const kluch = (K) => `krat${K.id.replace(/-/g, '')}`;

const stroki = (obj) => {
  if (typeof obj === 'string') return [obj];
  if (obj && typeof obj === 'object') return Object.values(obj).flatMap(stroki);
  return [];
};
const povtory = (a) => a.filter((x, i) => a.indexOf(x) !== i);

/** Все надписи листа, кроме адреса сайта внизу. */
const nadpisi = (svg) => [...svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)]
  .filter((m) => m[2] !== 'книжкой.рф')
  .map((m) => {
    const pole = (k) => m[1].match(new RegExp(`(?:^|\\s)${k}="([^"]*)"`))?.[1];
    const t = m[2].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    const [x, y, size] = [Number(pole('x')), Number(pole('y')), Number(pole('font-size'))];
    const w = shirina(t, size, /weight:700/.test(m[1]));
    const sleva = /anchor:start/.test(m[1]) ? x : x - w / 2;
    return { t, y, size, sleva, sprava: sleva + w };
  });
/** Нижняя точка линий и рамок. */
const nizLiniy = (svg) => Math.max(0, ...[...svg.matchAll(/<path d="M[\d.]+ ([\d.]+)(?:L[\d.]+ ([\d.]+)|h[\d.]+v([\d.]+))/g)].map((m) => (m[3] ? Number(m[1]) + Number(m[3]) : Number(m[2] ?? m[1]))));

test('список книг: без повторов, файл есть, id совпадает', () => {
  assert.ok(KNIGI.length >= 3);
  assert.deepEqual(povtory(KNIGI), []);
  KNIGI.forEach((id, i) => {
    assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(existsSync(new URL(`../site/js/engine/krat-${id}.js`, import.meta.url)));
    assert.equal(VSE[i].id, id);
  });
  assert.deepEqual(povtory(VSE.map((K) => K.nazvanie)), []);
});

for (const K of VSE) {
  test(`${K.id}: поля, объёмы, тест, заголовок и описание`, () => {
    assert.deepEqual(proveritKnigu(K), []);
    const m = meta(K);
    assert.ok(m.title.includes(K.nazvanie) && m.title.length <= 65, m.title);
    assert.ok(m.opisanie.includes(K.nazvanie) && m.opisanie.length >= 140 && m.opisanie.length <= 160, m.opisanie);
  });

  test(`${K.id}: чистый текст без повторов`, () => {
    for (const s of stroki(K)) {
      assert.ok(!/[\u2014'"]/.test(s), `длинное тире или прямая кавычка: ${s.slice(0, 60)}`);
      assert.ok(!/ {2}|\s[,.;:!?](?!\.)|\.\.\.\./.test(s), `лишний пробел или знак: ${s.slice(0, 60)}`);
      assert.ok(!/в данном произведении|за пять минут|за минуту|https?:|@/i.test(s), `штамп или ссылка: ${s.slice(0, 60)}`);
      assert.equal((s.match(/«/g) ?? []).length, (s.match(/»/g) ?? []).length, `кавычки: ${s.slice(0, 60)}`);
    }
    const abzacy = [K.minuta, ...K.kratko, ...K.chasti.flatMap((c) => c.t), K.dnevnik.sut, K.dnevnik.mnenie];
    const frazy = abzacy.flatMap((t) => t.split(/(?<=[.!?…]»?)\s+(?=[А-ЯЁ«])/)).filter((f) => kolvoSlov(f) > 5);
    assert.deepEqual(povtory(frazy), []);
    for (const [pole, imena] of [['geroi', 'imya'], ['test', 'v'], ['voprosy', 'v'], ['chasto', 'v'], ['slova', 's'], ['citaty', 't'], ['chasti', 'n'], ['tezisy', 't']]) assert.deepEqual(povtory(K[pole].map((x) => x[imena])), [], pole);
    assert.deepEqual(povtory([...K.voprosy, ...K.chasto].map((x) => x.v)), [], 'вопросы повторяются в двух разделах');
    assert.deepEqual(povtory(K.plan), []);
  });

  test(`${K.id}: листы А4 – кегль, края, низ, пустые места`, () => {
    const q = NABORY[kluch(K)];
    assert.ok(q, `нет NABORY.${kluch(K)}`);
    assert.equal(q.id, K.papka);
    assert.deepEqual(q.LISTY.map((l) => l.id), ['glavnoe', 'kratko', 'podrobno', 'geroi', 'plan', 'dnevnik', 'test'].map((x) => `${K.papka}-${x}`));
    assert.ok(q.LISTY.find((l) => l.id.endsWith('-kratko')).listy().length <= 2, 'краткое содержание длиннее двух листов');
  });

  test(`${K.id}: дневник и проверка теста`, () => {
    const z = dnevnikZapis(K);
    assert.ok(z.includes(K.avtorPolno) && z.includes(K.dnevnik.mnenie) && z.includes(K.mysl));
    const svoe = dnevnikZapis(K, ' Мне понравился финал. ');
    assert.ok(svoe.endsWith('Моё мнение: Мне понравился финал.') && !svoe.includes(K.dnevnik.mnenie));
    const verno = proveritTest(K, K.test.map((q) => q.b));
    assert.deepEqual([verno.verno, verno.otvecheno, verno.vsego], [K.test.length, K.test.length, K.test.length]);
    const pusto = proveritTest(K, K.test.map(() => null));
    assert.deepEqual([pusto.verno, pusto.otvecheno], [0, 0]);
    assert.equal(proveritTest(K, K.test.map((q) => String((q.b + 1) % 4))).verno, 0);
    // PDF с самым длинным мнением (600 знаков) тоже помещается на лист
    const list = dnevnikList(K, { mnenie: 'Мне запомнилась сцена, где решается судьба героя. '.repeat(12) });
    assert.ok(list.filter((x) => x.t).every((x) => x.y <= 282 && x.size >= 4.8));
  });
}

test('наборы: общий и по одному на книгу, названия и описания нигде не повторяются', () => {
  assert.deepEqual(Object.keys(NABORY), ['kratob', ...VSE.map(kluch)]);
  assert.equal(NABORY.kratob.id, 'kratkoe-soderzhanie');
  const vse = Object.values(NABORY).flatMap((q) => q.LISTY);
  for (const k of ['id', 'n', 'alt']) assert.deepEqual(povtory(vse.map((l) => l[k])), [], k);
  for (const [k, q] of Object.entries(NABORY)) {
    assert.match(k, /^[a-z0-9]+$/);
    assert.ok(q.svgGlavnaya().includes('<svg') && q.svgKarty().includes('<svg'));
    for (const l of q.LISTY) {
      l.listy().forEach((svg, i) => {
        const gde = `${l.id}, лист ${i + 1}`;
        assert.ok(!/NaN|undefined|null|\[object|\u2014/.test(svg), gde);
        const t = nadpisi(svg);
        for (const x of t) {
          assert.ok(x.size >= 4.8, `${gde}: кегль ${x.size} «${x.t.slice(0, 30)}»`);
          assert.ok(x.sleva >= 8 && x.sprava <= 202, `${gde}: за краем «${x.t.slice(0, 40)}»`);
          assert.ok(x.y <= 282, `${gde}: низ ${x.y}`);
          if (k === 'kratob') assert.ok(!/(^|\s)(вы|вас|вам|ваш\S*|запишите|проверьте)(\s|[.,!?]|$)/i.test(x.t), `${gde}: на листе «вы»: ${x.t}`);
        }
        const niz = Math.max(...t.map((x) => x.y), nizLiniy(svg));
        assert.ok(niz <= 282.01, `${gde}: линии до ${niz}`);
        assert.ok(niz >= 250, `${gde}: полупустой, низ ${niz}`);
      });
    }
  }
});

test('книга без цитат: проверка, дневник и листы без пустых мест', () => {
  const K = VSE.find((x) => !x.citaty.length) ?? { ...VSE[0], citaty: [] };
  assert.deepEqual(proveritKnigu(K), []);
  assert.ok(proveritKnigu({ ...VSE[0], citaty: VSE[0].citaty.slice(0, 2) }).some((x) => x.includes('citaty')));
  assert.ok(proveritKnigu({ ...VSE[0], citaty: undefined }).some((x) => x.includes('citaty')));
  const est = (o) => dnevnikList(K, o).some((x) => x.t === 'Цитата');
  assert.equal(est({}), false);
  assert.equal(est({ pustoy: true }), true);
  assert.ok(dnevnikList(VSE[0]).some((x) => x.t === 'Цитата'));
  for (const B of VSE.filter((x) => !x.citaty.length)) {
    const list = NABORY[kluch(B)].LISTY.find((l) => l.id.endsWith('-glavnoe'));
    assert.ok(!/цитат/i.test(list.alt) && !list.listy().some((svg) => /Цитаты для ответа/.test(svg)));
  }
});

test('движок: склонения, слова, фразы, деление на части', () => {
  assert.deepEqual([1, 3, 12, 24, 111].map((n) => skl(n, 'вопрос', 'вопроса', 'вопросов')), ['вопрос', 'вопроса', 'вопросов', 'вопроса', 'вопросов']);
  assert.equal(kolvoSlov('Ляпкин-Тяпкин – судья, и точка.'), 4);
  assert.equal(kolvoFraz('Он влюблён в Вареньку Б. и счастлив. Потом утро. «Почему?» Никто не знает.'), 4);
  const K = VSE[0];
  assert.equal(poChastyam({ ...K, po: undefined, rod: 'роман', chasti: [{ n: 'Глава 1' }, { n: 'Глава 2' }] }), 'по главам');
  assert.equal(poChastyam({ ...K, po: undefined, rod: 'комедия' }), 'по действиям');
  assert.equal(poChastyam({ ...K, po: undefined, rod: 'повесть' }), 'по частям');
  // Длинное название тоже получает заголовок и описание нужной длины
  const m = meta({ ...K, avtor: 'М. Е. Салтыков-Щедрин', nazvanie: 'Повесть о том, как один мужик двух генералов прокормил', rod: 'сказка', po: undefined });
  assert.ok(m.title.length <= 65 && m.opisanie.length >= 140 && m.opisanie.length <= 160, JSON.stringify(m));
  // Проверка ловит типичные ошибки
  const plohaya = { ...K, test: K.test.map((q, i) => (i ? q : { ...q, o: q.o.map((x, k) => (k === q.b ? `${x} и ещё очень длинное пояснение` : x)) })) };
  assert.ok(proveritKnigu(plohaya).some((x) => x.includes('верный ответ длиннее')));
  assert.ok(proveritKnigu({ ...K, kratko: K.kratko.slice(0, 2) }).length);
});
