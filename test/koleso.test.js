// Тесты для движка и листов колеса фортуны. podklyuchenie.json не читается.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  celevoyUgol,
  MAX_VARIANTOV,
  normUgol,
  ocherednost,
  podpisKolesa,
  proverka1000,
  razdelitNaKomandy,
  razobratSpisok,
  sektorPodStrelkoy,
  sektory,
  spisokIzChisel,
  vybratPoVesu,
} from '../site/js/engine/koleso.js';
import { DELA_12, FANTY_24, IMENA_SPISOK, NABORY_KOLESA, ZANYATSA_12 } from '../site/js/engine/koleso-slova.js';
import { NABORY } from '../scripts/lib/koleso-nabor.mjs';

function makeRng(seed = 123456789) {
  let s = seed >>> 0;
  return (n) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s % n;
  };
}

test('угол остановки ↔ сектор совпадает для 5000 случаев (равные и с весами)', () => {
  const rng = makeRng(42);
  let tekUgol = 0;
  for (let t = 0; t < 5000; t++) {
    const n = 2 + (t % 59); // 2..60 секторов
    const vesami = t % 3 === 0;
    const elementy = Array.from({ length: n }, (_, i) => ({
      imya: `В${i + 1}`,
      ves: vesami ? 1 + (i % 5) : 1,
    }));
    const seki = sektory(elementy);
    const cel = rng(n);
    const konec = celevoyUgol(seki, cel, tekUgol, rng, 3 + (t % 4));
    assert.ok(konec > tekUgol, 'колесо должно вращаться вперёд');
    const vypal = sektorPodStrelkoy(konec, seki);
    assert.equal(vypal, cel, `шаг ${t}: n=${n}, cel=${cel}, vypal=${vypal}, ugol=${normUgol(konec)}`);
    tekUgol = konec;
  }
});

test('razobratSpisok: обрезка пробелов, лимиты 2–60 и веса', () => {
  const malo = razobratSpisok('Один\n\n');
  assert.ok(malo.oshibka);

  const mnogo = razobratSpisok(Array.from({ length: 75 }, (_, i) => `П${i}`).join('\n'));
  assert.equal(mnogo.elementy.length, MAX_VARIANTOV);
  assert.equal(mnogo.obrezano, true);

  const sVesom = razobratSpisok('Коля | 2\nЛена | 1\nПетя * 0,5', true);
  assert.equal(sVesom.oshibka, null);
  assert.deepEqual(
    sVesom.elementy.map((e) => [e.imya, e.ves]),
    [['Коля', 2], ['Лена', 1], ['Петя', 0.5]],
  );
});

test('spisokIzChisel: прямой, обратный порядок и лимит 60', () => {
  const r = spisokIzChisel(10, 5);
  assert.equal(r.oshibka, null);
  assert.deepEqual(r.chisla, ['5', '6', '7', '8', '9', '10']);

  assert.ok(spisokIzChisel(1, 1).oshibka);
  assert.ok(spisokIzChisel(1, 61).oshibka);
});

test('vybratPoVesu: учитывает веса и даёт равные шансы при равных весах', () => {
  const rng = makeRng(7);
  const el = [
    { imya: 'Коля', ves: 3 },
    { imya: 'Лена', ves: 1 },
  ];
  const cnt = [0, 0];
  for (let i = 0; i < 4000; i++) cnt[vybratPoVesu(el, rng)]++;
  const dolya = cnt[0] / 4000;
  assert.ok(dolya > 0.7 && dolya < 0.8, `ожидалось ≈ 0,75, получено ${dolya}`);
});

test('proverka1000: сумма равна 1000 и проценты близки к ожидаемым', () => {
  const rng = makeRng(99);
  const el = [
    { imya: 'Да', ves: 1 },
    { imya: 'Нет', ves: 1 },
  ];
  const res = proverka1000(el, 1000, rng);
  assert.equal(res.vsego, 1000);
  const summa = res.stroki.reduce((s, r) => s + r.vypalo, 0);
  assert.equal(summa, 1000);
  assert.ok(Math.abs(res.stroki[0].procent - 50) < 8);
});

test('razdelitNaKomandy: по числу команд и по размеру, без потерь', () => {
  const rng = makeRng(11);
  const k1 = razdelitNaKomandy(IMENA_SPISOK, 'komand', 3, rng);
  assert.equal(k1.oshibka, null);
  assert.equal(k1.komandy.length, 3);
  assert.deepEqual(k1.komandy.flat().sort(), [...IMENA_SPISOK].sort());
  const razmery = k1.komandy.map((g) => g.length);
  assert.ok(Math.max(...razmery) - Math.min(...razmery) <= 1);

  const k2 = razdelitNaKomandy(IMENA_SPISOK, 'razmer', 2, rng);
  assert.equal(k2.komandy.length, 4);
  assert.ok(k2.komandy.every((g) => g.length === 2));
});

test('ocherednost: сохраняет все элементы без дублей', () => {
  const rng = makeRng(55);
  const r = ocherednost(IMENA_SPISOK, rng);
  assert.equal(r.oshibka, null);
  assert.deepEqual([...r.spisok].sort(), [...IMENA_SPISOK].sort());
});

test('podpisKolesa: короткие не меняет, длинные сокращает', () => {
  assert.equal(podpisKolesa('Коля', 10), 'Коля');
  assert.ok(podpisKolesa('Очень длинный вариант для колеса', 12).endsWith('…'));
});

test('словари: только разрешённые имена и нет повторов в карточках', () => {
  const razr = new Set(['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
  for (const im of IMENA_SPISOK) assert.ok(razr.has(im), `лишнее имя: ${im}`);
  assert.equal(new Set(FANTY_24).size, 24);
  assert.equal(new Set(DELA_12).size, 12);
  assert.equal(new Set(ZANYATSA_12).size, 12);
  assert.equal(new Set(NABORY_KOLESA.map((n) => n.id)).size, NABORY_KOLESA.length);
});

test('наборы листов А4: ровно 5 наборов, уникальные поля, нет NaN и undefined', () => {
  const k = NABORY.koleso;
  assert.ok(k);
  assert.equal(k.LISTY.length, 5);
  for (const f of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(k.LISTY.map((x) => x[f])).size, 5, `повтор поля ${f}`);
  }
  for (const l of k.LISTY) {
    const svgs = l.listy();
    assert.ok(svgs.length >= 1);
    for (const svg of svgs) {
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), `мусор в листе ${l.id}`);
    }
  }
});
