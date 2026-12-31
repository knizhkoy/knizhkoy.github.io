import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KLASSY,
  SLOVA_VSE,
  kartochkiDlyaLista,
  klassSlova,
  mesta,
  oshibkiSlova,
  otmetka,
  poAlfavitu,
  poChetvertyam,
  propuskiTekst,
  proshlyeSlova,
  proverit,
  razobratSlovo,
  sdelatOshibku,
  skl,
  slovaChetverti,
  stroitKrossvord,
  vydelitHtml,
  zadanieOshibka,
  zadanieZnachenie,
} from '../site/js/engine/slvkl.js';
import { NABORY } from '../scripts/lib/slvkl-nabor.mjs';

test('slvkl: количество слов и уникальность по 1–4 классам', () => {
  assert.deepEqual(KLASSY, [2, 3, 4]);
  assert.equal(klassSlova(1).length, 30);
  assert.ok(klassSlova(2).length >= 60);
  assert.ok(klassSlova(3).length >= 90);
  assert.ok(klassSlova(4).length >= 90);
  assert.equal(new Set(SLOVA_VSE.map((q) => q.s.toLowerCase())).size, SLOVA_VSE.length);
  assert.equal(proshlyeSlova(2).length, 30);
  assert.equal(proshlyeSlova(3).length, 30 + klassSlova(2).length);
});

test('slvkl: у каждого слова есть ударение, трудная буква, подсказка, значение и пример', () => {
  for (const q of SLOVA_VSE) {
    assert.match(q.s[q.u]?.toLowerCase() ?? '', /[аеёиоуыэюя]/, `ударение: ${q.s}`);
    assert.ok(q.t.length > 0, `нет трудной буквы: ${q.s}`);
    assert.ok(q.ch >= 1 && q.ch <= 4, `четверть: ${q.s}`);
    assert.ok(q.p.length >= 6, `короткая подсказка: ${q.s}`);
    assert.ok(q.z.length >= 6, `короткое значение: ${q.s}`);
    assert.ok(q.f.length >= 10 && /[.!?»]$/.test(q.f), `предложение: ${q.s}`);
    assert.ok(!/—/.test(q.s + q.p + q.z + q.f), `длинное тире: ${q.s}`);
  }
});

test('slvkl: четверти и алфавитная сортировка', () => {
  for (const k of KLASSY) {
    const ch = poChetvertyam(klassSlova(k));
    assert.equal(ch.length, 4);
    assert.equal(ch.reduce((s, a) => s + a.length, 0), klassSlova(k).length);
    for (let i = 1; i <= 4; i++) assert.ok(slovaChetverti(k, i).length >= 10);
    const alf = poAlfavitu(klassSlova(k));
    assert.equal(alf.length, klassSlova(k).length);
    assert.ok(alf[0].s.localeCompare(alf.at(-1).s, 'ru') <= 0);
  }
});

test('slvkl: mesta содержит верный вариант для всех слов', () => {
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
  }
});

test('slvkl: proverit, otmetka, razobratSlovo, skl', () => {
  assert.deepEqual(razobratSlovo("*рОСС'ия"), { s: 'Россия', u: 4, t: [1, 2, 3] });
  assert.equal(proverit({ s: 'берёза' }, ' Береза '), '');
  assert.equal(proverit({ s: 'корова' }, 'карова'), 'oshibka');
  assert.equal(proverit({ s: 'Москва' }, 'москва'), 'bukva');
  assert.equal(proverit({ s: 'корова' }, ''), 'oshibka');
  assert.deepEqual([0, 1, 2, 3].map((n) => otmetka(10, n)), [5, 4, 3, 2]);
  assert.deepEqual([0, 2, 4, 5].map((n) => otmetka(20, n)), [5, 4, 3, 2]);
  assert.equal(skl(1, 'слово', 'слова', 'слов'), 'слово');
  assert.equal(skl(3, 'слово', 'слова', 'слов'), 'слова');
  assert.equal(skl(5, 'слово', 'слова', 'слов'), 'слов');
  assert.equal(skl(12, 'слово', 'слова', 'слов'), 'слов');
});

