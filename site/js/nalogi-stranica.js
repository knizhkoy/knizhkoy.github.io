// Страница «Калькулятор налогов 2026–2027 онлайн»: 3 помощника и проверка знаний.
import {
  SROKI,
  VOPROSY,
  esc,
  fmtNum,
  fmtRub,
  kogdaPlatit,
  raschetArenda,
  raschetImushchestvo,
  raschetNdfl,
  raschetNpd,
  raschetProdazha,
  raschetUsn,
  raschetVyigrysh,
  raschetZemlya,
  sravnitRezhimy,
} from './engine/nalogi.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const val = (id) => ($(id) ? $(id).value : '');
const chk = (id) => Boolean($(id)?.checked);
const NOTE = '<p class="na-prim">Это расчёт для проверки, точную сумму смотрите в личном кабинете налоговой.</p>';

function showResult(el, title, sum, shagi, extra = '') {
  const r = fmtRub(sum);
  const steps = shagi.map((s) => `<li>${esc(s)}</li>`).join('');
  el.innerHTML = `<p class="na-summa">${esc(title)} ${r.znak} ${esc(r.tekst)}</p>${extra}<ol class="na-shagi">${steps}</ol>${NOTE}`;
}

function showError(el, msg) {
  el.innerHTML = `<p>${esc(msg)}</p>`;
}

function switchMode() {
  const vid = val('na-vid') || 'ndfl';
  for (const b of document.querySelectorAll('#nalogi [data-na-blok]')) {
    b.hidden = b.dataset.naBlok !== vid;
  }
  calcMain();
}

function calcMain() {
  const vid = val('na-vid') || 'ndfl';
  const god = Number(val('na-god')) === 2027 ? 2027 : 2026;
  const out = $('na-otvet');
  if (!out) return;

  if (vid === 'ndfl') {
    const r = raschetNdfl({ dohod: val('na-ndfl-dohod'), god });
    if (r.err) return showError(out, r.err);
    const eff = r.effStavka ? `Средняя ставка ≈ ${fmtNum(r.effStavka, 2)}\u00a0%` : 'Ставка 0\u00a0%';
    return showResult(out, 'НДФЛ', r.nalog, r.shagi, `<p>${esc(eff)}. На руки: ${esc(fmtRub(r.naRuki).tekst)}</p>`);
  }

  if (vid === 'npd') {
    const r = raschetNpd({
      dohodFl: val('na-npd-fl') || '0',
      dohodUl: val('na-npd-ul') || '0',
      bonusOstatok: val('na-npd-bonus') || '0',
      god,
    });
    if (r.err) return showError(out, r.err);
    const warn = r.prevyshaet ? '<p><b>Внимание:</b> сумма выше лимита 2\u00a0400\u00a0000\u00a0руб. в год.</p>' : '';
    return showResult(out, 'Налог НПД', r.nalog, r.shagi, `${warn}<p>Останется после налога: ${esc(fmtRub(r.naRuki).tekst)}</p>`);
  }

  if (vid === 'prodazha') {
    const r = raschetProdazha({
      tip: val('na-pr-tip') || 'kvartira',
      cenaProdazhi: val('na-pr-cena'),
      kadastr: val('na-pr-kadastr') || '0',
      sposob: val('na-pr-sposob') || 'vychet',
      rashody: val('na-pr-rashody') || '0',
      dolya: val('na-pr-dolya') || '1',
      dataPokupki: val('na-pr-dpok'),
      dataProdazhi: val('na-pr-dpro'),
      edinstvennoe: chk('na-pr-edin'),
      god,
    });
    if (r.err) return showError(out, r.err);
    return showResult(out, 'НДФЛ с продажи', r.nalog, r.shagi);
  }

  if (vid === 'arenda') {
    const r = raschetArenda({
      vMesyac: val('na-ar-summa'),
      mesyacev: val('na-ar-mes'),
      sdachaTip: val('na-ar-tip') || 'fl',
      god,
    });
    if (r.err) return showError(out, r.err);
    const html = `<table class="na-tablica"><thead><tr><th>Режим</th><th>Налог за год</th></tr></thead><tbody><tr><td>НДФЛ (13–22\u00a0%)</td><td>${esc(fmtRub(r.ndfl).tekst)}</td></tr><tr><td>НПД (${val('na-ar-tip') === 'ul' ? '6\u00a0%' : '4\u00a0%'})</td><td>${esc(fmtRub(r.npd).tekst)}</td></tr></tbody></table>`;
    return showResult(out, 'Доход за период', r.vsego, r.shagi, html);
  }

  if (vid === 'imushchestvo') {
    const r = raschetImushchestvo({
      tip: val('na-im-tip') || 'kvartira',
      kadastr: val('na-im-kadastr'),
      ploshchad: val('na-im-pl'),
      dolya: val('na-im-dolya') || '1',
      stavka: val('na-im-stavka') || '0,1',
      proshlyyNalog: val('na-im-prosh') || '0',
      god,
    });
    if (r.err) return showError(out, r.err);
    return showResult(out, 'Налог на имущество', r.nalog, r.shagi);
  }

  if (vid === 'zemlya') {
    const r = raschetZemlya({
      kadastr: val('na-zm-kadastr'),
      ploshchadSotki: val('na-zm-pl'),
      dolya: val('na-zm-dolya') || '1',
      stavka: val('na-zm-stavka') || '0,3',
      lgota6: chk('na-zm-lgota'),
      god,
    });
    if (r.err) return showError(out, r.err);
    return showResult(out, 'Земельный налог', r.nalog, r.shagi);
  }

  if (vid === 'vyigrysh') {
    const r = raschetVyigrysh({
      summa: val('na-vy-summa'),
      tip: val('na-vy-tip') || 'lotereya',
      god,
    });
    if (r.err) return showError(out, r.err);
    return showResult(out, 'Налог с выигрыша', r.nalog, r.shagi, `<p>На руки: ${esc(fmtRub(r.naRuki).tekst)}</p>`);
  }

  if (vid === 'usn') {
    const r = raschetUsn({
      dohod: val('na-us-dohod'),
      stavka: val('na-us-stavka') || '6',
      umenVznosy: chk('na-us-umen'),
      god,
    });
    if (r.err) return showError(out, r.err);
    return showResult(out, 'Налог и взносы за год', r.vsegoNalogov, r.shagi, `<p>Останется: ${esc(fmtRub(r.naRuki).tekst)}</p>`);
  }
}

