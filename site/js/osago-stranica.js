// Страница «Калькулятор ОСАГО 2026–2027»: расчёт вилки, КБМ, сравнение изменений, возврат, PDF.
import {
  formatDatu,
  formatKoef,
  formatRub,
  raschetKbm,
  raschetOsago,
  raschetVozvrata,
  raznicaRaschetov,
} from './engine/osago.js';
import { GORODA_KT, KLASSY_KBM, VIDY_TS } from './engine/osago-slova.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

const IMENA = ['Коля', 'Лена', 'Петя', 'Оля', 'Миша', 'Катя', 'Света', 'Игорь'];
let voditeli = [
  { imya: 'Коля', dr: '1990-05-15', prava: '2014-06-10', kbmKlass: '10' },
];
let posledniyRaschet = null;

function sklonLet(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return 'лет';
  if (b === 1) return 'год';
  if (b >= 2 && b <= 4) return 'года';
  return 'лет';
}

function sklonDney(n) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a >= 11 && a <= 14) return 'дней';
  if (b === 1) return 'день';
  if (b >= 2 && b <= 4) return 'дня';
  return 'дней';
}

function optionyKbm(tek) {
  return KLASSY_KBM.map((k) => `<option value="${k.id}"${k.id === tek ? ' selected' : ''}>Класс ${k.id} (${formatKoef(k.kbm)})</option>`).join('');
}

function narisovatVoditeley() {
  const blok = $('os-vod-spisok');
  const bez = $('os-bez').checked;
  $('os-vod-wrap').hidden = bez;
  if (!blok) return;
  blok.innerHTML = voditeli.map((v, i) => `
    <div class="os-vod" data-i="${i}">
      <div class="os-vod-shapka">
        <span>Водитель ${i + 1}: ${esc(v.imya)}</span>
        ${voditeli.length > 1 ? `<button type="button" class="btn" data-del="${i}">Убрать</button>` : ''}
      </div>
      <div class="os-setka">
        <label>Дата рождения <input type="date" data-f="dr" data-i="${i}" value="${esc(v.dr)}"></label>
        <label>Дата выдачи прав <input type="date" data-f="prava" data-i="${i}" value="${esc(v.prava)}"></label>
        <label class="os-polnoe">Класс КБМ <select data-f="kbmKlass" data-i="${i}">${optionyKbm(v.kbmKlass)}</select></label>
      </div>
    </div>
  `).join('');
}

function poluchitParametry() {
  return {
    vidId: $('os-vid').value,
    tbMin: $('os-tb-min').value,
    tbMax: $('os-tb-max').value,
    gorodId: $('os-gorod').value,
    ktSvoy: $('os-kt-svoy').value,
    moshchnost: $('os-mosh').value,
    bezOgranicheniy: $('os-bez').checked,
    srokMes: Number($('os-srok').value),
    naDatu: $('os-data').value,
    voditeli,
  };
}

function obnovitPolyaVida() {
  const vid = VIDY_TS.find((v) => v.id === $('os-vid').value);
  if (vid) {
    $('os-tb-min').value = String(vid.min / 100n);
    $('os-tb-max').value = String(vid.max / 100n);
    $('os-mosh-wrap').hidden = !vid.km;
  }
}

function obnovitPoleKt() {
  $('os-kt-wrap').hidden = $('os-gorod').value !== 'svoy';
}

