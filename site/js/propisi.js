// Прописи со своим именем: предпросмотр на странице и лист PDF, всё в браузере.
import { cleanWord, placeWord, nameSheet } from './propisi-bukvy.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';
import { showNames } from './spisok.js';
import { sheetsWord } from './words.js';

const form = document.getElementById('name-form');
const input = document.getElementById('name');
const view = document.getElementById('name-view');
const note = document.getElementById('name-note');
const group = () => showNames(form.elements.list, form.querySelector('button'), 'Скачать лист', cleanWord);

function draw() {
  const [first] = group();
  const word = first ?? cleanWord(input.value);
  const lost = [...input.value.trim()].length > [...word].length;
  const long = cleanWord(input.value, 99).length > [...word].length;
  note.textContent = first || !input.value.trim() ? '' : !word ? 'Напишите русскими буквами или цифрами.' : long ? 'Слишком длинно: на лист вошли первые 14 знаков.' : lost ? 'Вошли только русские буквы, цифры и дефис.' : '';
  if (!word) {
    view.innerHTML = '';
    return '';
  }
  const { left, width, rows } = nameSheet(word);
  view.innerHTML =
    `<svg viewBox="0 0 210 297" role="img" aria-label="Пропись: ${word}"><rect width="210" height="297" fill="#fff"/>` +
    rows.map(({ y, h, copies, kind }) =>
      (kind === 'dash' ? `<path d="M${left} ${y} h${width} M${left} ${y + h} h${width}" stroke="#9fc3dd" stroke-width=".3" fill="none"/>` : '') +
      copies.map((x) => placeWord(word).map((g) => `<path transform="translate(${x + (g.x * h) / 100} ${y}) scale(${h / 100})" d="${g.d}" fill="none" stroke="${kind === 'dash' ? '#777' : '#222'}" stroke-width="${((kind === 'dash' ? 0.7 : 1.8) * 100) / h}" stroke-linecap="round" stroke-linejoin="round"${kind === 'dash' ? ` stroke-dasharray="${160 / h} ${200 / h}"` : ''}/>`).join('')).join(''),
    ).join('') + '</svg>';
  return word;
}

/** По листу на каждое слово. */
async function build(words) {
  const { PDFDocument, LineCapStyle, rgb } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const doc = await PDFDocument.create();
  doc.setTitle(words.length > 1 ? `Прописи с именами: ${sheetsWord(words.length)}` : `Пропись: ${words[0]}`);
  let page;
  const write = (text, x, y, h, width, color, dash) => {
    const scale = (h / 100) * MM;
    for (const g of placeWord(text)) {
      page.drawSvgPath(g.d, { x: (x + (g.x * h) / 100) * MM, y: (297 - y) * MM, scale, borderColor: color, borderWidth: (width * 100) / h, borderLineCap: LineCapStyle.Round, ...(dash && { borderDashArray: [160 / h, 200 / h] }) });
    }
  };
  for (const word of words) {
    page = doc.addPage([210 * MM, 297 * MM]);
    const { left, width, rows } = nameSheet(word);
    for (const { y, h, copies, kind } of rows) {
      const dash = kind === 'dash';
      if (dash) for (const at of [y, y + h]) page.drawLine({ start: { x: left * MM, y: (297 - at) * MM }, end: { x: (left + width) * MM, y: (297 - at) * MM }, thickness: 0.3 * MM, color: rgb(0.62, 0.76, 0.87) });
      for (const x of copies) write(word, x, y, h, dash ? 0.7 : 1.8, dash ? rgb(0.47, 0.47, 0.47) : rgb(0.13, 0.13, 0.13), dash);
    }
    write('КНИЖКОЙ', 170, 284, 2.4, 0.25, rgb(0.5, 0.5, 0.5));
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const word = draw();
  if (!word) {
    note.textContent = 'Напишите имя или слово русскими буквами.';
    input.focus();
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const words = group();
    savePdf(await build(words.length ? words : [word]), words.length ? `Прописи — ${sheetsWord(words.length)}.pdf` : `Пропись — ${word}.pdf`, form);
    goal('download', { mode: 'propisi', kind: 'name', pages: words.length || 1 }); // само имя в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('input', draw);
input.addEventListener('focus', () => input.select()); // пример «МАША» не надо стирать вручную
draw();
