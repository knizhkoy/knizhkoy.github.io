import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dneyMezhdu,
  formatKoef,
  formatRub,
  naytiKbm,
  naytiKm,
  naytiKs,
  naytiKvs,
  okruglBig,
  polnyhLet,
  raschetKbm,
  raschetOsago,
  raschetVozvrata,
  raznicaRaschetov,
  razobratDatu,
  visokosnyy,
} from '../site/js/engine/osago.js';
import { GORODA_KT, KLASSY_KBM, TABLICA_KM, TABLICA_KS, VIDY_TS } from '../site/js/engine/osago-slova.js';

// Второй независимый способ вычисления вилки ОСАГО (через числа с плавающей точкой и проверку допусков ±1 коп.).
function vtoroySposob(tbKop, kt, kbm, kvs, ko, km, ks) {
  const res = (Number(tbKop) * Number(kt) * Number(kbm) * Number(kvs) * Number(ko) * Number(km) * Number(ks)) / 1e12;
  return BigInt(Math.round(res));
}

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('500 случайных случаев ОСАГО сходятся со вторым способом', () => {
  const rnd = lcg(20261230);
  const goroda = GORODA_KT.filter((g) => g.id !== 'svoy');
  for (let i = 0; i < 500; i++) {
    const vid = VIDY_TS[Math.floor(rnd() * VIDY_TS.length)];
    const gorod = goroda[Math.floor(rnd() * goroda.length)];
    const mosh = 35 + Math.floor(rnd() * 260);
    const srok = [3, 4, 5, 6, 7, 8, 9, 12][Math.floor(rnd() * 8)];
    const bez = rnd() < 0.25;
    const voz1 = 18 + Math.floor(rnd() * 55);
    const st1 = Math.floor(rnd() * Math.min(30, voz1 - 17));
    const kl1 = KLASSY_KBM[Math.floor(rnd() * KLASSY_KBM.length)].id;
    const voz2 = 18 + Math.floor(rnd() * 55);
    const st2 = Math.floor(rnd() * Math.min(30, voz2 - 17));
    const kl2 = KLASSY_KBM[Math.floor(rnd() * KLASSY_KBM.length)].id;

    const r = raschetOsago({
      vidId: vid.id,
      gorodId: gorod.id,
      moshchnost: mosh,
      bezOgranicheniy: bez,
      srokMes: srok,
      voditeli: [
        { imya: 'Коля', vozrast: voz1, stazh: st1, kbmKlass: kl1 },
        { imya: 'Лена', vozrast: voz2, stazh: st2, kbmKlass: kl2 },
      ],
    });
    assert.ok(!r.oshibka, `случай ${i}: ${r.oshibka}`);
    const km = vid.km ? naytiKm(mosh).km : 100n;
    const ks = naytiKs(srok).ks;
    const kbm = bez ? 117n : (naytiKbm(kl1).kbm > naytiKbm(kl2).kbm ? naytiKbm(kl1).kbm : naytiKbm(kl2).kbm);
    const kvs = bez ? 100n : vid.kvs ? (naytiKvs(voz1, st1).kvs > naytiKvs(voz2, st2).kvs ? naytiKvs(voz1, st1).kvs : naytiKvs(voz2, st2).kvs) : 100n;
    const ko = bez ? vid.koBez : 100n;

    const min2 = vtoroySposob(vid.min, gorod.kt, kbm, kvs, ko, km, ks);
    const max2 = vtoroySposob(vid.max, gorod.kt, kbm, kvs, ko, km, ks);
    assert.ok(r.minKop - min2 <= 2n && min2 - r.minKop <= 2n, `случай ${i} min: ${r.minKop} vs ${min2}`);
    assert.ok(r.maxKop - max2 <= 2n && max2 - r.maxKop <= 2n, `случай ${i} max: ${r.maxKop} vs ${max2}`);
    assert.ok(r.minKop <= r.maxKop);
  }
});

