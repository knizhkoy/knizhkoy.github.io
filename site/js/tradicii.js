// Список семейных традиций: показать часть, вытянуть случайную, отметить свои и скачать списком или карточками.
import { kartochkami, spiskom } from './engine/tradicii.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('tradicii');
const note = document.getElementById('tradicii-note');
const sluchay = document.getElementById('tradicii-sluchay');
const gruppy = [...form.querySelectorAll('fieldset')];
const galki = [...form.querySelectorAll('input')];
const slova = (g) => g.nextElementSibling.textContent.trim();
const vidno = () => galki.filter((g) => !g.closest('fieldset').hidden);
let proshlaya;

function schyot() {
  const n = galki.filter((g) => g.checked).length;
  form.querySelectorAll('[data-nado]').forEach((b) => (b.disabled = !n));
  note.textContent = n ? `Отмечено: ${n}` : 'Отметьте традиции, которые вам подходят';
}
form.addEventListener('change', schyot);
form.querySelector('.chips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  form.querySelectorAll('.chips button').forEach((q) => q.setAttribute('aria-pressed', q === b));
  gruppy.forEach((g) => (g.hidden = Boolean(b.value) && g.dataset.g !== b.value));
});
form.querySelector('[data-sluchaynaya]').addEventListener('click', () => {
  const iz = vidno().filter((g) => g !== proshlaya);
  proshlaya = iz[Math.floor(Math.random() * iz.length)];
  sluchay.textContent = slova(proshlaya);
  sluchay.parentElement.hidden = false;
});
form.querySelector('[data-berem]').addEventListener('click', () => { proshlaya.checked = true; schyot(); });
form.querySelector('[data-sbros]').addEventListener('click', () => { galki.forEach((g) => (g.checked = false)); schyot(); });

async function skachat(kuda) {
  const vybor = galki.filter((g) => g.checked);
  const knopki = form.querySelectorAll('[data-nado]');
  knopki.forEach((b) => (b.disabled = true));
  note.textContent = 'Собираю…';
  try {
    const list = kuda === 'spisok' ? spiskom(vybor.map(slova)) : kartochkami(vybor.map((g) => { const f = g.closest('fieldset'); return [f.querySelector('legend').textContent, f.dataset.cvet, slova(g)]; }));
    const [{ proektPdf }, ...shrifty] = await Promise.all([
      import('./engine/proekt-pdf.js'),
      ...['Regular', 'Bold'].map(async (n) => { const r = await fetch(new URL(`../fonts/PTSans-${n}.ttf`, import.meta.url)); if (!r.ok) throw new Error(n); return new Uint8Array(await r.arrayBuffer()); }),
    ]);
    const imya = kuda === 'spisok' ? 'Традиции нашей семьи' : 'Карточки семейных традиций';
    savePdf(await proektPdf(list, { cvetno: true, gotovo: true, akcent: '#b8451f' }, {}, shrifty, imya), `${imya}.pdf`, form);
    goal('download', { mode: 'tradicii', kind: kuda, pages: list.length });
    schyot();
  } catch {
    schyot();
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  }
}
form.addEventListener('submit', (e) => { e.preventDefault(); skachat('spisok'); });
form.querySelector('[data-karty]').addEventListener('click', () => skachat('karty'));
if (matchMedia('(max-width: 640px)').matches) form.querySelectorAll('.chips button')[1].click(); // на телефоне сто строк подряд — длинно
schyot(); // после «Назад» браузер помнит отметки
