import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dneyVMesyace, dobavitDni, obratnyy, raznicaDney, razobratDatu,
  sklonitDen, sklonitGod, sklonitMesyac, sklonitNedelya,
  tablicaVozrasta, visokosnyy, vozrast, vozrastSpisok,
} from '../site/js/engine/let.js';
import {
  VOPROSY_TRENAZHERA, ZADACHI_LIST_U1, ZADACHI_LIST_U2, ZADACHI_STRANICA,
} from '../site/js/engine/let-slova.js';

// Независимая эталонная проверка склонения «год/года/лет» для 0–150.
function etalonGod(n) {
  const s = String(n);
  if (/(11|12|13|14)$/.test(s)) return `${n} лет`;
  if (s.endsWith('1')) return `${n} год`;
  if (/[234]$/.test(s)) return `${n} года`;
  return `${n} лет`;
}

test('склонение год / года / лет точно для всех чисел 0–150', () => {
  for (let i = 0; i <= 150; i++) {
    assert.equal(sklonitGod(i), etalonGod(i), `ошибка на числе ${i}`);
  }
});

test('склонение месяцев, дней и недель', () => {
  assert.equal(sklonitMesyac(0), '0 месяцев');
  assert.equal(sklonitMesyac(1), '1 месяц');
  assert.equal(sklonitMesyac(2), '2 месяца');
  assert.equal(sklonitMesyac(11), '11 месяцев');
  assert.equal(sklonitMesyac(21), '21 месяц');
  assert.equal(sklonitDen(1), '1 день');
  assert.equal(sklonitDen(3), '3 дня');
  assert.equal(sklonitDen(14), '14 дней');
  assert.equal(sklonitNedelya(1), '1 неделя');
  assert.equal(sklonitNedelya(4), '4 недели');
  assert.equal(sklonitNedelya(12), '12 недель');
});

test('високосные годы и дни в месяце', () => {
  assert.equal(visokosnyy(1900), false);
  assert.equal(visokosnyy(2000), true);
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2025), false);
  assert.equal(visokosnyy(2026), false);
  assert.equal(visokosnyy(2027), false);
  assert.equal(visokosnyy(2100), false);
  assert.equal(dneyVMesyace(2024, 2), 29);
  assert.equal(dneyVMesyace(2026, 2), 28);
  assert.equal(dneyVMesyace(2026, 4), 30);
  assert.equal(dneyVMesyace(2026, 12), 31);
});

test('рождённые 29 февраля: правила mar1 и feb28', () => {
  const dr = razobratDatu('29.02.2020');
  // В високосный год 29.02.2024 ровно 4 года
  const r24 = vozrast(dr, razobratDatu('29.02.2024'), 'mar1');
  assert.equal(r24.let, 4);
  assert.equal(r24.mes, 0);
  assert.equal(r24.dney, 0);

  // В невисокосный год 28.02.2025
  const r25Mar = vozrast(dr, razobratDatu('28.02.2025'), 'mar1');
  assert.equal(r25Mar.let, 4);
  assert.equal(r25Mar.mes, 11);
  assert.equal(r25Mar.dney, 28);

  const r25Feb = vozrast(dr, razobratDatu('28.02.2025'), 'feb28');
  assert.equal(r25Feb.let, 5);
  assert.equal(r25Feb.mes, 0);
  assert.equal(r25Feb.dney, 0);

  // 01.03.2025 при правиле mar1 ровно 5 лет
  const r25Mar1 = vozrast(dr, razobratDatu('01.03.2025'), 'mar1');
  assert.equal(r25Mar1.let, 5);
  assert.equal(r25Mar1.mes, 0);
  assert.equal(r25Mar1.dney, 0);
});

test('краевые случаи конца месяца и года', () => {
  // 31 января -> 28 февраля (невисокосный)
  const r1 = vozrast(razobratDatu('31.01.2025'), razobratDatu('28.02.2025'));
  assert.equal(r1.let, 0);
  assert.equal(r1.mes, 0);
  assert.equal(r1.dney, 28);

  // 31 января -> 1 марта (невисокосный): 29 дней подряд
  const r2 = vozrast(razobratDatu('31.01.2025'), razobratDatu('01.03.2025'));
  assert.equal(r2.let, 0);
  assert.equal(r2.mes, 0);
  assert.equal(r2.dney, 29);

  // 1 января -> 31 декабря того же года
  const r3 = vozrast(razobratDatu('01.01.2026'), razobratDatu('31.12.2026'));
  assert.equal(r3.let, 0);
  assert.equal(r3.mes, 11);
  assert.equal(r3.dney, 30);
  assert.equal(r3.vsegoDney, 364);
});

