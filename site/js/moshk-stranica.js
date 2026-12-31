// Страница «Проект «Мой класс и моя школа»»: сборщик А4-страниц с фото, рассказ 5/8/12 предложений, 12 вопросов, мини-проверка.
import {
  OBRAZEC,
  VIKTORINA,
  VYBOR,
  normData,
  sobratRasskaz,
  sobratStranicyProekta,
  sobratTekstFayl,
  sobratVoprosyKlassa,
} from './engine/moshk.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'moshk-saved-v1';
const FOTO_NAZV = [
  '1. Моя школа',
  '2. Мой класс',
  '3. Любимый урок',
  '4. Перемена',
  '5. Наш праздник',
  '6. Вывод / мечта',
];

let state = normData({ ...OBRAZEC });
let tekStr = 0;
let rasskazKolvo = 8;
let zameny = {};
let fotos = {}; // { slotIndex: { jpgBytes, dataUrl, w, h } }
let quizIdx = 0;
let quizAnswered = false;
let quizOrder = [0, 1, 2, 3];

const otmetit = () => schitaem('moshk');

function syncFormFromState() {
  if ($('ms-imya')) $('ms-imya').value = state.imya;
  if ($('ms-klass')) $('ms-klass').value = state.klass;
  if ($('ms-shkola')) $('ms-shkola').value = state.shkola;
  if ($('ms-gorod')) $('ms-gorod').value = state.gorod;
  if ($('ms-uchitel')) $('ms-uchitel').value = state.uchitel;
  if ($('ms-skolko')) $('ms-skolko').value = String(state.skolko);
  if ($('ms-stranic')) $('ms-stranic').value = String(state.stranic);
  for (const k of ['mesto', 'urok', 'peremena', 'stolovaya', 'zal', 'prazdnik', 'dobavit']) {
    const el = $(`ms-${k}`);
    if (el) el.value = state[k];
  }
  document.querySelectorAll('[data-ms-chip]').forEach((btn) => {
    const { msChip, msVal } = btn.dataset;
    btn.classList.toggle('moshk-akt', state[msChip] === msVal);
  });
}

function readStateFromForm() {
  state = normData({
    imya: $('ms-imya')?.value,
    klass: $('ms-klass')?.value,
    shkola: $('ms-shkola')?.value,
    gorod: $('ms-gorod')?.value,
    uchitel: $('ms-uchitel')?.value,
    skolko: $('ms-skolko')?.value,
    stranic: $('ms-stranic')?.value,
    mesto: $('ms-mesto')?.value,
    urok: $('ms-urok')?.value,
    peremena: $('ms-peremena')?.value,
    stolovaya: $('ms-stolovaya')?.value,
    zal: $('ms-zal')?.value,
    prazdnik: $('ms-prazdnik')?.value,
    dobavit: $('ms-dobavit')?.value,
    ramkiFoto: state.ramkiFoto,
  });
}

function renderPreview() {
  const { stranicy, sloti } = sobratStranicyProekta(state, fotos);
  if (tekStr >= stranicy.length) tekStr = stranicy.length - 1;
  if (tekStr < 0) tekStr = 0;

  const list = stranicy[tekStr];
  const slotNaStr = sloti.find((s) => s.listIndex === tekStr && fotos[s.slotIndex]);
  const fotoTag = slotNaStr
    ? `<image href="${fotos[slotNaStr.slotIndex].dataUrl}" x="${slotNaStr.x}" y="${slotNaStr.y}" width="${slotNaStr.w}" height="${slotNaStr.h}" preserveAspectRatio="xMidYMid slice"/>`
    : '';

  $('ms-page-info').textContent = `Страница ${tekStr + 1} из ${stranicy.length}`;
  $('ms-prev').disabled = tekStr === 0;
  $('ms-next').disabled = tekStr >= stranicy.length - 1;
  $('ms-preview-box').innerHTML = `<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Предпросмотр страницы ${tekStr + 1} проекта"><rect width="210" height="297" fill="#ffffff"/>${vSvg(list)}${fotoTag}</svg>`;
}

function renderRasskaz() {
  const r = sobratRasskaz(state, rasskazKolvo, zameny);
  $('ms-rasskaz-text').textContent = r.tekst;
  $('ms-rasskaz-list').innerHTML = r.predlozheniya
    .map(
      (p) => `<li><span>${esc(p.text)}</span><button type="button" class="btn" data-ms-zam="${p.idx}">Заменить</button></li>`,
    )
    .join('');
}

