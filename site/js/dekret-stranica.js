// Страница «Калькулятор декретных 2026–2027».
import {
  BAZY_KOP,
  DATA_OBNOVLENIYA,
  MROT_KOP,
  UHOD_MIN_FIKS_KOP,
  calcBir,
  calcDaty,
  calcUhod,
  calcZamena,
  formatDaty,
  formatDatySlovom,
  formatRub,
  formatRubKratko,
  razborDaty,
  razborDeneg,
  razborDney,
  razborKoef,
  sklon,
} from './engine/dekret.js';
import { esc } from './engine/schet.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';

const $ = (id) => document.getElementById(id);
const kor = $('dekret');

let posledniyRaschet = null;
let shriftyPromise = null;

function poluchitShrifty() {
  if (!shriftyPromise) {
    shriftyPromise = Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
    ]);
  }
  return shriftyPromise;
}

function tekstDlyaPdf(r) {
  const linii = [
    { t: 'Расчёт пособия по беременности и родам', x: 105, y: 20, size: 6.4 },
    { t: `Дата обновления норм: ${DATA_OBNOVLENIYA}`, x: 105, y: 27, size: 4, c: '#444444' },
    { d: 'M12 32H198', m: [0, 0, 1], stroke: '#222222', lw: 0.4 },
    { t: `Период отпуска: ${formatDaty(r.dataNachala)} – ${formatDaty(r.dataKonca)} (${r.dniOtpuska} ${sklon(r.dniOtpuska, 'день', 'дня', 'дней')})`, x: 12, y: 44, size: 4.5, sleva: true },
    { t: `Расчётные годы: ${r.god1} и ${r.god2} (${r.dniRasch} дн., исключено ${r.isklDni} дн.)`, x: 12, y: 52, size: 4.5, sleva: true },
    { t: `Заработок за ${r.god1} г.: ${formatRub(r.dohod1Kop)} (учтено ${formatRub(r.uchen1Kop)})`, x: 12, y: 60, size: 4.5, sleva: true },
    { t: `Заработок за ${r.god2} г.: ${formatRub(r.dohod2Kop)} (учтено ${formatRub(r.uchen2Kop)})`, x: 12, y: 68, size: 4.5, sleva: true },
    { t: `Средний дневной заработок: ${formatRub(r.sdzItogKop)}`, x: 12, y: 78, size: 4.8, sleva: true, zhirno: true },
    { t: `Минимум за ${r.dniOtpuska} дн.: ${formatRub(r.minSummaKop)}`, x: 12, y: 86, size: 4.3, sleva: true },
    { t: `Максимум за ${r.dniOtpuska} дн.: ${formatRub(r.maxSummaKop)}`, x: 12, y: 94, size: 4.3, sleva: true },
    { d: 'M12 103H198V122H12Z', m: [0, 0, 1], fill: '#fff3c9', stroke: '#222222', lw: 0.4 },
    { t: `Итого пособие: ${formatRub(r.summaKop)}`, x: 105, y: 115, size: 6.8, zhirno: true },
    { t: 'Шаги расчёта:', x: 12, y: 134, size: 4.8, sleva: true, zhirno: true, c: '#b30062' },
  ];
  let y = 143;
  r.shagi.forEach((s, i) => {
    const chist = s;
    const slova = `${i + 1}. ${chist}`.split(' ');
    let stroka = '';
    for (const sl of slova) {
      const proba = stroka ? `${stroka} ${sl}` : sl;
      if (proba.length > 74 && stroka) {
        linii.push({ t: stroka, x: 12, y, size: 4.1, sleva: true });
        y += 6.2;
        stroka = sl;
      } else {
        stroka = proba;
      }
    }
    if (stroka) {
      linii.push({ t: stroka, x: 12, y, size: 4.1, sleva: true });
      y += 7.5;
    }
  });
  linii.push({ t: 'Пособие не облагается НДФЛ и приходит одной суммой.', x: 12, y: Math.min(276, Math.max(y + 8, 250)), size: 4, sleva: true, c: '#444444' });
  linii.push({ t: 'Нормы проверены по данным ФНС России и СФР.', x: 12, y: Math.min(282, Math.max(y + 14, 256)), size: 3.8, sleva: true, c: '#666666' });
  return linii;
}

