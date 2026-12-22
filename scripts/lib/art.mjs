// Рисунки раскрасок без пустых полей: рамку по чернилам меряет браузер.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PIC } from './risunki.mjs';

const read = (name) => { const svg = readFileSync(new URL(`../risunki/raskraski/${name}.svg`, import.meta.url), 'utf8'); return [svg.match(/viewBox="([^"]+)"/)[1], svg.replace(/<svg[^>]*>|<\/svg>/g, '')]; };

/** names — рисунки из scripts/risunki/raskraski, «c:имя» — значок из risunki.mjs или сам рисунок из own. Даёт art(имя, x, y, ширина, высота). */
export async function loadArt(names, own = {}) {
  const src = Object.fromEntries([...new Set(names)].map((n) => [n, n.startsWith('c:') ? ['0 0 200 200', `<g class="pic line">${own[n.slice(2)] ?? PIC[n.slice(2)]}</g>`] : read(n)]));
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage();
  const box = await page.evaluate((list) => Object.fromEntries(Object.entries(list).map(([k, [view, inner]]) => {
    document.body.innerHTML = `<svg viewBox="${view}" width="800" height="800"><g id="g">${inner}</g></svg>`;
    const b = document.getElementById('g').getBBox();
    const [vx, vy, vw, vh] = view.split(' ').map(Number);
    const pad = k.startsWith('c:') ? 5 : vw * 0.005;
    const x = Math.max(b.x - pad, vx - pad);
    const y = Math.max(b.y - pad, vy - pad);
    return [k, [x, y, Math.min(b.x + b.width + pad, vx + vw + pad) - x, Math.min(b.y + b.height + pad, vy + vh + pad) - y].map((v) => v.toFixed(1)).join(' ')];
  })), src);
  await browser.close();
  return (name, x, y, w, h) => `<svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${box[name]}">${src[name][1]}</svg>`;
}
