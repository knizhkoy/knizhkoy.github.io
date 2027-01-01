import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  diktantyKlassa, dniKlassa, KLASSY, knigiKlassa, OPISANIYA, PAPKI, PLAN_NEDEL, proveritOtvet, slovaV, SOSEDI, tekstyKlassa, VOPROSY,
} from '../site/js/engine/zadleto.js';
import { sobratTetrad } from '../site/js/engine/zadleto-list.js';
import { listyPdf } from '../site/js/engine/list-pdf.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY } from '../scripts/lib/zadleto-nabor.mjs';

const KOREN = join(dirname(fileURLToPath(import.meta.url)), '..');
const chislo = (s) => Number(String(s).replace(/[\s\u00a0]/g, ''));
const vse = KLASSY.flatMap((g) => dniKlassa(g).map((d) => ({ g, ...d })));
const PREDEL = { 1: 20, 2: 100, 3: 1000, 4: 1000000 };
// Задачи на рассуждение: вместо действий – объяснение словами.
const SLOVAMI = { '1-12': 'Петя', '1-39': '9, 12, 17, 20', '2-24': '55' };

/** Считает одно действие «a + b = c» или деление с остатком; возвращает правую часть. */
function deystvie(t) {
  const s = t.replace(/\u00a0/g, ' ');
  const ost = s.match(/^([\d ]+) : ([\d ]+) = (\d+) \(ост\. (\d+)\)$/);
  if (ost) {
    const [a, b, q, r] = ost.slice(1).map(chislo);
    assert.ok(r < b && b * q + r === a, s);
    return q;
  }
  const [lev, prav] = s.split(' = ');
  const chleny = lev.split(/ ([+−·:]) /);
  let x = chislo(chleny[0]);
  assert.ok(Number.isInteger(x), s);
  const znaki = new Set(chleny.filter((_, i) => i % 2));
  assert.ok(znaki.size === 1, `в действии один знак: ${s}`);
  for (let i = 1; i < chleny.length; i += 2) {
    const y = chislo(chleny[i + 1]);
    x = { '+': x + y, '−': x - y, '·': x * y, ':': x / y }[chleny[i]];
    assert.ok(Number.isInteger(x) && x >= 0, s);
  }
  assert.equal(x, chislo(prav), s);
  return x;
}

test('у каждого класса 40 дней: три задания в день и дело раз в неделю', () => {
  for (const g of KLASSY) {
    const d = dniKlassa(g);
    assert.equal(d.length, 40);
    assert.equal(d.filter((x) => x.delo).length, 10);
    for (const x of d) for (const k of ['mat', 'ru', 'chtenie']) for (const p of ['vopros', 'podskazka', 'otvet', 'poyasnenie']) assert.ok(x[k][p], `${g}-${x.den} ${k} ${p}`);
  }
});

