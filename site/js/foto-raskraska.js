// Своё фото → раскраска. Фото никуда не отправляется: контуры строятся здесь же, в браузере.
import { enlarge } from './engine/kontur.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const LONG = 1000; // большая сторона рисунка при расчёте, точек
const form = document.getElementById('foto');
const [view, note, more] = ['foto-view', 'foto-note', 'foto-more'].map((id) => document.getElementById(id));
const el = form.elements;
const screen = document.createElement('canvas');
screen.setAttribute('role', 'img');
view.append(screen);
let bitmap = null;
let fresh = true; // фото или кадр сменились, готовим заново
let art = null; // { mask, w, h }
let strokes = []; // ластик: { r, points } в долях ширины рисунка

const canvasOf = (width, height) => {
  const c = Object.assign(document.createElement('canvas'), { width, height });
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, width, height);
  return [c, g];
};

/* ---------- Контуры ---------- */

let busy = false;
let next = null;
function send(job) {
  if (busy) { next = { ...next, ...job }; return; } // считается прежний — запоминаем только последнее положение ползунков
  busy = true;
  worker.postMessage(job);
}
function done(data) {
  busy = false;
  if (next) { const job = next; next = null; return send(job); }
  if (!bitmap) return; // пока считали, выбрали негодный файл — его сообщение не стираем
  art = data;
  note.textContent = '';
  view.removeAttribute('aria-busy');
  form.querySelector('[type="submit"]').disabled = false;
  paint();
}
function start() {
  const w = new Worker(new URL('./kontur-worker.js', import.meta.url), { type: 'module' });
  w.onmessage = ({ data }) => done(data);
  // Старый браузер без таких потоков — считаем прямо на странице
  w.onerror = async () => {
    const { prepare } = await import('./engine/kontur.js');
    let draw;
    worker = { postMessage: ({ px, w, h, detail, thick }) => setTimeout(() => { if (px) draw = prepare(px, w, h); done({ mask: draw(detail, thick), w, h }); }, 50) };
    busy = false;
    fresh = true;
    trace();
  };
  return w;
}
let worker = start(); // сразу: дальше контуры рисуются и без интернета

/** Кусок фото: приблизить и сдвинуть. */
function trace() {
  if (!bitmap) return;
  const zoom = Number(el.zoom.value);
  const [sw, sh] = [bitmap.width / zoom, bitmap.height / zoom];
  const k = LONG / Math.max(sw, sh);
  const [w, h] = [Math.round(sw * k), Math.round(sh * k)];
  const job = { w, h, detail: el.lines.value / 100, thick: Number(el.thick.value) };
  if (fresh) {
    const g = canvasOf(w, h)[1];
    g.drawImage(bitmap, ((bitmap.width - sw) * el.left.value) / 100, ((bitmap.height - sh) * el.top.value) / 100, sw, sh, 0, 0, w, h);
    job.px = g.getImageData(0, 0, w, h).data;
    fresh = false;
  }
  note.textContent = 'Рисую контуры, это несколько секунд…';
  view.setAttribute('aria-busy', 'true');
  form.querySelector('[type="submit"]').disabled = true;
  send(job);
}

/* ---------- Рисунок и ластик ---------- */

function rub(g, w, list) {
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  for (const { r, points } of list) {
    g.lineWidth = 2 * r * w;
    g.beginPath();
    g.moveTo(points[0][0] * w, points[0][1] * w);
    for (const [x, y] of points) g.lineTo(x * w + 0.01, y * w);
    g.stroke();
  }
}
function paint() {
  const { mask, w, h } = art;
  Object.assign(screen, { width: w, height: h });
  const g = screen.getContext('2d');
  g.putImageData(new ImageData(enlarge(mask, w, h, 1), w, h), 0, 0);
  rub(g, w, strokes);
  screen.setAttribute('aria-label', `Раскраска из фото, линий ${el.lines.value} из 100`);
  el.undo.disabled = !strokes.length;
}
const point = (e) => { const b = screen.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.width]; };
let line = null;
screen.addEventListener('pointerdown', (e) => {
  if (!el.rub.checked || !art) return;
  e.preventDefault();
  screen.setPointerCapture(e.pointerId);
  line = { r: 0.03, points: [point(e)] };
  strokes.push(line);
  rub(screen.getContext('2d'), art.w, [line]);
  el.undo.disabled = false;
});
screen.addEventListener('pointermove', (e) => {
  if (!line) return;
  line.points.push(point(e));
  rub(screen.getContext('2d'), art.w, [{ r: line.r, points: line.points.slice(-2) }]);
});
for (const end of ['pointerup', 'pointercancel']) screen.addEventListener(end, () => (line = null));
el.undo.addEventListener('click', () => { strokes.pop(); paint(); });

/* ---------- Лист А4: рисунок во всю страницу ---------- */

async function build() {
  const { mask, w, h } = art;
  const [W, H] = w > h ? [297, 210] : [210, 297];
  const px = 8; // точек на миллиметр, это 200 на дюйм
  const [big, b] = canvasOf(w * 2, h * 2);
  b.putImageData(new ImageData(enlarge(mask, w, h, 2), w * 2, h * 2), 0, 0);
  rub(b, w * 2, strokes);
  const [page, g] = canvasOf(W * px, H * px);
  const k = Math.min((W - 10) / w, (H - 14) / h) * px;
  g.drawImage(big, (W * px - w * k) / 2, 5 * px + ((H - 14) * px - h * k) / 2, w * k, h * k);
  g.fillStyle = '#777';
  g.font = `${3 * px}px Onest, sans-serif`;
  g.textAlign = 'right';
  g.fillText('книжкой.рф', (W - 10) * px, (H - 5) * px);
  const jpg = await new Promise((ok) => page.toBlob(ok, 'image/jpeg', 0.92));
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle('Раскраска из фото');
  const MM = 72 / 25.4;
  doc.addPage([W * MM, H * MM]).drawImage(await doc.embedJpg(await jpg.arrayBuffer()), { x: 0, y: 0, width: W * MM, height: H * MM });
  return doc.save();
}

/* ---------- Кнопки ---------- */

el.file.addEventListener('click', () => import('pdf-lib').catch(() => {})); // пока человек выбирает фото

el.file.addEventListener('change', async () => {
  const [file] = el.file.files;
  if (!file) return;
  bitmap = art = null;
  more.hidden = true;
  strokes = [];
  fresh = true;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    note.textContent = 'Не получилось открыть этот файл. Если фото с iPhone (HEIC), сохраните его как JPG или сделайте скриншот.';
    return;
  }
  for (const [n, v] of [['zoom', 1], ['left', 50], ['top', 50]]) el[n].value = v;
  Object.assign(screen, { width: 3, height: Math.max(1, Math.round((3 * bitmap.height) / bitmap.width)) });
  more.hidden = false;
  trace();
});
let wait;
form.addEventListener('input', ({ target }) => {
  if (target === el.rub) return screen.classList.toggle('rub', el.rub.checked);
  if (!['lines', 'thick', 'zoom', 'left', 'top'].includes(target.name)) return;
  if (!['lines', 'thick'].includes(target.name)) { fresh = true; strokes = []; } // кадр сдвинулся — стёртое уже не на месте
  clearTimeout(wait);
  wait = setTimeout(trace, 250);
});
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!art || busy) return;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    savePdf(await build(), 'Раскраска из фото.pdf', form);
    goal('download', { mode: 'foto-raskraska', kind: el.lines.value, pages: 1 });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
