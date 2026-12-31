// Страница «Калькулятор пенсии»: расчёт размера пенсии, баллов за год, даты выхода и выгрузка PDF.
import {
  DATA_OBNOVLENIYA,
  FV_2026,
  IPK_STOIMOST_2026,
  MIN_IPK,
  MIN_STAZH,
} from './engine/pens-slova.js';
import {
  ballyZaGod,
  chitatChislo,
  fmt,
  fmtBall,
  fmtRub,
  kogdaNaPensiyu,
  razmerPensii,
} from './engine/pens.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
let posledniyRaschet = null;
let shriftyKesh = null;

function shagiHtml(st) {
  return `<ol class="sk-shagi">${st.map(([z, t]) => `<li><b>${esc(z)}.</b> ${esc(t)}</li>`).join('')}</ol>`;
}

function schitatRazmer() {
  const otv = $('pe-otvet');
  const godR = chitatChislo($('pe-god').value, { min: 1930, max: 2015, imya: 'Год рождения' });
  const ipkE = chitatChislo($('pe-ipk').value, { pusto: 0, min: 0, max: 500, imya: 'Накопленные баллы' });
  const stazhE = chitatChislo($('pe-stazh').value, { pusto: 0, min: 0, max: 70, imya: 'Стаж' });
  const zp = chitatChislo($('pe-zp').value, { pusto: 0, min: 0, max: 5000000, imya: 'Зарплата до налога' });
  const letR = chitatChislo($('pe-let').value, { pusto: 0, min: 0, max: 60, imya: 'Сколько лет ещё работать' });
  const d1 = chitatChislo($('pe-deti1').value, { pusto: 0, min: 0, max: 1, imya: 'Первый ребёнок' });
  const d2 = chitatChislo($('pe-deti2').value, { pusto: 0, min: 0, max: 1, imya: 'Второй ребёнок' });
  const d3 = chitatChislo($('pe-deti3').value, { pusto: 0, min: 0, max: 15, imya: 'Третий и последующие дети' });
  const sl = chitatChislo($('pe-sluzhba').value, { pusto: 0, min: 0, max: 10, imya: 'Служба по призыву' });

  for (const x of [godR, ipkE, stazhE, zp, letR, d1, d2, d3, sl]) {
    if (!x.ok) {
      posledniyRaschet = null;
      otv.innerHTML = `<p>${esc(x.oshibka)}</p>`;
      return;
    }
  }

  const r = razmerPensii({
    godRozhdeniya: godR.v,
    pol: $('pe-pol').value,
    ipkEst: ipkE.v,
    stazhEst: stazhE.v,
    zarplataMes: zp.v,
    letRaboty: letR.v,
    deti1: d1.v,
    deti2: d2.v,
    deti3: d3.v,
    sluzhbaLet: sl.v,
    otsrochkaLet: Number($('pe-otsr').value) || 0,
    godBazy: Number($('pe-baza-god').value) || 2026,
  });
  posledniyRaschet = { r, godR: godR.v, pol: $('pe-pol').value === 'f' ? 'женщина' : 'мужчина', ipkE: ipkE.v, stazhE: stazhE.v, zp: zp.v, letR: letR.v };

  const statusStazh = r.hvataetStazha
    ? `хватает (нужно не меньше ${MIN_STAZH} лет)`
    : `не хватает ${fmt(r.nehvataetStazha, r.nehvataetStazha % 1 ? 1 : 0)} года`;
  const statusIpk = r.hvataetIpk
    ? `хватает (нужно не меньше ${MIN_IPK})`
    : `не хватает ${fmtBall(r.nehvataetIpk)}`;
  const pravoHtml = r.hvataetPrava
    ? '<p class="pe-ok"><b>Право на страховую пенсию есть:</b> стаж и баллы дотягивают до минимума.</p>'
    : `<p class="pe-vnim"><b>Пока не хватает для страховой пенсии:</b> стаж – ${esc(statusStazh)}, баллы – ${esc(statusIpk)}.</p>`;

  otv.innerHTML = `
    <p class="sk-itogo"><span>Примерно в месяц</span> <b id="pe-itog">≈ ${esc(fmtRub(r.pensiya))}</b></p>
    <p>Выход на пенсию: <b>${esc(fmt(r.vozrastSOtsr, r.vozrastSOtsr % 1 ? 1 : 0))} лет</b> (${r.godVyhodaSOtsr}\u00a0год${r.otsrochkaLet ? `, с отсрочкой ${r.otsrochkaLet}\u00a0лет` : ''}).</p>
    ${pravoHtml}
    <div class="pe-chasti">
      <div><span>Страховая часть</span><b id="pe-str">${esc(fmtRub(r.strahovayaChast))}</b></div>
      <div><span>Фиксированная выплата</span><b id="pe-fv">${esc(fmtRub(r.fvItog))}</b></div>
      <div><span>Итоговый стаж</span><b>${esc(fmt(r.vsegoStazh, r.vsegoStazh % 1 ? 1 : 0))}\u00a0лет</b></div>
      <div><span>Итоговый ИПК</span><b>≈ ${esc(fmtBall(r.ipkItog))}</b></div>
    </div>
    <p class="hint">Расчёт в ценах 2026 года (ИПК = ${esc(fmt(IPK_STOIMOST_2026))}\u00a0руб., ФВ = ${esc(fmtRub(FV_2026))}). Обновлено ${DATA_OBNOVLENIYA}.</p>
    ${shagiHtml(r.shagi)}
  `;
}

