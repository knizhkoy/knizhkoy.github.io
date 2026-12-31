import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAZY_KOP,
  MROT_KOP,
  calcBir,
  calcDaty,
  calcUhod,
  calcZamena,
  delOkrugl,
  dneyVGodu,
  formatDaty,
  formatRub,
  razborDaty,
  razborDeneg,
  razborDney,
  razborKoef,
  sklon,
  visokosnyy,
} from '../site/js/engine/dekret.js';
import { IMENA, OSHIBKI, SVODKA_GODOV, VOPROSY } from '../site/js/engine/dekret-slova.js';

/** Независимый второй способ расчёта для сверки 500 случайных случаев. */
function secondBir(year, d1, d2, iskl, dni, stazhM6, rkTys) {
  const g1 = year - 2;
  const g2 = year - 1;
  const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const totalDays = (leap(g1) ? 366 : 365) + (leap(g2) ? 366 : 365) - iskl;
  const b1 = BAZY_KOP[g1];
  const b2 = BAZY_KOP[g2];
  const u1 = d1 > b1 ? b1 : d1;
  const u2 = d2 > b2 ? b2 : d2;
  const roundHalfUp = (a, b) => (a * 2n + b) / (2n * b);
  const mrotRK = roundHalfUp(MROT_KOP[year] * rkTys, 1000n);
  const sdzMin = roundHalfUp(mrotRK * 24n, 730n);
  const sdzMax = roundHalfUp(b1 + b2, 730n);
  const sdzFakt = roundHalfUp(u1 + u2, BigInt(totalDays));
  let sdz = sdzFakt;
  if (stazhM6 || sdz < sdzMin) sdz = sdzMin;
  else if (sdz > sdzMax) sdz = sdzMax;
  return sdz * BigInt(dni);
}

test('Официальные минимумы и максимумы БиР 2026 и 2027 (СФР)', () => {
  for (const s of SVODKA_GODOV) {
    const dt = `${s.god}-03-10`;
    for (const [dni, minExp, maxExp] of [
      [140, s.birMin140, s.birMax140],
      [156, s.birMin156, s.birMax156],
      [194, s.birMin194, s.birMax194],
    ]) {
      const rMin = calcBir({ dataNachala: dt, dohod1Kop: 0n, dohod2Kop: 0n, dniOtpuska: dni });
      assert.equal(rMin.oshibka, null);
      assert.equal(rMin.summaKop, minExp, `${s.god} мин ${dni}`);

      const rMax = calcBir({ dataNachala: dt, dohod1Kop: 500000000n, dohod2Kop: 500000000n, isklDni: s.god === 2026 ? 1 : 0, dniOtpuska: dni });
      assert.equal(rMax.oshibka, null);
      assert.equal(rMax.summaKop, maxExp, `${s.god} макс ${dni}`);
    }
  }
});

test('500 случайных случаев сверяются вторым способом', () => {
  let seed = 123456789;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };
  for (let i = 0; i < 500; i++) {
    const year = rnd() % 2 === 0 ? 2026 : 2027;
    const m = String(1 + (rnd() % 12)).padStart(2, '0');
    const d = String(1 + (rnd() % 28)).padStart(2, '0');
    const d1 = BigInt(rnd() % 400000000);
    const d2 = BigInt(rnd() % 400000000);
    const iskl = rnd() % 400;
    const dni = [140, 156, 194][rnd() % 3];
    const stazhM6 = rnd() % 10 === 0;
    const rkTys = [1000n, 1150n, 1200n, 1400n, 1500n][rnd() % 5];

    const r = calcBir({
      dataNachala: `${year}-${m}-${d}`,
      dohod1Kop: d1,
      dohod2Kop: d2,
      isklDni: iskl,
      dniOtpuska: dni,
      stazhMenshe6: stazhM6,
      rkTys,
    });
    assert.equal(r.oshibka, null);
    assert.equal(r.summaKop, secondBir(year, d1, d2, iskl, dni, stazhM6, rkTys), `case ${i}`);
  }
});

