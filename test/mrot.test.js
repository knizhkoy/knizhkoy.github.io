import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MROT_2026,
  MROT_2027,
  fmtChislo,
  fmtRub,
  mrotVChas,
  mrotZaGod,
  naRuki,
  posobiyaMin,
  proveritBankVoprosov,
  proveritZarplatu,
  razobratChislo,
  rostMrot,
  tablicaChasy2027,
} from '../site/js/engine/mrot.js';
import { KALENDAR_2027, MROT_GODY, MROT_REGIONY, NORMA_GOD_2027, VOPROSY_BANK } from '../site/js/engine/mrot-slova.js';

const blizko = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `ожидалось ≈ ${b}, получено ${a}`);

test('федеральный МРОТ 2026, 2027 и рост', () => {
  assert.equal(MROT_2026, 27093);
  assert.equal(MROT_2027, 28935);
  assert.equal(mrotZaGod(2025).summa, 22440);
  assert.equal(mrotZaGod(2026).summa, 27093);
  assert.equal(mrotZaGod(2027).summa, 28935);
  assert.equal(mrotZaGod(2030).summa, 28935);
  const r = rostMrot(27093, 28935);
  assert.equal(r.rub, 1842);
  blizko(r.proc, 6.8, 0.01);
  assert.equal(MROT_GODY.length, 16);
  assert.equal(MROT_REGIONY.length, 22);
});

