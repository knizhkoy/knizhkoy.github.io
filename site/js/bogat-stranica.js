// Страница «Богатства, отданные людям»: сборка проекта, рассказ для класса, 12 вопросов, рассказ о знакомом, таблица 36 людей и викторина на 40 вопросов.
import { esc } from './engine/schet.js';
import { vSvg } from './engine/list.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import {
  bezDlinnogoTire,
  filtrLyudey,
  KATEGORII,
  KUSOCHKI,
  LYUDI,
  najtiCheloveka,
  sobratListyProekta,
  sobratRasskaz,
  sobratZnakomyy,
  VIKTORINA,
  VOPROSY_KLASS,
  ZN_ROLI,
} from './engine/bogat.js';

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = 'bogatstva-proekt-v1';

let fotoDataUrl = null;
let fotoJpgBytes = null;
let seedZnakomyy = 0;
let vikIdx = 0;
let vikVerno = 0;
let vikVsego = 0;
let vikOtvechen = false;
let vybranyZameny = {};

function zapolnitSelect(el, spisok, vybrano) {
  if (!el) return;
  el.innerHTML = spisok.map(([v, t]) => `<option value="${esc(v)}"${String(v) === String(vybrano) ? ' selected' : ''}>${esc(t)}</option>`).join('');
}

function chitatDannyye() {
  return {
    rezhim: $('bl-rezhim')?.value || 'chelovek',
    chelovekId: $('bl-chelovek')?.value || LYUDI[0].id,
    uchenik: $('bl-uchenik')?.value || '',
    uchenikRod: $('bl-uchenik-rod')?.value || 'm',
    klass: $('bl-klass')?.value || '',
    gorod: $('bl-gorod')?.value || '',
    ramkaPodpis: $('bl-ramka')?.value || 'vkley',
    vstuplenie: $('bl-vstuplenie')?.value || KUSOCHKI.vstuplenie[0],
    otnoshenie: $('bl-otnoshenie')?.value || KUSOCHKI.otnoshenie[0],
    svoyTekst: $('bl-tekst')?.value || '',
    estFoto: Boolean(fotoJpgBytes),
    seed: seedZnakomyy,
    znakomyy: {
      rol: $('bl-zn-rol')?.value || 'uchitel',
      rod: $('bl-zn-rod')?.value || 'f',
      imya: $('bl-zn-imya')?.value || '',
      delo: $('bl-zn-delo')?.value || '',
      sluchay: $('bl-zn-sluchay')?.value || '',
      urok: $('bl-zn-urok')?.value || '',
      avtorRod: $('bl-uchenik-rod')?.value || 'm',
    },
  };
}

function obnovitPreview() {
  const d = chitatDannyye();
  const listy = sobratListyProekta(d);
  const kont = $('bl-preview');
  if (kont) {
    kont.innerHTML = listy.map((spisok, i) => {
      const overlay = i === 0 && fotoDataUrl
        ? `<image href="${fotoDataUrl}" x="55" y="110" width="100" height="96" preserveAspectRatio="xMidYMid slice"/>`
        : '';
      return `<div class="bogat-list"><svg viewBox="0 0 210 297" aria-label="Лист проекта ${i + 1}"><rect width="210" height="297" fill="#fff"/>${vSvg(spisok)}${overlay}</svg></div>`;
    }).join('');
  }
  const itog = $('bl-itog');
  if (itog) {
    const p = najtiCheloveka(d.chelovekId);
    const k = d.rezhim === 'znakomyy'
      ? `Готово: 2 листа А4 о знакомом (${d.znakomyy.imya || 'без имени'})`
      : `Готово: 2 листа А4 – ${p.imya} (${p.rozhdenie}–${p.smert})`;
    itog.textContent = bezDlinnogoTire(k);
  }
}

