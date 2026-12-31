import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VPRMA8_BANK,
  VPRMA8_KURSY,
  VPRMA8_MAX,
  VPRMA8_STRUKTURA,
  VARIANTY,
  itogVarianta,
  ocenka,
  planPoDnyam,
  proverit,
  sobratVariant,
} from '../site/js/engine/vprma8.js';

const normNum = (s) => Number(String(s).replace(/−/g, '-').replace(/,/g, '.'));

test('структура и сумма баллов сходятся с описанием', () => {
  assert.equal(VPRMA8_STRUKTURA.length, 17);
  const sumAll = VPRMA8_STRUKTURA.reduce((s, x) => s + x.bally, 0);
  const sumAlg = VPRMA8_STRUKTURA.filter((x) => x.kurs === 'alg').reduce((s, x) => s + x.bally, 0);
  const sumGeom = VPRMA8_STRUKTURA.filter((x) => x.kurs === 'geom').reduce((s, x) => s + x.bally, 0);
  const sumVer = VPRMA8_STRUKTURA.filter((x) => x.kurs === 'ver').reduce((s, x) => s + x.bally, 0);
  assert.equal(sumAll, VPRMA8_MAX);
  assert.equal(sumAlg, VPRMA8_KURSY.alg.max);
  assert.equal(sumGeom, VPRMA8_KURSY.geom.max);
  assert.equal(sumVer, VPRMA8_KURSY.ver.max);
  assert.equal(sumAlg + sumGeom + sumVer, 22);
});

test('в каждом из 17 типов не меньше 12 уникальных заданий', () => {
  assert.equal(VPRMA8_BANK.length, 17);
  for (let i = 0; i < 17; i++) {
    const list = VPRMA8_BANK[i];
    assert.ok(list.length >= 12, `номер ${i + 1}: только ${list.length}`);
    assert.equal(new Set(list.map((t) => t.id)).size, list.length, `повтор id в номере ${i + 1}`);
    assert.equal(new Set(list.map((t) => t.usl + JSON.stringify(t.varianty || []))).size, list.length, `повтор условия в номере ${i + 1}`);
  }
});

test('независимый пересчёт всех 204 ответов банка', () => {
  for (const list of VPRMA8_BANK) {
    for (const t of list) {
      const c = t.check;
      assert.ok(c, `нет check у ${t.id}`);
      if (c.kind === 'calc') {
        const chisla = t.otvet.replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2').match(/-?\d+(\.\d+)?/g).map(Number);
        const nado = new Function(`return ${c.f}`)();
        assert.ok(chisla.some((n) => Math.abs(n - nado) < 1e-6), `${t.id}: ${nado} нет в «${t.otvet}»`);
        if (c.proba) assert.ok(new Function('otv', `return ${c.proba}`)(nado), `${t.id}: проба`);
      } else if (c.kind === 'frac_op') {
        const v1 = c.a / c.b;
        const v2 = c.c / c.d;
        const expected = (c.op === '+' ? v1 + v2 : v1 - v2) * c.k;
        const ans = t.otvet.includes('/')
          ? (() => {
              const [n, d] = t.otvet.replace('−', '-').split('/').map(Number);
              return n / d;
            })()
          : normNum(t.otvet);
        assert.ok(Math.abs(expected - ans) < 1e-6, `${t.id}: ${expected} != ${ans}`);
      } else if (c.kind === 'quad') {
        const disc = Math.sqrt(c.b * c.b - 4 * c.a * c.c);
        const r1 = (-c.b - disc) / (2 * c.a);
        const r2 = (-c.b + disc) / (2 * c.a);
        const expected = c.ask === 'меньший' ? Math.min(r1, r2) : Math.max(r1, r2);
        assert.equal(normNum(t.otvet), expected, t.id);
      } else if (c.kind === 'pct') {
        const delta = (c.price * c.pct) / 100;
        const expected = c.mode === 'disc' ? c.price - delta : c.price + delta;
        assert.equal(normNum(t.otvet), expected, t.id);
      } else if (c.kind === 'sqrt_bound') {
        const expected = Math.floor(Math.sqrt(c.sq));
        assert.equal(normNum(t.otvet), expected, t.id);
      } else if (c.kind === 'choice') {
        assert.equal(t.varianty.length, 4, t.id);
        assert.equal(new Set(t.varianty).size, 4, `${t.id}: дубли в вариантах`);
        assert.equal(t.varianty[c.ansIdx], t.otvetTekst, t.id);
      } else if (c.kind === 'sqrt_mul') {
        assert.equal(normNum(t.otvet), Math.sqrt(c.a * c.b), t.id);
      } else if (c.kind === 'diff_sq') {
        assert.equal(normNum(t.otvet), c.num / c.den, t.id);
      } else if (c.kind === 'quad_angle') {
        assert.equal(normNum(t.otvet), 180 - c.a, t.id);
      } else if (c.kind === 'pif') {
        const expected = c.ask === 'S' ? (c.a * c.b) / 2 : c[c.ask];
        assert.equal(normNum(t.otvet), expected, t.id);
        assert.equal(c.a * c.a + c.b * c.b, c.c * c.c, t.id);
      } else if (c.kind === 'prob') {
        assert.ok(Math.abs(normNum(t.otvet) - c.good / c.total) < 1e-6, t.id);
      } else if (c.kind === 'mul') {
        assert.equal(normNum(t.otvet), c.p1 * c.p2, t.id);
      } else if (c.kind === 'stat') {
        const s = [...c.arr].sort((x, y) => x - y);
        const expected =
          c.askKind === 0
            ? c.arr.reduce((sum, x) => sum + x, 0) / c.arr.length
            : c.askKind === 1
              ? s.at(-1) - s[0]
              : s[Math.floor(s.length / 2)];
        assert.ok(Math.abs(normNum(t.otvet) - expected) < 1e-6, t.id);
      } else if (c.kind === 'prob_comp') {
        const expected = (c.n1 + c.n2) / (c.n1 + c.n2 + c.n3);
        assert.ok(Math.abs(normNum(t.otvet) - expected) < 1e-6, t.id);
      }
    }
  }
});

