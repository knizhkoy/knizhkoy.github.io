// Книжкой — логика страниц-инструментов: книжка из листа, брошюра, книга из тетрадей, плакат из листов А4, фото в PDF, календарь.
// Всё делается в браузере: файл человека никуда не отправляется.

import {
  planBooklet,
  planSignatures,
  planMiniBook8,
  posterPlans,
  parseSignatureSizes,
  parseSheetPairs,
  compareWithPlan,
} from './engine/layouts.js';
import { makeMemo } from './memo.js';
import { sheetTableHtml } from './preview.js';
import { mountHowAnim } from './anim.js';
import { mountLivePreview, mountPosterPreview, mountPagesPreview } from './sheets.js';
import { pdfThumbs, imageThumbs } from './thumbs.js';
import { adviseFormat } from './advice.js';
import { plural, sheetsWord, sidesWord, pagesWord, shortScheme } from './words.js';
import { goal } from './stats.js'; // цели Метрики (если статистика не отключена на странице «Конфиденциальность»)
import { takeFiles } from './handoff.js';
import { splitPick, pickBy, PDF, IMAGES, IOS } from './pick.js';

const main = document.querySelector('main[data-mode]');
const MODE = main.dataset.mode; // 'minibook' | 'booklet' | 'signatures' | 'poster' | 'merge' | 'calendar'
const $ = (id) => document.getElementById(id);
const PAPER_MM = { A4: [297, 210], A3: [420, 297] };
const PAPER_NAME = { A4: 'А4', A3: 'А3' };
const MAX_IMAGES = { poster: 1, merge: 60, calendar: 12 }[MODE] || 8;
const isPdf = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
const upload = $('drop').closest('.start') || $('drop'); // под этим местом — сообщения о загрузке файла

// Сборка PDF (pdf-lib ≈ 0,5 МБ) загружается при первой надобности — страница открывается быстрее.
let composeModule = null;
async function engine() {
  if (!composeModule) composeModule = await import('./engine/compose.js');
  return composeModule;
}

// Шрифт PT Sans — только когда нужны русские надписи (пробный лист, шаблон).
let fontsPromise = null;
function fonts() {
  if (!fontsPromise) {
    const base = new URL('../fonts/', import.meta.url);
    fontsPromise = Promise.all(
      ['PTSans-Regular.ttf', 'PTSans-Bold.ttf'].map(async (f) => {
        const r = await fetch(new URL(f, base));
        if (!r.ok) throw new Error('Не загрузился шрифт — проверьте интернет и попробуйте ещё раз.');
        return r.arrayBuffer();
      }),
    ).catch((e) => {
      fontsPromise = null;
      throw e;
    });
  }
  return fontsPromise;
}

const state = { srcBytes: null, fileName: '', pageCount: 0, pageSizeMm: null, sizesMm: null, images: [], plan: null, thumbs: null };

// «Фото в PDF» — без предпросмотра: порядок виден в списке файлов.
const live = MODE === 'merge' ? { update() {}, reset() {} } : ({ poster: mountPosterPreview, calendar: mountPagesPreview }[MODE] || mountLivePreview)($('preview'));

/** Миниатюры страниц для предпросмотра — свои у каждого файла; старые забываем. */
function setThumbs(next) {
  if (state.thumbs) state.thumbs.destroy();
  state.thumbs = next;
}

/** Забыть загруженный файл: после ошибки на экране не должен остаться прошлый — его скачали бы по ошибке. */
function resetFile() {
  setThumbs(null);
  Object.assign(state, { srcBytes: null, fileName: '', pageCount: 0, pageSizeMm: null, sizesMm: null, images: [], plan: null });
  forgetDownload();
  renderImages();
  $('file-info').hidden = true;
  document.querySelectorAll('[data-after-file]').forEach((el) => (el.hidden = true));
  document.querySelectorAll('[data-before-file]').forEach((el) => (el.hidden = false));
  if (MODE === 'calendar') render(); // календарь без фото — тоже календарь
}

/* ---------- сообщения и занятость ---------- */

/** Сообщение — рядом с тем местом, где человек нажал, и обязательно на экране. */
function showNear(el, after) {
  after.after(el);
  el.hidden = false;
  el.scrollIntoView({ block: 'nearest' });
}

const resultHead = () => $('result').querySelector('h2');

