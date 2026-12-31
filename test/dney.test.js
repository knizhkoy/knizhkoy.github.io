// Тесты движка «Калькулятор дней»: независимый пересчёт по дням и сверка правил календаря.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  budniIVyhodnye,
  dataSlovom,
  denNedeli,
  denNedeliIndeks,
  denVGodu,
  dneyVGodu,
  dneyVMesyace,
  doDaty,
  formatDatu,
  izUtc,
  kvartaly,
  MS_DEN,
  nachalaMesyacev,
  raznicaDat,
  razobratDatu,
  sdvigDaty,
  sklon,
  visokosnyy,
  voprosyDney,
  vremenaGoda,
  vUtc,
} from '../site/js/engine/dney.js';

// Независимая проверка будних/выходных прямым перебором по UTC-дням.
function budniLoop(s1, s2, vklyuch) {
  let a = vUtc(razobratDatu(s1));
  let b = vUtc(razobratDatu(s2));
  if (a > b) [a, b] = [b, a];
  const konec = vklyuch ? b : b - MS_DEN;
  let budni = 0;
  let vyhodnye = 0;
  for (let t = a; t <= konec; t += MS_DEN) {
    const dow = new Date(t).getUTCDay();
    if (dow === 0 || dow === 6) vyhodnye++;
    else budni++;
  }
  return { budni, vyhodnye };
}

test('високосные годы по правилу 4 / 100 / 400 (1900–2100)', () => {
  assert.equal(visokosnyy(1900), false);
  assert.equal(visokosnyy(2000), true);
  assert.equal(visokosnyy(2100), false);
  assert.equal(visokosnyy(2024), true);
  assert.equal(visokosnyy(2025), false);
  assert.equal(visokosnyy(2026), false);
  assert.equal(visokosnyy(2027), false);
  assert.equal(visokosnyy(2028), true);
  assert.equal(dneyVGodu(1900), 365);
  assert.equal(dneyVGodu(2000), 366);
  assert.equal(dneyVGodu(2100), 365);
  // За 400 лет ровно 97 високосных (100 − 3 вековых).
  let vis = 0;
  for (let y = 2001; y <= 2400; y++) if (visokosnyy(y)) vis++;
  assert.equal(vis, 97);
});

test('число дней в месяцах, кварталах и временах года', () => {
  const ob = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const vi = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  assert.deepEqual(ob.map((_, i) => dneyVMesyace(2027, i + 1)), ob);
  assert.deepEqual(vi.map((_, i) => dneyVMesyace(2028, i + 1)), vi);
  assert.equal(ob.reduce((a, b) => a + b, 0), 365);
  assert.equal(vi.reduce((a, b) => a + b, 0), 366);
  assert.equal(kvartaly(false).reduce((s, r) => s + r[2], 0), 365);
  assert.equal(kvartaly(true).reduce((s, r) => s + r[2], 0), 366);
  assert.equal(vremenaGoda(false).reduce((s, r) => s + r[1], 0), 365);
  assert.equal(vremenaGoda(true).reduce((s, r) => s + r[1], 0), 366);
});

test('разбор и валидация дат (29 февраля, границы 1900–2100, пустое поле)', () => {
  assert.equal(razobratDatu('2024-02-29').d, 29);
  assert.equal(razobratDatu('2000-02-29').d, 29);
  assert.ok(razobratDatu('2025-02-29').oshibka);
  assert.ok(razobratDatu('1900-02-29').oshibka);
  assert.ok(razobratDatu('2100-02-29').oshibka);
  assert.ok(razobratDatu('1899-12-31').oshibka);
  assert.ok(razobratDatu('2101-01-01').oshibka);
  assert.ok(razobratDatu('2027-04-31').oshibka);
  assert.ok(razobratDatu('').oshibka);
  assert.ok(razobratDatu('не дата').oshibka);
  assert.equal(formatDatu(izUtc(vUtc({ y: 2027, m: 3, d: 28 }))), '2027-03-28');
});

