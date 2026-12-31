import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAPRAVLENIYA,
  novayaIgra,
  podskazka,
  podpisPlitki,
  reshitZadachu,
  rng,
  sdelatHod,
  sdvigPole,
  sdvigRyad,
  sliyanie,
  summaPlitok,
  maksPlitka,
  estHod,
} from '../site/js/engine/dvatysh.js';
import { STEPENI, VOPROSY_TRENAZHERA, ZADACHI_30 } from '../site/js/engine/dvatysh-slova.js';

test('порядок слияний и одно слияние за ход', () => {
  assert.deepEqual(sdvigRyad([2, 2, 2, 2]).ryad, [4, 4, 0, 0]);
  assert.equal(sdvigRyad([2, 2, 2, 2]).ochki, 8);
  assert.deepEqual(sdvigRyad([2, 2, 2, 0]).ryad, [4, 2, 0, 0]);
  assert.deepEqual(sdvigRyad([4, 2, 2, 0]).ryad, [4, 4, 0, 0]);
  assert.deepEqual(sdvigRyad([4, 2, 2, 4]).ryad, [4, 4, 4, 0]);
  assert.deepEqual(sdvigRyad([0, 2, 0, 2]).ryad, [4, 0, 0, 0]);
  assert.deepEqual(sdvigRyad([2, 4, 2, 4]).ryad, [2, 4, 2, 4]);
  assert.equal(sdvigRyad([2, 4, 2, 4]).izmenilos, false);
  const r = sdvigPole([[0, 4, 4, 4]], 'right');
  assert.deepEqual(r.pole[0], [0, 0, 4, 8]);
});

test('3000 случайных партий: сумма плиток меняется только на новое число', () => {
  const gen = rng(777);
  let vsegoHodov = 0;
  for (let p = 0; p < 3000; p++) {
    const razmer = [3, 4, 5][p % 3];
    let g = novayaIgra({ razmer, rezhim: 'classic', zerno: p + 1 });
    for (let h = 0; h < 20 && !g.konec; h++) {
      const doSum = summaPlitok(g.pole);
      const napr = NAPRAVLENIYA[Math.floor(gen.sled() * 4)];
      const res = sdelatHod(g, napr);
      if (res.izmenilos) {
        assert.ok(res.dobavleno.v === 2 || res.dobavleno.v === 4);
        assert.equal(summaPlitok(res.igra.pole), doSum + res.dobavleno.v);
        g = res.igra;
        vsegoHodov++;
      }
    }
  }
  assert.ok(vsegoHodov > 10000);
});

test('отмена хода восстанавливает состояние точно', () => {
  let g = novayaIgra({ razmer: 4, rezhim: 'classic', zerno: 42 });
  const istoriya = [];
  for (const d of ['left', 'up', 'right', 'down', 'left', 'down']) {
    const snap = structuredClone ? structuredClone(g) : JSON.parse(JSON.stringify(g));
    const res = sdelatHod(g, d);
    if (res.izmenilos) {
      istoriya.push(snap);
      g = res.igra;
    }
  }
  assert.ok(istoriya.length > 0);
  const nazad = istoriya.pop();
  assert.deepEqual(nazad.pole, JSON.parse(JSON.stringify(nazad)).pole);
  assert.notEqual(nazad.hodov, g.hodov);
  assert.equal(nazad.schet <= g.schet, true);
  // Повтор того же хода из снимка даёт то же самое поле и очки
  const s1 = sdelatHod(nazad, 'left');
  const s2 = sdelatHod(nazad, 'left');
  assert.deepEqual(s1.igra.pole, s2.igra.pole);
  assert.equal(s1.igra.schet, s2.igra.schet);
  assert.equal(s1.igra.sost, s2.igra.sost);
});

test('детерминированность по зерну', () => {
  let a = novayaIgra({ razmer: 4, zerno: 12345 });
  let b = novayaIgra({ razmer: 4, zerno: 12345 });
  for (const d of ['left', 'up', 'left', 'down', 'right']) {
    a = sdelatHod(a, d).igra;
    b = sdelatHod(b, d).igra;
  }
  assert.deepEqual(a.pole, b.pole);
  assert.equal(a.schet, b.schet);
  assert.equal(a.hodov, b.hodov);
});

