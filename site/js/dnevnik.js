// Читательский дневник: выбрать книгу или вписать свою, увидеть лист, собрать страницы в дневник. Всё остаётся в браузере.
import { KNIGI } from './engine/dnevnik-knigi.js';
import { izKnigi, OBLOZHKI, oblozhka, POLYA, spisok, stranica, tolkoShapka } from './engine/dnevnik-list.js';
import { shrift } from './engine/holst.js';
import { vSvg } from './engine/list.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const KLUCH = 'knizhkoy-dnevnik';
const MAX = 60;
const $ = (id) => document.getElementById(`dn-${id}`);
const [form, moy] = [$('form'), $('moy')];
const el = form.elements;
const kartinki = new URL('../shablony/chitatelskiy-dnevnik/', import.meta.url);

/* ---------- Страница о книге ---------- */
const klass = Number(form.dataset.klass) || 0;
const poryadok = klass ? [klass, ...[1, 2, 3, 4].filter((k) => k !== klass)] : [1, 2, 3, 4];
el.kniga.append(...poryadok.map((k) => {
  const g = Object.assign(document.createElement('optgroup'), { label: `${k} класс` });
  g.append(...KNIGI.filter((q) => q.k === k).map((q) => new Option(`${q.n} (${q.a.split(' ')[0] === 'Русская' ? 'народная сказка' : q.a})`, q.id)));
  return g;
}));
const read = () => Object.fromEntries(Object.keys(POLYA).map((k) => [k, el[k].value.trim()]));
const naList = () => (el.shapka.checked ? tolkoShapka(read()) : read());
const svg = (list, chto, fon = '') => `<svg viewBox="0 0 210 297" role="img" aria-label="${chto}">${fon}${vSvg(list)}</svg>`;
const risovat = () => { $('list').innerHTML = svg(stranica(naList(), el.vid.value), 'Так будет выглядеть страница дневника'); };
function vzyat(id) {
  const q = KNIGI.find((x) => x.id === id);
  el.kniga.value = q ? id : '';
  const d = q ? izKnigi(q) : {};
  for (const k of Object.keys(POLYA)) if (k !== 'data') el[k].value = d[k] ?? '';
  if (q) el.vid.value = q.k < 3 ? 'm' : 's';
  else $('polya').open = true;
  $('note').textContent = '';
  risovat();
}
el.kniga.addEventListener('change', () => { vzyat(el.kniga.value); if (!el.kniga.value) el.avtor.focus(); });
form.addEventListener('input', (e) => { if (e.target !== el.kniga) risovat(); });
document.addEventListener('click', (e) => { const id = e.target.closest?.('a[data-kniga]')?.dataset.kniga; if (id) vzyat(id); });

