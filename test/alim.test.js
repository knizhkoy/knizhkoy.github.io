import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DATA_OBNOVLENIYA,
  MROT_RF,
  NEUSTOYKA_CHISL,
  NEUSTOYKA_ZNAM,
  PM_RF,
} from '../site/js/engine/alim-slova.js';
import {
  delitOkrugl,
  dneyMezhdu,
  dneyVGodu,
  dneyVMesyace,
  dolyaPoSK,
  formatRub,
  ndflMesyac,
  ndflZaGod,
  raschetSZarplaty,
  raschetTverdoy,
  raschetZadolzhennosti,
  razborDaty,
  razborDeneg,
  razborKratnosti,
  sklon,
  sravnenieZaGod,
  visokosnyy,
} from '../site/js/engine/alim.js';

function secondRoundDiv(a, b) {
  const neg = (a < 0n) !== (b < 0n);
  const x = a < 0n ? -a : a;
  const y = b < 0n ? -b : b;
  const q = (x + y / 2n) / y;
  return neg ? -q : q;
}

test('константы 2026–2027 заполнены и дата обновления есть', () => {
  assert.match(DATA_OBNOVLENIYA, /^\d{2}\.\d{2}\.\d{4}$/);
  assert.equal(PM_RF[2026].deti, 1837100n);
  assert.equal(PM_RF[2027].deti, 1962000n);
  assert.equal(MROT_RF[2026], 2709300n);
  assert.equal(MROT_RF[2027], 2893500n);
  assert.equal(NEUSTOYKA_CHISL, 1n);
  assert.equal(NEUSTOYKA_ZNAM, 1000n);
});

test('15 решённых вручную примеров (доли, НДФЛ, твёрдая сумма, долг)', () => {
  // 1. 80 000 руб., 1 ребёнок, 13 %: на руки 69 600, 1/4 = 17 400
  const r1 = raschetSZarplaty({ dohodKop: 8000000n, ndflRezhim: '13', deteyAlimenty: 1 });
  assert.equal(r1.ndfl, 1040000n);
  assert.equal(r1.chistyy, 6960000n);
  assert.equal(r1.itogo, 1740000n);
  assert.equal(r1.ostatok, 5220000n);

  // 2. 60 000 руб., 2 детей, 13 %: на руки 52 200, 1/3 = 17 400, на каждого 8 700
  const r2 = raschetSZarplaty({ dohodKop: 6000000n, ndflRezhim: '13', deteyAlimenty: 2 });
  assert.equal(r2.itogo, 1740000n);
  assert.equal(r2.naRebenka, 870000n);

  // 3. 100 000 руб., 3 детей, 13 %: на руки 87 000, 1/2 = 43 500, на каждого 14 500
  const r3 = raschetSZarplaty({ dohodKop: 10000000n, ndflRezhim: '13', deteyAlimenty: 3 });
  assert.equal(r3.itogo, 4350000n);
  assert.equal(r3.naRebenka, 1450000n);

  // 4. 100 000 руб., без НДФЛ, 1 ребёнок -> 25 000
  const r4 = raschetSZarplaty({ dohodKop: 10000000n, ndflRezhim: 'net', deteyAlimenty: 1 });
  assert.equal(r4.itogo, 2500000n);

  // 5. Дети от разных семей: всего 2 детей, алименты на 1 -> 1/6
  const r5 = raschetSZarplaty({ dohodKop: 12000000n, ndflRezhim: 'net', deteyAlimenty: 1, vsegoDetey: 2 });
  assert.equal(r5.dolyaItogo, '1/6');
  assert.equal(r5.itogo, 2000000n);

  // 6. Дети от разных семей: всего 3 детей, алименты на 1 -> 1/6
  const r6 = raschetSZarplaty({ dohodKop: 12000000n, ndflRezhim: 'net', deteyAlimenty: 1, vsegoDetey: 3 });
  assert.equal(r6.dolyaItogo, '1/6');
  assert.equal(r6.itogo, 2000000n);

  // 7. Дети от разных семей: всего 3 детей, алименты на 2 -> 1/3
  const r7 = raschetSZarplaty({ dohodKop: 12000000n, ndflRezhim: 'net', deteyAlimenty: 2, vsegoDetey: 3 });
  assert.equal(r7.dolyaItogo, '1/3');
  assert.equal(r7.itogo, 4000000n);

  // 8. Годовой НДФЛ ровно 2,4 млн -> 312 000
  assert.equal(ndflZaGod(240000000n).nalog, 31200000n);

  // 9. Годовой НДФЛ 3 млн -> 312 000 + 600 000 * 15 % = 402 000
  assert.equal(ndflZaGod(300000000n).nalog, 40200000n);

  // 10. Годовой НДФЛ 6 млн -> 312 000 + 390 000 + 180 000 = 882 000
  assert.equal(ndflZaGod(600000000n).nalog, 88200000n);

  // 11. Твёрдая сумма 1 ПМ: 2026 -> 2027
  const t1 = raschetTverdoy({ kratnost: { ch: 1n, zn: 1n }, pmStaryyKop: 1837100n, pmNovyyKop: 1962000n });
  assert.equal(t1.seychas, 1837100n);
  assert.equal(t1.posle, 1962000n);
  assert.equal(t1.pribavka, 124900n);

  // 12. Твёрдая сумма 0,5 ПМ 2026: 18 371 / 2 = 9 185,50
  const t2 = raschetTverdoy({ kratnost: { ch: 1n, zn: 2n }, pmStaryyKop: 1837100n, pmNovyyKop: 1962000n });
  assert.equal(t2.seychas, 918550n);
  assert.equal(t2.posle, 981000n);

  // 13. Снижение ПМ: по ст. 117 СК РФ сумма не снижается
  const t3 = raschetTverdoy({ kratnost: { ch: 1n, zn: 1n }, pmStaryyKop: 1962000n, pmNovyyKop: 1800000n });
  assert.equal(t3.snizilsya, true);
  assert.equal(t3.posle, 1962000n);
  assert.equal(t3.pribavka, 0n);

  // 14. Задолженность 10 000 руб. на 100 дней -> неустойка 1 000 руб.
  const d1 = raschetZadolzhennosti([{ mesyac: 'Январь', nachislenoKop: 1000000n, uplachenoKop: 0n, dney: 100 }]);
  assert.equal(d1.vsegoDolg, 1000000n);
  assert.equal(d1.vsegoNeust, 100000n);
  assert.equal(d1.itogoKVyplate, 1100000n);

  // 15. Частичная оплата: начислено 20 000, уплачено 5 000, 20 дней -> долг 15 000, неустойка 300
  const d2 = raschetZadolzhennosti([{ mesyac: 'Май', nachislenoKop: 2000000n, uplachenoKop: 500000n, dney: 20 }]);
  assert.equal(d2.vsegoDolg, 1500000n);
  assert.equal(d2.vsegoNeust, 30000n);
});

