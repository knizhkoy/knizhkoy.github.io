// Тестовые «книги» с крупными номерами страниц — чтобы после печати и сборки
// сразу было видно, правильный ли порядок и не перевёрнута ли страница.

import { rgb } from 'pdf-lib';
import { MM, createDocWithFont } from '../site/js/engine/compose.js';

const COLORS = [
  rgb(0.86, 0.2, 0.2),
  rgb(0.95, 0.55, 0.1),
  rgb(0.85, 0.75, 0.05),
  rgb(0.2, 0.65, 0.25),
  rgb(0.1, 0.6, 0.75),
  rgb(0.2, 0.35, 0.85),
  rgb(0.55, 0.25, 0.8),
  rgb(0.85, 0.3, 0.6),
];

function centered(page, text, font, size, cx, y, color) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: cx - w / 2, y, size, font, color });
}

/**
 * count страниц размера wMm×hMm: цветная рамка, крупный номер, «стр. N из M», стрелка «верх».
 * labels — особые подписи для страниц (например, { 1: 'ОБЛОЖКА' }).
 */
export async function makeNumberedPages({ fontBytes, count, wMm, hMm, title = '', labels = {} }) {
  const { doc, font } = await createDocWithFont(fontBytes);
  const W = wMm * MM;
  const H = hMm * MM;
  const k = Math.min(W, H) / (100 * MM); // масштаб надписей от размера страницы
  for (let n = 1; n <= count; n++) {
    const p = doc.addPage([W, H]);
    const color = COLORS[(n - 1) % COLORS.length];
    const inset = 4 * MM;
    p.drawRectangle({ x: inset, y: inset, width: W - 2 * inset, height: H - 2 * inset, borderColor: color, borderWidth: 3 * k });
    centered(p, String(n), font, 90 * k, W / 2, H * 0.42, color);
    centered(p, `стр. ${n} из ${count}`, font, 14 * k, W / 2, H * 0.32, color);
    if (labels[n]) centered(p, labels[n], font, 13 * k, W / 2, H * 0.24, color);
    if (title) centered(p, title, font, 9 * k, W / 2, H - inset - 14 * k, rgb(0.45, 0.45, 0.45));
    // стрелка «верх»
    const ax = W / 2;
    const ay = H * 0.7;
    const len = 18 * k;
    p.drawLine({ start: { x: ax, y: ay }, end: { x: ax, y: ay + len }, thickness: 2.5 * k, color });
    p.drawLine({ start: { x: ax, y: ay + len }, end: { x: ax - len * 0.3, y: ay + len * 0.65 }, thickness: 2.5 * k, color });
    p.drawLine({ start: { x: ax, y: ay + len }, end: { x: ax + len * 0.3, y: ay + len * 0.65 }, thickness: 2.5 * k, color });
    centered(p, 'верх', font, 9 * k, ax, ay - 12 * k, color);
  }
  return doc.save();
}