function calcSravnenie() {
  const out = $('na-sr-otvet');
  if (!out) return;
  const god = Number(val('na-sr-god')) === 2027 ? 2027 : 2026;
  const r = sravnitRezhimy({ vMesyac: val('na-sr-mes'), god });
  if (r.err) return showError(out, r.err);
  const flag = (b, txt) => (b ? ` (${txt})` : '');
  out.innerHTML = `<p class="na-summa">Доход за год = ${esc(fmtRub(r.godovoy).tekst)}</p>`
    + '<table class="na-tablica"><thead><tr><th>Режим</th><th>Налоги и взносы</th><th>Останется</th></tr></thead><tbody>'
    + `<tr><td>НПД (физлица, 4\u00a0%)${flag(r.npdFl.limit, 'выше лимита')}</td><td>${esc(fmtRub(r.npdFl.nalog).tekst)}</td><td>${esc(fmtRub(r.npdFl.ostatok).tekst)}</td></tr>`
    + `<tr><td>НПД (компании, 6\u00a0%)${flag(r.npdUl.limit, 'выше лимита')}</td><td>${esc(fmtRub(r.npdUl.nalog).tekst)}</td><td>${esc(fmtRub(r.npdUl.ostatok).tekst)}</td></tr>`
    + `<tr><td>ИП на УСН 6\u00a0%${flag(r.usn.nds, 'нужен НДС')}</td><td>${esc(fmtRub(r.usn.nalog).tekst)}</td><td>${esc(fmtRub(r.usn.ostatok).tekst)}</td></tr>`
    + `<tr><td>По найму (НДФЛ)</td><td>${esc(fmtRub(r.naym.nalog).tekst)}</td><td>${esc(fmtRub(r.naym.ostatok).tekst)}</td></tr>`
    + '</tbody></table>'
    + '<p class="na-prim">Справочное сравнение без учёта льгот, вычетов и региональных ставок. Это расчёт для проверки, точную сумму смотрите в личном кабинете налоговой.</p>';
}

function calcSrok() {
  const out = $('na-sk-otvet');
  const mesBox = $('na-sk-mes-box');
  if (!out) return;
  const srokId = val('na-sk-nalog') || 'imushchestvo';
  const item = SROKI.find((x) => x.id === srokId);
  if (mesBox) mesBox.hidden = !(item && item.m === 0);
  const god = Number(val('na-sk-god')) === 2027 ? 2027 : 2026;
  const mesyac = Number(val('na-sk-mes')) || 1;
  const r = kogdaPlatit({ srokId, god, mesyac });
  if (r.err) return showError(out, r.err);
  const perenosText = r.perenos
    ? (r.nazad ? 'Дата выпала на выходной, срок перенесён на предшествующий рабочий день (ст. 6.1 НК РФ).' : 'Дата выпала на выходной, срок перенесён на ближайший рабочий день (ст. 6.1 НК РФ).')
    : 'Дата выпадает на рабочий день, переноса нет.';
  out.innerHTML = `<p class="na-summa">Не позднее ${esc(r.dataSlovom)}</p><p>${esc(r.dataTekst)} – ${esc(r.za)}.</p><p>${esc(perenosText)}</p><p class="na-prim">Основание: ${esc(r.statya)}. Проверяйте точную дату в личном кабинете налоговой.</p>`;
}

