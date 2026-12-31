// Страница «Калькулятор алиментов 2026–2027 на ребёнка»: 4 помощника и выгрузка расчёта в PDF.
import { esc } from './engine/schet.js';
import {
  DATA_OBNOVLENIYA,
  MESYACY,
  MESYACY_KRATKO,
  NEUSTOYKA_PROCENT,
  PM_RF,
} from './engine/alim-slova.js';
import {
  formatRub,
  raschetSZarplaty,
  raschetTverdoy,
  raschetZadolzhennosti,
  razborDeneg,
  razborKratnosti,
  sklon,
  sravnenieZaGod,
  znakFormat,
} from './engine/alim.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const root = $('alim');

const NBSP = '\u00a0';
const fmtChislo = (v) => formatRub(v, 'auto');
const fmtKratko = (s) => (s.zn === 1n ? `${s.ch}` : `${s.ch}/${s.zn}`);
const posle = (kop, tochno) => (tochno ? formatRub(kop) : znakFormat(kop, false)); // после двоеточия знак «=» не нужен

let posledniyRaschet = null;
let posledniyTverd = null;
let posledniyDolg = null;
let posledneeSravnenie = null;

/* ---------- Помощник 1: С зарплаты ---------- */
function obnovitRaznye() {
  const gal = $('al-raznye');
  const blok = $('al-vsego-blok');
  if (!gal || !blok) return;
  blok.hidden = !gal.checked;
}

function schitatZarplatu() {
  const out = $('al-otvet-zp');
  if (!out) return;
  const dohodKop = razborDeneg($('al-dohod').value);
  if (dohodKop === null || dohodKop < 0n) {
    out.innerHTML = '<p>Укажите доход числом в рублях, например 80\u00a0000.</p>';
    posledniyRaschet = null;
    return;
  }
  const ndflRezhim = $('al-ndfl').value;
  const naDetey = Number($('al-detey').value) || 1;
  const raznye = $('al-raznye').checked;
  let vsegoDetey = naDetey;
  if (raznye) {
    const vvedeno = Math.floor(Number($('al-vsego-detey').value) || naDetey);
    vsegoDetey = Math.max(naDetey, Math.min(10, vvedeno));
  }

  const r = raschetSZarplaty({ dohodKop, ndflRezhim, deteyAlimenty: naDetey, vsegoDetey });
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    posledniyRaschet = null;
    return;
  }
  posledniyRaschet = r;

  const detSlovo = sklon(r.naDetey, 'ребёнка', 'детей', 'детей');
  const vsegoSlovo = sklon(r.vsego, 'ребёнок', 'ребёнка', 'детей');
  const poyasnenieDoli = raznye && r.vsego > r.naDetey
    ? `Всего ${r.vsego}\u00a0${vsegoSlovo}, общая доля ${r.obshchayaDolya}, поровну по ${r.dolyaNaOdnogo} на каждого. К выплате на ${r.naDetey}\u00a0${detSlovo}: ${r.dolyaItogo}.`
    : `Доля по ст.\u00a081\u00a0СК\u00a0РФ на ${r.naDetey}\u00a0${detSlovo}: ${r.dolyaItogo}.`;

  out.innerHTML = `
    <p class="sk-itogo"><span>В месяц всего</span> <b id="al-zp-itogo">${znakFormat(r.itogo, r.itogoTochno)}</b></p>
    <ol class="sk-shagi">
      <li>Доход до вычета: ${fmtChislo(r.dohodKop)}</li>
      <li>НДФЛ (${esc(r.stavkaText)}): ${posle(r.ndfl, r.ndflTochno)}</li>
      <li>Доход после налога: ${fmtChislo(r.chistyy)}</li>
      <li>${esc(poyasnenieDoli)}</li>
      ${r.naDetey > 1 ? `<li>На каждого ребёнка: ${posle(r.naRebenka, r.naRebenkaTochno)}</li>` : ''}
      <li>Остаётся плательщику на руках: ${fmtChislo(r.ostatok)}</li>
    </ol>
    <p class="hint">Предел удержаний по ч.\u00a03 ст.\u00a099 ФЗ\u00a0№\u00a0229-ФЗ (70\u00a0% с учётом погашения долга): ${fmtChislo(r.predel70)}</p>
  `;
}

