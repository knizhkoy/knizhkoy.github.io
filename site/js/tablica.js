// Тренажёр таблицы умножения: выбрать столбцы — получить лист с примерами и лист с ответами. Всё в браузере.
import { makeExamples } from './primery.js';
import { LAYOUTS, primerySvg, primeryPdf } from './list-primerov.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

const form = document.getElementById('drill');
const view = document.getElementById('drill-view');
const note = document.getElementById('drill-note');
const layout = LAYOUTS[48];
let examples = [];

const chosen = () => [...form.querySelectorAll('input[name="n"]:checked')].map((i) => Number(i.value));
const kind = () => form.elements.kind.value;

function renew() {
  const nums = chosen();
  examples = makeExamples(nums, kind());
  note.textContent = nums.length ? '' : 'Отметьте хотя бы одно число.';
  view.innerHTML = nums.length
    ? `<svg viewBox="0 0 210 297" role="img" aria-label="Лист с примерами, ${examples.length} штук"><rect width="210" height="297" fill="#fff"/>${primerySvg({ list: examples, layout })}</svg>`
    : '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!examples.length) return renew();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    savePdf(await primeryPdf([examples], layout, 'Таблица умножения: примеры и ответы'), `${{ mul: 'Умножение', div: 'Деление', mix: 'Умножение и деление' }[kind()]} — ${chosen().join(', ')}.pdf`, form);
    goal('download', { mode: 'tablica', kind: kind() });
  } catch {
    note.textContent = 'Не получилось собрать файл. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
form.addEventListener('change', renew);
document.getElementById('drill-new').addEventListener('click', renew);
renew();
