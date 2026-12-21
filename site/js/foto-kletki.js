// Своё фото → рисунок по клеточкам: образец и лист по номерам. Фото никуда не отправляется.
import { quantize, gridOf, placeGrid, lab } from './kletki-iz-foto.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('foto');
const view = document.getElementById('foto-view');
const legend = document.getElementById('foto-legend');
const note = document.getElementById('foto-note');
const more = document.getElementById('foto-more');
const val = (n) => form.elements[n].value;
const LEVELS = { prosto: [20, 6], sredne: [30, 8], podrobno: [40, 12] };
let bitmap = null;
let art = null;

/** Уменьшаем вдвое за шаг: сразу в 40 точек браузер берёт пиксели выборочно, и рисунок рябит. */
function shrink(cols, rows, [sx, sy, sw, sh]) {
  let c = Object.assign(document.createElement('canvas'), { width: Math.max(cols, Math.min(1024, Math.round(sw))), height: 0 });
  c.height = Math.max(rows, Math.round((c.width * sh) / sw));
  const draw = (to, img, ...a) => { const g = to.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, ...a); return g; };
  draw(c, bitmap, sx, sy, sw, sh, 0, 0, c.width, c.height);
  while (c.width > cols * 2 && c.height > rows * 2) {
    const d = Object.assign(document.createElement('canvas'), { width: Math.ceil(c.width / 2), height: Math.ceil(c.height / 2) });
    draw(d, c, 0, 0, d.width, d.height);
    c = d;
  }
  const d = Object.assign(document.createElement('canvas'), { width: cols, height: rows });
  return draw(d, c, 0, 0, cols, rows).getImageData(0, 0, cols, rows).data;
}
/** Кусок фото: приблизить и сдвинуть. */
function frame() {
  const zoom = Number(val('zoom'));
  let [w, h] = [bitmap.width, bitmap.height];
  if (form.elements.square.checked) w = h = Math.min(w, h);
  [w, h] = [w / zoom, h / zoom];
  return [((bitmap.width - w) * val('left')) / 100, ((bitmap.height - h) * val('top')) / 100, w, h];
}
const dark = (hex) => lab([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))[0] < 60;

function draw() {
  if (!bitmap) return;
  const [long, colors] = LEVELS[val('level')];
  const box = frame();
  const { cols, rows } = gridOf(box[2], box[3], long);
  art = { cols, rows, ...quantize(shrink(cols, rows, box), cols, rows, colors) };
  const s = 14;
  const c = Object.assign(document.createElement('canvas'), { width: cols * s, height: rows * s });
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', `Рисунок по клеточкам: ${cols} на ${rows}, цветов ${art.colors.length}`);
  const g = c.getContext('2d');
  art.cells.forEach((row, y) => row.forEach((k, x) => {
    g.fillStyle = art.colors[k].hex;
    g.fillRect(x * s, y * s, s, s);
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.strokeRect(x * s + 0.5, y * s + 0.5, s, s);
  }));
  view.replaceChildren(c);
  legend.replaceChildren(...art.colors.map(({ hex, name, count }, i) => {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = i + 1;
    b.style.cssText = `background:${hex};color:${dark(hex) ? '#fff' : '#121212'}`;
    li.append(b, ` ${name}, ${count}`);
    return li;
  }));
}

async function build() {
  const load = async (n) => { const r = await fetch(new URL(`../fonts/${n}`, import.meta.url)); if (!r.ok) throw new Error(n); return r.arrayBuffer(); };
  const [{ createDocWithFont }, { rgb }, plain, heavy] = await Promise.all([import('./engine/compose.js'), import('pdf-lib'), load('PTSans-Regular.ttf'), load('PTSans-Bold.ttf')]);
  const MM = 72 / 25.4;
  const { doc, font, bold } = await createDocWithFont(plain, heavy);
  doc.setTitle('Рисунок по клеточкам из фото');
  const { cols, rows, cells, colors } = art;
  const { s, x, y, W, H, per } = placeGrid(cols, rows, colors.length);
  const paint = colors.map(({ hex }) => rgb(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)));
  const ink = rgb(0.13, 0.13, 0.13);
  const grey = rgb(0.45, 0.45, 0.45);
  for (const sample of [true, false]) {
    const page = doc.addPage([W * MM, H * MM]);
    const write = (t, cx, cy, size, f, color) => page.drawText(t, { x: cx * MM - f.widthOfTextAtSize(t, size * MM) / 2, y: (H - cy) * MM, size: size * MM, font: f, color });
    write(sample ? 'Образец' : 'Закрась клетки по номерам', W / 2, 11, 5.4, bold, ink);
    cells.forEach((row, j) => row.forEach((k, i) => {
      if (sample) page.drawRectangle({ x: (x + i * s) * MM, y: (H - y - (j + 1) * s) * MM, width: s * MM, height: s * MM, color: paint[k] });
      else if (colors[k].name !== 'белый') write(String(k + 1), x + (i + 0.5) * s, y + (j + 0.68) * s, s * 0.5, font, grey);
    }));
    const line = (x1, y1, x2, y2, w) => page.drawLine({ start: { x: x1 * MM, y: (H - y1) * MM }, end: { x: x2 * MM, y: (H - y2) * MM }, thickness: w * MM, color: ink });
    for (let i = 0; i <= cols; i++) line(x + i * s, y, x + i * s, y + rows * s, i % 5 && i !== cols ? 0.1 : 0.3);
    for (let j = 0; j <= rows; j++) line(x, y + j * s, x + cols * s, y + j * s, j % 5 && j !== rows ? 0.1 : 0.3);
    if (sample) {
      for (let i = 0; i < cols; i++) write(String(i + 1), x + (i + 0.5) * s, y - 1.2, Math.min(2.8, s * 0.55), font, grey);
      for (let j = 0; j < rows; j++) write(String(j + 1), x - 2.4, y + (j + 0.68) * s, Math.min(2.8, s * 0.55), font, grey);
    }
    colors.forEach(({ hex, name, count }, i) => {
      const [lx, ly] = [16 + (i % per) * 64, y + rows * s + 6 + Math.floor(i / per) * 9];
      page.drawRectangle({ x: lx * MM, y: (H - ly - 7) * MM, width: 7 * MM, height: 7 * MM, color: paint[i], borderColor: ink, borderWidth: 0.25 * MM });
      write(String(i + 1), lx + 3.5, ly + 5, 4.2, bold, dark(hex) ? rgb(1, 1, 1) : ink);
      page.drawText(name === 'белый' ? 'белый, не закрашиваем' : `${name}, ${count}`, { x: (lx + 9) * MM, y: (H - ly - 5) * MM, size: 4 * MM, font, color: ink });
    });
    write('книжкой.рф', W - 18, H - 6, 3, font, grey);
  }
  return doc.save();
}

form.elements.file.addEventListener('change', async (e) => {
  const [file] = e.target.files;
  if (!file) return;
  note.textContent = '';
  // Новое фото не открылось — прежний рисунок под ним не оставляем
  bitmap = null;
  art = null;
  more.hidden = true;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    note.textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    return;
  }
  for (const [n, v] of [['zoom', 1], ['left', 50], ['top', 50]]) form.elements[n].value = v;
  more.hidden = false;
  draw();
});
form.addEventListener('input', (e) => e.target.name !== 'file' && draw());
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!art) return;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  note.textContent = '';
  try {
    savePdf(await build(), 'Рисунок по клеточкам из фото.pdf', form);
    goal('download', { mode: 'foto-kletki', kind: val('level'), pages: 2 });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
