// Рамки А4: вписать текст и скачать PDF, Word или картинку. У карточек — горизонтальные и чёрно-белые, Word и «Вписать текст».
import { fayl, gotovyy, krupnost, pole, RAMKI, razlozhit, razmery } from './engine/ramki.js';
import { savePdf, savePng, saveWord } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('ramki');
const view = document.getElementById('ramki-view');
const note = document.getElementById('ramki-note');
const papka = form.dataset.papka; // где лежат сами рамки
const PDF = '../../pdf/ramki-a4/'; // листы PDF – во втором репозитории
const field = (n) => form.elements.namedItem(n);
const POLYA = ['zag', 'tekst', 'podpis'];
let svoy = false; // человек поправил слова сам — при смене рамки их не трогаем

const vid = () => ({ lezha: field('list').value === 'lezha', chb: field('cvet').value === 'chb' });
const slova = () => ({ ...Object.fromEntries(POLYA.map((k) => [k, field(k).value])), levo: field('levo').value === 'levo', razmer: Number(field('razmer').value) });
const adres = (id, v, tip) => `${tip === 'pdf' ? PDF : papka}${fayl(id, v)}.${tip}`;

function zapolnit() {
  const g = gotovyy(field('obrazec').value, field('ramka').value);
  for (const k of POLYA) field(k).value = g[k];
  field('levo').value = g.levo ? 'levo' : 'centr';
  svoy = false;
}
const cvetStroki = (q, id, chb) => (q.role === 'zag' && !chb ? RAMKI[id].c : '#222222');
const el = (name, attrs, text = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.textContent = text;
  return e;
};
function draw() {
  const id = field('ramka').value;
  const v = vid();
  const [W, H] = razmery(v.lezha);
  const { stroki, vlezlo } = razlozhit(slova(), pole(id, v.lezha));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Так будет выглядеть лист: рамка «${RAMKI[id].n}»` });
  svg.append(el('image', { href: adres(id, v, 'png'), width: W, height: H }));
  for (const q of stroki) svg.append(el('text', { x: q.x, y: q.y, 'font-size': q.size, 'font-weight': q.bold ? 700 : 400, textLength: q.w, lengthAdjust: 'spacingAndGlyphs', fill: cvetStroki(q, id, v.chb) }, q.t));
  view.querySelector('svg')?.remove();
  view.prepend(svg);
  note.textContent = vlezlo ? '' : field('vezde').checked ? 'На один лист текст не помещается. Скачайте Word: там он продолжится на следующих страницах, и рамка будет на каждой.' : 'Текст не помещается. Сократите его, возьмите рамку, где рисунки только по краям, или поставьте галочку выше и скачайте Word.';
}

const load = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return new Uint8Array(await r.arrayBuffer());
};
const shrift = (nachertanie) => new URL(`../fonts/PTSans-${nachertanie}.ttf`, import.meta.url);

const SOBRAT = {
  async pdf(id, v, d, imya) {
    const [{ createDocWithFont }, { rgb }, fon, plain, heavy] = await Promise.all([import('./engine/compose.js'), import('pdf-lib'), load(adres(id, v, 'pdf')), load(shrift('Regular')), load(shrift('Bold'))]);
    const { stroki } = razlozhit(d, pole(id, v.lezha));
    const MM = 72 / 25.4;
    const [W, H] = razmery(v.lezha);
    const { doc, font, bold } = await createDocWithFont(plain, heavy);
    doc.setTitle(imya);
    const [ramka] = await doc.embedPdf(fon);
    const page = doc.addPage([W * MM, H * MM]);
    page.drawPage(ramka, { x: 0, y: 0, width: W * MM, height: H * MM });
    for (const q of stroki) page.drawText(q.t, { x: q.x * MM, y: (H - q.y) * MM, size: q.size * MM, font: q.bold ? bold : font, color: rgb(...[1, 3, 5].map((i) => parseInt(cvetStroki(q, id, v.chb).slice(i, i + 2), 16) / 255)) });
    savePdf(await doc.save(), `${imya}.pdf`, form);
  },
  async word(id, v, d, imya, vezde) {
    const [{ docxRamka }, png] = await Promise.all([import('./engine/docx-ramka.js'), load(adres(id, v, 'png'))]);
    const { abzacy } = razlozhit(d, pole(id, v.lezha), vezde ? krupnost(d.razmer) : 0); // много страниц — буквы обычные, текст перейдёт на следующий лист
    const [w, h] = razmery(v.lezha);
    // пустая рамка: слова на месте текста подскажут, куда щёлкнуть
    const chto = abzacy.length ? abzacy : [{ t: 'Напишите здесь свой текст', size: 6, role: 'tekst', jc: 'center', sverhu: 0 }];
    saveWord(docxRamka({ png, w, h, polya: RAMKI[id].p, abzacy: chto, cvet: v.chb ? '222222' : RAMKI[id].c.slice(1), alt: `Рамка: ${RAMKI[id].n}`, vezde }), `${imya}.docx`, form);
  },
  async png(id, v, d, imya) {
    const img = Object.assign(new Image(), { src: adres(id, v, 'png') });
    await Promise.all([img.decode(), ...[['Regular', '400'], ['Bold', '700']].map(async ([n, weight]) => document.fonts.add(await new FontFace('PT Sans dlya lista', `url(${shrift(n)})`, { weight }).load()))]);
    const c = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    const g = c.getContext('2d');
    const k = c.width / razmery(v.lezha)[0];
    g.fillStyle = '#ffffff'; // в чатах прозрачное место бывает чёрным
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0);
    for (const q of razlozhit(d, pole(id, v.lezha)).stroki) {
      g.font = `${q.bold ? 700 : 400} ${q.size * k}px "PT Sans dlya lista"`;
      g.fillStyle = cvetStroki(q, id, v.chb);
      g.fillText(q.t, q.x * k, q.y * k);
    }
    savePng(c, `${imya}.png`);
  },
};
async function skachat(tip, id, v, d, knopka) {
  const knopki = [knopka, ...form.querySelectorAll('button')];
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = '';
  try {
    const imya = (d.zag.trim().replace(/[\s!?.,…]+$/, '') || `Рамка, ${RAMKI[id].n}`).replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    await SOBRAT[tip](id, v, d, imya, field('vezde').checked);
    goal('download', { mode: 'ramka', kind: id, fayl: tip }); // слова в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
    if (!form.contains(knopka)) note.scrollIntoView({ block: 'center' });
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}

form.addEventListener('submit', (e) => { e.preventDefault(); skachat('pdf', field('ramka').value, vid(), slova(), e.submitter ?? form); });
for (const b of form.querySelectorAll('[data-tip]')) b.addEventListener('click', () => skachat(b.dataset.tip, field('ramka').value, vid(), slova(), b));
for (const b of view.querySelectorAll('[data-shag]')) b.addEventListener('click', () => {
  const s = field('ramka');
  s.selectedIndex = (s.selectedIndex + Number(b.dataset.shag) + s.options.length) % s.options.length;
  smenili();
});
/** Сменили рамку: готовое поздравление меняется вместе с ней. */
function smenili() {
  if (!svoy) zapolnit();
  draw();
}
field('ramka').addEventListener('input', () => { if (!svoy) zapolnit(); }); // на самом поле: раньше, чем лист перерисуется
field('obrazec').addEventListener('input', zapolnit);
form.addEventListener('input', (e) => { if (POLYA.includes(e.target.name)) svoy = true; draw(); });

// Карточки: галочки «Горизонтальные» и «Чёрно-белые» меняют сразу все, кроме тех, что показаны такими нарочно
const karty = [...document.querySelectorAll('li[data-ramka]:not([data-lezha]):not([data-chb])')];
const galochki = document.querySelectorAll('[data-vid]');
function pokazat() {
  const v = Object.fromEntries([...galochki].map((g) => [g.dataset.vid, g.checked]));
  for (const li of karty) {
    const imya = fayl(li.dataset.ramka, v);
    li.toggleAttribute('data-lezha', v.lezha);
    li.toggleAttribute('data-chb', v.chb);
    const [pdf, png] = li.querySelectorAll('a[download]');
    pdf.href = `${PDF}${imya}.pdf`;
    png.href = `${papka}${imya}.png`;
    const img = li.querySelector('img');
    [img.width, img.height] = v.lezha ? [594, 420] : [420, 594];
    img.src = `${papka}${imya}.webp`;
    li.parentElement.classList.toggle('shire', v.lezha);
  }
}
galochki.forEach((g) => g.addEventListener('input', pokazat));
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-word], [data-vpisat]');
  const li = b?.closest('li[data-ramka]');
  if (!li) return;
  const v = { lezha: li.hasAttribute('data-lezha'), chb: li.hasAttribute('data-chb') };
  if (b.matches('[data-word]')) return skachat('word', li.dataset.ramka, v, { zag: '', tekst: '', podpis: '' }, b);
  field('ramka').value = li.dataset.ramka;
  field('list').value = v.lezha ? 'lezha' : '';
  field('cvet').value = v.chb ? 'chb' : '';
  smenili();
  document.getElementById('sdelat').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

if (POLYA.some((k) => field(k).value)) svoy = true; // браузер вернул вписанное после «Назад»
else zapolnit();
if ([...galochki].some((g) => g.checked)) pokazat();
draw();
