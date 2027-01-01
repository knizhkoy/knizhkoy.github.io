import assert from 'node:assert/strict';
import test from 'node:test';
import { statSync } from 'node:fs';
import { META, SCALE, STRUCTURE, TASKS, TYPE_ORDER, VARIANTS } from '../site/js/engine/egeinf-dannye.js';
import { faylyZadachi, gotovyyVariant, nachaloFayla, podgotovkaPoTemam, porogStatus, proveritOtvet, sobratVariant, soderzhimoe, summaBallov, svgPolya, svgZadaniya, tablicaUsloviya, testovyyBall, zadaniePoId, zadaniyaPoTipu } from '../site/js/engine/egeinf.js';

const T = (id) => zadaniePoId(id);

test('27 номеров, 29 баллов, 235 минут; шкала растёт', () => {
  assert.equal(STRUCTURE.length, 27);
  assert.equal(STRUCTURE.reduce((s, r) => s + Number(r[2]), 0), 29);
  assert.equal(META.minutes, 235);
  assert.equal(SCALE.length, 30);
  assert.deepEqual([0, 6, 8, 21, 29].map((x) => testovyyBall(x)), [0, 40, 46, 80, 100]);
  for (let i = 1; i < 30; i++) assert.ok(SCALE[i] > SCALE[i - 1]);
  assert.throws(() => testovyyBall(30));
  assert.ok(porogStatus(39).includes('ниже'));
});

test('банк: по 8 задач на номер, ответы разные, поля на месте', () => {
  assert.equal(TASKS.length, 216);
  assert.equal(new Set(TASKS.map((t) => t.id)).size, 216);
  for (const tp of TYPE_ORDER) {
    const l = zadaniyaPoTipu(tp);
    assert.equal(l.length, 8, tp);
    assert.equal(new Set(l.map((t) => t.answer)).size, 8, 'ответы № ' + tp);
  }
  for (const t of TASKS) {
    assert.ok(t.prompt && t.answer && t.hint && t.steps.length >= 3 && t.python, t.id);
    assert.ok(!JSON.stringify(t).includes('\u2014'), t.id);
  }
});

test('варианты: 27 заданий, 29 баллов, без повторов, одна игра в № 19–21', () => {
  assert.equal(VARIANTS.length, 8);
  assert.equal(new Set(VARIANTS.flat()).size, 216);
  for (const v of [...VARIANTS.map((_, i) => gotovyyVariant(i)), ...[1, 7, 99].map((s) => sobratVariant(s))]) {
    assert.equal(v.length, 27);
    assert.equal(summaBallov(v), 29);
    assert.equal(new Set(v.filter((t) => t.igra).map((t) => t.igra)).size, 1);
    for (const t of v) { assert.ok(proveritOtvet(t, t.answer).verno, t.id); assert.ok(proveritOtvet(t, t.displayAnswer).verno, t.id); }
  }
});

test('проверка ответа: разделители, русские буквы, частичные баллы', () => {
  const [a, b] = T('ei-17-1').answer.split(' ');
  assert.ok(proveritOtvet(T('ei-17-1'), `${a}, ${b}`).verno);
  assert.ok(!proveritOtvet(T('ei-17-1'), a).verno);
  assert.ok(proveritOtvet(T('ei-2-1'), 'Х W Z У'.replace(/ /g, '')).verno);
  assert.ok(!proveritOtvet(T('ei-4-8'), '10').verno, 'ведущие нули важны');
  const [p, q] = T('ei-26-1').answer.split(' ');
  assert.equal(proveritOtvet(T('ei-26-1'), `${p} 1`).bally, 1);
  assert.equal(proveritOtvet(T('ei-26-1'), `${q} ${p}`).bally, 1);
  assert.equal(proveritOtvet(T('ei-26-1'), '1 2').bally, 0);
  const w = T('ei-27-1').answer.split(' ');
  const b27 = (s) => proveritOtvet(T('ei-27-1'), s).bally;
  assert.equal(w.length, 2);
  assert.deepEqual([w.join('\n'), `${w[0]} 0`, `0 ${w[1]}`, w[0], `${w[1]} ${w[0]}`, `${w[1]} 0`, '1 2', `${w.join(' ')} 0 0`].map(b27), [2, 1, 1, 1, 1, 0, 0, 0]);
  assert.ok(proveritOtvet(T('ei-1-1'), ' ').pusto);
});

test('файлы: у каждого номера с данными строятся, совпадают при повторе и дают ответ', () => {
  const s = TASKS.filter((t) => t.files || t.file);
  assert.deepEqual([...new Set(s.map((t) => t.type))], ['3', '9', '10', '17', '18', '22', '24', '26', '27']);
  for (const t of s) for (const f of faylyZadachi(t)) assert.ok(soderzhimoe(t, f).length > 100, f.name);
  // № 17-1 и № 10-1 пересчитаны прямо из файла
  const t = T('ei-17-1'); const c = soderzhimoe(t, faylyZadachi(t)[0]).trim().split('\n').map(Number);
  const M = Math.max(...c.filter((x) => Math.abs(x) % 10 === 7)); const l = [];
  for (let i = 0; i + 1 < c.length; i++) if ((Math.abs(c[i]) % 10 === 7) !== (Math.abs(c[i + 1]) % 10 === 7) && c[i] + c[i + 1] > M) l.push(c[i] + c[i + 1]);
  assert.equal(`${l.length} ${Math.max(...l)}`, t.answer);
  const r = T('ei-10-1'); assert.equal(String(soderzhimoe(r, faylyZadachi(r)[0]).split('след').length - 1), r.answer);
  assert.ok(nachaloFayla(t, faylyZadachi(t)[0]).includes('z17-1'));
});