function schitatBally() {
  const otv = $('pe-b-otvet');
  const zp = chitatChislo($('pe-b-zp').value, { pusto: 0, min: 0, max: 5000000, imya: 'Зарплата до налога' });
  if (!zp.ok) { otv.innerHTML = `<p>${esc(zp.oshibka)}</p>`; return; }
  const god = Number($('pe-b-god').value) || 2026;
  const r = ballyZaGod(zp.v, god);
  otv.innerHTML = `
    <p class="sk-itogo"><span>За ${r.god}\u00a0год</span> <b id="pe-b-itog">≈ ${esc(fmtBall(r.bally))} балла</b></p>
    <p>Годовой доход: <b>${esc(fmtRub(r.godovaya))}</b> при предельной базе <b>${esc(fmtRub(r.baza))}</b>${r.obrezano ? ' Доход выше предела, поэтому начисляется максимум 10 баллов.' : ''}</p>
  `;
}

function schitatKogda() {
  const otv = $('pe-k-otvet');
  const r = kogdaNaPensiyu($('pe-k-data').value, $('pe-k-pol').value);
  if (!r.ok) { otv.innerHTML = `<p>${esc(r.oshibka)}</p>`; return; }
  otv.innerHTML = `
    <p class="sk-itogo"><span>По общему правилу</span> <b id="pe-k-itog">${esc(r.dataObshchStr)}</b></p>
    <p>Возраст выхода: <b>${esc(fmt(r.vozrast, r.vozrast % 1 ? 1 : 0))} лет</b>${r.perehod ? ' (переходный период).' : '.'}</p>
    <p>При длительном стаже (<b>${r.dlitStazhNuzhno}\u00a0лет</b> для ${r.pol === 'f' ? 'женщин' : 'мужчин'}): можно выйти на 24 месяца раньше – <b>${esc(r.dataDlitStr)}</b> (в ${esc(fmt(r.vozrastDlit, r.vozrastDlit % 1 ? 1 : 0))} лет, не раньше ${r.pol === 'f' ? '55' : '60'} лет). В длительный стаж входят работа и официальные больничные, без ухода за детьми и, по общему правилу, без службы по призыву (свой случай уточните в СФР).</p>
  `;
}

