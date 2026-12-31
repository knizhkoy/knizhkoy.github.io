// Страница «Калькулятор стажа»: периоды работы, пересечения, итоговый стаж и выгрузка PDF.
import { esc } from './engine/schet.js';
import {
  formatDaty,
  formatSroka,
  isoDaty,
  MAKS_STROK,
  poschitatStazh,
  primerPeriody,
  svodkaDlaPdf,
} from './engine/stazh.js';
import { listyPdf } from './engine/list-pdf.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const segodnyaIso = () => {
  const d = new Date();
  return isoDaty({ g: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() });
};

const sostoyanie = primerPeriody().map((p) => ({ ...p }));
const kontStroki = $('st-stroki');
const kontOtvet = $('st-otvet');
const btnDob = $('st-dobavit');
const btnPdf = $('st-pdf');
const statusPdf = $('st-pdf-status');

let posledniyRaschet = null;
let shriftyKesh = null;

function narisovatStroki() {
  kontStroki.innerHTML = sostoyanie.map((p, i) => `
    <div class="st-ryad" data-idx="${i}">
      <div class="st-shapka">
        <span>Период ${i + 1}</span>
        ${sostoyanie.length > 1 ? `<button type="button" class="btn st-ubrat" data-ubrat="${i}">Убрать</button>` : ''}
      </div>
      <div class="st-mesto">
        <label for="st-m-${i}">Место работы (необязательно)</label>
        <input id="st-m-${i}" data-pole="mesto" data-idx="${i}" type="text" maxlength="60" placeholder="Например, ООО «Рассвет»" value="${esc(p.mesto)}" autocomplete="off">
      </div>
      <div class="st-daty">
        <div>
          <label for="st-s-${i}">Приём</label>
          <input id="st-s-${i}" data-pole="nachalo" data-idx="${i}" type="date" value="${esc(p.nachalo)}">
        </div>
        <div>
          <label for="st-k-${i}">Увольнение</label>
          <input id="st-k-${i}" data-pole="konec" data-idx="${i}" type="date" value="${esc(p.seychas ? segodnyaIso() : p.konec)}"${p.seychas ? ' disabled' : ''}>
        </div>
      </div>
      <div class="st-niz">
        <label class="st-gal"><input id="st-c-${i}" data-pole="seychas" data-idx="${i}" type="checkbox"${p.seychas ? ' checked' : ''}> работаю сейчас</label>
        <span class="st-dlit" id="st-d-${i}">–</span>
      </div>
      <p class="st-err" id="st-e-${i}" hidden></p>
    </div>`).join('');
  btnDob.disabled = sostoyanie.length >= MAKS_STROK;
  pereschitat();
}

function pereschitat() {
  const seg = segodnyaIso();
  const res = poschitatStazh(sostoyanie, seg);
  posledniyRaschet = res;

  res.stroki.forEach((st, i) => {
    const ryad = kontStroki.querySelector(`[data-idx="${i}"]`);
    const dlit = $(`st-d-${i}`);
    const err = $(`st-e-${i}`);
    if (!ryad || !dlit || !err) return;

    ryad.classList.toggle('st-oshibka', !st.pustaya && !st.ok);
    ryad.classList.toggle('st-peresek', st.ok && st.peresekaetsya.length > 0);
    dlit.textContent = st.ok ? formatSroka(st.srok, true) : '–';

    if (!st.pustaya && st.oshibka) {
      err.textContent = st.oshibka;
      err.hidden = false;
    } else if (st.ok && st.peresekaetsya.length > 0) {
      err.textContent = `Пересекается со строкой ${st.peresekaetsya.join(', ')}. Общие дни посчитаны один раз.`;
      err.hidden = false;
    } else {
      err.textContent = '';
      err.hidden = true;
    }
  });

  if (!res.godnyeCount) {
    kontOtvet.innerHTML = '<p>Укажите хотя бы один период работы с датами приёма и увольнения.</p>';
    btnPdf.disabled = true;
    return;
  }

  btnPdf.disabled = false;
  const predupr = res.estPeresechenie
    ? `<p class="st-warn">Найдено пересечение периодов (${res.peresecheniya.map(([a, b]) => `строки ${a} и ${b}`).join(', ')}). Совпадающие дни учтены один раз.</p>`
    : '';
  const shagiHtml = res.shagi.length
    ? `<details><summary>Как получился итог</summary><ol class="sk-shagi">${res.shagi.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></details>`
    : '';

  kontOtvet.innerHTML = `
    <p class="sk-itogo"><span>Общий стаж на ${esc(res.segodnya)}</span> <b id="st-itog">${formatSroka(res.itogo)}</b></p>
    <p>Всего календарных дней с учётом дня увольнения: <b>${res.itogoDney}</b>.</p>
    ${predupr}
    ${shagiHtml}`;
}

