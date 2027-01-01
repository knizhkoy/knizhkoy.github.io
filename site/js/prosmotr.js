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

// Кисточка на раскрасках: раскрасить прямо на экране. Окно с красками грузится по нажатию
const raskrasit = (a) => import('./raskras.js').then((m) => m.otkryt(a.href, a.querySelector('span')?.textContent ?? a.textContent.trim()));
const KIST = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.500 3c-4 1.600-8.300 5.600-10.500 9l2.300 2.300c3.300-2 7.200-6.500 8.200-11.300z"/><path d="M9 13.200c-2.200-.1-3.300 1.400-3.400 3.100-.1 1.600-1 2.500-2.600 2.900 1.700 1.500 6.900 1.700 8.500-1.500.5-1 .3-2-.4-2.700z" fill="currentColor"/></svg>';
const raskraski = document.querySelectorAll('.pics a[download][href*="raskraska-"][href$=".pdf"]');
for (const a of location.pathname.includes('/raskraski/') ? raskraski : []) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'kist';
  b.setAttribute('aria-label', `Раскрасить на экране: ${a.textContent.trim()}`);
  b.innerHTML = KIST;
  b.addEventListener('click', () => raskrasit(a));
  a.after(b);
}
if (document.querySelector('.kist')) {
  const nado = location.hash.match(/^#raskrasit-([\w-]+)$/)?.[1];
  const srazu = nado && document.querySelector(`.pics a[download][href$="raskraska-${nado}.pdf"]`);
  if (srazu) raskrasit(srazu);
}

for (const a of document.querySelectorAll('.pics a[download][href$=".pdf"]:not(.word)')) { // .word — вторая ссылка той же карточки
  if (!a.querySelector('img')) continue;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lupa';
  b.setAttribute('aria-label', `Рассмотреть крупно: ${a.textContent.trim()}`);
  b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  b.addEventListener('click', () => openCard(a));
  a.after(b);
}
