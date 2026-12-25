import assert from 'node:assert/strict';
import { test } from 'node:test';
import { izDesyatichnoy, reshit, sravnit, vDesyatichnuyu } from '../site/js/engine/drobi.js';

const vChislo = (r) => { const zn = r[0] === '−' ? -1n : 1n; const q = r.at(-1); if (typeof q === 'string') { const [, m, a, b = ''] = r.join('').match(/^(−?)(\d+)(?:,(\d+))?$/); return [(m ? -1n : 1n) * BigInt(a + b), 10n ** BigInt(b.length)]; } return [zn * (BigInt(q.w ?? 0) * BigInt(q.z) + BigInt(q.c)), BigInt(q.z)]; };
const ravny = (r, n, d, chto) => { const [a, b] = vChislo(r); assert.equal(a * BigInt(d), BigInt(n) * b, `${chto}: ${JSON.stringify(r)}`); };
/** Каждая строка решения – цепочка верных равенств: считаем все её части отдельно. */
function schitat(r) {
  const t = r.map((q) => (typeof q === 'string' ? q : `((${q.w ?? 0})+(${q.c.replaceAll('·', '*').replaceAll('−', '-')})/(${q.z.replaceAll('·', '*')}))`)).join('').replaceAll('−', '-').replaceAll('·', '*').replaceAll(':', '/').replaceAll(',', '.');
  return t;
}
function proverit(a, chto) {
  for (const r of [...a.shagi.flatMap((q) => q.stroki), ...a.zapis]) {
    const t = schitat(r).replace(/^\d\) /, '');
    if (/\.\d*\(\d+\)|[<>;]/.test(t)) continue; // период в скобках и сравнения проверяем отдельно
    const chasti = t.split(' = ').map((x) => Function(`return ${x}`)());
    for (const x of chasti) assert.ok(Math.abs(x - chasti[0]) <= 1e-9 * Math.max(1, Math.abs(x)), `${chto}: ${t}`);
  }
}
const PRIMERY = [
  ['1/2 + 1/3', 5, 6, '0,8(3)'], ['7/8 − 3/4', 1, 8, '0,125'], ['2/5 - 4/5', -2, 5, '−0,4'], ['4/9 · 27/8', 3, 2, '1,5'], ['3/4 : 9/10', 5, 6], ['2 1/3 + 3 3/4', 73, 12], ['3 1/4 - 2 3/4', 1, 2],
  ['2 1/3 - 3 1/2', -7, 6], ['1 3/4 + 2 5/8', 35, 8], ['4 1/5 × 1 3/7', 6, 1], ['2 1/4 ÷ 1 1/2', 3, 2], ['-2 1/3 + 1/6', -13, 6], ['-2 1/3 * -1 1/2', 7, 2], ['2 1/3 : -1 1/6', -2, 1], ['1/2 - (-1/3)', 5, 6],
  ['-(1/2 + 1/3)', -5, 6], ['0 + 0/4', 0, 1], ['0/9 * 1/3', 0, 1], ['10/4', 5, 2], ['9007199254740993/3', 3002399751580331n, 1], ['(1/2+3/4)*2', 5, 2], ['1/2+3/4*2', 2, 1], ['8:4:2', 1, 1], ['1/2/3', 1, 6],
  ['2/3.5', 4, 7], ['0,5+0.25', 3, 4, '0,75'], ['0,0001+0,9999', 1, 1], ['0,12 * 0,04', 12, 2500, '0,0048'], ['0,09 : 0,3', 3, 10], ['0,5 : 3', 1, 6, '0,1(6)'], ['-1,5 * 0,2', -3, 10], ['0,5 + 2 1/3', 17, 6], ['2 2/4 + 1/2', 3, 1],
  ['5 - 2 3/8', 21, 8], ['3 + 1/2', 7, 2], ['7 : 3', 7, 3], ['1 - 1/2', 1, 2], ['2 1/2 - 2 1/2', 0, 1], ['3/7*7/3', 1, 1], ['22/7', 22, 7, '3,(142857)'],
];

