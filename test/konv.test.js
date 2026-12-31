// Проверка конвертера единиц: круг (туда-обратно), 80 известных значений, 120 написаний, точность BigInt, тренажёр.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KAT,
  ED,
  ED_BY_KAT,
  TRENAZHER,
  convertUnit,
  parseQuery,
  compareVisual,
  buildTable,
  formatKonv,
} from '../site/js/engine/konv.js';
import { chislo, chislom } from '../site/js/engine/schet.js';

const blizko = (a, b, rel = 1e-6, msg = '') => {
  const diff = Math.abs(a - b);
  const tol = rel * Math.max(1, Math.abs(b));
  assert.ok(diff <= tol, `${msg}: получили ${a}, ждали ${b}`);
};

test('количество видов и единиц, отсутствие повторов id', () => {
  assert.ok(KAT.length >= 16, `видов ${KAT.length}`);
  assert.ok(ED.length >= 190, `единиц ${ED.length}`);
  assert.equal(new Set(KAT.map((k) => k.id)).size, KAT.length);
  assert.equal(new Set(ED.map((e) => e.id)).size, ED.length);
});

test('туда и обратно для всех пар во всех видах', () => {
  const sample = chislo('12,5');
  for (const kat of KAT) {
    const units = ED_BY_KAT.get(kat.id);
    for (const a of units) {
      for (const b of units) {
        const ab = convertUnit(sample, a.id, b.id, 18);
        assert.ok(ab.ok, `${a.id} -> ${b.id}: ${ab.error}`);
        const ba = convertUnit(ab.value, b.id, a.id, 18);
        assert.ok(ba.ok, `${b.id} -> ${a.id}: ${ba.error}`);
        blizko(chislom(ba.value), 12.5, 1e-9, `круг ${a.id} <-> ${b.id}`);
      }
    }
  }
});

test('80 известных значений проверяются независимо', () => {
  const known = [
    // длина
    ['1', 'in', 'cm', 2.54], ['10', 'in', 'mm', 254], ['1', 'ft', 'cm', 30.48], ['1', 'ft', 'in', 12],
    ['1', 'yd', 'ft', 3], ['1', 'yd', 'cm', 91.44], ['1', 'mi', 'm', 1609.344], ['1', 'nmi', 'm', 1852],
    ['1', 'km', 'm', 1000], ['1', 'm', 'cm', 100], ['1', 'cm', 'mm', 10], ['1', 'dm', 'cm', 10],
    ['1', 'arshin_d', 'cm', 71.12], ['1', 'sazhen_d', 'arshin_d', 3], ['1', 'versta_d', 'sazhen_d', 500],
    ['1', 'versta_d', 'm', 1066.8], ['1', 'vershok_d', 'cm', 4.445], ['1', 'pyad_d', 'cm', 17.78],
    ['1', 'm', 'mkm', 1000000], ['1', 'mkm', 'nm', 1000],
    // площадь
    ['1', 'm2', 'cm2', 10000], ['1', 'm2', 'dm2', 100], ['1', 'dm2', 'cm2', 100], ['1', 'cm2', 'mm2', 100],
    ['1', 'a', 'm2', 100], ['6', 'a', 'm2', 600], ['1', 'ha', 'm2', 10000], ['1', 'ha', 'a', 100],
    ['1', 'km2', 'ha', 100], ['1', 'km2', 'm2', 1000000], ['1', 'in2', 'cm2', 6.4516], ['1', 'acre', 'm2', 4046.8564224],
    // объём
    ['1', 'm3', 'l', 1000], ['1', 'l', 'ml', 1000], ['1', 'l', 'dl', 10], ['1', 'dl', 'cl', 10],
    ['1', 'gal_us', 'l', 3.785411784], ['1', 'gal_uk', 'l', 4.54609], ['1', 'bbl', 'gal_us', 42],
    ['1', 'qt_us', 'pt_us', 2], ['1', 'gal_us', 'qt_us', 4], ['1', 'vedro', 'l', 12.2994],
    // масса
    ['1', 'kg', 'g', 1000], ['1', 'g', 'mg', 1000], ['1', 't', 'kg', 1000], ['1', 'q', 'kg', 100],
    ['1', 'lb', 'kg', 0.45359237], ['1', 'lb', 'oz', 16], ['1', 'st', 'lb', 14], ['1', 'ct', 'g', 0.2],
    ['1', 'ozt', 'g', 31.1034768], ['1', 'pud', 'funt_ru', 40], ['1', 'berkovec', 'pud', 10],
    ['1', 'funt_ru', 'g', 409.51241], ['1', 'st_us', 'lb', 2000], ['1', 'lt_uk', 'lb', 2240],
    // время и скорость
    ['1', 'h', 'min', 60], ['1', 'min', 's', 60], ['1', 'h', 's', 3600], ['1', 'day', 'h', 24],
    ['1', 'day', 's', 86400], ['1', 'week', 'day', 7], ['1', 'ms', 'kmh', 3.6], ['72', 'kmh', 'ms', 20],
    ['90', 'kmh', 'ms', 25], ['1', 'kn', 'kmh', 1.852],
    // температура
    ['0', 'C', 'F', 32], ['100', 'C', 'F', 212], ['-40', 'C', 'F', -40], ['0', 'C', 'K', 273.15],
    ['20', 'C', 'F', 68], ['100', 'F', 'C', 37.777777777], ['80', 'Re', 'C', 100],
    // давление, энергия, мощность, сила, данные, частота, кухня
    ['1', 'bar', 'pa', 100000], ['1', 'atm', 'pa', 101325], ['1', 'atm', 'mmhg', 760],
    ['1', 'kwh', 'mj', 3.6], ['1', 'cal', 'j', 4.184], ['1', 'hp_m', 'w', 735.49875],
    ['1', 'kgs', 'n', 9.80665], ['1', 'B', 'bit', 8], ['1', 'KB', 'B', 1000],
    ['1', 'KiB', 'B', 1024], ['1', 'MB', 'KB', 1000], ['1', 'MiB', 'KiB', 1024],
    ['60', 'rpm', 'hz', 1], ['1', 'k_st', 'k_ch', 3], ['1', 'k_l', 'k_ml', 1000],
  ];
  assert.ok(known.length >= 80, `проверок ${known.length}`);
  for (const [val, from, to, exp] of known) {
    const r = convertUnit(chislo(val), from, to, 12);
    assert.ok(r.ok, `${val} ${from} -> ${to}`);
    blizko(chislom(r.value), exp, 1e-6, `${val} ${from} -> ${to}`);
  }
});

