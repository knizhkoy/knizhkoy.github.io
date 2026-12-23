// Титульный лист: вписать своё, сразу увидеть лист и скачать в Word или PDF. Всё собирается в браузере.
import { CVETA, ramka, razlozhit } from './engine/titul.js';
import { savePdf, saveWord } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('titul');
const view = document.getElementById('titul-view');
const note = document.getElementById('titul-note');
const field = (n) => form.elements.namedItem(n);
const POLYA = ['vid', 'svoyVid', 'gde', 'shkola', 'predmet', 'klass', 'tema', 'kto', 'rod', 'uchitel', 'podpis', 'gorod', 'god'];
const read = () => {
  const d = Object.fromEntries(POLYA.map((k) => [k, field(k).value]));
  if (d.vid !== 'svoy') d.svoyVid = '';
  return d;
};
const vid = () => ({ oform: field('oform').value, cvet: field('cvet').value });
const vuz = () => field('gde').value === 'kolledzh';

// Образцы для колледжа и вуза; школьные уже стоят в полях страницы
const VUZ = { shkola: 'Государственное бюджетное профессиональное образовательное учреждение\n«Городской колледж»', klass: 'ИС-21', kto: 'Иванов Иван Иванович' };
const SHKOLA = Object.fromEntries(Object.keys(VUZ).map((k) => [k, field(k).defaultValue]));
const SLOVA = [['shkola', 'Школа, как в официальном названии', 'Колледж или вуз, как в официальном названии'], ['predmet', 'Предмет', 'Дисциплина'], ['klass', 'Класс', 'Группа'], ['uchitel', 'Учитель', 'Преподаватель'], ['podpis', 'Подпись к учителю', 'Подпись к нему']];

const el = (name, attrs, text = '') => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.textContent = text;
  return e;
};
function draw() {
  const { oform, cvet } = vid();
  const svg = el('svg', { viewBox: '0 0 210 297', role: 'img', 'aria-label': 'Так будет выглядеть титульный лист' });
  for (const r of ramka(oform)) svg.append(el('rect', { x: r.x, y: r.y, width: r.w, height: r.h, fill: 'none', stroke: `#${CVETA[cvet]}`, 'stroke-width': r.tolshchina }));
  // Ширина строк задана: на телефоне без Times New Roman лист остаётся тем же
  for (const q of razlozhit(read(), oform)) svg.append(el('text', { x: q.x, y: q.y, 'font-family': "'Times New Roman', 'Liberation Serif', Tinos, serif", 'font-size': q.size, 'font-weight': q.b ? 700 : 400, textLength: q.w, lengthAdjust: 'spacingAndGlyphs' }, q.t));
  view.replaceChildren(svg);
  form.querySelector('[data-svoy]').hidden = field('vid').value !== 'svoy';
  field('cvet').disabled = oform === 'strogiy';
}

/** Школа ↔ колледж: подписи полей и образцы. Своё, уже вписанное, не трогаем. */
function pereklyuchit() {
  for (const [k, shkola, kolledzh] of SLOVA) form.querySelector(`[data-slovo="${k}"]`).textContent = vuz() ? kolledzh : shkola;
  const obrazec = vuz() ? VUZ : SHKOLA;
  for (const [k, v] of Object.entries(obrazec)) {
    const f = field(k);
    if (f.value === f.defaultValue) f.value = f.defaultValue = v;
  }
  for (const o of field('rod').options) o.textContent = o.dataset[vuz() ? 'vuz' : 'shkola'];
}

const load = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return new Uint8Array(await r.arrayBuffer());
};
async function skachat(kuda) {
  const knopki = form.querySelectorAll('button');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = '';
  try {
    const d = read();
    const imya = `Титульный лист ${d.tema.trim() || field('vid').selectedOptions[0].textContent}`.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 80);
    if (kuda === 'word') {
      const { docx } = await import('./engine/docx.js');
      saveWord(docx(d, { ...vid(), rabota: field('rabota').checked }), `${imya}.docx`, form);
    } else {
      const shrifty = new URL('../fonts/', import.meta.url);
      const [{ titulPdf }, ...fayly] = await Promise.all([import('./engine/titul-pdf.js'), load(new URL('LiberationSerif-Regular.ttf', shrifty)), load(new URL('LiberationSerif-Bold.ttf', shrifty))]);
      savePdf(await titulPdf(d, vid(), fayly), `${imya}.pdf`, form);
    }
    goal('download', { mode: 'titul', kind: d.vid, fayl: kuda }); // тему и имена в статистику не передаём
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopki.forEach((b) => (b.disabled = false));
  }
}

field('god').value = field('god').defaultValue = String(new Date().getFullYear());
field('gde').addEventListener('input', pereklyuchit); // на самом поле: сработает раньше, чем лист перерисуется
form.addEventListener('input', draw);
// В поле ещё образец — выделяем целиком: первая же буква его заменит
form.addEventListener('focusin', (e) => { if (e.target.matches('input:not([type="checkbox"]), textarea') && e.target.value === e.target.defaultValue) e.target.select(); });
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('word'); });
form.querySelector('[data-pdf]').addEventListener('click', () => skachat('pdf'));
pereklyuchit(); // браузер мог восстановить выбор после «Назад»
draw();
