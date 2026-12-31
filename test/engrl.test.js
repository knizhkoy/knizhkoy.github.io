import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEGL,
  KLASSY,
  NIZ,
  PAPKI,
  dannyeKlassa,
  dostupnyeVidy,
  estKirillicaVAngl,
  listVChasti,
  norm,
  postroitPoisk,
  propustitBukvy,
  proveritOtvet,
  sobratList,
  vseSlova,
} from '../site/js/engine/engrl.js';
import { RISUNKI, RISUNKI_KEYS, risSvg } from '../site/js/engine/engrl-ris.js';
import { shirina } from '../site/js/engine/shirina.js';

const KIR = /[А-Яа-яЁё]/;
const bezKir = (s, gde) => assert.ok(!KIR.test(s), `кириллица в английском (${gde}): ${s}`);

test('три папки страниц, по 14 тем и по 20 листов с разными названиями', () => {
  assert.deepEqual(Object.values(PAPKI), [2, 3, 4].map((k) => `rabochie-listy-po-angliyskomu-${k}-klass`));
  for (const k of KLASSY) {
    const d = dannyeKlassa(k);
    assert.equal(d.temy.length, 14);
    assert.equal(d.plan.length, 20);
    assert.equal(d.plan.filter((p) => p.chetvert).length, 4);
    for (const key of ['id', 'n', 't', 'alt']) assert.equal(new Set(d.plan.map((p) => p[key])).size, 20, `${k} класс: повтор ${key}`);
  }
});

test('у каждой темы свой материал и не меньше трёх видов листов', () => {
  for (const k of KLASSY) {
    for (const t of dannyeKlassa(k).temy) {
      const gde = `${k} ${t.id}`;
      assert.ok(t.slova.length >= 8, gde);
      assert.ok(t.vybor.length >= 7, gde);
      assert.ok(t.stroit.length >= 3 && t.oshibki.length >= 3, gde);
      assert.ok(t.tekst || t.dialog, gde);
      assert.ok(dostupnyeVidy(k, t.id).length >= 3, gde);
    }
  }
});

test('английские части без кириллицы, поля заполнены, ответы однозначны', () => {
  for (const k of KLASSY) {
    for (const s of vseSlova(k)) {
      bezKir(s.en, 'слово');
      assert.ok(s.rd && s.ru, s.en);
      if (s.img) assert.ok(RISUNKI[s.img], `нет рисунка ${s.img}`);
    }
    for (const t of dannyeKlassa(k).temy) {
      for (const v of t.vybor) {
        assert.ok(v.q && v.e && v.o.every(Boolean), v.q);
        assert.equal(new Set(v.o).size, 4, `повтор варианта: ${v.q}`);
        for (const x of [v.f, ...v.o]) assert.deepEqual(estKirillicaVAngl(x), [], x);
      }
      for (const s of t.stroit) { [s.answer, ...s.alt].forEach((x) => bezKir(x, 'предложение')); assert.ok(s.ru); }
      for (const f of t.oshibki) {
        [f.bad, f.answer, ...f.alt].forEach((x) => bezKir(x, 'ошибка'));
        assert.ok(![f.answer, ...f.alt].some((x) => norm(x) === norm(f.bad)), f.bad);
        assert.ok(f.e, f.bad);
      }
      if (t.tekst) {
        bezKir(t.tekst.txt, 'текст');
        for (const q of t.tekst.voprosy) { [q.q, ...q.o].forEach((x) => bezKir(x, 'вопрос')); assert.equal(new Set(q.o).size, 3); assert.ok(q.e); }
      }
      if (t.dialog) {
        const propuskov = t.dialog.repliki.map(([, l]) => l.split('___').length - 1).reduce((a, b) => a + b, 0);
        assert.equal(propuskov, t.dialog.propuski.length, t.dialog.zag);
        t.dialog.repliki.flat().concat(t.dialog.propuski).forEach((x) => bezKir(x, 'диалог'));
      }
    }
  }
});

test('нет длинного тире, чужих названий и обращений с окончанием рода', () => {
  for (const k of KLASSY) {
    const s = JSON.stringify(dannyeKlassa(k));
    assert.ok(!s.includes('\u2014'));
    assert.ok(!/https?:/i.test(s));
    assert.ok(!/[Тт]ы [а-яё]+(ал|ил|ел)([ ?.!,]|$)/.test(s), `${k} класс: род в обращении`);
  }
});

test('рисунки рисуются на экране и в раскраске', () => {
  assert.ok(RISUNKI_KEYS.length >= 60);
  for (const key of RISUNKI_KEYS) {
    for (const kontur of [false, true]) {
      const svg = risSvg(key, 56, key, kontur);
      assert.ok(svg.includes('<path') && !/ellipse|NaN|undefined/.test(svg), key);
    }
  }
});

