import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dneyMezhdu,
  dneyVGodu,
  okrugDiv,
  raschetPeney,
  raschetPoDnyam,
  razborDaty,
  stavkaNaDatu,
  tablicaStavok,
  visokosnyy,
} from '../site/js/engine/peni.js';

// 15 вручную решённых примеров + проверки високосных лет и смены ставки посередине.
test('ручные примеры: 15 проверок по всем видам долга', () => {
  // 1. ЖКХ: первые 30 дней – 0
  let r = raschetPeney({ vid: 'zhkh', summa: '10000', s: '01.03.2026', po: '30.03.2026' });
  assert.equal(r.ok, true);
  assert.equal(r.dneyVsego, 30);
  assert.equal(r.itogKop, 0n);

  // 2. ЖКХ: 31 день (1 день по 1/300 от 9,5% по пост. № 329): 10000 * 9,5% / 300 = 3,1666... -> 3,17 ₽ = 317 коп
  r = raschetPeney({ vid: 'zhkh', summa: '10000', s: '01.03.2026', po: '31.03.2026', zhkhLimit: true });
  assert.equal(r.dneyVsego, 31);
  assert.equal(r.itogKop, 317n);

  // 3. ЖКХ: контрольный пример из открытой проверки (100 000 ₽, срок 31.08.2026 -> просрочка с 01.09.2026 по 10.12.2026 = 101 дн., 30*0 + 60*1/300 + 11*1/130 при 9,5%)
  // 100000 * 0,095 * (60/300 + 11/130) = 9500 * (0,2 + 0,0846153846) = 2703,84615 -> 2703,85 ₽ = 270385 коп
  r = raschetPeney({ vid: 'zhkh', summa: '100000', s: '01.09.2026', po: '10.12.2026', zhkhLimit: true });
  assert.equal(r.dneyVsego, 101);
  assert.equal(r.itogKop, 270385n);

  // 4. ЖКХ без лимита 9,5% (при ставке 14% с 27.07.2026): 30000, 31 день (1 день * 14% / 300 = 14,00 ₽)
  r = raschetPeney({ vid: 'zhkh', summa: '30000', s: '01.08.2026', po: '31.08.2026', zhkhLimit: false });
  assert.equal(r.itogKop, 1400n);
  assert.equal(r.itogTochno, true);

  // 5. Налог (2025-2026): 100 000 ₽, 30 дней при ставке 14% (01.08.2026–30.08.2026): 100000 * 14% * 30 / 300 = 1400,00 ₽
  r = raschetPeney({ vid: 'nalog', summa: '100000', s: '01.08.2026', po: '30.08.2026', nalogPoryadok: '2025_2026' });
  assert.equal(r.itogKop, 140000n);
  assert.equal(r.itogTochno, true);

  // 6. Налог (2025-2026): 100 000 ₽, 91 день при 14% (01.08.2026–30.10.2026): 30*1/300 + 60*1/150 + 1*1/300 = 151/300
  // 100000 * 0,14 * 151 / 300 = 7046,6666... -> 7046,67 ₽ = 704667 коп
  r = raschetPeney({ vid: 'nalog', summa: '100000', s: '01.08.2026', po: '30.10.2026', nalogPoryadok: '2025_2026' });
  assert.equal(r.dneyVsego, 91);
  assert.equal(r.itogKop, 704667n);

  // 7. Налог (обычное правило): 91 день при 14%: 30*1/300 + 61*1/150 = 152/300
  // 100000 * 0,14 * 152 / 300 = 7093,3333... -> 7093,33 ₽ = 709333 коп
  r = raschetPeney({ vid: 'nalog', summa: '100000', s: '01.08.2026', po: '30.10.2026', nalogPoryadok: 'std' });
  assert.equal(r.itogKop, 709333n);

  // 8. Налог (физлицо 1/300): 90 дней при 14%: 100000 * 0,14 * 90 / 300 = 4200,00 ₽
  r = raschetPeney({ vid: 'nalog', summa: '100000', s: '01.08.2026', po: '29.10.2026', nalogPoryadok: '1300' });
  assert.equal(r.itogKop, 420000n);
  assert.equal(r.itogTochno, true);

  // 9. Зарплата (ст. 236 ТК РФ): 15 000 ₽, 10 дней при 15% (23.03.2026–01.04.2026): 15000 * 0,15 * 10 / 150 = 150,00 ₽
  r = raschetPeney({ vid: 'zp', summa: '15000', s: '23.03.2026', po: '01.04.2026' });
  assert.equal(r.itogKop, 15000n);
  assert.equal(r.itogTochno, true);

  // 10. Зарплата со сменой ставки (20.07.2026–03.08.2026): 7 дней по 14,25% (20–26.07) + 8 дней по 14% (27.07–03.08)
  // 150000 * (7 * 0,1425 + 8 * 0,14) / 150 = 1000 * (0,9975 + 1,12) = 2117,50 ₽ = 211750 коп
  r = raschetPeney({ vid: 'zp', summa: '150000', s: '20.07.2026', po: '03.08.2026' });
  assert.equal(r.periodov.length, 2);
  assert.equal(r.itogKop, 211750n);

  // 11. ГК РФ ст. 395, невисокосный 2023 + високосный 2024 (проверенный пример с 395gk.ru):
  // 100 000 ₽ с 05.12.2023 по 29.01.2024:
  // 05–17.12.2023 (13 дн., 15%, /365) + 18–31.12.2023 (14 дн., 16%, /365) + 01–29.01.2024 (29 дн., 16%, /366)
  // Точная сумма: 534,246575 + 613,698630 + 1267,759563 = 2415,704768 -> 2415,70 ₽
  // Сумма округлённых строк: 534,25 + 613,70 + 1267,76 = 2415,71 ₽
  r = raschetPeney({ vid: 'gk395', summa: '100000', s: '05.12.2023', po: '29.01.2024' });
  assert.equal(r.periodov.length, 3);
  assert.equal(r.periodov[0].penyaKop, 53425n);
  assert.equal(r.periodov[1].penyaKop, 61370n);
  assert.equal(r.periodov[2].penyaKop, 126776n);
  assert.equal(r.summaOkrPeriodov, 241571n);
  assert.equal(r.itogKop, 241570n);

  // 12. Договор: 50 000 ₽, 0,1% в день, 20 дней -> 1000,00 ₽
  r = raschetPeney({ vid: 'dogovor', summa: '50000', s: '01.05.2026', po: '20.05.2026', dogovorProcent: '0,1' });
  assert.equal(r.itogKop, 100000n);
  assert.equal(r.predelSrabo, false);

  // 13. Договор с пределом 10%: 50 000 ₽, 1% в день, 20 дней = 10 000 ₽, но предел 10% = 5 000 ₽
  r = raschetPeney({ vid: 'dogovor', summa: '50000', s: '01.05.2026', po: '20.05.2026', dogovorProcent: '1', dogovorPredel: '10' });
  assert.equal(r.itogKop, 500000n);
  assert.equal(r.predelSrabo, true);

  // 14. Частичная оплата: 100 000 ₽, 0,1% в день, 10 дней (01.06–10.06), оплата 40 000 ₽ на 05.06
  // 5 дн. на 100 000 = 500 ₽; 5 дн. на 60 000 = 300 ₽; итого = 800,00 ₽
  r = raschetPeney({
    vid: 'dogovor',
    summa: '100000',
    s: '01.06.2026',
    po: '10.06.2026',
    dogovorProcent: '0,1',
    platezhi: [{ data: '05.06.2026', summa: '40000' }],
  });
  assert.equal(r.itogKop, 80000n);
  assert.equal(r.dolgOstatokKop, 6000000n);

  // 15. Полное досрочное погашение в середине периода
  r = raschetPeney({
    vid: 'dogovor',
    summa: '20000',
    s: '01.06.2026',
    po: '20.06.2026',
    dogovorProcent: '0,5',
    platezhi: [{ data: '04.06.2026', summa: '25000' }],
  });
  assert.equal(r.dneyVsego, 4);
  assert.equal(r.itogKop, 40000n);
  assert.equal(r.dolgOstatokKop, 0n);
});

