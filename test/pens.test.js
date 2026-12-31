// Тесты движка калькулятора пенсии (node --test test/pens.test.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAZA_VZNOSOV,
  FV_2026,
  IPK_STOIMOST_2026,
  OTSR_KOEF,
} from '../site/js/engine/pens-slova.js';
import {
  ballyUhoda,
  ballyZaGod,
  chitatChislo,
  fmtRub,
  kogdaNaPensiyu,
  pensionnyyVozrast,
  razmerPensii,
} from '../site/js/engine/pens.js';

const blizko = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

test('1. Официальный пример СФР 2026: зарплата 100 000 руб./мес', () => {
  const r = ballyZaGod(100000, 2026);
  blizko(r.bally, 4.028, 0.001);
  assert.equal(r.obrezano, false);
});

test('2. Ограничение предельной базой 2026 и 2027', () => {
  const r26 = ballyZaGod(300000, 2026);
  assert.equal(r26.bally, 10);
  assert.equal(r26.obrezano, true);
  const r27 = ballyZaGod(250000, 2027);
  blizko(r27.ballyRaw, (3000000 / 3311000) * 10, 1e-9);
  assert.equal(r27.obrezano, false);
});

test('3. 12 решённых вручную случаев', () => {
  // Случай 1: 0 баллов, 0 стажа, 0 лет работы → только ФВ
  blizko(razmerPensii({ godRozhdeniya: 1990, pol: 'm', ipkEst: 0, stazhEst: 0, zarplataMes: 0, letRaboty: 0 }).pensiya, 9584.69, 0.01);
  // Случай 2: ровно 100 баллов, без работы и отсрочки
  blizko(razmerPensii({ godRozhdeniya: 1962, pol: 'm', ipkEst: 100, stazhEst: 25, zarplataMes: 0, letRaboty: 0 }).pensiya, 100 * 156.76 + 9584.69, 0.01);
  // Случай 3: ровно 30 баллов и 15 лет стажа → право есть
  const s3 = razmerPensii({ godRozhdeniya: 1967, pol: 'f', ipkEst: 30, stazhEst: 15, zarplataMes: 0, letRaboty: 0 });
  assert.equal(s3.hvataetPrava, true);
  blizko(s3.pensiya, 30 * 156.76 + 9584.69, 0.01);
  // Случай 4: 29,9 баллов → права нет
  assert.equal(razmerPensii({ godRozhdeniya: 1967, pol: 'f', ipkEst: 29.9, stazhEst: 20, zarplataMes: 0, letRaboty: 0 }).hvataetPrava, false);
  // Случай 5: 14 лет стажа → права нет
  assert.equal(razmerPensii({ godRozhdeniya: 1967, pol: 'f', ipkEst: 50, stazhEst: 14, zarplataMes: 0, letRaboty: 0 }).hvataetPrava, false);
  // Случай 6: 1 год службы по призыву = +1,8 балла и +1 год стажа
  const s6 = razmerPensii({ godRozhdeniya: 1980, pol: 'm', ipkEst: 28.2, stazhEst: 14, zarplataMes: 0, letRaboty: 0, sluzhbaLet: 1 });
  blizko(s6.vsegoIpkBezOtsr, 30, 1e-9);
  assert.equal(s6.vsegoStazh, 15);
  assert.equal(s6.hvataetPrava, true);
  // Случай 7: уход за 1-м ребёнком = 2,7 балла и 1,5 года
  const u1 = ballyUhoda(1, 0, 0);
  blizko(u1.bally, 2.7, 1e-9);
  blizko(u1.stazhLet, 1.5, 1e-9);
  // Случай 8: 1-й + 2-й ребёнок = 8,1 балла и 3 года
  blizko(ballyUhoda(1, 1, 0).bally, 8.1, 1e-9);
  // Случай 9: 5 детей (1 + 1 + 3): снято ограничение 6 лет с 2026 года
  const u5 = ballyUhoda(1, 1, 3);
  blizko(u5.bally, 2.7 + 5.4 + 3 * 8.1, 1e-9);
  blizko(u5.stazhLet, 7.5, 1e-9);
  // Случай 10: отсрочка 5 лет → ИПК × 1,45, ФВ × 1,36
  const s10 = razmerPensii({ godRozhdeniya: 1962, pol: 'm', ipkEst: 100, stazhEst: 30, zarplataMes: 0, letRaboty: 0, otsrochkaLet: 5 });
  blizko(s10.pensiya, 100 * 1.45 * 156.76 + 9584.69 * 1.36, 0.01);
  // Случай 11: отсрочка 10 лет → ИПК × 2,32, ФВ × 2,11
  const s11 = razmerPensii({ godRozhdeniya: 1962, pol: 'm', ipkEst: 50, stazhEst: 30, zarplataMes: 0, letRaboty: 0, otsrochkaLet: 10 });
  blizko(s11.pensiya, 50 * 2.32 * 156.76 + 9584.69 * 2.11, 0.01);
  // Случай 12: длительный стаж женщина 1970 г.р. (60 лет → 2030, со стажем 37 лет → 2028)
  const k12 = kogdaNaPensiyu('10.03.1970', 'f');
  assert.equal(k12.dataObshchStr, '10.03.2030');
  assert.equal(k12.dataDlitStr, '10.03.2028');
});

