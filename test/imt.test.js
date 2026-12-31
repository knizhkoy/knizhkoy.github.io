// Тесты движка и листов страницы «Калькулятор ИМТ».
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adultBmi,
  adultScaleSvg,
  childBmi,
  childCurveSvg,
  DETI_NOT,
  diapazonVesa,
  diaryChartSvg,
  fmt,
  formatRusDate,
  kategVzroslyy,
  lmsAt,
  lmsSd,
  monthsBetween,
  normCdf,
  parseRusDate,
  vozrastSlovo,
  VZROSLYE_POROGI,
  zFromBmi,
} from '../site/js/engine/imt.js';
import { LMS_BOYS, LMS_GIRLS } from '../site/js/engine/imt-lms.js';
import { NABORY } from '../scripts/lib/imt-nabor.mjs';

const calcIndep = (r, v) => v / ((r / 100) ** 2);

test('1. Взрослый ИМТ: независимый пересчёт на 40 парах рост/вес', () => {
  const rosty = [150, 155, 160, 165, 170, 175, 180, 185];
  const vesa = [48, 56, 68, 82, 96];
  for (const r of rosty) {
    for (const v of vesa) {
      const res = adultBmi(r, v);
      assert.equal(res.oshibka, undefined);
      const exp = calcIndep(r, v);
      assert.ok(Math.abs(res.imt - exp) < 1e-9, `рост ${r} вес ${v}`);
      assert.equal(res.imtR, Math.round(exp * 10) / 10);
      assert.ok(res.vesMin < res.vesMax);
      assert.ok(Math.abs(res.vesMin - 18.5 * ((r / 100) ** 2)) < 1e-9);
      assert.ok(Math.abs(res.vesMax - 24.9 * ((r / 100) ** 2)) < 1e-9);
    }
  }
});

test('2. Взрослый ИМТ: категории ВОЗ и флаг врача (16 проверок)', () => {
  const cases = [
    [14.5, 'def3', true],
    [15.99, 'def3', true],
    [16.0, 'def2', true],
    [16.9, 'def2', true],
    [17.0, 'def1', false],
    [18.4, 'def1', false],
    [18.5, 'norma', false],
    [22.0, 'norma', false],
    [24.9, 'norma', false],
    [25.0, 'izbyt', false],
    [29.9, 'izbyt', false],
    [30.0, 'oz1', true],
    [34.9, 'oz1', true],
    [35.0, 'oz2', true],
    [39.9, 'oz2', true],
    [40.0, 'oz3', true],
  ];
  for (const [val, id, vrach] of cases) {
    const k = kategVzroslyy(val);
    assert.equal(k.id, id, `ИМТ ${val}`);
    assert.equal(k.vrach, vrach, `vrach для ${val}`);
  }
  assert.equal(VZROSLYE_POROGI.length, 8);
});

test('3. Ввод и граничные ошибки для взрослых (14 проверок)', () => {
  assert.ok(adultBmi('', '68').oshibka);
  assert.ok(adultBmi('170', '').oshibka);
  assert.ok(adultBmi('abc', '68').oshibka);
  assert.ok(adultBmi('0', '68').oshibka);
  assert.ok(adultBmi('170', '0').oshibka);
  assert.ok(adultBmi('-170', '68').oshibka);
  assert.ok(adultBmi('170', '-50').oshibka);
  assert.ok(adultBmi('90', '68').oshibka);
  assert.ok(adultBmi('260', '68').oshibka);
  assert.ok(adultBmi('170', '15').oshibka);
  assert.ok(adultBmi('170', '350').oshibka);
  assert.ok(!adultBmi('170,5', '68,2').oshibka);
  assert.ok(!adultBmi('170.5', '68.2').oshibka);
  assert.ok(!adultBmi('341/2', '136/2').oshibka);
});

test('4. Таблицы ВОЗ 2007 LMS: мальчики и девочки (84 контрольных значения)', () => {
  assert.equal(LMS_BOYS.length, 168);
  assert.equal(LMS_GIRLS.length, 168);
  const boysRef = [
    [61, 13.0, 15.3, 16.6, 18.3],
    [72, 13.0, 15.3, 16.8, 18.5],
    [84, 13.1, 15.5, 17.0, 19.0],
    [96, 13.3, 15.7, 17.4, 19.7],
    [120, 13.7, 16.4, 18.5, 21.4],
    [144, 14.5, 17.5, 19.9, 23.6],
    [168, 15.5, 19.0, 21.8, 25.9],
    [180, 16.0, 19.8, 22.7, 27.0],
    [192, 16.5, 20.5, 23.5, 27.9],
    [216, 17.3, 21.7, 24.9, 29.2],
    [228, 17.6, 22.2, 25.4, 29.7],
  ];
  const girlsRef = [
    [61, 12.7, 15.2, 16.9, 18.9],
    [72, 12.7, 15.3, 17.0, 19.2],
    [84, 12.7, 15.4, 17.3, 19.8],
    [96, 12.9, 15.7, 17.7, 20.6],
    [120, 13.5, 16.6, 19.0, 22.6],
    [144, 14.4, 18.0, 20.8, 25.0],
    [168, 15.4, 19.6, 22.7, 27.3],
    [180, 15.9, 20.2, 23.5, 28.2],
    [192, 16.2, 20.7, 24.1, 28.9],
    [216, 16.4, 21.3, 24.8, 29.5],
    [228, 16.5, 21.4, 25.0, 29.7],
  ];
  const zs = [-2, 0, 1, 2];
  for (const [m, ...exp] of boysRef) {
    const lms = lmsAt('m', m);
    zs.forEach((z, i) => {
      const got = Number(lmsSd(lms, z).toFixed(1));
      assert.equal(got, exp[i], `мальчики ${m} мес z=${z}`);
    });
  }
  for (const [m, ...exp] of girlsRef) {
    const lms = lmsAt('f', m);
    zs.forEach((z, i) => {
      const got = Number(lmsSd(lms, z).toFixed(1));
      assert.equal(got, exp[i], `девочки ${m} мес z=${z}`);
    });
  }
});

