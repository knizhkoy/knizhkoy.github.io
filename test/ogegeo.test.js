import test from 'node:test';
import assert from 'node:assert/strict';
import { META, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/ogegeo-dannye.js';
import { PLANY } from '../site/js/engine/ogegeo-plan.js';
import {
  calcScaleDistance, calcZoneTime, gotovyyVariant, itogVariantBally,
  normOtvet, ocenkaPoBallam, proveritOtvet, sobratVariant, summaBallov, svgZadaniya, uslovieVVariante, zadaniyaPoTipu,
} from '../site/js/engine/ogegeo.js';

test('структура работы: 30 заданий, 31 балл, 150 минут, порог 12 и 23', () => {
  assert.equal(META.tasksCount, 30);
  assert.equal(META.maxPoints, 31);
  assert.equal(META.minutes, 150);
  assert.equal(META.minPass, 12);
  assert.equal(META.profileMin, 23);
  assert.equal(STRUCTURE.length, 30);
  assert.equal(STRUCTURE.reduce((s, r) => s + r[3], 0), 31);
});

test('достаточное количество заданий на каждый номер (14 кратких, 4 для № 12, 8 для № 29 и 30)', () => {
  for (const tp of TYPE_ORDER) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    const need = { 12: 4, 29: 8, 30: 8 }[tp] ?? 14;
    assert.ok(cnt >= need, `Номер ${tp}: ожидалось >= ${need}, получено ${cnt}`);
  }
});

test('развёрнутые – № 12, 29, 30, уровни и баллы по спецификации 2027', () => {
  const nomera = (l) => l.map((r) => r[0]).join();
  assert.equal(nomera(STRUCTURE.filter((r) => !r[4])), '12,29,30');
  assert.equal(nomera(STRUCTURE.filter((r) => r[2] === 'П')), '3,7,12,15,16,17,18,21,22,24,27');
  assert.equal(nomera(STRUCTURE.filter((r) => r[2] === 'В')), '11,30');
  for (const t of TASKS) {
    const r = STRUCTURE[Number(t.type) - 1];
    assert.equal(t.auto, r[4], t.id); assert.equal(t.points, r[3], t.id);
    assert.ok(t.id.startsWith(`g${t.type}-`), t.id);
    assert.ok(t.auto || t.criteria, t.id);
  }
  assert.equal(new Set(TASKS.map((t) => t.id)).size, TASKS.length);
  // порядок № 19–27 – как в демоверсии
  const nach = { 19: 'Расположите города в порядке', 21: 'Определите субъект', 26: 'Жители городов встречают Новый год' };
  for (const [tp, s] of Object.entries(nach)) assert.ok(zadaniyaPoTipu(tp)[0].prompt.startsWith(s), tp);
});

test('№ 28–30 – три вопроса к одному тексту, у каждого варианта свой текст', () => {
  const tekst = (t) => t.prompt.slice(0, t.prompt.indexOf('» ') + 1);
  const vse = [...VARIANTS.map((_, i) => gotovyyVariant(i)), ...Array.from({ length: 60 }, (_, i) => sobratVariant(i + 1))];
  for (const v of vse) {
    const [a, b, c] = v.slice(27);
    assert.ok(tekst(a).length > 150 && tekst(a) === tekst(b) && tekst(b) === tekst(c), a.id);
    assert.equal(uslovieVVariante(a), a.prompt);
    for (const t of [b, c]) assert.match(uslovieVVariante(t), /^По тексту из задания 28\. [А-Я].+[?.]$/);
  }
  assert.equal(new Set(VARIANTS.map((_, i) => tekst(gotovyyVariant(i)[27]))).size, 8);
  for (const t of zadaniyaPoTipu('28').filter((x) => x.ili)) for (const o of [t.answer, ...t.ili]) assert.ok(proveritOtvet(t, o).verno, `${t.id}: ${o}`);
  const [kbr, , , , lena] = zadaniyaPoTipu('28');
  assert.ok(proveritOtvet(kbr, 'кабардино балкария').verno && proveritOtvet(lena, 'Лена.').verno && !proveritOtvet(lena, 'Енисей').verno && !proveritOtvet(lena, '').verno);
});

test('нет длинного тире, все поля заполнены, нет мусорных хвостов', () => {
  const dump = JSON.stringify({ META, STRUCTURE, TASKS });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  for (const t of TASKS) {
    assert.ok(t.id && t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0 && t.fakt, t.id);
    if (t.options) {
      for (const opt of t.options) {
        assert.ok(opt && opt.trim().length > 0, `${t.id}: пустой вариант`);
      }
    }
  }
});