async function skachatPdf() {
  const btn = $('pe-pdf-btn');
  if (!posledniyRaschet || !btn) return;
  const staryy = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Собираю PDF…';
  try {
    const [{ listyPdf }, { savePdf }] = await Promise.all([
      import('./engine/list-pdf.js'),
      import('./save-pdf.js'),
    ]);
    if (!shriftyKesh) {
      const [reg, bold] = await Promise.all([
        fetch('../../fonts/PTSans-Regular.ttf').then((q) => q.arrayBuffer()),
        fetch('../../fonts/PTSans-Bold.ttf').then((q) => q.arrayBuffer()),
      ]);
      shriftyKesh = [reg, bold];
    }
    const { r, godR, pol, ipkE, stazhE, zp, letR } = posledniyRaschet;
    const T = (t, x, y, size, o = {}) => ({ t: String(t), x, y, size, ...o });
    const levo = (t, x, y, size, o = {}) => T(t, x, y, size, { sleva: true, ...o });
    const lin = (x1, y1, x2, y2, lw = 0.3, c = '#bbb') => ({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
    const list = [
      T('Расчёт страховой пенсии', 105, 22, 8, { zhirno: true }),
      T(`Примерный расчёт в ценах 2026 года (обновлено ${DATA_OBNOVLENIYA})`, 105, 30, 4.2, { c: '#555' }),
      lin(12, 35, 198, 35, 0.5, '#222'),
      levo(`Год рождения: ${godR} (${pol})`, 14, 46, 4.6),
      levo(`Возраст и год выхода: ${fmt(r.vozrastSOtsr, r.vozrastSOtsr % 1 ? 1 : 0)} лет (${r.godVyhodaSOtsr} год)`, 14, 54, 4.6),
      levo(`Уже накопленные баллы: ${fmtBall(ipkE)} | Текущий стаж: ${fmt(stazhE, stazhE % 1 ? 1 : 0)} лет`, 14, 62, 4.6),
      levo(`Зарплата до НДФЛ: ${fmtRub(zp)} | Ещё работать: ${fmt(letR, letR % 1 ? 1 : 0)} лет`, 14, 70, 4.6),
      levo(`Отсрочка выхода: ${r.otsrochkaLet} лет`, 14, 78, 4.6),
      lin(12, 84, 198, 84),
      levo(`Итоговая пенсия: ≈ ${fmtRub(r.pensiya)} в месяц`, 14, 96, 6.2, { zhirno: true, c: '#b30062' }),
      levo(`Страховая часть: ≈ ${fmtRub(r.strahovayaChast)}`, 14, 106, 4.8),
      levo(`Фиксированная выплата: ≈ ${fmtRub(r.fvItog)}`, 14, 114, 4.8),
      levo(`Итоговый стаж: ${fmt(r.vsegoStazh, r.vsegoStazh % 1 ? 1 : 0)} лет | Итоговый ИПК: ≈ ${fmtBall(r.ipkItog)}`, 14, 122, 4.8),
      lin(12, 130, 198, 130),
      levo('Разбор по шагам:', 14, 141, 5.2, { zhirno: true }),
      ...r.shagi.map(([z, t], i) => levo(`${i + 1}. ${z}: ${t}`, 14, 151 + i * 9, 4.1)),
      lin(12, 212, 198, 212),
      levo('Важно: расчёт примерный, в ценах 2026 года без прогноза индексации.', 14, 224, 4.2, { c: '#555' }),
      levo('Точный расчёт пенсии делает Социальный фонд России (sfr.gov.ru).', 14, 232, 4.2, { c: '#555' }),
    ];
    const bytes = await listyPdf([list], shriftyKesh, 'Расчёт страховой пенсии');
    savePdf(bytes, 'raschet-pensii.pdf', btn);
  } catch {
    btn.textContent = 'Не удалось создать PDF';
    setTimeout(() => { btn.textContent = staryy; btn.disabled = false; }, 2200);
    return;
  }
  btn.textContent = staryy;
  btn.disabled = false;
}

const polyaRazmer = ['pe-god', 'pe-pol', 'pe-ipk', 'pe-stazh', 'pe-zp', 'pe-let', 'pe-baza-god', 'pe-deti1', 'pe-deti2', 'pe-deti3', 'pe-sluzhba', 'pe-otsr'].map($);
for (const el of polyaRazmer) {
  if (!el) continue;
  const ev = el.tagName === 'SELECT' ? 'change' : 'input';
  el.addEventListener(ev, () => { schitaem('pens'); schitatRazmer(); });
}

for (const id of ['pe-b-zp', 'pe-b-god']) {
  const el = $(id);
  if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { schitaem('pens'); schitatBally(); });
}

for (const id of ['pe-k-data', 'pe-k-pol']) {
  const el = $(id);
  if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { schitaem('pens'); schitatKogda(); });
}

$('pe-pdf-btn')?.addEventListener('click', () => { schitaem('pens'); skachatPdf(); });

schitatRazmer();
schitatBally();
schitatKogda();
gotovo('pens');
