// Калькулятор дней: три вкладки (между датами, дата ± N, сколько осталось) и тренажёр «Проверь себя».
import {
  chisloSlovom,
  dataSlovom,
  doDaty,
  formatDatu,
  raznicaDat,
  sdvigDaty,
  sklon,
  voprosyDney,
} from './engine/dney.js';
import { trenazher } from './engine/trenazher.js';

let goal = () => {};
let started = false;

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

function nachali() {
  if (!started) {
    started = true;
    goal('play', { igra: 'dney' });
  }
}

function segodnyaIso() {
  const d = new Date();
  return formatDatu({ y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() });
}

function peremeshat(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pokazatMezhdu() {
  const out = $('dn-otvet-1');
  if (!out) return;
  const r = raznicaDat($('dn-ot').value, $('dn-do').value, $('dn-vklyuch').checked);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const godMes = [];
  if (r.gody) godMes.push(chisloSlovom(r.gody, ['год', 'года', 'лет']));
  if (r.mesyacy) godMes.push(chisloSlovom(r.mesyacy, ['месяц', 'месяца', 'месяцев']));
  if (r.dni || !godMes.length) godMes.push(chisloSlovom(r.dni, ['день', 'дня', 'дней']));

  const mesDni = [];
  if (r.mesyacyVsego) mesDni.push(chisloSlovom(r.mesyacyVsego, ['месяц', 'месяца', 'месяцев']));
  if (r.dniPosleMesyacev || !mesDni.length) mesDni.push(chisloSlovom(r.dniPosleMesyacev, ['день', 'дня', 'дней']));

  const nedText = `${fmtNum(r.nedeli)} ${sklon(r.nedeli, ['неделя', 'недели', 'недель'])} и ${r.ostatokDney} ${sklon(r.ostatokDney, ['день', 'дня', 'дней'])}`;

  out.innerHTML =
    `<p class="sk-itogo"><b>${fmtNum(r.vsegoDney)}</b> <span>${sklon(r.vsegoDney, ['день', 'дня', 'дней'])}</span></p>` +
    (r.obratno ? '<p class="hint">Первая дата позже второй – посчитана разница между ними.</p>' : '') +
    `<ul class="dn-spisok">` +
    `<li>Недели и дни: <b>${nedText}</b></li>` +
    `<li>Месяцы и дни: <b>${mesDni.join(' и ')}</b></li>` +
    `<li>Годы, месяцы и дни: <b>${godMes.join(', ')}</b></li>` +
    `<li>Часы: <b>${fmtNum(r.chasy)}</b></li>` +
    `</ul>` +
    `<div class="dn-budni">` +
    `<span>Будних (пн–пт): <b>${fmtNum(r.budni)}</b></span>` +
    `<span>Суббот и воскресений: <b>${fmtNum(r.vyhodnye)}</b></span>` +
    `</div>` +
    `<p class="hint">Праздники не учитываем – сверьте переносы и выходные по <a href="../proizvodstvennyy-kalendar-2027/">производственному календарю</a>.</p>`;
}

function pokazatSdvig() {
  const out = $('dn-otvet-2');
  if (!out) return;
  const znak = $('dn-znak').value === '-' ? -1 : 1;
  const r = sdvigDaty($('dn-baza').value, $('dn-n').value, $('dn-ed').value, znak);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML =
    `<p class="sk-itogo"><b>${esc(r.slovom)}</b> <span>${esc(r.denNedeli)}</span></p>` +
    `<ul class="dn-spisok">` +
    `<li>День года: <b>${r.denVGodu}-й</b></li>` +
    `<li>В формате ГГГГ-ММ-ДД: <b>${esc(r.iso)}</b></li>` +
    `</ul>` +
    (r.prizhat ? `<p class="hint">${esc(r.shagi[1])}</p>` : '');
}

function pokazatDoDaty() {
  const out = $('dn-otvet-3');
  if (!out) return;
  const cel = $('dn-cel').value;
  const svoyaBox = $('dn-svoya-wrap');
  if (svoyaBox) svoyaBox.hidden = cel !== 'svoya';
  const r = doDaty(cel, segodnyaIso(), $('dn-svoya').value);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const abs = Math.abs(r.ostalosDney);
  const ned = `${fmtNum(r.nedeli)} ${sklon(r.nedeli, ['неделя', 'недели', 'недель'])} и ${r.ostatokDney} ${sklon(r.ostatokDney, ['день', 'дня', 'дней'])}`;
  let zag;
  if (r.ostalosDney === 0) {
    zag = `<p class="sk-itogo"><b>Сегодня!</b> <span>${esc(r.nazvanie)}</span></p>`;
  } else if (r.proshel) {
    zag = `<p class="sk-itogo"><b>Прошло ${fmtNum(abs)}</b> <span>${sklon(abs, ['день', 'дня', 'дней'])}</span></p>`;
  } else {
    zag = `<p class="sk-itogo"><b>Осталось ${fmtNum(abs)}</b> <span>${sklon(abs, ['день', 'дня', 'дней'])}</span></p>`;
  }
  out.innerHTML =
    zag +
    `<ul class="dn-spisok">` +
    `<li>Дата: <b>${esc(dataSlovom(r.cel))}</b> (${esc(r.denNedeli)})</li>` +
    `<li>Недели и дни: <b>${ned}</b></li>` +
    `<li>Часы: <b>${fmtNum(r.chasy)}</b></li>` +
    `</ul>`;
}

function podklyuchitVkladki() {
  const knopki = [...document.querySelectorAll('#dney [data-dn-tab]')];
  const paneli = [...document.querySelectorAll('#dney [data-dn-panel]')];
  const vybrat = (n) => {
    knopki.forEach((b) => {
      const akt = b.dataset.dnTab === n;
      b.setAttribute('aria-selected', akt ? 'true' : 'false');
      b.classList.toggle('primary', akt);
    });
    paneli.forEach((p) => {
      p.hidden = p.dataset.dnPanel !== n;
    });
  };
  knopki.forEach((b) => {
    b.addEventListener('click', () => {
      vybrat(b.dataset.dnTab);
      nachali();
    });
  });
  vybrat('1');
}

function podklyuchitTrenazher() {
  const naborSel = $('tr-nabor');
  const skolkoSel = $('tr-skolko');
  if (!naborSel || !skolkoSel || !$('tr-schet')) return;

  const vseVoprosy = voprosyDney();
  const vzyat = () => {
    const tip = naborSel.value;
    const pool = tip === 'vse' ? vseVoprosy : vseVoprosy.filter((q) => q.tip === tip);
    const n = Math.min(Number(skolkoSel.value) || 10, pool.length);
    return peremeshat(pool).slice(0, n);
  };

  const tr = trenazher({
    vzyat,
    shag: ({ q, k }) => {
      if (k) return null;
      return {
        pole: `<p class="dn-tr-vopros">${esc(q.q)}</p>`,
        vopros: 'Выберите верный ответ:',
        v: peremeshat(q.var).map((t) => ({
          t: esc(t),
          verno: t === q.otv,
          h: q.h,
        })),
      };
    },
    karta: (q) => `<p><b>Ответ: ${esc(q.otv)}</b></p><p>${esc(q.h)}</p>`,
    imya: (q) => `${esc(q.q)} – <b>${esc(q.otv)}</b>`,
    nachali,
  });

  naborSel.addEventListener('change', () => {
    nachali();
    tr();
  });
  skolkoSel.addEventListener('change', () => {
    nachali();
    tr();
  });
}

function init(root) {
  podklyuchitVkladki();

  for (const id of ['dn-ot', 'dn-do', 'dn-vklyuch']) {
    const el = $(id);
    if (el) el.addEventListener('input', () => { pokazatMezhdu(); nachali(); });
    if (el) el.addEventListener('change', () => { pokazatMezhdu(); nachali(); });
  }
  for (const id of ['dn-baza', 'dn-znak', 'dn-n', 'dn-ed']) {
    const el = $(id);
    if (el) el.addEventListener('input', () => { pokazatSdvig(); nachali(); });
    if (el) el.addEventListener('change', () => { pokazatSdvig(); nachali(); });
  }
  for (const id of ['dn-cel', 'dn-svoya']) {
    const el = $(id);
    if (el) el.addEventListener('input', () => { pokazatDoDaty(); nachali(); });
    if (el) el.addEventListener('change', () => { pokazatDoDaty(); nachali(); });
  }

  pokazatMezhdu();
  pokazatSdvig();
  pokazatDoDaty();
  podklyuchitTrenazher();
  root.dataset.gotovo = '1';
}

if (typeof document !== 'undefined') {
  const root = $('dney');
  if (root) {
    import('./stats.js')
      .then((m) => { goal = m.goal; })
      .catch(() => {})
      .finally(() => init(root));
  }
}
