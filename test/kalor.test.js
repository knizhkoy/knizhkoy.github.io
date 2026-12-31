// Проверки движка «Калькулятор калорий»: 300 случайных случаев, 12 ручных, БЖУ, блюдо, МЕТ, справочники и запрещённое длинное тире.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  bjuIzKkal,
  ch,
  dzhVKkal,
  fmt,
  harris,
  kkalVDzh,
  mifflin,
  raschetSutochnyy,
  raschetZanyatiya,
  slozhitBlyudo,
} from '../site/js/engine/kalor.js';
import {
  AKTIVNOST,
  PRODUKTY,
  VOPROSY_TRENAZHER,
  ZANYATIYA,
} from '../site/js/engine/kalor-slova.js';

const rnd = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

test('300 случайных случаев: сверка Миффлина, Харриса, расхода, кДж и БЖУ вторым способом', () => {
  const next = rnd(20261231);
  const kList = [1.2, 1.375, 1.55, 1.725, 1.9];
  for (let i = 0; i < 300; i++) {
    const pol = next() < 0.5 ? 'm' : 'zh';
    const vozrast = Math.floor(18 + next() * 72);
    const rost = Math.round((145 + next() * 65) * 10) / 10;
    const ves = Math.round((42 + next() * 110) * 10) / 10;
    const k = kList[Math.floor(next() * kList.length)];
    const r = raschetSutochnyy({ pol, vozrast, rost, ves, aktivnost: String(k) });
    assert.equal(r.ok, true);

    const bmrM2 = 10 * ves + 6.25 * rost - 5 * vozrast + (pol === 'm' ? 5 : -161);
    const bmrH2 =
      pol === 'm'
        ? 88.362 + 13.397 * ves + 4.799 * rost - 5.677 * vozrast
        : 447.593 + 9.247 * ves + 3.098 * rost - 4.33 * vozrast;
    assert.ok(Math.abs(r.bmrMifflin - bmrM2) < 1e-9);
    assert.ok(Math.abs(r.bmrHarris - bmrH2) < 1e-9);
    assert.ok(Math.abs(r.tdeeMifflin - bmrM2 * k) < 1e-9);
    assert.ok(Math.abs(r.tdeeHarris - bmrH2 * k) < 1e-9);
    assert.ok(Math.abs(r.tdeeMifflinKj - bmrM2 * k * 4.184) < 1e-6);

    const bjuSum = r.bju.b * 4 + r.bju.j * 9 + r.bju.u * 4;
    assert.equal(r.bju.summa, bjuSum);
    assert.ok(Math.abs(bjuSum - Math.round(r.tdeeMifflin)) <= 2);
  }
});

test('12 решённых вручную примеров обмена покоя и пересчёта ккал/кДж', () => {
  assert.ok(Math.abs(mifflin('zh', 64, 166, 32) - 1356.5) < 1e-9);
  assert.ok(Math.abs(mifflin('m', 80, 180, 30) - 1780) < 1e-9);
  assert.ok(Math.abs(mifflin('zh', 80, 180, 30) - 1614) < 1e-9);
  assert.ok(Math.abs(mifflin('m', 70, 175, 25) - 1673.75) < 1e-9);
  assert.ok(Math.abs(mifflin('zh', 58, 170, 27) - 1346.5) < 1e-9);
  assert.ok(Math.abs(mifflin('m', 83, 178, 41) - 1742.5) < 1e-9);
  assert.ok(Math.abs(harris('m', 70, 175, 25) - (88.362 + 937.79 + 839.825 - 141.925)) < 1e-9);
  assert.ok(Math.abs(harris('zh', 60, 165, 30) - (447.593 + 554.82 + 511.17 - 129.9)) < 1e-9);
  assert.ok(Math.abs(kkalVDzh(500) - 2092) < 1e-9);
  assert.ok(Math.abs(kkalVDzh(1000) - 4184) < 1e-9);
  assert.ok(Math.abs(dzhVKkal(4184) - 1000) < 1e-9);
  const bju = bjuIzKkal(2000);
  assert.equal(bju.b * 4 + bju.j * 9 + bju.u * 4, bju.summa);
  assert.ok(Math.abs(bju.summa - 2000) <= 2);
});