test('320 случайных случаев: сверка с независимым расчётом день за днём', () => {
  let seed = 421337;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const rInt = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const vidy = ['zhkh', 'nalog', 'zp', 'gk395', 'dogovor'];
  const por = ['2025_2026', 'std', '1300'];
  const startBase = razborDaty('2016-01-01');
  const endMax = razborDaty('2026-12-20');

  for (let i = 0; i < 320; i++) {
    const vid = vidy[i % vidy.length];
    const sDn = rInt(startBase, endMax - 200);
    const len = rInt(1, 200);
    const poDn = sDn + len;
    const summaKop = BigInt(rInt(10000, 50000000));
    const nPlat = rInt(0, 4);
    const platezhi = [];
    for (let k = 0; k < nPlat; k++) {
      platezhi.push({ dn: rInt(sDn, poDn), kop: BigInt(rInt(1000, 5000000)) });
    }
    const params = {
      vid,
      summaKop,
      sDn,
      poDn,
      platezhi,
      zhkhLimit: rnd() > 0.3,
      nalogPoryadok: por[rInt(0, 2)],
      dogovorProcent: ['0,05', '0,1', '0,25', '0,5', '1/3'][rInt(0, 4)],
      dogovorPredel: rnd() > 0.5 ? String(rInt(5, 50)) : '',
    };
    const a = raschetPeney(params);
    const b = raschetPoDnyam(params);
    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.equal(a.dneyVsego, b.dneyVsego);
    assert.equal(a.dolgOstatokKop, b.dolgOstatokKop);
    assert.equal(a.exactNum * b.exactDen, b.exactNum * a.exactDen);
    assert.equal(a.itogKop, b.itogKop);
  }
});