function renderVoprosy() {
  const sp = sobratVoprosyKlassa(state);
  $('ms-voprosy-list').innerHTML = sp
    .map(
      ([q, a], i) => `<details${i < 2 ? ' open' : ''}><summary>${i + 1}. ${esc(q)}</summary><p>${esc(a)}</p></details>`,
    )
    .join('');
}

function renderAll() {
  renderPreview();
  renderRasskaz();
  renderVoprosy();
}

function renderFotoInputs() {
  const box = $('ms-foto-grid');
  if (!box) return;
  box.innerHTML = FOTO_NAZV.map(
    (nazv, i) => `<div class="moshk-foto-karta">
      <strong>${esc(nazv)}</strong>
      <select data-ms-ramka="${i}">
        <option value="photo"${state.ramkiFoto[i] !== 'draw' ? ' selected' : ''}>Рамка «наклей фото»</option>
        <option value="draw"${state.ramkiFoto[i] === 'draw' ? ' selected' : ''}>Рамка «нарисуй»</option>
      </select>
      <input type="file" accept="image/*" data-ms-file="${i}" aria-label="Выбрать снимок для раздела ${esc(nazv)}">
      <span class="moshk-foto-stat" id="ms-fstat-${i}">${fotos[i] ? 'Снимок добавлен' : 'Без снимка'}</span>
    </div>`,
  ).join('');

  box.addEventListener('change', async (e) => {
    otmetit();
    const ramkaEl = e.target.closest('[data-ms-ramka]');
    if (ramkaEl) {
      const idx = Number(ramkaEl.dataset.msRamka);
      state.ramkiFoto[idx] = ramkaEl.value;
      renderPreview();
      return;
    }
    const fileEl = e.target.closest('[data-ms-file]');
    if (fileEl && fileEl.files?.[0]) {
      const idx = Number(fileEl.dataset.msFile);
      const stat = $(`ms-fstat-${idx}`);
      try {
        stat.textContent = 'Обрабатываем снимок…';
        const data = await podgotovitFoto(fileEl.files[0]);
        fotos[idx] = data;
        stat.textContent = `Снимок готов (${data.w}×${data.h})`;
        renderPreview();
      } catch {
        stat.textContent = 'Не удалось прочитать картинку';
      }
    }
  });
}

