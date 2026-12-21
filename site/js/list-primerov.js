// Лист с примерами: одинаково рисуется на странице (SVG), в готовых файлах и в PDF, который собирает браузер.
import { placeWord } from './propisi-bukvy.js';

/** Сколько примеров на листе → столбцы, строки, кегль и шаг в миллиметрах. */
export const LAYOUTS = {
  48: { cols: 4, rows: 12, size: 7.4, left: 15, step: 46, top: 52, line: 19 },
  36: { cols: 3, rows: 12, size: 8.4, left: 15, step: 62, top: 52, line: 19 },
  20: { cols: 2, rows: 10, size: 11, left: 20, step: 92, top: 56, line: 23 },
};
export const place = (i, l) => ({ x: l.left + Math.floor(i / l.rows) * l.step, y: l.top + (i % l.rows) * l.line });

// Ширина знаков Helvetica/Arial в долях кегля: только цифры и знаки действий
const charWidth = (c) => (/\d/.test(c) ? 0.556 : c === ' ' || c === ':' ? 0.278 : 0.584);
export const textWidth = (s, size) => [...s].reduce((n, c) => n + charWidth(c), 0) * size;
export const BLANK = 1.45; // черта для ответа, в долях кегля

/** Пример по частям: что до пропуска, где пропуск, что после. «□» — пропущенное число, без него ответ в конце. */
export function parts({ q }, size) {
  const [pre, post] = (q.includes('□') ? q : `${q} = □`).split('□');
  const blank = textWidth(pre, size);
  return { pre: pre.trimEnd(), blank, post: post.trim(), after: blank + (BLANK + 0.278) * size, width: blank + (BLANK + (post ? 0.278 : 0)) * size + textWidth(post.trim(), size) };
}

const STYLE = "font-family:Arial,Helvetica,sans-serif;font-weight:400;text-anchor:start";
export function primerySvg({ list, layout, variant = 0, answers = false }) {
  const t = (s, x, y, size, color = '#222') => `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" font-size="${size}" style="${STYLE};fill:${color}">${s}</text>`;
  const line = (x, y, w) => `<path d="M${x.toFixed(2)} ${y.toFixed(2)}h${w.toFixed(2)}" stroke="#777" stroke-width=".3"/>`;
  const head = answers ? t('Ответы', 15, 24, 6, '#777') : t('Имя', 15, 26, 6, '#777') + line(30, 27, 80);
  return (
    head + (variant ? t(`Вариант ${variant}`, 155, 25, 6, '#777') : '') +
    list.map((e, i) => {
      const { x, y } = place(i, layout);
      const p = parts(e, layout.size);
      return t(p.pre, x, y, layout.size) + (answers ? t(e.a, x + p.blank + 0.4, y, layout.size, '#b30062') : line(x + p.blank, y + 1, BLANK * layout.size)) + (p.post ? t(p.post, x + p.after, y, layout.size) : '');
    }).join('')
  );
}

/** PDF: сначала все варианты, потом ответы к ним. variants — списки примеров. */
export async function primeryPdf(variants, layout, title) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  const font = await doc.embedFont(StandardFonts.Helvetica); // нужны только цифры и знаки; слова — буквами из прописей
  const ink = rgb(0.13, 0.13, 0.13);
  const grey = rgb(0.5, 0.5, 0.5);
  for (const answers of [false, true]) {
    variants.forEach((list, v) => {
      const page = doc.addPage([210 * MM, 297 * MM]);
      const line = (x, y, w) => page.drawLine({ start: { x: x * MM, y: (297 - y) * MM }, end: { x: (x + w) * MM, y: (297 - y) * MM }, thickness: 0.3 * MM, color: grey });
      const word = (t, x, y, h) => placeWord(t).forEach((g) => page.drawSvgPath(g.d, { x: (x + (g.x * h) / 100) * MM, y: (297 - y) * MM, scale: (h / 100) * MM, borderColor: grey, borderWidth: (0.35 * 100) / h }));
      const write = (s, x, y) => page.drawText(String(s).replaceAll('−', '–'), { x: x * MM, y: (297 - y) * MM, size: layout.size * MM, font, color: ink }); // минуса U+2212 в Helvetica нет
      if (answers) word('ОТВЕТЫ', 15, 21, 6);
      else {
        word('ИМЯ', 15, 22, 4.4);
        line(30, 27, 80);
      }
      if (variants.length > 1) word(`ВАРИАНТ ${v + 1}`, 155, 21.5, 4.4);
      word('КНИЖКОЙ', 170, 284, 2.4);
      list.forEach((e, i) => {
        const { x, y } = place(i, layout);
        const p = parts(e, layout.size);
        write(p.pre, x, y);
        if (answers) write(e.a, x + p.blank + 0.4, y);
        else line(x + p.blank, y + 1, BLANK * layout.size);
        if (p.post) write(p.post, x + p.after, y);
      });
    });
  }
  return doc.save();
}