test('задания с выбором ответа: 4 уникальных варианта и сбалансированные позиции', () => {
  const mcqTypes = [...new Set(TASKS.filter((t) => t.options).map((t) => t.type))];
  assert.ok(mcqTypes.length >= 6);
  for (const tp of mcqTypes) {
    const list = TASKS.filter((t) => t.type === tp && t.options);
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0 };
    for (const t of list) {
      assert.equal(t.options.length, 4, `${t.id}: должно быть 4 варианта`);
      assert.equal(new Set(t.options.map((s) => s.trim().toLowerCase())).size, 4, `${t.id}: дубли вариантов`);
      assert.ok(counts[t.answer] !== undefined, `${t.id}: неверный номер ответа ${t.answer}`);
      counts[t.answer] += 1;
    }
    for (const k of ['1', '2', '3', '4']) {
      assert.ok(counts[k] >= 2, `Тип ${tp}: позиция ${k} встречается только ${counts[k]} раз`);
    }
  }
});

test('№ 9–11: ответы пересчитаны по самому плану местности', () => {
  assert.equal(PLANY.length, 14);
  const STORONY = ['север', 'северо-восток', 'восток', 'юго-восток', 'юг', 'юго-запад', 'запад', 'северо-запад'];
  const vse = { 9: [], 10: [], 11: [] };
  for (const t of TASKS.filter((x) => ['9', '10', '11'].includes(x.type))) {
    const p = PLANY[t.svgData.n];
    const [a, b, c] = p.o;
    vse[t.type].push(t.answer);
    if (t.type === '9') assert.equal(Number(t.answer), Math.hypot(a[1] - b[1], a[2] - b[2]) * p.kl, t.id);
    if (t.type === '10') {
      const az = (Math.round((Math.atan2(c[1] - b[1], b[2] - c[2]) * 180) / Math.PI) + 360) % 360;
      assert.equal(az % 45, 0, t.id);
      assert.equal(t.answer, /^\d+$/.test(t.answer) ? String(az) : STORONY[az / 45], t.id);
    }
    if (t.type === '11') {
      const nado = t.prompt.includes('высоту точки Б') ? p.niz + p.kb * p.shag : (p.kb - p.ka) * p.shag;
      assert.equal(Number(t.answer), nado, t.id);
    }
  }
  for (const k of Object.keys(vse)) for (const o of vse[k]) assert.ok(vse[k].filter((x) => x === o).length <= 4, `№ ${k}: ${o}`);
});

test('№ 9–11 собранного варианта – к одному плану; ответы с единицами и формами слов', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const v = sobratVariant(seed).filter((t) => ['9', '10', '11'].includes(t.type));
    assert.equal(new Set(v.map((t) => t.svgData.n)).size, 1);
  }
  const da = (answer, raw) => proveritOtvet({ answer }, raw).verno;
  assert.ok(da('640', '640 мм') && da('750', '750 мм рт. ст.') && da('6:30', '06:30') && da('23', '23 тыс.'));
  assert.ok(da('северо-восток', 'На северо-востоке') && da('юг', 'юг') && da('северо-восток', 'северо восток'));
  assert.ok(!da('северо-восток', 'восток') && !da('юг', 'юго-запад') && !da('6:30', '16:30'));
});

test('калькуляторы масштаба и времени', () => {
  assert.equal(calcScaleDistance('100', '3,5').meters, 350);
  assert.equal(calcScaleDistance('0', '2').error !== undefined, true);
  assert.equal(calcZoneTime(22, 4).localHour, 2);
  assert.equal(calcZoneTime(22, 4).dayShift, 'следующие сутки');
});

test('SVG генерируются без NaN и undefined для всех графических заданий', () => {
  for (const t of TASKS.filter((x) => x.svgType)) {
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg'), t.id);
    assert.equal(/NaN|undefined|null/.test(svg), false, `${t.id}: битый SVG`);
  }
});

test('нормализация и проверка ответов (регистр, ё/е, запятая, пробелы)', () => {
  assert.equal(normOtvet('  Чёрные   Земли! '), 'черные земли');
  assert.equal(normOtvet(' 0,5 '), '0.5');
  assert.equal(normOtvet('−4'), '-4');
  const t9 = TASKS.find((t) => t.type === '9');
  assert.equal(proveritOtvet(t9, `${t9.answer} м`).verno, true);
  assert.equal(proveritOtvet(t9, ` ${t9.answer} `).verno, true);
});

test('8 готовых и 300 собранных вариантов: сумма 31 балл, без повторов и пустот', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, 30);
    assert.equal(summaBallov(v), 31);
    assert.equal(new Set(v.map((t) => t.id)).size, 30);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, 30);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 31);
  }
});

test('шкала перевода баллов в отметку (0–11, 12–18, 19–25, 26–31)', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(11), 2);
  assert.equal(ocenkaPoBallam(12), 3);
  assert.equal(ocenkaPoBallam(18), 3);
  assert.equal(ocenkaPoBallam(19), 4);
  assert.equal(ocenkaPoBallam(25), 4);
  assert.equal(ocenkaPoBallam(26), 5);
  assert.equal(ocenkaPoBallam(31), 5);
  const v = gotovyyVariant(0);
  assert.equal(itogVariantBally(v, v.map((t) => t.points)), 31);
});