test('slvkl: задания «найди ошибку» и «по значению»', () => {
  const pool = klassSlova(3);
  const q = pool[0];
  const bad = sdelatOshibku(q, 0);
  assert.notEqual(bad.toLowerCase(), q.s.toLowerCase());
  const zo = zadanieOshibka(q, pool, 42);
  assert.equal(zo.varianty.length, 4);
  assert.equal(zo.varianty[zo.verno], zo.wrong);
  assert.equal(new Set(zo.varianty).size, 4);

  const zz = zadanieZnachenie(q, pool, 42);
  assert.equal(zz.varianty.length, 4);
  assert.equal(zz.varianty[zz.verno], q.s);
  assert.equal(new Set(zz.varianty).size, 4);
});

test('slvkl: выделение HTML, пропуски, карточки и кроссворд', () => {
  const q = klassSlova(2)[0];
  assert.ok(vydelitHtml(q).includes('slkl-trud'));
  assert.ok(propuskiTekst(q).includes('_'));
  assert.equal(kartochkiDlyaLista(klassSlova(2), 12)[0].length, 12);
  assert.equal(kartochkiDlyaLista(klassSlova(2), 8)[0].length, 8);
  assert.equal(kartochkiDlyaLista(klassSlova(2), 24)[0].length, 24);

  for (const k of KLASSY) {
    const kr = stroitKrossvord(slovaChetverti(k, 1), 8);
    assert.ok(kr.slova.length >= 4, `мало слов в кроссворде ${k}`);
    for (const p of kr.slova) {
      const dr = p.dir === 'v' ? 1 : 0;
      const dc = p.dir === 'h' ? 1 : 0;
      for (let i = 0; i < p.word.length; i++) {
        assert.equal(kr.grid[p.r + dr * i][p.c + dc * i], p.word[i]);
      }
    }
  }
});

const TRUD_BUKVA = (q) => q.t.map((i) => q.s[i].toLowerCase()).join('');

test('slvkl: числа слов, четверти равными частями, алфавитный порядок', () => {
  assert.deepEqual([1, 2, 3, 4].map((k) => klassSlova(k).length), [30, 66, 90, 90]);
  for (const k of KLASSY) {
    const list = klassSlova(k);
    assert.deepEqual(list.map((q) => q.s), poAlfavitu(list).map((q) => q.s), `порядок в базе, ${k} класс`);
    const n = poChetvertyam(list).map((a) => a.length);
    assert.ok(Math.max(...n) - Math.min(...n) <= 1, `${k} класс: ${n}`);
    list.forEach((q, i) => assert.ok(!i || q.ch >= list[i - 1].ch, q.s));
  }
});

test('slvkl: трудные буквы и ударения в словах, где их легко перепутать', () => {
  const po = new Map(SLOVA_VSE.map((q) => [q.s.toLowerCase(), q]));
  // слово: [буква под ударением с её местом, трудные буквы]
  const ZHDU = {
    апельсин: [6, 'аеь'], берег: [1, 'ег'], бассейн: [4, 'асс'], аппликация: [6, 'аппи'], кабачок: [5, 'аа'], коридор: [5, 'ои'],
    варежки: [1, 'е'], космонавт: [6, 'оо'], автобус: [3, 'ав'], кремль: [2, 'ь'], алфавит: [5, 'аа'], диван: [3, 'и'],
    комбайнер: [4, 'ое'], пассажир: [6, 'ассаи'], щавель: [3, 'аь'], свитер: [2, 'е'],
  };
  for (const [s, [u, t]] of Object.entries(ZHDU)) {
    const q = po.get(s);
    assert.ok(q, `нет слова ${s}`);
    assert.equal(q.u, u, `ударение: ${s}`);
    assert.equal(TRUD_BUKVA(q), t, `трудные буквы: ${s}`);
  }
});

test('slvkl: значения не повторяются, подсказки без чужих оборотов', () => {
  for (const k of [1, 2, 3, 4]) assert.equal(new Set(klassSlova(k).map((q) => q.z)).size, klassSlova(k).length);
  for (const q of SLOVA_VSE) assert.ok(!/[a-z]/i.test(q.s + q.p + q.z + q.f), `латинская буква: ${q.s}`);
});