test('каждый ответ по математике пересчитан по действиям', () => {
  for (const { g, den, mat } of vse) {
    const id = `${g}-${den}`;
    if (SLOVAMI[id]) { assert.equal(mat.otvet, SLOVAMI[id]); continue; }
    const itogi = mat.poyasnenie.split('; ').map(deystvie);
    const v = mat.otvet.replace(/\u00a0/g, ' ');
    if (id === '1-2') assert.equal(v, itogi.join(', '));
    else if (id === '2-10') assert.equal(v, `10 часов ${itogi[0]} минут`);
    else if (id === '2-40') assert.equal(v, '− и +');
    else if (id === '3-19') assert.equal(v, ['', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу'][itogi[0]]);
    else if (id === '3-20') assert.equal(v, '8 рядов, останется 3');
    else if (id === '3-40') assert.equal(48 / (8 - 2), 8);
    else if (id === '4-22') assert.equal(v, `${itogi[3]} часов ${itogi[1]} минут`);
    else assert.equal(chislo(v.match(/\d[\d ]*/)[0]), itogi.at(-1), `${id}: ${v}`);
  }
});

test('числа и действия – в пределах пройденного класса', () => {
  for (const { g, den, mat } of vse) {
    const t = `${mat.vopros} ; ${mat.poyasnenie}`.replace(/(\d)\u00a0(?=\d{3})/g, '$1');
    for (const n of t.match(/\d+/g) || []) assert.ok(Number(n) <= PREDEL[g], `${g}-${den}: ${n}`);
    if (g === 1) assert.doesNotMatch(mat.poyasnenie, /\d.[·:]/);
    if (g === 2) for (const m of mat.poyasnenie.matchAll(/(\d+).([·:]).(\d+)/g)) assert.ok([2, 3].includes(+m[1]) || [2, 3].includes(+m[3]), `${den}: ${m[0]}`);
    if (g < 4) assert.doesNotMatch(mat.vopros, /скорост|км\/ч/i);
    assert.doesNotMatch(mat.vopros, /процент|%|объём|среднее/i);
  }
});

test('повторов и почти одинаковых заданий нет ни внутри класса, ни между классами', () => {
  const vidno = new Map();
  for (const { g, den, mat, ru, chtenie } of vse) for (const z of [mat, ru, chtenie]) {
    const k = z.vopros.toLowerCase();
    assert.ok(!vidno.has(k), `${g}-${den} и ${vidno.get(k)}: ${k}`);
    vidno.set(k, `${g}-${den}`);
  }
  // задачи без чисел тоже не должны совпадать
  const slova = vse.map(({ g, den, mat }) => ({ id: `${g}-${den}`, s: new Set(mat.vopros.toLowerCase().replace(/[^а-яё ]/g, ' ').split(/\s+/).filter((w) => w.length > 3)) }));
  slova.forEach((a, i) => slova.slice(0, i).forEach((b) => {
    if (a.s.size < 4 || b.s.size < 4) return;
    const obshchie = [...a.s].filter((w) => b.s.has(w)).length;
    assert.ok(obshchie / (a.s.size + b.s.size - obshchie) < 0.5, `${a.id} похоже на ${b.id}`);
  }));
});

test('диктанты и рассказы: число слов в границах, у рассказа три вопроса', () => {
  const GR = { 1: [20, 30], 2: [30, 45], 3: [45, 65], 4: [60, 80] };
  const nazv = new Set();
  for (const g of KLASSY) {
    const d = diktantyKlassa(g);
    const t = tekstyKlassa(g);
    assert.equal(d.length, 10);
    assert.equal(t.length, 10);
    for (const x of d) {
      const n = x.tekst.split(/\s+/).filter((w) => /[а-яё]/i.test(w)).length;
      assert.equal(n, x.slov);
      assert.ok(n >= GR[g][0] && n <= GR[g][1], `${g} «${x.nazvanie}»: ${n}`);
    }
    for (const x of t) {
      assert.equal(x.voprosy.length, 3);
      assert.ok(slovaV(x.tekst) >= 30);
      for (const q of x.voprosy) assert.ok(q.vopros.endsWith('?') && q.otvet, x.zag);
    }
    for (const x of [...d.map((y) => y.nazvanie), ...t.map((y) => y.zag)]) { assert.ok(!nazv.has(x), x); nazv.add(x); }
  }
});

test('книги: по 15 на класс, без повторов', () => {
  const k = KLASSY.flatMap((g) => { const x = knigiKlassa(g); assert.equal(x.length, 15); return x.map((b) => b.nazvanie); });
  assert.equal(new Set(k).size, 60);
});

test('проверка ответа: мелочи прощает, чужую единицу и чужое число – нет', () => {
  for (const { g, den, mat, ru, chtenie } of vse) for (const z of [mat, ru, chtenie]) {
    for (const v of z.varianty) assert.ok(proveritOtvet(z.varianty, ` ${v.toUpperCase()}. `), `${g}-${den}: ${v}`);
    assert.ok(!proveritOtvet(z.varianty, 'неизвестно'));
    assert.ok(!proveritOtvet(z.varianty, ''));
  }
  assert.ok(proveritOtvet('16 130 человек', '16130'));
  assert.ok(proveritOtvet('12 см', '12'));
  assert.ok(!proveritOtvet('12 см', '12 дм'));
  assert.ok(!proveritOtvet('12 см', '13'));
  assert.ok(!proveritOtvet('12 км/ч', '12 км'));
  assert.ok(!proveritOtvet('10 часов 55 минут', '10'));
  assert.ok(proveritOtvet(['вопросительный', '?'], '?'));
  assert.ok(proveritOtvet('ёжик', 'Ежик'));
});

const naListe = (list, chto) => {
  for (const q of list) {
    if (!q.t) continue;
    const w = shirina(q.t, q.size, !!q.zhirno);
    const x0 = q.sleva ? q.x : q.x - w / 2;
    assert.ok(q.size >= 4, `${chto}: мелко «${q.t}»`);
    assert.ok(x0 >= 8 && x0 + w <= 202, `${chto}: шире листа «${q.t}»`);
    assert.ok(q.y <= 282, `${chto}: ниже листа «${q.t}»`);
  }
};

test('своя тетрадь: всё помещается, задания и ответы на разных листах', async () => {
  for (const g of KLASSY) {
    for (const predmety of [['mat', 'ru', 'chtenie', 'delo'], ['mat'], ['ru', 'delo'], ['chtenie'], ['delo'], ['mat', 'chtenie']]) {
      const t = sobratTetrad({ klass: g, nedeli: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], predmety });
      t.listy.forEach((l, i) => naListe(l, `${g} ${predmety} лист ${i + 1}`));
      const slovaListov = (a) => a.flat().filter((q) => q.t).map((q) => q.t).join(' ').replace(/\s+/g, ' ');
      const zad = slovaListov(t.zadaniya);
      const otv = slovaListov(t.otvety);
      for (const d of dniKlassa(g)) for (const k of ['mat', 'ru', 'chtenie']) {
        const est = predmety.includes(k);
        assert.equal(zad.includes(d[k].vopros.replace(/\s+/g, ' ')), est, `${g}-${d.den} ${k}`);
        if (est) assert.ok(otv.includes(d[k].otvet.replace(/\s+/g, ' ')), `${g}-${d.den} ${k}: нет ответа`);
      }
      assert.ok(!/ответы/.test(zad));
      if (predmety.length === 4) assert.deepEqual([t.zadaniya.length, t.otvety.length], [10, 10]);
    }
  }
  assert.equal(sobratTetrad({ klass: 1, nedeli: [], predmety: ['mat'] }).listy.length, 0);
  const shrift = (n) => new Uint8Array(readFileSync(join(KOREN, 'site/fonts', `PTSans-${n}.ttf`)));
  const pdf = await listyPdf(sobratTetrad({ klass: 4, nedeli: [7], predmety: ['mat', 'ru', 'chtenie', 'delo'] }).listy, [shrift('Regular'), shrift('Bold')], 'Проба');
  assert.equal(Buffer.from(pdf.slice(0, 5)).toString(), '%PDF-');
  assert.ok(pdf.length > 10000);
});

test('листы для печати: 6 общих и по 10 на класс, у недели два листа', () => {
  assert.deepEqual(Object.keys(NABORY), ['zadleto', 'zadleto1', 'zadleto2', 'zadleto3', 'zadleto4']);
  for (const [k, n] of Object.entries(NABORY)) {
    assert.equal(n.LISTY.length, k === 'zadleto' ? 6 : 10);
    for (const l of n.LISTY) assert.equal(l.listy().length, k === 'zadleto' ? 1 : 2, l.id);
  }
});

test('тексты страниц: длина, имена, тире', () => {
  assert.equal(PLAN_NEDEL.length, 10);
  assert.equal(new Set(Object.values(OPISANIYA).map((o) => o.desc)).size, 5);
  for (const g of [0, ...KLASSY]) {
    assert.ok(OPISANIYA[g].title.length <= 65);
    assert.ok(OPISANIYA[g].desc.length >= 140 && OPISANIYA[g].desc.length <= 160, String(OPISANIYA[g].desc.length));
    assert.equal(VOPROSY[g].length, 6);
    assert.ok(PAPKI[g] && SOSEDI[g].length >= 3);
  }
  const vsyo = JSON.stringify([vse, KLASSY.map(diktantyKlassa), KLASSY.map(tekstyKlassa), VOPROSY, OPISANIYA]);
  assert.ok(!vsyo.includes('\u2014'), 'только короткое тире');
  assert.doesNotMatch(vsyo, /[a-z]@[a-z]|undefined|NaN/);
  const chuzhie = /(^|[^а-яё])(Маш[аиеу]|Саш[аиеу]|Дим[аыеу]|Ван[яиею]|Ан[яиею]|Наташ[аиеу]|Серёж[аиеу]|Юр[аыеу]|Вов[аыеу]|Даш[аиеу]|Максим|Артём|Никит[аыеу])(?![а-яё])/;
  assert.doesNotMatch(vsyo, chuzhie);
});
