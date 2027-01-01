// Страницы «Сценарий дня рождения ребёнка дома» и «Игры и конкурсы на день рождения».
import { formatIgr, htmlIgry, htmlOtveta, listyScenariya, podborIgr, sobratScenariy } from './engine/scdrozh.js';
import { shrift } from './engine/holst.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const vid = $('scdrozh')?.dataset.klass;
const znacheniya = (polya) => Object.fromEntries(Object.entries(polya).map(([k, id]) => [k, $(id).value]));

if (vid === 'scenariy') {
  const POLYA = { vozrast: 'xs-vozrast', gostey: 'xs-gostey', minut: 'xs-minut', mesto: 'xs-mesto', shum: 'xs-shum' };
  let plan;
  const pokazat = () => { plan = sobratScenariy(znacheniya(POLYA)); $('xs-otvet').innerHTML = htmlOtveta(plan); $('xs-status').textContent = ''; };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scdrozh'); pokazat(); });
  $('xs-gostey').addEventListener('change', () => { $('xs-gostey').value = plan.gostey; });
  $('xs-pdf').addEventListener('click', async () => {
    schitaem('scdrozh');
    const knopka = $('xs-pdf'); knopka.disabled = true; $('xs-status').textContent = 'Собираем файл.';
    try {
      const shrifty = (await Promise.all([shrift('Regular'), shrift('Bold')])).map((x) => new Uint8Array(x));
      savePdf(await listyPdf(listyScenariya(plan), shrifty, plan.nazv), `scenariy-dnya-rozhdeniya-${plan.vozrast}.pdf`, knopka);
      $('xs-status').textContent = 'Сценарий готов.';
    } catch { $('xs-status').textContent = 'Файл не собрался. Обновите страницу или скачайте готовый сценарий ниже.'; }
    knopka.disabled = false;
  });
  pokazat();
  gotovo('scdrozh');
}

if (vid === 'igry') {
  const POLYA = { vozrast: 'xs-ig-vozrast', gostey: 'xs-ig-gostey', dvizhenie: 'xs-ig-dvizh', rekvizit: 'xs-ig-rekv', minut: 'xs-ig-minut', poisk: 'xs-ig-poisk' };
  let proshlaya;
  const pokazat = (spisok, itog) => { $('xs-ig-schet').textContent = itog; $('xs-ig-list').innerHTML = spisok.map(htmlIgry).join(''); };
  const obnovit = () => { const a = podborIgr(znacheniya(POLYA)); pokazat(a, a.length ? `Найдено: ${formatIgr(a.length)}.` : 'Таких игр нет. Уберите одно из условий.'); };
  for (const id of Object.values(POLYA)) $(id).addEventListener('input', () => { schitaem('scdrozh'); obnovit(); });
  $('xs-ig-sbros').addEventListener('click', () => { for (const id of Object.values(POLYA)) $(id).value = ''; obnovit(); });
  $('xs-ig-sluch').addEventListener('click', () => {
    schitaem('scdrozh');
    const a = podborIgr(znacheniya(POLYA));
    if (!a.length) { obnovit(); return; }
    const drugie = a.filter((g) => g.id !== proshlaya); const g = (drugie.length ? drugie : a)[Math.floor(Math.random() * (drugie.length || a.length))];
    proshlaya = g.id; pokazat([g], 'Играем в эту. Не подошла – нажмите ещё раз.');
    $('xs-ig-list').querySelector('details').open = true;
  });
  gotovo('scdrozh');
}