test('slvkl: «найди ошибку» даёт ровно одну ошибку и не настоящую другую форму', () => {
  const vse = new Set(SLOVA_VSE.map((q) => q.s.toLowerCase()));
  for (const k of KLASSY) {
    const pool = klassSlova(k);
    pool.forEach((q, i) => {
      for (let seed = 1; seed <= 6; seed++) {
        const z = zadanieOshibka(q, pool, seed * 31 + i);
        const nevernye = z.varianty.filter((w) => !vse.has(w.toLowerCase()));
        assert.deepEqual(nevernye, [z.wrong], `${q.s}: ${z.varianty}`);
        assert.equal(new Set(z.varianty).size, 4);
        assert.notEqual(z.wrong, z.slovo.s);
      }
    });
  }
  for (const s of ['быстро', 'скоро', 'весело', 'вместе']) assert.equal(oshibkiSlova(SLOVA_VSE.find((q) => q.s === s)).length, 0, s);
});

test('slvkl: в кроссворде нет случайных слов из соседних клеток', () => {
  for (const k of KLASSY) {
    const kr = stroitKrossvord(slovaChetverti(k, 1), 8);
    const stroki = [...kr.grid, ...kr.grid[0].map((_, c) => kr.grid.map((r) => r[c]))];
    const nashlos = stroki.flatMap((r) => r.map((x) => x || ' ').join('').split(/ +/).filter((w) => w.length > 1)).sort();
    assert.deepEqual(nashlos, kr.slova.map((p) => p.word).sort(), `${k} класс`);
  }
});

test('slvkl: листы собираются, кегль не мельче 4,6, низ не ниже 282 мм, нет повторов', () => {
  assert.deepEqual(Object.keys(NABORY), ['slvkl2', 'slvkl3', 'slvkl4']);
  for (const k of KLASSY) {
    const nabor = NABORY[`slvkl${k}`];
    assert.equal(nabor.id, `slovarnye-slova-${k}-klass`);
    assert.equal(nabor.LISTY.length, k === 2 ? 16 : 17);
    let kartochki = '';
    for (const L of nabor.LISTY) {
      for (const [n, svg] of L.listy().entries()) {
        const gde = `${L.id}, стр. ${n + 1}`;
        // Последняя надпись – адрес сайта в подвале, общий для всех листов проекта.
        const teksty = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].filter((m) => m[1] !== 'книжкой.рф');
        assert.ok(teksty.length > 3, gde);
        for (const [tag] of teksty) {
          const kegl = Number(tag.match(/font-size="([\d.]+)"/)[1]);
          const x = Number(tag.match(/ x="([\d.-]+)"/)[1]);
          const y = Number(tag.match(/ y="([\d.-]+)"/)[1]);
          const dlina = Number(tag.match(/textLength="([\d.]+)"/)[1]);
          const levyy = /text-anchor:start/.test(tag);
          assert.ok(kegl >= 4.6, `${gde}: кегль ${kegl} ${tag}`);
          assert.ok(y <= 282, `${gde}: низ ${y}`);
          const [a, b] = levyy ? [x, x + dlina] : [x - dlina / 2, x + dlina / 2];
          assert.ok(a >= 8 && b <= 202, `${gde}: за полем ${tag}`);
        }
        for (const [, d, , ty] of svg.matchAll(/<path d="([^"]+)" transform="translate\(([\d.-]+) ([\d.-]+)\)/g)) {
          for (const [, y] of d.matchAll(/[ML] ?[\d.-]+ ([\d.-]+)/g)) assert.ok(Number(y) + Number(ty) <= 282, `${gde}: линия ниже 282`);
        }
        assert.ok(!/—|undefined|NaN/.test(svg), gde);
        if (/kartochki-/.test(L.id) && n === 0) kartochki += svg;
      }
    }
    assert.equal((kartochki.match(new RegExp(`Карточки, ${k} класс`, 'g')) ?? []).length, Math.ceil(klassSlova(k).length / 24));
  }
});
