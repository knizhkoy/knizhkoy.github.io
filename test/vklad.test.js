import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonths,
  calcNakopit,
  calcNalog,
  calcSravnenie,
  calcVklad,
  daysInYear,
  diffDays,
  divRound,
  isLeapYear,
  parseDate,
  parseMoney,
  parseRate,
  pravilo72,
} from '../site/js/engine/vklad.js';

// Независимая проверка: формула простых процентов I = P * r * d / (100 * Y)
test('Простые проценты за полный обычный год (365 дней)', () => {
  const r = calcVklad({
    summa: '100000',
    srok: '365',
    ed: 'dni',
    stavka: '10',
    nachislenie: 'konec',
    kap: false,
    dataStart: '2025-01-01',
  });
  assert.equal(r.error, undefined);
  assert.equal(r.dney, 365);
  assert.equal(r.nachisleno, 1000000n); // ровно 10 000,00 ₽
  assert.equal(r.vKonce, 10000000n);
  assert.equal(r.vyplaceno, 1000000n);
  assert.ok(Math.abs(r.effStavka - 10) < 0.01);
});

test('Високосный год (2024, 366 дней) и невысокосный (2025, 365 дней)', () => {
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2025), false);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);
  assert.equal(daysInYear(2024), 366);

  const r = calcVklad({
    summa: '100000',
    srok: '366',
    ed: 'dni',
    stavka: '12',
    nachislenie: 'konec',
    kap: false,
    dataStart: '2023-12-31',
  });
  // Все 366 дней с 01.01.2024 по 31.12.2024 лежат в 2024 году (високосном)
  assert.equal(r.dney, 366);
  assert.equal(r.nachisleno, 1200000n); // ровно 12 000,00 ₽
});

test('Ставка 0% даёт нулевой доход', () => {
  const r = calcVklad({
    summa: '50000',
    srok: '12',
    ed: 'mes',
    stavka: '0',
    nachislenie: 'mes',
    kap: true,
    popolnenie: '5000',
    dataStart: '2026-01-01',
  });
  assert.equal(r.nachisleno, 0n);
  assert.equal(r.vneseno, 5000000n + 11n * 500000n);
  assert.equal(r.vKonce, r.vneseno);
  assert.equal(r.effStavka, 0);
});

test('Капитализация даёт больше дохода, чем выплата на отдельный счёт', () => {
  const base = { summa: '200000', srok: '12', ed: 'mes', stavka: '16', dataStart: '2026-01-01' };
  const sKap = calcVklad({ ...base, nachislenie: 'mes', kap: true });
  const bezKap = calcVklad({ ...base, nachislenie: 'mes', kap: false });
  assert.ok(sKap.nachisleno > bezKap.nachisleno);
  assert.equal(sKap.vyplaceno, 0n);
  assert.equal(bezKap.vKonce, 20000000n);
  assert.ok(sKap.effStavka > bezKap.effStavka);
});

test('Срок между двумя датами и пополнение с конца месяца', () => {
  const r = calcVklad({
    summa: '100000',
    ed: 'daty',
    dataStart: '2026-01-31',
    dataEnd: '2026-03-31',
    stavka: '12',
    nachislenie: 'mes',
    kap: true,
    popolnenie: '10000',
  });
  assert.equal(r.dney, 59); // фев 28 + мар 31
  assert.equal(r.vneseno, 11000000n); // одно пополнение 28.02.2026
  assert.equal(r.table.length, 2);
});

test('Второй помощник «Накопить к дате» достигает цели', () => {
  const r = calcNakopit({ cel: '300000', srok: '12', ed: 'mes', stavka: '12', kap: true });
  assert.equal(r.error, undefined);
  assert.ok(r.vKonce >= 30000000n);
  assert.ok(r.vMesyac > 0n && r.vMesyac < 2500000n);

  const r0 = calcNakopit({ cel: '120000', srok: '12', ed: 'mes', stavka: '0', kap: false });
  assert.equal(r0.vMesyac, 1000000n); // ровно 10 000 ₽/мес
});

test('Третий помощник: простые и сложные проценты по годам', () => {
  const r = calcSravnenie({ summa: '100000', gody: '3', stavka: '10' });
  assert.equal(r.rows.length, 3);
  assert.equal(r.rows[0].prostoy, 11000000n);
  assert.equal(r.rows[2].prostoy, 13000000n);
  assert.ok(r.rows[2].slozhnyy > r.rows[2].prostoy);
  // (1 + 0.1/12)^36 ≈ 1.34818
  const approx = 100000 * Math.pow(1 + 0.1 / 12, 36);
  assert.ok(Math.abs(Number(r.rows[2].slozhnyy) / 100 - approx) < 0.5);
});

