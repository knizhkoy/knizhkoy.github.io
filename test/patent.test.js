import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  dneyVGodu,
  proveritBankVoprosov,
  proverkaLimita,
  sravnitUsn,
  srokZayavleniya,
  stoimostPatenta,
} from '../site/js/engine/patent.js';
import { VOPROSY_TRENAZHERA } from '../site/js/engine/patent-slova.js';

const R = (p) => stoimostPatenta(p);

test('високосный и обычный год', () => {
  assert.equal(dneyVGodu(2026), 365);
  assert.equal(dneyVGodu(2027), 365);
  assert.equal(dneyVGodu(2028), 366);
});

test('25 расчётов стоимости патента, платежей и границ', () => {
  // 1. 12 мес., 2027, без работников, вычет фикс. взносов
  let r = R({ god: 2027, dohod: 1500000, dataNachala: '01.01.2027', mesyacy: 12, estRabotniki: false, vznosy: 61154 });
  assert.equal(r.stoimostDo, 90000);
  assert.equal(r.vychet, 61154);
  assert.equal(r.stoimostPosle, 28846);
  assert.equal(r.platezhi.length, 2);
  assert.equal(r.platezhi[0].summa + r.platezhi[1].summa, r.stoimostPosle);
  assert.equal(r.platezhi[1].data, '28.12.2027');

  // 2. 12 мес., 2026, взносы больше стоимости -> 0 руб.
  r = R({ god: 2026, dohod: 800000, dataNachala: '01.01.2026', mesyacy: 12, estRabotniki: false, vznosy: 57390 });
  assert.equal(r.stoimostDo, 48000);
  assert.equal(r.vychet, 48000);
  assert.equal(r.stoimostPosle, 0);
  assert.equal(r.platezhi[0].summa + r.platezhi[1].summa, 0);

  // 3. 12 мес., 2027, с работниками, предел 50 %
  r = R({ god: 2027, dohod: 2400000, dataNachala: '01.01.2027', mesyacy: 12, estRabotniki: true, vznosy: 90000 });
  assert.equal(r.stoimostDo, 144000);
  assert.equal(r.maksVychet, 72000);
  assert.equal(r.vychet, 72000);
  assert.equal(r.stoimostPosle, 72000);

  // 4. 1 мес., январь 2027 (31 день)
  r = R({ god: 2027, dohod: 3650000, dataNachala: '01.01.2027', mesyacy: 1, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 31);
  assert.equal(r.stoimostDo, 18600);
  assert.equal(r.platezhi.length, 1);

  // 5. 1 мес., февраль 2028 високосный (29 дней)
  r = R({ god: 2028, dohod: 3660000, dataNachala: '01.02.2028', mesyacy: 1, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 29);
  assert.equal(r.dneyGod, 366);
  assert.equal(r.stoimostDo, 17400);

  // 6. 5 мес., 2027 (151 день) -> один платёж
  r = R({ god: 2027, dohod: 3650000, dataNachala: '01.01.2027', mesyacy: 5, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 151);
  assert.equal(r.stoimostDo, 90600);
  assert.equal(r.platezhi.length, 1);
  assert.equal(r.platezhi[0].summa, 90600);

  // 7. 6 мес., 2027 (181 день) -> два платежа
  r = R({ god: 2027, dohod: 1800000, dataNachala: '01.01.2027', mesyacy: 6, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 181);
  assert.equal(r.platezhi.length, 2);
  assert.equal(r.platezhi[0].summa + r.platezhi[1].summa, r.stoimostPosle);

  // 8. 6 мес., 2028 високосный (182 дня)
  r = R({ god: 2028, dohod: 3660000, dataNachala: '01.01.2028', mesyacy: 6, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 182);
  assert.equal(r.stoimostDo, 109200);

  // 9. 11 мес., 2027 (334 дня)
  r = R({ god: 2027, dohod: 3650000, dataNachala: '01.01.2027', mesyacy: 11, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 334);
  assert.equal(r.stoimostDo, 200400);
  assert.equal(r.platezhi[0].summa + r.platezhi[1].summa, 200400);

  // 10. 12 мес., 2028 високосный (366 дней)
  r = R({ god: 2028, dohod: 1830000, dataNachala: '01.01.2028', mesyacy: 12, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 366);
  assert.equal(r.stoimostDo, 109800);

  // 11. 4 мес., 2027 (120 дней) -> окончание 30.04.2027
  r = R({ god: 2027, dohod: 1200000, dataNachala: '01.01.2027', mesyacy: 4, estRabotniki: false, vznosy: 0 });
  assert.equal(r.dney, 120);
  assert.equal(r.konec, '30.04.2027');

  // 12. 3 мес., 2027 (90 дней) с вычетом
  r = R({ god: 2027, dohod: 3650000, dataNachala: '01.01.2027', mesyacy: 3, estRabotniki: false, vznosy: 10000 });
  assert.equal(r.dney, 90);
  assert.equal(r.stoimostDo, 54000);
  assert.equal(r.stoimostPosle, 44000);

  // 13. 2 мес., 2027, работники есть, взносы меньше 50 %
  r = R({ god: 2027, dohod: 3650000, dataNachala: '01.01.2027', mesyacy: 2, estRabotniki: true, vznosy: 5000 });
  assert.equal(r.vychet, 5000);
  assert.equal(r.stoimostPosle, r.stoimostDo - 5000);

  // 14. Вычет с нечётной суммой и 50 % округляется вниз
  r = R({ god: 2027, dohod: 1000000, dataNachala: '01.01.2027', mesyacy: 12, estRabotniki: true, vznosy: 50000 });
  assert.equal(r.stoimostDo, 60000);
  assert.equal(r.maksVychet, 30000);
  assert.equal(r.stoimostPosle, 30000);

  // 15. Нечётная сумма на 1/3 и 2/3 сходится до рубля
  r = R({ god: 2027, dohod: 1000000, dataNachala: '01.01.2027', mesyacy: 12, estRabotniki: false, vznosy: 1 });
  assert.equal(r.stoimostPosle, 59999);
  assert.equal(r.platezhi[0].summa + r.platezhi[1].summa, 59999);

  // 16. Старт в середине года ограничивается 31 декабря
  r = R({ god: 2027, dohod: 1200000, dataNachala: '01.10.2027', mesyacy: 6, estRabotniki: false, vznosy: 0 });
  assert.equal(r.konec, '31.12.2027');
  assert.equal(r.platezhi[1].data, '28.12.2027');
  assert.ok(r.preduprezhdeniya.length > 0);

  // 17. Перенос выходного (01.05.2027 – суббота и праздник)
  r = R({ god: 2027, dohod: 1200000, dataNachala: '01.04.2027', mesyacy: 1, estRabotniki: false, vznosy: 0 });
  assert.equal(r.konec, '30.04.2027');
  assert.equal(r.platezhi[0].data, '30.04.2027');

  // 18. Перенос воскресенья (31.01.2027 – воскресенье -> 01.02.2027)
  r = R({ god: 2027, dohod: 1200000, dataNachala: '01.01.2027', mesyacy: 1, estRabotniki: false, vznosy: 0 });
  assert.equal(r.konec, '31.01.2027');
  assert.equal(r.platezhi[0].data, '01.02.2027');
  assert.equal(r.platezhi[0].sdvinuta, true);

  // 19. Граница предела 2026: ровно 20 млн -> ок
  let l = proverkaLimita({ god: 2026, dohodTekushiy: 20000000, dohodProshlyy: 20000000, rabotniki: 15 });
  assert.equal(l.sletyaet, false);
  assert.equal(l.ostalos, 0);

  // 20. Граница предела 2026: 20 000 001 -> утрата права
  l = proverkaLimita({ god: 2026, dohodTekushiy: 20000001, dohodProshlyy: 10000000, rabotniki: 2 });
  assert.equal(l.sletyaet, true);

  // 21. Граница предела 2027: ровно 15 млн -> ок
  l = proverkaLimita({ god: 2027, dohodTekushiy: 15000000, dohodProshlyy: 15000000, rabotniki: 15 });
  assert.equal(l.sletyaet, false);

  // 22. Граница предела 2027: прошлый год 16 млн -> утрата права
  l = proverkaLimita({ god: 2027, dohodTekushiy: 1000000, dohodProshlyy: 16000000, rabotniki: 1 });
  assert.equal(l.sletyaet, true);

  // 23. Граница работников: 16 человек -> утрата права
  l = proverkaLimita({ god: 2027, dohodTekushiy: 1000000, dohodProshlyy: 1000000, rabotniki: 16 });
  assert.equal(l.sletyaet, true);

  // 24. Сравнение с УСН 6 %: точка равенства 90 000 / 0,06 = 1 500 000
  const s = sravnitUsn({ dohod: 1800000, patentDo: 90000, vznosy: 61154, estRabotniki: false });
  assert.equal(s.tochkaRavenstva, 1500000);
  assert.equal(s.deshevle, 'патент');
  assert.equal(s.patentItog, 28846);
  assert.equal(s.usnItog, 46846);

  // 25. Срок подачи заявления: 10 рабочих дней назад
  const z = srokZayavleniya('01.02.2027');
  assert.equal(z.posledniyDen, '18.01.2027');
});

test('пустые, отрицательные и неверные поля', () => {
  assert.ok(R({ god: 2027, dohod: '', dataNachala: '01.01.2027', mesyacy: 12 }).oshibka);
  assert.ok(R({ god: 2027, dohod: -100, dataNachala: '01.01.2027', mesyacy: 12 }).oshibka);
  assert.ok(R({ god: 2027, dohod: 1000000, dataNachala: '01.01.2027', mesyacy: 12, vznosy: -5 }).oshibka);
  assert.ok(R({ god: 2027, dohod: 1000000, dataNachala: '32.01.2027', mesyacy: 12 }).oshibka);
  assert.ok(R({ god: 2027, dohod: 1000000, dataNachala: '01.01.2027', mesyacy: 13 }).oshibka);
  assert.ok(proverkaLimita({ god: 2027, dohodTekushiy: -1 }).oshibka);
  assert.ok(sravnitUsn({ dohod: -1, patentDo: 50000 }).oshibka);
  assert.ok(srokZayavleniya('').oshibka);
});

test('качество банка вопросов: уникальность 4 вариантов и без мусорных скобок', () => {
  const errs = proveritBankVoprosov(VOPROSY_TRENAZHERA);
  assert.deepEqual(errs, []);
});

test('нет длинного тире в коде и наборах листов', () => {
  const files = [
    'site/js/engine/patent.js',
    'site/js/engine/patent-slova.js',
    'site/js/patent-stranica.js',
    'scripts/lib/patent-nabor.mjs',
  ];
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    assert.equal(t.includes('—'), false, `найдено длинное тире в ${f}`);
  }
});
