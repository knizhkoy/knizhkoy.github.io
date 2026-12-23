// Школьный проект: отметить, кто войдёт, вписать имя, сразу увидеть листы и скачать PDF или Word. Всё собирается в браузере.
import { razlozhit, sobrat, vSvg } from './engine/proekt.js';
import { otkrytFoto } from './pick.js';
import { savePdf, saveWord } from './save-pdf.js';
import { goal } from './stats.js';
import { sheetsWord } from './words.js';

const form = document.getElementById('proekt');
const [view, schyot, note, svoi] = ['proekt-view', 'proekt-schyot', 'proekt-note', 'proekt-svoi'].map((id) => document.getElementById(id));
const strelki = [...document.querySelectorAll('[data-proekt-list]')];
const pdfKnopka = form.querySelector('[type="submit"]');
const val = (n) => form.elements.namedItem(n).value;
const D = await fetch('proekt.json').then((r) => { if (!r.ok) throw new Error('proekt.json'); return r.json(); }).catch((e) => { note.textContent = 'Листы не загрузились. Проверьте интернет и обновите страницу.'; throw e; });

const snimki = new Map(); // своя страница → готовая картинка (canvas)
const URLY = new WeakMap(); // canvas → адрес для показа
let nomer = 0; // какой лист на экране

/* ---------- Что выбрано ---------- */

const otmecheny = (n) => [...form.querySelectorAll(`[name="${n}"]:checked`)].map((e) => e.value);
const svoyaStranica = (f) => {
  const v = (n) => f.querySelector(`[name="${n}"]`).value.trim();
  return { id: f.dataset.id, zag: v('zag'), lenta: v('lenta'), kart: snimki.has(f.dataset.id) ? f.dataset.id : undefined, fakt: v('fakt'), bloki: D.svoiSlova[v('chto')].map((k, i) => [k, v(`blok${i}`)]) };
};
const oform = () => ({ cvetno: val('cvet') === 'cvet', gotovo: val('tekst') === 'gotovo', cveta: D.cveta, akcent: D.akcent });
const listy = () => sobrat(D, { ...Object.fromEntries(['imya', 'klass', 'shkola', 'uchitel', 'gorod', 'god'].map((n) => [n, val(n)])), vidy: otmecheny('vid'), listy: otmecheny('list'), svoi: [...svoi.children].map(svoyaStranica) });
const fayl = (kart) => `kart/${kart}${val('cvet') === 'cvet' ? '' : '-raskraska'}`;

/* ---------- Лист на экране ---------- */

const adres = (kart) => { const s = snimki.get(kart); if (!s) return `${fayl(kart)}.webp`; if (!URLY.has(s)) URLY.set(s, s.toDataURL('image/jpeg', 0.86)); return URLY.get(s); };
function draw() {
  const vse = listy();
  nomer = Math.max(0, Math.min(nomer, vse.length - 1));
  const l = vse[nomer];
  view.innerHTML = l ? `<svg viewBox="0 0 210 297" role="img" aria-label="Лист ${nomer + 1}">${vSvg(razlozhit(l, oform()), (q) => `<image href="${adres(q.kart)}" x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}"/>`)}</svg>` : '<p>Отметьте хотя бы один лист.</p>';
  schyot.textContent = l ? `${nomer + 1} из ${vse.length}` : '';
  strelki.forEach((b) => { b.disabled = !vse[nomer + Number(b.dataset.proektList)]; });
  pdfKnopka.textContent = `Скачать PDF, ${sheetsWord(vse.length)}`;
  form.querySelectorAll('.primary, [data-word]').forEach((b) => (b.disabled = !vse.length));
}
strelki.forEach((b) => b.addEventListener('click', () => { nomer += Number(b.dataset.proektList); draw(); }));
/** Показать лист, который только что поменяли. */
function pokazat(id) {
  const i = listy().findIndex((l) => l.id === id);
  if (i >= 0) nomer = i;
}
form.addEventListener('input', ({ target }) => {
  const svoya = target.closest('#proekt-svoi > *');
  if (target.type === 'file') return;
  if (svoya) {
    if (target.name === 'chto') podpisi(svoya);
    pokazat(svoya.dataset.id);
  } else if (target.name === 'vid' || target.name === 'list') { if (target.checked) pokazat(target.value); } else if (!['cvet', 'tekst'].includes(target.name)) pokazat('oblozhka');
  draw();
});

/* ---------- Свои страницы ---------- */

