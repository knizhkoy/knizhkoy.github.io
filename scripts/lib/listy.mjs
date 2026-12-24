// Общее для листов А4 с нашими рисунками: оформление, помощники и запись PDF с картинкой для страницы.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { legche } from './legche.mjs';
import { PIC } from './risunki.mjs';
import { placeWord } from '../../site/js/propisi-bukvy.js';
import { composeMiniBook8 } from '../../site/js/engine/compose.js';
import { planMiniBook8 } from '../../site/js/engine/layouts.js';

const font = (f) => readFileSync(`site/fonts/${f}`).toString('base64');
export const CSS = `@font-face{font-family:PT;font-weight:400;src:url(data:font/ttf;base64,${font('PTSans-Regular.ttf')})}
@font-face{font-family:PT;font-weight:700;src:url(data:font/ttf;base64,${font('PTSans-Bold.ttf')})}
body{margin:0;background:#fff}.sheet{display:block;page-break-after:always}
.pic *{stroke:#222;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}.pic .k{fill:#222}.pic .z{stroke-width:11}
.line [fill]:not([fill=none]):not(.k){fill:#fff}
text{font-family:PT;text-anchor:middle;fill:#222}.b{font-weight:700}.s{fill:#777}.l{text-anchor:start}
.cut{fill:none;stroke:#999;stroke-width:.25;stroke-dasharray:2 1.5}.box{fill:#fff;stroke:#555;stroke-width:.5}.row{fill:none;stroke:#8a8a8a;stroke-width:1.1;stroke-dasharray:2.4 2.6;stroke-linecap:round}
.rule{stroke:#888;stroke-width:.35;fill:none}.hollow{font-weight:700;fill:#fff;stroke:#222;stroke-width:.8}`;

export const P = { w: 210, h: 297 };
export const L = { w: 297, h: 210 };
export const pic = (name, x, y, size, mode = 'color') => `<svg class="pic ${mode}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="-4 -4 208 208">${PIC[name] ?? name}</svg>`;
export const text = (t, x, y, size, cls = 'b', extra = '') => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}"${extra}>${t}</text>`;
export const rule = (x1, x2, y) => `<path class="rule" d="M${x1} ${y} H${x2}"/>`;
export const sheet = (o, inner, foot = true) =>
  `<svg class="sheet" width="${o.w}mm" height="${o.h}mm" viewBox="0 0 ${o.w} ${o.h}"><rect width="${o.w}" height="${o.h}" fill="#fff"/>${inner}${foot ? text('книжкой.рф', o.w - 20, o.h - 7.4, 3, 's') : ''}</svg>`;
/** Слово печатными буквами высотой h мм: по пунктиру или сплошной линией. */
export const trace = (w, x, y, h, dash = true, weight = dash ? 0.7 : 1.8) =>
  placeWord(w).map((g) => `<path transform="translate(${(x + (g.x * h) / 100).toFixed(2)} ${y}) scale(${h / 100})" d="${g.d}" fill="none" stroke="${dash ? '#777' : '#222'}" stroke-width="${(weight * 100) / h}" stroke-linecap="round" stroke-linejoin="round"${dash ? ` stroke-dasharray="${160 / h} ${200 / h}"` : ''}/>`).join('');
/** Книжка-малышка: восемь страниц 74 × 105 мм раскладываются на один лист А4, на картинке — все по порядку. */
export const minibook = (pages) => ({
  sheets: pages.map((inner) => `<svg class="sheet" width="74.25mm" height="105mm" viewBox="0 0 74.25 105"><rect width="74.25" height="105" fill="#fff"/>${inner}</svg>`),
  pdf: async (bytes) => (await composeMiniBook8(bytes, planMiniBook8(8), { guides: true })).bytes,
  show: (list) => `<div style="display:grid;grid-template-columns:repeat(4,150px);gap:8px">${list.map((s) => s.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="150" height="212"')).join('')}</div>`,
});
export const fit = (t, max, width) => Math.min(max, width / (0.6 * t.length));

/** Пишет <имя>.pdf и картинку <имя>.webp (первые листы рядом) для каждого набора листов. */
export async function publish(dir, sets, only, special = {}) {
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 640, height: 448 } });
  for (const [name, sheets] of Object.entries(sets)) {
    if (only && name !== only) continue;
    const doc = await PDFDocument.create();
    doc.setTitle(`Книжкой — ${name}`);
    for (const s of sheets) {
      const [, w, h] = s.match(/width="([\d.]+)mm" height="([\d.]+)mm"/);
      await page.setContent(`<style>${CSS}@page{size:${w}mm ${h}mm;margin:0}</style>${s}`);
      await page.evaluate(() => document.fonts.ready);
      const one = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }));
      doc.addPage((await doc.copyPages(one, [0]))[0]);
    }
    const own = special[name];
    const bytes = await legche(own ? await own.pdf(await doc.save()) : await doc.save());
    writeFileSync(`${dir}${name}.pdf`, bytes);
    // Картинка: альбомный лист — один, книжные — до двух рядом
    const tall = sheets[0].includes('height="297mm"');
    const show = tall ? sheets.slice(0, 2) : sheets.slice(0, 1);
    const size = tall ? 'width="290" height="410"' : 'width="600" height="424"';
    await page.setContent(`<style>${CSS}body{background:#e9e6dc;display:flex;gap:14px;justify-content:center;align-items:center;height:448px}</style>${own ? own.show(sheets) : show.map((s) => s.replace(/width="[\d.]+mm" height="[\d.]+mm"/, size)).join('')}`);
    await page.evaluate(() => document.fonts.ready);
    const png = (await page.screenshot()).toString('base64');
    const data = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height });
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.84).split(',')[1];
    }, png);
    writeFileSync(`${dir}${name}.webp`, Buffer.from(data, 'base64'));
    console.log(`  ${name}.pdf — ${sheets.length} л., ${Math.round(bytes.length / 1024)} КБ`);
  }
  await browser.close();
}

/** Карточки «картинка, название, описание, Скачать PDF» между метками <!-- papka:раздел -->. */
export function fillCards(file, meta, alt) {
  let html = readFileSync(file, 'utf8');
  for (const [group, list] of Object.entries(meta)) {
    const inner = list
      .map(
        ([path, h, who, about]) =>
          `  <div class="tpl">\n    <a href="${path}.pdf" download tabindex="-1" aria-hidden="true"><img src="${path}.webp" width="640" height="448" alt="${h}: ${alt}" loading="lazy"></a>\n` +
          `    <h3>${h}</h3>\n    <p class="who">${who}</p>\n    <p class="pages">${about}</p>\n    <p><a class="btn primary" href="${path}.pdf" download>Скачать PDF</a></p>\n  </div>`,
      )
      .join('\n');
    const re = new RegExp(`<!-- papka:${group} -->[\\s\\S]*?<!-- /papka:${group} -->`);
    if (!re.test(html)) throw new Error(`нет меток papka:${group} в ${file}`);
    html = html.replace(re, () => `<!-- papka:${group} -->\n  <div class="tpls">\n${inner}\n  </div>\n  <!-- /papka:${group} -->`);
  }
  writeFileSync(file, html);
}
