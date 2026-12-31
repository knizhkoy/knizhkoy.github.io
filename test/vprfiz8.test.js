import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONSTANTS, FAQ, FORMULAS, META, MISTAKES, PARENT_TIPS, SOURCES,
  STRUCTURE, TASKS, TYPE_ORDER, VARIANTS, WEEKLY_PLAN,
} from '../site/js/engine/vprfiz8-dannye.js';
import {
  gotovyyVariant, itogVariantBally, normOtvet, ocenkaPoBallam,
  podgotovkaPoTemam, proveritOtvet, sobratVariant, summaBallov, svgZadaniya,
} from '../site/js/engine/vprfiz8.js';

const toNum = (s) => Number(String(s).replace(',', '.').replace(/\s+/g, ''));

test('структура работы и количество заданий по каждому типу', () => {
  assert.equal(META.maxPoints, 18);
  assert.equal(META.minutes, 90);
  assert.equal(META.taskCount, 10);
  assert.equal(STRUCTURE.reduce((s, r) => s + Number(r[2]), 0), 18);
  for (const tp of ['1', '2', '3', '6', '8', '9']) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 14, `Тип ${tp}: ожидалось >= 14, получено ${cnt}`);
  }
  for (const tp of ['4', '5', '7', '10']) {
    const cnt = TASKS.filter((t) => t.type === tp).length;
    assert.ok(cnt >= 3, `Тип ${tp}: ожидалось >= 3, получено ${cnt}`);
  }
});

test('нет длинного тире и все поля заданий заполнены', () => {
  const dump = JSON.stringify({
    META, SOURCES, STRUCTURE, CONSTANTS, FORMULAS,
    WEEKLY_PLAN, MISTAKES, PARENT_TIPS, FAQ, TASKS,
  });
  assert.equal(dump.includes('\u2014'), false, 'Найдено длинное тире');
  const ids = new Set();
  for (const t of TASKS) {
    assert.ok(!ids.has(t.id), `Повтор id: ${t.id}`);
    ids.add(t.id);
    assert.ok(t.prompt && t.answer !== undefined && t.hint && t.steps.length > 0, t.id);
    if (!t.auto) assert.ok(Array.isArray(t.rubric) && t.rubric.length >= 3, `Нет критериев: ${t.id}`);
  }
});

test('независимый пересчёт ответов в типах 1, 3 и 9 в единицах СИ', () => {
  const evalCalc = (c) => {
    switch (c.kind) {
      case 'ohmI': return c.U / c.R;
      case 'ohmU': return c.I * c.R;
      case 'ohmR': return c.U / c.I;
      case 'wireR': return (c.rho * c.l) / c.S;
      case 'heatK': return (c.c * c.m * c.dt) / 1000;
      case 'meltK': return c.lam * c.m;
      case 'burnM': return c.q * c.m;
      case 'curQ': return c.q / c.t;
      case 'voltA': return c.A / c.q;
      case 'workE': return c.U * c.I * c.t;
      case 'massRho': return c.rho * c.V;
      case 'joule': return c.I * c.I * c.R * c.t;
      case 'ratio': return Number((c.a / c.b).toFixed(c.dec));
      case 'div': return c.a / c.b;
      case 'mul': return c.a * c.b;
      case 'mulK': return (c.a * c.b) / 1000;
      case 'powRatio': return (c.u1 / c.u2) ** 2;
      case 'powIR': return c.I * c.I * c.R;
      case 'powUR': return (c.U * c.U) / c.R;
      case 'mechPowK': return (c.m * 10 * c.v) / 1000;
      case 'craneK': return (c.m * 10 * c.h) / c.t / 1000;
      default: throw new Error(`Неизвестный kind: ${c.kind}`);
    }
  };
  for (const t of TASKS.filter((x) => x.calc)) {
    const want = evalCalc(t.calc);
    const got = toNum(t.answer);
    assert.ok(Math.abs(got - want) < 1e-6, `${t.id}: ожидалось ${want}, в данных ${got}`);
  }
});

