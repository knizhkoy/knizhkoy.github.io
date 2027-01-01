// Страницы «Сценарий на 8 Марта» и «Конкурсы на 8 Марта»: собрать сценарий, подобрать конкурс.
import { formatKonkursov, htmlKonkursa, htmlOtveta, listyScenariya, podborKonkursov, sobratScenariy } from './engine/scmart.js';
import { shrift } from './engine/holst.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const vid = $('scmart')?.dataset.klass;
const znacheniya = (polya) => Object.fromEntries(Object.entries(polya).map(([k, id]) => [k, $(id).value]));

if (vid === 'scenariy') {
  const POLYA = { vozrast: 'xv-vozrast', detey: 'xv-detey', minut: 'xv-minut', mesto: 'xv-mesto', shum: 'xv-shum', gosti: 'xv-gosti' };
  let plan;
  const pokazat = () => { plan = sobratScenariy(znacheniya(POLYA)); $('xv-otvet').innerHTML = htmlOtveta(plan); $('xv-status').textContent = ''; };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scmart'); pokazat(); });
  $('xv-detey').addEventListener('change', () => { $('xv-detey').value = plan.detey; });
  $('xv-pdf').addEventListener('click', async () => {
    schitaem('scmart');
    const knopka = $('xv-pdf'); knopka.disabled = true; $('xv-status').textContent = 'Собираем файл.';
    try {
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((x) => new Uint8Array(x));
      savePdf(await listyPdf(listyScenariya(plan), shrifty, plan.nazv), `scenariy-8-marta-${plan.vozrast}.pdf`, knopka);
      $('xv-status').textContent = 'Сценарий готов.';
    } catch { $('xv-status').textContent = 'Файл не собрался. Обновите страницу или скачайте готовый сценарий ниже.'; }
    knopka.disabled = false;
  });
  pokazat();
  gotovo('scmart');
}

if (vid === 'konkursy') {
  const POLYA = { vozrast: 'xv-k-vozrast', detey: 'xv-k-detey', format: 'xv-k-format', rekvizit: 'xv-k-rekv', minut: 'xv-k-minut', vmeste: 'xv-k-vmeste', poisk: 'xv-k-poisk' };
  let proshlyy;
  const pokazat = (spisok, itog) => { $('xv-k-schet').textContent = itog; $('xv-k-list').innerHTML = spisok.map(htmlKonkursa).join(''); };
  const obnovit = () => { const a = podborKonkursov(znacheniya(POLYA)); pokazat(a, a.length ? `Найдено: ${formatKonkursov(a.length)}.` : 'Ничего не нашлось. Уберите одно из условий.'); };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scmart'); obnovit(); });
  $('xv-k-sbros').addEventListener('click', () => { for (const id of Object.values(POLYA)) $(id).value = ''; obnovit(); });
  $('xv-k-sluch').addEventListener('click', () => {
    schitaem('scmart');
    const a = podborKonkursov(znacheniya(POLYA));
    if (!a.length) { obnovit(); return; }
    const drugie = a.filter((g) => g.id !== proshlyy); const iz = drugie.length ? drugie : a; const g = iz[Math.floor(Math.random() * iz.length)];
    proshlyy = g.id; pokazat([g], 'Выпало вот что. Не подошло – нажмите ещё раз.');
    $('xv-k-list').querySelector('details').open = true;
  });
  gotovo('scmart');
}
