// Страница, которая собирает PDF с нашим шрифтом, должна знать, где лежит fontkit: иначе файл не скачается.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

test('страницам со своими листами подключён fontkit', () => {
  const engine = readdirSync('site/js/engine').filter((f) => f.endsWith('-pdf.js') && /createDocWithFont/.test(readFileSync(`site/js/engine/${f}`, 'utf8')));
  assert.ok(engine.includes('list-pdf.js'));
  const net = [];
  for (const d of readdirSync('site/shablony', { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    let html;
    try { html = readFileSync(`site/shablony/${d.name}/index.html`, 'utf8'); } catch { continue; }
    if (html.includes('"@pdf-lib/fontkit"')) continue;
    for (const [, js] of html.matchAll(/<script[^>]+src="[^"]*\/js\/([a-z0-9-]+\.js)/g)) {
      const t = readFileSync(`site/js/${js}`, 'utf8');
      if (/createDocWithFont/.test(t) || engine.some((f) => t.includes(`engine/${f}'`))) net.push(`${d.name}: ${js}`);
    }
  }
  assert.deepEqual(net, []);
});