/** Книжка готова — сразу показываем её: сама она ниже экрана, и казалось, что сайт не сработал. */
function reveal() {
  resultHead().focus({ preventScroll: true });
  $('result').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function showError(msg, after = upload) {
  const raw = String(msg);
  const el = $('error');
  // Наши сообщения — по-русски; техническое (из библиотеки, по-английски) — заменяем понятным.
  // Нет сети, а нужная часть сайта ещё не сохранена на устройстве, — так и говорим.
  const offline = /failed to fetch|dynamically imported module|importing a module script failed|load failed|networkerror/i.test(raw);
  el.textContent = /[а-яё]/i.test(raw)
    ? raw
    : offline
      ? 'Нет связи с интернетом, а эта часть сайта ещё не сохранена на устройстве. Подключитесь к интернету и попробуйте снова.'
      : 'Не получилось собрать файл — в PDF что-то необычное. Сохраните его заново («Печать → Сохранить как PDF») ' +
        `и загрузите снова. Не поможет — напишите в Telegram @knizhkoy_bot. (Техническая причина: ${raw})`;
  showNear(el, after);
  // Имена файлов в Метрику не передаём: в сообщениях они стоят в «кавычках-ёлочках».
  goal('error', { mode: MODE, text: raw.replace(/«[^»]*»/g, '«…»').slice(0, 120) });
}
function clearError() {
  $('error').hidden = true;
}
let busyCount = 0;
function setBusy(on, text = '', after = upload) {
  busyCount += on ? 1 : -1;
  const busy = busyCount > 0;
  document.querySelectorAll('[data-action]').forEach((b) => (b.disabled = busy));
  const st = $('status');
  st.textContent = busy ? text : '';
  if (on) showNear(st, after);
  else st.hidden = !busy;
}

/* ---------- загрузка файлов ---------- */

function baseName(name) {
  const b = (name || 'книжка').replace(/\.[^.]+$/, '').slice(0, 60) || 'книжка';
  return /^\d+$/.test(b) ? { poster: 'плакат', merge: 'фото' }[MODE] || 'книжка' : b; // галерея Android отдаёт вместо имени номер: 999.jpg
}

// Номер последнего выбора файла: если пока открывался пример, человек выбрал свой файл,
// запоздавший пример не должен его заменить (и наоборот).
let loadSeq = 0;

async function loadPdf(bytes, name, seq, near) {
  clearError();
  setBusy(true, 'Открываю файл…', near);
  try {
    const { loadSource, spreadLayout, pageSizeMm } = await engine();
    const doc = await loadSource(bytes);
    if (seq !== undefined && seq !== loadSeq) return false; // уже выбрали другой файл
    const pages = doc.getPages();
    if (MODE === 'minibook' && pages.length > 8) {
      throw new Error(`В книжке из одного листа 8 страниц, а в файле ${pages.length}. Для толстой книжки — «Брошюра».`);
    }
    // Видимый размер каждой страницы (обрезной формат, с поворотом). Основной размер книги —
    // самый частый (альбомные среди книжных при сборке поворачиваются набок), см. spreadLayout.
    const sizes = pages.map(pageSizeMm);
    const base = spreadLayout(sizes, Infinity, Infinity).base;
    const distinct = new Set(sizes.map((s) => `${s[0]}×${s[1]}`)).size;
    forgetDownload();
    if ($('check-pages')) $('check-pages').value = String(pages.length); // сверка — для нового файла
    state.srcBytes = bytes;
    state.fileName = name;
    state.pageCount = pages.length;
    state.pageSizeMm = base;
    state.sizesMm = sizes;
    state.images = [];
    setThumbs(pdfThumbs(bytes, MODE === 'poster' ? { size: 900 } : {})); // миниатюры для предпросмотра — по мере надобности
    live.reset();
    renderImages();
    if (MODE === 'signatures') {
      autoPaper();
      try {
        buildPlan();
      } catch {
        $('sig-auto').checked = true; // своя схема тетрадей была для прошлого файла
      }
    }
    $('file-info').textContent =
      `Файл «${name}»: ${pages.length} стр., ` +
      (distinct > 1 ? `страницы разного размера (основной ${base[0]}×${base[1]} мм).` : `страница ${base[0]}×${base[1]} мм.`);
    if (MODE === 'poster' && pages.length > 1) $('file-info').textContent += ' Для плаката взята первая страница.';
    $('file-info').hidden = false;
    showSteps();
    render();
    return true;
  } finally {
    setBusy(false);
  }
}

/** Фото с телефона: поворот по EXIF, уменьшение до разумного размера, JPEG. */
async function normalizeImage(file) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`Не получается открыть «${file.name}». Если это фото с iPhone (HEIC) — сохраните его как JPG или сделайте скриншот.`);
  }
  // Плакат крупный — картинку бережём: 16 млн точек, больше браузер айфона не рисует.
  // «Фото в PDF»: 2000 точек — текст документа читается, а файл не тяжёлый.
  const long = MODE === 'merge' || MODE === 'calendar' ? 2000 : 1800;
  const k = Math.min(1, MODE === 'poster' ? Math.sqrt(16e6 / (bmp.width * bmp.height)) : long / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', MODE === 'merge' ? 0.82 : 0.9));
  return { name: file.name, bytes: new Uint8Array(await blob.arrayBuffer()), url: URL.createObjectURL(blob), w: canvas.width, h: canvas.height };
}

/** PDF в списке «Фото в PDF»: проверяем, что открывается, и считаем страницы; миниатюра — первая страница. */
async function pdfItem(f) {
  const bytes = await f.arrayBuffer();
  const { loadSource } = await engine();
  try {
    const pages = (await loadSource(bytes.slice(0))).getPageCount();
    return { name: f.name, pdf: bytes, pages, url: null, thumbs: pdfThumbs(bytes, { size: 240 }) };
  } catch (e) {
    throw new Error(`«${f.name}»: ${e.message}`);
  }
}

async function loadImages(files, near) {
  clearError();
  setBusy(true, 'Готовлю картинки…', near);
  try {
    // Картинки добавляются к уже выбранным: с телефона их часто выбирают по одной.
    // Неоткрывшаяся (например, HEIC) место не занимает — берём следующие, пока есть место.
    if (MODE === 'poster') state.images.splice(0).forEach((im) => URL.revokeObjectURL(im.url)); // новая картинка вместо прошлой
    const room = Math.max(0, MAX_IMAGES - state.images.length);
    const added = [];
    let failed = null;
    let used = 0;
    for (const f of files) {
      if (added.length >= room) break;
      used++;
      try {
        added.push(MODE === 'merge' && isPdf(f) ? await pdfItem(f) : await normalizeImage(f));
      } catch (e) {
        failed = failed || e; // остальные картинки всё равно добавляем
      }
    }
    if (!added.length && failed) throw failed; // ни одна новая не открылась — пусть onFiles решит, что убрать
    state.images = [...state.images, ...added];
    if (state.images.length) await rebuildFromImages();
    const place = near === upload ? resultHead() : near;
    if (failed) showError(failed.message, place);
    else if (files.length > used) {
      showError(MODE === 'poster' ? 'Плакат делается из одной картинки — взята первая.' : MODE === 'merge' ? `В один файл — до ${MAX_IMAGES} файлов, лишние не добавлены.` : `В книжку помещается ${MAX_IMAGES} картинок — лишние не добавлены. Убрать картинку — крестик под ней.`, place);
    }
  } finally {
    setBusy(false);
  }
}

