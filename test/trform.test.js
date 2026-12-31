// Проверки движка, тренажёра, листов и страницы «Формулы тригонометрии».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as trform from '../site/js/engine/trform.js';
import * as slova from '../site/js/engine/trform-slova.js';

const { naytiOstalnye, okruzhnostSvg, privedenie, rrNum, TOZHDESTVA } = trform;
const { TRENAZHER_VOPROSY } = slova;

// Простой детерминированный генератор случайных углов (избегаем полюсов tg/ctg)
let seed = 1234567;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const bezopasnyUgol = () => {
  for (;;) {
    const a = (rnd() * 2 - 1) * 5;
    if (Math.abs(Math.sin(a)) > 0.15 && Math.abs(Math.cos(a)) > 0.15 && Math.abs(Math.cos(2 * a)) > 0.15 && Math.abs(Math.sin(a / 2)) > 0.1 && Math.abs(Math.cos(a / 2)) > 0.1) return a;
  }
};

const evalFn = (f, a) => (f === 'sin' ? Math.sin(a) : f === 'cos' ? Math.cos(a) : f === 'tg' ? Math.tan(a) : 1 / Math.tan(a));

test('1. Все 33 тождества верны на 20 случайных углах каждое', () => {
  for (const [name, fn] of TOZHDESTVA) {
    for (let i = 0; i < 20; i++) {
      const a = bezopasnyUgol();
      let b = bezopasnyUgol();
      while (Math.abs(Math.cos(a + b)) < 0.15 || Math.abs(Math.cos(a - b)) < 0.15) b = bezopasnyUgol();
      const diff = fn(a, b);
      assert.ok(Number.isFinite(diff) && Math.abs(diff) < 1e-9, `${name} при a=${a}, b=${b}: ошибка ${diff}`);
    }
  }
});

test('2. Все 32 формулы приведения совпадают с численным расчётом', () => {
  const fns = ['sin', 'cos', 'tg', 'ctg'];
  const ops = ['90', '180', '270', '360'];
  const znaks = ['+', '-'];
  const ostrye = [0.18, 0.35, 0.62, 0.91, 1.27];
  for (const fn of fns) {
    for (const op of ops) {
      for (const z of znaks) {
        const r = privedenie(fn, op, z);
        assert.ok(!r.oshibka, `Ошибка для ${fn}(${op}${z}α)`);
        for (const a of ostrye) {
          const arg = ((Number(op) * Math.PI) / 180) + (z === '+' ? a : -a);
          const left = evalFn(fn, arg);
          const right = (r.znakNum < 0 ? -1 : 1) * evalFn(r.itogFn, a);
          assert.ok(Math.abs(left - right) < 1e-9, `${r.virRad}: ${left} ≠ ${right}`);
        }
      }
    }
  }
});

test('3. Поиск остальных функций даёт точные дроби и корни', () => {
  const r1 = naytiOstalnye('sin', '3/5', 1);
  assert.equal(r1.cosT, '4/5');
  assert.equal(r1.tgT, '3/4');
  assert.equal(r1.ctgT, '4/3');

  const r2 = naytiOstalnye('cos', '-5/13', 2);
  assert.equal(r2.sinT, '12/13');
  assert.equal(r2.tgT, '−12/5');
  assert.equal(r2.ctgT, '−5/12');

  const r3 = naytiOstalnye('tg', '4/3', 3);
  assert.equal(r3.sinT, '−4/5');
  assert.equal(r3.cosT, '−3/5');
  assert.equal(r3.ctgT, '3/4');

  const r4 = naytiOstalnye('ctg', '-1/2', 4);
  assert.equal(r4.tgT, '−2');
  assert.equal(r4.sinT, '−2√5/5');
  assert.equal(r4.cosT, '√5/5');
});

test('4. Обработка граничных случаев и ошибок ввода', () => {
  assert.ok(naytiOstalnye('sin', '', 1).oshibka);
  assert.ok(naytiOstalnye('sin', 'abc', 1).oshibka);
  assert.ok(naytiOstalnye('sin', '2', 1).oshibka);
  assert.ok(naytiOstalnye('cos', '-1,5', 2).oshibka);
  assert.ok(naytiOstalnye('sin', '-3/5', 1).oshibka);
  const rz = naytiOstalnye('sin', '0', 1);
  assert.ok(!rz.oshibka);
  assert.equal(rz.cosT, '1');
  assert.equal(rz.tgT, '0');
  assert.equal(rz.ctgT, 'не существует');
  const rd = naytiOstalnye('sin', '0,6', 1);
  assert.equal(rd.cosT, '4/5');
});

