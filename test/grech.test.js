// Тесты страницы «Греческий алфавит»: проверка фактов, поиска, тренажёра и сборки.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUKVY, IMENA, KONEC_SIGMA, POHOZHIE, VOPROSY_FAQ } from '../site/js/engine/grech-slova.js';
import { VOPROSY, VSE_ZNAKI, chislomGrech, naytiBukvu, poiskBukv, vzyatGrech } from '../site/js/engine/grech.js';
import { NABORY } from '../scripts/lib/grech-nabor.mjs';

test('в алфавите ровно 24 буквы (7 гласных и 17 согласных) плюс конечная сигма', () => {
  assert.equal(BUKVY.length, 24);
  assert.equal(BUKVY.filter((b) => b.type === 'гласная').length, 7);
  assert.equal(BUKVY.filter((b) => b.type === 'согласная').length, 17);
  assert.equal(new Set(BUKVY.map((b) => b.n)).size, 24);
  assert.equal(new Set(BUKVY.map((b) => b.big)).size, 24);
  assert.equal(new Set(BUKVY.map((b) => b.small)).size, 24);
  assert.equal(KONEC_SIGMA.small, 'ς');
  assert.equal(VSE_ZNAKI.length, 25);
});

test('числовые значения букв совпадают с греческой системой счёта', () => {
  const expected = [1, 2, 3, 4, 5, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 100, 200, 300, 400, 500, 600, 700, 800];
  assert.deepEqual(BUKVY.map((b) => b.num), expected);
  assert.equal(chislomGrech(4), 'Δʹ');
  assert.equal(chislomGrech(24), 'ΚΔʹ');
  assert.equal(chislomGrech(800), 'Ωʹ');
  assert.equal(chislomGrech(0), '');
});

test('поиск по названию, букве и предмету работает точно', () => {
  assert.equal(poiskBukv('альфа').map((b) => b.key).join(','), 'alpha');
  assert.equal(poiskBukv('плотность').some((b) => b.key === 'rho'), true);
  assert.equal(poiskBukv('длина волны').some((b) => b.key === 'lambda'), true);
  assert.equal(poiskBukv('ом').some((b) => b.key === 'omega'), true);
  assert.equal(poiskBukv('', 'астрономия').length >= 6, true);
  assert.equal(poiskBukv('', 'химия').length >= 10, true);
  assert.equal(poiskBukv('несуществующееслово').length, 0);
  assert.equal(naytiBukvu('ς')?.key, 'sigma-final');
  assert.equal(naytiBukvu('Ω')?.name, 'омега');
});

test('тренажёр содержит не меньше 90 уникальных вопросов по всем 5 темам', () => {
  assert.ok(VOPROSY.length >= 90, `ожидалось >= 90, получено ${VOPROSY.length}`);
  assert.equal(new Set(VOPROSY.map((q) => q.id)).size, VOPROSY.length);
  const tips = new Set(VOPROSY.map((q) => q.tip));
  for (const t of ['название', 'пара', 'обозначение', 'порядок', 'похожие']) {
    assert.ok(tips.has(t), `нет темы ${t}`);
  }
  for (const q of VOPROSY) {
    assert.equal(q.v.length, 4, `у ${q.id} должно быть 4 варианта`);
    assert.equal(q.v.filter((x) => x.verno).length, 1, `у ${q.id} должен быть ровно 1 верный ответ`);
    assert.equal(new Set(q.v.map((x) => x.t)).size, 4, `у ${q.id} повторы вариантов`);
  }
});

test('выборка vzyatGrech возвращает нужное число без повторов', () => {
  const sample = vzyatGrech('все', 20);
  assert.equal(sample.length, 20);
  assert.equal(new Set(sample.map((q) => q.id)).size, 20);
  const look = vzyatGrech('похожие', 10);
  assert.equal(look.length, 10);
  assert.ok(look.every((q) => q.tip === 'похожие'));
});

test('на странице 6 вопросов FAQ и похожие пары включают ν/υ, ρ/р, ω/w', () => {
  assert.equal(VOPROSY_FAQ.length, 6);
  const pairs = POHOZHIE.map(([a, b]) => `${a}/${b}`);
  assert.ok(pairs.includes('ν/υ'));
  assert.ok(pairs.includes('ρ/р'));
  assert.ok(pairs.includes('ω/w'));
  assert.deepEqual(IMENA, ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь']);
});

test('набор листов содержит 6 уникальных комплектов без NaN и undefined', () => {
  const L = NABORY.grech.LISTY;
  assert.equal(L.length, 6);
  for (const k of ['id', 'n', 't', 'alt']) {
    assert.equal(new Set(L.map((x) => x[k])).size, 6, `повтор ${k}`);
  }
  for (const item of L) {
    const pages = item.listy();
    assert.ok(pages.length >= 1, `${item.id}: пустой набор`);
    for (const svg of pages) {
      assert.ok(svg.startsWith('<svg'), `${item.id}: не SVG`);
      assert.ok(!/NaN|undefined|null|\[object/.test(svg), `${item.id}: битые значения`);
    }
  }
});
