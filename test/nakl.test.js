import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLAGOLY, naytiGlagol, opredelitFormu, PARY_I_E, razborGlagola, TEMY, VOPROSY, vzyatVoprosy } from '../site/js/engine/nakl.js';

test('словарь содержит не меньше 150 уникальных глаголов с полными формами', () => {
  assert.ok(GLAGOLY.length >= 150, `глаголов: ${GLAGOLY.length}`);
  const infs = new Set(GLAGOLY.map((g) => g.inf));
  assert.equal(infs.size, GLAGOLY.length);
  for (const g of GLAGOLY) {
    assert.ok(g.vid === 'сов.' || g.vid === 'несов.', g.inf);
    assert.ok(g.izt && g.izp && g.usl && g.pov, g.inf);
    assert.ok(g.usl.includes(' бы'), `нет «бы» у ${g.inf}`);
  }
});

test('razborGlagola находит известные глаголы и даёт три наклонения', () => {
  const r = razborGlagola('читать');
  assert.equal(r.oshibka, '');
  assert.equal(r.nayden, true);
  assert.equal(r.stroki.length, 3);
  assert.equal(r.stroki[0][0], 'Изъявительное');
  assert.ok(r.stroki[1][1].includes('читал бы'));
  assert.ok(r.stroki[2][1].includes('читай'));
});

test('поиск работает по любой форме и не зависит от регистра и ё/е', () => {
  assert.equal(naytiGlagol('ЧИТАЛ БЫ')?.inf, 'читать');
  assert.equal(naytiGlagol('лягте')?.inf, 'лечь');
  assert.equal(naytiGlagol('вышлете')?.inf, 'выслать');
  assert.equal(naytiGlagol('испек')?.inf, 'испечь');
});

test('незнакомое слово, пустое поле и нерусские символы дают подсказку без ошибок', () => {
  assert.ok(razborGlagola('').oshibka);
  assert.ok(razborGlagola('read123').oshibka);
  const unk = razborGlagola('абракадабровать');
  assert.equal(unk.nayden, false);
  assert.equal(unk.oshibka, '');
  assert.ok(unk.podskazka.length >= 3);
});

test('opredelitFormu верно различает все три наклонения и инфинитив', () => {
  assert.equal(opredelitFormu('читал бы').naklonenie, 'Условное');
  assert.equal(opredelitFormu('напиши').naklonenie, 'Повелительное');
  assert.equal(opredelitFormu('читает').naklonenie, 'Изъявительное');
  assert.equal(opredelitFormu('читать').naklonenie, 'Неопределённая форма');
});

test('мягкий знак и исключение ляг/лягте распознаются с нужной подсказкой', () => {
  const lyag = opredelitFormu('ляг');
  assert.equal(lyag.naklonenie, 'Повелительное');
  assert.ok(/исключен/i.test(lyag.priznak));
  const rezh = opredelitFormu('режьте');
  assert.equal(rezh.naklonenie, 'Повелительное');
  assert.ok(/мягкий знак/i.test(rezh.priznak));
});

test('пары -ите / -ете различаются верно', () => {
  for (const [pi, pe] of PARY_I_E) {
    assert.equal(opredelitFormu(pi).naklonenie, 'Повелительное', pi);
    assert.equal(opredelitFormu(pe).naklonenie, 'Изъявительное', pe);
  }
});

test('тренажёр содержит не меньше 90 вопросов по всем 6 темам', () => {
  assert.ok(VOPROSY.length >= 90, `вопросов: ${VOPROSY.length}`);
  const t = new Set(VOPROSY.map((q) => q[0]));
  for (const k of Object.keys(TEMY)) {
    if (k !== 'vse') assert.ok(t.has(k), `нет темы ${k}`);
  }
  const uniq = new Set(VOPROSY.map((q) => `${q[0]}|${q[1]}|${q[2].join(",")}`));
  assert.equal(uniq.size, VOPROSY.length, 'повтор вопроса в банке');
});

test('vzyatVoprosy перемешивает варианты и сохраняет ровно один верный', () => {
  let seed = 42;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const qs = vzyatVoprosy('vse', 20, rand);
  assert.equal(qs.length, 20);
  const pos = new Set();
  for (const q of qs) {
    const vernyh = q.v.filter((x) => x.verno).length;
    assert.equal(vernyh, 1, q.tekst);
    pos.add(q.v.findIndex((x) => x.verno));
  }
  assert.ok(pos.size >= 2, 'верный вариант должен стоять на разных местах');
});

