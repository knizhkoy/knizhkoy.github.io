import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURY, izKletok, KUB11, listy, nalozhilis, naprotiv, nomerRazvertki, pary, podListA4, shestaya, shestyorki, slozhit, sobrat, svoystva } from '../site/js/engine/razvertki.js';
import * as KUB from '../scripts/lib/razvertki-kub.mjs';
import * as FIG from '../scripts/lib/razvertki-figur.mjs';
import * as KON from '../scripts/lib/razvertki-konus.mjs';
import * as KOR from '../scripts/lib/razvertki-korobki.mjs';
import * as PIR from '../scripts/lib/razvertki-piramida.mjs';
import * as CIL from '../scripts/lib/razvertki-cilindr.mjs';
import * as PRI from '../scripts/lib/razvertki-prizma.mjs';
import * as PAR from '../scripts/lib/razvertki-paral.mjs';
import { CILINDRY, listCilindra, listShlyapy } from '../scripts/lib/cilindry.mjs';
import { listKorpusa, PRIZMY, YASHCHIKI } from '../scripts/lib/korpusa.mjs';
import { listPiramidy, PIRAMIDKI } from '../scripts/lib/piramidy.mjs';
import { faktyKorobki, KOROBKI, korobkaNaA4, listyKorobki, sobratKorobku, UZORY } from '../site/js/engine/korobki.js';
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
  for (const { SPISOK, SHAGI, SCENA } of [KUB, FIG, KON, KOR, PIR, CIL, PRI, PAR]) {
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

test('коробки: детали на листе не накладываются, шипы самосборной попадают в прорези', () => {
  const vnutri = (p, x, y) => p.reduce((s, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a ? !s : s; }, false);
  for (const id of Object.keys(KOROBKI)) for (const r of [{}, { a: 10, b: 10, h: 10, k: 10 }, { a: 600, b: 600, h: 600 }, { a: 300, b: 40, h: 25 }, { a: 40, b: 200, h: 120, s: 3 }]) {
    const { G } = sobratKorobku(id, r);
    const [xx, yy] = [0, 1].map((i) => G.flatMap((g) => g.p.map((q) => q[i])));
    const [x0, w, y0, h] = [Math.min(...xx), Math.max(...xx) - Math.min(...xx), Math.min(...yy), Math.max(...yy) - Math.min(...yy)];
    for (let i = 0; i < 60; i++) for (let j = 0; j < 60; j++) { const [x, y] = [x0 + (w * (i + 0.37)) / 60, y0 + (h * (j + 0.41)) / 60]; assert.ok(G.filter((g) => vnutri(g.p, x, y)).length < 2, `${id} ${JSON.stringify(r)}: ${x} ${y}`); }
    if (id !== 'samosbor') continue;
    const tochki = slozhit(G, 1).flat();
    const vverh = Math.sign(tochki.reduce((m, q) => (Math.abs(q[2]) > Math.abs(m) ? q[2] : m), 0));
    const shipy = tochki.filter((q) => q[2] * vverh < -0.5);
    assert.equal(shipy.length, G[0].prorezi.length * 2);
    for (const [x, y] of shipy) assert.ok(G[0].prorezi.some((p) => vnutri(p, x, y)), `шип мимо прорези: ${JSON.stringify(r)}`);
  }
});

test('коробки: числа из текста страницы верны, узор и надпись не вылезают за край листа', () => {
  const f = (id, a, b, h, o) => { const k = sobratKorobku(id, { a: a * 10, b: b * 10, h: h * 10, ...o }); return [faktyKorobki(k).join('; '), listyKorobki(k).length]; };
  assert.deepEqual(f('kryshka', 8, 6, 4), ['Внутри 8 × 6 × 4 см, объём 192 см³; Коробка: кусок 16 × 14 см; Крышка: кусок 12,2 × 10,2 см; Крышка шире коробки на 2 мм, поэтому наденется', 1]);
  assert.match(f('lotok', 7, 7, 7)[0], /21 × 21 см/);
  // «Самая большая на листе А4»
  for (const [id, ...r] of [['lotok', 15, 10, 4], ['otkid', 6, 6, 6], ['kryshka', 12, 8, 3]]) assert.equal(f(id, ...r)[1], 1, id);
  assert.ok(korobkaNaA4('samosbor', { a: 260, b: 170, h: 80 }) < 1);
  for (const id of Object.keys(KOROBKI)) for (const uzor of Object.keys(UZORY)) for (const l of listyKorobki(sobratKorobku(id, {}, { uzor, nadpis: 'Самому лучшему дедушке' }))) for (const q of l.chto) {
    for (const [, x, y] of (q.d ?? '').matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) assert.ok(x >= 7.9 && x <= l.W - 7.9 && y >= 7.9 && y <= l.H - 6, `${id} ${uzor}: ${x} ${y}`);
  }
});

test('пирамида: ответы «сложится ли», размеры из текста и рисунки на одном листе', () => {
  assert.deepEqual(PIR.SLOZHITSYA.map(PIR.skladyvaetsya), [true, true, true, true, true, false, false, false]);
  // «Самая большая из одного листа А4»
  for (const [id, r] of [['piramida', { n: 4, a: 85, h: 85 }], ['piramida', { n: 3, a: 100, h: 100 }], ['tetraedr', { a: 120 }]]) assert.equal(listy(sobrat(id, r).chert).length, 1, id);
  assert.match(svoystva(sobrat('piramida', { n: 4, a: 50, h: 60 })).join('; '), /Боковое ребро 6,96 см/);
  for (const [id, k] of Object.entries(PIRAMIDKI)) for (const chb of [false, true]) {
    const l = listPiramidy(k, chb);
    assert.equal(l.length, 1, id);
    if (chb) for (const [, c] of l[0].matchAll(/(?:fill|stroke)[=:]"?(#[0-9a-f]{6})/g)) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); assert.ok(Math.max(...v) - Math.min(...v) < 3, `${id}: на раскраске цвет ${c}`); }
  }
});

test('цилиндр, призма, параллелепипед: стаканчик, 54 развёртки, размеры из текста, рисунки на одном листе', () => {
  // Стаканчик: полоса и одно дно
  const [cel, stakan, truba] = [true, 'niz', false].map((dno) => sobrat('cilindr', { d: 70, h: 100 }, { dno }));
  assert.deepEqual([cel, stakan, truba].map((n) => n.chert.zalivka.length), [3, 2, 1]);
  assert.match(svoystva(stakan).join('; '), /Площадь дна и боковой поверхности/);
  // Коробка с тремя разными рёбрами: 54 развёртки, площадь у каждой одна и та же
  const vse = [...PAR.vseRazvertki().values()];
  assert.equal(vse.length, 54);
  for (const l of vse) assert.equal(l.reduce((s, [, , w, h]) => s + w * h, 0), 22);
  // «Самая большая из одного листа А4»
  for (const [id, r, o] of [['cilindr', { d: 83, h: 83 }], ['cilindr', { d: 86, h: 86 }, { dno: 'niz' }], ['prizma', { n: 3, a: 80, h: 80 }], ['prizma', { n: 6, a: 48, h: 48 }], ['paral', { a: 96, b: 48, h: 48 }]]) assert.equal(listy(sobrat(id, r, o).chert).length, 1, id);
  const risunki = [...Object.entries(CILINDRY).map(([id, k]) => [id, listCilindra, k]), ...Object.entries({ ...PRIZMY, ...YASHCHIKI }).map(([id, k]) => [id, listKorpusa, k]), ['shlyapa', (_, chb) => listShlyapy(chb), null]];
  for (const [id, delat, k] of risunki) for (const chb of [false, true]) {
    const l = delat(k, chb);
    assert.equal(l.length, id === 'shlyapa' ? 2 : 1, id);
    if (chb) for (const [, c] of l.join('').matchAll(/(?:fill|stroke)[=:]"?(#[0-9a-f]{6})/g)) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); assert.ok(Math.max(...v) - Math.min(...v) < 3, `${id}: на раскраске цвет ${c}`); }
  }
});
