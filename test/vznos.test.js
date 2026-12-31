import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dataVChislo,
  delitOkrugl,
  dneyVMesyace,
  formatDatu,
  formatRub,
  perevodVyhodnogo,
  pribavitDni,
  raschetOsvobozhdeniya,
  raschetPoChastyam,
  raschetUmensheniya,
  raschetVznosov,
  razobratDatu,
  razobratSumu,
  sklonenie,
  STAVKI_PO_GODAM,
  visokosnyy,
} from '../site/js/engine/vznos.js';

// Второй независимый способ расчёта для перекрёстной проверки 500 случайных случаев.
function vtoroySposob(god, reg, zak, dohodKop) {
  const st = STAVKI_PO_GODAM[god] ?? STAVKI_PO_GODAM[2026];
  const fiks = Number(st.fiksKop);
  const start = Date.UTC(reg.g, reg.m - 1, reg.d);
  const end = Date.UTC(zak.g, zak.m - 1, zak.d);
  const yStart = Date.UTC(god, 0, 1);
  const yEnd = Date.UTC(god, 11, 31);
  const a = Math.max(start, yStart);
  const b = Math.min(end, yEnd);

  let polnyh = 0;
  let nepolnKop = 0n;
  if (a <= b) {
    for (let m = 0; m < 12; m++) {
      const dm = new Date(Date.UTC(god, m + 1, 0)).getUTCDate();
      const ms = Date.UTC(god, m, 1);
      const me = Date.UTC(god, m, dm);
      const lo = Math.max(a, ms);
      const hi = Math.min(b, me);
      if (lo > hi) continue;
      const d = Math.round((hi - lo) / 86400000) + 1;
      if (d === dm) polnyh++;
      else nepolnKop += BigInt(Math.floor((fiks * d * 2 + 12 * dm) / (2 * 12 * dm)));
    }
  }
  const fiksItogo = a === yStart && b === yEnd
    ? st.fiksKop
    : BigInt(Math.floor((fiks * polnyh * 2 + 12) / 24)) + nepolnKop;
  const prev = dohodKop > st.porogKop ? dohodKop - st.porogKop : 0n;
  const dopRaw = prev > 0n ? (prev + 50n) / 100n : 0n;
  const dop = dopRaw > st.predelDopKop ? st.predelDopKop : dopRaw;
  return { fiksItogo, dop, itogo: fiksItogo + dop };
}

test('Официальные ставки 2026 и 2027 года (ст. 430 НК РФ)', () => {
  assert.equal(STAVKI_PO_GODAM[2026].fiksKop, 5739000n);
  assert.equal(STAVKI_PO_GODAM[2026].porogKop, 30000000n);
  assert.equal(STAVKI_PO_GODAM[2026].predelDopKop, 32181800n);
  assert.equal(STAVKI_PO_GODAM[2027].fiksKop, 6115400n);
  assert.equal(STAVKI_PO_GODAM[2027].porogKop, 30000000n);
  assert.equal(STAVKI_PO_GODAM[2027].predelDopKop, 34292300n);
});

