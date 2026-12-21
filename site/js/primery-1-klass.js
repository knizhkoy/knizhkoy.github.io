// Генератор примеров на сложение и вычитание: выбрал — получил варианты и ответы. Всё в браузере.
import { makeSums } from './primery.js';
import { LAYOUTS, primerySvg, primeryPdf } from './list-primerov.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('sums');
const view = document.getElementById('sums-view');
const note = document.getElementById('sums-note');
const val = (n) => form.elements[n].value;
let variants = [];

function renew() {
  const count = Number(val('count'));
  variants = Array.from({ length: Number(val('variants')) }, () => makeSums(val('range'), val('op'), count, { gap: form.elements.gap.checked }));
  note.textContent = '';
  view.innerHTML = `<svg viewBox="0 0 210 297" role="img" aria-label="Лист с примерами, ${count} штук"><rect width="210" height="297" fill="#fff"/>${primerySvg({ list: variants[0], layout: LAYOUTS[count], variant: variants.length > 1 ? 1 : 0 })}</svg>`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const title = { 10: 'Примеры до 10', 20: 'Примеры до 20', perehod: 'Примеры через десяток', 100: 'Примеры до 100' }[val('range')];
    savePdf(await primeryPdf(variants, LAYOUTS[val('count')], `${title}: листы и ответы`), `${title}.pdf`, form);
    goal('download', { mode: 'primery', kind: `${val('range')}-${val('op')}`, pages: variants.length });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('change', renew);
document.getElementById('sums-new').addEventListener('click', renew);
renew();