kontStroki.addEventListener('input', (e) => {
  const el = e.target;
  const idx = Number(el.dataset.idx);
  const pole = el.dataset.pole;
  if (Number.isNaN(idx) || !pole) return;
  schitaem('stazh');
  if (pole === 'seychas') {
    sostoyanie[idx].seychas = el.checked;
    const konecPole = $(`st-k-${idx}`);
    if (konecPole) {
      konecPole.disabled = el.checked;
      if (el.checked) konecPole.value = segodnyaIso();
      else konecPole.value = sostoyanie[idx].konec;
    }
  } else {
    sostoyanie[idx][pole] = el.value;
  }
  pereschitat();
});

kontStroki.addEventListener('change', (e) => {
  if (e.target.dataset.pole === 'seychas') {
    schitaem('stazh');
    const idx = Number(e.target.dataset.idx);
    sostoyanie[idx].seychas = e.target.checked;
    const konecPole = $(`st-k-${idx}`);
    if (konecPole) {
      konecPole.disabled = e.target.checked;
      if (e.target.checked) konecPole.value = segodnyaIso();
      else konecPole.value = sostoyanie[idx].konec;
    }
    pereschitat();
  }
});

kontStroki.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-ubrat]');
  if (!btn) return;
  schitaem('stazh');
  const idx = Number(btn.dataset.ubrat);
  if (sostoyanie.length > 1) {
    sostoyanie.splice(idx, 1);
    narisovatStroki();
  }
});

btnDob.addEventListener('click', () => {
  if (sostoyanie.length >= MAKS_STROK) return;
  schitaem('stazh');
  sostoyanie.push({ mesto: '', nachalo: '', konec: '', seychas: false });
  narisovatStroki();
});

async function zagruzitShrifty() {
  if (shriftyKesh) return shriftyKesh;
  const [reg, bold] = await Promise.all([
    fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
    fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
  ]);
  shriftyKesh = [reg, bold];
  return shriftyKesh;
}

function sobratListPdf(res) {
  const chasti = [];
  const T = (t, x, y, size, o = {}) => chasti.push({ t: String(t), x, y, size, ...o });
  const L = (x1, y1, x2, y2, lw = 0.3, c = '#222222') => chasti.push({ d: `M${x1} ${y1}L${x2} ${y2}`, m: [0, 0, 1], stroke: c, lw });
  const P = (x, y, w, h, fill) => chasti.push({ d: `M${x} ${y}h${w}v${h}h${-w}Z`, m: [0, 0, 1], fill });

  T('Расчёт стажа по периодам работы', 105, 18, 7.2);
  T(`Дата расчёта: ${res.segodnya}`, 105, 25, 4.2, { c: '#444444' });

  const stroki = svodkaDlaPdf(res);
  const shir = [12, 68, 60, 46];
  const x0 = 12;
  let y = 33;
  const W = shir.reduce((a, b) => a + b, 0);

  stroki.forEach((row, i) => {
    const h = i === 0 ? 9 : 8;
    if (i === 0) P(x0, y, W, h, '#ffe27a');
    else if (i % 2 === 0) P(x0, y, W, h, '#f6f3e8');
    let x = x0;
    row.forEach((val, j) => {
      const lev = i > 0 && j === 1;
      const txt = String(val).slice(0, j === 1 ? 30 : 32);
      T(txt, lev ? x + 2 : x + shir[j] / 2, y + h / 2 + 1.4, i === 0 ? 3.8 : 3.9, lev ? { sleva: true } : {});
      x += shir[j];
    });
    L(x0, y, x0 + W, y, i < 2 ? 0.5 : 0.25);
    y += h;
  });
  L(x0, y, x0 + W, y, 0.5);
  let x = x0;
  for (const w of [...shir, 0]) {
    L(x, 33, x, y, 0.25);
    x += w;
  }

  y += 10;
  T(`Итого: ${formatSroka(res.itogo)} (${res.itogoDney} дн.)`, 12, y, 5.2, { sleva: true, zhirno: true, c: '#b30062' });
  y += 7;
  if (res.estPeresechenie) {
    T('Обнаружены пересечения периодов: совпадающие дни учтены один раз.', 12, y, 4, { sleva: true, c: '#b36b00' });
    y += 6;
  }
  T('Правило: день увольнения входит; каждые 30 дней = 1 месяц, 12 месяцев = 1 год.', 12, y, 3.9, { sleva: true, c: '#444444' });
  return chasti;
}

btnPdf.addEventListener('click', async () => {
  if (!posledniyRaschet || !posledniyRaschet.godnyeCount) return;
  schitaem('stazh');
  statusPdf.textContent = 'Собираем PDF...';
  btnPdf.disabled = true;
  try {
    const shrifty = await zagruzitShrifty();
    const list = sobratListPdf(posledniyRaschet);
    const bytes = await listyPdf([list], shrifty, 'Расчёт стажа');
    savePdf(bytes, 'raschet-stazha.pdf', btnPdf);
    statusPdf.textContent = '';
  } catch {
    statusPdf.textContent = 'Не удалось собрать PDF. Попробуйте ещё раз.';
  } finally {
    btnPdf.disabled = !posledniyRaschet.godnyeCount;
  }
});

narisovatStroki();
gotovo('stazh');