test('20 решённых вручную случаев', () => {
  const cases = [
    // [god, reg, zak, dohodRub, expFiksKop, expDopKop]
    [2026, null, null, 0, 5739000n, 0n],
    [2026, null, null, 300000, 5739000n, 0n],
    [2026, null, null, 300001, 5739000n, 1n],
    [2026, null, null, 400000, 5739000n, 100000n],
    [2026, null, null, 1000000, 5739000n, 700000n],
    [2026, null, null, 2500000, 5739000n, 2200000n],
    [2026, null, null, 32481800, 5739000n, 32181800n],
    [2026, null, null, 50000000, 5739000n, 32181800n],
    [2027, null, null, 0, 6115400n, 0n],
    [2027, null, null, 300000, 6115400n, 0n],
    [2027, null, null, 1300000, 6115400n, 1000000n],
    [2027, null, null, 34592300, 6115400n, 34292300n],
    [2027, null, null, 60000000, 6115400n, 34292300n],
    // 6 полных месяцев 2026: 57390 / 12 * 6 = 28695,00
    [2026, '01.07.2026', '31.12.2026', 0, 2869500n, 0n],
    // 6 полных месяцев 2027: 61154 / 12 * 6 = 30577,00
    [2027, '01.01.2027', '30.06.2027', 0, 3057700n, 0n],
    // 1 полный месяц январь 2026: 57390 / 12 = 4782,50
    [2026, '01.01.2026', '31.01.2026', 0, 478250n, 0n],
    // 3 полных месяца (1 квартал) 2026: 57390 / 4 = 14347,50
    [2026, '01.01.2026', '31.03.2026', 0, 1434750n, 0n],
    // 3 полных месяца (1 квартал) 2027: 61154 / 4 = 15288,50
    [2027, '01.01.2027', '31.03.2027', 0, 1528850n, 0n],
    // ИП закрыто до начала 2026 года
    [2026, '01.01.2024', '31.12.2025', 0, 0n, 0n],
    // ИП открыто после окончания 2026 года
    [2026, '01.01.2027', null, 0, 0n, 0n],
  ];

  for (const [god, reg, zak, dohod, expFiks, expDop] of cases) {
    const r = raschetVznosov({ god, dataReg: reg, dataZak: zak, dohod: BigInt(dohod) * 100n });
    assert.equal(r.oshibka, undefined);
    assert.equal(r.fiksItogoKop, expFiks, `fiks mismatch for ${god} ${reg}..${zak}`);
    assert.equal(r.dopItogoKop, expDop, `dop mismatch for ${god} dohod=${dohod}`);
    assert.equal(r.itogoKop, expFiks + expDop);
  }
});

test('500 случайных случаев перекрёстной проверкой вторым способом', () => {
  // Детерминированный генератор (LCG) для воспроизводимости.
  let seed = 20261230;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  for (let i = 0; i < 500; i++) {
    const god = rnd() < 0.5 ? 2026 : 2027;
    const m1 = int(1, 12);
    const d1 = int(1, dneyVMesyace(god, m1));
    const m2 = int(m1, 12);
    const d2 = int(m1 === m2 ? d1 : 1, dneyVMesyace(god, m2));
    const reg = { g: god, m: m1, d: d1 };
    const zak = { g: god, m: m2, d: d2 };
    const dohodKop = BigInt(int(0, 45000000)) * 100n + BigInt(int(0, 99));

    const r1 = raschetVznosov({ god, dataReg: reg, dataZak: zak, dohod: dohodKop });
    const r2 = vtoroySposob(god, reg, zak, dohodKop);

    assert.equal(r1.oshibka, undefined);
    assert.equal(r1.fiksItogoKop, r2.fiksItogo, `iter ${i} fiks`);
    assert.equal(r1.dopItogoKop, r2.dop, `iter ${i} dop`);
    assert.equal(r1.itogoKop, r2.itogo, `iter ${i} itogo`);
  }
});

test('Високосный год (29 февраля 2028) и один день работы', () => {
  assert.equal(visokosnyy(2028), true);
  assert.equal(visokosnyy(2026), false);
  assert.equal(dneyVMesyace(2028, 2), 29);

  // Ровно один день 29.02.2028
  const r29 = raschetVznosov({
    god: 2028,
    dataReg: '29.02.2028',
    dataZak: '29.02.2028',
    dohod: 0n,
    fiksKop: 6115400n,
  });
  assert.equal(r29.vsegoDney, 1);
  assert.equal(r29.polnyh, 0);
  assert.equal(r29.fiksItogoKop, delitOkrugl(6115400n, 12n * 29n));

  // Один день 15.05.2026
  const r1 = raschetVznosov({ god: 2026, dataReg: '15.05.2026', dataZak: '15.05.2026', dohod: 0n });
  assert.equal(r1.vsegoDney, 1);
  assert.equal(r1.fiksItogoKop, delitOkrugl(5739000n, 12n * 31n));
});

test('Перенос сроков с выходного и срок 15 дней при закрытии', () => {
  const r2026 = raschetVznosov({ god: 2026, dohod: 0n });
  assert.equal(formatDatu(r2026.srokFiks.itog), '28.12.2026');
  assert.equal(formatDatu(r2026.srokDop.itog), '01.07.2027');

  // 01.07.2028 – суббота -> переносится на понедельник 03.07.2028
  const r2027 = raschetVznosov({ god: 2027, dohod: 0n });
  assert.equal(formatDatu(r2027.srokFiks.itog), '28.12.2027');
  assert.equal(r2027.srokDop.pereneseno, true);
  assert.equal(formatDatu(r2027.srokDop.itog), '03.07.2028');

  // Закрытие 10.03.2026 -> +15 дней = 25.03.2026 (среда)
  const rZak = raschetVznosov({ god: 2026, dataReg: '01.01.2026', dataZak: '10.03.2026', dohod: 0n });
  assert.equal(rZak.zakrytVGodu, true);
  assert.equal(formatDatu(rZak.srokFiks.itog), '25.03.2026');
});

