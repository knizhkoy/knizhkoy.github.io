// Схема листа (SVG): как ляжут страницы на первом листе — до печати, без самого файла.
// Чистые функции: возвращают строку SVG.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (p) => (p === null ? '—' : String(p));

/** Одна сторона листа: две страницы рядом. */
function sideSvg(x, y, w, h, pages, label) {
  const half = w / 2;
  const cell = (i) => {
    const cx = x + half * i;
    const p = pages[i];
    const fill = p === null ? '#f2f2f2' : '#ffffff';
    return (
      `<rect x="${cx}" y="${y}" width="${half}" height="${h}" fill="${fill}" stroke="#999" stroke-width="1"/>` +
      `<text x="${cx + half / 2}" y="${y + h / 2 + 12}" text-anchor="middle" font-size="34" font-weight="700" fill="${p === null ? '#bbb' : '#333'}">${num(p)}</text>`
    );
  };
  return (
    `<text x="${x}" y="${y - 8}" font-size="14" fill="#555">${esc(label)}</text>` +
    cell(0) +
    cell(1) +
    `<line x1="${x + half}" y1="${y - 4}" x2="${x + half}" y2="${y + h + 4}" stroke="#e8553e" stroke-width="1.5" stroke-dasharray="4 3"/>`
  );
}

/** Первый лист книги или брошюры: лицо и оборот. */
export function firstSheetSvg(plan) {
  const sh = plan.signatures[0].sheets[0];
  const w = 240;
  const h = 120;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 170" role="img" aria-label="Схема первого листа">` +
    sideSvg(10, 30, w, h, sh.front, 'Лист 1 — лицо') +
    sideSvg(270, 30, w, h, sh.back, 'Лист 1 — оборот') +
    `<text x="10" y="166" font-size="12" fill="#777">Пунктир — линия сгиба. Цифры — номера страниц вашей книги.</text>` +
    `</svg>`
  );
}

/** Книжка из одного листа: 4 × 2 клетки, верхний ряд вверх ногами, красный разрез. */
export function miniBookSvg(plan) {
  const cw = 110;
  const ch = 150;
  const x0 = 10;
  const y0 = 10;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 352" role="img" aria-label="Схема книжки из одного листа">`;
  s += `<rect x="${x0}" y="${y0}" width="${cw * 4}" height="${ch * 2}" fill="#fff" stroke="#999"/>`;
  for (const c of plan.cells) {
    const x = x0 + c.col * cw;
    const y = y0 + c.row * ch;
    const cx = x + cw / 2;
    const cy = y + ch / 2;
    const label = c.page === null ? '—' : String(c.page);
    const t = c.rotate === 180 ? ` transform="rotate(180 ${cx} ${cy})"` : '';
    s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${c.page === null ? '#f2f2f2' : '#fff'}" stroke="#ccc"/>`;
    s += `<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="40" font-weight="700" fill="${c.page === null ? '#bbb' : '#333'}"${t}>${label}</text>`;
    if (c.position === 1) s += `<text x="${cx}" y="${y + ch - 14}" text-anchor="middle" font-size="12" fill="#777">обложка</text>`;
  }
  const yc = y0 + ch;
  s += `<line x1="${x0 + cw}" y1="${yc}" x2="${x0 + cw * 3}" y2="${yc}" stroke="#e8553e" stroke-width="3" stroke-dasharray="8 5"/>`;
  s += `<text x="${x0}" y="328" font-size="12" fill="#777">Красный пунктир — разрезать.</text>`;
  s += `<text x="${x0}" y="346" font-size="12" fill="#777">Верхний ряд печатается вверх ногами — так и нужно.</text>`;
  s += `</svg>`;
  return s;
}

/** Таблица листов (HTML): тетрадь, лист, лицо, оборот. */
export function sheetTableHtml(plan) {
  let html = '<table class="sheets"><thead><tr><th>Тетрадь</th><th>Лист</th><th>Лицо</th><th>Оборот</th></tr></thead><tbody>';
  for (const sig of plan.signatures) {
    for (const sh of sig.sheets) {
      html +=
        `<tr><td>${sig.number}</td><td>${sh.inSignature}</td>` +
        `<td>${num(sh.front[0])} / ${num(sh.front[1])}</td><td>${num(sh.back[0])} / ${num(sh.back[1])}</td></tr>`;
    }
  }
  return html + '</tbody></table>';
}
