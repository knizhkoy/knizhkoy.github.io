// Рисунок «Моя семья» и герб в PDF: те же линии, что на экране, поэтому печать чёткая в любом размере.
import { concatTransformationMatrix, degrees, LineCapStyle, LineJoinStyle, popGraphicsState, pushGraphicsState, rgb, setLineCap, setLineJoin, setLineWidth, setStrokingRgbColor, setTextRenderingMode, TextRenderingMode } from 'pdf-lib';
import { createDocWithFont } from './compose.js';
import { bukvy, H, W } from './semya.js';

const MM = 72 / 25.4;
const polnyy = (hex) => (hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex); // «#fff» — тоже цвет
const rgb3 = (hex) => [1, 3, 5].map((i) => parseInt(polnyy(hex).slice(i, i + 2), 16) / 255);
const cvet = (hex) => rgb(...rgb3(hex));

// Знаков степени выше третьей, индексов, ρ и стрелки в PT Sans нет: степени и индексы рисуем обычными знаками помельче, остальное заменяем.
const VERH = '⁰⁴⁵⁶⁷⁸⁹⁺⁻ⁿ', VERH_NA = '0456789+−n', NIZ = '₀₁₂₃₄₅₆₇₈₉', DRUGIE = { 'ρ': 'р', '→': '–›', '←': '‹–', '∥': '||' };
/** Слово кусками: обычный текст, степени (dy вверх) и индексы (dy вниз); k — доля размера. */
export function kuski(t) {
  const out = [];
  for (const c of t) {
    const v = VERH.indexOf(c), n = NIZ.indexOf(c);
    const [z, k, dy] = v >= 0 ? [VERH_NA[v], 0.62, 0.36] : n >= 0 ? [String(n), 0.62, -0.14] : [DRUGIE[c] ?? c, 1, 0];
    const p = out.at(-1);
    if (p && p.dy === dy) p.t += z; else out.push({ t: z, k, dy });
  }
  return out;
}

/** list — части и слова листа; vid(q) — чем залить и обвести слово; font и bold — вшитые шрифты. */
export function narisovat(page, list, { font, bold = font, vid }) {
  const H = page.getHeight() / MM;
  page.pushOperators(pushGraphicsState(), setLineJoin(LineJoinStyle.Round), setLineCap(LineCapStyle.Round));
  for (const q of list) {
    if (q.d) {
      const [x, y, k] = q.m;
      if (q.zerkalo) page.pushOperators(pushGraphicsState(), concatTransformationMatrix(-1, 0, 0, 1, 2 * x * MM, 0));
      page.drawSvgPath(q.d, { x: x * MM, y: (H - y) * MM, scale: k * MM, ...(q.fill && q.fill !== 'none' ? { color: cvet(q.fill) } : {}), ...(q.stroke && q.stroke !== 'none' ? { borderColor: cvet(q.stroke), borderWidth: q.lw / Math.abs(k) } : {}) });
      if (q.zerkalo) page.pushOperators(popGraphicsState());
      continue;
    }
    const { vnutri, kray, lw } = vid(q);
    const size = q.size * MM;
    const shrift = q.sleva && !q.zhirno ? font : bold;
    const ug = (-(q.ug ?? 0) * Math.PI) / 180;
    const chasti = kuski(q.t);
    const sdvig = q.sleva ? 0 : chasti.reduce((n, c) => n + shrift.widthOfTextAtSize(c.t, size * c.k), 0) / 2;
    const mesto = { x: q.x * MM - sdvig * Math.cos(ug), y: (H - q.y) * MM - sdvig * Math.sin(ug), size, font: shrift, ...(q.ug ? { rotate: degrees(-q.ug) } : {}) };
    const pisat = (dop) => {
      let x = 0;
      for (const c of chasti) {
        const y = c.dy * size;
        page.drawText(c.t, { ...mesto, x: mesto.x + x * Math.cos(ug) - y * Math.sin(ug), y: mesto.y + x * Math.sin(ug) + y * Math.cos(ug), size: size * c.k, ...dop });
        x += shrift.widthOfTextAtSize(c.t, size * c.k);
      }
    };
    if (kray) {
      page.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.Outline), setLineWidth(lw * MM), setStrokingRgbColor(...rgb3(kray)));
      pisat();
      page.pushOperators(popGraphicsState());
    }
    pisat({ color: cvet(vnutri) });
  }
  page.pushOperators(popGraphicsState());
}
/** list — из sobrat(); shrift — байты жирного PT Sans. */
export async function semyaPdf(list, cvetno, shrift, nazvanie) {
  const { doc, font } = await createDocWithFont(shrift);
  doc.setTitle(nazvanie);
  narisovat(doc.addPage([W * MM, H * MM]), list, { font, vid: (q) => bukvy(q, cvetno) });
  return doc.save();
}
