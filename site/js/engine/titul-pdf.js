// Титульный лист в PDF: те же строки на тех же местах, что на экране и в Word.
import { rgb } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { CVETA, ramka, razlozhit } from './titul.js';

const MM = 72 / 25.4;
/** shrifty — обычный и жирный файлы шрифта. */
export async function titulPdf(d, { oform = 'strogiy', cvet = 'chyornyy' } = {}, shrifty, nazvanie = 'Титульный лист') {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  const page = doc.addPage([210 * MM, 297 * MM]);
  const liniya = rgb(...[0, 2, 4].map((i) => parseInt((CVETA[cvet] ?? CVETA.chyornyy).slice(i, i + 2), 16) / 255));
  for (const r of ramka(oform)) page.drawRectangle({ x: r.x * MM, y: (297 - r.y - r.h) * MM, width: r.w * MM, height: r.h * MM, borderWidth: r.tolshchina * MM, borderColor: liniya });
  for (const q of razlozhit(d, oform)) page.drawText(q.t, { x: q.x * MM, y: (297 - q.y) * MM, size: q.size * MM, font: q.b ? bold : font });
  return doc.save();
}