test('високосные годы и границы ставок ЦБ', () => {
  assert.equal(visokosnyy(2020), true);
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2025), false);
  assert.equal(visokosnyy(2026), false);
  assert.equal(dneyVGodu(2024), 366);
  assert.equal(dneyVGodu(2026), 365);

  assert.equal(stavkaNaDatu(razborDaty('2022-02-27')).bp, 950n);
  assert.equal(stavkaNaDatu(razborDaty('2022-02-28')).bp, 2000n);
  assert.equal(stavkaNaDatu(razborDaty('2024-10-28')).bp, 2100n);
  assert.equal(stavkaNaDatu(razborDaty('2026-07-26')).bp, 1425n);
  assert.equal(stavkaNaDatu(razborDaty('2026-07-27')).bp, 1400n);
});

test('пользовательская ставка после даты обновления', () => {
  const dn = razborDaty('2027-01-15');
  assert.equal(stavkaNaDatu(dn, 1300n).bp, 1300n);
  assert.equal(stavkaNaDatu(dn, 1300n).izPolzovatelya, true);
  const r = raschetPeney({ vid: 'zp', summa: '150000', s: '01.01.2027', po: '10.01.2027', novayaStavka: '12' });
  assert.equal(r.posleObnovleniya, true);
  assert.equal(r.itogKop, 120000n);
});

test('помощник 2 (дни просрочки) и помощник 3 (таблица ставок)', () => {
  const d = dneyMezhdu('28.02.2024', '01.03.2024', true);
  assert.equal(d.ok, true);
  assert.equal(d.dney, 3);
  assert.equal(d.visokosnyh, 1);

  const d2 = dneyMezhdu('28.02.2026', '01.03.2026', true);
  assert.equal(d2.dney, 2);
  assert.equal(d2.visokosnyh, 0);

  const tab = tablicaStavok('2026', '15.05.2026');
  assert.equal(tab.rows.length, 5);
  assert.equal(tab.naidena.ok, true);
  assert.equal(tab.naidena.stavka, '14,5%');
});

test('ошибочный ввод: пусто, ноль, минус, обратные даты', () => {
  assert.equal(raschetPeney({ vid: 'zhkh', summa: '', s: '01.03.2026', po: '10.03.2026' }).ok, false);
  assert.equal(raschetPeney({ vid: 'zhkh', summa: '0', s: '01.03.2026', po: '10.03.2026' }).ok, false);
  assert.equal(raschetPeney({ vid: 'zhkh', summa: '-1000', s: '01.03.2026', po: '10.03.2026' }).ok, false);
  assert.equal(raschetPeney({ vid: 'zhkh', summa: '1000', s: '10.03.2026', po: '01.03.2026' }).ok, false);
  assert.equal(okrugDiv(5n, 2n), 3n);
  assert.equal(okrugDiv(4n, 2n), 2n);
});
