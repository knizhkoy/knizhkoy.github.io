import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { est } from '../scripts/lib/pdf-otdelno.mjs';
import { CEPI, EDYAT, MESTA, NELZYA, PITANIE, SVYAZI, ZV, edoki, kartinka, nachala, obyasnit, propusk, sOshibkoy, svyaziMesta } from '../site/js/engine/cepi.js';
import { listCepi, listKartochek } from '../site/js/engine/cepi-list.js';
import { NABORY_LISTOV, OSHIBKI, PARY, SET_STRELKI, VSTAV } from '../scripts/lib/cepi-listy.mjs';

const PLOHO = /undefined|null|NaN|—|\[object|\|/;
const PAPKA = new URL('../site/shablony/cepi-pitaniya/', import.meta.url);
const kluch = (m) => new Set(svyaziMesta(m).map(([a, b]) => `${a} ${b}`));

test('Цепи питания: по шесть на место, первым стоит растение, дальше животные', () => {
  assert.equal(MESTA.length, 12);
  for (const m of MESTA.keys()) assert.equal(CEPI.filter((q) => q[0] === m).length, 6, MESTA[m][1]);
  for (const [, c, t] of CEPI) {
    assert.ok(c.length >= 3 && new Set(c).size === c.length && ZV[c[0]].r, t);
    assert.ok(c.slice(1).every((i) => !ZV[i].r) && t.endsWith('.') && !PLOHO.test(t), t);
  }
  for (const q of ZV) assert.ok(existsSync(new URL(kartinka(q.k), PAPKA)), q.k);
});

test('Ошибочные цепи: неверная стрелка нигде не названа верной', () => {
  for (const q of NELZYA) {
    const [m, a, b] = q;
    assert.ok(!kluch(m).has(`${a} ${b}`), `${ZV[a].n} → ${ZV[b].n}`);
    const { c } = sOshibkoy(q);
    const v = kluch(m);
    const nevernye = c.slice(1).filter((x, i) => !v.has(`${c[i]} ${x}`));
    assert.ok(c.length >= 2 && new Set(c).size === c.length && nevernye.length >= 1, c.map((i) => ZV[i].n).join(' → '));
  }
});

test('Пропущенное звено: три разных варианта, неверные не подходят и по другим связям', () => {
  for (const q of CEPI) for (let n = 0; n < q[1].length; n++) for (let i = 0; i < 8; i++) {
    const { da, net } = propusk(q, n);
    assert.equal(da, q[1][n]);
    assert.equal(new Set([da, ...net].map((x) => ZV[x].n)).size, 3, q[2]);
    const v = kluch(q[0]); const [, c] = q;
    for (const x of net) {
      const doNego = !n || v.has(`${c[n - 1]} ${x}`); const posle = n === c.length - 1 || v.has(`${x} ${c[n + 1]}`);
      assert.ok(!(doNego && posle && (n || ZV[x].r)), `${q[2]}: подходит и ${ZV[x].n}`);
    }
  }
});

test('Конструктор: в каждом месте из любого растения выходит цепь, листы собираются', () => {
  for (const m of MESTA.keys()) {
    const n = nachala(m);
    assert.ok(n.length >= 1, MESTA[m][1]);
    for (const q of n) {
      let c = edoki(m, q.z)[0];
      assert.ok(c, q.n);
      for (let d; c.length < 6 && (d = edoki(m, [c.at(-1)]).find(([, b]) => !c.includes(b)));) c = [...c, d[1]];
      assert.ok(!PLOHO.test(obyasnit(m, c)), q.n);
      for (const l of [listCepi(m, c), listKartochek(m, c)]) {
        assert.equal(l.foto.length >= c.length, true, q.n);
        for (const f of l.foto) assert.ok(f.x >= 8 && f.y >= 8 && f.x + f.a <= 202 && f.y + f.a <= 289, `${q.n}: картинка за краем`);
        assert.ok(!PLOHO.test(l.list.filter((x) => x.t).map((x) => x.t).join(' ')), q.n);
      }
    }
  }
  for (const [m, a, b] of SVYAZI) assert.ok(!ZV[b].r, `${MESTA[m][1]}: ${ZV[a].n} → ${ZV[b].n}`);
});

test('Кто чем питается: картинка есть, вид питания назван', () => {
  assert.equal(EDYAT.length, 40);
  for (const q of EDYAT) assert.ok(PITANIE[q.v] && q.e && q.x && !PLOHO.test(q.e + q.x) && existsSync(new URL(kartinka(q.k), PAPKA)), q.n);
});

test('Листы: задания по верным связям, у соединения один ответ, страница без лишних знаков', () => {
  const vse = new Set([...CEPI.flatMap(([, c]) => c.slice(1).map((b, i) => `${ZV[c[i]].k} ${ZV[b].k}`)), ...SVYAZI.map(([, a, b]) => `${ZV[a].k} ${ZV[b].k}`)]);
  for (const [a, b] of SET_STRELKI) assert.ok(vse.has(`${a} ${b}`), `сеть: ${a} → ${b}`);
  for (const [a, b] of PARY) {
    assert.ok(vse.has(`${ZV[a].k} ${ZV[b].k}`), `пара ${ZV[a].n} → ${ZV[b].n}`);
    for (const [, d] of PARY) if (d !== b) assert.ok(!vse.has(`${ZV[a].k} ${ZV[d].k}`), `подходит и ${ZV[a].n} → ${ZV[d].n}`);
  }
  assert.ok(VSTAV.length === 9 && OSHIBKI.length === 10);
  for (const { id, n, alt, t } of NABORY_LISTOV['cepi-pitaniya'].LISTY) for (const r of ['pdf', 'webp']) assert.ok(n && alt && t && est(new URL(r === 'pdf' ? `../../pdf/cepi-pitaniya/${id}.pdf` : `${id}.${r}`, PAPKA)), `${id}.${r}`);
  const html = readFileSync(new URL('index.html', PAPKA), 'utf8');
  for (const [, src] of html.matchAll(/<img[^>]* src="([^"]+)"/g)) assert.ok(existsSync(new URL(src, PAPKA)), src);
  for (const [, n] of html.matchAll(/data-cep="(\d+)"/g)) assert.ok(CEPI[n], n);
  assert.equal([...html.matchAll(/data-cep="/g)].length, CEPI.length);
  assert.doesNotMatch(html.split('<main')[1].split('</main>')[0].replace(/<[^>]+>/g, ' '), PLOHO);
});
