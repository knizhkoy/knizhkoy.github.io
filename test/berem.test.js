import test from 'node:test';
import assert from 'node:assert/strict';
import {
  dataVNedelyu,
  dniVNedeli,
  dobavitDni,
  formatIso,
  formatRus,
  nedelyaVDaty,
  proveritCikl,
  raschetBazovyy,
  rasschitatSrok,
  raznicaDney,
  razobratDatu,
  sklon,
  trimestr,
  vazhnyeDaty,
} from '../site/js/engine/berem.js';

/** Независимый второй способ счёта дней от 1970-01-01 через календарь без Date-магии. */
function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
function daysInMonth(y, m) {
  return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}
function toSerial(y, m, d) {
  let days = 0;
  for (let yr = 1970; yr < y; yr++) days += isLeap(yr) ? 366 : 365;
  for (let mo = 1; mo < m; mo++) days += daysInMonth(y, mo);
  return days + (d - 1);
}
function fromSerial(serial) {
  let y = 1970;
  let rem = serial;
  while (rem >= (isLeap(y) ? 366 : 365)) {
    rem -= isLeap(y) ? 366 : 365;
    y++;
  }
  let m = 1;
  while (rem >= daysInMonth(y, m)) {
    rem -= daysInMonth(y, m);
    m++;
  }
  return `${String(rem + 1).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

test('sklon: русские окончания для дней и недель', () => {
  assert.equal(sklon(1, 'неделя', 'недели', 'недель'), 'неделя');
  assert.equal(sklon(2, 'неделя', 'недели', 'недель'), 'недели');
  assert.equal(sklon(5, 'неделя', 'недели', 'недель'), 'недель');
  assert.equal(sklon(11, 'неделя', 'недели', 'недель'), 'недель');
  assert.equal(sklon(21, 'неделя', 'недели', 'недель'), 'неделя');
  assert.equal(sklon(1, 'день', 'дня', 'дней'), 'день');
  assert.equal(sklon(3, 'день', 'дня', 'дней'), 'дня');
  assert.equal(sklon(14, 'день', 'дня', 'дней'), 'дней');
  assert.equal(dniVNedeli(87), '12 недель 3 дня');
  assert.equal(dniVNedeli(70), '10 недель');
});

test('razobratDatu и formatRus: оба формата и некорректные даты', () => {
  const d1 = razobratDatu('2026-12-31');
  const d2 = razobratDatu('31.12.2026');
  assert.equal(formatRus(d1), '31.12.2026');
  assert.equal(formatIso(d2), '2026-12-31');
  assert.equal(razobratDatu('2026-02-29'), null); // 2026 не високосный
  assert.notEqual(razobratDatu('2024-02-29'), null); // 2024 високосный
  assert.notEqual(razobratDatu('2028-02-29'), null); // 2028 високосный
  assert.equal(razobratDatu(''), null);
});

test('20 решённых вручную примеров (високосные годы и Новый год)', () => {
  const manual = [
    // [способ, дата, доп, ожидаемая ПДР]
    ['mesyachnye', '2026-01-01', { cikl: 28 }, '08.10.2026'],
    ['mesyachnye', '2026-01-01', { cikl: 30 }, '10.10.2026'],
    ['mesyachnye', '2026-01-01', { cikl: 25 }, '05.10.2026'],
    ['mesyachnye', '2026-04-01', { cikl: 28 }, '06.01.2027'], // переход через Новый год
    ['mesyachnye', '2026-03-26', { cikl: 28 }, '31.12.2026'],
    ['mesyachnye', '2026-03-27', { cikl: 28 }, '01.01.2027'],
    ['mesyachnye', '2027-06-01', { cikl: 28 }, '07.03.2028'], // 2028 високосный!
    ['mesyachnye', '2027-05-25', { cikl: 28 }, '29.02.2028'], // ровно на 29 февраля 2028
    ['mesyachnye', '2023-05-25', { cikl: 28 }, '29.02.2024'], // ровно на 29 февраля 2024
    ['mesyachnye', '2024-02-29', { cikl: 28 }, '05.12.2024'],
    ['mesyachnye', '2026-10-01', { cikl: 35 }, '15.07.2027'], // длинный цикл +7 дн.
    ['mesyachnye', '2026-10-01', { cikl: 21 }, '01.07.2027'], // короткий цикл −7 дн.
    ['mesyachnye', '2026-10-01', { cikl: 40 }, '20.07.2027'], // макс. цикл +12 дн.
    ['zachatie', '2026-01-15', {}, '08.10.2026'],
    ['zachatie', '2026-04-15', {}, '06.01.2027'],
    ['zachatie', '2027-06-15', {}, '07.03.2028'],
    ['podsadka', '2026-01-20', { embryo: 5 }, '08.10.2026'],
    ['podsadka', '2026-01-18', { embryo: 3 }, '08.10.2026'],
    ['uzi', '2026-03-26', { ned: 12, dni: 0 }, '08.10.2026'],
    ['uzi', '2026-03-29', { ned: 12, dni: 3 }, '08.10.2026'],
  ];
  for (const [sposob, data, dop, expectedPdr] of manual) {
    const r = raschetBazovyy(sposob, data, dop);
    assert.equal(r.ok, true, `${sposob} ${data}`);
    assert.equal(formatRus(r.pdr), expectedPdr, `${sposob} ${data} ${JSON.stringify(dop)}`);
  }
});

test('500 случайных дат проверены вторым независимым способом', () => {
  let seed = 20261230;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 500; i++) {
    const y = 2020 + Math.floor(rnd() * 15);
    const m = 1 + Math.floor(rnd() * 12);
    const d = 1 + Math.floor(rnd() * daysInMonth(y, m));
    const cikl = 21 + Math.floor(rnd() * 20);
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const r = raschetBazovyy('mesyachnye', iso, { cikl });
    assert.equal(r.ok, true);
    const expectedSerial = toSerial(y, m, d) + 280 + (cikl - 28);
    assert.equal(formatRus(r.pdr), fromSerial(expectedSerial), `i=${i} ${iso} cikl=${cikl}`);

    // Проверка зачатия
    const rz = raschetBazovyy('zachatie', iso);
    assert.equal(formatRus(rz.pdr), fromSerial(toSerial(y, m, d) + 266));

    // Проверка срока на +100 дней
    const checkDate = fromSerial(toSerial(y, m, d) + 100);
    const rs = rasschitatSrok('mesyachnye', iso, { cikl: 28 }, checkDate);
    assert.equal(rs.akushDni, 100);
    assert.equal(rs.otZachatiyaDni, 86);
    assert.equal(rs.ostalosDney, 180);
  }
});

test('проверка границ цикла, пустых значений и ошибок ввода', () => {
  assert.equal(proveritCikl(21), 21);
  assert.equal(proveritCikl(40), 40);
  assert.equal(proveritCikl(20), null);
  assert.equal(proveritCikl(41), null);
  assert.equal(proveritCikl('28.5'), null);
  assert.ok(raschetBazovyy('mesyachnye', '2026-01-01', { cikl: 15 }).oshibka);
  assert.ok(raschetBazovyy('uzi', '2026-01-01', { ned: 2, dni: 0 }).oshibka);
  assert.ok(raschetBazovyy('uzi', '2026-01-01', { ned: 12, dni: 7 }).oshibka);
  assert.ok(raschetBazovyy('podsadka', '2026-01-01', { embryo: 4 }).oshibka);
  assert.ok(raschetBazovyy('mesyachnye', '').oshibka);
});

test('триместры, важные даты (747н и ТК РФ ст. 255) и декрет 30/28 недель', () => {
  assert.equal(trimestr(0), 1);
  assert.equal(trimestr(97), 1);
  assert.equal(trimestr(98), 2);
  assert.equal(trimestr(188), 2);
  assert.equal(trimestr(189), 3);
  assert.equal(trimestr(280), 3);

  const b = raschetBazovyy('mesyachnye', '2026-01-01', { cikl: 28 });
  const odno = vazhnyeDaty(b.nachalo, false);
  const mnog = vazhnyeDaty(b.nachalo, true);

  const find = (arr, id) => arr.find((x) => x.id === id);
  assert.equal(find(odno, 'skr1').diapazon, '19.03.2026 – 08.04.2026');
  assert.equal(find(odno, 'skr2').diapazon, '07.05.2026 – 27.05.2026');
  assert.equal(find(odno, 'skr3').diapazon, '27.08.2026 – 09.09.2026');
  assert.equal(find(odno, 'dekr30').diapazon, '30.07.2026');
  assert.equal(find(odno, 'dekr28'), undefined);
  assert.equal(find(mnog, 'dekr28').diapazon, '16.07.2026');
  assert.equal(find(mnog, 'dekr30'), undefined);
  assert.equal(find(odno, 'pdr').diapazon, '08.10.2026');
});

test('календарь: перевод неделя <-> дата в обе стороны', () => {
  const b = raschetBazovyy('mesyachnye', '2026-01-01', { cikl: 28 });
  const w1 = nedelyaVDaty(b.nachalo, 1);
  assert.equal(w1.ok, true);
  assert.equal(w1.diapazon, '01.01.2026 – 07.01.2026');

  const w40 = nedelyaVDaty(b.nachalo, 40);
  assert.equal(w40.ok, true);
  assert.equal(raznicaDney(b.nachalo, w40.ot), 273);
  assert.equal(raznicaDney(b.nachalo, w40.do), 279);

  assert.ok(nedelyaVDaty(b.nachalo, 0).oshibka);
  assert.ok(nedelyaVDaty(b.nachalo, 43).oshibka);

  const d = dataVNedelyu(b.nachalo, formatIso(dobavitDni(b.nachalo, 87)));
  assert.equal(d.ok, true);
  assert.equal(d.polnyhNedel, 12);
  assert.equal(d.ost, 3);
  assert.equal(d.nedelya, 13);
  assert.equal(d.trimestr, 1);
});
