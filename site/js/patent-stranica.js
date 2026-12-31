// Логика страницы «Калькулятор патента ИП 2027».
import {
  DATA_PROVERKI,
  formatChislo,
  formatRub,
  normyGoda,
  proverkaLimita,
  sklDen,
  sklMesyac,
  sravnitUsn,
  srokZayavleniya,
  stoimostPatenta,
} from './engine/patent.js';
import { VOPROSY_TRENAZHERA } from './engine/patent-slova.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const $ = (id) => document.getElementById(id);

const schetchik = () => schitaem('patent');

function obnovitRaschet() {
  const god = $('pt-god').value;
  const dohod = $('pt-dohod').value;
  const dataNachala = $('pt-nachalo').value;
  const mesyacy = $('pt-mesyacy').value;
  const estRabotniki = $('pt-rabotniki').checked;
  const vznosy = $('pt-vznosy').value;
  const res = stoimostPatenta({ god, dohod, dataNachala, mesyacy, estRabotniki, vznosy });
  const box = $('pt-otvet');

  if (res.oshibka) {
    box.innerHTML = `<p class="patn-warn">${esc(res.oshibka)}</p>`;
    return null;
  }

  const znak = res.tochnoDo ? '=' : '≈';
  const warnHtml = res.preduprezhdeniya.map((w) => `<p class="patn-warn">${esc(w)}</p>`).join('');
  const platRows = res.platezhi
    .map(
      (pl) =>
        `<tr><td>${esc(pl.nazv)}</td><td><b>${esc(formatRub(pl.summa))}</b></td><td>${esc(pl.data)}${pl.sdvinuta ? `<br><small>${esc(pl.prichina)}</small>` : ''}</td></tr>`
    )
    .join('');

  box.innerHTML = `
    <div class="sk-itogo"><span>К уплате после вычета:</span><b>${esc(formatRub(res.stoimostPosle))}</b></div>
    <p class="sk-stroka">Стоимость до вычета ${znak} ${esc(formatRub(res.stoimostDo))}<br>Вычет взносов = ${esc(formatRub(res.vychet))}</p>
    <p class="sk-stroka">Срок: ${esc(res.nachalo)} – ${esc(res.konec)} (${res.dney} ${sklDen(res.dney)} из ${res.dneyGod}).</p>
    ${warnHtml}
    <div class="sk-shirokaya" tabindex="0" role="region" aria-label="Платежи"><table class="sheets patn-tabl">
      <thead><tr><th>Платёж</th><th>Сумма</th><th>Срок</th></tr></thead>
      <tbody>${platRows}</tbody>
    </table></div>
    <details>
      <summary>Шаги расчёта</summary>
      <ol class="sk-shagi">${res.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    </details>
  `;
  return res;
}

function obnovitUsn() {
  const res = sravnitUsn({
    dohod: $('pt-u-dohod').value,
    patentDo: $('pt-u-patent').value,
    vznosy: $('pt-u-vznosy').value,
    estRabotniki: $('pt-u-rabotniki').checked,
  });
  const box = $('pt-u-otvet');
  if (res.oshibka) {
    box.innerHTML = `<p class="patn-warn">${esc(res.oshibka)}</p>`;
    return;
  }
  const fraza =
    res.deshevle === 'одинаково'
      ? 'По сумме налога режимы равны.'
      : `Выгоднее: <b>${esc(res.deshevle)}</b> (разница ${esc(formatRub(res.raznica))}).`;
  box.innerHTML = `
    <p class="sk-stroka">${fraza}</p>
    <div class="sk-shirokaya" tabindex="0" role="region" aria-label="Сравнение"><table class="sheets patn-tabl">
      <thead><tr><th>Режим</th><th>До вычета</th><th>К уплате</th></tr></thead>
      <tbody>
        <tr><td>Патент</td><td>${esc(formatRub(res.patentDo))}</td><td><b>${esc(formatRub(res.patentItog))}</b></td></tr>
        <tr><td>УСН 6 %</td><td>${esc(formatRub(res.usnDo))}</td><td><b>${esc(formatRub(res.usnItog))}</b></td></tr>
      </tbody>
    </table></div>
    <p class="patn-podskazka">Без учёта взносов налог на УСН 6 % равен стоимости патента при доходе ≈ ${esc(formatRub(res.tochkaRavenstva))}</p>
  `;
}