function schitatOsnovnoy() {
  obnovitPoleKt();
  const r = raschetOsago(poluchitParametry());
  const out = $('os-otvet');
  posledniyRaschet = r.oshibka ? null : r;
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const vodInfo = r.bezOgranicheniy
    ? '<p class="os-prim">Полис без ограничений: применяется КО = ' + esc(formatKoef(r.ko)) + ', КБМ = 1,17, а возраст и стаж не учитываются.</p>'
    : `<p class="os-prim">Самый высокий КБМ: <b>${esc(r.maxKbmVod.imya)}</b> (класс ${esc(r.maxKbmVod.kbmKlass)}, ${esc(formatKoef(r.maxKbmVod.kbm))}). Самый высокий КВС: <b>${esc(r.maxKvsVod.imya)}</b> (${esc(formatKoef(r.maxKvsVod.kvs))}).</p>`;
  out.innerHTML = `
    <p class="os-vilka">≈ от ${esc(formatRub(r.minKop, { bezKop: true }))} до ${esc(formatRub(r.maxKop, { bezKop: true }))}</p>
    <p class="os-prim">Расчёт примерный. Базовая ставка у разных компаний отличается, поэтому точную цену называет страховая компания.</p>
    ${vodInfo}
    <div class="os-shagi">
      ${r.shagi.map(([k, v]) => `<div class="os-karta"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}
    </div>
  `;
  schitatIzmeneniya(r);
}

function schitatKbm() {
  const r = raschetKbm($('os-kbm-tek').value, Number($('os-kbm-vyp').value));
  const out = $('os-kbm-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const letText = r.letDo13 === 0
    ? 'Это уже наименьший класс 13 (КБМ = 0,46).'
    : `До наименьшего класса 13 (КБМ = 0,46) без выплат останется ${r.letDo13} ${sklonLet(r.letDo13)}.`;
  out.innerHTML = `
    <p class="os-vilka">Класс ${esc(r.sled.id)} (КБМ = ${esc(formatKoef(r.sled.kbm))})</p>
    <p>Было: класс ${esc(r.tek.id)} (${esc(formatKoef(r.tek.kbm))}). После ${r.vyplat} выплат за год класс меняется на ${esc(r.sled.id)}. ${letText}</p>
  `;
}

function schitatIzmeneniya(baza) {
  const out = $('os-izm-otvet');
  if (!out || !baza || baza.oshibka) return;
  const p = poluchitParametry();
  const sNovichkom = raschetOsago({
    ...p,
    bezOgranicheniy: false,
    voditeli: [...voditeli, { imya: 'Миша', dr: '2006-05-01', prava: '2026-06-01', kbmKlass: '3' }],
  });
  const na6Mes = raschetOsago({ ...p, srokMes: 6 });
  const drugoyGorodId = $('os-izm-gorod').value;
  const vDrugomGorode = raschetOsago({ ...p, gorodId: drugoyGorodId });
  const gorodNazv = GORODA_KT.find((g) => g.id === drugoyGorodId)?.nazv || 'другой город';

  const strokaRazn = (nazv, r2) => {
    const rz = raznicaRaschetov(baza, r2);
    if (rz.oshibka) return `<tr><td>${esc(nazv)}</td><td>${esc(rz.oshibka)}</td></tr>`;
    const znak = (n) => (n > 0n ? `+${formatRub(n, { bezKop: true })}` : n < 0n ? formatRub(n, { bezKop: true }) : '0\u00a0руб.');
    return `<tr><td>${esc(nazv)}</td><td>${esc(znak(rz.minRazn))} … ${esc(znak(rz.maxRazn))}</td></tr>`;
  };

  out.innerHTML = `<div class="sk-shirokaya" tabindex="0" role="region" aria-label="Сравнение вариантов"><table class="sheets os-tab">
    <thead><tr><th>Что изменить</th><th>Разница к вилке</th></tr></thead>
    <tbody>
      ${strokaRazn('Добавить водителя 20 лет без стажа', sNovichkom)}
      ${strokaRazn(`Сменить город на: ${gorodNazv}`, vDrugomGorode)}
      ${strokaRazn('Взять полис на 6 месяцев', na6Mes)}
    </tbody>
  </table></div>`;
}

function schitatVozvrat() {
  const r = raschetVozvrata({
    cenaRub: $('os-vz-cena').value,
    dataNachala: $('os-vz-d1').value,
    dataKonca: $('os-vz-d2').value,
    dataPrekrashcheniya: $('os-vz-dp').value,
  });
  const out = $('os-vz-otvet');
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  if (r.doNachala) {
    out.innerHTML = `<p class="os-vilka">≈ ${esc(formatRub(r.vozvrKop))}</p><p>Дата прекращения раньше начала действия полиса. Договор ещё не начал работать.</p>`;
    return;
  }
  if (r.okonchen) {
    out.innerHTML = `<p class="os-vilka">0\u00a0руб.</p><p>Срок полиса уже истёк, возвращать нечего.</p>`;
    return;
  }
  out.innerHTML = `
    <p class="os-vilka">≈ ${esc(formatRub(r.vozvrKop))}</p>
    <p>Всего в договоре ${r.vsegoDney} ${sklonDney(r.vsegoDney)}${r.visokosnyy ? ' (учтён високосный год)' : ''}, неиспользовано ${r.ostalosDney} ${sklonDney(r.ostalosDney)}. Удержание на расходы 23 % (${esc(formatRub(r.uderzhKop))}), к пропорциональному расчёту берётся 77 % цены (${esc(formatRub(r.baza77))}).</p>
  `;
}

async function skachatPdf() {
  if (!posledniyRaschet) return;
  const { PDFDocument, rgb } = await import('pdf-lib');
  const fontkit = (await import('@pdf-lib/fontkit')).default;
  const [regRes, boldRes] = await Promise.all([
    fetch('../../fonts/PTSans-Regular.ttf'),
    fetch('../../fonts/PTSans-Bold.ttf'),
  ]);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(await regRes.arrayBuffer(), { subset: true });
  const bold = await doc.embedFont(await boldRes.arrayBuffer(), { subset: true });
  const page = doc.addPage([595.28, 841.89]);
  const r = posledniyRaschet;
  let y = 790;
  page.drawText('Расчёт стоимости ОСАГО (примерный)', { x: 48, y, size: 18, font: bold, color: rgb(0.07, 0.07, 0.07) });
  y -= 28;
  page.drawText(`Вилка цены: от ${formatRub(r.minKop, { bezKop: true })} до ${formatRub(r.maxKop, { bezKop: true })}`, { x: 48, y, size: 14, font: bold, color: rgb(0.7, 0, 0.38) });
  y -= 22;
  page.drawText(`Дата расчёта: ${formatDatu(new Date())}. Точную цену называет страховая компания.`, { x: 48, y, size: 10, font, color: rgb(0.3, 0.3, 0.3) });
  y -= 28;
  for (const [k, v] of r.shagi) {
    page.drawText(`${k}: ${v}`, { x: 48, y, size: 11, font, color: rgb(0.07, 0.07, 0.07) });
    y -= 20;
  }
  const bytes = await doc.save();
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'raschet-osago.pdf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// Привязка событий
$('os-vid').addEventListener('change', () => { obnovitPolyaVida(); schitaem('osago'); schitatOsnovnoy(); });
$('os-gorod').addEventListener('change', () => { schitaem('osago'); schitatOsnovnoy(); });
$('os-bez').addEventListener('change', () => { narisovatVoditeley(); schitaem('osago'); schitatOsnovnoy(); });
for (const id of ['os-tb-min', 'os-tb-max', 'os-kt-svoy', 'os-mosh', 'os-srok', 'os-data']) {
  $(id).addEventListener('input', () => { schitaem('osago'); schitatOsnovnoy(); });
}
$('os-vod-dob').addEventListener('click', () => {
  if (voditeli.length >= 6) return;
  const imya = IMENA[voditeli.length % IMENA.length];
  voditeli.push({ imya, dr: '1995-03-20', prava: '2018-04-10', kbmKlass: '5' });
  narisovatVoditeley();
  schitaem('osago');
  schitatOsnovnoy();
});
$('os-vod-spisok').addEventListener('input', (e) => {
  const i = Number(e.target.dataset.i);
  const f = e.target.dataset.f;
  if (Number.isInteger(i) && f && voditeli[i]) {
    voditeli[i][f] = e.target.value;
    schitaem('osago');
    schitatOsnovnoy();
  }
});
$('os-vod-spisok').addEventListener('click', (e) => {
  const del = e.target.dataset.del;
  if (del !== undefined && voditeli.length > 1) {
    voditeli.splice(Number(del), 1);
    narisovatVoditeley();
    schitaem('osago');
    schitatOsnovnoy();
  }
});
$('os-kbm-tek').addEventListener('change', () => { schitaem('osago'); schitatKbm(); });
$('os-kbm-vyp').addEventListener('change', () => { schitaem('osago'); schitatKbm(); });
$('os-izm-gorod').addEventListener('change', () => { schitaem('osago'); if (posledniyRaschet) schitatIzmeneniya(posledniyRaschet); });
for (const id of ['os-vz-cena', 'os-vz-d1', 'os-vz-d2', 'os-vz-dp']) {
  $(id).addEventListener('input', () => { schitaem('osago'); schitatVozvrat(); });
}
$('os-pdf-btn').addEventListener('click', () => { skachatPdf(); });

narisovatVoditeley();
obnovitPoleKt();
schitatOsnovnoy();
schitatKbm();
schitatVozvrat();
gotovo('osago');
