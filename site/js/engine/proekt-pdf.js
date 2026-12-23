// Листы школьного проекта в PDF: те же строки и линии, что на экране, картинки остаются чёткими при любой печати.
import { PDFArray, PDFName, popGraphicsState, pushGraphicsState, rgb, setLineWidth, setStrokingRgbColor, setTextRenderingMode, TextRenderingMode } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { H, razlozhit, W } from './proekt.js';

const MM = 72 / 25.4;
const cvet = (hex) => rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));

/** listy — из sobrat(); o — оформление (см. razlozhit); fayly — { имя картинки: { pdf } или { jpg } }, байты; shrifty — обычный и жирный. */
export async function proektPdf(listy, o, fayly, shrifty, nazvanie) {
  const { doc, font, bold } = await createDocWithFont(...shrifty);
  doc.setTitle(nazvanie);
  const kartinki = {};
  for (const [imya, b] of Object.entries(fayly)) kartinki[imya] = b.jpg ? await doc.embedJpg(b.jpg) : (await doc.embedPdf(b.pdf))[0];
  for (const l of listy) {
    const page = doc.addPage([W * MM, H * MM]);
    for (const q of razlozhit(l, o)) {
      if (q.kart) {
        const mesto = { x: q.x * MM, y: (H - q.y - q.h) * MM, width: q.w * MM, height: q.h * MM };
        if (fayly[q.kart].jpg) page.drawImage(kartinki[q.kart], mesto); else page.drawPage(kartinki[q.kart], mesto);
      } else if (q.d) {
        page.drawSvgPath(q.d, { x: 0, y: H * MM, scale: MM, ...(q.c ? { color: cvet(q.c) } : {}), ...(q.l ? { borderColor: cvet(q.l), borderWidth: q.lw } : {}) });
      } else {
        if (q.kontur) page.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.FillAndOutline), setLineWidth(q.kontur * MM), setStrokingRgbColor(0.13, 0.13, 0.13));
        page.drawText(q.t, { x: q.x * MM, y: (H - q.y) * MM, size: q.size * MM, font: q.b ? bold : font, color: cvet(q.c) });
        if (q.kontur) page.pushOperators(popGraphicsState());
      }
    }
  }
  await doc.flush();
  // Рисунок уже лежит в файле картинкой, а pdf-lib оставляет рядом и копию исходной страницы: убираем, файл легче на треть
  for (const k of Object.values(kartinki)) { const kopii = k.embedder?.page?.get(PDFName.of('Contents')); if (kopii instanceof PDFArray) for (const r of kopii.asArray()) doc.context.delete(r); }
  return doc.save();
}