test('№ 27 по демоверсии 2027: один файл, два числа, ответ пересчитан по самому файлу', () => {
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const poKlyuchu = (f) => (p) => Object.values(p.reduce((o, t) => { (o[f(t)] ??= []).push(t); return o; }, {}));
  const poCepi = (r) => (p) => {
    const ost = new Set(p); const gr = [];
    while (ost.size) {
      const [s] = ost; ost.delete(s); const g = [s];
      for (const a of g) for (const b of [...ost]) if (d(a, b) <= r) { ost.delete(b); g.push(b); }
      gr.push(g);
    }
    return gr.filter((g) => g.length > 1);
  };
  const polosy = (f, ...gr) => poKlyuchu((t) => gr.filter((x) => f(t) >= x).length);
  const opory = [[-55000, 24000], [1000, -40000], [58000, 45000]];
  const GRUPPY = [polosy((t) => t[0], 0, 50000), polosy((t) => t[1], 0, 40000), poKlyuchu((t) => `${t[0] > 0}${t[1] > 0}`), polosy((t) => t[0] + t[1], 0, 50000), poCepi(7000), poCepi(7500), polosy((t) => Math.hypot(...t), 25000, 55000), poKlyuchu((t) => opory.map((o) => d(o, t)).reduce((m, x, i, l) => (x < l[m] ? i : m), 0))];
  const centr = (g) => g.map((a) => [g.reduce((s, b) => s + d(a, b), 0), a]).sort((x, y) => x[0] - y[0] || x[1][0] - y[1][0] || x[1][1] - y[1][1])[0][1];
  const srednie = (c) => [0, 1].map((i) => c.reduce((s, t) => s + t[i], 0) / 3);
  const samyy = (i) => (c) => c.sort((a, b) => b[i] - a[i])[0];
  const radiusy = (c) => { const r = c.map((t) => Math.hypot(...t)); return [Math.min(...r), Math.max(...r)]; };
  const ITOG = [srednie, samyy(1), srednie, srednie, srednie, samyy(0), radiusy, null];
  zadaniyaPoTipu('27').forEach((t, i) => {
    const f = faylyZadachi(t);
    assert.equal(f.length, 1, t.id); assert.equal(f[0].name, `z27-${i + 1}.txt`);
    assert.ok(t.prompt.includes(f[0].name) && t.python.includes(f[0].name) && /Q1.+Q2/.test(t.prompt), t.id);
    assert.ok(t.steps.at(-1).includes(t.displayAnswer), t.id);
    assert.ok(!/два файла|четыре числа|z27-\d[AB]/.test(JSON.stringify(t)), t.id);
    const tochki = soderzhimoe(t, f[0]).trim().split('\n').map((s) => s.split(' ').map((x) => Math.round(Number(x) * 10000)));
    assert.ok(tochki.length <= 10000);
    const g = GRUPPY[i](tochki);
    assert.equal(g.length, 3, t.id);
    const q = i === 7 ? centr(g.sort((a, b) => b.length - a.length)[0]) : ITOG[i](g.map(centr));
    assert.equal(q.map((x) => Math.trunc(x)).join(' '), t.answer, t.id);
  });
});

test('рисунки и таблицы: граф, матрица, поле Робота с лучшим маршрутом', () => {
  for (const t of zadaniyaPoTipu('1')) { assert.ok(svgZadaniya(t).includes('<circle')); assert.ok(tablicaUsloviya(t).includes('<table')); }
  for (const t of zadaniyaPoTipu('2')) assert.ok(tablicaUsloviya(t).includes('<th>F</th>'));
  const t = T('ei-18-1'); assert.ok(svgPolya(t).includes('stroke-width="3"'));
  const p = soderzhimoe(t, faylyZadachi(t)[0]).trim().split('\n').map((s) => s.split(';').map(Number));
  const st = new Set(t.data.walls.map((w) => w.join())); const D = p.map((r) => r.map(() => null));
  for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
    const o = [i || j ? null : [0, 0]];
    if (i && D[i - 1][j] && !st.has([i, j + 1, i + 1, j + 1].join())) o.push(D[i - 1][j]);
    if (j && D[i][j - 1] && !st.has([i + 1, j, i + 1, j + 1].join())) o.push(D[i][j - 1]);
    const g = o.filter(Boolean); D[i][j] = g.length ? [Math.max(...g.map((x) => x[0])) + p[i][j], Math.min(...g.map((x) => x[1])) + p[i][j]] : null;
  }
  assert.equal(D[19][19].join(' '), t.answer);
});

test('план подготовки и вес файлов', () => {
  const r = podgotovkaPoTemam([], 80, '2027-06-18', new Date(2027, 3, 1));
  assert.equal(r.daysLeft, 78); assert.ok(r.calendar.length <= 12);
  for (const f of ['egeinf-dannye', 'egeinf-dannye-1', 'egeinf-dannye-2', 'egeinf']) assert.ok(statSync(new URL(`../site/js/engine/${f}.js`, import.meta.url)).size < 300 * 1024, f);
});
