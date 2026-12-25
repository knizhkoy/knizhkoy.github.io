import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { KTO, OPIS, VOPROSY, ZONY, gdeZhivet, ktoZdes, otvety, ugaday, zona } from '../site/js/engine/zony.js';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
const S = new URL('../site/shablony/', import.meta.url);

test('Природные зоны: вопросов поровну, варианты разные, верный один', () => {
  assert.equal(ZONY.length, 8);
  for (const z of ZONY) assert.equal(VOPROSY.filter((q) => q.z === z.id).length, 10, z.n);
  assert.equal(new Set(VOPROSY.map((q) => `${q.z} ${q.v}`)).size, VOPROSY.length);
  for (const q of VOPROSY) {
    const v = otvety(q);
    assert.equal(new Set(v.map((x) => x.t)).size, 3, q.v);
    assert.equal(v.filter((x) => x.verno).length, 1, q.v);
    assert.ok(q.p.endsWith('.') && !PLOHO.test(JSON.stringify(q)), q.v);
  }
});

test('Кто где живёт: картинка есть, среди неверных нет зон, где он тоже встречается', () => {
  assert.equal(new Set(KTO.map((q) => q.k)).size, KTO.length);
  for (const q of KTO) {
    assert.ok(existsSync(new URL(`prirodnye-zony/kartinki/${q.k}.webp`, S)), q.k);
    for (let i = 0; i < 20; i++) {
      const v = gdeZhivet(q);
      assert.equal(v.filter((x) => x.verno).length, 1, q.n);
      for (const x of v) if (!x.verno) assert.ok(!q.e.includes(x.id), `${q.n}: ${x.t}`);
      const kto = ktoZdes(q);
      assert.equal(kto.length, 4, q.n);
      for (const x of kto) if (!x.verno) { const d = KTO.find((y) => y.n === x.t); assert.ok(d.z !== q.z && !d.e.includes(q.z), `${q.n}: ${x.t} тоже здесь живёт`); }
    }
  }
});

test('Угадай по описанию: три подсказки, ответа в подсказках нет', () => {
  assert.equal(OPIS.length, 60);
  for (const q of OPIS) {
    assert.equal(q.h.length, 3, q.n);
    assert.ok(zona(q.z) && !PLOHO.test(JSON.stringify(q)), q.n);
    const koren = (q.n.toLowerCase().split(' ').find((s) => !/(ый|ий|ая|ой)$/.test(s)) ?? '').slice(0, 5);
    if (koren.length > 4) assert.ok(!q.h.join(' ').toLowerCase().includes(koren), `${q.n}: ответ виден в подсказке`);
    const v = ugaday(q);
    assert.equal(new Set(v.map((x) => x.t)).size, 4, q.n);
    assert.equal(v.filter((x) => x.verno).length, 1, q.n);
  }
});

test('Страницы зон: картинки на месте, зоны связаны ссылками, тренажёр знает свою зону', () => {
  for (const papka of new Set(ZONY.map((z) => z.put))) {
    const html = readFileSync(new URL(`${papka}/index.html`, S), 'utf8');
    for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(existsSync(new URL(src, new URL(`${papka}/`, S))), `${papka}: ${src}`);
    for (const z of ZONY) if (z.put !== papka && z.id !== 'gory') assert.ok(html.includes(`href="../${z.put}/`), `${papka}: нет ссылки на ${z.put}`);
    const kod = html.match(/data-zona="([^"]+)"/)[1];
    if (kod !== 'vse') for (const id of kod.split(' ')) assert.equal(zona(id).put, papka);
    assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO, papka);
  }
});
