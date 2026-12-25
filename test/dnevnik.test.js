import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { KNIGI } from '../site/js/engine/dnevnik-knigi.js';
import { izKnigi, OBLOZHKI, oblozhka, POLYA, spisok, stranica, tolkoShapka, VIDY } from '../site/js/engine/dnevnik-list.js';
import { shirina } from '../site/js/engine/shirina.js';

const PAPKA = 'site/shablony/chitatelskiy-dnevnik/';
/** Все слова листа внутри полей: слева и справа от 12 мм, снизу до номера страницы. */
function vPolyah(list, kto, x1 = 12, x2 = 198) {
  for (const q of list.filter((v) => v.t)) {
    const w = shirina(q.t, q.size, q.zhirno);
    const [a, b] = q.sleva ? [q.x, q.x + w] : [q.x - w / 2, q.x + w / 2];
    assert.ok(a >= x1 - 0.1 && b <= x2 + 0.6, `${kto}: «${q.t}» от ${a.toFixed(1)} до ${b.toFixed(1)}`);
    assert.ok(q.y > 8 && q.y < 292, `${kto}: «${q.t}» по высоте ${q.y}`);
  }
}

test('Читательский дневник: книги заполнены, без повторов, картинки на месте', () => {
  assert.equal(KNIGI.length, 75);
  assert.equal(new Set(KNIGI.map((q) => q.id)).size, 75);
  assert.equal(new Set(KNIGI.map((q) => q.n)).size, 75);
  for (const q of KNIGI) {
    assert.match(q.id, /^[a-z0-9-]+$/);
    assert.ok([1, 2, 3, 4].includes(q.k), q.id);
    for (const p of 'anzgomvp') assert.ok(q[p]?.trim().length > 1, `${q.id}: ${p}`);
    for (const p of 'omvp') assert.match(q[p], /[.!?…]$/, `${q.id}: ${p} без точки`);
    assert.equal(q.plan.length, 4, q.id);
    assert.ok(q.s.length >= 2, q.id);
    assert.ok(existsSync(`${PAPKA}kartinki/${q.r}.webp`), q.r);
    assert.doesNotMatch(JSON.stringify(q), /—| {2}|undefined/, q.id);
  }
  for (const o of Object.keys(OBLOZHKI)) assert.ok(existsSync(`${PAPKA}obl-${o}.webp`), o);
});
test('Читательский дневник: страница каждой книги помещается на лист в обоих видах', () => {
  for (const q of KNIGI) for (const vid of Object.keys(VIDY)) {
    const l = stranica(izKnigi(q), vid, { nomer: 7 });
    vPolyah(l, `${q.id} ${vid}`);
    const zvezdy = l.find((v) => v.t?.startsWith('Книга понравилась')).y;
    for (const v of l.filter((x) => x.t && x.size > 3.1 && x.y > zvezdy)) assert.equal(v.t, '7', q.id);
    const melko = Math.min(...l.filter((v) => v.t && v.t !== 'книжкой.рф').map((v) => v.size));
    assert.ok(melko >= 3.2, `${q.id} ${vid}: шрифт ${melko}`);
  }
});
test('Читательский дневник: пустой бланк, «только шапка», длинный текст', () => {
  const pusto = stranica({}, 's').filter((q) => q.t).map((q) => q.t);
  for (const p of ['Автор:', 'План:', 'Главная мысль:', 'Моё мнение:', 'Мой рисунок']) assert.ok(pusto.includes(p), p);
  const s = tolkoShapka(izKnigi(KNIGI[0]));
  assert.deepEqual([s.oChyom, s.plan, s.otzyv], ['', '', '']);
  assert.equal(s.nazvanie, KNIGI[0].n);
  const dlinno = Object.fromEntries(Object.keys(POLYA).map((k) => [k, 'Очень длинный рассказ про кота. '.repeat({ oChyom: 21, plan: 12, otzyv: 12, slova: 9, mysl: 7, geroi: 7 }[k] ?? 2).trim()]));
  dlinno.data = '12 января';
  for (const vid of ['m', 's']) vPolyah(stranica(dlinno, vid), vid);
  vPolyah(stranica({ ...dlinno, nazvanie: 'Ы'.repeat(120) }, 'm'), 'слово без пробелов');
});
test('Читательский дневник: список прочитанного переносится на второй лист, обложка держит длинное имя', () => {
  const knigi = Array.from({ length: 23 }, (_, i) => ({ avtor: 'Мамин-Сибиряк Д. Н.', nazvanie: `Книга ${i + 1}`, data: '12 января' }));
  const l = spisok(knigi);
  assert.equal(l.length, 2);
  assert.ok(l[1].some((q) => q.t?.endsWith('Книга 23')));
  l.forEach((x) => vPolyah(x, 'список'));
  assert.equal(spisok([]).length, 1);
  for (const o of Object.keys(OBLOZHKI)) {
    vPolyah(oblozhka(o, { imya: 'Константин Константинопольский-Преображенский', klass: '4 «Б»' }), o);
    assert.ok(oblozhka(o).some((q) => q.t === 'Имя'));
  }
});
test('Читательский дневник: на страницах классов есть каждая книга, ссылки с общей ведут на неё', () => {
  const obsh = readFileSync(`${PAPKA}index.html`, 'utf8');
  for (const k of [1, 2, 3, 4]) {
    const t = readFileSync(`site/shablony/chitatelskiy-dnevnik-${k}-klass/index.html`, 'utf8');
    for (const q of KNIGI.filter((x) => x.k === k)) {
      assert.ok(t.includes(`id="k-${q.id}"`), q.id);
      assert.ok(obsh.includes(`href="../chitatelskiy-dnevnik-${k}-klass/#k-${q.id}"`), q.id);
    }
  }
});