/* ---------- Помощник 2: Твёрдая сумма ---------- */
function schitatTverduyu() {
  const out = $('al-otvet-tv');
  if (!out) return;
  const kratStr = $('al-tv-dolya').value === 'svoya' ? $('al-tv-svoya').value : $('al-tv-dolya').value;
  const krat = razborKratnosti(kratStr);
  const pmStaryyKop = razborDeneg($('al-tv-pm-old').value);
  const pmNovyyKop = razborDeneg($('al-tv-pm-new').value);
  if (!krat || krat.ch <= 0n || pmStaryyKop === null || pmStaryyKop <= 0n || pmNovyyKop === null || pmNovyyKop <= 0n) {
    out.innerHTML = '<p>Укажите положительную долю и оба значения прожиточного минимума.</p>';
    posledniyTverd = null;
    return;
  }
  const r = raschetTverdoy({ kratnost: krat, pmStaryyKop, pmNovyyKop });
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    posledniyTverd = null;
    return;
  }
  posledniyTverd = r;

  const prim = r.snizilsya
    ? 'Новый прожиточный минимум ниже прошлого. По ст.\u00a0117\u00a0СК\u00a0РФ сумма при снижении не уменьшается.'
    : `Рост коэффициента: ${r.koef.toFixed(4).replace('.', ',')}. Прибавка: ${posle(r.pribavka, r.seychasTochno && r.posleTochno)}`;

  out.innerHTML = `
    <p class="sk-itogo"><span>После пересчёта</span> <b id="al-tv-itogo">${znakFormat(r.posle, r.posleTochno)}</b></p>
    <ol class="sk-shagi">
      <li>Кратность ПМ ребёнка: ${esc(fmtKratko(r.kratnost))}</li>
      <li>Сейчас (от ${fmtChislo(r.pmStaryyKop)}): ${posle(r.seychas, r.seychasTochno)}</li>
      <li>После пересчёта (от ${fmtChislo(r.pmNovyyKop)}): ${posle(r.posle, r.posleTochno)}</li>
    </ol>
    <p class="hint">${esc(prim)}</p>
  `;
}

function obnovitSvoyuDolyu() {
  const sel = $('al-tv-dolya');
  const blok = $('al-tv-svoya-blok');
  if (!sel || !blok) return;
  blok.hidden = sel.value !== 'svoya';
}

/* ---------- Помощник 3: Задолженность и неустойка ---------- */
const nachalnyyDolg = [
  { mesyac: 'Октябрь 2026', nach: '20000', upl: '0', dney: '61' },
  { mesyac: 'Ноябрь 2026', nach: '20000', upl: '5000', dney: '31' },
  { mesyac: 'Декабрь 2026', nach: '20000', upl: '10000', dney: '1' },
];

function otrisovatStrokiDolga() {
  const host = $('al-dolg-stroki');
  if (!host) return;
  host.innerHTML = nachalnyyDolg.map((row, idx) => `
    <div class="al-dolg-ryad" data-idx="${idx}">
      <label class="al-dolg-mes">Месяц <input type="text" data-k="mesyac" maxlength="30" value="${esc(row.mesyac)}"></label>
      <label>Начислено, руб. <input type="text" data-k="nach" inputmode="decimal" maxlength="20" value="${esc(row.nach)}"></label>
      <label>Уплачено, руб. <input type="text" data-k="upl" inputmode="decimal" maxlength="20" value="${esc(row.upl)}"></label>
      <label>Дней просрочки <input type="number" data-k="dney" min="0" max="36500" step="1" value="${esc(row.dney)}"></label>
    </div>
  `).join('');
}