test('разница дат: включительно/невключительно, недели, часы, обратный порядок', () => {
  const r1 = raznicaDat('2027-03-01', '2027-03-11', false);
  assert.equal(r1.vsegoDney, 10);
  assert.equal(r1.nedeli, 1);
  assert.equal(r1.ostatokDney, 3);
  assert.equal(r1.chasy, 240);
  assert.equal(r1.obratno, false);

  const r2 = raznicaDat('2027-03-01', '2027-03-11', true);
  assert.equal(r2.vsegoDney, 11);
  assert.equal(r2.nedeli, 1);
  assert.equal(r2.ostatokDney, 4);
  assert.equal(r2.chasy, 264);

  // Одинаковая дата
  assert.equal(raznicaDat('2027-05-05', '2027-05-05', false).vsegoDney, 0);
  assert.equal(raznicaDat('2027-05-05', '2027-05-05', true).vsegoDney, 1);

  // Обратный порядок дат даёт то же число дней и флаг obratno
  const r3 = raznicaDat('2027-03-11', '2027-03-01', false);
  assert.equal(r3.vsegoDney, 10);
  assert.equal(r3.obratno, true);

  // Сквозь 29 февраля
  assert.equal(raznicaDat('2024-02-28', '2024-03-01', false).vsegoDney, 2);
  assert.equal(raznicaDat('2025-02-28', '2025-03-01', false).vsegoDney, 1);
});

test('UTC без сдвига летнего времени (переход в марте, октябре и ноябре)', () => {
  // Даже если в каком-то часовом поясе сутки длятся 23 или 25 часов, Date.UTC всегда даёт 1 сутки.
  assert.equal(raznicaDat('2027-03-13', '2027-03-15', false).vsegoDney, 2);
  assert.equal(raznicaDat('2027-03-27', '2027-03-29', false).vsegoDney, 2);
  assert.equal(raznicaDat('2027-10-30', '2027-11-01', false).vsegoDney, 2);
  assert.equal(raznicaDat('2027-11-06', '2027-11-08', false).vsegoDney, 2);
  assert.equal(sdvigDaty('2027-03-28', 1, 'dni', 1).iso, '2027-03-29');
  assert.equal(sdvigDaty('2027-10-25', 1, 'dni', 1).iso, '2027-10-26');
});

test('будни и выходные: O(1)-формула совпадает с прямым перебором по дням', () => {
  const pary = [
    ['2027-01-01', '2027-01-01'],
    ['2027-01-01', '2027-01-10'],
    ['2027-02-01', '2027-03-15'],
    ['2024-01-01', '2024-12-31'],
    ['2026-06-06', '2027-08-19'],
    ['2027-10-28', '2027-11-05'],
  ];
  for (const [a, b] of pary) {
    for (const v of [false, true]) {
      const f = budniIVyhodnye(razobratDatu(a), razobratDatu(b), v);
      const l = budniLoop(a, b, v);
      assert.deepEqual(f, l, `${a}..${b} vklyuch=${v}`);
      assert.equal(f.budni + f.vyhodnye, raznicaDat(a, b, v).vsegoDney);
    }
  }
  // Полный 1900–2100 диапазон не должен тормозить.
  const all = raznicaDat('1900-01-01', '2100-12-31', true);
  assert.equal(all.budni + all.vyhodnye, all.vsegoDney);
});

test('сдвиг даты: +/− дни, недели, месяцы и прижатие конца месяца', () => {
  assert.equal(sdvigDaty('2027-01-31', 1, 'mesyacy', 1).iso, '2027-02-28');
  assert.equal(sdvigDaty('2027-01-31', 1, 'mesyacy', 1).prizhat, true);
  assert.equal(sdvigDaty('2028-01-31', 1, 'mesyacy', 1).iso, '2028-02-29');
  assert.equal(sdvigDaty('2027-03-31', 1, 'mesyacy', -1).iso, '2027-02-28');
  assert.equal(sdvigDaty('2028-03-31', 1, 'mesyacy', -1).iso, '2028-02-29');
  assert.equal(sdvigDaty('2027-05-10', 2, 'nedeli', 1).iso, '2027-05-24');
  assert.equal(sdvigDaty('2027-05-10', 10, 'dni', -1).iso, '2027-04-30');
  assert.equal(sdvigDaty('2027-01-01', 0, 'dni', 1).iso, '2027-01-01');
  assert.ok(sdvigDaty('2027-01-01', -5, 'dni', 1).oshibka);
  assert.ok(sdvigDaty('2027-01-01', '2,5', 'dni', 1).oshibka);
  assert.ok(sdvigDaty('2100-12-30', 5, 'dni', 1).oshibka);
  assert.ok(sdvigDaty('1900-01-02', 5, 'dni', -1).oshibka);
});