test('5. Тренажёр содержит не меньше 80 уникальных вопросов по 4 варианта', () => {
  assert.ok(TRENAZHER_VOPROSY.length >= 80, `Всего ${TRENAZHER_VOPROSY.length}`);
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const seen = new Set();
  for (const q of TRENAZHER_VOPROSY) {
    assert.ok(q.v.length === 4, `Не 4 варианта: ${q.q}`);
    assert.equal(new Set(q.v).size, 4, `Повтор вариантов в: ${q.q}`);
    const k = norm(q.q);
    assert.ok(!seen.has(k), `Повтор вопроса тренажёра: ${q.q}`);
    seen.add(k);
  }
});

test('6. Импорты trform-stranica.js есть в экспорте движков', () => {
  const src = readFileSync(new URL('../site/js/trform-stranica.js', import.meta.url), 'utf8');
  const m1 = src.match(/import\s+\{([^}]+)\}\s+from\s+'\.\/engine\/trform\.js'/);
  assert.ok(m1);
  for (const nm of m1[1].split(',').map((s) => s.trim()).filter(Boolean)) {
    assert.ok(nm in trform, `Нет экспорта ${nm} в trform.js`);
  }
  const m2 = src.match(/import\s+\{([^}]+)\}\s+from\s+'\.\/engine\/trform-slova\.js'/);
  assert.ok(m2);
  for (const nm of m2[1].split(',').map((s) => s.trim()).filter(Boolean)) {
    assert.ok(nm in slova, `Нет экспорта ${nm} в trform-slova.js`);
  }
});

test('7. Проверка SVG единичной окружности', () => {
  const svg = okruzhnostSvg(privedenie('cos', '270', '-'));
  assert.ok(svg.startsWith('<svg'));
  assert.ok(!/NaN|undefined/.test(svg));
  assert.ok(svg.includes('π/2') && svg.includes('3π/2') && svg.includes('2π'));
});

test('8. Проверка собранной страницы: title, description, якоря и отсутствие дублей', () => {
  const html = readFileSync(new URL('../site/shablony/formuly-trigonometrii/index.html', import.meta.url), 'utf8');
  const title = html.match(/<title>(.*?) \| Книжкой<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(title.length <= 60, `Длинный title: ${title.length}`);
  assert.ok(desc.length >= 140 && desc.length <= 160, `Длина description вне 140–160: ${desc.length}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Есть повторяющиеся id на странице');
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(m[1]), `Битый якорь #${m[1]}`);
  }
  assert.ok(html.includes('id="trform"'));
  assert.ok(html.includes('id="tr-schet"'));
});

test('9. Проверка числовых примеров из текста страницы', () => {
  assert.ok(Math.abs(Math.sin((150 * Math.PI) / 180) - 0.5) < 1e-12);
  assert.ok(Math.abs(Math.cos((240 * Math.PI) / 180) - (-0.5)) < 1e-12);
  assert.ok(Math.abs(2 * Math.sin((15 * Math.PI) / 180) * Math.cos((15 * Math.PI) / 180) - 0.5) < 1e-12);
  const a = 0.73;
  assert.ok(Math.abs(Math.cos(a) ** 4 - Math.sin(a) ** 4 - Math.cos(2 * a)) < 1e-12);
});

test('10. Задания из trform-nabor.mjs численно верны и не дублируют тренажёр', () => {
  const naborSrc = readFileSync(new URL('../scripts/lib/trform-nabor.mjs', import.meta.url), 'utf8');
  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const trSet = new Set(TRENAZHER_VOPROSY.map((q) => norm(q.q)));
  const block = naborSrc.match(/export const ZADANIYA_DOPISHI = \[([\s\S]*?)\];/)[1];
  for (const m of block.matchAll(/\['([^']+)',/g)) {
    assert.ok(!trSet.has(norm(m[1])), `Дубль с тренажёром: ${m[1]}`);
  }
  const block2 = naborSrc.match(/export const ZADANIYA_UPROSTI = \[([\s\S]*?)\];/)[1];
  for (const m of block2.matchAll(/\['([^']+)',/g)) {
    assert.ok(!trSet.has(norm(m[1])), `Дубль с тренажёром: ${m[1]}`);
  }
  // Проверяем все пары из ZADANIYA_OSTALNYE
  const pairs = [
    ['sin', '4/5', 2], ['cos', '-12/13', 3], ['sin', '-8/17', 4], ['cos', '7/25', 1],
    ['tg', '-3/4', 2], ['ctg', '5/12', 3], ['sin', '5/13', 1], ['tg', '-12/5', 4],
  ];
  for (const [fn, v, ch] of pairs) {
    const r = naytiOstalnye(fn, v, ch);
    assert.ok(!r.oshibka);
    const s = rrNum(r.sin);
    const c = rrNum(r.cos);
    assert.ok(Math.abs(s * s + c * c - 1) < 1e-12);
    assert.ok(Math.abs(rrNum(r.tg) * rrNum(r.ctg) - 1) < 1e-12);
  }
});