function schitatDolg() {
  const out = $('al-otvet-dolg');
  const host = $('al-dolg-stroki');
  if (!out || !host) return;
  const ryady = [...host.querySelectorAll('.al-dolg-ryad')];
  const stroki = ryady.map((el) => ({
    mesyac: el.querySelector('[data-k="mesyac"]').value.trim(),
    nachislenoKop: razborDeneg(el.querySelector('[data-k="nach"]').value) ?? 0n,
    uplachenoKop: razborDeneg(el.querySelector('[data-k="upl"]').value) ?? 0n,
    dney: Number(el.querySelector('[data-k="dney"]').value) || 0,
  }));
  const r = raschetZadolzhennosti(stroki);
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    posledniyDolg = null;
    return;
  }
  posledniyDolg = r;

  const tStroki = r.detali.map((d) => `
    <tr>
      <td>${esc(d.mesyac || '–')}</td>
      <td>${fmtChislo(d.dolg)}</td>
      <td>${d.dney}\u00a0${sklon(d.dney, 'день', 'дня', 'дней')}</td>
      <td>${znakFormat(d.neustoyka, d.neustTochno)}</td>
    </tr>
  `).join('');

  out.innerHTML = `
    <p class="sk-itogo"><span>Долг и неустойка</span> <b id="al-dolg-itogo">${znakFormat(r.itogoKVyplate, r.vseTochno)}</b></p>
    <ol class="sk-shagi">
      <li>Начислено всего: ${fmtChislo(r.vsegoNach)}</li>
      <li>Уплачено всего: ${fmtChislo(r.vsegoUpl)}</li>
      <li>Остаток долга: ${fmtChislo(r.vsegoDolg)}</li>
      <li>Неустойка (${NEUSTOYKA_PROCENT} в день, ст.\u00a0115\u00a0СК\u00a0РФ): ${posle(r.vsegoNeust, r.vseTochno)}</li>
    </ol>
    <details class="al-detali">
      <summary>Разбор по месяцам</summary>
      <div class="sk-shirokaya" tabindex="0" role="region" aria-label="Разбор долга по месяцам">
        <table class="sheets al-tabl">
          <thead><tr><th>Месяц</th><th>Долг</th><th>Дни</th><th>Неустойка</th></tr></thead>
          <tbody>${tStroki}</tbody>
        </table>
      </div>
    </details>
  `;
}

/* ---------- Помощник 4: Сравнение за год ---------- */
const nachalnyeDohody = [
  '60000', '60000', '95000', '60000', '45000', '110000',
  '120000', '50000', '60000', '80000', '75000', '130000',
];

function otrisovatDohodyGoda() {
  const host = $('al-sr-mesyacy');
  if (!host) return;
  host.innerHTML = MESYACY.map((m, i) => `
    <label>${m} <input type="text" id="al-sr-m-${i}" inputmode="decimal" maxlength="20" value="${nachalnyeDohody[i]}"></label>
  `).join('');
}

function schitatSravnenie() {
  const out = $('al-otvet-sr');
  if (!out) return;
  const detey = Number($('al-sr-detey').value) || 1;
  const krat = razborKratnosti($('al-sr-krat').value);
  const pmKop = razborDeneg($('al-sr-pm').value);
  const ndflRezhim = $('al-sr-ndfl').value;
  if (!krat || krat.ch <= 0n || pmKop === null || pmKop <= 0n) {
    out.innerHTML = '<p>Укажите положительную долю и прожиточный минимум ребёнка.</p>';
    posledneeSravnenie = null;
    return;
  }
  const dohodyKop = MESYACY.map((_, i) => razborDeneg($(`al-sr-m-${i}`).value) ?? 0n);
  const r = sravnenieZaGod({ dohodyKop, detey, kratnost: krat, pmKop, ndflRezhim });
  if (r.oshibka) {
    out.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    posledneeSravnenie = null;
    return;
  }
  posledneeSravnenie = r;

  const bolsheTekst = r.raznica > 0n
    ? `За год по доле больше на ${fmtChislo(r.raznica)}`
    : r.raznica < 0n
      ? `За год по твёрдой сумме больше на ${fmtChislo(-r.raznica)}`
      : 'За год оба варианта дают равную сумму.';

  const stroki = r.mesyacy.map((m) => `
    <tr>
      <td>${MESYACY_KRATKO[m.nomer - 1]}</td>
      <td>${znakFormat(m.dolya, m.dolyaTochno)}</td>
      <td>${znakFormat(m.tverd, r.tverdTochno)}</td>
    </tr>
  `).join('');

  out.innerHTML = `
    <p class="sk-itogo"><span>Доля за год</span> <b id="al-sr-itogo">${znakFormat(r.summaDolya, r.vseTochno)}</b></p>
    <ol class="sk-shagi">
      <li>Твёрдая сумма за год (${fmtChislo(r.tverdMesyac)} в месяц): ${posle(r.summaTverd, r.tverdTochno)}</li>
      <li>${esc(bolsheTekst)}</li>
      <li>Доля выше в ${r.mesD}\u00a0${sklon(r.mesD, 'месяце', 'месяцах', 'месяцах')}, твёрдая сумма – в ${r.mesT}\u00a0${sklon(r.mesT, 'месяце', 'месяцах', 'месяцах')}.</li>
    </ol>
    <details class="al-detali">
      <summary>Таблица по месяцам</summary>
      <div class="sk-shirokaya" tabindex="0" role="region" aria-label="Сравнение по месяцам">
        <table class="sheets al-tabl">
          <thead><tr><th>Месяц</th><th>Доля (${esc(r.dolyaStr)})</th><th>Твёрдая</th></tr></thead>
          <tbody>${stroki}</tbody>
        </table>
      </div>
    </details>
  `;
}