async function rebuildFromImages() {
  if (MODE === 'calendar') {
    $('file-info').textContent = `Фото: ${state.images.length} из 12. Первое — на календарь на год и на январь, дальше — по месяцам. Порядок меняют стрелки.`;
    $('file-info').hidden = false;
    renderImages();
    render();
    return;
  }
  if (MODE === 'merge') {
    // Файл собирается по кнопке «Скачать»: из 30 фото — это секунды, не на каждое движение стрелкой.
    forgetDownload();
    Object.assign(state, { srcBytes: null, fileName: state.images[0].name, sizesMm: null, pageSizeMm: null });
    state.pageCount = state.images.reduce((s, im) => s + (im.pages || 1), 0);
    $('file-info').textContent = `Файлов: ${state.images.length}. Порядок меняют стрелки под картинками.`;
    $('file-info').hidden = false;
    renderImages();
    showSteps();
    render();
    return;
  }
  const { imagesToPdf } = await engine();
  state.srcBytes = await imagesToPdf(state.images.map((im) => ({ type: 'jpg', bytes: im.bytes })));
  forgetDownload();
  const name = MODE === 'poster' ? state.images[0].name : 'книжка из картинок';
  if (!state.thumbs || state.fileName !== name) live.reset(); // до этого был PDF
  setThumbs(imageThumbs(state.images));
  state.fileName = name;
  state.pageCount = state.images.length;
  state.pageSizeMm = null;
  state.sizesMm = null;
  $('file-info').textContent = MODE === 'poster'
    ? `Картинка «${name}»: ${state.images[0].w}×${state.images[0].h} точек.`
    : `Картинок: ${state.images.length} из ${MAX_IMAGES}. Первая — обложка, порядок меняют стрелки.`;
  $('file-info').hidden = false;
  renderImages();
  showSteps();
  render();
}

function renderImages() {
  const ul = $('images');
  if (!ul) return;
  ul.innerHTML = '';
  state.images.forEach((im, i) => {
    const li = document.createElement('li');
    li.innerHTML =
      `<img alt="">${im.pdf ? `<small class="cap">PDF, ${im.pages} стр.</small>` : MODE === 'minibook' && i === 0 ? '<small class="cap">обложка</small>' : ''}<div class="row"><button type="button" data-dir="-1" aria-label="Картинку ${i + 1} — на место раньше">←</button><span>${i + 1}</span>` +
      `<button type="button" data-dir="1" aria-label="Картинку ${i + 1} — на место позже">→</button></div><button type="button" class="del" aria-label="Убрать картинку ${i + 1}">✕ убрать</button>`;
    const img = li.querySelector('img');
    if (im.url) img.src = im.url;
    else im.thumbs?.get(1).then((url) => url && (im.url = img.src = url));
    const [prev, next, del] = li.querySelectorAll('button');
    prev.disabled = i === 0;
    next.disabled = i === state.images.length - 1;
    prev.onclick = () => moveImage(i, -1);
    next.onclick = () => moveImage(i, 1);
    del.onclick = () => removeImage(i);
    ul.append(li);
  });
  ul.hidden = state.images.length === 0;
  $('add-photo').hidden = ul.hidden || state.images.length === MAX_IMAGES;
  if ($('add-pdf')) $('add-pdf').hidden = $('add-photo').hidden;
}

async function removeImage(i) {
  clearError();
  const [gone] = state.images.splice(i, 1);
  if (gone) gone.thumbs ? gone.thumbs.destroy() : URL.revokeObjectURL(gone.url);
  if (state.images.length) await rebuildFromImages();
  else {
    resetFile();
    $('drop').scrollIntoView({ block: 'center' });
  }
}

async function moveImage(i, d) {
  const j = i + d;
  [state.images[i], state.images[j]] = [state.images[j], state.images[i]];
  await rebuildFromImages();
  // Фокус остаётся на той же картинке — её можно двигать дальше с клавиатуры.
  const li = $('images') && $('images').children[j];
  const again = li && li.querySelector(`[data-dir="${d}"]`);
  (again && !again.disabled ? again : li && li.querySelector('[data-dir]:not([disabled])'))?.focus();
}

const onScreen = (el) => {
  const r = el && el.getBoundingClientRect();
  return !!r && r.height > 0 && r.top < innerHeight && r.bottom > 0;
};

