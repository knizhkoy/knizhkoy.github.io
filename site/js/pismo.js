// Письмо от Деда Мороза или к нему: имя и слова вписывают на странице, лист А4 собирается в браузере.
// Фоны — fon-*.webp (на экран) и fon-*.pdf (в файл) рядом со страницей.
import { FONY, razlozhit, sostavit, TEKSTY, TEKSTY_DEDU } from './engine/pismo.js';
import { parseNames, showNames } from './spisok.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';
import { sheetsWord } from './words.js';

const form = document.getElementById('pismo');
const kDedu = form.dataset.kuda === 'k';
const NABOR = kDedu ? TEKSTY_DEDU : TEKSTY;
const view = document.getElementById('pismo-view');
const note = document.getElementById('pismo-note');
const button = form.querySelector('button[type="submit"]');
const nazad = form.querySelector('[data-nazad]');
const field = (n) => form.elements.namedItem(n);
const val = (n) => (field(n)?.value ?? '').trim();
const imena = () => (field('list') ? parseNames(field('list').value).names : []);
let svoy = false; // человек поправил текст сам — больше не переписываем его за него

const vybor = () => ({ id: val('fon'), chb: form.elements.namedItem('cvet').value === 'chb' });
const fail = ({ id, chb }) => `fon-${id}${chb ? '-raskraska' : ''}`;
const polya = (imya) => ({ imya: imya || val('imya') || 'Маша', pohvala: val('pohvala'), gorod: val('gorod'), podarok: val('podarok'), let: val('let') });

/** Готовый текст с тем, что вписано в поля. */
function sobrat() {
  if (svoy) return;
  field('tekst').value = sostavit(NABOR[val('komu')][2], polya());
}
const list = (imya) => razlozhit({
  obrashchenie: sostavit(NABOR[val('komu')][1], polya(imya)),
  tekst: field('tekst').value,
  podpis: val('podpis') || (kDedu ? polya(imya).imya : ''),
  data: val('data'),
}, FONY[val('fon')].pole);

const el = (name, attrs, text = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.textContent = text;
  return e;
};
function draw() {
  const v = vybor();
  const svg = el('svg', { viewBox: '0 0 210 297', role: 'img', 'aria-label': 'Так будет выглядеть письмо' });
  svg.append(el('image', { href: `${fail(v)}.webp`, width: 210, height: 297 }));
  for (const q of list(imena()[0])) svg.append(el('text', { x: q.x, y: q.y, 'font-size': q.size, 'font-weight': q.bold ? 700 : 400, textLength: q.w, lengthAdjust: 'spacingAndGlyphs', fill: q.role === 'title' ? (v.chb ? '#222' : FONY[v.id].cvet) : q.role === 'data' ? '#555' : '#222' }, q.t));
  view.replaceChildren(svg);
  nazad.hidden = !svoy;
}

const load = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return r.arrayBuffer();
};
async function build(lyudi) {
  const fonts = new URL('../fonts/', import.meta.url);
  const v = vybor();
  const [{ createDocWithFont }, { rgb }, back, plain, heavy] = await Promise.all([
    import('./engine/compose.js'),
    import('pdf-lib'),
    load(`${fail(v)}.pdf`),
    load(new URL('PTSans-Regular.ttf', fonts)),
    load(new URL('PTSans-Bold.ttf', fonts)),
  ]);
  const MM = 72 / 25.4;
  const { doc, font, bold } = await createDocWithFont(plain, heavy);
  doc.setTitle(kDedu ? 'Письмо Деду Морозу' : 'Письмо от Деда Мороза');
  const [fon] = await doc.embedPdf(back);
  const c = (hex) => rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
  const [glavnyy, sery, chyornyj] = [c(v.chb ? '#222222' : FONY[v.id].cvet), c('#555555'), c('#222222')];
  for (const imya of lyudi) {
    const page = doc.addPage([210 * MM, 297 * MM]);
    page.drawPage(fon, { x: 0, y: 0, width: 210 * MM, height: 297 * MM });
    for (const q of list(imya)) page.drawText(q.t, { x: q.x * MM, y: (297 - q.y) * MM, size: q.size * MM, font: q.bold ? bold : font, color: q.role === 'title' ? glavnyy : q.role === 'data' ? sery : chyornyj });
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  button.disabled = true;
  note.textContent = '';
  try {
    const lyudi = imena();
    const komu = lyudi.length ? sheetsWord(lyudi.length) : val('imya');
    const name = [kDedu ? 'Письмо Деду Морозу' : 'Письмо от Деда Мороза', komu].filter(Boolean).join(' — ').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 80);
    savePdf(await build(lyudi.length ? lyudi : ['']), `${name}.pdf`, form);
    goal('download', { mode: 'pismo', kind: val('fon'), pages: lyudi.length || 1 }); // имя и текст в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
nazad.addEventListener('click', () => { svoy = false; sobrat(); draw(); });
form.addEventListener('input', (e) => {
  if (e.target.name === 'tekst') svoy = true;
  if (e.target.name === 'komu') { // другой возраст — другое письмо, и имя-пример под него
    svoy = false;
    const primer = { vmeste: 'Маша и Петя', gruppa: 'ребята' }[e.target.value] || 'Маша';
    if (['', 'Маша', 'Маша и Петя', 'ребята'].includes(val('imya'))) field('imya').value = primer;
    const vy = e.target.value === 'vmeste' || e.target.value === 'gruppa';
    if (field('podpis')) if (/^(Твой|Ваш) Дед Мороз$/.test(val('podpis'))) field('podpis').value = vy ? 'Ваш Дед Мороз' : 'Твой Дед Мороз';
    for (const h of form.querySelectorAll('[data-vy]')) h.textContent = vy ? 'вы' : 'ты';
  }
  if (field('list')) showNames(field('list'), button, 'Скачать PDF');
  sobrat();
  draw();
});
sobrat();
draw();
