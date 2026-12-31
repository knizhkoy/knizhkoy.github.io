import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dneyMezhdu,
  dneyVMesyace,
  formatDaty,
  formatSroka,
  isoDaty,
  MAKS_STROK,
  norma,
  poschitatStazh,
  primerPeriody,
  razborDaty,
  raznica,
  slozhit,
  svodkaDlaPdf,
  visokosnyy,
} from '../site/js/engine/stazh.js';

// Второй независимый способ: пошаговый подсчёт календарных дней и проверка объединения через множество дат YYYY-MM-DD.
function utcDays(str) {
  const [g, m, d] = str.split('-').map(Number);
  return Math.floor(Date.UTC(g, m - 1, d) / 86400000);
}
function vseDniOtrezkov(pary) {
  const set = new Set();
  for (const [a, b] of pary) {
    const start = utcDays(a);
    const end = utcDays(b);
    for (let t = start; t <= end; t++) set.add(t);
  }
  return set.size;
}

test('високосные годы и дни в месяцах', () => {
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2000), true);
  assert.equal(visokosnyy(2023), false);
  assert.equal(visokosnyy(1900), false);
  assert.equal(dneyVMesyace(2024, 2), 29);
  assert.equal(dneyVMesyace(2023, 2), 28);
  assert.equal(dneyVMesyace(2025, 4), 30);
  assert.equal(dneyVMesyace(2025, 1), 31);
});

test('разбор и форматирование дат', () => {
  assert.deepEqual(razborDaty('2024-02-29'), { g: 2024, m: 2, d: 29 });
  assert.deepEqual(razborDaty('01.09.2020'), { g: 2020, m: 9, d: 1 });
  assert.equal(razborDaty('29.02.2023'), null);
  assert.equal(razborDaty('31.04.2024'), null);
  assert.equal(razborDaty(''), null);
  assert.equal(formatDaty({ g: 2024, m: 2, d: 5 }), '05.02.2024');
  assert.equal(isoDaty({ g: 2024, m: 2, d: 5 }), '2024-02-05');
});

test('25+ расчётов периодов, сверенных по календарным дням', () => {
  const sluchai = [
    // [начало, конец, ожидаемый г, м, д]
    ['2024-03-01', '2024-03-01', 0, 0, 1], // один день
    ['2024-02-29', '2024-02-29', 0, 0, 1], // один день в високосный год
    ['2024-01-01', '2024-01-31', 0, 1, 0], // полный январь
    ['2024-02-01', '2024-02-29', 0, 1, 0], // полный високосный февраль
    ['2023-02-01', '2023-02-28', 0, 1, 0], // полный невисокосный февраль
    ['2024-04-01', '2024-04-30', 0, 1, 0], // полный апрель
    ['2024-01-01', '2024-12-31', 1, 0, 0], // полный високосный год
    ['2023-01-01', '2023-12-31', 1, 0, 0], // полный невисокосный год
    ['2020-01-01', '2024-12-31', 5, 0, 0], // 5 полных лет с 2 високосными
    ['2024-01-15', '2024-02-14', 0, 1, 0], // ровно месяц с середины
    ['2024-01-15', '2024-02-15', 0, 1, 1], // месяц и 1 день
    ['2023-03-10', '2023-04-05', 0, 0, 27], // переход через конец марта (31 день)
    ['2024-02-10', '2024-03-05', 0, 0, 25], // переход через 29 фев 2024
    ['2023-02-10', '2023-03-05', 0, 0, 24], // переход через 28 фев 2023
    ['2024-06-01', '2024-06-15', 0, 0, 15], // полмесяца
    ['2024-06-01', '2024-06-30', 0, 1, 0], // 30 дней июня
    ['2022-05-01', '2023-04-30', 1, 0, 0], // год не с января
    ['2021-10-01', '2022-03-31', 0, 6, 0], // полгода через Новый год
    ['2020-02-29', '2021-02-28', 1, 0, 0], // с 29 февраля на год
    ['2019-09-02', '2022-06-15', 2, 9, 14], // первый период из примера
    ['2022-07-01', '2025-11-20', 3, 4, 20], // второй период из примера
    ['2024-01-01', '2024-01-30', 0, 1, 0], // ровно 30 дней -> 1 месяц
    ['2024-01-01', '2024-01-10', 0, 0, 10], // 10 дней
    ['2023-12-20', '2024-01-09', 0, 0, 21], // через границу года
    ['2018-04-12', '2018-04-12', 0, 0, 1], // один день в апреле
    ['2024-07-01', '2024-09-30', 0, 3, 0], // квартал
    ['2024-01-31', '2024-02-29', 0, 1, 0], // 30 календарных дней с 31 янв -> 1 мес
    ['2023-01-31', '2023-02-28', 0, 0, 29], // 29 календарных дней с 31 янв невисокосного
  ];
  assert.ok(sluchai.length >= 25);
  for (const [a, b, og, om, od] of sluchai) {
    const r = raznica(a, b);
    assert.equal(r.oshibka, undefined, `Ошибка на ${a}..${b}`);
    assert.deepEqual([r.g, r.m, r.d], [og, om, od], `Период ${a}..${b}`);
    const dOzhid = utcDays(b) - utcDays(a) + 1;
    assert.equal(r.vDnyah, dOzhid, `Дни для ${a}..${b}`);
    assert.equal(dneyMezhdu(razborDaty(a), razborDaty(b)), dOzhid);
  }
});