async function onFiles(fileList, { extra = false } = {}) {
  clearError();
  const files = [...fileList];
  if (!files.length) return;
  const seq = ++loadSeq;
  // Добавляют фото из списка под книжкой — он уже перед глазами: сообщения там же, страницу не прокручиваем.
  const adding = onScreen($('images'));
  const near = adding ? $('images') : upload;
  try {
    if (MODE === 'merge') {
      const usable = files.filter((f) => isPdf(f) || f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
      if (!usable.length) throw new Error('Нужны фото (JPG, PNG) или PDF. Документ Word сохраните как PDF: «Файл → Сохранить как → PDF».');
      await loadImages(usable, near);
      goal('file', { mode: MODE, type: 'mix', files: usable.length });
      if (adding) return;
      reveal();
      return;
    }
    if (state.fileName === SAMPLES.signatures[1]) $('sig-max').value = '16'; // после примера — обычная толщина тетрадей
    const pdf = MODE === 'calendar' ? null : files.find(isPdf); // в календарь — только фото
    if (pdf) {
      if (!(await loadPdf(await pdf.arrayBuffer(), pdf.name, seq, near))) return; // пока открывался, выбрали другой
      goal('file', { mode: MODE, type: 'pdf', pages: state.pageCount });
      if (pdf.size > 150 * 1024 * 1024) showError('Файл больше 150 МБ — на слабом компьютере или телефоне может не хватить памяти.', resultHead());
      else if (extra || files.length > 1) {
        // Выбрали несколько файлов — честно говорим, какой взят.
        $('file-info').textContent += ' Выбрано несколько файлов — взят этот PDF, остальные не используются.';
      }
    } else if (MODE === 'minibook' || MODE === 'poster' || MODE === 'calendar') {
      const images = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
      if (!images.length) {
        if (MODE === 'calendar') throw new Error('Для календаря нужны фото (JPG, PNG).');
        throw new Error('Нужен PDF или фотографии (JPG, PNG). Документ Word сохраните как PDF: «Файл → Сохранить как → PDF».');
      }
      await loadImages(images, near);
      goal('file', { mode: MODE, type: 'images' });
      if (adding) return;
    } else {
      throw new Error('Нужен файл PDF. Если у вас документ Word — откройте его и выберите «Файл → Сохранить как → PDF».');
    }
    reveal();
  } catch (e) {
    if (seq !== loadSeq) return; // ошибка от уже заменённого выбора — не показываем
    // Выбранные раньше фото не теряем; прошлый PDF убираем — его скачали бы вместо нового.
    if (!state.images.length) resetFile();
    showError(e.message || String(e), near);
  }
}

/* ---------- план и результат ---------- */

function showSteps() {
  document.querySelectorAll('[data-after-file]').forEach((el) => (el.hidden = false));
  // Пример-анимация больше не нужна: ниже — предпросмотр по своему файлу.
  document.querySelectorAll('[data-before-file]').forEach((el) => (el.hidden = true));
}

function paper() {
  return MODE === 'minibook' ? 'A4' : $('paper').value;
}

/** Книга дизайнера: если разворот не помещается на А4, сразу предлагаем А3. */
function autoPaper() {
  if (!state.pageSizeMm) return;
  const [w, h] = state.pageSizeMm;
  const fitsA4 = 2 * w <= 297.5 && h <= 210.5;
  $('paper').value = fitsA4 ? 'A4' : 'A3';
}

/** Настройки тетрадей, выбранные на странице, — одни и те же для раскладки и для сверки схемы. */
function signatureOptions() {
  const blanks = $('blanks') ? $('blanks').value : 'end';
  if ($('sig-manual').checked && $('sig-sizes').value.trim()) return { sizes: parseSignatureSizes($('sig-sizes').value), blanks };
  return { maxPages: Number($('sig-max').value), blanks };
}

function buildPlan() {
  const n = state.pageCount;
  const blanks = $('blanks') ? $('blanks').value : 'end';
  if (MODE === 'minibook') return planMiniBook8(n, { blanks });
  if (MODE === 'booklet') return planBooklet(n, { blanks });
  return planSignatures(n, signatureOptions());
}

/** Предупреждение о масштабе — до сборки файла. */
function scaleWarning() {
  if (MODE === 'minibook' || !state.pageSizeMm) return null;
  const [w, h] = state.pageSizeMm;
  const [W, H] = PAPER_MM[paper()];
  const k = Math.min(1, W / 2 / w, H / h);
  if (k > 0.998) return null;
  const p = paper();
  const pct = Math.round(k * 100);
  if (p === 'A4' && Math.abs(w - 210) <= 3 && Math.abs(h - 297) <= 3) {
    return `Страницы А4 уменьшены до А5 (${pct}%) — так и должно быть. Нужна книжка А4 — выберите в настройках бумагу А3.`;
  }
  return `Страницы ${w}×${h} мм не помещаются на половину листа ${PAPER_NAME[p]} — уменьшены до ${pct}%.`;
}

function sidesCount() {
  if (MODE === 'minibook') return 1;
  return MODE === 'poster' ? state.plan.sheetCount : state.plan.sheetCount * 2;
}

/** Плакат: размеры на выбор — под пропорции своей картинки; сначала около четырёх листов. */
function renderPoster() {
  const im = state.images[0];
  const plans = posterPlans(...(im ? [im.w, im.h] : state.sizesMm[0]));
  const cm = (p) => `${Math.round(p.w / 10)}×${Math.round(p.h / 10)} см`;
  const select = $('poster-size');
  const wanted = Number(select.value) || 4;
  select.replaceChildren(...plans.map((p) => new Option(`${cm(p)} — ${sheetsWord(p.sheetCount)}`, p.sheetCount)));
  const plan = (state.plan = plans.find((p) => p.sheetCount >= wanted) || plans[plans.length - 1]);
  select.value = plan.sheetCount;
  $('summary').textContent = `Плакат ${cm(plan)}: ${sheetsWord(plan.sheetCount)} А4, печать с одной стороны.`;
  // Меньше 60 точек на дюйм — вблизи видно квадратики. PDF обычно чёткий в любом размере.
  $('warnings').innerHTML = im && im.w / (plan.w / 25.4) < 60
    ? '<li>Картинка маловата для такого плаката: вблизи будет размыто. Возьмите картинку крупнее или меньше листов.</li>'
    : '';
  live.update({ plan, thumbs: state.thumbs });
  $('sides').textContent = sheetsWord(plan.sheetCount);
  updatePrice();
}

/** Календарь: собирается сразу (и без фото); на экране — его листы. */
let calSeq = 0;
async function buildCalendar() {
  const [regular, bold] = await fonts();
  const { makeCalendar } = await import('./engine/calendar.js');
  return makeCalendar({ fontBytes: regular, boldBytes: bold, year: 2027, kind: $('cal-kind').value, photos: state.images.map((im) => im.bytes) });
}
async function renderCalendar() {
  const seq = ++calSeq;
  const year = $('cal-kind').value === 'year';
  state.plan = { kind: 'calendar', sheetCount: year ? 1 : 12 };
  state.srcBytes = null;
  forgetDownload();
  $('summary').textContent = year ? 'Календарь на 2027 год — один лист А4.' : 'Календарь на 2027 год — 12 листов А4, по месяцу на лист.';
  try {
    const bytes = await buildCalendar();
    if (seq !== calSeq) return; // пока собирался, поменяли фото или вид
    state.srcBytes = bytes;
    setThumbs(pdfThumbs(bytes, { size: 760 }));
    live.update({ count: state.plan.sheetCount, thumbs: state.thumbs });
  } catch (e) {
    if (seq === calSeq) showError(e.message || String(e), resultHead());
  }
}

function render() {
  if (MODE === 'calendar') {
    shareFile = null;
    return renderCalendar();
  }  if (!state.pageCount) return;
  shareFile = null; // настройки или файл другие — для «Поделиться» соберём заново
  if (MODE === 'poster') return renderPoster();
  if (MODE === 'merge') {
    state.plan = { kind: 'merge' };
    const bytes = state.images.reduce((s, im) => s + (im.pdf || im.bytes).byteLength, 0);
    const size = bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} КБ` : `${(bytes / 1048576).toFixed(1).replace('.', ',')} МБ`;
    $('summary').textContent = `${pagesWord(state.pageCount)} в одном PDF, около ${size}.`;
    return;
  }  const box = $('result-body');
  try {
    state.plan = buildPlan();
  } catch (e) {
    // Схему тетрадей ещё допечатывают: прошлая раскладка бледнеет, но остаётся на месте — страница не прыгает.
    state.plan = null;
    box.inert = true;
    $('plan-error').textContent = e.message || String(e);
    $('plan-error').hidden = false;
    return;
  }
  $('plan-error').hidden = true;
  box.inert = false;
  const plan = state.plan;
  const p = paper();

  const pages = pagesWord(plan.pageCount);
  const sheets = `${sheetsWord(plan.sheetCount)} ${PAPER_NAME[p]}`;
  let summary;
  if (MODE === 'minibook') summary = `${pages} на одном листе А4, печать с одной стороны.`;
  else if (MODE === 'booklet') summary = `${pages}, ${sheets}, печать с двух сторон.`;
  else summary = `${plural(plan.signatures.length, 'тетрадь', 'тетради', 'тетрадей')} (${shortScheme(plan.signatureSizes)}), ${sheets}.`;
  if (plan.blankPages > 0) summary += ` Пустых страниц: ${plan.blankPages}.`;
  $('summary').textContent = summary;
  $('blanks').closest('.field').hidden = !plan.blankPages; // нет пустых страниц — нечего и спрашивать

  const warnings = [...plan.warnings];
  const sw = scaleWarning();
  if (sw) warnings.push(sw);
  // Повёрнутые набок, уменьшенные отдельно и маленькие страницы — тем же расчётом, что и сборка.
  // В книжке из листа каждая страница вписывается в свою клетку, там это не нужно.
  let lay = null;
  if (MODE !== 'minibook' && state.sizesMm && composeModule) {
    const [W, H] = PAPER_MM[p];
    lay = composeModule.spreadLayout(state.sizesMm, W / 2, H);
    warnings.push(...composeModule.layoutNotes(lay));
  }
  $('warnings').innerHTML = '';
  for (const w of warnings) {
    const li = document.createElement('li');
    li.textContent = w;
    $('warnings').append(li);
  }

  // Предпросмотр по своему файлу: листы для печати и готовая книжка, с миниатюрами страниц.
  live.update({
    mode: MODE,
    plan,
    paper: p,
    sizes: state.images.length ? state.images.map((im) => [im.w, im.h]) : state.sizesMm,
    lay,
    thumbs: state.thumbs,
  });
  if ($('table')) $('table').innerHTML = sheetTableHtml(plan);

  $('memo').value = makeMemo({
    plan,
    fileName: outName('main'),
    paper: p,
    flip: $('flip') ? $('flip').value : 'short',
    color: $('color').value === 'color',
    guides: $('guides') ? $('guides').checked : true,
  });
  $('sides').textContent = sidesWord(sidesCount());
  updatePrice();
  if ($('check-pages') && !$('check-pages').value) $('check-pages').value = String(state.pageCount);
}

function updatePrice() {
  if (!state.plan || !$('price')) return;
  const price = Math.max(0, Number($('price').value) || 0);
  const copies = Math.max(1, Math.round(Number($('copies').value) || 1));
  const total = sidesCount() * price * copies;
  $('total').textContent = `${total.toLocaleString('ru-RU')} ₽`;
}

/* ---------- скачивание ---------- */

function outName(kind) {
  const b = baseName(state.fileName);
  if (MODE === 'calendar') return `календарь_2027${$('cal-kind').value === 'year' ? '' : '_по_месяцам'}.pdf`;
  if (MODE === 'merge') return state.images.length > 1 ? `документ_${state.pageCount}_стр.pdf` : `${b}.pdf`;
  return {
    main: `${b}_для_печати.pdf`,
    fronts: `${b}_1_лицевые.pdf`,
    backs: `${b}_2_обороты.pdf`,
  }[kind];
}

let lastUrl = null;
let shareFile = null; // собранный PDF для «Поделиться»

/** Новый файл — прошлый результат забываем: «Открыть файл» не должна отдавать старую брошюру. */
function forgetDownload() {
  const open = $('open-last');
  if (open) {
    open.hidden = true;
    open.removeAttribute('href');
  }
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = null;
  $('ios-file')?.remove();
}

/**
 * Айфон не скачивает PDF, а открывает его вместо страницы — сайт с книжкой пропадает (проверено 19.12.2026).
 * Поэтому открываем меню айфона: там «Сохранить в Файлах» и «Напечатать». Меню закрыли или файл собирался
 * долго и Safari ждёт нового нажатия — остаётся кнопка.
 */
function saveOnIphone(file, near) {
  $('ios-file')?.remove();
  const box = document.createElement('p');
  box.id = 'ios-file';
  box.className = 'info';
  box.innerHTML = '<strong>Файл готов.</strong> В меню айфона выберите «Сохранить в Файлах» или «Напечатать».<button class="btn" type="button">Открыть меню ещё раз</button>';
  const open = () => navigator.share({ files: [file] }).catch(() => {});
  box.querySelector('button').onclick = open;
  showNear(box, near);
  open();
}

function saveBytes(bytes, name, near, type = 'application/pdf') {
  const blob = new Blob([bytes], { type });
  if (lastUrl) URL.revokeObjectURL(lastUrl);
  lastUrl = URL.createObjectURL(blob);
  const file = new File([blob], name, { type });
  if (IOS && navigator.canShare?.({ files: [file] })) {
    saveOnIphone(file, near);
    return lastUrl; // «Открыть файл» не нужна: просмотр есть в меню айфона
  } else {
    const a = document.createElement('a');
    a.href = lastUrl;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
  }
  const open = $('open-last');
  if (open) {
    open.href = lastUrl;
    open.hidden = type !== 'application/pdf';
  }
  return lastUrl;
}

/** PDF для печати: main — целиком, fronts и backs — отдельно лицевые и обороты. */
async function build(kind) {
  const c = await engine();
  if (!state.plan) throw new Error('Схема тетрадей с ошибкой — поправьте её в настройках.');
  if (MODE === 'calendar') return state.srcBytes || buildCalendar();
  if (MODE === 'merge') return c.mergeToPdf(state.images, { page: $('page-size').value });
  if (MODE === 'poster') return (await c.composePoster(state.srcBytes, state.plan)).bytes;
  if (MODE === 'minibook') return (await c.composeMiniBook8(state.srcBytes, state.plan, { guides: $('guides').checked })).bytes;
  const opts = { paper: paper(), flip: $('flip').value };
  if (kind === 'fronts') opts.faces = 'front';
  if (kind === 'backs') Object.assign(opts, { faces: 'back', reverseBacks: $('reverse-backs').checked });
  return (await c.composeSpreads(state.srcBytes, state.plan, opts)).bytes;
}

/** Отправить готовый PDF через меню телефона: себе в мессенджер, в копицентр, на принтер. */
async function sharePdf(btn) {
  const near = btn.closest('.actions');
  clearError();
  try {
    if (!shareFile) {
      setBusy(true, 'Собираю файл…', near);
      try {
        shareFile = new File([await build('main')], outName('main'), { type: 'application/pdf' });
      } finally {
        setBusy(false);
      }
    }
    await navigator.share({ files: [shareFile] });
    goal('download', { mode: MODE, kind: 'share', pages: state.pageCount });
    showSaveSite('main');
  } catch (e) {
    if (e.name === 'AbortError') return; // меню закрыли
    if (e.name === 'NotAllowedError') {
      // Большой файл собирался долго, и браузер просит нажать ещё раз — файл уже готов.
      $('status').textContent = 'Файл готов. Нажмите «Поделиться PDF» ещё раз.';
      showNear($('status'), near);
    } else showError(e.message || String(e), near);
  }
}

async function download(kind, btn) {
  const near = btn.closest('.actions');
  clearError();
  if (kind === 'template' && !$('tpl-title').value.trim() && !$('tpl-author').value.trim()) {
    // Ничего не вписали — отдаём готовый файл (30 КБ): сборка на месте тянет больше мегабайта, на телефоне это 7 секунд.
    const file = $('tpl-theme').selectedOptions[0].dataset.file;
    const url = `../shablony/${file}`;
    if (IOS) {
      const r = await fetch(url).catch(() => null);
      if (!r?.ok) return showError('Шаблон не загрузился — проверьте интернет и попробуйте ещё раз.', near);
      saveBytes(await r.arrayBuffer(), file, near);
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = '';
      a.click();
    }
    goal('download', { mode: MODE, kind, theme: $('tpl-theme').value });
    showSaveSite(kind);
    return;
  }
  setBusy(true, 'Собираю файл…', near);
  try {
    const c = await engine();
    if (kind === 'test') {
      const [regular] = await fonts();
      saveBytes(await c.composeDuplexTestSheet({ fontBytes: regular, paper: paper(), flip: $('flip').value }), 'пробный_лист.pdf', near);
      goal('download', { mode: MODE, kind });
      return;
    }
    if (kind === 'template') {
      const [regular, boldFont] = await fonts();
      const { makeMiniBookTemplate, THEMES } = await import('./engine/templates.js');
      const theme = $('tpl-theme') ? $('tpl-theme').value : 'pustoy';
      const tpl = await makeMiniBookTemplate({
        fontBytes: regular,
        boldBytes: boldFont,
        theme,
        title: $('tpl-title').value.trim() || undefined, // пусто — название темы
        author: $('tpl-author').value.trim(),
      });
      const { bytes } = await c.composeMiniBook8(tpl, planMiniBook8(8), { guides: true });
      saveBytes(bytes, (THEMES[theme] || THEMES.pustoy).file, near);
      goal('download', { mode: MODE, kind, theme });
      showSaveSite(kind);
      return;
    }
    saveBytes(await build(kind), outName(kind === 'fronts' || kind === 'backs' ? kind : 'main'), near);
    goal('download', { mode: MODE, kind, pages: state.pageCount });
    showSaveSite(kind);
  } catch (e) {
    showError(e.message || String(e), near);
  } finally {
    setBusy(false);
  }
}

/* ---------- «Пригодится ещё? Сохраните сайт» — после удачного скачивания ---------- */

const SITE_URL = 'https://книжкой.рф/';

function showSaveSite(kind) {
  // Ставим у главной кнопки «Скачать файл для печати», если она видна (а не в свёрнутом разделе
  // «лицевые/обороты»); иначе — у нажатой (например, «Скачать шаблон»).
  const main = document.querySelector('[data-action="main"]');
  const btn = main && main.offsetParent !== null ? main : document.querySelector(`[data-action="${kind}"]`);
  const place = $('ios-file') || (btn && (btn.closest('.actions') || btn.parentElement)); // айфон: сначала — «Файл готов»
  if (!place) return;
  if ($('save-site')) {
    if (place.nextElementSibling !== $('save-site')) place.after($('save-site'));
    return;
  }
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua);
  const parts = [
    '<p><strong>Пригодится ещё — к следующей сессии или проекту?</strong> Сохраните сайт, чтобы потом не искать.</p>',
    '<div class="actions">',
  ];
  if (navigator.share) parts.push('<button class="btn primary" type="button" data-save="share">Отправить себе или в заметки</button>');
  if (window.knizhkoyInstall) parts.push('<button class="btn" type="button" data-save="install">Установить как приложение</button>');
  parts.push('<button class="btn" type="button" data-save="copy">Скопировать ссылку</button>');
  if (!navigator.share && matchMedia('(hover: hover)').matches) parts.push(`<small>или в закладки: ${/Mac/.test(ua) ? '⌘' : 'Ctrl'}+D</small>`);
  if (ios) parts.push('<small>На iPhone: «Поделиться» → «На экран „Домой“» — появится значок.</small>');
  parts.push('<a href="https://vk.ru/knizhkoy" target="_blank" rel="noopener" data-save="vk">Группа ВКонтакте — напомним перед сессией</a>');
  parts.push('</div>');
  const box = document.createElement('div');
  box.id = 'save-site';
  box.className = 'save-site';
  box.innerHTML = parts.join('');
  box.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-save]');
    if (!b) return;
    const how = b.dataset.save;
    goal('save-site', { how, mode: MODE });
    if (how === 'share') {
      try {
        await navigator.share({ title: 'Книжкой — распечатать книжкой', text: 'Сайт, чтобы распечатать PDF книжкой: книжка-малышка, брошюра, книга', url: SITE_URL });
      } catch {
        /* закрыли меню «Поделиться» */
      }
    } else if (how === 'copy') {
      navigator.clipboard.writeText(SITE_URL).then(
        () => (b.textContent = 'Скопировано ✓'),
        () => (b.textContent = SITE_URL),
      );
    } else if (how === 'install' && window.knizhkoyInstall) {
      window.knizhkoyInstall.prompt();
      window.knizhkoyInstall = null;
      b.hidden = true;
    }
  });
  place.after(box);
}

// Браузер может разрешить установку позже (уже после скачивания) — тогда добавляем кнопку в готовый блок.
addEventListener('beforeinstallprompt', () =>
  setTimeout(() => {
    const box = $('save-site');
    if (!box || !window.knizhkoyInstall || box.querySelector('[data-save="install"]')) return;
    const b = document.createElement('button');
    b.className = 'btn';
    b.type = 'button';
    b.dataset.save = 'install';
    b.textContent = 'Установить как приложение';
    box.querySelector('.actions').prepend(b);
  }),
);

/* ---------- сверка своей схемы и подсказка формата (книга из тетрадей) ---------- */

function runCheck() {
  const out = $('check-result');
  out.innerHTML = '';
  try {
    const pages = Math.round(Number($('check-pages').value));
    if (!(pages >= 1)) throw new Error('Укажите, сколько страниц в книге.');
    const sizesText = $('check-sizes').value.trim();
    // Своя схема тетрадей в поле сверки — по ней; иначе — как в раскладке выше (те же тетради и пустые страницы).
    const plan = planSignatures(pages, sizesText ? { sizes: parseSignatureSizes(sizesText), blanks: signatureOptions().blanks } : signatureOptions());
    const pairs = parseSheetPairs($('check-text').value);
    if (!pairs.length) throw new Error('Не нашёл ни одной пары вида «16/1». Вставьте схему как в тетради: «1 лист (лицо) — 16/1».');
    const problems = compareWithPlan(plan, pairs);
    const wrong = problems.filter((p) => p.kind !== 'missing');
    const missing = problems.length - wrong.length;
    const total = plan.sheetCount * 2;
    const head = document.createElement('p');
    if (!wrong.length) {
      head.className = 'ok';
      head.textContent = missing
        ? `Проверено сторон: ${pairs.length} из ${total} — ошибок нет. Осталось ввести: ${missing}.`
        : `Схема верная: совпали все стороны (${total}), тетради ${plan.signatureSizes.join(' + ')}.`;
      out.append(head);
      return;
    }
    head.textContent =
      `Ошибок: ${wrong.length}${wrong.length > 30 ? ' (показаны первые 30)' : ''}.` +
      (missing ? ` Ещё не введено сторон: ${missing} из ${total}.` : '');
    const ul = document.createElement('ul');
    ul.className = 'warnings';
    wrong.slice(0, 30).forEach((pr) => {
      const li = document.createElement('li');
      li.textContent = pr.text;
      ul.append(li);
    });
    out.append(head, ul);
  } catch (e) {
    out.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'error';
    p.textContent = e.message || String(e);
    out.append(p);
  }
}

function runAdvice() {
  const out = $('advice-result');
  try {
    const a = adviseFormat({ wMm: $('adv-w').value, hMm: $('adv-h').value, pages: $('adv-pages').value });
    const lines = [];
    lines.push(a.paper ? `Печатать на листах ${PAPER_NAME[a.paper]}: по 2 страницы на сторону.` : 'На листах А4 и А3 разворот не помещается.');
    lines.push(`Страниц в книге: ${a.totalPages} → листов ${a.sheets}, сторон ${a.sides}.`);
    if (a.signatureSizes) lines.push(`Тетради: ${a.signatureSizes.join(' + ')} стр.`);
    out.innerHTML = '';
    const ul = document.createElement('ul');
    for (const t of [...lines, ...a.tips]) {
      const li = document.createElement('li');
      li.textContent = t;
      ul.append(li);
    }
    out.append(ul);
  } catch (e) {
    out.textContent = e.message || String(e);
  }
}

/* ---------- пример и подключение кнопок ---------- */

const SAMPLES = {
  minibook: ['primer-knizhka.pdf', 'пример книжки-малышки.pdf'],
  booklet: ['primer-broshyura.pdf', 'пример брошюры.pdf'],
  signatures: ['primer-kniga.pdf', 'пример книги.pdf'],
  poster: ['primer-plakat.pdf', 'пример плаката.pdf'],
};

async function loadSample() {
  clearError();
  const seq = ++loadSeq;
  try {
    const url = new URL(`../primer/${SAMPLES[MODE][0]}`, import.meta.url);
    const r = await fetch(url);
    if (!r.ok) throw new Error('Пример не загрузился.');
    const bytes = await r.arrayBuffer();
    if (seq !== loadSeq) return; // пока грузился пример, человек выбрал свой файл
    if (MODE === 'signatures') $('sig-max').value = '8'; // как в анимации: 3 тетради по 8 страниц
    if (!(await loadPdf(bytes, SAMPLES[MODE][1], seq, upload))) return;
    goal('sample', { mode: MODE });
    reveal();
  } catch (e) {
    if (seq === loadSeq) showError(e.message || String(e));
  }
}

function wire() {
  const drop = $('drop');
  const input = $('file');
  input.addEventListener('click', () => engine().catch(() => {})); // пока человек выбирает файл, сборка PDF уже грузится
  input.addEventListener('change', () => {
    const files = [...input.files];
    input.value = ''; // тот же файл можно выбрать снова (например, после «✕ убрать»)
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
  splitPick(input);
  if ($('add-photo')) $('add-photo').addEventListener('click', () => pickBy(input, IMAGES));
  if ($('add-pdf')) $('add-pdf').addEventListener('click', () => pickBy(input, PDF));

  document.querySelectorAll('[data-action]').forEach((btn) => {
    const a = btn.dataset.action;
    btn.addEventListener('click', () => {
      if (['copy-memo', 'memo-txt', 'check', 'advice'].includes(a)) goal(a, { mode: MODE });
      if (a === 'sample') loadSample();
      else if (a === 'copy-memo') {
        navigator.clipboard.writeText($('memo').value).then(
          () => {
            btn.textContent = 'Скопировано ✓';
            setTimeout(() => (btn.textContent = 'Скопировать'), 2000);
          },
          () => $('memo').select(),
        );
      } else if (a === 'memo-txt') saveBytes(new TextEncoder().encode('﻿' + $('memo').value.replace(/\n/g, '\r\n')), 'памятка.txt', btn.closest('.actions'), 'text/plain;charset=utf-8');
      else if (a === 'check') runCheck();
      else if (a === 'advice') runAdvice();
      else if (a === 'share') sharePdf(btn);
      else download(a, btn);
    });
  });

  for (const id of ['paper', 'blanks', 'flip', 'color', 'sig-max', 'sig-auto', 'sig-manual', 'guides', 'poster-size', 'page-size', 'cal-kind']) {
    const el = $(id);
    if (el) el.addEventListener('change', render);
  }
  if ($('sig-sizes')) {
    $('sig-sizes').addEventListener('input', () => {
      $('sig-manual').checked = true;
      render();
    });
  }
  if ($('sig-max')) $('sig-max').addEventListener('change', () => ($('sig-auto').checked = true, render()));
  if (!$('price')) return; // «Фото в PDF» — без расчёта цены
  for (const id of ['price', 'copies']) $(id).addEventListener('input', updatePrice);
  // После ввода показываем в поле то число, по которому посчитали (0 или 1,5 экземпляра → 1 и 2).
  $('copies').addEventListener('change', () => {
    $('copies').value = String(Math.max(1, Math.round(Number(String($('copies').value).replace(',', '.')) || 1)));
    updatePrice();
  });
  $('price').addEventListener('change', () => {
    $('price').value = String(Math.max(0, Number(String($('price').value).replace(',', '.')) || 0));
    updatePrice();
  });
}

wire();

// «Поделиться PDF» — только на телефонах и планшетах, где браузер умеет передать сам файл.
const probe = new File([''], 'proba.pdf', { type: 'application/pdf' });
document.querySelector('[data-action="share"]').hidden = !(navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [probe] }));

// «Как это работает» — анимация на примере (пока не выбран свой файл).
const howBox = $('how-anim');
if (howBox) mountHowAnim(howBox, howBox.dataset.anim);

// Файл, выбранный на главной, — сразу в работу (он передан внутри браузера, в интернет не уходил).
const handoff = /#file=([\w-]+)/.exec(location.hash);
const handoffExtra = /[#&]extra=1/.test(location.hash);
const reselect = /#reselect/.test(location.hash);
if (handoff || reselect) history.replaceState(null, '', location.pathname + location.search); // номер одноразовый
takeFiles(handoff && handoff[1]).then((files) => {
  if (files.length) onFiles(files, { extra: handoffExtra });
});
if (reselect && $('status')) {
  $('status').textContent = 'Выберите файл ещё раз — браузер не дал передать его с главной страницы.';
  $('status').hidden = false;
}

if (MODE === 'calendar') render(); // календарь виден сразу, ещё без фото
