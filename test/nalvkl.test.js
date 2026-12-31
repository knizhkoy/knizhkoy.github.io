// Проверка движка налога на проценты по вкладам: 500 случайных случаев вторым способом,
// 15 ручных примеров, високосный год, выплата 31 декабря, границы пределов.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dneyVGodu,
  formatBp,
  formatData,
  formatRub,
  okruglBig,
  okruglRubli,
  parseData,
  parseRub,
  parseStavkaBp,
  rasschitatLimit,
  rasschitatNaDvoih,
  rasschitatNalog,
  rasschitatVklad,
  slovoDney,
  sravnitVyplaty,
  visokosnyy,
} from '../site/js/engine/nalvkl.js';

let z = 17;
const sl = (n) => {
  z = (z * 1103515245 + 12345) % 2147483648;
  return Math.floor((z / 2147483648) * n);
};

// Независимый второй способ расчёта налога (обычная арифметика в копейках).
function vtoroySposob(god, sumList, bp, nerez) {
  const limit = Math.floor((100000000 * bp) / 10000);
  const porog = god <= 2024 ? 500000000 : 240000000;
  let uch = 0;
  for (const [sum, iskl] of sumList) {
    if (!iskl) uch += sum;
  }
  const obl = Math.max(0, uch - limit);
  let nal = 0;
  if (nerez) {
    nal = Math.floor((obl * 15 * 2 + 100) / 200);
  } else {
    const c13 = Math.min(obl, porog);
    const c15 = Math.max(0, obl - porog);
    nal = Math.floor((c13 * 13 * 2 + 100) / 200) + Math.floor((c15 * 15 * 2 + 100) / 200);
  }
  return Math.floor((nal * 2 + 100) / 200) * 100;
}

test('500 случайных случаев вторым способом', () => {
  const goda = [2023, 2024, 2025, 2026, 2027];
  const stavki = [1500, 1600, 2100, 1400, 1650];
  for (let i = 0; i < 500; i++) {
    const god = goda[sl(goda.length)];
    const bp = god === 2027 ? stavki[sl(stavki.length)] : { 2023: 1500, 2024: 2100, 2025: 2100, 2026: 1600 }[god];
    const nerez = sl(5) === 0;
    const count = 1 + sl(6);
    const vklady = [];
    const list2 = [];
    for (let j = 0; j < count; j++) {
      const rub = sl(1200000);
      const kop = sl(100);
      const sum = BigInt(rub) * 100n + BigInt(kop);
      const tipIdx = sl(10);
      const tip = tipIdx === 0 ? 'malo1' : tipIdx === 1 ? 'eskrou' : 'obychnyy';
      vklady.push({ nazv: `Вклад ${j + 1}`, procentyKop: sum, tip });
      list2.push([rub * 100 + kop, tip !== 'obychnyy']);
    }
    const r = rasschitatNalog({ god, vklady, stavkaCbBp: bp, nerezident: nerez });
    const zhd = BigInt(vtoroySposob(god, list2, bp, nerez));
    assert.equal(r.nalogRubKop, zhd, `случай ${i}, god=${god}, bp=${bp}, nerez=${nerez}`);
  }
});

test('15 случаев, решённых вручную', () => {
  const sluchai = [
    // [god, summaRub, tip, nerez, ozhdOblRub, ozhdNalogRub]
    [2023, 150000, 'obychnyy', false, 0, 0],
    [2023, 200000, 'obychnyy', false, 50000, 6500],
    [2024, 210000, 'obychnyy', false, 0, 0],
    [2024, 310000, 'obychnyy', false, 100000, 13000],
    [2025, 200000, 'obychnyy', false, 0, 0],
    [2025, 210000, 'obychnyy', false, 0, 0],
    [2025, 270000, 'obychnyy', false, 60000, 7800],
    [2025, 300000, 'obychnyy', false, 90000, 11700],
    [2025, 380000, 'obychnyy', false, 170000, 22100],
    [2025, 2610000, 'obychnyy', false, 2400000, 312000],
    [2025, 2710000, 'obychnyy', false, 2500000, 327000],
    [2026, 160000, 'obychnyy', false, 0, 0],
    [2026, 260000, 'obychnyy', false, 100000, 13000],
    [2025, 310000, 'obychnyy', true, 100000, 15000],
    [2025, 500000, 'malo1', false, 0, 0],
  ];
  assert.equal(sluchai.length, 15);
  for (const [god, sumRub, tip, nerez, ozhdObl, ozhdNal] of sluchai) {
    const r = rasschitatNalog({
      god,
      vklady: [{ nazv: 'Тест', procentyKop: BigInt(sumRub) * 100n, tip }],
      nerezident: nerez,
    });
    assert.equal(r.oblagaetsyaKop, BigInt(ozhdObl) * 100n, `облагаемая ${god} ${sumRub}`);
    assert.equal(r.nalogRubKop, BigInt(ozhdNal) * 100n, `налог ${god} ${sumRub}`);
  }
});

