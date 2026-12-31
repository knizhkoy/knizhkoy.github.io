import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROZVISHCHA,
  diapazonStolbca,
  komplekt6,
  normSeed,
  prozvische,
  proveritKartochku,
  proveritKomplekt,
  razobratSpisok,
  sluch,
  sozdatKartochki,
  sozdatSvoeLoto,
  sozdatVedushchiy,
  sravnitKartochku,
  stolbec,
  veroyatnostPobedy,
} from '../site/js/engine/loto.js';
import { PRIMERY_SVOE, TABL_PROZVISHCH } from '../site/js/engine/loto-slova.js';

test('распределение столбцов 1–90 соответствует правилам русского лото', () => {
  const expectedCounts = [9, 10, 10, 10, 10, 10, 10, 10, 11];
  const counts = Array(9).fill(0);
  for (let n = 1; n <= 90; n++) {
    const c = stolbec(n);
    const [a, b] = diapazonStolbca(c);
    assert.ok(n >= a && n <= b, `число ${n} не в диапазоне [${a}, ${b}]`);
    counts[c]++;
  }
  assert.deepEqual(counts, expectedCounts);
});

test('1000 комплектов по 6 карточек проходят все правила русского лото', () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const strip = komplekt6(seed, 0);
    assert.equal(strip.length, 6, `seed ${seed}: ожидалось 6 карточек`);
    const oshibki = proveritKomplekt(strip);
    assert.deepEqual(oshibki, [], `seed ${seed}: ${oshibki.join('; ')}`);

    // Независимая проверка: все 90 чисел ровно по одному разу
    const freq = Array(91).fill(0);
    for (const card of strip) {
      assert.equal(card.setka.length, 3);
      for (let r = 0; r < 3; r++) {
        assert.equal(card.setka[r].length, 9);
        const nonZero = card.setka[r].filter((v) => v > 0);
        assert.equal(nonZero.length, 5, `seed ${seed} card ${card.nomer} row ${r}: не 5 чисел`);
      }
      for (const v of card.setka.flat()) {
        if (v > 0) freq[v]++;
      }
    }
    for (let n = 1; n <= 90; n++) {
      assert.equal(freq[n], 1, `seed ${seed}: число ${n} встретилось ${freq[n]} раз`);
    }
  }
});

test('один номер комплекта даёт одинаковые карточки, разные — разные', () => {
  const a1 = sozdatKartochki(24, 555);
  const a2 = sozdatKartochki(24, 555);
  const b = sozdatKartochki(24, 556);
  assert.deepEqual(a1, a2);
  assert.notDeepEqual(a1[0].setka, b[0].setka);
});

test('sozdatKartochki поддерживает 6–48 карточек и ограничивает выход за рамки', () => {
  for (const n of [6, 12, 18, 24, 36, 48]) {
    const cards = sozdatKartochki(n, 77);
    assert.equal(cards.length, n);
    assert.deepEqual(proveritKomplekt(cards), []);
  }
  assert.equal(sozdatKartochki(2, 77).length, 6);
  assert.equal(sozdatKartochki(100, 77).length, 48);
  assert.equal(normSeed(' 42 '), 42);
  assert.equal(normSeed('abc'), 101);
});

test('все 90 прозвищ существуют и не пустые', () => {
  for (let n = 1; n <= 90; n++) {
    const p = prozvische(n);
    assert.equal(typeof p, 'string');
    assert.ok(p.trim().length > 0, `нет прозвища для ${n}`);
    assert.equal(p, PROZVISHCHA[n]);
  }
  assert.ok(TABL_PROZVISHCH.length >= 20);
});

test('ведущий достаёт все 90 чисел без повторов и проверяет карточку', () => {
  const v = sozdatVedushchiy(sluch(42));
  const seen = new Set();
  for (let i = 0; i < 90; i++) {
    const n = v.vytyanut();
    assert.ok(n >= 1 && n <= 90);
    assert.ok(!seen.has(n), `повтор бочонка ${n}`);
    seen.add(n);
  }
  assert.equal(seen.size, 90);
  assert.equal(v.ostalos(), 0);
  assert.equal(v.vytyanut(), null);

  const card = sozdatKartochki(6, 101)[0];
  const r0 = card.setka[0].filter((x) => x > 0);
  const resRow = sravnitKartochku(card, r0);
  assert.equal(resRow.pobedaKorotkaya, true);
  assert.equal(resRow.pobedaDlinnaya, false);
  assert.equal(resRow.zakryto, 5);

  const resFull = sravnitKartochku(card, card.chisla);
  assert.equal(resFull.pobedaKorotkaya, true);
  assert.equal(resFull.pobedaDlinnaya, true);
  assert.equal(resFull.zakryto, 15);
});

test('своё лото 3 × 3 и 4 × 4 работает, отсекает повторы и проверяет минимум', () => {
  const spisok = razobratSpisok('кот, дом; лес\nКОТ\nмир\nсон\nмак\nлук\nсыр\nчай\nмёд');
  assert.equal(spisok.length, 10);

  const r3 = sozdatSvoeLoto(spisok, 3, 6, 15);
  assert.equal(r3.oshibka, undefined);
  assert.equal(r3.kartochki.length, 6);
  for (const c of r3.kartochki) {
    assert.equal(c.setka.length, 3);
    assert.equal(new Set(c.setka.flat()).size, 9);
  }

  const r4err = sozdatSvoeLoto(spisok, 4, 4, 15);
  assert.ok(r4err.oshibka);

  const r4 = sozdatSvoeLoto(PRIMERY_SVOE.umnozhenie.spisok, 4, 6, 15);
  assert.equal(r4.oshibka, undefined);
  assert.equal(r4.kartochki.length, 6);
  for (const c of r4.kartochki) {
    assert.equal(c.setka.length, 4);
    assert.equal(new Set(c.setka.flat()).size, 16);
  }
});

test('расчёт вероятности победы', () => {
  const a = veroyatnostPobedy(1, 10);
  assert.equal(a.procent, 10);
  const b = veroyatnostPobedy(3, 12);
  assert.equal(b.procent, 25);
  assert.equal(b.dolya / a.dolya, 2.5);
  assert.equal(veroyatnostPobedy(5, 3), null);
});

test('проверка шаблонов «Своего лото» на отсутствие повторов', () => {
  for (const [key, sh] of Object.entries(PRIMERY_SVOE)) {
    const uniq = new Set(sh.spisok.map((s) => s.toLowerCase()));
    assert.equal(uniq.size, sh.spisok.length, `повторы в шаблоне ${key}`);
    assert.ok(sh.spisok.length >= 16 && sh.spisok.length <= 24, `размер шаблона ${key}: ${sh.spisok.length}`);
  }
});

test('proveritKartochku ловит неверный столбец и неверное число клеток в строке', () => {
  const bad = sozdatKartochki(6, 101)[0];
  const copy = { ...bad, setka: bad.setka.map((r) => [...r]) };
  copy.setka[0][0] = 88;
  assert.ok(proveritKartochku(copy).length > 0);
});
