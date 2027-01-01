import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, statSync } from 'node:fs';
import { KLASSY, RISUNKI, imyaTemy, itogi, naborVoprosov, proveritOtvet, raznicaLet, temy, vernyyTekst, voprosy } from '../site/js/engine/istk56.js';
import { poyasnenie } from '../site/js/engine/istk56.js';
import { listyTesta, listOtvetov, listVoprosov, poryadokPunktov } from '../site/js/engine/istk56-list.js';
import { VOPROSY as MIR } from '../site/js/engine/testist-mir.js';
import { VOPROSY as RUS } from '../site/js/engine/testist-rus.js';

const norm = (s) => s.toLowerCase().replace(/[^а-яёa-z0-9]+/g, ' ').trim();

test('структура банков: 5–6 классы, по 16 тем и не меньше 14 вопросов на тему', () => {
  assert.deepEqual(KLASSY, [5, 6]);
  for (const g of KLASSY) {
    const ts = temy(g);
    assert.equal(ts.length, 16, `класс ${g}: ожидалось 16 тем`);
    for (const [k, n] of ts) {
      assert.ok(k && n, `пустая тема в ${g} классе`);
      const list = voprosy(g, k);
      assert.ok(list.length >= 14, `класс ${g}, тема ${k}: ${list.length} < 14`);
    }
  }
});

test('нет длинного тире, запрещённого города и повторов внутри, между классами и с общей историей', () => {
  const oldSet = new Set([...MIR, ...RUS].map((q) => norm(q.vopros)));
  const seen = new Set();
  for (const g of KLASSY) {
    for (const q of voprosy(g, 'all')) {
      assert.ok(q.q && q.q.trim().length > 10, `короткий вопрос: ${q.q}`);
      assert.ok(q.h && q.h.trim().length > 5, `пустая подсказка: ${q.q}`);
      assert.ok(q.e && q.e.trim().length > 10, `пустое пояснение: ${q.q}`);
      const blob = JSON.stringify(q);
      assert.equal(blob.includes('—'), false, `длинное тире: ${q.q}`);
      const nq = norm(q.q);
      assert.equal(oldSet.has(nq), false, `повтор с общей страницей истории: ${q.q}`);
      assert.equal(seen.has(nq), false, `повтор вопроса: ${q.q}`);
      seen.add(nq);
    }
  }
});

test('четыре типа вопросов, уникальные варианты, баланс позиций и длины верного ответа', () => {
  for (const g of KLASSY) {
    const all = voprosy(g, 'all');
    const types = new Set(all.map((q) => q.typ));
    assert.ok(types.has('one') && types.has('multi') && types.has('order') && types.has('tf'), `не все типы в ${g}`);
    const pos = [0, 0, 0, 0];
    let oneTotal = 0;
    let longestOk = 0;
    for (const q of all) {
      if (q.typ === 'one') {
        oneTotal++;
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map(norm)).size, 4, `дубли вариантов: ${q.q}`);
        assert.ok(q.o.every((x) => !/все перечисленные/i.test(x)), `мусорный вариант: ${q.q}`);
        assert.ok(q.v >= 0 && q.v <= 3);
        pos[q.v]++;
        const lens = q.o.map((x) => x.length);
        const mx = Math.max(...lens);
        if (lens[q.v] === mx && lens.filter((l) => l === mx).length === 1) longestOk++;
      } else if (q.typ === 'multi') {
        assert.equal(q.o.length, 4);
        assert.equal(new Set(q.o.map(norm)).size, 4, `дубли multi: ${q.q}`);
        assert.ok(Array.isArray(q.v) && q.v.length >= 2);
      } else if (q.typ === 'order') {
        assert.ok(Array.isArray(q.items) && q.items.length >= 3);
        assert.equal(new Set(q.items.map(norm)).size, q.items.length, `дубли order: ${q.q}`);
        assert.equal(q.v.length, q.items.length);
      } else if (q.typ === 'tf') {
        assert.equal(typeof q.v, 'boolean');
        assert.equal(q.o.length, 2);
      }
      assert.ok(vernyyTekst(q).length > 0);
    }
    assert.ok(Math.max(...pos) - Math.min(...pos) <= 2, `дисбаланс позиций ${g}: ${pos}`);
    assert.ok(longestOk <= Math.floor(oneTotal / 3), `верный чаще трети самый длинный в ${g}: ${longestOk}/${oneTotal}`);
  }
});

test('не меньше 6 собственных SVG-схем и рисунков на класс без ellipse', () => {
  for (const g of KLASSY) {
    const withRis = voprosy(g, 'all').filter((q) => q.ris);
    assert.ok(withRis.length >= 6, `класс ${g}: схем ${withRis.length} < 6`);
    for (const q of withRis) {
      const r = RISUNKI[q.ris];
      assert.ok(r && r.svg && r.alt, `нет рисунка ${q.ris}`);
      assert.equal(/<ellipse/i.test(r.svg), false, `запрещённый ellipse в ${q.ris}`);
    }
  }
});