test('Помощник 2: уменьшение налога УСН «доходы» без и с работниками', () => {
  const bez = raschetUmensheniya({
    kvartaly: [1500000n, 2000000n, 1500000n, 3000000n],
    vznosy: 5739000n,
    sRabotnikami: false,
  });
  assert.equal(bez.vsegoNalogKop, 8000000n);
  assert.equal(bez.vsegoUmenshenoKop, 5739000n);
  assert.equal(bez.vsegoKUplateKop, 2261000n);
  assert.equal(bez.neIspolzovanoKop, 0n);

  const sRab = raschetUmensheniya({
    kvartaly: [1500000n, 2000000n, 1500000n, 3000000n],
    vznosy: 5739000n,
    sRabotnikami: true,
  });
  assert.equal(sRab.vsegoUmenshenoKop, 4000000n); // ровно 50 % от 80 000
  assert.equal(sRab.vsegoKUplateKop, 4000000n);
  assert.equal(sRab.neIspolzovanoKop, 1739000n);
});

test('Помощник 3: разделение платежей по месяцам и кварталам', () => {
  const kv = raschetPoChastyam({ summa: 5739000n, period: 'kvartal' });
  assert.equal(kv.chastey, 4);
  assert.equal(kv.spiski.reduce((s, x) => s + x.summaKop, 0n), 5739000n);

  const mes = raschetPoChastyam({ summa: 6115400n, period: 'mesyac' });
  assert.equal(mes.chastey, 12);
  assert.equal(mes.spiski.reduce((s, x) => s + x.summaKop, 0n), 6115400n);
});

test('Помощник 4: освобождение от фиксированных взносов', () => {
  const o = raschetOsvobozhdeniya({
    god: 2026,
    nachalo: '01.01.2026',
    konec: '30.06.2026',
    prichina: 'rebenok',
  });
  assert.equal(o.polnyhMes, 6);
  assert.equal(o.umenshenieKop, 2869500n);
  assert.equal(o.kUplateKop, 2869500n);
});

test('Валидация и разбор ввода: пусто, минус, запятая, дробь, огромное число', () => {
  assert.equal(razobratSumu(''), null);
  assert.equal(razobratSumu('1 250 000,50 руб.'), 125000050n);
  assert.equal(razobratSumu('1/2'), 50n);
  assert.equal(razobratSumu('-500'), -50000n);
  assert.equal(razobratSumu('999999999999'), 99999999999900n);

  assert.ok(raschetVznosov({ god: 2026, dohod: 'abc' }).oshibka);
  assert.ok(raschetVznosov({ god: 2026, dohod: -100n }).oshibka);
  assert.ok(raschetVznosov({ god: 2026, dataReg: '10.05.2026', dataZak: '01.05.2026' }).oshibka);
  assert.equal(razobratDatu('32.01.2026'), null);
  assert.equal(razobratDatu('29.02.2026'), null);
  assert.ok(razobratDatu('29.02.2028'));
});

test('Форматирование, склонения и даты', () => {
  assert.equal(formatRub(5739000n), '57\u00a0390 руб.');
  assert.equal(formatRub(5739050n), '57\u00a0390,50 руб.');
  assert.equal(sklonenie(1, 'день', 'дня', 'дней'), 'день');
  assert.equal(sklonenie(2, 'день', 'дня', 'дней'), 'дня');
  assert.equal(sklonenie(5, 'день', 'дня', 'дней'), 'дней');
  assert.equal(sklonenie(11, 'день', 'дня', 'дней'), 'дней');
  assert.equal(dataVChislo(pribavitDni(razobratDatu('31.12.2026'), 1)), dataVChislo(razobratDatu('01.01.2027')));
  assert.equal(perevodVyhodnogo(razobratDatu('01.07.2028')).pereneseno, true);
});
