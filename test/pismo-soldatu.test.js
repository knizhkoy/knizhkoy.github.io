// Письмо солдату: тексты помещаются на любой лист, на странице те же слова; у треугольника рисунок и адрес встают ровно.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FONY_SOLDATU, K_TEKSTU, razlozhit, sostavit, TEKSTY_SOLDATU } from '../site/js/engine/pismo.js';
import { KRAY, NA_LISTE, treugolnik } from '../scripts/lib/pismo-treugolnik.mjs';
import { TREUG, chisto, fon, blank, treugOborot, vpishi } from '../scripts/lib/pisma-soldatu.mjs';
import { kray, naList, ploshchad } from '../scripts/lib/skladki.mjs';

const html = readFileSync(new URL('../site/shablony/pismo-soldatu/index.html', import.meta.url), 'utf8');
const POLYA = { imya: 'Александра', lyublyu: 'строить гаражи для машинок и собирать пазлы', novost: 'мы ставили спектакль, посреди него упала декорация, но зал всё равно хлопал' };

test('письма: поля подставляются и пропускаются, ни «сделал», ни «сделала», всё влезает на любой лист', () => {
  for (const [k, [, obrashchenie, tekst]] of Object.entries(TEKSTY_SOLDATU)) {
    if (K_TEKSTU[k]) assert.ok(FONY_SOLDATU[K_TEKSTU[k][0]], k);
    for (const p of [POLYA, { imya: 'Аня' }]) {
      const t = sostavit(tekst, p);
      assert.doesNotMatch(t, /[{}…]|undefined| {2}|\n{3}/, k);
      assert.doesNotMatch(t, /(^|\s)я (не )?[а-яё]+л(а|и)?[ ,.]/i, `${k}: пол ребёнка неизвестен`);
      for (const [id, { pole }] of Object.entries(FONY_SOLDATU)) {
        const q = razlozhit({ obrashchenie, tekst: t, podpis: p.imya, data: '20 февраля 2027 года' }, pole);
        const niz = Math.max(0, ...q.map((s) => s.y));
        assert.ok(niz <= pole.y + pole.h + 0.5 && q.every((s) => s.size > 3.4 && s.x > 10 && s.x + s.w < 200), `${k} на «${id}»: низ ${niz}, поле до ${pole.y + pole.h}`);
      }
    }
  }
  for (const [, k] of html.matchAll(/data-tekst="([^"]+)"/g)) assert.ok(TEKSTY_SOLDATU[k], k);
  assert.equal(html.match(/data-tekst="/g).length, Object.keys(TEKSTY_SOLDATU).length - 1, 'пример есть для каждого текста, кроме пустого');
});

test('бланки рисуются цветными и раскрасками', () => {
  for (const id of Object.keys(FONY_SOLDATU)) for (const m of ['cvet', 'chb']) for (const f of [fon, chisto, blank, vpishi]) assert.doesNotMatch(f(id, m), /NaN|undefined|Infinity/, `${id} ${m}`);
  for (const id of [...Object.keys(TREUG), null]) assert.doesNotMatch(treugOborot(id, 'cvet'), /NaN|undefined|Infinity/);
});

test('треугольник: лист цел, рисунок и адрес после складывания стоят прямо и снаружи', () => {
  const { shagi } = treugolnik();
  for (const s of shagi) assert.ok(Math.abs(s.st.reduce((n, q) => n + ploshchad(q.p), 0) - 210 * 297) < 0.1, s.tekst);
  const { st } = shagi.at(-1); const [x1, y1, x2, y2] = kray(st);
  assert.ok(Math.abs(x2 - x1 - 210) < 0.1 && Math.abs(y2 - y1 - 105) < 0.1);
  assert.equal(KRAY, 'M0 105L105 0L210 105Z');
  const vnutri = (p, x, y) => { let z = 0; for (let i = 0; i < p.length; i++) { const [[ax, ay], [bx, by]] = [p[i], p[(i + 1) % p.length]]; const v = (bx - ax) * (y - ay) - (by - ay) * (x - ax); if (Math.abs(v) < 1e-6) return false; if (z && Math.sign(v) !== z) return false; z = Math.sign(v); } return true; };
  const matrica = (s) => { const n = s.match(/-?[\d.]+/g).map(Number); const [a, b, c, d, e, f] = n.length === 2 ? [1, 0, 0, 1, ...n] : n; return (u, v) => [a * u + c * v + e, b * u + d * v + f]; };
  // точка (u, v) готового треугольника → точка на обороте листа
  for (const [storona, sloi, otkuda] of [['gladkaya', [...st].reverse(), (u, v) => [x1 + u, y1 + v]], ['karman', st, (u, v) => [x2 - u, y1 + v]]]) for (const [u, v] of [[105, 20], [60, 80], [150, 90], [101, 60], [31, 98], [181, 97]]) {
    const sloy = sloi.find((q) => vnutri(q.p, ...otkuda(u, v)));
    const [x, y] = naList(sloy).v(otkuda(u, v)); const [nx, ny] = matrica(NA_LISTE[storona])(u, v);
    assert.ok(Math.hypot(210 - x - nx, y - ny) < 0.1, `${storona} ${u},${v}: на листе ${210 - x},${y}, печатается в ${nx},${ny}`);
  }
});
