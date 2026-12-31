// Фото в рамку: снимок двигают и приближают прямо на листе, потом сохраняют картинкой или печатают. Фото никуда не отправляется.
import { BLIZHE, celikom, naListe, okno, ulozhit, vidno } from './engine/foto-ramka.js';
import { stroki } from './engine/pismo.js';
import { fayl, pole, RAMKI, razmery } from './engine/ramki.js';
import { shirina } from './engine/shirina.js';
import { otkrytFoto } from './pick.js';
import { savePdf, savePng } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('foto-ramka');
const kit = form.closest('.pismo-kit'); // форма и предпросмотр вместе
const [view, note, lenta] = ['view', 'note', 'lenta'].map((n) => document.getElementById(`foto-ramka-${n}`));
const papka = form.dataset.papka; // где лежат сами рамки
const el = form.elements;
const holst = document.createElement('canvas');
holst.setAttribute('role', 'img');
view.prepend(holst);
const SHRIFT = 'PT Sans dlya foto';
const BOLSHE = 4000; // большая сторона снимка, точек: больше листу А4 не нужно, а телефону тяжело

let id = form.dataset.ramka;
let foto = null; // { kartinka, w, h }
let mesto = { mash: 1, x: 0, y: 0 };
let ramka = null; // { id, l, img } — та, что уже загрузилась

const lezha = () => (el.list.value ? el.list.value === 'l' : !!foto && foto.w > foto.h);
const adres = (l, tip) => `${tip === 'pdf' ? '../../pdf/ramki-a4/' : papka}${fayl(id, { lezha: l })}.${tip}`; // листы PDF – во втором репозитории
const holstik = (width, height) => { const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) }); return [c, c.getContext('2d')]; };

/* ---------- Рисуем лист ---------- */

/** Пока фото не выбрано: небо, холмы и «Ваше фото». */
function zaglushka(g, o) {
  g.save();
  g.beginPath();
  g.rect(o.x, o.y, o.w, o.h);
  g.clip();
  const nebo = g.createLinearGradient(0, o.y, 0, o.y + o.h);
  nebo.addColorStop(0, '#9fd4f2');
  nebo.addColorStop(1, '#eaf7fd');
  g.fillStyle = nebo;
  g.fillRect(o.x, o.y, o.w, o.h);
  const krug = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  krug(o.x + o.w * 0.72, o.y + o.h * 0.27, 13, '#ffd84d');
  krug(o.x + o.w * 0.2, o.y + o.h * 1.05, o.w * 0.5, '#8ccf8a');
  krug(o.x + o.w * 0.85, o.y + o.h * 1.12, o.w * 0.52, '#6dbb74');
  g.fillStyle = '#22313d';
  g.font = '600 13px Onest, sans-serif';
  g.textAlign = 'center';
  g.fillText('Ваше фото', o.x + o.w / 2, o.y + o.h * 0.5);
  g.restore();
}
function nadpis(g, l) {
  const t = el.nadpis.value.trim();
  if (!t) return;
  const p = pole(id, l); // здесь нет рисунков рамки
  let size = 17;
  let list;
  do { size -= 0.5; list = stroki(t, size, p.w, true); } while (size > 5 && (list.length > 2 || list.some((q) => shirina(q, size, true) > p.w)));
  const shag = size * 1.12;
  const y = el.gde.value === 'verh' ? p.y + size : p.y + p.h - size * 0.3 - shag * (list.length - 1);
  g.font = `700 ${size}px "${SHRIFT}"`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.24;
  g.strokeStyle = '#ffffff'; // белая кайма: слова читаются на любом снимке
  g.fillStyle = RAMKI[id].c;
  for (const kak of ['strokeText', 'fillText']) list.forEach((q, i) => g[kak](q, p.x + p.w / 2, y + i * shag));
}
function list(g, k, l) { // k — точек в миллиметре
  const [W, H] = razmery(l);
  const o = okno(id, l);
  g.setTransform(k, 0, 0, k, 0, 0);
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);
  if (foto) {
    const { otkuda: a, kuda: b } = vidno(foto, o, ulozhit(foto, o, mesto));
    g.drawImage(foto.kartinka, a.x, a.y, a.w, a.h, b.x, b.y, b.w, b.h);
  } else zaglushka(g, o);
  g.drawImage(ramka.img, 0, 0, W, H);
  nadpis(g, l);
}
function pokazat() {
  if (!ramka) return;
  const [W, H] = razmery(ramka.l);
  view.classList.toggle('lezha', ramka.l);
  const k = Math.min(1654, Math.round((holst.clientWidth || 380) * Math.min(2, devicePixelRatio || 1))) / W;
  if (holst.width !== Math.round(W * k) || holst.height !== Math.round(H * k)) Object.assign(holst, { width: Math.round(W * k), height: Math.round(H * k) });
  list(holst.getContext('2d'), k, ramka.l);
  holst.setAttribute('aria-label', `${foto ? 'Ваше фото' : 'Место для фото'} в рамке «${RAMKI[id].n}»`);
}

