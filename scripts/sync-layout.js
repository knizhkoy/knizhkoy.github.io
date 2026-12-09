// Одинаковые шапка и подвал на всех страницах сайта (с правильными относительными путями
// и подсветкой текущего раздела). Запуск: node scripts/sync-layout.js

import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const SKIP = new Set(['vendor', 'fonts', 'primer', 'css', 'js']);

// Связь — бот проекта в Telegram (решение владельца 10.12.2026). Имя без @, например 'knizhkoy_bot'.
// Пока пусто — ссылок нет, вместо них «появится к запуску сайта». Вписать имя и запустить скрипт.
// Бот создан 10.12.2026 на запасном аккаунте владельца (для ботов). KNIZHKOY_TG — только для проверки.
const TELEGRAM = (process.env.KNIZHKOY_TG ?? 'knizhkoy_bot').replace(/^@/, '');
const TG_URL = TELEGRAM ? `https://t.me/${TELEGRAM}` : '';

const CONTACT = TELEGRAM
  ? `Напишите нам в Telegram: <a href="${TG_URL}" rel="noopener">@${TELEGRAM}</a> — ответим.`
  : 'Напишите нам в Telegram — ссылка появится к запуску сайта.';
const CONTACT_PRIVACY = TELEGRAM
  ? '<h2>Если вы пишете нам</h2>\n  <p>Сообщение в Telegram мы видим вместе с вашим именем в Telegram и используем только для ответа. Присылать свои файлы для раскладки не нужно — сайт работает без этого.</p>\n  '
  : '';

const NAV = [
  ['knizhka-iz-lista', 'Книжка из листа'],
  ['broshyura', 'Брошюра'],
  ['kniga-iz-tetradey', 'Книга из тетрадей'],
  ['shablony', 'Шаблоны'],
  ['stati', 'Статьи'],
  ['kak-sobrat', 'Как собрать'],
];
const LOGO =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14C24 9 13 9 6 11v40c7-2 18-2 26 3 8-5 19-5 26-3V11c-7-2-18-2-26 3z" fill="#e8553e"/><path d="M32 14v40" stroke="#fff" stroke-width="3"/></svg>';

function header(prefix, section) {
  const links = NAV.map(
    ([slug, name]) => `      <a href="${prefix}${slug}/"${slug === section ? ' aria-current="page"' : ''}>${name}</a>`,
  ).join('\n');
  return (
    '<header class="top">\n  <div class="wrap">\n' +
    `    <a class="logo" href="${prefix || './'}" aria-label="Книжкой — на главную">\n      ${LOGO}\n      Книжкой\n    </a>\n` +
    `    <nav class="nav" aria-label="Разделы">\n${links}\n    </nav>\n  </div>\n</header>`
  );
}

function footer(prefix) {
  return (
    '<footer class="foot">\n  <div class="wrap">\n' +
    '    <span>«Книжкой» — бесплатно. Ваши файлы не покидают ваш компьютер.</span>\n' +
    `    <span><a href="${prefix}voprosy/">Вопросы</a> · <a href="${prefix}stati/">Статьи</a> · <a href="${prefix}shablony/">Шаблоны</a> · <a href="${prefix}konfidencialnost/">Конфиденциальность</a>` +
    (TG_URL ? ` · <a href="${TG_URL}" rel="noopener">Написать в Telegram</a>` : '') +
    '</span>\n' +
    '  </div>\n</footer>'
  );
}

function pages(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (!SKIP.has(name)) out.push(...pages(p));
    } else if (name === 'index.html') out.push(p);
  }
  return out;
}

let changed = 0;
for (const file of pages(SITE)) {
  const rel = relative(SITE, file).split(sep); // ['stati', 'spusk-polos', 'index.html']
  const depth = rel.length - 1;
  const prefix = '../'.repeat(depth);
  const section = depth > 0 ? rel[0] : '';
  const html = readFileSync(file, 'utf8');
  const next = html
    .replace(/<header class="top">[\s\S]*?<\/header>/, header(prefix, section))
    .replace(/<footer class="foot">[\s\S]*?<\/footer>/, footer(prefix))
    .replace(/<!-- contact -->[\s\S]*?<!-- \/contact -->/, `<!-- contact -->${CONTACT}<!-- /contact -->`)
    .replace(/<!-- contact-privacy -->[\s\S]*?<!-- \/contact-privacy -->/, `<!-- contact-privacy -->${CONTACT_PRIVACY}<!-- /contact-privacy -->`);
  if (!/<header class="top">/.test(html) || !/<footer class="foot">/.test(html)) {
    throw new Error(`Нет шапки или подвала: ${relative(SITE, file)}`);
  }
  if (next !== html) {
    writeFileSync(file, next, 'utf8');
    changed++;
  }
  console.log(`  ${rel.join('/')}${next !== html ? ' — обновлено' : ''}`);
}
console.log(`Готово, обновлено страниц: ${changed}`);