function obnovitBir() {
  const dt = razborDaty($('dk-data').value);
  const out = $('dk-otvet-bir');
  const btnPdf = $('dk-pdf');
  if (!dt) {
    out.innerHTML = '<p class="dk-osh">Укажите корректную дату начала отпуска (например, 15.01.2027).</p>';
    btnPdf.disabled = true;
    posledniyRaschet = null;
    return;
  }
  const g1 = dt.getUTCFullYear() - 2;
  const g2 = dt.getUTCFullYear() - 1;
  $('dk-lbl-d1').textContent = `Заработок за ${g1} год, руб.`;
  $('dk-lbl-d2').textContent = `Заработок за ${g2} год, руб.`;

  const d1 = razborDeneg($('dk-d1').value);
  const d2 = razborDeneg($('dk-d2').value);
  const iskl = razborDney($('dk-iskl').value);
  const rk = razborKoef($('dk-rk').value);
  const dni = Number($('dk-dni').value);
  const stazh = $('dk-stazh').checked;

  if (d1 === null || d2 === null) {
    out.innerHTML = '<p class="dk-osh">Введите заработок числом (например, 900 000 или 1 250 500,50).</p>';
    btnPdf.disabled = true;
    return;
  }
  if (iskl === null) {
    out.innerHTML = '<p class="dk-osh">Число исключаемых дней должно быть целым (от 0 до 729).</p>';
    btnPdf.disabled = true;
    return;
  }
  if (rk === null) {
    out.innerHTML = '<p class="dk-osh">Районный коэффициент укажите от 1,0 до 3,0 (например, 1,2).</p>';
    btnPdf.disabled = true;
    return;
  }

  const r = calcBir({
    dataNachala: dt,
    dohod1Kop: d1,
    dohod2Kop: d2,
    isklDni: iskl,
    dniOtpuska: dni,
    stazhMenshe6: stazh,
    rkTys: rk,
  });

  if (r.oshibka) {
    out.innerHTML = `<p class="dk-osh">${esc(r.oshibka)}</p>`;
    btnPdf.disabled = true;
    posledniyRaschet = null;
    return;
  }

  posledniyRaschet = r;
  btnPdf.disabled = false;

  const znakSdz = r.prichina === 'fakt' ? '≈' : '=';
  out.innerHTML = `
    <p class="sk-itogo"><span>К выплате за ${r.dniOtpuska}\u00a0${sklon(r.dniOtpuska, 'день', 'дня', 'дней')}:</span> <b>${esc(formatRub(r.summaKop))}</b></p>
    <p class="sk-stroka">Отпуск: ${formatDaty(r.dataNachala)} – ${formatDaty(r.dataKonca)}. Средний дневной заработок ${znakSdz}\u00a0<b>${esc(formatRub(r.sdzItogKop))}</b></p>
    <p class="sk-stroka">Границы для ${r.dniOtpuska}\u00a0дн. (${r.godNachala}\u00a0г.): минимум\u00a0${esc(formatRub(r.minSummaKop))}, максимум\u00a0${esc(formatRub(r.maxSummaKop))}</p>
    <details>
      <summary>Показать подробный расчёт</summary>
      <ol class="sk-shagi">${r.shagi.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    </details>
  `;
}

function obnovitZamena() {
  const out = $('dk-otvet-zam');
  const dt = razborDaty($('dk-z-data').value);
  const s1 = razborDeneg($('dk-z-s1').value);
  const s2 = razborDeneg($('dk-z-s2').value);
  const isklS = razborDney($('dk-z-is').value);
  const a1 = razborDeneg($('dk-z-a1').value);
  const a2 = razborDeneg($('dk-z-a2').value);
  const isklA = razborDney($('dk-z-ia').value);
  const altG1 = Number($('dk-z-g1').value);
  const altG2 = Number($('dk-z-g2').value);
  const dni = Number($('dk-dni').value);

  if (!dt || s1 === null || s2 === null || a1 === null || a2 === null || isklS === null || isklA === null) {
    out.innerHTML = '<p class="dk-osh">Проверьте дату и суммы заработка в полях замены лет.</p>';
    return;
  }
  const r = calcZamena({
    dataNachala: dt,
    dohodStd1Kop: s1,
    dohodStd2Kop: s2,
    isklStd: isklS,
    altGod1: altG1,
    altGod2: altG2,
    dohodAlt1Kop: a1,
    dohodAlt2Kop: a2,
    isklAlt: isklA,
    dniOtpuska: dni,
  });
  if (r.oshibka) {
    out.innerHTML = `<p class="dk-osh">${esc(r.oshibka)}</p>`;
    return;
  }
  const itog = r.vygodno
    ? `Выгоднее заменить на ${altG1} и ${altG2} годы: прибавка <b>${esc(formatRub(r.raznicaKop))}</b>`
    : r.raznicaKop < 0n
      ? `Выгоднее оставить обычные ${r.std.god1} и ${r.std.god2} годы: разница <b>${esc(formatRub(-r.raznicaKop))}</b>`
      : 'Оба варианта дают одинаковую сумму.';
  out.innerHTML = `
    <p class="sk-itogo"><span>${itog}</span></p>
    <p class="sk-stroka">Обычные (${r.std.god1}, ${r.std.god2}): <b>${esc(formatRub(r.std.summaKop))}</b> (пределы ${esc(formatRubKratko(BAZY_KOP[r.std.god1]))} и ${esc(formatRubKratko(BAZY_KOP[r.std.god2]))})</p>
    <p class="sk-stroka">После замены (${altG1}, ${altG2}): <b>${esc(formatRub(r.alt.summaKop))}</b> (пределы ${esc(formatRubKratko(BAZY_KOP[altG1]))} и ${esc(formatRubKratko(BAZY_KOP[altG2]))})</p>
  `;
}

