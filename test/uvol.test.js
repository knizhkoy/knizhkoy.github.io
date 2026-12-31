import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isRabochiyDen,
  NORMA_2026,
  NORMA_2027,
  parseDec,
  parseRubKop,
  posledniyDen,
  rabochihDneyVMesyace,
  raschetNdfl,
  raschetUvolneniya,
  raschetZaderzhki,
  stazhOtpuska,
  tablicaDneyPoMesyacam,
} from '../site/js/engine/uvol.js';

// Независимая проверка вторым способом (Number) для 320 случайных случаев.
function nezavisimyyRaschet(okladRub, otrab, norma, vsegoMes, ispDney, godDohodRub, prichina) {
  const sdz = Math.round((okladRub / 29.3) * 100) / 100;
  const zp = Math.round(((okladRub * otrab) / norma) * 100) / 100;
  const gody = Math.floor(vsegoMes / 12);
  const ostM = vsegoMes % 12;
  const polozh = vsegoMes === 0 ? 0 : (ostM === 11 ? (gody + 1) * 28 : gody * 28 + (ostM * 28) / 12);
  const kKomp = Math.max(0, polozh - ispDney);
  const komp = kKomp > 0 ? Math.round(sdz * kKomp * 100) / 100 : 0;
  const posobie = prichina === 'sokraschenie' ? okladRub : 0;
  const baza = zp + komp;
  const ndfl = ndflAlt(baza, godDohodRub);
  const avansDney = Math.max(0, ispDney - polozh);
  const dolgPolnyy = avansDney > 0 ? Math.round(sdz * avansDney * 100) / 100 : 0;
  const doUderzh = zp + komp + posobie - ndfl;
  const maxUderzh = prichina === 'sokraschenie' ? 0 : Math.round(Math.max(0, doUderzh) * 0.2 * 100) / 100;
  const uderzh = prichina === 'sokraschenie' ? 0 : Math.min(dolgPolnyy, maxUderzh);
  const kVyplate = Math.round((doUderzh - uderzh) * 100) / 100;
  return { sdz, zp, komp, posobie, ndfl, uderzh, kVyplate };
}

function ndflAlt(baza, start) {
  const brackets = [
    [2400000, 0.13],
    [5000000, 0.15],
    [20000000, 0.18],
    [50000000, 0.20],
    [Infinity, 0.22],
  ];
  let prev = 0;
  let tax = 0;
  const end = start + baza;
  for (const [lim, rate] of brackets) {
    const a = Math.max(start, prev);
    const b = Math.min(end, lim);
    if (b > a) tax += (b - a) * rate;
    if (end <= lim) break;
    prev = lim;
  }
  return Math.round(tax);
}

test('Производственный календарь 2026 и 2027: ровно 247 рабочих дней', () => {
  assert.equal(NORMA_2026.reduce((a, b) => a + b, 0), 247);
  assert.equal(NORMA_2027.reduce((a, b) => a + b, 0), 247);
  for (let m = 1; m <= 12; m++) {
    assert.equal(rabochihDneyVMesyace(2026, m), NORMA_2026[m - 1]);
    assert.equal(rabochihDneyVMesyace(2027, m), NORMA_2027[m - 1]);
  }
  assert.equal(isRabochiyDen('2026-01-09'), false);
  assert.equal(isRabochiyDen('2026-12-31'), false);
  assert.equal(isRabochiyDen('2027-02-20'), true);
  assert.equal(isRabochiyDen('2027-02-22'), false);
  assert.equal(isRabochiyDen('2027-11-05'), false);
});

