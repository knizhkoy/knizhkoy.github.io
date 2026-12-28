// IndexNow: сообщить Яндексу о новых и изменённых страницах, чтобы робот пришёл быстрее.
// Яндекс сам передаёт адреса другим поисковикам протокола (Bing и др.); Google IndexNow не поддерживает.
// Ключ — файл site/<KEY>.txt: по устройству протокола он открыт всем, это не секрет.
//
// Запуск:
//   node scripts/indexnow.mjs --all             — все страницы из карты сайта
//   node scripts/indexnow.mjs <было> <стало>    — только страницы, изменённые между коммитами
//                                                (так зовёт выкладка, после публикации сайта)
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const KEY = '89010726712481357a188590f4c0bc70';
export const HOST = 'xn--f1adebcpk.xn--p1ai';
const SITE_URL = `https://${HOST}/`;
const ENDPOINT = 'https://yandex.com/indexnow';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Адреса страниц из карты сайта. */
export function sitemapUrls(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

/** Изменённые файлы site/… → адреса страниц из карты сайта, без повторов. Стили, скрипты, картинки не шлём. */
export function urlsFromFiles(files, known) {
  const allowed = new Set(known);
  const out = [];
  for (const f of files) {
    const m = /^site\/(?:(.+)\/)?index\.html$/.exec(f.replace(/\\/g, '/'));
    if (!m) continue;
    const url = SITE_URL + (m[1] ? `${m[1]}/` : '');
    if (allowed.has(url) && !out.includes(url)) out.push(url);
  }
  return out;
}

/** Тело запроса по протоколу IndexNow. */
export function payload(urlList) {
  return { host: HOST, key: KEY, keyLocation: `${SITE_URL}${KEY}.txt`, urlList };
}

function changedFiles(from, to) {
  const out = execFileSync('git', ['diff', '--no-renames', '--name-only', from, to, '--', 'site'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\n').filter(Boolean);
}

async function main([from, to]) {
  const known = sitemapUrls(readFileSync(join(ROOT, 'site', 'sitemap.xml'), 'utf8'));
  let urls = known;
  if (from && from !== '--all' && !/^0+$/.test(from)) {
    try {
      urls = urlsFromFiles(changedFiles(from, to || 'HEAD'), known);
    } catch {
      console.log('Не удалось сравнить коммиты — отправляю все страницы.');
    }
  }
  if (!urls.length) {
    console.log('IndexNow: страницы не менялись — отправлять нечего.');
    return;
  }
  console.log(`IndexNow: отправляю ${urls.length} стр.\n${urls.join('\n')}`);
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload(urls)),
  });
  const text = (await res.text().catch(() => '')).trim();
  // 200 — принято; 202 — принято, ключ ещё проверяется. Остальное — ошибка (403 — ключ не найден на сайте).
  console.log(`Ответ: ${res.status} ${res.statusText}${text ? ` — ${text.slice(0, 300)}` : ''}`);
  if (res.status !== 200 && res.status !== 202) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
