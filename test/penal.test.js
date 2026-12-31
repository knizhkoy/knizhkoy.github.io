import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addFrac,
  fmtDateRu,
  fmtRub,
  parseData,
  parseSumma,
  proveritTrebovanie,
  raschetDnevnyy,
  raschetPeney,
  roundHalfUp,
  sdvigSroka,
  sokr,
  stavkaNaDen,
  visokosnyy,
} from '../site/js/engine/penal.js';
import { VOPROSY_BANK } from '../site/js/engine/penal-slova.js';

// Независимая ручная проверка суммы в копейках по формуле: долг_коп * ставка_бп * дни / (10000 * знам)
const manualKop = (rub, pct, days, znam) => {
  const num = BigInt(Math.round(rub * 100)) * BigInt(Math.round(pct * 100)) * BigInt(days);
  const den = 10000n * BigInt(znam);
  return roundHalfUp(num, den);
};

test('25 проверочных расчётов пеней по ст. 75 НК РФ', () => {
  // 1. Оплата в день срока = 0 руб.
  let r = raschetPeney({ kto: 'fiz', summa: '50000', srok: '2026-12-01', oplata: '2026-12-01' });
  assert.equal(r.ok, true);
  assert.equal(r.itogKop, 0n);
  assert.equal(r.dneyVsego, 0);

  // 2. Оплата раньше срока = 0 руб.
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2026-07-31', oplata: '2026-07-20' });
  assert.equal(r.itogKop, 0n);

  // 3. Физлицо, 30 000 руб., 01.12.2026 -> 31.12.2026 (30 дн., 14%, 1/300) = 420,00 руб.
  r = raschetPeney({ kto: 'fiz', summa: '30000', srok: '2026-12-01', oplata: '2026-12-31' });
  assert.equal(r.dneyVsego, 30);
  assert.equal(r.itogKop, 42000n);
  assert.equal(r.tochnoRavno, true);

  // 4. ИП, 60 000 руб., 01.07.2026 -> 21.07.2026 (20 дн., 14,25%, 1/300) = 570,00 руб.
  r = raschetPeney({ kto: 'ip', summa: '60000', srok: '2026-07-01', oplata: '2026-07-21' });
  assert.equal(r.dneyVsego, 20);
  assert.equal(r.itogKop, manualKop(60000, 14.25, 20, 300));
  assert.equal(r.itogKop, 57000n);

  // 5. Физлицо, 1 день просрочки, 100 000 руб., 14% -> 100000 * 0.14 / 300 = 46,67 руб.
  r = raschetPeney({ kto: 'fiz', summa: '100000', srok: '2026-09-01', oplata: '2026-09-02' });
  assert.equal(r.dneyVsego, 1);
  assert.equal(r.itogKop, 4667n);

  // 6. Организация в 2026: 91 день (31.07.2026 -> 30.10.2026), 100 000 руб., 14%: 30*1/300 + 60*1/150 + 1*1/300
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2026-07-31', oplata: '2026-10-30' });
  assert.equal(r.dneyVsego, 91);
  const exp6 = roundHalfUp(
    10000000n * 1400n * (30n * 1n + 60n * 2n + 1n * 1n),
    10000n * 300n,
  );
  assert.equal(r.itogKop, exp6);
  assert.equal(r.itogKop, 704667n);

  // 7. Организация в 2027 (продлено Законом № 363-ФЗ): 95 дней с 01.02.2027 -> 07.05.2027 (14%)
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2027-02-01', oplata: '2027-05-07' });
  assert.equal(r.dneyVsego, 95);
  assert.equal(r.otrezki.length, 3);
  assert.equal(r.otrezki[0].dolyaZnam, 300n);
  assert.equal(r.otrezki[1].dolyaZnam, 150n);
  assert.equal(r.otrezki[2].dolyaZnam, 300n);
  assert.equal(r.otrezki[2].dney, 5);

  // 8. Организация во временном периоде 2022–2024: 50 дней в 2023 (всегда 1/300)
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2023-01-10', oplata: '2023-03-01' });
  assert.equal(r.dneyVsego, 50);
  assert.equal(r.otrezki.every((s) => s.dolyaZnam === 300n), true);
  assert.equal(r.itogKop, manualKop(100000, 7.5, 50, 300));

  // 9. Смена ключевой ставки внутри срока: 2026-07-20 -> 2026-08-05 (смена 27.07.2026 с 14,25% на 14%)
  r = raschetPeney({ kto: 'fiz', summa: '100000', srok: '2026-07-20', oplata: '2026-08-05' });
  assert.equal(r.otrezki.length, 2);
  assert.equal(r.otrezki[0].stavkaBp, 1425n);
  assert.equal(r.otrezki[0].dney, 6); // 21..26 июля
  assert.equal(r.otrezki[1].stavkaBp, 1400n);
  assert.equal(r.otrezki[1].dney, 10); // 27 июля..5 авг

  // 10. Смена ставки 16% -> 15,5% -> 15% (2026)
  r = raschetPeney({ kto: 'fiz', summa: '100000', srok: '2026-02-10', oplata: '2026-03-25' });
  assert.equal(r.otrezki.length, 3);
  assert.equal(r.otrezki[0].stavkaBp, 1600n);
  assert.equal(r.otrezki[1].stavkaBp, 1550n);
  assert.equal(r.otrezki[2].stavkaBp, 1500n);

  // 11. Високосный год 2024: 28.02 -> 01.03 = 2 дня (29 фев и 1 мар)
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2026), false);
  r = raschetPeney({ kto: 'fiz', summa: '100000', srok: '2024-02-28', oplata: '2024-03-01' });
  assert.equal(r.dneyVsego, 2);
  assert.equal(r.itogKop, manualKop(100000, 16, 2, 300));

  // 12. Перенос срока с субботы 28.03.2026 на понедельник 30.03.2026 (ст. 6.1 НК РФ)
  const sd = sdvigSroka('2026-03-28');
  assert.equal(sd.sdvinut, true);
  assert.equal(sd.fakt, '2026-03-30');
  r = raschetPeney({ kto: 'org', summa: '90000', srok: '2026-03-28', oplata: '2026-03-30' });
  assert.equal(r.itogKop, 0n);

  // 13. Перенос срока с субботы 28.03.2026 + просрочка до 09.04.2026 (10 дн. при 15%)
  r = raschetPeney({ kto: 'org', summa: '90000', srok: '2026-03-28', oplata: '2026-04-09' });
  assert.equal(r.dneyVsego, 10);
  assert.equal(r.itogKop, 45000n); // 90000 * 0.15 * 10 / 300 = 450 руб.

  // 14. Без переноса срока (sdvig: false) на субботу 28.03.2026 -> 30.03.2026 = 2 дня
  r = raschetPeney({ kto: 'org', summa: '90000', srok: '2026-03-28', oplata: '2026-03-30', sdvig: false });
  assert.equal(r.dneyVsego, 2);

  // 15. Перенос срока с воскресенья 28.03.2027 на понедельник 29.03.2027
  assert.equal(sdvigSroka('2027-03-28').fakt, '2027-03-29');

  // 16. Мораторий 2022: долг со сроком 28.03.2022, оплата 01.05.2022 -> 01.04..01.05 под мораторием
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2022-03-28', oplata: '2022-05-01', moratoriy: true });
  assert.equal(r.dneyMoratoriy, 31); // весь апрель + 1 мая
  assert.equal(r.otrezki.filter((s) => !s.moratoriy).reduce((a, s) => a + s.dney, 0), 3); // 29, 30, 31 марта

  // 17. Мораторий выключен: все 34 дня начисляются
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2022-03-28', oplata: '2022-05-01', moratoriy: false });
  assert.equal(r.dneyMoratoriy, 0);
  assert.equal(r.dneyVsego, 34);

  // 18. Частичная оплата в середине срока: 40 000 со срока 01.09 -> 01.10 (30 дн.), 16.09 внесено 20 000
  r = raschetPeney({
    kto: 'fiz',
    summa: '40000',
    srok: '2026-09-01',
    oplata: '2026-10-01',
    platezhi: [{ data: '2026-09-16', summa: '20000' }],
  });
  assert.equal(r.otrezki.length, 2);
  assert.equal(r.otrezki[0].dolgKop, 4000000n);
  assert.equal(r.otrezki[0].dney, 15); // 2..16 сентября
  assert.equal(r.otrezki[1].dolgKop, 2000000n);
  assert.equal(r.otrezki[1].dney, 15); // 17 сент..1 окт
  assert.equal(r.ostatokKop, 2000000n);

  // 19. Полное погашение частичной оплатой внутри срока -> последующие дни с 0 долгом
  r = raschetPeney({
    kto: 'fiz',
    summa: '10000',
    srok: '2026-09-01',
    oplata: '2026-09-11',
    platezhi: [{ data: '2026-09-05', summa: '10000' }],
  });
  assert.equal(r.ostatokKop, 0n);
  assert.equal(r.itogKop, manualKop(10000, 14, 4, 300)); // 2, 3, 4, 5 сент

  // 20. 8 частичных оплат подряд (максимум)
  const plat8 = Array.from({ length: 8 }, (_, i) => ({
    data: `2026-09-${String(2 + i).padStart(2, '0')}`,
    summa: '1000',
  }));
  r = raschetPeney({ kto: 'fiz', summa: '10000', srok: '2026-09-01', oplata: '2026-09-11', platezhi: plat8 });
  assert.equal(r.ostatokKop, 200000n);

  // 21. Сумма точных дробей отрезков строго равна итогу
  let sumExact = [0n, 1n];
  for (const s of r.otrezki) sumExact = addFrac(sumExact, s.exact);
  assert.deepEqual(sumExact, r.itogExact);

  // 22. Ручная ставка после 31.12.2026
  r = raschetPeney({ kto: 'fiz', summa: '30000', srok: '2027-01-11', oplata: '2027-01-21', novayaStavka: '12' });
  assert.equal(r.ispolzovanaNovayaStavka, true);
  assert.equal(r.itogKop, manualKop(30000, 12, 10, 300)); // 120,00 руб.

  // 23. Обычный порядок до 09.03.2022: организация с 31-го дня платит 1/150
  r = raschetPeney({ kto: 'org', summa: '100000', srok: '2021-10-01', oplata: '2021-11-10', moratoriy: false });
  assert.equal(r.dneyVsego, 40);
  assert.equal(r.otrezki[0].dolyaZnam, 300n);
  assert.equal(r.otrezki.some((s) => s.dolyaZnam === 150n), true);

  // 24. Копейки по правилам: 10 000,50 руб. за 10 дн. при 14%, 1/300
  r = raschetPeney({ kto: 'fiz', summa: '10000,50', srok: '2026-09-01', oplata: '2026-09-11' });
  assert.equal(r.itogKop, roundHalfUp(1000050n * 1400n * 10n, 10000n * 300n));

  // 25. Ставка ЦБ РФ на ключевые исторические даты
  assert.equal(stavkaNaDen(parseData('2020-07-27')), 425n);
  assert.equal(stavkaNaDen(parseData('2022-02-28')), 2000n);
  assert.equal(stavkaNaDen(parseData('2024-10-28')), 2100n);
  assert.equal(stavkaNaDen(parseData('2026-07-27')), 1400n);
  assert.equal(stavkaNaDen(parseData('2026-12-31')), 1400n);
});