test('дроби: ответы верные, а каждая строка решения – верное равенство', () => {
  for (const [s, n, d, des] of PRIMERY) {
    const a = reshit(s);
    if (!a.otvet.join('').includes('(')) ravny(a.otvet, n, d, s);
    if (des) assert.equal(a.desyatichnaya, des);
    assert.ok(a.shagi.length && a.zapis.length, s);
    proverit(a, s);
    for (const q of a.shagi) assert.ok(q.chto && q.poyasnenie && !/—|undefined|NaN/.test(JSON.stringify(q)), `${s}: ${JSON.stringify(q)}`);
  }
  let z = 20261226; const r = (n) => { z = (Math.imul(z, 1103515245) + 12345) >>> 0; return (z >>> 8) % n; };
  for (let i = 0; i < 1500; i++) {
    const chislo = () => { const d = r(11) + 2; const c = r(d - 1) + 1; const w = r(6); return [[`${w ? `${w} ` : ''}${c}/${d}`, w * d + c, d], [`${w + 1}`, w + 1, 1], [`${c + d}/${d}`, c + d, d]][r(3)]; };
    const [a, b] = [chislo(), chislo()]; const op = '+-*:'[r(4)]; const s = `${a[0]} ${op} ${b[0]}`;
    const [n, d] = { '+': [a[1] * b[2] + b[1] * a[2], a[2] * b[2]], '-': [a[1] * b[2] - b[1] * a[2], a[2] * b[2]], '*': [a[1] * b[1], a[2] * b[2]], ':': [a[1] * b[2], a[2] * b[1]] }[op];
    const o = reshit(s); ravny(o.otvet, n, d, s); proverit(o, s);
    const q = o.otvet.at(-1); if (typeof q === 'object') assert.ok(Number(q.c) < Number(q.z), `${s}: целая часть не выделена`);
  }
});

test('дроби: школьная запись решения', () => {
  const zapis = (s) => reshit(s).zapis.map((r) => r.map((q) => (typeof q === 'string' ? q : `${q.w ? `${q.w}_` : ''}${q.c}/${q.z}`)).join(''));
  assert.deepEqual(zapis('1/2 + 1/3'), ['1/2 + 1/3 = 3/6 + 2/6 = 5/6']);
  assert.deepEqual(zapis('2 3/4 - 1 5/6'), ['2_3/4 − 1_5/6 = 2_9/12 − 1_10/12 = 1_21/12 − 1_10/12 = 11/12']);
  assert.deepEqual(zapis('3/4 : 1 1/2'), ['3/4 : 1_1/2 = 3/4 : 3/2 = 3/4 · 2/3 = 3 · 2/4 · 3 = 1/2']);
  assert.deepEqual(zapis('(1/2 + 1/3) : 5/6'), ['1) 1/2 + 1/3 = 3/6 + 2/6 = 5/6', '2) 5/6 : 5/6 = 5/6 · 6/5 = 5 · 6/6 · 5 = 1']);
  assert.ok(reshit('5 1/6 - 2 5/6').shagi.some((q) => q.chto === 'Занимаем одну целую'));
});

test('дроби: сравнение, перевод в десятичную и обратно, понятные ошибки', () => {
  for (const [a, b, z] of [['1/2', '2/4', '='], ['2/3', '3/5', '>'], ['-1/2', '-1/3', '<'], ['-2 1/3', '-2,3', '<'], ['0,75', '3/4', '='], ['2 1/3', '2 1/2', '<'], ['3 1/8', '2 7/8', '>'], ['3/7', '3/5', '<']]) assert.equal(sravnit(a, b).znak, z, `${a} ${b}`);
  for (const [n, d, e] of [[1, 2, '0,5'], [2, 3, '0,(6)'], [1, 12, '0,08(3)'], [-1, 7, '−0,(142857)'], [0, 3, '0'], [25, 5, '5']]) assert.equal(vDesyatichnuyu(n, d), e);
  for (const [s, n, d] of [['0,125', 1, 8], ['-2,50', -5, 2], ['5', 5, 1], ['0,(3)', 1, 3], ['-0,1(6)', -1, 6], ['0,(9)', 1, 1], ['2,0(3)', 61, 30]]) ravny(izDesyatichnoy(s).otvet, n, d, s);
  for (const [s, re] of [['', /Введите/], ['1/0', /нулю/], ['1 : (2-2)', /ноль/], ['2 5/3', /меньше единицы/], ['1+', /числа/], ['(1+2', /скобки/], ['1 2', /знак действия/], ['a+1', /Не понимаю/], ['1'.repeat(300), /длинный/]]) assert.throws(() => reshit(s), re, s);
});