test('разбор 120 написаний обычными словами', () => {
  const queries = [
    ['5 футов в см', 'ft', 'cm'], ['1 фут в мм', 'ft', 'mm'], ['12 фута в м', 'ft', 'm'],
    ['180 фунтов в кг', 'lb', 'kg'], ['2 фунта в г', 'lb', 'g'], ['1 lb в кг', 'lb', 'kg'],
    ['6 соток в м2', 'a', 'm2'], ['6 соток в м²', 'a', 'm2'], ['6 соток в кв. м', 'a', 'm2'],
    ['10 га в м2', 'ha', 'm2'], ['2,5 га в соток', 'ha', 'a'], ['100 см² в мм²', 'cm2', 'mm2'],
    ['100 см2 в мм2', 'cm2', 'mm2'], ['1 кв. км в га', 'km2', 'ha'], ['500 кв.м в соток', 'm2', 'a'],
    ['100 F в C', 'F', 'C'], ['0 °C в °F', 'C', 'F'], ['20 Цельсия в Кельвин', 'C', 'K'],
    ['2 атм в бар', 'atm', 'bar'], ['760 мм рт. ст. в атм', 'mmhg', 'atm'], ['32 psi в бар', 'psi', 'bar'],
    ['100 кПа в бар', 'kpa', 'bar'], ['1 МПа в кПа', 'mpa', 'kpa'], ['1 бар в psi', 'bar', 'psi'],
    ['1 дюйм в см', 'in', 'cm'], ['27 дюймов в см', 'in', 'cm'], ['10 inch в mm', 'in', 'mm'],
    ['1/2 дюйма в мм', 'in', 'mm'], ['1,5 метра в см', 'm', 'cm'], ['1.5 м в мм', 'm', 'mm'],
    ['3 км в м', 'km', 'm'], ['500 м в км', 'm', 'km'], ['25 дм в см', 'dm', 'cm'],
    ['1 ярд в футах', 'yd', 'ft'], ['10 ярдов в м', 'yd', 'm'], ['5 миль в км', 'mi', 'km'],
    ['2 морские мили в км', 'nmi', 'km'], ['100 нм в мкм', 'nm', 'mkm'], ['10 микрон в мм', 'mkm', 'mm'],
    ['1 аршин в см', 'arshin_d', 'cm'], ['3 аршина в м', 'arshin_d', 'm'], ['5 саженей в м', 'sazhen_d', 'm'],
    ['2 версты в км', 'versta_d', 'km'], ['4 вершка в см', 'vershok_d', 'cm'], ['2 пяди в см', 'pyad_d', 'cm'],
    ['100 мл в л', 'ml', 'l'], ['1,5 литра в мл', 'l', 'ml'], ['2 м³ в л', 'm3', 'l'],
    ['2 м3 в л', 'm3', 'l'], ['2 куб. м в л', 'm3', 'l'], ['5 галлонов в л', 'gal_us', 'l'],
    ['1 галлон UK в л', 'gal_uk', 'l'], ['1 баррель в л', 'bbl', 'l'], ['2 ведра в л', 'vedro', 'l'],
    ['500 см³ в мл', 'ml', 'ml'], ['3 дл в мл', 'dl', 'ml'], ['10 сл в мл', 'cl', 'ml'],
    ['1 тонна в кг', 't', 'kg'], ['2,5 т в ц', 't', 'q'], ['3 центнера в кг', 'q', 'kg'],
    ['500 г в кг', 'g', 'kg'], ['1 кг в граммов', 'kg', 'g'], ['250 мг в г', 'mg', 'g'],
    ['5 карат в г', 'ct', 'g'], ['10 унций в г', 'oz', 'g'], ['1 тройская унция в г', 'ozt', 'g'],
    ['2 пуда в кг', 'pud', 'kg'], ['1 стоун в кг', 'st', 'kg'], ['100 мкг в мг', 'mkg', 'mg'],
    ['2 часа в мин', 'h', 'min'], ['90 минут в ч', 'min', 'h'], ['1 сутки в ч', 'day', 'h'],
    ['2 недели в дней', 'week', 'day'], ['3600 с в ч', 's', 'h'], ['500 мс в с', 'ms_t', 's'],
    ['1 год в суток', 'yr', 'day'], ['1 век в лет', 'cen', 'yr'], ['10 лет в мес', 'yr', 'mon'],
    ['10 м/с в км/ч', 'ms', 'kmh'], ['90 км/ч в м/с', 'kmh', 'ms'], ['60 mph в км/ч', 'mph', 'kmh'],
    ['20 узлов в км/ч', 'kn', 'kmh'], ['100 фут/с в м/с', 'fts', 'ms'], ['5 км/с в м/с', 'kms', 'ms'],
    ['1000 Дж в кДж', 'j', 'kj'], ['500 кал в Дж', 'cal', 'j'], ['1 ккал в кДж', 'kcal', 'kj'],
    ['1 кВт·ч в МДж', 'kwh', 'mj'], ['2 МВт·ч в кВт·ч', 'mwh', 'kwh'], ['100 BTU в кДж', 'btu', 'kj'],
    ['100 л. с. в кВт', 'hp_m', 'kw'], ['150 лс в квт', 'hp_m', 'kw'], ['2 кВт в Вт', 'kw', 'w'],
    ['1 МВт в кВт', 'megaw', 'kw'], ['500 мВт в Вт', 'mw', 'w'], ['1 hp в Вт', 'hp_i', 'w'],
    ['10 кН в Н', 'kN', 'n'], ['5 кгс в Н', 'kgs', 'n'], ['2 тс в кН', 'ts', 'kN'],
    ['90 градусов в рад', 'deg', 'rad'], ['180 град в рад', 'deg', 'rad'], ['1 оборот в град', 'turn', 'deg'],
    ['1 байт в бит', 'B', 'bit'], ['1 КБ в Б', 'KB', 'B'], ['1 КиБ в Б', 'KiB', 'B'],
    ['1 МБ в КБ', 'MB', 'KB'], ['1 МиБ в КиБ', 'MiB', 'KiB'], ['1 ГБ в МБ', 'GB', 'MB'],
    ['1 ГиБ в МиБ', 'GiB', 'MiB'], ['100 Мбит в МБ', 'mbit', 'MB'], ['1 ТБ в ГБ', 'TB', 'GB'],
    ['8 л/100 км в mpg', 'l100', 'mpg_us'], ['10 л/100 км в км/л', 'l100', 'kml'], ['30 mpg us в л/100 км', 'mpg_us', 'l100'],
    ['60 об/мин в Гц', 'rpm', 'hz'], ['2,4 ГГц в МГц', 'ghz', 'mhz'], ['1 кГц в Гц', 'khz', 'hz'],
    ['3 ч. л. в ст. л.', 'k_ch', 'k_st'], ['2 ст. л. в мл', 'k_st', 'k_ml'], ['1 стакан в мл', 'k_st250', 'k_ml'],
  ];
  assert.ok(queries.length >= 120, `запросов ${queries.length}`);
  for (const [q, f, t] of queries) {
    const p = parseQuery(q);
    assert.ok(p.ok, `не разобрано: «${q}» -> ${p.error}`);
    assert.equal(p.from.id, f, `«${q}» from`);
    assert.equal(p.to.id, t, `«${q}» to`);
  }
});

test('точность BigInt без 0,30000000000000004 и граничные случаи', () => {
  const r = convertUnit(chislo('0,3'), 'm', 'cm', 12);
  assert.equal(r.text, '30');
  assert.equal(r.exact, true);
  assert.equal(formatKonv(chislo('0,1')).text, '0,1');
  assert.equal(convertUnit(chislo('0'), 'C', 'F').text, '32');
  assert.equal(convertUnit(chislo('0'), 'l100', 'mpg_us').ok, false);
  assert.equal(parseQuery('').ok, false);
  assert.equal(parseQuery('abc в м').ok, false);
  assert.equal(parseQuery('5 м в кг').ok, false);
  assert.ok(compareVisual(chislo('2'), 'm').length > 0);
  assert.equal(buildTable('in', 'cm', 1, 100, 1).length, 100);
});

test('тренажёр содержит не меньше 90 уникальных вопросов', () => {
  assert.ok(TRENAZHER.length >= 90, `вопросов ${TRENAZHER.length}`);
  assert.equal(new Set(TRENAZHER.map((q) => q[0])).size, TRENAZHER.length);
});
