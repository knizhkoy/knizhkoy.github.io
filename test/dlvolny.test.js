// Тесты движка «Длина волны»: независимая проверка формул, единиц, цвета, SVG и тренажёра.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cvetPoDline, formatChislo, perehodSredy, razobratChislo, reshitVolnu, risunokVolny, sozdatVoprosy } from '../site/js/engine/dlvolny.js';
import { CVETA, LIST_ZADACHI, PEREVOD_ZADACHI, SHKALA_EM } from '../site/js/engine/dlvolny-slova.js';

const blizko = (a, b, rel = 1e-6) => {
  const diff = Math.abs(a - b);
  assert.ok(diff <= rel * Math.max(1, Math.abs(b)), `ожидали ${b}, получили ${a}`);
};

test('разбор чисел: запятая, дробь, степени, пробелы', () => {
  blizko(razobratChislo('2,5').val, 2.5);
  blizko(razobratChislo('1/2').val, 0.5);
  blizko(razobratChislo('3 1/2').val, 3.5);
  blizko(razobratChislo('5 · 10¹⁴').val, 5e14);
  blizko(razobratChislo('3*10^8').val, 3e8);
  blizko(razobratChislo('5e-7').val, 5e-7);
  blizko(razobratChislo('300 000').val, 300000);
  assert.ok(razobratChislo('').err);
  assert.ok(razobratChislo('абв').err);
  assert.ok(razobratChislo('1/0').err);
});

test('неверный ввод даёт понятную подсказку без NaN', () => {
  const r0 = reshitVolnu({ v: { val: '0', ed: 'ms' }, nu: { val: '500', ed: 'gz' } });
  const rm = reshitVolnu({ v: { val: '-340', ed: 'ms' }, nu: { val: '500', ed: 'gz' } });
  const r1 = reshitVolnu({ v: { val: '340', ed: 'ms' } });
  const r3 = reshitVolnu({ v: { val: '340', ed: 'ms' }, nu: { val: '680', ed: 'gz' }, l: { val: '0,5', ed: 'm' } });
  const rnt = reshitVolnu({ nu: { val: '500', ed: 'gz' }, T: { val: '0,002', ed: 's' } });
  for (const r of [r0, rm, r1, r3, rnt]) {
    assert.ok(r.oshibka && !/NaN|undefined|null/.test(r.oshibka));
  }
});

test('все допустимые пары величин согласованы (λ = v · T = v / ν)', () => {
  const v = 1500;
  const nu = 500;
  const l = v / nu;
  const T = 1 / nu;
  const pairs = [
    { v: { val: String(v), ed: 'ms' }, nu: { val: String(nu), ed: 'gz' } },
    { v: { val: String(v), ed: 'ms' }, T: { val: String(T), ed: 's' } },
    { v: { val: String(v), ed: 'ms' }, l: { val: String(l), ed: 'm' } },
    { l: { val: String(l), ed: 'm' }, nu: { val: String(nu), ed: 'gz' } },
    { l: { val: String(l), ed: 'm' }, T: { val: String(T), ed: 's' } },
  ];
  for (const p of pairs) {
    const r = reshitVolnu(p);
    assert.equal(r.oshibka, '');
    blizko(r.si.v, v);
    blizko(r.si.nu, nu);
    blizko(r.si.l, l);
    blizko(r.si.T, T);
    blizko(r.si.l, r.si.v * r.si.T);
    blizko(r.si.l, r.si.v / r.si.nu);
  }
});

test('единицы измерения: нм, мкм, мм, см, кГц, МГц, ГГц, мс, мкс', () => {
  const r = reshitVolnu({ v: { val: '3 · 10⁸', ed: 'ms' }, l: { val: '500', ed: 'nm' } });
  assert.equal(r.oshibka, '');
  blizko(r.si.nu, 6e14);
  assert.equal(r.cvet.id, 'zelenyy');

  const r2 = reshitVolnu({ v: { val: '3 · 10⁸', ed: 'ms' }, nu: { val: '100', ed: 'mgz' } });
  blizko(r2.si.l, 3);

  const r3 = reshitVolnu({ v: { val: '300', ed: 'kms' }, nu: { val: '1', ed: 'ggz' } });
  blizko(r3.si.l, 3e-4);

  const r4 = reshitVolnu({ v: { val: '340', ed: 'ms' }, T: { val: '2', ed: 'ms' } });
  blizko(r4.si.l, 0.68);
});