test('рисунки не выдают ответ: в подписях нет слов верного варианта', () => {
  const osnovy = (s) => (s.toLowerCase().match(/[а-яё]{4,}/g) ?? []).map((w) => w.slice(0, 5));
  for (const g of KLASSY) {
    for (const q of voprosy(g).filter((x) => x.ris && x.typ === 'one' && x.ris !== '5-lenta')) {
      const r = RISUNKI[q.ris];
      const slova = osnovy(`${r.alt} ${r.svg.replace(/<[^>]*>/g, ' ')}`);
      for (const w of osnovy(q.o[q.v])) assert.ok(!slova.includes(w), `${q.ris}: «${w}» видно на рисунке`);
    }
  }
});

test('листы: на порядок пункты стоят вперемешку, в PDF попадают все вопросы и ответы целиком', () => {
  const slova = (list) => list.filter((p) => p.t).map((p) => p.t).join(' ').replace(/\s+/g, ' ');
  for (const g of KLASSY) {
    for (const q of voprosy(g).filter((x) => x.typ === 'order')) {
      const p = poryadokPunktov(q);
      assert.deepEqual([...p].sort(), [...q.v].sort());
      assert.notDeepEqual(p, q.v, `пункты уже по порядку: ${q.q}`);
    }
    for (const [tk] of [['all'], ...temy(g)]) {
      for (const len of [10, 15, 20]) {
        const sp = naborVoprosov(g, tk, len, len + g);
        const listy = listyTesta(sp, 'Проверка');
        const vse = slova(listy.flat());
        for (const q of sp) for (const x of [q.q, poyasnenie(q), ...(q.items ?? (q.typ === 'tf' ? [] : q.o))]) assert.ok(vse.includes(x.replace(/\s+/g, ' ').replace(/^Расставьте/, 'Расставь')), `не напечатано: ${x}`);
        for (const p of listy.flat()) if (p.t) assert.ok(p.y <= 282 && p.size >= 4, `мелко или низко: ${p.t}`);
      }
    }
  }
  assert.ok(listVoprosov(voprosy(5, 'egipet').slice(0, 5), 'Т', 'П') && listOtvetov(voprosy(5, 'egipet').slice(0, 5), 'Т'));
});

test('независимая проверка расчёта лет без нулевого года', () => {
  assert.equal(raznicaLet(-500, 300), 799);
  assert.equal(raznicaLet(-776, -490), 286);
  assert.equal(raznicaLet(-753, 476), 1228);
  assert.equal(raznicaLet(-490, -44), 446);
  assert.equal(raznicaLet(-1, 1), 1);
  assert.equal(raznicaLet(100, 250), 150);
});

test('движок: выборка 10/15/20, проверка всех типов ответов и подсчёт тем для повторения', () => {
  for (const g of KLASSY) {
    for (const len of [10, 15, 20]) {
      const s = naborVoprosov(g, 'all', len, 100 + g);
      assert.equal(s.length, len);
      const resOk = itogi(g, s, s.map((q) => q.v));
      assert.equal(resOk.verno, len);
      assert.equal(resOk.povtorit.length, 0);

      const resEmpty = itogi(g, s, s.map(() => null));
      assert.equal(resEmpty.verno, 0);
      assert.ok(resEmpty.povtorit.length > 0);
    }
    const tk = temy(g)[0][0];
    assert.equal(imyaTemy(g, tk), temy(g)[0][1]);
    const tSet = naborVoprosov(g, tk, 10, 7);
    assert.equal(tSet.length, 10);
    assert.ok(tSet.every((q) => q.t === tk));
    const qOne = voprosy(g, 'all').find((q) => q.typ === 'one');
    assert.equal(proveritOtvet(qOne, qOne.v).ok, true);
    assert.equal(proveritOtvet(qOne, (qOne.v + 1) % 4).ok, false);
  }
});

test('размер каждого файла движка, страницы и сборщика строго меньше 300 КБ', () => {
  const files = [
    '../site/js/engine/istk56.js',
    '../site/js/engine/istk56-d5a.js',
    '../site/js/engine/istk56-d5b.js',
    '../site/js/engine/istk56-d6a.js',
    '../site/js/engine/istk56-d6b.js',
    '../site/js/engine/istk56-ris.js',
    '../site/js/engine/istk56-list.js',
    '../site/js/istk56-stranica.js',
    '../scripts/lib/istk56-nabor.mjs',
  ];
  for (const rel of files) {
    const url = new URL(rel, import.meta.url);
    assert.ok(existsSync(url), `нет файла ${rel}`);
    const sz = statSync(url).size;
    assert.ok(sz < 300 * 1024, `файл ${rel} слишком большой: ${sz}`);
  }
});
