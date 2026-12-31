// Проверки движка калькулятора военной пенсии (25+ ручных расчётов и граничные случаи).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  grafikVyplat,
  nadbavkaVyslugaProcent,
  okrKop,
  procentPensii,
  proveritVyplatu,
  raschetPensii,
  razborChisla,
  rub,
  sklonBall,
  sklonLet,
  vtorayaPensiya,
} from '../site/js/engine/voenpen.js';

const eq = (a, b, msg = '') => assert.ok(Math.abs(a - b) < 0.011, `${msg}: получили ${a}, ждали ${b}`);

test('ручные расчёты: выслуга 20, 25, 32 и 40 лет (граница 1 октября 2026)', () => {
  // 1. 20 лет, 14 разряд (31521) + майор (16481) = 48002, +30% = 62402,60, 50% = 31201,30
  const r20a = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, periodId: '2026_do' });
  eq(r20a.okSumma, 48002, 'сумма окладов');
  eq(r20a.nadbVysluga, 14400.6, 'надбавка 30%');
  eq(r20a.dd, 62402.6, 'ДД');
  eq(r20a.itogo, okrKop(31201.3 * 0.9359), '20 лет до 01.10.2026');

  // 2. Та же выслуга с 01.10.2026 (97,34 %)
  const r20b = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, periodId: '2026_posle' });
  eq(r20b.itogo, okrKop(31201.3 * 0.9734), '20 лет с 01.10.2026');
  assert.ok(r20b.raznicaS2026 > 0);

  // 3. 25 лет → надбавка 40%, процент 65%
  const r25 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 25, periodId: '2026_posle' });
  assert.equal(r25.nvp, 40);
  assert.equal(r25.procent, 65);
  eq(r25.dd, okrKop(48002 * 1.4), 'ДД 25 лет');
  eq(r25.bezPk, okrKop(r25.dd * 0.65), '65% без ПК');
  eq(r25.itogo, okrKop(r25.bezPk * 0.9734), '25 лет итог');

  // 4. 32 года → предел 85%
  const r32 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 32, periodId: '2026_posle' });
  assert.equal(r32.procent, 85);
  eq(r32.bezPk, okrKop(r32.dd * 0.85), '85% без ПК');
  eq(r32.itogo, okrKop(r32.bezPk * 0.9734), '32 года итог');

  // 5. 40 лет → всё равно предел 85%, а расчёт без предела 110%
  const r40 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 40, periodId: '2026_posle' });
  assert.equal(r40.procent, 85);
  assert.equal(r40.bezPredela, 110);
  eq(r40.itogo, r32.itogo, '40 лет равно 32 годам');
});

test('смешанная выслуга 25, 30, 60 лет и предел 85 %', () => {
  const s25 = raschetPensii({ ovd: 28656, ovz: 15046, vysluga: 25, smeshannaya: true, periodId: '2026_posle' });
  assert.equal(s25.procent, 50);
  assert.equal(s25.nvp, 20); // для 12,5 лет службы

  const s30 = raschetPensii({ ovd: 28656, ovz: 15046, vysluga: 30, smeshannaya: true, periodId: '2026_posle' });
  assert.equal(s30.procent, 55);

  const s60 = raschetPensii({ ovd: 28656, ovz: 15046, vysluga: 60, smeshannaya: true, periodId: '2026_posle' });
  assert.equal(s60.procent, 85);

  const s24 = raschetPensii({ ovd: 28656, ovz: 15046, vysluga: 24, smeshannaya: true });
  assert.ok(s24.oshibka.length > 0);
});

test('граница 1 октября 2027 (план +4 % с округлением окладов вверх)', () => {
  // ovd 21494 * 1.04 = 22353.76 -> 22354; ovz 9315 * 1.04 = 9687.6 -> 9688
  const r27 = raschetPensii({ ovd: 21494, ovz: 9315, vysluga: 20, periodId: '2027_posle' });
  assert.equal(r27.ovdI, 22354);
  assert.equal(r27.ovzI, 9688);
  eq(r27.okSumma, 32042, 'сумма окладов 2027');
  eq(r27.dd, okrKop(32042 * 1.3), 'ДД 2027');
  eq(r27.itogo, okrKop(okrKop(r27.dd * 0.5) * 0.9734), 'пенсия 2027');
});

