import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURY, izKletok, KUB11, listy, nalozhilis, naprotiv, nomerRazvertki, pary, podListA4, shestaya, shestyorki, slozhit, sobrat, svoystva } from '../site/js/engine/razvertki.js';
import * as KUB from '../scripts/lib/razvertki-kub.mjs';
import * as FIG from '../scripts/lib/razvertki-figur.mjs';
import * as KON from '../scripts/lib/razvertki-konus.mjs';
import { FIGURKI, KOLPAKI, listKonusa } from '../scripts/lib/konusy.mjs';

test('все фигуры закрываются: у каждого ребра есть пара, клапан стоит на каждом разрезе', () => {
  for (const id of Object.keys(FIGURY)) for (const n of FIGURY[id].polya.some((p) => p.uglov) ? [3, 4, 5, 6, 7, 8] : [0]) {
    const net = sobrat(id, n ? { n } : {});
    assert.equal(pary(net.G).bezPary, 0, `${id} ${n}`);
    if (!net.gladko) assert.equal(net.chert.nomera.length / 2, pary(net.G).length, `клапаны: ${id} ${n}`);
  }
});

test('куб: 35 шестёрок, из них 11 развёрток, и у каждой свой номер', () => {
  const vse = shestyorki();
  assert.equal(vse.length, 35);
  const da = vse.filter((k) => !nalozhilis(k).length);
  assert.deepEqual(da.map(nomerRazvertki).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  for (const k of KUB11) {
    assert.equal(pary(izKletok(k, 30)).bezPary, 0);
    naprotiv(k).forEach((j, i) => { assert.notEqual(i, j); assert.equal(naprotiv(k)[j], i); });
    // Без одной грани это коробка: крышку пристёгивают к любому из четырёх краёв
    k.forEach((_, i) => { const pyat = k.filter((_, j) => j !== i); const cela = slozhit(izKletok(pyat, 10), 1) && pyat.every((a) => pyat.some((b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1)); if (cela && pary(izKletok(pyat, 10)).bezPary === 4) assert.equal(shestaya(pyat).length, 4); });
  }
});

test('площадь и объём сходятся с формулами, числа из текста страницы верны', () => {
  const f = (id, r) => svoystva(sobrat(id, r)).join('; ');
  assert.equal(f('kub', { a: 50 }), 'Площадь поверхности 150 см²; Объём 125 см³');
  assert.match(f('piramida', { n: 4, a: 60, h: 40 }), /^Апофема 5 см.*Площадь поверхности 96 см²; Объём 48 см³$/);
  assert.match(f('konus', { d: 60, h: 40 }), /^Образующая 5 см; Угол сектора 216°/);
  assert.match(f('cilindr', { d: 50, h: 80 }), /прямоугольник 15,71 × 8 см/);
  assert.ok(podListA4('kub', { a: 64 }) === 1 && podListA4('kub', { a: 66 }, { variant: 5 }) === 1 && podListA4('kub', { a: 65 }) < 1);
});

test('листы: чертёж не вылезает за край, большой куб режется без пустых листов', () => {
  for (const id of Object.keys(FIGURY)) for (const l of listy(sobrat(id, {}).chert)) for (const q of l.chto) for (const [, x, y] of (q.d ?? '').matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) assert.ok(x >= 7.9 && x <= l.W - 7.9 && y >= 7.9 && y <= l.H - 6, `${id}: ${x} ${y}`);
  assert.equal(listy(sobrat('kub', { a: 200 }).chert).length, 9);
});

test('готовые листы и задания рисуются, а ответы верны', () => {
  for (const { SPISOK, SHAGI, SCENA } of [KUB, FIG, KON]) {
    for (const [, id, delat, kart] of SPISOK) assert.ok(!/NaN|undefined|Infinity/.test(delat().join('') + kart()), id);
    assert.ok(!/NaN|undefined/.test(SCENA[1]() + SHAGI.flatMap(([, f]) => f()).join('')));
    const alty = SPISOK.map((q) => q[5]);
    assert.equal(new Set(alty).size, alty.length, 'подписи не повторяются');
  }
  for (const nabor of KUB.ZADANIYA) { assert.equal(nabor.length, 12); assert.equal(nabor.filter((k) => !nalozhilis(k).length).length, 5); }
});

test('конус без дна: на листе только сектор с полоской, площадь без кругов', () => {
  const [s, bez] = [{}, { dno: false }].map((o) => sobrat('konus', { d: 60, h: 80 }, o));
  assert.equal(s.chert.zalivka.length, 2);
  assert.equal(bez.chert.zalivka.length, 1);
  assert.equal(bez.chert.sgib.length, 1, 'сгиб один: полоска для клея');
  assert.equal(svoystva(bez).join('; '), 'Образующая 8,54 см; Угол сектора 126,4°; Площадь боковой поверхности 80,5 см²; Объём 75,4 см³');
  // Числа из текста страницы: кулёк из листа и конус из полукруга
  assert.match(svoystva(sobrat('konus', { d: 105, h: 203.3 })).join(), /^Образующая 21 см,Угол сектора 90°/);
  assert.match(svoystva(sobrat('konus', { d: 148.5, h: 128.6 })).join(), /^Образующая 14,85 см,Угол сектора 180°/);
});

test('фигурка из конуса занимает один лист, колпак два, в раскраске нет цвета', () => {
  for (const k of Object.values(FIGURKI)) assert.equal(listKonusa(k, false).length, 1, k.imya);
  for (const k of Object.values(KOLPAKI)) assert.equal(listKonusa(k, false).length, 2, k.imya);
  for (const k of Object.values({ ...FIGURKI, ...KOLPAKI })) {
    const cveta = new Set([...listKonusa(k, true).join('').matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/g)].map((m) => m[1]));
    for (const c of cveta) assert.ok(/^#(..)\1\1$/.test(c), `${k.imya}: ${c}`);
  }
});
