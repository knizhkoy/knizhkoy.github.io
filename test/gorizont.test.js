import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GORODA,
  poAzimutu,
  povernis,
  razborAzimuta,
  rndPosev,
  seriya,
  solnce,
  solnechnyyPolden,
  STORONY,
  VIDY_TR,
  ZADANIYA,
} from '../site/js/engine/gorizont.js';
import { listyGorizont, LISTY_VIDY } from '../site/js/engine/gorizont-list.js';
import { vSvg } from '../site/js/engine/list.js';
import { shirina } from '../site/js/engine/shirina.js';

test('8 сторон горизонта: 4 основные и 4 промежуточные, симметрия', () => {
  assert.equal(STORONY.length, 8);
  assert.equal(STORONY.filter((s) => s.osnovnaya).length, 4);
  assert.equal(STORONY.filter((s) => !s.osnovnaya).length, 4);
  for (let i = 0; i < 8; i++) {
    const s = STORONY[i];
    const p = STORONY[s.protiv];
    assert.equal((s.ugol + 180) % 360, p.ugol);
    assert.equal(p.protiv, i);
    assert.equal(poAzimutu(s.ugol).kod, s.kod);
  }
  assert.equal(poAzimutu(360).kod, 'N');
});

test('разбор азимута и ошибки ввода', () => {
  const r0 = razborAzimuta('360');
  assert.equal(r0.azimut, 0);
  assert.equal(r0.storona.sokr, 'С');
  assert.equal(r0.protiv.sokr, 'Ю');
  const r1 = razborAzimuta('100');
  assert.equal(r1.storona.sokr, 'В');
  assert.equal(r1.tochno, false);
  assert.equal(r1.protivUgol, 280);
  assert.ok(razborAzimuta('').error);
  assert.ok(razborAzimuta('400').error);
  assert.ok(razborAzimuta('-5').error);
  assert.ok(razborAzimuta('абв').error);
});

test('повороты: лицом на север, восток, юг, запад', () => {
  const n = povernis('С');
  assert.equal(n.vperedi.sokr, 'С');
  assert.equal(n.sprava.sokr, 'В');
  assert.equal(n.sleva.sokr, 'З');
  assert.equal(n.szadi.sokr, 'Ю');

  const s = povernis('Ю');
  assert.equal(s.sprava.sokr, 'З');
  assert.equal(s.sleva.sokr, 'В');
  assert.equal(s.szadi.sokr, 'С');
});

test('12 городов, Москва первая', () => {
  assert.equal(GORODA.length, 12);
  assert.equal(GORODA[0].id, 'moscow');
  assert.equal(GORODA[0].imya, 'Москва');
  assert.equal(new Set(GORODA.map((g) => g.id)).size, 12);
});

test('солнце: полдень и восход в равноденствие и солнцестояние', () => {
  // Полдень в Москве: солнце строго на юге (~180°), тень на север (~0°).
  for (const d of ['2026-03-20', '2026-06-21', '2026-09-22', '2026-12-21']) {
    const p = solnechnyyPolden('moscow', d);
    assert.ok(p.svetlo);
    assert.ok(Math.abs(p.azimut - 180) < 3, `полдень ${d}: az=${p.azimut}`);
    assert.equal(p.tenStorona.sokr, 'С');
  }
  // Высота в полдень: лето > равноденствие > зима.
  const altLeto = solnechnyyPolden('moscow', '2026-06-21').vysota;
  const altRavn = solnechnyyPolden('moscow', '2026-03-20').vysota;
  const altZima = solnechnyyPolden('moscow', '2026-12-21').vysota;
  assert.ok(altLeto > 55 && altLeto < 60, `лето: ${altLeto}`);
  assert.ok(altRavn > 32 && altRavn < 36, `равноденствие: ${altRavn}`);
  assert.ok(altZima > 9 && altZima < 13, `зима: ${altZima}`);

  // Восход в равноденствие (20 марта): ~06:00–07:00 местного времени, солнце около востока (90°).
  const utro = solnce('moscow', '2026-03-20', 7, 0);
  assert.ok(utro.svetlo);
  assert.ok(Math.abs(utro.azimut - 90) < 15, `утро 20 марта: az=${utro.azimut}`);
});

test('солнце: ночь и ошибки ввода', () => {
  const noch = solnce('moscow', '2026-12-21', 2, 0);
  assert.equal(noch.svetlo, false);
  assert.ok(noch.vysota < 0);
  assert.ok(solnce('moscow', '2026-02-30', 12).error);
  assert.ok(solnce('moscow', '2026-06-21', 25).error);
});

test('тренажёр: >= 80 заданий, все 6 тем, ответы перемешаны', () => {
  assert.ok(ZADANIYA.length >= 80, `всего заданий: ${ZADANIYA.length}`);
  const vidy = Object.keys(VIDY_TR).filter((k) => k !== 'vse');
  for (const v of vidy) {
    assert.ok(ZADANIYA.some((z) => z.vid === v), `нет темы ${v}`);
  }
  const pervyh = ZADANIYA.filter((z) => z.v[0].verno).length;
  assert.ok(pervyh > 0 && pervyh < ZADANIYA.length * 0.6, `перекос первых ответов: ${pervyh}`);
  for (const z of ZADANIYA) {
    assert.equal(z.v.length, 3);
    assert.equal(z.v.filter((x) => x.verno).length, 1);
    assert.equal(new Set(z.v.map((x) => x.t)).size, 3);
    assert.ok(z.razbor);
  }
});

test('серия тренажёра повторяется по посеву', () => {
  const a = seriya('vse', 8, 42);
  const b = seriya('vse', 8, 42);
  assert.equal(a.length, 8);
  assert.deepEqual(a.map((x) => x.id), b.map((x) => x.id));
  assert.ok(typeof rndPosev(1)() === 'number');
});

test('8 листов А4: поля, размеры шрифтов и ширина строк расчётом', () => {
  assert.equal(LISTY_VIDY.length, 8);
  for (const vid of LISTY_VIDY) {
    const pages = listyGorizont(vid);
    assert.equal(pages.length, 1);
    const items = pages[0];
    assert.ok(vSvg(items).length > 100);
    let maxY = 0;
    for (const q of items) {
      if (q.t) {
        const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
        const left = q.sleva ? q.x : q.x - w / 2;
        const right = q.sleva ? q.x + w : q.x + w / 2;
        assert.ok(left >= 10 && right <= 200, `${vid}: строка вылезает "${q.t}" [${left.toFixed(1)}, ${right.toFixed(1)}]`);
        assert.ok(q.y >= 10 && q.y <= 286, `${vid}: y вне поля "${q.t}" y=${q.y}`);
        assert.ok(q.size >= 4.4 || (q.y === 284 && q.size >= 3.4), `${vid}: мелкий шрифт "${q.t}" size=${q.size}`);
        if (q.y > maxY) maxY = q.y;
      }
    }
    assert.ok(maxY >= 262, `${vid}: пустой низ, maxY=${maxY}`);
  }
});

test('страница gorizont-stranica.js импортируется под Node без ошибок', async () => {
  await import('../site/js/gorizont-stranica.js');
});
