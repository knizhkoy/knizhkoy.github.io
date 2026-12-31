// Генерация печатных листов А4 для кнопки «Скачать PDF» на страницах геометрии.
// Координаты в мм (210 x 297). Без длинного тире, без URL внизу листов.
import { shirina } from './shirina.js';

const INK = '#222222';
const MUTED = '#555555';
const ACCENT = '#b30062';

const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
const line = (x1, y1, x2, y2, lw = 0.25, stroke = INK) => ({ d: `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`, m: [0, 0, 1], stroke, lw });
const rect = (x, y, w, h, fill = 'none', stroke = '#888888', lw = 0.25) => ({ d: `M${x.toFixed(2)} ${y.toFixed(2)}h${w.toFixed(2)}v${h.toFixed(2)}h${(-w).toFixed(2)}Z`, m: [0, 0, 1], fill, ...(stroke ? { stroke, lw } : {}) });

// В шрифте листа нет знаков угла и треугольника – пишем словами
// на листе ответ пишут целиком, поэтому оговорка для поля ввода не нужна
export const slovami = (s) => String(s).replace(/(Найд|Запиш|запиш|впиш|Впиш|выраз|Разбе|Поверн|Округл|округл)(и|й)те(?=[ .,;:)])/g, '$1$2').replace(/ В ответ запишите[^]*$/, '').replace(/∠\s*/g, 'угол ').replace(/△\s*/g, 'треугольник ')
  .replace(/(^|\. )([ут])/g, (m, a, b) => a + b.toUpperCase());

function wrapText(text, maxW, size, bold = false) {
  const words = slovami(text).split(/ +/).filter(Boolean);
  const rows = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    // Запас 8 % на ширину символов в PDF
    if (cur && shirina(next, size, bold) * 1.08 > maxW) {
      rows.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  }
  if (cur) rows.push(cur);
  return rows;
}

// Простой конвертер SVG -> примитивы list.js (чёрно-белый для чёткой печати)
function svgToList(svg, x, y, targetW) {
  if (!svg) return [];
  const vm = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg);
  if (!vm) return [];
  const x0 = Number(vm[1]);
  const y0 = Number(vm[2]);
  const vbW = Number(vm[3]);
  const k = targetW / vbW;
  const ox = x - x0 * k;
  const oy = y - y0 * k;
  const X = (v) => ox + Number(v) * k;
  const Y = (v) => oy + Number(v) * k;
  const f = (n) => n.toFixed(2);
  const out = [];
  const cleanCol = (s) => (!s || s === 'none' ? 'none' : /^#(fff|ffffff)$/i.test(s) ? '#ffffff' : /^#(b30062|0077b6|222|222222)/i.test(s) ? INK : /^#(fff8dc|ffe27a|d9edf7)/i.test(s) ? '#f4f4f4' : '#666666');

  for (const m of svg.matchAll(/<(rect|line|polyline|polygon|circle|path|text)\b([^>]*?)\/?>(?:([^<]*)<\/text>)?/g)) {
    const tag = m[1];
    const a = Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map((q) => [q[1], q[2]]));
    const lw = Math.max(0.18, Number(a['stroke-width'] ?? 1) * k);
    const stroke = cleanCol(a.stroke);
    const fill = cleanCol(a.fill);
    if (tag === 'rect') {
      if (Number(a.width) >= vbW - 1) continue;
      out.push(rect(X(a.x), Y(a.y), Number(a.width) * k, Number(a.height) * k, fill === 'none' ? 'none' : fill, stroke === 'none' ? null : stroke, lw));
    } else if (tag === 'line') {
      out.push(line(X(a.x1), Y(a.y1), X(a.x2), Y(a.y2), lw, stroke === 'none' ? INK : stroke));
    } else if (tag === 'polyline' || tag === 'polygon') {
      const pts = a.points.trim().split(/\s+/).map((s) => s.split(',').map(Number));
      const d = `M${pts.map(([px, py]) => `${f(X(px))} ${f(Y(py))}`).join('L')}${tag === 'polygon' ? 'Z' : ''}`;
      out.push({ d, m: [0, 0, 1], fill: tag === 'polygon' ? fill : 'none', stroke: stroke === 'none' ? INK : stroke, lw });
    } else if (tag === 'circle') {
      const r = Number(a.r) * k;
      const cx = X(a.cx);
      const cy = Y(a.cy);
      out.push({ d: `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`, m: [0, 0, 1], fill, ...(stroke !== 'none' ? { stroke, lw } : {}) });
    } else if (tag === 'path') {
      out.push({ d: a.d, m: [ox, oy, k], fill, ...(stroke !== 'none' ? { stroke, lw } : {}) });
    } else if (tag === 'text') {
      const s = String(m[3] ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const sz = Math.max(4, Number(a['font-size'] || 15) * k);
      const an = a['text-anchor'];
      const w = shirina(s, sz, /700/.test(a['font-weight'] || ''));
      const tx = X(a.x) - (an === 'middle' ? w / 2 : an === 'end' ? w : 0);
      out.push(levo(s, tx, Y(a.y), sz, { c: INK, ...(Number(a['font-weight']) >= 600 ? { zhirno: true } : {}) }));
    }
  }
  return out;
}

