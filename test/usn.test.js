// Проверки движка калькулятора УСН 2026–2027.
// Файл не читает и не импортирует podklyuchenie.json и файлы из sborka/.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GODA,
  fmtInt,
  fmtRub,
  grafikSravneniya,
  kalendarUsn,
  parseChislo,
  proveritBankVoprosov,
  proveritNds,
  schetUsn,
  sravnitUsn,
  vznosyIpZaGod,
} from '../site/js/engine/usn.js';
import { OSHIBKI, VOPROSY_TRENAZHER } from '../site/js/engine/usn-slova.js';

test('25 решённых вручную расчётов УСН 2026–2027', () => {
  const sluchai = [
    // [описание, вход, ожидаемый nalogZaGod]
    ['1. ИП 6 % без работников, 1 000 000, без взносов', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [250000, 250000, 250000, 250000], vznosy: [0, 0, 0, 0] }, 60000],
    ['2. ИП 6 % без работников, 1 000 000, фикс 57 390', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [250000, 250000, 250000, 250000], vznosy: [14348, 14348, 14347, 14347] }, 2610],
    ['3. ИП 6 % без работников, взносы больше налога (0 руб.)', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [100000, 100000, 100000, 100000], vznosy: [57390, 0, 0, 0] }, 0],
    ['4. ИП 6 % с работниками, 1 000 000, взносы 50 000 (лимит 50 % = 30 000)', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: true, dohod: [250000, 250000, 250000, 250000], vznosy: [12500, 12500, 12500, 12500] }, 30000],
    ['5. ООО 6 %, 2 000 000, взносы 80 000 (лимит 60 000)', { god: 2026, obyekt: 'dohody', vid: 'ooo', rabotniki: true, dohod: [500000, 500000, 500000, 500000], vznosy: [20000, 20000, 20000, 20000] }, 60000],
    ['6. ООО 6 %, 2 000 000, взносы 40 000 (меньше половины)', { god: 2026, obyekt: 'dohody', vid: 'ooo', rabotniki: true, dohod: [500000, 500000, 500000, 500000], vznosy: [10000, 10000, 10000, 10000] }, 80000],
    ['7. ИП 6 % без работников, региональная 4 %, 1 000 000, без взносов', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, stavka: 4, dohod: [1000000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 40000],
    ['8. ИП 6 % без работников, региональная 1 %, 1 000 000, взносы 15 000', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, stavka: 1, dohod: [1000000, 0, 0, 0], vznosy: [15000, 0, 0, 0] }, 0],
    ['9. ИП 2027, 6 % без работников, 1 200 000, фикс 61 154', { god: 2027, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [300000, 300000, 300000, 300000], vznosy: [61154, 0, 0, 0] }, 10846],
    ['10. ИП 2027, 6 % без работников, 900 000, фикс 61 154', { god: 2027, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [900000, 0, 0, 0], vznosy: [61154, 0, 0, 0] }, 0],
    ['11. Д−Р 15 %, 1 000 000 доход, 400 000 расход, 0 взносов', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [400000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 90000],
    ['12. Д−Р 15 %, точка равенства с 6 %: 1 000 000 / 600 000', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [600000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 60000],
    ['13. Д−Р 15 %, 1 000 000 / 900 000 -> 15 000 (> мин. 10 000)', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [900000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 15000],
    ['14. Д−Р 15 %, минимальный налог: 1 000 000 / 950 000 -> 10 000', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [950000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 10000],
    ['15. Д−Р 15 %, убыточный год: 1 000 000 / 1 200 000 -> мин. 10 000', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [1200000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 10000],
    ['16. Д−Р 15 %, нулевой доход и расходы -> 0', { god: 2026, obyekt: 'dr', dohod: [0, 0, 0, 0], rashod: [0, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 0],
    ['17. Д−Р 15 %, с учётом взносов 50 000: 1 000 000 / 500 000 / 50 000', { god: 2026, obyekt: 'dr', dohod: [1000000, 0, 0, 0], rashod: [500000, 0, 0, 0], vznosy: [50000, 0, 0, 0] }, 67500],
    ['18. Д−Р региональная 10 %, 2 000 000 / 1 000 000', { god: 2026, obyekt: 'dr', stavka: 10, dohod: [2000000, 0, 0, 0], rashod: [1000000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 100000],
    ['19. Д−Р региональная 5 %, 1 000 000 / 900 000 -> мин. 10 000', { god: 2026, obyekt: 'dr', stavka: 5, dohod: [1000000, 0, 0, 0], rashod: [900000, 0, 0, 0], vznosy: [0, 0, 0, 0] }, 10000],
    ['20. Поквартально 6 % без работников, неровные доходы', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [100000, 200000, 300000, 400000], vznosy: [0, 0, 0, 0] }, 60000],
    ['21. Поквартально Д−Р, убыток в I кв., прибыль в IV кв.', { god: 2026, obyekt: 'dr', dohod: [100000, 200000, 300000, 600000], rashod: [200000, 100000, 200000, 200000], vznosy: [0, 0, 0, 0] }, 75000],
    ['22. Поквартально ООО 6 %, вычет ограничен 50 %', { god: 2026, obyekt: 'dohody', vid: 'ooo', rabotniki: true, dohod: [400000, 400000, 400000, 400000], vznosy: [50000, 50000, 0, 0] }, 48000],
    ['23. ИП 6 % 2026, доход 5 000 000, без взносов', { god: 2026, obyekt: 'dohody', vid: 'ip', rabotniki: false, dohod: [1250000, 1250000, 1250000, 1250000], vznosy: [0, 0, 0, 0] }, 300000],
    ['24. ИП 6 % 2027 с работниками, 3 000 000, взносы 120 000', { god: 2027, obyekt: 'dohody', vid: 'ip', rabotniki: true, dohod: [750000, 750000, 750000, 750000], vznosy: [30000, 30000, 30000, 30000] }, 90000],
    ['25. Д−Р 15 % 2027, 4 000 000 / 2 500 000 / 100 000', { god: 2027, obyekt: 'dr', dohod: [1000000, 1000000, 1000000, 1000000], rashod: [625000, 625000, 625000, 625000], vznosy: [25000, 25000, 25000, 25000] }, 210000],
  ];

  for (const [nazv, vhod, ozhid] of sluchai) {
    const r = schetUsn(vhod);
    assert.equal(r.nalogZaGod, ozhid, nazv);
    assert.equal(r.kvartaly.length, 4, nazv);
  }
});

test('кварталы нарастающим итогом и доплата/переплата', () => {
  const r = schetUsn({
    god: 2026,
    obyekt: 'dohody',
    vid: 'ip',
    rabotniki: false,
    dohod: [500000, 500000, 500000, 500000],
    vznosy: [0, 0, 57390, 0],
  });
  assert.deepEqual(r.kvartaly.map((k) => k.kUplate), [30000, 30000, -27390, 30000]);
  assert.equal(r.kvartaly.reduce((s, k) => s + k.kUplate, 0), r.nalogZaGod);
});

test('убыточный год и минимальный налог 1 %', () => {
  const r = schetUsn({
    god: 2026,
    obyekt: 'dr',
    dohod: [2000000, 0, 0, 0],
    rashod: [2500000, 0, 0, 0],
    vznosy: [0, 0, 0, 0],
  });
  assert.equal(r.ubytok, true);
  assert.equal(r.srabotalMin, true);
  assert.equal(r.minNalog, 20000);
  assert.equal(r.nalogZaGod, 20000);
});

test('фиксированные взносы ИП 2026 и 2027 с учётом максимума', () => {
  assert.deepEqual(vznosyIpZaGod(2026, 300000), { fix: 57390, dop: 0, vsego: 57390 });
  assert.deepEqual(vznosyIpZaGod(2026, 1300000), { fix: 57390, dop: 10000, vsego: 67390 });
  assert.deepEqual(vznosyIpZaGod(2026, 100_000_000), { fix: 57390, dop: 321818, vsego: 379208 });
  assert.deepEqual(vznosyIpZaGod(2027, 300000), { fix: 61154, dop: 0, vsego: 61154 });
  assert.deepEqual(vznosyIpZaGod(2027, 100_000_000), { fix: 61154, dop: 342923, vsego: 404077 });
});

test('границы порогов НДС и лимитов УСН с точностью до 1 рубля', () => {
  // 2026: порог НДС 20 млн, 5 % до 272,5 млн, лимит УСН 490,5 млн
  assert.equal(proveritNds({ god: 2026, dohodProshlyy: 20_000_000, dohodTekushchiy: 20_000_000 }).status, 'osvobozhden');
  assert.equal(proveritNds({ god: 2026, dohodProshlyy: 20_000_001, dohodTekushchiy: 0 }).status, 'platelshchik');
  assert.match(proveritNds({ god: 2026, dohodProshlyy: 250_000_000, dohodTekushchiy: 272_500_000 }).stavkaText, /5 %/);
  assert.match(proveritNds({ god: 2026, dohodProshlyy: 250_000_001, dohodTekushchiy: 0 }).stavkaText, /7 %/);
  assert.equal(proveritNds({ god: 2026, dohodProshlyy: 0, dohodTekushchiy: 490_500_000 }).poteryaUsn, false);
  assert.equal(proveritNds({ god: 2026, dohodProshlyy: 0, dohodTekushchiy: 490_500_001 }).poteryaUsn, true);

  // 2027: порог НДС сохранён 20 млн (228-ФЗ), 5 % до 288,25 млн, лимит УСН 518,85 млн
  assert.equal(proveritNds({ god: 2027, dohodProshlyy: 20_000_000, dohodTekushchiy: 20_000_000 }).status, 'osvobozhden');
  assert.equal(proveritNds({ god: 2027, dohodProshlyy: 0, dohodTekushchiy: 20_000_001 }).status, 'platelshchik');
  assert.match(proveritNds({ god: 2027, dohodProshlyy: 272_500_000, dohodTekushchiy: 288_250_000 }).stavkaText, /5 %/);
  assert.match(proveritNds({ god: 2027, dohodProshlyy: 272_500_001, dohodTekushchiy: 0 }).stavkaText, /7 %/);
  assert.equal(proveritNds({ god: 2027, dohodProshlyy: 0, dohodTekushchiy: 518_850_000 }).poteryaUsn, false);
  assert.equal(proveritNds({ god: 2027, dohodProshlyy: 0, dohodTekushchiy: 518_850_001 }).poteryaUsn, true);
});

test('сравнение 6 % и 15 % и график', () => {
  const s1 = sravnitUsn({ god: 2026, dohod: 2_000_000, rashod: 1_200_000, vznosy: 0 });
  assert.equal(s1.tochkaRavenstva, 60);
  assert.equal(s1.vygodnee, 'ravno');
  assert.equal(s1.nalogD, 120000);
  assert.equal(s1.nalogDR, 120000);

  const s2 = sravnitUsn({ god: 2026, dohod: 2_000_000, rashod: 1_600_000, vznosy: 0 });
  assert.equal(s2.vygodnee, 'dr');
  assert.equal(s2.raznica, 60000);
  assert.ok(grafikSravneniya(s2.tochki, s2.dolyaRashodov).includes('<svg'));
});

test('разбор ввода и форматирование', () => {
  assert.equal(parseChislo('1 250 000,5').v, 1250000.5);
  assert.equal(parseChislo('').v, 0);
  assert.equal(parseChislo('-10').ok, false);
  assert.equal(parseChislo('abc').ok, false);
  assert.equal(fmtInt(1234567), '1\u00a0234\u00a0567');
  assert.equal(fmtRub(1000), '1\u00a0000\u00a0руб.');
});

test('календарь 2026 и 2027', () => {
  const k26ip = kalendarUsn(2026, 'ip');
  const k27ooo = kalendarUsn(2027, 'ooo');
  assert.equal(k26ip.stroki.length, 6);
  assert.equal(k27ooo.stroki.length, 4);
  assert.equal(k26ip.stroki[3][2], '28.12.2026');
  assert.equal(GODA[2026].deflatorText, '1,090');
  assert.equal(GODA[2027].deflatorText, '1,153');
});

test('банк вопросов: уникальность 4 вариантов, нет приписок в скобках у неверных и нет длинных тире', () => {
  assert.equal(VOPROSY_TRENAZHER.length, 10);
  const osh = proveritBankVoprosov(VOPROSY_TRENAZHER);
  assert.deepEqual(osh, [], osh.join('; '));
  for (const [z, t] of OSHIBKI) {
    assert.ok(!/\u2014/.test(z) && !/\u2014/.test(t), 'длинное тире в списке ошибок');
  }
});