test('ограничения: дети, беременные, кормящие, пустой и неверный ввод', () => {
  assert.equal(raschetSutochnyy({ pol: 'zh', vozrast: 17, rost: 165, ves: 55 }).ok, false);
  assert.equal(raschetSutochnyy({ pol: 'm', vozrast: 12, rost: 150, ves: 40 }).kod, 'deti');
  assert.equal(raschetSutochnyy({ pol: 'zh', vozrast: 28, rost: 165, ves: 60, beremenna: true }).kod, 'osoboe');
  assert.equal(raschetSutochnyy({ pol: 'zh', vozrast: 28, rost: 165, ves: 60, kormit: true }).kod, 'osoboe');
  assert.equal(raschetSutochnyy({ pol: 'm', vozrast: '', rost: 175, ves: 70 }).kod, 'vvod');
  assert.equal(raschetSutochnyy({ pol: 'm', vozrast: 0, rost: 175, ves: 70 }).ok, false);
  assert.equal(raschetSutochnyy({ pol: 'm', vozrast: -5, rost: 175, ves: 70 }).ok, false);
  assert.equal(raschetSutochnyy({ pol: 'm', vozrast: 30, rost: 99999, ves: 70 }).ok, false);
  assert.equal(ch('64,5'), 64.5);
  assert.equal(ch('1 200,5'), 1200.5);
  assert.equal(ch('abc'), null);
  assert.equal(fmt(1865.2, 0), '1\u00a0865');
});

test('сложение блюда и расход на дела по МЕТ', () => {
  const b = slozhitBlyudo(
    [
      { id: 'ovsianka-suh', grammy: '50' },
      { id: 'moloko-25', grammy: '200' },
    ],
    2,
  );
  assert.equal(b.ves, 250);
  assert.ok(Math.abs(b.kkal - (342 * 0.5 + 54 * 2)) < 1e-9);
  assert.ok(Math.abs(b.naPorciyu.kkal - b.kkal / 2) < 1e-9);

  const z = raschetZanyatiya('hodba-sred', 60, 60);
  assert.equal(z.ok, true);
  assert.ok(Math.abs(z.kkal - 3.5 * 60) < 1e-9);
  assert.equal(raschetZanyatiya('hodba-sred', 0, 30).ok, false);
  assert.equal(raschetZanyatiya('hodba-sred', 60, 0).ok, false);
});

test('справочники: 160 продуктов, 40 занятий, 5 ступеней, ≥60 уникальных вопросов', () => {
  assert.equal(AKTIVNOST.length, 5);
  assert.equal(PRODUKTY.length, 160);
  assert.equal(new Set(PRODUKTY.map((p) => p[0])).size, 160);
  assert.equal(new Set(PRODUKTY.map((p) => p[1])).size, 160);
  for (const p of PRODUKTY) {
    assert.ok(p[3] >= 0 && p[4] >= 0 && p[5] >= 0 && p[6] >= 0);
  }
  assert.equal(ZANYATIYA.length, 40);
  assert.equal(new Set(ZANYATIYA.map((z) => z[0])).size, 40);
  assert.ok(VOPROSY_TRENAZHER.length >= 60);
  assert.equal(new Set(VOPROSY_TRENAZHER.map((q) => q[0])).size, VOPROSY_TRENAZHER.length);
  for (const [q, v, idx] of VOPROSY_TRENAZHER) {
    assert.ok(v.length >= 3);
    assert.ok(idx >= 0 && idx < v.length);
    assert.ok(q.includes('<mark>'));
  }
});

test('нет длинного тире в коде и текстах страницы', () => {
  const faily = [
    'site/js/engine/kalor.js',
    'site/js/engine/kalor-slova.js',
    'site/js/kalor-stranica.js',
    'scripts/lib/kalor-nabor.mjs',
    'site/shablony/kalkulyator-kaloriy/index.html',
  ];
  for (const f of faily) {
    let t = readFileSync(f, 'utf8');
    if (f.endsWith('index.html')) {
      const m = t.match(/<main[\s\S]*?<\/main>/);
      t = m ? m[0] : t;
    }
    assert.equal(t.includes('\u2014'), false, `Найдено длинное тире в ${f}`);
  }
});
