// Интерактивная страница «Проект «Семья слов»».
import { SEMI, VOPROSY_PROEKTA } from './engine/semslo-slova.js';
import {
  VIDY_RISUNKA,
  naytiSemju,
  formatMorfHtml,
  formatMorfTekst,
  svoyaSemya,
  proveritLishnee,
  vseLishnie,
  risunokElem,
  risunokSvg,
  sobratRasskaz,
} from './engine/semslo.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const STORAGE_KEY = 'knizhkoy-semslo-v1';
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const rootSel = $('ss-proj-root');
const vidSel = $('ss-proj-vid');
const cntSel = $('ss-proj-cnt');
const morfChk = $('ss-proj-morf');
const nameInp = $('ss-proj-name');
const classInp = $('ss-proj-class');
const cityInp = $('ss-proj-city');
const svgBox = $('ss-proj-svg');
const infoBox = $('ss-proj-info');
const tblBox = $('ss-proj-tbl');
const storyLenSel = $('ss-proj-slen');
const storyList = $('ss-proj-story');
const storyStatus = $('ss-proj-sstatus');
const saveBtn = $('ss-proj-save');
const clearBtn = $('ss-proj-clear');
const pdfBtn = $('ss-proj-pdf');
const txtBtn = $('ss-proj-txt');
const fotoInp = $('ss-proj-foto');
const fotoState = $('ss-proj-fstate');

let fotoJpgBytes = null;
let fotoW = 0;
let fotoH = 0;

if (rootSel) {
  rootSel.innerHTML = SEMI.map((s) => `<option value="${esc(s.id)}">${esc(s.metka)}</option>`).join('');
  rootSel.value = 'les';
}
if (vidSel) {
  vidSel.innerHTML = VIDY_RISUNKA.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
  vidSel.value = 'derevo';
}

function getSelectedWords(semya) {
  const n = Math.max(6, Math.min(14, Number(cntSel?.value || 10)));
  return semya.slova.slice(0, n);
}

function renderStory() {
  if (!storyList) return;
  const s = naytiSemju(rootSel?.value || 'les');
  const slova = getSelectedWords(s).map((w) => w[0]);
  const lines = sobratRasskaz({
    imya: nameInp?.value || 'Коля',
    klass: classInp?.value || '3 «А»',
    gorod: cityInp?.value || '',
    semya: s,
    vid: vidSel?.value || 'derevo',
    slova,
    dlin: Number(storyLenSel?.value || 8),
  });
  storyList.innerHTML = lines
    .map((line, i) => `<li><textarea class="semslo-line" data-idx="${i}" rows="2" aria-label="Предложение ${i + 1}">${esc(line)}</textarea></li>`)
    .join('');
}

function renderMain() {
  const s = naytiSemju(rootSel?.value || 'les');
  const vid = vidSel?.value || 'derevo';
  const slova = getSelectedWords(s);
  const showMorf = Boolean(morfChk?.checked);

  if (svgBox) {
    svgBox.innerHTML = risunokSvg({
      vid,
      koren: s.koren,
      slova,
      cvetno: true,
    });
  }
  if (infoBox) {
    const ch = s.chered ? `Чередование в корне: <b>${esc(s.chered)}</b>.` : 'Чередования в корне нет.';
    infoBox.innerHTML = `<p><b>Корень -${esc(s.koren)}-</b>: ${esc(s.opisan)} ${ch}</p>` +
      `<p><b>Предложения с этой семьёй:</b> ${s.predl.map((p) => esc(p)).join(' ')}</p>`;
  }
  if (tblBox) {
    const head = showMorf
      ? '<thead><tr><th>Слово</th><th>Часть речи и разбор</th></tr></thead>'
      : '<thead><tr><th>Слово</th><th>Часть речи</th></tr></thead>';
    const rows = slova
      .map(([w, pos, morf]) => (showMorf
        ? `<tr><td>${esc(w)}</td><td>${esc(pos)}<br>${formatMorfHtml(morf)}</td></tr>`
        : `<tr><td>${esc(w)}</td><td>${esc(pos)}</td></tr>`))
      .join('');
    tblBox.innerHTML = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Слова семьи"><table class="sheets semslo-tbl">${head}<tbody>${rows}</tbody></table></div>`;
  }
  renderStory();
}

function getStoryText() {
  const textareas = storyList ? [...storyList.querySelectorAll('textarea')] : [];
  return textareas.map((t) => t.value.trim()).filter(Boolean).join('\n');
}

function onFirstTouch() {
  schitaem('semslo');
}

[rootSel, vidSel, cntSel, morfChk, storyLenSel].forEach((el) => {
  el?.addEventListener('change', () => { onFirstTouch(); renderMain(); });
});
[nameInp, classInp, cityInp].forEach((el) => {
  el?.addEventListener('input', () => { onFirstTouch(); renderStory(); });
});

