// Запись листов А4 через Edge: много PDF и картинок 320 × 320 в несколько вкладок сразу, плюс карточки на страницах.
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { legche } from './legche.mjs';
import { CSS } from './listy.mjs';

const total = { listov: 0, kb: 0 };

export async function writePdf(page, file, title, sheets) {
  const [, w, h] = sheets[0].match(/width="([\d.]+)mm" height="([\d.]+)mm"/); // весь набор стоя или весь лёжа
  await page.setContent(`<style>${CSS}@page{size:${w}mm ${h}mm;margin:0}</style>${sheets.join('')}`);
  await page.evaluate(() => document.fonts.ready);
  const doc = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
  while (doc.getPageCount() > sheets.length) doc.removePage(doc.getPageCount() - 1); // последний разрыв страницы даёт пустой лист
  if (doc.getPageCount() !== sheets.length) throw new Error(`${file}: страниц ${doc.getPageCount()}, а листов ${sheets.length}`);
  doc.setTitle(title);
  const bytes = await legche(await doc.save());
  writeFileSync(file, bytes);
  total.listov += sheets.length;
  total.kb += bytes.length / 1024;
}

/** Снимок страницы целиком → webp. */
async function shoot(page, file, width, height, quality, html) {
  await page.setViewportSize({ width, height });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.screenshot()).toString('base64');
  const data = await page.evaluate(async ([b64, q]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
    c.getContext('2d').drawImage(img, 0, 0);
    return c.toDataURL('image/webp', q).split(',')[1];
  }, [png, quality]);
  writeFileSync(file, Buffer.from(data, 'base64'));
}
/** svg — рисунок в поле 100 × 100. */
export const writeWebp = (page, file, svg) => shoot(page, file, 320, 320, 0.8, `<style>${CSS}</style><svg width="320" height="320" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>${svg}</svg>`);
/** Картинка комплекта: два листа рядом. */
export const writeShow = (page, file, sheets) => shoot(page, file, 640, 448, 0.84, `<style>${CSS}body{background:#e9e6dc;display:flex;gap:14px;justify-content:center;align-items:center;height:448px}</style>${sheets.slice(0, 2).map((s) => s.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="290" height="410"')).join('')}`);
/** Большая картинка на страницу. */
export const writeScene = (page, file, svg, width, height) => shoot(page, file, width, height, 0.84, `<style>${CSS}</style>${svg}`);
/** Картинка карточки из самого листа: верхний квадрат страницы. */
export const topOf = (sheet) => sheet.replace(/<svg class="sheet"[^>]*>/, '<svg width="100" height="100" viewBox="0 0 210 210">');

export async function run(jobs) {
  const browser = await chromium.launch({ channel: 'msedge', args: ['--disable-lcd-text'] }); // без цветной каймы у букв
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const p = await browser.newPage();
      for (let j = jobs.shift(); j; j = jobs.shift()) await j(p);
      await p.close();
    }),
  );
  await browser.close();
  console.log('листов', total.listov, Math.round(total.kb), 'КБ');
}

export const card = (f, t, alt) => `    <li><a href="${f}.pdf" download><img src="${f}.webp" width="320" height="320" alt="${alt}" loading="lazy"><span>${t}</span></a></li>`;
/** Карточки между метками <!-- kletki:раздел -->. */
export function fillPics(file, cards) {
  const html = readFileSync(file, 'utf8').replace(/<!-- kletki:([\w-]+) -->[\s\S]*?<!-- \/kletki:\1 -->/g, (m, key) => (cards[key] ? `<!-- kletki:${key} -->\n  <ul class="pics">\n${cards[key].join('\n')}\n  </ul>\n  <!-- /kletki:${key} -->` : m)); // чужие разделы на странице не трогаем
  writeFileSync(`${file}.tmp`, html); // оборвётся посередине — прежняя страница останется целой
  renameSync(`${file}.tmp`, file);
  console.log('страница', file);
}