async function podgotovitFoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const maxSide = 1600;
    let w = img.naturalWidth || 800;
    let h = img.naturalHeight || 600;
    const scale = Math.min(1, maxSide / Math.max(w, h));
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
    const jpgBytes = new Uint8Array(await blob.arrayBuffer());
    return { jpgBytes, dataUrl, w, h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function downloadPdf() {
  otmetit();
  const btn = $('ms-pdf-btn');
  const status = $('ms-status');
  btn.disabled = true;
  status.textContent = 'Готовим PDF-файл…';
  try {
    const [regBuf, boldBuf] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const shrifty = [new Uint8Array(regBuf), new Uint8Array(boldBuf)];
    const { stranicy, sloti } = sobratStranicyProekta(state, fotos);
    const fony = {};
    for (const s of sloti) {
      if (fotos[s.slotIndex]) {
        fony[s.listIndex] = {
          jpg: fotos[s.slotIndex].jpgBytes,
          x: s.x,
          y: s.y,
          w: s.w,
          h: s.h,
        };
      }
    }
    const pdfBytes = await listyPdf(stranicy, shrifty, 'Мой класс и моя школа', fony);
    savePdf(pdfBytes, 'proekt-moya-shkola.pdf', btn);
    status.textContent = 'PDF готов и скачивается.';
  } catch (err) {
    status.textContent = `Не получилось собрать PDF: ${err?.message || 'попробуйте ещё раз'}.`;
  } finally {
    btn.disabled = false;
  }
}

function downloadTxt() {
  otmetit();
  const txt = sobratTekstFayl(state, rasskazKolvo, zameny);
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'rasskaz-moya-shkola.txt';
  document.body.append(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
  $('ms-status').textContent = 'Текстовый рассказ сохранён.';
}

function renderQuiz() {
  const q = VIKTORINA[quizIdx];
  quizAnswered = false;
  // Простая детерминированная перестановка, чтобы верный ответ не стоял всегда первым
  quizOrder = [0, 1, 2, 3].map((k) => (k + quizIdx) % 4);
  $('ms-quiz-num').textContent = `Вопрос ${quizIdx + 1} из ${VIKTORINA.length}`;
  $('ms-quiz-q').textContent = q.vopros;
  $('ms-quiz-vars').innerHTML = quizOrder
    .map((origIdx) => `<button type="button" class="btn" data-ms-q="${origIdx}">${esc(q.varianty[origIdx])}</button>`)
    .join('');
  $('ms-quiz-res').textContent = '';
  $('ms-quiz-res').hidden = true;
  $('ms-quiz-next').hidden = true;
}

function init() {
  syncFormFromState();
  renderFotoInputs();
  renderAll();
  renderQuiz();

  // Поля формы
  const inputs = ['ms-imya', 'ms-klass', 'ms-shkola', 'ms-gorod', 'ms-uchitel', 'ms-skolko', 'ms-stranic', 'ms-mesto', 'ms-urok', 'ms-peremena', 'ms-stolovaya', 'ms-zal', 'ms-prazdnik', 'ms-dobavit'];
  for (const id of inputs) {
    const el = $(id);
    if (!el) continue;
    const ev = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      otmetit();
      readStateFromForm();
      syncFormFromState();
      renderAll();
    });
  }

  // Быстрый выбор кусочков рассказа касанием
  document.querySelectorAll('[data-ms-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      otmetit();
      const { msChip, msVal } = btn.dataset;
      state[msChip] = msVal;
      syncFormFromState();
      renderAll();
    });
  });

  // Листание предпросмотра А4
  $('ms-prev').addEventListener('click', () => { tekStr--; renderPreview(); });
  $('ms-next').addEventListener('click', () => { tekStr++; renderPreview(); });

  // Скачивание PDF и текста
  $('ms-pdf-btn').addEventListener('click', downloadPdf);
  $('ms-txt-btn').addEventListener('click', downloadTxt);

  // Сохранение на устройстве только по согласию
  $('ms-save-btn').addEventListener('click', () => {
    otmetit();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      $('ms-status').textContent = 'Данные сохранены только на этом устройстве.';
    } catch {
      $('ms-status').textContent = 'Браузер не разрешил сохранить данные.';
    }
  });
  $('ms-clear-btn').addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    fotos = {};
    zameny = {};
    state = normData({ ...OBRAZEC });
    syncFormFromState();
    renderFotoInputs();
    renderAll();
    $('ms-status').textContent = 'Сохранённые данные стёрты, возвращён образец.';
  });

  // Проверка, если пользователь раньше сам нажал «Запомнить»
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state = normData(JSON.parse(raw));
      syncFormFromState();
      renderFotoInputs();
      renderAll();
    }
  } catch { /* ignore */ }

  // Помощник 2: длина рассказа и замена отдельных предложений
  $('ms-rasskaz-len').addEventListener('change', (e) => {
    otmetit();
    rasskazKolvo = Number(e.target.value) || 8;
    renderRasskaz();
  });
  $('ms-rasskaz-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ms-zam]');
    if (!btn) return;
    otmetit();
    const idx = Number(btn.dataset.msZam);
    zameny[idx] = (zameny[idx] || 0) + 1;
    renderRasskaz();
  });
  $('ms-copy-btn').addEventListener('click', async () => {
    otmetit();
    const text = $('ms-rasskaz-text').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('ms-copy-btn').textContent = 'Скопировано!';
      setTimeout(() => { $('ms-copy-btn').textContent = 'Скопировать рассказ'; }, 1500);
    } catch {
      $('ms-copy-btn').textContent = 'Выделите текст выше';
    }
  });

  // Мини-проверка
  $('ms-quiz-vars').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ms-q]');
    if (!btn || quizAnswered) return;
    quizAnswered = true;
    otmetit();
    const q = VIKTORINA[quizIdx];
    const picked = Number(btn.dataset.msQ);
    const allBtns = $('ms-quiz-vars').querySelectorAll('button');
    allBtns.forEach((b) => {
      const idx = Number(b.dataset.msQ);
      if (idx === q.verno) b.classList.add('moshk-da');
      else if (idx === picked) b.classList.add('moshk-net');
      b.disabled = true;
    });
    const res = $('ms-quiz-res');
    res.hidden = false;
    res.textContent = `${picked === q.verno ? 'Верно! ' : 'Не совсем. '}${q.poyasnenie}`;
    $('ms-quiz-next').hidden = false;
  });
  $('ms-quiz-next').addEventListener('click', () => {
    quizIdx = (quizIdx + 1) % VIKTORINA.length;
    renderQuiz();
  });

  gotovo('moshk');
}

init();
