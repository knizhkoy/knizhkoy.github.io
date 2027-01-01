import test from 'node:test';
import assert from 'node:assert/strict';
import { GRANICY_SLOV, KATEGORII_KK, RAZDELY_KONSTRUKTORA, SLUGS, ZVERI, abzacy, listyStranicy, perenesti, schitatSlova, sklonenieSlov, sobratStranicu } from '../site/js/engine/zverkk.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/zverkk-nabor.mjs';

const zveri = SLUGS.map((s) => ZVERI[s]);
const bezNb = (t) => String(t).replace(/\u00a0/g, ' ');
const slova = (t) => bezNb(t).toLowerCase().match(/[а-яё]+|\d+/g) ?? [];
/** Все куски по n слов подряд. */
const kuski = (t, n) => { const s = slova(t); return s.slice(0, Math.max(0, s.length - n + 1)).map((_, i) => s.slice(i, i + n).join(' ')); };
const obshchih = (a, b, n) => { const m = new Set(kuski(a, n)); return kuski(b, n).filter((k) => m.has(k)); };

test('категории – по перечню Красной книги России', () => {
  assert.deepEqual(zveri.map((z) => z.kategoriya), [1, 1, 3, 1, 3]);
  for (const z of zveri) assert.match(bezNb(z.pasport.at(-1)[1]), new RegExp(`^Категория ${z.kategoriya} .*${KATEGORII_KK[z.kategoriya].cvet}$`));
});

test('у каждого зверя всё на месте', () => {
  for (const z of zveri) {
    assert.equal(z.pasport.length, 9, z.slug);
    assert.equal(z.fakty.length, 8, z.slug);
    assert.ok(z.fakty.every((f) => f.length === 3 && f.every((q) => q.trim())), z.slug);
    assert.equal(z.faq.length, 6, z.slug);
    assert.equal(z.voprosyKlassa.length, 6, z.slug);
    assert.equal(z.naKarte.length, 6, z.slug);
    assert.equal(z.putayut.stroki.length, 5, z.slug);
    assert.ok(z.putayut.stroki.every((r) => r.length === 3 && r[1] !== r[2]), z.slug);
    for (const k of [2, 3, 4]) assert.ok(z.opory[k].length >= 5, z.slug);
    for (const [id] of RAZDELY_KONSTRUKTORA) assert.equal(z.pomoshchnik[id].length, 4, `${z.slug} ${id}`);
  }
});

test('длина сообщений: 60–80, 120–150 и 200–250 слов', () => {
  for (const z of zveri) for (const k of [2, 3, 4]) {
    const n = schitatSlova(z.soobshcheniya[k]);
    assert.ok(n >= GRANICY_SLOV[k][0] && n <= GRANICY_SLOV[k][1], `${z.slug}, ${k} класс: ${n}`);
  }
});

test('сообщения самостоятельные: начала разные, больше шести общих слов подряд нет', () => {
  const vse = zveri.flatMap((z) => [2, 3, 4].map((k) => [`${z.slug}-${k}`, z.soobshcheniya[k]]));
  assert.equal(new Set(vse.map(([, t]) => slova(t).slice(0, 2).join(' '))).size, vse.length);
  vse.forEach(([a, ta], i) => vse.slice(i + 1).forEach(([b, tb]) => assert.deepEqual(obshchih(ta, tb, 7), [], `${a} и ${b}`)));
});

test('числа одинаковы в паспорте, сообщениях, фактах и вопросах', () => {
  const chisla = {
    'amurskiy-tigr': ['750', '1947', '30–40', '140–160'],
    'snezhnyy-bars': ['94', '103–130', '80–105', '55'],
    'belyy-medved': ['6–7 тысяч', '400–450', '1957'],
    zubr: ['3408', '1927', '1948', '48'],
    manul: ['4,5', '9,5', '1776']
  };
  for (const [slug, a] of Object.entries(chisla)) {
    const z = ZVERI[slug];
    const vezde = bezNb(JSON.stringify(z));
    for (const c of a) assert.ok(vezde.split(c).length > 2, `${slug}: ${c} встречается меньше двух раз`);
    assert.ok(bezNb(z.pasport[7][1]).toLowerCase().includes(bezNb(z.chisloRossii).toLowerCase().split(' (')[0]), slug);
  }
  assert.ok(ZVERI['amurskiy-tigr'].viktorina.some((q) => bezNb(q.o[q.a]) === 'Не меньше 750'));
  assert.ok(ZVERI.zubr.viktorina.some((q) => q.o[q.a] === '3408'));
  assert.ok(ZVERI['snezhnyy-bars'].viktorina.some((q) => q.o[q.a] === '94'));
});

