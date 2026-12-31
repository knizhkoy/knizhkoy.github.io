// Страница «Калькулятор госпошлины в суд 2026–2027».
import {
  DATA_OBNOVLENIYA,
  gruppirovat,
  raschetGosposhliny,
  raschetVozvrata,
  rubli,
  summaCenyIska,
} from './engine/gospo.js';
import { KTO, LGOTY, SUDY, VIDY, VOZVRAT_OSNOVANIYA } from './engine/gospo-slova.js';
import { esc } from './engine/schet.js';
import { createDocWithFont } from './engine/compose.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);

function zapolnitSelect(el, items, value) {
  el.innerHTML = items.map(([k, n]) => `<option value="${k}"${k === value ? ' selected' : ''}>${esc(n)}</option>`).join('');
}

const elSud = $('gs-sud');
const elKto = $('gs-kto');
const elVid = $('gs-vid');
const elCenaWrap = $('gs-cena-wrap');
const elCena = $('gs-cena');
const elLgotaWrap = $('gs-lgota-wrap');
const elLgota = $('gs-lgota');
const elDvoynWrap = $('gs-dvoynye-wrap');
const elDvoyn = $('gs-dvoynye');
const elOtvet = $('gs-otvet');

const elSumDolg = $('gs-sum-dolg');
const elSumProc = $('gs-sum-proc');
const elSumNeust = $('gs-sum-neust');
const elSumUbyt = $('gs-sum-ubyt');
const elSumOtvet = $('gs-sum-otvet');
const elSumPrim = $('gs-sum-primenit');

const elVozvOsn = $('gs-vozv-osn');
const elVozvUpl = $('gs-vozv-upl');
const elVozvPolWrap = $('gs-vozv-pol-wrap');
const elVozvPol = $('gs-vozv-pol');
const elVozvOtvet = $('gs-vozv-otvet');

const elPdfBtn = $('gs-pdf');

let posledniyRaschet = null;
let posledniyVvod = null;
let summaKopPoslednyaya = 0n;

function obnovitVidy() {
  const sud = elSud.value;
  const pred = elVid.value;
  const spisok = VIDY[sud];
  const est = spisok.some(([k]) => k === pred);
  zapolnitSelect(elVid, spisok, est ? pred : spisok[0][0]);
}

function obnovitVidimost() {
  const sud = elSud.value;
  const vid = elVid.value;
  const nuzhnaCena = vid === 'imush' || vid === 'prikaz' || vid === 'razdel';
  elCenaWrap.hidden = !nuzhnaCena;
  elLgotaWrap.hidden = sud !== 'soyu';
  elDvoynWrap.hidden = !(sud === 'soyu' && vid === 'alimenty');
  elVozvPolWrap.hidden = elVozvOsn.value !== 'izlishne';
}

