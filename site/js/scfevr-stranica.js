// Страницы «Сценарий на 23 февраля» и «Конкурсы на 23 февраля»: собрать сценарий, подобрать конкурс.
import { formatKonkursov, htmlKonkursa, htmlOtveta, listyScenariya, podborKonkursov, sobratScenariy } from './engine/scfevr.js';
import { shrift } from './engine/holst.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const vid = $('scfevr')?.dataset.klass;
const znacheniya = (polya) => Object.fromEntries(Object.entries(polya).map(([k, id]) => [k, $(id).value]));

if (vid === 'scenariy') {
  const POLYA = { vozrast: 'xf-vozrast', detey: 'xf-detey', minut: 'xf-minut', mesto: 'xf-mesto', shum: 'xf-shum' };
  let plan;
  const pokazat = () => { plan = sobratScenariy(znacheniya(POLYA)); $('xf-otvet').innerHTML = htmlOtveta(plan); $('xf-status').textContent = ''; };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scfevr'); pokazat(); });
  $('xf-detey').addEventListener('change', () => { $('xf-detey').value = plan.detey; });
  $('xf-pdf').addEventListener('click', async () => {
    schitaem('scfevr');
    const knopka = $('xf-pdf'); knopka.disabled = true; $('xf-status').textContent = 'Собираем файл.';
    try {
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((x) => new Uint8Array(x));
      savePdf(await listyPdf(listyScenariya(plan), shrifty, plan.nazv), `scenariy-23-fevralya-${plan.vozrast}.pdf`, knopka);
      $('xf-status').textContent = 'Сценарий готов.';
    } catch { $('xf-status').textContent = 'Файл не собрался. Обновите страницу или скачайте готовый сценарий ниже.'; }
    knopka.disabled = false;
  });
  pokazat();
  gotovo('scfevr');
}

if (vid === 'konkursy') {
  const POLYA = { vozrast: 'xf-k-vozrast', detey: 'xf-k-detey', format: 'xf-k-format', rekvizit: 'xf-k-rekv', minut: 'xf-k-minut', poisk: 'xf-k-poisk' };
  let proshlyy;
  const pokazat = (spisok, itog) => { $('xf-k-schet').textContent = itog; $('xf-k-list').innerHTML = spisok.map(htmlKonkursa).join(''); };
  const obnovit = () => { const a = podborKonkursov(znacheniya(POLYA)); pokazat(a, a.length ? `Найдено: ${formatKonkursov(a.length)}.` : 'Ничего не нашлось. Уберите одно из условий.'); };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scfevr'); obnovit(); });
  $('xf-k-sbros').addEventListener('click', () => { for (const id of Object.values(POLYA)) $(id).value = ''; obnovit(); });
  $('xf-k-sluch').addEventListener('click', () => {
    schitaem('scfevr');
    const a = podborKonkursov(znacheniya(POLYA));
    if (!a.length) { obnovit(); return; }
    const drugie = a.filter((g) => g.id !== proshlyy); const iz = drugie.length ? drugie : a; const g = iz[Math.floor(Math.random() * iz.length)];
    proshlyy = g.id; pokazat([g], 'Выпало вот что. Не подошло – нажмите ещё раз.');
    $('xf-k-list').querySelector('details').open = true;
  });
  gotovo('scfevr');
}