test('25 ручных расчётов: ставка, РК 1,15–2,0, северная надбавка и доплата до копейки', () => {
  const primery = [
    [{ region: 'rf', oklad: 28935, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 28935, 0, true],
    [{ region: 'rf', oklad: 25000, nadbavki: 2000, stavka: 1, rk: 1, sn: 0 }, 28935, 1935, false],
    [{ region: 'rf', oklad: 28934.99, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 28935, 0.01, false],
    [{ region: 'rf', oklad: 14467.5, nadbavki: 0, stavka: 0.5, rk: 1, sn: 0 }, 14467.5, 0, true],
    [{ region: 'rf', oklad: 14000, nadbavki: 0, stavka: 0.5, rk: 1, sn: 0 }, 14467.5, 467.5, false],
    [{ region: 'rf', oklad: 7233.75, nadbavki: 0, stavka: 0.25, rk: 1, sn: 0 }, 7233.75, 0, true],
    [{ region: 'rf', oklad: 20000, nadbavki: 1701.25, stavka: 0.75, rk: 1, sn: 0 }, 21701.25, 0, true],
    [{ region: 'rf', oklad: 30000, nadbavki: 0, stavka: 1, rk: 1.15, sn: 0 }, 33275.25, 3275.25, false],
    [{ region: 'rf', oklad: 33275.25, nadbavki: 0, stavka: 1, rk: 1.15, sn: 0 }, 33275.25, 0, true],
    [{ region: 'rf', oklad: 34722, nadbavki: 0, stavka: 1, rk: 1.2, sn: 0 }, 34722, 0, true],
    [{ region: 'rf', oklad: 37615.5, nadbavki: 0, stavka: 1, rk: 1.3, sn: 0 }, 37615.5, 0, true],
    [{ region: 'rf', oklad: 40509, nadbavki: 0, stavka: 1, rk: 1.4, sn: 0 }, 40509, 0, true],
    [{ region: 'rf', oklad: 43402.5, nadbavki: 0, stavka: 1, rk: 1.5, sn: 0 }, 43402.5, 0, true],
    [{ region: 'rf', oklad: 49189.5, nadbavki: 0, stavka: 1, rk: 1.7, sn: 0 }, 49189.5, 0, true],
    [{ region: 'rf', oklad: 57870, nadbavki: 0, stavka: 1, rk: 2.0, sn: 0 }, 57870, 0, true],
    [{ region: 'rf', oklad: 57869.99, nadbavki: 0, stavka: 1, rk: 2.0, sn: 0 }, 57870, 0.01, false],
    [{ region: 'rf', oklad: 40000, nadbavki: 0, stavka: 1, rk: 1.15, sn: 30 }, 41955.75, 1955.75, false],
    [{ region: 'rf', oklad: 45000, nadbavki: 0, stavka: 1, rk: 1.3, sn: 50 }, 52083, 7083, false],
    [{ region: 'rf', oklad: 20000, nadbavki: 5000, stavka: 0.5, rk: 1.4, sn: 30 }, 24594.75, 0, true],
    [{ region: 'moscow', oklad: 43107, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 43107, 0, true],
    [{ region: 'moscow', oklad: 40000, nadbavki: 2000, stavka: 1, rk: 1, sn: 0 }, 43107, 1107, false],
    [{ region: 'spb', oklad: 33550, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 33550, 0, true],
    [{ region: 'rostov', oklad: 34722, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 34722, 0, true],
    [{ region: 'kurgan', oklad: 34940, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 34940, 0, true],
    [{ region: 'volg', oklad: 31828.5, nadbavki: 0, stavka: 1, rk: 1, sn: 0 }, 31828.5, 0, true],
  ];
  assert.equal(primery.length, 25);
  for (const [vhod, minOz, doplOz, hvOz] of primery) {
    const r = proveritZarplatu(vhod);
    assert.equal(r.oshibka, null);
    blizko(r.minimum, minOz, 0.001);
    blizko(r.doplata, doplOz, 0.001);
    assert.equal(r.hvataet, hvOz);
  }
});

test('производственный календарь 2027: сумма 12 месяцев равна годовой норме', () => {
  const dni = KALENDAR_2027.reduce((s, m) => s + m.rabDni, 0);
  const c40 = KALENDAR_2027.reduce((s, m) => s + m.ch40, 0);
  const c36 = KALENDAR_2027.reduce((s, m) => s + m.ch36, 0);
  const c24 = KALENDAR_2027.reduce((s, m) => s + m.ch24, 0);
  assert.equal(dni, NORMA_GOD_2027.rabDni);
  assert.equal(dni, 247);
  blizko(c40, NORMA_GOD_2027.ch40, 0.001);
  blizko(c36, NORMA_GOD_2027.ch36, 0.001);
  blizko(c24, NORMA_GOD_2027.ch24, 0.001);
  assert.equal(tablicaChasy2027(40).length, 12);
  blizko(mrotVChas({ mesyac: 0, nedelya: 40 }).vChas, 241.13, 0.01);
  blizko(mrotVChas({ mesyac: 2, nedelya: 40 }).vChas, 164.4, 0.01);
});

test('на руки с НДФЛ 13 % и вычетами на детей (ст. 218 НК РФ)', () => {
  const r0 = naRuki({ summa: 28935, deti: 0 });
  assert.equal(r0.ndfl, 3761.55);
  assert.equal(r0.itogo, 25173.45);

  const r1 = naRuki({ summa: 28935, deti: 1 });
  assert.equal(r1.vychet, 1400);
  assert.equal(r1.bazaNdfl, 27535);
  assert.equal(r1.ndfl, 3579.55);
  assert.equal(r1.itogo, 25355.45);

  const r2 = naRuki({ summa: 28935, deti: 2 });
  assert.equal(r2.vychet, 4200);
  assert.equal(r2.ndfl, 3215.55);
  assert.equal(r2.itogo, 25719.45);

  const r3 = naRuki({ summa: 28935, deti: 3, edinstvennyy: true });
  assert.equal(r3.vychet, 20400);
  assert.equal(r3.bazaNdfl, 8535);
});

test('больничный, отпуск и декрет из МРОТ', () => {
  const p = posobiyaMin(28935, 1);
  blizko(p.bolnSrz, 951.29, 0.01);
  blizko(p.boln28, 1033.39, 0.01);
  blizko(p.boln30, 964.5, 0.01);
  blizko(p.boln31, 933.39, 0.01);
  blizko(p.otpuskDen, 987.54, 0.01);
  blizko(p.bir140, 133180.27, 0.01);
});

test('граничные и ошибочные вводы', () => {
  assert.equal(razobratChislo(''), null);
  assert.equal(razobratChislo('abc'), null);
  assert.equal(razobratChislo('28 935,50'), 28935.5);
  assert.ok(proveritZarplatu({ oklad: '' }).oshibka);
  assert.ok(proveritZarplatu({ oklad: -100 }).oshibka);
  assert.ok(proveritZarplatu({ oklad: 1000, stavka: 0 }).oshibka);
  assert.ok(proveritZarplatu({ oklad: 1000, rk: 0.5 }).oshibka);
  assert.ok(naRuki({ summa: -5 }).oshibka);
  assert.ok(naRuki({ summa: 999999999 }).oshibka);
  assert.equal(fmtChislo(28935, 2), '28\u00a0935');
  assert.equal(fmtRub(25173.45, true), '25\u00a0173,45\u00a0руб.');
});

test('банк вопросов: уникальность 4 вариантов, без мусорных приписок и длинного тире', () => {
  const oshibki = proveritBankVoprosov(VOPROSY_BANK);
  assert.deepEqual(oshibki, []);
  assert.equal(VOPROSY_BANK.length, 10);
});
