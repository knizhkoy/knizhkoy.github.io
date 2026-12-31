// Интерактивная часть страницы «Красная книга, или Возьмём под защиту» (#podzas).
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo } from './engine/zadachka.js';
import { GRUPPY, VIDY, VOPROSY_BEDY, ZNAKI_BEDY } from './engine/podzas-slova.js';
import {
  OBRAZEC_PROEKTA,
  esc,
  kartinkiProekta,
  listyProekta,
  proveritOtvetBedy,
  sborkaTeksta,
  sklonit,
  sobratRasskaz,
  vybratVidy,
} from './engine/podzas.js';

const KEY = 'knizhkoy-podzas-v1';
const FOTO = { x: 35, y: 99, w: 140, h: 90 }; // место снимка на обложке, мм
const root = document.getElementById('podzas');
if (root) {
  const $ = (id) => document.getElementById(id);
  const elImya = $('vz-imya');
  const elKlass = $('vz-klass');
  const elMesto = $('vz-mesto');
  const elZag = $('vz-zag');
  const elFormat = $('vz-format');
  const elVidy = $('vz-vidy');
  const elStatus = $('vz-status');
  const elPrevyu = $('vz-prevyu');
  const elFotoInput = $('vz-foto-input');
  const elFotoPrev = $('vz-foto-prev');
  const elFotoClear = $('vz-foto-clear');
  const elPdfBtn = $('vz-pdf-btn');
  const elTxtBtn = $('vz-txt-btn');
  const elSaveBtn = $('vz-save-btn');
  const elEraseBtn = $('vz-erase-btn');
  const elSaveInfo = $('vz-save-info');

  const elDlina = $('vz-dlina');
  const elRasskaz = $('vz-rasskaz');

  const elQuizSchet = $('vz-quiz-schet');
  const elQuizVopros = $('vz-quiz-vopros');
  const elQuizVar = $('vz-quiz-varianty');
  const elQuizOtvet = $('vz-quiz-otvet');
  const elQuizRazbor = $('vz-quiz-razbor');
  const elQuizNext = $('vz-quiz-next');

  let vybrannye = [...OBRAZEC_PROEKTA.vidy];
  let fotoJpg = null;
  let fotoUrl = '';
  let zamenaRasskaza = {};
  let quizIdx = 0;
  let quizVerno = 0;
  let quizOtvechen = false;

  const chitatSostoyanie = () => ({
    imya: elImya?.value.trim() || OBRAZEC_PROEKTA.imya,
    klass: elKlass?.value.trim() || OBRAZEC_PROEKTA.klass,
    mesto: elMesto?.value.trim() || OBRAZEC_PROEKTA.mesto,
    zagolovok: elZag?.value.trim() || OBRAZEC_PROEKTA.zagolovok,
    format: elFormat?.value === 'knizhka' ? 'knizhka' : 'a4',
    vidy: [...vybrannye],
    dlina: Number(elDlina?.value) || 8,
  });

  function risovatChekboksy() {
    if (!elVidy) return;
    elVidy.innerHTML = VIDY.map((v) => {
      const checked = vybrannye.includes(v.id) ? ' checked' : '';
      return `<label class="zas-gal"><input type="checkbox" value="${esc(v.id)}"${checked}><span><b>${esc(v.nazvanie)}</b> <span class="zas-gal-kat">(${esc(GRUPPY[v.gruppa].n)}, ${esc(v.cvet.toLowerCase())})</span></span></label>`;
    }).join('');
  }

  function obnovitProekt() {
    const s = chitatSostoyanie();
    const res = vybratVidy(s.vidy);
    if (elStatus) {
      if (res.ok) {
        elStatus.textContent = `Выбрано: ${res.vidy.length} ${sklonit(res.vidy.length, 'вид', 'вида', 'видов')}. Формат: ${s.format === 'knizhka' ? 'складная книжка из 1 листа' : 'страницы А4'}.`;
      } else {
        elStatus.textContent = res.oshibka;
      }
    }
    const foto = Boolean(fotoJpg);
    const list = listyProekta({ ...s, foto });
    const ris = kartinkiProekta(s);
    if (foto && s.format === 'a4') ris[0] = [{ src: fotoUrl, ...FOTO }];
    const vstavka = (i) => (ris[i] ?? []).map((k) => `<image href="${esc(k.src)}" x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}"/>`).join('');
    if (elPrevyu) {
      elPrevyu.innerHTML = list.map((p, i) => (
        `<div class="zas-list-ramka"><svg viewBox="0 0 210 297" role="img" aria-label="Страница ${i + 1} проекта"><rect width="210" height="297" fill="#fff"/>${vstavka(i)}${vSvg(p)}</svg><p class="zas-list-podpis">Лист ${i + 1} из ${list.length}</p></div>`
      )).join('');
    }
    obnovitRasskaz();
  }

  function obnovitRasskaz() {
    if (!elRasskaz) return;
    const s = chitatSostoyanie();
    const r = sobratRasskaz({
      imya: s.imya,
      klass: s.klass,
      mesto: s.mesto,
      vidy: s.vidy,
      dlina: s.dlina,
      zamena: zamenaRasskaza,
    });
    elRasskaz.innerHTML = r.predlozheniya.map((item, pos) => (
      `<li class="zas-rasskaz-item"><span class="zas-rasskaz-text">${item.nomer}. ${esc(item.text)}</span><button type="button" class="btn" data-vz-swap="${pos}">Заменить</button></li>`
    )).join('');
  }

  // Рисунок сайта (webp) в JPEG: только его умеет вставлять сборщик PDF
  async function vJpg(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0);
    const blob = await new Promise((ok) => { c.toBlob(ok, 'image/jpeg', 0.92); });
    return new Uint8Array(await blob.arrayBuffer());
  }

  // Снимок обрезается по середине под место на обложке, чтобы не растягивался
  async function umenshitFoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const [iw, ih, r] = [img.naturalWidth, img.naturalHeight, FOTO.w / FOTO.h];
      const [sw, sh] = iw / ih > r ? [ih * r, ih] : [iw, iw / r];
      const k = Math.min(1, 1600 / sw);
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(sw * k));
      c.height = Math.max(1, Math.round(sh * k));
      c.getContext('2d').drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.86);
      const bin = atob(dataUrl.split(',')[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { bytes, previewUrl: dataUrl };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function zagruzitShrifty() {
    const base = '../../fonts/';
    const [r, b] = await Promise.all([
      fetch(`${base}PTSans-Regular.ttf`).then((x) => x.arrayBuffer()),
      fetch(`${base}PTSans-Bold.ttf`).then((x) => x.arrayBuffer()),
    ]);
    return [new Uint8Array(r), new Uint8Array(b)];
  }

  function skachatTekst() {
    const s = chitatSostoyanie();
    const txt = sborkaTeksta(s);
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'krasnaya-kniga-proekt.txt';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function skachatPdf() {
    if (!elPdfBtn) return;
    elPdfBtn.disabled = true;
    const oldText = elPdfBtn.textContent;
    elPdfBtn.textContent = 'Собираю PDF...';
    try {
      const s = chitatSostoyanie();
      const pages = listyProekta({ ...s, foto: Boolean(fotoJpg) });
      const shrifty = await zagruzitShrifty();
      const fony = kartinkiProekta(s);
      await Promise.all(Object.values(fony).flat().map(async (k) => { k.jpg = await vJpg(k.src); }));
      if (fotoJpg && s.format === 'a4') fony[0] = { jpg: fotoJpg, ...FOTO };
      const bytes = await listyPdf(pages, shrifty, s.zagolovok, fony);
      savePdf(bytes, s.format === 'knizhka' ? 'krasnaya-kniga-knizhka.pdf' : 'krasnaya-kniga-proekt.pdf', elPdfBtn);
    } catch {
      if (elStatus) elStatus.textContent = 'Не удалось собрать PDF. Проверьте, что страница открыта на сайте.';
    } finally {
      elPdfBtn.disabled = false;
      elPdfBtn.textContent = oldText;
    }
  }

  function risovatQuiz() {
    if (!elQuizVopros || !elQuizVar || !elQuizSchet) return;
    const q = VOPROSY_BEDY[quizIdx];
    quizOtvechen = false;
    elQuizSchet.textContent = `Вопрос ${quizIdx + 1} из ${VOPROSY_BEDY.length}. Верно: ${quizVerno}.`;
    elQuizVopros.innerHTML = `<b>${esc(q.vopros)}</b>`;
    elQuizOtvet.textContent = '';
    elQuizOtvet.className = 'zas-otvet-status';
    if (elQuizRazbor) {
      elQuizRazbor.hidden = true;
      elQuizRazbor.textContent = '';
    }
    elQuizVar.innerHTML = q.otvety.map((otv, i) => (
      `<button type="button" class="btn" data-vz-otv="${i}">${esc(otv)}</button>`
    )).join('');
  }

  // Обработчики ввода
  [elImya, elKlass, elMesto, elZag, elFormat].forEach((el) => {
    if (!el) return;
    el.addEventListener('input', obnovitProekt);
    el.addEventListener('change', obnovitProekt);
  });

  elVidy?.addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    const id = cb.value;
    if (cb.checked) {
      if (vybrannye.length >= 8) {
        cb.checked = false;
        if (elStatus) elStatus.textContent = 'В книжку помещается до 8 видов. Снимите одну галочку.';
        return;
      }
      if (!vybrannye.includes(id)) vybrannye.push(id);
    } else {
      if (vybrannye.length <= 3) {
        cb.checked = true;
        if (elStatus) elStatus.textContent = 'В книжке должно быть минимум 3 вида.';
        return;
      }
      vybrannye = vybrannye.filter((x) => x !== id);
    }
    zamenaRasskaza = {};
    obnovitProekt();
  });

  elFotoInput?.addEventListener('change', async () => {
    const file = elFotoInput.files?.[0];
    if (!file) return;
    try {
      const { bytes, previewUrl } = await umenshitFoto(file);
      fotoJpg = bytes;
      fotoUrl = previewUrl;
      obnovitProekt();
      if (elFotoPrev) {
        elFotoPrev.src = previewUrl;
        elFotoPrev.hidden = false;
      }
      if (elFotoClear) elFotoClear.hidden = false;
    } catch {
      if (elStatus) elStatus.textContent = 'Не получилось прочитать снимок. Попробуйте другой файл.';
    }
  });

  elFotoClear?.addEventListener('click', () => {
    fotoJpg = null;
    fotoUrl = '';
    obnovitProekt();
    if (elFotoInput) elFotoInput.value = '';
    if (elFotoPrev) {
      elFotoPrev.hidden = true;
      elFotoPrev.removeAttribute('src');
    }
    elFotoClear.hidden = true;
  });

  elDlina?.addEventListener('change', () => {
    zamenaRasskaza = {};
    obnovitRasskaz();
  });

  elRasskaz?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vz-swap]');
    if (!btn) return;
    const pos = Number(btn.dataset.vzSwap);
    zamenaRasskaza[pos] = (zamenaRasskaza[pos] || 0) + 1;
    obnovitRasskaz();
  });

  elPdfBtn?.addEventListener('click', skachatPdf);
  elTxtBtn?.addEventListener('click', skachatTekst);

  // Сохранение на устройстве только по явному нажатию кнопки
  elSaveBtn?.addEventListener('click', () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(chitatSostoyanie()));
      if (elSaveInfo) elSaveInfo.textContent = 'Сохранено только на этом устройстве.';
    } catch {
      if (elSaveInfo) elSaveInfo.textContent = 'Браузер не дал сохранить черновик.';
    }
  });

  elEraseBtn?.addEventListener('click', () => {
    try {
      localStorage.removeItem(KEY);
      if (elSaveInfo) elSaveInfo.textContent = 'Сохранённые данные стёрты с устройства.';
    } catch {
      if (elSaveInfo) elSaveInfo.textContent = 'Черновик очищен.';
    }
  });

  elQuizVar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vz-otv]');
    if (!btn || quizOtvechen) return;
    quizOtvechen = true;
    const idx = Number(btn.dataset.vzOtv);
    const q = VOPROSY_BEDY[quizIdx];
    const res = proveritOtvetBedy(q, idx);
    if (res.verno) {
      quizVerno++;
      elQuizOtvet.textContent = 'Верно!';
      elQuizOtvet.className = 'zas-otvet-status zas-da';
    } else {
      elQuizOtvet.textContent = `Не совсем. Верный ответ: ${res.pravilnyy}.`;
      elQuizOtvet.className = 'zas-otvet-status zas-net';
    }
    if (elQuizRazbor) {
      elQuizRazbor.textContent = res.razbor;
      elQuizRazbor.hidden = false;
    }
    elQuizSchet.textContent = `Вопрос ${quizIdx + 1} из ${VOPROSY_BEDY.length}. Верно: ${quizVerno}.`;
  });

  elQuizNext?.addEventListener('click', () => {
    quizIdx = (quizIdx + 1) % VOPROSY_BEDY.length;
    if (quizIdx === 0) quizVerno = 0;
    risovatQuiz();
  });

  // Инициализация без чтения localStorage до явного согласия
  if (elImya) elImya.value = OBRAZEC_PROEKTA.imya;
  if (elKlass) elKlass.value = OBRAZEC_PROEKTA.klass;
  if (elMesto) elMesto.value = OBRAZEC_PROEKTA.mesto;
  if (elZag) elZag.value = OBRAZEC_PROEKTA.zagolovok;
  if (elFormat) elFormat.value = OBRAZEC_PROEKTA.format;

  risovatChekboksy();
  obnovitProekt();
  risovatQuiz();
  gotovo('podzas');
}
