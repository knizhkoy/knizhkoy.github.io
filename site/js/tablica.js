// Тренажёр таблицы умножения: выбрать столбцы — получить лист с примерами и лист с ответами. Всё в браузере.
import { makeExamples, placeOf } from './primery.js';
import { placeWord } from './propisi-bukvy.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('drill');
const view = document.getElementById('drill-view');
const note = document.getElementById('drill-note');
let examples = [];

const chosen = () => [...form.querySelectorAll('input[name="n"]:checked')].map((i) => Number(i.value));
const kind = () => form.elements.kind.value;

function renew() {
  const nums = chosen();
  examples = makeExamples(nums, kind());
  note.textContent = nums.length ? '' : 'Отметьте хотя бы одно число.';
  view.innerHTML = nums.length
    ? `<svg viewBox="0 0 210 297" role="img" aria-label="Лист с примерами, ${examples.length} штук"><rect width="210" height="297" fill="#fff"/>` +
      `<text x="15" y="26" font-size="6" fill="#777">Имя</text><path d="M30 27 H110" stroke="#999" stroke-width=".3"/>` +
      examples.map(({ q }, i) => {
        const { x, y } = placeOf(i);
        return `<text x="${x}" y="${y}" font-size="7.4" fill="#222">${q} =</text><path d="M${x + 29} ${y + 1} h11" stroke="#999" stroke-width=".3"/>`;
      }).join('') + '</svg>'
    : '';
}

async function build() {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const doc = await PDFDocument.create();
  doc.setTitle('Таблица умножения: примеры и ответы');
  const font = await doc.embedFont(StandardFonts.Helvetica); // нужны только цифры и знаки; слова — буквами из прописей
  const ink = rgb(0.13, 0.13, 0.13);
  const grey = rgb(0.5, 0.5, 0.5);
  for (const answers of [false, true]) {
    const page = doc.addPage([210 * MM, 297 * MM]);
    const line = (x, y, w) => page.drawLine({ start: { x: x * MM, y: (297 - y) * MM }, end: { x: (x + w) * MM, y: (297 - y) * MM }, thickness: 0.3 * MM, color: grey });
    const word = (t, x, y, h) => placeWord(t).forEach((g) => page.drawSvgPath(g.d, { x: (x + (g.x * h) / 100) * MM, y: (297 - y) * MM, scale: (h / 100) * MM, borderColor: grey, borderWidth: (0.35 * 100) / h }));
    if (answers) word('ОТВЕТЫ', 15, 21, 6);
    else {
      word('ИМЯ', 15, 22, 4.4);
      line(30, 27, 80);
    }
    word('КНИЖКОЙ', 170, 284, 2.4);
    examples.forEach(({ q, a }, i) => {
      const { x, y } = placeOf(i);
      page.drawText(`${q} =`, { x: x * MM, y: (297 - y) * MM, size: 7.4 * MM, font, color: ink });
      if (answers) page.drawText(String(a), { x: (x + 30) * MM, y: (297 - y) * MM, size: 7.4 * MM, font, color: ink });
      else line(x + 29, y + 1, 11);
    });
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!examples.length) return renew();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    savePdf(await build(), `${{ mul: 'Умножение', div: 'Деление', mix: 'Умножение и деление' }[kind()]} — ${chosen().join(', ')}.pdf`, form);
    goal('download', { mode: 'tablica', kind: kind() });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('change', renew);
document.getElementById('drill-new').addEventListener('click', renew);
renew();
