// Тесты листов страницы «Подготовка к школе» (ключ podsh).
// Не читают podklyuchenie.json, папку sborka и dobavit-v-schet.css.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { proveritGotovnost, reshitLabirint, sdelatLabirint, sdelatPartiyu, sklonenie, sobratList, sobratNabor, TIPY, UZORY } from '../site/js/engine/podsh.js';
import {
  CHASTYE_VOPROSY, DIKIE, DOMASHNIE, GOTOVNOST_RAZDELY, LISHNEE, MESTA, mesto, PERVYE, PLAN_8_NEDEL, RAZDELY, slogov, SLOVA, SLOGOVYE, TVERDYE, ZADACHI,
} from '../site/js/engine/podsh-slova.js';
import { GOTOVYE, NABORY } from '../scripts/lib/podsh-nabor.mjs';

const PAPKA = 'site/shablony/zagadki/kartinki/';
const SIDS = [1, 2, 3, 7, 11, 29, 101, 5003];
const vseListy = () => [
  ...GOTOVYE.flatMap(([id, tip, seed, age, opts]) => { const q = sobratList(tip, seed, age, opts); return [[id, q.list], [`${id}: ответы`, q.otvety]]; }),
  ...Object.keys(TIPY).flatMap((tip) => SIDS.flatMap((seed) => ['5-6', '6-7'].flatMap((age) => {
    const q = sobratList(tip, seed, age);
    return [[`${tip}/${seed}/${age}`, q.list], [`${tip}/${seed}/${age}: ответы`, q.otvety]];
  }))),
].filter(([, H]) => H);

test('кегль не мельче 5 мм, всё внутри листа и не ниже 282 мм, картинки на месте', () => {
  for (const [name, H] of vseListy()) {
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify([H.parts, H.pics])), name);
    for (const q of H.parts) {
      if (q.t !== undefined) {
        assert.ok(q.size >= 5, `${name}: кегль ${q.size} у «${q.t}»`);
        assert.ok(q.y <= 282 && q.y > 0 && q.x >= 0 && q.x <= 210, `${name}: надпись «${q.t}» вне листа`);
      } else {
        assert.ok(q.stroke || q.fill !== 'none', `${name}: линия без цвета`);
        if (q.m[2] !== 1) continue;
        // абсолютные команды M, L, C и V: вторая координата – высота
        for (const [, cmd, args] of q.d.matchAll(/([MLCV])([^A-Za-z]*)/g)) {
          const n = args.trim().split(/[ ,]+/).map(Number);
          for (const y of cmd === 'V' ? n : n.filter((_, i) => i % 2)) assert.ok(y <= 282 && y >= 0, `${name}: линия на высоте ${y}`);
        }
      }
    }
    for (const q of H.pics) {
      assert.ok(existsSync(`${PAPKA}${q.k}.webp`), `${name}: нет картинки ${q.k}`);
      assert.ok(q.x >= 0 && q.x + q.w <= 210 && q.y >= 0 && q.y + q.w <= 282, `${name}: картинка ${q.k} вне листа`);
    }
  }
});

test('готовые листы: 38 штук, без повторов id, названий, описаний и самих листов', () => {
  assert.equal(GOTOVYE.length, 38);
  const L = NABORY.podsh.LISTY;
  for (const k of ['id', 'n', 't', 'alt']) assert.equal(new Set(L.map((q) => q[k])).size, L.length, `повтор ${k}`);
  assert.ok(L.every((q) => q.r === 'listy' && q.id.startsWith('podgotovka-k-shkole-')));
  const vid = GOTOVYE.map(([, tip, seed, age, opts]) => { const H = sobratList(tip, seed, age, opts).list; return JSON.stringify([H.parts, H.pics]); });
  assert.equal(new Set(vid).size, vid.length, 'два одинаковых листа');
});

test('для картинок готовых листов есть JPEG', () => {
  for (const [, tip, seed, age, opts] of GOTOVYE) {
    const q = sobratList(tip, seed, age, opts);
    for (const H of [q.list, q.otvety]) for (const x of H?.pics ?? []) assert.ok(existsSync(`scripts/podsh-kart/${x.k}.jpg`), x.k);
  }
});

