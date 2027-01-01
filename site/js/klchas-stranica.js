// Страница «Классный час»: подбор тем, фильтр сценариев, календарь учебного года, конструктор плана с таймером и PDF.
import { DATY, esc, formatMinut, formatScenariev, formatTem, kalendarGoda, listyPlana, nazvanieGoda, nazvanieKategorii, nazvanieMesyaca, podborTem, sobratPlan, uchebnyyGod, vidDaty, vidKlassov } from './engine/klchas.js';
import { shrift } from './engine/holst.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const root = document.getElementById('klchas');
if (root) {
  const $ = (id) => document.getElementById(id);

  // ---------- Подбор тем ----------
  const PORCIYA = 12; let vidno = PORCIYA; let naydeno = [];
  const filtry = { klass: $('kv-klass'), mesyac: $('kv-mesyac'), vremya: $('kv-vremya'), kategoriya: $('kv-kat'), poisk: $('kv-poisk') };
  const karta = (t) => `<article class="klch-karta"><p class="klch-metka">${vidKlassov(t)} · ${esc(nazvanieMesyaca(t.mesyac).toLowerCase())} · ${formatMinut(t.vremya)} · ${esc(nazvanieKategorii(t.kategoriya).toLowerCase())}</p><h3>${esc(t.nazvanie)}</h3><p>${esc(t.delat)}</p>${t.sc ? `<p><a href="#sc-${t.sc}">Готовый сценарий</a></p>` : ''}</article>`;
  const pokazatTemy = (snachala = true) => {
    if (snachala) { vidno = PORCIYA; naydeno = podborTem(Object.fromEntries(Object.entries(filtry).map(([k, el]) => [k, el.value]))); }
    $('kv-temy-schet').textContent = naydeno.length ? `Найдено: ${formatTem(naydeno.length)}.` : 'Таких тем нет. Уберите один из фильтров.';
    $('kv-temy-list').innerHTML = naydeno.slice(0, vidno).map(karta).join('');
    $('kv-eshche').hidden = naydeno.length <= vidno;
  };
  for (const el of Object.values(filtry)) el.addEventListener(el === filtry.poisk ? 'input' : 'change', () => { schitaem('klchas'); pokazatTemy(); });
  $('kv-sbros').addEventListener('click', () => { for (const el of Object.values(filtry)) el.value = ''; pokazatTemy(); });
  $('kv-eshche').addEventListener('click', () => { vidno += PORCIYA; pokazatTemy(false); });
  $('kv-sluchay').addEventListener('click', () => {
    schitaem('klchas'); pokazatTemy();
    if (!naydeno.length) return;
    naydeno = [naydeno[Math.floor(Math.random() * naydeno.length)]]; pokazatTemy(false);
    $('kv-temy-schet').textContent = 'Возьмите эту тему. Не подошла – нажмите ещё раз.';
  });
  root.querySelectorAll('[data-klass-temy]').forEach((a) => a.addEventListener('click', () => { for (const el of Object.values(filtry)) el.value = ''; filtry.klass.value = a.dataset.klassTemy; pokazatTemy(); }));

  // ---------- Сценарии ----------
  const [sKlass, sKat] = [$('kv-sc-klass'), $('kv-sc-kat')]; const scenarii = [...root.querySelectorAll('.klch-scenariy')];
  const obnovitScenarii = () => {
    const n = Number(sKlass.value); let skolko = 0;
    for (const el of scenarii) { const da = (!n || (Number(el.dataset.ot) <= n && Number(el.dataset.do) >= n)) && (!sKat.value || el.dataset.kat === sKat.value); el.hidden = !da; if (da) skolko++; }
    $('kv-sc-schet').textContent = skolko ? `Показано: ${formatScenariev(skolko)}.` : 'Такого сценария нет. Выберите другой класс или направление.';
  };
  for (const el of [sKlass, sKat]) el.addEventListener('change', () => { schitaem('klchas'); obnovitScenarii(); });
  // Ссылка на сценарий открывает его, даже если он скрыт фильтром.
  const otkryt = (hesh) => { const el = /^#sc-[a-z]+$/.test(hesh) && $(hesh.slice(1)); if (!el) return; if (el.hidden) { sKlass.value = ''; sKat.value = ''; obnovitScenarii(); } el.open = true; el.scrollIntoView(); };
  root.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#sc-"]'); if (a) setTimeout(() => otkryt(a.getAttribute('href'))); });
  window.addEventListener('hashchange', () => otkryt(location.hash));

  // ---------- Календарь ----------
  const god = $('kv-god'); const tekushchiy = uchebnyyGod(); const strokiDat = [...root.querySelectorAll('[data-data]')].map((li) => ({ li, metka: li.querySelector('strong'), bylo: li.querySelector('strong').textContent }));
  god.innerHTML = Array.from({ length: 5 }, (_, i) => `<option value="${tekushchiy + i}">${nazvanieGoda(tekushchiy + i)}</option>`).join('');
  const obnovitKalendar = () => {
    const daty = kalendarGoda(Number(god.value)).flatMap((m) => m.daty);
    for (const { li, metka } of strokiDat) {
      const q = DATY[Number(li.dataset.data)]; const x = daty.find((y) => y.nazvanie === q.nazvanie);
      metka.textContent = vidDaty(x.data);
      let sovet = li.querySelector('.klch-sovet'); if (!sovet) { sovet = document.createElement('span'); sovet.className = 'klch-sovet'; li.append(sovet); }
      sovet.textContent = x.sovpalo ? '' : ` Выходной, проведите ${vidDaty(x.provesti)}.`;
    }
  };
  god.addEventListener('change', () => { schitaem('klchas'); obnovitKalendar(); });

  // ---------- Конструктор и таймер ----------
  const [kTema, kKlass, kVremya, kPdf, kStatus, tKnopka, tVid] = ['kv-kon-tema', 'kv-kon-klass', 'kv-kon-vremya', 'kv-kon-pdf', 'kv-kon-status', 'kv-taymer-btn', 'kv-taymer-out'].map($);
  const priemy = [...root.querySelectorAll('.klch-priem')];
  let plan = null; let ostalos = 0; let konec = 0; let tik = null;
  const chasy = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const pokazatVremya = () => {
    const s = Math.ceil(ostalos / 1000); if (s <= 0) { tVid.textContent = '00:00. Время вышло'; return; }
    let proshlo = plan.summaMinut * 60 - s; let etap = '';
    if (tik !== null) for (const x of plan.shagi) { etap = x.etap; if (proshlo < x.min * 60) break; proshlo -= x.min * 60; }
    tVid.textContent = etap ? `${chasy(s)}. Сейчас: ${etap}` : chasy(s);
  };
  const pauza = () => { if (tik !== null) { clearInterval(tik); tik = null; } tKnopka.textContent = 'Запустить таймер'; };
  const sbrosTaymera = () => { pauza(); ostalos = plan.summaMinut * 60000; pokazatVremya(); };
  const obnovitPlan = () => {
    plan = sobratPlan({ tema: kTema.value, klass: kKlass.value, vremya: Number(kVremya.value), priemy: priemy.filter((c) => c.checked).map((c) => c.value) }); let n = 0;
    $('kv-kon-plan').innerHTML = `<p><strong>${esc(plan.tema)}</strong> (${esc(plan.klassNazv)}, ${formatMinut(plan.summaMinut)})</p>${plan.neVoshli.length ? `<p>За ${formatMinut(plan.vremya)} не успеть: ${esc(plan.neVoshli.join(', ').toLowerCase())}. Прибавьте время или оставьте на другой раз.</p>` : ''}<ol class="klch-plan-list">${plan.shagi.map((x) => { const s = n; n += x.min; return `<li><strong>${s}–${n}\u00a0мин. ${esc(x.etap)}</strong><br>${esc(x.tekst)}</li>`; }).join('')}</ol>`;
  };
  kTema.addEventListener('input', () => { schitaem('klchas'); obnovitPlan(); });
  for (const el of [kKlass, kVremya, ...priemy]) el.addEventListener('change', () => { schitaem('klchas'); obnovitPlan(); sbrosTaymera(); });
  tKnopka.addEventListener('click', () => {
    if (tik !== null) { ostalos = Math.max(0, konec - Date.now()); pauza(); pokazatVremya(); return; }
    if (ostalos <= 0) ostalos = plan.summaMinut * 60000;
    konec = Date.now() + ostalos; tKnopka.textContent = 'Пауза';
    // Считаем по часам, а не по числу тиков: в фоновой вкладке таймер не отстанет.
    tik = setInterval(() => { ostalos = Math.max(0, konec - Date.now()); if (!ostalos) pauza(); pokazatVremya(); }, 500); pokazatVremya();
  });
  $('kv-taymer-sbros').addEventListener('click', sbrosTaymera);

  kPdf.addEventListener('click', async () => {
    schitaem('klchas'); kPdf.disabled = true; kStatus.textContent = 'Собираем PDF…';
    try {
      const [reg, bold] = await Promise.all([shrift('Regular'), shrift('Bold')]); const { listyPdf } = await import('./engine/list-pdf.js');
      savePdf(await listyPdf(listyPlana(plan), [new Uint8Array(reg), new Uint8Array(bold)], `План классного часа: ${plan.tema}`), `plan-klassnogo-chasa-${plan.klass}-klass.pdf`, kPdf);
      kStatus.textContent = 'Готово, план в PDF.';
    } catch (e) { kStatus.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.'; console.error(e); } finally { kPdf.disabled = false; }
  });

  pokazatTemy(); obnovitScenarii(); obnovitKalendar(); obnovitPlan(); sbrosTaymera(); otkryt(location.hash);
  gotovo('klchas');
}