test('15 решённых вручную случаев', () => {
  // 1. Москва, B физлицо, 105 л. с. (1,2), 1 год (1,0), 35 лет/стаж 10 (0,94), класс 13 (0,46)
  // min = 1399 * 1,8 * 0,46 * 0,94 * 1 * 1,2 * 1 = 1306,6414848 -> 1306,64 руб. (130664 коп.)
  const c1 = raschetOsago({ vidId: 'b_fiz', gorodId: 'moskva', moshchnost: 105, srokMes: 12, voditeli: [{ vozrast: 35, stazh: 10, kbmKlass: '13' }] });
  assert.equal(c1.minKop, 130664n);
  // max = 8665 * 1,8 * 0,46 * 0,94 * 1,2 = 8092,966968 -> 8092,97 руб.
  assert.equal(c1.maxKop, 809297n);

  // 2. Санкт-Петербург (1,64), без ограничений (КО 3,16, КБМ 1,17, КВС 1), 90 л. с. (1,1), 12 мес.
  const c2 = raschetOsago({ vidId: 'b_fiz', gorodId: 'spb', moshchnost: 90, srokMes: 12, bezOgranicheniy: true });
  assert.equal(c2.ko, 316n);
  assert.equal(c2.kbm, 117n);
  assert.equal(c2.kvs, 100n);
  assert.equal(c2.minKop, okruglBig(139900n * 164n * 117n * 100n * 316n * 110n * 100n, 10n ** 12n));

  // 3. Новосибирск (2,34), новичок 18 лет, стаж 0 (КВС 2,27), класс 3 (1,17), 151 л. с. (1,6), 12 мес.
  const c3 = raschetOsago({ vidId: 'b_fiz', gorodId: 'novosibirsk', moshchnost: 151, srokMes: 12, voditeli: [{ vozrast: 18, stazh: 0, kbmKlass: '3' }] });
  assert.equal(c3.kt, 234n);
  assert.equal(c3.kvs, 227n);
  assert.equal(c3.km, 160n);

  // 4. Волгоград (1,21), 50 л. с. (0,6), 3 мес. (0,5), 60 лет/стаж 20 (0,83), класс 13 (0,46)
  const c4 = raschetOsago({ vidId: 'b_fiz', gorodId: 'volgograd', moshchnost: 50, srokMes: 3, voditeli: [{ vozrast: 60, stazh: 20, kbmKlass: '13' }] });
  assert.equal(c4.km, 60n);
  assert.equal(c4.ks, 50n);
  assert.equal(c4.kvs, 83n);

  // 5–6. Двое водителей: берётся максимум отдельно по КБМ и по КВС.
  const c5 = raschetOsago({
    vidId: 'b_fiz',
    gorodId: 'kazan',
    moshchnost: 115,
    srokMes: 12,
    voditeli: [
      { imya: 'Игорь', vozrast: 45, stazh: 15, kbmKlass: '0' }, // КБМ 2,94, КВС 0,91
      { imya: 'Катя', vozrast: 20, stazh: 1, kbmKlass: '10' }, // КБМ 0,63, КВС 1,92
    ],
  });
  assert.equal(c5.kbm, 294n);
  assert.equal(c5.maxKbmVod.imya, 'Игорь');
  assert.equal(c5.kvs, 192n);
  assert.equal(c5.maxKvsVod.imya, 'Катя');

  // 7–8. Смена города (Казань 1,70 -> Волгоград 1,21) снижает цену.
  const c6 = raschetOsago({ vidId: 'b_fiz', gorodId: 'kazan', moshchnost: 100, srokMes: 12, voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '5' }] });
  const c7 = raschetOsago({ vidId: 'b_fiz', gorodId: 'volgograd', moshchnost: 100, srokMes: 12, voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '5' }] });
  const raz = raznicaRaschetov(c6, c7);
  assert.ok(raz.minRazn < 0n && raz.maxRazn < 0n);

  // 9. Свой КТ
  const c8 = raschetOsago({ vidId: 'b_fiz', gorodId: 'svoy', ktSvoy: '1,35', moshchnost: 100, srokMes: 12, voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '4' }] });
  assert.equal(c8.kt, 135n);

  // 10. Мотоцикл – КМ не применяется (1,00)
  const c9 = raschetOsago({ vidId: 'moto', gorodId: 'perm', moshchnost: 120, srokMes: 6, voditeli: [{ vozrast: 28, stazh: 4, kbmKlass: '4' }] });
  assert.equal(c9.km, 100n);
  assert.equal(c9.ks, 70n);

  // 11–12. Граница мощности: 70 -> 1,0; 71 -> 1,1; 120 -> 1,2; 121 -> 1,4; 150 -> 1,4; 151 -> 1,6
  assert.equal(naytiKm(70).km, 100n);
  assert.equal(naytiKm(71).km, 110n);
  assert.equal(naytiKm(120).km, 120n);
  assert.equal(naytiKm(121).km, 140n);
  assert.equal(naytiKm(150).km, 140n);
  assert.equal(naytiKm(151).km, 160n);

  // 13–15. Переходы КБМ
  assert.equal(raschetKbm('3', 0).sled.id, '4');
  assert.equal(raschetKbm('3', 0).letDo13, 9);
  assert.equal(raschetKbm('13', 0).sled.id, '13');
  assert.equal(raschetKbm('13', 0).letDo13, 0);
  assert.equal(raschetKbm('13', 1).sled.id, '7');
  assert.equal(raschetKbm('M', 0).sled.id, '0');
  assert.equal(raschetKbm('4', 2).sled.id, 'M');
});

