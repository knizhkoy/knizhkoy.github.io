import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chasti, nayti, opisanie, podhodyat, shemaHtml, slovoIz, sobrat, vOsnove } from '../site/js/engine/sostav.js';
import { SLOVA, klass } from '../site/js/engine/sostav-slova.js';
import { PRISTAVKI, SUFFIKSY, ZADANIYA } from '../scripts/lib/sostav-zadaniya.mjs';

/** Разбор → ответ по шагам, как его нажимает ребёнок. */
function poShagam(r) {
  const ch = chasti(r); let n = 0; let ok = null; const korni = []; const rez = [];
  for (const q of ch) { if (q.v === 'ok') ok = n; if (q.v === 'ko') korni.push([n, n + q.t.length - 1]); if (q.v === 'pr' || q.v === 'su') rez.push(n); n += q.t.length; }
  return { s: slovoIz(r), ok, korni, rez };
}

test('Разбор слова: слова без повторов, каждая запись читается, у каждого класса есть слова', () => {
  assert.ok(SLOVA.length >= 600);
  assert.equal(new Set(SLOVA.map((q) => q.s.toLowerCase())).size, SLOVA.length);
  for (const q of SLOVA) {
    const ch = chasti(q.r);
    assert.ok(ch.some((x) => x.v === 'ko'), q.s);
    assert.ok(ch.filter((x) => x.v === 'ok').length <= 1, q.s);
    assert.ok(q.ch && [2, 3, 4].includes(q.k), q.s);
    if (q.r2) { assert.equal(slovoIz(q.r2), q.s); assert.notEqual(q.r2, q.r); }
    assert.ok(!/[—|]/.test(q.p + q.o + q.p2), `${q.s}: ${q.p}`);
  }
  for (const k of [2, 3, 4]) assert.ok(klass(k).length > 100, `класс ${k}`);
});
test('Разбор слова: ответ по шагам собирается в ту же запись', () => {
  for (const q of SLOVA) for (const r of [q.r, q.r2].filter(Boolean)) {
    // соединительная гласная из двух букв и части без букв на шагах не нажимаются
    if (chasti(r).some((x) => x.v === 'so' && x.t.length !== 1)) continue;
    const moy = sobrat(poShagam(r));
    assert.deepEqual(podhodyat([r], moy), [r], `${q.s}: ${r} и ${moy}`);
  }
});
test('Разбор слова: неверный шаг не проходит, второй вариант проходит', () => {
  const q = nayti(SLOVA, 'подберезовик');
  assert.equal(q.s, 'подберёзовик');
  assert.deepEqual(podhodyat([q.r], sobrat({ s: q.s, ok: null, korni: [[3, 7]] }), ['ok']), []);
  const s = SLOVA.find((x) => x.r2);
  assert.deepEqual(podhodyat([s.r, s.r2], s.r2), [s.r2]);
});
test('Разбор слова: основа без окончания и без -ть, -л; описание словами', () => {
  const osnova = (r, rech) => { const ch = chasti(r); const o = vOsnove(ch, rech); return ch.filter((_, i) => o[i]).map((q) => q.t).join(''); };
  assert.equal(osnova('[чит]^а^ть', 'гл.'), 'чита');
  assert.equal(osnova('у-[див]^и^л(0)^ся', 'гл.'), 'удивися');
  assert.equal(osnova('при-[ход]^и', 'гл.'), 'приход');
  assert.equal(osnova('по-[дорож]^ник(0)', 'сущ.'), 'подорожник');
  assert.equal(opisanie('по-[дорож]^ник(0)'), 'приставка по-, корень дорож, суффикс -ник, окончание нулевое');
  assert.equal(opisanie('[пальто]'), 'корень пальто, окончания нет');
  assert.match(shemaHtml('[лес]^н(ой)'), /^<span class="mz"><u><b class="ko">лес<\/b><b class="su">н<\/b><\/u><b class="ok">ой<\/b><\/span>$/);
  assert.throws(() => chasti('[лес'));
});
test('Разбор слова: задания с ответами, таблицы приставок и суффиксов', () => {
  assert.ok(ZADANIYA.length >= 160);
  for (const q of ZADANIYA) {
    assert.ok(q.z && (q.o || q.or), JSON.stringify(q));
    if (q.vid === 'ОШИБКА') { assert.equal(slovoIz(q.r), slovoIz(q.or)); assert.notEqual(q.r, q.or); }
    if (q.vid === 'СХЕМА') assert.ok(q.slova.includes(slovoIz(q.or)));
    if (q.vid === 'ЛИШНЕЕ') assert.ok(q.slova.some((w) => q.o.toLowerCase().startsWith(w)), q.o);
  }
  for (const [t, v] of [[PRISTAVKI, 'pr'], [SUFFIKSY, 'su']]) { assert.ok(t.length >= 25); for (const [m, smysl, primery] of t) { assert.ok(smysl); for (const r of primery) assert.ok(chasti(r).some((q) => q.v === v && q.t === m), `${m}: ${r}`); } }
});
