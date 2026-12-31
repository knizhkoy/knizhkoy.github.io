// Страница «Налог на проценты по вкладам: калькулятор 2026–2027».
import {
  DATA_OBNOVLENIYA,
  esc,
  formatRub,
  parseData,
  parseRub,
  parseStavkaBp,
  rasschitatNaDvoih,
  rasschitatNalog,
  rasschitatVklad,
  slovoDney,
  sravnitVyplaty,
} from './engine/nalvkl.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const MAX_VKLADOV = 20;

let vklady = [
  { nazv: 'Вклад 1', summa: '250 000', tip: 'obychnyy' },
  { nazv: 'Накопительный счёт', summa: '40 000', tip: 'obychnyy' },
];
let posledniyRaschet = null;

function pokazatStavku2027() {
  const god = Number($('nv-god').value);
  const blok = $('nv-cb-blok');
  if (god === 2027) {
    blok.classList.remove('nv-skryto');
  } else {
    blok.classList.add('nv-skryto');
  }
}

function narisovatVklady() {
  const osnovnoy = $('nv-vklady-osn');
  const dopolnitelnyy = $('nv-vklady-dop');
  const detali = $('nv-vklady-detali');
  const stroka = (v, i) => `
    <div class="nv-vklad-row" data-idx="${i}">
      <label>Название
        <input type="text" data-k="nazv" data-i="${i}" maxlength="40" value="${esc(v.nazv)}">
      </label>
      <label>Проценты за год, руб.
        <input type="text" inputmode="decimal" data-k="summa" data-i="${i}" maxlength="20" value="${esc(v.summa)}">
      </label>
      <div class="nv-vklad-tip">
        <label style="flex:1;min-width:150px">Вид счёта
          <select data-k="tip" data-i="${i}">
            <option value="obychnyy"${v.tip === 'obychnyy' ? ' selected' : ''}>Обычный (входит в расчёт)</option>
            <option value="malo1"${v.tip === 'malo1' ? ' selected' : ''}>Ставка не больше 1% (не считается)</option>
            <option value="eskrou"${v.tip === 'eskrou' ? ' selected' : ''}>Счёт эскроу (не считается)</option>
          </select>
        </label>
        ${vklady.length > 1 ? `<button type="button" class="btn nv-ubrat" data-del="${i}">Убрать</button>` : ''}
      </div>
    </div>`;

  osnovnoy.innerHTML = vklady.slice(0, 3).map((v, i) => stroka(v, i)).join('');
  if (vklady.length > 3) {
    detali.classList.remove('nv-skryto');
    $('nv-vklady-schet').textContent = `Ещё вклады и счета (${vklady.length - 3})`;
    dopolnitelnyy.innerHTML = vklady.slice(3).map((v, j) => stroka(v, j + 3)).join('');
  } else {
    detali.classList.add('nv-skryto');
    dopolnitelnyy.innerHTML = '';
  }
  $('nv-dobavit').disabled = vklady.length >= MAX_VKLADOV;
}

