// Одинаковые шапка и подвал на всех страницах сайта (с правильными относительными путями
// и подсветкой текущего раздела), счётчик Метрики с плашкой о cookie, канонический адрес страницы,
// карта сайта sitemap.xml и robots.txt. Запуск: node scripts/sync-layout.js

import { existsSync, readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');
const SKIP = new Set(['vendor', 'fonts', 'primer', 'css', 'js', 'og']);

// Адрес сайта: книжкой.рф латиницей (punycode) — так его понимают поисковики и карта сайта.
const SITE_URL ='https://xn--f1adebcpk.xn--p1ai/';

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
// Логотип: чёрная раскрытая книжка с маджентовым корешком (стиль «Типографский», 13.12.2026).
const LOGO =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14C24 9 13 9 6 11v40c7-2 18-2 26 3 8-5 19-5 26-3V11c-7-2-18-2-26 3z" fill="#121212"/><path d="M32 14v40" stroke="#e5007d" stroke-width="4"/></svg>';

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
    `    <span><a href="${prefix}voprosy/">Вопросы</a> · <a href="${prefix}stati/">Статьи</a> · <a href="${prefix}shablony/">Шаблоны</a> · <a href="${prefix}shablony/raskraski/">Раскраски</a> · <a href="${prefix}shablony/detskiy-sad/">Детский сад</a> · <a href="${prefix}kartinka-na-neskolko-listov-a4/">Плакат из листов А4</a> · <a href="${prefix}foto-v-pdf/">Фото в PDF</a> · <a href="${prefix}kalendar-2027/">Календарь 2027</a> · <a href="${prefix}konfidencialnost/">Конфиденциальность</a>` +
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

// Канонический адрес, счётчик (stats.js) и установка как приложение (pwa.js) — сразу перед </head>, одним блоком.
// Плюс превью ссылки для ВК и Telegram (Open Graph): заголовок, описание и своя картинка страницы (make-og.mjs), а нет её — og.png.
const plain = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const h1Of = (html) => plain((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');

/** Хлебные крошки для поисковиков: главная › раздел › страница (названия — из H1). */
function crumbs(html, rel) {
  const dirs = rel.slice(0, -1);
  if (!dirs.length) return '';
  const items = [{ name: 'Книжкой', item: SITE_URL }];
  dirs.forEach((_, i) => {
    const last = i === dirs.length - 1;
    const path = dirs.slice(0, i + 1);
    items.push({ name: last ? h1Of(html) : h1Of(readFileSync(join(SITE, ...path, 'index.html'), 'utf8')), item: SITE_URL + path.map((p) => `${p}/`).join('') });
  });
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, ...x })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>\n`;
}

function headExtras(html, prefix, url, rel) {
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Книжкой';
  const desc = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1] || '';
  const ogTitle = title.replace(/\s*\|\s*Книжкой$/, '').replace(/"/g, '&quot;');
  const og = `og/${rel.slice(0, -1).join('-')}.jpg`;
  const block =
    `<!-- head-extras -->\n<link rel="canonical" href="${url}">\n` +
    `<meta property="og:type" content="website">\n<meta property="og:site_name" content="Книжкой">\n` +
    `<meta property="og:locale" content="ru_RU">\n<meta property="og:url" content="${url}">\n` +
    `<meta property="og:title" content="${ogTitle}">\n<meta property="og:description" content="${desc}">\n` +
    `<meta property="og:image" content="${SITE_URL}${existsSync(join(SITE, og)) ? og : 'og.png'}">\n<meta property="og:image:width" content="1200">\n` +
    `<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n` +
    // Установка как приложение: значок на экране телефона, работа без интернета (pwa.js, sw.js).
    `<link rel="manifest" href="${prefix}manifest.webmanifest">\n<meta name="theme-color" content="#121212">\n` +
    // Шрифты заголовков и текста (кириллица) — заранее, чтобы буквы не «прыгали» при загрузке.
    `<link rel="preload" href="${prefix}fonts/web/unbounded-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n` +
    `<link rel="preload" href="${prefix}fonts/web/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>\n` +
    `<link rel="apple-touch-icon" href="${prefix}icons/apple-touch-icon.png">\n` +
    crumbs(html, rel) +
    `<script type="module" src="${prefix}js/stats.js"></script>\n<script type="module" src="${prefix}js/pwa.js"></script>\n<!-- /head-extras -->\n`;
  const clean = html.replace(/<!-- head-extras -->[\s\S]*?<!-- \/head-extras -->\n/, '');
  return clean.replace('</head>', `${block}</head>`);
}

// Дата в карте сайта — когда менялось содержание (заголовок, описание, текст), а не шапка или подвал.
const git = (...args) => {
  try {
    return execFileSync(process.env.GIT || 'git', args, { cwd: SITE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
};
const oldMap = readFileSync(join(SITE, 'sitemap.xml'), 'utf8');
const content = (html) => [/<title>[^<]*/, /name="description" content="[^"]*/, /<main[\s\S]*<\/main>/].map((re) => (html.match(re) || [''])[0]).join('\n').replace(/\r/g, '');
function changedOn(html, rel, url) {
  const path = rel.join('/');
  const today = new Date().toLocaleDateString('sv'); // ГГГГ-ММ-ДД
  if (content(git('show', `HEAD:./${path}`)) !== content(html)) return today;
  return (oldMap.match(new RegExp(`<loc>${url}</loc><lastmod>([\\d-]+)`)) || [])[1] || git('log', '-1', '--format=%cs', '--', path).trim() || today;
}

const urls = [];
let changed = 0;
for (const file of pages(SITE).sort()) {
  const rel = relative(SITE, file).split(sep); // ['stati', 'spusk-polos', 'index.html']
  const depth = rel.length - 1;
  const prefix = '../'.repeat(depth);
  const section = depth > 0 ? rel[0] : '';
  const url = SITE_URL + rel.slice(0, -1).map((p) => `${p}/`).join('');
  const html = readFileSync(file, 'utf8');
  if (!html.includes('<meta name="robots" content="noindex">')) urls.push([url, changedOn(html, rel, url)]); // открытая валентинка в поиске не нужна
  const next = headExtras(html, prefix, url, rel)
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

// Карта сайта и robots.txt — для Яндекса и Google.
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(([u, date]) => `  <url><loc>${u}</loc><lastmod>${date}</lastmod></url>`).join('\n') +
  '\n</urlset>\n';
writeFileSync(join(SITE, 'sitemap.xml'), sitemap, 'utf8');
// PDF закрыты: робот тратит на них обход, а нужен он новым страницам.
writeFileSync(join(SITE, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /pdf/\n\nSitemap: ${SITE_URL}sitemap.xml\n`, 'utf8');
console.log(`Карта сайта: ${urls.length} страниц`);