function obnovitUhod() {
  const out = $('dk-otvet-uhod');
  const god = Number($('dk-u-god').value);
  const d1 = razborDeneg($('dk-u-d1').value);
  const d2 = razborDeneg($('dk-u-d2').value);
  const iskl = razborDney($('dk-u-iskl').value);
  const rk = razborKoef($('dk-u-rk').value);
  const fiksInput = $('dk-u-fiks').value.trim();
  const fiks = fiksInput ? razborDeneg(fiksInput) : null;

  $('dk-u-fiks-wrap').hidden = UHOD_MIN_FIKS_KOP[god] !== null;

  if (d1 === null || d2 === null || iskl === null || rk === null || (fiksInput && fiks === null)) {
    out.innerHTML = '<p class="dk-osh">Проверьте суммы дохода, исключаемые дни и районный коэффициент.</p>';
    return;
  }
  const r = calcUhod({ god, dohod1Kop: d1, dohod2Kop: d2, isklDni: iskl, rkTys: rk, fiksMinKop: fiks });
  if (r.oshibka) {
    out.innerHTML = `<p class="dk-osh">${esc(r.oshibka)}</p>`;
    return;
  }
  const note = r.prichina === 'min'
    ? 'применён минимум'
    : r.prichina === 'max'
      ? 'применён максимум'
      : '40\u00a0% от среднего заработка';
  const fiksText = god === 2027 && !fiksInput
    ? ' (индексация с 01.02.2027 ещё не утверждена, учтён минимум от МРОТ)'
    : '';
  out.innerHTML = `
    <p class="sk-itogo"><span>В месяц:</span> <b>${esc(formatRub(r.itogMesKop))}</b></p>
    <p class="sk-stroka">${esc(note)}${esc(fiksText)}. Границы ${god}\u00a0г.: от\u00a0${esc(formatRub(r.minMesKop))} до\u00a0${esc(formatRub(r.maxMesKop))}</p>
    <p class="sk-stroka">Расчёт: ${esc(formatRub(r.sdzFaktKop))}\u00a0·\u00a030,4\u00a0·\u00a00,4 ≈\u00a0${esc(formatRub(r.faktMesKop))}</p>
  `;
}

function obnovitDaty() {
  const out = $('dk-otvet-daty');
  const pdr = razborDaty($('dk-pdr').value);
  const dni = Number($('dk-daty-dni').value);
  if (!pdr) {
    out.innerHTML = '<p class="dk-osh">Укажите предполагаемую дату родов.</p>';
    return;
  }
  const r = calcDaty({ pdr, dniOtpuska: dni });
  if (r.oshibka) {
    out.innerHTML = `<p class="dk-osh">${esc(r.oshibka)}</p>`;
    return;
  }
  out.innerHTML = `
    <p class="sk-itogo"><span>Начало отпуска:</span> <b>${formatDatySlovom(r.nachalo)}</b></p>
    <p class="sk-stroka">Окончание (${r.srok.dni}\u00a0дн.): <b>${formatDatySlovom(r.konets)}</b></p>
    <p class="sk-stroka">Отпуск по уходу до 1,5 лет начинается: ${formatDatySlovom(r.uhodNachalo)}</p>
    <p class="sk-stroka">Крайний срок обращения за пособием по БиР: ${formatDatySlovom(r.krayniySrok)}</p>
  `;
}

function obnovitVse() {
  obnovitBir();
  obnovitZamena();
  obnovitUhod();
  obnovitDaty();
}

kor.addEventListener('input', () => {
  schitaem('dekret');
  obnovitVse();
});
kor.addEventListener('change', () => {
  schitaem('dekret');
  obnovitVse();
});

$('dk-pdf').addEventListener('click', async () => {
  if (!posledniyRaschet) return;
  const btn = $('dk-pdf');
  btn.disabled = true;
  const old = btn.textContent;
  btn.textContent = 'Собираем PDF...';
  try {
    const shrifty = await poluchitShrifty();
    const bytes = await listyPdf([tekstDlyaPdf(posledniyRaschet)], shrifty, 'Расчёт декретных');
    savePdf(bytes, 'raschet-dekretnyh.pdf', btn);
  } catch {
    $('dk-pdf-msg').textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.';
  } finally {
    btn.textContent = old;
    btn.disabled = !posledniyRaschet;
  }
});

// Подсказка МРОТ в таблице не перезаписывается; первичный расчёт сразу при открытии
obnovitVse();
gotovo('dekret');