test('независимый пересчёт схем цепей (тип 2) и проверка SVG', () => {
  for (const t of TASKS.filter((x) => x.type === '2')) {
    const { mode, r, val, ask } = t.data;
    const [r1, r2] = r;
    let want;
    if (mode === 'series') {
      if (ask === 'uMax') want = val * Math.max(r1, r2);
      else if (ask === 'uMin') want = val * Math.min(r1, r2);
      else want = val * (r1 + r2);
    } else {
      if (ask === 'iMinR') want = val / Math.min(r1, r2);
      else if (ask === 'iMaxR') want = val / Math.max(r1, r2);
      else want = val / r1 + val / r2;
    }
    assert.ok(Math.abs(toNum(t.answer) - want) < 1e-6, `${t.id}: ожидалось ${want}, в данных ${t.answer}`);
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined|null/.test(svg), `Плохой SVG: ${t.id}`);
  }
});

test('независимый пересчёт цены деления (тип 6) и графиков (тип 8)', () => {
  for (const t of TASKS.filter((x) => x.type === '6')) {
    const want = t.data.value ?? t.data.step / t.data.div;
    if (t.data.value !== undefined) assert.ok(Math.abs((t.data.value - t.data.min) / (t.data.step / t.data.div) % 1) < 1e-6 || Math.abs((t.data.value - t.data.min) / (t.data.step / t.data.div) % 1) > 1 - 1e-6, `${t.id}: стрелка между штрихами`);
    assert.ok(Math.abs(toNum(t.answer) - want) < 1e-6, `${t.id}: ожидалось ${want}, в данных ${t.answer}`);
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined|null/.test(svg), `Плохой SVG: ${t.id}`);
  }
  for (const t of TASKS.filter((x) => x.type === '8')) {
    const [p0, p1, p2, p3] = t.data.pts;
    const ans = toNum(t.answer);
    if (/На сколько градусов/.test(t.prompt)) assert.equal(ans, Math.abs(p1[1] - p0[1]), t.id);
    else if (/температур.*(плавления|отвердевания)/.test(t.prompt)) assert.equal(ans, p1[1], t.id);
    else if (/длилось плавление|длился процесс кристаллизации|длительность плавления/.test(t.prompt)) assert.equal(ans, p2[0] - p1[0], t.id);
    else if (/в твёрдом состоянии до|в жидком состоянии/.test(t.prompt) && /охлаждение в жидком|нагревание образца в твёрдом/.test(t.prompt)) assert.equal(ans, p1[0] - p0[0], t.id);
    else if (/после полного расплавления|после кристаллизации/.test(t.prompt)) assert.equal(ans, p3[0] - p2[0], t.id);
    const svg = svgZadaniya(t);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined|null/.test(svg), `Плохой SVG: ${t.id}`);
  }
});

test('нормализация и проверка ответов', () => {
  assert.equal(normOtvet(' 0,50 ! '), '0.50');
  assert.equal(normOtvet('Ёлка'), 'елка');
  const t = TASKS.find((x) => x.id === 't1-1');
  assert.equal(proveritOtvet(t, '0.03').verno, true);
  assert.equal(proveritOtvet(t, ' 0,030 ').verno, true);
  assert.equal(proveritOtvet(t, '0.3').verno, false);
  assert.equal(proveritOtvet(t, '').pusto, true);
});

test('8 готовых вариантов и 300 собранных: сумма 18 баллов, без пустот', () => {
  assert.equal(VARIANTS.length, 8);
  for (let i = 0; i < VARIANTS.length; i++) {
    const v = gotovyyVariant(i);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.equal(summaBallov(v), 18);
    assert.equal(new Set(v.map((t) => t.id)).size, v.length);
  }
  for (let seed = 1; seed <= 300; seed++) {
    const v = sobratVariant(seed);
    assert.equal(v.length, TYPE_ORDER.length);
    assert.ok(v.every(Boolean));
    assert.equal(summaBallov(v), 18);
  }
});

test('шкала перевода баллов 0–18 и план подготовки', () => {
  assert.equal(ocenkaPoBallam(0), 2);
  assert.equal(ocenkaPoBallam(4), 2);
  assert.equal(ocenkaPoBallam(5), 3);
  assert.equal(ocenkaPoBallam(9), 3);
  assert.equal(ocenkaPoBallam(10), 4);
  assert.equal(ocenkaPoBallam(14), 4);
  assert.equal(ocenkaPoBallam(15), 5);
  assert.equal(ocenkaPoBallam(18), 5);
  const v = gotovyyVariant(0);
  const sc = v.map((t) => t.points);
  assert.equal(itogVariantBally(v, sc), 18);
  const plan = podgotovkaPoTemam(['1', '2']);
  assert.equal(plan.gotPoints, 2);
  assert.equal(plan.todo[0].points, 4);
});
