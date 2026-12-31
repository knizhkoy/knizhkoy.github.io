// Интерактивная страница «Расчёт при увольнении»:
// 1) главный расчёт (зарплата, компенсация отпуска, пособие, НДФЛ, долг за отпуск, PDF),
// 2) последний рабочий день по дате заявления,
// 3) компенсация за задержку выплаты (ст. 236 ТК РФ).
import { esc } from './engine/schet.js';
import {
  fmtDrob,
  fmtRavnoDrob,
  fmtRub,
  otrabotanoDneyPoDatu,
  parseDate,
  parseDec,
  parseRubKop,
  posledniyDen,
  rabochihDneyVMesyace,
  raschetUvolneniya,
  raschetZaderzhki,
  formatDateRu,
} from './engine/uvol.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
let posledniyRaschet = null;

function perekluchitSposob() {
  const s = $('uv-sposob').value;
  $('uv-oklad-wrap').hidden = s !== 'oklad';
  $('uv-sdz-wrap').hidden = s !== 'sdz';
  $('uv-dney-wrap').hidden = s !== 'oklad';
}

function obnovitNormuDney() {
  const p = parseDate($('uv-uvol').value);
  if (!p) return;
  const norma = rabochihDneyVMesyace(p.y, p.m);
  const avto = otrabotanoDneyPoDatu($('uv-uvol').value);
  const pod = $('uv-norma-podpis');
  if (pod) pod.textContent = `по пятидневке в месяце ${norma} раб. дн., по дату увольнения ${avto}`;
}