function obnovitRasskaz() {
  const d = chitatDannyye();
  const dlina = Number($('bl-dlina')?.value || 8);
  const stroki = sobratRasskaz(d, dlina);
  const box = $('bl-rasskaz');
  if (!box) return;
  box.innerHTML = stroki.map((s) => {
    const selIdx = vybranyZameny[`${dlina}-${s.n}`] ?? 0;
    const tekst = s.varianty[selIdx] || s.tekst;
    const opts = s.varianty.map((v, i) => `<option value="${i}"${i === selIdx ? ' selected' : ''}>${esc(v)}</option>`).join('');
    return `<li><div>${esc(tekst)}</div><select class="bogat-zamena" data-dlina="${dlina}" data-n="${s.n}" aria-label="Заменить предложение ${s.n}">${opts}</select></li>`;
  }).join('');
}

function obnovitZnakomyy() {
  const d = chitatDannyye();
  const r = sobratZnakomyy(d.znakomyy, seedZnakomyy);
  const el = $('bl-zn-otvet');
  if (el) {
    el.innerHTML = `<p><strong>${esc(r.zagolovok)}</strong></p><p>${esc(r.tekst)}</p>`;
  }
}

function obnovitTablicu() {
  const kat = $('bl-filtr-kat')?.value || 'vse';
  const q = $('bl-filtr-poisk')?.value || '';
  const list = filtrLyudey(kat, q);
  const tbody = $('bl-tablica-body');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="2">По этому запросу никого не нашлось. Попробуйте другое слово.</td></tr>';
    return;
  }
  tbody.innerHTML = list.map((p) => (
    `<tr><td><strong>${esc(p.imya)}</strong> (${p.rozhdenie}–${p.smert})<br><span class="hint">${esc(p.kem)}</span></td>` +
    `<td>${esc(p.dlyaLyudey)}. <span class="hint">${esc(p.urok)}</span></td></tr>`
  )).join('');
}

function pokazatVoprosVik() {
  const box = $('bl-vik');
  if (!box) return;
  const q = VIKTORINA[vikIdx];
  vikOtvechen = false;
  box.innerHTML =
    `<p class="sk-schet">Вопрос ${vikIdx + 1} из ${VIKTORINA.length}. Верно: ${vikVerno} из ${vikVsego}</p>` +
    `<p><strong>${esc(q.vopros)}</strong></p>` +
    `<div class="bogat-vik-var">${q.varianty.map((v, i) => `<button type="button" class="btn" data-vik-i="${i}">${esc(v)}</button>`).join('')}</div>` +
    `<p id="bl-vik-itog" class="sk-itog" role="status"></p>` +
    `<div id="bl-vik-razbor" class="bogat-razbor" hidden></div>` +
    `<div class="bogat-knopki"><button type="button" class="btn primary" id="bl-vik-dalshe">Следующий вопрос</button> <button type="button" class="btn" id="bl-vik-sbros">Начать заново</button></div>`;
}

function obrabotatFoto(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxSide = 1600;
      let w = img.width;
      let h = img.height;
      const scale = Math.min(1, maxSide / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      fotoDataUrl = canvas.toDataURL('image/jpeg', 0.86);
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        fotoJpgBytes = new Uint8Array(await blob.arrayBuffer());
        obnovitPreview();
      }, 'image/jpeg', 0.86);
    };
    img.src = String(reader.result);
  };
  reader.readAsDataURL(file);
}

let shriftyKesh = null;
async function zagruzitShrifty() {
  if (shriftyKesh) return shriftyKesh;
  const [r1, r2] = await Promise.all([
    fetch('../../fonts/PTSans-Regular.ttf'),
    fetch('../../fonts/PTSans-Bold.ttf'),
  ]);
  const [b1, b2] = await Promise.all([r1.arrayBuffer(), r2.arrayBuffer()]);
  shriftyKesh = [new Uint8Array(b1), new Uint8Array(b2)];
  return shriftyKesh;
}

