// Скрипт страницы «Калькулятор беременности».
import {
  dataVNedelyu,
  dobavitDni,
  formatIso,
  formatRus,
  formatSlovo,
  nedelyaVDaty,
  rasschitatSrok,
  segodnya,
  sklon,
} from './engine/berem.js';
import { cvetBukv } from './engine/list.js';
import { createDocWithFont } from './engine/compose.js';
import { narisovat } from './engine/semya-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const elSposob = $('br-sposob');
const elData = $('br-data');
const elDataLbl = $('br-data-lbl');
const elCikl = $('br-cikl');
const elCiklWrap = $('br-cikl-wrap');
const elEmb = $('br-embryo');
const elEmbWrap = $('br-embryo-wrap');
const elUziNed = $('br-uzi-ned');
const elUziNedWrap = $('br-uzi-ned-wrap');
const elUziDni = $('br-uzi-dni');
const elUziDniWrap = $('br-uzi-dni-wrap');
const elOtvet = $('br-otvet');

const elMnogo = $('br-mnogo');
const elDaty = $('br-daty-tabl');
const elPdfBtn = $('br-pdf');
const elPdfStatus = $('br-pdf-status');

const elKalNed = $('br-kal-ned');
const elKalNedOtv = $('br-kal-ned-otv');
const elKalData = $('br-kal-data');
const elKalDataOtv = $('br-kal-data-otv');

let tekuschiy = null;
let shriftyPromise = null;

function obnovitPolya() {
  const s = elSposob.value;
  elCiklWrap.hidden = s !== 'mesyachnye';
  elEmbWrap.hidden = s !== 'podsadka';
  elUziNedWrap.hidden = s !== 'uzi';
  elUziDniWrap.hidden = s !== 'uzi';

  if (s === 'mesyachnye') elDataLbl.textContent = 'Первый день последних месячных';
  else if (s === 'zachatie') elDataLbl.textContent = 'Дата зачатия';
  else if (s === 'podsadka') elDataLbl.textContent = 'Дата переноса (подсадки)';
  else if (s === 'uzi') elDataLbl.textContent = 'Дата проведения УЗИ';
}

function otrisovatKalendar() {
  if (!tekuschiy || !tekuschiy.ok) {
    elKalNedOtv.textContent = 'Сначала укажите корректную дату в первом блоке.';
    elKalDataOtv.textContent = 'Сначала укажите корректную дату в первом блоке.';
    return;
  }

  const wn = Number(elKalNed.value);
  const resNed = nedelyaVDaty(tekuschiy.nachalo, wn);
  if (!resNed.ok) {
    elKalNedOtv.innerHTML = `<p class="br-err">${esc(resNed.oshibka)}</p>`;
  } else {
    elKalNedOtv.innerHTML = `<p><strong>${resNed.nedelya}-я акушерская неделя</strong> (${resNed.trimestr}-й триместр): с ${esc(formatRus(resNed.ot))} по ${esc(formatRus(resNed.do))}.</p>`;
  }

  const resData = dataVNedelyu(tekuschiy.nachalo, elKalData.value);
  if (!resData.ok) {
    elKalDataOtv.innerHTML = `<p class="br-err">${esc(resData.oshibka)}</p>`;
  } else if (resData.dney < 0) {
    elKalDataOtv.innerHTML = `<p>${esc(formatRus(resData.data))}: ${esc(resData.tekst)}.</p>`;
  } else {
    elKalDataOtv.innerHTML = `<p>На ${esc(formatRus(resData.data))}: акушерский срок <strong>${esc(resData.tekst)}</strong> (${resData.nedelya}-я неделя, ${resData.trimestr}-й триместр). От зачатия: ${esc(resData.otZachatiya)}.</p>`;
  }
}