test('сколько осталось до даты с явной сегодняшней датой', () => {
  assert.equal(doDaty('novyy-god', '2026-12-25').ostalosDney, 7);
  assert.equal(doDaty('1-sentyabrya', '2027-08-01').ostalosDney, 31);
  assert.equal(doDaty('1-sentyabrya', '2027-09-01').ostalosDney, 0);
  // После 1 сентября — отсчёт до следующего года (2028 високосный).
  assert.equal(doDaty('1-sentyabrya', '2027-09-02').ostalosDney, 365);
  assert.equal(doDaty('8-marta', '2028-02-28').ostalosDney, 9);
  assert.equal(doDaty('25-maya', '2027-05-01').ostalosDney, 24);
  assert.equal(doDaty('svoya', '2027-05-01', '2027-05-15').ostalosDney, 14);
  assert.equal(doDaty('svoya', '2027-05-15', '2027-05-01').proshel, true);
  assert.ok(doDaty('svoya', '2027-05-01', '').oshibka);
});

test('номера дней в году и дни недели (эталонные даты)', () => {
  assert.equal(denNedeli({ y: 2027, m: 1, d: 1 }), 'пятница');
  assert.equal(denNedeliIndeks({ y: 2027, m: 1, d: 1 }), 4);
  assert.equal(denNedeli({ y: 2000, m: 1, d: 1 }), 'суббота');
  assert.equal(denVGodu({ y: 2027, m: 1, d: 1 }), 1);
  assert.equal(denVGodu({ y: 2027, m: 3, d: 1 }), 60);
  assert.equal(denVGodu({ y: 2028, m: 3, d: 1 }), 61);
  assert.equal(denVGodu({ y: 2027, m: 12, d: 31 }), 365);
  assert.equal(denVGodu({ y: 2028, m: 12, d: 31 }), 366);
  const n27 = nachalaMesyacev(false);
  assert.equal(n27[1].start, 32);
  assert.equal(n27[11].konec, 365);
  const n28 = nachalaMesyacev(true);
  assert.equal(n28[2].start, 61);
  assert.equal(n28[11].konec, 366);
});

test('тренажёр: не меньше 50 вопросов, без повторов, верный ответ есть в вариантах', () => {
  const V = voprosyDney();
  assert.ok(V.length >= 50, `всего вопросов: ${V.length}`);
  assert.equal(new Set(V.map((x) => x.id)).size, V.length, 'повтор id');
  assert.equal(new Set(V.map((x) => x.q)).size, V.length, 'повтор текста вопроса');
  for (const x of V) {
    assert.equal(x.var.length, 3, x.id);
    assert.equal(new Set(x.var).size, 3, `повтор варианта в ${x.id}`);
    assert.ok(x.var.includes(x.otv), `нет ответа в вариантах ${x.id}`);
    assert.ok(x.h.length > 10, `короткая подсказка ${x.id}`);
  }
  // Проверка склонений и формата
  assert.equal(sklon(1, ['день', 'дня', 'дней']), 'день');
  assert.equal(sklon(2, ['день', 'дня', 'дней']), 'дня');
  assert.equal(sklon(5, ['день', 'дня', 'дней']), 'дней');
  assert.equal(sklon(11, ['день', 'дня', 'дней']), 'дней');
  assert.equal(sklon(21, ['день', 'дня', 'дней']), 'день');
  assert.equal(dataSlovom({ y: 2027, m: 1, d: 1 }), '1 января 2027');
});
