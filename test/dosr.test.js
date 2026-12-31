import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dayNum,
  parseDate,
  fmtDate,
  addMonths,
  isLeap,
  daysInYear,
  toKop,
  toRate,
  fmtKop,
  fmtRub,
  plural,
  accrueInterest,
  calcAnnuityPayment,
  rasschitatGrafik,
  sravnitSDosrochnymi,
  sravnitSrokIliPlat,
  skolkoDoplachivat,
  pogasitIliVklad,
} from '../site/js/engine/dosr.js';

// Независимый эталонный расчёт процентов по дням (через Number)
function refInterest(ostatokRub, ratePct, y1, m1, d1, y2, m2, d2) {
  let sum = 0;
  let t = Date.UTC(y1, m1 - 1, d1);
  const end = Date.UTC(y2, m2 - 1, d2);
  while (t < end) {
    t += 86400000;
    const dt = new Date(t);
    const y = dt.getUTCFullYear();
    const diy = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
    sum += (ostatokRub * (ratePct / 100)) / diy;
  }
  return Math.round(sum * 100);
}

test('даты, високосные годы и разбор ввода', () => {
  assert.equal(isLeap(2024), true);
  assert.equal(isLeap(2026), false);
  assert.equal(isLeap(2028), true);
  assert.equal(daysInYear(2024), 366n);
  assert.equal(daysInYear(2026), 365n);
  assert.equal(fmtDate(parseDate('31.12.2026')), '31.12.2026');
  assert.equal(parseDate('31.02.2026'), null);
  assert.equal(toKop('1 234,56'), 123456n);
  assert.equal(toKop('-100'), null);
  assert.deepEqual(toRate('18,5'), [37n, 200n]);
  assert.equal(fmtKop(123456789n), '1\u00a0234\u00a0567,89');
  assert.equal(fmtRub(500000n), '5\u00a0000\u00a0руб.');
  assert.equal(plural(1, 'месяц', 'месяца', 'месяцев'), 'месяц');
  assert.equal(plural(3, 'месяц', 'месяца', 'месяцев'), 'месяца');
  assert.equal(plural(11, 'месяц', 'месяца', 'месяцев'), 'месяцев');
  assert.equal(plural(24, 'месяц', 'месяца', 'месяцев'), 'месяца');
});