test('конструктор: в наборе виды листов не повторяются, новый номер даёт другие задания', () => {
  for (const [razdel] of RAZDELY) {
    for (const age of ['5-6', '6-7']) {
      for (const n of [1, 2, 3]) {
        const tipy = sobratNabor(razdel, age, n).map((q) => q.tip);
        assert.ok(tipy.length >= 4, `${razdel}: мало листов`);
        assert.equal(new Set(tipy).size, tipy.length, `${razdel}: повтор вида`);
      }
      const vid = (n) => sobratNabor(razdel, age, n).map((q) => JSON.stringify([q.list.parts, q.list.pics]));
      assert.notDeepEqual(vid(1), vid(2));
    }
  }
});

test('лабиринты: ровно один путь от входа до выхода', () => {
  for (let seed = 1; seed < 40; seed++) {
    for (const [c, r] of [[7, 10], [9, 13]]) {
      const lab = sdelatLabirint(sdelatPartiyu(seed), c, r);
      const put = reshitLabirint(lab);
      // дерево: проходов на один меньше, чем клеток, и из входа достижим выход
      assert.equal(lab.open.size, c * r - 1);
      assert.equal(put[0], 0);
      assert.equal(put.at(-1), c * r - 1);
      for (let i = 1; i < put.length; i++) assert.ok(lab.open.has(`${Math.min(put[i - 1], put[i])}-${Math.max(put[i - 1], put[i])}`));
      const seen = new Set([0]);
      for (const cell of seen) for (const n of [cell - 1, cell + 1, cell - c, cell + c]) if (lab.open.has(`${Math.min(cell, n)}-${Math.max(cell, n)}`)) seen.add(n);
      assert.equal(seen.size, c * r, 'есть отрезанные клетки');
    }
  }
});

test('отличия: заявленное число равно настоящему', () => {
  for (let seed = 1; seed < 60; seed++) {
    for (const age of ['5-6', '6-7']) {
      for (const scena of ['polyana', 'komnata']) {
        const H = sobratList('vnimanie-otlichiya', seed, age, { scena }).list;
        const { a, b, n } = H.data;
        assert.equal(a.filter((q, i) => JSON.stringify(q) !== JSON.stringify(b[i])).length, n);
        assert.ok(H.parts.some((q) => q.t?.startsWith(`Найди ${sklonenie(n, ['отличие', 'отличия', 'отличий'])}`)));
        // замена не повторяет картинку, которая уже есть наверху
        for (const q of b) if (q) assert.ok(a.some((p, i) => b[i] === q && p.k === q.k) || !a.some((p) => p.k === q.k), `замена ${q.k}`);
      }
    }
  }
});

test('счёт: задачи, домики, сравнение и фигуры сходятся', () => {
  for (const [age, k, a, d] of ZADACHI) assert.ok(a + d > 0 && a + d <= 10 && SLOVA[k] && ['5-6', '6-7'].includes(age));
  for (const seed of SIDS) {
    for (const d of sobratList('schet-sostav', seed, '6-7').list.data.domiki) {
      assert.equal(new Set(d.rows).size, d.rows.length);
      assert.ok(d.rows.every((x) => x >= 1 && x < d.sum));
    }
    const { left, right } = sobratList('schet-soedini', seed).list.data;
    assert.equal(new Set(left).size, 5);
    assert.deepEqual([...left].sort(), [...right].sort());
    assert.equal(sobratList('schet-bolshe', seed).list.data.pairs.filter(([a, b]) => a === b).length, 1);
    const { shapes, counts } = sobratList('schet-figury', seed).list.data;
    assert.deepEqual(counts, ['krug', 'kvadrat', 'treugolnik'].map((t) => shapes.filter((s) => s[0] === t).length));
  }
});

