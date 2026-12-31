// Страница «Калькулятор ИМТ»: взрослые (ВОЗ), дети 5–19 лет (кривые ВОЗ 2007), дневник в памяти и выбор роста для таблицы.
import {
  adultBmi,
  adultScaleSvg,
  childBmi,
  childCurveSvg,
  DETI_NOT,
  diaryChartSvg,
  fmt,
  formatRusDate,
  parseRusDate,
  razobratChislo,
  VRACH_NOT,
} from './engine/imt.js';
import { esc } from './engine/schet.js';
import { gotovo, schitaem } from './engine/zadachka.js';
import { listyPdf } from './engine/list-pdf.js';
import { savePdf } from './save-pdf.js';

const $ = (id) => document.getElementById(id);
const shagiHtml = (a) => `<ol class="sk-shagi">${a.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`;

/* ---------- 1. Взрослые ---------- */
function obnovitVzroslyy() {
  const box = $('im-otvet');
  const r = adultBmi($('im-rost').value, $('im-ves').value);
  if (r.oshibka) {
    box.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const vrach = r.vrach ? `<p class="im-vrach">${VRACH_NOT}</p>` : '';
  box.innerHTML = `<p class="sk-itogo"><span>ИМТ</span> <b id="im-itog">${r.imtStr}</b> <span>кг/м²</span></p>
<p class="im-kateg" id="im-kateg" style="border-left-color:${r.cvet}">${esc(r.kateg)} (${esc(r.korotko)})</p>
${adultScaleSvg(r.imt)}
<p>Обычный диапазон веса для роста ${fmt(r.rost, r.rost % 1 ? 1 : 0)} см: <b>${r.vesMinStr}–${r.vesMaxStr} кг</b>.</p>
${vrach}
${shagiHtml(r.shagi)}
<p class="hint">При беременности, у спортсменов с развитой мускулатурой и у пожилых людей эта формула не подходит.</p>`;
}

/* ---------- 2. Дети и подростки 5–19 лет ---------- */
function obnovitDeti() {
  const box = $('im-dotvet');
  const r = childBmi($('im-pol').value, $('im-drog').value, $('im-dizm').value, $('im-drost').value, $('im-dves').value);
  if (r.oshibka) {
    box.innerHTML = `<p>${esc(r.oshibka)}</p>`;
    return;
  }
  const vrach = r.vrach ? `<p class="im-vrach">${VRACH_NOT}</p>` : '';
  box.innerHTML = `<p class="sk-itogo"><span>ИМТ</span> <b id="im-ditog">${r.imtStr}</b> <span>кг/м² · z = ${r.zStr} · ${r.percStr}%</span></p>
<p class="im-kateg" id="im-dkateg">${esc(r.kateg)}</p>
${childCurveSvg(r.pol, r.mes, r.imt)}
<p>${DETI_NOT}</p>
${vrach}
${shagiHtml(r.shagi)}`;
}

/* ---------- 3. Таблица по росту (телефон) ---------- */
const VESA_TAB = [45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120];
function obnovitTablicu() {
  const sel = $('im-tab-rost');
  const tbody = $('im-tab-telo');
  if (!sel || !tbody) return;
  const rost = Number(sel.value) || 170;
  tbody.innerHTML = VESA_TAB.map((ves) => {
    const r = adultBmi(rost, ves);
    return `<tr><td>${ves} кг</td><td>${r.imtStr}</td></tr>`;
  }).join('');
}

/* ---------- 4. Дневник (только в памяти страницы) ---------- */
const MAKS_ZAP = 24;
const dnevnik = [];

function risovatDnevnik() {
  const list = $('im-j-list');
  const graf = $('im-j-grafik');
  const info = $('im-j-info');
  if (!dnevnik.length) {
    list.innerHTML = '<p class="hint">Пока записей нет. Добавьте первое измерение выше.</p>';
    graf.innerHTML = '';
    info.textContent = `Записей: 0 из ${MAKS_ZAP}. Данные не сохраняются на сервер или в память браузера.`;
    return;
  }
  const sorted = [...dnevnik].sort((a, b) => a.dt.getTime() - b.dt.getTime());
  info.textContent = `Записей: ${sorted.length} из ${MAKS_ZAP}. Только в памяти открытой страницы.`;
  list.innerHTML = `<div class="im-tabl-ob"><table class="sheets im-tabl"><thead><tr><th>Дата</th><th>Рост / вес</th><th>ИМТ</th><th></th></tr></thead><tbody>${sorted
    .map((r) => `<tr><td>${formatRusDate(r.dt)}</td><td>${fmt(r.rost, 0)} см / ${fmt(r.ves, 1)} кг</td><td><b>${fmt(r.imt, 1)}</b></td><td><button type="button" class="im-del" data-id="${r.id}" aria-label="Удалить запись">×</button></td></tr>`)
    .join('')}</tbody></table></div>`;
  graf.innerHTML = diaryChartSvg(sorted);
  list.querySelectorAll('.im-del').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = dnevnik.findIndex((x) => String(x.id) === btn.dataset.id);
      if (idx >= 0) dnevnik.splice(idx, 1);
      risovatDnevnik();
    });
  });
}