test('Високосный год: 730 vs 731 день', () => {
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2025), false);
  assert.equal(visokosnyy(2026), false);
  assert.equal(dneyVGodu(2024) + dneyVGodu(2025), 731);
  assert.equal(dneyVGodu(2025) + dneyVGodu(2026), 730);

  const r2026 = calcBir({ dataNachala: '2026-05-01', dohod1Kop: 100000000n, dohod2Kop: 100000000n });
  assert.equal(r2026.vsegoDney, 731);
  const r2027 = calcBir({ dataNachala: '2027-05-01', dohod1Kop: 100000000n, dohod2Kop: 100000000n });
  assert.equal(r2027.vsegoDney, 730);
});

test('15 вручную решённых примеров', () => {
  const cases = [
    // 1. Пример со страницы (Лена, 2027, 140 дн., 15 дн. больничных)
    { dataNachala: '2027-01-15', dohod1Kop: 120000000n, dohod2Kop: 135000000n, isklDni: 15, dniOtpuska: 140, exp: 49930020n },
    // 2. 2026, нулевой доход, 140 дн. -> минимум
    { dataNachala: '2026-01-10', dohod1Kop: 0n, dohod2Kop: 0n, isklDni: 0, dniOtpuska: 140, exp: 12470220n },
    // 3. 2026, стаж < 6 мес., высокий доход -> МРОТ
    { dataNachala: '2026-06-01', dohod1Kop: 200000000n, dohod2Kop: 200000000n, isklDni: 0, dniOtpuska: 140, stazhMenshe6: true, exp: 12470220n },
    // 4. 2026, максимум 140 дн.
    { dataNachala: '2026-09-01', dohod1Kop: 300000000n, dohod2Kop: 300000000n, isklDni: 1, dniOtpuska: 140, exp: 95583600n },
    // 5. 2026, максимум 156 дн.
    { dataNachala: '2026-09-01', dohod1Kop: 300000000n, dohod2Kop: 300000000n, isklDni: 1, dniOtpuska: 156, exp: 106507440n },
    // 6. 2026, максимум 194 дн.
    { dataNachala: '2026-09-01', dohod1Kop: 300000000n, dohod2Kop: 300000000n, isklDni: 1, dniOtpuska: 194, exp: 132451560n },
    // 7. 2027, максимум 140 дн.
    { dataNachala: '2027-02-01', dohod1Kop: 400000000n, dohod2Kop: 400000000n, isklDni: 0, dniOtpuska: 140, exp: 110043780n },
    // 8. 2027, минимум 156 дн.
    { dataNachala: '2027-02-01', dohod1Kop: 10000000n, dohod2Kop: 10000000n, isklDni: 0, dniOtpuska: 156, exp: 14840124n },
    // 9. 2027, минимум 194 дн.
    { dataNachala: '2027-02-01', dohod1Kop: 0n, dohod2Kop: 0n, isklDni: 0, dniOtpuska: 194, exp: 18455026n },
    // 10. 2027, ровный СДЗ 1000 руб./день
    { dataNachala: '2027-03-01', dohod1Kop: 36500000n, dohod2Kop: 36500000n, isklDni: 0, dniOtpuska: 140, exp: 14000000n },
    // 11. 2027, ровный СДЗ 2000 руб./день, 156 дн.
    { dataNachala: '2027-04-01', dohod1Kop: 73000000n, dohod2Kop: 73000000n, isklDni: 0, dniOtpuska: 156, exp: 31200000n },
    // 12. 2027, ровный СДЗ 3000 руб./день, 194 дн.
    { dataNachala: '2027-05-01', dohod1Kop: 109500000n, dohod2Kop: 109500000n, isklDni: 0, dniOtpuska: 194, exp: 58200000n },
    // 13. 2026, 731 день, ровный СДЗ 2000 руб.
    { dataNachala: '2026-04-01', dohod1Kop: 73100000n, dohod2Kop: 73100000n, isklDni: 0, dniOtpuska: 140, exp: 28000000n },
    // 14. 2027, 130 исключаемых дней -> 600 дней, доход 1 200 000 -> СДЗ 2000
    { dataNachala: '2027-07-01', dohod1Kop: 60000000n, dohod2Kop: 60000000n, isklDni: 130, dniOtpuska: 140, exp: 28000000n },
    // 15. 2027, ограничение по 2025 г. (2 759 000) + 2026 г. (1 000 000)
    { dataNachala: '2027-08-01', dohod1Kop: 350000000n, dohod2Kop: 100000000n, isklDni: 0, dniOtpuska: 140, exp: delOkrugl(375900000n, 730n) * 140n },
  ];
  for (const [i, c] of cases.entries()) {
    const r = calcBir(c);
    assert.equal(r.oshibka, null, `manual ${i + 1} error`);
    assert.equal(r.summaKop, c.exp, `manual ${i + 1} sum`);
  }
});

