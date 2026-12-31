// Страница «Калькулятор транспортного налога 2026–2027».
import { esc } from './engine/schet.js';
import {
  dvaGodaProdazha,
  fmtDrob,
  fmtRub,
  fmtRubChislo,
  formaMes,
  naytiRegion,
  proveritUvedomlenie,
  raschetNaloga,
  sravnitMoshchnost,
} from './engine/transp.js';
import { DOROGIE, OBNOVLENO } from './engine/transp-slova.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);

function pokazatSkrytie() {
  const isSvoya = $('tn-region').value === 'svoya';
  $('tn-svoya-blok').classList.toggle('tn-skryto', !isSvoya);

  const isDaty = $('tn-rezhim').value === 'daty';
  $('tn-mes-blok').classList.toggle('tn-skryto', isDaty);
  $('tn-daty-blok').classList.toggle('tn-skryto', !isDaty);
}

function sobratParams() {
  return {
    regionKod: $('tn-region').value,
    vid: $('tn-vid').value,
    moshchnost: $('tn-moshch').value,
    edinica: $('tn-ed').value,
    god: Number($('tn-god').value),
    rezhimVladeniya: $('tn-rezhim').value,
    mesyacy: Number($('tn-mes').value),
    dataPokupki: $('tn-pok').value,
    dataProdazhi: $('tn-prod').value,
    dolya: $('tn-dolya').value,
    koef: $('tn-dorogoy').checked ? DOROGIE.koef : 1,
    svoyaStavka: $('tn-svoya').value,
  };
}

let posledniyRaschet = null;

