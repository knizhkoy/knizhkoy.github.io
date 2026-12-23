// Рисунок «Моя семья» в PDF: те же линии, что на экране, поэтому печать чёткая в любом размере.
import { LineCapStyle, LineJoinStyle, popGraphicsState, pushGraphicsState, rgb, setLineCap, setLineJoin, setLineWidth, setStrokingRgbColor, setTextRenderingMode, TextRenderingMode } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { bukvy, H, W } from './semya.js';

const MM = 72 / 25.4;
const polnyy = (hex) => (hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex); // «#fff» — тоже цвет
const rgb3 = (hex) => [1, 3, 5].map((i) => parseInt(polnyy(hex).slice(i, i + 2), 16) / 255);
const cvet = (hex) => rgb(...rgb3(hex));

/** list — из sobrat(); shrift — байты жирного PT Sans. */
export async function semyaPdf(list, cvetno, shrift, nazvanie) {
  const { doc, font } = await createDocWithFont(shrift);
  doc.setTitle(nazvanie);
  const page = doc.addPage([W * MM, H * MM]);
  page.pushOperators(pushGraphicsState(), setLineJoin(LineJoinStyle.Round), setLineCap(LineCapStyle.Round));
  for (const q of list) {
    if (q.d) {
      const [x, y, k] = q.m;
      page.drawSvgPath(q.d, { x: x * MM, y: (H - y) * MM, scale: k * MM, ...(q.fill ? { color: cvet(q.fill) } : {}), ...(q.stroke ? { borderColor: cvet(q.stroke), borderWidth: q.lw / k } : {}) });
      continue;
    }
    const { vnutri, kray, lw } = bukvy(q, cvetno);
    const size = q.size * MM;
    const mesto = { x: q.x * MM - font.widthOfTextAtSize(q.t, size) / 2, y: (H - q.y) * MM, size, font };
    page.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.Outline), setLineWidth(lw * MM), setStrokingRgbColor(...rgb3(kray)));
    page.drawText(q.t, mesto);
    page.pushOperators(popGraphicsState());
    page.drawText(q.t, { ...mesto, color: cvet(vnutri) });
  }
  page.pushOperators(popGraphicsState());
  return doc.save();
}