async function skachatPdf(btn) {
  schitaem('bogat');
  const status = $('bl-pdf-status');
  if (status) status.textContent = 'Собираю PDF...';
  try {
    const d = chitatDannyye();
    const listy = sobratListyProekta(d);
    const shrifty = await zagruzitShrifty();
    const fony = fotoJpgBytes ? { 0: { jpg: fotoJpgBytes, x: 55, y: 110, w: 100, h: 96 } } : {};
    const bytes = await listyPdf(listy, shrifty, 'Богатства, отданные людям', fony);
    savePdf(bytes, 'proekt-bogatstva-otdannye-lyudyam.pdf', btn);
    if (status) status.textContent = 'Готово: файл PDF сохранён.';
  } catch (e) {
    if (status) status.textContent = 'Не удалось собрать PDF. Попробуйте скачать рассказ текстом.';
  }
}

function skachatTekst() {
  schitaem('bogat');
  const d = chitatDannyye();
  const dlina = Number($('bl-dlina')?.value || 8);
  const rasskaz = sobratRasskaz(d, dlina).map((s) => s.varianty[vybranyZameny[`${dlina}-${s.n}`] ?? 0] || s.tekst).join('\n');
  const p = najtiCheloveka(d.chelovekId);
  const content = bezDlinnogoTire(
    `Проект «Богатства, отданные людям»\n` +
    `Автор: ${d.uchenik || 'Коля'}, класс: ${d.klass || '3 «А»'}, место: ${d.gorod || 'наш город'}\n` +
    `Герой: ${d.rezhim === 'znakomyy' ? (d.znakomyy.imya || 'Мой знакомый') : `${p.imya} (${p.rozhdenie}–${p.smert})`}\n\n` +
    `${d.svoyTekst || rasskaz}\n`
  );
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rasskaz-bogatstva-otdannye-lyudyam.txt';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function zapomnit() {
  const status = $('bl-save-status');
  try {
    const d = chitatDannyye();
    delete d.estFoto;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    if (status) status.textContent = 'Сохранено только на этом устройстве.';
  } catch {
    if (status) status.textContent = 'Не удалось сохранить в браузере.';
  }
}

function steret() {
  const status = $('bl-save-status');
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (status) status.textContent = 'Сохранённые данные стёрты.';
  } catch {
    if (status) status.textContent = 'Данные очищены.';
  }
}

function zagruzitEsliEst() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.uchenik && $('bl-uchenik')) $('bl-uchenik').value = d.uchenik;
    if (d.uchenikRod && $('bl-uchenik-rod')) $('bl-uchenik-rod').value = d.uchenikRod;
    if (d.klass && $('bl-klass')) $('bl-klass').value = d.klass;
    if (d.gorod && $('bl-gorod')) $('bl-gorod').value = d.gorod;
    if (d.chelovekId && $('bl-chelovek')) $('bl-chelovek').value = d.chelovekId;
    if (d.svoyTekst && $('bl-tekst')) $('bl-tekst').value = d.svoyTekst;
  } catch {
    /* без сохранённых данных */
  }
}

