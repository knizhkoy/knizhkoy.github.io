// Проверка сайта: все внутренние ссылки, картинки, скрипты и якоря ведут на существующие файлы.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { THEMES } from '../site/js/engine/templates.js';
import { est } from '../scripts/lib/pdf-otdelno.mjs';

const SITE = join(import.meta.dirname, '..', 'site');

/** Скрипты самой страницы: в них могут рисоваться блоки с якорем (калькулятор, тренажёр). */
const skripty = (html) => [...html.matchAll(/js\/([a-z0-9-]+-stranica\.js)/g)].map((m) => readFileSync(join(SITE, 'js', m[1]), 'utf8')).join('\n');

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function toFile(urlPath) {
  let p = decodeURIComponent(urlPath);
  if (p.endsWith('/')) p += 'index.html';
  return join(SITE, ...p.split('/').filter(Boolean));
}

test('все внутренние ссылки и якоря на сайте рабочие', () => {
  const problems = [];
  for (const file of htmlFiles(SITE)) {
    const rel = relative(SITE, file).split(sep).join('/');
    const html = readFileSync(file, 'utf8');
    const base = new URL(rel, 'http://site/');
    const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
    refs.push(...[...html.matchAll(/"(\.\.\/vendor\/[^"]+)"/g)].map((m) => m[1])); // карта импорта
    for (const ref of refs) {
      if (/^(https?:|mailto:|tel:|data:|blob:|javascript:)/.test(ref)) continue;
      const url = new URL(ref, base);
      const target = toFile(url.pathname);
      if (!est(pathToFileURL(target))) {
        problems.push(`${rel}: нет файла для «${ref}»`);
        continue;
      }
      if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        const kuda = readFileSync(target, 'utf8');
        const yakor = `id="${id}"`;
        if (!kuda.includes(yakor) && !skripty(kuda).includes(yakor)) problems.push(`${rel}: нет якоря «${ref}»`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

test('на месте примеры, шрифты и все шаблоны', () => {
  for (const f of ['primer-knizhka.pdf', 'primer-broshyura.pdf', 'primer-kniga.pdf']) {
    assert.ok(existsSync(join(SITE, 'primer', f)), f);
  }
  for (const f of ['PTSans-Regular.ttf', 'PTSans-Bold.ttf', 'OFL.txt']) assert.ok(existsSync(join(SITE, 'fonts', f)), f);
  for (const t of Object.values(THEMES)) assert.ok(existsSync(join(SITE, 'shablony', t.file)), t.file);
});

// Служебные файлы подтверждения прав (Яндекс Вебмастер) — не страницы сайта.
// 404.html — без адреса и не для поиска.
const pageFiles = () => htmlFiles(SITE).filter((f) => !/[\\/](yandex_[0-9a-f]+|404)\.html$/.test(f));

test('у каждой страницы есть счётчик (stats.js), канонический адрес и место в карте сайта', () => {
  const sitemap = readFileSync(join(SITE, 'sitemap.xml'), 'utf8');
  assert.match(readFileSync(join(SITE, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/xn--f1adebcpk\.xn--p1ai\/sitemap\.xml/);
  for (const file of pageFiles()) {
    const rel = relative(SITE, file).split(sep).join('/');
    const html = readFileSync(file, 'utf8');
    const url = 'https://xn--f1adebcpk.xn--p1ai/' + rel.replace(/index\.html$/, '');
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${rel}: canonical`);
    assert.match(html, /<script type="module" src="(\.\.\/)*js\/stats\.js"><\/script>/, `${rel}: stats.js`);
    assert.equal(sitemap.includes(`<loc>${url}</loc>`), !html.includes('<meta name="robots" content="noindex">'), `${rel}: в карте сайта — всё, кроме закрытого от поиска`);
    assert.ok(!/mc\.yandex\.ru/.test(html), `${rel}: Метрика только через stats.js`);
    assert.match(html, /<link rel="manifest" href="(\.\.\/)*manifest\.webmanifest">/, `${rel}: manifest`);
    assert.match(html, /<script type="module" src="(\.\.\/)*js\/pwa\.js"><\/script>/, `${rel}: pwa.js`);
  }
  assert.ok(existsSync(join(SITE, 'yandex_09fa21eafb804712.html')), 'файл подтверждения Вебмастера');
});

/** Ширина и высота JPEG — из его заголовка. */
function jpegSize(b) {
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] === 0xc0 || b[i + 1] === 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  return [];
}

test('у каждой страницы своя картинка для ссылки, 1200 × 630', () => {
  for (const file of pageFiles()) {
    const rel = relative(SITE, file).split(sep).join('/');
    const [, src] = readFileSync(file, 'utf8').match(/<meta property="og:image" content="https:\/\/xn--f1adebcpk\.xn--p1ai\/([^"]+)">/) || [];
    const want = rel === 'index.html' ? 'og.png' : `og/${rel.replace('/index.html', '').replaceAll('/', '-')}.jpg`;
    assert.equal(src, want, `${rel}: нарисуйте картинку (node scripts/make-og.mjs), потом node scripts/sync-layout.js`);
    if (want !== 'og.png') assert.deepEqual(jpegSize(readFileSync(join(SITE, want))), [1200, 630], want);
  }
});

test('сайт можно установить как приложение: manifest, значки, sw.js', () => {
  const manifest = JSON.parse(readFileSync(join(SITE, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.short_name, 'Книжкой');
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert.ok(existsSync(join(SITE, icon.src)), icon.src);
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'), 'маскируемый значок');
  assert.ok(existsSync(join(SITE, 'icons', 'apple-touch-icon.png')), 'значок для iPhone');
  assert.ok(existsSync(join(SITE, 'sw.js')), 'sw.js в корне сайта');
});

test('у каждой страницы есть заголовок, описание, шапка и подвал', () => {
  for (const file of pageFiles()) {
    const rel = relative(SITE, file);
    const html = readFileSync(file, 'utf8');
    assert.match(html, /<title>[^<]{10,}<\/title>/, `${rel}: title`);
    assert.match(html, /<meta name="description" content="[^"]{30,}">/, `${rel}: description`);
    assert.match(html, /<html lang="ru">/, `${rel}: lang`);
    assert.match(html, /<nav class="nav" aria-label="Разделы">\s*<a /, `${rel}: меню`);
    assert.match(html, /<footer class="foot">\s*<div class="wrap">/, `${rel}: подвал`);
  }
});
