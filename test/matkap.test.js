// Автотесты калькулятора материнского капитала (без чтения podklyuchenie.json и sborka/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  INDEKSACIYA,
  POROG_OSTATKA_KOP,
  SLUCHAI_30,
  SUMMA_2026,
  SUMMY_PO_GODAM,
  VOPROSY_BANK,
  annuitetKop,
  filtrSluchaev,
  formatRub,
  ipoteka,
  ostatok,
  parseChislo,
  parseRub,
  polozheno,
  proveritBank,
  sklonenie,
} from '../site/js/engine/matkap.js';

test('суммы 2026 года сверены со второй таблицей и доплатой', () => {
  assert.equal(SUMMA_2026.pervyy, 72892190);
  assert.equal(SUMMA_2026.vtoroy, 96324317);
  assert.equal(SUMMA_2026.doplata, 23432127);
  assert.equal(SUMMA_2026.pervyy + SUMMA_2026.doplata, SUMMA_2026.vtoroy);
  // Проверка пересчёта 2025 -> 2026 по коэффициенту 1,056
  const y2025 = SUMMY_PO_GODAM.find((x) => x.god === 2025);
  assert.equal(Math.round((y2025.pervyy * 1056) / 1000), SUMMA_2026.pervyy);
  assert.equal(Math.round((y2025.vtoroy * 1056) / 1000), SUMMA_2026.vtoroy);
});

test('последовательная индексация 2020–2026 совпадает с таблицей СФР', () => {
  let p = SUMMY_PO_GODAM.find((x) => x.god === 2020).pervyy;
  let v = SUMMY_PO_GODAM.find((x) => x.god === 2020).vtoroy;
  for (const idx of INDEKSACIYA) {
    p = Math.round((p * idx.koef) / idx.del);
    v = Math.round((v * idx.koef) / idx.del);
    const row = SUMMY_PO_GODAM.find((x) => x.god === idx.god);
    assert.ok(Math.abs(p - row.pervyy) <= 2, `1-й ${idx.god}: ${p} vs ${row.pervyy}`);
    assert.ok(Math.abs(v - row.vtoroy) <= 2, `2-й ${idx.god}: ${v} vs ${row.vtoroy}`);
  }
});

test('границы дат: до 2007, 2007–2019, 1 января 2020, 2027 год', () => {
  assert.equal(polozheno({ god: 2006, nomer: 2, poluchali: false }).summaKop, 0);
  assert.equal(polozheno({ god: 2019, nomer: 1, poluchali: false }).summaKop, 0);
  assert.equal(polozheno({ god: 2019, nomer: 2, poluchali: false }).summaKop, SUMMA_2026.pervyy);
  assert.equal(polozheno({ god: 2019, nomer: 3, poluchali: true }).summaKop, 0);
  assert.equal(polozheno({ god: 2020, nomer: 1, poluchali: false }).summaKop, SUMMA_2026.pervyy);
  assert.equal(polozheno({ god: 2020, nomer: 2, poluchali: false }).summaKop, SUMMA_2026.vtoroy);
  assert.equal(polozheno({ god: 2026, nomer: 2, poluchali: true }).summaKop, SUMMA_2026.doplata);
  assert.equal(polozheno({ god: 2026, nomer: 3, poluchali: true }).summaKop, 0);
  const r2027 = polozheno({ god: 2027, nomer: 1, poluchali: false });
  assert.equal(r2027.status, 'budet');
  assert.equal(r2027.summaKop, null);
  assert.match(r2027.obyasnenie, /1 февраля 2027/);
});

test('остаток с индексацией на 15 примерах вручную', () => {
  const primery = [
    // 1. Без трат, 2026
    { startKop: 72892190, startGod: 2026, traty: [], expected: 72892190 },
    // 2. Без трат, 2025 -> 2026 (+5,6%)
    { startKop: 69026695, startGod: 2025, traty: [], expected: Math.round((69026695 * 1056) / 1000) },
    // 3. Ровно 100 000 руб. в 2025 без трат -> 105 600 руб.
    { startKop: 10000000, startGod: 2025, traty: [], expected: 10560000 },
    // 4. Трата в январе 2026 до индексации 1 февраля
    { startKop: 10000000, startGod: 2025, traty: [{ god: 2026, mesyac: 1, summaKop: 2000000 }], expected: 8448000 },
    // 5. Трата в феврале 2026 после индексации 1 февраля
    { startKop: 10000000, startGod: 2025, traty: [{ god: 2026, mesyac: 2, summaKop: 2000000 }], expected: 8560000 },
    // 6. Пример со страницы (Оля, 2024: 630 380,78 - 200 000 -> 2025 -> 2026)
    { startKop: 63038078, startGod: 2024, traty: [{ god: 2024, mesyac: 6, summaKop: 20000000 }], expected: Math.round((Math.round((43038078 * 1095) / 1000) * 1056) / 1000) },
    // 7. Полное списание
    { startKop: 50000000, startGod: 2024, traty: [{ god: 2024, mesyac: 5, summaKop: 50000000 }], expected: 0 },
    // 8. Попытка списать больше остатка ограничивается остатком
    { startKop: 10000000, startGod: 2025, traty: [{ god: 2025, mesyac: 5, summaKop: 15000000 }], expected: 0 },
    // 9. Ровно 10 000 руб. – доступно наличными
    { startKop: 1000000, startGod: 2026, traty: [], expected: 1000000, nal: true },
    // 10. 10 000,01 руб. – нельзя одной выплатой
    { startKop: 1000001, startGod: 2026, traty: [], expected: 1000001, nal: false },
    // 11. 9 500 руб. в 2025 -> 10 032 руб. в 2026 (перешагивает порог 10 000!)
    { startKop: 950000, startGod: 2025, traty: [], expected: 1003200, nal: false },
    // 12. Две траты в 2024 и 2025
    {
      startKop: 10000000,
      startGod: 2024,
      traty: [
        { god: 2024, mesyac: 8, summaKop: 1000000 },
        { god: 2025, mesyac: 3, summaKop: 1000000 },
      ],
      expected: Math.round(((Math.round((9000000 * 1095) / 1000) - 1000000) * 1056) / 1000),
    },
    // 13. Старт в 2023, без трат
    { startKop: 10000000, startGod: 2023, traty: [], expected: Math.round((Math.round((Math.round((10000000 * 1074) / 1000) * 1095) / 1000) * 1056) / 1000) },
    // 14. Трата в декабре 2025 (после индексации 2025, до индексации 2026)
    { startKop: 10000000, startGod: 2025, traty: [{ god: 2025, mesyac: 12, summaKop: 5000000 }], expected: 5280000 },
    // 15. Небольшой остаток 500 руб.
    { startKop: 50000, startGod: 2026, traty: [], expected: 50000, nal: true },
  ];

  primery.forEach((p, i) => {
    const r = ostatok({ startKop: p.startKop, startGod: p.startGod, traty: p.traty, konecGod: 2026 });
    assert.equal(r.ok, true, `пример ${i + 1}`);
    assert.equal(r.ostatokKop, p.expected, `пример ${i + 1}: ${r.ostatokKop} !== ${p.expected}`);
    if (typeof p.nal === 'boolean') assert.equal(r.mozhnoNalichnymi, p.nal, `пример ${i + 1} порог 10 000`);
  });
  assert.equal(POROG_OSTATKA_KOP, 1000000);
});

