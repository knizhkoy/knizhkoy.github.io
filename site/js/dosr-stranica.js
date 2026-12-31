// Страница «Калькулятор досрочного погашения кредита: срок или платёж».
// Все расчёты выполняются локально в браузере, без отправки данных, localStorage и cookies.

import { esc } from './engine/schet.js';
import { gotovo, schitaem, zadachka } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';
import {
  addMonths,
  dayNum,
  fmtDate,
  fmtKop,
  fmtRub,
  parseDate,
  plural,
  pogasitIliVklad,
  skolkoDoplachivat,
  sravnitSDosrochnymi,
  sravnitSrokIliPlat,
  toKop,
  toRate,
} from './engine/dosr.js';
import { PRIMERY_DOSR, ZADACHI_PROVERKI } from './engine/dosr-slova.js';

const KONTEYNER = 'dosr';
const $ = (id) => document.getElementById(id);
let posledniyRaschet = null;
let razovyeCount = 1;
let quizIdx = 0;

function baseParams() {
  const ost = toKop($('dp5-ost').value);
  const st = toRate($('dp5-stavka').value);
  const dt = parseDate($('dp5-data').value);
  const vid = $('dp5-vid').value === 'diff' ? 'diff' : 'ann';
  const mode = $('dp5-srok-mode').value;
  let srokMes = 0;
  let platKop = 0n;

  if (ost === null || ost <= 0n) return { oshibka: 'Укажите остаток долга больше нуля (например, 2 000 000).' };
  if (st === null || st < 0n) return { oshibka: 'Укажите годовую ставку в процентах (например, 18 или 18,5).' };
  if (dt === null) return { oshibka: 'Укажите дату следующего платежа в формате ДД.ММ.ГГГГ.' };

  if (mode === 'plat' && vid === 'ann') {
    const p = toKop($('dp5-plat').value);
    if (p === null || p <= 0n) return { oshibka: 'Укажите текущий ежемесячный платёж больше нуля.' };
    platKop = p;
  } else {
    const n = Number(String($('dp5-srok').value).replace(/[^\d]/g, ''));
    if (!n || n < 1 || n > 600) return { oshibka: 'Укажите оставшийся срок от 1 до 600 месяцев.' };
    srokMes = Math.trunc(n);
  }

  return { ostatok: ost, rate: st, firstDate: dt, srokMes, platKop, vid };
}

function readExtraPayments(firstDate) {
  const razovye = [];
  const rows = $('dp5-raz-list')?.querySelectorAll('.dp5-raz-row') ?? [];
  for (const row of rows) {
    const sVal = row.querySelector('.dp5-raz-sum')?.value ?? '';
    const dVal = row.querySelector('.dp5-raz-dt')?.value ?? '';
    const rVal = row.querySelector('.dp5-raz-rezh')?.value === 'plat' ? 'plat' : 'srok';
    const sum = toKop(sVal);
    if (sum && sum > 0n) {
      const dt = parseDate(dVal) ?? firstDate;
      razovye.push({ date: dt, summa: sum, rezh: rVal });
    }
  }
  const ezSum = toKop($('dp5-ezhem').value);
  const ezhem = ezSum && ezSum > 0n
    ? { summa: ezSum, rezh: $('dp5-ezhem-rezh').value === 'plat' ? 'plat' : 'srok', startDate: firstDate }
    : null;
  const gSum = toKop($('dp5-god').value);
  const godovye = gSum && gSum > 0n
    ? { summa: gSum, rezh: $('dp5-god-rezh').value === 'plat' ? 'plat' : 'srok', startDate: firstDate }
    : null;
  return { razovye, ezhem, godovye };
}

