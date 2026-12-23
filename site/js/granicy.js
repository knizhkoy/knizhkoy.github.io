// Простая рамка для Word: линия, цвет, отступ — и готовый файл с обычными «Границами страниц».
import { CVETA, docxGranicy, LINII, STRANICY } from './engine/docx-granicy.js';
import { saveWord } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('granicy');
const view = document.getElementById('granicy-view');
const read = () => { const d = Object.fromEntries(new FormData(form)); return { ...d, otstup: Number(d.otstup), lezha: Boolean(d.lezha) }; };
const PT = 25.4 / 72;
const el = (name, attrs) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};
/** Два листа рядом: сразу видно, на каких страницах рамка. */
function draw() {
  const { liniya, cvet, otstup, stranicy, lezha } = read();
  const [W, H] = lezha ? [297, 210] : [210, 297];
  const svg = el('svg', { viewBox: `-1 -1 ${W * 2 + 14} ${H + 2}`, role: 'img', 'aria-label': `Рамка: ${LINII[liniya].n.toLowerCase()}, ${CVETA[cvet][0].toLowerCase()}, ${STRANICY[stranicy].toLowerCase()}` });
  for (const i of [0, 1]) {
    const x0 = i * (W + 12);
    svg.append(el('rect', { x: x0, y: 0, width: W, height: H, fill: '#fff', stroke: '#c9c5b8' }));
    for (let y = 30, n = 0; y < H - 28; y += 9, n++) svg.append(el('path', { d: `M${x0 + (n ? 25 : 34)} ${y}H${x0 + (n % 6 === 5 ? W * 0.6 : W - 22)}`, stroke: '#dedacd', 'stroke-width': 2.4 }));
    if (stranicy === (i ? 'firstPage' : 'notFirstPage')) continue;
    const { polosy, shtrih } = LINII[liniya];
    for (const [o, t] of polosy) {
      const s = (otstup + o + t / 2) * PT;
      svg.append(el('rect', { x: x0 + s, y: s, width: W - 2 * s, height: H - 2 * s, fill: 'none', stroke: `#${CVETA[cvet][1]}`, 'stroke-width': Math.max(t * PT, 0.5), ...(shtrih ? { 'stroke-dasharray': shtrih.map((x) => x * PT).join(' ') } : {}) }));
    }
  }
  view.replaceChildren(svg);
}
form.addEventListener('input', draw);
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = read();
  saveWord(docxGranicy(d), `Рамка ${LINII[d.liniya].n.toLowerCase()}.docx`, form);
  goal('download', { mode: 'granicy', kind: d.liniya, fayl: 'word' });
});
draw();