if (saveBtn) {
  saveBtn.addEventListener('click', () => {
    onFirstTouch();
    try {
      const data = {
        root: rootSel?.value || 'les',
        vid: vidSel?.value || 'derevo',
        cnt: cntSel?.value || '10',
        morf: Boolean(morfChk?.checked),
        imya: nameInp?.value || '',
        klass: classInp?.value || '',
        gorod: cityInp?.value || '',
        slen: storyLenSel?.value || '8',
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (storyStatus) storyStatus.textContent = 'Настройки сохранены на этом устройстве.';
    } catch {
      if (storyStatus) storyStatus.textContent = 'Не удалось сохранить в этом браузере.';
    }
  });
}

if (clearBtn) {
  clearBtn.addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    if (nameInp) nameInp.value = 'Коля';
    if (classInp) classInp.value = '3 «А»';
    if (cityInp) cityInp.value = '';
    if (storyStatus) storyStatus.textContent = 'Сохранённые данные удалены с этого устройства.';
    renderStory();
  });
}

// Загрузка сохранённых настроек только если пользователь сам раньше нажал «Запомнить»
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const d = JSON.parse(saved);
    if (d.root && rootSel) rootSel.value = d.root;
    if (d.vid && vidSel) vidSel.value = d.vid;
    if (d.cnt && cntSel) cntSel.value = d.cnt;
    if (typeof d.morf === 'boolean' && morfChk) morfChk.checked = d.morf;
    if (typeof d.imya === 'string' && nameInp) nameInp.value = d.imya;
    if (typeof d.klass === 'string' && classInp) classInp.value = d.klass;
    if (typeof d.gorod === 'string' && cityInp) cityInp.value = d.gorod;
    if (d.slen && storyLenSel) storyLenSel.value = d.slen;
  }
} catch { /* ignore */ }

if (fotoInp) {
  fotoInp.addEventListener('change', () => {
    onFirstTouch();
    const file = fotoInp.files?.[0];
    if (!file) {
      fotoJpgBytes = null;
      if (fotoState) fotoState.textContent = 'Снимок не выбран: в PDF останется рамка «наклей фото».';
      return;
    }
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxSide = 1600;
      const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(async (blob) => {
        URL.revokeObjectURL(url);
        if (!blob) return;
        fotoJpgBytes = new Uint8Array(await blob.arrayBuffer());
        fotoW = w;
        fotoH = h;
        if (fotoState) fotoState.textContent = `Снимок добавлен (${w} × ${h} пикс.). Он остаётся только на вашем устройстве.`;
      }, 'image/jpeg', 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (fotoState) fotoState.textContent = 'Не удалось открыть этот файл. Выберите JPG или PNG.';
    };
    img.src = url;
  });
}

if (txtBtn) {
  txtBtn.addEventListener('click', () => {
    onFirstTouch();
    const s = naytiSemju(rootSel?.value || 'les');
    const body = `Проект «Семья слова «${s.slova[0][0]}»» (корень -${s.koren}-)\n\n` +
      getStoryText() +
      `\n\nСлова семьи:\n` +
      getSelectedWords(s).map(([w, pos, m]) => `- ${w} (${pos}): ${formatMorfTekst(m)}`).join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `proekt-semya-${s.id}.txt`;
    document.body.append(a);
    a.click();
    a.remove();
  });
}

if (pdfBtn) {
  pdfBtn.addEventListener('click', async () => {
    onFirstTouch();
    pdfBtn.disabled = true;
    try {
      const s = naytiSemju(rootSel?.value || 'les');
      const vid = vidSel?.value || 'derevo';
      const slova = getSelectedWords(s);
      const [reg, bold] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      ]);
      const p1 = [
        { t: `ПРОЕКТ «СЕМЬЯ СЛОВА «${s.slova[0][0].toUpperCase()}»»`, x: 105, y: 20, size: 6.4 },
        { t: `Корень -${s.koren}-  ·  ${s.chered ? `чередование: ${s.chered}` : 'без чередования'}`, x: 105, y: 27, size: 4.2, c: '#444444' },
        ...risunokElem({ vid, koren: s.koren, slova, ox: 12, oy: 34, cvetno: true }),
        { t: 'Рассказ для выступления:', x: 12, y: 204, size: 4.6, sleva: true, zhirno: true, c: '#b30062' },
        ...getStoryText().split('\n').slice(0, 10).map((line, i) => ({
          t: line.slice(0, 86),
          x: 12,
          y: 213 + i * 6.8,
          size: 3.8,
          sleva: true,
        })),
      ];
      const fony = {};
      if (fotoJpgBytes && fotoW && fotoH) {
        const boxW = 60;
        const boxH = Math.min(45, (boxW * fotoH) / fotoW);
        fony[1] = { jpg: fotoJpgBytes, x: 138, y: 228, w: boxW, h: boxH };
      }
      const p2 = [
        { t: `Семья слова «${s.slova[0][0]}»: разбор`, x: 105, y: 20, size: 6.2 },
        ...slova.map(([w, pos, m], i) => ({
          t: `${i + 1}. ${w} (${pos}) – ${formatMorfTekst(m)}`.slice(0, 84),
          x: 12,
          y: 38 + i * 11,
          size: 4.0,
          sleva: true,
        })),
        { t: `Подготовил(а): ${(nameInp?.value || '______').slice(0, 28)}, класс ${(classInp?.value || '___').slice(0, 10)}`, x: 12, y: 274, size: 4.2, sleva: true },
      ];
      const bytes = await listyPdf([p1, p2], [reg, bold], `Проект Семья слов – ${s.slova[0][0]}`, fony);
      savePdf(bytes, `proekt-semya-${s.id}.pdf`, pdfBtn);
    } finally {
      pdfBtn.disabled = false;
    }
  });
}