test('12 решённых вручную случаев: стаж, округление, НДФЛ, сокращение, долг, сроки, ст. 236', () => {
  // 1. Ровно 11 месяцев = полный отпуск 28 дней (п. 28 Правил № 169)
  const s1 = stazhOtpuska('2026-01-01', '2026-11-30');
  assert.equal(s1.vsegoMes, 11);
  assert.equal(s1.polnyyGodZa11, true);
  assert.equal(Number(s1.polozhenoNum) / Number(s1.polozhenoDen), 28);

  // 2. Половина месяца (15 дней) округляется до полного месяца
  const s2 = stazhOtpuska('2026-03-01', '2026-03-15');
  assert.equal(s2.polnMes, 0);
  assert.equal(s2.ostDney, 15);
  assert.equal(s2.vsegoMes, 1);

  // 3. Меньше половины месяца (14 дней) – компенсации нет
  const s3 = stazhOtpuska('2026-03-01', '2026-03-14');
  assert.equal(s3.vsegoMes, 0);
  assert.equal(s3.menyePolovinyMesyaca, true);
  assert.equal(s3.polozhenoNum, 0n);

  // 4. НДФЛ 13 % с округлением до рубля (10 000 * 0.13 = 1 300)
  assert.equal(raschetNdfl(1000000n, 0n), 130000n);
  // 100,01 * 0.13 = 13.0013 -> 13 руб.; 104 * 0.13 = 13.52 -> 14 руб.
  assert.equal(raschetNdfl(10400n, 0n), 1400n);

  // 5. Переход шкалы НДФЛ через 2 400 000 руб.
  // Доход до: 2 350 000, новая сумма: 100 000 -> 50 000 * 13% (6 500) + 50 000 * 15% (7 500) = 14 000 руб.
  assert.equal(raschetNdfl(10000000n, 235000000n), 1400000n);

  // 6. Сокращение: пособие за 1-й месяц без НДФЛ, удержание за отпуск вперёд запрещено
  const r6 = raschetUvolneniya({
    priem: '2026-09-01',
    uvol: '2026-10-31',
    prichina: 'sokraschenie',
    sposob: 'oklad',
    okladKop: 5860000n, // 58 600 руб. -> СДЗ ровно 2 000 руб.
    ispolzovanoNum: 14n,
    ispolzovanoDen: 1n,
    otrabotanoDney: 22,
    normaDney: 22,
  });
  assert.equal(r6.effectiveSdzKop, 200000n);
  assert.equal(r6.vyhodnoePosobieKop, 5860000n);
  assert.equal(r6.uderzhanieZapresheno, true);
  assert.equal(r6.uderzhanieKop, 0n);

  // 7. Отпуск взят вперёд (долг) по собственному желанию: удержание не больше 20 % после НДФЛ
  const r7 = raschetUvolneniya({
    priem: '2026-09-01',
    uvol: '2026-09-30',
    prichina: 'zhelanie',
    sposob: 'oklad',
    okladKop: 2930000n, // СДЗ ровно 1 000 руб.
    ispolzovanoNum: 28n,
    ispolzovanoDen: 1n,
    otrabotanoDney: 22,
    normaDney: 22,
  });
  // ЗП = 29 300, НДФЛ = 3 809, до удержания = 25 491, лимит 20% = 5 098,20
  assert.equal(r7.ndflKop, 380900n);
  assert.equal(r7.maxUderzhanieKop, 509820n);
  assert.equal(r7.uderzhanieKop, 509820n);

  // 8. Оплата за неполный месяц 2026 (март: 21 раб. день)
  const r8 = raschetUvolneniya({
    priem: '2025-03-01',
    uvol: '2026-03-16',
    prichina: 'zhelanie',
    sposob: 'oklad',
    okladKop: 6300000n, // 63 000 руб. / 21 * 10 = 30 000 руб.
    ispolzovanoNum: 28n,
    ispolzovanoDen: 1n,
    otrabotanoDney: 10,
    normaDney: 21,
  });
  assert.equal(r8.zarplataKop, 3000000n);

  // 9. Оплата за февраль 2027 (19 раб. дней)
  assert.equal(rabochihDneyVMesyace(2027, 2), 19);

  // 10. Последний день при предупреждении за 2 недели (перенос с субботы 2026-05-09 и воскресенья на вторник 2026-05-12)
  const d10 = posledniyDen('2026-04-25', '14');
  assert.equal(d10.raschetIso, '2026-05-09');
  assert.equal(d10.perenos, true);
  assert.equal(d10.itogIso, '2026-05-12');

  // 11. Последний день: 3 дня (испытательный) и 1 месяц (руководитель)
  assert.equal(posledniyDen('2026-06-01', '3').itogIso, '2026-06-04');
  assert.equal(posledniyDen('2026-01-31', '30').itogIso, '2026-03-02'); // 28 фев 2026 – суббота -> перенос на понедельник 2 марта

  // 12. Компенсация за задержку выплат (ст. 236 ТК РФ):
  // 150 000 руб. × 15% × (1/150) × 10 дн. = 1 500 руб.
  const z12 = raschetZaderzhki(15000000n, 10, 1n, 150n, 1500n, 100n);
  assert.equal(z12.kompensaciyaKop, 150000n);
  assert.equal(z12.vDenKop, 15000n);
});