test('районный коэффициент и надбавки от РРП', () => {
  const b = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, rk: 1, periodId: '2026_posle' });
  const r15 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, rk: 1.5, periodId: '2026_posle' });
  eq(r15.sRk, okrKop(b.sPk * 1.5), 'РК 1.5');

  const uhod = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, uhod80: true, periodId: '2026_posle' });
  eq(uhod.doplataUhod, 9424.12, 'уход 80 лет');

  const izh1 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, izhdivency: 1, periodId: '2026_posle' });
  eq(izh1.doplataIzh, okrKop(9424.12 * 0.32), '1 иждивенец');

  const izh2 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, izhdivency: 2, periodId: '2026_posle' });
  eq(izh2.doplataIzh, okrKop(9424.12 * 0.64), '2 иждивенца');

  const izh3 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, izhdivency: 3, periodId: '2026_posle' });
  eq(izh3.doplataIzh, 9424.12, '3 иждивенца');

  const inv1 = raschetPensii({ ovd: 31521, ovz: 16481, vysluga: 20, invalidnost: 'g1', periodId: '2026_posle' });
  eq(inv1.doplataInv, okrKop(9424.12 * 3), 'инв 1 гр');
});

test('таблица 10+ ручных проверок из разных разрядов и выслуг', () => {
  const sluchai = [
    [14331, 7166, 20, 1, 0.9359, 13077.38],
    [14331, 7166, 20, 1, 0.9734, 13601.37],
    [25791, 11464, 22, 1, 0.9734, 26400.20],
    [34420, 17196, 26, 1, 0.9734, 47831.35],
    [37970, 18630, 28, 1, 0.9734, 57077.84],
    [41549, 18630, 30, 1, 0.9734, 65607.63],
    [43698, 28656, 32, 1, 0.9734, 83810.97],
    [31521, 16481, 20, 1.2, 0.9734, 36445.62],
    [31521, 16481, 21, 1, 0.9734, 32193.63],
    [31521, 16481, 24, 1, 0.9734, 37660.47],
  ];
  for (const [ovd, ovz, v, rk, pk, ozh] of sluchai) {
    const pid = pk === 0.9359 ? '2026_do' : '2026_posle';
    const r = raschetPensii({ ovd, ovz, vysluga: v, rk, periodId: pid });
    eq(r.itogo, ozh, `${ovd}/${ovz}/${v}/${rk}/${pk}`);
  }
});

test('пустые, отрицательные и некорректные поля', () => {
  assert.ok(raschetPensii({ ovd: NaN, ovz: 10000, vysluga: 20 }).oshibka);
  assert.ok(raschetPensii({ ovd: 0, ovz: 10000, vysluga: 20 }).oshibka);
  assert.ok(raschetPensii({ ovd: -100, ovz: 10000, vysluga: 20 }).oshibka);
  assert.ok(raschetPensii({ ovd: 20000, ovz: -1, vysluga: 20 }).oshibka);
  assert.ok(raschetPensii({ ovd: 20000, ovz: 10000, vysluga: 19 }).oshibka);
  assert.ok(raschetPensii({ ovd: 20000, ovz: 10000, vysluga: -5 }).oshibka);
  assert.ok(raschetPensii({ ovd: 20000, ovz: 10000, vysluga: 20, rk: 0.5 }).oshibka);
  assert.ok(Number.isNaN(razborChisla('')));
  assert.equal(razborChisla('12 345,67'), 12345.67);
});

test('сверка выплаты, вторая пенсия, календарь выплат и вспомогательные функции', () => {
  const pv = proveritVyplatu(32000, 30000);
  assert.equal(pv.razn, 2000);
  assert.ok(pv.prichiny.length > 0);
  assert.ok(proveritVyplatu(0, 30000).oshibka);

  const vp = vtorayaPensiya({ stazh: 15, ipk: 50, god: 2027 });
  assert.equal(vp.pravo, true);
  eq(vp.summa2026, 7838, 'вторая пенсия 2026');
  eq(vp.summa2027Fev, 8371, 'вторая пенсия фев 2027');
  eq(vp.summa2027Apr, 8647, 'вторая пенсия апр 2027');

  const vpNo = vtorayaPensiya({ stazh: 10, ipk: 20, god: 2027 });
  assert.equal(vpNo.pravo, false);
  assert.equal(vpNo.stazhNuzhno, 5);
  assert.equal(vpNo.ipkNuzhno, 10);

  const gr = grafikVyplat(2027, 1);
  assert.equal(gr.stroki.length, 12);
  assert.equal(gr.stroki[0].perenos, true); // 1 января 2027 – праздник
  assert.ok(grafikVyplat(2027, 35).oshibka);

  assert.equal(nadbavkaVyslugaProcent(1), 0);
  assert.equal(nadbavkaVyslugaProcent(2), 10);
  assert.equal(nadbavkaVyslugaProcent(15), 25);
  assert.equal(nadbavkaVyslugaProcent(25), 40);
  assert.equal(procentPensii(32).procent, 85);
  assert.equal(sklonLet(21), 'год');
  assert.equal(sklonLet(22), 'года');
  assert.equal(sklonLet(25), 'лет');
  assert.equal(sklonBall(1), 'балл');
  assert.equal(sklonBall(3), 'балла');
  assert.equal(sklonBall(5), 'баллов');
  assert.equal(rub(1234.5), '1\u00a0234,50\u00a0руб.');
});
