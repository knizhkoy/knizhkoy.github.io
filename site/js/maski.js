// Набор масок: выбрать зверей, размер, крепление и сколько штук — получить один PDF. Всё в браузере.
// Большая маска — лист целиком, поменьше — две половинки на листе А4.
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

// Кто нужен для сказки
const TALES = {
  teremok: ['myshka', 'lyagushka', 'zayac', 'lisa', 'volk', 'medved'],
  kolobok: ['kolobok', 'zayac', 'volk', 'medved', 'lisa'],
  repka: ['sobaka', 'kot', 'myshka'],
  kozlyata: ['koza', 'volk'],
  zimovye: ['korova', 'ovechka', 'porosenok', 'kot', 'petuh', 'volk', 'medved'],
};
const boxes = [...document.querySelectorAll('.pics input[type="checkbox"]')];
const form = document.getElementById('nabor');
const field = (n) => form.elements.namedItem(n);
const total = document.getElementById('nabor-itog');
const note = document.getElementById('nabor-note');
const button = form.querySelector('[type="submit"]');
const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many);
const chosen = () => boxes.filter((b) => b.checked).map((b) => b.value);
const copies = () => Number(field('copies').value);
const big = () => field('size').value === 'big';
const band = () => !big() && field('band').checked; // у большой маски ободок уже на листе

function show() {
  const n = chosen().length * copies();
  const sheets = big() ? n : Math.ceil(n / 2) * (band() ? 2 : 1); // на каждые две маски — лист с двумя ободками
  total.textContent = n ? `${n} ${plural(n, 'маска', 'маски', 'масок')}, ${sheets} ${plural(sheets, 'лист', 'листа', 'листов')} А4` : 'Отметьте зверей ниже или выберите сказку.';
  button.disabled = !n;
  note.textContent = '';
  for (const b of form.querySelectorAll('[data-tale]')) b.setAttribute('aria-pressed', String(String(TALES[b.dataset.tale].slice().sort()) === String(chosen().sort())));
}
const load = async (name) => {
  const r = await fetch(new URL(`../${name.includes('/') ? 'shablony' : 'pdf'}/maski/${name}.pdf`, import.meta.url)); // большие и половинки лежат на сайте, готовые листы – в /pdf/
  if (!r.ok) throw new Error(name);
  return r.arrayBuffer();
};
async function build() {
  const { PDFDocument } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const doc = await PDFDocument.create();
  doc.setTitle('Маски зверей');
  const ears = field('ears').value === 'yes' ? '-ushki' : '';
  if (big()) {
    for (const n of chosen()) {
      const src = await PDFDocument.load(await load(field('ears').value === 'set' ? `maska-${n}` : `bolshie/${n}${ears}`));
      for (let i = 0; i < copies(); i++) doc.addPage((await doc.copyPages(src, [0]))[0]);
    }
    return doc.save();
  }
  const halves = await Promise.all(chosen().map(async (n) => (await doc.embedPdf(await load(`polovinki/${n}${ears}`)))[0]));
  const line = halves.flatMap((h) => Array(copies()).fill(h));
  let page;
  line.forEach((h, i) => {
    if (i % 2 === 0) page = doc.addPage([210 * MM, 297 * MM]);
    page.drawPage(h, { x: 0, y: (i % 2 ? 0 : 148.5) * MM });
  });
  if (band()) {
    const strips = await PDFDocument.load(await load('obodok-dlya-maski'));
    for (let i = 0; i < Math.ceil(line.length / 2); i++) doc.addPage((await doc.copyPages(strips, [0]))[0]);
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  button.disabled = true;
  note.textContent = 'Собираю…';
  try {
    const n = chosen().length * copies();
    savePdf(await build(), `Маски — ${n} ${plural(n, 'штука', 'штуки', 'штук')}.pdf`, form);
    note.textContent = 'Готово. Печатайте в размере 100%.';
    goal('download', { mode: 'maski', kind: `${field('size').value}-${field('ears').value}`, pages: n });
  } catch {
    note.textContent = 'Не получилось. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
for (const b of form.querySelectorAll('[data-tale]')) {
  b.addEventListener('click', () => {
    const set = b.getAttribute('aria-pressed') === 'true' ? [] : TALES[b.dataset.tale];
    for (const box of boxes) box.checked = set.includes(box.value);
    show();
  });
}
// «На выбор» бывает только у большой маски: на половинке ободку нет места
function sizes() {
  const set = field('ears').querySelector('[value="set"]');
  set.hidden = set.disabled = !big();
  if (big()) field('ears').value = 'set';
  else if (field('ears').value === 'set') field('ears').value = 'yes';
  document.getElementById('nabor-band').hidden = big();
}
field('size').addEventListener('change', sizes);
// К ободку нужны маски без ушек
field('band').addEventListener('change', () => {
  if (field('band').checked) field('ears').value = 'no';
});
form.addEventListener('reset', () => setTimeout(() => {
  boxes.forEach((b) => (b.checked = false));
  sizes();
  show();
}));
form.addEventListener('input', show);
form.addEventListener('change', show);
boxes.forEach((b) => b.addEventListener('change', show));
boxes.forEach((b) => (b.checked = false)); // после «назад» браузер может вернуть старые галочки
sizes();
show();
