// Лупа на карточках: рассмотреть лист крупно до скачивания. PDF рисуется прямо в браузере, библиотека грузится по нажатию.
import { pdfThumbs } from './thumbs.js';

const box = document.createElement('dialog');
box.className = 'prosmotr';
box.setAttribute('aria-labelledby', 'prosmotr-title');
box.innerHTML = '<p><b id="prosmotr-title"></b> <button type="button" class="btn" data-close>Закрыть</button></p><div class="prosmotr-list"><img alt=""><span role="status"></span></div><p><a class="btn primary" download>Скачать PDF</a> <button type="button" class="btn" data-step="-1" aria-label="Предыдущий лист">←</button> <small></small> <button type="button" class="btn" data-step="1" aria-label="Следующий лист">→</button></p>';
document.body.append(box);
const [title, img, status, link, count] = ['b', 'img', 'span', 'a', 'small'].map((s) => box.querySelector(s));
const steps = [...box.querySelectorAll('[data-step]')];
let pdf = null;
let page = 1;
let pages = 1;

async function show(n) {
  const mine = pdf;
  page = n;
  count.textContent = pages > 1 ? `Лист ${n} из ${pages}` : '';
  steps.forEach((b) => { b.hidden = pages < 2; b.disabled = n + Number(b.dataset.step) < 1 || n + Number(b.dataset.step) > pages; });
  const url = await mine.get(n);
  if (mine !== pdf || page !== n) return; // успели открыть другое
  if (url) img.src = url;
  img.alt = `${title.textContent}, лист ${n}`;
  status.textContent = url ? '' : 'Крупно показать не получилось, но скачать лист можно.';
}
async function openCard(a) {
  pdf?.destroy();
  pdf = null;
  const small = a.querySelector('img');
  title.textContent = small.alt || a.textContent.trim();
  img.src = small.src; // пока лист рисуется — маленькая картинка
  link.href = a.href;
  status.textContent = 'Открываю…';
  count.textContent = '';
  steps.forEach((b) => (b.hidden = true));
  box.showModal();
  try {
    const r = await fetch(a.href);
    if (!r.ok) throw new Error(a.href);
    const mine = pdfThumbs(await r.arrayBuffer(), { size: 1000 });
    if (!box.open || link.href !== a.href) return mine.destroy();
    pdf = mine;
    pages = await mine.pages();
    if (mine === pdf) await show(1);
  } catch {
    status.textContent = 'Крупно показать не получилось. Проверьте интернет.';
  }
}
steps.forEach((b) => b.addEventListener('click', () => show(page + Number(b.dataset.step))));
box.querySelector('[data-close]').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => e.target === box && box.close()); // мимо окна
box.addEventListener('close', () => { pdf?.destroy(); pdf = null; });

for (const a of document.querySelectorAll('.pics a[download][href$=".pdf"]')) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lupa';
  b.setAttribute('aria-label', `Рассмотреть крупно: ${a.textContent.trim()}`);
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  b.addEventListener('click', () => openCard(a));
  a.after(b);
}