function renderBarsSvg(bezProc, sProc) {
  const maxV = bezProc > sProc ? bezProc : sProc;
  if (maxV <= 0n) return '';
  const h1 = Math.max(8, Math.round((Number(bezProc) / Number(maxV)) * 100));
  const h2 = Math.max(4, Math.round((Number(sProc) / Number(maxV)) * 100));
  return `<svg class="dp5-bars" viewBox="0 0 320 156" role="img" aria-label="Сравнение переплаты по процентам">
    <line x1="16" y1="126" x2="304" y2="126" stroke="#121212" stroke-width="1.5"/>
    <rect x="44" y="${126 - h1}" width="84" height="${h1}" rx="3" fill="#cfe3ff" stroke="#121212" stroke-width="1.5"/>
    <text x="86" y="${118 - h1}" text-anchor="middle" font-size="11" font-weight="700" fill="#121212">${esc(fmtKop(bezProc, false))} р.</text>
    <text x="86" y="144" text-anchor="middle" font-size="11" fill="#333">Без досрочных</text>
    <rect x="192" y="${126 - h2}" width="84" height="${h2}" rx="3" fill="#ffe27a" stroke="#121212" stroke-width="1.5"/>
    <text x="234" y="${118 - h2}" text-anchor="middle" font-size="11" font-weight="700" fill="#b30062">${esc(fmtKop(sProc, false))} р.</text>
    <text x="234" y="144" text-anchor="middle" font-size="11" fill="#333">С досрочными</text>
  </svg>`;
}

function renderHelper1() {
  const out = $('dp5-otvet');
  const bp = baseParams();
  if (bp.oshibka) {
    posledniyRaschet = null;
    out.innerHTML = `<p class="dp5-err">${esc(bp.oshibka)}</p>`;
    return;
  }
  const ex = readExtraPayments(bp.firstDate);
  const res = sravnitSDosrochnymi({ ...bp, ...ex });
  if (res.oshibka) {
    posledniyRaschet = null;
    out.innerHTML = `<p class="dp5-err">${esc(res.oshibka)}</p>`;
    return;
  }
  posledniyRaschet = { bp, res };

  const mesSlovo = plural(res.mesRanee, 'месяц', 'месяца', 'месяцев');
  const tableRows = res.s.rows.map((r) => `<tr>
    <td>${r.nomer}<br><span class="dp5-muted">${esc(r.dateStr)}</span></td>
    <td>${esc(fmtKop(r.platezh))}${r.dosr > 0n ? `<br><span class="dp5-dosr-mark">+${esc(fmtKop(r.dosr, false))}</span>` : ''}</td>
    <td>${esc(fmtKop(r.proc))}<br><span class="dp5-muted">ост. ${esc(fmtKop(r.ostatok, false))}</span></td>
  </tr>`).join('');

  out.innerHTML = `
    <div class="sk-itogo"><span>Экономия на процентах:</span> <b>≈ ${esc(fmtRub(res.ekonomiya))}</b></div>
    <div class="dp5-kpi">
      <div class="dp5-card"><span>Раньше на</span><b>${res.mesRanee} ${mesSlovo}</b><small>до ${esc(res.s.endDateStr)}</small></div>
      <div class="dp5-card"><span>Без досрочных</span><b>≈ ${esc(fmtRub(res.bez.totalProc, false))}</b><small>${res.bez.mesyacev} ${plural(res.bez.mesyacev, 'мес.', 'мес.', 'мес.')}</small></div>
      <div class="dp5-card"><span>С досрочными</span><b>≈ ${esc(fmtRub(res.s.totalProc, false))}</b><small>${res.s.mesyacev} ${plural(res.s.mesyacev, 'мес.', 'мес.', 'мес.')}</small></div>
    </div>
    ${renderBarsSvg(res.bez.totalProc, res.s.totalProc)}
    <p class="dp5-note">Обязательный платёж был ≈ ${esc(fmtRub(res.bez.origPmt))}, последний расчётный платёж ≈ ${esc(fmtRub(res.s.lastPmt))} Расчёт примерный, точный график даёт банк.</p>
    <p class="dp5-actions"><button type="button" class="btn primary" id="dp5-pdf-btn">Скачать график PDF</button></p>
    <details class="dp5-details">
      <summary>График по месяцам (${res.s.rows.length} строк)</summary>
      <div class="dp5-tbl-wrap">
        <table class="sheets dp5-tbl">
          <thead><tr><th>№ и дата</th><th>Платёж, руб.</th><th>Проценты и остаток</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </details>
  `;

  $('dp5-pdf-btn')?.addEventListener('click', downloadPdf);
}