function otrisovatDaty() {
  if (!tekuschiy || !tekuschiy.ok) {
    elDaty.innerHTML = '<p class="br-err">Укажите дату в первом блоке, чтобы увидеть график осмотров и декрета.</p>';
    elPdfBtn.disabled = true;
    return;
  }
  elPdfBtn.disabled = false;
  const rows = tekuschiy.daty.map((d) => (
    `<tr><td>${esc(d.nazv)}<span class="br-tabl-sub">${esc(d.prim)}</span></td><td>${esc(d.diapazon)}</td></tr>`
  )).join('');
  elDaty.innerHTML = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Важные даты"><table class="sheets br-tabl"><thead><tr><th>Этап</th><th>Дата</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function pereschitat() {
  obnovitPolya();
  const res = rasschitatSrok(elSposob.value, elData.value, {
    cikl: elCikl.value,
    embryo: elEmb.value,
    ned: elUziNed.value,
    dni: elUziDni.value,
    mnogoplod: elMnogo.checked,
  });
  tekuschiy = res;

  if (!res.ok) {
    elOtvet.innerHTML = `<p class="br-err">${esc(res.oshibka)}</p>`;
    otrisovatDaty();
    otrisovatKalendar();
    return;
  }

  const pct = res.progress.toFixed(1).replace('.', ',');
  const pctCss = Math.max(0, Math.min(100, res.progress)).toFixed(1);
  const popravkaTekst = res.sposob === 'mesyachnye' && res.popravka !== 0
    ? ` (поправка на цикл ${res.cikl} ${sklon(res.cikl, 'день', 'дня', 'дней')}: ${res.popravka > 0 ? '+' : '−'}${Math.abs(res.popravka)} дн.)`
    : '';

  const pdrSlovo = formatSlovo(res.pdr);
  const statusNote = res.status === 'rano'
    ? '<p class="br-note">Указанная дата расчёта ещё не наступила или находится до начала отсчёта.</p>'
    : (res.status === 'pozdno'
      ? '<p class="br-note">Расчётный срок больше 42 недель. Проверьте дату или обсудите ситуацию с врачом.</p>'
      : '');

  elOtvet.innerHTML = `
    <div class="br-cards">
      <div class="br-card br-card-akcent">
        <span class="br-card-lbl">Акушерский срок сегодня</span>
        <span class="br-card-val">${esc(res.akushTekst)}</span>
      </div>
      <div class="br-card br-card-akcent">
        <span class="br-card-lbl">Предполагаемая дата родов</span>
        <span class="br-card-val">${esc(formatRus(res.pdr))}</span>
      </div>
      <div class="br-card">
        <span class="br-card-lbl">От зачатия</span>
        <span class="br-card-val">${esc(res.otZachatiyaTekst)}</span>
      </div>
      <div class="br-card">
        <span class="br-card-lbl">Триместр и остаток</span>
        <span class="br-card-val">${res.trimestr}-й триместр · ${esc(res.ostalosTekst)}</span>
      </div>
    </div>
    <div class="br-shkala-wrap" aria-label="Шкала 40 недель">
      <div class="br-shkala-lbl"><span>0 нед.</span><span>Пройдено ≈ ${esc(pct)}%</span><span>40 нед.</span></div>
      <div class="br-shkala"><div class="br-shkala-fill" style="width:${pctCss}%"></div></div>
      <div class="br-shkala-tri"><span>1 трим.</span><span>2 трим.</span><span>3 трим.</span></div>
    </div>
    <p class="br-note">Ожидаемая дата родов: ${esc(`${pdrSlovo}${popravkaTekst}`.replace(/\.$/, ''))}. Расчёт примерный, точный срок ставит врач.</p>
    ${statusNote}
  `;

  otrisovatDaty();
  otrisovatKalendar();
}

function zagruzitShrifty() {
  if (!shriftyPromise) {
    shriftyPromise = Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => {
        if (!r.ok) throw new Error('shrift');
        return r.arrayBuffer().then((b) => new Uint8Array(b));
      }),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => {
        if (!r.ok) throw new Error('shrift');
        return r.arrayBuffer().then((b) => new Uint8Array(b));
      }),
    ]);
  }
  return shriftyPromise;
}