function obnovitLimit() {
  const res = proverkaLimita({
    god: $('pt-l-god').value,
    dohodTekushiy: $('pt-l-dohod').value,
    dohodProshlyy: $('pt-l-proshlyy').value,
    rabotniki: $('pt-l-rab').value,
  });
  const box = $('pt-l-otvet');
  if (res.oshibka) {
    box.innerHTML = `<p class="patn-warn">${esc(res.oshibka)}</p>`;
    return;
  }
  const prichiny = [];
  if (res.prevyshenProshlyy) prichiny.push(`доход за прошлый год выше предела ${formatRub(res.limit)}`);
  if (res.prevyshenTekushiy) prichiny.push(`доход с начала года выше предела ${formatRub(res.limit)}`);
  if (res.prevyshenRabotniki) prichiny.push(`работников больше ${res.predelRabotnikov}`);

  if (res.sletyaet) {
    box.innerHTML = `<p class="patn-warn"><b>Право на патент утрачено:</b> ${esc(prichiny.join('; '))}.</p>`;
  } else {
    box.innerHTML = `
      <p class="patn-ok"><b>Патент сохраняется.</b> Осталось до предела ${res.god} года: <b>${esc(formatRub(res.ostalos))}</b></p>
      <p class="patn-podskazka">Предел дохода в ${res.god} году = ${esc(formatRub(res.limit))} Работников: ${res.rabotniki} из ${res.predelRabotnikov}.</p>
    `;
  }
}

function obnovitZayavlenie() {
  const res = srokZayavleniya($('pt-z-nachalo').value);
  const box = $('pt-z-otvet');
  if (res.oshibka) {
    box.innerHTML = `<p class="patn-warn">${esc(res.oshibka)}</p>`;
    return;
  }
  box.innerHTML = `
    <div class="sk-itogo"><span>Подать не позднее:</span><b>${esc(res.posledniyDen)}</b></div>
    <p class="patn-podskazka">Для начала работы ${esc(res.nachalo)} отсчитано ${res.rabochihDney} рабочих дней назад (без выходных и базовых праздников).</p>
  `;
}

let tekVopros = 0;
let schetVerno = 0;
function pokazatVopros() {
  const box = $('pt-kviz');
  if (!box) return;
  if (tekVopros >= VOPROSY_TRENAZHERA.length) {
    box.innerHTML = `<p class="mr-fraza">Вы ответили на все ${VOPROSY_TRENAZHERA.length} вопросов. Верных ответов: <b>${schetVerno}</b>.</p><button type="button" class="btn primary" id="pt-kviz-zanovo">Пройти ещё раз</button>`;
    $('pt-kviz-zanovo').addEventListener('click', () => {
      tekVopros = 0;
      schetVerno = 0;
      pokazatVopros();
    });
    return;
  }
  const q = VOPROSY_TRENAZHERA[tekVopros];
  box.innerHTML = `
    <p class="sk-schet">Вопрос ${tekVopros + 1} из ${VOPROSY_TRENAZHERA.length}</p>
    <p class="mr-fraza">${esc(q.vopros)}</p>
    <div class="patn-kviz-knopki">${q.varianty.map((v, i) => `<button type="button" class="btn" data-i="${i}">${esc(v)}</button>`).join('')}</div>
    <p class="sk-itog" id="pt-kviz-itog"></p>
    <div class="sk-razbor" id="pt-kviz-razbor" hidden></div>
    <button type="button" class="btn primary patn-skryto" id="pt-kviz-dalee" hidden>Дальше</button>
  `;
  const btns = box.querySelectorAll('.patn-kviz-knopki button');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      schetchik();
      const idx = Number(btn.getAttribute('data-i'));
      btns.forEach((b) => {
        b.disabled = true;
        const bi = Number(b.getAttribute('data-i'));
        if (bi === q.verno) b.classList.add('patn-verno');
        else if (bi === idx) b.classList.add('patn-neverno');
      });
      const itog = $('pt-kviz-itog');
      if (idx === q.verno) {
        schetVerno += 1;
        itog.textContent = 'Верно.';
        itog.className = 'sk-itog da';
      } else {
        itog.textContent = 'Неверно.';
        itog.className = 'sk-itog net';
      }
      const razbor = $('pt-kviz-razbor');
      razbor.textContent = q.poyasnenie;
      razbor.hidden = false;
      const dalej = $('pt-kviz-dalee');
      dalej.hidden = false;
    });
  });
  $('pt-kviz-dalee').addEventListener('click', () => {
    tekVopros += 1;
    pokazatVopros();
  });
}