function schitatOsnovnoy() {
  const priem = $('uv-priem').value;
  const uvol = $('uv-uvol').value;
  const prichina = $('uv-prichina').value;
  const sposob = $('uv-sposob').value;
  const okladKop = parseRubKop($('uv-oklad').value);
  const sdzKop = parseRubKop($('uv-sdz').value);
  const isp = parseDec($('uv-isp').value || '0');
  const dolg = parseDec($('uv-dolg').value || '0');
  const godDohodKop = parseRubKop($('uv-god-dohod').value || '0');
  const otv = $('uv-otvet');

  if (!priem || !uvol) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Укажите дату приёма и дату увольнения.</p>';
    posledniyRaschet = null;
    return;
  }
  if (sposob === 'oklad' && (okladKop === null || okladKop < 0n)) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Впишите оклад числом, например 80 000 или 80 000,50.</p>';
    posledniyRaschet = null;
    return;
  }
  if (sposob === 'sdz' && (sdzKop === null || sdzKop < 0n)) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Впишите средний дневной заработок числом, например 2 500,40.</p>';
    posledniyRaschet = null;
    return;
  }
  if (!isp || isp.num < 0n) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Использованные дни отпуска впишите неотрицательным числом.</p>';
    posledniyRaschet = null;
    return;
  }
  if (!dolg || dolg.num < 0n) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Долг за отпуск вперёд впишите неотрицательным числом.</p>';
    posledniyRaschet = null;
    return;
  }
  if (godDohodKop === null || godDohodKop < 0n) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Доход с начала года впишите числом (0, если не знаете).</p>';
    posledniyRaschet = null;
    return;
  }

  let otrabVal = null;
  const otrabRaw = $('uv-otrab').value.trim();
  if (otrabRaw !== '') {
    const parsedOtrab = Number(otrabRaw.replace(',', '.'));
    if (!Number.isInteger(parsedOtrab) || parsedOtrab < 0) {
      otv.innerHTML = '<p class="uv-preduprezhdenie">Отработанные дни в последнем месяце укажите целым числом.</p>';
      posledniyRaschet = null;
      return;
    }
    otrabVal = parsedOtrab;
  }

  const r = raschetUvolneniya({
    priem,
    uvol,
    prichina,
    sposob,
    okladKop: okladKop ?? 0n,
    sdzKop: sdzKop ?? 0n,
    ispolzovanoNum: isp.num,
    ispolzovanoDen: isp.den,
    otrabotanoDney: otrabVal,
    dolgDneyNum: dolg.num,
    dolgDneyDen: dolg.den,
    godovoyDohodKop: godDohodKop ?? 0n,
  });

  if (r.oshibka) {
    otv.innerHTML = `<p class="uv-preduprezhdenie">${esc(r.oshibka)}</p>`;
    posledniyRaschet = null;
    return;
  }

  posledniyRaschet = { r, priem, uvol, prichina, sposob };

  let extra = '';
  if (r.mrotWarning) {
    extra += `<p class="uv-preduprezhdenie">Внимание: оклад ниже федерального МРОТ ${r.godUvol >= 2027 ? '2027' : '2026'} года (${fmtRub(r.mrotKop, true)}). Для полной ставки зарплата не может быть ниже МРОТ.</p>`;
  }
  if (r.stazh.menyePolovinyMesyaca) {
    extra += '<p class="uv-prim">Вы отработали меньше половины месяца (меньше 15 дней). Компенсация за отпуск не начисляется (п. 35 Правил № 169).</p>';
  }
  if (r.stazh.polnyyGodZa11) {
    extra += '<p class="uv-prim">В последнем рабочем году ровно 11 месяцев: положена компенсация за полный отпуск (п. 28 Правил № 169).</p>';
  }
  if (prichina === 'sokraschenie') {
    extra += '<p class="uv-prim"><b>2-й и 3-й месяц при сокращении (ст. 178 ТК РФ):</b> за второй месяц средний заработок сохраняется, если вы не нашли работу. За третий месяц выплату назначают по решению службы занятости, если вы встали на учёт в течение 14 рабочих дней после увольнения.</p>';
  }
  if (r.ostatokDolgaKop > 0n) {
    extra += `<p class="uv-preduprezhdenie">Остаток долга за отпуск вперёд (${fmtRub(r.ostatokDolgaKop)}) выше лимита 20 %. Работодатель не вправе удержать его без вашего согласия (ст. 137–138 ТК РФ).</p>`;
  }

  const kartochki = r.shagi
    .map(([z, f, it]) => `<div class="uv-shag"><b>${esc(z)}</b><span>${esc(f)}</span><strong>${esc(it)}</strong></div>`)
    .join('');

  otv.innerHTML = `
    <div class="uv-itogi">
      <div class="uv-karta uv-karta-glavnaya">
        <span class="uv-karta-lbl">К выплате на руки (примерно)</span>
        <span class="uv-karta-val" id="uv-itog-ruki">≈ ${fmtRub(r.kVyplateKop)}</span>
      </div>
      <div class="uv-karta">
        <span class="uv-karta-lbl">Зарплата за месяц</span>
        <span class="uv-karta-val">= ${fmtRub(r.zarplataKop)}</span>
      </div>
      <div class="uv-karta">
        <span class="uv-karta-lbl">Компенсация отпуска (${fmtDrob(r.kompensaciyaDneyNum, r.kompensaciyaDneyDen)} дн.)</span>
        <span class="uv-karta-val">≈ ${fmtRub(r.kompensaciyaKop)}</span>
      </div>
      ${prichina === 'sokraschenie' ? `<div class="uv-karta"><span class="uv-karta-lbl">Выходное пособие (1-й мес.)</span><span class="uv-karta-val">≈ ${fmtRub(r.vyhodnoePosobieKop)}</span></div>` : ''}
      <div class="uv-karta">
        <span class="uv-karta-lbl">НДФЛ</span>
        <span class="uv-karta-val">= ${fmtRub(r.ndflKop, true)}</span>
      </div>
      <div class="uv-karta">
        <span class="uv-karta-lbl">Дней отпуска к оплате</span>
        <span class="uv-karta-val">${fmtRavnoDrob(r.kompensaciyaDneyNum, r.kompensaciyaDneyDen)} дн.</span>
      </div>
      ${r.uderzhanieKop > 0n ? `<div class="uv-karta"><span class="uv-karta-lbl">Удержание (отпуск вперёд)</span><span class="uv-karta-val">= ${fmtRub(r.uderzhanieKop)}</span></div>` : ''}
    </div>
    ${extra}
    <details class="uv-detali">
      <summary>Ход расчёта по шагам</summary>
      <div class="uv-shagi">${kartochki}</div>
      <p class="uv-podpis">Расчёт примерный. Точную сумму с учётом премий, больничных, командировок и вычетов считает бухгалтерия.</p>
    </details>
  `;
}

