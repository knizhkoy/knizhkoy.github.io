import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KLASSY,
  SLOVA_VSE,
  kartochkiDlyaLista,
  klassSlova,
  mesta,
  mestaLista,
  oshibkiSlova,
  otmetka,
  planNedel,
  podskazkaBezOtveta,
  poAlfavitu,
  poiskSlov,
  propuskiTekst,
  proverit,
  razobratSlovo,
  sdelatOshibku,
  skl,
  stroitKrossvord,
  vydelitHtml,
  zadanieOshibka,
  zadanieSobrat,
  zadanieZnachenie,
} from '../site/js/engine/slv56.js';
import { SLOVA_VSE as SLOVA_14 } from '../site/js/engine/slvkl.js';
import { NABORY } from '../scripts/lib/slv56-nabor.mjs';

test('slv56: ровно по 220 слов на класс, без повторов и без длинного тире', () => {
  assert.deepEqual(KLASSY, [5, 6]);
  assert.equal(klassSlova(5).length, 220);
  assert.equal(klassSlova(6).length, 220);
  assert.equal(SLOVA_VSE.length, 440);
  assert.equal(new Set(SLOVA_VSE.map((q) => q.s.toLowerCase())).size, 440);

  const prev = new Set(SLOVA_14.map((q) => q.s.toLowerCase()));
  for (const k of KLASSY) {
    const list = klassSlova(k);
    const overlap = list.filter((q) => prev.has(q.s.toLowerCase())).length;
    assert.equal(overlap, 0, `повтор со списками 1–4 класса: ${overlap}`);
    assert.ok(list.filter((q) => q.s[0].localeCompare('п', 'ru') >= 0).length > 55, 'список обрывается в середине алфавита');
  }
});

test('slv56: у каждого слова ударение, трудные буквы, значение, подсказка и предложение', () => {
  for (const q of SLOVA_VSE) {
    assert.match(q.s[q.u]?.toLowerCase() ?? '', /[аеёиоуыэюя]/, `ударение: ${q.s}`);
    assert.ok(q.t.length > 0, `нет трудной буквы: ${q.s}`);
    assert.ok(q.p.length >= 6, `короткая подсказка: ${q.s}`);
    assert.ok(q.z.length >= 6, `короткое значение: ${q.s}`);
    assert.ok(q.odn.length <= 3 && !q.odn.includes(q.s), `однокоренные: ${q.s}`);
    if (q.s.includes('ё')) assert.equal(q.s[q.u], 'ё', `ё всегда ударная: ${q.s}`);
    assert.ok(q.f.toLowerCase().includes(q.s.slice(0, Math.max(2, q.s.length - 3))), `слова нет в предложении: ${q.s}`);
    assert.ok(q.f.length >= 10 && /[.!?»]$/.test(q.f), `предложение: ${q.s}`);
    const vse = `${q.s} ${q.p} ${q.z} ${q.odn.join(' ')} ${q.f}`;
    assert.ok(!/\u2014/.test(vse), `длинное тире: ${q.s}`);
    assert.ok(!/[a-z][а-яё]|[а-яё][a-z]/i.test(vse) && !/[a-z]/i.test(q.s + q.z + q.f), `латиница: ${q.s}`);
  }
});

test('slv56: алфавитный порядок, поиск и план на 34 недели', () => {
  for (const k of KLASSY) {
    const list = klassSlova(k);
    const alf = poAlfavitu(list);
    assert.equal(alf.length, 220);
    assert.ok(alf[0].s.localeCompare(alf.at(-1).s, 'ru') <= 0);
    const plan = planNedel(alf, 34);
    assert.equal(plan.length, 34);
    assert.equal(plan.reduce((sum, n) => sum + n.slova.length, 0), 220);
    for (const ned of plan) {
      assert.ok(ned.slova.length >= 6 && ned.slova.length <= 7, `неделя ${ned.nedelya}: ${ned.slova.length}`);
    }
    assert.deepEqual(plan.flatMap((n) => n.slova.map((q) => q.s)), alf.map((q) => q.s));
    const found = poiskSlov(list, alf[0].s.slice(0, 4));
    assert.ok(found.some((w) => w.s === alf[0].s));
  }
});

test('slv56: mesta содержит верный вариант для всех слов', () => {
  for (const q of SLOVA_VSE) {
    const s = q.s.toLowerCase();
    const ms = mesta(q);
    assert.ok(ms.length > 0, q.s);
    for (const m of ms) {
      assert.ok(m.v.includes(m.verno), `${q.s}: ${m.v}`);
      assert.ok(m.v.length > 1 && new Set(m.v).size === m.v.length, q.s);
      assert.equal(s.slice(m.i, m.i + m.n), m.verno, q.s);
    }
    assert.equal(ms.reduce((n, m) => n + m.n, 0), q.t.length, q.s);
    const list = mestaLista(q);
    assert.ok(list.length <= 4 && list.every((i) => q.t.includes(i)), q.s);
    assert.ok(!podskazkaBezOtveta(q).toLowerCase().includes(s), `подсказка выдаёт слово: ${q.s}`);
    for (const o of oshibkiSlova(q)) assert.equal(proverit(q, o), 'oshibka', `${q.s}: ${o}`);
  }
});