test('логика и внимание: одно решение', () => {
  for (const l of LISHNEE) assert.ok(l.grupa.length === 3 && !l.grupa.includes(l.odd) && l.why.length > 8);
  for (const seed of SIDS) {
    for (const r of sobratList('logika-ryad', seed).list.data.rows) {
      assert.equal(r.options.filter((o) => o === r.next).length, 1);
      assert.equal(new Set(r.options).size, 2);
    }
    for (const r of sobratList('vnimanie-takoy-zhe', seed).list.data.rows) {
      assert.equal(r.opts.filter((o) => o.join() === r.sample.join()).length, 1);
      assert.equal(new Set(r.opts.map(String)).size, 4);
    }
    const { grid, cel, n } = sobratList('vnimanie-poisk', seed).list.data;
    assert.equal(grid.filter((k) => k === cel).length, n);
  }
});

test('звуки: слоги, место звука и твёрдость', () => {
  for (const k of SLOGOVYE) assert.ok(slogov(SLOVA[k]) >= 1 && slogov(SLOVA[k]) <= 4, k);
  assert.equal(slogov(SLOVA.cherepaha), 4);
  assert.equal(slogov(SLOVA.yabloko), 3);
  for (const [k, z] of MESTA) {
    assert.equal([...SLOVA[k]].filter((c) => c === z).length, 1, `«${z}» в «${SLOVA[k]}» не один раз`);
    assert.ok([0, 1, 2].includes(mesto(SLOVA[k], z)));
    // звонкий на конце оглушается – такие не берём
    assert.ok(!(mesto(SLOVA[k], z) === 2 && 'бвгджз'.includes(z)), k);
  }
  const myagkie = 'еёиюяь';
  for (const [k, z] of TVERDYE) assert.equal(myagkie.includes(SLOVA[k][1]) ? 'm' : 't', z, `${SLOVA[k]}: твёрдость`);
  for (const k of PERVYE) assert.ok(SLOVA[k] && !'еёюяжйчщ'.includes(SLOVA[k][0]), k);
});

test('узоры продолжаются по клеткам, домашние и дикие не пересекаются', () => {
  for (const { period, pts } of UZORY) {
    assert.equal(18 % period, 0);
    assert.equal(pts[0][0], 0);
    assert.equal(pts.at(-1)[0], period);
    assert.equal(pts[0][1], pts.at(-1)[1], 'узор не стыкуется');
    assert.ok(pts.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && y >= 0 && y <= 3));
  }
  assert.ok(DOMASHNIE.every((k) => !DIKIE.includes(k)));
});

test('умения: 20 наблюдений без процентов; план ведёт на существующие листы', () => {
  assert.equal(GOTOVNOST_RAZDELY.flatMap((r) => r.voprosy).length, 20);
  assert.equal(proveritGotovnost().otmecheno, 0);
  const res = proveritGotovnost({ g1: 'poka', g5: 'pochti' });
  assert.equal(res.povtor.length, 2);
  assert.ok(!JSON.stringify(res).includes('%'));
  assert.ok(res.pometka.includes('без испытаний'));
  const ids = new Set(GOTOVYE.map((q) => q[0]));
  assert.equal(PLAN_8_NEDEL.length, 8);
  for (const row of PLAN_8_NEDEL) { assert.equal(row.length, 5); for (const id of row) assert.ok(ids.has(id), id); }
  for (const r of GOTOVNOST_RAZDELY) for (const id of r.listy) assert.ok(ids.has(id), id);
  assert.equal(CHASTYE_VOPROSY.length, 8);
});

test('нет длинного тире и названий городов', () => {
  for (const f of ['site/js/engine/podsh.js', 'site/js/engine/podsh-slova.js', 'site/js/podsh-stranica.js', 'scripts/lib/podsh-nabor.mjs']) {
    const t = readFileSync(f, 'utf8');
    assert.ok(!t.includes('\u2014'), `длинное тире в ${f}`);
    assert.ok(!/\u043a\u0440\u0430\u0441\u043d\u043e\u0434\u0430\u0440/i.test(t), f);
  }
});