function schitatPosledniyDen() {
  const data = $('uv-zayav').value;
  const srok = $('uv-srok').value;
  const otv = $('uv-den-otvet');
  const r = posledniyDen(data, srok);
  if (r.oshibka) {
    otv.innerHTML = `<p class="uv-preduprezhdenie">${esc(r.oshibka)}</p>`;
    return;
  }
  otv.innerHTML = `
    <div class="uv-itogi">
      <div class="uv-karta uv-karta-glavnaya">
        <span class="uv-karta-lbl">Последний рабочий день</span>
        <span class="uv-karta-val" id="uv-den-itog">${formatDateRu(r.itogIso)}</span>
      </div>
    </div>
    <p>${esc(r.normaTekst)}. Срок идёт со следующего дня (${formatDateRu(r.nachaloSrokaIso)}).${r.perenos ? ` Расчётная дата ${formatDateRu(r.raschetIso)} выпала на выходной или праздник, поэтому последний день перенесён на ближайший рабочий (ст. 14 ТК РФ).` : ''}</p>
  `;
}

function schitatZaderzhku() {
  const summaKop = parseRubKop($('uv-zad-summa').value);
  const dney = Number($('uv-zad-dney').value.trim().replace(',', '.'));
  const dolyaRaw = $('uv-zad-dolya').value.trim();
  const stavkaDec = parseDec($('uv-zad-stavka').value);
  const otv = $('uv-zad-otvet');

  if (summaKop === null || summaKop <= 0n) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Впишите невыплаченную сумму больше нуля.</p>';
    return;
  }
  if (!Number.isInteger(dney) || dney <= 0) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Укажите число дней задержки целым положительным числом.</p>';
    return;
  }
  const m = /^(\d{1,6})\s*\/\s*(\d{1,6})$/.exec(dolyaRaw);
  if (!m) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Долю укажите дробью, например 1/150.</p>';
    return;
  }
  if (!stavkaDec || stavkaDec.num <= 0n) {
    otv.innerHTML = '<p class="uv-preduprezhdenie">Впишите ключевую ставку ЦБ РФ числом, например 16.</p>';
    return;
  }

  const r = raschetZaderzhki(summaKop, dney, BigInt(m[1]), BigInt(m[2]), stavkaDec.num, stavkaDec.den);
  if (r.oshibka) {
    otv.innerHTML = `<p class="uv-preduprezhdenie">${esc(r.oshibka)}</p>`;
    return;
  }
  otv.innerHTML = `
    <div class="uv-itogi">
      <div class="uv-karta uv-karta-glavnaya">
        <span class="uv-karta-lbl">Проценты за ${dney} дн. задержки (ст. 236 ТК РФ)</span>
        <span class="uv-karta-val" id="uv-zad-itog">≈ ${fmtRub(r.kompensaciyaKop)}</span>
      </div>
      <div class="uv-karta">
        <span class="uv-karta-lbl">За один день задержки</span>
        <span class="uv-karta-val">≈ ${fmtRub(r.vDenKop)}</span>
      </div>
      <div class="uv-karta">
        <span class="uv-karta-lbl">Вместе с долгом</span>
        <span class="uv-karta-val">≈ ${fmtRub(r.itogoSDolgomKop)}</span>
      </div>
    </div>
  `;
}