test('вопросы: 12 штук, места ответов вперемешку, подсказка не называет ответ', () => {
  for (const z of zveri) {
    assert.equal(z.viktorina.length, 12, z.slug);
    assert.equal(z.mesta.length, 12, z.slug);
    assert.deepEqual([0, 1, 2, 3].map((k) => z.viktorina.filter((q) => q.a === k).length), [3, 3, 3, 3], z.slug);
    assert.equal(new Set(z.viktorina.map((q) => q.v)).size, 12, z.slug);
    let dlinnyy = 0;
    z.viktorina.forEach((q, i) => {
      assert.equal(new Set(q.o).size, 4, q.v);
      assert.equal(q.o[q.a], z.voprosy[i][1], q.v);
      assert.ok(!bezNb(q.h).toLowerCase().includes(bezNb(q.o[q.a]).toLowerCase()), `подсказка выдаёт ответ: ${q.v}`);
      assert.ok(q.e.length > 15, q.v);
      const d = q.o.map((t) => t.length);
      if (q.o.every((_, k) => k === q.a || d[k] < d[q.a])) dlinnyy += 1;
    });
    assert.ok(dlinnyy <= 6, `${z.slug}: верный ответ самый длинный в ${dlinnyy} вопросах`);
  }
  assert.equal(new Set(zveri.map((z) => z.mesta)).size, SLUGS.length);
});

test('нет длинного тире, штампов и оборванных строк', () => {
  for (const z of zveri) {
    const t = JSON.stringify(z).toLowerCase();
    for (const s of ['\u2014', 'миллионы лет', 'царь тайги', 'грациозн', 'хозяин', 'undefined', '  ', ' ,']) assert.ok(!t.includes(s), `${z.slug}: «${s}»`);
  }
});

test('заголовки и описания страниц', () => {
  for (const z of zveri) {
    assert.ok(z.seo.title.length <= 65 && z.seo.title.includes('Красная книга'), z.seo.title);
    assert.ok(z.seo.desc.length >= 140 && z.seo.desc.length <= 160, `${z.slug}: ${z.seo.desc.length}`);
  }
  assert.equal(new Set(zveri.map((z) => z.seo.desc)).size, SLUGS.length);
});

test('помощник: чем старше класс, тем длиннее текст; невыбранного в тексте нет', () => {
  for (const s of SLUGS) {
    const vse = RAZDELY_KONSTRUKTORA.map(([id]) => id);
    const d = [2, 3, 4].map((k) => schitatSlova(sobratStranicu(s, k, vse)));
    assert.ok(d[0] < d[1] && d[1] < d[2], `${s}: ${d}`);
    assert.equal(abzacy(sobratStranicu(s, 3, ['gde', 'ohrana'])).length, 2);
    assert.ok(!sobratStranicu(s, 4, ['gde']).includes(ZVERI[s].pomoshchnik.ohrana[0]));
    assert.equal(sobratStranicu(s, 3, []), '');
  }
});

test('лист помощника: рамка пустая, текст весь на месте и не выходит за край', () => {
  const vse = RAZDELY_KONSTRUKTORA.map(([id]) => id);
  for (const s of SLUGS) for (const k of [2, 3, 4]) for (const t of [sobratStranicu(s, k, vse), 'Мой текст. '.repeat(400), 'щ'.repeat(300)]) {
    const l = listyStranicy(s, k, 'Коля', t);
    const napisano = l.flat().filter((q) => q.t && q.x === 23).map((q) => q.t).join('').replace(/\s/g, '');
    assert.equal(napisano, t.replace(/\s/g, ''), `${s} ${k}`);
    for (const q of l.flat()) if (q.t) {
      const w = shirina(q.t, q.size, !q.sleva);
      assert.ok(q.size >= 4.8 && q.y <= 276 && (q.sleva ? q.x + w : q.x + w / 2) <= 190, q.t.slice(0, 40));
    }
    assert.ok(!l[0].some((q) => q.t && q.y > 49 && q.y < 92), 'в рамке для рисунка есть слова');
    if (t.length < 1500) assert.equal(l.length, 1, `${s} ${k}`);
  }
  assert.ok(perenesti('а'.repeat(500), 100, 5).every((q) => shirina(q, 5) <= 100));
});

test('листы А4: по десять на зверя, буквы не мельче 4,4 мм, всё внутри листа', () => {
  for (const s of SLUGS) {
    const { LISTY } = NABORY[s];
    assert.equal(LISTY.length, 10);
    for (const l of LISTY) for (const svg of l.listy()) {
      assert.ok(!/NaN|undefined/.test(svg), l.id);
      for (const m of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="([\d.]+)"[^>]*text-anchor="(\w+)" font-weight="(\d+)"[^>]*>([^<]*)</g)) {
        if (m[6] === 'книжкой.рф') continue;
        const [x, y, size] = [m[1], m[2], m[3]].map(Number);
        const w = shirina(m[6], size, m[5] === '700');
        assert.ok(size >= 4.4, `${l.id}: ${size}`);
        assert.ok(y <= 283 && (m[4] === 'start' ? x + w : x + w / 2) <= 198, `${l.id}: ${m[6]}`);
      }
    }
  }
});

test('счёт слов и окончания', () => {
  assert.equal(schitatSlova('«Зубр» (1 тонна), 3408 особей!'), 5);
  assert.equal(schitatSlova(' '), 0);
  assert.deepEqual([1, 2, 5, 11, 21, 112].map(sklonenieSlov), ['1 слово', '2 слова', '5 слов', '11 слов', '21 слово', '112 слов']);
});