function schitatPomoshchnik1() {
  const god = Number($('nv-god').value);
  const nerezident = $('nv-nerez').checked;
  let stavkaCbBp = null;
  if (god === 2027) {
    const bp = parseStavkaBp($('nv-cb-stavka').value);
    if (bp === null) {
      $('nv-otvet-1').innerHTML = '<p>Укажите ключевую ставку для 2027 года числом от 0 до 100 (например, 16 или 14,5).</p>';
      posledniyRaschet = null;
      return;
    }
    stavkaCbBp = bp;
  }

  const parsed = [];
  for (let i = 0; i < vklady.length; i++) {
    const v = vklady[i];
    const t = String(v.summa ?? '').trim();
    if (!t) {
      parsed.push({ nazv: v.nazv || `Вклад ${i + 1}`, procentyKop: 0n, tip: v.tip });
      continue;
    }
    const kop = parseRub(t);
    if (kop === null) {
      $('nv-otvet-1').innerHTML = `<p>Проверьте сумму процентов в строке «${esc(v.nazv || `Вклад ${i + 1}`)}»: введите число, копейки через запятую.</p>`;
      posledniyRaschet = null;
      return;
    }
    parsed.push({ nazv: v.nazv || `Вклад ${i + 1}`, procentyKop: kop, tip: v.tip });
  }

  const r = rasschitatNalog({ god, vklady: parsed, stavkaCbBp, nerezident });
  if (r.oshibka) {
    $('nv-otvet-1').innerHTML = `<p>${esc(r.oshibka)}</p>`;
    posledniyRaschet = null;
    return;
  }
  posledniyRaschet = r;

  const pred = r.predpolozhenie
    ? `<p class="nv-predpolozhenie">Для ${r.god} года ставка ${esc(r.stavkaCbText)} указана как предположение. Итоговое значение и порядок расчёта уточняются.</p>`
    : '';

  const shagi = [
    `Всего получено процентов = ${formatRub(r.vsegoKop)}`,
    ...(r.iskluchenoKop > 0n ? [`Исключено (ставка до 1% или эскроу) = ${formatRub(r.iskluchenoKop)}`] : []),
    `Учитывается в расчёте = ${formatRub(r.uchityvaetsyaKop)}`,
    `Не облагается (1\u00a0000\u00a0000 × ${r.stavkaCbText}) = ${formatRub(r.limitKop)}`,
    `Облагаемая сумма = ${formatRub(r.oblagaetsyaKop)}`,
  ];
  if (r.nerezident) {
    shagi.push(`Ставка для нерезидента 15%: ${formatRub(r.nalog15Kop, true, true)}`);
  } else if (r.nalog15Kop > 0n) {
    shagi.push(`По ставке 13% (до ${formatRub(r.porog15Kop)}): ${formatRub(r.nalog13Kop, true, true)}`);
    shagi.push(`По ставке 15% (свыше ${formatRub(r.porog15Kop)}): ${formatRub(r.nalog15Kop, true, true)}`);
  } else {
    shagi.push(`По ставке 13%: ${formatRub(r.nalog13Kop, true, true)}`);
  }
  shagi.push(`К уплате по уведомлению (до ${r.srokText}) = ${formatRub(r.nalogRubKop)}`);

  $('nv-otvet-1').innerHTML = `
    <p class="sk-itogo"><span>Налог к уплате =</span> <b id="nv-itog-1">${formatRub(r.nalogRubKop)}</b></p>
    <p class="sk-stroka">Срок уплаты: не позднее ${r.srokText}. Необлагаемый лимит: ${formatRub(r.limitKop)}</p>
    <ol class="sk-shagi">${shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    ${pred}`;
}