function schitatOsnovnoy() {
  obnovitVidimost();
  const opts = {
    sud: elSud.value,
    kto: elKto.value,
    vid: elVid.value,
    cena: elCena.value,
    lgota: elSud.value === 'soyu' ? elLgota.value : 'net',
    dvoynyeAlimenty: elDvoyn.checked,
  };
  const r = raschetGosposhliny(opts);
  posledniyRaschet = r;
  posledniyVvod = opts;

  if (r.oshibka) {
    elOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const shagiHtml = `<ol class="sk-shagi">${r.shagi
    .map(([z, t]) => `<li><b>${esc(z)}.</b> ${esc(t)}</li>`)
    .join('')}</ol>`;
  const meta = `<p class="hint gs-meta">Норма: ${esc(r.norma)}. Актуально на ${esc(DATA_OBNOVLENIYA)}. Расчёт примерный, это не юридическая консультация.</p>`;
  elOtvet.innerHTML = `<p class="sk-itogo"><span>Госпошлина</span> <b id="gs-itog">${esc(r.znak)} ${esc(rubli(r.itogKop))}</b></p>${shagiHtml}${meta}`;
}

function schitatSummu() {
  const r = summaCenyIska({
    dolg: elSumDolg.value,
    procenty: elSumProc.value,
    neustoyka: elSumNeust.value,
    ubytki: elSumUbyt.value,
  });
  if (r.oshibka) {
    summaKopPoslednyaya = 0n;
    elSumOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    elSumPrim.disabled = true;
    return;
  }
  summaKopPoslednyaya = r.summaKop;
  elSumPrim.disabled = r.summaKop === 0n;
  const det = r.stroki.length
    ? `<ol class="sk-shagi">${r.stroki.map(([n, k]) => `<li><b>${esc(n)}.</b> ${esc(rubli(k, false))}</li>`).join('')}</ol>`
    : '<p class="hint">Заполните хотя бы одно поле выше.</p>';
  elSumOtvet.innerHTML = `<p class="sk-itogo"><span>Цена иска</span> <b id="gs-sum-itog">= ${esc(rubli(r.summaKop, r.summaKop % 100n === 0n))}</b></p>${det}`;
}

function schitatVozvrat() {
  obnovitVidimost();
  const r = raschetVozvrata(elVozvOsn.value, elVozvUpl.value, elVozvPol.value);
  if (r.oshibka) {
    elVozvOtvet.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  elVozvOtvet.innerHTML = `<p class="sk-itogo"><span>К возврату</span> <b id="gs-vozv-itog">${esc(r.znak)} ${esc(rubli(r.vozvratKop))}</b></p><ol class="sk-shagi"><li><b>Расчёт.</b> ${esc(r.shag)}</li><li><b>Останется в бюджете.</b> ${esc(rubli(r.ostatokKop))}</li></ol><p class="hint">Норма: ${esc(r.norma)}.</p>`;
}

async function skachatPdf() {
  if (!posledniyRaschet || posledniyRaschet.oshibka) return;
  elPdfBtn.disabled = true;
  const starTxt = elPdfBtn.textContent;
  elPdfBtn.textContent = 'Собираем PDF...';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const { doc, font, bold: fontBold } = await createDocWithFont(new Uint8Array(reg), new Uint8Array(bold));
    doc.setTitle('Расчёт госпошлины в суд');
    const page = doc.addPage([595.28, 841.89]); // A4
    const draw = (txt, x, y, size, isBold = false) => {
      page.drawText(String(txt), { x, y, size, font: isBold ? fontBold : font });
    };
    let y = 780;
    draw('Расчёт государственной пошлины в суд', 48, y, 18, true);
    y -= 22;
    draw(`Дата актуальности ставок: ${DATA_OBNOVLENIYA}`, 48, y, 11);
    y -= 28;
    const sudNazv = SUDY.find(([k]) => k === posledniyVvod.sud)?.[1] || '';
    const ktoNazv = KTO.find(([k]) => k === posledniyVvod.kto)?.[1] || '';
    const vidNazv = VIDY[posledniyVvod.sud]?.find(([k]) => k === posledniyVvod.vid)?.[1] || '';
    draw(`Суд: ${sudNazv}`, 48, y, 12);
    y -= 18;
    draw(`Кто подаёт: ${ktoNazv}`, 48, y, 12);
    y -= 18;
    draw(`Вид обращения: ${vidNazv}`, 48, y, 12);
    y -= 28;
    draw(`Итоговая госпошлина: ${posledniyRaschet.znak} ${rubli(posledniyRaschet.itogKop)}`, 48, y, 15, true);
    y -= 22;
    draw(`Норма: ${posledniyRaschet.norma}`, 48, y, 11);
    y -= 28;
    draw('Ход расчёта:', 48, y, 13, true);
    y -= 20;
    for (const [z, t] of posledniyRaschet.shagi) {
      const stroka = `${z}: ${t}`;
      const slova = stroka.split(' ');
      let buf = '';
      for (const s of slova) {
        const pr = buf ? `${buf} ${s}` : s;
        if (font.widthOfTextAtSize(pr, 11) > 495 && buf) {
          draw(buf, 54, y, 11);
          y -= 16;
          buf = s;
        } else {
          buf = pr;
        }
      }
      if (buf) {
        draw(buf, 54, y, 11);
        y -= 18;
      }
    }
    y -= 16;
    draw('Расчёт примерный, это не юридическая консультация.', 48, y, 10);
    y -= 14;
    draw('Реквизиты для оплаты проверяйте только на официальном сайте своего суда.', 48, y, 10);
    const bytes = await doc.save();
    savePdf(bytes, 'raschet-gosposhliny.pdf', elPdfBtn);
  } catch (e) {
    console.error(e);
    elOtvet.insertAdjacentHTML('beforeend', '<p class="hint">Не удалось собрать PDF на этом устройстве.</p>');
  } finally {
    elPdfBtn.disabled = false;
    elPdfBtn.textContent = starTxt;
  }
}

// Привязка событий
zapolnitSelect(elSud, SUDY, 'soyu');
zapolnitSelect(elKto, KTO, 'fiz');
obnovitVidy();
zapolnitSelect(elLgota, LGOTY, 'net');
zapolnitSelect(elVozvOsn, VOZVRAT_OSNOVANIYA, 'otkaz_1');

elSud.addEventListener('change', () => {
  schitaem('gospo');
  obnovitVidy();
  schitatOsnovnoy();
});
for (const el of [elKto, elVid, elLgota, elDvoyn]) {
  el.addEventListener('change', () => {
    schitaem('gospo');
    schitatOsnovnoy();
  });
}
elCena.addEventListener('input', () => {
  schitaem('gospo');
  schitatOsnovnoy();
});

for (const el of [elSumDolg, elSumProc, elSumNeust, elSumUbyt]) {
  el.addEventListener('input', () => {
    schitaem('gospo');
    schitatSummu();
  });
}

elSumPrim.addEventListener('click', () => {
  if (summaKopPoslednyaya <= 0n) return;
  const r = summaKopPoslednyaya / 100n;
  const k = summaKopPoslednyaya % 100n;
  elCena.value = k === 0n ? gruppirovat(r).replace(/\u00a0/g, ' ') : `${r},${k.toString().padStart(2, '0')}`;
  if (elVid.value !== 'imush' && elVid.value !== 'prikaz' && elVid.value !== 'razdel') {
    elVid.value = 'imush';
  }
  schitaem('gospo');
  schitatOsnovnoy();
  elCena.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

elVozvOsn.addEventListener('change', () => {
  schitaem('gospo');
  schitatVozvrat();
});
for (const el of [elVozvUpl, elVozvPol]) {
  el.addEventListener('input', () => {
    schitaem('gospo');
    schitatVozvrat();
  });
}

elPdfBtn.addEventListener('click', skachatPdf);

// Первый запуск с уже решённым примером
schitatOsnovnoy();
schitatSummu();
schitatVozvrat();
gotovo('gospo');