function renderHelper2() {
  const out = $('dp5-otvet-2');
  const bp = baseParams();
  if (bp.oshibka) {
    out.innerHTML = `<p class="dp5-err">${esc(bp.oshibka)}</p>`;
    return;
  }
  const sum = toKop($('dp5-cmp-sum').value);
  if (sum === null || sum <= 0n) {
    out.innerHTML = '<p class="dp5-err">Укажите разовую сумму больше нуля.</p>';
    return;
  }
  const res = sravnitSrokIliPlat(bp, sum);
  if (res.oshibka) {
    out.innerHTML = `<p class="dp5-err">${esc(res.oshibka)}</p>`;
    return;
  }
  out.innerHTML = `
    <div class="dp5-tbl-wrap">
      <table class="sheets dp5-tbl">
        <thead><tr><th>Путь</th><th>Экономия</th><th>Срок</th></tr></thead>
        <tbody>
          <tr><td>Меньше срок</td><td>≈ ${esc(fmtRub(res.ekSrok, false))}</td><td>${res.srok.mesyacev} мес.<br><span class="dp5-muted">до ${esc(res.srok.endDateStr)}</span></td></tr>
          <tr><td>Меньше платёж<br><span class="dp5-muted">до ${esc(fmtKop(res.plat.lastPmt, false))} р.</span></td><td>≈ ${esc(fmtRub(res.ekPlat, false))}</td><td>${res.plat.mesyacev} мес.<br><span class="dp5-muted">до ${esc(res.plat.endDateStr)}</span></td></tr>
          <tr><td>Платёж меньше,<br>разницу досрочно</td><td>≈ ${esc(fmtRub(res.ekTret, false))}</td><td>${res.tret.mesyacev} мес.<br><span class="dp5-muted">до ${esc(res.tret.endDateStr)}</span></td></tr>
        </tbody>
      </table>
    </div>
    <p class="dp5-note">Если снизить обязательный платёж, но каждый месяц довносить разницу с прежним, экономия на процентах совпадает с уменьшением срока, а в трудный месяц остаётся подушка.</p>
  `;
}

function renderHelper3() {
  const out = $('dp5-otvet-3');
  const bp = baseParams();
  if (bp.oshibka) {
    out.innerHTML = `<p class="dp5-err">${esc(bp.oshibka)}</p>`;
    return;
  }
  const target = parseDate($('dp5-target-date').value);
  const res = skolkoDoplachivat(bp, target);
  if (res.oshibka) {
    out.innerHTML = `<p class="dp5-err">${esc(res.oshibka)}</p>`;
    return;
  }
  if (res.uzheUspet) {
    out.innerHTML = `<div class="sk-itogo"><span>Доплата не нужна:</span> <b>= 0\u00a0руб.</b></div><p class="dp5-note">Кредит закроется к ${esc(res.bez.endDateStr)} и без досрочных платежей.</p>`;
    return;
  }
  out.innerHTML = `
    <div class="sk-itogo"><span>Доплачивать каждый месяц:</span> <b>≈ ${esc(fmtRub(res.doplata, false))}</b></div>
    <p class="dp5-note">Вместе с обычным платежом это ≈ ${esc(fmtRub(res.bez.origPmt + res.doplata, false))} в месяц. Закрытие к ${esc(res.nov.endDateStr)}, экономия на процентах ≈ ${esc(fmtRub(res.ekonomiya, false))}</p>
  `;
}

function renderHelper4() {
  const out = $('dp5-otvet-4');
  const sum = toKop($('dp5-vk-sum').value);
  const kr = toRate($('dp5-vk-kr').value);
  const vk = toRate($('dp5-vk-st').value);
  const nal = toRate($('dp5-vk-nalog').value);
  if (!sum || sum <= 0n || !kr || !vk || !nal) {
    out.innerHTML = '<p class="dp5-err">Проверьте сумму, ставки и налог (например: 200 000, 18, 20, 13).</p>';
    return;
  }
  const res = pogasitIliVklad(sum, kr, vk, nal);
  const verdict = res.chtoVygodnee === 'vklad'
    ? 'Вклад даёт больше за год'
    : res.chtoVygodnee === 'kredit'
      ? 'Досрочное погашение даёт больше за год'
      : 'По числам выходит одинаково';
  const chist = res.chistVkladPct.toFixed(2).replace('.', ',');
  out.innerHTML = `
    <div class="sk-itogo"><span>${esc(verdict)}:</span> <b>разница ≈ ${esc(fmtRub(res.razn < 0n ? -res.razn : res.razn, false))}</b></div>
    <p class="dp5-note">За год эта сумма сэкономит в кредите ≈ ${esc(fmtRub(res.ekonomKreditYear, false))}, а на вкладе принесёт ${esc(fmtRub(res.dohodVkladGross, false))} до налога и ≈ ${esc(fmtRub(res.dohodVkladNet, false))} после налога (чистая ставка ${chist}\u00a0% годовых).</p>
  `;
}