function schitatPomoshchnik2() {
  const summaKop = parseRub($('nv-v-summa').value);
  const stavkaBp = parseStavkaBp($('nv-v-stavka').value);
  const startDt = parseData($('nv-v-start').value);
  const endDt = parseData($('nv-v-end').value);
  const vyplata = $('nv-v-vyplata').value;

  if (summaKop === null || stavkaBp === null || !startDt || !endDt) {
    $('nv-otvet-2').innerHTML = '<p>Проверьте сумму, ставку и даты (в формате ДД.ММ.ГГГГ).</p>';
    return;
  }

  const r = rasschitatVklad({ summaKop, stavkaBp, dataStart: startDt, dataEnd: endDt, vyplata });
  if (r.oshibka) {
    $('nv-otvet-2').innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const poyasnenie = vyplata === 'konec'
    ? 'При выплате в конце срока вся сумма процентов попадает в один год – тот, когда деньги пришли на счёт.'
    : 'При ежемесячной выплате проценты делятся между годами по дате каждого начисления.';

  const strokiGod = r.poGodam
    .map((g) => `<tr><td>${g.god}</td><td class="nv-ch">${formatRub(g.summaKop)}</td></tr>`)
    .join('');

  const strokiVypl = r.vyplat
    .map((v) => `<tr><td>${v.data}</td><td class="nv-ch">${v.dney}\u00a0${slovoDney(v.dney)}</td><td class="nv-ch">${formatRub(v.summaKop)}</td></tr>`)
    .join('');

  $('nv-otvet-2').innerHTML = `
    <p class="sk-itogo"><span>Всего процентов ≈</span> <b>${formatRub(r.vsegoProcentovKop)}</b></p>
    <p class="sk-stroka">Срок: ${r.dneyVsego}\u00a0${slovoDney(r.dneyVsego)} (с ${r.dataStart} по ${r.dataEnd}). ${esc(poyasnenie)}</p>
    <table class="nv-tabl">
      <thead><tr><th>Год выплаты</th><th class="nv-ch">Проценты</th></tr></thead>
      <tbody>${strokiGod}</tbody>
    </table>
    <details class="nv-detali">
      <summary>График выплат (${r.vyplat.length})</summary>
      <table class="nv-tabl">
        <thead><tr><th>Дата</th><th class="nv-ch">Срок</th><th class="nv-ch">Сумма</th></tr></thead>
        <tbody>${strokiVypl}</tbody>
      </table>
    </details>`;
}

function schitatPomoshchnik3() {
  const summaKop = parseRub($('nv-s-summa').value);
  const stavkaBp = parseStavkaBp($('nv-s-stavka').value);
  const startDt = parseData($('nv-s-start').value);
  const endDt = parseData($('nv-s-end').value);
  const stavkaCb2027Bp = parseStavkaBp($('nv-cb-stavka').value) ?? 1600;

  if (summaKop === null || stavkaBp === null || !startDt || !endDt) {
    $('nv-otvet-3').innerHTML = '<p>Проверьте сумму, ставку и даты (в формате ДД.ММ.ГГГГ).</p>';
    return;
  }

  const r = sravnitVyplaty({ summaKop, stavkaBp, dataStart: startDt, dataEnd: endDt, stavkaCb2027Bp });
  if (r.oshibka) {
    $('nv-otvet-3').innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const strokiK = r.detalKonec
    .map((d) => `<tr><td>${d.god}</td><td class="nv-ch">${formatRub(d.procentyKop)}</td><td class="nv-ch">${formatRub(d.nalogRubKop)}</td></tr>`)
    .join('');
  const strokiM = r.detalMesyac
    .map((d) => `<tr><td>${d.god}</td><td class="nv-ch">${formatRub(d.procentyKop)}</td><td class="nv-ch">${formatRub(d.nalogRubKop)}</td></tr>`)
    .join('');

  const raznAbs = r.raznicaKop < 0n ? -r.raznicaKop : r.raznicaKop;
  const frazaRazn = r.raznicaKop === 0n
    ? 'Налог одинаковый в обоих вариантах.'
    : r.raznicaKop > 0n
      ? `При ежемесячной выплате налог меньше на ${formatRub(raznAbs)}`
      : `При выплате в конце срока налог меньше на ${formatRub(raznAbs)}`;

  $('nv-otvet-3').innerHTML = `
    <p class="sk-itogo"><span>Разница налога =</span> <b class="nv-raznica">${formatRub(raznAbs)}</b></p>
    <p class="sk-stroka">${esc(frazaRazn)}</p>
    <table class="nv-tabl">
      <thead><tr><th>Вариант</th><th class="nv-ch">Проценты</th><th class="nv-ch">Налог</th></tr></thead>
      <tbody>
        <tr><td>В конце срока</td><td class="nv-ch">${formatRub(r.vkladKonec.vsegoProcentovKop)}</td><td class="nv-ch">${formatRub(r.nalogKonecKop)}</td></tr>
        <tr><td>Каждый месяц</td><td class="nv-ch">${formatRub(r.vkladMesyac.vsegoProcentovKop)}</td><td class="nv-ch">${formatRub(r.nalogMesyacKop)}</td></tr>
      </tbody>
    </table>
    <details class="nv-detali">
      <summary>Разбивка по годам</summary>
      <p style="margin:6px 0 4px"><b>В конце срока</b></p>
      <table class="nv-tabl"><thead><tr><th>Год</th><th class="nv-ch">Проценты</th><th class="nv-ch">Налог</th></tr></thead><tbody>${strokiK}</tbody></table>
      <p style="margin:10px 0 4px"><b>Каждый месяц</b></p>
      <table class="nv-tabl"><thead><tr><th>Год</th><th class="nv-ch">Проценты</th><th class="nv-ch">Налог</th></tr></thead><tbody>${strokiM}</tbody></table>
    </details>`;
}

function schitatPomoshchnik4() {
  const god = Number($('nv-d-god').value);
  const p1 = parseRub($('nv-d-1').value);
  const p2 = parseRub($('nv-d-2').value);
  const rez = $('nv-d-vid').value;
  if (p1 === null || p2 === null) {
    $('nv-otvet-4').innerHTML = '<p>Введите суммы процентов числами.</p>';
    return;
  }
  const kto2 = rez === 'rebenok' ? 'Ребёнок' : 'Второй взрослый';
  const r = rasschitatNaDvoih({
    god,
    procenty1Kop: p1,
    procenty2Kop: p2,
    imya1: rez === 'rebenok' ? 'Родитель' : 'Первый взрослый',
    imya2: kto2,
  });
  if (r.oshibka) {
    $('nv-otvet-4').innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }

  const poyasnenie = rez === 'rebenok'
    ? 'Если вклад открыт на имя ребёнка, доход и необлагаемый лимит относятся к ребёнку. Налог по уведомлению за несовершеннолетнего платят родители.'
    : 'При отдельных договорах на двух взрослых у каждого свой необлагаемый лимит за год.';

  $('nv-otvet-4').innerHTML = `
    <p class="sk-itogo"><span>Разница налога =</span> <b>${formatRub(r.raznicaKop)}</b></p>
    <p class="sk-stroka">${esc(poyasnenie)}</p>
    <table class="nv-tabl">
      <thead><tr><th>Вариант</th><th class="nv-ch">Лимит</th><th class="nv-ch">Налог</th></tr></thead>
      <tbody>
        <tr><td>Всё на одном договоре</td><td class="nv-ch">${formatRub(r.vmeste.limitKop)}</td><td class="nv-ch">${formatRub(r.vmeste.nalogRubKop)}</td></tr>
        <tr><td>Раздельно (два владельца)</td><td class="nv-ch">по ${formatRub(r.r1.limitKop)}</td><td class="nv-ch">${formatRub(r.nalogRazdelnoKop)}</td></tr>
      </tbody>
    </table>
    <p class="sk-stroka" style="margin-top:8px">Первый: ${formatRub(r.r1.nalogRubKop)} ${esc(kto2)}: ${formatRub(r.r2.nalogRubKop)}</p>`;
}

/** Сборка бланка расчёта в PDF прямо в браузере (с PT Sans). */
async function skachatPdf() {
  if (!posledniyRaschet) {
    $('nv-pdf-status').textContent = 'Сначала исправьте данные в расчёте.';
    return;
  }
  const btn = $('nv-pdf-btn');
  const st = $('nv-pdf-status');
  btn.disabled = true;
  st.textContent = 'Собираю PDF…';
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((q) => q.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((q) => q.arrayBuffer()),
    ]);
    const r = posledniyRaschet;
    const parts = [
      { t: `Расчёт налога на проценты по вкладам за ${r.god} год`, x: 105, y: 20, size: 6.6, zhirno: true },
      { t: `Дата данных: ${DATA_OBNOVLENIYA}. Срок уплаты: ${r.srokText}.`, x: 105, y: 27, size: 4, c: '#555555' },
      { d: 'M12 34H198', m: [0, 0, 1], stroke: '#222222', lw: 0.4 },
      { t: `Статус: ${r.nerezident ? 'нерезидент (15%)' : 'резидент РФ (13% / 15%)'}`, x: 12, y: 43, size: 4.5, sleva: true },
      { t: `Ключевая ставка ЦБ: ${r.stavkaCbText}${r.predpolozhenie ? ' (пока предположение)' : ''}`, x: 12, y: 51, size: 4.5, sleva: true },
      { t: `Необлагаемый лимит: ${formatRub(r.limitKop)}`, x: 12, y: 59, size: 4.5, sleva: true, zhirno: true },
    ];
    let y = 72;
    parts.push({ t: 'Вклады и счета:', x: 12, y, size: 4.8, sleva: true, zhirno: true });
    y += 8;
    for (const s of r.stroki.slice(0, 20)) {
      const tipT = s.tip === 'malo1' ? ' (ставка до 1%)' : s.tip === 'eskrou' ? ' (эскроу)' : '';
      parts.push({ t: `${s.nazv}${tipT}`, x: 14, y, size: 4.2, sleva: true });
      parts.push({ t: formatRub(s.procentyKop), x: 148, y, size: 4.2, sleva: true });
      y += 6.5;
      if (y > 220) break;
    }
    y += 4;
    parts.push({ d: `M12 ${y}H198`, m: [0, 0, 1], stroke: '#222222', lw: 0.35 });
    y += 9;
    const itogi = [
      ['Всего процентов:', formatRub(r.vsegoKop)],
      ['Исключено (до 1% или эскроу):', formatRub(r.iskluchenoKop)],
      ['Учитывается в расчёте:', formatRub(r.uchityvaetsyaKop)],
      ['Не облагается налогом:', formatRub(r.limitKop)],
      ['Облагаемая сумма:', formatRub(r.oblagaetsyaKop)],
      ['Налог к уплате:', formatRub(r.nalogRubKop)],
    ];
    for (const [k, v] of itogi) {
      const zh = k === 'Налог к уплате:';
      parts.push({ t: k, x: 12, y, size: zh ? 5.2 : 4.5, sleva: true, zhirno: zh });
      parts.push({ t: v, x: 132, y, size: zh ? 5.2 : 4.5, sleva: true, zhirno: zh, ...(zh ? { c: '#b30062' } : {}) });
      y += zh ? 9 : 7;
    }
    const bytes = await listyPdf([parts], [new Uint8Array(reg), new Uint8Array(bold)], `Налог на вклады ${r.god}`);
    savePdf(bytes, `nalog-na-vklady-${r.god}.pdf`, btn);
    st.textContent = 'Готово.';
  } catch {
    st.textContent = 'Не удалось собрать PDF. Попробуйте обновить страницу.';
  } finally {
    btn.disabled = false;
  }
}