const podpisi = (f) => D.svoiSlova[f.querySelector('[name="chto"]').value].forEach((k, i) => { f.querySelectorAll('[data-blok]')[i].textContent = k; });
function dobavit() {
  const f = document.createElement('fieldset');
  f.dataset.id = `svoe-${Date.now().toString(36)}`;
  f.innerHTML = `<legend>Своя страница</legend>
    <label>Кто это <select name="chto">${Object.keys(D.svoiSlova).map((k) => `<option value="${k}">${D.svoiNazvaniya[k]}</option>`).join('')}</select></label>
    <label>Название <input name="zag" maxlength="60" autocomplete="off"></label>
    <label>Цвет страницы <select name="lenta"><option value="">не знаю</option>${Object.entries(D.cveta).map(([k, [, name]]) => `<option value="${k}">${name.split(' ')[0].toLowerCase()}</option>`).join('')}</select></label>
    <label>Фото или рисунок <input type="file" accept="image/*"></label>
    ${[0, 1, 2, 3, 4].map((i) => `<label class="full"><span data-blok></span> <textarea name="blok${i}" rows="2" maxlength="260"></textarea></label>`).join('')}
    <label class="full">Интересно <textarea name="fakt" rows="2" maxlength="200"></textarea></label>
    <p class="full"><button class="btn" type="button" data-ubrat>Убрать эту страницу</button></p>`;
  svoi.append(f);
  podpisi(f);
  pokazat(f.dataset.id);
  draw();
  f.querySelector('[name="zag"]').focus();
}
form.querySelector('[data-dobavit]').addEventListener('click', dobavit);
svoi.addEventListener('click', ({ target }) => {
  if (!('ubrat' in target.dataset)) return;
  const f = target.closest('fieldset');
  snimki.delete(f.dataset.id);
  f.remove();
  draw();
});
/** Снимок или рисунок → картинка листа: углы закруглены, как у остальных. Широкий заполняет её целиком, высокий виден весь. */
function vRamku(bmp) {
  const [w, h, r] = [1188, 724, 36];
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.beginPath();
  g.moveTo(r + 3, 3); g.arcTo(w - 3, 3, w - 3, h - 3, r); g.arcTo(w - 3, h - 3, 3, h - 3, r); g.arcTo(3, h - 3, 3, 3, r); g.arcTo(3, 3, w - 3, 3, r); g.closePath();
  g.save();
  g.clip();
  g.imageSmoothingQuality = 'high';
  const [kw, kh] = [w / bmp.width, h / bmp.height];
  const k = bmp.width / bmp.height > 1.15 ? Math.max(kw, kh) : Math.min(kw, kh);
  g.drawImage(bmp, (w - bmp.width * k) / 2, (h - bmp.height * k) / 2, bmp.width * k, bmp.height * k);
  g.restore();
  g.lineWidth = 4.8;
  g.strokeStyle = '#222';
  g.stroke();
  return c;
}
svoi.addEventListener('change', async ({ target }) => {
  if (target.type !== 'file' || !target.files[0]) return;
  const { id } = target.closest('fieldset').dataset;
  note.textContent = '';
  try {
    const bmp = await otkrytFoto(target.files[0]);
    snimki.set(id, vRamku(bmp));
    bmp.close();
  } catch {
    note.textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    return;
  }
  pokazat(id);
  draw();
});

/* ---------- Файлы ---------- */

const load = async (adresFayla) => {
  const r = await fetch(adresFayla);
  if (!r.ok) throw new Error(adresFayla);
  return new Uint8Array(await r.arrayBuffer());
};
const jpg = (canvas) => new Promise((ok, net) => { canvas.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : net(new Error('jpg'))), 'image/jpeg', 0.9); });
const kartListov = (vse, o) => [...new Set(vse.flatMap((l) => razlozhit(l, o).flatMap((q) => q.kart ?? [])))];
async function vPdf(vse, o, nazvanie) {
  const kart = kartListov(vse, o);
  const [{ proektPdf }, regular, bold, ...bayty] = await Promise.all([
    import('./engine/proekt-pdf.js'),
    ...['Regular', 'Bold'].map((n) => load(new URL(`../fonts/PTSans-${n}.ttf`, import.meta.url))),
    ...kart.map(async (k) => (snimki.has(k) ? { jpg: await jpg(snimki.get(k)) } : { pdf: await load(`${fayl(k)}.pdf`) })),
  ]);
  return proektPdf(vse, o, Object.fromEntries(kart.map((k, i) => [k, bayty[i]])), [regular, bold], nazvanie);
}
/** Картинки для Word: он понимает jpg; столбик значков режем на отдельные. */
async function vWord(vse, o) {
  const kartinki = {};
  await Promise.all(kartListov(vse, o).map(async (k) => {
    if (snimki.has(k)) { kartinki[k] = await jpg(snimki.get(k)); return; }
    const img = new Image();
    img.src = `${fayl(k)}.webp`;
    await img.decode();
    const kuski = vse.find((l) => l.id === k && l.karty)?.karty;
    const snyat = (sverhu, w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, -sverhu); return jpg(c); };
    if (!kuski) kartinki[k] = await snyat(0, img.naturalWidth, img.naturalHeight);
    else await Promise.all(kuski.map(async (_, i) => { kartinki[`${k}-${i}`] = await snyat((img.naturalHeight / kuski.length) * i, img.naturalWidth, img.naturalWidth); }));
  }));
  const { docxProekt } = await import('./engine/docx-proekt.js');
  return docxProekt(vse, o, kartinki);
}
async function skachat(kuda) {
  const [vse, o] = [listy(), oform()];
  const knopki = form.querySelectorAll('.primary, [data-word]');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = 'Собираю…';
  try {
    const imya = `Проект ${D.tema}${val('imya').trim() ? `, ${val('imya').trim()}` : ''}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'word') saveWord(await vWord(vse, o), `${imya}.docx`, form); else savePdf(await vPdf(vse, o, imya), `${imya}.pdf`, form);
    note.textContent = '';
    goal('download', { mode: 'proekt', kind: form.dataset.vid, fayl: kuda, pages: vse.length }); // имена и свои тексты в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('pdf'); });
form.querySelector('[data-word]').addEventListener('click', () => skachat('word'));
draw(); // браузер мог восстановить выбор после «Назад»