/* ---------- Выгрузка PDF «расчёт» ---------- */
function strokaPdf(t, x, y, size = 4.2, zhirno = false, c = '#222222') {
  return { t: String(t).replace(/\u2014/g, '–').replace(/\u00a0/g, ' '), x, y, size, sleva: true, zhirno, c };
}

async function skachatPdf(btn) {
  const starTekst = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Собираем PDF...';
  try {
    const [regBuf, boldBuf] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const shrifty = [new Uint8Array(regBuf), new Uint8Array(boldBuf)];

    const elementi = [
      strokaPdf('Справочный расчёт алиментов на ребёнка', 14, 20, 6.8, true),
      strokaPdf(`Дата расчёта и обновления ставок: ${DATA_OBNOVLENIYA}`, 14, 27, 4, false, '#555555'),
      { d: 'M14 31L196 31', m: [0, 0, 1], stroke: '#222222', lw: 0.4 },
    ];
    let y = 40;

    if (posledniyRaschet) {
      const r = posledniyRaschet;
      elementi.push(strokaPdf('1. Расчёт с зарплаты (ст. 81 СК РФ)', 14, y, 5, true, '#b30062'));
      y += 7;
      elementi.push(strokaPdf(`Доход до вычета НДФЛ: ${fmtChislo(r.dohodKop)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`НДФЛ (${r.stavkaText}): ${posle(r.ndfl, r.ndflTochno)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Доход после налога: ${fmtChislo(r.chistyy)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Доля к выплате: ${r.dolyaItogo} (всего детей: ${r.vsego})`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Алименты в месяц: ${posle(r.itogo, r.itogoTochno)}`, 14, y, 4.4, true)); y += 6;
      elementi.push(strokaPdf(`Остаётся плательщику: ${fmtChislo(r.ostatok)}`, 14, y)); y += 10;
    }

    if (posledniyTverd) {
      const t = posledniyTverd;
      elementi.push(strokaPdf('2. Твёрдая денежная сумма и индексация (ст. 83, 117 СК РФ)', 14, y, 5, true, '#b30062'));
      y += 7;
      elementi.push(strokaPdf(`Кратность ПМ ребёнка: ${fmtKratko(t.kratnost)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Сумма при прошлом ПМ (${fmtChislo(t.pmStaryyKop)}): ${posle(t.seychas, t.seychasTochno)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Сумма при новом ПМ (${fmtChislo(t.pmNovyyKop)}): ${posle(t.posle, t.posleTochno)}`, 14, y, 4.4, true)); y += 10;
    }

    if (posledniyDolg) {
      const d = posledniyDolg;
      elementi.push(strokaPdf('3. Задолженность и неустойка (ст. 113, 115 СК РФ)', 14, y, 5, true, '#b30062'));
      y += 7;
      elementi.push(strokaPdf(`Начислено всего: ${fmtChislo(d.vsegoNach)}, уплачено: ${fmtChislo(d.vsegoUpl)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Остаток долга: ${fmtChislo(d.vsegoDolg)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Неустойка (0,1 % в день): ${posle(d.vsegoNeust, d.vseTochno)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Итого долг и неустойка: ${posle(d.itogoKVyplate, d.vseTochno)}`, 14, y, 4.4, true)); y += 10;
    }

    if (posledneeSravnenie) {
      const s = posledneeSravnenie;
      elementi.push(strokaPdf('4. Сравнение за год: доля или твёрдая сумма', 14, y, 5, true, '#b30062'));
      y += 7;
      elementi.push(strokaPdf(`Доля за год: ${posle(s.summaDolya, s.vseTochno)}`, 14, y)); y += 6;
      elementi.push(strokaPdf(`Твёрдая сумма за год: ${posle(s.summaTverd, s.tverdTochno)}`, 14, y)); y += 10;
    }

    elementi.push(strokaPdf('Справочные значения ПМ на ребёнка по РФ:', 14, y, 4, true, '#444444')); y += 5.5;
    elementi.push(strokaPdf(`2026 год: ${fmtChislo(PM_RF[2026].deti)}; 2027 год: ${fmtChislo(PM_RF[2027].deti)}`, 14, y, 3.8, false, '#444444')); y += 6;
    elementi.push(strokaPdf('Расчёт справочный. Точный размер назначает суд или соглашение сторон.', 14, Math.min(280, y + 4), 3.8, false, '#666666'));

    const bytes = await listyPdf([elementi], shrifty, 'Расчёт алиментов');
    savePdf(bytes, 'raschet-alimentov.pdf', btn);
  } catch (err) {
    const msg = $('al-pdf-msg');
    if (msg) msg.textContent = 'Не удалось собрать PDF. Проверьте, что страница открыта на сайте.';
  } finally {
    btn.disabled = false;
    btn.textContent = starTekst;
  }
}

/* ---------- Подключение событий ---------- */
if (root) {
  otrisovatStrokiDolga();
  otrisovatDohodyGoda();
  obnovitRaznye();
  obnovitSvoyuDolyu();

  const vseSchitat = () => {
    schitatZarplatu();
    schitatTverduyu();
    schitatDolg();
    schitatSravnenie();
  };

  $('al-zp-blok').addEventListener('input', () => { schitaem('alim'); schitatZarplatu(); });
  $('al-zp-blok').addEventListener('change', () => { schitaem('alim'); obnovitRaznye(); schitatZarplatu(); });

  $('al-tv-blok').addEventListener('input', () => { schitaem('alim'); schitatTverduyu(); });
  $('al-tv-blok').addEventListener('change', () => { schitaem('alim'); obnovitSvoyuDolyu(); schitatTverduyu(); });

  $('al-dolg-blok').addEventListener('input', () => { schitaem('alim'); schitatDolg(); });
  $('al-dolg-add').addEventListener('click', () => {
    schitaem('alim');
    const host = $('al-dolg-stroki');
    const n = host.querySelectorAll('.al-dolg-ryad').length + 1;
    const div = document.createElement('div');
    div.className = 'al-dolg-ryad';
    div.innerHTML = `
      <label class="al-dolg-mes">Месяц <input type="text" data-k="mesyac" maxlength="30" value="Месяц ${n}"></label>
      <label>Начислено, руб. <input type="text" data-k="nach" inputmode="decimal" maxlength="20" value="0"></label>
      <label>Уплачено, руб. <input type="text" data-k="upl" inputmode="decimal" maxlength="20" value="0"></label>
      <label>Дней просрочки <input type="number" data-k="dney" min="0" max="36500" step="1" value="0"></label>
    `;
    host.append(div);
    schitatDolg();
  });

  $('al-sr-blok').addEventListener('input', () => { schitaem('alim'); schitatSravnenie(); });
  $('al-sr-blok').addEventListener('change', () => { schitaem('alim'); schitatSravnenie(); });

  const pdfBtn = $('al-pdf-btn');
  if (pdfBtn) pdfBtn.addEventListener('click', () => skachatPdf(pdfBtn));

  vseSchitat();
  gotovo('alim');
}
