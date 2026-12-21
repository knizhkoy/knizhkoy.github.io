// Альбом раскрасок: отметить картинки и скачать их одним PDF. Всё в браузере.
import { resize } from './razmer.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const boxes = [...document.querySelectorAll('.pics input[type="checkbox"]')];
const bar = document.getElementById('albom');
const count = bar.querySelector('b');
const [load, clear] = bar.querySelectorAll('button');
const note = bar.querySelector('small');
const word = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'лист' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'листа' : 'листов');
let chosen = []; // в том порядке, в каком отмечали

const show = () => {
  bar.hidden = !chosen.length;
  count.textContent = `${chosen.length} ${word(chosen.length)}`;
  note.textContent = '';
};
for (const box of boxes) {
  box.addEventListener('change', () => {
    chosen = chosen.filter((n) => n !== box.value);
    if (box.checked) chosen.push(box.value);
    for (const same of boxes) if (same.value === box.value) same.checked = box.checked;
    show();
  });
}
clear.addEventListener('click', () => {
  chosen = [];
  boxes.forEach((b) => (b.checked = false));
  show();
});
load.addEventListener('click', async () => {
  load.disabled = true;
  note.textContent = 'Собираю…';
  try {
    const { PDFDocument } = await import('pdf-lib');
    const out = await PDFDocument.create();
    out.setTitle('Альбом раскрасок');
    const files = await Promise.all(
      chosen.map(async (n) => {
        const r = await fetch(new URL(`../shablony/raskraski/raskraska-${n}.pdf`, import.meta.url));
        if (!r.ok) throw new Error(n);
        return r.arrayBuffer();
      }),
    );
    for (const f of files) out.addPage((await out.copyPages(await PDFDocument.load(f), [0]))[0]);
    savePdf(await resize(await out.save()), `Мой альбом раскрасок — ${chosen.length} ${word(chosen.length)}.pdf`, bar);
    note.textContent = 'Готово';
    goal('download', { mode: 'raskraski', kind: 'albom', pages: chosen.length });
  } catch (err) {
    note.textContent = err.many ? err.message : 'Не получилось. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    load.disabled = false;
  }
});
show(); // после «назад» браузер может сам вернуть галочки — начинаем с чистого листа
boxes.forEach((b) => (b.checked = false));
