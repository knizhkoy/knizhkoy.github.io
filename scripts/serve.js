// Простой локальный сервер для проверки сайта и файлов на этом компьютере.
// Запуск: node scripts/serve.js [порт] [папка]   → http://127.0.0.1:8765/
//   node scripts/serve.js 8765 site   — сайт как будет в интернете (папка site — корень)
// Наружу не виден (только 127.0.0.1).

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..', process.argv[3] || '.')).replace(/[\\/]$/, '');
const PORT = Number(process.argv[2]) || 8765;
// /pdf/ — второй репозиторий (knizhkoy/pdf): берём из соседней папки, а если её нет (проверки на GitHub) — с живого сайта
const PDF = normalize(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'knizhkoy-pdf'));
const ZHIVOY = 'https://xn--f1adebcpk.xn--p1ai';
async function otdelno(adres) {
  const path = normalize(join(PDF, decodeURIComponent(adres.slice('/pdf/'.length))));
  if (!path.startsWith(PDF + sep)) throw new Error('мимо папки');
  try {
    return await readFile(path);
  } catch {
    const r = await fetch(ZHIVOY + adres);
    if (!r.ok) throw new Error(adres);
    return Buffer.from(await r.arrayBuffer());
  }
}
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.startsWith('/pdf/')) {
      const list = await otdelno(url.pathname);
      res.writeHead(200, { 'Content-Type': TYPES[extname(url.pathname).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(list);
      return;
    }
    let path = normalize(join(ROOT, decodeURIComponent(url.pathname)));
    if (!path.startsWith(ROOT + sep) && path !== ROOT) {
      res.writeHead(403).end('Запрещено');
      return;
    }
    if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
    const body = await readFile(path);
    res.writeHead(200, { 'Content-Type': TYPES[extname(path).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Не найдено');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Книжкой: http://127.0.0.1:${PORT}/`));