test('12 ручных проверок процентов, сроков и досрочного погашения', () => {
  // 1. 400 000 руб. под 18% за 30 дней не високосного года (2026)
  const p1 = accrueInterest(40000000n, toRate('18'), dayNum(2026, 3, 1), dayNum(2026, 3, 31));
  assert.equal(Number(p1), refInterest(400000, 18, 2026, 3, 1, 2026, 3, 31));
  assert.equal(p1, 591781n);

  // 2. 100 000 руб. под 20% за 30 дней високосного года (2024)
  const p2 = accrueInterest(10000000n, toRate('20'), dayNum(2024, 2, 1), dayNum(2024, 3, 2));
  assert.equal(Number(p2), refInterest(100000, 20, 2024, 2, 1, 2024, 3, 2));

  // 3. Переход через Новый год: 2024 (високосный) -> 2025 (обычный)
  const p3 = accrueInterest(50000000n, toRate('15'), dayNum(2024, 12, 15), dayNum(2025, 1, 15));
  assert.ok(Math.abs(Number(p3) - refInterest(500000, 15, 2024, 12, 15, 2025, 1, 15)) <= 1);

  // 4. Нулевая ставка (рассрочка): тело делится ровно, проценты 0
  const g4 = rasschitatGrafik({
    ostatok: 12000000n,
    rate: toRate('0'),
    firstDate: dayNum(2027, 1, 15),
    srokMes: 12,
    vid: 'ann',
  });
  assert.equal(g4.oshibka, null);
  assert.equal(g4.totalProc, 0n);
  assert.equal(g4.totalTelo, 12000000n);
  assert.equal(g4.zakrytoVNol, true);

  // 5. Аннуитетный кредит без досрочных: 1 000 000 под 18% на 12 мес.
  const g5 = rasschitatGrafik({
    ostatok: 100000000n,
    rate: toRate('18'),
    firstDate: dayNum(2027, 1, 15),
    srokMes: 12,
    vid: 'ann',
  });
  assert.equal(g5.zakrytoVNol, true);
  assert.equal(g5.mesyacev, 12);
  assert.equal(g5.rows.at(-1).ostatok, 0n);
  assert.equal(g5.totalTelo, 100000000n);

  // 6. Убывающий кредит (diff) без досрочных: 1 200 000 под 12% на 12 мес.
  const g6 = rasschitatGrafik({
    ostatok: 120000000n,
    rate: toRate('12'),
    firstDate: dayNum(2027, 1, 10),
    srokMes: 12,
    vid: 'diff',
  });
  assert.equal(g6.zakrytoVNol, true);
  assert.equal(g6.mesyacev, 12);
  assert.equal(g6.totalTelo, 120000000n);
  assert.ok(g6.rows[0].platezh > g6.rows.at(-2).platezh);

  // 7. Досрочный платёж уменьшает проценты по сравнению с базовым графиком
  const s7 = sravnitSDosrochnymi({
    ostatok: 100000000n,
    rate: toRate('18'),
    firstDate: dayNum(2027, 1, 15),
    srokMes: 60,
    vid: 'ann',
    ezhem: { summa: 500000n, rezh: 'srok', startDate: dayNum(2027, 1, 15) },
  });
  assert.equal(s7.oshibka, null);
  assert.ok(s7.ekonomiya > 0n);
  assert.ok(s7.mesRanee > 0);
  assert.equal(s7.s.zakrytoVNol, true);

  // 8. Досрочное на уменьшение срока выгоднее, чем на уменьшение платежа (без довложений)
  const s8 = sravnitSrokIliPlat({
    ostatok: 200000000n,
    rate: toRate('16'),
    firstDate: dayNum(2027, 2, 1),
    srokMes: 120,
    vid: 'ann',
  }, 30000000n);
  assert.equal(s8.oshibka, null);
  assert.ok(s8.ekSrok > s8.ekPlat);
  assert.equal(s8.srok.zakrytoVNol, true);
  assert.equal(s8.plat.zakrytoVNol, true);
  assert.equal(s8.tret.zakrytoVNol, true);
  // Третий путь (разницу снова вносить досрочно) близок к уменьшению срока
  const diffSrokTret = s8.ekSrok > s8.ekTret ? s8.ekSrok - s8.ekTret : s8.ekTret - s8.ekSrok;
  assert.ok(diffSrokTret < 500000n, `разница ${diffSrokTret} должна быть небольшой`);

  // 9. Досрочное погашение больше остатка гасит ровно в ноль
  const g9 = rasschitatGrafik({
    ostatok: 10000000n,
    rate: toRate('18'),
    firstDate: dayNum(2027, 1, 20),
    srokMes: 24,
    vid: 'ann',
    razovye: [{ date: dayNum(2027, 1, 10), summa: 99999999n, rezh: 'srok' }],
  });
  assert.equal(g9.zakrytoVNol, true);
  assert.equal(g9.totalTelo, 10000000n);

  // 10. Убывающие платежи с досрочным в уменьшение срока
  const s10 = sravnitSDosrochnymi({
    ostatok: 60000000n,
    rate: toRate('15'),
    firstDate: dayNum(2027, 3, 1),
    srokMes: 30,
    vid: 'diff',
    razovye: [{ date: dayNum(2027, 3, 1), summa: 8000000n, rezh: 'srok' }],
  });
  assert.equal(s10.oshibka, null);
  assert.equal(s10.s.zakrytoVNol, true);
  assert.ok(s10.ekonomiya > 0n);
  assert.ok(s10.mesRanee >= 3);

  // 11. Подбор доплаты к дате
  const d11 = skolkoDoplachivat({
    ostatok: 50000000n,
    rate: toRate('18'),
    firstDate: dayNum(2027, 1, 15),
    srokMes: 60,
    vid: 'ann',
  }, addMonths(dayNum(2027, 1, 15), 24));
  assert.equal(d11.oshibka, null);
  assert.ok(d11.doplata > 0n);
  assert.ok(d11.nov.endDate <= addMonths(dayNum(2027, 1, 15), 24));
  assert.equal(d11.nov.zakrytoVNol, true);

  // 12. Погасить или вклад: 16% кредит vs 18% вклад с налогом 13% => 15,66% < 16% => кредит
  const v12 = pogasitIliVklad(10000000n, toRate('16'), toRate('18'), toRate('13'));
  assert.equal(v12.oshibka, null);
  assert.equal(v12.chtoVygodnee, 'kredit');
  assert.ok(Math.abs(v12.chistVkladPct - 15.66) < 0.01);
});