function renderAll() {
  renderHelper1();
  renderHelper2();
  renderHelper3();
  renderHelper4();
}

function syncModeFields() {
  const vid = $('dp5-vid').value;
  const modeWrap = $('dp5-mode-wrap');
  const srokWrap = $('dp5-srok-wrap');
  const platWrap = $('dp5-plat-wrap');
  if (vid === 'diff') {
    $('dp5-srok-mode').value = 'srok';
    modeWrap.hidden = true;
    srokWrap.hidden = false;
    platWrap.hidden = true;
  } else {
    modeWrap.hidden = false;
    const isPlat = $('dp5-srok-mode').value === 'plat';
    srokWrap.hidden = isPlat;
    platWrap.hidden = !isPlat;
  }
}

function addRazRow(data = '', summa = '', rezh = 'srok') {
  const list = $('dp5-raz-list');
  if (list.children.length >= 24) return;
  razovyeCount += 1;
  const row = document.createElement('div');
  row.className = 'dp5-raz-row';
  row.innerHTML = `
    <input type="text" class="dp5-raz-dt" value="${esc(data)}" placeholder="ДД.ММ.ГГГГ" aria-label="Дата досрочного платежа ${razovyeCount}">
    <input type="text" class="dp5-raz-sum" value="${esc(summa)}" placeholder="Сумма, руб." aria-label="Сумма досрочного платежа ${razovyeCount}">
    <select class="dp5-raz-rezh" aria-label="Цель досрочного платежа ${razovyeCount}">
      <option value="srok"${rezh === 'srok' ? ' selected' : ''}>Меньше срок</option>
      <option value="plat"${rezh === 'plat' ? ' selected' : ''}>Меньше платёж</option>
    </select>
    <button type="button" class="btn dp5-raz-del" aria-label="Убрать платёж">×</button>
  `;
  list.appendChild(row);
}

async function downloadPdf() {
  if (!posledniyRaschet) return;
  const btn = $('dp5-pdf-btn');
  if (btn) btn.disabled = true;
  try {
    const { bp, res } = posledniyRaschet;
    const { listyPdf } = await import('./engine/list-pdf.js');
    const fonts = await Promise.all(['PTSans-Regular.ttf', 'PTSans-Bold.ttf'].map(async (n) => {
      const r = await fetch(new URL('../fonts/' + n, import.meta.url));
      if (!r.ok) throw new Error('Шрифт недоступен');
      return new Uint8Array(await r.arrayBuffer());
    }));
    const X = [14, 28, 62, 104, 150];
    const st = (t, x, y, size = 4.2, zhirno = false) => ({ t, x, y, size, sleva: true, zhirno });
    const shapka = (y) => ['№', 'Дата', 'Платёж, руб.', 'Проценты, руб.', 'Остаток, руб.'].map((t, i) => st(t, X[i], y, 4.2, true));
    let list = [
      { t: 'График досрочного погашения', x: 105, y: 18, size: 7.2, zhirno: true },
      st('Остаток долга: ' + fmtRub(bp.ostatok), 14, 32, 4.6),
      st('Экономия на процентах: ≈ ' + fmtRub(res.ekonomiya), 14, 40, 4.6, true),
      st('Без досрочных платежей кредит закроется ' + res.bez.endDateStr + ', с досрочными – ' + res.s.endDateStr + '.', 14, 48, 4.6),
      st('Расчёт примерный, точный график даёт банк.', 14, 56, 4.2),
      ...shapka(68),
    ];
    const pages = [];
    let y = 75;
    for (const r of res.s.rows) {
      if (y > 278) { pages.push(list); list = shapka(20); y = 27; }
      [String(r.nomer), r.dateStr, fmtKop(r.platezh), fmtKop(r.proc), fmtKop(r.ostatok)].forEach((t, i) => list.push(st(t, X[i], y)));
      y += 6.2;
    }
    pages.push(list);
    const bytes = await listyPdf(pages, fonts, 'График досрочного погашения');
    await savePdf(bytes, 'dosrochnoe-pogashenie.pdf', btn);
  } catch (err) {
    console.error(err);
    window.print();
  } finally {
    if (btn) btn.disabled = false;
  }
}

