// «Скачать все одним файлом»: листы складываются в один PDF прямо в браузере, готового альбома на сайте нет.
// У кнопки: data-sobrat — имена листов через пробел, data-put — начало адреса, data-imya — имя файла.
import { hvost, resize } from './razmer.js';
import { savePdf } from './save-pdf.js';
import { goal } from './stats.js';

/** Сложить PDF подряд: сначала первые страницы всех листов, потом вторые — так ответы оказываются в конце. */
export async function slozhit(adresa, hod = () => {}) {
  const { PDFDocument } = await import('pdf-lib');
  let est = 0;
  const listy = await Promise.all(adresa.map(async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(u);
    const b = await r.arrayBuffer();
    hod(++est, adresa.length);
    return b;
  }));
  const out = await PDFDocument.create();
  const stranicy = [];
  for (const b of listy) {
    const d = await PDFDocument.load(b);
    stranicy.push(await out.copyPages(d, d.getPageIndices()));
  }
  for (let i = 0; stranicy.some((p) => p[i]); i++) for (const p of stranicy) if (p[i]) out.addPage(p[i]);
  return out;
}

document.addEventListener('click', async (e) => {
  const knopka = e.target.closest?.('button[data-sobrat]');
  if (!knopka || knopka.hasAttribute('aria-busy')) return;
  const { sobrat, put, imya } = knopka.dataset;
  const ryadom = knopka.closest('p');
  const nadpis = knopka.textContent;
  ryadom.querySelector('.ne-sobralos')?.remove();
  knopka.setAttribute('aria-busy', 'true');
  try {
    const out = await slozhit(sobrat.split(' ').map((n) => new URL(`${put}${n}.pdf`, location.href)), (n, vsego) => { knopka.textContent = `Собираю: ${n} из ${vsego}`; });
    out.setTitle(document.querySelector('h1').textContent);
    savePdf(await resize(await out.save()), `${imya}${hvost()}.pdf`, ryadom);
    goal('download', { mode: 'albom-ves', kind: imya });
  } catch (err) {
    ryadom.insertAdjacentHTML('beforeend', ' <small class="ne-sobralos" role="alert"></small>');
    ryadom.querySelector('.ne-sobralos').textContent = err.many ? err.message : 'Не получилось. Проверьте интернет и попробуйте ещё раз.';
  } finally {
    knopka.textContent = nadpis;
    knopka.removeAttribute('aria-busy');
  }
});