test('Четвёртый помощник: налог с процентов (13 % и 15 %)', () => {
  // 2025 год: ключ 21 % → лимит 210 000 ₽; доход 380 000 ₽ → база 170 000 ₽ → 22 100 ₽
  const r1 = calcNalog({ dohod: '380000', klyuch: '21' });
  assert.equal(r1.neobl, 21000000n);
  assert.equal(r1.baza, 17000000n);
  assert.equal(r1.nalog, 2210000n);

  // Доход меньше лимита → налог 0
  const r2 = calcNalog({ dohod: '150000', klyuch: '21' });
  assert.equal(r2.nalog, 0n);

  // Превышение 2,4 млн ₽ налоговой базы → часть по 15 %
  const r3 = calcNalog({ dohod: '3000000', klyuch: '14' });
  assert.equal(r3.neobl, 14000000n); // 140 000 ₽
  assert.equal(r3.baza, 286000000n); // 2 860 000 ₽
  assert.equal(r3.d13, 240000000n);
  assert.equal(r3.d15, 46000000n);
  assert.equal(r3.nalog, 31200000n + 6900000n); // 381 000 ₽
});

test('Правило 72 и проверка некорректного ввода', () => {
  assert.equal(pravilo72('12'), 6);
  assert.equal(pravilo72('0'), null);
  assert.ok(parseMoney('-100').ok === false);
  assert.ok(parseMoney('').ok === false);
  assert.ok(parseMoney('abc').ok === false);
  assert.ok(parseRate('15,5').ok === true);
  assert.ok(parseRate('15/2').ok === true);
  assert.ok(parseRate('-5').ok === false);
  assert.equal(calcVklad({ summa: 'abc' }).error !== undefined, true);
  assert.equal(divRound(5n, 2n), 3n);
  assert.equal(divRound(4n, 2n), 2n);
});

test('300 случайных вкладов: сверка с независимым помесячным/ежедневным расчётом', () => {
  // Детерминированный генератор (LCG), чтобы тест всегда воспроизводился
  let seed = 42197;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const nachOpts = ['konec', 'mes', 'kvartal', 'den'];

  for (let i = 0; i < 300; i++) {
    const summaRub = Math.floor(1000 + rnd() * 5000000);
    const rateBps = Math.floor(rnd() * 3500); // 0.00% .. 34.99%
    const rateStr = `${Math.floor(rateBps / 100)},${String(rateBps % 100).padStart(2, '0')}`;
    const months = Math.floor(1 + rnd() * 36);
    const nach = nachOpts[Math.floor(rnd() * nachOpts.length)];
    const kap = rnd() > 0.5;
    const popRub = rnd() > 0.5 ? Math.floor(rnd() * 100000) : 0;
    const startYear = 2023 + Math.floor(rnd() * 5);
    const startMonth = 1 + Math.floor(rnd() * 12);
    const startDay = 1 + Math.floor(rnd() * 28);
    const dataStart = `${startYear}-${String(startMonth).padStart(2, '0')}-${String(startDay).padStart(2, '0')}`;

    const res = calcVklad({
      summa: String(summaRub),
      srok: String(months),
      ed: 'mes',
      stavka: rateStr,
      nachislenie: nach,
      kap,
      popolnenie: String(popRub),
      dataStart,
    });
    assert.equal(res.error, undefined, `case ${i}: ${res.error}`);

    // Независимая проверка в числах с плавающей точкой (помесячная/ежедневная модель)
    const start = parseDate(dataStart);
    const end = addMonths(start, months);
    const totalDays = diffDays(start, end);
    const rate = rateBps / 10000;
    let bal = summaRub;
    let acc = 0;
    let totInt = 0;
    let cur = start;
    const pays = new Set();
    const pops = new Set();
    if (nach === 'mes') for (let m = 1; m < months; m++) pays.add(diffDays(start, addMonths(start, m)));
    if (nach === 'kvartal') for (let m = 3; m < months; m += 3) pays.add(diffDays(start, addMonths(start, m)));
    pays.add(totalDays);
    if (popRub > 0) for (let m = 1; m < months; m++) pops.add(diffDays(start, addMonths(start, m)));

    for (let d = 1; d <= totalDays; d++) {
      cur = addDays(cur, 1);
      acc += bal * rate / daysInYear(cur.y);
      if (nach === 'den' || pays.has(d)) {
        totInt += acc;
        if (kap) bal += acc;
        acc = 0;
      }
      if (pops.has(d)) bal += popRub;
    }

    const gotInt = Number(res.nachisleno) / 100;
    const tol = Math.max(1.5, totInt * 0.0005); // допуск на округление копеек за много периодов
    assert.ok(
      Math.abs(gotInt - totInt) <= tol,
      `case ${i}: got=${gotInt}, expected=${totInt.toFixed(2)}, diff=${(gotInt - totInt).toFixed(2)}`,
    );
    if (rateBps === 0) assert.equal(res.nachisleno, 0n);
    assert.equal(res.vKonce + res.vyplaceno, res.vneseno + res.nachisleno);
  }
});