test('Замена лет, пособие до 1,5 лет и даты отпуска', () => {
  const z = calcZamena({
    dataNachala: '2027-02-01',
    dohodStd1Kop: 50000000n,
    dohodStd2Kop: 40000000n,
    isklStd: 200,
    altGod1: 2023,
    altGod2: 2024,
    dohodAlt1Kop: 150000000n,
    dohodAlt2Kop: 180000000n,
    isklAlt: 0,
    dniOtpuska: 140,
  });
  assert.equal(z.oshibka, null);
  assert.equal(z.vygodno, true);
  assert.ok(z.raznicaKop > 0n);

  const u26Max = calcUhod({ god: 2026, dohod1Kop: 500000000n, dohod2Kop: 500000000n, isklDni: 1 });
  assert.equal(u26Max.itogMesKop, 8302118n);

  const u27Max = calcUhod({ god: 2027, dohod1Kop: 500000000n, dohod2Kop: 500000000n });
  assert.equal(u27Max.itogMesKop, 9558088n);

  const u27Min = calcUhod({ god: 2027, dohod1Kop: 0n, dohod2Kop: 0n });
  assert.equal(u27Min.itogMesKop, 1157400n);

  const dt = calcDaty({ pdr: '2027-04-20', dniOtpuska: 140 });
  assert.equal(dt.oshibka, null);
  assert.equal(formatDaty(dt.nachalo), '09.02.2027');
  assert.equal(formatDaty(dt.konets), '28.06.2027');
  assert.equal(formatDaty(dt.krayniySrok), '28.12.2027');
});

test('Парсеры ввода и обработка ошибок', () => {
  assert.equal(razborDeneg('1 250 500,50 руб.'), 125050050n);
  assert.equal(razborDeneg(''), null);
  assert.equal(razborDeneg('abc'), null);
  assert.equal(razborDney('15'), 15);
  assert.equal(razborDney('-5'), null);
  assert.equal(razborKoef('1,2'), 1200n);
  assert.equal(razborKoef('5'), null);
  assert.equal(razborDaty('31.12.2026') !== null, true);
  assert.equal(razborDaty('32.12.2026'), null);
  assert.equal(sklon(1, 'день', 'дня', 'дней'), 'день');
  assert.equal(sklon(3, 'день', 'дня', 'дней'), 'дня');
  assert.equal(sklon(5, 'день', 'дня', 'дней'), 'дней');
  assert.equal(formatRub(12470220n).includes('..'), false);
  assert.equal(calcBir({ dataNachala: 'bad' }).oshibka !== null, true);
  assert.equal(calcBir({ dataNachala: '2027-01-15', dohod1Kop: -1n }).oshibka !== null, true);
  assert.equal(calcBir({ dataNachala: '2027-01-15', isklDni: 730 }).oshibka !== null, true);
});

test('Качество текстов и отсутствие длинного тире', () => {
  assert.equal(VOPROSY.length, 8);
  assert.equal(new Set(VOPROSY.map(([q]) => q)).size, 8);
  assert.equal(IMENA.includes('Лена'), true);
  for (const [q, a] of VOPROSY) {
    assert.ok(!q.includes('\u2014') && !a.includes('\u2014'), 'Найдено длинное тире в вопросах');
    assert.ok(q.length > 10 && a.length > 15);
  }
  for (const o of OSHIBKI) {
    assert.ok(!o.includes('\u2014'), 'Найдено длинное тире в ошибках');
  }
});