test('границы возраста, стажа и дат', () => {
  const na = razobratDatu('2026-12-30');
  assert.equal(polnyhLet(razobratDatu('2004-12-30'), na), 22);
  assert.equal(polnyhLet(razobratDatu('2004-12-31'), na), 21);
  assert.equal(naytiKvs(21, 0).kvs, 227n);
  assert.equal(naytiKvs(22, 0).kvs, 188n);
  assert.equal(naytiKvs(22, 3).kvs, 113n);
  assert.equal(naytiKvs(59, 14).kvs, 90n);
  assert.equal(naytiKvs(59, 15).kvs, 86n);
  assert.equal(naytiKvs(60, 15).kvs, 83n);
  assert.equal(naytiKvs(15, 0), null);
});

test('возврат при досрочном прекращении: обычный год, високосный год и один день', () => {
  // Обычный год (2026: 365 дней)
  assert.equal(visokosnyy(2026), false);
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2028), true);
  assert.equal(visokosnyy(2100), false);

  const v1 = raschetVozvrata({
    cenaRub: '10000',
    dataNachala: '01.01.2026',
    dataKonca: '31.12.2026',
    dataPrekrashcheniya: '30.12.2026',
  });
  assert.equal(v1.vsegoDney, 365);
  assert.equal(v1.ostalosDney, 1);
  // 10000 * 0,77 * 1 / 365 = 21,09589... -> 21,10 руб. (2110 коп.)
  assert.equal(v1.vozvrKop, 2110n);

  // Високосный год (2024: 366 дней)
  const v2 = raschetVozvrata({
    cenaRub: '10000',
    dataNachala: '01.01.2024',
    dataKonca: '31.12.2024',
    dataPrekrashcheniya: '30.12.2024',
  });
  assert.equal(v2.vsegoDney, 366);
  assert.equal(v2.ostalosDney, 1);
  assert.equal(v2.visokosnyy, true);
  // 10000 * 0,77 * 1 / 366 = 21,03825... -> 21,04 руб. (2104 коп.)
  assert.equal(v2.vozvrKop, 2104n);

  // Последний день полиса – остаток 0
  const v3 = raschetVozvrata({
    cenaRub: '12000',
    dataNachala: '01.01.2026',
    dataKonca: '31.12.2026',
    dataPrekrashcheniya: '31.12.2026',
  });
  assert.equal(v3.ostalosDney, 0);
  assert.equal(v3.vozvrKop, 0n);

  // До даты начала
  const v4 = raschetVozvrata({
    cenaRub: '12000',
    dataNachala: '10.01.2026',
    dataKonca: '09.01.2027',
    dataPrekrashcheniya: '05.01.2026',
  });
  assert.equal(v4.doNachala, true);
  assert.equal(v4.vozvrKop, 1200000n);
});

test('форматирование и ошибки ввода', () => {
  assert.equal(formatRub(1234500n, { bezKop: true }), '12\u00a0345\u00a0руб.');
  assert.equal(formatKoef(180n), '1,8');
  assert.equal(formatKoef(180n, { vseDva: true }), '1,80');
  assert.equal(dneyMezhdu(razobratDatu('2026-01-01'), razobratDatu('2026-01-02')), 1);
  assert.ok(raschetOsago({ vidId: 'b_fiz', gorodId: 'moskva', moshchnost: -5, srokMes: 12, voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '3' }] }).oshibka);
  assert.ok(raschetOsago({ vidId: 'b_fiz', gorodId: 'svoy', ktSvoy: 'abc', moshchnost: 100, srokMes: 12, voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '3' }] }).oshibka);
  assert.ok(raschetOsago({ vidId: 'b_fiz', gorodId: 'moskva', moshchnost: 100, srokMes: 12, tbMin: '9000', tbMax: '5000', voditeli: [{ vozrast: 30, stazh: 5, kbmKlass: '3' }] }).oshibka);
  assert.equal(TABLICA_KM.length, 6);
  assert.equal(TABLICA_KS.length, 8);
});