// Сбор листов: по 3 задачи на лист (ровное заполнение А4 с чертежами), плюс отдельный лист ответов
export function listyZadachGeo(zadachi, title = 'Задачи по геометрии') {
  const perPage = 3;
  const pages = [];
  const totalTaskPages = Math.ceil(zadachi.length / perPage);

  for (let p = 0; p < totalTaskPages; p++) {
    const chunk = zadachi.slice(p * perPage, (p + 1) * perPage);
    const out = [
      T(title, 105, 18, 6.4, { zhirno: true }),
      T(`Лист ${p + 1} из ${totalTaskPages}. Реши задачи и запиши ответы.`, 105, 25, 4.2, { c: MUTED }),
      levo('Имя', 14, 34, 4.3), line(26, 35, 120, 35, 0.25, INK),
      levo('Дата', 128, 34, 4.3), line(140, 35, 196, 35, 0.25, INK),
    ];
    let y = 42;
    const slotH = 77;
    chunk.forEach((z, idx) => {
      const num = p * perPage + idx + 1;
      out.push(rect(12, y, 186, slotH - 3, '#ffffff', '#999999', 0.25));
      const rows = wrapText(`${num}. ${z.uslovie}`, 84, 4.3);
      rows.forEach((r, ri) => {
        out.push(levo(r, 16, y + 8 + ri * 6.0, 4.4, { c: INK }));
      });
      const svgEls = svgToList(z.svg, 104, y + 4, 92);
      out.push(...svgEls);
      const ansY = y + slotH - 12;
      out.push(line(16, ansY - 12, 100, ansY - 12, 0.18, '#aaaaaa'));
      out.push(levo('Ответ:', 16, ansY, 4.4, { zhirno: true }), line(34, ansY + 1, 100, ansY + 1, 0.25, INK));
      y += slotH;
    });
    pages.push(out);
  }

  // Лист ответов
  const ansOut = [
    T(`${title}: ответы`, 105, 18, 6.4, { zhirno: true }),
    T('Сверь свои решения и ответы.', 105, 25, 4.2, { c: MUTED }),
  ];
  let ay = 36;
  zadachi.forEach((z, i) => {
    const line1 = wrapText(`${i + 1}. Ответ: ${z.otvetText}`, 172, 4.5, true);
    line1.forEach((r) => {
      ansOut.push(levo(r, 14, ay, 4.5, { c: ACCENT, zhirno: true }));
      ay += 6.2;
    });
    const steps = (z.reshenie || []).join(' ');
    const line2 = wrapText(steps, 172, 4.2, false);
    line2.forEach((r) => {
      ansOut.push(levo(r, 18, ay, 4.2, { c: INK }));
      ay += 5.8;
    });
    ay += 4.5;
    if (ay < 276 && i < zadachi.length - 1) ansOut.push(line(14, ay - 2, 196, ay - 2, 0.15, '#cccccc'));
  });
  pages.push(ansOut);

  return pages;
}