test('Вспомогательные расчёты и форматирование', () => {
  const dn = raschetDnevnyy('100000', 'fiz', 14);
  assert.equal(dn.ok, true);
  assert.equal(dn.den300Kop, 4667n);

  const tr = proveritTrebovanie('500', 42000n);
  assert.equal(tr.ok, true);
  assert.equal(tr.raznicaKop, 8000n);

  assert.equal(fmtDateRu('2026-12-31'), '31.12.2026');
  assert.equal(fmtRub(123456n), '1\u00a0234,56\u00a0руб.');
  assert.equal(parseSumma('10 000,5'), 1000050n);
  assert.deepEqual(sokr(6n, 9n), [2n, 3n]);
});

test('Банк вопросов: 4 уникальных варианта, без мусорных приписок и длинного тире', () => {
  assert.ok(VOPROSY_BANK.length >= 6);
  for (const q of VOPROSY_BANK) {
    assert.equal(q.varianty.length, 4, `Вопрос должен иметь 4 варианта: ${q.vopros}`);
    const norm = q.varianty.map((v) => v.trim().toLowerCase());
    assert.equal(new Set(norm).size, 4, `Дублирующиеся варианты в вопросе: ${q.vopros}`);
    assert.ok(q.verno >= 0 && q.verno < 4, 'Индекс верного ответа вне диапазона 0..3');
    assert.ok(!q.vopros.includes('\u2014'), 'Длинное тире в вопросе');
    assert.ok(!q.poyasnenie.includes('\u2014'), 'Длинное тире в пояснении');
    for (const v of q.varianty) {
      assert.ok(!v.includes('\u2014'), `Длинное тире в варианте: ${v}`);
      assert.ok(!/\([^)]*\)/.test(v), `Лишнее пояснение в скобках в варианте: ${v}`);
    }
  }
});
