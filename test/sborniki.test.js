import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as F from '../site/js/engine/frazeologizmy.js';
import * as Z from '../site/js/engine/zagadki.js';
import * as P from '../site/js/engine/poslovicy.js';
import * as S from '../site/js/engine/skorogovorki.js';
import { FRAZ, POSL, bezSlova, otgadki, ryady, sPropuskom } from '../site/js/engine/sbornik.js';
import { listySbornika } from '../site/js/engine/sbornik-list.js';
import { shirina } from '../site/js/engine/shirina.js';
import { NABORY_LISTOV } from '../scripts/lib/sborniki-listy.mjs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
const PAPKI = { frazeologizmy: F, zagadki: Z, poslovicy: P, skorogovorki: S };
const url = (p, f) => new URL(`../site/shablony/${p}/${f}`, import.meta.url);

test('Сборники: всё на месте, картинки есть, в каждой теме есть записи', () => {
  assert.deepEqual(Object.values(PAPKI).map((m) => m.VSE.length), [141, 178, 200, 256]);
  for (const [papka, { VSE, TEMY }] of Object.entries(PAPKI)) {
    for (const i of TEMY.keys()) assert.ok(VSE.some((q) => q.t === i), `${papka}: пусто в «${TEMY[i][1]}»`);
    for (const q of VSE) {
      assert.ok(TEMY[q.t] && !PLOHO.test(JSON.stringify(q)), JSON.stringify(q));
      if (q.r) assert.ok(existsSync(url(papka, `kartinki/${q.r}.webp`)), `${papka}/${q.r}`);
    }
  }
  for (const q of P.VSE) if (q.n) assert.equal(q.n.join(' '), q.p);
  for (const q of Z.VSE) assert.ok(q.z.length === 2 || q.z.length === 4, q.o);
  assert.ok(ryady(F.VSE, F.BLIZKO).every(([, v]) => v.length > 1));
});

test('Задания: один верный ответ, варианты не повторяются, близкие по смыслу рядом не стоят', () => {
  const proverit = (v, n, chto) => { assert.equal(v.filter((x) => x.verno).length, 1, chto); assert.equal(new Set(v.map((x) => x.t)).size, n, chto); for (const x of v) assert.ok(x.t && !PLOHO.test(x.t + (x.h ?? 'есть')) && (x.verno || x.h), chto); };
  for (let i = 0; i < 4; i++) {
    for (const q of F.VSE) {
      proverit(FRAZ.znach(q, F.VSE), 3, q.f); proverit(FRAZ.zamena(q, F.VSE), 4, q.f); if (q.r) proverit(FRAZ.kartinka(q, F.VSE), 3, q.f);
      for (const x of FRAZ.znach(q, F.VSE)) if (!x.verno) { const drugoy = F.VSE.find((y) => x.t.toLowerCase() === y.z.toLowerCase()); assert.ok(!drugoy.g?.some((g) => q.g?.includes(g)), `${q.f} и ${drugoy.f}`); }
    }
    for (const q of sPropuskom(F.VSE)) proverit(FRAZ.slovo(q, F.VSE), 3, q.f);
    for (const q of Z.VSE) proverit(otgadki(q, Z.VSE, (r) => r), 4, q.o);
    for (const q of P.VSE) { proverit(POSL.smysl(q, P.VSE), 3, q.p); proverit(POSL.sluchay(q, P.VSE), 3, q.p); if (q.n) proverit(POSL.konec(q, P.VSE), 3, q.p); if (q.r) proverit(POSL.kartinka(q, P.VSE), 3, q.p); }
  }
  assert.deepEqual(bezSlova('кот наплакал'), ['кот', 'наплакал']);
});

test('Свои листы: текст не выходит за поля, у загадок в конце отгадки', () => {
  for (const [razdel, m] of [['fraz', F], ['zag', Z], ['posl', P], ['skor', S]]) for (const vse of [m.VSE, m.VSE.slice(0, 1), m.VSE.filter((q) => q.t === 1)]) {
    const listy = listySbornika(razdel, vse, 'Проверка');
    for (const l of listy) for (const q of l) if (q.t && q.sleva) { assert.ok(q.x + shirina(q.t, q.size, q.zhirno) < 200, q.t); assert.ok(q.y > 30 && q.y < 286, `${q.y} ${q.t}`); assert.ok(!PLOHO.test(q.t), q.t); }
    if (razdel === 'zag') assert.equal(listy.at(-1)[0].t, 'Отгадки');
    const nomerov = listy.flat().filter((q) => q.x === 12 && /^\d+$/.test(q.t ?? '')).length;
    assert.equal(nomerov, vse.length);
  }
});

test('Страницы сборников: листы и картинки есть, каждая запись в списке один раз', () => {
  for (const [papka, { VSE }] of Object.entries(PAPKI)) {
    for (const { id, n, alt, t } of NABORY_LISTOV[papka].LISTY) for (const r of ['pdf', 'webp']) assert.ok(n && alt && t && (est(url(papka, `${id}.${r}`)) || est(url(papka, `../../pdf/${papka}/${id}.${r}`))), `${id}.${r}`);
    const html = readFileSync(url(papka, 'index.html'), 'utf8');
    assert.deepEqual([...html.matchAll(/data-n="(\d+)"/g)].map((q) => Number(q[1])).sort((a, b) => a - b), [...VSE.keys()]);
    for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(existsSync(url(papka, src)), `${papka}/${src}`);
    for (const [, a] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${a}"`), `${papka}#${a}`);
    assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO);
  }
});
