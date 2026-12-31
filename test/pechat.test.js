// Проверки движка «Тренажёра печати»: 60 случаев скорости и ошибок, уроки, тексты, SVG-схемы.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  izuchennyeBukvy,
  klaviaturaSvg,
  oshibokProc,
  palecPoBukve,
  proveritUrok,
  rukiSvg,
  skoro,
  trudnyeBukvy,
  urokIzTrudnyh,
  UROKI_EN,
  UROKI_RU,
} from '../site/js/engine/pechat.js';
import { TEKSTY_EN, TEKSTY_RU } from '../site/js/engine/pechat-slova.js';

const SLUCHAI = [
  [0, 60, 0, 0, 0],
  [10, 60, 10, 1, 10],
  [60, 60, 60, 0, 0],
  [120, 60, 120, 3, 2.5],
  [150, 60, 150, 5, 3.3],
  [180, 60, 180, 2, 1.1],
  [240, 60, 240, 4, 1.7],
  [300, 60, 300, 6, 2],
  [30, 30, 60, 1, 3.3],
  [45, 30, 90, 0, 0],
  [75, 30, 150, 3, 4],
  [100, 30, 200, 5, 5],
  [125, 30, 250, 1, 0.8],
  [1, 10, 6, 0, 0],
  [5, 10, 30, 1, 20],
  [15, 10, 90, 2, 13.3],
  [25, 10, 150, 5, 20],
  [40, 20, 120, 4, 10],
  [80, 40, 120, 2, 2.5],
  [90, 45, 120, 9, 10],
  [100, 120, 50, 4, 4],
  [200, 120, 100, 6, 3],
  [300, 120, 150, 12, 4],
  [400, 120, 200, 8, 2],
  [500, 120, 250, 10, 2],
  [600, 120, 300, 3, 0.5],
  [250, 300, 50, 5, 2],
  [500, 300, 100, 10, 2],
  [750, 300, 150, 15, 2],
  [1000, 300, 200, 20, 2],
  [1250, 300, 250, 25, 2],
  [1500, 300, 300, 0, 0],
  [10, 7, 86, 1, 10],
  [20, 13, 92, 3, 15],
  [33, 19, 104, 2, 6.1],
  [47, 23, 123, 4, 8.5],
  [55, 27, 122, 5, 9.1],
  [68, 31, 132, 1, 1.5],
  [82, 37, 133, 2, 2.4],
  [99, 41, 145, 6, 6.1],
  [111, 47, 142, 7, 6.3],
  [134, 53, 152, 8, 6],
  [145, 59, 147, 3, 2.1],
  [167, 61, 164, 4, 2.4],
  [189, 67, 169, 9, 4.8],
  [213, 73, 175, 11, 5.2],
  [234, 79, 178, 12, 5.1],
  [256, 83, 185, 6, 2.3],
  [278, 89, 187, 14, 5],
  [311, 97, 192, 9, 2.9],
  [345, 103, 201, 13, 3.8],
  [389, 113, 207, 16, 4.1],
  [412, 127, 195, 18, 4.4],
  [450, 131, 206, 20, 4.4],
  [488, 149, 197, 15, 3.1],
  [523, 163, 193, 22, 4.2],
  [577, 179, 193, 28, 4.9],
  [615, 191, 193, 19, 3.1],
  [690, 211, 196, 30, 4.3],
  [735, 223, 198, 21, 2.9],
];

test('скорость и процент ошибок: 60 случаев', () => {
  assert.equal(SLUCHAI.length, 60);
  for (const [z, s, expZpm, osh, expProc] of SLUCHAI) {
    const r = skoro(z, s);
    assert.equal(r.zpm, expZpm, `skoro(${z}, ${s})`);
    assert.ok(r.stroka.startsWith(r.tochno ? '= ' : '≈ '), `знак равенства для ${z}/${s}: ${r.stroka}`);
    const e = oshibokProc(osh, z || 1);
    assert.equal(e.proc, expProc, `oshibokProc(${osh}, ${z || 1})`);
    assert.ok(e.stroka.startsWith(e.tochno ? '= ' : '≈ '), `знак равенства ошибок ${osh}/${z || 1}: ${e.stroka}`);
  }
});

