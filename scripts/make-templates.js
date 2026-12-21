// Готовые шаблоны книжки-малышки для скачивания — в site/shablony/.
// Шрифт — свободный PT Sans. Запуск: node scripts/make-templates.js

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planMiniBook8 } from '../site/js/engine/layouts.js';
import { composeMiniBook8 } from '../site/js/engine/compose.js';
import { THEMES, GROUPS, makeMiniBookTemplate } from '../site/js/engine/templates.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'site', 'shablony');
mkdirSync(OUT, { recursive: true });
const fontBytes = readFileSync(join(ROOT, 'site', 'fonts', 'PTSans-Regular.ttf'));
const boldBytes = readFileSync(join(ROOT, 'site', 'fonts', 'PTSans-Bold.ttf'));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cards = Object.fromEntries(Object.keys(GROUPS).map((g) => [g, []]));
for (const [key, t] of Object.entries(THEMES)) {
  const src = await makeMiniBookTemplate({ fontBytes, boldBytes, theme: key });
  const { bytes } = await composeMiniBook8(src, planMiniBook8(8), { guides: true });
  writeFileSync(join(OUT, t.file), bytes);
  console.log(`  site/shablony/${t.file} — ${t.name} (${Math.round(bytes.length / 1024)} КБ)`);
  const pages = t.pages.length
    ? `<p class="pages">Страницы: ${t.pages.map(esc).join(' · ')}</p>`
    : '<p class="pages">Рамки для рисунков и строчки — тема любая.</p>';
  cards[t.group].push(
    `  <div class="tpl" id="${key}">\n` +
      `    <a href="../${t.file}" download tabindex="-1" aria-hidden="true"><img src="../${t.file.replace('.pdf', '.webp')}" width="640" height="453" alt="Шаблон книжки-малышки «${t.name}» на листе А4" loading="lazy"></a>\n` +
      `    <h3>${esc(t.name)}</h3>\n` +
      `    <p class="who">${esc(t.where)}</p>\n` +
      `    ${pages}\n` +
      `    <p><a class="btn primary" href="../${t.file}" download>Скачать PDF</a></p>\n` +
      (t.page ? `    <p><a href="../${t.page}">Что писать на страницах, пример →</a></p>\n` : '') +
      `  </div>`,
  );
}

// Карточки шаблонов на странице site/shablony/knizhki-malyshki/ — из того же списка тем.
const pagePath = join(OUT, 'knizhki-malyshki', 'index.html');
const html = readFileSync(pagePath, 'utf8');
const start = '<!-- templates:start -->';
const end = '<!-- templates:end -->';
const a = html.indexOf(start);
const b = html.indexOf(end);
if (a < 0 || b < a) throw new Error('В shablony/knizhki-malyshki/index.html нет меток templates:start / templates:end');
writeFileSync(pagePath, html.slice(0, a + start.length) + '\n' + Object.entries(GROUPS).map(([g, name]) => `  <h2>${name}</h2>\n  <div class="tpls">\n${cards[g].join('\n')}\n  </div>\n`).join('') + '  ' + html.slice(b), 'utf8');
console.log('  site/shablony/knizhki-malyshki/ — карточки обновлены');