test('независимый пересчёт всего дней и 10 000 дней', () => {
  const dr = { god: 2000, mesyac: 1, den: 1, tolkoGod: false };
  const na = { god: 2027, mesyac: 1, den: 1, tolkoGod: false };
  const r = vozrast(dr, na);
  const expectedDays = Math.round((Date.UTC(2027, 0, 1) - Date.UTC(2000, 0, 1)) / 86400000);
  assert.equal(r.vsegoDney, expectedDays);
  assert.equal(r.vsegoNedel, Math.floor(expectedDays / 7));
  assert.equal(r.vsegoMesyacev, 27 * 12);
  const d10k = dobavitDni(dr, 10000);
  assert.equal(raznicaDney(dr, d10k), 10000);
  assert.deepEqual(r.desyatTysyach.data, d10k);
});

test('только год рождения даёт два ответа', () => {
  const dr = razobratDatu('1995', true);
  assert.equal(dr.tolkoGod, true);
  const r = vozrast(dr, razobratDatu('15.05.2026'));
  assert.equal(r.uzheByl, 31);
  assert.equal(r.eshcheNeByl, 30);
});

test('список людей (до 8 строк) и разница между старшим и младшим', () => {
  const na = razobratDatu('01.06.2026');
  const res = vozrastSpisok([
    { imya: 'Игорь', data: '01.06.1986' },
    { imya: 'Лена', data: '01.06.1996' },
    { imya: 'Миша', data: '01.06.2016' },
  ], na);
  assert.equal(res.rows.length, 3);
  assert.equal(res.raznica.starshiyImya, 'Игорь');
  assert.equal(res.raznica.mladshiyImya, 'Миша');
  assert.equal(res.raznica.let, 30);
  assert.equal(res.raznica.mes, 0);
  assert.equal(res.raznica.dney, 0);

  // Ограничение до 8 строк
  const mnogo = Array.from({ length: 12 }, (_, i) => ({ imya: `Человек ${i}`, data: '01.01.2000' }));
  assert.equal(vozrastSpisok(mnogo, na).rows.length, 8);
});

test('обратный расчёт и таблицы 2026–2027 (1940–2027)', () => {
  const ob = obratnyy(25, razobratDatu('10.05.2026'));
  assert.equal(ob.godByl, 2001);
  assert.equal(ob.godNeByl, 2000);

  const t26 = tablicaVozrasta(2026, 1940, 2026);
  assert.equal(t26.length, 87);
  assert.deepEqual(t26[0], [1940, 86]);
  assert.deepEqual(t26.at(-1), [2026, 0]);

  const t27 = tablicaVozrasta(2027, 1940, 2027);
  assert.equal(t27.length, 88);
  assert.deepEqual(t27[0], [1940, 87]);
  assert.deepEqual(t27.at(-1), [2027, 0]);
});

test('неверный и пустой ввод даёт понятную ошибку без NaN', () => {
  assert.ok(razobratDatu('').oshibka);
  assert.ok(razobratDatu('29.02.2026').oshibka);
  assert.ok(razobratDatu('31.04.2026').oshibka);
  assert.ok(razobratDatu('99.99.2026').oshibka);
  assert.ok(vozrast(razobratDatu('01.01.2030'), razobratDatu('01.01.2026')).oshibka);
  assert.ok(obratnyy(-5, razobratDatu('01.01.2026')).oshibka);
});

test('тренажёр содержит не меньше 60 уникальных вопросов', () => {
  assert.ok(VOPROSY_TRENAZHERA.length >= 60, `всего вопросов: ${VOPROSY_TRENAZHERA.length}`);
  const unikal = new Set(VOPROSY_TRENAZHERA.map((x) => x.q));
  assert.equal(unikal.size, VOPROSY_TRENAZHERA.length, 'есть повторяющиеся вопросы в тренажёре');
  for (const x of VOPROSY_TRENAZHERA) {
    assert.equal(x.v.length, 3);
    assert.equal(new Set(x.v).size, 3, `дубль варианта в: ${x.q}`);
  }
});

test('задачи на странице и листах не повторяются и не используют запрещённых имён', () => {
  const vse = [
    ...ZADACHI_STRANICA.map((x) => x[0]),
    ...ZADACHI_LIST_U1.map((x) => x[0]),
    ...ZADACHI_LIST_U2.map((x) => x[0]),
  ];
  assert.equal(new Set(vse).size, vse.length, 'есть повтор между задачами страницы и листов');
  const txt = [...vse, ...VOPROSY_TRENAZHERA.map((x) => x.q)].join(' ');
  assert.equal(/Вер[аеуы]|Гриш[аеуи]/.test(txt), false, 'найдены неразрешённые имена');
});