test('не меньше 500 случайных случаев: остаток всегда закрывается в ноль', () => {
  let seed = 20261231;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const rndInt = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  for (let i = 0; i < 520; i++) {
    const ostRub = rndInt(50000, 8000000);
    const rateNum = rnd() < 0.05 ? 0 : rndInt(50, 290) / 10;
    const srok = rndInt(6, 240);
    const vid = rnd() < 0.7 ? 'ann' : 'diff';
    const firstDate = dayNum(rndInt(2024, 2027), rndInt(1, 12), rndInt(1, 28));
    const rezh = rnd() < 0.5 ? 'srok' : 'plat';
    const ezhemSum = rnd() < 0.6 ? BigInt(rndInt(1000, 50000) * 100) : 0n;
    const razCount = rnd() < 0.5 ? rndInt(1, 4) : 0;
    const razovye = [];
    for (let j = 0; j < razCount; j++) {
      razovye.push({
        date: addMonths(firstDate, rndInt(0, Math.min(24, srok - 1))) - rndInt(0, 10),
        summa: BigInt(rndInt(5000, 300000) * 100),
        rezh: rnd() < 0.5 ? 'srok' : 'plat',
      });
    }
    const res = sravnitSDosrochnymi({
      ostatok: BigInt(ostRub) * 100n,
      rate: toRate(String(rateNum).replace('.', ',')),
      firstDate,
      srokMes: srok,
      vid,
      razovye,
      ezhem: ezhemSum > 0n ? { summa: ezhemSum, rezh, startDate: firstDate } : null,
      maxMes: 600,
    });
    assert.equal(res.oshibka, null, `случай ${i}: ${res.oshibka}`);
    assert.equal(res.bez.zakrytoVNol, true, `случай ${i}: без досрочных не закрылся в ноль`);
    assert.equal(res.s.zakrytoVNol, true, `случай ${i}: с досрочными не закрылся в ноль`);
    assert.equal(res.bez.totalTelo, BigInt(ostRub) * 100n, `случай ${i}: тело без досрочных`);
    assert.equal(res.s.totalTelo, BigInt(ostRub) * 100n, `случай ${i}: тело с досрочными`);
    assert.ok(res.ekonomiya >= 0n || rezimSluchaynyyOk(res), `случай ${i}: экономия ${res.ekonomiya}`);
  }
});

function rezimSluchaynyyOk(res) {
  // При изменении даты досрочного платежа допустимо расхождение в пределах нескольких копеек округления
  return res.s.totalProc - res.bez.totalProc <= 500n;
}

test('граничные случаи: пустой ввод, платёж меньше процентов', () => {
  const err1 = rasschitatGrafik({
    ostatok: 10000000n,
    rate: toRate('24'),
    firstDate: dayNum(2027, 1, 15),
    platKop: 100000n,
    vid: 'ann',
  });
  assert.ok(err1.oshibka);
  const err2 = rasschitatGrafik({
    ostatok: 0n,
    rate: toRate('18'),
    firstDate: dayNum(2027, 1, 15),
    srokMes: 12,
    vid: 'ann',
  });
  assert.ok(err2.oshibka);
  const pmt = calcAnnuityPayment(10000000n, toRate('18'), 12);
  assert.ok(pmt > 900000n && pmt < 950000n);
});
