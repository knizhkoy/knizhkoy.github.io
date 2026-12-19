// Главная: «Выбрать PDF или фото» сразу на первом экране. После выбора сайт всегда показывает,
// что можно сделать из этого файла, — лучший вариант выделен, человек выбирает сам:
// фото — книжка-малышка (одно фото — ещё и плакат); PDF до 8 стр. — книжка-малышка или брошюра; до 64 — брошюра (или книга);
// больше — книга из тетрадей (или брошюра). Файл передаётся в раздел внутри браузера.

import { putFiles } from './handoff.js';
import { goal } from './stats.js';
import { splitPick } from './pick.js';
import { mountHowAnim } from './anim.js';

const $ = (id) => document.getElementById(id);

// «Как это работает» — анимация на примере; вкладки — книжка-малышка, брошюра, книга.
const howBox = $('how-anim');
if (howBox) {
  let how = mountHowAnim(howBox, howBox.dataset.anim);
  const tabs = document.querySelectorAll('[data-story]');
  tabs.forEach((b) =>
    b.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
      how.destroy();
      how = mountHowAnim(howBox, b.dataset.story);
    }),
  );
}
const drop = $('home-drop');
const input = $('home-file');
const choice = $('home-choice');
const note = $('home-note');

const isPdf = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
const isImage = (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name);

const MINI = { to: 'knizhka-iz-lista/', label: 'Книжку-малышку — 8 маленьких страниц на одном листе' };
const BOOKLET = { to: 'broshyura/', label: 'Брошюру — листы А4 с двух сторон, сложить пополам' };
const BOOK = { to: 'kniga-iz-tetradey/', label: 'Книгу из тетрадей — для сшивания' };

const POSTER = { to: 'kartinka-na-neskolko-listov-a4/', label: 'Плакат — на несколько листов А4, склеить' };

const MERGE = { to: 'foto-v-pdf/', label: 'Один PDF из этих фото' };

/** Сколько страниц в PDF (pdf-lib — только когда файл уже выбран). null — не открылся. */
async function pdfPages(file) {
  try {
    const { PDFDocument } = await import('pdf-lib');
    const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false });
    return doc.getPageCount();
  } catch {
    return null; // раздел сам объяснит, что не так с файлом
  }
}

async function go(path, files, kind, extra = false) {
  goal('home-file', { kind, to: path });
  const id = await putFiles(files);
  // Хранилище браузера запрещено — раздел попросит выбрать файл ещё раз (метка в адресе, без хранилищ).
  location.href = id ? `${path}#file=${id}${extra ? '&extra=1' : ''}` : `${path}#reselect`;
}

/** Показать выбор: первый вариант — рекомендуемый (выделен). */
function offer(text, options, files, kind, extra, hint = '') {
  note.hidden = true;
  $('home-choice-text').textContent = text;
  const actions = $('home-choice-actions');
  actions.innerHTML = '';
  options.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = i === 0 ? 'btn primary' : 'btn';
    b.textContent = o.label;
    b.onclick = () => go(o.to, files, kind, extra);
    actions.append(b);
  });
  $('home-choice-note').textContent = hint;
  $('home-choice-note').hidden = !hint;
  choice.hidden = false;
  actions.querySelector('button').focus();
}

async function onFiles(list) {
  const files = [...list];
  if (!files.length) return;
  choice.hidden = true;
  note.hidden = false;
  note.textContent = 'Открываю файл…';
  const pdf = files.find(isPdf);
  if (!pdf) {
    const images = files.filter(isImage);
    if (!images.length) {
      note.textContent = 'Нужен PDF или фото (JPG, PNG). Документ Word сохраните как PDF: «Файл → Сохранить как → PDF».';
      return;
    }
    const one = images.length === 1;
    return offer(
      one ? 'Выбрано одно фото. Что из него сделать?' : `Выбрано фото: ${images.length}. Что из них сделать?`,
      one ? [POSTER, MINI, { ...MERGE, label: 'PDF из этого фото' }] : images.length > 8 ? [MERGE, { ...MINI, label: 'Книжку-малышку из первых 8' }] : [{ ...MINI, label: 'Сделать книжку-малышку' }, MERGE],
      images,
      'images',
      false,
      one ? '' : 'В книжку-малышку помещается 8 фото. Брошюру и книгу из тетрадей делают из PDF. Документ Word сохраните как PDF: «Файл → Сохранить как → PDF».',
    );
  }
  const extra = files.length > 1; // выбрали несколько — раздел скажет, что взят один PDF
  const pages = await pdfPages(pdf);
  const kind = `pdf-${pages ?? 'bad'}`;
  if (pages === null) return offer('Не получилось посчитать страницы. Что сделать из файла?', [BOOKLET, MINI, BOOK], [pdf], kind, extra);
  if (pages <= 8) return offer(`В файле ${pages} стр. Что из него сделать?`, pages === 1 ? [POSTER, MINI] : [MINI, BOOKLET], [pdf], kind, extra);
  if (pages <= 64) {
    return offer(`В файле ${pages} стр. Лучше всего подойдёт брошюра.`, [BOOKLET, BOOK], [pdf], kind, extra,
      'Книжка-малышка — только до 8 страниц.');
  }
  return offer(`В файле ${pages} стр. Для такой толстой лучше книга из тетрадей.`, [BOOK, { ...BOOKLET, label: 'Всё-таки брошюру (будет толстовата)' }], [pdf], kind, extra);
}

splitPick(input);
input.addEventListener('click', () => import('pdf-lib').catch(() => {})); // грузится, пока человек выбирает файл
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
