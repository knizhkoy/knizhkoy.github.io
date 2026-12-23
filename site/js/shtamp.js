// Рамка по ГОСТу: вписать своё, сразу увидеть штамп и скачать в Word или PDF. Всё собирается в браузере.
import { FORMY, list, mesto, VIDY } from './engine/shtamp.js';
import { shirina as arial } from './engine/shirina-arial.js';
import { savePdf, saveWord } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('gost');
const [krupno, view, note] = ['gost-shtamp', 'gost-view', 'gost-note'].map((id) => document.getElementById(id));
const field = (n) => form.elements.namedItem(n);
const slova = [...form.querySelectorAll('input:not([type="checkbox"]), textarea')];
const read = () => Object.fromEntries(slova.map((f) => [f.name, f.value]));

// Образцы для каждой работы; для курсовой они уже стоят в полях страницы
const NACHALO = Object.fromEntries(slova.map((f) => [f.name, f.defaultValue]));
const OBRAZCY = {
  dalshe: { list: '3' },
  chertezh: { shifr: 'КП.15.02.08.21.07', nazvanie: 'Вал', list: '1', listov: '1' },
  shkola: { nazvanie: 'Втулка', org: 'Школа № 5, 8 А', material: 'Сталь', razrab: 'Иванов И.', prov: 'Петрова А.' },
};
const PODPISI = { shkola: { razrab: 'Чертил', org: 'Школа и класс', nazvanie: 'Что на чертеже' }, chertezh: { list: 'Номер листа', nazvanie: 'Что на чертеже' } };
const nadpisi = [...form.querySelectorAll('[data-slovo]')].map((e) => [e, e.dataset.slovo, e.textContent]);

const el = (name, attrs, text = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.textContent = text;
  return e;
};
/** Лист или его кусок: viewBox — в миллиметрах. */
function risunok({ linii, stroki }, viewBox, podpis) {
  const svg = el('svg', { viewBox: viewBox.join(' '), role: 'img', 'aria-label': podpis });
  for (const q of linii) svg.append(el('path', { d: `M${q.x1} ${q.y1}L${q.x2} ${q.y2}`, stroke: '#121212', 'stroke-width': q.t, 'stroke-linecap': 'square' }));
  // Ширина строк задана: на телефоне без Arial штамп остаётся тем же
  for (const q of stroki) svg.append(el('text', { x: q.x, y: q.y, 'font-family': 'Arial, sans-serif', 'font-style': 'italic', 'font-size': q.size, textLength: q.w, lengthAdjust: 'spacingAndGlyphs', ...(q.ug ? { transform: `rotate(${q.ug} ${q.x} ${q.y})` } : {}) }, q.t));
  return svg;
}
function draw() {
  const vid = field('vid').value;
  const { formaty, listy } = VIDY[vid];
  for (const o of field('format').options) o.hidden = o.disabled = !formaty.includes(o.value);
  if (!formaty.includes(field('format').value)) field('format').value = formaty[0];
  for (const p of form.querySelectorAll('[data-dlya]')) p.hidden = !p.dataset.dlya.split(' ').includes(vid);
  const [format, d] = [field('format').value, read()];
  const risunki = listy.map((_, i) => list(vid, i, format, d, { bok: field('bok').checked, mera: arial }));
  krupno.replaceChildren(...listy.flatMap((forma, i) => {
    const sh = FORMY[forma](d);
    if (!sh.w) return [];
    const m = mesto(format, sh);
    const podpis = document.createElement('p');
    podpis.textContent = listy.length > 1 ? ['На первом листе:', 'На всех следующих:'][i] : 'Штамп:';
    return [podpis, risunok(risunki[i], [m.x - 1, m.y - 1, sh.w + 2, sh.h + 2], `Штамп: ${sh.w} на ${sh.h} мм`)];
  }));
  view.replaceChildren(risunok(risunki[0], [0, 0, risunki[0].W, risunki[0].H], 'Так будет выглядеть лист с рамкой'));
}
/** Другая работа — другие подписи и образцы. Своё, уже вписанное, не трогаем. */
function pereklyuchit() {
  const vid = field('vid').value;
  for (const [e, k, t] of nadpisi) e.textContent = PODPISI[vid]?.[k] ?? t;
  for (const f of slova) if (f.value === f.defaultValue) f.value = f.defaultValue = OBRAZCY[vid]?.[f.name] ?? NACHALO[f.name];
}

const load = async (imya) => {
  const r = await fetch(new URL(`../fonts/${imya}`, import.meta.url));
  if (!r.ok) throw new Error(imya);
  return new Uint8Array(await r.arrayBuffer());
};
async function skachat(kuda) {
  const knopki = form.querySelectorAll('button');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = '';
  try {
    const [vid, format, d, o] = [field('vid').value, field('format').value, read(), { bok: !field('bok').closest('label').hidden && field('bok').checked }];
    const imya = `Рамка ${(vid === 'pusto' ? '' : d.nazvanie.trim()) || VIDY[vid].imya}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'word') {
      const { docxShtamp } = await import('./engine/docx-shtamp.js');
      saveWord(docxShtamp(vid, format, d, o), `${imya}.docx`, form);
    } else {
      const [{ shtampPdf }, ...shrifty] = await Promise.all([import('./engine/shtamp-pdf.js'), load('PTSans-Regular.ttf'), load('PTSans-Bold.ttf')]);
      savePdf(await shtampPdf(vid, format, d, o, shrifty, imya), `${imya}.pdf`, form);
    }
    goal('download', { mode: 'shtamp', kind: vid, fayl: kuda }); // темы и фамилии в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}

field('vid').addEventListener('input', pereklyuchit); // на самом поле: сработает раньше, чем лист перерисуется
form.addEventListener('input', draw);
// В поле ещё образец — выделяем целиком: первая же буква его заменит
form.addEventListener('focusin', (e) => { if (slova.includes(e.target) && e.target.value === e.target.defaultValue) e.target.select(); });
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('word'); });
form.querySelector('[data-pdf]').addEventListener('click', () => skachat('pdf'));
form.querySelector('[data-pusto]').addEventListener('click', () => { for (const f of slova) f.value = ''; draw(); });
pereklyuchit(); // браузер мог восстановить выбор после «Назад»
draw();