test('500 случайных случаев: сверка вторым способом и предел доли <= 1/2', () => {
  let seed = 123456789;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };
  for (let i = 0; i < 500; i++) {
    const dohod = BigInt(10000 + (rnd() % 5000000)) * 100n;
    const na = 1 + (rnd() % 4);
    const vsego = na + (rnd() % 3);
    const st = [13n, 15n, 18n, 20n, 22n][rnd() % 5];

    const res = raschetSZarplaty({
      dohodKop: dohod,
      ndflRezhim: String(st),
      deteyAlimenty: na,
      vsegoDetey: vsego,
    });
    assert.equal(res.vPredeleZakona, true);

    const nalog2 = secondRoundDiv(dohod * st, 100n);
    const chistyy2 = dohod - nalog2;
    const [obCh, obZn] = dolyaPoSK(vsego);
    const itogo2 = secondRoundDiv(chistyy2 * obCh * BigInt(na), obZn * BigInt(vsego));

    assert.equal(res.ndfl, nalog2);
    assert.equal(res.itogo, itogo2);
    assert.equal(res.ostatok, chistyy2 - itogo2);
    assert.ok(res.itogo * 2n <= res.chistyy + 1n);
  }
});

test('границы дат и високосный год', () => {
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2026), false);
  assert.equal(visokosnyy(2027), false);
  assert.equal(visokosnyy(2000), true);
  assert.equal(visokosnyy(2100), false);
  assert.equal(dneyVGodu(2024), 366);
  assert.equal(dneyVGodu(2026), 365);
  assert.equal(dneyVMesyace(2024, 2), 29);
  assert.equal(dneyVMesyace(2026, 2), 28);
  assert.equal(razborDaty('29.02.2024') !== null, true);
  assert.equal(razborDaty('29.02.2026'), null);
  assert.equal(dneyMezhdu('01.02.2024', '01.03.2024'), 29);
  assert.equal(dneyMezhdu('01.02.2026', '01.03.2026'), 28);
  assert.equal(dneyMezhdu('10.05.2026', '05.05.2026'), 0);
});

test('разбор ввода и граничные значения', () => {
  assert.equal(razborDeneg(''), null);
  assert.equal(razborDeneg('abc'), null);
  assert.equal(razborDeneg('0'), 0n);
  assert.equal(razborDeneg('-100'), -10000n);
  assert.equal(razborDeneg('18 371,50 руб.'), 1837150n);
  assert.equal(razborDeneg('10000000000000'), null);
  assert.deepEqual(razborKratnosti('0,5'), { ch: 5n, zn: 10n });
  assert.deepEqual(razborKratnosti('1/2'), { ch: 1n, zn: 2n });
  assert.equal(razborKratnosti('1/0'), null);
  assert.equal(formatRub(1837100n), '18\u00a0371\u00a0руб.');
  assert.equal(formatRub(1837150n), '18\u00a0371,50\u00a0руб.');
  assert.equal(ndflMesyac(0n, 'auto').nalog, 0n);
  assert.equal(delitOkrugl(5n, 2n).znach, 3n);
  assert.equal(delitOkrugl(5n, 2n).tochno, false);
});

test('сравнение за год и склонения', () => {
  const dohody = Array(12).fill(8000000n);
  const s = sravnenieZaGod({
    dohodyKop: dohody,
    detey: 1,
    kratnost: { ch: 1n, zn: 1n },
    pmKop: 1962000n,
    ndflRezhim: '13',
  });
  assert.equal(s.summaDolya, 1740000n * 12n);
  assert.equal(s.summaTverd, 1962000n * 12n);
  assert.equal(s.mesT, 12);
  assert.equal(s.mesD, 0);

  assert.equal(sklon(1, 'день', 'дня', 'дней'), 'день');
  assert.equal(sklon(2, 'день', 'дня', 'дней'), 'дня');
  assert.equal(sklon(5, 'день', 'дня', 'дней'), 'дней');
  assert.equal(sklon(11, 'день', 'дня', 'дней'), 'дней');
  assert.equal(sklon(21, 'день', 'дня', 'дней'), 'день');
});