test('320 случайных случаев: сверка движка со вторым независимым способом', () => {
  // Простой воспроизводимый генератор (LCG)
  let seed = 20261230;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const prichiny = ['zhelanie', 'soglashenie', 'sokraschenie', 'konec'];

  for (let i = 0; i < 320; i++) {
    const okladRub = Math.floor(30000 + rand() * 350000);
    const norma = [15, 19, 20, 21, 22, 23][Math.floor(rand() * 6)];
    const otrab = Math.floor(rand() * (norma + 1));
    const vsegoMes = Math.floor(rand() * 36); // 0..35 мес.
    const ispDney = Math.floor(rand() * 40);
    const godDohodRub = rand() < 0.35 ? Math.floor(rand() * 6000000) : 0;
    const prichina = prichiny[Math.floor(rand() * prichiny.length)];

    // Конструируем даты ровно на vsegoMes полных месяцев
    const startY = 2023;
    const startM = 1;
    const totalM = startY * 12 + (startM - 1) + vsegoMes;
    const endY = Math.floor(totalM / 12);
    const endM = (totalM % 12) + 1;
    // Для vsegoMes === 0 берём 5 дней
    const priem = `${startY}-01-01`;
    const uvol = vsegoMes === 0
      ? '2023-01-05'
      : (() => {
        const dt = new Date(Date.UTC(endY, endM - 1, 1) - 86400000);
        return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
      })();

    const eng = raschetUvolneniya({
      priem,
      uvol,
      prichina,
      sposob: 'oklad',
      okladKop: BigInt(okladRub) * 100n,
      ispolzovanoNum: BigInt(ispDney),
      ispolzovanoDen: 1n,
      otrabotanoDney: otrab,
      normaDney: norma,
      godovoyDohodKop: BigInt(godDohodRub) * 100n,
    });
    assert.ok(!eng.oshibka, `Ошибка в случае ${i}: ${eng.oshibka}`);
    const alt = nezavisimyyRaschet(okladRub, otrab, norma, vsegoMes, ispDney, godDohodRub, prichina);

    assert.ok(Math.abs(Number(eng.effectiveSdzKop) / 100 - alt.sdz) <= 0.01, `SDZ ${i}`);
    assert.ok(Math.abs(Number(eng.zarplataKop) / 100 - alt.zp) <= 0.01, `ZP ${i}`);
    assert.ok(Math.abs(Number(eng.kompensaciyaKop) / 100 - alt.komp) <= 0.05, `Komp ${i}`);
    assert.equal(Number(eng.vyhodnoePosobieKop) / 100, alt.posobie, `Posobie ${i}`);
    assert.ok(Math.abs(Number(eng.ndflKop) / 100 - alt.ndfl) <= 1, `NDFL ${i}`);
    assert.ok(Math.abs(Number(eng.uderzhanieKop) / 100 - alt.uderzh) <= 0.05, `Uderzh ${i}`);
    assert.ok(Math.abs(Number(eng.kVyplateKop) / 100 - alt.kVyplate) <= 1.05, `KVyplate ${i}`);
  }
});

test('Разбор строк и таблица дней по месяцам', () => {
  assert.equal(parseRubKop('50 000,50'), 5000050n);
  assert.equal(parseRubKop('1234.5'), 123450n);
  assert.equal(parseRubKop('abc'), null);
  assert.deepEqual(parseDec('14,5'), { num: 145n, den: 10n });
  const t = tablicaDneyPoMesyacam(28);
  assert.equal(t.length, 12);
  assert.equal(t[10].num, 28n);
  assert.equal(t[10].den, 1n);
});