test('ипотека сверена с независимой аннуитетной формулой', () => {
  const dolgKop = 400000000; // 4 млн руб.
  const stavka = 12; // 12%
  const srokMes = 180; // 15 лет
  const kapKop = SUMMA_2026.pervyy;

  const r = stavka / 100 / 12;
  const indep = (d) => Math.round((d * r * (1 + r) ** srokMes) / ((1 + r) ** srokMes - 1));
  assert.equal(annuitetKop(dolgKop, stavka, srokMes), indep(dolgKop));

  const resPl = ipoteka({ dolgKop, stavka, srokMes, kapitalKop: kapKop, rezhim: 'platezh' });
  assert.equal(resPl.ok, true);
  assert.equal(resPl.novyyPlatezhKop, indep(dolgKop - kapKop));
  assert.ok(resPl.ekonomiyaKop > 0);

  const resSr = ipoteka({ dolgKop, stavka, srokMes, kapitalKop: kapKop, rezhim: 'srok' });
  assert.equal(resSr.ok, true);
  assert.ok(resSr.novyySrokMes < srokMes);
  assert.ok(resSr.ekonomiyaKop > resPl.ekonomiyaKop);

  const zeroRate = ipoteka({ dolgKop: 120000000, stavka: 0, srokMes: 120, kapitalKop: 20000000, rezhim: 'platezh' });
  assert.equal(zeroRate.novyyPlatezhKop, Math.round(100000000 / 120));

  const closed = ipoteka({ dolgKop: 50000000, stavka: 10, srokMes: 60, kapitalKop: 72892190, rezhim: 'platezh' });
  assert.equal(closed.zakryto, true);
  assert.equal(closed.ostatokKapitalaKop, 22892190);
});

test('разбор ввода и форматирование рублей/копеек', () => {
  assert.equal(parseRub('728 921,90'), 72892190);
  assert.equal(parseRub('728921.9'), 72892190);
  assert.equal(parseRub('0'), 0);
  assert.equal(parseRub('0', { allowZero: false }), null);
  assert.equal(parseRub('-100'), null);
  assert.equal(parseRub(''), null);
  assert.equal(parseRub('999999999999'), null);
  assert.equal(parseChislo('12,5 %'), 12.5);
  assert.equal(formatRub(72892190), '728\u00a0921,90\u00a0руб.');
  assert.equal(sklonenie(1, 'год', 'года', 'лет'), 'год');
  assert.equal(sklonenie(3, 'год', 'года', 'лет'), 'года');
  assert.equal(sklonenie(5, 'год', 'года', 'лет'), 'лет');
  assert.equal(sklonenie(12, 'месяц', 'месяца', 'месяцев'), 'месяцев');
});

test('30 случаев использования и банк вопросов (без дублей и мусорных приписок)', () => {
  assert.equal(SLUCHAI_30.length, 30);
  assert.equal(filtrSluchaev({ status: 'нельзя' }).length > 0, true);
  assert.equal(filtrSluchaev({ poisk: 'ипотека' }).length > 0, true);
  assert.equal(VOPROSY_BANK.length, 10);
  const check = proveritBank(VOPROSY_BANK);
  assert.equal(check.ok, true, check.oshibki.join('; '));
});

test('в файлах нет длинного тире и двойной точки после руб.', () => {
  const files = [
    'site/js/engine/matkap-slova.js',
    'site/js/engine/matkap.js',
    'site/js/matkap-stranica.js',
    'scripts/lib/matkap-nabor.mjs',
  ];
  for (const f of files) {
    const txt = readFileSync(f, 'utf8');
    assert.equal(txt.includes('—'), false, `${f} содержит длинное тире`);
    assert.equal(txt.includes('руб..'), false, `${f} содержит руб..`);
  }
});