test('форматирование больших и малых чисел', () => {
  assert.equal(formatChislo(5e14), '5 · 10¹⁴');
  assert.equal(formatChislo(5e14, { html: true }), '5 · 10<sup>14</sup>');
  assert.equal(formatChislo(3e8), '3 · 10⁸');
  assert.equal(formatChislo(0.5), '0,5');
  assert.equal(formatChislo(340), '340');
});

test('цвета видимого света 380–760 нм', () => {
  assert.equal(CVETA.length, 7);
  assert.equal(cvetPoDline(379e-9), null);
  assert.equal(cvetPoDline(761e-9), null);
  assert.equal(cvetPoDline(400e-9).id, 'fioletovyy');
  assert.equal(cvetPoDline(460e-9).id, 'siniy');
  assert.equal(cvetPoDline(490e-9).id, 'goluboy');
  assert.equal(cvetPoDline(530e-9).id, 'zelenyy');
  assert.equal(cvetPoDline(575e-9).id, 'zheltyy');
  assert.equal(cvetPoDline(605e-9).id, 'oranzhevyy');
  assert.equal(cvetPoDline(700e-9).id, 'krasnyy');
  assert.equal(cvetPoDline(760e-9).id, 'krasnyy');
});

test('переход из воздуха в воду: частота прежняя, λ растёт', () => {
  const r = perehodSredy(340, 1500, 500);
  assert.equal(r.oshibka, '');
  blizko(r.l1, 0.68);
  blizko(r.l2, 3);
  blizko(r.raz, 1500 / 340);
  assert.ok(r.l2 > r.l1);
});

test('SVG волны: корректные координаты без NaN и без наложения подписей на кривую', () => {
  const svg = risunokVolny({ count: 3, lText: 'λ = 2 м', aText: 'A', width: 360, height: 176, amp: 42 });
  assert.ok(!/NaN|undefined|Infinity/.test(svg));
  // Проверяем, что подпись λ выше самого верхнего гребня (yMid - amp)
  const yMid = Math.round(176 * 0.58);
  const yCrest = yMid - 42;
  const m = svg.match(/<text x="[\d.]+" y="([\d.]+)"[^>]*>λ = 2 м<\/text>/);
  assert.ok(m, 'подпись λ найдена');
  assert.ok(Number(m[1]) < yCrest - 12, `подпись λ (${m[1]}) должна быть выше гребня (${yCrest})`);
});

test('тренажёр содержит не меньше 60 проверенных вопросов без процентов', () => {
  const Q = sozdatVoprosy();
  assert.ok(Q.length >= 60, `вопросов ${Q.length} < 60`);
  const texts = new Set();
  for (const q of Q) {
    assert.ok(q.v.length === 3, 'ровно 3 варианта');
    assert.equal(q.v.filter((x) => x.verno).length, 1, 'ровно 1 верный вариант');
    assert.ok(!/%/.test(q.vopros) && !/%/.test(q.otvet), 'без процентов');
    assert.ok(!/NaN|undefined/.test(q.vopros + q.otvet + q.razbor));
    texts.add(`${q.tip}:${q.vopros}:${q.otvet}`);
  }
  assert.equal(texts.size, Q.length, 'без повторяющихся вопросов');
  assert.equal(SHKALA_EM.length, 6);
});

test('задачи на печатном листе сходятся с движком', () => {
  for (const z of LIST_ZADACHI) {
    const vvod = {};
    if (z.v) vvod.v = { val: String(z.v), ed: 'ms' };
    if (z.nu) vvod.nu = { val: String(z.nu), ed: 'gz' };
    if (z.T) vvod.T = { val: String(z.T), ed: 's' };
    if (z.l) vvod.l = { val: String(z.l), ed: 'm' };
    const r = reshitVolnu(vvod);
    assert.equal(r.oshibka, '', z.q);
  }
  assert.equal(PEREVOD_ZADACHI.length, 12);
});
