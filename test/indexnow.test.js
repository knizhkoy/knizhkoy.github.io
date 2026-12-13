// IndexNow: ключ на сайте совпадает со скриптом, в Яндекс уходят только страницы из карты сайта.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KEY, HOST, sitemapUrls, urlsFromFiles, payload } from '../scripts/indexnow.mjs';

const SITE = join(dirname(fileURLToPath(import.meta.url)), '..', 'site');

test('IndexNow: файл ключа лежит в корне сайта и совпадает с ключом скрипта', () => {
  assert.match(KEY, /^[0-9a-f]{32}$/);
  const file = join(SITE, `${KEY}.txt`);
  assert.ok(existsSync(file), 'файл ключа в site/');
  assert.equal(readFileSync(file, 'utf8').trim(), KEY);
});

test('IndexNow: из изменённых файлов — только страницы из карты сайта, без повторов', () => {
  const known = sitemapUrls(readFileSync(join(SITE, 'sitemap.xml'), 'utf8'));
  assert.ok(known.length >= 15, 'в карте сайта все страницы');
  const urls = urlsFromFiles(
    [
      'site/index.html',
      'site/stati/spusk-polos/index.html',
      'site/css/style.css',
      'site/js/app.js',
      'site/yandex_09fa21eafb804712.html',
      'site/broshyura/index.html',
      'site/index.html',
      'site/net-takoy/index.html',
    ],
    known,
  );
  assert.deepEqual(urls, [`https://${HOST}/`, `https://${HOST}/stati/spusk-polos/`, `https://${HOST}/broshyura/`]);
  const body = payload(urls);
  assert.equal(body.host, HOST);
  assert.equal(body.keyLocation, `https://${HOST}/${KEY}.txt`);
  assert.deepEqual(body.urlList, urls);
});