function initQuiz() {
  const box = $('na-quiz');
  if (!box) return;
  let idx = 0;
  let verno = 0;
  let otvechen = false;
  let order = [];

  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function render() {
    if (idx >= VOPROSY.length) {
      box.innerHTML = `<p class="na-summa">Готово: верно ${verno} из ${VOPROSY.length}</p><p class="sostav-knopki"><button type="button" class="btn primary" id="na-q-restart">Пройти снова</button></p>`;
      $('na-q-restart').addEventListener('click', () => { idx = 0; verno = 0; render(); });
      return;
    }
    const item = VOPROSY[idx];
    otvechen = false;
    order = shuffle(item.v.map((t, i) => ({ t, ok: i === item.ok })));
    const btns = order.map((o, i) => `<button type="button" class="btn" data-qi="${i}">${esc(o.t)}</button>`).join('');
    box.innerHTML = `<p><b>Вопрос ${idx + 1} из ${VOPROSY.length}</b></p><p class="mr-fraza na-q-tekst">${esc(item.q)}</p><div class="na-var">${btns}</div><p class="na-otvet-q" id="na-q-msg" role="status"></p><p class="sostav-knopki"><button type="button" class="btn primary" id="na-q-next" hidden>${idx + 1 < VOPROSY.length ? 'Следующий вопрос' : 'Итог'}</button></p>`;
    box.querySelector('.na-var').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qi]');
      if (!btn || otvechen) return;
      schitaem('nalogi');
      otvechen = true;
      const chosen = order[Number(btn.dataset.qi)];
      const msg = $('na-q-msg');
      if (chosen.ok) {
        verno++;
        msg.textContent = `Верно. ${item.p}`;
        msg.className = 'na-otvet-q da';
      } else {
        msg.textContent = `Не совсем. Верный ответ: ${item.v[item.ok]}. ${item.p}`;
        msg.className = 'na-otvet-q net';
      }
      $('na-q-next').hidden = false;
    });
    $('na-q-next').addEventListener('click', () => { idx++; render(); });
  }

  render();
}

function init() {
  const root = $('nalogi');
  if (!root) return;
  const mainInputs = [
    'na-vid', 'na-god',
    'na-ndfl-dohod',
    'na-npd-fl', 'na-npd-ul', 'na-npd-bonus',
    'na-pr-tip', 'na-pr-cena', 'na-pr-kadastr', 'na-pr-sposob', 'na-pr-rashody', 'na-pr-dolya', 'na-pr-dpok', 'na-pr-dpro', 'na-pr-edin',
    'na-ar-summa', 'na-ar-mes', 'na-ar-tip',
    'na-im-tip', 'na-im-kadastr', 'na-im-pl', 'na-im-dolya', 'na-im-stavka', 'na-im-prosh',
    'na-zm-kadastr', 'na-zm-pl', 'na-zm-dolya', 'na-zm-stavka', 'na-zm-lgota',
    'na-vy-summa', 'na-vy-tip',
    'na-us-dohod', 'na-us-stavka', 'na-us-umen',
  ];
  for (const id of mainInputs) {
    const el = $(id);
    if (!el) continue;
    el.addEventListener('input', () => { schitaem('nalogi'); id === 'na-vid' ? switchMode() : calcMain(); });
    el.addEventListener('change', () => { schitaem('nalogi'); id === 'na-vid' ? switchMode() : calcMain(); });
  }
  for (const id of ['na-sr-mes', 'na-sr-god']) {
    const el = $(id);
    if (!el) continue;
    el.addEventListener('input', () => { schitaem('nalogi'); calcSravnenie(); });
    el.addEventListener('change', () => { schitaem('nalogi'); calcSravnenie(); });
  }
  for (const id of ['na-sk-nalog', 'na-sk-god', 'na-sk-mes']) {
    const el = $(id);
    if (!el) continue;
    el.addEventListener('input', () => { schitaem('nalogi'); calcSrok(); });
    el.addEventListener('change', () => { schitaem('nalogi'); calcSrok(); });
  }
  switchMode();
  calcSravnenie();
  calcSrok();
  initQuiz();
  gotovo('nalogi');
}

if (typeof document !== 'undefined') init();
