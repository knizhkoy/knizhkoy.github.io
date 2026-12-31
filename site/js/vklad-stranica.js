// Страница «Калькулятор вкладов»: расчёт дохода, цель «Накопить к дате», сравнение простых и сложных процентов, налог с процентов.
import {
  calcNakopit,
  calcNalog,
  calcSravnenie,
  calcVklad,
  formatPct,
  formatRub,
  formatRubExact,
  pravilo72,
} from './engine/vklad.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const igra = 'vklad';
let trogali = false;
const otmetit = () => { if (!trogali) { trogali = true; schitaem(igra); } };

function obnovitEd() {
  const ed = $('vk-ed').value;
  const daty = ed === 'daty';
  $('vk-srok-wrap').hidden = daty;
  $('vk-end-wrap').hidden = !daty;
}

function rVklad() {
  obnovitEd();
  const o = $('vk-otvet');
  const r = calcVklad({
    summa: $('vk-summa').value,
    srok: $('vk-srok').value,
    ed: $('vk-ed').value,
    dataStart: $('vk-data-start').value,
    dataEnd: $('vk-data-end').value,
    stavka: $('vk-stavka').value,
    nachislenie: $('vk-nach').value,
    kap: $('vk-kap').value === 'da',
    popolnenie: $('vk-pop').value,
  });
  if (r.error) {
    o.innerHTML = `<p>${esc(r.error)}</p>`;
    return;
  }

  const p72 = pravilo72($('vk-stavka').value);
  const sKapText = r.kap
    ? 'Проценты прибавляются к сумме вклада.'
    : `Выплачено отдельно: ${formatRubExact(r.vyplaceno)}.`;
  const popText = r.vneseno > r.summa
    ? `<li>Внесено всего (с пополнениями): <b>${formatRub(r.vneseno)}</b></li>`
    : '';
  const p72Text = p72 ? `<li>По правилу 72 сумма удвоится примерно за <b>${p72.toFixed(1).replace('.', ',')}</b>&nbsp;года.</li>` : '';

  const rowsHtml = r.table.map((row) => (
    `<tr><td>${row.mes}</td><td>${formatRub(row.nachisleno)}</td><td>${formatRub(row.ostatok)}</td></tr>`
  )).join('');

  const tbl = `<table class="sheets vkl-tabl"><thead><tr><th>Мес.</th><th>Доход</th><th>Остаток</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
  const tblWrap = r.table.length > 6
    ? `<details><summary>Таблица по месяцам (${r.table.length})</summary><div class="sk-shirokaya">${tbl}</div></details>`
    : `<div class="sk-shirokaya">${tbl}</div>`;

  o.innerHTML = `
    <p class="sk-itogo"><span>К концу срока:</span> <b id="vk-itog">${formatRubExact(r.vKonce)}</b></p>
    <ul class="sk-shagi">
      <li>Начислено процентов: <b>${formatRubExact(r.nachisleno)}</b></li>
      <li>Эффективная ставка: <b>${formatPct(r.effStavka)}</b> годовых</li>
      <li>Срок: ${r.dney}&nbsp;дн. (${r.dataStart}&nbsp;–&nbsp;${r.dataEnd})</li>
      ${popText}
      <li>${sKapText}</li>
      ${p72Text}
    </ul>
    <p class="hint">Расчёт примерный. Точные условия начисления и даты – в договоре.</p>
    ${tblWrap}`;
}

function rNakopit() {
  const o = $('vk-n-otvet');
  const r = calcNakopit({
    cel: $('vk-cel').value,
    srok: $('vk-nsrok').value,
    ed: $('vk-ned').value,
    stavka: $('vk-nstavka').value,
    kap: $('vk-nkap').value === 'da',
  });
  if (r.error) {
    o.innerHTML = `<p>${esc(r.error)}</p>`;
    return;
  }
  o.innerHTML = `
    <p class="sk-itogo"><span>В месяц:</span> <b id="vk-n-itog">${formatRub(r.vMesyac)}</b></p>
    <ul class="sk-shagi">
      <li>Всего внесёте за ${r.months}&nbsp;мес.: <b>${formatRub(r.vneseno)}</b></li>
      <li>Начислят процентов: <b>${formatRub(r.nachisleno)}</b></li>
      <li>Итого к цели: <b>${formatRub(r.vKonce)}</b></li>
    </ul>`;
}

function svgSravnenie(rows) {
  const W = 520;
  const H = 220;
  const padL = 56;
  const padR = 14;
  const padT = 22;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const maxVal = Math.max(...rows.map((x) => Number(x.slozhnyy) / 100), 1);
  const groupW = innerW / rows.length;
  const barW = Math.min(24, Math.max(5, groupW * 0.36));
  const gap = Math.max(2, barW * 0.2);

  const fmtAxis = (v) => {
    if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace('.', ',')} млн`;
    if (v >= 1e3) return `${Math.round(v / 1e3)} тыс.`;
    return String(Math.round(v));
  };

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const val = (maxVal * i) / 4;
    const y = padT + innerH - (innerH * i) / 4;
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e0e0e0" stroke-width="1"/>`;
    grid += `<text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#444">${fmtAxis(val)}</text>`;
  }

  let bars = '';
  const stepLabel = rows.length > 12 ? Math.ceil(rows.length / 10) : 1;
  rows.forEach((row, idx) => {
    const cx = padL + groupW * idx + groupW / 2;
    const hP = (Number(row.prostoy) / 100 / maxVal) * innerH;
    const hS = (Number(row.slozhnyy) / 100 / maxVal) * innerH;
    const yP = padT + innerH - hP;
    const yS = padT + innerH - hS;
    bars += `<rect x="${(cx - barW - gap / 2).toFixed(1)}" y="${yP.toFixed(1)}" width="${barW.toFixed(1)}" height="${hP.toFixed(1)}" fill="#9db7d6" rx="2"/>`;
    bars += `<rect x="${(cx + gap / 2).toFixed(1)}" y="${yS.toFixed(1)}" width="${barW.toFixed(1)}" height="${hS.toFixed(1)}" fill="#b30062" rx="2"/>`;
    if (idx % stepLabel === 0 || idx === rows.length - 1) {
      bars += `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11" fill="#222">${row.god}</text>`;
    }
  });

  const legend = `<rect x="${padL}" y="4" width="12" height="10" fill="#9db7d6" rx="2"/><text x="${padL + 16}" y="13" font-size="11" fill="#222">Простые</text>`
    + `<rect x="${padL + 84}" y="4" width="12" height="10" fill="#b30062" rx="2"/><text x="${padL + 100}" y="13" font-size="11" fill="#222">Сложные</text>`;

  return `<svg class="vk-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Сравнение простых и сложных процентов по годам">${grid}${bars}${legend}<text x="${W - padR}" y="${H - 2}" text-anchor="end" font-size="10" fill="#595959">Год</text></svg>`;
}