async function skachatPdf() {
  const btn = $('uv-pdf-btn');
  if (!posledniyRaschet || !btn) return;
  const staryyTekst = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Собираю PDF…';
  try {
    const [{ listyPdf }, { savePdf }] = await Promise.all([
      import('./engine/list-pdf.js'),
      import('./save-pdf.js'),
    ]);
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((q) => q.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((q) => q.arrayBuffer()),
    ]);
    const { r, priem, uvol } = posledniyRaschet;
    const list = [
      { t: 'Расчёт при увольнении (примерный)', x: 105, y: 20, size: 7.2 },
      { t: `Период работы: ${formatDateRu(priem)} – ${formatDateRu(uvol)}`, x: 12, y: 34, size: 4.6, sleva: true },
      { t: `Стаж для отпуска: ${r.stazh.vsegoMes} мес. (дней к компенсации: ${fmtDrob(r.kompensaciyaDneyNum, r.kompensaciyaDneyDen)})`, x: 12, y: 43, size: 4.6, sleva: true },
      { t: `Зарплата за последний месяц: = ${fmtRub(r.zarplataKop)}`, x: 12, y: 54, size: 4.8, sleva: true, zhirno: true },
      { t: `Компенсация отпуска: ≈ ${fmtRub(r.kompensaciyaKop)}`, x: 12, y: 63, size: 4.8, sleva: true, zhirno: true },
      ...(r.vyhodnoePosobieKop > 0n ? [{ t: `Выходное пособие (1-й мес.): ≈ ${fmtRub(r.vyhodnoePosobieKop)}`, x: 12, y: 72, size: 4.8, sleva: true, zhirno: true }] : []),
      { t: `НДФЛ: = ${fmtRub(r.ndflKop, true)}`, x: 12, y: r.vyhodnoePosobieKop > 0n ? 81 : 72, size: 4.8, sleva: true },
      ...(r.uderzhanieKop > 0n ? [{ t: `Удержание за отпуск вперёд: = ${fmtRub(r.uderzhanieKop)}`, x: 12, y: 90, size: 4.8, sleva: true }] : []),
      { t: `К выплате на руки: ≈ ${fmtRub(r.kVyplateKop)}`, x: 12, y: 105, size: 6.2, sleva: true, zhirno: true, c: '#b30062' },
      { t: 'Расчёт примерный. Точный делает бухгалтерия.', x: 12, y: 120, size: 4.2, sleva: true, c: '#555555' },
    ];
    const bytes = await listyPdf([list], [reg, bold], 'Расчёт при увольнении');
    savePdf(bytes, 'raschet-pri-uvolnenii.pdf', btn);
  } catch (e) {
    console.error(e);
    alert('Не удалось собрать PDF. Попробуйте обновить страницу.');
  } finally {
    btn.disabled = false;
    btn.textContent = staryyTekst;
  }
}

function init() {
  const koren = $('uvol');
  if (!koren) return;

  perekluchitSposob();
  obnovitNormuDney();
  schitatOsnovnoy();
  schitatPosledniyDen();
  schitatZaderzhku();

  ['uv-priem', 'uv-uvol', 'uv-prichina', 'uv-sposob', 'uv-oklad', 'uv-sdz', 'uv-isp', 'uv-otrab', 'uv-dolg', 'uv-god-dohod'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => {
      schitaem('uvol');
      if (id === 'uv-sposob') perekluchitSposob();
      if (id === 'uv-uvol') obnovitNormuDney();
      schitatOsnovnoy();
    });
    el.addEventListener('change', () => {
      schitaem('uvol');
      if (id === 'uv-sposob') perekluchitSposob();
      if (id === 'uv-uvol') obnovitNormuDney();
      schitatOsnovnoy();
    });
  });

  ['uv-zayav', 'uv-srok'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => { schitaem('uvol'); schitatPosledniyDen(); });
    el.addEventListener('change', () => { schitaem('uvol'); schitatPosledniyDen(); });
  });

  ['uv-zad-summa', 'uv-zad-dney', 'uv-zad-dolya', 'uv-zad-stavka'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', () => { schitaem('uvol'); schitatZaderzhku(); });
  });

  const pdfBtn = $('uv-pdf-btn');
  if (pdfBtn) pdfBtn.addEventListener('click', skachatPdf);

  gotovo('uvol');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