test('перевод 30 дней в месяц и 12 месяцев в год', () => {
  assert.deepEqual(norma(0, 0, 30), { g: 0, m: 1, d: 0 });
  assert.deepEqual(norma(0, 0, 35), { g: 0, m: 1, d: 5 });
  assert.deepEqual(norma(0, 12, 0), { g: 1, m: 0, d: 0 });
  assert.deepEqual(norma(1, 25, 62), { g: 3, m: 3, d: 2 });
  const sum = slozhit([{ g: 2, m: 9, d: 14 }, { g: 3, m: 4, d: 20 }]);
  assert.deepEqual(sum, { g: 6, m: 2, d: 4 });
});

test('пересечения считаются один раз (независимая сверка по дням)', () => {
  // Частичное пересечение: 01.01–31.03 и 15.03–30.04 => единый 01.01–30.04
  const r1 = poschitatStazh([
    { nachalo: '2024-01-01', konec: '2024-03-31' },
    { nachalo: '2024-03-15', konec: '2024-04-30' },
  ], '2026-12-30');
  assert.equal(r1.estPeresechenie, true);
  assert.deepEqual(r1.peresecheniya, [[1, 2]]);
  assert.deepEqual(r1.itogo, { g: 0, m: 4, d: 0 });
  assert.equal(r1.itogoDney, vseDniOtrezkov([['2024-01-01', '2024-03-31'], ['2024-03-15', '2024-04-30']]));

  // Вложенный период: 01.01.2023–31.12.2023 и 01.06.2023–30.06.2023
  const r2 = poschitatStazh([
    { nachalo: '2023-01-01', konec: '2023-12-31' },
    { nachalo: '2023-06-01', konec: '2023-06-30' },
  ], '2026-12-30');
  assert.equal(r2.estPeresechenie, true);
  assert.deepEqual(r2.itogo, { g: 1, m: 0, d: 0 });
  assert.equal(r2.itogoDney, 365);

  // Касание ровно в один день: 01.01–10.01 и 10.01–20.01 => 20 дней, не 21
  const r3 = poschitatStazh([
    { nachalo: '2024-01-01', konec: '2024-01-10' },
    { nachalo: '2024-01-10', konec: '2024-01-20' },
  ], '2026-12-30');
  assert.equal(r3.estPeresechenie, true);
  assert.equal(r3.itogoDney, 20);
  assert.deepEqual(r3.itogo, { g: 0, m: 0, d: 20 });

  // Смежные без пересечения: 01.01–31.01 и 01.02–29.02 => без предупреждения
  const r4 = poschitatStazh([
    { nachalo: '2024-01-01', konec: '2024-01-31' },
    { nachalo: '2024-02-01', konec: '2024-02-29' },
  ], '2026-12-30');
  assert.equal(r4.estPeresechenie, false);
  assert.deepEqual(r4.itogo, { g: 0, m: 2, d: 0 });
  assert.equal(r4.itogoDney, 60);
});

test('галочка «работаю сейчас» и ошибки ввода', () => {
  const r = poschitatStazh([
    { nachalo: '2026-01-01', konec: '', seychas: true },
    { nachalo: '2025-05-10', konec: '2025-05-01', seychas: false },
    { nachalo: '', konec: '2024-01-01', seychas: false },
    { nachalo: '2024-01-01', konec: '', seychas: false },
    { nachalo: '2027-01-01', konec: '', seychas: true },
  ], '2026-12-30');
  assert.equal(r.stroki[0].ok, true);
  assert.equal(r.stroki[0].k.g, 2026);
  assert.equal(r.stroki[0].k.m, 12);
  assert.equal(r.stroki[0].k.d, 30);
  assert.match(r.stroki[1].oshibka, /позже/);
  assert.match(r.stroki[2].oshibka, /приёма/);
  assert.match(r.stroki[3].oshibka, /увольнения/);
  assert.match(r.stroki[4].oshibka, /сегодняшней/);
  assert.equal(r.estOshibki, true);
});

test('ограничение до 30 строк, пример и таблица PDF', () => {
  const mnogo = Array.from({ length: 35 }, () => ({ nachalo: '2024-01-01', konec: '2024-01-01' }));
  const r = poschitatStazh(mnogo, '2026-12-30');
  assert.equal(r.stroki.length, MAKS_STROK);

  const pr = poschitatStazh(primerPeriody(), '2026-12-30');
  assert.deepEqual(pr.itogo, { g: 6, m: 2, d: 4 });
  assert.equal(formatSroka(pr.itogo), '6\u00a0лет 2\u00a0месяца 4\u00a0дня');
  assert.equal(formatSroka({ g: 0, m: 0, d: 0 }), '0\u00a0дней');

  const pdfRows = svodkaDlaPdf(pr);
  assert.equal(pdfRows.length, 3);
  assert.equal(pdfRows[0][0], '№');
});