test('позиции правильных ответов сбалансированы в заданиях с выбором', () => {
  for (const num of [5, 12]) {
    const counts = { А: 0, Б: 0, В: 0, Г: 0 };
    for (const t of VPRMA8_BANK[num - 1]) {
      counts[t.otvet] += 1;
    }
    assert.deepEqual(counts, { А: 3, Б: 3, В: 3, Г: 3 }, `дисбаланс в № ${num}`);
  }
});

test('8 готовых вариантов не имеют повторов между собой', () => {
  assert.equal(VARIANTY.length, 8);
  for (let slot = 0; slot < 17; slot++) {
    const ids = VARIANTY.map((v) => v[slot].id);
    assert.equal(new Set(ids).size, 8, `повтор в номере ${slot + 1}`);
  }
});

test('300 собранных вариантов без пустых мест и повторов', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed * 313);
    assert.equal(v.length, 17);
    assert.equal(new Set(v.map((t) => t.id)).size, 17);
    for (const t of v) {
      assert.ok(t.usl && t.otvet && t.shagi.length > 0 && t.pravilo);
    }
  }
});

test('proverit принимает запятую, точку, пробелы, регистр и е/ё', () => {
  const z14 = VPRMA8_BANK[13][0]; // 0,3
  assert.equal(proverit(z14, '0,3'), true);
  assert.equal(proverit(z14, ' 0.30 '), true);
  assert.equal(proverit(z14, '0,4'), false);

  const z5 = VPRMA8_BANK[4][0]; // А (прямая)
  assert.equal(proverit(z5, 'а'), true);
  assert.equal(proverit(z5, ' А '), true);
  assert.equal(proverit(z5, 'a'), true);
  assert.equal(proverit(z5, 'Y = 2X + 1'), true);
  assert.equal(proverit(z5, 'б'), false);

  const z8 = VPRMA8_BANK[7][0]; // развёрнутое
  assert.equal(proverit(z8, '3'), null);
});

test('шкала перевода баллов по трём курсам', () => {
  assert.equal(ocenka(0, 'alg'), 2);
  assert.equal(ocenka(2, 'alg'), 2);
  assert.equal(ocenka(3, 'alg'), 3);
  assert.equal(ocenka(6, 'alg'), 4);
  assert.equal(ocenka(9, 'alg'), 5);
  assert.equal(ocenka(11, 'alg'), 5);

  assert.equal(ocenka(0, 'geom'), 2);
  assert.equal(ocenka(1, 'geom'), 3);
  assert.equal(ocenka(2, 'geom'), 4);
  assert.equal(ocenka(4, 'geom'), 5);

  assert.equal(ocenka(1, 'ver'), 2);
  assert.equal(ocenka(2, 'ver'), 3);
  assert.equal(ocenka(4, 'ver'), 4);
  assert.equal(ocenka(5, 'ver'), 5);
});

test('itogVarianta и planPoDnyam работают корректно', () => {
  const v = VARIANTY[0];
  const full = v.map((t) => t.bally);
  const res = itogVarianta(full, v);
  assert.equal(res.total, 22);
  assert.equal(res.marks.alg, 5);
  assert.equal(res.marks.geom, 5);
  assert.equal(res.marks.ver, 5);
  assert.equal(res.oshibki.length, 0);

  const plan = planPoDnyam([1, 6, 11], '2027-01-15', '2027-01-01');
  assert.equal(plan.dney, 14);
  assert.ok(plan.dni.length >= 3);
});

test('нет длинного тире в банке заданий', () => {
  const json = JSON.stringify(VPRMA8_BANK);
  assert.equal(json.includes('\u2014'), false, 'найдено длинное тире в банке заданий');
});
