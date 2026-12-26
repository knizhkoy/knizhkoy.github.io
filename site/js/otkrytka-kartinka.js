// Открытки картинкой (с Новым годом, с днём рождения и другие): выбрать рисунок, вписать слова, отправить в чат или скачать.
import { listA4, MAKS, narisovat } from './engine/otkrytka-kartinka.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const blok = document.getElementById('podpis-otkrytki');
const { NADPISI, SLOVA } = await import(`./engine/otkrytki/${blok.dataset.nabor}.js`);
const knopki = [...document.querySelectorAll('[data-kart]')];
const menu = matchMedia('(hover: none)').matches && !!navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] });

blok.innerHTML = `<div class="ok-vid"><canvas width="1080" height="1440" role="img" aria-label="Готовая открытка"></canvas></div>
<div class="ok-polya">
  <label for="ok-nadpis">Надпись</label>
  <select id="ok-nadpis">${Object.keys(NADPISI).map((n) => `<option>${n}</option>`).join('')}<option value="">Своя надпись</option></select>
  <p id="ok-svoya-p" hidden><label for="ok-svoya">Ваша надпись</label><input type="text" id="ok-svoya" maxlength="${MAKS.zagolovok}" autocomplete="off" placeholder="С праздником, бабушка!"></p>
  <label for="ok-tekst">Пожелание</label>
  <textarea id="ok-tekst" rows="4" maxlength="${MAKS.tekst}" autocomplete="off" placeholder="Можно оставить пустым"></textarea>
  <button class="btn" type="button" id="ok-drugoe">Подобрать слова</button>
  <label for="ok-ot">От кого</label>
  <input type="text" id="ok-ot" maxlength="${MAKS.ot}" autocomplete="off" placeholder="Коля и Оля">
  <p class="ok-delo">${menu ? '<button class="btn primary" type="button" id="ok-otpravit">Отправить</button>' : ''}<button class="btn${menu ? '' : ' primary'}" type="button" id="ok-skachat">Скачать картинку</button><button class="btn" type="button" id="ok-pechat">Распечатать, А4</button></p>
  <p id="ok-slova" role="status"></p>
</div>`;
const el = (id) => document.getElementById(id);
const holst = blok.querySelector('canvas');
const c = holst.getContext('2d');
// Шрифт пожеланий берём, только когда начали писать. Не загрузится — выручит обычный с засечками.
const SHRIFTY = { Otkrytka: 'LiberationSerif-Regular', OtkrytkaRuka: 'MarckScript-Regular' };
function shrift(imya) {
  const f = SHRIFTY[imya];
  if (!f) return;
  delete SHRIFTY[imya];
  new FontFace(imya, `url(${new URL(`../fonts/${f}.ttf`, import.meta.url)})`).load().then((x) => { document.fonts.add(x); pokazat(); }).catch(() => {});
}

const zagruzka = new Map();
const kartinka = (src) => { if (!zagruzka.has(src)) zagruzka.set(src, new Promise((ok, net) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { zagruzka.delete(src); net(new Error('рисунок не загрузился')); }; i.src = src; })); return zagruzka.get(src); };
let vybrana = knopki[0];
let ochered = 0;
async function pokazat() {
  const nomer = ++ochered;
  const d = vybrana.dataset;
  try {
    const kart = await kartinka(d.kart);
    if (nomer !== ochered) return; // уже выбрали другую
    const nadpis = NADPISI[el('ok-nadpis').value];
    if (!nadpis || el('ok-ot').value) shrift('OtkrytkaRuka');
    if (el('ok-tekst').value) shrift('Otkrytka');
    const r = narisovat(c, kart, { nadpis, zagolovok: nadpis ? '' : el('ok-svoya').value, tekst: el('ok-tekst').value, ot: el('ok-ot').value, svobodno: +d.svobodno || undefined, cvet: d.cvet, ten: d.ten });
    el('ok-slova').textContent = r.vlezlo ? '' : 'Слова заходят на рисунок. Сократите пожелание или выберите открытку со свободным верхом.';
    blok.dataset.gotovo = '1';
  } catch { el('ok-slova').textContent = 'Рисунок не загрузился. Проверьте интернет и нажмите на открытку ещё раз.'; }
}
let svoyVybor = false; // надпись выбрал сам человек: другой рисунок её не меняет
function vybrat(k, prokrutit) {
  vybrana = k;
  if (!svoyVybor && NADPISI[k.dataset.nadpis]) el('ok-nadpis').value = k.dataset.nadpis;
  knopki.forEach((b) => b.setAttribute('aria-pressed', String(b === k)));
  pokazat();
  if (prokrutit) blok.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
knopki.forEach((b) => { b.hidden = false; b.addEventListener('click', () => vybrat(b, true)); });

el('ok-nadpis').addEventListener('change', () => { svoyVybor = true; const svoya = !el('ok-nadpis').value; el('ok-svoya-p').hidden = !svoya; if (svoya) el('ok-svoya').focus(); pokazat(); });
for (const id of ['ok-svoya', 'ok-tekst', 'ok-ot']) el(id).addEventListener('input', pokazat);
let slovo = -1;
el('ok-drugoe').addEventListener('click', () => { slovo = (slovo + 1) % SLOVA.length; el('ok-tekst').value = SLOVA[slovo]; el('ok-drugoe').textContent = 'Другие слова'; pokazat(); });
const otdat = (vMenu) => { savePng(holst, `${blok.dataset.imya}.jpg`, vMenu, 'image/jpeg'); goal('play', { igra: 'otkrytka-kartinkoy' }); };
el('ok-skachat').addEventListener('click', () => otdat(undefined));
el('ok-otpravit')?.addEventListener('click', () => otdat(true));
el('ok-pechat').addEventListener('click', async () => {
  const k = el('ok-pechat');
  k.disabled = true;
  try {
    const { PDFDocument } = await import('../vendor/pdf-lib.esm.min.js');
    const list = document.createElement('canvas');
    listA4(list.getContext('2d'), holst);
    const jpg = await new Promise((ok) => list.toBlob(ok, 'image/jpeg', 0.9));
    const doc = await PDFDocument.create();
    doc.setTitle('Открытка: сложить пополам два раза');
    doc.addPage([595.28, 841.89]).drawImage(await doc.embedJpg(await jpg.arrayBuffer()), { x: 0, y: 0, width: 595.28, height: 841.89 });
    savePdf(await doc.save(), `${blok.dataset.imya}.pdf`, k);
    el('ok-slova').textContent = 'Лист готов. Напечатайте с одной стороны и сложите пополам два раза, рисунком наружу.';
    goal('play', { igra: 'otkrytka-raspechatat' });
  } catch { el('ok-slova').textContent = 'Лист не собрался. Проверьте интернет и попробуйте ещё раз.'; }
  k.disabled = false;
});
vybrat(vybrana, false);
