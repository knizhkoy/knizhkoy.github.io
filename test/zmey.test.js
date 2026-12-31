import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KARTY,
  SKOROSTI,
  ZADACHI,
  kluchRezhima,
  klyuch,
  maksDlina,
  naytiReshenie,
  povoroti,
  razmerKarty,
  razvernutKomandy,
  shag,
  skorostMs,
  sozdatIgru,
  sozdatRng,
  zapustitProgrammu,
} from '../site/js/engine/zmey.js';

test('3000 случайных партий: рост ровно на 1 клетку и плод не на змейке', () => {
  for (let p = 1; p <= 3000; p++) {
    const razmer = p % 3 === 0 ? 10 : p % 3 === 1 ? 15 : 20;
    const skvoz = p % 2 === 0;
    const karta = p % 12;
    let g = sozdatIgru({ razmer, skvoz, karta, zerno: p * 37 + 11 });
    const rng = sozdatRng(p * 991 + 7);
    const stenySet = new Set(g.steny.map(([x, y]) => klyuch(x, y)));

    for (let s = 0; s < 25; s++) {
      if (g.status !== 'igra') break;
      const predDlina = g.telo.length;
      const predYablok = g.yablok;
      const d = Math.floor(rng() * 4);
      g = povoroti(g, d);
      g = shag(g);
      if (g.status === 'igra' || g.status === 'pobeda') {
        assert.equal(g.telo.length - predDlina, g.yablok - predYablok);
        assert.ok(g.yablok - predYablok === 0 || g.yablok - predYablok === 1);
      }
      if (g.eda) {
        const ek = klyuch(g.eda.x, g.eda.y);
        assert.ok(!g.telo.some((seg) => klyuch(seg.x, seg.y) === ek), 'еда на змейке');
        assert.ok(!stenySet.has(ek), 'еда на стене');
      }
    }
  }
});

test('столкновение со стеной и режим сквозь стены', () => {
  let g = sozdatIgru({ razmer: 10, skvoz: false, karta: 0, zerno: 42 });
  for (let i = 0; i < 20 && g.status === 'igra'; i++) g = shag(g);
  assert.equal(g.status, 'proigrysh');
  assert.equal(g.prichina, 'stena');

  let w = sozdatIgru({ razmer: 10, skvoz: true, karta: 0, zerno: 42 });
  for (let i = 0; i < 12; i++) {
    w.eda = { x: 0, y: 0, tip: 'yabloko', ochki: 1 };
    w = shag(w);
  }
  assert.equal(w.status, 'igra');
  assert.ok(w.telo[0].x >= 0 && w.telo[0].x < 10);
});

test('разворот на 180 градусов запрещён, два быстрых поворота сохраняются', () => {
  let g = sozdatIgru({ razmer: 15, karta: 0, zerno: 5 });
  // Движемся вправо (0), пытаемся повернуть влево (2)
  g = povoroti(g, 2);
  assert.equal(g.ochered.length, 0);

  // Два быстрых поворота: вверх (3), затем влево (2)
  g = povoroti(g, 3);
  g = povoroti(g, 2);
  assert.deepEqual(g.ochered, [3, 2]);
  g.eda = { x: 0, y: 0, tip: 'yabloko', ochki: 1 };
  g = shag(g);
  assert.equal(g.dir, 3);
  g = shag(g);
  assert.equal(g.dir, 2);
  assert.equal(g.status, 'igra');
});

test('столкновение с хвостом и безопасный вход в уходящий кончик', () => {
  const g = sozdatIgru({ razmer: 10, karta: 0, zerno: 7 });
  // Змейка-квадрат: голова смотрит вверх на свой же хвост (не ест -> безопасно)
  g.telo = [
    { x: 4, y: 5 },
    { x: 5, y: 5 },
    { x: 5, y: 4 },
    { x: 4, y: 4 },
  ];
  g.dir = 3; // вверх -> (4,4), где сейчас хвост
  g.eda = { x: 0, y: 0, tip: 'yabloko', ochki: 1 };
  const ok = shag(g);
  assert.equal(ok.status, 'igra');

  // Если змейка врезается в середину тела -> проигрыш 'hvost'
  g.telo = [
    { x: 4, y: 5 },
    { x: 5, y: 5 },
    { x: 5, y: 4 },
    { x: 4, y: 4 },
    { x: 3, y: 4 },
  ];
  const bad = shag(g);
  assert.equal(bad.status, 'proigrysh');
  assert.equal(bad.prichina, 'hvost');
});

test('полное поле даёт победу и убирает плод', () => {
  const g = sozdatIgru({ razmer: 10, karta: 0, zerno: 9 });
  // Заполняем 99 из 100 клеток, последнюю оставляем под яблоко
  const telo = [];
  for (let y = 0; y < 10; y++) {
    const xs = y % 2 === 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    for (const x of xs) telo.push({ x, y });
  }
  const edaCell = telo.shift(); // (0,0)
  g.telo = telo;
  g.dir = 2; // влево от (1,0) к (0,0)
  g.eda = { x: edaCell.x, y: edaCell.y, tip: 'yabloko', ochki: 1 };
  const win = shag(g);
  assert.equal(win.status, 'pobeda');
  assert.equal(win.eda, null);
  assert.equal(win.telo.length, 100);
});

test('зерно полностью повторяет партию', () => {
  const a = sozdatIgru({ razmer: 15, karta: 3, zerno: 777 });
  const b = sozdatIgru({ razmer: 15, karta: 3, zerno: 777 });
  assert.deepEqual(a.eda, b.eda);
  assert.deepEqual(a.steny, b.steny);
  assert.equal(kluchRezhima(a), kluchRezhima(b));
});

test('все 12 карт имеют корректные границы и свободный старт', () => {
  assert.equal(KARTY.length, 12);
  for (const n of [10, 15, 20]) {
    const m = Math.floor(n / 2);
    for (const k of KARTY) {
      const st = razmerKarty(k.id, n);
      assert.equal(maksDlina(n, k.id), n * n - st.length);
      for (const [x, y] of st) {
        assert.ok(x >= 0 && y >= 0 && x < n && y < n);
        assert.ok(!(y === m && x >= m - 3 && x <= m + 2), `карта ${k.id} перекрывает старт`);
      }
    }
  }
});

test('все 40 задач режима Программа решаются перебором', () => {
  assert.equal(ZADACHI.length, 40);
  for (const z of ZADACHI) {
    const res = naytiReshenie(z);
    assert.ok(Array.isArray(res), `задача ${z.id} не имеет решения`);
    const sim = zapustitProgrammu(z, res);
    assert.equal(sim.resheno, true, `задача ${z.id} не прошла симуляцию`);
  }
});

test('блок повторов и скорости', () => {
  const flat = razvernutKomandy([{ povtor: 3, telo: ['F'] }, 'R', 'F']);
  assert.deepEqual(flat, ['F', 'F', 'F', 'R', 'F']);
  assert.equal(SKOROSTI.length, 4);
  assert.ok(skorostMs(1) > skorostMs(2) && skorostMs(2) > skorostMs(3) && skorostMs(3) > skorostMs(4));
});
