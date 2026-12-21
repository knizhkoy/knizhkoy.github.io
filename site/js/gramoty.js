// Грамота с именем: предпросмотр на странице и PDF, всё в браузере. Рамки — fon-*.svg и fon-*.pdf рядом со страницей.
import { layoutGramota } from './gramota-tekst.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';
import { showNames } from './spisok.js';
import { sheetsWord } from './words.js';

const INK = { klassika: '#8a6414', strogaya: '#1d3f72', zvezdy: '#b3134f', shkola: '#1f6b45', sport: '#b0341c', novyygod: '#1f6b45', vypusk: '#7a3fa0', raskraska: '#222222' };
const form = document.getElementById('gramota');
const view = document.getElementById('gramota-view');
const note = document.getElementById('gramota-note');
const field = (name) => form.elements.namedItem(name);
const read = () => Object.fromEntries(['title', 'kind', 'who', 'why', 'from', 'date'].map((k) => [k, field(k).value.trim()]));
const frame = () => field('frame').value;
const group = () => showNames(field('list'), form.querySelector('button'), 'Скачать PDF');
const el = (name, attrs, text = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.textContent = text;
  return e;
};

function draw() {
  const [first] = group();
  const data = { ...read(), ...(first && { who: first }) };
  const svg = el('svg', { viewBox: '0 0 210 297', role: 'img', 'aria-label': `Образец: ${data.title}` });
  svg.append(el('image', { href: `fon-${frame()}.svg`, width: 210, height: 297 }));
  for (const { t, x, y, size, bold, role, align } of layoutGramota(data)) {
    svg.append(el('text', { x, y, 'font-size': size, 'font-weight': bold ? 700 : 400, 'text-anchor': align === 'left' ? 'start' : 'middle', fill: role === 'title' ? INK[frame()] : '#222' }, t));
  }
  svg.append(el('path', { d: 'M108 240 H172', stroke: '#888', 'stroke-width': 0.35 }));
  view.replaceChildren(svg);
}

const load = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return r.arrayBuffer();
};
/** По листу на каждого из people. */
async function build(people) {
  const fonts = new URL('../fonts/', import.meta.url);
  const [{ createDocWithFont }, { rgb }, back, plain, heavy] = await Promise.all([
    import('./engine/compose.js'),
    import('pdf-lib'),
    load(`fon-${frame()}.pdf`),
    load(new URL('PTSans-Regular.ttf', fonts)),
    load(new URL('PTSans-Bold.ttf', fonts)),
  ]);
  const MM = 72 / 25.4;
  const { doc, font, bold } = await createDocWithFont(plain, heavy);
  doc.setTitle(read().title);
  const [fon] = await doc.embedPdf(back);
  const main = rgb(...[1, 3, 5].map((i) => parseInt(INK[frame()].slice(i, i + 2), 16) / 255));
  for (const who of people) {
    const page = doc.addPage([210 * MM, 297 * MM]);
    page.drawPage(fon, { x: 0, y: 0, width: 210 * MM, height: 297 * MM });
    for (const line of layoutGramota({ ...read(), who })) {
      const f = line.bold ? bold : font;
      const size = line.size * MM;
      const shift = line.align === 'left' ? 0 : f.widthOfTextAtSize(line.t, size) / 2;
      page.drawText(line.t, { x: line.x * MM - shift, y: (297 - line.y) * MM, size, font: f, color: line.role === 'title' ? main : rgb(0.13, 0.13, 0.13) });
    }
    page.drawLine({ start: { x: 108 * MM, y: 57 * MM }, end: { x: 172 * MM, y: 57 * MM }, thickness: 0.35 * MM, color: rgb(0.53, 0.53, 0.53) });
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  note.textContent = '';
  try {
    const { title, who } = read();
    const people = group();
    const name = [title || 'Грамота', people.length ? sheetsWord(people.length) : who].filter(Boolean).join(' — ').replace(/[\\/:*?"<>|]/g, ' ').slice(0, 80);
    savePdf(await build(people.length ? people : [who]), `${name}.pdf`, form);
    goal('download', { mode: 'gramoty', kind: frame(), pages: people.length || 1 }); // имя в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
// «Объявляется», «Выдан» — под заголовок, пока человек не написал своё
const KIND = { благодарность: 'Объявляется', сертификат: 'Выдан' };
let own = false;
field('kind').addEventListener('input', () => (own = true));
field('title').addEventListener('input', () => {
  if (!own) field('kind').value = KIND[field('title').value.trim().toLowerCase()] || 'Награждается';
});
form.addEventListener('input', draw);
draw();