test('границы пределов и округление до рублей', () => {
  // Ровно 2 400 000 руб. налоговой базы в 2025: 13% = 312 000 руб.
  const r1 = rasschitatNalog({
    god: 2025,
    vklady: [{ nazv: 'А', procentyKop: 261000000n, tip: 'obychnyy' }],
  });
  assert.equal(r1.nalog13Kop, 31200000n);
  assert.equal(r1.nalog15Kop, 0n);

  // На 100 руб. сверх порога 2 400 000: +15 руб.
  const r2 = rasschitatNalog({
    god: 2025,
    vklady: [{ nazv: 'А', procentyKop: 261010000n, tip: 'obychnyy' }],
  });
  assert.equal(r2.nalog15Kop, 1500n);
  assert.equal(r2.nalogRubKop, 31201500n);

  // В 2024 порог был 5 000 000 руб.
  const r3 = rasschitatNalog({
    god: 2024,
    vklady: [{ nazv: 'А', procentyKop: 521000000n, tip: 'obychnyy' }],
  });
  assert.equal(r3.nalog15Kop, 0n);
  assert.equal(r3.nalogRubKop, 65000000n);

  // Округление до рублей: 49 коп. вниз, 50 коп. вверх
  assert.equal(okruglRubli(10049n), 10000n);
  assert.equal(okruglRubli(10050n), 10100n);
  assert.equal(okruglBig(13n, 2n), 7n);
});

test('високосный год и выплата 31 декабря', () => {
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2025), false);
  assert.equal(visokosnyy(2026), false);
  assert.equal(dneyVGodu(2024), 366);
  assert.equal(dneyVGodu(2025), 365);

  // Вклад на 1 год внутри високосного 2024: с 01.01.2024 по 31.12.2024 (365 дн. разницы)
  const v24 = rasschitatVklad({
    summaKop: 100000000n, // 1 000 000 руб.
    stavkaBp: 1830, // 18,3%
    dataStart: '01.01.2024',
    dataEnd: '31.12.2024',
    vyplata: 'konec',
  });
  assert.equal(v24.dneyVsego, 365);
  assert.equal(v24.poGodam.length, 1);
  assert.equal(v24.poGodam[0].god, 2024);

  // Выплата 31 декабря 2025 относится к 2025 году, а 01 января 2026 – к 2026
  const vDec = rasschitatVklad({
    summaKop: 100000000n,
    stavkaBp: 2000,
    dataStart: '31.12.2024',
    dataEnd: '31.12.2025',
    vyplata: 'konec',
  });
  assert.equal(vDec.poGodam[0].god, 2025);
  assert.equal(vDec.vsegoProcentovKop, 20000000n); // ровно 200 000 руб.

  const vJan = rasschitatVklad({
    summaKop: 100000000n,
    stavkaBp: 2000,
    dataStart: '01.01.2025',
    dataEnd: '01.01.2026',
    vyplata: 'konec',
  });
  assert.equal(vJan.poGodam[0].god, 2026);
});

test('сравнение ежемесячной выплаты и выплаты в конце, вклад на двоих', () => {
  // 2 000 000 руб. под 18% с 01.07.2025 по 01.07.2026
  const s = sravnitVyplaty({
    summaKop: 200000000n,
    stavkaBp: 1800,
    dataStart: '01.07.2025',
    dataEnd: '01.07.2026',
  });
  assert.ok(!s.oshibka);
  assert.equal(s.vkladKonec.poGodam.length, 1);
  assert.equal(s.vkladKonec.poGodam[0].god, 2026);
  assert.equal(s.vkladMesyac.poGodam.length, 2);
  // При разбивке на 2025 и 2026 используются два необлагаемых лимита (210k и 160k)
  assert.ok(s.nalogMesyacKop < s.nalogKonecKop);

  // Вклад на ребёнка / на двоих
  const d = rasschitatNaDvoih({
    god: 2025,
    procenty1Kop: 20000000n, // 200 000
    procenty2Kop: 18000000n, // 180 000
  });
  assert.equal(d.nalogRazdelnoKop, 0n);
  assert.equal(d.vmeste.nalogRubKop, 2210000n); // (380k - 210k) * 13% = 22 100
  assert.equal(d.raznicaKop, 2210000n);
});

test('разбор ввода и форматирование', () => {
  assert.equal(parseRub('125 000,50'), 12500050n);
  assert.equal(parseRub('210000'), 21000000n);
  assert.equal(parseRub(''), null);
  assert.equal(parseRub('abc'), null);
  assert.equal(parseStavkaBp('16,5'), 1650);
  assert.equal(parseStavkaBp('14.25'), 1425);
  assert.equal(parseStavkaBp('150'), null);
  assert.equal(formatBp(1650), '16,5%');
  assert.equal(formatBp(1400), '14%');
  assert.equal(formatRub(21000000n), '210\u00a0000\u00a0руб.');
  assert.equal(formatRub(1234567n), '12\u00a0345,67\u00a0руб.');
  assert.equal(formatData(parseData('31.12.2026')), '31.12.2026');
  assert.equal(parseData('29.02.2025'), null);
  assert.ok(parseData('29.02.2024') !== null);
  assert.equal(rasschitatLimit(1600), 16000000n);
  assert.equal(slovoDney(1), 'день');
  assert.equal(slovoDney(3), 'дня');
  assert.equal(slovoDney(11), 'дней');
  assert.equal(slovoDney(21), 'день');
});