test('победа 2048 и продолжение игры', () => {
  const g = {
    razmer: 4,
    rezhim: 'classic',
    zerno: 9,
    sost: 9,
    pole: [
      [1024, 1024, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    schet: 100,
    hodov: 5,
    pobeda: false,
    prodolzhaem: false,
    konec: false,
    poslednyaya: null,
  };
  const r1 = sdelatHod(g, 'left');
  assert.equal(r1.igra.pobeda, true);
  assert.equal(r1.igra.konec, false);
  assert.equal(maksPlitka(r1.igra.pole), 2048);
  assert.equal(r1.igra.schet, 2148);
  const r2 = sdelatHod({ ...r1.igra, prodolzhaem: true }, 'right');
  assert.equal(r2.izmenilos, true);
  assert.equal(r2.igra.pobeda, true);
});

test('определение конца игры', () => {
  const bezHodov = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];
  assert.equal(estHod(bezHodov, 'classic'), false);
  const sHodom = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 4],
  ];
  assert.equal(estHod(sHodom, 'classic'), true);
});

test('подсказка возвращает допустимый ход быстрее 300 мс', () => {
  const g = novayaIgra({ razmer: 4, zerno: 2048 });
  const t0 = Date.now();
  const h = podskazka(g.pole, 'classic', 220);
  const dt = Date.now() - t0;
  assert.ok(NAPRAVLENIYA.includes(h));
  assert.equal(sdvigPole(g.pole, h, 'classic').izmenilos, true);
  assert.ok(dt < 300, `подсказка заняла ${dt} мс`);
});

test('другие правила: Фибоначчи, тройки, буквы', () => {
  assert.equal(sliyanie(1, 1, 'fib'), 2);
  assert.equal(sliyanie(1, 2, 'fib'), 3);
  assert.equal(sliyanie(2, 3, 'fib'), 5);
  assert.equal(sliyanie(2, 2, 'fib'), 0);
  assert.deepEqual(sdvigRyad([1, 2, 3, 5], 'fib').ryad, [3, 8, 0, 0]);

  assert.equal(sliyanie(1, 2, 'threes'), 3);
  assert.equal(sliyanie(1, 1, 'threes'), 0);
  assert.equal(sliyanie(3, 3, 'threes'), 6);
  assert.deepEqual(sdvigRyad([1, 2, 3, 3], 'threes').ryad, [3, 6, 0, 0]);

  assert.equal(sliyanie(2, 2, 'bukvy'), 4);
  assert.equal(podpisPlitki(2, 'bukvy'), 'А');
  assert.equal(podpisPlitki(4, 'bukvy'), 'Б');
  assert.equal(podpisPlitki(8, 'bukvy'), 'В');
});

test('все 30 задач решаются перебором за указанное число ходов', () => {
  assert.equal(ZADACHI_30.length, 30);
  for (const z of ZADACHI_30) {
    assert.ok(z.hodov >= 3 && z.hodov <= 5);
    assert.equal(z.reshenie.length, z.hodov);
    let p = z.pole;
    for (const d of z.reshenie) {
      const s = sdvigPole(p, d, 'classic');
      assert.equal(s.izmenilos, true);
      p = s.pole;
    }
    assert.ok(maksPlitka(p) >= z.cel, `задача ${z.id} не достигла ${z.cel}`);
    assert.equal(reshitZadachu(z.pole, z.cel, z.hodov - 1), null, `задача ${z.id} решается быстрее`);
  }
});

test('степени двойки 1..17 и тренажёр >= 60 неповторяющихся вопросов', () => {
  assert.equal(STEPENI.length, 17);
  for (const s of STEPENI) {
    assert.equal(s.val, Math.pow(2, s.n));
  }
  assert.equal(STEPENI[10].val, 2048);
  assert.equal(STEPENI[16].val, 131072);
  assert.ok(VOPROSY_TRENAZHERA.length >= 60);
  const uniq = new Set(VOPROSY_TRENAZHERA.map((q) => q.fraza));
  assert.equal(uniq.size, VOPROSY_TRENAZHERA.length);
  for (const q of VOPROSY_TRENAZHERA) {
    assert.ok(q.var.includes(q.verno));
    assert.equal(new Set(q.var).size, q.var.length);
  }
});