function proveritList(ws, gde) {
  for (const otvety of [false, true]) {
    let niz = 0;
    for (const q of listVChasti(ws, { otvety })) {
      if (q.t !== undefined) {
        assert.ok(!/NaN|undefined/.test(q.t), `${gde}: ${q.t}`);
        assert.ok(q.size >= KEGL, `${gde}: кегль ${q.size} «${q.t}»`);
        assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y) && q.y <= NIZ, `${gde}: низ ${q.y} «${q.t}»`);
        const w = shirina(q.t, q.size, !q.sleva || q.zhirno);
        const [l, r] = q.sleva ? [q.x, q.x + w] : [q.x - w / 2, q.x + w / 2];
        assert.ok(l >= 5 && r <= 205, `${gde}: вылезает вбок «${q.t}»`);
        niz = Math.max(niz, q.y);
      } else {
        const m = /^M[-\d.]+ ([-\d.]+)/.exec(q.d);
        if (q.m[2] === 1 && m) niz = Math.max(niz, Number(m[1]) + Number(/v([\d.]+)/.exec(q.d)?.[1] ?? 0));
      }
    }
    assert.ok(niz <= NIZ + 0.5, `${gde}: низ ${niz}`);
    assert.ok(niz >= (otvety ? 210 : 250), `${gde}: полупустой лист, низ ${niz.toFixed(0)}, ответы ${otvety}`);
  }
}

test('60 готовых листов: кегль, поля, низ и без полупустых', () => {
  for (const k of KLASSY) {
    for (const p of dannyeKlassa(k).plan) {
      const ws = sobratList(k, { tema: p.tema, vid: p.vid, seed: p.seed });
      assert.equal(ws.vid, p.vid, `${k} ${p.id}: вид подменён`);
      proveritList(ws, `${k} ${p.id}`);
    }
  }
});

test('конструктор: все темы, все доступные виды, несколько наборов', () => {
  for (const k of KLASSY) {
    const temy = ['all', 'q1', 'q2', 'q3', 'q4', ...dannyeKlassa(k).temy.map((t) => t.id)];
    for (const tema of temy) {
      for (const vid of dostupnyeVidy(k, tema)) {
        for (const seed of [101, 102, 103]) {
          const ws = sobratList(k, { tema, vid, seed });
          const gde = `${k} ${tema} ${vid} ${seed}`;
          assert.ok(ws.bloki.length >= 2, gde);
          for (const q of listVChasti(ws).concat(listVChasti(ws, { otvety: true }))) {
            if (q.t !== undefined) assert.ok(q.size >= KEGL && q.y <= NIZ && !/undefined|NaN/.test(q.t), `${gde}: ${q.y} ${q.t}`);
          }
        }
      }
    }
  }
});

test('поиск слов и кроссворд совпадают со списком', () => {
  for (const k of KLASSY) {
    for (const t of dannyeKlassa(k).temy) {
      for (const seed of [101, 202, 303]) {
        for (const b of sobratList(k, { tema: t.id, vid: 'wordsearch', seed }).bloki.filter((x) => x.vid === 'wordsearch')) {
          assert.ok(b.words.length >= 4, `${k} ${t.id}`);
          assert.deepEqual(b.placed.map((p) => p.word), b.words.map((w) => w.en.toUpperCase()));
          for (const { word, coords } of b.placed) assert.equal(coords.map(([r, c]) => b.grid[r][c]).join(''), word);
        }
        for (const b of sobratList(k, { tema: t.id, vid: 'crossword', seed }).bloki.filter((x) => x.vid === 'crossword')) {
          assert.ok(b.words.length >= 4, `${k} ${t.id}: в кроссворде ${b.words.length}`);
          const set = new Map();
          for (const w of b.words) {
            assert.equal(w.en.toUpperCase(), w.word);
            [...w.word].forEach((ch, i) => {
              const key = w.h ? `${w.r},${w.c + i}` : `${w.r + i},${w.c}`;
              assert.ok(!set.has(key) || set.get(key) === ch, `${k} ${t.id}: пересечение`);
              set.set(key, ch);
            });
          }
          assert.equal(new Set(b.words.map((w) => w.ru)).size, b.words.length, 'повтор подсказки');
        }
      }
    }
  }
});

test('поиск слов и пропуск букв', () => {
  const ws = postroitPoisk(['CAT', 'DOG', 'FISH', 'BOOK'], 7, 19);
  assert.equal(ws.placed.length, 4);
  const m = propustitBukvy('banana');
  assert.equal(m.masked.length, 6);
  assert.ok(m.masked.includes('_'));
});

test('проверка ответов: регистр, знаки, краткие формы, другие порядки слов', () => {
  assert.ok(proveritOtvet('  my name is petya ', 'My name is Petya.'));
  assert.ok(proveritOtvet("There isn't any milk.", 'There is not any milk.'));
  assert.ok(proveritOtvet('I do not know', 'I don’t know.'));
  assert.ok(proveritOtvet('On Friday we play football', ['We play football on Friday.', 'On Friday we play football.']));
  assert.ok(!proveritOtvet('cat', 'dog'));
  assert.ok(!proveritOtvet('', 'cat'));
});