test('slv56: proverit, otmetka, razobratSlovo, skl', () => {
  assert.deepEqual(razobratSlovo("АкАд'емия"), { s: 'академия', u: 4, t: [0, 2] });
  assert.equal(proverit({ s: 'академия' }, ' Академия '), '');
  assert.equal(proverit({ s: 'перрон' }, 'перон'), 'oshibka');
  assert.equal(proverit({ s: 'Вселенная' }, 'вселенная'), 'bukva');
  assert.equal(proverit({ s: 'академия' }, ''), 'oshibka');
  assert.deepEqual([0, 1, 2, 3].map((n) => otmetka(10, n)), [5, 4, 3, 2]);
  assert.deepEqual([0, 2, 4, 5].map((n) => otmetka(20, n)), [5, 4, 3, 2]);
  assert.equal(skl(1, 'слово', 'слова', 'слов'), 'слово');
  assert.equal(skl(3, 'слово', 'слова', 'слов'), 'слова');
  assert.equal(skl(5, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(skl(12, 'слово', 'слова', 'слов'), 'слов');
});

test('slv56: тренажёры «найди ошибку», «по значению», «собери слово»', () => {
  for (const k of KLASSY) {
    const pool = klassSlova(k);
    const q = pool.find((w) => oshibkiSlova(w).length > 0);
    assert.ok(q);
    assert.notEqual(sdelatOshibku(q, 0).toLowerCase(), q.s.toLowerCase());
    const zo = zadanieOshibka(q, pool, 42);
    assert.equal(zo.varianty.length, 4);
    assert.equal(zo.varianty[zo.verno], zo.wrong);
    assert.equal(new Set(zo.varianty).size, 4);

    const zz = zadanieZnachenie(q, pool, 42);
    assert.equal(zz.varianty.length, 4);
    assert.equal(zz.varianty[zz.verno], q.s);
    assert.equal(new Set(zz.varianty).size, 4);

    const zs = zadanieSobrat(q, 42);
    assert.equal(zs.bukvy.length, q.s.length);
    assert.deepEqual([...zs.bukvy].sort(), [...q.s.toLowerCase()].sort());
    assert.ok(vydelitHtml(q).includes('slvv-trud'));
    assert.ok(propuskiTekst(q).includes('_'));
  }
});

test('slv56: кроссворды корректны и без случайных соседних слов', () => {
  for (const k of KLASSY) {
    const pool = klassSlova(k);
    const kr = stroitKrossvord(pool.slice(0, 40), 7);
    assert.ok(kr.slova.length >= 4, `мало слов в кроссворде ${k}`);
    for (const p of kr.slova) {
      const dr = p.dir === 'v' ? 1 : 0;
      const dc = p.dir === 'h' ? 1 : 0;
      for (let i = 0; i < p.word.length; i++) {
        assert.equal(kr.grid[p.r + dr * i][p.c + dc * i], p.word[i]);
      }
    }
    const stroki = [...kr.grid, ...kr.grid[0].map((_, c) => kr.grid.map((r) => r[c]))];
    const nashlos = stroki.flatMap((r) => r.map((x) => x || ' ').join('').split(/ +/).filter((w) => w.length > 1)).sort();
    assert.deepEqual(nashlos, kr.slova.map((p) => p.word).sort(), `${k} класс`);
  }
});

test('slv56: 14 печатных листов на класс, поля, кегль и отсутствие ошибок вёрстки', () => {
  assert.deepEqual(Object.keys(NABORY), ['slv565', 'slv566']);
  assert.equal(kartochkiDlyaLista(klassSlova(5), 12)[0].length, 12);
  for (const k of KLASSY) {
    const nb = NABORY[`slv56${k}`];
    assert.equal(nb.id, `slovarnye-slova-${k}-klass`);
    assert.equal(nb.LISTY.length, 14);
    for (const field of ['id', 'n', 't', 'alt']) {
      assert.equal(new Set(nb.LISTY.map((x) => x[field])).size, 14, `повтор ${field}`);
    }
    for (const L of nb.LISTY) {
      for (const [n, svg] of L.listy().entries()) {
        const gde = `${L.id}, стр. ${n + 1}`;
        assert.ok(!/\u2014|undefined|NaN|null|\[object/.test(svg), gde);
        const teksty = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].filter((m) => m[1] !== 'книжкой.рф');
        assert.ok(teksty.length > 3, gde);
        for (const [tag] of teksty) {
          const kegl = Number(tag.match(/font-size="([\d.]+)"/)[1]);
          const y = Number(tag.match(/ y="([\d.-]+)"/)[1]);
          assert.ok(kegl >= 4.6, `${gde}: кегль ${kegl}`);
          assert.ok(y <= 282, `${gde}: низ ${y}`);
        }
      }
    }
  }
});