// Инициализация
const dat = $('nv-data-obnov');
if (dat) dat.textContent = DATA_OBNOVLENIYA;

$('nv-god').addEventListener('change', () => { schitaem('nalvkl'); pokazatStavku2027(); schitatPomoshchnik1(); });
$('nv-cb-stavka').addEventListener('input', () => { schitaem('nalvkl'); schitatPomoshchnik1(); });
$('nv-nerez').addEventListener('change', () => { schitaem('nalvkl'); schitatPomoshchnik1(); });

const delegirovat = (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.k !== undefined) {
    const i = Number(el.dataset.i);
    vklady[i][el.dataset.k] = el.value;
    schitaem('nalvkl');
    schitatPomoshchnik1();
  }
};
$('nv-vklady-osn').addEventListener('input', delegirovat);
$('nv-vklady-osn').addEventListener('change', delegirovat);
$('nv-vklady-dop').addEventListener('input', delegirovat);
$('nv-vklady-dop').addEventListener('change', delegirovat);

const udalit = (e) => {
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  const i = Number(btn.dataset.del);
  vklady.splice(i, 1);
  schitaem('nalvkl');
  narisovatVklady();
  schitatPomoshchnik1();
};
$('nv-vklady-osn').addEventListener('click', udalit);
$('nv-vklady-dop').addEventListener('click', udalit);