const kesh = new Map();
function kartinka(url) {
  if (!kesh.has(url)) {
    const img = Object.assign(new Image(), { src: url });
    kesh.set(url, img.decode().then(() => img, (e) => { kesh.delete(url); throw e; }));
  }
  return kesh.get(url);
}
let shrift = null;
const bukvy = () => (shrift ??= new FontFace(SHRIFT, `url(${new URL('../fonts/PTSans-Bold.ttf', import.meta.url)})`, { weight: '700' }).load().then((f) => document.fonts.add(f)));
let nomer = 0;
/** Сменились рамка, лист или надпись: дождаться картинки и букв, потом перерисовать. */
async function obnovit() {
  const n = ++nomer;
  const [kto, l] = [id, lezha()];
  try {
    const [img] = await Promise.all([kartinka(adres(l, 'png')), el.nadpis.value.trim() && bukvy()]);
    if (n !== nomer) return; // пока грузилась, выбрали другую
    ramka = { id: kto, l, img };
    if (foto) postavit(mesto);
    pokazat();
  } catch {
    note.textContent = 'Рамка не загрузилась. Проверьте интернет и выберите её ещё раз.';
  }
}

/* ---------- Снимок: сдвиг, приближение, поворот ---------- */

function postavit(m) {
  const o = okno(id, ramka.l);
  const u = ulozhit(foto, o, m);
  mesto = { mash: u.mash, x: u.sdvigX, y: u.sdvigY };
  const samoe = celikom(foto, o);
  el.mash.value = Math.round((Math.log(u.mash / samoe) / Math.log(BLIZHE / samoe)) * 100); // ползунок: целиком … впятеро
}
const podvinut = (dx, dy) => postavit({ ...mesto, x: mesto.x + dx, y: mesto.y + dy });
/** Приблизить так, чтобы точка (мм) осталась под пальцем. */
function blizhe(k, [x, y]) {
  const o = okno(id, ramka.l);
  const m = Math.min(BLIZHE, Math.max(celikom(foto, o), mesto.mash * k)) / mesto.mash;
  const [dx, dy] = [x - o.x - o.w / 2, y - o.y - o.h / 2];
  postavit({ mash: mesto.mash * m, x: dx - (dx - mesto.x) * m, y: dy - (dy - mesto.y) * m });
}
const palcy = new Map();
const tochka = (e) => { const r = holst.getBoundingClientRect(); const k = razmery(ramka.l)[0] / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
const seredina = (a) => [0, 1].map((i) => a.reduce((s, q) => s + q[i], 0) / a.length);
holst.addEventListener('pointerdown', (e) => {
  if (!foto || !ramka) return;
  holst.setPointerCapture(e.pointerId);
  palcy.set(e.pointerId, tochka(e));
});
holst.addEventListener('pointermove', (e) => {
  if (!palcy.has(e.pointerId)) return;
  const bylo = [...palcy.values()];
  palcy.set(e.pointerId, tochka(e));
  const stalo = [...palcy.values()];
  const [a, b] = [seredina(bylo), seredina(stalo)];
  podvinut(b[0] - a[0], b[1] - a[1]);
  const mezhdu = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
  if (stalo.length > 1) blizhe(mezhdu(stalo) / Math.max(1, mezhdu(bylo)), b);
  pokazat();
});
for (const end of ['pointerup', 'pointercancel']) holst.addEventListener(end, (e) => palcy.delete(e.pointerId));
holst.addEventListener('click', () => { if (!foto) el.file.click(); });
holst.addEventListener('wheel', (e) => { // только с Ctrl или щипком на тачпаде: простая прокрутка листает страницу
  if (!foto || !ramka || !e.ctrlKey) return;
  e.preventDefault();
  blizhe(Math.exp(-e.deltaY / 200), tochka(e));
  pokazat();
}, { passive: false });
holst.addEventListener('keydown', (e) => {
  const s = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
  if (!s || !foto || !ramka) return;
  e.preventDefault();
  podvinut(...s);
  pokazat();
});

async function otkryt(file) {
  note.textContent = '';
  let b;
  try {
    b = await otkrytFoto(file);
  } catch {
    note.textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    return;
  }
  const k = Math.min(1, BOLSHE / Math.max(b.width, b.height));
  if (k < 1) {
    const [c, g] = holstik(b.width * k, b.height * k);
    g.imageSmoothingQuality = 'high';
    g.drawImage(b, 0, 0, c.width, c.height);
    b.close();
    b = c;
  }
  foto = { kartinka: b, w: b.width, h: b.height };
  mesto = { mash: 1, x: 0, y: 0 };
  kit.classList.add('est-foto');
  holst.tabIndex = 0;
  form.querySelector('.drop strong').textContent = 'Другое фото';
  obnovit();
}
const DELA = {
  celikom: () => postavit({ mash: 0, x: 0, y: 0 }),
  zapolnit: () => postavit({ mash: 1, x: 0, y: 0 }),
  povernut() {
    const [c, g] = holstik(foto.h, foto.w);
    g.translate(foto.h, 0);
    g.rotate(Math.PI / 2);
    g.drawImage(foto.kartinka, 0, 0);
    foto = { kartinka: c, w: c.width, h: c.height };
    mesto = { mash: 1, x: 0, y: 0 };
    obnovit(); // лист «по фото» тоже повернётся
  },
};

/* ---------- Сохранить ---------- */

const bajty = (c, tip) => new Promise((ok, net) => c.toBlob((b) => (b ? ok(b.arrayBuffer()) : net(new Error(tip))), tip, 0.92));
const SOHRANIT = {
  async jpg(l) {
    await Promise.all([ramka.img.decode(), el.nadpis.value.trim() && bukvy()]);
    const [c, g] = holstik(ramka.img.naturalWidth, ramka.img.naturalHeight);
    list(g, c.width / razmery(l)[0], l);
    savePng(c, 'Фото в рамке.jpg', undefined, 'image/jpeg');
  },
  async pdf(l) {
    const [{ PDFDocument, rgb }, fon] = await Promise.all([import('pdf-lib'), fetch(adres(l, 'pdf')).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), el.nadpis.value.trim() && bukvy()]);
    const doc = await PDFDocument.create();
    doc.setTitle('Фото в рамке');
    const MM = 72 / 25.4;
    const PX = 300 / 25.4;
    // Снимок — как есть, до 300 точек на дюйм; рамка — линиями, поэтому чёткая; надпись — прозрачной картинкой
    const o = okno(id, l);
    const { otkuda: a, kuda: b } = vidno(foto, o, ulozhit(foto, o, mesto));
    const k = Math.min(1, (b.w * PX) / a.w);
    const [c, g] = holstik(a.w * k, a.h * k);
    g.imageSmoothingQuality = 'high';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(foto.kartinka, a.x, a.y, a.w, a.h, 0, 0, c.width, c.height);
    const jpg = await doc.embedJpg(await bajty(c, 'image/jpeg'));
    const [w0, h0] = razmery(l);
    let slova = null;
    if (el.nadpis.value.trim()) {
      const [s, q] = holstik(w0 * 8, h0 * 8);
      q.setTransform(8, 0, 0, 8, 0, 0);
      nadpis(q, l);
      slova = await doc.embedPng(await bajty(s, 'image/png'));
    }
    const [vektor] = await doc.embedPdf(fon);
    const { list: [W, H], mesta } = naListe(Number(el.skolko.value), l);
    const page = doc.addPage([W * MM, H * MM]);
    const tut = (x, y, w, h) => ({ x: x * MM, y: (H - y - h) * MM, width: w * MM, height: h * MM });
    for (const m of mesta) {
      const z = m.w / w0;
      page.drawImage(jpg, tut(m.x + b.x * z, m.y + b.y * z, b.w * z, b.h * z));
      page.drawPage(vektor, tut(m.x, m.y, m.w, m.h));
      if (slova) page.drawImage(slova, tut(m.x, m.y, m.w, m.h));
    }
    // где резать
    const rez = (x1, y1, x2, y2) => page.drawLine({ start: { x: x1 * MM, y: y1 * MM }, end: { x: x2 * MM, y: y2 * MM }, thickness: 0.5, color: rgb(0.6, 0.6, 0.6), dashArray: [4, 4] });
    if (mesta.some((m) => m.x)) rez(W / 2, 0, W / 2, H);
    if (mesta.some((m) => m.y)) rez(0, H / 2, W, H / 2);
    savePdf(await doc.save(), 'Фото в рамке.pdf', form);
  },
};
async function sohranit(tip) {
  if (!foto || !ramka) {
    note.textContent = 'Сначала выберите фото.';
    el.file.focus();
    return;
  }
  const knopki = [...form.querySelectorAll('button')];
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = '';
  try {
    await SOHRANIT[tip](ramka.l);
    goal('download', { mode: 'foto-ramka', kind: id, fayl: tip, pages: 1 });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}

/* ---------- Кнопки и лента рамок ---------- */

function pokazatLentu() {
  lenta.replaceChildren(...Object.keys(RAMKI).filter((k) => RAMKI[k].r === el.tema.value).map((k) => {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'ramka', value: k, checked: k === id });
    label.append(input, Object.assign(new Image(), { src: `${papka}${fayl(k)}.webp`, width: 420, height: 594, alt: RAMKI[k].n, title: RAMKI[k].n }));
    return label;
  }));
  const vybrana = lenta.querySelector(':checked')?.parentElement;
  if (vybrana) lenta.scrollLeft = vybrana.offsetLeft - lenta.offsetLeft - 20;
}
kit.addEventListener('input', ({ target }) => {
  if (target.name === 'mash') {
    if (!foto || !ramka) return;
    const samoe = celikom(foto, okno(id, ramka.l));
    postavit({ ...mesto, mash: samoe * (BLIZHE / samoe) ** (target.value / 100) });
    return pokazat();
  }
  if (target.name === 'tema') {
    if (RAMKI[id].r !== target.value) id = Object.keys(RAMKI).find((k) => RAMKI[k].r === target.value);
    pokazatLentu();
  }
  if (target.name === 'ramka') id = target.value;
  if (target.name !== 'file' && target.name !== 'skolko') obnovit();
});
el.file.addEventListener('click', () => { import('pdf-lib').catch(() => {}); }); // подтянется, пока человек выбирает фото
el.file.addEventListener('change', () => { if (el.file.files[0]) otkryt(el.file.files[0]); });
document.addEventListener('paste', (e) => { const f = [...(e.clipboardData?.files ?? [])].find((q) => q.type.startsWith('image/')); if (f) otkryt(f); });
for (const b of kit.querySelectorAll('[data-delo]')) b.addEventListener('click', () => { if (foto && ramka) { DELA[b.dataset.delo](); pokazat(); } });
form.addEventListener('submit', (e) => { e.preventDefault(); sohranit('jpg'); });
form.querySelector('[data-tip="pdf"]').addEventListener('click', () => sohranit('pdf'));

document.addEventListener('click', (e) => { // карточка с рамкой: берём её и зовём выбрать фото
  const a = e.target.closest('[data-vstavit]');
  if (!a) return;
  e.preventDefault();
  const li = a.closest('li');
  id = li.dataset.ramka;
  el.tema.value = RAMKI[id].r;
  el.list.value = li.hasAttribute('data-lezha') ? 'l' : '';
  pokazatLentu();
  obnovit();
  document.getElementById('sdelat').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (!foto) el.file.click();
});
addEventListener('resize', pokazat);

el.tema.value = RAMKI[id].r;
pokazatLentu();
obnovit();
