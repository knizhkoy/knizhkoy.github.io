// Листы развёртки в PDF: те же линии и подписи, что на экране, в натуральную величину.
import * as L from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { naList } from '../figury-pdf.js';

const MM = 72 / 25.4;
const cvet = (c) => L.rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
/** listy — из engine/razvertki.js, shrifty — обычный и жирный файлы шрифта. */
export async function razvertkiPdf(listy, shrifty, nazvanie) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const l of listy) {
    naList(L, doc, l);
    const page = doc.getPage(doc.getPageCount() - 1);
    for (const q of l.slova) {
      // Слово держим серединой в точке, как на экране: и вбок, и по высоте строки
      const [size, ug] = [q.size * MM, (-q.ug * Math.PI) / 180];
      const sh = q.zhir ? bold : font;
      const [dx, dy] = [-sh.widthOfTextAtSize(q.t, size) / 2, -size * 0.35];
      page.drawText(q.t, { x: q.x * MM + dx * Math.cos(ug) - dy * Math.sin(ug), y: (l.H - q.y) * MM + dx * Math.sin(ug) + dy * Math.cos(ug), size, font: sh, color: cvet(q.cvet), rotate: L.radians(ug) });
    }
  }
  return doc.save();
}
