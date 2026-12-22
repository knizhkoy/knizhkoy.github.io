// Своя снежинка: выбрать, простая или ажурная, — каждый раз новый узор и лист «сложи и вырежи». Всё в браузере.
import { UROVNI, pridumaj, snezhinka, listSlozhi, put, SINIY } from './snezhinka.js';
import { cleanWord, placeWord, wordWidth } from './propisi-bukvy.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('snow');
const view = document.getElementById('snow-view');
const note = document.getElementById('snow-note');
const val = (n) => form.elements[n].value;
const novaya = () => pridumaj(Math.random, val('level'), val('tema') || undefined);
let uzor;

function renew() {
  uzor = novaya();
  note.textContent = '';
  const s = snezhinka(uzor);
  view.innerHTML = `<svg viewBox="-100 -100 200 200" role="img" aria-label="Снежинка: ${UROVNI[val('level')].title.toLowerCase()}"><rect x="-100" y="-100" width="200" height="200" fill="${SINIY}"/><path transform="rotate(90)" fill="#fff" fill-rule="evenodd" d="${[s.vneshniy, ...s.dyry].map(put).join('')}"/></svg>`;
}

async function build(uzory) {
  const { PDFDocument, rgb } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const cvet = (c) => rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
  const doc = await PDFDocument.create();
  doc.setTitle('Снежинка из бумаги: сложи и вырежи');
  for (const u of uzory) {
    const page = doc.addPage([210 * MM, 297 * MM]);
    const { risunok, nadpisi } = listSlozhi(u);
    for (const q of risunok) page.drawSvgPath(q.d, { x: 0, y: 297 * MM, scale: MM, ...(q.fill && { color: cvet(q.fill) }), ...(q.stroke && { borderColor: cvet(q.stroke), borderWidth: q.w, borderDashArray: q.dash }) });
    const slovo = (t, x, y, h, c) => { const w = cleanWord(t, 40); placeWord(w).forEach((g) => page.drawSvgPath(g.d, { x: (x + ((g.x - wordWidth(w) / 2) * h) / 100) * MM, y: (297 - y + h) * MM, scale: (h / 100) * MM, borderColor: c, borderWidth: (h > 2.5 ? 0.45 : 0.28) * (100 / h) })); };
    nadpisi.forEach((q) => slovo(q.t, q.x, q.y, q.size > 4 ? 3.4 : 2.1, cvet('#222222')));
    slovo('книжкой', 186, 291, 2, cvet('#888888'));
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const uzory = [uzor, ...Array.from({ length: Number(val('count')) - 1 }, novaya)];
    savePdf(await build(uzory), uzory.length > 1 ? `Снежинки, ${uzory.length} шт.pdf` : 'Снежинка.pdf', form);
    goal('download', { mode: 'snezhinka', kind: val('level'), pages: uzory.length });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('change', (e) => { if (e.target.name !== 'count') renew(); });
document.getElementById('snow-new').addEventListener('click', renew);
renew();