async function skachatPdf() {
  const errEl = $('pt-pdf-oshibka');
  errEl.textContent = '';
  const res = obnovitRaschet();
  if (!res) {
    errEl.textContent = 'Сначала исправьте поля расчёта.';
    return;
  }
  try {
    const [r1, r2] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const list = [
      { t: 'Расчёт стоимости патента ИП', x: 105, y: 20, size: 7.4, zhirno: true },
      { t: `Данные сверены на ${DATA_PROVERKI}`, x: 105, y: 27, size: 4, c: '#555555' },
      { t: `Год: ${res.god}, срок: ${res.nachalo} - ${res.konec} (${res.dney} ${sklDen(res.dney)})`, x: 14, y: 42, size: 4.6, sleva: true },
      { t: `Возможный годовой доход: ${formatRub(res.pvd)}`, x: 14, y: 51, size: 4.6, sleva: true },
      { t: `Стоимость до вычета: ${formatRub(res.stoimostDo)}`, x: 14, y: 60, size: 4.6, sleva: true },
      { t: `Вычет страховых взносов: ${formatRub(res.vychet)}`, x: 14, y: 69, size: 4.6, sleva: true },
      { t: `К уплате после вычета: ${formatRub(res.stoimostPosle)}`, x: 14, y: 80, size: 5.8, sleva: true, zhirno: true },
    ];
    let y = 96;
    list.push({ t: 'График платежей', x: 14, y, size: 5.2, sleva: true, zhirno: true });
    y += 9;
    res.platezhi.forEach((pl) => {
      list.push({ t: `${pl.nazv}: ${formatRub(pl.summa)}, срок ${pl.data}`, x: 14, y, size: 4.5, sleva: true });
      y += 8;
    });
    y += 6;
    list.push({ t: 'Шаги расчёта', x: 14, y, size: 5.2, sleva: true, zhirno: true });
    y += 9;
    res.shagi.forEach((s, i) => {
      list.push({ t: `${i + 1}. ${s.replace(/−/g, '-').replace(/≈/g, '~')}`, x: 14, y, size: 4.2, sleva: true });
      y += 7.5;
    });
    list.push({ t: 'Расчёт справочный. Точную сумму проверяйте в личном кабинете ФНС.', x: 14, y: 270, size: 3.8, sleva: true, c: '#555555' });
    const bytes = await listyPdf([list], [new Uint8Array(r1), new Uint8Array(r2)], 'Расчёт патента ИП');
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `patent-${res.god}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    errEl.textContent = 'Не удалось собрать PDF.';
  }
}

function init() {
  const godEl = $('pt-god');
  if (!godEl) return;
  const vsePolya = ['pt-god', 'pt-dohod', 'pt-nachalo', 'pt-mesyacy', 'pt-rabotniki', 'pt-vznosy'];
  vsePolya.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      schetchik();
      if (id === 'pt-god') {
        const n = normyGoda(el.value);
        $('pt-vznosy').value = String(n.fiksVznosy);
        $('pt-nachalo').value = `01.01.${el.value}`;
      }
      obnovitRaschet();
    });
    el.addEventListener('change', () => {
      schetchik();
      obnovitRaschet();
    });
  });

  ['pt-u-dohod', 'pt-u-patent', 'pt-u-vznosy', 'pt-u-rabotniki'].forEach((id) => {
    const el = $(id);
    if (el) {
      el.addEventListener('input', () => { schetchik(); obnovitUsn(); });
      el.addEventListener('change', () => { schetchik(); obnovitUsn(); });
    }
  });

  ['pt-l-god', 'pt-l-dohod', 'pt-l-proshlyy', 'pt-l-rab'].forEach((id) => {
    const el = $(id);
    if (el) {
      el.addEventListener('input', () => { schetchik(); obnovitLimit(); });
      el.addEventListener('change', () => { schetchik(); obnovitLimit(); });
    }
  });

  const zEl = $('pt-z-nachalo');
  if (zEl) {
    zEl.addEventListener('input', () => { schetchik(); obnovitZayavlenie(); });
    zEl.addEventListener('change', () => { schetchik(); obnovitZayavlenie(); });
  }

  const pdfBtn = $('pt-pdf');
  if (pdfBtn) pdfBtn.addEventListener('click', skachatPdf);

  obnovitRaschet();
  obnovitUsn();
  obnovitLimit();
  obnovitZayavlenie();
  pokazatVopros();

  gotovo('patent');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
