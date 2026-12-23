// Лист с рамкой и штампом в PDF: те же линии и строки, что на экране.
import { degrees } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { list, VIDY } from './shtamp.js';

const MM = 72 / 25.4;
/** shrifty — обычный и жирный файлы шрифта. */
export async function shtampPdf(vid, format, d, o, shrifty, nazvanie) {
  const { doc, font } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const i of VIDY[vid].listy.keys()) {
    const { W, H, linii, stroki } = list(vid, i, format, d, o);
    const page = doc.addPage([W * MM, H * MM]);
    for (const q of linii) page.drawLine({ start: { x: q.x1 * MM, y: (H - q.y1) * MM }, end: { x: q.x2 * MM, y: (H - q.y2) * MM }, thickness: q.t * MM, lineCap: 2 }); // 2 — концы на полтолщины длиннее: углы рамки без щербин
    for (const q of stroki) page.drawText(q.t, { x: q.x * MM, y: (H - q.y) * MM, size: q.size * MM, font, rotate: degrees(-q.ug), ySkew: degrees({ 0: 12, 180: -12 }[q.ug] ?? 0) }); // буквы с наклоном, как чертёжные
  }
  return doc.save();
}
