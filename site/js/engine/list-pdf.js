// Листы А4 (ребусы, кроссворды) в PDF теми же линиями, что на экране.
import { createDocWithFont } from './compose.js';
import { cvetBukv } from './list.js';
import { narisovat } from './semya-pdf.js';

const MM = 72 / 25.4;
const [W, H] = [210, 297];
/** vse — списки листов; shrifty — байты PT Sans, обычного и жирного; fony — картинки под словами: { номер листа: { jpg, x, y, w, h } или список таких }. */
export async function listyPdf(vse, shrifty, nazvanie, fony = {}) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const [i, list] of vse.entries()) {
    const page = doc.addPage([W * MM, H * MM]);
    for (const { jpg, x, y, w, h } of [].concat(fony[i] ?? [])) page.drawImage(await doc.embedJpg(jpg), { x: x * MM, y: (H - y - h) * MM, width: w * MM, height: h * MM });
    narisovat(page, list, { font, bold, vid: cvetBukv });
  }
  return doc.save();
}
