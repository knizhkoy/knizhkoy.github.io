// Герб в PDF: сам герб и второй лист «Что значит наш герб».
import { createDocWithFont } from './compose.js';
import { bukvy, H, W } from './gerb.js';
import { narisovat } from './semya-pdf.js';

const MM = 72 / 25.4;
/** listy — списки из sobrat() и listZnacheniy(); shrifty — байты PT Sans, обычного и жирного. */
export async function gerbPdf(listy, cvetno, shrifty, nazvanie) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const list of listy) narisovat(doc.addPage([W * MM, H * MM]), list, { font, bold, vid: (q) => bukvy(q, cvetno) });
  return doc.save();
}
