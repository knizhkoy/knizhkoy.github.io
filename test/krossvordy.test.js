// Кроссворды: в сетке нет лишних слов, вопрос не выдаёт ответ, листы помещаются, на странице и в игре стоят все темы; составитель понимает разные списки.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bukvy, kletki, klyuchSlova, podpis, razobrat, sKlyuchom, sostavit } from '../site/js/engine/krossvord.js';
import { listy, otvety, W } from '../site/js/engine/krossvord-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { TEMY } from '../scripts/lib/krossvordy-slova.mjs';
import { nazvanie, SHAGI, VSE, zadanie } from '../scripts/lib/krossvordy-listy.mjs';

const chitat = (p) => readFileSync(new URL(`../site/shablony/${p}`, import.meta.url), 'utf8');
const pary = (t) => t.slova.map(([slovo, vopros]) => ({ slovo, vopros }));

/** Каждая цепочка из двух и больше клеток — слово из списка, каждая клетка стоит в сетке. */
function pravilno(k, gde) {
  const m = kletki(k);
  const est = new Set(k.slova.map((s) => klyuchSlova(s.slovo)));
  let cepochek = 0;
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (const a of m.keys()) {
    const [x, y] = a.split(',').map(Number);
    assert.ok(x >= 0 && y >= 0 && x < k.w && y < k.h, `${gde}: клетка ${a}`);
    if (m.has(`${x - dx},${y - dy}`)) continue;
    let s = ''; for (let i = 0; m.has(`${x + dx * i},${y + dy * i}`); i++) s += m.get(`${x + dx * i},${y + dy * i}`);
    if (s.length > 1 && !(k.klyuch && dy)) { cepochek++; assert.ok(est.has(s), `${gde}: в сетке читается ${s}`); }
  }
  assert.equal(cepochek, k.slova.length, gde);
}
const vPolyah = (list, gde) => { for (const q of list.filter((x) => x.t)) { const w = shirina(q.t, q.size, !q.sleva || q.zhirno); const x = q.sleva ? q.x : q.x - w / 2; assert.ok(x > 9 && x + w < W - 9 && q.y > 9 && q.y < 292, `${gde}: «${q.t}»`); } assert.doesNotMatch(JSON.stringify(list), /null|NaN|undefined/); };

test('готовые темы: все слова в сетке, вопрос короткий и не выдаёт ответ', () => {
  for (const t of VSE) {
    pravilno(t.k, t.id);
    assert.equal(new Set(t.slova.map(([s]) => klyuchSlova(s))).size, t.slova.length, `${t.id}: слово повторяется`);
    if (t.kartinki) continue;
    for (const [slovo, vopros] of t.slova) {
      assert.ok(vopros && vopros.length < 62, `${t.id}: ${slovo}`);
      assert.ok(!klyuchSlova(vopros).includes(klyuchSlova(slovo).slice(0, 5)), `${t.id}: «${vopros}» выдаёт «${slovo}»`);
    }
    for (const v of [1, 2]) pravilno(sostavit(pary(t), v), `${t.id}, вариант ${v}`);
  }
});

test('листы: сетка и вопросы на одной странице, всё внутри полей', () => {
  for (const t of VSE) { vPolyah(zadanie(t), t.id); vPolyah(otvety(t.k, { nazvanie: nazvanie(t) }), t.id); }
  const mnogo = listy(sostavit(TEMY.slice(0, 2).flatMap(pary)), { nazvanie: 'Много слов' });
  assert.ok(mnogo.length > 1);
  for (const l of mnogo) vPolyah(l, 'много слов');
  for (const s of SHAGI) assert.ok(s.list.length > 4, s.id);
});

test('на странице карточка каждой темы, в игре и составителе те же темы', () => {
  const html = chitat('krossvordy/index.html'); const igra = JSON.parse(chitat('krossvordy/krossvordy.json'));
  for (const t of VSE) { assert.equal(html.split(`href="../../pdf/krossvordy/krossvord-${t.id}.pdf"`).length, 2, t.id); assert.deepEqual(igra[t.id].s.map(([s]) => s), t.slova.map(([s]) => s)); }
  const opcii = (h) => [...h.matchAll(/<option value="([a-z-]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(opcii(html), VSE.map((t) => t.id).sort());
  assert.deepEqual(opcii(chitat('sostavit-krossvord/index.html')), TEMY.map((t) => t.id).sort());
  for (const [, id] of html.matchAll(/data-igra="([^"]+)"/g)) assert.ok(igra[id], id);
});

test('составитель: разные записи списка, повторы, ключевое слово, слово без общих букв', () => {
  assert.deepEqual(razobrat('1. кот - Мурлычет\nпёс — Лает: гав\nслон: С хоботом\n\nКОТ - ещё раз'), [{ slovo: 'кот', vopros: 'Мурлычет' }, { slovo: 'пёс', vopros: 'Лает: гав' }, { slovo: 'слон', vopros: 'С хоботом' }]);
  assert.deepEqual(razobrat('мама, папа; Санкт-Петербург').map((q) => q.slovo), ['мама', 'папа', 'Санкт-Петербург']);
  assert.equal(bukvy('Санкт-Петербург').length, 14);
  assert.equal(klyuchSlova('ёлка'), 'ЕЛКА');
  assert.equal(sostavit([]), null);
  assert.deepEqual(sostavit(razobrat('кот, ток, ыыы')).ne, ['ыыы']);
  const slova = pary(TEMY.find((t) => t.id === 'rossiya'));
  const k = sKlyuchom('Родина', slova);
  pravilno(k, 'ключ');
  const m = kletki(k); assert.equal(Array.from({ length: k.h }, (_, y) => m.get(`${k.klyuch.x},${y}`)).join(''), 'РОДИНА');
  assert.deepEqual(sKlyuchom('ъ!ъ', slova).net, ['Ъ']);
  assert.notDeepEqual(sostavit(slova, 1).slova, sostavit(slova, 0).slova, 'другой вариант отличается');
  assert.deepEqual(sostavit(slova, 1), sostavit(slova, 1), 'тот же вариант повторяется');
  const tri = razobrat('самовар, Самара, школа'); const videli = new Set();
  for (let v = 0; v < 5; v++) { const q = sostavit(tri, v, videli); pravilno(q, 'три слова'); assert.ok(!videli.has(podpis(q.slova)), 'сетка повторилась'); videli.add(podpis(q.slova)); }
});
