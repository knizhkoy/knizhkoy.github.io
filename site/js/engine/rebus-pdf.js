// Ребусы в PDF: листы из listy() и otvety() теми же линиями, что на экране.
import { createDocWithFont } from './compose.js';
import { cvetBukv } from './rebus.js';
import { H, W } from './rebus-list.js';
import { narisovat } from './semya-pdf.js';

const MM = 72 / 25.4;
/** vse — списки листов; shrifty — байты PT Sans, обычного и жирного. */
export async function rebusPdf(vse, shrifty, nazvanie) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const list of vse) narisovat(doc.addPage([W * MM, H * MM]), list, { font, bold, vid: cvetBukv });
  return doc.save();
}