$('nv-dobavit').addEventListener('click', () => {
  if (vklady.length >= MAX_VKLADOV) return;
  vklady.push({ nazv: `Вклад ${vklady.length + 1}`, summa: '', tip: 'obychnyy' });
  schitaem('nalvkl');
  narisovatVklady();
  if (vklady.length > 3) $('nv-vklady-detali').open = true;
  schitatPomoshchnik1();
});

$('nv-pdf-btn').addEventListener('click', () => { schitaem('nalvkl'); skachatPdf(); });

for (const id of ['nv-v-summa', 'nv-v-stavka', 'nv-v-start', 'nv-v-end', 'nv-v-vyplata']) {
  $(id).addEventListener('input', () => { schitaem('nalvkl'); schitatPomoshchnik2(); });
  $(id).addEventListener('change', () => { schitaem('nalvkl'); schitatPomoshchnik2(); });
}
for (const id of ['nv-s-summa', 'nv-s-stavka', 'nv-s-start', 'nv-s-end']) {
  $(id).addEventListener('input', () => { schitaem('nalvkl'); schitatPomoshchnik3(); });
  $(id).addEventListener('change', () => { schitaem('nalvkl'); schitatPomoshchnik3(); });
}
for (const id of ['nv-d-god', 'nv-d-vid', 'nv-d-1', 'nv-d-2']) {
  $(id).addEventListener('input', () => { schitaem('nalvkl'); schitatPomoshchnik4(); });
  $(id).addEventListener('change', () => { schitaem('nalvkl'); schitatPomoshchnik4(); });
}

pokazatStavku2027();
narisovatVklady();
schitatPomoshchnik1();
schitatPomoshchnik2();
schitatPomoshchnik3();
schitatPomoshchnik4();
gotovo('nalvkl');
