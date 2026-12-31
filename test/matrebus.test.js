import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VIDY,
  UROVNI,
  SLOVA_REBUSY,
  reshitSlova,
  razborSlova,
  reshitZvezdy,
  reshitZnaki,
  reshitKvadrat,
  reshitPiramida,
  reshitKartinki,
  sostavitRebus,
  naborRebusov,
  proveritOtvet,
  poschitat,
} from '../site/js/engine/matrebus.js';
import { gotovyeNabory, listyPoVyboru, W, H } from '../site/js/engine/matrebus-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { vSvg } from '../site/js/engine/list.js';

test('шесть видов и три уровня трудности', () => {
  assert.equal(VIDY.length, 6);
  assert.equal(UROVNI.length, 3);
  assert.equal(new Set(VIDY.map((v) => v.id)).size, 6);
});

test('не меньше 40 уникальных слов-примеров с единственным решением', () => {
  assert(SLOVA_REBUSY.length >= 40, `Слов-примеров: ${SLOVA_REBUSY.length}`);
  assert.equal(new Set(SLOVA_REBUSY.map((x) => x.id)).size, SLOVA_REBUSY.length);
  for (const z of SLOVA_REBUSY) {
    const r = reshitSlova(z.slova, z.op, 2);
    assert.equal(r.count, 1, `Не уникально: ${z.id} (count=${r.count})`);
    assert.ok(r.reshenie && r.chisla);
    // Первая буква не ноль
    for (const w of z.slova) {
      assert.notEqual(r.reshenie[w[0]], 0, `Ведущий ноль в ${z.id}`);
    }
  }
});

test('пошаговый разбор ЛЕТО + ЛЕТО = ПОЛЕ верен', () => {
  const rb = razborSlova('leto-pole');
  assert.equal(rb.zadanie, 'ЛЕТО + ЛЕТО = ПОЛЕ');
  assert.equal(rb.otvet, '4673 + 4673 = 9346');
  assert(rb.shagi.length >= 5);
});

test('звёздочки в столбике имеют ровно одно решение', () => {
  for (const u of [1, 2, 3]) {
    const r = sostavitRebus('zvezdy', u, 10 + u);
    const check = reshitZvezdy(r.aMask, r.bMask, r.rMask, r.op, 2);
    assert.equal(check.count, 1, `zvezdy u=${u}: ${r.zadanie}`);
    assert.equal(proveritOtvet(r, r.digits).ok, true);
  }
});

test('знаки и скобки решаемы и проверяются', () => {
  for (const u of [1, 2, 3]) {
    const r = sostavitRebus('znaki', u, 20 + u);
    const sols = reshitZnaki(r.chisla, r.target, r.skobki);
    assert(sols.length >= 1, `znaki u=${u}: ${r.zadanie}`);
    assert.equal(proveritOtvet(r, { expr: r.reshenie }).ok, true);
    assert.equal(proveritOtvet(r, { expr: '1+1' }).ok, false);
  }
});

test('магический квадрат 3×3: единственное заполнение', () => {
  for (const u of [1, 2, 3]) {
    const r = sostavitRebus('kvadrat', u, 30 + u);
    assert.equal(reshitKvadrat(r.setka, r.summa, 2).count, 1);
    assert.equal(proveritOtvet(r, r.missing).ok, true);
  }
});

test('числовые пирамиды: единственное заполнение', () => {
  for (const u of [1, 2, 3]) {
    const r = sostavitRebus('piramida', u, 40 + u);
    assert.equal(reshitPiramida(r.ryady, 2).count, 1);
    assert.equal(proveritOtvet(r, r.missing).ok, true);
  }
});

test('фигуры вместо чисел: единственное решение системы', () => {
  for (const u of [1, 2, 3]) {
    const r = sostavitRebus('kartinki', u, 50 + u);
    const maxV = u === 1 ? 12 : u === 2 ? 16 : 22;
    assert.equal(reshitKartinki(r.uravneniya, maxV, 2).count, 1);
    assert.equal(proveritOtvet(r, r.znacheniya).ok, true);
  }
});

test('детерминированность по посеву и отсутствие повторов в наборе из 6', () => {
  for (const v of VIDY) {
    assert.deepEqual(sostavitRebus(v.id, 1, 7), sostavitRebus(v.id, 1, 7));
    const nabor = naborRebusov(v.id, 1, 6, 3);
    assert.equal(nabor.length, 6);
    assert.equal(new Set(nabor.map((x) => (x.vid === 'kvadrat' || x.vid === 'piramida' || x.vid === 'kartinki') ? x.otvet : x.zadanie)).size, 6, `Повтор в ${v.id}`);
  }
});

test('все 9 листов А4: поля, размеры шрифта, нет выхода за край и нет дубля адреса сайта', () => {
  const N = gotovyeNabory();
  const keys = Object.keys(N);
  assert.equal(keys.length, 9);
  for (const k of keys) {
    const p = N[k].list;
    assert(p.length > 10, `Пустой лист ${k}`);
    for (const q of p) {
      if (q.t) {
        assert(!/книжкой\.рф/i.test(q.t), `Лишний адрес сайта на листе ${k}`);
        assert(q.size >= 4.4, `Мелкий текст ${q.size} на ${k}: ${q.t}`);
        const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
        const left = q.sleva ? q.x : q.x - w / 2;
        const right = q.sleva ? q.x + w : q.x + w / 2;
        assert(left >= 8 && right <= W - 8, `Выход по X на ${k}: "${q.t}" [${left.toFixed(1)}, ${right.toFixed(1)}]`);
        assert(q.y >= 10 && q.y <= H - 12, `Выход по Y на ${k}: "${q.t}" y=${q.y}`);
      }
    }
    const svg = vSvg(p);
    assert(svg.includes('<text') && svg.includes('<path'), `Плохой SVG для ${k}`);
  }
  // Проверяем также генерацию двух листов по выбору со страницы
  const dva = listyPoVyboru('slova', 2, 5);
  assert.equal(dva.length, 2);
});

test('выражение считается по порядку действий, ошибки записи не проходят', () => {
  assert.equal(poschitat('2+3·4'), 14);
  assert.equal(poschitat('(2+3)·4'), 20);
  assert.equal(poschitat('8:4−1'), 1);
  for (const s of ['2+', '(2+3', '2)3', '4:0', 'a', '']) assert.equal(poschitat(s), null, s);
});
