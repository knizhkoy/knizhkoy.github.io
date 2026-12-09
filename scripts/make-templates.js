// Готовые шаблоны книжки-малышки для скачивания — в site/shablony/.
// Шрифт — свободный PT Sans. Запуск: node scripts/make-templates.js

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planMiniBook8 } from '../site/js/engine/layouts.js';
import { composeMiniBook8 } from '../site/js/engine/compose.js';
import { THEMES, makeMiniBookTemplate } from '../site/js/engine/templates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'site', 'shablony');
mkdirSync(OUT, { recursive: true });
const fontBytes = readFileSync(join(ROOT, 'site', 'fonts', 'PTSans-Regular.ttf'));
const boldBytes = readFileSync(join(ROOT, 'site', 'fonts', 'PTSans-Bold.ttf'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cards = [];
for (const [key, t] of Object.entries(THEMES)) {
  const src = await makeMiniBookTemplate({ fontBytes, boldBytes, theme: key });
  const { bytes } = await composeMiniBook8(src, planMiniBook8(8), { guides: true });
  writeFileSync(join(OUT, t.file), bytes);
  console.log(`  site/shablony/${t.file} — ${t.name} (${Math.round(bytes.length / 1024)} КБ)`);
  const pages = t.pages.length
    ? `<p class="pages">Страницы: ${t.pages.map(esc).join(' · ')}</p>`
    : '<p class="pages">Рамки для рисунков и строчки — тема любая.</p>';
  cards.push(
    `  <div class="tpl" id="${key}">\n` +
      `    <h2>${esc(t.name)}</h2>\n` +
      `    <p class="who">${esc(t.where)}</p>\n` +
      `    ${pages}\n` +
      `    <p><a class="btn primary" href="${t.file}" download>Скачать PDF</a></p>\n` +
      `  </div>`,
  );
}

// Карточки шаблонов на странице site/shablony/index.html — из того же списка тем.
const pagePath = join(OUT, 'index.html');
const html = readFileSync(pagePath, 'utf8');
const start = '<!-- templates:start -->';
const end = '<!-- templates:end -->';
const a = html.indexOf(start);
const b = html.indexOf(end);
if (a < 0 || b < a) throw new Error('В shablony/index.html нет меток templates:start / templates:end');
writeFileSync(pagePath, html.slice(0, a + start.length) + '\n  <div class="tpls">\n' + cards.join('\n') + '\n  </div>\n  ' + html.slice(b), 'utf8');
console.log('  site/shablony/index.html — карточки обновлены');