test('граничные значения скорости и ошибок', () => {
  assert.equal(skoro(-5, 60).zpm, 0);
  assert.equal(skoro(100, 0).zpm, 0);
  assert.equal(skoro(NaN, 60).zpm, 0);
  assert.equal(oshibokProc(-1, 50).proc, 0);
  assert.equal(oshibokProc(5, 0).proc, 0);
});

test('30 русских и 15 английских уроков: только уже изученные буквы', () => {
  assert.equal(UROKI_RU.length, 30);
  assert.equal(UROKI_EN.length, 15);
  for (let i = 0; i < UROKI_RU.length; i++) {
    const plohie = proveritUrok(UROKI_RU, i);
    assert.deepEqual(plohie, [], `RU урок ${i + 1} (${UROKI_RU[i][0]}): неизученные ${plohie.join(',')}`);
    assert.ok(!UROKI_RU[i][3].includes('\u2014'), `RU урок ${i + 1}: длинное тире`);
  }
  for (let i = 0; i < UROKI_EN.length; i++) {
    const plohie = proveritUrok(UROKI_EN, i);
    assert.deepEqual(plohie, [], `EN урок ${i + 1} (${UROKI_EN[i][0]}): неизученные ${plohie.join(',')}`);
    assert.ok(!UROKI_EN[i][3].includes('\u2014'), `EN урок ${i + 1}: длинное тире`);
  }
  assert.ok(izuchennyeBukvy(UROKI_RU, 0).has('а'));
  assert.ok(izuchennyeBukvy(UROKI_RU, 0).has('о'));
  assert.ok(!izuchennyeBukvy(UROKI_RU, 0).has('к'));
});

test('тексты проверки скорости: количество, длина, отсутствие длинного тире и повторов', () => {
  const vse = [...TEKSTY_RU, ...TEKSTY_EN];
  assert.ok(vse.length >= 25, `мало текстов: ${vse.length}`);
  assert.equal(new Set(vse.map((x) => x.id)).size, vse.length);
  assert.equal(new Set(vse.map((x) => x.tekst)).size, vse.length);
  for (const t of vse) {
    assert.ok(t.tekst.length >= 300 && t.tekst.length <= 700, `${t.id}: длина ${t.tekst.length}`);
    assert.ok(!t.tekst.includes('\u2014'), `${t.id}: есть длинное тире`);
    assert.ok(!/  /.test(t.tekst), `${t.id}: двойной пробел`);
  }
});

test('пальцы, трудные буквы и упражнение из них', () => {
  assert.equal(palecPoBukve('а', 'ru').palec, 'lu');
  assert.equal(palecPoBukve('о', 'ru').palec, 'ru');
  assert.equal(palecPoBukve('А', 'ru').shift, true);
  assert.equal(palecPoBukve('f', 'en').palec, 'lu');
  assert.equal(palecPoBukve('j', 'en').palec, 'ru');
  assert.equal(palecPoBukve(' ', 'ru').palec, 'th');
  const tr = trudnyeBukvy({ а: 2, о: 5, р: 1, к: 5 });
  assert.deepEqual(tr.map((x) => x[0]), ['к', 'о', 'а', 'р']);
  const upr = urokIzTrudnyh(tr, 'ru');
  assert.ok(upr.includes('к') && upr.includes('о'));
});

test('SVG клавиатуры и рук без ошибок', () => {
  for (const s of [klaviaturaSvg('ru', 'а'), klaviaturaSvg('ru', 'А'), klaviaturaSvg('en', 'j'), klaviaturaSvg('en', ' '), rukiSvg()]) {
    assert.ok(s.startsWith('<svg') && s.endsWith('</svg>'));
    assert.ok(!/NaN|undefined|null|\u2014/.test(s));
  }
});