async function skachatPdf() {
  if (!tekuschiy || !tekuschiy.ok) return;
  elPdfBtn.disabled = true;
  elPdfStatus.textContent = 'Собираю PDF...';
  try {
    const shrifty = await zagruzitShrifty();
    const { doc, font, bold } = await createDocWithFont(...shrifty);
    doc.setTitle('Важные даты беременности');
    const MM = 72 / 25.4;
    const page = doc.addPage([210 * MM, 297 * MM]);

    const chasti = [
      { t: 'Важные даты беременности', x: 105, y: 20, size: 7.2, zhirno: true },
      { t: `ПДР: ${formatRus(tekuschiy.pdr)} (${formatSlovo(tekuschiy.pdr)})`, x: 105, y: 29, size: 4.8, c: '#b30062', zhirno: true },
      { t: `Расчёт сделан ${formatRus(tekuschiy.naDatu)}. ${elMnogo.checked ? 'Многоплодная беременность.' : 'Одноплодная беременность.'}`, x: 105, y: 36, size: 3.9, c: '#444444' },
      { d: 'M14 43L196 43', m: [0, 0, 1], stroke: '#222222', lw: 0.4 },
    ];

    let y = 52;
    tekuschiy.daty.forEach((d, idx) => {
      if (idx % 2 === 1) {
        chasti.push({ d: `M14 ${y - 6}h182v17h-182Z`, m: [0, 0, 1], fill: '#f6f3e8' });
      }
      chasti.push({ t: d.nazv, x: 17, y, size: 4.4, sleva: true, zhirno: true });
      chasti.push({ t: d.diapazon, x: 193, y, size: 4.4, sprava: false, sleva: false, c: '#b30062', zhirno: true });
      // Для точного правого выравнивания используем x ближе к правому полю, чтобы точно поместилось
      chasti.pop();
      chasti.push({ t: d.diapazon, x: 162, y, size: 4.3, c: '#b30062', zhirno: true });
      chasti.push({ t: d.prim, x: 17, y: y + 6.5, size: 3.7, sleva: true, c: '#444444' });
      chasti.push({ d: `M14 ${y + 11}L196 ${y + 11}`, m: [0, 0, 1], stroke: '#cccccc', lw: 0.25 });
      y += 17;
    });

    y += 8;
    chasti.push({ t: 'Ориентиры: приказ Минздрава РФ от 19.12.2025 № 747н, ст. 255 ТК РФ.', x: 14, y, size: 3.6, sleva: true, c: '#444444' });
    chasti.push({ t: 'Это примерный расчёт, точный срок ставит врач. При боли или кровотечении звоните 103 или 112.', x: 14, y: y + 7, size: 3.6, sleva: true, c: '#b30062' });

    narisovat(page, chasti, { font, bold, vid: cvetBukv });
    const bytes = await doc.save();
    savePdf(bytes, 'vazhnye-daty-beremennosti.pdf', elPdfBtn);
    elPdfStatus.textContent = 'PDF готов.';
  } catch (e) {
    console.error(e);
    elPdfStatus.textContent = 'Не удалось собрать PDF. Попробуйте распечатать страницу через Ctrl+P.';
  } finally {
    elPdfBtn.disabled = false;
  }
}

// Начальный понятный пример при открытии страницы
const baseToday = segodnya();
if (!elData.value) {
  elData.value = formatIso(dobavitDni(baseToday, -87)); // ровно 12 недель 3 дня назад
}
if (!elKalData.value) {
  elKalData.value = formatIso(dobavitDni(baseToday, 30));
}

const onChange = () => {
  schitaem('berem');
  pereschitat();
};

[elSposob, elData, elCikl, elEmb, elUziNed, elUziDni, elMnogo].forEach((el) => {
  el.addEventListener('input', onChange);
  el.addEventListener('change', onChange);
});

elKalNed.addEventListener('input', () => { schitaem('berem'); otrisovatKalendar(); });
elKalData.addEventListener('input', () => { schitaem('berem'); otrisovatKalendar(); });
elKalData.addEventListener('change', () => { schitaem('berem'); otrisovatKalendar(); });
elPdfBtn.addEventListener('click', skachatPdf);

pereschitat();
gotovo('berem');
