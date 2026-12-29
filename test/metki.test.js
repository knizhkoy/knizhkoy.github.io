import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const S = new URL('../site/', import.meta.url); const JS = ['js/', 'js/engine/'].flatMap((d) => readdirSync(new URL(d, S)).filter((q) => q.endsWith('.js')).map((q) => readFileSync(new URL(d + q, S), 'utf8'))).join(''); const STR = ['index.html', 'shablony/index.html', ...readdirSync(new URL('shablony/', S), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `shablony/${d.name}/index.html`)].filter((p) => existsSync(new URL(p, S)));
test('метки на странице не повторяются, ссылки на свои метки ведут на место', () => {
  for (const p of STR) {
    const t = readFileSync(new URL(p, S), 'utf8').replace(/<script[\s\S]*?<\/script>/g, ''); const M = [...t.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/g)].map((m) => m[1]); const V = new Set(M);
    assert.deepEqual(M.filter((q, i) => M.indexOf(q) !== i), [], p); for (const [, q] of t.matchAll(/href="#([^"]+)"/g)) assert.ok(V.has(q) || JS.includes(`id="${q}"`) || JS.includes(`id='${q}'`), `${p}: нет метки #${q}`);
  }
});