test('5. Обратимость LMS z-оценки и нормальное распределение (46 проверок)', () => {
  for (const pol of ['m', 'f']) {
    for (const m of [65, 100, 144, 190, 225]) {
      const lms = lmsAt(pol, m);
      for (const z of [-2.5, -1, 0, 1.5]) {
        const bmi = lmsSd(lms, z);
        const back = zFromBmi(bmi, lms);
        assert.ok(Math.abs(back - z) < 1e-6, `${pol} ${m} ${z}`);
      }
    }
  }
  assert.ok(Math.abs(normCdf(0) - 0.5) < 1e-6);
  assert.ok(Math.abs(normCdf(1) - 0.8413447) < 1e-5);
  assert.ok(Math.abs(normCdf(-1) - 0.1586553) < 1e-5);
  assert.ok(Math.abs(normCdf(2) - 0.9772499) < 1e-5);
  assert.ok(Math.abs(normCdf(-2) - 0.0227501) < 1e-5);
  assert.equal(lmsAt('m', 60), null);
  assert.equal(lmsAt('f', 229), null);
});

test('6. Экстремальные z-оценки (|z| > 3) по правилу ВОЗ 2007 (4 проверки)', () => {
  const lms = lmsAt('m', 120);
  const sd3 = lmsSd(lms, 3);
  const sd2 = lmsSd(lms, 2);
  const zHigh = zFromBmi(sd3 + (sd3 - sd2), lms);
  assert.ok(Math.abs(zHigh - 4) < 1e-6);
  const sdm3 = lmsSd(lms, -3);
  const sdm2 = lmsSd(lms, -2);
  const zLow = zFromBmi(sdm3 - (sdm2 - sdm3), lms);
  assert.ok(Math.abs(zLow - (-4)) < 1e-6);
  assert.ok(zFromBmi(sd3 + 0.5, lms) > 3);
  assert.ok(zFromBmi(sdm3 - 0.5, lms) < -3);
});

test('7. Даты, возраст и детский расчёт (18 проверок)', () => {
  const d1 = parseRusDate('15.04.2016');
  const d2 = parseRusDate('30.12.2026');
  assert.ok(d1 && d2);
  assert.equal(formatRusDate(d1), '15.04.2016');
  assert.equal(formatRusDate(d2), '30.12.2026');
  assert.equal(parseRusDate('31.02.2020'), null);
  assert.equal(parseRusDate('99.13.2020'), null);
  assert.equal(parseRusDate('не дата'), null);
  const mes = monthsBetween(d1, d2);
  assert.ok(mes > 128 && mes < 129);
  assert.equal(vozrastSlovo(120), '10 лет');
  assert.equal(vozrastSlovo(121), '10 лет 1 мес.');
  const ch = childBmi('m', '15.04.2016', '30.12.2026', '140', '35');
  assert.equal(ch.oshibka, undefined);
  assert.ok(ch.z > 0 && ch.z < 1);
  assert.ok(ch.perc > 50 && ch.perc < 90);
  assert.equal(ch.kategId, 'norma');
  assert.ok(childBmi('m', '15.04.2023', '30.12.2026', '100', '15').oshibka);
  assert.ok(childBmi('f', '15.04.2000', '30.12.2026', '165', '60').oshibka);
  assert.ok(childBmi('m', '30.12.2026', '15.04.2016', '140', '35').oshibka);
  assert.ok(DETI_NOT.includes('педиатр'));
});

test('8. SVG-графики, форматирование и диапазон веса (8 проверок)', () => {
  assert.equal(fmt(23.529, 1), '23,5');
  assert.equal(fmt(-1.24, 1), '−1,2');
  const [lo, hi] = diapazonVesa(170);
  assert.ok(lo > 53 && lo < 54);
  assert.ok(hi > 71.5 && hi < 72.5);
  assert.ok(adultScaleSvg(23.5).includes('<svg'));
  assert.ok(childCurveSvg('f', 120, 17).includes('<svg'));
  assert.ok(diaryChartSvg([{ dt: parseRusDate('01.01.2026'), imt: 22.5 }, { dt: parseRusDate('01.06.2026'), imt: 22.8 }]).includes('<svg'));
  assert.equal(diaryChartSvg([]), '');
});

test('9. Листы А4 NABORY.imt: 4 набора, уникальные поля, без NaN (16 проверок)', () => {
  const n = NABORY.imt;
  assert.ok(n);
  assert.equal(n.LISTY.length, 4);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(n.LISTY.map((x) => x[k])).size, n.LISTY.length, `повтор ${k}`);
  }
  let totalSvg = 0;
  for (const item of n.LISTY) {
    const svgs = item.listy();
    assert.ok(svgs.length >= 1);
    for (const svg of svgs) {
      totalSvg++;
      assert.ok(svg.includes('<svg'));
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), `ошибка в листе ${item.id}`);
    }
  }
  assert.equal(totalSvg, 9); // 1 таблица + 5 ростомер + 1 дневник + 2 задачи/ответы
});
