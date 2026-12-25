// Листы А4 (ребусы, кроссворды) в PDF теми же линиями, что на экране.
import { createDocWithFont } from './compose.js';
import { cvetBukv } from './list.js';
import { narisovat } from './semya-pdf.js';

const MM = 72 / 25.4;
const [W, H] = [210, 297];
/** vse — списки листов; shrifty — байты PT Sans, обычного и жирного. */
export async function listyPdf(vse, shrifty, nazvanie) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  for (const list of vse) narisovat(doc.addPage([W * MM, H * MM]), list, { font, bold, vid: cvetBukv });
  return doc.save();
}
