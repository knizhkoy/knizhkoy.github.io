// Раскладка надписей на грамоте (мм, лист 210 × 297): одна и та же для предпросмотра и для PDF.
const CHAR = { bold: 0.62, plain: 0.51 }; // средняя ширина буквы PT Sans в долях размера, с запасом

/** Разбить по словам на строки не длиннее width; вышло больше max строк — уменьшить буквы. */
export function wrap(text, size, width, max, bold = false) {
  // Инициалы держим с фамилией, короткие предлоги — со следующим словом (неразрывный пробел).
  const glued = text.trim().replace(/\s+/g, ' ').replace(/ (?=\p{Lu}\.)/gu, '\u00a0').replace(/(^|[ \u00a0])(\p{L}{1,2}) /gu, '$1$2\u00a0');
  const words = glued.split(' ').filter(Boolean);
  for (let s = size; ; s *= 0.92) {
    const limit = Math.floor(width / (s * (bold ? CHAR.bold : CHAR.plain)));
    const lines = [];
    for (const w of words) {
      const last = lines[lines.length - 1];
      if (last !== undefined && last.length + 1 + w.length <= limit) lines[lines.length - 1] = `${last} ${w}`;
      else lines.push(w);
    }
    if ((lines.length <= max && lines.every((l) => l.length <= limit)) || s < 2.5) return { lines, size: s };
  }
}

/** Что и где написать: { t, x, y, size, bold, role, align }. role: title — цветом рамки. */
export function layoutGramota({ title, kind, who, why, from, date }) {
  const out = [];
  const put = (part, y, step, more) => part.lines.forEach((t, i) => out.push({ t, x: 105, y: y + i * part.size * step, size: part.size, ...more }));
  put(wrap(title.toUpperCase(), 21, 146, 1, true), 101, 1, { bold: true, role: 'title' });
  put(wrap(kind, 8, 140, 1), 119, 1, {});
  const name = wrap(who, 13, 146, 2, true);
  put(name, name.lines.length > 1 ? 136 : 140, 1.2, { bold: true });
  put(wrap(why, 8, 140, 5), 168, 1.35, {});
  if (date) out.push({ t: date, x: 38, y: 247, size: 5.4, align: 'left' });
  put(wrap(from, 5.4, 70, 2), 247, 1.25, { x: 140 });
  return out;
}