function rSravnenie() {
  const o = $('vk-s-otvet');
  const r = calcSravnenie({
    summa: $('vk-ssumma').value,
    gody: $('vk-sgody').value,
    stavka: $('vk-sstavka').value,
  });
  if (r.error) {
    o.innerHTML = `<p>${esc(r.error)}</p>`;
    return;
  }
  const last = r.rows[r.rows.length - 1];
  const trs = r.rows.map((x) => (
    `<tr><td>${x.god}</td><td>${formatRub(x.prostoy)}</td><td>${formatRub(x.slozhnyy)}</td></tr>`
  )).join('');
  o.innerHTML = `
    <p class="sk-itogo"><span>Выгода сложных за ${last.god}&nbsp;г.:</span> <b id="vk-s-itog">${formatRub(last.raznica)}</b></p>
    ${svgSravnenie(r.rows)}
    <div class="sk-shirokaya"><table class="sheets vkl-tabl"><thead><tr><th>Год</th><th>Простые</th><th>Сложные</th></tr></thead><tbody>${trs}</tbody></table></div>`;
}

function rNalog() {
  const o = $('vk-t-otvet');
  const r = calcNalog({
    dohod: $('vk-ndohod').value,
    klyuch: $('vk-nklyuch').value,
  });
  if (r.error) {
    o.innerHTML = `<p>${esc(r.error)}</p>`;
    return;
  }
  const d15Line = r.d15 > 0n
    ? `<li>С превышения 2,4 млн ₽ (15&nbsp;%): <b>${formatRubExact(r.nalog15)}</b></li>`
    : '';
  o.innerHTML = `
    <p class="sk-itogo"><span>Налог к уплате:</span> <b id="vk-t-itog">${formatRubExact(r.nalog)}</b></p>
    <ul class="sk-shagi">
      <li>Необлагаемая сумма: <b>${formatRub(r.neobl)}</b></li>
      <li>Облагаемый доход: <b>${formatRub(r.baza)}</b></li>
      ${r.d13 > 0n ? `<li>По ставке 13&nbsp;%: <b>${formatRubExact(r.nalog13)}</b></li>` : ''}
      ${d15Line}
      <li>Останется после налога: <b>${formatRubExact(r.chistyy)}</b></li>
    </ul>`;
}

const bind = (ids, fn) => ids.forEach((id) => {
  const el = $(id);
  if (!el) return;
  el.addEventListener('input', () => { otmetit(); fn(); });
  el.addEventListener('change', () => { otmetit(); fn(); });
});

bind(['vk-summa', 'vk-srok', 'vk-ed', 'vk-data-start', 'vk-data-end', 'vk-stavka', 'vk-nach', 'vk-kap', 'vk-pop'], rVklad);
bind(['vk-cel', 'vk-nsrok', 'vk-ned', 'vk-nstavka', 'vk-nkap'], rNakopit);
bind(['vk-ssumma', 'vk-sgody', 'vk-sstavka'], rSravnenie);
bind(['vk-ndohod', 'vk-nklyuch'], rNalog);

rVklad();
rNakopit();
rSravnenie();
rNalog();
gotovo(igra);