function init() {
  const root = $(KONTEYNER);
  if (!root) return;

  // Заполняем стартовые даты
  const startDt = dayNum(2027, 1, 15);
  if (!$('dp5-data').value) $('dp5-data').value = fmtDate(startDt);
  if (!$('dp5-target-date').value) $('dp5-target-date').value = fmtDate(addMonths(startDt, 60));

  // Стартовый разовый платёж (пустой для чистоты)
  addRazRow(fmtDate(addMonths(startDt, 3)), '', 'srok');

  // Примеры
  const prWrap = $('dp5-primery');
  if (prWrap) {
    prWrap.innerHTML = PRIMERY_DOSR.map((p, i) => `<button type="button" class="btn" data-pr="${i}">${esc(p.nazv)}</button>`).join('');
    prWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pr]');
      if (!btn) return;
      const p = PRIMERY_DOSR[Number(btn.dataset.pr)];
      $('dp5-ost').value = p.ostatok;
      $('dp5-stavka').value = p.stavka;
      $('dp5-srok').value = p.srok;
      $('dp5-vid').value = p.vid;
      $('dp5-srok-mode').value = 'srok';
      $('dp5-ezhem').value = p.ezhem;
      $('dp5-ezhem-rezh').value = p.ezhemRezh;
      $('dp5-god').value = p.god;
      $('dp5-god-rezh').value = p.godRezh;
      $('dp5-raz-list').innerHTML = '';
      if (p.raz.length) {
        p.raz.forEach((r) => addRazRow(r.data || fmtDate(addMonths(parseDate($('dp5-data').value) ?? startDt, 2)), r.summa, r.rezh));
      } else {
        addRazRow(fmtDate(addMonths(parseDate($('dp5-data').value) ?? startDt, 2)), '', 'srok');
      }
      syncModeFields();
      schitaem(KONTEYNER);
      renderAll();
    });
  }

  $('dp5-add-raz')?.addEventListener('click', () => {
    const dt = parseDate($('dp5-data').value) ?? startDt;
    addRazRow(fmtDate(addMonths(dt, 1)), '', 'srok');
  });

  root.addEventListener('click', (e) => {
    const del = e.target.closest('.dp5-raz-del');
    if (del) {
      del.closest('.dp5-raz-row')?.remove();
      schitaem(KONTEYNER);
      renderAll();
    }
  });

  root.addEventListener('input', () => {
    syncModeFields();
    schitaem(KONTEYNER);
    renderAll();
  });
  root.addEventListener('change', () => {
    syncModeFields();
    schitaem(KONTEYNER);
    renderAll();
  });

  // «Проверь себя»
  const quizEl = $('dp5-quiz');
  if (quizEl) {
    zadachka(quizEl, KONTEYNER, () => {
      const z = ZADACHI_PROVERKI[quizIdx % ZADACHI_PROVERKI.length];
      quizIdx += 1;
      return {
        vopros: `<p>${esc(z.vopros)}</p>`,
        otvet: String(z.otvet).replace('.', ','),
        razbor: `<p>${esc(z.razbor)}</p>`,
        verno: (v) => {
          const num = Number(String(v).replace(/[\s\u00a0]/g, '').replace(',', '.'));
          if (!Number.isFinite(num)) return false;
          return Math.abs(num - z.otvet) <= z.dopusk + 1e-6;
        },
      };
    }, 'число');
  }

  syncModeFields();
  renderAll();
  gotovo(KONTEYNER);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