function init() {
  zapolnitSelect($('bl-chelovek'), LYUDI.map((p) => [p.id, `${p.imya} (${p.rozhdenie}–${p.smert})`]), 'pirogov');
  zapolnitSelect($('bl-vstuplenie'), KUSOCHKI.vstuplenie.map((s) => [s, s]), KUSOCHKI.vstuplenie[0]);
  zapolnitSelect($('bl-otnoshenie'), KUSOCHKI.otnoshenie.map((s) => [s, s]), KUSOCHKI.otnoshenie[0]);
  zapolnitSelect($('bl-zn-rol'), ZN_ROLI, 'uchitel');
  zapolnitSelect($('bl-filtr-kat'), [['vse', 'Все направления'], ...KATEGORII], 'vse');

  const vopBox = $('bl-voprosy-klass');
  if (vopBox) {
    vopBox.innerHTML = VOPROSY_KLASS.map(([q, a], i) => (
      `<div class="bogat-vopros"><strong>${i + 1}. ${esc(q)}</strong><span>${esc(a)}</span></div>`
    )).join('');
  }

  zagruzitEsliEst();

  for (const id of ['bl-rezhim', 'bl-chelovek', 'bl-uchenik', 'bl-uchenik-rod', 'bl-klass', 'bl-gorod', 'bl-ramka', 'bl-vstuplenie', 'bl-otnoshenie', 'bl-tekst', 'bl-dlina']) {
    const el = $(id);
    if (el) el.addEventListener('input', () => { schitaem('bogat'); obnovitPreview(); obnovitRasskaz(); obnovitZnakomyy(); });
    if (el) el.addEventListener('change', () => { schitaem('bogat'); obnovitPreview(); obnovitRasskaz(); obnovitZnakomyy(); });
  }

  for (const id of ['bl-zn-rol', 'bl-zn-rod', 'bl-zn-imya', 'bl-zn-delo', 'bl-zn-sluchay', 'bl-zn-urok']) {
    const el = $(id);
    if (el) el.addEventListener('input', () => { schitaem('bogat'); obnovitZnakomyy(); obnovitPreview(); });
    if (el) el.addEventListener('change', () => { schitaem('bogat'); obnovitZnakomyy(); obnovitPreview(); });
  }

  $('bl-zn-drugoy')?.addEventListener('click', () => {
    schitaem('bogat');
    seedZnakomyy++;
    obnovitZnakomyy();
    obnovitPreview();
  });

  $('bl-foto')?.addEventListener('change', (e) => {
    schitaem('bogat');
    const file = e.target.files?.[0];
    if (file) obrabotatFoto(file);
  });
  $('bl-foto-sbros')?.addEventListener('click', () => {
    fotoDataUrl = null;
    fotoJpgBytes = null;
    if ($('bl-foto')) $('bl-foto').value = '';
    obnovitPreview();
  });

  $('bl-pdf')?.addEventListener('click', (e) => skachatPdf(e.currentTarget));
  $('bl-txt')?.addEventListener('click', skachatTekst);
  $('bl-save')?.addEventListener('click', zapomnit);
  $('bl-clear')?.addEventListener('click', steret);

  $('bl-rasskaz')?.addEventListener('change', (e) => {
    const sel = e.target.closest('.bogat-zamena');
    if (!sel) return;
    schitaem('bogat');
    vybranyZameny[`${sel.dataset.dlina}-${sel.dataset.n}`] = Number(sel.value);
    obnovitRasskaz();
  });

  $('bl-filtr-kat')?.addEventListener('change', obnovitTablicu);
  $('bl-filtr-poisk')?.addEventListener('input', obnovitTablicu);

  $('bl-vik')?.addEventListener('click', (e) => {
    const btnVar = e.target.closest('[data-vik-i]');
    if (btnVar && !vikOtvechen) {
      schitaem('bogat');
      vikOtvechen = true;
      const vibor = Number(btnVar.dataset.vikI);
      const q = VIKTORINA[vikIdx];
      vikVsego++;
      const verno = vibor === q.verno;
      if (verno) vikVerno++;
      btnVar.classList.add(verno ? 'bogat-da' : 'bogat-net');
      const rightBtn = $('bl-vik')?.querySelector(`[data-vik-i="${q.verno}"]`);
      if (rightBtn) rightBtn.classList.add('bogat-da');
      const itog = $('bl-vik-itog');
      if (itog) {
        itog.textContent = verno ? 'Верно!' : 'Не совсем. Посмотри разбор ниже.';
        itog.className = `sk-itog ${verno ? 'da' : 'net'}`;
      }
      const razbor = $('bl-vik-razbor');
      if (razbor) {
        razbor.innerHTML = `<p><strong>Верный ответ:</strong> ${esc(q.varianty[q.verno])}.</p><p>${esc(q.poyasnenie)}</p>`;
        razbor.hidden = false;
      }
      return;
    }
    if (e.target.closest('#bl-vik-dalshe')) {
      schitaem('bogat');
      vikIdx = (vikIdx + 1) % VIKTORINA.length;
      pokazatVoprosVik();
    }
    if (e.target.closest('#bl-vik-sbros')) {
      vikIdx = 0;
      vikVerno = 0;
      vikVsego = 0;
      pokazatVoprosVik();
    }
  });

  obnovitPreview();
  obnovitRasskaz();
  obnovitZnakomyy();
  obnovitTablicu();
  pokazatVoprosVik();
  gotovo('bogat');
}

init();