// Помощник «Лишнее слово» (60 заданий)
const oddList = vseLishnie();
let oddIdx = 0;
const oddSel = $('ss-odd-sel');
const oddWords = $('ss-odd-words');
const oddRes = $('ss-odd-res');
const oddNext = $('ss-odd-next');

function renderOdd() {
  const z = oddList[oddIdx];
  if (!z || !oddWords) return;
  if (oddRes) {
    oddRes.textContent = '';
    oddRes.className = 'semslo-odd-res';
  }
  oddWords.innerHTML = z.slova
    .map((w) => `<button type="button" class="btn" data-w="${esc(w)}">${esc(w)}</button>`)
    .join('');
}

if (oddSel) {
  oddSel.innerHTML = oddList.map((z, i) => `<option value="${i}">${i + 1}. Корень -${esc(z.koren)}- (${esc(z.metka)})</option>`).join('');
  oddSel.addEventListener('change', () => {
    onFirstTouch();
    oddIdx = Number(oddSel.value) || 0;
    renderOdd();
  });
}
if (oddWords) {
  oddWords.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-w]');
    if (!btn) return;
    onFirstTouch();
    const z = oddList[oddIdx];
    const check = proveritLishnee(z, btn.dataset.w);
    if (oddRes) {
      oddRes.className = `semslo-odd-res ${check.ok ? 'da' : 'net'}`;
      oddRes.textContent = check.ok
        ? `Верно! Лишнее слово – «${check.otvet}»: ${check.obyas}`
        : `Пока не так. Лишнее слово – «${check.otvet}»: ${check.obyas}`;
    }
  });
}
if (oddNext) {
  oddNext.addEventListener('click', () => {
    onFirstTouch();
    oddIdx = (oddIdx + 1) % oddList.length;
    if (oddSel) oddSel.value = String(oddIdx);
    renderOdd();
  });
}

// Помощник «Моя семья слов»
const myRoot = $('ss-my-root');
const myWords = $('ss-my-words');
const myVid = $('ss-my-vid');
const mySvg = $('ss-my-svg');
const myNote = $('ss-my-note');

function renderMy() {
  if (!mySvg) return;
  const parsed = svoyaSemya(myRoot?.value || 'сад', myWords?.value || '');
  mySvg.innerHTML = risunokSvg({
    vid: myVid?.value || 'domik',
    koren: parsed.koren || '___',
    slova: parsed.slova.length ? parsed.slova : ['слово 1', 'слово 2', 'слово 3'],
    cvetno: true,
  });
  if (myNote) {
    if (!parsed.slova.length) {
      myNote.textContent = 'Впишите хотя бы 2–3 слова через запятую или с новой строки.';
    } else if (parsed.bezKornya.length) {
      myNote.textContent = `Проверьте слова без корня «${parsed.koren}»: ${parsed.bezKornya.join(', ')}.`;
    } else {
      myNote.textContent = `Готово! На рисунке показаны слова: ${parsed.slova.length}.`;
    }
  }
}

[myRoot, myWords, myVid].forEach((el) => {
  el?.addEventListener(el?.tagName === 'SELECT' ? 'change' : 'input', () => { onFirstTouch(); renderMy(); });
});

// Блок 12 вопросов после рассказа
const qaBox = $('ss-qa-box');
if (qaBox) {
  qaBox.innerHTML = VOPROSY_PROEKTA
    .map(([q, a]) => `<details class="semslo-qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join('');
}

renderMain();
renderOdd();
renderMy();
gotovo('semslo');
