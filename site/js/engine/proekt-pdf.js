// Листы школьного проекта в PDF: те же строки и линии, что на экране, картинки остаются чёткими при любой печати.
import { appendBezierCurve, clip, closePath, endPath, moveTo, PDFArray, PDFName, popGraphicsState, pushGraphicsState, rectangle, rgb, setLineWidth, setStrokingRgbColor, setTextRenderingMode, TextRenderingMode } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { H, razlozhit, W } from './proekt.js';

const MM = 72 / 25.4;
const cvet = (hex) => rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
/** Край видимой части картинки: круг [x, y, r] или прямоугольник [x, y, w, h] в миллиметрах листа. */
function kray([x0, y0, r0, h0]) {
  if (h0) return [rectangle(x0 * MM, (H - y0 - h0) * MM, r0 * MM, h0 * MM)];
  const [x, y, r] = [x0 * MM, (H - y0) * MM, r0 * MM];
  const k = r * 0.5523;
  return [moveTo(x - r, y), appendBezierCurve(x - r, y + k, x - k, y + r, x, y + r), appendBezierCurve(x + k, y + r, x + r, y + k, x + r, y), appendBezierCurve(x + r, y - k, x + k, y - r, x, y - r), appendBezierCurve(x - k, y - r, x - r, y - k, x - r, y), closePath()];
}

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
        if (q.klip) page.pushOperators(pushGraphicsState(), ...kray(q.klip), clip(), endPath());
        if (fayly[q.kart].jpg) page.drawImage(kartinki[q.kart], mesto); else page.drawPage(kartinki[q.kart], mesto);
        if (q.klip) page.pushOperators(popGraphicsState());
      } else if (q.d) {
        const [x, y, k] = q.m ?? [0, 0, 1];
        page.drawSvgPath(q.d, { x: x * MM, y: (H - y) * MM, scale: MM * k, ...(q.c ? { color: cvet(q.c) } : {}), ...(q.l ? { borderColor: cvet(q.l), borderWidth: q.lw } : {}) });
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
