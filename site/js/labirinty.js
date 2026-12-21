// Свой лабиринт: выбрать сложность и героя — каждый раз новый, с ответом. Всё в браузере.
import { LEVELS, PAIRS, rectMask, goodMaze, geometry, wallsPath, walls, pathPoints } from './labirint.js';
import { placeWord, wordWidth } from './propisi-bukvy.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('maze');
const view = document.getElementById('maze-view');
const note = document.getElementById('maze-note');
const val = (n) => form.elements[n].value;
const picture = (name) => new URL(`../shablony/labirinty/kartinki/${name}.png`, import.meta.url);
let mazes = [];

function renew() {
  const { w, h } = LEVELS[val('level')];
  const [who, what, task] = PAIRS[val('pair')];
  mazes = Array.from({ length: Number(val('count')) }, () => goodMaze(rectMask(w, h)));
  note.textContent = '';
  const { maze, doors } = mazes[0];
  const g = geometry(maze);
  const img = (name, [x, y]) => `<image href="${picture(name).href}" x="${x}" y="${y}" width="26" height="26"/>`;
  view.innerHTML = `<svg viewBox="0 0 210 297" role="img" aria-label="Лабиринт. ${task}"><rect width="210" height="297" fill="#fff"/><path d="${wallsPath(maze, doors, g)}" fill="none" stroke="#222" stroke-width="${g.line}" stroke-linecap="round"/>${img(who, g.start)}${img(what, g.finish)}</svg>`;
}

async function build() {
  const { PDFDocument, rgb, LineCapStyle } = await import('pdf-lib');
  const MM = 72 / 25.4;
  const doc = await PDFDocument.create();
  const [who, what, task] = PAIRS[val('pair')];
  doc.setTitle(`Лабиринт. ${task}`);
  const [from, to] = await Promise.all(
    [who, what].map(async (n) => {
      const r = await fetch(picture(n));
      if (!r.ok) throw new Error(n);
      return doc.embedPng(await r.arrayBuffer());
    }),
  );
  const ink = rgb(0.13, 0.13, 0.13);
  const grey = rgb(0.5, 0.5, 0.5);
  for (const answer of [false, true]) {
    for (const { maze, doors, path } of mazes) {
      const page = doc.addPage([210 * MM, 297 * MM]);
      const g = geometry(maze);
      const line = (x1, y1, x2, y2, thickness, color) => page.drawLine({ start: { x: x1 * MM, y: (297 - y1) * MM }, end: { x: x2 * MM, y: (297 - y2) * MM }, thickness: thickness * MM, color, lineCap: LineCapStyle.Round });
      const word = (t, x, y, h, color) => placeWord(t).forEach((q) => page.drawSvgPath(q.d, { x: (x + (q.x * h) / 100) * MM, y: (297 - y) * MM, scale: (h / 100) * MM, borderColor: color, borderWidth: (h > 4 ? 0.6 : 0.3) * (100 / h) }));
      const title = answer ? 'ОТВЕТ' : task.toUpperCase();
      const size = Math.min(6, (190 * 100) / wordWidth(title));
      word(title, 105 - (wordWidth(title) * size) / 200, 9, size, ink);
      if (answer) {
        const dots = pathPoints(doors, path, g);
        dots.slice(1).forEach(([x, y], i) => line(...dots[i], x, y, g.s * 0.22, rgb(0.95, 0.55, 0.75)));
      }
      for (const [a, b, c, d] of walls(maze, doors)) line(g.x + a * g.s, g.y + b * g.s, g.x + c * g.s, g.y + d * g.s, g.line, ink);
      [[from, g.start], [to, g.finish]].forEach(([img, [x, y]]) => page.drawImage(img, { x: x * MM, y: (297 - y - 26) * MM, width: 26 * MM, height: 26 * MM }));
      word('КНИЖКОЙ', 12, 288, 2.4, grey);
    }
  }
  return doc.save();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    savePdf(await build(), `Лабиринт — ${LEVELS[val('level')].title.toLowerCase()}, ${mazes.length} шт.pdf`, form);
    goal('download', { mode: 'labirint', kind: val('level'), pages: mazes.length });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('change', renew);
document.getElementById('maze-new').addEventListener('click', renew);
renew();