/* ---------- Мой дневник ---------- */
const chitat = () => { try { return JSON.parse(localStorage.getItem(KLUCH)) || {}; } catch { return {}; } };
let dnevnik = { imya: '', klass: '', obl: 'kot', knigi: [], ...chitat() };
const zapomnit = () => { try { localStorage.setItem(KLUCH, JSON.stringify(dnevnik)); } catch { /* память закрыта: дневник живёт, пока открыта страница */ } };
const slovo = (n) => (n % 10 === 1 && n % 100 !== 11 ? 'страница' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'страницы' : 'страниц');
const adres = () => new URL(`obl-${dnevnik.obl}.webp`, kartinki).href;
function risovatMoy() {
  const n = dnevnik.knigi.length;
  const [x, y, w, h] = OBLOZHKI[dnevnik.obl].r;
  $('oblozhka').innerHTML = svg(oblozhka(dnevnik.obl, dnevnik), 'Обложка дневника', `<image href="${adres()}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`);
  $('knigi').replaceChildren(...dnevnik.knigi.map(({ d }, i) => {
    const li = document.createElement('li');
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: 'Убрать' });
    b.dataset.ubrat = i;
    b.setAttribute('aria-label', `Убрать: ${d.nazvanie || 'страница без названия'}`);
    li.append(Object.assign(document.createElement('span'), { textContent: d.nazvanie || 'Страница без названия' }), b);
    return li;
  }));
  $('schet').textContent = n ? `В дневнике ${n} ${slovo(n)}. Ещё добавятся обложка и список прочитанного.` : 'Пока пусто. Заполните страницу выше и нажмите «Добавить в дневник».';
  moy.querySelector('[data-ves]').disabled = !n;
  $('steret').hidden = !n;
}
form.querySelector('[data-dobavit]').addEventListener('click', () => {
  if (dnevnik.knigi.length >= MAX) { $('note').textContent = `В одном дневнике до ${MAX} страниц. Скачайте этот и начните новый.`; return; }
  dnevnik.knigi.push({ d: naList(), vid: el.vid.value });
  zapomnit(); risovatMoy();
  $('note').textContent = `Добавлено, в дневнике ${dnevnik.knigi.length} ${slovo(dnevnik.knigi.length)}. Он ниже на этой странице.`;
});
moy.addEventListener('input', () => { for (const k of ['imya', 'klass', 'obl']) dnevnik[k] = moy.elements[k].value; zapomnit(); risovatMoy(); });
moy.addEventListener('click', (e) => {
  const i = e.target.closest('[data-ubrat]')?.dataset.ubrat;
  if (i === undefined) return;
  dnevnik.knigi.splice(Number(i), 1);
  zapomnit(); risovatMoy(); moy.querySelector('[data-ubrat], [data-ves]')?.focus();
});
$('steret').addEventListener('click', () => {
  if ($('steret').dataset.tochno === undefined) { $('steret').dataset.tochno = ''; $('steret').textContent = 'Точно стереть все страницы?'; return; }
  delete $('steret').dataset.tochno; $('steret').textContent = 'Стереть дневник';
  dnevnik.knigi = []; zapomnit(); risovatMoy();
});

/* ---------- PDF ---------- */
/** Картинка обложки → JPEG: webp в PDF не вставить. */
async function jpg(url) {
  const im = Object.assign(new Image(), { src: url });
  await im.decode();
  const c = Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight });
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0);
  const b = await new Promise((da, net) => { c.toBlob((x) => (x ? da(x) : net(new Error('картинка'))), 'image/jpeg', 0.88); });
  return b.arrayBuffer();
}
async function skachat(knopka, note, sobrat, imya, mode) {
  knopka.disabled = true; note.textContent = 'Собираю файл…';
  try {
    const [{ listyPdf }, ...shrifty] = await Promise.all([import('./engine/list-pdf.js'), shrift('Regular'), shrift('Bold')]);
    const { listy, fony } = await sobrat();
    savePdf(await listyPdf(listy, shrifty, imya, fony), `${imya}.pdf`, note.parentElement);
    note.textContent = 'Готово, файл сохранён.';
    goal('download', { mode, vid: el.vid.value }); // что прочитано и чьё имя, в статистику не передаём
  } catch { note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.'; } finally { knopka.disabled = false; }
}
form.addEventListener('submit', (e) => { e.preventDefault(); skachat(form.querySelector('[type="submit"]'), $('note'), () => ({ listy: [stranica(naList(), el.vid.value)] }), 'Страница читательского дневника', 'dnevnik-list'); });
moy.addEventListener('submit', (e) => {
  e.preventDefault();
  skachat(moy.querySelector('[data-ves]'), $('moy-note'), async () => {
    const [x, y, w, h] = OBLOZHKI[dnevnik.obl].r;
    const listy = [oblozhka(dnevnik.obl, dnevnik), ...spisok(dnevnik.knigi.map((q) => q.d)), ...dnevnik.knigi.map((q, i) => stranica(q.d, q.vid, { nomer: i + 1 }))];
    return { listy, fony: { 0: { jpg: await jpg(adres()), x, y, w, h } } };
  }, 'Читательский дневник', 'dnevnik-ves');
});

/* ---------- Начало ---------- */
for (const k of ['imya', 'klass', 'obl']) moy.elements[k].value = dnevnik[k];
if (!OBLOZHKI[moy.elements.obl.value]) dnevnik.obl = moy.elements.obl.value = 'kot';
vzyat(form.dataset.kniga);
risovatMoy();
/** Ссылка на пересказ сразу его раскрывает. */
const raskryt = () => { const q = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (q?.matches?.('details')) { q.open = true; q.scrollIntoView(); } };
addEventListener('hashchange', raskryt);
raskryt();
