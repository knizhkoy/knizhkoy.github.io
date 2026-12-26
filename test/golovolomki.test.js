// Судоку, филворды и японские кроссворды: у каждого задания одно решение, слова находятся на поле, листы не выходят за край.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { podskazka, proverit, reshit, sozdat } from '../site/js/engine/sudoku.js';
import { listySudoku } from '../site/js/engine/sudoku-list.js';
import { GOTOVYE, listyFilvord } from '../site/js/engine/filvord-list.js';
import { KARTINKI, cifry, reshit as reshitYap } from '../site/js/engine/yaponskiy.js';
import { listyYaponskiy } from '../site/js/engine/yaponskiy-list.js';

const zerno = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const vnutri = (listy, chto) => { for (const l of listy) for (const q of l) if (q.t !== undefined) { assert.ok(q.x >= 9 && q.x <= 201 && q.y >= 9 && q.y <= 291, `${chto}: «${q.t}» за краем листа`); assert.ok(!/undefined|NaN|null/.test(q.t), chto); } };

test('судоку: одно решение, подсказки ведут к ответу', () => {
  for (const n of [4, 6, 9]) for (const u of ['лёгкий', 'средний', 'трудный', 'сложный']) for (let i = 0; i < 6; i++) {
    const q = sozdat(n, u, zerno(100 * n + i + 1)); const r = reshit(q.zadanie);
    assert.equal(r.length, 1, `${n} ${u}`); assert.deepEqual(r[0], q.otvet); assert.equal(proverit(q.otvet, q.zadanie).length, 0);
    const p = q.zadanie.map((s) => [...s]);
    for (let k = 0; k < n * n; k++) { const h = podskazka(p); if (!h) break; assert.equal(h.cifra, q.otvet[h.y][h.x], `${n} ${u}: подсказка`); p[h.y][h.x] = h.cifra; }
    if (u === 'лёгкий') assert.deepEqual(p, q.otvet, `${n}: лёгкое решается подсказками до конца`);
  }
});

test('судоку: листы с заданиями и ответами', () => {
  for (const razmer of [4, 6, 9]) for (const na of [1, 2, 4, 6]) {
    const l = listySudoku({ razmer, uroven: 'средний', skolko: 7, na, figury: razmer === 4 && na < 6 }, zerno(5));
    assert.equal(l.listovZadaniy, Math.ceil(7 / na)); assert.equal(l.listy.length, l.listovZadaniy + l.listovOtvetov); vnutri(l.listy, `судоку ${razmer}/${na}`);
  }
});

test('филворды: все сорок тем складываются, у каждого слова есть путь', () => {
  for (const q of GOTOVYE) {
    const l = listyFilvord({ ...q, skolko: 2, na: 1 }, zerno(q.seed)); assert.equal(l.listy.length, 4, q.tema); vnutri(l.listy, q.tema);
    for (const z of l.zadaniya) {
      const zanyato = new Set();
      for (const { slovo, put } of z.slova) {
        assert.equal(put.map(([x, y]) => z.bukvy[y][x]).join(''), slovo, q.tema);
        for (let i = 1; i < put.length; i++) { const [dx, dy] = [Math.abs(put[i][0] - put[i - 1][0]), Math.abs(put[i][1] - put[i - 1][1])]; assert.ok(q.vid === 'filvord' ? dx + dy === 1 : dx <= 1 && dy <= 1 && dx + dy > 0, `${q.tema}: ${slovo}`); }
        for (const k of put) { if (q.vid === 'filvord') assert.ok(!zanyato.has(String(k)), `${q.tema}: клетка занята дважды`); zanyato.add(String(k)); }
      }
      if (q.vid === 'filvord') assert.equal(zanyato.size, z.bukvy.length * z.bukvy[0].length, `${q.tema}: пустая клетка`);
    }
  }
});

test('японские кроссворды: у каждого рисунка одно решение', () => {
  assert.equal(new Set(KARTINKI.map((q) => q.nazvanie)).size, KARTINKI.length);
  for (const q of KARTINKI) { const { stroki, stolbcy } = cifry(q.kartinka); const r = reshitYap(stroki, stolbcy); assert.equal(r.status, 'reshen', q.nazvanie); assert.equal(r.odnoReshenie, true, q.nazvanie); assert.deepEqual(r.pole, q.kartinka); }
  for (const n of [5, 10, 15, 20]) vnutri(listyYaponskiy({ razmer: n, nomera: KARTINKI.map((q, i) => i).filter((i) => KARTINKI[i].razmer === n).slice(0, 4), otvety: true }), `японский ${n}`);
});