test('4. 260 случайных случаев со сверкой вторым способом', () => {
  let seed = 123456789;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  for (let i = 0; i < 260; i++) {
    const godBazy = rnd() < 0.5 ? 2026 : 2027;
    const vhod = {
      godRozhdeniya: 1960 + Math.floor(rnd() * 35),
      pol: rnd() < 0.5 ? 'm' : 'f',
      ipkEst: Math.round(rnd() * 150 * 10) / 10,
      stazhEst: Math.floor(rnd() * 35),
      zarplataMes: Math.floor(rnd() * 350000),
      letRaboty: Math.floor(rnd() * 35),
      deti1: rnd() < 0.5 ? 1 : 0,
      deti2: rnd() < 0.3 ? 1 : 0,
      deti3: Math.floor(rnd() * 3),
      sluzhbaLet: Math.floor(rnd() * 3),
      otsrochkaLet: Math.floor(rnd() * 11),
      godBazy,
    };
    const r = razmerPensii(vhod);
    // Второй независимый расчёт прямой формулой:
    const baza = BAZA_VZNOSOV[godBazy];
    const godIpk = Math.min(10, (Math.min(vhod.zarplataMes * 12, baza) / baza) * 10);
    const uhodIpk = (vhod.deti1 * 1.8 + vhod.deti2 * 3.6 + vhod.deti3 * 5.4) * 1.5;
    const slIpk = vhod.sluzhbaLet * 1.8;
    const sumIpk = vhod.ipkEst + godIpk * vhod.letRaboty + uhodIpk + slIpk;
    const k = OTSR_KOEF[vhod.otsrochkaLet];
    const pensiya2 = sumIpk * k.ipk * IPK_STOIMOST_2026 + FV_2026 * k.fv;

    assert.ok(Number.isFinite(r.pensiya), 'нет NaN');
    blizko(r.pensiya, pensiya2, 1e-6);
    blizko(r.vsegoIpkBezOtsr, sumIpk, 1e-6);
  }
});

test('5. Пенсионный возраст и переходный период', () => {
  assert.equal(pensionnyyVozrast(1962, 'm').vozrast, 64);
  assert.equal(pensionnyyVozrast(1967, 'f').vozrast, 59);
  assert.equal(pensionnyyVozrast(1963, 'm').vozrast, 65);
  assert.equal(pensionnyyVozrast(1968, 'f').vozrast, 60);
  assert.equal(pensionnyyVozrast(1960, 'm').godVyhoda, 2022);
  assert.equal(pensionnyyVozrast(1965, 'f').godVyhoda, 2022);
});

test('6. Парсер чисел и формат рублей без двойной точки', () => {
  assert.equal(chitatChislo('').v, 0);
  assert.equal(chitatChislo('12,5').v, 12.5);
  assert.equal(chitatChislo('1/2').v, 0.5);
  assert.equal(chitatChislo('1/0').ok, false);
  assert.equal(chitatChislo('abc').ok, false);
  assert.equal(chitatChislo('-5', { min: 0 }).ok, false);
  assert.equal(chitatChislo('1e999').ok, false);
  assert.equal(fmtRub(1234.5).endsWith('..'), false);
  assert.ok(fmtRub(12345.6).includes('\u00a0'));
});