let sledId = 1;
function dobavitZap() {
  const msg = $('im-j-msg');
  msg.textContent = '';
  if (dnevnik.length >= MAKS_ZAP) {
    msg.textContent = `В дневник помещается не больше ${MAKS_ZAP} записей. Удалите лишнюю, чтобы добавить новую.`;
    return;
  }
  const dt = parseRusDate($('im-j-data').value);
  const rost = razobratChislo($('im-j-rost').value);
  const ves = razobratChislo($('im-j-ves').value);
  if (!dt) { msg.textContent = 'Впишите дату в формате ДД.ММ.ГГГГ.'; return; }
  if (!rost || rost < 50 || rost > 250) { msg.textContent = 'Проверьте рост (50–250 см).'; return; }
  if (!ves || ves < 5 || ves > 300) { msg.textContent = 'Проверьте вес (5–300 кг).'; return; }
  const h = rost / 100;
  dnevnik.push({ id: sledId++, dt, rost, ves, imt: ves / (h * h) });
  schitaem('imt');
  risovatDnevnik();
}

async function skachatDnevnikPdf() {
  const msg = $('im-j-msg');
  const sorted = [...dnevnik].sort((a, b) => a.dt.getTime() - b.dt.getTime());
  if (!sorted.length) { msg.textContent = 'Сначала добавьте хотя бы одно измерение.'; return; }
  try {
    const [reg, bold] = await Promise.all([
      fetch('../../fonts/PTSans-Regular.ttf').then((r) => r.arrayBuffer()),
      fetch('../../fonts/PTSans-Bold.ttf').then((r) => r.arrayBuffer()),
    ]);
    const list = [
      { t: 'Дневник роста и ИМТ', x: 105, y: 18, size: 7.4 },
      { t: 'Личные записи с открытой страницы (на сервер не передаются)', x: 105, y: 25, size: 4, c: '#555555' },
      { d: 'M12 32H198', m: [0, 0, 1], stroke: '#222222', lw: 0.5 },
      { t: 'Дата', x: 28, y: 39, size: 4.4, zhirno: true },
      { t: 'Рост, см', x: 74, y: 39, size: 4.4, zhirno: true },
      { t: 'Вес, кг', x: 120, y: 39, size: 4.4, zhirno: true },
      { t: 'ИМТ, кг/м²', x: 168, y: 39, size: 4.4, zhirno: true },
      { d: 'M12 42H198', m: [0, 0, 1], stroke: '#222222', lw: 0.4 },
    ];
    sorted.forEach((r, i) => {
      const y = 49 + i * 9;
      list.push(
        { t: formatRusDate(r.dt), x: 28, y, size: 4.2, sleva: false },
        { t: fmt(r.rost, r.rost % 1 ? 1 : 0), x: 74, y, size: 4.2 },
        { t: fmt(r.ves, 1), x: 120, y, size: 4.2 },
        { t: fmt(r.imt, 1), x: 168, y, size: 4.2, c: '#b30062' },
        { d: `M12 ${y + 3}H198`, m: [0, 0, 1], stroke: '#cccccc', lw: 0.25 },
      );
    });
    const bytes = await listyPdf([list], [new Uint8Array(reg), new Uint8Array(bold)], 'Дневник ИМТ');
    savePdf(bytes, 'dnevnik-imt.pdf', $('im-j-pdf'));
  } catch {
    msg.textContent = 'Не удалось собрать PDF. Попробуйте распечатать страницу из браузера.';
  }
}

/* ---------- Подключение событий ---------- */
for (const id of ['im-rost', 'im-ves']) {
  $(id)?.addEventListener('input', () => { schitaem('imt'); obnovitVzroslyy(); });
}
for (const id of ['im-pol', 'im-drog', 'im-dizm', 'im-drost', 'im-dves']) {
  $(id)?.addEventListener('input', () => { schitaem('imt'); obnovitDeti(); });
  $(id)?.addEventListener('change', () => { schitaem('imt'); obnovitDeti(); });
}
$('im-tab-rost')?.addEventListener('change', obnovitTablicu);
$('im-j-add')?.addEventListener('click', dobavitZap);
$('im-j-pdf')?.addEventListener('click', skachatDnevnikPdf);
$('im-j-clear')?.addEventListener('click', () => {
  dnevnik.length = 0;
  $('im-j-msg').textContent = '';
  risovatDnevnik();
});

obnovitVzroslyy();
obnovitDeti();
obnovitTablicu();
risovatDnevnik();
gotovo('imt');