function obnovitOsnovnoy() {
  pokazatSkrytie();
  const p = sobratParams();
  const r = raschetNaloga(p);
  posledniyRaschet = r;
  const o = $('tn-otvet');
  if (r.oshibka) {
    o.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return r;
  }
  const znak = r.tochnyyZnak;
  const shagiHtml = `<ol class="sk-shagi">${r.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
  const note2027 = r.net2027
    ? `<p class="tn-prim">Ставка на 2027 год для этого региона ещё не подтверждена отдельным законом – взята ставка 2026 года. При необходимости выберите «Другой регион» и впишите новую ставку.</p>`
    : '';
  const perenosTxt = r.srok.perenos
    ? ` (перенос с выходного, ${esc(r.srok.ishodnyyDen)})`
    : ` (${esc(r.srok.denNedeli)})`;
  o.innerHTML = `
    <p class="sk-itogo"><span>Налог за ${r.god} год ${znak}</span> <b id="tn-itog">${esc(fmtRub(r.itogKop, true))}</b></p>
    <p class="tn-srok">Срок уплаты для физлица: до <b>${esc(r.srok.slova)}</b>${perenosTxt}.</p>
    <details class="tn-details" open>
      <summary>Ход расчёта</summary>
      ${shagiHtml}
      <p class="tn-prim">За полный год при тех же данных: ${znak} ${esc(fmtRub(r.godovoyKop, true))}</p>
    </details>
    ${note2027}
    <p class="tn-prim">Точную сумму к уплате показывает уведомление налоговой. Льготы региона проверяйте на сайте nalog.gov.ru. Данные обновлены ${esc(OBNOVLENO)}.</p>
  `;
  return r;
}

function obnovitDvaGoda() {
  const god1 = Number($('tn-dva-god').value);
  const pok = $('tn-dva-pok').value;
  const prod = $('tn-dva-prod').value;
  const res = dvaGodaProdazha({
    regionKod: $('tn-region').value,
    vid: $('tn-vid').value,
    moshchnost: $('tn-moshch').value,
    edinica: $('tn-ed').value,
    god: god1,
    dataPokupki: pok,
    dataProdazhi: prod,
    dolya: $('tn-dolya').value,
    koef: $('tn-dorogoy').checked ? DOROGIE.koef : 1,
    svoyaStavka: $('tn-svoya').value,
  });
  const o = $('tn-dva-otvet');
  if (res.oshibka) {
    o.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }
  o.innerHTML = `
    <table class="tn-tab">
      <thead><tr><th>Год</th><th>Месяцев</th><th class="tn-num">Налог</th></tr></thead>
      <tbody>
        <tr><td>${res.god1}</td><td>${esc(formaMes(res.r1.mesyacy))}</td><td class="tn-num"><b>${esc(fmtRub(res.r1.itogKop, true))}</b></td></tr>
        <tr><td>${res.god2}</td><td>${esc(formaMes(res.r2.mesyacy))}</td><td class="tn-num"><b>${esc(fmtRub(res.r2.itogKop, true))}</b></td></tr>
      </tbody>
    </table>
    <p>Итого за два года: <b>${esc(fmtRub(res.summaKop, true))}</b></p>
    <p class="tn-prim">${res.god1} г.: ${esc(res.r1.vlDetali.nachaloPrichina)}${res.r1.vlDetali.konecPrichina ? `; ${esc(res.r1.vlDetali.konecPrichina)}` : ''}.</p>
  `;
}

function obnovitSravnenie() {
  const spisok = $('tn-sravn-spisok').value
    .split(/[\s,;]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 12);
  const rows = sravnitMoshchnost(
    $('tn-region').value,
    $('tn-vid').value,
    spisok,
    Number($('tn-god').value),
    $('tn-svoya').value,
  );
  const o = $('tn-sravn-otvet');
  if (!rows.length) {
    o.innerHTML = '<p>Впишите значения мощности через запятую, например: 100, 101, 150, 151.</p>';
    return;
  }
  const stroki = rows.map((r) => `
    <tr>
      <td><b>${esc(r.ls)}</b> л. с.</td>
      <td class="tn-num">${esc(fmtRubChislo(r.stavkaKop))} руб.</td>
      <td class="tn-num">${esc(fmtRubChislo(r.godKop))} / ${esc(fmtRubChislo(r.pyatLetKop))} руб.</td>
    </tr>
  `).join('');
  o.innerHTML = `
    <table class="tn-tab">
      <thead><tr><th>Мощность</th><th class="tn-num">Ставка</th><th class="tn-num">Год / 5 лет</th></tr></thead>
      <tbody>${stroki}</tbody>
    </table>
    <p class="tn-prim">Порог 100, 150, 200 и 250 л. с. меняет ставку сразу для всей мощности машины, а не только для лишних сил.</p>
  `;
}

function obnovitProverku() {
  const o = $('tn-uv-otvet');
  const val = $('tn-uv-summa').value.trim();
  if (!val) {
    o.innerHTML = '<p>Впишите сумму из уведомления налоговой.</p>';
    return;
  }
  const res = proveritUvedomlenie(posledniyRaschet, val);
  if (res.oshibka) {
    o.innerHTML = `<p>${esc(res.oshibka)}</p>`;
    return;
  }
  if (res.sovpadaet) {
    o.innerHTML = `<p class="tn-ok">Сумма сходится: = ${esc(fmtRub(res.raschetKop, true))}</p>`;
    return;
  }
  const znak = res.raznica > 0n ? '+' : '';
  o.innerHTML = `
    <p class="tn-razn">Расхождение: ${znak}${esc(fmtRub(res.raznica, false))}</p>
    <p>По расчёту: ${esc(fmtRub(res.raschetKop, true))} В уведомлении: ${esc(fmtRub(res.uvedKop, true))}</p>
    <ul>${res.prichiny.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  `;
}

function obnovitVse() {
  obnovitOsnovnoy();
  obnovitDvaGoda();
  obnovitSravnenie();
  obnovitProverku();
}

async function skachatPdf() {
  const r = posledniyRaschet;
  if (!r || r.oshibka) return;
  const btn = $('tn-pdf-btn');
  const staryyTekst = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Собираю PDF…';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((x) => x.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((x) => x.arrayBuffer()),
    ]);
    const region = naytiRegion($('tn-region').value);
    const regionImya = region ? region.nazv : 'Своя ставка';
    const stroki = [
      { t: 'Расчёт транспортного налога', x: 105, y: 20, size: 7.2, zhirno: true },
      { t: `${r.god} год, обновлено ${OBNOVLENO}`, x: 105, y: 28, size: 4.4, c: '#444' },
      { t: `Регион: ${regionImya}`, x: 15, y: 46, size: 4.8, sleva: true },
      { t: `Мощность: ${fmtDrob(r.lsDr, 2)} л. с. (≈ ${fmtDrob(r.kvtDr, 2)} кВт)`, x: 15, y: 55, size: 4.8, sleva: true },
      { t: `Ставка: ${fmtRub(r.stavkaKop, true)} за 1 л. с. (${r.stupen})`, x: 15, y: 64, size: 4.8, sleva: true },
      { t: `Владение: ${formaMes(r.mesyacy)} из 12`, x: 15, y: 73, size: 4.8, sleva: true },
      { t: `Повышающий коэффициент: ${r.koef}`, x: 15, y: 82, size: 4.8, sleva: true },
      { t: `Доля: ${r.dolyaDr.ch}/${r.dolyaDr.zn}`, x: 15, y: 91, size: 4.8, sleva: true },
      { t: `Итого к уплате: ${fmtRub(r.itogKop, true)}`, x: 15, y: 106, size: 6.4, sleva: true, zhirno: true, c: '#b30062' },
      { t: `Срок уплаты: до ${r.srok.slova}`, x: 15, y: 116, size: 4.8, sleva: true },
      { t: 'Ход расчёта:', x: 15, y: 132, size: 5.2, sleva: true, zhirno: true },
      ...r.shagi.map((s, i) => ({ t: `${i + 1}. ${s}`, x: 15, y: 142 + i * 9, size: 4.2, sleva: true })),
      { t: 'Точную сумму показывает уведомление налоговой.', x: 15, y: 266, size: 4.2, sleva: true, c: '#444' },
      { t: 'Льготы региона проверяйте на сайте nalog.gov.ru.', x: 15, y: 274, size: 4.2, sleva: true, c: '#444' },
    ];
    const bytes = await listyPdf([stroki], [reg, bold], 'Расчёт транспортного налога');
    savePdf(bytes, `transportnyy-nalog-${r.god}.pdf`, btn);
  } catch {
    btn.textContent = 'Не удалось собрать PDF';
    setTimeout(() => { btn.textContent = staryyTekst; btn.disabled = false; }, 2200);
    return;
  }
  btn.textContent = staryyTekst;
  btn.disabled = false;
}

const POLYA = [
  'tn-region', 'tn-vid', 'tn-moshch', 'tn-ed', 'tn-god', 'tn-rezhim',
  'tn-mes', 'tn-pok', 'tn-prod', 'tn-dolya', 'tn-dorogoy', 'tn-svoya',
  'tn-dva-god', 'tn-dva-pok', 'tn-dva-prod', 'tn-sravn-spisok', 'tn-uv-summa',
];

for (const id of POLYA) {
  const el = $(id);
  if (!el) continue;
  const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
  el.addEventListener(ev, () => {
    schitaem('transp');
    obnovitVse();
  });
}

const pdfBtn = $('tn-pdf-btn');
if (pdfBtn) pdfBtn.addEventListener('click', () => { schitaem('transp'); skachatPdf(); });

obnovitVse();
gotovo('transp');
