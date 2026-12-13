// Главная: «Выбрать PDF или фото» сразу на первом экране. Сайт сам ведёт в нужный раздел:
// фото — книжка из листа; PDF до 8 страниц — спросим (книжка-малышка или брошюра);
// до 64 — брошюра; больше — книга из тетрадей. Файл передаётся в раздел внутри браузера.

import { putFiles } from './handoff.js';
import { goal } from './stats.js';

const $ = (id) => document.getElementById(id);
const drop = $('home-drop');
const input = $('home-file');
const choice = $('home-choice');
const note = $('home-note');

const isPdf = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
const isImage = (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name);

/** Сколько страниц в PDF (pdf-lib — только когда файл уже выбран). null — не открылся. */
async function pdfPages(file) {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false });
    return doc.getPageCount();
  } catch {
    return null; // пусть раздел сам объяснит, что не так с файлом
  }
}

async function go(path, files, kind, extra = false) {
  goal('home-file', { kind, to: path });
  const id = await putFiles(files);
  // Хранилище браузера запрещено — раздел попросит выбрать файл ещё раз (метка в адресе, без хранилищ).
  location.href = id ? `${path}#file=${id}${extra ? '&extra=1' : ''}` : `${path}#reselect`;
}

async function onFiles(list) {
  const files = [...list];
  if (!files.length) return;
  choice.hidden = true;
  note.hidden = false;
  note.textContent = 'Открываю файл…';
  const pdf = files.find(isPdf);
  if (!pdf) {
    if (files.some(isImage)) return go('knizhka-iz-lista/', files.filter(isImage), 'images');
    note.textContent = 'Нужен PDF или фото (JPG, PNG). Документ Word сохраните как PDF: «Файл → Сохранить как → PDF».';
    return;
  }
  const extra = files.length > 1; // выбрали несколько — раздел скажет, что взят один PDF
  const pages = await pdfPages(pdf);
  if (pages !== null && pages <= 8) {
    note.hidden = true;
    choice.hidden = false;
    $('home-pages').textContent = String(pages);
    choice.onclick = (e) => {
      const to = e.target.closest('[data-to]');
      if (to) go(to.dataset.to, [pdf], `pdf-${pages}`, extra);
    };
    return;
  }
  go(pages !== null && pages > 64 ? 'kniga-iz-tetradey/' : 'broshyura/', [pdf], `pdf-${pages ?? 'bad'}`, extra);
}

input.addEventListener('change', () => {
  const files = [...input.files];
  input.value = ''; // тот же файл можно выбрать снова
  onFiles(files);
});
['dragenter', 'dragover'].forEach((t) =>
  drop.addEventListener(t, (e) => {
    e.preventDefault();
    drop.classList.add('over');
  }),
);
['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('over')));
drop.addEventListener('drop', (e) => {
  e.preventDefault();
  onFiles(e.dataTransfer.files);
});
