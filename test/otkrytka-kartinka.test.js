// Открытка картинкой: слова помещаются в свободный верх рисунка, длинное ужимается и не теряется.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { H, MAKS, razbit, razmetka, W } from '../site/js/engine/otkrytka-kartinka.js';

const merit = (s, kegl, zhirno) => [...s].length * kegl * (zhirno ? 0.56 : 0.5);

test('razbit: ничего не теряет и не выходит за ширину', () => {
  const m = (s) => [...s].length * 10;
  for (const t of ['Пусть небо над вашим домом всегда будет мирным', 'раз\nдва три\n\nчетыре', 'сверхдлинноесловобезпробеловдлинноедлинное и хвост', '', '   ']) {
    const st = razbit(t, 120, m);
    assert.equal(st.join('').replace(/\s/g, ''), t.replace(/\s/g, ''), t);
    for (const s of st) assert.ok(m(s) <= 120, s);
  }
});

test('готовые пожелания с подписью помещаются на каждой открытке', async () => {
  for (const f of readdirSync('site/js/engine/otkrytki')) {
    const { NADPISI, SLOVA } = await import(`../site/js/engine/otkrytki/${f}`);
    assert.ok(Object.keys(NADPISI).length >= 4 && SLOVA.length >= 8, f);
    assert.equal(new Set(SLOVA).size, SLOVA.length, f);
    for (const [imya, nadpis] of Object.entries(NADPISI)) {
      assert.ok(nadpis.w > nadpis.h && nadpis.d.startsWith('M') && !/NaN|undefined/.test(nadpis.d), imya);
      for (const tekst of SLOVA) {
        assert.ok(tekst.length <= MAKS.tekst, tekst);
        const r = razmetka({ nadpis, tekst, ot: 'Коля и Оля', svobodno: 0.36 }, merit);
        assert.ok(r.vlezlo, `${f} ${imya}: ${tekst}`);
        assert.ok(r.zag.x >= 0 && r.zag.x + nadpis.w * r.zag.k <= W + 1, imya);
        assert.ok(r.stroki[0].y - r.kegl > r.zag.y, 'пожелание ниже надписи');
        assert.ok(r.ot.y > r.stroki.at(-1).y && r.ot.y < H, 'подпись ниже пожелания');
      }
    }
  }
});

test('своя надпись: длинная делится на две строки, пустая не рисуется', () => {
  const r = razmetka({ zagolovok: 'С праздником, дорогая бабушка Оля!' }, merit);
  assert.ok(r.svoi.length <= 2 && r.svoi.kegl >= 44);
  assert.equal(razmetka({ zagolovok: '  ' }, merit).svoi, null);
  assert.equal(razmetka({}, merit).vlezlo, true);
});

test('слишком длинное пожелание: предупреждаем, но рисуем целиком', () => {
  const tekst = 'очень '.repeat(36).trim();
  const r = razmetka({ zagolovok: 'С праздником!', tekst, ot: 'Петя', svobodno: 0.2 }, merit);
  assert.equal(r.vlezlo, false);
  assert.equal(r.stroki.map((s) => s.t).join(' '), tekst);
});
