// Развёртки объёмных поделок: шов к шву подходит по длине, клапаны на месте, всё помещается на лист А4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { korobka, klin, sharik, piramida, karandash } from '../scripts/lib/telo.mjs';

const shar = [[15, 0], [33, 17], [33, 39], [15, 56]].map(([r, y]) => [r, y - 28]);
const tela = { баттер: korobka(100, 40, 40, { raskroj: 'stolb' }), кубик: korobka(50, 50, 50), сок: korobka(44, 68, 30, { raskroj: 'ryad' }), клин: klin(58, 84, 18), шар: sharik(6, shar), ёлка: piramida(4, 56, 112), карандаш: karandash(28, 112, 32) };
for (const [name, t] of Object.entries(tela)) {
  test(`развёртка складывается: ${name}`, () => {
    const dlina = {};
    for (const [id, g] of Object.entries(t.G)) {
      g.imena.forEach((a, i) => {
        const j = (i + 1) % g.imena.length;
        const [p, q] = [t.M[id][i], t.M[id][j]];
        (dlina[[a, g.imena[j]].map(String).sort().join('|')] ??= []).push(Math.hypot(p[0] - q[0], p[1] - q[1]));
      });
    }
    for (const [k, l] of Object.entries(dlina)) assert.ok(l.length === 2 && Math.abs(l[0] - l[1]) < 0.01, `ребро ${k}: ${l}`);
    const shvy = Object.keys(dlina).length - (Object.keys(t.G).length - 1);
    assert.equal(t.klapany.length, { шар: 17, карандаш: 5 }[name] ?? shvy, 'клапаны'); // у шара и карандаша не на каждый шов есть место, там хватает скотча
    const [a, b] = [t.ramka.w, t.ramka.h].sort((x, y) => x - y);
    assert.ok(a <= 190 && b <= 277, `${Math.round(a)} × ${Math.round(b)} мм не помещается на А4`);
  });
}
